const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "..");
const DATA_DIR = process.env.REPORT_DATA_DIR || path.join(__dirname, "..", "data");
const CACHE_DIR = path.join(DATA_DIR, "cache");
const API_URL = process.env.WCL_API_URL || "https://www.warcraftlogs.com/api/v2/user";
const REQUEST_GAP_MS = Number(process.env.WCL_REQUEST_GAP_MS || 300);
const HYJAL_ENCOUNTER_MIN = 3337;
const HYJAL_ENCOUNTER_MAX = 3349;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function getTokens() {
  const raw = (process.env.WCL_TOKEN || "").trim();
  if (!raw) throw new Error("Нет доступа к Warcraft Logs API");
  const tokens = raw
    .split(/[\s,]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (!tokens.length) throw new Error("Нет доступа к Warcraft Logs API");
  return tokens;
}

function getToken() {
  return getTokens()[0];
}

function hasToken() {
  try {
    getToken();
    return true;
  } catch {
    return false;
  }
}

function safeCode(code) {
  const c = String(code || "").trim();
  if (!/^[A-Za-z0-9]{6,32}$/.test(c)) throw new Error("Некорректный код WCL-отчёта");
  return c;
}

function parseReportInput(input) {
  const raw = String(input || "").trim();
  if (!raw) throw new Error("Вставь ссылку на WCL-отчёт");
  if (raw.length > 2000) throw new Error("Ссылка слишком длинная");
  let code = null;
  let sourceId = null;
  let fightId = null;
  if (/^[A-Za-z0-9]{6,32}$/.test(raw)) {
    code = raw;
  } else {
    const m = raw.match(/warcraftlogs\.com\/reports\/([A-Za-z0-9]+)/i);
    if (!m) throw new Error("Это не ссылка на отчёт Warcraft Logs");
    code = m[1];
    const hash = raw.includes("#") ? raw.slice(raw.indexOf("#") + 1) : "";
    const query = raw.includes("?") ? raw.slice(raw.indexOf("?") + 1).split("#")[0] : "";
    for (const part of [query, hash]) {
      const p = new URLSearchParams(part);
      if (!sourceId && /^\d+$/.test(p.get("source") || "")) sourceId = Number(p.get("source"));
      if (!fightId && /^\d+$/.test(p.get("fight") || "")) fightId = Number(p.get("fight"));
    }
  }
  code = safeCode(code);
  return {
    code,
    sourceId,
    fightId,
    url: `https://www.warcraftlogs.com/reports/${code}`,
  };
}

let queue = Promise.resolve();
let lastRequestAt = 0;

function paced(task) {
  const run = queue.then(async () => {
    const wait = REQUEST_GAP_MS - (Date.now() - lastRequestAt);
    if (wait > 0) await sleep(wait);
    lastRequestAt = Date.now();
    return task();
  });
  queue = run.catch(() => {});
  return run;
}

const tokenState = new Map();
let tokenCursor = 0;

function pickToken(exclude = new Set()) {
  const tokens = getTokens();
  const now = Date.now();
  const start = tokenCursor;
  tokenCursor = (tokenCursor + 1) % tokens.length;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[(start + i) % tokens.length];
    if (exclude.has(t)) continue;
    const state = tokenState.get(t);
    if (state && state.blockedUntil > now) continue;
    return t;
  }
  return null;
}

function blockToken(token, ms) {
  tokenState.set(token, { blockedUntil: Date.now() + Math.max(1000, ms) });
}

function rateLimitError() {
  const tokens = getTokens();
  const now = Date.now();
  const waits = tokens
    .map((t) => (tokenState.get(t)?.blockedUntil || 0) - now)
    .filter((ms) => ms > 0);
  const minWait = waits.length ? Math.min(...waits) : 0;
  if (minWait > 0 && minWait < 55 * 60 * 1000) {
    const mins = Math.max(1, Math.ceil(minWait / 60000));
    return new Error(`Лимит запросов Warcraft Logs исчерпан. Попробуй позже — примерно через ${mins} мин.`);
  }
  return new Error("Лимит запросов Warcraft Logs исчерпан. Попробуй позже — лимит сбрасывается раз в час.");
}

async function gql(query, variables = {}, opts = {}) {
  const tokens = getTokens();
  const tries = Math.max(opts.tries || 7, tokens.length * 2);
  let lastErr = null;
  const failedTokens = new Set();
  for (let attempt = 0; attempt < tries; attempt++) {
    const token = pickToken(failedTokens);
    if (!token) {
      const waits = tokens
        .map((t) => (tokenState.get(t)?.blockedUntil || 0) - Date.now())
        .filter((ms) => ms > 0);
      const minWait = waits.length ? Math.min(...waits) : 0;
      if (minWait > 0) throw rateLimitError();
      throw lastErr || new Error("Не удалось получить ответ WCL");
    }
    try {
      const res = await paced(() =>
        fetch(API_URL, {
          method: "POST",
          headers: {
            authorization: "Bearer " + token,
            "content-type": "application/json",
            accept: "application/json",
            "user-agent": "hyjal-hunter-report/1.0",
          },
          body: JSON.stringify({ query, variables }),
          signal: AbortSignal.timeout(45000),
        })
      );
      if (res.status === 429) {
        const retryAfter = Number(res.headers.get("retry-after") || 0);
        blockToken(token, retryAfter > 0 ? retryAfter * 1000 : 60 * 60 * 1000);
        failedTokens.add(token);
        lastErr = rateLimitError();
        continue;
      }
      if (res.status >= 500) {
        lastErr = new Error(`WCL временно недоступен (HTTP ${res.status})`);
        await sleep(1500 * (attempt + 1));
        continue;
      }
      if (!res.ok) {
        lastErr = new Error(`WCL вернул HTTP ${res.status}`);
        if (res.status >= 400 && res.status < 500 && res.status !== 408) break;
        continue;
      }
      const json = await res.json();
      if (json.errors && json.errors.length) {
        const msg = json.errors.map((e) => e.message || String(e)).join("; ");
        if (/rate limit|too many/i.test(msg)) {
          blockToken(token, 60 * 60 * 1000);
          failedTokens.add(token);
          lastErr = rateLimitError();
          continue;
        }
        throw new Error("WCL API: " + msg.slice(0, 500));
      }
      return json.data;
    } catch (e) {
      lastErr = e;
      if (e.name === "TimeoutError" || e.name === "AbortError") {
        await sleep(1200 * (attempt + 1));
        continue;
      }
      if (/WCL API:/.test(e.message)) throw e;
      if (attempt === tries - 1) break;
      await sleep(1000 * (attempt + 1));
    }
  }
  throw lastErr || new Error("Не удалось получить ответ WCL");
}

function cacheDir(code) {
  return path.join(CACHE_DIR, safeCode(code));
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

function writeJsonAtomic(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value));
  fs.renameSync(tmp, file);
}

const META_QUERY = `query($code: String) {
  reportData {
    report(code: $code) {
      title
      startTime
      endTime
      fights { id name kill encounterID startTime endTime friendlyPlayers }
      masterData {
        abilities { gameID name icon }
        actors { id name server subType type petOwner }
      }
    }
  }
}`;

async function fetchReportMeta(code, opts = {}) {
  code = safeCode(code);
  const file = path.join(cacheDir(code), "meta.json");
  if (!opts.fresh) {
    const cached = readJson(file);
    if (cached && cached.code === code && cached.fights && cached.masterData) return cached;
  }
  const data = await gql(META_QUERY, { code });
  const report = data && data.reportData && data.reportData.report;
  if (!report) throw new Error("WCL-отчёт не найден или закрыт");
  const meta = {
    code,
    title: report.title || null,
    startTime: report.startTime,
    endTime: report.endTime,
    fights: report.fights || [],
    masterData: report.masterData || { abilities: [], actors: [] },
    fetchedAt: new Date().toISOString(),
  };
  writeJsonAtomic(file, meta);
  return meta;
}

const EVENTS_QUERY = `query($code: String, $fightIDs: [Int], $start: Float, $end: Float) {
  reportData {
    report(code: $code) {
      events(fightIDs: $fightIDs, startTime: $start, endTime: $end, limit: 10000, dataType: All) {
        data
        nextPageTimestamp
      }
    }
  }
}`;

async function fetchFightEvents(code, fight, opts = {}) {
  code = safeCode(code);
  const file = path.join(cacheDir(code), `f${fight.id}.json`);
  if (!opts.fresh) {
    const cached = readJson(file);
    if (cached && cached.fight && Array.isArray(cached.events)) return cached;
  }
  let all = [];
  let next = null;
  let pages = 0;
  do {
    const data = await gql(EVENTS_QUERY, {
      code,
      fightIDs: [fight.id],
      start: next || fight.startTime,
      end: fight.endTime,
    });
    const report = data && data.reportData && data.reportData.report;
    if (!report || !report.events) throw new Error("WCL не вернул события боя " + fight.id);
    const ev = report.events;
    all = all.concat(ev.data || []);
    next = ev.nextPageTimestamp;
    pages++;
    if (next) await sleep(250);
  } while (next);
  const out = { fight, events: all, pages, fetchedAt: new Date().toISOString() };
  writeJsonAtomic(file, out);
  return out;
}

function isHyjalEncounter(encounterID) {
  return encounterID >= HYJAL_ENCOUNTER_MIN && encounterID <= HYJAL_ENCOUNTER_MAX;
}

function listHyjalFights(meta, playerId) {
  const fights = (meta.fights || []).filter((f) => isHyjalEncounter(f.encounterID));
  const kills = fights.filter((f) => f.kill && (!playerId || !f.friendlyPlayers || f.friendlyPlayers.includes(playerId)));
  const wipes = fights.filter((f) => !f.kill);
  return { kills, wipes };
}

function listHunters(meta) {
  return (meta.masterData.actors || [])
    .filter((a) => a.type === "Player" && a.subType === "Hunter")
    .map((a) => ({ id: a.id, name: a.name, server: a.server || null }));
}

function resolvePlayer(meta, { player, sourceId } = {}) {
  const hunters = listHunters(meta);
  if (sourceId != null) {
    const byId = hunters.find((h) => h.id === Number(sourceId));
    if (byId) return { player: byId, candidates: hunters };
  }
  if (player) {
    const needle = String(player).trim().toLowerCase();
    const byName = hunters.find((h) => h.name.toLowerCase() === needle) || hunters.find((h) => h.name.toLowerCase().includes(needle));
    if (!byName) throw new Error(`Охотник «${player}» не найден в отчёте. Есть: ${hunters.map((h) => h.name).join(", ") || "никого"}`);
    return { player: byName, candidates: hunters };
  }
  if (hunters.length === 1) return { player: hunters[0], candidates: hunters };
  if (!hunters.length) throw new Error("В отчёте не найдено ни одного охотника (Hunter)");
  return { player: null, candidates: hunters };
}

module.exports = {
  DATA_DIR,
  CACHE_DIR,
  ROOT,
  getToken,
  hasToken,
  parseReportInput,
  gql,
  fetchReportMeta,
  fetchFightEvents,
  listHyjalFights,
  listHunters,
  resolvePlayer,
  isHyjalEncounter,
  readJson,
  writeJsonAtomic,
  safeCode,
};
