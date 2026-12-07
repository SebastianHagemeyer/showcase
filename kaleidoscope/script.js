// Kaleidoscopes: every family's sorted picture, tiled with every other copy flipped.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const M1=[1,3,6,9];for(let d=10;M1.length<80;d+=10)M1.push(d+3,d+5,d+8);
// 1 3 6 9 13 16 19 23 26: count with every multiple of 10 taken out (9, 11, ... 19, 21, ... 99, 101), then the 1 and every third number counted
const M3=[1];for(let n=1,c=0;M3.length<80;n++)if(n%10&&++c%3===0)M3.push(n);
// avoiding the 10: go up 3, but up 2 instead whenever 3 would land on a multiple of 10 (7 to 9, 27 to 29); passing one is fine
// avoiding the 5: the same with every multiple of 5 (12 to 14, 17 to 19)
const avoid=(lead,start,m)=>{const a=lead.slice();for(let x=start;a.length<80;x+=(x+3)%m?3:2)a.push(x);return a;};
const AV1=avoid([],1,10),AV3=avoid([1],3,10);   // 1 4 7 9 12 15 ... 27 29 32, and 1 3 6 9 12 ... 27 29 32
const AF1=avoid([],1,5),AF3=avoid([1],3,5);     // 1 4 7 9 12 14 17 19, and 1 3 6 9 12 14 17 19
const FIB=[1,2];while(FIB.length<80)FIB.push(FIB[FIB.length-1]+FIB[FIB.length-2]);
const rep=b=>({name:b.join(" "),block:b,place:k=>b[k%b.length]});
const GROW=[
  {name:"3 6 9 12",place:k=>3*(k+1)},
  {name:"3 6 9 13",place:k=>3*(k+1)+(k===3?1:0)},
  {name:"1 3 6 9 13",place:k=>M1[k]},
  {name:"1 3 6 9 13 16",place:k=>M3[k]},
  {name:"1 4 7 9 12",place:k=>AV1[k]},
  {name:"1 3 ... 27 29",place:k=>AV3[k]},
  {name:"1 3 6 9 12 14",place:k=>AF3[k]},
  {name:"1 4 7 9 12 14",place:k=>AF1[k]},
  {name:"7 14 21",place:k=>7*(k+1)},
  {name:"1 2 3 4",place:k=>k+1},
  {name:"1 2 3 5 8",place:k=>FIB[k]},
  {name:"1 4 9 16",place:k=>(k+1)*(k+1)}
];
const REPEAT=[[1,2],[1,2,4],[1,2,4,8],[1,3],[1,3,7],[1,2,3],[2,3,5],[1,4],[5,7],[1,5,9],[1,3,6,9],[1,3,6,9,13]].map(rep);
// three ways to line a number's bits up with a family's places
function stepOne(x,place){let s=0,k=0,first=x%2;x=Math.floor(x/2);while(x>0){if(x%2)s+=place(k);x=Math.floor(x/2);k++;}return s+(first?place(k):0);}
function stepFirst(x,place){let s=0,k=0;while(x>1){if(x%2)s+=place(k+1);x=Math.floor(x/2);k++;}return s+(x===1?place(0):0);}
function stepUsual(x,place){let s=0,k=0;while(x>0){if(x%2)s+=place(k);x=Math.floor(x/2);k++;}return s;}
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
function css(){const c=getComputedStyle(document.documentElement),g=k=>c.getPropertyValue(k).trim();
  return {a:g("--lg"),b:g("--lo"),c:g("--lv"),bg:g("--panel"),edge:g("--edge"),line:g("--line")};}
const hex=v=>{const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(v)||[0,"80","80","80"];return [parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16)];};
const mix=(p,q,t)=>[0,1,2].map(i=>Math.round(p[i]+(q[i]-p[i])*t));

// Odd numbers, W to a row and W rows. A reading splits into what the column adds and what the row adds,
// so sorting the columns and the rows by those amounts turns the picture into slanted stripes.
function build(fam,lu,W){
  const step=x=>LU[lu].step(x,fam.place),end=ender(step),N=W*W,read=new Int32Array(N);
  for(let i=0;i<N;i++)read[i]=step(2*i+1);
  const A=new Array(W),B=new Array(W),cols=[...Array(W).keys()],rows=[...Array(W).keys()];
  for(let c=0;c<W;c++)A[c]=read[W+c]-read[W];
  for(let r=1;r<W;r++)B[r]=read[r*W];
  B[0]=lu==="usual"?read[0]:-1e9;                 // the first row is the short numbers; with nothing moved it follows the same rule
  let split=true;for(let t=0;t<400&&split;t++){const r=1+(t*37)%(W-1),c=(t*101)%W;if(read[r*W+c]!==A[c]+B[r])split=false;}
  const co=cols.slice().sort((a,b)=>A[a]-A[b]||a-b),ro=rows.slice().sort((a,b)=>B[a]-B[b]||a-b);
  const keyOf=new Map(),count=new Map(),E=new Array(N),RD=new Int32Array(N);
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){const v=read[ro[y]*W+co[x]];let k=keyOf.get(v);if(k===undefined){k=end(v);keyOf.set(v,k);}E[y*W+x]=k;RD[y*W+x]=v;count.set(k,(count.get(k)||0)+1);}
  const keys=[...count.keys()].sort((a,b)=>count.get(b)-count.get(a));
  let diff=0;for(let y=0;y<W;y++)for(let x=0;x<y;x++)if(E[y*W+x]!==E[x*W+y])diff+=2;
  let lo=1e9,hi=-1e9;for(let i=0;i<N;i++){if(RD[i]<lo)lo=RD[i];if(RD[i]>hi)hi=RD[i];}
  return {W:W,N:N,E:E,RD:RD,keys:keys,count:count,co:co,ro:ro,A:A,B:B,split:split,mirror:diff/N*100,lo:lo,hi:hi,
          colAmounts:new Set(A).size,rowAmounts:new Set(B.slice(1)).size};
}
// the colour of every square of one tile
function colours(G,mode,key){
  const c=css(),bg=hex(c.bg),out=new Uint8Array(G.N*3),set=(i,p)=>{out[3*i]=p[0];out[3*i+1]=p[1];out[3*i+2]=p[2];};
  if(mode==="reading"){const a=hex(c.a),span=Math.max(1,G.hi-G.lo);for(let i=0;i<G.N;i++)set(i,mix(bg,a,0.12+0.88*(G.RD[i]-G.lo)/span));return out;}
  if(mode==="one"){const a=hex(c.a);for(let i=0;i<G.N;i++)set(i,G.E[i]===key?a:bg);return out;}
  const pal=new Map();
  if(G.keys.length<=3){const trio=[hex(c.a),hex(c.b),hex(c.c)];G.keys.forEach((k,i)=>pal.set(k,trio[i]));}
  else{const a=hex(c.a),ord=G.keys.slice().sort((p,q)=>firstOf(p)-firstOf(q));ord.forEach((k,i)=>pal.set(k,mix(bg,a,0.14+0.86*i/(ord.length-1))));}
  for(let i=0;i<G.N;i++)set(i,pal.get(G.E[i]));
  return out;
}
// tiles: every other copy flipped, unless told to leave them as they are
function draw(cv,G,col,tiles,flip,cssSide){
  const W=G.W,S=W*tiles,dpr=Math.min(2,window.devicePixelRatio||1);
  const off=document.createElement("canvas");off.width=off.height=S;
  const g=off.getContext("2d"),img=g.createImageData(S,S),d=img.data;
  for(let y=0;y<S;y++){const ty=Math.floor(y/W),yy=flip&&ty%2?W-1-y%W:y%W;
    for(let x=0;x<S;x++){const tx=Math.floor(x/W),xx=flip&&tx%2?W-1-x%W:x%W,s=3*(yy*W+xx),j=4*(y*S+x);d[j]=col[s];d[j+1]=col[s+1];d[j+2]=col[s+2];d[j+3]=255;}}
  g.putImageData(img,0,0);
  if(cssSide){cv.style.width=cssSide+"px";cv.style.height=cssSide+"px";cv.width=cv.height=Math.round(cssSide*dpr);}
  const q=cv.getContext("2d");q.imageSmoothingEnabled=false;q.drawImage(off,0,0,S,S,0,0,cv.width,cv.height);
}

/* ---------- state ---------- */
const S={fam:REPEAT[4],lu:"one",mode:"all",key:null,tiles:2,flip:true,width:64};
let G=null;
function refresh(rebuild){
  if(rebuild){G=build(S.fam,S.lu,S.width);if(G.keys.indexOf(S.key)<0)S.key=G.keys[Math.min(1,G.keys.length-1)];endChips();}
  document.querySelectorAll("#grow button,#repeat button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===S.fam.name+(S.fam.block?" r":"")));
  press("lu",S.lu);press("mode",S.mode);press("end",S.key);press("tiles",S.tiles+(S.flip?"f":"p"));press("width",S.width);
  $("endrow").style.display=S.mode==="one"?"":"none";
  const cv=$("view"),box=cv.parentElement.getBoundingClientRect(),side=Math.max(240,Math.min(box.width,window.innerHeight*0.86));
  draw(cv,G,colours(G,S.mode,S.key),S.tiles,S.flip,side);
  describe();legend();$("spot").textContent="";
}
function press(id,val){document.querySelectorAll("#"+id+" button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===String(val)));}
function famName(){return S.fam.name+(S.fam.block?" on repeat":"");}
function describe(){
  const ends=G.keys.map(k=>{const f=G.count.get(k)/G.N;return short(k)+" ("+(f*63).toFixed(f<0.1?1:0)+" of 63, "+(f*100).toFixed(f<0.1?1:0)+"%)";});
  const mir=G.keys.length<2?"There is only one ending, so the picture is one flat colour unless you shade by the reading.":
    G.mirror===0?"It is exactly its own mirror image from corner to corner.":"Swapping rows and columns would change "+(G.mirror*0.63).toFixed(1)+" of every 63 squares ("+G.mirror.toFixed(1)+"%), so it is not quite its own mirror image.";
  $("what").textContent="Places "+famName()+", read with "+LU[S.lu].chip+". The first "+fmt(G.N)+" odd numbers, "+G.W+" to a row, columns and rows sorted. "+
    (G.keys.length===1?"Every number "+nameOf(G.keys[0])+".":"They end in "+G.keys.length+" places: "+ends.slice(0,8).join(", ")+(ends.length>8?" and more":"")+".")+
    " The columns add "+G.colAmounts+" different amounts and the rows "+G.rowAmounts+". "+mir+
    (S.tiles>1?(S.flip?" Shown as "+S.tiles*S.tiles+" copies with every other one flipped, so every edge meets.":" Shown as "+S.tiles*S.tiles+" copies as they are, so the edges don't meet."):"")+
    (G.split?"":" (For this choice the reading does not split cleanly into a column part and a row part.)");
}
function legend(){
  const host=$("leg"),c=css();host.textContent="";
  const sw=(col,txt)=>{const s=h("span",null,null,host),i=h("i","ksq",null,s);i.style.background=col;s.appendChild(document.createTextNode(txt));};
  if(S.mode==="reading"){sw(c.a,"shade by reading: faint is "+G.lo+", full is "+G.hi);return;}
  if(S.mode==="one"){sw(c.a,nameOf(S.key));return;}
  if(G.keys.length<=3)G.keys.forEach((k,i)=>sw([c.a,c.b,c.c][i],nameOf(k)));
  else{const ord=G.keys.slice().sort((p,q)=>firstOf(p)-firstOf(q));sw(c.a,"shade by ending: faint is "+short(ord[0])+", full is "+short(ord[ord.length-1]));}
}
function endChips(){
  const host=$("end");host.textContent="";
  G.keys.slice(0,10).forEach(k=>{const b=h("button",null,short(k),host);b.type="button";b.dataset.v=k;b.addEventListener("click",()=>{S.key=k;refresh(false);});});
}
function chips(id,list,label,on){list.forEach(v=>{const b=h("button",null,label(v),$(id));b.type="button";b.dataset.v=String(v);b.addEventListener("click",()=>on(v));});}
GROW.forEach(f=>{const b=h("button",null,f.name,$("grow"));b.type="button";b.dataset.v=f.name;b.addEventListener("click",()=>{S.fam=f;S.key=null;refresh(true);});});
REPEAT.forEach(f=>{const b=h("button",null,f.name,$("repeat"));b.type="button";b.dataset.v=f.name+" r";b.addEventListener("click",()=>{S.fam=f;S.key=null;refresh(true);});});
chips("lu",Object.keys(LU),k=>LU[k].chip,k=>{S.lu=k;S.key=null;refresh(true);});
chips("mode",["all","one","reading"],v=>({all:"every ending",one:"one ending",reading:"the reading itself"})[v],v=>{S.mode=v;refresh(false);});
chips("tiles",["1f","2f","4f","2p"],v=>({"1f":"one copy","2f":"4 copies, flipped","4f":"16 copies, flipped","2p":"4 copies as they are"})[v],v=>{S.tiles=+v[0];S.flip=v[1]==="f";refresh(false);});
chips("width",[32,64,128,256],v=>String(v),v=>{S.width=v;refresh(true);});
$("own").addEventListener("input",()=>{
  const b=String($("own").value).split(/[^0-9]+/).filter(x=>x).map(Number).filter(x=>x>0&&x<1000).slice(0,8);
  if(b.length){S.fam=rep(b);S.key=null;refresh(true);}
});

/* ---------- reading off ---------- */
$("view").addEventListener("pointermove",ev=>{
  const cv=$("view"),r=cv.getBoundingClientRect(),W=G.W,T=S.tiles,px=Math.floor((ev.clientX-r.left)/r.width*W*T),py=Math.floor((ev.clientY-r.top)/r.height*W*T);
  if(px<0||py<0||px>=W*T||py>=W*T)return;
  const tx=Math.floor(px/W),ty=Math.floor(py/W),x=S.flip&&tx%2?W-1-px%W:px%W,y=S.flip&&ty%2?W-1-py%W:py%W,c=G.co[x],rw=G.ro[y],n=2*(rw*W+c)+1;
  $("spot").textContent=fmt(n)+" reads as "+fmt(G.RD[y*W+x])+(rw>0&&G.split?" (its column adds "+fmt(G.A[c])+", its row adds "+fmt(G.B[rw])+", give or take a fixed amount)":"")+", and "+nameOf(G.E[y*W+x]).replace(/^the loop/,"ends in the loop")+".";
});
window.addEventListener("resize",()=>{if(G)refresh(false);});

/* ---------- the wall ---------- */
(function(){
  const host=$("wall"),PICK=[];
  REPEAT.forEach(f=>Object.keys(LU).forEach(k=>PICK.push([f,k])));GROW.forEach(f=>Object.keys(LU).forEach(k=>PICK.push([f,k])));
  let exact=0,shown=0,flat=0;
  PICK.forEach(p=>{
    const g=build(p[0],p[1],64);if(g.keys.length<2||g.count.get(g.keys[0])>0.99*g.N){flat++;return;}   // one ending, or all but 1%: nothing to draw
    shown++;if(g.mirror===0)exact++;
    const b=h("button",null,null,host);b.type="button";const cv=h("canvas",null,null,b);cv.width=cv.height=256;
    draw(cv,g,colours(g,"all",null),2,true,0);
    h("b",null,p[0].name+(p[0].block?" on repeat":""),b);h("span",null,LU[p[1]].chip+", "+g.keys.length+" endings"+(g.mirror===0?", exact mirror":""),b);
    b.setAttribute("aria-label","Places "+p[0].name+", "+LU[p[1]].chip);
    b.addEventListener("click",()=>{S.fam=p[0];S.lu=p[1];S.key=null;S.mode="all";S.width=64;S.tiles=2;S.flip=true;refresh(true);$("h-view").scrollIntoView({behavior:"smooth"});});
  });
  $("wallnote").textContent="Of the "+PICK.length+" pairings of a family with a way of reading it, "+shown+" are drawn here. The other "+flat+" send every number, or all but a handful, to the same place, which leaves nothing to draw. "+
    exact+" of the "+shown+" are exactly their own mirror image at this width.";
})();

refresh(true);
})();
