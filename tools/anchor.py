"""The Anchor page: six on/off places round an anchor, -7 -5 -1 d 1 3 9. Left takes away, right adds.
Prints the strings for every number, and follows every number up to a million with the zeros kept
(string filled out to 6, 12, 18 ... places, anchor in the middle, each further set of places ten times the size)."""
from collections import Counter
from itertools import product
LEFT = [1, 5, 7]; RIGHT = [1, 3, 9]            # outward from the anchor

def read(x):
    if x == 0: return 0
    if x < 0: return -read(-x)                 # a negative number reads as the opposite of its positive
    n = x.bit_length(); h = 3 * ((n + 5) // 6); t = 0
    for k in range(n):
        if x >> k & 1:
            if k < h: j = h - 1 - k; t += RIGHT[j % 3] * 10 ** (j // 3)
            else: j = k - h; t -= LEFT[j % 3] * 10 ** (j // 3)
    return t

def dropped(x):                                # zeros dropped: anchor in the middle of the bare string
    if x == 0: return 0
    if x < 0: return -dropped(-x)
    n = x.bit_length(); h = (n + 1) // 2; t = 0
    for k in range(n):
        if x >> k & 1:
            if k < h: j = h - 1 - k; t += RIGHT[j % 3] * 10 ** (j // 3)
            else: j = k - h; t -= LEFT[j % 3] * 10 ** (j // 3)
    return t

def endings(step, top):
    home = {}; tally = Counter()
    for n in range(1, top + 1):
        path = []; x = n
        while x not in home and x not in path: path.append(x); x = step(x)
        if x in home: key = home[x]
        else:
            cyc = path[path.index(x):]; i = cyc.index(min(cyc, key=lambda v: (abs(v), -v))); key = tuple(cyc[i:] + cyc[:i])
            for y in cyc: home[y] = key
        for y in path: home.setdefault(y, key)
        tally[key] += 1
    return tally

if __name__ == "__main__":
    places = [-7, -5, -1, 1, 3, 9]; by = {}
    for bits in product([0, 1], repeat=6):
        by.setdefault(sum(b * p for b, p in zip(bits, places)), []).append("".join(map(str, bits[:3])) + "d" + "".join(map(str, bits[3:])))
    print("numbers made: %d to %d, missing %s" % (min(by), max(by), [v for v in range(min(by), max(by) + 1) if v not in by]))
    for v in sorted(by): print("%4d  %s" % (v, "  ".join(by[v])))
    for name, step in (("zeros kept", read), ("zeros dropped", dropped)):
        t = endings(step, 10 ** 6)
        print("\n%s, every number to a million:" % name)
        for k, c in t.most_common():
            print("   %-34s %5.1f of 63 (%.1f%%)" % (("loop " + ", ".join(map(str, k))) if len(k) > 1 else "ends on %d" % k[0], 63 * c / 1e6, c / 1e4))
    print("\nread as themselves (zeros kept):", [n for n in range(-100000, 100001) if n and read(n) == n])
