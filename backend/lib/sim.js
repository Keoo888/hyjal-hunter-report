const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execFile, spawn } = require("child_process");
const { promisify } = require("util");
const execFileAsync = promisify(execFile);
const { DATA_DIR, ROOT } = require("./wcl");

const LOCAL_SIM_DIR = path.join(__dirname, "..", "templates", "sim");
const SIM_TPL_DIR = fs.existsSync(path.join(LOCAL_SIM_DIR, "v_hyjal_gear.siml")) ? LOCAL_SIM_DIR : path.join(ROOT, "sim");
function defaultCliCandidates() {
  const localName = process.platform === "win32" ? "wowsimcli.exe" : process.platform === "darwin" ? "wowsimcli-darwin" : "wowsimcli-linux-amd64";
  const rootName = process.platform === "win32" ? "wowsimcli.exe" : "wowsimcli";
  return [
    path.join(__dirname, "..", "bin", localName),
    path.join(__dirname, "..", "bin", rootName),
    path.join(ROOT, "wowsimcli", rootName),
  ];
}
const CLI = process.env.WOWSIMCLI || defaultCliCandidates().find((p) => fs.existsSync(p)) || defaultCliCandidates()[0];
const BASE_SIML = path.join(SIM_TPL_DIR, "v_hyjal_gear.siml");
const BIS_SIML = path.join(SIM_TPL_DIR, "wowsims.siml");
const APL_FILE = path.join(SIM_TPL_DIR, "hunter_hyjal.apl.siml");
const SIM_CACHE_DIR = path.join(DATA_DIR, "cache", "_sim");
const SIM_WORK_DIR = path.join(DATA_DIR, "sim");
const ITERATIONS = Math.max(100, Number(process.env.SIM_ITERATIONS || 2000));
const APL_ITERATIONS = Math.max(50, Number(process.env.SIM_APL_ITERATIONS || 200));
const TIMEOUT_MS = Math.max(10000, Number(process.env.SIM_TIMEOUT_MS || 180000));
const LONE_TALENTS = "5-0053552511523051-3";
const SLOT_KEYS = { 0: "head", 1: "neck", 2: "shoulder", 4: "chest", 5: "waist", 6: "legs", 7: "feet", 8: "wrist", 9: "hands", 10: "finger1", 11: "finger2", 12: "trinket1", 13: "trinket2", 14: "back", 15: "main_hand", 17: "ranged" };
const ENCHANT_MAP = { 1508: 2543, 664: 8720 };
const GEAR_UPGRADES_ENABLED = process.env.SIM_GEAR_UPGRADES !== "0";
const TOP_SIMS_ENABLED = process.env.SIM_TOP_SIMS !== "0";
const BIS_ITEMS = {
  head: { id: 280898, enchantId: 2543, name: "Wildstalker's Helm", ru: "Голова" },
  neck: { id: 279498, enchantId: 904, name: "Locket of Forbidden Love", ru: "Шея" },
  shoulder: { id: 280897, name: "Wildstalker's Spaulders", ru: "Плечи" },
  back: { id: 278962, enchantId: 7667, name: "Omenfur Pelt", ru: "Плащ" },
  chest: { id: 280896, enchantId: 1891, name: "Wildstalker's Breastplate", ru: "Грудь" },
  wrist: { id: 226885, enchantId: 7656, name: "Kindred Bands", ru: "Запястья" },
  hands: { id: 280893, enchantId: 8206, name: "Wildstalker's Gauntlets", ru: "Руки" },
  waist: { id: 278308, name: "Moonsplitter Cord", ru: "Пояс" },
  legs: { id: 278436, enchantId: 2543, name: "Leggings of Borrowed Flesh", ru: "Ноги" },
  feet: { id: 280894, enchantId: 8737, name: "Wildstalker's Greaves", ru: "Ступни" },
  finger1: { id: 278433, name: "Loop of Lingering Echoes", ru: "Кольцо 1" },
  finger2: { id: 278426, name: "Gloomrunner's Ring", ru: "Кольцо 2" },
  trinket1: { id: 13965, name: "Blackhand's Breadth", ru: "Тринкет 1" },
  trinket2: { id: 19120, name: "Rune of the Guard Captain", ru: "Тринкет 2" },
  main_hand: { id: 278669, enchantId: 2646, name: "Blackmaw Chopper", ru: "Оружие ближнего боя" },
  ranged: { id: 272594, enchantId: 8720, name: "Premier High Warlord's Recurve", ru: "Лук" },
};
const SLOT_INDEX = { head: 0, neck: 1, shoulder: 2, chest: 4, waist: 5, legs: 6, feet: 7, wrist: 8, hands: 9, finger1: 10, finger2: 11, trinket1: 12, trinket2: 13, back: 14, main_hand: 15, ranged: 17 };
const NAME_FIX = {
  75: "Auto Shot",
  20904: "Aimed Shot",
  19434: "Aimed Shot",
  14287: "Arcane Shot",
  13555: "Serpent Sting",
  13554: "Serpent Sting",
  13553: "Serpent Sting",
  13552: "Serpent Sting",
  13551: "Serpent Sting",
  13550: "Serpent Sting",
  13549: "Serpent Sting",
  1310786: "Sniper Shot",
  1293527: "Summon Hawk",
  1293248: "Summon Hawk",
  1312637: "Summon Hawk",
  2643: "Multi-Shot",
  14295: "Volley",
  1279715: "Volley",
  1279721: "Volley",
  14325: "Hunter's Mark",
  3045: "Rapid Fire",
  20572: "Blood Fury",
  1318944: "Blackhand's Breadth",
  1251940: "Major Frenzy Potion",
  250943: "Major Frenzy Potion",
  12662: "Demonic Rune",
  13444: "Major Mana Potion",
  13965: "Blackhand's Breadth",
};

function childEnv() {
  const env = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (/TOKEN|SECRET|PASSWORD|CREDENTIAL|AUTH|COOKIE|API_KEY/i.test(k)) continue;
    env[k] = v;
  }
  return env;
}

function ensureCliExecutable() {
  if (process.platform === "win32") return;
  try {
    const st = fs.statSync(CLI);
    if (!(st.mode & 0o111)) fs.chmodSync(CLI, 0o755);
  } catch {
    // ignore
  }
}

function hasSimCli() {
  try {
    if (!fs.existsSync(CLI)) return false;
    ensureCliExecutable();
    return true;
  } catch {
    return false;
  }
}


function runCliWithStdin(args, input, timeoutMs = TIMEOUT_MS) {
  ensureCliExecutable();
  return new Promise((resolve, reject) => {
    const child = spawn(CLI, args, { stdio: ["pipe", "pipe", "pipe"], env: childEnv() });
    const out = [];
    const err = [];
    let finished = false;
    const finish = (fn, value) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      fn(value);
    };
    const timer = setTimeout(() => {
      try { child.kill(); } catch {}
      finish(reject, new Error("wowsimcli: timeout"));
    }, timeoutMs);
    child.stdout.on("data", (d) => out.push(d));
    child.stderr.on("data", (d) => err.push(d));
    child.on("error", (e) => finish(reject, e));
    child.on("close", (code) => {
      if (code !== 0) {
        finish(reject, new Error(Buffer.concat(err).toString("utf8").slice(0, 300) || `wowsimcli exit ${code}`));
        return;
      }
      finish(resolve, Buffer.concat(out).toString("utf8"));
    });
    child.stdin.on("error", () => {});
    child.stdin.end(input);
  });
}

function hashOf(text) {
  return crypto.createHash("sha1").update(String(text)).digest("hex");
}

function withSim(s, iterations = ITERATIONS) {
  return s.replace("settings:", `sim:\n  iterations ${iterations}\n\nsettings:`);
}

function addTargets(s, n) {
  if (n <= 1) return s;
  const tstart = s.indexOf("  targets(id=31146");
  const tend = s.indexOf("  area_types");
  if (tstart < 0 || tend < 0) return s;
  const tblock = s.slice(tstart, tend);
  let add = "";
  for (let i = 2; i <= n; i++) {
    add += tblock.replace("id=31146", "id=3114" + (3 + i)).replace('name="Raid Target"', `name="Raid Target ${i}"`);
  }
  return s.slice(0, tstart) + tblock + add + s.slice(tend);
}

function noPet(s) {
  return s.replace(/^  pet_type cat\r?\n/m, "").replace(/^  pet_uptime 1\r?\n/m, "");
}

function noHawk(s) {
  return s.replace("var ${Use Summon Hawk} = true", "var ${Use Summon Hawk} = false");
}

function loneWolf(s) {
  return noHawk(noPet(s.replace(/talents "[^"]+"/, `talents "${LONE_TALENTS}"`)));
}

function setVar(s, name, val) {
  const re = new RegExp(`var \\$\\{${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\} = (true|false)`);
  if (!re.test(s)) return s;
  return s.replace(re, `var \${${name}} = ${val}`);
}

function hideRow(s, substr) {
  const lines = s.split(/\r?\n/);
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes(substr)) {
      const indent = lines[i].match(/^(\s*)/)[1].length;
      while (i + 1 < lines.length && lines[i + 1].trim() && lines[i + 1].match(/^(\s*)/)[1].length > indent) i++;
      continue;
    }
    out.push(lines[i]);
  }
  return out.join("\n");
}

function gearBlock(gear) {
  let block = "gear:\n";
  for (const g of gear || []) {
    const slot = SLOT_KEYS[g.slot];
    const id = Number(g && g.id);
    if (!slot || !Number.isInteger(id) || id <= 0) continue;
    const enchantId = Number(g && g.enchantId);
    const hasEnchant = Number.isInteger(enchantId) && enchantId > 0;
    if (id === 226885) {
      block += `  ${slot.padEnd(10)} kindred_bands${hasEnchant ? " + bracer_agility_7656" : ""}\n`;
      continue;
    }
    const ench = hasEnchant ? `,"enchant":${ENCHANT_MAP[enchantId] || enchantId}` : "";
    block += `  ${slot.padEnd(10)} \`{"id":${id}${ench}}\`\n`;
  }
  block += "  bonus_stats()\n";
  return block;
}

function makeSiml({ template, gear, buildKey, targets = 1, duration = 180, variant = "base", iterations = ITERATIONS }) {
  let s = fs.readFileSync(template, "utf8");
  if (template === BIS_SIML) {
    s = s.replace("settings:", `sim:\n  iterations ${iterations}\n\nsettings:`);
  } else {
    s = withSim(s, iterations);
  }
  if (gear) s = s.replace(/gear:\n[\s\S]*?\nitem_swap:/, gearBlock(gear) + "\nitem_swap:");
  const wantLone = variant === "lone_wolf" || variant === "lone" || (buildKey === "lone" && variant !== "ff");
  if (wantLone) s = loneWolf(s);
  if (variant === "no_pet" || variant === "no_pet_no_hawk") s = noPet(s);
  if (variant === "no_hawk" || variant === "no_pet_no_hawk") s = noHawk(s);
  if (variant === "ff") {
    s = s.replace(/talents "[^"]+"/, `talents "50212005001-0053052001523051-3"`);
  }
  if (variant === "st_serpent_overlap2s") s = addTargets(s.replace("max_overlap=0ms", "max_overlap=2s"), 1);
  else if (variant === "2t_no_multidot") s = addTargets(s.replace("max_dots=3", "max_dots=1"), 2);
  else if (variant === "2t_no_multishot") s = hideRow(addTargets(s, 2), "cast multi_shot if number_targets >= 2");
  else if (variant === "4t_no_volley") s = hideRow(addTargets(s, 4), "channel volley");
  else if (variant === "4t_no_multishot") s = hideRow(addTargets(s, 4), "cast multi_shot if number_targets >= 2");
  else if (variant === "4t_no_volley_ms") s = hideRow(hideRow(addTargets(s, 4), "channel volley"), "cast multi_shot if number_targets >= 2");
  else s = addTargets(s, targets);
  if (duration && duration !== 180) s = s.replace(/  duration 180\r?\n  duration_variation 5/, `  duration ${duration}\n  duration_variation 0`);
  return s;
}

function extractSimSummary(raw) {
  const pl = raw.raidMetrics.parties[0].players[0];
  const n = raw.iterationsDone;
  const casts = {};
  let nonAutoCasts = 0;
  for (const a of pl.actions || []) {
    const id = a.id || {};
    const key = id.spellId || id.otherAction || id.otherId || id.itemId;
    const nm = NAME_FIX[key] || (id.otherAction === "OtherActionShoot" || id.otherId === "OtherActionShoot" ? "Auto Shot" : null);
    let c = 0;
    for (const t of a.targets || []) c += t.casts || 0;
    if (nm) casts[nm] = +((casts[nm] || 0) + c / n).toFixed(1);
    const isCastAction = (id.spellId != null && id.spellId !== 75) || id.itemId != null;
    if (isCastAction) nonAutoCasts += c / n;
  }
  const petDps = +((pl.pets || []).reduce((s, p) => s + ((p.dps && p.dps.avg) || 0), 0)).toFixed(1);
  return {
    dps: +raw.raidMetrics.dps.avg.toFixed(1),
    stdev: +raw.raidMetrics.dps.stdev.toFixed(1),
    petDps,
    nonAutoCasts: +nonAutoCasts.toFixed(1),
    casts,
  };
}

async function runSimText(simlText, iterations = ITERATIONS) {
  fs.mkdirSync(SIM_CACHE_DIR, { recursive: true });
  fs.mkdirSync(SIM_WORK_DIR, { recursive: true });
  const key = hashOf(`${simlText}|${iterations}|${CLI}`);
  const cacheFile = path.join(SIM_CACHE_DIR, `${key}.json`);
  try {
    const cached = JSON.parse(fs.readFileSync(cacheFile, "utf8"));
    if (cached && cached.dps) return cached;
  } catch {
    // miss
  }
  const inFile = path.join(SIM_WORK_DIR, `${key}.siml`);
  const outFile = path.join(SIM_WORK_DIR, `${key}.json`);
  fs.writeFileSync(inFile, simlText);
  try {
    ensureCliExecutable();
    await execFileAsync(CLI, ["sim", "--infile", inFile, "--outfile", outFile], { timeout: TIMEOUT_MS, maxBuffer: 32 * 1024 * 1024, env: childEnv() });
  } catch (e) {
    throw new Error(`wowsimcli: ${String((e && e.stderr) || (e && e.message) || e).slice(0, 300)}`);
  }
  const raw = JSON.parse(fs.readFileSync(outFile, "utf8"));
  const summary = extractSimSummary(raw);
  fs.writeFileSync(cacheFile, JSON.stringify(summary));
  return summary;
}

function dedupeAplTimeline(timeline) {
  const out = [];
  for (const e of timeline || []) {
    let k = null;
    if (/Cast Spell\(Aimed Shot/.test(e.label)) k = "aimed";
    else if (/Cast Spell\(Arcane Shot/.test(e.label)) k = null;
    else if (/Cast Spell\(Sniper Shot/.test(e.label)) k = "sniper";
    else if (/Cast Spell\(Multi-Shot/.test(e.label)) k = "multi";
    else if (/Cast Spell\(Volley/.test(e.label)) k = "volley";
    else if (/Cast Spell\(Hunter's Mark/.test(e.label)) k = "hm";
    else if (/Cast Spell\(Aspect of the Hawk/.test(e.label)) k = "aspect";
    else if (/Multidot\(Serpent Sting/.test(e.label)) k = "serpent";
    else continue;
    if (!k) continue;
    const t = e.timeMs / 1000;
    const last = out[out.length - 1];
    if (last && last.k === k && t - last.t <= 0.8) continue;
    out.push({ t: +t.toFixed(2), k });
  }
  return out;
}

async function runAplSim(settingsText, targets, buildKey) {
  const aplText = fs.readFileSync(APL_FILE, "utf8");
  const apl = buildKey === "lone" ? noHawk(aplText) : aplText;
  const settings = addTargets(settingsText.replace(/\nsim:\n[\s\S]*?\n\nsettings:/, "\nsettings:"), targets);
  const key = hashOf(`${settings}|${apl}|${APL_ITERATIONS}`);
  const cacheFile = path.join(SIM_CACHE_DIR, `apl_${key}.json`);
  try {
    const cached = JSON.parse(fs.readFileSync(cacheFile, "utf8"));
    if (Array.isArray(cached)) return cached;
  } catch {
    // miss
  }
  fs.mkdirSync(SIM_WORK_DIR, { recursive: true });
  const settingsFile = path.join(SIM_WORK_DIR, `apl_settings_${key}.siml`);
  const aplFile = path.join(SIM_WORK_DIR, `apl_${key}.apl.siml`);
  fs.writeFileSync(settingsFile, settings);
  fs.writeFileSync(aplFile, apl);
  const req = { siml: apl, path: aplFile, settingsFile, iterations: APL_ITERATIONS, seed: 1, timeline: true, timelineLimit: 500 };
  let out;
  try {
    const stdout = await runCliWithStdin(["siml", "sim"], JSON.stringify(req), TIMEOUT_MS);
    out = JSON.parse(stdout);
  } catch (e) {
    throw new Error(`wowsimcli APL: ${String((e && e.message) || e).slice(0, 300)}`);
  }
  const casts = dedupeAplTimeline(out.timeline || []);
  fs.writeFileSync(cacheFile, JSON.stringify(casts));
  return casts;
}


async function runTopBossSims({ data, buildCompare, playerBuild, progress }) {
  if (!TOP_SIMS_ENABLED || !data.topCompare || !buildCompare) return null;
  const topEntries = buildCompare.topEntries || [];
  const bossShort = {};
  for (const b of buildCompare.bosses || []) bossShort[b.id] = b.short;
  const fightsById = {};
  for (const f of data.fights || []) fightsById[f.id] = f;
  const bossTop = [];
  for (const b of data.topCompare.bosses || []) {
    const top = (b.top || []).find((t) => t && !t.error && t.rankingDps);
    if (!top) continue;
    const entry = topEntries.find((e) => e.report === top.report && e.fightID === top.fightID && e.name === top.name);
    if (!entry || !entry.gear || !entry.gear.length) continue;
    if (progress) progress(`Сим топ-1 WCL: ${b.short || b.boss}`);
    const ourFight = fightsById[b.ourFightId];
    const avgTargets = ourFight ? ourFight.avgTargets : 1;
    const targets = Math.max(1, Math.min(4, Math.round(avgTargets || 1)));
    const topBuild = entry.buildKey === "lone" ? "lone" : "focused";
    const dur = Math.max(30, Math.round(top.dur || 180));
    try {
      const text = makeSiml({ template: BASE_SIML, gear: entry.gear, buildKey: topBuild, targets, duration: dur, variant: "base", iterations: ITERATIONS });
      const sim = await runSimText(text, ITERATIONS);
      const dmg = top.dmgByAbility || {};
      const total = Object.values(dmg).reduce((s, x) => s + (Number(x) || 0), 0);
      const aoeKeys = ["Multi-Shot", "Volley", "Explosive Trap", "Goblin Sapper Charge", "Dense Dynamite", "SAF-T Clever Dynamite", "Ez-Thro Dynamite", "Immolation Trap"];
      const aoe = aoeKeys.reduce((s, k) => s + (Number(dmg[k]) || 0), 0);
      bossTop.push({
        ourFightId: b.ourFightId,
        boss: b.boss,
        short: bossShort[b.ourFightId] || b.short || b.boss,
        player: top.name,
        buildKey: entry.buildKey,
        ilvl: entry.ilvl,
        setPieces: entry.setPieces,
        ranged: ((entry.gear || []).find((g) => g.slot === 17) || {}).name || "",
        dur: top.dur,
        targets,
        avgTargets: +(avgTargets || 1).toFixed(2),
        actualDps: top.rankingDps,
        simDps: sim.dps,
        simStdev: sim.stdev,
        deltaPct: +(((top.rankingDps / sim.dps) - 1) * 100).toFixed(1),
        aoeShare: total ? +((aoe / total) * 100).toFixed(1) : 0,
        petDps: +(top.petDps || 0).toFixed(1),
      });
    } catch {
      // skip failed top sim
    }
  }
  return { archetypes: {}, bossTop };
}

async function runGearUpgrades({ own, playerBuild, base, progress }) {
  if (!GEAR_UPGRADES_ENABLED || !base || !own || !own.gear || !own.gear.length) return null;
  if (progress) progress("Сим апгрейдов гира по слотам");
  const curBySlot = {};
  for (const g of own.gear) if (g.slot != null) curBySlot[g.slot] = g;
  const upgrades = [];
  const runVariant = async (key, label, replacements) => {
    const gear = own.gear.map((g) => ({ ...g }));
    for (const [slotName, item] of replacements) {
      const idx = SLOT_INDEX[slotName];
      const pos = gear.findIndex((g) => g.slot === idx);
      const next = { slot: idx, id: item.id, enchantId: item.enchantId || null, name: item.name };
      if (pos >= 0) gear[pos] = next;
      else gear.push(next);
    }
    const text = makeSiml({ template: BASE_SIML, gear, buildKey: playerBuild, targets: 1, variant: "base", iterations: ITERATIONS });
    const res = await runSimText(text, ITERATIONS);
    const delta = +(res.dps - base.dps).toFixed(1);
    const pct = +(((res.dps / base.dps) - 1) * 100).toFixed(1);
    upgrades.push({ key, label, dps: res.dps, stdev: res.stdev, delta, pct });
  };
  for (const [slotName, item] of Object.entries(BIS_ITEMS)) {
    if (slotName === "trinket1" || slotName === "trinket2") continue;
    const idx = SLOT_INDEX[slotName];
    const cur = curBySlot[idx];
    if (cur && cur.id === item.id) continue;
    const curName = cur && cur.name ? cur.name : "-";
    await runVariant(slotName, `${item.ru}: ${curName} → ${item.name}`, [[slotName, item]]);
  }
  const bisTrinkets = ["trinket1", "trinket2"].map((s) => BIS_ITEMS[s]).filter(Boolean);
  const curTrinkets = ["trinket1", "trinket2"].map((s) => ({ slotName: s, item: curBySlot[SLOT_INDEX[s]] })).filter((x) => x.item);
  const missingTrinkets = bisTrinkets.filter((b) => !curTrinkets.some((x) => x.item.id === b.id));
  if (missingTrinkets.length) {
    const replace = curTrinkets.find((x) => !bisTrinkets.some((b) => b.id === x.item.id)) || curTrinkets[0] || { slotName: "trinket1", item: null };
    for (const item of missingTrinkets) {
      await runVariant(replace.slotName, `Тринкет: ${replace.item && replace.item.name ? replace.item.name : "-"} → ${item.name}`, [[replace.slotName, item]]);
    }
  }
  await runVariant("t1_2p", "2P Tier 1: Wildstalker's Spaulders + Gauntlets", [["shoulder", BIS_ITEMS.shoulder], ["hands", BIS_ITEMS.hands]]);
  await runVariant("t1_4p", "4P Tier 1: Helm + Spaulders + Gauntlets + Greaves", [["head", BIS_ITEMS.head], ["shoulder", BIS_ITEMS.shoulder], ["hands", BIS_ITEMS.hands], ["feet", BIS_ITEMS.feet]]);
  await runVariant("t1_5p", "5P Tier 1: Helm + Spaulders + Breastplate + Gauntlets + Greaves", [["head", BIS_ITEMS.head], ["shoulder", BIS_ITEMS.shoulder], ["chest", BIS_ITEMS.chest], ["hands", BIS_ITEMS.hands], ["feet", BIS_ITEMS.feet]]);
  return { base: { dps: base.dps, stdev: base.stdev }, upgrades };
}

async function enrichSim({ data, buildCompare, progress }) {
  if (!hasSimCli()) return { buildSim: null, apl: null, simMeta: null };
  if (!buildCompare || !buildCompare.egor || !buildCompare.egor.gear || !buildCompare.egor.gear.length) {
    return { buildSim: null, apl: null, simMeta: null };
  }
  const own = buildCompare.egor;
  const playerBuild = own.buildKey === "lone" ? "lone" : own.buildKey === "hybrid" ? "focused" : own.buildKey;
  const gear = own.gear;
  const bisTemplate = fs.readFileSync(BIS_SIML, "utf8");
  const buildSim = {};
  const run = async (name, cfg, fn) => {
    if (progress) progress(`Сим wowsimcli: ${name}`);
    try {
      const res = await fn();
      buildSim[name] = res;
    } catch (e) {
      buildSim[name] = { error: String((e && e.message) || e).slice(0, 200) };
    }
  };
  const baseTemplate = fs.readFileSync(BASE_SIML, "utf8");
  const mk = (cfg) => makeSiml({ template: BASE_SIML, gear, buildKey: playerBuild, ...cfg });
  const runBase = async (name, targets, variant = "base", buildKeyOverride = null) => {
    await run(name, null, async () => {
      const text = makeSiml({ template: BASE_SIML, gear, buildKey: buildKeyOverride || playerBuild, targets, variant, iterations: ITERATIONS });
      return runSimText(text, ITERATIONS);
    });
  };
  await runBase("st_base", 1);
  await runBase("2t_base", 2);
  await runBase("4t_base", 4);
  if (playerBuild === "lone") {
    await runBase("st_ff", 1, "ff", "focused");
    await runBase("2t_ff", 2, "ff", "focused");
    await runBase("4t_ff", 4, "ff", "focused");
    buildSim.st_lone_wolf = buildSim.st_base;
    buildSim["2t_lone_wolf"] = buildSim["2t_base"];
    buildSim["4t_lone_wolf"] = buildSim["4t_base"];
    buildSim.st_no_pet = buildSim.st_base;
    buildSim.st_no_hawk = buildSim.st_base;
    buildSim.st_no_pet_no_hawk = buildSim.st_base;
  } else {
    await runBase("st_no_pet", 1, "no_pet");
    await runBase("st_no_hawk", 1, "no_hawk");
    await runBase("st_no_pet_no_hawk", 1, "no_pet_no_hawk");
    await runBase("st_lone_wolf", 1, "lone_wolf");
    await runBase("2t_lone_wolf", 2, "lone_wolf");
    await runBase("4t_lone_wolf", 4, "lone_wolf");
  }
  await runBase("st_serpent_overlap2s", 1, "st_serpent_overlap2s");
  await runBase("2t_no_multidot", 2, "2t_no_multidot");
  await runBase("2t_no_multishot", 2, "2t_no_multishot");
  await runBase("4t_no_volley", 4, "4t_no_volley");
  await runBase("4t_no_multishot", 4, "4t_no_multishot");
  await runBase("4t_no_volley_ms", 4, "4t_no_volley_ms");
  const runBis = async (name, targets, variant) => {
    await run(name, null, async () => {
      const text = makeSiml({ template: BIS_SIML, gear: null, buildKey: variant === "lone_wolf" ? "lone" : "focused", targets, variant, iterations: ITERATIONS });
      return runSimText(text, ITERATIONS);
    });
  };
  await runBis("st_bis_pet", 1, "base");
  await runBis("2t_bis_pet", 2, "base");
  await runBis("4t_bis_pet", 4, "base");
  await runBis("st_bis_lone_wolf", 1, "lone_wolf");
  await runBis("2t_bis_lone_wolf", 2, "lone_wolf");
  await runBis("4t_bis_lone_wolf", 4, "lone_wolf");
  let buildTopSims = null;
  try {
    buildTopSims = await runTopBossSims({ data, buildCompare, playerBuild, progress });
  } catch {
    buildTopSims = null;
  }
  let gearUpgrades = null;
  try {
    gearUpgrades = await runGearUpgrades({ own, playerBuild, base: buildSim.st_base, progress });
  } catch {
    gearUpgrades = null;
  }
  let apl = null;
  try {
    if (progress) progress("Сим APL: эталонные таймлайны ST / 2T / 4T");
    const stSettings = makeSiml({ template: BASE_SIML, gear, buildKey: playerBuild, targets: 1, variant: "base", iterations: ITERATIONS });
    const twoSettings = makeSiml({ template: BASE_SIML, gear, buildKey: playerBuild, targets: 2, variant: "base", iterations: ITERATIONS });
    const fourSettings = makeSiml({ template: BASE_SIML, gear, buildKey: playerBuild, targets: 4, variant: "base", iterations: ITERATIONS });
    const [st, two, four] = await Promise.all([
      runAplSim(stSettings, 1, playerBuild),
      runAplSim(twoSettings, 2, playerBuild),
      runAplSim(fourSettings, 4, playerBuild),
    ]);
    apl = { st, "2t": two, "4t": four };
  } catch {
    apl = null;
  }
  const meta = { iterations: ITERATIONS, cli: path.basename(CLI), playerBuild };
  return { buildSim, apl, simMeta: meta, buildTopSims, gearUpgrades };
}

module.exports = {
  childEnv,
  enrichSim,
  hasSimCli,
  runSimText,
  runAplSim,
  makeSiml,
  extractSimSummary,
  dedupeAplTimeline,
  gearBlock,
  ENCHANT_MAP,
};
