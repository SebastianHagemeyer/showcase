"""Carryless multiplication in bijective base 3, and the primes it makes.

Bijective base 3 counts 1, 2, 3, 11, 12, 13, 21 ... with no zero. Carryless multiplication is school
long multiplication with the carries dropped: each column wraps back into 1-3, so 3 acts as zero.
That is arithmetic on polynomials with coefficients mod 3, and its primes are the irreducible ones.

Checks, for the page carryless3/:
  - carryless primes by number of digits (against the known count of irreducible polynomials)
  - carryless primes up to 100,000 against the ordinary primes
  - the carryless-only primes (one of each mirror pair): never a multiple of 3, multiples of 4 half as often
  - strings of ones: which are carryless primes, and the rule that predicts it
  - a gap test on the numbers that are prime both ways, against random samples
  - carryless base 13 (clean) and carryless base 12 (breaks), for comparison

  python carryless3.py     (writes carryless3.json and ../carryless3/data.js, about a minute)
"""
import json, os, random, statistics as st
from itertools import product
HERE = os.path.dirname(os.path.abspath(__file__))
LIMIT, MAXDEG = 100000, 10

def bij(n, k=3):
    out = []
    while n:
        d = n % k or k
        out.append(d)
        n = (n - d) // k
    return out[::-1]

def code(p, m=3):
    v = 0
    for d in p: v = v * m + d
    return v

def fromcode(c, m=3):
    o = []
    while c: o.append(c % m); c //= m
    return o[::-1]

def mul(a, b, m=3):
    o = [0] * (len(a) + len(b) - 1)
    for i, x in enumerate(a):
        if x:
            for j, y in enumerate(b): o[i + j] = (o[i + j] + x * y) % m
    return o

# ---------- carryless base 3: sieve every polynomial up to degree 10 ----------
comp = bytearray(3 ** (MAXDEG + 1))
monic = {d: [fromcode(c) for c in range(3 ** d, 2 * 3 ** d)] for d in range(1, MAXDEG + 1)}
for d1 in range(1, MAXDEG):
    for d2 in range(d1, MAXDEG + 1 - d1):
        for a in monic[d1]:
            for b in monic[d2]:
                comp[code(mul(a, b))] = 1

def cl_prime_poly(p):
    if len(p) < 2: return False
    inv = 1 if p[0] == 1 else 2
    return not comp[code([(c * inv) % 3 for c in p])]

def poly_of(n):
    return [0 if d == 3 else d for d in bij(n)]

sieve = bytearray([1]) * (LIMIT + 1); sieve[0] = sieve[1] = 0
for i in range(2, int(LIMIT ** 0.5) + 1):
    if sieve[i]: sieve[i * i::i] = bytearray(len(sieve[i * i::i]))

# by number of digits (all strings with no leading 3, both mirror twins counted)
by_len = {}
for L in range(2, 8):
    c = 0
    for t in product((1, 2, 0), repeat=L):
        if t[0] != 0 and cl_prime_poly(list(t)): c += 1
    by_len[L] = c

padded = sum(1 for n in range(1, LIMIT + 1) if bij(n)[0] == 3)
canon = LIMIT - padded
CL = [n for n in range(1, LIMIT + 1) if bij(n)[0] != 3 and cl_prime_poly(poly_of(n))]
BOTH = [n for n in CL if sieve[n]]
normal = sum(sieve)
normal_canon = sum(1 for n in range(1, LIMIT + 1) if sieve[n] and bij(n)[0] != 3)
expected = len(CL) * normal_canon / canon

# carryless-only, one of each mirror pair (leading digit 1), against other composites with leading 1
only = [n for n in CL if not sieve[n] and bij(n)[0] == 1]
base = [n for n in range(1, LIMIT + 1) if bij(n)[0] == 1 and len(bij(n)) > 1 and not sieve[n]]
frac = lambda lst, f: sum(1 for n in lst if f(n)) / len(lst)
only_rules = {"count": len(only), "baseline_count": len(base),
              "mult3": [frac(only, lambda n: n % 3 == 0), frac(base, lambda n: n % 3 == 0)],
              "mult4": [frac(only, lambda n: n % 4 == 0), frac(base, lambda n: n % 4 == 0)],
              "even": [frac(only, lambda n: n % 2 == 0), frac(base, lambda n: n % 2 == 0)],
              "ones_share": [sum(bin(n).count("1") / n.bit_length() for n in only) / len(only),
                             sum(bin(n).count("1") / n.bit_length() for n in base) / len(base)]}

# strings of ones
def isprime(n):
    if n < 2: return False
    i = 2
    while i * i <= n:
        if n % i == 0: return False
        i += 1
    return True
def order3(p):
    k, v = 1, 3 % p
    while v != 1: v = v * 3 % p; k += 1
    return k
def irreducible_brute(p):
    d = len(p) - 1
    def rem(a, b):
        a = a[:]
        while len(a) >= len(b):
            f = a[0]
            if f:
                for i in range(len(b)): a[i] = (a[i] - f * b[i]) % 3
            a.pop(0)
        return a
    for k in range(1, d // 2 + 1):
        for t in product(range(3), repeat=k):
            if not any(rem(p, [1, *t])): return False
    return True
ones = []
for k in range(2, 16):
    rule = isprime(k) and k != 3 and order3(k) == k - 1
    ones.append({"k": k, "value": (3 ** k - 1) // 2, "carryless_prime": irreducible_brute([1] * k), "rule": rule,
                 "normal_prime": isprime((3 ** k - 1) // 2)})
big_ones = None
try:
    import gmpy2
    big_ones = []
    for k in range(2, 1200):
        if isprime(k) and gmpy2.is_prime((3 ** k - 1) // 2, 25):
            big_ones.append({"k": k, "carryless_prime": k != 3 and order3(k) == k - 1})
except ImportError:
    pass

# gap test on the numbers prime both ways
def gap_stats(seq):
    d3 = [seq[k] - seq[k - 3] for k in range(3, len(seq))]
    sign = [d3[k] > d3[k - 1] for k in range(1, len(d3))]
    alt = sum(1 for k in range(1, len(sign)) if sign[k] != sign[k - 1]) / (len(sign) - 1)
    g = [seq[k] - seq[k - 1] for k in range(1, len(seq))]
    m, v = st.mean(g), st.pvariance(g)
    ac3 = sum((g[k] - m) * (g[k - 3] - m) for k in range(3, len(g))) / ((len(g) - 3) * v)
    return [alt, ac3]
NP = [n for n in range(2, LIMIT + 1) if sieve[n]]
ctrl = []
for seed in range(5):
    random.seed(seed); ctrl.append(gap_stats(sorted(random.sample(NP, len(BOTH)))))
gaps = {"both": gap_stats(BOTH), "random_min": [min(c[i] for c in ctrl) for i in range(2)], "random_max": [max(c[i] for c in ctrl) for i in range(2)]}

# ---------- carryless base 13 (13 is prime: clean) ----------
P13 = 13
def ev(p, x):
    v = 0
    for c in p: v = (v * x + c) % P13
    return v
def pmod(a, b):
    a = a[:]
    while len(a) >= len(b):
        f = a[0]
        for i in range(len(b)): a[i] = (a[i] - f * b[i]) % P13
        a.pop(0)
    return a
quads = [[1, b, c] for b in range(P13) for c in range(P13) if all(ev([1, b, c], x) for x in range(P13))]
def irr13(p):
    d = len(p) - 1
    if d < 1: return False
    if d == 1: return True
    if any(ev(p, x) == 0 for x in range(P13)): return False
    if d <= 3: return True
    inv = pow(p[0], P13 - 2, P13); m = [(c * inv) % P13 for c in p]
    return not any(not any(pmod(m, q)) for q in quads)
cl13 = []; canon13 = 0; normcanon13 = 0
for n in range(1, LIMIT + 1):
    ds = bij(n, 13)
    if ds[0] == 13: continue
    canon13 += 1; normcanon13 += sieve[n]
    if irr13([d % 13 for d in ds]): cl13.append(n)
both13 = sum(1 for n in cl13 if sieve[n])
len13 = {}
for n in cl13:
    L = len(bij(n, 13))
    if L <= 4: len13[L] = len13.get(L, 0) + 1
base13 = {"carryless_primes": len(cl13), "both": both13, "share_of_normal": both13 / normal,
          "vs_chance": both13 / (len(cl13) * normcanon13 / canon13), "by_len": len13}

# ---------- carryless base 12 (12 = 4 x 3: breaks) ----------
def strip(p):
    i = 0
    while i < len(p) - 1 and p[i] == 0: i += 1
    return tuple(p[i:])
polys12 = [tuple(t) for L in range(1, 4) for t in product(range(12), repeat=L) if t[0] != 0 or L == 1]
P12 = set(polys12)
units12 = [a for a in polys12 if any(strip(mul(a, b, 12)) == (1,) for b in polys12)]
zero12 = [a for a in polys12 if a != (0,) and any(b != (0,) and strip(mul(a, b, 12)) == (0,) for b in polys12)]
nonunits = [a for a in polys12 if a not in units12 and a != (0,)]
fact12 = {}
for a in nonunits:
    for b in nonunits:
        p = strip(mul(a, b, 12))
        if p in P12: fact12.setdefault(p, []).append((a, b))
irr12 = [a for a in nonunits if a not in fact12]
base12 = {"strings": len(polys12), "units": len(units12), "zero_divisors": len(zero12), "irreducible": len(irr12), "candidates": len(nonunits)}

out = {
    "limit": LIMIT, "by_len": by_len, "padded": padded, "canonical": canon,
    "carryless_primes": len(CL), "both": len(BOTH), "normal_primes": normal, "expected_overlap": expected,
    "only_rules": only_rules, "ones": ones, "big_ones": big_ones, "gaps": gaps,
    "base13": base13, "base12": base12,
}
json.dump(out, open(os.path.join(HERE, "carryless3.json"), "w"))
os.makedirs(os.path.join(HERE, "..", "carryless3"), exist_ok=True)
open(os.path.join(HERE, "..", "carryless3", "data.js"), "w").write("window.CL3=" + json.dumps(out, separators=(",", ":")) + ";\n")
for k in ("by_len", "padded", "carryless_primes", "both", "normal_primes", "expected_overlap", "only_rules", "big_ones", "gaps", "base13", "base12"):
    print(k, ":", out[k])
print("ones:", [(o["k"], o["carryless_prime"], o["rule"]) for o in ones])
