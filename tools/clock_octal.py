"""Why the 67s' dead hours are dead, seen through base 8 and its bigger cousins.
2^k + 3 written in base 2^m is a leading digit 2^(k mod m), zeros, then a 3.
A digit sum in base 2^m keeps the remainder by any divisor of 2^m - 1.
So the leading digit alone decides whether a small prime divides the number."""
import json, math
import gmpy2
from sympy import factorint, n_order, isprime

K = [1,2,3,4,6,7,12,15,16,18,28,30,55,67,84,228,390,784,1110,1704,2008,2139,2191,2367,2370,4002,4060,4062,4552,5547,8739,17187,17220,17934,20724,22732,25927,31854,33028,35754,38244,39796,40347,55456,58312,122550,205962,235326,363120,479844,685578,742452,1213815,1434400,1594947,1875552,1940812,2205444]
out = {}

# 1. the octal shape: lead digit 1, 2 or 4 by k mod 3, zeros, then 3
shape_ok = all(gmpy2.digits(gmpy2.mpz(2) ** k + 3, 8) == "124"[k % 3] + "0" * (k // 3 - 1) + "3" for k in range(3, 3000))
out["octal_shape_ok_3_to_2999"] = shape_ok
lead = {"1": 0, "2": 0, "4": 0}
for k in K:
    lead["124"[k % 3]] += 1
out["known_primes_by_octal_lead"] = lead           # the one "4" is k = 2, the number 7 itself
out["lead4_powers"] = [k for k in K if k % 3 == 2]

# 2. each dead lane as "leading digit plus 3" in some base 2^m
lanes = []
for p in [5, 7, 11, 13, 61]:
    m = n_order(2, p)
    r = next(r for r in range(m) if (pow(2, r, p) + 3) % p == 0)
    lanes.append({"p": p, "cycle": m, "dead": r, "base": "2^%d" % m, "lead_plus_3": 2 ** r + 3,
                  "factor": {int(a): int(b) for a, b in factorint(2 ** r + 3).items()} if r < 40 else None})
out["lanes"] = lanes

# 3. the whole clock in one line: hour r is dead exactly when 2^r + 3 shares a factor with 2^60 - 1
M = 2 ** 60 - 1
live = [r for r in range(60) if math.gcd(2 ** r + 3, M) == 1]
out["live_hours"] = live
out["live_count"] = len(live)
out["factors_of_2^60-1"] = {int(a): int(b) for a, b in factorint(M).items()}
out["all_known_on_live"] = all(k % 60 in live or (2 ** k + 3) in (5, 7, 11) for k in K)

# 4. the family knocks out its own later members: a member 2^j + 3 with prime factor q
#    divides every 2^k + 3 where k is j plus a multiple of q's cycle
own = []
for j in K[:14]:
    q = 2 ** j + 3
    m = n_order(2, q)
    hits = [k for k in K if k > j and (k - j) % m == 0]
    own.append({"power": j, "prime": q, "cycle": m, "kills": "%d + %d, + %d, ..." % (j, m, m), "known_primes_on_lane": hits})
out["own_lanes"] = own
# how much of all powers do the first fourteen members' lanes rule out together
import itertools
def survive(limit, mods):
    alive = 0
    for k in range(1, limit + 1):
        if all((k - j) % m or k == j for j, m in mods):
            alive += 1
    return alive / limit
mods = [(o["power"], o["cycle"]) for o in own]
out["share_surviving_first3"] = survive(200000, mods[:3])     # 5, 7, 11
out["share_surviving_first14"] = survive(200000, mods)

# 5. live hours written in base 8 and base 2 (is there a pattern in the hours themselves?)
out["live_octal"] = [format(r, "o") for r in live]
out["live_mod3"] = [r % 3 for r in live]
out["live_mod4"] = [r % 4 for r in live]
out["live_even"] = sum(1 for r in live if r % 2 == 0)

# 6. base 3 read as base 10, for the family's primes only (small enough to test)
rows = []
for k in K:
    if k > 2400: break
    n = gmpy2.mpz(2) ** k + 3
    r = gmpy2.mpz(gmpy2.digits(n, 3))
    rows.append({"k": k, "mod7_prime": int(n % 7), "mod7_reading": int(r % 7), "even": bool(r % 2 == 0),
                 "reading_prime": bool(gmpy2.is_prime(r)) if r % 2 else False})
out["b3_readings"] = rows
out["b3_reading_primes"] = [x["k"] for x in rows if x["reading_prime"]]
out["b3_mod7_same"] = all(x["mod7_prime"] == x["mod7_reading"] for x in rows)
out["b3_mod7_values"] = sorted(set(x["mod7_prime"] for x in rows))

json.dump(out, open(__file__.replace(".py", ".json"), "w"), indent=1)
for k, v in out.items():
    if k != "b3_readings": print(k, ":", v)
