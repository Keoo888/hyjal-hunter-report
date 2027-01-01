const path = require("path");
const crypto = require("crypto");
const { mapLimit } = require("./async");
const {
  CACHE_DIR,
  gql,
  fetchReportMeta,
  fetchFightEvents,
  readJson,
  writeJsonAtomic,
  safeCode,
} = require("./wcl");

const RANKINGS_DIR = path.join(CACHE_DIR, "_rankings");
const TOP_DIR = path.join(CACHE_DIR, "_top");
const PD_DIR = path.join(CACHE_DIR, "_pd");
const RANKINGS_TTL_MS = Number(process.env.WCL_RANKINGS_TTL_MS || 6 * 60 * 60 * 1000);
const TOP_N = Math.max(1, Math.min(5, Number(process.env.WCL_TOP_N || 3)));

const CAST_CAT = [
  ["Auto Shot", "auto"],
  ["Aimed Shot", "aimed"],
  ["Multi-Shot", "multi"],
  ["Volley", "volley"],
  ["Serpent Sting", "serpent"],
  ["Arcane Shot", "arcane"],
  ["Sniper Shot", "sniper"],
  ["Summon Hawk", "hawk"],
  ["Hunter's Mark", "hm"],
  ["Aspect of the Hawk", "aspect"],
  ["Rapid Fire", "rf"],
  ["Blood Fury", "bf"],
  ["Berserking", "berserking"],
  ["Blackhand's Breadth", "bh"],
  ["Major Frenzy Potion", "frenzy"],
  ["Dark Rune", "rune"],
  ["Demonic Rune", "rune"],
  ["Major Mana Potion", "mana"],
  ["Restore Mana", "mana"],
  ["Explosive Trap", "trap"],
  ["Immolation Trap", "immolation"],
  ["Raptor Strike", "melee"],
  ["Melee", "melee"],
  ["Goblin Sapper Charge", "sapper"],
  ["Ez-Thro Dynamite", "dynamite"],
  ["Dense Dynamite", "dynamite"],
  ["SAF-T Clever Dynamite", "dynamite"],
];

const CPM_KEYS = ["auto", "aimed", "multi", "volley", "serpent", "arcane", "sniper", "hawk", "hm", "aspect", "rf", "bf", "berserking", "bh", "frenzy", "rune", "mana", "trap", "immolation", "melee", "sapper", "dynamite", "track"];

function castCat(name) {
  for (const [n, k] of CAST_CAT) if (name === n) return k;
  if (String(name || "").startsWith("Track ")) return "track";
  return null;
}

function analyzeTopFight(events, masterData, fight, playerName) {
  const abilities = {};
  for (const a of (masterData && masterData.abilities) || []) abilities[a.gameID] = a.name || "id" + a.gameID;
  const actors = (masterData && masterData.actors) || [];
  const actorById = {};
  for (const a of actors) actorById[a.id] = a;
  const me =
    actors.find((a) => a.type === "Player" && a.name === playerName) ||
    actors.find((a) => a.type === "Player" && String(a.name || "").toLowerCase() === String(playerName || "").toLowerCase());
  if (!me) throw new Error(`Игрок ${playerName} не найден в событиях`);
  const pid = me.id;
  const petIds = new Set(actors.filter((a) => a.petOwner === pid).map((a) => a.id));
  const t0 = fight.startTime;
  const dur = (fight.endTime - fight.startTime) / 1000;
  let playerDmg = 0;
  let petDmg = 0;
  const castCnt = {};
  const castCats = {};
  const dmgByAbility = {};
  const firstTimes = {};
  let castEvents = 0;
  let combatant = null;
  for (const e of events) {
    if (e.type === "combatantinfo" && e.sourceID === pid) {
      const auras = (e.auras || []).map((a) => ({ name: a.name, source: a.source }));
      combatant = {
        specID: e.specID || null,
        agility: e.agility,
        intellect: e.intellect,
        stamina: e.stamina,
        strength: e.strength,
        auras,
        selfAuras: auras.filter((a) => a.source === pid).map((a) => a.name),
        allAuras: auras.map((a) => a.name),
        gear: (e.gear || []).map((g, idx) => ({
          slot: g.slot != null ? g.slot : idx,
          id: g.id,
          itemLevel: g.itemLevel,
          quality: g.quality,
          permanentEnchant: g.permanentEnchant || null,
          gems: g.gems || null,
          setID: g.setID || null,
        })),
        talentTree: e.talentTree || [],
      };
      continue;
    }
    const isOwner = e.sourceID === pid || petIds.has(e.sourceID);
    if (!isOwner) continue;
    if (e.type === "damage" && e.amount) {
      if (e.sourceID === pid) playerDmg += e.amount;
      else petDmg += e.amount;
      const n = abilities[e.abilityGameID] || "id" + e.abilityGameID;
      dmgByAbility[n] = (dmgByAbility[n] || 0) + e.amount;
    } else if (e.type === "cast" && e.sourceID === pid) {
      castEvents++;
      const n = abilities[e.abilityGameID] || "id" + e.abilityGameID;
      castCnt[n] = (castCnt[n] || 0) + 1;
      const cat = castCat(n);
      if (cat) castCats[cat] = (castCats[cat] || 0) + 1;
      const t = +((e.timestamp - t0) / 1000).toFixed(2);
      if (["Rapid Fire", "Blood Fury", "Blackhand's Breadth", "Major Frenzy Potion", "Dark Rune", "Demonic Rune", "Major Mana Potion", "Summon Hawk", "Sniper Shot", "Hunter's Mark", "Aspect of the Hawk"].includes(n) && firstTimes[n] === undefined) {
        firstTimes[n] = t;
      }
    }
  }
  const totalDmg = playerDmg + petDmg;
  const cpm = {};
  for (const k of CPM_KEYS) cpm[k] = +(((castCats[k] || 0) / dur) * 60).toFixed(2);
  return {
    name: playerName,
    dur: +dur.toFixed(1),
    dps: +(totalDmg / dur).toFixed(1),
    playerDps: +(playerDmg / dur).toFixed(1),
    petDps: +(petDmg / dur).toFixed(1),
    totalDmg: Math.round(totalDmg),
    playerDmg: Math.round(playerDmg),
    petDmg: Math.round(petDmg),
    casts: castEvents,
    castCnt,
    castCats,
    cpm,
    firstTimes,
    dmgByAbility: Object.fromEntries(
      Object.entries(dmgByAbility)
        .sort((a, b) => b[1] - a[1])
        .map(([k, v]) => [k, Math.round(v)])
    ),
    pets: [...petIds].map((id) => actorById[id] && actorById[id].name).filter(Boolean),
    combatant,
  };
}

function safeFightId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 0) throw new Error("Некорректный id боя");
  return id;
}

function rankingsPath(encounterID) {
  return path.join(RANKINGS_DIR, `e${Number(encounterID)}.json`);
}

const rankingsInflight = new Map();
async function fetchRankings(encounterID, opts = {}) {
  const enc = Number(encounterID);
  if (!Number.isInteger(enc) || enc <= 0) return [];
  const file = rankingsPath(enc);
  if (!opts.fresh) {
    const cached = readJson(file);
    if (cached && Array.isArray(cached.rankings) && cached.fetchedAt && Date.now() - Date.parse(cached.fetchedAt) < RANKINGS_TTL_MS) {
      return cached.rankings;
    }
  }
  const flightKey = `${enc}|${opts.fresh ? "fresh" : "cached"}`;
  if (rankingsInflight.has(flightKey)) return rankingsInflight.get(flightKey);
  const task = (async () => {
    const query = `{worldData{encounter(id:${enc}){name characterRankings(className:"Hunter",specName:"Marksmanship",metric:dps,difficulty:3,size:20,page:1)}}}`;
    let data;
    try {
      data = await gql(query);
    } catch (e) {
      const cached = readJson(file);
      if (cached && Array.isArray(cached.rankings)) return cached.rankings;
      throw e;
    }
    const cr = data && data.worldData && data.worldData.encounter && data.worldData.encounter.characterRankings;
    const obj = typeof cr === "string" ? JSON.parse(cr) : cr;
    const arr = (obj && obj.rankings) || [];
    const seen = new Set();
    const out = [];
    for (const r of arr) {
      if (!r || !r.report || !r.report.code) continue;
      let reportCode;
      let fightId;
      try {
        reportCode = safeCode(r.report.code);
        fightId = safeFightId(r.report.fightID);
      } catch {
        continue;
      }
      const key = `${r.name}|${r.server ? r.server.id + ":" + r.server.name : ""}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        rank: out.length + 1,
        name: r.name,
        amount: +(Number(r.amount) || 0).toFixed(1),
        duration: +((Number(r.duration) || 0) / 1000).toFixed(1),
        report: reportCode,
        fightID: fightId,
        guild: r.guild ? r.guild.name : null,
        server: r.server ? `${r.server.name}-${r.server.region}` : null,
        bracketData: r.bracketData,
      });
      if (out.length >= 10) break;
    }
    writeJsonAtomic(file, { encounterID: enc, fetchedAt: new Date().toISOString(), rankings: out });
    return out;
  })();
  rankingsInflight.set(flightKey, task);
  try {
    return await task;
  } finally {
    rankingsInflight.delete(flightKey);
  }
}

function topCacheKey(code, fightID, name) {
  const safeReport = safeCode(code);
  const safeFight = safeFightId(fightID);
  const h = crypto.createHash("sha1").update(String(name || "")).digest("hex").slice(0, 10);
  return path.join(TOP_DIR, `${safeReport}_f${safeFight}_${h}.json`);
}

const topInflight = new Map();
async function fetchTopFight(code, fightID, playerName) {
  code = safeCode(code);
  fightID = safeFightId(fightID);
  const file = topCacheKey(code, fightID, playerName);
  const cached = readJson(file);
  if (cached && cached.stats) return cached;
  if (topInflight.has(file)) return topInflight.get(file);
  const task = (async () => {
    const meta = await fetchReportMeta(code);
    const fight = (meta.fights || []).find((f) => Number(f.id) === Number(fightID));
    if (!fight) throw new Error(`Бой ${fightID} не найден в отчёте ${code}`);
    const fd = await fetchFightEvents(code, fight);
    const stats = analyzeTopFight(fd.events, meta.masterData, fight, playerName);
    const out = { report: code, fightID: Number(fightID), player: playerName, fetchedAt: new Date().toISOString(), stats };
    writeJsonAtomic(file, out);
    return out;
  })();
  topInflight.set(file, task);
  try {
    return await task;
  } finally {
    topInflight.delete(file);
  }
}

function pdCacheKey(code, fightID) {
  const safeReport = safeCode(code);
  const safeFight = safeFightId(fightID);
  return path.join(PD_DIR, `${safeReport}_f${safeFight}.json`);
}

const pdInflight = new Map();
async function fetchPlayerDetails(code, fightID, playerName) {
  code = safeCode(code);
  fightID = safeFightId(fightID);
  const file = pdCacheKey(code, fightID);
  let cached = readJson(file);
  if (!cached || !cached.players) {
    if (pdInflight.has(file)) cached = await pdInflight.get(file);
    else {
      const task = (async () => {
        const q = `query($code:String,$f:[Int]){reportData{report(code:$code){playerDetails(fightIDs:$f,includeCombatantInfo:true)}}}`;
        const data = await gql(q, { code, f: [Number(fightID)] });
        let pd = data && data.reportData && data.reportData.report && data.reportData.report.playerDetails;
        if (typeof pd === "string") pd = JSON.parse(pd);
        const pdata = pd && (pd.data ? pd.data.playerDetails : pd.playerDetails);
        const all = [...((pdata && pdata.tanks) || []), ...((pdata && pdata.healers) || []), ...((pdata && pdata.dps) || [])];
        const out = {
          report: code,
          fightID: Number(fightID),
          fetchedAt: new Date().toISOString(),
          players: all.map((p) => ({
            name: p.name,
            type: p.type,
            specs: p.specs || [],
            minItemLevel: p.minItemLevel,
            maxItemLevel: p.maxItemLevel,
            potionUse: p.potionUse,
            stats: (p.combatantInfo && p.combatantInfo.stats) || null,
            talentTree: (p.combatantInfo && p.combatantInfo.talentTree) || [],
            specIDs: (p.combatantInfo && p.combatantInfo.specIDs) || [],
            gear: ((p.combatantInfo && p.combatantInfo.gear) || []).map((g) => ({
              slot: g.slot,
              id: g.id,
              name: g.name || null,
              itemLevel: g.itemLevel,
              quality: g.quality,
              permanentEnchant: g.permanentEnchant || null,
              permanentEnchantName: g.permanentEnchantName || null,
              gems: g.gems || null,
              gemNames: g.gemNames || null,
              setID: g.setID || null,
              temporaryEnchant: g.temporaryEnchant || null,
            })),
          })),
        };
        writeJsonAtomic(file, out);
        return out;
      })();
      pdInflight.set(file, task);
      try {
        cached = await task;
      } finally {
        pdInflight.delete(file);
      }
    }
  }
  const needle = String(playerName || "").toLowerCase();
  const p =
    cached.players.find((x) => x.name === playerName) ||
    cached.players.find((x) => String(x.name || "").toLowerCase() === needle) ||
    cached.players.find((x) => String(x.name || "").toLowerCase().includes(needle));
  if (!p) throw new Error(`Игрок ${playerName} не найден в playerDetails`);
  return p;
}

function buildTopEntryStats(fight, templateFight) {
  const cpm = {};
  for (const k of CPM_KEYS) cpm[k] = fight.dur ? +((((fight.castCnt && fight.castCnt[k]) || 0) / fight.dur) * 60).toFixed(2) : 0;
  return {
    name: fight.name,
    dur: fight.dur,
    dps: fight.dps,
    playerDps: fight.playerDps,
    petDps: fight.petDps,
    castCnt: fight.castCnt || {},
    castCats: fight.castCnt || {},
    cpm,
    firstTimes: fight.firstTimes || {},
  };
}

async function enrichTop({ data, meta, player, code, progress }) {
  const fights = data.fights || [];
  const out = {
    generatedAt: new Date().toISOString(),
    method: {
      rankings: "WCL characterRankings: Hunter / Marksmanship, metric dps, difficulty 3, size 20, page 1",
      events: "WCL events dataType All; damage = player + pets (petOwner); casts = player cast events; DPS = total damage / fight duration",
      topN: TOP_N,
      dpsNote:
        "DPS игрока — по событиям лога (игрок + питомцы, как в остальном отчёте). DPS топов — рейтинг WCL: у части записей события включают урон от механик и окружения, поэтому DPS сравнивается по рейтингу WCL. Касты и каст/мин — по событиям боёв.",
    },
    bosses: [],
  };
  const detailsCache = new Map();
  const bossConcurrency = Math.max(1, Math.min(5, Number(process.env.WCL_TOP_BOSS_CONCURRENCY || 3)));
  out.bosses = await mapLimit(fights, bossConcurrency, async (f, i) => {
    if (progress) progress(`Сравниваю с топами WCL: ${f.name} (${i + 1} из ${fights.length})`);
    const encounterID = f.encounterID || null;
    const entry = {
      ourFightId: f.id,
      encounterId: encounterID,
      boss: f.name,
      short: f.short || f.name,
      rankingsTop: [],
      top: [],
      egor: buildTopEntryStats(f),
    };
    if (encounterID) {
      try {
        const rankings = await fetchRankings(encounterID);
        entry.rankingsTop = rankings.slice(0, 10);
        for (const r of rankings.slice(0, TOP_N)) {
          try {
            const tf = await fetchTopFight(r.report, r.fightID, r.name);
            const st = tf.stats;
            const key = `${r.report}|${r.fightID}|${r.name}`;
            let details = detailsCache.get(key);
            if (details === undefined) {
              details = fetchPlayerDetails(r.report, r.fightID, r.name).catch(() => null);
              detailsCache.set(key, details);
            }
            details = await details;
            entry.top.push({
              rank: r.rank,
              name: r.name,
              dur: st.dur,
              rankingDps: r.amount,
              dps: st.dps,
              playerDps: st.playerDps,
              petDps: st.petDps,
              report: r.report,
              fightID: r.fightID,
              guild: r.guild,
              server: r.server,
              castCnt: st.castCnt,
              castCats: st.castCats,
              cpm: st.cpm,
              firstTimes: st.firstTimes,
              dmgByAbility: st.dmgByAbility || {},
              combatant: st.combatant,
              details,
            });
          } catch (e) {
            entry.top.push({
              rank: r.rank,
              name: r.name,
              dur: r.duration,
              rankingDps: r.amount,
              report: r.report,
              fightID: r.fightID,
              guild: r.guild,
              server: r.server,
              error: String((e && e.message) || e).slice(0, 200),
              castCnt: {},
              castCats: {},
              cpm: {},
            });
          }
        }
      } catch (e) {
        entry.error = String((e && e.message) || e).slice(0, 300);
      }
    }
    return entry;
  });
  data.topCompare = out;
  return out;
}

module.exports = {
  analyzeTopFight,
  fetchRankings,
  fetchTopFight,
  fetchPlayerDetails,
  enrichTop,
  CPM_KEYS,
  castCat,
};
