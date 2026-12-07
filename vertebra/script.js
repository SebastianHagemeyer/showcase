// The Pinwheel and the Vertebra: two shapes either side of the 2/3 line.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function divs(n){const s=[],b=[];for(let i=1;i*i<=n;i++)if(n%i===0){s.push(i);if(i*i!==n)b.push(n/i);}return s.concat(b.reverse());}
function green(n,k){if(k>=n-1)return 0;const A=divs(n),C=divs(k);for(let i=1;i<A.length-1;i++){const a=A[i];for(const c of C){if(c>=a)break;if(c*n>a*k)return 1;}}return 0;}
function isPrime(n){if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true;}
function css(k){return getComputedStyle(document.documentElement).getPropertyValue(k).trim();}
function col(){return {lg:css("--lg"),lo:css("--lo"),gold:css("--gold"),prime:css("--prime"),panel:css("--panel"),line:css("--line"),fg:css("--fg"),muted:css("--muted"),edge:css("--edge")};}
function setup(cv,W,H){const r=Math.min(window.devicePixelRatio||1,2);cv.width=W*r;cv.height=H*r;const g=cv.getContext("2d");g.setTransform(r,0,0,r,0,0);return g;}
const deg=x=>x.toFixed(2)+"°";

/* ---- the first vertebra, row by row ---- */
function anat(){const C=col(),cv=$("anat"),W=900,H=370,g=setup(cv,W,H);g.fillStyle=C.panel;g.fillRect(0,0,W,H);
  const top=263,left=139,s=42,x0=24,y0=46;
  const lab=[["prime ring p = 263","orange all the way across"],["p + 1 = 264, divisible by 12","solid bar"],["p + 2 = 265, divisible by 5","the hips: pairs 5 & 3, 5 & 4"],
    ["p + 3 = 266, divisible by 7","the middle: pairs 7 & 4, 7 & 5"],["p + 4 = 267, divisible by 3","every even square (pair 3 & 2)"],["p + 5 = 268, divisible by 4","every multiple of 3 (pair 4 & 3)"],["prime ring p + 6 = 269","orange all the way across"]];
  for(let i=0;i<7;i++){for(let j=0;j<11;j++){const v=green(top+i,left+j);g.fillStyle=v?C.lg:C.lo;g.fillRect(x0+j*s,y0+i*s,s-3,s-3);}
    const pr=i===0||i===6;g.fillStyle=pr?C.prime:C.fg;g.font="500 15px Instrument Sans, sans-serif";g.textAlign="left";g.fillText(lab[i][0],x0+11*s+16,y0+i*s+17);
    g.fillStyle=C.muted;g.font="12px IBM Plex Mono, monospace";g.fillText(lab[i][1],x0+11*s+16,y0+i*s+34);}
  g.strokeStyle=C.prime;g.lineWidth=2.5;
  for(const i of [0,6])g.strokeRect(x0-2,y0+i*s-2,11*s+1,s+1);
  for(const j of [0,10])g.strokeRect(x0+j*s-2,y0-2,s+1,7*s+1);
  g.fillStyle=C.prime;g.font="12px IBM Plex Mono, monospace";g.fillText(`prime square ${left}`,x0,y0-12);g.textAlign="right";g.fillText(`prime square ${left+10}`,x0+11*s-3,y0-12);
  g.textAlign="left";g.fillStyle=C.muted;g.fillText(`checked live: 263, 269, 139 and 149 are ${[263,269,139,149].every(isPrime)?"all prime":"not all prime"}`,x0,y0+7*s+22);}

/* ---- the pyramid: both shapes, revealed from the top down ---- */
const PY={v:660,play:0};
const depthOf=v=>{const d=1000*Math.pow(VB.pupto/1000,v/1000);if(v>=1000)return VB.pupto;const m=Math.pow(10,Math.floor(Math.log10(d))-1);return Math.round(d/m)*m;};
function pyr(){const C=col(),cv=$("pyr"),W=900,H=520,g=setup(cv,W,H);g.fillStyle=C.panel;g.fillRect(0,0,W,H);
  const U=depthOf(PY.v),top=24,cx=W/2,sc=Math.min(H-80,W/2-50)/U,X=(k,s)=>cx+s*k*sc,Y=n=>top+n*sc,bY=top+U*sc;
  for(const s of [1,-1]){
    for(const [f,lab] of [[1/2,"1/2  63.43°"],[2/3,"2/3  56.31°"],[3/4,""],[4/5,""],[1,"side  45.00°"]]){
      g.beginPath();g.moveTo(cx,top);g.lineTo(X(f*U,s),bY);g.strokeStyle=f===2/3?C.fg:C.line;g.lineWidth=f===2/3?2:1;g.stroke();
      if(lab){g.fillStyle=f===2/3?C.fg:C.muted;g.font=(f===2/3?"500 ":"")+"12px IBM Plex Mono, monospace";g.textAlign="center";g.fillText(lab,X(f*U,s),bY+(f===1/2?36:18));}}
    g.globalAlpha=0.8;g.fillStyle=C.lo;if(PY.show.o)for(const [t,x] of VB.oneoff)if(t+3<=U)g.fillRect(X(x+5,s)-1.5,Y(t+3)-1.5,3,3);g.globalAlpha=1;
    if(PY.show.p)for(const [t,c] of VB.pin){if(t+2>U)continue;g.beginPath();g.arc(X(c+2,s),Y(t+2),3,0,7);g.fillStyle=C.prime;g.fill();}
    if(PY.show.e)for(const [t,x] of VB.exact){if(t+3>U)continue;g.beginPath();g.arc(X(x+5,s),Y(t+3),3.6,0,7);g.fillStyle=C.gold;g.fill();}}
  g.fillStyle=C.muted;g.textAlign="center";g.font="12px IBM Plex Mono, monospace";g.fillText("ring 0",cx,top-8);
  $("pdepthv").textContent=fmt(U);
  { // running count, top left: perfect vertebrae revealed so far
    const nE=VB.exact.filter(e=>e[0]+3<=U).length,nP=VB.pin.filter(e=>e[0]+2<=U).length;
    g.textAlign="left";g.fillStyle=C.gold;g.font="500 44px Bodoni Moda, Georgia, serif";g.fillText(String(nE),18,56);
    const w=g.measureText(String(nE)).width;g.font="500 14px Instrument Sans, sans-serif";g.fillStyle=C.fg;
    g.fillText(nE===1?"perfect vertebra":"perfect vertebrae",26+w,40);
    g.fillStyle=C.muted;g.font="12px IBM Plex Mono, monospace";g.fillText(`of ${VB.exact.length} to ring ${fmt(VB.pupto)}, ${VB.nexact} to ${fmt(VB.upto)}`,26+w,57);
    g.fillStyle=C.prime;g.fillText(`${nP} perfect ${nP===1?"pinwheel":"pinwheels"}`,18,80);}
  const nE=VB.exact.filter(e=>e[0]+3<=U).length,nO=VB.oneoff.filter(e=>e[0]+3<=U).length,nP=VB.pin.filter(e=>e[0]+2<=U).length;
  $("pyrsay").textContent=`Shown to ring ${fmt(U)}: ${nE} exact ${nE===1?"vertebra":"vertebrae"}, ${fmt(nO)} one square off, and ${nP} perfect ${nP===1?"pinwheel":"pinwheels"}. All ${VB.nexact} perfect vertebrae to ring ${fmt(VB.upto)} sit between ${deg(VB.vmin)} and ${deg(VB.vmax)}; all perfect pinwheels between ${deg(VB.pmin)} and ${deg(VB.pmax)}. Not one perfect copy of either is on the other side of the 2/3 line (${VB.oneoff_below} of the ${fmt(VB.noneoff)} vertebrae one square off are, down to ${deg(VB.oneoff_min)}).`;}

const pd=$("pdepth"),pb=$("preveal");
PY.show={e:1,o:1,p:1};
document.querySelectorAll(".ktog").forEach(b=>b.addEventListener("click",()=>{const k=b.dataset.layer;PY.show[k]=PY.show[k]?0:1;b.setAttribute("aria-pressed",String(!!PY.show[k]));pyr();}));
pd.addEventListener("input",()=>{PY.v=+pd.value;stopReveal();pyr();});
function stopReveal(){if(PY.play){cancelAnimationFrame(PY.play);PY.play=0;}pb.setAttribute("aria-pressed","false");pb.textContent="Reveal downwards";}
pb.addEventListener("click",()=>{
  if(PY.play){stopReveal();return;}
  if(PY.v>=1000)PY.v=0;
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){PY.v=1000;pd.value=1000;pyr();return;}
  pb.setAttribute("aria-pressed","true");pb.textContent="Pause";let last=performance.now();
  const step=t=>{PY.v=Math.min(1000,PY.v+(t-last)*0.09);last=t;pd.value=Math.round(PY.v);pyr();
    if(PY.v<1000)PY.play=requestAnimationFrame(step);else{PY.play=0;stopReveal();}};
  PY.play=requestAnimationFrame(step);});

/* ---- side by side, and the prime frames ---- */
function tables(){const T=$("cmptab");T.textContent="";
  const tot=VB.bands.length,pr=VB.bands.filter(b=>b.prime).length;
  const rows=[["Side of the 2/3 line","steeper: every perfect copy "+deg(VB.vmin)+" to "+deg(VB.vmax),"shallower: every perfect copy "+deg(VB.pmin)+" to "+deg(VB.pmax)],
    ["Why","its p + 4 row is painted by the 2/3 rule, which only works past that line","proved: past 2/3 an exact pinwheel has at most 18 of 24 border squares right"],
    ["Perfect copies found",fmt(VB.nexact)+" to ring "+fmt(VB.upto),fmt(VB.pin.length)+" to ring "+fmt(VB.pupto)],
    ["Frame","primes p and p + 6 in "+pr+" of "+tot+" bands, the rest with no factor below "+VB.minf_nonprime+"; prime squares at the sides in "+VB.sides_both+" of "+VB.nexact,"no prime frame needed"],
    ["Lattice","top ring leaves "+VB.top420.join(" or ")+" after dividing by 420; left edge "+VB.left60.join(" or ")+" after dividing by 60","a multiple of 7 crosses inside almost always"],
    ["Shape","9 by 5, left-right symmetric","5 by 5, two mirror-image hands"]];
  for(const r of rows){const tr=h("tr",null,null,T);h("th",null,r[0],tr);h("td",null,r[1],tr);h("td",null,r[2],tr);}
  const F=$("frametab");F.textContent="";
  for(const b of VB.bands){const tr=h("tr",null,null,F);const th=h("th",null,`${fmt(b.p)} and ${fmt(b.p6)}`,tr);if(!b.prime){h("br",null,null,th);h("small",null,`not both prime: smallest factor ${b.minf}`,th);}for(const r of b.rows)h("td","mono",r,tr);h("td","mono",String(b.squares.length),tr);}
  $("h-bands").textContent=`${pr} of ${tot}`;$("r3").textContent=`${VB.row3_seven} of ${VB.nexact} copies`;
  document.querySelectorAll(".upto").forEach(e=>e.textContent=fmt(VB.upto));document.querySelectorAll(".pupto").forEach(e=>e.textContent=fmt(VB.pupto));
  $("sev").textContent=`of the ${tot} bands to ring ${fmt(VB.upto)}, ${VB.seven1} have the 7 on p + 1 and ${VB.seven3} on p + 3, and none anywhere else.`;
  $("m60").textContent=`To ring ${fmt(VB.upto)}, all ${tot} bands leave ${VB.mod60.join(", ")} after dividing by 60.`;
  $("framenote").textContent=`Below ${fmt(VB.upto)} there are ${fmt(VB.pairs)} prime pairs p, p + 6 with p + 1 a multiple of 12, the start every vertebra found shares. ${pr} of them hold a perfect one, and ${tot-pr} more bands are framed by numbers with no small factor instead: the rings in between must have the right small factors, and the squares across must line up too. Several bands hold more than one copy, because once the rings are right, every square position with the right remainders qualifies.`;
  $("foot").textContent=`The vertebra was searched on the graphics card in every ring from 1 to ${fmt(VB.upto)}, from half-way along each ring to the corner, for the exact 11 by 7 window (shape and border) and every window up to two squares off; the search was checked against a square-by-square count on the first 3,000 rings. The pinwheels come from the search on The Pinwheel and the Walls, which is paused at ring ${fmt(VB.pupto)}. The 2/3 and 3/4 rules are from The Prime Projections; that no perfect vertebra appears below 2/3 is what every copy shows, with the reason above, not a proof. The 7 proof and the three allowed classes come from an exhaustive check with every sure rule up to 12. Data: tools/vertebra.py. None of this has been reviewed by a mathematician.`;}


/* ---- when they turn up ---- */
const TL={log:false,pick:null};
function tlPts(){let cum=0;return VB.bands.map((b,i,B)=>{cum+=b.squares.length;return {b,c:b.squares.length,cum,i,gap:i?b.p-B[i-1].p:null};});}
function timeline(){const C=col(),cv=$("tl"),W=900,H=440,g=setup(cv,W,H);g.fillStyle=C.panel;g.fillRect(0,0,W,H);
  const P=tlPts(),N=VB.nexact,U=VB.upto,L=58,R=W-24,cT=40,cB=240,sB=388,sH=104,cmax=Math.max(...P.map(p=>p.c));
  const lg0=2,lg1=Math.log10(U),X=TL.log?(n=>L+(Math.log10(Math.max(n,100))-lg0)/(lg1-lg0)*(R-L)):(n=>L+n/U*(R-L));
  const Yc=c=>cB-c/N*(cB-cT),stalk=c=>Math.sqrt(c/cmax)*sH;
  const mono="12px IBM Plex Mono, monospace";g.font=mono;
  const tag=(t,x,y,c)=>{const w=g.measureText(t).width,x0=g.textAlign==="center"?x-w/2:g.textAlign==="right"?x-w:x;g.fillStyle=C.panel;g.globalAlpha=.85;g.fillRect(x0-3,y-12,w+6,16);g.globalAlpha=1;g.fillStyle=c;g.fillText(t,x,y);};
  // the longest gap
  const big=P.reduce((m,p)=>p.gap&&(!m||p.gap>m.gap)?p:m,null);
  const gx0=X(big.b.p-big.gap),gx1=X(big.b.p);
  g.fillStyle=C.lo;g.globalAlpha=.14;g.fillRect(gx0,cT-14,gx1-gx0,sB-cT+14);g.globalAlpha=1;
  g.fillStyle=C.lo;g.textAlign=TL.log?"center":"left";g.fillText(`${fmt(big.gap)} rings, none`,TL.log?(gx0+gx1)/2:gx0+4,cT+14);
  // grid and axes
  g.strokeStyle=C.line;g.lineWidth=1;g.fillStyle=C.muted;g.textAlign="right";
  for(const c of [0,100,200,300]){const y=Yc(c);g.beginPath();g.moveTo(L,y);g.lineTo(R,y);g.stroke();g.fillText(String(c),L-8,y+4);}
  g.textAlign="left";g.fillText("copies so far",L,cT-12);
  g.beginPath();g.moveTo(L,sB+.5);g.lineTo(R,sB+.5);g.stroke();
  const ticks=TL.log?[[100,"100"],[1e3,"1,000"],[1e4,"10,000"],[1e5,"100,000"],[1e6,"1 million"],[1e7,"10 million"]]:[0,2,4,6,8,10].map(m=>[m*1e6,m?m+" million":"0"]);
  g.textAlign="center";for(const [n,t] of ticks){const x=X(n);g.beginPath();g.moveTo(x,sB);g.lineTo(x,sB+5);g.stroke();g.fillText(t,Math.min(R-30,Math.max(L+10,x)),sB+20);}
  g.textAlign="left";g.fillText("ring",L,sB+38);
  // the climbing count
  g.strokeStyle=C.fg;g.lineWidth=1.6;g.beginPath();g.moveTo(X(TL.log?100:0),Yc(0));
  for(const p of P){const x=X(p.b.p);g.lineTo(x,Yc(p.cum-p.c));g.lineTo(x,Yc(p.cum));}
  g.lineTo(R,Yc(N));g.stroke();
  // stalks: one per band, height by copies (square-root scale so single copies still show)
  for(const p of P){const x=X(p.b.p),h=stalk(p.c),sel=TL.pick===p.i;
    g.strokeStyle=C.gold;g.globalAlpha=sel?1:.75;g.lineWidth=sel?2.5:1.5;g.beginPath();g.moveTo(x,sB);g.lineTo(x,sB-h);g.stroke();g.globalAlpha=1;
    g.beginPath();g.arc(x,sB-h,sel?4.5:3,0,7);g.fillStyle=C.gold;g.fill();
    if(p.c>=40){g.fillStyle=C.muted;g.textAlign="center";g.fillText(String(p.c),x,sB-h-9);}}
  // the first three, and the 33rd copy
  if(TL.log){g.fillStyle=C.fg;g.textAlign="center";for(const p of P.slice(0,3))g.fillText(fmt(p.b.p),X(p.b.p),sB-stalk(p.c)-10);}
  else{g.textAlign="left";tag("first three",X(0)+2,sB-stalk(1)-10,C.fg);}
  const t33=P.find(p=>p.cum===33);
  if(t33){const x=X(t33.b.p),y=Yc(33);g.setLineDash([4,4]);g.strokeStyle=C.prime;g.lineWidth=1.2;g.beginPath();g.moveTo(L,y);g.lineTo(x,y);g.moveTo(x,y);g.lineTo(x,sB);g.stroke();g.setLineDash([]);
    g.beginPath();g.arc(x,y,5,0,7);g.fillStyle=C.prime;g.fill();
    g.fillStyle=C.prime;g.font="500 13px IBM Plex Mono, monospace";g.textAlign="left";
    const lab=`33 copies by ring ${fmt(t33.b.p)} (band ${t33.i+1})`;const tx=Math.min(x+10,R-g.measureText(lab).width);tag(lab,tx,y-14,C.prime);g.font=mono;}
  if(TL.pick!=null){const p=P[TL.pick],x=X(p.b.p);g.strokeStyle=C.fg;g.lineWidth=1;g.globalAlpha=.5;g.beginPath();g.moveTo(x,cT);g.lineTo(x,sB);g.stroke();g.globalAlpha=1;}
  TL.X=X;TL.P=P;}
function tlSay(){const P=TL.P||tlPts(),el=$("tlsay");
  if(TL.pick==null){el.textContent=`${VB.bands.length} ring bands and ${VB.nexact} perfect vertebrae to ring ${fmt(VB.upto)}. The first three stand alone, the shaded stretch is the longest gap, and the count passes 33 at ring 1,990,223.`;return;}
  const p=P[TL.pick],nx=P[TL.pick+1];
  el.textContent=`Band ${p.i+1}: rings ${fmt(p.b.p)} to ${fmt(p.b.p6)} hold ${p.c} ${p.c===1?"copy":"copies"}, ${p.cum} so far.`+(p.gap?` ${fmt(p.gap)} rings after the band before.`:" The first one.")+(nx?` The next band is ${fmt(nx.b.p-p.b.p)} rings on.`:" The last one found.");}
function tlPick(ev){const cv=$("tl"),r=cv.getBoundingClientRect(),x=(ev.clientX-r.left)*(900/r.width);if(!TL.P)return;
  let best=null,bd=1e9;for(const p of TL.P){const d=Math.abs(TL.X(p.b.p)-x);if(d<bd){bd=d;best=p.i;}}
  if(bd<14&&best!==TL.pick){TL.pick=best;timeline();tlSay();}}
$("tl").addEventListener("pointermove",tlPick);$("tl").addEventListener("pointerdown",tlPick);
document.querySelectorAll("#tlscale button").forEach(b=>b.addEventListener("click",()=>{TL.log=b.dataset.log==="1";
  document.querySelectorAll("#tlscale button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));timeline();}));

function all(){anat();pyr();timeline();tlSay();tables();$("tlall").textContent=`${VB.nexact} copies in ${VB.bands.length} bands by ring ${fmt(VB.upto)}`;}
all();
matchMedia("(prefers-color-scheme: light)").addEventListener("change",all);
})();
