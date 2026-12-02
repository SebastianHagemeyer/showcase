"""Where the carries go (page carries/): ordinary multiplication against carryless, in base 2, 3 and 10.

Long multiplication first adds up columns (the column totals T_i). Carryless keeps T_i mod b in each column;
ordinary passes floor(T_i / b) on to the next column. So, exactly:
    ordinary = carryless + sum over i of floor(T_i / b) * b^(i+1)        (checked on random pairs)
Measured on random pairs of equal length: how many digits of the two answers differ, how many digits still
agree counting from the right, and the biggest carry. Then whether being a carryless prime says anything about
being an ordinary prime, by length, in base 2 and base 3 (ordinary digits 0 to b-1; carryless prime =
irreducible polynomial of the digits mod b).

  python carries.py     (writes carries.json and ../carries/data.js)
"""
import json, os, random
from itertools import product
HERE = os.path.dirname(os.path.abspath(__file__))
random.seed(7)

def digits(n, b):
    d = []
    while n: d.append(n % b); n //= b
    return d or [0]
def conv(a, c):
    o = [0] * (len(a) + len(c) - 1)
    for i, x in enumerate(a):
        for j, y in enumerate(c): o[i + j] += x * y
    return o
def compare(x, y, b):
    T = conv(digits(x, b), digits(y, b))
    cl = [t % b for t in T]; N = digits(x * y, b)
    L = max(len(cl), len(N)); cl += [0] * (L - len(cl)); N += [0] * (L - len(N))
    diff = [i for i in range(L) if cl[i] != N[i]]
    carry, big = 0, 0
    for t in T + [0] * (L - len(T)):
        s = t + carry; carry = s // b; big = max(big, carry)
    clv = sum(c * b ** i for i, c in enumerate(cl))
    ident = x * y == clv + sum((t // b) * b ** (i + 1) for i, t in enumerate(T))
    return len(diff) / L, (diff[0] if diff else L), big, ident

LENS = [4, 6, 8, 12, 16, 24, 32, 48, 64]
scramble, ident_ok = {}, True
for b in (2, 3, 10):
    rows = []
    for L in LENS:
        lo, hi = b ** (L - 1), b ** L - 1
        S = [compare(random.randint(lo, hi), random.randint(lo, hi), b) for _ in range(3000)]
        ident_ok &= all(s[3] for s in S)
        rows.append({"digits": L, "differ": sum(s[0] for s in S) / len(S), "agree_right": sum(s[1] for s in S) / len(S),
                     "biggest_carry": sum(s[2] for s in S) / len(S)})
    scramble[b] = {"rows": rows, "random_level": 1 - 1 / b}

# carryless primes against ordinary primes, by length
def irr2(n):
    d = n.bit_length() - 1
    if d < 1: return False
    for q in range(2, 1 << (d // 2 + 1)):
        a, qd = n, q.bit_length() - 1
        while a and a.bit_length() - 1 >= qd: a ^= q << (a.bit_length() - 1 - qd)
        if a == 0: return False
    return True
def irr3(n):
    p = digits(n, 3); d = len(p) - 1
    if d < 1: return False
    if d == 1: return True
    def rem(a, m):
        a = a[:]; dm = len(m) - 1
        for i in range(len(a) - 1, dm - 1, -1):
            f = a[i]
            if f:
                for j in range(dm + 1): a[i - dm + j] = (a[i - dm + j] - f * m[j]) % 3
        a = a[:dm]
        while a and a[-1] == 0: a.pop()
        return a
    for k in range(1, d // 2 + 1):
        for t in product(range(3), repeat=k):
            if not rem(p, list(t) + [1]): return False
    return True
N = 3 ** 13
sv = bytearray([1]) * (N + 1); sv[0] = sv[1] = 0
for i in range(2, int(N ** 0.5) + 1):
    if sv[i]: sv[i * i::i] = bytearray(len(sv[i * i::i]))
link = {"2": [], "3": []}
for L in range(4, 21):
    lo, hi = 1 << (L - 1), 1 << L
    ps = [n for n in range(lo | 1, hi, 2) if sv[n]]
    base_ = list(range(lo | 1, hi, 2))
    if len(ps) > 6000: ps = random.sample(ps, 6000)
    if len(base_) > 6000: base_ = random.sample(base_, 6000)
    a = sum(map(irr2, ps)) / len(ps); c = sum(map(irr2, base_)) / len(base_)
    link["2"].append({"len": L, "primes": a, "baseline": c, "ratio": a / c})
for L in range(3, 13):
    lo, hi = 3 ** (L - 1), 3 ** L
    ps = [n for n in range(lo, hi) if sv[n]]
    base_ = [n for n in range(lo, hi) if n % 2 and n % 3]
    if len(ps) > 4000: ps = random.sample(ps, 4000)
    if len(base_) > 4000: base_ = random.sample(base_, 4000)
    a = sum(map(irr3, ps)) / len(ps); c = sum(map(irr3, base_)) / len(base_)
    link["3"].append({"len": L, "primes": a, "baseline": c, "ratio": a / c})

out = {"identity_ok": ident_ok, "scramble": scramble, "link": link}
json.dump(out, open(os.path.join(HERE, "carries.json"), "w"))
os.makedirs(os.path.join(HERE, "..", "carries"), exist_ok=True)
open(os.path.join(HERE, "..", "carries", "data.js"), "w").write("window.CARRY=" + json.dumps(out, separators=(",", ":")) + ";\n")
print("identity:", ident_ok)
for b in scramble: print(b, [(r["digits"], round(r["differ"], 3), round(r["agree_right"], 2), round(r["biggest_carry"], 1)) for r in scramble[b]["rows"]])
for b in link: print(b, [(r["len"], round(r["ratio"], 2)) for r in link[b]])
