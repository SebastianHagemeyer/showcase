"""Which powers k could still give a prime in the 67s (2^k + 3) and the 97s (3 * 2^k + 1)?

Three levels of formula:
1. the family itself: every number is A * 2^k + C
2. the candidates: powers that no small prime rules out (one rule per small prime, or one gcd)
3. the odds: about 3.62 chances in k, shared among the survivors

  python potential_67.py     (writes potential_67.json and ../clock/pot.js)
"""
import json, math, os
import numpy as np
from sympy import primerange

Q = 200_000
A_RATE = 3.62
HERE = os.path.dirname(os.path.abspath(__file__))
FAMS = {
    "67s": (1, 3, [1,2,3,4,6,7,12,15,16,18,28,30,55,67,84,228,390,784,1110,1704,2008,2139,2191,2367,2370,4002,4060,4062,4552,5547,8739,17187,17220,17934,20724,22732,25927,31854,33028,35754,38244,39796,40347,55456,58312,122550,205962,235326,363120,479844,685578,742452,1213815,1434400,1594947,1875552,1940812,2205444]),
    "97s": (3, 1, [1,2,5,6,8,12,18,30,36,41,66,189,201,209,276,353,408,438,534,2208,2816,3168,3189,3912,20909,34350,42294,42665,44685,48150,54792,55182,59973,80190,157169,213321,303093,362765,382449,709968,801978,916773,1832496,2145353,2291610,2478785,5082306,7033641,10829346,16408818]),
}

def classes(A, C):
    """For every prime q < Q: (q, cycle m, residue r) with q | A*2^k + C exactly when k = r mod m (r = -1: never)."""
    qs = np.array([q for q in primerange(3, Q) if A % q and C % q], dtype=np.int64)
    target = np.array([(-C * pow(A, -1, int(q))) % int(q) for q in qs], dtype=np.int64)
    n = len(qs)
    r = np.full(n, -1, dtype=np.int64); m = np.zeros(n, dtype=np.int64)
    act = np.arange(n); x = np.ones(n, dtype=np.int64); step = 0
    while len(act):
        xa = x[act]
        hit = act[(xa == target[act]) & (r[act] < 0)]
        r[hit] = step
        xa = (xa * 2) % qs[act]; x[act] = xa; step += 1
        done = xa == 1
        if done.any():
            m[act[done]] = step; act = act[~done]
    return qs.tolist(), m.tolist(), r.tolist()

out = {"Q": Q, "rate": A_RATE}
for name, (A, C, known) in FAMS.items():
    qs, ms, rs = classes(A, C)
    F = {"A": A, "C": C}
    # the plain rules of the 60-hour clock: "the power must not leave r when divided by m"
    F["rules"] = [{"q": q, "m": m, "r": r} for q, m, r in zip(qs, ms, rs) if r >= 0 and 60 % m == 0]
    # the same thing as one line: hour h is live exactly when gcd(A * 2^h + C, 2^60 - 1) = 1
    for L in (60, 3600):
        big = 2 ** L - 1
        live_gcd = [h for h in range(L) if math.gcd(A * 2 ** h + C, big) == 1]
        dead = np.zeros(L, dtype=bool)
        for q, m, r in zip(qs, ms, rs):
            if r >= 0 and L % m == 0: dead[r % m::m] = True
        live_rules = [h for h in range(L) if not dead[h]]
        # the gcd also sees primes above Q whose cycle divides L, so it can only be the stricter of the two
        assert set(live_gcd) <= set(live_rules), name
        F["gcd_%d" % L] = {"live": len(live_gcd), "share": len(live_gcd) / L, "same_as_rules": live_gcd == live_rules, "rules_live": len(live_rules)}
    F["live60"] = [h for h in range(60) if math.gcd(A * 2 ** h + C, 2 ** 60 - 1) == 1]
    # how the list of candidates thins as the sieve goes deeper, counted on every power up to the nine-in-ten mark
    order = sorted(zip(qs, ms, rs))
    last = known[-1]; med = int(round(last * 2 ** (1 / A_RATE))); hi = int(round(last * 10 ** (1 / A_RATE)))
    N = hi + 1200
    alive = np.ones(N + 1, dtype=bool); alive[0] = False
    depth = []; marks = [100, 1000, 10_000, 100_000, 200_000]; mi = 0
    def snap(limit):
        share = float(alive[1:].mean())
        return {"limit": limit, "share": share, "one_in": 1 / share,
                "to_even": int(alive[last + 1:med + 1].sum()), "to_ninety": int(alive[last + 1:hi + 1].sum()),
                "odds_one_in": last * share / A_RATE}
    for q, m, r in order:
        while mi < len(marks) and q > marks[mi]:
            depth.append(snap(marks[mi])); mi += 1
        if r >= 0: alive[r::m] = False
    while mi < len(marks): depth.append(snap(marks[mi])); mi += 1
    F["depth"] = depth; F["counted_to"] = N
    F["last"] = last; F["even_mark"] = med; F["ninety_mark"] = hi; F["span_even"] = med - last; F["span_ninety"] = hi - last
    # every known prime must be a survivor, apart from the tiny ones where the number IS the small prime
    lost = [k for k in known if not alive[k]]
    F["known_lost"] = lost; F["known_lost_are_small_primes"] = all(A * 2 ** k + C < Q for k in lost)
    # the thinning law: share * ln(limit) should settle to a constant
    F["mertens"] = [{"limit": d["limit"], "share_ln": d["share"] * math.log(d["limit"])} for d in depth]
    # windows for the page to check its own sieve against (primes under 100,000 only)
    alive2 = np.ones(N + 1, dtype=bool)
    for q, m, r in order:
        if q < 100_000 and r >= 0: alive2[r::m] = False
    checks = []
    for start in (0, 1200, 60000, (last // 60 - 3) * 60, 4_000_020):
        w = alive2[start:start + 1200].copy()
        if start == 0:
            w[0] = False
            for k in range(1, 40):                       # tiny powers where the number itself is the small prime
                if A * 2 ** k + C < 100_000 and k in known: w[k] = True
        checks.append({"start": start, "survivors": int(w.sum()), "known": sum(1 for k in known if start <= k < start + 1200 and k > 0)})
    F["checks"] = checks
    out[name] = F
    print(name, "rules:", [(x["q"], x["m"], x["r"]) for x in F["rules"]])
    print("  gcd 60:", F["gcd_60"], "| gcd 3600:", F["gcd_3600"])
    print("  live60:", F["live60"])
    for d in depth: print("  sieve to %7d: alive %.4f (1 in %.2f), survivors to even mark %d, to ninety mark %d, each about 1 in %.0f" % (d["limit"], d["share"], d["one_in"], d["to_even"], d["to_ninety"], d["odds_one_in"]))
    print("  share x ln(limit):", [round(x["share_ln"], 3) for x in F["mertens"]])
    print("  last %d, even mark %d, ninety mark %d; known lost to the sieve: %s (all tiny: %s)" % (last, med, hi, lost, F["known_lost_are_small_primes"]))
    print("  checks:", checks)
json.dump(out, open(os.path.join(HERE, "potential_67.json"), "w"))
open(os.path.join(HERE, "..", "clock", "pot.js"), "w").write("window.POT=" + json.dumps(out, separators=(",", ":")) + ";\n")
