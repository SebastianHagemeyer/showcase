(function(){
"use strict";
const NS="http://www.w3.org/2000/svg";
const $=s=>document.querySelector(s);
function el(n,a,p){const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;}
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}

// A square wave as an SVG path: one flat step per bit, a vertical edge wherever the bit changes.
function wavePath(bits,x0,tick,yHi,yLo){
  let d="",x=x0,prev=null;
  for(const b of bits){
    const y=b==="1"?yHi:yLo;
    d+=prev===null?"M"+x+","+y:(b!==prev?" V"+y:"");
    x+=tick;d+=" H"+x;prev=b;
  }
  return d;
}
const repeat=(pat,n)=>pat.repeat(Math.ceil(n/pat.length)).slice(0,Math.ceil(n/pat.length)*pat.length);

/* ---------- scrolling scope rows ---------- */
function scopeRow(box,o){
  const TICKS=30,T=24,W=TICKS*T,H=66;
  const row=h("div","tr "+o.cls,null,box),lab=h("div","trlab",null,row);
  h("b",null,o.label,lab);h("span",null,o.sub,lab);
  const svg=el("svg",{viewBox:"0 0 "+W+" "+H,"class":"trace","aria-hidden":"true"},null);row.appendChild(svg);
  for(let i=0;i<=TICKS;i++)el("line",{x1:i*T,y1:4,x2:i*T,y2:H-4,"class":"gridl"},svg);
  const flat=/^(.)\1*$/.test(o.pattern),bits=repeat(o.pattern,TICKS+o.pattern.length);
  const g=el("g",{},svg);
  if(!flat){g.setAttribute("class","scroll");g.setAttribute("style","--dx:"+(-o.pattern.length*T)+"px;--dur:"+(o.pattern.length*0.5)+"s");}
  el("path",{d:wavePath(bits,0,T,14,H-14),"class":"wave"},g);
}
// Flips in n ticks of a pattern played on repeat.
function flipsIn(pat,n){let f=0;for(let i=0;i<n;i++)if(pat[i%pat.length]!==pat[(i+1)%pat.length])f++;return f;}

const hero=$("#heroScope");
scopeRow(hero,{cls:"t42",label:"101010",sub:"= 42",pattern:"10"});
scopeRow(hero,{cls:"t21",label:"010101",sub:"= 21, one tick behind",pattern:"01"});

const race=$("#raceScope");
[["t42","101010","42","10"],["t67","1000011","67","1000011"],["t63","111111","63","1"]].forEach(r=>{
  const f=flipsIn(r[3],42);
  scopeRow(race,{cls:r[0],label:r[1],sub:r[2]+": "+f+" flip"+(f===1?"":"s"),pattern:r[3]});
});

/* ---------- the signal wall ---------- */
// Two walls laid out like a spreadsheet: place values across the top, one row per extra bit.
// Each row adds the opposite bit on the LEFT, so the last bit never changes:
// wall A always ends in 1 (1, 5, 21, 85...), wall B always ends in 0 (2, 10, 42, 170...).
// Bits are right-aligned text in 4-character fields, so they line up under the headings.
(function(){
  const more=$("#wallMore"),status=$("#wallStatus"),CAP=2000,COLS=40; // only the lowest COLS bits are drawn; the rest is off the left edge
  const SUP="⁰¹²³⁴⁵⁶⁷⁸⁹";
  const head=e=>(e<10?String(Math.pow(2,e)):"2"+String(e).split("").map(d=>SUP[d]).join("")).padStart(4," ");
  // Up to 12 digits are shown in full. Past that the number is shortened, with the full value in the tooltip.
  function show(v){
    const t=v.toString();
    return t.length<=12?v.toLocaleString("en-US"):"≈ "+t[0]+"."+t.slice(1,4)+" × 10^"+(t.length-1);
  }
  const W=[{el:$("#wallA"),end:1,v:0n,bits:""},{el:$("#wallB"),end:0,v:0n,bits:""}];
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
        const bit=(e%2===0)===(w.end===1)?1:0; // the bits alternate, and bit 0 is the wall's ending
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
  // scrolling one wall scrolls the other, so the same row stays level in both
  let lock=false;
  W.forEach((w,i)=>w.el.addEventListener("scroll",()=>{
    if(lock)return;lock=true;W[1-i].el.scrollTop=w.el.scrollTop;requestAnimationFrame(()=>{lock=false;});
  }));
  if("IntersectionObserver" in window){
    W.forEach(w=>new IntersectionObserver(es=>{if(es[0].isIntersecting)add(24);},{root:w.el,rootMargin:"300px"}).observe(w.end_));
  }
})();

/* ---------- the sketch ---------- */
(function(){
  const svg=$("#sketch"),X0=86,CW=62,PV=[32,16,8,4,2,1];
  const cx=i=>X0+i*CW+CW/2;
  PV.forEach((v,i)=>{
    el("text",{x:cx(i),y:18,"class":"pos"},svg).textContent=String(6-i);
    el("text",{x:cx(i),y:42,"class":"pv"},svg).textContent=String(v);
  });
  for(let i=0;i<=6;i++)el("line",{x1:X0+i*CW,y1:26,x2:X0+i*CW,y2:228,"class":"sep"},svg);
  el("line",{x1:10,y1:140,x2:X0+6*CW,y2:140,"class":"sep"},svg);
  // 42 row
  const g42=el("g",{"class":"t42"},svg);
  el("text",{x:42,y:104,"class":"big"},g42).textContent="42";
  el("path",{d:wavePath("101010",X0,CW,60,90),"class":"wave"},g42);
  "101010".split("").forEach((b,i)=>{el("text",{x:cx(i),y:124,"class":"bit"},g42).textContent=b;});
  // 21 row: seven ticks, clipped to the six columns, so it can slide one place left
  const clip=el("clipPath",{id:"sk-clip"},el("defs",{},svg));
  el("rect",{x:X0,y:146,width:6*CW,height:84},clip);
  const g21=el("g",{"class":"t21"},svg);
  const big=el("text",{x:42,y:202,"class":"big"},g21);big.textContent="21";
  const inner=el("g",{"class":"slider"},el("g",{"clip-path":"url(#sk-clip)"},g21));
  el("path",{d:wavePath("0101010",X0,CW,158,188),"class":"wave"},inner);
  "0101010".split("").forEach((b,i)=>{el("text",{x:cx(i),y:222,"class":"bit"},inner).textContent=b;});
  // the three pairs
  for(let p=0;p<3;p++){
    const x=X0+p*2*CW;
    el("path",{d:"M"+(x+8)+",236 v9 h"+(2*CW-16)+" v-9","class":"brk"},svg);
    el("text",{x:x+CW,y:272,"class":"pair"},svg).textContent=String(3-p);
  }
  const btn=$("#slide"),note=$("#slideNote");let on=false;
  btn.addEventListener("click",()=>{
    on=!on;
    inner.style.transform=on?"translateX("+(-CW)+"px)":"";
    big.textContent=on?"42":"21";
    btn.setAttribute("aria-pressed",String(on));
    btn.textContent=on?"Slide it back":"Slide 21 one tick left";
    note.textContent=on?"21 × 2 = 42. Same wave, one tick later.":"Top row of numbers: bit positions 6 to 1. Brackets: the three pairs.";
  });
})();

/* ---------- 3, 6, 9 ---------- */
(function(){
  const box=$("#trip");
  [[3,21,"010101","111","t21"],[6,42,"101010","222","t42"],[9,63,"111111","333","t63"]].forEach(r=>{
    const row=h("div","trow "+r[4],null,box),eq=h("div","eq",null,row);
    h("span","n",String(r[1]),eq);h("span",null,"=",eq);h("span","d c-good",String(r[0]),eq);h("span",null,"×",eq);h("span","d c-best","7",eq);
    const svg=el("svg",{viewBox:"0 0 240 44","class":"trace","aria-hidden":"true"},null);row.appendChild(svg);
    for(let i=0;i<=6;i++)el("line",{x1:i*40,y1:2,x2:i*40,y2:42,"class":"gridl"},svg);
    el("path",{d:wavePath(r[2],0,40,8,36),"class":"wave"},svg);
    const bin=h("div","bin",r[2],row);h("span",null,"binary",bin);
    const b4=h("div","b4",r[3],row);h("span",null,"base 4",b4);
  });
})();

/* ---------- repeat the block: digital roots ---------- */
// Each number is the last one times 64 plus the block. 64 leaves a digital root alone (64 = 63 + 1,
// and 63 is a multiple of 9), so the root of number i is just i times the block's root.
(function(){
  const rows=$("#rootRows"),bars=$("#rootBars");if(!rows||!bars)return;
  const N=100000,fmtN=n=>n.toLocaleString("en-US"),group=s=>s.replace(/\B(?=(\d{3})+(?!\d))/g,",");
  function draw(w){
    rows.textContent="";bars.textContent="";
    let x=0n;
    for(let k=1;k<=6;k++){
      x=x*64n+BigInt(w);
      const s=x.toString(),chain=[];let t=s;
      while(t.length>1){t=String([...t].reduce((a,c)=>a+Number(c),0));chain.push(t);}
      const row=h("div","rrow",null,rows),a=h("div","num",group(s),row);
      h("span",null,k+(k===1?" block":" blocks"),a);
      h("div","sum","digits add to "+chain.join(", then "),row);
      h("span","d c-good",t,row);
    }
    const c=new Array(10).fill(0);
    for(let i=1;i<=N;i++)c[(w%9*i)%9||9]++;
    const mx=Math.max.apply(null,c);
    for(let d=1;d<=9;d++){
      const r=h("div","rbar",null,bars),on=c[d]>0;
      h("span","d "+(on?"c-good":"off"),String(d),r);
      const tr=h("div","track",null,r);
      if(on)h("div","bar c-good",null,tr).style.width=(c[d]/mx*100).toFixed(1)+"%";
      const cnt=h("span","cnt",null,r);h("b",null,(c[d]/N*100).toFixed(2)+"%",cnt);h("i",null,"  "+fmtN(c[d]),cnt).style.fontStyle="normal";
    }
    const name=w===21?"010101":"101010";
    bars.setAttribute("aria-label","Digital roots of the first "+fmtN(N)+" numbers made by repeating "+name+": 3, 6 and 9 take a third each and no other digit appears.");
    $("#rootSum").textContent="Repeat "+name+" up to "+fmtN(N)+" times. The digital root is 3 for "+fmtN(c[3])+" of the numbers, 6 for "+fmtN(c[6])+" and 9 for "+fmtN(c[9])+". No other digit ever shows up. The order is "+(w===21?"3, 6, 9":"6, 3, 9")+", round and round.";
    document.querySelectorAll("[data-wave]").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.wave)===w)));
  }
  document.querySelectorAll("[data-wave]").forEach(b=>b.addEventListener("click",()=>draw(Number(b.dataset.wave))));
  draw(21);
})();

/* ---------- any number as a wave ---------- */
function stats(n){
  const b=n.toString(2);let ones=0,flips=0,run=1,best=1;
  for(let i=0;i<b.length;i++){
    if(b[i]==="1")ones++;
    if(i){if(b[i]!==b[i-1]){flips++;run=1;}else{run++;if(run>best)best=run;}}
  }
  return{b:b,ones:ones,zeros:b.length-ones,flips:flips,max:b.length-1,run:best};
}
let flipTo=null;
const readNum=()=>{const raw=$("#num").value.replace(/[\s,]/g,"");return /^\d{1,5}$/.test(raw)&&Number(raw)<=65535?Number(raw):null;};
function show(){
  const n=readNum(),msg=$("#mmsg");
  if(n===null){msg.textContent="Type a whole number from 0 to 65,535.";return;}
  const s=stats(n),pct=s.max?Math.round(s.flips/s.max*100):0;
  let verdict;
  if(n===0)verdict="Every switch is off. A flat line.";
  else if(!s.max)verdict="A single bit. There's nothing to flip.";
  else if(s.flips===s.max)verdict="A perfect square wave. It can't be any busier.";
  else if(s.flips===0)verdict="A flat line. No beat at all.";
  else if(pct<40)verdict="Lopsided. Mostly flat.";
  else if(pct<75)verdict="Somewhere in between.";
  else verdict="Busy, but not perfect.";
  const rev=s.b.split("").reverse().join(""),rv=parseInt(rev,2);
  flipTo=rv;
  msg.textContent=n+" is "+s.b+" in binary. "+verdict+(n<2?"":rv===n?" It reads the same flipped.":" Flipped, it's "+rev+", which is "+rv+".");

  // One switch per bit: 8 of them, or 16 once the number passes 255.
  const N=n<256?8:16,box=$("#switches");
  if(box.childElementCount!==N){
    box.textContent="";box.style.setProperty("--n",N);box.classList.toggle("wide",N>8);
    for(let i=0;i<N;i++){
      const place=Math.pow(2,N-1-i),b=h("button","sw",null,box);
      b.type="button";b.setAttribute("role","switch");
      h("span","pvl",String(place),b);h("span","knob",null,b);h("span","bv",null,b);
      b.addEventListener("click",()=>{$("#num").value=String((readNum()||0)^place);show();});
    }
  }
  const pad=s.b.padStart(N,"0");
  Array.prototype.forEach.call(box.children,(b,i)=>{
    const on=pad[i]==="1";
    b.setAttribute("aria-checked",String(on));
    b.setAttribute("aria-label","The "+b.firstChild.textContent+" bit");
    b.lastChild.textContent=pad[i];
  });

  // The wave sits directly above the switches, one tick per switch. Leading zeros are drawn faint.
  const svg=$("#mwave");svg.textContent="";
  const W=720,T=W/N,lead=n===0?N:N-s.b.length;
  for(let i=0;i<=N;i++)el("line",{x1:i*T,y1:6,x2:i*T,y2:74,"class":"gridl"},svg);
  if(lead>0)el("path",{d:"M0,64 H"+(lead*T),"class":"wave lead"},svg);
  if(n>0){
    const g=el("g",{"class":s.flips===s.max&&s.max?"t42":pct<40?"t67":"tfg"},svg);
    el("path",{d:wavePath(s.b,lead*T,T,16,64),"class":"wave"},g);
  }
  const dl=$("#mstats");dl.textContent="";
  const tile=(k,v)=>{const d=h("div",null,null,dl);h("dt",null,k,d);return h("dd",null,v,d);};
  tile("Ones to zeros",s.ones+" : "+s.zeros);
  tile("Flips",s.flips+" of "+s.max);
  tile("Longest flat stretch",s.run+(s.run===1?" tick":" ticks"));
  const dd=tile("How busy",pct+"%"),m=h("div","meter",null,dd.parentNode);h("i",null,null,m).style.width=pct+"%";
}
$("#mform").addEventListener("submit",e=>{e.preventDefault();show();});
$("#flip").addEventListener("click",()=>{if(flipTo){$("#num").value=String(flipTo);show();}});
[67,97,42,21,63,85,170,255].forEach(v=>{
  const b=h("button","chip",String(v),$("#presets"));b.type="button";
  b.addEventListener("click",()=>{$("#num").value=String(v);show();});
});
show();
})();
