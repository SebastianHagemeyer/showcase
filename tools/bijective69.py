"""Bijective base 6 and base 9 (no zero), with the ordinary carry and with the carries dropped (page bijective69/).

Ordinary carry: the same primes, spelled differently. Checks the last digits and digital roots of the first
10,000 primes, and two mirrors: base 6's last digit against base 7's root, and base 9's last digit against
the ordinary decimal digital root (they are equal for every number).

Carries dropped:
  - base 6 (6 = 2 x 3): a number is a carryless prime exactly when its wrap-at-2 shadow is 1 and its wrap-at-3
    shadow is a carryless base 3 prime, or the other way round (wrap-at-3 shadow is 1 or 2 and the wrap-at-2
    shadow is a carryless base 2 prime). Checked by brute force up to 3 digits. Count: 2*I3(L-1) + 2*I2(L-1).
  - base 9 wrapping at 9: 3 x 3 = 9 is the zero, some long numbers act like 1, and factoring is not unique.
  - base 9 as the nine-element field (digit a + 3b stands for a + b*i, i*i = -1, everything wrapping at 3):
    clean again, with 8 twins per prime and 8*I9(L-1) primes of each length.

  python bijective69.py     (writes bijective69.json and ../bijective69/data.js, a few minutes)
"""
import json, os
from itertools import product
from collections import Counter
HERE = os.path.dirname(os.path.abspath(__file__))
SYM = "123456789ABCD"
LIMIT = 100000

def bij(n, k):
    r = []
    while n:
        d = n % k or k; r.append(d); n = (n - d) // k
    return r[::-1]
def spell(n, k): return "".join(SYM[d - 1] for d in bij(n, k))
def droot(n, k):
    while n > k: n = sum(bij(n, k))
    return n
def mob(n):
    r, p = 1, 2
    while p * p <= n:
        if n % p == 0:
            n //= p
            if n % p == 0: return 0
            r = -r
        p += 1
    return -r if n > 1 else r
def Iq(q, d): return sum(mob(e) * q ** (d // e) for e in range(1, d + 1) if d % e == 0) // d

N = 2_000_000
sv = bytearray([1]) * (N + 1); sv[0] = sv[1] = 0
for i in range(2, int(N ** 0.5) + 1):
    if sv[i]: sv[i * i::i] = bytearray(len(sv[i * i::i]))
first = [p for p in range(2, N) if sv[p]][:10000]
normal_upto = sum(sv[:LIMIT + 1])

ordinary = {}
for k in (6, 9):
    ordinary[k] = {"first25": [spell(p, k) for p in first[:25]],
                   "last": dict(sorted(Counter(spell(p, k)[-1] for p in first).items())),
                   "root": dict(sorted(Counter(SYM[droot(p, k) - 1] for p in first).items()))}
mirror6 = dict(Counter(spell(p, 6)[-1] + ">" + SYM[droot(p, 7) - 1] for p in first if p > 3))
mirror9_all = all(bij(n, 9)[-1] == 1 + (n - 1) % 9 for n in range(1, 200001))

# ---------- F3 and F2 irreducibility ----------
def trim(a):
    while a and a[-1] == 0: a.pop()
    return a
def f3_irred(p):                      # low-first, brute force over monic divisors up to half the degree
    p = trim(p[:]); d = len(p) - 1
    if d < 1: return False
    if d == 1: return True
    def rem(a, b):
        a = a[:]; db = len(b) - 1
        for i in range(len(a) - 1, db - 1, -1):
            f = a[i]
            if f:
                for j in range(db + 1): a[i - db + j] = (a[i - db + j] - f * b[j]) % 3
        return trim(a[:db])
    for k in range(1, d // 2 + 1):
        for t in product(range(3), repeat=k):
            if not rem(p, list(t) + [1]): return False
    return True
def f2_irred(p):
    p = trim(p[:]); d = len(p) - 1
    if d < 1: return False
    n = sum(b << i for i, b in enumerate(p))
    for q in range(2, 1 << (d // 2 + 1)):
        a, qd = n, q.bit_length() - 1
        while a and a.bit_length() - 1 >= qd: a ^= q << (a.bit_length() - 1 - qd)
        if a == 0: return False
    return True

# ---------- carryless base 6 ----------
def cl6_kind(coeffs_low):             # coefficients mod 6, low-first, top coefficient nonzero
    s2 = trim([x % 2 for x in coeffs_low]); s3 = trim([x % 3 for x in coeffs_low])
    if s2 == [1] and len(s3) >= 2 and f3_irred(s3): return "base 3"
    if len(s3) == 1 and len(s2) >= 2 and f2_irred(s2): return "base 2"
    return None
def cl6(n):
    ds = bij(n, 6)
    if ds[0] == 6 or len(ds) < 2: return None
    return cl6_kind([d % 6 for d in ds][::-1])
CL6 = [(n, cl6(n)) for n in range(1, LIMIT + 1)]
CL6 = [(n, k) for n, k in CL6 if k]
pad6 = sum(1 for n in range(1, LIMIT + 1) if bij(n, 6)[0] == 6)
nc6 = sum(1 for n in range(1, LIMIT + 1) if sv[n] and bij(n, 6)[0] != 6)
both6 = sum(1 for n, _ in CL6 if sv[n])
len6 = {}
for L in range(2, 7):
    c = Counter(cl6_kind(list(t)[::-1]) for t in product(range(6), repeat=L) if t[0] != 0)
    len6[L] = {"base 3": c["base 3"], "base 2": c["base 2"], "formula": 2 * Iq(3, L - 1) + 2 * Iq(2, L - 1)}
# brute force check of the shadow rule up to 3 digits
def strip(p):
    i = 0
    while i < len(p) - 1 and p[i] == 0: i += 1
    return tuple(p[i:])
def mulm(a, b, m):
    o = [0] * (len(a) + len(b) - 1)
    for i, x in enumerate(a):
        for j, y in enumerate(b): o[i + j] = (o[i + j] + x * y) % m
    return strip(o)
def ring(m, Lmax, Fmax):
    polys = [tuple(t) for L in range(1, Fmax + 1) for t in product(range(m), repeat=L) if t[0] != 0 or L == 1]
    units = set(a for a in polys if any(mulm(a, b, m) == (1,) for b in polys))
    nonunit = [a for a in polys if a not in units and a != (0,)]
    red = set()
    for a in nonunit:
        for b in nonunit:
            p = mulm(a, b, m)
            if len(p) <= Lmax: red.add(p)
    irr = [a for a in polys if len(a) <= Lmax and a not in units and a != (0,) and a not in red]
    return polys, units, irr
polys6, units6, irr6 = ring(6, 3, 4)
rule6 = set(a for a in polys6 if len(a) in (2, 3) and cl6_kind(list(a)[::-1]))
brute6_ok = rule6 == set(a for a in irr6 if len(a) in (2, 3))

# ---------- carryless base 9 wrapping at 9 ----------
polys9, units9, irr9 = ring(9, 2, 3)
S9 = lambda a: "".join(str(c or 9) for c in a)
x2_ways = [S9(a) + " x " + S9(b) for a in polys9 for b in polys9 if a <= b and len(a) == 2 and len(b) == 2 and mulm(a, b, 9) == (1, 0, 0)]
zero9 = sorted(set(S9(a) + " x " + S9(b) for a in polys9 for b in polys9 if len(a) == 1 and len(b) == 1 and a <= b and a != (0,) and b != (0,) and mulm(a, b, 9) == (0,)))
wrap9 = {"units_to_3_digits": len(units9), "unit_examples": [S9(a) for a in sorted(units9, key=lambda t: (len(t), t)) if len(a) == 2][:6],
         "x2": S9((1, 0, 0)), "x2_ways": x2_ways, "zero_products": zero9, "check_31_61": S9(mulm((3, 1), (6, 1), 9))}

# ---------- carryless base 9 as the nine-element field ----------
def g(v): v %= 9; return (v % 3, v // 3)
def gvd(e): v = e[0] + 3 * e[1]; return v if v else 9
def gadd(x, y): return ((x[0] + y[0]) % 3, (x[1] + y[1]) % 3)
def gmul(x, y): return ((x[0] * y[0] - x[1] * y[1]) % 3, (x[0] * y[1] + x[1] * y[0]) % 3)
Z, ONE = (0, 0), (1, 0)
G = [(a, b) for a in range(3) for b in range(3)]
def gev(p, x):
    r = Z
    for c in reversed(p): r = gadd(gmul(r, x), c)
    return r
def ginv(x): return next(y for y in G if gmul(x, y) == ONE)
def gpmod(a, m):
    a = a[:]; d = len(m) - 1
    for i in range(len(a) - 1, d - 1, -1):
        f = a[i]
        if f != Z:
            nf = ((-f[0]) % 3, (-f[1]) % 3)
            for j in range(d + 1): a[i - d + j] = gadd(a[i - d + j], gmul(nf, m[j]))
    return a[:d]
def gpmul(p, q):
    o = [Z] * (len(p) + len(q) - 1)
    for i, x in enumerate(p):
        for j, y in enumerate(q): o[i + j] = gadd(o[i + j], gmul(x, y))
    return o
QUAD = [[c0, c1, ONE] for c0 in G for c1 in G if all(gev([c0, c1, ONE], x) != Z for x in G)]
def g9_irred(p):                      # low-first, degree up to 5
    d = len(p) - 1
    if d < 1: return False
    if d == 1: return True
    if any(gev(p, x) == Z for x in G): return False
    if d <= 3: return True
    inv = ginv(p[-1]); m = [gmul(c, inv) for c in p]
    return not any(all(c == Z for c in gpmod(m, q)) for q in QUAD)
def cl9(n):
    ds = bij(n, 9)
    if ds[0] == 9 or len(ds) < 2: return False
    return g9_irred([g(d) for d in ds][::-1])
CL9 = [n for n in range(1, LIMIT + 1) if cl9(n)]
pad9 = sum(1 for n in range(1, LIMIT + 1) if bij(n, 9)[0] == 9)
nc9 = sum(1 for n in range(1, LIMIT + 1) if sv[n] and bij(n, 9)[0] != 9)
both9 = sum(1 for n in CL9 if sv[n])
len9 = {}
for L in range(2, 5):
    c = sum(1 for t in product(range(9), repeat=L) if t[0] != 0 and g9_irred([g(x) for x in t][::-1]))
    len9[L] = {"count": c, "formula": 8 * Iq(9, L - 1)}
ones9 = {k: g9_irred([ONE] * k) for k in range(2, 7)}
ex191 = "".join(str(gvd(c)) for c in reversed(gpmul([(0, 1), ONE], [(0, 2), ONE])))
stay = {}
for d in range(1, 6):
    s_ = t_ = 0
    for t in product(range(3), repeat=d):
        m = list(t) + [1]
        if f3_irred(m):
            t_ += 1; s_ += g9_irred([(x, 0) for x in m])
    stay[d + 1] = [s_, t_]

out = {
    "limit": LIMIT, "normal_primes": normal_upto, "ordinary": ordinary, "mirror6": mirror6, "mirror9_all_to_200000": mirror9_all,
    "cl6": {"primes": len(CL6), "both": both6, "padded": pad6, "vs_chance": both6 / (len(CL6) * nc6 / (LIMIT - pad6)),
            "by_kind": dict(Counter(k for _, k in CL6)), "first": [[spell(n, 6), n, k] for n, k in CL6[:24]], "by_length": len6,
            "units": sorted(S9(u) for u in units6), "shadow_rule_brute_force_to_3_digits": brute6_ok},
    "wrap9": wrap9,
    "cl9": {"primes": len(CL9), "both": both9, "padded": pad9, "vs_chance": both9 / (len(CL9) * nc9 / (LIMIT - pad9)),
            "by_length": len9, "first": [[spell(n, 9), n] for n in CL9[:12]], "ones": ones9, "ex191": ex191, "base3_stay": stay},
}
json.dump(out, open(os.path.join(HERE, "bijective69.json"), "w"))
os.makedirs(os.path.join(HERE, "..", "bijective69"), exist_ok=True)
open(os.path.join(HERE, "..", "bijective69", "data.js"), "w").write("window.B69=" + json.dumps(out, separators=(",", ":")) + ";\n")
for k in ("ordinary", "mirror6", "mirror9_all_to_200000"): print(k, ":", out[k])
for k in ("cl6", "wrap9", "cl9"): print(k, ":", {a: b for a, b in out[k].items() if a != "first"})
