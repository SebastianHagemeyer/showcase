// The 369 With a 1: place systems that start 1, 3, 6, 9 and two ways to handle the tens.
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
const span=(cls,txt)=>{const s=document.createElement("span");if(cls)s.className=cls;s.textContent=txt;return s;};
const D=window.ONE369, KEYS=["plain","front","m1","m2a","m2b"];
const RULE={plain:"The plain 369: every place is 3 more than the one before. 3, 6, 9, 12, 15 and on.",
  front:"A 1 in front, then the plain 369: 1, 3, 6, 9, 12, 15 and on.",
  m1:"Method 1, wipe and restart: after 1, 3, 6, 9, each ten starts again with +3, +5, +8. So 13, 15, 18, then 23, 25, 28.",
  m2a:"Method 2a, step past the ten: after 9 the steps go +4, +2, +3, and a step that lands on a ten moves one further. So 13, 15, 18, 22, 24, 27, 31, 33, 36, then 41.",
  m2b:"Method 2b, never count a ten: after 13 keep counting +2, +3, +3, and a ten never counts as a step. So 13, 15, 18, 22, 24, 27, 31, 33, 36, then 39, 42, 45."};
const short={plain:"plain 369",front:"1 in front",m1:"method 1",m2a:"method 2a",m2b:"method 2b"};
let KEY="m1";
function reach(key,limit){ const how=new Map([[0,[[]]]]);
  for(let k=0;k<40;k++){ const v=FAM.by[key].place(k); if(v>limit) break;
    for(const [t,ways] of [...how]) if(t+v<=limit){ const add=ways.map(w=>[...w,v]); how.set(t+v,(how.get(t+v)||[]).concat(add).slice(0,50)); } }
  return how; }
function lean(x){ return x.lean<0.1?"level":x.lean.toFixed(2)+(x.driver?" ("+x.driver+")":""); }
function draw(){
  document.querySelectorAll("#chips button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===KEY));
  document.querySelectorAll("#tbl tbody tr").forEach(r=>r.classList.toggle("cur",r.dataset.k===KEY));
  $("rule").textContent=RULE[KEY];
  const box=$("rungs"); box.textContent="";
  for(let k=0;k<16;k++){ const v=FAM.by[KEY].place(k), d=document.createElement("div"); d.className="rung"+(v%2?" odd":"");
    const b=document.createElement("b"); b.textContent=v; d.append(b,span("",fmt(Math.pow(2,k))+"'s")); box.append(d); }
  const how=reach(KEY,60), ten=how.get(10), miss=[]; for(let t=1;t<=60;t++) if(!how.has(t)) miss.push(t);
  $("made").textContent=(ten?"10 can be made "+ten.length+(ten.length===1?" way: ":" ways: ")+ten.map(w=>w.join(" + ")).join(", and ")+".":"10 can't be made: this one kills the 10.")+" Up to 60 it can't make "+(miss.length>14?miss.slice(0,14).join(", ")+" and "+(miss.length-14)+" more":miss.join(", "))+".";
  const r=D.rows.find(x=>x.key===KEY), st=$("stats"); st.textContent="";
  [["2","odd and even"],["9","by 9"],["10","in the last digit"]].forEach(([m,name])=>{ const x=r.by[m], d=document.createElement("div"); d.className="stat";
    const b=document.createElement("b"); b.textContent=x.lean<0.1?"level":x.lean.toFixed(2)+" pts"; d.append(b,span("","lean "+name+(x.lean>=0.1&&x.driver?", driven by "+x.driver:""))); st.append(d); });
  $("note").textContent="Measured on "+fmt(D.primes)+" primes.";
}
KEYS.forEach(k=>{ const b=document.createElement("button"); b.type="button"; b.textContent=short[k]; b.dataset.k=k; b.addEventListener("click",()=>{ KEY=k; draw(); }); $("chips").append(b); });
(function(){ const tb=$("tbl"); tb.innerHTML="<thead><tr><th>Version</th><th>Places</th><th>Makes 10?</th><th>Can't make</th><th>Odd/even</th><th>By 9</th><th>Last digit</th></tr></thead>";
  const body=document.createElement("tbody");
  KEYS.forEach(k=>{ const r=D.rows.find(x=>x.key===k), how=reach(k,60), miss=[]; for(let t=1;t<=60;t++) if(!how.has(t)) miss.push(t);
    const pl=[]; for(let i=0;i<10;i++) pl.push(FAM.by[k].place(i));
    const tr=document.createElement("tr"); tr.dataset.k=k; tr.style.cursor="pointer"; tr.tabIndex=0;
    tr.innerHTML="<th>"+short[k]+"</th><td class='mono'>"+pl.join(", ")+"</td><td class='mono'>"+(how.has(10)?"yes":"<b>no</b>")+"</td><td class='mono'>"+(miss.length>5?miss.slice(0,4).join(", ")+" … ("+miss.length+")":miss.join(", "))+"</td><td class='mono'>"+lean(r.by["2"])+"</td><td class='mono'>"+lean(r.by["9"])+"</td><td class='mono'>"+lean(r.by["10"])+"</td>";
    const go=()=>{ KEY=k; draw(); $("h-ways").scrollIntoView({behavior:"smooth"}); }; tr.addEventListener("click",go); tr.addEventListener("keydown",e=>{ if(e.key==="Enter") go(); }); body.append(tr); });
  tb.append(body); })();
draw();
})();
