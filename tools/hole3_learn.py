"""Rabbit hole 3: can a learning machine find a prime rule in the digits of bases 2 to 16?

Every odd number is described only by things you can read off its digits in each base from
2 to 16: the last digit, the second-last digit, the digit sum, the digit sum's remainder by
one less than the base, the alternating digit sum's remainder by one more than the base, and
how many 1s it has. A gradient-boosting model is trained on numbers between 1 and 2 million
and then tested on numbers between 5 and 6 million, which it has never seen.

It is compared with the plain sieve: "not prime if it divides by 2, 3, 5, 7, 11, 13 or 17,
otherwise the usual odds". If digits hide any rule beyond divisibility, the model should beat
the sieve. The score is the AUC: 0.5 is guessing, 1 is perfect.

  python hole3_learn.py > hole3_learn.json
"""
import json, sys
import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import roc_auc_score, log_loss

rng = np.random.default_rng(7)
TOP = 6_000_000
sv = np.ones(TOP + 1, dtype=bool); sv[:2] = False
for i in range(2, int(TOP ** .5) + 1):
    if sv[i]: sv[i * i::i] = False


def digit_features(n):
    cols, names = [], []
    for b in range(2, 17):
        m = n.copy(); dsum = np.zeros_like(n); alt = np.zeros_like(n); ones = np.zeros_like(n); sign = 1; pos = 0; second = np.zeros_like(n)
        while m.max() > 0:
            d = m % b
            if pos == 1: second = d.copy()
            dsum += d; alt += sign * d; ones += (d == 1); sign = -sign; m //= b; pos += 1
        cols += [n % b, second, dsum, dsum % (b - 1) if b > 2 else dsum % 2, alt % (b + 1), ones]
        names += ["b%d %s" % (b, t) for t in ("last digit", "second-last digit", "digit sum", "digit sum mod (b-1)", "alternating sum mod (b+1)", "count of 1s")]
    return np.column_stack(cols).astype(np.int32), names


def sieve_features(n, primes):
    return np.column_stack([n % q for q in primes]).astype(np.int32)


def sample(lo, hi, size):
    n = rng.integers(lo // 2, hi // 2, size=size) * 2 + 1
    return n, sv[n].astype(int)


def fit_score(Xtr, ytr, Xte, yte):
    m = HistGradientBoostingClassifier(max_iter=300, learning_rate=0.1, max_leaf_nodes=63, random_state=0).fit(Xtr, ytr)
    p = m.predict_proba(Xte)[:, 1]
    return round(float(roc_auc_score(yte, p)), 4), round(float(log_loss(yte, p)), 4)


if __name__ == "__main__":
    ntr, ytr = sample(1_000_000, 2_000_000, 300_000)
    nte, yte = sample(5_000_000, 6_000_000, 150_000)
    out = {"train": [1_000_000, 2_000_000, len(ntr)], "test": [5_000_000, 6_000_000, len(nte)], "prime_share_test": round(float(yte.mean()), 4), "rows": []}
    Dtr, names = digit_features(ntr); Dte, _ = digit_features(nte)
    auc, ll = fit_score(Dtr, ytr, Dte, yte)
    out["rows"].append(dict(name="Learning machine on the digits of bases 2 to 16", features=Dtr.shape[1], auc=auc, logloss=ll))
    print("digits model", Dtr.shape, auc, ll, file=sys.stderr, flush=True)
    for top, label in ((17, "Plain sieve: divides by a prime up to 17, or not"), (100, "Plain sieve up to 97"), (1000, "Plain sieve up to 997")):
        primes = [q for q in range(3, top + 1) if sv[q]]
        coprime = np.all(sieve_features(nte, primes) != 0, axis=1)
        ctr = np.all(sieve_features(ntr, primes) != 0, axis=1)
        rate = ytr[ctr].mean()                        # chance of prime among the survivors, learned on the training range
        p = np.where(coprime, rate, 1e-6)
        out["rows"].append(dict(name=label, features=len(primes), auc=round(float(roc_auc_score(yte, p)), 4), logloss=round(float(log_loss(yte, p)), 4)))
        print(label, out["rows"][-1], file=sys.stderr, flush=True)
    # digits plus the remainders by primes up to 97: does the model use them? (it should climb to the sieve-97 score)
    primes = [q for q in range(3, 100) if sv[q]]
    auc, ll = fit_score(np.hstack([Dtr, sieve_features(ntr, primes)]), ytr, np.hstack([Dte, sieve_features(nte, primes)]), yte)
    out["rows"].append(dict(name="Learning machine on the digits plus remainders by primes up to 97", features=Dtr.shape[1] + len(primes), auc=auc, logloss=ll))
    print("digits + sieve97", auc, ll, file=sys.stderr, flush=True)
    # digits only, but with the sieve-17 survivors alone: is there anything left to learn among them?
    keep_tr = np.all(sieve_features(ntr, [3, 5, 7, 11, 13, 17]) != 0, axis=1); keep_te = np.all(sieve_features(nte, [3, 5, 7, 11, 13, 17]) != 0, axis=1)
    auc, ll = fit_score(Dtr[keep_tr], ytr[keep_tr], Dte[keep_te], yte[keep_te])
    out["rows"].append(dict(name="Among numbers the sieve to 17 can't rule out: learning machine on the digits", features=Dtr.shape[1], auc=auc, logloss=ll,
                            share_prime=round(float(yte[keep_te].mean()), 4)))
    print("survivors only", auc, ll, file=sys.stderr, flush=True)
    json.dump(out, sys.stdout)
