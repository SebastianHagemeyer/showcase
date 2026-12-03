// The 1 at the End: places worth 2, 4, 8 ... then 1. The number is unchanged, its string is new,
// and that string is read in the 369 families.
(function(){
"use strict";
const D=window.ONEEND,$=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const M1=[1,3,6,9];for(let d=10;M1.length<64;d+=10)M1.push(d+3,d+5,d+8);
const FAM={
  plain:{name:"3 6 9 12",label:"the plain 369",place:k=>3*(k+1)},
  bump:{name:"3 6 9 13",label:"one bump, at 13",place:k=>3*(k+1)+(k===3?1:0)},
  m1:{name:"1 3 6 9 13",label:"a 1 in front",place:k=>M1[k]}
};
let KEY="plain";
// bits smallest place first; the realigned string drops the 1's bit and puts it last
const bitsOf=n=>{const b=[];while(n>0){b.push(n%2);n=Math.floor(n/2);}return b;};
const realign=b=>b.slice(1).concat(b[0]);
const readIn=(str,key)=>str.reduce((a,b,k)=>a+(b?FAM[key].place(k):0),0);
const translate=(n,key)=>readIn(realign(bitsOf(n)),key);

function tiles(host,str,vals,movedAt){
  host.textContent="";
  str.forEach((b,k)=>{const t=h("div","tile"+(b?" lit":" off")+(k===movedAt?" moved":""),null,host);h("span","sg","",t);h("div","dg",String(b),t);h("span","pv",fmt(vals[k]),t);});
}
function run(){
  const n=Math.floor(Number(String($("num").value).replace(/[^\d]/g,"")));
  document.querySelectorAll("#fams button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===KEY));
  $("famname").textContent=FAM[KEY].name+", "+FAM[KEY].label;
  if(!n||n<2||n>1e12){["usual","moved","fam","stats","chain"].forEach(id=>$(id).textContent="");$("out").textContent="Type a whole number from 2 up to a trillion.";return;}
  const b=bitsOf(n),L=b.length,s=realign(b);
  tiles($("usual"),b,b.map((_,k)=>Math.pow(2,k)),0);
  tiles($("moved"),s,s.map((_,k)=>k===L-1?1:Math.pow(2,k+1)),L-1);
  const pv=s.map((_,k)=>FAM[KEY].place(k));
  tiles($("fam"),s,pv,L-1);
  const parts=pv.filter((_,k)=>s[k]),v=readIn(s,KEY);
  $("out").textContent=fmt(n)+" the usual way is "+b.join(" ")+". With the 1 at the end it's "+s.join(" ")+", which still makes "+fmt(n)+
    ". Read in "+FAM[KEY].name+" that string is "+(parts.length?parts.join(" + "):"0")+" = "+fmt(v)+".";
  const st=$("stats");st.textContent="";
  Object.keys(FAM).forEach(k=>{const d=h("div","stat",null,st);h("b",null,fmt(readIn(s,k)),d);h("span",null,"in "+FAM[k].name+" with the 1 at the end (the usual way gives "+fmt(readIn(b,k))+")",d);});
  // keep translating until a number comes round again
  const ch=$("chain");ch.textContent="";const seen=[n];let x=n;
  for(let i=0;i<60;i++){x=translate(x,KEY);if(seen.indexOf(x)>=0)break;seen.push(x);if(x===0)break;}
  const at=seen.indexOf(x);
  seen.forEach((y,i)=>{if(i)h("i",null,"→",ch);h("b",at>=0&&i>=at?"loop":null,fmt(y),ch);});
  if(at>=0){h("i",null,"→",ch);h("i",null,seen.length-at===1?fmt(x)+" again: it reads as itself":"back to "+fmt(x)+(KEY==="plain"&&[27,39,42].indexOf(x)>=0?": the signal loop":""),ch);}
}
[13,21,30,33,42,63,67,97,127].forEach(v=>{const b=h("button",null,String(v),$("quick"));b.type="button";b.addEventListener("click",()=>{$("num").value=v;run();});});
Object.keys(FAM).forEach(k=>{const b=h("button",null,FAM[k].name,$("fams"));b.type="button";b.dataset.k=k;b.addEventListener("click",()=>{KEY=k;run();});});
$("num").addEventListener("input",run);run();

/* ---------- where every number ends up ---------- */
(function(){
  const total=D.ends.reduce((a,e)=>a+e.count,0);
  const txt=D.ends.map(e=>(e.loop.length>1?"the signal loop "+e.loop.join(", "):e.loop[0])+" ("+(e.count/total*100<0.1?fmt(e.count)+" numbers":(e.count/total*100).toFixed(0)+"%")+")");
  $("ends").textContent="Translate the answer again, and again. Every number up to "+fmt(D.limit)+" ends at one of these: "+txt.join(", ")+
    ". 67 goes to 42 and joins the signal loop. Type any number above to follow its chain.";
})();

/* ---------- settle, loop, or run away: every family ---------- */
(function(){
  const E=window.ONEENDS;if(!E)return;
  const tb=$("endtbl");
  tb.innerHTML="<thead><tr><th>Places</th><th>Where numbers end, most common first</th><th>Runs away</th></tr></thead>";
  const body=h("tbody",null,null,tb);
  const share=(c,t)=>c/t<0.001?fmt(c)+" numbers":(c/t*100).toFixed(c/t<0.1?1:0)+"%";
  E.families.forEach(f=>{
    const tr=h("tr",null,null,body),th=h("th",null,null,tr);h("span","mono",f.name,th);h("br",null,null,th);h("span","muted small",f.label,th);
    const td=h("td",null,null,tr),total=E.limit;
    f.ends.slice(0,6).forEach(e=>{
      const row=h("div","chain",null,td);row.style.marginBottom=".35rem";
      e.loop.forEach((v,i)=>{if(i)h("i",null,"→",row);h("b",e.loop.length>1?"loop":null,fmt(v),row);});
      h("i",null,(e.loop.length>1?"loop of "+e.loop.length+", ":"reads as itself, ")+share(e.count,total),row);
    });
    if(f.ends.length>6)h("p","muted small","and "+(f.ends.length-6)+" rarer ones",td);
    h("td","mono",f.away?fmt(f.away)+" of "+fmt(E.limit):"none",tr);
  });
  const by=n=>E.families.find(f=>f.name===n),pc=(f,e)=>(e.count/f.ends.reduce((a,x)=>a+x.count,0)*100).toFixed(0)+"%";
  const b=by("3 6 9 13"),m=by("1 3 6 9 13");
  $("e-bump").textContent="Every number stops on one of five that read as themselves: "+b.ends.map(e=>e.loop[0]+" ("+pc(b,e)+")").join(", ")+
    ". 67 goes 42, 27, 40, 24 and stops on 22. So 22 is one of five endings, not the only one.";
  $("e-m1").textContent="Almost nothing stays put. "+pc(m,m.ends[0])+" of numbers end bouncing between "+m.ends[0].loop.join(" and ")+", and the other "+pc(m,m.ends[1])+
    " go round a loop of six: "+m.ends[1].loop.join(", ")+". Only 1 reads as itself.";
})();

/* ---------- maps: 1 to 10,000 in every family, one small square per ending ---------- */
(function(){
  const FIB=[1,2];while(FIB.length<80)FIB.push(FIB[FIB.length-1]+FIB[FIB.length-2]);
  const G=[["3 6 9 12",k=>3*(k+1)],["3 6 9 13",k=>3*(k+1)+(k===3?1:0)],["1 3 6 9 13",k=>M1[k]],["7 14 21",k=>7*(k+1)],
           ["1 2 3 4",k=>k+1],["1 2 3 5 8",k=>FIB[k]],["1 4 9 16",k=>(k+1)*(k+1)],["1 3 9 27",k=>Math.pow(3,k)]];
  const N=10000,SIDE=100,PX=3;let cur=0,ends=null,order=null;
  const stepIn=(x,place)=>realign(bitsOf(x)).reduce((a,b,k)=>a+(b?place(k):0),0);
  // where each number ends: a key naming the loop (smallest member first), or "away"
  function solve(place){
    const home=new Map(),res=new Array(N+1);
    for(let n=1;n<=N;n++){
      const path=[];let x=n,key=null;
      while(!home.has(x)&&path.indexOf(x)<0){path.push(x);x=stepIn(x,place);if(x>1e15){key="away";break;}}
      if(key===null){
        if(home.has(x))key=home.get(x);
        else{const loop=path.slice(path.indexOf(x)),i=loop.indexOf(Math.min.apply(null,loop));key=loop.slice(i).concat(loop.slice(0,i)).join(" \u2192 ");loop.forEach(y=>home.set(y,key));}
      }
      path.forEach(y=>{if(!home.has(y))home.set(y,key);});res[n]=key;
    }
    return res;
  }
  const nameOf=key=>key==="away"?"runs away":key.indexOf("\u2192")<0?"ends at "+key:"loop "+key;
  function draw(){
    document.querySelectorAll("#mapfams button").forEach((b,i)=>b.setAttribute("aria-pressed",i===cur));
    ends=solve(G[cur][1]);
    const count={};for(let n=1;n<=N;n++)count[ends[n]]=(count[ends[n]]||0)+1;
    order=Object.keys(count).sort((a,b)=>count[b]-count[a]);
    const css=getComputedStyle(document.documentElement),lit=css.getPropertyValue("--lg").trim(),bg=css.getPropertyValue("--panel").trim();
    const host=$("maps");host.textContent="";
    order.slice(0,12).forEach(key=>{
      const cell=h("div","mapcell",null,host);h("h4",null,nameOf(key),cell);
      const cv=h("canvas",null,null,cell);cv.width=cv.height=SIDE*PX;
      const g=cv.getContext("2d");g.fillStyle=bg;g.fillRect(0,0,cv.width,cv.height);g.fillStyle=lit;
      for(let n=1;n<=N;n++)if(ends[n]===key)g.fillRect(((n-1)%SIDE)*PX,Math.floor((n-1)/SIDE)*PX,PX,PX);
      h("span",null,fmt(count[key])+(count[key]===1?" number":" numbers")+(count[key]/N<0.001?"":", "+(count[key]/N*100<1?(count[key]/N*100).toFixed(1):(count[key]/N*100).toFixed(0))+"%"),cell);
      const tell=ev=>{const r=cv.getBoundingClientRect(),p=ev.touches?ev.touches[0]:ev;
        const c=Math.min(SIDE-1,Math.max(0,Math.floor((p.clientX-r.left)/r.width*SIDE))),w=Math.min(SIDE-1,Math.max(0,Math.floor((p.clientY-r.top)/r.height*SIDE)));
        const n=w*SIDE+c+1;$("mapout").textContent=fmt(n)+" in "+G[cur][0]+": "+nameOf(ends[n])+".";};
      cv.addEventListener("mousemove",tell);cv.addEventListener("touchstart",tell,{passive:true});cv.addEventListener("touchmove",tell,{passive:true});
    });
    $("mapout").textContent=G[cur][0]+": "+order.length+(order.length===1?" ending":" endings")+" among the numbers 1 to "+fmt(N)+(order.length>12?" (the 12 most common are shown)":"")+". Move over a square to read off a number.";
    const hu=$("hundred");hu.textContent="";
    for(let n=1;n<=100;n++){const key=ends[n],d=h("div",key!=="away"&&key.indexOf("\u2192")>=0?"lp":null,null,hu);h("b",null,String(n),d);
      h("i",null,key==="away"?"away":key.indexOf("\u2192")>=0?"loop "+key.split(" ")[0]:key,d);}
  }
  G.forEach((f,i)=>{const b=h("button",null,f[0],$("mapfams"));b.type="button";b.addEventListener("click",()=>{cur=i;draw();});});
  draw();
  if(window.matchMedia)window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change",draw);
})();

/* ---------- the primes ---------- */
(function(){
  const lean=x=>x.lean<0.1?"level":x.lean.toFixed(2)+(x.driver?" ("+x.driver+")":"");
  const tb=$("tbl");
  tb.innerHTML="<thead><tr><th>Family</th><th>Lean</th><th>Usual alignment</th><th>1 at the end</th></tr></thead>";
  const body=h("tbody",null,null,tb),names={"2":"odd and even","9":"by 9","10":"last digit"};
  D.rows.forEach(r=>{["2","9","10"].forEach((m,i)=>{
    const tr=h("tr",null,null,body);h("th",null,i?"":FAM[r.key].name,tr);h("td",null,names[m],tr);
    h("td","mono",lean(r.usual[m]),tr);h("td","mono",lean(r.end[m]),tr);});});
  const p=D.rows.find(r=>r.key==="plain"),top=D.lengths[D.lengths.length-1],all=D.pooled;
  $("half").textContent="Pooled over every length, the plain 369's lean by 9 is "+p.end["9"].lean.toFixed(2)+" with the 1 at the end, against "+p.usual["9"].lean.toFixed(2)+
    " the usual way. But at "+top.label+" bits alone it's "+top.end.lean.toFixed(2)+" against "+top.usual.lean.toFixed(2)+
    ". The remainder the primes avoid moves round as the number gets a bit longer, so the lengths partly cancel when they're added together.";
  $("left").textContent="Take away what skipping the multiples of 7 predicts and see what's left. The usual way leaves "+all.usual.left.toFixed(2)+
    ", more than chance leaves (about "+all.chance.toFixed(2)+", at most "+all.chance_max.toFixed(2)+"). With the 1 at the end "+all.end.left.toFixed(2)+" is left, which is inside chance.";
  const better=D.lengths.filter(l=>l.end.left<l.usual.left).map(l=>l.label),worse=D.lengths.filter(l=>l.end.left>l.usual.left).map(l=>l.label);
  $("mixed").textContent="Taken one length at a time, the leftover is smaller with the 1 at the end at "+better.join(", ")+" bits and bigger at "+worse.join(", ")+
    " bits. So the clean pooled result may be the lengths cancelling, not a better fit. It needs longer numbers to settle.";
  const lt=$("len");
  lt.innerHTML="<thead><tr><th>Bits</th><th>Primes</th><th>Usual: lean</th><th>Usual: left over</th><th>1 at the end: lean</th><th>1 at the end: left over</th><th>Chance leaves</th></tr></thead>";
  const lb=h("tbody",null,null,lt);
  D.lengths.concat([all]).forEach(l=>{const tr=h("tr",l.label==="all"?"cur":null,null,lb);
    h("th",null,l.label==="all"?"all":l.label,tr);h("td","mono",fmt(l.primes),tr);
    h("td","mono",l.usual.lean.toFixed(2),tr);h("td","mono",l.usual.left.toFixed(2),tr);
    h("td","mono",l.end.lean.toFixed(2),tr);h("td","mono",l.end.left.toFixed(2),tr);h("td","mono",l.chance.toFixed(2),tr);});
})();
})();
