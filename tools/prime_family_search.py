# The prime family: row n adds a 1 on the right when n is prime, and a 0 when it isn't.
#   0, 1, 3, 6, 13, 26, 53, 106, 212, 424, 849...
# It is odd only on prime rows, so only those can hold a prime. This lists the ones that do.
#   python prime_family_search.py [max_row] > prime_family_found.json
# Each candidate is checked against every prime under 2,000,000 at once (a gcd), then given a
# base-3 Fermat test and gmpy2's Miller-Rabin (10 rounds). A pass is "prime beyond reasonable
# doubt", not a formal proof.
import sys, json, gmpy2
LIMIT = int(sys.argv[1]) if len(sys.argv) > 1 else 20000
small = gmpy2.primorial(2_000_000)
x, found, tested, heavy = gmpy2.mpz(0), [], 0, 0
for n in range(1, LIMIT + 1):
    on = gmpy2.is_prime(n)
    x = 2 * x + (1 if on else 0)
    if not on:
        continue
    tested += 1
    if x < 10 ** 12:
        ok = bool(gmpy2.is_prime(x))
    elif gmpy2.gcd(x, small) != 1:
        ok = False
    else:
        heavy += 1
        ok = gmpy2.powmod(3, x - 1, x) == 1 and bool(gmpy2.is_prime(x, 10))
    if ok:
        d = x.digits()
        found.append(dict(row=n, digits=len(d), value=d if len(d) <= 18 else None))
json.dump(dict(max_row=LIMIT, tested=tested, heavy=heavy, primes=found), sys.stdout)
