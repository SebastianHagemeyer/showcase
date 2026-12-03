"""The 3 at the End (threeend/).

The plain 369 has places worth 3, 6, 9, 12 ... Here the 3 goes last: places worth 6, 9, 12 ... and
then 3. Binary stays the usual way (1, 2, 4, 8), so the 1's bit sits on the 6, the 2's bit on the 9
and the top bit on the 3. A number L bits long with bits b1 (the 1's bit) ... bL reads as
    3 * ( 2*b1 + 3*b2 + ... + L*b(L-1) + 1*bL ).
13 is 1 0 1 1 and reads as 6 + 12 + 3 = 21.

There are four ways to line binary up with the 369, moving the 1, the 3, both or neither. Moving
both pairs every bit with the place it had to begin with, so it is the usual reading again. This
checks that, and for each line-up follows every number up to a million to where it ends when the
translation is repeated.

It also runs the finite check behind "every chain ends at 9, 21, 63 or the loop 30, 39": a number of
8 bits or more is at least 128 and can read as 108 at most, so every chain drops below 128, and
those 127 are all followed. The script stops with an error if anything else turns up.

  python threeend.py     (writes ../threeend/data.js, window.THREEEND)
"""
import json, os
from collections import Counter

LIMIT = 1_000_000

def bits_usual(x):                      # places 1, 2, 4, 8 ...
    return [x >> k & 1 for k in range(x.bit_length())]
def bits_end(x):                        # places 2, 4, 8 ... 1
    b = bits_usual(x); return b[1:] + b[:1]
def vals_plain(L):                      # 3, 6, 9 ...
    return [3 * (k + 1) for k in range(L)]
def vals_end(L):                        # 6, 9, 12 ... 3
    v = vals_plain(L); return v[1:] + v[:1]
def reader(bits, vals):
    def read(x):
        b = bits(x); v = vals(len(b)); return sum(p for p, q in zip(v, b) if q)
    return read

LINEUPS = [("usual", "1 2 4 8", "3 6 9 12", "neither moved", reader(bits_usual, vals_plain)),
           ("one", "2 4 8 ... 1", "3 6 9 12", "the 1 at the end", reader(bits_end, vals_plain)),
           ("three", "1 2 4 8", "6 9 12 ... 3", "the 3 at the end", reader(bits_usual, vals_end)),
           ("both", "2 4 8 ... 1", "6 9 12 ... 3", "both at the end", reader(bits_end, vals_end))]
SHOW = [9, 13, 21, 27, 30, 33, 39, 42, 63, 67]

def endings(read, top):
    home, tally = {}, Counter()
    for n in range(1, top + 1):
        path, x = [], n
        while x not in home and x not in path:
            path.append(x); x = read(x)
        if x in home:
            end = home[x]
        else:
            cyc = path[path.index(x):]; i = cyc.index(min(cyc)); end = tuple(cyc[i:] + cyc[:i])
        for p in path:
            home[p] = end
        tally[end] += 1
    return tally, home

out = {"limit": LIMIT, "show": SHOW, "lineups": []}
reads = {}
for key, bn, pn, label, read in LINEUPS:
    tally, home = endings(read, LIMIT)
    reads[key] = read
    out["lineups"].append({"key": key, "binary": bn, "places": pn, "label": label,
                           "reads": [read(n) for n in SHOW],
                           "ends": [{"loop": list(e), "count": c} for e, c in tally.most_common()]})
    print(label, {n: read(n) for n in SHOW}, [(e, c) for e, c in tally.most_common()])

# moving both is the usual reading, for every number checked
assert all(reads["both"](n) == reads["usual"](n) for n in range(1, LIMIT + 1))

# the finite check for the 3 at the end
read = reads["three"]
for L in range(8, 401):                 # the most an L-bit string can read, against the smallest L-bit number
    assert 3 * L * (L + 1) // 2 < 1 << (L - 1)
tally, home = endings(read, 127)
WANT = {(9,), (21,), (63,), (30, 39)}
assert set(tally) == WANT, tally
assert [n for n in range(1, 128) if read(n) == n] == [9, 21, 63]
out["under128"] = [{"loop": list(e), "count": c} for e, c in tally.most_common()]

# three shapes, every length from 2 to 60
for L in range(2, 61):
    assert read((1 << (L - 1)) + 1) == 9                    # a 1 at each end always reads as 9
    assert read(1 << (L - 1)) == 3                          # a lone 1 always reads as 3
    assert read((1 << L) - 1) == 3 * L * (L + 1) // 2       # all 1s reads the same in every line-up
for m in range(1, 30):                                       # 1 0 1 0 ... 1 with m + 1 ones
    assert read((4 ** (m + 1) - 1) // 3) == 3 + 3 * m * (m + 1)
out["to21"] = [n for n in range(1, LIMIT + 1) if read(n) == 21]
out["to9"] = [n for n in range(1, 200) if read(n) == 9]
chains = {}
for n in (13, 67, 42, 33, 27):
    c = [n]
    while read(c[-1]) not in c:
        c.append(read(c[-1]))
    chains[n] = c + [read(c[-1])]
out["chains"] = chains
print("reads as 21:", out["to21"]); print("reads as 9 (below 200):", out["to9"]); print(chains)

dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "threeend", "data.js")
with open(dst, "w", encoding="utf8") as f:
    f.write("window.THREEEND=" + json.dumps(out, separators=(",", ":")) + ";\n")
print("wrote", os.path.normpath(dst))
