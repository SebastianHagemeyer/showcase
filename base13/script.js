(function(){
"use strict";
const B=window.B13,$=s=>document.querySelector(s),NS="http://www.w3.org/2000/svg",D="0123456789ABC";
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function S(tag,attrs,parent,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e;}
const group=t=>String(t).replace(/\B(?=(\d{3})+(?!\d))/g,",");
const list=a=>a.length>1?a.slice(0,-1).join(", ")+" and "+a[a.length-1]:String(a[0]);
function b13(v){let s="";while(v>0){s=D[v%13]+s;v=Math.floor(v/13);}return s||"0";}
let fam="67s";
const cls=()=>fam==="67s"?"f67":"f97";

/* ---------- the dial ---------- */
function drawDial(){
  const F=B.fams[fam],svg=$("#dial");svg.replaceChildren();svg.setAttribute("class","dial "+cls());$("#dialKey").className="klegend "+cls();
  const cx=180,cy=180,R=168,r=92,pt=(rad,deg)=>[cx+rad*Math.cos(deg*Math.PI/180),cy+rad*Math.sin(deg*Math.PI/180)];
  for(let s=0;s<12;s++){
    const a0=s*30-105,a1=a0+30,live=F.live.includes(s),p=[pt(R,a0),pt(R,a1),pt(r,a1),pt(r,a0)];
    const sec=S("path",{class:"sec"+(live?" live":""),tabindex:"0",role:"button","aria-label":"Slot "+s+", last digit "+F.digit[s]+(live?", live":", dead"),
      d:"M"+p[0]+" A"+R+" "+R+" 0 0 1 "+p[1]+" L"+p[2]+" A"+r+" "+r+" 0 0 0 "+p[3]+" Z"},svg);
    const m=pt(132,a0+15),n=pt(76,a0+15);
    S("text",{class:"dig"+(live?" live":""),x:m[0],y:m[1]+9,"text-anchor":"middle"},svg,F.digit[s]);
    S("text",{class:"slotn",x:n[0],y:n[1]+4,"text-anchor":"middle"},svg,String(s));
    const say=()=>{svg.querySelectorAll(".sec.cur").forEach(q=>q.classList.remove("cur"));sec.classList.add("cur");
      const ex=F.rows.filter(x=>x.n%12===s&&x.n>0).slice(0,3).map(x=>group(x.v)+" is "+x.b);
      $("#dialOut").textContent="Slot "+s+": every "+fam+" number here ends in "+F.digit[s]+" in base 13. "+ex.join(", ")+". "+(live?"A live slot.":"A dead slot: every number in it divides by "+list(F.kill[s])+".");};
    sec.addEventListener("pointerenter",say);sec.addEventListener("focus",say);sec.addEventListener("click",say);
  }
  S("text",{class:"hub",x:cx,y:cy-2,"text-anchor":"middle"},svg,"the "+fam);
  S("text",{class:"hub2",x:cx,y:cy+16,"text-anchor":"middle"},svg,"slot numbers inside");
  const liveD=F.live.map(s=>F.digit[s]);
  $("#dialNote").textContent="For the "+fam+" the five live digits are "+list(liveD)+". A number of this family that ends in any other base 13 digit can't be prime, however long it is. "+(fam==="97s"?"The 97s' register is the 67s' read backwards, so their digits sit in different slots.":"The slot that ends in 0 is the lane of 13 itself.");
}

/* ---------- three laps ---------- */
function drawLaps(){
  const F=B.fams[fam],t=$("#laps");t.textContent="";t.className="laps "+cls();
  const hr=h("tr",null,null,h("thead",null,null,t));["Slot","Last digit","Lap 0","Lap 1","Lap 2"].forEach(x=>h("th",null,x,hr));
  const tb=h("tbody",null,null,t);
  for(let s=0;s<12;s++){
    const live=F.live.includes(s),tr=h("tr",null,null,tb);h("th",null,String(s),tr);
    h("span","ld"+(live?" live":""),F.digit[s],h("th",null,null,tr));
    for(let lap=0;lap<3;lap++){
      const x=F.rows[lap*12+s],td=h("td",(live?"":"dead")+(x.prime?" pr":""),null,tr);
      td.appendChild(document.createTextNode(x.b.slice(0,-1)));h("span","ld"+(live?" live":""),x.b.slice(-1),td);
      h("small",null,"power "+x.n+" · "+group(x.v),td);
      td.title=x.prime?group(x.v)+" is prime":group(x.v)+" = "+x.f;
    }
  }
}
function drawKnown(){
  const t=$("#known");t.textContent="";
  const hr=h("tr",null,null,h("thead",null,null,t));["Family","Last base 13 digits of its known primes","How many of each","Total"].forEach(x=>h("th",null,x,hr));
  const tb=h("tbody",null,null,t);
  ["67s","97s"].forEach(f=>{
    const F=B.fams[f],tr=h("tr",null,null,tb),ds=Object.keys(F.ends);h("th",null,"The "+f,tr);
    const td=h("td",null,null,tr),row=h("span","chiprow "+(f==="67s"?"f67":"f97"),null,td);ds.forEach(d=>h("span","dchip live",d,row));
    h("td","mono",ds.map(d=>d+": "+F.ends[d]).join(",  "),tr);h("td","mono",String(F.known),tr);
  });
}
[["#fam67","67s"],["#fam97","97s"]].forEach(p=>$(p[0]).addEventListener("click",()=>{fam=p[1];
  $("#fam67").setAttribute("aria-pressed",String(fam==="67s"));$("#fam97").setAttribute("aria-pressed",String(fam==="97s"));
  $("#dialOut").textContent="Touch a slot for the numbers in it.";drawDial();drawLaps();}));
drawDial();drawLaps();drawKnown();

/* ---------- ordinary numbers by last digit ---------- */
(function(){
  const G=B.gaps,box=$("#cDigit"),svg=box.querySelector("svg");
  $("#gapLede").textContent="Take every number up to "+group(G.top)+" that the 6n ± 1 rule lets through, "+group(G.marked)+" of them. "+group(G.primes)+" are prime and "+group(G.gaps)+" are not. Sort them by their last base 13 digit and ask what share of each pile is not prime.";
  function draw(){
    const W=Math.max(300,box.clientWidth),H=250,m={l:44,r:10,t:20,b:38},pw=W-m.l-m.r,ph=H-m.t-m.b,bw=pw/13;
    svg.setAttribute("viewBox","0 0 "+W+" "+H);svg.replaceChildren();
    const y=v=>m.t+(1-v/100)*ph,ax=S("g",{class:"ax"},svg);
    [25,50,75,100].forEach(t=>{S("line",{class:"gridl",x1:m.l,x2:W-m.r,y1:y(t),y2:y(t)},ax);S("text",{x:m.l-8,y:y(t)+4,"text-anchor":"end"},ax,t+"%");});
    S("line",{class:"lane",x1:m.l,x2:W-m.r,y1:y(0),y2:y(0)},ax);S("text",{x:W-m.r,y:H-4,"text-anchor":"end"},ax,"last base 13 digit");
    const all=100*G.gaps/G.marked;
    G.by_digit.forEach((d,i)=>{
      const sh=100*d.gaps/(d.gaps+d.primes),x=m.l+i*bw,w=Math.min(bw-6,44),hh=y(0)-y(sh);
      S("rect",{class:"hit",x:x,y:m.t,width:bw,height:ph,tabindex:"0"},svg);
      const bar=S("rect",{class:"bar"+(d.primes<=1?" hi":""),x:x+(bw-w)/2,y:y(sh),width:w,height:hh,rx:Math.min(4,w/2)},svg);
      S("text",{class:"ax",x:x+bw/2,y:y(0)+16,"text-anchor":"middle"},svg,d.d);
      if(W>=640||d.primes<=1)S("text",{class:"vlab",x:x+bw/2,y:y(sh)-6,"text-anchor":"middle"},svg,Math.round(sh)+"%");
      const say=()=>{svg.querySelectorAll(".bar.hot").forEach(q=>q.classList.remove("hot"));bar.classList.add("hot");
        $("#digitOut").textContent="Ending in "+d.d+": "+group(d.gaps+d.primes)+" numbers, "+group(d.gaps)+" not prime and "+group(d.primes)+" prime. "+(d.primes<=1?"Every one is a multiple of 13, and the single prime is 13 itself.":(Math.round(sh*10)/10)+"% are not prime, the same as every other digit but 0.");};
      bar.previousSibling.addEventListener("pointerenter",say);bar.previousSibling.addEventListener("focus",say);bar.previousSibling.addEventListener("click",say);
    });
    S("line",{class:"level",x1:m.l,x2:W-m.r,y1:y(all),y2:y(all)},svg);
  }
  draw();if(window.ResizeObserver){let w=0;new ResizeObserver(()=>{const n=box.clientWidth;if(n!==w){w=n;draw();}}).observe(box);}
  const c=B.checks,pc=v=>(Math.round(1000*v/G.gaps)/10)+"%",by=B.bases.reduce((o,b)=>{o[b.base]=b.flagged;return o;},{});
  $("#flagNote").textContent="A last digit of 0 means a multiple of 13. That flags "+group(c.flag_13)+" of the gaps, "+pc(c.flag_13)+". The other twelve digits all look alike. Base 5 does more with its last digit ("+pc(by[5])+") and so does base 7 ("+pc(by[7])+"), because smaller primes divide more numbers.";
  $("#altNote").textContent="Add the base 13 digits with alternating signs: the result divides by 7 exactly when the number does. Do the same with the digits taken two at a time and it tests for 5 and for 17. With the last digit as well, these catch "+pc(c.flag_all)+" of the gaps. They are ordinary division by 5, 7, 13 and 17, done on the digits.";
  $("#whyNote").textContent="Keep doubling and look at the remainder on dividing by 13: it visits all twelve possible values before it repeats. So a 67s number's last base 13 digit has a lap of exactly 12 and never lands on the same digit twice in a lap. That also happens for "+list(B.full_laps.filter(p=>p!==13).slice(0,6))+", each with its own lap.";
})();

/* ---------- try a number ---------- */
function test(n){
  n=Math.max(1,Math.min(999999999,Math.floor(Number(n)||1)));$("#num").value=String(n);
  const s=b13(n),box=$("#digits"),tb=$("#tests");box.textContent="";tb.textContent="";
  h("span","mono",group(n)+" in base 13 is",box);
  s.split("").forEach((c,i)=>h("span","dchip"+(i===s.length-1&&c==="0"?" zero":""),c,box));
  const dg=s.split("").map(c=>D.indexOf(c)),sum=dg.reduce((a,b)=>a+b,0);
  let alt=0;dg.slice().reverse().forEach((d,i)=>{alt+=i%2?-d:d;});
  let ap=0,v=n,sg=1;while(v>0){ap+=sg*(v%169);sg=-sg;v=Math.floor(v/169);}
  const row=(yes,text)=>{const d=h("div","test"+(yes?" yes":""),null,tb);h("i",null,yes?"×":"·",d);h("p",null,text,d);};
  const m6=sum%6,pass=m6===1||m6===5;
  row(!pass,"Digit sum "+sum+" leaves "+m6+" on dividing by 6. "+(pass?"That's 1 or 5, so the number passes the 6n ± 1 rule.":"That isn't 1 or 5, so the number divides by 2 or 3."));
  row(s.slice(-1)==="0","Last digit "+s.slice(-1)+". "+(s.slice(-1)==="0"?"It ends in 0, so it divides by 13.":"Not 0, so it doesn't divide by 13."));
  row(alt%7===0,"Alternating digit sum "+alt+". "+(alt%7===0?"That divides by 7, so the number does.":"That doesn't divide by 7, so the number doesn't."));
  row(ap%5===0||ap%17===0,"Alternating sum of digit pairs "+ap+". "+(ap%5===0?"It divides by 5, so the number does. ":"Not a multiple of 5. ")+(ap%17===0?"It divides by 17, so the number does.":"Not a multiple of 17."));
  let f=[],x=n;for(let d=2;d*d<=x;d+=(d===2?1:2))while(x%d===0){f.push(d);x/=d;}if(x>1)f.push(x);
  row(false,n<2?"1 is neither prime nor not.":f.length===1?group(n)+" is prime.":group(n)+" = "+f.map(group).join(" × ")+".");
}
[4099,67,131,35,91,169,221,65539,2197].forEach(n=>{const b=h("button",null,group(n),$("#chips"));b.type="button";b.addEventListener("click",()=>test(n));});
$("#num").addEventListener("change",e=>test(e.target.value));
test(4099);
})();
