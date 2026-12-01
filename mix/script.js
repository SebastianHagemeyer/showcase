(function(){
"use strict";
const $=s=>document.querySelector(s);
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const group=t=>t.replace(/\B(?=(\d{3})+(?!\d))/g,",");
const show=v=>(v<0n?"−":"")+group((v<0n?-v:v).toString());

/* ---------- the families, each as "the number on row n" ---------- */
// Row n is n bits wide. Bits are numbered from the right, starting at 0.
const big=n=>BigInt(n);
function alt(n,last){let v=0n;for(let e=0;e<n;e++)if((e%2===0)===(last===1))v|=1n<<big(e);return v;}       // 0101... or 1010...
function blk(n,last){let v=0n;for(let e=0;e<n;e++)if((Math.floor(e/3)%2===0)===(last===1))v|=1n<<big(e);return v;} // threes
function pat(n,P){let v=0n;for(let i=0;i<n;i++)v=2n*v+big(P[i%P.length]);return v;}                         // a pattern read from the left
const FAMS=[
  {id:"0101",f:n=>alt(n,1)},
  {id:"1010",f:n=>alt(n,0)},
  {id:"97s",f:n=>n<3?[1n,3n][n-1]:3n*(1n<<big(n-2))+1n},
  {id:"67s",f:n=>n<3?[1n,3n][n-1]:(1n<<big(n-1))+3n},
  {id:"1null1s",f:n=>n<2?1n:(1n<<big(n-1))+1n},
  {id:"null1nulls",f:n=>n<2?0n:(1n<<big(n-1))-2n},
  {id:"000111s",f:n=>blk(n,1)},
  {id:"111000s",f:n=>blk(n,0)},
  {id:"666s",f:n=>pat(n,"1010011010")},
  {id:"357s",f:n=>pat(n,"0101100101")}
];
const byId=id=>FAMS.find(f=>f.id===id);
// Well-known sequences a mix can land on, also by row.
const NAMED=[
  {id:"ones",label:"all ones, the Mersenne numbers (1, 3, 7, 15, 31...)",f:n=>(1n<<big(n))-1n},
  {id:"pow2",label:"a single 1 bit, the powers of two",f:n=>1n<<big(n)},
  {id:"jac",label:"the Jacobsthal numbers (1, 1, 3, 5, 11, 21, 43...)",f:n=>((1n<<big(n))-(n%2?-1n:1n))/3n},
  {id:"thabit",label:"the Thabit numbers (2, 5, 11, 23, 47, 95...)",f:n=>3n*(1n<<big(n))-1n},
  {id:"m3",label:"a power of two minus 3 (1, 5, 13, 29, 61...)",f:n=>(1n<<big(n))-3n}
];
const OPS={
  xor:{sym:"inverted by",f:(a,b)=>a^b},
  sub:{sym:"minus",f:(a,b)=>a-b},
  add:{sym:"plus",f:(a,b)=>a+b}
};
const abs=v=>v<0n?-v:v;

/* ---------- prime test ---------- */
// Miller-Rabin with the first twelve primes as bases, which is exact for anything under
// 3.3 x 10^24. Rows are only tested up to 64 bits, well inside that.
function powmod(b,e,m){let r=1n;b%=m;while(e>0n){if(e&1n)r=r*b%m;b=b*b%m;e>>=1n;}return r;}
function isPrime(n){
  if(n<2n)return false;
  const SMALL=[2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n];
  for(const p of SMALL){if(n===p)return true;if(n%p===0n)return false;}
  let d=n-1n,s=0;while(!(d&1n)){d>>=1n;s++;}
  next:for(const a of SMALL){
    let x=powmod(a,d,n);if(x===1n||x===n-1n)continue;
    for(let i=1;i<s;i++){x=x*x%n;if(x===n-1n)continue next;}
    return false;
  }
  return true;
}

/* ---------- what a mix lands on ---------- */
// Compares the result, row by row, with every family and named sequence, allowing it to sit a
// few rows ahead or behind and to be doubled a few times.
const CANDS=FAMS.map(f=>({label:"the "+f.id,f:f.f})).concat(NAMED.map(k=>({label:k.label,f:k.f})));
CANDS.forEach(c=>{c.tab=[null];for(let m=1;m<=50;m++)c.tab.push(c.f(m));}); // worked out once
function identify(R){ // R[n] for n=1..60, as absolute values
  const first=R[10];let same=true;for(let n=8;n<=44;n++)if(R[n]!==first){same=false;break;}
  if(same)return {text:"always "+show(first)};
  for(const c of CANDS)for(let t=0;t<4;t++)for(let s=-4;s<=4;s++){
    let ok=true;
    for(let n=8;n<=44;n++)if(R[n]!==c.tab[n+s]<<big(t)){ok=false;break;}
    if(ok)return {text:(t?(1<<t)+" times ":"")+c.label+(s?", "+Math.abs(s)+" row"+(Math.abs(s)>1?"s":"")+(s<0?" back":" ahead"):"")};
  }
  return null;
}
function loopOf(vals){
  const tail=vals.slice(30);
  for(let p=1;p<=40;p++){let ok=true;for(let i=0;i+p<tail.length;i++)if(tail[i]!==tail[i+p]){ok=false;break;}if(ok)return tail.slice(0,p);}
  return null;
}

/* ---------- the mixer ---------- */
const selA=$("#famA"),selB=$("#famB"),width=$("#width");
FAMS.forEach(f=>{[selA,selB].forEach(s=>{const o=h("option",null,f.id,s);o.value=f.id;});});
let op="xor";
function setMix(a,b,o){
  selA.value=a;selB.value=b;op=o;
  document.querySelectorAll("[data-op]").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.op===o)));
  draw();
}
function bitRow(box,label,v,n,cls){
  const r=h("div","fbrow "+cls,null,box);h("span","lab",label,r);
  const cells=h("span","cells",null,r);
  abs(v).toString(2).padStart(n,"0").slice(-n).split("").forEach(b=>h("span","fbit"+(b==="1"?" on":""),b,cells));
  h("span","bval",show(v),r);
}
function draw(){
  const A=byId(selA.value),B=byId(selB.value),O=OPS[op],n=Number(width.value);
  $("#widthN").textContent=String(n);
  const a=A.f(n),b=B.f(n),r=O.f(a,b);
  const pic=$("#bits");pic.textContent="";
  bitRow(pic,A.id,a,n,"pA");bitRow(pic,B.id,b,n,"pB");
  h("div","fdiv",op==="xor"?"flip the top row wherever the bottom row has a 1":op==="sub"?"take the bottom row away from the top row":"add the two rows",pic);
  bitRow(pic,"result",r,Math.max(n,abs(r).toString(2).length),"pR");
  pic.setAttribute("aria-label",A.id+" row "+n+" is "+show(a)+". "+B.id+" row "+n+" is "+show(b)+". "+A.id+" "+O.sym+" "+B.id+" gives "+show(r)+".");

  // the first rows as numbers
  const tb=$("#rows");tb.textContent="";
  const R=[null];
  for(let k=1;k<=100;k++)R.push(O.f(A.f(k),B.f(k)));
  for(let k=1;k<=20;k++){
    const tr=h("tr",k===n?"cur":null,null,tb);
    h("th",null,String(k),tr);h("td",null,show(A.f(k)),tr);h("td",null,show(B.f(k)),tr);
    const td=h("td",null,show(R[k]),tr);
    if(isPrime(abs(R[k])))h("span","ptag","prime",td);
  }
  // what it is
  const A2=R.map(v=>v===null?null:abs(v)),hit=identify(A2);
  const odd=[];for(let k=8;k<=60;k++)odd.push(A2[k]&1n);
  const par=odd.every(v=>v===1n)?"always odd":odd.every(v=>v===0n)?"always even":"a mix of odd and even";
  const loop=loopOf(A2.slice(1).map(v=>Number(v%10n)));
  const pr=[];for(let k=1;k<=64;k++)if(isPrime(A2[k]))pr.push(k);
  const neg=R.slice(8,40).some(v=>v<0n);
  $("#verdict").textContent=A.id+" "+O.sym+" "+B.id+": "+(hit?"this is "+hit.text+".":"this is a new family. It isn't any of the ten, or one of the well-known sequences I check for.");
  const facts=$("#mixFacts");facts.textContent="";
  const li=t=>h("li",null,t,facts);
  li("Starts "+A2.slice(1,13).map(v=>show(v)).join(", ")+"...");
  li("It's "+par+".");
  li(loop?(loop.length===1?"It always ends in "+loop[0]+".":"Its last digit runs in a loop of "+loop.length+": "+loop.join(" ")+"."):"Its last digit doesn't settle into a short loop in the first 100 rows.");
  li(pr.length?"Prime on row"+(pr.length>1?"s":"")+" "+pr.join(", ")+" (checked up to row 64).":"No primes in the first 64 rows.");
  if(neg)li("The second family is the bigger one on some rows, so those results are shown without their minus sign here.");
}
[selA,selB].forEach(s=>s.addEventListener("change",draw));
width.addEventListener("input",draw);
document.querySelectorAll("[data-op]").forEach(b=>b.addEventListener("click",()=>setMix(selA.value,selB.value,b.dataset.op)));
document.querySelectorAll("[data-mix]").forEach(b=>b.addEventListener("click",()=>{
  const p=b.dataset.mix.split(",");setMix(p[0],p[1],p[2]);
  if(p[3])width.value=p[3];
  draw();$("#mixer").scrollIntoView({behavior:"smooth",block:"start"});
}));
setMix("1010","1null1s","xor");

/* ---------- every pair ---------- */
// All 45 pairs under "inverted by" and "minus": which ones land on something already known.
(function(){
  const tb=$("#known"),count=$("#knownCount");if(!tb)return;
  let known=0,total=0;
  ["xor","sub"].forEach(o=>{
    for(let i=0;i<FAMS.length;i++)for(let j=i+1;j<FAMS.length;j++){
      const A=FAMS[i],B=FAMS[j],R=[null];
      for(let k=1;k<=60;k++)R.push(abs(OPS[o].f(A.f(k),B.f(k))));
      const hit=identify(R);total++;
      if(!hit)continue;
      known++;
      const tr=h("tr",null,null,tb);
      h("th",null,A.id+" "+OPS[o].sym+" "+B.id,tr);h("td",null,hit.text,tr);
      const btn=h("button","btn sm","try it",h("td",null,null,tr));btn.type="button";
      btn.addEventListener("click",()=>{setMix(A.id,B.id,o);$("#mixer").scrollIntoView({behavior:"smooth",block:"start"});});
    }
  });
  count.textContent=known+" of the "+total+" mixes land exactly on something already known. The other "+(total-known)+" make something new.";
})();

/* ---------- primes in the 1010 inverted by 1null1 family ---------- */
// Worked out ahead of time by tools/wagstaff_search.py: the odd powers p up to MAX_P for which
// (2^p + 1) / 3 is prime.
const WAG={max:20000,p:[3,5,7,11,13,17,19,23,31,43,61,79,101,127,167,191,199,313,347,701,1709,2617,3539,5807,10501,10691,11279,12391,14479],bigDigits:4359};
(function(){
  const list=$("#wagList");if(!list)return;
  const fmt=n=>n.toLocaleString("en-US");
  $("#wagLede").textContent="Up to the power "+fmt(WAG.max)+", "+WAG.p.length+" give a prime. Only prime powers can work, so those are the ones I tested. The biggest is "+fmt(WAG.bigDigits)+" digits long. The powers that work:";
  list.textContent=WAG.p.map(fmt).join(", ");
  // The odd rows of the same mix (7, 27, 107, 427...), from tools/odd_thread_search.py:
  // every odd row up to ODD.max, and the rows that turned out prime.
  const ODD={max:20001,rows:[3,7,13,25,31,37,73,145,163,169,235,1045,2047,2167,2413,7351,13339,15007],bigDigits:4518};
  const ol=$("#oddList");if(!ol)return;
  $("#oddLede").textContent="I tested every odd row up to "+fmt(ODD.max)+". "+ODD.rows.length+" are prime. The biggest is "+fmt(ODD.bigDigits)+" digits long. The rows that work:";
  ol.textContent=ODD.rows.map(fmt).join(", ");
  $("#mixTotal").textContent="Even and odd rows together, that's "+(WAG.p.length+ODD.rows.length)+" primes in the first "+fmt(ODD.max)+" rows. The 67s have 34 in their first 20,000 and the 97s have 25, so this is the richest family on the site.";
})();
})();
