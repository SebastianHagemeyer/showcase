// Blocks That Interlock: families built from two blocks, zipped, joined, or laid down in an order that never repeats.
(function(){
"use strict";
const D=window.INTERLOCK,$=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const NS="http://www.w3.org/2000/svg";
function s(tag,attrs,p,txt){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const PLACES=4,ORD=["last digit","second-last digit","third-last digit","fourth-last digit"];
const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a/gcd(a,b)*b;
const pts=g=>g===0?"0":g>=1?g.toFixed(2):g>=0.01?g.toFixed(3):g.toFixed(4);
const tone=a=>a.toFixed(3).replace(/0+$/,"").replace(/\.$/,"");

/* ---------- way 1: a repeating block, counted over one whole loop ---------- */
function tally(block){
  const L=block.length,M=Math.pow(10,PLACES),cyc=lcm(L,4*Math.pow(5,PLACES)),skip=4*L+PLACES,bits=Array.from(block,c=>c==="1"?1:0),c=[];
  for(let i=0;i<PLACES;i++)c.push(new Array(10).fill(0));
  let v=0;
  for(let n=0;n<skip+cyc;n++){v=(2*v+bits[n%L])%M;if(n>=skip){let x=v;for(let i=0;i<PLACES;i++){c[i][x%10]++;x=Math.floor(x/10);}}}
  return c;
}
function verdict(block){
  if(block.indexOf("1")<0)return "all 0s: every row is 0";
  const lev=tally(block).map(r=>r.every(x=>x===r[0]));
  return lev.every(x=>x)?"no echo":lev.slice(1).every(x=>x)?"level after the last digit":"echoes";
}
const zip=(a,b)=>Array.from(a,(x,i)=>x+b[i]).join("");
const yn=x=>x?"yes":"no";
function ruleRow(tb,name,block){
  const tr=h("tr",null,null,tb),n=parseInt(block,2),ones=block.split("1").length-1;
  h("th",null,name,tr);h("td","mono",block,tr);h("td","mono",fmt(n),tr);
  h("td",null,yn(block.length%4===0),tr);h("td",null,yn(2*ones===block.length),tr);h("td",null,yn(n%5===0),tr);h("td",null,verdict(block),tr);
}
function wayOne(A,B){
  const t=$("ztbl");t.textContent="";
  const hr=h("tr",null,null,h("thead",null,null,t));
  ["","the block","as a number","length a multiple of 4","half its bits 1s","a multiple of 5","its family, counted"].forEach(x=>h("th",null,x,hr));
  const tb=h("tbody",null,null,t);
  if(A.length===B.length){ruleRow(tb,"A zipped with B",zip(A,B));ruleRow(tb,"B zipped with A",zip(B,A));}
  ruleRow(tb,"A joined to B",A+B);ruleRow(tb,"B joined to A",B+A);
  return A.length===B.length;
}

/* ---------- way 2: the two blocks in an order that never repeats ---------- */
const TOPK=20,N=1<<TOPK,MARKS=[];for(let k=10;k<=TOPK;k++)MARKS.push(1<<k);
const thueLetter=i=>{let c=0;while(i){c^=i&1;i>>>=1;}return c;};        // 0 is block A, 1 is block B
function fibLetters(need){let a=Uint8Array.of(0),b=Uint8Array.of(0,1);while(b.length<need){const c=new Uint8Array(a.length+b.length);c.set(b);c.set(a,b.length);a=b;b=c;}return b;}
function lay(letterAt,A,B){
  const out=new Uint8Array(N),ba=Array.from(A,c=>+c),bb=Array.from(B,c=>+c);let n=0,i=0;
  while(n<N){const blk=letterAt(i++)?bb:ba;for(let k=0;k<blk.length&&n<N;k++)out[n++]=blk[k];}
  return out;
}
function run(bits){
  const M=Math.pow(10,PLACES),c=[];for(let i=0;i<PLACES;i++)c.push(new Int32Array(10));
  const gaps=[];let v=0,mi=0;
  for(let i=0;i<N;i++){
    v=(2*v+bits[i])%M;let x=v;for(let p=0;p<PLACES;p++){c[p][x%10]++;x=(x/10)|0;}
    if(i+1===MARKS[mi]){gaps.push(c.map(r=>{let hi=0,lo=1e9;for(let d=0;d<10;d++){if(r[d]>hi)hi=r[d];if(r[d]<lo)lo=r[d];}return (hi-lo)/(i+1)*100;}));mi++;}
  }
  return {gaps:gaps,tone5:c.map(r=>Math.abs(r[0]+r[2]+r[4]+r[6]+r[8]-r[1]-r[3]-r[5]-r[7]-r[9])/N)};
}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
let RAND=null;
function randomRun(){if(!RAND){const r=mulberry(7),b=new Uint8Array(N);for(let i=0;i<N;i++)b[i]=r()<0.5?1:0;RAND=run(b);}return RAND;}

let CUR=null,PLACE=0;
function chart(){
  document.querySelectorAll("#place button").forEach((b,i)=>b.setAttribute("aria-pressed",i===PLACE));
  const host=$("chart");host.textContent="";if(!CUR)return;
  const W=520,H=340,L=58,R=14,T=12,B=40,FLOOR=-13.3,CEIL=4.3;
  const X=k=>L+(k-10)/(TOPK-10)*(W-L-R),Y=g=>{const y=g>0?Math.log2(g):FLOOR;return T+(CEIL-Math.max(FLOOR,Math.min(CEIL,y)))/(CEIL-FLOOR)*(H-T-B);};
  const svg=s("svg",{viewBox:"0 0 "+W+" "+H,role:"img","aria-label":"Gap in the "+ORD[PLACE]+" against rows counted, for both orders and for random bits. The figures are in the table below."},host);
  [[8,"8"],[1,"1"],[0.125,"0.125"],[0.015625,"0.016"],[0.001953125,"0.002"],[0.000244140625,"0.0002"]].forEach(t=>{
    s("line",{x1:L,x2:W-R,y1:Y(t[0]),y2:Y(t[0]),style:"stroke:var(--line);stroke-width:1"},svg);
    s("text",{x:L-8,y:Y(t[0])+4,"text-anchor":"end",style:"font:400 13px var(--mono);fill:var(--muted)"},svg,t[1]);
  });
  for(let k=10;k<=TOPK;k+=2){
    if(k===18){s("line",{x1:X(k),x2:X(k),y1:T,y2:H-B,style:"stroke:var(--line);stroke-width:1"},svg);continue;}
    s("line",{x1:X(k),x2:X(k),y1:T,y2:H-B,style:"stroke:var(--line);stroke-width:1"},svg);
    s("text",{x:X(k),y:H-B+16,"text-anchor":k===TOPK?"end":k===10?"start":"middle",style:"font:400 13px var(--mono);fill:var(--muted)"},svg,fmt(1<<k));
  }
  s("text",{x:(L+W-R)/2,y:H-4,"text-anchor":"middle",style:"font:400 13px var(--body);fill:var(--muted)"},svg,"rows counted");
  [[randomRun(),"var(--edge)",1.6],[CUR.fib,"var(--lo)",2.6],[CUR.thue,"var(--lg)",2.6]].forEach(q=>{
    const pts2=q[0].gaps.map((g,i)=>X(10+i).toFixed(1)+","+Y(g[PLACE]).toFixed(1)).join(" ");
    s("polyline",{points:pts2,style:"fill:none;stroke:"+q[1]+";stroke-width:"+q[2]+";stroke-linejoin:round;stroke-linecap:round"},svg);
    const last=q[0].gaps[q[0].gaps.length-1][PLACE];
    s("circle",{cx:X(TOPK),cy:Y(last),r:4.5,style:"fill:"+q[1]+";stroke:var(--bg);stroke-width:2"},svg);
  });
  const t=$("gtbl");t.textContent="";
  const hr=h("tr",null,null,h("thead",null,null,t));["gap in the "+ORD[PLACE]+", points","after 1,024 rows","after 32,768","after 1,048,576"].forEach(x=>h("th",null,x,hr));
  const tb=h("tbody",null,null,t);
  [["Thue-Morse order",CUR.thue],["Fibonacci order",CUR.fib],["random bits",randomRun()]].forEach(q=>{
    const tr=h("tr",null,null,tb);h("th",null,q[0],tr);[0,5,10].forEach(i=>h("td","mono",pts(q[1].gaps[i][PLACE]),tr));
  });
  const say=(name,r)=>{
    const end=r.gaps[10][PLACE],mid=r.gaps[4][PLACE];
    if(end===0)return name+" is exactly level";
    return name+" is "+pts(end)+" points off level and "+(end<0.35*mid?"still closing in":"has stopped closing in, which is an echo that stays");
  };
  $("neverout").textContent="In the "+ORD[PLACE]+" after "+fmt(N)+" rows: "+say("Thue-Morse order",CUR.thue)+"; "+say("Fibonacci order",CUR.fib)+". Random bits are "+pts(randomRun().gaps[10][PLACE])+" points off. "+
    "The even-against-odd tone here is "+tone(CUR.thue.tone5[PLACE])+" in Thue-Morse order and "+tone(CUR.fib.tone5[PLACE])+" in Fibonacci order.";
}
function letters(letterAt,A,B){const out=[];for(let i=0;i<8;i++)out.push(letterAt(i)?B:A);return out.join(" ")+" ...";}
function draw(){
  const A=String($("a").value).replace(/[^01]/g,"").slice(0,12),B=String($("b").value).replace(/[^01]/g,"").slice(0,12);
  if(!A||!B||(A+B).indexOf("1")<0){CUR=null;$("pairout").textContent="Type two blocks of 0s and 1s, up to 12 bits each, with at least one 1 between them.";$("ztbl").textContent="";$("chart").textContent="";$("gtbl").textContent="";$("neverout").textContent="";$("otm").textContent="";$("ofib").textContent="";return;}
  const same=wayOne(A,B);
  $("pairout").textContent="Block A is "+A+" ("+fmt(parseInt(A,2))+") and block B is "+B+" ("+fmt(parseInt(B,2))+"). "+
    (A===B?"They are the same block, so every order is the plain repeating family of "+fmt(parseInt(A,2))+".":same?"They are the same length, so they can be zipped as well as joined.":"They are different lengths, so they can be joined but not zipped.");
  const fl=fibLetters(Math.ceil(N/Math.min(A.length,B.length))+2);
  $("otm").textContent=letters(thueLetter,A,B);$("ofib").textContent=letters(i=>fl[i],A,B);
  CUR={thue:run(lay(thueLetter,A,B)),fib:run(lay(i=>fl[i],A,B))};
  chart();
}

/* ---------- the Thue-Morse bits on their own, from the tool ---------- */
function bars(host,shares,scale){
  const line=h("div","fairline",null,host);line.style.bottom="calc("+(10/scale*100)+"% * 0.86 + 1.35rem)";h("span",null,"10%",line);
  shares.forEach((sh,d)=>{
    const col=h("div","col",null,host),fair=Math.abs(sh-10)<1e-9;
    const bar=h("div","bar"+(fair?" fair":""),null,col);bar.style.height=Math.max(0.6,sh/scale*86)+"%";
    h("b",null,sh.toFixed(sh%1?(sh*10%1?2:1):0),bar);h("span","dg",String(d),col);
  });
}
(function(){
  const T=D.thue,host=$("tmp");
  [0,1].forEach(p=>{
    const card=h("div","panel",null,host);h("h3",null,"Thue-Morse bits: "+ORD[p],card);h("p","sub","share of rows ending in each digit, "+fmt(D.rows)+" rows",card);
    bars(h("div","dbars",null,card),T.shares[p],14);
    const hi=Math.max.apply(null,T.shares[p]),lo=Math.min.apply(null,T.shares[p]);
    h("p","verd","Commonest and rarest are "+(hi-lo).toFixed(2)+" points apart.",card);
  });
  const big=$("big"),tile=(a,b)=>{const d=h("div",null,null,big);h("b",null,a,d);h("small",null,b,d);};
  const g=D.never["9 and 12"],last=g.thue.gaps.length-1;
  tile("9 = 10 + 01","the smallest no-echo number is the signal block zipped with its opposite");
  tile(D.pairs8.thue_level+" of "+D.pairs8.pairs,"pairs of no-echo blocks stay silent in Thue-Morse order. The rest are multiples of 5");
  tile("6.25","points off level, for ever: the Thue-Morse bits on their own");

  const even=D.opp.filter(o=>o.bits%2===0),odd=D.opp.filter(o=>o.bits%2===1);
  $("w1").textContent="A block zipped with its opposite is always half 1s. When the block has an even number of bits, the result has no echo unless it is a multiple of 5: "+
    even.map(o=>o.silent+" of "+o.blocks+" for "+o.bits+"-bit blocks").join(", ")+", and every one of the others is a multiple of 5. When the block has an odd number of bits the result is never silent in every place: 0 of "+
    odd.reduce((a,o)=>a+o.blocks,0)+" checked, because its length is not a multiple of 4.";
  $("w2").textContent="There are "+D.silent8+" no-echo blocks that are 8 bits long. Join any two of them and "+D.join8.silent+" of the "+D.join8.pairs+" results have no echo. Zip any two and "+D.zip8.silent+" of "+D.zip8.pairs+
    " have none. Every one that fails, "+D.join8.fives+" joins and "+D.zip8.fives+" zips, is a multiple of 5. 9 zipped with 12 is one of them: it makes 210.";
  const r=D.never["random bits"].gaps[last][0];
  const Q=D.pairs8;
  $("n1").textContent="Two no-echo blocks in Fibonacci order always head for level in the last digit. That is proved for any two blocks that are each half 1s, a multiple of 4 bits long and not both multiples of 5. In the count, all "+Q.pairs+
    " pairs of different 8-bit no-echo blocks did so: the worst last digit among them is "+pts(Q.fib_worst)+" points off after "+fmt(Q.rows)+" rows. 9 and 12, run to "+fmt(D.rows)+" rows, are "+pts(g.fib.gaps[last][0])+" points off, against "+pts(r)+" for random bits.";
  $("n3").textContent="For two no-echo blocks of the same length, the last digit keeps an echo exactly when their values add to a multiple of 5, which is the same as their join being a multiple of 5. That is proved for every length that isn't itself a multiple of 5. In the count, "+Q.thue_level+" of the "+Q.pairs+
    " pairs head for level, none more than "+pts(Q.thue_worst_level)+" points off by "+fmt(Q.rows)+" rows. The other "+Q.thue_echo+" keep an echo of at least "+pts(Q.thue_least_echo)+
    " points, and they are the same "+D.join8.fives+" that echo when the two blocks are simply joined. 139 and 141 are one such pair: "+pts(Q.ex139)+" points off, for ever.";
  const e=D.never["9 and 8"];
  $("n2").textContent="8 is a block that echoes: on its own its even-against-odd tone is 0.5. Interlock it with 9 and the echo is thinned out, not removed. In Thue-Morse order half the blocks are 8s and the tone is "+
    tone(e.thue.tone5[0])+". In Fibonacci order fewer of them are and the tone is "+tone(e.fib.tone5[0])+".";
  $("t1").textContent="The family of the Thue-Morse bits ends in 0, 1, 2, 3, 5 or 6 in 12.5% of rows each, and in 4, 7, 8 or 9 in 6.25% each. That is exact in the first N rows for every N that is a multiple of 16, and it is proved. Even and odd endings are level, so the even-against-odd tone is silent here: the sound is all in the other tones.";
  $("t2").textContent="The last digit is 0 to 4 in 56.25% of rows, and that is what gets carried inward. From the second-last digit on, the even-against-odd tone is "+
    T.tone5.slice(1).map(tone).join(", ")+": a fifth each place, the same fading as every repeating family on An Echo Is One Note.";
  $("s1").textContent="The proofs cover the last digit. Everything said here about the places further in is a count to "+fmt(D.rows)+" rows. A count can show a gap shrinking. It can't show that it reaches zero in the end.";
})();

[["9 and 12","1001","1100"],["9 and 8","1001","1000"],["1 and 0","1","0"],["10 and 01","10","01"],["139 and 141","10001011","10001101"],["5 and 37","101","100101"]].forEach(q=>{
  const b=h("button",null,q[0],$("quick"));b.type="button";b.addEventListener("click",()=>{$("a").value=q[1];$("b").value=q[2];draw();});});
ORD.forEach((t,i)=>{const b=h("button",null,t,$("place"));b.type="button";b.addEventListener("click",()=>{PLACE=i;chart();});});
let timer=null;const later=()=>{clearTimeout(timer);timer=setTimeout(draw,180);};
$("a").addEventListener("input",later);$("b").addEventListener("input",later);
draw();
})();
