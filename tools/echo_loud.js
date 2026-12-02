// For every number N from 1 to TOP: its depth w, its balance D (as lowW/len), and how uneven each of the last six places is.
// Used to find the families that echo the most.   node echo_loud.js 16383 > echo_loud.json
const TOP = Number(process.argv[2] || 4095), PLACES = 6, MOD = 1e6;
function primitive(b){for(let p=1;p<=b.length;p++){if(b.length%p===0&&b===b.slice(0,p).repeat(b.length/p))return b.slice(0,p);}}
const v5 = n => { let c = 0; while (n % 5 === 0) { n /= 5; c++; } return c; };
const rows = [];
for (let N = 1; N <= TOP; N++) {
  const block = primitive(N.toString(2)), L = block.length, B = Array.from(block, Number), P = parseInt(block, 2);
  const wTrue = v5(P) + (L % 4 === 0 ? 0 : 1 + v5(L)), w = Math.min(wTrue, PLACES), m2 = 2 * 5 ** w, half = 5 ** w;
  let x = 0, n = 0; for (let i = 0; i < 40 * L; i++) { x = (2 * x + B[n % L]) % MOD; n++; }
  const x0 = x, p0 = n % L, cnt = Array.from({ length: PLACES }, () => new Uint32Array(10)); let lowW = 0, len = 0;
  do { let v = x; for (let j = 0; j < PLACES; j++) { cnt[j][v % 10]++; v = (v - v % 10) / 10; } if (x % m2 < half) lowW++; x = (2 * x + B[n % L]) % MOD; n++; len++; } while (!(x === x0 && n % L === p0));
  rows.push([N, L, wTrue, lowW, len, cnt.map(c => Math.max(...c) - Math.min(...c)), Math.max(...cnt[0]), cnt[0].indexOf(Math.max(...cnt[0])), Array.from(cnt[0]).filter(v => v > 0).length]);
}
process.stdout.write(JSON.stringify({ top: TOP, places: PLACES, cols: ["n", "L", "w", "lowW", "len", "gaps", "lastMax", "lastMaxDigit", "lastDigitsUsed"], rows }));
