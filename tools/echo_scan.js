// For every number N from 1 to TOP: write N in binary, send those bits on repeat (one more bit per row),
// and tally the decimal digit in each of the last PLACES places over one whole loop of the family.
// Output: for each N the loop length and, per place, the gap between the most and least common digit (as a count),
// how often the digit is 0 to 4, how often it is even, and whether the even digits (and the odd digits) share equally.
//   node echo_scan.js 4095 > echo_scan.json
const TOP = Number(process.argv[2] || 4095), PLACES = 6, MOD = 10 ** PLACES;
function primitive(b){for(let p=1;p<=b.length;p++){if(b.length%p===0&&b===b.slice(0,p).repeat(b.length/p))return b.slice(0,p);}}
const out = [];
for (let N = 1; N <= TOP; N++) {
  const full = N.toString(2), bits = primitive(full), L = bits.length, B = Array.from(bits, Number);
  let x = 0, n = 0;
  for (let i = 0; i < 40 * L; i++) { x = (2 * x + B[n % L]) % MOD; n++; }
  const x0 = x, p0 = n % L;
  const cnt = Array.from({ length: PLACES }, () => new Uint32Array(10));
  let len = 0;
  do {
    let v = x;
    for (let j = 0; j < PLACES; j++) { cnt[j][v % 10]++; v = (v - v % 10) / 10; }
    x = (2 * x + B[n % L]) % MOD; n++; len++;
  } while (!(x === x0 && n % L === p0));
  const gaps = cnt.map(c => Math.max(...c) - Math.min(...c));
  const low = cnt.map(c => c[0] + c[1] + c[2] + c[3] + c[4]), even = cnt.map(c => c[0] + c[2] + c[4] + c[6] + c[8]);
  // within the even digits, and within the odd digits, is the split equal?
  const evenLevel = cnt.map(c => new Set([c[0], c[2], c[4], c[6], c[8]]).size === 1), oddLevel = cnt.map(c => new Set([c[1], c[3], c[5], c[7], c[9]]).size === 1);
  out.push({ n: N, block: bits, len, gaps, low, even, evenLevel, oddLevel, last: Array.from(cnt[0]) });
}
process.stdout.write(JSON.stringify({ top: TOP, places: PLACES, fams: out }));
