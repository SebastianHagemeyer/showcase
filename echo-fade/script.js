(function(){
"use strict";
const F=window.FADE,$=s=>document.querySelector(s),NS="http://www.w3.org/2000/svg",PLACES=6;
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function S(tag,attrs,parent,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e;}
const group=t=>String(t).replace(/\B(?=(\d{3})+(?!\d))/g,",");
const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a/gcd(a,b)*b;
const ORD=["last","2nd last","3rd last","4th last","5th last","6th last","7th last"];
const r=(v,n)=>String(Math.round(v*Math.pow(10,n))/Math.pow(10,n));
const echo=F.kinds.echo;
// fractions in lowest terms: the counts are whole numbers, so every size on this page is an exact fraction
const g2=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t;}return a||1;};
const fstr=(a,b)=>{const g=g2(a,b);a/=g;b/=g;return b===1?String(a):a+"/"+b;};
const fboth=(a,b)=>{const t=fstr(a,b);return t.indexOf("/")<0?t:t+" ("+Number((a/b).toPrecision(5))+")";};

/* ---------- the law ---------- */
$("#lawNote").textContent="Every number up to "+group(F.top)+" gives "+group(F.families)+" different families. "+group(echo)+" of them echo for ever, and in all "+group(F.exact5)+" the lean shrinks by exactly 5 at every place past the start. Not about 5: the counts match to the last digit.";

/* ---------- look one up ---------- */
// Same exact tally as the census, in the browser: one whole loop of the last six digits.
function tally(block){
  const L=block.length,M=1e6,cyc=lcm(L,4*Math.pow(5,PLACES)),skip=4*L+PLACES,bits=Array.from(block,c=>c==="1"?1:0),c=[];
  for(let i=0;i<PLACES;i++)c.push(new Array(10).fill(0));
  let v=0;
  for(let n=0;n<skip+cyc;n++){v=(2*v+bits[n%L])%M;if(n>=skip){let x=v;for(let i=0;i<PLACES;i++){c[i][x%10]++;x=Math.floor(x/10);}}}
  const gap=c.map(k=>(Math.max.apply(null,k)-Math.min.apply(null,k))/cyc*100);
  const lean=c.map(k=>((k[0]+k[2]+k[4]+k[6]+k[8])/cyc-0.5)*100);
  const settled=c.map(k=>k[0]===k[2]&&k[2]===k[4]&&k[4]===k[6]&&k[6]===k[8]&&k[1]===k[3]&&k[3]===k[5]&&k[5]===k[7]&&k[7]===k[9]);
  let start=PLACES;for(let i=PLACES-1;i>=0&&settled[i];i--)start=i;
  const gapN=c.map(k=>100*(Math.max.apply(null,k)-Math.min.apply(null,k))),leanN=c.map(k=>50*(2*(k[0]+k[2]+k[4]+k[6]+k[8])-cyc));
  return {gap:gap,lean:lean,start:start,gapN:gapN,leanN:leanN,cyc:cyc};
}
function look(n){
  n=Math.max(1,Math.min(1048575,Math.floor(Number(n)||1)));$("#num").value=String(n);
  document.querySelectorAll("#chips button").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.n)===n)));
  const b=n.toString(2),t=tally(b),tb=$("#look");tb.textContent="";
  const zero=g=>Math.abs(g)<1e-9,s=t.start;
  let say=group(n)+" in binary is "+b+". ";
  if(t.gap.every(zero))say+="No echo anywhere: every place is level.";
  else if(s>=PLACES-1)say+="It hasn't settled inside six places, so its two numbers lie further in than this table goes.";
  else if(zero(t.lean[s]))say+="It is lopsided for "+s+" place"+(s>1?"s":"")+" and then level for good.";
  else say+="Its two numbers: it settles at the "+ORD[s]+" digit, leaning "+fboth(Math.abs(t.leanN[s]),t.cyc)+" points toward "+(t.lean[s]>0?"even":"odd")+" digits there.";
  $("#famOut").textContent=say;
  const hr=h("tr",null,null,h("thead",null,null,tb));["Place","Gap, counted","Gap, from the law","Lean toward even"].forEach(x=>h("th",null,x,hr));
  const body=h("tbody",null,null,tb);
  for(let i=0;i<PLACES;i++){
    const tr=h("tr",null,null,body);h("th",null,ORD[i],tr);h("td",null,fboth(t.gapN[i],t.cyc),tr);
    if(i<s)h("td","dim","not settled yet",tr);else h("td",null,fboth(2*Math.abs(t.leanN[s]),t.cyc*Math.pow(5,i-s+1)),tr);
    h("td",null,(t.leanN[i]>0?"+":t.leanN[i]<0?"-":"")+fboth(Math.abs(t.leanN[i]),t.cyc),tr);
  }
}
[[666,"666"],[8,"8"],[11,"11"],[6,"6"],[5,"5"],[21,"21"],[2048,"2,048"],[625,"625"],[9,"9"],[23,"23"]].forEach(p=>{const b=h("button",null,p[1],$("#chips"));b.type="button";b.dataset.n=String(p[0]);b.addEventListener("click",()=>look(p[0]));});
$("#num").addEventListener("change",e=>look(e.target.value));

/* ---------- bar charts with a shared readout ---------- */
function bars(boxSel,items,opt){
  const box=$(boxSel),svg=box.querySelector("svg");
  function draw(){
    const W=Math.max(300,box.clientWidth),H=opt.h||260,m={l:52,r:12,t:22,b:40},pw=W-m.l-m.r,ph=H-m.t-m.b;
    svg.setAttribute("viewBox","0 0 "+W+" "+H);svg.replaceChildren();
    const top=opt.top,y=v=>m.t+(1-v/top)*ph,ax=S("g",{class:"ax"},svg),bw=pw/items.length;
    opt.ticks.forEach(t=>{S("line",{class:"gridl",x1:m.l,x2:W-m.r,y1:y(t),y2:y(t)},ax);S("text",{x:m.l-8,y:y(t)+4,"text-anchor":"end"},ax,group(t));});
    S("line",{class:"base",x1:m.l,x2:W-m.r,y1:y(0),y2:y(0)},ax);
    S("text",{x:2,y:12},ax,"families");S("text",{x:W-m.r,y:H-4,"text-anchor":"end"},ax,opt.xname);
    items.forEach((it,i)=>{
      const x=m.l+i*bw,w=Math.max(2,Math.min(bw-2,46)),hh=Math.max(y(0)-y(it.v),1);
      const hit=S("rect",{class:"hit",x:x,y:m.t,width:bw,height:ph,tabindex:"0"},svg);
      const bar=S("rect",{class:"bar",x:x+(bw-w)/2,y:y(0)-hh,width:w,height:hh,rx:Math.min(4,hh/2,w/2)},svg);
      if(it.x!=null&&(items.length<=10||W>=700||i%2===0))S("text",{class:"ax",x:x+bw/2,y:y(0)+16,"text-anchor":"middle"},svg,it.x);
      if(items.length<=10)S("text",{class:"vlab",x:x+bw/2,y:y(0)-hh-6,"text-anchor":"middle"},svg,group(it.v));
      const say=()=>{svg.querySelectorAll(".bar.hot").forEach(q=>q.classList.remove("hot"));bar.classList.add("hot");$(opt.out).textContent=it.say;};
      hit.addEventListener("pointerenter",say);hit.addEventListener("focus",say);hit.addEventListener("click",say);
    });
  }
  draw();if(window.ResizeObserver){let w=0;new ResizeObserver(()=>{const n=box.clientWidth;if(n!==w){w=n;draw();}}).observe(box);}
}

/* ---------- where it starts ---------- */
(function(){
  const places=Object.keys(F.by_start).map(Number).sort((a,b)=>a-b),top=Math.max.apply(null,places.map(p=>F.by_start[p]));
  $("#startLede").textContent="Of the "+group(echo)+" families that echo for ever, "+group(F.by_start[1])+" are already settled at the last digit and "+group(F.by_start[2])+" settle one place in. A few take much longer.";
  bars("#cStart",places.map(p=>({x:ORD[p-1],v:F.by_start[p],say:group(F.by_start[p])+" families settle at the "+ORD[p-1]+" digit. Every place before that is irregular, and every place from there on follows the law."})),
    {out:"#startOut",top:Math.ceil(top/500)*500,ticks:[500,1000,1500].filter(t=>t<=Math.ceil(top/500)*500),xname:"the place where the echo settles"});
  const c=F.checks;
  $("#fourNote").textContent="All "+group(c.start1)+" families that are settled at the last digit have a block whose length is a multiple of 4. It doesn't run the other way: "+group(c.length4_echo-c.length4_start1)+" echoing families with such a block still settle later.";
  const late=F.late.slice().sort((a,b)=>b.start-a.start);
  $("#lateNote").textContent="The last to settle are all multiples of 125: "+late.map(f=>group(f.n)).join(", ")+". "+group(late[0].n)+" doesn't settle until the "+ORD[late[0].start-1]+" digit. Past that point they follow the law like the rest.";
})();

/* ---------- how loud ---------- */
(function(){
  const sz=F.sizes.filter(s=>s.points>0).sort((a,b)=>a.points-b.points),top=Math.max.apply(null,sz.map(s=>s.count));
  sz.forEach(s=>{const q=s.lean.split("/").map(Number);s.a=q[0];s.d=q[1];});
  $("#loudLede").textContent="The starting lean could be anything. Across "+group(echo)+" families it takes only "+sz.length+" different sizes, from "+fboth(100*sz[0].a,sz[0].d)+" points to "+fboth(100*sz[sz.length-1].a,sz[sz.length-1].d)+".";
  bars("#cSize",sz.map(s=>({x:r(s.points,1),v:s.count,say:"A starting lean of "+fboth(100*s.a,s.d)+" points, a gap of "+fboth(40*s.a,s.d)+": "+group(s.count)+" families, such as "+s.first.slice(0,6).map(group).join(", ")+"."})),
    {out:"#sizeOut",top:Math.ceil(top/200)*200,ticks:[200,400,600,800].filter(t=>t<=Math.ceil(top/200)*200),xname:"starting lean, in points",h:280});
  const c=F.checks;
  $("#stepNote").textContent="In all "+group(c.lean_is_multiple_of_quarter_over_length)+" of "+group(c.with_lean)+" families, the starting lean is a whole number of steps, where one step is 25 points divided by the length of the block. A 3-bit block moves in steps of 25/3 points, a 10-bit block in steps of 5/2.";
  $("#bitNote").textContent="For the "+group(c.start1)+" families settled at the last digit, the lean is the bits themselves: the 0s minus the 1s, over twice the length of the block. It held for "+group(c.start1_matches_bit_formula)+" of "+group(c.start1)+". 8 is 1000, three 0s and one 1, so it leans 2 in 8: 25 points toward even.";
  const L=F.loudest[0],big=sz[sz.length-1];
  $("#maxNote").textContent="The biggest starting lean is "+fboth(100*big.a,big.d)+" points. "+group(L.n)+" has it at the last digit: a single 1 and "+(L.b.length-1)+" 0s.";
})();

/* ---------- twins ---------- */
(function(){
  $("#twinLede").textContent="Two families with the same two numbers have identical tallies from that place on, digit for digit. The "+group(echo)+" echoing families have only "+F.distinct_signatures+" different pairs between them, so most have many twins.";
  const tb=$("#twins"),hr=h("tr",null,null,h("thead",null,null,tb));["Settles at","Leans","Families","Some of them"].forEach(x=>h("th",null,x,hr));
  const body=h("tbody",null,null,tb);
  F.twins.slice(0,8).forEach(t=>{
    const p=t.key.split("|"),fr=p[1].split("/").map(Number),pts=100*fr[0]/fr[1],tr=h("tr",null,null,body);
    h("th",null,"the "+ORD[Number(p[0])-1]+" digit",tr);h("td",null,fboth(100*Math.abs(fr[0]),fr[1])+" points toward "+(pts>0?"even":"odd"),tr);h("td",null,group(t.count),tr);h("td",null,t.first.slice(0,8).map(group).join(", "),tr);
  });
})();

/* ---------- the ones that stop ---------- */
(function(){
  const tb=$("#stops"),hr=h("tr",null,null,h("thead",null,null,tb));["Kind","Families","Share"].forEach(x=>h("th",null,x,hr));
  const body=h("tbody",null,null,tb),row=(a,n)=>{const tr=h("tr",null,null,body);h("th",null,a,tr);h("td",null,group(n),tr);h("td",null,r(100*n/F.families,1)+"%",tr);};
  row("Level in every place",F.kinds.none);row("Lopsided in the last digit only",F.kinds.last);
  row("Lopsided for 2 places, then level",F.stops.after["2"]||0);row("Lopsided for 3 places, then level",F.stops.after["3"]||0);
  row("Echo for ever",echo);
})();
look(666);
})();
