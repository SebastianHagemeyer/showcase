# Searches every family on the showcase pages for prime numbers.
#
#   python prime_search.py [max_bits] [family,family...] > primes_found.json
#
# Every member of each family up to max_bits binary digits (default 20,000, about 6,000
# decimal digits) is tested. Needs numpy and gmpy2.
#
# How a number is tested:
#   1. Small numbers (up to SIEVE) are looked up in a plain sieve.
#   2. Bigger numbers are first checked for a small prime factor. The remainder of the number
#      by every prime under SIEVE is carried along from one family member to the next, so this
#      costs one array operation per number instead of thousands of divisions.
#   3. Whatever survives gets a base-2 Fermat test, and anything that passes gets gmpy2's
#      Miller-Rabin test with 10 rounds. A pass means "prime beyond reasonable doubt",
#      not a formal proof.
# Each prime found is also marked happy or not (see happy() below).
import sys, json, time
from multiprocessing import Pool
import numpy as np
import gmpy2

BITS = int(sys.argv[1]) if len(sys.argv) > 1 else 20000
SIEVE = 2_000_000

# pre: numbers given outright. seeds: the start of each thread. Then x -> mul * x + add.
FAMS = {
    "0101":    dict(pre=[], seeds=[1], mul=4, add=1),
    "1010":    dict(pre=[], seeds=[2], mul=4, add=2),
    "97s":     dict(pre=[1, 3], seeds=[7], mul=2, add=-1),
    "67s":     dict(pre=[1, 3], seeds=[7], mul=2, add=-3),
    "1null1s":    dict(pre=[1], seeds=[3], mul=2, add=-1),
    "null1nulls":    dict(pre=[0], seeds=[0], mul=2, add=2),
    "000111s": dict(pre=[], seeds=[1, 3, 7], mul=64, add=7),
    "111000s": dict(pre=[], seeds=[8, 24, 56], mul=64, add=56),
    # bits: one bit added on the right per number, following a repeating pattern
    "666s":    dict(bits="1010011010"),
    "357s":    dict(bits="0101100101"),
    # fib: a 1 on every Fibonacci row (fib=1), or on every other row (fib=0)
    "fib":     dict(fib=1),
    "fibmirror": dict(fib=0),
}


def small_primes(n):
    s = np.ones(n + 1, dtype=bool)
    s[:2] = False
    for i in range(2, int(n ** 0.5) + 1):
        if s[i]:
            s[i * i::i] = False
    return s


def happy(d):
    # Square each digit and add them up, over and over. Happy numbers reach 1. The rest fall into the loop through 4.
    n = sum(int(c) ** 2 for c in d)
    while n != 1 and n != 4:
        n = sum(int(c) ** 2 for c in str(n))
    return n == 1


def search(name):
    f = FAMS[name]
    t0 = time.time()
    sieve = small_primes(SIEVE)
    P = np.nonzero(sieve)[0].astype(np.int64)
    found, idx, tested, heavy = [], 0, 0, 0

    def note(x):
        d = x.digits()
        found.append(dict(index=idx, bits=x.bit_length(), digits=len(d), value=d if len(d) <= 18 else None, happy=happy(d)))

    def check_small(v):
        if v >= 2 and bool(sieve[v]):
            note(gmpy2.mpz(v))

    if "fib" in f:
        fibs, x1, x2 = set(), 1, 2
        while x1 <= BITS + 5:
            fibs.add(x1); x1, x2 = x2, x1 + x2
        x, r = gmpy2.mpz(0), np.zeros(len(P), dtype=np.int64)
        while idx < BITS:
            b = f["fib"] if (idx + 1) in fibs else 1 - f["fib"]
            x = 2 * x + b
            r = (2 * r + b) % P
            idx += 1; tested += 1
            if x <= SIEVE:
                check_small(int(x))
            elif not (r == 0).any():
                heavy += 1
                if gmpy2.powmod(3, x - 1, x) == 1 and gmpy2.is_prime(x, 10):
                    note(x)
        return name, dict(tested=tested, heavy=heavy, seconds=round(time.time() - t0, 1), primes=found)
    if "bits" in f:
        bits, n = [int(c) for c in f["bits"]], len(f["bits"])
        x, r = gmpy2.mpz(0), np.zeros(len(P), dtype=np.int64)
        while True:
            x = 2 * x + bits[idx % n]
            if x.bit_length() > BITS or idx >= BITS:
                break
            r = (2 * r + bits[idx % n]) % P
            idx += 1; tested += 1
            if x <= SIEVE:
                check_small(int(x))
            elif not (r == 0).any():
                heavy += 1
                if gmpy2.powmod(2, x - 1, x) == 1 and gmpy2.is_prime(x, 10):
                    note(x)
        return name, dict(tested=tested, heavy=heavy, seconds=round(time.time() - t0, 1), primes=found)
    for v in f["pre"]:
        idx += 1; tested += 1
        check_small(v)
    k = len(f["seeds"])
    threads = [gmpy2.mpz(s) for s in f["seeds"]]
    res = [np.full(len(P), s, dtype=np.int64) % P for s in f["seeds"]]
    for s in f["seeds"]:
        idx += 1; tested += 1
        check_small(s)
    t = 0
    while True:
        x = f["mul"] * threads[t] + f["add"]
        if x.bit_length() > BITS:
            break
        threads[t] = x
        res[t] = (f["mul"] * res[t] + f["add"]) % P
        idx += 1; tested += 1
        if x <= SIEVE:
            check_small(int(x))
        elif not (res[t] == 0).any():
            heavy += 1
            if gmpy2.powmod(2, x - 1, x) == 1 and gmpy2.is_prime(x, 10):
                note(x)
        t = (t + 1) % k
    return name, dict(tested=tested, heavy=heavy, seconds=round(time.time() - t0, 1), primes=found)


if __name__ == "__main__":
    names = sys.argv[2].split(",") if len(sys.argv) > 2 else list(FAMS)  # optional: just these families
    with Pool(min(8, len(names))) as pool:
        out = dict(pool.map(search, names))
    json.dump(dict(max_bits=BITS, sieve=SIEVE, families=out), sys.stdout)
