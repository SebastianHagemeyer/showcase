"""Where every number ends up, family by family (oneend/).

Put the 1's place at the end, read the string in a family, and translate the answer again
until a number comes round a second time. For each family this counts, over every number
up to a million, which numbers read as themselves, which loops there are, and how many
numbers land on each. A family "runs away" when the answers keep growing instead.

A number L bits long is at least 2^(L-1). Its reading is at most the sum of the first L
places. So a family whose places grow slower than doubling must pull every big number
down, and it can only run away if its places grow faster than binary's.

  python oneend_ends.py     (writes ../oneend/ends.js, window.ONEENDS)
"""
import json, os
from collections import Counter

M1 = [1, 3, 6, 9] + [d + x for d in range(10, 600, 10) for x in (3, 5, 8)]
FIB = [1, 2]
while len(FIB) < 80:
    FIB.append(FIB[-1] + FIB[-2])
FAMS = [("3 6 9 12", "the plain 369", lambda k: 3 * (k + 1)),
        ("3 6 9 13", "one bump, at 13", lambda k: 3 * (k + 1) + (k == 3)),
        ("1 3 6 9 13", "a 1 in front", lambda k: M1[k]),
        ("7 14 21", "the 7 14 21", lambda k: 7 * (k + 1)),
        ("1 2 3 4", "counting numbers", lambda k: k + 1),
        ("1 2 3 5 8", "Fibonacci numbers", lambda k: FIB[k]),
        ("1 4 9 16", "squares", lambda k: (k + 1) ** 2),
        ("1 3 9 27", "powers of 3", lambda k: 3 ** k)]
LIMIT = 1_000_000
CEILING = 10 ** 15          # past this an answer is counted as running away

def step(x, place):
    L = x.bit_length(); s = (x >> 1) + ((x & 1) << (L - 1))
    return sum(place(k) for k in range(L) if s >> k & 1)

out = []
for name, label, place in FAMS:
    home, tally, away = {}, Counter(), 0
    for n in range(1, LIMIT + 1):
        path, x, ran = [], n, False
        while x not in home and x not in path:
            path.append(x); x = step(x, place)
            if x > CEILING:
                ran = True; break
        if ran:
            away += 1; continue
        if x in home:
            e = home[x]
        else:
            loop = path[path.index(x):]; i = loop.index(min(loop)); e = tuple(loop[i:] + loop[:i])
            for y in loop:
                home[y] = e
        for y in path:
            home.setdefault(y, e)
        tally[e] += 1
    ends = [{"loop": list(e), "count": c} for e, c in tally.most_common()]
    out.append({"name": name, "label": label, "places": [place(k) for k in range(6)], "away": away, "ends": ends})
    print(name, "away", away, [(e["loop"], e["count"]) for e in ends[:6]], len(ends))
dst = os.path.join(os.path.dirname(__file__), "..", "oneend", "ends.js")
with open(dst, "w", encoding="utf8") as f:
    f.write("window.ONEENDS=" + json.dumps({"limit": LIMIT, "families": out}, separators=(",", ":")) + ";\n")
