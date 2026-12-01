(function(){
"use strict";
const $=s=>document.querySelector(s);
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const group=t=>t.replace(/\B(?=(\d{3})+(?!\d))/g,",");
const show=v=>group(v.toString());
const B=n=>BigInt(n);
const p2=n=>1n<<B(n);

/* ---------- the patterns, built the slow way ---------- */
// Each formula on this page is checked against the pattern it claims to describe. These build
// the patterns bit by bit, without using the formulas.
function alt(n,last){let v=0n;for(let e=0;e<n;e++)if((e%2===0)===(last===1))v|=1n<<B(e);return v;}        // 0101... or 1010..., n bits
function blk(n,last){let v=0n;for(let e=0;e<n;e++)if((Math.floor(e/3)%2===0)===(last===1))v|=1n<<B(e);return v;} // three on, three off
function prefix(n,bit){let v=0n;for(let i=1;i<=n;i++)v=2n*v+B(bit(i));return v;}                               // bits added on the right
function chain(seed,mul,add,steps){let v=B(seed);for(let i=0;i<steps;i++)v=B(mul)*v+B(add);return v;}          // "times mul, plus add", repeated
const FIB=new Set();for(let x=1,y=2;x<=4000;[x,y]=[y,x+y])FIB.add(x);
const PR=new Set();(function(){const c=new Uint8Array(4001);for(let i=2;i<=4000;i++){if(c[i])continue;PR.add(i);for(let j=i*i;j<=4000;j+=i)c[j]=1;}})();
const bits666=i=>Number("1010011010"[(i-1)%10]),bits357=i=>Number("0101100101"[(i-1)%10]);

// name, link, the formula as HTML, what the letter stands for, the first value of that letter,
// the formula itself (f), and the pattern built the slow way (g).
const FAMILIES=[
  {name:"0101",href:"../holy1010/",fx:"(4<sup>k</sup> − 1) ÷ 3",of:"k = 1, 2, 3...",from:1,f:k=>(p2(2*k)-1n)/3n,g:k=>chain(0,4,1,k)},
  {name:"1010",href:"../holy1010/",fx:"2 × (4<sup>k</sup> − 1) ÷ 3",of:"k = 1, 2, 3...",from:1,f:k=>2n*(p2(2*k)-1n)/3n,g:k=>chain(0,4,2,k)},
  {name:"97s",href:"../67/",fx:"3 × 2<sup>n−2</sup> + 1",of:"row n, from 3",from:3,f:n=>3n*p2(n-2)+1n,g:n=>chain(7,2,-1,n-3)},
  {name:"67s",href:"../67/",fx:"2<sup>n−1</sup> + 3",of:"row n, from 3",from:3,f:n=>p2(n-1)+3n,g:n=>chain(7,2,-3,n-3)},
  {name:"1null1s",href:"../101/",fx:"2<sup>n−1</sup> + 1",of:"row n, from 2",from:2,f:n=>p2(n-1)+1n,g:n=>chain(3,2,-1,n-2)},
  {name:"null1nulls",href:"../101/",fx:"2<sup>n−1</sup> − 2",of:"row n, from 2",from:2,f:n=>p2(n-1)-2n,g:n=>chain(0,2,2,n-2)},
  {name:"000111s, thread from 1",href:"../111000/",fx:"(10 × 64<sup>m</sup> − 1) ÷ 9",of:"m = 0, 1, 2...",from:0,f:m=>(10n*p2(6*m)-1n)/9n,g:m=>chain(1,64,7,m)},
  {name:"000111s, thread from 3",href:"../111000/",fx:"(28 × 64<sup>m</sup> − 1) ÷ 9",of:"m = 0, 1, 2...",from:0,f:m=>(28n*p2(6*m)-1n)/9n,g:m=>chain(3,64,7,m)},
  {name:"000111s, thread from 7",href:"../111000/",fx:"(64<sup>m+1</sup> − 1) ÷ 9",of:"m = 0, 1, 2...",from:0,f:m=>(p2(6*m+6)-1n)/9n,g:m=>chain(7,64,7,m)},
  {name:"111000s",href:"../111000/",fx:"8 × the matching 000111s number",of:"each thread",from:0,f:m=>8n*(10n*p2(6*m)-1n)/9n,g:m=>chain(8,64,56,m)},
  {name:"666s",href:"../666/",fx:"666 × 2<sup>n</sup> ÷ 1,023, rounded down",of:"row n",from:1,f:n=>666n*p2(n)/1023n,g:n=>prefix(n,bits666)},
  {name:"357s",href:"../666/",fx:"357 × 2<sup>n</sup> ÷ 1,023, rounded down",of:"row n",from:1,f:n=>357n*p2(n)/1023n,g:n=>prefix(n,bits357)}
];
const MIXES=[
  {name:"All ones",href:"../mix/",fx:"2<sup>n</sup> − 1",of:"row n",from:1,f:n=>p2(n)-1n,g:n=>alt(n,1)^alt(n,0)},
  {name:"0101 wall minus 1010 wall",href:"../mix/",fx:"(2<sup>n</sup> + 1) ÷ 3 on odd rows, (2<sup>n</sup> − 1) ÷ 3 on even rows",of:"row n",from:1,f:n=>(p2(n)+(n%2?1n:-1n))/3n,g:n=>{const d=alt(n,1)-alt(n,0);return d<0n?-d:d;}},
  {name:"1010 inverted by the 1null1s, even rows",href:"../mix/",fx:"(2<sup>n−1</sup> + 1) ÷ 3",of:"even row n, from 4",from:2,step:2,f:n=>(p2(2*n-1)+1n)/3n,g:n=>alt(2*n,0)^(p2(2*n-1)+1n)},
  {name:"1010 inverted by the 1null1s, odd rows",href:"../mix/",fx:"(5 × 2<sup>n−1</sup> + 1) ÷ 3",of:"odd row n, from 3",from:1,step:2,f:n=>(5n*p2(2*n)+1n)/3n,g:n=>alt(2*n+1,0)^(p2(2*n)+1n)},
  {name:"97s inverted by the null1nulls",href:"../mix/",fx:"3 × 2<sup>n−2</sup> − 1",of:"row n, from 3",from:3,f:n=>3n*p2(n-2)-1n,g:n=>(3n*p2(n-2)+1n)^(p2(n-1)-2n)},
  {name:"67s inverted by the null1nulls",href:"../mix/",fx:"2<sup>n</sup> − 3",of:"row n, from 3",from:3,f:n=>p2(n)-3n,g:n=>(p2(n-1)+3n)^(p2(n-1)-2n)},
  {name:"97s inverted by the 1null1s",href:"../mix/",fx:"2<sup>n−2</sup>",of:"row n, from 3",from:3,f:n=>p2(n-2),g:n=>(3n*p2(n-2)+1n)^(p2(n-1)+1n)},
  {name:"111000s inverted by 1010",href:"../mix/",fx:"2 × (8<sup>k</sup> − 1) ÷ 7",of:"rows 3, 6, 9... (k = 1, 2, 3)",from:1,f:k=>2n*(p2(3*k)-1n)/7n,g:k=>blk(3*k,0)^alt(3*k,0)},
  {name:"A string of k sixes",href:"../666/",fx:"2 × (10<sup>k</sup> − 1) ÷ 3",of:"k = 1, 2, 3...",from:1,f:k=>2n*(10n**B(k)-1n)/3n,g:k=>B("6".repeat(k))},
  {name:"Sixes plus 1",href:"../666/",fx:"(2 × 10<sup>k</sup> + 1) ÷ 3",of:"k = 1, 2, 3...",from:1,f:k=>(2n*10n**B(k)+1n)/3n,g:k=>B("6".repeat(k))+1n}
];
const NONE=[
  {name:"Fibonacci family",href:"../fib/",fx:"add up 2<sup>n−F</sup> for every Fibonacci number F up to n",of:"row n",from:1,f:n=>{let v=0n;FIB.forEach(F=>{if(F<=n)v+=p2(n-F);});return v;},g:n=>prefix(n,i=>FIB.has(i)?1:0)},
  {name:"Prime family",href:"../modulo/",fx:"add up 2<sup>n−p</sup> for every prime p up to n",of:"row n",from:1,f:n=>{let v=0n;PR.forEach(p=>{if(p<=n)v+=p2(n-p);});return v;},g:n=>prefix(n,i=>PR.has(i)?1:0)}
];
const CHECKS=120; // how many values of each formula are compared with the pattern
function table(id,list){
  const tb=$(id);if(!tb)return 0;
  let bad=0;
  list.forEach(r=>{
    const tr=h("tr",null,null,tb),th=h("th",null,null,tr),a=h("a",null,r.name,th);a.href=r.href;
    h("td","fx",null,tr).innerHTML=r.fx;
    h("td",null,r.of,tr);
    const first=[];for(let i=0;i<6;i++)first.push(show(r.f(r.from+i)));
    h("td","nums",first.join(", "),tr);
    let ok=true;for(let i=0;i<CHECKS;i++){const k=r.from+i;if(r.f(k)!==r.g(k)){ok=false;break;}}
    if(!ok)bad++;
    h("span","okmark"+(ok?"":" bad"),ok?"matches":"differs",h("td",null,null,tr));
  });
  return bad;
}
/* ---------- the same families, written straight down in base 8 ---------- */
// A base-8 digit is three bits, so 2^n is always a 1, 2 or 4 followed by zeros: split the power
// as n = 3q + r, and 2^n = 2^r x 8^q. Each family then has a recipe for its base-8 digits.
// build() makes the digits from the recipe as text. f() is the ordinary formula. They are compared.
const L124=["1","2","4"],rep=(t,n)=>n>0?t.repeat(n):"";
const OCT=[
  {name:"Powers of two",p8:"2<sup>r</sup> × 8<sup>q</sup>",how:"a 1, 2 or 4, then q zeros",of:"power n = 3q + r",from:0,
    f:n=>p2(n),build:n=>L124[n%3]+rep("0",Math.floor(n/3))},
  {name:"All ones",p8:"2<sup>r</sup> × 8<sup>q</sup> − 1",how:"nothing, a 1 or a 3, then q sevens",of:"row n = 3q + r",from:1,
    f:n=>p2(n)-1n,build:n=>["","1","3"][n%3]+rep("7",Math.floor(n/3))},
  {name:"1null1s",p8:"2<sup>r</sup> × 8<sup>q</sup> + 1",how:"a 1, 2 or 4, then q − 1 zeros, then 1",of:"row n, with n − 1 = 3q + r",from:4,
    f:n=>p2(n-1)+1n,build:n=>{const e=n-1,q=Math.floor(e/3);return L124[e%3]+rep("0",q-1)+"1";}},
  {name:"67s",p8:"2<sup>r</sup> × 8<sup>q</sup> + 3",how:"a 1, 2 or 4, then q − 1 zeros, then 3",of:"row n, with n − 1 = 3q + r",from:4,
    f:n=>p2(n-1)+3n,build:n=>{const e=n-1,q=Math.floor(e/3);return L124[e%3]+rep("0",q-1)+"3";}},
  {name:"97s",p8:"3 × 2<sup>r</sup> × 8<sup>q</sup> + 1",how:"3, 6 or 14, then q − 1 zeros, then 1",of:"row n, with n − 2 = 3q + r",from:5,
    f:n=>3n*p2(n-2)+1n,build:n=>{const e=n-2,q=Math.floor(e/3);return ["3","6","14"][e%3]+rep("0",q-1)+"1";}},
  {name:"null1nulls",p8:"2<sup>r</sup> × 8<sup>q</sup> − 2",how:"nothing, a 1 or a 3, then q − 1 sevens, then 6",of:"row n, with n − 1 = 3q + r",from:4,
    f:n=>p2(n-1)-2n,build:n=>{const e=n-1,q=Math.floor(e/3);return ["","1","3"][e%3]+rep("7",q-1)+"6";}},
  {name:"0101",p8:"(4<sup>s</sup> × 64<sup>j</sup> − 1) ÷ 3",how:"nothing, a 1 or a 5, then 25 written j times",of:"k = 3j + s",from:1,
    f:k=>(p2(2*k)-1n)/3n,build:k=>["","1","5"][k%3]+rep("25",Math.floor(k/3))},
  {name:"1010",p8:"2 × (4<sup>s</sup> × 64<sup>j</sup> − 1) ÷ 3",how:"nothing, a 2 or 12, then 52 written j times",of:"k = 3j + s",from:1,
    f:k=>2n*(p2(2*k)-1n)/3n,build:k=>["","2","12"][k%3]+rep("52",Math.floor(k/3))},
  {name:"000111s, thread from 1",p8:"(10 × 64<sup>m</sup> − 1) ÷ 9",how:"a 1, then 07 written m times",of:"m = 0, 1, 2...",from:0,
    f:m=>(10n*p2(6*m)-1n)/9n,build:m=>"1"+rep("07",m)},
  {name:"000111s, thread from 3",p8:"(28 × 64<sup>m</sup> − 1) ÷ 9",how:"a 3, then 07 written m times",of:"m = 0, 1, 2...",from:0,
    f:m=>(28n*p2(6*m)-1n)/9n,build:m=>"3"+rep("07",m)},
  {name:"000111s, thread from 7",p8:"(64<sup>m+1</sup> − 1) ÷ 9",how:"a 7, then 07 written m times",of:"m = 0, 1, 2...",from:0,
    f:m=>(p2(6*m+6)-1n)/9n,build:m=>"7"+rep("07",m)},
  {name:"111000s",p8:"8 × the matching 000111s number",how:"the 000111s digits with a 0 on the end",of:"each thread",from:0,
    f:m=>8n*(10n*p2(6*m)-1n)/9n,build:m=>"1"+rep("07",m)+"0"}
];
let badOct=0;
(function(){
  const tb=$("#fOct");if(!tb)return;
  OCT.forEach(r=>{
    const tr=h("tr",null,null,tb);h("th",null,r.name,tr);
    h("td","fx",null,tr).innerHTML=r.p8;
    h("td",null,r.how,tr);
    const first=[];for(let i=0;i<6;i++)first.push(r.build(r.from+i));
    h("td","nums",first.join(", "),tr);
    let ok=true;for(let i=0;i<CHECKS;i++){const k=r.from+i;if(r.f(k).toString(8)!==r.build(k)){ok=false;break;}}
    if(!ok)badOct++;
    h("span","okmark"+(ok?"":" bad"),ok?"matches":"differs",h("td",null,null,tr));
  });
  const note=$("#octNote");
  if(note)note.textContent=badOct?badOct+" of these recipes did not match. That is a mistake on this page.":"Each recipe was just used to write out the first "+CHECKS+" numbers as base-8 digits, and the result compared with the ordinary formula converted to base 8. All "+OCT.length+" match.";
})();
const bad=table("#fFam",FAMILIES)+table("#fMix",MIXES)+table("#fNone",NONE);
const total=FAMILIES.length+MIXES.length+NONE.length;
$("#checkNote").textContent=bad?bad+" of the "+total+" formulas on this page did not match their pattern. That is a mistake on this page.":"All "+total+" formulas on this page were just checked in your browser against the pattern built bit by bit, for the first "+CHECKS+" values each. Every one matches.";

/* ---------- jump to any row ---------- */
(function(){
  const sel=$("#calcFam"),num=$("#calcN"),out=$("#calcOut");if(!sel)return;
  const all=FAMILIES; // the mixes count rows differently, so the row box only offers the families
  all.forEach((r,i)=>{const o=h("option",null,r.name,sel);o.value=String(i);});
  function draw(){
    const r=all[Number(sel.value)];let n=Math.floor(Number(num.value));
    if(!(n>=r.from))n=r.from;if(n>20000)n=20000;num.value=String(n);
    $("#calcOf").textContent=r.of;
    const v=r.f(n),t=v.toString();
    out.textContent=t.length<=60?show(v):t.slice(0,24)+" ... "+t.slice(-24)+"  ("+group(String(t.length))+" digits)";
    $("#calcFx").innerHTML=r.fx;
  }
  sel.addEventListener("change",draw);num.addEventListener("input",draw);
  sel.value="3";num.value="100";draw();
})();
})();
