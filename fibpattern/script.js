// The Fibonacci Pattern: binary read with places worth 1, 2, 3, 5, 8 ..., in three line-ups,
// and the sorted picture that repeats itself.
(function(){
"use strict";
const D=window.FIBPAT,$=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const FIB=[1,2];while(FIB.length<80)FIB.push(FIB[FIB.length-1]+FIB[FIB.length-2]);
const bitsOf=n=>{const b=[];while(n>0){b.push(n%2);n=Math.floor(n/2);}return b;};
const moved=v=>v.slice(1).concat(v[0]);
// a line-up says which row has its first place moved to the end
function reader(place,moveBits,movePlaces){
  return function(n){let b=bitsOf(n),v=b.map((_,k)=>place(k));if(moveBits)b=moved(b);if(movePlaces)v=moved(v);let s=0;for(let k=0;k<b.length;k++)if(b[k])s+=v[k];return s;};
}
const fib=k=>FIB[k];
const LU={
  neither:{label:"neither moved",mb:false,mp:false,read:reader(fib,false,false)},
  binary:{label:"binary's 1 at the end",mb:true,mp:false,read:reader(fib,true,false)},
  family:{label:"Fibonacci's 1 at the end",mb:false,mp:true,read:reader(fib,false,true)}
};
// where a reading ends: the loop it falls into, smallest member first
function ender(read){
  const home=new Map();
  return function(n){
    const path=[];let x=n,key;
    while(!home.has(x)&&path.indexOf(x)<0){path.push(x);x=read(x);}
    if(home.has(x))key=home.get(x);
    else{const loop=path.slice(path.indexOf(x)),i=loop.indexOf(Math.min.apply(null,loop));key=loop.slice(i).concat(loop.slice(0,i)).join(" → ");loop.forEach(y=>home.set(y,key));}
    path.forEach(y=>{if(!home.has(y))home.set(y,key);});
    return key;
  };
}
Object.keys(LU).forEach(k=>{LU[k].end=ender(LU[k].read);});
const nameOf=key=>key.indexOf("→")<0?"ends at "+key:"ends in the loop "+key;
const data=key=>D.lineups.find(l=>l.key===key);

/* ---------- translate a number ---------- */
let CUR="binary";
function tiles(host,str,vals,movedAt){
  host.textContent="";
  str.forEach((b,k)=>{const t=h("div","tile"+(b?" lit":" off")+(k===movedAt?" moved":""),null,host);h("span","sg","",t);h("div","dg",String(b),t);h("span","pv",fmt(vals[k]),t);});
}
function run(){
  const n=Math.floor(Number(String($("num").value).replace(/[^\d]/g,""))),L=LU[CUR];
  document.querySelectorAll("#lineups button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===CUR));
  $("th1").textContent="The number in binary: places 1, 2, 4, 8";
  $("th2").textContent=(L.mb?"With binary's 1 at the end, read in ":"The same string, read in ")+(L.mp?"2, 3, 5, 8 ... 1":"1, 2, 3, 5, 8");
  if(!n||n<1||n>1e12){["t1","t2","chain"].forEach(id=>$(id).textContent="");$("out").textContent="Type a whole number from 1 up to a trillion.";return;}
  const b=bitsOf(n),len=b.length,s=L.mb?moved(b):b;let pv=b.map((_,k)=>FIB[k]);if(L.mp)pv=moved(pv);
  const v=L.read(n),parts=pv.filter((_,k)=>s[k]);
  tiles($("t1"),b,b.map((_,k)=>Math.pow(2,k)),L.mb?0:-1);tiles($("t2"),s,pv,(L.mb||L.mp)?len-1:-1);
  const chain=[n];let x=n;for(let i=0;i<80;i++){x=L.read(x);if(chain.indexOf(x)>=0)break;chain.push(x);}
  $("out").textContent=fmt(n)+" is "+b.join(" ")+", smallest place first."+(L.mb?" With the 1 at the end it's "+s.join(" ")+".":"")+" That reads as "+parts.join(" + ")+" = "+fmt(v)+". "+
    (v===n?"It reads as itself.":"Keep going and it ends on "+fmt(x)+".");
  const host=$("chain");host.textContent="";
  chain.forEach((y,i)=>{if(i)h("i",null,"→",host);h("b",null,fmt(y),host);});
  h("i",null,"→",host);h("b",null,fmt(x),host);h("i",null,x===n?"reads as itself":"and stays",host);
}
["binary","family","neither"].forEach(k=>{const b=h("button",null,LU[k].label,$("lineups"));b.type="button";b.dataset.k=k;b.addEventListener("click",()=>{CUR=k;run();});});
$("num").addEventListener("input",run);run();

/* ---------- the pictures ---------- */
// Odd numbers, 256 to a row. The reading of 2(256 r + c) + 1 is what column c adds plus what row r adds,
// because the column's bits and the row's bits sit on separate places. Row 0 holds the short numbers
// and is read directly.
const W=256,R=256;
const hex=v=>{const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(v)||[0,"80","80","80"];return [parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16)];};
function grid(read){
  const V=new Int32Array(W*R);
  for(let r=0;r<R;r++)for(let c=0;c<W;c++)V[r*W+c]=read(2*(W*r+c)+1);
  const A=new Array(W),B=new Array(R);
  for(let c=0;c<W;c++)A[c]=V[W+c]-V[W];
  for(let r=0;r<R;r++)B[r]=V[r*W];
  for(let t=0;t<400;t++){const r=1+(t*37)%(R-1),c=(t*101)%W;if(V[r*W+c]!==A[c]+B[r])console.error("the column and row split is wrong at",r,c);}
  const cols=[...Array(W).keys()],rows=[...Array(R).keys()],key=r=>r===0?-1:B[r];
  return {V:V,A:A,B:B,cols:cols,rows:rows,colSorted:cols.slice().sort((a,b)=>A[a]-A[b]||a-b),rowSorted:rows.slice().sort((a,b)=>key(a)-key(b)||a-b)};
}
function paint(cv,G,end,key,step){
  const css=getComputedStyle(document.documentElement),L=hex(css.getPropertyValue("--lg").trim()),Bg=hex(css.getPropertyValue("--panel").trim());
  cv.width=W;cv.height=R;
  const g=cv.getContext("2d"),img=g.createImageData(W,R),d=img.data,co=step>=1?G.colSorted:G.cols,ro=step>=2?G.rowSorted:G.rows;
  for(let y=0;y<R;y++)for(let x=0;x<W;x++){const on=end(G.V[ro[y]*W+co[x]])===key,p=on?L:Bg,i=4*(y*W+x);d[i]=p[0];d[i+1]=p[1];d[i+2]=p[2];d[i+3]=255;}
  g.putImageData(img,0,0);
}
let STEP=2;
const STEPS=["as counted","sort the columns","sort the rows"];
const PANELS=[
  {cv:"cvA",out:"outA",chips:"endsA",lu:"binary",key:"3"},
  {cv:"cvB",out:"outB",chips:"endsB",lu:"family",key:"3"}
];
PANELS.forEach(P=>{P.G=grid(LU[P.lu].read);});
function about(P){
  const lit=P.G.V.reduce((a,v)=>a+(LU[P.lu].end(v)===P.key?1:0),0);
  return fmt(lit)+" of these "+fmt(W*R)+" odd numbers end at "+P.key+". Move over the picture to read off a number.";
}
function draw(){
  document.querySelectorAll("#steps button").forEach((b,i)=>b.setAttribute("aria-pressed",i===STEP));
  PANELS.forEach(P=>{
    document.querySelectorAll("#"+P.chips+" button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===P.key));
    paint($(P.cv),P.G,LU[P.lu].end,P.key,STEP);$(P.out).textContent=about(P);
  });
}
STEPS.forEach((s,i)=>{const b=h("button",null,(i+1)+". "+s,$("steps"));b.type="button";b.addEventListener("click",()=>{STEP=i;draw();});});
PANELS.forEach(P=>{
  data(P.lu).ends.forEach(e=>{const k=e.loop.join(" → "),b=h("button",null,"ends at "+k,$(P.chips));b.type="button";b.dataset.k=k;b.addEventListener("click",()=>{P.key=k;draw();});});
  const cv=$(P.cv),tell=ev=>{
    const r=cv.getBoundingClientRect(),p=ev.touches?ev.touches[0]:ev,fx=(p.clientX-r.left)/r.width,fy=(p.clientY-r.top)/r.height;
    if(fx<0||fx>=1||fy<0||fy>=1)return;
    const co=STEP>=1?P.G.colSorted:P.G.cols,ro=STEP>=2?P.G.rowSorted:P.G.rows,c=co[Math.floor(fx*W)],rw=ro[Math.floor(fy*R)],n=2*(W*rw+c)+1,v=P.G.V[rw*W+c];
    $(P.out).textContent=fmt(n)+" reads as "+fmt(v)+(rw>0?" (its column adds "+fmt(P.G.A[c])+", its row adds "+fmt(P.G.B[rw])+")":"")+" and "+nameOf(LU[P.lu].end(v))+".";
  };
  cv.addEventListener("mousemove",tell);cv.addEventListener("touchstart",tell,{passive:true});cv.addEventListener("touchmove",tell,{passive:true});
  cv.addEventListener("mouseleave",()=>{$(P.out).textContent=about(P);});
});
draw();

/* ---------- against the 369 ---------- */
(function(){
  const r369=reader(k=>3*(k+1),true,false),e369=ender(r369);
  paint($("cvC"),PANELS[0].G,LU.binary.end,"3",2);
  paint($("cvD"),grid(r369),e369,"27 → 39 → 42",2);
})();

/* ---------- the figures ---------- */
(function(){
  const b=data("binary").sorted,f=data("family").sorted,p=D.plain369;
  const steps=s=>{const v=s.row_steps.map(x=>x[0]);return v.length>1?v.slice(0,-1).join(", ")+" or "+v[v.length-1]:String(v[0]);};
  $("s-twins").textContent="With binary's 1 at the end, "+b.row_twins+" of the 255 full rows add exactly the same amount as some other row, so they come out identical. Only "+b.row_distinct+
    " different amounts turn up. With Fibonacci's 1 at the end it's "+f.row_twins+" of 255, in groups of up to "+f.row_group+", and only "+f.row_distinct+" different amounts.";
  $("s-cols").textContent="The 256 columns add only "+b.col_distinct+" different amounts"+(f.col_distinct===b.col_distinct?" in either line-up":"")+", so "+b.col_twins+
    " of them have a twin. Sorted, twin columns sit side by side, which is what makes the picture blocky.";
  const span=b.col_hi-b.col_lo+1;
  $("s-slide").textContent="With binary's 1 at the end the columns add every amount from "+b.col_lo+" to "+b.col_hi+", so a row is "+span+" readings wide. Neighbouring row amounts are "+steps(b)+" apart. "+
    b.row_steps.map((x,i)=>{const keep=Math.max(0,span-x[0]),who=(i?"One":"A row")+" that adds "+x[0]+" more ";return who+(keep?"shows "+keep+(i?".":" of the same "+span+" readings again, slid sideways."):"shares nothing with the row before.");}).join(" ");
  $("s-fam").textContent="With Fibonacci's 1 at the end the columns reach from "+f.col_lo+" to "+f.col_hi+", and neighbouring row amounts are "+steps(f)+" apart. The rows reach across each other much more, and "+
    f.row_twins+" of 255 have a twin against "+b.row_twins+". More of that picture is a copy of something above it.";
  const three=p.row_steps.find(x=>x[0]===3),all=p.row_steps.reduce((a,x)=>a+x[1],0);
  $("s-369").textContent="Its row amounts climb by 3 in "+three[1]+" of "+all+" steps, and a row reaches from "+p.col_lo+" to "+p.col_hi+". So each row shows almost exactly what the row above shows, slid along by one step, and those small slides join into long stripes. Only "+
    fmt(p.readings)+" different readings turn up at all.";
  $("s-both").textContent="Twins aren't special to Fibonacci. In the 369, 3 + 6 = 9, so it has twin rows as well: "+p.row_twins+" of 255, more than Fibonacci's "+b.row_twins+
    ". Any places that aren't spaced like binary's will have them. What sets the two pictures apart is how far the row amounts are spread, not whether rows repeat.";
  $("s-tiles").textContent="Fibonacci places grow almost as fast as binary does, so the row amounts are spread from "+fmt(b.row_lo)+" to "+fmt(b.row_hi)+" while a row is only "+span+" wide. "+fmt(b.readings)+
    " different readings turn up, against "+fmt(p.readings)+". Neighbouring rows share part of a row or nothing, so there are repeated tiles and no stripes.";
  const tb=$("vs");
  tb.innerHTML="<thead><tr><th></th><th>Fibonacci places</th><th>The plain 369</th></tr></thead>";
  const body=h("tbody",null,null,tb);
  [["Different readings that turn up",s=>fmt(s.readings)],
   ["Different column amounts",s=>s.col_distinct+" ("+s.col_lo+" to "+s.col_hi+")"],
   ["Different row amounts",s=>s.row_distinct+" ("+fmt(s.row_lo)+" to "+fmt(s.row_hi)+")"],
   ["Step from one row amount to the next",s=>s.row_steps.slice().sort((x,y)=>y[1]-x[1]).map(x=>x[0]+" ("+(x[1]===1?"once":x[1]+" times")+")").join(", ")],
   ["Rows with a twin, of 255",s=>String(s.row_twins)]
  ].forEach(row=>{const tr=h("tr",null,null,body);h("th",null,row[0],tr);h("td","mono",row[1](b),tr);h("td","mono",row[1](p),tr);});
})();

/* ---------- where every number ends ---------- */
(function(){
  const cols=[13,21,33,67],tb=$("endtbl"),T=D.limit;
  tb.innerHTML="<thead><tr><th>Line-up</th><th>Binary places</th><th>Fibonacci places</th>"+cols.map(c=>"<th>"+c+" reads as</th>").join("")+"<th>Where numbers end, to a million</th></tr></thead>";
  const body=h("tbody",null,null,tb);
  const share=c=>c/T<0.001?(c===1?"1 number":fmt(c)+" numbers"):c/T>0.999?"every other number":(c/T*100).toFixed(1)+"%";
  D.lineups.forEach(l=>{
    const tr=h("tr",null,null,body);h("th",null,l.label,tr);h("td","mono",l.binary,tr);h("td","mono",l.places,tr);
    cols.forEach(c=>h("td","mono",String(l.reads[D.show.indexOf(c)]),tr));
    const td=h("td",null,null,tr);
    l.ends.forEach(e=>{const row=h("div","chain",null,td);row.style.marginBottom=".45rem";h("b",null,fmt(e.loop[0]),row);h("i",null,"reads as itself, "+share(e.count),row);});
  });
  const f=data("family"),one=f.ends.find(e=>e.loop[0]===1),three=f.ends.find(e=>e.loop[0]===3),sh=f.by_length.map(x=>x.share1);
  $("s-half").textContent="Up to a million, "+fmt(one.count)+" numbers end at 1 and "+fmt(three.count)+" end at 3. That's "+(one.count/T*100).toFixed(2)+"% against "+(three.count/T*100).toFixed(2)+
    "%. It isn't an exact rule: length by length, from "+f.by_length[0].bits+" to "+f.by_length[f.by_length.length-1].bits+" bits, the share ending at 1 runs from "+(Math.min.apply(null,sh)*100).toFixed(1)+"% to "+(Math.max.apply(null,sh)*100).toFixed(1)+"%.";
})();
})();
