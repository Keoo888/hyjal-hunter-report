const { BOSS_NOTES } = require("./boss-notes");

const SHORT_BY_ENC = {
  3337: "Bandalar",
  3338: "Gloomlurker",
  3339: "Time-Lost",
  3340: "Sylvestris",
  3341: "Anara",
  3342: "Minderel",
  3343: "Stillwind",
  3344: "Decay",
  3345: "Gharalis",
  3346: "Kathris",
  3347: "Council",
  3348: "Nythus",
  3349: "Wild King",
};

const SHORT_BY_NAME = {
  "Bandalar, Summit Guardian": "Bandalar",
  "Old Gloomlurker": "Gloomlurker",
  "Gharalis the Abyssal": "Gharalis",
  "Kathris the Haunted": "Kathris",
  "Ancient of Decay": "Decay",
  "Time-Lost Battalion": "Time-Lost",
  "Sylvestris Dusksong": "Sylvestris",
  "Anara Chillwind": "Anara",
  "Elder Minderel": "Minderel",
  "Tracker Stillwind": "Stillwind",
  "Council of Thorns": "Council",
  "Nythus the Dreambound": "Nythus",
  "The Wild King": "Wild King",
};

function shortOf(f) {
  if (f.encounterID && SHORT_BY_ENC[f.encounterID]) return SHORT_BY_ENC[f.encounterID];
  if (SHORT_BY_NAME[f.name]) return SHORT_BY_NAME[f.name];
  const hit = Object.keys(SHORT_BY_NAME).find((k) => f.name && (f.name.startsWith(k.split(",")[0]) || k.startsWith(f.name)));
  return hit ? SHORT_BY_NAME[hit] : f.name;
}

function groupLabel(g) {
  return g === "st" ? "1 цель" : g === "two" ? "2 цели" : "4+ целей";
}

const SIM_KEY = {
  "Auto Shot": "auto",
  "Aimed Shot": "aimed",
  "Arcane Shot": "arcane",
  "Serpent Sting": "serpent",
  "Sniper Shot": "sniper",
  "Summon Hawk": "hawk",
  "Multi-Shot": "multi",
  "Volley": "volley",
  "Hunter's Mark": "hm",
  "Aspect of the Hawk": "aspect",
  "Rapid Fire": "rf",
  "Blood Fury": "bf",
  "Blackhand's Breadth": "bh",
  "Major Frenzy Potion": "frenzy",
  "Demonic Rune": "rune",
  "Major Mana Potion": "mana",
};

function gradeFromPct(pct) {
  if (pct == null || Number.isNaN(Number(pct))) return "-";
  const p = Number(pct);
  return p >= 95 ? "A" : p >= 93 ? "B" : p >= 85 ? "C" : p >= 60 ? "D" : "F";
}

function simCastMap(casts) {
  const out = {};
  for (const [name, v] of Object.entries(casts || {})) {
    const k = SIM_KEY[name];
    if (k && typeof v === "number") out[k] = (out[k] || 0) + v;
  }
  return out;
}

function fmtDateRu(iso) {
  const d = new Date(iso);
  try {
    return d.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Moscow" }).replace(/\s*г\.$/, "");
  } catch {
    return d.toLocaleDateString("ru-RU");
  }
}

function fmtDurRu(sec) {
  const s = Math.round(sec || 0);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m ? `${m} мин ${r} с` : `${r} с`;
}

function bossNote(f, out) {
  const parts = [];
  if (f.deaths) parts.push(`смерть ${f.deathTime} с (не ошибка ротации)`);
  if (f.feigns && f.feigns.length) parts.push(`Feign Death ${f.feigns.join(", ")} с`);
  const twoPlus = f.targetTime.two + f.targetTime.many;
  if (twoPlus > 3 && f.msOn2plus === 0) parts.push("0 Multi-Shot при 2+ целях");
  if (f.hm.pctAny < 90) parts.push(`HM ${f.hm.pctAny}%`);
  if (f.wisdom.pctAny < 90 || f.wisdom.procs === 0) parts.push(`Wisdom ${f.wisdom.pctAny}% (${f.wisdom.procs} проков)`);
  if (f.serpent.early > 0) parts.push(`Serpent: ${f.serpent.early} ранних`);
  if (out.meta.build !== "Lone Wolf") {
    if (f.hawk.casts === 0 && f.dur > 45) parts.push("Hawk не призывался");
    else if (f.hawk.inactive > f.dur * 0.3) parts.push(`Hawk не активен ${Math.round(f.hawk.inactive)} с`);
  }
  return parts.length ? parts.join("; ") : "-";
}

function buildTemplateData(out) {
  const m = out.meta;
  const sim = out.buildSim || null;
  const simObj = (key) => (sim && sim[key] && !sim[key].error && sim[key].dps ? sim[key] : null);
  const simBase = { st: simObj("st_base"), two: simObj("2t_base"), many: simObj("4t_base") };
  const simPct = (key, dps) => (simBase[key] && simBase[key].dps ? +((dps / simBase[key].dps) * 100).toFixed(1) : null);
  const fights = out.fights.map((f) => {
    const short = shortOf(f);
    const castCounts = { ...f.castCnt };
    const cpm = {};
    for (const [k, v] of Object.entries(castCounts)) cpm[k] = f.dur ? +((v / f.dur) * 60).toFixed(2) : null;
    const simRef = f.group === "st" ? "st" : f.group === "two" ? "2t" : "4t";
    const fSim = simBase[f.group];
    const fPct = fSim ? simPct(f.group, f.dps) : null;
    return {
      id: f.id,
      short,
      name: f.name,
      dur: f.dur,
      dps: f.dps,
      playerDps: f.playerDps,
      petDps: f.petDps,
      avgTargets: f.avgTargets,
      maxTargets: f.maxTargets,
      group: f.group,
      simRef,
      simDps: fSim ? fSim.dps : null,
      pct: fPct,
      grade: gradeFromPct(fPct),
      note: bossNote(f, out),
      deathEnd: f.deathEnd,
      phases: f.phases || [[0, f.dur, 1]],
      markers: f.markers || [],
      casts: (f.casts || []).filter((c) => c.key !== "auto").map((c) => ({ t: c.t, k: c.key })),
      auto: f.autoTimes || [],
      castCounts,
      cpm,
      castCats: castCounts,
      hawk: { two: f.hawk.uptime2, one: f.hawk.uptime1, zero: f.hawk.inactive },
      hawkCasts: f.hawk.casts,
      hawkUptime0: f.hawk.inactive,
      hawkDmg: f.hawk.dmg,
      hawkDps: f.hawk.dps,
      serpent: {
        uptime: f.serpent.uptime,
        maxConcurrent: f.serpent.maxConcurrent,
        targets: (f.serpent.targets || []).map((t) => ({ name: t.name, uptime: t.uptime, casts: t.casts, early: t.early })),
      },
      quickShots: f.quickShots,
      rapidRecup: f.rapidRecup,
      hm: f.hm,
      wisdom: f.wisdom,
      mana: f.mana,
      build: f.build,
      ilvl: f.ilvl,
      deaths: f.deaths,
      deathTime: f.deathTime,
      feigns: f.feigns,
      targetTime: f.targetTime,
      msOn2plus: f.msOn2plus,
      msTotal: f.msTotal,
      volleyTotal: f.volleyTotal,
      serpentEarly: f.serpent.early,
      petShare: f.dps ? Math.round((f.petDps / f.dps) * 100) : null,
    };
  });

  const groups = {};
  for (const [key, label] of [["st", "Одна цель"], ["two", "Две цели"], ["many", "3–5 целей"]]) {
    const g = out.groups[key];
    const fs_ = fights.filter((f) => f.group === key);
    const ids = g ? g.fights : [];
    const dur = fs_.reduce((s, f) => s + f.dur, 0);
    const dpsVal = g ? g.dps : null;
    const counts = {};
    for (const f of fs_) for (const [k, v] of Object.entries(f.castCounts)) counts[k] = (counts[k] || 0) + v;
    const keys = key === "st"
      ? ["auto", "aimed", "serpent", "sniper", "arcane", "hawk"]
      : key === "two"
        ? ["auto", "multi", "serpent", "aimed", "sniper", "arcane", "hawk", "volley"]
        : ["auto", "multi", "volley", "serpent", "aimed", "sniper", "arcane", "hawk"];
    const simGroup = simBase[key];
    const simCasts = simGroup ? simCastMap(simGroup.casts) : null;
    const rows = keys.map((k) => {
      const fact = counts[k] || 0;
      const factPerMin = dur ? +((fact / dur) * 60).toFixed(2) : null;
      if (!simCasts) {
        return {
          k,
          fact,
          factPerMin,
          simPer180: null,
          simPerMin: null,
          expected: null,
          ratio: null,
          status: "na",
          label: "-",
        };
      }
      const simPer180 = simCasts[k] || 0;
      const simPerMin = +(simPer180 / 3).toFixed(2);
      const expected = +(simPerMin * (dur / 60)).toFixed(1);
      const ratio = expected > 0 ? +(fact / expected).toFixed(2) : fact > 0 ? null : 1;
      let status = "ok";
      let rowLabel = "ок";
      if (simPer180 === 0 && fact > 0) {
        status = "extra";
        rowLabel = "лишние";
      } else if (simPer180 === 0 && fact === 0) {
        status = "na";
        rowLabel = "-";
      } else if (ratio >= 1.1) {
        status = "more";
        rowLabel = "нажал больше, чем надо";
      } else if (ratio >= 0.9) {
        status = "ok";
        rowLabel = "ок";
      } else if (ratio >= 0.75) {
        status = "warn";
        rowLabel = "можно улучшить";
      } else {
        status = "bad";
        rowLabel = "провал";
      }
      return {
        k,
        fact,
        factPerMin,
        simPer180: +simPer180.toFixed(1),
        simPerMin,
        expected,
        ratio,
        status,
        label: rowLabel,
      };
    });
    groups[key] = {
      label,
      ids,
      dur: +dur.toFixed(0),
      dps: dpsVal,
      playerDps: g ? g.playerDps : null,
      petDps: g ? g.petDps : null,
      simDps: simGroup ? simGroup.dps : null,
      pct: simGroup && dpsVal ? +((dpsVal / simGroup.dps) * 100).toFixed(0) : null,
      counts,
      rows,
    };
  }

  const checklist = out.checklist.map((c) => ({
    key: c.key,
    icon: c.icon || "auto",
    title: c.title,
    actual: c.actual,
    target: c.target,
    pct: c.pct == null ? (c.status === "ok" ? 100 : 0) : c.pct,
    status: c.status,
    detail: c.detail,
  }));

  const grades = {
    st: { grade: gradeFromPct(groups.st.pct), dps: groups.st.dps, pct: groups.st.pct, label: "Одна цель" },
    two: { grade: gradeFromPct(groups.two.pct), dps: groups.two.dps, pct: groups.two.pct, label: "Две цели" },
    many: { grade: gradeFromPct(groups.many.pct), dps: groups.many.dps, pct: groups.many.pct, label: "3–5 целей" },
    cd: { grade: gradeFromPct(out.summary.cdPct), pct: out.summary.cdPct, label: "Кулдауны и опенер" },
  };
  const overallPct = simBase.st && m.dps ? +((m.dps / simBase.st.dps) * 100).toFixed(1) : null;
  const topSug = out.suggestions[0];
  const hero = {
    dps: m.dps,
    grade: gradeFromPct(overallPct),
    pct: overallPct,
    grades,
    fix: topSug
      ? { icon: topSug.icon, title: topSug.title, text: topSug.short, evidence: topSug.evidence || [] }
      : { icon: "auto", title: "Явных провалов нет", text: "Чеклист пройден; смотри детали по боссам и ротации.", evidence: [] },
  };

  const presets = [];
  const addPreset = (f) => {
    if (f && !presets.some((p) => p.id === f.id)) presets.push({ id: f.id, label: `${f.name} · ${groupLabel(f.group)}` });
  };
  addPreset(fights.find((f) => f.group === "st"));
  addPreset(fights.find((f) => f.group === "two"));
  addPreset(fights.find((f) => f.group === "many"));
  for (const f of fights) if (presets.length < 4) addPreset(f);

  const bossNotes = fights.map((f) => {
    const n = BOSS_NOTES[f.short] || {};
    return {
      short: f.short,
      name: f.name,
      mods: n.mods || "-",
      track: n.track || "-",
      noteDur: n.noteDur || `${Math.round(f.dur)} с`,
      build: n.build || (f.build && f.build !== "не определён" ? f.build : "-"),
      plan: n.plan || "-",
      trinkets: n.trinkets || "",
    };
  });

  const qsProcs = out.fights.reduce((s, f) => s + (f.quickShots ? f.quickShots.procs : 0), 0);
  const qsUptime = out.fights.reduce((s, f) => s + (f.quickShots ? f.quickShots.uptime : 0), 0);
  const qsPct = m.dur ? Math.round((qsUptime / m.dur) * 100) : null;
  const deathFights = out.fights.filter((f) => f.deaths > 0);
  const feignFights = out.fights.filter((f) => f.feigns && f.feigns.length);
  const hmPass = out.summary.hmPass;
  const wisPass = out.summary.wisPass;
  const deathsText = deathFights.length
    ? deathFights.map((f) => `${f.name} — смерть на ${f.deathTime} с`).join("; ") + " (не ошибка ротации; недолеченный урон)."
    : "Смертей нет.";
  const feignText = feignFights.length
    ? feignFights.map((f) => `${f.name} — Feign Death на ${f.feigns.join(", ")} с`).join("; ") + "."
    : "";
  const lowWis = out.fights.filter((f) => f.wisdom.pctAny < 90 || f.wisdom.procs === 0);
  const lowHm = out.fights.filter((f) => f.hm.pctAny < 90);
  const hasSim = !!sim;
  const hasTop = !!(out.topCompare && (out.topCompare.bosses || []).some((b) => (b.top || []).length));
  const hasBuild = !!out.buildCompare;
  const simIter = out.simMeta && out.simMeta.iterations ? out.simMeta.iterations : null;
  const topCount = hasTop ? (out.topCompare.bosses || []).filter((b) => (b.top || []).length).length : 0;
  const extraNotes = {
    overviewNote: hasSim
      ? `Сим wowsimcli${simIter ? ` (${simIter} итераций)` : ""} на твоём гире и APL; факты WCL — касты, урон, дебаффы и смерти. Где сима нет — «-».`
      : "Сим не считается: в отчёте только факты WCL. DPS по боссам и группы целей — по событиям лога; на месте сима и оценок стоит «-».",
    bossesIntro: `Средний DPS ${m.dps} за ${fmtDurRu(m.dur)} боя. ${deathsText}${feignText ? " " + feignText : ""}`,
    bossesNote: hasSim
      ? `DPS — средний за бой (игрок + питомцы) по WCL. Оценка — по DPS против сима wowsimcli${simIter ? ` (${simIter} итераций)` : ""} на твоём гире. Смерти не считаются ошибкой ротации — это недолеченный урон (ошибка хила). Клик по строке открывает таймлайн.`
      : "DPS — средний за бой (игрок + питомцы) по WCL. Оценка: - (персональный сим не считается). Смерти не считаются ошибкой ротации — это недолеченный урон (ошибка хила). Клик по строке открывает таймлайн.",
    deathsNote: `<strong style="color:var(--gold)">Смерти и механики.</strong> ${deathsText}${feignText ? " " + feignText : ""}${out.meta.wipes ? ` Вайпов в логе: ${out.meta.wipes}.` : ""}`,
    topIntro: hasTop
      ? `${m.player} — по своему логу; сравнение с топ-3 WCL (Hunter / Marksmanship) по каждому боссу: DPS, касты и CPM.`
      : `${m.player} — по своему логу; сравнение с топами WCL: - (данных пока нет).`,
    topCaveat: hasTop
      ? (out.topCompare.method && out.topCompare.method.dpsNote) || "DPS топов — рейтинг WCL; касты и CPM — по событиям."
      : "Сравнение с топами WCL: -.",
    timelineNote1: hasSim
      ? "Таймлайн показывает твои касты, фазы целей, смерти и Feign Death, ошибки и призраки APL — по эталону wowsimcli на твоём гире. Клик по пустому месту ставит курсор, кнопка «Играть» двигает его по бою, масштаб 1×/1.5×/2× приближает таймлайн."
      : "Ошибки и призраки APL: - (персональный сим не считается). Таймлайн показывает твои касты, фазы целей, смерти и Feign Death; клик по пустому месту ставит курсор, кнопка «Играть» двигает его по бою, масштаб 1×/1.5×/2× приближает таймлайн.",
    timelineNote2: hasSim
      ? "Дорожка «Сим APL» — эталон wowsimcli на твоём гире и APL; ошибки — где факт расходится с эталоном; точка Auto Shot — тонкая вертикальная черта; кулдауны и фазы целей — по факту WCL."
      : "Дорожка «Сим APL»: - (нужен персональный сим). Точка Auto Shot — тонкая вертикальная черта; кулдауны и фазы целей — по факту WCL.",
    effNote: hasSim
      ? "Ожидаемое число кастов, CPM и статус — сим wowsimcli на твоём гире; факт — касты WCL. «Нажал больше, чем надо» — кастов больше 110% от сима."
      : "Ожидаемое число кастов, сим и статус: - (персональный сим не считается). Касты и CPM — факт WCL. Статус «нажал больше, чем надо» и сравнение с симом появятся, когда будет слой сима.",
    wisdomSummary: `Seal of Wisdom и мана: ${wisPass} из ${m.kills} боёв ≥90%${lowWis.length ? `; ${lowWis.map((f) => f.name).join(", ")}` : ""}`,
    wisdomText: lowWis.length
      ? lowWis.map((f) => `${f.name}: ${f.wisdom.pctAny}% (${f.wisdom.procs} проков, ${f.wisdom.mana} маны)`).join("; ") + ". Это рейд-координация, а не ошибка ротации охотника."
      : "Во всех боях Wisdom был на цели ≥90% с проками. Это рейд-координация, а не ошибка ротации охотника.",
    burstsSummary: `Бурсты и Quick Shots: ${qsProcs} проков, аптайм ${qsPct == null ? "-" : qsPct + "%"}`,
    burstsText: `Quick Shots: ${qsUptime.toFixed(1)} с (${qsPct == null ? "-" : qsPct + "%"} боя), ${qsProcs} проков. Кулдауны и расходники — в таблице выше; персональный сим не считается.`,
    openingNote: hasSim
      ? "События WCL начинаются с пула: предкаст Sniper Shot до пула в этом окне не виден. Эталон APL — wowsimcli на твоём гире."
      : "События WCL начинаются с пула: предкаст Sniper Shot до пула в этом окне не виден. Эталон APL: -.",
    planIntro: out.suggestions.filter((s) => s.severity === "major").length
      ? `${out.suggestions.filter((s) => s.severity === "major").length} главных действий; остальное — в раскрывающихся блоках ниже.`
      : "Явных провалов по чеклисту нет; детали — в раскрывающихся блоках ниже.",
    planBossNotesSummary: `Заметки по боссам: моды, Track, билд и обязательные тринкеты (${m.kills})`,
    planBossNotesCallout: `<strong>Типы боссов и тринкеты:</strong> моды и Track — по типу босса Hyjal Summit; обязательный тринкет отмечен у нежити: Seal of the Dawn (Gharalis, Kathris).`,
    planBossNotesIntro: `${m.kills} боссов Hyjal Summit; длительности — фактические киллы по WCL; моды, Track, билд и тринкеты — в таблице.`,
    planBossNotesNote: "Длительность — фактическая по WCL; моды и Track — по типу босса; билд — рекомендация по симу и выбору топов WCL.",
    limitations: `Автоматический отчёт по событиям WCL${hasSim ? " и wowsimcli" : ""}${hasTop ? `; топы WCL — по ${topCount} боссам` : "; топы WCL: -"}. ${hasSim ? "Персональный сим считается локально на гире и APL из лога." : "Персональный сим не считается."} Разбивка целей по времени приблизительная (окно ±3 с по активности урона рейда). Вайпов в логе: ${m.wipes}; в разбор ротации они не входят.`,
    files: "-",
    footer: `${m.player} · Hyjal Summit · WCL ${m.report} · backend ${m.version}${hasSim ? " + wowsimcli" : ""} · отчёт от ${fmtDateRu(m.generatedAt)}.`,
  };

  let topCompareOut = out.topCompare || null;
  if (topCompareOut) {
    const bcEntries = (out.buildCompare && out.buildCompare.topEntries) || [];
    topCompareOut = {
      ...topCompareOut,
      bosses: (topCompareOut.bosses || []).map((b) => ({
        ...b,
        short: shortOf({ encounterID: b.encounterId, name: b.boss }),
        top: (b.top || []).map((t) => {
          const be = bcEntries.find((e) => e.report === t.report && e.fightID === t.fightID && e.name === t.name);
          return be ? { ...t, buildKey: be.buildKey, points: be.points, ilvl: be.ilvl, setPieces: be.setPieces } : t;
        }),
      })),
    };
  }
  const buildCompareOut = out.buildCompare || null;
  return {
    generic: true,
    meta: {
      player: m.player,
      report: m.report,
      raid: "Hyjal Summit",
      kills: m.kills,
      wipes: m.wipes,
      dur: m.dur,
      dps: m.dps,
      playerDps: m.playerDps,
      petDps: m.petDps,
      nonAutoPerMin: null,
      cdActual: out.summary.cdActual,
      cdExpected: out.summary.cdExpected,
      version: m.version,
      date: fmtDateRu(m.generatedAt),
      build: m.build,
      ilvl: m.ilvl,
      generatedAt: m.generatedAt,
      hasSim,
      hasTopCompare: hasTop,
      hasBuildCompare: hasBuild,
      simIterations: simIter,
      simMeta: out.simMeta || null,
    },
    hero,
    checklist,
    suggestions: out.suggestions,
    cooldowns: out.cooldowns,
    groups,
    fights,
    apl: out.apl || { st: [], "2t": [], "4t": [] },
    openingPresets: presets,
    topCompare: topCompareOut,
    buildCompare: buildCompareOut,
    buildSim: out.buildSim || null,
    gearUpgrades: out.gearUpgrades || null,
    buildTopSims: out.buildTopSims || null,
    bossNotes,
    extraNotes,
    summary: out.summary,
  };
}

module.exports = { buildTemplateData, shortOf };
