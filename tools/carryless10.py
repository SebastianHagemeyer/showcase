"""Carryless base 2 and carryless ten (page carryless10/).

Carryless base 2 (digits 1, 2 with no zero; 2 acts as zero): the primes are the irreducible polynomials mod 2.
  - count of each length: I2(L-1) (Gauss); no twins, because only 1 acts like 1
  - for a prime number d, the primes with d+1 digits multiply to a string of 2^d - 1 ones, whose value in
    no-zero base 2 is the Mersenne number 2^(2^d - 1) - 1 (7, 127, 2^31 - 1, 2^127 - 1 for d = 2, 3, 5, 7)
  - the Lyndon-word generator (binary words) makes every prime of a length once, checked to 13 digits
Carryless ten (digits 1 to 9 and A with no zero; A acts as zero), wrapping at 10 = 2 x 5:
  - a number is prime exactly when its wrap-at-2 shadow is 1 and its wrap-at-5 shadow is a carryless base 5
    prime, or its wrap-at-5 shadow is a non-zero digit and its wrap-at-2 shadow is a carryless base 2 prime
  - count of each length: 4*I5(L-1) + 4*I2(L-1); checked by brute force for two digits

  python carryless10.py     (writes carryless10.json and ../carryless10/data.js)
"""
import json, os
from itertools import product
from collections import Counter
HERE = os.path.dirname(os.path.abspath(__file__))
LIMIT = 100000

def bij(n, k):
    r = []
    while n:
        d = n % k or k; r.append(d); n = (n - d) // k
    return r[::-1]
def mob(n):
    r, p = 1, 2
    while p * p <= n:
        if n % p == 0:
            n //= p
            if n % p == 0: return 0
            r = -r
        p += 1
    return -r if n > 1 else r
def I(q, d): return sum(mob(e) * q ** (d // e) for e in range(1, d + 1) if d % e == 0) // d
def trim(a):
    while a and a[-1] == 0: a.pop()
    return a
def irr(p, q):                       # low-first over the field with q elements (q prime)
    p = trim(p[:]); d = len(p) - 1
    if d < 1: return False
    if d == 1: return True
    def rem(a, b):
        a = a[:]; db = len(b) - 1
        for i in range(len(a) - 1, db - 1, -1):
            f = a[i]
            if f:
                for j in range(db + 1): a[i - db + j] = (a[i - db + j] - f * b[j]) % q
        return trim(a[:db])
    for k in range(1, d // 2 + 1):
        for t in product(range(q), repeat=k):
            if not rem(p, list(t) + [1]): return False
    return True
def pmul(a, b, q):
    o = [0] * (len(a) + len(b) - 1)
    for i, x in enumerate(a):
        for j, y in enumerate(b): o[i + j] = (o[i + j] + x * y) % q
    return o

sv = bytearray([1]) * (LIMIT + 1); sv[0] = sv[1] = 0
for i in range(2, int(LIMIT ** 0.5) + 1):
    if sv[i]: sv[i * i::i] = bytearray(len(sv[i * i::i]))
normal = sum(sv)

# ---------- carryless base 2 ----------
s2 = lambda n: "".join(map(str, bij(n, 2)))
CL2 = [n for n in range(1, LIMIT + 1) if bij(n, 2)[0] == 1 and irr([d % 2 for d in bij(n, 2)][::-1], 2)]
len2 = {L: {"count": sum(1 for n in CL2 if len(bij(n, 2)) == L), "formula": I(2, L - 1)} for L in range(2, 17)}
products = []
for d in (2, 3, 5, 7):
    prod, cnt = [1], 0
    for t in product(range(2), repeat=d):
        m = list(t) + [1]
        if irr(m, 2): prod = pmul(prod, m, 2); cnt += 1
    products.append({"digits": d + 1, "primes": cnt, "ones": len(prod), "all_ones": all(c == 1 for c in prod)})
# generator: binary Lyndon words -> minimal polynomials of powers of a root of a primitive prime
def lyndon(d, q):
    out, w = [], [-1]
    while w:
        w[-1] += 1; m = len(w)
        if m == d: out.append(tuple(w))
        while len(w) < d: w.append(w[len(w) - m])
        while w and w[-1] == q - 1: w.pop()
    return out
def red(a, m, q):
    a = a[:]; d = len(m) - 1
    for i in range(len(a) - 1, d - 1, -1):
        f = a[i]
        if f:
            for j in range(d + 1): a[i - d + j] = (a[i - d + j] - f * m[j]) % q
    return tuple((a[:d] + [0] * d)[:d])
def generator_check(d, q):
    N = q ** d - 1
    qs = [p for p in range(2, N + 1) if N % p == 0 and all(p % r for r in range(2, int(p ** 0.5) + 1))]
    one = tuple([1] + [0] * (d - 1))
    def powx(e, m):
        r, b = list(one), list(red([0, 1], m, q))
        while e:
            if e & 1: r = list(red(pmul(r, b, q), m, q))
            b = list(red(pmul(b, b, q), m, q)); e >>= 1
        return tuple(r)
    m = next(list(t) + [1] for t in product(range(q), repeat=d) if t[0] != 0 and powx(N, list(t) + [1]) == one
             and all(powx(N // p, list(t) + [1]) != one for p in qs))
    zero = tuple([0] * d); exp, log, e = [], {}, one
    for k in range(N): exp.append(e); log[e] = k; e = red(pmul(list(e), [0, 1], q), m, q)
    mul = lambda a, b: zero if a == zero or b == zero else exp[(log[a] + log[b]) % N]
    add = lambda a, b: tuple((x + y) % q for x, y in zip(a, b))
    made = set()
    for w in lyndon(d, q):
        k = 0
        for c in w: k = k * q + c
        poly_, j = [one], k
        for _ in range(d):
            beta = tuple((-x) % q for x in exp[j % N]); new = [zero] * (len(poly_) + 1)
            for i, c in enumerate(poly_): new[i + 1] = add(new[i + 1], c); new[i] = add(new[i], mul(c, beta))
            poly_, j = new, j * q
        made.add(tuple(c[0] for c in poly_))
    real = {tuple(list(t) + [1]) for t in product(range(q), repeat=d) if irr(list(t) + [1], q)}
    return {"digits": d + 1, "start": "".join(str(c or q) for c in reversed(m)), "made": len(made), "matches": made == real}
gen2 = [generator_check(d, 2) for d in range(2, 13)]

# ---------- carryless ten ----------
ZF = "123456789A"
zf = lambda n: "".join(ZF[d - 1] for d in bij(n, 10))
def kind10(c):
    a = trim([x % 2 for x in c]); b = trim([x % 5 for x in c])
    if a == [1] and len(b) >= 2 and irr(b, 5): return "base 5"
    if len(b) == 1 and len(a) >= 2 and irr(a, 2): return "base 2"
    return None
len10 = {}
for L in range(2, 5):
    c = Counter(kind10(list(t)[::-1]) for t in product(range(10), repeat=L) if t[0] != 0)
    len10[L] = {"base 5": c["base 5"], "base 2": c["base 2"], "formula": 4 * I(5, L - 1) + 4 * I(2, L - 1)}
def strip(p):
    i = 0
    while i < len(p) - 1 and p[i] == 0: i += 1
    return tuple(p[i:])
def mulm(a, b, m):
    o = [0] * (len(a) + len(b) - 1)
    for i, x in enumerate(a):
        for j, y in enumerate(b): o[i + j] = (o[i + j] + x * y) % m
    return strip(o)
polys = [tuple(t) for L in range(1, 4) for t in product(range(10), repeat=L) if t[0] != 0 or L == 1]
units = sorted(a for a in polys if any(mulm(a, b, 10) == (1,) for b in polys))
non = [a for a in polys if a not in units and a != (0,)]
redset = set()
for a in non:
    for b in non:
        p = mulm(a, b, 10)
        if len(p) <= 2: redset.add(p)
brute = {a for a in polys if len(a) == 2 and a not in units and a not in redset}
rule = {a for a in polys if len(a) == 2 and kind10(list(a)[::-1])}
CL10 = [(n, kind10([d % 10 for d in bij(n, 10)][::-1])) for n in range(1, LIMIT + 1) if bij(n, 10)[0] != 10]
CL10 = [(n, k) for n, k in CL10 if k]

out = {"limit": LIMIT, "normal": normal,
       "cl2": {"primes": len(CL2), "both": sum(1 for n in CL2 if sv[n]), "by_len": len2, "first": [[s2(n), n, bool(sv[n])] for n in CL2[:24]],
               "products": products, "generator": gen2},
       "cl10": {"primes": len(CL10), "both": sum(1 for n, _ in CL10 if sv[n]), "by_kind": dict(Counter(k for _, k in CL10)), "by_len": len10,
                "units": ["".join(ZF[(c or 10) - 1] for c in u) for u in units], "brute_two_digits": brute == rule, "two_digit_count": len(brute),
                "first": [[zf(n), n, k] for n, k in CL10[:30]]}}
json.dump(out, open(os.path.join(HERE, "carryless10.json"), "w"))
os.makedirs(os.path.join(HERE, "..", "carryless10"), exist_ok=True)
open(os.path.join(HERE, "..", "carryless10", "data.js"), "w").write("window.CL10=" + json.dumps(out, separators=(",", ":")) + ";\n")
print({k: v for k, v in out["cl2"].items() if k != "first"})
print({k: v for k, v in out["cl10"].items() if k != "first"})
