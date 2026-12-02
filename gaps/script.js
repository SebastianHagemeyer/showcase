(function(){
"use strict";
const D=window.GAPS,$=s=>document.querySelector(s),fmt=n=>n.toLocaleString("en-US");
const el=(t,c,x,p)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(p)p.appendChild(e);return e;};
function row(cells){const tr=document.createElement("tr");cells.forEach((c,i)=>{const e=document.createElement(i===0?"th":"td");if(c instanceof Node)e.appendChild(c);else e.textContent=c;tr.appendChild(e);});return tr;}
const pct=(x,d)=>(x*100).toFixed(d==null?1:d)+"%";
const isPrime=n=>{if(n<2)return false;if(n%2===0)return n===2;for(let d=3;d*d<=n;d+=2)if(n%d===0)return false;return true;};
// first gaps
{
  const box=$("#firstRows");D.first.forEach(r=>box.appendChild(row([fmt(r.p),fmt(r.q),String(r.gap),r.b2,r.b5])));
  $("#firstSay").textContent="Up to "+fmt(D.top)+" there are "+fmt(D.primes)+" primes and so "+fmt(D.gaps)+" gaps. The average gap is "+D.mean_gap.toFixed(1)+" and the biggest is "+D.max_gap+", after the prime "+fmt(D.max_gap_after)+". The first few:";
}
// tool
const inp=$("#gN");
function show(){
  let n=Math.floor(Number(inp.value));const out=$("#gOut");
  if(!(n>=2)||n>1e9){out.textContent="Pick a number from 2 to 1,000,000,000.";return;}
  let p=n;while(!isPrime(p))p++;let q=p+1;while(!isPrime(q))q++;const g=q-p;
  out.textContent="The first prime at or after "+fmt(n)+" is "+fmt(p)+". The next is "+fmt(q)+". The gap is "+g+", which is "+g.toString(2)+" in base 2 and "+g.toString(5)+" in base 5.";
}
inp.addEventListener("input",show);show();
// base 2
{
  const box=$("#twoRows"),t=D.base2_trailing,names=["exactly one 0","exactly two 0s","exactly three 0s","exactly four 0s","exactly five 0s"];
  names.forEach((nm,i)=>box.appendChild(row([nm,pct(t[i]),pct(Math.pow(0.5,i+1))])));
  const dr=D.drift;
  $("#twoSay").textContent="If the bits before that last zero were a coin toss, half the gaps would end in exactly one 0, a quarter in two, and so on. In fact "+pct(D.mod4.two)+" end in exactly one. Two things cause it: the commonest gaps, 2 and 6 and 10, are all of that kind, and neighbouring primes are a little reluctant to leave the same remainder when divided by 4. The lean shrinks as the primes grow: "+pct(dr[0].two_mod4)+" for primes under "+fmt(dr[0].to)+", "+pct(dr[2].two_mod4)+" between one and ten million.";
}
// base 5
{
  const box=$("#fiveRows"),s=D.base5_last;
  s.forEach((v,r)=>box.appendChild(row([String(r),pct(v),D.base5_smallest[r].join(", ")])));
  $("#fiveSay").textContent="A gap that ends in 0 in base 5 is a multiple of 5, and since gaps are even that means 10, 20, 30 and so on. Only "+pct(s[0])+" of gaps do. The reason is size, not dislike: the average gap is only "+D.mean_gap.toFixed(0)+", and the small gaps 2, 4, 6 and 8 all end in something else. Ending in 2 is the commonest because that group has the gaps 2 and 12 in it, and ending in 1 comes next because it has 6.";
  const dr=D.drift;
  $("#fiveDrift").textContent="As primes get bigger and gaps get longer, multiples of 5 gain ground: "+pct(dr[0].mult5)+" of gaps for primes under "+fmt(dr[0].to)+", "+pct(dr[1].mult5)+" up to a million, "+pct(dr[2].mult5)+" from one to ten million. Carried on for ever the share is expected to reach 25%, which is more than a fair fifth, because of the boost described below.";
}
// marks
{
  const box=$("#markRows"),top=Math.max(...D.common.map(c=>c.count));
  D.common.forEach(c=>{
    const bar=el("span","gbar"+(c.gap%3===0?" b3":c.gap%5===0?" b5":""));bar.style.width=(c.count/top*100).toFixed(1)+"%";
    const td=document.createElement("div");td.appendChild(bar);
    const tr=row([String(c.gap),c.b2,c.b5,fmt(c.count),td,c.boost===1?"none":"× "+c.boost.toFixed(2),fmt(Math.round(c.evened))]);tr.children[4].className="bar";box.appendChild(tr);
  });
  const m=p=>D.marks.find(x=>x.p===p);
  $("#markSay").textContent="The ten commonest gaps are "+D.top10.join(", ")+". The gap 6 beats the gap 2, and 12 beats 4, because of the 3. "+pct(m(3).share)+" of all gaps are multiples of 3, where a fair share would be a third. For 5 it is "+pct(m(5).share)+", for 7 "+pct(m(7).share)+", for 11 "+pct(m(11).share)+". The bigger the prime, the fainter its mark and the bigger a gap has to be to carry it.";
  $("#digSay").textContent="Ordinary digits are base 10, which is 2 × 5, so those two primes are the ones you can read straight off the page. Past 5 a prime ends only in 1, 3, 7 or 9. And two neighbouring primes end in the same digit only "+pct(D.repeat_last_digit)+" of the time, not a quarter, because that takes a gap that is a multiple of 10.";
}
})();
