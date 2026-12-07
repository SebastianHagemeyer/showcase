"""Do any overlay/ or jazz/wobble layers make the prime fans?

Each layer is a yes/no about one number. On the pyramid, square k of ring n holds the number n*k, so a layer
lights the square when it lights n*k. That is scored against the real colouring (green: n*k has a divisor
strictly between k and n) two ways:
  phi    square by square agreement (0 = no better than chance, 1 = exact)
  fan    how well the layer's share by slope (k/n in 120 bins) follows the green share's steps at 1/2, 2/3, 3/4 ...
  python tools/fanmatch.py [rings]
"""
import sys, math
from bisect import bisect_right
import numpy as np
N = int(sys.argv[1]) if len(sys.argv) > 1 else 1200

D = [[] for _ in range(N + 1)]
for d in range(1, N + 1):
    for m in range(d, N + 1, d): D[m].append(d)
ns, ks, green = [], [], []
for n in range(2, N + 1):
    dn = D[n]
    for k in range(1, n + 1):
        g = False
        for b in D[k]:
            i = bisect_right(dn, b)
            if i < len(dn) and dn[i] * k < b * n: g = True; break
        ns.append(n); ks.append(k); green.append(g)
ns = np.array(ns); ks = np.array(ks); G = np.array(green); X = ns * ks
BINS = 120; sb = np.minimum((ks / ns * BINS).astype(int), BINS - 1)
def prof(L): return np.bincount(sb, L.astype(float), BINS) / np.bincount(sb, None, BINS)
PG = prof(G)
def phi(L):
    a = L.astype(float); b = G.astype(float)
    sa, sb_ = a.std(), b.std()
    return 0.0 if sa == 0 else float(((a - a.mean()) * (b - b.mean())).mean() / sa / sb_)
def fan(L):   # correlation of the step pattern: differences between neighbouring slope bins
    if not 0.02 < L.mean() < 0.98: return 0.0          # an almost-always or almost-never layer has no shape to compare
    p = prof(L)[6:-6]; g = PG[6:-6]; dp, dg = np.diff(p), np.diff(g)   # leave out the two sides of the pyramid
    return 0.0 if dp.std() == 0 else float(np.corrcoef(dp, dg)[0, 1])

uniq, inv = np.unique(X, return_inverse=True)
def layer(f):  # f on each distinct product, spread back to squares
    return np.array([f(int(x)) for x in uniq], bool)[inv]

# ---- overlay/ families (same definitions as overlay/script.js)
M1 = [1, 3, 6, 9]; d = 10
while len(M1) < 80: M1 += [d + 3, d + 5, d + 8]; d += 10
FIB = [1, 2]
while len(FIB) < 80: FIB.append(FIB[-1] + FIB[-2])
FAMS = {"3 6 9 12": lambda k: 3 * (k + 1), "3 6 9 13": lambda k: 3 * (k + 1) + (k == 3), "1 3 6 9 13": lambda k: M1[k],
        "1 3 7": lambda k: [1, 3, 7][k % 3], "7 14 21": lambda k: 7 * (k + 1), "5 10 15": lambda k: 5 * (k + 1),
        "8 16 24": lambda k: 8 * (k + 1), "1 2 3 4": lambda k: k + 1, "1 2 3 5 8": lambda k: FIB[k], "1 4 9 16": lambda k: (k + 1) ** 2}
def stepOne(x, p):
    s = k = 0; first = x % 2; x //= 2
    while x > 0:
        if x % 2: s += p(k)
        x //= 2; k += 1
    return s + (p(k) if first else 0)
def stepFirst(x, p):
    s = k = 0
    while x > 1:
        if x % 2: s += p(k + 1)
        x //= 2; k += 1
    return s + (p(0) if x == 1 else 0)
def stepUsual(x, p):
    s = k = 0
    while x > 0:
        if x % 2: s += p(k)
        x //= 2; k += 1
    return s
LU = {"the 1 at the end": stepOne, "first place at the end": stepFirst, "nothing moved": stepUsual}
def ender(step):
    home = {}
    def f(n):
        path = []; x = n
        while x not in home and x not in path: path.append(x); x = step(x)
        if x in home: key = home[x]
        else:
            loop = path[path.index(x):]; key = min(loop)
            for y in loop: home[y] = key
        for y in path: home.setdefault(y, key)
        return key
    return f
rows = []
def add(group, name, L): rows.append((group, name, L.mean(), phi(L), fan(L)))
for fn, p in FAMS.items():
    for ln, st in LU.items():
        e = ender(lambda x, p=p, st=st: st(x, p))
        ends = np.array([e(int(x)) for x in uniq])[inv]
        vals, cnt = np.unique(ends, return_counts=True)
        for v, c in zip(vals, cnt):
            if c / len(ends) > 0.01: add("overlay ending", f"{fn}, {ln}, ends at {v}", ends == v)
def pw(m):
    b = [1]; v = 2 % m
    while v != 1: b.append(v); v = 2 * v % m
    return b
for m in (3, 5, 7, 9, 11, 13, 17): add("overlay repeating", f"places {' '.join(map(str, pw(m)[:6]))}, multiple of {m}", X % m == 0)
add("overlay repeating", "count the 1s in every other place, even", layer(lambda x: sum(int(c) for c in bin(x)[2:][::-1][0::2]) % 2 == 0))
add("overlay repeating", "count the 1s, even", layer(lambda x: bin(x).count("1") % 2 == 0))
spf = np.arange(N * N + 1)
for i in range(2, N + 1):
    if spf[i] == i: spf[i * i::i] = np.minimum(spf[i * i::i], i)
for q in (3, 5, 7, 11, 13, 17, 19, 23, 31, 61, 127, 727): add("overlay sieve", f"the sieve up to {q}", spf[X] > q)
add("overlay sieve", "the primes", spf[X] == X)

# ---- jazz/: the row 1 4 7 3 6 2 5 as place values (repeating past 8 bits), forwards and from the right
H = [1, 4, 7, 3, 6, 2, 5]
def jz(x, rev):
    s = bin(x)[2:]
    if rev: s = s[::-1]
    return sum(H[i % 7] for i, c in enumerate(s) if c == "1")
for m in (3, 9): add("jazz", f"row 1 4 7 3 6 2 5 reads a multiple of {m}", layer(lambda x, m=m: jz(x, False) % m == 0))
add("jazz", "forwards + backwards a multiple of 9", layer(lambda x: (jz(x, False) + jz(x, True)) % 9 == 0))
# ---- wobble/: places 1 4 7 10 13 ..., forwards and backwards endings
def rb(x, way):
    s = bin(x)[2:]; n = len(s)
    return sum(3 * ((n - 1 - i) if way == "f" else i) + 1 for i, c in enumerate(s) if c == "1")
for way, keys, wn in (("f", (20, 21, 23, 1), "forwards"), ("r", (1, 21, 11, 47), "backwards")):
    e = ender(lambda x, way=way: rb(x, way)); ends = np.array([e(int(x)) for x in uniq])[inv]
    for v in keys: add("wobble", f"places 1 4 7 10 13 {wn}, ends at {v}", ends == v)

# ---- for scale: rules that use the ring and square separately (the fans themselves)
add("reference", "even ring, square under 1/2", (ns % 2 == 0) & (2 * ks < ns))
add("reference", "even ring or (ring /3, even square, under 2/3)", ((ns % 2 == 0) & (2 * ks < ns)) | ((ns % 3 == 0) & (ks % 2 == 0) & (3 * ks < 2 * ns)))
add("reference", "product even (no ring/square split)", X % 2 == 0)

print(f"rings 2..{N}, {len(G):,} squares, green {G.mean()*63:.1f} of 63 ({G.mean()*100:.1f}%)")
print("best by square-by-square match (phi):")
for r in sorted(rows, key=lambda r: -abs(r[3]))[:14]: print(f"  phi {r[3]:+.3f}  fan {r[4]:+.3f}  lit {r[2]*63:4.1f}/63  [{r[0]}] {r[1]}")
print("best by fan steps:")
for r in sorted(rows, key=lambda r: -r[4])[:10]: print(f"  fan {r[4]:+.3f}  phi {r[3]:+.3f}  lit {r[2]*63:4.1f}/63  [{r[0]}] {r[1]}")
print("best per group (phi, fan):")
for g in dict.fromkeys(r[0] for r in rows):
    b = max((r for r in rows if r[0] == g), key=lambda r: r[3]); f = max((r for r in rows if r[0] == g), key=lambda r: r[4])
    print(f"  {g:18s} phi {b[3]:+.3f} ({b[1]})   fan {f[4]:+.3f} ({f[1]})")
print(len(rows), "layers tested")
