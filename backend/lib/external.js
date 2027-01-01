const { pluralRu, fmtClock } = require("./dur");

function buildExternal({ data, meta, fightData, player }) {
  const abilities = {};
  for (const a of (meta && meta.masterData && meta.masterData.abilities) || []) abilities[a.gameID] = a.name;
  const fights = data.fights || [];
  const prep = data.prep || null;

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
  const deaths = {
    status: deathRows.length ? "external" : "ok",
    bosses: deathRows.map((d) => ({ short: d.short, name: d.name, detail: `${fmtClock(d.time)} — ${d.killer || "?"}` })),
  };

  let raidbuffs = null;
  if (prep) {
    const rbIssues = (prep.raidBuffs || []).filter((b) => b.providerInRaid && b.missingFights > 0 && !b.optional);
    raidbuffs = {
      status: rbIssues.length ? "external" : "ok",
      summary: rbIssues.length
        ? rbIssues.map((b) => `${b.label}: нет на ${b.missingFights} ${pluralRu(b.missingFights, "бою", "боях", "боях")}${b.missingFull && b.missingFull.length ? ` — ${b.missingFull.join(", ")}` : ""}`).join("; ")
        : "Все ключевые рейд-баффы были на пуле",
      bosses: rbIssues.flatMap((b) => (b.missingFull || []).map((name, i) => ({ short: (b.missingNames && b.missingNames[i]) || name, name, detail: b.label }))),
    };
  }

  const wisLow = fights.filter((f) => f.wisdom && (f.wisdom.pctAny < 90 || f.wisdom.procs === 0)).sort((a, b) => a.wisdom.pctAny - b.wisdom.pctAny);
  const wisdom = {
    status: wisLow.length ? "external" : "ok",
    bosses: wisLow.map((f) => ({ short: f.short, name: f.name, detail: `${f.wisdom.pctAny}% · ${f.wisdom.procs} проков` })),
  };

  return { deaths, raidbuffs, wisdom };
}

module.exports = { buildExternal };
