"""The lean one length at a time, and what comes before what (deathzero/).

Places worth 3, 6, 9, 12 ...: the value's remainder by 9 is 0, 3 or 6, called a bin here.

1. By length. For every length from 3 to 48 bits this counts EXACTLY (by stepping through the
   bits, not by sampling) how the odd multiples of 7 that long share out over the three bins, and
   the same for the odd numbers that are not multiples of 7, which is what "skipping the 7s"
   predicts for the primes. Next to that, the primes themselves, measured up to 26 bits.

2. In order. Going from one odd number to the next, the bin never stays the same. It goes round
   0, 6, 3 with chance 5/7 and round 0, 3, 6 with chance 2/7: adding 2 flips the 2's place, and the
   second direction needs the carry to run through exactly 1, 4, 7 ... places, which has chance
   1/4 + 1/32 + 1/256 + ... = 2/7. This counts that, the same for odd numbers 4, 6, ... 14 apart,
   and checks that neighbouring primes with each gap follow the same shares.

  python deathzero_order.py     (writes ../deathzero/order.js, window.DZORDER; about a minute)
"""
import json, os
from fractions import Fraction
import numpy as np

TOP_EXACT = 48
B = 26; N = 1 << B

def exact(L):
    """L-bit odd numbers: counts by (multiple of 7 or not, bin)."""
    st = {(1 % 7, 1 % 3): 1}                          # bit 0 is a 1: adds 1 to the number, place 3 -> weight 1
    for k in range(1, L):
        nx = {}
        for (r, s), c in st.items():
            for bit in ((1,) if k == L - 1 else (0, 1)):
                key = ((r + bit * pow(2, k, 7)) % 7, (s + bit * (k + 1)) % 3)
                nx[key] = nx.get(key, 0) + c
        st = nx
    m7 = [st.get((0, s), 0) for s in range(3)]
    rest = [sum(c for (r, s2), c in st.items() if r and s2 == s) for s in range(3)]
    return m7, rest

by_len = []
for L in range(3, TOP_EXACT + 1):
    m7, rest = exact(L)
    # 4 bits has no odd multiple of 7 at all (9, 11, 13, 15), so its shares are left out
    by_len.append({"bits": L, "m7": [x / sum(m7) for x in m7] if sum(m7) else None, "skip7": [x / sum(rest) for x in rest],
                   "odd": [(a + b) / (sum(m7) + sum(rest)) for a, b in zip(m7, rest)], "m7_count": sum(m7)})

sieve = np.ones(N, bool); sieve[:2] = False
for i in range(2, int(N ** .5) + 1):
    if sieve[i]: sieve[i * i::i] = False
POP = np.array([bin(i).count("1") for i in range(1 << 13)], np.int16)
pop = lambda x: POP[x & 8191] + POP[(x >> 13) & 8191]
M1 = sum(1 << k for k in range(B) if (k + 1) % 3 == 1); M2 = sum(1 << k for k in range(B) if (k + 1) % 3 == 2)
cls = lambda X: ((pop(X & M1) + 2 * pop(X & M2)) % 3).astype(np.int8)
P = np.nonzero(sieve)[0].astype(np.int64); P = P[P > 7]
for row in by_len:
    L = row["bits"]
    if 8 <= L <= B:
        X = P[(P >= (1 << (L - 1))) & (P < (1 << L))]
        row["primes"] = (np.bincount(cls(X), minlength=3) / len(X)).tolist(); row["prime_count"] = int(len(X))
# the exact count agrees with a direct count where both exist
for L in (12, 18, 24):
    X = np.arange(7, 1 << L, 14, dtype=np.int64); X = X[X >= (1 << (L - 1))]
    assert np.allclose(np.bincount(cls(X), minlength=3) / len(X), by_len[L - 3]["m7"])

odd = np.arange(1, N, 2, dtype=np.int64); C = cls(odd).astype(np.int64)
cp = cls(P).astype(np.int64); g = np.diff(P)
gaps = []
for gap in range(2, 16, 2):
    h = gap // 2; st = np.bincount((C[h:] - C[:-h]) % 3, minlength=3) / (len(C) - h)
    fr = [Fraction(float(x)).limit_denominator(56) for x in st]
    assert sum(fr) == 1 and all(abs(float(f) - x) < 2e-5 for f, x in zip(fr, st)), (gap, st)
    k = g == gap; sp = np.bincount((cp[1:][k] - cp[:-1][k]) % 3, minlength=3) / int(k.sum())
    # order: same bin, round 0 3 6, round 0 6 3
    gaps.append({"gap": gap, "frac": [[f.numerator, f.denominator] for f in fr], "odd": st.tolist(),
                 "primes": sp.tolist(), "pairs": int(k.sum())})
    print(gap, [str(f) for f in fr], np.round(100 * sp, 2), int(k.sum()))
assert gaps[0]["frac"] == [[0, 1], [2, 7], [5, 7]]
allp = np.bincount((cp[1:] - cp[:-1]) % 3, minlength=3) / (len(cp) - 1); shp = np.bincount(cp, minlength=3) / len(cp)
out = {"top_exact": TOP_EXACT, "bits": B, "by_length": by_len, "gaps": gaps,
       "primes_next": allp.tolist(), "primes_independent": float((shp ** 2).sum()), "prime_count": int(len(P))}
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "deathzero", "order.js")
with open(dst, "w", encoding="utf8") as f:
    f.write("window.DZORDER=" + json.dumps(out, separators=(",", ":")) + ";\n")
for r in by_len:
    if r["bits"] in (3, 6, 9, 12, 13, 14, 21, 24, 26, 36, 48): print(r["bits"], np.round(100 * np.array(r["m7"] or [0, 0, 0]), 1), np.round(100 * np.array(r["skip7"]), 2), np.round(100 * np.array(r.get("primes", [0, 0, 0])), 2))
print("wrote", os.path.normpath(dst), os.path.getsize(dst))
