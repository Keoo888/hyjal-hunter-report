const http = require("http");
const fs = require("fs");
const path = require("path");
const {
  parseReportInput,
  fetchReportMeta,
  resolvePlayer,
  listHyjalFights,
} = require("./lib/wcl");
const { createJob, getJob, listJobs, reportPath, pendingCount, maxPendingJobs } = require("./lib/jobs");
const { hasSimCli } = require("./lib/sim");

const PUBLIC_DIR = path.join(__dirname, "public");
const HOST = process.env.HOST || "127.0.0.1";
const rawPort = Number(process.env.PORT || process.env.SERVER_PORT || 8787);
const PORT = Number.isInteger(rawPort) && rawPort >= 0 && rawPort <= 65535 ? rawPort : 8787;
const MAX_BODY = 64 * 1024;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const rawRateLimit = Number(process.env.API_RATE_LIMIT);
const API_RATE_LIMIT = Number.isFinite(rawRateLimit) ? Math.max(1, Math.min(10000, Math.floor(rawRateLimit))) : 20;
const rateBuckets = new Map();

function normalizeHost(host) {
  return String(host || "").trim().toLowerCase().replace(/^\[|\]$/g, "");
}

function isLoopbackHost(host) {
  const h = normalizeHost(host);
  return h === "localhost" || h === "127.0.0.1" || h === "::1";
}

function hostHeaderName(req) {
  const raw = req.headers && req.headers.host;
  if (!raw) return null;
  try {
    return normalizeHost(new URL("http://" + raw).hostname);
  } catch {
    return null;
  }
}

function isAllowedHost(req) {
  if (!isLoopbackHost(HOST)) return true;
  const h = hostHeaderName(req);
  return !!h && isLoopbackHost(h);
}

function isJsonContentType(req) {
  const ct = String((req.headers && req.headers["content-type"]) || "").split(";")[0].trim().toLowerCase();
  return ct === "application/json";
}

function isAllowedOrigin(req) {
  const origin = req.headers && req.headers.origin;
  if (!origin) return true;
  if (origin === "null") return false;
  try {
    const o = new URL(origin);
    if (o.protocol !== "http:" && o.protocol !== "https:") return false;
    return o.host.toLowerCase() === String(req.headers.host || "").toLowerCase();
  } catch {
    return false;
  }
}

function checkRateLimit(key) {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now - bucket.start >= RATE_LIMIT_WINDOW_MS) {
    rateBuckets.set(key, { start: now, count: 1 });
    if (rateBuckets.size > 1000) {
      for (const [k, b] of rateBuckets) {
        if (now - b.start >= RATE_LIMIT_WINDOW_MS) rateBuckets.delete(k);
      }
    }
    return { allowed: true, retryAfter: 0 };
  }
  bucket.count++;
  if (bucket.count > API_RATE_LIMIT) {
    return { allowed: false, retryAfter: Math.max(1, Math.ceil((RATE_LIMIT_WINDOW_MS - (now - bucket.start)) / 1000)) };
  }
  return { allowed: true, retryAfter: 0 };
}

function baseHeaders(extra = {}) {
  return {
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    ...extra,
  };
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, baseHeaders({ "Content-Type": "text/plain; charset=utf-8", ...headers }));
  res.end(body);
}

function sendJson(res, status, obj, extraHeaders = {}) {
  res.writeHead(status, baseHeaders({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extraHeaders }));
  res.end(JSON.stringify(obj));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    let done = false;
    const chunks = [];
    const fail = (e) => {
      if (done) return;
      done = true;
      reject(e);
    };
    req.on("data", (c) => {
      if (done) return;
      size += c.length;
      if (size > MAX_BODY) {
        const e = new Error("Слишком большой запрос");
        e.statusCode = 413;
        fail(e);
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => {
      if (done) return;
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        fail(new Error("Некорректный JSON"));
      }
    });
    req.on("aborted", () => fail(new Error("Запрос прерван")));
    req.on("error", fail);
  });
}

function serveFile(res, file, contentType, extraHeaders = {}) {
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, "not found");
    res.writeHead(200, baseHeaders({ "Content-Type": contentType, ...extraHeaders }));
    res.end(data);
  });
}

async function handle(req, res) {
  if (!isAllowedHost(req)) return sendJson(res, 403, { error: "Доступ разрешён только с localhost" });
  const url = new URL(req.url, "http://localhost");
  const pathname = url.pathname;

  if (req.method === "GET" && pathname === "/api/health") {
    return sendJson(res, 200, { ok: true, simConfigured: hasSimCli(), version: "backend 1.1" });
  }

  if (req.method === "GET" && pathname === "/api/jobs") {
    return sendJson(res, 200, { jobs: listJobs() });
  }

  const jobMatch = pathname.match(/^\/api\/jobs\/([a-f0-9-]{36})$/);
  if (req.method === "GET" && jobMatch) {
    const job = getJob(jobMatch[1]);
    if (!job) return sendJson(res, 404, { error: "Задача не найдена" });
    return sendJson(res, 200, job);
  }

  if (req.method === "POST" && pathname === "/api/reports") {
    if (!isJsonContentType(req)) return sendJson(res, 415, { error: "Ожидается Content-Type: application/json" });
    if (!isAllowedOrigin(req)) return sendJson(res, 403, { error: "Запрос с другого origin отклонён" });
    const limit = checkRateLimit(req.socket.remoteAddress || "local");
    if (!limit.allowed) {
      return sendJson(res, 429, { error: "Слишком много запросов — попробуй позже" }, { "Retry-After": String(limit.retryAfter) });
    }
    if (pendingCount() >= maxPendingJobs()) {
      return sendJson(res, 429, { error: "Очередь задач заполнена — попробуй позже" });
    }
    let body;
    try {
      body = await readBody(req);
    } catch (e) {
      return sendJson(res, e.statusCode || 400, { error: e.message });
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return sendJson(res, 400, { error: "Ожидается JSON-объект" });
    }
    if (typeof body.url !== "string") {
      return sendJson(res, 400, { error: "Вставь ссылку на отчёт Warcraft Logs" });
    }
    if (body.player != null && typeof body.player !== "string") {
      return sendJson(res, 400, { error: "Имя охотника должно быть строкой" });
    }
    if (typeof body.player === "string" && body.player.length > 100) {
      return sendJson(res, 400, { error: "Слишком длинное имя охотника" });
    }
    let input;
    try {
      input = parseReportInput(body.url);
    } catch (e) {
      return sendJson(res, 400, { error: e.message });
    }
    let meta;
    try {
      meta = await fetchReportMeta(input.code);
    } catch (e) {
      return sendJson(res, 502, { error: String(e.message || e).slice(0, 500) });
    }
    let resolved;
    try {
      resolved = resolvePlayer(meta, { player: body.player, sourceId: input.sourceId });
    } catch (e) {
      return sendJson(res, 400, { error: e.message });
    }
    if (!resolved.player) {
      return sendJson(res, 200, {
        needsPlayer: true,
        reportCode: input.code,
        candidates: resolved.candidates.map((h) => ({ name: h.name, server: h.server })),
      });
    }
    const { kills } = listHyjalFights(meta, resolved.player.id);
    if (!kills.length) {
      return sendJson(res, 400, { error: `У охотника ${resolved.player.name} нет киллов Hyjal Summit в этом отчёте` });
    }
    let job;
    try {
      job = createJob({
        code: input.code,
        player: resolved.player,
        sourceUrl: input.url,
      });
    } catch (e) {
      if (e && e.code === "QUEUE_FULL") return sendJson(res, 429, { error: e.message });
      throw e;
    }
    return sendJson(res, 202, { jobId: job.id, status: job.status });
  }

  const reportMatch = pathname.match(/^\/r\/([a-f0-9-]{36})(\/data\.json)?$/);
  if (req.method === "GET" && reportMatch) {
    const id = reportMatch[1];
    const isData = !!reportMatch[2];
    let file;
    try {
      file = reportPath(id, isData ? "report.json" : "report.html");
    } catch {
      return send(res, 404, "not found");
    }
    if (!file) return send(res, 404, "not found");
    if (isData) return serveFile(res, file, "application/json; charset=utf-8", { "Cache-Control": "no-store" });
    return serveFile(res, file, "text/html; charset=utf-8", {
      "Cache-Control": "no-store",
      "Content-Security-Policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; object-src 'none'; base-uri 'none'; form-action 'none'",
    });
  }

  if (req.method === "GET" && (pathname === "/" || pathname === "/index.html")) {
    return serveFile(res, path.join(PUBLIC_DIR, "index.html"), "text/html; charset=utf-8", {
      "Cache-Control": "no-store",
      "Content-Security-Policy": "default-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; img-src data:; object-src 'none'; base-uri 'none'; form-action 'none'",
    });
  }

  if (pathname === "/favicon.ico") {
    res.writeHead(204);
    return res.end();
  }

  return send(res, 404, "not found");
}

const server = http.createServer((req, res) => {
  handle(req, res).catch((e) => {
    console.error("request error:", e.message);
    if (!res.headersSent) sendJson(res, 500, { error: "Внутренняя ошибка сервера" });
    else res.end();
  });
});

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    console.log(`Backend: http://${HOST}:${PORT}`);
    if (!isLoopbackHost(HOST)) {
      console.warn("Внимание: backend доступен не только с localhost — не выставляй его в интернет без авторизации и HTTPS.");
    }
  });
}

module.exports = { server, isLoopbackHost, isAllowedHost, isAllowedOrigin, isJsonContentType, checkRateLimit };
