// Reading a number in zero-free base 3: last digit gives mod 3, alternating digit sum gives mod 4,
// last two digits give mod 9, and the (mod 3, mod 4) pair picks the mod 12 cell.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");

function zf3(n){ // BigInt -> array of digits 1..3, most significant first
  const d=[];
  while(n>0n){ let r=n%3n; if(r===0n) r=3n; d.push(Number(r)); n=(n-r)/3n; }
  return d.reverse();
}
function crt(r3,r4){ for(let x=0;x<12;x++) if(x%3===r3&&x%4===r4) return x; }
function kind(x){ return x===1?"sq":(x===5||x===7||x===11)?"ns":"sh"; }
function isPrime(n){ // n BigInt; only answers below 1e12
  if(n>1000000000000n) return null;
  const m=Number(n); if(m<2) return false;
  for(const p of [2,3]) if(m%p===0) return m===p;
  for(let i=5;i*i<=m;i+=6) if(m%i===0||m%(i+2)===0) return false;
  return true;
}
function read(n){
  const d=zf3(n), L=d.length, last=d[L-1];
  let alt=0; const terms=[];
  for(let i=0;i<L;i++){ const v=d[L-1-i], s=i%2===0?1:-1; alt+=s*v; terms.push([s,v]); }
  const r3=last%3, r4=((alt%4)+4)%4;
  const two=L>1?3*d[L-2]+last:last, r9=two%9;
  return {d,L,last,alt,terms,r3,r4,two,r9,r12:crt(r3,r4)};
}

function pv(k){ if(k<=6) return "×"+fmt(3**k); return "×3^"+k; }

function tiles(el,R,opt){
  el.textContent="";
  R.d.forEach((v,i)=>{
    const k=R.L-1-i, t=document.createElement("div"); t.className="tile";
    if(opt.mode==="main"&&k===0) t.classList.add("last");
    if(opt.mode==="m3") t.classList.add(k===0?"hot":"fade");
    if(opt.mode==="m9") t.classList.add(k<=1?"hot":"fade");
    const sg=document.createElement("span"); sg.className="sg";
    if(opt.mode==="m4"){ sg.textContent=k%2===0?"+":"−"; if(k%2) sg.classList.add("neg"); }
    const dg=document.createElement("span"); dg.className="dg"; dg.textContent=v;
    const p=document.createElement("span"); p.className="pv";
    p.textContent=opt.mode==="main"?pv(k):opt.mode==="m4"?(k%2?"−1":"+1"):opt.mode==="m3"?(k===0?"×1":"×3…"):(k===0?"×1":k===1?"×3":"×9…");
    if(opt.mode==="main"||opt.mode==="m4") t.append(sg);
    t.append(dg,p); el.append(t);
  });
}
function span(cls,txt){ const s=document.createElement("span"); if(cls) s.className=cls; s.textContent=txt; return s; }
function ansLine(el,label,val,extra){
  el.textContent=""; el.append(label+" ");
  const b=document.createElement("b"); b.textContent=val; el.append(b);
  if(extra) el.append(" "+extra);
}

const ROWS=[0,1,2], COLS=[0,1,2,3];
function grid(el,opt){
  el.textContent="";
  const th=document.createElement("thead"), hr=document.createElement("tr");
  const c0=document.createElement("th"); c0.className="rl corner"; c0.textContent="last digit ↓ / sum →"; hr.append(c0);
  COLS.forEach(c=>{ const h=document.createElement("th"); h.innerHTML="<b>"+c+"</b>"+"leaves "+c; hr.append(h); });
  th.append(hr); el.append(th);
  const tb=document.createElement("tbody");
  ROWS.forEach(r=>{
    const tr=document.createElement("tr"), h=document.createElement("th"); h.className="rl";
    h.innerHTML="<b>ends in "+(r===0?3:r)+"</b>leaves "+r; tr.append(h);
    COLS.forEach(c=>{
      const x=crt(r,c), td=document.createElement("td"), k=kind(x);
      if(k!=="sh") td.classList.add(k);
      td.dataset.x=x;
      td.textContent=x;
      if(opt&&opt.counts){ const s=document.createElement("small"); s.textContent=fmt(opt.counts[x])+(opt.counts[x]===1?" prime":" primes"); td.append(s); }
      tr.append(td);
    });
    tb.append(tr);
  });
  el.append(tb);
}

const TEAM={sq:"the square team (remainder 1)",ns:"a not-square team",sh:"a cell that shares a factor with 12"};
function show(n){
  const R=read(n);
  tiles($("tiles"),R,{mode:"main"});
  const ex=$("expand"); ex.textContent="";
  R.d.forEach((v,i)=>{ const k=R.L-1-i; if(i) ex.append(span("m"," + ")); ex.append(v+"×"+(k<=6?fmt(3**k):"3^"+k)); });
  ex.append(span("m"," = ")); ex.append(n.toLocaleString("en-US"));

  tiles($("t3"),R,{mode:"m3"});
  ansLine($("a3"),"ends in "+R.last+", so it leaves",R.r3);

  tiles($("t4"),R,{mode:"m4"});
  const s4=$("s4"); s4.textContent="";
  R.terms.slice().reverse().forEach(([s,v],i)=>{ const t=(s<0?"−":(i?"+":""))+v; if(i) s4.append(" "); s4.append(s<0?span("neg",t):t); });
  s4.append(span("m"," = ")); s4.append(String(R.alt).replace("-","−"));
  ansLine($("a4"),"which leaves",R.r4);

  tiles($("t9"),R,{mode:"m9"});
  const s9=$("s9"); s9.textContent="";
  if(R.L>1){ s9.append(R.d[R.L-2]+"×3 + "+R.last); s9.append(span("m"," = ")); s9.append(String(R.two)); }
  else s9.append(String(R.last));
  ansLine($("a9"),"which leaves",R.r9);

  document.querySelectorAll("#crt td").forEach(td=>td.classList.toggle("cur",+td.dataset.x===R.r12));
  const pr=isPrime(n), k=kind(R.r12), v=$("verdict");
  v.textContent=n.toLocaleString("en-US")+" ends in "+R.last+" and its alternating sum leaves "+R.r4+", so it sits in the “ends in "+R.last+"” row, column "+R.r4+": remainder "+R.r12+" by 12, "+TEAM[k]+"."+(pr===true?" It's prime.":pr===false?" It isn't prime.":"");
  document.querySelectorAll(".exc").forEach(b=>b.classList.toggle("cur",b.dataset.n===String(n)));
  // sanity: digit readings must agree with plain arithmetic
  if(BigInt(R.r3)!==n%3n||BigInt(R.r4)!==n%4n||BigInt(R.r9)!==n%9n||BigInt(R.r12)!==n%12n) console.error("reading mismatch",String(n));
}

function parse(s){ s=s.replace(/[\s,_]/g,""); if(!/^\d{1,40}$/.test(s)) return null; const n=BigInt(s); return n>0n?n:null; }
const input=$("num");
input.addEventListener("input",()=>{ const n=parse(input.value); if(n!==null) show(n); });

const CH=[5,7,11,13,23,97,101,2027,1000003];
CH.forEach(c=>{ const b=document.createElement("button"); b.type="button"; b.textContent=fmt(c); b.addEventListener("click",()=>{ input.value=c; show(BigInt(c)); }); $("chips").append(b); });

grid($("crt"));

// first primes
const N=1000000, sv=new Uint8Array(N+1); sv[0]=sv[1]=1;
for(let i=2;i*i<=N;i++) if(!sv[i]) for(let j=i*i;j<=N;j+=i) sv[j]=1;
const counts=new Array(12).fill(0); let total=0;
for(let p=2;p<=N;p++) if(!sv[p]){ counts[p%12]++; total++; }
const exEl=$("ex"); let shown=0;
for(let p=5;shown<24;p++) if(!sv[p]){
  shown++;
  const R=read(BigInt(p)), b=document.createElement("button"); b.type="button"; b.className="exc"; b.dataset.n=p;
  const z=document.createElement("span"); z.className="z";
  z.append(R.d.slice(0,-1).join("")); const i=document.createElement("i"); i.textContent=R.last; z.append(i);
  const mg=document.createElement("span"); mg.className="mg"; mg.setAttribute("aria-hidden","true");
  ROWS.forEach(r=>COLS.forEach(c=>{ const x=crt(r,c), s=document.createElement("span"), k=kind(x); if(k!=="sh") s.className=k; if(x===R.r12) s.classList.add("on"); mg.append(s); }));
  const r=document.createElement("span"); r.className="r";
  r.textContent="sum "+String(R.alt).replace("-","−")+" → "+R.r4+", cell "+R.r12;
  b.append(span("n",String(p)),z,r,mg);
  b.setAttribute("aria-label",p+" is "+R.d.join("")+" in zero-free base 3, remainder "+R.r12+" by 12");
  b.addEventListener("click",()=>{ input.value=p; show(BigInt(p)); $("h-take").scrollIntoView({behavior:"smooth"}); });
  exEl.append(b);
}
grid($("mil"),{counts});
const team=[1,5,7,11].map(x=>counts[x]);
$("milnote").textContent=fmt(total)+" primes in all. The two in dashed cells are 2 (remainder 2) and 3 (remainder 3). The four coloured cells hold "+team.map(fmt).join(", ")+": the biggest and smallest differ by "+fmt(Math.max(...team)-Math.min(...team))+".";

show(BigInt(input.value));
})();
