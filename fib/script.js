(function(){
"use strict";
const $=s=>document.querySelector(s);
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const fmt=n=>n.toLocaleString("en-US");
// digit colours: the groups from the digit families page (4 2 1, 3 6 9, 7, 5, 8; 0 counts as evil with 4 and 2)
const CAT={0:"evil n0",1:"god n1",2:"evil n2",4:"evil n4",3:"good n3",6:"good n6",9:"good n9",7:"best n7",5:"neutral n5",8:"gate n8"};
// Colour modes. Each digit chip and bar carries a class for its digit (n0 to n9, set in CAT above
// and added to the chips already in the page below). The stylesheet repaints them from <html data-hue>.
const HUEKEY={
  groups:[["c-god","the one 1"],["c-evil","the tail 0 4 2"],["c-good","the threes 3 6 9"],["c-best","seven 7"],["c-neutral","five 5"],["c-gate","the gate 8"]],
  parity:[["n1","odd"],["n0","even"]],
  balance:[["n1","divides 10: 1, 2, 5 and 0"],["n3","the rest"]],
  doubling:[["n1","the doubling loop 1 2 4 8 7 5"],["n3","3 and 6 swap"],["n9","9 and 0 stay put"]]
};
function setHue(m){
  if(!HUEKEY[m])m="groups";
  const r=document.documentElement;
  if(m==="groups")r.removeAttribute("data-hue");else r.setAttribute("data-hue",m);
  document.querySelectorAll("button[data-hue]").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.hue===m)));
  const k=document.getElementById("hueKey");
  if(k){k.textContent="";HUEKEY[m].forEach(p=>{const s=h("span","hk",null,k);h("span","sw "+p[0],null,s);s.appendChild(document.createTextNode(p[1]));});}
  try{localStorage.setItem("showcase-hue",m);}catch(e){}
}
document.querySelectorAll(".d").forEach(e=>{const t=e.textContent.trim();if(/^[0-9]$/.test(t))e.classList.add("n"+t);});
document.querySelectorAll("button[data-hue]").forEach(b=>b.addEventListener("click",()=>setHue(b.dataset.hue)));
{let m="groups";try{m=localStorage.getItem("showcase-hue")||"groups";}catch(e){}setHue(m);}

// Row n adds one bit on the RIGHT. In the Fibonacci family that bit is a 1 when n is a Fibonacci
// number (1, 2, 3, 5, 8, 13, 21...) and a 0 otherwise: 1, 3, 7, 14, 29, 58, 116, 233...
// The mirror swaps every bit: 0, 0, 0, 1, 2, 5, 11, 22, 45...
// So each new number is double the last one, plus that row's bit. The pattern never repeats.
const FIB=new Set();for(let x=1,y=2;x<=2000000;[x,y]=[y,x+y])FIB.add(x);
const NAME={a:"the Fibonacci family",b:"the mirror"};
const bitAt=(k,i)=>{const on=FIB.has(i+1)?1:0;return k==="a"?on:1-on;}; // the bit that number i+1 adds (i counts from 0)

/* ---------- the two walls ---------- */
// One row per number, bits left-aligned in 4-character fields, each row one bit longer on the right.
(function(){
  const more=$("#wallMore"),status=$("#wallStatus"),CAP=2000,COLS=40; // only the lowest COLS bits are drawn
  const head=n=>String(n).padStart(4," "); // column numbers: which bit of the pattern, counting from the left
  // Up to 12 digits are shown in full. Past that the number is shortened, with the full value in the tooltip.
  function show(v){
    const t=v.toString();
    return t.length<=12?v.toLocaleString("en-US"):"≈ "+t[0]+"."+t.slice(1,4)+" × 10^"+(t.length-1);
  }
  const W=[{el:$("#wallA"),k:"a",v:0n},{el:$("#wallB"),k:"b",v:0n}];
  W.forEach(w=>{
    const hd=h("div","wr whead",null,w.el);w.hbits=h("span",null,"",h("div","wbits",null,hd));h("span","wv","number",hd);
    w.rows=h("div",null,null,w.el);w.end_=h("div",null,null,w.el);
  });
  let k=0,heads="";
  function add(n){
    for(let i=0;i<n&&k<CAP;i++){
      k++;
      if(k<=COLS)heads=heads+head(k);
      W.forEach(w=>{
        w.v=2n*w.v+BigInt(bitAt(w.k,k-1));
        const bits=w.v.toString(2).padStart(k,"0").slice(0,COLS).split("").map(b=>"   "+b).join("");
        const row=h("div","wr"+(FIB.has(k)?" mark":""),null,w.rows);
        h("span",null,bits,h("div","wbits",null,row));
        const val=h("span","wv",show(w.v),row);val.title=w.v.toLocaleString("en-US");
      });
    }
    W.forEach(w=>{w.hbits.textContent=heads;});
    const done=k>=CAP;
    status.textContent=done?"That's "+CAP.toLocaleString("en-US")+" rows. The pattern never ends, but this page has to."
      :"Rows 1 to "+k+". Scroll either wall and they both keep going.";
    more.hidden=done;
  }
  add(12);
  more.addEventListener("click",()=>add(24));
  let lock=false; // scrolling one wall scrolls the other, so the same row stays level in both
  W.forEach((w,i)=>w.el.addEventListener("scroll",()=>{
    if(lock)return;lock=true;W[1-i].el.scrollTop=w.el.scrollTop;requestAnimationFrame(()=>{lock=false;});
  }));
  if("IntersectionObserver" in window){
    W.forEach(w=>new IntersectionObserver(es=>{if(es[0].isIntersecting)add(24);},{root:w.el,rootMargin:"300px"}).observe(w.end_));
  }
})();

/* ---------- how they end, measured ---------- */
// The pattern never repeats, so the endings never settle into a loop. Instead this counts how
// often each last digit and each digital root turns up in the first 100,000 rows. Only the
// remainders by 10 and by 9 are carried along, so it takes a moment, not a minute.
(function(){
  const N=100000;
  function bars(box,vals,from,label){
    if(!box)return;
    const mx=Math.max.apply(null,vals);
    for(let d=from;d<=9;d++){
      const row=h("div","srow",null,box);
      h("span","d c-"+CAT[d],String(d),row);
      const tr=h("div","strack c-"+CAT[d],null,row);
      if(vals[d])h("div","sbar",null,tr).style.width=Math.max(0.4,vals[d]/mx*100).toFixed(1)+"%";
      const pct=vals[d]/N*100;
      h("span","sval",(pct>=0.1?pct.toFixed(1):pct>0?pct.toFixed(3):"0")+"%",row);
      row.title=label+" "+d+": "+fmt(vals[d])+" of the first "+fmt(N)+" rows";
    }
    box.setAttribute("role","img");
    box.setAttribute("aria-label",label+" shares over the first "+fmt(N)+" rows: "+vals.slice(from).map((v,i)=>(i+from)+" "+(v/N*100).toFixed(1)+"%").join(", "));
  }
  [["a","#endsA","#rootsA"],["b","#endsB","#rootsB"]].forEach(r=>{
    let m10=0,m9=0,started=false;const last=new Array(10).fill(0),root=new Array(10).fill(0);
    for(let i=0;i<N;i++){
      const b=bitAt(r[0],i);if(b)started=true;
      m10=(2*m10+b)%10;m9=(2*m9+b)%9;
      last[m10]++;
      if(started)root[m9===0?9:m9]++; // the rows that are still 0 have no digital root
    }
    bars($(r[1]),last,0,"Last digit");bars($(r[2]),root,1,"Digital root");
  });
})();

/* ---------- the digit tally ---------- */
// Slider stops. Counting is done lazily, only as far as the slider has been dragged.
// Each number is kept as 7-digit chunks (lowest first), so "double it and add the next bit"
// and the digit count are plain arithmetic.
const STOPS=[10,20,30,40,50,60,70,80,90,100,150,200,250,300,400,500,750,1000,1500,2000,3000,4000,5000,7500,10000,20000,50000,100000];
// Past 10,000 the counting is too slow for a browser, so those sizes were counted ahead of time
// with tools/count_families.js (node count_families.js fib) and are stored here.
const LIVE_MAX=10000;
const PRE={"20000":{"a":{"all":[6028891,6022459,6024404,6021632,6023565,6017641,6024786,6017980,6022318,6014517],"first":[0,6021,3522,2499,1938,1584,1339,1159,1023,915],"second":[8133,1140,1546,1137,1543,1139,1544,1136,1543,1136],"last":[8625,5,2839,5,2838,4,2839,4,2838,3]},"b":{"all":[6018919,6027711,6020071,6023240,6018319,6022915,6016833,6022353,6017147,6010563],"first":[3,6020,3522,2498,1938,1584,1339,1158,1023,915],"second":[1525,2719,1518,2720,1519,2718,1520,2719,1519,1517],"last":[6,3797,5,3796,3,3796,4,3794,3,4796]}},"50000":{"a":{"all":[37639803,37632164,37634665,37623409,37637178,37620099,37628922,37625617,37634142,37641980],"first":[0,15052,8805,6247,4845,3959,3346,2901,2557,2288],"second":[9363,2368,7201,2367,7200,2367,7201,2366,7200,2364],"last":[26335,6,5911,5,5910,5,5911,4,5910,3]},"b":{"all":[37612595,37644906,37622334,37631971,37625108,37632924,37612437,37638699,37622160,37624534],"first":[3,15051,8804,6247,4845,3958,3348,2899,2557,2288],"second":[4161,6263,4156,6264,4156,6263,4157,6263,4156,4155],"last":[6,10388,5,10388,4,10387,5,10386,3,8428]}},"100000":{"a":{"all":[150530911,150533710,150546907,150495058,150535393,150509828,150514263,150504236,150529508,150511133],"first":[0,30103,17609,12494,9691,7918,6694,5800,5114,4577],"second":[14363,7369,12203,7367,12199,7368,12201,7364,12199,7364],"last":[26335,6,18411,6,18410,5,18411,4,18409,3]},"b":{"all":[150474178,150542165,150495841,150536594,150503492,150518047,150496335,150531703,150497535,150514433],"first":[3,30102,17610,12492,9691,7919,6694,5798,5116,4575],"second":[6659,15018,6654,15018,6653,15017,6654,15016,6652,6653],"last":[6,16632,5,16631,4,16631,5,16630,4,33452]}}};
const FAM={a:{q:[0]},b:{q:[0]}};
["a","b"].forEach(k=>{const f=FAM[k];["all","first","second","last"].forEach(m=>{f[m]=new Array(10).fill(0);});f.A=[];f.F=[];f.S=[];f.L=[];});
// The one-digit numbers are 1, 3, 7 in the Fibonacci family and 0, 0, 0, 1, 2, 5 in the mirror. Their single digit is both first and last.
const ONES={a:[1,3,7],b:[0,0,0,1,2,5]};
const SINGLE=(k,n)=>{const o=new Array(10).fill(0);ONES[k].slice(0,n).forEach(d=>{o[d]++;});return o;};
function need(n){
  n=Math.min(n,LIVE_MAX);
  ["a","b"].forEach(k=>{
    const f=FAM[k],q=f.q;
    while(f.A.length<n){
      const i0=f.A.length; // 0-based index of the number about to be counted
      if(i0<1){q.length=1;q[0]=bitAt(k,0);}
      else{
        let c=bitAt(k,i0);
        for(let i=0;i<q.length;i++){const t=q[i]*2+c;c=Math.floor(t/10000000);q[i]=t-c*10000000;}
        if(c>0)q.push(c);
      }
      const top=q.length-1;
      for(let i=0;i<top;i++){let v=q[i];for(let j=0;j<7;j++){f.all[v%10]++;v=(v/10)|0;}}
      let v=q[top],lead=0;do{lead=v%10;f.all[lead]++;v=(v/10)|0;}while(v>0);
      f.first[lead]++;f.last[q[0]%10]++;
      if(top>0||q[0]>=10)f.second[((q[0]/10)|0)%10]++;
      f.A.push(f.all.slice());f.F.push(f.first.slice());f.S.push(f.second.slice());f.L.push(f.last.slice());
    }
  });
}
let dMode="all",dView="both",dZoom=false;
const who=()=>dView==="both"?"both families together":NAME[dView];
function setHead(l,r,c){const s=document.querySelectorAll(".dhead .mid span");s[0].textContent=l;s[1].textContent=r;$(".dhead .r").textContent=c;}
function counts(k,n){
  if(k==="both"){const a=counts("a",n),b=counts("b",n);return a.map((v,i)=>v+b[i]);} // both families tallied together
  const p=PRE[n],f=FAM[k];
  const A=p?p[k].all:f.A[n-1],F=p?p[k].first:f.F[n-1],S=p?p[k].second:f.S[n-1],L=p?p[k].last:f.L[n-1];
  if(dMode==="all")return A;if(dMode==="first")return F;if(dMode==="second")return S;if(dMode==="last")return L;
  const one=SINGLE(k,n);return A.map((v,i)=>v-F[i]-L[i]+one[i]); // the middle: everything between the first and last digit
}
const ENDS={first:" First digits never even out: this is Benford's law.",
  last:" Last digits never even out: the rule that builds each family fixes them.",
  second:" The second-last digit is lopsided too, in both families."};
// The plain tally: digits 0 to 9 in order, bars from zero, share and count beside each.
function drawFreq(n){
  const c=counts(dView,n),tot=Math.max(1,c.reduce((x,y)=>x+y,0)),mx=Math.max(1,Math.max.apply(null,c));
  const sh=c.map(v=>v/tot*100),hi=Math.max.apply(null,sh),lo=Math.min.apply(null,sh),dp=hi-lo<0.5?(hi-lo<0.02?4:3):2;
  const box=$("#diff");box.textContent="";
  setHead("share of all the digits counted","","count");
  for(let d=0;d<10;d++){
    const row=h("div","drow",null,box);
    h("span","d c-"+CAT[d],String(d),row);
    const tr=h("div","track zero c-"+CAT[d],null,row),w=(c[d]/mx*70).toFixed(2);
    if(c[d]){const bar=h("div","bar from0",null,tr);bar.style.width=w+"%";}
    h("span","val",sh[d].toFixed(dp)+"%",tr).style.left="calc("+w+"% + 7px)";
    h("span","cnt",fmt(c[d]),row);
    row.title="Digit "+d+": "+fmt(c[d])+" of "+fmt(tot)+" digits";
  }
  const pick=v=>sh.map((s,d)=>s===v?d:-1).filter(d=>d>=0).join(", ");
  $("#diffSum").textContent="Counted "+fmt(tot)+" digits across the first "+fmt(n)+" numbers of "+(dView==="both"?"each family":who())+". Most common: "+pick(hi)+" ("+hi.toFixed(dp)+"%). Least common: "+pick(lo)+" ("+lo.toFixed(dp)+"%). An even split would be 10% each."+(ENDS[dMode]||"");
}
// The same tally drawn as gaps from an even 10%, on a fixed scale so the bars shrink as the counts even out.
function drawShare(n){
  const c=counts(dView,n),tot=Math.max(1,c.reduce((x,y)=>x+y,0)),rows=[];
  for(let d=0;d<10;d++)rows.push({d:d,c:c[d],s:c[d]/tot*100});
  rows.sort((p,q)=>q.s-p.s||p.d-q.d);
  const dp=rows[0].s-rows[9].s<0.5?(rows[0].s-rows[9].s<0.02?4:3):2;
  const full=dMode==="all"||dMode==="mid"?3:45; // percentage points that fill a bar
  const box=$("#diff");box.textContent="";
  setHead("← under 10%","over 10% →","count");
  rows.forEach(r=>{
    const row=h("div","drow",null,box);
    h("span","d c-"+CAT[r.d],String(r.d),row);
    const v=r.s-10,tr=h("div","track c-"+CAT[r.d],null,row),w=(Math.min(1,Math.abs(v)/full)*28).toFixed(2);
    if(Math.abs(v)>0.004){const bar=h("div","bar "+(v>0?"pos":"neg"),null,tr);bar.style.width=w+"%";}
    const val=h("span","val",r.s.toFixed(dp)+"%",tr);
    if(v>=0)val.style.left="calc(50% + "+w+"% + 7px)";else val.style.right="calc(50% + "+w+"% + 7px)";
    h("span","cnt",fmt(r.c),row);
  });
  $("#diffSum").textContent="In "+who()+", "+rows[0].d+" is the most common digit ("+rows[0].s.toFixed(dp)+"%) and "+rows[9].d+" the least ("+rows[9].s.toFixed(dp)+"%). An even split would be 10% each."+(ENDS[dMode]||" The bars use a fixed scale, so they shrink as the counts even out.");
}
const sgn=v=>(v>0?"+":v<0?"−":"")+fmt(Math.abs(v));
// The mirror's count minus the Fibonacci family's count, digit by digit, biggest rise first.
function drawGap(n){
  setHead("← fewer in the mirror","more in the mirror →","Fibonacci → mirror");
  const a=counts("a",n),b=counts("b",n),rows=[];
  for(let d=0;d<10;d++)rows.push({d:d,a:a[d],b:b[d],v:b[d]-a[d]});
  rows.sort((p,q)=>q.v-p.v||p.d-q.d);
  const mx=Math.max(1,Math.max.apply(null,rows.map(r=>Math.abs(r.v)))),box=$("#diff");box.textContent="";
  rows.forEach(r=>{
    const row=h("div","drow",null,box);
    h("span","d c-"+CAT[r.d],String(r.d),row);
    const tr=h("div","track c-"+CAT[r.d],null,row),w=(Math.abs(r.v)/mx*28).toFixed(2);
    if(r.v){const bar=h("div","bar "+(r.v>0?"pos":"neg"),null,tr);bar.style.width=w+"%";}
    const val=h("span","val",sgn(r.v),tr);
    if(r.v>=0)val.style.left="calc(50% + "+w+"% + 7px)";else val.style.right="calc(50% + "+w+"% + 7px)";
    h("span","cnt",r.a+" → "+r.b,row);
  });
  const names=v=>rows.filter(r=>r.v===v).map(r=>r.d).join(", ");
  const top=rows[0].v,bot=rows[9].v,ta=a.reduce((x,y)=>x+y,0),tb=b.reduce((x,y)=>x+y,0),sh=mx/Math.max(1,ta)*100;
  if(top===0&&bot===0){$("#diffSum").textContent="No difference at all. Every digit turns up exactly as often in the Fibonacci family as in the mirror ("+fmt(ta)+" digits each).";return;}
  $("#diffSum").textContent=(top>0?"More in the mirror: "+names(top)+" ("+sgn(top)+"). ":"")+(bot<0?"Fewer in the mirror: "+names(bot)+" ("+sgn(bot)+"). ":"")+
    "Counted "+fmt(ta)+" digits in the Fibonacci family and "+fmt(tb)+" in the mirror. The biggest gap is "+(sh>=0.1?sh.toFixed(2):sh.toFixed(3))+"% of the digits counted.";
}
function draw(){
  const n=STOPS[Number($("#terms").value)];need(n);
  $("#termsN").textContent=fmt(n);
  $("#termsWhat").textContent=dView==="both"?"numbers of each family, tallied together":dView==="diff"?"numbers of each family":"numbers of "+who();
  $("#zoom").disabled=dView==="diff";
  if(dView==="diff")drawGap(n);else(dZoom?drawShare:drawFreq)(n);
}
$("#terms").addEventListener("input",draw);
$("#zoom").addEventListener("change",e=>{dZoom=e.target.checked;draw();});
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>{
  dView=b.dataset.view;
  document.querySelectorAll("[data-view]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
  draw();
}));
document.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>{
  dMode=b.dataset.mode;
  document.querySelectorAll("[data-mode]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
  draw();
}));
draw();
/* ---------- primes in the mirror ---------- */
// Worked out ahead of time by tools/prime_search.py (python prime_search.py 20000 fib,fibmirror):
// the rows of the mirror, up to row MIRROR.tested, that are prime.
const MIRROR={tested:20000,rows:[5,6,7,12,15,16,20,25,71,79,108,116,248,312,397,497,620,724,884,1087,1100,1629,2289,3849,13061,15041],bigDigits:4527};
(function(){
  const el=$("#mirrorPrimes");if(!el)return;
  el.textContent="The mirror is odd on nearly every row, so it has far more chances. In its first "+fmt(MIRROR.tested)+" rows it has "+MIRROR.rows.length+" primes, on rows "+MIRROR.rows.map(r=>fmt(r)).join(", ")+". The biggest is "+fmt(MIRROR.bigDigits)+" digits long.";
})();
})();
