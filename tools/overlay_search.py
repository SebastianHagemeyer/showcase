"""Figures for Overlays (overlay/): does sliding or subtracting family pictures ever fit the primes?

Every odd number below 2^23. A "layer" is the set of numbers that end at one ending of the plain 369 or
of 3 6 9 13, read with the 1 at the end. Two searches, both on the 22-bit numbers only:

  slide     the layer slid over by k squares (the square of number n shows the layer's answer for n + 2k)
  subtract  a 3 6 9 13 layer with a second layer, slid by k, taken away

for every k from -2048 to 2048. The gap is the share of primes inside the green less the share outside.
The score is the gap over its luck (one standard error); the luckiest of a few thousand tries scores
about 4, of a few hundred thousand about 5. The best of each search is then measured on the 23-bit
numbers, which the search never saw, and again with every multiple of 3, 5, 7, 11 and 13 removed.

  python overlay_search.py     (writes ../overlay/data.js, window.OVERLAY)
"""
import json, math, os
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
K = 23; TOP = 1 << K; S = 2048
sv = np.ones(TOP, dtype=bool); sv[:2] = False
for i in range(2, int(TOP ** .5) + 1):
    if sv[i]: sv[i * i::i] = False
n = np.arange(1, TOP, 2, dtype=np.int64); pr = sv[n].astype(np.float64); N = len(n)
bl = np.zeros(N, dtype=np.int64); v = n.copy()
while v.any(): bl += (v > 0); v >>= 1
cop = np.ones(N, dtype=bool)
for p in (3, 5, 7, 11, 13): cop &= (n % p != 0)
copf = cop.astype(np.float64); prc = pr * copf; ones = np.ones(N)

def layers(name, place):
    pl = np.array([place(k) for k in range(K + 2)], dtype=np.int64); R = np.zeros(N, dtype=np.int64)
    for j in range(1, K): R += pl[j - 1] * ((n >> j) & 1)
    R += pl[bl - 1]
    def step(x):
        L = x.bit_length(); s = (x >> 1) + ((x & 1) << (L - 1)); return sum(place(k) for k in range(L) if s >> k & 1)
    for t in (12345, 99999, 4000001, 8388607): assert R[t // 2] == step(t)
    home = {}
    def end(x):
        path = []
        while x not in home and x not in path: path.append(x); x = step(x)
        if x in home: e = home[x]
        else:
            loop = path[path.index(x):]; e = min(loop)
            for y in loop: home[y] = e
        for y in path: home.setdefault(y, e)
        return e
    ur, inv = np.unique(R, return_inverse=True); E = np.array([end(int(x)) for x in ur])[inv]
    return {(name, int(e)): (E == e).astype(np.float64) for e in np.unique(E) if (E == e).mean() >= 0.02}

LAY = {}
LAY.update(layers("3 6 9 13", lambda k: 3 * (k + 1) + (k == 3)))
LAY.update(layers("3 6 9 12", lambda k: 3 * (k + 1)))
SETS = {"search": (1 << 20, 1 << 21), "fresh": ((1 << 21) + S, N - S)}      # the 22-bit and the 23-bit numbers

def xc(G, P, a, b):
    """for every slide k: sum over squares i in a..b of P[i] * G[i + k]"""
    m = b - a; L = 1 << int(math.ceil(math.log2(m + 2 * S + 2))); g = np.zeros(L); g[:m + 2 * S] = G[a - S:b + S]
    return np.fft.irfft(np.fft.rfft(g) * np.conj(np.fft.rfft(P[a:b], L)), L)[:2 * S + 1]

def gaps(inside_primes, inside_count, all_primes, all_count):
    """the gap and its score for every slide; a slide that leaves under 2% of the squares green, or over 98%, is skipped"""
    out_c = all_count - inside_count; q = all_primes / all_count
    ok = (inside_count > 0.02 * all_count) & (out_c > 0.02 * all_count)
    ic = np.where(ok, inside_count, 1.0); oc = np.where(ok, out_c, 1.0)
    gap = np.where(ok, (inside_primes / ic - (all_primes - inside_primes) / oc) * 100, 0.0)
    return gap, np.where(ok, gap / (np.sqrt(q * (1 - q) * (1 / ic + 1 / oc)) * 100), 0.0)

def measure(A, B, which, control):
    """A is None for a plain slide of B; otherwise A with slid B taken away"""
    a, b = SETS[which]; P = prc if control else pr; W = copf if control else ones
    if A is None:
        return gaps(xc(B, P, a, b), xc(B, W, a, b), P[a:b].sum(), W[a:b].sum())
    PA = P * A; WA = W * A
    return gaps(PA[a:b].sum() - xc(B, PA, a, b), WA[a:b].sum() - xc(B, WA, a, b), P[a:b].sum(), W[a:b].sum())

def search(pairs, label):
    rows = []
    for A, B in pairs:
        g, z = measure(LAY[A] if A else None, LAY[B], "search", False)
        gf, zf = measure(LAY[A] if A else None, LAY[B], "fresh", False)
        gc, zc = measure(LAY[A] if A else None, LAY[B], "search", True)
        gcf, zcf = measure(LAY[A] if A else None, LAY[B], "fresh", True)
        k = int(np.argmax(np.abs(z))); kc = int(np.argmax(np.abs(zc)))
        rows.append({"a": list(A) if A else None, "b": list(B), "slide": k - S, "gap": round(float(g[k]), 2), "score": round(float(abs(z[k])), 1),
                     "fresh": round(float(gf[k]), 2), "fresh_score": round(float(zf[k]), 1), "none": round(float(g[S]), 2),
                     "c_slide": kc - S, "c_gap": round(float(gc[kc]), 2), "c_score": round(float(abs(zc[kc])), 1),
                     "c_fresh": round(float(gcf[kc]), 2), "c_fresh_score": round(float(zcf[kc]), 1)})
    rows.sort(key=lambda r: -r["score"])
    tries = len(pairs) * (2 * S + 1)
    kept = sum(1 for r in rows if r["gap"] * r["fresh"] > 0 and abs(r["fresh_score"]) >= 2)
    print(label, "| tries", tries, "| best", rows[0], "| keep their sign and stand clear of luck on fresh numbers:", kept, "of", len(rows))
    return {"tries": tries, "rows": rows, "kept": kept,
            "c_best_score": max(r["c_score"] for r in rows), "c_fresh_clear": sum(1 for r in rows if abs(r["c_fresh_score"]) >= 2)}

names = sorted(LAY)
slide = search([(None, B) for B in names], "slide")
sub = search([(A, B) for A in names if A[0] == "3 6 9 13" for B in names], "subtract")
out = {"numbers": N, "top": TOP, "slides": 2 * S + 1, "base": round(float(pr[SETS["search"][0]:SETS["search"][1]].mean() * 100), 1),
       "layers": [list(x) for x in names], "slide": slide, "subtract": sub}
with open(os.path.join(HERE, "..", "overlay", "data.js"), "w", encoding="utf-8") as fh:
    fh.write("window.OVERLAY=" + json.dumps(out, separators=(",", ":")) + ";\n")
print("layers", names)
for r in sub["rows"][:12]: print(r)
