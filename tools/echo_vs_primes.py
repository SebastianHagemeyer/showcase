"""Are the echo families linked to the primes? Nine tests, each against a fair comparison.

S = numbers below 65,536 that are level in every place except the last ("last digit only", from echo_last_only.py)
N = numbers below 65,536 with no echo anywhere (from echo_level_scan.json)

  python echo_vs_primes.py     (writes echo_vs_primes.json; bundled for the page by echo_secret.py)
"""
import json, math, os, random
from collections import Counter
import gmpy2
from sympy import primerange
HERE = os.path.dirname(os.path.abspath(__file__))
TOP = 65535
S = [int(l) for l in open(os.path.join(HERE, "..", "echo", "last-digit-only.txt")) if l.strip() and not l.startswith("#")]
N = json.load(open(os.path.join(HERE, "echo_level_scan.json")))["level"]
SS, NS = set(S), set(N)
isp = bytearray(TOP + 10)
for p in primerange(2, TOP + 10): isp[p] = 1
out = {"top": TOP, "S": len(S), "N": len(N), "primes": sum(isp[:TOP + 1])}

# 1. are they prime more often? compare within the same bit length, among numbers with no factor 2, 3 or 5
def stratified(members, shift=0):
    rate = {}
    for b in range(1, 17):
        lo, hi = 1 << (b - 1), min((1 << b) - 1, TOP)
        c = [k for k in range(lo, hi + 1) if math.gcd(k, 30) == 1]
        rate[b] = (sum(isp[k] for k in c) / len(c)) if c else 0
    obs = exp = n = 0
    for k in members:
        j = k + shift
        if j < 7 or j > TOP or math.gcd(j, 30) != 1: continue
        n += 1; obs += isp[j]; exp += rate[j.bit_length()]
    return {"could_be_prime": n, "primes": obs, "expected": exp, "z": (obs - exp) / math.sqrt(exp) if exp else 0}
out["prime_rate"] = {"S": stratified(S), "N": stratified(N)}

# 2. do primes sit next to them? the same test on k + t
out["neighbours"] = {str(t): {"S": stratified(S, t), "N": stratified(N, t)} for t in (-6, -4, -2, -1, 1, 2, 4, 6)}

# 3. counts by size: do they grow like the primes?
rows = []
for b in range(4, 17):
    lo, hi = 1 << (b - 1), (1 << b) - 1
    rows.append({"bits": b, "numbers": hi - lo + 1, "S": sum(1 for k in S if lo <= k <= hi), "N": sum(1 for k in N if lo <= k <= hi), "primes": sum(isp[lo:hi + 1])})
out["by_bits"] = rows
def corr(a, b):
    ma, mb = sum(a) / len(a), sum(b) / len(b)
    va = sum((x - ma) ** 2 for x in a); vb = sum((y - mb) ** 2 for y in b)
    return sum((x - ma) * (y - mb) for x, y in zip(a, b)) / math.sqrt(va * vb)
# link between the share of S and the share of primes, size by size (shares, so the common growth is taken out)
out["share_link"] = {"S": corr([r["S"] / r["numbers"] for r in rows], [r["primes"] / r["numbers"] for r in rows]),
                     "N": corr([r["N"] / r["numbers"] for r in rows], [r["primes"] / r["numbers"] for r in rows])}
out["running"] = [{"below": x + 1, "S": sum(1 for k in S if k <= x), "N": sum(1 for k in N if k <= x), "primes": sum(isp[:x + 1])} for x in (255, 1023, 4095, 16383, 65535)]

# 4. remainders: digital root (mod 9), base 3, base 8 and base 10 last digits, for S, N, the primes and all numbers
P = [p for p in range(2, TOP + 1) if isp[p]]
def dist(xs, m): c = Counter(x % m for x in xs); return [c.get(r, 0) / len(xs) for r in range(m)]
out["residues"] = {str(m): {"S": dist(S, m), "N": dist(N, m), "primes": dist(P, m)} for m in (3, 8, 9, 10)}
# digital root shares (1..9): remainder by 9 with 0 shown as 9
# how alike are S and the primes? total variation distance between the two spreads, against S and all numbers
tv = lambda a, b: sum(abs(x - y) for x, y in zip(a, b)) / 2
out["alike"] = {str(m): {"S_vs_primes": tv(dist(S, m), dist(P, m)), "S_vs_all": tv(dist(S, m), [1 / m] * m), "N_vs_primes": tv(dist(N, m), dist(P, m)), "N_vs_all": tv(dist(N, m), [1 / m] * m)} for m in (3, 8, 9, 10)}

# 5. do their families hold more primes? every number with 9 to 12 bits, rows 40 to 400, against the small-prime forecast
SIEVE = 2000; small = gmpy2.mpz(math.prod(primerange(2, SIEVE))); base = lambda n: math.exp(0.5772156649) * math.log(SIEVE) / (n * math.log(2))
acc = {"S": [0, 0.0, 0], "N": [0, 0.0, 0], "other": [0, 0.0, 0]}
for k in range(256, 4096):
    w = bin(k)[2:]; L = len(w); x = gmpy2.mpz(0); f = 0; e = 0.0
    for n in range(1, 401):
        x = 2 * x + int(w[(n - 1) % L])
        if n < 40 or gmpy2.gcd(x, small) != 1: continue
        e += base(n)
        if gmpy2.is_strong_prp(x, 3): f += 1
    g = "S" if k in SS else "N" if k in NS else "other"
    acc[g][0] += f; acc[g][1] += e; acc[g][2] += 1
r0 = acc["other"][0] / acc["other"][1]
out["family_primes"] = {g: {"families": v[2], "primes": v[0], "forecast": v[1], "ratio": v[0] / v[1] if v[1] else 0,
                            "z_vs_other": (v[0] - v[1] * r0) / math.sqrt(v[1] * r0) if v[1] else 0} for g, v in acc.items()}

# 6. the known prime powers of the 67s and 97s: are they members more often than chance?
K67 = [1,2,3,4,6,7,12,15,16,18,28,30,55,67,84,228,390,784,1110,1704,2008,2139,2191,2367,2370,4002,4060,4062,4552,5547,8739,17187,17220,17934,20724,22732,25927,31854,33028,35754,38244,39796,40347,55456,58312]
K97 = [1,2,5,6,8,12,18,30,36,41,66,189,201,209,276,353,408,438,534,2208,2816,3168,3189,3912,20909,34350,42294,42665,44685,48150,54792,55182,59973]
shareS = {r["bits"]: r["S"] / r["numbers"] for r in rows}; shareN = {r["bits"]: r["N"] / r["numbers"] for r in rows}
def powers(Ks):
    ks = [k for k in Ks if 8 <= k <= TOP]
    return {"powers": len(ks), "in_S": sum(k in SS for k in ks), "expect_S": sum(shareS[k.bit_length()] for k in ks), "in_N": sum(k in NS for k in ks), "expect_N": sum(shareN[k.bit_length()] for k in ks),
            "which_S": [k for k in ks if k in SS], "which_N": [k for k in ks if k in NS]}
out["powers"] = {"67s": powers(K67), "97s": powers(K97)}

# 7. the proved infinite family 2^m + 1: every member is a multiple of 3
fam = [2 ** m + 1 for m in range(5, 400, 4) if (m + 1) % 5]
out["family_2m1"] = {"tested": len(fam), "multiples_of_3": sum(1 for x in fam if x % 3 == 0)}
# 8. the all-ones family 2^m - 1 is in S for every m; it is prime only for the Mersenne exponents
out["all_ones"] = {"in_S_below_top": sum(1 for m in range(1, 17) if (2 ** m - 1) in SS), "of": 16, "prime_m": [m for m in range(1, 17) if isp[2 ** m - 1]]}

# 9. gaps: is the spacing of S like the spacing of primes? compare the spread of gaps (standard deviation over mean) in the top size
def cv(xs):
    g = [b - a for a, b in zip(xs, xs[1:])]; m = sum(g) / len(g); return math.sqrt(sum((v - m) ** 2 for v in g) / len(g)) / m, max(g)
top16 = lambda xs: [k for k in xs if k >= 32768]
out["gaps"] = {"S": dict(zip(("cv", "max"), cv(top16(S)))), "N": dict(zip(("cv", "max"), cv(top16(N)))), "primes": dict(zip(("cv", "max"), cv(top16(P))))}
json.dump(out, open(os.path.join(HERE, "echo_vs_primes.json"), "w"))
for k, v in out.items(): print(k, ":", json.dumps(v)[:700])
