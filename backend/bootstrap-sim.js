const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const crypto = require("crypto");

const VERSION = "v1.0.181";
const URL = process.env.WOWSIMCLI_URL || `https://github.com/wowsims/forever/releases/download/${VERSION}/wowsimcli_linux_amd64.zip`;
const SHA256 = "3793f92a305d00ef8ccefd840bea9b7b70dd322debd01310dc04df2c4f2e83f4";
const TARGET = path.join(__dirname, "bin", "wowsimcli-linux-amd64");
const TIMEOUT_MS = Math.max(5000, Number(process.env.WOWSIMCLI_DOWNLOAD_TIMEOUT_MS || 45000));

function extractSingleFile(zip) {
  let eocd = -1;
  for (let i = zip.length - 22; i >= Math.max(0, zip.length - 65557); i--) {
    if (zip.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error("zip: EOCD not found");
  const count = zip.readUInt16LE(eocd + 10);
  let off = zip.readUInt32LE(eocd + 16);
  for (let i = 0; i < count; i++) {
    if (off + 46 > zip.length || zip.readUInt32LE(off) !== 0x02014b50) break;
    const method = zip.readUInt16LE(off + 10);
    const compSize = zip.readUInt32LE(off + 20);
    const uncompSize = zip.readUInt32LE(off + 24);
    const nameLen = zip.readUInt16LE(off + 28);
    const extraLen = zip.readUInt16LE(off + 30);
    const commentLen = zip.readUInt16LE(off + 32);
    const localOff = zip.readUInt32LE(off + 42);
    const name = zip.slice(off + 46, off + 46 + nameLen).toString("utf8");
    off += 46 + nameLen + extraLen + commentLen;
    if (name.endsWith("/")) continue;
    if (zip.readUInt32LE(localOff) !== 0x04034b50) throw new Error("zip: bad local header");
    const lNameLen = zip.readUInt16LE(localOff + 26);
    const lExtraLen = zip.readUInt16LE(localOff + 28);
    const dataStart = localOff + 30 + lNameLen + lExtraLen;
    const comp = zip.slice(dataStart, dataStart + compSize);
    let out;
    if (method === 0) out = comp;
    else if (method === 8) out = zlib.inflateRawSync(comp);
    else throw new Error(`zip: unsupported method ${method}`);
    if (uncompSize && out.length !== uncompSize) throw new Error("zip: size mismatch");
    return out;
  }
  throw new Error("zip: no file entry");
}

async function main() {
  if (process.platform !== "linux" || process.arch !== "x64") {
    console.log(`bootstrap-sim: skip (${process.platform}/${process.arch})`);
    return;
  }
  if (process.env.WOWSIMCLI && fs.existsSync(process.env.WOWSIMCLI)) {
    console.log("bootstrap-sim: WOWSIMCLI already configured");
    return;
  }
  if (fs.existsSync(TARGET)) {
    try {
      fs.chmodSync(TARGET, 0o755);
    } catch {
      // ignore
    }
    console.log("bootstrap-sim: binary already present");
    return;
  }
  console.log(`bootstrap-sim: downloading wowsimcli ${VERSION}`);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(URL, { redirect: "follow", signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    const sha = crypto.createHash("sha256").update(buf).digest("hex");
    if (process.env.WOWSIMCLI_SKIP_VERIFY !== "1" && sha !== SHA256) {
      throw new Error(`checksum mismatch: ${sha}`);
    }
    const exe = extractSingleFile(buf);
    if (exe.length < 10 * 1024 * 1024) throw new Error("unexpected binary size");
    fs.mkdirSync(path.dirname(TARGET), { recursive: true });
    const tmp = `${TARGET}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, exe);
    fs.chmodSync(tmp, 0o755);
    fs.renameSync(tmp, TARGET);
    console.log(`bootstrap-sim: installed ${TARGET} (${exe.length} bytes)`);
  } catch (e) {
    console.error(`bootstrap-sim: download failed: ${String((e && e.message) || e)}`);
  } finally {
    clearTimeout(timer);
  }
}

if (require.main === module) {
  main().then(() => process.exit(0)).catch((e) => {
    console.error(`bootstrap-sim: ${String((e && e.message) || e)}`);
    process.exit(0);
  });
}

module.exports = { extractSingleFile, TARGET, URL, SHA256 };
