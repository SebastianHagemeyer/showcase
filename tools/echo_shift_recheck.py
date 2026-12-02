"""Second look, on fresh numbers, at the three shift results that stood out in echo_bits_primes.py.

The first run used primes below 32,768. Here the same three questions are asked of bigger primes that the first run never touched:
  (p - 1) / 2 in N   for p with 17 bits and with 21 bits
  2p + 1 in N        for p with 19 bits
  2p in S            for p with 16 bits and with 17 bits
Comparison group as before: numbers of the same size with no factor 2, 3 or 5 that are not prime.

  python echo_shift_recheck.py     (writes echo_shift_recheck.json)
"""
import json, math, os, sys
from sympy import primerange
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from echo_last_only import info
N21 = set(json.load(open(os.path.join(HERE, "echo_level_scan_21.json")))["level"])
TOPP = 1 << 21
isp = bytearray(TOPP + 2)
for p in primerange(2, TOPP + 1): isp[p] = 1
def z2(a, na, b, nb):
    p = (a + b) / (na + nb); se = math.sqrt(p * (1 - p) * (1 / na + 1 / nb)); return ((a / na) - (b / nb)) / se if se else 0
def groups(b):
    c = [k for k in range(1 << (b - 1), 1 << b) if math.gcd(k, 30) == 1]
    return [k for k in c if isp[k]], [k for k in c if not isp[k]]
out = {}
def run(label, bits, f, member):
    a = na = c = nc = 0
    for b in bits:
        P, C = groups(b); a += sum(member(f(k)) for k in P); na += len(P); c += sum(member(f(k)) for k in C); nc += len(C)
    out[label] = {"bits": bits, "primes": na, "primes_hit": a, "others": nc, "others_hit": c, "share_primes": a / na, "share_others": c / nc, "z": z2(a, na, c, nc)}
    print(label, out[label])
inN = lambda x: x in N21
inS = lambda x: info(x)[2] == 1
run("half: (p - 1) / 2 in N", [17, 21], lambda p: (p - 1) // 2, inN)
run("double and add one: 2p + 1 in N", [19], lambda p: 2 * p + 1, inN)
run("double: 2p in S", [16, 17], lambda p: 2 * p, inS)
json.dump(out, open(os.path.join(HERE, "echo_shift_recheck.json"), "w"))
