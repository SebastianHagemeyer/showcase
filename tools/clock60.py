"""The 60-hour clock, written in base 60, and made bigger one base 60 digit at a time.

Families: the 67s (2^k + 3) and the 97s (3 * 2^k + 1, the 67s read backwards).
1. The full published lists of powers k that give a prime, with each power in base 60.
2. The number itself in base 60: its last two digits fix the hour.
3. Bigger clocks: 60 hours, 3,600, 216,000 (one, two, three base 60 digits of the power).
4. A weight for every hour (how many of its powers survive small primes), and a fair test:
   do the known primes follow the weights?

  python clock60.py     (writes clock60.json, ../clock/data.js, ../clock/known-primes.txt)
"""
import json, math, os, random
import numpy as np
from sympy import primerange, n_order

Q = 200_000
HERE = os.path.dirname(os.path.abspath(__file__))
FAMS = {
    "67s": (1, 3, [1,2,3,4,6,7,12,15,16,18,28,30,55,67,84,228,390,784,1110,1704,2008,2139,2191,2367,2370,4002,4060,4062,4552,5547,8739,17187,17220,17934,20724,22732,25927,31854,33028,35754,38244,39796,40347,55456,58312,122550,205962,235326,363120,479844,685578,742452,1213815,1434400,1594947,1875552,1940812,2205444]),
    "97s": (3, 1, [1,2,5,6,8,12,18,30,36,41,66,189,201,209,276,353,408,438,534,2208,2816,3168,3189,3912,20909,34350,42294,42665,44685,48150,54792,55182,59973,80190,157169,213321,303093,362765,382449,709968,801978,916773,1832496,2145353,2291610,2478785,5082306,7033641,10829346,16408818]),
}
CLOCKS = [60, 3600, 216000]

def b60(n):
    d = []
    while True:
        d.append(n % 60); n //= 60
        if not n: break
    return d[::-1]

def classes(A, C):
    """For every prime q < Q: (q, cycle m, residue r) with q | A*2^k + C exactly when k = r mod m."""
    qs = np.array([q for q in primerange(3, Q) if A % q and C % q], dtype=np.int64)
    target = np.array([(-C * pow(A, -1, int(q))) % int(q) for q in qs], dtype=np.int64)
    n = len(qs)
    r = np.full(n, -1, dtype=np.int64); m = np.zeros(n, dtype=np.int64)
    act = np.arange(n); x = np.ones(n, dtype=np.int64)
    step = 0
    while len(act):
        xa = x[act]
        hit = act[(xa == target[act]) & (r[act] < 0)]
        r[hit] = step
        xa = (xa * 2) % qs[act]
        x[act] = xa
        step += 1
        done = xa == 1
        if done.any():
            m[act[done]] = step
            act = act[~done]
    return qs, m, r

def weights(qs, m, r, M):
    """W[h] = share of the powers k = h (mod M) that no prime below Q divides, up to one common factor."""
    W = np.ones(M)
    for q, mm, rr in zip(qs.tolist(), m.tolist(), r.tolist()):
        if rr < 0: continue
        g = math.gcd(mm, M)
        if g == 1: continue                      # same factor for every hour
        W[rr % g::g] *= 1 - g / mm
    return W

random.seed(7)
out = {"Q": Q, "families": {}}
lines = ["# Known primes in the 67s (2^k + 3) and the 97s (3 * 2^k + 1).",
         "# Powers k from the published lists: OEIS A057732 (67s) and A002253 (97s).",
         "# The big 67s are probable primes; the 97s are proved.",
         "# columns: family, number in the list, power k, k in base 60, hour (k mod 60), decimal digits, last two base 60 digits of the prime, front digit in base 8",
         ""]
for name, (A, C, known) in FAMS.items():
    qs, m, r = classes(A, C)
    # spot check against the slow way
    for i in range(0, 60):
        q = int(qs[i]); assert m[i] == n_order(2, q)
        if r[i] >= 0: assert (A * pow(2, int(r[i]), q) + C) % q == 0
    F = {"A": A, "C": C, "known": len(known)}
    # 1. the list
    rows = []
    for i, k in enumerate(known):
        digits = int(math.floor(k * math.log10(2) + math.log10(A))) + 1
        tail = (A * pow(2, k, 3600) + C) % 3600
        lead = int(format((A << (k % 3 + 3)) + 0, "o")[:-1]) if True else 0     # front base 8 digits: A * 2^(k mod 3)
        lead = format(A * 2 ** (k % 3), "o")
        d = b60(k)
        rows.append({"n": i + 1, "k": k, "b60": d, "hour": k % 60, "digits": digits, "tail": [tail // 60, tail % 60], "lead8": lead})
        lines.append("%s\t%d\t%d\t%s\t%d\t%d\t%02d:%02d\t%s" % (name, i + 1, k, ":".join("%02d" % v for v in d), k % 60, digits, tail // 60, tail % 60, lead))
    lines.append("")
    F["rows"] = rows
    # 2. the number itself in base 60: last two digits against the hour
    tails = [(A * pow(2, k, 3600) + C) % 3600 for k in range(4, 64)]
    F["tail_period_60"] = all((A * pow(2, k, 3600) + C) % 3600 == (A * pow(2, k + 60, 3600) + C) % 3600 for k in range(4, 400))
    F["tail_distinct"] = len(set(tails)) == 60
    F["tail_by_hour"] = {str(k % 60): [t // 60, t % 60] for k, t in zip(range(4, 64), tails)}
    F["last_digit_cycle"] = [(A * 2 ** k + C) % 60 for k in range(2, 6)]
    # 3. bigger clocks
    clocks = {}
    Ws = {}
    for M in CLOCKS:
        dead = np.zeros(M, dtype=bool)
        users = []
        for q, mm, rr in zip(qs.tolist(), m.tolist(), r.tolist()):
            if rr >= 0 and M % mm == 0:
                dead[rr % mm::mm] = True; users.append(q)
        W = weights(qs, m, r, M)
        W[dead] = 0
        Ws[M] = W
        on_dead = [k for k in known if dead[k % M] and A * 2 ** min(k, 40) + C > Q and k > 40]
        clocks[str(M)] = {"live": int((~dead).sum()), "share": float((~dead).mean()), "primes_used": len(users),
                          "first_users": users[:14], "known_on_dead": on_dead}
    F["clocks"] = clocks
    F["live60"] = [h for h in range(60) if Ws[60][h] > 0]
    # 4. hour weights on the 60 clock, and the test
    W = Ws[60]; share = W / W.sum()
    test = [k for k in known if k >= 20]
    F["tested"] = len(test)
    obs = np.zeros(60); 
    for k in test: obs[k % 60] += 1
    exp = share * len(test)
    live = share > 0
    chi = float((((obs - exp) ** 2)[live] / exp[live]).sum())
    sims = 20000; worse = 0
    cum = np.cumsum(share)
    for _ in range(sims):
        o = np.bincount(np.searchsorted(cum, np.random.random(len(test))), minlength=60)
        if (((o - exp) ** 2)[live] / exp[live]).sum() >= chi: worse += 1
    F["hours"] = [{"h": h, "share": float(share[h]), "found": int(obs[h]), "expected": float(exp[h])} for h in range(60) if live[h]]
    F["chi"] = chi; F["chi_p"] = worse / sims
    # flat over live hours, tested the same way
    flat = live / live.sum(); expf = flat * len(test)
    chif = float((((obs - expf) ** 2)[live] / expf[live]).sum()); worse = 0; cumf = np.cumsum(flat)
    for _ in range(sims):
        o = np.bincount(np.searchsorted(cumf, np.random.random(len(test))), minlength=60)
        if (((o - expf) ** 2)[live] / expf[live]).sum() >= chif: worse += 1
    F["chi_flat"] = chif; F["chi_flat_p"] = worse / sims
    # gain in bits over a blind guess, clock by clock; "should" is the gain if the weights are the whole truth
    gains = {}
    for M in CLOCKS:
        Wm = Ws[M]; pm = Wm / Wm.sum()
        g = [math.log2(pm[k % M] * M) for k in test]
        should = float((pm[pm > 0] * np.log2(pm[pm > 0] * M)).sum())
        var = float((pm[pm > 0] * (np.log2(pm[pm > 0] * M) - should) ** 2).sum())
        gains[str(M)] = {"got": float(np.mean(g)), "should": should, "se": math.sqrt(var / len(test)), "narrow": 2 ** should}
    F["gains"] = gains
    F["gain_live_only"] = math.log2(60 / int(live.sum()))
    # even against odd powers, by the weights
    F["even_share"] = float(share[0::2].sum()); F["even_found"] = int(sum(1 for k in test if k % 2 == 0))
    # second base 60 digit of the power (which lap): any lean once the hour is known?
    W2 = Ws[3600].reshape(60, 60)            # [lap digit, hour]
    lap_share = W2.sum(axis=1) / W2.sum()
    t2 = [k for k in known if k >= 60]
    lo = np.zeros(60)
    for k in t2: lo[(k // 60) % 60] += 1
    F["lap_share_min_max"] = [float(lap_share.min()), float(lap_share.max())]
    F["lap_digits"] = [int((k // 60) % 60) for k in t2]
    # split laps into the richer half and the poorer half by weight
    order = np.argsort(-lap_share); rich = set(order[:30].tolist())
    F["lap_rich_share"] = float(lap_share[list(rich)].sum()); F["lap_rich_found"] = int(sum(lo[i] for i in rich)); F["lap_tested"] = len(t2)
    # lanes: split the powers by their remainder on dividing by d. richness 1.0 = an average lane
    lanes = {}
    for d in [2, 3, 4, 5, 6, 8, 10, 12, 18, 24, 30, 36]:
        Wd = weights(qs, m, r, d); sd = Wd / Wd.sum()
        lanes[str(d)] = [{"r": j, "rich": float(sd[j] * d), "share": float(sd[j]), "found": int(sum(1 for k in test if k % d == j))} for j in range(d)]
    F["lanes"] = lanes
    best = max(((d, x) for d, v in lanes.items() for x in v), key=lambda t: t[1]["rich"])
    F["six"] = lanes["6"]
    # 5. where next
    a = known[-1]
    F["last"] = a; F["median_next"] = round(a * 2 ** (1 / 3.62)); F["ninety_next"] = round(a * 10 ** (1 / 3.62))
    F["top_hours"] = sorted(F["hours"], key=lambda x: -x["share"])[:6]
    out["families"][name] = F
    print(name, "clocks", {k: (v["live"], round(v["share"], 4), v["primes_used"]) for k, v in clocks.items()})
    print("  live 60:", F["live60"])
    print("  tail period 60:", F["tail_period_60"], "distinct:", F["tail_distinct"], "last digit cycle:", F["last_digit_cycle"])
    print("  chi weighted %.1f p=%.3f | flat %.1f p=%.3f" % (chi, F["chi_p"], chif, F["chi_flat_p"]))
    print("  gains", {k: (round(v["got"], 2), round(v["should"], 2), round(v["se"], 2)) for k, v in gains.items()}, "live-only", round(F["gain_live_only"], 2))
    print("  even share %.3f, found %d of %d" % (F["even_share"], F["even_found"], len(test)))
    print("  lap share range", F["lap_share_min_max"], "rich half share %.3f found %d of %d" % (F["lap_rich_share"], F["lap_rich_found"], len(t2)))
    print("  top hours", [(x["h"], round(100 * x["share"], 1), x["found"]) for x in F["top_hours"]])
    print("  mod 6:", [(x["r"], round(x["rich"], 2), x["found"]) for x in lanes["6"]])
    print("  mod 12:", [(x["r"], round(x["rich"], 2), x["found"]) for x in lanes["12"]])
    print("  mod 36 top:", sorted([(round(x["rich"], 2), x["r"], x["found"]) for x in lanes["36"]], reverse=True)[:5])
    print("  all hours:", [(x["h"], round(100 * x["share"], 1), x["found"]) for x in sorted(F["hours"], key=lambda x: -x["share"])])
    print("  next: median", F["median_next"], "90%", F["ninety_next"])

json.dump(out, open(os.path.join(HERE, "clock60.json"), "w"))
open(os.path.join(HERE, "..", "clock", "data.js"), "w").write("window.CLOCK60=" + json.dumps(out, separators=(",", ":")) + ";\n")
open(os.path.join(HERE, "..", "clock", "known-primes.txt"), "w").write("\n".join(lines) + "\n")
