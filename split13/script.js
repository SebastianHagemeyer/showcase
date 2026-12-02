(function(){
"use strict";
const $=s=>document.querySelector(s);
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const group=t=>String(t).replace(/\B(?=(\d{3})+(?!\d))/g,",");
const tern=n=>{let s="";n=BigInt(n);if(n===0n)return "0";while(n>0n){s=String(n%3n)+s;n/=3n;}return s;};
const block=r=>tern(r).padStart(3,"0");
const zfBlock=r=>Array.from(block(r)).map(c=>String(Number(c)+1)).join("");   // 111 + r in digits 1, 2, 3
const SPLIT=[1,3,4,9,10,12],yes=b=>/^[01]{3}$/.test(b)&&b!=="000";
function blocks(s){const out=[];for(let i=s.length;i>0;i-=3)out.unshift(s.slice(Math.max(0,i-3),i).padStart(3,"0"));return out;}

/* ---------- fold a number ---------- */
function fold(v){
  let n;try{n=BigInt(String(v).replace(/[^0-9]/g,"")||"0");}catch(e){n=0n;}
  if(n>10n**30n)n=10n**30n;
  $("#num").value=n.toString();
  const box=$("#fold");box.textContent="";
  const step=(k,parts,sum)=>{const d=h("div","fstep",null,box);h("span","k",k,d);
    parts.forEach((b,i)=>{if(i)h("span","plus","+",d);h("span","blk",b,d);});if(sum!=null){h("span","plus","=",d);h("span",null,sum,d);}};
  step("number",[group(n.toString())]);
  let cur=n,round=1;
  while(cur>=27n){const s=tern(cur),bs=blocks(s);let tot=0n;bs.forEach(b=>{tot+=BigInt(parseInt(b,3));});
    step("round "+round,bs,group(tot.toString()));cur=tot;round++;}
  const r=Number(cur%13n),b=block(r);
  const d=h("div","fstep",null,box);h("span","k","block left",d);h("span","blk "+(yes(b)?"yes":"no"),b,d);
  h("span",null,cur>=13n?"(that's "+cur+", which leaves "+r+" on dividing by 13)":"(remainder "+r+" on dividing by 13)",d);
  const isP=(()=>{if(n<2n)return false;if(n>10n**12n)return null;const m=Number(n);for(let q=2;q*q<=m;q++)if(m%q===0)return false;return true;})();
  h("p",null,r===0?"A multiple of 13.":yes(b)?(isP===false?"The block is all 0s and 1s. This number isn't prime, but every prime with this block splits.":"All 0s and 1s, so "+(isP?"this prime splits":"a prime like this splits")+" in the √13 world."):"There's a 2 in the block, so "+(isP?"this prime stays prime":"a prime like this stays prime")+" in the √13 world.",box);
}
[101,17,23,7,11,1093,2000003,13].forEach(v=>{const b=h("button",null,group(v),$("#chips"));b.type="button";b.addEventListener("click",()=>fold(v));});
$("#num").addEventListener("change",e=>fold(e.target.value));

/* ---------- the table ---------- */
(function(){
  const t=$("#table"),hr=h("tr",null,null,h("thead",null,null,t));["Remainder mod 13","Block in base 3","Zero-free block","A prime with this remainder"].forEach(x=>h("th",null,x,hr));
  const tb=h("tbody",null,null,t);
  for(let r=0;r<13;r++){const b=block(r),z=zfBlock(r),s=SPLIT.includes(r),tr=h("tr",null,null,tb);
    h("th",null,String(r),tr);h("span",s?"yes":null,b,h("td","blkcell",null,tr));h("span",s?"yes":null,z,h("td","blkcell",null,tr));
    h("td",null,r===0?"is 13 itself":s?"splits":"stays prime",tr);}
})();

/* ---------- the strip ---------- */
(function(){
  const box=$("#strip"),P=[];for(let p=2;p<=300;p++){let ok=true;for(const q of P){if(q*q>p)break;if(p%q===0){ok=false;break;}}if(ok)P.push(p);}
  P.forEach(p=>{const r=p%13,b=block(r),cls=p===13?"ram":yes(b)?"split":"",x=h("button","pc "+cls,String(p),box);x.type="button";
    const say=()=>{box.querySelectorAll(".pc.cur").forEach(q=>q.classList.remove("cur"));x.classList.add("cur");
      $("#primeOut").textContent=p+" is "+tern(p)+" in base 3. Folded: "+b+". "+(p===13?"13 itself: it splits into one piece twice.":yes(b)?"All 0s and 1s, so it splits.":"There's a 2, so it stays prime.");};
    x.addEventListener("pointerenter",say);x.addEventListener("focus",say);x.addEventListener("click",say);});
})();
fold(101);
})();
