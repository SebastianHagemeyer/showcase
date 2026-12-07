// Erdos's Times Table Problem: the prime projections picture as the N x N times table, every green square as a fraction, and how fast the new numbers run out.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const of63=s=>(63*s).toFixed(1)+" of 63 ("+(100*s).toFixed(1)+"%)";

/* ---- every ring to 400: NEW[n][k-1] is 1 when n x k is nowhere in the smaller table, MC[N] counts them to ring N ---- */
const MAX=400,seen=new Uint8Array(MAX*MAX+1),NEW=[null],MC=new Int32Array(MAX+1);
for(let n=1;n<=MAX;n++){const a=new Uint8Array(n);let c=0;for(let k=1;k<=n;k++){a[k-1]=seen[n*k]?0:1;c+=a[k-1];}for(let k=1;k<=n;k++)seen[n*k]=1;NEW.push(a);MC[n]=MC[n-1]+c;}
const isP=new Uint8Array(MAX+1).fill(1);isP[0]=isP[1]=0;for(let p=2;p*p<=MAX;p++)if(isP[p])for(let q=p*p;q<=MAX;q+=p)isP[q]=0;
const DV=[[]];for(let x=1;x<=MAX;x++){const d=[];for(let i=1;i<=x;i++)if(x%i===0)d.push(i);DV.push(d);}
const gcd=(a,b)=>{while(b){[a,b]=[b,a%b];}return a;};
// every fraction a/b in lowest terms with b | n, a | k and k < (a/b) n
function fracs(n,k){const out=[];for(const b of DV[n]){if(b<2)continue;for(const a of DV[k]){if(a>=b)break;if(gcd(a,b)===1&&k*b<a*n)out.push([a,b]);}}return out;}
// every split d x e of n x k with k < e <= d < n
function splits(n,k){const x=n*k,out=[];let d=Math.ceil(Math.sqrt(x));if((d-1)*(d-1)>=x)d--;for(;d<n;d++)if(x%d===0&&x/d>k)out.push([d,x/d]);return out;}
// the ring where x first turns up: its smallest divisor at or above its square root
function firstRing(x){let d=Math.ceil(Math.sqrt(x));if((d-1)*(d-1)>=x)d--;while(x%d)d++;return d;}
function rule(n,k){for(let m=2;m<=7;m++)if(n%m===0&&k%(m-1)===0&&k*m<(m-1)*n)return m;return 0;}

/* ---- colours from the page ---- */
const hex=v=>{const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(v.trim())||[0,"80","80","80"];return [parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16)];};
const mix=(a,b,t)=>a.map((v,i)=>Math.round(b[i]+(v-b[i])*t));
function pal(){const c=getComputedStyle(document.documentElement),g=k=>hex(c.getPropertyValue(k));
  const P={lo:g("--lo"),lg:g("--lg"),lv:g("--lv"),ly:g("--ly"),edge:g("--edge"),panel:g("--panel"),fg:g("--fg")};
  P.faintNew=mix(P.lo,P.panel,0.18);P.faintOld=mix(P.lg,P.panel,0.18);return P;}
const rgb=c=>"rgb("+c.join(",")+")";

/* ---------- the picture ---------- */
let MODE="plain",TS=120,FA=2,FB=5;
function paints(n,k){return n%FB===0&&k%FA===0&&k*FB<FA*n;}
function colour(n,k,C){
  const nw=NEW[n][k-1];
  if(MODE==="plain")return nw?C.lo:C.lg;
  if(MODE==="fan"){if(nw)return C.faintNew;const m=rule(n,k);return m===2?C.lg:m===3?C.lv:m>=4?C.ly:C.edge;}
  return paints(n,k)?C.lv:(nw?C.faintNew:C.faintOld);
}
const LEG={plain:[["e1","new: the number's first time in the table"],["e7","already in the table"]],
  fan:[["e7","1/2"],["ev","2/3"],["ey","3/4 to 6/7"],["eg","any other fraction"],["faint","new"]],
  frac:[["ev","painted by this fraction"],["faint","everything else, faded"]]};
function legend(){const L=$("legend");L.textContent="";LEG[MODE].forEach(([c,t])=>{const s=h("span",c==="faint"?null:c,null,L);h("i",c==="faint"?"faint":null,null,s);s.append(c==="ev"&&MODE==="frac"?"painted by "+FA+"/"+FB:t);});}
function pic(){
  const C=pal(),cv=$("pic"),px=Math.max(1,Math.floor(800/TS)),S=TS*px;cv.width=cv.height=S;
  const g=cv.getContext("2d"),img=g.createImageData(S,S),d=img.data;
  for(let i=0;i<d.length;i+=4){d[i]=C.panel[0];d[i+1]=C.panel[1];d[i+2]=C.panel[2];d[i+3]=255;}
  let painted=0;
  for(let n=1;n<=TS;n++)for(let k=1;k<=n;k++){const c=colour(n,k,C);if(MODE==="frac"&&paints(n,k))painted++;
    for(let y=(n-1)*px;y<n*px;y++){let o=(y*S+(k-1)*px)*4;for(let x=0;x<px;x++,o+=4){d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];}}}
  g.putImageData(img,0,0);
  const lines=MODE==="fan"?[[1,2],[2,3],[3,4],[4,5]]:MODE==="frac"?[[FA,FB]]:[];
  if(lines.length){g.save();g.strokeStyle=rgb(C.fg);g.globalAlpha=.55;g.lineWidth=Math.max(1,px/2);g.setLineDash([6,6]);
    g.font="500 "+Math.round(S/45)+"px 'IBM Plex Mono',monospace";g.fillStyle=rgb(C.fg);g.textAlign="center";
    lines.forEach(([a,b])=>{g.beginPath();g.moveTo(0,0);g.lineTo(S*a/b,S);g.stroke();g.globalAlpha=.9;g.fillText(a+"/"+b,Math.max(S/30,S*a/b-S/40),S-S/60);g.globalAlpha=.55;});
    g.restore();}
  cv.classList.add("px");legend();
  const M=MC[TS],s=M/(TS*TS);
  $("count").textContent="Rings 1 to "+fmt(TS)+": "+fmt(M)+" different numbers in the "+fmt(TS)+" × "+fmt(TS)+" table, out of "+fmt(TS*TS)+" places, so "+of63(s)+"."+
    (MODE==="frac"?" The fraction "+FA+"/"+FB+" paints "+fmt(painted)+" squares here: rings divisible by "+FB+", squares divisible by "+FA+", up to "+FA+"/"+FB+" of the way.":"");
  $("picsay").textContent="Move over the picture to read off a square, or tap it.";
  overlap();
}
function tell(n,k){
  const x=n*k,head="Ring "+fmt(n)+(isP[n]?" (prime)":"")+", square "+fmt(k)+": "+fmt(n)+" × "+fmt(k)+" = "+fmt(x)+" ";
  if(NEW[n][k-1])return head+"is new: its first time in the table"+(isP[n]?", like every square of a prime ring.":".");
  const r=firstRing(x),sp=splits(n,k),fr=fracs(n,k);
  return head+"was already in the table, first on ring "+fmt(r)+" as "+fmt(r)+" × "+fmt(x/r)+". Splits between "+fmt(k)+" and "+fmt(n)+": "+
    sp.map(([d,e])=>fmt(d)+" × "+fmt(e)).join(", ")+". Fractions that fit: "+fr.map(([a,b])=>a+"/"+b).join(", ")+".";
}
function cellAt(cv,ev,rings){const r=cv.getBoundingClientRect(),fx=(ev.clientX-r.left)/r.width,fy=(ev.clientY-r.top)/r.height;
  return [Math.min(rings,Math.max(1,Math.floor(fy*rings)+1)),Math.min(rings,Math.max(1,Math.floor(fx*rings)+1))];}

/* ---- how much the fractions share, for the rings on show ---- */
const OVC={};
function overlap(){
  let o=OVC[TS];
  if(!o){o={green:0,sp:0,one:0,most:0,at:null};
    for(let n=1;n<=TS;n++)for(let k=1;k<=n;k++){if(NEW[n][k-1])continue;const c=splits(n,k).length;o.green++;o.sp+=c;if(c===1)o.one++;if(c>o.most){o.most=c;o.at=[n,k];}}
    OVC[TS]=o;}
  const B=$("overlap");B.textContent="";
  const box=(t,v,p)=>{const d=h("div",null,null,B);h("b",null,v,d);h("small",null,t+": "+p,d);};
  box("Green squares",fmt(o.green),"on rings 1 to "+fmt(TS)+", each already somewhere in the smaller table");
  box("Splits between them",fmt(o.sp),"about "+(o.sp/o.green).toFixed(1)+" a square, and every split is two fractions");
  box("Squares with one split",fmt(o.one),of63(o.one/o.green)+" of the green squares. The rest are painted several times over");
  box("Most on one square",o.most+" splits","ring "+fmt(o.at[0])+", square "+fmt(o.at[1])+": "+fmt(o.at[0]*o.at[1])+" splits "+o.most+" ways between them");
}

/* ---- controls ---- */
[60,120,240,400].forEach(n=>{const b=h("button",null,fmt(n),$("sizes"));b.type="button";b.setAttribute("aria-pressed",String(n===TS));
  b.addEventListener("click",()=>{TS=n;Array.from($("sizes").children).forEach(c=>c.setAttribute("aria-pressed",String(c===b)));pic();});});
function setMode(m){MODE=m;Array.from($("modes").children).forEach(c=>c.setAttribute("aria-pressed",String(c.dataset.m===m)));$("fracrow").hidden=m!=="frac";pic();}
[["plain","new and old"],["fan","fan colours"],["frac","one fraction"]].forEach(([m,t])=>{const b=h("button",null,t,$("modes"));b.type="button";b.dataset.m=m;b.setAttribute("aria-pressed",String(m===MODE));
  b.addEventListener("click",()=>setMode(m));});
const FR=[[1,2],[2,3],[3,4],[4,5],[1,3],[2,5],[3,5],[5,8]];
function setFrac(a,b){a=Math.max(1,Math.floor(a)||1);b=Math.max(2,Math.floor(b)||2);if(a>=b)a=b-1;const g=gcd(a,b);FA=a/g;FB=b/g;$("fa").value=FA;$("fb").value=FB;
  Array.from($("fracs").children).forEach(c=>c.setAttribute("aria-pressed",String(c.dataset.f===FA+"/"+FB)));if(MODE!=="frac")setMode("frac");else pic();}
FR.forEach(([a,b])=>{const t=h("button",null,a+"/"+b,$("fracs"));t.type="button";t.dataset.f=a+"/"+b;t.setAttribute("aria-pressed",String(a===FA&&b===FB));t.addEventListener("click",()=>setFrac(a,b));});
["fa","fb"].forEach(id=>$(id).addEventListener("change",()=>setFrac(+$("fa").value,+$("fb").value)));
$("pic").addEventListener("mousemove",ev=>{const [n,k]=cellAt($("pic"),ev,TS);if(k<=n)$("picsay").textContent=tell(n,k);});
$("pic").addEventListener("click",ev=>{const [n,k]=cellAt($("pic"),ev,TS);if(k<=n)$("picsay").textContent=tell(n,k);});

/* ---------- the share, from Brent's counts (OEIS A027417 counts 0 too, so take 1 off) ---------- */
const A027417=[1,2,7,26,90,340,1238,4647,17578,67592,259768,1004348,3902357,15202050,59410557,232483840,911689012,3581049040,14081089288,55439171531,218457593223,861617935051,3400917861268,13433148229639,53092686926155,209962593513292];
const C0=1-(1+Math.log(Math.log(2)))/Math.log(2);
const PTS=[];for(let e=2;e<A027417.length;e++){const N=2**e-1,M=A027417[e]-1,s=M/(N*N),L=Math.log(N);PTS.push({e,N,M,s,y:s*Math.pow(L,C0)*Math.pow(Math.log(L),1.5)});}
function table(){const T=$("sharetb");T.textContent="";
  PTS.filter(p=>[4,8,12,16,20,24,25].includes(p.e)).forEach(p=>{const r=h("tr",null,null,T);h("th",null,fmt(p.N),r).scope="row";h("td","mono",fmt(p.M),r);h("td",null,of63(p.s),r);h("td","mono",p.y.toFixed(3),r);});}
const SVGNS="http://www.w3.org/2000/svg";
function sv(tag,attrs,p){const e=document.createElementNS(SVGNS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(p)p.appendChild(e);return e;}
function chart(){
  const W=720,H=300,L=56,R=16,T=16,B=44,X=e=>L+(e-2)/(25-2)*(W-L-R),Y=v=>T+(1-v/45)*(H-T-B);
  const box=$("chart");box.textContent="";const s=sv("svg",{viewBox:"0 0 "+W+" "+H,role:"img","aria-label":"Share of different numbers in the N by N table, falling from 42 of 63 at N = 3 to 11.7 of 63 at N = 33,554,431"},box);
  const ax=sv("g",{class:"ax"},s);
  [0,10,20,30,40].forEach(v=>{sv("line",{class:"gridl",x1:L,x2:W-R,y1:Y(v),y2:Y(v)},ax);const t=sv("text",{x:L-8,y:Y(v)+4,"text-anchor":"end"},ax);t.textContent=v;});
  [[10,"10"],[100,"100"],[1e3,"1,000"],[1e4,"10,000"],[1e5,"100,000"],[1e6,"1 million"],[1e7,"10 million"]].forEach(([N,t])=>{const x=X(Math.log2(N));
    sv("line",{class:"gridl",x1:x,x2:x,y1:H-B,y2:H-B+5},ax);const tx=sv("text",{x,y:H-B+20,"text-anchor":"middle"},ax);tx.textContent=t;});
  const yl=sv("text",{x:L,y:H-6,"text-anchor":"start"},ax);yl.textContent="table width N (each step right is twice as wide)";
  const yt=sv("text",{x:16,y:T+(H-T-B)/2,transform:"rotate(-90 16 "+(T+(H-T-B)/2)+")","text-anchor":"middle"},ax);yt.textContent="of 63 places";
  sv("path",{class:"ln",fill:"none",d:PTS.map((p,i)=>(i?"L":"M")+X(p.e).toFixed(1)+" "+Y(63*p.s).toFixed(1)).join(" ")},s);
  const tip=h("div","tip",null,box);tip.hidden=true;
  const dots=PTS.map(p=>sv("circle",{class:"pt",cx:X(p.e),cy:Y(63*p.s),r:4},s));
  const last=PTS[PTS.length-1],lab=sv("text",{class:"reflab",x:X(last.e)-6,y:Y(63*last.s)-12,"text-anchor":"end"},s);lab.textContent="11.7 at 33 million";
  const show=i=>{const p=PTS[i];dots.forEach((d,j)=>d.classList.toggle("cur",j===i));tip.hidden=false;
    tip.textContent=fmt(p.N)+" wide: "+fmt(p.M)+" different, "+of63(p.s);
    const r=s.getBoundingClientRect(),k=r.width/W,hw=tip.offsetWidth/2+4;tip.style.left=Math.min(r.width-hw,Math.max(hw,X(p.e)*k))+"px";tip.style.top=(Y(63*p.s)*k)+"px";};
  const hide=()=>{tip.hidden=true;dots.forEach(d=>d.classList.remove("cur"));};
  PTS.forEach((p,i)=>{const c=sv("circle",{class:"hitc",cx:X(p.e),cy:Y(63*p.s),r:12,tabindex:0,"aria-label":fmt(p.N)+" wide, "+of63(p.s)},s);
    c.addEventListener("mouseenter",()=>show(i));c.addEventListener("focus",()=>show(i));c.addEventListener("mouseleave",hide);c.addEventListener("blur",hide);});
}

pic();table();chart();
matchMedia("(prefers-color-scheme: light)").addEventListener("change",pic);
})();
