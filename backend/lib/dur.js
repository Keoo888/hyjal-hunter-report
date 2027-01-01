function pluralRu(n, one, few, many) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  if (b === 1) return one;
  return many;
}

function fmtDurForm(sec, minForms, secForms) {
  if (sec == null || !Number.isFinite(Number(sec))) return "-";
  const total = Math.round(Number(sec));
  const m = Math.floor(total / 60);
  const r = total % 60;
  const parts = [];
  if (m) parts.push(`${m} ${pluralRu(m, ...minForms)}`);
  if (r || !m) parts.push(`${r} ${pluralRu(r, ...secForms)}`);
  return parts.join(" ");
}

function fmtDurRu(sec) {
  return fmtDurForm(sec, ["минута", "минуты", "минут"], ["секунда", "секунды", "секунд"]);
}

function fmtDurRuGen(sec) {
  return fmtDurForm(sec, ["минуты", "минут", "минут"], ["секунды", "секунд", "секунд"]);
}

function fmtDurRuAcc(sec) {
  return fmtDurForm(sec, ["минуту", "минуты", "минут"], ["секунду", "секунды", "секунд"]);
}

function fmtClock(sec) {
  if (sec == null || !Number.isFinite(Number(sec))) return "-";
  const total = Math.max(0, Math.round(Number(sec)));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

module.exports = { pluralRu, fmtDurRu, fmtDurRuGen, fmtDurRuAcc, fmtClock };
