"""Do primes look different from look-alikes when read through the jazz row? (jazz/)

Look-alikes: odd numbers with no prime factor up to 1,000 that are not prime. Compared inside narrow
slices of the number line (same length, same first 6 bits after the leading 1), so size can't fake a gap.
The header 1 4 7 3 6 2 5 repeats along the bits. Four readings: header from the last bit, header from
the leading bit, the fold (both added), and the difference. Each by 2, 3, 7, 9 and 10.

  python jazz_look.py 28          2^21 to 2^28, with 12 shuffles for the chance line (about 6 minutes)
  python jazz_look.py 30 29 0     fresh numbers 2^28 to 2^30, no shuffles (about a minute, needs a few GB)
"""
import numpy as np, time, sys
B = int(sys.argv[1]) if len(sys.argv) > 1 else 28
N = 1 << B; Hn = N // 2; t0 = time.time(); ROUGH = 1000; LMIN = int(sys.argv[2]) if len(sys.argv) > 2 else 22
isp = np.ones(Hn, bool); isp[0] = False; rough = np.ones(Hn, bool); rough[0] = False
for q in range(3, int(N ** .5) + 1, 2):
    if isp[(q - 1) // 2]:
        isp[(q * q - 1) // 2::q] = False
        if q <= ROUGH: rough[(q - 1) // 2::q] = False
lo = (1 << (LMIN - 1)) // 2
P = 2 * (np.nonzero(isp[lo:])[0].astype(np.int64) + lo) + 1
C = 2 * (np.nonzero(rough[lo:] & ~isp[lo:])[0].astype(np.int64) + lo) + 1
del isp, rough
print("primes %d, look-alikes %d, 2^%d to 2^%d, %.0fs" % (len(P), len(C), LMIN - 1, B, time.time() - t0), flush=True)
X = np.concatenate([P, C]); isP = np.zeros(len(X), bool); isP[:len(P)] = True
L = np.floor(np.log2(X)).astype(np.int64) + 1
strat = (L - LMIN) * 64 + ((X >> (L - 7)) & 63); S = (B - LMIN + 1) * 64
CY = [1, 4, 7, 3, 6, 2, 5]; HB = (B + 1) // 2; a = np.arange(1 << HB)
def table(place):                                  # place(k) for bit k -> two half tables
    lo_ = sum(place(k) * ((a >> k) & 1) for k in range(HB)).astype(np.int32)
    hi_ = sum(place(k + HB) * ((a >> k) & 1) for k in range(HB)).astype(np.int32)
    return lo_, hi_
def read(place_for_len):
    V = np.zeros(len(X), np.int32)
    for ln in range(LMIN, B + 1):
        k = L == ln; lo_, hi_ = table(place_for_len(ln)); x = X[k]
        V[k] = lo_[x & ((1 << HB) - 1)] + hi_[x >> HB]
    return V
R = {"header from the last bit":    read(lambda ln: (lambda k: CY[k % 7])),
     "header from the leading bit": read(lambda ln: (lambda k: CY[(ln - 1 - k) % 7] if k < ln else 0))}
R["fold (both added)"] = R["header from the last bit"] + R["header from the leading bit"]
R["difference (forwards - backwards)"] = R["header from the leading bit"] - R["header from the last bit"] + 400
def zmax(cls, K, lab):
    hp = np.bincount(strat[lab] * K + cls[lab], minlength=S * K).reshape(S, K).astype(float)
    hc = np.bincount(strat[~lab] * K + cls[~lab], minlength=S * K).reshape(S, K).astype(float)
    n1, n2 = hp.sum(1), hc.sum(1); ok = (n1 >= 50) & (n2 >= 50); w = n1[ok] / n1[ok].sum()
    p = hp[ok] / n1[ok, None]; q = hc[ok] / n2[ok, None]; pool = (hp[ok] + hc[ok]) / (n1[ok] + n2[ok])[:, None]
    d = (w[:, None] * (p - q)).sum(0); var = ((w ** 2)[:, None] * pool * (1 - pool) * (1 / n1[ok] + 1 / n2[ok])[:, None]).sum(0)
    used = (w[:, None] * p).sum(0) > 1e-4
    z = np.abs(d[used]) / np.sqrt(np.maximum(var[used], 1e-30)); return float(z.max())
tests = [(name, m, (V % m).astype(np.int64)) for name, V in R.items() for m in (2, 3, 7, 9, 10)]
real = []
for name, m, cls in tests:
    z = zmax(cls, m, isP); real.append(z); print("  %-36s by %2d: %.1f spreads" % (name, m, z), flush=True)
print("biggest of %d: %.1f spreads (%.0fs)" % (len(real), max(real), time.time() - t0), flush=True)
# chance line: shuffle who is 'prime' inside each size slice, keep the counts
rng = np.random.default_rng(1); order0 = np.argsort(strat, kind="stable"); st_sorted = strat[order0]
bounds = np.searchsorted(st_sorted, np.arange(S + 1)); nP = np.bincount(strat[isP], minlength=S)
mx = []
for rep in range(int(sys.argv[3]) if len(sys.argv) > 3 else 12):
    key = rng.random(len(X)); o = np.lexsort((key, strat)); lab = np.zeros(len(X), bool)
    pos = np.arange(len(X)) - np.repeat(bounds[:-1], np.diff(bounds))
    lab[o] = pos < np.repeat(nP, np.diff(bounds))
    mx.append(max(zmax(cls, m, lab) for _, m, cls in tests))
mx = sorted(mx) or [0]; print("shuffled 12 times, biggest each time:", " ".join("%.1f" % v for v in mx))
print("total %.0fs" % (time.time() - t0))
