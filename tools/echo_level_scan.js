// Which numbers N give a family that is level in every one of the last six decimal places?
// Fast version: check one place at a time and stop at the first uneven one (nearly all fail at the last digit).
// The family of N: r(n) = the first n bits of N's binary expansion repeated for ever = floor(N * 2^n / (2^m - 1)), m = bit length of N.
//   node echo_level_scan.js 2097151 > echo_level_scan.json
const TOP = Number(process.argv[2] || 65535), PLACES = Number(process.argv[3] || 6);
function primitive(b){for(let p=1;p<=b.length;p++){if(b.length%p===0&&b===b.slice(0,p).repeat(b.length/p))return b.slice(0,p);}}
const gcd=(a,b)=>{while(b){[a,b]=[b,a%b];}return a;};
const level = [], byLen = {};
for (let N = 1; N <= TOP; N++) {
  const bits = N.toString(2), block = primitive(bits), L = block.length, B = Array.from(block, Number);
  let ok = true, e5 = 0;
  if (L % 4 === 0) { e5 = 1; for (let t = L; t % 5 === 0; t /= 5) e5++; }
  for (let j = 1; j <= PLACES && ok; j++) {
    // r(n) mod 10^j repeats with a period dividing lcm(L, 4 * 5^(j-1+e)), where 5^e is the power of 5 in 2^L - 1
    const MOD = 10 ** j, div = MOD / 10, per = 4 * 5 ** (j - 1 + e5), T = L / gcd(L, per) * per;
    const warm = L * Math.ceil(8 / L);
    let x = 0, n = 0; for (; n < warm; n++) x = (2 * x + B[n % L]) % MOD;
    const c = new Uint32Array(10);
    for (let t = 0; t < T; t++) { c[Math.floor(x / div)]++; x = (2 * x + B[n % L]) % MOD; n++; }
    for (let d = 1; d < 10; d++) if (c[d] !== c[0]) { ok = false; break; }
  }
  if (ok) { level.push(N); byLen[L] = (byLen[L] || 0) + 1; }
}
// the rule: block length a multiple of 4, half ones, block value not a multiple of 5
const rule = [];
for (let N = 1; N <= TOP; N++) {
  const block = primitive(N.toString(2)), L = block.length; if (L % 4) continue;
  let ones = 0; for (const ch of block) if (ch === "1") ones++;
  if (2 * ones === L && parseInt(block, 2) % 5 !== 0) rule.push(N);
}
const setL = new Set(level), setR = new Set(rule);
process.stdout.write(JSON.stringify({ top: TOP, places: PLACES, count: level.length, by_block_length: byLen, rule_count: rule.length,
  level_not_rule: level.filter(n => !setR.has(n)).slice(0, 50), rule_not_level: rule.filter(n => !setL.has(n)).slice(0, 50), level }));
