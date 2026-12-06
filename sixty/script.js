// Sixty and Seven: 360 and its divisors, sevenths in base 10 and base 60, and chains of turned squares.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const gcd=(a,b)=>{while(b){[a,b]=[b,a%b];}return a;};

/* ---- who divides a turn ---- */
(function(){
  const T=$("divtab"),hd=h("thead",null,null,T),tr=h("tr",null,null,hd);h("th",null,"Units in a turn",tr);
  for(let d=1;d<=12;d++){const th=h("th",d===7?"seven":null,"\u00f7 "+d,tr);th.scope="col";}
  h("th",null,"Divisors",tr);
  const tb=h("tbody",null,null,T);
  [[10,"base 10"],[12,"a dozen"],[60,"Babylonian base"],[360,"degrees"],[420,"12 \u00d7 5 \u00d7 7"],[2520,"1 to 10 all divide"],[5040,"Plato's number"]].forEach(([N,lab])=>{
    const r=h("tr",null,null,tb),th=h("th",null,fmt(N)+" ",r);th.scope="row";h("small",null,lab,th).style.color="var(--muted)";
    for(let d=1;d<=12;d++){const ok=N%d===0;h("td",(ok?"yes":"no")+(d===7?" seven":""),ok?fmt(N/d):"\u00b7",r);}
    let c=0;for(let d=1;d<=N;d++)if(N%d===0)c++;h("td",null,String(c),r);
  });
})();

/* ---- 1/n in base 10 and base 60 ---- */
function expand(n,base){const seen=new Map(),out=[];let r=1;while(r&&!seen.has(r)){seen.set(r,out.length);r*=base;out.push(Math.floor(r/n));r%=n;}
  if(!r)return {pre:out,rep:[]};const s=seen.get(r);return {pre:out.slice(0,s),rep:out.slice(s)};}
(function(){
  const T=$("rectab"),tr=h("tr",null,null,h("thead",null,null,T));["Fraction","Base 10","Base 60","Ends in base 60?"].forEach(t=>{h("th",null,t,tr).scope="col";});
  const tb=h("tbody",null,null,T);
  for(let n=2;n<=13;n++){const a=expand(n,10),b=expand(n,60),r=h("tr",n===7?"seven":null,null,tb);h("th",null,"1/"+n,r).scope="row";
    const d10="0."+a.pre.join("")+(a.rep.length?"("+a.rep.join("")+")":""),d60="0;"+b.pre.join(",")+(b.rep.length?(b.pre.length?",":"")+"("+b.rep.join(",")+")":"");
    h("td",a.rep.length?"rep":"end",d10,r);h("td",b.rep.length?"rep":"end",d60,r);h("td",null,b.rep.length?"no, it repeats":"yes",r);}
})();

/* ---- the chain ---- */
const PHI=(1+Math.sqrt(5))/2,KEP=Math.acos(1/PHI)*180/Math.PI;
const C={deg:51.8,exact:"51.8",n:315};
const CHIPS=[["360/7",360/7,"a seventh of a turn"],["51.8\u00b0",51.8,""],["Kepler",KEP,"cos = 1/\u03c6"],["60\u00b0",60,""],["72\u00b0",72,""],["45\u00b0",45,""]];
function colours(){const s=getComputedStyle(document.documentElement);return {lo:s.getPropertyValue("--lo").trim(),lg:s.getPropertyValue("--lg").trim(),panel:s.getPropertyValue("--panel").trim(),line:s.getPropertyValue("--line").trim()};}
function closeInfo(){
  if(C.exact==="kepler")return null;
  if(C.exact==="seventh")return {q:7,p:1};
  const t=Math.round(C.deg*10),g=gcd(t,3600);return {q:3600/g,p:t/g};
}
function draw(n){
  const cv=$("chain"),W=Math.max(260,Math.min(540,cv.parentElement.clientWidth-16)),r=Math.min(window.devicePixelRatio||1,2);
  cv.width=W*r;cv.height=W*r;cv.style.maxWidth=W+"px";const g=cv.getContext("2d");g.setTransform(r,0,0,r,0,0);
  const col=colours();g.fillStyle=col.panel;g.fillRect(0,0,W,W);
  const A=C.deg*Math.PI/180,pts=[];let x=0,y=0,th=0;
  for(let i=0;i<n;i++){const ux=Math.cos(th),uy=Math.sin(th);pts.push([x,y,ux,uy]);x+=ux-uy;y+=uy+ux;th+=A;}
  let mnx=Infinity,mny=Infinity,mxx=-Infinity,mxy=-Infinity;
  pts.forEach(([px,py,ux,uy])=>{[[0,0],[ux,uy],[ux-uy,uy+ux],[-uy,ux]].forEach(([a,b])=>{mnx=Math.min(mnx,px+a);mxx=Math.max(mxx,px+a);mny=Math.min(mny,py+b);mxy=Math.max(mxy,py+b);});});
  const s=(W-20)/Math.max(mxx-mnx,mxy-mny,1e-9),ox=10+((W-20)-(mxx-mnx)*s)/2-mnx*s,oy=10+((W-20)-(mxy-mny)*s)/2-mny*s;
  g.globalAlpha=n>60?Math.max(0.12,30/n):0.85;g.strokeStyle=col.panel;g.lineWidth=0.6;
  pts.forEach(([px,py,ux,uy],i)=>{g.fillStyle=i===n-1&&n<=60?col.lo:col.lg;g.beginPath();
    [[0,0],[ux,uy],[ux-uy,uy+ux],[-uy,ux]].forEach(([a,b],j)=>{const X=ox+(px+a)*s,Y=oy+(mxy-(py+b)+mny)*s;j?g.lineTo(X,Y):g.moveTo(X,Y);});g.closePath();g.fill();g.stroke();});
  g.globalAlpha=1;
}
function say(){
  const ci=closeInfo(),lab=C.exact==="seventh"?"360/7 = 51.4286\u00b0":C.exact==="kepler"?"The Kepler angle, "+KEP.toFixed(4)+"\u00b0,":C.deg.toFixed(1)+"\u00b0";
  let t;
  if(!ci)t=lab+" is not a fraction of a turn, so the chain never comes back to the start. It only fills in the ring.";
  else{const turn=ci.p+"/"+fmt(ci.q);
    t=lab+" is "+turn+" of a full turn, so the chain closes after "+fmt(ci.q)+" square"+(ci.q>1?"s":"")+" and "+fmt(ci.p)+" lap"+(ci.p>1?"s":"")+".";
    if(ci.q<=C.n)t+=" You are drawing "+fmt(C.n)+", so it has closed"+(C.n>ci.q?" and is going round again.":".");
    else t+=" You are drawing "+fmt(C.n)+", so it has not closed yet.";
    if(C.exact!=="seventh"&&ci.q!==7){const over=7*C.deg-360;if(Math.abs(over)<15)t+=" Seven squares turn "+(7*C.deg).toFixed(1)+"\u00b0, "+(over>0?"over":"under")+" a full turn by "+Math.abs(over).toFixed(1)+"\u00b0, so each lap slides round.";}}
  $("chainsay").textContent=t;$("angv").textContent=C.exact==="seventh"?"51.4286\u00b0":C.exact==="kepler"?KEP.toFixed(4)+"\u00b0":C.deg.toFixed(1)+"\u00b0";$("cntv").textContent=fmt(C.n);
}
function chips(){const B=$("angs");B.textContent="";CHIPS.forEach(([t,d,note])=>{const b=h("button",null,t,B);b.type="button";if(note)b.title=note;
  const key=t==="360/7"?"seventh":t==="Kepler"?"kepler":String(d);b.setAttribute("aria-pressed",String(C.exact===key||(!["seventh","kepler"].includes(C.exact)&&C.exact===String(d))));
  b.addEventListener("click",()=>{C.deg=d;C.exact=key;$("ang").value=Math.round(d*10);if(key==="seventh"&&C.n<7){C.n=7;$("cnt").value=7;}chips();render();});});}
function render(){draw(C.n);say();}
$("ang").addEventListener("input",e=>{C.deg=+e.target.value/10;C.exact=String(C.deg);chips();render();});
$("cnt").addEventListener("input",e=>{C.n=+e.target.value;render();});
let anim=null;
$("grow").addEventListener("click",()=>{if(anim)cancelAnimationFrame(anim);const target=+$("cnt").value,reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduce){render();return;}let n=1;const step=()=>{C.n=n;draw(n);say();n+=Math.max(1,Math.ceil(target/240));if(n<=target)anim=requestAnimationFrame(step);else{C.n=target;render();}};step();});
chips();render();
let rt;window.addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(render,150);});
matchMedia("(prefers-color-scheme: light)").addEventListener("change",render);
})();
