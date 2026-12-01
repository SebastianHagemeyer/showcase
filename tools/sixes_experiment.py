# Strings of sixes: 6, 66, 666, 6666... in binary, and what happens when each one is inverted by
# the row of the same width from every family (flip a bit of the sixes wherever the family has a 1).
#   python sixes_experiment.py [max_sixes]
# Prints the binary of the first few, how far the 1010 pattern runs up from the bottom, and for
# each family how many of the inverted numbers are prime (and for which counts of sixes).
# Primes: a gcd against every prime under 200,000, then a base-3 Fermat test and gmpy2's
# Miller-Rabin (8 rounds). A pass is "prime beyond reasonable doubt", not a formal proof.
import sys, math, gmpy2
K = int(sys.argv[1]) if len(sys.argv) > 1 else 1000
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


def alt(n, last):   # 0101... (last=1) or 1010... (last=0), n bits wide
    v = ((one << (n + (n % 2))) - 1) // 3          # 0101...01 with an even number of bits
    if last == 0:
        v <<= 1
    return v & ((one << n) - 1)


def blk(n, last):   # three on, three off, ending 111 (last=1) or 000
    v = gmpy2.mpz(0)
    for e in range(n):
        if ((e // 3) % 2 == 0) == (last == 1):
            v |= one << e
    return v


def pat(n, P):      # a repeating pattern read from the left
    reps = n // len(P) + 1
    return gmpy2.mpz(int((P * reps)[:n], 2))


FIBS = set()
a, b = 1, 2
while a < 10 ** 6:
    FIBS.add(a); a, b = b, a + b


def fib(n, on):
    return gmpy2.mpz(int("".join(str(on if (i + 1) in FIBS else 1 - on) for i in range(n)), 2))


FAMS = {
    "0101": lambda n: alt(n, 1), "1010": lambda n: alt(n, 0),
    "97s": lambda n: gmpy2.mpz([1, 3][n - 1]) if n < 3 else 3 * (one << (n - 2)) + 1,
    "67s": lambda n: gmpy2.mpz([1, 3][n - 1]) if n < 3 else (one << (n - 1)) + 3,
    "1null1s": lambda n: one if n < 2 else (one << (n - 1)) + 1,
    "null1nulls": lambda n: gmpy2.mpz(0) if n < 2 else (one << (n - 1)) - 2,
    "000111s": lambda n: blk(n, 1), "111000s": lambda n: blk(n, 0),
    "666s": lambda n: pat(n, "1010011010"), "357s": lambda n: pat(n, "0101100101"),
    "Fibonacci": lambda n: fib(n, 1), "Fibonacci mirror": lambda n: fib(n, 0),
}
sixes = lambda k: 2 * (gmpy2.mpz(10) ** k - 1) // 3

print("binary of the first strings of sixes")
for k in list(range(1, 13)) + [50]:
    s = sixes(k)
    bits = s.digits(2)
    run = 1
    while run < len(bits) and bits[-run - 1] != bits[-run]:
        run += 1                                  # how many bits alternate, counting up from the bottom
    print("  %2d sixes  %3d bits  alternating at the bottom: %2d  %s" % (k, len(bits), run, bits if k <= 12 else bits[:20] + "..." + bits[-52:]))

# what a run of ordinary odd numbers this size would give
expect = sum(2 / (k * math.log(10)) for k in range(2, K + 1))
print("an ordinary odd number this size is prime about 2 times in every %d-digit's worth; over 2..%d sixes that adds up to about %.1f primes" % (1, K, expect))
print("inverted by each family, 1 to %d sixes" % K)
rows = []
for name, f in FAMS.items():
    hits, odd = [], 0
    for k in range(1, K + 1):
        s = sixes(k)
        r = s ^ f(s.bit_length())
        odd += int(r & 1)
        if r & 1 and is_prime(r):
            hits.append(k)
    rows.append((len(hits), name, odd, hits))
for extra, g in (("sixes plus 1", lambda s: s + 1), ("sixes minus 1", lambda s: s - 1)):
    hits = [k for k in range(1, K + 1) if is_prime(g(sixes(k)))]
    rows.append((len(hits), extra, K, hits))
for n, name, odd, hits in sorted(rows, reverse=True):
    print("  %-18s odd results %4d   primes %3d   %s" % (name, odd, n, hits[:30]))
