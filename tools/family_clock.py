"""A clock for each family: which rows can never hold a prime, and is the forecast any good?

For a family whose numbers are  A * 2^k + C  (the 67s are 2^k + 3, the 97s are 3 * 2^k + 1),
a small prime q divides the number on every row where 2^k hits one particular remainder, and
those rows come round once every "order of 2 modulo q" rows. Put the small primes whose cycles
divide 60 together and you get a 60-hour clock: some hours are dead for ever.

Then the forecast: sieve every row up to LIMIT with every prime under SIEVE, and compare the
primes actually found with the number the survivors should produce.

  python family_clock.py > family_clock.json
"""
import json, math, sys
import gmpy2
from sympy import n_order, primerange

CLOCK = 60
SIEVE = 100000
LIMIT = 20000
FAMS = {  # name: (A, C, exponents k where A*2^k+C is prime, published; up to which k the list is complete)
    "67s": (1, 3, [1,2,3,4,6,7,12,15,16,18,28,30,55,67,84,228,390,784,1110,1704,2008,2139,2191,2367,2370,4002,4060,4062,4552,5547,8739,17187,17220,17934,20724,22732,25927,31854,33028,35754,38244,39796,40347,55456,58312,122550,205962,235326,363120,479844,685578,742452,1213815,1434400,1594947,1875552,1940812,2205444]),
    "97s": (3, 1, [1,2,5,6,8,12,18,30,36,41,66,189,201,209,276,353,408,438,534,2208,2816,3168,3189,3912,20909,34350,42294,42665,44685,48150,54792,55182,59973,80190,157169,213321,303093,362765,382449,709968,801978,916773,1832496,2145353,2291610,2478785,5082306,7033641,10829346,16408818]),
}
EG = math.exp(0.5772156649015329)


def dead_class(A, C, q):
    """(period, k mod period) where q divides A*2^k + C, or None if it never does."""
    if q == 2 or A % q == 0: return None
    target = (-C * pow(A, -1, q)) % q
    if target == 0: return None
    per = n_order(2, q)
    x = 1
    for k in range(per):
        if x == target: return per, k
        x = x * 2 % q
    return None


if __name__ == "__main__":
    out = {"clock": CLOCK, "sieve": SIEVE, "limit": LIMIT, "families": {}}
    for name, (A, C, known) in FAMS.items():
        dead = {}                      # hour -> the prime that kills it
        users = []
        for q in primerange(3, 5000):
            dc = dead_class(A, C, q)
            if dc and CLOCK % dc[0] == 0:
                users.append(q)
                for h in range(dc[1], CLOCK, dc[0]): dead.setdefault(h, q)
        alive = [h for h in range(CLOCK) if h not in dead]
        on = {}
        for k in known:
            v = A * 2 ** k + C if k < 64 else None
            on.setdefault(k % CLOCK, []).append(k)
        strays = [k for k in known if k % CLOCK in dead and not (k < 64 and A * 2 ** k + C == dead[k % CLOCK])]
        # the forecast: sieve rows up to LIMIT with every prime under SIEVE
        killed = bytearray(LIMIT + 1)
        for q in primerange(3, SIEVE):
            dc = dead_class(A, C, q)
            if not dc: continue
            for k in range(dc[1], LIMIT + 1, dc[0]):
                if A * 2 ** k + C != q if k < 40 else True: killed[k] = 1
        surv = [k for k in range(40, LIMIT + 1) if not killed[k]]
        exp = sum(EG * math.log(SIEVE) / ((k + math.log2(A)) * math.log(2)) for k in surv)
        found = [k for k in known if 40 <= k <= LIMIT]
        # split the survivors into five equal bands by forecast order (they are in row order) to check calibration
        out["families"][name] = dict(A=A, C=C, primes_used=users, dead={str(h): q for h, q in sorted(dead.items())}, alive=alive,
            known=len(known), known_by_hour={str(h): len(v) for h, v in sorted(on.items())}, strays=strays,
            rows=LIMIT - 39, survivors=len(surv), expected=round(exp, 1), found=len(found),
            found_on_survivors=sum(1 for k in found if not killed[k]),
            even=sum(1 for k in known if k % 2 == 0), odd=sum(1 for k in known if k % 2))
        f = out["families"][name]
        print(name, "clock primes", users, "alive hours", len(alive), alive, file=sys.stderr)
        print("   known primes by hour", f["known_by_hour"], "strays", strays, file=sys.stderr)
        print("   rows 40..%d: %d survive the sieve (%.1f%%), expected %.1f primes, found %d (on survivors: %d); even k %d, odd k %d" % (LIMIT, len(surv), 100 * len(surv) / f["rows"], exp, len(found), f["found_on_survivors"], f["even"], f["odd"]), file=sys.stderr)
    json.dump(out, sys.stdout)
