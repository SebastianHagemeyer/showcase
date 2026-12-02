(function(){
"use strict";
const D=window.SIXN,$=s=>document.querySelector(s),fmt=n=>n.toLocaleString("en-US");
const el=(t,c,x,p)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(p)p.appendChild(e);return e;};
function row(cells){const tr=document.createElement("tr");cells.forEach((c,i)=>{const e=document.createElement(i===0?"th":"td");e.textContent=c;tr.appendChild(e);});return tr;}
const pct=(x,d)=>(x*100).toFixed(d==null?1:d).replace(/\.0$/,"")+"%";
const isPrime=n=>{if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true;};
const list=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1];
// the number line
{const box=$("#line");for(let k=1;k<=48;k++){const on=k%6===1||k%6===5;el("span",(on?"on":"")+(on&&isPrime(k)?" pr":""),String(k),box);}}
// counts
{
  const c=D.counts,last=c[c.length-1],box=$("#cRows");
  c.forEach(r=>box.appendChild(row([fmt(r.upto),fmt(r.candidates),fmt(r.primes),pct(r.primes/r.candidates),fmt(r.plus),fmt(r.minus)])));
  $("#cSay").textContent="One number in three is 6n ± 1, so the rule throws out two thirds of all numbers at a stroke. Of the ones it keeps, "+pct(c[0].primes/c[0].candidates,0)+" are prime up to "+fmt(c[0].upto)+", "+pct(c[1].primes/c[1].candidates,0)+" up to "+fmt(c[1].upto)+", and "+pct(last.primes/last.candidates,0)+" up to "+fmt(last.upto)+". The share keeps falling.";
  $("#rSay").textContent="Up to "+fmt(last.upto)+" there are "+fmt(last.plus)+" primes of the form 6n + 1 and "+fmt(last.minus)+" of the form 6n − 1, almost exactly half each. Counting upward, 6n − 1 is in the lead "+pct(D.race.minus_ahead_share,2)+" of the way. That small, stubborn lead is a known effect, and it never turns into a real gap.";
}
// the mask
{
  const w=D.wheels.find(x=>x.m===6);
  $("#mSay").textContent="Read as a binary number, "+w.block+" is "+w.value+". In base 8 it is "+w.octal+". Two of its six bits are 1, which is the one-in-three. Start counting from a different place and you get the same six bits turned round: 010001, 101000, 010100 and so on.";
  $("#mEcho").textContent="Send those six bits on repeat and you get the family of "+w.value+", whose rows are the marks so far read as one number: 1, 2, 4, 8, 17, 34, 69. By the "+("echo rule")+" that family is level in every ordinary digit place after the last, one of the \"last digit only\" families. "+(D.checks["34_last_digit_only"]?"Checked.":"The check failed.")+" It sits on that list because its last digit happens to be 0 to 4 exactly half the time, and I can't see that it means anything about primes.";
  const a=document.createElement("a");a.href="../echo/#h-last";a.textContent=" See the list.";$("#mEcho").appendChild(a);
}
// the tool
const inp=$("#tN");
function show(){
  const n=Math.floor(Number(inp.value)),out=$("#tOut");
  if(!(n>=1)||n>1e9){out.textContent="Pick a number from 1 to 1,000,000,000.";return;}
  const b=n.toString(2),r=n%6,rest=Math.floor(n/2),rb=rest.toString(2);
  let odd=0,even=0;for(let i=0;i<b.length;i++){const bit=Number(b[b.length-1-i]);if(i%2===0)odd+=bit;else even+=bit;}
  const q=n.toString(4),qs=Array.from(q).reduce((s,c)=>s+Number(c),0),o=n.toString(8);let alt=0;for(let i=0;i<o.length;i++)alt+=(i%2===0?1:-1)*Number(o[o.length-1-i]);
  const kind=r===1?"6n + 1 (n = "+fmt((n-1)/6)+")":r===5?"6n − 1 (n = "+fmt((n+1)/6)+")":n%2===0?"even, so neither":"a multiple of 3, so neither";
  let s=fmt(n)+" is "+b+" in binary. It is "+kind+". ";
  if(n%2===1)s+="Take off the last 1 and "+(rb===""?"nothing":rb)+" is left, which is "+fmt(rest)+": "+(rest%3===0?"a multiple of 3":rest%3===2?"one short of a multiple of 3":"one over a multiple of 3")+". ";
  s+="Bits in odd places add to "+odd+" and in even places to "+even+", a difference of "+(odd-even)+". In base 4 it is "+q+", digits adding to "+qs+". In base 8 it is "+o+", alternating sum "+alt+". ";
  if(r===1||r===5)s+=isPrime(n)?"It is prime.":"It is not prime: it divides by "+(()=>{for(let d=5;d*d<=n;d+=2)if(n%d===0)return fmt(d);return "?";})()+".";
  out.textContent=s;
}
inp.addEventListener("input",show);show();
$("#tCheck").textContent=D.checks.drop_last_bit?"Checked for every odd number up to 100,000.":"";
// counting up in sixes
{
  const mk=(box,f)=>{const W=7;let t="";for(let n=1;n<=12;n++){const v=f(n);t+=String(v).padStart(3," ")+"  "+v.toString(2).padStart(W,"0")+(isPrime(v)?"  prime":"")+"\n";}box.textContent=t;};
  mk($("#rowsM"),n=>6*n-1);mk($("#rowsP"),n=>6*n+1);
}
// families
{
  const box=$("#fRows");
  D.families.forEach(f=>box.appendChild(row([f.name,f.how,f.cycle.join(" "),f.plus===0?"none":pct(f.plus,0),f.minus===0?"none":pct(f.minus,0)])));
  const s6=D.families.find(f=>f.name==="The 666s"),o7=D.families.find(f=>f.name.startsWith("107"));
  $("#o666").textContent="666 is 6 × 111, so the number itself is as far from 6n ± 1 as it can be. Its family is a different matter. The rows of the 666s go round a loop of "+s6.period+" remainders: "+s6.cycle.join(", ")+". So "+pct(s6.plus,0)+" of its rows are 6n + 1 and "+pct(s6.minus,0)+" are 6n − 1, which is why that family can hold primes at all.";
  $("#o107").textContent="107 in base 8 is 1000111 in binary, which is 71. And 71 is 6 × 12 − 1, and prime. Send it on repeat as three base 8 digits, 001 000 111, so that it reads 107 107 107, and the rows go round a loop of "+o7.period+" remainders, with "+pct(o7.plus,0)+" of them 6n + 1 and "+pct(o7.minus,0)+" of them 6n − 1. That is an ordinary share: about a third of all numbers are one or the other.";
}
// wheels
{
  const box=$("#wRows"),nm=e=>e==="none"?"no echo anywhere":e==="echo"?"echoes":e.replace("level after 1","level after the last digit");
  D.wheels.forEach(w=>box.appendChild(row([w.primes.join(", "),String(w.m),String(w.ones),pct(w.share),nm(w.echo)+" (depth "+w.depth+")"])));
  const w30=D.wheels.find(w=>w.m===30);
  $("#w30").textContent="The wheel of 30, all 30 marks: "+w30.block+". In base 8: "+w30.octal+".";
  $("#wEcho").textContent="Sent on repeat as bits, the wheel of 6 is level after the last digit. The wheels of 2, 30 and 210 all echo. So the quietness of the 6 pattern isn't a property of wheels. It's a coincidence of that one block.";
}
})();
