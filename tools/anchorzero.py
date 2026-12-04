"""The Zeros of the Anchor: the strings that make 0 in -7 -5 -1 d 1 3 9, zeros kept, each further set of six places
ten times the size. Splits them into block-built zeros (every set makes 0) and carry zeros (sets cancel each other),
and writes anchorzero/data.js. Run: python tools/anchorzero.py"""
import json, math, os, random
from collections import Counter, defaultdict
from itertools import product
import sympy
L3 = [-7, -5, -1]; R3 = [1, 3, 9]
PAT = defaultdict(list)                       # what one set of six makes -> the switch patterns that make it
for bits in product([0, 1], repeat=6): PAT[sum(b * p for b, p in zip(bits, L3 + R3))].append(bits)

def zeros(k, base=10):
    """every 6k-place string that makes 0: (number, what each set makes, inner set first)"""
    h = 3 * k; out = []
    def rec(j, t, num, digs):
        if j == k:
            if t == 0: out.append((num, tuple(digs)))
            return
        for d, pats in PAT.items():
            if (t - d) % base == 0:
                for b in pats:
                    n = num
                    for c in range(3):
                        if b[c]: n |= 1 << (h + 3 * j + 2 - c)
                        if b[3 + c]: n |= 1 << (h - 1 - 3 * j - c)
                    rec(j + 1, (t - d) // base, n, digs + [d])
    rec(0, 0, 0, []); return out

def count(k, base):                           # the same count from the carry recursion alone
    w = Counter({0: 1})
    for _ in range(k):
        nw = Counter()
        for t, c in w.items():
            for d, p in PAT.items():
                if (t - d) % base == 0: nw[(t - d) // base] += c * len(p)
        w = nw
    return w[0]

rows = []
for k in range(1, 7):
    Z = zeros(k); w = 6 * k; carry = [n for n, ds in Z if any(ds)]; block = [n for n, ds in Z if not any(ds)]
    assert len(Z) == (3 * 6 ** k + 2) // 5 == count(k, 10) and len(block) == 4 ** k
    assert all(format(n, "0%db" % w) == format(n, "0%db" % w)[::-1] and n % 3 == 0 for n in block)
    assert not any(format(n, "0%db" % w) == format(n, "0%db" % w)[::-1] for n in carry)
    free = [n for n in carry if n % 2 and n % 3]
    rows.append({"places": w, "total": len(Z), "block": len(block), "carry": len(carry), "carry3": sum(n % 3 == 0 for n in carry),
                 "free": len(free), "primes": sum(1 for n in free if sympy.isprime(n)), "bySize": round(sum(3 / math.log(n) for n in free), 1)})
    print(rows[-1])
carry12 = [{"n": n, "inner": ds[0], "outer": ds[1]} for n, ds in sorted(zeros(2)) if any(ds)]
inside = sorted(set(d for _, ds in zeros(4) for d in ds))
bases = [{"base": b, "counts": [count(k, b) for k in range(1, 6)], "growth": round(count(8, b) / count(7, b), 2)} for b in range(2, 16)]
blocks = []
for i in range(4):
    a = 2 ** (6 * i + 1) + 1; o = 2 ** (6 * i + 4) + 1
    f = lambda v: [{"p": int(p), "echo": int(sympy.n_order(2, p))} for p in sympy.factorint(v)]
    blocks.append({"set": i + 1, "innerPow": 6 * i + 1, "inner": a, "innerF": f(a), "outerPow": 6 * i + 4, "outer": o, "outerF": f(o)})
# first bits: the law against Fibonacci numbers and powers of 3
fib = []; a, b = 1, 2
while len(fib) < 6000: fib.append(a); a, b = b, a + b
fib = fib[20:]; p3 = [3 ** k for k in range(20, 6000)]
lead = lambda n, m: n >> (n.bit_length() - m)
ben = []
for m, pats in ((2, (2, 3)), (3, (4, 5, 6, 7))):
    cf = Counter(lead(n, m) for n in fib); c3 = Counter(lead(n, m) for n in p3)
    for p in pats: ben.append({"bits": format(p, "b"), "law": round(100 * math.log2((p + 1) / p), 2), "fib": round(100 * cf[p] / len(fib), 2), "pow3": round(100 * c3[p] / len(p3), 2)})
# every zero at 12, 18 and 24 places, for the pictures: [number, what each set makes (inner set first)]
lists = {str(6 * k): [[n] + list(ds) for n, ds in sorted(zeros(k))] for k in (2, 3, 4)}
D = {"rows": rows, "carry12": carry12, "inside": inside, "bases": bases, "blocks": blocks, "benford": ben, "sample": len(fib), "lists": lists}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "anchorzero", "data.js")
with open(out, "w", encoding="utf-8", newline="\n") as fh: fh.write("window.ANCHORZERO=" + json.dumps(D, separators=(",", ":")) + ";\n")
print("carry zeros at 12 places:", carry12); print("a set inside a zero only ever makes:", inside)
for r in bases: print(r)
for r in blocks: print(r)
for r in ben: print(r)

def tilt():
    """Readings above 0, spiral line-up (bits take turns right and left of the anchor from the last bit):
    Fibonacci numbers against numbers drawn straight from the first-bits law. Slow: python tools/anchorzero.py --tilt"""
    def places(n): return [(R3 if k % 2 == 0 else [-1, -5, -7])[(k // 2) % 3] * 10 ** (k // 6) for k in range(n)]
    P = places(4300)
    read = lambda x: sum(P[k] for k in range(x.bit_length()) if x >> k & 1)
    random.seed(11)
    def draw():
        L = random.randint(70, 141); top = int(2 ** (52 + random.random())); return (top << (L - 53)) | random.getrandbits(L - 53)
    S = [draw() for _ in range(300000)]
    print("readings above 0: Fibonacci %.2f%%, drawn from the law %.2f%%" % (100 * sum(read(n) > 0 for n in fib) / len(fib), 100 * sum(read(n) > 0 for n in S) / len(S)))
import sys
if "--tilt" in sys.argv: tilt()
