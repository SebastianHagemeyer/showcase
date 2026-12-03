"""Length by length out to 28 bits (oneend/).

The plain 369 by 9, every prime of each length from 20 to 28 bits taken separately, under the usual
alignment and with the 1 at the end. For each length: the lean against odd numbers weighted by
1/ln(n), what is left over once the shares of "odd numbers with the multiples of 7 removed" are
taken away, and what chance alone leaves (30 sets of stand-ins drawn from those numbers).

  python oneend_long.py     (writes ../oneend/long.js, window.ONELONG; about ten minutes, a few GB of memory)
"""
import time, json, os
import numpy as np
TOP=28; N=1<<TOP
t0=time.time()
sieve=np.ones(N,bool); sieve[:2]=False; sieve[4::2]=False
for i in range(3,int(N**.5)+1,2):
    if sieve[i]: sieve[i*i::2*i]=False
print('sieve done %.0fs'%(time.time()-t0),flush=True)
def thirds(V,sel,w=None):
    c=np.bincount(V[sel]%9,weights=w,minlength=9)[[0,3,6]]; return c/c.sum()
rng=np.random.default_rng(7); out=[]
for L in range(20,TOP+1):
    t1=time.time(); lo,hi=1<<(L-1),1<<L
    n=np.arange(lo,hi,dtype=np.int64); s=(n>>1)+((n&1)<<(L-1))
    Vu=np.zeros(hi-lo,np.int32); Va=np.zeros(hi-lo,np.int32)
    for k in range(L):
        Vu+=(3*(k+1))*((n>>k)&1).astype(np.int32); Va+=(3*(k+1))*((s>>k)&1).astype(np.int32)
    del s
    P=np.nonzero(sieve[lo:hi])[0]; od=np.arange(1,hi-lo,2); wt=1/np.log((od+lo).astype(np.float64)); k7=(od+lo)%7!=0
    del n
    rec={'bits':L,'primes':int(len(P))}
    for name,V in (('usual',Vu),('end',Va)):
        a=thirds(V,P); base=thirds(V,od,wt); pred=thirds(V,od[k7],wt[k7])
        rec[name]={'lean':round(float(np.max(np.abs(a-base))*100),4),'left':round(float(np.max(np.abs(a-pred))*100),4)}
    pool=od[k7]; pw=wt[k7]/wt[k7].sum(); want=thirds(Va,pool,wt[k7]); res=[]
    for _ in range(30):
        res.append(float(np.max(np.abs(thirds(Va,rng.choice(pool,size=len(P),p=pw))-want))*100))
    rec['chance']=round(float(np.mean(res)),4); rec['chance_max']=round(float(np.max(res)),4)
    out.append(rec); print(json.dumps(rec),'%.0fs'%(time.time()-t1),flush=True)
    del Vu,Va,P,od,wt,k7,pool,pw
dst=os.path.join(os.path.dirname(__file__),'..','oneend','long.js')
open(dst,'w',encoding='utf8').write('window.ONELONG='+json.dumps(out,separators=(',',':'))+';\n')
print('done %.0fs'%(time.time()-t0),flush=True)
