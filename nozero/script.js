(function(){
"use strict";
const D=window.NOZERO,$=s=>document.querySelector(s),fmt=n=>n.toLocaleString("en-US");
function row(cells){const tr=document.createElement("tr");cells.forEach((c,i)=>{const e=document.createElement(i===0?"th":"td");e.textContent=c;tr.appendChild(e);});return tr;}
const pct=(a,b,d)=>(a/b*100).toFixed(d==null?1:d)+"%";
// zero-free ten: digits 1..10
function bij(n){const d=[];while(n>0){let r=n%10;if(r===0)r=10;d.unshift(r);n=(n-r)/10;}return d;}
const spell=n=>bij(n).map(x=>x===10?"A":String(x)).join("");
const prod=a=>a.reduce((p,x)=>p*x,1);
function chain(n,kind){
  const steps=[];let guard=0;
  while(guard++<60){
    if(kind==="free"){steps.push(spell(n));if(n<=10)break;n=prod(bij(n));}
    else{steps.push(String(n));if(n<=9)break;n=prod(Array.from(String(n),c=>kind==="one"&&c==="0"?1:Number(c)));}
  }
  return steps;
}
// first numbers, three pairs per row
{
  const box=$("#aRows"),f=D.first;
  for(let i=0;i<f.length;i+=3)box.appendChild(row([0,1,2].flatMap(j=>f[i+j]?[fmt(f[i+j].n),f[i+j].z]:["",""])));
  $("#aSame").textContent="If a number has no 0 when written the ordinary way, it is written exactly the same without zero. That covers "+fmt(D.same_spelling)+" of the first "+fmt(D.top)+" numbers, "+pct(D.same_spelling,D.top,0)+". Every number that does have a 0 picks up at least one A.";
  const L=D.lengths;
  $("#aLen").textContent="The one-digit numbers now run from "+L[0].from+" to "+L[0].to+", the two-digit ones from "+L[1].from+" to "+L[1].to+", the three-digit ones from "+fmt(L[2].from)+" to "+fmt(L[2].to)+". So a new digit starts at 1, 11, 111 and 1,111, where it used to start at 1, 10, 100 and 1,000.";
  const t=D.times_ten;
  $("#aTen").textContent="Ten times a number is no longer the number with a 0 added. "+t.slice(1,5).map(x=>"Ten times "+x.z+" is "+x.ten_n).join(". ")+". The rule: write the number one less, then put an A on the end.";
}
// tool
const inp=$("#zN");
function show(){
  const n=Math.floor(Number(inp.value)),out=$("#zOut");
  if(!(n>=1)||n>999999999999){out.textContent="Pick a number from 1 to 999,999,999,999.";return;}
  out.textContent=fmt(n)+" is "+spell(n)+" in zero-free ten. Multiplying the digits over and over: ordinary digits give "+chain(n,"zero").join(" \u2192 ")+". Zero-free ten gives "+chain(n,"free").join(" \u2192 ")+". With 0 counting as 1: "+chain(n,"one").join(" \u2192 ")+".";
}
inp.addEventListener("input",show);show();
// endings
{
  const box=$("#mRows"),T=D.top,keys=["0","A","1","2","3","4","5","6","7","8","9"];
  keys.forEach(k=>box.appendChild(row([k,k==="A"?"":k in D.end0?fmt(D.end0[k])+" ("+pct(D.end0[k],T)+")":"",k==="0"?"":fmt(D.endA[k])+" ("+pct(D.endA[k],T)+")",k==="0"||k==="A"?"":fmt(D.endB[k])+" ("+pct(D.endB[k],T)+")"])));
  const same=["1","2","3","4","5","6","7","8","9"].every(k=>D.end0[k]===D.endA[k])&&D.end0["0"]===D.endA["A"];
  $("#mA").textContent="With ordinary digits "+fmt(D.end0["0"])+" of the first "+fmt(T)+" numbers end at 0. In zero-free ten there is no 0 to end at, and "+fmt(D.endA["A"])+" of them end at A instead. "+(same?"That is exactly the same count, and the counts for 1 to 9 match exactly too.":"The counts are close but not identical.")+" The reason: a number has a 0 in it the ordinary way exactly when it has an A in it the zero-free way. An A puts a ten into the product. A multiple of ten always ends in A, so the ten never leaves.";
  const ra=D.recA[D.recA.length-1],r0=D.rec0[D.rec0.length-1];
  $("#mLong").textContent="With ordinary digits a 0 finishes things in one step. In zero-free ten the number has to walk down through the multiples of ten. The longest walk up to "+fmt(T)+" is "+ra[1]+" steps, for "+fmt(ra[0])+" (written "+ra[2]+"). With ordinary digits the longest is "+r0[1]+" steps, for "+fmt(r0[0])+".";
  const order=Object.keys(D.endB).sort((a,b)=>D.endB[b]-D.endB[a]);
  $("#mB").textContent="Keep the ordinary digits but let a 0 count as 1 when multiplying, and no number is wiped out. They spread over all nine endings: "+order.slice(0,3).map(k=>pct(D.endB[k],T,0)+" end at "+k).join(", ")+", and the rest are shared among the others. The rarest is "+order[8]+", at "+pct(D.endB[order[8]],T)+". The record for the number of steps is unchanged, because the record holders have no 0 in them.";
}
// primes
{
  const box=$("#pRows"),T=D.top,P=D.primes;
  Object.keys(D.endB).forEach(k=>box.appendChild(row([k,pct(D.endB[k],T),pct(D.primesB[k],P)])));
  $("#pSay").textContent="Under the rule where 0 counts as 1, the "+fmt(P)+" primes up to "+fmt(T)+" end up spread over the nine digits almost exactly as all numbers do. In zero-free ten "+pct(D.primesA["A"],P)+" of primes end at A, against "+pct(D.endA["A"],T)+" of all numbers. That small difference has a plain cause: a prime can't end in an even digit or a 5, so it has fewer ways to pick up a ten.";
  $("#sNine").textContent="A is worth ten, and ten leaves 1 when divided by 9, just like 1. So the old trick still works: a number and the sum of its zero-free digits leave the same remainder when divided by 9."+(D.digit_sum_mod9?" Checked up to 50,000.":"");
  $("#sRoot").textContent="Add the digits over and over until one digit is left. With ordinary digits that gives 1 to 9. In zero-free ten it can also give A: 19 is 1 + 9, which is ten, which is the single digit A. In fact every number that is one more than a multiple of 9 ends at A, except 1 itself."+(D.droot_A?" Checked up to 50,000.":"");
}
})();
