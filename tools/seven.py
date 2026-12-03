"""Leans for The 7 14 21 (seven/).

The 369 reads a binary string with place k worth 3k (3, 6, 9, 12, ...). This is the same
idea with 7: place k worth 7k (7, 14, 21, 28, ...), plus the version with a 1 in front
(1, 7, 14, 21, ...). Both are a multiple of one number, the place sum W: the sum of the
positions that hold a 1. The 369 is 3 x W and the 7 14 21 is 7 x W.

Three things are measured on the primes from 4,097 to 2^24, against odd numbers weighted
by 1/ln(n) (so the thinning of primes with size doesn't count as a lean):
  1. the lean of each system by 2, 3, 9, 10 and 49, and the one prime whose multiples,
     when skipped, best reproduce it
  2. the same for a step of every size m from 2 to 9 (the lean of W by m)
  3. how W splits inside the multiples of 7, 31 and 127, against all numbers
  4. 127 against 137: the length of each one's echo, and the split inside its multiples

  python seven.py     (writes ../seven/data.js, window.SEVEN; takes a few minutes)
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
QS = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 41, 43, 73, 89, 127, 151, 257, 337]
KEEP = {q: odd % q != 0 for q in QS}

def dist(V, sel, m, w=None):
    c = np.bincount(V[sel] % m, weights=w, minlength=m)
    return c / c.sum()

def value(places):
    V = np.zeros(N, np.int32)
    for k in range(B):
        V += places[k] * bits[k]
    return V

def measure(V, mods):
    out = {}
    for m in mods:
        a = dist(V, P, m); b = dist(V, odd, m, wt)
        lean = float(np.max(np.abs(a - b)) * 100)
        best = (0.0, None)
        for q in QS:
            keep = KEEP[q]
            d = float(np.max(np.abs(dist(V, odd[keep], m, wt[keep]) - b)) * 100)
            if d > best[0]:
                best = (d, q)
        ok = best[1] is not None and best[0] >= 0.05 and best[0] >= 0.4 * lean
        out[str(m)] = {"lean": round(lean, 3), "driver": best[1] if ok else None,
                       "predicts": round(best[0], 3) if ok else None,
                       # the loudest candidate even when it's too faint to call a driver
                       "loudest": best[1], "loudest_predicts": round(best[0], 3)}
    return out

W = value([k + 1 for k in range(B)])
systems = [("three", [3 * (k + 1) for k in range(B)]),
           ("seven", [7 * (k + 1) for k in range(B)]),
           ("front", [1] + [7 * (k + 1) for k in range(B - 1)])]
rows = []
for key, places in systems:
    r = measure(value(places), (2, 3, 9, 10, 49))
    rows.append({"key": key, "places": places, "by": r})
    print(key, places[:6], {m: (r[m]["lean"], r[m]["driver"], r[m]["predicts"]) for m in r})

def factors(x):
    f, d = [], 2
    while d * d <= x:
        while x % d == 0:
            f.append(d); x //= d
        d += 1
    if x > 1:
        f.append(x)
    return sorted(set(f))

steps = []
for m in range(2, 10):
    r = measure(W, (m,))[str(m)]
    steps.append({"m": m, "mers": 2 ** m - 1, "factors": factors(2 ** m - 1), **r})
    print("step", m, 2 ** m - 1, r)

inside = []
big = n > 4096
for m, q in ((3, 7), (5, 31), (7, 127)):
    a = np.bincount(W[big] % m, minlength=m); a = a / a.sum()
    sel = big & (n % q == 0)
    c = np.bincount(W[sel] % m, minlength=m); c = c / c.sum()
    inside.append({"m": m, "q": q, "all": [round(float(x) * 100, 2) for x in a],
                   "mult": [round(float(x) * 100, 2) for x in c],
                   "gap": round(float(np.max(np.abs(c - a)) * 100), 2)})
    print("inside", m, q, inside[-1])

# 127 and 137 side by side: how long each one's echo is (the loop of the powers of two),
# and how W splits inside its multiples for every step that fits the echo
def echo(q):
    k, x = 1, 2 % q
    while x != 1:
        x = x * 2 % q; k += 1
    return k
special = []
for q in (127, 137):
    d = echo(q); fits = []
    sel = big & (n % q == 0)
    for m in [x for x in range(2, d + 1) if d % x == 0]:
        a = np.bincount(W[big] % m, minlength=m); a = a / a.sum()
        c = np.bincount(W[sel] % m, minlength=m); c = c / c.sum()
        fits.append({"m": m, "gap": round(float(np.max(np.abs(c - a)) * 100), 2)})
    special.append({"q": q, "bits": bin(q)[2:], "echo": d, "fits": fits, "multiples": int(sel.sum())})
    print("special", special[-1])

# what chance alone does to a by-49 lean at this many primes: shuffle-free estimate from the count
noise = round(float(100 * np.sqrt((1 / 7) * (6 / 7) / len(P)) * 2), 3)
out = {"bits": B, "primes": int(len(P)), "rows": rows, "steps": steps, "inside": inside, "special": special, "noise": noise}
dst = os.path.join(os.path.dirname(__file__), "..", "seven", "data.js")
os.makedirs(os.path.dirname(dst), exist_ok=True)
with open(dst, "w", encoding="utf8") as f:
    f.write("window.SEVEN=" + json.dumps(out, separators=(",", ":")) + ";\n")
print("primes", len(P), "noise", noise)
