"""Block families: k ones, k zeros, on repeat, ending in a full block of ones.

  k = 1  ...0101          (the 0101 family)
  k = 2  ...00110011
  k = 3  ...000111000111  (the 000111s)
  k = 4  ...0000111100001111
  k = 8  ...0000000011111111

Each family has k threads, one for each number of ones at the very front (1 to k).
A thread's numbers are  (c * 4^(k*m) - 1) / (2^k + 1)  with  c = (2^a - 1)(2^k + 1) + 1,
where a is the number of ones at the front and m = 0, 1, 2... counts the full blocks behind it.
The thread with a full block at the front (a = k) always splits into two factors.

For every thread this tests every number up to MAX_BITS bits and also works out how many
primes to expect: each number that survives the small-prime sieve (no factor under SIEVE)
is prime with chance about e^gamma * ln(SIEVE) / ln(number).

  python block_search.py [max_bits] > block_search.json
"""
import sys, json, os, time, math
from multiprocessing import Pool
import gmpy2
from gmpy2 import mpz

MAX_BITS = int(sys.argv[1]) if len(sys.argv) > 1 else 20000
SIEVE = 1_000_000
KS = [1, 2, 3, 4, 5, 6, 7, 8, 16]
EG = math.exp(0.5772156649015329)


def value(k, a, m):
    c = ((mpz(1) << a) - 1) * ((mpz(1) << k) + 1) + 1
    return ((c << (2 * k * m)) - 1) // ((mpz(1) << k) + 1)


def work(jobs):
    small = gmpy2.primorial(SIEVE)
    out = []
    for k, a, m in jobs:
        x = value(k, a, m)
        bits = x.bit_length()
        if x < 10 ** 12:
            out.append((k, a, bits, "small", bool(gmpy2.is_prime(x)), 0.0))
        elif gmpy2.gcd(x, small) != 1:
            out.append((k, a, bits, "sieved", False, 0.0))
        else:
            ok = gmpy2.powmod(3, x - 1, x) == 1 and bool(gmpy2.is_prime(x, 10))
            out.append((k, a, bits, "tested", ok, EG * math.log(SIEVE) / (bits * math.log(2))))
    return out


if __name__ == "__main__":
    t0 = time.time()
    jobs = []
    for k in KS:
        for a in range(1, k + 1):
            m = 0
            while a + 2 * k * m <= MAX_BITS:
                jobs.append((k, a, m)); m += 1
    jobs.sort(key=lambda j: j[1] + 2 * j[0] * j[2])
    n = max(2, (os.cpu_count() or 4) - 2)
    chunks = [jobs[i::n * 16] for i in range(n * 16)]
    with Pool(n) as pool:
        res = [x for part in pool.map(work, chunks) for x in part]
    threads = {}
    for k, a, bits, kind, ok, exp in sorted(res):
        t = threads.setdefault("%d,%d" % (k, a), dict(block=k, lead=a, numbers=0, tested=0, expected=0.0, small_primes=[], primes=[]))
        t["numbers"] += 1
        if kind == "tested":
            t["tested"] += 1; t["expected"] += exp
        if ok:
            t["small_primes" if kind == "small" else "primes"].append(bits)
    for t in threads.values():
        t["expected"] = round(t["expected"], 2)
    json.dump(dict(max_bits=MAX_BITS, sieve=SIEVE, seconds=round(time.time() - t0), threads=list(threads.values())), sys.stdout, indent=1)
