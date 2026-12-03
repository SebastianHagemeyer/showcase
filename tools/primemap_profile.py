"""The primes inside each ending, against look-alikes inside the same ending (primemap/).

Every odd number below 2^22, read in 3 6 9 13 with the 1 at the end. A look-alike is a number with no
factor up to 13 that is not prime: it passes the same small tests a prime does. For each ending this
compares the primes that end there with the look-alikes that end there: how many, their number of 1s,
their reading, what they leave on division by 3, 4, 8, 5 and 7, how often the next one of the same
kind ends there too, the longest run, and twins. Gaps are matched on bit length; luck is two standard
errors. Nothing is written to the site: the page counts its own map live, and quotes this run in words.

  python primemap_profile.py
"""
import numpy as np, math
K=22; TOP=1<<K
sv=np.ones(TOP+4,dtype=bool); sv[:2]=False
for i in range(2,int(TOP**.5)+2):
    if sv[i]: sv[i*i::i]=False
n=np.arange(1,TOP,2,dtype=np.int64); pr=sv[n]; N=len(n)
bl=np.zeros(N,dtype=np.int64); pc=np.zeros(N,dtype=np.int64); v=n.copy()
while v.any(): bl+=(v>0); pc+=v&1; v>>=1
cop=np.ones(N,dtype=bool)
for p in (3,5,7,11,13): cop&=(n%p!=0)
look=cop&~pr; big=bl>=14; prb=pr&big&cop; lkb=look&big
place=lambda k:3*(k+1)+(k==3)
pl=np.array([place(k) for k in range(K+2)],dtype=np.int64); R=np.zeros(N,dtype=np.int64)
for j in range(1,K): R+=pl[j-1]*((n>>j)&1)
R+=pl[bl-1]
def step(x):
    L=x.bit_length(); s=(x>>1)+((x&1)<<(L-1)); return sum(place(k) for k in range(L) if s>>k&1)
home={}
def end(x):
    path=[]
    while x not in home and x not in path: path.append(x); x=step(x)
    if x in home: e=home[x]
    else:
        loop=path[path.index(x):]; e=min(loop)
        for y in loop: home[y]=e
    for y in path: home.setdefault(y,e)
    return e
ur,inv=np.unique(R,return_inverse=True); E=np.array([end(int(x)) for x in ur])[inv]
twin=pr&(np.roll(pr,1)|np.roll(pr,-1))
print("odd numbers below",TOP,"| primes used",int(prb.sum()),"| look-alikes (no factor up to 13, not prime)",int(lkb.sum()))
def strat(mask_a,mask_b,val):
    """mean of val over a minus over b, matched on bit length, with luck"""
    num=0;var=0;w=0
    for L in range(14,K+1):
        a=mask_a&(bl==L); b=mask_b&(bl==L); na,nb=int(a.sum()),int(b.sum())
        if na<30 or nb<30: continue
        num+=na*(val[a].mean()-val[b].mean()); var+=na*na*(val[a].var()/na+val[b].var()/nb); w+=na
    return num/w, 2*math.sqrt(var)/w
def nextalso(kind,on):
    idx=np.nonzero(kind)[0]; o=on[idx]; return o.mean(), (o[:-1]&o[1:]).sum()/o[:-1].sum(), len(idx)
def longest(o):
    best=cur=0
    for x in o:
        cur=cur+1 if x else 0; best=max(best,cur)
    return best
for e in (28,22,33,55,61):
    on=E==e
    d,l=strat(prb,lkb,on.astype(float))
    print(f"\n=== ends at {e}: {on[big].mean()*100:.1f}% of numbers | primes {on[prb].mean()*100:.2f}% vs look-alikes {on[lkb].mean()*100:.2f}% | matched gap {d*100:+.2f} points, luck {l*100:.2f}")
    d,l=strat(prb&on,lkb&on,pc.astype(float)); print(f"   number of 1s: primes here {pc[prb&on].mean():.3f}, look-alikes here {pc[lkb&on].mean():.3f}, all primes {pc[prb].mean():.3f} | matched gap {d:+.3f}, luck {l:.3f}")
    d,l=strat(prb&on,lkb&on,R.astype(float)); print(f"   reading: primes here {R[prb&on].mean():.2f}, look-alikes here {R[lkb&on].mean():.2f} | matched gap {d:+.3f}, luck {l:.3f}")
    for m in (3,4,8,5,7):
        rs=[r for r in range(m) if math.gcd(r,m)==1 or m in (4,8)]
        a=[(n[prb&on]%m==r).mean()*100 for r in range(m)]; b=[(n[lkb&on]%m==r).mean()*100 for r in range(m)]; c=[(n[prb]%m==r).mean()*100 for r in range(m)]
        keep=[r for r in range(m) if c[r]>0.5]
        print(f"   leaves by {m}: "+", ".join(f"{r}: {a[r]:.1f} / {b[r]:.1f} / {c[r]:.1f}" for r in keep)+"   (primes here / look-alikes here / all primes)")
    p,q,cnt=nextalso(prb,on); p2,q2,_=nextalso(lkb,on)
    sep=math.sqrt(p*(1-p)/(cnt*p))*100
    print(f"   the next one also ends here: primes {q*100:.2f}% (their rate {p*100:.2f}%, luck {2*sep:.2f}) | look-alikes {q2*100:.2f}% (their rate {p2*100:.2f}%)")
    o=on[np.nonzero(prb)[0]]; o2=on[np.nonzero(lkb)[0]]
    print(f"   longest run in a row: primes {longest(o)}, look-alikes {longest(o2)} | twins among primes here {twin[prb&on].mean()*100:.2f}% vs all primes {twin[prb].mean()*100:.2f}%")
