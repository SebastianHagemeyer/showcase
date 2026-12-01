"""Families made from repeated digits: 1, 11, 111 ... 9, 99, 999, 9999, 99999.

Each number is written in binary and those bits are sent on repeat, one more bit per row,
exactly as the 666 family is built from 666 = 1010011010. For each of the 45 families:

  * the exact loop of the last digits, and the share of each digit in the last place and the
    second-last place over one whole loop;
  * how many places from the end stay uneven (looked at up to 6 places);
  * primes among the first ROWS rows, against the number the small-prime sieve says to expect.

  python repdigit_families.py > repdigit_families.json
"""
import json, math, sys
from collections import Counter
import gmpy2
from gmpy2 import mpz

ROWS = 3000
SIEVE = 100000
PLACES = 6
EG = math.exp(0.5772156649015329)


def primitive(bits):
    for p in range(1, len(bits) + 1):
        if len(bits) % p == 0 and bits == bits[:p] * (len(bits) // p): return bits[:p]


def loop(bits, M):
    L = len(bits); x, n = 0, 0
    for _ in range(40 * L): x = (2 * x + int(bits[n % L])) % M; n += 1     # get into the loop
    start, out = (x, n % L), []
    while True:
        out.append(x); x = (2 * x + int(bits[n % L])) % M; n += 1
        if (x, n % L) == start: return out


def shares(vals, place):
    c = Counter((v // 10 ** place) % 10 for v in vals)
    return [c.get(d, 0) / len(vals) for d in range(10)]


if __name__ == "__main__":
    small = gmpy2.primorial(SIEVE)
    out = {"rows": ROWS, "sieve": SIEVE, "places": PLACES, "families": []}
    for d in range(1, 10):
        for reps in range(1, 6):
            N = int(str(d) * reps)
            full = bin(N)[2:]; bits = primitive(full)
            lp = loop(bits, 10 ** PLACES)
            last, second = shares(lp, 0), shares(lp, 1)
            gaps = []
            for place in range(PLACES):
                s = shares(lp, place); gaps.append(round((max(s) - min(s)) * 100, 4))
            deep = max([i + 1 for i, g in enumerate(gaps) if g > 1e-9], default=0)
            two = loop(bits, 100)
            x, found, exp, tested = mpz(0), [], 0.0, 0
            for n in range(1, ROWS + 1):
                x = 2 * x + int(bits[(n - 1) % len(bits)])
                if x < 2 or x % 2 == 0: continue
                if x < 10 ** 12:
                    if gmpy2.is_prime(x): found.append(n)
                    continue
                if gmpy2.gcd(x, small) != 1: continue
                tested += 1; exp += EG * math.log(SIEVE) / (x.bit_length() * math.log(2))
                if gmpy2.is_prime(x, 10): found.append(n)
            big = [n for n in found if n >= 40]
            fam = dict(number=N, digit=d, reps=reps, bits=full, block=bits, same_as_ones=(set(bits) == {"1"}),
                       loop_two=len(two), last=[round(v, 4) for v in last], second=[round(v, 4) for v in second],
                       gaps=gaps, deep=deep, primes=found, big=len(big), expected=round(exp, 1), tested=tested)
            out["families"].append(fam)
            top = sorted(range(10), key=lambda k: -last[k])[:4]
            print("%6d %-17s loop %4d  last digit top %s (%s)  second gap %5.1f  uneven to place %d  primes %2d (rows 40+: %d, expected %.1f)" % (
                N, full, len(two), top, " ".join("%.0f" % (100 * last[k]) for k in top), gaps[1], deep, len(found), len(big), exp), file=sys.stderr, flush=True)
    json.dump(out, sys.stdout)
