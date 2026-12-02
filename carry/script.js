(function(){
"use strict";
const $=s=>document.querySelector(s);
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const group=t=>String(t).replace(/\B(?=(\d{3})+(?!\d))/g,",");

/* ---------- the four rules ---------- */
// carry(c, i): a column i holding 3 or more gives up 3 and passes it on as the rule says.
const RULES={
  ord:{name:"Carry to the next place",how:"3 in a column becomes 1 in the next",base:"3",
    say:"Ordinary base 3. The base is 3 and every number is a whole number.",carry:(c,i)=>{c[i]-=3;c[i+1]+=1;}},
  none:{name:"Drop the carry",how:"3 in a column becomes nothing",base:"none",
    say:"Carryless base 3. Numbers act like polynomials with coefficients mod 3.",carry:(c,i)=>{c[i]-=3;}},
  skip:{name:"Carry two places over",how:"3 in a column becomes 1 two places left",base:"√3",
    say:"Two places are worth 3, so one place is worth √3. Every number is a + b√3.",carry:(c,i)=>{c[i]-=3;c[i+2]+=1;}},
  split:{name:"Split the carry",how:"3 becomes 1 in each of the next two places",base:"β ≈ 1.3028",
    say:"The base β satisfies β + β² = 3, so β = (√13 − 1) ÷ 2. Every number is a + bβ.",carry:(c,i)=>{c[i]-=3;c[i+1]+=1;c[i+2]+=1;}}
};
let rule="ord";

/* ---------- values, to check that the multiplication is consistent ---------- */
// a value is [a, b] meaning a + b·root (root = √3 or β); ordinary uses a plain whole number; carryless a digit string mod 3
function value(d){            // d: digits, lowest place first
  if(rule==="ord"){let v=0n;for(let i=d.length-1;i>=0;i--)v=v*3n+BigInt(d[i]);return v.toString();}
  if(rule==="none")return d.slice().reverse().join("").replace(/^0+(?=.)/,"")+" (mod 3)";
  let a=0n,b=0n,pa=1n,pb=0n;  // current power of the base as pa + pb·root
  for(let i=0;i<d.length;i++){
    a+=BigInt(d[i])*pa;b+=BigInt(d[i])*pb;
    if(rule==="skip"){const na=3n*pb,nb=pa;pa=na;pb=nb;}            // times √3: (pa + pb√3)√3 = 3pb + pa√3
    else{const na=3n*pb,nb=pa-pb;pa=na;pb=nb;}                       // times β, using β² = 3 − β
  }
  return [a,b];
}
const show=v=>Array.isArray(v)?(v[0].toString()+(v[1]===0n?"":(v[1]<0n?" − ":" + ")+(v[1]<0n?-v[1]:v[1]).toString()+(rule==="skip"?"√3":"β"))):v;
function mulV(x,y){
  if(rule==="ord")return (BigInt(x)*BigInt(y)).toString();
  const [a,b]=x,[c,d]=y;
  if(rule==="skip")return [a*c+3n*b*d,a*d+b*c];
  return [a*c+3n*b*d,a*d+b*c-b*d];      // β² = 3 − β
}
function eq(x,y){return Array.isArray(x)?(x[0]===y[0]&&x[1]===y[1]):x===y;}

/* ---------- long multiplication ---------- */
function parse(s){s=String(s).replace(/[^012]/g,"").replace(/^0+(?=.)/,"").slice(0,9);return s||"0";}
function multiply(){
  const A=parse($("#a").value),B=parse($("#b").value);$("#a").value=A;$("#b").value=B;
  const da=Array.from(A).reverse().map(Number),db=Array.from(B).reverse().map(Number),W=da.length+db.length+12;
  const rows=db.map((y,j)=>{const r=new Array(W).fill(0);da.forEach((x,i)=>{r[i+j]+=x*y;});return r;});
  const col=new Array(W).fill(0);rows.forEach(r=>r.forEach((v,i)=>{col[i]+=v;}));
  const res=col.slice(),hot=new Set();let steps=0;
  for(let guard=0;guard<10000;guard++){const i=res.findIndex(v=>v>=3);if(i<0)break;hot.add(i);RULES[rule].carry(res,i);steps++;}
  let top=W-1;while(top>0&&res[top]===0&&col[top]===0)top--;
  const t=$("#lm");t.textContent="";
  const line=(label,arr,cls,shift)=>{const tr=h("tr",null,null,t);h("th",null,label,tr);
    for(let i=top;i>=0;i--){const v=arr==null?null:(arr[i-(shift||0)]);const show=arr&&i-(shift||0)>=0&&i-(shift||0)<arr.length&&!(arr.length&&i-(shift||0)>arr.length-1);
      h("td",typeof cls==="function"?cls(i):cls,show?String(v):"",tr);}};
  line("first",da,"d");line("× second",db,"d");
  h("td",null,null,h("tr","rule-line",null,t)).colSpan=top+2;
  rows.forEach((r,j)=>{const tr=h("tr",null,null,t);h("th",null,"× "+db[j]+(j?", shifted "+j:""),tr);for(let i=top;i>=0;i--)h("td",i>=j&&i<j+da.length?"d":null,i>=j&&i<j+da.length?String(r[i]):"",tr);});
  h("td",null,null,h("tr","rule-line",null,t)).colSpan=top+2;
  const ct=h("tr",null,null,t);h("th",null,"column totals",ct);for(let i=top;i>=0;i--)h("td",hot.has(i)?"hot":"d",String(col[i]),ct);
  const rt=h("tr",null,null,t);h("th",null,"after carrying",rt);for(let i=top;i>=0;i--)h("td","res",String(res[i]),rt);
  const va=value(da),vb=value(db),vr=value(res.slice(0,top+1)),box=$("#vals");box.textContent="";
  const p=(txt)=>h("div",null,txt,box);
  if(rule==="none"){p("Carryless: "+A+" ⊗ "+B+" = "+res.slice(0,top+1).reverse().join("").replace(/^0+(?=.)/,"")+". Each column was reduced mod 3, "+steps+" time"+(steps===1?"":"s")+".");}
  else{
    p(A+" is worth "+show(va)+". "+B+" is worth "+show(vb)+".");
    p("Their product should be "+show(mulV(va,vb))+". The digits after carrying are worth "+show(vr)+".");
    const d=h("div",null,null,box),ok=eq(mulV(va,vb),vr);h("span",ok?"ok":null,ok?"They match.":"They don't match.",d);d.appendChild(document.createTextNode(" "+steps+" carr"+(steps===1?"y":"ies")+" were needed."));
  }
}
const EX={ord:[["12","12","5 × 5"],["21","21","7 × 7"],["111","2","13 × 2"]],none:[["12","12","13 splits"],["11","22","mirror twins"],["101","11",""]],
  skip:[["12","12","(√3 + 2)²"],["10","10","√3 × √3"],["11","11",""]],split:[["11","10","3 splits"],["10","10","β × β"],["12","21",""]]};
function chips(){const box=$("#chips");box.textContent="";EX[rule].forEach(e=>{const b=h("button",null,e[0]+" × "+e[1]+(e[2]?" ("+e[2]+")":""),box);b.type="button";b.addEventListener("click",()=>{$("#a").value=e[0];$("#b").value=e[1];multiply();});});}

/* ---------- the ordinary primes in each world ---------- */
function primes(n){const s=[];for(let p=2;p<=n;p++){let ok=true;for(const q of s){if(q*q>p)break;if(p%q===0){ok=false;break;}}if(ok)s.push(p);}return s;}
const P=primes(110);
function fate(p){
  if(rule==="skip"){if(p===2||p===3)return ["ram"];if(p%12===1||p%12===11)return ["split"];return ["inert"];}
  if(rule==="split"){if(p===13)return ["ram"];const r=p%13;if(p===3||[1,3,4,9,10,12].includes(r))return ["split"];return ["inert"];}
  return null;
}
function piece(p){              // smallest a + b·root with norm ±p
  for(let s=1;s<200;s++)for(let b=1;b<=s;b++){const a0=s-b;for(const a of [a0,-a0]){
    const N=rule==="skip"?a*a-3*b*b:a*a-a*b-3*b*b;if(Math.abs(N)===p)return [a,b,N];}}
  return null;
}
function drawPrimes(){
  const box=$("#strip");box.textContent="";$("#primeOut").textContent="Touch a prime to see how it splits.";
  if(rule==="ord"||rule==="none"){
    $("#primeLede").textContent=rule==="ord"?"With the ordinary carry, the primes are the ordinary primes. Pick another rule to see them split.":"Without carries the primes are a different set altogether: the irreducible polynomials mod 3.";
    return;}
  $("#primeLede").textContent=rule==="skip"?"With √3 allowed, an ordinary prime splits into two pieces exactly when it is 1 or 11 more than a multiple of 12. That's the 12 of the register and of 6n ± 1 again. 2 and 3 split into one piece twice.":
    "With β allowed, an ordinary prime splits exactly when its remainder on dividing by 13 is 1, 3, 4, 9, 10 or 12. 3 itself is one of them: it splits into β and a partner. 13 splits into one piece twice. Factoring stays unique here. There's a quick way to tell from the base 3 digits: see Which Primes Split, Read in Base 3.";
  P.forEach(p=>{const f=fate(p)[0],b=h("button","pc "+f,String(p),box);b.type="button";
    const say=()=>{box.querySelectorAll(".pc.cur").forEach(q=>q.classList.remove("cur"));b.classList.add("cur");
      if(f==="inert"){$("#primeOut").textContent=p+" stays prime: it can't be written as "+(rule==="skip"?"a² − 3b²":"a² − ab − 3b²")+" for any whole numbers a and b.";return;}
      const x=piece(p),r=rule==="skip"?"√3":"β";
      $("#primeOut").textContent=x?(p+(f==="ram"?" splits into one piece twice: ":" splits: ")+(x[0])+(x[1]<0?" − ":" + ")+Math.abs(x[1])+r+" times its partner gives "+(x[2]<0?"−":"")+p+"."+(rule==="skip"?" Check: "+x[0]+"² − 3×"+x[1]+"² = "+x[2]+".":" Check: "+x[0]+"² − "+x[0]+"×"+x[1]+" − 3×"+x[1]+"² = "+x[2]+".")):p+" splits.";};
    b.addEventListener("pointerenter",say);b.addEventListener("focus",say);b.addEventListener("click",say);});
}

/* ---------- wiring ---------- */
function setRule(r){rule=r;document.querySelectorAll(".rule").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.r===r)));
  $("#ruleOut").textContent=RULES[r].say;chips();multiply();drawPrimes();}
Object.keys(RULES).forEach(k=>{const R=RULES[k],b=h("button","rule",null,$("#rules"));b.type="button";b.dataset.r=k;h("b",null,R.name,b);h("span",null,R.how,b);h("span",null,"base: "+R.base,b);b.addEventListener("click",()=>setRule(k));});
["#a","#b"].forEach(s=>$(s).addEventListener("change",multiply));
setRule("split");
})();
