"""A family's clues as a counter: one lane per small prime, going round that prime's cycle,
with one slot switched off (the slot where the prime divides the family's number).
Families A * 2^k + C. A power k is alive when no lane is on its switched-off slot."""
import json, os, math
import numpy as np
from sympy import primerange, n_order
FAMS = {"67s": (1, 3), "97s": (3, 1)}
def lane(A, C, q):
    if q == 2 or A % q == 0: return None
    m = n_order(2, q); target = (-C * pow(A, -1, q)) % q
    if target == 0: return (m, None)
    x = 1
    for k in range(m):
        if x == target: return (m, k)
        x = x * 2 % q
    return (m, None)
out = {}
for name, (A, C) in FAMS.items():
    lanes = []
    for q in primerange(3, 3000):
        L = lane(A, C, q)
        if L: lanes.append((q, L[0], L[1]))
    never = [q for q, m, r in lanes if r is None]
    hit = [(q, m, r) for q, m, r in lanes if r is not None]
    print(name, "first lanes (prime, cycle, off slot):", hit[:14])
    print("  primes that never divide it (under 200):", [q for q in never if q < 200])
    for lim in (100, 1000, 3000):
        tot = sum(1 for q, m, r in lanes if q < lim); nv = sum(1 for q in never if q < lim)
        print("  under %d: %d of %d primes never divide (%.0f%%)" % (lim, nv, tot, 100 * nv / tot))
    # survivors as lanes are added
    K = 600_000
    alive = np.ones(K + 1, dtype=bool); alive[0] = False
    surv = {}
    marks = [8, 14, 62, 100, 1000, 3000]
    for q, m, r in lanes:
        for mk in marks:
            if q > mk and mk not in surv: surv[mk] = float(alive[60:].mean())
        if r is not None: alive[r::m] = False
    surv[3000] = float(alive[60:].mean())
    print("  share of powers alive after lanes up to:", {k: round(100 * v, 1) for k, v in surv.items()})
    # how many lanes are on their off slot at once (among powers 60..K), using lanes under 3000
    cnt = np.zeros(K + 1, dtype=np.int16)
    for q, m, r in hit: cnt[r::m] += 1
    c = np.bincount(cnt[60:]); print("  lanes on their off slot at once:", {i: round(100 * v / (K - 59), 1) for i, v in enumerate(c[:7])})
    out[name] = {"lanes": hit[:40], "never_under_200": [q for q in never if q < 200], "survivors": surv,
                 "never_share_3000": sum(1 for q in never) / len(lanes), "off_at_once": [float(v / (K - 59)) for v in c[:8]]}
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "family_lanes.json"), "w"))
