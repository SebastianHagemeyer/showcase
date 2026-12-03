// From Ten to the 369: an ordinary number, written in binary, read with a family's place values.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const M1=[1,3,6,9];for(let d=10;M1.length<64;d+=10)M1.push(d+3,d+5,d+8);
const FAM={
  plain:{name:"3 6 9 12",label:"the plain 369",place:k=>3*(k+1)},
  bump:{name:"3 6 9 13",label:"one bump, at 13",place:k=>3*(k+1)+(k===3?1:0)},
  m1:{name:"1 3 6 9 13",label:"a 1 in front",place:k=>M1[k]},
  seven:{name:"7 14 21",label:"the 7 14 21",place:k=>7*(k+1)}
};
const KEYS=Object.keys(FAM);
let KEY="plain",ALIGN="end";
// bits with the smallest place first; the 1-at-the-end string drops the 1's bit and puts it last
const bitsOf=n=>{const b=[];while(n>0){b.push(n%2);n=Math.floor(n/2);}return b;};
const realign=b=>b.slice(1).concat(b[0]);
const readIn=(str,key)=>str.reduce((a,b,k)=>a+(b?FAM[key].place(k):0),0);
const usual=(n,key)=>readIn(bitsOf(n),key);
const atEnd=(n,key)=>readIn(realign(bitsOf(n)),key);
const getNum=(id,max)=>{const v=Math.floor(Number(String($(id).value).replace(/[^\d]/g,"")));return v>=1&&v<=max?v:0;};

function tiles(host,str,vals,movedAt){
  host.textContent="";
  str.forEach((b,k)=>{const t=h("div","tile"+(b?" lit":" off")+(k===movedAt?" moved":""),null,host);h("span","sg","",t);h("div","dg",String(b),t);h("span","pv",fmt(vals[k]),t);});
}
// "a + b + c = total" with the total picked out
function sumLine(host,parts,total,lead){
  host.textContent="";if(lead)host.append(lead);
  host.append(parts.length?parts.map(fmt).join(" + ")+" = ":"");h("b",null,fmt(total),host);
}

/* ---------- one number, step by step ---------- */
function run(){
  document.querySelectorAll("#fams button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===KEY));
  const n=getNum("num",1e12);
  if(!n){["t2","t3","t4","s1","s2","s3","s4"].forEach(id=>$(id).textContent="");$("out").textContent="Type a whole number from 1 up to a trillion.";return;}
  const f=FAM[KEY],b=bitsOf(n),L=b.length,s=realign(b);
  // 1. base ten
  const ds=String(n).split("").map(Number),terms=ds.map((d,i)=>d+" × "+fmt(Math.pow(10,ds.length-1-i)));
  $("s1").textContent=fmt(n)+" = "+terms.join(" + ");
  // 2. binary
  const pow=b.map((_,k)=>Math.pow(2,k));
  tiles($("t2"),b,pow,-1);
  sumLine($("s2"),pow.filter((_,k)=>b[k]),n,"");
  $("s2").append("   (written the usual way round: "+b.slice().reverse().join("")+")");
  // 3. the family's places, same string
  const pv=b.map((_,k)=>f.place(k)),u=readIn(b,KEY);
  tiles($("t3"),b,pv,-1);
  sumLine($("s3"),pv.filter((_,k)=>b[k]),u,"In "+f.name+": ");
  // 4. the 1 at the end
  const e=readIn(s,KEY);
  tiles($("t4"),s,pv,L-1);
  sumLine($("s4"),pv.filter((_,k)=>s[k]),e,"In "+f.name+", with the 1 at the end: ");
  $("out").textContent=fmt(n)+" in base ten is "+b.slice().reverse().join("")+" in binary. In "+f.name+" ("+f.label+") it reads as "+fmt(u)+
    " the usual way and "+fmt(e)+" with the 1 at the end."+(u===n||e===n?" It reads as itself.":"");
  // every family
  $("allnote").textContent="Binary is the same idea with places worth 1, 2, 4, 8, which is why it gives "+fmt(n)+" back. Each family swaps those values for its own.";
  const tb=$("alltbl");
  tb.innerHTML="<thead><tr><th>Family</th><th>Places</th><th>The usual way</th><th>With the 1 at the end</th></tr></thead>";
  const body=h("tbody",null,null,tb);
  const row=(name,label,place)=>{
    const tr=h("tr",null,null,body),th=h("th",null,null,tr);h("span","mono",name,th);h("br",null,null,th);h("span","muted small",label,th);
    const v=b.map((_,k)=>place(k));h("td","mono",v.slice(0,7).join(", ")+(L>7?" ...":""),tr);
    [b,s].forEach(str=>{const parts=v.filter((_,k)=>str[k]),t=parts.reduce((a,x)=>a+x,0);h("td","mono",(parts.length>1?parts.map(fmt).join(" + ")+" = ":"")+fmt(t),tr);});
  };
  // binary first: the usual way gives the number; with the 1 at the end its own places are 2, 4, 8 ... 1
  (function(){
    const tr=h("tr",null,null,body),th=h("th",null,null,tr);h("span","mono","1 2 4 8",th);h("br",null,null,th);h("span","muted small","ordinary binary",th);
    h("td","mono",pow.slice(0,7).join(", ")+(L>7?" ...":""),tr);
    h("td","mono",fmt(n),tr);h("td","mono",fmt(n)+" (places 2, 4, 8 ... 1)",tr);
  })();
  KEYS.forEach(k=>row(FAM[k].name,FAM[k].label,FAM[k].place));
  rules(n);back();
}

/* ---------- the rules, with live numbers ---------- */
function rules(n){
  const f=FAM[KEY],u=k=>usual(k,KEY);
  $("r-digits").textContent="You can't translate a number one digit at a time. In "+f.name+", 10 reads as "+u(10)+" and 20 reads as "+u(20)+", not twice "+u(10)+
    ". 67 isn't six of whatever 10 reads as plus 7. The digits have to be turned into binary first, and binary mixes them together.";
  const L=bitsOf(n).length;let top=0;for(let k=0;k<L;k++)top+=f.place(k);let top20=0;for(let k=0;k<20;k++)top20+=f.place(k);
  $("r-small").textContent=fmt(n)+" is "+L+(L===1?" bit":" bits")+" long, so in "+f.name+" it can't read higher than "+fmt(top)+", the sum of the first "+L+
    (L===1?" place":" places")+". A number near a million is 20 bits long and reads as "+fmt(top20)+" at most. Every doubling of the number adds only one more place.";
  const ones=bitsOf(n).reduce((a,b)=>a+b,0),step=KEY==="seven"?7:3;
  $("r-double").textContent=KEY==="plain"||KEY==="seven"
    ?"Doubling a number moves every 1 up one place, so the usual reading goes up by "+step+" for each 1. "+fmt(n)+" has "+ones+(ones===1?" one":" ones")+" and reads as "+fmt(u(n))+"; "+fmt(2*n)+" reads as "+fmt(u(2*n))+", which is "+fmt(u(n))+" + "+step+" × "+ones+"."
    :"In the plain 369, doubling a number moves every 1 up one place and adds 3 to the reading for each 1. In "+f.name+" the places aren't evenly spaced, so the amount depends on which places move: "+fmt(n)+" reads as "+fmt(u(n))+" and "+fmt(2*n)+" reads as "+fmt(u(2*n))+".";
  let same=[];for(let k=1;k<=10000&&same.length<6;k++)if(u(k)===u(n))same.push(k);
  $("r-back").textContent="Many numbers share a reading, so you can't go back from a reading to the number. In "+f.name+", "+same.map(fmt).join(", ")+
    (same.length===6?" and more":"")+" all read as "+fmt(u(n))+" the usual way. The tool below lists them.";
}

/* ---------- going backwards ---------- */
function back(){
  document.querySelectorAll("#align button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===ALIGN));
  const r=getNum("rd",1e6),host=$("backlist");host.textContent="";
  if(!r){$("backout").textContent="Type a reading: a whole number.";return;}
  const fn=ALIGN==="end"?atEnd:usual,hits=[];
  for(let k=1;k<=10000;k++)if(fn(k,KEY)===r)hits.push(k);
  $("backout").textContent=hits.length
    ?hits.length+(hits.length===1?" number":" numbers")+" up to 10,000 "+(hits.length===1?"reads":"read")+" as "+fmt(r)+" in "+FAM[KEY].name+(ALIGN==="end"?" with the 1 at the end":" the usual way")+
      (hits.length>60?". The first 60:":":")+(hits.indexOf(r)>=0?" (it includes "+fmt(r)+" itself)":"")
    :"No number up to 10,000 reads as "+fmt(r)+" in "+FAM[KEY].name+(ALIGN==="end"?" with the 1 at the end.":" the usual way.")+(KEY==="plain"&&r%3?" It isn't a multiple of 3, so nothing ever will.":"");
  hits.slice(0,60).forEach(k=>h("span",null,fmt(k),host));
}

/* ---------- the lookup table ---------- */
function look(){
  const from=getNum("from",1e9)||1,tb=$("look"),cols=["plain","bump","m1"];
  tb.innerHTML="<thead><tr><th class='num'>Number</th><th>Binary</th>"+cols.map(k=>"<th class='num'>"+FAM[k].name+"<br>usual</th><th class='num'>"+FAM[k].name+"<br>1 at end</th>").join("")+"</tr></thead>";
  const body=h("tbody",null,null,tb);
  for(let n=from;n<from+100;n++){
    const vals=[];cols.forEach(k=>{vals.push(usual(n,k),atEnd(n,k));});
    const tr=h("tr",vals.indexOf(n)>=0?"self":null,null,body);
    h("th","num",fmt(n),tr);h("td","mono",n.toString(2),tr);vals.forEach(v=>h("td","num",fmt(v),tr));
  }
}

[13,33,42,67,97,100,1000].forEach(v=>{const b=h("button",null,String(v),$("quick"));b.type="button";b.addEventListener("click",()=>{$("num").value=v;run();});});
KEYS.forEach(k=>{const b=h("button",null,FAM[k].name,$("fams"));b.type="button";b.dataset.k=k;b.addEventListener("click",()=>{KEY=k;run();});});
[["end","1 at the end"],["usual","the usual way"]].forEach(a=>{const b=h("button",null,a[1],$("align"));b.type="button";b.dataset.v=a[0];b.addEventListener("click",()=>{ALIGN=a[0];back();});});
$("num").addEventListener("input",run);$("rd").addEventListener("input",back);$("from").addEventListener("input",look);
run();look();
})();
