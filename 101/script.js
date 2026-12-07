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

// The 1null1s are a 1 at each end with zeros between: 1, 3, then double and take away 1 (5, 9, 17...).
// The null1nulls are the same rows with every bit swapped: 0, 0, then double and add 2 (2, 6, 14...).
const START={a:[1,3],b:[0,0]},ADD={a:-1,b:2};
const NAME={a:"the 1null1s",b:"the null1nulls"};
// Rows of the 1null1 wall that are prime: 3, 5, 17, 257 and 65,537, the only ones ever found.
const PRIME_ROWS=[2,3,5,9,17];

/* ---------- the two walls ---------- */
// Laid out like a spreadsheet: place values across the top, bits right-aligned in 4-character fields.
(function(){
  const more=$("#wallMore"),status=$("#wallStatus"),CAP=2000,COLS=40; // only the lowest COLS bits are drawn
  const SUP="⁰¹²³⁴⁵⁶⁷⁸⁹";
  const head=e=>(e<10?String(Math.pow(2,e)):"2"+String(e).split("").map(d=>SUP[d]).join("")).padStart(4," ");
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
      if(k<=COLS)heads=head(k-1)+heads;
      W.forEach(w=>{
        w.v=k<=2?BigInt(START[w.k][k-1]):2n*w.v+BigInt(ADD[w.k]);
        const bits=w.v.toString(2).padStart(k,"0").slice(-COLS).split("").map(b=>"   "+b).join("");
        const row=h("div","wr"+(w.k==="a"&&PRIME_ROWS.includes(k)?" mark":""),null,w.rows);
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

/* ---------- the ending loops ---------- */
// The last digit of each family, followed from the second row until it repeats.
(function(){
  [["a","#loopA"],["b","#loopB"]].forEach(r=>{
    let x=BigInt(START[r[0]][1]);const ends=[];
    for(let i=0;i<24;i++){ends.push(Number(x%10n));x=2n*x+BigInt(ADD[r[0]]);}
    let per=1;while(per<12&&!ends.slice(0,12).every((v,i)=>v===ends[i+per]))per++;
    const box=$(r[1]);if(!box)return;
    ends.slice(0,per).forEach((v,i)=>{if(i)h("span",null,"→",box);h("span","d c-"+CAT[v],String(v),box);});
    h("span",null,"→ and round again",box);
    box.setAttribute("role","img");box.setAttribute("aria-label","Last digits repeat in the loop "+ends.slice(0,per).join(", "));
  });
})();

/* ---------- the digit tally ---------- */
// Slider stops. Counting is done lazily, only as far as the slider has been dragged.
// Each number is kept as 7-digit chunks (lowest first), so "double it, then take away 1 or add 2"
// and the digit count are plain arithmetic.
const STOPS=[10,20,30,40,50,60,70,80,90,100,150,200,250,300,400,500,750,1000,1500,2000,3000,4000,5000,7500,10000,20000,50000,100000];
// Past 10,000 the counting is too slow for a browser, so those sizes were counted ahead of time
// with tools/count_families.js (node count_families.js 101) and are stored here.
const LIVE_MAX=10000;
const PRE={"20000":{"a":{"all":[6017749,6021606,6017118,6028315,6019126,6021814,6020033,6025008,6017927,6024294],"first":[0,6021,3522,2498,1938,1585,1339,1158,1023,916],"second":[1998,2000,2000,2000,2000,1999,2000,1999,2000,2000],"last":[0,1,0,5000,0,5000,0,4999,0,5000]},"b":{"all":[6022750,6021605,6022118,6023315,6024125,6016814,6025033,6020009,6017927,6019294],"first":[2,6020,3523,2497,1938,1584,1340,1158,1023,915],"second":[1998,2000,2000,2000,2000,1999,2000,1999,2000,2000],"last":[5001,0,5000,0,4999,0,5000,0,0,0]}},"50000":{"a":{"all":[37627710,37630465,37621811,37646648,37621699,37630983,37628482,37633851,37618664,37644656],"first":[0,15052,8803,6248,4845,3959,3347,2900,2557,2289],"second":[4998,5000,5000,5000,5000,4999,5000,4999,5000,5000],"last":[0,1,0,12500,0,12500,0,12499,0,12500]},"b":{"all":[37640211,37630464,37634311,37634148,37634198,37618483,37640982,37621352,37618664,37632156],"first":[2,15051,8804,6247,4845,3958,3348,2900,2557,2288],"second":[4998,5000,5000,5000,5000,4999,5000,4999,5000,5000],"last":[12501,0,12500,0,12499,0,12500,0,0,0]}},"100000":{"a":{"all":[150533974,150525648,150516680,150539352,150499533,150526505,150511528,150515412,150493592,150522704],"first":[0,30103,17610,12493,9691,7920,6695,5797,5115,4576],"second":[9998,10000,10000,10000,10000,9999,10000,9999,10000,10000],"last":[0,1,0,25000,0,25000,0,24999,0,25000]},"b":{"all":[150558975,150525647,150541680,150514352,150524532,150501505,150536528,150490413,150493592,150497704],"first":[2,30102,17611,12492,9691,7919,6696,5797,5115,4575],"second":[9998,10000,10000,10000,10000,9999,10000,9999,10000,10000],"last":[25001,0,25000,0,24999,0,25000,0,0,0]}}};
const FAM={a:{q:[0]},b:{q:[0]}};
["a","b"].forEach(k=>{const f=FAM[k];["all","first","second","last"].forEach(m=>{f[m]=new Array(10).fill(0);});f.A=[];f.F=[];f.S=[];f.L=[];});
// The one-digit numbers are 1, 3, 5, 9 in the 1null1s and 0, 0, 2, 6 in the null1nulls. Their single digit is both first and last.
const ONES={a:[1,3,5,9],b:[0,0,2,6]};
const SINGLE=(k,n)=>{const o=new Array(10).fill(0);ONES[k].slice(0,n).forEach(d=>{o[d]++;});return o;};
function need(n){
  n=Math.min(n,LIVE_MAX);
  ["a","b"].forEach(k=>{
    const f=FAM[k],q=f.q;
    while(f.A.length<n){
      const i0=f.A.length; // 0-based index of the number about to be counted
      if(i0<2){q.length=1;q[0]=START[k][i0];}
      else{
        let c=ADD[k];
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
  second:" The second-last digit has no lean in either family."};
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
// The null1nulls count minus the 1null1s count, digit by digit, biggest rise first.
function drawGap(n){
  setHead("← fewer in the null1nulls","more in the null1nulls →","1null1s → null1nulls");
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
  if(top===0&&bot===0){$("#diffSum").textContent="No difference at all. Every digit turns up exactly as often in the 1null1s as in the null1nulls ("+fmt(ta)+" digits each).";return;}
  $("#diffSum").textContent=(top>0?"More in the null1nulls: "+names(top)+" ("+sgn(top)+"). ":"")+(bot<0?"Fewer in the null1nulls: "+names(bot)+" ("+sgn(bot)+"). ":"")+
    "Counted "+fmt(ta)+" digits in the 1null1s and "+fmt(tb)+" in the null1nulls. The biggest gap is "+(sh>=0.1?sh.toFixed(2):sh.toFixed(3))+"% of the digits counted.";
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
  const M=100000,SKIP=60,CYCLE=2500,ROWS=["last","2nd last","3rd last","4th last","5th last"];
  const fams=[{cls:"pA",title:"The 1null1s",seeds:[1,3],chain:true,step:x=>(2*x-1+M)%M},
    {cls:"pB",title:"The null1nulls",seeds:[0,0],chain:true,step:x=>(2*x+2)%M}];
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
  const DEEP=[["The 1null1s",[25.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]],["The null1nulls",[25.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]]];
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
