# "1010 inverted by the weakest", odd rows: 7, 27, 107, 427, 1707, 6827...
# Row n (odd, 3 or more) is (5 * 2^(n-1) + 1) / 3. This lists the rows up to a limit where that is prime.
#   python odd_thread_search.py [max_row] > odd_thread_found.json
#
# Every row is tested, so the result does not lean on the rule that only rows one more than a
# multiple of 6 can work. Each number is first checked against every prime under 1,000,000 in one
# go (a gcd with their product), then given a base-3 Fermat test and gmpy2's Miller-Rabin
# (10 rounds). A pass is "prime beyond reasonable doubt", not a formal proof.
import sys, json, gmpy2

LIMIT = int(sys.argv[1]) if len(sys.argv) > 1 else 20001
small = gmpy2.primorial(1_000_000)
found, tested, heavy = [], 0, 0
n = 3
while n <= LIMIT:
    x = (5 * (gmpy2.mpz(1) << (n - 1)) + 1) // 3
    tested += 1
    if x < 10 ** 12:
        ok = gmpy2.is_prime(x)
    elif gmpy2.gcd(x, small) != 1:
        ok = False
    else:
        heavy += 1
        ok = gmpy2.powmod(3, x - 1, x) == 1 and gmpy2.is_prime(x, 10)
    if ok:
        d = x.digits()
        found.append(dict(row=n, digits=len(d), value=d if len(d) <= 18 else None))
    n += 2
json.dump(dict(max_row=LIMIT, tested=tested, heavy=heavy, primes=found), sys.stdout)
