// The 7 14 21: the 369 with 7 in place of 3. Places worth 7, 14, 21, 28 ...
(function(){
"use strict";
const D=window.SEVEN,$=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const lean=x=>x.lean<0.1?"level":x.lean.toFixed(2)+(x.driver?" ("+x.driver+")":"");

/* ---------- read a number ---------- */
function read(){
  let n=Math.floor(Number(String($("num").value).replace(/[^\d]/g,"")));
  const box=$("rungs");box.textContent="";
  if(!n||n<1||n>1e15){$("out").textContent="Type a whole number, 1 or more.";return;}
  const bits=n.toString(2),L=bits.length,on=[];
  for(let k=1;k<=L;k++){
    const lit=bits[L-k]==="1";if(lit)on.push(k);
    const d=h("div","rung"+(lit?" odd":" off"),null,box);h("b",null,String(7*k),d);h("span",null,"place "+k,d);
  }
  const W=on.reduce((a,b)=>a+b,0);
  const front=(bits[L-1]==="1"?1:0)+7*on.filter(k=>k>1).reduce((a,k)=>a+k-1,0);
  $("out").textContent=fmt(n)+" is "+bits+" in binary. Places switched on: "+on.join(", ")+". Place sum "+fmt(W)+
    ". In the 7 14 21 it reads "+fmt(7*W)+", in the 369 it reads "+fmt(3*W)+", and with a 1 in front it reads "+fmt(front)+".";
}
[7,31,127,137,67,97].forEach(v=>{const b=h("button",null,String(v),$("quick"));b.type="button";b.addEventListener("click",()=>{$("num").value=v;read();});});
$("num").addEventListener("input",read);read();

/* ---------- next to the 369 ---------- */
(function(){
  const name={three:"the 369",seven:"the 7 14 21",front:"1 in front"},tb=$("tbl");
  tb.innerHTML="<thead><tr><th>System</th><th>Places</th><th>Odd/even</th><th>By 3</th><th>By 9</th><th>Last digit</th><th>By 49</th></tr></thead>";
  const body=h("tbody",null,null,tb);
  D.rows.forEach(r=>{
    const tr=h("tr",null,null,body);h("th",null,name[r.key],tr);
    h("td","mono",r.places.slice(0,7).join(", "),tr);
    ["2","3","9","10","49"].forEach(m=>h("td","mono",lean(r.by[m]),tr));
  });
})();

/* ---------- any step ---------- */
(function(){
  const tb=$("steps");
  tb.innerHTML="<thead><tr><th>Step</th><th>Places</th><th>2 to the step, less 1</th><th>Lean</th><th>Driven by</th><th>Skipping its multiples gives</th></tr></thead>";
  const body=h("tbody",null,null,tb);
  D.steps.forEach(s=>{
    const tr=h("tr",null,null,body);if(s.m===7)tr.className="cur";
    h("th",null,String(s.m),tr);h("td","mono",[1,2,3,4].map(k=>k*s.m).join(", "),tr);
    h("td","mono",s.mers+(s.factors.length>1||s.factors[0]!==s.mers?" = "+factorText(s.mers):" (prime)"),tr);
    h("td","mono",s.lean<0.1?"level ("+s.lean.toFixed(2)+")":s.lean.toFixed(2),tr);
    h("td","mono",s.lean<0.1?"too faint to say":String(s.driver||"none found"),tr);
    h("td","mono",s.lean<0.1?s.loudest+" would give "+s.loudest_predicts.toFixed(2):(s.predicts!=null?s.predicts.toFixed(2):""),tr);
  });
  function factorText(x){const f=[];let d=2;while(d*d<=x){while(x%d===0){f.push(d);x/=d;}d++;}if(x>1)f.push(x);return f.join(" x ");}
  const s7=D.steps.find(s=>s.m===7);
  $("quiet").textContent="The 7 14 21's own lean, by 49, is "+s7.lean.toFixed(2)+" points. Skipping the multiples of 127 predicts "+s7.loudest_predicts.toFixed(2)+
    ". Chance alone moves a share by about "+D.noise.toFixed(2)+" at this many primes, so the two can't be told apart from nothing.";
})();

/* ---------- inside the multiples ---------- */
(function(){
  const host=$("split");
  D.inside.forEach(x=>{
    const row=h("div","splitrow",null,host),top=Math.max.apply(null,x.mult.concat(x.all));
    h("h4",null,"Multiples of "+x.q+": place sum's remainder by "+x.m+" (furthest from even: "+x.gap.toFixed(1)+" points)",row);
    const bars=h("div","bars",null,row);
    x.mult.forEach((v,i)=>{
      const col=h("div","barcol",null,bars),pair=h("div","pair",null,col);
      const a=h("i","all",null,pair),b=h("i","mul",null,pair);
      a.style.height=(x.all[i]/top*100)+"%";b.style.height=(v/top*100)+"%";
      a.title="every number: "+x.all[i]+"%";b.title="multiples of "+x.q+": "+v+"%";
      h("span",null,i+": "+v.toFixed(1)+"%",col);
    });
  });
  const a=D.inside.find(x=>x.q===7),b=D.inside.find(x=>x.q===127);
  $("pull").textContent="Among multiples of 7, "+a.mult[0].toFixed(0)+"% have a place sum that divides by 3, where a third would be even. Among multiples of 127, "+
    b.mult[0].toFixed(0)+"% have one that divides by 7, where a seventh ("+b.all[0].toFixed(0)+"%) would be even. That's "+a.gap.toFixed(1)+" points against "+b.gap.toFixed(1)+".";
})();

/* ---------- 127 and 137 ---------- */
(function(){
  const tb=$("sp");
  tb.innerHTML="<thead><tr><th>Prime</th><th>In binary</th><th>Echo length</th><th>Steps that fit it</th><th>Biggest split inside its multiples</th></tr></thead>";
  const body=h("tbody",null,null,tb);
  D.special.forEach(s=>{
    const tr=h("tr",null,null,body),top=s.fits.reduce((a,b)=>b.gap>a.gap?b:a);
    h("th",null,String(s.q),tr);h("td","mono",s.bits,tr);h("td","mono",String(s.echo),tr);
    h("td","mono",s.fits.map(f=>f.m).join(", "),tr);
    h("td","mono",top.gap.toFixed(2)+" points (step "+top.m+")",tr);
  });
  const s=D.special.find(x=>x.q===137),top=s.fits.reduce((a,b)=>b.gap>a.gap?b:a);
  $("p137").textContent="137 is 10001001 in binary, and it takes 68 doublings to come back to 1. The numbers measured here are only 24 bits long, so its echo never gets round once. Inside "+
    fmt(s.multiples)+" multiples of 137 the biggest split is "+top.gap.toFixed(2)+" points, which is what chance gives. Here 137 is an ordinary prime.";
})();
})();
