// Counts how often each decimal digit 0-9 appears in the first N numbers of the
// 0101 family (1, 5, 21, 85, ...  x -> 4x + 1) and the 1010 family (2, 10, 42, ...  x -> 4x + 2).
// Prints running totals at the sizes listed in MARKS, as JSON, for the showcase page to embed:
// every digit (all), the leading digit of each number (first) and the final digit (last).
//
//   node count_families.js > counts.json
//
// Each number is held as 7-digit chunks. Rather than pulling out seven digits per chunk
// (3 billion digit steps per family at N = 100,000), every chunk is tallied as a
// 4-digit half and a 3-digit half, and those tallies are turned into digit counts
// only when a mark is reached.
const MARKS = [10000, 20000, 50000, 100000];
const N = MARKS[MARKS.length - 1];

function run(add, start) {
  const q = new Int32Array(Math.ceil((N * 0.60206 + 2) / 7) + 2);
  q[0] = start;
  let len = 1;
  const lo = new Float64Array(10000), hi = new Float64Array(1000); // tallies of full chunks
  const top = new Array(10).fill(0), last = new Array(10).fill(0);
  const first = new Array(10).fill(0); // leading digit of each number
  const out = {};
  for (let n = 1; n <= N; n++) {
    const t = len - 1;
    for (let i = 0; i < t; i++) { const v = q[i]; lo[v % 10000]++; hi[(v / 10000) | 0]++; }
    let v = q[t], lead = 0; do { lead = v % 10; top[lead]++; v = (v / 10) | 0; } while (v > 0);
    first[lead]++;
    last[q[0] % 10]++;
    if (MARKS.includes(n)) {
      const all = top.slice();
      for (let x = 0; x < 10000; x++) if (lo[x]) { let y = x; for (let j = 0; j < 4; j++) { all[y % 10] += lo[x]; y = (y / 10) | 0; } }
      for (let x = 0; x < 1000; x++) if (hi[x]) { let y = x; for (let j = 0; j < 3; j++) { all[y % 10] += hi[x]; y = (y / 10) | 0; } }
      out[n] = { all, first: first.slice(), last: last.slice() };
    }
    let c = add;
    for (let i = 0; i < len; i++) { const m = q[i] * 4 + c; q[i] = m % 10000000; c = (m / 10000000) | 0; }
    if (c) q[len++] = c;
  }
  return out;
}
const t0 = Date.now();
const res = { a: run(1, 1), b: run(2, 2) };
process.stderr.write("took " + (Date.now() - t0) + " ms\n");
process.stdout.write(JSON.stringify(res));
