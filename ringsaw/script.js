// The Ring Is a Seesaw: the outer ring of a times table, unfolded at its corner.
(function(){
"use strict";
const D=window.RINGSAW,$=id=>document.getElementById(id),NS="http://www.w3.org/2000/svg";
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function sv(tag,attrs,txt,p){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const of63=p=>(63*p).toFixed(1)+" of 63 ("+(100*p).toFixed(1)+"%)";
const isPrime=n=>{if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true;};
const cssv=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
// arms for rings 1 to MAXB, built ring by ring: arm[n][k-1] is 1 when n x k appears nowhere in the smaller table
const MAXB=800,seen=new Uint8Array(MAXB*MAXB+1),ARM=[null];
for(let n=1;n<=MAXB;n++){const a=new Uint8Array(n);for(let k=1;k<=n;k++)a[k-1]=seen[n*k]?0:1;for(let k=1;k<=n;k++)seen[n*k]=1;ARM.push(a);}
let N=30;

/* ---------- unfold a ring ---------- */
function drawBeam(){
  const s=$("beam"),a=ARM[N],W=1000,L=30,R=30,cells=2*N,cw=(W-L-R)/cells,top=40,hgt=Math.min(46,Math.max(18,cw*1.2));s.textContent="";
  for(let i=0;i<cells;i++){const k=i<N?N-i:i-N+1,v=a[k-1];sv("rect",{"class":v?"new":"old",x:(L+i*cw+(cw>4?1:0)).toFixed(2),y:top,width:Math.max(0.6,cw-(cw>4?2:0)).toFixed(2),height:hgt,rx:cw>8?3:0},null,s);}
  const mid=W/2,py=top+hgt+6;sv("line",{"class":"plank",x1:L,x2:W-R,y1:py,y2:py},null,s);sv("path",{"class":"piv",d:"M"+(mid-16)+" "+(py+34)+" L"+mid+" "+(py+2)+" L"+(mid+16)+" "+(py+34)+" z"},null,s);
  sv("text",{x:L,y:24},"edge: "+N+" \u00D7 1",s);sv("text",{x:W-R,y:24,"text-anchor":"end"},"edge: 1 \u00D7 "+N,s);sv("text",{x:mid,y:24,"text-anchor":"middle"},"corner: "+N+" \u00D7 "+N+", twice",s);
  sv("text",{x:mid,y:py+54,"text-anchor":"middle"},"the pivot",s);
  const nw=a.reduce((p,c)=>p+c,0),first=a.indexOf(1)+1,str=Array.from(a).join("");
  $("beamout").textContent="Ring "+N+(isPrime(N)?" (prime)":"")+". "+nw+" of its "+N+" numbers are new, "+of63(nw/N)+". "+(first===1?"It's new from the first square.":"The arm turns new at square "+first+".")+
    (N<=40?" One arm, edge to corner: "+str+".":"")+" Both arms are the same, so the tilt is 0: it balances.";
  [...$("sizes").children].forEach(c=>c.setAttribute("aria-pressed",String(+c.dataset.v===N)));
}
[6,12,13,24,30,60,97,120,210,360].forEach(n=>{const b=h("button",null,String(n),$("sizes"));b.type="button";b.dataset.v=n;b.onclick=()=>{N=n;drawBeam();};});
drawBeam();

/* ---------- for ever ---------- */
$("topn").textContent=fmt(D.top);$("topn2").textContent=fmt(D.top);
$("lateline").textContent="If N has a small factor p, then N \u00D7 k is the same as (p \u00D7 k) \u00D7 (N / p), and that sits inside the smaller table for as long as p \u00D7 k is below N. So an even ring stays green for at least half its arm, a multiple of 3 for at least a third. "+
  "Rings with many factors hold out longer than that: "+fmt(D.late)+" of the "+fmt(D.composites)+" rings up to "+fmt(D.top)+" that aren't prime turn new later, starting with "+D.lateFirst.slice(0,8).join(", ")+".";

/* ---------- every arm at once ---------- */
let TS=400;
function drawTri(){
  const cv=$("tri"),px=Math.max(1,Math.floor(800/TS)),g=cv.getContext("2d");cv.width=cv.height=TS*px;
  g.fillStyle=cssv("--panel");g.fillRect(0,0,cv.width,cv.height);const cn=cssv("--lo"),co=cssv("--lg");
  for(let n=1;n<=TS;n++){const a=ARM[n];for(let k=1;k<=n;k++){g.fillStyle=a[k-1]?cn:co;g.fillRect((k-1)*px,(n-1)*px,px,px);}}
  $("triout").textContent="Rings 1 to "+TS+". Move over the picture to read off a square.";
  [...$("trisize").children].forEach(c=>c.setAttribute("aria-pressed",String(+c.dataset.v===TS)));
}
[100,200,400,800].forEach(n=>{const b=h("button",null,"rings to "+n,$("trisize"));b.type="button";b.dataset.v=n;b.onclick=()=>{TS=n;drawTri();};});
const tellTri=ev=>{const cv=$("tri"),r=cv.getBoundingClientRect(),p=ev.touches?ev.touches[0]:ev,n=Math.min(TS,Math.max(1,Math.floor((p.clientY-r.top)/r.height*TS)+1)),k=Math.min(TS,Math.max(1,Math.floor((p.clientX-r.left)/r.width*TS)+1));
  $("triout").textContent=k>n?"Ring "+n+(isPrime(n)?" (prime)":"")+" has only "+n+" squares along its arm.":"Ring "+n+(isPrime(n)?" (prime)":"")+", square "+k+": "+n+" \u00D7 "+k+" = "+fmt(n*k)+" is "+(ARM[n][k-1]?"new.":"already inside the smaller table.");};
["mousemove","touchstart","touchmove"].forEach(t=>$("tri").addEventListener(t,tellTri,{passive:true}));
drawTri();

/* ---------- far out ---------- */
(function(){
  const cv=$("far"),g=cv.getContext("2d"),W=cv.width,H=cv.height,L=46,R=14,T=14,B=H-34,x=n=>L+(n-1)/(D.top-1)*(W-L-R),y=v=>B-v*(B-T);
  g.fillStyle=cssv("--panel");g.fillRect(0,0,W,H);g.font="12px "+(cssv("--mono")||"monospace");g.fillStyle=cssv("--muted");g.strokeStyle=cssv("--line");
  [0,21,42,63].forEach(v=>{g.beginPath();g.moveTo(L,y(v/63));g.lineTo(W-R,y(v/63));g.stroke();g.textAlign="right";g.fillText(String(v),L-8,y(v/63)+4);});
  [1,500,1000,1500,2000,2500,3000].forEach(n=>{if(n<=D.top){g.textAlign=n===1?"left":n>=D.top?"right":"center";g.fillText(fmt(n),x(n),B+18);}});
  const cn=cssv("--lo"),co=cssv("--lg");
  for(let n=2;n<=D.top;n++){const p=isPrime(n);g.fillStyle=p?cn:co;g.fillRect(x(n)-1,y(D.new[n]/n)-1,2,2);}
  D.windows.forEach(w=>{const tr=h("tr",null,null,$("winrows"));[fmt(w.lo)+" to "+fmt(w.hi),fmt(w.primes)+" of "+fmt(w.rings),of63(w.all),of63(w.comp)].forEach(t=>h("td",null,t,tr));});
  const a=D.windows[0],z=D.windows[D.windows.length-1];
  $("farline").textContent="The prime rings sit along the top at 63 of 63 and never come down. The rest slide slowly: leaving the primes out, the average share that's new is "+of63(a.comp)+" for rings "+a.lo+" to "+a.hi+
    " and "+of63(z.comp)+" for rings "+fmt(z.lo)+" to "+fmt(z.hi)+". And the primes themselves get rarer, so the average over every ring slides as well, from "+of63(a.all)+" to "+of63(z.all)+".";
  const band=m=>{let p=Math.floor(D.top/m);while(!isPrime(p))p--;return {n:m*p,p:p,sh:D.new[m*p]/(m*p)};},b2=band(2),b3=band(3),b4=band(4),b6=band(6);
  $("bandline").textContent="The dots line up in rows. Each row is the rings that are one small number times a prime. Twice a prime p is new for exactly p + 1 of its squares, just over half: ring "+fmt(b2.n)+" has "+fmt(D.new[b2.n])+
    ". Three times a prime is about half as well ("+of63(b3.sh)+" for ring "+fmt(b3.n)+"). Four times a prime sits at "+of63(b4.sh)+" and six times a prime at "+of63(b6.sh)+".";
  const lo=D.lowest;$("lowline").textContent="Up to "+fmt(D.top)+", the ring with the smallest share of new numbers is "+fmt(lo)+": only "+fmt(D.new[lo])+" of its "+fmt(lo)+", "+of63(D.new[lo]/lo)+
    ". "+(lo===2520?"2,520 is the smallest number that every number from 1 to 10 divides, so almost everything in its ring can be made another way.":"It has a great many factors, so most of its ring can be made another way.");
})();

/* ---------- one arm alone ---------- */
Object.keys(D.ends).forEach(k=>{const e=D.ends[k],tot=Object.values(e).reduce((a,b)=>a+b,0),tr=h("tr",null,null,$("endrows"));
  h("td",null,k.replace(/(\d{4,})/g,m=>fmt(+m)),tr);["balances","rocks","sticks on 21","sticks on 87"].forEach(c=>h("td",null,fmt(e[c]||0)+": "+of63((e[c]||0)/tot),tr));});
})();
