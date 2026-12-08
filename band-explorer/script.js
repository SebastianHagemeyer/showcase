// The Band Explorer: the Projection Explorer with the no-echo numbers, their band edges and the fan lines drawn over the squares.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>Math.round(n).toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const MAXN=90000000;   // n x k stays below 2^53, where whole numbers are still exact

/* ---- arithmetic ---- */
const SP=[];(function(){const L=9500,s=new Uint8Array(L+1);for(let i=2;i<=L;i++)if(!s[i]){SP.push(i);for(let j=i*i;j<=L;j+=i)s[j]=1;}})();
const FC=new Map();
function factor(x){let f=FC.get(x);if(f)return f;f=[];let m=x;for(const p of SP){if(p*p>m)break;if(m%p===0){let e=0;while(m%p===0){m/=p;e++;}f.push([p,e]);}}if(m>1)f.push([m,1]);if(FC.size>300000)FC.clear();FC.set(x,f);return f;}
const isP=n=>{if(n<2)return false;const f=factor(n);return f.length===1&&f[0][1]===1;};
// a divisor d of n*k with n*k/(n-1) <= d <= n-1, or 0 when there is none: then n*k is new
function witness(n,k){
  if(n<2||k>=n-1)return 0;
  if(n%2===0&&2*k<n)return 2*k;
  const N=n*k,hi=n-1;let lo=Math.ceil(N/(n-1));if(lo*(n-1)<N)lo++;else if((lo-1)*(n-1)>=N)lo--;if(lo>hi)return 0;   // exact, even where the division rounds
  const ex=new Map();for(const [p,e] of factor(n))ex.set(p,(ex.get(p)||0)+e);for(const [p,e] of factor(k))ex.set(p,(ex.get(p)||0)+e);
  const divs=[1];
  for(const [p,e] of ex){const cur=divs.length;let pw=1;for(let i=0;i<e;i++){pw*=p;for(let j=0;j<cur;j++){const d=divs[j]*pw;if(d>hi)continue;if(d>=lo)return d;divs.push(d);}}}
  return 0;
}
const CC=new Map();
function cell(n,k){const key=n*1e8+k;let v=CC.get(key);if(v===undefined){v=witness(n,k);if(CC.size>500000)CC.clear();CC.set(key,v);}return v;}
function rule(n,k){for(let m=2;m<=7;m++)if(n%m===0&&k%(m-1)===0&&k*m<(m-1)*n)return m;return 0;}
const RULE={2:"the half rule: an even ring stays green to 1/2",3:"the 2/3 rule: a ring divisible by 3, on an even square",4:"the 3/4 rule",5:"the 4/5 rule",6:"the 5/6 rule",7:"the 6/7 rule"};
window.PPX={witness};   // for the page's own checks

/* ---- colours ---- */
const hex=v=>{const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(v.trim())||[0,"80","80","80"];return [parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16)];};
const mix=(a,b,t)=>a.map((v,i)=>Math.round(b[i]+(v-b[i])*t));
let C=null;
// colours for new and already inside; the first follows the site's own theme
const PRESETS=[["orange and green",null,null],["black and white","#000000","#ffffff"],["white and black","#ffffff","#000000"],["black and blue","#000000","#2f6fdc"],["navy and cream","#1d2a5b","#f3ead2"],["red and black","#ff1e1e","#000000"]];
function pal(){const c=getComputedStyle(document.documentElement),g=k=>hex(c.getPropertyValue(k)),P=PRESETS[V.c];
  C={lo:g("--lo"),lg:g("--lg"),lv:g("--lv"),ly:g("--ly"),edge:g("--edge"),panel:g("--panel"),fg:g("--fg"),ne:g("--ne"),be:g("--bandedge"),fr:g("--fanray"),fb:g("--fanbad"),ff:g("--ffrow")};
  C.nw=P[1]?hex(P[1]):C.lo;C.in=P[2]?hex(P[2]):C.lg;
  C.fnP=mix(C.nw,C.panel,0.18);C.foP=mix(C.in,C.panel,0.18);C.fnT=mix(C.lo,C.panel,0.18);
  for(const k in C)C[k]="rgb("+C[k]+")";}
function colour(n,k){
  const nw=cell(n,k)===0;
  if(V.mode==="plain")return nw?C.nw:C.in;
  if(V.mode==="grid")return (isP(n)||(isP(k)&&2*k>n))?C.nw:(nw?C.fnP:C.foP);
  if(nw)return C.fnT;const m=rule(n,k);return m===2?C.lg:m===3?C.lv:m>=4?C.ly:C.edge;
}

/* ---- the view ---- */
const ZOOM=[3,5,8,12,18,26],ZMIN=-20;
const zpx=z=>z>=0?ZOOM[z]:Math.pow(2,z+2);   // -1 is 2 px a square, -2 is 1 px, down to -20, a whole picture of 90 million rings
/* ---- overlays: the no-echo numbers, the band edges ring x square = 2^L, the fan lines a/(a+1) ---- */
const OV={ne:true,edge:true,fan:true,fm:false,ff:false,pr:false,org:"left",rot:0,sq:false};   // fm: only the main fan lines   // sq: the whole square, the top half mirrored
// where the bands start. left: square k shows n x k. corner: n x (n + 1 - k). A line at fraction f of the ring:
// n x (distance from square floor(f n), plus 1), so the bands open out both ways from that line.
const ORG={left:[0,"the left edge"],half:[1/2,"the 1/2 line"],two3:[2/3,"the 2/3 line"],corner:[1,"the corner"]};
function dOf(n,k){if(OV.org==="left")return k;if(OV.org==="corner")return n+1-k;return Math.abs(k-Math.floor(n*ORG[OV.org][0]))+1;}
// rotate the bits of v by r places within its own length (the top bits come round to the bottom)
function rotBits(v,r){const L=v.toString(2).length,R=r%L;if(!R)return v;const b=BigInt(v),l=BigInt(L),q=BigInt(R);return Number(((b<<q)|(b>>(l-q)))&((1n<<l)-1n));}
const shown=(n,k)=>{const v=n*dOf(n,k);return OV.rot?rotBits(v,OV.rot):v;};
const pop32=x=>{x=x-((x>>>1)&0x55555555);x=(x&0x33333333)+((x>>>2)&0x33333333);return (((x+(x>>>4))&0x0F0F0F0F)*0x01010101)>>>24;};
function noEcho(v){const hi=Math.floor(v/4294967296),lo=v>>>0,L=hi?64-Math.clz32(hi):32-Math.clz32(lo);return (L&3)===0&&(pop32(hi)+pop32(lo))*2===L&&v%5!==0;}
const FANS=[[1,3]];for(let a=1;a<=20;a++)FANS.push([a,a+1]);
// flip-flop rows: after a solid block up to the 1/3 line, ring 3p (p an odd prime) flips on and off from square p to square 2p - 1.
// It works when the ring has no divisor between 3 and a third of itself, which leaves 3p and one more ring: 27 = 3 x 9.
const isFF=n=>n===27||(n>=9&&n%3===0&&n%2===1&&isP(n/3));
function ffList(lo,hi,pos){const out=[];if(!OV.ff)return out;for(let n=Math.max(9,Math.ceil(lo/3)*3);n<=hi;n+=3)if(isFF(n))out.push([n,pos(n)]);return out;}
// and the columns that flip going down: square k a prime from 3 up, from ring 2k + 1 (the 1/2 line) to ring 3k + 5 (just past the 1/3 line)
const isPC=k=>k>=3&&isP(k);
function pcList(lo,hi,pos){const out=[];if(!OV.ff)return out;for(let k=Math.max(3,Math.floor(lo));k<=hi;k++)if(isPC(k))out.push([k,pos(k)]);return out;}
// the primes overlay: every prime ring and every prime square, tinted purple
function prList(lo,hi,pos){const out=[];if(!OV.pr)return out;for(let n=Math.max(2,Math.floor(lo));n<=hi;n++)if(isP(n))out.push([n,pos(n)]);return out;}
const MAINF=new Set(["1/3","1/2","2/3","3/4"]);   // the main fan lines
const fanBad=f=>f[0]%5===0||f[1]%5===0;
let V={n:266,k:150,z:3,mode:"plain",lines:false,c:0},G=null,SEL=null;
function readHash(){const q=new URLSearchParams(location.hash.slice(1)),n=+q.get("n"),k=+q.get("k"),z=+q.get("z"),m=q.get("m");
  if(n>=1&&n<=MAXN)V.n=n;if(q.has("z")&&z>=ZMIN&&z<ZOOM.length&&z===Math.floor(z))V.z=z;if(["plain","grid","fan"].includes(m))V.mode=m;V.lines=q.get("g")==="1";if(q.has("o")){const o=q.get("o");OV.ne=o.includes("n");OV.edge=o.includes("e");OV.fan=o.includes("f");OV.fm=o.includes("m");OV.ff=o.includes("t");OV.pr=o.includes("p");OV.sq=o.includes("s");if(o.includes("x"))OV.org="corner";}
  if(k>=1&&k<=MAXN)V.k=OV.sq?k:Math.min(k,V.n);
  const b=q.get("b");if(b&&ORG[b])OV.org=b;const r=+q.get("r");if(r>=0&&r<=7&&r===Math.floor(r))OV.rot=r;const c=+q.get("c");if(c>=0&&c<PRESETS.length)V.c=c;}
const hashOf=()=>"#n="+Math.round(V.n)+"&k="+Math.round(V.k)+"&z="+V.z+"&m="+V.mode+(V.lines?"&g=1":"")+(V.c?"&c="+V.c:"")+"&o="+(OV.ne?"n":"")+(OV.edge?"e":"")+(OV.fan?"f":"")+(OV.fm?"m":"")+(OV.ff?"t":"")+(OV.pr?"p":"")+(OV.sq?"s":"")+"-"+(OV.org!=="left"?"&b="+OV.org:"")+(OV.rot?"&r="+OV.rot:"");
let ht;function writeHash(){clearTimeout(ht);ht=setTimeout(()=>{history.replaceState(null,"",hashOf());},250);}
function draw(){
  if(!C)pal();
  const cv=$("view"),Wc=cv.parentElement.clientWidth||800,Hc=Math.max(320,Math.min(640,Math.round(window.innerHeight*0.6)));
  const r=Math.min(window.devicePixelRatio||1,3),PW=Math.round(Wc*r),PH=Math.round(Hc*r);if(cv.width!==PW||cv.height!==PH){cv.width=PW;cv.height=PH;}
  cv.style.width=Wc+"px";cv.style.height=Hc+"px";   // exact size, so the bitmap is never stretched and every square stays sharp
  const g=cv.getContext("2d");g.setTransform(1,0,0,1,0,0);g.fillStyle=C.panel;g.fillRect(0,0,PW,PH);
  const cs=zpx(V.z);if(cs<3){drawFar(cv,g,r,Wc,Hc,cs);return;}
  FAR.gen++;
  const lab=cs>=12?44:0,cols=Math.ceil((Wc-lab)/cs),rows=Math.ceil((Hc-lab)/cs);
  const n0=Math.max(1,Math.min(MAXN-rows+1,Math.round(V.n-rows/2))),k0=Math.max(1,Math.round(V.k-cols/2)),gap=(V.lines&&cs>=8)?1:0;
  G={n0,k0,cols,rows,cs,lab,Wc,Hc};
  // squares are placed on whole device pixels, so with the lines off neighbours meet with no seam
  const px=v=>Math.round(v*r);
  for(let i=0;i<rows;i++){const n=n0+i,y0=px(lab+i*cs),y1=px(lab+(i+1)*cs-gap);
    for(let j=0;j<cols;j++){const kj=k0+j;if(kj>n&&(!OV.sq||kj>MAXN))break;const [a,k]=kj>n?[kj,n]:[n,kj];   // above the diagonal, the mirror
      const x0=px(lab+j*cs),x1=px(lab+(j+1)*cs-gap);g.fillStyle=colour(a,k);g.fillRect(x0,y0,x1-x0,y1-y0);
      if(OV.ne&&noEcho(shown(a,k))){g.fillStyle=C.ne;if(cs<8)g.fillRect(x0,y0,x1-x0,y1-y0);else{const m=Math.round((x1-x0)*0.2);g.fillRect(x0+m,y0+m,x1-x0-2*m,y1-y0-2*m);g.strokeStyle=C.fg;g.lineWidth=Math.max(1,r);g.strokeRect(x0+m,y0+m,x1-x0-2*m,y1-y0-2*m);}}}}
  g.setTransform(r,0,0,r,0,0);
  overlays(g,{sx:k=>lab+(k-k0)*cs,sy:n=>lab+(n-n0+0.5)*cs,ty:n=>lab+(n-n0)*cs,nA:n0,nB:n0+rows,kA:k0,kB:k0+cols,x0:lab,y0:lab,Wc,Hc,cs,
    ffR:ffList(n0,n0+rows,n=>lab+(n-n0+0.5)*cs),ffC:OV.sq?ffList(k0,k0+cols,k=>lab+(k-k0+0.5)*cs):[],
    pcC:pcList(k0,k0+cols,k=>lab+(k-k0+0.5)*cs),pcR:OV.sq?pcList(n0,n0+rows,n=>lab+(n-n0+0.5)*cs):[],
    prR:prList(n0,n0+rows,n=>lab+(n-n0)*cs),prC:prList(k0,k0+cols,k=>lab+(k-k0)*cs),band:cs});
  if(lab){g.fillStyle=C.panel;g.fillRect(0,0,Wc,lab);g.fillRect(0,0,lab,Hc);
    g.font="500 10px 'IBM Plex Mono',monospace";g.fillStyle=C.fg;g.textBaseline="middle";
    for(let i=0;i<rows;i++)if(isP(n0+i)){g.textAlign="right";g.fillText(String(n0+i),lab-4,lab+i*cs+cs/2);}
    for(let j=0;j<cols;j++)if(isP(k0+j)){g.save();g.translate(lab+j*cs+cs/2,lab-4);g.rotate(-Math.PI/2);g.textAlign="left";g.fillText(String(k0+j),0,0);g.restore();}}
  if(SEL){const i=SEL[0]-n0,j=SEL[1]-k0;if(i>=0&&i<rows&&j>=0&&j<cols){g.strokeStyle=C.fg;g.lineWidth=2;g.strokeRect(lab+j*cs-1,lab+i*cs-1,cs+1,cs+1);}}
  $("where").textContent="Rings "+fmt(n0)+" to "+fmt(Math.min(MAXN,n0+rows-1))+", squares "+fmt(k0)+" to "+fmt(k0+cols-1)+"."+(lab?" The numbers on the edges are primes.":" Zoom in to see the primes labelled.");
  writeHash();
}
let raf=0;const redraw=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw();});};
function at(ev){const r=$("view").getBoundingClientRect(),x=(ev.clientX-r.left)*(G.Wc/r.width),y=(ev.clientY-r.top)*(G.Hc/r.height);
  if(G.far)return [Math.floor(G.cn+(y-G.Hc/2)/G.cs),Math.floor(G.ck+(x-G.Wc/2)/G.cs)];
  return [G.n0+Math.floor((y-G.lab)/G.cs),G.k0+Math.floor((x-G.lab)/G.cs)];}

/* ---- far out: each pixel shows one real square, sampled at its centre ---- */
const FAR={gen:0},RGB=new Map();
const arr=s=>{let v=RGB.get(s);if(!v){v=(s.match(/\d+/g)||[0,0,0]).slice(0,3).map(Number);RGB.set(s,v);}return v;};
function drawFar(cv,g,r,Wc,Hc,cs){
  const my=++FAR.gen,cn=V.n,ck=V.k,off=document.createElement("canvas");off.width=Wc;off.height=Hc;const og=off.getContext("2d"),img=og.createImageData(Wc,Hc),D=img.data;
  const nA=cn-Hc/2/cs,nB=cn+Hc/2/cs,kA=ck-Wc/2/cs,kB=ck+Wc/2/cs;
  G={far:true,cs,Wc,Hc,cn,ck,lab:0,n0:Math.max(1,Math.floor(nA)),rows:Math.ceil(Hc/cs),k0:Math.max(1,Math.floor(kA)),cols:Math.ceil(Wc/cs)};
  const P=arr(C.panel),NE=arr(C.ne);
  // below one pixel a square, rings and squares are sampled on the same grid of numbers (every step-th, from 0),
  // so a prime ring that shows as a red row also shows as a red column, and the mirror lines meet on the diagonal
  // each block of step numbers is sampled at one spot, picked by a hash of the block, so odd and even both turn up
  const step=cs<1?Math.round(1/cs):1,snap=v=>{if(step<=1)return Math.floor(v);const b=Math.floor(v/step);return b*step+(Math.imul(b,2654435761)>>>0)%step;};
  // flip-flop rows: below one pixel a square, mark a pixel row when the ring it shows is one
  let ffR=[],ffC=[],pcC=[],pcR=[];if(OV.ff){if(step<=1){ffR=ffList(nA,nB,n=>Hc/2+(n+0.5-cn)*cs);pcC=pcList(kA,kB,k=>Wc/2+(k+0.5-ck)*cs);
      if(OV.sq){ffC=ffList(kA,kB,k=>Wc/2+(k+0.5-ck)*cs);pcR=pcList(nA,nB,n=>Hc/2+(n+0.5-cn)*cs);}}
    else{for(let y=0;y<Hc;y++){const n=snap(cn+(y+0.5-Hc/2)/cs);if(n>=1&&n<=MAXN){if(isFF(n))ffR.push([n,y+0.5]);if(OV.sq&&isPC(n))pcR.push([n,y+0.5]);}}
      for(let x=0;x<Wc;x++){const k=snap(ck+(x+0.5-Wc/2)/cs);if(k>=1&&k<=MAXN){if(isPC(k))pcC.push([k,x+0.5]);if(OV.sq&&isFF(k))ffC.push([k,x+0.5]);}}}}
  let prR=[],prC=[];if(OV.pr){if(step<=1){prR=prList(nA,nB,n=>Hc/2+(n-cn)*cs);prC=prList(kA,kB,k=>Wc/2+(k-ck)*cs);}
    else{for(let y=0;y<Hc;y++){const n=snap(cn+(y+0.5-Hc/2)/cs);if(n>=2&&n<=MAXN&&isP(n))prR.push([n,y]);}
      for(let x=0;x<Wc;x++){const k=snap(ck+(x+0.5-Wc/2)/cs);if(k>=2&&k<=MAXN&&isP(k))prC.push([k,x]);}}}
  const px=(x,y,st)=>{const n=snap(cn+(y+st/2-Hc/2)/cs),k=snap(ck+(x+st/2-Wc/2)/cs);
    let c=P;if(n>=1&&n<=MAXN&&k>=1&&(k<=n||(OV.sq&&k<=MAXN))){const [a,b]=k>n?[k,n]:[n,k];c=arr(colour(a,b));if(OV.ne&&noEcho(shown(a,b)))c=NE;}
    for(let yy=y;yy<Math.min(y+st,Hc);yy++)for(let xx=x;xx<Math.min(x+st,Wc);xx++){const o=(yy*Wc+xx)*4;D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=255;}};
  const show=()=>{og.putImageData(img,0,0);g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.drawImage(off,0,0,cv.width,cv.height);g.setTransform(r,0,0,r,0,0);
    overlays(g,{sx:k=>Wc/2+(k-ck)*cs,sy:n=>Hc/2+(n-cn)*cs,ty:n=>Hc/2+(n-cn)*cs,nA,nB,kA,kB,x0:0,y0:0,Wc,Hc,cs,ffR,ffC,pcC,pcR,prR,prC,band:Math.max(1,cs)});
    if(SEL){g.strokeStyle=C.fg;g.lineWidth=2;g.beginPath();g.arc(Wc/2+(SEL[1]+.5-ck)*cs,Hc/2+(SEL[0]+.5-cn)*cs,7,0,7);g.stroke();}};
  for(let y=0;y<Hc;y+=6)for(let x=0;x<Wc;x+=6)px(x,y,6);show();      // a quick rough pass, then every pixel in strips
  let y=0;const strip=()=>{if(my!==FAR.gen)return;const t0=performance.now();
    while(y<Hc&&performance.now()-t0<14){for(let x=0;x<Wc;x++)px(x,y,1);y++;}show();if(y<Hc)requestAnimationFrame(strip);};
  requestAnimationFrame(strip);
  const per=Math.round(1/(cs*cs));
  $("where").textContent="Rings "+fmt(Math.max(1,nA))+" to "+fmt(Math.min(MAXN,nB))+", squares "+fmt(Math.max(1,kA))+" to "+fmt(Math.max(1,kB))+". "+(cs>=2?"Two pixels a square.":cs>=1?"One pixel a square.":"Each pixel shows one real square, out of about "+fmt(per)+" it covers.");
  writeHash();}
function overlays(g,M){
  if(!(OV.edge||OV.fan||OV.ff||OV.pr))return;
  g.save();g.beginPath();g.rect(M.x0,M.y0,M.Wc-M.x0,M.Hc-M.y0);g.clip();g.lineCap="round";
  if(OV.pr){g.fillStyle=C.ff;g.globalAlpha=0.55;const b=M.band;   // prime rings across to the diagonal, prime squares down from it
    const xs=Math.max(M.x0,M.sx(1));for(const [n,y] of M.prR){const xe=OV.sq?M.Wc:M.sx(n+1);g.fillRect(xs,y,Math.max(0,xe-xs),b);}
    for(const [k,x] of M.prC){const ys=OV.sq?M.y0:Math.max(M.y0,M.ty(k));g.fillRect(x,ys,b,Math.max(0,M.Hc-ys));}
    g.globalAlpha=1;}
  if(OV.ff&&(M.ffR.length||M.ffC.length||M.pcC.length||M.pcR.length)){   // a line along each flip-flop run, with a tick at each end
    const lw=M.cs<1?1:Math.max(2,Math.min(3,M.cs*0.25)),tk=Math.max(5,M.cs*0.8);g.strokeStyle=C.ff;g.lineWidth=lw;g.globalAlpha=M.cs<1?0.85:1;g.beginPath();
    for(const [n,y] of M.ffR){const p=n/3,xa=M.sx(p),xb=M.sx(2*p);g.moveTo(xa,y);g.lineTo(xb,y);if(M.cs>=1){g.moveTo(xa,y-tk/2);g.lineTo(xa,y+tk/2);g.moveTo(xb,y-tk/2);g.lineTo(xb,y+tk/2);}}
    for(const [k,x] of M.ffC){const p=k/3,ya=M.ty(p),yb=M.ty(2*p);g.moveTo(x,ya);g.lineTo(x,yb);if(M.cs>=1){g.moveTo(x-tk/2,ya);g.lineTo(x+tk/2,ya);g.moveTo(x-tk/2,yb);g.lineTo(x+tk/2,yb);}}
    // prime columns, flipping going down from ring 2k + 1 to ring 3k + 5, and their mirror rows above the diagonal
    for(const [k,x] of M.pcC){const ya=M.ty(2*k+1),yb=M.ty(3*k+6);g.moveTo(x,ya);g.lineTo(x,yb);if(M.cs>=1){g.moveTo(x-tk/2,ya);g.lineTo(x+tk/2,ya);g.moveTo(x-tk/2,yb);g.lineTo(x+tk/2,yb);}}
    for(const [n,y] of M.pcR){const xa=M.sx(2*n+1),xb=M.sx(3*n+6);g.moveTo(xa,y);g.lineTo(xb,y);if(M.cs>=1){g.moveTo(xa,y-tk/2);g.lineTo(xa,y+tk/2);g.moveTo(xb,y-tk/2);g.lineTo(xb,y+tk/2);}}
    g.stroke();g.globalAlpha=1;}
  const nLo=Math.max(1,M.nA-1),nHi=M.nB+1;
  if(OV.edge&&!OV.rot){g.strokeStyle=C.be;g.lineWidth=2;
    for(let E=3;E<=53;E++){if(E%4!==0&&E%4!==3)continue;const P2=Math.pow(2,E),kLo=Math.max(1,M.kA-1),kHi=Math.max(kLo+1,M.kB+1);
      // each edge as [first ring it can reach, square at ring n]; a line in the middle has one edge either side
      let br;const f=ORG[OV.org][0];
      if(OV.org==="left")br=[[Math.max(P2/kHi,Math.sqrt(P2)),n=>P2/n,P2/kLo]];
      else if(OV.org==="corner")br=[[Math.sqrt(P2),n=>n+2-P2/n,Infinity]];   // square = ring + 1 - 2^E / ring
      else br=[[Math.sqrt(P2/(1-f)),n=>f*n-1+P2/n,P2],[Math.sqrt(P2/f),n=>f*n+2-P2/n,P2]];   // past ring 2^E the count would be below 1
      if(OV.sq&&OV.org==="left")br=[[P2/kHi,n=>P2/n,P2/kLo]];   // the whole hyperbola: it crosses the diagonal by itself
      for(const [lo,kk,hi] of br){
        const a=Math.max(nLo,lo),b=Math.min(nHi,hi);
        if(b>a&&!(Math.max(kk(a),kk(b))<kLo&&(OV.org==="left"||OV.org==="corner"))){
          g.beginPath();const S=200,q=Math.pow(b/a,1/S);for(let i=0,n=a;i<=S;i++,n*=q){const X=M.sx(kk(n)),Y=M.sy(n);i?g.lineTo(X,Y):g.moveTo(X,Y);}g.stroke();}
        if(OV.sq&&OV.org!=="left"){const a2=Math.max(kLo,lo),b2=Math.min(kHi,hi);if(b2>a2){   // its mirror above the diagonal
          g.beginPath();const S=200,q=Math.pow(b2/a2,1/S);for(let i=0,n=a2;i<=S;i++,n*=q){const X=M.sx(n),Y=M.sy(kk(n)-0.5);i?g.lineTo(X,Y):g.moveTo(X,Y);}g.stroke();}}}}}
  if(OV.fan){const labs=[];g.font="500 11px 'IBM Plex Mono',monospace";g.textAlign="center";
    for(const f of FANS){if(OV.fm&&!MAINF.has(f[0]+"/"+f[1]))continue;const fr=f[0]/f[1],n1=Math.max(0,nLo),n2=nHi;g.strokeStyle=fanBad(f)?C.fb:C.fr;g.lineWidth=1.6;
      g.beginPath();g.moveTo(M.sx(fr*n1),M.sy(n1));g.lineTo(M.sx(fr*n2),M.sy(n2));g.stroke();
      if(OV.sq){const c1=Math.max(0,M.kA-1),c2=M.kB+1;g.beginPath();g.moveTo(M.sx(c1),M.sy(fr*c1-0.5));g.lineTo(M.sx(c2),M.sy(fr*c2-0.5));g.stroke();}
      const xb=M.sx(fr*(M.nB-0.5));if(xb>M.x0+12&&xb<M.Wc-12&&!labs.some(v=>Math.abs(v-xb)<30)){labs.push(xb);g.fillStyle=g.strokeStyle;g.fillText(f[0]+"/"+f[1],xb,M.Hc-8);}}}
  g.restore();}

/* ---- reading a square ---- */
function primeBelow(x){while(x>=2&&!isP(x))x--;return x;}
function primeAbove(x){while(!isP(x))x++;return x;}
function tell(n,k){
  if(n<1||k<1)return "";
  if(k>n)return OV.sq?"Above the diagonal the picture is mirrored: ring "+fmt(n)+", square "+fmt(k)+" shows ring "+fmt(k)+", square "+fmt(n)+", the same product. "+tell(k,n):"Ring "+fmt(n)+" has only "+fmt(n)+" squares.";
  const x=n*k,w=cell(n,k),head="Ring "+fmt(n)+(isP(n)?" (prime)":"")+", square "+fmt(k)+(isP(k)?" (prime)":"")+": "+fmt(n)+" × "+fmt(k)+" = "+fmt(x)+" ";
  let s;
  if(!w){let why="";if(isP(n))why=" A prime ring is new everywhere.";else if(isP(k)&&2*k>n)why=" A prime square past half-way is always new.";else if(k>=n-1)why=" The corner is always new.";s=head+"is new."+why;}
  else{const m=rule(n,k),a=m?n/m*(m-1):w,b=x/a;s=head+"is already inside: it is "+fmt(a)+" × "+fmt(b)+"."+(m?" That is "+RULE[m]+".":"");}
  if(isFF(n)){const p=n/3;if(k>=1&&k<=2*p-1)s+=" Ring "+fmt(n)+" is 3 × "+fmt(p)+(n===27?", the one ring that is not 3 × a prime and still flips cleanly":", and "+fmt(p)+" is prime")+": squares 1 to "+fmt(p-1)+" are a solid block, then from square "+fmt(p)+" on the 1/3 line to square "+fmt(2*p-1)+" just before the 2/3 line it flips on and off, every odd square new and every even one already inside. That is "+fmt(p)+" squares, "+fmt((p+1)/2)+" of them new.";}
  if(isPC(k)&&n>=2*k+1&&n<=3*k+5)s+=" Square "+fmt(k)+" is prime, so its column flips on and off going down, from ring "+fmt(2*k+1)+" on the 1/2 line to ring "+fmt(3*k+5)+" just past the 1/3 line: even rings already inside, odd rings new. That is "+fmt(k+5)+" rings in a row.";
  if(OV.ne){const y=shown(n,k),b=y.toString(2),L=b.length,w=(b.match(/1/g)||[]).length;const d=dOf(n,k);s+=(OV.org!=="left"?" Counted from "+ORG[OV.org][1]+", this square shows ring "+fmt(n)+" × "+fmt(d)+" = "+fmt(n*d)+".":"")+(OV.rot?" Its bits turned "+OV.rot+" "+(OV.rot===1?"place":"places")+" give "+fmt(y)+".":"")+" In binary "+fmt(y)+" has "+L+" bits and "+w+" ones"+(noEcho(y)?", and is not a multiple of 5: no echo.":(L%4?": echoes, "+L+" is not a multiple of 4.":w*2!==L?": echoes, not half ones.":": echoes, a multiple of 5."));}
  if(!isP(n)&&n>3){const P=primeBelow(n),Q=primeAbove(n);if(!(isP(k)&&2*k>n)){const p=primeBelow(k),q=primeAbove(k);
    if(p>=Q/2&&q<=P)s+=" It sits in the window between rings "+fmt(P)+" and "+fmt(Q)+" and squares "+fmt(p)+" and "+fmt(q)+".";}}
  return s;
}

/* ---- moving around ---- */
let drag=null;
const cv=$("view");
cv.addEventListener("pointerdown",ev=>{if(!G)return;cv.setPointerCapture(ev.pointerId);drag={x:ev.clientX,y:ev.clientY,n:V.n,k:V.k,moved:false};cv.classList.add("drag");});
cv.addEventListener("pointermove",ev=>{
  if(drag){const r=cv.getBoundingClientRect(),sx=G.Wc/r.width,dx=(ev.clientX-drag.x)*sx,dy=(ev.clientY-drag.y)*sx;
    if(Math.abs(dx)+Math.abs(dy)>4)drag.moved=true;
    if(drag.moved){V.n=Math.max(1,Math.min(MAXN,drag.n-dy/G.cs));V.k=Math.max(1,Math.min(MAXN,drag.k-dx/G.cs));redraw();}return;}
  if(ev.pointerType==="mouse"&&G){const [n,k]=at(ev);$("say").textContent=tell(n,k);}
});
const end=ev=>{if(!drag)return;cv.classList.remove("drag");if(!drag.moved&&G){const [n,k]=at(ev);if(n>=1&&k>=1&&(k<=n||OV.sq)){SEL=[n,k];$("say").textContent=tell(n,k);redraw();}}drag=null;};
cv.addEventListener("pointerup",end);cv.addEventListener("pointercancel",()=>{drag=null;cv.classList.remove("drag");});
cv.addEventListener("keydown",ev=>{const st=ev.shiftKey?10:1,mv={ArrowUp:[-st,0],ArrowDown:[st,0],ArrowLeft:[0,-st],ArrowRight:[0,st]}[ev.key];
  if(mv){ev.preventDefault();V.n=Math.max(1,Math.min(MAXN,V.n+mv[0]));V.k=Math.max(1,V.k+mv[1]);redraw();}
  if(ev.key==="+"||ev.key==="="){zoom(1);}if(ev.key==="-"){zoom(-1);}});
function zoom(d){V.z=Math.max(ZMIN,Math.min(ZOOM.length-1,V.z+d));redraw();}
$("zin").onclick=()=>zoom(1);$("zout").onclick=()=>zoom(-1);
const syncLines=()=>$("lines").setAttribute("aria-pressed",String(V.lines));
$("lines").onclick=()=>{V.lines=!V.lines;syncLines();redraw();};
const syncOv=()=>{$("ov-ne").setAttribute("aria-pressed",String(OV.ne));$("ov-edge").setAttribute("aria-pressed",String(OV.edge));$("ov-fan").setAttribute("aria-pressed",String(OV.fan));$("ov-sq").setAttribute("aria-pressed",String(OV.sq));$("ov-fm").setAttribute("aria-pressed",String(OV.fan&&OV.fm));$("ov-ff").setAttribute("aria-pressed",String(OV.ff));$("ov-pr").setAttribute("aria-pressed",String(OV.pr));$("org").value=OV.org;$("rot").value=String(OV.rot);};
const ovChanged=()=>{syncOv();legend();redraw();if(SEL)$("say").textContent=tell(SEL[0],SEL[1]);};
[["ov-ne","ne"],["ov-edge","edge"],["ov-fan","fan"],["ov-sq","sq"],["ov-ff","ff"],["ov-pr","pr"]].forEach(([id,key])=>{$(id).onclick=()=>{OV[key]=!OV[key];ovChanged();};});
$("ffnext").onclick=()=>{let n=Math.floor(V.n)+1;while(n<=MAXN&&!isFF(n))n++;if(n>MAXN)return;const p=n/3,k=Math.min(Math.max(Math.round(V.k),p),2*p-1);
  if(!OV.ff){OV.ff=true;syncOv();legend();}goTo(n,k,null,[n,k]);};
$("ov-fm").onclick=()=>{if(OV.fan&&OV.fm)OV.fm=false;else{OV.fan=true;OV.fm=true;}ovChanged();};
for(const [k,[,t]] of Object.entries(ORG)){const o=h("option",null,t,$("org"));o.value=k;}
for(let r=0;r<=7;r++){const o=h("option",null,r?r+(r===1?" place":" places"):"none",$("rot"));o.value=String(r);}
$("org").onchange=()=>{OV.org=$("org").value;ovChanged();};$("rot").onchange=()=>{OV.rot=+$("rot").value;ovChanged();};
function goTo(n,k,z,sel){V.n=Math.max(1,Math.min(MAXN,n));V.k=Math.max(1,Math.min(OV.sq?MAXN:V.n,k));if(z!=null)V.z=z;SEL=sel||null;$("gon").value=Math.round(V.n);$("gok").value=Math.round(V.k);redraw();
  if(sel)$("say").textContent=tell(sel[0],sel[1]);}
$("go").onclick=()=>{const n=Math.floor(+String($("gon").value).replace(/[^\d]/g,"")),k=Math.floor(+String($("gok").value).replace(/[^\d]/g,""));
  if(!(n>=1&&n<=MAXN)){$("status").textContent="Pick a ring from 1 to 90,000,000.";return;}
  $("status").textContent="";{const kk=k>=1?(OV.sq?Math.min(k,MAXN):Math.min(k,n)):Math.ceil(n*0.6);goTo(n,kk,null,[n,kk]);}};
["gon","gok"].forEach(id=>$(id).addEventListener("keydown",ev=>{if(ev.key==="Enter")$("go").click();}));

/* ---- modes ---- */
const LEG={plain:[["e1","new"],["e7","already inside"]],grid:[["e1","a prime ring, or a prime square past half-way"]],
  fan:[["e7","even ring, to 1/2"],["ev","ring /3, even square, to 2/3"],["ey","3/4 to 6/7"],["eg","other green"]]};
function legend(){if(!C)pal();const L=$("legend");L.textContent="";
  const add=(bg,t,cls)=>{const s=h("span",cls||null,null,L),i=h("i",null,null,s);if(bg)i.style.background=bg;s.append(t);};
  if(OV.ne)add(C.ne,"no echo"+(OV.org!=="left"?", counted from "+ORG[OV.org][1]:"")+(OV.rot?", bits turned "+OV.rot:""));
  if(OV.edge)add(C.be,OV.rot?"band edges hidden while the bits are turned":OV.org==="left"?"band edge: ring × square = a power of 2":"band edge: ring × count from "+ORG[OV.org][1]+" = a power of 2");if(OV.fan){add(C.fr,OV.fm?"the main fan lines 1/3, 1/2, 2/3, 3/4":"fan line a/(a + 1)");if(!OV.fm)add(C.fb,"a fan line that can never hold a no-echo number");}
  if(OV.pr)add(C.ff,"the primes: every prime ring and prime square, tinted purple");
  if(OV.ff){add(C.ff,"flip-flop row: ring 3 × a prime p, on and off from square p (the 1/3 line) to 2p − 1");add(C.ff,"flip-flop column: a prime square k, on and off going down from ring 2k + 1 (the 1/2 line) to 3k + 5");}
  if(V.mode==="plain"){add(C.nw,"new");add(C.in,"already inside");return;}
  if(V.mode==="grid"){add(C.nw,"a prime ring, or a prime square past half-way");add(C.fnP,"everything else, faded");return;}
  LEG.fan.forEach(([c,t])=>add(null,t,c));add(C.fnT,"new");}
[["plain","the picture"],["grid","the prime grid"],["fan","the fan"]].forEach(([m,t])=>{const b=h("button",null,t,$("modes"));b.type="button";b.dataset.m=m;
  b.addEventListener("click",()=>{V.mode=m;syncModes();legend();redraw();});});
function syncModes(){Array.from($("modes").children).forEach(c=>c.setAttribute("aria-pressed",String(c.dataset.m===V.mode)));}

/* ---- finding windows ---- */
function randomWindow(rand){
  for(let t=0;t<50;t++){
    const n=Math.floor(Math.pow(10,2.6+rand()*3.4)),P=primeBelow(n),Q=primeAbove(n+1);
    if(Q-P-1<3)continue;
    const c=Math.floor(Q/2+rand()*(0.85*P-Q/2)),p=primeBelow(c),q=primeAbove(c+1);
    if(p<Q/2||q>P||q-p-1<3)continue;
    return {P,Q,p,q};
  }
  return null;
}
function inside(w){const M=[];for(let n=w.P+1;n<w.Q;n++){const row=[];for(let k=w.p+1;k<w.q;k++)row.push(cell(n,k)?1:0);M.push(row);}return M;}
function showWindow(w,what){const cn=(w.P+w.Q)/2,ck=(w.p+w.q)/2,h2=w.Q-w.P,w2=w.q-w.p,z=h2>20||w2>20?3:4;
  goTo(cn,ck,z,[Math.round(cn),Math.round(ck)]);
  $("status").textContent=what+": rings "+fmt(w.P)+" to "+fmt(w.Q)+", squares "+fmt(w.p)+" to "+fmt(w.q)+". Copy a link to keep it.";}
$("rwin").onclick=()=>{const w=randomWindow(Math.random);if(w)showWindow(w,"A window");};
$("rsym").onclick=()=>{
  const b=$("rsym");b.disabled=true;$("status").textContent="Looking for a mirror-symmetric shape...";let tries=0;
  const step=()=>{
    for(let i=0;i<150;i++){tries++;const w=randomWindow(Math.random);if(!w)continue;
      if(w.Q-w.P-1<4||w.q-w.p-1<4)continue;const M=inside(w);const tot=M.length*M[0].length;let g=0;M.forEach(r=>r.forEach(v=>g+=v));
      if(g<0.15*tot||g>0.6*tot)continue;
      if(M.every(r=>r.every((v,j)=>v===r[r.length-1-j]))){b.disabled=false;showWindow(w,"A symmetric shape, found after "+fmt(tries)+" windows");return;}}
    if(tries<12000)setTimeout(step,0);else{b.disabled=false;$("status").textContent="Nothing symmetric in "+fmt(tries)+" windows this time. Try again.";}
  };step();};

/* ---- places ---- */
[["the record gap of 18",532,300,4],["the hipbones",266,144,5],["a perfect vertebra at ring 125,426",125426,71064,5],["one of ten vertebrae on ring 1,990,223",1990226,1047276,3],["a face",9970,7016,5],["a space invader",10864,7250,5],
 ["someone cheering",11956,9130,5],["the one H",5781,4444,5],["a clean pi",4731,3316,5],["woven motifs",4278,2640,3],["the gap of 34",1344,897,3],["ring one million",1000000,620000,2],["where square 3,850 becomes the primes",14822550,3850,2],["ring 3 × 17,203 flipping on and off",51609,17210,4]]
 .forEach(([t,n,k,z])=>{const b=h("button",null,t,$("places"));b.type="button";b.className="act";b.onclick=()=>{goTo(n,k,z,[n,k]);$("status").textContent="";$("view").scrollIntoView({behavior:"smooth",block:"center"});};});

/* ---- notable finds: windows between primes, drawn live ---- */
const FINDS=[["the hipbones",263,269,139,149],["a face",9967,9973,7013,7019],["another face",3691,3697,2713,2719],["a space invader",10861,10867,7247,7253],
 ["someone cheering",11953,11959,9127,9133],["a viewfinder",8963,8969,6911,6917],["the one H",5779,5783,4441,4447],["the one I",10847,10853,8233,8237],
 ["the one X",7207,7211,6361,6367],
 ["a perfect pinwheel",254141,254147,200017,200023,"ring 254,142, square 200,018","the ancient swastika shape, exact with a full border; the first one past half-way"],
 ["a perfect chessboard",49375,49379,30325,30329,"ring 49,375, square 30,325","5 by 5 squares, alternating one by one: the first past half-way. No 1 by 1 chessboard bigger than 5 by 5 has turned up to ring 4,900,000"],
 ["glyph 93, perfect",2032046,2032054,1717405,1717413,"ring 2,032,047, square 1,717,406","the first painted glyph found perfect anywhere: its exact 7 by 7 shape with a full orange border. Nothing was perfect before ring 2,000,000"],
 ["glyph 89, perfect",2137719,2137727,1493831,1493839,"ring 2,137,720, square 1,493,832","the first perfect copy of glyph 89: its exact 7 by 7 shape with a full orange border"],
 ["glyph 88, perfect",2268389,2268397,1379813,1379821,"ring 2,268,390, square 1,379,814","the first perfect copy of glyph 88: its exact 7 by 7 shape with a full orange border"],
 ["glyph 30, perfect",3837545,3837553,3072473,3072481,"ring 3,837,546, square 3,072,474","the first perfect copy of glyph 30: its exact 7 by 7 shape with a full orange border"],
 ["glyph 92, perfect",4331996,4332004,4084721,4084729,"ring 4,331,997, square 4,084,722","the first perfect copy of glyph 92: its exact 7 by 7 shape with a full orange border"],
 ["glyph 98, perfect",4439509,4439517,3021506,3021514,"ring 4,439,510, square 3,021,507","the first perfect copy of glyph 98: its exact 7 by 7 shape with a full orange border"],
 ["glyph 37, perfect",4797599,4797607,4012863,4012871,"ring 4,797,600, square 4,012,864","the first perfect copy of glyph 37: its exact 7 by 7 shape with a full orange border"]];
const findCanvases=[];
function drawFind(cv,P,Q,p,q){
  if(!C)pal();const rows=Q-P+1,cols=q-p+1,S=112,r=Math.min(window.devicePixelRatio||1,3),cs=Math.floor(S*r/Math.max(rows,cols));
  cv.width=cols*cs;cv.height=rows*cs;const g=cv.getContext("2d");g.fillStyle=C.panel;g.fillRect(0,0,cv.width,cv.height);
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const n=P+i,k=p+j;if(k>n)continue;g.fillStyle=cell(n,k)===0?C.nw:C.in;g.fillRect(j*cs,i*cs,cs,cs);}
  cv.style.width=(cols>=rows?112:Math.round(112*cols/rows))+"px";cv.style.height=(rows>=cols?112:Math.round(112*rows/cols))+"px";
}
FINDS.forEach(([t,P,Q,p,q,where,note])=>{
  const b=h("button","find",null,$("finds"));b.type="button";const th=h("span","thumb",null,b),cv=h("canvas",null,null,th);cv.setAttribute("aria-hidden","true");
  const loc=where||("rings "+fmt(P)+" to "+fmt(Q)+", squares "+fmt(p)+" to "+fmt(q));
  h("b",null,t,b);h("span",null,loc,b);
  findCanvases.push([cv,P,Q,p,q]);
  b.onclick=()=>{const cn=Math.round((P+Q)/2),ck=Math.round((p+q)/2);goTo(cn,ck,(Q-P>14||q-p>14)?4:5,[cn,ck]);
    $("status").textContent=t+": "+loc+(note?". "+note.charAt(0).toUpperCase()+note.slice(1):"")+".";$("view").scrollIntoView({behavior:"smooth",block:"center"});};
});
const drawFinds=()=>findCanvases.forEach(([cv,P,Q,p,q])=>drawFind(cv,P,Q,p,q));

/* ---- save and share ---- */
$("save").onclick=()=>{
  const src=$("view"),r=src.width/G.Wc,out=document.createElement("canvas"),foot=Math.round(46*r);out.width=src.width;out.height=src.height+foot;
  const g=out.getContext("2d");g.fillStyle=C.panel;g.fillRect(0,0,out.width,out.height);g.drawImage(src,0,0);
  g.fillStyle=C.fg;g.font=Math.round(13*r)+"px 'IBM Plex Mono',monospace";g.textBaseline="middle";
  g.fillText("The Prime Projections · rings "+fmt(G.n0)+" to "+fmt(G.n0+G.rows-1)+", squares "+fmt(G.k0)+" to "+fmt(G.k0+G.cols-1),Math.round(14*r),src.height+foot/2);
  out.toBlob(b=>{const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="projection-ring-"+Math.round(V.n)+"-square-"+Math.round(V.k)+".png";document.body.appendChild(a);a.click();
    setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1000);});
  $("status").textContent="Saved as a picture.";};
$("link").onclick=()=>{history.replaceState(null,"",hashOf());const u=location.href;
  (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>{$("status").textContent="Link copied.";},()=>{$("status").textContent="Link: "+u;});};

/* ---- start ---- */
readHash();
PRESETS.forEach(([t],i)=>{const o=h("option",null,t,$("palette"));o.value=i;});
$("palette").value=V.c;$("palette").addEventListener("change",()=>{V.c=+$("palette").value;pal();legend();redraw();drawFinds();});
syncModes();syncLines();syncOv();legend();drawFinds();$("gon").value=Math.round(V.n);$("gok").value=Math.round(V.k);draw();
let rt;window.addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(draw,150);});
matchMedia("(prefers-color-scheme: light)").addEventListener("change",()=>{pal();legend();draw();drawFinds();});
})();

/* ---- the bands with the gaps closed: one row per no-echo band, every pixel an exact count ---- */
(function(){
"use strict";
const $=id=>document.getElementById(id),fmt=n=>Math.round(n).toLocaleString("en-US");
const ROWS=[4,8,12,16,20,24,28,32,36,40],cv=$("closed");if(!cv)return;
// T[r][j][res]: r-bit strings (leading zeros allowed) with j ones whose value leaves res when divided by 5
const T=[];for(let r=0;r<=40;r++){T.push([]);for(let j=0;j<=40;j++)T[r].push([0,0,0,0,0]);}
T[0][0][0]=1;
for(let r=1;r<=40;r++){const p=Math.pow(2,r-1)%5;   // the new top bit is worth 2^(r-1)
  for(let j=0;j<=r;j++)for(let res=0;res<5;res++){let c=T[r-1][j][res];if(j>0)c+=T[r-1][j-1][(res-p+5)%5];T[r][j][res]=c;}}
const P5=[];for(let r=0;r<=41;r++)P5.push(Math.pow(2,r)%5);
// how many v in [0, X) (X at most 2^L, v read as L bits) have exactly L/2 ones and are not multiples of 5.
// For 2^(L-1) <= a < b <= 2^L, count(b) - count(a) is the no-echo numbers in [a, b): they all have L bits.
function count(X,L){const w=L/2;let cnt=0,ones=0,pre=0;   // pre: the bits above, mod 5
  if(X>=Math.pow(2,L)){for(let res=1;res<5;res++)cnt+=T[L][w][res];return cnt;}   // every L-bit string
  for(let b=L-1;b>=0;b--){
    if(Math.floor(X/Math.pow(2,b))%2===1){   // put a 0 here, let the b bits below run free
      const need=w-ones;if(need>=0&&need<=b){const hi=(pre*P5[b+1])%5;for(let res=0;res<5;res++)if((hi+res)%5!==0)cnt+=T[b][need][res];}
      ones++;pre=(pre*2+1)%5;if(ones>w)break;}
    else pre=(pre*2)%5;}
  return cnt;}
function gold(a,b,L){return count(b,L)-count(a,L);}   // no-echo numbers in [a, b)
const css=k=>getComputedStyle(document.documentElement).getPropertyValue(k).trim();
let SC="row",PIX=null;
function draw(){const C2={ne:css("--ne"),panel:css("--panel"),fg:css("--fg"),muted:css("--muted"),line:css("--line")};
  const W=Math.max(300,cv.parentElement.clientWidth||800),nar=W<560,lab=nar?62:104,rowH=34,H=ROWS.length*rowH+30,r=Math.min(window.devicePixelRatio||1,2);
  cv.width=W*r;cv.height=H*r;cv.style.width=W+"px";cv.style.height=H+"px";const g=cv.getContext("2d");g.setTransform(r,0,0,r,0,0);
  g.fillStyle=C2.panel;g.fillRect(0,0,W,H);const PW=W-lab-12;PIX=[];let gmax=0;
  const D=ROWS.map(L=>{const base=Math.pow(2,L-1),row=[];
    for(let i=0;i<PW;i++){let a=Math.ceil(base+base*i/PW),b=Math.ceil(base+base*(i+1)/PW);if(b<=a){a=Math.floor(base+base*(i+0.5)/PW);b=a+1;}
      const c=gold(a,b,L),f=c/(b-a);row.push([a,b,c,f]);if(f>gmax)gmax=f;}
    return row;});
  const rgb=(css("--ne").match(/[0-9a-f]{2}/gi)||["f4","c8","6a"]).map(x=>parseInt(x,16));
  D.forEach((row,ri)=>{const L=ROWS[ri],y=ri*rowH+6,mx=SC==="row"?Math.max(...row.map(p=>p[3]))||1:gmax||1;
    g.fillStyle=C2.fg;g.font="500 12px 'IBM Plex Mono',monospace";g.textAlign="right";g.textBaseline="middle";g.fillText(L+" bits",lab-12,y+rowH/2-2);
    for(let i=0;i<PW;i++){const f=row[i][3]/mx;g.fillStyle=`rgba(${rgb[0]},${rgb[1]},${rgb[2]},${Math.min(1,f).toFixed(3)})`;g.fillRect(lab+i,y,1.02,rowH-6);}
    PIX.push({L,y,row,PW,lab,rowH});});
  g.fillStyle=C2.muted;g.font="12px 'IBM Plex Mono',monospace";g.textAlign="left";g.fillText(nar?"2^(L-1)":"start of the band, 2^(L-1)",lab,H-12);g.textAlign="right";g.fillText(nar?"2^L":"end of the band, 2^L",lab+PW,H-12);}
function read(ev){if(!PIX)return;const b=cv.getBoundingClientRect(),x=(ev.clientX-b.left),y=(ev.clientY-b.top);
  const R=PIX.find(p=>y>=p.y&&y<p.y+p.rowH);if(!R){return;}const i=Math.floor(x-R.lab);if(i<0||i>=R.PW)return;const [a,bb,c]=R.row[i];
  const tot=R.row.reduce((s,p)=>s+p[2],0),band=Math.pow(2,R.L-1);
  $("cgsay").textContent=`${R.L}-bit band (${fmt(band)} to ${fmt(2*band-1)}): this pixel covers ${fmt(a)} to ${fmt(bb-1)}, ${fmt(c)} of its ${fmt(bb-a)} numbers have no echo (${(100*c/(bb-a)).toFixed(1)}%). The whole band: ${fmt(tot)} of ${fmt(band)} (${(100*tot/band).toFixed(1)}%).`;}
cv.addEventListener("pointermove",read);cv.addEventListener("pointerdown",read);
$("cgscale").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{SC=b.dataset.k;$("cgscale").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));draw();}));
let raf2=0;const again=()=>{cancelAnimationFrame(raf2);raf2=requestAnimationFrame(draw);};
if("ResizeObserver" in window)new ResizeObserver(again).observe(cv.parentElement);else window.addEventListener("resize",again);
new MutationObserver(again).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
if(window.matchMedia)matchMedia("(prefers-color-scheme: dark)").addEventListener("change",again);
draw();
})();
