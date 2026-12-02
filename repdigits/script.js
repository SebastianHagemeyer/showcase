(function(){
"use strict";
const R=window.REPD,$=s=>document.querySelector(s),tb=$("#repRows"),sel=$("#repDigit");
const el=(t,c,x,p)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(p)p.appendChild(e);return e;};
const fmt=n=>n.toLocaleString("en-US");
const pct=v=>(v*100).toFixed(v*100%1?1:0)+"%";
// ---- the echo rule, worked out for one number (same method as the echo page) ----
const PLACES=6,MOD=1e6;
const v5=n=>{let c=0;while(n%5===0){n/=5;c++;}return c;};
function primitive(b){for(let p=1;p<=b.length;p++){if(b.length%p===0&&b===b.slice(0,p).repeat(b.length/p))return b.slice(0,p);}}
function study(N){
  const block=primitive(N.toString(2)),L=block.length,B=Array.from(block,Number),P=parseInt(block,2);
  const w=Math.min(v5(P)+(L%4===0?0:1+v5(L)),PLACES),m2=2*Math.pow(5,w),half=Math.pow(5,w);
  let x=0,n=0;for(let i=0;i<40*L;i++){x=(2*x+B[n%L])%MOD;n++;}
  const x0=x,p0=n%L,cnt=[];for(let j=0;j<PLACES;j++)cnt.push(new Uint32Array(10));
  let len=0,lowW=0;
  do{let v=x;for(let j=0;j<PLACES;j++){const d=v%10;cnt[j][d]++;v=(v-d)/10;}if(x%m2<half)lowW++;x=(2*x+B[n%L])%MOD;n++;len++;}while(!(x===x0&&n%L===p0));
  let deep=0;cnt.forEach((c,j)=>{if(Math.max(...c)!==Math.min(...c))deep=j+1;});
  return {block,L,P,w,deep,len,lowW,ones:B.reduce((a,b)=>a+b,0),balanced:lowW*2===len,lean:lowW*2>len?"even":"odd",share:lowW/len};
}
const cache={};const S=N=>cache[N]||(cache[N]=study(N));
const quiet=f=>f.deep<=1;
function draw(){
  const want=Number(sel.value);tb.textContent="";let prev=0;
  R.families.forEach(f=>{
    if(want>0&&f.digit!==want)return;
    if(want<0&&!quiet(f))return;
    const s=S(f.number),tr=el("tr",(quiet(f)?"quiet":"")+(want===0&&f.digit!==prev&&prev?" gap":""),null,tb);prev=f.digit;
    el("th",null,fmt(f.number),tr);
    el("td",null,f.bits,tr);
    el("td",null,String(f.loop_two),tr);
    const order=f.last.map((v,i)=>[v,i]).filter(x=>x[0]>0).sort((x,y)=>y[0]-x[0]||x[1]-y[1]);
    const level=order.every(x=>Math.abs(x[0]-order[0][0])<1e-9);
    el("td",null,level?(order.length===10?"all ten level":order.map(x=>x[1]).join(" ")+" at "+pct(order[0][0])+" each"):order.slice(0,3).map(x=>x[1]+" "+pct(x[0])).join(", "),tr);
    el("td",null,f.gaps[1]<1e-9?"level":"uneven by "+f.gaps[1].toFixed(1),tr);
    el("td",null,f.deep===0?"nowhere":f.deep===1?"last digit only":f.deep>=R.places?"echoes":f.deep+" places",tr);
    el("td",null,"depth "+s.w+", "+(s.balanced?"balanced":"leans "+s.lean),tr);
    el("td",null,String(f.big),tr);el("td",null,f.expected.toFixed(1),tr);
  });
}
for(let d=1;d<=9;d++){const o=el("option",null,"the "+d+"s",sel);o.value=String(d);}
sel.addEventListener("change",draw);draw();
const s=R.summary;
// does the rule agree with the table, family by family?
const agree=R.families.every(f=>{const t=S(f.number);return t.deep===Math.min(f.deep,PLACES)&&(t.balanced?t.deep<=t.w:t.deep===PLACES);});
$("#repNote").textContent="\"Loop\" is how many rows before the last two digits repeat. \"Uneven by\" is the gap between the most and least common digit, in percentage points. \"Echoes\" means all "+R.places+" places looked at were still uneven. \"By the echo rule\" gives the family's depth and whether it is balanced there: balanced families are level in every place past their depth, and the rest echo for ever. "+(agree?"The rule agrees with the table for all "+R.families.length+" families.":"The rule and the table disagree somewhere.")+" Primes are counted from row 40 to row "+fmt(R.rows)+", and \"expected\" comes from sieving with every prime under "+fmt(R.sieve)+". The families from 1, 3 and 7 are the same one, because their bits are all 1s.";
$("#repSay").textContent="Across "+s.families+" of these families the search found "+s.found+" primes where "+s.expected+" were expected, and the spread between families is ordinary. I then checked whether the families with the most uneven last digits had more primes than expected, or fewer. The link is "+s.corr_last.toFixed(2)+" for the last digit and "+s.corr_second.toFixed(2)+" for the second-last, where 1 would be a perfect link and 0 is none. The two perfectly level families got about the number of primes they were due, and so did the lopsided ones.";
// the eight
const box=$("#eightRows");
R.families.filter(quiet).forEach(f=>{
  const t=S(f.number),tr=el("tr",null,null,box);
  el("th",null,fmt(f.number),tr);el("td",null,t.block,tr);
  el("td",null,t.deep===0?"no echo anywhere":"level after the last digit",tr);
  el("td",null,t.w===0?"Its block is "+t.L+" bits, a multiple of 4, not a multiple of 5, and half its bits are ones.":"Its last digit is 0 to 4 exactly half the time.",tr);
});
})();
