"""Leans for The 369 With a 1 (one369/).

Four place systems for a binary string: the plain 369 (3, 6, 9, 12, ...), the 369
with a 1 in front (1, 3, 6, 9, 12, ...), and two ways of handling the tens:
  method 1, restart at each ten:   1, 3, 6, 9, 13, 15, 18, 23, 25, 28, 33, ...
  method 2, don't count the ten:   1, 3, 6, 9, 13, 15, 18, 22, 24, 27, 31, 33, 36, ...
After 36 method 2 can be read two ways:
  2a steps +4, +2, +3 and moves one further if it lands on a ten: 41, 43, 46, 51, ...
  2b keeps counting +2, +3, +3 and never counts a ten:            39, 42, 45, 48, 51, ...
For the primes from 4,097 to 2^24, measure the lean of the value by 2, 3, 9 and 10
against odd numbers weighted by 1/ln(n), and the single prime whose multiples, when
skipped, best reproduce it. Writes one369/data.js (window.ONE369).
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
    for m in (2, 3, 9, 10):
        a = dist(V, P, m); b = dist(V, odd, m, wt)
        lean = float(np.max(np.abs(a - b)) * 100)
        best = (0.0, None)
        for q in QS:
            keep = odd % q != 0
            d = float(np.max(np.abs(dist(V, odd[keep], m, wt[keep]) - b)) * 100)
            if d > best[0]:
                best = (d, q)
        ok = best[1] is not None and best[0] >= 0.05 and best[0] >= 0.4 * lean
        out[str(m)] = {"lean": round(lean, 3), "driver": best[1] if ok else None, "predicts": round(best[0], 3) if ok else None}
    return out

plain = [3 * (k + 1) for k in range(B)]
m1 = [1, 3, 6, 9] + [d + x for d in range(10, 90, 10) for x in (3, 5, 8)]
m2 = [1, 3, 6, 9]; step = [4, 2, 3]; i = 0
while len(m2) < B:
    v = m2[-1] + step[i % 3]; i += 1
    if v % 10 == 0:
        v += 1
    m2.append(v)
def count_on(v, step):          # move on `step` numbers, not counting multiples of 10
    while step:
        v += 1
        if v % 10:
            step -= 1
    return v
m2b = [1, 3, 6, 9, 13]; i = 0
while len(m2b) < B:
    m2b.append(count_on(m2b[-1], (2, 3, 3)[i % 3])); i += 1
systems = [("plain", plain), ("front", [1] + plain[:B - 1]), ("m1", m1[:B]), ("m2a", m2), ("m2b", m2b)]
rows = []
for key, places in systems:
    r = measure(places); rows.append({"key": key, "places": places, "by": r})
    print(key, places[:12], {m: (r[m]["lean"], r[m]["driver"]) for m in r})
dst = os.path.join(os.path.dirname(__file__), "..", "one369", "data.js")
with open(dst, "w", encoding="utf8") as f:
    f.write("window.ONE369=" + json.dumps({"bits": B, "primes": int(len(P)), "rows": rows}, separators=(",", ":")) + ";\n")
print("primes", len(P))
