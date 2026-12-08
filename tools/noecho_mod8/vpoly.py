# T_o(d) = Sum_{zeta in orbit} zeta^(1+D) [y^(h-2)] M^q / ((1+y zeta)(1+y zeta^D)),  D = 2^d.
# Partial fractions => T_o(d) = [y^(h-2)] M^(q-1) V(y),  V = Sum_eta c_eta * eta * M/(1+y eta).
# Here: compute V's coefficients (they are in GF(2)) for several p, d, and test the identity.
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
    global_P = P
    k = order(P); K = GF(k); z = K.root(P)
    orb = []; x = z
    for _ in range(k): orb.append(x); x = K.mul(x, x)
    M = [1]
    for e in orb: M = polymul(K, M, [1, e])
    assert all(c in (0, 1) for c in M)
    print("p=%d k=%d  M = %s" % (P, k, "".join(map(str, M))))
    for d in range(1, min(k, 7)):
        Dp = pow(2, d)
        def g(u, v): return K.mul(K.mul(u, v), inv(K, u ^ v))
        V = [0] * k
        for i, eta in enumerate(orb):
            eD = K.pow(eta, Dp); eDinv = orb[(i - d) % k]   # eta^(2^-d)
            c = g(eta, eD) ^ g(eDinv, eta)
            E = [1]
            for e2 in orb:
                if e2 != eta: E = polymul(K, E, [1, e2])
            for j, cc in enumerate(E): V[j] ^= K.mul(K.mul(c, eta), cc)
        assert all(v in (0, 1) for v in V), V
        print("   d=%d  V = %s" % (d, "".join(map(str, V))))
