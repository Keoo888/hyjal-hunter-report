const KEY_BY_NAME = {
  "auto shot": "auto",
  "aimed shot": "aimed",
  "serpent sting": "serpent",
  "sniper shot": "sniper",
  "arcane shot": "arcane",
  "summon hawk": "hawk",
  "multi-shot": "multi",
  "volley": "volley",
  "hunter's mark": "hm",
  "aspect of the hawk": "aspect",
  "rapid fire": "rf",
  "blood fury": "bf",
  "berserking": "berserking",
  "blackhand's breadth": "bh",
  "major frenzy potion": "frenzy",
  "dark rune": "rune",
  "demonic rune": "rune",
  "major mana potion": "mana",
  "restore mana": "mana",
  "track beasts": "track",
  "track dragonkin": "track",
  "track giants": "track",
  "track humanoids": "track",
  "explosive trap": "trap",
  "immolation trap": "immolation",
  "raptor strike": "melee",
  "melee": "melee",
  "goblin sapper charge": "sapper",
  "ez-thro dynamite": "dynamite",
  "dense dynamite": "dynamite",
  "saf-t clever dynamite": "dynamite",
};

const KEY_BY_ID = {
  75: "auto",
  20904: "aimed",
  19434: "aimed",
  14287: "arcane",
  13555: "serpent",
  1310786: "sniper",
  1293527: "hawk",
  1293248: "hawk",
  1312637: "hawk",
  14325: "hm",
  3045: "rf",
  20572: "bf",
  20554: "berserking",
  1318944: "bh",
  13965: "bh",
  1251940: "frenzy",
  250943: "frenzy",
  27869: "rune",
  12662: "rune",
  16666: "rune",
  14295: "volley",
  1279715: "volley",
  2643: "multi",
  21390: "multi",
  1288961: "multi",
  1289053: "multi",
  1293958: "multi",
  14321: "aspect",
  14322: "aspect",
  13444: "mana",
  14325: "hm",
  14315: "trap",
  14317: "trap",
  1334709: "trap",
  14301: "immolation",
  14305: "immolation",
  13241: "sapper",
  23000: "dynamite",
  23063: "dynamite",
  1269282: "dynamite",
};

const LABEL_BY_KEY = {
  auto: "Auto Shot",
  aimed: "Aimed Shot",
  serpent: "Serpent Sting",
  sniper: "Sniper Shot",
  arcane: "Arcane Shot",
  hawk: "Summon Hawk",
  multi: "Multi-Shot",
  volley: "Volley",
  hm: "Hunter's Mark",
  aspect: "Aspect of the Hawk",
  rf: "Rapid Fire",
  bf: "Blood Fury",
  berserking: "Berserking",
  bh: "Blackhand's Breadth",
  frenzy: "Major Frenzy Potion",
  rune: "Dark Rune / Demonic Rune",
  mana: "Major Mana Potion (Restore Mana)",
  track: "Track",
  trap: "Explosive Trap",
  immolation: "Immolation Trap",
  sapper: "Goblin Sapper Charge",
  dynamite: "Dynamite",
  melee: "Raptor Strike / Melee",
  bomb: "Goblin Sapper / Dynamite",
};

const CAST_ROW_ORDER = ["auto", "aimed", "serpent", "sniper", "arcane", "hawk", "multi", "volley", "hm", "aspect", "rf", "bf", "berserking", "bh", "frenzy", "rune", "mana", "trap", "immolation", "melee", "sapper", "dynamite", "bomb", "track"];

const RACIAL_DEFS = [
  { race: "Orc", raceRu: "Орк", key: "bf", name: "Blood Fury", icon: "bf", cd: 120, offensive: true, ids: [20572], note: "DPS-кулдаун: +AP на 15 секунд, КД 2 минуты.", when: "Жать по КД, на пуле и под бурст." },
  { race: "Troll", raceRu: "Тролль", key: "berserking", name: "Berserking", icon: "berserking", cd: 180, offensive: true, ids: [20554], note: "DPS-кулдаун: +haste на 10 секунд, КД 3 минуты.", when: "Жать по КД, на пуле и под бурст." },
  { race: "Tauren", raceRu: "Таурен", key: "stomp", name: "War Stomp", icon: "stomp", cd: 90, offensive: false, ids: [20549, 1323209], note: "Стан по области на 2 секунды, КД 1,5 минуты.", when: "Ситуативно: контроль/интеррапт, когда нужно остановить каст или собрать аддов." },
  { race: "Undead", raceRu: "Нежить", key: "wotf", name: "Will of the Forsaken", icon: "wotf", cd: 120, offensive: false, ids: [7744, 20577, 20578], note: "Снимает страх, сон и очарование, КД 2 минуты.", when: "Ситуативно: снимать страх/сон/очарование по механике." },
  { race: "Dwarf", raceRu: "Дворф", key: "stoneform", name: "Stoneform", icon: "stoneform", cd: 120, offensive: false, ids: [20594], note: "Снимает кровотечение, яд и болезнь, +броня, КД 2 минуты.", when: "Ситуативно: снимать яд/кровотечение/болезнь." },
  { race: "Night Elf", raceRu: "Ночной эльф", key: "shadowmeld", name: "Shadowmeld", icon: "shadowmeld", cd: 0, offensive: false, ids: [20580, 1294462], note: "Скрытность, без КД.", when: "Ситуативно: скрытность/сброс агро по ситуации." },
  { race: "Gnome", raceRu: "Гном", key: "escape", name: "Escape Artist", icon: "escape", cd: 60, offensive: false, ids: [20589], note: "Снимает обездвиживание, КД 1 минута.", when: "Ситуативно: снимать рут/обездвиживание." },
  { race: "Human", raceRu: "Человек", key: "perception", name: "Perception", icon: "perception", cd: 180, offensive: false, ids: [20600], note: "Обнаружение скрытности, КД 3 минуты.", when: "Ситуативно: обнаружить скрытность в PvP/механике." },
];

const HM_ID = 14325;
const JOW_ID = 20355;
const JOW_GAIN = 20353;
const BOW_IDS = [25894, 19854, 19852];

const { pluralRu, fmtDurRu, fmtDurRuGen } = require("./dur");

function makeNameResolver(masterData) {
  const ab = {};
  for (const a of (masterData && masterData.abilities) || []) ab[a.gameID] = a.name;
  const rawName = (id) => ab[id] || null;
  const keyOf = (id) => {
    const raw = rawName(id);
    if (raw) {
      const k = KEY_BY_NAME[String(raw).toLowerCase()];
      if (k) return k;
    }
    return KEY_BY_ID[id] || null;
  };
  const labelOf = (id) => {
    const k = keyOf(id);
    if (k) return LABEL_BY_KEY[k];
    return rawName(id) || "id" + id;
  };
  const rawNameOf = (id) => rawName(id) || "id" + id;
  return { keyOf, labelOf, rawNameOf };
}

function mergeIntervals(intervals) {
  const arr = intervals.filter((x) => x[1] > x[0] + 0.05).sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const [s, e] of arr) {
    if (!out.length || s > out[out.length - 1][1] + 0.05) out.push([s, e]);
    else out[out.length - 1][1] = Math.max(out[out.length - 1][1], e);
  }
  return out;
}

function sumIntervals(intervals) {
  return mergeIntervals(intervals).reduce((s, [a, b]) => s + (b - a), 0);
}

function overlapSeconds(a, b) {
  let total = 0;
  for (const [a1, a2] of a) {
    for (const [b1, b2] of b) {
      const l = Math.max(a1, b1);
      const r = Math.min(a2, b2);
      if (r > l) total += r - l;
    }
  }
  return total;
}

function pointInIntervals(intervals, t) {
  return intervals.some(([a, b]) => t >= a && t <= b);
}

function gapsOf(intervals, dur, minGap = 1) {
  const merged = mergeIntervals(intervals);
  const gaps = [];
  let cur = 0;
  for (const [s, e] of merged) {
    if (s - cur >= minGap) gaps.push([+cur.toFixed(1), +s.toFixed(1)]);
    cur = Math.max(cur, e);
  }
  if (dur - cur >= minGap) gaps.push([+cur.toFixed(1), +dur.toFixed(1)]);
  return gaps;
}

function parseDebuff(events, t0, dur, abilityID, actors) {
  const byTarget = {};
  for (const e of events) {
    if (e.abilityGameID !== abilityID) continue;
    if (!["applydebuff", "refreshdebuff", "removedebuff"].includes(e.type)) continue;
    const t = Math.max(0, (e.timestamp - t0) / 1000);
    const x = (byTarget[e.targetID] = byTarget[e.targetID] || { events: [], src: null });
    x.events.push({ t, type: e.type });
    x.src = actors[e.sourceID] ? actors[e.sourceID].name : e.sourceID;
  }
  const result = {};
  for (const [tid, x] of Object.entries(byTarget)) {
    x.events.sort((a, b) => a.t - b.t);
    const intervals = [];
    let active = false;
    let start = 0;
    const first = x.events[0];
    if (first && (first.type === "removedebuff" || first.type === "refreshdebuff")) {
      active = true;
      start = 0;
    }
    for (const ev of x.events) {
      if (ev.type === "applydebuff" || ev.type === "refreshdebuff") {
        if (!active) {
          active = true;
          start = ev.t;
        }
      } else if (ev.type === "removedebuff") {
        if (active) {
          intervals.push([start, ev.t]);
          active = false;
        }
      }
    }
    if (active) intervals.push([start, dur]);
    result[tid] = { name: actors[tid] ? actors[tid].name : String(tid), src: x.src, intervals };
  }
  return result;
}

function activeAtFactory(events, t0, actors, playerId, petIds, dur) {
  const isFriendly = (id) => {
    if (id === playerId || petIds.has(id)) return true;
    const a = actors[id];
    return !!(a && (a.type === "Player" || a.type === "Pet" || a.petOwner));
  };
  const isEnemy = (id) => {
    const a = actors[id];
    if (!a) return true;
    if (a.type === "Player" || a.type === "Pet" || a.petOwner) return false;
    return true;
  };
  const targetTimes = {};
  for (const e of events) {
    if (e.type !== "damage" || !e.amount) continue;
    if (!isFriendly(e.sourceID) || !isEnemy(e.targetID)) continue;
    (targetTimes[e.targetID] = targetTimes[e.targetID] || []).push((e.timestamp - t0) / 1000);
  }
  const targets = Object.entries(targetTimes).map(([id, times]) => {
    times.sort((a, b) => a - b);
    const ivs = [];
    for (const t of times) {
      const a = Math.max(0, t - 3);
      const b = Math.min(dur, t + 3);
      if (b <= a) continue;
      const last = ivs[ivs.length - 1];
      if (!last || a > last[1] + 0.001) ivs.push([a, b]);
      else if (b > last[1]) last[1] = b;
    }
    const lifetime = ivs.reduce((s, [a, b]) => s + (b - a), 0);
    const a = actors[id];
    return {
      id: Number(id),
      name: a ? a.name : String(id),
      isBoss: !!(a && a.subType === "Boss"),
      ivs,
      lifetime,
    };
  });
  function activeAt(t) {
    let n = 0;
    for (const tg of targets) {
      if (tg.ivs.some(([a, b]) => t >= a && t <= b)) n++;
    }
    return n;
  }
  return { activeAt, targets };
}

function analyzeFight({ fight, events }, ctx) {
  const { actors, names, playerId, playerName, petIds, hawkIds } = ctx;
  const t0 = fight.startTime;
  const dur = (fight.endTime - fight.startTime) / 1000;
  const T = (ts) => (ts - t0) / 1000;
  const { activeAt, targets } = activeAtFactory(events, t0, actors, playerId, petIds, dur);

  const targetTime = { one: 0, two: 0, many: 0 };
  let targetSum = 0;
  let maxTargets = 1;
  let samples = 0;
  const phases = [];
  for (let t = 0; t < dur; t += 0.5) {
    const n = Math.max(1, activeAt(t + 0.25));
    targetSum += n;
    samples++;
    if (n > maxTargets) maxTargets = n;
    if (n >= 4) targetTime.many += 0.5;
    else if (n >= 2) targetTime.two += 0.5;
    else targetTime.one += 0.5;
    const capN = Math.min(5, n);
    const last = phases[phases.length - 1];
    if (last && last[2] === capN) last[1] = +(t + 0.5).toFixed(1);
    else phases.push([+t.toFixed(1), +(t + 0.5).toFixed(1), capN]);
  }
  const avgTargets = samples ? targetSum / samples : 1;

  const casts = [];
  const castCnt = {};
  const castCountsByBucket = { one: {}, two: {}, many: {} };
  const autoTimes = [];
  const nonAuto = [];
  let nonAutoCastEvents = 0;
  const dmgByAbility = {};
  const petDmgByAbility = {};
  let playerDmg = 0;
  let petDmg = 0;
  let hawkDmg = 0;
  let deaths = 0;
  let deathTime = null;
  let deathEnd = null;
  const feigns = [];
  const buffs = {};
  let hmCastsByPlayer = 0;
  const hmCasts = {};
  const manaGains = {};
  let jowProcs = 0;
  let jowMana = 0;
  let bowMana = 0;
  const manaCasts = {};
  const serpentEvents = [];
  const racialSeen = {};
  const racialCastTimes = {};
  const hawkSummons = [];
  let combatant = null;

  function touchBuff(name, type, t, stacks) {
    const b = (buffs[name] = buffs[name] || { active: false, start: 0, stacks: 0, uptime: 0, procs: 0 });
    if (type === "applybuff") {
      if (!b.active) {
        b.active = true;
        b.start = t;
        b.procs++;
      }
      b.stacks = stacks || 1;
    } else if (type === "refreshbuff") {
      if (!b.active) {
        b.active = true;
        b.start = t;
        b.procs++;
      }
      b.stacks = stacks || b.stacks || 1;
    } else if (type === "applybuffstack") {
      if (!b.active) {
        b.active = true;
        b.start = t;
        b.procs++;
      }
      b.stacks = stacks || b.stacks + 1;
    } else if (type === "removebuffstack") {
      b.stacks = stacks != null ? stacks : Math.max(0, b.stacks - 1);
      if (b.stacks <= 0 && b.active) {
        b.uptime += t - b.start;
        b.active = false;
      }
    } else if (type === "removebuff") {
      if (b.active) {
        b.uptime += t - b.start;
        b.active = false;
      }
      b.stacks = 0;
    }
  }

  for (const e of events) {
    if (e.type === "combatantinfo" && e.sourceID === playerId) {
      const gear = Array.isArray(e.gear)
        ? e.gear.filter((g, idx) => g && g.itemLevel > 0 && idx !== 3 && idx !== 18)
        : [];
      combatant = {
        specID: e.specID || null,
        ilvl: gear.length ? +(gear.reduce((s, g) => s + g.itemLevel, 0) / gear.length).toFixed(1) : null,
        auras: (e.auras || []).map((a) => a.name),
      };
      continue;
    }
    if (e.type === "damage" && e.amount) {
      if (e.sourceID === playerId) {
        playerDmg += e.amount;
        const label = names.labelOf(e.abilityGameID);
        dmgByAbility[label] = (dmgByAbility[label] || 0) + e.amount;
      } else if (petIds.has(e.sourceID)) {
        petDmg += e.amount;
        const label = names.labelOf(e.abilityGameID);
        petDmgByAbility[label] = (petDmgByAbility[label] || 0) + e.amount;
        if (hawkIds.has(e.sourceID)) hawkDmg += e.amount;
      }
      continue;
    }
    if (e.type === "cast" && e.sourceID === playerId) {
      const t = +T(e.timestamp).toFixed(2);
      for (const rd of RACIAL_DEFS) {
        if (!rd.ids.includes(e.abilityGameID)) continue;
        racialSeen[rd.race] = (racialSeen[rd.race] || 0) + 1;
        (racialCastTimes[rd.race] = racialCastTimes[rd.race] || []).push(t);
      }
      const key = names.keyOf(e.abilityGameID);
      const label = names.labelOf(e.abilityGameID);
      if (key !== "auto") nonAutoCastEvents++;
      if (key) {
        casts.push({ t, key, label });
        castCnt[key] = (castCnt[key] || 0) + 1;
        if (key === "auto") autoTimes.push(t);
        else {
          nonAuto.push({ t, key, label });
          const n = activeAt(t);
          const bucket = n >= 4 ? "many" : n >= 2 ? "two" : "one";
          castCountsByBucket[bucket][key] = (castCountsByBucket[bucket][key] || 0) + 1;
        }
        if (key === "hawk") hawkSummons.push(t);
        if (key === "hm") {
          hmCastsByPlayer++;
          hmCasts[playerName] = (hmCasts[playerName] || 0) + 1;
        }
        if (key === "rune" || key === "mana") manaCasts[key] = (manaCasts[key] || 0) + 1;
      }
      continue;
    }
    if (e.type === "death" && e.targetID === playerId) {
      const t = +T(e.timestamp).toFixed(1);
      if (e.feign) feigns.push(t);
      else {
        deaths++;
        deathTime = t;
        deathEnd = t;
      }
      continue;
    }
    if (e.targetID === playerId && ["applybuff", "refreshbuff", "applybuffstack", "removebuffstack", "removebuff"].includes(e.type)) {
      if (e.type === "applybuff" || e.type === "refreshbuff") {
        for (const rd of RACIAL_DEFS) if (rd.ids.includes(e.abilityGameID)) racialSeen[rd.race] = (racialSeen[rd.race] || 0) + 1;
      }
      touchBuff(names.rawNameOf(e.abilityGameID), e.type, T(e.timestamp), e.stackCount);
      continue;
    }
    if (e.abilityGameID === HM_ID && e.type === "cast") {
      const n = actors[e.sourceID] ? actors[e.sourceID].name : e.sourceID;
      hmCasts[n] = (hmCasts[n] || 0) + 1;
      continue;
    }
    if (e.type === "resourcechange" && e.targetID === playerId && e.resourceChange > 0) {
      const n = names.rawNameOf(e.abilityGameID);
      manaGains[n] = (manaGains[n] || 0) + e.resourceChange;
      if (e.abilityGameID === JOW_GAIN) {
        jowProcs++;
        jowMana += e.resourceChange;
      }
      if (BOW_IDS.includes(e.abilityGameID)) bowMana += e.resourceChange;
      continue;
    }
    if (e.sourceID === playerId && e.abilityGameID === 13555 && ["applydebuff", "refreshdebuff", "applydebuffstack", "removedebuff"].includes(e.type)) {
      serpentEvents.push({ t: T(e.timestamp), type: e.type, target: e.targetID });
      continue;
    }
  }

  for (const b of Object.values(buffs)) {
    if (b.active) {
      b.uptime += dur - b.start;
      b.active = false;
    }
  }

  const hmTargets = parseDebuff(events, t0, dur, HM_ID, actors);
  const hmAll = Object.values(hmTargets).flatMap((x) => x.intervals);
  const hmUptime = sumIntervals(hmAll);
  const hmGaps = gapsOf(hmAll, dur, 1);
  const hmByTarget = {};
  for (const [id, x] of Object.entries(hmTargets)) {
    hmByTarget[x.name] = { uptime: +sumIntervals(x.intervals).toFixed(1), src: x.src };
  }

  const jowTargets = parseDebuff(events, t0, dur, JOW_ID, actors);
  const jowAll = Object.values(jowTargets).flatMap((x) => x.intervals);
  const jowUptime = sumIntervals(jowAll);
  const jowGaps = gapsOf(jowAll, dur, 1);
  const jowByTarget = {};
  for (const [id, x] of Object.entries(jowTargets)) {
    jowByTarget[x.name] = { uptime: +sumIntervals(x.intervals).toFixed(1), src: x.src };
  }

  const serpByTarget = {};
  for (const s of serpentEvents) (serpByTarget[s.target] = serpByTarget[s.target] || []).push(s);
  const serpentTargets = [];
  let serpentTotalCasts = 0;
  let serpentEarly = 0;
  let serpentUptimeTotal = 0;
  for (const [tid, list] of Object.entries(serpByTarget)) {
    list.sort((a, b) => a.t - b.t);
    let castsOnTarget = 0;
    let early = 0;
    let lastApply = null;
    let active = false;
    let start = 0;
    let uptime = 0;
    const intervals = [];
    for (const s of list) {
      if (s.type === "applydebuff" || s.type === "refreshdebuff" || s.type === "applydebuffstack") {
        castsOnTarget++;
        if (lastApply != null) {
          intervals.push(+(s.t - lastApply).toFixed(1));
          if (s.t - lastApply < 13.0) early++;
        }
        lastApply = s.t;
        if (!active) {
          active = true;
          start = s.t;
        }
      } else if (s.type === "removedebuff" && active) {
        uptime += s.t - start;
        active = false;
      }
    }
    if (active) uptime += dur - start;
    serpentTotalCasts += castsOnTarget;
    serpentEarly += early;
    serpentUptimeTotal += uptime;
    serpentTargets.push({
      id: Number(tid),
      name: actors[tid] ? actors[tid].name : String(tid),
      casts: castsOnTarget,
      early,
      uptime: +uptime.toFixed(1),
      intervals,
    });
  }

  let serpMaxConcurrent = 0;
  for (const s of serpentEvents) {
    if (s.type === "removedebuff") continue;
    let n = 0;
    for (const list of Object.values(serpByTarget)) {
      let last = -1e9;
      let removed = false;
      for (const ev of list) {
        if (ev.t > s.t) break;
        if (ev.type === "applydebuff" || ev.type === "refreshdebuff" || ev.type === "applydebuffstack") {
          last = ev.t;
          removed = false;
        } else if (ev.type === "removedebuff") removed = true;
      }
      if (last > -1e8 && !removed && s.t - last < 15.5) n++;
    }
    if (n > serpMaxConcurrent) serpMaxConcurrent = n;
  }

  const serpIntervalsByTarget = {};
  for (const [tid, list] of Object.entries(serpByTarget)) {
    let active = false;
    let start = 0;
    const ivs = [];
    for (const s of list) {
      if (s.type === "removedebuff") {
        if (active) { ivs.push([start, s.t]); active = false; }
      } else if (!active) {
        active = true;
        start = s.t;
      }
    }
    if (active) ivs.push([start, dur]);
    serpIntervalsByTarget[tid] = mergeIntervals(ivs);
  }
  if (targets.length && !targets.some((tg) => tg.isBoss)) {
    const main = targets.reduce((a, b) => (b.lifetime > a.lifetime ? b : a));
    if (main) main.isBoss = true;
  }
  const targetMetrics = targets.map((tg) => {
    const ivs = serpIntervalsByTarget[String(tg.id)] || [];
    const stingUptime = overlapSeconds(tg.ivs, ivs);
    return {
      id: tg.id,
      name: tg.name,
      isBoss: !!tg.isBoss,
      lifetime: +tg.lifetime.toFixed(1),
      stingUptime: +stingUptime.toFixed(1),
      coverage: tg.lifetime > 0 ? Math.round((stingUptime / tg.lifetime) * 100) : null,
      windows: tg.ivs.map(([a, b]) => [+a.toFixed(1), +b.toFixed(1)]),
    };
  });
  for (const st of serpentTargets) {
    const tm = targetMetrics.find((x) => x.id === st.id);
    if (tm) {
      st.lifetime = tm.lifetime;
      st.coverage = tm.coverage;
    }
  }
  const trashMetrics = targetMetrics.filter((x) => !x.isBoss);
  const trashLifetime = trashMetrics.reduce((sum, x) => sum + x.lifetime, 0);
  const trashStingUptime = trashMetrics.reduce((sum, x) => sum + x.stingUptime, 0);
  let multiSting2Time = 0;
  let multiTargetSec = 0;
  let multiStingTargetSec = 0;
  for (let t = 0; t < dur; t += 0.5) {
    const at = t + 0.25;
    const activeTargets = targets.filter((tg) => pointInIntervals(tg.ivs, at));
    if (activeTargets.length < 2) continue;
    const stings = activeTargets.filter((tg) => pointInIntervals(serpIntervalsByTarget[String(tg.id)] || [], at)).length;
    multiTargetSec += activeTargets.length * 0.5;
    multiStingTargetSec += stings * 0.5;
    if (stings >= 2) multiSting2Time += 0.5;
  }
  const multiTime = +(targetTime.two + targetTime.many).toFixed(1);
  const trashWindows = mergeIntervals(trashMetrics.flatMap((x) => x.windows)).map(([a, b]) => [+a.toFixed(1), +b.toFixed(1)]);
  const multitarget = {
    multiTime,
    multiSting2Time: +multiSting2Time.toFixed(1),
    multiSting2Pct: multiTime > 0 ? Math.round((multiSting2Time / multiTime) * 100) : null,
    multiStingCoveragePct: multiTargetSec > 0 ? Math.round((multiStingTargetSec / multiTargetSec) * 100) : null,
    trashCount: trashMetrics.length,
    trashLifetime: +trashLifetime.toFixed(1),
    trashStingUptime: +trashStingUptime.toFixed(1),
    trashStingPct: trashLifetime > 0 ? Math.round((trashStingUptime / trashLifetime) * 100) : null,
    trash: trashMetrics.slice().sort((a, b) => b.lifetime - a.lifetime).slice(0, 6),
    trashWindows,
    trapCasts: castCnt.trap || 0,
    trapCpm: dur ? +(((castCnt.trap || 0) / dur) * 60).toFixed(2) : 0,
  };

  const hawks = [];
  let hawk2 = 0;
  let hawk1 = 0;
  let hawk0 = 0;
  let hi = 0;
  for (let t = 0; t < dur; t += 0.25) {
    while (hi < hawkSummons.length && hawkSummons[hi] <= t) {
      const expiry = hawkSummons[hi] + 18;
      hawks.sort((a, b) => a - b);
      if (hawks.length >= 2) hawks.shift();
      hawks.push(expiry);
      hi++;
    }
    for (let i = hawks.length - 1; i >= 0; i--) if (hawks[i] <= t) hawks.splice(i, 1);
    if (hawks.length >= 2) hawk2 += 0.25;
    else if (hawks.length === 1) hawk1 += 0.25;
    else hawk0 += 0.25;
  }

  const firstTimes = {};
  for (const k of ["sniper", "serpent", "aimed", "hm", "aspect"]) {
    const c = casts.find((x) => x.key === k);
    firstTimes[k] = c ? c.t : null;
  }

  const msOn2plus = (castCountsByBucket.two.multi || 0) + (castCountsByBucket.many.multi || 0);
  const volleyOn4plus = castCountsByBucket.many.volley || 0;
  const serpentOn2plus = (castCountsByBucket.two.serpent || 0) + (castCountsByBucket.many.serpent || 0);

  const quickShots = buffs["Quick Shots"] || { uptime: 0, procs: 0 };
  const rapidRecup = buffs["Rapid Recuperation"] || { uptime: 0, procs: 0 };
  const rapidKilling = buffs["Rapid Killing"] || { uptime: 0, procs: 0 };

  const build = combatant
    ? combatant.auras.includes("Lone Wolf")
      ? "Lone Wolf"
      : combatant.auras.includes("Focused Fire")
        ? "Focused Fire"
        : "не определён"
    : "не определён";

  return {
    id: fight.id,
    encounterID: fight.encounterID || null,
    name: fight.name,
    short: fight.name,
    dur: +dur.toFixed(1),
    dps: +((playerDmg + petDmg) / dur).toFixed(0),
    playerDps: +(playerDmg / dur).toFixed(0),
    petDps: +(petDmg / dur).toFixed(0),
    totalDmg: Math.round(playerDmg + petDmg),
    playerDmg: Math.round(playerDmg),
    petDmg: Math.round(petDmg),
    hawkDmg: Math.round(hawkDmg),
    avgTargets: +avgTargets.toFixed(1),
    maxTargets,
    targetTime: {
      one: +targetTime.one.toFixed(1),
      two: +targetTime.two.toFixed(1),
      many: +targetTime.many.toFixed(1),
    },
    group: targetTime.many >= 10 || avgTargets >= 3 ? "many" : targetTime.two + targetTime.many >= 10 || avgTargets >= 1.5 ? "two" : "st",
    deaths,
    deathTime,
    deathEnd,
    feigns,
    phases,
    markers: [
      ...feigns.map((t) => ({ t, type: "feign", label: "Feign Death" })),
      ...(deathTime != null ? [{ t: deathTime, type: "death", label: "Смерть" }] : []),
    ].sort((a, b) => a.t - b.t),
    build,
    ilvl: combatant ? combatant.ilvl : null,
    specID: combatant ? combatant.specID : null,
    castCnt,
    casts,
    nonAutoCasts: nonAutoCastEvents,
    castCountsByBucket,
    autoTimes,
    opener: nonAuto.slice(0, 12),
    firstTimes,
    msOn2plus,
    msOn4plus: castCountsByBucket.many.multi || 0,
    msTotal: castCnt.multi || 0,
    volleyOn4plus,
    volleyTotal: castCnt.volley || 0,
    serpentOn2plus,
    serpent: {
      totalCasts: serpentTotalCasts,
      early: serpentEarly,
      uptime: +serpentUptimeTotal.toFixed(1),
      maxConcurrent: serpMaxConcurrent,
      targets: serpentTargets,
    },
    hawk: {
      casts: hawkSummons.length,
      uptime2: +hawk2.toFixed(1),
      uptime1: +hawk1.toFixed(1),
      uptime0: +hawk0.toFixed(1),
      inactive: +hawk0.toFixed(1),
      dmg: Math.round(hawkDmg),
      dps: +(hawkDmg / dur).toFixed(1),
    },
    quickShots: { uptime: +quickShots.uptime.toFixed(1), procs: quickShots.procs },
    rapidRecup: { uptime: +rapidRecup.uptime.toFixed(1), procs: rapidRecup.procs },
    rapidKilling: { uptime: +rapidKilling.uptime.toFixed(1), procs: rapidKilling.procs },
    hm: {
      uptime: +hmUptime.toFixed(1),
      pctAny: Math.round((hmUptime / dur) * 100),
      gaps: hmGaps,
      byTarget: hmByTarget,
      casts: hmCasts,
      playerCasts: hmCastsByPlayer,
    },
    wisdom: {
      uptime: +jowUptime.toFixed(1),
      pctAny: Math.round((jowUptime / dur) * 100),
      gaps: jowGaps,
      byTarget: jowByTarget,
      procs: jowProcs,
      mana: jowMana,
      bowMana,
      manaPerMin: +(jowMana / (dur / 60)).toFixed(0),
      gains: manaGains,
      manaCasts,
    },
    mana: {
      jowProcs,
      jowMana,
      bowMana,
      gains: manaGains,
      casts: manaCasts,
    },
    dmgByAbility,
    petDmgByAbility,
    buffs: Object.fromEntries(Object.entries(buffs).map(([k, v]) => [k, { uptime: +v.uptime.toFixed(1), procs: v.procs }])),
    racialSeen,
    racialCastTimes,
    multitarget,
  };
}

function biggestGap(gaps) {
  if (!gaps || !gaps.length) return null;
  return gaps.reduce((best, g) => (g[1] - g[0] > best[1] - best[0] ? g : best), gaps[0]);
}

function analyzeReport({ meta, fightData, player, wipes = 0, sourceUrl = null }) {
  const actors = {};
  for (const a of (meta.masterData && meta.masterData.actors) || []) actors[a.id] = a;
  const names = makeNameResolver(meta.masterData);
  const playerId = player.id;
  const petIds = new Set(((meta.masterData && meta.masterData.actors) || []).filter((a) => a.petOwner === playerId).map((a) => a.id));
  const hawkIds = new Set(
    ((meta.masterData && meta.masterData.actors) || [])
      .filter((a) => a.petOwner === playerId && /hawk/i.test(a.name || ""))
      .map((a) => a.id)
  );
  const ctx = { actors, names, playerId, playerName: player.name, petIds, hawkIds };

  const fights = fightData
    .map((fd) => analyzeFight(fd, ctx))
    .sort((a, b) => {
      const fa = meta.fights.find((x) => x.id === a.id);
      const fb = meta.fights.find((x) => x.id === b.id);
      return (fa ? fa.startTime : 0) - (fb ? fb.startTime : 0);
    });

  const totalDur = fights.reduce((s, f) => s + f.dur, 0);
  const totalDmg = fights.reduce((s, f) => s + f.totalDmg, 0);
  const playerDmg = fights.reduce((s, f) => s + f.playerDmg, 0);
  const petDmg = fights.reduce((s, f) => s + f.petDmg, 0);
  const avgDps = totalDur ? totalDmg / totalDur : 0;
  const avgPlayerDps = totalDur ? playerDmg / totalDur : 0;
  const avgPetDps = totalDur ? petDmg / totalDur : 0;

  const buildLabel = fights.map((f) => f.build).find((b) => b && b !== "не определён") || "не определён";
  const ilvls = fights.map((f) => f.ilvl).filter((x) => x != null);
  const ilvl = ilvls.length ? +(ilvls.reduce((s, x) => s + x, 0) / ilvls.length).toFixed(1) : null;

  const groups = {};
  for (const [key, label] of [["st", "Одна цель"], ["two", "2–3 цели"], ["many", "4 и более целей"]]) {
    const fs_ = fights.filter((f) => f.group === key);
    if (!fs_.length) continue;
    const dur = fs_.reduce((s, f) => s + f.dur, 0);
    const dmg = fs_.reduce((s, f) => s + f.totalDmg, 0);
    const pd = fs_.reduce((s, f) => s + f.playerDmg, 0);
    const pet = fs_.reduce((s, f) => s + f.petDmg, 0);
    groups[key] = {
      key,
      label,
      fights: fs_.map((f) => f.id),
      names: fs_.map((f) => f.name),
      dur: +dur.toFixed(0),
      dps: Math.round(dmg / dur),
      playerDps: Math.round(pd / dur),
      petDps: Math.round(pet / dur),
    };
  }

  const raceCounts = {};
  for (const f of fights) for (const [race, n] of Object.entries(f.racialSeen || {})) raceCounts[race] = (raceCounts[race] || 0) + n;
  const detectedRace = Object.entries(raceCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  const racialDef = detectedRace ? RACIAL_DEFS.find((d) => d.race === detectedRace) : null;
  const cdDefs = [
    { k: "rf", name: "Rapid Fire", icon: "rf", cd: 180 },
    ...(racialDef && racialDef.offensive ? [{ k: racialDef.key, name: racialDef.name, icon: racialDef.icon, cd: racialDef.cd, racial: true }] : []),
    { k: "bh", name: "Blackhand's Breadth", icon: "bh", cd: 300 },
    { k: "frenzy", name: "Major Frenzy Potion", icon: "frenzy", cd: 120 },
    { k: "rune", name: "Dark Rune / Demonic Rune", icon: "rune", cd: 120, manaBased: true },
  ];
  const cooldowns = [];
  for (const def of cdDefs) {
    let expected = 0;
    let actual = 0;
    const missed = [];
    for (const f of fights) {
      const alive = f.deathEnd != null ? f.deathEnd : f.dur;
      let exp;
      if (def.manaBased) exp = Math.max(1, Math.round(alive / 90));
      else if (def.k === "frenzy") exp = alive >= 5 ? 1 : 0;
      else exp = alive >= 5 ? 1 + Math.floor((alive - 5) / def.cd) : 0;
      const act = f.castCnt[def.k] || 0;
      expected += exp;
      if (def.manaBased) actual += act;
      else {
        actual += Math.min(act, exp);
        if (act < exp) missed.push(`${f.name} ${act}/${exp}`);
      }
    }
    const shownActual = def.manaBased && expected ? Math.min(actual, expected) : actual;
    cooldowns.push({
      k: def.k,
      name: def.name,
      icon: def.icon,
      cd: def.cd,
      expected,
      actual: shownActual,
      pct: expected ? Math.round((shownActual / expected) * 100) : 0,
      manaBased: !!def.manaBased,
      missed,
    });
  }
  const cdActual = cooldowns.filter((c) => !c.manaBased).reduce((s, c) => s + c.actual, 0);
  const cdExpected = cooldowns.filter((c) => !c.manaBased).reduce((s, c) => s + c.expected, 0);
  const cdPct = cdExpected ? Math.round((cdActual / cdExpected) * 100) : 0;
  const racialCd = racialDef && racialDef.offensive ? cooldowns.find((c) => c.k === racialDef.key) : null;
  const racialPerFight = racialDef
    ? fights.map((f) => {
        const times = (f.racialCastTimes && f.racialCastTimes[racialDef.race]) || [];
        if (racialDef.offensive) {
          const alive = f.deathEnd != null ? f.deathEnd : f.dur;
          const expected = alive >= 5 ? 1 + Math.floor((alive - 5) / racialDef.cd) : 0;
          const casts = (f.castCnt && f.castCnt[racialDef.key]) || 0;
          return { id: f.id, short: f.short, name: f.name, dur: f.dur, casts, expected, times: times.map((t) => +t.toFixed(1)), status: casts < expected ? "missed" : casts > 0 ? "used" : "none" };
        }
        return { id: f.id, short: f.short, name: f.name, dur: f.dur, casts: times.length, expected: 0, times: times.map((t) => +t.toFixed(1)), status: times.length ? "used" : "none" };
      }).filter((x) => (racialDef.offensive ? (x.casts > 0 || x.expected > 0) : x.casts > 0))
    : [];
  const racialCastsTotal = racialDef
    ? fights.reduce((sum, f) => sum + (racialDef.offensive ? ((f.castCnt && f.castCnt[racialDef.key]) || 0) : ((f.racialCastTimes && f.racialCastTimes[racialDef.race]) || []).length), 0)
    : 0;
  const racialOut = racialDef ? {
    race: racialDef.race,
    raceLabel: racialDef.raceRu,
    key: racialDef.key,
    name: racialDef.name,
    icon: racialDef.icon,
    cd: racialDef.cd,
    offensive: !!racialDef.offensive,
    detected: true,
    note: racialDef.note,
    when: racialDef.when,
    casts: racialCastsTotal,
    perFight: racialPerFight,
    ...(racialCd ? { expected: racialCd.expected, actual: racialCd.actual, pct: racialCd.pct, missed: racialCd.missed } : { expected: null, actual: null, pct: null, missed: [] }),
  } : {
    race: null,
    raceLabel: "не определена",
    key: null,
    name: null,
    icon: "other",
    cd: null,
    offensive: false,
    detected: false,
    note: "",
    when: "",
    casts: 0,
    perFight: [],
  };

  const twoPlusFights = fights.filter((f) => f.targetTime.two + f.targetTime.many > 3);
  const twoPlusTime = twoPlusFights.reduce((s, f) => s + f.targetTime.two + f.targetTime.many, 0);
  const noMs = twoPlusFights.filter((f) => f.msOn2plus === 0);
  const msOn2plusTotal = fights.reduce((s, f) => s + f.msOn2plus, 0);
  const msTotal = fights.reduce((s, f) => s + f.msTotal, 0);
  const msStatus = !twoPlusFights.length ? "na" : noMs.length === 0 ? "ok" : noMs.length >= Math.ceil(twoPlusFights.length / 2) ? "bad" : "warn";

  const serpEarly = fights.reduce((s, f) => s + f.serpent.early, 0);
  const serpCasts = fights.reduce((s, f) => s + f.serpent.totalCasts, 0);
  const serpOn2plus = fights.reduce((s, f) => s + f.serpentOn2plus, 0);
  const serpMaxConc = fights.reduce((m, f) => Math.max(m, f.serpent.maxConcurrent), 0);
  const serpMultiFights = twoPlusFights.filter((f) => f.targetTime.two + f.targetTime.many > 15 && f.serpent.maxConcurrent < 2);
  const serpStatus = !serpCasts ? "na" : serpEarly > 0 || serpMultiFights.length ? "warn" : "ok";

  const hmPass = fights.filter((f) => f.hm.pctAny >= 90).length;
  const hmWorst = fights.filter((f) => f.hm.pctAny < 90).sort((a, b) => a.hm.pctAny - b.hm.pctAny);
  const hmStatus = hmPass === fights.length ? "ok" : hmPass / fights.length >= 0.6 ? "warn" : "bad";

  const wisPass = fights.filter((f) => f.wisdom.pctAny >= 90 && f.wisdom.procs > 0).length;
  const wisLow = fights.filter((f) => f.wisdom.pctAny < 90 || f.wisdom.procs === 0).sort((a, b) => a.wisdom.pctAny - b.wisdom.pctAny);
  const wisStatus = wisPass === fights.length ? "ok" : wisPass / fights.length >= 0.75 ? "warn" : "bad";
  const totalProcs = fights.reduce((s, f) => s + f.wisdom.procs, 0);
  const totalWisMana = fights.reduce((s, f) => s + f.wisdom.mana, 0);

  const firstVals = (key) => fights.map((f) => f.firstTimes[key]).filter((x) => x != null);
  const avgOf = (arr) => (arr.length ? arr.reduce((s, x) => s + x, 0) / arr.length : null);
  const avgSniper = avgOf(firstVals("sniper"));
  const avgSerpent = avgOf(firstVals("serpent"));
  const avgAimed = avgOf(firstVals("aimed"));
  const trackCasts = fights.reduce((s, f) => s + (f.castCnt.track || 0), 0);
  const openerStatus = trackCasts > 0 ? "warn" : "ok";
  const firstRange = (key) => {
    const vals = firstVals(key);
    if (!vals.length) return "нет";
    const fmt1 = (v) => Number(v).toLocaleString("ru-RU", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    return `${fmt1(Math.min(...vals))}–${fmt1(Math.max(...vals))} с`;
  };

  const deaths = fights.filter((f) => f.deaths > 0);
  const deathCount = fights.reduce((s, f) => s + f.deaths, 0);
  const feignFights = fights.filter((f) => f.feigns.length);
  const feignCount = fights.reduce((s, f) => s + f.feigns.length, 0);

  const isLoneWolf = buildLabel === "Lone Wolf";
  const zeroHawk = isLoneWolf ? [] : fights.filter((f) => f.hawk.casts === 0 && f.dur > 45);
  const hawkInactive = fights.reduce((s, f) => s + f.hawk.inactive, 0);
  const hawkUptimePct = totalDur ? Math.round(((totalDur - hawkInactive) / totalDur) * 100) : 0;
  const hawkStatus = isLoneWolf ? "na" : zeroHawk.length || hawkUptimePct < 75 ? (zeroHawk.length && hawkUptimePct < 50 ? "bad" : "warn") : "ok";

  const statusByPct = (pct, targetNum) => (pct == null ? "na" : pct >= targetNum ? "ok" : pct >= targetNum * 0.83 ? "warn" : "bad");

  const nonAutoCastsTotal = fights.reduce((s, f) => s + (f.nonAutoCasts || 0), 0);
  const nonAutoPerMin = totalDur ? +(nonAutoCastsTotal / (totalDur / 60)).toFixed(1) : null;
  const stFights = fights.filter((f) => f.group === "st");
  const stDur = stFights.reduce((s, f) => s + f.dur, 0);
  const stNonAutoPerMin = stDur ? +(stFights.reduce((s, f) => s + (f.nonAutoCasts || 0), 0) / (stDur / 60)).toFixed(1) : null;

  const twoFights = fights.filter((f) => f.group === "two");
  const twoDur = twoFights.reduce((s, f) => s + f.dur, 0);
  const msTwoFights = twoFights.filter((f) => f.msOn2plus > 0);
  const noMsTwo = twoFights.length - msTwoFights.length;
  const msOnTwoCasts = twoFights.reduce((s, f) => s + f.msOn2plus, 0);
  const msTwoPct = twoFights.length ? Math.round((msTwoFights.length / twoFights.length) * 100) : null;
  const msCheckStatus = statusByPct(msTwoPct, 90);

  const serpDotted = [];
  const serpOnlyBoss = [];
  const serpPartial = [];
  for (const f of twoFights) {
    const targets = (f.serpent.targets || []).filter((t) => t.casts > 0).slice().sort((a, b) => b.uptime - a.uptime);
    const second = targets[1];
    if (!second) serpOnlyBoss.push(f);
    else if (second.uptime >= 15 || second.casts >= 2) serpDotted.push(f);
    else serpPartial.push({ f, second });
  }
  const serpSecondPct = twoFights.length ? Math.round((serpDotted.length / twoFights.length) * 100) : null;
  const serpCheckStatus = statusByPct(serpSecondPct, 80);

  const mtFights = fights.filter((f) => f.multitarget && (f.multitarget.multiTime > 0 || f.multitarget.trashCount > 0));
  const mtMultiTime = +mtFights.reduce((s, f) => s + f.multitarget.multiTime, 0).toFixed(1);
  const mtMultiSting2Time = +mtFights.reduce((s, f) => s + f.multitarget.multiSting2Time, 0).toFixed(1);
  const mtTrashCount = mtFights.reduce((s, f) => s + f.multitarget.trashCount, 0);
  const mtTrashLifetime = +mtFights.reduce((s, f) => s + f.multitarget.trashLifetime, 0).toFixed(1);
  const mtTrashStingUptime = +mtFights.reduce((s, f) => s + f.multitarget.trashStingUptime, 0).toFixed(1);
  const mtTrapCasts = mtFights.reduce((s, f) => s + (f.castCnt.trap || 0), 0);
  const mtImmolationCasts = mtFights.reduce((s, f) => s + (f.castCnt.immolation || 0), 0);
  const mtSapperCasts = mtFights.reduce((s, f) => s + (f.castCnt.sapper || 0), 0);
  const mtDynamiteCasts = mtFights.reduce((s, f) => s + (f.castCnt.dynamite || 0), 0);
  const mtBombCasts = mtSapperCasts + mtDynamiteCasts;
  const mtMultiSting2Pct = mtMultiTime > 0 ? Math.round((mtMultiSting2Time / mtMultiTime) * 100) : null;
  const mtTrashStingPct = mtTrashLifetime > 0 ? Math.round((mtTrashStingUptime / mtTrashLifetime) * 100) : null;
  const multitarget = {
    fights: mtFights.length,
    multiTime: mtMultiTime,
    multiSting2Time: mtMultiSting2Time,
    multiSting2Pct: mtMultiSting2Pct,
    trashCount: mtTrashCount,
    trashLifetime: mtTrashLifetime,
    trashStingUptime: mtTrashStingUptime,
    trashStingPct: mtTrashStingPct,
    trapCasts: mtTrapCasts,
    trapCpm: totalDur ? +(mtTrapCasts / (totalDur / 60)).toFixed(2) : 0,
    immolationCasts: mtImmolationCasts,
    immolationCpm: totalDur ? +(mtImmolationCasts / (totalDur / 60)).toFixed(2) : 0,
    sapperCasts: mtSapperCasts,
    sapperCpm: totalDur ? +(mtSapperCasts / (totalDur / 60)).toFixed(2) : 0,
    dynamiteCasts: mtDynamiteCasts,
    dynamiteCpm: totalDur ? +(mtDynamiteCasts / (totalDur / 60)).toFixed(2) : 0,
    bombCasts: mtBombCasts,
    bombCpm: totalDur ? +(mtBombCasts / (totalDur / 60)).toFixed(2) : 0,
    trapCompare: null,
    immolationCompare: null,
    sapperCompare: null,
    dynamiteCompare: null,
    bombCompare: null,
  };
  const mtChecks = [];
  if (mtTrashCount > 0 && mtTrashLifetime >= 10) mtChecks.push({ key: "trash", pct: mtTrashStingPct, ok: 75, warn: 50 });
  if (mtMultiTime >= 10 && mtMultiSting2Pct != null) mtChecks.push({ key: "multi", pct: mtMultiSting2Pct, ok: 70, warn: 45 });
  const mtStatus = !mtChecks.length ? "na" : mtChecks.some((c) => c.pct < c.warn) ? "bad" : mtChecks.some((c) => c.pct < c.ok) ? "warn" : "ok";
  const mtActual = !mtChecks.length ? "н/д" : `адды ${mtTrashStingPct != null ? mtTrashStingPct + "%" : "-"} · 2 и более ${mtMultiSting2Pct != null ? mtMultiSting2Pct + "%" : "-"}`;
  const mtDetailParts = [];
  if (mtTrashCount > 0) mtDetailParts.push(`Адды — все враги кроме боссов (например, Treant, Foglurker, Crushing Bramble): Sting ${mtTrashStingPct}% времени жизни (${fmtDurRu(mtTrashStingUptime)} из ${fmtDurRuGen(mtTrashLifetime)}, ${mtTrashCount} целей).`);
  else mtDetailParts.push("Аддов (целей кроме боссов) в логах нет.");
  if (mtMultiTime > 0) mtDetailParts.push(`2 и более целей: два и больше Sting одновременно ${mtMultiSting2Pct}% времени (${fmtDurRu(mtMultiSting2Time)} из ${fmtDurRuGen(mtMultiTime)}).`);
  mtDetailParts.push(`Explosive Trap (AoE-трапа): ${mtTrapCasts} каст. (${multitarget.trapCpm}/мин).`);
  mtDetailParts.push(`Immolation Trap (DoT-трапа): ${mtImmolationCasts} каст. (${multitarget.immolationCpm}/мин).`);
  mtDetailParts.push(`Goblin Sapper Charge (бомба): ${mtSapperCasts} каст. (${multitarget.sapperCpm}/мин).`);
  mtDetailParts.push(`Dynamite — Ez-Thro / Dense / SAF-T (бомбы): ${mtDynamiteCasts} каст. (${multitarget.dynamiteCpm}/мин).`);
  mtDetailParts.push("Аптайм — по активности урона (±3 с); адды — цели кроме боссов (subType != Boss).");
  const mtDetail = mtDetailParts.join(" ");

  const openCheckStatus = "na";

  const hmPct = Math.round((hmPass / Math.max(1, fights.length)) * 100);
  const hmCheckStatus = statusByPct(hmPct, 90);
  const wisPct = Math.round((wisPass / Math.max(1, fights.length)) * 100);
  const wisCheckStatus = statusByPct(wisPct, 90);
  const cdCheckStatus = statusByPct(cdPct, 95);

  const cdMissedNames = [...new Set(cooldowns.filter((c) => !c.manaBased).flatMap((c) => c.missed.map((m) => m.replace(/\s+\d+\/\d+$/, ""))))];
  const joinRu = (arr) => (arr.length <= 1 ? arr.join("") : `${arr.slice(0, -1).join(", ")} и ${arr[arr.length - 1]}`);
  const cdNames = cooldowns.filter((c) => !c.manaBased).map((c) => c.name);
  const cdDetail = `${cdNames.join(" / ")}; ${cdMissedNames.length ? `пропуски на ${joinRu(cdMissedNames)}.` : "пропусков нет."}`;
  const msDetail = `${twoFights.length} боссов с двумя целями (${fmtDurRu(twoDur)}) — ${noMsTwo ? (noMsTwo === twoFights.length ? "ни одного Multi-Shot" : `${noMsTwo} без Multi-Shot`) : "Multi-Shot на КД"}; в симе - каста/мин.`;
  const dotParts = [];
  if (serpOnlyBoss.length) dotParts.push(`${joinRu(serpOnlyBoss.map((f) => f.name))} — только босс`);
  for (const p of serpPartial) dotParts.push(`${p.f.name}: ${p.second.name} ${fmtDurRu(p.second.uptime)}`);
  if (serpDotted.length) dotParts.push(`второй таргет дотнут: ${serpDotted.map((f) => f.name).join(", ")}`);
  const dotDetail = dotParts.length ? `${dotParts.join("; ")}.` : "На двухцелевых боях второго таргета нет.";
  const sniperFirst = firstRange("sniper");
  const openDetail = `Предкаст Sniper Shot до пула WCL не показывает (окно боя начинается с пула), поэтому опенер не оценивается; ${sniperFirst === "нет" ? "первый Sniper Shot в окне боя не нажат" : `первый Sniper в окне боя: ${sniperFirst}`}.`;
  const hmDetail = hmWorst.length
    ? `Нет метки: ${hmWorst.map((f) => {
        const g = biggestGap(f.hm.gaps);
        return `${f.name}${g ? ` ${g[0]}–${g[1]} с` : ""}`;
      }).join(", ")}.`
    : "Метка держалась на текущей цели весь бой.";
  const wisLowText = wisLow.map((f) => {
    if (f.wisdom.procs === 0) return `${f.name} — 0 проков и 0 маны от Wisdom (${f.wisdom.pctAny}%)`;
    return `${f.name} — ${f.wisdom.pctAny}% (${f.wisdom.procs} проков, ${f.wisdom.mana} маны)`;
  }).join("; ");
  const wisRestPcts = fights.filter((f) => !wisLow.includes(f)).map((f) => f.wisdom.pctAny);
  const wisDetail = `${wisLowText ? wisLowText + "." : "Все бои с Wisdom ≥90%."}${wisRestPcts.length ? ` В остальных боях ${Math.min(...wisRestPcts)}–${Math.max(...wisRestPcts)}%.` : ""}`;

  const checklist = [
    {
      key: "abc",
      icon: "auto",
      title: "Always be casting",
      status: "na",
      pct: 0,
      actual: nonAutoPerMin != null ? `${nonAutoPerMin}/мин` : "-",
      target: "-",
      detail: `Не-auto касты по факту WCL; на одноцелевых боях ${stNonAutoPerMin != null ? `${stNonAutoPerMin}/мин` : "-"}. Сим: -.`,
    },
    {
      key: "cd",
      icon: "rf",
      title: "Use your cooldowns",
      status: cdCheckStatus,
      pct: cdPct,
      actual: `${cdActual} из ${cdExpected}`,
      target: "≥95%",
      detail: cdDetail,
    },
    {
      key: "race",
      icon: racialOut.icon,
      title: "Раса и расовая способность",
      status: !racialOut.detected ? "na" : racialOut.offensive ? statusByPct(racialOut.pct, 95) : racialOut.casts > 0 ? "ok" : "na",
      pct: racialOut.offensive ? racialOut.pct : racialOut.casts > 0 ? 100 : 0,
      actual: !racialOut.detected ? "н/д" : racialOut.offensive ? `${racialOut.actual} из ${racialOut.expected}` : `${racialOut.casts} ${pluralRu(racialOut.casts, "раз", "раза", "раз")}`,
      target: racialOut.offensive ? "≥95%" : "ситуативно",
      detail: !racialOut.detected
        ? "Раса не определена по логу: расовых способностей в кастах нет — расовые не проверяются."
        : racialOut.offensive
          ? `Раса: ${racialOut.raceLabel} (${racialOut.race}). ${racialOut.name}: ${racialOut.actual} из ${racialOut.expected} (${racialOut.pct}%)${racialOut.missed && racialOut.missed.length ? `; пропуски: ${racialOut.missed.join(", ")}` : "; пропусков нет"}. ${racialOut.note} ${racialOut.when}`
          : `Раса: ${racialOut.raceLabel} (${racialOut.race}). ${racialOut.name} — не DPS-расиал; проверяется использование: ${racialOut.casts} ${pluralRu(racialOut.casts, "раз", "раза", "раз")}${racialOut.perFight && racialOut.perFight.length ? ` (${racialOut.perFight.map((x) => `${x.name}${x.casts > 1 ? ` ×${x.casts}` : ""}`).join(", ")})` : ""}. ${racialOut.note} ${racialOut.when}`,
    },
    {
      key: "ms",
      icon: "multi",
      title: "Multi-Shot уже на 2 целях",
      status: msCheckStatus,
      pct: msTwoPct != null ? msTwoPct : 0,
      actual: `${msTwoFights.length} из ${twoFights.length}`,
      target: "≥90%",
      detail: msDetail,
    },
    {
      key: "dot",
      icon: "serpent",
      title: "Мультидот Serpent Sting",
      status: serpCheckStatus,
      pct: serpSecondPct != null ? serpSecondPct : 0,
      actual: `${serpDotted.length} из ${twoFights.length}`,
      target: "≥80%",
      detail: dotDetail,
    },
    {
      key: "multitarget",
      icon: "serpent",
      title: "Мультитаргет: Sting на аддах и 2 и более целях",
      status: mtStatus,
      pct: mtStatus === "na" ? 0 : mtTrashStingPct != null ? mtTrashStingPct : mtMultiSting2Pct != null ? mtMultiSting2Pct : 0,
      actual: mtActual,
      target: "≥75% / ≥70%",
      detail: mtDetail,
    },
    {
      key: "open",
      icon: "sniper",
      title: "Опенер и предкаст Sniper Shot",
      status: openCheckStatus,
      pct: 0,
      actual: "н/д",
      target: "—",
      detail: openDetail,
    },
    {
      key: "hm",
      icon: "hm",
      title: "Hunter's Mark на текущей цели",
      status: hmCheckStatus,
      pct: hmPct,
      actual: `${hmPass} из ${fights.length}`,
      target: "≥90%",
      detail: hmDetail,
    },
    {
      key: "wisdom",
      icon: "mana",
      title: "Seal of Wisdom на цели",
      status: wisCheckStatus,
      pct: wisPct,
      actual: `${wisPass} из ${fights.length}`,
      target: "≥90%",
      detail: wisDetail,
    },
  ];

  const suggestions = [];
  const addSug = (s) => suggestions.push(s);

  if (msCheckStatus !== "ok" && msCheckStatus !== "na") {
    addSug({
      severity: msCheckStatus === "bad" ? "major" : "minor",
      key: "ms",
      icon: "multi",
      title: "Multi-Shot при 2 и более целях",
      short: `${msOnTwoCasts} Multi-Shot ${msTwoFights.length === 0 ? `на ${twoFights.length} боссах с двумя целями` : msTwoFights.length === twoFights.length ? `на всех ${twoFights.length} боссах с двумя целями` : `на ${msTwoFights.length} из ${twoFights.length} боссов с двумя целями`} (${fmtDurRu(twoDur)} боя). В симе: -.`,
      text: `${msOnTwoCasts} кастов на ${msTwoFights.length === 0 ? "всех двухцелевых боссах: " + twoFights.map((f) => f.name).join(", ") : `${msTwoFights.length} из ${twoFights.length} двухцелевых боёв`}. Это ${fmtDurRu(twoDur)} боёв с двумя целями без главного AoE-выстрела. Нажимай на КД уже при 2 целях и не заменяй Volley; в симе: -.`,
      evidence: [`${msTwoFights.length} из ${twoFights.length} боссов`, "сим: -"],
    });
  }
  if (serpCheckStatus !== "ok" && serpCheckStatus !== "na") {
    addSug({
      severity: serpCheckStatus === "bad" ? "major" : "minor",
      key: "serpent",
      icon: "serpent",
      title: "Домультидотить Serpent Sting на 2–3 цели",
      short: `Второй таргет дотнут в ${serpDotted.length} из ${twoFights.length} боёв; только босс — ${serpOnlyBoss.length} ${serpOnlyBoss.length === 1 ? "бой" : serpOnlyBoss.length >= 2 && serpOnlyBoss.length <= 4 ? "боя" : "боёв"}. В симе: -.`,
      text: `${dotDetail} Держи Serpent Sting на 2–3 целях и обновляй после спада/последнего тика (15 секунд), а не за 1–4 секунды до конца; ранних обновлений сейчас ${serpEarly}.`,
      evidence: [`${serpDotted.length} из ${twoFights.length} боёв`, `макс. одновременно: ${serpMaxConc}`, "сим: -"],
    });
  }
  if (mtStatus === "warn" || mtStatus === "bad") {
    const worstMt = mtFights
      .map((f) => {
        const m = f.multitarget;
        const pct = m.trashCount > 0 && m.trashStingPct != null ? m.trashStingPct : m.multiSting2Pct;
        return { f, m, pct };
      })
      .filter((x) => x.pct != null)
      .sort((a, b) => a.pct - b.pct)
      .slice(0, 4);
    const worstText = worstMt.map((x) => `${x.f.name} — ${x.m.trashCount > 0 ? `адды Sting ${x.m.trashStingPct}% (${fmtDurRu(x.m.trashStingUptime)} из ${fmtDurRuGen(x.m.trashLifetime)})` : `2 и более Sting ${x.m.multiSting2Pct}%`}`).join("; ");
    addSug({
      severity: mtStatus === "bad" ? "major" : "minor",
      key: "multitarget",
      icon: "serpent",
      title: "Serpent Sting на аддах и мультитаргете",
      short: `Sting на аддах ${mtTrashStingPct != null ? mtTrashStingPct + "%" : "-"} времени жизни; на 2 и более целях — ${mtMultiSting2Pct != null ? mtMultiSting2Pct + "%" : "-"} с двумя Sting.`,
      text: `Адды — это все враги кроме боссов (Treant, Foglurker, Crushing Bramble и т.п.). Держи Serpent Sting на аддах и на 2 и более целях, обновляй после спада/последнего тика (15 секунд), а не за 1–4 секунды до конца. Адды: ${mtTrashStingPct != null ? `Sting ${mtTrashStingPct}% времени жизни (${fmtDurRu(mtTrashStingUptime)} из ${fmtDurRuGen(mtTrashLifetime)}, ${mtTrashCount} целей)` : "нет"}. 2 и более целей: два и больше Sting одновременно ${mtMultiSting2Pct != null ? `${mtMultiSting2Pct}% времени (${fmtDurRu(mtMultiSting2Time)} из ${fmtDurRuGen(mtMultiTime)})` : "нет"}. Худшие бои: ${worstText || "-"}.`,
      evidence: [
        `адды Sting ${mtTrashStingPct != null ? mtTrashStingPct + "%" : "-"}`,
        `2 и более Sting ${mtMultiSting2Pct != null ? mtMultiSting2Pct + "%" : "-"}`,
      ],
    });
  }
  if (cdPct < 95) {
    const missedAll = cooldowns.filter((c) => !c.manaBased && c.missed.length);
    const missedFightCount = new Set(missedAll.flatMap((c) => c.missed.map((m) => m.replace(/\s+\d+\/\d+$/, "")))).size;
    addSug({
      severity: cdPct < 95 ? "major" : "minor",
      key: "cd",
      icon: "rf",
      title: "Кулдауны и расходники",
      short: `${cdActual} из ${cdExpected} (${cdPct}%) — пропуски на ${missedFightCount} ${missedFightCount === 1 ? "бою" : "боях"}.`,
      text: `Выноси ${cooldowns.filter((c) => !c.manaBased).map((c) => c.name).join(", ")} на пул/первые 5 секунд и не пропускай по КД. ${missedAll.map((c) => `${c.name}: ${c.missed.join(", ")}`).join("; ")}. Dark Rune — мана-расходник, его жмут по мане, а не на пуле.`,
      evidence: [`${cdActual} / ${cdExpected} (${cdPct}%)`, ...missedAll.slice(0, 3).map((c) => `${c.name}: ${c.missed.length} пропусков`)],
    });
  }
  if (hmStatus !== "ok") {
    const topGaps = hmWorst.slice(0, 4).map((f) => {
      const g = biggestGap(f.hm.gaps);
      return `${f.name} ${f.hm.pctAny}%${g ? ` (${g[0]}–${g[1]} с)` : ""}`;
    });
    addSug({
      severity: hmStatus === "bad" ? "major" : "minor",
      key: "hm",
      icon: "hm",
      title: "Hunter's Mark на текущей цели",
      short: `${hmPass} из ${fights.length} боёв ≥90% (${hmWorst.length} боёв ниже).`,
      text: `Метку может держать любой охотник в рейде, но она должна быть на текущей цели. Закрой дыры: ${topGaps.join("; ")}. Переводы метки при смене цели — не ошибка.`,
      evidence: [`${hmPass} из ${fights.length} ≥90%`, ...topGaps.slice(0, 2)],
    });
  }
  if (wisStatus !== "ok") {
    const low = wisLow.slice(0, 4).map((f) => `${f.name}: ${f.wisdom.pctAny}% (${f.wisdom.procs} проков, ${f.wisdom.mana} маны)`);
    addSug({
      severity: wisLow.some((f) => f.wisdom.procs === 0) ? "major" : "minor",
      key: "wisdom",
      icon: "mana",
      title: "Seal of Wisdom на цели",
      short: `${wisPass} из ${fights.length} боёв ≥90% с проками; всего ${totalProcs} проков.`,
      text: `Judgement of Wisdom — основной источник маны. Без него ротация упирается в ману. Низкие бои: ${low.join("; ")}. Это рейд-координация: попроси паладина держать Wisdom на текущей цели.`,
      evidence: [`${wisPass} из ${fights.length} ≥90%`, `${totalProcs} проков / ${totalWisMana} маны`, ...low.slice(0, 2)],
    });
  }
  if (openerStatus !== "ok") {
    addSug({
      severity: "minor",
      key: "opener",
      icon: "sniper",
      title: "Лишний Track",
      short: `Track — это способность выслеживания; ты включал её в бою ${trackCasts} ${trackCasts % 10 === 1 && trackCasts % 100 !== 11 ? "раз" : trackCasts % 10 >= 2 && trackCasts % 10 <= 4 && (trackCasts % 100 < 12 || trackCasts % 100 > 14) ? "раза" : "раз"} — это зря тратит время между выстрелами, включай до пула.`,
      text: `Track и Aspect of the Hawk включаются до пула; Track в бою зря тратит время между выстрелами. Sniper Shot предкастом до пула WCL не показывает (окно начинается с пула), поэтому опенер не оценивается; первый Sniper в окне боя: ${firstRange("sniper")}, Serpent: ${firstRange("serpent")}, Aimed: ${firstRange("aimed")}.`,
      evidence: [`Track в бою: ${trackCasts}`, `Sniper: ${firstRange("sniper")}`],
    });
  }
  if (hawkStatus !== "ok" && hawkStatus !== "na") {
    addSug({
      severity: "minor",
      key: "hawk",
      icon: "hawk",
      title: "Hawk и общий слот с Arcane",
      short: `Hawk не активен ${fmtDurRu(hawkInactive)} (аптайм ${hawkUptimePct}%).`,
      text: `Summon Hawk и Arcane Shot делят 6-секундное КД: связка Hawk → Hawk → Arcane идёт с шагом 6 секунд.${zeroHawk.length ? ` Без Hawk: ${zeroHawk.map((f) => f.name).join(", ")}.` : ""} Длинные простои Hawk — потеря слота.`,
      evidence: [`Hawk не активен ${fmtDurRu(hawkInactive)}`, `аптайм ${hawkUptimePct}%`, ...zeroHawk.slice(0, 2).map((f) => `${f.name}: 0 кастов`)],
    });
  }
  const sevRank = { major: 0, minor: 1 };
  suggestions.sort((a, b) => sevRank[a.severity] - sevRank[b.severity]);

  const castRows = [];
  for (const key of CAST_ROW_ORDER) {
    const total = fights.reduce((s, f) => s + (f.castCnt[key] || 0), 0);
    if (!total) continue;
    const fightsWith = fights.filter((f) => (f.castCnt[key] || 0) > 0).length;
    castRows.push({
      key,
      name: LABEL_BY_KEY[key],
      total,
      perMin: +(total / (totalDur / 60)).toFixed(2),
      fightsWith,
    });
  }
  const buffNames = ["Quick Shots", "Rapid Recuperation", "Rapid Killing", "Sniper Shot", "Rapid Fire", ...(racialDef ? [racialDef.name] : []), "Major Frenzy Potion"];
  const buffRows = [];
  for (const name of buffNames) {
    let uptime = 0;
    let procs = 0;
    let seen = false;
    for (const f of fights) {
      const b = f.buffs && f.buffs[name];
      if (b) {
        seen = true;
        uptime += b.uptime || 0;
        procs += b.procs || 0;
      }
    }
    if (seen) buffRows.push({ name, uptime: +uptime.toFixed(1), procs, pct: Math.round((uptime / totalDur) * 100) });
  }

  const metaOut = {
    player: player.name,
    playerId: player.id,
    report: meta.code,
    raid: "Hyjal Summit",
    title: meta.title || null,
    kills: fights.length,
    wipes: wipes || 0,
    dur: Math.round(totalDur),
    dps: Math.round(avgDps),
    playerDps: Math.round(avgPlayerDps),
    petDps: Math.round(avgPetDps),
    build: buildLabel,
    ilvl,
    race: racialOut.race,
    raceLabel: racialOut.raceLabel,
    racial: racialOut,
    version: "backend 1.1",
    generatedAt: new Date().toISOString(),
    sourceUrl: sourceUrl || `https://www.warcraftlogs.com/reports/${meta.code}`,
    hasSim: false,
    hasTopCompare: false,
  };

  return {
    meta: metaOut,
    hero: {
      dps: Math.round(avgDps),
      fix: suggestions[0]
        ? { icon: suggestions[0].icon, title: suggestions[0].title, text: suggestions[0].short, evidence: suggestions[0].evidence }
        : { icon: "auto", title: "Явных провалов нет", text: "Чеклист пройден; смотри детали по боссам и ротации.", evidence: [] },
    },
    checklist,
    suggestions,
    cooldowns,
    racial: racialOut,
    multitarget,
    castRows,
    buffRows,
    groups,
    fights,
    summary: {
      kills: fights.length,
      wipes: wipes || 0,
      dur: Math.round(totalDur),
      dps: Math.round(avgDps),
      playerDps: Math.round(avgPlayerDps),
      petDps: Math.round(avgPetDps),
      deaths: deathCount,
      deathFights: deaths.map((f) => ({ name: f.name, deaths: f.deaths, time: f.deathTime })),
      feignCount,
      feignFights: feignFights.map((f) => ({ name: f.name, times: f.feigns })),
      hmPass,
      wisPass,
      cdActual,
      cdExpected,
      cdPct,
      trackCasts,
      twoPlusFights: twoPlusFights.length,
      noMs: noMs.length,
    },
  };
}

module.exports = { analyzeReport };
