const fs = require("fs");
const path = require("path");
const { buildTemplateData } = require("./template-data");

const TPL_DIR = path.join(__dirname, "..", "templates");
const TEMPLATE = path.join(TPL_DIR, "report.template.html");
const ICONS_DIR = path.join(TPL_DIR, "icons");

const ICONS_JSON = path.join(TPL_DIR, "icons.json");
const ICON_FILES = {
  auto: "ability_whirlwind.jpg",
  aimed: "inv_spear_07.jpg",
  serpent: "ability_hunter_quickshot.jpg",
  sniper: "hunter_pvp_snipershot.jpg",
  arcane: "ability_impalingbolt.jpg",
  hawk: "ability_hunter_animalhandler.jpg",
  multi: "ability_upgrademoonglaive.jpg",
  volley: "ability_marksmanship.jpg",
  hm: "ability_hunter_snipershot.jpg",
  rf: "ability_hunter_runningshot.jpg",
  bf: "racial_orc_berserkerstrength.jpg",
  bh: "inv_misc_armorkit_09.jpg",
  frenzy: "inv_potione_6.jpg",
  rune: "inv_misc_rune_04.jpg",
  mana: "inv_potion_76.jpg",
  aspect: "spell_nature_ravenform.jpg",
  track: "ability_tracking.jpg",
  trap: "spell_fire_selfdestruct.jpg",
  immolation: "spell_fire_flameshock.jpg",
  sapper: "spell_fire_selfdestruct.jpg",
  dynamite: "inv_misc_bomb_06.jpg",
  melee: "ability_meleedamage.jpg",
  other: "inv_misc_rune_04.jpg",
  cat: "ability_druid_catform.jpg",
  bomb: "inv_misc_bomb_06.jpg",
  boss_bandalar: "boss_bandalar.jpg",
  boss_gloomlurker: "boss_gloomlurker.jpg",
  boss_gharalis: "boss_gharalis.jpg",
  boss_kathris: "boss_kathris.jpg",
  boss_decay: "boss_decay.jpg",
  boss_timelost: "boss_timelost.jpg",
  boss_sylvestris: "boss_sylvestris.jpg",
  boss_anara: "boss_anara.jpg",
  boss_minderel: "boss_minderel.jpg",
  boss_stillwind: "boss_stillwind.jpg",
  boss_council: "boss_council.jpg",
  boss_nythus: "boss_nythus.jpg",
  boss_wildking: "boss_wildking.jpg",
};

function iconData() {
  const out = {};
  if (fs.existsSync(ICONS_JSON)) {
    try {
      const stored = JSON.parse(fs.readFileSync(ICONS_JSON, "utf8"));
      for (const [key, value] of Object.entries(stored || {})) {
        if (typeof value === "string" && value.startsWith("data:image/")) out[key] = value;
      }
    } catch {
      // fallback to files below
    }
  }
  for (const [key, file] of Object.entries(ICON_FILES)) {
    if (out[key]) continue;
    const full = path.join(ICONS_DIR, file);
    if (!fs.existsSync(full)) continue;
    out[key] = "data:image/jpeg;base64," + fs.readFileSync(full).toString("base64");
  }
  return out;
}

function safeJson(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

function renderReport(data) {
  let html = fs.readFileSync(TEMPLATE, "utf8");
  const tplData = buildTemplateData(data);
  const icons = iconData();
  if (!html.includes("/*__REPORT_DATA__*/")) throw new Error("Template missing REPORT_DATA placeholder");
  if (!html.includes("/*__ICON_DATA__*/")) throw new Error("Template missing ICON_DATA placeholder");
  html = html.replace("/*__REPORT_DATA__*/", () => safeJson(tplData));
  html = html.replace("/*__ICON_DATA__*/", () => safeJson(icons));
  return html;
}

module.exports = { renderReport };
