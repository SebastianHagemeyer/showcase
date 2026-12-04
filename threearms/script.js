// Three Arms: a balanced number system in the plane, and where every number ends.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const pct=(a,b)=>b?(a/b*63).toFixed(1)+" of 63 ("+(a/b*100).toFixed(1)+"%)":"none";
function css(){const c=getComputedStyle(document.documentElement),g=k=>c.getPropertyValue(k).trim();
  return {a:[g("--edge"),g("--lg"),g("--lo"),g("--lv")],fg:g("--fg"),bg:g("--panel"),line:g("--line"),muted:g("--muted"),edge:g("--edge")};}
const hex=v=>{const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(v)||[0,"80","80","80"];return [parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16)];};
const mix=(p,q,t)=>"rgb("+p.map((x,i)=>Math.round(x+(q[i]-x)*t)).join(",")+")";

/* ---------- the system ---------- */
const ARM=[[0,0],[1,0],[0,1],[-1,-1]],S3=Math.sqrt(3)/2,ARMNAME=["off","arm 1","arm 2","arm 3"];
const switches=n=>{const q=[];while(n>0){q.push(n%4);n=Math.floor(n/4);}return q;};        // innermost first
function point(n){let x=0,y=0,m=1;while(n>0){const d=n%4;x+=ARM[d][0]*m;y+=ARM[d][1]*m;m*=-2;n=Math.floor(n/4);}return [x,y];}
const d2=(x,y)=>x*x-x*y+y*y,dist2=n=>{const p=point(n);return d2(p[0],p[1]);};
const cart=(x,y)=>[x-y/2,y*S3];
function nameOf(x,y){let n=0,m=1,g=0;
  while((x!==0||y!==0)&&g++<70){for(let d=0;d<4;d++){const a=x-ARM[d][0],b=y-ARM[d][1];if(a%2===0&&b%2===0){n+=d*m;x=a/-2+0;y=b/-2+0;break;}}m*=4;}
  return n;}
const END=new Map();
function ending(n){                      // where a number ends: the number it stops at, or the smallest number of its loop
  const path=[],seen=new Set();let x=n;
  while(!END.has(x)&&!seen.has(x)){path.push(x);seen.add(x);x=dist2(x);}
  const e=END.has(x)?END.get(x):Math.min.apply(null,path.slice(path.indexOf(x)));
  for(const p of path)END.set(p,e);return e;
}
const fam=n=>{if(n===0)return 0;let e=ending(n);while(e%4===0)e/=4;return e===7?1:e===27?2:e===1?3:4;};   // 1: seven, 2: twenty-seven, 3: one, 4: elsewhere
function fit(cv,W,H){const r=Math.min(window.devicePixelRatio||1,2);cv.width=W*r;cv.height=H*r;cv.style.width=W+"px";const g=cv.getContext("2d");g.setTransform(r,0,0,r,0,0);return g;}

/* ---------- one number ---------- */
function one(){
  const v=Math.floor(Number(String($("num").value).replace(/[^\d]/g,""))),tiles=$("tiles"),say=$("where"),body=$("chain"),csay=$("chainsay");
  tiles.textContent="";say.textContent="";body.textContent="";csay.textContent="";
  const cv=$("walk"),W=520,g=fit(cv,W,W),col=css();g.clearRect(0,0,W,W);
  if(!(v>=1&&v<=1e12)){say.textContent="Type a whole number from 1 up to a trillion.";return;}
  const sw=switches(v);
  for(let i=sw.length-1;i>=0;i--){
    const t=h("div","tile a"+sw[i],null,tiles),len=Math.pow(2,i);
    h("span","sg",(i%2?"−":"")+fmt(len),t);h("div","dg",(sw[i]>>1)+""+(sw[i]&1),t);h("span","pv",ARMNAME[sw[i]],t);
  }
  // the walk, innermost switch first
  const pts=[[0,0]];let x=0,y=0,m=1;
  sw.forEach(d=>{x+=ARM[d][0]*m;y+=ARM[d][1]*m;pts.push([x,y,d]);m*=-2;});
  const D=d2(x,y),R=Math.sqrt(D);let ext=Math.max(R,1);
  pts.forEach(p=>{const c=cart(p[0],p[1]);ext=Math.max(ext,Math.abs(c[0]),Math.abs(c[1]));});
  const s=(W/2-46)/ext,P=p=>{const c=cart(p[0],p[1]);return [W/2+c[0]*s,W/2-c[1]*s];};
  g.lineWidth=1;g.strokeStyle=col.line;g.fillStyle=col.muted;g.font="12px 'IBM Plex Mono',monospace";g.textAlign="center";g.textBaseline="middle";
  [[1,0,"arm 1"],[0,1,"arm 2"],[-1,-1,"arm 3"]].forEach(a=>{const c=cart(a[0],a[1]),L=W/2-30;g.beginPath();g.moveTo(W/2,W/2);g.lineTo(W/2+c[0]*L,W/2-c[1]*L);g.stroke();
    g.fillText(a[2],W/2+c[0]*(L+2)-c[1]*16*(a[0]===1?1:0),W/2-c[1]*(L+12)+(a[0]===1?-12:0));});
  g.setLineDash([5,5]);g.strokeStyle=col.edge;g.beginPath();g.arc(W/2,W/2,R*s,0,Math.PI*2);g.stroke();g.setLineDash([]);
  g.lineWidth=3;g.lineCap="round";
  for(let i=1;i<pts.length;i++){if(!pts[i][2])continue;const a=P(pts[i-1]),b=P(pts[i]);g.strokeStyle=col.a[pts[i][2]];g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}
  const e=P([x,y]);g.fillStyle=col.fg;g.beginPath();g.arc(W/2,W/2,4,0,Math.PI*2);g.fill();g.beginPath();g.arc(e[0],e[1],6,0,Math.PI*2);g.fill();
  g.font="600 14px 'IBM Plex Mono',monospace";g.textAlign=e[0]>W/2?"left":"right";g.fillText(fmt(v),e[0]+(e[0]>W/2?11:-11),e[1]+(e[1]>W/2?13:-13));
  const c=cart(x,y);let ang=Math.atan2(c[1],c[0])*180/Math.PI;if(ang<0)ang+=360;
  say.append(fmt(v)+" has "+sw.length+(sw.length===1?" switch":" switches")+". It stops "+(Number.isInteger(R)?fmt(R):R.toFixed(2))+" steps from the pin, "+ang.toFixed(1)+" degrees round from arm 1. That distance squared is exactly ");h("b",null,fmt(D),say);say.append(".");
  // the chain
  const chain=[];let q=v;
  while(chain.indexOf(q)<0&&chain.length<200){chain.push(q);q=dist2(q);}
  const at=chain.indexOf(q);
  chain.forEach((n,i)=>{const tr=h("tr",i>=at?"cur":null,null,body);h("th",null,fmt(n),tr).scope="row";h("td","mono",switches(n).reverse().join(" "),tr);h("td",null,fmt(dist2(n)),tr);});
  if(at<0){csay.textContent="Still going after 200 steps.";return;}
  const loop=chain.slice(at),steps=at;
  if(loop.length===1){csay.append(fmt(v)+(steps?" ends at ":" is its own squared distance, so it stays at "));h("b",null,fmt(loop[0]),csay);csay.append(steps?" after "+steps+(steps===1?" step.":" steps."):".");}
  else{csay.append(fmt(v)+" ends on a loop of "+loop.length+" numbers that starts at ");h("b",null,fmt(Math.min.apply(null,loop)),csay);csay.append(".");}
}
[7,27,67,97,1234,29659,278077].forEach(n=>{const b=h("button",null,fmt(n),$("quick"));b.type="button";b.addEventListener("click",()=>{$("num").value=n;one();});});
$("num").addEventListener("input",one);

/* ---------- the map ---------- */
const MAP={k:6,col:"size",W:640,s:1,ox:0,oy:0};
function drawMap(){
  document.querySelectorAll("#ksw button").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.k)===MAP.k)));
  document.querySelectorAll("#kcol button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.k===MAP.col)));
  const K=MAP.k,N=Math.pow(4,K),W=MAP.W,cv=$("map"),g=fit(cv,W,W),col=css(),fg=hex(col.fg),lg=hex(col.a[1]),bg=hex(col.bg);
  g.fillStyle=col.bg;g.fillRect(0,0,W,W);
  const X=new Float32Array(N),Y=new Float32Array(N);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  for(let n=0;n<N;n++){const p=point(n),c=cart(p[0],p[1]);X[n]=c[0];Y[n]=c[1];if(c[0]<x0)x0=c[0];if(c[0]>x1)x1=c[0];if(c[1]<y0)y0=c[1];if(c[1]>y1)y1=c[1];}
  const s=(W-36)/Math.max(x1-x0+1,y1-y0+1),ox=W/2-(x0+x1)/2*s,oy=W/2+(y0+y1)/2*s;MAP.s=s;MAP.ox=ox;MAP.oy=oy;
  const ramp=[];for(let k=1;k<=K;k++){const t=K>1?(k-1)/(K-1):0;ramp[k]=t<.5?mix(fg,lg,t*2):mix(lg,bg,(t-.5)*1.1);}
  const famcol=[col.fg,col.a[1],col.a[2],col.a[3],col.fg];
  const hexpath=(cx,cy,r)=>{g.beginPath();for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;g[i?"lineTo":"moveTo"](cx+r*Math.cos(a),cy+r*Math.sin(a));}g.closePath();};
  const r=s/Math.sqrt(3)*.94,big=s>=5,sq=Math.max(1,s*.9);
  for(let n=N-1;n>=0;n--){
    let c;
    if(MAP.col==="size"){let k=1,t=n;while(t>3){t=Math.floor(t/4);k++;}c=n?ramp[k]:col.a[2];}
    else c=famcol[fam(n)];
    g.fillStyle=c;const px=ox+X[n]*s,py=oy-Y[n]*s;
    if(big){hexpath(px,py,r);g.fill();}else g.fillRect(px-sq/2,py-sq/2,sq,sq);
  }
  if(s>=26){g.font="500 "+Math.min(15,Math.floor(s*.34))+"px 'IBM Plex Mono',monospace";g.textAlign="center";g.textBaseline="middle";g.fillStyle=col.bg;
    for(let n=0;n<N;n++)g.fillText(String(n),ox+X[n]*s,oy-Y[n]*s+1);}
  const lg2=$("maplegend");lg2.textContent="";
  const item=(c,t)=>{const sp=h("span",null,null,lg2);h("i",null,null,sp).style.setProperty("--c",c);sp.append(t);};
  if(MAP.col==="size"){item(ramp[1],"1 switch");if(K>2)item(ramp[Math.ceil(K/2)],Math.ceil(K/2)+" switches");item(ramp[K],K+" switches");item(col.a[2],"the pin, 0");}
  else{item(col.a[1],"ends at 7, or 7 times a power of 4");item(col.a[2],"ends at 27, or 27 times a power of 4");item(col.a[3],"ends at 1, or a power of 4");item(col.fg,"ends somewhere else, and the pin");}
}
function spot(ev){
  const cv=$("map"),rc=cv.getBoundingClientRect(),p=ev.touches?ev.touches[0]:ev,f=MAP.W/rc.width;
  const cx=((p.clientX-rc.left)*f-MAP.ox)/MAP.s,cy=-((p.clientY-rc.top)*f-MAP.oy)/MAP.s,y=cy/S3,x=cx+y/2;
  let best=null,bd=1e9;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=Math.round(x)+i,b=Math.round(y)+j,c=cart(a,b),d=(c[0]-cx)*(c[0]-cx)+(c[1]-cy)*(c[1]-cy);if(d<bd){bd=d;best=[a,b];}}
  const n=nameOf(best[0],best[1]),D=d2(best[0],best[1]);
  if(n===0){$("spot").textContent="The pin. This is 0.";return;}
  const e=ending(n);
  $("spot").textContent=fmt(n)+": switches "+switches(n).reverse().join(" ")+". Squared distance "+fmt(D)+". Ends at "+fmt(e)+(dist2(e)===e?"":" (a loop)")+"."+(n>=Math.pow(4,MAP.k)?" It needs more than "+MAP.k+" switches, so it is not drawn.":"");
}
for(let k=2;k<=8;k++){const b=h("button",null,String(k),$("ksw"));b.type="button";b.dataset.k=k;b.addEventListener("click",()=>{MAP.k=k;drawMap();});}
[["size","how many switches"],["end","where it ends"]].forEach(([k,t])=>{const b=h("button",null,t,$("kcol"));b.type="button";b.dataset.k=k;b.addEventListener("click",()=>{MAP.col=k;drawMap();});});
$("map").addEventListener("mousemove",spot);$("map").addEventListener("touchstart",spot,{passive:true});

/* ---------- where every number ends ---------- */
let ETOP=65536;
function ends(){
  document.querySelectorAll("#etop button").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.k)===ETOP)));
  const c=[0,0,0,0,0];let tot=0;
  for(let n=1;n<ETOP;n++){if(n%4===0)continue;tot++;c[fam(n)]++;}
  const body=$("ends");body.textContent="";
  [[1,"7"],[2,"27"],[3,"1"],[4,"anywhere else"]].forEach(([k,t])=>{
    const tr=h("tr",k<4?"a"+k:null,null,body);h("th",null,t,tr).scope="row";h("td",null,!c[k]?"none":k<4?pct(c[k],tot):fmt(c[k])+(c[k]===1?" number, ":" numbers, ")+(c[k]/tot*63).toFixed(2)+" of 63 ("+(c[k]/tot*100).toFixed(2)+"%)",tr);
    const bar=h("td","bar",null,tr);h("i","b"+(k<4?k:0),null,bar).style.width=Math.max(c[k]?1:0,c[k]/tot*100)+"%";
  });
  $("endsay").textContent=fmt(tot)+" numbers below "+fmt(ETOP)+" have their last switch on. Counted in your browser, one number at a time.";
}
[4096,65536,262144].forEach(t=>{const b=h("button",null,fmt(t),$("etop"));b.type="button";b.dataset.k=t;b.addEventListener("click",()=>{ETOP=t;ends();});});

matchMedia("(prefers-color-scheme: light)").addEventListener("change",()=>{one();drawMap();});
$("spot").textContent="Move over the picture.";
one();drawMap();ends();
})();
