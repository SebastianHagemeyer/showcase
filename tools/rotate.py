"""Moving the 1 (rotate/).

Take a number L bits long and move every place value up one: the places are worth
2, 4, 8, ... 2^(L-1), and the top bit, which is always a 1, is worth 1 instead of 2^(L-1).
That is the number's bits rotated one step: n becomes 2n + 1 - 2^L.

For every length from 6 to 24 bits: how many primes of that length are still prime after
the move, against how often any odd number that size is prime, and against a forecast made
from small primes alone:
  a prime q that divides 2^L - 1 can never divide the moved number (that would force q to
  divide the prime we started with), which lifts the odds by 1 / (1 - 1/q);
  any other odd prime q divides it 1 time in q - 1 instead of 1 in q, which lowers them
  by q(q - 2) / (q - 1)^2.
The forecast is the product of those over every odd prime under 2,000. Nothing is fitted.

  python rotate.py     (writes ../rotate/data.js, window.ROT)
"""
import json, os
import numpy as np

B = 24
N = 1 << B
sieve = np.ones(N, bool); sieve[:2] = False
for i in range(2, int(N ** .5) + 1):
    if sieve[i]:
        sieve[i * i::i] = False
SMALL = [q for q in range(3, 2000) if sieve[q]]

def forecast(L):
    f, dodge = 1.0, []
    for q in SMALL:
        if pow(2, L, q) == 1:
            f *= 1 / (1 - 1 / q); dodge.append(q)
        else:
            f *= q * (q - 2) / (q - 1) ** 2
    return f, dodge

rows = []
for L in range(6, B + 1):
    lo, hi = 1 << (L - 1), 1 << L
    n = np.arange(lo, hi, dtype=np.int64)
    V = 2 * n + 1 - hi                    # every odd number below 2^L, once each
    isp = sieve[lo:hi]; vp = sieve[V]
    base = float(vp.mean()); got = float(vp[isp].mean())
    f, dodge = forecast(L)
    rows.append({"L": L, "primes": int(isp.sum()), "both": int((vp & isp).sum()),
                 "share": round(got * 100, 2), "base": round(base * 100, 2),
                 "boost": round(got / base, 3), "pred": round(f, 3), "dodge": [q for q in dodge if q < 300]})
    print(rows[-1])

far = []
for L in (30, 36, 48, 60, 61, 120, 127, 180, 360):
    f, dodge = forecast(L)
    far.append({"L": L, "pred": round(f, 2), "dodge": [q for q in dodge if q < 100]})
    print("far", far[-1])
best = sorted(((forecast(L)[0], L) for L in range(2, 1001)), reverse=True)[:5]
worst = min(forecast(L)[0] for L in range(2, 1001))
ex = []
lo, hi = 32, 64
for p in range(lo, hi):
    if sieve[p]:
        v = 2 * p + 1 - hi
        ex.append({"n": p, "v": v, "prime": bool(sieve[v])})
out = {"bits": B, "rows": rows, "far": far, "best": [{"L": L, "pred": round(f, 2)} for f, L in best],
       "worst": round(worst, 3), "six": ex, "limit": SMALL[-1]}
dst = os.path.join(os.path.dirname(__file__), "..", "rotate", "data.js")
os.makedirs(os.path.dirname(dst), exist_ok=True)
with open(dst, "w", encoding="utf8") as f:
    f.write("window.ROT=" + json.dumps(out, separators=(",", ":")) + ";\n")
print("best", best, "worst", worst)
