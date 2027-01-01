const fs = require("fs");
const crypto = require("crypto");
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "..");
const DATA_DIR = process.env.REPORT_DATA_DIR || path.join(__dirname, "..", "data");
const CACHE_DIR = path.join(DATA_DIR, "cache");
const API_URL = process.env.WCL_API_URL || "https://www.warcraftlogs.com/api/v2/user";
const CLIENT_API_URL =
  process.env.WCL_CLIENT_API_URL ||
  (API_URL.endsWith("/user") ? API_URL.slice(0, -5) + "/client" : "https://www.warcraftlogs.com/api/v2/client");
const OAUTH_URL = process.env.WCL_OAUTH_URL || "https://www.warcraftlogs.com/oauth/token";
const REQUEST_GAP_MS = Math.max(0, Number(process.env.WCL_REQUEST_GAP_MS || 300));
const REQUEST_CONCURRENCY = Math.max(1, Math.min(8, Number(process.env.WCL_REQUEST_CONCURRENCY || 3)));
const HYJAL_ENCOUNTER_MIN = 3337;
const HYJAL_ENCOUNTER_MAX = 3349;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function getEntries() {
  const raw = (process.env.WCL_TOKEN || "").trim();
  if (!raw) throw new Error("Нет доступа к Warcraft Logs API");
  const entries = raw
    .split(/[\s,]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (!entries.length) throw new Error("Нет доступа к Warcraft Logs API");
  return entries;
}

function parseCredential(entry) {
  const idx = entry.indexOf(":");
  if (idx > 0) {
    return {
      key: entry,
      kind: "client",
      clientId: entry.slice(0, idx),
      clientSecret: entry.slice(idx + 1),
      endpoint: CLIENT_API_URL,
    };
  }
  return { key: entry, kind: "token", token: entry, endpoint: API_URL };
}

function getCredentials() {
  return getEntries().map(parseCredential);
}

function getToken() {
  return getEntries()[0];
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

const pacedQueue = [];
let pacedActive = 0;
let lastRequestAt = 0;
let paceTimer = null;

function drainPaced() {
  if (paceTimer || !pacedQueue.length || pacedActive >= REQUEST_CONCURRENCY) return;
  const wait = REQUEST_GAP_MS - (Date.now() - lastRequestAt);
  if (wait > 0) {
    paceTimer = setTimeout(() => {
      paceTimer = null;
      drainPaced();
    }, wait);
    return;
  }
  const item = pacedQueue.shift();
  pacedActive++;
  lastRequestAt = Date.now();
  Promise.resolve()
    .then(item.task)
    .then(item.resolve, item.reject)
    .finally(() => {
      pacedActive--;
      drainPaced();
    });
  if (pacedQueue.length) drainPaced();
}

function paced(task) {
  return new Promise((resolve, reject) => {
    pacedQueue.push({ task, resolve, reject });
    drainPaced();
  });
}

const credState = new Map();
let credCursor = 0;

function stateFor(cred) {
  let state = credState.get(cred.key);
  if (!state) {
    state = { blockedUntil: 0, accessToken: null, expiresAt: 0, endpoint: cred.endpoint };
    credState.set(cred.key, state);
  }
  return state;
}

async function accessTokenFor(cred) {
  if (cred.kind !== "client") return cred.token;
  const state = stateFor(cred);
  if (state.accessToken && state.expiresAt > Date.now() + 30000) return state.accessToken;
  const basic = Buffer.from(`${cred.clientId}:${cred.clientSecret}`).toString("base64");
  const res = await paced(() =>
    fetch(OAUTH_URL, {
      method: "POST",
      headers: {
        authorization: "Basic " + basic,
        "content-type": "application/x-www-form-urlencoded",
        accept: "application/json",
        "user-agent": "hyjal-hunter-report/1.0",
      },
      body: "grant_type=client_credentials",
      signal: AbortSignal.timeout(45000),
    })
  );
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      throw new Error("WCL отклонил Client ID/Secret. Проверь пару и для Forever нажми Use New Limits у клиента");
    }
    throw new Error(`WCL OAuth вернул HTTP ${res.status}`);
  }
  const json = await res.json();
  if (!json || !json.access_token) throw new Error("WCL OAuth не вернул access_token");
  state.accessToken = json.access_token;
  state.expiresAt = Date.now() + Math.max(60, Number(json.expires_in) || 3500) * 1000;
  return state.accessToken;
}

function pickCredential(exclude = new Set()) {
  const creds = getCredentials();
  const now = Date.now();
  const start = credCursor;
  credCursor = (credCursor + 1) % creds.length;
  for (let i = 0; i < creds.length; i++) {
    const cred = creds[(start + i) % creds.length];
    if (exclude.has(cred.key)) continue;
    const state = stateFor(cred);
    if (state.blockedUntil > now) continue;
    return cred;
  }
  return null;
}

function blockCredential(key, ms) {
  const state = credState.get(key) || { blockedUntil: 0, accessToken: null, expiresAt: 0, endpoint: null };
  state.blockedUntil = Date.now() + Math.max(1000, ms);
  credState.set(key, state);
}

let rateLimitInfoCache = null;

async function getRateLimitInfo() {
  if (rateLimitInfoCache && Date.now() - rateLimitInfoCache.at < 30000) return rateLimitInfoCache.info;
  const query =
    "{rateLimitData{limitPerHour pointsSpentThisHour pointsResetIn databaseLimitPerHour databasePointsSpentThisHour userHasRemainingPoints userPointsResetIn}}";
  const now = Date.now();
  const creds = getCredentials()
    .filter((c) => (credState.get(c.key)?.blockedUntil || 0) <= now)
    .slice(0, 2);
  for (const cred of creds) {
    try {
      const token = await accessTokenFor(cred);
      const state = stateFor(cred);
      const endpoint = state.endpoint || cred.endpoint;
      const res = await paced(() =>
        fetch(endpoint, {
          method: "POST",
          headers: {
            authorization: "Bearer " + token,
            "content-type": "application/json",
            accept: "application/json",
            "user-agent": "hyjal-hunter-report/1.0",
          },
          body: JSON.stringify({ query }),
          signal: AbortSignal.timeout(10000),
        })
      );
      if (!res.ok) continue;
      const json = await res.json();
      const info = json && json.data && json.data.rateLimitData;
      if (info) {
        rateLimitInfoCache = { at: Date.now(), info };
        return info;
      }
    } catch {}
  }
  return null;
}

function pluralMinutes(n) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "минуту";
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "минуты";
  return "минут";
}

async function rateLimitError() {
  const info = await getRateLimitInfo();
  let mins = 0;
  if (info) {
    const resetSec = Number(info.pointsResetIn) || Number(info.userPointsResetIn) || 0;
    if (resetSec > 0) mins = Math.max(1, Math.ceil(resetSec / 60));
  }
  if (!mins) {
    const creds = getCredentials();
    const now = Date.now();
    const waits = creds
      .map((c) => (credState.get(c.key)?.blockedUntil || 0) - now)
      .filter((ms) => ms > 0);
    const minWait = waits.length ? Math.min(...waits) : 0;
    if (minWait > 0 && minWait < 55 * 60 * 1000) mins = Math.max(1, Math.ceil(minWait / 60000));
  }
  const limit = info ? Math.round(Number(info.limitPerHour) || 0) : 0;
  const spent = info ? Math.round(Number(info.pointsSpentThisHour) || 0) : 0;
  const pointsText = limit > 0 ? ` (${spent} из ${limit} points)` : "";
  if (mins > 0) {
    return new Error(`Лимит запросов Warcraft Logs исчерпан${pointsText}. Повторите через ${mins} ${pluralMinutes(mins)}.`);
  }
  return new Error(`Лимит запросов Warcraft Logs исчерпан${pointsText}. Повторите позже — лимит сбрасывается раз в час.`);
}

async function gql(query, variables = {}, opts = {}) {
  const creds = getCredentials();
  const tries = Math.max(opts.tries || 7, creds.length * 2);
  let lastErr = null;
  const failed = new Set();
  const refreshTried = new Set();
  for (let attempt = 0; attempt < tries; attempt++) {
    const cred = pickCredential(failed);
    if (!cred) {
      const now = Date.now();
      const waits = creds
        .map((c) => (credState.get(c.key)?.blockedUntil || 0) - now)
        .filter((ms) => ms > 0);
      if (waits.length) throw await rateLimitError();
      throw lastErr || new Error("Не удалось получить ответ WCL");
    }
    let token;
    try {
      token = await accessTokenFor(cred);
    } catch (e) {
      lastErr = e;
      failed.add(cred.key);
      continue;
    }
    const state = stateFor(cred);
    const endpoint = state.endpoint || cred.endpoint;
    try {
      const res = await paced(() =>
        fetch(endpoint, {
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
      if (res.status === 401 && cred.kind === "client" && !refreshTried.has(cred.key)) {
        refreshTried.add(cred.key);
        state.accessToken = null;
        state.expiresAt = 0;
        lastErr = new Error("WCL отклонил ключ (HTTP 401)");
        continue;
      }
      if ((res.status === 401 || res.status === 403) && cred.kind === "token" && state.endpoint === API_URL) {
        state.endpoint = CLIENT_API_URL;
        lastErr = new Error(`WCL отклонил ключ (HTTP ${res.status})`);
        continue;
      }
      if (res.status === 429) {
        const retryAfter = Number(res.headers.get("retry-after") || 0);
        blockCredential(cred.key, retryAfter > 0 ? retryAfter * 1000 : 60 * 60 * 1000);
        failed.add(cred.key);
        lastErr = await rateLimitError();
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
          blockCredential(cred.key, 60 * 60 * 1000);
          failed.add(cred.key);
          lastErr = await rateLimitError();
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
  const tmp = `${file}.${process.pid}.${Date.now()}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  try {
    fs.writeFileSync(tmp, JSON.stringify(value));
    fs.renameSync(tmp, file);
  } catch (e) {
    try { fs.unlinkSync(tmp); } catch {}
    throw e;
  }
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

const metaInflight = new Map();
async function fetchReportMeta(code, opts = {}) {
  code = safeCode(code);
  const file = path.join(cacheDir(code), "meta.json");
  if (!opts.fresh) {
    const cached = readJson(file);
    if (cached && cached.code === code && cached.fights && cached.masterData) return cached;
    if (metaInflight.has(code)) return metaInflight.get(code);
  }
  const task = (async () => {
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
  })();
  if (opts.fresh) return task;
  metaInflight.set(code, task);
  try {
    return await task;
  } finally {
    metaInflight.delete(code);
  }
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

const eventsInflight = new Map();
async function fetchFightEvents(code, fight, opts = {}) {
  code = safeCode(code);
  const fightId = Number(fight && fight.id);
  if (!Number.isInteger(fightId) || fightId < 0) throw new Error("Некорректный id боя");
  const file = path.join(cacheDir(code), `f${fightId}.json`);
  if (!opts.fresh) {
    const cached = readJson(file);
    if (cached && cached.fight && Array.isArray(cached.events)) return cached;
  }
  const flightKey = `${code}:${fightId}`;
  if (!opts.fresh && eventsInflight.has(flightKey)) return eventsInflight.get(flightKey);
  const task = (async () => {
    let all = [];
    let next = null;
    let pages = 0;
    do {
      const data = await gql(EVENTS_QUERY, {
        code,
        fightIDs: [fightId],
        start: next || fight.startTime,
        end: fight.endTime,
      });
      const report = data && data.reportData && data.reportData.report;
      if (!report || !report.events) throw new Error("WCL не вернул события боя " + fight.id);
      const ev = report.events;
      all = all.concat(ev.data || []);
      next = ev.nextPageTimestamp;
      pages++;
    } while (next);
    const out = { fight, events: all, pages, fetchedAt: new Date().toISOString() };
    writeJsonAtomic(file, out);
    return out;
  })();
  if (opts.fresh) return task;
  eventsInflight.set(flightKey, task);
  try {
    return await task;
  } finally {
    eventsInflight.delete(flightKey);
  }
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
