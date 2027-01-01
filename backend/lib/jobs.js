const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const {
  DATA_DIR,
  fetchReportMeta,
  fetchFightEvents,
  listHyjalFights,
  resolvePlayer,
  readJson,
  writeJsonAtomic,
} = require("./wcl");
const { analyzeReport } = require("./analyze");
const { renderReport } = require("./report");
const { enrichReport } = require("./enrich");
const { mapLimit } = require("./async");

const JOBS_DIR = path.join(DATA_DIR, "jobs");
function intEnv(name, fallback, min, max) {
  const n = Number(process.env[name]);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(n)));
}
const MAX_CONCURRENT = intEnv("REPORT_CONCURRENCY", 1, 1, 20);
const MAX_PENDING = intEnv("MAX_PENDING_JOBS", 10, 1, 100);
const jobs = new Map();
const queue = [];
let active = 0;

function jobDir(id) {
  return path.join(JOBS_DIR, id);
}

function safeJobId(id) {
  if (!/^[a-f0-9-]{36}$/.test(String(id || ""))) throw new Error("Некорректный id задачи");
  return id;
}

function playerNameOf(job) {
  if (job && job.player && typeof job.player === "object") return job.player.name || job.playerName || null;
  if (job && typeof job.player === "string") return job.player;
  return (job && job.playerName) || null;
}

function publicJob(job) {
  return {
    id: job.id,
    status: job.status,
    progress: job.progress || "",
    progressPct: job.progressPct || 0,
    error: job.error || null,
    reportCode: job.reportCode,
    player: playerNameOf(job),
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
    resultUrl: job.status === "done" ? `/r/${job.id}` : null,
    summary: job.summary || null,
  };
}

function pendingCount() {
  return active + queue.length;
}

function maxPendingJobs() {
  return MAX_PENDING;
}

function persist(job) {
  const dir = jobDir(job.id);
  fs.mkdirSync(dir, { recursive: true });
  writeJsonAtomic(path.join(dir, "job.json"), publicJob(job));
}

function updateJob(job, patch) {
  Object.assign(job, patch, { updatedAt: new Date().toISOString() });
  persist(job);
}

function createJob({ code, player, sourceUrl }) {
  const activeSame = [...jobs.values()].find((j) => {
    if (j.status !== "queued" && j.status !== "running") return false;
    if (j.reportCode !== code) return false;
    const jp = j.player && typeof j.player === "object" ? j.player : null;
    return (jp && player && jp.id != null && jp.id === player.id) || (playerNameOf(j) && player && playerNameOf(j) === player.name);
  });
  if (activeSame) return activeSame;
  if (pendingCount() >= MAX_PENDING) {
    const err = new Error("Очередь задач заполнена — попробуй позже");
    err.code = "QUEUE_FULL";
    throw err;
  }
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const job = {
    id,
    status: "queued",
    progress: "В очереди",
    progressPct: 0,
    error: null,
    reportCode: code,
    player,
    playerName: player.name,
    sourceUrl,
    createdAt: now,
    updatedAt: now,
    summary: null,
  };
  jobs.set(id, job);
  persist(job);
  queue.push(job);
  drain();
  return job;
}

function drain() {
  while (active < MAX_CONCURRENT && queue.length) {
    const job = queue.shift();
    active++;
    runJob(job)
      .catch(() => {})
      .finally(() => {
        active--;
        drain();
      });
  }
}

async function runJob(job) {
  const dir = jobDir(job.id);
  try {
    updateJob(job, { status: "running", progress: "Загружаю отчёт WCL", progressPct: 5 });
    const meta = await fetchReportMeta(job.reportCode);
    const resolved = resolvePlayer(meta, { player: job.playerName, sourceId: job.player ? job.player.id : null });
    if (!resolved.player) throw new Error("Не удалось определить охотника");
    job.player = resolved.player;
    job.playerName = resolved.player.name;
    const { kills, wipes } = listHyjalFights(meta, resolved.player.id);
    if (!kills.length) throw new Error("В отчёте нет киллов Hyjal Summit для этого охотника");
    const fetchConcurrency = Math.max(1, Number(process.env.WCL_FETCH_CONCURRENCY || 3));
    const fightData = await mapLimit(kills, fetchConcurrency, async (f, i) => {
      updateJob(job, {
        progress: `Загружаю бой ${i + 1} из ${kills.length}: ${f.name}`,
        progressPct: 10 + Math.round((i / kills.length) * 65),
      });
      return fetchFightEvents(job.reportCode, f);
    });
    updateJob(job, { progress: "Считаю метрики и собираю отчёт", progressPct: 78 });
    const data = analyzeReport({
      meta,
      fightData,
      player: resolved.player,
      wipes: wipes.length,
      sourceUrl: job.sourceUrl,
    });
    let enrichStep = 0;
    await enrichReport({
      data,
      meta,
      fightData,
      player: resolved.player,
      code: job.reportCode,
      progress: (msg) => {
        enrichStep++;
        updateJob(job, { progress: msg, progressPct: Math.min(96, 80 + enrichStep * 2) });
      },
    });
    updateJob(job, { progress: "Рендерю HTML", progressPct: 98 });
    const html = renderReport(data);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "report.json"), JSON.stringify(data));
    fs.writeFileSync(path.join(dir, "report.html"), html);
    updateJob(job, {
      status: "done",
      progress: "Готово",
      progressPct: 100,
      resultUrl: `/r/${job.id}`,
      summary: {
        player: data.meta.player,
        report: data.meta.report,
        kills: data.meta.kills,
        dur: data.meta.dur,
        dps: data.meta.dps,
        playerDps: data.meta.playerDps,
        petDps: data.meta.petDps,
        build: data.meta.build,
        ilvl: data.meta.ilvl,
      },
    });
  } catch (e) {
    updateJob(job, {
      status: "error",
      error: String((e && e.message) || e).slice(0, 700),
      progress: "Ошибка",
    });
  }
}

function getJob(id) {
  id = safeJobId(id);
  if (jobs.has(id)) return publicJob(jobs.get(id));
  const disk = readJson(path.join(jobDir(id), "job.json"));
  if (!disk) return null;
  return publicJob({ ...disk, id: disk.id || id });
}

function listJobs(limit = 30) {
  const out = [];
  try {
    if (!fs.existsSync(JOBS_DIR)) return out;
    for (const name of fs.readdirSync(JOBS_DIR)) {
      if (!/^[a-f0-9-]{36}$/.test(name)) continue;
      const j = getJob(name);
      if (j) out.push(j);
    }
  } catch {
    // ignore unreadable job dirs
  }
  out.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  return out.slice(0, limit);
}

function recoverInterruptedJobs() {
  try {
    if (!fs.existsSync(JOBS_DIR)) return;
    for (const name of fs.readdirSync(JOBS_DIR)) {
      if (!/^[a-f0-9-]{36}$/.test(name)) continue;
      const file = path.join(jobDir(name), "job.json");
      const job = readJson(file);
      if (!job || (job.status !== "queued" && job.status !== "running")) continue;
      writeJsonAtomic(file, publicJob({
        ...job,
        status: "error",
        error: "Сервер был перезапущен до завершения задачи — запусти сборку заново.",
        progress: "Прервано",
        updatedAt: new Date().toISOString(),
      }));
    }
  } catch {}
}

recoverInterruptedJobs();

function reportPath(id, file) {
  id = safeJobId(id);
  const allowed = new Set(["report.html", "report.json"]);
  if (!allowed.has(file)) throw new Error("Файл не найден");
  const p = path.join(jobDir(id), file);
  if (!fs.existsSync(p)) return null;
  return p;
}

module.exports = { createJob, getJob, listJobs, reportPath, pendingCount, maxPendingJobs };
