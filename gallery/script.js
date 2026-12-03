// The Gallery of Endings: one picture for every ending in every family, and a viewer to zoom in.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const M1=[1,3,6,9];for(let d=10;M1.length<80;d+=10)M1.push(d+3,d+5,d+8);
const FIB=[1,2];while(FIB.length<80)FIB.push(FIB[FIB.length-1]+FIB[FIB.length-2]);
const FAMS=[
  {name:"3 6 9 12",label:"the plain 369",place:k=>3*(k+1)},
  {name:"3 6 9 13",label:"one bump, at 13",place:k=>3*(k+1)+(k===3?1:0)},
  {name:"1 3 6 9 13",label:"a 1 in front",place:k=>M1[k]},
  {name:"7 14 21",label:"the 7 14 21",place:k=>7*(k+1)},
  {name:"5 10 15",label:"the 5s",place:k=>5*(k+1)},
  {name:"8 16 24",label:"the 8s",place:k=>8*(k+1)},
  {name:"1 2 3 4",label:"counting numbers",place:k=>k+1},
  {name:"1 2 3 5 8",label:"Fibonacci numbers",place:k=>FIB[k]},
  {name:"1 4 9 16",label:"squares",place:k=>(k+1)*(k+1)}
];
// the 1 at the end: drop the 1's bit and put it last, then read the string with the family's places
function step(x,place){let s=0,k=0,first=x%2;x=Math.floor(x/2);while(x>0){if(x%2)s+=place(k);x=Math.floor(x/2);k++;}return s+(first?place(k):0);}
// where a number ends: a key naming the loop, smallest member first
function ender(place){
  const home=new Map();
  return function(n){
    const path=[];let x=n,key=null;
    while(!home.has(x)&&path.indexOf(x)<0){path.push(x);x=step(x,place);}
    if(home.has(x))key=home.get(x);
    else{const loop=path.slice(path.indexOf(x)),i=loop.indexOf(Math.min.apply(null,loop));key=loop.slice(i).concat(loop.slice(0,i)).join(" → ");loop.forEach(y=>home.set(y,key));}
    path.forEach(y=>{if(!home.has(y))home.set(y,key);});
    return key;
  };
}
FAMS.forEach(f=>{f.end=ender(f.place);});
const nameOf=key=>key.indexOf("→")<0?"ends at "+key:"loop "+key;
const css=()=>{const c=getComputedStyle(document.documentElement);return {lit:c.getPropertyValue("--lg").trim(),bg:c.getPropertyValue("--panel").trim()};};

/* ---------- state ---------- */
const S={fam:1,key:null,width:100,count:10000,odd:false,zoom:1,ox:0,oy:0};
const ZOOMS=[1,2,4,8,16],WIDTHS=[64,100,128,200,256],COUNTS=[10000,40000,160000];
const numberAt=i=>S.odd?2*i+1:i+1;             // the number in cell i
let off=null,rows=0,lit=0;

function build(){
  // one pixel per number, on a hidden canvas; the viewer draws a window of it
  const f=FAMS[S.fam],c=css();rows=Math.ceil(S.count/S.width);lit=0;
  off=document.createElement("canvas");off.width=S.width;off.height=rows;
  const g=off.getContext("2d"),img=g.createImageData(S.width,rows),d=img.data;
  const hex=v=>{const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(v)||[0,"80","80","80"];return [parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16)];};
  const L=hex(c.lit),B=hex(c.bg);
  for(let i=0;i<S.width*rows;i++){
    const on=i<S.count&&f.end(numberAt(i))===S.key,p=on?L:B;if(on)lit++;
    d[4*i]=p[0];d[4*i+1]=p[1];d[4*i+2]=p[2];d[4*i+3]=255;
  }
  g.putImageData(img,0,0);
}
function clamp(){
  const vw=S.width/S.zoom,cv=$("view"),vh=vw*cv.height/cv.width;
  S.ox=Math.max(0,Math.min(S.width-vw,S.ox));S.oy=Math.max(0,Math.min(Math.max(0,rows-vh),S.oy));
}
function paint(){
  const cv=$("view"),box=cv.parentElement.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);
  const wcss=Math.max(240,box.width),hcss=Math.min(wcss*rows/S.width,Math.max(320,window.innerHeight*0.72));
  cv.style.height=hcss+"px";cv.width=Math.round(wcss*dpr);cv.height=Math.round(hcss*dpr);
  clamp();
  const g=cv.getContext("2d"),vw=S.width/S.zoom,vh=vw*cv.height/cv.width,c=css();
  g.imageSmoothingEnabled=false;g.fillStyle=c.bg;g.fillRect(0,0,cv.width,cv.height);
  g.drawImage(off,S.ox,S.oy,vw,vh,0,0,cv.width,cv.height);
}
function describe(extra){
  const f=FAMS[S.fam];
  $("what").textContent=f.name+" ("+f.label+"), "+nameOf(S.key)+". "+fmt(lit)+" of the first "+fmt(S.count)+(S.odd?" odd numbers":" numbers")+
    " are lit, "+(lit/S.count*100).toFixed(lit/S.count<0.1?1:0)+"%. "+S.width+" to a row"+(S.zoom>1?", zoomed in "+S.zoom+" times":"")+"."+(extra?" "+extra:"");
}
function press(id,val){document.querySelectorAll("#"+id+" button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===String(val)));}
function refresh(rebuild){
  if(rebuild)build();
  press("zoom",S.zoom);press("width",S.width);press("count",S.count);press("feed",S.odd?"odd":"all");
  document.querySelectorAll("#wall button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.f===S.fam&&b.dataset.k===S.key));
  paint();describe();
}

/* ---------- controls ---------- */
function chips(id,list,label,on){list.forEach(v=>{const b=h("button",null,label(v),$(id));b.type="button";b.dataset.v=String(v);b.addEventListener("click",()=>on(v));});}
chips("zoom",ZOOMS,v=>v===1?"whole map":v+"×",v=>{const cv=$("view"),vw=S.width/S.zoom,vh=vw*cv.height/cv.width,cx=S.ox+vw/2,cy=S.oy+vh/2;S.zoom=v;const nw=S.width/v;S.ox=cx-nw/2;S.oy=cy-nw*cv.height/cv.width/2;refresh(false);});
chips("width",WIDTHS,v=>String(v),v=>{S.width=v;S.ox=S.oy=0;refresh(true);});
chips("count",COUNTS,v=>fmt(v),v=>{S.count=v;S.ox=S.oy=0;refresh(true);});
chips("feed",["all","odd"],v=>v==="all"?"every number":"odd numbers only",v=>{S.odd=v==="odd";refresh(true);});

/* ---------- moving around ---------- */
(function(){
  const cv=$("view");let drag=null,lastTap=0;
  const cell=ev=>{const r=cv.getBoundingClientRect(),vw=S.width/S.zoom,vh=vw*r.height/r.width;
    return {x:S.ox+(ev.clientX-r.left)/r.width*vw,y:S.oy+(ev.clientY-r.top)/r.height*vh,vw:vw,vh:vh,r:r};};
  function zoomAt(ev){
    const c=cell(ev),i=ZOOMS.indexOf(S.zoom),z=ZOOMS[(i+1)%ZOOMS.length];
    S.zoom=z;const nw=S.width/z,nh=nw*c.r.height/c.r.width;S.ox=c.x-nw/2;S.oy=c.y-nh/2;refresh(false);
  }
  cv.addEventListener("pointerdown",ev=>{cv.setPointerCapture(ev.pointerId);drag={x:ev.clientX,y:ev.clientY,ox:S.ox,oy:S.oy,moved:false};cv.classList.add("drag");});
  cv.addEventListener("pointermove",ev=>{
    const c=cell(ev);
    if(drag){const dx=(ev.clientX-drag.x)/c.r.width*c.vw,dy=(ev.clientY-drag.y)/c.r.height*c.vh;
      if(Math.abs(ev.clientX-drag.x)+Math.abs(ev.clientY-drag.y)>4)drag.moved=true;
      S.ox=drag.ox-dx;S.oy=drag.oy-dy;paint();return;}
    const col=Math.floor(c.x),row=Math.floor(c.y),i=row*S.width+col;
    if(col>=0&&col<S.width&&row>=0&&i<S.count){const n=numberAt(i);describe(fmt(n)+" "+nameOf(FAMS[S.fam].end(n))+".");}
  });
  const up=ev=>{if(!drag)return;const moved=drag.moved;drag=null;cv.classList.remove("drag");
    if(!moved){const now=Date.now();if(now-lastTap<350){zoomAt(ev);lastTap=0;}else lastTap=now;}};
  cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",()=>{drag=null;cv.classList.remove("drag");});
  window.addEventListener("resize",()=>paint());
})();

/* ---------- the wall: every ending in every family ---------- */
(function(){
  const host=$("wall"),N=10000,SIDE=100,c=css();
  FAMS.forEach((f,fi)=>{
    const count={};for(let n=1;n<=N;n++){const k=f.end(n);count[k]=(count[k]||0)+1;}
    const keys=Object.keys(count).sort((a,b)=>count[b]-count[a]);
    f.keys=keys;
    const hd=h("p","famhead",f.name,host);h("small",null,f.label+", "+keys.length+(keys.length===1?" ending":" endings"),hd);
    const wall=h("div","wall",null,host);
    keys.slice(0,8).forEach(key=>{
      const b=h("button",null,null,wall);b.type="button";b.dataset.f=fi;b.dataset.k=key;
      const cv=h("canvas",null,null,b);cv.width=cv.height=SIDE;
      const g=cv.getContext("2d");g.fillStyle=c.bg;g.fillRect(0,0,SIDE,SIDE);g.fillStyle=c.lit;
      for(let n=1;n<=N;n++)if(f.end(n)===key)g.fillRect((n-1)%SIDE,Math.floor((n-1)/SIDE),1,1);
      h("b",null,nameOf(key),b);h("span",null,fmt(count[key])+(count[key]===1?" number":" numbers"),b);
      b.setAttribute("aria-label",f.name+", "+nameOf(key));
      b.addEventListener("click",()=>{S.fam=fi;S.key=key;S.zoom=1;S.ox=S.oy=0;refresh(true);$("h-view").scrollIntoView({behavior:"smooth"});});
    });
    if(keys.length>8)h("p","muted small","and "+(keys.length-8)+" rarer endings",host);
  });
})();
S.key=FAMS[S.fam].keys[1];          // open on 3 6 9 13, ends at 22
refresh(true);
})();
