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

// Each family is three threads taken in turn. Every thread follows the same rule:
// 64 times the number, plus the family's ending.
//   the 000111s: 1, 3, 7, then 71, 199, 455...      x -> 64x + 7
//   the 111000s: 8, 24, 56, then 568, 1592, 3640... x -> 64x + 56
const DEF={a:{seeds:[1,3,7],add:7,name:"the 000111s"},b:{seeds:[8,24,56],add:56,name:"the 111000s"}};

/* ---------- the two walls ---------- */
// Laid out like a spreadsheet: place values across the top, bits right-aligned in 4-character fields.
// Each row adds one bit on the LEFT. The bits come in threes: wall A starts 111, wall B starts 000.
(function(){
  const more=$("#wallMore"),status=$("#wallStatus"),CAP=2000,COLS=40; // only the lowest COLS bits are drawn
  const SUP="⁰¹²³⁴⁵⁶⁷⁸⁹";
  const head=e=>(e<10?String(Math.pow(2,e)):"2"+String(e).split("").map(d=>SUP[d]).join("")).padStart(4," ");
  // Up to 12 digits are shown in full. Past that the number is shortened, with the full value in the tooltip.
  function show(v){
    const t=v.toString();
    return t.length<=12?v.toLocaleString("en-US"):"≈ "+t[0]+"."+t.slice(1,4)+" × 10^"+(t.length-1);
  }
  const W=[{el:$("#wallA"),first:1,v:0n,bits:""},{el:$("#wallB"),first:0,v:0n,bits:""}];
  W.forEach(w=>{
    const hd=h("div","wr whead",null,w.el);w.hbits=h("span",null,"",h("div","wbits",null,hd));h("span","wv","number",hd);
    w.rows=h("div",null,null,w.el);w.end_=h("div",null,null,w.el);
  });
  let k=0,heads="";
  function add(n){
    for(let i=0;i<n&&k<CAP;i++){
      const e=k;k++; // this row adds the bit worth 2^e
      if(e<COLS)heads=head(e)+heads;
      W.forEach(w=>{
        const bit=(Math.floor(e/3)%2===0)===(w.first===1)?1:0; // blocks of three, alternating
        if(bit)w.v+=1n<<BigInt(e);
        w.bits=("   "+bit+w.bits).slice(-4*COLS);
        const row=h("div","wr",null,w.rows);
        h("span",null,w.bits,h("div","wbits",null,row));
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

/* ---------- the ending loops ---------- */
// The last digit of each family, worked out from the first numbers until it repeats.
(function(){
  [["a","#loopA"],["b","#loopB"]].forEach(r=>{
    const d=DEF[r[0]],seq=d.seeds.map(BigInt);
    while(seq.length<24)seq.push(64n*seq[seq.length-3]+BigInt(d.add));
    const ends=seq.map(x=>Number(x%10n));
    let per=1;while(per<12&&!ends.slice(0,12).every((v,i)=>v===ends[i+per]))per++;
    const box=$(r[1]);
    ends.slice(0,per).forEach((v,i)=>{if(i)h("span",null,"→",box);h("span","d c-"+CAT[v],String(v),box);});
    h("span",null,"→ and round again",box);
    box.setAttribute("role","img");box.setAttribute("aria-label","Last digits repeat in the loop "+ends.slice(0,per).join(", "));
  });
})();

/* ---------- the digit tally ---------- */
// Slider stops. Counting is done lazily, only as far as the slider has been dragged.
// Each thread is kept as 7-digit chunks (lowest first), so "times 64, plus the ending"
// and the digit count are plain arithmetic.
const STOPS=[10,20,30,40,50,60,70,80,90,100,150,200,250,300,400,500,750,1000,1500,2000,3000,4000,5000,7500,10000,20000,50000,100000];
// Past 10,000 the counting is too slow for a browser, so those sizes were counted ahead of time
// with tools/count_families.js (node count_families.js 111000) and are stored here.
const LIVE_MAX=10000;
const PRE={"20000":{"a":{"all":[12036848,12052274,12040212,12043051,12040434,12043915,12038102,12041062,12035422,12041883],"first":[0,6011,3536,2481,1956,1577,1346,1143,1037,913],"second":[1332,1334,1334,1333,1334,4667,1332,4665,1333,1333],"last":[0,6667,0,3334,0,3333,0,3333,0,3333]},"b":{"all":[12044542,12048395,12042882,12033654,12046313,12048018,12042368,12032509,12049941,12042654],"first":[0,6033,3506,2518,1920,1590,1331,1175,1013,914],"second":[4665,1333,1334,1332,1334,1334,4666,1334,1334,1333],"last":[3333,0,3333,0,3334,0,3333,0,6667,0]}},"50000":{"a":{"all":[75237150,75275467,75253796,75260515,75239698,75279840,75248419,75268161,75250249,75264718],"first":[0,15049,8808,6242,4852,3955,3353,2898,2561,2282],"second":[3332,3334,3334,3333,3334,11667,3332,11665,3333,3333],"last":[0,16667,0,8334,0,8333,0,8333,0,8333]},"b":{"all":[75272366,75262407,75289960,75248948,75286928,75248316,75260818,75228392,75266591,75258439],"first":[0,15058,8793,6252,4838,3971,3338,2902,2553,2295],"second":[11665,3333,3334,3332,3334,3334,11666,3334,3334,3333],"last":[8333,0,8333,0,8334,0,8333,0,16667,0]}},"100000":{"a":{"all":[300983355,301054828,301040417,301011223,301016162,301061425,301031654,301058760,300990203,301057972],"first":[0,30094,17622,12478,9708,7912,6702,5788,5126,4570],"second":[6666,6666,6667,6666,6667,23333,6666,23333,6666,6667],"last":[0,33334,0,16667,0,16666,0,16667,0,16666]},"b":{"all":[301052794,301046949,301078368,301028408,301044049,301012468,301030702,301006337,301063233,301033005],"first":[0,30115,17590,12511,9674,7929,6685,5810,5105,4581],"second":[23332,6667,6667,6666,6668,6667,23333,6666,6666,6667],"last":[16666,0,16666,0,16667,0,16667,0,33334,0]}}};
const FAM={a:{},b:{}};
["a","b"].forEach(k=>{const f=FAM[k];f.q=[[0],[0],[0]];["all","first","second","last"].forEach(m=>{f[m]=new Array(10).fill(0);});f.A=[];f.F=[];f.S=[];f.L=[];});
function need(n){
  n=Math.min(n,LIVE_MAX);
  ["a","b"].forEach(k=>{
    const f=FAM[k],d=DEF[k];
    while(f.A.length<n){
      const i0=f.A.length,q=f.q[i0%3]; // which thread this number belongs to
      if(i0<3){q.length=1;q[0]=d.seeds[i0];}
      else{
        let c=d.add;
        for(let i=0;i<q.length;i++){const t=q[i]*64+c;c=Math.floor(t/10000000);q[i]=t-c*10000000;}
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
// The one-digit numbers are 1, 3, 7 on the left and 8 on the right. Their single digit is both first and last.
const SINGLE={a:n=>[0,1,0,n>1?1:0,0,0,0,n>2?1:0,0,0],b:()=>[0,0,0,0,0,0,0,0,1,0]};
let dMode="all",dView="both",dZoom=false;
const who=()=>dView==="both"?"both families together":DEF[dView].name;
function setHead(l,r,c){const s=document.querySelectorAll(".dhead .mid span");s[0].textContent=l;s[1].textContent=r;$(".dhead .r").textContent=c;}
function counts(k,n){
  if(k==="both"){const a=counts("a",n),b=counts("b",n);return a.map((v,i)=>v+b[i]);} // both families tallied together
  const p=PRE[n],f=FAM[k];
  const A=p?p[k].all:f.A[n-1],F=p?p[k].first:f.F[n-1],S=p?p[k].second:f.S[n-1],L=p?p[k].last:f.L[n-1];
  if(dMode==="all")return A;if(dMode==="first")return F;if(dMode==="second")return S;if(dMode==="last")return L;
  const one=SINGLE[k](n);return A.map((v,i)=>v-F[i]-L[i]+one[i]); // the middle: everything between the first and last digit
}
const ENDS={first:" First digits never even out: this is Benford's law.",
  last:" Last digits never even out: they run in a fixed loop of six.",
  second:" The second-last digit tilts toward 5 and 7 in the 000111s, and toward 0 and 6 in the 111000s."};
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
// The 111000s count minus the 000111s count, digit by digit, biggest rise first.
function drawGap(n){
  setHead("← fewer in the 111000s","more in the 111000s →","000111s → 111000s");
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
  $("#diffSum").textContent=(top>0?"More in the 111000s: "+names(top)+" ("+sgn(top)+"). ":"")+(bot<0?"Fewer in the 111000s: "+names(bot)+" ("+sgn(bot)+"). ":"")+
    "Counted "+fmt(ta)+" digits in the 000111s and "+fmt(tb)+" in the 111000s. The biggest gap is "+(sh>=0.1?sh.toFixed(2):sh.toFixed(3))+"% of the digits counted.";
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

/* ---------- place by place ---------- */
// How often each digit lands in each place, counted from the end. Only the last five digits
// matter here, so the numbers are tracked modulo 100,000, where every family runs in a cycle.
// Tallying whole cycles (CYCLE numbers, after skipping the start) gives the exact long-run split.
(function(){
  const box=$("#places");if(!box)return;
  const M=100000,SKIP=60,CYCLE=7500,ROWS=["last","2nd last","3rd last","4th last","5th last"];
  const fams=[{cls:"pA",title:"The 000111s",seeds:[1,3,7],chain:false,step:x=>(64*x+7)%M},
    {cls:"pB",title:"The 111000s",seeds:[8,24,56],chain:false,step:x=>(64*x+56)%M}];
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
  const DEEP=[["The 000111s",[33.3333333,16.6666667,0.0,1.6,0.0,0.0,0.0085333,0.0021333,0.0]],["The 111000s",[33.3333333,16.6666667,0.0,1.0666667,0.2666667,0.0,0.0128,0.0,0.0]]];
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
/* ---------- other block sizes ---------- */
// Data from tools/block_search.py and tools/block_spread.py (blocks.js).
(function(){
  const B=window.BLOCKS,tb=$("#blockRows"),tt=$("#threadRows");if(!B||!tb||!tt)return;
  const ending=k=>k<=8?"0".repeat(k)+"1".repeat(k):k+" zeros, then "+k+" ones";
  const byBlock=new Map();
  B.threads.forEach(t=>{if(!byBlock.has(t.block))byBlock.set(t.block,[]);byBlock.get(t.block).push(t);});
  let best=null;
  byBlock.forEach((ts,k)=>{
    const live=k===1?[]:ts.filter(t=>t.tested>0);
    const e=live.reduce((s,t)=>s+t.expected,0),f=live.reduce((s,t)=>s+t.primes.length,0);
    const tr=h("tr",null,null,tb);h("th",null,String(k),tr);
    h("td",null,ending(k),tr);h("td",null,live.length+" of "+ts.length,tr);
    h("td",live.length?null:"dead",live.length?e.toFixed(1):"none",tr);
    h("td",live.length?null:"dead",live.length?String(f):"none",tr);
    if(live.length&&(!best||f>best.f))best={k,f,e};
    live.forEach(t=>{
      const r=h("tr",null,null,tt);h("th",null,String(k),r);
      h("td",null,String(t.lead),r);h("td",null,t.expected.toFixed(1),r);h("td",null,String(t.primes.length),r);
      h("td",null,t.primes.length?t.primes.map(fmt).join(", "):"none",r);
      h("td",null,t.small_primes.length?t.small_primes.join(", "):"none",r);
    });
  });
  const s=B.spread;
  $("#blockSay").textContent="Every block size found about as many primes as it was due. Across all "+s.live+" live threads the search found "+s.found+" primes where "+s.expected.toFixed(1)+" were expected. Blocks of two and three have the most only because they pack the most numbers into 20,000 bits. Three, four and eight aren't special.";
  $("#spreadSay").textContent="Taken together the spread is ordinary. In "+Math.round(s.share*100)+"% of random runs with the same odds, the threads come out at least this uneven. That makes the quiet thread of the 000111s look more like luck than a hidden rule.";
  $("#threadNote").textContent="Only the live threads are listed. Every number up to "+fmt(B.max_bits)+" bits was sieved with the primes under "+fmt(B.sieve)+", and the survivors were tested. The primes found are probable primes. Each one has that many bits, so the biggest are about 5,400 digits long.";
})();
})();
