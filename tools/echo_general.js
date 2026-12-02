// The general rule, tested on every number from 1 to TOP.
//
// Family of N: r(n) = first n bits of N's binary expansion repeated for ever. Block = the shortest repeating block,
// L its length, P its value. Depth of the 5:
//     w = (times 5 divides P) + (0 if 4 divides L, otherwise 1 + times 5 divides L)
// Claim: at every place j > w the five even digits share equally, so do the five odd ones, and
//     share of even digits at place j = 1/2 + D / 5^(j-1-w),   D = Prob(r(n) mod 2*5^w < 5^w) - 1/2.
// So the family is level at every place past the w-th exactly when D = 0, and otherwise echoes for ever.
//   node echo_general.js 16383 > echo_general.json
const TOP = Number(process.argv[2] || 4095), PLACES = 6, MOD = 1e6;
function primitive(b){for(let p=1;p<=b.length;p++){if(b.length%p===0&&b===b.slice(0,p).repeat(b.length/p))return b.slice(0,p);}}
const v5 = n => { let c = 0; while (n % 5 === 0) { n /= 5; c++; } return c; };
const byW = {}; const bad = []; const examples = {};
for (let N = 1; N <= TOP; N++) {
  const bits = N.toString(2), block = primitive(bits), L = block.length, B = Array.from(block, Number), P = parseInt(block, 2);
  const w = v5(P) + (L % 4 === 0 ? 0 : 1 + v5(L));
  let x = 0, n = 0; for (let i = 0; i < 40 * L; i++) { x = (2 * x + B[n % L]) % MOD; n++; }
  const x0 = x, p0 = n % L, cnt = Array.from({ length: PLACES }, () => new Uint32Array(10));
  const m2 = 2 * 5 ** w, half = 5 ** w; let lowW = 0, len = 0;
  do {
    let v = x; for (let j = 0; j < PLACES; j++) { cnt[j][v % 10]++; v = (v - v % 10) / 10; }
    if (x % m2 < half) lowW++;
    x = (2 * x + B[n % L]) % MOD; n++; len++;
  } while (!(x === x0 && n % L === p0));
  const gaps = cnt.map(c => Math.max(...c) - Math.min(...c)); let deep = 0; gaps.forEach((g, i) => { if (g > 0) deep = i + 1; });
  const even = cnt.map(c => c[0] + c[2] + c[4] + c[6] + c[8]);
  const D2 = 2 * lowW - len;                       // twice D, times len
  // checks, at the places past the w-th that we can see
  let stirred = true, fifth = true;
  for (let j = w + 1; j <= PLACES; j++) {          // j is 1-based
    const c = cnt[j - 1];
    if (new Set([c[0], c[2], c[4], c[6], c[8]]).size !== 1 || new Set([c[1], c[3], c[5], c[7], c[9]]).size !== 1) stirred = false;
    if ((2 * even[j - 1] - len) * 5 ** (j - 1 - w) !== D2) fifth = false;
  }
  const predictEcho = D2 !== 0, isEcho = deep === PLACES;
  const ok = w >= PLACES ? true : (stirred && fifth && predictEcho === isEcho && (predictEcho || deep <= w));
  const k = String(w); byW[k] = byW[k] || { total: 0, balanced: 0, balanced_level_past_w: 0, unbalanced: 0, unbalanced_echo: 0, fails: 0, level_by_place: {} };
  const r = byW[k]; r.total++;
  if (D2 === 0) { r.balanced++; if (deep <= w) r.balanced_level_past_w++; r.level_by_place[deep] = (r.level_by_place[deep] || 0) + 1; }
  else { r.unbalanced++; if (isEcho) r.unbalanced_echo++; }
  if (!ok) { r.fails++; if (bad.length < 40) bad.push({ N, block, w, deep, D2, len, stirred, fifth }); }
  if (!examples[k] || examples[k].length < 6) (examples[k] = examples[k] || []).push(N);
}
process.stdout.write(JSON.stringify({ top: TOP, places: PLACES, byW, bad, examples }));
