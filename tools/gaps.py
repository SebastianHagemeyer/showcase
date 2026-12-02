"""The gaps between neighbouring primes, written in base 2 and base 5.

Primes up to 10,000,000. For each gap: how often it occurs, its last base 5 digit, its trailing zeros in base 2,
and the mark each small prime leaves on the gaps (multiples of p are boosted by (p - 1) / (p - 2)).

  python gaps.py     (writes gaps.json and ../gaps/data.js)
"""
import json, os
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); TOP = 10_000_000
s = np.ones(TOP + 1, dtype=bool); s[:2] = False
for i in range(2, int(TOP ** 0.5) + 1):
    if s[i]: s[i * i::i] = False
P = np.nonzero(s)[0]; G = np.diff(P)
b5 = lambda n: (b5(n // 5) if n >= 5 else "") + str(n % 5)
out = {"top": TOP, "primes": int(len(P)), "gaps": int(len(G)), "mean_gap": float(G.mean()), "max_gap": int(G.max()), "max_gap_after": int(P[int(G.argmax())])}
out["first"] = [{"p": int(P[i]), "q": int(P[i + 1]), "gap": int(G[i]), "b2": bin(int(G[i]))[2:], "b5": b5(int(G[i]))} for i in range(24)]
E = G[1:]                                    # every gap after the first (3 - 2 = 1) is even
cnt = np.bincount(E)
def boost(d):
    w = 1.0; m = d
    for p in (3, 5, 7, 11, 13, 17, 19, 23):
        if m % p == 0: w *= (p - 1) / (p - 2)
    return w
out["common"] = [{"gap": int(d), "count": int(cnt[d]), "b2": bin(int(d))[2:], "b5": b5(int(d)), "boost": boost(int(d)), "evened": float(cnt[d] / boost(int(d)))} for d in range(2, 62, 2)]
out["top10"] = [int(d) for d in np.argsort(-cnt)[:10]]
# base 5: the last digit of the gap
out["base5_last"] = [float((E % 5 == r).mean()) for r in range(5)]
out["base5_smallest"] = {str(r): [int(d) for d in range(2, 40, 2) if d % 5 == r][:3] for r in range(5)}
# base 2: zeros on the end of the gap
tz = [float(((E % (2 ** (k + 1))) == 2 ** k).mean()) for k in range(1, 7)]
out["base2_trailing"] = tz
out["mod4"] = {"two": float((E % 4 == 2).mean()), "zero": float((E % 4 == 0).mean())}
# the mark of each small prime: share of gaps that are multiples of p, against the plain 1 in p
out["marks"] = [{"p": p, "share": float((E % p == 0).mean()), "plain": 1 / p, "boost": (p - 1) / (p - 2) if p > 2 else None} for p in (2, 3, 5, 7, 11, 13)]
# repeat of the last decimal digit = gap is a multiple of 10
out["repeat_last_digit"] = float((E % 10 == 0).mean())
# the same shares at three sizes, to show they drift
drift = []
for lo, hi in ((10, 10 ** 4), (10 ** 4, 10 ** 6), (10 ** 6, 10 ** 7)):
    m = (P[:-1] >= lo) & (P[:-1] < hi); g = G[m]
    drift.append({"from": lo, "to": hi, "mean_gap": float(g.mean()), "mult6": float((g % 6 == 0).mean()), "mult10": float((g % 10 == 0).mean()), "mult5": float((g % 5 == 0).mean()), "two_mod4": float((g % 4 == 2).mean())})
out["drift"] = drift
json.dump(out, open(os.path.join(HERE, "gaps.json"), "w"))
open(os.path.join(HERE, "..", "gaps", "data.js"), "w").write("window.GAPS=" + json.dumps(out, separators=(",", ":")) + ";\n")
print({k: v for k, v in out.items() if k not in ("first", "common")})
for c in out["common"][:22]: print(c)
