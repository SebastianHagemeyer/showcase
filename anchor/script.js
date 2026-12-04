// The Anchor: six on/off places round an anchor. Left places are listed far to near, right places near to far.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const SYS=[{name:"-7 -5 -1 d 1 3 9",left:[-7,-5,-1],right:[1,3,9]},
           {name:"-5 -3 -1 d 1 7 9",left:[-5,-3,-1],right:[1,7,9]},
           {name:"7 8 9 d 1 2 3",left:[7,8,9],right:[1,2,3]}];
let S=SYS[0],bits=[0,1,0,0,1,1],cur=19;
const places=()=>S.left.concat(S.right);
const str6=n=>n.toString(2).padStart(6,"0");
const withD=s=>s.slice(0,3)+"d"+s.slice(3);
const make=n=>{const s=str6(n),p=places();let t=0;for(let i=0;i<6;i++)if(s[i]==="1")t+=p[i];return t;};
const sum=parts=>parts.length?parts.map((v,i)=>i?(v<0?"- "+(-v):"+ "+v):String(v)).join(" "):"nothing";
function dstr(host,s){const sp=h("span",null,null,host);sp.append(s.slice(0,3));h("i",null,"d",sp);sp.append(s.slice(3));return sp;}

/* ---------- which places ---------- */
SYS.forEach((sys,i)=>{const b=h("button",null,sys.name,$("sys"));b.type="button";b.setAttribute("aria-pressed",String(i===0));
  b.onclick=()=>{S=sys;[...$("sys").children].forEach((c,j)=>c.setAttribute("aria-pressed",String(j===i)));drawAll();};});

/* ---------- the switches ---------- */
function drawSwitches(){
  const host=$("sw"),p=places();host.textContent="";
  for(let i=0;i<6;i++){
    if(i===3){const a=h("div","anch",null,host);h("div","dg","d",a);h("span","pv","anchor",a);}
    const b=h("button",null,null,host);b.type="button";b.setAttribute("aria-pressed",String(!!bits[i]));
    b.setAttribute("aria-label","place worth "+p[i]+", "+(bits[i]?"on":"off"));
    h("div","dg",String(bits[i]),b);h("span","pv",String(p[i]),b);
    b.onclick=()=>{bits[i]^=1;drawSwitches();};
  }
  const s=bits.join(""),on=p.filter((_,i)=>bits[i]),t=on.reduce((a,v)=>a+v,0),n=parseInt(s,2);
  const out=$("swout");out.textContent="";
  out.append(s.slice(0,3));h("i","d","d",out);out.append(s.slice(3)+" makes "+sum(on)+(on.length>1?" = "+t:on.length?"":" = 0")+". Read as ordinary binary, "+s+" is "+n+".");
}

/* ---------- every number in 1s and 0s ---------- */
function drawTable(){
  const by=new Map();for(let n=0;n<64;n++){const v=make(n);if(!by.has(v))by.set(v,[]);by.get(v).push(n);}
  const vals=[...by.keys()].sort((a,b)=>a-b),lo=vals[0],hi=vals[vals.length-1],mid=(lo+hi)/2,host=$("all");host.textContent="";
  const missing=[];for(let v=lo;v<=hi;v++)if(!by.has(v))missing.push(v);
  vals.forEach(v=>{const tr=h("tr",v===mid?"mid":null,null,host);h("td","n",String(v),tr);
    const td=h("td",null,null,tr),box=h("div","strs",null,td);by.get(v).forEach(n=>dstr(box,str6(n)));h("td","w",String(by.get(v).length),tr);});
  const one=vals.filter(v=>by.get(v).length===1);
  $("allnote").textContent="The places "+S.name+" make "+(missing.length?"":"every number ")+"from "+lo+" to "+hi+(missing.length?", except "+missing.join(", "):"")+
    ". That's 64 strings landing on "+vals.length+" numbers, so most numbers can be made more than one way. The balance point is "+mid+
    (mid===0?", right on the anchor.":".")+" Only one way: "+one.join(", ")+".";
}

/* ---------- the 64 strings as ordinary binary ---------- */
function drawGrid(){
  const host=$("grid");host.textContent="";
  for(let n=0;n<64;n++){const v=make(n),b=h("button",(v<0?"neg":v>0?"pos":"zero")+(n===cur?" cur":n===63-cur?" mate":""),null,host);b.type="button";
    h("b",null,String(v),b);h("span",null,str6(n),b);b.setAttribute("aria-label",str6(n)+" makes "+v);
    b.onclick=()=>{cur=n;drawGrid();};}
  const s=str6(cur),p=places(),on=p.filter((_,i)=>s[i]==="1"),f=63-cur,out=$("gridout");out.textContent="";
  out.append(s+" is "+cur+" in ordinary binary. With the anchor back in it's ");out.append(s.slice(0,3));h("i","d","d",out);
  out.append(s.slice(3)+", which makes "+sum(on)+(on.length>1?" = "+make(cur):"")+". Its flip, "+str6(f)+" ("+f+"), makes "+make(f)+".");
}

/* ---------- zeros kept: the translator ---------- */
function worth(side,j){const base=side==="r"?S.right[j%3]:S.left[2-j%3];return BigInt(base)*10n**BigInt(Math.floor(j/3));}
function layout(x){                       // x > 0n: bits, smallest place first, filled out to a multiple of six, with each bit's worth
  let L=x.toString(2).length,w=6*Math.ceil(L/6),hlf=w/2,b=[],pv=[];
  for(let k=0;k<w;k++){b.push(Number((x>>BigInt(k))&1n));pv.push(k<hlf?worth("r",hlf-1-k):worth("l",k-hlf));}
  return {b,pv,hlf,w};
}
function read(x){if(x===0n)return 0n;if(x<0n)return -read(-x);const {b,pv}=layout(x);let t=0n;b.forEach((bit,k)=>{if(bit)t+=pv[k];});return t;}
const big=v=>(v<0n?"-":"")+fmt(Number(v<0n?-v:v));
function run(){
  const raw=String($("num").value).replace(/[^\d]/g,""),ok=raw.length>0&&raw.length<=12&&BigInt(raw)>0n;
  if(!ok){["t1","chain"].forEach(id=>$(id).textContent="");$("out").textContent="Type a whole number from 1 up to a trillion.";return;}
  const n=BigInt(raw),{b,pv,hlf,w}=layout(n),v=read(n),host=$("t1");host.textContent="";
  for(let k=w-1;k>=0;k--){                // written the usual way round: far left place first
    if(k===hlf-1){const a=h("div","tile anch",null,host);h("span","sg","",a);h("div","dg","d",a);h("span","pv","",a);}
    const t=h("div","tile"+(b[k]?" lit":" off"),null,host);h("span","sg","",t);h("div","dg",String(b[k]),t);h("span","pv",big(pv[k]),t);
  }
  const on=[];for(let k=w-1;k>=0;k--)if(b[k])on.push(Number(pv[k]));
  const chain=[n];let x=n,loopAt=-1;
  for(let i=0;i<300;i++){x=read(x);loopAt=chain.findIndex(y=>y===x);if(loopAt>=0)break;chain.push(x);}
  const loop=loopAt>=0?chain.slice(loopAt):[],self=loop.length===1;
  $("out").textContent=fmt(Number(n))+" fills "+w+" places. It makes "+sum(on)+(on.length>1?" = "+big(v):"")+". "+
    (v===n?"It reads as itself.":self?"Keep going and it ends on "+big(loop[0])+", which reads as itself.":"Keep going and it falls into a loop of "+loop.length+": "+loop.map(big).join(", ")+".");
  const ch=$("chain");ch.textContent="";
  chain.forEach((y,i)=>{if(i)h("i",null,"→",ch);h("b",!self&&i>=loopAt?"loop":null,big(y),ch);});
  h("i",null,"→",ch);h("b",self?null:"loop",big(x),ch);h("i",null,self?(x===n?"reads as itself":"and stays"):"round the loop",ch);
}
[13,1,11,33,63,67,97,109,187].forEach(q=>{const b=h("button",null,String(q),$("quick"));b.type="button";b.onclick=()=>{$("num").value=q;run();};});
$("num").addEventListener("input",run);

function drawAll(){drawSwitches();drawTable();drawGrid();run();}
drawAll();
})();
