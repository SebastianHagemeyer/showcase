"""Is there a formula for the nth prime of the 67s (the power k_n with 2^k + 3 prime)?
Fit on the early terms, test on the later ones, and check whether what's left over is just chance."""
import json, math, os, random
import numpy as np
K = {"67s": [1,2,3,4,6,7,12,15,16,18,28,30,55,67,84,228,390,784,1110,1704,2008,2139,2191,2367,2370,4002,4060,4062,4552,5547,8739,17187,17220,17934,20724,22732,25927,31854,33028,35754,38244,39796,40347,55456,58312,122550,205962,235326,363120,479844,685578,742452,1213815,1434400,1594947,1875552,1940812,2205444],
     "97s": [1,2,5,6,8,12,18,30,36,41,66,189,201,209,276,353,408,438,534,2208,2816,3168,3189,3912,20909,34350,42294,42665,44685,48150,54792,55182,59973,80190,157169,213321,303093,362765,382449,709968,801978,916773,1832496,2145353,2291610,2478785,5082306,7033641,10829346,16408818]}
random.seed(3); np.random.seed(3)
out = {}
for name, ks in K.items():
    n = np.arange(1, len(ks) + 1); y = np.log(np.array(ks, float))
    N = len(ks); cut = N // 2
    res = {"count": N}
    # candidate formulas, fitted on the first half, scored on the second half (error in log, so "times off")
    def score(pred): return float(np.sqrt(np.mean((pred[cut:] - y[cut:]) ** 2)))
    fits = {}
    b, a = np.polyfit(n[:cut], y[:cut], 1); fits["geometric: k = C x r^n"] = a + b * n
    c2 = np.polyfit(n[:cut], y[:cut], 2); fits["curved: ln k = a + bn + cn^2"] = np.polyval(c2, n)
    p, q = np.polyfit(np.log(n[:cut]), y[:cut], 1); fits["power: k = C x n^p"] = q + p * np.log(n)
    # exponential tower style: ln ln k linear
    yy = np.log(np.maximum(y, 0.05)); b3, a3 = np.polyfit(n[2:cut], yy[2:cut], 1); fits["double: ln ln k = a + bn"] = np.exp(a3 + b3 * n)
    res["formulas"] = {k: {"test_rms_log": score(v), "times_off": math.exp(score(v))} for k, v in fits.items()}
    res["train_geo"] = {"C": math.exp(a), "r": math.exp(b), "A": 1 / b}
    lo, mid = 9, 9 + (N - 9) // 2          # skip the first nine tiny terms, then split what is left in two
    b5, a5 = np.polyfit(n[lo:mid], y[lo:mid], 1); pred5 = a5 + b5 * n
    a6 = float(np.mean(y[lo:mid] - n[lo:mid] / 3.62)); pred6 = a6 + n / 3.62
    c7 = np.polyfit(n[lo:mid], y[lo:mid], 2); pred7 = np.polyval(c7, n)
    sc = lambda pr: math.exp(float(np.sqrt(np.mean((pr[mid:] - y[mid:]) ** 2))))
    res["fair"] = {"fit_from": lo + 1, "fit_to": mid, "test_from": mid + 1, "test_to": N, "geometric": sc(pred5), "sieve_rate": sc(pred6), "curved": sc(pred7),
                   "r_fit": math.exp(b5), "last_guess_geo": float(math.exp(pred5[-1])), "last_guess_curved": float(math.exp(pred7[-1]))}
    # the geometric law fitted on everything
    bA, aA = np.polyfit(n, y, 1); predA = aA + bA * n
    resid = y - predA
    res["all_geo"] = {"C": math.exp(aA), "r": math.exp(bA), "A": 1 / bA, "per_tenfold": math.log(10) / bA, "rms_log": float(np.sqrt(np.mean(resid ** 2))),
                      "times_off": math.exp(float(np.sqrt(np.mean(resid ** 2)))), "worst_times_off": math.exp(float(np.max(np.abs(resid)))),
                      "within_2x": int(np.sum(np.abs(resid) < math.log(2))), "within_3x": int(np.sum(np.abs(resid) < math.log(3)))}
    res["table"] = [{"n": int(i), "k": int(k), "guess": float(math.exp(g))} for i, k, g in zip(n, ks, predA)]
    res["next_from_formula"] = float(math.exp(aA + bA * (N + 1)))
    # is the leftover just chance? model: primes arrive at rate A per unit of ln k (a Poisson process in ln k)
    A = 3.62
    gaps = np.diff(y[9:]) * A                      # from the 10th term on, should be like Exp(1)
    res["gap_mean"] = float(gaps.mean()); res["gap_count"] = int(len(gaps))
    # KS distance against Exp(1), p-value by simulation
    def ksd(g):
        s = np.sort(g); m = len(s); F = 1 - np.exp(-s)
        return float(max(np.max(np.arange(1, m + 1) / m - F), np.max(F - np.arange(0, m) / m)))
    d0 = ksd(gaps); sims = [ksd(np.random.exponential(1, len(gaps))) for _ in range(20000)]
    res["ks"] = d0; res["ks_p"] = float(np.mean(np.array(sims) >= d0))
    # do neighbouring gaps know about each other?
    r1 = float(np.corrcoef(gaps[:-1], gaps[1:])[0, 1])
    perm = []
    for _ in range(20000):
        g = np.random.permutation(gaps); perm.append(np.corrcoef(g[:-1], g[1:])[0, 1])
    res["lag1"] = r1; res["lag1_p"] = float(np.mean(np.abs(perm) >= abs(r1)))
    # how wobbly should a straight-line fit be if it is pure chance? simulate fake families
    fake = []
    for _ in range(4000):
        yy2 = np.cumsum(np.random.exponential(1 / A, N)) + y[0]
        bb, aa = np.polyfit(n, yy2, 1); fake.append(float(np.sqrt(np.mean((yy2 - (aa + bb * n)) ** 2))))
    res["fake_rms_median"] = float(np.median(fake)); res["fake_rms_share_worse"] = float(np.mean(np.array(fake) >= res["all_geo"]["rms_log"]))
    # one step ahead: from the last known prime, where is the next?
    med = 2 ** (1 / A); hi90 = 10 ** (1 / A)
    inside50 = sum(1 for i in range(9, N - 1) if ks[i + 1] <= ks[i] * med)
    inside90 = sum(1 for i in range(9, N - 1) if ks[i + 1] <= ks[i] * hi90)
    res["step"] = {"median_factor": med, "ninety_factor": hi90, "tested": N - 10, "under_median": inside50, "under_ninety": inside90,
                   "next_median": ks[-1] * med, "next_ninety": ks[-1] * hi90}
    # side by side: how big are the steps, and how does the family sit against its own line?
    stp = [ks[i + 1] / ks[i] for i in range(N - 1)]
    ib = max(range(9, N - 1), key=lambda i: stp[i])
    def shape(r):
        sg = r > 0; cr = int(np.sum(sg[1:] != sg[:-1])); best = cur = 1; s0 = bs = 0
        for j in range(1, len(sg)):
            if sg[j] == sg[j - 1]: cur += 1
            else: cur = 1; s0 = j
            if cur > best: best = cur; bs = s0
        return cr, best, bs
    cr, run, rs = shape(resid)
    fcr = []; frun = []; fbig = []
    for _ in range(4000):
        yy2 = np.cumsum(np.random.exponential(1 / A, N)) + y[0]
        bb, aa = np.polyfit(n, yy2, 1); c_, r_, _s = shape(yy2 - (aa + bb * n)); fcr.append(c_); frun.append(r_)
        fbig.append(float(np.max(np.diff(yy2[9:]))))
    big_log = math.log(stp[ib])
    res["compare"] = {"big": stp[ib], "big_from": ks[ib], "big_to": ks[ib + 1], "big_n": ib + 1,
                      "over2": int(sum(1 for i in range(9, N - 1) if stp[i] > 2)), "steps": N - 10, "median_step": float(np.median(stp[9:])),
                      "crossings": cr, "run": run, "run_from": rs + 1, "run_to": rs + run, "run_side": "above" if resid[rs] > 0 else "below",
                      "fake_cross_median": float(np.median(fcr)), "fake_cross_fewer": float(np.mean(np.array(fcr) <= cr)),
                      "fake_run_median": float(np.median(frun)), "fake_run_longer": float(np.mean(np.array(frun) >= run)),
                      "fake_big_bigger": float(np.mean(np.array(fbig) >= big_log)), "fake_big_smaller": float(np.mean(np.array(fbig) <= big_log)),
                      "fake_big_median": float(math.exp(np.median(fbig)))}
    print("  compare:", {k: (round(v, 3) if isinstance(v, float) else v) for k, v in res["compare"].items()})
    ratios = [ks[i + 1] / ks[i] for i in range(9, N - 1)]
    res["ratios"] = {"smallest": min(ratios), "largest": max(ratios), "median": float(np.median(ratios))}
    out[name] = res
    print(name, "| fitted on first half:", {k: round(v["times_off"], 2) for k, v in res["formulas"].items()})
    print("  fair split:", {k: (round(v, 2) if isinstance(v, float) else v) for k, v in res["fair"].items()})
    g = res["all_geo"]; print("  all-terms law: k_n = %.3f x %.4f^n  (A = %.2f, %.1f primes per tenfold); typical miss x%.2f, worst x%.1f; within 2x: %d, within 3x: %d of %d" % (g["C"], g["r"], g["A"], g["per_tenfold"], g["times_off"], g["worst_times_off"], g["within_2x"], g["within_3x"], N))
    print("  next term by formula: %.0f | one step: median x%.3f -> %.0f, 90%% x%.3f -> %.0f" % (res["next_from_formula"], med, res["step"]["next_median"], hi90, res["step"]["next_ninety"]))
    print("  gaps (x A) mean %.2f (should be 1), KS p=%.2f, neighbour link r=%.2f p=%.2f" % (res["gap_mean"], res["ks_p"], r1, res["lag1_p"]))
    print("  straight-line wobble: real %.2f, fake families median %.2f, share of fakes at least as wobbly %.2f" % (g["rms_log"], res["fake_rms_median"], res["fake_rms_share_worse"]))
    print("  one-step backtest: under median %d of %d, under 90%% mark %d of %d; ratios %.4f to %.2f, median %.2f" % (inside50, N - 10, inside90, N - 10, min(ratios), max(ratios), float(np.median(ratios))))
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "nth_67.json"), "w"))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "clock", "nth.js"), "w").write("window.NTH=" + json.dumps(out, separators=(",", ":")) + ";\n")
