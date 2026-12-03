"""The 1 at the End (oneend/).

Ordinary binary lines a number up with places worth 1, 2, 4, 8. Here the 1's place goes
last: places worth 2, 4, 8 ... and then 1. The number is unchanged, but its string of
1s and 0s is new (13 is 1 0 1 1 the usual way and 0 1 1 1 this way). That new string is
then read in the 369 families.

Measured on the primes from 4,097 to 2^24, against odd numbers weighted by 1/ln(n):
  1. the lean of each family by 2, 9 and 10 under both alignments, and the one prime
     whose multiples, when skipped, best reproduce it
  2. for the plain 369 by 9, length by length: the lean, and what is left over once the
     shares of "odd numbers with the multiples of 7 removed" are taken away, next to
     what chance alone leaves (stand-ins drawn from those same numbers)
Also where every number up to a million ends up when the translation is repeated.

  python oneend.py     (writes ../oneend/data.js, window.ONEEND; takes several minutes)
"""
import json, os
import numpy as np

B = 24
N = 1 << B
n = np.arange(N, dtype=np.int64)
sieve = np.ones(N, bool); sieve[:2] = False
for i in range(2, int(N ** .5) + 1):
    if sieve[i]:
        sieve[i * i::i] = False
P = np.nonzero(sieve)[0]; P = P[P > 4096]
odd = n[1::2]; odd = odd[odd > 4096]
wt = 1 / np.log(odd)
QS = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 41, 43, 73, 89, 127]
KEEP = {q: odd % q != 0 for q in QS}
LEN = np.zeros(N, np.int64); LEN[1:] = np.floor(np.log2(n[1:])).astype(np.int64) + 1
# the realigned string as an ordinary number: drop the 1's bit and put it on top
S = (n >> 1) + ((n & 1) << np.maximum(LEN - 1, 0))

def value(places, x):
    V = np.zeros(N, np.int32)
    for k in range(B):
        V += places[k] * ((x >> k) & 1).astype(np.int32)
    return V

def dist(V, sel, m, w=None):
    c = np.bincount(V[sel] % m, weights=w, minlength=m)
    return c / c.sum()

def measure(V):
    out = {}
    for m in (2, 9, 10):
        a = dist(V, P, m); b = dist(V, odd, m, wt)
        lean = float(np.max(np.abs(a - b)) * 100)
        best = (0.0, None)
        for q in QS:
            d = float(np.max(np.abs(dist(V, odd[KEEP[q]], m, wt[KEEP[q]]) - b)) * 100)
            if d > best[0]:
                best = (d, q)
        ok = best[1] is not None and best[0] >= 0.05 and best[0] >= 0.4 * lean
        out[str(m)] = {"lean": round(lean, 3), "driver": best[1] if ok else None,
                       "predicts": round(best[0], 3) if ok else None}
    return out

plain = [3 * (k + 1) for k in range(B)]
bump = [v + (1 if k == 3 else 0) for k, v in enumerate(plain)]
m1 = ([1, 3, 6, 9] + [d + x for d in range(10, 100, 10) for x in (3, 5, 8)])[:B]
rows = []
for key, places in (("plain", plain), ("bump", bump), ("m1", m1)):
    u = measure(value(places, n)); a = measure(value(places, S))
    rows.append({"key": key, "places": places[:8], "usual": u, "end": a})
    print(key, "usual", {m: (u[m]["lean"], u[m]["driver"]) for m in u}, "end", {m: (a[m]["lean"], a[m]["driver"]) for m in a})

# length by length, plain 369 by 9: lean, and what is left after the skip-7 forecast
Vu, Va = value(plain, n), value(plain, S)
rng = np.random.default_rng(1)
def thirds(V, sel, w=None):
    c = np.bincount(V[sel] % 9, weights=w, minlength=9)[[0, 3, 6]]
    return c / c.sum()
def by_length(lo, hi, label):
    Pl = np.nonzero(sieve[lo:hi])[0] + lo
    ol = np.arange(lo | 1, hi, 2); wl = 1 / np.log(ol); k7 = ol % 7 != 0
    rec = {"label": label, "primes": int(len(Pl))}
    for name, V in (("usual", Vu), ("end", Va)):
        a = thirds(V, Pl); base = thirds(V, ol, wl); pred = thirds(V, ol[k7], wl[k7])
        rec[name] = {"lean": round(float(np.max(np.abs(a - base)) * 100), 3),
                     "left": round(float(np.max(np.abs(a - pred)) * 100), 3)}
    pool = ol[k7]; pw = wl[k7] / wl[k7].sum(); want = thirds(Va, pool, wl[k7]); res = []
    for _ in range(40):
        pick = rng.choice(pool, size=len(Pl), p=pw)
        res.append(float(np.max(np.abs(thirds(Va, pick) - want)) * 100))
    rec["chance"] = round(float(np.mean(res)), 3); rec["chance_max"] = round(float(np.max(res)), 3)
    print(rec)
    return rec
lengths = [by_length(1 << (L - 1), 1 << L, str(L)) for L in range(17, B + 1)]
pooled = by_length(4097, N, "all")

# where every number ends up when the translation is repeated (plain 369, 1 at the end)
def step(x):
    L = x.bit_length(); s = (x >> 1) + ((x & 1) << (L - 1))
    return sum(3 * (k + 1) for k in range(L) if s >> k & 1)
LIMIT = 1_000_000
home = {}
def settle(x):
    path = []
    while x not in home and x not in path:
        path.append(x); x = step(x)
    if x in home:
        end = home[x]
    else:
        loop = path[path.index(x):]; end = min(loop)
        for y in loop:
            home[y] = end
    for y in path:
        home.setdefault(y, end)
    return end
tally = {}
for x in range(1, LIMIT + 1):
    e = settle(x); tally[e] = tally.get(e, 0) + 1
ends = []
for e, c in sorted(tally.items(), key=lambda t: -t[1]):
    loop = [e]; y = step(e)
    while y != e:
        loop.append(y); y = step(y)
    ends.append({"loop": loop, "count": c})
print(ends)

out = {"bits": B, "primes": int(len(P)), "rows": rows, "lengths": lengths, "pooled": pooled,
       "ends": ends, "limit": LIMIT}
dst = os.path.join(os.path.dirname(__file__), "..", "oneend", "data.js")
os.makedirs(os.path.dirname(dst), exist_ok=True)
with open(dst, "w", encoding="utf8") as f:
    f.write("window.ONEEND=" + json.dumps(out, separators=(",", ":")) + ";\n")
print("done")
