(function(){
"use strict";
const T=window.TL,$=s=>document.querySelector(s),NS="http://www.w3.org/2000/svg";
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function S(tag,attrs,parent,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e;}
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
const KIND={};T.kinds.forEach(k=>{KIND[k[0]]={name:k[1],what:k[2]};});
// "2026-12-01T21:37" is already local (Melbourne) time; keep it as written, never through the browser's zone
const items=T.items.map((it,i)=>{
  const m=/^(\d+)-(\d+)-(\d+)T(\d+):(\d+)$/.exec(it.t);
  return Object.assign({},it,{i:i,day:it.t.slice(0,10),y:+m[1],mo:+m[2],d:+m[3],hh:+m[4],mm:+m[5],
    hours:Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5])/36e5});
});
const dayName=it=>it.d+" "+MONTHS[it.mo-1]+" "+it.y;
const days=[];items.forEach(it=>{if(!days.length||days[days.length-1].key!==it.day)days.push({key:it.day,items:[]});days[days.length-1].items.push(it);});
const SUMWORD={found:["pattern","patterns"],proved:["proof","proofs"],held:["rule that held on fresh data","rules that held on fresh data"],none:["dead end","dead ends"],hunt:["prime hunt","prime hunts"]};
const count={};items.forEach(it=>{count[it.kind]=(count[it.kind]||0)+1;});

$("#sum").textContent=items.length+" entries over "+days.length+" days, from "+dayName(items[0])+" to "+dayName(items[items.length-1])+
  ": "+T.kinds.filter(k=>count[k[0]]).map(k=>count[k[0]]+" "+SUMWORD[k[0]][count[k[0]]===1?0:1]).join(", ")+".";

/* ---------- the strip ---------- */
const dotOf={};
(function(){
  const svg=$("#strip"),W=1000,L=132,R=14,LANE=38,TOP=26,H=TOP+LANE*T.kinds.length+30;
  svg.setAttribute("viewBox","0 0 "+W+" "+H);
  const t0=Math.floor(items[0].hours)-1,t1=Math.ceil(items[items.length-1].hours)+1;
  const x=t=>L+(t-t0)/(t1-t0)*(W-L-R);
  // hour marks: midnight gets the date, every sixth hour a small label
  for(let t=Math.ceil(t0/6)*6;t<=t1;t+=6){
    const dt=new Date(t*36e5),hr=dt.getUTCHours(),mid=hr===0;
    S("line",{class:mid?"mid":"tick",x1:x(t),x2:x(t),y1:TOP-6,y2:H-26},svg);
    if(mid)S("text",{class:"dlab",x:x(t)+5,y:14},svg,dt.getUTCDate()+" "+MONTHS[dt.getUTCMonth()].slice(0,3));
    S("text",{x:x(t),y:H-10,"text-anchor":"middle"},svg,(hr<10?"0":"")+hr+":00");
  }
  // the first day starts before the first midnight mark, so name it at the left edge
  S("text",{class:"dlab",x:L+5,y:14},svg,items[0].d+" "+MONTHS[items[0].mo-1].slice(0,3));
  T.kinds.forEach((k,r)=>{
    const y0=TOP+r*LANE,g=S("g",{class:"k-"+k[0]},svg);
    S("line",{class:"lane",x1:L,x2:W-R,y1:y0+LANE,y2:y0+LANE},g);
    S("text",{class:"lab",x:L-10,y:y0+LANE/2+4,"text-anchor":"end"},g,k[1]);
    // three sub-rows per lane, so entries posted close together don't sit on top of each other
    const last=[-1e9,-1e9,-1e9];
    items.filter(it=>it.kind===k[0]).forEach(it=>{
      const px=x(it.hours);let row=0;
      for(let j=0;j<3;j++){if(px-last[j]>=11){row=j;break;}if(last[j]<last[row])row=j;}
      last[row]=px;
      const a=S("a",{href:"#e"+it.i},g);
      S("title",{},a,it.t.slice(11)+"  "+it.title);
      S("circle",{cx:px,cy:y0+9+row*10,r:4.6},a);
      a.addEventListener("click",()=>{setKind("all");});
      dotOf[it.i]=a;
    });
  });
})();

/* ---------- the list ---------- */
const evOf={},dayEls=[];
(function(){
  const host=$("#days");
  days.forEach(dy=>{
    const sec=h("div","day",null,host),head=h("div","dayhead",null,sec);
    h("h2",null,dayName(dy.items[0]),head);
    const n=h("span",null,"",head),ol=h("ol","tl",null,sec);
    dayEls.push({sec:sec,n:n,items:dy.items});
    dy.items.forEach(it=>{
      const li=h("li","ev k-"+it.kind,null,ol);li.id="e"+it.i;
      h("div","when",it.t.slice(11),li);h("div","rail",null,li);
      const b=h("div","evb",null,li),tag=h("p","kindtag",null,b);
      h("span",null,KIND[it.kind].name,tag);
      if(it.known)h("span","knownflag","already known",tag);
      h("h3",null,it.title,b);h("p",null,it.note,b);
      const st=h("p","stamp",null,b),pg=h("a",null,"Open the page",h("span",null,null,st));
      pg.href="../"+it.page+"/";
      if(it.commit){const a=h("a",null,"public record "+it.commit,h("span",null,null,st));a.href=T.repo+it.commit;}
      else h("span",null,"from the test logs",st);
      evOf[it.i]=li;
    });
  });
})();

/* ---------- one kind at a time ---------- */
const btns={};
function setKind(k){
  for(const id in btns)btns[id].setAttribute("aria-pressed",id===k?"true":"false");
  items.forEach(it=>{const on=k==="all"||it.kind===k;evOf[it.i].hidden=!on;dotOf[it.i].classList.toggle("dim",!on);});
  dayEls.forEach(d=>{
    const n=d.items.filter(it=>k==="all"||it.kind===k).length;
    d.sec.hidden=!n;d.n.textContent=n+(n===1?" entry":" entries");
  });
  $("#kindnote").textContent=k==="all"?"Showing everything.":KIND[k].name+": "+KIND[k].what+".";
}
(function(){
  const host=$("#kinds");
  [["all","Everything"]].concat(T.kinds.filter(k=>count[k[0]])).forEach(k=>{
    const b=h("button",null,k[1],host);b.type="button";
    h("span","n",String(k[0]==="all"?items.length:count[k[0]]),b);
    b.addEventListener("click",()=>setKind(k[0]));btns[k[0]]=b;
  });
  setKind("all");
})();
})();
