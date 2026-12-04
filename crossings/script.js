// The Crossings: one number read three ways, and where the balanced systems meet the 369.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
const sgn=v=>(v<0?"−":"")+fmt(Math.abs(v));
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function css(){const c=getComputedStyle(document.documentElement),g=k=>c.getPropertyValue(k).trim();
  return {lg:g("--lg"),lo:g("--lo"),lv:g("--lv"),fg:g("--fg"),bg:g("--panel"),line:g("--line"),muted:g("--muted"),edge:g("--edge")};}
function fit(cv,W,H){const r=Math.min(window.devicePixelRatio||1,2);cv.width=W*r;cv.height=H*r;cv.style.width=W+"px";const g=cv.getContext("2d");g.setTransform(r,0,0,r,0,0);return g;}

// ---- the 369, the 1 moved to the end
function read369end(n){let f=n&1,m=n>>1,t=0,k=0;while(m){if(m&1)t+=3*(k+1);m>>=1;k++;}if(f)t+=3*(k+1);return t;}
function end369end(n){const seen=[];let x=n;while(seen.indexOf(x)<0){seen.push(x);x=read369end(x);}const lp=seen.slice(seen.indexOf(x));const i=lp.indexOf(Math.min.apply(null,lp));return lp.slice(i).concat(lp.slice(0,i));}
// ---- the seesaw
function tilt(n){if(n<0)return -tilt(-n);let b=n.toString(2);if(b.length%2)b="0"+b;const k=b.length/2;let t=0;for(let i=0;i<k;i++)t+=((+b[k+i])-(+b[k-1-i]))*Math.pow(3,i+1);return t;}
function seesaw(n){const seen=[];let x=n;while(seen.indexOf(x)<0){seen.push(x);x=tilt(x);}const lp=seen.slice(seen.indexOf(x));const i=lp.indexOf(Math.min.apply(null,lp.map(Math.abs)));return lp;}
// ---- three arms
const ARM=[[0,0],[1,0],[0,1],[-1,-1]];
function point(n){let x=0,y=0,m=1;while(n>0){const d=n%4;x+=ARM[d][0]*m;y+=ARM[d][1]*m;m*=-2;n=Math.floor(n/4);}return [x,y];}
const d2=n=>{const p=point(n);return p[0]*p[0]-p[0]*p[1]+p[1]*p[1];};
function endarm(n){const seen=[];let x=n;while(seen.indexOf(x)<0){seen.push(x);x=d2(x);}return Math.min.apply(null,seen.slice(seen.indexOf(x)));}
function ispal(n){let b=n.toString(2);if(b.length%2)b="0"+b;return b===b.split("").reverse().join("");}

/* ---------- one number, three readings ---------- */
function three(){
  const v=Math.floor(Number(String($("num").value).replace(/[^\d]/g,""))),box=$("three"),say=$("say");
  box.textContent="";say.textContent="";
  if(!(v>=1&&v<=1e9)){say.textContent="Type a whole number from 1 up to a billion.";return;}
  const pal=ispal(v);
  const e369=end369end(v),rock=seesaw(v),T=tilt(v),ea=endarm(v);
  const rocksay=rock.length>1?"rocks "+rock.map(sgn).join(" ↔ "):T===0?"balances":"sticks at "+sgn(T);
  const rows=[
    ["The 369, the 1 at the end","ends at "+e369.map(fmt).join(" → "),"places 3 6 9 12, read again and again",e369.length===1&&e369[0]===v],
    ["The seesaw","tilt "+sgn(T)+", it "+rocksay,"folded at the middle onto 3 9 27",T===0],
    ["Three arms","ends at "+fmt(ea),"pairs of bits point along three arms",d2(v)===v]
  ];
  rows.forEach(([name,rd,note,good])=>{
    const b=h("div","box"+(good?" good":""),null,box);
    h("h4",null,name,b);h("div","rd",rd,b);h("p",null,note,b);
  });
  say.append(fmt(v)+" is "+v.toString(2)+". ");
  if(pal){h("b",null,"A palindrome",say);say.append(": the same both ways. It balances the seesaw"+(e369.length===1&&e369[0]===v?" and stops on itself in the 369":"")+".");}
  else say.append("Not a palindrome, so it drifts before it settles.");
}
[33,45,63,21,27,67,97].forEach(n=>{const b=h("button",null,fmt(n),$("quick"));b.type="button";b.addEventListener("click",()=>{$("num").value=n;three();});});
$("num").addEventListener("input",three);

/* ---------- the echo ray ---------- */
function ray(){
  const S3=Math.sqrt(3)/2,cart=(x,y)=>[x-y/2,y*S3];
  const K=6,cv=$("ray"),W=680,H=300,g=fit(cv,W,H),col=css();
  g.fillStyle=col.bg;g.fillRect(0,0,W,H);
  // the echo family: a 1 every other pair -> (4^k - 1)/3, sitting on arm 1 (y = 0)
  const fam=[];for(let k=1;k<=K;k++)fam.push((Math.pow(4,k)-1)/3);
  const xs=fam.map(n=>point(n)[0]),lo=Math.min.apply(null,xs)-4,hi=Math.max.apply(null,xs)+4;
  const s=(W-70)/(hi-lo),cy=H/2+8,ox=35-lo*s,X=x=>ox+x*s;
  // faint local backdrop: nearby numbers whose points sit near this strip
  const fg=hex(col.fg),bg=hex(col.bg),faint="rgb("+fg.map((v,i)=>Math.round(bg[i]+(v-bg[i])*0.16)).join(",")+")";
  for(let n=1;n<Math.pow(4,K);n++){const p=point(n);if(Math.abs(p[1])>3||p[0]<lo||p[0]>hi)continue;const c=cart(p[0],p[1]);g.fillStyle=faint;g.fillRect(X(c[0])-1,cy-c[1]*s-1,2,2);}
  // arm 1, the line they sit on
  g.strokeStyle=col.edge;g.lineWidth=1.5;g.beginPath();g.moveTo(X(lo+2),cy);g.lineTo(X(hi-1),cy);g.stroke();
  // the march: join the pin to each copy in turn, flipping side each step
  g.strokeStyle=col.lg;g.lineWidth=2;g.globalAlpha=.5;g.beginPath();g.moveTo(X(0),cy);
  fam.forEach(n=>g.lineTo(X(point(n)[0]),cy));g.stroke();g.globalAlpha=1;
  g.font="500 13px 'IBM Plex Mono',monospace";g.textBaseline="middle";g.textAlign="center";
  fam.forEach(n=>{const x=point(n)[0],px=X(x),up=x>0;g.fillStyle=col.lg;g.beginPath();g.arc(px,cy,6,0,Math.PI*2);g.fill();
    g.fillStyle=col.fg;g.fillText(fmt(n),px,cy+(up?-20:22));});
  g.fillStyle=col.lo;g.beginPath();g.arc(X(0),cy,6,0,Math.PI*2);g.fill();
}
const hex=v=>{const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(v)||[0,"80","80","80"];return [parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16)];};

/* ---------- the balancers as a fractal, grown ring by ring ---------- */
let ringK=6;
function cloud(){
  const S3=Math.sqrt(3)/2,cart=(x,y)=>[x-y/2,y*S3];
  const cv=$("cloud"),W=680,H=460,g=fit(cv,W,H),col=css();
  g.fillStyle=col.bg;g.fillRect(0,0,W,H);
  const N=Math.pow(4,ringK),all=[],bal=[];
  for(let n=1;n<N;n++){const p=point(n),c=cart(p[0],p[1]);all.push(c);if(ispal(n))bal.push(c);}
  let minX=0,maxX=0,minY=0,maxY=0;
  all.forEach(c=>{if(c[0]<minX)minX=c[0];if(c[0]>maxX)maxX=c[0];if(c[1]<minY)minY=c[1];if(c[1]>maxY)maxY=c[1];});
  const m=1.5,s=Math.min((W-28)/((maxX-minX)+2*m),(H-28)/((maxY-minY)+2*m));
  const X=x=>(W-(minX+maxX)*s)/2+x*s,Y=y=>(H+(minY+maxY)*s)/2-y*s;
  // the mirror: the line 60 degrees up from the pin, where the two bits of a pair read the same
  const d=cart(1,1),dl=Math.hypot(d[0],d[1]),ux=d[0]/dl,uy=d[1]/dl,R=(maxX-minX)+(maxY-minY)+8;
  g.strokeStyle=col.edge;g.lineWidth=1;g.setLineDash([5,5]);
  g.beginPath();g.moveTo(X(-ux*R),Y(-uy*R));g.lineTo(X(ux*R),Y(uy*R));g.stroke();g.setLineDash([]);
  // every number, faint
  const fg=hex(col.fg),bg=hex(col.bg),faint="rgb("+fg.map((v,i)=>Math.round(bg[i]+(v-bg[i])*0.20)).join(",")+")";
  g.fillStyle=faint;all.forEach(c=>g.fillRect(X(c[0])-1,Y(c[1])-1,2,2));
  // the balancers, lit
  g.fillStyle=col.lg;bal.forEach(c=>{g.beginPath();g.arc(X(c[0]),Y(c[1]),2.6,0,Math.PI*2);g.fill();});
  // the pin
  g.fillStyle=col.lo;g.beginPath();g.arc(X(0),Y(0),4.5,0,Math.PI*2);g.fill();
  const band=ringK>=2?3*Math.pow(2,ringK-2):1;
  $("cloudsay").textContent=ringK+" rings, so "+ringK+" pairs of bits: "+fmt(bal.length)+" balancers lit among every number below "+fmt(N)+". This ring added "+fmt(band)+" fresh ones, double the ring before. The green cloud is mirror symmetric about the dashed line; the orange dot is the pin.";
}
(function(){for(let k=3;k<=8;k++){const b=h("button",null,String(k),$("rings"));b.type="button";b.setAttribute("aria-pressed",String(k===ringK));
  b.addEventListener("click",()=>{ringK=k;[...$("rings").children].forEach(c=>c.setAttribute("aria-pressed",String(c===b)));cloud();});}})();

matchMedia("(prefers-color-scheme: light)").addEventListener("change",()=>{three();ray();cloud();});
three();ray();cloud();
})();
