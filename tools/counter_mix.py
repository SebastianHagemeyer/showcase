"""Counters with lanes of different sizes: read the lamps as a binary number and compare with the primes.

Counters are named by lane tops from the right. Lamp patterns for a count n:
  green  = bit i set when lane i is not empty
  orange = bit i set when lane i is full
Questions: can any mix of lamps give the nth prime? How often is a lamp number prime?
How many steps does it take to make each prime, and is that count predictable?
"""
import json, math, os, itertools
from sympy import primerange, isprime, prime, factorint

N = 100_000
PR = list(primerange(2, 2_000_000))
def cyc(seq): return lambda i: seq[i % len(seq)]
def fib_top(i):
    a, b = 1, 2
    for _ in range(i): a, b = b, a + b
    return a
FIBT = [fib_top(i) for i in range(40)]
COUNTERS = {
    "binary": lambda i: 1,
    "8421 for ever": cyc([1, 2, 4, 8]),
    "963 for ever": cyc([3, 6, 9]),
    "primes minus one": lambda i: PR[i] - 1,
    "Fibonacci tops": lambda i: FIBT[i],
    "prime tops": lambda i: PR[i],
    "8421 plus 963": lambda i: [1, 2, 4, 8][i % 4] + [3, 6, 9][i % 3],
}
def lamps(top, n):
    g = o = 0; i = 0; lanes = 0
    while n:
        b = top(i) + 1; d = n % b; n //= b
        if d: g |= 1 << i
        if d == b - 1: o |= 1 << i
        i += 1
    return g, o, i          # i = lanes in use
def place_values(top, k):
    pv = [1]
    for i in range(k - 1): pv.append(pv[-1] * (top(i) + 1))
    return pv

out = {"N": N, "counters": {}}
G = {}; O = {}; L = {}
for name, top in COUNTERS.items():
    g = [0] * (N + 1); o = [0] * (N + 1); l = [0] * (N + 1)
    for n in range(1, N + 1): g[n], o[n], l[n] = lamps(top, n)
    G[name], O[name], L[name] = g, o, l
    lanes = max(l)
    seen = sorted(set(p for i in range(lanes) for p in factorint(top(i) + 1)))
    live = math.prod(1 - 1 / p for p in seen)
    out["counters"][name] = {"tops": [top(i) for i in range(min(lanes, 12))], "lanes_at_N": lanes, "seen": seen, "standing": live,
                             "green_first": g[:40], "orange_first": o[:40]}
    print(name, "tops", [top(i) for i in range(min(lanes, 10))], "lanes", lanes, "sees", seen, "standing %.1f%%" % (100 * live))

def inv(v, lanes): return v ^ ((1 << lanes) - 1)
def report(label, seq):
    """seq[n] for n = 1..N"""
    vals = seq[1:]
    mx = max(vals)
    matches = [n for n in range(1, N + 1) if seq[n] == PR[n - 1]]
    pc = sum(1 for v in vals if isprime(v))
    odd = sum(1 for v in vals if v % 2)
    base_all = sum(1 for p in PR if p <= mx) / max(mx, 1)
    r = {"max": mx, "nth_prime_at_N": PR[N - 1], "matches": matches[:12], "match_count": len(matches), "prime_share": pc / N,
         "odd_share": odd / N, "ordinary_share": base_all, "distinct": len(set(vals))}
    print("  %-34s max %-8d matches nth prime %d %s | prime %.1f%% (ordinary numbers up to max: %.1f%%), odd %.0f%%, distinct %d" % (label, mx, len(matches), matches[:8], 100 * pc / N, 100 * base_all, 100 * odd / N, len(set(vals))))
    return r

res = {}
A, B = "8421 for ever", "963 for ever"
for name in COUNTERS:
    res[name + " green"] = report(name + " green", G[name])
    res[name + " orange"] = report(name + " orange", O[name])
mix = {
    "green + green": [G[A][n] + G[B][n] for n in range(N + 1)],
    "orange + orange": [O[A][n] + O[B][n] for n in range(N + 1)],
    "green + orange": [G[A][n] + O[B][n] for n in range(N + 1)],
    "orange + green": [O[A][n] + G[B][n] for n in range(N + 1)],
    "green xor green": [G[A][n] ^ G[B][n] for n in range(N + 1)],
    "inverted green + inverted green": [inv(G[A][n], L[A][n]) + inv(G[B][n], L[B][n]) for n in range(N + 1)],
    "inverted orange + inverted orange": [inv(O[A][n], L[A][n]) + inv(O[B][n], L[B][n]) for n in range(N + 1)],
    "all four added": [G[A][n] + G[B][n] + O[A][n] + O[B][n] for n in range(N + 1)],
}
print("overlay of", A, "and", B)
for k, v in mix.items(): res["overlay " + k] = report(k, v)
out["reports"] = res

# steps needed to make each prime. One counter: closed form (the prime's bits re-read in the counter's place values).
steps = {}
first_primes = PR[:20]
for name, top in COUNTERS.items():
    pv = place_values(top, 24)
    gs = [sum(pv[i] for i in range(p.bit_length()) if p >> i & 1) for p in first_primes]
    os_ = [sum(pv[i] * top(i) for i in range(p.bit_length()) if p >> i & 1) for p in first_primes]
    # check against brute force where it fits
    for p, a, b in zip(first_primes, gs, os_):
        if a <= N: assert G[name].index(p, 1) == a, (name, p, a)
        if b <= N: assert O[name].index(p, 1) == b, (name, p, b)
    steps[name] = {"green": gs, "orange": os_, "place_values": pv[:10]}
    print(name, "steps to make 2,3,5,7,11,13,17,19 (green):", gs[:8], "(orange):", os_[:8])
out["steps"] = steps
# overlay green + green: first n by search
LIM = 3_000_000
need = set(PR[:40]); firsthit = {}
ta, tb = COUNTERS[A], COUNTERS[B]
for n in range(1, LIM + 1):
    v = lamps(ta, n)[0] + lamps(tb, n)[0]
    if v in need and v not in firsthit:
        firsthit[v] = n
        if len(firsthit) == len(need): break
out["overlay_first_hit"] = {str(p): firsthit.get(p) for p in PR[:40]}
print("overlay green+green first n for each prime:", [(p, firsthit.get(p)) for p in PR[:25]])
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "counter_mix.json"), "w"))
