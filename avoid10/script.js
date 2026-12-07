// Avoiding the 10 (or the 5): go up 3, but up 2 instead whenever 3 would land on a multiple of 10 (or of 5).
// The sorted, tiled picture of each register, with the primes on top if asked.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const avoid=(lead,start,m)=>{const a=lead.slice();for(let x=start;a.length<80;x+=(x+3)%m?3:2)a.push(x);return a;};
const tens=[1];for(let n=1,c=0;tens.length<80;n++)if(n%10&&++c%3===0)tens.push(n);
const plain=[1];for(let k=1;k<80;k++)plain.push(3*k);
const FAMS={
  av3:{name:"1 3 ... 27 29",what:"avoiding the 10, from 3",P:avoid([1],3,10)},
  av1:{name:"1 4 7 9 12",what:"avoiding the 10, from 1",P:avoid([],1,10)},
  f3:{name:"1 3 6 9 12 14",what:"avoiding the 5, from 3",P:avoid([1],3,5)},
  f1:{name:"1 4 7 9 12 14",what:"avoiding the 5, from 1",P:avoid([],1,5)},
  tens:{name:"1 3 6 9 13 16",what:"every multiple of 10 taken out",P:tens},
  plain:{name:"1 3 6 9 12",what:"plain threes, for comparison",P:plain}
};
function stepOne(x,P){let s=0,k=0,first=x%2;x=Math.floor(x/2);while(x>0){if(x%2)s+=P[k];x=Math.floor(x/2);k++;}return s+(first?P[k]:0);}
function stepFirst(x,P){let s=0,k=0;while(x>1){if(x%2)s+=P[k+1];x=Math.floor(x/2);k++;}return s+(x===1?P[0]:0);}
function stepUsual(x,P){let s=0,k=0;while(x>0){if(x%2)s+=P[k];x=Math.floor(x/2);k++;}return s;}
const LU={usual:{step:stepUsual,chip:"nothing moved"},one:{step:stepOne,chip:"the 1 at the end"},first:{step:stepFirst,chip:"the first place at the end"}};
function ender(step){
  const home=new Map();
  return function(n){
    const path=[];let x=n,key=null;
    while(!home.has(x)&&path.indexOf(x)<0){path.push(x);x=step(x);}
    if(home.has(x))key=home.get(x);
    else{const loop=path.slice(path.indexOf(x)),i=loop.indexOf(Math.min.apply(null,loop));key=loop.slice(i).concat(loop.slice(0,i)).join(" → ");loop.forEach(y=>home.set(y,key));}
    path.forEach(y=>{if(!home.has(y))home.set(y,key);});
    return key;
  };
}
const nameOf=key=>key.indexOf("→")<0?"ends at "+key:"the loop "+key;
const short=key=>key.indexOf("→")<0?key:"loop "+key.split(" → ")[0];
const firstOf=key=>+key.split(" → ")[0];
function css(){const c=getComputedStyle(document.documentElement),g=k=>c.getPropertyValue(k).trim();return {a:g("--lg"),o:g("--lo"),bg:g("--panel")};}
const hex=v=>{const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(v)||[0,"80","80","80"];return [parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16)];};
const mix=(p,q,t)=>[0,1,2].map(i=>Math.round(p[i]+(q[i]-p[i])*t));

// primes among the odd numbers up to 2 x 256 x 256
const TOP=2*256*256,PR=new Uint8Array(TOP+1).fill(1);PR[0]=PR[1]=0;
for(let q=2;q*q<=TOP;q++)if(PR[q])for(let m=q*q;m<=TOP;m+=q)PR[m]=0;

function build(P,lu,W){
  const step=x=>LU[lu].step(x,P),end=ender(step),N=W*W,read=new Int32Array(N);
  for(let i=0;i<N;i++)read[i]=step(2*i+1);
  const A=new Array(W),B=new Array(W),cols=[...Array(W).keys()],rows=[...Array(W).keys()];
  for(let c=0;c<W;c++)A[c]=read[W+c]-read[W];
  for(let r=1;r<W;r++)B[r]=read[r*W];
  B[0]=lu==="usual"?read[0]:-1e9;
  const co=cols.slice().sort((a,b)=>A[a]-A[b]||a-b),ro=rows.slice().sort((a,b)=>B[a]-B[b]||a-b);
  const keyOf=new Map(),count=new Map(),primes=new Map(),E=new Array(N),NUM=new Int32Array(N),RD=new Int32Array(N);
  let allP=0;
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){
    const i=ro[y]*W+co[x],v=read[i],n=2*i+1;let k=keyOf.get(v);if(k===undefined){k=end(v);keyOf.set(v,k);}
    const j=y*W+x;E[j]=k;NUM[j]=n;RD[j]=v;count.set(k,(count.get(k)||0)+1);if(PR[n]){primes.set(k,(primes.get(k)||0)+1);allP++;}
  }
  const keys=[...count.keys()].sort((a,b)=>count.get(b)-count.get(a));
  let diff=0;for(let y=0;y<W;y++)for(let x=0;x<y;x++)if(E[y*W+x]!==E[x*W+y])diff+=2;
  return {W:W,N:N,E:E,NUM:NUM,RD:RD,keys:keys,count:count,primes:primes,allP:allP,mirror:diff/N*100,
          colAmounts:new Set(A).size,rowAmounts:new Set(B.slice(1)).size};
}
function colours(G,show){
  const c=css(),bg=hex(c.bg),a=hex(c.a),o=hex(c.o),out=new Uint8Array(G.N*3),set=(i,p)=>{out[3*i]=p[0];out[3*i+1]=p[1];out[3*i+2]=p[2];};
  const pal=new Map(),ord=G.keys.slice().sort((p,q)=>firstOf(p)-firstOf(q));
  ord.forEach((k,i)=>pal.set(k,mix(bg,a,ord.length<2?0.6:0.22+0.78*i/(ord.length-1))));
  for(let i=0;i<G.N;i++){
    const p=PR[G.NUM[i]];
    if(show==="ends")set(i,pal.get(G.E[i]));
    else if(show==="top")set(i,p?o:pal.get(G.E[i]));
    else set(i,p?o:mix(bg,pal.get(G.E[i]),0.35));
  }
  return out;
}
function draw(cv,G,col,side){
  const W=G.W,T=2,S=W*T,dpr=Math.min(2,window.devicePixelRatio||1);
  const off=document.createElement("canvas");off.width=off.height=S;
  const g=off.getContext("2d"),img=g.createImageData(S,S),d=img.data;
  for(let y=0;y<S;y++){const yy=Math.floor(y/W)%2?W-1-y%W:y%W;
    for(let x=0;x<S;x++){const xx=Math.floor(x/W)%2?W-1-x%W:x%W,s=3*(yy*W+xx),j=4*(y*S+x);d[j]=col[s];d[j+1]=col[s+1];d[j+2]=col[s+2];d[j+3]=255;}}
  g.putImageData(img,0,0);
  cv.style.width=side+"px";cv.style.height=side+"px";cv.width=cv.height=Math.round(side*dpr);
  const q=cv.getContext("2d");q.imageSmoothingEnabled=false;q.drawImage(off,0,0,S,S,0,0,cv.width,cv.height);
}
const share=(a,n)=>{const f=n?a/n:0;return (63*f).toFixed(1)+" of 63 ("+(100*f).toFixed(1)+"%)";};

/* ---------- the register strip ---------- */
(function(){
  const host=$("strip");
  FAMS.av3.P.slice(0,24).forEach((v,i,a)=>{const s=h("span",null,String(v),host);if(i>1&&v-a[i-1]===2)s.className="dodge";});
  [["strip1","av1"],["strip5","f3"],["strip51","f1"]].forEach(([id,f])=>{
    FAMS[f].P.slice(0,24).forEach((v,i,a)=>{const s=h("span",null,String(v),$(id));if(i>0&&v-a[i-1]===2&&!(f==="f3"&&i===1))s.className="dodge";});});
})();

/* ---------- viewer ---------- */
const S={fam:"av3",lu:"usual",width:32,show:"ends"};
let G=null;
function press(id,val){document.querySelectorAll("#"+id+" button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===String(val)));}
function refresh(rebuild){
  if(rebuild)G=build(FAMS[S.fam].P,S.lu,S.width);
  press("fam",S.fam);press("lu",S.lu);press("width",S.width);press("show",S.show);
  const cv=$("view"),box=cv.parentElement.getBoundingClientRect(),side=Math.max(240,Math.min(box.width,window.innerHeight*0.86));
  draw(cv,G,colours(G,S.show),side);
  describe();$("spot").textContent="";
}
function describe(){
  const f=FAMS[S.fam],ends=G.keys.map(k=>{const q=G.count.get(k)/G.N;return short(k)+" ("+(63*q).toFixed(1)+" of 63, "+(100*q).toFixed(1)+"%)";});
  const mir=G.mirror===0?"It is exactly its own mirror image.":"Swapping rows and columns would change "+(G.mirror*0.63).toFixed(1)+" of every 63 squares.";
  $("what").textContent="Places "+f.name+" ("+f.what+"), read with "+LU[S.lu].chip+". The first "+fmt(G.N)+" odd numbers, "+G.W+" to a row, columns and rows sorted, shown as 4 copies with every other one flipped. "+
    "They end in "+G.keys.length+" places: "+ends.slice(0,6).join(", ")+(ends.length>6?" and more":"")+". The columns add "+G.colAmounts+" different amounts and the rows "+G.rowAmounts+". "+mir;
  const t=$("ptab");t.textContent="";
  const hd=h("thead",null,null,t),hr=h("tr",null,null,hd);["Ending","Odd numbers","Primes among them","Share that are prime"].forEach(x=>h("th",null,x,hr));
  const bd=h("tbody",null,null,t);
  G.keys.slice(0,8).forEach(k=>{const tr=h("tr",null,null,bd),n=G.count.get(k),p=G.primes.get(k)||0;h("th",null,short(k),tr);h("td","mono",fmt(n),tr);h("td","mono",fmt(p),tr);h("td","mono",n<20?"too few to say":share(p,n),tr);});
  const tr=h("tr","tot",null,bd);h("th",null,"all",tr);h("td","mono",fmt(G.N),tr);h("td","mono",fmt(G.allP),tr);h("td","mono",share(G.allP,G.N),tr);
}
function chips(id,list,label,on){list.forEach(v=>{const b=h("button",null,label(v),$(id));b.type="button";b.dataset.v=String(v);b.addEventListener("click",()=>on(v));});}
chips("fam",Object.keys(FAMS),k=>FAMS[k].name,k=>{S.fam=k;refresh(true);});
chips("lu",Object.keys(LU),k=>LU[k].chip,k=>{S.lu=k;refresh(true);});
chips("width",[32,64,128,256],v=>String(v),v=>{S.width=v;refresh(true);});
chips("show",["ends","top","only"],v=>({ends:"endings",top:"primes on top",only:"primes, endings faint"})[v],v=>{S.show=v;refresh(false);});
$("view").addEventListener("pointermove",ev=>{
  const cv=$("view"),r=cv.getBoundingClientRect(),W=G.W,px=Math.floor((ev.clientX-r.left)/r.width*W*2),py=Math.floor((ev.clientY-r.top)/r.height*W*2);
  if(px<0||py<0||px>=W*2||py>=W*2)return;
  const x=Math.floor(px/W)%2?W-1-px%W:px%W,y=Math.floor(py/W)%2?W-1-py%W:py%W,j=y*W+x,n=G.NUM[j];
  $("spot").textContent=fmt(n)+(PR[n]?" (prime)":"")+" reads as "+fmt(G.RD[j])+" and "+nameOf(G.E[j]).replace(/^the loop/,"ends in the loop")+".";
});
window.addEventListener("resize",()=>{if(G)refresh(false);sideRefresh(false);});

/* ---------- side by side: avoiding the 10 against avoiding the 5 ---------- */
const SS={lu:"usual",width:32,show:"ends"};
let GA=null,GB=null;
function sideRefresh(rebuild){
  if(rebuild){GA=build(FAMS.av3.P,SS.lu,SS.width);GB=build(FAMS.f3.P,SS.lu,SS.width);}
  press("slu",SS.lu);press("swidth",SS.width);press("sshow",SS.show);
  [[GA,"sideA","capA","Avoiding the 10 (1 3 6 9 12 15 18 ...)."],[GB,"sideB","capB","Avoiding the 5 (1 3 6 9 12 14 17 ...)."]].forEach(([g,cid,tid,title])=>{
    const cv=$(cid),side=Math.max(200,Math.min(cv.parentElement.getBoundingClientRect().width,window.innerHeight*0.6));
    draw(cv,g,colours(g,SS.show),side);
    const top=g.keys.slice(0,4).map(k=>{const q=g.count.get(k)/g.N;return short(k)+" "+(63*q).toFixed(1)+" of 63";}).join(", ");
    $(tid).textContent=title+" "+g.keys.length+" endings: "+top+(g.keys.length>4?" and more":"")+". Columns add "+g.colAmounts+" amounts, rows "+g.rowAmounts+". Primes "+share(g.allP,g.N)+".";
  });
}
chips("slu",Object.keys(LU),k=>LU[k].chip,k=>{SS.lu=k;sideRefresh(true);});
chips("swidth",[32,64,128,256],v=>String(v),v=>{SS.width=v;sideRefresh(true);});
chips("sshow",["ends","top","only"],v=>({ends:"endings",top:"primes on top",only:"primes, endings faint"})[v],v=>{SS.show=v;sideRefresh(false);});
refresh(true);
sideRefresh(true);
})();
