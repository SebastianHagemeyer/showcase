// The Death of Zero: the lean one length at a time, and the order the remainders come in.
(function(){
"use strict";
const D=window.DZORDER,$=id=>document.getElementById(id),NS="http://www.w3.org/2000/svg";
const fmt=n=>n.toLocaleString("en-US");
const el=(t,a,p,txt)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;if(p)p.append(e);return e;};
const CLS=["b0","b3","b6"],NAME=["leaves 0","leaves 3","leaves 6"];
const rows=D.by_length.filter(r=>r.bits>=5);
// shares can be shown out of 33 (an even share is exactly 11) or per cent
let UNIT="33";
const one=(v,d)=>UNIT==="33"?(33*v).toFixed(d==null?1:d):(100*v).toFixed(d==null?1:d)+"%";
const tri=(v,d)=>v.map(s=>one(s,d)).join(", ")+(UNIT==="33"?" of 33":"");
const named=(v,d)=>v.map((s,i)=>NAME[i]+" "+one(s,d)).join(", ")+(UNIT==="33"?" (of 33)":"");
const sh=(v,d)=>one(v,d)+(UNIT==="33"?" of 33":"");
const often=v=>UNIT==="33"?(33*v).toFixed(1)+" times in 33":(100*v).toFixed(1)+"% of the time";
const pts=d=>UNIT==="33"?(33*d).toFixed(2)+" of 33":(100*d).toFixed(2)+" points";
const at=b=>D.by_length.find(r=>r.bits===b);

/* ---------- the lean by length ---------- */
function chart(id,lo,hi,ticks,lines,dots){
  const svg=$(id).querySelector("svg"),W=900,H=300,ml=54,mr=14,mt=14,mb=40;
  svg.textContent="";svg.setAttribute("viewBox","0 0 "+W+" "+H);
  const b0=rows[0].bits,b1=rows[rows.length-1].bits,x=b=>ml+(b-b0)/(b1-b0)*(W-ml-mr),y=v=>mt+(H-mt-mb)*(1-(v-lo)/(hi-lo)),ax=el("g",{class:"ax"},svg);
  ticks.forEach(t=>{el("line",{class:"gridl",x1:ml,x2:W-mr,y1:y(t),y2:y(t)},ax);el("text",{x:ml-6,y:y(t)+4,"text-anchor":"end"},ax,UNIT==="33"?String(Math.round(33*t)):Math.round(100*t)+"%");});
  for(let b=6;b<=b1;b+=3){el("line",{class:"tick3",x1:x(b),x2:x(b),y1:mt,y2:H-mb},ax);el("text",{x:x(b),y:H-mb+16,"text-anchor":"middle"},ax,String(b));}
  el("text",{x:ml+(W-ml-mr)/2,y:H-6,"text-anchor":"middle"},ax,"length in bits (a line every 3)");
  el("line",{class:"third",x1:ml,x2:W-mr,y1:y(1/3),y2:y(1/3)},svg);
  [0,1,2].forEach(i=>{
    const p=rows.filter(r=>r[lines]).map(r=>x(r.bits).toFixed(1)+" "+y(Math.min(hi,Math.max(lo,r[lines][i]))).toFixed(1));
    el("path",{class:"ln "+CLS[i],d:"M"+p.join("L")},svg);
    if(dots)rows.filter(r=>r[dots]&&r.prime_count>=2000).forEach(r=>el("circle",{class:"dt "+CLS[i],cx:x(r.bits),cy:y(r[dots][i]),r:4},svg));
  });
  const cur=el("line",{class:"cursor",x1:0,x2:0,y1:mt,y2:H-mb,visibility:"hidden"},svg);
  const hit=el("rect",{x:ml,y:mt,width:W-ml-mr,height:H-mt-mb,fill:"transparent"},svg);
  const move=e=>{
    const r=svg.getBoundingClientRect(),px=(e.clientX-r.left)*W/r.width,b=Math.max(b0,Math.min(b1,Math.round(b0+(px-ml)/(W-ml-mr)*(b1-b0)))),row=rows.find(q=>q.bits===b);
    cur.setAttribute("x1",x(b));cur.setAttribute("x2",x(b));cur.setAttribute("visibility","visible");
    $("lenout").textContent=b+" bits. Odd multiples of 7: "+named(row.m7,2)+". Skipping the 7s forecasts: "+named(row.skip7,2)+"."+(row.primes?" The "+fmt(row.prime_count)+" primes that long: "+named(row.primes,2)+".":" No primes were counted at this length.");
  };
  hit.addEventListener("pointermove",move);hit.addEventListener("pointerdown",move);
}
function drawLength(){
  document.querySelectorAll("#unitchips button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.u===UNIT));
  const u33=UNIT==="33",k=n=>n/33;
  chart("lenm7",0,1,u33?[0,k(11),k(22),1]:[0,.25,.5,.75,1],"m7",null);
  chart("lenpr",u33?k(8):.24,u33?k(14):.42,u33?[8,9,10,11,12,13,14].map(k):[.24,.27,.30,.33,.36,.39,.42],"skip7","primes");
  $("lenout").textContent="Move along either chart."+(u33?" An even share is 11 of 33.":"");
  $("len-frac").textContent="The 55.4%, 25.0% and 19.6% in the first chart are where the running total happens to sit below two million. Length by length the multiples of 7 go "+tri(at(6).m7)+" at 6 bits, "+tri(at(12).m7)+" at 12, "+tri(at(24).m7)+" at 24 and "+tri(at(48).m7)+" at 48. They're heading for "+(u33?"11 each":"a third each")+". Only the thirds for all odd numbers are exact.";
  const cmp=D.by_length.filter(r=>r.primes&&r.bits>=18);let worst=0,wb=0;
  cmp.forEach(r=>r.primes.forEach((v,i)=>{const d=Math.abs(v-r.skip7[i]);if(d>worst){worst=d;wb=r.bits;}}));
  $("len-pr").textContent="From "+cmp[0].bits+" to "+D.bits+" bits the primes' shares are never more than "+pts(worst)+" from the forecast (the widest miss is at "+wb+" bits, where there are fewest primes). The dots sit on the lines, including where the lines cross. Past "+D.bits+" bits only the forecast is drawn.";
  const lowest=r=>r.skip7.indexOf(Math.min.apply(null,r.skip7)),top=r=>r.skip7.indexOf(Math.max.apply(null,r.skip7));
  const from=rows.filter(r=>r.bits>=8),zeroShort=from.filter(r=>lowest(r)===0).length,a3=from.filter(r=>top(r)===1).length,a6=from.filter(r=>top(r)===2).length;
  $("len-which").textContent="From 8 bits up, remainder 0 is the short one at "+(zeroShort===from.length?"every length drawn":zeroShort+" of the "+from.length+" lengths drawn")+". Which remainder is ahead keeps changing: it's 3 at "+a3+" of the lengths and 6 at "+a6+
    ". Add the lengths together, as the first chart does, and those partly cancel. That's why a lean can look smaller pooled than it is at any one length.";
  drawTable();
}

/* ---------- what comes before what ---------- */
const frac=f=>f[0]===0?"never":f[0]+"/"+f[1];
function drawTable(){
  const tb=$("ordertbl");
  tb.innerHTML="<thead><tr><th>How far apart</th><th>Same remainder</th><th>Round 0, 3, 6</th><th>Round 0, 6, 3</th><th>Neighbouring primes that far apart"+(UNIT==="33"?", of 33":"")+"</th><th>Pairs of primes</th></tr></thead>";
  const body=document.createElement("tbody");tb.append(body);
  D.gaps.forEach(g=>{const tr=document.createElement("tr");
    tr.innerHTML="<th>"+g.gap+(g.gap===2?" (the next odd number)":g.gap===14?" (the next odd multiple of 7)":"")+"</th>"+g.frac.map(f=>"<td class='mono'>"+frac(f)+"</td>").join("")+
      "<td class='mono'>"+g.primes.map(v=>one(v)).join(", ")+"</td><td class='mono'>"+fmt(g.pairs)+"</td>";body.append(tr);});
  const g14=D.gaps.find(g=>g.gap===14),g4=D.gaps.find(g=>g.gap===4);
  $("ord-m7").textContent="One odd multiple of 7 to the next is a step of 14. Over that step the remainder stays where it is "+frac(g14.frac[0])+" of the time, counted over every odd number below 2^"+D.bits+". Ordinary neighbours never stay put, so the multiples of 7 bunch up, and that bunching is what the lean is made of.";
  let worst=0;D.gaps.forEach(g=>g.primes.forEach((v,i)=>{worst=Math.max(worst,Math.abs(v-g.odd[i]));}));
  $("ord-pr").textContent="Take neighbouring primes a fixed distance apart and they follow the same fractions as any two odd numbers that far apart: twin primes never share a remainder, and primes 4 apart share one "+often(g4.primes[0])+" (4/7 is "+one(4/7)+(UNIT==="33"?" in 33":"")+"). Across the table the widest miss is "+pts(worst)+". Overall, neighbouring primes share a remainder "+often(D.primes_next[0])+", where independent draws would give "+one(D.primes_independent)+(UNIT==="33"?" in 33":"")+", and the whole difference is the gaps.";
}
(function(){
  const bin=n=>{let s=0,k=1;while(n>0){if(n%2)s+=k;n=Math.floor(n/2);k++;}return s%3;};
  const prime=n=>{if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true;};
  const PER=50,STR=4,W=900,ml=64,mr=10,RH=22,SH=3*RH+34,H=STR*SH+6,svg=$("ordermap").querySelector("svg");
  svg.setAttribute("viewBox","0 0 "+W+" "+H);
  const cw=(W-ml-mr)/PER,ax=el("g",{class:"ax"},svg);let hot=null;
  for(let s=0;s<STR;s++){
    const y0=6+s*SH,p=[];
    [0,1,2].forEach(r=>{const y=y0+r*RH+RH/2;el("line",{class:"gridl",x1:ml-6,x2:W-mr,y1:y,y2:y},ax);el("text",{x:ml-12,y:y+4,"text-anchor":"end"},ax,String(3*r));});
    for(let i=0;i<PER;i++){const n=2*(s*PER+i)+1;p.push({n:n,c:bin(n),x:ml+(i+.5)*cw});}
    el("path",{class:"om-line",d:"M"+p.map(q=>q.x.toFixed(1)+" "+(y0+q.c*RH+RH/2)).join("L")},svg);
    p.forEach(q=>{
      const c=el("circle",{class:"om "+(prime(q.n)?"pr":q.n%7===0?"m7":"odd"),cx:q.x,cy:y0+q.c*RH+RH/2,r:5.2},svg);
      if(q.n%10===1)el("text",{x:q.x,y:y0+3*RH+14,"text-anchor":"middle"},ax,String(q.n));
      const tell=()=>{if(hot)hot.classList.remove("hot");hot=c;c.classList.add("hot");
        const nx=bin(q.n+2),way=(nx-q.c+3)%3;let r=0,m=q.n;while(m%2){r++;m=Math.floor(m/2);}const ch=6-3*r*(r-1)/2;
        $("orderout").textContent=q.n+(prime(q.n)?" is prime":q.n%7===0?" is a multiple of 7":" is neither prime nor a multiple of 7")+". Its value leaves "+(3*q.c)+" by 9. In binary it ends in "+r+(r===1?" one":" ones")+", so the next odd number's value is "+(ch>=0?ch+" more":(-ch)+" less")+", and "+(q.n+2)+" leaves "+(3*nx)+": the "+(way===2?"usual way round (0, 6, 3)":"other way round (0, 3, 6)")+".";};
      c.addEventListener("pointerenter",tell);c.addEventListener("pointerdown",tell);
    });
  }
})();
[["33","out of 33"],["100","per cent"]].forEach(u=>{const b=document.createElement("button");b.type="button";b.textContent=u[1];b.dataset.u=u[0];b.addEventListener("click",()=>{UNIT=u[0];drawLength();});$("unitchips").append(b);});
drawLength();
})();
