(function(){
"use strict";
const C=window.CARRY,$=s=>document.querySelector(s),fmt=n=>n.toLocaleString("en-US");
const NS="http://www.w3.org/2000/svg";
function S(tag,attrs,parent,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e;}
function row(cells,cls){const tr=document.createElement("tr");if(cls)tr.className=cls;cells.forEach((c,i)=>{const e=document.createElement(i===0?"th":"td");e.textContent=c;tr.appendChild(e);});return tr;}
const DIG="0123456789";
const digits=(n,b)=>{const d=[];while(n>0){d.push(n%b);n=Math.floor(n/b);}return d.length?d:[0];};   // low-first
const spell=(n,b)=>digits(n,b).slice().reverse().map(x=>DIG[x]).join("");
const pct=x=>(100*x).toFixed(1)+"%";
const cssv=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const COL={2:"--c2",3:"--c3",10:"--c10"},NAME={2:"Binary",3:"Ternary",10:"Decimal"};

/* ---------- the multiplier ---------- */
let base=2;
function run(){
  const a=Math.floor(+$("#ma").value),b=Math.floor(+$("#mb").value),out=$("#mOut");
  if(!(a>=1&&b>=1&&a<=65535&&b<=65535)){out.textContent="Pick two whole numbers from 1 to 65,535.";return;}
  const A=digits(a,base),B=digits(b,base);
  const T=new Array(A.length+B.length-1).fill(0);
  A.forEach((x,i)=>B.forEach((y,j)=>{T[i+j]+=x*y;}));
  const ord=digits(a*b,base),L=Math.max(T.length,ord.length);
  const tot=T.concat(new Array(L-T.length).fill(0)),cl=tot.map(t=>t%base),o=ord.concat(new Array(L-ord.length).fill(0));
  const cin=[];let c=0;for(let i=0;i<L;i++){cin.push(c);c=Math.floor((tot[i]+c)/base);}
  const diff=[];for(let i=0;i<L;i++)if(cl[i]!==o[i])diff.push(i);
  // table, highest column on the left
  const g=$("#mgrid");g.replaceChildren();
  const cols=[...Array(L).keys()].reverse();
  const put=(label,vals,cls,cellCls)=>{const tr=document.createElement("tr");if(cls)tr.className=cls;const th=document.createElement("th");th.textContent=label;tr.appendChild(th);
    cols.forEach(i=>{const td=document.createElement("td");const v=vals(i);td.textContent=v==null?"":String(v);if(cellCls){const k=cellCls(i);if(k)td.className=k;}tr.appendChild(td);});g.appendChild(tr);};
  put("first",i=>i<A.length?A[i]:null);
  put("× second",i=>i<B.length?B[i]:null);
  B.forEach((y,j)=>put("row "+(j+1),i=>(i>=j&&i-j<A.length)?A[i-j]*y:null));
  put("column total",i=>tot[i],"sum");
  put("carryless",i=>cl[i],"rcl",i=>diff.includes(i)?"xd":"");
  put("carry in",i=>cin[i]||"","carry",i=>cin[i]?"hot":"");
  put("ordinary",i=>o[i],"rord",i=>diff.includes(i)?"xd":"");
  const clv=cl.reduce((s,x,i)=>s+x*Math.pow(base,i),0),drop=tot.reduce((s,t,i)=>s+Math.floor(t/base)*Math.pow(base,i+1),0);
  const agree=diff.length?diff[0]:L,big=Math.max(0,...cin);
  out.textContent=NAME[base]+": "+spell(a,base)+" × "+spell(b,base)+". Ordinary "+spell(a*b,base)+" ("+fmt(a*b)+"), carryless "+spell(clv,base)+" ("+fmt(clv)+"). They differ in "+diff.length+" of "+L+" digits; they agree on the last "+agree+" digit"+(agree===1?"":"s")+"; the biggest carry is "+big+"."+(base===2?" Digit by digit, the two answers differ by the bit pattern "+spell((a*b)^clv,2)+".":"");
  $("#identSay").textContent="Here: "+fmt(a*b)+" = "+fmt(clv)+" + "+fmt(drop)+(a*b===clv+drop?" ✓":" (mismatch)");
}
document.querySelectorAll(".seg button").forEach(bt=>bt.addEventListener("click",()=>{base=+bt.dataset.b;document.querySelectorAll(".seg button").forEach(x=>x.setAttribute("aria-pressed",x===bt));run();}));
$("#mulForm").addEventListener("submit",e=>{e.preventDefault();run();});
run();

/* ---------- chart helpers ---------- */
function legend(box,items){box.innerHTML=items.map(([v,t])=>'<span><i style="background:var('+v+')"></i>'+t+"</span>").join("");}
function tipAt(tip,svg,x,y,html){const r=svg.getBoundingClientRect(),vb=svg.viewBox.baseVal,k=r.width/vb.width;tip.innerHTML=html;tip.hidden=false;tip.style.left=(x*k+svg.offsetLeft)+"px";tip.style.top=(y*k+svg.offsetTop)+"px";}

/* ---------- chart 1: share of digits that differ ---------- */
function chart1(){
  const svg=$("#ch1");svg.replaceChildren();const W=720,H=340,m={l:52,r:150,t:14,b:44};
  const Ls=C.scramble[2].rows.map(r=>r.digits),lx=v=>Math.log2(v);
  const x=v=>m.l+(lx(v)-lx(Ls[0]))/(lx(Ls[Ls.length-1])-lx(Ls[0]))*(W-m.l-m.r),y=v=>m.t+(1-v)*(H-m.t-m.b);
  const gr=S("g",{class:"grid"},svg),ax=S("g",{class:"axis"},svg);
  [0,.25,.5,.75,1].forEach(v=>{S("line",{x1:m.l,x2:W-m.r,y1:y(v),y2:y(v)},gr);S("text",{x:m.l-8,y:y(v)+4,"text-anchor":"end"},ax,Math.round(v*100)+"%");});
  Ls.forEach(v=>S("text",{x:x(v),y:H-m.b+18,"text-anchor":"middle"},ax,String(v)));
  S("text",{x:(m.l+W-m.r)/2,y:H-6,"text-anchor":"middle",class:"lbl"},svg,"digits in each factor");
  for(const b of [2,3,10]){
    const col=cssv(COL[b]),rows=C.scramble[b].rows,lev=C.scramble[b].random_level;
    S("line",{x1:m.l,x2:W-m.r,y1:y(lev),y2:y(lev),class:"ref",stroke:col,opacity:.6},svg);
    S("path",{class:"ser",stroke:col,d:rows.map((r,i)=>(i?"L":"M")+x(r.digits)+" "+y(r.differ)).join(" ")},svg);
    const last=rows[rows.length-1];
    S("circle",{class:"dot",cx:x(last.digits),cy:y(last.differ),r:4,fill:col},svg);
    S("text",{x:W-m.r+8,y:y(lev)+4,class:"dlabel"},svg,NAME[b]+" · random "+Math.round(lev*100)+"%");
  }
  const cross=S("line",{class:"cross",y1:m.t,y2:H-m.b,x1:m.l,x2:m.l,visibility:"hidden"},svg),tip=$("#tip1");
  const hit=S("rect",{x:m.l,y:m.t,width:W-m.l-m.r,height:H-m.t-m.b,fill:"transparent"},svg);
  const move=ev=>{const r=svg.getBoundingClientRect(),px=(ev.clientX-r.left)*W/r.width;let best=Ls[0];Ls.forEach(v=>{if(Math.abs(x(v)-px)<Math.abs(x(best)-px))best=v;});
    cross.setAttribute("x1",x(best));cross.setAttribute("x2",x(best));cross.setAttribute("visibility","visible");
    const i=Ls.indexOf(best);tipAt(tip,svg,x(best),m.t+20,"<b>"+best+" digits</b><br>"+[2,3,10].map(b=>NAME[b]+": "+pct(C.scramble[b].rows[i].differ)).join("<br>"));};
  hit.addEventListener("pointermove",move);hit.addEventListener("pointerleave",()=>{tip.hidden=true;cross.setAttribute("visibility","hidden");});
}
legend($("#lg1"),[["--c2","Binary"],["--c3","Ternary"],["--c10","Decimal"]]);
{ const t=$("#tb1");t.appendChild(row(["Digits each","Binary differ","Ternary differ","Decimal differ","Binary agree from right","Ternary agree from right","Decimal agree from right"]));
  C.scramble[2].rows.forEach((r,i)=>t.appendChild(row([String(r.digits)].concat([2,3,10].map(b=>pct(C.scramble[b].rows[i].differ))).concat([2,3,10].map(b=>C.scramble[b].rows[i].agree_right.toFixed(1))))));
  const last=b=>C.scramble[b].rows[C.scramble[b].rows.length-1],first=b=>C.scramble[b].rows[0];
  $("#tiles").innerHTML=[2,3,10].map(b=>'<div class="stat"><div class="v">'+last(b).agree_right.toFixed(1)+'</div><div class="l">'+NAME[b]+": digits that agree at the right end, at 64 digits ("+first(b).agree_right.toFixed(1)+" at 4)</div></div>").join("");
  $("#tailSay").textContent="Counting from the right, the two answers agree for about "+[2,3,10].map(b=>last(b).agree_right.toFixed(1)+" digits in "+NAME[b].toLowerCase()).join(", ")+", and that stays the same from 8-digit numbers to 64-digit ones. Past that tail, the share of digits that differ climbs to the dashed line for two unrelated numbers: "+[2,3,10].map(b=>pct(last(b).differ)+" against "+pct(C.scramble[b].random_level)).join(", ")+" at 64 digits.";
  $("#carrySay").textContent="The biggest carry roughly doubles every time the numbers double in length: "+[2,3,10].map(b=>NAME[b].toLowerCase()+" "+first(b).biggest_carry.toFixed(1)+" at 4 digits to "+last(b).biggest_carry.toFixed(1)+" at 64").join(", ")+". Column totals grow with the length, so the carries do too, and each one reaches further left. The difference formula held on all "+(C.identity_ok?"9 × 3,000 × 3 pairs.":"pairs except some (check failed).");
}

/* ---------- chart 2: the prime link ---------- */
function chart2(){
  const svg=$("#ch2");svg.replaceChildren();const W=720,H=320,m={l:52,r:96,t:14,b:44};
  const all=[...C.link["2"],...C.link["3"]],xs=all.map(r=>r.len),x0=Math.min(...xs),x1=Math.max(...xs);
  const ymax=2.2,x=v=>m.l+(v-x0)/(x1-x0)*(W-m.l-m.r),y=v=>m.t+(1-v/ymax)*(H-m.t-m.b);
  const gr=S("g",{class:"grid"},svg),ax=S("g",{class:"axis"},svg);
  [0,.5,1,1.5,2].forEach(v=>{S("line",{x1:m.l,x2:W-m.r,y1:y(v),y2:y(v)},gr);S("text",{x:m.l-8,y:y(v)+4,"text-anchor":"end"},ax,v.toFixed(1)+"×");});
  for(let v=x0;v<=x1;v+=2)S("text",{x:x(v),y:H-m.b+18,"text-anchor":"middle"},ax,String(v));
  S("text",{x:(m.l+W-m.r)/2,y:H-6,"text-anchor":"middle",class:"lbl"},svg,"digits (in its own base)");
  S("line",{x1:m.l,x2:W-m.r,y1:y(1),y2:y(1),class:"ref",stroke:cssv("--muted")},svg);
  S("text",{x:W-m.r+8,y:y(1)+22,class:"lbl"},svg,"no link");
  const tip=$("#tip2");
  for(const [b,key] of [[2,"2"],[3,"3"]]){
    const col=cssv(COL[b]),rows=C.link[key];
    S("path",{class:"ser",stroke:col,opacity:.45,d:rows.map((r,i)=>(i?"L":"M")+x(r.len)+" "+y(r.ratio)).join(" ")},svg);
    rows.forEach(r=>{const dot=S("circle",{class:"dot",cx:x(r.len),cy:y(r.ratio),r:5,fill:col},svg);
      const hit=S("circle",{cx:x(r.len),cy:y(r.ratio),r:12,fill:"transparent"},svg);
      hit.addEventListener("pointerenter",()=>tipAt(tip,svg,x(r.len),y(r.ratio)-6,"<b>"+NAME[b]+", "+r.len+" digits</b><br>primes: "+pct(r.primes)+" carryless primes<br>comparison: "+pct(r.baseline)+"<br>ratio "+r.ratio.toFixed(2)+"×"));
      hit.addEventListener("pointerleave",()=>{tip.hidden=true;});});
    const last=rows[rows.length-1];
    S("text",{x:x(last.len)+10,y:y(last.ratio)+4,class:"dlabel"},svg,NAME[b]);
  }
}
legend($("#lg2"),[["--c2","Binary"],["--c3","Ternary"]]);
{ const t=$("#tb2");t.appendChild(row(["Base","Digits","Primes that are carryless primes","Comparison numbers","Ratio"]));
  for(const [b,key] of [[2,"2"],[3,"3"]])C.link[key].forEach(r=>t.appendChild(row([NAME[b],String(r.len),pct(r.primes),pct(r.baseline),r.ratio.toFixed(2)+"×"])));
  const avg=k=>{const rs=C.link[k].filter(r=>r.len>=(k==="2"?12:8));return rs.reduce((s,r)=>s+r.ratio,0)/rs.length;};
  $("#linkSay").textContent="Short numbers wobble a lot, because a handful of primes decide each point. For longer ones the ratio settles close to 1: about "+avg("2").toFixed(2)+"× in binary from 12 digits on (a weak tilt toward overlap) and "+avg("3").toFixed(2)+"× in ternary from 8 digits on (no tilt at all). Most ordinary primes are not carryless primes, and most carryless primes are not ordinary primes.";
}
function draw(){chart1();chart2();}
draw();
window.addEventListener("resize",()=>{$("#tip1").hidden=true;$("#tip2").hidden=true;});
try{matchMedia("(prefers-color-scheme: light)").addEventListener("change",draw);}catch(e){}
})();
