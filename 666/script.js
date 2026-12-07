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

// Each family is read off a repeating bit pattern, adding one bit on the RIGHT per row.
// The 666s repeat 1010011010, which is 666 in binary: 1, 2, 5, 10, 20, 41, 83, 166, 333, 666, 1333...
// The 357s repeat the same pattern with every bit swapped: 0, 1, 2, 5, 11, 22, 44, 89, 178, 357...
// So each new number is double the last one, plus the next bit of the pattern.
const BITS={a:"1010011010",b:"0101100101"};
const NAME={a:"the 666s",b:"the 357s"};
const bitAt=(k,i)=>Number(BITS[k][i%10]); // the bit that number i+1 adds (i counts from 0)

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
        const row=h("div","wr"+(k%10===0?" mark":""),null,w.rows);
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
// The last digit and the digital root of each family, followed from row 1 until they repeat.
(function(){
  const root=n=>n===0n?0:Number((n-1n)%9n)+1;
  // The loop length is read from well past the start, then the loop is shown from the first row it holds for.
  function loopFrom(vals){
    const tail=vals.slice(40);let per=1;
    while(per<40&&!tail.slice(0,40).every((v,i)=>v===tail[i+per]))per++;
    let i=vals.length-per;while(i>0&&vals[i-1]===vals[i-1+per])i--;
    return vals.slice(i,i+per);
  }
  [["a","#loopA","#rootA"],["b","#loopB","#rootB"]].forEach(r=>{
    let x=0n;const ends=[],roots=[];
    for(let i=0;i<160;i++){x=2n*x+BigInt(bitAt(r[0],i));ends.push(Number(x%10n));roots.push(root(x));}
    [[r[1],loopFrom(ends),"Last digits"],[r[2],loopFrom(roots),"Digital roots"]].forEach(t=>{
      const box=$(t[0]);if(!box)return;
      t[1].forEach((v,i)=>{if(i)h("span",null,"→",box);h("span","d c-"+CAT[v],String(v),box);});
      h("span",null,"→ and round again",box);
      box.setAttribute("role","img");box.setAttribute("aria-label",t[2]+" repeat in the loop "+t[1].join(", "));
    });
  });
})();

/* ---------- the digit tally ---------- */
// Slider stops. Counting is done lazily, only as far as the slider has been dragged.
// Each number is kept as 7-digit chunks (lowest first), so "double it and add the next bit"
// and the digit count are plain arithmetic.
const STOPS=[10,20,30,40,50,60,70,80,90,100,150,200,250,300,400,500,750,1000,1500,2000,3000,4000,5000,7500,10000,20000,50000,100000];
// Past 10,000 the counting is too slow for a browser, so those sizes were counted ahead of time
// with tools/count_families.js (node count_families.js 666) and are stored here.
const LIVE_MAX=10000;
const PRE={"20000":{"a":{"all":[6020409,6026438,6025388,6022198,6020421,6021619,6022371,6017919,6019245,6019274],"first":[0,6021,3523,2498,1938,1584,1339,1159,1024,914],"second":[2997,1000,2000,5000,1000,1000,6000,0,1000,0],"last":[3000,3000,3000,4000,0,3000,4000,0,0,0]},"b":{"all":[6021026,6027869,6025783,6018744,6022915,6023089,6017894,6021423,6021752,6009371],"first":[1,6021,3521,2499,1938,1583,1339,1160,1023,915],"second":[2997,3000,3000,1000,2000,2999,1000,2000,2000,0],"last":[3000,3000,3000,0,2000,3000,0,2000,2000,2000]}},"50000":{"a":{"all":[37627145,37642712,37645411,37644153,37622335,37630719,37649947,37610600,37619393,37618287],"first":[0,15052,8807,6245,4845,3961,3347,2898,2559,2286],"second":[7497,2500,5000,12500,2500,2500,15000,0,2500,0],"last":[7500,7500,7500,10000,0,7500,10000,0,0,0]},"b":{"all":[37638060,37650096,37648610,37616871,37634175,37638100,37618391,37626565,37631123,37595170],"first":[1,15052,8805,6246,4845,3960,3347,2899,2557,2288],"second":[7497,7500,7500,2500,5000,7499,2500,5000,5000,0],"last":[7500,7500,7500,0,5000,7500,0,5000,5000,5000]}},"100000":{"a":{"all":[150504407,150535687,150527819,150545271,150508534,150511517,150543472,150498217,150502501,150518965],"first":[0,30103,17609,12494,9691,7918,6696,5798,5116,4575],"second":[14997,5000,10000,25000,5000,5000,30000,0,5000,0],"last":[15000,15000,15000,20000,0,15000,20000,0,0,0]},"b":{"all":[150523721,150548865,150542424,150501085,150520382,150524869,150500653,150508723,150514423,150484166],"first":[1,30103,17610,12493,9691,7919,6694,5798,5116,4575],"second":[14997,15000,15000,5000,10000,14999,5000,10000,10000,0],"last":[15000,15000,15000,0,10000,15000,0,10000,10000,10000]}}};
const FAM={a:{q:[0]},b:{q:[0]}};
["a","b"].forEach(k=>{const f=FAM[k];["all","first","second","last"].forEach(m=>{f[m]=new Array(10).fill(0);});f.A=[];f.F=[];f.S=[];f.L=[];});
// The one-digit numbers are 1, 2, 5 in the 666s and 0, 1, 2, 5 in the 357s. Their single digit is both first and last.
const ONES={a:[1,2,5],b:[0,1,2,5]};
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
// The 357s count minus the 666s count, digit by digit, biggest rise first.
function drawGap(n){
  setHead("← fewer in the 357s","more in the 357s →","666s → 357s");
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
  if(top===0&&bot===0){$("#diffSum").textContent="No difference at all. Every digit turns up exactly as often in the 666s as in the 357s ("+fmt(ta)+" digits each).";return;}
  $("#diffSum").textContent=(top>0?"More in the 357s: "+names(top)+" ("+sgn(top)+"). ":"")+(bot<0?"Fewer in the 357s: "+names(bot)+" ("+sgn(bot)+"). ":"")+
    "Counted "+fmt(ta)+" digits in the 666s and "+fmt(tb)+" in the 357s. The biggest gap is "+(sh>=0.1?sh.toFixed(2):sh.toFixed(3))+"% of the digits counted.";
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
  const fams=[{cls:"pA",title:"The 666s",seeds:[1],chain:true,step:(x,i)=>(2*x+bitAt("a",i))%M},
    {cls:"pB",title:"The 357s",seeds:[0],chain:true,step:(x,i)=>(2*x+bitAt("b",i))%M}];
  const notes=[];
  fams.forEach(f=>{
    const t=f.seeds.slice();
    while(t.length<SKIP+CYCLE)t.push(f.step(t[t.length-1],t.length)); // t.length is the 0-based index of the number being made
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
  const DEEP=[["The 666s",[20,30,4,0.8,0.16,0.032,0.0064,0.00128,0.000256]],["The 357s",[15,15,4,0.8,0.16,0.032,0.0064,0.00128,0.000256]]];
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
/* ---------- primes ---------- */
// Worked out ahead of time by tools/prime_search.py (python prime_search.py 20000 666s,357s):
// every row of both families up to 20,000 bits, tested for primality. index is the row.
const FOUND666={"a":{"tested":20000,"primes":[{"index":2,"digits":1,"value":"2"},{"index":3,"digits":1,"value":"5"},{"index":6,"digits":2,"value":"41"},{"index":7,"digits":2,"value":"83"},{"index":13,"digits":4,"value":"5333"},{"index":17,"digits":5,"value":"85331"},{"index":27,"digits":8,"value":"87379283"},{"index":33,"digits":10,"value":"5592274133"},{"index":47,"digits":14,"value":"91623819398483"},{"index":67,"digits":20,"value":null},{"index":107,"digits":33,"value":null},{"index":133,"digits":40,"value":null},{"index":333,"digits":101,"value":null},{"index":337,"digits":102,"value":null},{"index":341,"digits":103,"value":null},{"index":357,"digits":108,"value":null},{"index":717,"digits":216,"value":null},{"index":731,"digits":220,"value":null},{"index":1567,"digits":472,"value":null},{"index":1651,"digits":497,"value":null},{"index":1877,"digits":565,"value":null},{"index":14381,"digits":4329,"value":null}]},"b":{"tested":20000,"primes":[{"index":3,"digits":1,"value":"2"},{"index":4,"digits":1,"value":"5"},{"index":5,"digits":2,"value":"11"},{"index":8,"digits":2,"value":"89"},{"index":12,"digits":4,"value":"1429"},{"index":14,"digits":4,"value":"5717"},{"index":25,"digits":8,"value":"11709611"},{"index":48,"digits":14,"value":"98227337913689"},{"index":54,"digits":16,"value":"6286549626476117"},{"index":98,"digits":30,"value":null},{"index":108,"digits":33,"value":null},{"index":112,"digits":34,"value":null},{"index":125,"digits":38,"value":null},{"index":518,"digits":156,"value":null},{"index":662,"digits":199,"value":null},{"index":10808,"digits":3254,"value":null},{"index":15288,"digits":4602,"value":null},{"index":15822,"digits":4763,"value":null}]}};
(function(){
  const tb=$("#primeRows");if(!tb)return;
  const group=t=>t.replace(/\B(?=(\d{3})+(?!\d))/g,",");
  ["a","b"].forEach(k=>{
    const r=FOUND666[k],ps=r.primes,big=ps[ps.length-1],tr=h("tr",null,null,tb);
    h("th",null,NAME[k].replace("the ",""),tr);
    h("td",null,fmt(r.tested),tr);h("td",null,String(ps.length),tr);
    h("td",null,big.value?group(big.value):fmt(big.digits)+" digits long",tr);
    h("td","nums",ps.map(p=>fmt(p.index)).join(", "),tr);
  });
  $("#primeLede").textContent="I tested the first "+fmt(FOUND666.a.tested)+" rows of each family for primes, out to numbers about 6,000 digits long. The 666s have "+FOUND666.a.primes.length+" and the 357s have "+FOUND666.b.primes.length+".";
})();
/* ---------- the fraction ---------- */
// Row n is the first n bits of 1010011010 repeated, so row n divided by 2^n homes in on
// 0.1010011010 1010011010... in binary, which is exactly 666/1023 = 222/341.
(function(){
  const box=$("#fracRows"),bitsBox=$("#fracBits");if(!box||!bitsBox)return;
  const TARGET=666/1023*100,SHOW=14;
  let x=0n;
  for(let n=1;n<=SHOW;n++){
    const bit=bitAt("a",n-1);x=2n*x+BigInt(bit);
    const pct=Number(x)/Math.pow(2,n)*100,row=h("div","frow",null,box);
    h("span","fn","row "+n,row);
    h("span","fb"+(bit?" on":""),String(bit),row).title="This row adds a "+bit;
    h("span","fq",fmt(Number(x))+" / "+fmt(Math.pow(2,n)),row);
    const tr=h("div","ftrack",null,row);
    h("div","ffill",null,tr).style.width=pct.toFixed(3)+"%";
    h("div","fmark",null,tr).style.left=TARGET.toFixed(3)+"%";
    h("span","fp",pct.toFixed(4)+"%",row);
    row.title="Row "+n+": "+fmt(Number(x))+" is "+pct.toFixed(4)+"% of "+fmt(Math.pow(2,n));
  }
  box.setAttribute("aria-label","The first "+SHOW+" rows as a share of the power of two above them. They start at 50% and close in on "+TARGET.toFixed(4)+"%.");
  // further down the wall, worked out exactly with whole numbers
  let y=0n;for(let n=1;n<=40;n++)y=2n*y+BigInt(bitAt("a",n-1));
  const at40=Number(y*10n**14n/(1n<<40n))/1e12;
  $("#fracSum").textContent="The target is "+TARGET.toFixed(10)+"%. Row "+SHOW+" is already at "+(Number(x)/Math.pow(2,SHOW)*100).toFixed(4)+"%, and row 40 is at "+at40.toFixed(10)+"%. What's left of the gap is always smaller than one step of the row you're on, and a step halves with every row. The bar never overshoots.";
  // the two numbers of the fraction as bits, before and after dividing by 3
  const line=(label,n,cls)=>{
    const r=h("div","fbrow "+cls,null,bitsBox);h("span","lab",label,r);
    n.toString(2).padStart(10,"0").split("").forEach(b=>h("span","fbit"+(b==="1"?" on":""),b,r));
  };
  line("666",666,"pA");line("1,023",1023,"pB");
  h("div","fdiv","divide both by 3",bitsBox);
  line("222",222,"pA");line("341",341,"pB");
})();
/* ---------- more sixes ---------- */
// 6, 66, 666... in binary, right-aligned. The bottom k+1 bits of k sixes always alternate
// (a string of sixes is 2/3 of 10^k - 1, and 2/3 in binary is 0.101010...), so that run is shaded.
(function(){
  const box=$("#sixRows");if(!box)return;
  for(let k=1;k<=16;k++){
    const v=2n*(10n**BigInt(k)-1n)/3n,b=v.toString(2),tail=k+1;
    const row=h("div","sixrow",null,box);
    h("span","sk",k+(k===1?" six":" sixes"),row);
    const bits=h("span","sbits",null,row);
    h("span",null,b.slice(0,b.length-tail),bits);h("span","stail",b.slice(-tail),bits);
    row.title="6".repeat(k)+" is "+b.length+" bits long. The bottom "+tail+" alternate.";
  }
})();
/* ---------- every repeated digit, 1 to 99999 ---------- */
// Data from tools/repdigit_families.py (repdigits.js).
(function(){
  const R=window.REPD,tb=document.querySelector("#repRows"),sel=document.querySelector("#repDigit");if(!R||!tb)return;
  const el=(t,c,x,p)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(p)p.appendChild(e);return e;};
  const pct=v=>(v*100).toFixed(v*100%1?1:0)+"%";
  for(let d=1;d<=9;d++){const o=el("option",null,"the "+d+"s",sel);o.value=String(d);}
  function draw(){
    const want=Number(sel.value);tb.textContent="";let prev=0;
    R.families.forEach(f=>{
      if(want&&f.digit!==want)return;
      const tr=el("tr",!want&&f.digit!==prev&&prev?"gap":null,null,tb);prev=f.digit;
      el("th",null,f.number.toLocaleString("en-US"),tr);
      el("td",null,f.bits,tr);
      el("td",null,String(f.loop_two),tr);
      const order=f.last.map((v,i)=>[v,i]).filter(x=>x[0]>0).sort((x,y)=>y[0]-x[0]||x[1]-y[1]);
      const level=order.every(x=>Math.abs(x[0]-order[0][0])<1e-9);
      el("td",null,level?(order.length===10?"all ten level":order.map(x=>x[1]).join(" ")+" at "+pct(order[0][0])+" each"):order.slice(0,3).map(x=>x[1]+" "+pct(x[0])).join(", "),tr);
      el("td",null,f.gaps[1]<1e-9?"level":"uneven by "+f.gaps[1].toFixed(1),tr);
      el("td",null,f.deep===0?"nowhere":f.deep===1?"last digit only":f.deep>=R.places?"echoes":f.deep+" places",tr);
      el("td",null,String(f.big),tr);el("td",null,f.expected.toFixed(1),tr);
    });
  }
  sel.addEventListener("change",draw);draw();
  const s=R.summary;
  document.querySelector("#repNote").textContent="\"Loop\" is how many rows before the last two digits repeat. \"Uneven by\" is the gap between the most and least common digit, in percentage points. \"Echoes\" means all "+R.places+" places looked at were still uneven. Primes are counted from row 40 to row "+R.rows.toLocaleString("en-US")+", and \"expected\" comes from sieving with every prime under "+R.sieve.toLocaleString("en-US")+". The families from 1, 3 and 7 are the same one, because their bits are all 1s.";
  document.querySelector("#repSay").textContent="Across "+s.families+" of these families the search found "+s.found+" primes where "+s.expected+" were expected, and the spread between families is ordinary. I then checked whether the families with the most uneven last digits had more primes than expected, or fewer. The link is "+s.corr_last.toFixed(2)+" for the last digit and "+s.corr_second.toFixed(2)+" for the second-last, where 1 would be a perfect link and 0 is none. The two perfectly level families got about the number of primes they were due, and so did the lopsided ones.";
})();
})();
