"""Why the Mersenne predictions on The Death of Zero (deathzero/) miss slightly.

Same reading as mersenne_lean.py: place k is worth 3(k+1), so value = 3*W(n).
For 7, 31, 127 this measures, per remainder of W mod p:
  - the primes from 8,193 to 2^26
  - odd numbers skipping only the multiples of M = 2^p - 1 (the page's dots)
  - odd numbers skipping M and its partners (other factors of 2^(2p) - 1 and
    2^(3p) - 1 that lean), each number n counted 1/ln(n) to match how primes thin
and the lean of "odd numbers skipping M" for every length from 2^8 to 2^27.
Writes deathzero/gap.js (window.MERSGAP).
"""
import json, math, os
import numpy as np

B = 27
N = 1 << B
W = np.zeros(1, np.int16)
for k in range(B):
    W = np.concatenate([W, W + np.int16(k + 1)])
n = np.arange(N, dtype=np.int64)

N26 = 1 << 26
sieve = np.ones(N26, bool); sieve[:2] = False
for i in range(2, int(N26 ** .5) + 1):
    if sieve[i]:
        sieve[i * i::i] = False
sieve[:8193] = False
NPR = int(sieve.sum())

PARTNERS = {3: [73], 5: [11, 151], 7: []}
wt = np.zeros(N26)
wt[8193::2] = 1 / np.log(n[8193:N26:2])

def dev(c, p):
    s = c / c.sum()
    return [round(float(x), 4) for x in (s - 1 / p) * 100]

rows = []
for p in (3, 5, 7):
    M = (1 << p) - 1
    cls = W[:N26] % p
    primes = dev(np.bincount(cls[sieve], minlength=p), p)
    only = np.zeros(N26, bool); only[8193::2] = True; only[::M] = False
    skip1 = dev(np.bincount(cls[only], minlength=p), p)
    w2 = wt.copy()
    for q in [M] + PARTNERS[p]:
        w2[::q] = 0
    skip2 = dev(np.bincount(cls, weights=w2, minlength=p), p)
    rms = lambda a: round(math.sqrt(sum((x - y) ** 2 for x, y in zip(a, primes)) / p), 4)
    fade = []
    for b in range(8, B + 1):
        lim = 1 << b
        sel = np.zeros(lim, bool); sel[1::2] = True; sel[::M] = False
        c = np.bincount(W[:lim][sel] % p, minlength=p)
        fade.append(round(float(np.abs(c / c.sum() - 1 / p).max() * 100), 4))
    rows.append({"p": p, "M": M, "partners": PARTNERS[p], "primes": primes,
                 "skip1": skip1, "skip2": skip2, "miss1": rms(skip1), "miss2": rms(skip2),
                 "noise": round(100 * math.sqrt((1 / p) * (1 - 1 / p) / NPR), 4), "fade": fade})
    print(p, M, primes, skip1, skip2, rows[-1]["miss1"], rows[-1]["miss2"], rows[-1]["noise"])
    print("  fade", fade)

out = {"primes": NPR, "bits": 26, "fade_from": 8, "rows": rows}
dst = os.path.join(os.path.dirname(__file__), "..", "deathzero", "gap.js")
with open(dst, "w", encoding="utf8") as f:
    f.write("window.MERSGAP=" + json.dumps(out, separators=(",", ":")) + ";\n")
print("primes", NPR, "->", dst)
