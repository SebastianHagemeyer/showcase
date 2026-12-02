(function(){
"use strict";
const $=s=>document.querySelector(s);
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const group=t=>String(t).replace(/\B(?=(\d{3})+(?!\d))/g,",");
const SYM="0123456789ABCDEFG";
const gcd=(a,b)=>b?gcd(b,a%b):a;

/* ---------- the plan for base b and divisor m ---------- */
function plan(b,m){
  if(gcd(b,m)===1){let x=1;for(let k=1;k<=m;k++){x=x*b%m;if(x===m-1&&m>2)return {kind:"alt",k};if(x===1)return {kind:"add",k};}}
  let r=m;for(let p=2;p<=r;p++)if(r%p===0){if(b%p)return {kind:"none"};while(r%p===0)r/=p;}
  let k=1,pw=b;while(pw%m)pw*=b,k++;                   // every prime of m divides b, so some power of b is a multiple of m
  return {kind:"end",k};
}
function zf(n,b){const B=BigInt(b),d=[];while(n>0n){let r=n%B;if(r===0n)r=B;d.push(Number(r));n=(n-r)/B;}return d;}   // lowest digit first
const spell=d=>d.slice().reverse().map(x=>SYM[x]).join("");

/* ---------- try it ---------- */
let base=3,mod=13;
function run(){
  let n;try{n=BigInt(String($("#num").value).replace(/[^0-9]/g,"")||"1");}catch(e){n=1n;}
  if(n<1n)n=1n;if(n>10n**60n)n=10n**60n;$("#num").value=n.toString();
  const P=plan(base,mod),M=BigInt(mod),box=$("#fold");box.textContent="";
  const say={add:"Base "+base+" to the power "+P.k+" leaves 1 on dividing by "+mod+", so add blocks of "+P.k+" digit"+(P.k>1?"s":"")+".",
    alt:"Base "+base+" to the power "+P.k+" leaves "+(mod-1)+", which is −1, on dividing by "+mod+", so add blocks of "+P.k+" digit"+(P.k>1?"s":"")+" with alternating signs.",
    end:"Every prime in "+mod+" also divides "+base+", so the last "+(P.k>1?P.k+" digits are":"digit is")+" enough.",
    none:mod+" shares some primes with "+base+" but not all, so there's no single digit trick. Split "+mod+" into its parts and test each."};
  $("#plan").textContent=say[P.kind];
  const d0=zf(n,base),row=(k,parts,tail)=>{const r=h("div","fstep",null,box);h("span","k",k,r);parts.forEach((p,i)=>{if(i)h("span","plus",p.neg?"−":"+",r);h("span","blk"+(p.neg?" neg":""),p.t,r);});if(tail)h("span",null,tail,r);};
  row("number",[{t:group(n.toString())}]," in zero-free base "+base+" is "+spell(d0));
  if(P.kind==="none"){h("p",null,"The remainder is "+(n%M)+", found by dividing.",box);return;}
  if(P.kind==="end"){const last=d0.slice(0,P.k);let v=0n;last.slice().reverse().forEach(x=>{v=v*BigInt(base)+BigInt(x);});
    row("last digits",[{t:spell(last)}]," worth "+v+", which leaves "+(v%M)+" on dividing by "+mod);h("p",null,"Remainder "+(v%M)+". Check by dividing: "+(n%M)+".",box);return;}
  let cur=n,round=1;const B=BigInt(base),lim=M*B**BigInt(P.k);
  while(cur>=lim&&round<12){
    const d=zf(cur,base),parts=[];let t=0n;
    for(let i=0,j=0;i<d.length;i+=P.k,j++){const blk=d.slice(i,i+P.k);let v=0n;blk.slice().reverse().forEach(x=>{v=v*B+BigInt(x);});
      const neg=P.kind==="alt"&&j%2===1;t+=neg?-v:v;parts.unshift({t:spell(blk),neg:neg});}
    row("round "+round,parts," = "+group(t.toString()));
    cur=t<0n?((t%M)+M)%M:t;round++;}
  const r=((cur%M)+M)%M;
  h("p",null,"Remainder "+r+". Check by dividing: "+(n%M)+(r===n%M?". They match.":". They don't match."),box);
}
for(let b=2;b<=16;b++){const o=h("option",null,String(b),$("#base"));o.value=String(b);}
for(let m=2;m<=64;m++){const o=h("option",null,String(m),$("#mod"));o.value=String(m);}
function set(b,m,n){base=b;mod=m;$("#base").value=String(b);$("#mod").value=String(m);if(n!=null)$("#num").value=String(n);
  document.querySelectorAll("#grid td").forEach(td=>td.classList.toggle("cur",Number(td.dataset.b)===b&&Number(td.dataset.m)===m));run();}
$("#base").addEventListener("change",e=>set(Number(e.target.value),mod));
$("#mod").addEventListener("change",e=>set(base,Number(e.target.value)));
$("#num").addEventListener("change",run);
[[3,13,2000003,"base 3, mod 13"],[10,9,987654321,"casting out nines"],[10,11,918082,"the test for 11"],[10,13,1234567891,"base 10, mod 13"],[13,12,65537,"base 13, mod 12"],[13,13,2197001,"base 13, mod 13"],[3,4,1000001,"base 3, mod 4"]].forEach(e=>{
  const b=h("button",null,e[3],$("#chips"));b.type="button";b.addEventListener("click",()=>set(e[0],e[1],e[2]));});

/* ---------- the grid ---------- */
(function(){
  const t=$("#grid"),hr=h("tr",null,null,h("thead",null,null,t));h("th",null,"base \\ divisor",hr);for(let m=2;m<=16;m++)h("th",null,String(m),hr);
  const tb=h("tbody",null,null,t);
  for(let b=2;b<=16;b++){const tr=h("tr",null,null,tb);h("th",null,String(b),tr);
    for(let m=2;m<=16;m++){const P=plan(b,m),td=h("td",P.kind,P.kind==="add"?"+"+P.k:P.kind==="alt"?"±"+P.k:P.kind==="end"?"end "+P.k:"·",tr);
      td.dataset.b=String(b);td.dataset.m=String(m);td.tabIndex=0;
      td.title="Base "+b+", divisor "+m;
      const go=()=>{set(b,m);$("#h-try").scrollIntoView({behavior:"smooth",block:"start"});};
      td.addEventListener("click",go);td.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go();}});}}
})();
set(3,13);
})();
