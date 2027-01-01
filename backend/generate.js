const fs = require("fs");
const path = require("path");
const {
  ROOT,
  parseReportInput,
  fetchReportMeta,
  resolvePlayer,
  listHyjalFights,
  fetchFightEvents,
} = require("./lib/wcl");
const { analyzeReport } = require("./lib/analyze");
const { enrichReport } = require("./lib/enrich");
const { mapLimit } = require("./lib/async");
const { renderReport } = require("./lib/report");

const PINNED_EXAMPLE_SLUG = "j7zamwnxvdnzqcpq-egor-mashina";

function arg(name) {
  const i = process.argv.indexOf("--" + name);
  if (i < 0) return "";
  const v = process.argv[i + 1];
  return v && !v.startsWith("--") ? v : "";
}

function parseIssueBody(body) {
  const text = String(body || "");
  let url = "";
  const um = text.match(/https?:\/\/[^\s<>()]*warcraftlogs\.com\/reports\/[A-Za-z0-9]+[^\s<>()]*/i);
  if (um) url = um[0].replace(/[.,;:]+$/, "");
  if (!url) {
    const cm = text.match(/warcraftlogs\.com\/reports\/([A-Za-z0-9]+)/i);
    if (cm) url = `https://www.warcraftlogs.com/reports/${cm[1]}`;
  }
  let player = "";
  const inline = text.match(/^\s*(?:player|игрок|охотник|hunter(?:\s+name)?|character|ник)\s*[:：]\s*(.+)$/im);
  if (inline) player = inline[1].trim();
  if (!player) {
    const sec = text.match(/^\s*#{1,6}\s*(?:player|игрок|охотник|hunter(?:\s+name)?|character|ник)[^\n]*\n+([^\n#]+)/im);
    if (sec) player = sec[1].trim();
  }
  player = player.replace(/^[`"'«»]+|[`"'«»]+$/g, "").replace(/^[-*]\s*/, "").trim();
  if (/^(optional|необязательно|—|-|_|n\/a)$/i.test(player)) player = "";
  return { url, player };
}

function slugify(s) {
  const map = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y",
    к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f",
    х: "h", ц: "c", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  };
  return (
    String(s || "")
      .toLowerCase()
      .split("")
      .map((ch) => (map[ch] !== undefined ? map[ch] : ch))
      .join("")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "hunter"
  );
}

function escHtml(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function safeJsonForHtml(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

function fmtDate(iso) {
  try {
    return new Date(iso).toLocaleString("ru-RU", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Moscow" });
  } catch {
    return String(iso || "");
  }
}

function reportCardHtml(r, extraClass = "") {
  return `<a class="report-card${extraClass}" href="./${escHtml(r.slug)}/">
        <div class="rc-top"><span class="rc-player">${escHtml(r.player)}</span><span class="rc-dps">${escHtml(Math.round(r.dps || 0))} DPS</span></div>
        <div class="rc-meta">${escHtml(r.report)} · ${escHtml(r.kills || 0)} боссов · ${escHtml(r.build || "-")} · ${escHtml(r.ilvl != null ? r.ilvl + " ilvl" : "-")}</div>
        <div class="rc-date">${escHtml(fmtDate(r.generatedAt))}</div>
      </a>`;
}

function renderIndexHtml(reports) {
  const pinned = reports.find((r) => r && r.slug === PINNED_EXAMPLE_SLUG);
  const rest = reports.filter((r) => r && r.slug !== PINNED_EXAMPLE_SLUG);
  const pinnedHtml = pinned
    ? `<div class="pinned">
    <div class="pinned-head"><span class="pinned-badge">Пример отчёта</span><span class="pinned-sub">${escHtml(pinned.player)} · Hyjal Summit</span></div>
    ${reportCardHtml(pinned, " pinned-card")}
  </div>`
    : "";
  const rows = rest.map((r) => reportCardHtml(r)).join("\n");
  const list = rows || `<div class="empty">Отчётов пока нет. Вставь ссылку Warcraft Logs выше — первый появится здесь.</div>`;
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hyjal Summit — отчёты охотников</title>
<style>
  :root { color-scheme: dark; --bg:#0d1014; --panel:#151a21; --line:#252d38; --text:#e8edf3; --muted:#8d99a8; --accent:#5b8cff; --gold:#e7b04a; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--text); font:15px/1.5 system-ui, -apple-system, Segoe UI, Roboto, sans-serif; }
  .wrap { max-width: 860px; margin: 0 auto; padding: 32px 18px 60px; }
  h1 { margin: 0 0 6px; font-size: 28px; }
  .sub { color: var(--muted); margin: 0 0 24px; }
  .panel { background: var(--panel); border: 1px solid var(--line); border-radius: 14px; padding: 18px; margin-bottom: 22px; }
  form { display: grid; gap: 12px; }
  label { display: grid; gap: 6px; font-size: 13px; color: var(--muted); }
  input { width: 100%; background: #0c1016; color: var(--text); border: 1px solid var(--line); border-radius: 9px; padding: 10px 12px; font: inherit; }
  input:focus { outline: 2px solid var(--accent); border-color: transparent; }
  button { justify-self: start; background: var(--accent); color: #081020; border: 0; border-radius: 9px; padding: 10px 18px; font: 600 14px/1 inherit; cursor: pointer; }
  button:hover { filter: brightness(1.08); }
  .hint { font-size: 12.5px; color: var(--muted); margin: 0; }
  .hint a { color: var(--accent); }
  h2 { font-size: 18px; margin: 0 0 12px; }
  .list { display: grid; gap: 10px; }
  .report-card { display: block; text-decoration: none; color: inherit; background: var(--panel); border: 1px solid var(--line); border-radius: 12px; padding: 14px 16px; transition: border-color .15s, transform .15s; }
  .report-card:hover { border-color: var(--accent); transform: translateY(-1px); }
  .rc-top { display: flex; justify-content: space-between; gap: 12px; align-items: baseline; }
  .rc-player { font-weight: 650; font-size: 16px; }
  .rc-dps { color: var(--gold); font-weight: 650; white-space: nowrap; }
  .rc-meta { color: var(--muted); font-size: 13px; margin-top: 4px; }
  .rc-date { color: #66727f; font-size: 12px; margin-top: 4px; }
  .pinned { margin-bottom: 22px; padding: 14px; border: 1px solid color-mix(in srgb, var(--gold) 55%, var(--line)); border-radius: 14px; background: linear-gradient(180deg, color-mix(in srgb, var(--gold) 10%, var(--panel)), var(--panel)); }
  .pinned-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
  .pinned-badge { color: var(--gold); font-weight: 650; font-size: 12px; letter-spacing: .04em; text-transform: uppercase; }
  .pinned-sub { color: var(--muted); font-size: 12.5px; }
  .pinned-card { border-color: color-mix(in srgb, var(--gold) 40%, var(--line)); }
  .pinned-card:hover { border-color: var(--gold); }
  .empty { color: var(--muted); background: var(--panel); border: 1px dashed var(--line); border-radius: 12px; padding: 18px; text-align: center; }
  .footer { margin-top: 26px; font-size: 13px; color: var(--muted); }
  .footer a { color: var(--accent); }
</style>
</head>
<body>
<div class="wrap">
  <h1>Hyjal Summit — отчёты охотников</h1>
  <p class="sub">Любой охотник Hyjal Summit по ссылке Warcraft Logs: итог, боссы, сравнение с лучшими, билд, подготовка и таймлайн.</p>
  ${pinnedHtml}
  <div class="panel">
    <form id="report-form">
      <label>Ссылка на отчёт Warcraft Logs
        <input id="url" required placeholder="https://www.warcraftlogs.com/reports/J7ZAMWnXVdNzQCPq">
      </label>
      <label>Имя охотника (если в отчёте их несколько)
        <input id="player" placeholder="Egor Mashina">
      </label>
      <button type="submit">Собрать отчёт</button>
      <p class="hint">Откроется GitHub Issue с ссылкой — отправь его. Workflow соберёт отчёт за 1–3 минуты, опубликует его здесь и напишет ссылку в issue. Нужен бесплатный GitHub-аккаунт и лог, где охотник был на киллах Hyjal Summit. Если WCL временно упёрся в лимит запросов, просто повтори заявку через 15–60 минут.</p>
    </form>
  </div>
  <h2>Готовые отчёты</h2>
  <div class="list">
${list}
  </div>
  <div class="footer">Hyjal Summit — отчёты охотников · World of Warcraft Forever</div>
</div>
<script>
const REPO = "Keoo888/hyjal-hunter-report";
const form = document.getElementById("report-form");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const url = document.getElementById("url").value.trim();
  const player = document.getElementById("player").value.trim();
  if (!url) return;
  const body = "### WCL link\\n" + url + "\\n\\n### Player\\n" + (player || "-") + "\\n";
  const title = "Report: " + (player || "Hyjal Summit");
  const issueUrl = "https://github.com/" + REPO + "/issues/new?title=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(body);
  window.open(issueUrl, "_blank", "noopener");
});
</script>
</body>
</html>
`;
}

function updateReportsIndex(reportsDir, entry) {
  const indexPath = path.join(reportsDir, "index.json");
  let list = [];
  try {
    const cur = JSON.parse(fs.readFileSync(indexPath, "utf8"));
    if (Array.isArray(cur)) list = cur;
  } catch {
    list = [];
  }
  list = list.filter((x) => x && x.slug && x.slug !== entry.slug);
  if (entry.slug === PINNED_EXAMPLE_SLUG) entry = { ...entry, example: true };
  list.push(entry);
  list.sort((a, b) => String(b.generatedAt || "").localeCompare(String(a.generatedAt || "")));
  fs.writeFileSync(indexPath, JSON.stringify(list, null, 2) + "\n");
  fs.writeFileSync(path.join(reportsDir, "index.html"), renderIndexHtml(list));
  return list;
}

async function main() {
  let url = arg("url") || process.env.REPORT_URL || "";
  let player = arg("player") || process.env.REPORT_PLAYER || "";
  const issueBody = process.env.ISSUE_BODY || arg("issue-body") || "";
  if (issueBody) {
    const parsed = parseIssueBody(issueBody);
    if (!url && parsed.url) url = parsed.url;
    if (!player && parsed.player) player = parsed.player;
  }
  if (!url) throw new Error("Не указана ссылка на отчёт Warcraft Logs");
  const input = parseReportInput(url);
  const meta = await fetchReportMeta(input.code);
  const resolved = resolvePlayer(meta, { player: player || undefined, sourceId: input.sourceId });
  if (!resolved.player) {
    const names = (resolved.candidates || []).map((c) => c.name).join(", ");
    throw new Error(`В отчёте несколько охотников (${names}); укажи имя охотника в заявке`);
  }
  const hunter = resolved.player;
  const { kills, wipes } = listHyjalFights(meta, hunter.id);
  if (!kills.length) throw new Error(`В отчёте ${input.code} нет киллов Hyjal Summit с участием ${hunter.name}. Нужен лог, где этот охотник был на киллах Hyjal Summit`);
  const fetchConcurrency = Math.max(1, Number(process.env.WCL_FETCH_CONCURRENCY || 3));
  const fightData = await mapLimit(kills, fetchConcurrency, async (f, i) => {
    console.error(`[${i + 1}/${kills.length}] ${f.name}`);
    return fetchFightEvents(input.code, f);
  });
  const data = analyzeReport({
    meta,
    fightData,
    player: hunter,
    wipes: wipes.length,
    sourceUrl: input.url,
  });
  await enrichReport({
    data,
    meta,
    fightData,
    player: hunter,
    code: input.code,
    progress: (msg) => console.error("[progress] " + msg),
  });
  const html = renderReport(data);
  const reportsDir = process.env.REPORTS_DIR || path.join(ROOT, "reports");
  const slug = `${input.code.toLowerCase()}-${slugify(hunter.name)}`;
  const outDir = path.join(reportsDir, slug);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "index.html"), html);
  const generatedAt = new Date().toISOString();
  const summary = {
    slug,
    player: data.meta.player,
    report: input.code,
    kills: data.meta.kills,
    dur: data.meta.dur,
    dps: data.meta.dps,
    playerDps: data.meta.playerDps,
    petDps: data.meta.petDps,
    build: data.meta.build,
    ilvl: data.meta.ilvl,
    generatedAt,
    htmlBytes: Buffer.byteLength(html),
    path: `reports/${slug}/`,
  };
  fs.writeFileSync(path.join(outDir, "meta.json"), JSON.stringify(summary, null, 2) + "\n");
  updateReportsIndex(reportsDir, summary);
  const base = (process.env.PAGES_BASE_URL || "https://keoo888.github.io/hyjal-hunter-report/").replace(/\/?$/, "/");
  const pageUrl = `${base}reports/${slug}/`;
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(
      process.env.GITHUB_OUTPUT,
      `slug=${slug}\nurl=${pageUrl}\nplayer=${String(data.meta.player).replace(/[\r\n]+/g, " ")}\nreport=${input.code}\n`
    );
  }
  console.log(JSON.stringify({ ...summary, url: pageUrl }, null, 2));
}

if (require.main === module) {
  main().catch((e) => {
    const msg = String((e && e.message) || e).replace(/[\r\n]+/g, " ").slice(0, 1000);
    console.error("ERROR: " + msg);
    if (process.env.REPORT_ERROR_FILE) {
      try {
        fs.writeFileSync(process.env.REPORT_ERROR_FILE, msg);
      } catch {}
    }
    process.exit(1);
  });
}

module.exports = { parseIssueBody, slugify, renderIndexHtml, updateReportsIndex, PINNED_EXAMPLE_SLUG };
