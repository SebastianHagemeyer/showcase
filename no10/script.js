// The 369 Without a 10: take the 10 out of the places, out of the adding, or out of everything.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const pct=(a,b)=>b?(a/b*63).toFixed(1)+" of 63 ("+(a/b*100).toFixed(1)+"%)":"none";
const ord=n=>{const t=n%100,u=n%10;return fmt(n)+(t>10&&t<14?"th":u===1?"st":u===2?"nd":u===3?"rd":"th");};
const M1=[1,3,6,9];for(let d=10;M1.length<80;d+=10)M1.push(d+3,d+5,d+8);

const PL={
  plain:{name:"3 6 9 12 15",label:"the plain 369",place:k=>3*(k+1)},
  bump:{name:"3 6 9 13 15",label:"one bump, the site's 3 6 9 13",place:k=>3*(k+1)+(k===3?1:0)},
  skip:{name:"3 6 9 13 16",label:"10 skipped for good",place:k=>3*(k+1)+(k>=3?1:0)},
  m1:{name:"1 3 6 9 13",label:"a 1 in front",place:k=>M1[k]},
  seven:{name:"7 14 21",label:"the 7 14 21",place:k=>7*(k+1)}
};
const AD={
  usual:{chip:"ordinary adding",say:"ordinary adding"},
  cross:{chip:"skip 10 as you cross it",say:"skipping 10 as the total crosses it"},
  back:{chip:"step back off 10",say:"stepping back to 9 if the total lands on 10"},
  strict:{chip:"no 10 anywhere",say:"no 10 anywhere"}
};
const LU={
  usual:{chip:"nothing moved",say:"nothing moved"},
  one:{chip:"the 1 at the end",say:"the 1 at the end"},
  first:{chip:"the first place at the end",say:"the first place at the end"}
};
// on a line with no 10, a name past 9 sits one place earlier than it says
const posOf=p=>p<10?p:p-1,nameOf=q=>q<10?q:q+1;

/* ---------- reading ---------- */
// the string as drawn, left to right: each bit with the place it is given
function layout(x,lu,place){
  const b=[];while(x>0){b.push(x%2);x=Math.floor(x/2);}
  const L=b.length;
  if(lu==="usual")return b.map((bit,k)=>({bit,val:place(k),moved:false}));
  if(lu==="one")return b.slice(1).concat(b[0]).map((bit,k)=>({bit,val:place(k),moved:k===L-1}));
  return b.map((bit,k)=>({bit,val:k<L-1?place(k+1):place(0),moved:k===L-1}));
}
// one step of the chain. In "no 10 anywhere" the chain is kept as positions on the line.
function next(x,place,ad,lu){
  let t=0;
  const add=v=>{
    if(ad==="strict"){t+=posOf(v);return;}
    let n=t+v;
    if(ad==="cross"&&t>0&&t<10&&n>=10)n++;else if(ad==="back"&&n===10)n=9;
    t=n;
  };
  if(lu==="usual"){let k=0;while(x>0){if(x%2)add(place(k));x=Math.floor(x/2);k++;}}
  else if(lu==="one"){const f=x%2;x=Math.floor(x/2);let k=0;while(x>0){if(x%2)add(place(k));x=Math.floor(x/2);k++;}if(f)add(place(k));}
  else{let k=0;while(x>1){if(x%2)add(place(k+1));x=Math.floor(x/2);k++;}if(x===1)add(place(0));}
  return t;
}
const shown=(x,ad)=>ad==="strict"?nameOf(x):x;

/* ---------- worlds: where every odd number below 65,536 ends ---------- */
const TOP=65536,HALF=TOP/2,WORLDS={};
function world(pl,ad,lu){
  const id=pl+"|"+ad+"|"+lu;if(WORLDS[id])return WORLDS[id];
  const place=PL[pl].place,home=new Map(),keys=[],index=new Map();
  const end=n=>{
    const path=[];let x=n,key;
    while(!home.has(x)&&path.indexOf(x)<0){path.push(x);x=next(x,place,ad,lu);}
    if(home.has(x))key=home.get(x);
    else{const loop=path.slice(path.indexOf(x)),i=loop.indexOf(Math.min.apply(null,loop));
      key=loop.slice(i).concat(loop.slice(0,i)).map(y=>shown(y,ad)).join(" → ");loop.forEach(y=>home.set(y,key));}
    path.forEach(y=>{if(!home.has(y))home.set(y,key);});
    return key;
  };
  const of=new Uint16Array(HALF),count=[];
  for(let i=0;i<HALF;i++){const key=end(2*i+1);let j=index.get(key);if(j===undefined){j=keys.length;index.set(key,j);keys.push(key);count.push(0);}of[i]=j;count[j]++;}
  const rank=keys.map((_,j)=>j).sort((a,b)=>count[b]-count[a]);
  return WORLDS[id]={keys,count,of,rank,end};
}
const nameEnd=key=>key.indexOf("→")<0?"stops at "+key:"loop "+key;

/* ---------- primes of both kinds ---------- */
const sieve=new Uint8Array(TOP);sieve.fill(1);sieve[0]=sieve[1]=0;
for(let i=2;i*i<TOP;i++)if(sieve[i])for(let j=i*i;j<TOP;j+=i)sieve[j]=0;
const clm=(a,b)=>{let r=0;while(b>0){if(b&1)r^=a;a<<=1;b>>>=1;}return r;};
const cless=new Uint8Array(TOP);cless.fill(1);cless[0]=cless[1]=0;
for(let a=2;a<512;a++){if(!cless[a])continue;const top=TOP>>>(31-Math.clz32(a));for(let b=2;b<top;b++){const p=clm(a,b);if(p<TOP)cless[p]=0;}cless[a]=1;}

/* ---------- state ---------- */
const S={pl:"plain",ad:"cross",lu:"one",key:null};
function chips(host,set,cur,pick){
  host.textContent="";
  Object.keys(set).forEach(k=>{const b=h("button",null,set[k].chip||set[k].name,host);b.type="button";b.dataset.k=k;if(set[k].label)b.title=set[k].label;
    b.setAttribute("aria-pressed",String(k===cur()));b.addEventListener("click",()=>{pick(k);draw();});});
}
const getNum=()=>{const v=Math.floor(Number(String($("num").value).replace(/[^\d]/g,"")));return v>=1&&v<=1e12?v:0;};
function css(){const c=getComputedStyle(document.documentElement),g=k=>c.getPropertyValue(k).trim();return {lit:g("--lg"),off:g("--line"),bg:g("--panel")};}

/* ---------- one number, step by step ---------- */
function steps(){
  const n=getNum(),f=PL[S.pl],ad=S.ad;
  $("world").textContent="Places "+f.name+" ("+f.label+"), "+AD[ad].say+", "+LU[S.lu].say+".";
  const T=$("tiles"),sum=$("sum"),chain=$("chain");
  T.textContent="";sum.textContent="";chain.textContent="";$("sumnote").textContent="";$("chainnote").textContent="";
  if(!n){$("t-say").textContent="Type a whole number from 1 up to a trillion.";return;}
  const lay=layout(n,S.lu,f.place);
  $("t-say").textContent=(ad==="strict"?"With no 10 anywhere, this is the "+ord(n)+" number on the line"+(n>=10?", which would be called "+fmt(nameOf(n)):"")+". ":"")+
    fmt(n)+" in binary, smallest place on the left"+(S.lu==="one"?", with the bit from the 1's place moved to the far end.":S.lu==="first"?", with the first place put under the last bit.":".");
  lay.forEach(t=>{const d=h("div","tile"+(t.bit?" lit":" off")+(t.moved?" moved":""),null,T);h("span","sg","",d);h("div","dg",String(t.bit),d);h("span","pv",fmt(t.val),d);});
  // the running total
  const vals=lay.filter(t=>t.bit).map(t=>t.val);let total;
  if(ad==="strict"){
    const pos=vals.map(posOf);total=pos.reduce((a,b)=>a+b,0);
    sum.append(vals.map(fmt).join(" + ")+(vals.length>1?" = ":" is "));h("b",null,fmt(nameOf(total)),sum);
    $("sumnote").textContent=vals.some(v=>v>=10)||total>=10?"On a line with no 10 these are the "+pos.map(ord).join(", ")+" numbers. "+(pos.length>1?pos.map(fmt).join(" + ")+" = "+fmt(total)+", and the ":"The ")+ord(total)+" number is called "+fmt(nameOf(total))+".":"Nothing here reaches 10, so nothing changes.";
  }else{
    let t=0,did=false,ended=false;
    vals.forEach((v,i)=>{
      const raw=t+v;let now=raw,why="";
      if(ad==="cross"&&t>0&&t<10&&raw>=10){now=raw+1;why=raw===10?"lands on 10, so ":"past 10, so ";}
      else if(ad==="back"&&raw===10){now=9;why="lands on 10, so back to ";}
      const last=i===vals.length-1;
      if(i===0)sum.append(fmt(v));
      else if(why){sum.append(" + "+fmt(v)+" = "+fmt(raw)+" ");const sp=h("span","sk","("+why,sum);if(last)h("b",null,fmt(now),sp);else sp.append(fmt(now));sp.append(")");did=true;ended=last;}
      else sum.append(" + "+fmt(v));
      t=now;
    });
    total=t;
    if(vals.length<2){sum.textContent="";h("b",null,fmt(total),sum);}
    else if(!ended){sum.append(" = ");h("b",null,fmt(total),sum);}
    const plain=vals.reduce((a,b)=>a+b,0);
    $("sumnote").textContent=ad==="usual"?"":did?"Ordinary adding gives "+fmt(plain)+".":ad==="cross"?"The total never goes from below 10 to 10 or more, so nothing is skipped.":"The total never lands exactly on 10, so nothing changes. With places that are all multiples of 3 it never can.";
  }
  // the chain
  const seen=[n];let x=n,guard=0;
  while(guard++<80){x=next(x,f.place,ad,S.lu);if(seen.indexOf(x)>=0){seen.push(x);break;}seen.push(x);}
  chain.append(seen.slice(0,-1).map(y=>fmt(shown(y,ad))).join(" → ")+" → ");h("b",null,fmt(shown(seen[seen.length-1],ad)),chain);
  const key=world(S.pl,ad,S.lu).end(n);
  $("chainnote").textContent=(key.indexOf("→")<0?"It stops at "+key+", which reads as itself.":"It goes round the loop "+key+" for ever.")+(ad==="strict"?" Shown by name: every number past 9 is called one higher.":"");
}

/* ---------- where every number ends ---------- */
function ends(){
  const W=world(S.pl,S.ad,S.lu),f=PL[S.pl];
  if(!S.key||W.keys.indexOf(S.key)<0)S.key=W.keys[W.rank[0]];
  $("endsay").textContent="Every odd number below 65,536, read with places "+f.name+", "+AD[S.ad].say+", "+LU[S.lu].say+". There "+(W.keys.length===1?"is 1 ending.":"are "+W.keys.length+" endings.")+" Pick one to light it on the picture.";
  const pr=new Array(W.keys.length).fill(0),cp=pr.slice();let np=0,nc=0;
  for(let i=0;i<HALF;i++){const n=2*i+1;if(sieve[n]){pr[W.of[i]]++;np++;}if(cless[n]){cp[W.of[i]]++;nc++;}}
  const tb=$("ends");tb.textContent="";
  const hr=h("tr",null,null,h("thead",null,null,tb));["Ending","All odd numbers","Ordinary primes","Carryless primes"].forEach(t=>h("th",null,t,hr));
  const body=h("tbody",null,null,tb);
  W.rank.forEach(j=>{
    const tr=h("tr",null,null,body),th=h("th",null,null,tr),b=h("button","endbtn",nameEnd(W.keys[j]),th);
    b.type="button";b.setAttribute("aria-pressed",String(W.keys[j]===S.key));b.addEventListener("click",()=>{S.key=W.keys[j];ends();});
    h("td","mono",pct(W.count[j],HALF),tr);h("td","mono",pct(pr[j],np),tr);h("td","mono",pct(cp[j],nc),tr);
  });
  if(S.ad==="usual")$("plainsay").textContent="";
  else{const U=world(S.pl,"usual",S.lu);
    $("plainsay").textContent="With ordinary adding, the same places and line-up give: "+U.rank.map(j=>nameEnd(U.keys[j])+", "+pct(U.count[j],HALF)).join("; ")+".";}
  // the picture
  const cv=$("map"),COLS=256,ROWS=HALF/COLS,C=4,col=css(),want=W.keys.indexOf(S.key);
  cv.width=COLS*C;cv.height=ROWS*C;const g=cv.getContext("2d");
  g.fillStyle=col.bg;g.fillRect(0,0,cv.width,cv.height);
  for(let pass=0;pass<2;pass++){g.fillStyle=pass?col.lit:col.off;
    for(let i=0;i<HALF;i++)if((W.of[i]===want)===!!pass)g.fillRect((i%COLS)*C,Math.floor(i/COLS)*C,C-1,C-1);}
  cv.setAttribute("aria-label","Every odd number below 65,536, lit where it reaches "+nameEnd(S.key));
  $("spot").textContent=nameEnd(S.key)+": "+pct(W.count[want],HALF)+" of the odd numbers below 65,536.";
}
function spot(ev){
  const cv=$("map"),r=cv.getBoundingClientRect(),p=ev.touches?ev.touches[0]:ev;
  const c=Math.floor((p.clientX-r.left)/r.width*256),row=Math.floor((p.clientY-r.top)/r.height*(HALF/256));
  if(c<0||c>255||row<0||row>=HALF/256)return;
  const i=row*256+c,n=2*i+1,W=world(S.pl,S.ad,S.lu);
  $("spot").textContent=fmt(n)+" reads as "+fmt(shown(next(n,PL[S.pl].place,S.ad,S.lu),S.ad))+" and "+(W.keys[W.of[i]].indexOf("→")<0?"stops at "+W.keys[W.of[i]]:"joins the loop "+W.keys[W.of[i]])+"."+
    (sieve[n]?" It is a prime.":"")+(cless[n]?" It is a carryless prime.":"");
}

function draw(){
  [["pl",S.pl],["ad",S.ad],["lu",S.lu]].forEach(([id,cur])=>document.querySelectorAll("#"+id+" button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.k===cur))));
  steps();ends();
}
chips($("pl"),PL,()=>S.pl,k=>{S.pl=k;S.key=null;});
chips($("ad"),AD,()=>S.ad,k=>{S.ad=k;S.key=null;});
chips($("lu"),LU,()=>S.lu,k=>{S.lu=k;S.key=null;});
[67,9,46,28,137,255].forEach(v=>{const b=h("button",null,String(v),$("quick"));b.type="button";b.addEventListener("click",()=>{$("num").value=v;steps();});});
$("num").addEventListener("input",steps);
$("map").addEventListener("mousemove",spot);$("map").addEventListener("touchstart",spot,{passive:true});
matchMedia("(prefers-color-scheme: light)").addEventListener("change",ends);
draw();
})();
