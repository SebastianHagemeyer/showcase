// The Prime Projections: the rings of the times table, and the primes cast across them.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}

/* ---- every ring to 1,600: NEW[n][k-1] is 1 when n x k is nowhere in the smaller table ---- */
const MAX=1600,seen=new Uint8Array(MAX*MAX+1),NEW=[null];
for(let n=1;n<=MAX;n++){const a=new Uint8Array(n);for(let k=1;k<=n;k++)a[k-1]=seen[n*k]?0:1;for(let k=1;k<=n;k++)seen[n*k]=1;NEW.push(a);}
const isP=new Uint8Array(MAX+1).fill(1);isP[0]=isP[1]=0;for(let p=2;p*p<=MAX;p++)if(isP[p])for(let q=p*p;q<=MAX;q+=p)isP[q]=0;
function rule(n,k){for(let m=2;m<=7;m++)if(n%m===0&&k%(m-1)===0&&k*m<(m-1)*n)return m;return 0;}
const RULE={2:"the half rule: an even ring stays green to 1/2",3:"the 2/3 rule: a ring divisible by 3, on an even square",4:"the 3/4 rule",5:"the 4/5 rule",6:"the 5/6 rule",7:"the 6/7 rule"};
function factor(n,k){const x=n*k;for(let a=n-1;a*(n-1)>=x;a--)if(x%a===0&&x/a<=n-1)return [a,x/a];return null;}

/* ---- colours from the page ---- */
const hex=v=>{const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(v.trim())||[0,"80","80","80"];return [parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16)];};
const mix=(a,b,t)=>a.map((v,i)=>Math.round(b[i]+(v-b[i])*t));
function pal(){const c=getComputedStyle(document.documentElement),g=k=>hex(c.getPropertyValue(k));
  const P={lo:g("--lo"),lg:g("--lg"),lv:g("--lv"),ly:g("--ly"),edge:g("--edge"),panel:g("--panel"),fg:g("--fg"),line:g("--line")};
  P.faintNew=mix(P.lo,P.panel,0.18);P.faintOld=mix(P.lg,P.panel,0.18);return P;}
let MODE="plain",TS=800;
function colour(n,k,C,mode){
  const nw=NEW[n][k-1];
  if(mode==="plain")return nw?C.lo:C.lg;
  if(mode==="grid"){return (isP[n]||(isP[k]&&2*k>n))?C.lo:(nw?C.faintNew:C.faintOld);}
  if(nw)return C.faintNew;const m=rule(n,k);return m===2?C.lg:m===3?C.lv:m>=4?C.ly:C.edge;
}
function paint(cv,rings,px,mode,C){
  const S=rings*px;cv.width=cv.height=S;const g=cv.getContext("2d"),img=g.createImageData(S,S),d=img.data;
  for(let i=0;i<d.length;i+=4){d[i]=C.panel[0];d[i+1]=C.panel[1];d[i+2]=C.panel[2];d[i+3]=255;}
  for(let n=1;n<=rings;n++)for(let k=1;k<=n;k++){const c=colour(n,k,C,mode);
    for(let y=(n-1)*px;y<n*px;y++){let o=(y*S+(k-1)*px)*4;for(let x=0;x<px;x++,o+=4){d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];}}}
  g.putImageData(img,0,0);
}
function tell(n,k){
  if(k>n)return "Ring "+fmt(n)+" has only "+fmt(n)+" squares.";
  const x=n*k,head="Ring "+fmt(n)+(isP[n]?" (prime)":"")+", square "+fmt(k)+(isP[k]?" (prime)":"")+": "+fmt(n)+" × "+fmt(k)+" = "+fmt(x)+" ";
  if(NEW[n][k-1]){let why="";if(isP[n])why=" A prime ring is new everywhere.";else if(isP[k]&&2*k>n)why=" A prime square past half-way is always new.";else if(k>=n-1)why=" The corner is always new.";return head+"is new."+why;}
  const m=rule(n,k),f=m?[n/m*(m-1),k/(m-1)*m]:factor(n,k);
  return head+"is already inside: it is "+fmt(f[0])+" × "+fmt(f[1])+"."+(m?" That is "+RULE[m]+".":"");
}
function cellAt(cv,ev,rings,off){const r=cv.getBoundingClientRect(),p=ev.touches?ev.touches[0]:ev,
  fx=(p.clientX-r.left)/r.width,fy=(p.clientY-r.top)/r.height;return off?off(fx,fy):[Math.min(rings,Math.max(1,Math.floor(fy*rings)+1)),Math.min(rings,Math.max(1,Math.floor(fx*rings)+1))];}

/* ---------- the picture ---------- */
const LEG={plain:[["e1","new"],["e7","already inside"]],
  grid:[["e1","a prime ring, or a prime square past half-way"],["",""]],
  fan:[["e7","even ring, to 1/2"],["ev","ring /3, even square, to 2/3"],["ey","3/4 to 6/7"],["eg","other green"]]};
function legend(){const L=$("legend");L.textContent="";LEG[MODE].forEach(([c,t])=>{if(!t)return;const s=h("span",c,null,L);h("i",null,null,s);s.append(t);});
  if(MODE!=="plain"){const s=h("span",null,null,L);h("i","faint",null,s);s.append(MODE==="grid"?"everything else, faded":"new");}}
function pic(){const C=pal(),cv=$("pic"),px=TS<=800?Math.floor(800/TS):1;paint(cv,TS,px,MODE,C);cv.classList.toggle("px",TS<=800);legend();
  $("picsay").textContent="Rings 1 to "+fmt(TS)+". Move over the picture to read off a square; tap it to look closer.";}
[200,400,800,1600].forEach(n=>{const b=h("button",null,fmt(n),$("sizes"));b.type="button";b.setAttribute("aria-pressed",String(n===TS));
  b.addEventListener("click",()=>{TS=n;Array.from($("sizes").children).forEach(c=>c.setAttribute("aria-pressed",String(c===b)));pic();});});
[["plain","the picture"],["grid","the prime grid"],["fan","the fan"]].forEach(([m,t])=>{const b=h("button",null,t,$("modes"));b.type="button";b.setAttribute("aria-pressed",String(m===MODE));
  b.addEventListener("click",()=>{MODE=m;Array.from($("modes").children).forEach(c=>c.setAttribute("aria-pressed",String(c===b)));pic();lens();});});
$("pic").addEventListener("mousemove",ev=>{const [n,k]=cellAt($("pic"),ev,TS);$("picsay").textContent=tell(n,k);});
$("pic").addEventListener("click",ev=>{const [n,k]=cellAt($("pic"),ev,TS);LC=[n,k];lens();});

/* ---------- up close ---------- */
let LC=[532,300],LGEO=null;
function lens(){
  const cv=$("lens"),C=pal(),wrap=cv.parentElement,cells=(wrap.clientWidth||560)<460?30:44,M=44,cs=Math.max(6,Math.floor(((wrap.clientWidth||560)-16-M)/cells));
  const W=M+cells*cs+4,H=M+cells*cs+4,r=Math.min(window.devicePixelRatio||1,2);cv.width=W*r;cv.height=H*r;cv.style.maxWidth=W+"px";
  const g=cv.getContext("2d");g.setTransform(r,0,0,r,0,0);g.fillStyle="rgb("+C.panel+")";g.fillRect(0,0,W,H);
  const r0=Math.min(MAX-cells+1,Math.max(1,LC[0]-(cells>>1))),c0=Math.min(MAX-cells+1,Math.max(1,LC[1]-(cells>>1)));LGEO={r0,c0,cells,cs,M};
  for(let i=0;i<cells;i++)for(let j=0;j<cells;j++){const n=r0+i,k=c0+j;if(k>n)continue;const c=colour(n,k,C,MODE);
    g.fillStyle="rgb("+c+")";g.fillRect(M+j*cs,M+i*cs,cs-(cs>7?1:0),cs-(cs>7?1:0));}
  g.font="500 10px 'IBM Plex Mono',monospace";g.fillStyle="rgb("+C.fg+")";g.textBaseline="middle";
  for(let i=0;i<cells;i++)if(isP[r0+i]){g.textAlign="right";g.fillText(String(r0+i),M-4,M+i*cs+cs/2);}
  for(let j=0;j<cells;j++)if(isP[c0+j]){g.save();g.translate(M+j*cs+cs/2,M-4);g.rotate(-Math.PI/2);g.textAlign="left";g.fillText(String(c0+j),0,0);g.restore();}
  const i=LC[0]-r0,j=LC[1]-c0;if(i>=0&&i<cells&&j>=0&&j<cells){g.strokeStyle="rgb("+C.fg+")";g.lineWidth=2;g.strokeRect(M+j*cs-1,M+i*cs-1,cs+1,cs+1);}
  $("lenssay").textContent="Rings "+fmt(r0)+" to "+fmt(r0+cells-1)+", squares "+fmt(c0)+" to "+fmt(c0+cells-1)+". The numbers on the edges are the primes: solid rows down the side, solid columns across the top once past half-way. Tap the picture above, or a Look button below, to move.";
}
$("lens").addEventListener("mousemove",ev=>{if(!LGEO)return;const cv=$("lens"),{r0,c0,cells,cs,M}=LGEO,W=M+cells*cs+4;
  const [n,k]=cellAt(cv,ev,0,(fx,fy)=>[r0+Math.floor((fy*W-M)/cs),c0+Math.floor((fx*W-M)/cs)]);
  if(n>=r0&&n<r0+cells&&k>=c0&&k<c0+cells)$("lenssay").textContent=tell(n,k);});
document.querySelectorAll("button[data-n]").forEach(b=>b.addEventListener("click",()=>{LC=[+b.dataset.n,+b.dataset.k];lens();$("lens").scrollIntoView({behavior:"smooth",block:"center"});}));

/* ---------- the fan ---------- */
function fan(){paint($("fan"),240,3,"fan",pal());}
$("fan").addEventListener("mousemove",ev=>{const [n,k]=cellAt($("fan"),ev,240);$("fansay").textContent=tell(n,k);});

pic();lens();fan();
let rt;window.addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(lens,150);});
matchMedia("(prefers-color-scheme: light)").addEventListener("change",()=>{pic();lens();fan();});
})();
