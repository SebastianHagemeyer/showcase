// Full six-place check (and the depth-w balance) for a list of numbers.  node echo_check_list.js list.json
const list = JSON.parse(require("fs").readFileSync(process.argv[2], "utf8")), PLACES = 6, MOD = 1e6;
function primitive(b){for(let p=1;p<=b.length;p++){if(b.length%p===0&&b===b.slice(0,p).repeat(b.length/p))return b.slice(0,p);}}
const v5 = n => { let c = 0; while (n % 5 === 0) { n /= 5; c++; } return c; };
const out = { tested: 0, level_all_six: 0, balanced: 0, byW: {}, not_level: [] };
for (const N of list) {
  const block = primitive(N.toString(2)), L = block.length, B = Array.from(block, Number), P = parseInt(block, 2), w = v5(P) + (L % 4 === 0 ? 0 : 1 + v5(L));
  let x = 0, n = 0; for (let i = 0; i < 40 * L; i++) { x = (2 * x + B[n % L]) % MOD; n++; }
  const x0 = x, p0 = n % L, cnt = Array.from({ length: PLACES }, () => new Uint32Array(10)); let lowW = 0, len = 0; const m2 = 2 * 5 ** w, half = 5 ** w;
  do { let v = x; for (let j = 0; j < PLACES; j++) { cnt[j][v % 10]++; v = (v - v % 10) / 10; } if (x % m2 < half) lowW++; x = (2 * x + B[n % L]) % MOD; n++; len++; } while (!(x === x0 && n % L === p0));
  const lvl = cnt.every(c => Math.max(...c) === Math.min(...c));
  out.tested++; if (lvl) out.level_all_six++; else out.not_level.push(N); if (2 * lowW === len) out.balanced++; out.byW[w] = (out.byW[w] || 0) + 1;
}
console.log(JSON.stringify(out));
