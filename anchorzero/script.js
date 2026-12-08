// The Zeros of the Anchor: which strings make 0 in -7 -5 -1 d 1 3 9, with further sets of six ten times the size.
(function(){
"use strict";
const D=window.ANCHORZERO,$=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const of63=p=>(63*p/100).toFixed(1)+" of 63 ("+p.toFixed(1)+"%)";
const L3=[-7,-5,-1],R3=[1,3,9];

/* ---------- the string: k sets, bit positions as on the Anchor page (zeros kept) ---------- */
// place of bit b in a 6k-place string: {set, worth}
function placeOf(b,k){const hf=3*k;if(b<hf){const j=hf-1-b;return {set:Math.floor(j/3),worth:R3[j%3]*Math.pow(10,Math.floor(j/3))};}
  const j=b-hf;return {set:Math.floor(j/3),worth:[-1,-5,-7][j%3]*Math.pow(10,Math.floor(j/3))};}
function blocksFor(k){const hf=3*k,out=[];
  for(let i=0;i<k;i++){out.push({set:i,kind:"inner pair",bits:[hf+3*i,hf-1-3*i]});out.push({set:i,kind:"outer four",bits:[hf+3*i+1,hf+3*i+2,hf-2-3*i,hf-3-3*i]});}
  return out;}
let K=1,on=new Set([0]),carryPick=null;
const SETNAME=["inner set","second set","third set"];
function numOf(bits){let n=0;bits.forEach(b=>{n+=Math.pow(2,b);});return n;}
function show(n,k,note){
  const w=6*k,hf=3*k,host=$("tiles");host.textContent="";
  const totals=new Array(k).fill(0);let left=0,right=0;
  const bit=b=>Math.floor(n/Math.pow(2,b))%2;
  const grp=h("div","tiles sm",null,host);
  for(let b=w-1;b>=0;b--){
    if(b===hf-1){const a=h("div","tile anch",null,grp);h("span","sg","",a);h("div","dg","d",a);h("span","pv","",a);}
    const p=placeOf(b,k),v=bit(b),t=h("div","tile"+(v?" lit":" off")+" o"+(p.set+1),null,grp);
    h("span","sg","",t);h("div","dg",String(v),t);h("span","pv",String(p.worth),t);
    if(v){totals[p.set]+=p.worth;if(p.worth<0)left-=p.worth;else right+=p.worth;}
  }
  const s=n.toString(2).padStart(w,"0"),pal=s===s.split("").reverse().join("");
  const per=k>1?" "+totals.map((t,i)=>"The "+SETNAME[i]+" adds up to "+t+".").join(" "):"";
  $("out").textContent=s+" is "+fmt(n)+" in ordinary binary. The left side takes away "+fmt(left)+" and the right side adds "+fmt(right)+", so it makes "+(right-left)+"."+per+
    " "+(pal?"It reads the same both ways":"It doesn't read the same both ways")+(n>0?(n%3===0?", and "+fmt(n)+" = 3 × "+fmt(n/3)+".":", and "+fmt(n)+" isn't a multiple of 3."):".")+(note?" "+note:"");
}
function drawBuilder(){
  const B=blocksFor(K),host=$("blocks");host.textContent="";
  B.forEach((bl,i)=>{const b=h("button",null,(K>1?SETNAME[bl.set]+": ":"")+bl.kind+" ("+fmt(numOf(bl.bits))+")",host);b.type="button";
    b.setAttribute("aria-pressed",String(carryPick===null&&on.has(i)));
    b.onclick=()=>{if(carryPick!==null){carryPick=null;on=new Set();}on.has(i)?on.delete(i):on.add(i);drawBuilder();};});
  [...$("sets").children].forEach((c,j)=>c.setAttribute("aria-pressed",String(j+1===K)));
  [...$("carries").children].forEach((c,j)=>c.setAttribute("aria-pressed",String(carryPick===j)));
  if(carryPick!==null){const c=D.carry12[carryPick];
    show(c.n,2,"A carry zero: on its own places the second set makes "+c.outer+", and ten times bigger that pays off the inner set's "+c.inner+".");return;}
  let n=0;B.forEach((bl,i)=>{if(on.has(i))n+=numOf(bl.bits);});
  show(n,K,on.size?"Built from "+on.size+" block"+(on.size>1?"s":"")+".":"No blocks on: the empty string.");
}
[1,2,3].forEach(k=>{const b=h("button",null,k+(k>1?" sets":" set")+" ("+6*k+" places)",$("sets"));b.type="button";
  b.onclick=()=>{K=k;on=new Set([0]);carryPick=null;drawBuilder();};});
D.carry12.forEach((c,j)=>{const b=h("button",null,fmt(c.n),$("carries"));b.type="button";b.onclick=()=>{carryPick=j;drawBuilder();};});
drawBuilder();

/* ---------- side by side ---------- */
const rows=D.rows,last=rows[rows.length-1];
rows.forEach(r=>{const tr=h("tr",null,null,$("rows"));
  [r.places,fmt(r.total),fmt(r.block),fmt(r.carry),r.carry?fmt(r.carry3)+": "+of63(100*r.carry3/r.carry):"0",fmt(r.primes),r.carry?String(r.bySize):"0"].forEach(v=>h("td",null,String(v),tr));});
$("c3").textContent="more than half, and falling as the string grows: from "+of63(100*rows[1].carry3/rows[1].carry)+" at 12 places to "+of63(100*last.carry3/last.carry)+" at "+last.places;
$("cp").textContent="yes, from 18 places on: "+rows.filter(r=>r.primes).map(r=>fmt(r.primes)).join(", ");
const pos=D.inside.filter(v=>v>0);
$("ins").textContent="0, "+pos.join(", ")+" or an opposite";
$("s-ins").textContent="Inside any zero, a set of six only ever makes 0, "+pos.join(", ")+", or the opposite of one of those. Nothing else can be paid off by the sets around it. Checked on every zero up to 36 places.";
$("s-prime").textContent="At "+last.places+" places there are "+fmt(last.carry)+" carry zeros. "+fmt(last.free)+" of them aren't multiples of 2 or 3, and "+fmt(last.primes)+
  " of those are prime. Going by size alone you'd expect about "+Math.round(last.bySize)+". So carry zeros are prime about as often as any numbers of their size, once the multiples of 3 are set aside.";

/* ---------- change the ten ---------- */
D.bases.forEach(r=>{const tr=h("tr",r.base===10?"hot":null,null,$("bases"));h("td",null,r.base+" times the last",tr);
  r.counts.forEach(c=>h("td",null,fmt(c),tr));h("td",null,String(r.growth),tr);});

/* ---------- echoes ---------- */
const fac=F=>F.map(f=>fmt(f.p)+" (echo "+f.echo+")").join(", ");
D.blocks.forEach(b=>{const tr=h("tr",null,null,$("echo"));h("td",null,String(b.set),tr);
  const a=h("td","l",null,tr);a.append("2");h("sup",null,String(b.innerPow),a);a.append(" + 1 = "+fmt(b.inner));h("td","l",fac(b.innerF),tr);
  const o=h("td","l",null,tr);o.append("3 × (2");h("sup",null,String(b.outerPow),o);o.append(" + 1) = 3 × "+fmt(b.outer));h("td","l",fac(b.outerF),tr);});

/* ---------- first bits ---------- */
D.benford.forEach(r=>{const tr=h("tr",null,null,$("ben"));h("td",null,r.bits,tr);[r.law,r.fib,r.pow3].forEach(v=>h("td",null,(63*v/100).toFixed(2)+" of 63 ("+v.toFixed(2)+"%)",tr));});
/* ---------- graphs ---------- */
const NS="http://www.w3.org/2000/svg";
function sv(tag,attrs,txt,p){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const cssv=name=>getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const isBlock=z=>z.slice(1).every(d=>d===0);

// every zero at once: one column per string, and where they sit on the number line
let ZL="18";
function drawZeros(){
  const L=+ZL,list=D.lists[ZL],blocks=list.filter(isBlock),carry=list.filter(z=>!isBlock(z));
  const cw={12:16,18:6,24:2}[L],ch={12:14,18:9,24:7}[L],bg=cssv("--panel"),fg=cssv("--fg");
  [["zb",blocks,cssv("--lg")],["zc",carry,cssv("--lo")]].forEach(([id,arr,col])=>{
    const cv=$(id);cv.width=arr.length*cw;cv.height=L*ch+1;cv.style.width=cv.width+"px";cv.style.height=cv.height+"px";
    const g=cv.getContext("2d");g.fillStyle=bg;g.fillRect(0,0,cv.width,cv.height);g.fillStyle=col;
    arr.forEach((z,i)=>{for(let b=0;b<L;b++)if(Math.floor(z[0]/Math.pow(2,b))%2){const row=L-1-b;g.fillRect(i*cw,row*ch+(row>=L/2?1:0),cw-(cw>3?1:0),ch-(ch>7?1:0));}});
    g.fillStyle=fg;g.fillRect(0,(L/2)*ch,cv.width,1);
  });
  $("zbh").textContent=fmt(blocks.length)+" block-built zeros";$("zch").textContent=fmt(carry.length)+" carry zeros";
  const s=$("zline"),top=Math.pow(2,L)-1,x=n=>24+n/top*952;s.textContent="";
  sv("line",{"class":"axis",x1:24,x2:976,y1:62,y2:62},null,s);
  list.forEach(z=>{const b=isBlock(z);sv("rect",{"class":b?"a":"b",x:(x(z[0])-0.6).toFixed(1),y:b?22:66,width:1.2,height:36},null,s);});
  sv("text",{x:24,y:122},"0",s);sv("text",{x:976,y:122,"text-anchor":"end"},fmt(top),s);sv("text",{x:500,y:122,"text-anchor":"middle"},"halfway",s);
  sv("line",{"class":"dash",x1:500,x2:500,y1:14,y2:108},null,s);
  $("zout").textContent="At "+L+" places there are "+fmt(list.length)+" zeros among the numbers 0 to "+fmt(top)+": "+fmt(blocks.length)+" block-built (above the line) and "+fmt(carry.length)+
    " carry (below). The picture is the same from both ends, because the flip of a zero is a zero.";
  [...$("zl").children].forEach(c=>c.setAttribute("aria-pressed",String(c.dataset.l===ZL)));
}
["12","18","24"].forEach(l=>{const b=h("button",null,l+" places",$("zl"));b.type="button";b.dataset.l=l;b.onclick=()=>{ZL=l;drawZeros();};});
drawZeros();

// is it the zeros, or just counting? the zeros next to random numbers
let CL="24",seed=11;
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function drawControls(){
  const L=+CL,hf=L/2,list=D.lists[CL],blocks=list.filter(isBlock).map(z=>z[0]),carry=list.filter(z=>!isBlock(z)).map(z=>z[0]);
  const R=rng(seed),top=Math.pow(2,L),half=Math.pow(2,hf),seen=new Set(),rnd=[];
  while(rnd.length<carry.length){const n=Math.floor(R()*top);if(!seen.has(n)){seen.add(n);rnd.push(n);}}
  rnd.sort((a,b)=>a-b);
  const mix=carry.map(n=>Math.floor(n/half)*half+Math.floor(R()*half)).sort((a,b)=>a-b);
  const cw={12:16,18:6,24:2}[L],ch={12:14,18:9,24:7}[L],bg=cssv("--panel"),fg=cssv("--fg"),lo=cssv("--lo");
  [["ct1",carry,lo,fmt(carry.length)+" carry zeros"],["ct2",rnd,lo,fmt(rnd.length)+" random numbers, same count, same places"],
   ["ct3",mix,lo,"the carry zeros' top half, random bottom half"],["ct4",blocks,cssv("--lg"),fmt(blocks.length)+" block-built zeros"]].forEach(([id,arr,col,title])=>{
    const cv=$(id);cv.width=arr.length*cw;cv.height=L*ch+1;cv.style.width=cv.width+"px";cv.style.height=cv.height+"px";
    const g=cv.getContext("2d");g.fillStyle=bg;g.fillRect(0,0,cv.width,cv.height);g.fillStyle=col;
    arr.forEach((n,i)=>{for(let b=0;b<L;b++)if(Math.floor(n/Math.pow(2,b))%2){const row=L-1-b;g.fillRect(i*cw,row*ch+(row>=hf?1:0),cw-(cw>3?1:0),ch-(ch>7?1:0));}});
    g.fillStyle=fg;g.fillRect(0,hf*ch,cv.width,1);$(id+"h").textContent=title;
  });
  // mirror pairs: bit b (right of the anchor, place j = hf-1-b) and bit L-1-b (left, same j)
  const bit=(n,b)=>Math.floor(n/Math.pow(2,b))%2,agree=(arr,b)=>100*arr.filter(n=>bit(n,b)===bit(n,L-1-b)).length/arr.length;
  const tb=$("ctties");tb.textContent="";
  for(let j=0;j<hf;j++){const b=hf-1-j,w=Math.pow(10,Math.floor(j/3)),tr=h("tr",null,null,tb);
    h("th",null,String(Math.floor(j/3)+1),tr);h("td","mono",fmt([-1,-5,-7][j%3]*w),tr);h("td","mono",fmt(R3[j%3]*w),tr);
    const a=agree(carry,b);h("td","mono"+(a>99.99?" sq":""),of63(a),tr);h("td","mono",of63(agree(rnd,b)),tr);}
  [...$("ctl").children].forEach(c=>c.setAttribute("aria-pressed",String(c.dataset.l===CL)));
}
(function(){const W=[-7,-5,-1,1,3,9],pats=[];for(let m=0;m<64;m++){const b=W.map((_,i)=>m>>(5-i)&1);pats.push({b,v:b.reduce((s,x,i)=>s+x*W[i],0)});}
  const test=S=>{const p=pats.filter(q=>S.includes(q.v));return [p.length,p.filter(q=>q.b[1]===q.b[4]).length,p.filter(q=>q.b[0]===q.b[5]).length];};
  const inn=test([-10,0,10]),out=test([-1,0,1]);
  $("ctwhy").textContent="The first set has nothing inside it to carry from, so it must make -10, 0 or 10. The last set has nothing outside it to pay, so it must make -1, 0 or 1. Of the 64 ways to switch a set of six, "+inn[0]+" make -10, 0 or 10, and in all "+inn[1]+
    " of them -5 and 3 are both on or both off. "+out[0]+" make -1, 0 or 1, and in all "+out[1]+" of them -5 goes with 3 and -7 goes with 9 ("+out[2]+" of "+out[0]+"). The sets in between have more freedom, so the tie there is looser.";})();
["12","18","24"].forEach(l=>{const b=h("button",null,l+" places",$("ctl"));b.type="button";b.dataset.l=l;b.onclick=()=>{CL=l;drawControls();};});
$("ctlnew").onclick=()=>{seed=Math.floor(Math.random()*1e9);drawControls();};
drawControls();

// share of each kind
rows.forEach(r=>{const row=h("div",null,null,$("shares"));h("span",null,r.places+" places",row);
  const bar=h("i",null,null,row),a=h("b",null,null,bar);a.style.width=(100*r.block/r.total).toFixed(2)+"%";h("u",null,null,bar);
  h("small",null,"block-built "+of63(100*r.block/r.total)+", carry "+of63(100*r.carry/r.total),row);});

// a plain bar chart: items {label, value, cls, show}
function bars(id,items,opt){
  const s=$(id),W=1000,H=+s.getAttribute("viewBox").split(" ")[3],L=40,R=20,T=28,B=H-46,n=items.length,step=(W-L-R)/n,bw=Math.min(step*0.66,70);
  const f=opt&&opt.scale?opt.scale:(v=>v),top=Math.max.apply(null,items.map(it=>f(it.value)))*1.05;s.textContent="";
  sv("line",{"class":"axis",x1:L,x2:W-R,y1:B,y2:B},null,s);
  items.forEach((it,i)=>{const cx=L+step*(i+.5),hh=f(it.value)/top*(B-T);
    sv("rect",{"class":it.cls||"a",x:(cx-bw/2).toFixed(1),y:(B-hh).toFixed(1),width:bw.toFixed(1),height:Math.max(hh,1).toFixed(1),rx:3},null,s);
    sv("text",{"class":"v",x:cx.toFixed(1),y:(B-hh-6).toFixed(1),"text-anchor":"middle"},it.show!=null?it.show:fmt(it.value),s);
    sv("text",{x:cx.toFixed(1),y:B+18,"text-anchor":"middle"},it.label,s);});
  if(opt&&opt.dash!=null){const y=B-f(opt.dash)/top*(B-T);sv("line",{"class":"dash",x1:L,x2:W-R,y1:y,y2:y},null,s);}
  if(opt&&opt.xlabel)sv("text",{x:(W+L-R)/2,y:H-6,"text-anchor":"middle"},opt.xlabel,s);
}
// what one set makes inside the carry zeros of 24 places
(function(){const cnt={};D.lists["24"].filter(z=>!isBlock(z)).forEach(z=>z.slice(1).forEach(d=>{cnt[d]=(cnt[d]||0)+1;}));
  bars("insbars",D.inside.map(v=>({label:String(v),value:cnt[v]||0,cls:v===0?"c":"b"})),{xlabel:"what the set adds up to"});})();
// change the ten
bars("basechart",D.bases.map(r=>({label:"\u00D7"+r.base,value:r.counts[2],cls:r.counts[2]===64?"a":r.base===10?"b":"c"})),{scale:v=>Math.log2(v),dash:64,xlabel:"each set is this many times the last"});

// echoes: the newest prime in each block
(function(){const s=$("echochart"),L=60,R=40,T=24,B=232,x=i=>L+(i+.5)*(1000-L-R)/D.blocks.length,y=v=>B-v/48*(B-T);
  for(let v=0;v<=48;v+=12){sv("line",{"class":v?"grid":"axis",x1:L,x2:1000-R,y1:y(v),y2:y(v)},null,s);sv("text",{x:L-8,y:y(v)+4,"text-anchor":"end"},String(v),s);}
  [["innerF","la","a",-12],["outerF","lb","b",-12]].forEach(([key,lc,dc,dy])=>{
    const pts=D.blocks.map((b,i)=>[x(i),y(Math.max.apply(null,b[key].map(f=>f.echo))),Math.max.apply(null,b[key].map(f=>f.echo))]);
    sv("polyline",{"class":lc,points:pts.map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join(" ")},null,s);
    pts.forEach(p=>{sv("circle",{"class":dc,cx:p[0],cy:p[1],r:6},null,s);sv("text",{"class":"v",x:p[0],y:p[1]+(dc==="a"?22:-12),"text-anchor":"middle"},String(p[2]),s);});});
  D.blocks.forEach((b,i)=>sv("text",{x:x(i),y:B+20,"text-anchor":"middle"},"set "+b.set,s));
  sv("text",{x:500,y:272,"text-anchor":"middle"},"echo of the newest prime, set by set",s);})();

// first bits: three bars for each start
(function(){const s=$("benchart"),L=50,R=20,T=26,B=228,n=D.benford.length,step=(1000-L-R)/n,bw=step*0.22,top=40,y=v=>B-v/top*(B-T);
  for(let v=0;v<=40;v+=10){sv("line",{"class":v?"grid":"axis",x1:L,x2:1000-R,y1:y(v),y2:y(v)},null,s);sv("text",{x:L-8,y:y(v)+4,"text-anchor":"end"},String(v),s);}
  D.benford.forEach((r,i)=>{const cx=L+step*(i+.5);
    [[r.law,"c"],[r.fib,"a"],[r.pow3,"b"]].forEach(([v,c],j)=>{const val=63*v/100,xx=cx+(j-1.5)*bw*1.12;sv("rect",{"class":c,x:xx.toFixed(1),y:y(val).toFixed(1),width:bw.toFixed(1),height:(B-y(val)).toFixed(1),rx:3},null,s);});
    sv("text",{"class":"v",x:cx,y:y(63*r.law/100)-7,"text-anchor":"middle"},(63*r.law/100).toFixed(1),s);
    sv("text",{x:cx,y:B+18,"text-anchor":"middle"},"starts "+r.bits,s);});
  sv("text",{x:500,y:272,"text-anchor":"middle"},"share out of 63",s);})();
})();
