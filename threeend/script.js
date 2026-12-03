// The 3 at the End: binary the usual way, read with places worth 6, 9, 12 ... and then 3.
(function(){
"use strict";
const D=window.THREEEND,$=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
// bits smallest place first; the places are 6, 9, 12 ... with the 3 under the top bit
const bitsOf=n=>{const b=[];while(n>0){b.push(n%2);n=Math.floor(n/2);}return b;};
const placesFor=L=>{const v=[];for(let k=1;k<L;k++)v.push(3*(k+1));v.push(3);return v;};
const read=n=>{const b=bitsOf(n),v=placesFor(b.length);return b.reduce((a,x,k)=>a+(x?v[k]:0),0);};
const LOOP=[30,39];

/* ---------- translate a number ---------- */
function tiles(host,str,vals,movedAt){
  host.textContent="";
  str.forEach((b,k)=>{const t=h("div","tile"+(b?" lit":" off")+(k===movedAt?" moved":""),null,host);h("span","sg","",t);h("div","dg",String(b),t);h("span","pv",fmt(vals[k]),t);});
}
function run(){
  const n=Math.floor(Number(String($("num").value).replace(/[^\d]/g,"")));
  if(!n||n<1||n>1e12){["t1","t2","chain"].forEach(id=>$(id).textContent="");$("out").textContent="Type a whole number from 1 up to a trillion.";return;}
  const b=bitsOf(n),L=b.length,pv=placesFor(L),v=read(n),parts=pv.filter((_,k)=>b[k]);
  tiles($("t1"),b,b.map((_,k)=>Math.pow(2,k)),-1);tiles($("t2"),b,pv,L-1);
  const chain=[n];let x=n;for(let i=0;i<60;i++){x=read(x);if(chain.indexOf(x)>=0)break;chain.push(x);}
  const inLoop=LOOP.indexOf(x)>=0;
  $("out").textContent=fmt(n)+" is "+b.join(" ")+", smallest place first. On 6, 9, 12 ... 3 that reads as "+parts.join(" + ")+" = "+fmt(v)+". "+
    (v===n?"It reads as itself.":"Keep going and it ends "+(inLoop?"in the loop 30, 39.":"on "+fmt(x)+", which reads as itself."));
  const host=$("chain");host.textContent="";
  chain.forEach((y,i)=>{if(i)h("i",null,"→",host);h("b",inLoop&&LOOP.indexOf(y)>=0?"loop":null,fmt(y),host);});
  h("i",null,"→",host);h("b",inLoop?"loop":null,fmt(x),host);
  h("i",null,inLoop?"round the loop":x===n?"reads as itself":"and stays",host);
}
[13,21,9,33,67,42,30,63].forEach(v=>{const b=h("button",null,String(v),$("quick"));b.type="button";b.addEventListener("click",()=>{$("num").value=v;run();});});
$("num").addEventListener("input",run);run();

/* ---------- the numbers that read as 21 ---------- */
(function(){
  const t=D.to21;
  $("s-21").textContent="The numbers that read as 21 are "+t.slice(0,8).map(fmt).join(", ")+" and on. 13 is the smallest, and 21 itself is the second. They come in two runs: a power of 2 plus 5, and a power of 2 plus 16. There are "+t.length+" of them up to a million.";
})();

/* ---------- where every number ends ---------- */
const three=D.lineups.find(l=>l.key==="three");
const share=(c,t)=>c/t<0.001?fmt(c)+" numbers":(c/t*100).toFixed(1)+"%";
function endRow(host,e,total){
  const row=h("div","chain",null,host);row.style.marginBottom=".45rem";
  e.loop.forEach((v,i)=>{if(i)h("i",null,"→",row);h("b",e.loop.length>1?"loop":null,fmt(v),row);});
  h("i",null,(e.loop.length>1?"loop of "+e.loop.length+", ":"reads as itself, ")+share(e.count,total),row);
}
three.ends.forEach(e=>endRow($("ends"),e,D.limit));

/* ---------- maps: 1 to 10,000, one small square per ending ---------- */
(function(){
  const N=10000,SIDE=100,PX=3,home=new Map(),ends=new Array(N+1);
  for(let n=1;n<=N;n++){
    const path=[];let x=n,key;
    while(!home.has(x)&&path.indexOf(x)<0){path.push(x);x=read(x);}
    if(home.has(x))key=home.get(x);
    else{const loop=path.slice(path.indexOf(x)),i=loop.indexOf(Math.min.apply(null,loop));key=loop.slice(i).concat(loop.slice(0,i)).join(" → ");loop.forEach(y=>home.set(y,key));}
    path.forEach(y=>{if(!home.has(y))home.set(y,key);});ends[n]=key;
  }
  const nameOf=key=>key.indexOf("→")<0?"ends at "+key:"loop "+key;
  const count={};for(let n=1;n<=N;n++)count[ends[n]]=(count[ends[n]]||0)+1;
  const order=Object.keys(count).sort((a,b)=>count[b]-count[a]);
  const css=getComputedStyle(document.documentElement),lit=css.getPropertyValue("--lg").trim(),bg=css.getPropertyValue("--panel").trim();
  order.forEach(key=>{
    const cell=h("div","mapcell",null,$("maps"));h("h4",null,nameOf(key),cell);
    const cv=h("canvas",null,null,cell);cv.width=cv.height=SIDE*PX;
    const g=cv.getContext("2d");g.fillStyle=bg;g.fillRect(0,0,cv.width,cv.height);g.fillStyle=lit;
    for(let n=1;n<=N;n++)if(ends[n]===key)g.fillRect(((n-1)%SIDE)*PX,Math.floor((n-1)/SIDE)*PX,PX,PX);
    h("span",null,fmt(count[key])+" numbers, "+(count[key]/N*100).toFixed(0)+"%",cell);
    const tell=ev=>{const r=cv.getBoundingClientRect(),p=ev.touches?ev.touches[0]:ev;
      const c=Math.min(SIDE-1,Math.max(0,Math.floor((p.clientX-r.left)/r.width*SIDE))),w=Math.min(SIDE-1,Math.max(0,Math.floor((p.clientY-r.top)/r.height*SIDE)));
      const n=w*SIDE+c+1;$("mapout").textContent=fmt(n)+" reads as "+fmt(read(n))+": "+nameOf(ends[n])+".";};
    cv.addEventListener("mousemove",tell);cv.addEventListener("touchstart",tell,{passive:true});cv.addEventListener("touchmove",tell,{passive:true});
  });
  $("mapout").textContent=order.length+" endings among the numbers 1 to "+fmt(N)+". Move over a square to read off a number.";
})();

/* ---------- four ways to line them up ---------- */
(function(){
  const cols=[13,33,67,42],tb=$("fourtbl");
  tb.innerHTML="<thead><tr><th>Line-up</th><th>Binary places</th><th>369 places</th>"+cols.map(c=>"<th>"+c+" reads as</th>").join("")+"<th>Where numbers end, to a million</th></tr></thead>";
  const body=h("tbody",null,null,tb);
  D.lineups.forEach(l=>{
    const tr=h("tr",l.key==="three"?"cur":null,null,body);h("th",null,l.label,tr);h("td","mono",l.binary,tr);h("td","mono",l.places,tr);
    cols.forEach(c=>h("td","mono",String(l.reads[D.show.indexOf(c)]),tr));
    const td=h("td",null,null,tr);l.ends.forEach(e=>endRow(td,e,D.limit));
  });
  const u=D.lineups.find(l=>l.key==="usual"),lp=u.ends.find(e=>e.loop.length>1),st=u.ends.find(e=>e.loop.length===1);
  $("s-usual").textContent="With neither row moved there are only two endings. "+(lp.count/D.limit*100).toFixed(1)+"% of numbers up to a million end bouncing between "+lp.loop.join(" and ")+
    ", and the other "+(st.count/D.limit*100).toFixed(1)+"% stop on "+st.loop[0]+". Moving either row on its own breaks that up into four endings.";
})();
})();
