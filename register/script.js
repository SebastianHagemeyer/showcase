(function(){
"use strict";
const R=window.REG,$=s=>document.querySelector(s),NS="http://www.w3.org/2000/svg";
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function S(tag,attrs,parent,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e;}
const group=t=>String(t).replace(/\B(?=(\d{3})+(?!\d))/g,",");
const list=a=>a.length>1?a.slice(0,-1).join(", ")+" and "+a[a.length-1]:String(a[0]);
const A=R.fams["67s"],B=R.fams["97s"];

/* ---------- the rule ---------- */
$("#fitNote").textContent="From power 3 on, all "+A.fit+" of the "+A.of+" known primes sit in one of the five live slots. The first two, powers 1 and 2, give 5 and 7 themselves: the numbers that start two of the lanes.";

/* ---------- the first eight laps ---------- */
let fam="67s";
function drawReg(){
  const F=R.fams[fam],t=$("#reg"),cls=fam==="67s"?"f67":"f97";t.textContent="";
  $("#regKey").className="klegend "+cls;
  const hr=h("tr",null,null,h("thead",null,null,t));h("th","rl","slot",hr);
  for(let s=0;s<12;s++){const th=h("th",F.kill[s].length?"deadcol":null,null,hr);h("b",null,String(s),th);th.appendChild(document.createTextNode(F.kill[s].length?"÷ "+F.kill[s].join(", "):"live"));}
  const tb=h("tbody",null,null,t);
  for(let lap=0;lap<8;lap++){
    const tr=h("tr",null,null,tb);h("th","rl","lap "+lap,tr);
    for(let s=0;s<12;s++){
      const c=F.cells[lap*12+s],dead=F.kill[s].length>0,td=h("td",null,null,tr);
      const b=h("button","cell "+cls+" "+(c.prime?"prime":dead?"dead":"open"),String(c.n),td);b.type="button";
      const say=()=>{document.querySelectorAll(".cell.cur").forEach(x=>x.classList.remove("cur"));b.classList.add("cur");
        $("#regOut").textContent="Power "+c.n+" gives "+group(c.v)+(c.prime?", which is prime.":" = "+c.f.replace(/\d{4,}/g,group)+"."+(dead?" A dead slot: every number in this column divides by "+list(F.kill[s])+".":" A live slot, but not prime."));};
      b.setAttribute("aria-label","Power "+c.n+(c.prime?", prime":dead?", dead slot":", live slot, not prime"));
      b.addEventListener("pointerenter",say);b.addEventListener("focus",say);b.addEventListener("click",say);
    }
  }
}
[["#fam67","67s"],["#fam97","97s"]].forEach(p=>$(p[0]).addEventListener("click",()=>{fam=p[1];
  $("#fam67").setAttribute("aria-pressed",String(fam==="67s"));$("#fam97").setAttribute("aria-pressed",String(fam==="97s"));
  $("#regOut").textContent="Touch a cell for the number and what divides it.";drawReg();}));
drawReg();

/* ---------- all 58 by slot ---------- */
function drawSlots(){
  const box=$("#slots"),svg=box.querySelector("svg"),W=Math.max(300,box.clientWidth),rowH=38,m={l:58,r:18,t:10,b:34},H=m.t+rowH*A.live.length+m.b,pw=W-m.l-m.r;
  svg.setAttribute("viewBox","0 0 "+W+" "+H);svg.replaceChildren();
  const x=k=>m.l+Math.log10(k)/6.5*pw,ax=S("g",{class:"ax"},svg),wide=W>=560;
  [[1,"1"],[10,"10"],[100,"100"],[1e3,"1,000"],[1e4,"10,000"],[1e5,"100,000"],[1e6,"1 million"]].forEach((t,i)=>{
    S("line",{class:"gridl",x1:x(t[0]),x2:x(t[0]),y1:m.t,y2:H-m.b},ax);
    if(wide||i%2===0)S("text",{x:x(t[0]),y:H-m.b+16,"text-anchor":"middle"},ax,t[1]);});
  S("text",{x:W-m.r,y:H-2,"text-anchor":"end"},ax,"power");
  A.live.forEach((s,i)=>{
    const y=m.t+rowH*i+rowH/2;
    S("text",{class:"slot",x:0,y:y+4},ax,"slot "+s);S("line",{class:"lane",x1:m.l,x2:W-m.r,y1:y,y2:y},svg);
    A.by_slot[String(s)].forEach(k=>{
      const c=S("circle",{class:"pt",cx:x(k),cy:y,r:wide?5:4,tabindex:"0"},svg);
      const say=()=>{svg.querySelectorAll(".pt.cur").forEach(q=>q.classList.remove("cur"));c.classList.add("cur");
        $("#slotOut").textContent="Power "+group(k)+" = 12 × "+group((k-s)/12)+" + "+s+". Slot "+s+", lap "+group((k-s)/12)+".";};
      c.addEventListener("pointerenter",say);c.addEventListener("focus",say);c.addEventListener("click",say);
    });
  });
}
drawSlots();
if(window.ResizeObserver){let w=0;new ResizeObserver(()=>{const n=$("#slots").clientWidth;if(n!==w){w=n;drawSlots();}}).observe($("#slots"));}
(function(){
  const t=$("#bySlot"),hr=h("tr",null,null,h("thead",null,null,t));["Slot","How many","The powers"].forEach(x=>h("th",null,x,hr));
  const tb=h("tbody",null,null,t);
  A.live.forEach(s=>{const ks=A.by_slot[String(s)],tr=h("tr",null,null,tb);h("th",null,String(s),tr);h("td",null,String(ks.length),tr);h("td","mono",ks.map(group).join(", "),tr);});
})();

/* ---------- the mirror ---------- */
(function(){
  const box=$("#ring");
  [["67s",A,"f67"],["97s",B,"f97"]].forEach(f=>{
    const row=h("div","ringrow "+f[2],null,box);h("span",null,f[0],row);
    for(let s=0;s<12;s++)h("span","chip"+(f[1].live.includes(s)?" on":"")+(A.live.includes(s)&&B.live.includes(s)?" both":""),String(s),row);
  });
  h("p","muted small","Slot s is live for the 67s exactly when slot 12 − s is live for the 97s. The outlined slots, 0 and 6, are the only ones live in both.",box);
  $("#mirrorNote").textContent=R.mirror.primes+" primes under "+group(R.lane_limit)+" divide some number in these families. For "+R.mirror.mirrored+" of the "+R.mirror.primes+", the slot it rules out in the 97s is the slot it rules out in the 67s, counted backwards. All "+B.fit+" of the "+B.of+" known 97s primes from power 3 on sit in slots "+list(B.live)+".";
  const six=R.both.filter(k=>k%6===0),rest=R.both.filter(k=>k%6!==0);
  $("#bothNote").textContent="A power that gives a prime in both families has to sit in a slot both registers keep, so it has to be a multiple of 6. The known ones are "+list(six)+", plus the starters "+list(rest)+".";
})();

/* ---------- how far it condenses ---------- */
(function(){
  const c=R.condense,t=$("#cond"),hr=h("tr",null,null,h("thead",null,null,t));["Rule","Powers it keeps, up to 2,205,444","Share kept"].forEach(x=>h("th",null,x,hr));
  const tb=h("tbody",null,null,t),row=(a,b,d)=>{const tr=h("tr",null,null,tb);h("th",null,a,tr);h("td","mono",b,tr);h("td","mono",d,tr);};
  row("No rule",group(c.powers),"100%");
  row("The register (lanes of 5, 7 and 13)",group(c.register),(100*c.register/c.powers).toFixed(1)+"%");
  row("Every lane from a prime under "+group(R.lane_limit),group(c.all_lanes),(100*c.all_lanes/c.powers).toFixed(1)+"%");
  row("The known primes",String(c.known+2),"");
})();

/* ---------- ideas that didn't hold ---------- */
(function(){
  const t=$("#tests"),hr=h("tr",null,null,h("thead",null,null,t));["The idea","Lanes alone predict","The known primes show","Verdict"].forEach(x=>h("th",null,x,hr));
  const tb=h("tbody",null,null,t),row=(a,b,c,d)=>{const tr=h("tr",null,null,tb);h("th",null,a,tr);h("td","mono",b,tr);h("td","mono",c,tr);h("td",null,d,tr);};
  const D=R.digit_tests,P=R.path_test;
  row("Base 7: the power's last base 7 digit matters","digits 0 to 6: "+D[0].expected.join(", "),D[0].observed.join(", "),"Fits chance. All seven digits turn up about as often as the lanes say.");
  row("Base 8: counting 1 to 7, then 10","digits 0 to 7: "+D[1].expected.join(", "),D[1].observed.join(", "),"Digits 1 and 5 never appear, but that's the every-4th-power lane of 5 again. Nothing else.");
  row("Peaks and dips: primes prefer the turning points of the two-digit path",P.turn_expected+" of "+P.n+" at a turning point",P.turn_observed+" of "+P.n,"No lean. "+P.rows.map(r=>r.kind+" "+r.observed+" (expected "+r.expected+")").join(", ")+".");
  row("The jump from one prime to the next ends in a set digit","any base 12 digit",R.jump_digits.filter(v=>v>0).length+" of the 12 digits occur","No rule for the jump.");
})();

/* ---------- the next one ---------- */
(function(){
  const n=R.next;
  $("#candNote").textContent="After trial division by every prime under "+group(n.sieve_depth)+", "+n.kept_in_window+" of the next "+n.window+" powers are still standing. The first few are "+n.candidates.slice(0,6).map(group).join(", ")+". Each is a number of about "+group(Math.round(n.digits/1000)*1000)+" digits.";
  $("#oddsNote").textContent="About 1 in "+group(Math.round(n.odds_one_in/1000)*1000)+". An even chance of finding the next prime takes about "+group(Math.round(n.tests_to_even/1000)*1000)+" tests, reaching power "+group(n.even_mark)+". Nine chances in ten takes about "+group(Math.round(n.tests_to_ninety/1000)*1000)+" tests, reaching power "+group(n.ninety_mark)+".";
  $("#timeNote").textContent="With the general-purpose library already on this machine, one squaring at this size takes "+n.gmpy2_ms_per_squaring+" milliseconds and a test needs 2.2 million of them: about "+Math.round(n.gmpy2_hours_per_test)+" hours on one core. PFGW, the program behind the last seven finds, is built for this job and should be far faster. It hasn't been timed here.";
})();
})();
