(function(){
"use strict";
const E=window.ENZ,$=s=>document.querySelector(s),NS="http://www.w3.org/2000/svg",PLACES=5;
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function S(tag,attrs,parent,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e;}
const group=t=>String(t).replace(/\B(?=(\d{3})+(?!\d))/g,",");
const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a/gcd(a,b)*b;
const fstr=(a,b)=>{const g=gcd(a,b)||1;a/=g;b/=g;return b===1?String(a):a+"/"+b;};
const NAMES=["Last digit","2nd last","3rd last","4th last","5th last","6th last"];

/* ---------- the tally, both spellings at once ---------- */
// Follow each row's last five places over one whole loop. Zero-free: a 0 is written A (ten)
// and one is borrowed from the place above, so every digit is 1 to 10.
function tally(block){
  const L=block.length,M=Math.pow(10,PLACES),cyc=lcm(L,4*Math.pow(5,PLACES)),skip=4*L+PLACES,bits=Array.from(block,c=>c==="1"?1:0);
  const o=[],z=[];for(let i=0;i<PLACES;i++){o.push(new Array(10).fill(0));z.push(new Array(10).fill(0));}
  let v=0;
  for(let n=0;n<skip+cyc;n++){
    v=(2*v+bits[n%L])%M;if(n<skip)continue;
    let x=v;for(let i=0;i<PLACES;i++){o[i][x%10]++;x=Math.floor(x/10);}
    x=v;let m=M;for(let i=0;i<PLACES;i++){let d=x%10;if(d===0)d=10;z[i][d-1]++;m/=10;x=(((x-d)/10)%m+m)%m;}
  }
  const gaps=c=>c.map(k=>100*(Math.max.apply(null,k)-Math.min.apply(null,k)));
  return {cyc:cyc,o:o,z:z,go:gaps(o),gz:gaps(z)};
}
function row(box,counts,gapN,cyc,labels,zf){
  box.textContent="";
  counts.forEach((c,i)=>{
    const cell=h("div","cellp"+(gapN[i]===0?" lev":""),null,box);h("h3",null,NAMES[i],cell);
    const W=190,H=130,m={l:8,r:8,t:8,b:20},pw=W-m.l-m.r,ph=H-m.t-m.b,bw=pw/10;
    let top=20;c.forEach(k=>{top=Math.max(top,Math.ceil(100*k/cyc/5)*5);});
    const svg=S("svg",{viewBox:"0 0 "+W+" "+H,role:"img","aria-label":NAMES[i]+(zf?", zero-free":", ordinary")},cell),y=v=>m.t+(1-v/top)*ph;
    S("line",{class:"base",x1:m.l,x2:W-m.r,y1:m.t+ph,y2:m.t+ph},svg);
    c.forEach((k,d)=>{
      const v=100*k/cyc,hh=Math.max(m.t+ph-y(v),0.5);
      const hit=S("rect",{class:"hit",x:m.l+d*bw,y:m.t,width:bw,height:ph,tabindex:"0"},svg);
      const bar=S("rect",{class:"bar"+(zf?" zf":""),x:m.l+d*bw+2,y:m.t+ph-hh,width:bw-4,height:hh,rx:Math.min(2,hh/2)},svg);
      S("text",{class:"ax",x:m.l+d*bw+bw/2,y:H-5,"text-anchor":"middle"},svg,labels[d]);
      const say=()=>{document.querySelectorAll(".bar.hot").forEach(b=>b.classList.remove("hot"));bar.classList.add("hot");
        $("#barOut").textContent=(zf?"Zero-free, ":"Ordinary, ")+NAMES[i].toLowerCase()+": "+labels[d]+" turns up "+fstr(100*k,cyc)+"% of the time ("+(Math.round(v*1000)/1000)+"%). Level is 10%.";};
      hit.addEventListener("pointerenter",say);hit.addEventListener("focus",say);hit.addEventListener("click",say);
    });
    S("line",{class:"level",x1:m.l,x2:W-m.r,y1:y(10),y2:y(10)},svg);
    const p=h("p",null,null,cell);if(gapN[i]===0)h("b",null,"level",p);else{p.appendChild(document.createTextNode("gap "));h("b",null,fstr(gapN[i],cyc),p);}
  });
}
function show(n){
  n=Math.max(1,Math.min(1048575,Math.floor(Number(n)||1)));$("#num").value=String(n);
  document.querySelectorAll("#chips button").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.n)===n)));
  const b=n.toString(2),t=tally(b);
  row($("#rowO"),t.o,t.go,t.cyc,["0","1","2","3","4","5","6","7","8","9"],false);
  row($("#rowZ"),t.z,t.gz,t.cyc,["1","2","3","4","5","6","7","8","9","A"],true);
  const lo=t.go.filter(g=>g>0).length,lz=t.gz.filter(g=>g>0).length,same=t.go.every((g,i)=>g===t.gz[i]);
  $("#famOut").textContent=group(n)+" in binary is "+b+". In ordinary digits "+(lo?lo+" of these 5 places are lopsided":"every place is level")+". Zero-free, "+(lz===1?"1 is":lz?lz+" are":"none are")+"."+(same?" The gaps come out the same in both spellings.":"");
  $("#barOut").textContent="Touch a bar for its share.";
}
[[9,"9"],[12,"12"],[2482,"2,482"],[8,"8"],[11,"11"],[6,"6"],[666,"666"],[1,"1"],[546,"546"]].forEach(p=>{const x=h("button",null,p[1],$("#chips"));x.type="button";x.dataset.n=String(p[0]);x.addEventListener("click",()=>show(p[0]));});
$("#num").addEventListener("change",e=>show(e.target.value));

/* ---------- the census ---------- */
(function(){
  const o=E.ordinary,z=E.zero_free;
  $("#countLede").textContent="Every number up to "+group(E.top)+" gives "+group(E.families)+" different families. Each was tallied over its last six places in both spellings.";
  $("#lastNote").textContent="A 0 is simply written A, so the last digit's tally is the same digits relabelled. Its gap matches in all "+group(E.same_last_digit_gap)+" families.";
  $("#levelNote").textContent="In ordinary digits "+group(o.none)+" families are level in every place. Zero-free, "+(z.none?group(z.none):"none")+" are. The family of 9 is level in its last two places and then, in the third, each even digit turns up 10.2% of the time and each odd one 9.8%.";
  $("#fadeNote").textContent="The family of 8 goes 10, 2, 2/5, 2/25, 2/125 in ordinary digits and 10, 0, 2/5, 2/25, 0 zero-free. The sizes are still fifths of fifths, but a place can come out level and the next be lopsided again. Only "+E.zero_free_exact5+" of the "+group(E.zero_free_echo)+" families that echo zero-free keep a clean fade by 5, against "+group(E.ordinary_exact5)+" of "+group(E.ordinary_echo)+" in ordinary digits.";
  $("#loudNote").textContent="Adding up the gaps past the last digit, zero-free is bigger in "+group(E.bigger)+" families and smaller in "+group(E.smaller)+". What changes is where the lean sits, not how much of it there is. "+E.same_everywhere.length+" families come out identical in both spellings, such as "+E.same_everywhere.slice(0,5).map(group).join(", ")+".";

  const box=$("#cLop"),svg=box.querySelector("svg"),A=E.lopsided_places.ordinary,B=E.lopsided_places.zero_free;
  function draw(){
    const W=Math.max(300,box.clientWidth),H=260,m={l:52,r:12,t:16,b:40},pw=W-m.l-m.r,ph=H-m.t-m.b,gw=pw/A.length,top=3500;
    svg.setAttribute("viewBox","0 0 "+W+" "+H);svg.replaceChildren();
    const y=v=>m.t+(1-v/top)*ph,ax=S("g",{class:"ax"},svg);
    [1000,2000,3000].forEach(t=>{S("line",{class:"gridl",x1:m.l,x2:W-m.r,y1:y(t),y2:y(t)},ax);S("text",{x:m.l-8,y:y(t)+4,"text-anchor":"end"},ax,group(t));});
    S("line",{class:"base",x1:m.l,x2:W-m.r,y1:y(0),y2:y(0)},ax);
    S("text",{x:2,y:12},ax,"families");S("text",{x:W-m.r,y:H-4,"text-anchor":"end"},ax,"places lopsided, of 6");
    A.forEach((a,i)=>{
      const x0=m.l+i*gw,bw=Math.min((gw-10)/2,34),c=x0+gw/2;
      [[a,"",c-bw-1,"ordinary digits"],[B[i]," zf",c+1,"zero-free digits"]].forEach(q=>{
        const hh=Math.max(y(0)-y(q[0]),q[0]?1:0);
        const hit=S("rect",{class:"hit",x:q[2],y:m.t,width:bw,height:ph,tabindex:"0"},svg);
        const bar=S("rect",{class:"bar"+q[1],x:q[2],y:y(0)-hh,width:bw,height:hh,rx:Math.min(3,hh/2)},svg);
        const say=()=>{svg.querySelectorAll(".bar.hot").forEach(r=>r.classList.remove("hot"));bar.classList.add("hot");
          $("#lopOut").textContent="In "+q[3]+", "+group(q[0])+" families are lopsided in "+i+" of the six places.";};
        hit.addEventListener("pointerenter",say);hit.addEventListener("focus",say);hit.addEventListener("click",say);
      });
      S("text",{class:"ax",x:c,y:y(0)+16,"text-anchor":"middle"},svg,String(i));
    });
  }
  draw();if(window.ResizeObserver){let w=0;new ResizeObserver(()=>{const n=box.clientWidth;if(n!==w){w=n;draw();}}).observe(box);}

  const t=$("#byPlace"),hr=h("tr",null,null,h("thead",null,null,t));["Place","Level in ordinary digits","Level zero-free"].forEach(x=>h("th",null,x,hr));
  const tb=h("tbody",null,null,t);E.level_by_place.forEach(r=>{const tr=h("tr",null,null,tb);h("th",null,NAMES[r.place-1],tr);h("td",null,group(r.ordinary),tr);h("td",null,group(r.zero_free),tr);});
})();

/* ---------- the borrow ---------- */
function borrow(n){
  n=Math.max(1,Math.min(999999999,Math.floor(Number(n)||1)));$("#bnum").value=String(n);
  const ord=String(n).split(""),zf=[];let x=n;while(x>0){let d=x%10;if(d===0)d=10;zf.unshift(d);x=(x-d)/10;}
  const box=$("#borrow");box.textContent="";
  const pad=Math.max(ord.length,zf.length),o=Array(pad-ord.length).fill("").concat(ord),z=Array(pad-zf.length).fill(null).concat(zf);
  const r1=h("div","brow",null,box);h("span","k","ordinary",r1);o.forEach(c=>h("span","dg",c,r1));
  const r2=h("div","brow",null,box);h("span","k","zero-free",r2);
  let changed=0;z.forEach((d,i)=>{if(d===null){h("span","dg",null,r2).style.visibility="hidden";return;}const lab=d===10?"A":String(d),ch=lab!==o[i];if(ch)changed++;h("span","dg"+(ch?" ch":""),lab,r2);});
  h("p","small muted",changed?changed+" of the digits differ. Where a 0 sat, zero-free writes A, and the digit above it gives up one to pay for it.":"No 0 anywhere, so both spellings are the same.",box);
}
$("#bnum").addEventListener("change",e=>borrow(e.target.value));
borrow(1000);show(9);
})();
