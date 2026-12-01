(function(){
"use strict";
const $=s=>document.querySelector(s);
const NS="http://www.w3.org/2000/svg";
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function el(n,a,p){const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;}
const fmt=n=>n.toLocaleString("en-US");
// Commas into a number held as text, for values too big for ordinary arithmetic.
const group=t=>t.replace(/\B(?=(\d{3})+(?!\d))/g,",");

/* ---------- every prime up to 100,000 ---------- */
// A plain sieve: cross out the multiples of each prime in turn. Whatever is left is prime.
const LIMIT=100000;
const crossed=new Uint8Array(LIMIT+1),PRIMES=[];
for(let i=2;i<=LIMIT;i++){
  if(crossed[i])continue;
  PRIMES.push(i);
  for(let j=i*i;j<=LIMIT;j+=i)crossed[j]=1;
}
const isPrime=n=>n>=2&&n<=LIMIT&&!crossed[n];
// Happy numbers: square each digit and add them up, over and over. Happy ones reach 1.
// Every other number falls into the loop 4, 16, 37, 58, 89, 145, 42, 20.
function happy(n){
  while(n!==1&&n!==4){let s=0;for(;n>0;n=Math.floor(n/10)){const d=n%10;s+=d*d;}n=s;}
  return n===1;
}

// Every family on the site. pre: numbers given outright. seeds: the start of each thread.
// Then each thread follows "times mul, plus add".
const FAMS=[
  {name:"0101",href:"../holy1010/",pre:[],seeds:[1],mul:4,add:1},
  {name:"1010",href:"../holy1010/",pre:[],seeds:[2],mul:4,add:2},
  {name:"97s",href:"../67/",pre:[1,3],seeds:[7],mul:2,add:-1},
  {name:"67s",href:"../67/",pre:[1,3],seeds:[7],mul:2,add:-3},
  {name:"1null1s",href:"../101/",pre:[1],seeds:[3],mul:2,add:-1},
  {name:"null1nulls",href:"../101/",pre:[0],seeds:[0],mul:2,add:2},
  {name:"000111s",href:"../111000/",pre:[],seeds:[1,3,7],mul:64,add:7},
  {name:"111000s",href:"../111000/",pre:[],seeds:[8,24,56],mul:64,add:56}
];
// The members of a family that are no bigger than max, in order.
function membersUpTo(f,max){
  const out=f.pre.slice(),th=f.seeds.slice();
  th.forEach(v=>out.push(v));
  for(let t=0;;t=(t+1)%th.length){const v=f.mul*th[t]+f.add;if(v>max)break;th[t]=v;out.push(v);}
  return out;
}
const inFam=new Map(); // prime -> names of the families it belongs to
FAMS.forEach(f=>{
  f.small=membersUpTo(f,LIMIT);
  f.smallPrimes=Array.from(new Set(f.small.filter(isPrime)));
  f.smallPrimes.forEach(p=>{if(!inFam.has(p))inFam.set(p,[]);inFam.get(p).push(f.name);});
});
const HAPPY=PRIMES.filter(happy);

/* ---------- the headline numbers ---------- */
(function(){
  const box=$("#tiles");if(!box)return;
  const tile=(n,l)=>{const d=h("div",null,null,box);h("dt",null,l,d);h("dd",null,n,d);};
  tile(fmt(PRIMES.length),"primes up to 100,000");
  tile((PRIMES.length/LIMIT*100).toFixed(1)+"%","of all the numbers");
  tile(fmt(inFam.size),"of them are in a family");
  tile(fmt(HAPPY.length),"of them are happy");
})();

/* ---------- small bar charts ---------- */
function bars(box,rows,label){
  const mx=Math.max.apply(null,rows.map(r=>r[1]));
  rows.forEach(r=>{
    const row=h("div","brow",null,box);
    h("span","bl",r[0],row);
    const tr=h("div","btrack",null,row);
    if(r[1])h("div","bbar",null,tr).style.width=(r[1]/mx*100).toFixed(1)+"%";
    h("span","bn",fmt(r[1]),row);
    row.title=r[0]+": "+fmt(r[1])+" primes";
  });
  box.setAttribute("role","img");box.setAttribute("aria-label",label+": "+rows.map(r=>r[0]+" "+r[1]).join(", "));
}
(function(){
  const a=$("#byBlock"),b=$("#byEnd");if(!a||!b)return;
  const blocks=[];
  for(let i=0;i<10;i++)blocks.push([(i?fmt(i*10000):"0")+" to "+fmt((i+1)*10000),0]);
  PRIMES.forEach(p=>{blocks[Math.min(9,Math.floor(p/10000))][1]++;});
  bars(a,blocks,"Primes in each block of 10,000");
  const ends=[1,2,3,5,7,9].map(d=>["ends in "+d,PRIMES.filter(p=>p%10===d).length]);
  bars(b,ends,"Primes by last digit");
})();

/* ---------- the full list ---------- */
(function(){
  const box=$("#plist"),status=$("#plistStatus");if(!box)return;
  let mode="all",base="dec",pick=null;
  // Families to filter by: the eight above, then the later ones, each as the set of its primes up to 100,000.
  const growRight=bit=>{const out=[];let x=0;for(let i=1;;i++){x=2*x+bit(i);if(x>LIMIT)break;out.push(x);}return out;};
  const isFib=n=>{let a=1,b=2;while(a<n){const t=a+b;a=b;b=t;}return a===n;};
  const flip=list=>list.map((v,i)=>Math.pow(2,i+1)-1-v);
  const fibRows=growRight(i=>isFib(i)?1:0);
  const block=k=>{const seeds=[];for(let a=1;a<=k;a++)seeds.push(Math.pow(2,a)-1);return membersUpTo({pre:[],seeds,mul:Math.pow(4,k),add:Math.pow(2,k)-1},LIMIT);};
  const PICKS=FAMS.map(f=>[f.name,f.small]).concat([
    ["666s",growRight(i=>Number("1010011010"[(i-1)%10]))],
    ["357s",growRight(i=>Number("0101100101"[(i-1)%10]))],
    ["Fibonacci family",fibRows],
    ["Fibonacci mirror",flip(fibRows)],
    ["Prime family",growRight(i=>isPrime(i)?1:0)],
    ["0011s (blocks of two)",block(2)],
    ["00001111s (blocks of four)",block(4)],
    ["blocks of eight",block(8)]
  ]).map(r=>({name:r[0],set:new Set(r[1].filter(isPrime))}));
  const sel=$("#famPick");
  if(sel){
    PICKS.forEach((f,i)=>{const o=h("option",null,f.name+" ("+f.set.size+")",sel);o.value=String(i);});
    sel.addEventListener("change",()=>{pick=sel.value===""?null:PICKS[Number(sel.value)];draw();});
  }
  function draw(){
    box.textContent="";
    const frag=document.createDocumentFragment();let n=0;
    PRIMES.forEach(p=>{
      const fam=inFam.get(p),hp=happy(p);
      if(pick&&!pick.set.has(p))return;
      if(mode==="fam"&&!fam&&!pick)return;
      if(mode==="happy"&&!hp)return;
      n++;
      const s=h("span",fam?"pf":null,base==="bin"?p.toString(2):base==="b3"?p.toString(3):base==="b8"?p.toString(8):String(p),frag);
      if(base!=="dec"&&!fam)s.title=p+" in ordinary digits";
      if(fam)s.title=(base!=="dec"?p+" in ordinary digits. It":p)+" is in "+(fam.length>1?"these families: ":"the family ")+fam.join(", ");
      frag.appendChild(document.createTextNode(" "));
    });
    box.appendChild(frag);box.scrollTop=0;
    if(pick){status.textContent=(n?fmt(n):"No")+(mode==="happy"?" happy":"")+" prime"+(n===1?"":"s")+" up to 100,000 in the "+pick.name.replace(/ \(.*/,"")+(n?": "+PRIMES.filter(q=>pick.set.has(q)&&(mode!=="happy"||happy(q))).slice(0,40).map(fmt).join(", ")+".":".");return;}
    status.textContent=mode==="all"?"All "+fmt(n)+" primes up to 100,000. The highlighted ones are in a family. Scroll the box for more."
      :mode==="fam"?fmt(n)+" primes up to 100,000 that are in at least one family."
      :fmt(n)+" happy primes up to 100,000. The highlighted ones are in a family.";
  }
  document.querySelectorAll("[data-shown]").forEach(b=>b.addEventListener("click",()=>{
    base=b.dataset.shown;
    document.querySelectorAll("[data-shown]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
    draw();
  }));
  document.querySelectorAll("[data-list]").forEach(b=>b.addEventListener("click",()=>{
    mode=b.dataset.list;
    document.querySelectorAll("[data-list]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
    draw();
  }));
  draw();
})();

/* ---------- family members up to 100,000 ---------- */
(function(){
  const tb=$("#small");if(!tb)return;
  FAMS.forEach(f=>{
    const tr=h("tr",null,null,tb),th=h("th",null,null,tr),a=h("a",null,f.name,th);a.href=f.href;
    h("td",null,String(f.small.length),tr);
    h("td",null,String(f.smallPrimes.length),tr);
    const td=h("td","nums",null,tr);
    if(!f.smallPrimes.length)td.textContent="none";
    f.smallPrimes.forEach((p,i)=>{
      if(i)td.appendChild(document.createTextNode(", "));
      const s=h("span",happy(p)?"hp":null,fmt(p),td);if(happy(p))s.title=p+" is a happy prime";
    });
  });
})();

/* ---------- the big search ---------- */
// Worked out ahead of time by tools/prime_search.py: every member of every family up to
// MAX_BITS binary digits, tested for primality. index is the row in the family's wall.
const FOUND={"max_bits":20000,"sieve":2000000,"families":{"0101":{"tested":10000,"heavy":490,"primes":[{"index":2,"bits":3,"digits":1,"value":"5","happy":false}]},"1010":{"tested":10000,"heavy":0,"primes":[{"index":1,"bits":2,"digits":1,"value":"2","happy":false}]},"97s":{"tested":20000,"heavy":1934,"primes":[{"index":2,"bits":2,"digits":1,"value":"3","happy":false},{"index":3,"bits":3,"digits":1,"value":"7","happy":true},{"index":4,"bits":4,"digits":2,"value":"13","happy":true},{"index":7,"bits":7,"digits":2,"value":"97","happy":true},{"index":8,"bits":8,"digits":3,"value":"193","happy":true},{"index":10,"bits":10,"digits":3,"value":"769","happy":false},{"index":14,"bits":14,"digits":5,"value":"12289","happy":false},{"index":20,"bits":20,"digits":6,"value":"786433","happy":false},{"index":32,"bits":32,"digits":10,"value":"3221225473","happy":false},{"index":38,"bits":38,"digits":12,"value":"206158430209","happy":false},{"index":43,"bits":43,"digits":13,"value":"6597069766657","happy":false},{"index":68,"bits":68,"digits":21,"value":null,"happy":false},{"index":191,"bits":191,"digits":58,"value":null,"happy":true},{"index":203,"bits":203,"digits":61,"value":null,"happy":false},{"index":211,"bits":211,"digits":64,"value":null,"happy":false},{"index":278,"bits":278,"digits":84,"value":null,"happy":false},{"index":355,"bits":355,"digits":107,"value":null,"happy":false},{"index":410,"bits":410,"digits":124,"value":null,"happy":false},{"index":440,"bits":440,"digits":133,"value":null,"happy":false},{"index":536,"bits":536,"digits":162,"value":null,"happy":true},{"index":2210,"bits":2210,"digits":666,"value":null,"happy":false},{"index":2818,"bits":2818,"digits":849,"value":null,"happy":false},{"index":3170,"bits":3170,"digits":955,"value":null,"happy":false},{"index":3191,"bits":3191,"digits":961,"value":null,"happy":false},{"index":3914,"bits":3914,"digits":1179,"value":null,"happy":false}]},"67s":{"tested":20000,"heavy":1927,"primes":[{"index":2,"bits":2,"digits":1,"value":"3","happy":false},{"index":3,"bits":3,"digits":1,"value":"7","happy":true},{"index":4,"bits":4,"digits":2,"value":"11","happy":false},{"index":5,"bits":5,"digits":2,"value":"19","happy":true},{"index":7,"bits":7,"digits":2,"value":"67","happy":false},{"index":8,"bits":8,"digits":3,"value":"131","happy":false},{"index":13,"bits":13,"digits":4,"value":"4099","happy":false},{"index":16,"bits":16,"digits":5,"value":"32771","happy":false},{"index":17,"bits":17,"digits":5,"value":"65539","happy":true},{"index":19,"bits":19,"digits":6,"value":"262147","happy":false},{"index":29,"bits":29,"digits":9,"value":"268435459","happy":false},{"index":31,"bits":31,"digits":10,"value":"1073741827","happy":false},{"index":56,"bits":56,"digits":17,"value":"36028797018963971","happy":false},{"index":68,"bits":68,"digits":21,"value":null,"happy":false},{"index":85,"bits":85,"digits":26,"value":null,"happy":false},{"index":229,"bits":229,"digits":69,"value":null,"happy":true},{"index":391,"bits":391,"digits":118,"value":null,"happy":false},{"index":785,"bits":785,"digits":237,"value":null,"happy":false},{"index":1111,"bits":1111,"digits":335,"value":null,"happy":false},{"index":1705,"bits":1705,"digits":513,"value":null,"happy":false},{"index":2009,"bits":2009,"digits":605,"value":null,"happy":false},{"index":2140,"bits":2140,"digits":644,"value":null,"happy":true},{"index":2192,"bits":2192,"digits":660,"value":null,"happy":true},{"index":2368,"bits":2368,"digits":713,"value":null,"happy":false},{"index":2371,"bits":2371,"digits":714,"value":null,"happy":false},{"index":4003,"bits":4003,"digits":1205,"value":null,"happy":false},{"index":4061,"bits":4061,"digits":1223,"value":null,"happy":false},{"index":4063,"bits":4063,"digits":1223,"value":null,"happy":false},{"index":4553,"bits":4553,"digits":1371,"value":null,"happy":false},{"index":5548,"bits":5548,"digits":1670,"value":null,"happy":false},{"index":8740,"bits":8740,"digits":2631,"value":null,"happy":false},{"index":17188,"bits":17188,"digits":5174,"value":null,"happy":false},{"index":17221,"bits":17221,"digits":5184,"value":null,"happy":false},{"index":17935,"bits":17935,"digits":5399,"value":null,"happy":false}]},"1null1s":{"tested":20000,"heavy":79,"primes":[{"index":2,"bits":2,"digits":1,"value":"3","happy":false},{"index":3,"bits":3,"digits":1,"value":"5","happy":false},{"index":5,"bits":5,"digits":2,"value":"17","happy":false},{"index":9,"bits":9,"digits":3,"value":"257","happy":false},{"index":17,"bits":17,"digits":5,"value":"65537","happy":false}]},"null1nulls":{"tested":20001,"heavy":0,"primes":[{"index":3,"bits":2,"digits":1,"value":"2","happy":false}]},"000111s":{"tested":10001,"heavy":1233,"primes":[{"index":2,"bits":2,"digits":1,"value":"3","happy":false},{"index":3,"bits":3,"digits":1,"value":"7","happy":true},{"index":4,"bits":7,"digits":2,"value":"71","happy":false},{"index":5,"bits":8,"digits":3,"value":"199","happy":false},{"index":8,"bits":14,"digits":5,"value":"12743","happy":true},{"index":10,"bits":19,"digits":6,"value":"291271","happy":false},{"index":13,"bits":25,"digits":8,"value":"18641351","happy":false},{"index":17,"bits":32,"digits":10,"value":"3340530119","happy":false},{"index":31,"bits":61,"digits":19,"value":null,"happy":false},{"index":32,"bits":62,"digits":19,"value":null,"happy":false},{"index":35,"bits":68,"digits":21,"value":null,"happy":true},{"index":44,"bits":86,"digits":26,"value":null,"happy":false},{"index":140,"bits":278,"digits":84,"value":null,"happy":false},{"index":158,"bits":314,"digits":95,"value":null,"happy":false},{"index":469,"bits":937,"digits":282,"value":null,"happy":false},{"index":575,"bits":1148,"digits":346,"value":null,"happy":false},{"index":680,"bits":1358,"digits":409,"value":null,"happy":false},{"index":1232,"bits":2462,"digits":742,"value":null,"happy":false},{"index":2447,"bits":4892,"digits":1473,"value":null,"happy":true},{"index":2888,"bits":5774,"digits":1739,"value":null,"happy":false},{"index":3191,"bits":6380,"digits":1921,"value":null,"happy":false},{"index":3416,"bits":6830,"digits":2056,"value":null,"happy":false},{"index":8159,"bits":16316,"digits":4912,"value":null,"happy":false}]},"111000s":{"tested":9999,"heavy":0,"primes":[]}}};
// Rows past my search where a prime is already known, from searches other people have published
// (the On-Line Encyclopedia of Integer Sequences, entries A002253 and A057732), up to row 100,000.
const PUBLISHED={"97s":[20911,34352,42296,42667,44687,48152,54794,55184,59975,80192],
  "67s":[20725,22733,25928,31855,33029,35755,38245,39797,40348,55457,58313]};
// How many primes there are in the first 100,000 numbers of each family, and how that is known.
const FIRST100K={"0101":["1","proved"],"1010":["1","proved"],"97s":["35","published searches"],"67s":["45","published searches"],
  "1null1s":["5","proved"],"null1nulls":["1","proved"],"000111s":["not known","I found no published search"],"111000s":["0","proved"]};
const TOP=100000;
(function(){
  const tb=$("#deep"),chart=$("#strip");if(!tb||!chart)return;
  FAMS.forEach(f=>{
    const r=FOUND.families[f.name],ps=r.primes;
    const tr=h("tr",null,null,tb),th=h("th",null,null,tr),a=h("a",null,f.name,th);a.href=f.href;
    h("td",null,fmt(r.tested),tr);
    h("td",null,String(ps.length),tr);
    const big=ps.length?ps[ps.length-1]:null;
    h("td",null,big?(big.value?group(big.value):fmt(big.digits)+" digits long"):"none",tr);
    h("td","nums",ps.length?ps.map(p=>p.index).join(", "):"none",tr);
    const k=FIRST100K[f.name],td=h("td",null,k[0],tr);h("span","muted small"," ("+k[1]+")",td);
  });
  // Where the primes fall, one strip per family. The scale is squeezed (each mark is ten times
  // further along than the last), because primes thin out as the numbers get longer.
  const W=720,L=78,R=40,ROW=26,T0=26,H=T0+FAMS.length*ROW+8;
  const x=b=>L+(Math.log10(Math.max(1,b))/Math.log10(TOP))*(W-L-R);
  chart.setAttribute("viewBox","0 0 "+W+" "+H);
  [1,10,100,1000,10000,100000].forEach(t=>{
    el("line",{x1:x(t),y1:T0-6,x2:x(t),y2:H-6,"class":"sgrid"},chart);
    el("text",{x:x(t),y:T0-11,"class":"stick"},chart).textContent="row "+fmt(t);
  });
  let total=0;
  FAMS.forEach((f,i)=>{
    const y=T0+i*ROW+ROW/2;
    el("text",{x:L-10,y:y+4,"class":"sname"},chart).textContent=f.name;
    el("line",{x1:L,y1:y,x2:W-R,y2:y,"class":"sline"},chart);
    FOUND.families[f.name].primes.forEach(p=>{
      total++;
      const c=el("circle",{cx:x(p.index).toFixed(1),cy:y,r:4.5,"class":"sdot "+(i%2?"sB":"sA")},chart);
      el("title",{},c).textContent=f.name+", row "+fmt(p.index)+": "+(p.value?group(p.value):"a prime "+fmt(p.digits)+" digits long");
    });
    (PUBLISHED[f.name]||[]).forEach(row=>{
      const c=el("circle",{cx:x(row).toFixed(1),cy:y,r:4,"class":"sring "+(i%2?"sB":"sA")},chart);
      el("title",{},c).textContent=f.name+", row "+fmt(row)+": a prime found by published searches";
    });
  });
  chart.setAttribute("aria-label","Where the primes fall in each family, by row. "+total+" found by my search, plus 21 further ones from published searches. They bunch at the start and thin out as the rows go on.");

  // Primes in each tenfold stretch of rows, for the three families that have plenty.
  const st=$("#stretch");if(!st)return;
  const EDGES=[[1,10],[11,100],[101,1000],[1001,10000],[10001,100000]];
  ["97s","67s","000111s"].forEach(name=>{
    const rows=FOUND.families[name].primes.map(p=>p.index).concat(PUBLISHED[name]||[]);
    const tr=h("tr",null,null,st);h("th",null,name,tr);
    EDGES.forEach((e,i)=>{
      const n=rows.filter(r=>r>=e[0]&&r<=e[1]).length;
      h("td",null,name==="000111s"&&i===4?"not searched":String(n),tr);
    });
  });
})();
/* ---------- the gaps between prime rows ---------- */
// For each family with plenty of primes: how many rows from one prime to the next.
// Rows past my search come from the published lists (PUBLISHED above).
(function(){
  const tb=$("#gaps"),box=$("#gapcharts");if(!tb||!box)return;
  const TOPV=100000,W=250,H=236,L=44,R=20,T=14,B=30;
  const sx=v=>L+(Math.log10(v)/5)*(W-L-R),sy=v=>H-B-(Math.log10(v)/5)*(H-T-B);
  ["67s","97s","000111s"].forEach((name,fi)=>{
    const rows=FOUND.families[name].primes.map(p=>p.index).concat(PUBLISHED[name]||[]);
    const gaps=rows.slice(1).map((r,i)=>r-rows[i]),ratio=rows.slice(1).map((r,i)=>r/rows[i]).sort((a,b)=>a-b);
    const med=ratio.length%2?ratio[(ratio.length-1)/2]:(ratio[ratio.length/2-1]+ratio[ratio.length/2])/2;
    const tr=h("tr",null,null,tb);h("th",null,name,tr);
    h("td",null,String(rows.length),tr);
    h("td",null,"× "+med.toFixed(2),tr);
    h("td",null,ratio.filter(v=>v<2).length+" of "+ratio.length,tr);
    h("td",null,fmt(Math.max.apply(null,gaps)),tr);
    h("td","nums",gaps.map(g=>fmt(g)).join(", "),tr);
    // one small chart per family: where a prime is (across) against how far to the next one (up)
    const fig=h("figure","gapfig "+(fi%2?"pB":"pA"),null,box);h("figcaption",null,name,fig);
    const svg=el("svg",{viewBox:"0 0 "+W+" "+H,"class":"gapsvg",role:"img"},null);fig.appendChild(svg);
    [1,10,100,1000,10000,100000].forEach(t=>{
      el("line",{x1:sx(t),y1:T,x2:sx(t),y2:H-B,"class":"sgrid"},svg);
      el("line",{x1:L,y1:sy(t),x2:W-R,y2:sy(t),"class":"sgrid"},svg);
      const short=t>=1000?(t/1000)+"k":String(t);
      el("text",{x:sx(t),y:H-B+14,"class":"stick"},svg).textContent=short;
      el("text",{x:L-6,y:sy(t)+3,"class":"stick yt"},svg).textContent=short;
    });
    el("line",{x1:sx(1),y1:sy(1),x2:sx(TOPV),y2:sy(TOPV),"class":"gdiag"},svg);
    el("text",{x:(L+W-R)/2,y:H-3,"class":"stick"},svg).textContent="row of a prime";
    rows.slice(0,-1).forEach((r,i)=>{
      const c=el("circle",{cx:sx(r).toFixed(1),cy:sy(gaps[i]).toFixed(1),r:4,"class":"gdot"},svg);
      el("title",{},c).textContent=name+": prime on row "+fmt(r)+", next one "+fmt(gaps[i])+" row"+(gaps[i]===1?"":"s")+" later";
    });
    svg.setAttribute("aria-label","Gaps between prime rows in the "+name+". The gaps grow in step with the row number and stay mostly below the dashed line, where the gap equals the row.");
  });
})();
/* ---------- the primes in base 3 ---------- */
// Base 3 counts in threes, so the last digit is the prime modulo 3. Everything here is counted
// from the list of primes up to 100,000 made at the top of this file.
(function(){
  const tb=$("#b3pairs");if(!tb)return;
  const odd=PRIMES.filter(p=>p>3),last={1:0,2:0},pair={11:0,12:0,21:0,22:0};
  odd.forEach((p,i)=>{last[p%3]++;if(i)pair[(odd[i-1]%3)*10+p%3]++;});
  const total=odd.length-1,pc=v=>(v/total*100).toFixed(1)+"%";
  [["ends in 1",11,12],["ends in 2",21,22]].forEach(r=>{
    const tr=h("tr",null,null,tb);h("th",null,"This prime "+r[0],tr);
    h("td",null,fmt(pair[r[1]])+" ("+pc(pair[r[1]])+")",tr);h("td",null,fmt(pair[r[2]])+" ("+pc(pair[r[2]])+")",tr);
  });
  const same=pair[11]+pair[22];
  $("#b3switch").textContent="Up to 100,000 the next prime repeats the last digit "+pc(same)+" of the time and switches "+pc(total-same)+" of the time. If the endings were independent it would be 50 and 50.";
  $("#b3last").textContent="Past 3, "+fmt(last[1])+" primes end in 1 and "+fmt(last[2])+" end in 2. None can end in 0, because that would make it a multiple of 3.";
  let oddOnes=0,pal=0;const allOnes=[];
  PRIMES.forEach(p=>{
    const t=p.toString(3);
    if(p>2&&(t.split("1").length-1)%2===1)oddOnes++;
    if(t===t.split("").reverse().join(""))pal++;
    if(/^1+$/.test(t))allOnes.push(p);
  });
  $("#b3ones").textContent="Checked on this list: "+fmt(oddOnes)+" of the "+fmt(PRIMES.length-1)+" primes past 2 have an odd number of 1s.";
  $("#b3shapes").textContent=pal+" of the primes up to 100,000 read the same backwards in base 3. Only "+allOnes.length+" are made of nothing but 1s: "+allOnes.map(p=>fmt(p)+" ("+p.toString(3)+")").join(" and ")+".";
})();
/* ---------- the primes in base 8 ---------- */
// The last base-8 digit is the prime modulo 8. Counted from the same list of primes up to 100,000.
(function(){
  const tb=$("#b8last");if(!tb)return;
  const MAX=100000,ENDS=[1,3,5,7],odd=PRIMES.filter(p=>p>2);
  // every number up to 100,000 that is: two squares added, a square plus twice a square, a square minus twice a square
  const two=new Set(),plus=new Set(),minus=new Set();
  for(let x=0;x*x<=MAX;x++)for(let y=0;x*x+y*y<=MAX;y++)two.add(x*x+y*y);
  for(let x=0;x*x<=MAX;x++)for(let y=0;x*x+2*y*y<=MAX;y++)plus.add(x*x+2*y*y);
  for(let y=0;y<=320;y++)for(let x=0;x*x-2*y*y<=MAX;x++){const v=x*x-2*y*y;if(v>0)minus.add(v);}
  const EX={1:"17 is 21. It's 1 + 16, and 9 + 8, and 25 − 8",3:"11 is 13. It's 9 + 2",5:"13 is 15. It's 4 + 9",7:"23 is 27. It's 25 − 2"};
  const say=(n,of)=>n===of?"every one":n===0?"none":fmt(n)+" of "+fmt(of);
  ENDS.forEach(d=>{
    const ps=odd.filter(p=>p%8===d),tr=h("tr",null,null,tb);
    h("th",null,"Ends in "+d,tr);h("td",null,fmt(ps.length),tr);
    [two,plus,minus].forEach(set=>{const n=ps.filter(p=>set.has(p)).length;h("td",n===ps.length?"yes":null,say(n,ps.length),tr);});
    h("td",null,EX[d],tr);
  });
  const pair={},total=odd.length-1;
  odd.forEach((p,i)=>{if(i){const k=(odd[i-1]%8)*10+p%8;pair[k]=(pair[k]||0)+1;}});
  const pc=v=>(v/total*100).toFixed(1)+"%",pb=$("#b8pairs");let same=0;
  ENDS.forEach(a=>{
    const tr=h("tr",null,null,pb);h("th",null,"This prime ends in "+a,tr);
    ENDS.forEach(b=>{const v=pair[a*10+b]||0;if(a===b)same+=v;h("td",a===b?"dim":null,pc(v),tr);});
  });
  $("#b8switch").textContent="Up to 100,000 the next prime repeats the last base-8 digit only "+pc(same)+" of the time. With four endings to choose from, chance would give 25%.";
  let pal=0;const oneDigit=[];
  PRIMES.forEach(p=>{const t=p.toString(8);if(t===t.split("").reverse().join(""))pal++;if(t.length>1&&/^(.)\1+$/.test(t))oneDigit.push(p);});
  $("#b8shapes").textContent="Checked on this list: the only prime up to 100,000 written with one digit repeated is "+oneDigit.map(p=>fmt(p)+" ("+p.toString(8)+")").join(", ")+". "+pal+" primes read the same backwards.";
})();
/* ---------- the 60-hour clocks ---------- */
// Data from tools/family_clock.py (clock.js). An hour is the power of two, k, modulo 60.
(function(){
  const C=window.CLOCK;if(!C||!$("#clock67"))return;
  const draw=(id,f,label)=>{
    const box=$(id);let live=0;
    for(let hr=0;hr<C.clock;hr++){
      const dead=f.dead[String(hr)],n=f.known_by_hour[String(hr)]||0;
      const s=h("span",dead?null:"live"+(n?"":" none"),null,box);
      h("b",null,dead?"÷"+dead:String(n),s);h("i",null,String(hr),s).style.fontStyle="normal";
      s.title=dead?"Hour "+hr+": every number here divides by "+dead:"Hour "+hr+": "+n+" known prime"+(n===1?"":"s");
      if(!dead)live++;
    }
    box.setAttribute("aria-label",label+": "+live+" of "+C.clock+" hours can hold a prime. Live hours: "+f.alive.join(", ")+".");
    return live;
  };
  const a=C.families["67s"],b=C.families["97s"];
  const la=draw("#clock67",a,"The 67s clock"),lb=draw("#clock97",b,"The 97s clock");
  $("#clockNote").textContent="The small number in each box is the hour: the power of two, divided by 60, remainder kept. For the 67s the row number is the power plus 1, and for the 97s it's the power plus 2. A few tiny primes sit on dead hours because they are the small prime itself: 5, 7, 11 and 13.";
  $("#clockAll").textContent="All "+a.known+" known 67s primes and all "+b.known+" known 97s primes are on live hours, apart from the tiny ones that are a clock prime themselves. That includes the published ones far past my own search, up to numbers millions of digits long. It has to be so, but it's a good check that the clock is drawn right.";
  $("#clockEven").textContent="Of the "+la+" live hours on each clock, 14 are even and 8 are odd. So primes should favour even powers about 64 to 36. They do: "+a.even+" of the "+a.known+" known 67s primes have an even power, and "+b.even+" of the "+b.known+" 97s primes.";
  $("#clockCast").textContent="Sieving every power from 40 to "+fmt(C.limit)+" with all the primes under "+fmt(C.sieve)+" leaves "+(a.survivors/a.rows*100).toFixed(1)+"% of them standing. Those survivors should hold about "+a.expected+" primes for the 67s, and they hold "+a.found+". For the 97s it's "+b.expected+" expected and "+b.found+" found, which is on the low side: about a 1 in 20 shortfall.";
})();

// How many bits the nth prime has. PI2[b] is how many primes are below 2 to the b (from tools/prime_bits.py).
(function(){
  // PI2[1] is 0 here, not 1: the prime 2 is itself 2 to the 1, and it has two bits.
  const PI2=[0,0,2,4,6,11,18,31,54,97,172,309,564,1028,1900,3512,6542,12251,23000,43390,82025,155611,295947,564163,1077871,2063689,3957809,7603553,14630843,28192750,54400028,105097565,203280221,393615806,762939111,1480206279,2874398515];
  const TOP=2097152,cr=new Uint8Array(TOP+1),BP=[];
  for(let i=2;i<=TOP;i++){if(!cr[i]){BP.push(i);for(let j=i*i;j<=TOP;j+=i)cr[j]=1;}}
  const N=100000,bl=x=>x.toString(2).length;
  const guess=n=>n<6?[2,3,5,7,11][n-1]:n*(Math.log(n)+Math.log(Math.log(n))-1);
  const bandOf=n=>{for(let b=2;b<PI2.length;b++)if(n<=PI2[b])return b;return 0;};
  // the table
  const rows=$("#bitRows");
  for(let b=2;b<PI2.length;b++){
    const from=PI2[b-1]+1,to=PI2[b],cnt=to-from+1,prev=PI2[b-1]-PI2[b-2];
    const tr=document.createElement("tr");
    const ends=to<=BP.length?fmt(BP[from-1])+" to "+fmt(BP[to-1]):"";
    tr.innerHTML="<th>"+b+"</th><td>"+fmt(from)+" to "+fmt(to)+"</td><td>"+fmt(cnt)+"</td><td>"+(b>4?(cnt/prev).toFixed(2):"")+"</td><td>"+ends+"</td>";
    rows.appendChild(tr);
  }
  // live checks on the first 100,000
  let table=0,right=0,ex={},lastOdd=0;
  for(let n=1;n<=N;n++){
    const b=bl(BP[n-1]);
    if(bandOf(n)===b)table++;
    if(bl(Math.floor(guess(n)))===b)right++;
    const e=b-bl(n);ex[e]=(ex[e]||0)+1;if(e!==3&&e!==4)lastOdd=n;
  }
  let five=0;for(let b=6;b<PI2.length&&!five;b++)if(PI2[b]<Math.pow(2,b-4))five=PI2[b]+1;
  const r=b=>((PI2[b]-PI2[b-1])/(PI2[b-1]-PI2[b-2])).toFixed(2);
  $("#bitRatio").textContent="There are "+fmt(PI2[20]-PI2[19])+" primes with 20 bits and "+fmt(PI2[21]-PI2[20])+" with 21. The step is "+r(10)+" times at 10 bits, "+r(20)+" at 20, "+r(30)+" at 30 and "+r(36)+" at 36. It creeps towards 2 and never arrives, because primes thin out as numbers grow.";
  $("#bitForm").textContent="Checked here on the first "+fmt(N)+" primes: the formula gives the right bit count for "+fmt(right)+" of them. The "+fmt(N-right)+" misses all sit at the edge of a band, where the guess falls just the wrong side of a power of two. The band table is right for "+fmt(table)+" of "+fmt(N)+".";
  $("#bitExtra").textContent="Write the position in binary too. In the first "+fmt(N)+" primes the prime is 3 bits longer "+fmt(ex[3]||0)+" times and 4 bits longer "+fmt(ex[4]||0)+" times. Only "+fmt(N-(ex[3]||0)-(ex[4]||0))+" early ones differ, the last at position "+fmt(lastOdd)+". The extra grows very slowly: the first prime 5 bits longer than its position is number "+fmt(five)+".";
  // the lookup
  const inp=$("#bitN"),out=$("#bitOut"),gs=$("#bitGuess");
  function show(){
    const n=Math.floor(Number(inp.value));
    if(!(n>=1)||n>PI2[PI2.length-1]){out.textContent="Pick a position from 1 to "+fmt(PI2[PI2.length-1])+".";gs.textContent="";return;}
    const b=bandOf(n);
    let t="Prime number "+fmt(n)+" has "+b+" bits. Its band runs from position "+fmt(PI2[b-1]+1)+" to "+fmt(PI2[b])+".";
    if(n<=BP.length){const p=BP[n-1];t+=" It is "+fmt(p)+", which is "+p.toString(2)+" in binary.";}
    out.textContent=t;
    const g=Math.floor(guess(n)),gb=bl(g);
    gs.textContent="The formula guesses a prime near "+fmt(g)+", which has "+gb+" bits: "+(gb===b?"right.":"wrong, because this position is close to the edge of its band.");
  }
  inp.addEventListener("input",show);show();
})();
})();
