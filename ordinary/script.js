(function(){
"use strict";
const $=s=>document.querySelector(s);
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const DIG="0123456789ABCDEF";
const pct=v=>String(Number((v*100).toFixed(1)));
const plural=(n,w)=>n+" "+w+(n===1?"":"s");

/* ---------- 1. add two numbers ---------- */
// Digits least significant first. Returns null if a character isn't a digit in this base.
function parse(str,base){
  const s=str.trim().toUpperCase().replace(/[\s,_]/g,"");
  if(!s||s.length>40)return null;
  const out=[];
  for(let i=s.length-1;i>=0;i--){const d=DIG.indexOf(s[i]);if(d<0||d>=base)return null;out.push(d);}
  return out;
}
function add(){
  const base=Number($("#abase").value),x=parse($("#ax").value,base),y=parse($("#ay").value,base),tb=$("#atbl"),msg=$("#amsg");
  tb.textContent="";
  if(!x||!y){msg.textContent="Use up to 40 digits that exist in base "+base+" (0 to "+DIG[base-1]+").";return;}
  const n=Math.max(x.length,y.length),cin=[0],sum=[],send=[];
  for(let i=0;i<n;i++){
    const t=(x[i]||0)+(y[i]||0)+cin[i];
    sum.push(t%base);send.push(t>=base);cin.push(t>=base?1:0);
  }
  const L=n+(cin[n]?1:0);
  if(cin[n])sum.push(1);
  const row=(cls,label,cell)=>{
    const tr=h("tr",cls,null,tb);h("th",null,label,tr);
    for(let i=L-1;i>=0;i--){const c=cell(i);h("td",send[i]?"send":null,c,tr);}
  };
  row("cr","carry in",i=>cin[i]?"1":"");
  row(null,"",i=>i<x.length?DIG[x[i]]:"");
  row(null,"+",i=>i<y.length?DIG[y[i]]:"");
  row("sum","sum",i=>DIG[sum[i]]);
  let carries=0,run=0,best=0;
  send.forEach(s=>{if(s){carries++;run++;best=Math.max(best,run);}else run=0;});
  msg.textContent=carries===0?"No column goes over, so nothing is carried."
    :plural(carries,"carry").replace("carrys","carries")+" in "+plural(n,"column")+"."+(best>1?" The longest run is "+best+" columns in a row.":"");
}
$("#aform").addEventListener("submit",e=>{e.preventDefault();add();});
$("#abase").addEventListener("change",add);
[["28","3",10],["999999","1",10],["67","97",10],["123456789","987654321",10],["1111111","1",2],["101101","110011",2],["FF","1",16]].forEach(p=>{
  const c=h("button","chip",p[0]+" + "+p[1]+(p[2]===10?"":" (base "+p[2]+")"),$("#apresets"));c.type="button";
  c.addEventListener("click",()=>{$("#ax").value=p[0];$("#ay").value=p[1];$("#abase").value=String(p[2]);add();});
});
add();

/* ---------- 2. how often ---------- */
// Count every pair of digits: how many go over with no carry coming in, and with one coming in.
(function(){
  const tb=$("#often"),hr=h("tr",null,null,h("thead",null,null,tb));
  ["base","pairs of digits","carry from a fresh column","carry right after a carry","over a long sum","average run of carries"].forEach((t,i)=>h("th",i?"t":"rl",t,hr));
  const body=h("tbody",null,null,tb);
  [2,3,8,10,12,16].forEach(b=>{
    let fresh=0,after=0;
    for(let x=0;x<b;x++)for(let y=0;y<b;y++){if(x+y>=b)fresh++;if(x+y+1>=b)after++;}
    const pf=fresh/(b*b),pa=after/(b*b),long=pf/(pf+1-pa),tr=h("tr",null,null,body);
    h("th","rl",String(b),tr);h("td","t",String(b*b),tr);
    const g=(p,q)=>q?g(q,p%q):p,fr=(p,q)=>{const d=g(p,q);return q/d===1?String(p/d):(p/d)+"/"+(q/d);};
    [[pf,fresh,b*b],[pa,after,b*b],[long,1,2]].forEach(r=>{const td=h("td","t",fr(r[1],r[2])+" = "+pct(r[0])+"%",tr);td.style.setProperty("--k",(r[0]*70).toFixed(1)+"%");});
    const whole=(b*b)%(b*b-after)===0;
    h("td","t",fr(b*b,b*b-after)+(whole?"":" = "+Number((1/(1-pa)).toFixed(2)))+" columns",tr);
  });
})();

/* ---------- 3. more numbers at once ---------- */
// Exact chance table for the carry when n digits are added, then run it until it settles.
function longRun(n,b){
  let d=[1];
  for(let k=0;k<n;k++){const e=new Array(d.length+b-1).fill(0);d.forEach((v,i)=>{for(let x=0;x<b;x++)e[i+x]+=v/b;});d=e;}
  const P=[];
  for(let i=0;i<n;i++){const r=new Array(n).fill(0);d.forEach((v,s)=>{r[Math.floor((i+s)/b)]+=v;});P.push(r);}
  let pi=new Array(n).fill(1/n);
  for(let t=0;t<400;t++){const q=new Array(n).fill(0);for(let i=0;i<n;i++)for(let j=0;j<n;j++)q[j]+=pi[i]*P[i][j];pi=q;}
  return pi;
}
(function(){
  const tb=$("#many"),hr=h("tr",null,null,h("thead",null,null,tb));
  ["numbers added","biggest carry","how the carry splits (carry 0, 1, 2 ...)","as counts"].forEach((t,i)=>h("th",i?"t":"rl",t,hr));
  const body=h("tbody",null,null,tb);let same=true;
  for(let n=2;n<=6;n++){
    const pi=longRun(n,10);let f=1;for(let k=2;k<=n;k++)f*=k;
    [2,3,12].forEach(b=>{longRun(n,b).forEach((v,i)=>{if(Math.abs(v-pi[i])>1e-9)same=false;});});
    const tr=h("tr",null,null,body);
    h("th","rl",String(n),tr);h("td","t",String(n-1),tr);
    h("td","t",pi.map(v=>pct(v)+"%").join("   "),tr);
    h("td","t",pi.map(v=>Math.round(v*f)).join(" : ")+"  out of "+f,tr);
  }
  $("#manynote").textContent=same?"The split comes out the same in base 2, 3, 10 and 12. It depends only on how many numbers you add, not on the base."
    :"The split differs between bases here, which it shouldn't. Something is off in this table.";
})();

/* ---------- 4. multiplying ---------- */
function mul(){
  const a=$("#mx").value.trim().replace(/[\s,_]/g,""),b=$("#my").value.trim().replace(/[\s,_]/g,""),tb=$("#mtbl"),msg=$("#mmsg");
  tb.textContent="";
  if(!/^[0-9]{1,9}$/.test(a)||!/^[0-9]{1,9}$/.test(b)){msg.textContent="Use whole numbers of up to 9 digits.";return;}
  const x=[...a].reverse().map(Number),y=[...b].reverse().map(Number),tot=new Array(x.length+y.length-1).fill(0);
  x.forEach((p,i)=>y.forEach((q,j)=>{tot[i+j]+=p*q;}));
  const cin=[0],dig=[];
  tot.forEach((t,i)=>{const s=t+cin[i];dig.push(s%10);cin.push(Math.floor(s/10));});
  let c=cin[tot.length];while(c>0){dig.push(c%10);c=Math.floor(c/10);cin.push(c);}
  const L=dig.length;
  const row=(cls,label,cell)=>{const tr=h("tr",cls,null,tb);h("th",null,label,tr);for(let i=L-1;i>=0;i--)h("td",cin[i+1]>0?"send":null,cell(i),tr);};
  row(null,"column totals",i=>i<tot.length?String(tot[i]):"");
  row("cr","carry in",i=>cin[i]?String(cin[i]):"");
  row("sum","digit",i=>String(dig[i]));
  const got=dig.slice().reverse().join("").replace(/^0+(?=\d)/,""),want=String(BigInt(a)*BigInt(b));
  const cl=tot.map(t=>t%10).reverse().join("").replace(/^0+(?=\d)/,"");
  msg.textContent=a+" × "+b+" = "+BigInt(want).toLocaleString("en-US")+(got===want?"":" (the columns give "+got+", which doesn't match)")
    +". Without the carrying step, the last digits of the column totals read "+cl+".";
}
$("#mform").addEventListener("submit",e=>{e.preventDefault();mul();});
mul();
})();
