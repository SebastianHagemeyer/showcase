(function(){
"use strict";
const C=window.CL3,$=s=>document.querySelector(s),fmt=n=>n.toLocaleString("en-US");
const pct=(x,d)=>(100*x).toFixed(d==null?1:d)+"%";
function row(cells,cls){const tr=document.createElement("tr");if(cls)tr.className=cls;cells.forEach((c,i)=>{const e=document.createElement(i===0?"th":"td");e.textContent=c;tr.appendChild(e);});return tr;}
const bij3=n=>{const r=[];while(n>0){const d=n%3||3;r.push(d);n=(n-d)/3;}return r.reverse().join("");};
const b13=n=>{const D="123456789ABCD";let r="";while(n>0){const d=n%13||13;r=D[d-1]+r;n=(n-d)/13;}return r;};
const val3=s=>{let v=0;for(const c of s)v=v*3+ +c;return v;};
const toPoly=s=>[...s].map(c=>c==="3"?0:+c);
const strip=p=>{let i=0;while(i<p.length-1&&p[i]===0)i++;return p.slice(i);};
const polyStr=p=>p.map(d=>d===0?"3":String(d)).join("");
const pmul=(a,b)=>{const o=new Array(a.length+b.length-1).fill(0);for(let i=0;i<a.length;i++){if(!a[i])continue;for(let j=0;j<b.length;j++)o[i+j]=(o[i+j]+a[i]*b[j])%3;}return o;};
const code=p=>{let v=0;for(const d of p)v=v*3+d;return v;};
const fromCode=c=>{const o=[];while(c>0){o.push(c%3);c=Math.floor(c/3);}return o.reverse();};
const isPrime=n=>{if(n<2||!Number.isSafeInteger(n))return false;if(n%2===0)return n===2;for(let d=3;d*d<=n;d+=2)if(n%d===0)return false;return true;};
const valid=s=>/^[123]+$/.test(s);

/* ---------- counting ---------- */
{
  const ns=[1,2,3,4,5,6,7,12,13,25,39,40];
  const box=$("#countRows");
  for(let i=0;i<ns.length;i+=3)box.appendChild(row([0,1,2].flatMap(j=>ns[i+j]?[fmt(ns[i+j]),bij3(ns[i+j])]:["",""])));
}

/* ---------- multiplier ---------- */
function runMul(){
  const a=$("#mulA").value.trim(),b=$("#mulB").value.trim(),out=$("#mulOut");
  if(!valid(a)||!valid(b)){out.textContent="Use only the digits 1, 2 and 3.";return;}
  const c=polyStr(strip(pmul(toPoly(a),toPoly(b)))),va=val3(a),vb=val3(b);
  out.textContent="Carryless: "+a+" ⊗ "+b+" = "+c+" ("+fmt(val3(c))+").  Ordinary: "+a+" × "+b+" = "+bij3(va*vb)+" ("+fmt(va)+" × "+fmt(vb)+" = "+fmt(va*vb)+").";
}
$("#mulForm").addEventListener("submit",e=>{e.preventDefault();runMul();});
runMul();

/* ---------- static tables from the tool ---------- */
{
  const box=$("#lenRows");
  for(const L of Object.keys(C.by_len))box.appendChild(row([L,fmt(C.by_len[L]),fmt(C.by_len[L]/2)]));
  $("#stats").innerHTML=[
    [fmt(C.carryless_primes),"carryless primes up to 100,000"],
    [fmt(C.both),"of them are also ordinary primes ("+pct(C.both/C.carryless_primes)+")"],
    [pct(C.both/C.normal_primes),"of the "+fmt(C.normal_primes)+" ordinary primes are carryless primes"],
    [fmt(C.padded),"numbers start with 3 (a leading zero), so they are copies and skipped"],
  ].map(([v,l])=>'<div class="stat"><div class="v">'+v+'</div><div class="l">'+l+'</div></div>').join("");
  $("#overlapSay").textContent="If the two kinds of prime had nothing to do with each other, about "+fmt(Math.round(C.expected_overlap))+" numbers would be both. The real count is "+fmt(C.both)+", about "+(C.both/C.expected_overlap).toFixed(1)+" times that. The boost comes from one thing: apart from 13 and 23 (6 and 9), a carryless prime never ends in 3, so it is never a multiple of 3, which gives it a head start at being an ordinary prime.";
  const R=C.only_rules,rb=$("#ruleRows");
  rb.appendChild(row(["How many (to 100,000)",fmt(R.count),fmt(R.baseline_count)]));
  rb.appendChild(row(["Multiple of 3",pct(R.mult3[0])+" (only 6, written 13)",pct(R.mult3[1])]));
  rb.appendChild(row(["Multiple of 4",pct(R.mult4[0]),pct(R.mult4[1])]));
  rb.appendChild(row(["Even",pct(R.even[0]),pct(R.even[1])]));
  rb.appendChild(row(["Share of 1s in binary",pct(R.ones_share[0]),pct(R.ones_share[1])]));
  $("#bitsSay").textContent="Written in binary they are even about as often ("+pct(R.even[0])+" against "+pct(R.even[1])+") and carry about as many 1s ("+pct(R.ones_share[0])+" against "+pct(R.ones_share[1])+"). The only 3-bit pattern that stands out is 000, which is rarer because multiples of 4 and 8 are.";
  const ob=$("#onesRows");
  for(const o of C.ones)ob.appendChild(row([String(o.k),fmt(o.value),o.carryless_prime?"yes":"no",o.rule?"prime":"splits",o.normal_prime?"yes":"no"],o.carryless_prime?"":"muted"));
  if(C.big_ones){const ks=C.big_ones.map(o=>o.k);$("#bigOnes").textContent="Strings of ones that are ordinary primes, up to 1,200 ones: "+ks.join(", ")+". Only 7 ones (1,093) is a carryless prime as well. 1,093 is also one of the only two known Wieferich primes, almost certainly by coincidence.";}
  const G=C.gaps,gb=$("#gapRows");
  gb.appendChild(row(["Difference from the number 3 back goes up, down, up, down",pct(G.both[0]),pct(G.random_min[0])+" to "+pct(G.random_max[0])]));
  gb.appendChild(row(["One gap predicts the gap 3 later (correlation)",G.both[1].toFixed(3),G.random_min[1].toFixed(3)+" to "+G.random_max[1].toFixed(3)]));
  const b3=C.by_len,b13s=C.base13,b12=C.base12,bb=$("#baseRows");
  bb.appendChild(row(["Is the base prime?","yes","yes","no (4 × 3)"]));
  bb.appendChild(row(["Acts as zero","3","D","C"]));
  bb.appendChild(row(["Numbers that act like 1","1 and 2","1 to C (12 of them)",b12.units+" up to 3 digits, some with 2 or 3 digits"]));
  bb.appendChild(row(["Two non-zero numbers multiply to zero","never","never",fmt(b12.zero_divisors)+" of "+fmt(b12.strings)+" numbers have a partner"]));
  bb.appendChild(row(["Unique factoring","yes","yes","no"]));
  bb.appendChild(row(["Two-digit numbers","all "+b3[2]+" prime","all "+b13s.by_len[2]+" prime","can split (11 = 37 ⊗ 47)"]));
  bb.appendChild(row(["Ordinary primes that survive (to 100,000)",pct(C.both/C.normal_primes),pct(b13s.share_of_normal),"no clean primes to compare"]));
  bb.appendChild(row(["Overlap against chance",(C.both/C.expected_overlap).toFixed(2)+"×",b13s.vs_chance.toFixed(2)+"×","—"]));
  $("#b13Say").textContent="D acts as zero and every digit from 1 to C acts like 1, so each prime has 12 twins. Every two-digit number is prime, including ordinary composites like 11 (14) and 12 (15). The counts by length are "+b13s.by_len[2]+", "+fmt(b13s.by_len[3])+" and "+fmt(b13s.by_len[4])+". It keeps more of the ordinary primes than base 3 ("+pct(b13s.share_of_normal,0)+") but is less tied to them ("+b13s.vs_chance.toFixed(2)+"× chance), because avoiding multiples of 13 is a much smaller head start than avoiding multiples of 3.";
}

/* ---------- the exact formula ---------- */
const X=window.CL3X;
{
  const cs=Object.entries(X.counts);
  $("#countLine").textContent="Carryless primes with 2 to 11 digits: "+cs.map(([,c])=>fmt(c)).join(", ")+".";
  const box=$("#prodRows");
  for(const p of X.products){
    let num;
    if(p.number&&p.number.length<=40)num=p.number+(p.value?" ("+fmt(p.value)+")":"");
    else if(p.number)num=p.number.slice(0,24)+"… ("+p.length+" digits, "+p.ones+" ones)";
    else num="1313…131 ("+p.length+" digits, "+p.ones+" ones)";
    const t=X.test[p.digits];
    box.appendChild(row([String(p.digits),fmt(p.primes),num,(p.matches_product?"product matches":"product differs")+"; test right on "+t[0]+" of "+t[1]]));
  }
  $("#nthSay").textContent="Checked on every n from 1 to "+fmt(X.nth_checked)+" (every carryless prime up to 11 digits) against a plain sieve of products: "+X.nth_errors+" errors. The formula keeps working past that; the box stops at 11 digits only so it answers instantly.";
  const g4=X.generator.find(x=>x.digits===4);
  $("#genChips").innerHTML=g4.made.map((s,i)=>'<span class="pchip real">'+s+"<i>"+g4.words[i]+" → k = "+g4.exponents[i]+"</i></span>").join("")+'<span class="readout">&nbsp;four digits, from m = '+g4.start+"</span>";
  const gb=$("#genRows");
  for(const g of X.generator)gb.appendChild(row([String(g.digits),g.start,g.digits===2?"(11, 12, 13)":fmt(g.count),fmt(g.distinct),g.matches?"yes":"no"]));
  $("#genSay").textContent="The formula's primes, sorted by size inside each length, were compared with a plain sieve for every carryless prime up to 11 digits: "+X.gen_errors+" differences in "+fmt(X.gen_checked)+". The formula lists each length in Lyndon-word order rather than by size; sorting the primes of one length (still no testing) puts them in size order, which is how the box below gets the nth by size.";
}
/* the generator, run in the browser */
const GF={};
function field(d){
  if(GF[d])return GF[d];
  const g=X.generator.find(x=>x.digits===d+1),m=[...g.start].reverse().map(c=>c==="3"?0:+c);   // low-first, monic
  const N=Math.pow(3,d)-1,exp=new Int32Array(N),log=new Int32Array(N+1).fill(-1),P3=[];for(let i=0;i<=d;i++)P3.push(Math.pow(3,i));
  let c=new Array(d).fill(0);c[0]=1;
  const enc=v=>v.reduce((s,x,i)=>s+x*P3[i],0);
  for(let k=0;k<N;k++){const e=enc(c);exp[k]=e;log[e]=k;const t=c[d-1];for(let i=d-1;i>0;i--)c[i]=c[i-1];c[0]=0;if(t)for(let i=0;i<d;i++)c[i]=((c[i]-t*m[i])%3+3)%3;}
  const words=[];let w=[-1];
  while(w.length){w[w.length-1]++;const L=w.length;if(L===d)words.push(w.slice());while(w.length<d)w.push(w[w.length-L]);while(w.length&&w[w.length-1]===2)w.pop();}
  return GF[d]={d,N,exp,log,P3,words};
}
function fadd(F,a,b){let r=0;for(let i=0;i<F.d;i++){r+=(((Math.floor(a/F.P3[i])%3)+(Math.floor(b/F.P3[i])%3))%3)*F.P3[i];}return r;}
function fneg(F,a){let r=0;for(let i=0;i<F.d;i++){r+=((3-Math.floor(a/F.P3[i])%3)%3)*F.P3[i];}return r;}
function fmul(F,a,b){return a===0||b===0?0:F.exp[(F.log[a]+F.log[b])%F.N];}
function genPrime(n){
  let L=2,cum=0;while(cum+X.counts[L]<n){cum+=X.counts[L];L++;}
  const r=n-cum,half=X.counts[L]/2,mirror=r>half,j=mirror?r-half:r,d=L-1;
  let coeffs,word="",k=0;
  if(d===1){coeffs=[[1,1],[2,1],[0,1]][j-1];}
  else{
    const F=field(d),w=F.words[j-1];word=w.join("");k=w.reduce((s,x)=>s*3+x,0);
    let poly=[1],e=k%F.N;
    for(let i=0;i<d;i++){const beta=fneg(F,F.exp[e]),nw=new Array(poly.length+1).fill(0);
      for(let t=0;t<poly.length;t++){nw[t+1]=fadd(F,nw[t+1],poly[t]);nw[t]=fadd(F,nw[t],fmul(F,poly[t],beta));}
      poly=nw;e=(e*3)%F.N;}
    coeffs=poly;
  }
  if(mirror)coeffs=coeffs.map(x=>(2*x)%3);
  const s=coeffs.slice().reverse().map(x=>x===0?"3":String(x)).join("");
  return {s,v:val3(s),L,r,word,k,mirror};
}
let all11=[];
function runNth(){
  const out=$("#nthOut"),n=Math.floor(+$("#nthN").value);
  if(!all11.length){out.textContent="Building the table…";return;}
  if(!(n>=1&&n<=all11.length)){out.textContent="Pick n from 1 to "+fmt(all11.length)+".";return;}
  let L=2,cum=0;while(cum+X.counts[L]<n){cum+=X.counts[L];L++;}
  const r=n-cum,v=all11[n-1],i=X.counts[L]/2,s=(Math.pow(3,L)-1)/2,blk=Math.pow(3,L-1);
  const est=Math.round(r<=i?s+(r-0.5)/i*blk:s+blk+(r-i-0.5)/i*blk);
  const ord=k=>k%10===1&&k%100!==11?"st":k%10===2&&k%100!==12?"nd":k%10===3&&k%100!==13?"rd":"th";
  out.textContent="By size: the "+fmt(n)+ord(n)+" carryless prime is "+bij3(v)+" ("+fmt(v)+"). It has "+L+" digits and is the "+fmt(r)+ord(r)+" of the "+fmt(X.counts[L])+" with that many. The quick estimate says "+fmt(est)+" ("+(est===v?"exact":Math.abs(est-v)+" away")+").";
  const g=genPrime(n),inSet=all11.includes(g.v);
  $("#genOut").textContent="By the formula: n = "+fmt(n)+" is place "+fmt(g.r)+" of the "+L+"-digit primes"+(g.word?", Lyndon word "+g.word+(g.mirror?" (second half)":"")+", k = "+fmt(g.k):"")+(g.mirror?", 1s and 2s swapped":"")+": "+g.s+" ("+fmt(g.v)+"). "+(inSet?"The sieve agrees it is a carryless prime.":"The sieve disagrees!");
}
$("#nthForm").addEventListener("submit",e=>{e.preventDefault();runNth();});

/* ---------- carryless table, built in the browser ---------- */
const LIMIT=100000,MAXDEG=10,N=Math.pow(3,MAXDEG+1),GMAX=10000;
let fa=null,fb=null;const list=[];let shown=300;
function build(){
  fa=new Uint32Array(N);fb=new Uint32Array(N);
  const byDeg=[];for(let d=0;d<=MAXDEG;d++)byDeg.push([]);
  for(let c=3;c<N;c++){const p=fromCode(c);byDeg[p.length-1].push(p);}
  for(let d1=1;d1<MAXDEG;d1++)for(let d2=d1;d1+d2<=MAXDEG;d2++)
    for(const a of byDeg[d1]){const ca=code(a);for(const b of byDeg[d2]){const c=code(pmul(a,b));if(!fa[c]){fa[c]=ca;fb[c]=code(b);}}}
  for(let n=1;n<=LIMIT;n++){const s=bij3(n);if(s[0]==="3"||s.length<2)continue;if(!fa[code(toPoly(s))])list.push({n,s,real:isPrime(n)});}
  const TOP=(Math.pow(3,11)-1)/2+2*Math.pow(3,10)-1;
  for(let n=4;n<=TOP;n++){const s=bij3(n);if(s[0]==="3"||s.length<2)continue;if(!fa[code(toPoly(s))])all11.push(n);}
  renderList();runCheck();initGrids();runNth();
}
function renderList(){
  const f=$("#listFilter").value,items=list.filter(x=>f==="all"||(f==="real"?x.real:!x.real));
  $("#list").innerHTML=items.slice(0,shown).map(x=>'<span class="pchip'+(x.real?" real":"")+'">'+x.s+"<i>"+fmt(x.n)+"</i></span>").join("");
  $("#listInfo").textContent="Showing "+fmt(Math.min(shown,items.length))+" of "+fmt(items.length)+" (base 3 spelling, decimal value small)";
  $("#listMore").hidden=shown>=items.length;
}
$("#listFilter").addEventListener("change",()=>{shown=300;renderList();});
$("#listMore").addEventListener("click",()=>{shown+=600;renderList();});
function runCheck(){
  const s=$("#chkQ").value.trim(),out=$("#chkOut");
  if(!fa){out.textContent="Building the table…";return;}
  if(!valid(s)){out.textContent="Use only the digits 1, 2 and 3.";return;}
  const v=val3(s),ord=isPrime(v)?"an ordinary prime":"not an ordinary prime";
  if(s.length===1){out.textContent=s+" = "+v+": "+(s==="3"?"3 is the zero here.":"a one-digit number acts like 1 or −1, so it isn't prime.");return;}
  if(s[0]==="3"){out.textContent=s+" starts with 3, a leading zero, so it is a copy of "+polyStr(strip(toPoly(s)))+".";return;}
  if(s.length>MAXDEG+1){out.textContent="Up to 11 digits can be checked here.";return;}
  const c=code(toPoly(s));
  if(!fa[c])out.textContent=s+" ("+fmt(v)+") is a carryless prime, and "+ord+".";
  else{const x=polyStr(fromCode(fa[c])),y=polyStr(fromCode(fb[c]));out.textContent=s+" ("+fmt(v)+") = "+x+" ⊗ "+y+" ("+fmt(val3(x))+" ⊗ "+fmt(val3(y))+"), so not a carryless prime. It is "+ord+".";}
}
$("#chkForm").addEventListener("submit",e=>{e.preventDefault();runCheck();});

/* ---------- grids ---------- */
const SETS=[["normal","Ordinary primes","--neutral"],["cl","Carryless base 3 primes","--good"],["both","Prime both ways","--gate"],["only","Carryless only","--best"],["flip","Flip results","--evil"]];
const G={};
function initGrids(){
  for(const [k] of SETS)G[k]=new Uint8Array(GMAX+1);
  for(let n=2;n<=GMAX;n++)if(isPrime(n))G.normal[n]=1;
  const both=[];
  for(const x of list){if(x.real)both.push(x.n);if(x.n>GMAX)continue;G.cl[x.n]=1;if(x.real)G.both[x.n]=1;else G.only[x.n]=1;}
  both.forEach((x,i)=>{const n=i+1,bl=x.toString(2).length,start=n===1?0:n===2?1:(n%2===1?1:0),L=Math.min(Math.max(1,n-1),bl);
    let m=0;for(let j=0;j<L;j++)m=m*2+((start+j)%2);const v=x^m;if(v>=1&&v<=GMAX)G.flip[v]=1;});
  const opts=SETS.map(([k,l])=>'<option value="'+k+'">'+l+"</option>").join("");
  $("#gA").innerHTML=opts;$("#gB").innerHTML=opts;$("#gA").value="normal";$("#gB").value="cl";
  ["#gA","#gB","#gW","#gN"].forEach(id=>$(id).addEventListener("change",drawAll));
  window.addEventListener("resize",drawAll);
  try{matchMedia("(prefers-color-scheme: light)").addEventListener("change",drawAll);}catch(e){}
  for(const id of ["#cvA","#cvB"]){
    const cv=$(id),show=ev=>{const r=cv.getBoundingClientRect(),cell=+cv.dataset.cell,W=+$("#gW").value;
      const col=Math.floor((ev.clientX-r.left)/cell),rw=Math.floor((ev.clientY-r.top)/cell),n=rw*W+col+1;
      if(col<0||col>=W||n<1||n>+$("#gN").value)return;
      const tags=SETS.filter(([k])=>G[k][n]).map(([,l])=>l);
      $("#gHover").textContent=fmt(n)+" · base 3: "+bij3(n)+" · base 13: "+b13(n)+" · "+(tags.length?tags.join(", "):"in none of the sets");};
    cv.addEventListener("pointermove",show);cv.addEventListener("click",show);
  }
  drawAll();
}
function drawGrid(cvId,selId,capId){
  const key=$(selId).value,W=+$("#gW").value,Nn=+$("#gN").value,cv=$(cvId),box=cv.parentElement,css=getComputedStyle(document.documentElement);
  const on=css.getPropertyValue(SETS.find(s=>s[0]===key)[2]).trim(),off=css.getPropertyValue("--line").trim();
  const cell=Math.max(3,Math.min(22,Math.floor((box.clientWidth-2)/W))),rows=Math.ceil(Nn/W),dpr=window.devicePixelRatio||1;
  cv.width=W*cell*dpr;cv.height=rows*cell*dpr;cv.style.width=W*cell+"px";cv.style.height=rows*cell+"px";cv.dataset.cell=cell;
  const ctx=cv.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);const gap=cell>=6?1:0;let lit=0;
  for(let n=1;n<=Nn;n++){const i=n-1,on1=G[key][n];if(on1)lit++;ctx.fillStyle=on1?on:off;ctx.fillRect((i%W)*cell,Math.floor(i/W)*cell,cell-gap,cell-gap);}
  $(capId).textContent=fmt(lit)+" lit of "+fmt(Nn)+" ("+(100*lit/Nn).toFixed(1)+"%)";
}
function drawAll(){if(!G.normal)return;drawGrid("#cvA","#gA","#capA");drawGrid("#cvB","#gB","#capB");}

setTimeout(build,30);
})();
