// The 13 Times Table: every product from 1 x 1 to 13 x 13, counted in the browser.
(function(){
"use strict";
const N=13,$=id=>document.getElementById(id),NS="http://www.w3.org/2000/svg";
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function sv(tag,attrs,txt,p){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const of63=p=>(63*p).toFixed(1)+" of 63 ("+(100*p).toFixed(1)+"%)";
const isPrime=n=>{if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true;};
const list=a=>a.length>1?a.slice(0,-1).join(", ")+" and "+a[a.length-1]:String(a[0]);
function ways(n,size){const out=[];for(let a=1;a<=size;a++)if(n%a===0&&n/a<=size)out.push([a,n/a]);return out;}
function count(size){const s=new Set();for(let a=1;a<=size;a++)for(let b=a;b<=size;b++)s.add(a*b);return s;}
const IN=count(N),TOP=N*N;
let cur=12,ca=3,cb=4;

/* ---------- the table ---------- */
function drawTable(){
  const host=$("tt");host.textContent="";h("span",null,"\u00D7",host);
  for(let b=1;b<=N;b++)h("span",null,String(b),host);
  for(let a=1;a<=N;a++){h("span",null,String(a),host);
    for(let b=1;b<=N;b++){const v=a*b,bt=h("button",(a===N||b===N?"m13 ":"")+(isPrime(v)?"pr ":"")+(v===cur?(a===ca&&b===cb?"cur":"same"):""),String(v),host);
      bt.type="button";bt.setAttribute("aria-label",a+" times "+b+" is "+v);bt.onclick=()=>{cur=v;ca=a;cb=b;drawAll();};}}
  const w=ways(cur,N);
  $("ttout").textContent=ca+" \u00D7 "+cb+" = "+cur+". In binary that's "+cur.toString(2)+". It appears "+(w.length===1?"once":w.length+" times")+" in the table: "+w.map(p=>p[0]+" \u00D7 "+p[1]).join(", ")+"."+
    (isPrime(cur)?" It's a prime, so it only sits on the edge.":"");
}

/* ---------- the multiples of 13 ---------- */
const root=n=>1+(n-1)%9;
for(let k=1;k<=N;k++){const v=k*N,tr=h("tr",null,null,$("mult"));
  [k+" \u00D7 13",String(v),v.toString(2),String(v%10),String(root(v))].forEach(t=>h("td",null,t,tr));}

/* ---------- the map of 1 to 169 ---------- */
function why(n){
  const w=ways(n,N);
  if(w.length)return n+" is in the table "+(w.length===1?"once":w.length+" times")+": "+w.filter(p=>p[0]<=p[1]).map(p=>p[0]+" \u00D7 "+p[1]).join(", ")+".";
  if(isPrime(n))return n+" is prime and bigger than 13, so no two numbers in the table multiply to it.";
  let big=0;for(let d=2,m=n;m>1;d++)while(m%d===0){big=d;m/=d;}
  if(big>N)return n+" isn't in the table. It has the prime "+big+" in it ("+n/big+" \u00D7 "+big+"), and "+big+" is bigger than 13.";
  let a=1;for(let d=1;d<=N;d++)if(n%d===0)a=d;
  return n+" isn't in the table, even though it's built from small primes. The closest it comes is "+a+" \u00D7 "+n/a+", and "+n/a+" is off the edge.";
}
function drawMap(){
  const host=$("nm");host.textContent="";
  for(let n=1;n<=TOP;n++){const w=ways(n,N).length,cls=w===0?"off":w<=1?"w1":w<=2?"w2":w<=4?"w3":"w4";
    const b=h("button",cls+(n===cur?" cur":""),String(n),host);b.type="button";b.setAttribute("aria-label",n+(w?", in the table":", not in the table"));
    b.onclick=()=>{cur=n;const p=ways(n,N).filter(q=>q[0]<=q[1])[0];if(p){ca=p[0];cb=p[1];}else{ca=cb=0;}drawAll();};}
  $("nmout").textContent=why(cur);
}
function drawAll(){drawTable();drawMap();}
drawAll();

/* ---------- counts ---------- */
(function(){
  const cnt={};for(let a=1;a<=N;a++)for(let b=1;b<=N;b++)cnt[a*b]=(cnt[a*b]||0)+1;
  const keys=Object.keys(cnt).map(Number).sort((x,y)=>x-y),once=keys.filter(k=>cnt[k]===1),mx=Math.max.apply(null,keys.map(k=>cnt[k])),most=keys.filter(k=>cnt[k]===mx);
  const missing=[];for(let n=1;n<=TOP;n++)if(!IN.has(n))missing.push(n);
  const small=missing.filter(n=>{let big=0;for(let d=2,m=n;m>1;d++)while(m%d===0){big=d;m/=d;}return big<=N;});
  const primesOut=missing.filter(isPrime).length;
  $("hd").textContent=String(keys.length);$("hm").textContent=String(missing.length);
  $("oncemost").textContent=once.length+" products appear exactly once: "+list(once)+". All of them are squares on the diagonal. "+list(most)+" appear the most, "+mx+" times each.";
  $("missline").textContent="Of the numbers from 1 to "+TOP+", "+keys.length+" are in the table and "+missing.length+" are not. That's "+of63(missing.length/TOP)+" left out. "+primesOut+" of the missing numbers are primes above 13, starting 17, 19, 23.";
  $("twoways").textContent="Most missing numbers have a prime bigger than 13 in them, like 34 = 2 \u00D7 17. But "+small.length+" are built only from small primes and still don't fit: "+list(small)+". Each needs one side longer than 13, like 128 = 8 \u00D7 16.";
})();

/* ---------- bigger tables ---------- */
(function(){
  const s=$("grow"),L=50,R=20,T=24,B=226,top=63,M=30,step=(1000-L-R)/M,sizes=[],y=v=>B-v/top*(B-T);
  for(let v=0;v<=60;v+=20){sv("line",{"class":v?"grid":"axis",x1:L,x2:1000-R,y1:y(v),y2:y(v)},null,s);sv("text",{x:L-8,y:y(v)+4,"text-anchor":"end"},String(v),s);}
  for(let n=1;n<=M;n++){const c=count(n).size,sh=63*c/(n*n);sizes.push([n,c]);const cx=L+step*(n-.5),bw=step*0.68;
    sv("rect",{"class":n===N?"b":"a",x:(cx-bw/2).toFixed(1),y:y(sh).toFixed(1),width:bw.toFixed(1),height:(B-y(sh)).toFixed(1),rx:3},null,s);
    if(n===1||n%5===0||n===N)sv("text",{"class":n===N?"v":"",x:cx.toFixed(1),y:B+18,"text-anchor":"middle"},String(n),s);}
  sv("text",{x:(1000+L-R)/2,y:272,"text-anchor":"middle"},"size of the table (13 in orange). Up: share of the cells that are different numbers, out of 63",s);
  [5,10,13,20,30].forEach(n=>{const set=count(n),c=set.size,tr=h("tr",n===N?"hot":null,null,$("growrows"));let pr=0;set.forEach(v=>{if(isPrime(v))pr++;});
    [n+" \u00D7 "+n,fmt(n*n),fmt(c),of63(c/(n*n)),String(pr)].forEach(t=>h("td",null,t,tr));});
  const a=sizes[4],b=sizes[N-1],c=sizes[M-1];
  $("growline").textContent="A 5 \u00D7 5 table has "+a[1]+" different products in 25 cells, "+of63(a[1]/25)+". The 13 \u00D7 13 table has "+b[1]+" in 169, "+of63(b[1]/169)+". A 30 \u00D7 30 table has "+c[1]+" in 900, "+of63(c[1]/900)+
    ". Half of every table is the mirror of the other half, so the share starts near half and slides down from there. At 12 it's "+of63(sizes[N-2][1]/144)+", and at 13 it ticks up: a prime size adds a whole row of numbers that weren't there before.";
})();
/* ---------- the table in the loop systems ---------- */
(function(){
  const M1=[1,3,6,9];for(let d=10;M1.length<80;d+=10)M1.push(d+3,d+5,d+8);
  const FIB=[1,2];while(FIB.length<80)FIB.push(FIB[FIB.length-1]+FIB[FIB.length-2]);
  const s187=(()=>{const o=[1],w=[8,7,1];let i=0;while(o.length<80){let v=o[o.length-1]+1;while(v%10!==w[i%3])v++;o.push(v);i++;}return o;})();
  const stepsOf=add=>{const o=[1];let i=0;while(o.length<80){o.push(o[o.length-1]+add[i%3]);i++;}return o;};
  const st187=stepsOf([8,7,1]),st178=stepsOf([7,8,1]),ten178=[];for(let d=0;ten178.length<80;d+=10)ten178.push(d+1,d+7,d+8);
  const rep=b=>({name:b.join(" ")+" on repeat",place:k=>b[k%b.length]});
  const FAMS=[{name:"3 6 9 12",place:k=>3*(k+1)},{name:"3 6 9 13",place:k=>3*(k+1)+(k===3?1:0)},{name:"1 3 6 9 13",place:k=>M1[k]},{name:"7 14 21",place:k=>7*(k+1)},
    {name:"1 2 3 4",place:k=>k+1},{name:"1 2 3 5 8",place:k=>FIB[k]},{name:"1 4 9 16",place:k=>(k+1)*(k+1)},
    {name:"187: 1 8 17 21",place:k=>s187[k]},{name:"187: 1 9 16 17",place:k=>st187[k]},{name:"178: 1 7 8 11",place:k=>ten178[k]},{name:"178: 1 8 16 17",place:k=>st178[k]},{name:"16 32 48",place:k=>16*(k+1)}]
    .concat([[1,2],[1,2,4],[1,2,4,8],[1,3],[1,3,7],[1,2,3],[2,3,5],[1,4],[5,7],[1,5,9],[1,3,6,9]].map(rep))
    .concat([{name:"anchor -7 -5 -1 d 1 3 9",anchor:[[-1,-5,-7],[1,3,9]]},{name:"anchor -5 -3 -1 d 1 7 9",anchor:[[-1,-3,-5],[1,7,9]]},{name:"anchor 7 8 9 d 1 2 3",anchor:[[9,8,7],[1,2,3]]},
      {name:"three arms",custom:{lus:[["right","pairs cut from the right"],["left","pairs cut from the left"]],step:(x,lu)=>armsDist(lu==="left"&&x.toString(2).length%2?x*2:x)}},
      {name:"seesaw 3 9 27",custom:{lus:[["fold","folded at the middle"]],step:x=>seesawTilt(x)}}]);
  // three arms: pairs of bits are switches along one of three arms, each switch twice as long and facing the other way; a step is the squared distance from the pin
  function armsDist(n){let x=0,y=0,m=1;while(n>0){const d=n%4;if(d===1)x+=m;else if(d===2)y+=m;else if(d===3){x-=m;y-=m;}m*=-2;n=Math.floor(n/4);}return x*x-x*y+y*y;}
  // the seesaw: fold the string at its middle, places 3, 9, 27 growing outward, right adds and left takes away
  function seesawTilt(n){if(n<0)return -seesawTilt(-n);let b=n.toString(2);if(b.length%2)b="0"+b;const k=b.length/2;let t=0;for(let i=0;i<k;i++)t+=((b[k+i]==="1"?1:0)-(b[k-1-i]==="1"?1:0))*Math.pow(3,i+1);return t;}
  function stepOne(x,place){let s=0,k=0,first=x%2;x=Math.floor(x/2);while(x>0){if(x%2)s+=place(k);x=Math.floor(x/2);k++;}return s+(first?place(k):0);}
  function stepFirst(x,place){let s=0,k=0;while(x>1){if(x%2)s+=place(k+1);x=Math.floor(x/2);k++;}return s+(x===1?place(0):0);}
  function stepUsual(x,place){let s=0,k=0;while(x>0){if(x%2)s+=place(k);x=Math.floor(x/2);k++;}return s;}
  function anchorRead(x,A,keep){if(x===0)return 0;if(x<0)return -anchorRead(-x,A,keep);
    const L=x.toString(2).length,hf=keep?3*Math.ceil(L/6):Math.ceil(L/2);let t=0;
    for(let k=0;k<L;k++)if(Math.floor(x/Math.pow(2,k))%2){if(k<hf){const j=hf-1-k;t+=A[1][j%3]*Math.pow(10,Math.floor(j/3));}else{const j=k-hf;t+=A[0][j%3]*Math.pow(10,Math.floor(j/3));}}
    return t;}
  const LUS=[["usual","nothing moved"],["one","the 1 at the end"],["first","the first place at the end"]],ALU=[["keep","zeros in front kept"],["drop","zeros in front dropped"]];
  const S={fam:0,lu:"one",alu:"keep",clu:"right",size:13,tiles:2,mode:"all",diag:true,edge:"count",bits:false,zero:0};
  const Z=window.ZEROS||[],ZT=Z.length?Z[Z.length-1]/(2*Math.PI):1;
  const hex=c=>{c=c.replace("#","");if(c.length===3)c=c.split("").map(x=>x+x).join("");return [0,2,4].map(i=>parseInt(c.substr(i,2),16));};
  const mix=(a,b,t)=>"rgb("+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(",")+")";
  const scoreCache={};
  function score(v){if(v<2)return 0;if(scoreCache[v]!=null)return scoreCache[v];const L=Math.log(v);let t=0;for(let i=0;i<Z.length;i++)t-=Math.cos(Z[i]*L);return scoreCache[v]=t*Math.sqrt(v)/L/ZT;}
  const PRIMES=[];for(let n=2;PRIMES.length<104;n++)if(isPrime(n))PRIMES.push(n);
  const PAL=["#2aa58c","#d9772f","#8a6fd8","#3b9fd8","#c4951c","#e2506a","#5fb04a","#b05fa8","#7d8597","#2f6fd9","#a8742b","#49b3b3"];
  let G=null;
  function build(){
    const f=FAMS[S.fam],N=S.size,step=f.anchor?(x=>anchorRead(x,f.anchor,S.alu==="keep")):f.custom?(x=>f.custom.step(x,S.clu)):(x=>({usual:stepUsual,one:stepOne,first:stepFirst})[S.lu](x,f.place));
    const home=new Map(),loops={};
    function end(n){const path=[];let x=n,key=null,guard=0;
      while(!home.has(x)&&path.indexOf(x)<0&&guard++<600&&Math.abs(x)<1e14){path.push(x);x=step(x);}
      if(home.has(x))key=home.get(x);
      else if(path.indexOf(x)<0){key="runs away";}
      else{let lp=path.slice(path.indexOf(x));const best=lp.reduce((b,v)=>Math.abs(v)<Math.abs(b)||(Math.abs(v)===Math.abs(b)&&v>b)?v:b,lp[0]),i=lp.indexOf(best);
        lp=lp.slice(i).concat(lp.slice(0,i));key=lp.join(" \u2192 ");loops[key]=lp;lp.forEach(y=>home.set(y,key));}
      path.forEach(y=>{if(!home.has(y))home.set(y,key);});return key;}
    const H=[];for(let i=0;i<N;i++)H.push(S.edge==="primes"?PRIMES[i]:i+1);
    const cell=new Array(N*N),count={},near=new Array(N*N);let both=0,one=0;
    for(let a=1;a<=N;a++)for(let b=1;b<=N;b++){const v=H[a-1]*H[b-1],k=end(v);cell[(a-1)*N+b-1]=k;count[k]=(count[k]||0)+1;
      const t=(isPrime(v-1)?1:0)+(isPrime(v+1)?1:0);near[(a-1)*N+b-1]=t;if(t===2)both++;else if(t===1)one++;}
    const keys=Object.keys(count).sort((p,q)=>count[q]-count[p]),isLoop=k=>!!loops[k]&&loops[k].length>1;
    G={N:N,H:H,cell:cell,near:near,both:both,one:one,count:count,keys:keys,loops:loops,isLoop:isLoop,step:step};
  }
  const nameOf=k=>!G.loops[k]?k:G.loops[k].length===1?"stops on "+fmt(G.loops[k][0]):"the loop "+G.loops[k].map(fmt).join(", ");
  function colourOf(k){
    if(S.mode==="loops")return !G.loops[k]?"#7d8597":G.isLoop(k)?cssv("--lo"):cssv("--lg");
    const i=G.keys.indexOf(k);return i<PAL.length-1?PAL[i]:PAL[PAL.length-1];}
  function cssv(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}
  function where(px,py){const N=G.N,tx=Math.floor(px/N),ty=Math.floor(py/N),x=tx%2?N-1-px%N:px%N,y=ty%2?N-1-py%N:py%N;return [y+1,x+1];}
  function draw(){
    const cv=$("kview"),N=G.N,T=S.tiles,cells=N*T,px=Math.max(1,Math.floor(832/cells)),g=cv.getContext("2d");
    cv.width=cv.height=cells*px;const cache={};
    const tw=[cssv("--panel"),cssv("--edge"),cssv("--lo")],cP=hex(cssv("--panel")),cG=hex(cssv("--lg")),cO=hex(cssv("--lo")),zg=Z[S.zero];
    const paint=(i,v,k)=>{if(S.mode==="twins")return tw[G.near[i]];
      if(S.mode==="wave"){const c=v<1?0:Math.cos(zg*Math.log(v));return c>=0?mix(cP,cG,c):mix(cP,cO,-c);}
      if(S.mode==="zeros"){const t=Math.max(0,Math.min(1,score(v)));return mix(cP,cO,t);}
      return cache[k]||(cache[k]=colourOf(k));};
    for(let py=0;py<cells;py++)for(let qx=0;qx<cells;qx++){const ab=where(qx,py),i=(ab[0]-1)*N+ab[1]-1,k=G.cell[i];g.fillStyle=paint(i,G.H[ab[0]-1]*G.H[ab[1]-1],k);g.fillRect(qx*px,py*px,px,px);}
    if(S.diag){g.strokeStyle=cssv("--fg");g.lineWidth=Math.max(1,Math.min(3,px/6));
      for(let py=0;py<cells;py++)for(let qx=0;qx<cells;qx++){const ab=where(qx,py);if(ab[0]===ab[1]){if(px>=6)g.strokeRect(qx*px+1.5,py*px+1.5,px-3,px-3);else{g.fillStyle=cssv("--fg");g.fillRect(qx*px,py*px,px,px);}}}}
    if(S.bits){g.fillStyle=cssv("--fg");const bl=(qx,py)=>{const ab=where(qx,py);return (G.H[ab[0]-1]*G.H[ab[1]-1]).toString(2).length;},w=Math.max(1,Math.round(px/5));
      for(let py=0;py<cells;py++)for(let qx=0;qx<cells;qx++){const b0=bl(qx,py);
        if(qx+1<cells&&bl(qx+1,py)!==b0)g.fillRect((qx+1)*px-w/2,py*px,w,px);
        if(py+1<cells&&bl(qx,py+1)!==b0)g.fillRect(qx*px,(py+1)*px-w/2,px,w);}}
    const leg=$("kleg");leg.textContent="";
    if(S.mode==="wave"){[[mix(cP,cG,1),"top of the wave"],[cssv("--panel"),"halfway"],[mix(cP,cO,1),"bottom of the wave"]].forEach(r=>{const sp=h("span",null,null,leg),sw=h("i",null,null,sp);sw.style.background=r[0];sw.style.outline="1px solid "+cssv("--edge");h("b",null,r[1],sp);});}
    else if(S.mode==="zeros"){let hi=0,hiP=0,half=0;const seen={};for(let a=0;a<N;a++)for(let b=0;b<N;b++){const v=G.H[a]*G.H[b],sc=score(v);if(sc>=0.75){hi++;if(isPrime(v))hiP++;}else if(sc>=0.4)half++;}
      [[mix(cP,cO,1),"scores about 1: "+fmt(hi)+" cells, "+fmt(hiP)+" of them prime"],[mix(cP,cO,.5),"about a half: "+fmt(half)+" cells"],[cssv("--panel"),"about 0: the rest"]].forEach(r=>{const sp=h("span",null,null,leg),sw=h("i",null,null,sp);sw.style.background=r[0];sw.style.outline="1px solid "+cssv("--edge");h("b",null,r[1],sp);});}
    else if(S.mode==="twins")[[2,"a prime on both sides",G.both],[1,"a prime on one side",G.one],[0,"no prime beside it",N*N-G.both-G.one]].forEach(r=>{const sp=h("span",null,null,leg),sw=h("i",null,null,sp);
      sw.style.background=tw[r[0]];if(r[0]===0)sw.style.outline="1px solid "+cssv("--edge");h("b",null,r[1],sp);sp.append(" "+fmt(r[2])+" cells");});
    else{G.keys.slice(0,10).forEach(k=>{const sp=h("span",null,null,leg),sw=h("i",null,null,sp);sw.style.background=colourOf(k);h("b",null,nameOf(k),sp);sp.append(" "+G.count[k]+" cells");});
      if(G.keys.length>10)h("span",null,"and "+(G.keys.length-10)+" rarer endings",leg);}
    let lp=0,stp=0,dl=0,ds=0;for(let a=1;a<=N;a++)for(let b=1;b<=N;b++){const k=G.cell[(a-1)*N+b-1],L=G.isLoop(k);if(a===b){L?dl++:ds++;}else{L?lp++:stp++;}}
    const f=FAMS[S.fam],lab=f.name+", "+(f.anchor?ALU.find(x=>x[0]===S.alu)[1]:f.custom?(f.custom.lus.find(x=>x[0]===S.clu)||f.custom.lus[0])[1]:LUS.find(x=>x[0]===S.lu)[1]),off=N*N-N,edges=S.edge==="primes"?"the first "+N+" primes along each edge":"1 to "+N+" along each edge";
    $("ktwin").textContent="With "+edges+", "+fmt(G.both)+" of the "+fmt(N*N)+" cells hold a product with a prime on both sides, and "+fmt(G.one)+" more have a prime on one side."+
      (S.edge==="primes"?" Two primes multiplied can only sit between two primes at 4 and 6, because past those the middle of such a pair is always a multiple of 6.":" Switch the colours to \"between two primes\" to see where they are.");
    const turns=zg*Math.LN2/(2*Math.PI);
    $("kzero-line").textContent="The "+(S.zero+1)+(["st","nd","rd"][S.zero]||"th")+" zero is "+zg.toFixed(2)+". Its wave only depends on the product, so on the table it makes rings like the bit squares. A ring comes every time the product grows "+Math.exp(2*Math.PI/zg).toFixed(2)+
      " times, which is "+(1/turns).toFixed(2)+" of a bit, so the wave turns "+turns.toFixed(2)+" times between one bit square and the next. It never lands on a whole number of turns, so the rings and the bit squares drift in and out of step.";
    $("kloop").textContent="In "+lab+", the "+N+" \u00D7 "+N+" table ("+edges+") has "+G.keys.length+" ending"+(G.keys.length===1?"":"s")+". "+fmt(lp+dl)+" of its "+fmt(N*N)+" cells go round a loop and "+fmt(stp+ds)+" stop on a number: "+
      of63((lp+dl)/(N*N))+" loop.";
    $("kdiagline").textContent="On the diagonal ("+(S.edge==="primes"?"the squares of the primes":"the squares")+"), "+dl+" of "+N+" loop: "+of63(dl/N)+". Off it, "+fmt(lp)+" of "+fmt(off)+" loop: "+of63(lp/off)+".";
    $("kout").textContent=lab+". "+(T>1?T*T+" copies of the table, every other one flipped. ":"One copy of the table. ")+"Move over a square to read it off.";
    [["ksys",S.fam],["klu",f.anchor?S.alu:f.custom?(f.custom.lus.some(x=>x[0]===S.clu)?S.clu:f.custom.lus[0][0]):S.lu],["ksize",S.size],["ktiles",S.tiles],["kmode",S.mode],["kedge",S.edge],["kzero",S.zero]].forEach(p=>[...$(p[0]).children].forEach(c=>c.setAttribute("aria-pressed",String(c.dataset.v===String(p[1])))));
  }
  function lineups(){const host=$("klu"),f=FAMS[S.fam];host.textContent="";(f.anchor?ALU:f.custom?f.custom.lus:LUS).forEach(p=>{const b=h("button",null,p[1],host);b.type="button";b.dataset.v=p[0];
    b.onclick=()=>{if(f.anchor)S.alu=p[0];else if(f.custom)S.clu=p[0];else S.lu=p[0];build();draw();};});}
  function chips(id,items,label,pick){items.forEach(v=>{const b=h("button",null,label(v),$(id));b.type="button";b.dataset.v=String(v);b.onclick=()=>pick(v);});}
  chips("ksys",FAMS.map((_,i)=>i),i=>FAMS[i].name,i=>{S.fam=i;lineups();build();draw();});
  chips("ksize",[13,26,52,104],v=>v+" \u00D7 "+v,v=>{S.size=v;build();draw();});
  chips("ktiles",[1,2,4],v=>v===1?"one copy":v*v+" copies, flipped",v=>{S.tiles=v;draw();});
  chips("kmode",["all","loops","twins","wave","zeros"],v=>({all:"every ending",loops:"loops against stops",twins:"between two primes",wave:"one zero's wave",zeros:"all 600 zeros"})[v],v=>{S.mode=v;draw();});
  chips("kzero",[0,1,2,3,4,5],v=>(v+1)+(["st","nd","rd"][v]||"th")+" zero, "+Z[v].toFixed(2),v=>{S.zero=v;if(S.mode!=="wave")S.mode="wave";draw();});
  chips("kedge",["count","primes"],v=>v==="count"?"1, 2, 3 along the edges":"primes along the edges",v=>{S.edge=v;build();draw();});
  $("kdiag").addEventListener("change",e=>{S.diag=e.target.checked;draw();});
  $("kbits").addEventListener("change",e=>{S.bits=e.target.checked;draw();});
  const tell=ev=>{const cv=$("kview"),r=cv.getBoundingClientRect(),p=ev.touches?ev.touches[0]:ev,cells=G.N*S.tiles;
    const qx=Math.min(cells-1,Math.max(0,Math.floor((p.clientX-r.left)/r.width*cells))),py=Math.min(cells-1,Math.max(0,Math.floor((p.clientY-r.top)/r.height*cells))),ab=where(qx,py),i=(ab[0]-1)*G.N+ab[1]-1,x=G.H[ab[0]-1],y=G.H[ab[1]-1],v=x*y,k=G.cell[i],nr=G.near[i];
    $("kout").textContent=x+" \u00D7 "+y+" = "+fmt(v)+", which reads as "+fmt(G.step(v))+" ("+v.toString(2).length+" bits) and ends "+(G.loops[k]?(G.loops[k].length===1?"on "+fmt(G.loops[k][0]):"in "+nameOf(k)):"nowhere: it "+k)+"."+
      (S.mode==="zeros"?" Its score from the zeros is "+score(v).toFixed(2)+".":"")+(nr===2?" It sits between two primes, "+fmt(v-1)+" and "+fmt(v+1)+".":nr===1?" "+fmt(isPrime(v-1)?v-1:v+1)+" beside it is prime.":"")+(ab[0]===ab[1]?" On the diagonal.":"");};
  ["mousemove","touchstart","touchmove"].forEach(t=>$("kview").addEventListener(t,tell,{passive:true}));
  lineups();build();draw();
})();
})();
