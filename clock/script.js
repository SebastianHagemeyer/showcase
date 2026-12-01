(function(){
"use strict";
const $=s=>document.querySelector(s);
const D=window.CLOCK60.families;
const fmt=n=>n.toLocaleString("en-US");
const two=n=>String(n).padStart(2,"0");
const pct=(x,d)=>(x*100).toFixed(d==null?1:d)+"%";
function row(cells,head){const tr=document.createElement("tr");cells.forEach((c,i)=>{const e=document.createElement(i===0&&head!==false?"th":"td");if(c instanceof Node)e.appendChild(c);else e.textContent=c;tr.appendChild(e);});return tr;}
function seg(attr,fn){const bs=[...document.querySelectorAll("["+attr+"]")];bs.forEach(b=>b.addEventListener("click",()=>{bs.forEach(x=>x.setAttribute("aria-pressed",x===b?"true":"false"));fn(b.getAttribute(attr));}));}

// which small prime kills an hour, worked out here: 2^h, times A, plus C, tested against the five clock primes
function killer(name,h){const F=D[name];for(const q of [5,7,11,13,61]){let x=1;for(let i=0;i<h;i++)x=x*2%q;if((F.A*x+F.C)%q===0)return q;}return 0;}

// the lists
function drawList(name){
  const F=D[name],box=$("#listRows");box.textContent="";
  F.rows.forEach(r=>box.appendChild(row([r.n,fmt(r.k),r.b60.map(two).join(":"),r.hour,fmt(r.digits),r.tail.map(two).join(":"),r.lead8])));
  const last=F.rows[F.rows.length-1];
  $("#listNote").textContent="The "+name+": "+F.known+" known primes. The largest has power "+fmt(last.k)+" and "+fmt(last.digits)+" digits. The first few primes are single numbers like 5 and 7, so their base 60 ending is the whole number.";
}
seg("data-fam",drawList);drawList("67s");

// the power tool
const powIn=$("#powIn");
function showPow(){
  const k=Math.floor(Number(powIn.value));
  if(!(k>=1)||k>1e8){$("#powOut").textContent="Pick a power from 1 to 100,000,000.";return;}
  const d=[];let n=k;do{d.unshift(n%60);n=Math.floor(n/60);}while(n);
  const h=k%60,parts=[];
  ["67s","97s"].forEach(name=>{const q=killer(name,h);const known=D[name].rows.some(r=>r.k===k);
    parts.push("For the "+name+" hour "+h+" is "+(q?"dead (every number on it divides by "+q+")":"live")+(known?", and this power is one of the known primes":"")+".");});
  $("#powOut").textContent=fmt(k)+" in base 60 is "+d.map(two).join(":")+". Last digit "+two(h)+", so hour "+h+". "+parts.join(" ");
}
powIn.addEventListener("input",showPow);showPow();

$("#live67").textContent=D["67s"].live60.join(", ");
{
  const a=D["67s"],b=D["97s"];
  $("#lapSay").textContent="The second-last digit says which lap of the clock the power is on. The laps are close to equal: the richest holds "+pct(a.lap_share_min_max[1],2)+" of the odds and the poorest "+pct(a.lap_share_min_max[0],2)+", where equal would be 1.67%. The richer half of the laps should hold "+pct(a.lap_rich_share,0)+" of the primes. It holds "+a.lap_rich_found+" of "+a.lap_tested+" in the 67s and "+b.lap_rich_found+" of "+b.lap_tested+" in the 97s. No lean.";
}

// endings of the prime, hour by hour (67s)
{
  const F=D["67s"],box=$("#tailRows"),by={};
  F.rows.forEach(r=>{by[r.hour]=(by[r.hour]||0)+1;});
  F.live60.forEach(h=>box.appendChild(row([h,F.tail_by_hour[h].map(two).join(":"),by[h]||0])));
}

// the odds
function drawOdds(name){
  const F=D[name],box=$("#oddsRows");box.textContent="";
  const hs=F.hours.slice().sort((x,y)=>y.share-x.share),top=hs[0].share;
  hs.forEach(x=>{
    const bar=document.createElement("div");bar.style.cssText="height:12px;border-radius:0 4px 4px 0;background:var(--trail);opacity:.75;width:"+(x.share/top*100).toFixed(1)+"%;min-width:2px";
    const wrapd=document.createElement("div");wrapd.style.cssText="width:9rem;max-width:30vw";wrapd.appendChild(bar);
    box.appendChild(row([x.h,pct(x.share),wrapd,x.found,x.expected.toFixed(1)]));
  });
  $("#oddsNote").textContent="The "+name+", "+F.tested+" known primes with a power of 20 or more. An equal split over the 22 live hours would give each one 4.5%.";
  $("#fitSay").textContent="If the shares are right, the known primes should be spread over the hours in line with them, give or take luck. They are: a spread at least this uneven turns up in "+pct(F.chi_p,0)+" of random runs. An equal split over the live hours isn't ruled out either ("+pct(F.chi_flat_p,0)+"), because "+F.tested+" primes are too few to tell the two apart.";
  const b=hs[0];
  $("#bestSay").textContent="For the "+name+" it's hour "+b.h+", with "+pct(b.share)+" of the odds: about 1 in "+Math.round(1/b.share)+". The poorest live hour is "+hs[hs.length-1].h+" with "+pct(hs[hs.length-1].share)+". Even powers hold "+pct(F.even_share,0)+" of the odds, and "+F.even_found+" of the "+F.tested+" known primes.";
}
seg("data-odds",drawOdds);drawOdds("67s");

// the lanes by 6
{
  const a=D["67s"],b=D["97s"],box=$("#sixRows");
  for(let j=0;j<6;j++){
    const x=a.six[j],y=b.six[j];
    const rich=x.rich===y.rich?x.rich.toFixed(2):(x.rich?x.rich.toFixed(2):"dead")+" for the 67s, "+(y.rich?y.rich.toFixed(2):"dead")+" for the 97s";
    box.appendChild(row([j,j,rich,x.found+" of "+a.tested,y.found+" of "+b.tested]));
  }
  const s=a.six[0];
  $("#sixSay").textContent="One power in six is a multiple of 6. Those powers hold "+pct(s.share,0)+" of the odds in both families, "+s.rich.toFixed(1)+" times their fair share. The known primes agree: "+s.found+" of "+a.tested+" in the 67s and "+b.six[0].found+" of "+b.tested+" in the 97s. In base 6, that's a power ending in 0. In base 60, a last digit of 0, 6, 12, 18 and so on.";
}

// bigger clocks
{
  const a=D["67s"],box=$("#bigRows"),names={60:"1",3600:"2",216000:"3"};
  [60,3600,216000].forEach(M=>{const c=a.clocks[M],g=a.gains[M];
    box.appendChild(row([names[M],fmt(M),fmt(c.live),pct(c.share),c.primes_used,g.narrow.toFixed(2)+" times"]));});
  const g=a.gains;
  $("#bigSay").textContent="Going from 60 hours to 3,600 takes the live share from "+pct(a.clocks[60].share)+" to "+pct(a.clocks[3600].share)+". Going on to 216,000 only reaches "+pct(a.clocks[216000].share)+". With the shares included, the three clocks narrow the search "+g[60].narrow.toFixed(2)+", "+g[3600].narrow.toFixed(2)+" and "+g[216000].narrow.toFixed(2)+" times. The counts are the same for the 97s. A bigger clock is the same thing as sieving with more small primes, and that always pays less and less.";
  const b=D["97s"];
  $("#nextSay").textContent="From the rate of about 8.3 primes each time the power grows tenfold: the next 67s prime after power "+fmt(a.last)+" has an even chance of turning up before power "+fmt(Math.round(a.median_next/10000)*10000)+", and a 9 in 10 chance before "+fmt(Math.round(a.ninety_next/10000)*10000)+". For the 97s, after "+fmt(b.last)+", it's "+fmt(Math.round(b.median_next/10000)*10000)+" and "+fmt(Math.round(b.ninety_next/10000)*10000)+". That assumes nobody has already searched past the end of the published lists.";
}
})();
