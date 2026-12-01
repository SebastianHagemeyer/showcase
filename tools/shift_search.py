# Shift a family by a fixed amount and count the primes.
#   python shift_search.py [max_k]
# Two base shapes: a power of two (the 1null1s are +1, the 67s are +3) and three times a power of
# two (the 97s are +1). For each shift c it counts the k from 1 to max_k for which
# 2^k + c, or 3 * 2^k + c, is prime. Prints one line per shift.
# Each number is checked against every prime under 200,000 at once (a gcd with their product),
# then given a base-3 Fermat test and gmpy2's Miller-Rabin (8 rounds).
import sys, gmpy2
K = int(sys.argv[1]) if len(sys.argv) > 1 else 3000
small = gmpy2.primorial(200000)


def is_prime(x):
    if x < 2:
        return False
    if x < 10 ** 12:
        return bool(gmpy2.is_prime(x))
    if gmpy2.gcd(x, small) != 1:
        return False
    return gmpy2.powmod(3, x - 1, x) == 1 and bool(gmpy2.is_prime(x, 8))


def count(mult, c):
    return sum(1 for k in range(1, K + 1) if is_prime(mult * (gmpy2.mpz(1) << k) + c))


FIB = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144]
BUILT = {1: [15, 105, 1155, 15015], 3: [35, 385, 5005, 85085]}  # shifts made from small primes on purpose
print("Fibonacci shifts, k up to", K)
for c in FIB:
    print("  +%-4d  2^k + c: %3d   3*2^k + c: %3d" % (c, count(1, c), count(3, c)))
print("shifts built from small primes")
for mult, shifts in BUILT.items():
    for c in shifts:
        print("  %s2^k + %-6d %3d" % ("3*" if mult == 3 else "  ", c, count(mult, c)))
