// Do families echo when their numbers are written in zero-free ten (digits 1 to 9 and A for ten)?
// For every family up to 4,095 the last six places are tallied twice, once in ordinary digits
// and once in zero-free digits, over one whole loop, so the shares are exact.
//
// A zero-free digit depends only on the number's remainder: the last digit is the ordinary last
// digit with 0 swapped for A, and each later place is worked out after taking that digit away.
//
//   node tools/echo_nozero.js      (writes tools/echo_nozero.json and echo-nozero/data.js)
const fs = require("fs"), path = require("path");
const TOP = 4095, P = 6, M = 1e6;
const gcd = (a, b) => b ? gcd(b, a % b) : a, lcm = (a, b) => a / gcd(a, b) * b;
const counts = new Int32Array(M);
// digit tables: for every remainder 0..999999, its six ordinary digits and its six zero-free digits (1..10)
const ORD = new Uint8Array(M * P), ZF = new Uint8Array(M * P);
for (let x = 0; x < M; x++) {
  let y = x, z = x, m = M;
  for (let k = 0; k < P; k++) {
    ORD[x * P + k] = y % 10; y = (y - y % 10) / 10;
    let d = z % 10; if (d === 0) d = 10;                 // zero-free: 0 becomes A, and one is borrowed from the next place
    ZF[x * P + k] = d; z = ((z - d) / 10 % (m / 10) + m / 10) % (m / 10); m /= 10;
  }
}
function tally(block) {
  const L = block.length, cyc = lcm(L, 4 * Math.pow(5, P)), skip = 4 * L + P;
  const bits = Uint8Array.from(block, c => c === "1" ? 1 : 0);
  counts.fill(0);
  let v = 0, i = 0;
  for (let n = 0; n < skip; n++) { v = (2 * v + bits[i]) % M; if (++i === L) i = 0; }
  for (let n = 0; n < cyc; n++) { v = (2 * v + bits[i]) % M; if (++i === L) i = 0; counts[v]++; }
  const o = [], z = [];
  for (let k = 0; k < P; k++) { o.push(new Array(10).fill(0)); z.push(new Array(11).fill(0)); }
  for (let x = 0; x < M; x++) { const c = counts[x]; if (!c) continue; for (let k = 0; k < P; k++) { o[k][ORD[x * P + k]] += c; z[k][ZF[x * P + k]] += c; } }
  return { cyc, o, z: z.map(a => a.slice(1)) };              // zero-free digits 1..10 as indices 0..9
}
function describe(place, cyc, evenIdx) {
  const gap = place.map(c => Math.max(...c) - Math.min(...c));
  const even = place.map(c => evenIdx.reduce((a, i) => a + c[i], 0));
  const oddIdx = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(i => !evenIdx.includes(i));
  const settled = place.map(c => evenIdx.every(i => c[i] === c[evenIdx[0]]) && oddIdx.every(i => c[i] === c[oddIdx[0]]));
  let kind = "echo", start = null, exact5 = null;
  if (gap.every(g => g === 0)) kind = "none";
  else if (gap.slice(1).every(g => g === 0)) kind = "last";
  else {
    let s = P; for (let k = P - 1; k >= 0 && settled[k]; k--) s = k;
    if (s < P - 1) {
      start = s + 1; exact5 = true;
      for (let k = s; k < P - 1; k++) if ((2 * even[k + 1] - cyc) * 5 !== (2 * even[k] - cyc)) exact5 = false;
      if (2 * even[s] - cyc === 0) kind = "stops";
    } else kind = "unsettled";
  }
  return { kind, start, exact5, gaps: gap.map(g => 100 * g / cyc), lean: even.map(e => 100 * (e / cyc - 0.5)) };
}
const fams = [], t0 = Date.now();
for (let n = 1; n <= TOP; n++) {
  const b = n.toString(2), L = b.length;
  let rep = false; for (let d = 1; d < L; d++) if (L % d === 0 && b.slice(0, d).repeat(L / d) === b) { rep = true; break; }
  if (rep && L > 1) continue;
  const t = tally(b);
  fams.push({ n, b, o: describe(t.o, t.cyc, [0, 2, 4, 6, 8]), z: describe(t.z, t.cyc, [1, 3, 5, 7, 9]) });   // zero-free evens: 2,4,6,8,A
}
const count = (key) => fams.reduce((o, f) => { o[f[key].kind] = (o[f[key].kind] || 0) + 1; return o; }, {});
const cross = {}; fams.forEach(f => { const k = f.o.kind + " -> " + f.z.kind; cross[k] = (cross[k] || 0) + 1; });
const sameGaps = fams.filter(f => f.o.gaps.every((g, i) => Math.abs(g - f.z.gaps[i]) < 1e-9)).length;
const sameLast = fams.filter(f => Math.abs(f.o.gaps[0] - f.z.gaps[0]) < 1e-9).length;
const zEcho = fams.filter(f => f.z.kind === "echo"), oEcho = fams.filter(f => f.o.kind === "echo");
const out = {
  top: TOP, families: fams.length, ordinary: count("o"), zero_free: count("z"), cross,
  same_gaps_everywhere: sameGaps, same_last_digit_gap: sameLast,
  zero_free_exact5: zEcho.filter(f => f.z.exact5).length, zero_free_echo: zEcho.length,
  ordinary_exact5: oEcho.filter(f => f.o.exact5).length, ordinary_echo: oEcho.length,
  zero_free_start: zEcho.reduce((o, f) => { o[f.z.start] = (o[f.z.start] || 0) + 1; return o; }, {}),
  examples: [9, 12, 2482, 6, 11, 8, 666, 5, 1, 3, 7, 23].map(n => fams.find(f => f.n === n)).filter(Boolean).map(f => ({ n: f.n, b: f.b, o: f.o.kind, z: f.z.kind, og: f.o.gaps.map(g => +g.toFixed(4)), zg: f.z.gaps.map(g => +g.toFixed(4)), ol: f.o.lean.map(g => +g.toFixed(4)), zl: f.z.lean.map(g => +g.toFixed(4)) })),
  none_in_zero_free: fams.filter(f => f.z.kind === "none").map(f => f.n).slice(0, 30), none_in_ordinary_first: fams.filter(f => f.o.kind === "none").map(f => f.n).slice(0, 30),
};
// place by place: how many families are exactly level there, in each spelling, and how many places each family has lopsided
out.level_by_place = [...Array(P).keys()].map(k => ({ place: k + 1, ordinary: fams.filter(f => f.o.gaps[k] === 0).length, zero_free: fams.filter(f => f.z.gaps[k] === 0).length }));
const lop = key => { const h = new Array(P + 1).fill(0); fams.forEach(f => h[f[key].gaps.filter(g => g > 0).length]++); return h; };
out.lopsided_places = { ordinary: lop("o"), zero_free: lop("z") };
out.same_everywhere = fams.filter(f => f.o.gaps.every((g, i) => Math.abs(g - f.z.gaps[i]) < 1e-9)).map(f => f.n);
out.bigger = fams.filter(f => f.z.gaps.slice(1).reduce((a, b) => a + b, 0) > f.o.gaps.slice(1).reduce((a, b) => a + b, 0) + 1e-9).length;
out.smaller = fams.filter(f => f.z.gaps.slice(1).reduce((a, b) => a + b, 0) < f.o.gaps.slice(1).reduce((a, b) => a + b, 0) - 1e-9).length;
out.second_place_level = { ordinary: fams.filter(f => f.o.gaps[1] === 0).length, zero_free: fams.filter(f => f.z.gaps[1] === 0).length };
fs.writeFileSync(path.join(__dirname, "echo_nozero.json"), JSON.stringify(out));
fs.mkdirSync(path.join(__dirname, "..", "echo-nozero"), { recursive: true });
fs.writeFileSync(path.join(__dirname, "..", "echo-nozero", "data.js"), "window.ENZ=" + JSON.stringify(out) + ";" + String.fromCharCode(10));
console.log("level by place:", JSON.stringify(out.level_by_place)); console.log("lopsided places per family:", JSON.stringify(out.lopsided_places));
console.log("same gaps everywhere:", out.same_everywhere.join(", "), "| past the last digit, zero-free is more lopsided in", out.bigger, "families and less in", out.smaller);
console.log(`${fams.length} families (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
console.log("ordinary :", out.ordinary); console.log("zero-free:", out.zero_free); console.log("ordinary -> zero-free:", cross);
console.log("families with identical gaps in every place:", sameGaps, "| identical last-digit gap:", sameLast);
console.log(`zero-free echoes that fade by exactly 5: ${out.zero_free_exact5} of ${out.zero_free_echo}; start places`, out.zero_free_start);
out.examples.forEach(e => console.log(`  ${e.n} (${e.b}): ordinary ${e.o} ${JSON.stringify(e.og.slice(0, 5))} lean ${JSON.stringify(e.ol.slice(0, 4))} | zero-free ${e.z} ${JSON.stringify(e.zg.slice(0, 5))} lean ${JSON.stringify(e.zl.slice(0, 4))}`));
console.log("level everywhere in zero-free:", out.none_in_zero_free.join(", ") || "none");
