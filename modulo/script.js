(function(){
"use strict";
const $=s=>document.querySelector(s);
const NS="http://www.w3.org/2000/svg";
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function el(n,a,p){const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;}
const fmt=n=>n.toLocaleString("en-US");
const SMALL_PRIMES=new Set();
(function(){const c=new Uint8Array(3001);for(let i=2;i<=3000;i++){if(c[i])continue;SMALL_PRIMES.add(i);for(let j=i*i;j<=3000;j+=i)c[j]=1;}})();
const isPrime=n=>SMALL_PRIMES.has(n);

/* ---------- the 24-hour clock ---------- */
// "Modulo 24" is the remainder after dividing by 24. It combines modulo 3 (which trio a number
// is in) with modulo 8 (its last three bits). A prime bigger than 3 can only land on the hours
// that share no factor with 24.
const LIVE=[1,5,7,11,13,17,19,23];
const FIBSET=new Set();for(let x=1,y=2;x<=5000;[x,y]=[y,x+y])FIBSET.add(x);
const P666="1010011010",P357="0101100101";
// Each family as its numbers modulo 24, row by row. pre: given outright, seeds: thread starts,
// then "times mul, plus add"; or bit: the bit each row adds on the right.
const FAMS=[
  {name:"0101",pre:[],seeds:[1],mul:4,add:1},
  {name:"1010",pre:[],seeds:[2],mul:4,add:2},
  {name:"97s",pre:[1,3],seeds:[7],mul:2,add:-1},
  {name:"67s",pre:[1,3],seeds:[7],mul:2,add:-3},
  {name:"1null1s",pre:[1],seeds:[3],mul:2,add:-1},
  {name:"null1nulls",pre:[0],seeds:[0],mul:2,add:2},
  {name:"000111s",pre:[],seeds:[1,3,7],mul:64,add:7},
  {name:"111000s",pre:[],seeds:[8,24,56],mul:64,add:56},
  {name:"666s",bit:n=>Number(P666[(n-1)%10])},
  {name:"357s",bit:n=>Number(P357[(n-1)%10])},
  {name:"Fibonacci",bit:n=>FIBSET.has(n)?1:0},
  {name:"Fib. mirror",bit:n=>FIBSET.has(n)?0:1}
];
const m24=v=>((v%24)+24)%24;
function hoursOf(f){ // remainders by 24 for rows 41 to 340, once the family has settled
  const out=[];
  if(f.bit){let x=0;for(let n=1;n<=340;n++){x=m24(2*x+f.bit(n));out.push(x);}}
  else{
    f.pre.forEach(v=>out.push(m24(v)));
    const th=f.seeds.map(m24);th.forEach(v=>out.push(v));
    for(let t=0;out.length<340;t=(t+1)%th.length){th[t]=m24(f.mul*th[t]+f.add);out.push(th[t]);}
  }
  const tail=out.slice(40),count=new Array(24).fill(0);
  tail.forEach(v=>{count[v]++;});
  const hours=[];count.forEach((c,i)=>{if(c)hours.push(i);});
  const live=tail.filter(v=>LIVE.indexOf(v)>=0).length/tail.length;
  return {hours:hours,live:live,mod3:Array.from(new Set(tail.map(v=>v%3))).sort(),mod8:Array.from(new Set(tail.map(v=>v%8))).sort()};
}
(function(){
  const svg=$("#clock"),tb=$("#clockRows");if(!svg||!tb)return;
  const C=180,R=140;
  svg.setAttribute("viewBox","0 0 360 360");
  el("circle",{cx:C,cy:C,r:R,"class":"rim"},svg);
  const spokes=el("g",{},svg),pos=i=>{const a=(i/24)*2*Math.PI-Math.PI/2;return [C+R*Math.cos(a),C+R*Math.sin(a)];};
  const nodes=[];
  for(let i=0;i<24;i++){
    const p=pos(i),g=el("g",{"class":"hr"+(LIVE.indexOf(i)>=0?" live":"")},svg);
    el("circle",{cx:p[0].toFixed(1),cy:p[1].toFixed(1),r:13},g);
    el("text",{x:p[0].toFixed(1),y:(p[1]+4).toFixed(1)},g).textContent=String(i);
    el("title",{},g).textContent="Hour "+i+(LIVE.indexOf(i)>=0?": a prime can land here":i<4&&isPrime(i)?": only the prime "+i+" itself lands here":": no prime bigger than 3 can land here");
    nodes.push(g);
  }
  el("circle",{cx:C,cy:C,r:4,"class":"hub"},svg);
  FAMS.forEach(f=>{f.c=hoursOf(f);});
  let picked=3;
  function pick(i){
    picked=i;const f=FAMS[i];
    spokes.textContent="";
    nodes.forEach((g,hr)=>g.classList.toggle("pick",f.c.hours.indexOf(hr)>=0));
    f.c.hours.forEach(hr=>{const p=pos(hr),q=[C+(p[0]-C)*0.86,C+(p[1]-C)*0.86];el("line",{x1:C,y1:C,x2:q[0].toFixed(1),y2:q[1].toFixed(1),"class":"spoke"},spokes);});
    tb.querySelectorAll("tr").forEach((tr,j)=>{tr.classList.toggle("pickrow",j===i);tr.setAttribute("aria-selected",String(j===i));});
    svg.setAttribute("aria-label","A 24-hour clock face. The "+f.name+" land on hour"+(f.c.hours.length>1?"s ":" ")+f.c.hours.join(", ")+". Primes bigger than 3 can only land on hours 1, 5, 7, 11, 13, 17, 19 and 23.");
    $("#clockNote").textContent="The "+f.name+" land on "+(f.c.hours.length>8?f.c.hours.length+" different hours":"hour"+(f.c.hours.length>1?"s ":" ")+(f.c.hours.length>1?f.c.hours.slice(0,-1).join(", ")+" and "+f.c.hours[f.c.hours.length-1]:f.c.hours[0]))+". "+Math.round(f.c.live*100)+"% of their rows are on an hour where a prime can live.";
  }
  FAMS.forEach((f,i)=>{
    const tr=h("tr","famrow",null,tb);tr.tabIndex=0;tr.setAttribute("role","row");
    h("th",null,f.name,tr);
    h("td",null,f.c.mod3.join(", "),tr);h("td",null,f.c.mod8.join(", "),tr);
    h("td",null,f.c.hours.length>8?f.c.hours.length+" different hours":f.c.hours.join(", "),tr);
    h("td",null,Math.round(f.c.live*100)+"%",tr);
    tr.addEventListener("click",()=>pick(i));
    tr.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();pick(i);}});
  });
  pick(picked);
})();

/* ---------- crossing out ---------- */
// Each tick box is one modulo family: every multiple of that number, apart from the number itself.
// Cross several out at once and the combined pattern only repeats when all of them line up.
(function(){
  const grid=$("#sieve"),sum=$("#sieveSum");if(!grid)return;
  const N=210,boxes=Array.from(document.querySelectorAll("[data-cross]"));
  const cells=[];for(let n=1;n<=N;n++)cells.push(h("span",null,String(n),grid));
  function draw(){
    const mods=boxes.filter(b=>b.checked).map(b=>Number(b.dataset.cross));
    let period=1;mods.forEach(m=>{period*=m;});
    let left=0;const wait=[];
    cells.forEach((c,i)=>{
      const n=i+1;
      if(n===1){c.className="unit";c.title="1 is not counted as a prime";return;}
      const gone=mods.some(m=>n%m===0&&n!==m);
      if(gone){c.className="out";c.title=n+" is crossed out";return;}
      left++;
      if(isPrime(n)){c.className="keep";c.title=n+" is prime";}
      else{c.className="wait";c.title=n+" is still here, but it isn't prime";wait.push(n);}
    });
    sum.textContent=(mods.length?"Crossing out multiples of "+mods.join(", ")+": the pattern repeats every "+fmt(period)+" places. ":"Nothing crossed out yet. ")
      +left+" numbers are left out of 209. "+(wait.length?wait.length+" of them aren't prime yet: "+wait.slice(0,14).join(", ")+(wait.length>14?" and more":"")+".":"Every one of them is prime.");
  }
  boxes.forEach(b=>b.addEventListener("change",draw));
  draw();
})();

/* ---------- the prime family ---------- */
// Row n adds a 1 on the right when n is prime and a 0 when it isn't.
// Worked out ahead of time by tools/prime_family_search.py: the prime rows, up to PFAM.max, where the
// family's own number is prime.
const PFAM={max:20000,rows:[3,5,7,29,73,2131,4211],bigDigits:1268};
(function(){
  const box=$("#pfRows");if(!box)return;
  let x=0n,bits="";
  for(let n=1;n<=24;n++){
    const on=isPrime(n);x=2n*x+(on?1n:0n);bits+=on?"1":"0";
    const row=h("div","pfrow"+(on?" on":""),null,box);
    h("span","rk","row "+n,row);h("span","pb",bits,row);h("span","pv",x.toLocaleString("en-US"),row);
  }
  box.setAttribute("role","img");box.setAttribute("aria-label","The first 24 rows of the prime family. Each row adds a 1 if the row number is prime. The numbers run 0, 1, 3, 6, 13, 26, 53, 106 and on.");
  if(typeof PFAM!=="undefined"){
    $("#pfPrimes").textContent="Up to row "+fmt(PFAM.max)+", the prime family is itself prime on rows "+PFAM.rows.map(fmt).join(", ")+". The biggest is "+fmt(PFAM.bigDigits)+" digits long.";
  }
})();

/* ---------- adding instead of crossing out ---------- */
(function(){
  const box=$("#divs");if(!box)return;
  for(let n=1;n<=24;n++){
    let d=0;for(let a=1;a<=n;a++)if(n%a===0)d++;
    const s=h("span",null,null,box);h("b",null,String(d),s);s.appendChild(document.createTextNode(String(n)));
    s.title="Place "+n+" gets a 1 from "+d+" modulo famil"+(d===1?"y":"ies");
  }
})();

/* ---------- the pen ---------- */
// The drawing from my old program. A pen moves one pixel per step inside a 400 by 400 box.
// Whenever the step count is a multiple of the chosen number it turns 15 degrees and moves one
// notch round the colour wheel. It bounces off the walls. In the original the chosen number
// also creeps up by 1 every 7,000 steps, and each picture runs for 500,000 steps.
(function(){
  const cv=$("#pen");if(!cv)return;
  const ctx=cv.getContext("2d"),W=400,H=400,TOTAL=500000;
  const num=$("#penNum"),creep=$("#penCreep"),status=$("#penStatus"),facts=$("#penFacts");
  const still=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  let raf=0,s=null;
  function reset(){
    cancelAnimationFrame(raf);
    let n=Math.floor(Number(num.value));if(!(n>=1))n=1;if(n>5000)n=5000;num.value=String(n);
    s={x:0,angle:0,hue:0,px:W/2,py:H/2,since:0,n:n,start:n};
    ctx.fillStyle="#000";ctx.fillRect(0,0,W,H);ctx.lineWidth=1;
    facts.textContent="With the number at "+fmt(n)+": the pen faces the same way again after 24 turns, which is "+fmt(24*n)+" steps. The colour comes back after 360 turns, which is "+fmt(360*n)+" steps. The walls add a third rhythm on top.";
    run();
  }
  function steps(k){
    for(let i=0;i<k&&s.x<TOTAL;i++){
      const a=s.angle*Math.PI/180,nx=s.px+Math.cos(a),ny=s.py+Math.sin(a);
      ctx.strokeStyle="hsl("+s.hue+",100%,50%)";
      ctx.beginPath();ctx.moveTo(s.px,s.py);ctx.lineTo(nx,ny);ctx.stroke();
      s.px=nx;s.py=ny;s.x++;
      if(s.x%s.n===0){s.angle+=15;s.hue=(s.hue+1)%360;}
      if(s.px<=0||s.px>=W){s.angle=(180-s.angle)%360;s.px=Math.max(0,Math.min(s.px,W));}
      if(s.py<=0||s.py>=H){s.angle=(-s.angle)%360;s.py=Math.max(0,Math.min(s.py,H));}
      s.since++;
      if(creep.checked&&s.since>=7000){s.n++;s.since=0;}
    }
  }
  function run(){
    steps(still?TOTAL:6000);
    status.textContent=fmt(s.x)+" of "+fmt(TOTAL)+" steps"+(creep.checked&&s.n!==s.start?". The number has crept up to "+fmt(s.n):"")+".";
    if(s.x<TOTAL)raf=requestAnimationFrame(run);
  }
  $("#penForm").addEventListener("submit",e=>{e.preventDefault();reset();});
  creep.addEventListener("change",reset);
  document.querySelectorAll("[data-pen]").forEach(b=>b.addEventListener("click",()=>{num.value=b.dataset.pen;reset();}));
  // only start drawing once the canvas is on screen
  if("IntersectionObserver" in window){
    const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){io.disconnect();reset();}},{rootMargin:"200px"});
    io.observe(cv);
  }else reset();
})();
})();
