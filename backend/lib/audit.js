const STATUS_RANK = { bad: 0, warn: 1, external: 2, info: 3, na: 4, ok: 5 };

function pluralRu(n, one, few, many) {
  const m = n % 10;
  const h = n % 100;
  if (m === 1 && h !== 11) return one;
  if (m >= 2 && m <= 4 && (h < 12 || h > 14)) return few;
  return many;
}

function buildAudit({ data, meta, fightData, player }) {
  const abilities = {};
  for (const a of (meta && meta.masterData && meta.masterData.abilities) || []) abilities[a.gameID] = a.name;
  const fights = data.fights || [];
  const totalDur = fights.reduce((s, f) => s + (f.dur || 0), 0);
  const checklist = data.checklist || [];
  const suggestions = data.suggestions || [];
  const prep = data.prep || null;
  const sim = data.buildSim || null;
  const simSt = sim && sim.st_base && !sim.st_base.error ? sim.st_base : null;
  const checkByKey = {};
  for (const c of checklist) checkByKey[c.key] = c;
  const sugByKey = {};
  for (const s of suggestions) sugByKey[s.key] = s;
  const items = [];
  const add = (category, item) => items.push({ category, kind: item.kind || "player", evidence: [], bosses: [], ...item });
  const isLone = data.meta && data.meta.build === "Lone Wolf";

  const msFights = fights.filter((f) => f.group === "two");
  const msBad = msFights.filter((f) => (f.msOn2plus || 0) === 0);
  const msCheck = checkByKey.ms;
  const msSug = sugByKey.ms;
  add("rotation", {
    id: "ms",
    title: "Multi-Shot на 2+ целях",
    status: !msFights.length ? "na" : msCheck ? msCheck.status : msBad.length ? "bad" : "ok",
    summary: !msFights.length
      ? "Нет боёв с 2+ целями"
      : msBad.length
        ? `${msBad.length} из ${msFights.length} боёв с 2+ целями — 0 Multi-Shot`
        : `Multi-Shot использовался на ${msFights.length} боях с 2+ целями`,
    details: msCheck ? msCheck.detail : "",
    evidence: msSug ? msSug.evidence || [] : [],
    bosses: msBad.map((f) => ({ short: f.short, name: f.name, detail: "0 Multi-Shot" })),
    actionTab: msBad[0] ? "timeline" : "bosses",
    actionBossId: msBad[0] ? msBad[0].id : null,
    actionLabel: msBad[0] ? "Таймлайн" : "Боссы",
  });

  const dotCheck = checkByKey.dot;
  const dotSug = sugByKey.serpent;
  const twoFights = fights.filter((f) => f.group === "two");
  const dotBad = twoFights
    .map((f) => {
      const targets = ((f.serpent && f.serpent.targets) || []).filter((t) => t.casts > 0).slice().sort((a, b) => b.uptime - a.uptime);
      const second = targets[1];
      if (second && (second.uptime >= 15 || second.casts >= 2)) return null;
      return { f, detail: second ? `${second.name}: ${second.uptime} с` : "только босс" };
    })
    .filter(Boolean);
  add("rotation", {
    id: "dot",
    title: "Мультидот Serpent Sting",
    status: !twoFights.length ? "na" : dotCheck ? dotCheck.status : dotBad.length ? "warn" : "ok",
    summary: !twoFights.length
      ? "Нет двухцелевых боёв"
      : dotBad.length
        ? `Второй таргет не дотнут на ${dotBad.length} из ${twoFights.length} двухцелевых боёв`
        : "Второй таргет дотнут на всех двухцелевых боях",
    details: dotCheck ? dotCheck.detail : "",
    evidence: dotSug ? dotSug.evidence || [] : [],
    bosses: dotBad.map((x) => ({ short: x.f.short, name: x.f.name, detail: x.detail })),
    actionTab: dotBad[0] ? "timeline" : "bosses",
    actionBossId: dotBad[0] ? dotBad[0].f.id : null,
    actionLabel: dotBad[0] ? "Таймлайн" : "Боссы",
  });

  const manyFights = fights.filter((f) => f.group === "many");
  const aoeIssues = manyFights
    .map((f) => {
      const cc = f.castCnt || {};
      const miss = [];
      if (!(cc.volley > 0)) miss.push("Volley 0");
      if (!(cc.multi > 0)) miss.push("Multi-Shot 0");
      if (!isLone && !(cc.hawk > 0)) miss.push("Hawk 0");
      return { f, miss };
    })
    .filter((x) => x.miss.length);
  const aoeSug = sugByKey.aoe;
  add("rotation", {
    id: "aoe",
    title: "AoE-пакет на 3–5 целях",
    status: !manyFights.length ? "na" : aoeIssues.length ? (aoeIssues.some((x) => x.miss.length >= 2) ? "bad" : "warn") : "ok",
    summary: !manyFights.length
      ? "Нет боёв с 3–5 целями"
      : aoeIssues.length
        ? `Неполный AoE-пакет на ${aoeIssues.length} из ${manyFights.length} боёв с 3–5 целями`
        : "AoE-пакет на 3–5 целях использовался",
    details: aoeIssues.length ? "На 3–5 целях: Multi-Shot на КД, Volley при 4+, Summon Hawk и мультидот Serpent." : "Volley, Multi-Shot и Hawk использовались на всех боях с 3–5 целями.",
    evidence: aoeSug ? aoeSug.evidence || [] : [],
    bosses: aoeIssues.map((x) => ({ short: x.f.short, name: x.f.name, detail: x.miss.join(", ") })),
    actionTab: aoeIssues[0] ? "timeline" : "bosses",
    actionBossId: aoeIssues[0] ? aoeIssues[0].f.id : null,
    actionLabel: aoeIssues[0] ? "Таймлайн" : "Боссы",
  });

  const serpEarlyFights = fights.filter((f) => f.serpent && f.serpent.early > 0).sort((a, b) => b.serpent.early - a.serpent.early);
  const serpEarlyTotal = serpEarlyFights.reduce((s, f) => s + f.serpent.early, 0);
  const seSug = sugByKey.serpent_early;
  add("rotation", {
    id: "serpent_early",
    title: "Раннее обновление Serpent Sting",
    status: serpEarlyTotal ? "warn" : "ok",
    summary: serpEarlyTotal ? `Ранних обновлений: ${serpEarlyTotal} на ${serpEarlyFights.length} ${pluralRu(serpEarlyFights.length, "бою", "боях", "боях")}` : "Ранних обновлений Serpent Sting нет",
    details: serpEarlyTotal ? "Serpent Sting тикает каждые 3 с и висит 15 с; обновляй после последнего тика, а не за 1–4 с до конца — иначе обрезается последний тик." : "",
    evidence: seSug ? seSug.evidence || [] : [],
    bosses: serpEarlyFights.slice(0, 8).map((f) => ({ short: f.short, name: f.name, detail: `${f.serpent.early} ранних` })),
    actionTab: serpEarlyFights[0] ? "timeline" : "rotation",
    actionBossId: serpEarlyFights[0] ? serpEarlyFights[0].id : null,
    actionLabel: serpEarlyFights[0] ? "Таймлайн" : "Ротация",
  });

  const autoSug = sugByKey.auto;
  let autoSummary = "Сим не считается — Auto Shot не с чем сравнить";
  let autoStatus = "na";
  let autoDetails = "";
  if (simSt && simSt.casts && typeof simSt.casts["Auto Shot"] === "number" && totalDur) {
    const factAuto = +((fights.reduce((s, f) => s + ((f.castCnt && f.castCnt.auto) || 0), 0) / totalDur) * 60).toFixed(1);
    const simAutoPerMin = +(simSt.casts["Auto Shot"] / 3).toFixed(1);
    autoStatus = autoSug ? "warn" : "ok";
    autoSummary = `Auto Shot ${factAuto}/мин против ${simAutoPerMin}/мин у сима`;
    autoDetails = "Не клипай автоатаки кастами и держи Quick Shots; часть дефицита может быть из-за крит-рейта и баффов.";
  }
  add("rotation", {
    id: "auto",
    title: "Auto Shot и Quick Shots",
    status: autoStatus,
    summary: autoSummary,
    details: autoDetails,
    evidence: autoSug ? autoSug.evidence || [] : [],
  });

  if (isLone) {
    add("rotation", { id: "hawk", title: "Hawk", status: "na", summary: "Lone Wolf — Hawk не используется", details: "Билд Lone Wolf не призывает питомца и ястреба." });
  } else {
    const zeroHawk = fights.filter((f) => ((f.hawk && f.hawk.casts) || 0) === 0 && f.dur > 45);
    const hawkInactive = fights.reduce((s, f) => s + ((f.hawk && f.hawk.inactive) || 0), 0);
    const hawkUptimePct = totalDur ? Math.round(((totalDur - hawkInactive) / totalDur) * 100) : 0;
    const lowHawk = fights.filter((f) => f.dur > 45 && (((f.hawk && f.hawk.casts) || 0) === 0 || ((f.hawk && f.hawk.inactive) || 0) > f.dur * 0.3));
    const hawkStatus = zeroHawk.length || hawkUptimePct < 75 ? (zeroHawk.length && hawkUptimePct < 50 ? "bad" : "warn") : "ok";
    add("rotation", {
      id: "hawk",
      title: "Hawk и общий слот с Arcane",
      status: hawkStatus,
      summary: `Hawk не активен ${Math.round(hawkInactive)} с (аптайм ${hawkUptimePct}%)`,
      details: "Summon Hawk и Arcane Shot делят 6-секундное КД: связка Hawk → Hawk → Arcane идёт с шагом 6 с; длинные простои Hawk — потеря слота.",
      evidence: [`аптайм ${hawkUptimePct}%`, `не активен ${Math.round(hawkInactive)} с`, ...zeroHawk.slice(0, 2).map((f) => `${f.name}: 0 кастов`)],
      bosses: lowHawk.map((f) => ({ short: f.short, name: f.name, detail: `не активен ${Math.round((f.hawk && f.hawk.inactive) || 0)} с` })),
      actionTab: lowHawk[0] ? "timeline" : "rotation",
      actionBossId: lowHawk[0] ? lowHawk[0].id : null,
      actionLabel: lowHawk[0] ? "Таймлайн" : "Ротация",
    });
  }

  const hmBad = fights.filter((f) => f.hm && f.hm.pctAny < 90).sort((a, b) => a.hm.pctAny - b.hm.pctAny);
  const hmCheck = checkByKey.hm;
  add("rotation", {
    id: "hm",
    title: "Hunter's Mark на текущей цели",
    status: hmCheck ? hmCheck.status : hmBad.length ? "warn" : "ok",
    summary: hmBad.length ? `${fights.length - hmBad.length} из ${fights.length} боёв HM ≥90%; ниже: ${hmBad.map((f) => f.name).join(", ")}` : "HM держалась на текущей цели весь бой",
    details: hmCheck ? hmCheck.detail : "",
    bosses: hmBad.map((f) => ({ short: f.short, name: f.name, detail: `HM ${f.hm.pctAny}%` })),
    actionTab: hmBad[0] ? "timeline" : "bosses",
    actionBossId: hmBad[0] ? hmBad[0].id : null,
    actionLabel: hmBad[0] ? "Таймлайн" : "Боссы",
  });

  const abcCheck = checkByKey.abc;
  if (abcCheck) {
    add("rotation", {
      id: "abc",
      title: "Always be casting (GCD / CPM)",
      status: abcCheck.status,
      summary: `${abcCheck.actual} против ${abcCheck.target}`,
      details: abcCheck.detail,
      evidence: abcCheck.actual && abcCheck.target ? [`факт ${abcCheck.actual}`, `сим ${abcCheck.target}`] : [],
    });
  }

  const trackCasts = fights.reduce((s, f) => s + ((f.castCnt && f.castCnt.track) || 0), 0);
  const trackFights = fights.filter((f) => ((f.castCnt && f.castCnt.track) || 0) > 0);
  add("rotation", {
    id: "track",
    title: "Лишний Track",
    status: trackCasts ? "warn" : "ok",
    summary: trackCasts ? `Ты включал Track в бою ${trackCasts} ${pluralRu(trackCasts, "раз", "раза", "раз")} — это зря тратит время между выстрелами; включай Track до пула.` : "Track не использовался в бою",
    details: trackCasts ? "Track — способность выслеживания; в бою она не помогает и зря тратит время между выстрелами." : "",
    bosses: trackFights.map((f) => ({ short: f.short, name: f.name, detail: `${f.castCnt.track} каст.` })),
  });

  add("rotation", {
    id: "open",
    title: "Опенер и предкаст Sniper Shot",
    status: "na",
    kind: "info",
    summary: "Предкаст до пула WCL не показывает — не оценивается",
    details: "Окно событий WCL начинается с пула, поэтому Sniper Shot до пула не виден; оцениваются только действия после пула. Track в бою проверяется отдельной строкой.",
  });

  const cdNonMana = (data.cooldowns || []).filter((c) => !c.manaBased);
  if (!cdNonMana.length) {
    add("cooldowns", { id: "cd", title: "Кулдауны и бурсты", status: "na", summary: "Данных по кулдаунам нет" });
  } else {
    const cdExpected = cdNonMana.reduce((s, c) => s + (c.expected || 0), 0);
    const cdActual = cdNonMana.reduce((s, c) => s + (c.actual || 0), 0);
    const cdPct = cdExpected ? Math.round((cdActual / cdExpected) * 100) : null;
    const cdMissed = cdNonMana.filter((c) => c.missed && c.missed.length);
    const byFight = new Map();
    for (const c of cdMissed) {
      for (const m of c.missed) {
        const name = String(m).replace(/\s+\d+\/\d+$/, "");
        const f = fights.find((x) => x.name === name);
        if (!f) continue;
        const cur = byFight.get(f.id) || { short: f.short, name: f.name, id: f.id, details: [] };
        cur.details.push(`${c.name}: ${m.replace(name, "").trim() || "пропуск"}`);
        byFight.set(f.id, cur);
      }
    }
    const cdBosses = [...byFight.values()];
    add("cooldowns", {
      id: "cd",
      title: "Кулдауны и бурсты",
      status: cdPct == null ? "na" : cdPct >= 95 && !cdBosses.length ? "ok" : cdPct >= 83 ? "warn" : "bad",
      summary: `${cdActual} из ${cdExpected} (${cdPct}%)${cdBosses.length ? ` — пропуски на ${cdBosses.length} ${pluralRu(cdBosses.length, "бою", "боях", "боях")}` : " — пропусков нет"}`,
      details: cdNonMana.map((c) => `${c.name}: ${c.actual}/${c.expected}${c.missed && c.missed.length ? ` (пропуски: ${c.missed.join(", ")})` : ""}`).join("; "),
      evidence: cdNonMana.map((c) => `${c.name} ${c.actual}/${c.expected}`),
      bosses: cdBosses.map((b) => ({ short: b.short, name: b.name, detail: b.details.join(", ") })),
      actionTab: cdBosses[0] ? "timeline" : "rotation",
      actionBossId: cdBosses[0] ? cdBosses[0].id : null,
      actionLabel: cdBosses[0] ? "Таймлайн" : "Ротация",
    });
  }

  if (!prep) {
    add("prep", { id: "prep-pull", title: "Баффы на пуле", status: "na", summary: "Данных подготовки нет" });
    add("prep", { id: "prep-unused", title: "Не нажатая химия", status: "na", summary: "Данных подготовки нет" });
  } else {
    const missingBosses = (prep.fights || [])
      .filter((f) => f.missing && f.missing.length)
      .map((f) => ({ short: f.short, name: f.name, id: f.id, detail: f.missing.map((m) => `не было: ${m.label}`).join(", ") }));
    add("prep", {
      id: "prep-pull",
      title: "Баффы на пуле",
      status: missingBosses.length ? "warn" : "ok",
      summary: missingBosses.length ? `Не хватало баффов на ${missingBosses.length} ${pluralRu(missingBosses.length, "бою", "боях", "боях")}` : "Все нужные баффы были на пуле",
      details: missingBosses.length ? "Проверено по combatantinfo: фляга, эликсиры, еда и Juju Might; смерть не считается ошибкой подготовки." : "Фляга, эликсиры, еда и Juju Might были на пуле.",
      bosses: missingBosses.map(({ id, ...b }) => b),
      actionTab: "prep",
      actionLabel: "Подготовка",
    });
    const enchMissing = (prep.enchants && prep.enchants.missing) || [];
    const weaponBuffs = prep.weaponBuffs || [];
    const gearIssues = [];
    if (enchMissing.length) gearIssues.push(`нет энчантов: ${enchMissing.join(", ")}`);
    if (!weaponBuffs.length) gearIssues.push("нет временного баффа на оружии");
    add("prep", {
      id: "prep-gear",
      title: "Энчанты и оружие",
      status: gearIssues.length ? "warn" : "ok",
      summary: gearIssues.length ? gearIssues.join("; ") : `Энчанты на месте; оружие: ${weaponBuffs.map((b) => b.name).join(", ")}`,
      details: gearIssues.length ? "Проверь обязательные энчанты и временный бафф на оружии в разделе подготовки." : "Все обязательные энчанты на месте, временный бафф на оружии активен.",
      evidence: [
        ...enchMissing.map((x) => `нет энчанта: ${x}`),
        ...weaponBuffs.map((b) => `оружие: ${b.name}`),
      ],
      actionTab: "prep",
      actionLabel: "Подготовка",
    });
    const unusedBosses = (prep.fights || [])
      .map((f) => {
        const issues = (f.unused || []).filter((u) => !/^не было:/.test(u));
        return issues.length ? { short: f.short, name: f.name, detail: issues.join("; ") } : null;
      })
      .filter(Boolean);
    const spendTotal = prep.summary ? prep.summary.spendTotal : null;
    add("prep", {
      id: "prep-unused",
      title: "Не нажатая химия",
      status: unusedBosses.length ? "warn" : "ok",
      summary: unusedBosses.length ? `Есть замечания на ${unusedBosses.length} ${pluralRu(unusedBosses.length, "бою", "боях", "боях")}` : "Зелья нажаты; руна не требуется, если мана не кончалась",
      details: `Руна считается обязательной только в боях, где мана кончилась и охотник бил в мили; снятые смертью баффы не считаются ошибкой.${spendTotal != null ? ` Потрачено за рейд: ${spendTotal} предметов.` : ""}`,
      bosses: unusedBosses,
      actionTab: "prep",
      actionLabel: "Подготовка",
    });
  }

  const deathRows = [];
  for (const fd of fightData || []) {
    const fight = fd.fight;
    const f = fights.find((x) => x.id === fight.id);
    if (!f) continue;
    const events = fd.events || [];
    for (const d of events.filter((e) => e.type === "death" && e.targetID === player.id && !e.feign)) {
      const t = (d.timestamp - fight.startTime) / 1000;
      const recent = events.filter((e) => e.type === "damage" && e.targetID === player.id && e.timestamp <= d.timestamp && e.timestamp >= d.timestamp - 10000);
      const byAb = new Map();
      for (const e of recent) {
        const nm = abilities[e.abilityGameID] || "Unknown";
        byAb.set(nm, (byAb.get(nm) || 0) + (Number(e.amount) || 0));
      }
      const top = [...byAb.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
      let killer = abilities[d.killingAbilityGameID] || "";
      if (!killer && recent.length) killer = abilities[recent[recent.length - 1].abilityGameID] || "";
      deathRows.push({ id: f.id, short: f.short, name: f.name, time: t, killer, top });
    }
  }
  add("external", {
    id: "deaths",
    title: "Смерти",
    kind: "external",
    status: deathRows.length ? "external" : "ok",
    summary: deathRows.length ? `${deathRows.length} ${pluralRu(deathRows.length, "смерть", "смерти", "смертей")} на ${new Set(deathRows.map((d) => d.short)).size} ${pluralRu(new Set(deathRows.map((d) => d.short)).size, "бою", "боях", "боях")}` : "Смертей нет",
    details: deathRows.length
      ? deathRows.map((d) => `${d.name} — ${d.time.toFixed(1)} с, добивает ${d.killer || "?"}${d.top.length ? `; урон за 10 с: ${d.top.map(([n, v]) => `${n} ${Math.round(v)}`).join(", ")}` : ""}`).join("; ")
      : "",
    evidence: deathRows.slice(0, 3).map((d) => `${d.name} ${d.time.toFixed(1)} с`),
    bosses: deathRows.map((d) => ({ short: d.short, name: d.name, detail: `${d.time.toFixed(1)} с — ${d.killer || "?"}` })),
    actionTab: deathRows[0] ? "timeline" : "bosses",
    actionBossId: deathRows[0] ? deathRows[0].id : null,
    actionLabel: deathRows[0] ? "Таймлайн" : "Боссы",
  });

  const feignFights = fights.filter((f) => f.feigns && f.feigns.length);
  add("external", {
    id: "feign",
    title: "Feign Death",
    kind: "info",
    status: feignFights.length ? "info" : "ok",
    summary: feignFights.length ? `Feign Death: ${feignFights.length} ${pluralRu(feignFights.length, "бой", "боя", "боёв")}` : "Feign Death не использовался",
    details: feignFights.map((f) => `${f.name}: ${f.feigns.join(", ")} с`).join("; "),
    bosses: feignFights.map((f) => ({ short: f.short, name: f.name, detail: `${f.feigns.join(", ")} с` })),
  });

  if (prep) {
    const rbIssues = (prep.raidBuffs || []).filter((b) => b.providerInRaid && b.missingFights > 0 && !b.optional);
    const rbOptional = (prep.raidBuffs || []).filter((b) => b.providerInRaid && b.missingFights > 0 && b.optional);
    add("external", {
      id: "raidbuffs",
      title: "Рейд-баффы на охотнике",
      kind: "external",
      status: rbIssues.length ? "external" : "ok",
      summary: rbIssues.length
        ? rbIssues.map((b) => `${b.label}: нет на ${b.missingFights} ${pluralRu(b.missingFights, "бою", "боях", "боях")}${b.missingFull && b.missingFull.length ? ` — ${b.missingFull.join(", ")}` : ""}`).join("; ")
        : "Все ключевые рейд-баффы были на пуле",
      details: rbOptional.length ? `Необязательные: ${rbOptional.map((b) => `${b.label} (${b.missingFull && b.missingFull.length ? b.missingFull.join(", ") : `${b.missingFights} б.`})`).join("; ")}.` : "Проверены Fortitude, Wild, Intellect, Shadow Protection, Kings, Wisdom, Spirit.",
      bosses: rbIssues.flatMap((b) => (b.missingFull || []).map((name, i) => ({ short: (b.missingNames && b.missingNames[i]) || name, name, detail: b.label }))),
      actionTab: "prep",
      actionLabel: "Подготовка",
    });
  }

  const wisLow = fights.filter((f) => f.wisdom && (f.wisdom.pctAny < 90 || f.wisdom.procs === 0)).sort((a, b) => a.wisdom.pctAny - b.wisdom.pctAny);
  add("external", {
    id: "wisdom",
    title: "Seal of Wisdom на цели",
    kind: "external",
    status: wisLow.length ? "external" : "ok",
    summary: wisLow.length ? `${wisLow.length} из ${fights.length} ${pluralRu(wisLow.length, "боя", "боёв", "боёв")} ниже 90% / без проков` : "Wisdom был на цели ≥90% во всех боях",
    details: wisLow.length ? wisLow.map((f) => `${f.name}: ${f.wisdom.pctAny}% (${f.wisdom.procs} проков, ${f.wisdom.mana} маны)`).join("; ") + ". Это рейд-координация: попроси паладина держать Wisdom на текущей цели." : "",
    bosses: wisLow.map((f) => ({ short: f.short, name: f.name, detail: `${f.wisdom.pctAny}% · ${f.wisdom.procs} проков` })),
    actionTab: wisLow[0] ? "timeline" : "rotation",
    actionBossId: wisLow[0] ? wisLow[0].id : null,
    actionLabel: wisLow[0] ? "Таймлайн" : "Ротация",
  });

  const categories = [
    { key: "rotation", title: "Ротация и касты", sub: "что зависит от охотника" },
    { key: "cooldowns", title: "Кулдауны и бурсты", sub: "Rapid Fire, Blood Fury, Blackhand, Frenzy" },
    { key: "prep", title: "Подготовка и химия", sub: "баффы на пуле, зелья, руны, еда" },
    { key: "external", title: "Смерти, рейд и внешние факторы", sub: "не ошибка ротации, но влияет на результат" },
  ].map((c) => ({
    ...c,
    items: items.filter((x) => x.category === c.key).sort((a, b) => (STATUS_RANK[a.status] ?? 9) - (STATUS_RANK[b.status] ?? 9)),
  }));

  const playerItems = items.filter((x) => x.kind === "player");
  const externalItems = items.filter((x) => x.kind === "external");
  const summary = {
    playerErrors: playerItems.filter((x) => x.status === "bad" || x.status === "warn").length,
    playerBad: playerItems.filter((x) => x.status === "bad").length,
    playerWarn: playerItems.filter((x) => x.status === "warn").length,
    external: externalItems.filter((x) => x.status === "external").length,
    passed: items.filter((x) => x.status === "ok").length,
    na: items.filter((x) => x.status === "na").length,
  };

  return { available: true, summary, categories };
}

module.exports = { buildAudit };
