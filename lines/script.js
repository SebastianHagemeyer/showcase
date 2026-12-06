// How Long the Lines Are: how far each column and each ring of the prime projections runs new.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}

/* ---- every ring to 1,600: NEW[n][k-1] is 1 when n x k is nowhere in the smaller table ---- */
const MAX=1600,seen=new Uint8Array(MAX*MAX+1),NEW=[null];
for(let n=1;n<=MAX;n++){const a=new Uint8Array(n);for(let k=1;k<=n;k++)a[k-1]=seen[n*k]?0:1;for(let k=1;k<=n;k++)seen[n*k]=1;NEW.push(a);}
const isP=new Uint8Array(MAX*2+2).fill(1);isP[0]=isP[1]=0;for(let p=2;p*p<=MAX*2+1;p++)if(isP[p])for(let q=p*p;q<=MAX*2+1;q+=p)isP[q]=0;

/* the squarest split d x e (d <= e), and where each line stops */
function split(x){let d=Math.floor(Math.sqrt(x));while(d*d>x)d--;while((d+1)*(d+1)<=x)d++;while(x%d)d--;return [d,x/d];}
const COLSTOP=new Int32Array(MAX+1),ROWSTOP=new Int32Array(MAX+1);   // first green ring / first green square
for(let x=1;x<=MAX;x++){const [d,e]=split(x);COLSTOP[x]=(d+1)*(e+1);ROWSTOP[x]=(d-1)*(e-1);}
function divs(x){const s=[],b=[];for(let d=1;d*d<=x;d++)if(x%d===0){s.push(d);if(d*d!==x)b.push(x/d);}return s.concat(b.reverse());}
function grids(n,k){const out=[];for(const g of divs(n)){const hh=n/g;for(const i of divs(k)){if(i>=hh)continue;const j=k/i;if(j<g)out.push([g,hh,i,j]);}}return out;}

/* ---- colours from the page ---- */
const hex=v=>{const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(v.trim())||[0,"80","80","80"];return [parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16)];};
const mix=(a,b,t)=>a.map((v,i)=>Math.round(b[i]+(v-b[i])*t));
function pal(){const c=getComputedStyle(document.documentElement),g=k=>hex(c.getPropertyValue(k));
  const P={lo:g("--lo"),lg:g("--lg"),edge:g("--edge"),panel:g("--panel"),fg:g("--fg"),muted:g("--muted"),line:g("--line")};
  P.faintNew=mix(P.lo,P.panel,0.16);P.faintOld=mix(P.lg,P.panel,0.16);return P;}
const rgb=c=>"rgb("+c.join(",")+")";

/* ---------- the picture ---------- */
let MODE="cols",TS=240;
function colour(n,k,C){
  const nw=NEW[n][k-1];
  if(MODE==="plain")return nw?C.lo:C.lg;
  const inRun=MODE==="cols"?n<COLSTOP[k]:k>ROWSTOP[n];
  return inRun?C.lo:(nw?C.faintNew:C.faintOld);
}
const LEG={plain:[["e1","new"],["e7","already inside"]],
  cols:[["e1","a column's unbroken run from the diagonal"]],
  rows:[["e1","a ring's unbroken run from the corner"]]};
function legend(){const L=$("legend");L.textContent="";LEG[MODE].forEach(([c,t])=>{const s=h("span",c,null,L);h("i",null,null,s);s.append(t);});
  if(MODE!=="plain"){const s=h("span",null,null,L);h("i","faint",null,s);s.append("everything else, faded");}}
function pic(){
  const C=pal(),cv=$("pic"),px=Math.max(1,Math.floor(800/TS)),S=TS*px;cv.width=cv.height=S;
  const g=cv.getContext("2d"),img=g.createImageData(S,S),d=img.data;
  for(let i=0;i<d.length;i+=4){d[i]=C.panel[0];d[i+1]=C.panel[1];d[i+2]=C.panel[2];d[i+3]=255;}
  for(let n=1;n<=TS;n++)for(let k=1;k<=n;k++){const c=colour(n,k,C);
    for(let y=(n-1)*px;y<n*px;y++){let o=(y*S+(k-1)*px)*4;for(let x=0;x<px;x++,o+=4){d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];}}}
  g.putImageData(img,0,0);
  if(MODE!=="plain"){g.save();g.strokeStyle=rgb(C.fg);g.globalAlpha=.55;g.lineWidth=Math.max(1,px/2);g.setLineDash([6,6]);
    g.font="500 "+Math.round(S/50)+"px 'IBM Plex Mono',monospace";g.fillStyle=rgb(C.fg);g.textAlign="center";
    [[1,2],[2,3],[3,4],[4,5]].forEach(([a,b])=>{g.beginPath();g.moveTo(0,0);g.lineTo(S*a/b,S);g.stroke();g.globalAlpha=.9;g.fillText(a+"/"+b,S*a/b-S/60,S-S/60);g.globalAlpha=.55;});
    g.restore();}
  cv.classList.add("px");legend();
  $("picsay").textContent="Rings 1 to "+fmt(TS)+". Move over the picture to read off a square; tap it to measure that line below.";
}
function lineText(n,k){
  const cs=COLSTOP[k],rs=ROWSTOP[n];
  return " Column "+fmt(k)+" runs new to ring "+fmt(cs-1)+". Ring "+fmt(n)+(rs<=0?" is new all the way across.":" runs new from the corner down to square "+fmt(rs+1)+".");
}
function tell(n,k){
  const x=n*k,head="Ring "+fmt(n)+(isP[n]?" (prime)":"")+", square "+fmt(k)+(isP[k]?" (prime)":"")+": "+fmt(n)+" × "+fmt(k)+" = "+fmt(x)+" ";
  if(NEW[n][k-1])return head+"is new."+lineText(n,k);
  const G=grids(n,k)[0],[g,hh,i,j]=G;
  return head+"is "+fmt(g*i)+" × "+fmt(hh*j)+", already inside."+lineText(n,k);
}
function cellAt(cv,ev,rings){const r=cv.getBoundingClientRect(),fx=(ev.clientX-r.left)/r.width,fy=(ev.clientY-r.top)/r.height;
  return [Math.min(rings,Math.max(1,Math.floor(fy*rings)+1)),Math.min(rings,Math.max(1,Math.floor(fx*rings)+1))];}
[120,240,400].forEach(n=>{const b=h("button",null,fmt(n),$("sizes"));b.type="button";b.setAttribute("aria-pressed",String(n===TS));
  b.addEventListener("click",()=>{TS=n;Array.from($("sizes").children).forEach(c=>c.setAttribute("aria-pressed",String(c===b)));pic();});});
[["cols","the columns"],["rows","the rings"],["plain","the picture"]].forEach(([m,t])=>{const b=h("button",null,t,$("modes"));b.type="button";b.setAttribute("aria-pressed",String(m===MODE));
  b.addEventListener("click",()=>{MODE=m;Array.from($("modes").children).forEach(c=>c.setAttribute("aria-pressed",String(c===b)));pic();});});
$("pic").addEventListener("mousemove",ev=>{const [n,k]=cellAt($("pic"),ev,TS);if(k<=n)$("picsay").textContent=tell(n,k);});
$("pic").addEventListener("click",ev=>{const [n,k]=cellAt($("pic"),ev,TS);if(k>n)return;$("picsay").textContent=tell(n,k);
  if(MODE==="rows")setOne("row",n);else setOne("col",Math.max(2,Math.min(400,k)));
  $("gn").value=n;$("gk").value=k;gridBox();});

/* ---------- the 2 x 2 grid ---------- */
function gridEl(el,G,n,k,note){
  el.textContent="";
  if(!G){const p=h("div","g22 none",null,el);p.textContent=note;return;}
  const [g,hh,i,j]=G,w=h("div","g22",null,el);
  const cell=(v,c)=>h("span","c "+c,fmt(v),w),eq=t=>h("span","eq",t,w);
  cell(g,"n");cell(hh,"n");eq("× → "+fmt(n)+", the ring");
  cell(i,"k");cell(j,"k");eq("× → "+fmt(k)+", the square");
  h("span","dn","↓",w);h("span","dn","↓",w);eq("");
  cell(g*i,"ab");cell(hh*j,"ab");eq("both below "+fmt(n));
}
function best(n,k){const all=grids(n,k);let b=null,bd=Infinity;all.forEach(G=>{const d=Math.abs(G[0]*G[2]-G[1]*G[3]);if(d<bd){bd=d;b=G;}});return [b,all.length];}
function gridBox(){
  let n=Math.round(+$("gn").value)||1,k=Math.round(+$("gk").value)||1;n=Math.min(MAX,Math.max(1,n));k=Math.min(n,Math.max(1,k));
  const [G,cnt]=best(n,k),x=n*k;
  if(!G){gridEl($("gbox"),null,n,k,"No grid fits.");
    $("gsay").textContent="Ring "+fmt(n)+", square "+fmt(k)+": "+fmt(x)+" is new. Every way of splitting "+fmt(n)+" and "+fmt(k)+" breaks one of the two rules"+(isP[n]?" (a prime ring only splits as 1 × "+fmt(n)+", so nothing fits).":".");return;}
  gridEl($("gbox"),G,n,k);
  $("gsay").textContent="Ring "+fmt(n)+", square "+fmt(k)+": "+fmt(n)+" × "+fmt(k)+" = "+fmt(G[0]*G[2])+" × "+fmt(G[1]*G[3])+" = "+fmt(x)+", already inside. "+
    (cnt>1?cnt+" grids fit this square; this is the one with the closest pair.":"This is the only grid that fits.");
}
$("gn").addEventListener("input",gridBox);$("gk").addEventListener("input",gridBox);

/* ---------- one line at a time ---------- */
const ONE={kind:"col",v:12};
const EX={col:[12,36,97,98,100,101],row:[36,60,97,98,210]};
function setOne(kind,v){ONE.kind=kind;ONE.v=v;kindChips();$("onev").value=v;strip();}
function kindChips(){const K=$("kind");K.textContent="";[["col","a column"],["row","a ring"]].forEach(([m,t])=>{const b=h("button",null,t,K);b.type="button";b.setAttribute("aria-pressed",String(m===ONE.kind));
    b.addEventListener("click",()=>{if(ONE.kind===m)return;setOne(m,m==="col"?12:36);});});
  const E=$("ex");E.textContent="";EX[ONE.kind].forEach(v=>{const b=h("button",null,fmt(v),E);b.type="button";b.setAttribute("aria-pressed",String(v===ONE.v));b.addEventListener("click",()=>setOne(ONE.kind,v));});
  $("onelab").textContent=ONE.kind==="col"?"Column":"Ring";$("onev").max=ONE.kind==="col"?400:MAX;$("onev").min=2;}
$("onev").addEventListener("input",e=>{let v=Math.round(+e.target.value);const hi=ONE.kind==="col"?400:MAX;if(!(v>=2&&v<=hi))return;ONE.v=v;kindChips();strip();});
let SGEO=null;
function strip(){
  const C=pal(),cv=$("strip"),W=Math.max(280,cv.parentElement.clientWidth-24),H=96,r=Math.min(window.devicePixelRatio||1,2);
  cv.width=W*r;cv.height=H*r;cv.style.maxWidth=W+"px";const g=cv.getContext("2d");g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,W,H);
  const v=ONE.v,isCol=ONE.kind==="col";let from,to,runA,runB,stop;
  if(isCol){from=v;stop=COLSTOP[v];to=Math.min(MAX,Math.max((isP[v]?8:4)*v,stop+3));runA=v;runB=stop-1;}
  else{from=1;to=v;stop=ROWSTOP[v];runA=Math.max(1,stop+1);runB=v;}
  const cells=to-from+1,L=6,R=6,cw=(W-L-R)/cells,y0=34,ch=26;SGEO={from,cells,cw,L,isCol,v};
  for(let t=0;t<cells;t++){const a=from+t,nw=isCol?NEW[a][v-1]:NEW[v][a-1];g.fillStyle=rgb(nw?C.lo:C.lg);
    g.fillRect(L+t*cw,y0,Math.max(cw-(cw>5?1:0),.6),ch);}
  // the run bracket
  const xa=L+(runA-from)*cw,xb=L+(runB-from+1)*cw;g.strokeStyle=rgb(C.fg);g.lineWidth=1.5;
  g.beginPath();g.moveTo(xa,y0-6);g.lineTo(xa,y0-12);g.lineTo(xb,y0-12);g.lineTo(xb,y0-6);g.stroke();
  const runLen=runB-runA+1,lab=fmt(runLen)+(isCol?" rings new":" squares new");g.font="500 12px 'IBM Plex Mono',monospace";g.fillStyle=rgb(C.fg);
  g.textAlign="center";g.textBaseline="bottom";g.fillText(lab,Math.min(W-g.measureText(lab).width/2-2,Math.max(g.measureText(lab).width/2+2,(xa+xb)/2)),y0-15);
  // the stop square
  const sIdx=isCol?stop-from:stop-from;if(stop>=from&&stop<=to&&(isCol||stop>=1)){g.lineWidth=2;g.strokeRect(L+sIdx*cw-1,y0-2,Math.max(cw,3)+1,ch+4);}
  // ticks: multiples of a column, ends of the strip
  g.textBaseline="top";g.font="400 11px 'IBM Plex Mono',monospace";g.fillStyle=rgb(C.muted);g.strokeStyle=rgb(C.muted);g.lineWidth=1;
  const tick=(a,t)=>{const x=L+(a-from+.5)*cw;g.beginPath();g.moveTo(x,y0+ch+3);g.lineTo(x,y0+ch+9);g.stroke();g.fillText(t,Math.min(W-14,Math.max(14,x)),y0+ch+12);};
  if(isCol){tick(from,fmt(from));[2,3,5,7].forEach(m=>{if(m*v<=to&&m*v>from)tick(m*v,m+"×");});}
  else{tick(1,"1");tick(v,fmt(v));}
  // words
  const [d,e]=split(v);let t;
  if(isCol){
    t=isP[v]?"Column "+fmt(v)+" is prime, so its only split is 1 × "+fmt(v)+". It runs new for 1 + "+fmt(v)+" + 1 = "+fmt(v+2)+" rings, "+fmt(v)+" to "+fmt(2*v+1)+", and stops at ring 2 × "+fmt(v+1)+" = "+fmt(stop)+". Past that it is dotted: a ring stays new when its largest factor other than itself is "+fmt(v)+" or less, so the dots thin out at 2×, 3×, 5× and 7×."
      :"Column "+fmt(v)+". Its squarest split is "+fmt(d)+" × "+fmt(e)+", so it runs new for "+fmt(d)+" + "+fmt(e)+" + 1 = "+fmt(d+e+1)+" rings, "+fmt(v)+" to "+fmt(stop-1)+", and stops at ring "+fmt(d+1)+" × "+fmt(e+1)+" = "+fmt(stop)+".";
    gridEl($("onegrid"),[e+1,d+1,d,e],stop,v);
  }else{
    if(isP[v]){t="Ring "+fmt(v)+" is prime, so its only split is 1 × "+fmt(v)+". It runs new from the corner for 1 + "+fmt(v)+" − 1 = "+fmt(v)+" squares: the whole ring. It never stops.";
      gridEl($("onegrid"),null,v,0,"No square in ring "+fmt(v)+" has a grid: the only split is 1 × "+fmt(v)+", and nothing is smaller than 1.");}
    else{t="Ring "+fmt(v)+". Its squarest split is "+fmt(d)+" × "+fmt(e)+", so it runs new from the corner for "+fmt(d)+" + "+fmt(e)+" − 1 = "+fmt(d+e-1)+" squares, "+fmt(v)+" down to "+fmt(stop+1)+", and stops at square "+fmt(d-1)+" × "+fmt(e-1)+" = "+fmt(stop)+".";
      gridEl($("onegrid"),[e,d,d-1,e-1],v,stop);}
  }
  $("onesay").textContent=t;
}
$("strip").addEventListener("mousemove",ev=>{if(!SGEO)return;const r=$("strip").getBoundingClientRect(),W=r.width,{from,cells,cw,L,isCol,v}=SGEO;
  const t=Math.floor(((ev.clientX-r.left)*(parseFloat($("strip").style.maxWidth)/W)-L)/cw);if(t<0||t>=cells)return;const a=from+t;
  $("onesay").textContent=isCol?tell(a,v):tell(v,a);});
$("strip").addEventListener("mouseleave",strip);

/* ---------- Sophie Germain endings ---------- */
for(let p=2;p<800;p++)if(isP[p]&&isP[2*p+1])h("span","sg",p+" → "+(2*p+1),$("sg"));

kindChips();pic();strip();gridBox();
let rt;window.addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(strip,150);});
matchMedia("(prefers-color-scheme: light)").addEventListener("change",()=>{pic();strip();});
})();
