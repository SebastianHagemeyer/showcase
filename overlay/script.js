// Overlays: two layers on one map. Each layer is a family's ending, a repeating family, the sieve or the primes,
// and can be slid over. The layers are combined with and, or, without.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const M1=[1,3,6,9];for(let d=10;M1.length<80;d+=10)M1.push(d+3,d+5,d+8);
const FIB=[1,2];while(FIB.length<80)FIB.push(FIB[FIB.length-1]+FIB[FIB.length-2]);
const FAMS=[
  {name:"3 6 9 12",place:k=>3*(k+1)},
  {name:"3 6 9 13",place:k=>3*(k+1)+(k===3?1:0)},
  {name:"1 3 6 9 13",place:k=>M1[k]},
  {name:"1 3 7 1 3 7",place:k=>[1,3,7][k%3]},
  {name:"7 14 21",place:k=>7*(k+1)},
  {name:"5 10 15",place:k=>5*(k+1)},
  {name:"8 16 24",place:k=>8*(k+1)},
  {name:"1 2 3 4",place:k=>k+1},
  {name:"1 2 3 5 8",place:k=>FIB[k]},
  {name:"1 4 9 16",place:k=>(k+1)*(k+1)}
];
// three ways to line a number's bits up with a family's places (see The 1 at the End and The 3 at the End)
function stepOne(x,place){let s=0,k=0,first=x%2;x=Math.floor(x/2);while(x>0){if(x%2)s+=place(k);x=Math.floor(x/2);k++;}return s+(first?place(k):0);}
function stepFirst(x,place){let s=0,k=0;while(x>1){if(x%2)s+=place(k+1);x=Math.floor(x/2);k++;}return s+(x===1?place(0):0);}
function stepUsual(x,place){let s=0,k=0;while(x>0){if(x%2)s+=place(k);x=Math.floor(x/2);k++;}return s;}
const LU={one:{step:stepOne,name:"the 1 at the end"},first:{step:stepFirst,name:"the first place at the end"},usual:{step:stepUsual,name:"nothing moved"}};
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
FAMS.forEach(f=>{f.ends={};Object.keys(LU).forEach(k=>{f.ends[k]=ender(x=>LU[k].step(x,f.place));});});
const nameOf=key=>key.indexOf("→")<0?"ends at "+key:"the loop "+key;
const short=key=>key.indexOf("→")<0?"ends at "+key:"loop "+key.split(" → ")[0];
// Families whose places repeat. Read binary with these places and light the number when the reading divides by `mod`.
// When the places are the powers of 2 with multiples of `mod` thrown away, that is the same as the number itself dividing by `mod`.
function powers(m){const b=[];let v=1;do{b.push(v);v=2*v%m;}while(v!==1);return b;}
const REPS=[3,5,7,9,11,13,17].map(m=>({block:powers(m),mod:m,same:true}))
  .concat([{block:[1,0],mod:2,same:false,note:"count the 1s in every other place"},{block:[1],mod:2,same:false,note:"count the 1s"}]);
REPS.forEach(r=>{r.name=r.block.slice(0,6).join(" ")+(r.block.length>6?" ...":"")+(r.block.length===2&&r.mod===3?" (the 1010 family)":"");});
const SIEVES=[3,5,7,11,13,17,19,23,31,61,127,727];

/* ---------- primes ---------- */
const MAXSLIDE=20000,TOP=2*(512*512+MAXSLIDE)+2,SPF=new Uint32Array(TOP+1);
for(let i=2;i<=TOP;i++)if(!SPF[i]){for(let j=i;j<=TOP;j+=i)if(!SPF[j])SPF[j]=i;}
const isPrime=n=>n>1&&SPF[n]===n;

/* ---------- state ---------- */
const S={A:{kind:"fam",fam:1,lu:"one",key:null,rep:0,upto:17,slide:0},B:{kind:"fam",fam:1,lu:"one",key:null,rep:0,upto:17,slide:1},
         mode:"A",primes:true,sort:false,width:256,zoom:1,ox:0,oy:0};
const MODES=[["A","A alone"],["B","B alone"],["and","A and B"],["or","A or B"],["minus","A without B"],["xor","just one of them"]];
const ZOOMS=[1,2,4,8,16,32,64];
let G=null,off=null;

// one layer: is the number in square j lit? j counts odd numbers from 0, so the number is 2j + 1
function baseOf(L){
  if(L.kind==="primes")return j=>isPrime(2*j+1);
  if(L.kind==="sieve")return j=>{const n=2*j+1;return n>1&&(SPF[n]>L.upto||SPF[n]===n);};
  if(L.kind==="rep"){const r=REPS[L.rep],b=r.block,len=b.length;return j=>{let x=2*j+1,s=0,k=0;while(x>0){if(x%2)s+=b[k%len];x=Math.floor(x/2);k++;}return s%r.mod===0;};}
  const f=FAMS[L.fam],end=f.ends[L.lu],step=LU[L.lu].step,cache=new Map();
  return j=>{const v=step(2*j+1,f.place);let k=cache.get(v);if(k===undefined){k=end(v);cache.set(v,k);}return k===L.key;};
}
function keysOf(L,N){
  const f=FAMS[L.fam],end=f.ends[L.lu],step=LU[L.lu].step,count=new Map();
  for(let j=0;j<N;j++){const k=end(step(2*j+1,f.place));count.set(k,(count.get(k)||0)+1);}
  return [...count.keys()].sort((a,b)=>count.get(b)-count.get(a));
}
function sayLayer(L){
  const sl=L.slide?", slid over by "+fmt(L.slide)+(Math.abs(L.slide)===1?" square":" squares"):"";
  if(L.kind==="primes")return "the primes"+sl;
  if(L.kind==="sieve")return "what is left after striking out the multiples of every prime up to "+L.upto+sl;
  if(L.kind==="rep"){const r=REPS[L.rep];return "places "+r.name+", reading a multiple of "+r.mod+(r.same?" (the same as the number dividing by "+r.mod+")":"")+sl;}
  return FAMS[L.fam].name+" read with "+LU[L.lu].name+", "+nameOf(L.key)+sl;
}
function build(){
  const w=S.width,N=w*w;
  ["A","B"].forEach(id=>{const L=S[id];if(L.kind==="fam"){L.keys=keysOf(L,N);if(L.keys.indexOf(L.key)<0)L.key=L.keys[Math.min(id==="A"&&L.fam===1&&L.lu==="one"?1:0,L.keys.length-1)];}});
  const mk=L=>{const base=baseOf(L),m=new Uint8Array(N),k=L.slide;for(let i=0;i<N;i++){const j=i+k;m[i]=j>=0&&base(j)?1:0;}return m;};
  const a=mk(S.A),b=S.mode==="A"?a:mk(S.B),lit=new Uint8Array(N);
  for(let i=0;i<N;i++){const x=a[i],y=b[i];lit[i]=S.mode==="A"?x:S.mode==="B"?y:S.mode==="and"?x&y:S.mode==="or"?x|y:S.mode==="minus"?x&(1-y):x^y;}
  // a column is dead when its numbers share a factor with the row step, so that every number in it divides by that factor
  const gcd=(x,y)=>y?gcd(y,x%y):x,cols=[...Array(w).keys()],live=cols.filter(c=>gcd(2*c+1,w)===1),dead=cols.filter(c=>gcd(2*c+1,w)!==1);
  G={w:w,N:N,a:a,b:b,lit:lit,cols:cols,sorted:live.concat(dead),live:live.length};
}
function css(){const c=getComputedStyle(document.documentElement),g=k=>c.getPropertyValue(k).trim();
  return {lit:g("--lg"),pr:g("--lo"),bg:g("--panel"),edge:g("--edge"),fg:g("--fg"),muted:g("--muted"),ink:g("--on-cat")||"#100e1a",line:g("--line")};}
const hex=v=>{const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(v)||[0,"80","80","80"];return [parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16)];};
const kind=i=>G.lit[i]+(S.primes&&isPrime(2*i+1)?2:0);
function render(){
  const w=G.w,c=css();off=document.createElement("canvas");off.width=off.height=w;
  const g=off.getContext("2d"),img=g.createImageData(w,w),d=img.data,P=[hex(c.bg),hex(c.lit),hex(c.pr),hex(c.pr)];
  const co=S.sort?G.sorted:G.cols;
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){const p=P[kind(y*w+co[x])],j=4*(y*w+x);d[j]=p[0];d[j+1]=p[1];d[j+2]=p[2];d[j+3]=255;}
  g.putImageData(img,0,0);
}
function clamp(){const v=G.w/S.zoom;S.ox=Math.max(0,Math.min(G.w-v,S.ox));S.oy=Math.max(0,Math.min(G.w-v,S.oy));}
function paint(){
  const cv=$("view"),box=cv.parentElement.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1),c=css(),g=cv.getContext("2d");
  const side=Math.max(240,Math.min(box.width,window.innerHeight*0.86));
  cv.style.width=side+"px";cv.style.height=side+"px";cv.width=cv.height=Math.round(side*dpr);
  clamp();
  const v=G.w/S.zoom,px=cv.width/v,w=G.w;
  g.imageSmoothingEnabled=false;g.fillStyle=c.bg;g.fillRect(0,0,cv.width,cv.height);
  if(px<14*dpr){g.drawImage(off,S.ox,S.oy,v,v,0,0,cv.width,cv.height);return;}
  const gap=Math.max(1,Math.round(px/18)),x0=Math.floor(S.ox),y0=Math.floor(S.oy),text=px>=34*dpr,co=S.sort?G.sorted:G.cols;
  g.textAlign="center";g.textBaseline="middle";
  for(let y=y0;y<Math.min(w,y0+Math.ceil(v)+1);y++)for(let x=x0;x<Math.min(w,x0+Math.ceil(v)+1);x++){
    const i=y*w+co[x],k=kind(i),sx=(x-S.ox)*px,sy=(y-S.oy)*px;
    if(k&1){g.fillStyle=c.lit;g.fillRect(sx+gap,sy+gap,px-2*gap,px-2*gap);}
    else if(k===0){g.strokeStyle=c.line;g.lineWidth=1;g.strokeRect(sx+gap+.5,sy+gap+.5,px-2*gap-1,px-2*gap-1);}
    if(k&2){const inset=k===3?Math.max(gap+2,px*0.14):gap;g.fillStyle=c.pr;g.fillRect(sx+inset,sy+inset,px-2*inset,px-2*inset);}
    if(text){const str=String(2*i+1),fs=Math.min(px*0.28,px*1.3/str.length);g.font="500 "+fs+"px 'IBM Plex Mono',ui-monospace,Consolas,monospace";g.fillStyle=k?c.ink:c.muted;g.fillText(str,sx+px/2,sy+px/2+fs*0.05);}
  }
}
function describe(){
  const N=G.N;let lit=0,pr=0,both=0;
  for(let i=0;i<N;i++){const p=isPrime(2*i+1);if(G.lit[i])lit++;if(p)pr++;if(p&&G.lit[i])both++;}
  const pct=(a,b)=>b?(a/b*63).toFixed(1)+" of 63 ("+(a/b*100).toFixed(1)+"%)":"none";
  const how=S.mode==="A"?"A alone":S.mode==="B"?"B alone":S.mode==="and"?"where A and B are both lit":S.mode==="or"?"where A or B is lit":S.mode==="minus"?"A with B taken away":"where just one of A and B is lit";
  $("what").textContent="Green is "+how+". A: "+sayLayer(S.A)+"."+(S.mode==="A"?"":" B: "+sayLayer(S.B)+".")+" The first "+fmt(N)+" odd numbers, "+G.w+" to a row. "+
    fmt(lit)+" squares are green, "+pct(lit,N)+". "+pct(both,lit)+" of the green squares are prime, against "+pct(pr-both,N-lit)+" of the rest."+
    (lit&&both===lit&&pr===both?" The green is exactly the primes.":lit&&pr===both?" Every prime is green.":"")+
    (S.sort?(G.live===G.w?" At this width every column is live, so sorting the columns changes nothing. Try 105 or 255.":" The columns are sorted: the "+G.live+" live ones first. The other "+(G.w-G.live)+" hold no prime past the first row."):"");
}

/* ---------- controls ---------- */
function sel(host,opts,val,on){const s=h("select",null,null,host);opts.forEach(o=>{const e=h("option",null,o[1],s);e.value=String(o[0]);});s.value=String(val);s.addEventListener("change",()=>on(s.value));return s;}
function layerUI(id){
  const L=S[id],host=$("lay"+id);host.textContent="";
  sel(host,[["fam","a family's ending"],["rep","a repeating family"],["sieve","the sieve"],["primes","the primes"]],L.kind,v=>{L.kind=v;L.key=null;refresh(true,true);});
  if(L.kind==="fam"){
    sel(host,FAMS.map((f,i)=>[i,f.name]),L.fam,v=>{L.fam=+v;L.key=null;refresh(true,true);});
    sel(host,Object.keys(LU).map(k=>[k,LU[k].name]),L.lu,v=>{L.lu=v;L.key=null;refresh(true,true);});
    sel(host,(L.keys||[]).slice(0,10).map(k=>[k,short(k)]),L.key,v=>{L.key=v;refresh(true,false);});
  }else if(L.kind==="rep")sel(host,REPS.map((r,i)=>[i,"places "+r.name+", multiples of "+r.mod]),L.rep,v=>{L.rep=+v;refresh(true,false);});
  else if(L.kind==="sieve")sel(host,SIEVES.map(p=>[p,"strike out up to "+p]),L.upto,v=>{L.upto=+v;refresh(true,false);});
  const lab=h("label","slide",null,host);h("span",null,"slide over by",lab);
  const inp=h("input",null,null,lab);inp.type="number";inp.min=-MAXSLIDE;inp.max=MAXSLIDE;inp.step=1;inp.value=L.slide;inp.setAttribute("aria-label","Slide layer "+id+" over by this many squares");
  inp.addEventListener("input",()=>{const v=Math.max(-MAXSLIDE,Math.min(MAXSLIDE,Math.round(Number(inp.value)||0)));if(v!==L.slide){L.slide=v;refresh(true,false);}});
}
function press(id,val){document.querySelectorAll("#"+id+" button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===String(val)));}
function refresh(rebuild,ui){
  if(rebuild)build();
  if(ui){layerUI("A");layerUI("B");}
  $("rowB").style.opacity=S.mode==="A"?"0.5":"";
  render();press("mode",S.mode);press("sort",S.sort?"yes":"no");press("primes",S.primes?"on":"off");press("width",S.width);press("zoom",S.zoom);
  paint();describe();$("spot").textContent="";
}
function chips(id,list,label,on){list.forEach(v=>{const b=h("button",null,label(v),$(id));b.type="button";b.dataset.v=String(v);b.addEventListener("click",()=>on(v));});}
chips("mode",MODES.map(m=>m[0]),v=>MODES.find(m=>m[0]===v)[1],v=>{S.mode=v;refresh(true,false);});
chips("primes",["on","off"],v=>v==="on"?"show the primes":"hide them",v=>{S.primes=v==="on";refresh(false,false);});
chips("sort",["no","yes"],v=>v==="no"?"as counted":"live columns first",v=>{S.sort=v==="yes";refresh(false,false);});
chips("width",[64,105,128,255,256,512],v=>String(v),v=>{S.width=v;S.zoom=1;S.ox=S.oy=0;refresh(true,true);});
function zoomTo(z,cx,cy){const v=G.w/z;S.zoom=z;S.ox=cx-v/2;S.oy=cy-v/2;press("zoom",z);paint();}
chips("zoom",ZOOMS,v=>v===1?"whole map":v+"×",v=>{const o=G.w/S.zoom;zoomTo(v,S.ox+o/2,S.oy+o/2);});
const fam=(f,key,slide,lu)=>({kind:"fam",fam:f,lu:lu||"one",key:key,rep:0,upto:17,slide:slide||0});
const rep=(i,slide)=>({kind:"rep",fam:1,lu:"one",key:null,rep:i,upto:17,slide:slide||0});
const sieve=p=>({kind:"sieve",fam:1,lu:"one",key:null,rep:0,upto:p,slide:0});
const PRESETS=[
  ["3 6 9 13 alone",()=>({A:fam(1,"22"),B:fam(1,"22",1),mode:"A"})],
  ["3 6 9 13 without itself slid by 1",()=>({A:fam(1,"22"),B:fam(1,"22",1),mode:"minus"})],
  ["3 6 9 13 without the plain 369",()=>({A:fam(1,"22"),B:fam(0,"33"),mode:"minus"})],
  ["3 6 9 13 and the 1010 family",()=>({A:fam(1,"22"),B:rep(0),mode:"and"})],
  ["the 1010 family or 1 2 4 3",()=>({A:rep(0),B:rep(1),mode:"or"})],
  ["the sieve up to 17",()=>({A:sieve(17),B:rep(0),mode:"A"})],
  ["the sieve up to 727",()=>({A:sieve(727),B:rep(0),mode:"A"})]
];
PRESETS.forEach(p=>{const b=h("button",null,p[0],$("try"));b.type="button";b.addEventListener("click",()=>{const s=p[1]();S.A=s.A;S.B=s.B;S.mode=s.mode;S.primes=true;refresh(true,true);});});

/* ---------- moving around and reading off ---------- */
(function(){
  const cv=$("view");let drag=null,lastTap=0;
  const at=ev=>{const r=cv.getBoundingClientRect(),v=G.w/S.zoom;return {x:S.ox+(ev.clientX-r.left)/r.width*v,y:S.oy+(ev.clientY-r.top)/r.height*v,v:v,r:r};};
  function spot(ev){
    const p=at(ev),x=Math.floor(p.x),y=Math.floor(p.y);if(x<0||x>=G.w||y<0||y>=G.w)return;
    const i=y*G.w+(S.sort?G.sorted:G.cols)[x],n=2*i+1,yn=v=>v?"lit":"not lit";
    $("spot").textContent=fmt(n)+(n===1?" is neither prime nor not":isPrime(n)?" is prime":" is "+fmt(SPF[n])+" × "+fmt(n/SPF[n]))+". Layer A is "+yn(G.a[i])+" here"+(S.mode==="A"?"":", layer B is "+yn(G.b[i]))+", so the square is "+(G.lit[i]?"green":"not green")+".";
  }
  cv.addEventListener("pointerdown",ev=>{cv.setPointerCapture(ev.pointerId);drag={x:ev.clientX,y:ev.clientY,ox:S.ox,oy:S.oy,moved:false};cv.classList.add("drag");});
  cv.addEventListener("pointermove",ev=>{
    if(drag){const p=at(ev);if(Math.abs(ev.clientX-drag.x)+Math.abs(ev.clientY-drag.y)>4)drag.moved=true;
      S.ox=drag.ox-(ev.clientX-drag.x)/p.r.width*p.v;S.oy=drag.oy-(ev.clientY-drag.y)/p.r.height*p.v;paint();return;}
    spot(ev);
  });
  const up=ev=>{if(!drag)return;const moved=drag.moved;drag=null;cv.classList.remove("drag");
    if(!moved){spot(ev);const now=Date.now();if(now-lastTap<350){const p=at(ev),i=ZOOMS.indexOf(S.zoom);zoomTo(ZOOMS[(i+1)%ZOOMS.length],p.x,p.y);lastTap=0;}else lastTap=now;}};
  cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",()=>{drag=null;cv.classList.remove("drag");});
  window.addEventListener("resize",()=>{if(G)paint();});
})();

/* ---------- the sieve, counted for the map's largest size, and the two searches from the tool ---------- */
(function(){
  const N=512*512,t=$("sv");let pr=0;for(let i=0;i<N;i++)if(isPrime(2*i+1))pr++;
  const hr=h("tr",null,null,h("thead",null,null,t));["Strike out the multiples of","Squares left","Of those, prime"].forEach(x=>h("th",null,x,hr));
  const tb=h("tbody",null,null,t);
  [["nothing",1],["3",3],["3 and 5",5],["3, 5 and 7",7],["every prime up to 17",17],["every prime up to 61",61],["every prime up to 727",727]].forEach(q=>{
    let left=0;for(let i=1;i<N;i++){const n=2*i+1;if(SPF[n]>q[1]||SPF[n]===n)left++;}
    const tr=h("tr",null,null,tb);h("th",null,q[0],tr);h("td","mono",fmt(left),tr);h("td","mono",(pr/left*63).toFixed(1)+" of 63 ("+(pr/left*100).toFixed(1)+"%)",tr);
  });
  const D=window.OVERLAY;if(!D)return;
  const lay=x=>x[0]+" "+(x[0]==="3 6 9 12"&&x[1]===27?"signal loop":"ends at "+x[1]),sg=v=>(v>0?"+":"")+(v*0.63).toFixed(2)+" of 63 ("+(v>0?"+":"")+v.toFixed(2)+" percentage points)";
  const a=D.slide.rows[0],b=D.subtract.rows[0];
  $("m1").textContent="I slid each of "+D.layers.length+" endings by every amount from "+((D.slides-1)/2)+" squares one way to "+((D.slides-1)/2)+" the other, on the 22-bit numbers. About "+(D.base*0.63).toFixed(1)+" of every 63 of those are prime ("+D.base+"%). The best slide was "+
    lay(a.b)+" moved by "+fmt(a.slide)+": the share of primes inside the green came out "+sg(a.gap)+" against the rest. On the 23-bit numbers, which the search never saw, the same slide gave "+sg(a.fresh)+".";
  $("m2").textContent="Then every 3 6 9 13 ending with every slid ending taken away: "+fmt(D.subtract.tries)+" tries. The best was "+lay(b.a)+" without "+lay(b.b)+" slid by "+fmt(b.slide)+", at "+sg(b.gap)+
    ". On fresh numbers it gave "+sg(b.fresh)+". Of the "+D.subtract.rows.length+" pairings, "+D.subtract.kept+" kept their direction on fresh numbers and stood clear of luck. "+D.subtract.rows.filter(r=>r.gap*r.fresh<0).length+" reversed.";
  const cb=Math.max(D.slide.c_best_score,D.subtract.c_best_score),cl=D.slide.c_fresh_clear+D.subtract.c_fresh_clear,cn=D.slide.rows.length+D.subtract.rows.length;
  $("m3").textContent="With every multiple of 3, 5, 7, 11 and 13 removed first, the best score over all those tries fell from "+Math.max(a.score,b.score).toFixed(1)+" to "+cb.toFixed(1)+
    ". The luckiest of that many tries scores about 5, so a little is left, and 17 and the primes above it are still in play. On fresh numbers "+cl+" of the "+cn+
    " best picks scored 2 or more and none reached 3. Chance alone would give 2 or 3 of them, but these picks overlap heavily, so I can't call that a signal without a larger fresh test.";
})();

S.A.key="22";S.B.key="22";
refresh(true,true);
})();
