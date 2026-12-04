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
  [r.places,fmt(r.total),fmt(r.block),fmt(r.carry),r.carry?fmt(r.carry3)+" ("+(100*r.carry3/r.carry).toFixed(0)+"%)":"0",fmt(r.primes),r.carry?String(r.bySize):"0"].forEach(v=>h("td",null,String(v),tr));});
$("c3").textContent="more than half, and falling as the string grows: "+rows.filter(r=>r.carry).map(r=>(100*r.carry3/r.carry).toFixed(0)+"%").join(", ");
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
})();
