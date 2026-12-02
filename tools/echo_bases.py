"""The numbers with no echo anywhere, looked at in other bases.

Terms below 2^16 (5,504 of them, from echo_level_scan.json). For each base: how the terms are written, which last
digits occur, digit sums, palindromes. Plus: which remainders never occur, runs of neighbours, gaps, primes, and
whether the set is closed under rotating, reversing or flipping the bits of the block.

  python echo_bases.py      (writes echo_bases.json and ../echo/bases.js)
"""
import json, os, math
from collections import Counter
from sympy import isprime
HERE = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(HERE, "echo_level_scan.json")))["level"]; TS = set(T); TOP = 65535
def digits(n, b):
    d = []
    while n: d.append(n % b); n //= b
    return d[::-1] or [0]
def prim(s):
    for p in range(1, len(s) + 1):
        if len(s) % p == 0 and s == s[:p] * (len(s) // p): return s[:p]
out = {"count": len(T), "top": TOP}
# 1. base by base
bases = []
for b in list(range(2, 10)) + [16]:
    last = Counter(k % b for k in T); allowed = sorted(last)
    lens = Counter(len(digits(k, b)) for k in T)
    pal = sum(1 for k in T if digits(k, b) == digits(k, b)[::-1])
    # palindromes expected if the terms were ordinary numbers of the same sizes: share of palindromes among all numbers of each length
    exp_pal = 0.0
    for L, c in lens.items():
        tot = (b - 1) * b ** (L - 1); pals = (b - 1) * b ** ((L - 1) // 2); exp_pal += c * pals / tot
    ds = [sum(digits(k, b)) for k in T]
    bases.append({"base": b, "last": {str(d): last.get(d, 0) for d in range(b)}, "missing_last": [d for d in range(b) if d not in last],
                  "lengths": {str(k): v for k, v in sorted(lens.items())}, "palindromes": pal, "palindromes_expected": exp_pal,
                  "digit_sum_min": min(ds), "digit_sum_max": max(ds), "digit_sum_distinct": len(set(ds)),
                  "digit_sum_mod": {str(m): sorted(set(x % m for x in ds)) for m in (2, 3, 5)}})
out["bases"] = bases
# 2. exact structure of the repeating block, checked on every term
st = {"hex_whole": True, "bits_balanced": True, "base4_zeros_eq_threes": True, "hex_sum_not_mult_5": True, "base4_alt_not_mult_5": True, "not_mult_5": True}
for k in T:
    blk = prim(bin(k)[2:]); L = len(blk); P = int(blk, 2)
    if L % 4: st["hex_whole"] = False
    if blk.count("1") * 2 != L: st["bits_balanced"] = False
    q = [int(blk[i:i + 2], 2) for i in range(0, L, 2)]
    if q.count(0) != q.count(3): st["base4_zeros_eq_threes"] = False
    h = [int(blk[i:i + 4], 2) for i in range(0, L, 4)]
    if sum(h) % 5 == 0: st["hex_sum_not_mult_5"] = False
    if sum(d * (-1) ** i for i, d in enumerate(q[::-1])) % 5 == 0: st["base4_alt_not_mult_5"] = False
    if k % 5 == 0: st["not_mult_5"] = False
out["structure"] = st
# the converse in base 16: a whole number of hex digits, balanced bits, hex digit sum not a multiple of 5, is exactly the rule
rule = []
for k in range(1, TOP + 1):
    blk = prim(bin(k)[2:]); L = len(blk)
    if L % 4 or blk.count("1") * 2 != L: continue
    if sum(int(blk[i:i + 4], 2) for i in range(0, L, 4)) % 5: rule.append(k)
out["hex_rule_same"] = rule == T
# 3. remainders that never occur
never = {}
for m in range(2, 61):
    seen = set(k % m for k in T); miss = [r for r in range(m) if r not in seen]
    if miss: never[str(m)] = miss
out["never"] = never
out["mod3"] = {str(r): sum(1 for k in T if k % 3 == r) for r in range(3)}
out["mod15_zero"] = sum(1 for k in T if k % 15 == 0); out["mod3_zero"] = sum(1 for k in T if k % 3 == 0)
out["even"] = sum(1 for k in T if k % 2 == 0); out["odd"] = len(T) - out["even"]
# 4. neighbours and gaps
runs = Counter(); i = 0
while i < len(T):
    j = i
    while j + 1 < len(T) and T[j + 1] == T[j] + 1: j += 1
    runs[j - i + 1] += 1; i = j + 1
pairs = [(T[i], T[i + 1]) for i in range(len(T) - 1) if T[i + 1] == T[i] + 1]
out["runs"] = {str(k): v for k, v in sorted(runs.items())}
out["pairs"] = len(pairs); out["pairs_first"] = pairs[:6]; out["pairs_all_1_2_mod4"] = all(a % 4 == 1 for a, b in pairs)
gaps = [T[i + 1] - T[i] for i in range(len(T) - 1)]
same = [g for i, g in enumerate(gaps) if T[i].bit_length() == T[i + 1].bit_length()]
out["gap_max_same_length"] = max(same); out["gap_common"] = Counter(same).most_common(6)
# 5. closed under what? (acting on the repeating block; a result that starts with 0 is not a number of that length, so it is skipped)
def test(fn):
    ok = n = 0
    for k in T:
        blk = prim(bin(k)[2:])
        for nb in fn(blk):
            if nb[0] != "1" or prim(nb) != nb: continue
            n += 1; ok += int(nb, 2) in TS
    return {"tested": n, "also_terms": ok}
out["closed"] = {"rotate": test(lambda s: [s[i:] + s[:i] for i in range(1, len(s))]),
                 "reverse": test(lambda s: [s[::-1]]),
                 "flip": test(lambda s: ["".join("1" if c == "0" else "0" for c in s)]),
                 "flip_then_rotate": test(lambda s: [(f := "".join("1" if c == "0" else "0" for c in s))[i:] + f[:i] for i in range(len(s))])}
# 6. primes
pr = [k for k in T if isprime(k)]
odd5 = [k for k in T if k % 2]
exp = sum(1 / math.log(k) for k in T) * 2 * 5 / 4 * 0.5       # density 1/ln k, boosted for no multiples of 5, halved because only the odd ones can be prime... see below
exp = sum((1 / math.log(k)) / ((1 - 1 / 2) * (1 - 1 / 5)) for k in odd5)   # an odd number not divisible by 5 near k is prime with chance (1/ln k) / (1/2 * 4/5)
out["primes"] = {"found": len(pr), "expected": exp, "first": pr[:10], "odd_terms": len(odd5)}
# 7. how many per block length (numbers whose own bits are the block)
per = Counter(len(prim(bin(k)[2:])) for k in T if prim(bin(k)[2:]) == bin(k)[2:])
out["per_length"] = {str(L): {"terms": per[L], "balanced_starting_1": math.comb(L - 1, L // 2 - 1)} for L in sorted(per)}
json.dump(out, open(os.path.join(HERE, "echo_bases.json"), "w"))
open(os.path.join(HERE, "..", "echo", "bases.js"), "w").write("window.EBASES=" + json.dumps(out, separators=(",", ":")) + ";\n")
for b in bases:
    print("base %2d: last digits %s | missing %s | lengths %s | palindromes %d (expected %.1f) | digit sums %d to %d, mod 2 %s mod 3 %s mod 5 %s" % (
        b["base"], list(b["last"].values()), b["missing_last"], b["lengths"], b["palindromes"], b["palindromes_expected"], b["digit_sum_min"], b["digit_sum_max"], b["digit_sum_mod"]["2"], b["digit_sum_mod"]["3"], b["digit_sum_mod"]["5"]))
for k in ("structure", "hex_rule_same", "never", "mod3", "mod15_zero", "even", "odd", "runs", "pairs", "pairs_first", "pairs_all_1_2_mod4", "gap_max_same_length", "gap_common", "closed", "primes", "per_length"):
    print(k, ":", out[k])
