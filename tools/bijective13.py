"""Primes in bijective base 13 (digits 1-9, A, B, C, D and no zero).

Checks, for the page bijective13/:
  - the primes up to DDD (2379), by number of digits
  - the repeated digit sum (digital root) in bijective base 13: remainder by 12, with D taking 1's place
  - every prime above 3 has root 5, 7, B or D, and how the first 10,000 primes share them out
  - the mirror: a prime's last digit in bijective base 12 matches its base 13 root
  - the square root of 3 split: p = a^2 - 3b^2 (up to sign) exactly when the root is B or D
  - DDD = 3 x 13 x 61

  python bijective13.py     (writes bijective13.json and ../bijective13/data.js)
"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
SYM = "123456789ABCD"

def bij(n, k):
    out = []
    while n:
        d = n % k or k
        out.append(d)
        n = (n - d) // k
    return out[::-1]

def spell(n, k=13):
    return "".join(SYM[d - 1] for d in bij(n, k))

def droot(n, k=13):
    while n > k:
        n = sum(bij(n, k))
    return n

N = 2_000_000
sieve = bytearray([1]) * (N + 1); sieve[0] = sieve[1] = 0
for i in range(2, int(N ** 0.5) + 1):
    if sieve[i]: sieve[i * i::i] = bytearray(len(sieve[i * i::i]))
primes = [p for p in range(2, N + 1) if sieve[p]]
first = primes[:10000]

DDD = 13 * 13 * 13 + 13 * 13 + 13
upto = [p for p in primes if p <= DDD]
by_len = {}
for p in upto: by_len[len(bij(p, 13))] = by_len.get(len(bij(p, 13)), 0) + 1

# the root rule, checked on every number to 200,000
def rule(n):
    m = n % 12
    return 1 if n == 1 else 12 if m == 0 else 13 if m == 1 else m
rule_ok = all(droot(n) == rule(n) for n in range(1, 200001))
only_one_has_root_1 = [n for n in range(1, 200001) if droot(n) == 1] == [1]

roots = {}
for p in first: roots[SYM[droot(p) - 1]] = roots.get(SYM[droot(p) - 1], 0) + 1
roots_2m = {}
for p in primes:
    if p > 3: roots_2m[SYM[droot(p) - 1]] = roots_2m.get(SYM[droot(p) - 1], 0) + 1

# base 12 last digit against base 13 root
pairs = {}
for p in first:
    if p > 3:
        key = spell(p, 12)[-1] + ">" + SYM[droot(p) - 1]
        pairs[key] = pairs.get(key, 0) + 1

# the square root of 3 split: p splits when a^2 - 3b^2 = +p or -p has a solution
def split(p):
    for b in range(0, 400):
        for s in (1, -1):
            a2 = 3 * b * b + s * p
            if a2 < 0: continue
            a = int(round(a2 ** 0.5))
            if a * a == a2: return [a, b]
    return None
split_rows, split_ok = [], True
for p in primes:
    if p > 3000: break
    sp = split(p)
    r = SYM[droot(p) - 1]
    if p > 3 and (sp is not None) != (r in "BD"): split_ok = False
    if p <= 113: split_rows.append({"p": p, "b13": spell(p), "b12": spell(p, 12), "root": r, "split": sp})

out = {
    "upto_DDD": len(upto), "by_len": by_len, "DDD": DDD, "DDD_factors": [3, 13, 61],
    "next_after_DDD": next(p for p in primes if p > DDD),
    "first42": [{"n": p, "b": spell(p)} for p in upto[:42]],
    "root_rule_ok_to_200000": rule_ok, "only_1_has_root_1": only_one_has_root_1,
    "roots_first10000": roots, "roots_to_2m": roots_2m, "primes_to_2m": len(primes),
    "mirror_pairs_first10000": pairs,
    "split_rows": split_rows, "split_rule_ok_to_3000": split_ok,
}
json.dump(out, open(os.path.join(HERE, "bijective13.json"), "w"))
os.makedirs(os.path.join(HERE, "..", "bijective13"), exist_ok=True)
open(os.path.join(HERE, "..", "bijective13", "data.js"), "w").write("window.BIJ13=" + json.dumps(out, separators=(",", ":")) + ";\n")
for k in ("upto_DDD", "by_len", "next_after_DDD", "root_rule_ok_to_200000", "only_1_has_root_1", "roots_first10000", "roots_to_2m", "mirror_pairs_first10000", "split_rule_ok_to_3000"):
    print(k, ":", out[k])
