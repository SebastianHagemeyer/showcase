(function(){
"use strict";
const $=s=>document.querySelector(s);
const fmt=n=>n.toLocaleString("en-US");
const N=100000;
// a plain sieve for the primes up to N
const comp=new Uint8Array(N+1),PR=[];
for(let i=2;i<=N;i++){if(!comp[i]){PR.push(i);for(let j=i*i;j<=N;j+=i)comp[j]=1;}}
const isP=n=>n>1&&!comp[n];

// A counter is its lane tops, listed from the right. "forever" repeats them leftwards. "primes" uses 1, 2, 4, 6, 10...
function make(def){
  const right=def.primes?null:def.tops.slice().reverse();
  const top=i=>def.primes?PR[i]-1:(def.forever?right[i%right.length]:(i<right.length?right[i]:null));
  const endless=!!(def.forever||def.primes);
  const lanesFor=max=>{if(!endless)return right.length;let v=1,i=0;while(v<=max){v*=top(i)+1;i++;}return Math.max(i,def.primes?3:right.length);};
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
  {label:"...10 6 4 2 1 (primes, for ever)",primes:true,tops:[10,6,4,2,1]}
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

function draw(def){
  const C=make(def),S=study(C);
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
  return S;
}

// presets and the box
const pre=$("#presets"),topsIn=$("#tops"),fv=$("#forever");
function press(b){[...pre.children].forEach(x=>x.setAttribute("aria-pressed",x===b?"true":"false"));}
PRESETS.forEach((p,i)=>{
  const b=document.createElement("button");b.type="button";b.className="btn";b.textContent=p.label;b.setAttribute("aria-pressed",i===0?"true":"false");
  b.addEventListener("click",()=>{press(b);topsIn.value=p.tops.join(" ");fv.checked=!!(p.forever||p.primes);fv.disabled=!!p.primes;draw(p);});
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
draw(PRESETS[0]);
})();
