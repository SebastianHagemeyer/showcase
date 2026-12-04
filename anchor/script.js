// The Anchor: six on/off places round an anchor. Left places are listed far to near, right places near to far.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const SYS=[{name:"-7 -5 -1 d 1 3 9",left:[-7,-5,-1],right:[1,3,9]},
           {name:"-5 -3 -1 d 1 7 9",left:[-5,-3,-1],right:[1,7,9]},
           {name:"7 8 9 d 1 2 3",left:[7,8,9],right:[1,2,3]}];
let S=SYS[0],bits=[0,1,0,0,1,1],cur=19;
const places=()=>S.left.concat(S.right);
const str6=n=>n.toString(2).padStart(6,"0");
const withD=s=>s.slice(0,3)+"d"+s.slice(3);
const make=n=>{const s=str6(n),p=places();let t=0;for(let i=0;i<6;i++)if(s[i]==="1")t+=p[i];return t;};
const sum=parts=>parts.length?parts.map((v,i)=>i?(v<0?"- "+(-v):"+ "+v):String(v)).join(" "):"nothing";
function dstr(host,s){const sp=h("span",null,null,host);sp.append(s.slice(0,3));h("i",null,"d",sp);sp.append(s.slice(3));return sp;}

/* ---------- which places ---------- */
SYS.forEach((sys,i)=>{const b=h("button",null,sys.name,$("sys"));b.type="button";b.setAttribute("aria-pressed",String(i===0));
  b.onclick=()=>{S=sys;[...$("sys").children].forEach((c,j)=>c.setAttribute("aria-pressed",String(j===i)));drawAll();};});

/* ---------- the switches ---------- */
function drawSwitches(){
  const host=$("sw"),p=places();host.textContent="";
  for(let i=0;i<6;i++){
    if(i===3){const a=h("div","anch",null,host);h("div","dg","d",a);h("span","pv","anchor",a);}
    const b=h("button",null,null,host);b.type="button";b.setAttribute("aria-pressed",String(!!bits[i]));
    b.setAttribute("aria-label","place worth "+p[i]+", "+(bits[i]?"on":"off"));
    h("div","dg",String(bits[i]),b);h("span","pv",String(p[i]),b);
    b.onclick=()=>{bits[i]^=1;drawSwitches();};
  }
  const s=bits.join(""),on=p.filter((_,i)=>bits[i]),t=on.reduce((a,v)=>a+v,0),n=parseInt(s,2);
  const out=$("swout");out.textContent="";
  out.append(s.slice(0,3));h("i","d","d",out);out.append(s.slice(3)+" makes "+sum(on)+(on.length>1?" = "+t:on.length?"":" = 0")+". Read as ordinary binary, "+s+" is "+n+".");
}

/* ---------- every number in 1s and 0s ---------- */
function drawTable(){
  const by=new Map();for(let n=0;n<64;n++){const v=make(n);if(!by.has(v))by.set(v,[]);by.get(v).push(n);}
  const vals=[...by.keys()].sort((a,b)=>a-b),lo=vals[0],hi=vals[vals.length-1],mid=(lo+hi)/2,host=$("all");host.textContent="";
  const missing=[];for(let v=lo;v<=hi;v++)if(!by.has(v))missing.push(v);
  vals.forEach(v=>{const tr=h("tr",v===mid?"mid":null,null,host);h("td","n",String(v),tr);
    const td=h("td",null,null,tr),box=h("div","strs",null,td);by.get(v).forEach(n=>dstr(box,str6(n)));h("td","w",String(by.get(v).length),tr);});
  const one=vals.filter(v=>by.get(v).length===1);
  $("allnote").textContent="The places "+S.name+" make "+(missing.length?"":"every number ")+"from "+lo+" to "+hi+(missing.length?", except "+missing.join(", "):"")+
    ". That's 64 strings landing on "+vals.length+" numbers, so most numbers can be made more than one way. The balance point is "+mid+
    (mid===0?", right on the anchor.":".")+" Only one way: "+one.join(", ")+".";
}

/* ---------- the 64 strings as ordinary binary ---------- */
function drawGrid(){
  const host=$("grid");host.textContent="";
  for(let n=0;n<64;n++){const v=make(n),b=h("button",(v<0?"neg":v>0?"pos":"zero")+(n===cur?" cur":n===63-cur?" mate":""),null,host);b.type="button";
    h("b",null,String(v),b);h("span",null,str6(n),b);b.setAttribute("aria-label",str6(n)+" makes "+v);
    b.onclick=()=>{cur=n;drawGrid();};}
  const s=str6(cur),p=places(),on=p.filter((_,i)=>s[i]==="1"),f=63-cur,out=$("gridout");out.textContent="";
  out.append(s+" is "+cur+" in ordinary binary. With the anchor back in it's ");out.append(s.slice(0,3));h("i","d","d",out);
  out.append(s.slice(3)+", which makes "+sum(on)+(on.length>1?" = "+make(cur):"")+". Its flip, "+str6(f)+" ("+f+"), makes "+make(f)+".");
}

/* ---------- zeros kept: the translator ---------- */
function worth(side,j){const base=side==="r"?S.right[j%3]:S.left[2-j%3];return BigInt(base)*10n**BigInt(Math.floor(j/3));}
function layout(x){                       // x > 0n: bits, smallest place first, filled out to a multiple of six, with each bit's worth
  let L=x.toString(2).length,w=6*Math.ceil(L/6),hlf=w/2,b=[],pv=[];
  for(let k=0;k<w;k++){b.push(Number((x>>BigInt(k))&1n));pv.push(k<hlf?worth("r",hlf-1-k):worth("l",k-hlf));}
  return {b,pv,hlf,w};
}
function read(x){if(x===0n)return 0n;if(x<0n)return -read(-x);const {b,pv}=layout(x);let t=0n;b.forEach((bit,k)=>{if(bit)t+=pv[k];});return t;}
const big=v=>(v<0n?"-":"")+fmt(Number(v<0n?-v:v));
function run(){
  const raw=String($("num").value).replace(/[^\d]/g,""),ok=raw.length>0&&raw.length<=12&&BigInt(raw)>0n;
  if(!ok){["t1","chain"].forEach(id=>$(id).textContent="");$("out").textContent="Type a whole number from 1 up to a trillion.";return;}
  const n=BigInt(raw),{b,pv,hlf,w}=layout(n),v=read(n),host=$("t1");host.textContent="";
  for(let k=w-1;k>=0;k--){                // written the usual way round: far left place first
    if(k===hlf-1){const a=h("div","tile anch",null,host);h("span","sg","",a);h("div","dg","d",a);h("span","pv","",a);}
    const t=h("div","tile"+(b[k]?" lit":" off"),null,host);h("span","sg","",t);h("div","dg",String(b[k]),t);h("span","pv",big(pv[k]),t);
  }
  const on=[];for(let k=w-1;k>=0;k--)if(b[k])on.push(Number(pv[k]));
  const chain=[n];let x=n,loopAt=-1;
  for(let i=0;i<300;i++){x=read(x);loopAt=chain.findIndex(y=>y===x);if(loopAt>=0)break;chain.push(x);}
  const loop=loopAt>=0?chain.slice(loopAt):[],self=loop.length===1;
  $("out").textContent=fmt(Number(n))+" fills "+w+" places. It makes "+sum(on)+(on.length>1?" = "+big(v):"")+". "+
    (v===n?"It reads as itself.":self?"Keep going and it ends on "+big(loop[0])+", which reads as itself.":"Keep going and it falls into a loop of "+loop.length+": "+loop.map(big).join(", ")+".");
  const ch=$("chain");ch.textContent="";
  chain.forEach((y,i)=>{if(i)h("i",null,"→",ch);h("b",!self&&i>=loopAt?"loop":null,big(y),ch);});
  h("i",null,"→",ch);h("b",self?null:"loop",big(x),ch);h("i",null,self?(x===n?"reads as itself":"and stays"):"round the loop",ch);
}
[13,1,11,33,63,67,97,109,187].forEach(q=>{const b=h("button",null,String(q),$("quick"));b.type="button";b.onclick=()=>{$("num").value=q;run();};});
$("num").addEventListener("input",run);

/* ---------- graphs ---------- */
const NS="http://www.w3.org/2000/svg";
function sv(tag,attrs,txt,p){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const cssv=name=>getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// the hill: how many strings make each number, and how many of those have no zero hiding inside
function drawHill(){
  const all=new Map(),clean=new Map(),zeroSets=[];
  for(let m=1;m<64;m++)if(make(m)===0)zeroSets.push(m);
  for(let n=0;n<64;n++){const v=make(n);all.set(v,(all.get(v)||0)+1);if(!zeroSets.some(z=>(n&z)===z))clean.set(v,(clean.get(v)||0)+1);}
  const vals=[...all.keys()].sort((a,b)=>a-b),lo=vals[0],hi=vals[vals.length-1],s=$("hill"),L=30,R=20,T=24,B=205,n=hi-lo+1,step=(1000-L-R)/n,top=Math.max.apply(null,[...all.values()])+0.6;
  s.textContent="";sv("line",{"class":"axis",x1:L,x2:1000-R,y1:B,y2:B},null,s);
  for(let v=lo;v<=hi;v++){const cx=L+step*(v-lo+.5),a=all.get(v)||0,c=clean.get(v)||0,bw=step*0.7;
    if(a)sv("rect",{"class":"c",x:(cx-bw/2).toFixed(1),y:(B-a/top*(B-T)).toFixed(1),width:bw.toFixed(1),height:(a/top*(B-T)).toFixed(1),rx:3},null,s);
    if(c)sv("rect",{"class":"a",x:(cx-bw/4).toFixed(1),y:(B-c/top*(B-T)).toFixed(1),width:(bw/2).toFixed(1),height:(c/top*(B-T)).toFixed(1),rx:2},null,s);
    if(a)sv("text",{"class":"v",x:cx.toFixed(1),y:(B-a/top*(B-T)-6).toFixed(1),"text-anchor":"middle"},String(a),s);
    sv("text",{x:cx.toFixed(1),y:B+17,"text-anchor":"middle"},String(v),s);}
  const mid=(lo+hi)/2,mx=L+step*(mid-lo+.5);sv("line",{"class":"dash",x1:mx,x2:mx,y1:8,y2:B+26},null,s);sv("text",{x:mx+6,y:16},"balance point",s);
  const oneClean=vals.filter(v=>(clean.get(v)||0)===1).length,total=[...clean.values()].reduce((a,b)=>a+b,0);
  $("hillnote").textContent=zeroSets.length?"A zero hides inside a string when some of its switches cancel each other, like the two 1s either side of the anchor. "+zeroSets.length+
    " groups of switches cancel in these places. Leave those strings out and "+total+" of the 64 are left, the number 0 drops to a single way, and "+oneClean+" numbers have exactly one way.":
    "No group of switches cancels in these places, so no string has a zero hiding inside and the two sets of bars are the same.";
}

// reading with plain numbers, zeros kept (string filled out to 6, 12, 18 places) or dropped (anchor in the middle of the bare string)
let KEEP=true;
function readN(x){
  if(x===0)return 0;if(x<0)return -readN(-x);
  const L=x.toString(2).length,hf=KEEP?3*Math.ceil(L/6):Math.ceil(L/2);let t=0;
  for(let k=0;k<L;k++)if(Math.floor(x/Math.pow(2,k))%2){
    if(k<hf){const j=hf-1-k;t+=S.right[j%3]*Math.pow(10,Math.floor(j/3));}else{const j=k-hf;t+=S.left[2-j%3]*Math.pow(10,Math.floor(j/3));}}
  return t;
}
function drawScatter(){
  const cv=$("scat"),g=cv.getContext("2d"),W=cv.width,H=cv.height,N=4096,v=new Array(N);let lo=0,hi=0,below=0,on=0,above=0;
  for(let n=0;n<N;n++){v[n]=readN(n);if(v[n]<lo)lo=v[n];if(v[n]>hi)hi=v[n];if(v[n]<0)below++;else if(v[n]>0)above++;else on++;}
  const y=val=>Math.round(8+(hi-val)/(hi-lo||1)*(H-16));
  g.fillStyle=cssv("--panel");g.fillRect(0,0,W,H);g.fillStyle=cssv("--edge");g.fillRect(0,y(0),W,1);
  const up=cssv("--lg"),dn=cssv("--lo"),zz=cssv("--fg");
  for(let n=0;n<N;n++){g.fillStyle=v[n]>0?up:v[n]<0?dn:zz;g.fillRect(Math.floor(n/N*W),y(v[n])-1,2,2);}
  $("scatout").textContent="Lowest "+fmt(lo)+", highest "+fmt(hi)+". Below 0: "+fmt(below)+". On 0: "+fmt(on)+". Above 0: "+fmt(above)+". The line is 0.";
}
function ring(loop){                         // a loop drawn as a ring of numbers, or one number with an arrow back to itself
  const s=sv("svg",{"class":"ring",viewBox:"0 0 170 120","aria-hidden":"true"}),id="rh"+Math.random().toString(36).slice(2,8);
  const d=sv("defs",{},null,s),m=sv("marker",{id:id,viewBox:"0 0 10 10",refX:9,refY:5,markerWidth:6,markerHeight:6,orient:"auto"},null,d);sv("path",{"class":"head",d:"M0 0 L10 5 L0 10 z"},null,m);
  const n=loop.length;
  if(n===1){sv("path",{"class":"arrow","marker-end":"url(#"+id+")",d:"M70 44 C40 -4 130 -4 100 44"},null,s);sv("rect",{"class":"node",x:55,y:46,width:60,height:30,rx:8},null,s);sv("text",{x:85,y:61},fmt(loop[0]),s);return s;}
  const cx=85,cy=60,rx=58,ry=40,pts=loop.map((_,i)=>{const a=-Math.PI/2+2*Math.PI*i/n;return [cx+rx*Math.cos(a),cy+ry*Math.sin(a)];});
  pts.forEach((p,i)=>{const q=pts[(i+1)%n],dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len,pad=20;
    sv("line",{"class":"arrow","marker-end":"url(#"+id+")",x1:p[0]+ux*pad,y1:p[1]+uy*pad*0.7,x2:q[0]-ux*pad,y2:q[1]-uy*pad*0.7},null,s);});
  pts.forEach((p,i)=>{sv("rect",{"class":"node",x:p[0]-17,y:p[1]-11,width:34,height:22,rx:6},null,s);sv("text",{x:p[0],y:p[1]},fmt(loop[i]),s);});
  return s;
}
function drawEnds(){
  const N=10000,SIDE=100,PX=3,home=new Map(),ends=new Array(N+1),loops={};
  for(let n=1;n<=N;n++){
    const path=[];let x=n,key,steps=0;
    while(!home.has(x)&&path.indexOf(x)<0&&steps++<400&&Math.abs(x)<1e13){path.push(x);x=readN(x);}
    if(home.has(x))key=home.get(x);
    else if(path.indexOf(x)<0)key="runs away";
    else{let loop=path.slice(path.indexOf(x));const best=loop.reduce((b,v)=>Math.abs(v)<Math.abs(b)||(Math.abs(v)===Math.abs(b)&&v>b)?v:b,loop[0]),i=loop.indexOf(best);
      loop=loop.slice(i).concat(loop.slice(0,i));key=loop.join(" \u2192 ");loops[key]=loop;loop.forEach(y=>home.set(y,key));}
    path.forEach(y=>{if(!home.has(y))home.set(y,key);});ends[n]=key;
  }
  const count={};for(let n=1;n<=N;n++)count[ends[n]]=(count[ends[n]]||0)+1;
  const order=Object.keys(count).sort((a,b)=>count[b]-count[a]),host=$("ends"),lit=cssv("--lg"),bg=cssv("--panel");host.textContent="";
  const nameOf=key=>!loops[key]?key:loops[key].length===1?"ends on "+fmt(loops[key][0]):"loop of "+loops[key].length;
  order.forEach(key=>{
    const cell=h("div","endcell",null,host);h("h4",null,nameOf(key),cell);
    if(loops[key])cell.appendChild(ring(loops[key]));
    const cv=h("canvas",null,null,cell);cv.width=cv.height=SIDE*PX;
    const g=cv.getContext("2d");g.fillStyle=bg;g.fillRect(0,0,cv.width,cv.height);g.fillStyle=lit;
    for(let n=1;n<=N;n++)if(ends[n]===key)g.fillRect(((n-1)%SIDE)*PX,Math.floor((n-1)/SIDE)*PX,PX,PX);
    h("span",null,fmt(count[key])+" of "+fmt(N)+": "+(63*count[key]/N).toFixed(1)+" of 63 ("+(100*count[key]/N).toFixed(1)+"%)",cell);
    const tell=ev=>{const r=cv.getBoundingClientRect(),p=ev.touches?ev.touches[0]:ev;
      const c=Math.min(SIDE-1,Math.max(0,Math.floor((p.clientX-r.left)/r.width*SIDE))),w=Math.min(SIDE-1,Math.max(0,Math.floor((p.clientY-r.top)/r.height*SIDE)));
      const n=w*SIDE+c+1;$("mapout").textContent=fmt(n)+" reads as "+fmt(readN(n))+": "+(loops[ends[n]]?(loops[ends[n]].length===1?"ends on "+fmt(loops[ends[n]][0]):"ends in the loop "+loops[ends[n]].map(fmt).join(", ")):ends[n])+".";};
    cv.addEventListener("mousemove",tell);cv.addEventListener("touchstart",tell,{passive:true});cv.addEventListener("touchmove",tell,{passive:true});
  });
  $("mapout").textContent=order.length+" endings among the numbers 1 to "+fmt(N)+" with the zeros "+(KEEP?"kept":"dropped")+". Move over a square to read off a number.";
}
[["zeros in front kept",true],["zeros in front dropped",false]].forEach(([t,k],i)=>{const b=h("button",null,t,$("lineup"));b.type="button";b.setAttribute("aria-pressed",String(i===0));
  b.onclick=()=>{KEEP=k;[...$("lineup").children].forEach((c,j)=>c.setAttribute("aria-pressed",String(j===i)));drawScatter();drawEnds();};});

function drawAll(){drawSwitches();drawTable();drawHill();drawGrid();run();drawScatter();drawEnds();}
drawAll();
})();
