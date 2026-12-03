"""Leans for The Gap of 3 (gap3/).

Two place systems for a binary string: place k worth 3(k+1) (3, 6, 9, 12, ...),
and the same with the 8's place worth 13 instead of 12 (3, 6, 9, 13, 15, ...).
For every prime from 8,192 to 2^26, compare the share in each remainder of the
value by 9 and by 2 with all odd numbers, and with odd numbers that skip the
multiples of 7 or of 5. Writes gap3/data.js (window.GAP3).
"""
import json, os
import numpy as np

B = 26
N = 1 << B
n = np.arange(N, dtype=np.int64)
W = np.zeros(N, np.int32)
for k in range(B):
    W += ((k + 1) * ((n >> k) & 1)).astype(np.int32)
b3 = ((n >> 3) & 1).astype(np.int32)
sieve = np.ones(N, bool); sieve[:2] = False
for i in range(2, int(N ** .5) + 1):
    if sieve[i]:
        sieve[i * i::i] = False
P = np.nonzero(sieve)[0]; P = P[P > 8191]
odd = n[1::2]; odd = odd[odd > 8191]

def dist(V, sel, m):
    c = np.bincount(V[sel] % m, minlength=m)
    return c / c.sum()

out = {"bits": B, "primes": int(len(P)), "systems": []}
for name, V in (("12", 3 * W), ("13", 3 * W + b3)):
    sysd = {"name": name, "by": []}
    for m in (9, 2):
        base = dist(V, odd, m)
        used = [r for r in range(m) if base[r] > 0]
        row = {"m": m, "rem": used}
        for key, sel in (("primes", P), ("odd", odd), ("skip7", odd[odd % 7 != 0]), ("skip5", odd[odd % 5 != 0])):
            d = dist(V, sel, m)
            row[key] = [round(float(d[r]), 7) for r in used]
        dev = lambda k: round(float(max(abs(a - b) for a, b in zip(row[k], row["odd"])) * 100), 3)
        row["lean"] = {k: dev(k) for k in ("primes", "skip7", "skip5")}
        sysd["by"].append(row)
        print(name, m, row["lean"])
    out["systems"].append(sysd)
dst = os.path.join(os.path.dirname(__file__), "..", "gap3", "data.js")
with open(dst, "w", encoding="utf8") as f:
    f.write("window.GAP3=" + json.dumps(out, separators=(",", ":")) + ";\n")
print("primes", len(P))
