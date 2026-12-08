// Numbers on the Pyramid: every perfect 3 x 5 digit copy at its real ring and square, and the walls.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function css(k){return getComputedStyle(document.documentElement).getPropertyValue(k).trim();}
function col(){return {lg:css("--lg"),lo:css("--lo"),panel:css("--panel"),line:css("--line"),fg:css("--fg"),muted:css("--muted"),edge:css("--edge")};}
function setup(cv,W,H){const r=Math.min(window.devicePixelRatio||1,2);cv.width=W*r;cv.height=H*r;const g=cv.getContext("2d");g.setTransform(r,0,0,r,0,0);return g;}
const deg=x=>x.toFixed(2)+"°";
const ORD="1234567890".split("");
const angOf=f=>Math.atan(1/f)*180/Math.PI;
const LINES=[[1,"side"],[3/4,"3/4"],[2/3,"2/3"],[3/5,"3/5"],[1/2,"1/2"]].map(([f,l])=>[f,l,angOf(f)]);
const wallAng=w=>{if(!w)return null;const [a,b]=w.split("/").map(Number);return angOf(a/b);};

/* ---- unpack the copies to ring DG.pyr: centre ring = top + 2, centre square = left + 1 ---- */
const C={};
for(const d of ORD)for(const k of ["g","o"]){const r0=DG.digits[d][k],t=[],c=[];let r=0;
  for(let i=0;i<r0.pn;i++){r+=r0.dt[i];t.push(r+2);c.push(r-r0.back[i]+1);}
  (C[d]||(C[d]={}))[k]={t,c};}
const N=d=>DG.digits[d].g.n+DG.digits[d].o.n;

/* ---- the pyramid ---- */
const PY={v:1000,play:0,dig:"all",ink:"both"};
const depthOf=v=>{if(v>=1000)return DG.pyr;const d=1000*Math.pow(DG.pyr/1000,v/1000),m=Math.pow(10,Math.floor(Math.log10(d))-1);return Math.round(d/m)*m;};
function pyr(){const K=col(),cv=$("pyr"),W=900,H=560,g=setup(cv,W,H);g.fillStyle=K.panel;g.fillRect(0,0,W,H);
  const U=depthOf(PY.v),top=26,cx=W/2,sc=Math.min(H-110,W/2-50)/U,X=(k,s)=>cx+s*k*sc,Y=n=>top+n*sc,bY=top+U*sc;
  const digs=PY.dig==="all"?ORD:[PY.dig],inks=PY.ink==="both"?["g","o"]:[PY.ink];
  const shown={g:0,o:0},dot=PY.dig==="all"?1.1:1.8;
  for(const k of inks){g.fillStyle=k==="g"?K.lg:K.lo;g.globalAlpha=PY.dig==="all"&&k==="g"?.7:1;
    for(const d of digs){const q=C[d][k];
      for(let i=0;i<q.t.length;i++){const n=q.t[i];if(n>U)break;shown[k]++;const kk=q.c[i],y=Y(n);
        g.fillRect(X(kk,1)-dot/2,y-dot/2,dot,dot);g.fillRect(X(kk,-1)-dot/2,y-dot/2,dot,dot);}}}
  g.globalAlpha=1;g.font="12px IBM Plex Mono, monospace";
  const off={"1/2":16,"3/5":32,"2/3":48,"3/4":64,"side":16};
  for(const s of [1,-1])for(const [f,lab,a] of LINES){const key=f!==1;
    g.beginPath();g.moveTo(cx,top);g.lineTo(X(f*U,s),bY);g.strokeStyle=key?K.fg:K.muted;g.lineWidth=1;g.globalAlpha=key?.8:.6;g.stroke();g.globalAlpha=1;
    const lx=X(f*U,s),ly=bY+off[lab];g.strokeStyle=K.line;g.beginPath();g.moveTo(lx,bY+2);g.lineTo(lx,ly-10);g.stroke();
    g.fillStyle=key?K.fg:K.muted;g.textAlign="center";g.fillText(`${lab} ${a.toFixed(1)}°`,lx,ly);}
  g.fillStyle=K.muted;g.textAlign="center";g.fillText("ring 0",cx,top-8);
  const tot=shown.g+shown.o,all=digs.reduce((s,d)=>s+inks.reduce((q,k)=>q+DG.digits[d][k].pn,0),0);
  g.textAlign="left";g.fillStyle=K.fg;g.font="500 44px Bodoni Moda, Georgia, serif";g.fillText(fmt(tot),18,58);
  const w=g.measureText(fmt(tot)).width;g.font="500 14px Instrument Sans, sans-serif";
  g.fillText(PY.dig==="all"?"perfect digits so far":`perfect ${PY.dig}s so far`,26+w,42);
  g.fillStyle=K.muted;g.font="12px IBM Plex Mono, monospace";g.fillText(`of ${fmt(all)} to ring ${fmt(DG.pyr)}`,26+w,59);
  if(PY.ink==="both"){g.fillStyle=K.lg;g.fillText(`${fmt(shown.g)} green on orange`,18,82);g.fillStyle=K.lo;g.fillText(`${fmt(shown.o)} orange on green`,18,99);}
  $("pdepthv").textContent=fmt(U);
  let say=`Shown to ring ${fmt(U)}: ${fmt(shown.g)} green on orange and ${fmt(shown.o)} orange on green.`;
  if(PY.dig!=="all"){const D=DG.digits[PY.dig];say+=` To ring ${fmt(DG.upto)} there are ${fmt(D.g.n)} green ${PY.dig}s (wall ${D.g.wall}) and ${fmt(D.o.n)} orange ones (wall ${D.o.wall}).`;}
  $("pyrsay").textContent=say;}
function chips(){const box=$("dchips");box.textContent="";
  for(const d of ["all",...ORD]){const b=h("button",null,d==="all"?"All":d,box);b.type="button";b.setAttribute("aria-pressed",String(d===PY.dig));
    b.setAttribute("aria-label",d==="all"?"all digits":`digit ${d}, ${fmt(N(d))} copies to ring ${fmt(DG.upto)}`);
    b.addEventListener("click",()=>{PY.dig=d;syncChips();pyr();strip();});}}
function syncChips(){Array.from($("dchips").children).forEach(b=>b.setAttribute("aria-pressed",String((b.textContent==="All"?"all":b.textContent)===PY.dig)));}
document.querySelectorAll("#inks button").forEach(b=>b.addEventListener("click",()=>{PY.ink=b.dataset.k;
  document.querySelectorAll("#inks button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));pyr();}));
const pd=$("pdepth"),pb=$("preveal");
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

/* ---- where each digit falls: angle histograms to ring DG.upto ---- */
const ST={L:44,R:900-160,top:40,rh:30};
function strip(){const K=col(),cv=$("strip"),W=900,H=ST.top+ORD.length*ST.rh+34,g=setup(cv,W,H);g.fillStyle=K.panel;g.fillRect(0,0,W,H);
  const X=a=>ST.L+(a-DG.a0)/(DG.a1-DG.a0)*(ST.R-ST.L),bot=ST.top+ORD.length*ST.rh;
  g.font="12px IBM Plex Mono, monospace";
  for(const [f,lab,a] of LINES){const x=X(a);g.strokeStyle=K.line;g.lineWidth=1;
    g.beginPath();g.moveTo(x,ST.top-6);g.lineTo(x,bot);g.stroke();g.fillStyle=K.muted;g.textAlign="center";g.fillText(lab,x,ST.top-14);g.fillText(a.toFixed(2)+"°",x,bot+16);}
  g.textAlign="right";g.fillStyle=K.lg;g.fillText("green",ST.R+80,ST.top-14);g.fillStyle=K.lo;g.fillText("orange",ST.R+152,ST.top-14);
  const bw=(ST.R-ST.L)/((DG.a1-DG.a0)/DG.bw);
  ORD.forEach((d,r)=>{const y=ST.top+r*ST.rh,sel=PY.dig===d,D=DG.digits[d];
    if(sel){g.fillStyle=K.line;g.fillRect(4,y,W-8,ST.rh);}
    g.fillStyle=K.fg;g.font="600 15px Instrument Sans, sans-serif";g.textAlign="center";g.fillText(d,ST.L/2,y+ST.rh/2+5);
    [["g",y+2],["o",y+ST.rh/2+1]].forEach(([k,yy])=>{const hs=D[k].hist,mx=Math.max(...hs),hh=ST.rh/2-3;g.fillStyle=k==="g"?K.lg:K.lo;
      hs.forEach((v,i)=>{if(!v)return;g.globalAlpha=Math.max(.12,Math.sqrt(v/mx));g.fillRect(ST.L+i*bw,yy,Math.max(bw,1),hh);});
      g.globalAlpha=1;const wa=wallAng(D[k].wall);if(wa){const x=X(wa);g.fillStyle=K.fg;g.fillRect(x-1,yy-1,2.4,hh+2);}});
    g.font="12px IBM Plex Mono, monospace";g.textAlign="right";
    g.fillStyle=K.lg;g.fillText(fmt(D.g.n),ST.R+80,y+12);g.fillStyle=K.lo;g.fillText(fmt(D.o.n),ST.R+152,y+ST.rh-5);});}
function stripPick(ev,click){const cv=$("strip"),r=cv.getBoundingClientRect(),y=(ev.clientY-r.top)*(cv.height/(Math.min(window.devicePixelRatio||1,2))/r.height);
  const i=Math.floor((y-ST.top)/ST.rh);if(i<0||i>=ORD.length)return;const d=ORD[i],D=DG.digits[d];
  $("stripsay").textContent=`${d}: ${fmt(D.g.n)} green on orange, ${deg(D.g.amin)} to ${deg(D.g.amax)}, proved wall ${D.g.wall} (${deg(wallAng(D.g.wall))}); ${fmt(D.o.n)} orange on green, ${deg(D.o.amin)} to ${deg(D.o.amax)}, proved wall ${D.o.wall} (${deg(wallAng(D.o.wall))}).`;
  if(click&&PY.dig!==d){PY.dig=d;syncChips();pyr();strip();}}
$("strip").addEventListener("pointermove",e=>stripPick(e,false));$("strip").addEventListener("click",e=>stripPick(e,true));

/* ---- the wall table ---- */
function table(){const tb=$("wtbl");
  for(const d of ORD){const D=DG.digits[d],tr=h("tr",null,null,tb);h("th",null,d,tr);
    h("td",null,fmt(D.g.n),tr);h("td",null,D.g.wall,tr);h("td",null,`${fmt(D.g.first[0]+2)}, ${fmt(D.g.first[1]+1)}`,tr);
    h("td",null,fmt(D.o.n),tr);h("td",null,D.o.wall,tr);}}

/* ---- one small rule per wall: the 3/2 row check ---- */
const ok1q1=s=>s[0]==="1"&&s[2]==="1";
function why(){const K=col(),cv=$("why"),narrow=cv.parentNode.clientWidth<600,W=narrow?380:900,per=narrow?2:5,cs=17,gw=5*cs,gh=7*cs,cw=W/per,rowH=gh+78,H=Math.ceil(10/per)*rowH+10,g=setup(cv,W,H);
  g.fillStyle=K.panel;g.fillRect(0,0,W,H);
  ORD.forEach((d,i)=>{const D=DG.digits[d],rows=D.rows,x0=(i%per)*cw+(cw-gw)/2+10,y0=Math.floor(i/per)*rowH+30;
    const A=ok1q1(rows[0])&&ok1q1(rows[3]),B=ok1q1(rows[1])&&ok1q1(rows[4]);
    for(let r=0;r<7;r++)for(let c=0;c<5;c++){const ink=r>=1&&r<=5&&c>=1&&c<=3&&rows[r-1][c-1]==="1";
      g.fillStyle=ink?K.lg:K.lo;g.fillRect(x0+c*cs,y0+r*cs,cs-2,cs-2);}
    g.font="12px IBM Plex Mono, monospace";g.textAlign="right";
    const mark=(rr,good,lab)=>{g.fillStyle=good?K.fg:K.muted;g.fillText(lab+(good?" ✓":" ✗"),x0-6,y0+rr*cs+12);};
    mark(1,A,"a");mark(4,A,"a");mark(2,B,"b");mark(5,B,"b");
    g.textAlign="center";g.fillStyle=K.fg;g.font="600 15px Instrument Sans, sans-serif";g.fillText(d,x0+gw/2,y0-10);
    g.font="12px IBM Plex Mono, monospace";const w=D.g.wall,rule={"1/2":"half rule","3/5":"5/3 rule","2/3":"3/2 rule","3/4":"4/3 rule"}[w];
    const say=(A||B)?"passes 2/3":(w==="3/4"?"stops at 3/4":"stops at 2/3");g.fillStyle=(A||B)?K.lg:K.fg;g.fillText(say,x0+gw/2,y0+gh+16);
    g.fillStyle=K.muted;g.fillText(`wall ${w}, ${rule}`,x0+gw/2,y0+gh+32);});}

/* ---- which way round ---- */
function ratio(){const K=col(),cv=$("ratio"),W=900,rh=24,top=40,H=top+ORD.length*rh+36,g=setup(cv,W,H);g.fillStyle=K.panel;g.fillRect(0,0,W,H);
  const v=d=>Math.log10(DG.digits[d].g.n/DG.digits[d].o.n),L=40,R=W-220,hi=2.4,X=x=>L+x/hi*(R-L);
  const rows=ORD.slice().sort((a,b)=>v(b)-v(a));
  g.font="12px IBM Plex Mono, monospace";g.strokeStyle=K.line;g.lineWidth=1;
  for(const [p,t] of [[0,"even"],[1,"10×"],[2,"100×"]]){const x=X(p);g.beginPath();g.moveTo(x,top-8);g.lineTo(x,top+ORD.length*rh);g.stroke();g.fillStyle=K.muted;g.textAlign="center";g.fillText(t,x,top+ORD.length*rh+16);}
  g.textAlign="left";g.fillStyle=K.lg;g.fillText("more green on orange →",X(0)+8,top-16);
  rows.forEach((d,i)=>{const y=top+i*rh,D=DG.digits[d],x=X(v(d));
    g.fillStyle=K.lg;g.fillRect(X(0),y+4,x-X(0),rh-8);
    g.fillStyle=K.fg;g.font="600 14px Instrument Sans, sans-serif";g.textAlign="center";g.fillText(d,L-20,y+16);
    g.font="12px IBM Plex Mono, monospace";g.textAlign="left";g.fillStyle=K.muted;
    g.fillText(`${fmt(D.g.n)} · ${fmt(D.o.n)}  ${(D.g.n/D.o.n).toFixed(1)}×`,R+12,y+16);});
  g.fillStyle=K.muted;g.textAlign="left";g.fillText("green · orange",R+12,top-16);}

function facts(){const D=DG.digits;
  $("h-tot").textContent=fmt(DG.ng+DG.no);
  const near=ORD.reduce((s,d)=>s+D[d].g.near+D[d].o.near,0);
  $("f-walls").textContent=`Every digit, each way round, has a line it can never pass, found by trying every way the multiples of 2 to ${DG.amax_pairs} can fall across the digit and its border. All twenty walls are reached: ${fmt(near)} copies sit within 0.01 of their wall, the green 0 right up to 3/5 (${fmt(D["0"].g.near)} of them) and the green 7 up to 3/4 (${fmt(D["7"].g.near)}). Green letters all stop at 2/3 or before; the green 6, 8 and 9 run on to 1/2, and the green 0 to 3/5.`;
  const s63=(a,b)=>`${(a/b*63).toFixed(1)} of 63`;
  $("f-ratio").textContent=`${fmt(DG.ng)} green digits against ${fmt(DG.no)} orange, ${s63(DG.ng,DG.ng+DG.no)} green. The 8 is the most common digit and the most lopsided (${Math.round(D["8"].g.n/D["8"].o.n)} green for every orange). The 7 comes closest to even, ${(D["7"].g.n/D["7"].o.n).toFixed(1)} to 1: with no bottom bar and a one-square stem it is the digit that suits orange best.`;
  $("foot").textContent=`Every copy here comes from a graphics-card search of every ring from 1 to ${fmt(DG.upto)}, every square from 1 to the corner, both colour ways; a perfect copy has all 15 digit squares and all 20 border squares right. The pyramid shows the ${fmt(ORD.reduce((s,d)=>s+D[d].g.pn+D[d].o.pn,0))} copies to ring ${fmt(DG.pyr)}; the strips, counts and walls use all of them to ${fmt(DG.upto)}. The walls are proved by an exhaustive check of how multiples can line up (the same method as the letter walls), and the four rules are written out above. Data: tools/digits.py. None of this has been reviewed by a mathematician.`;}

function all(){pyr();strip();why();ratio();}
let rz;window.addEventListener("resize",()=>{clearTimeout(rz);rz=setTimeout(why,150);});
chips();table();facts();all();pd.value=PY.v;
matchMedia("(prefers-color-scheme: light)").addEventListener("change",all);
})();
