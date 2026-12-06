"""Figures for How Long the Lines Are (lines/).

The picture from The Prime Projections (projections/): row n is ring n of the times table and
column k is its square k. A cell is new when n x k appears nowhere in the (n-1) x (n-1) table.
This checks how far each column runs new from the diagonal down, how far each ring runs new from
the corner in, and the 2 x 2 grid of factors that sits behind every green square.

  python lines.py
"""
from math import isqrt

N = 1600
seen = bytearray(N * N + 1)
NEW = [None]
for n in range(1, N + 1):
    NEW.append(bytes(0 if seen[n * k] else 1 for k in range(1, n + 1)))
    for k in range(1, n + 1):
        seen[n * k] = 1
isP = [False, False] + [True] * (N - 1)
for p in range(2, isqrt(N) + 1):
    if isP[p]:
        for q in range(p * p, N + 1, p):
            isP[q] = False


def split(x):
    """The squarest way to write x as d x e, d <= e."""
    d = max(d for d in range(1, isqrt(x) + 1) if x % d == 0)
    return d, x // d


def col_run(k):
    n = k
    while n <= N and NEW[n][k - 1]:
        n += 1
    return n - k


def row_run(n):
    k = n
    while k >= 1 and NEW[n][k - 1]:
        k -= 1
    return n - k


# 1. columns: new for d + e + 1 rings, first green at ring (d+1)(e+1)
bad = [k for k in range(1, N // 2) if col_run(k) != sum(split(k)) + 1]
print(f"columns 1 to {N//2 - 1}: run = d + e + 1 for the squarest split. misses: {len(bad)}")
bad = [p for p in range(2, N // 2) if isP[p] and col_run(p) != p + 2]
print(f"  prime columns: run = p + 2, rings p to 2p + 1. misses: {len(bad)}")

# 2. rings: new from the corner for d + e - 1 squares, first green at square (d-1)(e-1)
bad = [n for n in range(1, N + 1) if row_run(n) != sum(split(n)) - 1]
print(f"rings 1 to {N}: run from the corner = d + e - 1. misses: {len(bad)}")

# 3. the 2 x 2 grid: green exactly when n = g h, k = i j with i < h and j < g
DIV = [None] + [[d for d in range(1, x + 1) if x % d == 0] for x in range(1, 601)]
miss = cells = 0
for n in range(1, 601):
    for k in range(1, n + 1):
        cells += 1
        grid = any(i < n // g and k // i < g for g in DIV[n] for i in DIV[k])
        if grid == bool(NEW[n][k - 1]):
            miss += 1
print(f"2 x 2 grid test, all {cells:,} squares to ring 600. misses: {miss}")


# 4. a prime column below its solid part: new exactly when n's largest proper divisor <= p
def lpd(n):
    for d in range(2, isqrt(n) + 1):
        if n % d == 0:
            return n // d
    return 1


miss = sum(1 for p in range(2, N) if isP[p] for n in range(p, N + 1) if NEW[n][p - 1] != (lpd(n) <= p))
print(f"prime columns to ring {N}: new exactly when the largest proper divisor <= p. misses: {miss}")
for lo, hi, exact in [(2, 3, 1 / 2), (3, 5, 1 / 3), (5, 7, 8 / 30), (7, 11, 48 / 210), (11, 13, 480 / 2310)]:
    tot = on = 0
    for p in (p for p in range(60, N // hi) if isP[p]):
        for n in range(lo * p + 2, hi * p):
            tot += 1
            on += NEW[n][p - 1]
    print(f"  rings {lo}p to {hi}p: new {63*on/tot:.1f} of 63 ({100*on/tot:.1f}%), "
          f"the sieve says {63*exact:.1f} of 63")

# 5. crossings: prime rows from p to 2p + 1; the line ends on a prime row iff 2p + 1 is prime
ps = [p for p in range(2, N // 2) if isP[p]]
fewest = min(sum(isP[q] for q in range(p + 1, 2 * p + 2)) for p in ps)
sg = [p for p in ps if isP[2 * p + 1]]
print(f"prime columns below {N//2}: {len(ps)}; fewest prime rows crossing past the diagonal: {fewest}")
print(f"  lines that end on a prime row (2p + 1 prime): {len(sg)}, first {sg[:12]}")

# 6. where columns k = m x q end: ring (m+1)(q+1), so k / ring heads for m / (m+1)
for m in (1, 2, 3, 4):
    ks = [m * q for q in range(m + 1, N // (2 * m)) if isP[q] and m * q < N // 2]
    fr = [k / (k + col_run(k)) for k in ks]
    print(f"  columns {m} x a prime ({len(ks)} of them): last new square at {min(fr):.3f} to {max(fr):.3f}"
          f" of the arm, heading for {m}/{m+1}")
