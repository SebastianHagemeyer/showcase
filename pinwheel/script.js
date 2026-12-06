// The Pinwheel and the Walls: where the 5 x 5 pinwheel lives in the prime projections picture, and why it stops at 2/3.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const of63=(k,n)=>n?`${Math.round(63*k/n)} of 63 (${Math.round(100*k/n)}%)`:"none";
const deg=x=>x.toFixed(2)+"°";
const L23=Math.atan(1.5)*180/Math.PI;

/* ---- the colour rule, square by square ---- */
function divs(n){const s=[],b=[];for(let i=1;i*i<=n;i++)if(n%i===0){s.push(i);if(i*i!==n)b.push(n/i);}return s.concat(b.reverse());}
function green(n,k){if(k>=n-1)return 0;const A=divs(n),C=divs(k);for(let i=1;i<A.length-1;i++){const a=A[i];for(const c of C){if(c>=a)break;if(c*n>a*k)return 1;}}return 0;}

/* ---- colours from the page ---- */
function css(k){return getComputedStyle(document.documentElement).getPropertyValue(k).trim();}
function col(){return {lg:css("--lg"),lo:css("--lo"),gold:css("--gold"),panel:css("--panel"),line:css("--line"),fg:css("--fg"),muted:css("--muted"),edge:css("--edge")};}
function fade(hex,t){const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex);const p=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(css("--panel"));if(!m||!p)return hex;
  const v=[1,2,3].map(i=>Math.round(parseInt(p[i],16)+(parseInt(m[i],16)-parseInt(p[i],16))*t));return `rgb(${v[0]},${v[1]},${v[2]})`;}
function canvas(parent,W,H,label){const cv=h("canvas",null,null,parent);const r=Math.min(window.devicePixelRatio||1,2);cv.width=W*r;cv.height=H*r;cv.setAttribute("aria-label",label);
  const g=cv.getContext("2d");g.setTransform(r,0,0,r,0,0);return [cv,g];}

const PAT={0:["10111","10100","11111","00101","11101"],1:["11101","00101","11111","10100","10111"]};
const HAND=["one way","mirrored"];

/* ---- hero, hands ---- */
const C0=PW.counts;
$("h-perf").textContent=fmt(C0.perfect[0]+C0.perfect[1]);
function drawPattern(g,x0,y0,s,rows,C){for(let i=0;i<7;i++)for(let j=0;j<7;j++){const v=(i>=1&&i<=5&&j>=1&&j<=5)?+rows[i-1][j-1]:0;g.fillStyle=v?C.lg:C.lo;g.fillRect(x0+j*s,y0+i*s,s-2,s-2);}}
function drawCopy(g,x0,y0,s,top,c,M,C){const n=7+2*M;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=green(top-1-M+i,c-1-M+j);const inw=i>=M&&i<M+7&&j>=M&&j<M+7;
  g.fillStyle=inw?(v?C.lg:C.lo):fade(v?C.lg:C.lo,0.4);g.fillRect(x0+j*s,y0+i*s,s-1,s-1);}
  g.strokeStyle=C.fg;g.lineWidth=2;g.strokeRect(x0+M*s-1.5,y0+M*s-1.5,7*s+1,7*s+1);}
function hands(){const C=col(),box=$("hands");box.textContent="";
  for(const hd of [0,1]){const ex=PW.perfect.find(r=>r[2]===hd);const f=h("figure",null,null,box);
    const [cv,g]=canvas(f,300,150,`The ${HAND[hd]} pinwheel and a perfect copy of it`);
    drawPattern(g,4,4,20,PAT[hd],C);drawCopy(g,150,4,13,ex[0],ex[1],2,C);
    const a=Math.atan((ex[0]+2)/(ex[1]+2))*180/Math.PI;
    const cap=h("figcaption",null,null,f);h("b",null,HAND[hd],cap);cap.append(` · a perfect copy at ring ${fmt(ex[0])}, square ${fmt(ex[1])}, ${deg(a)}`);}
  const T=$("handtab");T.textContent="";
  for(const [lab,k] of [["perfect: exact shape, full border","perfect"],["exact shape, one border square off","exact_border1"],["shape one square off, border perfect","shape1"]]){
    const tr=h("tr",null,null,T);h("th",null,lab,tr);h("td","mono",fmt(C0[k][0]),tr);h("td","mono",fmt(C0[k][1]),tr);}
  const p=C0.perfect,n=p[0]+p[1];
  $("handnote").textContent=`Rings 1 to ${fmt(PW.upto)}. ${fmt(p[1])} of ${fmt(n)} perfect copies are mirrored, ${of63(p[1],n)}. One standard spread for a fair coin over ${fmt(n)} tosses is about ${Math.round(Math.sqrt(n)/2)}, so the gap is chance. A left-right flip is not a symmetry of the picture (further right is further along the ring), so equal numbers were not guaranteed.`;}

/* ---- the pyramid ---- */
let PMODE="both";
const FAN=[[1/2,"1/2"],[2/3,"2/3"],[3/4,"3/4"],[4/5,"4/5"],[5/6,"5/6"]];
let pyrPts=[];
function pyr(){const C=col(),wrap=$("pyr").parentNode;const old=$("pyr");const W=900,H=520;
  const r=Math.min(window.devicePixelRatio||1,2);old.width=W*r;old.height=H*r;const g=old.getContext("2d");g.setTransform(r,0,0,r,0,0);
  g.fillStyle=C.panel;g.fillRect(0,0,W,H);
  const top=24,base=H-56,Hh=base-top,cx=W/2,sc=Math.min(Hh,(W/2-50))/PW.upto;           // ring n -> y, square k -> x offset
  const X=(k,s)=>cx+s*k*sc,Y=n=>top+n*sc,bY=top+PW.upto*sc;
  g.lineWidth=1.2;g.strokeStyle=C.edge;
  for(const s of [1,-1]){g.beginPath();g.moveTo(cx,top);g.lineTo(X(PW.upto,s),bY);g.stroke();
    for(const [f,lab] of FAN){g.beginPath();g.moveTo(cx,top);g.lineTo(X(f*PW.upto,s),bY);g.strokeStyle=lab==="2/3"?C.fg:C.line;g.lineWidth=lab==="2/3"?2:1;g.stroke();
      if(lab==="1/2"||lab==="2/3"){g.fillStyle=lab==="2/3"?C.fg:C.muted;g.font=(lab==="2/3"?"500 ":"")+"12px IBM Plex Mono, monospace";g.textAlign="center";
        g.fillText(lab+"  "+deg(Math.atan(1/f)*180/Math.PI),X(f*PW.upto,s),bY+(lab==="2/3"?18:36));}}
    g.fillStyle=C.muted;g.font="12px IBM Plex Mono, monospace";g.textAlign="center";g.fillText("side  45.00°",X(PW.upto,s),bY+18);}
  g.fillStyle=C.muted;g.textAlign="center";g.fillText("ring 0",cx,top-8);
  pyrPts=[];
  if(PMODE!=="perfect"){g.fillStyle=C.lo;g.globalAlpha=0.55;for(const [n,k] of PW.oneoff)for(const s of [1,-1])g.fillRect(X(k,s)-1,Y(n)-1,2,2);g.globalAlpha=1;}
  if(PMODE!=="oneoff"){for(const p of PW.perfect)for(const s of [1,-1]){const x=X(p[1],s),y=Y(p[0]);g.beginPath();g.arc(x,y,3.2,0,7);g.fillStyle=C.gold;g.fill();pyrPts.push([x,y,p]);}}
  $("pyrsay").textContent=`Rings 1 to ${fmt(PW.upto)}: ${fmt(PW.perfect.length)} perfect copies, and ${fmt(PW.oneoff.length)} of the ${fmt(PW.shape1_total)} one-square-off copies (a random sample). Move over a gold dot to read it.`;}
function pyrMove(e){const cv=$("pyr"),b=cv.getBoundingClientRect(),x=(e.clientX-b.left)*900/b.width,y=(e.clientY-b.top)*520/b.height;
  let best=null,bd=64;for(const q of pyrPts){const d=(q[0]-x)**2+(q[1]-y)**2;if(d<bd){bd=d;best=q[2];}}
  if(best){const a=Math.atan((best[0]+2)/(best[1]+2))*180/Math.PI;$("pyrsay").textContent=`Perfect ${HAND[best[2]]} pinwheel at ring ${fmt(best[0])}, square ${fmt(best[1])}, ${a.toFixed(3)}°. In the explorer: #n=${best[0]+2}&k=${best[1]+2}&z=5`;}}
[["both","both"],["perfect","perfect only"],["oneoff","one square off only"]].forEach(([m,t])=>{const b=h("button",null,t,$("pyrmode"));b.type="button";b.setAttribute("aria-pressed",String(m===PMODE));
  b.addEventListener("click",()=>{PMODE=m;Array.from($("pyrmode").children).forEach(c=>c.setAttribute("aria-pressed",String(c===b)));pyr();});});
$("pyr").addEventListener("mousemove",pyrMove);

/* ---- the wall ---- */
function wall(){const T=$("bordertab");T.textContent="";$("ab-upto").textContent=fmt(PW.anyborder_upto);
  for(const [cl,n,past,mx] of PW.border){const tr=h("tr",cl>=19?"":null,null,T);h("th",null,`${cl} of 24`,tr);h("td","mono",fmt(n),tr);h("td","mono",fmt(past),tr);h("td","mono",mx.toFixed(3)+"°",tr);
    if(cl>=19)tr.style.color="var(--gold)";}
  const C=col(),box=$("force");box.textContent="";
  for(const [ev,lab] of [[1,"even squares on columns 2, 4, 6 of the window"],[0,"even squares on columns 1, 3, 5, 7"]]){
    const f=h("figure",null,null,box);const [cv,g]=canvas(f,300,300,"A pinwheel window with the squares forced green past the 2/3 line");
    const s=40,x0=10,y0=10;let forced=0;
    for(let i=0;i<7;i++)for(let j=0;j<7;j++){const core=i>=1&&i<=5&&j>=1&&j<=5,v=core?+PAT[0][i-1][j-1]:0;
      const f3=(i%3===0)&&((j-ev)%2===0);g.fillStyle=v?C.lg:C.lo;g.fillRect(x0+j*s,y0+i*s,s-3,s-3);
      if(f3){g.strokeStyle=C.gold;g.lineWidth=3;g.beginPath();g.arc(x0+j*s+s/2-1.5,y0+i*s+s/2-1.5,s/2-7,0,7);g.stroke();if(!core)forced++;}}
    const cap=h("figcaption",null,null,f);h("b",null,`${forced} border squares forced green`,cap);cap.append(` · rings divisible by 3 on window rows 1, 4, 7; ${lab}. Gold rings: squares the 2/3 rule makes green.`);}
  $("wallnote").textContent=`Every exact-shape copy found to ring ${fmt(PW.upto)} with at most one border square wrong sits at or below ${PW.exact_max.toFixed(3)}°; the 2/3 line is at ${L23.toFixed(3)}°. Of the ${fmt(PW.shape1_total)} copies with one shape square wrong and a perfect border, ${fmt(PW.shape1_past)} are past the line, which the proof allows: their shape is not the pinwheel.`;}

/* ---- walls everywhere ---- */
function walls(){const T=$("walltab");T.textContent="";const W=PW.walls||[];
  if(!W.length){h("td",null,"The wall proofs are still running; this table fills in when they finish.",h("tr",null,null,T)).colSpan=4;$("wallsum").textContent="";return;}
  const name=w=>(w.kind==="pinwheel"?`pinwheel, ${w.glyph}`:`glyph ${w.glyph}, ${w.kind==="7x7"?"7 by 7":"5 by 5"}`)+(w.ink?"":" (orange on green)");
  const line=m=>m?`${m-1}/${m} (${deg(Math.atan(m/(m-1))*180/Math.PI)})`:"none proved";
  let bad=0,proved=0,tight=0;
  for(const w of W){if(w.wall){proved++;const a=Math.atan(w.wall/(w.wall-1))*180/Math.PI;if(w.hi!=null&&w.hi>a+0.01)bad++;if(w.hi!=null&&a-w.hi<0.01)tight++;}}
  const ord={pinwheel:0,"7x7":1,"5x5":2};
  const five=W.filter(w=>w.kind==="5x5"&&w.n>0).sort((a,b)=>b.n-a.n).slice(0,8);
  const show=W.filter(w=>w.kind==="pinwheel"||(w.kind==="7x7"&&w.n>0)).sort((a,b)=>ord[a.kind]-ord[b.kind]||b.n-a.n).concat(five);
  for(const w of show){const tr=h("tr",null,null,T);h("th",null,name(w),tr);h("td","mono",line(w.wall),tr);h("td","mono",fmt(w.n),tr);h("td","mono",w.hi!=null?w.hi.toFixed(3)+"°":"",tr);
    if(w.wall&&w.hi!=null&&Math.atan(w.wall/(w.wall-1))*180/Math.PI-w.hi<0.01)tr.className="atwall";}
  $("wallsum").textContent=`A wall was proved for ${proved} of the ${W.length} shapes. ${bad===0?"Not one perfect copy found anywhere lies past its proven wall.":bad+" shapes have a copy past their proven wall, which would mean a mistake."} For ${tight} of them the furthest copy found sits within 0.01° of the proven wall (gold rows): the wall is reached and never crossed.`;}

/* ---- the 7s ---- */
function sevens(){const C=col(),box=$("sevens");box.textContent="";
  for(const hd of [0,1]){const J=PW.sevens[hd],f=h("figure",null,null,box);const [cv,g]=canvas(f,300,300,`Where the multiples of 7 cross the ${HAND[hd]} pinwheel`);
    let mx=1;for(let i=0;i<5;i++)for(let j=0;j<5;j++)mx=Math.max(mx,J[i][j]);
    const s=56,x0=10,y0=10;let tot=0,out=0;for(let i=0;i<7;i++)for(let j=0;j<7;j++){tot+=J[i][j];if(i>4||j>4)out+=J[i][j];}
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){g.fillStyle=fade(+PAT[hd][i][j]?C.lg:C.lo,0.45);g.fillRect(x0+j*s,y0+i*s,s-3,s-3);
      const v=J[i][j],rad=4+20*Math.sqrt(v/mx);g.beginPath();g.arc(x0+j*s+s/2-1.5,y0+i*s+s/2-1.5,rad,0,7);g.fillStyle=C.gold;g.fill();
      g.fillStyle=C.panel;g.font="500 12px IBM Plex Mono, monospace";g.textAlign="center";g.textBaseline="middle";g.fillText(String(v),x0+j*s+s/2-1.5,y0+i*s+s/2-1);}
    const cap=h("figcaption",null,null,f);h("b",null,HAND[hd],cap);cap.append(` · ${fmt(tot)} copies; ${fmt(out)} with a 7 outside the 5 by 5. Circle = copies with the 7-ring on that row and the 7-square on that column.`);}
  const b=PW.border7;const p=b["perfect"],e=b["exact, border 1 off"],o=b["shape 1 off, border clean"];
  $("b7").textContent=`a 7-ring lands on a border row in ${of63(p[1],p[0])} of perfect copies and ${of63(o[1],o[0])} of the one-off copies with a clean border, against 18 of 63 by chance, and in ${of63(e[1],e[0])} of copies allowed one border square wrong.`;
  const T=$("h7tab");T.textContent="";
  for(let v=0;v<7;v++){const a=PW.hand7[v],c=PW.hand7off[v];const tr=h("tr",null,null,T);h("th",null,String(v),tr);h("td","mono",of63(a[2],a[1]),tr);h("td","mono",of63(c[2],c[1]),tr);}}

function foot(){$("foot").textContent=`The copies come from a search of every ring from 1 to ${fmt(PW.upto)} (still running), on the graphics card, of the squares from half-way along each ring to the corner. It was checked against slower processor searches on overlapping rings, and every new find was rebuilt square by square with the divisor test from The Projection Explorer. The any-border count covers rings to ${fmt(PW.anyborder_upto)}. The proof of the 2/3 wall uses only the 2/3 rule from The Prime Projections; the other walls use every rule with a divisor up to 10. Data: tools/pinwheel.py. None of this has been reviewed by a mathematician.`;}


/* ---- look up a glyph: its perfect copies and its wall ---- */
function shapeName(w){return (w.kind==="pinwheel"?`pinwheel, ${w.glyph}`:`glyph ${w.glyph}, ${w.kind==="7x7"?"7 by 7":"5 by 5"}`)+(w.ink?"":", orange on green");}
function shapesInit(){if(typeof SH==="undefined")return;const sel=$("shapesel");sel.textContent="";
  const ord={"7x7":0,pinwheel:1,"5x5":2};
  const L=SH.shapes.slice().sort((a,b)=>ord[a.kind]-ord[b.kind]||b.n-a.n);
  L.forEach((w,i)=>{const o=h("option",null,`${shapeName(w)}  (${fmt(w.n)} perfect)`,sel);o.value=SH.shapes.indexOf(w);});
  sel.addEventListener("change",shapeDraw);}
function shapeDraw(){if(typeof SH==="undefined")return;const w=SH.shapes[+$("shapesel").value];const C=col(),box=$("shapebox");box.textContent="";
  // the glyph itself
  const S=w.rows.length,f1=h("figure",null,null,box),[cv1,g1]=canvas(f1,300,300,"The glyph with its border");
  const s=280/(S+2);for(let i=0;i<S+2;i++)for(let j=0;j<S+2;j++){let v=(i>=1&&i<=S&&j>=1&&j<=S)?+w.rows[i-1][j-1]:0;if(!w.ink)v=1-v;g1.fillStyle=v?C.lg:C.lo;g1.fillRect(10+j*s,10+i*s,s-2,s-2);}
  const c1=h("figcaption",null,null,f1);h("b",null,shapeName(w),c1);c1.append(` · ${fmt(w.n)} perfect copies, rings 1 to ${fmt(SH.upto)}`);
  // the minimap: right half of the pyramid, apex top-left
  const f2=h("figure",null,null,box),[cv2,g]=canvas(f2,300,300,"Where the perfect copies are, and the wedge past the wall");
  const top=14,left=14,Hh=250,sc=Hh/SH.upto,X=k=>left+k*sc,Y=n=>top+n*sc;
  g.fillStyle=C.panel;g.fillRect(0,0,300,300);
  if(w.wall){const fw=(w.wall-1)/w.wall;g.beginPath();g.moveTo(left,top);g.lineTo(X(0.5*SH.upto),Y(SH.upto));g.lineTo(X(fw*SH.upto),Y(SH.upto));g.closePath();
    g.fillStyle=fade(C.lo,0.25);g.fill();}
  for(const [f,lab] of [[1/2,"1/2"],[2/3,"2/3"],[3/4,"3/4"],[4/5,"4/5"],[5/6,"5/6"],[1,"side"]]){g.beginPath();g.moveTo(left,top);g.lineTo(X(f*SH.upto),Y(SH.upto));
    const isW=w.wall&&Math.abs(f-(w.wall-1)/w.wall)<1e-9;g.strokeStyle=isW?C.fg:C.line;g.lineWidth=isW?2:1;g.stroke();
    if(lab==="1/2"||isW||lab==="side"){g.fillStyle=isW?C.fg:C.muted;g.font="11px IBM Plex Mono, monospace";g.textAlign="center";g.fillText(lab,X(f*SH.upto),Y(SH.upto)+13);}}
  for(const [t,c] of w.pts){g.beginPath();g.arc(X(c),Y(t),2.6,0,7);g.fillStyle=C.gold;g.fill();}
  const c2=h("figcaption",null,null,f2);
  if(w.wall){const a=Math.atan(w.wall/(w.wall-1))*180/Math.PI;h("b",null,`wall at ${w.wall-1}/${w.wall} (${deg(a)})`,c2);
    c2.append(` · shaded: proved empty. Copies found from ${w.lo.toFixed(2)}\u00b0 to ${w.hi.toFixed(2)}\u00b0`+(a-w.hi<0.01?", right up against the wall.":"."));}
  else{h("b",null,"no wall proved",c2);c2.append(` · copies found from ${w.lo.toFixed(2)}\u00b0 to ${w.hi.toFixed(2)}\u00b0.`);}
  // first copies, with explorer links
  const say=$("shapesay");say.textContent="The first perfect copies: ";const ul=h("ul","copies",null,say);
  for(const [t,c] of w.first){const li=h("li",null,`ring ${fmt(t)}, square ${fmt(c)}, ${(Math.atan((t+w.off)/(c+w.off))*180/Math.PI).toFixed(3)}\u00b0 · `,ul);
    const a=h("a",null,"open in the explorer",li);a.href=`../explorer/#n=${t+w.off}&k=${c+w.off}&z=5`;}}

let shapesReady=false;
function all(){hands();pyr();wall();walls();sevens();foot();if(!shapesReady){shapesInit();shapesReady=true;}shapeDraw();}
all();
matchMedia("(prefers-color-scheme: light)").addEventListener("change",all);
})();
