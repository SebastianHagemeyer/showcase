// The 369: binary strings read with place k worth 3(k+1), with optional bumps (+1 on a place).
// Lean among multiples of a prime q = product over places of sin or cos of half the place's dial angle.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
const NS="http://www.w3.org/2000/svg";
const el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.append(e);return e;};
const span=(cls,txt)=>{const s=document.createElement("span");if(cls)s.className=cls;s.textContent=txt;return s;};
const D=window.T369;
const SYS=D.rows.map(r=>r.key);
const bumped=(key,k)=>key==="none"?false:key==="once"?k===3:(k+1)%Number(key)===0;
const place=(key,k)=>3*(k+1)+(bumped(key,k)?1:0);
const label=key=>key==="none"?"no bumps":key==="once"?"one bump (13)":"every "+key;
let KEY="once", Q=5;

// ---------- build ----------
function reach(key,limit){ // which totals up to limit can be made, and one way to make each
  const how=new Map([[0,[]]]);
  for(let k=0;k<16;k++){ const v=place(key,k); if(v>limit) break;
    for(const [t,parts] of [...how]) if(t+v<=limit&&!how.has(t+v)) how.set(t+v,[...parts,v]); }
  return how; }
function drawBuild(){
  document.querySelectorAll("#schips button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===KEY));
  document.querySelectorAll("#alltbl tbody tr").forEach(r=>r.classList.toggle("cur",r.dataset.k===KEY));
  const box=$("rungs"); box.textContent="";
  for(let k=0;k<12;k++){ const v=place(key(),k), d=document.createElement("div"); d.className="rung"+(v%2?" odd":"")+(bumped(KEY,k)?" bump":"");
    const b=document.createElement("b"); b.textContent=v; d.append(b,span("",fmt(Math.pow(2,k))+"'s")); box.append(d); }
  const how=reach(KEY,40), ten=how.get(10), miss=[]; for(let t=1;t<=40&&miss.length<10;t++) if(!how.has(t)) miss.push(t);
  $("ten").textContent=(ten?"10 can be made here: "+ten.join(" + ")+". This one doesn't kill the 10.":"10 can't be made here. This one kills the 10.")+" The smallest numbers it can't make: "+miss.join(", ")+".";
  const r=D.rows.find(x=>x.key===KEY), st=$("sstats"); st.textContent="";
  const tile=(v,t)=>{ const d=document.createElement("div"); d.className="stat"; const b=document.createElement("b"); b.textContent=v; d.append(b,span("",t)); st.append(d); };
  ["2","3"].forEach(m=>{ const x=r.by[m], name=m==="2"?"odd and even lean in the primes":"lean by 3 in the primes";
    tile(x.lean<0.1?"level":x.lean.toFixed(2)+" pts",name);
    tile(x.lean<0.1?"–":x.driver?String(x.driver):"unclear",x.lean<0.1?"nothing to drive":x.driver?"its driver (skipping it predicts "+x.predicts.toFixed(2)+")":"no single prime explains it"); });
  $("snote").textContent="Measured on the "+fmt(D.primes)+" primes from 4,097 to 2^"+D.bits+". Below 0.1 points counts as level.";
  drawTrig();
}
const key=()=>KEY;

// ---------- trig ----------
const C=(re,im)=>({re,im}), mulc=(a,b)=>C(a.re*b.re-a.im*b.im,a.re*b.im+a.im*b.re), addc=(a,b)=>C(a.re+b.re,a.im+b.im), cis=t=>C(Math.cos(t),Math.sin(t));
const powmod=(b,e,m)=>{ let r=1; b%=m; while(e>0){ if(e&1) r=r*b%m; b=b*b%m; e>>=1; } return r; };
function evenShare(q,L){ // exact: odd multiples of q with up to L bits, share with an even value
  let num=C(0,0), den=C(0,0);
  for(let j=0;j<q;j++){ let pn=mulc(C(place(KEY,0)%2?-1:1,0),cis(2*Math.PI*j/q)), pd=cis(2*Math.PI*j/q);
    for(let k=1;k<L;k++){ const w=cis(2*Math.PI*j*powmod(2,k,q)/q); pn=mulc(pn,addc(C(1,0),mulc(C(place(KEY,k)%2?-1:1,0),w))); pd=mulc(pd,addc(C(1,0),w)); }
    num=addc(num,pn); den=addc(den,pd); }
  return 50+50*num.re/den.re; }
function factors(q,L,j){ const f=[]; for(let k=1;k<L;k++){ const a=Math.PI*j*powmod(2,k,q)/q, odd=place(KEY,k)%2===1; f.push({k,odd,r:powmod(2,k,q)*j%q,v:Math.abs(odd?Math.sin(a):Math.cos(a))}); } return f; }
function drawTrig(){
  document.querySelectorAll("#qchips button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.q===Q));
  const L=+$("len").value, q=Q; $("lenlab").textContent=L+" bits";
  let best=1,bm=-1; for(let j=1;j<q;j++){ const m=factors(q,L,j).reduce((p,x)=>p*x.v,1); if(m>bm){ bm=m; best=j; } }
  const F=factors(q,L,best), svg=$("trig").querySelector("svg"), Wd=900,H=280,ml=54,mr=12,mt=14,mb=40;
  svg.textContent=""; svg.setAttribute("viewBox","0 0 "+Wd+" "+H);
  const y=v=>mt+(H-mt-mb)*(1-v), bw=(Wd-ml-mr)/F.length, ax=el("g",{class:"ax"},svg);
  for(let t=0;t<=1.0001;t+=0.25){ el("line",{class:"gridl",x1:ml,x2:Wd-mr,y1:y(t),y2:y(t)},ax); const tx=el("text",{x:ml-6,y:y(t)+4,"text-anchor":"end"},ax); tx.textContent=t.toFixed(2); }
  const bars=[], run=[]; let p=1;
  F.forEach((f,i)=>{ const x=ml+i*bw; p*=f.v; run.push(p);
    bars.push(el("rect",{class:f.odd?"fb-sin":"fb-cos",x:x+bw*.15,y:y(f.v),width:bw*.7,height:Math.max(1,y(0)-y(f.v)),rx:Math.min(3,bw/4)},svg));
    if(F.length<=24||i%2===0){ const tx=el("text",{x:x+bw/2,y:H-mb+16,"text-anchor":"middle"},ax); tx.textContent=place(KEY,f.k); } });
  el("path",{class:"prodline",d:run.map((v,i)=>(i?"L":"M")+(ml+(i+.5)*bw).toFixed(1)+" "+y(v).toFixed(1)).join(" ")},svg);
  const xl=el("text",{x:ml+(Wd-ml-mr)/2,y:H-6,"text-anchor":"middle"},ax); xl.textContent="place value";
  const hit=el("rect",{x:ml,y:mt,width:Wd-ml-mr,height:H-mt-mb,fill:"transparent"},svg); let cur=null;
  const move=e=>{ const b=svg.getBoundingClientRect(), x=(e.clientX-b.left)*Wd/b.width, i=Math.max(0,Math.min(F.length-1,Math.floor((x-ml)/bw))), f=F[i];
    if(cur) cur.classList.remove("hot"); cur=bars[i]; cur.classList.add("hot");
    $("trigout").textContent="The place worth "+place(KEY,f.k)+" sits at "+f.r+"/"+q+" of a turn. It's "+(f.odd?"odd, so it gives the sine":"even, so it gives the cosine")+" of half that: "+f.v.toFixed(3)+". Product so far: "+run[i].toExponential(2)+"."; };
  hit.addEventListener("pointermove",move); hit.addEventListener("pointerdown",move);
  $("trigout").textContent="Dial of "+q+", "+label(KEY)+": "+F.filter(f=>f.odd).length+" sines and "+F.filter(f=>!f.odd).length+" cosines multiply to "+bm.toExponential(2)+". Move along the chart to read each one.";
  const sh=evenShare(q,L);
  $("trigres").textContent=sh.toFixed(2)+"% of the odd multiples of "+q+" with up to "+L+" bits have an even value.";
}
$("len").addEventListener("input",drawTrig);

// ---------- chips and tables ----------
SYS.forEach(k=>{ const b=document.createElement("button"); b.type="button"; b.textContent=label(k); b.dataset.k=k; b.addEventListener("click",()=>{ KEY=k; drawBuild(); }); $("schips").append(b); });
[3,5,7,17,31].forEach(q=>{ const b=document.createElement("button"); b.type="button"; b.textContent="dial of "+q; b.dataset.q=q; b.addEventListener("click",()=>{ Q=q; drawTrig(); }); $("qchips").append(b); });
(function(){
  const tb=$("alltbl"); tb.innerHTML="<thead><tr><th>Bumps</th><th>Places</th><th>Odd and even lean</th><th>Driver</th><th>Lean by 3</th><th>Driver</th></tr></thead>";
  const body=document.createElement("tbody");
  D.rows.forEach(r=>{ const tr=document.createElement("tr"); tr.dataset.k=r.key; tr.style.cursor="pointer"; tr.tabIndex=0;
    const pl=[]; for(let k=0;k<8;k++) pl.push(place(r.key,k));
    const cell=x=>x.lean<0.1?"<td class='mono muted'>level</td><td class='mono muted'>–</td>":"<td class='mono'>"+x.lean.toFixed(2)+"</td><td class='mono'>"+(x.driver?x.driver+" <span class='muted'>("+x.predicts.toFixed(2)+")</span>":"unclear")+"</td>";
    tr.innerHTML="<th>"+label(r.key)+"</th><td class='mono'>"+pl.join(", ")+"</td>"+cell(r.by["2"])+cell(r.by["3"]);
    const go=()=>{ KEY=r.key; drawBuild(); $("h-build").scrollIntoView({behavior:"smooth"}); };
    tr.addEventListener("click",go); tr.addEventListener("keydown",e=>{ if(e.key==="Enter") go(); }); body.append(tr); });
  tb.append(body);
  const tt=$("tentbl"); tt.innerHTML="<thead><tr><th>Bumps</th><th>Places</th><th>Can it make 10?</th><th>Smallest numbers it can't make</th></tr></thead>";
  const b2=document.createElement("tbody");
  SYS.forEach(k=>{ const how=reach(k,40), ten=how.get(10), miss=[]; for(let t=1;t<=40&&miss.length<8;t++) if(!how.has(t)) miss.push(t);
    const pl=[]; for(let i=0;i<8;i++) pl.push(place(k,i));
    const tr=document.createElement("tr"); tr.innerHTML="<th>"+label(k)+"</th><td class='mono'>"+pl.join(", ")+"</td><td class='mono'>"+(ten?"yes: "+ten.join(" + "):"<b>no, 10 is dead</b>")+"</td><td class='mono'>"+miss.join(", ")+"</td>"; b2.append(tr); });
  tt.append(b2);
})();
drawBuild();
})();
