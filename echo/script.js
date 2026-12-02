(function(){
"use strict";
const $=s=>document.querySelector(s);
const E=window.ECHO,PLACES=6,MOD=1e6;
const fmt=n=>n.toLocaleString("en-US");
const el=(t,c,x,p)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(p)p.appendChild(e);return e;};
function row(cells){const tr=document.createElement("tr");cells.forEach((c,i)=>{const e=document.createElement(i===0?"th":"td");if(c instanceof Node)e.appendChild(c);else e.textContent=c;tr.appendChild(e);});return tr;}
const PLACE=["last","2nd-last","3rd-last","4th-last","5th-last","6th-last"];
// a share as a percentage, with just enough decimals to be honest about it
function pc(count,total){
  const p=count/total*100;
  for(let d=0;d<=4;d++){const s=p.toFixed(d);if(Math.abs(Number(s)-p)<1e-9)return s+"%";}
  return p.toFixed(3)+"%";
}
const v5=n=>{let c=0;while(n%5===0){n/=5;c++;}return c;};
function primitive(b){for(let p=1;p<=b.length;p++){if(b.length%p===0&&b===b.slice(0,p).repeat(b.length/p))return b.slice(0,p);}}
// the family of N: its bits on repeat, one more bit per row. Tally the last six digits over one whole loop.
function study(N){
  const bits=N.toString(2),block=primitive(bits),L=block.length,B=Array.from(block,Number);
  // the depth: times 5 divides the block's value, plus (if the length isn't a multiple of 4) 1 and the times 5 divides the length
  const w=Math.min(v5(parseInt(block,2))+(L%4===0?0:1+v5(L)),PLACES),m2=2*Math.pow(5,w),half=Math.pow(5,w);
  let x=0,n=0;for(let i=0;i<40*L;i++){x=(2*x+B[n%L])%MOD;n++;}
  const x0=x,p0=n%L,cnt=[];for(let j=0;j<PLACES;j++)cnt.push(new Uint32Array(10));
  let len=0,lowW=0;
  do{let v=x;for(let j=0;j<PLACES;j++){const d=v%10;cnt[j][d]++;v=(v-d)/10;}if(x%m2<half)lowW++;x=(2*x+B[n%L])%MOD;n++;len++;}while(!(x===x0&&n%L===p0));
  const gaps=cnt.map(c=>Math.max(...c)-Math.min(...c));
  const low=cnt.map(c=>c[0]+c[1]+c[2]+c[3]+c[4]),even=cnt.map(c=>c[0]+c[2]+c[4]+c[6]+c[8]);
  let deep=0;gaps.forEach((g,i)=>{if(g>0)deep=i+1;});
  const P=parseInt(block,2),ones=B.reduce((a,b)=>a+b,0);
  return {N,bits,block,L,P,ones,len,cnt,gaps,low,even,deep,w,lowW,balanced:lowW*2===len};
}
const result=S=>S.deep===0?"no echo anywhere":S.deep===1?"level after the last digit":S.deep<PLACES?"level after "+S.deep+" places":"echoes";
const ordw=w=>["","last","2nd","3rd","4th","5th","6th"][w]||w+"th";
function why(S){
  const w=S.w,share=pc(S.lowW,S.len),lean=S.lowW*2>S.len?"even":"odd";
  const what=w===0?"its rows are even":w===1?"its last digit is 0 to 4":"its remainder by "+fmt(2*Math.pow(5,w))+" is below "+fmt(Math.pow(5,w));
  if(S.balanced){
    if(w===0)return "Depth 0 (Rule 2): the block is "+S.L+" bits, a multiple of 4, its value isn't a multiple of 5, and half its bits are ones.";
    if(w===1)return S.deep===0?"Depth 1, and "+what+" exactly half the time. Its last digit happens to be level as well.":"Depth 1"+(S.L%5&&S.P%5?" (Rule 1)":"")+": "+what+" exactly half the time.";
    return "Depth "+w+": "+what+" exactly half the time, so every place past the "+ordw(w)+" is level."+(S.deep<w?" The places inside the depth happen to be level from the "+ordw(S.deep+1)+" on.":"");
  }
  return "Depth "+w+": "+what+" "+share+" of the time, not 50%. So every place"+(w===0?"":" past the "+ordw(w))+" leans "+lean+", five times weaker at each place.";
}
function show(N){
  const S=study(N);
  $("#eOut").textContent=fmt(N)+" is "+S.bits+" in binary. The block that repeats is "+S.block+": "+S.L+(S.L===1?" bit":" bits")+", "+S.ones+(S.ones===1?" of them a one":" of them ones")+", worth "+fmt(S.P)+". Depth "+S.w+". Its last six digits come round every "+fmt(S.len)+" rows.";
  $("#eVerdict").textContent=result(S).replace(/^./,c=>c.toUpperCase())+". "+why(S);
  const hb=$("#eHeatRows");hb.textContent="";
  S.cnt.forEach((c,j)=>{
    const tr=el("tr",null,null,hb);el("th",null,PLACE[j],tr);
    for(let d=0;d<10;d++){
      const dev=c[d]/S.len-0.1,td=el("td",Math.abs(dev)<1e-12?"flat":dev>0?"more":"less",pc(c[d],S.len).replace("%",""),tr);
      td.style.setProperty("--a",String(Math.min(0.7,0.12+Math.abs(dev)*3)));
      td.title=PLACE[j]+" digit is "+d+": "+pc(c[d],S.len)+" of the time";
    }
  });
  const sb=$("#eSplitRows");sb.textContent="";let law=true;
  S.cnt.forEach((c,j)=>{
    sb.appendChild(row([PLACE[j],pc(S.low[j],S.len),pc(S.even[j],S.len),S.gaps[j]===0?"none, level":(S.gaps[j]/S.len*100).toPrecision(3).replace(/\.?0+$/,"")+" points"]));
    if(j&&S.even[j]!==S.low[j-1])law=false;
  });
  $("#eSplitNote").textContent="The carry law, checked on this number: each \"even\" share should equal the \"0 to 4\" share of the place above it in the table. "+(law?"It does, at all five steps.":"It does not, which should be impossible.");
  // the first rows, to see the carry happen
  const cb=$("#eCarryRows");cb.textContent="";let x=0n;const B=Array.from(S.block,Number),rows=[];
  for(let n=1;n<=17;n++){x=2n*x+BigInt(B[(n-1)%S.L]);rows.push(x);}
  let hits=0,total=0;
  for(let n=6;n<=15;n++){
    const v=rows[n-1],nx=rows[n],last=Number(v%10n),second=Number(nx/10n%10n),carry=last>=5;
    total++;if(carry===(second%2===1))hits++;
    cb.appendChild(row([String(n),fmt(Number(v)),String(last),carry?"yes, it's 5 or more":"no",second+(second%2?" (odd)":" (even)")]));
  }
  $("#eCarryNote").textContent="Rows 6 to 15 of the family of "+fmt(N)+". A carry and an odd digit go together in "+hits+" of these "+total+" rows.";
  return S;
}
const inp=$("#eN");
function go(){const N=Math.floor(Number(inp.value));if(!(N>=1)||N>2097151){$("#eOut").textContent="Pick a number from 1 to 2,097,151.";return;}show(N);}
inp.addEventListener("input",go);
function chip(N,box){const b=el("button","chip",fmt(N),box);b.type="button";b.addEventListener("click",()=>{inp.value=N;go();$("#h-try").scrollIntoView({behavior:"smooth"});});return b;}
[9,2222,7,33,333,8888,12,8,44,666,30,530895].forEach(N=>chip(N,$("#eQuick")));
{const q=Number(new URLSearchParams(location.search).get("n"));if(q>=1&&q<=2097151)inp.value=Math.floor(q);}
go();

// the rules, with the numbers from the full count
{
  const r=E.rule1,a=E.awkward;
  $("#rule1").textContent="If the last digit is 0 to 4 exactly half the time, every place after it is perfectly level. If it isn't, every place echoes for ever. Checked on the "+fmt(r.total)+" families up to "+fmt(E.top)+" whose block has no 5 in it (neither its length nor its value is a multiple of 5): "+fmt(r.balanced_level)+" are balanced and all of them are level, "+fmt(r.unbalanced_echo)+" are unbalanced and all of them echo. Exceptions: "+(r.balanced_echo+r.unbalanced_level)+".";
  const s16=E.scan16,s21=E.scan21,G=E.general;
  $("#rule2").textContent="If the block's length is a multiple of 4 and its value isn't a multiple of 5, the family is level in every place, the last digit included, exactly when half its bits are ones. Up to "+fmt(s16.top)+" these are the only numbers with no echo anywhere: the rule picks "+fmt(s16.rule_count)+" and a brute-force check finds "+fmt(s16.count)+", the same list. With 20-bit blocks a second kind turns up: below "+fmt(s21.top+1)+" there are "+fmt(s21.count)+" numbers with no echo anywhere, and "+fmt(s21.count-s21.rule_count)+" of them have a block that is a multiple of 5. The smallest is "+fmt(s21.first_other)+". The general rule below accounts for those too.";
  $("#rule3").textContent="Give each family a depth. Count how many times 5 divides the block's value. If the block's length isn't a multiple of 4, add 1, and 1 more for each time 5 divides the length. Call the total w. Now divide the family's numbers by 2 \u00d7 5 to the power w and see how often the remainder lands in the lower half. If that's exactly half the time, every place past the w-th is level. If it isn't, every place past the w-th echoes for ever, each exactly five times closer to level than the one before. Rule 2 is the case w = 0, where the remainder by 2 is just odd or even. Rule 1 is w = 1, where the remainder by 10 is the last digit.";
  $("#rule5").textContent="The "+fmt(a.total)+" families the first two rules left out are the ones with a 5 in their block, which pushes the depth up. Checked on all "+fmt(G.top)+" families: "+fmt(G.balanced)+" are balanced at their depth and every one is level past it, "+fmt(G.unbalanced)+" are unbalanced and every one echoes. Exceptions: "+G.fails+". Inside the depth there is no shortcut: places 1 to w have to be looked at one by one, which is why a family can have a balanced last digit and still echo.";
  {
    const gb=$("#genRows");
    G.rows.forEach(r=>{if(r.w<G.places)gb.appendChild(row([String(r.w),fmt(r.total),fmt(r.balanced),fmt(r.balanced_level_past_w),fmt(r.unbalanced),fmt(r.unbalanced_echo),String(r.fails)]));});
    const hid=G.rows.filter(r=>r.w>=G.places).reduce((t,r)=>t+r.total,0);
    $("#genNote").textContent="\"Exceptions\" counts any family where part of the rule failed past its depth. "+hid+" more families have a depth of 6 or more, which the six places looked at can't test.";
  }
  $("#cenLede").textContent="Every number from 1 to "+fmt(E.top)+", each with its own family, looked at in the last six places. The carry law held for all "+fmt(E.top)+" at every place. In the families without a 5, the even digits shared equally with each other in every place past the last, and so did the odd ones: "+(E.rule1.stirred?"true for all "+fmt(E.rule1.total):"not true for all")+". And each place leaned exactly a fifth as far as the one before: "+(E.rule1.fifth?"also true for all of them":"not true for all")+".";
  const box=$("#cenRows"),names={0:"No echo anywhere",1:"Level after the last digit",2:"Level after two places",3:"Level after three places",4:"Level after four places",5:"Level after five places",6:"Echoes (still uneven in the sixth place)"};
  E.cats.forEach(c=>{if(c.count)box.appendChild(row([names[c.deep],fmt(c.count),(c.count/E.top*100).toFixed(1)+"%",c.first.map(fmt).join(", ")]));});
  $("#cen0Note").textContent="All "+fmt(E.deep0.length)+" up to "+fmt(E.list_top)+". Touch one to load it above.";
  E.deep0.forEach(N=>chip(N,$("#cen0")));
  $("#cen1Note").textContent="All "+fmt(E.deep1.length)+" up to "+fmt(E.list_top1)+". The numbers 1, 3, 7, 15, 31 and so on are all the same all-ones family.";
  E.deep1.forEach(N=>chip(N,$("#cen1")));
}
// the eight from the repeated-digit table, and three that echo
{
  const box=$("#eightRows");
  [9,2222,1,3,7,33,333,8888,8,44,666].forEach(N=>{const S=study(N);box.appendChild(row([fmt(N),S.block,String(S.L),String(S.ones),pc(S.low[0],S.len),result(S),why(S)]));});
}
})();

// ---- other bases, overlays, and the loudest echoes ----
(function(){
"use strict";
const X=window.EXTRA;if(!X)return;
const $=s=>document.querySelector(s),fmt=n=>n.toLocaleString("en-US");
function row(cells){const tr=document.createElement("tr");cells.forEach((c,i)=>{const e=document.createElement(i===0?"th":"td");e.textContent=c;tr.appendChild(e);});return tr;}
const list=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1];
const pct=(x,d)=>(x*100).toFixed(d==null?1:d).replace(/\.0$/,"")+"%";
{
  const B=X.bases,st=B.structure;
  $("#bLede").textContent="The "+fmt(B.count)+" numbers below "+fmt(B.top+1)+" with no echo anywhere, written in bases 2 to 9 and in base 16. Bases 3, 7, 8 and 9 show nothing exact. Bases 2, 4, 5, 6 and 16 each show something, and every one of those is the rule seen from a different angle.";
  const note={2:"Only 4, 8, 12 or 16 bits long, and exactly half the bits are ones.",3:"Nothing exact. They end in 2 a little less often.",4:"As many 0s as 3s. No palindromes at all.",5:"Never ends in 0.",6:"The digits never add up to a multiple of 5.",7:"Nothing.",8:"Nothing exact. They end in 7 about half as often as the other digits.",9:"Nothing.",16:"Always a whole number of digits per block. The digits never add up to a multiple of 5."};
  const box=$("#bRows");
  B.bases.forEach(b=>box.appendChild(row([String(b.base),Object.keys(b.lengths).join(", "),b.missing_last.length?b.missing_last.join(", "):"none",b.palindromes+" found, "+b.palindromes_expected.toFixed(0)+" expected",note[b.base]])));
  $("#bHex").textContent="A base 16 digit is exactly four bits, and the block of a no-echo number is always a multiple of four bits long. So in base 16 the block is a whole number of digits, with nothing left over. The whole rule can be said there: a whole number of base 16 digits, half the bits ones, and digits that don't add up to a multiple of 5. That last part works because 16 leaves 1 when divided by 5, so a number and its base 16 digit sum leave the same remainder. Said this way the rule picks "+(B.hex_rule_same?"exactly the same "+fmt(B.count)+" numbers":"a different list")+".";
  const b4=B.bases.find(b=>b.base===4);
  $("#bFour").textContent="A base 4 digit is two bits: 0 is 00, 1 is 01, 2 is 10 and 3 is 11. Half the bits being ones is the same as having as many 0s as 3s"+(st.base4_zeros_eq_threes?", and that holds for all "+fmt(B.count):"")+". And not one of them reads the same backwards in base 4, where about "+b4.palindromes_expected.toFixed(0)+" would by chance. The reason is tidy: these numbers have an even count of base 4 digits, and any even-length palindrome in base 4 is a multiple of 5, which the rule forbids.";
  const ms=Object.keys(B.never).map(Number),only5=ms.every(m=>m%5===0&&B.never[m].every(r=>r%5===0));
  $("#bNever").textContent="I divided all "+fmt(B.count)+" by every number from 2 to 60 and looked for remainders that never turn up. "+(only5?"The only gaps are the ones that would make the number a multiple of 5.":"There are gaps beyond the multiples of 5.")+" So no last digit is ruled out in base 3, 4, 6, 7, 8 or 9. They are a little more often even than odd ("+fmt(B.even)+" against "+fmt(B.odd)+"), because the leading 1 uses up one of the ones.";
  $("#bPairs").textContent="There are "+fmt(B.pairs)+" pairs of neighbours, such as "+B.pairs_first.slice(0,3).map(p=>p[0]+" and "+p[1]).join(", ")+". There is never a run of three. Every pair is a number that leaves 1 when divided by 4, followed by one that leaves 2"+(B.pairs_all_1_2_mod4?"":" (not true of all)")+". Adding 1 keeps the count of ones the same only when a number ends in 01, which becomes 10. Add 1 again and it ends in 11, with one more 1 than before.";
  const c=B.closed;
  $("#bClosed").textContent="Move bits from the front of the block to the back and the result is again a no-echo number, as long as it starts with a 1: "+fmt(c.rotate.also_terms)+" of "+fmt(c.rotate.tested)+" tried. Flip every bit and then rotate, and the same is true: "+fmt(c.flip_then_rotate.also_terms)+" of "+fmt(c.flip_then_rotate.tested)+". Reversing the bits is different. It works for "+fmt(c.reverse.also_terms)+" of "+fmt(c.reverse.tested)+" but not for all, because reversing can turn a number into a multiple of 5.";
  const p=X.primes.numbers;
  $("#bPrime").textContent="Of the "+fmt(p.terms)+", "+fmt(p.odd_not_3_5)+" are odd and not multiples of 3 or 5, so could be prime. "+fmt(p.primes)+" are. Numbers of that kind and that size would give about "+fmt(Math.round(p.expected))+". Having no echo doesn't make a number more or less likely to be prime.";
}
{
  const O=X.overlay,ops=O.ops,name={xor:"XOR (a 1 where exactly one has a 1)",and:"AND (a 1 where both have a 1)",or:"OR (a 1 where either has a 1)",plus:"Added",minus:"Subtracted"};
  $("#oLede").textContent="Take two no-echo families and combine them row by row. I tried every pair of the "+X.overlay_terms+" eight-bit no-echo numbers, "+O.pairs+" pairs, five ways each.";
  const box=$("#oRows");
  ["xor","and","or","plus","minus"].forEach(o=>{const v=ops[o];box.appendChild(row([name[o],String(v.none||0),String(v.level_after_1||0),String(v.level_after_2||0),String(v.level_after_3||0),String(v.echo||0)]));});
  $("#oXor").textContent="Each block is half ones. XOR them and the result is half ones again exactly when the two blocks have ones in the same place at a quarter of the positions. It also must not be a multiple of 5. That happens for "+ops.xor.none+" of the "+O.pairs+" pairs, and the rule named "+(O.xor_rule.agree?"exactly those "+O.xor_rule.predicted_none:"a different set")+" in advance. The other "+ops.xor.echo+" echo.";
  $("#oOpp").textContent="Flip every bit of a block and you have its opposite. Add a family to its opposite and every row comes to a row of ones: 1, 3, 7, 15, 31 and so on. XOR gives the same. Checked for all "+O.opposite.of+": "+(O.opposite.sum_is_all_ones?"true at every row":"not always true")+". The opposite of a no-echo family is itself a no-echo family ("+O.opposite.opposite_family_none+" of "+O.opposite.of+"). XOR a family with itself and everything cancels to zero.";
  const P=X.primes;
  $("#oPrime").textContent="In rows "+P.from_row+" to "+fmt(P.rows)+" the "+P.families+" families hold "+P.primes_total+" primes between them. If primes in two families tended to fall on the same row, pairs would share rows more often than chance. Over the "+P.pairs+" pairs there are "+P.shared_observed+" shared rows. Chance, worked out for the same families, gives "+P.shared_expected.toFixed(1)+". That is no alignment.";
}
{
  const L=X.loud,r=L.records;
  $("#lLoud").textContent="How hard a family leans is its balance: how far from half the lower-half share is. It can't reach a full 50 points, but it can get as close as you like. Going up through the numbers to "+fmt(L.top)+", each new record is set by a power of two: "+r.map(x=>fmt(x.n)+" ("+pct(x.lean)+")").join(", ")+". Further on, 32,768 reaches 43.75%. For a block of one 1 and the rest 0s, with a length that is a multiple of 4, the lean is a half minus one over the length.";
  const d=L.deepest;
  $("#lLong").textContent="The depth is how many places go by before the echo starts fading by fives. Each time 5 divides the block's value the depth goes up by one. Up to "+fmt(L.top)+" the deepest is "+fmt(d[0].n)+", which is 5 six times over, at depth "+d[0].w+". Then "+list(d.slice(1,5).map(x=>fmt(x.n)))+" at depth "+d[1].w+". A higher power of 5 goes deeper still, so there is no longest.";
  const a=L.last_digit[0],b=L.place2[0],c=L.place3[0];
  $("#lRound").textContent="The family of "+fmt(a.n)+" ends in "+a.digit+" "+pct(a.share)+" of the time. It is 5 times a power of two, so most of its rows are multiples of 10. In the second-last place the widest gap between the most and least common digit belongs to "+fmt(b.n)+" ("+pct(b.gap)+"), and in the third-last to "+fmt(c.n)+" ("+pct(c.gap)+"). These are round numbers in base 10, so their rows end in strings of zeros.";
  $("#lFew").textContent="Most families use all ten last digits. The fewest any uses is "+L.fewest_last_digits+": the numbers "+list(L.fewest_examples.map(fmt))+", which all repeat the block 101 and so are one family. Its rows go 1, 2, 5, 11, 22, 45, 91, 182, 365, and the last digit just cycles 1, 2, 5.";
  const box=$("#lDepth");
  Object.keys(L.by_depth).forEach(k=>box.appendChild(row([k,fmt(L.by_depth[k]),k==="0"?"none: it fades from the last digit":k])));
}
})();

// ---- the ones where only the last digit is noisy ----
(function(){
"use strict";
const Z=window.LASTONLY;if(!Z)return;
const $=s=>document.querySelector(s),fmt=n=>n.toLocaleString("en-US");
function row(cells){const tr=document.createElement("tr");cells.forEach((c,i)=>{const e=document.createElement(i===0?"th":"td");e.textContent=c;tr.appendChild(e);});return tr;}
const F=Z.family_2m1,d=Z.by_depth,bb=Z.by_bits;
$("#loLede").textContent="These are the families that are perfectly level in every place except the last. There is no fixed number of them. Below "+fmt(Z.top+1)+" there are "+fmt(Z.count)+", and they go on for ever.";
$("#loInf").textContent="Take 2 to the power m, plus 1, where m leaves 1 when divided by 4 and m + 1 isn't a multiple of 5. Every such number is level in every place after the last, and not in the last. The first few are "+F.numbers.map(fmt).join(", ")+". Each has a different block, so each is a different family, and there is one for every such m. "+(F.rule_matches?"Checked directly for every m up to "+F.tested_to_m+": the numbers of this shape that qualify are exactly the ones the rule names.":"The direct check up to m = "+F.tested_to_m+" did not match the rule.");
$("#loCommon").textContent="By the general rule, a family is level past the last digit only if its depth is small and it is balanced there. Of the "+fmt(Z.count)+", "+fmt(d["1"]||0)+" have depth 1, so they are exactly the families whose last digit is 0 to 4 half the time. The other "+fmt(d["2"]||0)+" have depth 2 and get there by having a level second-last digit as well. None has depth 0: a balanced family of depth 0 is level in the last digit too.";
$("#loGaps").textContent="The count doesn't climb smoothly. Numbers "+[10,15].map(b=>b+" bits long hold only "+bb[b][0]+" of "+fmt(bb[b][1])).join(", and numbers ")+". A block that is 10 or 15 bits long has a depth of 2 or more, which makes the second-last digit noisy for nearly all of them. The "+fmt(Z.count)+" numbers make "+fmt(Z.families)+" different families, because some numbers share a block: 1, 3, 7, 15 and the other all-ones numbers are one family, and a block written out twice gives the same family as the block once.";
const box=$("#loRows");
Object.keys(bb).forEach(b=>box.appendChild(row([b,fmt(bb[b][0]),fmt(bb[b][1])])));
const note=$("#loNote");note.textContent="Counted exactly with the general rule, and it agrees with the six-place brute-force count up to 16,383 ("+fmt(Z.check_16383.this_method)+" both ways). The full list: ";
const a=document.createElement("a");a.href="last-digit-only.txt";a.textContent="last-digit-only.txt";note.appendChild(a);note.appendChild(document.createTextNode("."));
})();

// ---- are these families the secret to the primes? ----
(function(){
"use strict";
const Q=window.SECRET;if(!Q)return;
const $=s=>document.querySelector(s),fmt=n=>n.toLocaleString("en-US");
function row(cells){const tr=document.createElement("tr");cells.forEach((c,i)=>{const e=document.createElement(i===0?"th":"td");e.textContent=c;tr.appendChild(e);});return tr;}
const pct=(a,b,d)=>(a/b*100).toFixed(d==null?1:d)+"%";
const verdict=z=>Math.abs(z)<2?"within luck":"stands out";
const box=$("#sRows"),pr=Q.prime_rate,fb=Q.family_big,ba=Q.balanced["16"],ne=Q.nearest,ro=Q.rotations,pw=Q.powers,rc=Q.recheck;
const add=(what,found,chance,v)=>box.appendChild(row([what,found,chance,v]));
add("\"Last digit only\" numbers that are prime",fmt(pr.S.primes)+" of "+fmt(pr.S.could_be_prime),fmt(Math.round(pr.S.expected)),verdict(pr.S.z));
add("No-echo numbers that are prime",fmt(pr.N.primes)+" of "+fmt(pr.N.could_be_prime),fmt(Math.round(pr.N.expected)),verdict(pr.N.z));
add("Primes sitting 1, 2, 4 or 6 away from a member",Q.neighbours.comparisons+" comparisons, "+(Q.neighbours.beyond_2||"none")+" unusual","about 1 unusual one by luck",Q.neighbours.beyond_2?"stands out":"within luck");
add("Primes inside the families of \"last digit only\" numbers",fmt(fb.S.primes),fmt(Math.round(fb.S.forecast*fb.other.ratio)),verdict(fb.S.z_vs_other));
add("Primes inside the families of no-echo numbers",fmt(fb.N.primes),fmt(Math.round(fb.N.forecast*fb.other.ratio)),verdict(fb.N.z_vs_other));
add("Primes of two no-echo families landing on the same row",String(Q.aligned.observed),Q.aligned.expected.toFixed(1),"within luck");
add("16-bit primes with exactly half their bits ones",pct(ba.primes_balanced,ba.primes),pct(ba.others_balanced,ba.others),verdict(ba.z));
add("Bits to change to reach the nearest no-echo number (16-bit primes)",ne.N_16.primes_mean.toFixed(2),ne.N_16.others_mean.toFixed(2),verdict(ne.N_16.z));
add("14-bit primes with a rotation that is \"last digit only\"",pct(ro.S_14.primes_hit,ro.S_14.primes),pct(ro.S_14.others_hit,ro.S_14.others),verdict(ro.S_14.z));
add("Prime powers of the 67s that are no-echo numbers",pw["67s"].N.hits+" of "+pw["67s"].powers,pw["67s"].N.expected.toFixed(1),pw["67s"].N.chance_of_at_least>0.05?"within luck":"stands out");
add("Prime powers of the 97s that are no-echo numbers",pw["97s"].N.hits+" of "+pw["97s"].powers,pw["97s"].N.expected.toFixed(1),pw["97s"].N.chance_of_at_least>0.05?"within luck":"stands out");
$("#sLede").textContent="I looked for a link about fifty different ways and found none. The "+fmt(Q.S)+" \"last digit only\" numbers and the "+fmt(Q.N)+" no-echo numbers below "+fmt(Q.top+1)+" are prime as often as other numbers their size, primes don't cluster beside them, their families hold the usual number of primes, and the bits of the primes show no leaning toward them.";
$("#sNote").textContent="\"What chance gives\" always comes from a matched group: numbers of the same size with no factor of 2, 3 or 5, or for the family rows a matched set of "+fmt(fb.other.families)+" other families. The family rows are rows 40 to 600 of "+fmt(fb.S.families)+" and "+fmt(fb.N.families)+" families.";
const po=Q.profile_off;
$("#sBits").textContent="Take every 16-bit prime and ask how often each bit is a 1. Apart from the first and last, which must be 1, every position comes out between "+((0.5-po.primes)*100).toFixed(1)+"% and "+((0.5+po.primes)*100).toFixed(1)+"%. The families are nothing like that. A no-echo number has a 1 in each position about "+(Q.profile16.N[1]*100).toFixed(0)+"% of the time, by rule, and the \"last digit only\" numbers swing as far as "+(po.S*100).toFixed(1)+" points from half. There is no shape in the primes' bits for a family to match.";
const sh=Q.shifts,h=sh["half: (p - 1) / 2 | S"],dd=sh["double and add one: 2p + 1 | S"];
$("#sShift").textContent="Changing bits: a 16-bit prime is "+ne.N_16.primes_mean.toFixed(2)+" bits away from the nearest no-echo number on average, and other numbers its size are "+ne.N_16.others_mean.toFixed(2)+". Rotating the bits: "+pct(ro.S_14.primes_hit,ro.S_14.primes)+" of 14-bit primes have a rotation that is \"last digit only\", against "+pct(ro.S_14.others_hit,ro.S_14.others)+" of the others. Shifting right, which is halving: (p − 1) / 2 is \"last digit only\" for "+pct(h.primes_hit,h.primes)+" of primes and "+pct(h.others_hit,h.others)+" of the others. Shifting left and adding one: "+pct(dd.primes_hit,dd.primes)+" against "+pct(dd.others_hit,dd.others)+".";
const r1=rc["half: (p - 1) / 2 in N"],r2=rc["double: 2p in S"],s1=sh["half: (p - 1) / 2 | N"],s2=sh["double: 2p | S"];
$("#sRecheck").textContent="With fifty comparisons, two or three will look striking by luck alone, and two did. For primes below 32,768, half of the prime less one was a no-echo number "+pct(s1.primes_hit,s1.primes,2)+" of the time against "+pct(s1.others_hit,s1.others,2)+" for the others, and twice the prime was \"last digit only\" "+pct(s2.primes_hit,s2.primes,2)+" against "+pct(s2.others_hit,s2.others,2)+". So I asked the same two questions of bigger primes the first run never touched. On "+fmt(r1.primes)+" fresh primes the first came out "+pct(r1.primes_hit,r1.primes,2)+" against "+pct(r1.others_hit,r1.others,2)+", and on "+fmt(r2.primes)+" the second came out "+pct(r2.primes_hit,r2.primes,2)+" against "+pct(r2.others_hit,r2.others,2)+". The shares are higher there only because members are commoner at those sizes. What matters is the gap between each pair, and both gaps shrank to within luck.";
const r3=Q.residues["3"],r9=Q.residues["9"];
$("#sBases").textContent="Primes are fussy about last digits in every base: none past 3 is a multiple of 3, so in base 3 they never end in 0, their digital root is never 3, 6 or 9, in base 8 they end only in 1, 3, 5 or 7, and in base 10 only in 1, 3, 7 or 9. The families aren't fussy at all. "+(r3.S[0]*100).toFixed(0)+"% of the \"last digit only\" numbers and "+(r3.N[0]*100).toFixed(0)+"% of the no-echo numbers are multiples of 3, they use every digital root, and every last digit in base 8. Their one restriction is that no-echo numbers below 65,536 are never multiples of 5.";
const rn=Q.running.find(r=>r.below===16384),g=Q.gaps;
$("#sGrow").textContent="The count of primes rises smoothly: about twice as many at each extra bit. The families jump about, but the jumps follow the length of the number, which the rule explains: no-echo numbers need a length that is a multiple of 4, and \"last digit only\" numbers nearly vanish at lengths of 10 and 15. Their spacing is also far lumpier than the primes'. Among 16-bit numbers the gaps between neighbours vary "+g.S.cv.toFixed(1)+" and "+g.N.cv.toFixed(1)+" times their average for the two families, against "+g.primes.cv.toFixed(1)+" for the primes. One coincidence: below 16,384 there are "+fmt(rn.S)+" \"last digit only\" numbers and "+fmt(rn.primes)+" primes. At every other size the two counts are far apart.";
$("#sFam").textContent="The family proved to go on for ever, 2 to the power m plus 1 with m leaving 1 when divided by 4, has an odd m. Any number of that shape is a multiple of 3, so not one of them is prime ("+Q.family_2m1.multiples_of_3+" of the first "+Q.family_2m1.tested+" checked). The all-ones numbers 1, 3, 7, 15, 31 and so on are all \"last digit only\" as well, and they include the famous Mersenne primes, but being in the family doesn't pick those out: of the first "+Q.all_ones.of+", only the ones with "+Q.all_ones.prime_m.join(", ")+" ones are prime.";
const sb=$("#sSize");
Q.by_bits.forEach(r=>sb.appendChild(row([String(r.bits),fmt(r.numbers),fmt(r.S),fmt(r.N),fmt(r.primes)])));
})();

// ---- the 5 inside ten ----
(function(){
"use strict";
const V=window.FIVE;if(!V)return;
const $=s=>document.querySelector(s),fmt=n=>n.toLocaleString("en-US");
function row(cells){const tr=document.createElement("tr");cells.forEach((c,i)=>{const e=document.createElement(i===0?"th":"td");e.textContent=c;tr.appendChild(e);});return tr;}
const sh=x=>{const p=x*100;return (Math.abs(p-Math.round(p))<1e-9?p.toFixed(0):p.toFixed(1))+"%";};
const box=$("#fRows");
V.examples.forEach(e=>box.appendChild(row([fmt(e.n),e.base5,String(e.w),e.deep5===0?"none":String(e.deep5),e.shares[0].map(sh).join(", "),e.last_loop.slice(0,20).join(" ")+(e.last_loop_len>20?" ...":"")+" (loop of "+e.last_loop_len+")"])));
const ne=V.no_echo,a=V.all,nine=V.examples.find(e=>e.n===9),seven=V.examples.find(e=>e.n===7);
$("#fLevel").textContent="9 is 14 in base 5 and 2222 is 32342, which don't look like much. It's their families that are special: in base 5 every digit from 0 to 4 turns up exactly 20% of the time in every place. That is true of all the no-echo numbers checked ("+fmt(ne.level_in_base5)+" of "+fmt(ne.count)+"), and all of them have exactly half ones in base 2 ("+fmt(ne.balanced_in_base2)+" of "+fmt(ne.count)+").";
$("#fDepth").textContent="A family of depth 0 is level in every base 5 place. A family of depth 1 has a noisy last base 5 digit and is level after it, and so on. Checked on the "+fmt(a.tested)+" numbers up to "+fmt(a.top)+" that five places can test: the noisy base 5 places never go deeper than the depth, and they go exactly that deep for "+fmt(a.exactly_w)+" of them.";
$("#fLoop").textContent="Each row's last digit is twice the one before, plus the new bit, keeping only the last digit. For the all-ones family that just goes round "+seven.last_loop.slice(0,4).join(", ")+" for ever. For 9 it takes "+nine.last_loop_len+" rows to come round, and in that loop every digit appears exactly "+nine.last_counts[0]+" times. The loop is that long because the last digit depends on where you are in the block and on the power of 2 underneath.";
const ob=V.other_bases||[];
$("#fBases").textContent="If the 5 does this in base 10, the 3 should do it in base 6, the 7 in base 14, the 11 in base 22 and the 13 in base 26. I tested the same rule in each, with the base's odd half in place of 5. "+ob.map(b=>"Base "+b.base+": "+fmt(b.tested)+" families, "+b.fails+" exceptions").join(". ")+".";
$("#fConj").textContent="Two things here are checked but not proved. First: the rule holds in every base that is twice an odd prime, with that prime doing the job of 5. It held in all "+ob.length+" bases tried, and I expect the same proof works, but I haven't written it out. Second: every number with no echo anywhere has a block whose length is a multiple of 4. That is true of all 79,837 below about two million, and proved when the length isn't a multiple of 5.";
})();
