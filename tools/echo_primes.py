"""Do the primes line up between no-echo families, and are no-echo numbers prime more or less often than they should be?

1. The 26 eight-bit numbers with no echo anywhere. For each family, the rows 40..ROWS whose number is prime.
   For every pair of families: rows where both are prime, against what independent chance gives for those two
   families (same odd rows, same small-prime sieve, calibrated to each family's own count).
2. The 5,504 no-echo numbers below 2^16 themselves: how many are prime, against numbers of the same kind
   (odd, not a multiple of 3 or 5) and the same size.

  python echo_primes.py     (writes echo_primes.json)
"""
import json, math, os
import gmpy2
from sympy import primerange
HERE = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(HERE, "echo_level_scan.json")))["level"]
ROWS, LO, SIEVE = 1000, 40, 2000
small = gmpy2.mpz(math.prod(primerange(2, SIEVE)))
fams = [k for k in T if 128 <= k < 256]
cand, prime = {}, {}
for k in fams:
    w = bin(k)[2:]; x = gmpy2.mpz(0); c, p = set(), set()
    for n in range(1, ROWS + 1):
        x = 2 * x + int(w[(n - 1) % 8])
        if n < LO or gmpy2.gcd(x, small) != 1: continue
        c.add(n)
        if gmpy2.is_strong_prp(x, 3) and gmpy2.is_strong_prp(x, 5): p.add(n)
    cand[k], prime[k] = c, p
# chance that a survivor of the sieve at row n is prime: about e^gamma * ln(SIEVE) / (n ln 2); scale per family to its own count
base = lambda n: math.exp(0.5772156649) * math.log(SIEVE) / (n * math.log(2))
scale = {k: len(prime[k]) / max(sum(base(n) for n in cand[k]), 1e-9) for k in fams}
obs = exp = 0.0; pairs = 0; var = 0.0; best = []
for i, a in enumerate(fams):
    for b in fams[i + 1:]:
        pairs += 1; sh = prime[a] & prime[b]; obs += len(sh)
        e = sum(min(1, scale[a] * base(n)) * min(1, scale[b] * base(n)) for n in cand[a] & cand[b]); exp += e
        if sh: best.append((len(sh), a, b, sorted(sh)))
best.sort(reverse=True)
tot = sum(len(prime[k]) for k in fams); totc = sum(len(cand[k]) for k in fams)
out = {"families": len(fams), "rows": ROWS, "from_row": LO, "sieve": SIEVE, "primes_total": tot, "expected_singles_unscaled": sum(base(n) for k in fams for n in cand[k]),
       "pairs": pairs, "shared_observed": int(obs), "shared_expected": exp, "top_pairs": best[:5],
       "per_family": {str(k): sorted(prime[k]) for k in fams}}
# 2. the numbers themselves
kind = [k for k in T if k % 2 and k % 3 and k % 5]
found = sum(1 for k in kind if gmpy2.is_prime(k))
expd = sum((1 / math.log(k)) / ((1 / 2) * (2 / 3) * (4 / 5)) for k in kind)
out["numbers"] = {"terms": len(T), "odd_not_3_5": len(kind), "primes": found, "expected": expd, "z": (found - expd) / math.sqrt(expd)}
json.dump(out, open(os.path.join(HERE, "echo_primes.json"), "w"))
print({k: v for k, v in out.items() if k != "per_family"})
print("primes per family:", {k: len(v) for k, v in out["per_family"].items()})
