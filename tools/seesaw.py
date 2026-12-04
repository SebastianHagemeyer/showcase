"""Figures for The Seesaw (seesaw/).

Write a number in binary. If it has an odd count of bits, put a 0 in front. Fold the string at its
middle, which is the pivot. Places grow outward from the pivot, 3, 9, 27 and so on. A 1 on the
right adds its place and a 1 on the left takes its place away. The total is the tilt. A negative
number is read as the opposite of its positive. Then read the tilt the same way, and keep going.

  python seesaw.py
"""
from collections import Counter
from itertools import product

PLACES = {
    "3 9 27": lambda i: 3 ** (i + 1),
    "1 3 9": lambda i: 3 ** i,
    "1 2 3": lambda i: i + 1,
    "3 6 9": lambda i: 3 * (i + 1),
    "1 2 4": lambda i: 2 ** i,
    "1 4 16": lambda i: 4 ** i,
}

def tilter(place):
    def tilt(n):
        if n < 0: return -tilt(-n)
        b = bin(n)[2:]; b = "0" * (len(b) % 2) + b; k = len(b) // 2
        return sum((int(b[k + i]) - int(b[k - 1 - i])) * place(i) for i in range(k))
    return tilt

def endings(tilt, top):
    end = {}
    for n in range(top):
        path = []; x = n
        while x not in end and x not in path: path.append(x); x = tilt(x)
        if x in end: e = end[x]
        else:
            lp = path[path.index(x):]; i = min(range(len(lp)), key=lambda j: (abs(lp[j]), lp[j] < 0)); e = tuple(lp[i:] + lp[:i])
        for p in path: end[p] = e
    return end

share = lambda a, b: f"{a / b * 63:.1f} of 63 ({a / b * 100:.1f}%)"
tilt = tilter(PLACES["3 9 27"])

# ---- exact facts about the tilt
for L in (2, 4, 6, 8, 10, 12):
    k = L // 2
    for bits in product("01", repeat=L):
        s = "".join(bits); n = int(s, 2); t = sum((int(s[k + i]) - int(s[k - 1 - i])) * 3 ** (i + 1) for i in range(k))
        rev = int(s[::-1], 2); flip = n ^ ((1 << L) - 1); both = int(s[::-1], 2) ^ ((1 << L) - 1)
        tt = lambda m: sum((((m >> (k - 1 - i)) & 1) - ((m >> (k + i)) & 1)) * 3 ** (i + 1) for i in range(k))
        assert tt(n) == t and tt(rev) == -t and tt(flip) == -t and tt(both) == t and t % 3 == 0 and (t == 0) == (s == s[::-1])
    c = Counter(sum((int(s[k + i]) - int(s[k - 1 - i])) * 3 ** (i + 1) for i in range(k)) for s in ("".join(b) for b in product("01", repeat=L)))
    def zeros(v):
        v //= 3; z = 0
        for _ in range(k):
            r = v % 3; z += r == 0; v = (v - (r if r < 2 else -1)) // 3
        return z
    assert len(c) == 3 ** k and all(c[v] == 2 ** zeros(v) for v in c) and min(c) == -3 * (3 ** k - 1) // 2
    print(f"{L} bits: {len(c)} different tilts from {2 ** L} strings, from {min(c)} to {max(c)}; {c[0]} strings balance")
print("checked for every string of 2 to 12 bits: reversing gives the opposite tilt, flipping every bit gives the opposite tilt, doing both changes nothing;")
print("  the tilt is a multiple of 3; it is 0 exactly for strings that read the same both ways; a tilt is made by 2^(pairs that cancel) strings")

# ---- past 4,096 every number is bigger than its tilt, so every ending lies below it
assert all(3 * (3 ** k - 1) // 2 < 4 ** (k - 1) for k in range(7, 60))
print("from 7 pairs on (numbers from 4,096) the largest tilt is smaller than the smallest number, so nothing new can turn up further out")

for top in (1 << 12, 1 << 16, 1 << 20):
    end = endings(tilt, top); c = Counter(end[n] for n in range(1, top)); tot = top - 1
    print(f"\nnumbers 1 to {tot:,}:")
    for e, v in sorted(c.items(), key=lambda kv: -kv[1]): print(f"   {share(v, tot):>24}  {e}")
    if top == 1 << 16:
        rock = c[(12, -12)]; bal = c[(0,)]; s21 = c[(21,)] + c[(-21,)]; s87 = c[(87,)] + c[(-87,)]
        print("   grouped: rocks", share(rock, tot), "| balances", share(bal, tot), "| sticks at 21 or -21", share(s21, tot), "| sticks at 87 or -87", share(s87, tot))
print("\nnumbers that are their own tilt, below 65,536:", [n for n in range(1, 1 << 16) if tilt(n) == n])
print("numbers whose tilt is their own opposite:", [n for n in range(1, 1 << 16) if tilt(n) == -n])
for n in (12, 21, 87, 67, 33, 27):
    b = bin(n)[2:]; b = "0" * (len(b) % 2) + b; x = n; ch = [x]
    while tilt(x) not in ch: x = tilt(x); ch.append(x)
    print(f"  {n} = {b[:len(b)//2]} | {b[len(b)//2:]}: " + " -> ".join(map(str, ch + [tilt(x)])))
steps = []
end = endings(tilt, 1 << 16)
for n in range(1, 1 << 16):
    s = 0; x = n; seen = set()
    while x not in seen and x not in (0, 12, -12, 21, -21, 87, -87): seen.add(x); x = tilt(x); s += 1
    steps.append((s, n))
print("most steps before the end, below 65,536:", max(steps))

# ---- other places on the same seesaw
print("\nother places, numbers 1 to 65,535:")
for name, pl in PLACES.items():
    end = endings(tilter(pl), 1 << 16); c = Counter(end[n] for n in range(1, 1 << 16))
    print(f"  {name}: " + "; ".join(f"{e if len(e) > 1 else e[0]} {share(v, 65535)}" for e, v in c.most_common(7)))
