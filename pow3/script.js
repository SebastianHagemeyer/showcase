(function(){
"use strict";
const D=window.POW3,$=s=>document.querySelector(s),NS="http://www.w3.org/2000/svg";
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function S(tag,attrs,parent,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e;}
const group=t=>String(t).replace(/\B(?=(\d{3})+(?!\d))/g,",");
const BYQ=new Map(D.q.map(x=>[x[0],x]));

/* ---------- how many ---------- */
$("#countLede").textContent="Below "+group(D.top)+" there are "+group(D.twelve)+" primes that are 1 more than a multiple of 12, and "+group(D.count)+" of them are power-of-3 primes, "+Math.round(100*D.count/D.twelve)+"%. The share holds steady band after band.";
$("#kindNote").textContent="For "+group(D.kindA)+" of them, minus 1 is itself a power of 3, and the powers of 3 alone fill half the remainders (13 isn't one of these: 3 comes back to 1 after 3 steps and never reaches 12). For the other "+group(D.kindB)+", including 13, the powers of 3 fill a quarter and their negatives fill another quarter.";
(function(){
  const box=$("#cBand"),svg=box.querySelector("svg");
  function draw(){
    const W=Math.max(300,box.clientWidth),H=240,m={l:46,r:10,t:16,b:38},pw=W-m.l-m.r,ph=H-m.t-m.b,bw=pw/D.bands.length;
    svg.setAttribute("viewBox","0 0 "+W+" "+H);svg.replaceChildren();
    const y=v=>m.t+(1-v/60)*ph,ax=S("g",{class:"ax"},svg);
    [20,40,60].forEach(t=>{S("line",{class:"gridl",x1:m.l,x2:W-m.r,y1:y(t),y2:y(t)},ax);S("text",{x:m.l-8,y:y(t)+4,"text-anchor":"end"},ax,t+"%");});
    S("line",{class:"base",x1:m.l,x2:W-m.r,y1:y(0),y2:y(0)},ax);
    S("text",{x:W-m.r,y:H-4,"text-anchor":"end"},ax,"q, in bands of 10,000");
    D.bands.forEach((b,i)=>{const sh=b[1]?100*b[2]/b[1]:0,x=m.l+i*bw,w=Math.min(bw-3,30);
      const hit=S("rect",{class:"hit",x:x,y:m.t,width:bw,height:ph,tabindex:"0"},svg);
      const bar=S("rect",{class:"bar",x:x+(bw-w)/2,y:y(sh),width:w,height:y(0)-y(sh),rx:Math.min(3,w/2)},svg);
      if(i%(W<600?5:2)===0)S("text",{class:"ax",x:x+bw/2,y:y(0)+16,"text-anchor":"middle"},svg,b[0]===0?"0":(b[0]/1000)+"k");
      const say=()=>{svg.querySelectorAll(".bar.hot").forEach(q=>q.classList.remove("hot"));bar.classList.add("hot");
        $("#bandOut").textContent="From "+group(b[0])+" to "+group(b[0]+9999)+": "+b[2]+" power-of-3 primes out of "+b[1]+" primes that are 1 more than a multiple of 12 ("+Math.round(sh)+"%).";};
      hit.addEventListener("pointerenter",say);hit.addEventListener("focus",say);hit.addEventListener("click",say);});
  }
  draw();if(window.ResizeObserver){let w=0;new ResizeObserver(()=>{const n=box.clientWidth;if(n!==w){w=n;draw();}}).observe(box);}
})();

/* ---------- look at one ---------- */
function isPrime(n){if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true;}
function powersOf3(q,o){const pos=new Set();let x=1;for(let k=0;k<o;k++){pos.add(x);x=x*3%q;}return pos;}
function show(q){
  const rec=BYQ.get(q);
  if(!rec){const why=!isPrime(q)?"isn't prime":q%12!==1?"isn't 1 more than a multiple of 12":"is 1 more than a multiple of 12, but the powers of 3 and their negatives don't fill half the remainders";
    $("#qOut").textContent=group(q)+" "+why+", so it isn't a power-of-3 prime. "+(q<D.top?"":"This page lists them up to "+group(D.top)+".");return;}
  const o=rec[1],negIn=rec[2]===1,pos=powersOf3(q,o),neg=new Set([...pos].map(x=>q-x));
  $("#qsel").value=String(q);$("#qnum").value="";
  document.querySelectorAll("#list tbody tr").forEach(tr=>tr.classList.toggle("cur",Number(tr.dataset.q)===q));
  $("#qOut").textContent="q = "+group(q)+". Keep multiplying by 3 and the remainder comes back to 1 after "+group(o)+" steps. "+(negIn?"Minus 1 is one of the powers of 3, so the powers alone are the squares mod q.":"Minus 1 isn't a power of 3, so the powers fill a quarter of the remainders and their negatives another quarter.");
  const show12=[...Array(Math.min(o,12)).keys()].map(k=>{let x=1;for(let i=0;i<k;i++)x=x*3%q;return x;});
  $("#powNote").textContent="The powers of 3 mod "+group(q)+" run "+show12.map(group).join(", ")+(o>12?" and so on":"")+", "+group(o)+" of them. With their negatives that makes "+group((q-1)/2)+" remainders, exactly half, and exactly the squares mod "+group(q)+".";
  $("#foldNote").textContent=q===13?"To read this off base 3 digits, fold them in blocks of 3. The split remainders come out as the blocks of 0s and 1s.":"To read this off base 3 digits you'd fold them in blocks of "+group(o)+" digits. That's no quicker than dividing, which is why only 13 gives a digit rule.";
  // the dial
  const svg=$("#dial");svg.replaceChildren();const cx=160,cy=160,R=128;
  S("circle",{class:"ring0",cx:cx,cy:cy,r:R},svg);
  const pt=r=>{const a=-Math.PI/2+2*Math.PI*r/q;return [cx+R*Math.cos(a),cy+R*Math.sin(a)];};
  if(q<=1200){const rad=q<=60?6:q<=200?3.4:q<=500?2.2:1.5;
    for(let r=1;r<q;r++){const p=pt(r),c=pos.has(r)?"rdp":neg.has(r)?"rdn":"rd0";S("circle",{class:c,cx:p[0],cy:p[1],r:rad},svg);}
    if(q<=60)for(let r=1;r<q;r++){const a=-Math.PI/2+2*Math.PI*r/q,p=[cx+(R+16)*Math.cos(a),cy+(R+16)*Math.sin(a)];S("text",{class:"dlab",x:p[0],y:p[1]+4,"text-anchor":"middle"},svg,String(r));}
  }else{const step=Math.max(1,Math.floor(o/400));let x=1;for(let k=0;k<o;k+=1){if(k%step===0){[x,q-x].forEach((r,j)=>{const p=pt(r);S("circle",{class:j?"rdn":"rdp",cx:p[0],cy:p[1],r:1.6},svg);});}x=x*3%q;}}
  S("text",{class:"dhub",x:cx,y:cy+5,"text-anchor":"middle"},svg,"mod "+group(q));
  // the strip
  const box=$("#strip");box.textContent="";$("#pOut").textContent="Touch a prime to see why.";
  for(let p=2;p<=400;p++){if(!isPrime(p))continue;const r=p%q,cls=p===q?"ram":(pos.has(r)||neg.has(r))?"split":"",b=h("button","pc "+cls,String(p),box);b.type="button";
    const say=()=>{box.querySelectorAll(".pc.cur").forEach(x=>x.classList.remove("cur"));b.classList.add("cur");
      if(p===q){$("#pOut").textContent=p+" is q itself.";return;}
      let k=0,x=1;while(k<o&&x!==r&&x!==q-r){x=x*3%q;k++;}
      $("#pOut").textContent=p+" leaves "+r+" on dividing by "+q+". "+(pos.has(r)?r+" is 3 to the power "+k+" mod "+q+", so "+p+" splits.":neg.has(r)?r+" is minus 3 to the power "+k+" mod "+q+", so "+p+" splits.":r+" isn't plus or minus any power of 3 mod "+q+", so "+p+" stays prime.");};
    b.addEventListener("pointerenter",say);b.addEventListener("focus",say);b.addEventListener("click",say);}
}
D.q.slice(0,200).forEach(x=>{const o=h("option",null,group(x[0]),$("#qsel"));o.value=String(x[0]);});
$("#qsel").addEventListener("change",e=>show(Number(e.target.value)));
$("#qnum").addEventListener("change",e=>{const v=Number(String(e.target.value).replace(/[^0-9]/g,""));if(v)show(v);});

/* ---------- the first forty ---------- */
(function(){
  const t=$("#list"),hr=h("tr",null,null,h("thead",null,null,t));["q","3 comes back to 1 after","Minus 1 a power of 3?","Base 3 block to fold"].forEach(x=>h("th",null,x,hr));
  const tb=h("tbody",null,null,t);
  D.q.slice(0,40).forEach(x=>{const tr=h("tr",null,null,tb);tr.dataset.q=String(x[0]);h("th",null,group(x[0]),tr);h("td",null,group(x[1])+" steps",tr);h("td",null,x[2]?"yes":"no",tr);h("td",null,group(x[1])+" digits",tr);
    tr.addEventListener("click",()=>{show(x[0]);$("#h-pick").scrollIntoView({behavior:"smooth",block:"start"});});});
  const big=D.q.slice(1,40).map(x=>x[1]),mn=Math.min.apply(null,big);
  $("#blockNote").textContent="After 13 the next is 37, where 3 takes "+BYQ.get(37)[1]+" steps to come back to 1, so the blocks would be "+BYQ.get(37)[1]+" digits long. Among the first forty, the shortest block after 13's is "+mn+" digits. Folding in blocks that long is no help, so you might as well divide.";
})();
show(13);
})();
