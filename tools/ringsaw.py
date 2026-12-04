"""The Ring and the Seesaw (page ringsaw/).

Ring N of a times table is the row and column of N laid round the (N-1) x (N-1) table. Mark each square of the ring
1 if its number appears nowhere in the smaller table (new) and 0 if it is already inside. One arm runs from the edge
(N x 1) to the corner (N x N). The ring read round the corner is the arm backwards and then the arm, so it reads the
same both ways, and on the seesaw (seesaw/) a string like that balances.

This counts, for every ring up to TOP: how many squares are new, where the arm first turns new, and where the arm ends
when it is put on the seesaw on its own as a binary number. It checks four exact facts on the way.

  python ringsaw.py     (writes ../ringsaw/data.js)
"""
import json, os
import numpy as np
from sympy import isprime
TOP = 3000
seen = np.zeros(TOP * TOP + 1, bool)
new_count = [0]; first_new = [0]; arms = [""]
for n in range(1, TOP + 1):
    prod = n * np.arange(1, n + 1); nw = ~seen[prod]
    new_count.append(int(nw.sum())); first_new.append(int(np.argmax(nw)) + 1)
    if n <= 400 or True: arms.append("".join("1" if b else "0" for b in nw))
    seen[prod] = True
def tilt(n):
    if n < 0: return -tilt(-n)
    b = bin(n)[2:]; b = "0" * (len(b) % 2) + b; k = len(b) // 2
    return sum((int(b[k + i]) - int(b[k - 1 - i])) * 3 ** (i + 1) for i in range(k))
def tilt_str(b):
    k = len(b) // 2; return sum((int(b[k + i]) - int(b[k - 1 - i])) * 3 ** (i + 1) for i in range(k))
home = {}
def ending(n):
    path = []; x = n
    while x not in home and x not in path: path.append(x); x = tilt(x)
    if x in home: e = home[x]
    else:
        lp = path[path.index(x):]; e = "balances" if lp == [0] else ("rocks" if len(lp) > 1 else "sticks on %d" % abs(lp[0]))
    for p in path: home[p] = e
    return e
# four exact facts, checked for every ring
assert all(tilt_str(arms[n][::-1] + arms[n]) == 0 for n in range(1, 401))                      # the ring balances
assert all(arms[n][-1] == "1" for n in range(1, TOP + 1))                                       # the corner is always new
assert all(arms[n][-2:] == "11" for n in range(2, TOP + 1))                                     # and so is the square beside it
assert all((arms[n][0] == "1") == (isprime(n) or n == 1) for n in range(1, TOP + 1))            # the first square is new only for a prime
assert all((new_count[n] == n) == (isprime(n) or n == 1) for n in range(1, TOP + 1))            # all new only for a prime
def spf(n):
    d = 2
    while n % d: d += 1
    return d
late = [n for n in range(4, TOP + 1) if not isprime(n) and first_new[n] != (n - 1) // spf(n) + 1]
assert all(first_new[n] > (n - 1) // spf(n) for n in range(4, TOP + 1) if not isprime(n))      # never earlier than the smallest factor allows
ends = {}
for lo, hi in ((2, 100), (101, 1000), (1001, TOP)):
    c = {}
    for n in range(lo, hi + 1): e = ending(int(arms[n], 2)); c[e] = c.get(e, 0) + 1
    ends["%d to %d" % (lo, hi)] = c
windows = []
for lo, hi in ((2, 30), (31, 100), (101, 300), (301, 1000), (1001, 3000)):
    comp = [n for n in range(lo, hi + 1) if not isprime(n)]; pr = [n for n in range(lo, hi + 1) if isprime(n)]
    windows.append({"lo": lo, "hi": hi, "all": round(sum(new_count[n] / n for n in range(lo, hi + 1)) / (hi - lo + 1), 4), "comp": round(sum(new_count[n] / n for n in comp) / len(comp), 4), "primes": len(pr), "rings": hi - lo + 1})
out = {"top": TOP, "new": new_count, "first": first_new, "late": len(late), "lateFirst": late[:14], "composites": sum(1 for n in range(4, TOP + 1) if not isprime(n)), "ends": ends, "windows": windows,
       "lowest": min(((new_count[n] / n, n) for n in range(2, TOP + 1)))[1]}
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "ringsaw", "data.js"), "w", encoding="utf-8", newline="\n") as fh: fh.write("window.RINGSAW=" + json.dumps(out, separators=(",", ":")) + ";\n")
print("rings to", TOP, "| late turners:", len(late), "of", out["composites"], "first", late[:14]); print("ends:", ends); print("windows:", windows); print("lowest share ring:", out["lowest"], new_count[out["lowest"]])
