const { enrichTop, castCat, CPM_KEYS } = require("./top");
const { pluralRu, fmtDurRu, fmtDurRuAcc, fmtClock } = require("./dur");
const { shortOf } = require("./template-data");
const { buildBuildCompare } = require("./build");
const { enrichSim } = require("./sim");
const { buildPrep } = require("./prep");
const { buildExternal } = require("./external");

function fmtRu(v, d = 1) {
  return Number(v).toLocaleString("ru-RU", { minimumFractionDigits: d, maximumFractionDigits: d });
}

function signed(v, d = 1) {
  return `${v > 0 ? "+" : v < 0 ? "−" : ""}${fmtRu(Math.abs(v), d)}`;
}

function sumNonAutoCasts(casts) {
  if (!casts) return null;
  let total = 0;
  let any = false;
  for (const [name, value] of Object.entries(casts)) {
    if (name === "Auto Shot") continue;
    if (typeof value !== "number") continue;
    total += value;
    any = true;
  }
  return any ? total : null;
}

function applySimToReport(data) {
  const sim = data.buildSim;
  if (!sim) return;
  const base = sim.st_base && !sim.st_base.error ? sim.st_base : null;
  const twoBase = sim["2t_base"] && !sim["2t_base"].error ? sim["2t_base"] : null;
  const fights = data.fights || [];
  const totalDur = fights.reduce((s, f) => s + f.dur, 0);
  const totalNonAuto = fights.reduce((s, f) => s + (f.nonAutoCasts || 0), 0);
  const nonAutoPerMin = totalDur ? +((totalNonAuto / totalDur) * 60).toFixed(1) : null;
  const stFights = fights.filter((f) => f.group === "st");
  const stDur = stFights.reduce((s, f) => s + f.dur, 0);
  const stNonAutoPerMin = stDur ? +((stFights.reduce((s, f) => s + (f.nonAutoCasts || 0), 0) / stDur) * 60).toFixed(1) : null;
  if (base) {
    const abc = (data.checklist || []).find((c) => c.key === "abc");
    if (abc) {
      const simNonAuto = base.nonAutoCasts != null ? base.nonAutoCasts : sumNonAutoCasts(base.casts);
      if (simNonAuto != null && nonAutoPerMin != null) {
        const simTarget = +(simNonAuto / 3).toFixed(1);
        const pct = Math.round((nonAutoPerMin / simTarget) * 100);
        abc.actual = `${nonAutoPerMin}/мин`;
        abc.target = `${simTarget}/мин`;
        abc.pct = pct;
        abc.status = pct >= 100 ? "ok" : pct >= 83 ? "warn" : "bad";
        abc.detail = `Не-auto касты по факту WCL; на одноцелевых боях ${stNonAutoPerMin != null ? stNonAutoPerMin : "-"}/мин против ${simTarget}/мин.`;
      }
    }
  }
  if (twoBase) {
    const ms = (data.checklist || []).find((c) => c.key === "ms");
    const msPerMin = twoBase.casts && typeof twoBase.casts["Multi-Shot"] === "number" ? +(twoBase.casts["Multi-Shot"] / 3).toFixed(1) : null;
    if (ms && msPerMin != null) {
      ms.detail = ms.detail.replace(/в симе - каста\/мин/g, `в симе ${msPerMin} каста/мин`);
    }
    const msSug = (data.suggestions || []).find((s) => s.key === "ms");
    if (msSug && msPerMin != null) {
      const noMs = sim["2t_no_multishot"] && !sim["2t_no_multishot"].error ? sim["2t_no_multishot"] : null;
      if (noMs && noMs.dps > 0 && twoBase.dps > 0) {
        const adv = ((twoBase.dps - noMs.dps) / twoBase.dps) * 100;
        const noMsDelta = ((noMs.dps / twoBase.dps) - 1) * 100;
        msSug.short = msSug.short.replace(/В симе: -\.?$/, `В симе это ${signed(adv)}% DPS на двухцелевых боях.`);
        msSug.short = msSug.short.replace(/В симе: -/g, `В симе это ${signed(adv)}% DPS на двухцелевых боях`);
        if (!/В симе/.test(msSug.short)) msSug.short += ` В симе это ${signed(adv)}% DPS на двухцелевых боях.`;
        msSug.evidence = [
          msSug.evidence && msSug.evidence[0] ? msSug.evidence[0] : "-",
          `без Multi-Shot ${signed(noMsDelta).replace("-", "−")}%`,
        ];
        msSug.text = `${msSug.text.replace(/\s*В симе: -\.?$/, "")} В симе без Multi-Shot: ${noMs.dps} DPS (${signed(noMsDelta).replace("-", "−")}% к 2T-симу с Multi-Shot); ${msPerMin} каста Multi-Shot/мин.`;
      } else {
        msSug.short = msSug.short.replace(/В симе: -\.?$/, `В симе ${msPerMin} каста Multi-Shot/мин.`);
        msSug.text = msSug.text.replace(/\s*В симе: -\.?$/, ` В симе ${msPerMin} каста Multi-Shot/мин.`);
      }
    }
  }
  const signedU = (v, d = 1) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${fmtRu(Math.abs(v), d)}%`;
  const msTwo = (data.suggestions || []).find((s) => s.key === "ms");
  if (msTwo && !msTwo.evidence) msTwo.evidence = [];
  if (twoBase) {
    const twoNoMultidot = sim["2t_no_multidot"] && !sim["2t_no_multidot"].error ? sim["2t_no_multidot"] : null;
    const serpSug = (data.suggestions || []).find((s) => s.key === "serpent");
    if (serpSug && twoNoMultidot && twoNoMultidot.dps > 0 && twoBase.dps > 0) {
      const adv = ((twoBase.dps - twoNoMultidot.dps) / twoBase.dps) * 100;
      const noMultidotDelta = ((twoNoMultidot.dps / twoBase.dps) - 1) * 100;
      serpSug.short = serpSug.short.replace(/В симе: -\.?$/, `В симе это ${signed(adv)}% DPS на двухцелевых боях.`);
      if (!/В симе/.test(serpSug.short)) serpSug.short += ` В симе это ${signed(adv)}% DPS на двухцелевых боях.`;
      serpSug.text = `${serpSug.text.replace(/\s*В симе: -\.?$/, "")} В симе без мультидота Serpent: ${twoNoMultidot.dps} DPS (${signedU(noMultidotDelta)} к 2T-симу с мультидотом).`;
      serpSug.evidence = [
        ...((serpSug.evidence || []).filter((x) => x !== "сим: -")),
        `без мультидота ${signedU(noMultidotDelta)}`,
      ];
    }
  }
  const sugs = data.suggestions || (data.suggestions = []);
  const hasKey = (k) => sugs.some((x) => x.key === k);
  const manyFights = fights.filter((f) => f.group === "many");
  const manyDur = manyFights.reduce((s, f) => s + f.dur, 0);
  const fourBase = sim["4t_base"] && !sim["4t_base"].error ? sim["4t_base"] : null;
  const fourNoVolley = sim["4t_no_volley"] && !sim["4t_no_volley"].error ? sim["4t_no_volley"] : null;
  const fourNoMs = sim["4t_no_multishot"] && !sim["4t_no_multishot"].error ? sim["4t_no_multishot"] : null;
  const fourNoBoth = sim["4t_no_volley_ms"] && !sim["4t_no_volley_ms"].error ? sim["4t_no_volley_ms"] : null;
  if (manyFights.length && fourBase && !hasKey("aoe")) {
    const volleyOnMany = manyFights.reduce((s, f) => s + (f.castCnt.volley || 0), 0);
    const msOnMany = manyFights.reduce((s, f) => s + (f.castCnt.multi || 0), 0);
    const noVolley = manyFights.filter((f) => (f.castCnt.volley || 0) === 0);
    const noMsMany = manyFights.filter((f) => (f.castCnt.multi || 0) === 0);
    const zeroHawkMany = data.meta.build === "Lone Wolf" ? [] : manyFights.filter((f) => (f.castCnt.hawk || 0) === 0);
    if (noVolley.length || noMsMany.length || zeroHawkMany.length) {
      const parts = [];
      if (noVolley.length) parts.push(`Volley 0 на ${noVolley.map((f) => f.name).join(", ")}`);
      if (noMsMany.length) parts.push(`Multi-Shot 0 на ${noMsMany.map((f) => f.name).join(", ")}`);
      if (zeroHawkMany.length) parts.push(`Hawk 0 кастов на ${zeroHawkMany.map((f) => f.name).join(", ")}`);
      const dVol = fourNoVolley ? (fourNoVolley.dps / fourBase.dps - 1) * 100 : null;
      const dMs = fourNoMs ? (fourNoMs.dps / fourBase.dps - 1) * 100 : null;
      const dBoth = fourNoBoth ? (fourNoBoth.dps / fourBase.dps - 1) * 100 : null;
      sugs.push({
        severity: "major",
        key: "aoe",
        icon: "volley",
        title: "Включить AoE-пакет на 3–5 целях",
        short: `На 3–5 целях: Volley при 4 и более целях, ястребы и мультидот. ${parts.join("; ")}.`,
        text: `Бои с 3–5 целями: ${manyFights.map((f) => `${f.name} (${fmtDurRu(f.dur)}, MS ${f.castCnt.multi || 0}, Volley ${f.castCnt.volley || 0}, Hawk ${f.castCnt.hawk || 0})`).join("; ")}.${dBoth != null ? ` В симе 4T без Volley и Multi-Shot: ${signedU(dBoth)} DPS; без Volley: ${signedU(dVol)}; без Multi-Shot: ${signedU(dMs)}.` : ""}`,
        evidence: [
          ...(dVol != null ? [`4t_no_volley ${signedU(dVol)}`] : []),
          ...(dMs != null ? [`4t_no_multishot ${signedU(dMs)}`] : []),
          ...(dBoth != null ? [`4t_no_volley_ms ${signedU(dBoth)}`] : []),
        ],
      });
    }
  }
  const serpEarlyTotal = fights.reduce((s, f) => s + (f.serpent ? f.serpent.early : 0), 0);
  const serpEarlyFights = fights.filter((f) => f.serpent && f.serpent.early > 0).sort((a, b) => b.serpent.early - a.serpent.early);
  if (serpEarlyTotal > 0 && !hasKey("serpent_early")) {
    const overlap = sim.st_serpent_overlap2s && !sim.st_serpent_overlap2s.error ? sim.st_serpent_overlap2s : null;
    const dOverlap = overlap && base ? (overlap.dps / base.dps - 1) * 100 : null;
    sugs.push({
      severity: "minor",
      key: "serpent_early",
      icon: "serpent",
      title: "Serpent Sting: обновлять после спада, а не до конца",
      short: `Обновляй Serpent Sting только после спада/последнего тика (15 секунд), не за 1–4 секунды до конца: раннее обновление обрезает последний тик.`,
      text: `Serpent Sting висит 15 секунд и тикает каждые 3 секунды; обновляй его, только когда дебафф уже упал (после последнего тика на 15-й секунде), а не за 1–4 секунды до конца — иначе последний тик обрезается. В логе интервалов меньше 13 секунд: ${serpEarlyFights.slice(0, 4).map((f) => `${f.name} — ${f.serpent.early}`).join(", ")}${serpEarlyFights.length > 4 ? ` и ещё ${serpEarlyFights.length - 4} боёв` : ""}. Всего ранних обновлений: ${serpEarlyTotal}.${dOverlap != null ? ` В симе раннее обновление (max_overlap=2s) даёт ${signedU(dOverlap)} DPS.` : ""}`,
      evidence: [
        ...(dOverlap != null ? [`st_serpent_overlap2s ${signedU(dOverlap)}`] : []),
        `ранних обновлений: ${serpEarlyTotal}`,
      ],
    });
  }
  if (base && !hasKey("auto")) {
    const simAuto = base.casts && typeof base.casts["Auto Shot"] === "number" ? base.casts["Auto Shot"] : null;
    const factAuto = totalDur ? +((fights.reduce((s, f) => s + (f.castCnt.auto || 0), 0) / totalDur) * 60).toFixed(1) : null;
    const qsUptime = fights.reduce((s, f) => s + (f.quickShots ? f.quickShots.uptime : 0), 0);
    const qsProcs = fights.reduce((s, f) => s + (f.quickShots ? f.quickShots.procs : 0), 0);
    const qsPct = totalDur ? Math.round((qsUptime / totalDur) * 100) : null;
    const simAutoPerMin = simAuto != null ? +(simAuto / 3).toFixed(1) : null;
    if (simAutoPerMin != null && factAuto != null && (factAuto < simAutoPerMin * 0.97 || (qsPct != null && qsPct < 30))) {
      sugs.push({
        severity: "minor",
        key: "auto",
        icon: "auto",
        title: "Auto Shot и Quick Shots",
        short: `Не клипай автоатаки кастами и держи Quick Shots: Auto Shot ${factAuto}/мин против ${simAutoPerMin}/мин у сима.`,
        text: `Auto Shot ${factAuto}/мин против ${simAutoPerMin}/мин у сима ST (${simAuto != null ? simAuto : "-"} за ${fmtDurRuAcc(180)}). Quick Shots: аптайм ${qsPct != null ? qsPct + "%" : "-"} (${qsProcs} проков). Часть дефицита — крит-рейт/баффы, часть — клиппинг автоатак кастами.`,
        evidence: [`Auto Shot ${factAuto} vs ${simAutoPerMin}/мин`, `Quick Shots ${qsPct != null ? qsPct + "%" : "-"}`, `${qsProcs} проков`],
      });
    }
  }
  const majorOrder = ["ms", "serpent", "multitarget", "aoe", "cd", "wisdom"];
  const minorOrder = ["multitarget", "opener", "hm", "hawk", "serpent_early", "auto"];
  const rank = (x) => {
    const list = x.severity === "major" ? majorOrder : minorOrder;
    const i = list.indexOf(x.key);
    return i < 0 ? 99 : i;
  };
  sugs.sort((a, b) => {
    const sa = a.severity === "major" ? 0 : 1;
    const sb = b.severity === "major" ? 0 : 1;
    if (sa !== sb) return sa - sb;
    return rank(a) - rank(b);
  });
  if (data.hero && data.hero.fix) {
    const top = sugs.find((s) => s.severity === "major") || sugs[0];
    if (top) data.hero.fix = { icon: top.icon, title: top.title, text: top.short, evidence: top.evidence || [] };
  }
}

function compareCastKey({ fights, byFightId, key }) {
  let topCastsTotal = 0;
  let topDurSum = 0;
  let topBosses = 0;
  let egorCasts = 0;
  let egorDurSum = 0;
  const rows = [];
  for (const f of fights) {
    const b = byFightId.get(f.id);
    if (!b) continue;
    const tops = (b.top || []).filter((t) => t && !t.error);
    if (!tops.length) continue;
    const top3Casts = tops.reduce((s, t) => s + ((t.castCats && t.castCats[key]) || 0), 0) / tops.length;
    const top3Cpm = tops.reduce((s, t) => s + ((t.cpm && t.cpm[key]) || 0), 0) / tops.length;
    const eCasts = (f.castCnt && f.castCnt[key]) || 0;
    const eCpm = f.dur ? +((eCasts / f.dur) * 60).toFixed(2) : 0;
    const row = {
      fightId: f.id,
      egorCasts: eCasts,
      egorCpm: eCpm,
      top3Casts: +top3Casts.toFixed(2),
      top3Cpm: +top3Cpm.toFixed(2),
      deltaCasts: +(eCasts - top3Casts).toFixed(2),
      deltaCpm: +(eCpm - top3Cpm).toFixed(2),
      topCount: tops.length,
    };
    rows.push(row);
    topCastsTotal += top3Casts;
    topDurSum += tops.reduce((s, t) => s + (Number(t.dur) || 0), 0) / tops.length;
    topBosses++;
    egorCasts += eCasts;
    egorDurSum += Number(f.dur) || 0;
  }
  const gapBosses = rows
    .filter((x) => x.top3Casts - x.egorCasts >= 0.8)
    .sort((a, b) => (b.top3Casts - b.egorCasts) - (a.top3Casts - a.egorCasts))
    .slice(0, 6)
    .map((x) => {
      const f = fights.find((y) => y.id === x.fightId);
      return { name: f ? f.name : String(x.fightId), egor: x.egorCasts, top3: x.top3Casts };
    });
  return {
    bosses: topBosses,
    egorCasts,
    top3Casts: +topCastsTotal.toFixed(1),
    deltaCasts: +(egorCasts - topCastsTotal).toFixed(1),
    egorCpm: egorDurSum ? +((egorCasts / egorDurSum) * 60).toFixed(2) : 0,
    top3Cpm: topDurSum ? +((topCastsTotal / topDurSum) * 60).toFixed(2) : 0,
    bossesWithGap: gapBosses,
    rows,
  };
}

function normalizeTopCasts(data) {
  const bosses = (data.topCompare && data.topCompare.bosses) || [];
  for (const b of bosses) {
    for (const t of b.top || []) {
      if (!t || t.error || !t.castCnt) continue;
      const cats = {};
      for (const [name, n] of Object.entries(t.castCnt)) {
        const k = castCat(name);
        if (k && typeof n === "number") cats[k] = (cats[k] || 0) + n;
      }
      t.castCats = cats;
      const cpm = {};
      for (const k of CPM_KEYS) cpm[k] = t.dur ? +(((cats[k] || 0) / t.dur) * 60).toFixed(2) : 0;
      t.cpm = { ...(t.cpm || {}), ...cpm };
    }
  }
}

const TRAP_DEFS = [
  { key: "trap", name: "Explosive Trap", icon: "trap", note: "AoE-трапа по области", when: "Жать по КД в скопление аддов или на 2 и более целях. На чистой 1 цели топ-3 обычно не жмут — не трать ГКД, если важнее Aimed/Arcane. Заход пакетом (трапа + саперка + Raptor Strike) окупается только на 3 и более целях (см. расчёт ниже); сама Explosive Trap с 12 ярдов в минусе даже на 4 целях." },
  { key: "immolation", name: "Immolation Trap", icon: "immolation", note: "DoT-трапа на одну цель", when: "Жать на долгоживущую цель (≥15 секунд), когда Explosive Trap и бомбы уже на КД. Топ-3 в этом рейде почти не используют; на 1 цели без аддов — не приоритет. Только если уже в мили: отдельный заход с 12 ярдов ради неё не окупается (см. расчёт ниже)." },
  { key: "sapper", name: "Goblin Sapper Charge", icon: "sapper", note: "бомба по области", when: "Жать по КД, когда адды или 2 и более целей в мили-зоне (или на пуле, если все стоят в куче). На чистой 1 цели — не приоритет. С 12 ярдов отдельный заход окупается только на 4 и более целях; если уже в 10 м — на 2 и более." },
  { key: "dynamite", name: "Dynamite", icon: "dynamite", note: "бомба Ez-Thro / Dense / SAF-T", when: "Жать по КД в аддов/скопление или на 2 и более целях; на 1 цели — если нечего жать важнее (топ-3 иногда жмут и на одноцелевых). Dynamite бросается с ranged-позиции — заходить в мили не нужно." },
];

const WEAPON_INFO = {
  279910: { name: "Beastslayer's Trident", avg: 175, speed: 3.3 },
};

function buildWeaveAnalysis(data) {
  const egor = data.buildCompare && data.buildCompare.egor;
  if (!egor) return null;
  const groups = data.groups || {};
  const dps = {
    1: (groups.st && groups.st.playerDps) || (data.meta && data.meta.playerDps) || null,
    2: (groups.two && groups.two.playerDps) || (groups.st && groups.st.playerDps) || null,
    many: (groups.many && groups.many.playerDps) || (groups.two && groups.two.playerDps) || null,
  };
  if (!dps[1]) return null;
  const stats = (data.prep && data.prep.stats) || {};
  const str = Number(stats.strength || 0);
  const agi = Number(egor.agi || stats.agility || 0);
  const map = 60 * 2 + str + agi - 20;
  const gearW = (egor.gear || []).find((g) => g.slot === 15) || {};
  const known = WEAPON_INFO[gearW.id];
  const ilvl = Number(gearW.itemLevel || 60);
  const weapon = known
    ? { ...known, exact: true }
    : { name: gearW.name || "оружие", avg: Math.round(ilvl * 2.75), speed: 3.0, exact: false };
  const armor = 3731;
  const physMult = 1 - armor / (armor + 400 + 85 * 60);
  const rawRaptor = weapon.avg + (map / 14) * weapon.speed + 70;
  const raptorGain = Math.round(rawRaptor * physMult);
  const dpsFor = (n) => (n === 1 ? dps[1] : n === 2 ? dps[2] : dps.many);
  const travel = 2 * (12 - 5) / 7;
  const sapperTravel = 2 * (12 - 10) / 7;
  const trapGcd = 1.5;
  const sapperGcd = 1.5;
  const combinedTime = travel + trapGcd + sapperGcd;
  const mk = (n, gain, time, dpsVal) => {
    const cost = Math.round(time * dpsVal);
    return { targets: n, dps: Math.round(dpsVal), gain: Math.round(gain), cost, net: Math.round(gain - cost) };
  };
  const combined = [1, 2, 3, 4, 5].map((n) => {
    const trapGain = n === 1 ? 690 : 559 * n;
    const gain = trapGain + 600 * n + raptorGain;
    return mk(n, gain, combinedTime, dpsFor(n));
  });
  const immolation = mk(1, 690, travel + trapGcd, dps[1]);
  const raptor = mk(1, raptorGain, travel, dps[1]);
  const explosive = [2, 4].map((n) => mk(n, 559 * n, travel + trapGcd, dpsFor(n)));
  const sapper = [1, 2, 4].map((n) => mk(n, 600 * n, sapperTravel + sapperGcd, dpsFor(n)));
  const sapperClose = [1, 2, 4].map((n) => mk(n, 600 * n, sapperGcd, dpsFor(n)));
  return {
    travel: +travel.toFixed(1),
    sapperTravel: +sapperTravel.toFixed(1),
    combinedTime: +combinedTime.toFixed(1),
    trapGcd,
    sapperGcd,
    weapon,
    map,
    rawRaptor: Math.round(rawRaptor),
    armor,
    physMult: +physMult.toFixed(3),
    raptorGain,
    dps: { 1: Math.round(dps[1]), 2: Math.round(dps[2]), many: Math.round(dps.many) },
    combined,
    solo: { immolation, raptor, explosive, sapper, sapperClose },
  };
}

function mergeWinList(wins) {
  const out = [];
  for (const [a, b] of wins.slice().sort((x, y) => x[0] - y[0])) {
    const last = out[out.length - 1];
    if (last && a <= last[1] + 0.5) last[1] = Math.max(last[1], b);
    else out.push([a, b]);
  }
  return out;
}

function fmtWin([a, b]) {
  return `${fmtClock(a)}–${fmtClock(b)}`;
}

function buildTrapAnalysis(data) {
  const fights = data.fights || [];
  const fields = { trap: "trapCompare", immolation: "immolationCompare", sapper: "sapperCompare", dynamite: "dynamiteCompare" };
  const bosses = [];
  const missed = [];
  const extra = [];
  const more = [];
  const under = [];
  for (const f of fights) {
    const short = shortOf({ encounterID: f.encounterID, name: f.name });
    const trashWins = mergeWinList(((f.multitarget && f.multitarget.trashWindows) || []).map(([a, b]) => [a, b]));
    const multiWins = mergeWinList((f.phases || []).filter((p) => p[2] >= 2).map((p) => [p[0], p[1]]));
    const focusWins = trashWins.length ? trashWins : multiWins;
    const windowText = focusWins.length ? `${trashWins.length ? "адды" : "2 и более целей"} ${focusWins.map(fmtWin).join(", ")}` : "";
    const inWin = (t, wins) => wins.some(([a, b]) => t >= a - 0.5 && t <= b + 0.5);
    const abilities = {};
    for (const def of TRAP_DEFS) {
      const c = f[fields[def.key]];
      const egor = (f.castCnt && f.castCnt[def.key]) || 0;
      const top3 = c && c.top3Casts != null ? c.top3Casts : null;
      const rawTimes = (f.casts || [])
        .filter((x) => (x.key === def.key || x.k === def.key) && x.t <= f.dur + 0.5)
        .map((x) => +Number(x.t).toFixed(1))
        .sort((a, b) => a - b);
      const times = rawTimes.map((t) => {
        const adds = inWin(t, trashWins);
        const multi = inWin(t, multiWins);
        return { t, adds, multi, single: !adds && !multi };
      });
      const singleCount = times.filter((x) => x.single).length;
      let status = "na";
      let verdict = "нет данных топ-3";
      let situational = false;
      if (top3 != null) {
        if (egor === 0 && top3 >= 0.5) {
          if (!focusWins.length) {
            status = "ok";
            situational = true;
            verdict = `1 цель без аддов — не приоритет (топ-3 в среднем ${top3} каст.)`;
          } else {
            status = "missed";
            verdict = `не нажал, а топ-3 жмут (${top3} каст.)`;
          }
        } else if (egor > top3 + 0.25) {
          if (singleCount > 0) {
            status = "extra";
            verdict = `лишний каст на 1 цели: ${singleCount} из ${egor} (у топ-3 ${top3})`;
          } else {
            status = "more";
            verdict = `больше топ-3 (${egor} против ${top3}), но касты в аддах или на 2 и более целях — это ок`;
          }
        } else if (egor > 0 && top3 - egor > 0.25) {
          status = "under";
          verdict = `меньше топ-3: у тебя ${egor}, у топ-3 ${top3}`;
        } else if (egor === 0) {
          status = "ok";
          verdict = top3 > 0 ? `можно не жать: топ-3 в среднем ${top3} каст.` : "не требуется: топ-3 тоже не жмут";
        } else {
          status = "ok";
          verdict = "как у топ-3";
        }
      } else if (egor > 0) {
        status = "na";
        verdict = "нажато, данных топ-3 нет";
      }
      const castTimesText = times.map((x) => `${fmtClock(x.t)} (${x.single ? "1 цель" : x.adds ? "адды" : "2 и более целей"})`).join(", ");
      const singleTimes = times.filter((x) => x.single).map((x) => fmtClock(x.t)).join(", ");
      abilities[def.key] = {
        key: def.key,
        name: def.name,
        icon: def.icon,
        note: def.note,
        when: def.when,
        egorCasts: egor,
        top3Casts: top3,
        top3Cpm: c && c.top3Cpm != null ? c.top3Cpm : null,
        status,
        situational,
        verdict,
        times,
        castTimesText,
        singleTimes,
      };
    }
    const row = {
      id: f.id,
      short,
      name: f.name,
      dur: f.dur,
      group: f.group,
      avgTargets: f.avgTargets,
      maxTargets: f.maxTargets,
      trashWindows: trashWins,
      multiWindows: multiWins,
      windowText,
      abilities,
      missed: [],
      extra: [],
      more: [],
      under: [],
    };
    for (const def of TRAP_DEFS) {
      const a = abilities[def.key];
      const item = {
        fightId: f.id,
        short,
        bossShort: short,
        boss: f.name,
        abilityKey: def.key,
        abilityName: def.name,
        egorCasts: a.egorCasts,
        top3Casts: a.top3Casts,
        windowText,
        castTimesText: a.castTimesText,
        singleTimes: a.singleTimes,
        verdict: a.verdict,
      };
      if (a.status === "missed") { row.missed.push(def.key); missed.push(item); }
      else if (a.status === "extra") { row.extra.push(def.key); extra.push(item); }
      else if (a.status === "more") { row.more.push(def.key); more.push(item); }
      else if (a.status === "under") { row.under.push(def.key); under.push(item); }
    }
    bosses.push(row);
  }
  return { abilities: TRAP_DEFS, bosses, missed, extra, more, under };
}

function applyTopToReport(data) {
  normalizeTopCasts(data);
  const fights = data.fights || [];
  const tc = data.topCompare;
  const byFightId = new Map(((tc && tc.bosses) || []).map((b) => [b.ourFightId, b]));
  const compares = {
    trap: compareCastKey({ fights, byFightId, key: "trap" }),
    immolation: compareCastKey({ fights, byFightId, key: "immolation" }),
    sapper: compareCastKey({ fights, byFightId, key: "sapper" }),
    dynamite: compareCastKey({ fights, byFightId, key: "dynamite" }),
  };
  const fields = { trap: "trapCompare", immolation: "immolationCompare", sapper: "sapperCompare", dynamite: "dynamiteCompare" };
  for (const [key, field] of Object.entries(fields)) {
    for (const row of compares[key].rows) {
      const f = fights.find((x) => x.id === row.fightId);
      if (f) f[field] = row;
    }
  }
  const traps = buildTrapAnalysis(data);
  data.traps = traps;
  const mt = data.multitarget;
  if (!mt) return;
  const defs = [
    ["trap", "Explosive Trap", "AoE-трапа"],
    ["immolation", "Immolation Trap", "DoT-трапа"],
    ["sapper", "Goblin Sapper Charge", "бомба"],
    ["dynamite", "Dynamite", "бомбы Ez-Thro / Dense / SAF-T"],
  ];
  const cmpText = (label, note, c) => {
    if (!c || !c.bosses) return "";
    return `${label} (${note}): у тебя ${c.egorCasts} каст. (${c.egorCpm}/мин), у топ-3 ${c.top3Casts} каст. (${c.top3Cpm}/мин).`;
  };
  const lines = [];
  const shortParts = [];
  const evidenceTop = [];
  for (const [key, label, note] of defs) {
    const c = compares[key];
    mt[fields[key]] = c.bosses ? c : null;
    if (!c.bosses) continue;
    if (c.top3Casts > 0 || c.egorCasts > 0) {
      lines.push(cmpText(label, note, c));
      shortParts.push(`${label} ${c.egorCasts} против ${c.top3Casts} каст`);
      evidenceTop.push(`${label}: ${c.egorCasts} против ${c.top3Casts} каст.`);
    }
  }
  const compareText = lines.join(" ");
  const listLine = (items, limit = 8) => {
    if (!items.length) return "нет";
    const by = new Map();
    for (const x of items) {
      if (!by.has(x.abilityName)) by.set(x.abilityName, []);
      by.get(x.abilityName).push(x);
    }
    return [...by.entries()].map(([name, arr]) => {
      const shown = arr.slice(0, limit).map((x) => `${x.bossShort} (${x.egorCasts} против ${x.top3Casts})`).join(", ");
      return `${name}: ${shown}${arr.length > limit ? ` и ещё ${arr.length - limit}` : ""}`;
    }).join(". ");
  };
  const trapSummary = [
    `Не нажал, а топ-3 жмут: ${listLine(traps.missed)}.`,
    `Лишние касты на 1 цели: ${listLine(traps.extra)}.`,
    `Меньше топ-3: ${listLine(traps.under)}.`,
    traps.more.length ? `Больше топ-3, но касты в аддах или на 2 и более целях (не ошибка): ${listLine(traps.more)}.` : "",
  ].filter(Boolean).join(" ");
  const check = (data.checklist || []).find((x) => x.key === "multitarget");
  if (check && traps.bosses.length) check.detail = `${check.detail} Трапы и бомбы — в отдельном блоке.`;
  const sug = (data.suggestions || []).find((x) => x.key === "multitarget");
  if (sug) {
    sug.text = sug.text.replace(/\s*В сравнении с топ-3 WCL: -\.?/, "").trim();
    sug.short = sug.short.replace(/\s*В сравнении с топ-3 WCL: -\.?/, "").trim();
  }
  if (data.hero && data.hero.fix && data.suggestions && data.suggestions.length) {
    const top = data.suggestions.find((s) => s.severity === "major") || data.suggestions[0];
    data.hero.fix = { icon: top.icon, title: top.title, text: top.short, evidence: top.evidence || [] };
  }
}

async function enrichReport({ data, meta, fightData, player, code, progress }) {
  await enrichTop({ data, meta, player, code, progress });
  applyTopToReport(data);
  if (progress) progress("Собираю билд, гир и таланты из combatantinfo");
  let buildCompare = null;
  try {
    buildCompare = await buildBuildCompare({ data, meta, player, code, fightData });
  } catch (e) {
    buildCompare = null;
    data.buildError = String((e && e.message) || e).slice(0, 300);
  }
  data.buildCompare = buildCompare;
  if (progress) progress("Разбираю подготовку, расходники и заметки по механикам");
  try {
    data.prep = buildPrep({ data, meta, fightData, player });
  } catch (e) {
    data.prep = null;
    data.prepError = String((e && e.message) || e).slice(0, 300);
  }
  let simRes = { buildSim: null, apl: null, simMeta: null, buildTopSims: null, gearUpgrades: null };
  try {
    simRes = await enrichSim({ data, buildCompare, progress });
  } catch (e) {
    data.simError = String((e && e.message) || e).slice(0, 300);
  }
  data.buildSim = simRes.buildSim || null;
  data.apl = simRes.apl || null;
  data.simMeta = simRes.simMeta || null;
  data.gearUpgrades = simRes.gearUpgrades || null;
  data.buildTopSims = simRes.buildTopSims || null;
  applySimToReport(data);
  try {
    if (data.traps) data.traps.weave = buildWeaveAnalysis(data);
  } catch {
    if (data.traps) data.traps.weave = null;
  }
  try {
    data.external = buildExternal({ data, meta, fightData, player });
  } catch (e) {
    data.external = null;
    data.externalError = String((e && e.message) || e).slice(0, 300);
  }
  return data;
}

module.exports = { enrichReport, applySimToReport, applyTopToReport, buildWeaveAnalysis };
