// Do You Like Jazz?: the row 1 4 7 3 6 2 5 1, folded, widened, used as place values, and counted with no tens.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
const NS="http://www.w3.org/2000/svg";
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function s(tag,at,p,txt){const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const ord=n=>{const t=n%100,u=n%10;return fmt(n)+(t>10&&t<14?"th":u===1?"st":u===2?"nd":u===3?"rd":"th");};
const gcd=(a,b)=>b?gcd(b,a%b):a;
const MINUS="−";

/* ---------- the walk and the fold ---------- */
// m notes numbered 1 to m, home is 1, step st each time, home again at the end: a row m + 1 long
const walk=(m,st)=>{const r=[];for(let k=0;k<=m;k++)r.push((st*k)%m+1);return r;};
const back=r=>r.slice().reverse();
const maskOf=(r,d)=>r.map(v=>v%d===0?"1":"0").join("");
const ones=m=>m.split("1").length-1;
function centred(m){const a=m.indexOf("1"),b=m.lastIndexOf("1");return a>=0&&!m.slice(a,b+1).includes("0")&&a===m.length-1-b;}
const null1null=m=>m[0]==="0"&&m[m.length-1]==="0"&&!m.slice(1,-1).includes("0");

// a set of chips that redraws itself; items() can change between draws
function chipset(id,items,get,set){
  const box=$(id);
  const draw=()=>{box.textContent="";items().forEach(([k,label])=>{const b=h("button",null,label,box);b.type="button";b.setAttribute("aria-pressed",String(k===get()));b.addEventListener("click",()=>{set(k);draw();});});};
  draw();return draw;
}
// rows of cells, one under another: [{label, vals, alive(v,i), home(v,i), cls}]
function rows(box,list,tight){
  box.textContent="";box.classList.toggle("tight",!!tight);
  list.forEach(r=>{
    const row=h("div","jz-fr"+(r.cls?" "+r.cls:""),null,box);row.style.setProperty("--n",r.vals.length);
    h("span",null,r.label,row);
    r.vals.forEach((v,i)=>h("div","jz-fc"+(r.alive&&r.alive(v,i)?" y":"")+(r.home&&r.home(v,i)?" h":""),v,row));
  });
}
// little rows of squares with the bits written beside them: [label, mask, kind]
function masks(box,list){
  box.textContent="";
  list.forEach(([label,m,kind])=>{
    const row=h("div","jz-mask",null,box),sq=h("span",null,null,row);
    for(const c of m)h("i",c==="1"?(kind==="dead"?"h":"y"):"",null,sq);
    h("b",null,m,row);h("em",null,label,row).style.fontStyle="normal";
  });
}
// the notes on a circle, joined in the order the row visits them
function circle(box,m,row,d,now,say){
  box.textContent="";
  const S=360,c=S/2,R=m>20?156:142,rd=m>28?8:m>18?11:m>10?14:19;
  const svg=s("svg",{viewBox:"0 0 "+S+" "+S,role:"img","aria-label":say},box);
  const pt=v=>{const a=-Math.PI/2+2*Math.PI*(v-1)/m;return [(c+R*Math.cos(a)).toFixed(1),(c+R*Math.sin(a)).toFixed(1)];};
  s("polyline",{class:"path",points:row.map(v=>pt(v).join(",")).join(" ")},svg);
  if(now>0)s("polyline",{class:"seg",points:row.slice(0,now+1).map(v=>pt(v).join(",")).join(" ")},svg);
  for(let v=1;v<=m;v++){
    const [x,y]=pt(v),al=d&&v%d===0;
    s("circle",{class:"dot"+(al?" y":"")+(v===1?" h":"")+(now>=0&&row[now]===v?" now":""),cx:x,cy:y,r:rd},svg);
    s("text",{class:(al?"on":"")+(m>18?" sm":""),x:x,y:y},svg,v);
  }
}

/* ---------- 1. the row, and how it sounds ---------- */
const CH=["","C","Dm","Em","F","G","Am","B°"];
const S={dir:3,now:-1};
function drawRow(){
  const row=walk(7,S.dir);
  circle($("c7"),7,row,3,S.now,"Seven notes on a circle, joined in the order "+row.join(", "));
  const T=$("rowtiles");T.textContent="";
  row.forEach((v,i)=>{const t=h("div","tile"+(v===1?" jh":"")+(v%3===0?" jy":"")+(i===S.now?" now":""),null,T);h("div","dg",v,t);h("div","pv",CH[v],t);});
  const st=[];for(let i=1;i<row.length;i++){const d=row[i]-row[i-1];st.push((d>0?"+":MINUS)+Math.abs(d));}
  const p=$("steps");p.textContent="";
  h("b",null,st.join("  "),p);
  p.appendChild(document.createTextNode(S.dir===3?"   Up a fourth is +3, down a fifth is "+MINUS+"4.":"   Up a fifth is +4, down a fourth is "+MINUS+"3."));
}
let ac=null,timer=null,live=[];
function stop(){clearTimeout(timer);live.forEach(o=>{try{o.stop();}catch(e){}});live=[];S.now=-1;}
function play(){
  stop();
  const AC=window.AudioContext||window.webkitAudioContext;
  const row=walk(7,S.dir),dur=.62;
  if(AC){
    ac=ac||new AC();if(ac.state==="suspended")ac.resume();
    const SC=[0,2,4,5,7,9,11],f=semi=>130.81*Math.pow(2,semi/12),t0=ac.currentTime+.06;
    row.forEach((deg,i)=>{
      // a triad on the scale note, with the root an octave down underneath
      const tones=[0,2,4].map(o=>{const j=deg-1+o;return f(SC[j%7]+12*Math.floor(j/7));});tones.push(f(SC[deg-1])/2);
      tones.forEach((fr,ti)=>{
        const o=ac.createOscillator(),g=ac.createGain(),a=t0+i*dur,len=dur*(i===row.length-1?2.4:1.05);
        o.type=ti===3?"sine":"triangle";o.frequency.value=fr;
        g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(ti===3?.16:.085,a+.03);g.gain.exponentialRampToValueAtTime(.0001,a+len);
        o.connect(g);g.connect(ac.destination);o.start(a);o.stop(a+len+.05);live.push(o);
      });
    });
  }
  let i=0;
  const tick=()=>{S.now=i;drawRow();i++;timer=i<row.length?setTimeout(tick,dur*1000):setTimeout(()=>{S.now=-1;drawRow();},dur*1900);};
  tick();
}
chipset("dir",()=>[[3,"in fourths: 1 4 7 3 6 2 5 1"],[4,"in fifths: 1 5 2 6 3 7 4 1"]],()=>S.dir,k=>{stop();S.dir=k;drawRow();});
$("play").addEventListener("click",play);
drawRow();

/* ---------- 2. the fold ---------- */
(function(){
  const r=walk(7,3),b=back(r),f=r.map((v,i)=>v+b[i]),al=v=>v%3===0,hm=(v,i)=>i===0||i===7;
  rows($("fold7"),[
    {label:"forwards",vals:r,alive:al,home:hm},{label:"leaves by 3",vals:r.map(v=>v%3),cls:"rem"},
    {label:"backwards",vals:b,alive:al,home:hm},{label:"leaves by 3",vals:b.map(v=>v%3),cls:"rem"},
    {label:"added",vals:f,alive:al,home:hm,cls:"total"}]);
  masks($("masks7"),[["multiples of 3 in the row",maskOf(r,3)],["multiples of 3 after the fold: a null1null",maskOf(f,3)],
    ["what stays dead: a 1null1",maskOf(f,3).replace(/./g,c=>c==="1"?"0":"1"),"dead"]]);
})();

/* ---------- 3. any number of bits ---------- */
const A={x:8,d:3,st:3,wd:3};
const stepFor=(d,m)=>gcd(d,m)===1?d:1;
function divisors(x){const out=[3];for(let d=4;d<=x-1;d++)if((x+1)%d===0)out.push(d);return out;}
let drawDv=null;
function drawAny(){
  const x=A.x,m=x-1,d=A.d,st=A.st,row=walk(m,st),b=back(row),f=row.map((v,i)=>v+b[i]);
  $("xv").textContent=x;$("xr").value=x;$("st").value=st;$("st").max=m-1;
  const m1=maskOf(row,d),m2=maskOf(f,d),a1=ones(m1),a2=ones(m2),closed=gcd(st,m)===1,div=(x+1)%d===0;
  let t=x+" bits: "+m+" notes round the circle, step "+st+". ";
  t+=div?d+" divides "+(x+1)+", so every inside pair adds to a multiple of "+d+". ":d+" does not divide "+(x+1)+", and every inside pair adds to "+(x+1)+". ";
  if(!closed)t+="Step "+st+" shares a factor with "+m+", so the walk comes home early and misses some notes. ";
  t+=a1+" alive in the row, "+a2+" after the fold. ";
  if(closed&&centred(m1)&&null1null(m2))t+="It radiates.";
  else if(closed&&null1null(m2))t+="The fold works, but with this step the first ones are scattered."+(gcd(d,m)===1&&st!==d&&st!==m-d?" Step "+d+" bunches them.":"");
  else if(!div)t+="No null1null.";
  $("anysay").textContent=t;
  circle($("cx"),m,row,d,-1,m+" notes on a circle, joined by stepping "+st+" at a time");
  const al=v=>v%d===0,hm=(v,i)=>i===0||i===x-1;
  rows($("foldx"),[{label:"forwards",vals:row,alive:al,home:hm},{label:"backwards",vals:b,alive:al,home:hm},{label:"added",vals:f,alive:al,home:hm,cls:"total"}],x>10);
  masks($("masksx"),[["multiples of "+d+" in the row",m1],["after the fold",m2]]);
  if(drawDv)drawDv();
}
function setX(x,keep){
  A.x=x;
  if(!keep&&(x+1)%A.d!==0){const good=divisors(x).filter(d=>(x+1)%d===0);A.d=good.length?good[0]:3;}
  A.st=stepFor(A.d,x-1);drawAny();drawWall();
}
drawDv=chipset("dv",()=>divisors(A.x).map(d=>[d,"by "+d]),()=>A.d,k=>{A.d=k;A.st=stepFor(k,A.x-1);drawAny();});
$("xr").addEventListener("input",e=>setX(+e.target.value));
$("st").addEventListener("change",e=>{const m=A.x-1;let v=Math.round(+e.target.value)||1;A.st=Math.max(1,Math.min(m-1,v));drawAny();});

function wallRow(x,d){const row=walk(x-1,stepFor(d,x-1)),b=back(row);return [maskOf(row,d),maskOf(row.map((v,i)=>v+b[i]),d)];}
function wallSay(x,d){
  const [m1,m2]=wallRow(x,d);
  return x+" bits by "+d+": "+ones(m1)+" in the row, "+ones(m2)+" after the fold."+(centred(m1)&&null1null(m2)?" It radiates, because "+d+" divides "+(x+1)+".":" "+d+" does not divide "+(x+1)+".");
}
function drawWall(){
  const d=A.wd,box=$("wall");box.textContent="";
  const X0=4,X1=40,cs=9,W=X1*cs,gap=34,lab=22,top=20,VH=top+(X1-X0+1)*cs+4,VW=lab+W+gap+W+4;
  const svg=s("svg",{viewBox:"0 0 "+VW+" "+VH,role:"group","aria-label":"Every width from 4 to 40 bits, stepping by "+d+": the multiples of "+d+" in the row, and after the fold"},box);
  s("text",{class:"hd",x:lab+W/2,y:11,"text-anchor":"middle"},svg,"in the row");
  s("text",{class:"hd",x:lab+W+gap+W/2,y:11,"text-anchor":"middle"},svg,"after the fold");
  for(let x=X0;x<=X1;x++){
    const y=top+(x-X0)*cs,ox=(X1-x)*cs/2,ms=wallRow(x,d);
    if(x%4===0)s("text",{x:lab-5,y:y+cs-1.5,"text-anchor":"end"},svg,x);
    ms.forEach((m,side)=>{const bx=lab+side*(W+gap)+ox;for(let i=0;i<x;i++)s("rect",{class:"c"+(m[i]==="1"?" y":""),x:(bx+i*cs).toFixed(1),y:y,width:cs-1,height:cs-1,rx:1.5},svg);});
    if(x===A.x)s("rect",{class:"cur",x:lab-1,y:y-1,width:VW-lab-3,height:cs+1,rx:2},svg);
    const hit=s("rect",{class:"hit",x:0,y:y-.5,width:VW,height:cs,tabindex:0,role:"button","aria-label":wallSay(x,d)},svg);
    const say=()=>{$("wallsay").textContent=wallSay(x,d);};
    const pick=()=>{A.d=d;setX(x,true);$("wallsay").textContent=wallSay(x,d);};
    hit.addEventListener("mouseenter",say);hit.addEventListener("focus",say);hit.addEventListener("click",pick);
    hit.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();pick();}});
  }
}
chipset("wd",()=>[3,5,7,9].map(d=>[d,"by "+d]),()=>A.wd,k=>{A.wd=k;drawWall();});
(function(){const r=walk(16,3),b=back(r),f=r.map((v,i)=>v+b[i]);
  masks($("m17"),[["multiples of 9 in the row",maskOf(r,9)],["multiples of 3 in the row",maskOf(r,3)],["after the fold",maskOf(f,9)]]);})();
drawAny();drawWall();

/* the laps: stepping by d round m notes goes round d times; the block of multiples is in lap q where q*m leaves 1 by d */
const L={d:5,x:19};
const lapName=j=>j===0?"home lap":"lap "+j;
function lapsOf(m,d){const row=walk(m,d),out=[];for(let j=0;j<d;j++)out.push([]);row.forEach((v,k)=>{out[Math.min(d-1,Math.floor(d*k/m))].push(v);});return out;}
const inv=(m,d)=>{for(let q=1;q<d;q++)if(q*m%d===1)return q;return -1;};
function drawLaps(){
  const d=L.d,x=L.x,m=x-1;$("lxv").textContent=x;$("lx").value=x;
  if(gcd(d,m)!==1){
    const row=walk(m,1);
    rows($("laps"),[{label:"step 1",vals:row,alive:v=>v%d===0,home:(v,i)=>i===0||i===row.length-1}],true);
    $("lapsay").textContent=x+" bits is "+m+" notes, and "+d+" divides "+m+", so stepping by "+d+" would come home early. The walk steps by 1 instead, there are no laps, and the multiples are spread out every "+d+". These are the evenly spaced lines on the left triangle.";
  }else{
    const ls=lapsOf(m,d),q=inv(m%d,d),r=m%d;
    rows($("laps"),ls.map((vals,j)=>({label:lapName(j)+(j===q?"  ←":""),vals,alive:v=>v%d===0,home:(v,i)=>v===1&&(j===0&&i===0||j===d-1&&i===vals.length-1)})),true);
    let t=x+" bits is "+m+" notes, stepping by "+d+", so the walk goes round "+d+" times. "+m+" leaves "+r+" by "+d+". ";
    t+=(q===1?"1 × "+r+" is "+r:q+" × "+r+" is "+q*r)+", which leaves 1, so the block is in lap "+q+".";
    if(2*q===d-1)t+=" That is the centre lap, so the block is dead centre: "+d+" divides "+(x+1)+" and it radiates.";
    $("lapsay").textContent=t;
  }
  drawHop();
}
function drawHop(){
  const d=L.d,box=$("hop");box.textContent="";
  const X0=4,X1=40,cs=11,lab=52,top=4,VW=lab+(X1-X0+1)*cs+4,VH=top+d*cs+16;
  const svg=s("svg",{viewBox:"0 0 "+VW+" "+VH,role:"group","aria-label":"Which lap holds the multiples of "+d+", for every width from 4 to 40 bits"},box);
  for(let j=0;j<d;j++)s("text",{x:lab-5,y:top+j*cs+cs-2.5,"text-anchor":"end"},svg,j===0?"home":"lap "+j);
  if(d%2)s("rect",{class:"mid",x:lab-1.5,y:top+(d-1)/2*cs-1,width:(X1-X0+1)*cs+1,height:cs+1,rx:2},svg);
  for(let x=X0;x<=X1;x++){
    const m=x-1,cx=lab+(x-X0)*cs,ok=gcd(d,m)===1,q=ok?inv(m%d,d):-1;
    for(let j=0;j<d;j++)s("rect",{class:"c"+(ok?(j===q?" y":""):" f"),x:cx,y:top+j*cs,width:cs-1.5,height:cs-1.5,rx:1.5},svg);
    if(x%4===0)s("text",{x:cx+(cs-1.5)/2,y:top+d*cs+10,"text-anchor":"middle"},svg,x);
    if(x===L.x)s("rect",{class:"cur",x:cx-1,y:top-1,width:cs+.5,height:d*cs+.5,rx:2},svg);
    const say=x+" bits: "+(ok?"the block is in "+lapName(q)+".":"steps by 1, no laps.");
    const hit=s("rect",{class:"hit",x:cx-.5,y:0,width:cs,height:VH,tabindex:0,role:"button","aria-label":say},svg);
    const pick=()=>{L.x=x;drawLaps();};
    hit.addEventListener("click",pick);hit.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();pick();}});
  }
}
chipset("ld",()=>[3,5,7,9].map(d=>[d,"by "+d]),()=>L.d,k=>{L.d=k;drawLaps();});
$("lx").addEventListener("input",e=>{L.x=+e.target.value;drawLaps();});
drawLaps();

/* ---------- 3b. Fibonacci on the circle ---------- */
(function(){
  const FB=[0,1];for(let i=2;i<30;i++)FB.push(FB[i-1]+FB[i-2]);
  const Fz={k:6};
  function draw(){
    const k=Fz.k,m=FB[k],st=FB[k-1],row=walk(m,st),q=inv(m%st,st),ls=lapsOf(m,st);
    circle($("fcirc"),m,row,st,-1,m+" notes on a circle, joined by stepping "+st+" at a time");
    rows($("frow"),[{label:"the row",vals:row,alive:v=>v%st===0,home:(v,i)=>i===0||i===row.length-1}],true);
    let t=m+" notes, stepping by "+st+": the walk goes round "+st+" times. The note "+st+" is the only multiple of "+st+" here, and it comes in lap "+q+", which is a Fibonacci number.";
    if(2*q===st-1)t+=" That is the centre lap, so it radiates.";
    $("fsay").textContent=t;
    drawTab();
  }
  function drawTab(){
    const tb=$("ftab");tb.textContent="";
    const hd=h("tr",null,null,h("thead",null,null,tb));["Notes","Step and laps","Green note in lap","Which one"].forEach(x=>h("th",null,x,hd));
    const body=h("tbody",null,null,tb);
    for(let k=5;k<=20;k++){
      const m=FB[k],st=FB[k-1],q=inv(m%st,st),tr=h("tr",k===Fz.k?"cur":null,null,body);
      h("th",null,fmt(m),tr);h("td","mono",fmt(st),tr);h("td","mono",fmt(q),tr);
      h("td",null,(q===FB[k-2]?"two back":"three back")+(2*q===st-1?", dead centre":""),tr);
    }
  }
  chipset("fc",()=>[5,6,7,8,9].map(k=>[k,FB[k]+" by "+FB[k-1]]),()=>Fz.k,k=>{Fz.k=k;draw();});
  draw();
  const r=walk(8,5),b=back(r),f=r.map((v,i)=>v+b[i]),al=v=>v%5===0,hm=(v,i)=>i===0||i===8;
  rows($("ffold"),[{label:"by 5",vals:r,alive:al,home:hm},{label:"backwards",vals:b,alive:al,home:hm},{label:"added",vals:f,alive:al,home:hm,cls:"total"}]);
})();

/* ---------- 4. the row as place values ---------- */
const H8=[1,4,7,3,6,2,5,1],HR=back(H8);
const bits8=n=>{const b=[];for(let k=7;k>=0;k--)b.push(n>>k&1);return b;};
const str8=n=>bits8(n).join("");
const rd=(n,P)=>bits8(n).reduce((t,b,k)=>t+b*P[k],0);
const P={n:126,q:"f9"};
const COUNT=new Array(30).fill(0),WHO=COUNT.map(()=>[]);
for(let n=0;n<256;n++){const v=rd(n,H8);COUNT[v]++;WHO[v].push(n);}
function sumLine(el,lead,n,Pl){
  el.textContent="";const b=bits8(n),parts=[];b.forEach((bit,k)=>{if(bit)parts.push(Pl[k]);});
  el.appendChild(document.createTextNode(lead+(parts.length?parts.join(" + ")+" = ":"nothing switched on = ")));h("b",null,rd(n,Pl),el);
}
function chainLine(el,n,Pl){
  el.textContent="";const seen=[];let x=n;while(!seen.includes(x)){seen.push(x);x=rd(x,Pl);}
  const at=seen.indexOf(x),len=seen.length-at;
  seen.forEach((v,i)=>{if(i)h("i",null,"→",el);h("b",i>=at?"loop":"",v,el);});
  h("i",null,len===1?"and stops there":"and round again",el);
}
function drawNum(){
  const n=P.n,b=bits8(n),T=$("ptiles");T.textContent="";
  b.forEach((bit,k)=>{const t=h("div","tile"+(bit?" lit":" off")+(k===0||k===7?" jh":""),null,T);h("div","dg",bit,t);h("div","pv",H8[k],t);});
  sumLine($("fw"),"Places as written: ",n,H8);sumLine($("bw"),"Places from the right: ",n,HR);
  const e=b[0]+b[7],c=b.slice(1,7).reduce((t,v)=>t+v,0),el=$("both");el.textContent="";
  el.appendChild(document.createTextNode("Together "));h("b",null,rd(n,H8)+rd(n,HR),el);
  el.appendChild(document.createTextNode(" = 2 × "+e+(e===1?" end":" ends")+" + 9 × "+c+" inside"));
  chainLine($("ch1"),n,H8);chainLine($("ch2"),n,HR);
  drawBars();drawMap();
}
function drawBars(){
  const box=$("bars");box.textContent="";
  const VW=620,VH=206,x0=10,slot=20,bw=15,base=168,k=9.2,cur=rd(P.n,H8);
  const svg=s("svg",{viewBox:"0 0 "+VW+" "+VH,role:"img","aria-label":"How many of the 256 strings give each reading from 0 to 29: "+COUNT.join(", ")},box);
  COUNT.forEach((c,v)=>{
    const x=x0+v*slot+(slot-bw)/2,y=base-c*k,r=3;
    const hit=s("rect",{class:"hit",x:x0+v*slot,y:6,width:slot,height:base+22},svg);
    s("path",{class:"b"+(v===cur?" cur":""),d:"M"+x+" "+base+"V"+(y+r)+"Q"+x+" "+y+" "+(x+r)+" "+y+"H"+(x+bw-r)+"Q"+(x+bw)+" "+y+" "+(x+bw)+" "+(y+r)+"V"+base+"Z"},svg);
    s("text",{x:x+bw/2,y:base+14},svg,v);
    if(v===0||v===29||v===13||v===cur)s("text",{class:"v",x:x+bw/2,y:y-5},svg,c);
    hit.addEventListener("mouseenter",()=>{$("barsay").textContent=c+(c===1?" string reads":" strings read")+" as "+v+": "+WHO[v].join(", ")+".";});
  });
  s("line",{x1:x0,y1:base+.5,x2:x0+30*slot,y2:base+.5},svg);
  s("text",{x:VW/2,y:VH-4},svg,"the reading");
}
const LIGHT={m3:n=>rd(n,H8)%3===0,m9:n=>rd(n,H8)%9===0,f9:n=>(rd(n,H8)+rd(n,HR))%9===0};
function mapSay(n){return n+" is "+str8(n)+": reads "+rd(n,H8)+" as written, "+rd(n,HR)+" from the right, "+(rd(n,H8)+rd(n,HR))+" together.";}
function drawMap(){
  const box=$("map");box.textContent="";let lit=0;
  for(let n=0;n<256;n++){const on=LIGHT[P.q](n);lit+=on;const b=h("button",(on?"y":"")+(n===P.n?" cur":""),null,box);b.type="button";b.dataset.n=n;b.setAttribute("aria-label",mapSay(n));}
  $("mapsay").textContent=lit+" of 256 lit. Move over a square, or pick one to load it above.";
}
$("map").addEventListener("mouseover",e=>{const n=e.target.dataset&&e.target.dataset.n;if(n!=null)$("mapsay").textContent=mapSay(+n);});
$("map").addEventListener("focusin",e=>{const n=e.target.dataset&&e.target.dataset.n;if(n!=null)$("mapsay").textContent=mapSay(+n);});
$("map").addEventListener("click",e=>{const n=e.target.dataset&&e.target.dataset.n;if(n!=null){P.n=+n;$("num").value=n;drawNum();$("mapsay").textContent=mapSay(+n);}});
chipset("mapq",()=>[["m3","reads as a multiple of 3"],["m9","reads as a multiple of 9"],["f9","forwards + backwards is a multiple of 9"]],()=>P.q,k=>{P.q=k;drawMap();});
chipset("quick",()=>[[129,"129"],[126,"126"],[24,"24"],[170,"170"],[67,"67"],[255,"255"]],()=>-1,k=>{P.n=k;$("num").value=k;drawNum();});
$("num").addEventListener("input",e=>{const v=parseInt(e.target.value,10);if(v>=0&&v<=255){P.n=v;drawNum();}});
drawNum();

/* ---------- 5. counting without the tens ---------- */
// the names on a line with no tens, and where each name comes in the count
const label=v=>v+Math.floor((v-1)/9),tru=L=>L-Math.floor(L/10),nadd=(a,b)=>label(tru(a)+tru(b));
const third=L=>L%10===3||L%10===6||L%10===9;
(function(){
  const box=$("grid9"),NM={3:"third",5:"fifth",7:"seventh",9:"ninth"},Gd={d:3};
  const pick=L=>L%10!==0&&tru(L)%Gd.d===0;
  function draw(){
    const d=Gd.d;box.textContent="";
    for(let r=0;r<7;r++){
      for(let c=1;c<=9;c++){const L=10*r+c;h("div","g9"+(pick(L)?" p":"")+(pick(L)&&L%d===0?" z":"")+(d===3&&L===33?" home":""),L,box).dataset.l=L;}
      const g=h("div","g9 x",10*(r+1),box);g.dataset.l=10*(r+1);
    }
    $("glo").textContent="every "+NM[d]+" number counted";$("gly").textContent="also a multiple of "+d+" the ordinary way";$("glh").hidden=d!==3;
    const ends=[];for(let k=1;k<=9;k++){const e=label(d*k)%10;if(!ends.includes(e))ends.push(e);}
    $("gdsay").textContent=d===3?"Every third number ends in 3, 6 or 9.":d===9?"Every ninth number ends in 9: one column, for ever.":"Every "+NM[d]+" number visits the endings "+ends.join(", ")+" and starts over every "+9*d+" numbers. No columns.";
  }
  chipset("gd",()=>[3,5,7,9].map(d=>[d,NM[d]]),()=>Gd.d,k=>{Gd.d=k;draw();});
  draw();
  box.addEventListener("mouseover",e=>{
    const L=+(e.target.dataset&&e.target.dataset.l);if(!L)return;let t;const d=Gd.d;
    if(L%10===0)t=L+" is not counted.";
    else{t=L+" is the "+ord(tru(L))+" number counted.";
      if(pick(L))t+=" That makes it a "+NM[d]+" one."+(L%d===0?" It is a multiple of "+d+" the ordinary way too.":" As an ordinary number it leaves "+(L%d)+" by "+d+".");
      if(d===3&&L===33)t+=" Three tens have been skipped by here, so the name is back in step: home.";}
    $("gridsay").textContent=t;
  });
})();
const R={stop:33};
function drawRev(){
  const p=[];for(let k=1;label(3*k)<=R.stop;k++)p.push(label(3*k));
  const b=back(p),nt=p.map((v,i)=>nadd(v,b[i])),od=p.map((v,i)=>v+b[i]);
  rows($("rev"),[{label:"forwards",vals:p},{label:"backwards",vals:b},{label:"added, no tens",vals:nt,alive:third,cls:"total"},{label:"added, ordinary",vals:od}],p.length>9);
  const lo=Math.min.apply(null,od),hi=Math.max.apply(null,od);
  $("revsay").textContent="Up to "+R.stop+": with no tens every pair makes "+nt[0]+", which is a third one. The ordinary way "+(lo===hi?"every pair makes "+lo+".":"the pairs wobble between "+lo+" and "+hi+", because the two numbers in a pair do not always have the same number of skipped tens below them.");
}
chipset("stop",()=>[9,19,29,33,39,63].map(v=>[v,String(v)]),()=>R.stop,k=>{R.stop=k;drawRev();});
drawRev();
(function(){
  const box=$("rays"),VW=540,VH=460,cx=168,cy=230,gap=56;
  const svg=s("svg",{viewBox:"0 0 "+VW+" "+VH,role:"img","aria-label":"From 33, counting on by ones, twos and threes with no tens, and back by threes down to 3. All three ways on meet at 39."},box);
  const node=(x,y,v)=>{s("circle",{class:(v===33||v===39?"h":third(v)?"p":""),cx:x,cy:y,r:v===33?17:13},svg);s("text",{x:x,y:y},svg,v);};
  const ray=(step,ang,cap,above)=>{
    const a=ang*Math.PI/180,ux=Math.cos(a),uy=Math.sin(a),pts=[];
    for(let k=1;k<=6;k++)pts.push([cx+ux*gap*k,cy+uy*gap*k,label(30+step*k)]);
    s("line",{x1:cx,y1:cy,x2:pts[5][0],y2:pts[5][1]},svg);
    pts.forEach(q=>node(q[0],q[1],q[2]));
    if(above)s("text",{class:"cap",x:pts[5][0]-8,y:pts[5][1]-26},svg,cap);
    else s("text",{class:"cap l",x:pts[5][0]+20,y:pts[5][1]},svg,cap);
  };
  s("line",{x1:8,y1:cy,x2:cx,y2:cy},svg);
  ray(2,-38,"by twos",false);ray(1,0,"by ones",true);ray(3,38,"by threes",false);
  [29,26,23].forEach((v,i)=>node(cx-46*(i+1),cy,v));    // back by threes: the same stones
  s("text",{class:"cap l",x:6,y:cy-28},svg,"back by threes");
  s("text",{class:"cap l",x:6,y:cy+30},svg,"← down to 3");
  node(cx,cy,33);
})();
/* growing the circle from 7 notes to 10, labels with no tens */
(function(){
  const G={n:7,shown:7,raf:0,timer:0};
  const loops=n=>{const out=[],seen=new Set();for(let s0=1;s0<=n;s0++){if(seen.has(s0))continue;const r=[s0];seen.add(s0);let v=s0;for(;;){v=(v-1+3)%n+1;r.push(v);if(v===s0)break;seen.add(v);}out.push(r);}return out;};
  const SAY={
    7:"Seven notes: the jazz row, 1 4 7 3 6 2 5 1, home to home. Every inside pair makes 9, a third one, so the inside lights up.",
    8:"An eighth note comes in. Stepping by 3 still reaches every note: 1 4 7 2 5 8 3 6 1. The pairs now make 10, written 11 with no tens. 3 does not divide 10, so nothing lights.",
    9:"A ninth note, and 3 divides 9, so the walk is home after three steps: 1 4 7 1. The circle breaks into three loops, 1 4 7, 2 5 8 and 3 6 9. Those are the three laps of the jazz row, each closed off on its own. There is no single row to fold.",
    10:"The tenth note, called 11 because there is no 10. It joins the three loops back into one walk: 1 4 7 11, then 3 6 9, then 2 5 8, then home. The pairs make 12, written 13, a third one, so the inside lights up again."
  };
  function frame(N,from,to,u){
    const box=$("gc");box.textContent="";
    const S=360,c=S/2,R=142,rd=17,svg=s("svg",{viewBox:"0 0 "+S+" "+S,role:"img","aria-label":to+" notes on a circle, joined by stepping 3 at a time"},box);
    const pt=v=>{const a=-Math.PI/2+2*Math.PI*(v-1)/N;return [c+R*Math.cos(a),c+R*Math.sin(a)];};
    const paths=(n,op)=>{if(op<=0.01)return;loops(n).forEach(r=>s("polyline",{class:"path",opacity:op.toFixed(2),points:r.map(v=>pt(v).map(q=>q.toFixed(1)).join(",")).join(" ")},svg));};
    if(from!==to)paths(from,1-u);paths(to,from===to?1:u);
    const top=Math.max(from,to);
    for(let v=1;v<=top;v++){
      const k=Math.max(0,Math.min(1,N-(v-1)));if(k<=0.01)continue;
      const [x,y]=pt(v),L=label(v),al=v%3===0;
      s("circle",{class:"dot"+(al?" y":"")+(v===1?" h":"")+(v===to&&from<to&&u<1?" new":""),cx:x.toFixed(1),cy:y.toFixed(1),r:(rd*k).toFixed(1)},svg);
      if(k>0.6)s("text",{class:al?"on":"",x:x.toFixed(1),y:y.toFixed(1)},svg,L);
    }
  }
  function table(n){
    const box=$("gfold"),third3=v=>third(v),hm=len=>(v,i)=>i===0||i===len-1;
    if(n===9){rows(box,loops(9).map((r,i)=>({label:"loop "+(i+1),vals:r.map(label),alive:third3,home:v=>v===1})),true);return;}
    const r=walk(n,3).map(label),b=back(r),f=r.map((v,i)=>nadd(v,b[i]));
    rows(box,[{label:"forwards",vals:r,alive:third3,home:hm(r.length)},{label:"backwards",vals:b,alive:third3,home:hm(r.length)},{label:"added",vals:f,alive:third3,home:hm(r.length),cls:"total"}],true);
  }
  const calm=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function go(to){
    cancelAnimationFrame(G.raf);
    const from=G.shown;G.n=to;drawChips();table(to);$("gsay").textContent=SAY[to];
    if(calm||from===to){G.shown=to;frame(to,to,to,1);return;}
    const t0=performance.now(),dur=700*Math.abs(to-from);
    const step=now=>{let u=Math.min(1,(now-t0)/dur);const e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;frame(from+(to-from)*e,from,to,e);if(u<1)G.raf=requestAnimationFrame(step);else G.shown=to;};
    G.raf=requestAnimationFrame(step);
  }
  const drawChips=chipset("gn",()=>[[7,"7"],[8,"8"],[9,"9"],[10,"10 (called 11)"]],()=>G.n,k=>{clearTimeout(G.timer);go(k);});
  $("gplay").addEventListener("click",()=>{
    clearTimeout(G.timer);go(7);let n=7;
    const next=()=>{n++;if(n>10)return;G.timer=setTimeout(()=>{go(n);next();},n===8?2200:3200);};
    next();
  });
  go(7);
})();
(function(){
  const hm=n=>(v,i)=>i===0||i===n-1;
  const a=[1,4,7,11,6,9,5,8,4,1],ab=back(a),c=walk(10,3).map(label),cb=back(c);
  rows($("ten1"),[{label:"forwards",vals:a,home:hm(a.length)},{label:"backwards",vals:ab,home:hm(a.length)},{label:"added",vals:a.map((v,i)=>nadd(v,ab[i])),alive:third,home:hm(a.length),cls:"total"}]);
  rows($("ten2"),[{label:"forwards",vals:c,home:hm(c.length)},{label:"backwards",vals:cb,home:hm(c.length)},{label:"added",vals:c.map((v,i)=>nadd(v,cb[i])),alive:third,home:hm(c.length),cls:"total"}]);
})();

/* ---------- 6. the near miss with powers of ten ---------- */
(function(){
  const N=1000,EX=[0],TH=[0];let pw=1n;
  for(let n=1;n<=N;n++){pw*=10n;EX.push(pw.toString(2).length-1);TH.push(label(3*n));}
  let first=0,last=0,in100=0;
  for(let n=1;n<=N;n++){if(TH[n]===EX[n]){last=n;if(n<=100)in100++;}else if(!first)first=n;}
  [[String(first-1),"terms in a row that agree, from the start"],[in100+" of 100","of the first hundred terms agree"],[ord(last),"term is the last one that ever agrees"],["+"+(TH[N]-EX[N]),"how far ahead the line of threes is by term 1,000"]]
    .forEach(([b,t])=>{const d=h("div","stat",null,$("mstats"));h("b",null,b,d);h("span",null,t,d);});
  const strip=$("strip");
  for(let n=1;n<=120;n++)h("i",TH[n]===EX[n]?"y":"",null,strip).dataset.n=n;
  strip.addEventListener("mouseover",e=>{
    const n=+(e.target.dataset&&e.target.dataset.n);if(!n)return;
    $("stripsay").textContent="Term "+n+": the line of threes says "+TH[n]+". 10 to the "+n+" has "+(EX[n]+1)+" bits, and one less is "+EX[n]+". "+(TH[n]===EX[n]?"The same.":"Off by "+(TH[n]-EX[n])+".");
  });
  const until=(p,q)=>{for(let n=1;n<=N;n++)if(Math.floor(n*p/q)!==EX[n])return n-1;return N;};
  const tb=$("rates");
  const hd=h("tr",null,null,h("thead",null,null,tb));["Rule","Why it's close","Right for the first"].forEach(t=>h("th",null,t,hd));
  const body=h("tbody",null,null,tb);
  [["The line of threes, no tens","1,024 is close to 1,000",first-1],["Plain: climb 10 every 3 terms","the same, without skipping the tens",until(10,3)],
   ["Plain: climb 93 every 28 terms","2 to the 93 is close to 10 to the 28",until(93,28)],["Plain: climb 485 every 146 terms","2 to the 485 is close to 10 to the 146",until(485,146)]]
    .forEach(([a,b,c])=>{const tr=h("tr",null,null,body);h("th",null,a,tr);h("td",null,b,tr);h("td","mono",fmt(c)+(c===1?" term":" terms"),tr);});
})();
})();
