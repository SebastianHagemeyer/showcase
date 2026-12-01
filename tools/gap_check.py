# Is there a function that describes the gaps between prime rows in a family?
#
#   python gap_check.py
#
# Reads primes_found.json and primes_found_666.json (made by prime_search.py) and checks three things:
#   1. A rule for the AVERAGE. A family member is likelier to be prime than a random number of
#      the same size by a fixed factor (its weight), measured here from how many rows survive
#      division by every prime under 2,000,000. That predicts A primes for every e-fold of rows,
#      with nothing fitted to the primes themselves. Predicted and found counts are printed.
#   2. A formula for EACH prime row. The best fit of "row = a * r^n" is printed with how far it
#      misses, and again when fitted on the first half of the rows and asked for the second half.
#   3. Randomness. Under rule 1 the gaps, measured as A * ln(next row / this row), should look
#      like waiting times for a random event: average 1, no link between one gap and the next.
import json, io, math, random, statistics as st

PUBLISHED = {  # rows past my search, from OEIS A002253 and A057732, up to row 100,000
    "97s": [20911, 34352, 42296, 42667, 44687, 48152, 54794, 55184, 59975, 80192],
    "67s": [20725, 22733, 25928, 31855, 33029, 35755, 38245, 39797, 40348, 55457, 58313],
}
BITS_PER_ROW = {"000111s": 2}  # every other family here grows one bit per row
START = 20                     # skip the first rows, where the numbers are too small for the rule
EULER = 0.5772156649


def ks_exponential(u, trials=4000):
    """Biggest distance between the gaps and a random waiting-time curve, and how often chance alone does worse."""
    def dist(v):
        v = sorted(v); n = len(v)
        return max(max(abs(1 - math.exp(-x) - i / n), abs((i + 1) / n - 1 + math.exp(-x))) for i, x in enumerate(v))
    d = dist(u)
    random.seed(1)
    worse = sum(dist([random.expovariate(1) for _ in u]) >= d for _ in range(trials))
    return d, worse / trials


fams = {}
a = json.load(io.open("primes_found.json"))["families"]
b = json.load(io.open("primes_found_666.json"))["families"]
for name in ("67s", "97s", "000111s"):
    fams[name] = a[name]
for name in ("666s", "357s"):
    fams[name] = b[name]

for name, f in fams.items():
    rows = [p["index"] for p in f["primes"]] + PUBLISHED.get(name, [])
    top = 100000 if name in PUBLISHED else f["tested"]
    survive = f["heavy"] / f["tested"]
    weight = survive / (math.exp(-EULER) / math.log(2e6))
    A = weight / (BITS_PER_ROW.get(name, 1) * math.log(2))
    big = [r for r in rows if r >= START]
    print(name)
    print("  rule for the average: about %.2f primes per e-fold of rows, so a typical gap is the row divided by %.1f" % (A, A))
    print("  rows %d to %d: predicted %.1f primes, found %d" % (START, top, A * math.log(top / START), sum(1 for r in rows if START < r <= top)))
    u = [A * math.log(y / x) for x, y in zip(big, big[1:])]
    m = st.mean(u)
    link = sum((u[i] - m) * (u[i + 1] - m) for i in range(len(u) - 1)) / sum((x - m) ** 2 for x in u)
    d, p = ks_exponential(u)
    print("  %d gaps: average scaled gap %.2f (random would give 1), link between neighbours %.2f (random gives about 0), chance does worse %.0f%% of the time" % (len(u), m, link, 100 * p))
    xs, ys = list(range(len(big))), [math.log(r) for r in big]

    def fit(n):
        mx, my = st.mean(xs[:n]), st.mean(ys[:n])
        s = sum((x - mx) * (y - my) for x, y in zip(xs[:n], ys[:n])) / sum((x - mx) ** 2 for x in xs[:n])
        return s, my - s * mx
    s, c = fit(len(xs))
    miss = [abs(y - (c + s * x)) for x, y in zip(xs, ys)]
    print("  best 'row = a * r^n' formula: typical miss x%.2f, worst x%.2f" % (math.exp(st.pstdev([y - (c + s * x) for x, y in zip(xs, ys)])), math.exp(max(miss))))
    h = len(xs) // 2
    s, c = fit(h)
    miss = [math.exp(abs(ys[i] - (c + s * xs[i]))) for i in range(h, len(xs))]
    print("  fitted on the first half and asked for the second: typical miss x%.1f, worst x%.1f" % (st.median(miss), max(miss)))
