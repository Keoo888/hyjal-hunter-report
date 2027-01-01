const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "hyjal-report-test-"));
process.env.REPORT_DATA_DIR = tmpDir;
process.env.WOWSIMCLI = path.join(tmpDir, "missing-wowsimcli");

const wcl = require("../lib/wcl");
const { mapLimit } = require("../lib/async");
const { analyzeReport } = require("../lib/analyze");
const { buildKey, pointsOf, extractCombatant } = require("../lib/build");
const top = require("../lib/top");
const sim = require("../lib/sim");
const prep = require("../lib/prep");
const { buildTemplateData } = require("../lib/template-data");
const server = require("../server");
const { renderIndexHtml, PINNED_EXAMPLE_SLUG } = require("../generate");

after(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test("WCL input parsing and validation", () => {
  assert.deepEqual(wcl.parseReportInput("J7ZAMWnXVdNzQCPq"), {
    code: "J7ZAMWnXVdNzQCPq",
    sourceId: null,
    fightId: null,
    url: "https://www.warcraftlogs.com/reports/J7ZAMWnXVdNzQCPq",
  });
  const parsed = wcl.parseReportInput(
    "https://www.warcraftlogs.com/reports/J7ZAMWnXVdNzQCPq?source=20&fight=8#source=21&fight=9"
  );
  assert.equal(parsed.code, "J7ZAMWnXVdNzQCPq");
  assert.equal(parsed.sourceId, 20);
  assert.equal(parsed.fightId, 8);
  assert.throws(() => wcl.parseReportInput("https://example.com/nope"), /не ссылка/i);
  assert.throws(() => wcl.safeCode("../etc/passwd"), /Некорректный код/);
});

test("WCL meta helpers filter Hyjal fights and resolve hunters", () => {
  const meta = {
    code: "ABC123",
    fights: [
      { id: 1, encounterID: 3337, kill: true, friendlyPlayers: [10] },
      { id: 2, encounterID: 3338, kill: false, friendlyPlayers: [10] },
      { id: 3, encounterID: 9999, kill: true, friendlyPlayers: [10] },
      { id: 4, encounterID: 3339, kill: true, friendlyPlayers: [11] },
    ],
    masterData: {
      actors: [
        { id: 10, type: "Player", subType: "Hunter", name: "Egor", server: "PvP-EU" },
        { id: 11, type: "Player", subType: "Hunter", name: "Heiwit", server: "PvP-EU" },
        { id: 12, type: "Player", subType: "Mage", name: "Mage" },
      ],
    },
  };
  const { kills, wipes } = wcl.listHyjalFights(meta, 10);
  assert.deepEqual(kills.map((f) => f.id), [1]);
  assert.deepEqual(wipes.map((f) => f.id), [2]);
  assert.equal(wcl.resolvePlayer(meta, { sourceId: 11 }).player.name, "Heiwit");
  assert.equal(wcl.resolvePlayer(meta, { player: "egor" }).player.name, "Egor");
  assert.equal(wcl.resolvePlayer(meta, {}).player, null);
  assert.throws(() => wcl.resolvePlayer(meta, { player: "Nobody" }), /не найден/);
});

test("analyzeReport counts Track in combat and keeps opener as n/a", () => {
  const fight = { id: 1, name: "Test Boss", kill: true, encounterID: 3337, startTime: 0, endTime: 60000, friendlyPlayers: [1] };
  const meta = {
    code: "TEST123",
    title: "Test",
    startTime: 0,
    fights: [fight],
    masterData: {
      abilities: [
        { gameID: 75, name: "Auto Shot" },
        { gameID: 20904, name: "Aimed Shot" },
        { gameID: 2643, name: "Multi-Shot" },
        { gameID: 13555, name: "Serpent Sting" },
        { gameID: 14325, name: "Hunter's Mark" },
        { gameID: 3045, name: "Rapid Fire" },
        { gameID: 19878, name: "Track Beasts" },
      ],
      actors: [
        { id: 1, type: "Player", subType: "Hunter", name: "Tester" },
        { id: 2, type: "NPC", name: "Boss" },
      ],
    },
  };
  const events = [
    {
      type: "combatantinfo",
      sourceID: 1,
      specID: 254,
      auras: [{ name: "Focused Fire", source: 1 }],
      gear: [
        { slot: 0, id: 1, itemLevel: 60 },
        { slot: 1, id: 2, itemLevel: 60 },
      ],
    },
    ...[1000, 3000, 5000, 7000, 30000].map((timestamp) => ({
      type: "damage",
      sourceID: 1,
      targetID: 2,
      abilityGameID: 75,
      amount: 1000,
      timestamp,
    })),
    { type: "cast", sourceID: 1, abilityGameID: 75, timestamp: 1000 },
    { type: "cast", sourceID: 1, abilityGameID: 20904, timestamp: 2000 },
    { type: "cast", sourceID: 1, abilityGameID: 2643, timestamp: 3000 },
    { type: "cast", sourceID: 1, abilityGameID: 19878, timestamp: 4000 },
    { type: "cast", sourceID: 1, abilityGameID: 13555, timestamp: 5000 },
    { type: "cast", sourceID: 1, abilityGameID: 14325, timestamp: 6000 },
    { type: "cast", sourceID: 1, abilityGameID: 3045, timestamp: 7000 },
    { type: "applydebuff", abilityGameID: 14325, sourceID: 1, targetID: 2, timestamp: 6000 },
    { type: "removedebuff", abilityGameID: 14325, sourceID: 1, targetID: 2, timestamp: 55000 },
    { type: "applydebuff", abilityGameID: 13555, sourceID: 1, targetID: 2, timestamp: 5000 },
    { type: "removedebuff", abilityGameID: 13555, sourceID: 1, targetID: 2, timestamp: 20000 },
  ];
  const out = analyzeReport({ meta, fightData: [{ fight, events }], player: { id: 1, name: "Tester" } });
  assert.equal(out.meta.player, "Tester");
  assert.equal(out.meta.kills, 1);
  assert.equal(out.fights[0].build, "Focused Fire");
  assert.equal(out.fights[0].ilvl, 60);
  assert.equal(out.fights[0].castCnt.track, 1);
  assert.equal(out.fights[0].castCnt.rf, 1);
  const trackSug = out.suggestions.find((s) => s.key === "opener");
  assert.equal(trackSug.title, "Лишний Track");
  assert.equal(out.checklist.find((c) => c.key === "open").status, "na");
  const rf = out.cooldowns.find((c) => c.k === "rf");
  assert.equal(rf.expected, 1);
  assert.equal(rf.actual, 1);
});

test("cooldowns are capped per fight, not across the report", () => {
  const meta = {
    code: "TEST124",
    title: "Test",
    startTime: 0,
    fights: [
      { id: 1, name: "Fight A", kill: true, encounterID: 3337, startTime: 0, endTime: 60000, friendlyPlayers: [1] },
      { id: 2, name: "Fight B", kill: true, encounterID: 3338, startTime: 70000, endTime: 130000, friendlyPlayers: [1] },
    ],
    masterData: {
      abilities: [{ gameID: 3045, name: "Rapid Fire" }],
      actors: [
        { id: 1, type: "Player", subType: "Hunter", name: "Tester" },
        { id: 2, type: "NPC", name: "Boss" },
      ],
    },
  };
  const makeFd = (id, startTime, casts) => ({
    fight: meta.fights.find((f) => f.id === id),
    events: [
      { type: "damage", sourceID: 1, targetID: 2, abilityGameID: 75, amount: 1000, timestamp: startTime + 1000 },
      ...casts.map((offset) => ({ type: "cast", sourceID: 1, abilityGameID: 3045, timestamp: startTime + offset })),
    ],
  });
  const out = analyzeReport({
    meta,
    fightData: [makeFd(1, 0, [1000, 3000]), makeFd(2, 70000, [])],
    player: { id: 1, name: "Tester" },
  });
  const rf = out.cooldowns.find((c) => c.k === "rf");
  assert.equal(rf.expected, 2);
  assert.equal(rf.actual, 1);
  assert.equal(out.summary.cdActual, 1);
  assert.ok(out.summary.cdExpected >= 2);
});

test("build helpers detect specs and combatant info", () => {
  assert.equal(buildKey(["Lone Wolf"]), "lone");
  assert.equal(buildKey(["Focused Fire"]), "focused");
  assert.equal(buildKey(["Lone Wolf", "Focused Fire"]), "hybrid");
  assert.equal(buildKey([]), "other");
  assert.deepEqual(
    pointsOf([
      { nodeID: 110000, rank: 2 },
      { nodeID: 105000, rank: 3 },
      { nodeID: 100000, rank: 1 },
    ]),
    { bm: 1, mm: 3, sv: 2 }
  );
  const combatant = extractCombatant(
    [
      {
        type: "combatantinfo",
        sourceID: 7,
        auras: [{ name: "Focused Fire", source: 7 }],
        gear: [{ slot: 0, id: 10, itemLevel: 70, setID: 2101 }],
        talentTree: [{ nodeID: 1, rank: 1 }],
      },
    ],
    7
  );
  assert.deepEqual(combatant.selfAuras, ["Focused Fire"]);
  assert.equal(combatant.gear[0].setID, 2101);
});

test("Top WCL fight analysis counts player and pet damage", () => {
  assert.equal(top.castCat("Track Beasts"), "track");
  assert.equal(top.castCat("Multi-Shot"), "multi");
  assert.equal(top.castCat("Unknown"), null);
  const masterData = {
    abilities: [
      { gameID: 75, name: "Auto Shot" },
      { gameID: 2643, name: "Multi-Shot" },
    ],
    actors: [
      { id: 1, type: "Player", name: "TopGuy" },
      { id: 2, type: "Pet", name: "Cat", petOwner: 1 },
    ],
  };
  const fight = { id: 5, startTime: 0, endTime: 60000 };
  const events = [
    { type: "combatantinfo", sourceID: 1, specID: 254, auras: [], gear: [] },
    { type: "damage", sourceID: 1, targetID: 9, abilityGameID: 75, amount: 1000, timestamp: 1000 },
    { type: "damage", sourceID: 2, targetID: 9, abilityGameID: 75, amount: 500, timestamp: 1000 },
    { type: "cast", sourceID: 1, abilityGameID: 75, timestamp: 1000 },
    { type: "cast", sourceID: 1, abilityGameID: 2643, timestamp: 2000 },
  ];
  const stats = top.analyzeTopFight(events, masterData, fight, "TopGuy");
  assert.equal(stats.dps, 25);
  assert.equal(stats.playerDps, 16.7);
  assert.equal(stats.petDps, 8.3);
  assert.equal(stats.cpm.auto, 1);
  assert.equal(stats.cpm.multi, 1);
  assert.deepEqual(stats.pets, ["Cat"]);
});

test("simulation helpers generate variants and summarize output", () => {
  const block = sim.gearBlock([
    { slot: 0, id: 123, enchantId: 2543 },
    { slot: 8, id: 226885, enchantId: 7656 },
  ]);
  assert.match(block, /head/);
  assert.match(block, /kindred_bands/);
  assert.deepEqual(
    sim.dedupeAplTimeline([
      { label: "Cast Spell(Aimed Shot)", timeMs: 1000 },
      { label: "Cast Spell(Aimed Shot)", timeMs: 1500 },
      { label: "Cast Spell(Aimed Shot)", timeMs: 3000 },
    ]),
    [
      { t: 1, k: "aimed" },
      { t: 3, k: "aimed" },
    ]
  );
  const raw = {
    iterationsDone: 100,
    raidMetrics: {
      dps: { avg: 1234.5, stdev: 12.3 },
      parties: [
        {
          players: [
            {
              pets: [{ dps: { avg: 100 } }],
              actions: [
                { id: { spellId: 75 }, targets: [{ casts: 100 }] },
                { id: { spellId: 20904 }, targets: [{ casts: 50 }] },
                { id: { itemId: 13965 }, targets: [{ casts: 10 }] },
              ],
            },
          ],
        },
      ],
    },
  };
  const summary = sim.extractSimSummary(raw);
  assert.equal(summary.dps, 1234.5);
  assert.equal(summary.petDps, 100);
  assert.equal(summary.casts["Auto Shot"], 1);
  assert.equal(summary.casts["Aimed Shot"], 0.5);
  assert.equal(summary.nonAutoCasts, 0.6);
  const template = path.join(__dirname, "..", "templates", "sim", "v_hyjal_gear.siml");
  const siml = sim.makeSiml({
    template,
    gear: [{ slot: 0, id: 280898 }],
    buildKey: "lone",
    targets: 2,
    variant: "2t_no_multidot",
    iterations: 100,
  });
  assert.match(siml, /talents "5-0053552511523051-3"/);
  assert.match(siml, /max_dots=1/);
  assert.match(siml, /Raid Target 2/);
  assert.match(siml, /iterations 100/);
  const ffSiml = sim.makeSiml({
    template,
    gear: [{ slot: 0, id: 280898 }],
    buildKey: "lone",
    variant: "ff",
    iterations: 100,
  });
  assert.match(ffSiml, /talents "50212005001-0053052001523051-3"/);
  assert.doesNotMatch(ffSiml, /talents "5-0053552511523051-3"/);
});

test("prep helpers recognize consumables and buff rules", () => {
  assert.equal(prep.itemForAura("Flask of the Titans").key, "titans");
  assert.equal(prep.itemForAura("Blessing of Might"), null);
  assert.equal(prep.itemForAura("Well Fed", 1248420).name, "Well Fed (Agility)");
  assert.equal(prep.useKind("Dark Rune"), "rune");
  assert.equal(prep.useKind("Major Mana Potion"), "potion");
  assert.equal(prep.useKind("Explosive Trap"), null);
  assert.ok(prep.SIM_IGNORED_BUFFS.some((b) => b.key === "might"));
});

test("report HTML escapes WCL fight names in deaths note", () => {
  const fight = { id: 1, name: '<img src=x onerror=alert(1)>', kill: true, encounterID: 3337, startTime: 0, endTime: 60000, friendlyPlayers: [1] };
  const meta = {
    code: "TESTXSS",
    title: "Test",
    startTime: 0,
    fights: [fight],
    masterData: {
      abilities: [{ gameID: 75, name: "Auto Shot" }],
      actors: [
        { id: 1, type: "Player", subType: "Hunter", name: "Tester" },
        { id: 2, type: "NPC", name: "Boss" },
      ],
    },
  };
  const out = analyzeReport({
    meta,
    fightData: [{ fight, events: [{ type: "death", targetID: 1, timestamp: 5000 }] }],
    player: { id: 1, name: "Tester" },
  });
  const tpl = buildTemplateData(out);
  assert.doesNotMatch(tpl.extraNotes.deathsNote, /<img/i);
  assert.match(tpl.extraNotes.deathsNote, /&lt;img/);
});

test("cache keys reject invalid report and fight ids", async () => {
  await assert.rejects(top.fetchTopFight("../bad", 1, "TopGuy"), /Некорректный код/);
  await assert.rejects(top.fetchPlayerDetails("ABC123", "../bad", "TopGuy"), /Некорректный id боя/);
  await assert.rejects(wcl.fetchFightEvents("ABC123", { id: "../bad" }), /Некорректный id боя/);
  assert.match(sim.gearBlock([{ slot: 0, id: 123, enchantId: "1\nitem_swap: evil" }]), /"id":123\}/);
});

test("sim child processes do not inherit secrets", () => {
  const prev = process.env.WCL_TOKEN;
  process.env.WCL_TOKEN = "test-secret-value";
  try {
    const env = sim.childEnv();
    assert.equal(env.WCL_TOKEN, undefined);
    assert.ok(env.PATH || env.Path);
  } finally {
    if (prev === undefined) delete process.env.WCL_TOKEN;
    else process.env.WCL_TOKEN = prev;
  }
});

test("local server enforces host, origin, JSON and rate-limit guards", () => {
  assert.equal(server.isLoopbackHost("127.0.0.1"), true);
  assert.equal(server.isLoopbackHost("localhost"), true);
  assert.equal(server.isLoopbackHost("example.com"), false);
  assert.equal(server.isAllowedHost({ headers: { host: "127.0.0.1:8787" } }), true);
  assert.equal(server.isAllowedHost({ headers: { host: "localhost:8787" } }), true);
  assert.equal(server.isAllowedHost({ headers: { host: "evil.example:8787" } }), false);
  assert.equal(server.isAllowedOrigin({ headers: { host: "127.0.0.1:8787", origin: "http://127.0.0.1:8787" } }), true);
  assert.equal(server.isAllowedOrigin({ headers: { host: "127.0.0.1:8787", origin: "http://evil.example" } }), false);
  assert.equal(server.isAllowedOrigin({ headers: { host: "127.0.0.1:8787", origin: "null" } }), false);
  assert.equal(server.isJsonContentType({ headers: { "content-type": "application/json; charset=utf-8" } }), true);
  assert.equal(server.isJsonContentType({ headers: { "content-type": "text/plain" } }), false);
  const key = "test-rate-limit-" + Date.now();
  let last;
  for (let i = 0; i < 21; i++) last = server.checkRateLimit(key);
  assert.equal(last.allowed, false);
  assert.ok(last.retryAfter >= 1);
});

test("reports index pins the example report", () => {
  const base = { report: "ABC123", kills: 13, dur: 100, dps: 900, build: "Focused Fire", ilvl: 62, generatedAt: "2027-01-01T00:00:00.000Z" };
  const html = renderIndexHtml([
    { ...base, slug: "other-report", player: "Other Hunter" },
    { ...base, slug: PINNED_EXAMPLE_SLUG, player: "Egor Mashina" },
  ]);
  assert.match(html, /pinned-badge">Пример отчёта/);
  assert.match(html, /pinned-sub">Egor Mashina · Hyjal Summit/);
  assert.equal((html.match(new RegExp('href="\./' + PINNED_EXAMPLE_SLUG + '/"', "g")) || []).length, 1);
  assert.match(html, /Other Hunter/);
  assert.doesNotMatch(html, /Основной статический/);
});

test("mapLimit preserves order and respects concurrency", async () => {
  let active = 0;
  let maxActive = 0;
  const out = await mapLimit([1, 2, 3, 4, 5], 2, async (x) => {
    active++;
    maxActive = Math.max(maxActive, active);
    await new Promise((resolve) => setTimeout(resolve, 10));
    active--;
    return x * 2;
  });
  assert.deepEqual(out, [2, 4, 6, 8, 10]);
  assert.equal(maxActive, 2);
  assert.deepEqual(await mapLimit([], 3, async () => 1), []);
});
