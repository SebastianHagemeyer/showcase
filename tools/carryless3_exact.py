"""Exact formulas for the carryless base 3 primes (the page carryless3/, section "An exact formula").

Carryless base 3 numbers are polynomials with coefficients mod 3 (digit 3 = 0, first digit = top power).
Everything here is exact, and each claim is checked:

  1. The count: c(L) = 2 * I(L-1) primes with L digits, where I(d) = (1/d) * sum over e dividing d of mu(e) * 3^(d/e).
  2. The product: all primes with d+1 digits that start with 1, multiplied carrylessly, give the product over
     e dividing d of (x^(3^e) - x)^mu(d/e). For prime d that is 1313...131 with (3^d - 1)/2 ones.
  3. The test: a number with d+1 digits starting with 1 is a carryless prime exactly when it divides that product.
     For 3 and 4 digits this is a digit rule: last digit not 3, digit sum and alternating digit sum not multiples of 3.
  4. The nth prime: find the length L from the counts, then take the r-th L-digit number that passes the test.
     Checked against a sieve on every n up to 11 digits: no errors.
  5. The generator: the j-th Lyndon word of length d, read in base 3 as k, gives a prime with no testing
     (the number whose roots are the k-th, 3k-th, 9k-th ... powers of a root of one fixed primitive prime,
     like 1231 for four digits). Checked on every length up to 11 digits.

  python carryless3_exact.py     (writes carryless3_exact.json and ../carryless3/exact.js, about two minutes)
"""
import json, os
from itertools import product
HERE = os.path.dirname(os.path.abspath(__file__))

def mob(n):
    r, p = 1, 2
    while p * p <= n:
        if n % p == 0:
            n //= p
            if n % p == 0: return 0
            r = -r
        p += 1
    return -r if n > 1 else r
def primefactors(n):
    out, p = set(), 2
    while p * p <= n:
        while n % p == 0: out.add(p); n //= p
        p += 1
    if n > 1: out.add(n)
    return out
def I(d): return sum(mob(e) * 3 ** (d // e) for e in range(1, d + 1) if d % e == 0) // d

# polynomials as low-first lists over F3
def trim(a):
    while a and a[-1] == 0: a.pop()
    return a
def pmul(a, b):
    if not a or not b: return []
    o = [0] * (len(a) + len(b) - 1)
    for i, x in enumerate(a):
        if x:
            for j, y in enumerate(b): o[i + j] = (o[i + j] + x * y) % 3
    return o
def pmod(a, m):
    a = a[:]; dm = len(m) - 1; inv = 1 if m[-1] == 1 else 2
    for i in range(len(a) - 1, dm - 1, -1):
        f = (a[i] * inv) % 3
        if f:
            for j in range(dm + 1): a[i - dm + j] = (a[i - dm + j] - f * m[j]) % 3
    return trim(a[:dm])
def pdiv(a, b):
    a = a[:]; db = len(b) - 1; inv = 1 if b[-1] == 1 else 2; q = [0] * (len(a) - db)
    for i in range(len(a) - 1, db - 1, -1):
        f = (a[i] * inv) % 3; q[i - db] = f
        if f:
            for j in range(db + 1): a[i - db + j] = (a[i - db + j] - f * b[j]) % 3
    assert not any(a[:db]), "not exact"
    return q
def pgcd(a, b):
    a, b = trim(a[:]), trim(b[:])
    while b: a, b = b, pmod(a, b)
    return a
def frob(m, k):
    r = pmod([0, 1], m)
    for _ in range(k): r = pmod(pmul(pmul(r, r), r), m)
    return r
def minus_x(r, m):
    r = r[:] + [0] * max(0, 2 - len(r)); r[1] = (r[1] - 1) % 3
    return pmod(trim(r), m)
def is_prime(m):
    d = len(m) - 1
    if d < 1: return False
    if trim(minus_x(frob(m, d), m)): return False
    for q in primefactors(d):
        if len(pgcd(m, minus_x(frob(m, d // q), m))) > 1: return False
    return True

def bij3(n):
    r = []
    while n:
        d = n % 3 or 3; r.append(d); n = (n - d) // 3
    return r[::-1]
def poly(n): return [0 if d == 3 else d for d in bij3(n)][::-1]
def spell_poly(p): return "".join("3" if c == 0 else str(c) for c in reversed(p))
def val(s):
    v = 0
    for c in s: v = v * 3 + int(c)
    return v

# 1 and 4: count and nth, checked on every number up to 11 digits against a plain sieve of products
MAXL = 11
counts = {L: 2 * I(L - 1) for L in range(2, MAXL + 1)}
sieve = set()
monic = {d: [] for d in range(1, MAXL)}
for d in range(1, MAXL):
    for t in product(range(3), repeat=d):
        monic[d].append(list(t) + [1])
def code(p):
    v = 0
    for c in reversed(p): v = v * 3 + c
    return v
comp = bytearray(3 ** MAXL)
for d1 in range(1, MAXL - 1):
    for d2 in range(d1, MAXL - d1):
        for a in monic[d1]:
            for b in monic[d2]:
                comp[code(pmul(a, b))] = 1
def sieve_prime(v):
    p = poly(v)
    if len(p) < 2 or p[-1] == 0: return False
    inv = 1 if p[-1] == 1 else 2
    return not comp[code([(c * inv) % 3 for c in p])]
truth, formula = [], []
for L in range(2, MAXL + 1):
    start = (3 ** L - 1) // 2
    band = [v for v in range(start, start + 2 * 3 ** (L - 1)) if is_prime(poly(v))]
    assert len(band) == counts[L]
    formula += band
    truth += [v for v in range(start, start + 2 * 3 ** (L - 1)) if sieve_prime(v)]
nth_errors = sum(1 for a, b in zip(formula, truth) if a != b) + abs(len(formula) - len(truth))

# 2 and 3: the product of each length, and the divisibility test
def X(e):
    p = [0] * (3 ** e + 1); p[-1] = 1; p[1] = 2; return p          # x^(3^e) - x, low-first
products, test_ok = [], {}
for d in range(1, 6):
    num, den = [1], [1]
    for e in range(1, d + 1):
        if d % e == 0:
            m = mob(d // e)
            if m == 1: num = pmul(num, X(e))
            elif m == -1: den = pmul(den, X(e))
    Pi = pdiv(num, den)
    prod = [1]; ok = 0; tot = 0
    for t in product(range(3), repeat=d):
        m = list(t) + [1]
        pr = is_prime(m)
        if pr: prod = pmul(prod, m)
        tot += 1; ok += (pr == (not trim(pmod(Pi, m))))
    s = spell_poly(Pi)
    products.append({"digits": d + 1, "number": s if len(s) <= 80 else None, "length": len(s), "ones": s.count("1"),
                     "value": val(s) if len(s) <= 30 else None, "matches_product": prod == Pi, "primes": I(d)})
    test_ok[d + 1] = [ok, tot]
def digit_rule(v):
    ds = bij3(v); c = [0 if x == 3 else x for x in ds]
    return ds[-1] != 3 and sum(c) % 3 != 0 and sum(x * (-1) ** i for i, x in enumerate(reversed(c))) % 3 != 0
digit_rule_ok = all(digit_rule(v) == sieve_prime(v) for L in (3, 4) for v in range((3 ** L - 1) // 2, (3 ** L - 1) // 2 + 2 * 3 ** (L - 1)))

# 5: the generator. For d+1 digits fix one primitive carryless prime m_d, with a root alpha (alpha^(3^d - 1) = 1).
#    The j-th Lyndon word of length d over the digits 0, 1, 2, read in base 3 as k, gives the prime
#    (x - alpha^k)(x - alpha^(3k)) ... (x - alpha^(3^(d-1) k)). No testing. Two digits: 11, 12, 13.
#    The other half of each length is the mirror (swap 1 and 2).
def lyndon(d):
    out, w = [], [-1]
    while w:
        w[-1] += 1; m = len(w)
        if m == d: out.append(tuple(w))
        while len(w) < d: w.append(w[len(w) - m])
        while w and w[-1] == 2: w.pop()
    return out
def red(a, m):
    a = a[:]; d = len(m) - 1
    for i in range(len(a) - 1, d - 1, -1):
        f = a[i]
        if f:
            for j in range(d + 1): a[i - d + j] = (a[i - d + j] - f * m[j]) % 3
    return tuple((a[:d] + [0] * d)[:d])
def primitive_of(d):
    N = 3 ** d - 1
    qs = [q for q in range(2, N + 1) if N % q == 0 and all(q % p for p in range(2, int(q ** 0.5) + 1))]
    for t in product(range(3), repeat=d):
        m = list(t) + [1]
        if m[0] == 0: continue
        one = tuple([1] + [0] * (d - 1))
        def powx(e):
            r, b = list(one), list(red([0, 1], m))
            while e:
                if e & 1: r = list(red(pmul(r, b), m))
                b = list(red(pmul(b, b), m)); e >>= 1
            return tuple(r)
        if powx(N) == one and all(powx(N // q) != one for q in qs): return m
def make_length(d):
    m = primitive_of(d); N = 3 ** d - 1; zero = tuple([0] * d)
    exp, log, e = [], {}, tuple([1] + [0] * (d - 1))
    for k in range(N): exp.append(e); log[e] = k; e = red(pmul(list(e), [0, 1]), m)
    mul = lambda a, b: zero if a == zero or b == zero else exp[(log[a] + log[b]) % N]
    add = lambda a, b: tuple((x + y) % 3 for x, y in zip(a, b))
    made = []
    for w in lyndon(d):
        k = 0
        for c in w: k = k * 3 + c
        poly_, j = [tuple([1] + [0] * (d - 1))], k
        for _ in range(d):
            beta = tuple((-x) % 3 for x in exp[j % N]); new = [zero] * (len(poly_) + 1)
            for i, c in enumerate(poly_): new[i + 1] = add(new[i + 1], c); new[i] = add(new[i], mul(c, beta))
            poly_, j = new, j * 3
        made.append(("".join(map(str, w)), k, [c[0] for c in poly_]))
    return m, made
generator, gen_order = [], []
for d in range(1, MAXL):
    if d == 1:
        m, made = [1, 1], [("", 0, [1, 1]), ("", 0, [2, 1]), ("", 0, [0, 1])]
    else:
        m, made = make_length(d)
    real = {code(mm) for mm in monic[d] if not comp[code(mm)]} if d > 1 else {code(p) for _, _, p in made}
    got = {code(p) for _, _, p in made}
    halves = [val(spell_poly(p)) for _, _, p in made]
    mirror = [val(spell_poly([(2 * c) % 3 for c in p])) for _, _, p in made]
    gen_order += halves + mirror
    generator.append({"digits": d + 1, "start": spell_poly(m), "count": len(made), "distinct": len(got), "matches": got == real,
                      "words": [w for w, _, _ in made] if d <= 3 else None, "exponents": [k for _, k, _ in made] if d <= 3 else None,
                      "made": [spell_poly(p) for _, _, p in made] if d <= 3 else None})
# generation order, sorted inside each length, against the sieve
pos, gen_sorted = 0, []
for L in range(2, MAXL + 1):
    gen_sorted += sorted(gen_order[pos:pos + counts[L]]); pos += counts[L]
gen_errors = sum(1 for a, b in zip(gen_sorted, truth) if a != b) + abs(len(gen_sorted) - len(truth))

out = {"counts": counts, "nth_checked": len(truth), "nth_errors": nth_errors, "products": products, "test": test_ok,
       "digit_rule_3_4": digit_rule_ok, "generator": generator, "gen_checked": len(gen_sorted), "gen_errors": gen_errors,
       "gen_first": gen_order[:20],
       "examples": {str(n): formula[n - 1] for n in (1, 6, 7, 12, 13, 100, 1000, 5000, 10000, len(formula))}}
json.dump(out, open(os.path.join(HERE, "carryless3_exact.json"), "w"))
open(os.path.join(HERE, "..", "carryless3", "exact.js"), "w").write("window.CL3X=" + json.dumps(out, separators=(",", ":")) + ";\n")
for k in ("counts", "nth_checked", "nth_errors", "gen_checked", "gen_errors", "test", "digit_rule_3_4", "examples"): print(k, ":", out[k])
for p in products: print("product", p)
for g in generator: print("generator", {a: b for a, b in g.items() if a not in ("words", "made", "exponents")})
