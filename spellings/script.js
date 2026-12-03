// Spellings: how many binary strings give each value in each 369 family.
(function(){
"use strict";
// the 369 families: place values by key
const FAM=(function(){
  const plain=k=>3*(k+1);
  const m1=[1,3,6,9]; for(let d=10;m1.length<64;d+=10) m1.push(d+3,d+5,d+8);
  const m2a=[1,3,6,9]; for(let i=0;m2a.length<64;i++){ let v=m2a[m2a.length-1]+[4,2,3][i%3]; if(v%10===0) v++; m2a.push(v); }
  const countOn=(v,s)=>{ while(s){ v++; if(v%10) s--; } return v; };
  const m2b=[1,3,6,9,13]; for(let i=0;m2b.length<64;i++) m2b.push(countOn(m2b[m2b.length-1],[2,3,3][i%3]));
  const list=[
    ["plain","the plain 369",k=>plain(k)],
    ["once","one bump, at 13",k=>plain(k)+(k===3?1:0)],
    ["e2","a bump every 2",k=>plain(k)+((k+1)%2===0?1:0)],
    ["e3","a bump every 3",k=>plain(k)+((k+1)%3===0?1:0)],
    ["e4","a bump every 4",k=>plain(k)+((k+1)%4===0?1:0)],
    ["front","a 1 in front",k=>k===0?1:plain(k-1)],
    ["m1","method 1: restart at each ten",k=>m1[k]],
    ["m2a","method 2a: step past the ten",k=>m2a[k]],
    ["m2b","method 2b: never count a ten",k=>m2b[k]],
    ["bin","ordinary binary",k=>Math.pow(2,k)],
  ];
  const by={}; list.forEach(([key,label,f])=>by[key]={key,label,place:f});
  return {list:list.map(x=>by[x[0]]),by};
})();
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
const NS="http://www.w3.org/2000/svg";
const el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.append(e);return e;};
const span=(cls,txt)=>{const s=document.createElement("span");if(cls)s.className=cls;s.textContent=txt;return s;};
const LIM=120;
let KEY="plain";
function places(key,limit){ const p=[]; for(let k=0;k<64;k++){ const v=FAM.by[key].place(k); if(v>limit) break; p.push(v); } return p; }
function counts(key,limit){ const c=new Array(limit+1).fill(0); c[0]=1;
  for(const v of places(key,limit)) for(let t=limit;t>=v;t--) c[t]+=c[t-v];
  return c; }
function spell(key,value,cap){ const p=places(key,value), out=[];
  (function rec(i,rem,acc){ if(out.length>=cap) return; if(rem===0){ out.push(acc); return; } for(let j=i;j>=0;j--){ if(p[j]<=rem){ rec(j-1,rem-p[j],[...acc,j]); if(out.length>=cap) return; } } })(p.length-1,value,[]);
  return {p,out}; }
const asString=(idx)=>{ const top=idx[0]; let s=""; for(let k=top;k>=0;k--) s+=idx.includes(k)?"1":"0"; return s; };
function firstRepeat(c){ for(let t=1;t<c.length;t++) if(c[t]>1) return t; return null; }

function draw(){
  document.querySelectorAll("#chips button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===KEY));
  document.querySelectorAll("#all tbody tr").forEach(r=>r.classList.toggle("cur",r.dataset.k===KEY));
  const box=$("rungs"); box.textContent="";
  for(let k=0;k<14;k++){ const v=FAM.by[KEY].place(k), d=document.createElement("div"); d.className="rung"+(v%2?" odd":""); const b=document.createElement("b"); b.textContent=fmt(v); d.append(b,span("","place "+(k+1))); box.append(d); }
  const c=counts(KEY,LIM), fr=firstRepeat(c); let none=0,one=0,best=1; for(let t=1;t<=LIM;t++){ if(!c[t]) none++; if(c[t]===1) one++; if(c[t]>c[best]) best=t; }
  const st=$("stats"); st.textContent="";
  [[fr===null?"never":String(fr),"first value with two spellings"],[String(none),"values up to 120 it can't make"],[String(one),"values up to 120 with one spelling"],[fmt(c[best]),"most spellings, at "+best]].forEach(([v,t])=>{ const d=document.createElement("div"); d.className="stat"; const b=document.createElement("b"); b.textContent=v; d.append(b,span("",t)); st.append(d); });
  if(fr===null) $("first").textContent="No repeats: in "+FAM.by[KEY].label+" every value has exactly one spelling.";
  else { const S=spell(KEY,fr,5), strs=S.out.map(asString), w=Math.max(...strs.map(x=>x.length));
    $("first").textContent="First repeat at "+fr+": it can be made as "+S.out.map(ix=>ix.map(j=>S.p[j]).join(" + ")).join(", or as ")+". As strings, "+strs.map(x=>x.padStart(w,"0")).join(" and ")+" are worth the same, so one minus the other is 0."; }
  // chart
  const svg=$("chart").querySelector("svg"), Wd=900,H=280,ml=54,mr=12,mt=14,mb=40; svg.textContent=""; svg.setAttribute("viewBox","0 0 "+Wd+" "+H);
  const mx=Math.max(2,...c.slice(1)), y=v=>mt+(H-mt-mb)*(1-v/mx), bw=(Wd-ml-mr)/LIM, ax=el("g",{class:"ax"},svg);
  const step=[1,2,5,10,20,50,100,200,500,1000,2000,5000].find(s=>mx/s<=6)||10000;
  for(let t=0;t<=mx;t+=step){ el("line",{class:"gridl",x1:ml,x2:Wd-mr,y1:y(t),y2:y(t)},ax); const tx=el("text",{x:ml-6,y:y(t)+4,"text-anchor":"end"},ax); tx.textContent=fmt(t); }
  const bars=[]; for(let t=1;t<=LIM;t++){ const x=ml+(t-1)*bw; bars.push(el("rect",{class:"hb",x:x+bw*.12,y:y(c[t]),width:Math.max(1,bw*.76),height:c[t]?Math.max(1.5,y(0)-y(c[t])):0,rx:Math.min(2,bw/3)},svg));
    if(t%10===0){ const tx=el("text",{x:x+bw/2,y:H-mb+18,"text-anchor":"middle"},ax); tx.textContent=t; } }
  const xl=el("text",{x:ml+(Wd-ml-mr)/2,y:H-6,"text-anchor":"middle"},ax); xl.textContent="value";
  const hit=el("rect",{x:ml,y:mt,width:Wd-ml-mr,height:H-mt-mb,fill:"transparent",style:"cursor:pointer"},svg); let cur=null;
  const at=e=>{ const b=svg.getBoundingClientRect(), x=(e.clientX-b.left)*Wd/b.width; return Math.max(1,Math.min(LIM,1+Math.floor((x-ml)/bw))); };
  const move=e=>{ const t=at(e); if(cur) cur.classList.remove("hot"); cur=bars[t-1]; cur.classList.add("hot");
    $("cout").textContent="Value "+t+": "+(c[t]?fmt(c[t])+(c[t]===1?" spelling.":" spellings."):"can't be made in this family."); };
  hit.addEventListener("pointermove",move); hit.addEventListener("click",e=>{ $("val").value=at(e); openValue(); $("h-open").scrollIntoView({behavior:"smooth"}); });
  $("cout").textContent="Move along the chart.";
  openValue();
}
function openValue(){
  const raw=$("val").value.replace(/[\s,]/g,""), tb=$("vtbl"); tb.textContent="";
  if(!/^\d{1,4}$/.test(raw)||+raw<1||+raw>600){ $("vhead").textContent="Pick a value from 1 to 600."; return; }
  const v=+raw, c=counts(KEY,v)[v], CAP=120;
  if(!c){ $("vhead").textContent=v+" can't be made in "+FAM.by[KEY].label+"."; return; }
  const S=spell(KEY,v,CAP);
  $("vhead").textContent=v+" has "+fmt(c)+(c===1?" spelling":" spellings")+" in "+FAM.by[KEY].label+"."+(c>CAP?" The first "+CAP+" are listed.":"");
  tb.innerHTML="<thead><tr><th>#</th><th>Places used</th><th>String</th></tr></thead>";
  const body=document.createElement("tbody");
  S.out.forEach((ix,i)=>{ const tr=document.createElement("tr"); tr.innerHTML="<td class='mono'>"+(i+1)+"</td><td class='mono'>"+ix.map(j=>S.p[j]).join(" + ")+"</td><td class='mono'>"+asString(ix)+"</td>"; body.append(tr); });
  tb.append(body);
}
$("val").addEventListener("input",openValue);
FAM.list.forEach(f=>{ const b=document.createElement("button"); b.type="button"; b.textContent=f.label; b.dataset.k=f.key; b.addEventListener("click",()=>{ KEY=f.key; draw(); }); $("chips").append(b); });
(function(){ const tb=$("all"); tb.innerHTML="<thead><tr><th>Family</th><th>Places</th><th>First repeat</th><th>Can't make (to 120)</th><th>Spellings of 30</th><th>of 60</th><th>of 120</th></tr></thead>";
  const body=document.createElement("tbody");
  FAM.list.forEach(f=>{ const c=counts(f.key,LIM), fr=firstRepeat(c); let none=0; for(let t=1;t<=LIM;t++) if(!c[t]) none++;
    const pl=[]; for(let k=0;k<8;k++) pl.push(f.place(k));
    const tr=document.createElement("tr"); tr.dataset.k=f.key; tr.style.cursor="pointer"; tr.tabIndex=0;
    tr.innerHTML="<th>"+f.label+"</th><td class='mono'>"+pl.join(", ")+"</td><td class='mono'>"+(fr===null?"never":fr)+"</td><td class='mono'>"+none+"</td><td class='mono'>"+fmt(c[30])+"</td><td class='mono'>"+fmt(c[60])+"</td><td class='mono'>"+fmt(c[120])+"</td>";
    const go=()=>{ KEY=f.key; draw(); $("h-fam").scrollIntoView({behavior:"smooth"}); }; tr.addEventListener("click",go); tr.addEventListener("keydown",e=>{ if(e.key==="Enter") go(); }); body.append(tr); });
  tb.append(body); })();
draw();
})();
