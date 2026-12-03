// Where the Primes Fall: the aligned pictures of where numbers end, with every prime marked in orange.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const M1=[1,3,6,9];for(let d=10;M1.length<80;d+=10)M1.push(d+3,d+5,d+8);
const FIB=[1,2];while(FIB.length<80)FIB.push(FIB[FIB.length-1]+FIB[FIB.length-2]);
const FAMS=[
  {name:"3 6 9 12",label:"the plain 369",place:k=>3*(k+1)},
  {name:"3 6 9 13",label:"one bump, at 13",place:k=>3*(k+1)+(k===3?1:0)},
  {name:"1 3 6 9 13",label:"a 1 in front",place:k=>M1[k]},
  {name:"1 3 7 1 3 7",label:"1 3 7 on repeat",place:k=>[1,3,7][k%3]},
  {name:"7 14 21",label:"the 7 14 21",place:k=>7*(k+1)},
  {name:"5 10 15",label:"the 5s",place:k=>5*(k+1)},
  {name:"8 16 24",label:"the 8s",place:k=>8*(k+1)},
  {name:"1 2 3 4",label:"counting numbers",place:k=>k+1},
  {name:"1 2 3 5 8",label:"Fibonacci numbers",place:k=>FIB[k]},
  {name:"1 4 9 16",label:"squares",place:k=>(k+1)*(k+1)}
];
// Three ways to line a number's bits up with a family's places.
//   one    the 1 at the end: drop the 1's bit and put it last, then read the string with the places in order
//   first  the first place at the end: bits the usual way, places worth 6, 9, 12 ... and then 3 under the top bit
//   usual  neither moved
function stepOne(x,place){let s=0,k=0,first=x%2;x=Math.floor(x/2);while(x>0){if(x%2)s+=place(k);x=Math.floor(x/2);k++;}return s+(first?place(k):0);}
function stepFirst(x,place){let s=0,k=0;while(x>1){if(x%2)s+=place(k+1);x=Math.floor(x/2);k++;}return s+(x===1?place(0):0);}
function stepUsual(x,place){let s=0,k=0;while(x>0){if(x%2)s+=place(k);x=Math.floor(x/2);k++;}return s;}
const LU={one:{step:stepOne,chip:"the 1 at the end",say:f=>"read with the 1 at the end"},
          first:{step:stepFirst,chip:"the first place at the end",say:f=>"read with the first place, worth "+f.place(0)+", moved to the end"},
          usual:{step:stepUsual,chip:"neither moved",say:f=>"read the usual way, nothing moved"}};
// where a number ends: a key naming the loop, smallest member first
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
const nameOf=key=>key.indexOf("→")<0?"ends at "+key:"loop "+key;
const short=key=>key.indexOf("→")<0?key:"loop "+key.split(" → ")[0];
function css(){const c=getComputedStyle(document.documentElement),g=k=>c.getPropertyValue(k).trim();
  return {lit:g("--lg"),pr:g("--lo"),bg:g("--panel"),edge:g("--edge"),fg:g("--fg"),muted:g("--muted"),ink:g("--on-cat")||"#100e1a",line:g("--line")};}
const hex=v=>{const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(v)||[0,"80","80","80"];return [parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16)];};

/* ---------- primes: the smallest prime factor of every number up to the top of the largest map ---------- */
const TOP=2*512*512+2,SPF=new Uint32Array(TOP+1);
for(let i=2;i<=TOP;i++)if(!SPF[i]){for(let j=i;j<=TOP;j+=i)if(!SPF[j])SPF[j]=i;}
const isPrime=n=>n>1&&SPF[n]===n;

/* ---------- state ---------- */
const S={fam:1,lu:"one",key:null,width:256,step:2,show:"both",zoom:1,ox:0,oy:0};
const ZOOMS=[1,2,4,8,16,32,64];
const STEPS=[
  ["as counted","counted along the rows in order"],
  ["sort the columns","with the columns in order of what they add to the reading"],
  ["sort the rows","with the columns and the rows both in order of what they add"],
  ["stack by reading","stacked by reading: one bar for each reading, as tall as the count of numbers that have it, with the primes among them in orange at the foot"]
];
let G=null,off=null;

// Odd numbers, a power of two to a row. The number in row r, column c is 2(W r + c) + 1, and its reading
// splits into a part that depends only on the column and a part that depends only on the row.
function build(){
  const f=FAMS[S.fam],w=S.width,R=w,lg=Math.round(Math.log2(w));
  const A=new Array(w),B=new Array(R),rd=x=>LU[S.lu].step(x,f.place),P=f.place;
  // the number is 2(W r + c) + 1: its 1's bit is set, the column fills the next lg bits and the row fills the rest
  for(let c=0;c<w;c++){let s=S.lu==="usual"?P(0):S.lu==="first"?P(1):0;const sh=S.lu==="usual"?1:S.lu==="first"?2:0;for(let k=0;k<lg;k++)if(c>>k&1)s+=P(k+sh);A[c]=s;}
  for(let r=1;r<R;r++){
    let s=0,len=0;for(let j=0;(r>>j)>0;j++)len=j+1;
    for(let j=0;j<len;j++)if(r>>j&1){
      if(S.lu==="one")s+=P(lg+j);else if(S.lu==="usual")s+=P(lg+1+j);else if(j<len-1)s+=P(lg+2+j);
    }
    B[r]=s+(S.lu==="one"?P(lg+len):S.lu==="first"?P(0):0);
  }
  B[0]=-1;                                        // the first row is short numbers; its reading is worked out directly
  const reading=(r,c)=>r===0?rd(2*c+1):A[c]+B[r];
  for(let t=0;t<300;t++){const r=1+(t*37)%(R-1),c=(t*101)%w;if(reading(r,c)!==rd(2*(w*r+c)+1))console.error("primemap: reading split is wrong at",r,c);}
  const end=f.ends[S.lu];
  const cols=[...Array(w).keys()],rowsI=[...Array(R).keys()];
  const keyOf=new Map(),count=new Map(),read=new Int32Array(w*R),ends=new Array(w*R),tally=new Map();
  for(let r=0;r<R;r++)for(let c=0;c<w;c++){
    const v=reading(r,c),i=r*w+c;read[i]=v;
    let k=keyOf.get(v);if(k===undefined){k=end(v);keyOf.set(v,k);}
    ends[i]=k;count.set(k,(count.get(k)||0)+1);
    const n=2*i+1;let t=tally.get(v);if(!t){t={v:v,n:0,p:0,key:k};tally.set(v,t);}t.n++;if(isPrime(n))t.p++;
  }
  const keys=[...count.keys()].sort((a,b)=>count.get(b)-count.get(a));
  G={w:w,R:R,A:A,B:B,read:read,ends:ends,keys:keys,count:count,
     colSorted:cols.slice().sort((a,b)=>A[a]-A[b]||a-b),rowSorted:rowsI.slice().sort((a,b)=>B[a]-B[b]||a-b),cols:cols,rowsI:rowsI,
     bars:[...tally.values()].sort((a,b)=>a.v-b.v)};
  if(keys.indexOf(S.key)<0)S.key=keys[Math.min(1,keys.length-1)];
}
const order=()=>({co:S.step>=1?G.colSorted:G.cols,ro:S.step>=2?G.rowSorted:G.rowsI});
// what a cell is: 0 neither, 1 ends here, 2 prime, 3 both, after the Show setting is applied
function kind(i){const on=G.ends[i]===S.key,pr=isPrime(2*i+1);
  if(S.show==="ending")return on?1:0;if(S.show==="primes")return pr?2:0;if(S.show==="inside")return on?(pr?3:1):0;return (on?1:0)+(pr?2:0);}
function render(){
  const w=G.w,R=G.R,c=css(),o=order();off=document.createElement("canvas");off.width=w;off.height=R;
  const g=off.getContext("2d"),img=g.createImageData(w,R),d=img.data,P=[hex(c.bg),hex(c.lit),hex(c.pr),hex(c.pr)];
  for(let y=0;y<R;y++)for(let x=0;x<w;x++){const p=P[kind(o.ro[y]*w+o.co[x])],j=4*(y*w+x);d[j]=p[0];d[j+1]=p[1];d[j+2]=p[2];d[j+3]=255;}
  g.putImageData(img,0,0);
}
function clamp(){const v=G.w/S.zoom;S.ox=Math.max(0,Math.min(G.w-v,S.ox));S.oy=Math.max(0,Math.min(G.R-v,S.oy));}
function paint(){
  const cv=$("view"),box=cv.parentElement.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1),c=css();
  const g=cv.getContext("2d");
  if(S.step===3){
    const wcss=Math.max(240,box.width),hcss=Math.min(380,wcss*0.55);cv.style.width="100%";cv.style.height=hcss+"px";cv.width=Math.round(wcss*dpr);cv.height=Math.round(hcss*dpr);
    g.fillStyle=c.bg;g.fillRect(0,0,cv.width,cv.height);
    const bars=G.bars,top=Math.max.apply(null,bars.map(b=>b.n)),bw=cv.width/bars.length,room=cv.height-8*dpr;
    bars.forEach((b,i)=>{
      const x=Math.floor(i*bw),ww=Math.max(1,Math.ceil(bw)-(bw>4?1:0)),hh=Math.max(2*dpr,b.n/top*room),hp=b.p/top*room;
      if(S.show!=="primes"){g.fillStyle=b.key===S.key?c.lit:c.edge;g.fillRect(x,cv.height-hh,ww,hh);}
      if(S.show!=="ending"&&b.p&&(S.show!=="inside"||b.key===S.key)){g.fillStyle=c.pr;g.fillRect(x,cv.height-Math.max(dpr,hp),ww,Math.max(dpr,hp));}
    });
    return;
  }
  const side=Math.max(240,Math.min(box.width,window.innerHeight*0.86));
  cv.style.width=side+"px";cv.style.height=side+"px";cv.width=cv.height=Math.round(side*dpr);
  clamp();
  const v=G.w/S.zoom,px=cv.width/v,o=order(),w=G.w;
  g.imageSmoothingEnabled=false;g.fillStyle=c.bg;g.fillRect(0,0,cv.width,cv.height);
  if(px<14*dpr){g.drawImage(off,S.ox,S.oy,v,v,0,0,cv.width,cv.height);return;}
  // zoomed in: draw each square, a prime as an orange square inside its own, and the number when there is room
  const gap=Math.max(1,Math.round(px/18)),x0=Math.floor(S.ox),y0=Math.floor(S.oy),text=px>=34*dpr;
  g.textAlign="center";g.textBaseline="middle";
  for(let y=y0;y<Math.min(G.R,y0+Math.ceil(v)+1);y++)for(let x=x0;x<Math.min(w,x0+Math.ceil(v)+1);x++){
    const i=o.ro[y]*w+o.co[x],k=kind(i),sx=(x-S.ox)*px,sy=(y-S.oy)*px,n=2*i+1;
    if(k&1){g.fillStyle=c.lit;g.fillRect(sx+gap,sy+gap,px-2*gap,px-2*gap);}
    else if(k===0){g.strokeStyle=c.line;g.lineWidth=1;g.strokeRect(sx+gap+.5,sy+gap+.5,px-2*gap-1,px-2*gap-1);}
    if(k&2){const inset=k===3?Math.max(gap+2,px*0.14):gap;g.fillStyle=c.pr;g.fillRect(sx+inset,sy+inset,px-2*inset,px-2*inset);}
    if(text){const str=String(n),fs=Math.min(px*0.28,px*1.3/str.length);g.font="500 "+fs+"px 'IBM Plex Mono',ui-monospace,Consolas,monospace";g.fillStyle=k?c.ink:c.muted;g.fillText(str,sx+px/2,sy+px/2+fs*0.05);}
  }
}
function describe(){
  const f=FAMS[S.fam],N=G.w*G.R;let pr=0,on=0,both=0;
  for(let i=0;i<N;i++){const p=isPrime(2*i+1),o=G.ends[i]===S.key;if(p)pr++;if(o)on++;if(p&&o)both++;}
  const pct=(a,b)=>b?(a/b*63).toFixed(1)+" of 63 ("+(a/b*100).toFixed(1)+"%)":"none";
  $("what").textContent=f.name+" ("+f.label+"), "+LU[S.lu].say(f)+", "+nameOf(S.key)+". The first "+fmt(N)+" odd numbers, "+G.w+" to a row, "+STEPS[S.step][1]+". "+
    fmt(pr)+" of them are prime, "+pct(pr,N)+". "+fmt(on)+" end here, and "+pct(both,on)+" of those are prime, against "+pct(pr-both,N-on)+" of the rest."+(S.zoom>1&&S.step<3?" Zoomed in "+S.zoom+" times.":"");
  $("say1").textContent="For the map as it is set now: "+pct(both,on)+" of the "+fmt(on)+" numbers that end here are prime, and "+pct(pr-both,N-on)+" of the "+fmt(N-on)+
    " that don't. Try other families and endings. The two shares stay close, and the orange is spread through the green bands and the gaps between them alike.";
}
// The primes that end here, set against look-alikes that end here: numbers with no factor up to 13 that are not prime.
function profile(){
  const f=FAMS[S.fam],N=G.w*G.R,t=$("prof");t.textContent="";
  const grp=()=>({n:0,ones:0,read:0,last:[0,0,0,0],by7:[0,0,0,0,0,0,0],twin:0,pairs:0,again:0,run:0,best:0,prev:false,seen:0});
  const P=grp(),L=grp(),A=grp(),pos=[];let nth=0,looks=0;
  const add=(g,i,n)=>{g.n++;let x=n,c=0;while(x){c+=x&1;x=Math.floor(x/2);}g.ones+=c;g.read+=G.read[i];const d=n%10;g.last[d===1?0:d===3?1:d===7?2:d===9?3:0]+=(d===1||d===3||d===7||d===9)?1:0;g.by7[n%7]++;};
  const seq=(g,on)=>{if(g.seen&&g.prev){g.pairs++;if(on)g.again++;}g.seen++;g.prev=on;if(on){g.run++;if(g.run>g.best)g.best=g.run;}else g.run=0;};
  for(let i=1;i<N;i++){
    const n=2*i+1,on=G.ends[i]===S.key,pr=isPrime(n);
    if(pr){nth++;const tw=isPrime(n-2)||isPrime(n+2);add(A,i,n);if(tw)A.twin++;seq(P,on);if(on){add(P,i,n);if(tw)P.twin++;if(pos.length<14)pos.push(nth);}}
    else if(SPF[n]>13){looks++;seq(L,on);if(on)add(L,i,n);}
  }
  const pc=(a,b)=>b?(a/b*63).toFixed(1)+" of 63 ("+(a/b*100).toFixed(1)+"%)":"none",p63=(a,b)=>b?(a/b*63).toFixed(1):"none",av=(a,b)=>b?(a/b).toFixed(2):"none",row=(name,a,b,c)=>{const tr=h("tr",null,null,tb);h("th",null,name,tr);[a,b,c].forEach(x=>h("td","mono",x,tr));};
  const hr=h("tr",null,null,h("thead",null,null,t));["","Primes that end here","Look-alikes that end here","All primes on the map"].forEach(x=>h("th",null,x,hr));
  const tb=h("tbody",null,null,t),dash="";
  row("How many",fmt(P.n),fmt(L.n),fmt(A.n));
  row("Share of its kind that ends here",pc(P.n,A.n),pc(L.n,looks),dash);
  row("Average number of 1s",av(P.ones,P.n),av(L.ones,L.n),av(A.ones,A.n));
  row("Average reading",av(P.read,P.n),av(L.read,L.n),av(A.read,A.n));
  row("Last digit 1, 3, 7, 9, each out of 63",P.last.map(x=>p63(x,P.n)).join("  "),L.last.map(x=>p63(x,L.n)).join("  "),A.last.map(x=>p63(x,A.n)).join("  "));
  row("Leaves 1 to 6 on dividing by 7, each out of 63",P.by7.slice(1).map(x=>p63(x,P.n)).join("  "),L.by7.slice(1).map(x=>p63(x,L.n)).join("  "),A.by7.slice(1).map(x=>p63(x,A.n)).join("  "));
  row("The next one of its kind also ends here",pc(P.again,P.pairs),pc(L.again,L.pairs),dash);
  row("Longest run in a row",String(P.best),String(L.best),dash);
  row("Twins: the number 2 above or below is prime",pc(P.twin,P.n),dash,pc(A.twin,A.n));
  const ord=k=>k+(k%100>10&&k%100<14?"th":k%10===1?"st":k%10===2?"nd":k%10===3?"rd":"th");
  $("profpos").textContent=pos.length?"Counting the primes in order from 3, the ones that end here are the "+pos.map(ord).join(", ")+(P.n>pos.length?" and so on":"")+". If endings were dealt out at random, "+
    pc(P.n,A.n)+" of the time the next prime would end here too. It does "+pc(P.again,P.pairs)+" of the time.":"No prime on this map ends here.";
}
function press(id,val){document.querySelectorAll("#"+id+" button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===String(val)));}
function endChips(){
  const host=$("end");host.textContent="";
  G.keys.slice(0,8).forEach(k=>{const b=h("button",null,short(k),host);b.type="button";b.dataset.v=k;b.title=nameOf(k)+", "+fmt(G.count.get(k))+" numbers";b.addEventListener("click",()=>{S.key=k;refresh(false);});});
}
function refresh(rebuild){
  if(rebuild){build();endChips();}
  render();
  press("fam",S.fam);press("lu",S.lu);press("end",S.key);press("step",S.step);press("show",S.show);press("width",S.width);press("zoom",S.zoom);
  $("zoom").parentElement.style.visibility=S.step===3?"hidden":"";
  paint();describe();profile();$("spot").textContent="";
}

/* ---------- controls ---------- */
function chips(id,list,label,on){list.forEach(v=>{const b=h("button",null,label(v),$(id));b.type="button";b.dataset.v=String(v);b.addEventListener("click",()=>on(v));});}
chips("fam",FAMS.map((f,i)=>i),i=>FAMS[i].name,i=>{S.fam=i;S.key=null;refresh(true);});
chips("lu",Object.keys(LU),k=>LU[k].chip,k=>{S.lu=k;S.key=null;refresh(true);});
chips("step",[0,1,2,3],i=>(i+1)+". "+STEPS[i][0],i=>{S.step=i;refresh(false);});
chips("show",["both","primes","ending","inside"],v=>({both:"ending and primes",primes:"primes only",ending:"ending only",inside:"only what ends here"})[v],v=>{S.show=v;refresh(false);});
chips("width",[64,128,256,512],v=>String(v),v=>{S.width=v;S.zoom=1;S.ox=S.oy=0;refresh(true);});
function zoomTo(z,cx,cy){const v=G.w/z;S.zoom=z;S.ox=cx-v/2;S.oy=cy-v/2;press("zoom",z);paint();describe();}
chips("zoom",ZOOMS,v=>v===1?"whole map":v+"×",v=>{const o=G.w/S.zoom;zoomTo(v,S.ox+o/2,S.oy+o/2);});

/* ---------- moving around and reading off ---------- */
(function(){
  const cv=$("view");let drag=null,lastTap=0;
  const at=ev=>{const r=cv.getBoundingClientRect(),v=G.w/S.zoom;return {x:S.ox+(ev.clientX-r.left)/r.width*v,y:S.oy+(ev.clientY-r.top)/r.height*v,v:v,r:r};};
  function spot(ev){
    const r=cv.getBoundingClientRect(),f=FAMS[S.fam];
    if(S.step===3){const fx=(ev.clientX-r.left)/r.width;if(fx<0||fx>=1)return;const b=G.bars[Math.floor(fx*G.bars.length)];
      $("spot").textContent="Reading "+fmt(b.v)+": "+fmt(b.n)+(b.n===1?" number has it, ":" numbers have it, ")+(b.p===0?"none of them prime":b.p===b.n?(b.n===1?"and it is prime":"all of them prime"):fmt(b.p)+" of them prime")+". It "+nameOf(b.key).replace(/^ends/,"ends").replace(/^loop/,"ends in the loop")+".";return;}
    const p=at(ev),x=Math.floor(p.x),y=Math.floor(p.y);if(x<0||x>=G.w||y<0||y>=G.R)return;
    const o=order(),c=o.co[x],rw=o.ro[y],i=rw*G.w+c,n=2*i+1,v=G.read[i];
    $("spot").textContent=fmt(n)+(n===1?" is neither prime nor not":isPrime(n)?" is prime":" is "+fmt(SPF[n])+" × "+fmt(n/SPF[n]))+". It reads as "+fmt(v)+
      (rw>0?" (its column adds "+fmt(G.A[c])+", its row adds "+fmt(G.B[rw])+")":"")+", and "+nameOf(G.ends[i]).replace(/^loop/,"ends in the loop")+".";
  }
  cv.addEventListener("pointerdown",ev=>{if(S.step===3)return;cv.setPointerCapture(ev.pointerId);drag={x:ev.clientX,y:ev.clientY,ox:S.ox,oy:S.oy,moved:false};cv.classList.add("drag");});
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

refresh(true);
})();
