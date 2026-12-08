# Check T_o(d) = Tr( (zH(z) + s(zH(z))) / (z + s(z)) ),  s = Frobenius^d, H(x) = sum_{j<k/2} m_j x^(k/2-j)
import sys
exec(open("gf.py").read().split('if __name__')[0])
def polymul(K, a, b):
    out = [0] * (len(a) + len(b) - 1)
    for i, x in enumerate(a):
        if x:
            for j, y in enumerate(b): out[i + j] ^= K.mul(x, y)
    return out
def inv(K, a): return K.pow(a, (1 << K.k) - 2)
for P in [int(a) for a in sys.argv[1:]]:
    k = order(P); assert k % 2 == 0
    K = GF(k); z0 = K.root(P)
    reps = []; seen = set()
    for a in range(1, P):
        if a not in seen:
            reps.append(a); x = a
            for _ in range(k): seen.add(x); x = x * 2 % P
    out = []
    for a in reps:
        z = K.pow(z0, a)
        M = [1]; x = z
        for _ in range(k): M = polymul(K, M, [1, x]); x = K.mul(x, x)
        def H(x):
            s = 0
            for j in range(k // 2):
                if M[j]: s ^= K.pow(x, k // 2 - j)
            return s
        w = H(z)
        assert K.pow(w, 1 << (k // 2)) == w ^ 1     # w + tau(w) = 1
        row = []
        for d in range(1, k):
            sz = K.pow(z, 1 << d); beta = K.mul(z, w); sb = K.pow(beta, 1 << d)
            T = K.tr(K.mul(beta ^ sb, inv(K, z ^ sz)))
            # compare with direct per-orbit value at L = 2k
            L = 2 * k; h = L // 2
            globals()['P'] = P
            Tdir = K.tr(F_val(K, z, L, h, {0, d}))
            assert T == Tdir, (P, a, d, T, Tdir)
            row.append(T)
        out.append("".join(map(str, row)))
    print("p=%d (%d mod 8) k=%d: formula == direct for every orbit; T(d=1..k-1) = %s" % (P, P % 8, k, " ".join(out)))
