// The Death of Zero: read every 0 digit as 1, factor with that rule, and read binary strings
// with places worth 3, 6, 9, 12 (place k is worth 3(k+1)).
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
const NS="http://www.w3.org/2000/svg";
const el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.append(e);return e;};
const span=(cls,txt)=>{const s=document.createElement("span");if(cls)s.className=cls;s.textContent=txt;return s;};
const MAXIN=10000000;
const phi=n=>Number(String(n).replace(/0/g,"1"));
const mul=(a,b)=>phi(phi(a)*phi(b));
const zf=n=>!String(n).includes("0");
function marked(n,into){ // write n with its zeros shown as orange ones
  for(const c of String(n)) into.append(c==="0"?span("z1","1"):c);
}
function num(v){ v=String(v).replace(/[\s,_]/g,""); if(!/^\d{1,8}$/.test(v)) return null; const n=Number(v); return n>=0&&n<=MAXIN?n:null; }

// sieve once, up to 2^21
const SN=1<<21, comp=new Uint8Array(SN); comp[0]=comp[1]=1;
for(let i=2;i*i<SN;i++) if(!comp[i]) for(let j=i*i;j<SN;j+=i) comp[j]=1;
function isPrime(n){
  if(n<SN) return !comp[n];
  if(n%2===0) return false;
  for(let i=3;i*i<=n;i+=2) if(n%i===0) return false;
  return true;
}

// ---------- 1. the rule ----------
function line(k,parts){ const p=document.createElement("div"); p.append(span("k",k)); parts.forEach(x=>typeof x==="function"?x(p):p.append(x)); return p; }
function showMul(){
  const a=num($("ma").value), b=num($("mb").value), out=$("msteps"); if(a===null||b===null) return;
  out.textContent="";
  out.append(line("Read 0 as 1",[p=>marked(a,p)," × ",p=>marked(b,p)]));
  const pr=phi(a)*phi(b);
  out.append(line("Multiply",[fmt(phi(a))+" × "+fmt(phi(b))+" = ",String(pr)]));
  out.append(line("Read 0 as 1",[p=>marked(pr,p), zf(pr)?"  (no zeros, nothing to change)":""]));
}
["ma","mb"].forEach(id=>$(id).addEventListener("input",showMul));
[[100,10],[12,12],[0,0],[5,2],[25,4],[11,91]].forEach(([a,b])=>{const c=document.createElement("button");c.type="button";c.textContent=a+" × "+b;c.addEventListener("click",()=>{$("ma").value=a;$("mb").value=b;showMul();});$("mchips").append(c);});

function showGroup(){
  const a=num($("ga").value), b=num($("gb").value), c=num($("gc").value); if(a===null||b===null||c===null) return;
  const ab=mul(a,b), L=mul(ab,c), bc=mul(b,c), R=mul(a,bc), g=$("group"); g.textContent="";
  const box=(title,steps,val)=>{const d=document.createElement("div");d.className="box"+(L!==R?" bad":"");d.append(span("",title));const v=document.createElement("b");v.textContent=fmt(val);d.append(v,span("",steps));return d;};
  g.append(box("(a × b) × c",a+" × "+b+" → "+ab+", then × "+c+" → "+L,L));
  g.append(box("a × (b × c)",b+" × "+c+" → "+bc+", then "+a+" × "+bc+" → "+R,R));
  const v=document.createElement("div"); v.className="box"; v.append(span("",L===R?"Same answer this time.":"Different answers: the order matters."));
  g.append(v);
}
["ga","gb","gc"].forEach(id=>$(id).addEventListener("input",showGroup));

// ---------- 2. new primes up to 10,000 ----------
const LIM=10000, ways=new Map();
const Z=[]; for(let n=2;n<LIM*2;n++) if(zf(n)) Z.push(n);
for(let i=0;i<Z.length;i++){ const a=Z[i]; if(a*a>LIM*2) break;
  for(let j=i;j<Z.length;j++){ const b=Z[j], p=a*b; if(p>LIM*2) break; const m=phi(p); if(m<=LIM){ if(!ways.has(m)) ways.set(m,[]); ways.get(m).push([a,b,p]); } } }
const sys=[]; for(let m=2;m<=LIM;m++) if(zf(m)) sys.push(m);
const isNew=m=>!ways.has(m);
let nNew=0,nOld=0,nLost=0,nGain=0; const lost=[],gain=[];
sys.forEach(m=>{ const o=isPrime(m), w=isNew(m); if(o) nOld++; if(w) nNew++; if(o&&!w){nLost++; lost.push(m);} if(w&&!o){nGain++; gain.push(m);} });
const ps=$("pstats");
[[fmt(sys.length),"zero-free numbers from 2 to 10,000"],[fmt(nOld),"ordinary primes among them"],[fmt(nNew),"new primes"],[fmt(nLost),"ordinary primes that factor with the rule"],[fmt(nGain),"composites that become new primes"]].forEach(([v,t])=>{const d=document.createElement("div");d.className="stat";const b=document.createElement("b");b.textContent=v;d.append(b,span("",t));ps.append(d);});
const strip=$("pstrip");
sys.filter(m=>m<=400).forEach(m=>{ const o=isPrime(m), w=isNew(m), b=document.createElement("button"); b.type="button"; b.textContent=m;
  b.className=o&&w?"both":o?"lost":w?"gain":""; b.dataset.m=m;
  b.setAttribute("aria-label",m+": "+(o&&w?"prime both ways":o?"ordinary prime that factors with the rule":w?"new prime only":"composite both ways"));
  b.addEventListener("click",()=>{$("fnum").value=m;showFactor();}); strip.append(b); });
function ordFactor(n){ const f=[]; let x=n; for(let p=2;p*p<=x;p++) while(x%p===0){f.push(p);x/=p;} if(x>1) f.push(x); return f.join(" × "); }
function showFactor(){
  const m=num($("fnum").value), o=$("fout"); o.textContent="";
  document.querySelectorAll("#pstrip button").forEach(b=>b.classList.toggle("cur",+b.dataset.m===m));
  if(m===null||m<2) return;
  if(!zf(m)){ o.textContent=m+" has a 0 in it, so it isn't a number in this system: it reads as "+phi(m)+"."; return; }
  if(m>LIM){ o.textContent="Pick a number up to 10,000."; return; }
  const w=ways.get(m), op=isPrime(m);
  const head=document.createElement("div");
  head.textContent=m+(op?" is an ordinary prime":" = "+ordFactor(m)+" ordinarily")+". "+(w?"With the rule it factors "+w.length+(w.length===1?" way:":" ways:"):"With the rule it's a new prime: no two smaller zero-free numbers make it.");
  o.append(head);
  if(w){ const d=document.createElement("div"); d.className="facts2"; w.slice(0,40).forEach(([a,b,p])=>d.append(span("",a+" × "+b+(p!==m?" = "+p+" → "+m:"")))); if(w.length>40) d.append(span("","and "+(w.length-40)+" more")); o.append(d); }
}
$("fnum").addEventListener("input",showFactor);

// ---------- 3. binary ----------
function bij2(n){ let s=""; while(n>0){ const r=n%2||2; s=r+s; n=(n-r)/2; } return s; }
function showBin(){
  const n=num($("bnum").value), o=$("bout"); if(n===null||n<1) return; o.textContent="";
  const b=n.toString(2), f=b.replace(/0/g,"1"), fv=parseInt(f,2), z=bij2(n);
  const box=(t,v,s,bad)=>{const d=document.createElement("div");d.className="box"+(bad?" bad":"");d.append(span("",t));const x=document.createElement("b");x.textContent=v;d.append(x,span("",s));return d;};
  o.append(box("Binary",b,fmt(n)));
  const lo=1<<(b.length-1), hi=(1<<b.length)-1;
  o.append(box("Binary, 0 read as 1",f,"worth "+fmt(fv)+". Every number from "+fmt(lo)+" to "+fmt(hi)+" lands here.",fv!==n));
  o.append(box("Digits 1 and 2",z,"worth "+fmt(n)+" again. Nothing lost."));
}
$("bnum").addEventListener("input",showBin);

// ---------- 4. places worth 3, 6, 9, 12 ----------
const W=n=>{ let w=0,k=0; while(n>0){ if(n&1) w+=k+1; n=Math.floor(n/2); k++; } return w; };
const QMAX=260, q=new Array(QMAX+1).fill(0); q[0]=1; // spellings = partitions into distinct parts
for(let part=1;part<=QMAX;part++) for(let t=QMAX;t>=part;t--) q[t]+=q[t-part];
function spellings(w,limit){ // binary values whose places (k+1) add to w, smallest first
  const out=[];
  function rec(rem,maxPart,acc){ // parts strictly below maxPart, choose largest first ascending
    if(out.length>=limit) return;
    if(rem===0){ out.push(acc); return; }
    for(let m=1;m<maxPart&&m<=rem;m++){
      if(m*(m+1)/2<rem) continue; // parts 1..m can't reach rem
      rec(rem-m,m,acc+Math.pow(2,m-1));
      if(out.length>=limit) return;
    }
  }
  rec(w,w+1,0);
  return out;
}
function showTri(n0){
  const n=n0!==undefined?n0:num($("tnum").value); if(n===null||n<1||n>=SN) return;
  const b=n.toString(2), L=b.length, w=W(n), tt=$("ttiles"); tt.textContent="";
  [...b].forEach((c,i)=>{ const k=L-1-i, t=document.createElement("div"); t.className="tile"+(c==="0"?" off":"");
    const dg=span("dg",c), pv=span("pv"+(c==="1"?" v3":""),String(3*(k+1))); t.append(dg,pv); tt.append(t); });
  const s=$("tsum"); s.textContent="";
  const used=[...b].map((c,i)=>c==="1"?3*(L-i):0).filter(x=>x);
  s.append(used.join(" + ")); s.append(span("m"," = ")); s.append(String(3*w));
  const cnt=q[w], show=200, list=spellings(w,show);
  let prs=0; list.forEach(v=>{ if(isPrime(v)) prs++; });
  $("tcount").textContent=fmt(n)+" is "+b+" in binary, worth "+(3*w)+" with the new places. "+fmt(cnt)+(cnt===1?" binary string spells ":" binary strings spell ")+(3*w)+(cnt<=show?", and "+prs+" of them "+(prs===1?"is":"are")+" prime.":". The first "+show+" are shown, and "+prs+" of those are prime.");
  const sp=$("tspell"); sp.textContent="";
  list.forEach(v=>{ const x=span((isPrime(v)?"pr":"")+(v===n?" me":""),v.toString(2)); x.title=fmt(v); sp.append(x); });
  document.querySelectorAll("#ftbl tbody tr").forEach(r=>r.classList.toggle("cur",+r.dataset.n===n));
}
$("tnum").addEventListener("input",()=>showTri());
[3,4,7,13,17,31,67,97,127].forEach(c=>{const x=document.createElement("button");x.type="button";x.textContent=c;x.addEventListener("click",()=>{$("tnum").value=c;showTri();});$("tchips").append(x);});

// ---------- 5. every prime below 2^21 ----------
const Wa=new Uint16Array(SN);
// W(n) = W(n>>1) + popcount(n>>1) + (n&1): shifting left moves every bit up one place
const pc=new Uint8Array(SN); for(let n=1;n<SN;n++) pc[n]=pc[n>>1]+(n&1);
for(let n=1;n<SN;n++) Wa[n]=Wa[n>>1]+pc[n>>1]+(n&1);
const byW=new Array(232).fill(0); let nP=0;
const lean={pr:[0,0,0],odd:[0,0,0],m7:[0,0,0]};
for(let n=3;n<SN;n+=2){ const r=Wa[n]%3; lean.odd[r]++; if(n%7===0) lean.m7[r]++; if(!comp[n]){ byW[Wa[n]]++; nP++; if(n>7) lean.pr[r]++; } }
byW[Wa[2]]++; nP++;
// histogram
(function(){
  const svg=$("hist").querySelector("svg"), Wd=900,H=300,ml=54,mr=12,mt=14,mb=40;
  svg.setAttribute("viewBox","0 0 "+Wd+" "+H);
  let lo=0,hi=231; while(!byW[lo]) lo++; while(!byW[hi]) hi--;
  const maxC=Math.max(...byW), bw=(Wd-ml-mr)/(hi-lo+1), y=v=>mt+(H-mt-mb)*(1-v/maxC);
  const ax=el("g",{class:"ax"},svg);
  const step=[100,200,500,1000,2000,5000,10000].find(v=>maxC/v<=6);
  for(let t=0;t<=maxC;t+=step){ el("line",{class:"gridl",x1:ml,x2:Wd-mr,y1:y(t),y2:y(t)},ax); const tx=el("text",{x:ml-6,y:y(t)+4,"text-anchor":"end"},ax); tx.textContent=fmt(t); }
  for(let w=lo;w<=hi;w++) if(w%20===0){ const tx=el("text",{x:ml+(w-lo+.5)*bw,y:H-mb+18,"text-anchor":"middle"},ax); tx.textContent=3*w; }
  const xl=el("text",{x:ml+(Wd-ml-mr)/2,y:H-6,"text-anchor":"middle"},ax); xl.textContent="value with places 3, 6, 9, 12 …";
  const bars=[];
  for(let w=lo;w<=hi;w++){ const r=el("rect",{class:"hb"+(w%3===0?" z9":""),x:ml+(w-lo)*bw+.5,y:y(byW[w]),width:Math.max(1,bw-1),height:Math.max(0,y(0)-y(byW[w])),rx:Math.min(2,bw/3)},svg); bars.push(r); }
  const hit=el("rect",{x:ml,y:mt,width:Wd-ml-mr,height:H-mt-mb,fill:"transparent"},svg);
  let cur=null;
  const move=e=>{ const pt=svg.getBoundingClientRect(), x=(e.clientX-pt.left)*Wd/pt.width; const w=Math.max(lo,Math.min(hi,lo+Math.floor((x-ml)/bw)));
    if(cur) cur.classList.remove("hot"); cur=bars[w-lo]; cur.classList.add("hot");
    $("hout").textContent="Value "+(3*w)+(w%3===0?" (a multiple of 9)":"")+": "+fmt(byW[w])+" primes land here, out of "+fmt(q[w])+" binary strings that spell it."; };
  hit.addEventListener("pointermove",move); hit.addEventListener("pointerdown",move);
  let pk=lo; for(let w=lo;w<=hi;w++) if(byW[w]>byW[pk]) pk=w;
  $("hout").textContent=fmt(nP)+" primes in all. The busiest value is "+(3*pk)+", with "+fmt(byW[pk])+" primes.";
})();
// lean chart
(function(){
  const svg=$("lean").querySelector("svg"), Wd=900,H=280,ml=54,mr=12,mt=24,mb=40;
  svg.setAttribute("viewBox","0 0 "+Wd+" "+H);
  const ser=[["pr","b-pr","primes"],["odd","b-odd","all odd numbers"],["m7","b-m7","odd multiples of 7"]];
  const share=k=>{const t=lean[k][0]+lean[k][1]+lean[k][2]; return lean[k].map(v=>v/t);};
  const S={}; ser.forEach(([k])=>S[k]=share(k));
  const maxV=0.6, y=v=>mt+(H-mt-mb)*(1-v/maxV), ax=el("g",{class:"ax"},svg);
  for(let t=0;t<=0.6001;t+=0.1){ el("line",{class:"gridl",x1:ml,x2:Wd-mr,y1:y(t),y2:y(t)},ax); const tx=el("text",{x:ml-6,y:y(t)+4,"text-anchor":"end"},ax); tx.textContent=Math.round(t*100)+"%"; }
  const gw=(Wd-ml-mr)/3, bw=gw/5;
  [0,1,2].forEach(r=>{
    const gx=ml+r*gw+bw; const lab=el("text",{x:ml+r*gw+gw/2,y:H-mb+20,"text-anchor":"middle"},ax); lab.textContent="leaves "+(3*r)+" by 9";
    ser.forEach(([k,cls],i)=>{ const v=S[k][r], x=gx+i*(bw+4); el("rect",{class:cls,x:x,y:y(v),width:bw,height:y(0)-y(v),rx:4},svg);
      const t=el("text",{class:"bl",x:x+bw/2,y:y(v)-6,"text-anchor":"middle"},svg); t.textContent=(v*100).toFixed(1)+"%"; });
  });
  el("line",{class:"zero",x1:ml,x2:Wd-mr,y1:y(1/3),y2:y(1/3)},svg);
  const tb=$("leantbl"); tb.innerHTML="<thead><tr><th>Below two million</th><th>leaves 0</th><th>leaves 3</th><th>leaves 6</th><th>count</th></tr></thead>";
  const body=document.createElement("tbody");
  ser.forEach(([k,,name])=>{ const tr=document.createElement("tr"), t=lean[k][0]+lean[k][1]+lean[k][2];
    tr.innerHTML="<th>"+name+(k==="pr"?" (after 7)":"")+"</th>"+lean[k].map(v=>"<td class='mono'>"+(100*v/t).toFixed(2)+"%</td>").join("")+"<td class='mono'>"+fmt(t)+"</td>"; body.append(tr); });
  tb.append(body);
})();
// first primes table
(function(){
  const tb=$("ftbl"); tb.innerHTML="<thead><tr><th>Prime</th><th>Binary</th><th>New value</th><th>Spellings</th><th>Prime spellings</th></tr></thead>";
  const body=document.createElement("tbody"); let c=0;
  for(let p=2;c<30;p++) if(!comp[p]){ c++;
    const w=W(p), list=spellings(w,100000); let k=0; list.forEach(v=>{ if(isPrime(v)) k++; });
    const tr=document.createElement("tr"); tr.dataset.n=p; tr.style.cursor="pointer"; tr.tabIndex=0;
    tr.innerHTML="<th>"+p+"</th><td class='mono'>"+p.toString(2)+"</td><td class='mono'>"+(3*w)+"</td><td class='mono'>"+fmt(q[w])+"</td><td class='mono'>"+k+"</td>";
    const go=()=>{ $("tnum").value=p; showTri(); $("h-369").scrollIntoView({behavior:"smooth"}); };
    tr.addEventListener("click",go); tr.addEventListener("keydown",e=>{ if(e.key==="Enter") go(); });
    body.append(tr); }
  tb.append(body);
})();

// ---------- 6. Mersenne leans ----------
(function(){
  const MS=[3,5,7]; let P=3;
  const chips=$("mmchips");
  MS.forEach(p=>{ const b=document.createElement("button"); b.type="button"; b.textContent=String((1<<p)-1); b.setAttribute("aria-pressed",p===P);
    b.addEventListener("click",()=>{ P=p; chips.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b)); const r=$("mm"); r.max=1<<p; if(+r.value>(1<<p)) r.value=1<<p; drawM(); }); chips.append(b); });
  function drawM(){
    const M=(1<<P)-1, m=+$("mm").value, v=M*m, b=v.toString(2).padStart(P,"0"), L=b.length, tt=$("mmtiles"); tt.textContent="";
    $("mmlab").textContent=M+" × "+m+" = "+fmt(v);
    [...b].forEach((c,i)=>{ const k=L-1-i, t=document.createElement("div"); t.className="tile"+(c==="0"?" off":"");
      const dg=span("dg",c); dg.style.borderColor=k<P?"var(--lg)":"var(--lo)"; if(c==="1"){ dg.style.background=k<P?"var(--lg)":"var(--lo)"; dg.style.color="var(--on-cat)"; }
      t.append(dg,span("pv",String(3*(k+1)))); tt.append(t); });
    let w=0; const used=[]; [...b].forEach((c,i)=>{ if(c==="1"){ const k=L-1-i; w+=k+1; used.push(3*(k+1)); } });
    const s=$("mmsum"); s.textContent="";
    s.append(used.join(" + ")); s.append(span("m"," = ")); s.append(String(3*w));
    s.append(span("m","  which leaves ")); s.append(String((3*w)%(3*P))); s.append(span("m"," by "+(3*P)));
  }
  $("mm").addEventListener("input",drawM); drawM();

  const D=window.MERSENNE, box=$("mers");
  D.rows.forEach(r=>{
    const p=r.p, even=1/p, dp=r.primes.map(x=>(x-even)*100), dn=r.nomult.map(x=>(x-even)*100);
    const lim=Math.max(...dp.map(Math.abs),...dn.map(Math.abs))*1.25||1;
    const card=document.createElement("div"); card.className="mini"; card.style.cursor="default";
    const t=document.createElement("b"); t.textContent=r.M+(r.M===2047?" = 23 × 89":"")+", value by "+(3*p); card.append(t);
    const Wd=260,H=150,ml=46,mr=6,mt=8,mb=22, svg=el("svg",{viewBox:"0 0 "+Wd+" "+H,role:"img","aria-label":"Primes' lean by "+(3*p)+" next to the prediction from skipping multiples of "+r.M},card);
    const y=v=>mt+(H-mt-mb)*(0.5-v/(2*lim)), bw=(Wd-ml-mr)/p, ax=el("g",{class:"ax"},svg);
    const tk=+(lim/1.25).toPrecision(1);
    [-tk,0,tk].forEach(v=>{ el("line",{class:v?"gridl":"zero",x1:ml,x2:Wd-mr,y1:y(v),y2:y(v)},ax); const tx=el("text",{x:ml-4,y:y(v)+4,"text-anchor":"end"},ax); tx.textContent=(v>0?"+":"")+v; });
    for(let i=0;i<p;i++){ const x=ml+i*bw, v=dp[i], y0=y(0), y1=y(v);
      el("rect",{class:"b-pr",x:x+bw*0.18,y:Math.min(y0,y1),width:bw*0.64,height:Math.max(1,Math.abs(y1-y0)),rx:3},svg);
      el("circle",{cx:x+bw/2,cy:y(dn[i]),r:4,class:"dot",stroke:"var(--panel)","stroke-width":2},svg);
      const tx=el("text",{x:x+bw/2,y:H-6,"text-anchor":"middle"},ax); tx.textContent=String(3*i); }
    const dev=a=>Math.max(...a.map(Math.abs)).toFixed(p>5?3:2);
    card.append(span("","primes lean "+dev(dp)+" points, skipping "+r.M+" predicts "+dev(dn)));
    box.append(card);
  });
})();

// ---------- 6b. why the Mersenne dots miss, and the fade ----------
(function(){
  const G=window.MERSGAP; if(!G) return;
  const sg=v=>(v>0?"+":v<0?"−":"")+Math.abs(v).toFixed(3);
  let cur=G.rows[0];
  const chips=$("gapchips"), tb=$("gaptbl"), sum=$("gapsum");
  function draw(){
    const r=cur, also=r.partners.length?" and "+r.partners.join(", "):"";
    tb.innerHTML="<thead><tr><th>Remainder by "+(3*r.p)+"</th><th>Primes</th><th>Skip "+r.M+" only (the dots)</th><th>Skip "+r.M+also+", thinned</th></tr></thead>";
    const body=document.createElement("tbody");
    r.primes.forEach((v,i)=>{ const tr=document.createElement("tr");
      tr.innerHTML="<th>"+(3*i)+"</th><td class='mono'>"+sg(v)+"</td><td class='mono'>"+sg(r.skip1[i])+"</td><td class='mono'>"+sg(r.skip2[i])+"</td>"; body.append(tr); });
    tb.append(body);
    sum.textContent="Points above or below an even share. Typical miss per bar: "+r.miss1.toFixed(3)+" for the dots, "+r.miss2.toFixed(3)+" for the last column. Wobble from counting "+fmt(G.primes)+" primes: "+r.noise.toFixed(3)+".";
  }
  G.rows.forEach(r=>{ const b=document.createElement("button"); b.type="button"; b.textContent=String(r.M); b.setAttribute("aria-pressed",r===cur);
    b.addEventListener("click",()=>{ cur=r; chips.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b)); draw(); }); chips.append(b); });
  draw();
  const ft=$("fadetbl");
  ft.innerHTML="<thead><tr><th>Odd numbers below</th>"+G.rows.map(r=>"<th>Skipping "+r.M+"</th>").join("")+"</tr></thead>";
  const fb=document.createElement("tbody");
  for(let b=8;b<G.fade_from+G.rows[0].fade.length;b+=3){ const tr=document.createElement("tr");
    tr.innerHTML="<th>2<sup>"+b+"</sup></th>"+G.rows.map(r=>"<td class='mono'>"+r.fade[b-G.fade_from].toFixed(r.p>5?3:2)+"</td>").join(""); fb.append(tr); }
  ft.append(fb);
})();

// ---------- binary next to 3, 6, 9, 12 ----------
(function(){
  const tb=$("vstbl"); tb.innerHTML="<thead><tr><th>Number</th><th>Binary</th><th>Worth in binary</th><th>Worth with 3, 6, 9, 12</th><th>Other strings worth the same</th></tr></thead>";
  const body=document.createElement("tbody");
  for(let n=1;n<=16;n++){
    const w=W(n), others=spellings(w,50).filter(v=>v!==n);
    const tr=document.createElement("tr"); tr.dataset.n=n; tr.style.cursor="pointer"; tr.tabIndex=0;
    tr.innerHTML="<th>"+n+"</th><td class='mono'>"+n.toString(2)+"</td><td class='mono'>"+n+"</td><td class='mono'>"+(3*w)+"</td><td class='mono'>"+(others.length?others.map(v=>v.toString(2)+" ("+v+")").join(", "):"<span class='muted'>none</span>")+"</td>";
    const go=()=>{ $("tnum").value=n; showTri(); $("h-369").scrollIntoView({behavior:"smooth"}); };
    tr.addEventListener("click",go); tr.addEventListener("keydown",e=>{ if(e.key==="Enter") go(); });
    body.append(tr);
  }
  tb.append(body);
  const svg=$("vschart").querySelector("svg"), Wd=900,H=280,ml=54,mr=12,mt=14,mb=40, WM=30;
  svg.setAttribute("viewBox","0 0 "+Wd+" "+H);
  const maxC=q[WM], y=v=>mt+(H-mt-mb)*(1-v/maxC), bw=(Wd-ml-mr)/WM, ax=el("g",{class:"ax"},svg);
  const step=[50,100,200,500,1000].find(v=>maxC/v<=6);
  for(let t=0;t<=maxC;t+=step){ el("line",{class:"gridl",x1:ml,x2:Wd-mr,y1:y(t),y2:y(t)},ax); const tx=el("text",{x:ml-6,y:y(t)+4,"text-anchor":"end"},ax); tx.textContent=fmt(t); }
  const bars=[];
  for(let w=1;w<=WM;w++){ const x=ml+(w-1)*bw;
    bars.push(el("rect",{class:"hb",x:x+bw*.15,y:y(q[w]),width:bw*.7,height:Math.max(1,y(0)-y(q[w])),rx:3},svg));
    if(w%3===0){ const tx=el("text",{x:x+bw/2,y:H-mb+18,"text-anchor":"middle"},ax); tx.textContent=3*w; } }
  el("line",{x1:ml,x2:Wd-mr,y1:y(1),y2:y(1),stroke:"var(--lo)","stroke-width":2},svg);
  const bl=el("text",{class:"bl",x:ml+6,y:y(1)-6},svg); bl.textContent="binary: always 1";
  const xl=el("text",{x:ml+(Wd-ml-mr)/2,y:H-6,"text-anchor":"middle"},ax); xl.textContent="value";
  const hit=el("rect",{x:ml,y:mt,width:Wd-ml-mr,height:H-mt-mb,fill:"transparent"},svg); let cur=null;
  const move=e=>{ const r=svg.getBoundingClientRect(), x=(e.clientX-r.left)*Wd/r.width, w=Math.max(1,Math.min(WM,1+Math.floor((x-ml)/bw)));
    if(cur) cur.classList.remove("hot"); cur=bars[w-1]; cur.classList.add("hot");
    $("vsout").textContent="Value "+(3*w)+": "+fmt(q[w])+(q[w]===1?" spelling":" spellings")+" with 3, 6, 9, 12. In binary, every number has 1."; };
  hit.addEventListener("pointermove",move); hit.addEventListener("pointerdown",move);
})();

// ---------- places worth 3, 6, 9, 13 (every number ending in 3, 6 or 9) ----------
(function(){
  const LIM=600, P=[]; for(let k=1;;k++){ const v=3*k+Math.floor((k-1)/3); if(v>LIM) break; P.push(v); }
  const c=new Array(LIM+1).fill(0); c[0]=1; for(const v of P) for(let t=LIM;t>=v;t--) c[t]+=c[t-v];
  const plain=v=>v%3===0&&v/3<=QMAX?q[v/3]:0;
  const W13=n=>{ let w=0,k=0; while(n>0){ if(n&1) w+=P[k]; n=Math.floor(n/2); k++; } return w; };
  function spell13(v,cap){ const out=[]; (function rec(i,rem,acc){ if(out.length>=cap) return; if(rem===0){ out.push(acc); return; }
      for(let j=i;j>=0;j--) if(P[j]<=rem){ rec(j-1,rem-P[j],acc+Math.pow(2,j)); if(out.length>=cap) return; } })(P.findIndex(x=>x>v)<0?P.length-1:P.findIndex(x=>x>v)-1,v,0);
    return out.sort((a,b)=>a-b); }
  const tb=$("v13tbl"); tb.innerHTML="<thead><tr><th>Number</th><th>Binary</th><th>Worth in binary</th><th>Worth with 3, 6, 9, 13</th><th>Other strings worth the same</th></tr></thead>";
  const body=document.createElement("tbody");
  for(let n=1;n<=16;n++){ const w=W13(n), others=spell13(w,50).filter(v=>v!==n), tr=document.createElement("tr");
    tr.innerHTML="<th>"+n+"</th><td class='mono'>"+n.toString(2)+"</td><td class='mono'>"+n+"</td><td class='mono'>"+w+"</td><td class='mono'>"+(others.length?others.map(v=>v.toString(2)+" ("+v+")").join(", "):"<span class='muted'>none</span>")+"</td>";
    body.append(tr); }
  tb.append(body);
  const never=[]; for(let t=1;t<=LIM;t++) if(!c[t]) never.push(t);
  const last=never[never.length-1], tens=never.filter(t=>t%10===0), s50=spell13(50,5).map(b=>{ const ps=[]; for(let k=0;k<P.length;k++) if(Math.floor(b/Math.pow(2,k))%2) ps.push(P[k]); return ps.join(" + "); });
  $("v13never").textContent="Only "+never.length+" values can't be made at all: "+never.join(", ")+". Among them are "+tens.join(", ")+": every ten up to "+tens[tens.length-1]+", and "+last+" is the last missing value of all. From "+(last+1)+" on every value has a spelling (checked to "+fmt(LIM)+"). The first ten to exist is 50, with "+c[50]+" spellings: "+s50.join(" and ")+".";
  $("v13cmp").textContent="The places grow a little faster than 3, 6, 9, 12, so each value has fewer ways. 30: "+fmt(plain(30))+" spellings with 3, 6, 9, 12 and "+fmt(c[30])+" here. 120: "+fmt(plain(120))+" against "+fmt(c[120])+". 300: "+fmt(plain(300))+" against "+fmt(c[300])+". But 3, 6, 9, 12 only ever makes multiples of 3, so 100, 200 and 500 have "+fmt(c[100])+", "+fmt(c[200])+" and "+fmt(c[500])+" spellings here and none there.";
  const svg=$("v13chart").querySelector("svg"), Wd=900,H=290,ml=54,mr=12,mt=14,mb=52, VM=100;
  svg.setAttribute("viewBox","0 0 "+Wd+" "+H);
  const maxC=Math.max(...c.slice(1,VM+1)), y=v=>mt+(H-mt-mb)*(1-Math.sqrt(v/maxC)), bw=(Wd-ml-mr)/VM, ax=el("g",{class:"ax"},svg);
  [0,1,5,20,50,100,200].filter(t=>t<=maxC).forEach(t=>{ el("line",{class:"gridl",x1:ml,x2:Wd-mr,y1:y(t),y2:y(t)},ax); const tx=el("text",{x:ml-6,y:y(t)+4,"text-anchor":"end"},ax); tx.textContent=fmt(t); });
  const bars=[];
  for(let t=1;t<=VM;t++){ const x=ml+(t-1)*bw;
    bars.push(el("rect",{class:"hb",x:x+bw*.15,y:y(c[t]),width:bw*.7,height:c[t]?Math.max(1,y(0)-y(c[t])):0,rx:2},svg));
    if(!c[t]){ const cx=x+bw/2, cy=y(0)+9, r=3.2, col=t%10===0?"var(--lo)":"var(--muted)";
      el("line",{x1:cx-r,y1:cy-r,x2:cx+r,y2:cy+r,stroke:col,"stroke-width":t%10===0?2.2:1.4},svg); el("line",{x1:cx-r,y1:cy+r,x2:cx+r,y2:cy-r,stroke:col,"stroke-width":t%10===0?2.2:1.4},svg); }
    if(t%10===0){ const tx=el("text",{x:x+bw/2,y:H-mb+30,"text-anchor":"middle"},ax); tx.textContent=t; } }
  const xl=el("text",{x:ml+(Wd-ml-mr)/2,y:H-6,"text-anchor":"middle"},ax); xl.textContent="value";
  const hit=el("rect",{x:ml,y:mt,width:Wd-ml-mr,height:H-mt-mb+16,fill:"transparent"},svg); let cur=null;
  const move=e=>{ const r=svg.getBoundingClientRect(), x=(e.clientX-r.left)*Wd/r.width, t=Math.max(1,Math.min(VM,1+Math.floor((x-ml)/bw)));
    if(cur) cur.classList.remove("hot"); cur=bars[t-1]; cur.classList.add("hot");
    $("v13out").textContent="Value "+t+": "+(c[t]?fmt(c[t])+(c[t]===1?" spelling":" spellings"):"can't be made")+" with 3, 6, 9, 13; "+(plain(t)?fmt(plain(t))+" with 3, 6, 9, 12.":"none with 3, 6, 9, 12.")+(t%10===0&&!c[t]?" A ten: none of them exist until 50.":""); };
  hit.addEventListener("pointermove",move); hit.addEventListener("pointerdown",move);
})();

showMul(); showGroup(); showFactor(); showBin(); showTri();
})();
