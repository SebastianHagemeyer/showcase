// The Glyph Atlas: every searched shape, its rarity, its perfect copies on the pyramid, and links to each one.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>Math.round(n).toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function css(k){return getComputedStyle(document.documentElement).getPropertyValue(k).trim();}
function col(){return {lg:css("--lg"),lo:css("--lo"),panel:css("--panel"),line:css("--line"),fg:css("--fg"),muted:css("--muted"),edge:css("--edge"),gold:css("--gold")};}
function setup(cv,W,H){const r=Math.min(window.devicePixelRatio||1,2);cv.width=W*r;cv.height=H*r;const g=cv.getContext("2d");g.setTransform(r,0,0,r,0,0);return g;}
const SVGNS="http://www.w3.org/2000/svg";
const E=GA.entries, DEEP=10000000;
E.forEach((e,i)=>{e.i=i;e.pm=e.n/(e.upto/1e6);});

/* ---- rarity ---- */
function rarity(e){if(!e.n)return["never found","r-never"];if(e.n===1)return["one of a kind","r-one"];
  if(e.pm<1)return["very rare","r-vrare"];if(e.pm<10)return["rare","r-rare"];if(e.pm<100)return["uncommon","r-unc"];return["common","r-com"];}
const way=e=>e.ink===2?"either way round":e.ink?"green on orange":"orange on green";
const perM=e=>e.pm>=10?fmt(e.pm):e.pm>=0.1?e.pm.toFixed(2).replace(/0$/,""):e.pm.toFixed(3);

/* ---- a shape as a clean SVG: one path per colour ---- */
function shapeSVG(e,cls){const R=e.rows,hh=R.length,w=R[0].length,b=e.ink===2?0:1,s=10,W=(w+2*b)*s,H=(hh+2*b)*s;
  const svg=document.createElementNS(SVGNS,"svg");svg.setAttribute("viewBox",`0 0 ${W} ${H}`);svg.setAttribute("class",cls);svg.setAttribute("aria-hidden","true");
  let dg="",dor="";
  for(let i=-b;i<hh+b;i++)for(let j=-b;j<w+b;j++){const inside=i>=0&&i<hh&&j>=0&&j<w,on=inside&&R[i][j]==="1";
    const green=e.ink===0?!on:on;const d=`M${(j+b)*s+.5} ${(i+b)*s+.5}h9v9h-9z`;if(green)dg+=d;else dor+=d;}
  for(const [d,c] of [[dg,"cg"],[dor,"co"]]){if(!d)continue;const p=document.createElementNS(SVGNS,"path");p.setAttribute("d",d);p.setAttribute("class",c);svg.appendChild(p);}
  return svg;}

/* ---- hero ---- */
$("h-shapes").textContent=fmt(E.length);
$("h-found").textContent=fmt(E.filter(e=>e.n).length);
$("h-one").textContent=fmt(E.filter(e=>e.n===1).length);
$("h-never").textContent=fmt(E.filter(e=>!e.n).length);

/* ---- browse ---- */
const F={g:"all",ink:"all",q:"",sort:"rare",never:true,show:60};
const gc=$("gchips");
[["all","everything",E.length]].concat(GA.groups.map(g=>[g,g.toLowerCase(),E.filter(e=>e.g===g).length])).forEach(([k,t,n])=>{
  const b=h("button",null,`${t} ${n}`,gc);b.type="button";b.dataset.k=k;b.setAttribute("aria-pressed",String(k===F.g));
  b.addEventListener("click",()=>{F.g=k;Array.from(gc.children).forEach(c=>c.setAttribute("aria-pressed",String(c===b)));cards();});});
$("inks").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{F.ink=b.dataset.k;$("inks").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));cards();}));
$("sort").addEventListener("change",()=>{F.sort=$("sort").value;cards();});
$("never").addEventListener("click",()=>{F.never=!F.never;$("never").setAttribute("aria-pressed",String(F.never));cards();});
$("q").addEventListener("input",()=>{F.q=$("q").value.trim().toLowerCase();cards();});
function cards(keep){const box=$("cards");box.textContent="";if(!keep)F.show=60;
  let L=E.filter(e=>(F.g==="all"||e.g===F.g)&&(F.ink==="all"||String(e.ink)===F.ink||e.ink===2)&&(F.never||e.n)&&
    (!F.q||(e.name+" "+e.g+" "+way(e)).toLowerCase().includes(F.q)));
  const gi=g=>GA.groups.indexOf(g);
  if(F.sort==="rare")L.sort((a,b)=>(a.n?0:1)-(b.n?0:1)||a.pm-b.pm||a.name.localeCompare(b.name));
  else if(F.sort==="common")L.sort((a,b)=>b.pm-a.pm||a.name.localeCompare(b.name));
  else L.sort((a,b)=>gi(a.g)-gi(b.g)||a.name.localeCompare(b.name,undefined,{numeric:true})||b.ink-a.ink);
  $("shown").textContent=`${fmt(L.length)} of ${fmt(E.length)} shapes match.`+(L.length>F.show?` Showing the first ${fmt(F.show)}.`:"");
  const more=$("more");more.hidden=L.length<=F.show;more.textContent=`Show ${fmt(Math.min(120,L.length-F.show))} more`;
  for(const e of L.slice(0,F.show)){const [rl,rc]=rarity(e);const c=h("button","gcard"+(e.i===SEL?" on":""),null,box);c.type="button";c.dataset.i=e.i;
    c.setAttribute("aria-label",`${e.name}, ${way(e)}: ${e.n?fmt(e.n)+" perfect":"never found"}, ${rl}`);
    const th=h("span","gthumb",null,c);th.appendChild(shapeSVG(e,"gsvg"));
    h("span","gname",e.name,c);h("span","gway",way(e),c);
    const ln=h("span","gline",null,c);h("b",null,e.n?fmt(e.n):"0",ln);h("span","rtag "+rc,rl,ln);
    c.addEventListener("click",()=>{pick(e.i,true);});}}

$("more").addEventListener("click",()=>{F.show+=120;cards(true);});

/* ---- the chosen shape ---- */
let SEL=-1;
function pick(i,scroll){SEL=i;const e=E[i];history.replaceState(null,"","#g="+encodeURIComponent(e.id));
  document.querySelectorAll(".gcard").forEach(c=>c.classList.toggle("on",+c.dataset.i===i));
  $("h-shape").textContent=e.name;
  const big=$("bigshape");big.textContent="";big.appendChild(shapeSVG(e,"gsvg big"));
  const cap=$("bigcap");cap.textContent="";h("b",null,way(e),cap);cap.append(` · ${e.g.toLowerCase()}`+(e.ink===2?"":", with its border"));
  if(e.page){cap.append(" · ");const a=h("a",null,"its page",cap);a.href=e.page;}
  const st=$("stats");st.textContent="";const [rl,rc]=rarity(e);
  const tile=(big,small,cls)=>{const d=h("div",cls||null,null,st);h("b",null,big,d);h("small",null,small,d);};
  tile(fmt(e.n),`perfect ${e.n===1?"copy":"copies"} to ring ${fmt(e.upto)}`);
  tile(rl,e.n?`${perM(e)} per million rings searched`:`in ${fmt(e.upto)} rings`,"rt "+rc);
  if(e.ex!=null)tile(fmt(e.ex),"places the shape itself came out exact, border or not");
  if(e.n)tile(e.lo===e.hi?e.lo.toFixed(2)+"°":`${e.lo.toFixed(1)}° to ${e.hi.toFixed(1)}°`,"angle from the apex (45° is the side, 63.43° the 1/2 line)");
  if(e.wall)tile(`${e.wall-1}/${e.wall}`,`proved wall: no perfect copy is ever steeper than ${(Math.atan(e.wall/(e.wall-1))*180/Math.PI).toFixed(2)}°`);
  $("gnote").textContent=e.note||"";$("gnote").hidden=!e.note;
  pyr();locs();if(scroll)$("detail").scrollIntoView({behavior:"smooth",block:"start"});}

/* ---- the pyramid, same scale for every shape ---- */
let PTS=[];
const FAN=[[1,"side","45°"],[2/3,"2/3","56.31°"],[1/2,"1/2","63.43°"]];
function pyr(){const e=E[SEL],C=col(),cv=$("pyr"),W=900,H=520,g=setup(cv,W,H);g.fillStyle=C.panel;g.fillRect(0,0,W,H);
  const top=24,base=H-50,cx=W/2,sc=Math.min(base-top,W/2-40)/DEEP,X=(k,s)=>cx+s*k*sc,Y=n=>top+n*sc;
  for(const s of [1,-1])for(const [f,lab,a] of FAN){g.beginPath();g.moveTo(cx,top);g.lineTo(X(f*DEEP,s),Y(DEEP));
    g.strokeStyle=lab==="side"?C.edge:C.line;g.lineWidth=lab==="2/3"?1.6:1.2;g.stroke();
    g.fillStyle=C.muted;g.font="12px IBM Plex Mono, monospace";g.textAlign="center";g.fillText(`${lab} ${a}`,X(f*DEEP,s),Y(DEEP)+(lab==="2/3"?16:32));}
  g.fillStyle=C.muted;g.font="12px IBM Plex Mono, monospace";g.textAlign="center";g.fillText("ring 0",cx,top-8);
  g.fillText("ring 10,000,000",cx,Y(DEEP)+4);
  if(e.upto<DEEP){const y=Y(e.upto);g.setLineDash([6,6]);g.strokeStyle=C.fg;g.lineWidth=1.4;g.beginPath();g.moveTo(cx-e.upto*sc-30,y);g.lineTo(cx+e.upto*sc+30,y);g.stroke();g.setLineDash([]);
    g.fillStyle=C.fg;g.textAlign="left";g.fillText(`searched to ring ${fmt(e.upto)}`,cx+e.upto*sc+36,y+4);}
  PTS=[];const P=e.pts;
  for(let j=0;j<P.length;j+=2){const n=P[j],k=P[j+1];for(const s of [1,-1]){const x=X(k,s),y=Y(n);g.beginPath();g.arc(x,y,P.length>60?3:4,0,7);g.fillStyle=C.gold;g.fill();PTS.push([x,y,j/2]);}}
  if(!e.n){g.fillStyle=C.muted;g.font="500 15px Instrument Sans, sans-serif";g.textAlign="center";g.fillText("never found perfect",cx,Y(DEEP*0.45));}
  say(null);}
function say(j){const e=E[SEL],el=$("pyrsay");el.textContent="";
  if(j==null){el.textContent=e.n?`${fmt(e.n)} perfect ${e.n===1?"copy":"copies"}${e.n>e.pts.length/2?`, ${fmt(e.pts.length/2)} drawn`:""}. Move over a dot to read it, tap to open it.`:`No perfect copy in ${fmt(e.upto)} rings.`;return;}
  const n=e.pts[2*j],k=e.pts[2*j+1];el.append(`Copy ${j+1}: ring ${fmt(n)}, square ${fmt(k)}, ${ang(n,k)} · `);const a=h("a",null,"open it in the explorer",el);a.href=link(n,k);}
const ang=(n,k)=>(Math.atan(n/k)*180/Math.PI).toFixed(3)+"°";
const link=(n,k)=>`../explorer/#n=${n}&k=${k}&z=5`;
function near(ev){const cv=$("pyr"),b=cv.getBoundingClientRect(),x=(ev.clientX-b.left)*900/b.width,y=(ev.clientY-b.top)*520/b.height;
  let best=null,bd=100;for(const q of PTS){const d=(q[0]-x)**2+(q[1]-y)**2;if(d<bd){bd=d;best=q[2];}}return best;}
$("pyr").addEventListener("pointermove",ev=>{const j=near(ev);if(j!=null)say(j);});
$("pyr").addEventListener("click",ev=>{const j=near(ev);if(j!=null){say(j);const r=$("locs").children[j];if(r){r.classList.add("hit");setTimeout(()=>r.classList.remove("hit"),1200);}}});

function locs(){const e=E[SEL],tb=$("locs");tb.textContent="";const m=e.pts.length/2;
  $("locsay").textContent=!e.n?"None yet.":m<e.n?`${fmt(m)} of the ${fmt(e.n)} copies, spread evenly from the first to the last. Each ring and square is the middle of the shape.`:`Every copy, by ring. Each ring and square is the middle of the shape.`;
  $("h-locs").hidden=$("locsay").hidden=false;tb.parentNode.parentNode.hidden=!e.n;
  for(let j=0;j<m;j++){const n=e.pts[2*j],k=e.pts[2*j+1],tr=h("tr",null,null,tb);h("td","mono",String(j+1),tr);h("td","mono",fmt(n),tr);h("td","mono",fmt(k),tr);h("td","mono",ang(n,k),tr);
    const td=h("td",null,null,tr),a=h("a",null,"explorer",td);a.href=link(n,k);}}

/* ---- start: the hash, or SISI ---- */
function fromHash(){const q=new URLSearchParams(location.hash.slice(1)).get("g");const i=q?E.findIndex(e=>e.id===q):-1;
  return i>=0?i:E.findIndex(e=>e.id==="W:SISI h5 S3:1");}
SEL=fromHash();cards();pick(SEL,false);
let raf=0;const again=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(pyr);};
if(window.matchMedia)matchMedia("(prefers-color-scheme: dark)").addEventListener("change",again);
new MutationObserver(again).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(again);
})();
