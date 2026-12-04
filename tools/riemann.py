"""The Zeros Behind the Primes (page riemann/): Riemann's zeros read off the primes, with real numbers only.

1. The spike signal. For primes up to X, add one wave per prime power:
       F(t) = - sum of log p / sqrt(p^k) * cos(t * log p^k)  +  what plain size alone would give
   and the spikes sit on the zeros of the zeta function. Heights at the first zeros for X = 100 ... 10^7.
2. The balance tally: the Mobius count M(x) to 2^26, by bit length, and M(x) / sqrt(x) along the bit length.
3. The other way: score every number with the first K zeros and see how many of the top scores are prime.
4. Base notes: a base's note is 2 pi / ln(base). Where the zeros fall between two notes.
5. The anchor systems against the +1/-1 of a number (nothing).

  python riemann.py     (writes ../riemann/data.js; the zeros are kept in riemann_zeros.json, about 3 minutes
                         the first time; the whole run is about 10 minutes)
"""
import json, math, os, time
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); t0 = time.time()
KZ = 600
zf = os.path.join(HERE, "riemann_zeros.json")
if os.path.exists(zf) and len(json.load(open(zf))) >= KZ: G = np.array(json.load(open(zf))[:KZ])
else:
    from mpmath import zetazero, mp
    mp.dps = 15; G = np.array([float(zetazero(k).imag) for k in range(1, KZ + 1)]); json.dump([round(x, 6) for x in G.tolist()], open(zf, "w"))
print("%d zeros, the last at %.1f  (%.0fs)" % (KZ, G[-1], time.time() - t0), flush=True)
out = {"zeros": [round(x, 3) for x in G[:16].tolist()], "nzeros": KZ}

# ---- 1. the spike signal
NX = 10 ** 7; isp = np.ones(NX + 1, bool); isp[:2] = False
for q in range(2, int(NX ** .5) + 1):
    if isp[q]: isp[q * q::q] = False
primes = np.nonzero(isp)[0]
def powers(X):
    n, w = [], []
    for p in primes[primes <= X].tolist():
        q = p
        while q <= X: n.append(q); w.append(math.log(p) / math.sqrt(q)); q *= p
    return np.log(np.array(n, float)), np.array(w)
def signal(X, ts):
    ln, w = powers(X); o = np.zeros(len(ts))
    for i in range(0, len(ts), 100): o[i:i + 100] = -(np.cos(np.outer(ts[i:i + 100], ln)) * w).sum(1)
    s = 0.5 + 1j * ts
    return o + ((X ** s - 1) / s).real
T0, T1, DT = 5.0, 62.0, 0.02; ts = np.arange(T0, T1 + DT / 2, DT)
out["t0"], out["dt"] = T0, DT; out["spec"] = []
for X in (100, 1000, 10000, 100000, 1000000):
    F = signal(X, ts); pk = [i for i in range(1, len(F) - 1) if F[i] > F[i - 1] and F[i] > F[i + 1]]
    pk = sorted(sorted(pk, key=lambda i: -F[i])[:14]); found = [float(ts[i]) for i in pk]
    miss = max(min(abs(v - z) for z in G[:20]) for v in found)
    out["spec"].append({"x": X, "primes": int((primes <= X).sum()), "f": [round(float(v), 2) for v in F], "miss": round(miss, 2)})
    print("primes to %d: 14 loudest spikes at %s, worst miss %.2f" % (X, " ".join("%.2f" % v for v in found), miss), flush=True)
grow = []
for e in range(2, 8):
    h = signal(10 ** e, G[:6]); grow.append([10 ** e] + [round(float(v), 2) for v in h])
    print("spike heights, primes to 10^%d: %s" % (e, " ".join("%.2f" % v for v in h)))
steps = [[round(grow[i + 1][k] - grow[i][k], 2) for k in range(1, 7)] for i in range(len(grow) - 1)]
out["grow"] = grow; out["step"] = round(float(np.mean(steps)), 2); out["ln10"] = round(math.log(10), 2)
print("average climb per ten times more primes: %.2f (ln 10 = %.2f)   (%.0fs)" % (out["step"], math.log(10), time.time() - t0), flush=True)

# ---- 2. the balance tally
B = 26; N = 1 << B
isp = np.ones(N + 1, bool); isp[:2] = False
for q in range(2, int(N ** .5) + 1):
    if isp[q]: isp[q * q::q] = False
pr = np.nonzero(isp)[0]; del isp
mu = np.ones(N + 1, np.int8); lam = np.ones(N + 1, np.int8)
for p in pr.tolist():
    mu[p::p] *= -1; q = p
    while q <= N: lam[q::q] *= -1; q *= p
for p in pr[pr <= int(N ** .5)].tolist(): mu[p * p::p * p] = 0
mu[0] = 0; lam[0] = 0
M = np.cumsum(mu, dtype=np.int64)
out["tally"] = [[k, int(M[1 << k]), abs(int(M[1 << k])).bit_length()] for k in range(4, B + 1, 2)]
xs = np.arange(1, N + 1); r = M[1:] / np.sqrt(xs); big = xs > 1000
out["ratio_max"] = round(float(np.abs(r[big]).max()), 3); out["ratio_at"] = int(xs[big][np.abs(r[big]).argmax()]); out["bits"] = B
out["squarefree"] = round(float((mu != 0).mean()), 4)
bl = np.linspace(10, B, 2401); xi = np.minimum(np.round(2 ** bl).astype(np.int64), N); out["walk"] = [round(float(v), 3) for v in M[xi] / np.sqrt(xi)]
u = np.linspace(math.log(1000), math.log(N), 1 << 16); xu = np.exp(u).astype(np.int64); g = M[xu] / np.sqrt(xu); g = g - g.mean()
tt = np.arange(12, 45, 0.01); amp = np.abs((g[None, :] * np.exp(-1j * np.outer(tt, u))).sum(1))
pk = [i for i in range(1, len(amp) - 1) if amp[i] > amp[i - 1] and amp[i] > amp[i + 1]]; pk = sorted(pk, key=lambda i: -amp[i])
beats = []
for i in pk:                                    # keep the loudest beats that aren't a side ripple of a louder one
    if all(abs(tt[i] - b) > 1.2 for b in beats): beats.append(float(tt[i]))
    if len(beats) == 5: break
out["beats"] = [round(b, 2) for b in sorted(beats)]
out["bitwave"] = [round(2 * math.pi / (z * math.log(2)), 3) for z in G[:4].tolist()]
print("tally rows", out["tally"], "| biggest tally / root past 1,000: %.3f at %d | beats %s   (%.0fs)" % (out["ratio_max"], out["ratio_at"], out["beats"], time.time() - t0), flush=True)

# ---- 3. from the zeros back to the primes
out["back"] = []
for top in (100, 300, 1000):
    n = np.arange(2, top + 1); ln = np.log(n); P = set(int(x) for x in n if x <= NX and x in set(primes[primes <= top].tolist()))
    row = {"top": top, "primes": len(P), "hits": []}
    for k in (10, 30, 100, 300, 600):
        s = -(np.cos(np.outer(ln, G[:k]))).sum(1); best = set(n[np.argsort(-s)[:len(P)]].tolist()); row["hits"].append([k, len(best & P)])
    out["back"].append(row); print("back:", row)

# ---- 4. the notes of a base
out["notes"] = []
for b in (2, 3, 7, 11, 9, 6, 10):
    note = 2 * math.pi / math.log(b); f = (G / note) % 1; d = np.minimum(f, 1 - f)
    row = {"base": b, "note": round(note, 3), "near": int((d < 0.1).sum()), "mid": int((d > 0.4).sum()), "bins": np.bincount((f * 10).astype(int), minlength=10).tolist()}
    out["notes"].append(row); print("notes:", row)
out["notes_chance"] = KZ // 5

# ---- 5. the anchor systems against the +1/-1 of a number
def reading(left, right):
    o = np.zeros(N + 1, np.int64); x = np.arange(N + 1, dtype=np.int64); nb = np.zeros(N + 1, np.int64); y = x.copy()
    while y.any(): nb += y > 0; y >>= 1
    h = 3 * ((nb + 5) // 6)
    for hh in np.unique(h[1:]).tolist():
        m = h == hh; xm = x[m]; acc = np.zeros(len(xm), np.int64)
        for k in range(2 * hh):
            if k < hh: j = hh - 1 - k; v = right[j % 3] * 10 ** (j // 3)
            else: j = k - hh; v = -left[j % 3] * 10 ** (j // 3)
            acc += ((xm >> k) & 1) * v
        o[m] = acc
    return o
worst = 0; odd = (np.arange(N + 1) & 1) == 1
for name, l, rt, bal in (("-7 -5 -1 d 1 3 9", [1, 5, 7], [1, 3, 9], 0), ("-5 -3 -1 d 1 7 9", [1, 3, 5], [1, 7, 9], 4), ("7 8 9 d 1 2 3", [-9, -8, -7], [1, 2, 3], 15)):
    s = np.sign(reading(l, rt) - bal)
    for lab, w in (("Liouville", lam), ("Mobius", mu)):
        a = float((w * s)[1000:].sum() / math.sqrt((s[1000:] != 0).sum())); a2 = float((w * s * odd)[1000:].sum() / math.sqrt(((s != 0) & odd)[1000:].sum()))
        worst = max(worst, abs(a), abs(a2)); print("anchor %s x %s: %+.1f spreads, odd numbers only %+.1f" % (name, lab, a, a2), flush=True)
out["anchor_worst"] = round(worst, 1)
os.makedirs(os.path.join(HERE, "..", "riemann"), exist_ok=True)
with open(os.path.join(HERE, "..", "riemann", "data.js"), "w", encoding="utf-8") as fh: fh.write("window.RIEMANN=" + json.dumps(out, separators=(",", ":")) + ";\n")
print("wrote riemann/data.js  (%.0fs)" % (time.time() - t0))
