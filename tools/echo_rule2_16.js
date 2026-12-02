// Rule 2 at 16 bits: every 16-bit number with eight ones, not a multiple of 5, whose bits are not a shorter block repeated.
// Each should be level in all six places. (The other direction is only checked up to 14 bits, by echo_scan.js.)
const PLACES = 6, MOD = 1e6;
function primitive(b){for(let p=1;p<=b.length;p++){if(b.length%p===0&&b===b.slice(0,p).repeat(b.length/p))return b.slice(0,p);}}
let tested = 0, level = 0, bad = [];
for (let N = 32768; N < 65536; N++) {
  const bits = N.toString(2); let ones = 0; for (const c of bits) if (c === "1") ones++;
  if (ones !== 8 || N % 5 === 0 || primitive(bits).length !== 16) continue;
  const B = Array.from(bits, Number), L = 16; let x = 0, n = 0;
  for (let i = 0; i < 40 * L; i++) { x = (2 * x + B[n % L]) % MOD; n++; }
  const x0 = x, p0 = n % L, cnt = Array.from({ length: PLACES }, () => new Uint32Array(10));
  do { let v = x; for (let j = 0; j < PLACES; j++) { cnt[j][v % 10]++; v = (v - v % 10) / 10; } x = (2 * x + B[n % L]) % MOD; n++; } while (!(x === x0 && n % L === p0));
  tested++; if (cnt.every(c => Math.max(...c) === Math.min(...c))) level++; else bad.push(N);
}
console.log(JSON.stringify({ bits: 16, tested, level, bad: bad.slice(0, 20) }));
