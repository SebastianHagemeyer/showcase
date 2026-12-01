# The 000111 family has two live threads:
#   the thread that starts at 1:  1, 71, 4551...   (rows 1, 4, 7, 10...)  = (10 * 64^m - 1) / 9
#   the thread that starts at 3:  3, 199, 12743... (rows 2, 5, 8, 11...)  = (28 * 64^m - 1) / 9
# In the first search the second had far more primes than the first. This re-tests every row of
# both threads from scratch, by a different route from prime_search.py (each number is built
# directly from its formula and checked with a gcd against every prime under 2,000,000, instead
# of carrying remainders along), and goes on past the first search's limit.
#   python thread_check.py [max_row] > thread_check.json
# Survivors get a base-3 Fermat test and gmpy2's Miller-Rabin (10 rounds).
import sys, json, os, time
from multiprocessing import Pool
import gmpy2

LIMIT = int(sys.argv[1]) if len(sys.argv) > 1 else 30000
MULT = {1: 10, 2: 28}          # row mod 3 -> the multiplier in the formula


def value(row):
    m = (row - 1) // 3
    return (MULT[row % 3] * (gmpy2.mpz(1) << (6 * m)) - 1) // 9


def work(rows):
    small = gmpy2.primorial(2_000_000)
    out = []
    for row in rows:
        x = value(row)
        if x < 10 ** 12:
            ok, heavy = bool(gmpy2.is_prime(x)), False
        elif gmpy2.gcd(x, small) != 1:
            ok, heavy = False, False
        else:
            heavy = True
            ok = gmpy2.powmod(3, x - 1, x) == 1 and bool(gmpy2.is_prime(x, 10))
        out.append((row, heavy, ok))
    return out


if __name__ == "__main__":
    t0 = time.time()
    rows = [r for r in range(1, LIMIT + 1) if r % 3]
    n = max(2, (os.cpu_count() or 4) - 2)
    # deal the rows out so every worker gets a share of the slow big ones
    chunks = [rows[i::n * 8] for i in range(n * 8)]
    with Pool(n) as pool:
        res = sorted(x for part in pool.map(work, chunks) for x in part)
    json.dump(dict(max_row=LIMIT, seconds=round(time.time() - t0),
                   survivors=[r for r, heavy, ok in res if heavy],
                   primes=[r for r, heavy, ok in res if ok]), sys.stdout)
