// The Wobble: where numbers end in the growing jazz row (places 1 4 7 10 13 ...), forwards and backwards.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const D=window.WOBBLE;
const share=x=>(x*63).toFixed(1)+" of 63 ("+(x*100).toFixed(1)+"%)";

/* ---------- the two ways of reading ---------- */
// forwards: the first place sits on the last bit. backwards: on the leading bit.
function readBits(s,way){let t=0;const n=s.length;for(let i=0;i<n;i++)if(s.charCodeAt(i)===49)t+=3*(way==="f"?n-1-i:i)+1;return t;}
const readNum=(x,way)=>readBits(x.toString(2),way);
// where a small number ends: the least number of the loop it falls into
function ender(way){const home=new Map();return function(n){
  const path=[];let x=n;
  while(!home.has(x)&&path.indexOf(x)<0){path.push(x);x=readNum(x,way);}
  let key;if(home.has(x))key=home.get(x);else{key=Math.min.apply(null,path.slice(path.indexOf(x)));}
  path.forEach(y=>home.set(y,key));return key;};}
const WAYS={
  f:{chip:"forwards",order:[20,21,23,1],names:["ends at 20","ends at 21","the loop 23 25 24","ends at 1"],short:["20","21","loop 23 25 24","1"],n:3,data:D.F,c:D.cF,end:ender("f")},
  r:{chip:"backwards",order:[1,21,11,47],names:["ends at 1","ends at 21","the loop 11 18","ends at 47"],short:["1","21","loop 11 18","47"],n:4,data:D.R,c:D.cR,end:ender("r")}
};
const css=()=>{const c=getComputedStyle(document.documentElement),g=k=>c.getPropertyValue(k).trim();
  return {w:[g("--w1"),g("--w2"),g("--w3"),g("--w4")],fg:g("--fg"),muted:g("--muted"),line:g("--line"),edge:g("--edge"),panel:g("--panel"),mono:g("--mono")||"monospace"};};
let C=css();

/* ---------- one number, read again and again ---------- */
const N={way:"f",bits:""};
function newNumber(){
  let L=Math.round(+$("nb").value)||64;L=Math.max(8,Math.min(2000,L));$("nb").value=L;
  let s="1";for(let i=1;i<L-1;i++)s+=Math.random()<.5?"1":"0";N.bits=s+"1";drawNumber();
}
function drawNumber(){
  const s=N.bits,L=s.length,onesN=s.split("1").length-1,box=$("thenum");box.textContent="";
  box.appendChild(document.createTextNode(L<=56?s:s.slice(0,24)+" … "+s.slice(-24)));
  h("small",null,fmt(L)+" bits, "+fmt(onesN)+" of them 1s",box);
  const ch=$("chain");ch.textContent="";const seen=[];let x=readBits(s,N.way);
  h("b",null,"the number",ch);
  while(seen.indexOf(x)<0){seen.push(x);h("i",null,"→",ch);h("b",null,fmt(x),ch);x=readNum(x,N.way);}
  const at=seen.indexOf(x),loop=seen.slice(at);
  [...ch.querySelectorAll("b")].slice(1+at).forEach(b=>b.classList.add("loop"));
  h("i",null,loop.length===1?"and stops there":"and round again",ch);
  const W=WAYS[N.way],k=W.order.indexOf(W.end(seen[0]));
  $("chainsay").textContent="Read "+W.chip+". The first reading is "+fmt(seen[0])+"; three quarters of "+fmt(L)+" × "+fmt(L)+" is "+fmt(Math.round(.75*L*L))+". "+
    (seen.length>1?"The second reading is "+fmt(seen[1])+". ":"")+"This number "+(W.names[k].indexOf("loop")>=0?"ends in "+W.names[k]:W.names[k])+".";
}
function chips(id,list,get,set){const box=$(id);const draw=()=>{box.textContent="";list.forEach(([k,label])=>{const b=h("button",null,label,box);b.type="button";b.setAttribute("aria-pressed",String(get(k)));b.addEventListener("click",()=>{set(k);draw();});});};draw();return draw;}
chips("way1",[["f","forwards"],["r","backwards"]],k=>N.way===k,k=>{N.way=k;drawNumber();});
$("again").addEventListener("click",newNumber);$("nb").addEventListener("change",newNumber);
newNumber();

/* ---------- the live engine: how the second readings are spread, every length up to LIVE ---------- */
// The first reading of an odd L-bit number is 1 + (3(L-1)+1) + a sum over the middle bits, each worth its place
// or nothing. Build how that sum is spread one place at a time, then read every possible first reading again.
const LIVE=1024,RM=672;
let TOP=3+3*LIVE;for(let k=1;k<LIVE;k++)TOP+=3*k+1;
let SVF=null,SVR=null,P=null,eng=null;
const QF=new Array(LIVE+1),QR=new Array(LIVE+1);
const LS={f:[0,1,2,3].map(()=>new Float32Array(LIVE+1)),r:[0,1,2,3].map(()=>new Float32Array(LIVE+1))};   // exact shares
const SM={f:[0,1,2,3].map(()=>new Float32Array(LIVE+1)),r:[0,1,2,3].map(()=>new Float32Array(LIVE+1))};   // remainder on 3 smeared
const LC={f:new Float32Array(LIVE+1),r:new Float32Array(LIVE+1)};
const EF=new Int8Array(RM),ER=new Int8Array(RM);
for(let v=1;v<RM;v++){EF[v]=WAYS.f.order.indexOf(WAYS.f.end(v));ER[v]=WAYS.r.order.indexOf(WAYS.r.end(v));}
function smear(Q){const o=new Float32Array(RM);for(let i=1;i<RM-1;i++)o[i]=(Q[i-1]+Q[i]+Q[i+1])/3;return o;}
function tally(L,Q,E,way){
  const S=smear(Q);let c=0;
  for(let i=0;i<RM;i++){const q=Q[i];if(q>0){LS[way][E[i]][L]+=q;c+=q*i;}if(S[i]>0)SM[way][E[i]][L]+=S[i];}
  LC[way][L]=c;
}
function initEngine(){
  SVF=new Int16Array(TOP+1);SVR=new Int16Array(TOP+1);const pop=new Uint8Array(TOP+1);
  for(let v=1;v<=TOP;v++){const low=v&-v,rest=v^low,k=31-Math.clz32(low);SVF[v]=SVF[rest]+3*k+1;pop[v]=pop[rest]+1;SVR[v]=(3*(32-Math.clz32(v))-1)*pop[v]-SVF[v];}
  P=new Float64Array(TOP+1);P[1]=1;eng={k:0,lo:1,hi:1,mu:1,vr:0,done:2};
}
function stepEngine(){
  const e=eng,k=++e.k,pl=3*k+1;
  for(let j=e.hi+pl;j>=e.lo;j--){const a=j-pl>=e.lo?P[j-pl]:0;P[j]=.5*P[j]+.5*a;}
  e.hi+=pl;e.mu+=pl/2;e.vr+=pl*pl/4;const sd=Math.sqrt(e.vr);
  const nlo=Math.max(e.lo,Math.floor(e.mu-8*sd)),nhi=Math.min(e.hi,Math.ceil(e.mu+8*sd));
  for(let j=e.lo;j<nlo;j++)P[j]=0;for(let j=nhi+1;j<=e.hi;j++)P[j]=0;e.lo=nlo;e.hi=nhi;
  const L=k+2,sh=3*(k+1)+1,qf=new Float32Array(RM),qr=new Float32Array(RM);
  for(let i=nlo;i<=nhi;i++){const w=P[i];if(w>0){qf[SVF[i+sh]]+=w;qr[SVR[i+sh]]+=w;}}
  QF[L]=qf;QR[L]=qr;tally(L,qf,EF,"f");tally(L,qr,ER,"r");e.done=L;
}
function runEngine(){
  if(!eng)initEngine();
  const t0=performance.now();
  while(eng.done<LIVE&&performance.now()-t0<14)stepEngine();
  const before=eng.shown||0;
  if(eng.done<LIVE)setTimeout(runEngine,0);else{P=null;}
  if(eng.done===LIVE||(before<S.L&&eng.done>=S.L)||eng.done-before>=96){eng.shown=eng.done;drawAll();}
}

/* ---------- the picture ---------- */
const S={way:"r",L:16,t:0,playing:false,oct:true,smear:false};
const L0=16,L1=D.top,XR=Math.log2(L1/L0);
const tOf=L=>Math.log2(L/L0)/XR,LOf=t=>Math.max(L0,Math.min(L1,Math.round(L0*Math.pow(2,t*XR))));
function idx(L){const a=D.L;let lo=0,hi=a.length-1;while(lo<hi){const m=(lo+hi)>>1;if(a[m]<L)lo=m+1;else hi=m;}return lo>0&&L-a[lo-1]<a[lo]-L?lo-1:lo;}
const live=L=>eng&&L<=eng.done&&L>=3;
const shareAt=(way,j,L)=>live(L)?LS[way][j][L]:WAYS[way].data[j]?WAYS[way].data[j][idx(L)]/10000:0;
const centreAt=(way,L)=>live(L)?LC[way][L]:WAYS[way].c[idx(L)];
function fit(cv,hCss){
  const dpr=window.devicePixelRatio||1,w=cv.clientWidth;cv.style.height=hCss+"px";
  if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(hCss*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(hCss*dpr);}
  const g=cv.getContext("2d");g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,hCss);return {g,w,h:hCss};
}
const narrow=()=>window.innerWidth<620;
function frame(g,w,hh,M,ymax,ystep,ylab){
  const X=t=>M.l+t*(w-M.l-M.r),Y=v=>M.t+(1-v/ymax)*(hh-M.t-M.b);
  g.font="400 11px "+C.mono;g.textBaseline="middle";
  for(let v=0;v<=ymax;v+=ystep){g.strokeStyle=C.line;g.lineWidth=1;g.beginPath();g.moveTo(M.l,Y(v)+.5);g.lineTo(w-M.r,Y(v)+.5);g.stroke();g.fillStyle=C.muted;g.textAlign="right";g.fillText(v,M.l-6,Y(v));}
  if(S.oct){g.strokeStyle=C.line;for(let k=6;k<27;k++){const L=Math.sqrt(4*Math.pow(2,k)/3);if(L>L0&&L<L1){const x=Math.round(X(tOf(L)))+.5;g.beginPath();g.moveTo(x,M.t);g.lineTo(x,hh-M.b);g.stroke();}}}
  g.textAlign="center";g.textBaseline="top";g.fillStyle=C.muted;
  [16,64,256,1024,4096].forEach(L=>g.fillText(fmt(L),X(tOf(L)),hh-M.b+6));
  g.textAlign="left";g.fillText(ylab,M.l,2);
  return {X,Y};
}
function drawChart(){
  const cv=$("chart"),{g,w,h:hh}=fit(cv,narrow()?280:370),W=WAYS[S.way],M={l:34,r:narrow()?16:124,t:18,b:26};
  const {X,Y}=frame(g,w,hh,M,42,10,"share, out of 63");
  const xc=X(tOf(S.L));
  for(let j=0;j<W.n;j++){
    const d=W.data[j];
    for(const pass of [0,1]){
      g.strokeStyle=C.w[j];g.lineWidth=2;g.globalAlpha=pass?1:.28;g.lineJoin="round";g.beginPath();
      for(let i=0;i<D.L.length;i++){const L=D.L[i];if(pass&&L>S.L)break;const x=X(tOf(L)),y=Y(d[i]*.0063);i?g.lineTo(x,y):g.moveTo(x,y);}
      g.stroke();
    }
    g.globalAlpha=1;
    if(S.smear&&eng){g.setLineDash([4,4]);g.strokeStyle=C.fg;g.lineWidth=1.5;g.beginPath();let first=true;
      for(let L=L0;L<=Math.min(eng.done,LIVE);L++){const x=X(tOf(L)),y=Y(SM[S.way][j][L]*63);first?g.moveTo(x,y):g.lineTo(x,y);first=false;}
      g.stroke();g.setLineDash([]);}
    const yv=Y(shareAt(S.way,j,S.L)*63);
    g.fillStyle=C.panel;g.beginPath();g.arc(xc,yv,6,0,7);g.fill();g.fillStyle=C.w[j];g.beginPath();g.arc(xc,yv,4,0,7);g.fill();
    if(!narrow()){g.fillStyle=C.fg;g.font="400 11px "+C.mono;g.textAlign="left";g.textBaseline="middle";g.fillText(W.short[j],w-M.r+10,Y(d[d.length-1]*.0063));}
  }
  g.strokeStyle=C.fg;g.globalAlpha=.55;g.lineWidth=1;g.beginPath();g.moveTo(Math.round(xc)+.5,M.t);g.lineTo(Math.round(xc)+.5,hh-M.b);g.stroke();g.globalAlpha=1;
  const Le=Math.sqrt(4*centreAt(S.way,S.L)/3);                 // the short length this one echoes
  if(Le>L0){const xe=X(tOf(Le)),yb=hh-M.b;g.fillStyle=C.fg;g.beginPath();g.moveTo(xe,yb-1);g.lineTo(xe-5,yb+8);g.lineTo(xe+5,yb+8);g.closePath();g.fill();}
  return Le;
}
function drawCentre(){
  const cv=$("cchart"),{g,w,h:hh}=fit(cv,narrow()?150:180),M={l:34,r:narrow()?16:124,t:18,b:26};
  const {X,Y}=frame(g,w,hh,M,650,200,"centre of the second reading");
  [["f",S.way==="f"],["r",S.way==="r"]].sort((a,b)=>a[1]-b[1]).forEach(([k,on])=>{
    const c=WAYS[k].c;g.strokeStyle=on?C.fg:C.edge;g.lineWidth=on?2:1.5;g.beginPath();
    for(let i=0;i<D.L.length;i++){const x=X(tOf(D.L[i])),y=Y(c[i]);i?g.lineTo(x,y):g.moveTo(x,y);}
    g.stroke();
    if(!narrow()){g.fillStyle=on?C.fg:C.muted;g.font="400 11px "+C.mono;g.textAlign="left";g.textBaseline="middle";g.fillText(WAYS[k].chip,w-M.r+10,Y(c[c.length-1])+(k==="f"?-8:8));}
  });
  const xc=X(tOf(S.L));g.strokeStyle=C.fg;g.globalAlpha=.55;g.lineWidth=1;g.beginPath();g.moveTo(Math.round(xc)+.5,M.t);g.lineTo(Math.round(xc)+.5,hh-M.b);g.stroke();g.globalAlpha=1;
  g.fillStyle=C.fg;g.beginPath();g.arc(xc,Y(centreAt(S.way,S.L)),4,0,7);g.fill();
}
function drawBell(){
  const cv=$("bell"),{g,w,h:hh}=fit(cv,narrow()?190:230),say=$("bellsay");
  if(S.L>LIVE){say.textContent="Past 1,024 bits the bell is too wide to work out live. The curves above use stored results.";return;}
  if(!live(S.L)){say.textContent="Working out the bell: up to "+fmt(eng?eng.done:0)+" of 1,024 bits so far.";return;}
  let Q=(S.way==="f"?QF:QR)[S.L];const E=S.way==="f"?EF:ER,W=WAYS[S.way];if(S.smear)Q=smear(Q);
  let c=0,v2=0;for(let i=0;i<RM;i++){c+=Q[i]*i;v2+=Q[i]*i*i;}const sd=Math.sqrt(Math.max(1,v2-c*c));
  const half=Math.max(40,Math.round(3.3*sd)),a=Math.max(0,Math.round(c)-half),b=Math.min(RM-1,Math.round(c)+half),n=b-a+1;
  const M={l:8,r:8,t:10,b:34},bw=(w-M.l-M.r)/n,base=hh-M.b;let top=0;for(let i=a;i<=b;i++)if(Q[i]>top)top=Q[i];
  for(let i=a;i<=b;i++){
    const x=M.l+(i-a)*bw,col=C.w[E[i]]||C.edge,hb=Q[i]/top*(base-M.t);
    g.fillStyle=col;g.fillRect(x,base-hb,Math.max(1,bw-(bw>3?1:0)),hb);
    g.globalAlpha=.9;g.fillRect(x,base+5,Math.max(1,bw-(bw>3?1:0)),9);g.globalAlpha=1;
  }
  g.strokeStyle=C.edge;g.lineWidth=1;g.beginPath();g.moveTo(M.l,base+.5);g.lineTo(w-M.r,base+.5);g.stroke();
  g.fillStyle=C.muted;g.font="400 11px "+C.mono;g.textAlign="center";g.textBaseline="top";
  const stepT=n>260?50:n>120?20:10;for(let v=Math.ceil(a/stepT)*stepT;v<=b;v+=stepT)g.fillText(v,M.l+(v-a+.5)*bw,base+18);
  const parts=[];for(let j=0;j<W.n;j++)parts.push(W.names[j]+": "+share((S.smear?SM:LS)[S.way][j][S.L]));
  say.textContent="At "+fmt(S.L)+" bits, read "+W.chip+", the second reading is centred on "+c.toFixed(0)+" and spreads about "+sd.toFixed(0)+" either side."+(S.smear?" With the remainder on 3 smeared out. ":" In the bell. ")+parts.join(". ")+".";
}
function legend(){
  const host=$("leg"),W=WAYS[S.way];host.textContent="";
  for(let j=0;j<W.n;j++){const s=h("span",null,null,host),i=h("i","ksq",null,s);i.style.background="var(--w"+(j+1)+")";s.appendChild(document.createTextNode(W.names[j]));}
  if(S.smear){const s=h("span",null,null,host),i=h("i","ksq",null,s);i.style.cssText="background:none;border-top:2px dashed var(--fg);border-radius:0;height:0;align-self:center";s.appendChild(document.createTextNode("the same with the remainder on 3 smeared out (to 1,024 bits)"));}
}
function drawAll(){
  C=css();
  const Le=drawChart();drawCentre();drawBell();
  const W=WAYS[S.way],parts=[];for(let j=0;j<W.n;j++)parts.push(W.names[j]+": "+share(shareAt(S.way,j,S.L)));
  $("lv").textContent=fmt(S.L);
  $("say").textContent="At "+fmt(S.L)+" bits, read "+W.chip+". "+parts.join(". ")+". The second reading sits near "+centreAt(S.way,S.L).toFixed(0)+
    (Le>=8?", the average first reading of numbers about "+Le.toFixed(Le<100?1:0)+" bits long. That is the length this one echoes (the small triangle).":".");
}
function setT(t){S.t=Math.max(0,Math.min(1,t));S.L=LOf(S.t);$("pos").value=Math.round(S.t*1000);drawAll();}
let lastTs=0;
function tick(ts){
  if(!S.playing)return;
  const dt=lastTs?Math.min(80,ts-lastTs):16;lastTs=ts;
  let t=S.t+dt/26000;                                  // one sweep takes about 26 seconds
  if(S.L<=LIVE&&eng&&eng.done<Math.min(LIVE,LOf(t)))t=S.t;      // wait for the bell to be worked out
  if(t>=1){setT(1);stopPlay();return;}
  setT(t);requestAnimationFrame(tick);
}
function stopPlay(){S.playing=false;lastTs=0;$("play").textContent="▶ Play";$("say").setAttribute("aria-live","polite");$("bellsay").setAttribute("aria-live","polite");}
$("play").addEventListener("click",()=>{
  if(S.playing){stopPlay();return;}
  if(S.t>=.999)setT(0);
  S.playing=true;$("play").textContent="❙❙ Pause";$("say").setAttribute("aria-live","off");$("bellsay").setAttribute("aria-live","off");requestAnimationFrame(tick);
});
$("pos").addEventListener("input",e=>{if(S.playing)stopPlay();setT(+e.target.value/1000);});
function drag(cv){
  let down=false;
  const at=e=>{const r=cv.getBoundingClientRect(),l=34,rr=narrow()?16:124;if(S.playing)stopPlay();setT((e.clientX-r.left-l)/(r.width-l-rr));};
  cv.addEventListener("pointerdown",e=>{down=true;cv.setPointerCapture(e.pointerId);at(e);});
  cv.addEventListener("pointermove",e=>{if(down)at(e);});
  ["pointerup","pointercancel"].forEach(n=>cv.addEventListener(n,()=>{down=false;}));
}
drag($("chart"));drag($("cchart"));
chips("way",[["f","forwards"],["r","backwards"]],k=>S.way===k,k=>{S.way=k;legend();drawAll();});
chips("opts",[["oct","power of 2 lines"],["smear","remainder smeared"]],k=>S[k],k=>{S[k]=!S[k];legend();drawAll();});
window.addEventListener("resize",drawAll);
matchMedia("(prefers-color-scheme: light)").addEventListener("change",()=>{C=css();drawAll();});
legend();setT(tOf(118));
setTimeout(runEngine,30);
})();
