(function(){
"use strict";
const B=window.BIJ13,$=s=>document.querySelector(s),fmt=n=>n.toLocaleString("en-US");
const SYM="123456789ABCD";
function row(cells,cls){const tr=document.createElement("tr");if(cls)tr.className=cls;cells.forEach((c,i)=>{const e=document.createElement(i===0?"th":"td");e.textContent=c;tr.appendChild(e);});return tr;}
function bij(n,k){const d=[];while(n>0){const r=n%k||k;d.unshift(r);n=(n-r)/k;}return d;}
const spell=(n,k)=>bij(n,k||13).map(x=>SYM[x-1]).join("");
function unspell(s){s=s.trim().toUpperCase();if(!/^[1-9A-D]+$/.test(s))return null;let v=0;for(const c of s)v=v*13+SYM.indexOf(c)+1;return v;}
function droot(n){while(n>13)n=bij(n,13).reduce((a,b)=>a+b,0);return n;}

/* ---------- counting ---------- */
{
  const ns=[1,9,10,11,12,13,14,15,26,27,169,182,183,2379];
  const box=$("#countRows");
  for(let i=0;i<ns.length;i+=3)box.appendChild(row([0,1,2].flatMap(j=>ns[i+j]?[fmt(ns[i+j]),spell(ns[i+j])]:["",""])));
}

/* ---------- primes ---------- */
const MAXN=100000,LIM=1300000,comp=new Uint8Array(LIM+1),primes=[];
for(let i=2;i<=LIM&&primes.length<MAXN;i++){if(!comp[i]){primes.push(i);for(let j=i*i;j<=LIM;j+=i)comp[j]=1;}}
const isPrime=n=>{if(n<2||!Number.isSafeInteger(n))return false;if(n<=LIM)return !comp[n];if(n%2===0)return false;for(let d=3;d*d<=n;d+=2)if(n%d===0)return false;return true;};
const rank=n=>{let lo=0,hi=primes.length-1;while(lo<=hi){const m=(lo+hi)>>1;if(primes[m]===n)return m+1;if(primes[m]<n)lo=m+1;else hi=m-1;}return 0;};
const factor=n=>{const f=[];let d=2;while(d*d<=n){while(n%d===0){f.push(d);n/=d;}d+=d===2?1:2;}if(n>1)f.push(n);return f;};
$("#primeLede").textContent="Primes never run out. Up to DDD (2,379), the biggest three-digit number, there are "+fmt(B.upto_DDD)+": "+B.by_len[1]+" with one digit, "+B.by_len[2]+" with two and "+B.by_len[3]+" with three. Below are the first primes, in decimal and in no-zero base 13. Flip the mode to read from base 13 back to decimal.";
let mode="dec",count=10000,page=0,hit=0;const PAGE=480;
function render(){
  const pages=Math.ceil(count/PAGE);if(page>=pages)page=pages-1;if(page<0)page=0;
  const a=page*PAGE,b=Math.min(count,a+PAGE);let html="";
  for(let i=a;i<b;i++){const p=primes[i],s=spell(p);const main=mode==="dec"?fmt(p):s,alt=mode==="dec"?s:fmt(p);
    html+='<div class="pcell'+(p===hit?" hit":"")+'"><span class="n">#'+fmt(i+1)+'</span><span class="main">'+main+'</span><span class="alt">'+alt+'</span></div>';}
  $("#pgrid").innerHTML=html;
  $("#pageHead").textContent="Primes "+fmt(a+1)+" to "+fmt(b)+": "+fmt(primes[a])+" to "+fmt(primes[b-1])+" ("+spell(primes[a])+" to "+spell(primes[b-1])+"). "+(mode==="dec"?"Decimal first, base 13 after.":"Base 13 first, decimal after.");
  $("#pInfo").textContent="Page "+(page+1)+" of "+pages;
  $("#pFirst").disabled=$("#pPrev").disabled=page===0;$("#pNext").disabled=$("#pLast").disabled=page>=pages-1;
  $("#qLabel").textContent=mode==="dec"?"Decimal number":"Base 13 number (1-9, A-D)";
}
function setMode(m){mode=m;$("#mDec").setAttribute("aria-pressed",m==="dec");$("#mB13").setAttribute("aria-pressed",m==="b13");
  const n=mode==="dec"?unspell($("#q").value):Number($("#q").value.replace(/,/g,""));
  if(n&&Number.isSafeInteger(n))$("#q").value=mode==="dec"?String(n):spell(n);render();}
$("#mDec").addEventListener("click",()=>setMode("dec"));$("#mB13").addEventListener("click",()=>setMode("b13"));
$("#count").addEventListener("change",e=>{count=+e.target.value;page=0;render();});
$("#pFirst").addEventListener("click",()=>{page=0;render();});$("#pPrev").addEventListener("click",()=>{page--;render();});
$("#pNext").addEventListener("click",()=>{page++;render();});$("#pLast").addEventListener("click",()=>{page=Math.ceil(count/PAGE)-1;render();});
function lookup(){
  const raw=$("#q").value.trim(),out=$("#qOut");let n;
  if(mode==="dec"){const t=raw.replace(/,/g,"");n=/^\d+$/.test(t)?Number(t):null;if(!n){out.textContent="Type a whole number of 1 or more.";return;}}
  else{n=unspell(raw);if(n===null){out.textContent="No-zero base 13 uses only 1 to 9 and A to D.";return;}}
  if(!Number.isSafeInteger(n)){out.textContent="That number is too big to check here.";return;}
  const s=spell(n),head=(mode==="dec"?fmt(n)+" is "+s+" in base 13":s+" is "+fmt(n)+" in decimal")+", digital root "+SYM[droot(n)-1];
  if(n===1){out.textContent=head+". 1 is not prime.";return;}
  if(isPrime(n)){const r=rank(n);out.textContent=head+". Prime"+(r?", the "+fmt(r)+(r%10===1&&r%100!==11?"st":r%10===2&&r%100!==12?"nd":r%10===3&&r%100!==13?"rd":"th")+" prime.":", past the 100,000th prime.");
    if(r&&r<=count){hit=n;page=Math.floor((r-1)/PAGE);render();}}
  else{const f=factor(n);out.textContent=head+". Not prime: "+(mode==="dec"?f.map(fmt).join(" × "):f.map(x=>spell(x)).join(" × "))+".";}
}
$("#lookup").addEventListener("submit",e=>{e.preventDefault();lookup();});

/* ---------- roots ---------- */
{
  const ex=[181,2381,2379,25];
  $("#chains").innerHTML=ex.map(n=>{const steps=[spell(n)];let v=n;while(v>13){v=bij(v,13).reduce((a,b)=>a+b,0);steps.push(spell(v));}
    return "<div>"+fmt(n)+" = "+steps.slice(0,-1).join(" &rarr; ")+" &rarr; <b>"+steps[steps.length-1]+"</b></div>";}).join("");
  $("#rootOne").textContent="Checked on every number to 200,000: "+(B.only_1_has_root_1?"the number 1 is the only one whose root is 1. Every number with remainder 1 by 12 ends at D instead.":"the check failed.")+" The same happens in ten without a zero, where A takes 1's place.";
  const box=$("#rootRows"),tot=Object.values(B.roots_to_2m).reduce((a,b)=>a+b,0);
  for(const r of ["5","7","B","D"])box.appendChild(row([r,fmt(B.roots_first10000[r]),fmt(B.roots_to_2m[r]),(100*B.roots_to_2m[r]/tot).toFixed(2)+"%"]));
  box.appendChild(row(["2, 3","1 each (the primes 2 and 3)","",""]));
}

/* ---------- mirror ---------- */
{
  const box=$("#mirrorRows");
  for(const k of ["1>D","5>5","7>7","B>B"]){const [a,b]=k.split(">");box.appendChild(row([a,b,fmt(B.mirror_pairs_first10000[k]||0)]));}
}

/* ---------- split ---------- */
{
  const box=$("#splitRows");
  for(const r of B.split_rows){
    if(r.p<5)continue;
    let txt="stays prime";
    if(r.split){const [a,b]=r.split,bb=b===1?"":String(b),n=a*a-3*b*b;txt=(n<0?"−":"")+"("+a+" + "+bb+"√3)("+a+" − "+bb+"√3)";}
    box.appendChild(row([fmt(r.p)+" ("+r.b13+")",r.root,r.b12.slice(-1),txt],r.split?"":"muted"));
  }
  $("#splitSay").textContent="Every prime from 5 to 3,000 follows it"+(B.split_rule_ok_to_3000?"":" (the check failed)")+", and it holds for ever: 3 is a square on a prime's clock exactly when the prime is 1 or 11 more than a multiple of 12. 2 and 3 are special: 2 = −(1 + √3)(1 − √3) and 3 = √3 × √3.";
}
render();
})();
