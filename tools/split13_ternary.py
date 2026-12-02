"""Telling which primes split in the root 13 world from their base 3 digits.

A prime p splits when its remainder mod 13 is 1, 3, 4, 9, 10 or 12. Those six are plus or minus a
power of 3 (1, 3, 9 and 12, 10, 4), and 13 is 111 in base 3. Since 27 leaves 1 on dividing by 13,
a number's remainder mod 13 comes from cutting its base 3 digits into blocks of three and adding
the blocks, the way casting out nines works in base 10. Written as a three-digit ternary block,
the six split remainders are exactly the blocks made of 0s and 1s (001 010 100 011 101 110). In
zero-free base 3 (digits 1, 2, 3) they are the blocks made of 1s and 2s (112 121 122 211 212 221).

  python split13_ternary.py     (writes split13_ternary.json)
"""
import json, os
from sympy import primerange, legendre_symbol
HERE = os.path.dirname(os.path.abspath(__file__))
def tern(n):
    d = []
    while n: d.append(n % 3); n //= 3
    return d                                   # lowest digit first
def fold(n):                                   # add the base 3 digits in blocks of three, repeat until under 27, then mod 13
    while n >= 27:
        d = tern(n); n = sum(d[i] + 3 * d[i + 1] + 9 * d[i + 2] for i in range(0, len(d), 3) for _ in [0] if True) if False else \
            sum((d[i] if i < len(d) else 0) + 3 * (d[i + 1] if i + 1 < len(d) else 0) + 9 * (d[i + 2] if i + 2 < len(d) else 0) for i in range(0, len(d), 3))
    return n % 13
def block(r): return "".join(str(c) for c in (tern(r) + [0, 0, 0])[:3][::-1])
def bij_block(r): v = 13 + r; return "".join("123"[c] for c in (tern(v - 13) + [0, 0, 0])[:3][::-1])   # 111 + r in zero-free digits
TOP = 2_000_000
ok_fold = ok_rule = ok_bij = 0; tot = 0
for p in primerange(5, TOP):
    if p == 13: continue
    tot += 1; r = fold(p)
    ok_fold += (r == p % 13)
    split = legendre_symbol(13 % p, p) == 1 if p != 3 else True
    blk = block(r); ok_rule += ((set(blk) <= {"0", "1"} and blk not in ("000",)) == split)
    bb = bij_block(r); ok_bij += ((set(bb) <= {"1", "2"} and bb not in ("111",)) == split)
print(f"primes from 5 to {TOP:,} (13 left out): {tot:,}")
print(f"  folding base 3 digits in threes gives the remainder mod 13: {ok_fold:,} of {tot:,}")
print(f"  'the folded block is all 0s and 1s' agrees with splitting: {ok_rule:,} of {tot:,}")
print(f"  zero-free version, 'all 1s and 2s': {ok_bij:,} of {tot:,}")
print("  remainder -> block:", {r: block(r) for r in range(13)})
print("  remainder -> zero-free block:", {r: bij_block(r) for r in range(13)})
print("  powers of 3 mod 13:", [pow(3, k, 13) for k in range(6)], "| squares mod 13:", sorted({k * k % 13 for k in range(1, 13)}))
ex = []
for p in (17, 23, 29, 43, 61, 79, 101, 103):
    d = tern(p); ex.append((p, "".join(map(str, d[::-1])), block(fold(p)), "splits" if set(block(fold(p))) <= {"0", "1"} else "stays prime"))
print("  examples:", ex)
json.dump({"top": TOP, "primes": tot, "fold_ok": ok_fold, "rule_ok": ok_rule, "bij_ok": ok_bij}, open(os.path.join(HERE, "split13_ternary.json"), "w"))
