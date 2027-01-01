const { fetchPlayerDetails } = require("./top");
const { shortOf } = require("./template-data");

const BIS = [
  { slot: "head", name: "Wildstalker's Helm" },
  { slot: "neck", name: "Locket of Forbidden Love" },
  { slot: "shoulder", name: "Wildstalker's Spaulders" },
  { slot: "back", name: "Omenfur Pelt" },
  { slot: "chest", name: "Wildstalker's Breastplate" },
  { slot: "wrist", name: "Kindred Bands" },
  { slot: "hands", name: "Wildstalker's Gauntlets" },
  { slot: "waist", name: "Moonsplitter Cord" },
  { slot: "legs", name: "Leggings of Borrowed Flesh" },
  { slot: "feet", name: "Wildstalker's Greaves" },
  { slot: "finger1", name: "Loop of Lingering Echoes" },
  { slot: "finger2", name: "Gloomrunner's Ring" },
  { slot: "trinket1", name: "Blackhand's Breadth" },
  { slot: "trinket2", name: "Rune of the Guard Captain" },
  { slot: "main_hand", name: "Blackmaw Chopper" },
  { slot: "ranged", name: "Premier High Warlord's Recurve" },
];

const TALENT_SET = new Set(["Rapid Killing", "Careful Aim", "Focused Fire", "Rapid Recuperation", "Lone Wolf"]);

function pointsOf(tree) {
  let bm = 0;
  let mm = 0;
  let sv = 0;
  for (const t of tree || []) {
    const r = t.rank || 0;
    if (t.nodeID >= 110000) sv += r;
    else if (t.nodeID >= 104990) mm += r;
    else bm += r;
  }
  return { bm, mm, sv };
}

function buildKey(auras) {
  const list = auras || [];
  const lw = list.includes("Lone Wolf");
  const ff = list.includes("Focused Fire");
  return lw && ff ? "hybrid" : lw ? "lone" : ff ? "focused" : "other";
}

function extractCombatant(events, playerId) {
  for (const e of events || []) {
    if (e.type !== "combatantinfo" || e.sourceID !== playerId) continue;
    const auras = (e.auras || []).map((a) => ({ name: a.name, source: a.source }));
    return {
      specID: e.specID || null,
      agility: e.agility,
      critRanged: e.critRanged,
      intellect: e.intellect,
      stamina: e.stamina,
      strength: e.strength,
      auras,
      selfAuras: auras.filter((a) => a.source === playerId).map((a) => a.name),
      allAuras: auras.map((a) => a.name),
      gear: (e.gear || []).map((g, idx) => ({
        slot: g.slot != null ? g.slot : idx,
        id: g.id,
        itemLevel: g.itemLevel,
        quality: g.quality,
        permanentEnchant: g.permanentEnchant || null,
        setID: g.setID || null,
      })),
      talentTree: e.talentTree || [],
    };
  }
  return null;
}

function buildInfoFrom(details, combatant, fallbackIlvl) {
  const tree = (details && details.talentTree) || (combatant && combatant.talentTree) || [];
  const selfAuras = (combatant && combatant.selfAuras) || [];
  const stats = (details && details.stats) || {};
  const num = (name, fallback) => (stats[name] && stats[name].min != null ? stats[name].min : fallback != null ? fallback : null);
  const gear = ((details && details.gear) || []).map((g) => ({
    slot: g.slot,
    id: g.id,
    name: g.name,
    itemLevel: g.itemLevel,
    setID: g.setID || null,
    enchant: g.permanentEnchantName || null,
    enchantId: g.permanentEnchant || null,
  }));
  return {
    points: pointsOf(tree),
    buildKey: buildKey(selfAuras),
    ilvl: details && details.minItemLevel != null ? details.minItemLevel : fallbackIlvl != null ? fallbackIlvl : null,
    agi: num("Agility", combatant && combatant.agility),
    crit: num("Crit", combatant && combatant.critRanged),
    int: num("Intellect", combatant && combatant.intellect),
    sta: num("Stamina", combatant && combatant.stamina),
    setPieces: gear.filter((g) => g.setID === 2101).length,
    gear,
    auras: selfAuras,
    allAuras: (combatant && combatant.allAuras) || [],
    specID: combatant && combatant.specID,
  };
}

async function buildBuildCompare({ data, meta, player, code, fightData }) {
  const fights = data.fights || [];
  if (!fights.length) return null;
  const firstFight = fights[0];
  const fd = (fightData || []).find((x) => x.fight && Number(x.fight.id) === Number(firstFight.id)) || (fightData || [])[0];
  const ownCombatant = fd ? extractCombatant(fd.events, player.id) : null;
  let ownDetails = null;
  try {
    ownDetails = await fetchPlayerDetails(code, firstFight.id, player.name);
  } catch {
    ownDetails = null;
  }
  const own = buildInfoFrom(ownDetails, ownCombatant, data.meta.ilvl);
  if (!own.auras.length) {
    own.buildKey = data.meta.build === "Lone Wolf" ? "lone" : data.meta.build === "Focused Fire" ? "focused" : "other";
  }
  const topCompare = data.topCompare;
  const topEntries = [];
  const gearByKey = new Map();
  const petMap = new Map();
  const auraMap = new Map();
  for (const boss of (topCompare && topCompare.bosses) || []) {
    for (const t of boss.top || []) {
      const key = `${t.report}|${t.fightID}|${t.name}`;
      petMap.set(key, t.petDps || 0);
      const combatant = t.combatant || null;
      if (combatant && combatant.selfAuras) auraMap.set(key, combatant.selfAuras);
      if (!t.details && !combatant) continue;
      const info = buildInfoFrom(t.details, combatant, null);
      const entry = {
        boss: boss.short || boss.boss,
        ourFightId: boss.ourFightId,
        rank: t.rank,
        name: t.name,
        report: t.report,
        fightID: t.fightID,
        rankingDps: t.rankingDps,
        buildKey: info.buildKey,
        points: info.points,
        ilvl: info.ilvl,
        agi: info.agi,
        crit: info.crit,
        int: info.int,
        setPieces: info.setPieces,
        petDps: +(t.petDps || 0).toFixed(1),
        gear: info.gear,
      };
      topEntries.push(entry);
      gearByKey.set(key, { gear: info.gear, buildKey: info.buildKey });
    }
  }
  const counts = { lone: 0, focused: 0, hybrid: 0, other: 0 };
  const top1 = { lone: 0, focused: 0, hybrid: 0, other: 0 };
  for (const e of topEntries) {
    counts[e.buildKey] = (counts[e.buildKey] || 0) + 1;
    if (e.rank === 1) top1[e.buildKey] = (top1[e.buildKey] || 0) + 1;
  }
  const avg = (arr, f) => (arr.length ? +(arr.reduce((s, x) => s + (f(x) || 0), 0) / arr.length).toFixed(1) : null);
  const statsAvg = {};
  for (const k of ["lone", "focused", "hybrid"]) {
    const arr = topEntries.filter((e) => e.buildKey === k);
    statsAvg[k] = {
      n: arr.length,
      ilvl: avg(arr, (e) => e.ilvl),
      agi: avg(arr, (e) => e.agi),
      crit: avg(arr, (e) => e.crit),
      int: avg(arr, (e) => e.int),
      rankingDps: avg(arr, (e) => e.rankingDps),
      set2plus: arr.filter((e) => e.setPieces >= 2).length,
      petDps: avg(arr, (e) => e.petDps),
    };
  }
  const sameArr = topEntries.filter((e) => e.buildKey === "focused" && e.points.bm === 16 && e.points.mm === 32 && e.points.sv === 3);
  statsAvg.same = {
    n: sameArr.length,
    ilvl: avg(sameArr, (e) => e.ilvl),
    agi: avg(sameArr, (e) => e.agi),
    crit: avg(sameArr, (e) => e.crit),
    int: avg(sameArr, (e) => e.int),
    rankingDps: avg(sameArr, (e) => e.rankingDps),
    set2plus: sameArr.filter((e) => e.setPieces >= 2).length,
    petDps: avg(sameArr, (e) => e.petDps),
  };
  const fightsById = {};
  for (const f of fights) fightsById[f.id] = f;
  const bosses = fights.map((f) => {
    const b = (topCompare && topCompare.bosses || []).find((y) => y.ourFightId === f.id);
    const petDps = b && b.egor ? b.egor.petDps : f.petDps;
    const petBuilds = ((b && b.top) || [])
      .filter((t) => t.petDps > 20)
      .map((t) => ({ name: t.name, petDps: +t.petDps.toFixed(1) }));
    return {
      id: f.id,
      short: shortOf(f),
      dur: f.dur,
      dps: f.dps,
      catDps: f.petDps,
      hawkDps: f.hawk ? f.hawk.dps : 0,
      hawkCasts: f.hawk ? f.hawk.casts : 0,
      hawkUptime0: f.hawk ? f.hawk.inactive : 0,
      hawkUptime2: f.hawk ? f.hawk.uptime2 : 0,
      petDps: +(petDps || 0).toFixed(1),
      petShare: f.dps ? +((petDps || 0) / f.dps * 100).toFixed(1) : 0,
      topPetBuilds: petBuilds,
    };
  });
  const setDist = {};
  for (const e of topEntries) setDist[e.setPieces] = (setDist[e.setPieces] || 0) + 1;
  const set2101 = {
    egor: own.setPieces,
    dist: setDist,
    entries2plus: topEntries.filter((e) => e.setPieces >= 2).length,
    entries3plus: topEntries.filter((e) => e.setPieces >= 3).length,
    entries4plus: topEntries.filter((e) => e.setPieces >= 4).length,
    players2plus: new Set(topEntries.filter((e) => e.setPieces >= 2).map((e) => e.name)).size,
  };
  const buffCounts = {};
  for (const [, auras] of auraMap) {
    for (const a of auras) {
      if (TALENT_SET.has(a)) continue;
      if (a.startsWith("1.60.0 - Item - Tier 1")) continue;
      buffCounts[a] = (buffCounts[a] || 0) + 1;
    }
  }
  const ownBuffSet = new Set(own.auras);
  const buffs = Object.entries(buffCounts)
    .map(([name, count]) => ({ name, count, egor: ownBuffSet.has(name) }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 16);
  const cats = ["auto", "aimed", "multi", "volley", "serpent", "arcane", "sniper", "hawk", "hm", "rf", "bf", "bh", "frenzy", "rune", "trap", "bomb"];
  const cpmAvg = { lone: {}, focused: {}, same: {}, hybrid: {}, egor: {} };
  for (const k of cats) {
    for (const bk of ["lone", "focused", "same", "hybrid"]) {
      const arr = [];
      for (const boss of (topCompare && topCompare.bosses) || []) {
        for (const t of boss.top || []) {
          const kk = `${t.report}|${t.fightID}|${t.name}`;
          const hit = bk === "same" ? sameArr.some((e) => `${e.report}|${e.fightID}|${e.name}` === kk) : (topEntries.find((e) => `${e.report}|${e.fightID}|${e.name}` === kk) || {}).buildKey === bk;
          if (hit) arr.push((t.cpm && t.cpm[k]) || 0);
        }
      }
      cpmAvg[bk][k] = arr.length ? +(arr.reduce((s, x) => s + x, 0) / arr.length).toFixed(2) : 0;
    }
    const egVals = ((topCompare && topCompare.bosses) || []).map((b) => (b.egor && b.egor.cpm && b.egor.cpm[k]) || 0);
    cpmAvg.egor[k] = egVals.length ? +(egVals.reduce((s, x) => s + x, 0) / egVals.length).toFixed(2) : 0;
  }
  return {
    egor: own,
    counts,
    top1,
    statsAvg,
    topEntries,
    set2101,
    bosses,
    bis: BIS,
    buffs,
    cpmAvg,
    fightsById,
  };
}

module.exports = { buildBuildCompare, extractCombatant, buildKey, pointsOf, BIS };
