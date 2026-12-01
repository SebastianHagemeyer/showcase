"""Rabbit hole 5: a family that chooses its own bits so that it keeps hitting primes.

The fixed families (67s, 97s, 666s...) send a set pattern of bits and take whatever primes
turn up: a few dozen in 20,000 rows. This one is built the other way round. Start at 1. To
get the next number, add bits on the right, as few as possible, so that the result is prime
(for a given number of added bits, the smallest that works). Every stop is a prime.

Prediction: a number n bits long is prime about 1 time in 0.35 n if it is odd, so about
log2(0.35 n) bits have to be added each time. That makes the count of primes among the first
N rows about N / log2(0.35 N), against a few dozen for any fixed family.

  python hole5_greedy.py [max_bits] > hole5_greedy.json
"""
import json, math, sys, time
import gmpy2
from gmpy2 import mpz

TOP = int(sys.argv[1]) if len(sys.argv) > 1 else 3000

if __name__ == "__main__":
    t0 = time.time()
    x = mpz(1); chain = [1]; steps = []; bits_string = "1"; tests = 0; values = []
    while True:
        t = 1; found = None
        while found is None:
            base = x << t
            for s in range(1, 1 << t, 2):
                tests += 1
                if gmpy2.is_prime(base + s, 10): found = base + s; break
            if found is None: t += 1
        if found.bit_length() > TOP: break
        steps.append(t); bits_string += format(int(found - (x << t)), "0%db" % t); x = found; chain.append(x.bit_length())
        if len(values) < 14: values.append(int(x))
    marks = []
    for N in (100, 300, 1000, 2000, 3000, 5000, 10000):
        if N > TOP: break
        got = sum(1 for b in chain if b <= N and b > 1)
        pred = sum(1.0 / max(1.0, math.log2(0.3466 * n)) for n in range(2, N + 1))
        marks.append(dict(rows=N, primes=got, predicted=round(pred, 1)))
    # how many bits get added, band by band, against log2(0.35 n)
    bands = []
    for lo, hi in ((20, 100), (100, 300), (300, 1000), (1000, 2000), (2000, 3000), (3000, 5000)):
        idx = [i for i in range(1, len(chain)) if lo <= chain[i] < hi]
        if idx: bands.append(dict(lo=lo, hi=hi, steps=len(idx), mean_added=round(sum(steps[i - 1] for i in idx) / len(idx), 2), predicted=round(math.log2(0.3466 * (lo + hi) / 2), 2)))
    json.dump(dict(top=TOP, seconds=round(time.time() - t0), tests=tests, primes=len(chain) - 1, first=values,
                   start=bits_string[:120], marks=marks, bands=bands, lengths=chain[:400]), sys.stdout)
    print("greedy family to", TOP, "bits:", len(chain) - 1, "primes,", tests, "tests,", round(time.time() - t0), "s", file=sys.stderr)
    print(marks, bands, bits_string[:80], file=sys.stderr)
