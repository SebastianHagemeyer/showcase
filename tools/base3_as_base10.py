"""Write each prime in base 3, then read those digits as an ordinary base 10 number.
2, 3, 5, 7, 11 -> 2, 10, 12, 21, 102. Is there a pattern in the new list?
Control: the same trick on non-primes that also avoid 2 and 3."""
import json, math
from collections import Counter
import gmpy2
from sympy import primerange

LIMIT = 1_000_000

def b3(n):
    s = ""
    while n:
        s = str(n % 3) + s
        n //= 3
    return s or "0"

primes = list(primerange(2, LIMIT))
pset = set(primes)
R = [int(b3(p)) for p in primes]

out = {"limit": LIMIT, "count": len(primes), "first": R[:30]}

# 1. even or odd, and what decides it
odd = [(p, r) for p, r in zip(primes, R) if r % 2]
out["odd_count"] = len(odd)
out["odd_all_p_is_1_mod_3"] = all(p % 3 == 1 for p, _ in odd)
out["even_all_p_is_2_mod_3"] = all(p % 3 == 2 for p, r in zip(primes, R) if r % 2 == 0 and p != 3)

# 2. last digit, mod 3, mod 9, mod 5, mod 11
out["last_digit"] = dict(sorted(Counter(r % 10 for r in R).items()))
out["mod3"] = dict(sorted(Counter(r % 3 for r in R).items()))
out["mod9"] = dict(sorted(Counter(r % 9 for r in R).items()))
out["mod11"] = dict(sorted(Counter(r % 11 for r in R).items()))
out["mod7"] = dict(sorted(Counter(r % 7 for r in R).items()))
# digital root of r (base 10) is digit sum mod 9; digit sum is always odd past 2
ds = [sum(map(int, str(r))) for r in R]
out["digit_sum_odd_all"] = all(d % 2 for d, p in zip(ds, primes) if p > 2)
out["droot"] = dict(sorted(Counter(1 + (r - 1) % 9 for r in R).items()))
# link: r mod 11 against p mod 4 (both are the alternating digit sum)
alt_ok = True
for p, r in zip(primes, R):
    s = str(r)[::-1]
    a = sum(int(c) * (-1) ** i for i, c in enumerate(s))
    if a % 4 != p % 4 or a % 11 != r % 11:
        alt_ok = False
        break
out["alternating_sum_link"] = alt_ok

# 3. how many of the new numbers are prime, against a control
def stats(nums):
    res = []
    for n in nums:
        r = int(b3(n))
        res.append(bool(gmpy2.is_prime(r)))
    return res

hit = [bool(gmpy2.is_prime(r)) for r in R]
out["new_primes"] = sum(hit)
out["new_primes_first"] = [(p, r) for p, r, h in zip(primes, R, hit) if h][:25]
ctrl = [n for n in range(5, LIMIT) if n % 2 and n % 3 and n not in pset]
chit = stats(ctrl)
out["control_count"] = len(ctrl)
out["control_primes"] = sum(chit)
out["rate_primes"] = sum(hit) / len(R)
out["rate_control"] = sum(chit) / len(ctrl)

# same comparison inside the fair lane: source number is 1 more than a multiple of 3 (so the reading is odd)
lane_p = [h for p, h in zip(primes, hit) if p % 3 == 1]
lane_c = [h for n, h in zip(ctrl, chit) if n % 3 == 1]
out["lane_primes"] = [sum(lane_p), len(lane_p)]
out["lane_control"] = [sum(lane_c), len(lane_c)]

# by size band (number of base 3 digits)
bands = {}
for p, h in zip(primes, hit):
    if p % 3 == 1:
        d = len(b3(p)); bands.setdefault(d, [0, 0, 0, 0]); bands[d][0] += h; bands[d][1] += 1
for n, h in zip(ctrl, chit):
    if n % 3 == 1:
        d = len(b3(n)); bands.setdefault(d, [0, 0, 0, 0]); bands[d][2] += h; bands[d][3] += 1
out["bands"] = {k: v for k, v in sorted(bands.items())}

# forecast: an odd number near 10^d not ruled out... simple 1/ln estimate with the known filters
# reading is odd, never a multiple of 5; multiple of 3 when digit sum is
exp = 0.0
for p, r in zip(primes, R):
    if p % 3 == 1 and r % 3:
        exp += (2 * 3 / 2 * 5 / 4) / math.log(r) if r > 3 else 0
out["forecast_simple"] = exp
out["odd_not_mult3"] = sum(1 for p, r in zip(primes, R) if p % 3 == 1 and r % 3)

# 4. gaps between neighbours in the new list
gaps = Counter(b - a for a, b in zip(R, R[1:]))
out["gaps_top"] = gaps.most_common(12)
out["gaps_distinct"] = len(gaps)

# 5. both ways: p prime, reading prime, and reading it again?
chain = []
for p, r, h in zip(primes, R, hit):
    if h:
        r2 = int(b3(r))
        if gmpy2.is_prime(r2):
            chain.append((p, r, r2))
out["double"] = chain[:10]
out["double_count"] = len(chain)

json.dump(out, open(__file__.replace(".py", ".json"), "w"), indent=1)
for k, v in out.items():
    print(k, ":", v)

# 6. the exact link: 10 and 3 differ by 7, so the reading and the prime leave the same remainder by 7
link7 = all((r - p) % 7 == 0 for p, r in zip(primes, R))
ctrl7 = [(n, h) for n, h in zip(ctrl, chit) if n % 3 == 1 and n % 7]
extra = {"reading_minus_prime_always_multiple_of_7": link7,
         "control_no_sevens": [sum(h for _, h in ctrl7), len(ctrl7)],
         "control_share_mult7": sum(1 for n in ctrl if n % 3 == 1 and n % 7 == 0) / sum(1 for n in ctrl if n % 3 == 1),
         "mult11": sum(1 for r in R if r % 11 == 0),
         "ctrl_mult11": sum(1 for n in ctrl if int(b3(n)) % 11 == 0)}
out.update(extra)
json.dump(out, open(__file__.replace(".py", ".json"), "w"), indent=1)
for k, v in extra.items():
    print(k, ":", v)
