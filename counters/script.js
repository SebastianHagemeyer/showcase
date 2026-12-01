(function(){
"use strict";
const $=s=>document.querySelector(s);
const fmt=n=>n.toLocaleString("en-US");
const N=100000;
// a plain sieve for the primes up to N
const TOP=1300000,comp=new Uint8Array(TOP+1),PR=[];
for(let i=2;i<=TOP;i++){if(!comp[i]){PR.push(i);for(let j=i*i;j<=TOP;j+=i)comp[j]=1;}}
const isP=n=>n>1&&n<=TOP&&!comp[n];
const FIB=[1,2];while(FIB.length<40)FIB.push(FIB[FIB.length-1]+FIB[FIB.length-2]);

// A counter is its lane tops, listed from the right. "forever" repeats them leftwards. "primes" uses 1, 2, 4, 6, 10...
function make(def){
  const rule=def.primes?(i=>PR[i]-1):def.rule||null;
  const right=rule?null:def.tops.slice().reverse();
  const top=rule||(i=>def.forever?right[i%right.length]:(i<right.length?right[i]:null));
  const endless=!!(def.forever||rule);
  const lanesFor=max=>{if(!endless)return right.length;let v=1,i=0;while(v<=max){v*=top(i)+1;i++;}return Math.max(i,rule?3:right.length);};
  let cycle=null;
  if(!endless){cycle=1n;right.forEach(t=>{cycle*=BigInt(t+1);});}
  function digits(n,lanes){const d=new Array(lanes);for(let i=0;i<lanes;i++){const b=top(i)+1;d[i]=n%b;n=Math.floor(n/b);}return d;}
  function seen(lanes){const s=new Set();for(let i=0;i<lanes;i++){let b=top(i)+1;for(const p of PR){if(p*p>b)break;while(b%p===0){s.add(p);b/=p;}}if(b>1)s.add(b);}return [...s].sort((a,b)=>a-b);}
  return {def,top,endless,lanesFor,cycle,digits,seen};
}
const PRESETS=[
  {label:"4 2 1",tops:[4,2,1]},
  {label:"9 6 3 (3 6 9 from the right)",tops:[9,6,3]},
  {label:"3 6 9",tops:[3,6,9]},
  {label:"...8 4 2 1 for ever",tops:[8,4,2,1],forever:true},
  {label:"...9 6 3 for ever",tops:[9,6,3],forever:true},
  {label:"1 8 4 2 1 8 4 2 1 8 4 2 1",tops:[1,8,4,2,1,8,4,2,1,8,4,2,1]},
  {label:"...10 6 4 2 1 (primes, for ever)",primes:true,tops:[10,6,4,2,1]},
  {label:"...8 5 3 2 1 (Fibonacci tops)",rule:i=>FIB[i],tops:[8,5,3,2,1]},
  {label:"...7 5 3 2 (the primes as tops)",rule:i=>PR[i],tops:[7,5,3,2]},
  {label:"...11 13 8 4 (8 4 2 1 plus 9 6 3)",rule:i=>[1,2,4,8][i%4]+[3,6,9][i%3],tops:[11,13,8,4]},
  {label:"...5 5 5 (base 6)",tops:[5],forever:true},
  {label:"...6 6 6 (base 7)",tops:[6],forever:true}
];

function lanesHTML(d){let lead=true,h='<span class="lanes">';for(let i=d.length-1;i>=0;i--){if(d[i]!==0||i===0)lead=false;h+='<span'+(lead?' class="z"':'')+'>'+d[i]+'</span>';}return h+'</span>';}
function lampsHTML(bits,kind,label){let h='<span class="lamps" role="img" aria-label="'+label+'">';for(let i=bits.length-1;i>=0;i--)h+='<i class="lamp '+kind+(bits[i]?' on':'')+'"></i>';return h+'</span>';}
const maskBits=(m,lanes)=>{const b=[];for(let i=0;i<lanes;i++)b.push((m>>i)&1);return b;};
const say=bits=>bits.slice().reverse().join(" ");

function study(C){
  const lanes=C.lanesFor(N),seen=C.seen(lanes);
  const og=new Map(),gg=new Map();let allowed=0,primes=0;
  const bump=(M,k,isPrime)=>{let e=M.get(k);if(!e){e=[0,0];M.set(k,e);}e[0]++;if(isPrime)e[1]++;};
  for(let n=2;n<=N;n++){
    let ok=true;for(const p of seen){if(n%p===0){ok=false;break;}}
    if(!ok)continue;
    const d=C.digits(n,lanes);let o=0,g=0;
    for(let i=0;i<lanes;i++){if(d[i]!==0)g|=1<<i;if(d[i]===C.top(i))o|=1<<i;}
    const pr=isP(n);allowed++;if(pr)primes++;
    bump(og,o,pr);bump(gg,g,pr);
  }
  let live=1;seen.forEach(p=>{live*=1-1/p;});
  // biggest disagreement between the two share columns, in percentage points
  let gap=0;[og,gg].forEach(M=>M.forEach(e=>{gap=Math.max(gap,Math.abs(e[1]/primes-e[0]/allowed)*100);}));
  const all=(1<<lanes)-1,full=og.get(all)||[0,0];
  return {lanes,seen,og,gg,allowed,primes,live,gap,full};
}

let CUR=null,CURS=null;
const factor=n=>{const f=[];let m=n;for(const p of PR){if(p*p>m)break;while(m%p===0){f.push(p);m/=p;}}if(m>1)f.push(m);return f.join(" × ");};
function ruleDraw(){
  if(!CUR)return;
  const C=CUR,G=Math.max(0,Math.floor(Number($("#ruleG").value)||0)),O=Math.max(0,Math.floor(Number($("#ruleO").value)||0));
  const lanes=C.lanesFor(N);let kept=0,pr=0,run=0,broken=false,miss=0;const first=[];
  for(let n=2;n<=N;n++){
    const d=C.digits(n,lanes);let g=0,o=0;
    for(let i=0;i<lanes;i++){if(d[i]!==0)g++;if(d[i]===C.top(i))o++;}
    if(g<G||o<O)continue;
    kept++;const p=isP(n);if(p)pr++;
    if(!broken){if(p)run++;else{broken=true;miss=n;}}
    if(first.length<16)first.push(n);
  }
  const box=$("#ruleFirst");box.textContent="";
  if(!kept){box.textContent="No number up to 100,000 has that many lamps lit on this counter.";$("#ruleSay").textContent="";return;}
  box.appendChild(document.createTextNode("Kept numbers start: "));
  first.forEach((n,i)=>{const e=document.createElement(isP(n)?"b":"span");e.textContent=n;if(!isP(n))e.className="muted";box.appendChild(e);if(i<first.length-1)box.appendChild(document.createTextNode(", "));});
  box.appendChild(document.createTextNode(". Primes are in bold."));
  $("#ruleSay").textContent="It starts with "+run+" prime"+(run===1?"":"s")+" in a row"+(miss?", then lets in "+fmt(miss)+", which is "+factor(miss):"")+". Up to 100,000 it keeps "+fmt(kept)+" numbers and "+(pr/kept*100).toFixed(1)+"% of them are prime. For comparison, 9.6% of all numbers that size are prime, and "+(CURS.primes/CURS.allowed*100).toFixed(1)+"% of the numbers this counter can't rule out.";
}
["#ruleG","#ruleO"].forEach(q=>$(q).addEventListener("input",ruleDraw));
function draw(def){
  const C=make(def),S=study(C);CUR=C;CURS=S;
  const rows=C.endless?400:Number(C.cycle<400n?C.cycle:400n);
  const lanes=C.endless?C.lanesFor(rows-1):C.lanesFor(0);
  // the count
  let h="";
  for(let n=0;n<rows;n++){
    const d=C.digits(n,lanes),g=d.map(x=>x?1:0),o=d.map((x,i)=>x===C.top(i)?1:0),p=isP(n);
    h+='<tr'+(p?' class="isp"':'')+'><th>'+n+'</th><td>'+lanesHTML(d)+'</td><td>'+lampsHTML(g,"g","not empty: "+say(g))+'</td><td>'+lampsHTML(o,"o","full: "+say(o))+'</td><td>'+(p?'<span class="pm">prime</span>':'')+'</td></tr>';
  }
  $("#countRows").innerHTML=h;
  const sizes=[];for(let i=0;i<Math.min(S.lanes,8);i++)sizes.push(C.top(i)+1);
  $("#cInfo").textContent="From the right, the lanes hold "+sizes.join(", ")+(S.lanes>8||C.endless?" and so on":"")+" values. "+(C.endless?"It never runs out of lanes, so it never repeats.":"One full turn is "+fmt(Number(C.cycle))+" numbers, then it starts again.")+" It can see the prime"+(S.seen.length>1?"s ":" ")+S.seen.join(", ")+", which leaves "+(S.live*100).toFixed(1)+"% of numbers standing.";
  $("#countNote").textContent="Showing the first "+fmt(rows)+" steps."+(C.endless?"":" A finite counter wraps round after its full turn.");
  // the primes
  $("#pInfo").textContent="Up to 100,000 there are "+fmt(S.allowed)+" numbers this counter can't rule out, and "+fmt(S.primes)+" of them are prime. "+(C.endless?"Both tables use "+S.lanes+" lanes, enough to hold 100,000.":(Number(C.cycle)<N?"The counter wraps round many times on the way, so every pattern gets used.":"The counter doesn't finish one full turn by then, so its left-hand lanes stay low."));
  const fill=(box,M,kind,word)=>{
    const list=[...M.entries()].sort((a,b)=>b[1][1]-a[1][1]).slice(0,8);let t="";
    list.forEach(([k,e])=>{const bits=maskBits(k,S.lanes);
      t+='<tr><th>'+lampsHTML(bits,kind,word+": "+say(bits))+'</th><td>'+fmt(e[1])+'</td><td>'+(e[1]/S.primes*100).toFixed(1)+'%</td><td>'+(e[0]/S.allowed*100).toFixed(1)+'%</td></tr>';});
    box.innerHTML=t;
  };
  fill($("#orRows"),S.og,"o","full");fill($("#grRows"),S.gg,"g","not empty");
  $("#pFit").textContent="Across every lamp pattern, the biggest gap between the two share columns is "+S.gap.toFixed(1)+" percentage points."+(!C.endless&&Number(C.cycle)<N?" That's the size luck gives: the lamps follow the allowed numbers, not the primes.":" On a long counter the left-hand lanes track how big the number is, and smaller numbers are slightly richer in primes, so a small gap like this is expected. It isn't the lamps knowing anything.")+(!C.endless&&Number(C.cycle)<N?" Every lane full happens for "+fmt(S.full[1])+" primes.":"");
  ruleDraw();
  return S;
}

// presets and the box
const pre=$("#presets"),topsIn=$("#tops"),fv=$("#forever");
function press(b){[...pre.children].forEach(x=>x.setAttribute("aria-pressed",x===b?"true":"false"));}
PRESETS.forEach((p,i)=>{
  const b=document.createElement("button");b.type="button";b.className="btn";b.textContent=p.label;b.setAttribute("aria-pressed",i===0?"true":"false");
  b.addEventListener("click",()=>{press(b);topsIn.value=p.tops.join(" ");fv.checked=!!(p.forever||p.primes||p.rule);fv.disabled=!!(p.primes||p.rule);draw(p);});
  pre.appendChild(b);
});
function custom(){
  press(null);fv.disabled=false;
  const raw=topsIn.value.trim();
  const parts=/[\s,]/.test(raw)?raw.split(/[\s,]+/):raw.split("");
  const tops=parts.map(Number);
  if(!tops.length||tops.length>16||tops.some(t=>!(t>=1&&t<=99&&Number.isInteger(t)))){$("#cInfo").textContent="Use up to 16 lane tops, each a whole number from 1 to 99.";return;}
  draw({tops,forever:fv.checked});
}
topsIn.addEventListener("input",custom);fv.addEventListener("change",custom);

// the fixed write-ups and the comparison, worked out with the same code
const R={};
PRESETS.forEach(p=>{R[p.label]=study(make(p));});
const a=R["4 2 1"],b=R["9 6 3 (3 6 9 from the right)"],c=R["3 6 9"],e=R["...8 4 2 1 for ever"];
$("#s421").textContent="One full turn is 30 numbers and only 8 of its 30 endings can hold a prime. Every lane full means one below a multiple of 30, which holds "+fmt(a.full[1])+" of the "+fmt(a.primes)+" primes, one in eight as expected.";
$("#s963").textContent="One full turn is 280 numbers and 96 of the 280 endings stay allowed, "+(b.live*100).toFixed(1)+"%. A third of those allowed numbers are multiples of 3 that it can't spot. Every lane full holds "+fmt(b.full[1])+" primes.";
$("#s369").textContent="A prime's right-hand lane reads 1, 3, 7 or 9. The right lamp is full exactly when the number ends in 9. Every lane full (the number 279, and every 280 after it) holds "+fmt(c.full[1])+" primes.";
$("#s8421").textContent="So it leaves "+(e.live*100).toFixed(1)+"% standing, exactly the same as plain 4 2 1, however long it runs. It takes "+e.lanes+" lanes to reach 100,000.";
{
  const box=$("#cmpRows");let worst=0;
  PRESETS.forEach(p=>{
    const C=make(p),S=R[p.label],sizes=[];for(let i=0;i<Math.min(S.lanes,6);i++)sizes.push(C.top(i)+1);
    const tr=document.createElement("tr");
    [p.label,sizes.join(", ")+(S.lanes>6||C.endless?", ...":""),C.endless?"never":fmt(Number(C.cycle)),S.seen.join(", "),(S.live*100).toFixed(1)+"%"].forEach((t,i)=>{const el=document.createElement(i?"td":"th");el.textContent=t;tr.appendChild(el);});
    box.appendChild(tr);
    if(!C.endless&&Number(C.cycle)<N)worst=Math.max(worst,S.gap);
  });
  $("#cmpSay").textContent="On the short counters here (4 2 1, 9 6 3 and 3 6 9), the share of primes on each lamp pattern stays within "+worst.toFixed(1)+" percentage points of the share of all allowed numbers. No pattern is favoured beyond what the lanes already rule out.";
}
{
  const say=(id,label,extra)=>{const C=make(PRESETS.find(p=>p.label===label)),S=R[label],sizes=[];for(let i=0;i<S.lanes;i++)sizes.push(C.top(i)+1);
    $(id).textContent="From the right its lanes hold "+sizes.join(", ")+" values. It sees "+S.seen.join(", ")+" and leaves "+(S.live*100).toFixed(1)+"% standing. "+extra;};
  say("#sfib","...8 5 3 2 1 (Fibonacci tops)","It keeps finding new primes as it grows, but slowly, and it never sees 5 in its first seven lanes.");
  say("#spt","...7 5 3 2 (the primes as tops)","A lane with a prime as its top holds one more than a prime, so it's the wrong size to see that prime. The primes work as lane sizes, not as tops.");
  say("#ssum","...11 13 8 4 (8 4 2 1 plus 9 6 3)","Adding the tops makes new lane sizes. The first three (5, 9 and 14) happen to cover 2, 3, 5 and 7, as good as four lanes of the primes counter. The lanes after that add nothing new up to 100,000.");
}

// ---- reading the lamps as a binary number ----
function lampNumber(C,n,which){
  // finite counters wrap; endless ones use as many lanes as n needs
  let lanes=C.endless?0:C.lanesFor(0),v=0,i=0,m=n;
  if(C.endless){while(m>0){const b=C.top(i)+1,d=m%b;m=Math.floor(m/b);const on=which[0]==="g"||which==="ig"?d!==0:d===b-1;if(on)v+=Math.pow(2,i);i++;}lanes=i;}
  else{for(i=0;i<lanes;i++){const b=C.top(i)+1,d=m%b;m=Math.floor(m/b);const on=which==="g"||which==="ig"?d!==0:d===b-1;if(on)v+=Math.pow(2,i);}}
  if(which==="ig"||which==="io")v=Math.pow(2,lanes)-1-v;
  return v;
}
function lampsOf(C,n){
  let g=0,o=0,i=0,m=n;const fixed=C.endless?-1:C.lanesFor(0);
  while(C.endless?m>0:i<fixed){const b=C.top(i)+1,d=m%b;m=Math.floor(m/b);if(d!==0)g+=Math.pow(2,i);if(d===b-1)o+=Math.pow(2,i);i++;}
  return {g,o,L:i};
}
const pickLamp=(x,which)=>which==="g"?x.g:which==="o"?x.o:Math.pow(2,x.L)-1-(which==="ig"?x.g:x.o);
const COMBINE={
  add:(a,b)=>a+b,
  ab:(a,b)=>a-b,
  ba:(a,b)=>b-a,
  xor:(a,b)=>a^b,
  and:(a,b)=>a&b,
  or:(a,b)=>a|b,
  ifab:(a,b,la,lb)=>(Math.pow(2,Math.max(la,lb))-1-a)|b,
  ifba:(a,b,la,lb)=>(Math.pow(2,Math.max(la,lb))-1-b)|a,
  stackab:(a,b,la,lb)=>a*Math.pow(2,lb)+b,
  stackba:(a,b,la,lb)=>b*Math.pow(2,la)+a
};
function isPrimeAny(v){v=Math.abs(v);if(v<=TOP)return isP(v);if(v%2===0)return false;for(const p of PR){if(p*p>v)return true;if(v%p===0)return false;}return true;}
const selA=$("#mixA"),selB=$("#mixB"),lampA=$("#lampA"),lampB=$("#lampB"),how=$("#mixHow");
PRESETS.forEach((p,i)=>{[selA,selB].forEach(s=>{const o=document.createElement("option");o.value=i;o.textContent=p.label;s.appendChild(o);});});
{const o=document.createElement("option");o.value=-1;o.textContent="nothing (one counter only)";selB.insertBefore(o,selB.firstChild);}
selA.value=3;selB.value=4;
const LNAME={g:"green",o:"orange",ig:"inverted green",io:"inverted orange"};
function mixDraw(){
  const A=make(PRESETS[+selA.value]),B=+selB.value<0?null:make(PRESETS[+selB.value]),la=lampA.value,lb=lampB.value,op=COMBINE[how.value];
  lampB.disabled=how.disabled=!B;
  const val=n=>{const x=lampsOf(A,n),a=pickLamp(x,la);if(!B)return a;const y=lampsOf(B,n);return op(a,pickLamp(y,lb),x.L,y.L);};
  let max=0,min=0,primes=0,odd=0,match=[];const vals=new Array(N+1);
  for(let n=1;n<=N;n++){const v=val(n);vals[n]=v;if(v>max)max=v;if(v<min)min=v;if(isPrimeAny(v))primes++;if(v%2)odd++;if(v===PR[n-1])match.push(n);}
  let h="";
  for(let n=1;n<=200;n++){const v=vals[n],a=lampNumber(A,n,la),b=B?lampNumber(B,n,lb):null;
    h+='<tr'+(isPrimeAny(v)?' class="isp"':'')+'><th>'+n+'</th><td>'+a+'</td><td>'+(B?b:"")+'</td><td>'+v+'</td><td>'+(isPrimeAny(v)?'<span class="pm">prime</span>':'')+'</td><td>'+PR[n-1]+'</td></tr>';}
  $("#mixRows").innerHTML=h;
  let oddP=0,oddAll=0;const cap=Math.min(Math.max(max,-min),TOP);for(let x=1;x<=cap;x+=2){oddAll++;if(isP(x))oddP++;}
  const guess=oddAll?odd/N*oddP/oddAll*100:0;
  $("#mixSay").textContent="Feeding in every count from 1 to "+fmt(N)+": the biggest lamp number is "+fmt(max)+(min<0?" and the lowest is "+fmt(min):"")+", while the "+fmt(N)+"th prime is "+fmt(PR[N-1])+". The lamp number equals the nth prime "+(match.length?"only at n = "+match.slice(0,6).join(", ")+(match.length>6?" and "+(match.length-6)+" more":""):"at no n at all")+".";
  $("#mixPrime").textContent=(primes/N*100).toFixed(1)+"% of the lamp numbers are prime. They're odd "+(odd/N*100).toFixed(0)+"% of the time and never bigger than "+fmt(Math.max(max,-min))+", and odd numbers that small are prime "+(oddAll?(oddP/oddAll*100).toFixed(0):0)+"% of the time. That alone predicts about "+guess.toFixed(1)+"%.";
  // steps to make each prime, for counter A's own lamps
  const pv=[1];for(let i=0;i<20;i++)pv.push(pv[i]*(A.top(A.endless?i:Math.min(i,A.lanesFor(0)-1))+1));
  let t="";const lanesA=A.endless?99:A.lanesFor(0);
  PR.slice(0,14).forEach(p=>{const bits=p.toString(2);let g=0,o=0,fits=bits.length<=lanesA;
    for(let i=0;i<bits.length&&fits;i++){if((p>>i)&1){g+=pv[i];o+=pv[i]*A.top(i);}}
    t+='<tr><th>'+p+'</th><td>'+bits+'</td><td>'+(fits?fmt(g):"can't: too few lanes")+'</td><td>'+(fits?fmt(o):"")+'</td></tr>';});
  $("#stepRows").innerHTML=t;
  $("#stepSay").textContent="For "+PRESETS[+selA.value].label+", a 1 in each lane is worth "+pv.slice(0,7).map(fmt).join(", ")+" steps, reading from the right. To light the green lamps in the shape of a prime, add up the worth of the lanes where the prime has a 1 in binary.";
}
[selA,selB,lampA,lampB,how].forEach(e=>e.addEventListener("change",mixDraw));mixDraw();
// ---- base 6 and base 7 side by side ----
{
  const B6=make(PRESETS.find(p=>p.label==="...5 5 5 (base 6)")),B7=make(PRESETS.find(p=>p.label==="...6 6 6 (base 7)"));
  let h="";
  for(let n=0;n<=48;n++){
    const s6=n.toString(6),s7=n.toString(7),read=parseInt(s6,7);
    const g=lampNumber(B6,n,"g")+lampNumber(B7,n,"g"),o=lampNumber(B6,n,"o")+lampNumber(B7,n,"o");
    h+='<tr'+(isP(n)?' class="isp"':'')+'><th>'+n+'</th><td>'+s6+'</td><td>'+s7+'</td><td>'+lampNumber(B6,n,"g")+' + '+lampNumber(B7,n,"g")+' = '+g+'</td><td>'+lampNumber(B6,n,"o")+' + '+lampNumber(B7,n,"o")+' = '+o+'</td><td>'+read+(isP(read)?' <span class="pm">prime</span>':'')+'</td></tr>';
  }
  $("#b67Rows").innerHTML=h;
  const T6=[],T7=[];for(let n=0;n<=N;n++){T6.push(lampsOf(B6,n));T7.push(lampsOf(B7,n));}
  const OPS=[["add","added"],["ab","6 minus 7"],["ba","7 minus 6"],["xor","xor (lit in one, not both)"],["and","and (lit in both)"],["or","or (lit in either)"],["ifab","if 6 is lit, 7 must be"],["ifba","if 7 is lit, 6 must be"],["stackab","6 above 7"],["stackba","7 above 6"]];
  const stats={};
  [["g","#opsG"],["o","#opsO"]].forEach(([w,box])=>{
    let t="";stats[w]={};
    OPS.forEach(([k,label])=>{
      const f=COMBINE[k],seen=new Set();let pc=0,mn=Infinity,mx=-Infinity,first=[],zero=0,neg=0;
      for(let n=1;n<=N;n++){const v=f(T6[n][w],T7[n][w],T6[n].L,T7[n].L);seen.add(v);if(isPrimeAny(v))pc++;if(v<mn)mn=v;if(v>mx)mx=v;if(v===0)zero++;if(v<0)neg++;if(n<=12)first.push(v);}
      let can=0,all=0;for(let x=2;x<=mx;x++){if(isP(x)){all++;if(seen.has(x))can++;}}
      stats[w][k]={pc:pc/N,zero:zero/N,neg:neg/N,size:seen.size,mn,mx,can,all};
      t+='<tr><th>'+label+'</th><td>'+first.join(", ")+'</td><td>'+fmt(seen.size)+'</td><td>'+fmt(mn)+' to '+fmt(mx)+'</td><td>'+(pc/N*100).toFixed(1)+'%</td><td>'+fmt(can)+' of '+fmt(all)+'</td></tr>';
    });
    $(box).innerHTML=t;
  });
  const G=stats.g,O=stats.o;
  $("#opsOr").textContent="Lit-in-either on the green lamps gives a prime "+(G.or.pc*100).toFixed(0)+"% of the time, the highest of any mix. But look at what it makes: nearly always every lamp lit, which is 3, 7, 15, 31, 63 or 127, one less than a power of two. Four of those six are prime, and counts up to 100,000 spend most of their time on 127. Stop at a different count and the share swings wildly.";
  $("#opsMinus").textContent="Subtracting goes below zero: 6 minus 7 is negative "+(G.ab.neg*100).toFixed(0)+"% of the time on green, and 7 minus 6 is negative "+(G.ba.neg*100).toFixed(0)+"%. The two are the same numbers with the sign flipped. Counting a negative as prime when its size is prime, both come to "+(G.ab.pc*100).toFixed(0)+"%.";
  $("#opsAnd").textContent="Lit-in-both on the orange lamps is 0 for "+(O.and.zero*100).toFixed(0)+"% of counts, because both counters rarely have the same lane full at once. On green it's the other way round: lanes are rarely empty, so most lamps stay lit.";
  $("#opsStack").textContent="Putting one row of lamps above the other makes the biggest numbers, up to "+fmt(G.stackab.mx)+" on green. It reaches "+G.stackab.can+" of the "+fmt(G.stackab.all)+" primes below that, where adding reaches all "+G.add.all+" below its top of "+G.add.mx+".";
  // primes in, primes out, against numbers with no small factor
  let pin=0,pout=0,cin=0,cout=0;const by=[[0,0],[0,0],[0,0],[0,0],[0,0]];
  for(let n=8;n<N;n++){
    if(n%2===0||n%3===0)continue;
    const r=parseInt(n.toString(6),7),rp=isP(r);
    by[n%5][0]++;if(rp)by[n%5][1]++;
    if(isP(n)){pin++;if(rp)pout++;}else if(n%5&&n%7){cin++;if(rp)cout++;}
  }
  $("#b67Say").textContent="Feed in the "+fmt(pin)+" primes from 11 up to 100,000 and "+(pout/pin*100).toFixed(1)+"% of the readings are prime. Feed in the non-primes that have no factor of 2, 3, 5 or 7 and it's "+(cout/cin*100).toFixed(1)+"%. So a prime going in doesn't make a prime coming out any likelier.";
  $("#b67Five").textContent="Among counts with no factor of 2 or 3: a multiple of 5 gives a prime reading "+(by[0][1]/by[0][0]*100).toFixed(1)+"% of the time, but a count that's 2 or 3 more than a multiple of 5 gives one "+(by[2][1]/by[2][0]*100).toFixed(1)+"% of the time. The reason is the digit sum. Adding the base 6 digits gives the count's remainder by 5, and the same sum gives the reading's remainder by 6. At this size the digit sums bunch around 15, so the two are tied together. It should fade as numbers get longer, though I only ran it to 100,000.";
}
// ---- a family's clues as lanes with one slot switched off ----
{
  const K67=[1,2,3,4,6,7,12,15,16,18,28,30,55,67,84,228,390,784,1110,1704,2008,2139,2191,2367,2370,4002,4060,4062,4552,5547,8739,17187,17220,17934,20724,22732,25927,31854,33028,35754,38244,39796,40347,55456,58312,122550,205962,235326,363120,479844,685578,742452,1213815,1434400,1594947,1875552,1940812,2205444];
  const K97=[1,2,5,6,8,12,18,30,36,41,66,189,201,209,276,353,408,438,534,2208,2816,3168,3189,3912,20909,34350,42294,42665,44685,48150,54792,55182,59973,80190,157169,213321,303093,362765,382449,709968,801978,916773,1832496,2145353,2291610,2478785,5082306,7033641,10829346,16408818];
  // lanes for the family A * 2^k + C: [prime, cycle, switched-off slot or -1]
  function lanesOfFamily(A,C,limit){
    const L=[];
    for(const q of PR){
      if(q>=limit)break;if(q===2||A%q===0)continue;
      let inv=1;while((A*inv)%q!==1)inv++;
      const target=((-C*inv)%q+q*C)%q;let x=1,m=0,r=-1;
      do{if(x===target&&r<0)r=m;x=x*2%q;m++;}while(x!==1);
      L.push([q,m,target===0?-1:r]);
    }
    return L;
  }
  const pick=$("#famPick"),cIn=$("#famC"),kIn=$("#famK");
  function famDraw(){
    const custom=pick.value==="c";cIn.hidden=$("#famCLab").hidden=!custom;
    let A=1,C=3,known=K67,name="the 67s";
    if(pick.value==="97"){A=3;C=1;known=K97;name="the 97s";}
    if(custom){C=Math.floor(Number(cIn.value));known=null;name="2 to the power, plus "+C;if(!(C>=1&&C<=9999&&C%2===1)){$("#famSay").textContent="Pick an odd number from 1 to 9,999.";return;}}
    const k=Math.floor(Number(kIn.value));
    if(!(k>=1&&k<=1e8)){$("#famSay").textContent="Pick a power from 1 to 100,000,000.";return;}
    const L=lanesOfFamily(A,C,3000);
    let h="";const hits=[];
    L.forEach(([q,m,r])=>{const at=k%m,dead=r>=0&&at===r;if(dead)hits.push(q);
      if(q<100)h+='<tr'+(dead?' class="isp"':'')+'><th>'+q+'</th><td>'+m+'</td><td>'+(r<0?"none":r)+'</td><td>'+at+'</td><td>'+(dead?'<span class="pm">off: divides by '+q+'</span>':(r<0?'<span class="pm">never divides</span>':''))+'</td></tr>';});
    $("#famRows").innerHTML=h;
    // survivors among the first 60,000 powers, lane by lane
    const KM=60000,alive=new Uint8Array(KM+1).fill(1);const marks=[8,14,100,1000,3000],surv={};let mi=0;
    const count=()=>{let c=0;for(let i=60;i<=KM;i++)c+=alive[i];return c/(KM-59)*100;};
    L.forEach(([q,m,r])=>{while(mi<marks.length&&q>marks[mi]){surv[marks[mi]]=count();mi++;}if(r>=0)for(let i=r;i<=KM;i+=m)alive[i]=0;});
    while(mi<marks.length){surv[marks[mi]]=count();mi++;}
    const never=L.filter(x=>x[2]<0).map(x=>x[0]);
    const small=hits.length&&A*Math.pow(2,Math.min(k,40))+C===hits[0]&&k<40;
    $("#famSay").textContent="Power "+fmt(k)+" in "+name+": "+(hits.length&&!small?"switched off. It sits on the off slot of lane "+hits.slice(0,4).join(" and lane ")+(hits.length>4?" and more":"")+", so the number divides by "+(hits.length>1?"those primes":"that prime")+".":"it passes every lane up to 3,000.")+(known?(known.includes(k)?" It is one of the known primes.":(hits.length?"":" It isn't one of the known primes, though: passing the lanes is needed, not enough.")):"");
    $("#famNever").textContent="For "+name+", the primes under 200 that can never divide any member are "+never.filter(q=>q<200).join(", ")+". Their lanes have no switched-off slot at all. Under 3,000 that's "+never.length+" of the "+L.length+" primes, "+(never.length/L.length*100).toFixed(0)+"%.";
    $("#famSurv").textContent="Share of powers still alive for "+name+": "+surv[8].toFixed(1)+"% after the lanes for 5 and 7, "+surv[14].toFixed(1)+"% after 11 and 13, "+surv[100].toFixed(1)+"% after every lane up to 100, "+surv[1000].toFixed(1)+"% up to 1,000 and "+surv[3000].toFixed(1)+"% up to 3,000. Each lane added rules out less than the one before.";
  }
  [pick,cIn,kIn].forEach(e=>e.addEventListener("input",famDraw));famDraw();
}
// ---- twins and carries, two counters together ----
{
  let tw=0,all5=true,tri=0,quad=0;
  for(let p=5;p<N;p++){if(isP(p)&&isP(p+2)){tw++;if(p%6!==5)all5=false;if(p%30===29)tri++;if(p%210===209)quad++;}}
  const dbl=Math.floor((N-5)/6)+1;
  $("#twinSay").textContent="A double carry is a step where the two right-hand lanes of 4 2 1 are both full and roll over together. It happens when the number is one below a multiple of 6. "+(all5?"All ":"Not all ")+fmt(tw)+" pairs of twin primes below 100,000 (past 3 and 5) have their smaller prime on that step and their larger one two steps on, just after the carry. "+fmt(tri)+" of the pairs sit either side of a triple carry, and "+fmt(quad)+" either side of a four-lane carry on the primes counter. It doesn't work backwards: only "+(tw/dbl*100).toFixed(1)+"% of double carries have a twin pair around them.";
  const sh=f=>{let k=0,p=0;for(let n=2;n<=N;n++){if(f(n)){k++;if(isP(n))p++;}}return [k,p/k*100];};
  const g=(a,b)=>{while(b){[a,b]=[b,a%b];}return a;};
  const a=sh(n=>g(n,30)===1),b=sh(n=>g(n,70)===1),c=sh(n=>g(n,210)===1),d=sh(n=>n%30===29&&n%280===279);
  $("#pairSay").textContent="Of the numbers 4 2 1 can't rule out, "+a[1].toFixed(1)+"% are prime. For 9 6 3 it's "+b[1].toFixed(1)+"%. Keep only the numbers that neither can rule out and it's "+c[1].toFixed(1)+"%, because between them they see 2, 3, 5 and 7. Every lamp full on both at once happens "+d[0]+" times up to 100,000 (839, 1,679 and so on) and "+d[1].toFixed(1)+"% of those are prime.";
}
draw(PRESETS[0]);
})();
