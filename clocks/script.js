(function(){
"use strict";
const $=s=>document.querySelector(s),fmt=n=>n.toLocaleString("en-US"),NS="http://www.w3.org/2000/svg";
const E=(n,a,p,t)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(t!=null)e.textContent=t;if(p)p.appendChild(e);return e;};
const el=(t,c,x,p)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(p)p.appendChild(e);return e;};
function row(cells){const tr=document.createElement("tr");cells.forEach((c,i)=>{const e=document.createElement(i===0?"th":"td");e.textContent=c;tr.appendChild(e);});return tr;}
const gcd=(a,b)=>{while(b){[a,b]=[b,a%b];}return a;};
const list=a=>a.length===0?"none":a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1];
const factors=m=>{const f=[];let n=m;for(let p=2;p*p<=n;p++){if(n%p===0){f.push(p);while(n%p===0)n/=p;}}if(n>1)f.push(n);return f;};
// primes to 100,000
const TOP=100000,sv=new Uint8Array(TOP+1),PR=[];for(let i=2;i<=TOP;i++){if(!sv[i]){PR.push(i);for(let j=i*i;j<=TOP;j+=i)sv[j]=1;}}
// families: each gives the set of hours its numbers land on, for a clock of m hours
const pow2=(m,n)=>{const out=[];let x=1%m;for(let k=0;k<n;k++){out.push(x);x=x*2%m;}return out;};      // 2^0 .. 2^(n-1) mod m
const FAMS=[
  ["The 67s (a power of two, plus 3)",m=>pow2(m,400).slice(8).map(x=>(x+3)%m)],
  ["The 97s (three times a power of two, plus 1)",m=>pow2(m,400).slice(8).map(x=>(3*x+1)%m)],
  ["All ones (a power of two, less 1)",m=>pow2(m,400).slice(8).map(x=>(x-1+m)%m)],
  ["The 1null1s (a power of two, plus 1)",m=>pow2(m,400).slice(8).map(x=>(x+1)%m)],
  ["5, 7, 11, 13, 17, 19 ... (add 2, add 4)",m=>{const o=[];for(let n=1;n<=2*m+4;n++){o.push((6*n-1)%m,(6*n+1)%m);}return o;}],
  ["n × n + n + 41",m=>{const o=[];for(let n=0;n<2*m+2;n++)o.push((n*n+n+41)%m);return o;}],
  ["n × n + 1",m=>{const o=[];for(let n=1;n<2*m+2;n++)o.push((n*n+1)%m);return o;}],
  ["The squares of the primes",m=>PR.filter(p=>p>m&&p<5000).map(p=>(p%m)*(p%m)%m)],
  ["The primes themselves",m=>PR.filter(p=>p>m).map(p=>p%m)]
];
const hoursOf=(i,m)=>[...new Set(FAMS[i][1](m))].sort((a,b)=>a-b);
const sel=$("#cF");FAMS.forEach((f,i)=>{const o=el("option",null,f[0],sel);o.value=String(i);});
const inp=$("#cM");
function draw(){
  const m=Math.floor(Number(inp.value)),box=$("#dial");
  if(!(m>=2)||m>120){$("#cSay").textContent="Pick a clock of 2 to 120 hours.";return;}
  const live=[];for(let h=0;h<m;h++)if(gcd(h,m)===1)live.push(h);
  const fi=Number(sel.value),hit=hoursOf(fi,m),hs=new Set(hit),ls=new Set(live);
  box.textContent="";
  const W=360,c=W/2,R=150,r=Math.max(4,Math.min(13,400/m)),svg=E("svg",{viewBox:"0 0 "+W+" "+W,role:"img","aria-label":"A clock of "+m+" hours. "+live.length+" hours are ones a prime can land on."},box);
  E("circle",{class:"rim",cx:c,cy:c,r:R},svg);
  const pos=h=>{const a=h/m*2*Math.PI-Math.PI/2;return [c+R*Math.cos(a),c+R*Math.sin(a)];};
  hit.forEach(h=>{const p=pos(h);E("line",{class:"spoke",x1:c,y1:c,x2:p[0],y2:p[1]},svg);});
  E("circle",{class:"hub",cx:c,cy:c,r:4},svg);
  // how many primes (up to 100,000, bigger than the clock) land on each hour
  const cnt=new Uint32Array(m);PR.forEach(p=>{if(p>m)cnt[p%m]++;});
  for(let h=0;h<m;h++){
    const p=pos(h),node=E("circle",{class:"hr"+(ls.has(h)?" live":"")+(hs.has(h)?" hit":""),cx:p[0],cy:p[1],r:r,tabindex:0},svg);
    if(m<=40)E("text",{class:"hl"+(ls.has(h)?" live":""),x:p[0],y:p[1]+3.5,"text-anchor":"middle"},svg,String(h));
    const say=()=>{$("#cHour").textContent="Hour "+h+": "+(ls.has(h)?"alive. "+fmt(cnt[h])+" of the primes up to 100,000 land here.":"dead, because "+h+" and "+m+" both divide by "+(h===0?m:gcd(h,m))+". "+(cnt[h]?fmt(cnt[h])+" primes land here.":"No prime bigger than the clock lands here."))+(hs.has(h)?" The chosen family lands here.":"");};
    node.addEventListener("pointerenter",say);node.addEventListener("click",say);node.addEventListener("focus",say);
  }
  const f=factors(m),share=live.length/m;
  $("#cSay").textContent="A "+m+"-hour clock has "+live.length+" live "+(live.length===1?"hour":"hours")+" out of "+m+", which is "+(share*100).toFixed(1)+"%. It knows about the "+(f.length===1?"prime "+f[0]:"primes "+list(f))+" and no others."+(m<=40?" The live hours are "+list(live)+".":"");
  const only=hit.every(h=>ls.has(h)),got=hit.filter(h=>ls.has(h)).length;
  $("#cFam").textContent=FAMS[fi][0]+": lands on "+(hit.length<=24?"hour"+(hit.length===1?" ":"s ")+list(hit):hit.length+" different hours")+". "+(only?"Every one of those is a live hour":"Some of those are dead hours")+", and it reaches "+got+" of the "+live.length+" live hours.";
}
inp.addEventListener("input",draw);sel.addEventListener("change",draw);
[6,12,13,18,24,30,60,210].forEach(m=>{if(m>120)return;const b=el("button","chip",String(m),$("#cPre"));b.type="button";b.addEventListener("click",()=>{inp.value=m;draw();});});
draw();
// the table of clocks
{
  const box=$("#tRows");
  [6,12,13,18,24,30,60,210,2310].forEach(m=>{let n=0;for(let h=0;h<m;h++)if(gcd(h,m)===1)n++;box.appendChild(row([fmt(m),fmt(n),(n/m*100).toFixed(1)+"%",factors(m).join(", ")]));});
}
// families on the 24-hour clock
{
  const box=$("#fRows"),m=24,live=new Set([1,5,7,11,13,17,19,23]);
  FAMS.forEach((f,i)=>{const h=hoursOf(i,m),only=h.every(x=>live.has(x));box.appendChild(row([f[0],h.join(", "),only?"yes":"no",String(h.filter(x=>live.has(x)).length)]));});
  // the rule for a x 2^k + c, checked here for small a and c
  let ok=true,n=0;
  for(let a=1;a<=12;a++)for(let c=-15;c<=15;c++){if(c===0)continue;
    const hs=new Set(pow2(24,60).slice(3).map(x=>(((a*x+c)%24)+24)%24)),stays=[...hs].every(x=>live.has(x));
    const rule=Math.abs(c)%2===1&&((a%3!==0&&c%3===0)||(a%3===0&&c%3!==0));
    if(stays!==rule)ok=false;if(stays){n++;if(hs.size>2)ok=false;}}
  $("#fRule").textContent="Write the family as a times a power of two, plus c. It stays on prime hours for ever in exactly two cases. Either c is an odd multiple of 3 and a isn't a multiple of 3, like the 67s (a is 1, c is 3). Or a is a multiple of 3 and c is odd and isn't, like the 97s (a is 3, c is 1). "+(ok?"Checked here for every a up to 12 and c from −15 to 15: "+n+" families stay on prime hours, they are exactly the ones the rule names, and none reaches more than two hours.":"The check in your browser did not match.")+" So the 67s and the 97s are the two simplest families of this kind.";
}
})();
