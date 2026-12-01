# The strongest signals (the 0101 wall and the 1010 wall) minus every other family, row by row.
#   python signal_minus.py [max_row]
# For each pair it prints the first results, the binary of two sample rows, the rule each
# thread follows if there is one ("times 4, plus c" every two rows), and how many of the first
# max_row results are prime, next to what ordinary odd numbers of the same size would give.
import sys, math, gmpy2
K = int(sys.argv[1]) if len(sys.argv) > 1 else 2000
small = gmpy2.primorial(200000)
one = gmpy2.mpz(1)


def is_prime(x):
    if x < 2:
        return False
    if x < 10 ** 12:
        return bool(gmpy2.is_prime(x))
    if gmpy2.gcd(x, small) != 1:
        return False
    return gmpy2.powmod(3, x - 1, x) == 1 and bool(gmpy2.is_prime(x, 8))


def alt(n, last):
    v = ((one << (n + (n % 2))) - 1) // 3
    if last == 0:
        v <<= 1
    return v & ((one << n) - 1)


def blk(n, last):
    v = gmpy2.mpz(0)
    for e in range(n):
        if ((e // 3) % 2 == 0) == (last == 1):
            v |= one << e
    return v


def pat(n, P):
    return gmpy2.mpz(int((P * (n // len(P) + 1))[:n], 2))


FIBS = set()
a, b = 1, 2
while a < 10 ** 6:
    FIBS.add(a); a, b = b, a + b


def fib(n, on):
    return gmpy2.mpz(int("".join(str(on if (i + 1) in FIBS else 1 - on) for i in range(n)), 2))


SIGNALS = {"0101": lambda n: alt(n, 1), "1010": lambda n: alt(n, 0)}
FAMS = {
    "97s": lambda n: gmpy2.mpz([1, 3][n - 1]) if n < 3 else 3 * (one << (n - 2)) + 1,
    "67s": lambda n: gmpy2.mpz([1, 3][n - 1]) if n < 3 else (one << (n - 1)) + 3,
    "1null1s": lambda n: one if n < 2 else (one << (n - 1)) + 1,
    "null1nulls": lambda n: gmpy2.mpz(0) if n < 2 else (one << (n - 1)) - 2,
    "000111s": lambda n: blk(n, 1), "111000s": lambda n: blk(n, 0),
    "666s": lambda n: pat(n, "1010011010"), "357s": lambda n: pat(n, "0101100101"),
    "Fibonacci": lambda n: fib(n, 1), "Fib mirror": lambda n: fib(n, 0),
}
for sname, S in SIGNALS.items():
    for fname, F in FAMS.items():
        D = [None] + [S(n) - F(n) for n in range(1, K + 1)]
        A = [None] + [abs(d) for d in D[1:]]
        # does each thread (odd rows, even rows) follow "times 4, plus c"?
        rules = []
        for start in (20, 21):
            cs = {D[n + 2] - 4 * D[n] for n in range(start, 60, 2)}
            rules.append(("x4 %+d" % cs.pop()) if len(cs) == 1 else "no simple rule")
        neg = sum(1 for d in D[10:200] if d < 0)
        sign = "always positive" if neg == 0 else "always negative" if neg == 190 else "signs alternate" if 90 <= neg <= 100 else "mixed signs"
        odd = [n for n in range(1, K + 1) if A[n] & 1]
        pr = [n for n in odd if is_prime(A[n])]
        expect = sum(2 / (max(2, A[n].bit_length()) * math.log(2)) for n in odd if A[n] > 3)
        print("%s minus %s" % (sname, fname))
        print("   first: %s" % ", ".join(str(int(d)) for d in D[1:13]))
        print("   row 16: %s   row 17: %s" % (A[16].digits(2).rjust(16, "."), A[17].digits(2).rjust(17, ".")))
        print("   odd rows: %s | even rows: %s | %s" % (rules[1], rules[0], sign))
        print("   primes in %d rows: %d (ordinary odd numbers that size: about %.0f)  rows: %s" % (K, len(pr), expect, pr[:24]))
