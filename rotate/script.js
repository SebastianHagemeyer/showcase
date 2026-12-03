// Moving the 1: places worth 2, 4, 8 ... and the top 1 worth 1. n becomes 2n + 1 - 2^L.
(function(){
"use strict";
const D=window.ROT,$=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function isPrime(x){if(x<2)return false;if(x%2===0)return x===2;for(let d=3;d*d<=x;d+=2)if(x%d===0)return false;return true;}
const SMALL=[];for(let q=3;q<=D.limit;q+=2)if(isPrime(q))SMALL.push(q);
function powmod(b,e,m){let r=1;b%=m;while(e>0){if(e&1)r=r*b%m;b=b*b%m;e=Math.floor(e/2);}return r;}
// the forecast: lifted by every small prime the length dodges, lowered a little by every other one
function forecast(L){let f=1;const dodge=[];SMALL.forEach(q=>{if(powmod(2,L,q)===1){f*=1/(1-1/q);dodge.push(q);}else f*=q*(q-2)/((q-1)*(q-1));});return {f:f,dodge:dodge};}

/* ---------- try one ---------- */
function tiles(host,bits,vals,topAt){
  host.textContent="";
  bits.forEach((b,i)=>{const t=h("div","tile"+(i===topAt?" top":"")+(b==="0"?" off":""),null,host);h("span","sg","",t);h("div","dg",b,t);h("span","pv",fmt(vals[i]),t);});
}
function run(){
  const n=Math.floor(Number(String($("num").value).replace(/[^\d]/g,"")));
  if(!n||n<2||n>1e12){$("before").textContent="";$("after").textContent="";$("stats").textContent="";$("out").textContent="Type a whole number from 2 up to a trillion.";return;}
  const bits=n.toString(2).split(""),L=bits.length,top=Math.pow(2,L),v=2*n+1-top;
  // before: ordinary values, top bit first. after: the same bits, top bit moved to the right-hand end
  tiles($("before"),bits,bits.map((_,i)=>Math.pow(2,L-1-i)),0);
  const moved=bits.slice(1).concat(bits[0]);
  tiles($("after"),moved,moved.map((_,i)=>i===L-1?1:Math.pow(2,L-1-i)),L-1);
  const pn=isPrime(n),pv=isPrime(v),fc=forecast(L);
  $("out").textContent=fmt(n)+" is "+bits.join("")+", "+L+" bits long. Moving the 1 gives "+moved.join("")+", which is "+fmt(v)+
    " (2 x "+fmt(n)+" + 1 - "+fmt(top)+"). "+fmt(n)+(pn?" is prime":" is not prime")+" and "+fmt(v)+(pv?" is prime.":" is not prime.");
  const st=$("stats");st.textContent="";
  const add=(big,small)=>{const d=h("div","stat",null,st);h("b",null,big,d);h("span",null,small,d);};
  add(String(L),"bits long");
  add(fc.dodge.length?fc.dodge.filter(q=>q<100).join(", ")||"none under 100":"none","small primes a moved prime of this length can never divide by");
  add(fc.f.toFixed(2)+" x","forecast: how much more often than chance a moved prime is prime");
}
[37,61,67,97,127,137,4099].forEach(v=>{const b=h("button",null,String(v),$("quick"));b.type="button";b.addEventListener("click",()=>{$("num").value=v;run();});});
$("num").addEventListener("input",run);run();

/* ---------- every prime, by length ---------- */
(function(){
  const tb=$("tbl");
  tb.innerHTML="<thead><tr><th>Bits</th><th>Primes</th><th>Still prime</th><th>Share</th><th>Any odd number</th><th>Times chance</th><th>Forecast</th><th>Dodges</th></tr></thead>";
  const body=h("tbody",null,null,tb);
  D.rows.forEach(r=>{
    const tr=h("tr",r.boost>1?"rich":null,null,body);
    h("th",null,String(r.L),tr);h("td","mono",fmt(r.primes),tr);h("td","mono",fmt(r.both),tr);
    h("td","mono",r.share.toFixed(1)+"%",tr);h("td","mono",r.base.toFixed(1)+"%",tr);
    h("td","mono",r.boost.toFixed(2),tr);h("td","mono",r.pred.toFixed(2),tr);
    h("td","mono",r.dodge.length?r.dodge.join(", "):"nothing",tr);
  });
  const by=L=>D.rows.find(r=>r.L===L),a=by(12),b=by(13),top=by(24);
  $("swing").textContent="Of the "+fmt(a.primes)+" primes that are 12 bits long, "+a.share.toFixed(0)+"% are still prime after the move. Of the "+fmt(b.primes)+
    " that are 13 bits long, "+b.share.toFixed(0)+"% are. One more bit and the odds drop to less than a third.";
  const big=D.rows.filter(r=>r.primes>=5000),worst=big.reduce((m,r)=>Math.max(m,Math.abs(r.boost-r.pred)),0);
  $("held").textContent="At 24 bits the forecast says "+top.pred.toFixed(2)+" times chance and the count gives "+top.boost.toFixed(2)+", from "+fmt(top.primes)+
    " primes. On every length with at least 5,000 primes the two agree to within "+worst.toFixed(2)+".";
})();

/* ---------- longer lengths ---------- */
(function(){
  const tb=$("far");
  tb.innerHTML="<thead><tr><th>Bits</th><th>Forecast, times chance</th><th>Dodges (primes under 100)</th></tr></thead>";
  const body=h("tbody",null,null,tb);
  D.far.forEach(r=>{const tr=h("tr",r.pred>1?"rich":null,null,body);h("th",null,String(r.L),tr);h("td","mono",r.pred.toFixed(2),tr);h("td","mono",r.dodge.length?r.dodge.join(", "):"nothing",tr);});
  $("best").textContent="Up to 1,000 bits the richest lengths are "+D.best.map(b=>b.L+" ("+b.pred.toFixed(2)+")").join(", ")+
    ". They're the lengths with the most divisors, because each divisor brings its own primes to dodge. The poorest any length gets is "+D.worst.toFixed(2)+".";
})();
})();
