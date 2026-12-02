"""The race: primes split by their remainder mod m, for every m from 3 to 21.

Primes spread evenly over the remainders that share no factor with m (Dirichlet), but the
remainders that are not perfect squares mod m stay slightly ahead most of the time (Chebyshev's
bias). For each m this tracks, prime by prime up to 10 million, the average count in the
non-square remainders minus the average in the square ones.

  python race.py     (writes race.json and ../race/data.js)
"""
import json, os
from math import gcd
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
N = 10_000_000
s = np.ones(N + 1, dtype=bool); s[:2] = False
for i in range(2, int(N ** .5) + 1):
    if s[i]: s[i * i::i] = False
P = np.nonzero(s)[0]
xs = np.unique(np.round(np.logspace(1, 7, 700)).astype(np.int64))      # sample points, spaced evenly on a log scale
out = {"N": N, "primes": int(len(P)), "x": xs.tolist(), "races": []}
for m in range(3, 22):
    live = [r for r in range(m) if gcd(r, m) == 1]
    Q = P[np.isin(P % m, live)]                         # every prime that shares no factor with m, small ones included
    sq = sorted({x * x % m for x in live}); nsq = [r for r in live if r not in sq]
    res = Q % m
    a = np.cumsum(np.isin(res, nsq)) / len(nsq); b = np.cumsum(np.isin(res, sq)) / len(sq)
    lead = a - b                                         # after each prime
    idx = np.searchsorted(Q, xs, side="right") - 1       # last prime at or below x
    samp = [0.0 if i < 0 else round(float(lead[i]), 2) for i in idx]
    behind = np.nonzero(lead < 0)[0]
    first = int(Q[behind[0]]) if len(behind) else None
    # how many times the lead changes hands
    sign = np.sign(lead); sign = sign[sign != 0]; changes = int(np.count_nonzero(sign[1:] != sign[:-1]))
    counts = np.bincount(res, minlength=m)
    out["races"].append({"m": m, "sq": sq, "nsq": nsq, "lead": samp, "end": round(float(lead[-1]), 2),
                         "first_behind": first, "behind_share": round(float(len(behind) / len(lead)), 5), "changes": changes,
                         "counts": {str(r if r else m): int(counts[r]) for r in live}})
    print(f"m={m:2}: final lead {lead[-1]:7.1f}; squares ahead at {len(behind):6,} of {len(lead):,} primes; first at {first}; lead changed hands {changes} times")
json.dump(out, open(os.path.join(HERE, "race.json"), "w"))
open(os.path.join(HERE, "..", "race", "data.js"), "w").write("window.RACE=" + json.dumps(out, separators=(",", ":")) + ";\n")
