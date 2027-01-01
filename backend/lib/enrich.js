const { enrichTop } = require("./top");
const { buildBuildCompare } = require("./build");
const { enrichSim } = require("./sim");
const { buildPrep } = require("./prep");
const { buildAudit } = require("./audit");

function signed(v, d = 1) {
  return `${v > 0 ? "+" : ""}${v.toFixed(d)}`;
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
  const signedU = (v, d = 1) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(d)}%`;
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
        short: `На 3–5 целях добавь Multi-Shot на КД, Volley при 4+, ястребов и мультидот. ${parts.join("; ")}.`,
        text: `Бои с 3–5 целями: ${manyFights.map((f) => `${f.name} (${Math.round(f.dur)} с, MS ${f.castCnt.multi || 0}, Volley ${f.castCnt.volley || 0}, Hawk ${f.castCnt.hawk || 0})`).join("; ")}.${dBoth != null ? ` В симе 4T без Volley и Multi-Shot: ${signedU(dBoth)} DPS; без Volley: ${signedU(dVol)}; без Multi-Shot: ${signedU(dMs)}.` : ""}`,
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
      short: `Обновляй Serpent Sting только после спада/последнего тика (15 с), не за 1–4 с до конца: раннее обновление обрезает последний тик.`,
      text: `Serpent Sting висит 15 с и тикает каждые 3 с; обновляй его, только когда дебафф уже упал (после последнего тика на 15-й секунде), а не за 1–4 с до конца — иначе последний тик обрезается. В логе интервалов меньше 13 с: ${serpEarlyFights.slice(0, 4).map((f) => `${f.name} — ${f.serpent.early}`).join(", ")}${serpEarlyFights.length > 4 ? ` и ещё ${serpEarlyFights.length - 4} боёв` : ""}. Всего ранних обновлений: ${serpEarlyTotal}.${dOverlap != null ? ` В симе раннее обновление (max_overlap=2s) даёт ${signedU(dOverlap)} DPS.` : ""}`,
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
        text: `Auto Shot ${factAuto}/мин против ${simAutoPerMin}/мин у сима ST (${simAuto != null ? simAuto : "-"} за 180 с). Quick Shots: аптайм ${qsPct != null ? qsPct + "%" : "-"} (${qsProcs} проков). Часть дефицита — крит-рейт/баффы, часть — клиппинг автоатак кастами.`,
        evidence: [`Auto Shot ${factAuto} vs ${simAutoPerMin}/мин`, `Quick Shots ${qsPct != null ? qsPct + "%" : "-"}`, `${qsProcs} проков`],
      });
    }
  }
  const majorOrder = ["ms", "serpent", "aoe", "cd", "wisdom"];
  const minorOrder = ["opener", "hm", "hawk", "serpent_early", "auto"];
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

async function enrichReport({ data, meta, fightData, player, code, progress }) {
  await enrichTop({ data, meta, player, code, progress });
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
    data.audit = buildAudit({ data, meta, fightData, player });
  } catch (e) {
    data.audit = null;
    data.auditError = String((e && e.message) || e).slice(0, 300);
  }
  return data;
}

module.exports = { enrichReport, applySimToReport };
