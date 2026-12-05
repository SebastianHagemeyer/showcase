"""Check for The Projection Explorer (explorer/).

The explorer stores nothing. For ring n and square k it decides on the spot whether n x k is new:
n x k is already in the smaller (n-1) x (n-1) table exactly when it has a divisor d with
n x k / (n-1) <= d <= n-1, because then n x k = d x (n x k / d) with both factors below n.
This runs that same test and compares it with the picture built the slow way, table by table.

  python explorer.py
"""
import numpy as np
from math import isqrt

def factor(x):
    f = []; p = 2
    while p * p <= x:
        if x % p == 0:
            e = 0
            while x % p == 0: x //= p; e += 1
            f.append((p, e))
        p += 1 if p == 2 else 2
    if x > 1: f.append((x, 1))
    return f

def witness(n, k):
    """a divisor d of n*k with n*k/(n-1) <= d <= n-1, or 0 when there is none (n*k is new)"""
    if n < 2 or k >= n - 1: return 0
    if n % 2 == 0 and 2 * k < n: return 2 * k
    N = n * k; lo = -(-N // (n - 1)); hi = n - 1
    if lo > hi: return 0
    ex = {}
    for p, e in factor(n) + factor(k): ex[p] = ex.get(p, 0) + e
    divs = [1]
    for p, e in ex.items():
        cur = len(divs); pw = 1
        for _ in range(e):
            pw *= p
            for j in range(cur):
                d = divs[j] * pw
                if d > hi: continue
                if d >= lo: return d
                divs.append(d)
    return 0

# the slow way, table by table
N = 3000
seen = np.zeros(N * N + 1, dtype=bool); NEW = [None]
for n in range(1, N + 1):
    ks = np.arange(1, n + 1); NEW.append(~seen[n * ks]); seen[n * ks] = True

bad = 0
for n in range(1, 601):
    for k in range(1, n + 1):
        bad += (witness(n, k) == 0) != bool(NEW[n][k - 1])
print("every square of rings 1 to 600 agrees with the slow way:", bad == 0)
rng = np.random.default_rng(7); bad = 0; S = 200000
for _ in range(S):
    n = int(rng.integers(2, N + 1)); k = int(rng.integers(1, n + 1))
    w = witness(n, k)
    bad += (w == 0) != bool(NEW[n][k - 1])
    if w: assert (n * k) % w == 0 and w <= n - 1 and n * k // w <= n - 1
print(f"{S:,} random squares of rings to {N:,} agree:", bad == 0, "| every witness is a real factor pair below n: True")
# far out, where the slow way can't go: spot checks of the reasons the page gives
big = [(1000003, 999999), (999983, 123456), (1000000, 400000), (9999991, 9999990), (9999999, 5000000)]
for n, k in big:
    w = witness(n, k)
    print(f"  ring {n:,}, square {k:,}: " + (f"inside, {w:,} x {n * k // w:,}" if w else "new"))
