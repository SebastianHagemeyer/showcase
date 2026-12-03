"""Figures for Not Luck (notluck/): the plain-words case that the no-echo families are not a fluke.

Nothing new is measured about the families here. The counts come from the echo tools' own result
files (echo_census.json, echo_vs_primes.json, echo_bits_primes.json, echo_shift_recheck.json). What
this adds is the comparison with luck:
  - the family of 9 counted exactly over one full loop, place by place
  - how far apart the commonest and rarest digit typically are in the same number of random digits
  - the chance that random digits come out exactly level (a multinomial count, in logs)

  python notluck.py     (writes ../notluck/data.js, window.NOTLUCK)
"""
import json, math, os
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
load = lambda f: json.load(open(os.path.join(HERE, f), encoding="utf-8"))
PLACES = 6

def family_counts(block, places=PLACES):
    """Exact digit counts in each of the last `places` places over one whole loop of the family."""
    L = len(block); M = 10 ** places
    # a block whose run of ones divides by 5 (length a multiple of 4) takes five times as long to come round,
    # so the loop used is 4 x 5^places, the same as the echo tools use
    cyc = L * (4 * 5 ** places) // math.gcd(L, 4 * 5 ** places)
    skip = 4 * L + places
    bits = [int(c) for c in block]
    counts = [[0] * 10 for _ in range(places)]
    v = 0
    for n in range(skip + cyc):
        v = (2 * v + bits[n % L]) % M
        if n >= skip:
            x = v
            for i in range(places):
                counts[i][x % 10] += 1; x //= 10
    return cyc, counts

cyc9, c9 = family_counts("1001")
assert all(len(set(row)) == 1 for row in c9), "the family of 9 is not exactly level"
cyc8, c8 = family_counts("1000")
gaps8 = [round((max(r) - min(r)) / cyc8 * 100, 4) for r in c8]

# luck: the same number of random digits
N = cyc9
log10_level = (math.lgamma(N + 1) - 10 * math.lgamma(N // 10 + 1) - N * math.log(10)) / math.log(10)
rng = np.random.default_rng(5)
gaps = []
for _ in range(2000):
    c = np.bincount(rng.integers(0, 10, N), minlength=10)
    gaps.append((c.max() - c.min()) / N * 100)
exact = sum(1 for g in gaps if g == 0)

cen = load("echo_census.json"); vp = load("echo_vs_primes.json"); bp = load("echo_bits_primes.json"); rc = load("echo_shift_recheck.json")
none = next(c for c in cen["cats"] if c["deep"] == 0)
pct = lambda a, b: round(100 * a / b, 2)
sh = bp["shifts"]; h1 = sh["half: (p - 1) / 2 | N"]; d1 = sh["double: 2p | S"]
r1 = rc["half: (p - 1) / 2 in N"]; r2 = rc["double: 2p in S"]
b16 = bp["balanced"]["16"]; near = bp["nearest"]["N_16"]
out = {
    "nine": {"rows": cyc9, "each": c9[0][0], "places": PLACES},
    "eight": {"rows": cyc8, "gaps": gaps8, "last": c8[0]},
    "luck": {"rows": N, "typical_gap": round(float(np.mean(gaps)), 2), "smallest_gap": round(float(min(gaps)), 2),
             "tries": len(gaps), "exact": exact, "log10_one_place": round(log10_level, 1), "log10_all": round(log10_level * PLACES, 0)},
    "census": {"top": cen["general"]["top"], "balanced": cen["general"]["balanced"], "unbalanced": cen["general"]["unbalanced"],
               "fails": cen["general"]["fails"], "none": none["count"], "none_share": pct(none["count"], cen["general"]["top"]),
               "first": none["first"],
               "rule16": {"top": cen["scan16"]["top"], "rule": cen["scan16"]["rule_count"], "count": cen["scan16"]["count"]},
               "bits16": {"tested": cen["rule2_16"]["tested"], "level": cen["rule2_16"]["level"]},
               "scan21": {"top": cen["scan21"]["top"], "count": cen["scan21"]["count"], "rule": cen["scan21"]["rule_count"],
                          "missed": cen["scan21"]["count"] - cen["scan21"]["rule_count"], "first": cen["scan21"]["first_other"]}},
    "primes": [
        {"what": "No-echo numbers that are prime", "found": "%d of %d" % (vp["prime_rate"]["N"]["primes"], vp["prime_rate"]["N"]["could_be_prime"]),
         "chance": "about %d" % round(vp["prime_rate"]["N"]["expected"])},
        {"what": "Primes inside the no-echo families", "found": format(bp["family_primes_big"]["N"]["primes"], ","),
         "chance": "about " + format(round(bp["family_primes_big"]["N"]["forecast"]), ",")},
        {"what": "16-bit primes with exactly half their bits ones", "found": "%.1f%%" % pct(b16["primes_balanced"], b16["primes"]),
         "chance": "%.1f%% of other numbers" % pct(b16["others_balanced"], b16["others"])},
        {"what": "Bits to change to reach the nearest no-echo number", "found": "%.2f" % near["primes_mean"], "chance": "%.2f for other numbers" % near["others_mean"]},
    ],
    "fluke": [
        {"what": "Half of (a prime less 1) is a no-echo number", "first": [pct(h1["primes_hit"], h1["primes"]), pct(h1["others_hit"], h1["others"])],
         "again": [round(100 * r1["share_primes"], 2), round(100 * r1["share_others"], 2)], "fresh": r1["primes"]},
        {"what": "Twice a prime is level after its last digit", "first": [pct(d1["primes_hit"], d1["primes"]), pct(d1["others_hit"], d1["others"])],
         "again": [round(100 * r2["share_primes"], 2), round(100 * r2["share_others"], 2)], "fresh": r2["primes"]},
    ],
}
dst = os.path.join(HERE, "..", "notluck", "data.js")
os.makedirs(os.path.dirname(dst), exist_ok=True)
with open(dst, "w", encoding="utf8") as f:
    f.write("window.NOTLUCK=" + json.dumps(out, separators=(",", ":")) + ";" + chr(10))
print(json.dumps(out, indent=1)[:2600])
