// 27,720 and the echoes: the key grid, echoes of 1/k, the family tables, a family's places in bases 6 to 26, and the echo test.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const K=window.KEY;
const fmt=n=>(typeof n==="bigint"?n:Number(n)).toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const gcd=(a,b)=>{while(b){[a,b]=[b,a%b];}return a;};
const isPrime=n=>{if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true;};
const factors=n=>{const f=[];for(let d=2;d*d<=n;d++)while(n%d===0){f.push(d);n/=d;}if(n>1)f.push(n);return f;};
const facStr=n=>{const f=factors(n);return f.length?f.join(" \u00d7 "):String(n);};
const oddPart=n=>{while(n%2===0)n/=2;return n;};
function echo(n){n=oddPart(n);if(n===1)return 1;let t=2%n,k=1;while(t!==1){t=t*2%n;k++;}return k;}
function chipRow(box,items,cur,on){box.textContent="";items.forEach(([lab,val])=>{const b=h("button",null,lab,box);b.type="button";b.setAttribute("aria-pressed",String(val===cur));
  b.addEventListener("click",()=>{[...box.children].forEach(c=>c.setAttribute("aria-pressed","false"));b.setAttribute("aria-pressed","true");on(val);});});}
function headRow(T,cols){const tr=h("tr",null,null,h("thead",null,null,T));cols.forEach(c=>{h("th",null,c,tr).scope="col";});return h("tbody",null,null,T);}

/* ---- the key grid ---- */
const KS={key:27720,top:144,sel:null};
const KEYS=[["2,310",2310],["27,720",27720],["360,360",360360]];
function keyGrid(){
  const G=$("kgrid");G.textContent="";const ps=factors(KS.key);
  let pr=0,fp=0,firstFp=null;
  for(let n=1;n<=KS.top;n++){
    const b=h("button",null,String(n),G);b.type="button";
    const share=gcd(n,KS.key)>1,p=isPrime(n);let c="dim";
    if(n>1&&!share){if(p){c="pr";pr++;}else{c="fp";fp++;if(firstFp===null)firstFp=n;}}
    else if(p&&ps.includes(n))c="in";
    b.className=c+(n===KS.sel?" sel":"");b.addEventListener("click",()=>{KS.sel=n;keyGrid();});
  }
  const kp=[...new Set(ps)];
  let s="Key "+fmt(KS.key)+" = "+facStr(KS.key)+". From 2 to "+fmt(KS.top)+": "+pr+" numbers share no factor with it and are prime, "+fp+(fp===1?" shares":" share")+" no factor and "+(fp===1?"is not":"are not")+(firstFp?" prime (the first is "+firstFp+" = "+facStr(firstFp)+")":" prime")+", and the primes "+kp.join(", ")+" sit inside the key.";
  if(KS.sel){const n=KS.sel,g=gcd(n,KS.key);s+=" "+n+(n>1?" = "+facStr(n):"")+": "+(n===1?"1 is not prime.":g>1?"shares "+fmt(g)+" with the key.":isPrime(n)?"shares nothing with the key, and is prime.":"shares nothing with the key, but is not prime.");}
  $("ksay").textContent=s;
}
chipRow($("keys"),KEYS,KS.key,v=>{KS.key=v;keyGrid();});
chipRow($("tops"),[["144",144],["168",168],["240",240],["300",300]],KS.top,v=>{KS.top=v;keyGrid();});
keyGrid();

/* ---- 1/k in binary ---- */
function binExpand(n){const seen=new Map(),out=[];let r=1;while(r&&!seen.has(r)){seen.set(r,out.length);r*=2;out.push(r>=n?1:0);r%=n;}
  if(!r)return {pre:out,rep:[]};const s=seen.get(r);return {pre:out.slice(0,s),rep:out.slice(s)};}
(function(){
  const tb=headRow($("echotab"),["Number","1/n in binary","Echo","Divides 60?"]);
  for(let n=2;n<=17;n++){const e=binExpand(n),r=h("tr",n===17?"":null,null,tb);h("th",null,String(n),r).scope="row";
    const td=h("td","bits",null,r);td.append("0."+e.pre.join(""));if(e.rep.length){h("b",null,e.rep.join(""),td);td.append("\u2026");}
    const E=echo(n);h("td",null,String(E),r);h("td",60%E===0?"hit":null,60%E===0?"\u2713":"no",r);}
})();
(function(){
  const tb=headRow($("ladtab"),["Block length (bits)","Holds every 1/k up to","First left out","Its echo"]);
  const L=K.ladder;for(let i=0;i<L.length;i++){const [n,e]=L[i];if(i>0&&L[i-1][1]===e)continue;
    let j=i;while(j+1<L.length&&L[j+1][1]===e)j++;if(j+1>=L.length)break;
    const r=h("tr",[12,60,360,27720].includes(e)?"hot":null,null,tb);h("th",null,fmt(e),r).scope="row";h("td",null,String(L[j][0]),r);
    const nx=L[j+1][0];h("td",null,String(nx),r);h("td",null,String(echo(nx)),r);}
})();

/* ---- the families with 27,720 underneath ---- */
(function(){
  const tb=headRow($("fractab"),["Underneath","Block (bits)","Families","No echo anywhere","Level after the last digit","Level after 2 to 5 places","Echo for ever"]);
  K.fractions.forEach(f=>{const r=h("tr",f.none?"hot":null,null,tb);const th=h("th",null,fmt(f.d)+" ",r);th.scope="row";h("small",null,f.d>1&&factors(f.d).length>1?"("+facStr(f.d)+")":"",th).style.color="var(--muted)";
    [f.L,f.count].forEach(v=>h("td",null,fmt(v),r));h("td",f.none?"none":null,fmt(f.none),r);h("td",null,fmt(f.last),r);h("td",null,fmt(f.other),r);h("td",null,fmt(f.echo),r);});
  const t=K.fraction_totals,r=h("tr",null,null,tb);h("th",null,"All",r).scope="row";h("td",null,"",r);
  h("td",null,fmt(t.none+t.last+t.echo+t.other),r);h("td","none",fmt(t.none),r);h("td",null,fmt(t.last),r);h("td",null,fmt(t.other),r);h("td",null,fmt(t.echo),r);
})();
const SAY={none:"no echo",last:"level after the last digit",echo:"echoes"};
const say=v=>SAY[v]||("level after "+v.slice(5)+" places");
(function(){
  const tb=headRow($("famtab"),["Number","Its bits","Base 6","Base 10","Base 14","Base 22","Base 26"]);
  K.famous.forEach(f=>{const r=h("tr",f.n===27720?"hot":null,null,tb);h("th",null,fmt(f.n),r).scope="row";h("td","bits",f.bits,r);
    [6,10,14,22,26].forEach(b=>{const v=f.by_base[b];h("td",v==="none"?"none":v==="echo"?"echo":"last",say(v),r);});});
})();
(function(){
  const tb=headRow($("multitab"),["No echo in bases","Block (bits)","Smallest number","Checked"]);
  K.multi.forEach(m=>{const r=h("tr",m.bases.length>=4?"hot":null,null,tb);h("th",null,m.bases.join(", "),r).scope="row";h("td",null,String(m.L),r);
    h("td","bits",fmt(BigInt(m.n)),r);const quiet=Object.keys(m.check).filter(b=>m.check[b]==="none");h("td",m.ok?"hit":null,(m.ok?"\u2713 ":"\u2717 ")+"quiet in "+quiet.join(", "),r);});
})();

/* ---- a family, place by place ---- */
const FS={base:10};const PL={6:6,10:6,14:4,22:3,26:3};
function tally(N,B,J){
  const bits=N.toString(2);let L=bits.length;for(let p=1;p<=bits.length;p++)if(bits.length%p===0&&bits===bits.slice(0,p).repeat(bits.length/p)){L=p;break;}
  const b=Array.from(bits.slice(0,L),Number),M=Math.pow(B,J);let x=0,n=0;for(let i=0;i<60*L;i++){x=(2*x+b[n%L])%M;n++;}
  const x0=x,p0=n%L,cnt=[];for(let j=0;j<J;j++)cnt.push(new Float64Array(B));let len=0;
  do{let v=x;for(let j=0;j<J;j++){const d=v%B;cnt[j][d]++;v=(v-d)/B;}x=(2*x+b[n%L])%M;n++;len++;if(len>4e6)return null;}while(!(x===x0&&n%L===p0));
  return {L,len,block:bits.slice(0,L),gaps:cnt.map(c=>(Math.max(...c)-Math.min(...c))/len*100),cnt};
}
function family(){
  const N=parseInt($("fnum").value.replace(/[^0-9]/g,""),10),box=$("fbars");box.textContent="";
  if(!(N>0)||N>2**40){$("fsay").textContent="Type a whole number from 1 up.";return;}
  const B=FS.base,J=PL[B],T=tally(N,B,J);if(!T){$("fsay").textContent="That family's loop is too long to run here.";return;}
  const mx=Math.max(1e-9,...T.gaps);let deep=0;T.gaps.forEach((g,i)=>{if(g>1e-9)deep=i+1;});
  T.gaps.forEach((g,i)=>{const d=h("div",null,null,box),bar=h("div","bar"+(g<1e-9?" level":""),null,d);const fill=h("i",null,null,bar);fill.style.height=(g/mx*100)+"%";
    h("span",null,["last","2nd","3rd","4th","5th","6th"][i],d);h("span",null,g<1e-9?"level":(+g.toFixed(2))+" pts",d);});
  for(let k=J;k<6;k++)h("div",null,null,box);
  const what=deep===0?"level in all "+J+" places shown: no echo":deep===J?"lopsided in every place shown, so it echoes":"lopsided for "+deep+(deep===1?" place":" places")+", then level";
  const never=[];T.cnt[0].forEach((c,d)=>{if(!c)never.push(String(d));});
  $("fsay").textContent=fmt(N)+" in binary is "+N.toString(2)+"; the block that repeats is "+T.block+" ("+T.L+" bits). In base "+B+" its family is "+what+". Its last "+J+" digits come round every "+fmt(T.len)+" rows."+(never.length?" The last digit is never "+(B>10?"the digit ":"")+never.join(", ")+".":"");
}
chipRow($("fbases"),[["6",6],["10",10],["14",14],["22",22],["26",26]],10,v=>{FS.base=v;family();});
$("fnum").addEventListener("input",family);family();

/* ---- the echo test ---- */
const ES={top:144,sel:null};
function echoGrid(){
  const G=$("egrid");G.textContent="";
  for(let n=1;n<=ES.top;n++){const b=h("button",null,String(n),G);b.type="button";
    let c="dim";if(n>2&&n%2){const pass=(n-1)%echo(n)===0;if(pass)c=isPrime(n)?"pr":"fp";}
    b.className=c+(n===ES.sel?" sel":"");b.addEventListener("click",()=>{ES.sel=n;echoGrid();});}
  let s="Odd numbers from 3 to "+fmt(ES.top)+".";
  if(ES.sel){const n=ES.sel;if(n<3||n%2===0)s+=" "+n+(n===2?" is the even prime: the test is for odd numbers.":" is even, so 1/"+n+" starts with a few bits before it repeats, and the test does not apply.");
    else{const e=echo(n),pass=(n-1)%e===0;s+=" 1/"+n+" repeats every "+e+" bits, so the echo of "+n+" is "+e+". "+(n-1)+(pass?" divides by "+e+", so it passes":" does not divide by "+e+", so it fails")+(isPrime(n)?", and "+n+" is prime.":", and "+n+" = "+facStr(n)+".");}}
  $("esay").textContent=s;
}
chipRow($("etops"),[["to 144",144],["to 360",360],["to 600",600]],144,v=>{ES.top=v;echoGrid();});
echoGrid();
$("emiss").textContent=String(K.echo_test.misses);
})();
