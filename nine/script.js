// The Number 9: what the site has found out about it, for someone who hasn't read the rest.
(function(){
"use strict";
const NL=window.NOTLUCK,OE=window.ONEEND,LG=window.ONELONG||[],$=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const PLACES=4,ORD=["last digit","second-last digit","third-last digit","fourth-last digit"];
const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a/gcd(a,b)*b,pct=(c,n)=>c/n*100;

// a family: the number's bits sent over and over, one more bit per row, counted over one whole loop
function tally(block){
  const L=block.length,M=Math.pow(10,PLACES),cyc=lcm(L,4*Math.pow(5,6)),skip=4*L+PLACES,bits=Array.from(block,c=>c==="1"?1:0),c=[];
  for(let i=0;i<PLACES;i++)c.push(new Array(10).fill(0));
  let v=0;
  for(let n=0;n<skip+cyc;n++){v=(2*v+bits[n%L])%M;if(n>=skip){let x=v;for(let i=0;i<PLACES;i++){c[i][x%10]++;x=Math.floor(x/10);}}}
  return {rows:cyc,counts:c};
}
function blockOf(n){const b=n.toString(2);for(let p=1;p<=b.length;p++)if(b.length%p===0&&b.slice(0,p).repeat(b.length/p)===b)return b.slice(0,p);return b;}
const level=t=>t.counts.every(row=>row.every(c=>c*10===t.rows));
const gapOf=(t,i)=>pct(Math.max.apply(null,t.counts[i])-Math.min.apply(null,t.counts[i]),t.rows);

/* ---------- the rows of 9's family ---------- */
(function(){
  const block="1001",host=$("rows"),rows=[];let v=0;
  for(let k=0;k<24;k++){v=2*v+(block[k%4]==="1"?1:0);rows.push(v);}
  rows.forEach((x,k)=>{
    const cell=h("div","rowcell",null,host);h("span","rbits",block.repeat(7).slice(0,k+1).slice(-12),cell);
    const num=h("span","rnum",null,cell),s=fmt(x),rest=s.slice(0,Math.max(0,s.length-2));
    if(rest)h("span","rest",rest,num);if(s.length>1)h("span","d2",s.slice(-2,-1),num);h("span","d1",s.slice(-1),num);
  });
  $("rowsout").textContent="The first 24 rows of 9's family end in "+rows.map(x=>x%10).join(", ")+". Twenty-four rows aren't enough to see much. The counts below go all the way round, "+fmt(tally(block).rows)+" rows, after which the list of endings repeats exactly.";
})();

/* ---------- 8, 9 and 10 side by side ---------- */
let PLACE=0;
const T={8:tally(blockOf(8)),9:tally(blockOf(9)),10:tally(blockOf(10))};
function panel(host,n,scale){
  const t=T[n],counts=t.counts[PLACE],p=h("div","panel",null,host);
  h("h3",null,"The family of "+n,p);h("p","sub","bits "+blockOf(n)+", "+fmt(t.rows)+" rows",p);
  const b=h("div","dbars",null,p),line=h("div","fairline",null,b);line.style.bottom="calc("+(10/scale*100)+"% * 0.86 + 1.35rem)";h("span",null,"10%",line);
  counts.forEach((c,d)=>{const col=h("div","col",null,b),share=pct(c,t.rows),bar=h("div","bar"+(c*10===t.rows?" fair":""),null,col);
    bar.style.height=Math.max(0.6,share/scale*86)+"%";h("b",null,share.toFixed(share%1?1:0),bar);h("span","dg",String(d),col);});
  const hi=Math.max.apply(null,counts),lo=Math.min.apply(null,counts),g=pct(hi-lo,t.rows);
  h("p","verd",hi===lo?"Level: every digit exactly "+fmt(hi)+" times.":"Lopsided: commonest and rarest are "+g.toFixed(g<1?2:1)+" points apart.",p);
}
function see(){
  document.querySelectorAll("#place button").forEach((b,i)=>b.setAttribute("aria-pressed",i===PLACE));
  const host=$("trio");host.textContent="";
  let top=20;[8,9,10].forEach(n=>T[n].counts[PLACE].forEach(c=>{top=Math.max(top,pct(c,T[n].rows));}));
  [8,9,10].forEach(n=>panel(host,n,top));
  $("seeout").textContent="In the "+ORD[PLACE]+", 8 is off by "+gapOf(T[8],PLACE).toFixed(gapOf(T[8],PLACE)<1?2:1)+" points and 10 by "+gapOf(T[10],PLACE).toFixed(gapOf(T[10],PLACE)<1?2:1)+
    ". 9 is off by nothing at all. The neighbours get calmer further in, about five times calmer at each place, but they never reach level. 9 starts there.";
}
ORD.forEach((t,i)=>{const b=h("button",null,t,$("place"));b.type="button";b.addEventListener("click",()=>{PLACE=i;see();});});
see();

/* ---------- figures ---------- */
(function(){
  const C=NL.census,N=NL.nine;
  const big=(a,b)=>{const d=h("div",null,null,$("big"));h("b",null,a,d);h("small",null,b,d);};
  big("9 = 1001","four bits, half of them 1s");
  big("10% each","every digit, in every place counted");
  big("1st of "+fmt(C.none),"the smallest number that does it, of "+fmt(C.top)+" checked");
  $("st-six").textContent="Counted over a full loop of "+fmt(N.rows)+" rows, every digit turns up exactly "+fmt(N.each)+" times in the last place, and the same in each of the "+N.places+
    " places looked at. Random digits never managed that once in "+fmt(NL.luck.tries)+" tries: they were "+NL.luck.typical_gap.toFixed(2)+" points out on average.";
  $("st-rare").textContent="Of the first "+fmt(C.top)+" numbers, "+fmt(C.none)+" are level in every place: "+C.none_share.toFixed(1)+"%. "+fmt(C.unbalanced)+" stay lopsided for ever. 9 is the first of the "+fmt(C.none)+", and the next one after 12 is 139.";
  // where the calm stops: counted here, not quoted
  const rows=[[8,"its neighbour below"],[10,"its neighbour above"],[18,"twice 9"],[27,"three times 9"],[45,"five times 9"],[90,"ten times 9"],[99,"written with two 9s"],[999,"written with three 9s"],[9999,"written with four 9s"]];
  const tb=$("stoptbl");
  tb.innerHTML="<thead><tr><th>Number</th><th>What it is</th><th>Its bits</th><th>Its family</th></tr></thead>";
  const body=h("tbody",null,null,tb);
  rows.forEach(r=>{const t=tally(blockOf(r[0])),gaps=[0,1,2].map(i=>gapOf(t,i)),tr=h("tr",null,null,body);
    h("th",null,fmt(r[0]),tr);h("td",null,r[1],tr);h("td","mono",r[0].toString(2),tr);
    h("td",null,level(t)?"level everywhere":"lopsided: "+gaps.map(g=>g.toFixed(g<1?2:0)).join(", ")+" points in the last three places",tr);});
  $("sum-count").textContent="Exactly 10% for every digit across "+fmt(N.rows)+" rows and "+N.places+" places, and 9 first among the "+fmt(C.none)+" calm numbers out of "+fmt(C.top)+".";
})();

/* ---------- digital root ---------- */
function root(){
  const raw=String($("dr").value).replace(/[^\d]/g,"");
  if(!raw||raw.length>18){$("drout").textContent="Type a whole number.";return;}
  let s=raw.replace(/^0+(?=\d)/,""),steps=[s];
  while(s.length>1){s=String(s.split("").reduce((a,d)=>a+ +d,0));steps.push(s);}
  let rem=0;for(const ch of raw)rem=(rem*10+ +ch)%9;
  $("drout").textContent=steps.map((x,i)=>i?x:Number(x).toLocaleString("en-US")).join(" → ")+". Add the digits, then add the digits of that, until one is left: "+s+
    ". Divide "+Number(raw).toLocaleString("en-US")+" by 9 and the remainder is "+rem+(rem===0&&s==="9"?", which is what a 9 here means.":".");
}
$("dr").addEventListener("input",root);root();

/* ---------- 9 in the 369 ---------- */
(function(){
  const bitsOf=n=>{const b=[];while(n>0){b.push(n%2);n=Math.floor(n/2);}return b;};
  const readStep=(str,m)=>str.reduce((a,b,k)=>a+(b?m*(k+1):0),0);
  const endRead=(n,m)=>{const b=bitsOf(n);return readStep(b.slice(1).concat(b[0]),m);};
  const p=OE.rows.find(r=>r.key==="plain").usual["9"],last=LG[LG.length-1];
  $("t-lean").textContent="Read every prime in the 369 and look at what the reading leaves when divided by 9. The three possible remainders aren't shared evenly: they're "+p.lean.toFixed(2)+
    " points out, counted on every prime from 4,097 up to 16.8 million. Skipping the multiples of 7 predicts "+p.predicts.toFixed(2)+" of that. It fades slowly with size"+(last?", down to "+last.usual.lean.toFixed(2)+" at "+last.bits+" bits":"")+
    ", but it's the biggest lean found in the 369.";
  const chain=[9];let x=9;for(let i=0;i<10;i++){x=endRead(x,3);if(chain.indexOf(x)>=0)break;chain.push(x);}
  $("t-self").textContent="9 is 1001. Read the usual way in the 369 that's 3 + 12 = "+readStep(bitsOf(9),3)+". With the 1 at the end it reads "+chain.slice(1).join(", then ")+
    ", and "+chain[chain.length-1]+" reads as itself, so it stops there. 9 lands on 33 in two moves.";
  // places 9, 18, 27 ...: where does every number from 1 to 10,000 end?
  const ends={};
  for(let n=1;n<=10000;n++){const seen=[];let y=n;while(seen.indexOf(y)<0){seen.push(y);y=endRead(y,9);}
    const loop=seen.slice(seen.indexOf(y)),i=loop.indexOf(Math.min.apply(null,loop)),key=loop.slice(i).concat(loop.slice(0,i)).join(", ");ends[key]=(ends[key]||0)+1;}
  const keys=Object.keys(ends);
  $("t-nines").textContent="Make the places worth 9, 18, 27 in place of 3, 6, 9 and translate over and over. "+(keys.length===1
    ?"Every number from 1 to 10,000 ends in the same loop: "+keys[0]+". The 3s have four different endings. The 9s have one."
    :"Numbers from 1 to 10,000 end in "+keys.length+" places: "+keys.join("; ")+".");
})();
})();
