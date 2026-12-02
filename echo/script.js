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
function primitive(b){for(let p=1;p<=b.length;p++){if(b.length%p===0&&b===b.slice(0,p).repeat(b.length/p))return b.slice(0,p);}}
// the family of N: its bits on repeat, one more bit per row. Tally the last six digits over one whole loop.
function study(N){
  const bits=N.toString(2),block=primitive(bits),L=block.length,B=Array.from(block,Number);
  let x=0,n=0;for(let i=0;i<40*L;i++){x=(2*x+B[n%L])%MOD;n++;}
  const x0=x,p0=n%L,cnt=[];for(let j=0;j<PLACES;j++)cnt.push(new Uint32Array(10));
  let len=0;
  do{let v=x;for(let j=0;j<PLACES;j++){const d=v%10;cnt[j][d]++;v=(v-d)/10;}x=(2*x+B[n%L])%MOD;n++;len++;}while(!(x===x0&&n%L===p0));
  const gaps=cnt.map(c=>Math.max(...c)-Math.min(...c));
  const low=cnt.map(c=>c[0]+c[1]+c[2]+c[3]+c[4]),even=cnt.map(c=>c[0]+c[2]+c[4]+c[6]+c[8]);
  let deep=0;gaps.forEach((g,i)=>{if(g>0)deep=i+1;});
  const P=parseInt(block,2),ones=B.reduce((a,b)=>a+b,0);
  return {N,bits,block,L,P,ones,len,cnt,gaps,low,even,deep,five:L%5===0||P%5===0,rule2:L%4===0&&ones*2===L&&P%5!==0,balanced:low[0]*2===len};
}
const result=S=>S.deep===0?"no echo anywhere":S.deep===1?"level after the last digit":S.deep<PLACES?"level after "+S.deep+" places":"echoes";
function why(S){
  if(S.deep===0)return S.rule2?"Rule 2: the block is "+S.L+" bits (a multiple of 4), half of them ones, and not a multiple of 5.":"Level in all six places.";
  if(!S.five)return S.balanced?"Rule 1: the last digit is 0 to 4 exactly half the time.":"The last digit is 0 to 4 "+pc(S.low[0],S.len)+" of the time, not 50%, so every place above it leans "+(S.low[0]*2>S.len?"even":"odd")+".";
  return "An awkward one: its block "+(S.L%5===0?"is "+S.L+" bits long, a multiple of 5":"is worth "+fmt(S.P)+", a multiple of 5")+".";
}
function show(N){
  const S=study(N);
  $("#eOut").textContent=fmt(N)+" is "+S.bits+" in binary. The block that repeats is "+S.block+": "+S.L+(S.L===1?" bit":" bits")+", "+S.ones+(S.ones===1?" of them a one":" of them ones")+". Its last six digits come round every "+fmt(S.len)+" rows.";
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
function go(){const N=Math.floor(Number(inp.value));if(!(N>=1)||N>131071){$("#eOut").textContent="Pick a number from 1 to 131,071.";return;}show(N);}
inp.addEventListener("input",go);
function chip(N,box){const b=el("button","chip",fmt(N),box);b.type="button";b.addEventListener("click",()=>{inp.value=N;go();$("#h-try").scrollIntoView({behavior:"smooth"});});return b;}
[9,2222,7,33,333,8888,12,8,44,666,999].forEach(N=>chip(N,$("#eQuick")));
go();

// the rules, with the numbers from the full count
{
  const r=E.rule1,a=E.awkward;
  $("#rule1").textContent="If the last digit is 0 to 4 exactly half the time, every place after it is perfectly level. If it isn't, every place echoes for ever. Checked on the "+fmt(r.total)+" families up to "+fmt(E.top)+" whose block has no 5 in it (neither its length nor its value is a multiple of 5): "+fmt(r.balanced_level)+" are balanced and all of them are level, "+fmt(r.unbalanced_echo)+" are unbalanced and all of them echo. Exceptions: "+(r.balanced_echo+r.unbalanced_level)+".";
  $("#rule2").textContent="The family is level in every place, the last digit included, exactly when the block's length is a multiple of 4, exactly half its bits are ones, and its value isn't a multiple of 5. That rule picks out "+fmt(E.rule2.predicted)+" families up to "+fmt(E.top)+", and the count finds "+fmt(E.rule2.actual)+" that are level everywhere. "+(E.rule2.same?"They are the same "+fmt(E.rule2.actual)+".":"The two lists differ.")+" Up to that size the blocks that qualify are 4, 8 and 12 bits long."+(E.rule2_16?" One size up, I tested every 16-bit block the rule picks: "+fmt(E.rule2_16.level)+" of "+fmt(E.rule2_16.tested)+" are level everywhere.":"");
  $("#rule5").textContent="When the block's length or its value is a multiple of 5, the stirring starts a place or two late. Of the "+fmt(a.total)+" such families, "+fmt(a.deep1)+" are level after the last digit, "+fmt(a.deep2)+" only after two places, "+fmt(a.deep3)+" after three, and "+fmt(a.echo)+" echo. Rule 1 doesn't hold for them as it stands: "+fmt(a.balanced_echo)+" have a balanced last digit and echo anyway. The carry law still holds for every one.";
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
