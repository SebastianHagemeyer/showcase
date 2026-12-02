(function(){
"use strict";
const D=window.CL10,$=s=>document.querySelector(s),fmt=n=>n.toLocaleString("en-US");
const pct=(x,d)=>(100*x).toFixed(d==null?1:d)+"%";
function row(cells,cls){const tr=document.createElement("tr");if(cls)tr.className=cls;cells.forEach((c,i)=>{const e=document.createElement(i===0?"th":"td");e.textContent=c;tr.appendChild(e);});return tr;}
const T=D.cl2,X=D.cl10;

{ const b=$("#len2");
  for(const L of Object.keys(T.by_len))b.appendChild(row([L,fmt(T.by_len[L].count),fmt(T.by_len[L].formula)]));
  $("#prod2").textContent="Multiply every carryless base 2 prime of one length together. When the length is one more than a prime d, the product is a string of 2^d − 1 ones: "+T.products.map(p=>p.primes+" prime"+(p.primes>1?"s":"")+" with "+p.digits+" digits "+(p.primes>1?"give ":"gives ")+p.ones+" ones").join(", ")+(T.products.every(p=>p.all_ones)?" (checked).":".");
  const g=T.generator;
  $("#gen2").textContent="The generator from the base 3 page works here too, with binary Lyndon words: it makes every carryless base 2 prime of each length exactly once, with no testing. Checked on every length from "+g[0].digits+" to "+g[g.length-1].digits+" digits"+(g.every(x=>x.matches)?".":" (a length failed).");
  $("#chips2").innerHTML=T.first.map(([s,n,r])=>'<span class="pchip'+(r?" real":"")+'">'+s+"<i>"+fmt(n)+"</i></span>").join("")+'<span class="readout">&nbsp;outlined green: also an ordinary prime</span>';
  $("#stat2").textContent="Up to 100,000: "+fmt(T.primes)+" carryless base 2 primes, "+fmt(T.both)+" of them ordinary primes ("+pct(T.both/D.normal)+" of all ordinary primes).";
}

{ const b=$("#len10");
  for(const L of Object.keys(X.by_len)){const r=X.by_len[L];b.appendChild(row([L,fmt(r["base 5"]),fmt(r["base 2"]),fmt(r["base 5"]+r["base 2"]),fmt(r.formula)]));}
  $("#tenRule").textContent="A prime needs one shadow to act like 1 and the other to be prime. Every other number splits into its base 2 part times its base 5 part, or has a zero shadow and no prime factoring at all. A brute-force factor search finds exactly these "+X.two_digit_count+" primes among the two-digit numbers"+(X.brute_two_digits?".":" (the check failed).");
  $("#stat10").textContent="Up to 100,000 there are "+fmt(X.primes)+" carryless ten primes ("+fmt(X.by_kind["base 5"]||0)+" base 5 kind, "+fmt(X.by_kind["base 2"]||0)+" base 2 kind), and "+fmt(X.both)+" of them are ordinary primes: "+pct(X.both/D.normal)+" of all ordinary primes. Carryless ten and ordinary ten agree on very little past the last digit.";
  $("#chips10").innerHTML=X.first.map(([s,n,k])=>'<span class="pchip'+(k==="base 2"?" real":"")+'">'+s+"<i>"+k+"</i></span>").join("")+'<span class="readout">&nbsp;outlined green: base 2 kind</span>';
}
})();
