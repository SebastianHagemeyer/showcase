(function(){
"use strict";
const NS="http://www.w3.org/2000/svg";
const $=s=>document.querySelector(s);
const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function el(n,a,p){const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;}
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const f1=x=>x.toFixed(1);
const fmt=n=>n.toLocaleString("en-US");
const CAT={0:"none n0",1:"god n1",2:"evil n2",4:"evil n4",3:"good n3",6:"good n6",9:"good n9",7:"best n7",5:"neutral n5",8:"gate n8"};
// Colour modes. Each digit chip and bar carries a class for its digit (n0 to n9, set in CAT above
// and added to the chips already in the page below). The stylesheet repaints them from <html data-hue>.
const HUEKEY={
  groups:[["c-god","god 1"],["c-evil","evil 4 2"],["c-good","good 3 6 9"],["c-best","best 7"],["c-neutral","neutral 5"],["c-gate","the gate 8"],["c-none","0 has none"]],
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
const root=n=>{const r=Number(n%9n);return r===0?9:r;};

/* ---------- the count ---------- */
// Slider stops. Counting is done lazily, only as far as the slider has been dragged,
// because the numbers get long: the 10,000th has about 6,000 digits.
// Each number is kept as a list of 7-digit chunks (lowest first), so the next one
// (4x + 1 or 4x + 2) and its digit count are plain arithmetic. BigInt-to-text was far too slow here.
const STOPS=[10,20,30,40,50,60,70,80,90,100,150,200,250,300,400,500,750,1000,1500,2000,3000,4000,5000,7500,10000,20000,50000,100000];
// Past 10,000 the counting is too slow for a browser (100,000 numbers is three billion digits a family),
// so those sizes were counted ahead of time with tools/count_families.js and are stored here.
const LIVE_MAX=10000;
const PRE={"20000":{"a":{"all":[12037246,12052759,12041408,12038331,12040894,12041215,12042273,12042668,12039292,12042390],"first":[0,6020,3522,2499,1937,1584,1339,1160,1024,915],"last":[0,10000,0,0,0,10000,0,0,0,0]},"b":{"all":[12043960,12040523,12048566,12046466,12041629,12042447,12041672,12035951,12040833,12042451],"first":[0,6022,3521,2499,1939,1583,1339,1160,1022,915],"last":[10000,0,10000,0,0,0,0,0,0,0]}},"50000":{"a":{"all":[75247657,75269551,75263397,75270392,75250249,75272357,75249330,75250610,75262667,75254973],"first":[0,15049,8805,6249,4843,3960,3346,2900,2559,2289],"last":[0,25000,0,0,0,25000,0,0,0,0]},"b":{"all":[75263620,75271448,75263861,75255020,75269414,75244593,75268428,75264631,75250977,75254245],"first":[0,15054,8803,6246,4848,3957,3349,2900,2556,2287],"last":[25000,0,25000,0,0,0,0,0,0,0]}},"100000":{"a":{"all":[301004932,301073750,301048756,301034620,301017526,301060319,301018028,301008913,301043019,301022485],"first":[0,30104,17610,12492,9692,7917,6695,5800,5115,4575],"last":[0,50000,0,0,0,50000,0,0,0,0]},"b":{"all":[301048134,301047219,301060534,301031244,301045099,301012570,301048294,301029345,301007625,301032386],"first":[0,30102,17609,12495,9690,7920,6694,5798,5116,4576],"last":[50000,0,50000,0,0,0,0,0,0,0]}}};
const FAM={a:{add:1,q:[1]},b:{add:2,q:[2]}};
["a","b"].forEach(k=>{const f=FAM[k];f.all=new Array(10).fill(0);f.first=new Array(10).fill(0);f.last=new Array(10).fill(0);f.A=[];f.F=[];f.L=[];});
// The only one-digit numbers are 1 and 5 (0101) and 2 (1010). Their single digit is both first and last.
const SINGLE={a:n=>[0,1,0,0,0,n>1?1:0,0,0,0,0],b:()=>[0,0,1,0,0,0,0,0,0,0]};
function need(n){
  n=Math.min(n,LIVE_MAX);
  ["a","b"].forEach(k=>{
    const f=FAM[k],q=f.q;
    while(f.A.length<n){
      const top=q.length-1;
      for(let i=0;i<top;i++){let v=q[i];for(let j=0;j<7;j++){f.all[v%10]++;v=(v/10)|0;}}
      let v=q[top],lead=0;do{lead=v%10;f.all[lead]++;v=(v/10)|0;}while(v>0);
      f.first[lead]++;f.last[q[0]%10]++;
      f.A.push(f.all.slice());f.F.push(f.first.slice());f.L.push(f.last.slice());
      let c=f.add;
      for(let i=0;i<q.length;i++){const t=q[i]*4+c;q[i]=t%10000000;c=(t/10000000)|0;}
      if(c)q.push(c);
    }
  });
}
let dMode="all",dView="both",dZoom=false;
const who=()=>dView==="both"?"both families together":"the "+(dView==="a"?"0101":"1010")+" family";
function setHead(l,r,c){const s=document.querySelectorAll(".dhead .mid span");s[0].textContent=l;s[1].textContent=r;$(".dhead .r").textContent=c;}
// One family on its own: each digit's share of all the digits counted so far, against an even 10%.
// The scale is fixed (3 percentage points fills a bar), so the bars visibly shrink as the counts even out.
function drawShare(n){
  const c=counts(dView,n),tot=Math.max(1,c.reduce((x,y)=>x+y,0)),rows=[];
  for(let d=0;d<10;d++)rows.push({d:d,c:c[d],s:c[d]/tot*100});
  rows.sort((p,q)=>q.s-p.s||p.d-q.d);
  const dp=rows[0].s-rows[9].s<0.5?(rows[0].s-rows[9].s<0.02?4:3):2; // more decimals as the digits close in
  const ends=dMode==="first"||dMode==="last",full=ends?45:3; // percentage points that fill a bar
  const box=$("#diff");box.textContent="";
  setHead("← under 10%","over 10% →","count");
  rows.forEach(r=>{
    const row=h("div","drow",null,box);
    h("span","d c-"+CAT[r.d],String(r.d),row);
    const v=r.s-10,tr=h("div","track c-"+CAT[r.d],null,row),w=(Math.min(1,Math.abs(v)/full)*28).toFixed(2);
    if(Math.abs(v)>0.004){const bar=h("div","bar "+(v>0?"pos":"neg"),null,tr);bar.style.width=w+"%";}
    const val=h("span","val",r.s.toFixed(dp)+"%",tr);
    if(v>=0)val.style.left="calc(50% + "+w+"% + 7px)";else val.style.right="calc(50% + "+w+"% + 7px)";
    h("span","cnt",String(r.c),row);
    row.title="Digit "+r.d+": "+r.c+" of "+tot+" digits";
  });
  $("#diffSum").textContent="In "+who()+", "+rows[0].d+" is the most common digit ("+rows[0].s.toFixed(dp)+"%) and "+rows[9].d+" the least ("+rows[9].s.toFixed(dp)+"%). An even split would be 10% each. "+(ends?(dMode==="first"?"First digits never even out: this is Benford's law.":"Last digits never even out: the rule that builds the family fixes them."):"The bars use a fixed scale, so they shrink as the counts even out.");
}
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
  const pick=v=>{const a=sh.map((s,d)=>s===v?d:-1).filter(d=>d>=0);return a.length>1?a.slice(0,-1).join(", ")+" and "+a[a.length-1]:String(a[0]);};
  $("#diffSum").textContent="Counted "+fmt(tot)+" digits across the first "+fmt(n)+" numbers of "+(dView==="both"?"each family":who())+". Most common: "+pick(hi)+" ("+hi.toFixed(dp)+"%). Least common: "+pick(lo)+" ("+lo.toFixed(dp)+"%). An even split would be 10% each."+
    (dMode==="first"?" First digits never even out: this is Benford's law.":dMode==="last"?" Last digits never even out: the rule that builds each family fixes them.":"");
}
const sgn=v=>(v>0?"+":v<0?"\u2212":"")+Math.abs(v);
function counts(k,n){
  if(k==="both"){const a=counts("a",n),b=counts("b",n);return a.map((v,i)=>v+b[i]);} // both families tallied together
  const p=PRE[n],A=p?p[k].all:FAM[k].A[n-1],F=p?p[k].first:FAM[k].F[n-1],L=p?p[k].last:FAM[k].L[n-1];
  if(dMode==="all")return A;if(dMode==="first")return F;if(dMode==="last")return L;
  const one=SINGLE[k](n);return A.map((v,i)=>v-F[i]-L[i]+one[i]); // the middle: everything between the first and last digit
}
function drawDiff(){
  const n=STOPS[Number($("#terms").value)];need(n);
  $("#termsN").textContent=fmt(n);
  $("#termsWhat").textContent=dView==="both"?"numbers of each family, tallied together":dView==="diff"?"numbers of each family":"numbers of "+who();
  $("#zoom").disabled=dView==="diff";
  if(dView!=="diff"){(dZoom?drawShare:drawFreq)(n);return;}
  setHead("← fewer","more →","0101 → 1010");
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
    h("span","cnt",r.a+" \u2192 "+r.b,row);
    row.title="Digit "+r.d+": "+r.a+" in the 0101 family, "+r.b+" in the 1010 family, difference "+sgn(r.v);
  });
  const names=v=>rows.filter(r=>r.v===v).map(r=>r.d).join(" and ");
  const sh=mx/Math.max(1,a.reduce((x,y)=>x+y,0))*100;
  const top=rows[0].v,bot=rows[9].v,ta=a.reduce((x,y)=>x+y,0),tb=b.reduce((x,y)=>x+y,0);
  $("#diffSum").textContent=(top>0?"Biggest rise: "+names(top)+" ("+sgn(top)+"). ":"")+(bot<0?"Biggest drop: "+names(bot)+" ("+sgn(bot)+"). ":"")+
    "Counted "+fmt(ta)+" digits in the 0101 family and "+fmt(tb)+" in the 1010 family. The biggest gap is "+(sh>=0.1?sh.toFixed(2):sh.toFixed(3))+"% of the digits counted.";
}
$("#terms").addEventListener("input",drawDiff);
$("#zoom").addEventListener("change",e=>{dZoom=e.target.checked;drawDiff();});
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>{
  dView=b.dataset.view;
  document.querySelectorAll("[data-view]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
  drawDiff();
}));
document.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>{
  dMode=b.dataset.mode;
  document.querySelectorAll("[data-mode]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
  drawDiff();
}));
drawDiff();

/* ---------- generic dial ---------- */
function buildDial(svg,o){
  svg.textContent="";
  const S=o.size,cx=S/2,cy=S/2+(o.dy||0),id=svg.id;
  const P=d=>{const a=(-90+d*360/o.m)*Math.PI/180;return{x:cx+o.R*Math.cos(a),y:cy+o.R*Math.sin(a),a:a};};
  const defs=el("defs",{},svg);
  ["","on"].forEach(k=>{
    const mk=el("marker",{id:id+"-arr"+k,viewBox:"0 0 10 10",refX:8.5,refY:5,markerUnits:"userSpaceOnUse",markerWidth:o.arrow,markerHeight:o.arrow,orient:"auto"},defs);
    el("path",{d:"M0,1 L10,5 L0,9 z","class":"arrhead "+k},mk);
  });
  const gM=el("g",{},svg),gE=el("g",{},svg),gN=el("g",{},svg);
  const edges={};
  for(let d=1;d<=o.m;d++){
    const t=o.map(d),a=P(d),b=P(t);let dd;
    if(t===d){
      const rot=(ang,rad)=>({x:a.x+rad*Math.cos(a.a+ang),y:a.y+rad*Math.sin(a.a+ang)});
      const s=rot(-0.62,o.r+2),e=rot(0.62,o.r+7),c1=rot(-0.78,o.r+o.loop),c2=rot(0.78,o.r+o.loop);
      dd="M"+f1(s.x)+","+f1(s.y)+" C"+f1(c1.x)+","+f1(c1.y)+" "+f1(c2.x)+","+f1(c2.y)+" "+f1(e.x)+","+f1(e.y);
    }else{
      const dx=b.x-a.x,dy=b.y-a.y;
      const c={x:(a.x+b.x)/2-dy*o.bow,y:(a.y+b.y)/2+dx*o.bow};
      const u=(p,q,rad)=>{const l=Math.hypot(q.x-p.x,q.y-p.y);return{x:p.x+(q.x-p.x)/l*rad,y:p.y+(q.y-p.y)/l*rad};};
      const s=u(a,c,o.r+2),e=u(b,c,o.r+7);
      dd="M"+f1(s.x)+","+f1(s.y)+" Q"+f1(c.x)+","+f1(c.y)+" "+f1(e.x)+","+f1(e.y);
    }
    edges[d]=el("path",{d:dd,"class":"edge","marker-end":"url(#"+id+"-arr)"},gE);
  }
  for(let d=1;d<=o.m;d++){
    const p=P(d),g=el("g",{"class":"node "+o.cls(d),transform:"translate("+f1(p.x)+","+f1(p.y)+")"},gN);
    el("circle",{r:o.r},g);
    const t=el("text",{"text-anchor":"middle",dy:"0.34em","font-size":o.font},g);t.textContent=o.label(d);
    if(o.onPick){
      g.setAttribute("tabindex","0");g.setAttribute("role","button");g.setAttribute("aria-label","Start from "+o.label(d));
      g.addEventListener("click",()=>o.onPick(d));
      g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();o.onPick(d);}});
    }
  }
  return{P:P,edges:edges,gM:gM,svg:svg,id:id};
}

/* ---------- main dial ---------- */
const RULES={
  x2:{f:n=>n*2n,pre:6,text:"<b>Doubling.</b> 1 goes to 2, then 4, 8, 7, 5 and back to 1. 3 and 6 swap places. 9 never moves. Nothing ever crosses from one group to another."},
  x5:{f:n=>n*5n,pre:6,text:"<b>Times 5 runs the doubling loop backwards.</b> That's because 2 &times; 5 = 10, and 10 adds up to 1. So 5 is the undo button for 2, and the three groups stay just as separate."},
  x3:{f:n=>n*3n,pre:2,text:"<b>Tripling pulls every digit into 3, 6 or 9</b> in one step, and into 9 in two. Nothing comes back out. Click a few digits to see them fall in."},
  holy:{f:n=>n*4n+1n,pre:9,text:"<b>The Holy 0101 rule</b> builds 1, 5, 21, 85, 341... Its digital roots go 1, 5, 3, 4, 8, 6, 7, 2, 9 and repeat. It's the only rule here that visits all nine digits and mixes the families."}
};
const MAX_STEPS=30;
let rule="x2",hist=[],lit=new Set(),dial=null,token=null,timer=null,animId=0;

function setTok(p){token.setAttribute("cx",f1(p.x));token.setAttribute("cy",f1(p.y));}
function rebuild(){
  const R=RULES[rule];
  dial=buildDial($("#dial"),{m:9,size:520,R:186,r:29,loop:52,bow:0.13,font:30,arrow:12,
    map:d=>root(R.f(BigInt(d))),label:d=>String(d),cls:d=>"c-"+CAT[d],onPick:d=>start(d,0)});
  for(let d=1;d<=4;d++){const a=dial.P(d),b=dial.P(9-d);el("line",{x1:f1(a.x),y1:f1(a.y),x2:f1(b.x),y2:f1(b.y),"class":"mirror"},dial.gM);}
  token=el("circle",{r:37,"class":"token"},dial.svg);
  $("#ruleText").innerHTML=R.text;
}
function paint(){
  for(let d=1;d<=9;d++){
    const on=lit.has(d),e=dial.edges[d];
    e.setAttribute("class","edge"+(on?" on":""));
    e.setAttribute("marker-end","url(#"+dial.id+"-arr"+(on?"on":"")+")");
  }
  const box=$("#strip");box.textContent="";
  const show=hist.slice(-12);
  if(hist.length>show.length)h("span","arr","...",box);
  show.forEach((n,i)=>{
    if(i)h("span","arr","→",box);
    const it=h("div","it",null,box);
    h("span","num",fmt(n),it);
    const r=root(n);h("span","d c-"+CAT[r],String(r),it);
  });
  box.scrollLeft=box.scrollWidth;
  const done=hist.length>MAX_STEPS;
  $("#step").disabled=done;$("#play").disabled=done;
  $("#hint").textContent=done?"That's "+MAX_STEPS+" steps. Press Reset or click a digit to go again.":"Top row is the real number, the circle under it is its digital root. Click any digit on the dial to start from it.";
}
function advance(){
  const n=hist[hist.length-1];
  lit.add(root(n));hist.push(RULES[rule].f(n));
  return root(n);
}
function moveToken(from){
  const to=dial.P(root(hist[hist.length-1]));
  const my=++animId;
  if(reduce){setTok(to);return;}
  const path=dial.edges[from],L=path.getTotalLength(),t0=performance.now();
  (function frame(t){
    if(my!==animId)return;
    const k=Math.min(1,Math.max(0,(t-t0)/420)),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    setTok(k<1?path.getPointAtLength(L*e):to);
    if(k<1)requestAnimationFrame(frame);
  })(t0);
}
function stop(){if(timer){clearInterval(timer);timer=null;}$("#play").textContent="Play";}
function start(d,pre){
  stop();animId++;hist=[BigInt(d)];lit=new Set();
  for(let i=0;i<pre;i++)advance();
  paint();setTok(dial.P(root(hist[hist.length-1])));
}
function step(){if(hist.length>MAX_STEPS){stop();return;}const from=advance();paint();moveToken(from);if(hist.length>MAX_STEPS)stop();}
$("#step").addEventListener("click",()=>{stop();step();});
$("#play").addEventListener("click",()=>{
  if(timer){stop();return;}
  $("#play").textContent="Pause";step();timer=setInterval(step,750);
});
$("#reset").addEventListener("click",()=>start(1,0));
$("#mirror").addEventListener("change",e=>$("#dial").classList.toggle("show-mirror",e.target.checked));
document.querySelectorAll("[data-rule]").forEach(b=>b.addEventListener("click",()=>{
  rule=b.dataset.rule;
  document.querySelectorAll("[data-rule]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
  rebuild();if($("#mirror").checked)$("#dial").classList.add("show-mirror");
  start(1,RULES[rule].pre);
}));
rebuild();start(1,RULES[rule].pre);

/* ---------- other bases ---------- */
const BASE_NOTES={
  4:"Digit sums work in threes here. 1 and 2 swap, and 3 sits alone.",
  8:"Digit sums work in sevens. 7 is prime, so nothing but 7 itself is cut off. And look at 1, 2, 4: in base 8 they close into a loop of their own.",
  10:"Our system. Digit sums work in nines, and 9 = 3 × 3, so 3 and 6 are cut off along with 9.",
  12:"Digit sums work in elevens. 11 is prime, so the other ten digits all join one giant loop.",
  16:"Digit sums work in fifteens. 15 = 3 × 5, so the cut-off group is bigger: every multiple of 3 or 5."
};
const gcd=(a,b)=>b?gcd(b,a%b):a;
function drawBase(b){
  const m=b-1,lab=d=>d.toString(b).toUpperCase(),map=d=>(2*d)%m||m;
  buildDial($("#bdial"),{m:m,size:360,R:128,r:m>11?16:19,loop:32,bow:0.13,font:m>11?16:19,arrow:9,dy:8,
    map:map,label:lab,cls:d=>"bn"+(gcd(d,m)>1?" apart":"")});
  const seen=new Set(),ul=$("#baseLoops");ul.textContent="";
  for(let d=1;d<=m;d++){
    if(seen.has(d))continue;
    const loop=[];let x=d;while(!seen.has(x)){seen.add(x);loop.push(lab(x));x=map(x);}
    h("li",null,loop.join(" → "),ul);
  }
  $("#baseNote").textContent=BASE_NOTES[b];
}
document.querySelectorAll("[data-base]").forEach(b=>b.addEventListener("click",()=>{
  document.querySelectorAll("[data-base]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
  drawBase(Number(b.dataset.base));
}));
drawBase(10);

/* ---------- the 4 2 1 trap ---------- */
const isPow2=n=>n>0n&&(n&(n-1n))===0n;
const isHoly=n=>n>1n&&isPow2(3n*n+1n);
let czVals=[],czPath=[];
function runCz(){
  const raw=$("#cz").value.replace(/[\s,]/g,""),msg=$("#czmsg");
  if(!/^\d{1,16}$/.test(raw)||BigInt(raw)<1n||BigInt(raw)>10n**15n){
    msg.textContent="Type a whole number from 1 to 1,000,000,000,000,000.";return;
  }
  let n=BigInt(raw);const start=n,path=[n];
  while(n!==1n&&path.length<6000){n=n%2n===0n?n/2n:3n*n+1n;path.push(n);}
  czPath=path;czVals=path.map(Number);
  const steps=path.length-1;let peak=path[0];path.forEach(v=>{if(v>peak)peak=v;});
  let lastOdd=null;for(let i=path.length-2;i>=0;i--){if(path[i]%2n===1n&&path[i]>1n){lastOdd=path[i];break;}}
  let s;
  if(start===1n||start===2n||start===4n)s=fmt(start)+" is already inside the loop.";
  else{
    s=fmt(start)+" reaches 1 in "+steps+" step"+(steps===1?"":"s")+(peak>start?" and climbs as high as "+fmt(peak)+" on the way. ":". ");
    if(isPow2(start))s+=(start===8n?"It's the door itself.":"It's a pure power of two, so it just halves all the way down, through 8.");
    else if(isHoly(start))s+="It's a Holy 0101 number: 3 × "+fmt(start)+" + 1 = "+fmt(3n*start+1n)+", a power of two, so it drops straight in.";
    else if(start%2n===0n&&isHoly(start/2n))s+="It's a Holy 1010 number. Halve it once and you're on "+fmt(start/2n)+", its 0101 twin, which drops straight in.";
    else s+="The last odd number on the way is "+fmt(lastOdd)+", a Holy 0101 number.";
  }
  msg.textContent=s;
  drawCz();listCz();
}
const CZ={W:720,H:230,l:10,r:10,t:30,b:26};
function czX(i){const n=czVals.length;return CZ.l+(CZ.W-CZ.l-CZ.r)*(n>1?i/(n-1):.5);}
function czY(v){const mx=Math.max.apply(null,czVals);return CZ.H-CZ.b-(CZ.H-CZ.t-CZ.b)*(v/mx);}
function czDefault(){
  let pi=0;czVals.forEach((v,i)=>{if(v>czVals[pi])pi=i;});
  $("#czread").textContent="Peak "+fmt(czPath[pi])+" at step "+pi+" of "+(czPath.length-1)+". Move across the chart to read any step.";
}
function drawCz(){
  const svg=$("#czchart");svg.textContent="";
  const n=czVals.length,base=CZ.H-CZ.b;
  let pts="";czVals.forEach((v,i)=>{pts+=f1(czX(i))+","+f1(czY(v))+" ";});
  el("line",{x1:CZ.l,y1:CZ.t,x2:CZ.W-CZ.r,y2:CZ.t,"class":"guide"},svg);
  el("line",{x1:CZ.l,y1:base,x2:CZ.W-CZ.r,y2:base,"class":"base"},svg);
  if(n>1){
    el("polygon",{points:f1(czX(0))+","+base+" "+pts+f1(czX(n-1))+","+base,"class":"area"},svg);
    el("polyline",{points:pts,"class":"line"},svg);
  }
  let peak=czPath[0];czPath.forEach(v=>{if(v>peak)peak=v;});
  el("text",{x:CZ.l,y:CZ.t-9},svg).textContent="peak "+fmt(peak);
  el("text",{x:CZ.l,y:CZ.H-7},svg).textContent="start";
  el("text",{x:CZ.W-CZ.r,y:CZ.H-7,"text-anchor":"end"},svg).textContent="step "+(n-1);
  el("circle",{cx:f1(czX(n-1)),cy:f1(czY(czVals[n-1])),r:5,"class":"end"},svg);
  const cross=el("line",{y1:CZ.t,y2:base,"class":"cross",visibility:"hidden"},svg);
  const dot=el("circle",{r:5,"class":"dot",visibility:"hidden"},svg);
  function at(e){
    const rc=svg.getBoundingClientRect(),px=(e.clientX-rc.left)/rc.width*CZ.W;
    let i=n>1?Math.round((px-CZ.l)/(CZ.W-CZ.l-CZ.r)*(n-1)):0;i=Math.max(0,Math.min(n-1,i));
    const x=f1(czX(i));cross.setAttribute("x1",x);cross.setAttribute("x2",x);
    dot.setAttribute("cx",x);dot.setAttribute("cy",f1(czY(czVals[i])));
    cross.setAttribute("visibility","visible");dot.setAttribute("visibility","visible");
    $("#czread").textContent="Step "+i+" of "+(n-1)+": "+fmt(czPath[i]);
  }
  svg.onpointermove=at;svg.onpointerdown=at;
  svg.onpointerleave=()=>{cross.setAttribute("visibility","hidden");dot.setAttribute("visibility","hidden");czDefault();};
  czDefault();
}
function listCz(){
  const box=$("#czpath");box.textContent="";
  const n=czPath.length,tailFrom=(n>=4&&czPath[n-4]===8n)?n-4:(czPath[0]<=4n?0:n);
  const add=i=>{
    const v=czPath[i];let c="pv";
    if(i>=tailFrom)c+=v===8n?" c-gate":v===1n?" c-god":" c-evil";else if(isHoly(v))c+=" holy";
    h("span",c,fmt(v),box);
  };
  if(n<=140){for(let i=0;i<n;i++)add(i);}
  else{for(let i=0;i<70;i++)add(i);h("span","loop","... "+(n-110)+" more ...",box);for(let i=n-40;i<n;i++)add(i);}
  h("span","loop","then 4, 2, 1 forever",box);
}
$("#czform").addEventListener("submit",e=>{e.preventDefault();runCz();});
[27,85,341,42,97,8].forEach(v=>{
  const b=h("button","chip",String(v),$("#czpresets"));b.type="button";
  b.addEventListener("click",()=>{$("#cz").value=String(v);runCz();});
});
runCz();

/* ---------- steps for every number ---------- */
// One dot per number: how big it is (log scale) against how many steps it takes to reach 1.
// Drawn on a canvas because there can be 100,000 dots.
(function(){
  const cv=$("#stepsChart");if(!cv)return;
  const ctx=cv.getContext("2d"),read=$("#stepsRead"),sum=$("#stepsSum");
  const pow2=n=>(n&(n-1))===0,holy=n=>n>1&&n%2===1&&pow2(3*n+1),twin=n=>n%2===0&&holy(n/2);
  const kind=n=>pow2(n)?3:holy(n)?1:twin(n)?2:0;
  const NAME=["","a Holy 0101 number","a Holy 1010 number","a power of two"];
  let LIM=10000,S=null,maxS=0,special=[],geo=null,hov=0,defText="";
  // Steps for 1..lim. Each number only walks until it drops below itself, then reuses that answer.
  function compute(lim){
    const s=new Uint16Array(lim+1);
    for(let n=2;n<=lim;n++){let x=n,c=0;while(x>=n){x=x%2===0?x/2:3*x+1;c++;}s[n]=c+s[x];}
    return s;
  }
  function setLim(lim){
    LIM=lim;S=compute(lim);maxS=0;special=[];let worst=1,tot=0;
    for(let n=1;n<=lim;n++){tot+=S[n];if(S[n]>maxS){maxS=S[n];worst=n;}if(kind(n))special.push(n);}
    const hs=special.filter(n=>kind(n)===1);
    defText="Slowest up to "+fmt(lim)+": "+fmt(worst)+", with "+maxS+" steps. Move over a dot to read it.";
    sum.textContent="Up to "+fmt(lim)+", the average number takes "+Math.round(tot/lim)+" steps. The Holy 0101 numbers in that range ("+hs.map(fmt).join(", ")+") take "+hs.map(n=>S[n]).join(", ")+".";
    hov=0;read.textContent=defText;draw();
  }
  function draw(){
    const r=cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1,W=r.width,H=r.height;
    if(!W||!H||!S)return;
    cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
    const cs=getComputedStyle(document.documentElement),col=k=>cs.getPropertyValue(k).trim();
    const line=col("--line"),muted=col("--muted"),edge=col("--edge"),fg=col("--fg"),bg=col("--bg");
    const K=[edge,col("--best"),col("--good"),col("--gate")];
    const L=40,R=14,T=14,B=28,yMax=Math.ceil(maxS/50)*50,lx=Math.log10(LIM);
    const px=n=>L+(W-L-R)*Math.log10(n)/lx,py=s=>H-B-(H-T-B)*s/yMax;
    geo={px:px,py:py};
    ctx.clearRect(0,0,W,H);ctx.font='500 11px "IBM Plex Mono",ui-monospace,Consolas,monospace';ctx.textBaseline="middle";ctx.lineWidth=1;
    for(let s=0;s<=yMax;s+=50){
      const y=Math.round(py(s))+.5;
      ctx.strokeStyle=line;ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(W-R,y);ctx.stroke();
      ctx.fillStyle=muted;ctx.textAlign="right";ctx.fillText(String(s),L-8,y);
    }
    const E=Math.round(lx);
    for(let e=0;e<=E;e++){
      ctx.fillStyle=muted;ctx.textAlign=e===0?"left":e===E?"right":"center";
      ctx.fillText(fmt(Math.pow(10,e)),px(Math.pow(10,e)),H-B+15);
    }
    ctx.textAlign="left";ctx.fillText("steps",L+6,T+2);
    // the floor: halving all the way
    ctx.strokeStyle=edge;ctx.setLineDash([2,5]);ctx.beginPath();ctx.moveTo(px(1),py(0));ctx.lineTo(px(LIM),py(Math.log2(LIM)));ctx.stroke();ctx.setLineDash([]);
    // every other number
    const d=LIM>20000?1.6:LIM>2000?2.2:3;
    ctx.fillStyle=edge;ctx.globalAlpha=LIM>20000?.6:.85;
    for(let n=1;n<=LIM;n++)if(!kind(n))ctx.fillRect(px(n)-d/2,py(S[n])-d/2,d,d);
    ctx.globalAlpha=1;
    // the special kinds on top, each with a ring so overlapping dots stay separate
    const rad=W<520?3.5:4.5;
    [3,2,1].forEach(k=>special.forEach(n=>{
      if(kind(n)!==k)return;
      ctx.beginPath();ctx.arc(px(n),py(S[n]),rad,0,Math.PI*2);ctx.fillStyle=K[k];ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=bg;ctx.stroke();
    }));
    if(hov){ctx.beginPath();ctx.arc(px(hov),py(S[hov]),rad+3.5,0,Math.PI*2);ctx.lineWidth=2;ctx.strokeStyle=fg;ctx.stroke();}
  }
  function pick(e){
    if(!geo)return;
    const r=cv.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top;let best=0,bd=1e9;
    special.forEach(n=>{const dx=geo.px(n)-mx,dy=geo.py(S[n])-my,q=dx*dx+dy*dy;if(q<bd){bd=q;best=n;}});
    if(bd>144){
      bd=400;best=0;
      for(let n=1;n<=LIM;n++){const dx=geo.px(n)-mx;if(dx>20||dx<-20)continue;const dy=geo.py(S[n])-my,q=dx*dx+dy*dy;if(q<bd){bd=q;best=n;}}
    }
    if(best===hov)return;
    hov=best;
    read.textContent=best?fmt(best)+" takes "+S[best]+" step"+(S[best]===1?"":"s")+(kind(best)?". It's "+NAME[kind(best)]+".":"."):defText;
    draw();
  }
  cv.addEventListener("pointermove",pick);cv.addEventListener("pointerdown",pick);
  cv.addEventListener("pointerleave",()=>{if(hov){hov=0;read.textContent=defText;draw();}});
  document.querySelectorAll("[data-lim]").forEach(b=>b.addEventListener("click",()=>{
    document.querySelectorAll("[data-lim]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
    setLim(Number(b.dataset.lim));
  }));
  // redraw when the size, the fonts or the colour theme change
  let raf=0;const again=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);};
  if("ResizeObserver" in window)new ResizeObserver(again).observe(cv);else window.addEventListener("resize",again);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(again);
  if(window.matchMedia)matchMedia("(prefers-color-scheme: dark)").addEventListener("change",again);
  new MutationObserver(again).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
  setLim(LIM);
})();

/* ---------- ways to sort ---------- */
const SORTS=[
  ["The binary count","At 50 numbers: digits the 1010 family has more of, then fewer of. This one shifts as you count more.",[[3,2,0,8,7,9],[4,1,5,6]],"On the plus side, by 11."],
  ["Doubling loops","Which digits chase each other when you keep doubling.",[[1,2,4,8,7,5],[3,6],[9]],"In the big loop, with 4 2 1 and with 7 and 5."],
  ["Mirror pairs","Partners that add to 9.",[[1,8],[2,7],[4,5],[3,6],[9]],"Opposite 1."],
  ["Undo partners","Multiply the pair and the digital root is 1. 3, 6 and 9 have no partner at all.",[[2,5],[4,7],[1],[8]],"Its own partner: 8 × 8 = 64, and 6 + 4 = 10, then 1."],
  ["Remainder by 3","What's left over after dividing by 3.",[[1,4,7],[2,5,8],[3,6,9]],"With 2 and 5."],
  ["The 4 2 1 trap","The loop every tested number falls into, and its one door.",[[4,2,1],[8]],"The only way in."]
];
const sorts=$("#sorts");
SORTS.forEach(s=>{
  const row=h("div","sort",null,sorts),a=h("div",null,null,row);
  h("div","name",s[0],a);h("div","muted small",s[1],a);
  const g=h("div","groups",null,row);
  s[2].forEach(grp=>{const w=h("span","grp",null,g);grp.forEach(d=>h("span","d c-"+CAT[d],String(d),w));});
  const w=h("div","where",null,row);h("b",null,"8: ",w);w.appendChild(document.createTextNode(s[3]));
});

/* ---------- place by place ---------- */
// How often each digit lands in each place, counted from the end. Only the last five digits
// matter here, so the numbers are tracked modulo 100,000, where every family runs in a cycle.
// Tallying whole cycles (CYCLE numbers, after skipping the start) gives the exact long-run split.
(function(){
  const box=$("#places");if(!box)return;
  const M=100000,SKIP=60,CYCLE=2500,ROWS=["last","2nd last","3rd last","4th last","5th last"];
  const fams=[{cls:"pA",title:"The 0101 family",seeds:[1],chain:true,step:x=>(4*x+1)%M},
    {cls:"pB",title:"The 1010 family",seeds:[2],chain:true,step:x=>(4*x+2)%M}];
  const notes=[];
  fams.forEach(f=>{
    const t=f.seeds.slice();
    while(t.length<SKIP+CYCLE)t.push(f.step(f.chain?t[t.length-1]:t[t.length-f.seeds.length]));
    const cyc=t.slice(SKIP),wrap=h("div","plbox "+f.cls,null,box);
    h("h4",null,f.title,wrap);
    const tb=h("table","pl",null,h("div","plwrap",null,wrap)),hr=h("tr",null,null,h("thead",null,null,tb));
    h("th","rl","place",hr);for(let d=0;d<10;d++)h("th",null,String(d),hr);
    const body=h("tbody",null,null,tb),uneven=[];
    ROWS.forEach((name,i)=>{
      const c=new Array(10).fill(0),p=Math.pow(10,i);
      cyc.forEach(x=>{c[Math.floor(x/p)%10]++;});
      const sh=c.map(v=>v/cyc.length*100),mx=Math.max.apply(null,sh);
      if(mx-Math.min.apply(null,sh)>0.005)uneven.push(name);
      const tr=h("tr",null,null,body);h("th","rl",name,tr);
      sh.forEach(v=>{const td=h("td",null,String(Number(v.toFixed(2))),tr);td.style.setProperty("--k",(v/Math.max(mx,25)*70).toFixed(1)+"%");});
    });
    // say only what the five rows show: deeper places are not worked out here
    const list=uneven.length>1?uneven.slice(0,-1).join(", ")+" and "+uneven[uneven.length-1]:uneven[0];
    notes.push(f.title+": "+(!uneven.length?"exactly even in all five places."
      :"uneven in the "+list+" place"+(uneven.length>1?"s":"")+(uneven.length<5?", and exactly 10% each in the other"+(uneven.length<4?"s":"")+" shown.":".")
       +(uneven[uneven.length-1]==="5th last"?" It fades as you go in, but it hasn't stopped by the fifth place.":"")));
  });
  $("#placesNote").textContent=notes.join(" ");
})();

/* ---------- how far in ---------- */
// The gap at each of the last nine places: the most common digit's share minus the least common's,
// in percentage points. Worked out exactly ahead of time by tools/places_deep.py, because the
// ninth place needs whole cycles of up to 2.3 million numbers.
(function(){
  const tb=$("#deep");if(!tb)return;
  const DEEP=[["0101 family",[50.0,20.0,0.0,0.8,0.0,0.032,0.0,0.00128,0.0]],["1010 family",[50.0,0.0,4.0,0.0,0.16,0.0,0.0064,0.0,0.000256]]];
  const hr=h("tr",null,null,h("thead",null,null,tb));h("th","rl","place from the end",hr);
  for(let i=1;i<=9;i++)h("th",null,String(i),hr);
  const body=h("tbody",null,null,tb);
  DEEP.forEach((r,ri)=>{
    const tr=h("tr",ri?"pB":"pA",null,body);h("th","rl",r[0],tr);
    r[1].forEach(v=>{
      const td=h("td",null,v===0?"0":String(v>=1?Number(v.toFixed(2)):Number(v.toPrecision(3))),tr);
      if(v>0)td.style.setProperty("--k",Math.max(8,Math.min(70,(Math.log10(v)+4)/6*70)).toFixed(1)+"%");
    });
  });
})();
})();
