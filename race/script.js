(function(){
"use strict";
const R=window.RACE,$=s=>document.querySelector(s),NS="http://www.w3.org/2000/svg";
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function S(tag,attrs,parent,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e;}
const group=t=>String(t).replace(/\B(?=(\d{3})+(?!\d))/g,",");
const X=R.x,LX=X.map(v=>Math.log10(v)),fmtL=v=>(v>0?"+":"")+(Math.abs(v)>=10?Math.round(v):Math.round(v*10)/10);
let cur=4;

/* ---------- one race ---------- */
function geom(svg,W,H,m,data){
  const lo=1,hi=7,x=v=>m.l+(v-lo)/(hi-lo)*(W-m.l-m.r);
  let mx=1;data.forEach(v=>{mx=Math.max(mx,Math.abs(v));});mx*=1.08;
  const y=v=>m.t+(1-(v+mx)/(2*mx))*(H-m.t-m.b);
  return {x,y,mx};
}
function areaPaths(svg,g,data,cls){
  let up="",dn="",ln="";const y0=g.y(0);
  data.forEach((v,i)=>{const px=g.x(LX[i]).toFixed(1),py=g.y(v).toFixed(1),pu=g.y(Math.max(v,0)).toFixed(1),pd=g.y(Math.min(v,0)).toFixed(1);
    ln+=(i?"L":"M")+px+" "+py;up+=(i?"L":"M")+px+" "+pu;dn+=(i?"L":"M")+px+" "+pd;});
  const close=" L"+g.x(LX[LX.length-1]).toFixed(1)+" "+y0+" L"+g.x(LX[0]).toFixed(1)+" "+y0+" Z";
  S("path",{class:"up",d:up+close},svg);S("path",{class:"dn",d:dn+close},svg);S("path",{class:"ln"+(cls||""),d:ln},svg);
}
function draw(){
  const r=R.races.find(q=>q.m===cur),box=$("#cRace"),svg=box.querySelector("svg"),W=Math.max(300,box.clientWidth),H=320,m={l:54,r:14,t:14,b:36};
  svg.setAttribute("viewBox","0 0 "+W+" "+H);svg.replaceChildren();
  const g=geom(svg,W,H,m,r.lead),ax=S("g",{class:"ax"},svg);
  const step=g.mx>150?100:g.mx>60?40:g.mx>25?10:g.mx>10?5:2;
  for(let t=-Math.floor(g.mx/step)*step;t<=g.mx;t+=step){if(t===0)continue;S("line",{class:"gridl",x1:m.l,x2:W-m.r,y1:g.y(t),y2:g.y(t)},ax);S("text",{x:m.l-8,y:g.y(t)+4,"text-anchor":"end"},ax,(t>0?"+":"")+t);}
  S("text",{x:m.l-8,y:g.y(0)+4,"text-anchor":"end"},ax,"0");
  [[1,"10"],[2,"100"],[3,"1,000"],[4,"10,000"],[5,"100,000"],[6,"1 million"],[7,"10 million"]].forEach((t,i)=>{if(W<560&&i%2)return;S("text",{x:g.x(t[0]),y:H-m.b+18,"text-anchor":i===6?"end":i===0?"start":"middle"},ax,t[1]);});
  areaPaths(svg,g,r.lead);
  S("line",{class:"zero",x1:m.l,x2:W-m.r,y1:g.y(0),y2:g.y(0)},svg);
  const cross=S("line",{class:"cross",y1:m.t,y2:H-m.b,visibility:"hidden"},svg),dot=S("circle",{class:"dot",r:4,visibility:"hidden"},svg);
  const move=e=>{const b=svg.getBoundingClientRect(),px=(e.clientX-b.left)*W/b.width;
    let i=0,best=1e9;LX.forEach((v,j)=>{const d=Math.abs(g.x(v)-px);if(d<best){best=d;i=j;}});
    const v=r.lead[i],cx=g.x(LX[i]);cross.setAttribute("x1",cx);cross.setAttribute("x2",cx);cross.setAttribute("visibility","visible");
    dot.setAttribute("cx",cx);dot.setAttribute("cy",g.y(v));dot.setAttribute("visibility","visible");
    $("#raceOut").textContent="Up to "+group(X[i])+": "+(v>0?"the non-squares lead by "+fmtL(v).slice(1):v<0?"the squares lead by "+fmtL(-v).slice(1):"dead level")+" (average per remainder).";};
  svg.addEventListener("pointermove",move);svg.addEventListener("pointerdown",move);
  svg.addEventListener("pointerleave",()=>{cross.setAttribute("visibility","hidden");dot.setAttribute("visibility","hidden");});
}
function pick(m){
  cur=m;document.querySelectorAll("#chips button").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.m)===m)));
  document.querySelectorAll(".mini").forEach(b=>b.classList.toggle("cur",Number(b.dataset.m)===m));
  const r=R.races.find(q=>q.m===m);draw();
  $("#raceOut").textContent="Move along the chart to read the lead.";
  const st=$("#stats");st.textContent="";
  const stat=(v,t)=>{const d=h("div","stat",null,st);h("b",null,v,d);h("span",null,t,d);};
  stat(fmtL(r.end),"final lead of the non-squares, per remainder");
  stat(r.behind_share===0?"never":r.behind_share<0.001?"under 0.1%":(Math.round(r.behind_share*1000)/10)+"%","of primes with the squares ahead");
  stat(group(r.changes),"times the lead changed hands");
  stat(r.first_behind?group(r.first_behind):"never","first time the squares were ahead, below 10 million");
  $("#countHead").textContent="Primes below 10 million by remainder mod "+m;
  const t=$("#counts");t.textContent="";const hr=h("tr",null,null,h("thead",null,null,t));["Remainder","Square mod "+m+"?","Primes"].forEach(x=>h("th",null,x,hr));
  const tb=h("tbody",null,null,t);
  Object.keys(r.counts).map(Number).sort((a,b)=>a-b).forEach(k=>{const isSq=r.sq.includes(k%m),tr=h("tr",null,null,tb);h("th",null,String(k),tr);h("td",isSq?"sq":null,isSq?"square":"not a square",tr);h("td",null,group(r.counts[k]),tr);});
}
R.races.forEach(r=>{const b=h("button",null,"mod "+r.m,$("#chips"));b.type="button";b.dataset.m=String(r.m);b.addEventListener("click",()=>pick(r.m));});

/* ---------- all nineteen ---------- */
R.races.forEach(r=>{
  const b=h("button","mini",null,$("#minis"));b.type="button";b.dataset.m=String(r.m);
  h("b",null,"mod "+r.m,b);
  const svg=S("svg",{viewBox:"0 0 200 60",role:"img","aria-label":"Race mod "+r.m},b),g=geom(svg,200,60,{l:2,r:2,t:4,b:4},r.lead);
  areaPaths(svg,g,r.lead);S("line",{class:"zero",x1:2,x2:198,y1:g.y(0),y2:g.y(0)},svg);
  h("span",null,"ends "+fmtL(r.end)+" · squares ahead "+(r.behind_share===0?"never":(r.behind_share<0.001?"under 0.1%":Math.round(r.behind_share*1000)/10+"%")),b);
  b.addEventListener("click",()=>{pick(r.m);$("#h-race").scrollIntoView({behavior:"smooth",block:"start"});});
});
if(window.ResizeObserver){let w=0;new ResizeObserver(()=>{const n=$("#cRace").clientWidth;if(n!==w){w=n;draw();}}).observe($("#cRace"));}
pick(4);
})();
