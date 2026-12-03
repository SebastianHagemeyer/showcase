// Not Luck: the plain-words case that the no-echo families aren't a fluke.
(function(){
"use strict";
const D=window.NOTLUCK,$=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const PLACES=4,ORD=["last digit","second-last digit","third-last digit","fourth-last digit"];
const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a/gcd(a,b)*b;
const pct=(c,n)=>c/n*100;

// A family: the number's bits sent over and over, one more bit per row. Counted over one whole loop.
function tally(block){
  const L=block.length,M=Math.pow(10,PLACES),cyc=lcm(L,4*Math.pow(5,6)),skip=4*L+PLACES,bits=Array.from(block,c=>c==="1"?1:0),c=[];
  for(let i=0;i<PLACES;i++)c.push(new Array(10).fill(0));
  let v=0;
  for(let n=0;n<skip+cyc;n++){v=(2*v+bits[n%L])%M;if(n>=skip){let x=v;for(let i=0;i<PLACES;i++){c[i][x%10]++;x=Math.floor(x/10);}}}
  return {rows:cyc,counts:c};
}
// the bits that repeat: 153 is 10011001, whose block is 1001
function blockOf(n){const b=n.toString(2);for(let p=1;p<=b.length;p++)if(b.length%p===0&&b.slice(0,p).repeat(b.length/p)===b)return b.slice(0,p);return b;}
function randomCounts(rows){const c=new Array(10).fill(0);for(let i=0;i<rows;i++)c[Math.floor(Math.random()*10)]++;return c;}

let PLACE=0,RAND=null,RANDROWS=0;
function bars(host,counts,rows,scale){
  host.textContent="";
  const line=h("div","fairline",null,host);line.style.bottom="calc("+(10/scale*100)+"% * 0.86 + 1.35rem)";h("span",null,"10%",line);
  counts.forEach((c,d)=>{
    const col=h("div","col",null,host),share=pct(c,rows),fair=c*10===rows;
    const bar=h("div","bar"+(fair?" fair":""),null,col);bar.style.height=Math.max(0.6,share/scale*86)+"%";
    h("b",null,share.toFixed(share%1?1:0),bar);h("span","dg",String(d),col);
  });
}
function panel(host,title,sub,counts,rows,scale){
  const p=h("div","panel",null,host);h("h3",null,title,p);h("p","sub",sub,p);
  const b=h("div","dbars",null,p);bars(b,counts,rows,scale);
  const hi=Math.max.apply(null,counts),lo=Math.min.apply(null,counts),gap=pct(hi-lo,rows);
  h("p","verd",hi===lo?"Level: every digit exactly "+fmt(hi)+" times.":"Lopsided: commonest and rarest are "+gap.toFixed(gap<1?2:1)+" points apart.",p);
  return gap;
}
function see(){
  document.querySelectorAll("#place button").forEach((b,i)=>b.setAttribute("aria-pressed",i===PLACE));
  const n=Math.floor(Number(String($("num").value).replace(/[^\d]/g,"")));
  const host=$("trio");host.textContent="";
  if(!n||n<1||n>65535){$("seeout").textContent="Type a whole number from 1 to 65,535.";return;}
  const a=tally(blockOf(n)),b=tally("1000");
  if(!RAND||RANDROWS!==a.rows){RAND=randomCounts(a.rows);RANDROWS=a.rows;}
  const ca=a.counts[PLACE],cb=b.counts[PLACE];
  const top=Math.max(20,Math.max.apply(null,ca.map(c=>pct(c,a.rows))),Math.max.apply(null,cb.map(c=>pct(c,b.rows))));
  const g1=panel(host,"The family of "+fmt(n),"its bits, "+blockOf(n)+", sent on repeat: "+fmt(a.rows)+" rows",ca,a.rows,top);
  panel(host,"The family of 8","an ordinary family, for comparison: "+fmt(b.rows)+" rows",cb,b.rows,top);
  const g3=panel(host,"Random digits","a fresh draw of "+fmt(a.rows)+" digits",RAND,a.rows,top);
  const every=a.counts.every(row=>row.every(c=>c*10===a.rows)),past=a.counts.slice(1).every(row=>row.every(c=>c*10===a.rows));
  $("seeout").textContent="In the "+ORD[PLACE]+": the family of "+fmt(n)+(g1===0?" is exactly level":" is off by "+g1.toFixed(g1<1?2:1)+" points")+
    ", and the random digits are off by "+g3.toFixed(2)+" points this time. "+
    (every?fmt(n)+" has no echo anywhere: it's level in all four places counted here.":past?fmt(n)+" is level in every place after the last digit, which is the second kind of no-echo family.":fmt(n)+" echoes: try 9, 12 or 139 to see one that doesn't.");
}
[9,12,139,153,8,5,67].forEach(v=>{const b=h("button",null,String(v),$("quick"));b.type="button";b.addEventListener("click",()=>{$("num").value=v;see();});});
ORD.forEach((t,i)=>{const b=h("button",null,t,$("place"));b.type="button";b.addEventListener("click",()=>{PLACE=i;see();});});
$("deal").addEventListener("click",()=>{RAND=null;see();});
$("num").addEventListener("input",see);see();

/* ---------- the headline figures and the four reasons ---------- */
(function(){
  const C=D.census,L=D.luck,N=D.nine;
  const big=(a,b)=>{const d=h("div",null,null,$("big"));h("b",null,a,d);h("small",null,b,d);};
  big(fmt(C.none)+" of "+fmt(C.top),"numbers have no echo anywhere: "+C.none_share.toFixed(1)+"%");
  big(fmt(C.top)+" for "+fmt(C.top),"times the rule called it right, with "+C.fails+" misses");
  const sup=n=>String(n).split("").map(d=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]).join("");
  big("1 in 10"+sup(Math.round(-L.log10_one_place)),"the odds of random digits coming out that level in one place");
  $("w1").textContent="In the family of 9, over one full loop of "+fmt(N.rows)+" rows, every digit turns up exactly "+fmt(N.each)+" times in the last place. And in the second-last, and so on through all "+
    N.places+" places I counted. Luck doesn't do exact. I dealt "+fmt(L.rows)+" random digits "+fmt(L.tries)+" times: the commonest and rarest digit were "+L.typical_gap.toFixed(2)+
    " points apart on average, never closer than "+L.smallest_gap.toFixed(2)+", and never level. The odds of random digits coming out exactly level in one place are about 1 in 10 followed by "+Math.round(-L.log10_one_place-1)+" zeros.";
  $("w2").textContent="The rule looks only at a number's bits and says whether its family will settle to level or echo for ever. For the "+fmt(C.top)+" families I counted it said "+fmt(C.balanced)+
    " would settle and "+fmt(C.unbalanced)+" would echo. Counting every one of them digit by digit agreed all "+fmt(C.top)+" times. A second rule picks out the numbers with no echo at all: below "+
    fmt(C.rule16.top+1)+" it names "+fmt(C.rule16.rule)+", and a count that ignores the rule finds the same "+fmt(C.rule16.count)+".";
  $("w3").textContent="The rules were found on small numbers. I then tried them on all "+fmt(C.bits16.tested)+" sixteen-bit blocks that qualify, and all "+fmt(C.bits16.level)+
    " came out level. Then on every number below "+fmt(C.scan21.top+1)+", and there the simple rule missed "+fmt(C.scan21.missed)+" of the "+fmt(C.scan21.count)+
    " no-echo numbers, the first being "+fmt(C.scan21.first)+". That miss is how the general rule was found, and the general rule accounts for all of them. A rule that can fail a test, and is fixed by it, is being tested for real.";
  const tb=$("ptbl");
  tb.innerHTML="<thead><tr><th>What I checked</th><th>What I found</th><th>What luck gives</th><th>Verdict</th></tr></thead>";
  const body=h("tbody",null,null,tb);
  D.primes.forEach(r=>{const tr=h("tr",null,null,body);h("th",null,r.what,tr);h("td","mono",r.found,tr);h("td","mono",r.chance,tr);h("td",null,"within luck",tr);});
  const f=D.fluke;
  $("fl").textContent="On small primes, \""+f[0].what.toLowerCase()+"\" came up "+f[0].first[0].toFixed(2)+"% of the time against "+f[0].first[1].toFixed(2)+"% for other numbers, and \""+
    f[1].what.toLowerCase()+"\" "+f[1].first[0].toFixed(2)+"% against "+f[1].first[1].toFixed(2)+"%. Both gaps would pass the 1 in 20 bar. So I asked the same two questions of bigger primes the first run never touched: "+
    f[0].again[0].toFixed(2)+"% against "+f[0].again[1].toFixed(2)+"% on "+fmt(f[0].fresh)+" fresh primes, and "+f[1].again[0].toFixed(2)+"% against "+f[1].again[1].toFixed(2)+"% on "+fmt(f[1].fresh)+
    ". Both gaps shrank back to nothing.";
  $("claim").textContent="The no-echo families are a real feature of how numbers behave when they're written in base ten. They're rare, "+fmt(C.none)+" in the first "+fmt(C.top)+
    ", and a rule finds every one. They are not a key to the primes: every test of that came back within luck.";
})();
})();
