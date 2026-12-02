"""Ten without a zero: two ways of making the 0 "behave as a 1 when multiplying".

A. Zero-free ten (bijective base 10): digits 1 to 9 and A for ten, no zero. Every counting number still has exactly one spelling.
B. Ordinary digits, but when the digits are multiplied together a 0 counts as 1.

For both: multiply the digits, then the digits of the answer, until one digit is left. Where do numbers end up, and how long does it take?
Compared with the ordinary rule, where a single 0 wipes the product out.

  python nozero.py     (writes nozero.json and ../nozero/data.js)
"""
import json, os
from collections import Counter
from sympy import primerange
HERE = os.path.dirname(os.path.abspath(__file__)); TOP = 1_000_000
def bij(n):                                 # digits of n in zero-free ten, most significant first, each 1..10
    d = []
    while n > 0:
        r = n % 10
        if r == 0: r = 10
        d.append(r); n = (n - r) // 10
    return d[::-1]
spell = lambda n: "".join("A" if x == 10 else str(x) for x in bij(n))
def prod(ds):
    p = 1
    for x in ds: p *= x
    return p
def chainA(n):                              # zero-free ten: stop at a single digit 1..A
    steps = 0
    while n > 10: n = prod(bij(n)); steps += 1
    return n, steps
def chainB(n):                              # ordinary digits, 0 counts as 1
    steps = 0
    while n > 9: n = prod([int(c) or 1 for c in str(n)]); steps += 1
    return n, steps
def chain0(n):                              # the ordinary rule
    steps = 0
    while n > 9: n = prod([int(c) for c in str(n)]); steps += 1
    return n, steps
isp = bytearray(TOP + 1)
for p in primerange(2, TOP + 1): isp[p] = 1
endA, endB, end0 = Counter(), Counter(), Counter(); pA, pB = Counter(), Counter(); mxA = mxB = mx0 = (0, 0); recA, recB, rec0 = [], [], []
same = 0
for n in range(1, TOP + 1):
    a, sa = chainA(n); b, sb = chainB(n); z, sz = chain0(n)
    endA[a] += 1; endB[b] += 1; end0[z] += 1
    if isp[n]: pA[a] += 1; pB[b] += 1
    if sa > mxA[1]: mxA = (n, sa); recA.append([n, sa, spell(n)])
    if sb > mxB[1]: mxB = (n, sb); recB.append([n, sb])
    if sz > mx0[1]: mx0 = (n, sz); rec0.append([n, sz])
    if "0" not in str(n): same += 1
np_ = sum(isp)
lab = lambda d: "A" if d == 10 else str(d)
out = {"top": TOP, "same_spelling": same, "primes": np_,
       "first": [{"n": n, "z": spell(n)} for n in list(range(1, 23)) + [99, 100, 101, 109, 110, 111, 999, 1000, 1110, 1111]],
       "lengths": [{"digits": d, "from": (10 ** d - 1) // 9, "to": 10 * (10 ** d - 1) // 9} for d in range(1, 6)],
       "endA": {lab(d): endA.get(d, 0) for d in range(1, 11)}, "endB": {str(d): endB.get(d, 0) for d in range(1, 10)}, "end0": {str(d): end0.get(d, 0) for d in range(0, 10)},
       "primesA": {lab(d): pA.get(d, 0) for d in range(1, 11)}, "primesB": {str(d): pB.get(d, 0) for d in range(1, 10)},
       "recA": recA, "recB": recB, "rec0": rec0,
       # digit sums: same remainder by 9 in every spelling; the repeated digit sum in zero-free ten ends at A for every number that is 1 more than a multiple of 9, except 1
       "digit_sum_mod9": all(sum(bij(n)) % 9 == n % 9 for n in range(1, 50000)),
       "times_ten": [{"n": n, "z": spell(n), "ten_n": spell(10 * n)} for n in (1, 2, 7, 9, 11, 19, 25, 99)]}
def droot(n):
    while n > 10: n = sum(bij(n))
    return n
out["droot_A"] = all((droot(n) == 10) == (n % 9 == 1) for n in range(2, 50000))
json.dump(out, open(os.path.join(HERE, "nozero.json"), "w"))
open(os.path.join(HERE, "..", "nozero", "data.js"), "w").write("window.NOZERO=" + json.dumps(out, separators=(",", ":")) + ";\n")
for k in ("same_spelling", "endA", "endB", "end0", "primesA", "primesB", "recA", "recB", "rec0", "digit_sum_mod9", "droot_A", "times_ten", "lengths"): print(k, ":", out[k])
