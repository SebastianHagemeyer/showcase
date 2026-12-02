"""Looking hard for a link between the bits of the primes and the echo families.

S = "last digit only" numbers below 65,536, N = "no echo anywhere" numbers below 65,536.
Comparison group everywhere: numbers of the same bit length with no factor 2, 3 or 5 that are NOT prime.

  python echo_bits_primes.py     (writes echo_bits_primes.json; bundled for the page by echo_secret.py)
"""
import json, math, os, random
import numpy as np
import gmpy2
from sympy import primerange
HERE = os.path.dirname(os.path.abspath(__file__)); TOP = 65535; random.seed(11)
S = [int(l) for l in open(os.path.join(HERE, "..", "echo", "last-digit-only.txt")) if l.strip() and not l.startswith("#")]
N = json.load(open(os.path.join(HERE, "echo_level_scan.json")))["level"]; SS, NS = set(S), set(N)
isp = bytearray(TOP + 10)
for p in primerange(2, TOP + 10): isp[p] = 1
pc = lambda x: bin(x).count("1")
out = {}
def z2(a, na, b, nb):                      # two-sample z for shares a/na and b/nb
    p = (a + b) / (na + nb); se = math.sqrt(p * (1 - p) * (1 / na + 1 / nb)); return ((a / na) - (b / nb)) / se if se else 0
def groups(b):
    lo, hi = 1 << (b - 1), min((1 << b) - 1, TOP); c = [k for k in range(lo, hi + 1) if math.gcd(k, 30) == 1]
    return [k for k in c if isp[k]], [k for k in c if not isp[k]]

# 1. bit by bit: how often is each bit a 1, for 16-bit primes, S, N (position 1 = the leading bit)
def profile(xs, b): return [sum((x >> (b - 1 - i)) & 1 for x in xs) / len(xs) for i in range(b)]
P16, C16 = groups(16)
out["profile16"] = {"primes": profile(P16, 16), "others": profile(C16, 16), "S": profile([k for k in S if k >= 32768], 16), "N": profile([k for k in N if k >= 32768], 16)}
mid = lambda v: max(abs(x - 0.5) for x in v[1:-1])
out["profile16_max_off_half"] = {k: mid(v) for k, v in out["profile16"].items()}

# 2. count of ones: are primes balanced (half ones) more often than the comparison group?
bal = {}
for b in (8, 12, 16):
    Pb, Cb = groups(b); a = sum(pc(k) * 2 == b for k in Pb); c = sum(pc(k) * 2 == b for k in Cb)
    bal[str(b)] = {"primes": len(Pb), "primes_balanced": a, "others": len(Cb), "others_balanced": c, "z": z2(a, len(Pb), c, len(Cb)),
                   "mean_ones_primes": sum(map(pc, Pb)) / len(Pb), "mean_ones_others": sum(map(pc, Cb)) / len(Cb)}
out["balanced"] = bal

# 3. shared bits: how many bits must change to turn a number into the nearest member of N (or S)?
def nearest(xs, members):
    m = np.array(members, dtype=np.uint32); res = []
    for x in xs:
        v = np.bitwise_xor(m, np.uint32(x)); v = v - ((v >> 1) & 0x55555555); v = (v & 0x33333333) + ((v >> 2) & 0x33333333); v = (v + (v >> 4)) & 0x0F0F0F0F
        res.append(int(((v * 0x01010101) >> 24).min()))
    return res
near = {}
for b in (12, 16):
    Pb, Cb = groups(b); lo, hi = 1 << (b - 1), (1 << b) - 1
    for name, mem in (("N", [k for k in N if lo <= k <= hi]), ("S", [k for k in S if lo <= k <= hi])):
        a, c = nearest(Pb, mem), nearest(Cb, mem); ma, mc = sum(a) / len(a), sum(c) / len(c)
        sd = math.sqrt((np.var(a) / len(a)) + (np.var(c) / len(c)))
        near["%s_%d" % (name, b)] = {"members": len(mem), "primes_mean": ma, "others_mean": mc, "z": (ma - mc) / sd if sd else 0}
out["nearest"] = near

# 4. register shift, going round: rotate the bits; how many of the rotations land in S, in N?
def rots(k, b):
    w = format(k, "0%db" % b); return [int(w[i:] + w[:i], 2) for i in range(1, b) if w[i] == "1"]
rot = {}
for b in (12, 13, 14, 16):
    Pb, Cb = groups(b)
    for name, mem in (("S", SS), ("N", NS)):
        a = [sum(r in mem for r in rots(k, b)) for k in Pb]; c = [sum(r in mem for r in rots(k, b)) for k in Cb]
        ha, hc = sum(v > 0 for v in a), sum(v > 0 for v in c)
        rot["%s_%d" % (name, b)] = {"primes": len(Pb), "primes_hit": ha, "others": len(Cb), "others_hit": hc, "z": z2(ha, len(Pb), hc, len(Cb))}
out["rotations"] = rot

# 5. register shift, not going round: is (p-1)/2, 2p or 2p+1 a member more often when p is prime?
sh = {}
for label, f in (("half: (p - 1) / 2", lambda p: (p - 1) // 2), ("double: 2p", lambda p: 2 * p), ("double and add one: 2p + 1", lambda p: 2 * p + 1)):
    for name, mem in (("S", SS), ("N", NS)):
        a = na = c = nc = 0
        for b in range(8, 16):
            Pb, Cb = groups(b)
            a += sum(f(k) in mem for k in Pb); na += len(Pb); c += sum(f(k) in mem for k in Cb); nc += len(Cb)
        sh["%s | %s" % (label, name)] = {"primes": na, "primes_hit": a, "others": nc, "others_hit": c, "z": z2(a, na, c, nc)}
out["shifts"] = sh

# 6. a bigger run of "do their families hold more primes": every S and N family, and a matched set of other families, rows 40 to 600
SIEVE = 2000; small = gmpy2.mpz(math.prod(primerange(2, SIEVE))); base = lambda n: math.exp(0.5772156649) * math.log(SIEVE) / (n * math.log(2))
def fam(k):
    w = bin(k)[2:]; L = len(w); x = gmpy2.mpz(0); f = 0; e = 0.0
    for n in range(1, 601):
        x = 2 * x + int(w[(n - 1) % L])
        if n < 40 or gmpy2.gcd(x, small) != 1: continue
        e += base(n); f += gmpy2.is_strong_prp(x, 3)
    return f, e
mem = [k for k in S if k >= 256] + [k for k in N if k >= 256]
ctrl = []
for k in mem:
    b = k.bit_length()
    while True:
        c = random.randrange(1 << (b - 1), 1 << b)
        if c not in SS and c not in NS: ctrl.append(c); break
acc = {}
for g, xs in (("S", [k for k in S if k >= 256]), ("N", [k for k in N if k >= 256]), ("other", ctrl)):
    f = e = 0
    for k in xs: a, b_ = fam(k); f += a; e += b_
    acc[g] = [f, e, len(xs)]
r0 = acc["other"][0] / acc["other"][1]
out["family_primes_big"] = {g: {"families": v[2], "primes": int(v[0]), "forecast": v[1], "ratio": v[0] / v[1], "z_vs_other": (v[0] - v[1] * r0) / math.sqrt(v[1] * r0 + (v[1] * r0) ** 2 / acc["other"][0])} for g, v in acc.items()}

# 7. the prime powers of the 67s and 97s, against numbers on the same live hours of the 60-hour clock and of the same size
K = {"67s": (1, 3, [12,15,16,18,28,30,55,67,84,228,390,784,1110,1704,2008,2139,2191,2367,2370,4002,4060,4062,4552,5547,8739,17187,17220,17934,20724,22732,25927,31854,33028,35754,38244,39796,40347,55456,58312]),
     "97s": (3, 1, [8,12,18,30,36,41,66,189,201,209,276,353,408,438,534,2208,2816,3168,3189,3912,20909,34350,42294,42665,44685,48150,54792,55182,59973])}
pw = {}
for name, (A, C, ks) in K.items():
    live = {h for h in range(60) if math.gcd(A * 2 ** h + C, 2 ** 60 - 1) == 1}; r = {}
    for mname, mset in (("S", SS), ("N", NS)):
        exp = 0.0
        for k in ks:
            b = k.bit_length(); pool = [j for j in range(1 << (b - 1), 1 << b) if j % 60 in live]; exp += sum(j in mset for j in pool) / len(pool)
        hit = [k for k in ks if k in mset]
        # chance of at least this many by luck (Poisson)
        pv = 1 - sum(math.exp(-exp) * exp ** i / math.factorial(i) for i in range(len(hit)))
        r[mname] = {"hits": len(hit), "expected": exp, "which": hit, "chance_of_at_least": pv}
    pw[name] = {"powers": len(ks), **r}
out["powers_fair"] = pw
out["primes_in"] = {"S": [k for k in S if isp[k]][:14], "N": [k for k in N if isp[k]][:14]}
json.dump(out, open(os.path.join(HERE, "echo_bits_primes.json"), "w"))
for k, v in out.items():
    if k == "profile16": print(k, ":", {a: [round(x, 3) for x in b] for a, b in v.items()})
    else: print(k, ":", json.dumps(v)[:1500])
