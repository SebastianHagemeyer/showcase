"""Checks for Do You Like Jazz? (jazz/).

The fourths row 1 4 7 3 6 2 5 1 (step 3 round seven notes, home at both ends), read backwards
and added to itself, gives 2 9 9 9 9 9 9 2. This prints every counted claim on the page:
  1. which widths, divisors and steps "radiate" (middle block first, null1null after the fold)
  2. the row as place values for 8-bit strings: values, strings per value, loops, the 720 rows
  3. counting with no tens: the 3 6 9 13 progression, the laps, 33, the reverse register
  4. the progression against the exact bit lengths of powers of ten

  python jazz.py        (a few seconds; prints, writes nothing)
The page works everything out in the browser; this is the independent check.
The primes-against-look-alikes test is in jazz_look.py.
"""

# ---------- 1. radiating widths ----------
from math import gcd
def row(m, s):
    return [((s * k) % m) + 1 for k in range(m + 1)]          # labels 1..m, home = 1
def mask(r, d): return "".join("Y" if v % d == 0 else "N" for v in r)
def centred_block(p):                                           # one run of Y, same gap each side
    if "Y" not in p: return False
    a, b = p.index("Y"), p.rindex("Y")
    return "N" not in p[a:b + 1] and a == len(p) - 1 - b
def null1null(p): return p[0] == "N" and p[-1] == "N" and set(p[1:-1]) == {"Y"}

print("the page:")
r = row(7, 3); f = [a + b for a, b in zip(r, r[::-1])]
print(" ", r, mask(r, 3)); print(" ", r[::-1], mask(r[::-1], 3)); print(" ", f, mask(f, 3))
print("  remainders by 3:", [v % 3 for v in r], "+", [v % 3 for v in r[::-1]])

print("\nwhich (bits x, divisor d, step s) radiate: middle block first, null1null after the fold")
hits = {}
for m in range(3, 41):
    for d in range(3, m + 3):
        for s in range(1, m):
            if gcd(s, m) != 1: continue
            r = row(m, s); f = [a + b for a, b in zip(r, r[::-1])]
            if centred_block(mask(r, d)) and null1null(mask(f, d)):
                hits.setdefault((m + 1, d), []).append(s)
bad = [(x, d) for (x, d) in hits if (x + 1) % d]
print("  every hit has d dividing x+1:", not bad)
for (x, d), ss in sorted(hits.items()):
    if x <= 20: print(f"  x={x:2d} d={d:2d} steps={ss}  alive first={ (x-1)//d }  after={x-2}")
# does d | x+1 always give at least a palindrome mask, any step?
ok = all(mask(row(m, s), d) == mask(row(m, s), d)[::-1]
         for m in range(3, 60) for d in range(3, m + 3) if (m + 2) % d == 0 for s in range(1, m) if gcd(s, m) == 1)
print("  d | x+1 => first mask is a palindrome for every step:", ok)
# is step d (or its mirror m-d) always among the bunching steps when d | x+1 and d odd?
print("  step d always bunches (d odd, d | x+1, gcd ok):",
      all(d in hits.get((m + 1, d), []) for m in range(3, 41) for d in range(3, m, 2) if (m + 2) % d == 0 and gcd(d, m) == 1))

print("\nthe /3 family, step 3:")
for m in (4, 7, 10, 13, 16, 19):
    r = row(m, 3); f = [a + b for a, b in zip(r, r[::-1])]
    print(f"  x={m+1:2d}", " ".join(map(str, r))); print("       ", mask(r, 3), "->", mask(f, 3), " fold:", f[0], f[1], "...")

print("\nthree stages (by 9 core, by 3 ring, fold):")
for m in (16, 25, 34, 43, 52):
    for s in range(1, m):
        if gcd(s, m) != 1: continue
        r = row(m, s); f = [a + b for a, b in zip(r, r[::-1])]
        if centred_block(mask(r, 9)) and centred_block(mask(r, 3)) and null1null(mask(f, 9)):
            print(f"  x={m+1} step={s}"); print("   ", mask(r, 9)); print("   ", mask(r, 3)); print("   ", mask(f, 9)); break
    else: print(f"  x={m+1}: no step gives nested blocks")

print("\nas a place system, 8 bits, places 1 4 7 3 6 2 5 1:")
P = row(7, 3); from collections import Counter
c = Counter()
for n in range(256):
    b = [(n >> (7 - k)) & 1 for k in range(8)]
    fwd = sum(p * x for p, x in zip(P, b)); bwd = sum(p * x for p, x in zip(P, b[::-1]))
    c[(b[0] + b[7], (fwd + bwd) % 9)] += 1
print("  (ends on, forward+backward by 9) -> count:", dict(sorted(c.items())))
for s in ("10000001", "01111110", "00011000", "11100111", "11111111"):
    b = list(map(int, s)); print("  ", s, sum(p * x for p, x in zip(P, b)))

# ---------- 2. the row as place values ----------
print("\n== place values ==")
from collections import Counter
from itertools import permutations
H = [1, 4, 7, 3, 6, 2, 5, 1]                      # header, leftmost bit first
def bits(n): return [(n >> (7 - k)) & 1 for k in range(8)]
def T(n): return sum(h * b for h, b in zip(H, bits(n)))
def Tb(n): return sum(h * b for h, b in zip(H, bits(n)[::-1]))
vals = [T(n) for n in range(256)]
c = Counter(vals)
print("values that come out:", min(vals), "to", max(vals), "| all hit:", sorted(c) == list(range(30)))
print("how many strings give each value:")
print("  ", " ".join(f"{v}:{c[v]}" for v in range(30)))
print("   values with exactly one string:", [v for v in c if c[v] == 1], "| most shared:", [v for v in c if c[v] == max(c.values())], "x", max(c.values()))
print("forward + backward = 2*ends + 9*inside ones, exactly:", all(T(n) + Tb(n) == 2 * (bits(n)[0] + bits(n)[7]) + 9 * sum(bits(n)[1:7]) for n in range(256)))
print("string + its bit-swap = 29 always:", all(T(n) + T(255 - n) == 29 for n in range(256)))
for name, f in (("header as written (left bit = first 1)", T), ("header read from the right", Tb)):
    fixed = [n for n in range(256) if f(n) == n]
    ends = Counter()
    for n in range(1, 256):
        seen = []; x = n
        while x not in seen: seen.append(x); x = f(x)
        ends[min(seen[seen.index(x):])] += 1
    print(f"{name}: numbers that translate to themselves {fixed}; where every number ends up {dict(ends)}")
print("first 32 translations:", [T(n) for n in range(32)])
print("landmarks:", {s: T(int(s, 2)) for s in ("10000001", "01111110", "00011000", "10101010", "01010101", "11111111")})
pr = [n for n in range(2, 256) if all(n % q for q in range(2, int(n ** .5) + 1))]
print("8-bit primes: translated value by 3:", sorted(Counter(T(p) % 3 for p in pr).items()), "| all odd numbers:", sorted(Counter(T(n) % 3 for n in range(1, 256, 2)).items()))
# how rare is the row among arrangements of 1..7 with a 1 at each end?
fold_ok = mid = 0
for p in permutations(range(2, 8)):
    r = [1] + list(p) + [1]
    if all(a + b == 9 for a, b in zip(r[1:7], r[6:0:-1])):
        fold_ok += 1; mid += (r[3] % 3 == 0 and r[4] % 3 == 0)
print(f"of 720 rows 1 . . . . . . 1: {fold_ok} fold to 2 9 9 9 9 9 9 2; {mid} of those also have the 3s in the middle; 2 of those are a steady step (3 or 4)")

# ---------- 3. counting with no tens ----------
print("\n== no tens ==")
# counting without the tens: labels 1..9, 11..19, 21..29, ...
def label(v):  return v + (v - 1) // 9          # v-th counted number (skip multiples of 10)
def true(L):   return L - L // 10
def add(a, b): return label(true(a) + true(b))  # adding while ignoring the tens
def nozero(v):                                   # other reading: no 0 digit anywhere (99 -> 111)
    s = ""
    while v: v, r = divmod(v - 1, 9); s = str(r + 1) + s
    return int(s)

prog = [label(3 * k) for k in range(1, 400000)]
print("progression:", prog[:22])
print("every term ends in 3, 6 or 9 (to", prog[-1], "):", all(p % 10 in (3, 6, 9) for p in prog),
      "| nothing ending 3/6/9 is missed:", len(prog) == sum(1 for n in range(1, prog[-1] + 1) if n % 10 in (3, 6, 9)))
print("same under the no-zero-digit reading:", all(nozero(3 * k) % 10 in (3, 6, 9) for k in range(1, 200000)))

print("\nlaps: label, what it leaves by 3 as an ordinary number, its true count")
for i in range(0, 21, 3):
    t = prog[i:i + 3]; print("  ", t, [x % 3 for x in t], [true(x) for x in t])
both = [p for p in prog[:60] if p % 3 == 0]
print("terms that are also ordinary multiples of 3:", both[:15])
print("skipped tens before 33:", [n for n in range(1, 33) if n % 10 == 0], "-> 33 is count number", true(33))

print("\nfold values of the /3 radiating family (x+1), written without tens:")
print("  ", [(x, x + 1, label(x + 1)) for x in range(5, 33, 3)])

print("\nreverse register on the progression up to 33:")
p = prog[:10]; r = p[::-1]
print("  forwards ", p); print("  backwards", r)
print("  ordinary adding:", [a + b for a, b in zip(p, r)])
print("  no-ten adding:  ", [add(a, b) for a, b in zip(p, r)])
for top in (9, 19, 29, 33, 39, 63):
    n = prog.index(top) + 1; p = prog[:n]; r = p[::-1]
    print(f"  up to {top}: ordinary {sorted(set(a + b for a, b in zip(p, r)))}  no-ten {sorted(set(add(a, b) for a, b in zip(p, r)))}")

print("\nyour 10-wide row (page 1):")
A = [1, 4, 7, 11, 6, 9, 5, 8, 4, 1]
print("  ", A, "true", [true(a) for a in A]); print("  ", A[::-1])
print("   no-ten sums", [add(a, b) for a, b in zip(A, A[::-1])])
print("the closed 10-note walk instead:")
m = 10; T = [(3 * k) % m + 1 for k in range(m + 1)]; Lb = [label(t) for t in T]
print("  ", Lb); print("   no-ten sums", [add(a, b) for a, b in zip(Lb, Lb[::-1])])

print("\nrays out of 33 (true 30), steps 1, 2, 3 and back:")
for s in (1, 2, 3, -1, -3):
    print(f"   step {s:+d}:", [label(30 + s * k) for k in range(0, 11) if 30 + s * k > 0])

# ---------- 4. against the exact bit lengths of powers of ten ----------
print("\n== near miss ==")
def exact(n): return (10 ** n).bit_length() - 1          # floor(n * log2(10)), with no rounding error
def third(n): v = 3 * n; return v + (v - 1) // 9
N = 3000
d = [third(n) - exact(n) for n in range(1, N + 1)]
print("first miss at term", next(n for n in range(1, N + 1) if d[n - 1]), "| agree in the first 30/100/1000:", [sum(1 for x in d[:k] if x == 0) for k in (30, 100, 1000)])
print("last term that agrees:", max(n for n in range(1, N + 1) if d[n - 1] == 0), "| ahead by", d[99], d[999], d[2999], "at terms 100, 1000, 3000")
for p, q in ((10, 3), (93, 28), (485, 146)):
    print(f"plain 'climb {p} every {q} terms': first miss at term", next(n for n in range(1, 200000) if (n * p) // q != exact(n)))
