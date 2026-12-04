// The Seesaw: fold a binary number at its middle and follow the tilt.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
const sgn=v=>(v<0?"−":"")+fmt(Math.abs(v));
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const pct=(a,b)=>b?(a/b*63).toFixed(1)+" of 63 ("+(a/b*100).toFixed(1)+"%)":"none";
function css(){const c=getComputedStyle(document.documentElement),g=k=>c.getPropertyValue(k).trim();
  return {lg:g("--lg"),lo:g("--lo"),fg:g("--fg"),bg:g("--panel"),line:g("--line"),muted:g("--muted"),edge:g("--edge")};}
function fit(cv,W,H){const r=Math.min(window.devicePixelRatio||1,2);cv.width=W*r;cv.height=H*r;cv.style.width=W+"px";const g=cv.getContext("2d");g.setTransform(r,0,0,r,0,0);return g;}

const PL={"3 9 27":i=>Math.pow(3,i+1),"1 3 9":i=>Math.pow(3,i),"1 2 3":i=>i+1,"3 6 9":i=>3*(i+1),"1 2 4":i=>Math.pow(2,i),"1 4 16":i=>Math.pow(4,i)};
let PLACE="3 9 27";
function fold(n){const b=Math.abs(n).toString(2),s=(b.length%2?"0":"")+b,k=s.length/2;return {s,k,left:s.slice(0,k),right:s.slice(k)};}
function tilt(n){
  if(n<0)return -tilt(-n);
  const {s,k}=fold(n),p=PL[PLACE];let t=0;
  for(let i=0;i<k;i++)t+=((+s[k+i])-(+s[k-1-i]))*p(i);
  return t;
}
function chainOf(n){const c=[n];while(c.indexOf(tilt(c[c.length-1]))<0)c.push(tilt(c[c.length-1]));c.push(tilt(c[c.length-1]));return c;}

/* ---------- one number ---------- */
function one(){
  document.querySelectorAll("#pl button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.k===PLACE)));
  const v=Math.floor(Number(String($("num").value).replace(/[^\d]/g,""))),tiles=$("tiles"),say=$("sum"),body=$("chain"),csay=$("chainsay");
  tiles.textContent="";say.textContent="";body.textContent="";csay.textContent="";
  if(!(v>=1&&v<=1e12)){say.textContent="Type a whole number from 1 up to a trillion.";return;}
  const {s,k}=fold(v),p=PL[PLACE];
  for(let j=0;j<s.length;j++){
    const side=j<k?"lft":"rgt",i=j<k?k-1-j:j-k,on=s[j]==="1";
    const t=h("div","tile "+side+(on?" lit":" dim"),null,tiles);
    h("span","sg",side==="lft"?"−"+fmt(p(i)):"+"+fmt(p(i)),t);h("div","dg",s[j],t);h("span","pv",on?(side==="lft"?"takes "+fmt(p(i)):"adds "+fmt(p(i))):"off",t);
  }
  // the beam
  const cv=$("beam"),W=520,Hc=220,g=fit(cv,W,Hc),col=css();g.clearRect(0,0,W,Hc);
  const T=tilt(v),maxw=p(k-1),cx=W/2,cy=138,halfspan=W/2-54,slot=halfspan/(k+0.5);
  const ang=Math.max(-0.26,Math.min(0.26,T/(3*maxw)*0.26)),co=Math.cos(ang),si=Math.sin(ang);
  g.strokeStyle=col.edge;g.lineWidth=2;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx-14,cy+58);g.lineTo(cx+14,cy+58);g.closePath();g.stroke();
  g.strokeStyle=col.fg;g.lineWidth=4;g.lineCap="round";g.beginPath();g.moveTo(cx-halfspan*co,cy-halfspan*(-si));g.lineTo(cx+halfspan*co,cy+halfspan*(-si));g.stroke();
  g.font="500 13px 'IBM Plex Mono',monospace";g.textAlign="center";
  for(let j=0;j<s.length;j++){
    const side=j<k?-1:1,i=j<k?k-1-j:j-k,d=(i+0.7)*slot*side,bx=cx+d*co,by=cy-d*(-si)-10,on=s[j]==="1";
    g.strokeStyle=on?(side<0?col.lo:col.lg):col.line;g.fillStyle=on?(side<0?col.lo:col.lg):"transparent";
    g.lineWidth=2;const r=on?8+Math.min(10,p(i)/maxw*10):5;g.beginPath();g.arc(bx,by,r,0,Math.PI*2);on?g.fill():g.stroke();
    g.fillStyle=col.muted;g.fillText(side<0?"−"+fmt(p(i)):"+"+fmt(p(i)),cx+d*co,cy-d*(-si)+22);
  }
  say.append(fmt(v)+" is "+fold(v).left+" | "+fold(v).right+". ");
  const terms=[];for(let j=0;j<s.length;j++){if(s[j]==="1"){const i=j<k?k-1-j:j-k;terms.push((j<k?"−":"+")+fmt(p(i)));}}
  say.append((terms.join(" ").replace(/^\+/,"")||"0")+" = ");h("b",null,sgn(T),say);say.append(T===0?", so it balances.":T>0?", so it tips right.":", so it tips left.");
  // the chain
  const ch=chainOf(v),at=ch.indexOf(ch[ch.length-1]);
  ch.slice(0,-1).forEach((n,i)=>{const tr=h("tr",i>=at?"cur":null,null,body);h("th",null,sgn(n),tr).scope="row";const f=fold(n);h("td","mono",f.left+" | "+f.right,tr);h("td",null,sgn(tilt(n)),tr);});
  const loop=ch.slice(at,-1);
  if(loop.length===1&&loop[0]===0)csay.append(fmt(v)+" balances"+(at?" after "+at+(at===1?" step":" steps"):" at once")+".");
  else if(loop.length===1){csay.append(fmt(v)+" sticks at ");h("b",null,sgn(loop[0]),csay);csay.append(at?" after "+at+(at===1?" step.":" steps."):".");}
  else{csay.append(fmt(v)+" ends up rocking ");h("b",null,loop.map(sgn).join(" ↔ "),csay);csay.append(" for ever.");}
}
[33,21,87,12,67,27].forEach(n=>{const b=h("button",null,fmt(n),$("quick"));b.type="button";b.addEventListener("click",()=>{$("num").value=n;one();});});
Object.keys(PL).forEach(k=>{const b=h("button",null,k,$("pl"));b.type="button";b.dataset.k=k;b.addEventListener("click",()=>{PLACE=k;one();});});
$("num").addEventListener("input",one);

/* ---------- every tilt ---------- */
let GTOP=1024;
function graph(){
  document.querySelectorAll("#gtop button").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.k)===GTOP)));
  const cv=$("graph"),W=720,H=360,g=fit(cv,W,H),col=css();g.fillStyle=col.bg;g.fillRect(0,0,W,H);
  const sv=PLACE,mx=(()=>{PLACE="3 9 27";let m=1;for(let n=1;n<GTOP;n++)m=Math.max(m,Math.abs(tilt(n)));return m;})();
  const x=n=>8+n/GTOP*(W-16),y=t=>H/2-t/mx*(H/2-10);
  g.strokeStyle=col.line;g.lineWidth=1;g.beginPath();g.moveTo(0,H/2);g.lineTo(W,H/2);g.stroke();
  for(let n=1;n<GTOP;n++){const t=tilt(n);g.fillStyle=t>0?col.lg:t<0?col.lo:col.fg;const px=x(n),py=y(t);g.fillRect(px-0.6,py-0.6,1.4,1.4);}
  PLACE=sv;
  $("graph").dataset.mx=mx;
}
function gspot(ev){
  const cv=$("graph"),rc=cv.getBoundingClientRect(),p=ev.touches?ev.touches[0]:ev,n=Math.round((p.clientX-rc.left)/rc.width*GTOP);
  if(n<1||n>=GTOP){return;}const sv=PLACE;PLACE="3 9 27";const t=tilt(n);PLACE=sv;
  $("gspot").textContent=fmt(n)+" = "+fold(n).left+" | "+fold(n).right+", tilt "+sgn(t)+(t===0?" (balanced)":t>0?" (tips right)":" (tips left)")+".";
}
[256,1024,4096].forEach(t=>{const b=h("button",null,fmt(t),$("gtop"));b.type="button";b.dataset.k=t;b.addEventListener("click",()=>{GTOP=t;graph();});});
$("graph").addEventListener("mousemove",gspot);$("graph").addEventListener("touchstart",gspot,{passive:true});

/* ---------- where every number ends ---------- */
const END=new Map();
function endKind(n){ // 0 balance, 1 rock, 2 stick at 21/-21, 3 stick at 87/-87
  const sv=PLACE;PLACE="3 9 27";
  const path=[],seen=new Set();let x=n;
  while(!END.has(x)&&!seen.has(x)){path.push(x);seen.add(x);x=tilt(x);}
  let k;
  if(END.has(x))k=END.get(x);
  else{const lp=path.slice(path.indexOf(x));k=lp.length>1?1:lp[0]===0?0:Math.abs(lp[0])===21?2:3;}
  for(const p of path)END.set(p,k);
  PLACE=sv;return k;
}
function ends(){
  const COLS=256,ROWS=256,C=2.6,cv=$("ends"),W=COLS*C,g=fit(cv,W,ROWS*C),col=css();
  const cols=[col.fg,col.lg,col.lo,col.edge];
  g.fillStyle=col.bg;g.fillRect(0,0,W,ROWS*C);
  const cnt=[0,0,0,0];
  for(let n=1;n<COLS*ROWS;n++){const k=endKind(n);cnt[k]++;g.fillStyle=cols[k];g.fillRect((n%COLS)*C,Math.floor(n/COLS)*C,C,C);}
  const tot=COLS*ROWS-1,tbl=$("etbl");tbl.textContent="";
  [["balances",0],["rocks between 12 and -12 for ever",1],["sticks at 21 or -21",2],["sticks at 87 or -87",3]].forEach(([t,k])=>{
    const tr=h("tr",null,null,tbl),th=h("th","sw",null,tr);th.scope="row";h("i",null,null,th).style.setProperty("--c",cols[k]);th.append(t);h("td",null,pct(cnt[k],tot),tr);
  });
  $("espot").textContent="Move over the picture.";
}
function espot(ev){
  const cv=$("ends"),rc=cv.getBoundingClientRect(),p=ev.touches?ev.touches[0]:ev;
  const col=Math.floor((p.clientX-rc.left)/rc.width*256),row=Math.floor((p.clientY-rc.top)/rc.height*256),n=row*256+col;
  if(n<1||n>=65536)return;const sv=PLACE;PLACE="3 9 27";let x=n,seen=new Set(),ch=[];while(!seen.has(x)){seen.add(x);ch.push(x);x=tilt(x);}const lp=ch.slice(ch.indexOf(x));PLACE=sv;
  const what=lp.length>1?"rocks between 12 and -12":lp[0]===0?"balances":"sticks at "+sgn(lp[0]);
  $("espot").textContent=fmt(n)+" = "+fold(n).left+" | "+fold(n).right+": "+what+".";
}
$("ends").addEventListener("mousemove",espot);$("ends").addEventListener("touchstart",espot,{passive:true});

matchMedia("(prefers-color-scheme: light)").addEventListener("change",()=>{one();graph();ends();});
$("gspot").textContent="Move over the picture.";
one();graph();ends();
})();
