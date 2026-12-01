"""Rabbit hole 2: can one formula say which cousin of the 67s is richest in primes?

The cousins are 2^k + c for odd c. For each c the "weight" is worked out from small primes
only (which powers each small prime kills), with no primality testing at all:

    forecast(c) = sum over the powers k that survive the sieve of  e^gamma * ln(SIEVE) / (k ln 2)

Then every cousin is searched for real, up to power TOP, and the forecast is compared with
the count. The forecast is made from primes under SIEVE; the search finds primes hundreds of
digits long. If the two agree, the small primes alone decide how rich a family is.

  python hole2_cousins.py > hole2_cousins.json
"""
import json, math, sys, os
from multiprocessing import Pool
import numpy as np
import gmpy2
from gmpy2 import mpz
from sympy import n_order, primerange

SIEVE = 20000
TOP = 2000
CMAX = 2001
EG = math.exp(0.5772156649015329)
PR = [q for q in primerange(3, SIEVE)]
ORD = {q: n_order(2, q) for q in PR}
POW = {}
for q in PR:                       # for each small prime: which power gives each remainder
    m = {}; x = 1
    for k in range(ORD[q]):
        m[x] = k; x = x * 2 % q
    POW[q] = m


def work(cs):
    small = gmpy2.primorial(SIEVE)
    out = []
    for c in cs:
        dead = np.zeros(TOP + 1, dtype=bool)
        for q in PR:
            if c % q == 0: continue
            k0 = POW[q].get((-c) % q)
            if k0 is not None: dead[k0::ORD[q]] = True
        ks = np.nonzero(~dead[40:])[0] + 40
        fc = float((EG * math.log(SIEVE) / (ks * math.log(2))).sum())
        found = 0
        for k in ks.tolist():
            x = (mpz(1) << k) + c
            if gmpy2.gcd(x, small) == 1 and gmpy2.is_prime(x, 8): found += 1
        out.append((c, round(fc, 2), found, round(float((~dead[40:]).mean()), 4)))
    return out


if __name__ == "__main__":
    cs = list(range(1, CMAX, 2))
    n = max(2, (os.cpu_count() or 4) - 2)
    with Pool(n) as pool:
        res = sorted(x for part in pool.map(work, [cs[i::n * 4] for i in range(n * 4)]) for x in part)
    F = np.array([r[1] for r in res]); G = np.array([r[2] for r in res])
    corr = float(np.corrcoef(F, G)[0, 1])
    # the best the forecast could possibly do: counts scatter around it like a Poisson count
    rng = np.random.default_rng(1); best = float(np.mean([np.corrcoef(F, rng.poisson(F))[0, 1] for _ in range(200)]))
    order = np.argsort(-F)
    top = [dict(c=res[i][0], forecast=res[i][1], found=res[i][2]) for i in order[:10]]
    bottom = [dict(c=res[i][0], forecast=res[i][1], found=res[i][2]) for i in order[-10:]]
    tenths = []
    for part in np.array_split(order, 10):
        tenths.append(dict(forecast=round(float(F[part].mean()), 2), found=round(float(G[part].mean()), 2)))
    me = {c: dict(forecast=f, found=g, rank=int(np.where(order == i)[0][0]) + 1) for i, (c, f, g, _) in enumerate(res) if c in (1, 3, 5, 7, 9, 15, 105, 1155)}
    json.dump(dict(sieve=SIEVE, top_power=TOP, cousins=len(res), corr=round(corr, 3), best_possible=round(best, 3),
                   total_forecast=round(float(F.sum()), 1), total_found=int(G.sum()), top=top, bottom=bottom, tenths=tenths, named=me,
                   points=[[r[1], r[2]] for r in res]), sys.stdout)
    print("cousins", len(res), "corr %.3f (best possible %.3f)" % (corr, best), "total forecast %.0f found %d" % (F.sum(), G.sum()), file=sys.stderr)
    print("top", top[:5], file=sys.stderr); print("bottom", bottom[-5:], file=sys.stderr); print("tenths", tenths, file=sys.stderr); print(me, file=sys.stderr)
