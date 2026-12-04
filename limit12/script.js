// Is 12 the Limit? The next ring of a times table, forecast from the table inside it. Counted in the browser.
(function(){
"use strict";
const $=id=>document.getElementById(id),NS="http://www.w3.org/2000/svg";
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function sv(tag,attrs,txt,p){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const of63=p=>(63*p).toFixed(1)+" of 63 ("+(100*p).toFixed(1)+"%)";
const isPrime=n=>{if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true;};
const list=a=>a.length>1?a.slice(0,-1).join(", ")+" and "+a[a.length-1]:String(a[0]);
const X="\u00D7";
// everything inside the table of size n (rows and columns 1 to n)
const insideCache={};
function inside(n){if(insideCache[n])return insideCache[n];const s=new Set();for(let a=1;a<=n;a++)for(let b=a;b<=n;b++)s.add(a*b);return insideCache[n]=s;}
function newOf(n){const inn=inside(n-1),out=[];for(let k=1;k<=n;k++)if(!inn.has(n*k))out.push(n*k);return out;}
function whereInside(v,n){for(let a=2;a<n;a++)if(v%a===0&&v/a<n&&v/a>=a)return [a,v/a];for(let a=1;a<n;a++)if(v%a===0&&v/a<n)return [a,v/a];return null;}
let N=13,K=5;

/* ---------- the ring ---------- */
function drawRing(){
  const host=$("ring"),inn=inside(N-1),show=N<=16;host.textContent="";host.className="ring"+(show?"":" tiny");
  host.style.gridTemplateColumns="repeat("+N+",minmax(0,1fr))";
  for(let a=1;a<=N;a++)for(let b=1;b<=N;b++){const v=a*b;
    if(a<N&&b<N){h("span",null,show?String(v):"",host);continue;}
    const k=Math.min(a,b),bt=h("button",(inn.has(v)?"old":"new")+(k===K?" cur":""),show?String(v):"",host);bt.type="button";
    bt.setAttribute("aria-label",a+" times "+b+" is "+v+(inn.has(v)?", already inside":", new"));bt.onclick=()=>{K=k;drawAll();};}
  const v=N*K,nw=!inn.has(v),nn=newOf(N).length;let t;
  if(N===1)t="1 "+X+" 1 = 1. The first ring is one square.";
  else if(K===N)t=N+" "+X+" "+N+" = "+fmt(v)+". Forecast: the corner inside is "+fmt((N-1)*(N-1))+", plus the two edges "+(N-1)+" and "+N+".";
  else t=N+" "+X+" "+K+" = "+fmt(v)+". Forecast: the square beside it in the "+(N-1)+" ring is "+fmt((N-1)*K)+", plus the edge number "+K+"."+(N>2?" Or twice "+fmt((N-1)*K)+" minus "+fmt((N-2)*K)+", the square in the "+(N-2)+" ring.":"");
  if(N>1){const w=whereInside(v,N);t+=nw?" "+fmt(v)+" is new: it's nowhere in the "+(N-1)+" "+X+" "+(N-1)+" table.":" "+fmt(v)+" is already inside, at "+w[0]+" "+X+" "+w[1]+".";
    t+=" Ring "+N+" brings "+nn+" new number"+(nn===1?"":"s")+" out of "+N+(isPrime(N)?", every one, because "+N+" is prime.":".");}
  $("ringout").textContent=t;
  [...$("sizes").children].forEach(c=>c.setAttribute("aria-pressed",String(+c.dataset.v===N)));
}
[2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,20,24,30].forEach(n=>{const b=h("button",null,String(n),$("sizes"));b.type="button";b.dataset.v=n;b.onclick=()=>{N=n;K=Math.min(K,N);drawAll();};});

/* ---------- forecast by adding ---------- */
function drawAdd(){
  const host=$("addrows"),inn=inside(N-1);host.textContent="";
  $("addlede").textContent="The "+N+" ring, square by square, from the "+(N-1)+" ring inside it.";
  for(let k=1;k<=N;k++){const a=(N-1)*k,v=N*k,tr=h("tr",k===K?"hot":null,null,host),carry=(a&k)!==0;
    [N+" "+X+" "+k,fmt(a),"+ "+k,fmt(v),v.toString(2),carry?"yes":"no",inn.has(v)?"inside already":"new"].forEach(t=>h("td",null,t,tr));}
}

/* ---------- what each ring brings ---------- */
function drawNew(){
  const s=$("newchart"),M=60,L=50,R=20,T=24,B=232,step=(1000-L-R)/M,y=v=>B-v/63*(B-T);s.textContent="";
  for(let v=0;v<=60;v+=20){sv("line",{"class":v?"grid":"axis",x1:L,x2:1000-R,y1:y(v),y2:y(v)},null,s);sv("text",{x:L-8,y:y(v)+4,"text-anchor":"end"},String(v),s);}
  for(let n=1;n<=M;n++){const sh=63*newOf(n).length/n,cx=L+step*(n-.5),bw=step*0.7;
    sv("rect",{"class":isPrime(n)?"b":n===N?"c":"a",x:(cx-bw/2).toFixed(1),y:y(sh).toFixed(1),width:bw.toFixed(1),height:(B-y(sh)).toFixed(1),rx:2},null,s);
    if(n===1||n%5===0||n===13)sv("text",{x:cx.toFixed(1),y:B+18,"text-anchor":"middle"},String(n),s);}
  sv("text",{x:(1000+L-R)/2,y:278,"text-anchor":"middle"},"ring number. Up: share of the ring that is new, out of 63. Orange: the ring's number is prime",s);
  const host=$("newrows");host.textContent="";
  for(let n=Math.max(2,N-4);n<=N+4;n++){const nw=newOf(n),tr=h("tr",n===N?"hot":null,null,host);
    [String(n)+(isPrime(n)?" (prime)":""),nw.length+" of "+n,of63(nw.length/n)].forEach(t=>h("td",null,t,tr));h("td","l",nw.length>14?nw.slice(0,14).join(", ")+" ...":nw.join(", "),tr);}
}
(function(){
  let all=0,pr=0,ok=true;for(let n=2;n<=400;n++){const full=newOf(n).length===n;if(full)all++;if(isPrime(n))pr++;if(full!==isPrime(n))ok=false;}
  $("primeline").textContent="If 13 "+X+" k were inside the 12 "+X+" 12 table, two numbers below 13 would multiply to it, and one of them would have to hold the 13. Neither can. For a ring that isn't prime, the number itself is already inside: 12 is 3 "+X+" 4. "+
    (ok?"Checked for every ring up to 400: "+all+" rings are all new, and they are exactly the "+pr+" primes.":"Checked up to 400, with exceptions.");
  let best=2,bs=1;for(let n=2;n<=13;n++){const sh=newOf(n).length/n;if(sh<=bs){bs=sh;best=n;}}
  let far=2,fs=1;for(let n=2;n<=60;n++){const sh=newOf(n).length/n;if(sh<fs){fs=sh;far=n;}}
  $("leastline").textContent="Up to the 13 ring, the one that brings the least is ring "+best+": "+newOf(best).length+" new numbers out of "+best+", "+of63(bs)+". It has so many ways to be made that half its ring is there already. Further out, ring "+far+
    " brings less still: "+newOf(far).length+" of "+far+", "+of63(fs)+".";
})();

/* ---------- where the forecast stops ---------- */
const ones=x=>x.toString(2).split("1").length-1;
const r369=x=>{let s=0,k=0;while(x>0){if(x%2)s+=3*(k+1);x=Math.floor(x/2);k++;}return s;};
function tilt(n){let b=n.toString(2);if(b.length%2)b="0"+b;const k=b.length/2;let t=0;for(let i=0;i<k;i++)t+=((b[k+i]==="1"?1:0)-(b[k-1-i]==="1"?1:0))*Math.pow(3,i+1);return t;}
function arms(n){let x=0,y=0,m=1;while(n>0){const d=n%4;if(d===1)x+=m;else if(d===2)y+=m;else if(d===3){x-=m;y-=m;}m*=-2;n=Math.floor(n/4);}return x*x-x*y+y*y;}
let CK=5;
function drawCarry(){
  const a=12*CK,v=13*CK,w=v.toString(2).length+1,pad=s=>s.padStart(w," ");
  let carry="",c=0;for(let i=0;i<w;i++){const s=((a>>i)&1)+((CK>>i)&1)+c;c=s>1?1:0;carry=(c?"1":" ")+carry;}
  const host=$("addup");host.textContent="";
  const line=(lab,txt,cls)=>{h("u",null,lab,host);const sp=h(cls||"span",null,txt,host);host.append("\n");return sp;};
  line("carries".padEnd(13),carry.slice(1)+" ","i");line(("12 "+X+" "+CK+" = "+a).padEnd(13),pad(a.toString(2)));line(("+ "+CK).padEnd(13),pad(CK.toString(2)));line(("= "+v).padEnd(13),pad(v.toString(2)));
  const oa=ones(a),ok=ones(CK),ov=ones(v),clean=(a&CK)===0;
  $("carryout").textContent="12 "+X+" "+CK+" = "+a+" has "+oa+" one"+(oa===1?"":"s")+", "+CK+" has "+ok+", and "+v+" has "+ov+". "+(clean?"Nothing carries, so the counts add up: "+oa+" + "+ok+" = "+ov+".":"A carry gets in the way: "+oa+" + "+ok+" isn't "+ov+".");
  [...$("ks").children].forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.v===CK)));
}
[1,2,3,4,5,6,7,8,9,10,11,12,13,17,33,64,100].forEach(k=>{const b=h("button",null,String(k),$("ks"));b.type="button";b.dataset.v=k;b.onclick=()=>{CK=k;drawCarry();};});
(function(){
  let nc=0,same=true;const R=[["Count of 1s",ones],["369 plain",r369],["Seesaw tilt",tilt],["Three arms distance",arms]],cnt=R.map(()=>0);
  for(let k=1;k<=1000;k++){const clean=((12*k)&k)===0;if(clean)nc++;R.forEach((r,i)=>{const ok=r[1](13*k)===r[1](12*k)+r[1](k);if(ok)cnt[i]++;if(i===0&&ok!==clean)same=false;});}
  R.forEach((r,i)=>{const tr=h("tr",null,null,$("carryrows"));h("td","l",r[0],tr);h("td",null,fmt(cnt[i])+" of 1,000",tr);});
  $("carryline").textContent="For k from 1 to 1,000, adding k to 12 "+X+" k needs no carry "+nc+" times. "+(same?"The count of 1s adds up in exactly those "+nc+" cases and in no others.":"The count of 1s adds up "+cnt[0]+" times.")+
    " A carry swaps two 1s for one, so the total drops.";
})();

function drawAll(){drawRing();drawAdd();drawNew();}
drawAll();drawCarry();
})();
