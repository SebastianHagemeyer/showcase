"""Computer checks for the proof about places 1 2 on repeat, read with the 1 at the end (proofs/ #p10).

The claim: if a number with its 1 moved to the end is a multiple of 3, the number ends at 3, for every
number below 2^58 - 1, and 2^58 - 1 itself is the first exception (it reads as 87, then 8, then 1).

Checked here: every chain ends at 1 or 3; the reading leaves the same as the moved number on division
by 3; the largest reading at each length is the all-1s number; every multiple of 3 up to 84 ends at 3
and 87 is the first that doesn't; the chain of 2^58 - 1; every number below 2^20; and 200,000 random
numbers of up to 58 bits.

  python onetwo_rule.py
"""
import random
P=lambda k:1 if k%2==0 else 2
def T(x):
    s=0;k=0;f=x&1;x>>=1
    while x:
        if x&1: s+=P(k)
        x>>=1;k+=1
    return s+(P(k) if f else 0)
def s_of(n): L=n.bit_length(); return (n>>1)+((n&1)<<(L-1))
def chain(x):
    c=[x]
    while c[-1] not in (1,3): c.append(T(c[-1]))
    return c
# every chain ends at 1 or 3: numbers of 4 bits or more shrink, and 1..7 are followed
assert all(T(n)<n for n in range(8,1<<20)); print("1..7:",{n:chain(n) for n in range(1,8)})
# step 1: T leaves the same as the moved number by 3
assert all(T(n)%3==s_of(n)%3 for n in range(1,300000))
# step 2: the largest reading for each length is the all-1s number
for L in range(1,70):
    top=sum(P(k) for k in range(L)); assert T((1<<L)-1)==top and top==(3*L)//2
print("largest reading at 57 bits",sum(P(k) for k in range(57)),"| at 58 bits",sum(P(k) for k in range(58)))
# step 3: multiples of 3 up to 84
ends={m:chain(m)[-1] for m in range(3,200,3)}
print("multiples of 3 up to 84 all end at 3:",all(ends[m]==3 for m in range(3,85,3)),"| first multiple of 3 that ends at 1:",min(m for m in ends if ends[m]==1))
n=(1<<58)-1
print("2^58 - 1 =",n,"| divides by 3:",n%3==0,"| moving its 1 changes nothing:",s_of(n)==n,"| chain:",chain(n))
# random 58-bit and smaller numbers whose moved number divides by 3
random.seed(1); bad=0; tried=0
while tried<200000:
    L=random.randint(2,58); x=random.getrandbits(L)|(1<<(L-1))
    if x>=n or s_of(x)%3: continue
    tried+=1; bad+=chain(x)[-1]!=3
print("random numbers below 2^58 - 1 whose moved number divides by 3:",tried,"| not ending at 3:",bad)
# the next few exceptions: smallest numbers reading as 87, 93 ...
print("chains of 87, 93, 111:",chain(87),chain(93),chain(111))
# every odd number below 2^20: exhaustive
cnt=0;ok=0
for x in range(1,1<<20):
    if s_of(x)%3==0: cnt+=1; ok+=chain(x)[-1]==3
print("every number below 2^20 whose moved number divides by 3:",cnt,"ending at 3:",ok)

# the same family read two ways, number by number (the table on kaleidoscope/)
def usual(x):
    s=0;k=0
    while x:
        if x&1: s+=P(k)
        x>>=1;k+=1
    return s
def end_usual(x):
    while usual(x)!=x: x=usual(x)
    return x
from collections import Counter
tab=Counter((end_usual(x),chain(x)[-1]) for x in range(1,1<<20,2)); tot=sum(tab.values())
for a in (1,2,3): print("nothing moved ends at",a,"| with the 1 at the end: at 1",round(tab[(a,1)]/tot*100,1),"% , at 3",round(tab[(a,3)]/tot*100,1),"%")
