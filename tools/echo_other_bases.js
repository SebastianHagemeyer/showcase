// Does the echo rule carry over to other bases of the form 2 x q (q an odd prime)?
// Base 10 is 2 x 5. The claim tested here, for base B = 2q:
//   depth w = (times q divides the block's value) + (0 if the cycle of 2 mod q divides the block length, else 1 + times q divides the length)
//   past place w: even digits share equally, odd digits share equally, and
//   share of even digits at place j = 1/2 + D / q^(j-1-w),  D = Prob(r mod 2q^w < q^w) - 1/2
// The proof for base 10 needs 2 to run through every unit mod powers of q ("2 is a primitive root"). That holds for q = 3, 5, 11, 13
// and fails for q = 7 (2 comes back to 1 after only 3 steps mod 7).
//   node echo_other_bases.js > echo_other_bases.json
function primitive(b){for(let p=1;p<=b.length;p++){if(b.length%p===0&&b===b.slice(0,p).repeat(b.length/p))return b.slice(0,p);}}
const vq = (n, q) => { let c = 0; while (n % q === 0) { n /= q; c++; } return c; };
const out = [];
for (const [q, J, TOP] of [[3, 6, 1023], [5, 5, 1023], [11, 4, 255], [13, 4, 255], [7, 4, 255]]) {
  const B = 2 * q, MOD = B ** J; let ord = 1, t = 2 % q; while (t !== 1) { t = t * 2 % q; ord++; }
  let tested = 0, fails = 0, level = 0, echo = 0, skipped = 0; const bad = [];
  for (let N = 1; N <= TOP; N++) {
    const block = primitive(N.toString(2)), L = block.length, b = Array.from(block, Number), P = parseInt(block, 2);
    const w = vq(P, q) + (L % ord === 0 ? 0 : 1 + vq(L, q));
    if (w >= J) { skipped++; continue; }
    const m2 = 2 * q ** w, half = q ** w;
    let x = 0, n = 0; for (let i = 0; i < 40 * L; i++) { x = (2 * x + b[n % L]) % MOD; n++; }
    const x0 = x, p0 = n % L, cnt = Array.from({ length: J }, () => new Uint32Array(B)); let lowW = 0, len = 0;
    do { let v = x; for (let j = 0; j < J; j++) { cnt[j][v % B]++; v = (v - v % B) / B; } if (x % m2 < half) lowW++; x = (2 * x + b[n % L]) % MOD; n++; len++; } while (!(x === x0 && n % L === p0));
    const D2 = 2 * lowW - len; let ok = true;
    for (let j = w + 1; j <= J; j++) {
      const c = cnt[j - 1]; let ev = 0; const E = new Set(), O = new Set();
      for (let d = 0; d < B; d++) { if (d % 2 === 0) { ev += c[d]; E.add(c[d]); } else O.add(c[d]); }
      if (E.size !== 1 || O.size !== 1 || (2 * ev - len) * q ** (j - 1 - w) !== D2) ok = false;
    }
    tested++; if (!ok) { fails++; if (bad.length < 6) bad.push(N); } if (D2 === 0) level++; else echo++;
  }
  out.push({ base: B, q, cycle_of_2: ord, primitive_root: ord === q - 1, places: J, top: TOP, tested, fails, balanced: level, unbalanced: echo, too_deep_to_test: skipped, first_fails: bad });
}
console.log(JSON.stringify(out));
