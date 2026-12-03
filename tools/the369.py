"""Leans for The 369 (369/).

The 369 reads a binary string with place k worth 3(k+1): 3, 6, 9, 12, ...
A bump adds 1 to a place (12 -> 13). For no bump, one bump, and a bump every
2nd to 8th place, measure how the primes from 4,097 to 2^24 lean, by odd/even
and by 3, against odd numbers weighted by 1/ln(n) (so the thinning of primes
with size doesn't count as a lean), and find the one prime whose multiples,
when skipped, best reproduce each lean. Writes 369/data.js (window.T369).
"""
import json, os
import numpy as np

B = 24
N = 1 << B
n = np.arange(N, dtype=np.int64)
bits = [((n >> k) & 1).astype(np.int32) for k in range(B)]
sieve = np.ones(N, bool); sieve[:2] = False
for i in range(2, int(N ** .5) + 1):
    if sieve[i]:
        sieve[i * i::i] = False
P = np.nonzero(sieve)[0]; P = P[P > 4096]
odd = n[1::2]; odd = odd[odd > 4096]
wt = 1 / np.log(odd)
QS = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 41, 43, 73, 89, 127, 257]

def dist(V, sel, m, w=None):
    c = np.bincount(V[sel] % m, weights=w, minlength=m)
    return c / c.sum()

def measure(places):
    V = np.zeros(N, np.int32)
    for k in range(B):
        V += places[k] * bits[k]
    out = {}
    for m in (2, 3):
        a = dist(V, P, m); b = dist(V, odd, m, wt)
        lean = float(np.max(np.abs(a - b)) * 100)
        best = (0.0, None)
        for q in QS:
            keep = odd % q != 0
            d = float(np.max(np.abs(dist(V, odd[keep], m, wt[keep]) - b)) * 100)
            if d > best[0]:
                best = (d, q)
        ok = best[1] is not None and best[0] >= 0.05 and best[0] >= 0.4 * lean
        out[str(m)] = {"lean": round(lean, 3), "driver": best[1] if ok else None, "predicts": round(best[0], 3) if ok else None,
                       "primes": [round(float(x), 6) for x in a], "base": [round(float(x), 6) for x in b]}
    return out

plain = [3 * (k + 1) for k in range(B)]
systems = [("none", "no bump", plain), ("once", "one bump, at 13", [v + (1 if k == 3 else 0) for k, v in enumerate(plain)])]
for s in range(2, 9):
    systems.append((str(s), "a bump every %d places" % s, [v + (1 if (k + 1) % s == 0 else 0) for k, v in enumerate(plain)]))
rows = []
for key, label, places in systems:
    r = measure(places); rows.append({"key": key, "label": label, "by": r})
    print(key, places[:8], {m: (r[m]["lean"], r[m]["driver"], r[m]["predicts"]) for m in r})
out = {"bits": B, "primes": int(len(P)), "rows": rows}
dst = os.path.join(os.path.dirname(__file__), "..", "369", "data.js")
with open(dst, "w", encoding="utf8") as f:
    f.write("window.T369=" + json.dumps(out, separators=(",", ":")) + ";\n")
print("primes", len(P))
