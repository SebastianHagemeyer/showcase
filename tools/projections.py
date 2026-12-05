"""Figures for The Prime Projections (projections/).

The picture from The Ring Is a Seesaw (ringsaw/): row n is ring n of the times table, column k is
its square k. A cell is new when n x k appears nowhere in the smaller (n-1) x (n-1) table, and
already inside otherwise. This checks what the picture is made of: the primes cast as solid lines
both ways, the windows between them, and a fan of edges at 1/2, 2/3, 3/4 and on.

  python projections.py
"""
from fractions import Fraction
import numpy as np

N = 1600
seen = np.zeros(N * N + 1, dtype=bool)
NEW = [None]
for n in range(1, N + 1):
    ks = np.arange(1, n + 1); NEW.append(~seen[n * ks]); seen[n * ks] = True
sieve = np.ones(N + 1, dtype=bool); sieve[:2] = False
for p in range(2, int(N ** .5) + 1):
    if sieve[p]: sieve[p * p::p] = False
P = [p for p in range(2, N + 1) if sieve[p]]
of63 = lambda a, b: a / b * 63

# ---- 1. the lines are the primes
print("1. the solid lines, rings 1 to", N)
print("   a prime ring is new all the way along:", all(NEW[p].all() for p in P))
print("   a ring that is new all the way along is prime (or 1):", all(sieve[n] or n == 1 for n in range(1, N + 1) if NEW[n].all()))
print("   a prime square more than half way along is always new:",
      all(NEW[n][k - 1] for n in range(2, N + 1) for k in P if n / 2 < k <= n))
print("   square 1 is new exactly when the ring is prime:", all(NEW[n][0] == sieve[n] for n in range(2, N + 1)))
print("   the last two squares are always new:", all(NEW[n][-1] and NEW[n][-2] for n in range(2, N + 1)))

# ---- 2. windows between primes
print("\n2. windows: between two primes one way and two primes the other, past half way")
W = []
for a, b in zip(P, P[1:]):
    for c, d in zip(P, P[1:]):
        if c < b / 2 or d > a: continue
        W.append(((b - a - 1) * (d - c - 1), a, b, c, d))
W.sort(reverse=True)
below800 = [w for w in W if w[2] <= 800]
print("   biggest below ring 800:")
for w in below800[:8]: print(f"     inside {w[0]:>3}: rings {w[1]}-{w[2]} (gap {w[2] - w[1]}) x squares {w[3]}-{w[4]} (gap {w[4] - w[3]})")
gaps = [(b - a, a, b) for a, b in zip(P, P[1:])]
print("   longest prime gap below 800:", max(g for g in gaps if g[2] <= 800), "| below 1600:", max(gaps))
print("   biggest windows up to 1600:", [(w[0], w[1], w[2], w[3], w[4]) for w in W[:3]])
print("   window of 63 cells at rings 691-701 x squares 359-367:", [w for w in W if w[1:] == (691, 701, 359, 367)])
tw = [(a, b) for a, b in zip(P, P[1:]) if b - a == 2]
print("   twin primes below 400 (double rails):", tw[:12])

# ---- 3. the fan
print("\n3. the fan: a ring divisible by m stays green on squares divisible by m-1, up to (m-1)/m of the way")
def rule(n, k):
    for m in range(2, 8):
        if n % m == 0 and k % (m - 1) == 0 and k * m < (m - 1) * n: return m
    return 0
wrong = sum(1 for n in range(1, 801) for k in range(1, n + 1) if rule(n, k) and NEW[n][k - 1])
print("   cells the rule calls green that are new (rings to 800):", wrong)
cnt = {m: 0 for m in range(8)}; green = 0
for n in range(1, 801):
    for k in range(1, n + 1):
        if not NEW[n][k - 1]: green += 1; cnt[rule(n, k)] += 1
print("   share of the green each rule explains (rings to 800):",
      {f"{m - 1}/{m}": round(of63(cnt[m], green), 1) for m in range(2, 8)}, "| other", round(of63(cnt[0], green), 1),
      "| six rules together", round(of63(green - cnt[0], green), 1), "of 63")
fr = sorted({Fraction(a, b) for b in range(2, 8) for a in range(1, b)})
L = {f: [0, 0] for f in fr}; R = {f: [0, 0] for f in fr}
for n in range(800, N + 1):
    row = NEW[n]
    for f in fr:
        c = int(n * f)
        for k in range(max(1, c - 6), c + 1): L[f][0] += not row[k - 1]; L[f][1] += 1
        for k in range(c + 2, min(n, c + 8)): R[f][0] += not row[k - 1]; R[f][1] += 1
print("   green just before -> just after each fraction (rings 800-1600):")
for f in fr:
    a = L[f][0] / L[f][1]; b = R[f][0] / R[f][1]
    print(f"     {str(f):>4}: {a * 63:5.1f} -> {b * 63:5.1f} of 63, drop {(a - b) * 63:5.1f}")
