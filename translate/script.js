(function(){
"use strict";
const T=window.TR,$=s=>document.querySelector(s),NS="http://www.w3.org/2000/svg",D="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function S(tag,attrs,parent,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e;}
const group=t=>String(t).replace(/\B(?=(\d{3})+(?!\d))/g,",");
const list=a=>a.length>1?a.slice(0,-1).join(", ")+" and "+a[a.length-1]:String(a[0]);
let fam="67s",n=12;
const F=()=>T.fams[fam],cls=()=>fam==="67s"?"f67":"f97";
const RINGS=[["b13",192,140,166,"big"],["b5",138,100,119,""],["b7",98,62,80,""]];
const pt=(rad,deg)=>[200+rad*Math.cos(deg*Math.PI/180),200+rad*Math.sin(deg*Math.PI/180)];
function wedge(R,r,a0,a1){const p=[pt(R,a0),pt(R,a1),pt(r,a1),pt(r,a0)];return "M"+p[0]+" A"+R+" "+R+" 0 0 1 "+p[1]+" L"+p[2]+" A"+r+" "+r+" 0 0 0 "+p[3]+" Z";}

/* ---------- three rings, one hand ---------- */
function drawRings(){
  const svg=$("#rings"),f=F(),cur=n%12;svg.replaceChildren();svg.setAttribute("class","rings "+cls());
  f.slots.forEach(x=>{
    const a0=x.s*30-105,a1=a0+30;
    RINGS.forEach(r=>{
      const d=x[r[0]],zero=d===0;
      S("path",{class:"rs"+(zero?" zero":x.live?" live":""),d:wedge(r[1],r[2],a0,a1)},svg);
      const m=pt(r[3],a0+15);S("text",{class:"rd"+(zero?" zero":"")+(r[4]?" big":""),x:m[0],y:m[1]+(r[4]?8:6),"text-anchor":"middle"},svg,D[d]);
    });
  });
  S("path",{class:"hand",d:wedge(194,60,cur*30-105,cur*30-75)},svg);
  S("text",{class:"hubn",x:200,y:192,"text-anchor":"middle"},svg,"power");S("text",{class:"hubv",x:200,y:214,"text-anchor":"middle"},svg,String(n));
}
function drawWriting(){
  const f=F(),row=f.rows[n],x=f.slots[n%12],box=$("#wr");box.textContent="";
  const line=(label,digs,zero)=>{const d=h("div",cls(),null,box);h("span","k",label,d);
    d.appendChild(document.createTextNode(digs.slice(0,-1).map(v=>D[v]).join("")));h("span","ld"+(zero?" zero":x.live?" live":""),D[digs[digs.length-1]],d);};
  const top=h("div",null,null,box);h("span","k","number",top);top.appendChild(document.createTextNode(group(row.v)));
  line("base 13",row.w13,x.b13===0);line("base 5",row.w5,x.b5===0);line("base 7",row.w7,x.b7===0);
  const dead=[];if(x.b5===0)dead.push(5);if(x.b7===0)dead.push(7);if(x.b13===0)dead.push(13);
  $("#ringNote").textContent="Power "+n+" is in slot "+(n%12)+". "+(n<12&&[5,7,13].includes(Number(row.v))?group(row.v)+" is the base itself here, the one prime on its own lane.":dead.length?"A dead slot: the 0 means every number here divides by "+list(dead)+".":"A live slot: no 0 in any ring, so none of the three rules it out.");
  $("#powOut").textContent="power "+n;$("#pow").value=String(n);
}
/* ---------- the pair grid ---------- */
function drawPairs(){
  const f=F(),t=$("#pairs");t.textContent="";t.className="pairs "+cls();
  const d5=[],d7=[];f.slots.forEach(x=>{if(!d5.includes(x.b5))d5.push(x.b5);if(!d7.includes(x.b7))d7.push(x.b7);});
  const hr=h("tr",null,null,h("thead",null,null,t));h("th",null,"",hr);d7.forEach(v=>h("th",null,"base 7 ends in "+v,hr));
  const tb=h("tbody",null,null,t);
  d5.forEach(a=>{const tr=h("tr",null,null,tb);h("th",null,"base 5 ends in "+a,tr);
    d7.forEach(b=>{const x=f.slots.find(q=>q.b5===a&&q.b7===b),td=h("td",(x.live?"":"dead")+(x.s===n%12?" cur":""),D[x.b13],tr);h("small",null,"slot "+x.s,td);});});
  const all=[0,1,2,3,4].filter(v=>!d5.includes(v)),all7=[0,1,2,3,4,5,6].filter(v=>!d7.includes(v));
  $("#pairNote").textContent="The "+fam+" never end in "+list(all)+" in base 5, or in "+list(all7)+" in base 7. Powers of two only reach some remainders, and the family's own shift decides which.";
}
function drawTable(){
  const f=F(),t=$("#table");t.textContent="";
  const hr=h("tr",null,null,h("thead",null,null,t));["Slot","Base 13","Base 5","Base 7",""].forEach(x=>h("th",null,x,hr));
  const tb=h("tbody",null,null,t);
  f.slots.forEach(x=>{const tr=h("tr",null,null,tb);h("th",null,String(x.s),tr);h("td","mono",D[x.b13],tr);h("td","mono",String(x.b5),tr);h("td","mono",String(x.b7),tr);h("td",null,x.live?"live":"",tr);});
}
/* ---------- base 61 and the 60-hour clock ---------- */
function drawHours(){
  const f=F(),t=$("#hours");t.textContent="";t.className="hours "+cls();$("#hourKey").className="klegend "+cls();
  $("#h61Lede").textContent="The same trick works a level up. Powers of two take 60 steps to come round mod 61, and the laps of 5, 7, 11 and 13 (4, 3, 10 and 12) all go into 60. So a "+fam+" number's last digit in base 61 fixes its last digit in all four of those bases, and names its hour on the 60-hour clock. "+f.live60+" hours are live. Each column below is one slot of the 12-slot register, so the live hours sit inside the live slots.";
  const hr=h("tr",null,null,h("thead",null,null,t));h("th","rl","slot",hr);for(let s=0;s<12;s++)h("th",null,String(s),hr);
  const tb=h("tbody",null,null,t);
  for(let lap=0;lap<5;lap++){const tr=h("tr",null,null,tb);h("th","rl","hours "+lap*12+" to "+(lap*12+11),tr);
    for(let s=0;s<12;s++){const x=f.hours[lap*12+s],td=h("td",null,null,tr),b=h("button","hr "+cls()+(x.dead.length?"":" live"),String(x.h),td);b.type="button";
      const say=()=>{document.querySelectorAll(".hr.cur").forEach(q=>q.classList.remove("cur"));b.classList.add("cur");
        $("#hourOut").textContent="Hour "+x.h+": last digit "+x.d["61"]+" in base 61 (written as a number), "+x.d["5"]+" in base 5, "+x.d["7"]+" in base 7, "+D[x.d["11"]]+" in base 11 and "+D[x.d["13"]]+" in base 13. "+(x.dead.length?"Dead: the 0 means it divides by "+list(x.dead)+".":"Live: no 0 anywhere.");};
      b.setAttribute("aria-label","Hour "+x.h+(x.dead.length?", dead":", live"));
      b.addEventListener("pointerenter",say);b.addEventListener("focus",say);b.addEventListener("click",say);}}
}
function all(){drawRings();drawWriting();drawPairs();drawTable();drawHours();}
function setN(v){n=Math.max(0,Math.min(47,v));drawRings();drawWriting();drawPairs();}
$("#pow").addEventListener("input",e=>setN(Number(e.target.value)));
$("#prev").addEventListener("click",()=>setN(n-1));$("#next").addEventListener("click",()=>setN(n+1));
[["#fam67","67s"],["#fam97","97s"]].forEach(p=>$(p[0]).addEventListener("click",()=>{fam=p[1];
  $("#fam67").setAttribute("aria-pressed",String(fam==="67s"));$("#fam97").setAttribute("aria-pressed",String(fam==="97s"));
  $("#hourOut").textContent="Touch an hour for its last digits in all five bases.";all();}));
all();
})();
