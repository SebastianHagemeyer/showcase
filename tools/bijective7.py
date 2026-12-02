"""Bijective base 7 (digits 1 to 7, no zero) and where 67 sits (page bijective7/).

Ordinary carry: the digit sum keeps the remainder by 6, so every prime above 3 has root 5 or 7.
Carries dropped: 7 is prime, so carryless base 7 is clean (6 twins per prime, 6*I7(L-1) primes of each length),
its 3-digit primes multiply to a number of 1s and 7s, 67 = 124 splits as 16 x 13, and x^2 - 3 (174) stays prime.
The 67s in base 7: 2^k + 3 is a multiple of 7 whenever k is 2 more than a multiple of 3.

  python bijective7.py     (writes bijective7.json and ../bijective7/data.js)
"""
import json, os
from collections import Counter
from itertools import product
HERE = os.path.dirname(os.path.abspath(__file__))
SYM = "123456789ABCD"
P, LIMIT = 7, 100000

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
normal = sum(sv[:LIMIT + 1])

ordinary = {"first25": [spell(p, 7) for p in first[:25]],
            "last": dict(sorted(Counter(spell(p, 7)[-1] for p in first).items())),
            "root": {str(k): v for k, v in sorted(Counter(droot(p, 7) for p in first).items())},
            "mirror6": dict(Counter(spell(p, 6)[-1] + ">" + str(droot(p, 7)) for p in first if p > 3)),
            "root_rule_ok": all(droot(n, 7) == (1 if n == 1 else 6 if n % 6 == 0 else 7 if n % 6 == 1 else n % 6) for n in range(1, 200001))}
sixty7 = {"b6": spell(67, 6), "b7": spell(67, 7), "b12": spell(67, 12), "b13": spell(67, 13), "root7": droot(67, 7), "root13": SYM[droot(67, 13) - 1],
          "mod12": 67 % 12, "class": [p for p in first if p % 12 == 7][:12]}

# carryless base 7 (the field with 7 elements), polynomials high-first
def ev(p, x):
    v = 0
    for c in p: v = (v * x + c) % P
    return v
def pmod(a, b):
    a = a[:]
    while len(a) >= len(b):
        f = a[0] * pow(b[0], P - 2, P) % P
        for i in range(len(b)): a[i] = (a[i] - f * b[i]) % P
        a.pop(0)
    return a
def pmul(a, b):
    o = [0] * (len(a) + len(b) - 1)
    for i, x in enumerate(a):
        for j, y in enumerate(b): o[i + j] = (o[i + j] + x * y) % P
    return o
QUAD = [[1, b, c] for b in range(P) for c in range(P) if all(ev([1, b, c], x) for x in range(P))]
def irr(p):
    d = len(p) - 1
    if d < 1: return False
    if d == 1: return True
    if any(ev(p, x) == 0 for x in range(P)): return False
    if d <= 3: return True
    return not any(not any(pmod(p, q)) for q in QUAD)
def poly(n): return [d % 7 for d in bij(n, 7)]
def cstr(p): return "".join(str(c or 7) for c in p)
CL = [n for n in range(1, LIMIT + 1) if bij(n, 7)[0] != 7 and irr(poly(n))]
pad = sum(1 for n in range(1, LIMIT + 1) if bij(n, 7)[0] == 7)
nc = sum(1 for n in range(1, LIMIT + 1) if sv[n] and bij(n, 7)[0] != 7)
both = sum(1 for n in CL if sv[n])
by_len = {L: {"count": sum(1 for t in product(range(7), repeat=L) if t[0] != 0 and irr(list(t))), "formula": 6 * Iq(7, L - 1)} for L in range(2, 5)}
# product of the monic 3-digit primes = (x^48 - 1)/(x^6 - 1) = 1 + x^6 + ... + x^42
prod3 = [1]
for b, c in product(range(7), repeat=2):
    if irr([1, b, c]): prod3 = pmul(prod3, [1, b, c])
target = [0] * 43
for j in range(0, 43, 6): target[j] = 1
roots67 = [x for x in range(7) if ev(poly(67), x) == 0]
f67 = [[1, (-roots67[0]) % 7], [1, (-roots67[1]) % 7]]
assert pmul(*f67) == poly(67)
def order(a, m):
    k, v = 1, a % m
    while v != 1: v = v * a % m; k += 1
    return k
isp = lambda k: k > 1 and all(k % q for q in range(2, int(k ** 0.5) + 1))
ones = {k: {"prime": irr([1] * k) if k <= 5 else None, "rule": isp(k) and k != 7 and order(7, k) == k - 1} for k in range(2, 14)}
d = json.load(open(os.path.join(HERE, "clock60.json")))
ks = [r["k"] for r in d["families"]["67s"]["rows"]]
fam67 = {"k_mod3": dict(Counter(k % 3 for k in ks if k >= 3)), "last_b7": dict(Counter(str(((pow(2, k, 7) + 3) % 7) or 7) for k in ks if k >= 3)),
         "rule_ok": all((2 ** k + 3) % 7 == 0 for k in range(2, 400, 3))}

out = {"ordinary": ordinary, "sixty7": sixty7,
       "cl7": {"primes": len(CL), "both": both, "normal": normal, "padded": pad, "vs_chance": both / (len(CL) * nc / (LIMIT - pad)),
               "by_len": by_len, "first": [[spell(n, 7), n, bool(sv[n])] for n in CL[:30]], "prod3_matches": prod3 == target,
               "prod3": cstr(target), "prod3_count": sum(1 for b, c in product(range(7), repeat=2) if irr([1, b, c])),
               "f67": [cstr(f) for f in f67], "f67_values": [int(sum(((c or 7)) * 7 ** i for i, c in enumerate(reversed(f)))) for f in f67],
               "x2m3": cstr([1, 0, 4]), "x2m3_prime": irr([1, 0, 4]), "ones": ones},
       "fam67": fam67}
json.dump(out, open(os.path.join(HERE, "bijective7.json"), "w"))
os.makedirs(os.path.join(HERE, "..", "bijective7"), exist_ok=True)
open(os.path.join(HERE, "..", "bijective7", "data.js"), "w").write("window.B7=" + json.dumps(out, separators=(",", ":")) + ";\n")
print(json.dumps({k: v for k, v in out.items() if k != "cl7"}, indent=0)[:1500])
print({k: v for k, v in out["cl7"].items() if k != "first"})
