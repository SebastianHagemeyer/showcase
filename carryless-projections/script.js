// The Carryless Projections: the Prime Projections picture with the carries dropped from the times table.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const s63=(a,b)=>(a/b*63).toFixed(1)+" of 63 ("+(a/b*100).toFixed(1)+"%)";

/* ---------- the four times tables ---------- */
const MAX=1024;
const clmul=(a,b)=>{let r=0;while(b){if(b&1)r^=a;a<<=1;b>>>=1;}return r;};
const pop=x=>{let c=0;while(x){c+=x&1;x>>>=1;}return c;};
const bitlen=x=>32-Math.clz32(x);
function digitsOf(n,b){const d=[];while(n>0){d.push(n%b);n=Math.floor(n/b);}return d;}   // low first
function str(n,b){if(b===0||b===10)return String(n);return n===0?"0":n.toString(b);}
function clb(b){
  const DG=[[]];for(let n=1;n<=MAX;n++)DG.push(digitsOf(n,b));
  return (x,y)=>{const p=DG[x],q=DG[y],o=new Array(p.length+q.length-1).fill(0);
    for(let i=0;i<p.length;i++){const u=p[i];if(!u)continue;for(let j=0;j<q.length;j++)o[i+j]=(o[i+j]+u*q[j])%b;}
    let v=0;for(let i=o.length-1;i>=0;i--)v=v*b+o[i];return v;};
}
// multiply every digit by a unit u (base 3: 2, base 10: 3, 7, 9), the carryless product with a one-digit number
function unitTimes(n,u,b){let v=0,p=1;while(n>0){v+=((n%b)*u%b)*p;p*=b;n=Math.floor(n/b);}return v;}
// carryless division by 3 = x + 1 in binary, or -1 when 3 doesn't go in
function div3(n){let x=n,q=0;while(bitlen(x)>=2){const s=bitlen(x)-2;q|=1<<s;x^=3<<s;}return x?-1:q;}

const W={
  bin:{chip:"binary carryless",b:2,op:"⊗",mul:clmul,base:"in binary"},
  b3:{chip:"base 3 carryless",b:3,op:"⊗",base:"in base 3",units:[[2,2]]},
  b10:{chip:"base 10 carryless",b:10,op:"⊗",base:"",units:[[3,7],[7,3],[9,9]]},
  ord:{chip:"ordinary",b:0,op:"×",mul:(a,b)=>a*b,base:""}
};
W.b3.mul=clb(3);W.b10.mul=clb(10);
function build(w){
  if(w.NEW)return w;
  const NEW=[null],FIRST=new Map(),full=new Uint8Array(MAX+1);
  for(let n=1;n<=MAX;n++){
    const a=new Uint8Array(n),row=new Array(n);let all=1;
    for(let k=1;k<=n;k++){const x=w.mul(n,k);row[k-1]=x;a[k-1]=FIRST.has(x)?0:1;if(!a[k-1])all=0;}
    for(let k=1;k<=n;k++)if(!FIRST.has(row[k-1]))FIRST.set(row[k-1],n*2048+k);
    NEW.push(a);if(n>1&&all)full[n]=1;
  }
  w.NEW=NEW;w.FIRST=FIRST;w.full=full;return w;
}
// the rules: each gives an actual smaller pair, so a square they name is green for certain
function rule(w,n,k){
  if(w===W.ord){for(let m=2;m<=7;m++)if(n%m===0&&k%(m-1)===0&&k*m<(m-1)*n)return {r:m,a:n/m*(m-1),c:k/(m-1)*m};return null;}
  if(w===W.bin){
    if(n%2===0&&2*k<n)return {r:2,a:n/2,c:2*k};
    if(k%2===0&&pop(n)%2===0){const q=div3(n);if(q>0&&2*q<n){const t=clmul(3,k/2);if(t<n)return {r:3,a:2*q,c:t};}}
    return null;
  }
  const b=w.b;
  if(n%b===0&&b*k<n)return {r:2,a:n/b,c:b*k};
  for(const [u,v] of w.units){const a=unitTimes(n,u,b);if(a<n){const c=unitTimes(k,v,b);if(c<n)return {r:3,a:a,c:c,u:u,v:v};}}
  return null;
}
const isPrimeCol=(w,n,k)=>w.full[k]&&(w===W.ord?2*k>n:w===W.bin?bitlen(k)===bitlen(n):false);

/* ---------- colours ---------- */
const hex=v=>{const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(v.trim())||[0,"80","80","80"];return [parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16)];};
const mix=(a,b,t)=>a.map((v,i)=>Math.round(b[i]+(v-b[i])*t));
function pal(){const c=getComputedStyle(document.documentElement),g=k=>hex(c.getPropertyValue(k));
  const P={lo:g("--lo"),lg:g("--lg"),lv:g("--lv"),ly:g("--ly"),edge:g("--edge"),panel:g("--panel"),fg:g("--fg"),line:g("--line")};
  P.faintNew=mix(P.lo,P.panel,0.18);P.faintOld=mix(P.lg,P.panel,0.18);return P;}
function colour(w,n,k,C,mode){
  const nw=w.NEW[n][k-1];
  if(mode==="plain")return nw?C.lo:C.lg;
  if(mode==="grid")return (w.full[n]||isPrimeCol(w,n,k))?C.lo:(nw?C.faintNew:C.faintOld);
  if(nw)return C.faintNew;const r=rule(w,n,k);return !r?C.edge:r.r===2?C.lg:r.r===3?C.lv:C.ly;
}
function paint(cv,w,rings,px,mode,C,lines){
  const S=rings*px;cv.width=cv.height=S;const g=cv.getContext("2d"),img=g.createImageData(S,S),d=img.data;
  for(let i=0;i<d.length;i+=4){d[i]=C.panel[0];d[i+1]=C.panel[1];d[i+2]=C.panel[2];d[i+3]=255;}
  for(let n=1;n<=rings;n++)for(let k=1;k<=n;k++){const c=colour(w,n,k,C,mode);
    for(let y=(n-1)*px;y<n*px;y++){let o=(y*S+(k-1)*px)*4;for(let x=0;x<px;x++,o+=4){d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];}}}
  g.putImageData(img,0,0);
  if(lines){const b=w.b||2;g.strokeStyle="rgba("+C.fg+",0.55)";g.lineWidth=Math.max(1,px/2);g.setLineDash([Math.max(3,px*2),Math.max(3,px*2)]);
    for(let p=b;p<=rings;p*=b){const y=(p-1)*px+.5;g.beginPath();g.moveTo(0,y);g.lineTo((p)*px,y);g.stroke();g.beginPath();g.moveTo((p-1)*px+.5,y);g.lineTo((p-1)*px+.5,S);g.stroke();}
    g.setLineDash([]);}
}
function name(w,x){return w===W.ord||w===W.b10?fmt(x):str(x,w.b)+" ("+fmt(x)+")";}
function tell(w,n,k){
  if(k>n)return "Ring "+fmt(n)+" has only "+fmt(n)+" squares.";
  const x=w.mul(n,k),pr=w===W.ord?" (prime)":" (a carryless prime)";
  const lead=w===W.ord||w===W.b10?fmt(n)+" "+w.op+" "+fmt(k)+" = "+fmt(x):str(n,w.b)+" "+w.op+" "+str(k,w.b)+" = "+str(x,w.b)+" "+w.base+", which is "+fmt(x);
  const head="Ring "+fmt(n)+(w.full[n]?pr:"")+", square "+fmt(k)+": "+lead+". ";
  if(w.NEW[n][k-1]){
    let why="";
    if(w.full[n])why=w===W.ord?" A prime ring is new everywhere.":" A carryless prime ring is new everywhere.";
    else if(isPrimeCol(w,n,k))why=w===W.ord?" A prime square past half-way is always new.":" A carryless prime square with as many digits as the ring is always new.";
    else if(w!==W.ord&&n===Math.pow(w.b,bitlenB(n,w.b)-1)&&w.b*k>=n)why=" Ring "+fmt(n)+" is a power of "+w.b+": everything from 1/"+w.b+" of the way along to the corner is new.";
    return head+"New."+why;
  }
  const r=rule(w,n,k);
  if(r){
    let how="";
    if(w===W.ord)how=r.r===2?"the half rule":r.r===3?"the 2/3 rule":"the "+(r.r-1)+"/"+r.r+" rule";
    else if(r.r===2)how=w===W.bin?"the half rule: an even ring, so halve it and double the square":"the shift rule: the ring ends in 0, so move the 0 onto the square";
    else how=w===W.bin?"the x + 1 rule: the ring has an even number of 1s, so 3 goes into it carrylessly":"the unit swap: multiply every digit of the ring by "+r.u+" and of the square by "+r.v;
    return head+"Already inside: it is "+name(w,r.a)+" "+w.op+" "+name(w,r.c)+". That is "+how+".";
  }
  const f=w.FIRST.get(x),a=Math.floor(f/2048),c=f%2048;
  return head+"Already inside: it is "+name(w,a)+" "+w.op+" "+name(w,c)+", from ring "+fmt(a)+".";
}
function bitlenB(n,b){let L=0;while(n>0){L++;n=Math.floor(n/b);}return L;}
function cellAt(cv,ev,rings,off){const r=cv.getBoundingClientRect(),p=ev.touches?ev.touches[0]:ev,
  fx=(p.clientX-r.left)/r.width,fy=(p.clientY-r.top)/r.height;return off?off(fx,fy):[Math.min(rings,Math.max(1,Math.floor(fy*rings)+1)),Math.min(rings,Math.max(1,Math.floor(fx*rings)+1))];}

/* ---------- the picture ---------- */
const S={w:"bin",ts:512,mode:"plain",lines:false};
const LEG={
  plain:()=>[["e1","new"],["e7","already inside"]],
  grid:w=>w===W.ord?[["e1","a prime ring, or a prime square past half-way"]]:w===W.bin?[["e1","a carryless prime ring, or a carryless prime square with as many digits as the ring"]]:[["e1","a ring that is new all the way along"]],
  fan:w=>w===W.ord?[["e7","even ring, to 1/2"],["ev","ring /3, even square, to 2/3"],["ey","3/4 to 6/7"],["eg","other green"]]:
    w===W.bin?[["e7","the half rule: even ring, to 1/2"],["ev","the x + 1 rule: even count of 1s, even square"],["eg","other green"]]:
    [["e7","the shift rule: ring ends in 0, to 1/"+w.b],["ev","the unit swap"],["eg","other green"]]
};
function legend(){const L=$("legend"),w=W[S.w];L.textContent="";LEG[S.mode](w).forEach(([c,t])=>{const s=h("span",c,null,L);h("i",null,null,s);s.append(t);});
  if(S.mode!=="plain"){const s=h("span",null,null,L);h("i","faint",null,s);s.append(S.mode==="grid"?"everything else, faded":"new");}
  if(S.lines){const s=h("span",null,null,L);h("i","cl",null,s);s.append("powers of "+(w.b||2));}}
function stats(){
  const w=W[S.w],R=S.ts;let nw=0,c=0,fr=0;for(let n=1;n<=R;n++){const a=w.NEW[n];for(let k=0;k<n;k++){nw+=a[k];c++;}if(w.full[n])fr++;}
  const el=$("stat");el.textContent="";
  el.append("Rings 1 to "+fmt(R)+", "+w.chip+": ");h("b",null,s63(nw,c),el);el.append(" of the squares are new, and ");h("b",null,fmt(fr),el);
  el.append(fr===1?" ring is":" rings are");el.append(" new all the way along"+(w===W.ord?" (the primes).":w===W.bin?" (the carryless primes).":w===W.b3?" (the carryless primes that start with 1).":"."));
}
function pic(){const w=build(W[S.w]),C=pal(),cv=$("pic"),px=S.ts<=800?Math.floor(800/S.ts):1;paint(cv,w,S.ts,px,S.mode,C,S.lines);cv.classList.toggle("px",S.ts<=800);legend();stats();
  $("picsay").textContent="Rings 1 to "+fmt(S.ts)+". Move over the picture to read off a square; tap it to look closer.";}
function chips(id,list,get,set){const box=$(id);box.textContent="";list.forEach(([k,t])=>{const b=h("button",null,t,box);b.type="button";b.setAttribute("aria-pressed",String(get()===k));
  b.addEventListener("click",()=>{set(k);Array.from(box.children).forEach(c=>c.setAttribute("aria-pressed",String(c===b)));});});}
chips("worlds",Object.keys(W).map(k=>[k,W[k].chip]),()=>S.w,k=>{S.w=k;pic();lens();});
chips("sizes",[128,256,512,1024].map(n=>[n,fmt(n)]),()=>S.ts,k=>{S.ts=k;pic();});
chips("modes",[["plain","the picture"],["grid","the prime grid"],["fan","the rules"]],()=>S.mode,k=>{S.mode=k;pic();lens();});
chips("lines",[[false,"off"],[true,"on"]],()=>S.lines,k=>{S.lines=k;pic();});
$("pic").addEventListener("mousemove",ev=>{const [n,k]=cellAt($("pic"),ev,S.ts);$("picsay").textContent=tell(W[S.w],n,k);});
$("pic").addEventListener("click",ev=>{const [n,k]=cellAt($("pic"),ev,S.ts);LC=[n,k];lens();});

/* ---------- up close ---------- */
let LC=[262,134],LGEO=null;
function lens(){
  const w=build(W[S.w]),cv=$("lens"),C=pal(),wrap=cv.parentElement,cells=(wrap.clientWidth||560)<460?30:44,M=44,cs=Math.max(6,Math.floor(((wrap.clientWidth||560)-16-M)/cells));
  const Wd=M+cells*cs+4,r=Math.min(window.devicePixelRatio||1,2);cv.width=Wd*r;cv.height=Wd*r;cv.style.maxWidth=Wd+"px";
  const g=cv.getContext("2d");g.setTransform(r,0,0,r,0,0);g.fillStyle="rgb("+C.panel+")";g.fillRect(0,0,Wd,Wd);
  const r0=Math.min(MAX-cells+1,Math.max(1,LC[0]-(cells>>1))),c0=Math.min(MAX-cells+1,Math.max(1,LC[1]-(cells>>1)));LGEO={r0,c0,cells,cs,M};
  for(let i=0;i<cells;i++)for(let j=0;j<cells;j++){const n=r0+i,k=c0+j;if(k>n)continue;const c=colour(w,n,k,C,S.mode);
    g.fillStyle="rgb("+c+")";g.fillRect(M+j*cs,M+i*cs,cs-(cs>7?1:0),cs-(cs>7?1:0));}
  g.font="500 10px 'IBM Plex Mono',monospace";g.fillStyle="rgb("+C.fg+")";g.textBaseline="middle";
  for(let i=0;i<cells;i++)if(w.full[r0+i]){g.textAlign="right";g.fillText(String(r0+i),M-4,M+i*cs+cs/2);}
  for(let j=0;j<cells;j++)if(w.full[c0+j]){g.save();g.translate(M+j*cs+cs/2,M-4);g.rotate(-Math.PI/2);g.textAlign="left";g.fillText(String(c0+j),0,0);g.restore();}
  const i=LC[0]-r0,j=LC[1]-c0;if(i>=0&&i<cells&&j>=0&&j<cells){g.strokeStyle="rgb("+C.fg+")";g.lineWidth=2;g.strokeRect(M+j*cs-1,M+i*cs-1,cs+1,cs+1);}
  $("lenssay").textContent="Rings "+fmt(r0)+" to "+fmt(r0+cells-1)+", squares "+fmt(c0)+" to "+fmt(c0+cells-1)+", "+w.chip+". The numbers on the edges are the rings that are new all the way along. Tap the picture above to move.";
}
$("lens").addEventListener("mousemove",ev=>{if(!LGEO)return;const cv=$("lens"),{r0,c0,cells,cs,M}=LGEO,Wd=M+cells*cs+4;
  const [n,k]=cellAt(cv,ev,0,(fx,fy)=>[r0+Math.floor((fy*Wd-M)/cs),c0+Math.floor((fx*Wd-M)/cs)]);
  if(n>=r0&&n<r0+cells&&k>=c0&&k<c0+cells)$("lenssay").textContent=tell(W[S.w],n,k);});
document.querySelectorAll("button[data-n]").forEach(b=>b.addEventListener("click",()=>{
  const w=b.dataset.w;if(w&&w!==S.w){S.w=w;chips("worlds",Object.keys(W).map(k=>[k,W[k].chip]),()=>S.w,k=>{S.w=k;pic();lens();});pic();}
  LC=[+b.dataset.n,+b.dataset.k];lens();$("lens").scrollIntoView({behavior:"smooth",block:"center"});}));

/* ---------- the two fans side by side, and how much each rule paints ---------- */
function duo(){const C=pal();paint($("fanO"),build(W.ord),256,2,"fan",C,false);paint($("fanB"),build(W.bin),256,2,"fan",C,true);}
[["fanO","ord","fanOsay"],["fanB","bin","fanBsay"]].forEach(([id,w,say])=>$(id).addEventListener("mousemove",ev=>{const [n,k]=cellAt($(id),ev,256);$(say).textContent=tell(W[w],n,k);}));
function ruleShares(){
  const t=$("rules");t.textContent="";
  const hr=h("tr",null,null,h("thead",null,null,t));["Times table","Rings","Green squares","First rule","Second rule","Both rules"].forEach(x=>h("th",null,x,hr).scope="col");
  const tb=h("tbody",null,null,t);
  [["ord",1024,"half rule","2/3 to 6/7 rules"],["bin",1024,"half rule","x + 1 rule"],["b3",729,"shift rule (to 1/3)","unit swap"],["b10",1000,"shift rule (to 1/10)","unit swap"]].forEach(([k,R,a,b])=>{
    const w=build(W[k]);let gr=0,r2=0,r3=0;
    for(let n=1;n<=R;n++)for(let q=1;q<=n;q++){if(w.NEW[n][q-1])continue;gr++;const r=rule(w,n,q);if(r){if(r.r===2)r2++;else r3++;}}
    const tr=h("tr",null,null,tb);h("th",null,w.chip,tr).scope="row";h("td","mono",fmt(R),tr);h("td","mono",fmt(gr),tr);
    h("td","mono",a+": "+s63(r2,gr),tr);h("td","mono",b+": "+s63(r3,gr),tr);h("td","mono",s63(r2+r3,gr),tr);
  });
}

pic();lens();duo();
setTimeout(ruleShares,30);
let rt;window.addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(lens,150);});
matchMedia("(prefers-color-scheme: light)").addEventListener("change",()=>{pic();lens();duo();});
})();
