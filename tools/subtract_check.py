"""Checks behind Overlap and Subtract (subtract/).

Digit shares at each place, counted from the end, of a*m^k + c over one whole cycle.
Confirms: the multiplier a does not matter; for 2^k + c the lean reaches exactly as many
places as |c| has binary digits (every odd |c| < 128); and the gaps for bare powers of
other multipliers. The page itself works its tables out in the browser.
    python subtract_check.py
"""
import numpy as np
def cyc(a,m,J):
    M=10**J; x=a*pow(m,60,M)%M; s=x; out=[]
    while True:
        out.append(x); x=x*m%M
        if x==s: break
    return np.array(out,dtype=np.int64)
def table(r,c,J):
    v=(r+c)%(10**J)
    return [np.bincount(v//10**j%10,minlength=10)*100/len(v) for j in range(J)]
def gaps(t): return [round(float(r.max()-r.min()),4) for r in t]
def depth(g): return max([i+1 for i,v in enumerate(g) if v>1e-9],default=0)
J=8; R=cyc(1,2,J)
print("1) doubling families a*2^k+c: does a matter?", all(all((x==y).all() for x,y in zip(table(cyc(a,2,5),c,5),table(cyc(1,2,5),c,5))) for a in (3,7,9,11,13,21) for c in (1,3,7,13,-5)))
print("2) 2^k + c: gap per place (points)")
for c in list(range(-9,0,2))+list(range(1,34,2))+[63,65,127,129]:
    g=gaps(table(R,c,J)); print('  c=%4d bits=%d depth=%d'%(c,abs(c).bit_length(),depth(g)),g)
tot=eq=0; less=[]
for c in range(-127,128,2):
    d=depth(gaps(table(R,c,J))); b=abs(c).bit_length(); tot+=1; eq+=(d==b)
    if d>b: print('BROKEN',c,d,b)
    if d<b: less.append((c,d,b))
print('  odd |c|<128: depth==bits in',eq,'of',tot,'; shallower:',less[:40])
print("3) second place for c=-9..19: shares of digits 0 and 1")
for c in range(-9,21,2):
    t=table(R,c,3); print('  c=%3d last digits %s | 2nd place even %.0f odd %.0f | 3rd even %.1f odd %.1f'%(c,[d for d in range(10) if t[0][d]>0],t[1][0],t[1][1],t[2][0],t[2][1]))
print("4) other multipliers, c=0 (the bare powers): gaps per place and cycle length")
for m in (2,4,8,16,64,3,7,9,5,6,11,12):
    r=cyc(1,m,6); print('  m=%2d cycle %6d gaps'%(m,len(r)),gaps(table(r,0,6)))
