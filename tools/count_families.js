// Counts how often each decimal digit 0-9 appears in the first N numbers of a family,
// and prints running totals at the sizes in MARKS as JSON for the showcase pages to embed:
// every digit (all), the leading digit of each number (first), the final digit (last)
// and the digit before the final one (second, counted only for numbers of two digits or more).
//
//   node count_families.js holy > counts.json      the Holy 1010 page
//   node count_families.js 67   > counts.json      the 67 families page
//   node count_families.js 111000 > counts.json    the 111000 families page
//   node count_families.js 101  > counts.json     the 1null1 families page
//   node count_families.js 666  > counts.json     the 666 families page
//   node count_families.js fib  > counts.json     the Fibonacci families page
//   node count_families.js prime > counts.json    the prime family (a 1 on every prime row) and its mirror
//
// A family is a few starting numbers, then a rule "multiply by mul, add add" (add can be negative).
//   0101:  1, then x -> 4x + 1        1, 5, 21, 85, 341...
//   1010:  2, then x -> 4x + 2        2, 10, 42, 170, 682...
//   97s:   1, 3, 7, then x -> 2x - 1  13, 25, 49, 97, 193...   binary 11 0...0 1
//   67s:   1, 3, 7, then x -> 2x - 3  11, 19, 35, 67, 131...   binary 1 0...0 11
//   1null1s:  1, 3, then x -> 2x - 1     5, 9, 17, 33, 65...      binary 1 0...0 1
//   0110s: 0, 0, then x -> 2x + 2     2, 6, 14, 30, 62...      binary 0 1...1 0
// A family can also be several threads taken in turn (seeds), each following the same rule:
//   000111s: seeds 1, 3, 7,   x -> 64x + 7    1, 3, 7, 71, 199, 455, 4551...
//   111000s: seeds 8, 24, 56, x -> 64x + 56   8, 24, 56, 568, 1592, 3640...
//
// A family can also be read off a repeating bit pattern, adding one bit on the RIGHT each time
// (bits). Number n is the first n bits of the pattern repeated for ever:
//   666s: bits 1010011010   1, 2, 5, 10, 20, 41, 83, 166, 333, 666, 1333...
//   357s: bits 0101100101   0, 1, 2, 5, 11, 22, 44, 89, 178, 357, 714...
//
// The Fibonacci families add one bit on the right per number too, but the pattern never repeats
// (fib): number n gets a 1 when n is a Fibonacci number (fib: 1), or when it is not (fib: 0).
//   Fibonacci:  1, 3, 7, 14, 29, 58, 116, 233, 466...
//   its mirror: 0, 0, 0, 1, 2, 5, 11, 22, 45...
//
// Each number is held as 7-digit chunks. Rather than pulling out seven digits per chunk
// (billions of digit steps at N = 100,000), every chunk is tallied as a 4-digit half and a
// 3-digit half, and those tallies are turned into digit counts only when a mark is reached.
const SETS = {
  holy: { a: { start: [1], mul: 4, add: 1 }, b: { start: [2], mul: 4, add: 2 } },
  67: { a: { start: [1, 3, 7], mul: 2, add: -1 }, b: { start: [1, 3, 7], mul: 2, add: -3 } },
  111000: { a: { seeds: [1, 3, 7], mul: 64, add: 7 }, b: { seeds: [8, 24, 56], mul: 64, add: 56 } },
  101: { a: { start: [1, 3], mul: 2, add: -1 }, b: { start: [0, 0], mul: 2, add: 2 } },
  666: { a: { start: [1], mul: 2, bits: "1010011010" }, b: { start: [0], mul: 2, bits: "0101100101" } },
  fib: { a: { start: [1], mul: 2, fib: 1 }, b: { start: [0], mul: 2, fib: 0 } },
  prime: { a: { start: [0], mul: 2, prime: 1 }, b: { start: [1], mul: 2, prime: 0 } },
};
const MARKS = [10000, 20000, 50000, 100000];
const ISPRIME = new Uint8Array(200001).fill(1); ISPRIME[0] = ISPRIME[1] = 0;
for (let i = 2; i * i <= 200000; i++) if (ISPRIME[i]) for (let j = i * i; j <= 200000; j += i) ISPRIME[j] = 0;
const FIBS = new Set(); for (let x = 1, y = 2; x <= 200000; [x, y] = [y, x + y]) FIBS.add(x);
const N = MARKS[MARKS.length - 1];
const B = 10000000;

function run(f) {
  const threads = f.seeds ? f.seeds.length : 1;
  const size = Math.ceil(((N / threads) * Math.log10(f.mul) + 8) / 7) + 2;
  const Q = [], LEN = [];
  for (let t = 0; t < threads; t++) { Q.push(new Int32Array(size)); LEN.push(1); }
  const lo = new Float64Array(10000), hi = new Float64Array(1000); // tallies of full chunks
  const top = new Array(10).fill(0), first = new Array(10).fill(0), last = new Array(10).fill(0), second = new Array(10).fill(0);
  const opening = f.seeds ? f.seeds : f.start; // the numbers given outright before the rule takes over
  const out = {};
  for (let n = 1; n <= N; n++) {
    const ti = (n - 1) % threads, q = Q[ti];
    let len = LEN[ti];
    if (n <= opening.length) { q.fill(0); q[0] = opening[n - 1]; len = 1; }
    else {
      let c = f.bits ? Number(f.bits[(n - 1) % f.bits.length]) : f.fib !== undefined ? (FIBS.has(n) ? f.fib : 1 - f.fib) : f.prime !== undefined ? (ISPRIME[n] ? f.prime : 1 - f.prime) : f.add;
      for (let i = 0; i < len; i++) { const m = q[i] * f.mul + c; c = Math.floor(m / B); q[i] = m - c * B; }
      if (c > 0) q[len++] = c;
    }
    LEN[ti] = len;
    const t = len - 1;
    for (let i = 0; i < t; i++) { const v = q[i]; lo[v % 10000]++; hi[(v / 10000) | 0]++; }
    let v = q[t], lead = 0; do { lead = v % 10; top[lead]++; v = (v / 10) | 0; } while (v > 0);
    first[lead]++;
    last[q[0] % 10]++;
    if (len > 1 || q[0] >= 10) second[((q[0] / 10) | 0) % 10]++;
    if (MARKS.includes(n)) {
      const all = top.slice();
      for (let x = 0; x < 10000; x++) if (lo[x]) { let y = x; for (let j = 0; j < 4; j++) { all[y % 10] += lo[x]; y = (y / 10) | 0; } }
      for (let x = 0; x < 1000; x++) if (hi[x]) { let y = x; for (let j = 0; j < 3; j++) { all[y % 10] += hi[x]; y = (y / 10) | 0; } }
      out[n] = { all, first: first.slice(), last: last.slice(), second: second.slice() };
    }
  }
  return out;
}
const set = SETS[process.argv[2] || "holy"];
if (!set) { process.stderr.write("usage: node count_families.js holy|67|111000\n"); process.exit(1); }
const t0 = Date.now();
const res = { a: run(set.a), b: run(set.b) };
process.stderr.write("took " + (Date.now() - t0) + " ms\n");
process.stdout.write(JSON.stringify(res));
