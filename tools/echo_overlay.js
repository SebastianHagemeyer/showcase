// Overlaying two no-echo families row by row: xor, and, or, plus, minus.
// The 26 eight-bit numbers with no echo anywhere (139 ... 232, including 153 and 204) give 325 pairs.
// For xor, and, or the result is again "a block of bits on repeat" (the block is the same operation on the two blocks),
// so the depth rule applies to it. Plus and minus are tallied directly.
//   node echo_overlay.js > echo_overlay.json
const PLACES = 6, MOD = 1e6;
const scan = JSON.parse(require("fs").readFileSync(__dirname + "/echo_level_scan.json", "utf8"));
const T = scan.level.filter(k => k >= 128 && k < 256);
const v5 = n => { let c = 0; while (n % 5 === 0) { n /= 5; c++; } return c; };
function primitive(b){for(let p=1;p<=b.length;p++){if(b.length%p===0&&b===b.slice(0,p).repeat(b.length/p))return b.slice(0,p);}}
const bits8 = k => k.toString(2).padStart(8, "0");
// tally a sequence given by a step function over one joint loop; returns the deepest uneven place (0 = level everywhere)
function deepOf(words, combine) {
  const B = words.map(w => Array.from(w, Number)), L = 8; let xs = words.map(() => 0), n = 0;
  const step = () => { xs = xs.map((x, i) => (2 * x + B[i][n % L]) % MOD); n++; };
  for (let i = 0; i < 320; i++) step();
  const s0 = xs.slice(), p0 = n % L, cnt = Array.from({ length: PLACES }, () => new Uint32Array(10)); let len = 0;
  do { let v = combine(xs); for (let j = 0; j < PLACES; j++) { cnt[j][v % 10]++; v = (v - v % 10) / 10; } step(); len++; } while (!(xs.every((x, i) => x === s0[i]) && n % L === p0));
  let deep = 0; cnt.forEach((c, j) => { if (Math.max(...c) !== Math.min(...c)) deep = j + 1; });
  return { deep, len, lastUsed: Array.from(cnt[0]).filter(v => v > 0).length };
}
const cat = d => d === 0 ? "none" : d === PLACES ? "echo" : "level_after_" + d;
const ops = { xor: (a, b) => a ^ b, and: (a, b) => a & b, or: (a, b) => a | b };
const out = { terms: T, pairs: 0, ops: {}, examples: {}, xor_rule: { predicted_none: 0, actual_none: 0, agree: true } };
for (const o of ["xor", "and", "or", "plus", "minus"]) out.ops[o] = {};
const bump = (o, c, eg) => { out.ops[o][c] = (out.ops[o][c] || 0) + 1; const k = o + ":" + c; if (!out.examples[k]) out.examples[k] = eg; };
for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
  const a = T[i], b = T[j]; out.pairs++;
  for (const o of ["xor", "and", "or"]) {
    const c = ops[o](a, b), w8 = bits8(c);
    if (c === 0) { bump(o, "all_zeros", [a, b, c]); continue; }
    const r = deepOf([w8], xs => xs[0]); bump(o, cat(r.deep), [a, b, c, w8]);
    if (o === "xor") {
      // the rule for a word that may start with zeros: block length a multiple of 4, half ones, value not a multiple of 5
      const blk = primitive(w8), L = blk.length, P = parseInt(blk, 2), ones = Array.from(blk).filter(ch => ch === "1").length;
      const pred = L % 4 === 0 && 2 * ones === L && P % 5 !== 0;
      if (pred) out.xor_rule.predicted_none++; if (r.deep === 0) out.xor_rule.actual_none++; if (pred !== (r.deep === 0)) out.xor_rule.agree = false;
    }
  }
  const p = deepOf([bits8(a), bits8(b)], xs => (xs[0] + xs[1]) % MOD); bump("plus", cat(p.deep), [a, b]);
  const m = deepOf([bits8(a), bits8(b)], xs => (xs[1] - xs[0] + MOD) % MOD); bump("minus", cat(m.deep), [a, b]);
}
// a family and its opposite (every bit flipped): the two always add up to 2^n - 1
const flip = w => Array.from(w, ch => ch === "1" ? "0" : "1").join("");
let oppOK = true; const opp = [];
for (const a of T) {
  const w = bits8(a), f = flip(w); let xa = 0n, xb = 0n;
  for (let n = 1; n <= 64; n++) { xa = 2n * xa + BigInt(w[(n - 1) % 8]); xb = 2n * xb + BigInt(f[(n - 1) % 8]); if (xa + xb !== (1n << BigInt(n)) - 1n) oppOK = false; }
  const r = deepOf([f], xs => xs[0]); opp.push(r.deep);
}
out.opposite = { sum_is_all_ones: oppOK, opposite_family_none: opp.filter(d => d === 0).length, of: T.length };
console.log(JSON.stringify(out));
