"""Mersenne leans for The Death of Zero (deathzero/).

Read a binary string with place k worth 3(k+1), so the value is 3*W(n) with
W(n) = sum of (k+1) over the set bits. For p = 3, 5, 7, 11 compare the share of
primes in each class of W mod p with the share of odd numbers that skip the
multiples of M = 2^p - 1, and with the multiples of M themselves.
Writes deathzero/mersenne.js (window.MERSENNE).
"""
import json, os
import numpy as np

B = 26
N = 1 << B
n = np.arange(N, dtype=np.int64)
W = np.zeros(N, np.int32)
for k in range(B):
    W += ((k + 1) * ((n >> k) & 1)).astype(np.int32)
sieve = np.ones(N, bool); sieve[:2] = False
for i in range(2, int(N ** .5) + 1):
    if sieve[i]:
        sieve[i * i::i] = False
P = np.nonzero(sieve)[0]
P = P[P > 8191]
odd = n[1::2]

def share(sel, m):
    c = np.bincount(W[sel] % m, minlength=m)
    return [round(float(x), 7) for x in c / c.sum()]

def bitw(x):
    w = k = 0
    while x:
        if x & 1: w += k + 1
        x >>= 1; k += 1
    return w

rows = []
for p in (3, 5, 7, 11):
    M = (1 << p) - 1
    exact = all(bitw(M * m) % p == 0 for m in range(1, (1 << p) + 1))
    rows.append({"p": p, "M": M, "exact": exact,
                 "primes": share(P, p),
                 "nomult": share(odd[odd % M != 0], p),
                 "mult": share(odd[odd % M == 0], p)})
    print(p, M, exact, rows[-1]["primes"][:3], rows[-1]["nomult"][:3])

out = {"bits": B, "primes": int(len(P)), "from": 8192, "rows": rows}
dst = os.path.join(os.path.dirname(__file__), "..", "deathzero", "mersenne.js")
with open(dst, "w", encoding="utf8") as f:
    f.write("window.MERSENNE=" + json.dumps(out, separators=(",", ":")) + ";\n")
print("primes", len(P), "->", dst)
