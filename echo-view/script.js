(function(){
"use strict";
const $=s=>document.querySelector(s),NS="http://www.w3.org/2000/svg",PLACES=5;
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function S(tag,attrs,parent,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e;}
const group=t=>String(t).replace(/\B(?=(\d{3})+(?!\d))/g,",");
const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a/gcd(a,b)*b;
const NAMES=["Last digit","2nd last","3rd last","4th last","5th last"];
const pct=v=>(Math.round(v*100)/100)+"%";
// a fraction in lowest terms, and the same with its rounded decimal beside it
const fstr=f=>{const g=gcd(f[0],f[1])||1,a=f[0]/g,b=f[1]/g;return b===1?String(a):a+"/"+b;};
const fboth=f=>{const t=fstr(f);return t.indexOf("/")<0?t:t+" ("+Number((f[0]/f[1]).toPrecision(4))+")";};

/* ---------- the tally ---------- */
// Send the block's bits on repeat, one more bit per row, and follow each row's last five
// digits. They run in a loop, so counting one whole loop gives the exact shares.
function tally(block,places,zf){
  const PLACES=places||5,L=block.length,M=Math.pow(10,PLACES),cyc=lcm(L,4*Math.pow(5,PLACES)),skip=4*L+PLACES;
  const bits=Array.from(block,c=>c==="1"?1:0),counts=[];
  for(let i=0;i<PLACES;i++)counts.push(new Array(10).fill(0));
  let v=0;
  for(let n=0;n<skip+cyc;n++){
    v=(2*v+bits[n%L])%M;
    if(n>=skip){let x=v;
      // zero-free ten: a 0 is written A (ten) and one is borrowed from the place above, so each digit is 1 to 10
      if(zf){let m=M;for(let i=0;i<PLACES;i++){let d=x%10;if(d===0)d=10;counts[i][d-1]++;m/=10;x=(((x-d)/10)%m+m)%m;}}
      else for(let i=0;i<PLACES;i++){counts[i][x%10]++;x=Math.floor(x/10);}}
  }
  const shares=counts.map(c=>c.map(k=>100*k/cyc));
  const gaps=shares.map(s=>{const g=Math.max.apply(null,s)-Math.min.apply(null,s);return g<1e-9?0:g;});
  // the same gaps as exact fractions of a percentage point: nothing is rounded until it is printed
  const gapsF=counts.map(c=>[100*(Math.max.apply(null,c)-Math.min.apply(null,c)),cyc]);
  return {block:block,shares:shares,gaps:gaps,gapsF:gapsF,counts:counts,cyc:cyc,ones:bits.reduce((a,b)=>a+b,0),zf:!!zf,
    labels:zf?["1","2","3","4","5","6","7","8","9","A"]:["0","1","2","3","4","5","6","7","8","9"],
    odd:shares[0].reduce((a,v,d)=>a+(((zf?d+1:d)%2)?v:0),0)};
}
function verdict(t){
  if(t.zf){const lop=t.gaps.map((g,i)=>g>0?NAMES[i].toLowerCase():null).filter(Boolean);
    return lop.length?"Written without a zero it is lopsided in "+lop.length+" of these "+t.gaps.length+" places: "+lop.join(", ")+".":"Written without a zero it is level in all "+t.gaps.length+" places shown.";}
  if(t.gaps.every(g=>g===0))return "No echo anywhere: every place is exactly level.";
  if(t.gaps.slice(1).every(g=>g===0))return "The last digit is lopsided and every place after it is exactly level.";
  const r=t.gaps[1]>0&&t.gaps[2]>0?t.gaps[1]/t.gaps[2]:0;
  return "It echoes."+(r?" From the 2nd place on, each place is about "+(Math.round(r*10)/10)+" times fainter than the one before.":"");
}

/* ---------- one family ---------- */
const PRESETS=[[11,"11, the lane of 5"],[6,"6, the lane of 7"],[2482,"2,482, both lanes"],[2480,"2,480, with 13 too"],[9,"9"],[8,"8"],[5,"5"],[666,"666"]];
let cur=null,mode="same",zf=false;
function drawMulti(){
  const box=$("#multi"),t=cur;box.textContent="";
  let top=20;t.shares.forEach(s=>s.forEach(v=>{top=Math.max(top,Math.ceil(v/5)*5);}));
  let dev=1;t.shares.forEach((s,i)=>s.forEach(v=>{dev=Math.max(dev,Math.abs(v-10)*Math.pow(5,i));}));
  t.shares.forEach((s,i)=>{
    const cell=h("div","cellp",null,box);h("h3",null,NAMES[i],cell);
    const W=190,H=150,m={l:10,r:10,t:10,b:20},pw=W-m.l-m.r,ph=H-m.t-m.b,bw=pw/10;
    const svg=S("svg",{viewBox:"0 0 "+W+" "+H,role:"img","aria-label":NAMES[i]+": share of each digit"},cell);
    const zoom=mode==="zoom",k=Math.pow(5,i);
    const y=zoom?v=>m.t+ph/2-(v-10)*k/dev*(ph/2):v=>m.t+(1-v/top)*ph,y0=zoom?m.t+ph/2:m.t+ph;
    S("line",{class:"base",x1:m.l,x2:W-m.r,y1:m.t+ph,y2:m.t+ph},svg);
    s.forEach((v,d)=>{
      const x=m.l+d*bw+2,yy=y(v),top_=Math.min(yy,y0),hgt=Math.max(Math.abs(yy-y0),zoom?0:0.5);
      const hit=S("rect",{class:"hit",x:m.l+d*bw,y:m.t,width:bw,height:ph,tabindex:"0"},svg);
      const bar=S("rect",{class:"bar",x:x,y:top_,width:bw-4,height:hgt,rx:Math.min(2,hgt/2)},svg);
      S("text",{class:"ax",x:m.l+d*bw+bw/2,y:H-6,"text-anchor":"middle"},svg,t.labels[d]);
      const say=()=>{document.querySelectorAll(".bar.hot").forEach(b=>b.classList.remove("hot"));bar.classList.add("hot");
        $("#barOut").textContent=NAMES[i]+": "+t.labels[d]+" turns up "+pct(v)+" of the time. Level would be 10%."+(Math.abs(v-10)>1e-9?" That's "+fboth([Math.abs(100*t.counts[i][d]-10*t.cyc),t.cyc])+" points "+(v>10?"over.":"under."):"");};
      hit.addEventListener("pointerenter",say);hit.addEventListener("focus",say);hit.addEventListener("click",say);
    });
    S("line",{class:"level",x1:m.l,x2:W-m.r,y1:y(10),y2:y(10)},svg);
    const p=h("p",null,null,cell);
    if(t.gaps[i]===0){h("b",null,"level",p);}
    else{p.appendChild(document.createTextNode("gap "));h("b",null,fstr(t.gapsF[i])+" points",p);}
    if(zoom&&i>0)p.appendChild(document.createTextNode(" · shown ×"+group(k)));
  });
  $("#zoomNote").textContent=mode==="zoom"?"Each chart shows how far each digit is above or below level, and each place is drawn 5 times bigger than the one before it. If the charts past the first look alike, the echo is fading by 5 each time.":"On one scale the echo is hard to see past the second place. Turn each place up 5 times to follow it further in.";
}
function drawFade(){
  const box=$("#fade"),svg=box.querySelector("svg"),W=Math.max(300,box.clientWidth),H=300,m={l:64,r:20,t:14,b:40},pw=W-m.l-m.r,ph=H-m.t-m.b,t=cur;
  svg.setAttribute("viewBox","0 0 "+W+" "+H);svg.replaceChildren();
  const LO=-3.4,HI=2,x=i=>m.l+(i+0.5)/PLACES*pw,y=g=>m.t+(1-(Math.log10(g)-LO)/(HI-LO))*ph,ax=S("g",{class:"ax"},svg);
  [[100,"100"],[10,"10"],[1,"1"],[0.1,"0.1"],[0.01,"0.01"],[0.001,"0.001"]].forEach(k=>{S("line",{class:"gridl",x1:m.l,x2:W-m.r,y1:y(k[0]),y2:y(k[0])},ax);S("text",{x:m.l-8,y:y(k[0])+4,"text-anchor":"end"},ax,k[1]);});
  S("line",{class:"base",x1:m.l,x2:W-m.r,y1:m.t+ph,y2:m.t+ph},ax);
  NAMES.forEach((n,i)=>S("text",{x:x(i),y:H-m.b+18,"text-anchor":"middle"},ax,W<520?["last","2nd","3rd","4th","5th"][i]:n.toLowerCase()));
  S("text",{x:2,y:H-4},ax,"gap, in points");
  const first=t.gaps.findIndex(g=>g>0);
  if(!t.zf&&first>=0&&t.gaps[first+1]>0){const a=first+1;let d="";for(let i=a;i<PLACES;i++){const g=t.gaps[a]/Math.pow(5,i-a);if(Math.log10(g)<LO)break;d+=(d?"L":"M")+x(i)+" "+y(g);}S("path",{class:"fguide",d:d},svg);}
  let d="";t.gaps.forEach((g,i)=>{if(g>0)d+=(d?"L":"M")+x(i)+" "+y(g);});
  if(d)S("path",{class:"fline",d:d},svg);
  t.gaps.forEach((g,i)=>{
    if(g>0){S("circle",{class:"fdot",cx:x(i),cy:y(g),r:5},svg);S("text",{class:"flab",x:x(i)+9,y:y(g)-8},svg,fstr(t.gapsF[i]));}
    else{S("circle",{class:"fopen",cx:x(i),cy:m.t+ph-8,r:5},svg);S("text",{class:"flab",x:x(i)+9,y:m.t+ph-12},svg,"level");}
  });
  $("#fadeNote").textContent=t.zf?"Without a zero the fade isn't steady. A place can come out level and the next one be lopsided again, so there's no straight line to follow.":t.gaps.every(g=>g===0)?"Nothing to fade: this family is level in every place.":"The first step, from the last digit to the 2nd last, can be bigger or smaller than 5. From the 2nd place on the fade settles to 5 times fainter each place.";
}
function show(n){
  n=Math.max(1,Math.min(1048575,Math.floor(Number(n)||1)));
  const block=n.toString(2);cur=tally(block,5,zf);cur.n=n;
  $("#num").value=String(n);
  document.querySelectorAll("#chips button").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.n)===n)));
  $("#famOut").textContent=group(n)+" in binary is "+block+". Sent on repeat, "+cur.ones+" of every "+block.length+" bits are 1s ("+pct(100*cur.ones/block.length)+"). "+verdict(cur);
  $("#barOut").textContent="Touch a bar for its share.";
  drawMulti();drawFade();
}
PRESETS.forEach(p=>{const b=h("button",null,p[1],$("#chips"));b.type="button";b.dataset.n=String(p[0]);b.addEventListener("click",()=>show(p[0]));});
$("#num").addEventListener("change",e=>show(e.target.value));
[["#mSame","same"],["#mZoom","zoom"]].forEach(p=>$(p[0]).addEventListener("click",()=>{mode=p[1];
  $("#mSame").setAttribute("aria-pressed",String(mode==="same"));$("#mZoom").setAttribute("aria-pressed",String(mode==="zoom"));drawMulti();}));
[["#wOrd",false],["#wZf",true]].forEach(p=>$(p[0]).addEventListener("click",()=>{zf=p[1];
  $("#wOrd").setAttribute("aria-pressed",String(!zf));$("#wZf").setAttribute("aria-pressed",String(zf));show(cur.n);}));
if(window.ResizeObserver){let w=0;new ResizeObserver(()=>{const n=$("#fade").clientWidth;if(n!==w&&cur){w=n;drawFade();}}).observe($("#fade"));}

/* ---------- two echoes that cancel ---------- */
(function(){
  const box=$("#cancel");
  [["The lane of 5","1011"],["The lane of 7","110"],["Both lanes together","100110110010"],["Add the lane of 13","100110110000"]].forEach(r=>{
    const t=tally(r[1]),row=h("div","rowc",null,box),who=h("div","who",null,row);
    h("b",null,r[0],who);h("span",null,r[1]+" = "+group(parseInt(r[1],2)),who);
    const W=320,H=96,m={l:6,r:6,t:8,b:18},pw=W-m.l-m.r,ph=H-m.t-m.b,bw=pw/10,top=Math.max(20,Math.ceil(Math.max.apply(null,t.shares[0])/5)*5);
    const svg=S("svg",{viewBox:"0 0 "+W+" "+H,role:"img","aria-label":r[0]+": share of each last digit, "+t.shares[0].map((v,d)=>d+" "+pct(v)).join(", ")},row);
    const y=v=>m.t+(1-v/top)*ph;
    S("line",{class:"base",x1:m.l,x2:W-m.r,y1:m.t+ph,y2:m.t+ph},svg);
    t.shares[0].forEach((v,d)=>{const hgt=Math.max(m.t+ph-y(v),0.5);S("rect",{class:"bar",x:m.l+d*bw+3,y:m.t+ph-hgt,width:bw-6,height:hgt,rx:Math.min(2,hgt/2)},svg);
      S("text",{class:"ax",x:m.l+d*bw+bw/2,y:H-5,"text-anchor":"middle"},svg,String(d));});
    S("line",{class:"level",x1:m.l,x2:W-m.r,y1:y(10),y2:y(10)},svg);
    const sp=h("div","split",null,row),bar=h("div","splitbar",null,sp),odd=Math.round(t.odd*10)/10;
    h("p",null,"Odd last digits against even",sp);sp.insertBefore(sp.lastChild,bar);
    const o=h("i","odd",odd+"%",bar);o.style.flex=String(t.odd);const e=h("i","even",(Math.round((100-t.odd)*10)/10)+"%",bar);e.style.flex=String(100-t.odd);
    h("p","verdict",t.gaps.every(g=>g===0)?"No echo: level in every place.":"Echoes: gap of "+fstr(t.gapsF[0])+" points in the last digit, "+fstr(t.gapsF[1])+" in the next.",sp);
  });
})();

/* ---------- 666: the echo against its formula ---------- */
(function(){
  const t=tally("1010011010",8),u=tally("0101100101",8),tb=$("#t666"),r5=v=>String(Math.round(v*1e5)/1e5);
  const hr=h("tr",null,null,h("thead",null,null,tb));["Place","Each even digit, counted","Formula: 10 + 50 ÷ 5^(k−1)","Each odd digit, counted","Gap","Formula: 100 ÷ 5^(k−1)"].forEach(x=>h("th",null,x,hr));
  const body=h("tbody",null,null,tb);let same=true;
  for(let k=3;k<=8;k++){
    const s=t.shares[k-1],tr=h("tr",null,null,body),f=50/Math.pow(5,k-1);
    h("th",null,k+(k===3?"rd":"th")+" last",tr);const p5=Math.pow(5,k-1);
    h("td",null,fboth([100*t.counts[k-1][0],t.cyc])+"%",tr);h("td",null,fboth([10*p5+50,p5])+"%",tr);h("td",null,fboth([100*t.counts[k-1][1],t.cyc])+"%",tr);h("td",null,fboth(t.gapsF[k-1]),tr);h("td",null,fboth([100,p5]),tr);
    for(let d=0;d<10;d++)if(Math.abs(s[d]-u.shares[k-1][d])>1e-9)same=false;
  }
  const low2=t.shares[1].slice(0,5).reduce((a,b)=>a+b,0),ev3=t.shares[2].reduce((a,v,d)=>a+(d%2?0:v),0);
  $("#start666").textContent="In the 2nd-last place, the digits 0 to 4 turn up "+r5(low2)+"% of the time. So "+r5(ev3)+"% of the 3rd-last digits are even, a lean of 10 points, and the chain runs from there. "+(same?"The family of 357, which is 666 with every bit flipped, has exactly the same tallies from the 3rd place on. ":"")+"The same chain runs in every family that echoes. 666 just makes the numbers round.";
})();
show(11);
})();
