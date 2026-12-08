// Stacking the No-Echos. Families to 16 bits are worked out here; data.js carries the far-out counts.
(function(){
"use strict";
const $=s=>document.querySelector(s);
const D=window.NESTACK;
const fmt=n=>n.toLocaleString("en-US");
const SIZES=[4,8,12,16];
const pop=n=>{let c=0;while(n){c+=n&1;n>>>=1;}return c;};
const FAM={};
SIZES.forEach(L=>{const a=[];for(let n=1<<(L-1);n<(1<<L);n++)if(pop(n)*2===L&&n%5)a.push(n);FAM[L]=a;});
const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim()||"#888";
const MONO=()=>css("--mono");
function C(){return {fg:css("--fg"),muted:css("--muted"),line:css("--line"),edge:css("--edge"),even:css("--lo"),odd:css("--lg"),gold:css("--best"),o0:css("--good"),o1:css("--best"),o2:css("--lo")};}
function fit(cv,w,h){const r=window.devicePixelRatio||1;cv.width=Math.round(w*r);cv.height=Math.round(h*r);cv.style.width=w+"px";cv.style.height=h+"px";const g=cv.getContext("2d");g.setTransform(r,0,0,r,0,0);return g;}
function stack(starts,hi){const S=new Set(starts),col=new Uint8Array(hi+3);for(let c=0;c<hi+3;c++)col[c]=(S.has(c)?1:0)^(c>=2?col[c-2]:0);return col;}
function seg(box,vals,cur,label,on){
  box.textContent="";vals.forEach(v=>{const b=document.createElement("button");b.type="button";b.textContent=label(v);b.setAttribute("aria-pressed",String(cur(v)));b.addEventListener("click",()=>{on(v);[...box.children].forEach((c,i)=>c.setAttribute("aria-pressed",String(cur(vals[i]))));});box.appendChild(b);});
}
function row(cells,head){const tr=document.createElement("tr");cells.forEach((c,i)=>{const e=document.createElement(i===0&&head!==false?"th":"td");if(c instanceof Node)e.appendChild(c);else e.textContent=c;tr.appendChild(e);});return tr;}
const OUTNAME=["9 on repeat","all 1s","1null1"];
function outStrings(L,o){
  const q=L/4;
  if(o===0)return ["1001".repeat(q),"1100".repeat(q)];
  if(o===1)return ["1".repeat(L),"10".repeat(L/2)];
  return ["1"+"0".repeat(L-2)+"1","11"+"01".repeat(L/2-2)+"00"];
}
const short=s=>s.length>24?s.slice(0,10)+"..."+s.slice(-10):s;

// ---------- the rows picture: a family, all / odd / even ----------
let rowsL=8,which="all";
function drawRows(){
  const cv=$("#rows"),c=C(),L=rowsL;
  const f=FAM[L].filter(v=>which==="all"||(which==="odd"?v%2===1:v%2===0)),n=f.length;
  const W=Math.min(Math.max(cv.parentNode.clientWidth,280),560),gut=58,cw=(W-gut-6)/L;
  const rh=Math.max(1.2,Math.min(cw*0.55,16,460/n)),gap=rh>3?1:0;
  const cnt=new Array(L).fill(0);let x=0;f.forEach(v=>{x^=v;for(let i=0;i<L;i++)if((v>>i)&1)cnt[i]++;});
  const bh=Math.min(cw*0.7,40),H=n*rh+16+22+bh+14;const g=fit(cv,W,H);g.clearRect(0,0,W,H);
  g.font="10px "+MONO();g.textBaseline="middle";
  const colX=i=>gut+(L-1-i)*cw;
  f.forEach((v,r)=>{const y=r*rh;
    if(rh>=9){g.fillStyle=c.muted;g.textAlign="right";g.fillText(String(v),gut-6,y+rh/2);}
    g.fillStyle=c.fg;for(let i=0;i<L;i++)if((v>>i)&1)g.fillRect(colX(i)+1,y,cw-2,Math.max(rh-gap,1));
  });
  if(rh<9){g.fillStyle=c.muted;g.textAlign="right";g.fillText(fmt(n)+" rows",gut-6,n*rh/2);}
  let y=n*rh+8;g.strokeStyle=c.fg;g.lineWidth=1;g.beginPath();g.moveTo(gut,y);g.lineTo(gut+L*cw,y);g.stroke();
  y+=12;g.fillStyle=c.muted;g.textAlign="right";g.fillText("ones",gut-6,y);g.textAlign="center";
  g.font=(cw<30?"8px ":"10px ")+MONO();
  for(let i=0;i<L;i++){g.fillStyle=cnt[i]%2?c.gold:c.muted;g.fillText(fmt(cnt[i]),colX(i)+cw/2,y);}
  g.font="10px "+MONO();y+=14;
  g.fillStyle=c.fg;g.textAlign="right";g.fillText("flipped",gut-6,y+bh/2);
  for(let i=0;i<L;i++){if(cnt[i]%2){g.fillStyle=c.gold;g.fillRect(colX(i)+1,y,cw-2,bh);}else{g.strokeStyle=c.line;g.strokeRect(colX(i)+1.5,y+.5,cw-3,bh-1);}}
  const bits=x.toString(2).padStart(L,"0");
  const what=which==="all"?"The "+fmt(n)+" numbers":"The "+fmt(n)+" "+which+" numbers";
  let tail="";
  if(which==="all")tail=", which is "+fmt(x)+" = ("+fmt(Math.pow(2,L))+" - 1) / 3.";
  else if(which==="odd")tail=(bits==="1001".repeat(L/4)?": 9 written "+(L/4)+" times.":bits==="1".repeat(L)?": all 1s.":": a 1null1.");
  else tail=(bits==="1100".repeat(L/4)?": 12 written "+(L/4)+" times.":bits==="10".repeat(L/2)?": 1010 to the end.":".");
  $("#rowsOut").textContent=what+" with "+L+" bits, one per row, top bit on the left. Flipped together: "+bits+tail;
}

// ---------- tables and fact text from data.js ----------
function tables(){
  const tb=$("#flipTbl");
  D.small.forEach(s=>{tb.appendChild(row([s.bits+" bits",fmt(s.n),s.all.toString(2),s.xodd.toString(2).padStart(s.bits,"0"),s.xeven.toString(2).padStart(s.bits,"0")]));});
  $("#fWhole").textContent="Flip a whole family together and you get the strongest signal back: 101 from 4 bits, 1010101 from 8, 10101010101 from 12. That's a run of ones as long as the family, divided by 3. The top column always holds an even count of 1s and the rest go odd, even, odd, even from the right. Counted exactly for every family up to "+fmt(D.maxbits)+" bits"+(D.wholeOk?" with no exception":" (EXCEPTIONS FOUND)")+", and proved for every length (see Why it works).";
  $("#fFive").textContent="Drop the rule against multiples of 5 and it falls apart. With 12 bits, half ones and ending in 1 there are "+fmt(D.no5.without)+" numbers, an even count, so the last column would be off. Taking away the multiples of 5 leaves "+fmt(D.no5.with)+", an odd count. The same 5 that levels the digits decides how the stack comes out.";
  const O=D.outcome,ot=$("#outTbl");
  [0,1,2].forEach(o=>{
    const Ls=O.map((v,i)=>v===o?4*(i+1):0).filter(Boolean);
    const [so,se]=outStrings(o===0?12:o===1?8:28,o);
    ot.appendChild(row([OUTNAME[o],short(so)+(o===0?" ...":""),short(se)+(o===0?" ...":""),fmt(Ls.length),Ls.slice(0,6).join(", ")+", ..."]));
  });
  $("#rAll").textContent="Odd ones only give all 1s (and even ones only give 1010 to the end) exactly when a quarter of the length, written in binary, ends in an odd number of 0s: 8 bits (a quarter is 2 = 10), 24 (6 = 110), 32 (8 = 1000), 40 (10 = 1010). A quarter ending in an even number of 0s, like 16 (4 = 100), gives 9 on repeat. Proved for every length (see Why it works).";
  $("#rNull").textContent="The third outcome is a 1null1: 1000...0001, a 1 at each end and nothing between (the even ones give 11 0101...0100). It only happens when a quarter of the length is odd. For an odd quarter, look back at the length whose quarter is half of one more, and check how many 0s the quarter minus 1 ends in. An even number of 0s: same outcome as that shorter length. An odd number: swap, 9s for 1null1 and the other way round, and all 1s become 9s. 28 bits: the quarter is 7, half of 8 is 4, and 16 bits gives 9s; 7 - 1 = 110 ends in one 0, so swap: 1null1. 20 bits: the quarter is 5, look back at 12 bits (9s); 5 - 1 = 100 ends in two 0s, so keep: 9s.";
  $("#rOpen").textContent="The rule for odd quarters was read off the lengths up to 1,000 bits"+(D.rules[4]?", where it matches every one,":"")+" and then tested on lengths it had never seen: every length from 1,004 to 2,000 bits, with no miss. Since then it has been proved for every length, and checked against the proof out to 8 million bits. The proof is in the next section.";
  const it=$("#innerTbl");
  D.inner.forEach(r=>{it.appendChild(row(["reg "+r.reg+" ("+(r.reg+2)+" bits)",fmt(r.n),fmt(r.primes),r.withParent==null?"-":fmt(r.withParent)+" ("+(63*r.withParent/r.n).toFixed(1)+" of 63)",r.reg===2?"-":r.q1.toFixed(2)+" and "+r.q3.toFixed(2)+" of the way along"]));});
  const last=D.inner[D.inner.length-1];
  $("#iOrphan").textContent="Only about one in six has a no-echo number directly above it: "+fmt(last.withParent)+" of "+fmt(last.n)+" in register "+last.reg+" ("+(63*last.withParent/last.n).toFixed(1)+" of 63). The rest start fresh trees of their own, so the picture is a forest, not one tree.";
  $("#iLeft").textContent="The middle half of them sits between "+last.q1.toFixed(2)+" and "+last.q3.toFixed(2)+" of the way along register "+last.reg+", left of centre. Their inner bits always have two more 0s than 1s (the two end 1s count towards the half), and fewer 1s near the front means a smaller number.";
  const L22=D.inner.find(r=>r.kidPrime),L18=D.inner.find(r=>r.reg===18);
  const pt=$("#primeTbl");
  D.look.forEach(l=>pt.appendChild(row(["Stack on in the number's own column, "+l.bits+"-bit numbers",l.p.toFixed(2)+" of 63",l.q.toFixed(2)+" of 63",l.z.toFixed(1)+" spreads: nothing"])));
  const r22=D.inner.find(r=>r.reg===22),kp=r22.kidPrime;
  pt.appendChild(row(["Below a prime vs below a look-alike, register 22",kp.prime[1].toFixed(2)+" of 63 prime",kp.lookalike[1].toFixed(2)+" of 63 prime","no better below a prime"]));
  $("#pTree").textContent="In register 22, the no-echo numbers below a prime are prime "+kp.prime[1].toFixed(2)+" times in 63, those below a look-alike "+kp.lookalike[1].toFixed(2)+", and those below a number with a small factor "+kp.small[1].toFixed(2)+". A number below another shares its remainder by 3 or by 5 (it is the number above, times 16, plus a few), so small factors are passed down. Past that, being prime isn't inherited. Every odd no-echo number in register 22 is prime "+r22.allPrime.toFixed(2)+" times in 63, ordinary for its size.";
}

// ---------- why it works: the triangle of (1+y+y^2+y^3+y^4)^n ----------
const TRI_N=64,TRI=[];
(function(){let r=[1n];for(let n=0;n<TRI_N;n++){TRI.push(r);const nx=new Array(r.length+4).fill(0n);r.forEach((v,i)=>{for(let j=0;j<5;j++)nx[i+j]+=v;});r=nx;}})();
const triOut=n=>{const c=TRI[n][2*n+2]||0n,q=n+2;return c%2n?0:(q%2?2:1);};
let triGeo=null,triCur=null;
function drawTri(){
  const cv=$("#tri"),c=C(),N=TRI_N,cols=4*(N-1)+1;
  const W=Math.min(Math.max(cv.parentNode.clientWidth,300),760),side=70,cs=(W-side-8)/cols,rh=Math.max(cs*2.2,4),H=N*rh+8;
  const g=fit(cv,W,H);g.clearRect(0,0,W,H);const mid=(cols-1)/2,x0=4;
  const X=k=>x0+(mid+k)*cs;
  const oc=[c.o0,c.o1,c.o2];
  for(let n=0;n<N;n++){const y=4+n*rh,r=TRI[n];
    g.fillStyle=c.muted;g.globalAlpha=0.75;
    for(let i=0;i<r.length;i++)if(r[i]%2n)g.fillRect(X(i-2*n),y,Math.max(cs,1),rh-(rh>5?1:0));
    g.globalAlpha=1;const o=triOut(n);g.fillStyle=oc[o];
    const mw=Math.max(cs,3);g.fillRect(X(2)+cs/2-mw/2,y,mw,rh-(rh>5?1:0));
    g.fillRect(W-side+8,y,side-14,rh-(rh>5?1:0));
    if(triCur===n){g.strokeStyle=c.fg;g.lineWidth=1.5;g.strokeRect(x0-1,y-1,W-x0-4,rh+1);}
  }
  g.fillStyle=c.muted;g.font="10px "+MONO();g.textBaseline="top";g.textAlign="left";
  triGeo={rh,N};
}
function triPick(e){
  if(!triGeo)return;const r=$("#tri").getBoundingClientRect(),y=e.clientY-r.top,n=Math.floor((y-4)/triGeo.rh);
  if(n<0||n>=triGeo.N||n===triCur)return;triCur=n;drawTri();
  const c=TRI[n][2*n+2]||0n,q=n+2,L=4*q,o=triOut(n);
  $("#triOut").textContent="Row "+n+": the coefficient two right of the middle is "+c.toLocaleString("en-US")+", "+(c%2n?"odd":"even")+". It decides the "+L+"-bit family (quarter "+q+", "+(q%2?"odd":"even")+"): the odd members flip to "+OUTNAME[o]+"."+(n+1<=D.outcome.length&&D.outcome[q-1]===o?" Matches the count.":"");
}
function shares(){
  const O=D.outcome,cnt=[0,0,0],ce=[0,0,0],co=[0,0,0];
  O.forEach((o,i)=>{const q=i+1;if(q<2)return;cnt[o]++;(q%2?co:ce)[o]++;});
  const t=cnt[0]+cnt[1]+cnt[2],f=v=>(63*v/t).toFixed(1);
  $("#wShares").textContent="Read the triangle with four states and the long-run shares come out exactly: 9 on repeat 29.4 of 63 (7/15), all 1s 21 of 63 (1/3), 1null1 12.6 of 63 (1/5). With an even quarter it is 9s 21 of 63 against all 1s 42; with an odd quarter, 9s 37.8 of 63 against 1null1 25.2. Counted over the lengths to "+fmt(D.maxbits)+" bits: "+f(cnt[0])+", "+f(cnt[1])+" and "+f(cnt[2])+" of 63.";
}
// ---------- other bases, worked out here ----------
const BASES=[3,5,7,11,13,17,19,23,31,41,43];
function ord2(p){let k=1,x=2%p;while(x!==1){x=x*2%p;k++;}return k;}
function pc32(v){v=v-((v>>>1)&0x55555555);v=(v&0x33333333)+((v>>>2)&0x33333333);return (((v+(v>>>4))&0x0F0F0F0F)*0x01010101)>>>24;}
function baseTable(){
  const tb=$("#baseTbl");tb.textContent="";
  BASES.forEach(p=>{
    const k=ord2(p),step=k%2?2*k:k,Ls=[];
    for(let L=step;L<=22;L+=step)Ls.push(L);
    const res=Ls.map(L=>{const h=L/2;let x=0;for(let n=1<<(L-1);n<(1<<L);n++)if(pc32(n)===h&&n%p)x^=n;return {L,x};});
    const r8=p%8,sq=r8===1||r8===7;
    const want=L=>sq?0:(r8===5?(Math.pow(2,L)-1)/3:2*(Math.pow(2,L)-1)/3);
    const ok=res.every(o=>o.x===want(o.L));
    const pat=sq?"nothing (0)":(r8===5?"0101...01":"1010...10");
    const shown=res.slice(0,3).map(o=>o.x===0?"0":short(o.x.toString(2).padStart(o.L,"0"))).join(", ")+(res.length>3?", ...":"");
    tb.appendChild(row([String(2*p),String(p),String(r8),sq?"yes":"no",Ls.join(", ")+" bits",(ok?pat:"EXCEPTION")+": "+shown]));
  });
}

// ---------- the strip of outcomes ----------
function strip(){
  const box=$("#ostrip"),O=D.outcome;
  O.forEach((o,i)=>{const L=4*(i+1),b=document.createElement("button");b.type="button";b.className="osq o"+o;b.setAttribute("aria-label",L+" bits: "+OUTNAME[o]);
    b.addEventListener("click",()=>{box.querySelectorAll(".cur").forEach(e=>e.classList.remove("cur"));b.classList.add("cur");
      const [so,se]=outStrings(L,o),q=L/4;
      $("#ostripOut").textContent=L+" bits (a quarter is "+q+" = "+q.toString(2)+" in binary): odd ones only give "+short(so)+", even ones only "+short(se)+". "+OUTNAME[o]+".";});
    box.appendChild(b);});
}

// ---------- copies of 1010 ----------
function drawCopies(){
  const cv=$("#copies"),c=C();
  const starts=FAM[4].concat(FAM[8]),hi=240;
  const W=Math.max(cv.parentNode.clientWidth,640),gut=46,cw=(W-gut-6)/(hi+1);
  const rh=13,rows=starts.length,H=rows*rh+rh*3.2+30;
  const g=fit(cv,W,H);g.clearRect(0,0,W,H);g.font="10px "+MONO();g.textBaseline="middle";
  const x=k=>gut+k*cw;
  g.strokeStyle=c.line;g.lineWidth=1;g.fillStyle=c.muted;g.textAlign="center";
  for(let k=0;k<=hi;k+=20){g.beginPath();g.moveTo(x(k)+cw/2,4);g.lineTo(x(k)+cw/2,H-22);g.stroke();g.fillText(String(k),x(k)+cw/2,H-10);}
  starts.forEach((s,i)=>{const y=i*rh+4;g.fillStyle=c.muted;g.textAlign="right";g.fillText(String(s),gut-6,y+rh/2);
    g.fillStyle=s%2?c.odd:c.even;for(let k=s;k<=hi;k+=2)g.fillRect(x(k),y+1,Math.max(cw*0.9,1),rh-2);});
  const col=stack(starts,hi),y=rows*rh+4+rh*0.9;
  g.fillStyle=c.fg;g.textAlign="right";g.fillText("stack",gut-6,y+rh);
  g.strokeStyle=c.fg;g.beginPath();g.moveTo(gut,y-rh*0.45);g.lineTo(W-6,y-rh*0.45);g.stroke();
  for(let k=0;k<=hi;k++)if(col[k]){g.fillStyle=k%2?c.odd:c.even;g.fillRect(x(k),y,Math.max(cw*0.9,1),rh*2);}
  let last=0;for(let k=0;k<=hi;k++)if(col[k])last=k;
  $("#copiesNote").textContent="28 copies: 9 and 12, then the 26 numbers with 8 bits from 139 to 232. Orange copies start on an even column, green on an odd one, so an orange never cancels a green. The last 1 in the stack is at column "+last+": the copy starting at 232 switches the even columns off, and from 231 on every column is 0, for ever.";
}
let pick=new Set([4,8]);
function drawWrap(){
  const cv=$("#wrapCv"),c=C(),out=$("#wrapOut");
  const sizes=SIZES.filter(L=>pick.has(L)),starts=[].concat(...sizes.map(L=>FAM[L])).sort((a,b)=>a-b);
  if(!starts.length){fit(cv,cv.parentNode.clientWidth,10);out.textContent="Pick at least one family.";return;}
  const first=starts[0],last=starts[starts.length-1];
  const wrap=last-first>5000?256:64,lo=Math.floor(first/wrap)*wrap,hi=(Math.floor((last+2)/wrap)+1)*wrap-1;
  const col=stack(starts,hi),rows=Math.ceil((hi-lo+1)/wrap);
  const W=Math.max(cv.parentNode.clientWidth,300),gut=50,cw=(W-gut-4)/wrap,ch=Math.max(cw,1.2),H=rows*ch+14;
  const g=fit(cv,W,H);g.clearRect(0,0,W,H);g.font="10px "+MONO();g.textBaseline="middle";g.textAlign="right";
  const every=Math.max(1,Math.ceil(13/ch));
  for(let r=0;r<rows;r++){const c0=lo+r*wrap,y=8+r*ch;
    if(r%every===0){g.fillStyle=c.muted;g.fillText(fmt(c0),gut-6,y+ch/2);}
    for(let k=0;k<wrap;k++){const cc=c0+k;if(cc>hi)break;if(col[cc]){g.fillStyle=cc%2?c.odd:c.even;g.fillRect(gut+k*cw,y,Math.max(cw-(cw>3?1:0),1),Math.max(ch-(ch>3?1:0),1));}}}
  let ev=0,od=0;starts.forEach(s=>s%2?od++:ev++);
  const runs=col[last+1]&&col[last+2];let lastOne=0;for(let k=0;k<=last;k++)if(col[k])lastOne=k;
  out.textContent=sizes.map(L=>L+"-bit").join(" + ")+": "+fmt(starts.length)+" copies, "+fmt(ev)+" starting on an even column and "+fmt(od)+" on an odd one. "+
    (runs?"Both counts are odd, so neither colour cancels out: from column "+fmt(last)+" the stack runs on as 1111 for ever.":"Both counts are even, so everything cancels in the end: the last 1 is at column "+fmt(lastOne)+" and the stack is 0 for ever after.")+" Each row is "+wrap+" columns.";
}

// ---------- the forest on the inner bits map ----------
const TREG=[2,6,10,14],ODD={};
TREG.forEach(k=>{ODD[k]=FAM[k+2].filter(v=>v%2===1);});
const isPrime=n=>{if(n<2)return false;if(n%2===0)return n===2;for(let p=3;p*p<=n;p+=2)if(n%p===0)return false;return true;};
const parentOf=n=>((n-(n&15))>>4)+1;
const kidsOf=n=>[7,11,13].map(t=>16*(n-1)+t).filter(v=>v%5);
const posOf=(n,k)=>((n-Math.pow(2,k+1)-1)/2+0.5)/Math.pow(2,k);
let treeGeo=null,treeCur=null;
function drawTree(){
  const cv=$("#tree"),c=C();
  const W=Math.max(cv.parentNode.clientWidth,320),gut=86,w=W-gut-8,rh=Math.max(70,Math.min(110,W/9)),H=14+(TREG.length-1)*rh+Math.min(18,rh*0.22)+8;
  const g=fit(cv,W,H);g.clearRect(0,0,W,H);g.font="11px "+MONO();g.textBaseline="middle";
  const yOf=i=>14+i*rh,X=(n,k)=>gut+posOf(n,k)*w,bar=Math.min(18,rh*0.22);
  TREG.forEach((k,i)=>{const y=yOf(i);g.fillStyle=c.muted;g.textAlign="left";g.fillText("reg "+k,4,y+bar/2);g.fillStyle=c.line;g.fillRect(gut,y,w,bar);});
  // lines
  g.lineWidth=1;g.strokeStyle=c.edge;g.globalAlpha=0.55;
  TREG.forEach((k,i)=>{if(i===TREG.length-1)return;const S=new Set(ODD[TREG[i+1]]);
    ODD[k].forEach(n=>{kidsOf(n).forEach(ch=>{if(!S.has(ch))return;g.beginPath();g.moveTo(X(n,k),yOf(i)+bar);g.lineTo(X(ch,k+4),yOf(i+1));g.stroke();});});});
  g.globalAlpha=1;
  TREG.forEach((k,i)=>{const y=yOf(i),cell=w/Math.pow(2,k),mw=Math.max(cell,1.2);
    ODD[k].forEach(n=>{g.fillStyle=isPrime(n)?c.gold:c.fg;g.fillRect(X(n,k)-mw/2,y,mw,bar);});});
  if(treeCur){const {n,k,i}=treeCur;g.strokeStyle=c.fg;g.lineWidth=2;
    const hl=(m,kk,ii)=>{g.strokeRect(X(m,kk)-4,yOf(ii)-3,8,bar+6);};
    hl(n,k,i);const up=i>0&&new Set(ODD[TREG[i-1]]).has(parentOf(n))?parentOf(n):null;
    if(up){g.beginPath();g.moveTo(X(up,k-4),yOf(i-1)+bar);g.lineTo(X(n,k),yOf(i));g.stroke();hl(up,k-4,i-1);}
    if(i<TREG.length-1){const S=new Set(ODD[TREG[i+1]]);kidsOf(n).filter(v=>S.has(v)).forEach(ch=>{g.beginPath();g.moveTo(X(n,k),yOf(i)+bar);g.lineTo(X(ch,k+4),yOf(i+1));g.stroke();hl(ch,k+4,i+1);});}
  }
  treeGeo={W,gut,w,rh,yOf,bar};
}
function treePick(e){
  if(!treeGeo)return;const cv=$("#tree"),r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,G=treeGeo;
  let i=-1;TREG.forEach((k,ii)=>{if(y>=G.yOf(ii)-12&&y<=G.yOf(ii)+G.bar+12)i=ii;});if(i<0||x<G.gut)return;
  const k=TREG[i];let best=null,bd=1e9;ODD[k].forEach(n=>{const d=Math.abs(G.gut+posOf(n,k)*G.w-x);if(d<bd){bd=d;best=n;}});
  if(best==null||bd>14)return;
  treeCur={n:best,k,i};drawTree();
  const b=best.toString(2),inner=b.slice(1,-1);
  const up=i>0&&new Set(ODD[TREG[i-1]]).has(parentOf(best))?parentOf(best):null;
  const kids=i<TREG.length-1?kidsOf(best).filter(v=>new Set(ODD[TREG[i+1]]).has(v)):kidsOf(best);
  $("#treeOut").textContent=fmt(best)+" = 1 "+inner+" 1, register "+k+", "+(isPrime(best)?"prime":"not prime")+", leaves "+(best%5)+" by 5. "+
    (k===2?"":up?"Directly above: "+fmt(up)+". ":"Nothing no-echo directly above. ")+"Directly below: "+kids.map(fmt).join(", ")+".";
}

function all(){drawRows();drawTri();drawCopies();drawWrap();drawTree();}
function init(){
  seg($("#rowsL"),[4,8,12],L=>L===rowsL,L=>L+" bits",L=>{rowsL=L;drawRows();});
  seg($("#rowsWhich"),["all","odd","even"],v=>v===which,v=>v==="all"?"all of them":v+" only",v=>{which=v;drawRows();});
  seg($("#wrapPick"),SIZES,L=>pick.has(L),L=>L+" bits ("+fmt(FAM[L].length)+")",L=>{pick.has(L)?pick.delete(L):pick.add(L);drawWrap();});
  tables();strip();shares();all();setTimeout(baseTable,30);
  const tc=$("#tri");tc.addEventListener("mousemove",triPick);tc.addEventListener("click",triPick);
  const cv=$("#tree");cv.addEventListener("mousemove",treePick);cv.addEventListener("click",treePick);
  let t;window.addEventListener("resize",()=>{clearTimeout(t);t=setTimeout(all,120);});
  const mq=window.matchMedia("(prefers-color-scheme: light)");if(mq.addEventListener)mq.addEventListener("change",all);
  new MutationObserver(all).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
