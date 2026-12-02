(function(){
"use strict";
const B=window.B69,$=s=>document.querySelector(s),fmt=n=>n.toLocaleString("en-US");
const pct=(x,d)=>(100*x).toFixed(d==null?1:d)+"%";
const SYM="123456789ABCD";
function row(cells,cls){const tr=document.createElement("tr");if(cls)tr.className=cls;cells.forEach((c,i)=>{const e=document.createElement(i===0?"th":"td");e.textContent=c;tr.appendChild(e);});return tr;}
function bij(n,k){const d=[];while(n>0){const r=n%k||k;d.unshift(r);n=(n-r)/k;}return d;}
const spell=(n,k)=>bij(n,k).map(x=>SYM[x-1]).join("");
const list=o=>Object.entries(o).map(([k,v])=>k+": "+fmt(v)).join(", ");

{ const ns=[6,7,9,10,12,13,36,37,81,82,100,1000],box=$("#countRows");
  for(let i=0;i<ns.length;i+=2)box.appendChild(row([0,1].flatMap(j=>ns[i+j]?[fmt(ns[i+j]),spell(ns[i+j],6),spell(ns[i+j],9)]:["","",""]))); }

{ const box=$("#firstRows");
  box.appendChild(row(["Base 6",B.ordinary[6].first25.join(" ")]));
  box.appendChild(row(["Base 9",B.ordinary[9].first25.join(" ")]));
  const o6=B.ordinary[6],o9=B.ordinary[9];
  $("#six1").textContent="A number's last digit in base 6 is its remainder by 6, so every prime above 3 ends in 1 or 5: "+fmt(o6.last["1"])+" and "+fmt(o6.last["5"])+" of the first 10,000. It is the same information base 13 hides in its digit sum.";
  $("#nine1").textContent="In no-zero base 9 a number's last digit is its remainder by 9 with 9 for a remainder of 0, which is exactly the digital root you get by adding up its ordinary decimal digits again and again. Checked on every number to 200,000: "+(B.mirror9_all_to_200000?"always equal.":"the check failed.")+" So primes above 3 end in 1, 2, 4, 5, 7 or 8, about a sixth each, and never in 3, 6 or 9.";
  const ob=$("#ordRows");
  ob.appendChild(row(["Base 6",list(o6.last),list(o6.root)]));
  ob.appendChild(row(["Base 9",list(o9.last),list(o9.root)]));
  const m=B.mirror6;
  $("#mirrorSay").textContent="Mirror: a prime's last digit in base 6 matches its digital root in base 7 (1 with 7, 5 with 5) for every prime in the first 10,000 above 3 ("+fmt(m["1>7"])+" and "+fmt(m["5>5"])+"). Base 9's last digit is mirrored the same way by ordinary decimal's digit sum.";
}

{ const C=B.cl6,box=$("#sixLen");
  for(const L of Object.keys(C.by_length)){const r=C.by_length[L];box.appendChild(row([L,fmt(r["base 3"]),fmt(r["base 2"]),fmt(r["base 3"]+r["base 2"]),fmt(r.formula)]));}
  $("#sixRule").textContent="A prime needs one shadow to be 1 (or 2, which acts like 1 when wrapping at 3) and the other to be a prime. Any other number splits into its base 2 part times its base 3 part. A brute-force search for factors among all numbers up to 4 digits finds exactly these primes up to 3 digits"+(C.shadow_rule_brute_force_to_3_digits?".":" (the check failed).");
  $("#sixStats").textContent="Up to 100,000 there are only "+fmt(C.primes)+" carryless base 6 primes ("+fmt(C.by_kind["base 3"])+" base 3 kind, "+fmt(C.by_kind["base 2"])+" base 2 kind). "+fmt(C.both)+" of them are ordinary primes, "+pct(C.both/C.primes)+", about "+C.vs_chance.toFixed(1)+" times chance. The base 3 kind always ends in an odd digit, so it is odd, and the base 2 kind never ends in 3 or 6, so it is not a multiple of 3. But that is only "+pct(C.both/B.normal_primes)+" of the ordinary primes.";
  $("#sixChips").innerHTML=C.first.map(([s,n,k])=>'<span class="pchip'+(k==="base 2"?" real":"")+'">'+s+"<i>"+fmt(n)+"</i></span>").join("")+'<span class="readout">&nbsp;outlined green: base 2 kind</span>';
}

{ const W=B.wrap9,C=B.cl9;
  $("#w9zero").textContent="In base 9 the digit 9 is the zero, and 3 × 3, 3 × 6 and 6 × 6 all wrap to it. Two numbers that aren't zero multiply to zero.";
  $("#w9units").textContent="31 ⊗ 61 = "+W.check_31_61+", so 31 (28) acts like 1 even though it has two digits. Counting numbers up to 3 digits, "+fmt(W.units_to_3_digits)+" act like 1, including "+W.unit_examples.join(", ")+".";
  $("#w9x2").textContent=W.x2+" (x squared) is "+W.x2_ways.slice(0,6).join(", ")+" and more: "+W.x2_ways.length+" ways with two-digit factors, not all twins of each other (13 × 16 is not 19 × 19 rearranged).";
  const box=$("#nineLen");
  for(const L of Object.keys(C.by_length))box.appendChild(row([L,fmt(C.by_length[L].count),fmt(C.by_length[L].formula)]));
  const st=C.base3_stay;
  $("#nineIn3").textContent="A base 3 number written with 1, 2 and 9 in place of 1, 2 and 3 is a base 9 number. Base 3 primes with an even number of digits stay prime in base 9 ("+Object.entries(st).filter(([L])=>L%2===0).map(([L,v])=>v[0]+" of "+v[1]+" with "+L+" digits").join(", ")+"); those with an odd number split in two ("+Object.entries(st).filter(([L])=>L%2===1).map(([L,v])=>(v[1]-v[0])+" of "+v[1]+" with "+L+" digits").join(", ")+"). 131 (x² + 1) becomes 191, and 191 = 13 ⊗ 16, because 3 stands for i and 6 for −i.";
  $("#nineStats").textContent="Up to 100,000: "+fmt(C.primes)+" carryless primes, "+fmt(C.both)+" of them ordinary primes ("+pct(C.both/B.normal_primes)+" of all ordinary primes), "+C.vs_chance.toFixed(2)+" times chance. Like base 13, it keeps a lot of the ordinary primes and has almost nothing to do with them.";
}

{ const b=$("#cmpRows"),C6=B.cl6,C9=B.cl9;
  b.appendChild(row(["The digits form a field","yes","no (2 × 3)","no (3 × 3 = 0)","yes"]));
  b.appendChild(row(["Acts as zero","3","6","9","9"]));
  b.appendChild(row(["Numbers that act like 1","1, 2","1, 5","many, some long (31)","1 to 8"]));
  b.appendChild(row(["Unique factoring","yes","only where both shadows are non-zero","no","yes"]));
  b.appendChild(row(["Primes with 2 digits","6",fmt(C6.by_length[2]["base 3"]+C6.by_length[2]["base 2"]),"54 found up to 2 digits",fmt(C9.by_length[2].count)]));
  b.appendChild(row(["Primes to 100,000","8,136",fmt(C6.primes),"—",fmt(C9.primes)]));
  b.appendChild(row(["Strings of ones that are prime","11, 11111, 1111111, …","none","—","only 11"]));
}
})();
