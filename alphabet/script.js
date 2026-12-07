// The Alphabet on the Pyramid: every perfect letter copy at its real ring and square, and the M and W stamp.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function css(k){return getComputedStyle(document.documentElement).getPropertyValue(k).trim();}
function col(){return {lg:css("--lg"),lo:css("--lo"),panel:css("--panel"),line:css("--line"),fg:css("--fg"),muted:css("--muted"),edge:css("--edge")};}
function setup(cv,W,H){const r=Math.min(window.devicePixelRatio||1,2);cv.width=W*r;cv.height=H*r;const g=cv.getContext("2d");g.setTransform(r,0,0,r,0,0);return g;}
const deg=x=>x.toFixed(2)+"°";
const ABC=Object.keys(AB.letters).sort();
const LINES=[[1,"side",45],[4/5,"4/5",51.34],[3/4,"3/4",53.13],[2/3,"2/3",56.31],[1/2,"1/2",63.43]];

/* ---- unpack: rings were stored as steps, squares as ring minus square; a copy's centre is (ring + 2, square + 2) ---- */
const C={};   // C[letter][g|o] = {t:[], c:[], a:[]}
for(const ch of ABC)for(const k of ["g","o"]){const d=AB.letters[ch][k],t=[],c=[],a=[];let r=0;
  for(let i=0;i<d.n;i++){r+=d.dt[i];t.push(r);c.push(r-d.back[i]);a.push(Math.atan((r+2)/(r-d.back[i]+2))*180/Math.PI);}
  (C[ch]||(C[ch]={}))[k]={t,c,a};}
const N=ch=>AB.letters[ch].g.n+AB.letters[ch].o.n;

/* ---- the pyramid ---- */
const PY={v:700,play:0,letter:"all",ink:"both"};
const depthOf=v=>{if(v>=1000)return AB.upto;const d=1000*Math.pow(AB.upto/1000,v/1000),m=Math.pow(10,Math.floor(Math.log10(d))-1);return Math.round(d/m)*m;};
function pyr(){const K=col(),cv=$("pyr"),W=900,H=540,g=setup(cv,W,H);g.fillStyle=K.panel;g.fillRect(0,0,W,H);
  const U=depthOf(PY.v),top=26,cx=W/2,sc=Math.min(H-80,W/2-50)/U,X=(k,s)=>cx+s*k*sc,Y=n=>top+n*sc,bY=top+U*sc;
  g.font="12px IBM Plex Mono, monospace";
  for(const s of [1,-1])for(const [f,lab,a] of LINES){
    g.beginPath();g.moveTo(cx,top);g.lineTo(X(f*U,s),bY);const key=f===2/3||f===1/2;g.strokeStyle=key?K.fg:K.line;g.lineWidth=key?1.6:1;g.stroke();
    if(f!==4/5){g.fillStyle=key?K.fg:K.muted;g.textAlign="center";g.fillText(`${lab} ${a.toFixed(2)}°`,X(f*U,s),bY+(f===1/2?34:f===3/4?50:18));}}
  const letters=PY.letter==="all"?ABC:[PY.letter],inks=PY.ink==="both"?["o","g"]:[PY.ink];
  let shown={g:0,o:0};const dot=PY.letter==="all"?1.6:2.6;
  for(const k of inks){g.fillStyle=k==="g"?K.lg:K.lo;
    for(const ch of letters){const d=C[ch][k];
      for(let i=0;i<d.t.length;i++){const n=d.t[i]+2;if(n>U)break;shown[k]++;const kk=d.c[i]+2,y=Y(n);
        g.fillRect(X(kk,1)-dot/2,y-dot/2,dot,dot);g.fillRect(X(kk,-1)-dot/2,y-dot/2,dot,dot);}}}
  g.fillStyle=K.muted;g.textAlign="center";g.fillText("ring 0",cx,top-8);
  // running count, top left
  const tot=shown.g+shown.o,all=letters.reduce((s,ch)=>s+inks.reduce((q,k)=>q+AB.letters[ch][k].n,0),0);
  g.textAlign="left";g.fillStyle=K.fg;g.font="500 44px Bodoni Moda, Georgia, serif";g.fillText(fmt(tot),18,58);
  const w=g.measureText(fmt(tot)).width;g.font="500 14px Instrument Sans, sans-serif";
  g.fillText(`perfect ${PY.letter==="all"?"letters":PY.letter+(tot===1?"":"s")} so far`,26+w,42);
  g.fillStyle=K.muted;g.font="12px IBM Plex Mono, monospace";g.fillText(`of ${fmt(all)} to ring ${fmt(AB.upto)}`,26+w,59);
  if(PY.ink==="both"){g.fillStyle=K.lg;g.fillText(`${fmt(shown.g)} green on orange`,18,82);g.fillStyle=K.lo;g.fillText(`${fmt(shown.o)} orange on green`,18,99);}
  $("pdepthv").textContent=fmt(U);
  const one=PY.letter==="all"?"letter":PY.letter,pl=n=>n===1?one:one+"s";
  $("pyrsay").textContent=`Shown to ring ${fmt(U)}: ${fmt(shown.g)} green ${pl(shown.g)} on orange and ${fmt(shown.o)} orange ${pl(shown.o)} on green. To ring ${fmt(AB.upto)}, every green letter sits between ${deg(AB.gmin)} and ${deg(AB.gmax)}, every orange one between ${deg(AB.omin)} and ${deg(AB.omax)}.`;}
function chips(){const box=$("lchips");box.textContent="";
  for(const ch of ["all",...ABC]){const b=h("button",null,ch==="all"?"All":ch,box);b.type="button";b.setAttribute("aria-pressed",String(ch===PY.letter));
    b.setAttribute("aria-label",ch==="all"?"all letters":`letter ${ch}, ${fmt(N(ch))} copies`);
    b.addEventListener("click",()=>{PY.letter=ch;syncChips();pyr();strip();});}}
function syncChips(){Array.from($("lchips").children).forEach(b=>b.setAttribute("aria-pressed",String((b.textContent==="All"?"all":b.textContent)===PY.letter)));}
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

/* ---- where each letter falls ---- */
const ST={L:44,R:900-150,top:40,rh:21,a0:45,a1:63.6};
function strip(){const K=col(),cv=$("strip"),W=900,H=ST.top+ABC.length*ST.rh+34,g=setup(cv,W,H);g.fillStyle=K.panel;g.fillRect(0,0,W,H);
  const X=a=>ST.L+(a-ST.a0)/(ST.a1-ST.a0)*(ST.R-ST.L),bot=ST.top+ABC.length*ST.rh;
  g.font="12px IBM Plex Mono, monospace";
  for(const [f,lab,a] of LINES){const x=X(a),key=f===2/3||f===1/2;g.strokeStyle=key?K.fg:K.line;g.lineWidth=key?1.4:1;
    g.beginPath();g.moveTo(x,ST.top-6);g.lineTo(x,bot);g.stroke();g.fillStyle=key?K.fg:K.muted;g.textAlign="center";g.fillText(lab,x,ST.top-14);g.fillText(a.toFixed(2)+"°",x,bot+16);}
  g.textAlign="right";g.fillStyle=K.lg;g.fillText("green",ST.R+70,ST.top-14);g.fillStyle=K.lo;g.fillText("orange",ST.R+140,ST.top-14);
  ABC.forEach((ch,r)=>{const y=ST.top+r*ST.rh,sel=PY.letter===ch;
    if(sel){g.fillStyle=K.line;g.fillRect(4,y,W-8,ST.rh);}
    g.fillStyle=K.fg;g.font="600 14px Instrument Sans, sans-serif";g.textAlign="center";g.fillText(ch,ST.L/2,y+15);
    for(const k of ["g","o"]){const a=C[ch][k].a,n=a.length,big=n>60;g.strokeStyle=k==="g"?K.lg:K.lo;g.globalAlpha=big?Math.max(.12,Math.min(.6,30/n)):1;g.lineWidth=big?1:2;
      g.beginPath();for(const v of a){const x=X(v);g.moveTo(x,y+3);g.lineTo(x,y+ST.rh-3);}g.stroke();}
    g.globalAlpha=1;g.font="12px IBM Plex Mono, monospace";g.textAlign="right";
    g.fillStyle=K.lg;g.fillText(fmt(AB.letters[ch].g.n),ST.R+70,y+15);g.fillStyle=K.lo;g.fillText(fmt(AB.letters[ch].o.n),ST.R+140,y+15);});}
function stripPick(ev,click){const cv=$("strip"),r=cv.getBoundingClientRect(),y=(ev.clientY-r.top)*(cv.height/(Math.min(window.devicePixelRatio||1,2))/r.height);
  const i=Math.floor((y-ST.top)/ST.rh);if(i<0||i>=ABC.length)return;const ch=ABC[i],d=AB.letters[ch],ag=C[ch].g.a,ao=C[ch].o.a;
  const rng=a=>a.length?`${deg(Math.min(...a))} to ${deg(Math.max(...a))}`:"none found";
  $("stripsay").textContent=`${ch}: ${fmt(d.g.n)} green on orange (${rng(ag)}), ${fmt(d.o.n)} orange on green (${rng(ao)}).`+(d.g.wall?` Proved: a green ${ch} never passes the ${d.g.wall-1}/${d.g.wall} line.`:"");
  if(click&&PY.letter!==ch){PY.letter=ch;syncChips();pyr();strip();}}
$("strip").addEventListener("pointermove",e=>stripPick(e,false));$("strip").addEventListener("click",e=>stripPick(e,true));

/* ---- the M and W strangeness ---- */
function ratio(){const K=col(),cv=$("ratio"),W=900,rh=19,top=46,H=top+ABC.length*rh+40,g=setup(cv,W,H);g.fillStyle=K.panel;g.fillRect(0,0,W,H);
  const v=ch=>Math.log10((AB.letters[ch].o.n+.5)/(AB.letters[ch].g.n+.5)),L=40,R=W-190,lo=-4,hi=2.2,X=x=>L+(x-lo)/(hi-lo)*(R-L),x0=X(0);
  const rows=ABC.slice().sort((a,b)=>v(a)-v(b));
  g.font="12px IBM Plex Mono, monospace";g.strokeStyle=K.line;g.lineWidth=1;
  for(const [p,t] of [[-3,"1,000×"],[-2,"100×"],[-1,"10×"],[0,"even"],[1,"10×"],[2,"100×"]]){const x=X(p);g.beginPath();g.moveTo(x,top-8);g.lineTo(x,top+ABC.length*rh);g.stroke();g.fillStyle=K.muted;g.textAlign="center";g.fillText(t,x,top+ABC.length*rh+16);}
  g.textAlign="right";g.fillStyle=K.lg;g.fillText("← more green on orange",x0-8,top-16);g.textAlign="left";g.fillStyle=K.lo;g.fillText("more orange on green →",x0+8,top-16);
  rows.forEach((ch,i)=>{const y=top+i*rh,val=v(ch),x=X(val),d=AB.letters[ch],mw=ch==="M"||ch==="W";
    g.fillStyle=val<0?K.lg:K.lo;g.fillRect(Math.min(x,x0),y+3,Math.abs(x-x0),rh-6);
    if(mw){g.strokeStyle=K.fg;g.lineWidth=2;g.strokeRect(Math.min(x,x0)-1,y+2,Math.abs(x-x0)+2,rh-4);}
    g.fillStyle=K.fg;g.font=(mw?"700 ":"600 ")+"13px Instrument Sans, sans-serif";g.textAlign="center";g.fillText(ch,L-20,y+14);
    g.font="12px IBM Plex Mono, monospace";g.textAlign="left";g.fillStyle=mw?K.fg:K.muted;
    const r=d.g.n?(d.o.n/d.g.n):null;g.fillText(`${fmt(d.g.n)} · ${fmt(d.o.n)}`+(mw&&r?`  ${r.toFixed(1)}×`:""),R+12,y+14);});
  g.fillStyle=K.muted;g.textAlign="left";g.fillText("green · orange",R+12,top-16);}

function maps(){const box=$("maps");box.textContent="";const K=col();
  const list=[["Mo","M","orange on green",0],["Wo","W","orange on green",0],["Ho","H","orange on green",0],["Mg","M","green on orange",1]];
  for(const [key,ch,how,ink] of list){const P=AB.paint[key],card=h("div","map",null,box);h("b",null,`${ch}, ${how}`,card);
    const cv=h("canvas",null,null,card),s=40,W=7*s,g=setup(cv,W,W);cv.setAttribute("aria-label",`The ${ch} ${how}, each square labelled with the fraction that paints it green`);
    for(let i=0;i<7;i++)for(let j=0;j<7;j++){const [lab,sh,orp]=P.cells[i][j],org=orp>=50;
      g.fillStyle=org?K.lo:K.lg;g.fillRect(j*s,i*s,s-2,s-2);
      if(!org){g.fillStyle="#ffffff";g.globalAlpha=sh>=80?1:.82;g.textAlign="center";g.font=(sh>=80?"600 ":"")+"11px IBM Plex Mono, monospace";
        g.fillText(lab,j*s+s/2-1,i*s+17);g.font="9px IBM Plex Mono, monospace";g.fillText(sh+"%",j*s+s/2-1,i*s+30);g.globalAlpha=1;}}
    h("small",null,`${fmt(P.n)} copies, ${fmt(P.sampled)} sampled`,card);}}

function facts(){const L=AB.letters,s63=(a,b)=>`${(a/b*63).toFixed(2)} of 63 (${(a/b*100).toFixed(1)}%)`;
  $("h-tot").textContent=fmt(AB.ng+AB.no);
  $("h-mw").textContent=`${Math.round(L.M.o.n/L.M.g.n)} & ${Math.round(L.W.o.n/L.W.g.n)}`;
  const tight=ABC.filter(ch=>L[ch].g.wall===5).join(", ");
  $("f-green").textContent=`All ${fmt(AB.ng)} green letters on orange sit at ${deg(AB.gmax)} or less, and the 2/3 line is at 56.31°. The proofs on Write in the Prime Projections give every letter a wall it can never pass in green: 2/3 for most, 3/4 for some, 4/5 for ${tight}. L's copies run right up to its 4/5 wall (51.34°) and T's up to its 3/4 wall (53.13°).`;
  $("f-orange").textContent=`All ${fmt(AB.no)} orange letters sit at ${deg(AB.omax)} or less, the line itself being 63.43°.`;
  $("f-mid").textContent=`Orange letters start at ${deg(AB.omin)}, so between there and the 2/3 line both kinds turn up. Below about 50° only green letters, above the 2/3 line only orange ones. ${fmt(AB.ng)} green against ${fmt(AB.no)} orange: very nearly half each, though the letters split very unevenly.`;
  $("f-stamp").textContent=`Both rules at once: ${fmt(AB.stampM)} of ${fmt(L.M.o.n)} orange Ms, ${s63(AB.stampM,L.M.o.n)}, and ${fmt(AB.stampW)} of ${fmt(L.W.o.n)} orange Ws, ${s63(AB.stampW,L.W.o.n)}. The rest paint those rows with other fractions. Only ${fmt(L.M.o.n-AB.past23M)} Ms and ${fmt(L.W.o.n-AB.past23W)} Ws sit shallower than the 2/3 line, where 3/2 stops working.`;
  $("f-c6").textContent=`Every one of the ${fmt(AB.c6M)} orange Ms and ${fmt(AB.c6W)} orange Ws starts on a square that leaves 1 after dividing by 6.`;
  $("f-h").textContent=`${fmt(L.H.o.n)} orange copies`;$("f-mg").textContent=`${fmt(L.M.g.n)} green Ms and ${fmt(L.W.g.n)} green Ws`;
  $("foot").textContent=`Every letter copy here comes from the graphics-card search on Write in the Prime Projections: every ring from 1 to ${fmt(AB.upto)}, from half-way along each ring to the corner, both colour ways; a perfect copy has all 25 letter squares and all 24 border squares right. The walls for green letters are that page's proofs. The fraction maps are worked out from the divisor rule on up to 600 copies of each letter, spread evenly through the list. Data: tools/alphabet.py. None of this has been reviewed by a mathematician.`;}

function all(){pyr();strip();ratio();maps();}
chips();facts();all();pd.value=PY.v;
matchMedia("(prefers-color-scheme: light)").addEventListener("change",all);
})();
