const http = require("http");
const fs = require("fs");
const path = require("path");
const {
  parseReportInput,
  fetchReportMeta,
  resolvePlayer,
  listHyjalFights,
} = require("./lib/wcl");
const { createJob, getJob, listJobs, reportPath } = require("./lib/jobs");
const { hasSimCli } = require("./lib/sim");

const PUBLIC_DIR = path.join(__dirname, "public");
const HOST = process.env.HOST || (process.env.SERVER_PORT ? "0.0.0.0" : "127.0.0.1");
const PORT = Number(process.env.PORT || process.env.SERVER_PORT || 8787);
const MAX_BODY = 64 * 1024;

function baseHeaders(extra = {}) {
  return {
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    ...extra,
  };
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, baseHeaders({ "Content-Type": "text/plain; charset=utf-8", ...headers }));
  res.end(body);
}

function sendJson(res, status, obj) {
  res.writeHead(status, baseHeaders({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }));
  res.end(JSON.stringify(obj));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(new Error("Слишком большой запрос"));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("Некорректный JSON"));
      }
    });
    req.on("error", reject);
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
    let body;
    try {
      body = await readBody(req);
    } catch (e) {
      return sendJson(res, 400, { error: e.message });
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
    const job = createJob({
      code: input.code,
      player: resolved.player,
      sourceUrl: input.url,
    });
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
      "Content-Security-Policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'",
    });
  }

  if (req.method === "GET" && (pathname === "/" || pathname === "/index.html")) {
    return serveFile(res, path.join(PUBLIC_DIR, "index.html"), "text/html; charset=utf-8", {
      "Content-Security-Policy": "default-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; img-src data:; base-uri 'none'",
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

server.listen(PORT, HOST, () => {
  console.log(`Backend: http://${HOST}:${PORT}`);
});
