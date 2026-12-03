// Primes as Angles: a prime q is a dial with q spokes. Place k of a binary number turns the dial
// by 360 * 2^k / q degrees, and the number's remainder by q is where the turns of its 1s end.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
const NS="http://www.w3.org/2000/svg";
const el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.append(e);return e;};
const span=(cls,txt)=>{const s=document.createElement("span");if(cls)s.className=cls;s.textContent=txt;return s;};
const N=1000000, comp=new Uint8Array(N+1); comp[0]=comp[1]=1;
for(let i=2;i*i<=N;i++) if(!comp[i]) for(let j=i*i;j<=N;j+=i) comp[j]=1;
const isPrime=n=>n<=N&&!comp[n];
const CX=200,CY=200,R=140;
const pt=(r,q,rad)=>{ const a=2*Math.PI*r/q; return [CX+(rad||R)*Math.sin(a), CY-(rad||R)*Math.cos(a)]; };
const deg=x=>(Math.round(x*10)/10).toString();
function order2(q){ let x=2%q,k=1; while(x!==1){ x=x*2%q; k++; } return k; }

function baseDial(svg,q,labelSet){
  svg.textContent="";
  el("circle",{class:"rim",cx:CX,cy:CY,r:R},svg);
  for(let r=0;r<q;r++){ const [x,y]=pt(r,q); if(q<=40||r===0) el("line",{class:r===0?"spk0":"spoke",x1:CX,y1:CY,x2:x,y2:y},svg); }
  const lab=r=>{ const [x,y]=pt(r,q,R+16); const t=el("text",{class:"slab"+(labelSet&&labelSet.has(r)?" on":""),x,y:y+4,"text-anchor":"middle"},svg); t.textContent=r; };
  if(q<=31) for(let r=0;r<q;r++) lab(r); else if(labelSet) labelSet.forEach(lab); 
}

let Q=5;
function drawWalk(){
  const svg=$("dWalk"), q=Q, n=num($("n").value,1e12), out=$("walkout"); out.textContent="";
  if(n===null){ baseDial(svg,q); return; }
  const bits=n.toString(2), L=bits.length, stops=[0], used=[]; let cum=0, total=0;
  for(let k=0;k<L;k++) if(bits[L-1-k]==="1"){ const step=pow2(k,q); cum=(cum+step)%q; stops.push(cum); used.push([k,step]); total+=step; }
  baseDial(svg,q,new Set([cum]));
  const P=stops.map(r=>pt(r,q));
  el("polyline",{class:"walk",points:P.map(p=>p.join(",")).join(" ")},svg);
  P.forEach((p,i)=>{ if(i===0) return; const last=i===P.length-1; el("circle",{class:last?"wend":"wdot",cx:p[0],cy:p[1],r:last?9:7},svg);
    if(P.length<=14&&!last){ const t=el("text",{class:"wnum",x:p[0],y:p[1]+3.5,"text-anchor":"middle"},svg); t.textContent=i; } });
  const l1=document.createElement("div"); l1.append(fmt(n)+" is "+bits+" in binary"); out.append(l1);
  const l2=document.createElement("div");
  const shown=used.slice(0,10);
  shown.forEach(([k,st],i)=>{ if(i) l2.append(span("m"," + ")); l2.append(st+"/"+q); });
  if(used.length>10) l2.append(span("m"," + …"));
  l2.append(span("m"," = ")); l2.append(total+"/"+q+" of a turn"); out.append(l2);
  const l3=document.createElement("div"); const turns=Math.floor(total/q);
  l3.append(span("m",(turns?turns+(turns===1?" full turn":" full turns")+" and ":"")+cum+"/"+q+" over ("+deg(360*cum/q)+"°): "));
  l3.append("spoke "+cum); l3.append(span("m",", so "+fmt(n)+" leaves "+cum+" by "+q+(cum===0?" (a multiple of "+q+")":""))); out.append(l3);
  const l4=document.createElement("div"); l4.append(span("m","places used: "+shown.map(([k])=>fmt(Math.pow(2,k))).join(", ")+(used.length>10?", …":"")+(isPrime(n)?". "+fmt(n)+" is prime.":n<=N?". "+fmt(n)+" isn't prime.":""))); out.append(l4);
}
function pow2(k,q){ let r=1; for(let i=0;i<k;i++) r=r*2%q; return r; }

function drawEcho(){
  const svg=$("dEcho"), q=Q, L=order2(q), seq=[]; let x=1; for(let i=0;i<L;i++){ seq.push(x); x=x*2%q; }
  const S=new Set(seq); baseDial(svg,q,q<=31?S:new Set([1]));
  el("polygon",{class:"star",points:seq.map(r=>pt(r,q).join(",")).join(" ")},svg);
  for(let r=1;r<q;r++) if(!S.has(r)&&q<=61){ const [a,b]=pt(r,q); el("circle",{class:"sdot un",cx:a,cy:b,r:4},svg); }
  seq.forEach((r,i)=>{ const [a,b]=pt(r,q); el("circle",{class:"sdot",cx:a,cy:b,r:6},svg);
    if(L<=12){ const [tx,ty]=pt(r,q,R-22); const t=el("text",{class:"slab on",x:tx,y:ty+4,"text-anchor":"middle"},svg); t.textContent=fmt(Math.pow(2,i)); } });
  $("echoout").textContent="On the dial of "+q+", the places land on spokes "+seq.slice(0,12).join(", ")+(L>12?", …":"")+" and then repeat. Echo length "+L+": the places visit "+L+" of the "+(q-1)+" spokes.";
  const mers=Number.isInteger(Math.log2(q+1)), ferm=q>2&&Number.isInteger(Math.log2(q-1))&&Number.isInteger(Math.log2(Math.log2(q-1)));
  $("echonote").textContent=(L===q-1?"Every spoke gets visited, so no spoke is special and patterns wash out quickly.":"Only "+(L===(q-1)/2?"half":"some")+" of the spokes are ever visited, so the same turns keep coming round.")+(mers?" "+q+" is a Mersenne prime (2^"+Math.log2(q+1)+" − 1): its echo is as short as it can be.":"")+(ferm?" "+q+" is a Fermat prime (2^"+Math.log2(q-1)+" + 1): half way round its echo, every turn is the exact opposite of where it started.":"");
}

function drawLand(){
  const svg=$("dLand"), q=Q, c=new Array(q).fill(0); let tot=0;
  for(let p=2;p<=N;p++) if(!comp[p]){ c[p%q]++; tot++; }
  const mx=Math.max(...c), w=Math.max(1.5,Math.min(14,2*Math.PI*60/q*0.6));
  svg.textContent=""; el("circle",{class:"rim",cx:CX,cy:CY,r:60},svg);
  for(let r=0;r<q;r++){ const len=120*c[r]/mx, [a,b]=pt(r,q,60), [a2,b2]=pt(r,q,60+Math.max(len,1.5));
    el("line",{class:"rbar",x1:a,y1:b,x2:a2,y2:b2,"stroke-width":w,style:r===0?"stroke:var(--lo)":""},svg);
    if(q<=31){ const [tx,ty]=pt(r,q,60+len+13); const t=el("text",{class:"slab",x:tx,y:ty+4,"text-anchor":"middle"},svg); t.textContent=r; } }
  const live=c.slice(1), lo=Math.min(...live), hi=Math.max(...live);
  $("landout").textContent=fmt(tot)+" primes below a million. Spoke 0 holds "+c[0]+(c[0]===1?" (it's "+q+" itself)":"")+". The other "+(q-1)+" spokes hold between "+fmt(lo)+" and "+fmt(hi)+" each, a spread of "+fmt(hi-lo)+".";
}

function drawGon(){
  const svg=$("dGon"), q=Q; svg.textContent="";
  const V=[]; for(let i=0;i<q;i++){ const a=2*Math.PI*(i+0.5)/q; V.push([CX+R*Math.sin(a),CY+R*Math.cos(a)]); }
  el("polygon",{class:"gon",points:V.map(p=>p.join(",")).join(" ")},svg);
  // slice at the bottom side: centre, middle of side, corner
  const A=[CX,CY], ap=R*Math.cos(Math.PI/q), M=[CX,CY+ap], C=[CX+R*Math.sin(Math.PI/q),CY+ap];
  el("polygon",{class:"slice",points:[A,M,C].map(p=>p.join(",")).join(" ")},svg);
  el("line",{class:"hyp",x1:A[0],y1:A[1],x2:C[0],y2:C[1]},svg);
  el("line",{class:"leg1",x1:A[0],y1:A[1],x2:M[0],y2:M[1]},svg);
  el("line",{class:"leg2",x1:M[0],y1:M[1],x2:C[0],y2:C[1]},svg);
  const s=Math.min(12,R*Math.sin(Math.PI/q)*0.6); el("path",{d:"M"+(M[0]+s)+" "+M[1]+" v"+(-s)+" h"+(-s),fill:"none",stroke:"var(--fg)","stroke-width":1.5},svg);
  const t1=el("text",{class:"slab on",x:CX-8,y:CY+ap/2,"text-anchor":"end"},svg); t1.textContent="1";
  const t2=el("text",{class:"slab on",x:CX+R*Math.sin(Math.PI/q)/2,y:CY+ap+16,"text-anchor":"middle"},svg); t2.textContent=Math.tan(Math.PI/q).toFixed(3);
  const t3=el("text",{class:"slab on",x:CX+6,y:CY-8},svg); t3.textContent=deg(180/q)+"°";
  $("gonout").textContent="On the dial of "+q+" the slice has angles "+deg(180/q)+"°, "+deg(90-180/q)+"° and 90°. With the long side as 1, the short side is the tangent of "+deg(180/q)+"°, which is "+Math.tan(Math.PI/q).toFixed(3)+".";
  const tb=$("tans"); tb.textContent=""; const half=(q-1)/2;
  for(let m=1;m<=Math.min(half,8);m++) tb.append(span("","tan "+deg(180*m/q)+"° = "+Math.tan(Math.PI*m/q).toFixed(3)));
  if(half>8) tb.append(span("","and "+(half-8)+" more"));
}

function num(v,max){ v=String(v).replace(/[\s,_]/g,""); if(!/^\d{1,13}$/.test(v)) return null; const n=Number(v); return n>=1&&n<=max?n:null; }
function setQ(q){ Q=q; $("q").value=q; document.querySelectorAll("#qchips button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.q===q));
  document.querySelectorAll("#ptbl tbody tr").forEach(r=>r.classList.toggle("cur",+r.dataset.q===q));
  drawWalk(); drawEcho(); drawLand(); drawGon(); }
$("q").addEventListener("input",()=>{ const q=num($("q").value,251); if(q!==null&&q>=3&&isPrime(q)) setQ(q); });
$("n").addEventListener("input",drawWalk);
[3,5,7,11,13,17,23,31,127].forEach(q=>{ const b=document.createElement("button"); b.type="button"; b.textContent=q; b.dataset.q=q; b.addEventListener("click",()=>setQ(q)); $("qchips").append(b); });

(function(){
  const tb=$("ptbl"); tb.innerHTML="<thead><tr><th>Prime</th><th>Gap between spokes</th><th>Echo length</th><th>Spokes visited</th><th>Kind</th></tr></thead>";
  const body=document.createElement("tbody");
  for(let q=3;q<=131;q++) if(isPrime(q)){ const L=order2(q), mers=Number.isInteger(Math.log2(q+1)), ferm=[3,5,17,257].includes(q);
    const kind=(mers?"Mersenne":"")+(mers&&ferm?", ":"")+(ferm?"Fermat":"")||(L===q-1?"full echo":L===(q-1)/2?"half echo":"short echo");
    const tr=document.createElement("tr"); tr.dataset.q=q; tr.style.cursor="pointer"; tr.tabIndex=0;
    tr.innerHTML="<th>"+q+"</th><td class='mono'>1/"+q+" turn <span class='muted'>("+deg(360/q)+"°)</span></td><td class='mono'>"+L+"</td><td class='mono'>"+L+" of "+(q-1)+"</td><td>"+kind+"</td>";
    const go=()=>{ setQ(q); $("h-walk").scrollIntoView({behavior:"smooth"}); };
    tr.addEventListener("click",go); tr.addEventListener("keydown",e=>{ if(e.key==="Enter") go(); });
    body.append(tr); }
  tb.append(body);
})();

// ---------- resolutions: a circle cut into M parts as a wheel ----------
(function(){
  const gcd=(a,b)=>{ while(b){ [a,b]=[b,a%b]; } return a; };
  function factor(n){ const f=[]; for(let p=2;p*p<=n;p++) while(n%p===0){ f.push(p); n/=p; } if(n>1) f.push(n); return f; }
  function stats(M){ const c=new Uint32Array(M); for(let p=2;p<=N;p++) if(!comp[p]) c[p%M]++;
    let open=0,lo=Infinity,hi=0; for(let r=0;r<M;r++) if(gcd(r,M)===1){ open++; lo=Math.min(lo,c[r]); hi=Math.max(hi,c[r]); }
    return {c,open,lo,hi}; }
  function draw(){
    const M=num($("res").value,5000), svg=$("dRes"); if(M===null||M<2) return;
    document.querySelectorAll("#reschips button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.m===M));
    const S=stats(M), f=factor(M), primes=[...new Set(f)];
    svg.textContent=""; el("circle",{class:"rim",cx:CX,cy:CY,r:60},svg);
    const w=Math.max(0.6,Math.min(10,2*Math.PI*60/M*0.6));
    for(let r=0;r<M;r++){ const open=gcd(r,M)===1, len=open?Math.max(3,120*S.c[r]/S.hi):5, [a,b]=pt(r,M,60), [a2,b2]=pt(r,M,60+len);
      el("line",{class:"rbar",x1:a,y1:b,x2:a2,y2:b2,"stroke-width":w,style:open?"":"stroke:var(--line)"},svg);
      if(M<=30){ const [tx,ty]=pt(r,M,60+len+12); const t=el("text",{class:"slab"+(open?" on":""),x:tx,y:ty+4,"text-anchor":"middle"},svg); t.textContent=r; } }
    $("resout").textContent="A circle of "+fmt(M)+" parts ("+f.join(" × ")+") fits the dial"+(primes.length>1?"s":"")+" of "+primes.join(", ")+". "+fmt(S.open)+" of its "+fmt(M)+" marks stay open, "+(100*S.open/M).toFixed(1)+"%. Below a million, each open mark gets between "+fmt(S.lo)+" and "+fmt(S.hi)+" primes.";
    const fit=$("resfit"); fit.textContent="";
    [3,5,7,11,13,17].forEach(q=>{ const whole=M%q===0; const sp=span("", "dial of "+q+": step "+(whole?fmt(M/q):(M/q).toFixed(2))+(whole?" ✓":" ✗")); if(whole) sp.style.borderColor="var(--lg)"; fit.append(sp); });
  }
  $("res").addEventListener("input",draw);
  [6,30,210,360,363,2310].forEach(m=>{ const b=document.createElement("button"); b.type="button"; b.textContent=fmt(m); b.dataset.m=m; b.addEventListener("click",()=>{ $("res").value=m; draw(); }); $("reschips").append(b); });
  const tb=$("restbl"); tb.innerHTML="<thead><tr><th>Parts</th><th>Made of</th><th>Dials it fits</th><th>Open marks</th><th>Share open</th></tr></thead>";
  const body=document.createElement("tbody");
  [6,30,210,2310,360,363,100,12,60].forEach(M=>{ const f=factor(M), S=stats(M), tr=document.createElement("tr"); tr.style.cursor="pointer"; tr.tabIndex=0;
    tr.innerHTML="<th>"+fmt(M)+"</th><td class='mono'>"+f.join(" × ")+"</td><td class='mono'>"+[...new Set(f)].join(", ")+"</td><td class='mono'>"+fmt(S.open)+"</td><td class='mono'>"+(100*S.open/M).toFixed(1)+"%</td>";
    const go=()=>{ $("res").value=M; draw(); }; tr.addEventListener("click",go); tr.addEventListener("keydown",e=>{ if(e.key==="Enter") go(); }); body.append(tr); });
  tb.append(body); draw();
})();
setQ(5);
})();
