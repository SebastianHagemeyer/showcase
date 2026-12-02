(function(){
"use strict";
const D=window.WHEEL,$=s=>document.querySelector(s),fmt=n=>Number(n).toLocaleString("en-US");
const NS="http://www.w3.org/2000/svg";
const E=(n,a,p,t)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(t!=null)e.textContent=t;if(p)p.appendChild(e);return e;};
function row(cells){const tr=document.createElement("tr");cells.forEach((c,i)=>{const e=document.createElement(i===0?"th":"td");e.textContent=c;tr.appendChild(e);});return tr;}
const list=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1];
// ---- the lanes ----
function lanes(box,rows,name,how){
  const L=34,lw=30,TP=30,rh=24,W=L+6*lw+92,H=TP+rows.length*rh+6,X=r=>L+r*lw+lw/2,Y=i=>TP+i*rh+rh/2;
  const svg=E("svg",{viewBox:"0 0 "+W+" "+H,role:"img","aria-label":"The first "+rows.length+" numbers of the "+name+", each placed in the lane of its remainder when divided by 6."});
  ["6n","+1","+2","+3","+4","−1"].forEach((t,r)=>{const ok=r===1||r===5;E("rect",{class:"wl"+(ok?" ok":""),x:L+r*lw+1,y:TP-2,width:lw-2,height:rows.length*rh+4,rx:5},svg);E("text",{class:"wh"+(ok?" ok":""),x:X(r),y:TP-10,"text-anchor":"middle"},svg,t);});
  const pts=rows.map((r,i)=>[X(r.value%6),Y(i)]);
  E("path",{class:"wp",d:pts.map((p,i)=>(i?"L":"M")+p[0]+" "+p[1]).join(" ")},svg);
  rows.forEach((r,i)=>{
    E("text",{class:"wk",x:L-8,y:Y(i)+4,"text-anchor":"end"},svg,String(r.k));
    E("text",{class:"wv",x:L+6*lw+8,y:Y(i)+4},svg,fmt(r.value));
    const c=E("circle",{class:"wd"+(r.prime?"":" comp"),cx:pts[i][0],cy:pts[i][1],r:6,tabindex:0},svg);
    const say=()=>{$("#seeSay").textContent="The "+name+", power "+r.k+": "+how(r.k)+" = "+fmt(r.value)+" = 6 × "+fmt(r.n)+(r.side==="plus"?" + 1":" − 1")+". "+(r.prime?"Prime.":"Not prime.");};
    c.addEventListener("pointerenter",say);c.addEventListener("click",say);c.addEventListener("focus",say);
  });
  box.appendChild(svg);
}
lanes($("#lane67"),D.place.rows67,"67s",k=>"2 to the power "+k+", plus 3");
lanes($("#lane97"),D.place.rows97,"97s",k=>"3 × 2 to the power "+k+", plus 1");
// ---- 1. which n ----
{
  const box=$("#nRows"),a=D.place.rows67,b=D.place.rows97;
  a.forEach((r,i)=>box.appendChild(row([String(r.k),fmt(r.value),r.side==="plus"?"6n + 1":"6n − 1",fmt(r.n),r.n_bits,fmt(b[i].value),fmt(b[i].n)])));
  $("#v1").textContent="Exact. The n of a 97s number is a power of two: 1, 2, 4, 8, a single 1 followed by 0s. The n of a 67s number is a third of a power of two, rounded up, and in binary that is alternating bits: 1011, 10110, 101011. So the 97s are the 6n + 1 numbers whose n is the plainest bit pattern there is, and the 67s are the 6n ± 1 numbers whose n is the next plainest."+(D.place.n_formulas?" Checked for every power up to "+fmt(D.place.checked_to)+".":"");
}
// ---- 2. rich? ----
{
  const R=D.rich,box=$("#richRows");
  R["67s"].steps.forEach(s=>box.appendChild(row([s.after,s.weight.toFixed(2)+" times"])));
  const sb=$("#smallRows");Object.keys(R.small).forEach(q=>sb.appendChild(row([q,R.small[q].ordinary,R.small[q]["67s"],R.small[q]["97s"]])));
  const st=R["67s"].steps,f=n=>st.find(s=>s.after===n).weight.toFixed(2);
  $("#v2").textContent="Yes, but a little less than the wheel promises. The wheel alone makes them 3 times likelier to be prime. Then 5 hits one power in every 4 where it hits an ordinary number one time in 5, and 7 hits one power in 3 where it should hit one in 7. That drags the figure down to "+f("and 7")+". Later it climbs back, because many primes, such as 17, never divide these families at all. It settles at about "+R["67s"].weight.toFixed(2)+" for the 67s and "+R["97s"].weight.toFixed(2)+" for the 97s. So both are about two and a half times richer than ordinary numbers, and the two are the same, as mirror images should be.";
}
// ---- 3. which side ----
{
  const S=D.side;
  $("#v3").textContent="They lean toward 6n + 1, and the lean is explained. Small primes kill more odd powers than even ones: 5 alone takes out half the odd powers and none of the even ones. Adding up the odds over the live powers says "+(S.predicted_plus_share*100).toFixed(0)+"% of the 67s primes should be 6n + 1. Of the "+S.tested+" known primes with a power of 20 or more, "+S.plus+" are, which is "+(S.plus/S.tested*100).toFixed(0)+"%. Of all "+S.all+": "+S.all_plus+" are 6n + 1 and "+S.all_minus+" are 6n − 1.";
}
// ---- 4. twins ----
{
  const T=D.twins,box=$("#twRows");
  T["67s"].forEach(r=>box.appendChild(row(["67s",String(r.k),fmt(r.pair[0])+" and "+fmt(r.pair[1]),r.fermat?"the twin is 2 to the power "+r.k+", plus 1":"the twin is 2 to the power "+r.k+", plus 5"])));
  T["97s"].forEach(r=>box.appendChild(row(["97s",String(r.k),fmt(r.pair[0])+" and "+fmt(r.pair[1]),"the twin is 3 × 2 to the power "+r.k+", less 1"])));
  $("#v4").textContent="A handful, all small, and no more than chance. For the 97s the twin is three times a power of two, less 1. I tested it at all "+T.tested_97+" known 97s powers up to 60,000. Past the first few it is prime "+T.found_97_from_k5+" times, where chance gives about "+T.expected_97_from_k5.toFixed(1)+". For the 67s on an even power the twin is a power of two plus 1, which can only be prime when the power is itself a power of two. That gives three twins, the last of them 65,537 and 65,539. For the 67s on an odd power the twin is a power of two plus 5: tested at "+T.tested_odd_67+" known powers up to 41,000, prime at none past 3, where chance gives about "+T.expected_67_from_k5.toFixed(1)+".";
}
// ---- 5. back to back ----
{
  const B=D.back_to_back;
  $("#v5").textContent="As often as chance says. In the list of known powers the neighbours are "+B.pairs.map(p=>p[0]+" and "+p[1]).join(", ")+". Leaving out the first four powers, which are all prime because the numbers are tiny, that is "+B.from_k5.length+" pairs. Multiplying each row's odds by the next row's and adding up gives "+B.expected_from_k5.toFixed(1)+". The odds of a pair shrink with the square of the power, so there will very likely never be another.";
}
// ---- 6. the n ----
{
  const N=D.n;
  $("#v6").textContent="Four times early on, and then never again. For powers "+list(N.both_prime_powers.map(String))+" both the 67s number and its n are prime: 19 with 3, 67 with 11, 4,099 with 683, and 262,147 with 43,691. I found every prime n up to a power of "+fmt(N.wagstaff_exponents_to)+" ("+N.wagstaff_exponents.length+" of them) and compared. From a power of 20 on there are "+N.both_from_20.length+" matches, where chance gives about "+N.expected_from_20.toFixed(1)+". Small numbers are often prime, so early matches are cheap. As for the 97s, their n is a power of two, which is never prime past 2.";
}
// ---- the short version ----
{
  const S=D.side,T=D.twins,B=D.back_to_back,N=D.n,R=D.rich,box=$("#sumRows");
  [["1. Which n are they?","97s: n is a power of two. 67s: n is alternating bits.","Exact"],
   ["2. Does the wheel make them rich?","About "+R["67s"].weight.toFixed(1)+" times likelier to be prime than ordinary numbers, a little under the wheel's 3.","Real, and explained"],
   ["3. Which side do the 67s primes fall on?",S.plus+" of "+S.tested+" are 6n + 1, where small primes predict "+(S.predicted_plus_share*100).toFixed(0)+"%.","Real, and explained"],
   ["4. Twins across the wheel","97s: 4 twin pairs. 67s: 4, three of them beside a power of two plus 1.","Within chance"],
   ["5. Back to back",B.from_k5.length+" pairs past the tiny ones, "+B.expected_from_k5.toFixed(1)+" expected.","Within chance"],
   ["6. Is the n itself special?","Both prime at powers "+N.both_prime_powers.join(", ")+", then never.","Within chance"]].forEach(r=>box.appendChild(row(r)));
}
})();
