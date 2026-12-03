// 30, 33 and 63: the three numbers that read as themselves in the 369 with the 1 at the end.
(function(){
"use strict";
const Z=window.ONESHAPES,E=window.SELFREAD,$=id=>document.getElementById(id),NS="http://www.w3.org/2000/svg";
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function S(tag,attrs,parent,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e;}
const bitsOf=n=>{const b=[];while(n>0){b.push(n%2);n=Math.floor(n/2);}return b;};
const realign=b=>b.slice(1).concat(b[0]);
const read=str=>str.reduce((a,b,k)=>a+(b?3*(k+1):0),0);
const reading=n=>read(realign(bitsOf(n)));

/* ---------- watch one come back ---------- */
function tiles(host,str,vals,movedAt){
  host.textContent="";
  str.forEach((b,k)=>{const t=h("div","tile"+(b?" lit":" off")+(k===movedAt?" moved":""),null,host);h("span","sg","",t);h("div","dg",String(b),t);h("span","pv",fmt(vals[k]),t);});
}
function run(){
  const n=Math.floor(Number(String($("num").value).replace(/[^\d]/g,"")));
  if(!n||n<2||n>1e12){$("t1").textContent="";$("t2").textContent="";$("out").textContent="Type a whole number from 2 up to a trillion.";return;}
  const b=bitsOf(n),L=b.length,s=realign(b),pv=s.map((_,k)=>3*(k+1)),v=read(s),parts=pv.filter((_,k)=>s[k]);
  tiles($("t1"),b,b.map((_,k)=>Math.pow(2,k)),0);tiles($("t2"),s,pv,L-1);
  let chain=[n],x=n;for(let i=0;i<40;i++){x=reading(x);if(chain.indexOf(x)>=0)break;chain.push(x);}
  $("out").textContent=fmt(n)+" is "+b.join(" ")+". With the 1 at the end it's "+s.join(" ")+", which reads as "+parts.join(" + ")+" = "+fmt(v)+". "+
    (v===n?"It comes back as itself."
      :"That isn't "+fmt(n)+". Keep going and it runs "+chain.slice(0,8).map(fmt).join(", ")+(chain.length>8?" ...":"")+" and ends "+([27,39,42].indexOf(x)>=0?"in the loop 27, 39, 42.":"on "+fmt(x)+"."));
}
[30,33,63,13,31,34,65,67].forEach(v=>{const b=h("button",null,String(v),$("quick"));b.type="button";b.addEventListener("click",()=>{$("num").value=v;run();});});
$("num").addEventListener("input",run);run();

/* ---------- the races: the number against its reading, by length ---------- */
// one small chart: two lines over the lengths, a ring where they meet
function race(host,title,sub,lens,num,rd,note,labels){
  const card=h("div","race",null,host);h("h3",null,title,card);h("p","sub",sub,card);
  const W=320,H=210,L=34,R=Math.max(64,7*Math.max(labels[0].length,labels[1].length)+14),T=14,B=28,svg=S("svg",{viewBox:"0 0 "+W+" "+H,role:"img","aria-label":title},card);
  const nums=lens.map(num),rds=lens.map(rd),top=Math.max.apply(null,rds.concat(nums.filter((v,i)=>v<=2.2*Math.max.apply(null,rds))));
  const x=i=>L+i/(lens.length-1)*(W-L-R),y=v=>T+(1-Math.min(v,top)/top)*(H-T-B);
  for(let g=0;g<=4;g++){const v=top*g/4;S("line",{class:g?"grid":"ax",x1:L,x2:W-R,y1:y(v),y2:y(v)},svg);S("text",{x:L-6,y:y(v)+4,"text-anchor":"end"},svg,String(Math.round(v)));}
  lens.forEach((l,i)=>S("text",{x:x(i),y:H-8,"text-anchor":"middle"},svg,String(l)));
  S("text",{x:W-R+6,y:H-8},svg,"bits");
  const path=vals=>vals.map((v,i)=>(i?"L":"M")+x(i).toFixed(1)+" "+y(v).toFixed(1)).join(" ");
  // the doubling line runs off the top; stop drawing it there
  const cut=nums.findIndex(v=>v>top),shown=cut<0?nums:nums.slice(0,cut+1);
  S("path",{class:"ln rd",d:path(rds)},svg);S("path",{class:"ln num",d:path(shown)},svg);
  lens.forEach((l,i)=>{
    const c1=S("circle",{class:"rd",cx:x(i),cy:y(rds[i]),r:4},svg);S("title",{},c1,l+" bits: reads as "+fmt(rds[i]));
    if(nums[i]<=top){const c2=S("circle",{class:"num",cx:x(i),cy:y(nums[i]),r:4},svg);S("title",{},c2,l+" bits: the number is "+fmt(nums[i]));}
    if(nums[i]===rds[i]){S("circle",{class:"meet",cx:x(i),cy:y(nums[i]),r:9},svg);S("text",{class:"meetlab",x:x(i)-12,y:y(nums[i])-14,"text-anchor":"end"},svg,fmt(nums[i])+" = "+fmt(rds[i]));}
  });
  const last=lens.length-1;
  S("text",{class:"lab",x:W-R+6,y:y(rds[last])+4},svg,labels[1]);
  S("text",{class:"lab",x:x(shown.length-1)+8,y:Math.max(T+10,y(shown[shown.length-1])+4)},svg,labels[0]);
  h("p",null,note,card);
}
(function(){
  const host=$("races"),lens=[1,2,3,4,5,6,7];
  race(host,"All 1s","the number is 2 to the L, less 1",lens,L=>Math.pow(2,L)-1,L=>3*L*(L+1)/2,
    "Reads as 3 x (1 + 2 + ... + L). The two meet at 6 bits: 63.",["number","reading"]);
  race(host,"All 1s, then a 0","the number is 2 to the L, less 2",[2,3,4,5,6,7],L=>Math.pow(2,L)-2,L=>3*(L-1)*L/2,
    "Reads as 3 x (1 + 2 + ... + (L - 1)). The two meet at 5 bits: 30.",["number","reading"]);
  race(host,"A 1 at each end","the number is 2 to the L - 1, plus 1",[2,3,4,5,6,7],L=>Math.pow(2,L-1)+1,L=>3*(2*L-1),
    "Reads as 3 x ((L - 1) + L). The two meet at 6 bits: 33.",["number","reading"]);
  race($("cap"),"The most a string can read","against the smallest number that long",[1,2,3,4,5,6,7,8,9],L=>Math.pow(2,L-1),L=>3*L*(L+1)/2,
    "Up to 7 bits a number can read as more than itself. From 8 bits the smallest number, 128, is already past the biggest reading, 108.",["smallest number","biggest reading"]);
})();

/* ---------- the mirror ---------- */
(function(){
  const M=window.SELFMIRROR,len=n=>bitsOf(n).length,flip=n=>Math.pow(2,len(n))-1-n,total=L=>3*L*(L+1)/2;
  const bin=(n,L)=>{let s=n.toString(2);while(s.length<L)s="0"+s;return s;};
  const tb=$("mirtbl");
  tb.innerHTML="<thead><tr><th>Number</th><th>In binary</th><th>Reads as</th><th>Its mirror</th><th>In binary</th><th>Mirror reads as</th><th>Together</th></tr></thead>";
  const body=h("tbody",null,null,tb);
  function row(n,cur){
    const L=len(n),m=flip(n),a=reading(n),b=m?reading(m):0,tr=h("tr",cur?"cur":null,null,body);
    h("th",null,fmt(n),tr);h("td","mono",bin(n,L),tr);h("td","mono",fmt(a),tr);h("td","mono",fmt(m),tr);h("td","mono",bin(m,L),tr);h("td","mono",fmt(b),tr);h("td","mono",fmt(a+b),tr);
    return {L:L,m:m,a:a,b:b};
  }
  function draw(){
    body.textContent="";
    const fixed=[13,33,63,67];fixed.forEach(n=>row(n,false));
    const n=Math.floor(Number(String($("mnum").value).replace(/[^\d]/g,"")));
    if(!n||n<3||n>1e12){$("mirout").textContent="Type an odd number from 3 up to a trillion.";return;}
    const r=fixed.indexOf(n)<0?row(n,true):{L:len(n),m:flip(n),a:reading(n),b:flip(n)?reading(flip(n)):0},T=total(r.L);
    $("mirout").textContent=n%2
      ?fmt(n)+" is "+r.L+" bits long. It reads as "+fmt(r.a)+" and its mirror, "+fmt(r.m)+", reads as "+fmt(r.b)+". Together that's "+fmt(r.a+r.b)+", which is every place up to "+fmt(3*r.L)+" added together."+(r.a===r.b?" Both read the same: this number sits exactly on the halfway mark.":"")
      :fmt(n)+" is even, and the law is for odd numbers. Its mirror, "+fmt(r.m)+", is odd and shorter, so the mirror's 1 lands on a lower place. Here the readings add up to "+fmt(r.a+r.b)+", and every place together would be "+fmt(T)+".";
  }
  $("mnum").addEventListener("input",draw);draw();
  const hits=M.same.filter(x=>x.count>0);
  $("m-half").textContent="The total has to be even, which happens when the length is a multiple of 4, or one less. "+M.same.filter(x=>x.count===0).map(x=>x.bits+" bits").join(" and ")+
    " are too short for any odd number to read that low. After that: "+hits.map(x=>x.bits+" bits, halfway "+x.half+", "+(x.count===1?"one number ("+x.numbers[0]+")":x.count+" numbers ("+x.numbers.slice(0,2).map(fmt).join(", ")+(x.count>2?" ...":"")+")")).join("; ")+".";
  const P=M.pooled,lo=M.by_length.reduce((a,x)=>x.same<a.same?x:a),hi=M.by_length.reduce((a,x)=>x.same>a.same?x:a);
  $("m-ends").textContent="Does a number end where its mirror ends? Over the "+fmt(P.pairs)+" odd numbers up to "+M.bits+" bits, "+(P.same*100).toFixed(1)+"% do, where chance gives "+(P.chance*100).toFixed(1)+
    "%. But length by length it swings from "+(lo.same*100).toFixed(0)+"% at "+lo.bits+" bits to "+(hi.same*100).toFixed(0)+"% at "+hi.bits+" bits, so there's no steady pull. One near miss: up to "+M.bits+
    " bits no number that ends at 63 has a mirror that ends at 63, where chance would give about "+fmt(Math.round(P.both63_chance))+". That isn't a law. Few readings lead to 63, and from "+M.first63+" bits on two of them can add up to the total.";
})();

/* ---------- why it's the 3s ---------- */
(function(){
  const reads={"all 1s":"step x L(L + 1) / 2","all 1s then a 0":"step x (L - 1)L / 2","a 1 at each end":"step x (2L - 1)"};
  const st=$("shapetbl");
  st.innerHTML="<thead><tr><th>Shape</th><th>It reads as</th><th>Steps where it reads as itself</th></tr></thead>";
  const sb=h("tbody",null,null,st);
  Object.keys(Z.shapes).forEach(k=>{const tr=h("tr",null,null,sb);h("th",null,k,tr);h("td","mono",reads[k],tr);h("td","mono",Z.shapes[k].map(x=>x.m+"s: "+fmt(x.n)).join(",  "),tr);});
  const any=new Set();Object.keys(Z.shapes).forEach(k=>Z.shapes[k].forEach(x=>{if(x.m>1)any.add(x.m);}));
  $("s-three").textContent="Of the steps from 2 to "+Z.steps+", only "+Array.from(any).sort((a,b)=>a-b).join(", ")+" have even one of the shapes reading as itself. The 3s have all three. Most steps have none.";
  $("s-range").textContent="That each shape works at one length only is proved for the 3s. That no other step gets all three is a count: every step from 1 to "+Z.steps+" and every length up to "+Z.lengths+" bits, by exact arithmetic. I haven't shown it for steps beyond "+Z.steps+".";
})();

/* ---------- base ten ---------- */
(function(){
  const words={"level after 1":"level in every place after the last digit","level after 2":"level after two places","level after 3":"level after three places","no echo anywhere":"level in every place","echoes":"echoes for ever"};
  const tb=$("echotbl");
  tb.innerHTML="<thead><tr><th>Number</th><th>Its bits on repeat</th><th>What its family does in base ten</th><th>How many numbers do that, of "+fmt(E.top)+"</th></tr></thead>";
  const body=h("tbody",null,null,tb);
  E.three.forEach(t=>{const tr=h("tr",null,null,body);h("th",null,String(t.n),tr);h("td","mono",t.block,tr);h("td",null,words[t.kind],tr);
    h("td","mono",fmt(E.counts[t.kind])+" ("+(E.counts[t.kind]/E.top*100).toFixed(1)+"%)",tr);});
  const echo=E.counts.echoes,A=E.all_steps;
  $("e-three").textContent="All three settle to level. That isn't the usual thing: "+fmt(echo)+" of the first "+fmt(E.top)+" numbers echo for ever, which is "+(echo/E.top*100).toFixed(0)+
    "%. Small numbers are calmer than most, but even among 1 to 63 only "+E.small_non+" settle. 30 is the rarest kind here: one of just "+fmt(E.counts["level after 3"])+" numbers that are level after three places.";
  $("e-gen").textContent="If reading as itself made a number calm in base ten, it should hold for other steps too. Across every step from 1 to "+E.steps+" there are "+fmt(A.self_readers)+
    " numbers below "+fmt(E.top+1)+" that read as themselves. "+A.non_echo+" of them settle to level, where ordinary numbers of the same lengths would give about "+A.expected.toFixed(0)+
    ", give or take "+A.spread.toFixed(0)+". That's within luck. So the 3s are three for three, and there's no general law behind it.";
})();
})();
