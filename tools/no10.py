"""Figures for The 369 Without a 10 (no10/).

A reading: write a number in binary, give each place a new value, add up the places holding a 1.
This tool asks what changes if 10 is taken out, and it can be taken out of three things:

  the places   3 6 9 12 15 (plain), 3 6 9 13 15 (one bump, the site's 3 6 9 13), 3 6 9 13 16 (skipped for good)
  the adding   "cross": add left to right as drawn, and the first time the running total goes from
               below 10 to 10 or more, add 1 (9 + 2 = 12, 6 + 4 = 11, 12 + 12 = 24)
               "strict": no 10 anywhere. A number past 9 is one further along the line than its name
               says, and adding counts along the line (9 + 2 = 12, 6 + 4 = 11, 12 + 12 = 23)
  the line-up  nothing moved, the 1 at the end, the 3 at the end

It prints the endings of every world, checks that "skipped for good" places with strict adding are
the plain 369 under new names, counts how often the order of adding matters, and runs the standing
check of primes (ordinary and carryless) against look-alikes.

  python no10.py
"""
import math
from collections import Counter
import numpy as np

TOP = 1 << 19
PLACES = {"plain": lambda k: 3 * (k + 1), "bump": lambda k: 3 * (k + 1) + (k == 3), "skip": lambda k: 3 * (k + 1) + (k >= 3)}
count = lambda p: p if p < 10 else p - 1            # where a name sits on a line with no 10
name = lambda q: q if q < 10 else q + 1

def order(x, lu):
    """The places holding a 1, in the order they are added (left to right as the pages draw them)."""
    bits = [(x >> i) & 1 for i in range(x.bit_length())]
    if lu == "usual": return [k for k, b in enumerate(bits) if b]
    if lu == "one": s = bits[1:] + bits[:1]; return [k for k, b in enumerate(s) if b]
    return [k + 1 for k, b in enumerate(bits[:-1]) if b] + [0]      # the 3 at the end, under the top bit

def read(x, place, lu, add, biggest_first=False):
    ks = order(x, lu)
    if add == "strict": return sum(count(place(k)) for k in ks)      # worked in positions; names are one higher past 9
    vals = [place(k) for k in ks]
    if biggest_first: vals.sort(reverse=True)
    t = 0
    for v in vals:
        n = t + v
        if add == "cross" and 0 < t < 10 <= n: n += 1
        t = n
    return t

def world(place, lu, add, top):
    home = {}; first = {}
    def end(n):
        path = []; x = n
        while x not in home and x not in path:
            path.append(x); x = read(x, place, lu, add)
            if len(path) == 1: first[n] = x
        if x in home: key = home[x]
        else:
            loop = path[path.index(x):]; i = loop.index(min(loop)); key = tuple(loop[i:] + loop[:i])
            for y in loop: home[y] = key
        for y in path: home.setdefault(y, key)
        return key
    ends = {n: end(n) for n in range(1, top, 2)}
    return ends

def show(key, add): return " > ".join(str(name(q) if add == "strict" else q) for q in key)

# ---- primes of both kinds, and their look-alikes
sp = np.ones(TOP, bool); sp[:2] = False
for i in range(2, int(TOP ** .5) + 1):
    if sp[i]: sp[i * i::i] = False
def clmul(a, b):
    r = np.zeros_like(b); i = 0
    while a:
        if a & 1: r ^= b << i
        a >>= 1; i += 1
    return r
cl = np.ones(TOP, bool); cl[:2] = False
for a in range(2, 1 << 11):
    if cl[a]:
        b = np.arange(2, TOP >> (a.bit_length() - 1), dtype=np.int64); p = clmul(a, b); cl[p[p < TOP]] = False; cl[a] = True
n = np.arange(TOP); odd = n % 2 == 1
nof = odd.copy()
for p in (3, 5, 7, 11, 13): nof &= n % p != 0
nocf = odd.copy()
for a in (3, 7, 11, 13):
    b = np.arange(2, TOP >> (a.bit_length() - 1), dtype=np.int64); p = clmul(a, b); t = np.ones(TOP, bool); t[p[p < TOP]] = False; nocf &= t
PAIRS = (("ordinary primes", sp & odd, nof & ~sp), ("carryless primes", cl & odd, nocf & ~cl))

LOW, MID = 1 << 12, 1 << 18
biggest = []; tests = 0
print("shares are out of 63, over the odd numbers below 65,536\n")
for pname, place in PLACES.items():
    for lu in ("usual", "one", "first"):
        for add in ("usual", "cross", "strict"):
            ends = world(place, lu, add, TOP)
            small = Counter(ends[x] for x in range(1, 1 << 16, 2)); tot = sum(small.values())
            print(f"{pname:5s} {lu:5s} {add:6s} {len(small)} endings: " + ", ".join(f"[{show(k, add)}] {v / tot * 63:.1f}" for k, v in small.most_common()))
            if add == "strict": continue
            keys = [k for k, _ in small.most_common()]
            if len(keys) < 2: continue
            E = np.full(TOP, -1); idx = {k: i for i, k in enumerate(keys)}
            for x, k in ends.items(): E[x] = idx.get(k, -1)
            for label, A, B in PAIRS:
                for i, k in enumerate(keys):
                    lo = (n >= LOW) & (n < MID); hi = n >= MID
                    g = []
                    for part in (lo, hi):
                        a, b = A & part, B & part; pa, pb = np.mean(E[a] == i), np.mean(E[b] == i)
                        se = math.sqrt(pa * (1 - pa) / a.sum() + pb * (1 - pb) / b.sum()) or 1
                        g.append(((pa - pb) * 63, (pa - pb) / se))
                    tests += 1; biggest.append((abs(g[0][1]), pname, lu, add, label, show(k, add), g))
    print()
biggest.sort(reverse=True)
print(f"primes against look-alikes: {tests} comparisons. The ten biggest gaps below 262,144, and the same gap on the fresh numbers above:")
for z, pname, lu, add, label, k, g in biggest[:10]:
    print(f"  {pname} {lu} {add}, {label}, ending [{k}]: {g[0][0]:+.2f} of 63 ({g[0][1]:+.1f} sd) then {g[1][0]:+.2f} of 63 ({g[1][1]:+.1f} sd)")
held = sum(1 for z, *_, g in biggest if abs(g[0][1]) >= 2 and abs(g[1][1]) >= 2 and g[0][1] * g[1][1] > 0)
print("gaps of 2 sd or more in both halves, same direction:", held, "of", tests, "(about", round(tests * 0.05 * 0.05 / 2, 1), "expected by luck)")

# ---- no 10 anywhere is the plain 369 under new names
for lu in ("usual", "one", "first"):
    assert all(read(x, PLACES["skip"], lu, "strict") == read(x, PLACES["plain"], lu, "usual") for x in range(1, 1 << 16))
print("\nskipped-for-good places with strict adding give the plain 369's reading for every number below 65,536, all three line-ups: checked")

# ---- the picture's rule: when it adds 1, and whether the order of adding matters
for lu in ("usual", "one"):
    plus = diff = 0; tot = 0
    for x in range(1, 1 << 16, 2):
        tot += 1; a = read(x, PLACES["plain"], lu, "cross"); u = read(x, PLACES["plain"], lu, "usual")
        plus += a == u + 1; diff += a != read(x, PLACES["plain"], lu, "cross", biggest_first=True)
        assert a in (u, u + 1)
    print(f"plain places, {lu}: the picture's rule adds 1 to {plus} of {tot} odd numbers; adding biggest place first changes the answer for {diff}")
ex = [(x, read(x, PLACES["plain"], "usual", "usual")) for x in range(1, 40, 2) if read(x, PLACES["plain"], "usual", "cross") == read(x, PLACES["plain"], "usual", "usual")]
print("odd numbers below 40 the rule leaves alone (nothing moved):", ex)
for x in (67, 8, 9, 46):
    print(x, {lu: {add: (name(r) if add == "strict" else r) for add in ("usual", "cross", "strict") for r in [read(x, PLACES["plain"], lu, add)]} for lu in ("usual", "one", "first")})

# ---- a note on the page: the two line-ups differ by 3 for every 0, and the counts are Pascal's triangle
from math import comb
plain = PLACES["plain"]; zeros = lambda x: x.bit_length() - bin(x).count("1")
assert all(read(x, plain, "one", "usual") - read(x, plain, "usual", "usual") == 3 * zeros(x) for x in range(1, 1 << 18, 2))
assert all(read(x, plain, "usual", "usual") - read(x, plain, "one", "usual") == 3 * bin(x).count("1") for x in range(2, 1 << 18, 2))
for L in range(2, 19):
    c = Counter(zeros(x) for x in range((1 << (L - 1)) + 1, 1 << L, 2))
    assert all(c[k] == comb(L - 2, k) for k in range(L - 1))
print("\nodd numbers: the 1 at the end reads 3 higher for every 0 (checked below 262,144); even numbers: 3 lower for every 1")
print("odd numbers L bits long with k zeros number C(L-2, k), checked for L from 2 to 18")
