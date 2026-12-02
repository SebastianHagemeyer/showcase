// The echo's two numbers. For every family (a block of bits sent on repeat) up to 4,095:
// in which place does the echo settle into its steady fade, how big is the lean there,
// and does it then shrink by exactly 5 at every later place?
//
// Counted exactly: each family's last six digits run in a loop, and one whole loop is tallied.
// A place is "settled" when its five even digits share equally with each other and so do its
// five odd ones. From there the carry law gives: next lean = this lean / 5.
//
//   node tools/echo_fade.js      (writes tools/echo_fade.json and echo-fade/data.js)
const fs = require("fs"), path = require("path");
const TOP = 4095, P = 6, M = 1e6;
const gcd = (a, b) => b ? gcd(b, a % b) : a, lcm = (a, b) => a / gcd(a, b) * b;
const counts = new Int32Array(M);
function tally(block) {
  const L = block.length, cyc = lcm(L, 4 * Math.pow(5, P)), skip = 4 * L + P;
  const bits = Uint8Array.from(block, c => c === "1" ? 1 : 0);
  counts.fill(0);
  let v = 0, i = 0;
  for (let n = 0; n < skip; n++) { v = (2 * v + bits[i]) % M; if (++i === L) i = 0; }
  for (let n = 0; n < cyc; n++) { v = (2 * v + bits[i]) % M; if (++i === L) i = 0; counts[v]++; }
  const place = []; for (let k = 0; k < P; k++) place.push(new Array(10).fill(0));
  for (let x = 0; x < M; x++) { const c = counts[x]; if (!c) continue; let y = x; for (let k = 0; k < P; k++) { place[k][y % 10] += c; y = (y - y % 10) / 10; } }
  return { cyc, place };
}
const frac = (num, den) => { const g = gcd(Math.abs(num), den) || 1; return [num / g, den / g]; };
const fams = [], t0 = Date.now();
for (let n = 1; n <= TOP; n++) {
  const b = n.toString(2), L = b.length;
  let rep = false; for (let d = 1; d < L; d++) if (L % d === 0 && b.slice(0, d).repeat(L / d) === b) { rep = true; break; }
  if (rep && L > 1) continue;                                   // 153 is 9's family again: skip repeats of a shorter block
  const { cyc, place } = tally(b);
  const gapN = place.map(c => Math.max(...c) - Math.min(...c));
  const even = place.map(c => c[0] + c[2] + c[4] + c[6] + c[8]);
  const settled = place.map(c => c[0] === c[2] && c[2] === c[4] && c[4] === c[6] && c[6] === c[8] && c[1] === c[3] && c[3] === c[5] && c[5] === c[7] && c[7] === c[9]);
  let kind, start = null, lean = null, exact5 = true;
  if (gapN.every(g => g === 0)) kind = "none";
  else if (gapN.slice(1).every(g => g === 0)) kind = "last";
  else {
    kind = "echo"; start = P;
    for (let k = P - 1; k >= 0 && settled[k]; k--) start = k;
    if (start >= P - 1) { start = null; exact5 = false; }
    else {
      lean = frac(2 * even[start] - cyc, 2 * cyc);                // lean toward even at the start place, as a fraction of 1
      for (let k = start; k < P - 1; k++) if ((2 * even[k + 1] - cyc) * 5 !== (2 * even[k] - cyc)) exact5 = false;
    }
  }
  fams.push({ n, b, kind, start: start === null ? null : start + 1, lean, exact5, gaps: gapN.map(g => 100 * g / cyc), ones: [...b].filter(c => c === "1").length });
}
// an echo that starts settled at lean 0 is not an echo for ever: it is lopsided for a few places and then level
fams.forEach(f => { if (f.kind === "echo" && f.lean && f.lean[0] === 0) { f.kind = "stops"; f.stopsAfter = f.start - 1; } });
// the few that had not settled inside six places: follow them deeper, digit by digit
function deep(block, places) {
  const L = block.length, MM = Math.pow(10, places), cyc = lcm(L, 4 * Math.pow(5, places)), skip = 4 * L + places;
  const bits = Uint8Array.from(block, c => c === "1" ? 1 : 0), place = [];
  for (let k = 0; k < places; k++) place.push(new Float64Array(10));
  let v = 0, i = 0;
  for (let n = 0; n < skip + cyc; n++) {
    v = (2 * v + bits[i]) % MM; if (++i === L) i = 0;
    if (n >= skip) { let y = v; for (let k = 0; k < places; k++) { const d = y % 10; place[k][d]++; y = (y - d) / 10; } }
  }
  const even = place.map(c => c[0] + c[2] + c[4] + c[6] + c[8]);
  const settled = place.map(c => c[0] === c[2] && c[2] === c[4] && c[4] === c[6] && c[6] === c[8] && c[1] === c[3] && c[3] === c[5] && c[5] === c[7] && c[7] === c[9]);
  let start = places; for (let k = places - 1; k >= 0 && settled[k]; k--) start = k;
  let ok = start < places - 1; for (let k = start; k < places - 1; k++) if ((2 * even[k + 1] - cyc) * 5 !== (2 * even[k] - cyc)) ok = false;
  return { start: start + 1, ok, lean: frac(2 * even[Math.min(start, places - 1)] - cyc, 2 * cyc) };
}
const late = fams.filter(f => f.kind === "echo" && f.start === null);
late.forEach(f => { const d = deep(f.b, 9); f.start = d.start; f.lean = d.lean; f.exact5 = d.ok; f.deep = true; if (d.lean[0] === 0) { f.kind = "stops"; f.stopsAfter = d.start - 1; } });
// two checks on the sizes
const withLean = fams.filter(f => f.lean && f.lean[0] !== 0);
const multiple = withLean.filter(f => (4 * f.b.length) % f.lean[1] === 0 || (4 * f.b.length * 5 ** 6) % f.lean[1] === 0).length;
const plainMultiple = withLean.filter(f => (4 * f.b.length) % f.lean[1] === 0).length;
const s1 = fams.filter(f => f.kind === "echo" && f.start === 1);
const s1formula = s1.filter(f => { const L = f.b.length, [a, d] = frac(L - 2 * f.ones, 2 * L); return a === f.lean[0] && d === f.lean[1]; }).length;
const len4 = fams.filter(f => (f.kind === "echo") && f.b.length % 4 === 0);
const echo = fams.filter(f => f.kind === "echo");
const byStart = {}; echo.forEach(f => byStart[f.start] = (byStart[f.start] || 0) + 1);
const sizes = {}; echo.forEach(f => { if (!f.lean) return; const key = Math.abs(f.lean[0]) + "/" + f.lean[1]; (sizes[key] = sizes[key] || []).push(f.n); });
const sig = {}; echo.forEach(f => { if (!f.lean) return; const key = f.start + "|" + f.lean[0] + "/" + f.lean[1]; (sig[key] = sig[key] || []).push(f.n); });
const sizeList = Object.entries(sizes).map(([k, v]) => { const [a, d] = k.split("/").map(Number); return { lean: k, points: 100 * a / d, gap: 40 * a / d, count: v.length, first: v.slice(0, 8) }; }).sort((x, y) => y.count - x.count);
const sigList = Object.entries(sig).map(([k, v]) => ({ key: k, count: v.length, first: v.slice(0, 10) })).sort((x, y) => y.count - x.count);
const stops = fams.filter(f => f.kind === "stops");
const out = {
  stops: { count: stops.length, after: stops.reduce((o, f) => { o[f.stopsAfter] = (o[f.stopsAfter] || 0) + 1; return o; }, {}), first: stops.slice(0, 10).map(f => f.n) },
  late: late.map(f => ({ n: f.n, start: f.start, exact5: f.exact5, kind: f.kind })),
  checks: { with_lean: withLean.length, lean_is_multiple_of_quarter_over_length: plainMultiple, start1: s1.length, start1_matches_bit_formula: s1formula,
            length4_echo: len4.length, length4_start1: len4.filter(f => f.start === 1).length, start1_length4: s1.filter(f => f.b.length % 4 === 0).length },
  top: TOP, places: P, families: fams.length,
  kinds: { none: fams.filter(f => f.kind === "none").length, last: fams.filter(f => f.kind === "last").length, stops: stops.length, echo: echo.length },
  exact5: echo.filter(f => f.exact5).length, not_exact5: echo.filter(f => !f.exact5).map(f => f.n).slice(0, 20),
  by_start: byStart, distinct_sizes: sizeList.length, sizes: sizeList.slice(0, 40), twins: sigList.slice(0, 12), distinct_signatures: sigList.length,
  loudest: echo.filter(f => f.lean).sort((x, y) => Math.abs(y.lean[0] / y.lean[1]) - Math.abs(x.lean[0] / x.lean[1])).slice(0, 8).map(f => ({ n: f.n, b: f.b, start: f.start, points: 100 * f.lean[0] / f.lean[1] })),
  quietest: echo.filter(f => f.lean).sort((x, y) => Math.abs(x.lean[0] / x.lean[1]) - Math.abs(y.lean[0] / y.lean[1])).slice(0, 8).map(f => ({ n: f.n, b: f.b, start: f.start, points: 100 * f.lean[0] / f.lean[1] })),
  list: fams.filter(f => f.n <= 1023).map(f => ({ n: f.n, k: f.kind[0], s: f.start, l: f.lean, g: f.gaps.map(g => Math.round(g * 1e6) / 1e6) })),
};
fs.writeFileSync(path.join(__dirname, "echo_fade.json"), JSON.stringify(out));
fs.mkdirSync(path.join(__dirname, "..", "echo-fade"), { recursive: true });
fs.writeFileSync(path.join(__dirname, "..", "echo-fade", "data.js"), "window.FADE=" + JSON.stringify(out) + ";\n");
console.log(`${fams.length} families up to ${TOP} (${((Date.now() - t0) / 1000).toFixed(0)}s):`, out.kinds);
console.log("echoing families that fade by exactly 5 from their start place on:", out.exact5, "of", echo.length, "| exceptions:", out.not_exact5);
console.log("start place:", byStart, "| stops:", out.stops, "| late:", JSON.stringify(out.late));
console.log("checks:", out.checks);
console.log("distinct starting sizes:", sizeList.length, "| distinct (start, lean) signatures:", sigList.length);
console.log("most common sizes (lean in points, gap, families):"); sizeList.slice(0, 12).forEach(s => console.log(`  lean ${s.points.toFixed(4)} = ${s.lean}, gap ${s.gap.toFixed(4)}: ${s.count} families, e.g. ${s.first.join(", ")}`));
console.log("biggest sets of twins:"); sigList.slice(0, 6).forEach(s => console.log(`  ${s.key}: ${s.count} families, e.g. ${s.first.join(", ")}`));
console.log("loudest:", out.loudest.map(f => `${f.n} (${f.points.toFixed(2)} at place ${f.start})`).join("; "));
console.log("quietest:", out.quietest.map(f => `${f.n} (${f.points.toFixed(4)} at place ${f.start})`).join("; "));
