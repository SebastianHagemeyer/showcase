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
