# generic GF(2^k) arithmetic + per-orbit trace contributions for the whole-family stack
import sys
CONWAY_SEARCH = {}
def poly_irreducible(f, k):
    # Ben-Or: f irreducible iff gcd(x^(2^i) - x mod f, f) = 1 for i = 1..k//2
    def pmod(a, b):
        db = b.bit_length() - 1
        while a and a.bit_length() - 1 >= db:
            a ^= b << (a.bit_length() - 1 - db)
        return a
    def mulmod(a, b):
        r = 0
        while b:
            if b & 1: r ^= a
            b >>= 1; a <<= 1
            if (a >> k) & 1: a ^= f
        return r
    def gcd(a, b):
        while b: a, b = b, pmod(a, b)
        return a
    x = 2
    for i in range(1, k // 2 + 1):
        x = mulmod(x, x)
        if gcd(f, x ^ 2).bit_length() > 1: return False
    return True
class GF:
    def __init__(self, k):
        self.k = k
        f = (1 << k) | 1
        while True:
            f += 2
            if poly_irreducible(f, k): break
        self.f = f
    def mul(self, a, b):
        r = 0; k = self.k; f = self.f
        while b:
            if b & 1: r ^= a
            b >>= 1; a <<= 1
            if (a >> k) & 1: a ^= f
        return r
    def pow(self, a, e):
        r = 1
        while e:
            if e & 1: r = self.mul(r, a)
            a = self.mul(a, a); e >>= 1
        return r
    def tr(self, a):
        s, x = 0, a
        for _ in range(self.k): s ^= x; x = self.mul(x, x)
        assert s in (0, 1); return s
    def root(self, p):  # element of order p
        N = (1 << self.k) - 1
        for g in range(2, 1 << self.k):
            z = self.pow(g, N // p)
            if z != 1: return z
def order(p):
    k, x = 1, 2 % p
    while x != 1: x = x * 2 % p; k += 1
    return k
def F_val(K, z, L, h, forced):
    """zeta^{sum 2^i over forced} * [y^{h-|forced|}] prod_{i not forced} (1 + y zeta^{2^i})"""
    t = h - len(forced)
    coef = [1] + [0] * t
    zp = z
    for i in range(L):
        if i not in forced:
            for m in range(t, 0, -1):
                coef[m] ^= K.mul(coef[m - 1], zp)
        zp = K.mul(zp, zp)
    e = sum(pow(2, i, P) for i in forced) % P
    return K.mul(K.pow(z, e), coef[t])
if __name__ == "__main__":
    for P in [int(a) for a in sys.argv[1:]]:
        k = order(P); K = GF(k); z = K.root(P)
        step = k if k % 2 == 0 else 2 * k
        # orbit representatives: cosets of <2>
        seen = set(); reps = []
        for a in range(1, P):
            if a not in seen:
                reps.append(a); x = a
                for _ in range(k): seen.add(x); x = x * 2 % P
        for L in (2 * step, 3 * step):
            h = L // 2
            rows = []
            for d in range(1, min(L, 2 * k + 2)):
                vals = [K.tr(F_val(K, K.pow(z, a), L, h, {0, d})) for a in reps]
                rows.append("".join(map(str, vals)))
            print("p=%d k=%d orbits=%d L=%d  per-orbit traces for d=1..: %s" % (P, k, len(reps), L, " ".join(rows)))
