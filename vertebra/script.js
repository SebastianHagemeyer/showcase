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

/* ---- the pyramid: both shapes ---- */
function pyr(){const C=col(),cv=$("pyr"),W=900,H=520,g=setup(cv,W,H);g.fillStyle=C.panel;g.fillRect(0,0,W,H);
  const U=VB.pupto,top=24,cx=W/2,sc=Math.min(H-80,W/2-50)/U,X=(k,s)=>cx+s*k*sc,Y=n=>top+n*sc,bY=top+U*sc;
  for(const s of [1,-1]){
    for(const [f,lab] of [[1/2,"1/2  63.43°"],[2/3,"2/3  56.31°"],[3/4,""],[4/5,""],[1,"side  45.00°"]]){
      g.beginPath();g.moveTo(cx,top);g.lineTo(X(f*U,s),bY);g.strokeStyle=f===2/3?C.fg:C.line;g.lineWidth=f===2/3?2:1;g.stroke();
      if(lab){g.fillStyle=f===2/3?C.fg:C.muted;g.font=(f===2/3?"500 ":"")+"12px IBM Plex Mono, monospace";g.textAlign="center";g.fillText(lab,X(f*U,s),bY+(f===1/2?36:18));}}
    g.globalAlpha=0.8;g.fillStyle=C.lo;for(const [t,x] of VB.oneoff)g.fillRect(X(x+5,s)-1.5,Y(t+3)-1.5,3,3);g.globalAlpha=1;
    for(const [t,c] of VB.pin){g.beginPath();g.arc(X(c+2,s),Y(t+2),3,0,7);g.fillStyle=C.prime;g.fill();}
    for(const [t,x] of VB.exact){g.beginPath();g.arc(X(x+5,s),Y(t+3),3.6,0,7);g.fillStyle=C.gold;g.fill();}}
  g.fillStyle=C.muted;g.textAlign="center";g.font="12px IBM Plex Mono, monospace";g.fillText("ring 0",cx,top-8);
  $("pyrsay").textContent=`Shown to ring ${fmt(VB.pupto)}: ${VB.exact.length} exact vertebrae, ${fmt(VB.oneoff.length)} one square off, and ${VB.pin.length} perfect pinwheels. All ${VB.nexact} perfect vertebrae to ring ${fmt(VB.upto)} sit between ${deg(VB.vmin)} and ${deg(VB.vmax)}; all perfect pinwheels between ${deg(VB.pmin)} and ${deg(VB.pmax)}. Not one perfect copy of either is on the other side of the 2/3 line (${VB.oneoff_below} of the ${fmt(VB.noneoff)} vertebrae one square off are, down to ${deg(VB.oneoff_min)}).`;}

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

function all(){anat();pyr();tables();}
all();
matchMedia("(prefers-color-scheme: light)").addEventListener("change",all);
})();
