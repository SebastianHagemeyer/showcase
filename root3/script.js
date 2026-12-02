(function(){
"use strict";
const R=window.ROOT3,$=s=>document.querySelector(s),fmt=n=>n.toLocaleString("en-US");
function row(cells,cls){const tr=document.createElement("tr");if(cls)tr.className=cls;cells.forEach((c,i)=>{const e=document.createElement(i===0?"th":"td");e.textContent=c;tr.appendChild(e);});return tr;}
const isPrime=n=>{if(n<2||!Number.isSafeInteger(n))return false;if(n%2===0)return n===2;for(let d=3;d*d<=n;d+=2)if(n%d===0)return false;return true;};
function show(a,b,sg){const bb=b===1?"":String(b),f="("+a+" + "+bb+"√3)("+a+" − "+bb+"√3)";return (sg<0?"−":"")+f;}

/* ---------- the reader ---------- */
function read(){
  const s=$("#rIn").value.trim(),out=$("#rOut");
  if(!/^[123]+$/.test(s)){out.textContent="Use only the digits 1, 2 and 3.";return;}
  if(s.length>30){out.textContent="Up to 30 digits.";return;}
  let a=0,b=0;const ds=[...s].reverse();
  ds.forEach((c,i)=>{const d=+c,p=Math.pow(3,Math.floor(i/2));if(i%2===0)a+=d*p;else b+=d*p;});
  const N=a*a-3*b*b,M=Math.abs(N);
  let verdict;
  if(M===1)verdict="size ±1, so it acts like 1: multiplying by it never changes whether a number splits.";
  else if(isPrime(M))verdict="its size is the prime "+fmt(M)+", so it can't be split: it is one half of "+fmt(M)+(M===2||M===3?" (which is a square here)":"")+".";
  else{const q=Math.round(Math.sqrt(M));verdict=(q*q===M&&isPrime(q)&&(q%12===5||q%12===7))?"its size is "+fmt(q)+"², and "+fmt(q)+" stays prime here, so this is "+fmt(q)+" times something that acts like 1.":"its size "+fmt(N)+" is not a prime, so it splits further.";}
  out.textContent=s+" = "+fmt(a)+" + "+(b===1?"":fmt(b))+"√3. Size "+fmt(a)+"² − 3 × "+fmt(b)+"² = "+fmt(N)+"; "+verdict;
}
$("#rForm").addEventListener("submit",e=>{e.preventDefault();read();});
$("#rChips").innerHTML=["111","12","1213","2121","3333"].map(s=>'<button type="button" class="chip">'+s+"</button>").join("");
$("#rChips").addEventListener("click",e=>{const t=e.target.closest("button");if(!t)return;$("#rIn").value=t.textContent;read();});
read();

/* ---------- which primes split ---------- */
{ const box=$("#splitRows");
  for(const r of R.table){
    let w;
    if(r.p===2)w="a square: −(1 + √3)(1 − √3)";else if(r.p===3)w="a square: √3 × √3";
    else if(r.rep)w="splits: "+show(r.rep[0],r.rep[1],r.rep[2]);else w="stays prime";
    box.appendChild(row([String(r.p),String(r.mod12),r.root13,w],r.rep||r.p<4?"":"muted"));
  }
  const c=R.counts_to_1m;
  $("#lawSay").textContent="Searching for a and b directly on every prime from 5 to 50,000: "+R.law_mismatches_5_to_50000+" exceptions. Up to a million, "+fmt(c[1]+c[11])+" primes split and "+fmt(c[5]+c[7])+" stay prime, close to half and half. By remainder: 1 → "+fmt(c[1])+", 5 → "+fmt(c[5])+", 7 → "+fmt(c[7])+", 11 → "+fmt(c[11])+". Remainder 1 runs slightly behind, the lag known as Chebyshev's bias.";
}

/* ---------- carryless side ---------- */
{ const box=$("#carryRows");
  for(const r of R.carry_rows){
    let cl,w;
    if(r.kind==="square"){cl="a square: "+r.factors[0]+" ⊗ "+r.factors[1];w=r.p===2?"2 is a square":"3 is a square";}
    else if(r.kind==="splits"){cl="splits: "+r.factors[0]+" ⊗ "+r.factors[1];w=r.p+" splits";}
    else{cl="stays prime";w=r.p+" stays prime";}
    box.appendChild(row([String(r.p),r.number,cl,w],r.kind==="stays"?"muted":""));
  }
  const r13=R.carry_rows.find(r=>r.p===13),r11=R.carry_rows.find(r=>r.p===11);
  $("#abSay").textContent="If p = a² − 3b², then a ÷ b, worked out wrapping at p, squares to 3. For 13 = 4² − 3 × 1², √3 is "+r13.a_over_b+" when wrapping at 13 (4 × 4 = 16, which wraps to 3), and x² − 3 = (x − 4)(x + 4): in no-zero base 13 that is "+r13.number+" = "+r13.factors[1]+" ⊗ "+r13.factors[0]+". For 11 = 3 × 2² − 1², √3 is 1 ÷ 2 = "+r11.a_over_b+" (6 × 6 = 36, which wraps to 3), giving "+r11.number+" = "+r11.factors[1]+" ⊗ "+r11.factors[0]+". Checked for every prime that splits up to 3,000"+(R.a_over_b_ok?".":" (the check failed).");
  $("#carrySay").textContent="Every prime up to 2,000: x² − 3 factors in carryless base p exactly when p splits in the root 3 world, and is a square exactly for 2 and 3. "+R.carry_mismatches_to_2000+" exceptions.";
}

/* ---------- 67s and 97s ---------- */
{ const F=R.families,f67=F["67s"],f97=F["97s"];
  const r97=f97.rows.filter(r=>r.k>=2),r67=f67.rows.filter(r=>r.k>=2);
  $("#f97").textContent="From k = 2 on, 3 × 2^k + 1 is always 1 more than a multiple of 12, so every 97s prime splits. All "+r97.length+" known ones from k = 2 do. In no-zero base 13 they all have root D.";
  $("#f67").textContent="2^k + 3 is 7 more than a multiple of 12 when k is even and 11 more when k is odd. So even k stays prime and odd k splits: "+(f67.odd_k_iff_split?"true for every known 67s prime.":"the check failed.")+" Of the "+r67.length+" known from k = 2, "+r67.filter(r=>r.kind==="splits").length+" split and "+r67.filter(r=>r.kind==="stays").length+" stay. 67 itself (k = 6) stays prime.";
  $("#fWhy").textContent="When k is 1 more than a multiple of 4, 2^k + 3 is always a multiple of 5, so half the odd exponents are dead before anything else is checked. Sieving the exponents up to 200,000 by every prime below 3,000 leaves "+(100*f67.sieve_odd_share).toFixed(1)+"% of the survivors odd. The known primes have "+(100*r67.filter(r=>r.kind==="splits").length/r67.length).toFixed(1)+"% odd.";
  $("#fSq").textContent="13 = 4² − 3, 97 = 10² − 3 and 193 = 14² − 3. No other 97s number can do it: p + 3 = 4 × (3 × 2^(k−2) + 1), and 3 × 2^j + 1 is a square only for j = "+R.squares_3_2k_plus_1.join(", ")+", because (m − 1)(m + 1) = 3 × 2^j leaves no room for anything else.";
  const box=$("#famRows");
  const add=(name,rows)=>rows.slice(0,8).forEach(r=>box.appendChild(row([name,String(r.k),r.p?fmt(r.p):"(big)",r.kind==="splits"?(r.rep?"splits: "+show(r.rep[0],r.rep[1],r.rep[2]):"splits"):"stays prime"],r.kind==="stays"?"muted":"")));
  add("67s",r67);add("97s",r97);
}
})();
