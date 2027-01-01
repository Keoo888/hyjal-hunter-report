async function mapLimit(items, limit, fn) {
  const arr = Array.from(items || []);
  const out = new Array(arr.length);
  const n = Math.max(1, Math.min(Number(limit) || 1, arr.length || 1));
  let next = 0;
  async function worker() {
    while (true) {
      const i = next++;
      if (i >= arr.length) return;
      out[i] = await fn(arr[i], i);
    }
  }
  await Promise.all(Array.from({ length: n }, () => worker()));
  return out;
}

module.exports = { mapLimit };
