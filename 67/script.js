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

// Both families start 1, 3, 7 (binary 1, 11, 111). After that each number is double the last,
// take away TAKE: 1 for the 97s (11 at the front), 3 for the 67s (11 at the back).
const TAKE={a:1,b:3};
const NAME={a:"the 97s",b:"the 67s"};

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
        w.v=k<=3?[1n,3n,7n][k-1]:2n*w.v-BigInt(TAKE[w.k]);
        const bits=w.v.toString(2).slice(-COLS).split("").map(b=>"   "+b).join("");
        const row=h("div","wr"+(k===7?" mark":""),null,w.rows);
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

/* ---------- the digit tally ---------- */
// Slider stops. Counting is done lazily, only as far as the slider has been dragged.
// Each number is kept as 7-digit chunks (lowest first), so "double it and take away 1 or 3"
// and the digit count are plain arithmetic.
const STOPS=[10,20,30,40,50,60,70,80,90,100,150,200,250,300,400,500,750,1000,1500,2000,3000,4000,5000,7500,10000,20000,50000,100000];
// Past 10,000 the counting is too slow for a browser, so those sizes were counted ahead of time
// with tools/count_families.js (node count_families.js 67) and are stored here.
const LIVE_MAX=10000;
const PRE={"20000":{"a":{"all":[6023258,6025298,6025079,6021331,6018528,6025466,6017314,6020120,6017324,6022793],"first":[0,6021,3521,2500,1938,1582,1338,1162,1023,915],"second":[2000,2000,1999,2000,2000,1999,1999,2000,2000,2000],"last":[0,1,0,5001,0,4999,0,5000,0,4999]},"b":{"all":[6016750,6027606,6016118,6024316,6018126,6022813,6019033,6026009,6016927,6025293],"first":[0,6022,3522,2498,1938,1584,1339,1159,1023,915],"second":[999,3000,1000,3000,1000,2999,1000,2999,1000,3000],"last":[0,5001,0,1,0,4999,0,5000,0,4999]}},"50000":{"a":{"all":[37624724,37637594,37630460,37630186,37627251,37638036,37613547,37637927,37624237,37649813],"first":[0,15052,8806,6246,4845,3960,3345,2901,2558,2287],"second":[5000,5000,4999,5000,5000,4999,4999,5000,5000,5000],"last":[0,1,0,12501,0,12499,0,12500,0,12499]},"b":{"all":[37625211,37645465,37619311,37636649,37619199,37633482,37625982,37636352,37616164,37647155],"first":[0,15053,8803,6248,4845,3958,3347,2901,2557,2288],"second":[2499,7500,2500,7500,2500,7499,2500,7499,2500,7500],"last":[0,12501,0,1,0,12499,0,12500,0,12499]}},"100000":{"a":{"all":[150500534,150532121,150521888,150525152,150507365,150532992,150495991,150524519,150501382,150560592],"first":[0,30103,17608,12495,9691,7917,6695,5800,5116,4575],"second":[10000,10000,9999,10000,10000,9999,9999,10000,10000,10000],"last":[0,1,0,25001,0,24999,0,25000,0,24999]},"b":{"all":[150528975,150555648,150511680,150519353,150494533,150531504,150506528,150520413,150488592,150527703],"first":[0,30104,17610,12493,9691,7919,6695,5798,5115,4575],"second":[4999,15000,5000,15000,5000,14999,5000,14999,5000,15000],"last":[0,25001,0,1,0,24999,0,25000,0,24999]}}};
const FAM={a:{q:[0]},b:{q:[0]}};
["a","b"].forEach(k=>{const f=FAM[k];["all","first","second","last"].forEach(m=>{f[m]=new Array(10).fill(0);});f.A=[];f.F=[];f.S=[];f.L=[];});
// The one-digit numbers are 1, 3 and 7, in both families. Their single digit is both first and last.
const SINGLE=n=>[0,1,0,n>1?1:0,0,0,0,n>2?1:0,0,0];
function need(n){
  n=Math.min(n,LIVE_MAX);
  ["a","b"].forEach(k=>{
    const f=FAM[k],q=f.q;
    while(f.A.length<n){
      const i0=f.A.length; // 0-based index of the number about to be counted
      if(i0<3){q.length=1;q[0]=[1,3,7][i0];}
      else{
        let c=-TAKE[k];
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
  const one=SINGLE(n);return A.map((v,i)=>v-F[i]-L[i]+one[i]); // the middle: everything between the first and last digit
}
const ENDS={first:" First digits never even out: this is Benford's law.",
  last:" Last digits never even out: the rule that builds each family fixes them.",
  second:" In the 67s the second-last digit leans odd, because adding 3 to a power of two ending in 8 carries over."};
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
// The 67s count minus the 97s count, digit by digit, biggest rise first.
function drawGap(n){
  setHead("← fewer in the 67s","more in the 67s →","97s → 67s");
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
  $("#diffSum").textContent=(top>0?"More in the 67s: "+names(top)+" ("+sgn(top)+"). ":"")+(bot<0?"Fewer in the 67s: "+names(bot)+" ("+sgn(bot)+"). ":"")+
    "Counted "+fmt(ta)+" digits in the 97s and "+fmt(tb)+" in the 67s. The biggest gap is "+(sh>=0.1?sh.toFixed(2):sh.toFixed(3))+"% of the digits counted.";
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

/* ---------- other blocks ---------- */
// A block of bits (it has to start and end with 1) worth p, with a growing gap of zeros:
//   at the front:  block, gap, 1      p x 2^(gap+1) + 1
//   at the back:   1, gap, block      2^(block length + gap) + p
// The last two digits of both repeat every 20 numbers, so 400 numbers taken well past the start
// (20 whole cycles) give the exact long-run split, not an estimate.
function blockFamily(bits,where,n){
  const p=BigInt("0b"+bits),L=BigInt(bits.length),out=[];
  for(let g=0n;g<BigInt(n);g++)out.push(where==="front"?p*(1n<<(g+1n))+1n:(1n<<(L+g))+p);
  return out;
}
function holyFamily(start,add,n){const out=[start];while(out.length<n)out.push(4n*out[out.length-1]+add);return out;}
function signature(seq){
  const s=seq.slice(40,440),last=new Array(10).fill(0),tens=new Array(10).fill(0),two=new Set();
  s.forEach(x=>{const m=Number(x%100n);last[m%10]++;tens[(m/10)|0]++;two.add(m);});
  const pc=a=>a.map(v=>v/s.length*100);
  return{last:pc(last),tens:pc(tens),two:two.size};
}
const listDigits=a=>{const d=a.map((v,i)=>v>0?i:-1).filter(i=>i>=0);return d.length===1?"always "+d[0]:d.slice(0,-1).join(", ")+" or "+d[d.length-1];};
function tensWords(t){
  const one=t.findIndex(v=>v>99.9);if(one>=0)return"always "+one;
  const odd=t[1]+t[3]+t[5]+t[7]+t[9];
  if(odd<0.1)return"always even";if(odd>99.9)return"always odd";
  if(odd>70)return"odd 3 times in 4";if(odd<30)return"even 3 times in 4";
  return"even spread";
}
function famPanel(box,cls,title,seq){
  const sg=signature(seq),f=h("div","fam "+cls,null,box);
  h("h3",null,title,f);
  h("p","nums",seq.slice(0,8).map(fmt).join(", ")+"...",f);
  h("p","bits","binary: "+seq.slice(0,4).map(x=>x.toString(2)).join(", ")+"...",f);
  const r1=h("div","sigrow",null,f);h("span","lab","last digit",r1);
  const ends=h("div","ends",null,r1);
  sg.last.forEach((v,d)=>{if(v>0){const e=h("span",null,null,ends);h("span","d c-"+CAT[d],String(d),e);e.appendChild(document.createTextNode(Math.round(v)+"%"));}});
  const r2=h("div","sigrow",null,f);h("span","lab","tens digit",r2);
  const mini=h("div","mini",null,r2),mx=Math.max.apply(null,sg.tens);
  sg.tens.forEach((v,d)=>{
    const m=h("div","mb c-"+CAT[d],null,mini);
    h("b",null,v>0?Math.round(v)+"%":"",m);h("i",null,null,m).style.height=(v/mx*100).toFixed(1)+"%";h("span",null,String(d),m);
  });
  mini.setAttribute("role","img");
  mini.setAttribute("aria-label","Tens digit shares: "+sg.tens.map((v,d)=>d+" "+Math.round(v)+"%").join(", "));
  h("p","verdict2","Last digit: "+listDigits(sg.last)+". Tens digit: "+tensWords(sg.tens)+". Uses "+sg.two+" of the 100 two-digit endings.",f);
}
function buildBlock(){
  const bits=$("#bin").value.trim(),msg=$("#bmsg"),box=$("#pair");
  if(!/^1[01]{0,10}1$/.test(bits)){msg.textContent="A block is 2 to 12 bits and has to start and end with 1, like 11, 101 or 11001.";return;}
  msg.textContent="The block "+bits+" is worth "+fmt(BigInt("0b"+bits))+".";
  box.textContent="";
  famPanel(box,"wA",bits+" at the front",blockFamily(bits,"front",440));
  famPanel(box,"wB",bits+" at the back",blockFamily(bits,"back",440));
}
$("#bform").addEventListener("submit",e=>{e.preventDefault();buildBlock();});
["11","111","101","1111","1001","1101","11001","1111101"].forEach(b=>{
  const c=h("button","chip",b,$("#bpresets"));c.type="button";
  c.addEventListener("click",()=>{$("#bin").value=b;buildBlock();});
});
buildBlock();

// Blocks of all ones, 2 to 9 bits: the same three columns repeat every four rows.
(function(){
  const tb=$("#ones tbody");
  for(let L=2;L<=9;L++){
    const bits="1".repeat(L),f=signature(blockFamily(bits,"front",440)),b=signature(blockFamily(bits,"back",440)),tr=h("tr",null,null,tb);
    h("th",null,bits,tr);h("td",null,fmt(Math.pow(2,L)-1),tr);
    h("td",null,listDigits(f.last),tr);h("td",null,listDigits(b.last),tr);h("td",null,tensWords(b.tens),tr);
  }
})();

// The ranking: fewest two-digit endings first, then the most lopsided tens place.
(function(){
  const rows=[["0101 family",holyFamily(1n,1n,440)],["1010 family",holyFamily(2n,2n,440)]];
  [["1111101","front"],["11001","front"],["101","front"],["1111","front"],["11","front"],["11","back"],["111","front"],["111","back"],["1101","back"],["101","back"]]
    .forEach(r=>rows.push([r[0]+" at the "+r[1]+(r[0]==="11"?(r[1]==="front"?" (the 97s)":" (the 67s)"):""),blockFamily(r[0],r[1],440)]));
  const data=rows.map(r=>{const sg=signature(r[1]);return{name:r[0],seq:r[1],sg:sg,tilt:Math.max.apply(null,sg.tens)-Math.min.apply(null,sg.tens)};});
  data.sort((p,q)=>p.sg.two-q.sg.two||q.tilt-p.tilt);
  const tb=$("#rank tbody");
  data.forEach(r=>{
    const tr=h("tr",null,null,tb);
    h("th",null,r.name,tr);h("td",null,r.seq.slice(0,5).map(fmt).join(", "),tr);
    h("td",null,listDigits(r.sg.last),tr);h("td",null,tensWords(r.sg.tens),tr);h("td",null,r.sg.two+" of 100",tr);
  });
})();

/* ---------- place by place ---------- */
// How often each digit lands in each place, counted from the end. Only the last five digits
// matter here, so the numbers are tracked modulo 100,000, where every family runs in a cycle.
// Tallying whole cycles (CYCLE numbers, after skipping the start) gives the exact long-run split.
(function(){
  const box=$("#places");if(!box)return;
  const M=100000,SKIP=60,CYCLE=2500,ROWS=["last","2nd last","3rd last","4th last","5th last"];
  const fams=[{cls:"pA",title:"The 97s",seeds:[1,3,7],chain:true,step:x=>(2*x-1+M)%M},
    {cls:"pB",title:"The 67s",seeds:[1,3,7],chain:true,step:x=>(2*x-3+M)%M}];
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
  const DEEP=[["The 97s",[25.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]],["The 67s",[25.0,10.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]]];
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
