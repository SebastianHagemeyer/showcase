"""How many bits does the nth prime have? First 100,000 primes.
Exact answer: b bits when pi(2^(b-1)) < n <= pi(2^b). Then: how well do formulas for n alone do?"""
import json, math, time
from collections import Counter
from sympy import primerange, primepi, prime
from scipy.special import expi as _ei
def li(x):
    return float(_ei(math.log(x)))

N = 100_000
P = list(primerange(2, 1_299_710))[:N]
assert len(P) == N and P[-1] == 1299709
bits = [p.bit_length() for p in P]
out = {"n": N, "last_prime": P[-1], "fiftieth": [P[49], bin(P[49])[2:], bits[49]]}

# 1. the bands: which positions have b bits
bands = []
for b in sorted(set(bits)):
    idx = [i + 1 for i, x in enumerate(bits) if x == b]
    bands.append({"bits": b, "from": idx[0], "to": idx[-1], "count": len(idx), "first": P[idx[0] - 1], "last": P[idx[-1] - 1]})
out["bands"] = bands   # the last band is cut off by the 100,000 limit

# 2. the exact boundaries pi(2^b), further out
t = time.time()
pi2 = {}
for b in range(1, 37):
    pi2[b] = int(primepi(2 ** b))
out["pi2"] = pi2
out["pi2_secs"] = round(time.time() - t, 1)
bs = sorted(pi2)
cnt = {b: pi2[b] - pi2[b - 1] for b in bs if b - 1 in pi2}
cnt[1] = 0
out["count_by_bits"] = cnt
out["ratio"] = {b: round(cnt[b] / cnt[b - 1], 4) for b in bs if b >= 4 and cnt.get(b - 1)}
# simple estimates of how many primes have exactly b bits
est = {}
for b in bs:
    if b < 4: continue
    e1 = 2 ** (b - 1) / (b * math.log(2))                 # crude
    e2 = float(li(2 ** b) - li(2 ** (b - 1)))            # log integral
    est[b] = [cnt[b], round(e1), round(e2)]
out["count_estimates"] = est

# 3. formulas that take only n
def f_simple(n):   # n ln n
    return n * math.log(n) if n > 1 else 2
def f_two(n):      # n (ln n + ln ln n - 1)
    return n * (math.log(n) + math.log(math.log(n)) - 1) if n > 5 else [2, 3, 5, 7, 11][n - 1]
def f_three(n):    # one more term
    if n <= 5: return [2, 3, 5, 7, 11][n - 1]
    L = math.log(n); LL = math.log(L)
    return n * (L + LL - 1 + (LL - 2) / L)
from scipy.special import expi
def f_li(n):       # undo the log integral: the x where li(x) = n
    if n < 3: return [2, 3][n - 1]
    x = n * math.log(n)
    for _ in range(6):
        x = x - (float(expi(math.log(x))) - n) * math.log(x)
    return x
forms = {"n ln n": f_simple, "n (ln n + ln ln n - 1)": f_two, "three terms": f_three, "undo the log integral": f_li}
res = {}
for name, f in forms.items():
    right = 0; wrong_at = []
    for i, b in enumerate(bits):
        n = i + 1
        g = int(math.floor(math.log2(max(f(n), 1)))) + 1
        if g == b: right += 1
        elif len(wrong_at) < 8: wrong_at.append(n)
    # where are the misses: distance to the nearest band edge, in positions
    res[name] = {"right": right, "share": right / N, "first_misses": wrong_at}
out["formulas"] = res
# misses of the best simple formula, by band
miss_band = Counter()
for i, b in enumerate(bits):
    n = i + 1
    g = int(math.floor(math.log2(max(f_two(n), 1)))) + 1
    if g != b: miss_band[b] += 1
out["two_term_misses_by_band"] = dict(sorted(miss_band.items()))

# 4. bits of the prime against bits of its position
extra = Counter(b - (i + 1).bit_length() for i, b in enumerate(bits))
out["extra_bits_over_position"] = dict(sorted(extra.items()))
by_band = {}
for i, b in enumerate(bits):
    by_band.setdefault((i + 1).bit_length(), Counter())[b - (i + 1).bit_length()] += 1
out["extra_by_position_bits"] = {k: dict(sorted(v.items())) for k, v in sorted(by_band.items())}

json.dump(out, open(__file__.replace(".py", ".json"), "w"), indent=1)
for k, v in out.items():
    print(k, ":", v)
