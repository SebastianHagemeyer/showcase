// The Split: why 7 takes about two in three in Three Arms with the 1 moved to the end.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const NS="http://www.w3.org/2000/svg";
function s(tag,attrs,p){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(p)p.appendChild(e);return e;}

/* ---- figures from tools/split.py ---- */
const BANDS=[15.75,31.5,27.56,27.56,33.47,37.41,39.38,40.36,41.47,42.39,41.64,41.41,41.87,42.05,42.01,41.98,42.08,42.13,42.14,42.14];            // share going to 7, out of 63, for 3 to 22 bits
const DOORS=[[13,22.39,7],[7,19.75,7],[1,16.13,1],[3,4.03,1],[9,0.71,1]];            // [door, share of 22-bit numbers out of 63, ending]

/* ---- Three Arms, the 1 moved to the end ---- */
const ARM=[[0,0],[1,0],[0,1],[-1,-1]];
function point(n){let x=0,y=0,m=1;while(n>0){const d=n%4;x+=ARM[d][0]*m;y+=ARM[d][1]*m;m*=-2;n=Math.floor(n/4);}return [x,y];}
const d2=n=>{const p=point(n);return p[0]*p[0]-p[0]*p[1]+p[1]*p[1];};
const mv=n=>parseInt(n.toString(2).slice(1)+"1",2);       // move the leading 1 to the end
const step=n=>d2(mv(n));
function walk(n){const seen=[];let x=n;while(seen.indexOf(x)<0){seen.push(x);x=step(x);}return {path:seen,end:x};}
const endOf=n=>{const w=walk(n);return Math.min.apply(null,w.path.slice(w.path.indexOf(w.end)));};
/* ---- 3 6 9 13, the 1 at the end ---- */
const P13=k=>3*(k+1)+(k===3?1:0);
function r13(n){let f=n%2,m=Math.floor(n/2),t=0,k=0;while(m>0){if(m%2)t+=P13(k);m=Math.floor(m/2);k++;}if(f)t+=P13(k);return t;}
function end13(n){const seen=[];let x=n;while(seen.indexOf(x)<0){seen.push(x);x=r13(x);}return Math.min.apply(null,seen.slice(seen.indexOf(x)));}

/* ---------- follow one number down ---------- */
function follow(){
  const v=Math.floor(Number(String($("num").value).replace(/[^\d]/g,""))),box=$("walk"),say=$("say");
  box.textContent="";say.textContent="";
  if(!(v>=1&&v<=1e9)){say.textContent="Type a whole number from 1 up to a billion.";return;}
  const w=walk(v),fin=endOf(v),cls=fin===7?"e7":"e1";
  let door=null;
  const path=w.path.slice(0,w.path.indexOf(w.end)+1);
  path.forEach((x,i)=>{
    if(i)h("i",null,"→",box);
    const isDoor=door===null&&x<16;if(isDoor)door=x;
    const b=h("b",(isDoor?"door ":"")+(x===fin?"fin ":"")+cls,fmt(x),box);
    b.title=x.toString(2);
  });
  say.append(fmt(v)+" is "+v.toString(2)+". ");
  if(door===null){say.append("It never drops below 16, which only the doors themselves can do.");return;}
  say.append("It comes in through the door "+door+" ("+door.toString(2)+"), and that door goes to "+fin+". ");
  say.append("In 3 6 9 13 with the 1 at the end, "+door+" ends at "+end13(door)+".");
}
[1000000,1000009,1000003,999999,42,25,63].forEach(n=>{const b=h("button",null,fmt(n),$("quick"));b.type="button";b.addEventListener("click",()=>{$("num").value=n;follow();});});
$("num").addEventListener("input",follow);

/* draw at the width there is, so the text stays full size on a phone */
const widthOf=el=>Math.max(300,Math.min(640,Math.round(el.clientWidth||640)));

/* ---------- the five doors ---------- */
function doors(){
  const box=$("doorbars");box.textContent="";
  const W=widthOf(box),row=46,top=10,H=top+row*DOORS.length+8,x0=W<480?104:120,max=Math.max.apply(null,DOORS.map(d=>d[1])),sc=(W-x0-110)/max;
  const svg=s("svg",{viewBox:"0 0 "+W+" "+H,role:"img","aria-label":"How often a 22-bit number comes in through each of the five doors"},box);
  DOORS.forEach(([d,sh,e],i)=>{
    const y=top+i*row,g=s("g",{class:e===7?"e7":"e1"},svg);
    s("text",{x:0,y:y+row/2-6,class:"dlab","dominant-baseline":"middle"},g).textContent=d+" = "+d.toString(2);
    s("text",{x:0,y:y+row/2+11,class:"dmut","dominant-baseline":"middle"},g).textContent="goes to "+e;
    const w=Math.max(4,sh*sc);
    s("rect",{x:x0,y:y+8,width:w,height:row-18,rx:4,class:"dbar"},g);
    s("text",{x:x0+w+8,y:y+row/2-1,class:"dval","dominant-baseline":"middle"},g).textContent=Math.round(sh)+" of 63";
    s("title",{},g).textContent="door "+d+": "+sh.toFixed(2)+" of 63 ("+(sh/63*100).toFixed(1)+"%) exactly";
  });
}

/* ---------- the not perfect split: share by bit length ---------- */
function bands(){
  const box=$("bandchart");box.textContent="";
  const W=widthOf(box),H=W<480?260:300,L=40,R=12,T=18,B=40,lo=10,hi=46,n=BANDS.length;
  const X=i=>L+i*(W-L-R)/(n-1),Y=v=>T+(hi-v)*(H-T-B)/(hi-lo);
  const svg=s("svg",{viewBox:"0 0 "+W+" "+H,role:"img","aria-label":"Share of numbers going to 7, out of 63, for numbers of 3 to 22 bits, climbing and settling just above 42"},box);
  const ax=s("g",{class:"ax"},svg);
  [10,20,30,40].forEach(v=>{s("line",{x1:L,x2:W-R,y1:Y(v),y2:Y(v),class:"gridl"},ax);s("text",{x:L-8,y:Y(v),"text-anchor":"end","dominant-baseline":"middle"},ax).textContent=v;});
  BANDS.forEach((v,i)=>{const bit=i+3;if((bit%3===0&&n+2-bit>1)||i===n-1)s("text",{x:X(i),y:H-B+20,"text-anchor":"middle"},ax).textContent=(i+3);});
  s("text",{x:(L+W-R)/2,y:H-4,"text-anchor":"middle"},ax).textContent="bits in the number";
  s("line",{x1:L,x2:W-R,y1:Y(42),y2:Y(42),class:"ref"},svg);
  s("text",{x:L+6,y:Y(42)-8,class:"reflab"},svg).textContent="42 of 63, exactly two in three";
  s("path",{d:BANDS.map((v,i)=>(i?"L":"M")+X(i).toFixed(1)+" "+Y(v).toFixed(1)).join(" "),class:"ln",fill:"none"},svg);
  const tip=h("div","tip",null,box);tip.hidden=true;
  const pts=BANDS.map((v,i)=>s("circle",{cx:X(i),cy:Y(v),r:4,class:"pt"},svg));
  BANDS.forEach((v,i)=>{
    const hit=s("rect",{x:X(i)-(W-L-R)/(n-1)/2,y:T,width:(W-L-R)/(n-1),height:H-T-B,class:"hitc"},svg);
    const show=()=>{pts.forEach(p=>p.classList.remove("cur"));pts[i].classList.add("cur");
      const r=svg.getBoundingClientRect(),k=r.width/W;tip.hidden=false;tip.style.left=(X(i)*k)+"px";tip.style.top=(Y(v)*k)+"px";
      tip.textContent=(i+3)+" bits: "+v.toFixed(2)+" of 63 ("+(v/63*100).toFixed(1)+"%)";};
    hit.addEventListener("mouseenter",show);hit.addEventListener("click",show);
  });
  svg.addEventListener("mouseleave",()=>{tip.hidden=true;pts.forEach(p=>p.classList.remove("cur"));});
}


/* ---------- how 3 6 9 13 reads a number ---------- */
function lineup(n){const b=n.toString(2);return b.slice(0,-1).split("").reverse().concat([b.slice(-1)]).map(Number);}  // places 2, 4, 8 ... then 1
const side=e=>e===28?"e7":e===22?"e1":"eo";
function reader(){
  const v=Math.floor(Number(String($("rnum").value).replace(/[^\d]/g,""))),tl=$("rtiles"),sm=$("rsum"),ch=$("rchain");
  tl.textContent="";sm.textContent="";ch.textContent="";
  if(!(v>=1&&v<=1e9)){sm.textContent="Type a whole number from 1 up to a billion.";return;}
  const bits=lineup(v),last=bits.length-1;
  bits.forEach((bit,i)=>{const t=h("div","tile"+(bit?" lit":"")+(i===last?" moved":""),null,tl);
    h("span","sg",fmt(i===last?1:Math.pow(2,i+1)),t);h("span","dg",String(bit),t);h("span","pv",String(P13(i)),t);});
  const parts=[];bits.forEach((b,i)=>{if(b)parts.push(P13(i));});
  sm.textContent=fmt(v)+" lines up as "+bits.join(" ")+" and reads as "+parts.join(" + ")+" = "+fmt(r13(v));
  const seq=[v];let x=v;while(r13(x)!==x){x=r13(x);seq.push(x);}
  seq.forEach((y,i)=>{if(i)h("i",null,"→",ch);h("b",i===seq.length-1?"fin "+side(y):null,fmt(y),ch);});
  h("small",null,"stops: "+fmt(x)+" reads as itself",ch);
}
[7,13,1,3,9,25,1000000].forEach(n=>{const b=h("button",null,fmt(n),$("rquick"));b.type="button";b.addEventListener("click",()=>{$("rnum").value=n;reader();});});
$("rnum").addEventListener("input",reader);

/* ---------- where the perfect split stops: the wall ---------- */
let WTOP=64;
function oddNorms(top){const R=Math.ceil(Math.sqrt(4*top/3))+2,S=new Set();for(let x=-R;x<=R;x++)for(let y=-R;y<=R;y++){const v=x*x-x*y+y*y;if(v%2&&v<top)S.add(v);}return Array.from(S).sort((a,b)=>a-b);}
function wall(){
  const box=$("wall");box.textContent="";const ds=oddNorms(WTOP),big=WTOP>64;box.classList.toggle("big",big);
  let hold=0,clash=0,third=0;
  ds.forEach(v=>{
    const a=endOf(v),e=end13(v),k=(e===22||e===28)?(((e===28)===(a===7))?"hold":"clash"):"third";
    if(k==="hold")hold++;else if(k==="clash")clash++;else third++;
    const cell=h("div","wcell",null,box),t=h("span","wt"+(k==="clash"?" clash":""),null,cell);
    t.style.setProperty("--a",a===7?"var(--lg)":"var(--lo)");
    t.style.setProperty("--b",e===28?"var(--lg)":e===22?"var(--lo)":"var(--edge)");
    cell.title=v+": Three Arms ends at "+a+", 3 6 9 13 ends at "+e+(k==="hold"?", the split holds":k==="clash"?", a clash":", a third stop");
    if(!big)h("span",null,String(v),cell);
  });
  const ag=hold/(hold+clash);
  $("wsay").textContent=fmt(ds.length)+" odd squared distances below "+fmt(WTOP)+": "+hold+" hold, "+clash+" clash, "+third+" stop somewhere else. Of the ones ending at 22 or 28, "+(ag*63).toFixed(1)+" of 63 ("+(ag*100).toFixed(1)+"%) agree.";
}
[16,64,256,1024,4096].forEach(n=>{const b=h("button",null,fmt(n),$("wtop"));b.type="button";b.setAttribute("aria-pressed",String(n===WTOP));
  b.addEventListener("click",()=>{WTOP=n;Array.from($("wtop").children).forEach(c=>c.setAttribute("aria-pressed",String(c===b)));wall();});});

follow();doors();bands();reader();wall();
let rt;window.addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(()=>{doors();bands();},150);});
})();
