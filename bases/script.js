"use strict";
(function(){
const $=s=>document.querySelector(s);
const h=(tag,cls,text,parent)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e;};
const fmt=n=>n.toLocaleString("en-US");

/* ---------- one number, four ways ---------- */
const num=$("#num");
function draw(){
  let n=Math.round(Number(num.value));
  if(!Number.isFinite(n)||n<1)n=1;
  if(n>144)n=144;
  const w1=$("#w1");w1.replaceChildren();
  for(let i=0;i<n;i+=5)h("span",null,"|".repeat(Math.min(5,n-i)),w1);
  w1.setAttribute("aria-label",n+" strokes");
  $("#w2").textContent=n.toString(2);
  $("#w8").textContent=n.toString(8);
  $("#w10").textContent=String(n);
  const box=$("#rects");box.replaceChildren();
  const grid=(rows,cols,cls)=>{
    const r=h("div","rect"+(cls?" "+cls:""),null,box),d=h("div","dots",null,r);
    d.style.gridTemplateColumns="repeat("+cols+",7px)";
    for(let i=0;i<rows*cols;i++)h("i",null,null,d);
    h("span",null,rows===1?"1 row of "+cols:rows+" rows of "+cols,r);
  };
  const pairs=[];
  for(let r=2;r*r<=n;r++)if(n%r===0)pairs.push([r,n/r]);
  if(pairs.length)pairs.forEach(p=>grid(p[0],p[1]));
  else grid(1,n,"line");
  $("#rectSay").textContent=n===1?"One stroke. 1 isn't counted as prime.":pairs.length
    ?n+" makes "+(pairs.length===1?"a rectangle":pairs.length+" different rectangles")+", so it isn't prime."
    :n+" only fits in a single line. It's prime.";
}
num.addEventListener("input",draw);
document.querySelectorAll("[data-n]").forEach(b=>b.addEventListener("click",()=>{num.value=b.dataset.n;draw();}));
draw();

/* ---------- a tally read in another base ---------- */
// n strokes read in base b is (b^n - 1) / (b - 1). The values are worked out here.
// Which lengths give primes comes from the search in tools/base8_study.py (data.js).
const WHO={
  2:"the all-ones numbers. Every family plus its mirror adds up to one of these",
  3:"",
  4:"the 0101 family, exactly",
  5:"",6:"",7:"",
  8:"a 1 on every third bit: 001001001",
  9:"",
  10:"ordinary 1, 11, 111",
  12:"",
  16:"a 1 on every fourth bit",
  32:"a 1 on every fifth bit",
  64:"a 1 on every sixth bit. Times 7 it's a thread of the 000111s"
};
const D=window.B8||{tally:{},families:{},limit:0,rows:0};
const tb=$("#tallyRows");
Object.keys(WHO).map(Number).sort((a,b)=>a-b).forEach(b=>{
  const vals=[];
  for(let n=1;n<=5;n++)vals.push(((BigInt(b)**BigInt(n)-1n)/BigInt(b-1)).toLocaleString("en-US"));
  const tr=h("tr",null,null,tb);h("th",null,"base "+b,tr);
  h("td",null,vals.join(", "),tr);h("td",null,WHO[b]||"",tr);
  const ps=D.tally[String(b)];
  h("td",ps&&!ps.length?"z":null,!ps?"":ps.length?ps.map(fmt).join(", "):"none",tr);
});
$("#tallyNote").textContent="\"Length\" is the number of strokes. Every tally from 2 to "+fmt(D.limit)+" strokes long was tried in each base. The base 2 list is the start of the list of record primes.";

/* ---------- the families tallied in base 8 ---------- */
const ob=$("#octRows");
const pc=v=>v===0?"0":v<0.00005?"<0.01%":(v*100).toFixed(2)+"%";
["0101","1010","000111s","111000s","97s","67s","1null1s","null1nulls","666s","357s","Fibonacci","Prime"].filter(k=>D.families[k]).forEach(name=>{
  const f=D.families[name],tr=h("tr",null,null,ob);
  h("th",null,name==="Prime"?"Prime family":name==="Fibonacci"?"Fibonacci family":name,tr);
  "01234567".split("").forEach(d=>{const v=f.share[d];h("td",v===0?"z":v>=0.2?"hi":null,pc(v),tr);});
});
$("#octNote").textContent="Share of all the base 8 digits in the first "+fmt(D.rows)+" numbers of each family. A plain 0 means the digit never turns up at all. The small shares in the single-digit families are the odd digit at the front or back of each number. The 357s and null1nulls begin with the number 0 itself, which is their only 0.";
/* ---------- the digital root of a prime, base by base ---------- */
// Roots are worked out the long way here: add the digits, then the digits of that, until one digit is left.
(function(){
  const tb=$("#rootRows");if(!tb)return;
  const N=100000,sv=new Uint8Array(N+1).fill(1);sv[0]=sv[1]=0;
  for(let i=2;i*i<=N;i++)if(sv[i])for(let k=i*i;k<=N;k+=i)sv[k]=0;
  const primes=[];for(let i=2;i<=N;i++)if(sv[i])primes.push(i);
  const dsum=(n,b)=>{let s=0;while(n){s+=n%b;n=Math.floor(n/b);}return s;};
  const root=(n,b)=>{while(n>=b)n=dsum(n,b);return n;};
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  [2,3,4,5,6,7,8,9,10,16].forEach(b=>{
    const count={},who={};
    primes.forEach(p=>{const r=root(p,b);count[r]=(count[r]||0)+1;if(!who[r])who[r]=p;});
    const ok=[],odd=[];
    Object.keys(count).map(Number).sort((x,y)=>x-y).forEach(r=>{(gcd(r,b-1)===1?ok:odd).push(r);});
    const tr=h("tr",null,null,tb);h("th",null,"base "+b,tr);
    h("td","nums",ok.join(" "),tr);
    h("td",null,ok.map(r=>r+": "+fmt(count[r])).join(",  "),tr);
    h("td",null,odd.length?odd.map(r=>who[r]+" (root "+r+")").join(", "):"none",tr);
  });
  $("#rootNote").textContent="All "+fmt(primes.length)+" primes up to 100,000, counted in your browser. The odd ones out are the few primes that divide one less than the base. In base 16 the roots run past 9, so 11, 13 and 14 are single digits there.";
})();
/* ---------- stale, echoing or frozen, base by base ---------- */
// Data from tools/base_sweep.py (sweep.js): the exact gap between the most and least common
// digit at each place from the end, over one whole cycle of the family's last digits.
(function(){
  const S=window.SWEEP,tb=$("#staleRows");if(!S||!tb)return;
  const SHORT={3:"level within two places",4:"frozen",5:"level within two places",6:"the same system as base 10",7:"level within two places",
    8:"frozen",9:"level after the last digit",10:"stale families and echoes",12:"everything echoes",14:"nearly everything echoes"};
  const pow2=b=>(b&(b-1))===0;
  const kind=(g,b)=>{
    let d=0;g.forEach((v,i)=>{if(v)d=i+1;});
    if(d===0)return ["level everywhere","hi"];
    if(d<g.length)return ["level after "+(d===1?"1 place":d+" places"),null];
    return pow2(b)?["frozen","z"]:["echoes","hi"];
  };
  Object.keys(S.families).map(Number).sort((a,b)=>a-b).forEach(b=>{
    const f=S.families[String(b)],tr=h("tr",null,null,tb);h("th",null,"base "+b,tr);
    ["97s","67s","1null1s","0101","000111s","666s"].forEach(n=>{const k=kind(f[n],b);h("td",k[1],k[0],tr);});
    h("td",null,SHORT[b]||"",tr);
  });
  const P=S.places;
  $("#staleNote").textContent="Each cell is an exact count over a whole cycle of the family's last digits, "+Object.keys(P).filter(b=>S.families[b]).map(b=>P[b]+" places in base "+b).join(", ")+". \"Echoes\" means every place looked at was still uneven, with the gap shrinking each time.";
  const c6=S.cousins["6"],c10=S.cousins["10"];
  const same=c6.every((v,i)=>v===c10[i]);
  $("#cousinSay").textContent=same?"The cousins of the 67s, a power of two plus some number, match too. For every number from 1 to "+c6.length+" the pattern reaches exactly as many places in base 6 as in base 10: the number of bits in the number added.":"The cousins of the 67s do not match base 10 exactly.";
})();
})();
