const ELIXIR_GROUPS = {
  str: "Strength",
  agi: "Agility",
  crit: "Crit",
  ap: "Attack power",
  sp: "Spell power",
  heal: "Healing",
  int: "Intellect",
  health: "Max health",
  armor: "Armor",
  mregen: "Mana regen",
  hregen: "Health regen",
  shadow: "Shadow damage",
  fire: "Fire damage",
  frost: "Frost damage",
  nature: "Nature damage",
  holy: "Holy damage",
  spirit: "Spirit",
  sta: "Stamina",
};

const I = (key, name, column, re, groups, strength) => ({ key, name, column, re, groups, strength });

const ITEMS = [
  I("titans", "Flask of the Titans", "flask", /^flask of the titans$/i),
  I("supreme", "Flask of Supreme Power", "flask", /^(flask of )?supreme power$/i),
  I("wisdom", "Flask of Distilled Wisdom", "flask", /^(flask of )?distilled wisdom$/i),
  I("chromatic", "Flask of Chromatic Resistance", "flask", /^(flask of )?chromatic resistance$/i),
  I("petrify", "Flask of Petrification", "flask", /^(flask of )?petrification$/i),
  I("nat-acc", "Flask of Natural Accuracy", "flask", /natural accuracy/i),
  I("nat-agg", "Flask of Natural Aggression", "flask", /natural aggression/i),
  I("nat-pre", "Flask of Natural Precision", "flask", /natural precision/i),
  I("nat-swi", "Flask of Natural Swiftness", "flask", /natural swiftness/i),
  I("juju-power", "Juju Power", "elixir", /^juju power$/i, ["str"], { str: 30 }),
  I("minor-str", "Elixir of Strength", "elixir", /^lesser strength$|^elixir of strength$/i, ["str"], { str: 10 }),
  I("brute", "Elixir of Brute Force", "elixir", /^elixir of brute force$/i, ["str", "sta"], { str: 18, sta: 18 }),
  I("ferocity", "Elixir of Ferocity", "elixir", /^elixir of ferocity$/i, ["str", "agi"], { str: 18, agi: 18 }),
  I("giants", "Elixir of Greater Strength", "elixir", /^(greater strength|elixir of giants)$/i, ["str"], { str: 25 }),
  I("grizzly", "Elixir of the Grizzly", "elixir", /grizzly/i, ["str", "crit"], { str: 25, crit: 2 }),
  I("mongoose", "Elixir of the Mongoose", "elixir", /^elixir of the mongoose$/i, ["agi", "crit"], { agi: 25, crit: 2 }),
  I("greater-agi", "Elixir of Greater Agility", "elixir", /^greater agility$|^elixir of greater agility$/i, ["agi"], { agi: 25 }),
  I("agility", "Elixir of Agility", "elixir", /^elixir of agility$/i, ["agi"], { agi: 15 }),
  I("cunning", "Elixir of Cunning", "elixir", /^elixir of cunning$/i, ["agi", "int"], { agi: 25, int: 25 }),
  I("juju-might", "Juju Might", "elixir", /^juju might$/i, ["ap"], { ap: 40 }),
  I("firewater", "Winterfall Firewater", "elixir", /^winterfall firewater$/i, ["ap"], { ap: 35 }),
  I("distilled-fw", "Distilled Firewater", "elixir", /^distilled firewater$/i, ["ap"], { ap: 35 }),
  I("arcane", "Greater Arcane Elixir", "elixir", /arcane elixir$/i, ["sp"], { sp: 35 }),
  I("cleric", "Greater Cleric's Elixir", "elixir", /cleric's elixir/i, ["heal"], { heal: 40 }),
  I("owl", "Elixir of the Owl", "elixir", /^elixir of the owl$/i, ["crit", "int"], { crit: 2, int: 25 }),
  I("sages", "Elixir of Sages", "elixir", /^elixir of sages$/i, ["crit", "spirit"], { crit: 2, spirit: 25 }),
  I("the-sages", "Elixir of the Sages", "elixir", /^elixir of the sages$/i, ["int", "spirit"], { int: 18, spirit: 18 }),
  I("whale", "Elixir of the Whale", "elixir", /^elixir of the whale$/i, ["crit", "spirit"], { crit: 2, spirit: 25 }),
  I("intellect", "Elixir of Greater Intellect", "elixir", /^(lesser|greater) intellect$|^elixir of ((lesser|greater) )?intellect$/i, ["int"], { int: 25 }),
  I("phalanx", "Elixir of the Phalanx", "elixir", /phalanx/i, ["health", "armor"], { health: 400, armor: 500 }),
  I("greater-fort", "Elixir of Greater Fortitude", "elixir", /^elixir of greater fortitude$/i, ["health"], { health: 200 }),
  I("fortitude", "Elixir of Fortitude", "elixir", /^health ii$|^elixir of fortitude$/i, ["health"], { health: 120 }),
  I("defense", "Elixir of Greater Defense", "elixir", /^greater armor$|^elixir of (superior|greater) defense$/i, ["armor"], { armor: 450 }),
  I("weak-defense", "Elixir of Defense", "elixir", /^elixir of (minor )?defense$/i, ["armor"], { armor: 250 }),
  I("weak-health", "Elixir of Minor Fortitude", "elixir", /^elixir of minor fortitude$/i, ["health"], { health: 27 }),
  I("spirit", "Elixir of Greater Spirit", "elixir", /^elixir of ((minor|lesser|greater) )?spirit$/i, ["spirit"], { spirit: 25 }),
  I("mageblood", "Greater Mageblood Elixir", "elixir", /mageblood|^mana regeneration$/i, ["mregen"], { mregen: 12 }),
  I("trolls", "Major Troll's Blood Elixir", "elixir", /troll's blood/i, ["hregen"], { hregen: 12 }),
  I("wicked", "Elixir of Wicked Regeneration", "elixir", /wicked regeneration/i, ["mregen", "hregen"], { mregen: 10, hregen: 9 }),
  I("shadow-power", "Elixir of Shadow Power", "elixir", /^shadow power$/i, ["shadow"], { shadow: 40 }),
  I("fire-power", "Elixir of Fire Power", "elixir", /^(greater )?fire ?power$/i, ["fire"], { fire: 15 }),
  I("holy-power", "Elixir of Holy Power", "elixir", /^elixir of holy power$/i, ["holy"], { holy: 40 }),
  I("frost-power", "Elixir of Frost Power", "elixir", /^frost power$/i, ["frost"], { frost: 15 }),
  I("nature-power", "Elixir of Nature Power", "elixir", /^elixir of nature power$/i, ["nature"], { nature: 40 }),
  I("minor-force", "Elixir of Minor Force", "elixir", /minor force|bogling/i, ["ap"], { ap: 10 }),
  I("chili", "Dragonbreath Chili", "food", /dragonbreath chili/i),
  I("rumsey", "Rumsey Rum Black Label", "food", /rumsey rum/i),
  I("kreeg", "Kreeg's Stout Beatdown", "food", /kreeg's stout/i),
  I("grog", "Gordok Green Grog", "food", /gordok green grog/i),
  I("manna", "Alterac Manna Biscuit", "food", /^mana regeneration \(food\)$|nightfin/i),
  I("roids", "R.O.I.D.S.", "extra", /^rage of ages$/i),
  I("lung", "Lung Juice Cocktail", "extra", /^spirit of (the )?boar$/i),
  I("scorpok", "Ground Scorpok Assay", "extra", /^strike of the scorpok$/i),
  I("cortex", "Cerebral Cortex Compound", "extra", /^infallible mind$/i),
  I("gizzard", "Gizzard Gum", "extra", /^spiritual domination$/i),
  I("growth", "Elixir of Giant Growth", "extra", /^elixir of giant growth$/i),
  I("arthas", "Gift of Arthas", "extra", /^gift of arthas$/i),
  I("zanza", "Zanza", "extra", /of zanza$/i),
  I("scroll", "Scroll", "extra", /^(strength|agility|intellect|spirit|stamina|protection)$/i),
  I("purging", "Potion of Elemental Purging", "potion", /^potion of elemental purging$/i),
  I("beast-slaying", "Potion of Beast Slaying", "potion", /^potion of beast slaying$/i),
  I("demon-slaying", "Potion of Demon Slaying", "potion", /^potion of demon ?slaying$/i),
  I("slaying", "Slaying potion", "potion", /^potion of .* (slaying|purging)$/i),
  I("prepot", "Potion", "potion", /potion|^mighty rage$|^restore mana$/i),
  I("elemental-stone", "Elemental Sharpening Stone", "weapon", /elemental sharpening stone/i),
  I("dense-stone", "Dense Sharpening Stone", "weapon", /dense sharpening stone/i),
  I("dense-weight", "Dense Weightstone", "weapon", /dense weightstone/i),
  I("wizard-oil", "Wizard Oil", "weapon", /wizard oil/i),
  I("brilliant-wizard", "Brilliant Wizard Oil", "weapon", /brilliant wizard oil/i),
  I("lesser-mana-oil", "Lesser Mana Oil", "weapon", /lesser mana oil/i),
  I("brilliant-mana", "Brilliant Mana Oil", "weapon", /brilliant mana oil/i),
  I("consecrated-stone", "Consecrated Sharpening Stone", "weapon", /consecrated sharpening stone/i),
  I("blessed-wizard", "Blessed Wizard Oil", "weapon", /blessed wizard oil/i),
];

const WELL_FED_STATS = {
  1248422: "Strength",
  1249519: "Attack Power",
  1248420: "Agility",
  1248421: "Intellect",
  1248406: "Stamina",
  1249520: "Spell damage",
  1249523: "Crit",
  1249927: "Healing",
  1249926: "Spirit",
};

const ITEM_KEY_BY_SPELL = {
  1293743: "nat-swi",
  8091: "scroll",
  8094: "scroll",
  8095: "scroll",
  12175: "scroll",
  1310077: "holy-power",
};

// Сим wowsimcli — источник правды по влиянию баффов. Blessing of Might не даёт прироста DPS охотнику,
// поэтому в проверке подготовки он не требуется (см. SIM_IGNORED_BUFFS).
const RAID_BUFFS = [
  { key: "fortitude", label: "Power Word: Fortitude", from: "Priest", re: /fortitude/i },
  { key: "wild", label: "Mark / Gift of the Wild", from: "Druid", re: /^(gift|mark) of the wild/i },
  { key: "int", label: "Arcane Intellect / Brilliance", from: "Mage", re: /^arcane (brilliance|intellect)/i },
  { key: "shadow", label: "Shadow Protection", from: "Priest", re: /shadow protection/i },
  { key: "kings", label: "Blessing of Kings", from: "Paladin", re: /blessing of kings/i, optional: true },
  { key: "wisdom", label: "Blessing of Wisdom", from: "Paladin", re: /blessing of wisdom/i },
  { key: "spirit", label: "Divine Spirit / Prayer of Spirit", from: "Priest", re: /^(prayer of spirit|divine spirit)/i, optional: true },
];

const SIM_IGNORED_BUFFS = [
  {
    key: "might",
    label: "Blessing of Might",
    from: "Paladin",
    note: "Сим wowsimcli — источник правды: с Blessing of Might и без него DPS охотника и пета одинаковый (в пределах погрешности), поэтому бафф не требуем.",
  },
];

const TEMP_ENCHANT = {
  25: "Shadow Oil",
  26: "Frost Oil",
  1643: "Dense Sharpening Stone",
  1703: "Dense Weightstone",
  2506: "Elemental Sharpening Stone",
  2623: "Minor Wizard Oil",
  2624: "Minor Mana Oil",
  2625: "Lesser Mana Oil",
  2626: "Lesser Wizard Oil",
  2627: "Wizard Oil",
  2628: "Brilliant Wizard Oil",
  2629: "Brilliant Mana Oil",
  2684: "Consecrated Sharpening Stone",
  2685: "Blessed Wizard Oil",
};

const ENCHANT_SLOTS = [
  { slot: 0, label: "Голова", core: false },
  { slot: 1, label: "Шея", core: false },
  { slot: 14, label: "Спина", core: true },
  { slot: 4, label: "Грудь", core: true },
  { slot: 8, label: "Запястья", core: true },
  { slot: 9, label: "Кисти", core: true },
  { slot: 6, label: "Ноги", core: true },
  { slot: 7, label: "Ступни", core: true },
  { slot: 15, label: "Оружие", core: true },
  { slot: 16, label: "Левая рука", core: false },
  { slot: 17, label: "Лук / ружьё", core: false },
];

const SKIP_NOTES = {
  Bandalar: "Wild Slash — танковый фронтал: стой за спиной, бегать не нужно.",
  Gloomlurker: "Mournful Blow — по танку: с дистанции двигаться не нужно.",
  Gharalis: "Reeking Miasma (~300/тик) — можно дожать касты и смыть позже; в лужи Rotting Spit не вставать.",
  Kathris: "Shrouding Bolt — по танку: если не стоишь у танка, бегать не нужно.",
  Decay: "Putrefaction — если гриб не под тобой, можно не бегать; в Spore Explosion (~1.8k) не стоять.",
  "Time-Lost": "Fel Fire (~900/тик) — 1–2 тика можно перетерпеть, если лужа не под рейдом.",
  Sylvestris: "Charged Shot — танковый: если не танкуешь, бегать не нужно.",
  Anara: "Lunar Fire / Umbral Fire — танковые дебаффы: если не на тебе, бегать не нужно.",
  Minderel: "Lucent Beam (~860/тик) — 1 тик можно перетерпеть.",
  Stillwind: "Pierce Armor — танковый: если не танкуешь, бегать не нужно; Freezing Arrow не наступать.",
  Council: "Rake / Maul / Moonfire — танковые: если не танкуешь, бегать не нужно.",
  Nythus: "Breath of Decay — фронтал по танкам: не стой перед боссом; Crushing Brambles (~1.2k/тик) снять и выйти.",
  "Wild King": "Chain Lightning — если ты не у танка и не в куче, бегать не нужно; Assimilation (~1.4k/тик) не стоять.",
};

const USE_LABEL = {
  "Restore Mana": "Mana Potion",
  "Replenish Mana": "Mana Gem",
  Rage: "Rage Potion",
  "Mighty Rage": "Mighty Rage Potion",
};

const USE_ITEM = {
  17534: "Major Healing Potion",
  4042: "Superior Healing Potion",
  2024: "Greater Healing Potion",
  441: "Healing Potion",
  17531: "Major Mana Potion",
  17530: "Superior Mana Potion",
  11903: "Greater Mana Potion",
  2023: "Mana Potion",
  10058: "Mana Ruby",
  10057: "Mana Citrine",
  10052: "Mana Jade",
  5405: "Mana Agate",
  16666: "Demonic Rune",
  27869: "Dark Rune",
  17528: "Mighty Rage Potion",
  6613: "Great Rage Potion",
};

function useKind(name, spell) {
  const n = String(name || "");
  if (/\btrap\b|\(rank \d+\)$/i.test(n)) return null;
  if (/healthstone|heal(ing)? potion|discolored healing|healing draught|^restore health$|whipper root|night dragon's breath|tea with sugar/i.test(n)) return "healing";
  if (/^(demonic|dark) rune$/i.test(n)) return "rune";
  if (/sapper|dynamite|bomb|grenade|explosive|cryoblast|holy water/i.test(n)) return "explosive";
  if (/^replenish mana$|^mana (ruby|citrine|jade|agate)$/i.test(n)) return "gem";
  if (/potion|^restore mana$|^rage$|^mighty rage$|spellblasting|free action|living action|stoneshield|^invulnerability$|thistle tea/i.test(n)) return "potion";
  return null;
}

const USE_KIND_LABEL = { potion: "Зелья", healing: "Хил-зелья", rune: "Руны", explosive: "Бомбы", gem: "Мана-камни" };
const SLAYING_RE = /^potion of .* (slaying|purging)$/i;
const MELEE_RE = /^(melee|auto attack|raptor strike|wing clip|mongoose bite|counterattack|strider kick)$/i;

function itemForAura(name, ability) {
  const raw = String(name || "").replace(/ \(Rank \d+\)$/, "");
  if (/xp boost/i.test(raw)) return null;
  if (RAID_BUFFS.some((b) => b.re.test(raw))) return null;
  if (ability && ITEM_KEY_BY_SPELL[ability]) {
    const item = ITEMS.find((i) => i.key === ITEM_KEY_BY_SPELL[ability]);
    if (item) return item;
  }
  if (/^well fed$/i.test(raw)) {
    const stat = WELL_FED_STATS[ability] || "";
    return { key: `well-fed-${stat || "generic"}`, name: stat ? `Well Fed (${stat})` : "Well Fed", column: "food", groups: stat ? [stat.toLowerCase()] : [], wellFed: true, stats: stat ? [stat] : [] };
  }
  return ITEMS.find((i) => i.re && i.re.test(raw)) || null;
}

function specOf(data) {
  const pts = data && data.buildCompare && data.buildCompare.egor && data.buildCompare.egor.points;
  if (pts) {
    if ((pts.sv || 0) >= 30) return "Survival";
    if ((pts.bm || 0) >= 30) return "Beast Mastery";
    return "Marksmanship";
  }
  return data && data.meta && data.meta.build === "Lone Wolf" ? "Marksmanship" : "Marksmanship";
}

function needsFor(spec) {
  const survival = spec === "Survival";
  return [
    {
      key: "flask",
      column: "flask",
      label: "Фляга",
      detail: survival ? "Flask of Distilled Wisdom / Natural Precision / Natural Aggression / Natural Accuracy" : "Flask of Natural Aggression / Distilled Wisdom / Natural Accuracy / Natural Precision",
      test: (items) => items.some((o) => o.item.column === "flask"),
    },
    {
      key: "elixir-agi",
      column: "elixir",
      label: "Эликсир на Agility",
      detail: "Elixir of the Mongoose / Greater Agility / Agility / Cunning",
      test: (items) => items.some((o) => (o.item.groups || []).includes("agi")),
    },
    {
      key: "elixir-crit",
      column: "elixir",
      label: "Эликсир на Crit",
      detail: "Mongoose / Grizzly / Owl / Sages / Whale",
      test: (items) => items.some((o) => (o.item.groups || []).includes("crit")),
    },
    {
      key: "juju-might",
      column: "elixir",
      label: "Juju Might",
      detail: "+40 attack power",
      test: (items) => items.some((o) => o.item.key === "juju-might"),
    },
    {
      key: "food",
      column: "food",
      label: "Еда (Well Fed)",
      detail: survival ? "Agility / Attack Power / Intellect / Crit" : "Agility / Attack Power / Intellect / Crit",
      test: (items) => items.some((o) => o.item.column === "food" && (o.item.wellFed || (o.item.key !== "chili" && o.item.key !== "rumsey" && o.item.key !== "kreeg" && o.item.key !== "grog" && o.item.key !== "manna"))),
    },
    ...(survival
      ? [
          {
            key: "weapon",
            column: "weapon",
            label: "Камень / масло на оружие",
            detail: "Elemental Sharpening Stone / Dense Sharpening Stone / Dense Weightstone",
            test: (items) => items.some((o) => o.item.column === "weapon"),
          },
        ]
      : []),
  ];
}

function markWasted(owned) {
  for (const o of owned) {
    const groups = o.item.groups || [];
    if (!groups.length || !o.item.strength) continue;
    const covered = groups.every((g) => {
      const mine = o.item.strength[g];
      return owned.some((b) => {
        if (b === o || b.item.column !== "elixir" || !b.item.strength) return false;
        const theirs = b.item.strength[g];
        return theirs !== undefined && mine !== undefined && theirs >= mine && (b.item.groups || []).length <= groups.length;
      });
    });
    if (covered) o.wasted = true;
  }
}

function fmtNum(v) {
  if (v == null || !Number.isFinite(Number(v))) return "-";
  return String(Math.round(Number(v)));
}

function buildPrep({ data, meta, fightData, player }) {
  const abilities = {};
  for (const a of (meta.masterData && meta.masterData.abilities) || []) abilities[a.gameID] = a;
  const actors = (meta.masterData && meta.masterData.actors) || [];
  const spec = specOf(data);
  const needs = needsFor(spec);
  const classesInRaid = new Set(actors.filter((a) => a.type === "Player").map((a) => a.subType).filter(Boolean));
  const fightsIn = (fightData || []).slice().sort((a, b) => a.fight.startTime - b.fight.startTime);
  const prepFights = [];
  const lastBuffAt = new Map();
  const spendByFight = [];
  const spendTotals = new Map();
  let firstStats = null;
  let ownGear = null;

  const addSpend = (fightEntry, item) => {
    const key = `${item.kind}:${item.name}`;
    const line = fightEntry.items.find((x) => x.key === key) || { key, name: item.name, kind: item.kind, count: 0 };
    line.count++;
    if (!fightEntry.items.includes(line)) fightEntry.items.push(line);
    const total = spendTotals.get(key) || { key, name: item.name, kind: item.kind, count: 0 };
    total.count++;
    spendTotals.set(key, total);
  };

  const buffDuration = (item) => {
    if (item.column === "flask") return 2 * 60 * 60 * 1000;
    if (item.column === "elixir") return 60 * 60 * 1000;
    if (item.column === "food") return 15 * 60 * 1000;
    if (item.key === "juju-might") return 10 * 60 * 1000;
    if (item.column === "extra") return 30 * 60 * 1000;
    if (item.column === "weapon") return 30 * 60 * 1000;
    return 60 * 60 * 1000;
  };

  for (const fd of fightsIn) {
    const fight = fd.fight;
    const short = shortByEncounter(fight.encounterID) || fight.name;
    const dur = (fight.endTime - fight.startTime) / 1000;
    const events = fd.events || [];
    const tOf = (e) => (e.timestamp - fight.startTime) / 1000;
    const ci = events.find((e) => e.type === "combatantinfo" && e.sourceID === player.id) || null;
    if (ci && !firstStats) {
      firstStats = {
        agility: ci.agility,
        intellect: ci.intellect,
        stamina: ci.stamina,
        spirit: ci.spirit,
        strength: ci.strength,
        crit: ci.critRanged,
        armor: ci.armor,
      };
    }
    if (ci && !ownGear) {
      ownGear = (ci.gear || []).map((g, idx) => ({
        slot: g.slot != null ? g.slot : idx,
        id: g.id,
        permanentEnchant: g.permanentEnchant || null,
        temporaryEnchant: g.temporaryEnchant || null,
      }));
    }
    const deaths = events.filter((e) => e.type === "death" && e.targetID === player.id).map(tOf);
    const buffEvents = new Map();
    for (const e of events) {
      if (e.targetID !== player.id) continue;
      if (!["applybuff", "refreshbuff", "removebuff", "applybuffstack", "removebuffstack"].includes(e.type)) continue;
      const list = buffEvents.get(e.abilityGameID) || [];
      list.push({ type: e.type, t: tOf(e) });
      buffEvents.set(e.abilityGameID, list);
    }
    for (const list of buffEvents.values()) list.sort((a, b) => a.t - b.t);

    const fateOf = (ability, atPull) => {
      const list = buffEvents.get(ability) || [];
      const removes = list.filter((x) => x.type === "removebuff" && x.t >= (atPull ? -1 : 0));
      const applies = list.filter((x) => x.type === "applybuff" && x.t >= 0);
      if (!removes.length) return { status: "kept", detail: atPull ? "был на пуле, держался до конца" : "выпито в бою" };
      const rem = removes[0];
      if (deaths.some((d) => d >= rem.t - 1 && d <= rem.t + 20)) {
        return { status: "death", detail: `снят смертью на ${Math.round(rem.t)} с` };
      }
      const back = applies.find((a) => a.t > rem.t);
      if (back) return { status: "fell", detail: `спал на ${Math.round(rem.t)} с, обновлён на ${Math.round(back.t)} с` };
      const beforeEnd = Math.max(0, dur - rem.t);
      return { status: "fell", detail: `спал на ${Math.round(rem.t)} с (за ${Math.round(beforeEnd)} с до конца)` };
    };

    const owned = [];
    const atPull = [];
    const slayingUses = [];
    const seenAtPull = new Set();
    for (const aura of (ci && ci.auras) || []) {
      const item = itemForAura(aura.name, aura.ability);
      if (!item) continue;
      const ability = aura.ability;
      if (ability && seenAtPull.has(ability)) continue;
      if (ability) seenAtPull.add(ability);
      if (item.column === "potion") {
        if (SLAYING_RE.test(aura.name || item.name)) slayingUses.push({ item, from: "pull" });
        continue;
      }
      const fate = ability ? fateOf(ability, true) : { status: "kept", detail: "был на пуле" };
      const entry = { key: item.key, name: item.name, column: item.column, groups: item.groups || [], strength: item.strength || null, wellFed: !!item.wellFed, status: fate.status, detail: fate.detail };
      owned.push({ item, entry, ability });
      atPull.push(entry);
    }
    if (ci && ci.gear) {
      for (const g of ci.gear) {
        if (!g.temporaryEnchant) continue;
        const name = TEMP_ENCHANT[g.temporaryEnchant];
        if (!name) continue;
        const item = itemForAura(name, 0) || ITEMS.find((i) => i.column === "weapon" && i.re && i.re.test(name));
        if (!item || owned.some((o) => o.entry.key === item.key)) continue;
        const entry = { key: item.key, name: item.name, column: item.column, groups: [], strength: null, wellFed: false, status: "kept", detail: "временный бафф на оружии" };
        owned.push({ item, entry });
        atPull.push(entry);
      }
    }
    markWasted(owned);
    for (const o of owned) if (o.wasted) o.entry.wasted = true;

    const mid = [];
    for (const [ability, list] of buffEvents) {
      if (seenAtPull.has(ability)) continue;
      const ab = abilities[ability];
      const item = itemForAura(ab ? ab.name : "", ability);
      if (!item) continue;
      if (item.column === "potion") {
        if (SLAYING_RE.test(ab ? ab.name : item.name)) {
          const firstApply = list.find((x) => x.type === "applybuff" || x.type === "refreshbuff");
          if (firstApply) slayingUses.push({ item, from: "mid" });
          else if (list.some((x) => x.type === "removebuff")) slayingUses.push({ item, from: "remove" });
        }
        continue;
      }
      const firstApply = list.find((x) => x.type === "applybuff" || x.type === "refreshbuff");
      if (!firstApply) continue;
      const fate = fateOf(ability, false);
      const entry = { key: item.key, name: item.name, column: item.column, groups: item.groups || [], strength: item.strength || null, wellFed: !!item.wellFed, status: fate.status, detail: `появился на ${Math.round(firstApply.t)} с; ${fate.detail}` };
      mid.push(entry);
      owned.push({ item, entry, ability });
    }
    markWasted(owned);
    for (const o of owned) if (o.wasted) o.entry.wasted = true;

    const missing = [];
    for (const need of needs) {
      if (!need.test(owned)) missing.push({ key: need.key, label: need.label, detail: need.detail });
    }

    const usesMap = new Map();
    const uses = [];
    for (const e of events) {
      if (e.type !== "cast" || e.sourceID !== player.id) continue;
      const ab = abilities[e.abilityGameID];
      const name = ab ? ab.name : "";
      const kind = useKind(name, e.abilityGameID);
      if (!kind) continue;
      const label = USE_ITEM[e.abilityGameID] || USE_LABEL[name] || name;
      const key = `${kind}:${label}`;
      const existing = usesMap.get(key);
      if (existing) existing.count++;
      else {
        const line = { key, name: label, kind, count: 1 };
        usesMap.set(key, line);
        uses.push(line);
      }
    }
    const castPotionNames = new Set(uses.filter((u) => u.kind === "potion").map((u) => u.name));
    for (const su of slayingUses) {
      if (castPotionNames.has(su.item.name)) continue;
      const key = `potion:${su.item.name}`;
      const existing = usesMap.get(key);
      if (existing) existing.count++;
      else {
        const line = { key, name: su.item.name, kind: "potion", count: 1 };
        usesMap.set(key, line);
        uses.push(line);
      }
      castPotionNames.add(su.item.name);
    }
    const hasPotion = uses.some((u) => u.kind === "potion" || u.kind === "healing" || u.kind === "gem");
    const hasRune = uses.some((u) => u.kind === "rune");
    const meleeCasts = events.filter((e) => e.type === "cast" && e.sourceID === player.id && MELEE_RE.test((abilities[e.abilityGameID] || {}).name || "")).length;
    const needRune = meleeCasts > 0;
    const unused = [];
    for (const m of missing) unused.push(`не было: ${m.label}`);
    for (const o of owned) {
      if (o.wasted) unused.push(`лишний эликсир: ${o.entry.name}`);
      if (o.entry.status === "fell") unused.push(`${o.entry.name} — ${o.entry.detail}`);
    }
    if (!hasPotion) unused.push("не нажато: зелье (мана/боевое)");
    if (!hasRune && needRune) unused.push("не нажата: руна (мана кончилась — бил в мили)");

    const raidBuffs = [];
    const auraNames = ((ci && ci.auras) || []).map((a) => a.name || "");
    for (const rb of RAID_BUFFS) {
      const present = auraNames.some((n) => rb.re.test(n));
      const providerInRaid = classesInRaid.has(rb.from);
      let status = present ? "ok" : providerInRaid ? (rb.optional ? "optional" : "missing") : "no-class";
      raidBuffs.push({ key: rb.key, label: rb.label, from: rb.from, present, providerInRaid, status });
    }

    const fightSpend = { id: fight.id, short, name: fight.name, items: [] };
    for (const u of uses) {
      for (let i = 0; i < u.count; i++) addSpend(fightSpend, { kind: u.kind, name: u.name });
    }
    for (const o of owned) {
      if (o.entry.wasted) continue;
      if (o.entry.column === "potion") continue;
      const last = lastBuffAt.get(o.entry.key);
      const carried = last && fight.startTime - last.time <= buffDuration(o.item) && last.fightId !== fight.id;
      if (!carried) {
        addSpend(fightSpend, { kind: o.entry.column, name: o.entry.name });
      }
      lastBuffAt.set(o.entry.key, { time: fight.startTime, fightId: fight.id });
    }
    for (const key of [...lastBuffAt.keys()]) {
      if (!owned.some((o) => o.entry.key === key)) lastBuffAt.delete(key);
    }
    spendByFight.push(fightSpend);

    prepFights.push({
      id: fight.id,
      short,
      name: fight.name,
      dur: Math.round(dur),
      atPull,
      mid,
      missing,
      uses,
      unused,
      meleeCasts,
      needRune,
      raidBuffs,
      skipNote: SKIP_NOTES[short] || "",
    });
  }

  const gearForEnchants = (data.buildCompare && data.buildCompare.egor && data.buildCompare.egor.gear) || [];
  const gearBySlot = new Map(gearForEnchants.map((g) => [Number(g.slot), g]));
  const enchantItems = [];
  const enchantMissing = [];
  for (const slotDef of ENCHANT_SLOTS) {
    const g = gearBySlot.get(slotDef.slot);
    if (slotDef.slot === 16 && (!g || !g.name || !String(g.name).trim())) continue;
    const enchant = g && g.enchant ? String(g.enchant) : "";
    enchantItems.push({ slot: slotDef.slot, label: slotDef.label, enchant: enchant || "-", core: slotDef.core, item: g && g.name ? g.name : "" });
    if (slotDef.core && !enchant) enchantMissing.push(slotDef.label);
  }
  let weaponBuffs = [];
  if (ownGear) {
    for (const g of ownGear) {
      if (!g.temporaryEnchant) continue;
      const name = TEMP_ENCHANT[g.temporaryEnchant] || `Enchant ${g.temporaryEnchant}`;
      weaponBuffs.push({ name, slot: g.slot });
    }
  }

  const raidBuffList = RAID_BUFFS.map((rb) => {
    const missing = prepFights.filter((f) => (f.raidBuffs.find((x) => x.key === rb.key) || {}).status === "missing");
    return {
      key: rb.key,
      label: rb.label,
      from: rb.from,
      providerInRaid: classesInRaid.has(rb.from),
      missingFights: missing.length,
      missingNames: missing.map((f) => f.short),
      missingFull: missing.map((f) => f.name),
      optional: !!rb.optional,
    };
  });

  const totalSpend = [...spendTotals.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  const spendByKind = {};
  for (const x of totalSpend) {
    const label = USE_KIND_LABEL[x.kind] || (x.kind === "flask" ? "Фляги" : x.kind === "elixir" ? "Эликсиры" : x.kind === "food" ? "Еда" : x.kind === "extra" ? "Прочие баффы" : x.kind === "weapon" ? "Оружие" : x.kind);
    spendByKind[label] = (spendByKind[label] || 0) + x.count;
  }

  const missingAtPullTotal = prepFights.reduce((s, f) => s + f.missing.length, 0);
  const unusedTotal = prepFights.reduce((s, f) => s + f.unused.filter((u) => !/^не было:/.test(u)).length, 0);
  const noPotionFights = prepFights.filter((f) => !f.uses.some((u) => u.kind === "potion" || u.kind === "healing" || u.kind === "gem")).map((f) => f.short);
  const noRuneFights = prepFights.filter((f) => f.needRune && !f.uses.some((u) => u.kind === "rune")).map((f) => f.short);

  return {
    available: true,
    spec,
    build: (data.meta && data.meta.build) || "-",
    stats: firstStats || {},
    enchants: { items: enchantItems, missing: enchantMissing },
    weaponBuffs,
    raidBuffs: raidBuffList,
    fights: prepFights,
    spend: { total: totalSpend, byFight: spendByFight, byKind: spendByKind },
    skipByShort: SKIP_NOTES,
    summary: {
      missingAtPullTotal,
      unusedTotal,
      noPotionFights,
      noRuneFights,
      spendTotal: totalSpend.reduce((s, x) => s + x.count, 0),
    },
  };
}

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
function shortByEncounter(enc) {
  return SHORT_BY_ENC[enc] || "";
}

module.exports = { buildPrep, itemForAura, useKind, SKIP_NOTES, RAID_BUFFS, SIM_IGNORED_BUFFS };
