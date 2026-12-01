# "1010 inverted by the weakest": flip the first and last bit of 1010...10 and you get
# (2^p + 1) / 3 for odd p. This lists the odd p up to a limit for which that number is prime.
#   python wagstaff_search.py [max_p] > wagstaff_found.json
# Only prime p can work (for composite p the number splits), so only those are tested, with a
# base-3 Fermat test and then gmpy2's Miller-Rabin (10 rounds). A pass is "prime beyond
# reasonable doubt", not a formal proof.
import sys, json, gmpy2
LIMIT = int(sys.argv[1]) if len(sys.argv) > 1 else 20000
found, p = [], gmpy2.mpz(3)
while p <= LIMIT:
    n = (gmpy2.mpz(1) << int(p)) + 1
    n //= 3
    if n < 10 ** 6:
        ok = gmpy2.is_prime(n)
    else:
        ok = gmpy2.powmod(3, n - 1, n) == 1 and gmpy2.is_prime(n, 10)
    if ok:
        found.append(dict(p=int(p), digits=len(n.digits()), value=n.digits() if n < 10 ** 18 else None))
    p = gmpy2.next_prime(p)
json.dump(dict(max_p=LIMIT, primes=found), sys.stdout)
