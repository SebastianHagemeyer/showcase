"""Avoiding the 10 or the 5 (and the tens removed): can these registers tell a prime from a look-alike? Adapted from showcase-gap lookalike_allfams.py.
(was: Every 369 family in every line-up: can any of them tell a prime from a look-alike, or say whether the
next candidate after a prime is prime?  Candidates = odd numbers with no factor up to 1,000."""
import numpy as np, math, time, sys
B = int(sys.argv[1]) if len(sys.argv) > 1 else 28
N = 1 << B; H = N // 2; t0 = time.time(); ROUGH = 1000; LMIN = 22
isp = np.ones(H, bool); isp[0] = False; rough = np.ones(H, bool); rough[0] = False
for q in range(3, int(N ** .5) + 1, 2):
    if isp[(q - 1) // 2]:
        isp[(q * q - 1) // 2::q] = False
        if q <= ROUGH: rough[(q - 1) // 2::q] = False
lo = (1 << (LMIN - 1)) // 2
ri = np.nonzero(rough[lo:])[0] + lo; R = 2 * ri.astype(np.int64) + 1; RP = isp[ri]; del isp, rough
print("candidates %d, primes %d, look-alikes %d, from 2^%d to 2^%d" % (len(R), RP.sum(), (~RP).sum(), LMIN - 1, B), flush=True)
NP = B + 4
def avoid10(lead, start, m=10):                         # up 3, or up 2 when 3 would land on a multiple of m
    a = list(lead); x = start
    while len(a) < NP: a.append(x); x += 2 if (x + 3) % m == 0 else 3
    return a
def notens():
    a = [1]; n = 0; c = 0
    while len(a) < NP:
        n += 1
        if n % 10: c += 1; (a.append(n) if c % 3 == 0 else None)
    return a
FAMS = [("1 4 7 9 12", avoid10([], 1)), ("1 3 ... 27 29", avoid10([1], 3)), ("1 3 6 9 13 16", notens()),
        ("5s: 1 3 6 9 12 14", avoid10([1], 3, 5)), ("5s: 1 4 7 9 12 14", avoid10([], 1, 5))]
for f, p in FAMS: print(f, p[:14])
LINE = ["usual", "binary's 1 at the end", "family's first place at the end"]
def step(x, pl, mode):
    L = x.bit_length(); b = [x >> k & 1 for k in range(L)]; v = pl[:L]
    if mode == 1: b = b[1:] + b[:1]
    if mode == 2: v = v[1:] + v[:1]
    return sum(p for p, q in zip(v, b) if q)
HB = 14; a = np.arange(1 << HB); MASK = (1 << HB) - 1
L = np.floor(np.log2(R)).astype(np.int64) + 1
strat = (L - LMIN) * 64 + ((R >> (L - 7)) & 63); S = int(strat.max()) + 1
SHUF = int(sys.argv[2]) if len(sys.argv) > 2 else 0        # calibration: shuffle which numbers are prime inside each size slice
if SHUF:
    rng = np.random.default_rng(SHUF); o = np.argsort(strat, kind="stable"); b = np.searchsorted(strat[o], np.arange(S + 1))
    RP = RP.copy()
    for j in range(S):
        seg = o[b[j]:b[j + 1]]; RP[seg] = rng.permutation(RP[seg])
    print("CALIBRATION RUN: primes shuffled at random within each slice (seed %d)" % SHUF, flush=True)
def values(pl, mode):
    PL = np.array(pl, np.int64)
    w = [pl[k] for k in range(B)] if mode == 0 else [0] + [pl[k - 1] for k in range(1, B)] if mode == 1 else [pl[k + 1] for k in range(B)]
    tl = sum(w[k] * ((a >> k) & 1) for k in range(HB)).astype(np.int64); th = sum(w[k + HB] * ((a >> k) & 1) for k in range(B - HB)).astype(np.int64)
    V = tl[R & MASK] + th[R >> HB]
    if mode == 1: V = V + PL[L - 1]                       # the 1's bit (always on for odd numbers) sits on the top place
    if mode == 2: V = V - PL[L] + PL[0]                   # the top bit sits on the first place instead of its own
    return V
def endings(pl, mode, top):
    home = {}; out = np.zeros(top + 1, np.int64); ids = {}
    for v in range(1, top + 1):
        path = []; x = v
        while x not in home and x not in path: path.append(x); x = step(x, pl, mode)
        if x in home: key = home[x]
        else:
            cyc = path[path.index(x):]; key = (min(cyc), len(cyc))
            for y in cyc: home[y] = key
        for y in path: home.setdefault(y, key)
        out[v] = ids.setdefault(home[v], len(ids))
    return out, [("%d" % k[0] if k[1] == 1 else "loop@%d" % k[0]) for k in ids]
def two_sample(cp, cc, sp, sc, K):                        # primes against look-alikes, matched slice by slice
    hp = np.bincount(sp * K + cp, minlength=S * K).reshape(S, K).astype(float); hc = np.bincount(sc * K + cc, minlength=S * K).reshape(S, K).astype(float)
    n1, n2 = hp.sum(1), hc.sum(1); ok = (n1 >= 50) & (n2 >= 50); w = n1[ok] / n1[ok].sum()
    p = hp[ok] / n1[ok, None]; q = hc[ok] / n2[ok, None]; pool = (hp[ok] + hc[ok]) / (n1[ok] + n2[ok])[:, None]
    d = (w[:, None] * (p - q)).sum(0); var = ((w ** 2)[:, None] * pool * (1 - pool) * (1 / n1[ok] + 1 / n2[ok])[:, None]).sum(0)
    use = ((w[:, None] * p).sum(0) > 2e-4) & (var > 0)
    if not use.any(): return np.zeros(1), 0.0
    return np.abs(d[use] / np.sqrt(var[use])), 100 * np.abs(d[use]).max()
i_ = np.nonzero(RP[:-1])[0]; y = RP[i_ + 1].astype(float); st2 = strat[i_ + 1]
ns = np.bincount(st2, minlength=S).astype(float); ps = np.bincount(st2, weights=y, minlength=S) / np.maximum(ns, 1)
def next_test(cat, K):                                    # after a prime: is the very next candidate prime, by group
    nsk = np.bincount(st2 * K + cat, minlength=S * K).reshape(S, K).astype(float); ysk = np.bincount(st2 * K + cat, weights=y, minlength=S * K).reshape(S, K)
    var = (nsk * (ps * (1 - ps))[:, None] * (1 - nsk / np.maximum(ns, 1)[:, None])).sum(0); d = (ysk - nsk * ps[:, None]).sum(0); n = nsk.sum(0); use = (n >= 2000) & (var > 0)
    if not use.any(): return np.zeros(1), 0.0
    return np.abs(d[use] / np.sqrt(var[use])), 100 * np.abs(d[use] / n[use]).max()
allz = []; rows = []; lab = []
for fname, pl in FAMS:
    for mode in range(3):
        V = values(pl, mode)
        chk = np.random.default_rng(1).integers(0, len(R), 200); assert all(int(V[j]) == step(int(R[j]), pl, mode) for j in chk)
        E, names = endings(pl, mode, int(V.max())); e = E[V]; K = len(names)
        shares = np.bincount(e[RP], minlength=K) / RP.sum(); order = np.argsort(-shares)
        zs = {}
        zs["ending"] = two_sample(e[RP], e[~RP], strat[RP], strat[~RP], K)
        for m in (2, 9, 10): zs["value by %d" % m] = two_sample((V % m)[RP], (V % m)[~RP], strat[RP], strat[~RP], m)
        col = ((R >> 1) & 31); zs["picture column (32 wide)"] = two_sample(col[RP], col[~RP], strat[RP], strat[~RP], 32)
        zs["next: prime's ending"] = next_test(e[i_], K)
        zs["next: ending to ending"] = next_test(e[i_] * K + e[i_ + 1], K * K)
        zs["next: value by 9"] = next_test((V % 9)[i_], 9)
        best = max(zs, key=lambda k: zs[k][0].max()); groups = sum(len(v[0]) for v in zs.values()); allz += [float(z) for v in zs.values() for z in v[0]]; lab += ['%s | %s | %s' % (fname, LINE[mode], k) for k, v in zs.items() for z in v[0]]
        rows.append((fname, LINE[mode], zs["ending"][0].max(), zs["next: prime's ending"][0].max(), zs[best][0].max(), best, groups))
        print("%-11s %-32s endings: %s" % (fname, LINE[mode], ", ".join("%s %.1f%%" % (names[k], 100 * shares[k]) for k in order[:5] if shares[k] > 0.0005)))
        print("     primes vs look-alikes on the ending: %.1f spreads (%.3f pts) | ending -> next candidate prime: %.1f spreads (%.3f pts) | biggest of %d groups: %.1f (%s)"
              % (zs["ending"][0].max(), zs["ending"][1], zs["next: prime's ending"][0].max(), zs["next: prime's ending"][1], groups, zs[best][0].max(), best), flush=True)
allz = np.array(allz); n = len(allz)
print("\n%d systems, %d groups in all. Biggest %.1f spreads; chance alone usually gives about %.1f for that many." % (len(rows), n, allz.max(), math.sqrt(2 * math.log(n))))
print("over 2 spreads: %d (chance expects %.0f) | over 3: %d (chance expects %.1f) | over 4: %d (chance expects %.2f)" % ((allz > 2).sum(), n * 0.0455, (allz > 3).sum(), n * 0.0027, (allz > 4).sum(), n * 6.3e-5))
top = np.argsort(-allz)[:6]
for j in top: print("   %.2f  %s" % (allz[j], lab[j]))
print("total %.0fs" % (time.time() - t0))
