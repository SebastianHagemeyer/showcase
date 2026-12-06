"""Figures for Sixty and Seven (sixty/).

Why a turn is 360 degrees (the Babylonians counted in 60s), why 7 is the first number that will not
divide it, how 1/7 never ends in base 10 or base 60, and when a chain of squares, each turned by the
same angle, closes up.

  python sixty.py
"""
from fractions import Fraction
from math import gcd, cos, sin, radians, degrees, acos, atan, sqrt, pi

def divisors(n): return [d for d in range(1, n + 1) if n % d == 0]
def lcm(a, b): return a * b // gcd(a, b)

for N in (10, 12, 60, 360, 420, 2520, 5040):
    miss = [d for d in range(1, 13) if N % d]
    print(f"{N:>5}: {len(divisors(N)):>2} divisors; of 1 to 12 it misses {miss}")
L = 1
for d in range(1, 11): L = lcm(L, d)
print("smallest number divisible by 1 to 10:", L)

def expand(n, base, digits=12):
    """1/n in a base: (digits before the repeat, repeating digits)."""
    seen = {}; r = 1; out = []
    while r and r not in seen:
        seen[r] = len(out); r *= base; out.append(r // n); r %= n
    if not r: return out, []
    s = seen[r]; return out[:s], out[s:]
for n in range(2, 14):
    a, b = expand(n, 10); c, d = expand(n, 60)
    print(f"1/{n:<2} base 10: {''.join(map(str,a))}({''.join(map(str,b))})   base 60: {','.join(map(str,c))}({','.join(map(str,d))})")

def chain_end(deg, N):
    x = y = 0.0; th = 0.0
    for _ in range(N):
        ux, uy = cos(radians(th)), sin(radians(th))
        x += ux - uy; y += uy + ux; th += deg
    return (x * x + y * y) ** 0.5
for lab, deg, q in (("360/7", 360 / 7, 7), ("51.8", 51.8, 1800), ("60", 60, 6)):
    f = Fraction(deg).limit_denominator(10000) / 360
    print(f"chain at {lab} deg: turn = {f} of a circle, closes after {f.denominator} squares; gap after {q}: {chain_end(deg, q):.2e}")
kep = degrees(acos(2 / (1 + sqrt(5))))
print(f"Kepler angle {kep:.4f} deg; nearest return to the start in 20,000 squares: "
      f"{min(chain_end(kep, n) for n in range(2, 20001)):.4f} square widths (never exactly 0)")
print(f"Great Pyramid slope arctan(4/pi) = {degrees(atan(4/pi)):.3f} deg")
for m in (4, 5):
    a = degrees(atan(m / (m - 1))); print(f"fan line {m-1}/{m}: {a:.3f} deg; from 360/7: {a - 360/7:+.3f}")
print("420 =", 12 * 5 * 7, " 83 mod 60 =", 83 % 60, " 263 mod 60 =", 263 % 60)
