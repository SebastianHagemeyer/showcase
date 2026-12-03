"""The mirror law (selfread/).

In the 369 with the 1 at the end, swap every 0 and 1 of an odd number L bits long to get its mirror,
2^L - 1 - n. The two readings always add up to every place for that length:
    reading(n) + reading(mirror) = 3 + 6 + ... + 3L = 3L(L+1)/2.
The mirror has 1s exactly where the number has 0s, and the mirror of an odd number is even, so its
own last place holds a 0 and adds nothing.

This checks the law for every odd number up to 2^20, lists the odd numbers that read the same as
their mirror at the first lengths where that can happen, and measures whether a number and its
mirror tend to share an ending (they don't, steadily).

  python selfread_mirror.py     (writes ../selfread/mirror.js, window.SELFMIRROR)
"""
import json, os
from collections import Counter

BITS = 20
def read(x):
    L = x.bit_length(); s = (x >> 1) + ((x & 1) << (L - 1)) if L else 0
    return sum(3 * (k + 1) for k in range(L) if s >> k & 1)
def flip(n):
    return (1 << n.bit_length()) - 1 - n
total = lambda L: 3 * L * (L + 1) // 2

home = {}
def end(n):
    path, x = [], n
    while x not in home and x not in path:
        path.append(x); x = read(x)
    if x in home:
        key = home[x]
    else:
        cyc = path[path.index(x):]; i = cyc.index(min(cyc)); key = tuple(cyc[i:] + cyc[:i])
        for y in cyc: home[y] = key
    for y in path: home.setdefault(y, key)
    return key

# the law, every odd number
for n in range(1, 1 << BITS, 2):
    assert read(n) + read(flip(n)) == total(n.bit_length()), n
# 6 bits is the only length where the places add up to the all-1s number
assert [L for L in range(1, 400) if total(L) == (1 << L) - 1] == [6]
# odd numbers that read the same as their mirror: the reading must be exactly half the total
same = []
for L in range(2, 13):
    hit = [n for n in range((1 << (L - 1)) + 1, 1 << L, 2) if read(n) == read(flip(n))]
    if total(L) % 2 == 0 or hit:
        same.append({"bits": L, "half": total(L) / 2, "numbers": hit[:6], "count": len(hit)})
assert same and [s for s in same if s["count"]][0]["numbers"] == [67]
assert read(67) == 42 and flip(67) == 60 and read(60) == 42

# do a number and its mirror share an ending? odd numbers, pooled and length by length
def agree(lo, hi):
    tab = Counter()
    for n in range(lo | 1, hi, 2):
        m = flip(n)
        if m: tab[(end(n), end(m))] += 1
    t = sum(tab.values()); a = Counter(); b = Counter()
    for (p, q), c in tab.items(): a[p] += c; b[q] += c
    return {"pairs": t, "same": sum(c for (p, q), c in tab.items() if p == q) / t,
            "chance": sum(a[k] / t * b[k] / t for k in a), "both63": tab[((63,), (63,))],
            "both63_chance": a[(63,)] * b[(63,)] / t}
pooled = agree(3, 1 << BITS)
by_len = [dict(agree(1 << (L - 1), 1 << L), bits=L) for L in range(8, BITS + 1)]
# the first length where a number and its mirror could both end at 63
first63 = next(L for L in range(6, 200) if any(end(v) == (63,) and end(total(L) - v) == (63,) for v in range(6 * L - 3, total(L), 3)))
out = {"bits": BITS, "same": same, "pooled": pooled, "by_length": by_len, "first63": first63}
print(json.dumps(out)[:900])
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "selfread", "mirror.js")
with open(dst, "w", encoding="utf8") as f:
    f.write("window.SELFMIRROR=" + json.dumps(out, separators=(",", ":")) + ";\n")
print("wrote", os.path.normpath(dst))
