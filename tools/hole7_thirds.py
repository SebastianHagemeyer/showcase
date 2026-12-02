"""Rabbit hole 7: the families whose echo gaps don't come out round (3.33, 0.67, 0.13 ...).

The hunch: those awkward numbers are prone to rounding, and that is where the behaviour
of the families, and maybe of their primes, is hiding.

What this checks:
  1. Are the gaps rounded at all? (No: they are exact fractions, 10/3, 2/3, 2/15.)
  2. Which families have them? (Any whose block length has a factor other than 2 and 5.)
  3. Do those families land on primes more or less often than the round ones, on rows
     the comparison was not built from?

  python hole7_thirds.py     (needs echo_fade.json from echo_fade.js; writes hole7_thirds.json)
"""
import json, math, os
from fractions import Fraction
import gmpy2

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, "echo_fade.json")))

def ends(fr):                      # does the decimal stop?
    d = fr.denominator
    for p in (2, 5):
        while d % p == 0: d //= p
    return d == 1
sizes = [(Fraction(*map(int, s["lean"].split("/"))) * 40, s["count"]) for s in D["sizes"] if s["points"] > 0]
rep_sizes = [g for g, _ in sizes if not ends(g)]
print("starting gaps as fractions:", ", ".join(f"{g} ({c})" for g, c in sizes))
print(f"{len(rep_sizes)} of {len(sizes)} sizes are decimals that never end")
print("a lean of one twelfth gives gaps of", ", ".join(str(Fraction(1, 12) * 40 / 5 ** k) for k in range(4)))

def primitive(b):
    L = len(b); return not any(L % d == 0 and b[:d] * (L // d) == b for d in range(1, L))
A, B, C = 13, 60, 110               # rows 13-60 to look, rows 61-110 kept back as fresh rows
groups = {True: [0, 0.0, 0, 0.0, 0], False: [0, 0.0, 0, 0.0, 0]}
for n in range(2, D["top"] + 1):
    b = bin(n)[2:]; L = len(b)
    if not primitive(b): continue
    rep = any(L % p == 0 for p in (3, 7, 11, 13))        # the step is 25/L points, so these lengths give decimals that never end
    v, g = 0, groups[rep]; g[4] += 1
    for r in range(1, C + 1):
        v = 2 * v + int(b[(r - 1) % L])
        if r < A or v % 2 == 0: continue
        hit, fc = int(gmpy2.is_prime(v)), 2 / (r * math.log(2))     # plain forecast for an odd number of r bits
        if r <= B: g[0] += hit; g[1] += fc
        else: g[2] += hit; g[3] += fc
out = {"sizes": len(sizes), "repeating_sizes": len(rep_sizes)}
for rep, name in ((True, "gap never ends"), (False, "gap is round")):
    g = groups[rep]
    out[name] = {"families": g[4], "first_rows": [g[0], round(g[0] / g[1], 3)], "fresh_rows": [g[2], round(g[2] / g[3], 3)]}
    print(f"{name:15} {g[4]:5} families | rows {A}-{B}: {g[0]} primes, {g[0] / g[1]:.3f} of the plain forecast | rows {B + 1}-{C}: {g[2]} primes, {g[2] / g[3]:.3f}")
json.dump(out, open(os.path.join(HERE, "hole7_thirds.json"), "w"))
