// The Gap of 3: binary strings read with place k worth 3(k+1). Value 3W where W is the sum of
// (k+1) over the set bits; the spellings of a value are the partitions of W into distinct parts.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
const NS="http://www.w3.org/2000/svg";
const el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.append(e);return e;};
const span=(cls,txt)=>{const s=document.createElement("span");if(cls)s.className=cls;s.textContent=txt;return s;};

// Miller-Rabin, deterministic below 3.3e24 with these bases
const BASES=[2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n,41n];
function modpow(b,e,m){ let r=1n; b%=m; while(e>0n){ if(e&1n) r=r*b%m; b=b*b%m; e>>=1n; } return r; }
function isPrimeB(n){
  if(n<2n) return false;
  for(const p of BASES){ if(n===p) return true; if(n%p===0n) return false; }
  let d=n-1n, s=0; while(!(d&1n)){ d>>=1n; s++; }
  outer: for(const a of BASES){ let x=modpow(a,d,n); if(x===1n||x===n-1n) continue;
    for(let i=1;i<s;i++){ x=x*x%n; if(x===n-1n) continue outer; } return false; }
  return true;
}
const SMALL=1<<20, comp=new Uint8Array(SMALL); comp[0]=comp[1]=1;
for(let i=2;i*i<SMALL;i++) if(!comp[i]) for(let j=i*i;j<SMALL;j+=i) comp[j]=1;
const isPrime=v=>v<SMALL?!comp[v]:isPrimeB(BigInt(v));

const QMAX=200, q=new Array(QMAX+1).fill(0); q[0]=1;
for(let part=1;part<=QMAX;part++) for(let t=QMAX;t>=part;t--) q[t]+=q[t-part];
function spellings(w,limit){ const out=[];
  (function rec(rem,maxPart,acc){ if(out.length>=limit) return; if(rem===0){ out.push(acc); return; }
    for(let m=1;m<maxPart&&m<=rem;m++){ if(m*(m+1)/2<rem) continue; rec(rem-m,m,acc+Math.pow(2,m-1)); if(out.length>=limit) return; } })(w,w+1,0);
  return out; }
const isP2=x=>x>=1&&Number.isInteger(Math.log2(x))&&Math.pow(2,Math.round(Math.log2(x)))===x;
function slots(x){ const t=[];
  if(isP2(x)) t.push(["p2","power of 2"]);
  if(x>2&&isP2(x-1)) t.push(["f","2^"+Math.log2(x-1)+" + 1"]);
  if(x>6&&isP2(x-3)) t.push(["s67","2^"+Math.log2(x-3)+" + 3"]);
  if(x>3&&(x-1)%3===0&&isP2((x-1)/3)) t.push(["s97","3·2^"+Math.log2((x-1)/3)+" + 1"]);
  return t; }
function slotEls(x,into){ slots(x).forEach(([c,t])=>{ const s=span("slot "+c,""); const parts=t.split("^"); if(parts.length===2){ const m=parts[1].match(/^(\d+)(.*)$/); s.append(parts[0]); const sup=document.createElement("sup"); sup.textContent=m[1]; s.append(sup, m[2]); } else s.textContent=t; into.append(s); }); }

// ---------- open a group ----------
function num(v){ v=String(v).replace(/[\s,_]/g,""); return /^\d{1,4}$/.test(v)?Number(v):null; }
function showGroup(){
  const v=num($("gv").value), head=$("ghead"), top=$("gtop"), all=$("gall");
  top.textContent=""; all.textContent="";
  if(v===null) return;
  if(v%3!==0||v<3){ head.textContent=v+" isn't a multiple of 3, so no string is worth it. Every value in this system is a multiple of 3."; return; }
  const w=v/3; if(w>QMAX){ head.textContent="Pick a value up to "+(3*QMAX)+"."; return; }
  const cnt=q[w], LIM=400, list=spellings(w,Math.min(cnt,20000));
  const odd=list.filter(x=>x%2), primes=list.filter(x=>isPrime(x));
  head.textContent="Value "+v+": "+fmt(cnt)+(cnt===1?" spelling, ":" spellings, ")+fmt(cnt>20000?NaN:odd.length)+" odd, "+(cnt>20000?"too many to test":fmt(primes.length)+(primes.length===1?" prime.":" primes."));
  const desc=list.slice().sort((a,b)=>b-a).slice(0,8);
  top.innerHTML="<thead><tr><th>Rank</th><th>Binary</th><th>Number</th><th>Slot</th></tr></thead>";
  const tb=document.createElement("tbody");
  desc.forEach((x,i)=>{ const tr=document.createElement("tr"); const pr=isPrime(x);
    tr.innerHTML="<td class='mono'>"+(i+1)+"</td><td class='mono'>"+x.toString(2)+"</td><td class='mono"+(pr?" prime":"")+"'>"+fmt(x)+(pr?" prime":"")+"</td><td></td>";
    slotEls(x,tr.lastChild); tb.append(tr); });
  top.append(tb);
  list.slice(0,LIM).forEach(x=>{ const s=span(isPrime(x)?"pr":"",x.toString(2)); s.title=fmt(x); all.append(s); });
  if(cnt>LIM) all.append(span("","… and "+fmt(cnt-LIM)+" more"));
}
$("gv").addEventListener("input",showGroup);
[9,12,15,18,21,24,27,30,42,45,54].forEach(v=>{ const b=document.createElement("button"); b.type="button"; b.textContent=v; b.addEventListener("click",()=>{ $("gv").value=v; showGroup(); }); $("gchips").append(b); });

// ---------- slot families ----------
function famButton(label,sub,val,into){ const b=document.createElement("button"); b.type="button"; b.innerHTML=label+" <small>→ "+val+"</small>"; b.title=sub;
  b.addEventListener("click",()=>{ $("gv").value=val; showGroup(); $("h-group").scrollIntoView({behavior:"smooth"}); }); into.append(b); }
[[1,3],[2,5],[4,17],[8,257],[16,65537]].forEach(([k,f])=>famButton(fmt(f),"2^"+k+" + 1",3*(k+2),$("famF")));
for(let n=2;n<=64;n++){ const x=(1n<<BigInt(n))+3n; if(isPrimeB(x)) famButton("n = "+n, x.toString(), 3*(n+4), $("fam67")); }
for(let n=1;n<=64;n++){ const x=3n*(1n<<BigInt(n))+1n; if(isPrimeB(x)) famButton("n = "+n, x.toString(), 6*(n+2), $("fam97")); }

// ---------- every group up to 120 ----------
const rows=[];
for(let w=1;w<=40;w++){ const list=spellings(w,1e6); const odd=list.filter(x=>x%2); const cand=odd.filter(x=>x%3!==0); const pr=list.filter(x=>isPrime(x));
  rows.push({w,v:3*w,q:list.length,odd:odd.length,cand:cand.length,pr}); }
(function(){
  const svg=$("share").querySelector("svg"), Wd=900,H=280,ml=54,mr=12,mt=14,mb=40;
  svg.setAttribute("viewBox","0 0 "+Wd+" "+H);
  const R=rows.filter(r=>r.w>=4), y=v=>mt+(H-mt-mb)*(1-v), bw=(Wd-ml-mr)/R.length, ax=el("g",{class:"ax"},svg);
  for(let t=0;t<=1.0001;t+=0.25){ el("line",{class:"gridl",x1:ml,x2:Wd-mr,y1:y(t),y2:y(t)},ax); const tx=el("text",{x:ml-6,y:y(t)+4,"text-anchor":"end"},ax); tx.textContent=Math.round(t*100)+"%"; }
  const bars=[];
  R.forEach((r,i)=>{ const sh=r.cand?r.pr.length/r.cand:0, x=ml+i*bw;
    bars.push(el("rect",{class:"hb"+(r.w%3===0?" z9":""),x:x+bw*.15,y:y(sh),width:bw*.7,height:Math.max(1,y(0)-y(sh)),rx:3},svg));
    if(r.v%9===0){ const tx=el("text",{x:x+bw/2,y:H-mb+18,"text-anchor":"middle"},ax); tx.textContent=r.v; } });
  const xl=el("text",{x:ml+(Wd-ml-mr)/2,y:H-6,"text-anchor":"middle"},ax); xl.textContent="value";
  const hit=el("rect",{x:ml,y:mt,width:Wd-ml-mr,height:H-mt-mb,fill:"transparent"},svg); let cur=null;
  const move=e=>{ const b=svg.getBoundingClientRect(), x=(e.clientX-b.left)*Wd/b.width, i=Math.max(0,Math.min(R.length-1,Math.floor((x-ml)/bw))), r=R[i];
    if(cur) cur.classList.remove("hot"); cur=bars[i]; cur.classList.add("hot");
    $("sout").textContent="Value "+r.v+(r.v%9===0?" (a multiple of 9)":"")+": "+r.pr.length+" of "+r.cand+" candidate spellings are prime ("+Math.round(100*r.pr.length/Math.max(1,r.cand))+"%), out of "+fmt(r.q)+" spellings."; };
  hit.addEventListener("pointermove",move); hit.addEventListener("pointerdown",move);
  const tb=$("gtbl"); tb.innerHTML="<thead><tr><th>Value</th><th>Spellings</th><th>Candidates</th><th>Primes</th><th>The primes</th></tr></thead>";
  const body=document.createElement("tbody");
  rows.forEach(r=>{ const tr=document.createElement("tr"); tr.style.cursor="pointer"; tr.tabIndex=0;
    const shown=r.pr.slice(0,8).map(fmt).join(", ")+(r.pr.length>8?", …":"");
    tr.innerHTML="<th>"+r.v+"</th><td class='mono'>"+fmt(r.q)+"</td><td class='mono'>"+r.cand+"</td><td class='mono'>"+r.pr.length+"</td><td class='mono'>"+(shown||"<span class='muted'>none</span>")+"</td>";
    const go=()=>{ $("gv").value=r.v; showGroup(); $("h-group").scrollIntoView({behavior:"smooth"}); };
    tr.addEventListener("click",go); tr.addEventListener("keydown",e=>{ if(e.key==="Enter") go(); });
    body.append(tr); });
  tb.append(body);
})();

// ---------- leans with 12 and with 13 ----------
(function(){
  const D=window.GAP3, box=$("leans");
  D.systems.forEach(sy=>sy.by.forEach(r=>{
    const pk=r.m===9?"skip7":"skip5", qn=r.m===9?7:5;
    const dp=r.primes.map((x,i)=>(x-r.odd[i])*100), dn=r[pk].map((x,i)=>(x-r.odd[i])*100);
    const lim=Math.max(...dp.map(Math.abs),...dn.map(Math.abs))*1.25;
    const card=document.createElement("div"); card.className="mini"; card.style.cursor="default";
    const t=document.createElement("b"); t.textContent="3, 6, 9, "+sy.name+": value by "+r.m; card.append(t);
    const Wd=260,H=150,ml=46,mr=6,mt=8,mb=22, svg=el("svg",{viewBox:"0 0 "+Wd+" "+H,role:"img","aria-label":"Primes' lean by "+r.m+" with 3, 6, 9, "+sy.name+", next to the prediction from skipping multiples of "+qn},card);
    const y=v=>mt+(H-mt-mb)*(0.5-v/(2*lim)), k=r.rem.length, bw=(Wd-ml-mr)/k, ax=el("g",{class:"ax"},svg);
    const tk=+(lim/1.25).toPrecision(1);
    [-tk,0,tk].forEach(v=>{ el("line",{class:v?"gridl":"zero",x1:ml,x2:Wd-mr,y1:y(v),y2:y(v)},ax); const tx=el("text",{x:ml-4,y:y(v)+4,"text-anchor":"end"},ax); tx.textContent=(v>0?"+":"")+v; });
    r.rem.forEach((rm,i)=>{ const x=ml+i*bw, y0=y(0), y1=y(dp[i]);
      el("rect",{class:"b-pr",x:x+bw*.18,y:Math.min(y0,y1),width:bw*.64,height:Math.max(1,Math.abs(y1-y0)),rx:3},svg);
      el("circle",{cx:x+bw/2,cy:y(dn[i]),r:4,class:"dot",stroke:"var(--panel)","stroke-width":2},svg);
      const tx=el("text",{x:x+bw/2,y:H-6,"text-anchor":"middle"},ax); tx.textContent=String(rm); });
    card.append(span("","primes lean "+r.lean.primes.toFixed(2)+" points, skipping "+qn+" predicts "+r.lean[pk].toFixed(2)));
    box.append(card);
  }));
})();

showGroup();
})();
