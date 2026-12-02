(function(){
"use strict";
const B=window.B7,$=s=>document.querySelector(s),fmt=n=>n.toLocaleString("en-US");
const pct=(x,d)=>(100*x).toFixed(d==null?1:d)+"%";
function row(cells,cls){const tr=document.createElement("tr");if(cls)tr.className=cls;cells.forEach((c,i)=>{const e=document.createElement(i===0?"th":"td");e.textContent=c;tr.appendChild(e);});return tr;}
const O=B.ordinary,S=B.sixty7,C=B.cl7,F=B.fam67;

$("#firstRows").appendChild(row(["First 25",O.first25.join(" ")]));
$("#rootSay").textContent="7 is one more than 6, so adding the digits keeps a number's remainder by 6, with 7 standing for remainder 1 (only the number 1 has root 1). A prime above 3 is 1 or 5 more than a multiple of 6, so its root is 7 or 5: "+fmt(O.root["7"])+" and "+fmt(O.root["5"])+" of the first 10,000. It is the 6n ± 1 rule read off the digit sum, with just two roots left. Root rule checked on every number to 200,000"+(O.root_rule_ok?".":" (failed).");
$("#mirrorSay").textContent="A prime's base 7 root matches its last digit in no-zero base 6 (7 with 1, 5 with 5) for all of the first 10,000 primes above 3 ("+fmt(O.mirror6["1>7"])+" and "+fmt(O.mirror6["5>5"])+"). A base's digit sum always mirrors the last digit of the base one below it.";
$("#lastSay").textContent="The last digit is the remainder by 7 (7 for none). Primes above 7 end in 1 to 6, close to a sixth each ("+["1","2","3","4","5","6"].map(d=>fmt(O.last[d])).join(", ")+"), and never in 7.";

{ const b=$("#sixty7Rows");
  b.appendChild(row(["No-zero base 7",S.b7,"digit sum 1 + 2 + 4 = "+S.root7]));
  b.appendChild(row(["No-zero base 6",S.b6,"a palindrome, and 151 read as a decimal number is prime too (a coincidence)"]));
  b.appendChild(row(["No-zero base 12",S.b12,"last digit 7"]));
  b.appendChild(row(["No-zero base 13",S.b13,"digital root "+S.root13]));
  b.appendChild(row(["Remainder by 12",String(S.mod12),"the class that stays prime with √3"]));
  b.appendChild(row(["Carryless base 7",S.b7+" = "+C.f67.join(" ⊗ "),"splits ("+C.f67_values.join(" ⊗ ")+" in decimal)"]));
  $("#classSay").textContent="Every prime that is 7 more than a multiple of 12 does the same: "+S.class.join(", ")+", … About a quarter of all primes are in this class. 67 is a typical member of it, not a one-off.";
  $("#f67Say").textContent="124 in carryless base 7 is x² + 2x + 4, which has the roots 1 and 4 when wrapping at 7. So 124 = "+C.f67.join(" ⊗ ")+", that is "+C.f67_values.join(" ⊗ ")+". Ordinarily 13 × 10 is 130, nowhere near 67.";
}

{ const b=$("#lenRows");
  for(const L of Object.keys(C.by_len))b.appendChild(row([L,fmt(C.by_len[L].count),fmt(C.by_len[L].formula)]));
  $("#prodSay").textContent="Multiply all "+C.prod3_count+" three-digit carryless primes that start with 1 and you get "+C.prod3+": eight 1s, each followed by five 7s (the zero). It is the base 7 version of base 3's 1313131"+(C.prod3_matches?" (checked).":".");
  $("#x2Say").textContent="x² − 3 is "+C.x2m3+" in carryless base 7, and it "+(C.x2m3_prime?"has no factors":"factors")+": 3 is not a square when wrapping at 7. That is the carryless side of 7 staying prime in the root 3 world, the class 67 belongs to.";
  const ks=Object.entries(C.ones).filter(([,v])=>v.rule).map(([k])=>k);
  $("#onesSay").textContent="11…1 with k ones is a carryless prime exactly when k is prime and the powers of 7 go through every remainder on dividing by k. Up to 13 ones that means k = "+ks.join(", ")+" (11, 11111, and the strings of 11 and 13 ones). Checked directly up to 5 ones.";
  $("#statSay").textContent="Up to 100,000 there are "+fmt(C.primes)+" carryless primes. "+fmt(C.both)+" are also ordinary primes, "+pct(C.both/C.normal)+" of all ordinary primes, about "+C.vs_chance.toFixed(2)+" times chance. "+fmt(C.padded)+" numbers start with 7, a leading zero, and are skipped.";
  $("#clChips").innerHTML=C.first.map(([s,n,r])=>'<span class="pchip'+(r?" real":"")+'">'+s+"<i>"+fmt(n)+"</i></span>").join("")+'<span class="readout">&nbsp;outlined green: also an ordinary prime</span>';
}

$("#famRule").textContent="The powers of 2 run 2, 4, 1, 2, 4, 1 … when wrapping at 7, so 2^k + 3 wraps to 5, 0, 4 … and is a multiple of 7 whenever k is 2 more than a multiple of 3"+(F.rule_ok?" (checked for every k to 400).":".")+" Of the known 67s primes from k = 3, "+fmt(F.k_mod3["0"]||0)+" have k a multiple of 3, "+fmt(F.k_mod3["1"]||0)+" have k one more, and none have k two more.";
$("#famLast").textContent="In no-zero base 7 their last digit is 4 when k is a multiple of 3 ("+fmt(F.last_b7["4"]||0)+" primes) and 5 when k is one more ("+fmt(F.last_b7["5"]||0)+"). No known 67s prime past 7 ends in any other digit.";
})();
