"use strict";
(function(){
const $=s=>document.querySelector(s);
const h=(tag,cls,text,parent)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e;};
const fmt=n=>n.toLocaleString("en-US");
const D=window.HOLES;if(!D)return;
const pct=v=>(v*100).toFixed(1)+"%";

/* ---------- 1. the forecast ---------- */
(function(){
  const a=D.h1.families["67s"],b=D.h1.families["97s"],tb=$("#t1");
  $("#eq1").textContent="primes expected between power a and power b  =  "+a.A.toFixed(2)+" × ln(b ÷ a)      (that is "+(a.A*Math.log(10)).toFixed(1)+" for every tenfold stretch)";
  const n=Math.max(a.bands.length,b.bands.length);
  for(let i=0;i<n;i++){
    const x=a.bands[i],y=b.bands[i],lo=(x||y).lo,tr=h("tr",null,null,tb);
    h("td",null,fmt(lo),tr);
    h("td",null,x&&y&&x.hi!==y.hi?fmt(x.hi)+" (67s), "+fmt(y.hi)+" (97s)":fmt((x||y).hi),tr);
    h("td",null,x?x.expected.toFixed(1):"past the list",tr);h("td",null,x?String(x.found):"",tr);
    h("td",null,y?y.expected.toFixed(1):"",tr);h("td",null,y?String(y.found):"",tr);
  }
  const tr=h("tr",null,null,tb);h("th",null,"All of it",tr);h("td",null,"",tr);
  h("td",null,a.expected.toFixed(1),tr);h("td",null,String(a.found),tr);h("td",null,b.expected.toFixed(1),tr);h("td",null,String(b.found),tr);
  $("#v1").innerHTML="<b>It holds.</b> The forecast was built on powers up to 20,000 and stays the right size all the way to powers in the millions: "+b.found+" found against "+b.expected.toFixed(1)+" for the 97s, and "+a.found+" against "+a.expected.toFixed(1)+" for the 67s. Band by band it wobbles. The 97s wobble as chance would. The 67s run rich above a power of 2,000: 37 found where about 25 were due, which chance alone gives about 1 time in 65. So the forecast has the 67s' size right but may be a touch low for them. None of the "+(a.found+b.found)+" primes falls on a power the sieve had ruled out.";
})();

/* ---------- 2. the cousins ---------- */
(function(){
  const c=D.h2,svg=$("#sc2"),NS="http://www.w3.org/2000/svg";
  const mk=(t,at)=>{const e=document.createElementNS(NS,t);for(const k in at)e.setAttribute(k,at[k]);svg.appendChild(e);return e;};
  const mx=50,x0=44,y0=380,w=360,ht=360,X=v=>x0+v/mx*w,Y=v=>y0-v/mx*ht;
  mk("line",{class:"ax",x1:x0,y1:y0,x2:x0+w,y2:y0});mk("line",{class:"ax",x1:x0,y1:y0,x2:x0,y2:y0-ht});
  mk("line",{class:"diag",x1:X(0),y1:Y(0),x2:X(mx),y2:Y(mx)});
  [0,10,20,30,40,50].forEach(v=>{
    const a=mk("text",{x:X(v),y:y0+16,"text-anchor":"middle"});a.textContent=v;
    const b=mk("text",{x:x0-8,y:Y(v)+4,"text-anchor":"end"});b.textContent=v;
  });
  const t1=mk("text",{x:x0+w/2,y:y0+34,"text-anchor":"middle"});t1.textContent="primes forecast";
  const t2=mk("text",{x:12,y:y0-ht/2,"text-anchor":"middle",transform:"rotate(-90 12 "+(y0-ht/2)+")"});t2.textContent="primes found";
  c.points.forEach((p,i)=>{
    const dot=mk("circle",{cx:X(Math.min(mx,p[0])).toFixed(1),cy:Y(Math.min(mx,p[1])).toFixed(1),r:2.4});
    const t=document.createElementNS(NS,"title");t.textContent="plus "+(2*i+1)+": forecast "+p[0]+", found "+p[1];dot.appendChild(t);
  });
  const me=c.points[1],star=mk("circle",{class:"me",cx:X(me[0]).toFixed(1),cy:Y(me[1]).toFixed(1),r:5});
  const tt=document.createElementNS(NS,"title");tt.textContent="The 67s (plus 3): forecast "+me[0]+", found "+me[1];star.appendChild(tt);
  svg.setAttribute("aria-label","Scatter of "+c.cousins+" cousin families: primes forecast against primes found. The points follow the diagonal. The 67s are marked.");
  const tb=$("#t2"),names=["Richest tenth","2nd tenth","3rd tenth","4th tenth","5th tenth","6th tenth","7th tenth","8th tenth","9th tenth","Poorest tenth"];
  c.tenths.forEach((t,i)=>{const tr=h("tr",null,null,tb);h("th",null,names[i],tr);h("td",null,t.forecast.toFixed(1),tr);h("td",null,t.found.toFixed(1),tr);});
  $("#n2").textContent="Each dot is one cousin: a power of two plus an odd number from 1 to "+(2*c.cousins-1)+". Across is the forecast made from primes under "+fmt(c.sieve)+" alone. Up is what a real search found between powers 40 and "+fmt(c.top_power)+". The dashed line is a perfect forecast and the larger dot is the 67s. The table averages each tenth of the families.";
  $("#c2").textContent="In total the formula forecast "+fmt(Math.round(c.total_forecast))+" primes across the "+fmt(c.cousins)+" families and the search found "+fmt(c.total_found)+". Family by family the link between forecast and count is "+c.corr.toFixed(2)+", where 1 is perfect. Prime counts scatter by chance even around a perfect forecast, and that scatter alone would hold the link to about "+c.best_possible.toFixed(2)+". So there's nothing left for a better formula to explain.";
  const top=c.top.slice(0,4).map(t=>"plus "+fmt(t.c)+" ("+t.found+" primes)").join(", "),m=c.named["3"],last=c.bottom[c.bottom.length-1];
  $("#m2").textContent="The 67s rank "+m.rank+" out of "+fmt(c.cousins)+". The richest are "+top+". Every one of those added numbers is a multiple of 15. The poorest is plus "+last.c+", with "+(last.found||"no")+" primes, because small primes kill nearly all of its powers.";
})();

/* ---------- 3. the learning machine ---------- */
(function(){
  const tb=$("#t3"),R=D.h3.rows;
  const say=["Reads 90 digit facts in fifteen bases","Knows only whether a prime up to 17 divides it","The same, with primes up to 97","The same, with primes up to 997","The machine again, this time handed the remainders too","What the digits add once the sieve has done its part"];
  R.forEach((r,i)=>{const tr=h("tr",null,null,tb);h("th",null,r.name,tr);h("td","nums",r.auc.toFixed(3),tr);h("td",null,say[i]||"",tr);});
})();

/* ---------- 4. the next prime ---------- */
(function(){
  const tb=$("#t4");
  D.h4.bands.forEach(b=>{
    const tr=h("tr",null,null,tb);h("th",null,fmt(b.lo)+" and "+fmt(b.hi),tr);
    h("td",null,b.mean_gap.toFixed(1),tr);h("td",null,pct(b.gap["10"][1]),tr);
    ["10","30","210","2310"].forEach(m=>h("td",null,pct(b.gap[m][0]),tr));
  });
})();

/* ---------- 5. the greedy family ---------- */
(function(){
  const g=D.h5,tb=$("#t5");
  $("#eq5").textContent="primes among the first N rows  ≈  N ÷ log2(0.35 × N)        bits added per step  ≈  log2(0.35 × row)";
  g.marks.forEach(m=>{const tr=h("tr",null,null,tb);h("th",null,fmt(m.rows),tr);h("td",null,fmt(m.primes),tr);h("td",null,fmt(Math.round(m.predicted)),tr);h("td",null,String(m.sixty7),tr);});
  $("#n5").textContent="It begins "+g.first.slice(0,9).map(fmt).join(", ")+". In bits: "+g.start.slice(0,48)+"... Grown to "+fmt(g.top)+" bits it has "+fmt(g.primes)+" primes, found with "+fmt(g.tests)+" primality tests. The formula column adds up one prime per log2(0.35 × row) rows.";
  const b=g.bands.filter(x=>[100,1000,3000].includes(x.lo));
  $("#c5").textContent="A number with n bits is prime about once in every 0.35 × n odd tries, so about log2(0.35 × n) bits have to be added each time. "+b.map(x=>"Between rows "+fmt(x.lo)+" and "+fmt(x.hi)+" the family added "+x.mean_added.toFixed(1)+" bits a step where the formula says "+x.predicted.toFixed(1)).join(". ")+". It runs a touch under the formula because it stops at the first prime it meets.";
})();

/* ---------- 6. the mirror ---------- */
(function(){
  const m=D.h6,box=$("#h60");
  m.hours.forEach((k,i)=>{const s=h("span",k==="both"?"both":k==="67s"?"a":k==="97s"?"b":null,String(i),box);s.title="Row "+i+" on the clock: "+(k==="neither"?"neither family can be prime":k==="both"?"both families can be prime":"only the "+k+" can be prime");});
  box.setAttribute("aria-label","Sixty hours by row number. Both families live on "+m.count.both+", only the 67s on "+m.count["67s"]+", only the 97s on "+m.count["97s"]+", neither on "+m.count.neither+".");
  $("#c6a").textContent="A small prime divides a 67s number when 2 to the power k leaves a certain remainder. It divides a 97s number when 2 to the power minus k leaves that same remainder. So take the 67s' live hours, count them anticlockwise instead of clockwise, and you get the 97s' live hours exactly. I checked: all "+m.mirror_clock_hours+" match.";
  const t=m.backwards[m.backwards.length-1];
  $("#c6b").textContent="Among all "+t.bits+"-bit odd numbers, "+pct(t.share)+" are prime. Among those whose backwards twin is prime, "+pct(t.twin_share)+" are. The reason is the number 3: if a number doesn't divide by 3, its backwards twin doesn't either. That accounts for almost all of the lift. It's the sieve again, not a new link.";
  $("#n6").textContent="Hours are the row number divided by 60, remainder kept. Both families can be prime on only "+m.count.both+" hours, the 67s alone on "+m.count["67s"]+", the 97s alone on "+m.count["97s"]+", and "+m.count.neither+" hours are dead for both. Of the known primes, "+m.known_by_kind["67s"].both+" of the 67s' and "+m.known_by_kind["97s"].both+" of the 97s' sit on the shared hours.";
  $("#c6c").textContent="Leaving out the shared 3 and 7, both families are prime together on rows "+m.both_prime_rows.join(", ")+". The forecast for more of them after row 68, all the way to row 2.2 million, was "+m.both_expected["rows 69 to 2.2 million"].toFixed(2)+", and there are none. Past that the odds of ever seeing another are about 1 in "+fmt(Math.round(1/m.later_odds/1000)*1000)+". Two rare things landing on the same row gets rarer much faster than either alone.";
})();
})();
