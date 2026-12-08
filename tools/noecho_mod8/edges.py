exec(open("gf.py").read().split('if __name__')[0])
def orbits(P, k):
    reps = []; seen = set()
    for a in range(1, P):
        if a not in seen:
            reps.append(a); x = a
            for _ in range(k): seen.add(x); x = x * 2 % P
    return reps
ok = True
# (a) k even: per-orbit T = (k/2 + d) mod 2 for d = 0, d = 1..L-1 including d = k (same class), q = 2 and 3
for P in (5, 13, 11, 17, 43, 19, 41):
    k = order(P); K = GF(k); z0 = K.root(P); m = k // 2
    for q in (1, 2, 3):
        L = k * q; h = L // 2
        for a in orbits(P, k):
            z = K.pow(z0, a)
            for d in range(0, L):
                forced = {0} if d == 0 else {0, d}
                T = K.tr(F_val(K, z, L, h, forced))
                if T != (m + d) % 2: ok = False; print("FAIL even", P, q, a, d, T)
print("(a) k even, per-group value = (k/2 + d) mod 2, every d incl. d=0 and same-class d, q=1,2,3:", ok)
# (b) k odd: group of zeta and of zeta^-1 give the same value
ok = True
for P in (7, 31, 73, 23):
    k = order(P); K = GF(k); z0 = K.root(P)
    for q in (2, 4):
        L = k * q; h = L // 2
        if L > 100: continue
        reps = orbits(P, k)
        def orbit_of(a):
            x = a
            for _ in range(k):
                if x in reps: return x
                x = x * 2 % P
        for a in reps:
            b = orbit_of(P - a)
            for d in range(0, L):
                forced = {0} if d == 0 else {0, d}
                Ta = K.tr(F_val(K, K.pow(z0, a), L, h, forced)); Tb = K.tr(F_val(K, K.pow(z0, b), L, h, forced))
                if Ta != Tb: ok = False; print("FAIL odd", P, q, a, b, d)
print("(b) k odd, mirror groups always equal (so they cancel):", ok)
# (c) brute force XOR of whole families at the FIRST lengths and the second
ok = True
for P in (3, 5, 7, 11, 13, 17, 19, 23, 31):
    k = order(P)
    for L in sorted(set([k if k % 2 == 0 else 2 * k, 2 * k if k % 2 == 0 else 4 * k])):
        if L > 22: continue
        h = L // 2; x = 0
        for n in range(1 << (L - 1), 1 << L):
            if bin(n).count("1") == h and n % P: x ^= n
        want = 0 if P % 8 in (1, 7) else ((2 ** L - 1) // 3 if P % 8 == 5 else 2 * (2 ** L - 1) // 3)
        if x != want: ok = False; print("FAIL brute", P, L, bin(x), bin(want))
print("(c) brute-force XOR of whole families (first lengths too) matches the law:", ok)
