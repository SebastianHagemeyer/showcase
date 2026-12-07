(function(){
"use strict";
const $=s=>document.querySelector(s);
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const fmt=n=>n.toLocaleString("en-US");
// digit colours: the groups from the digit families page (4 2 1, 3 6 9, 7, 5, 8; 0 counts as evil with 4 and 2)
const CAT={0:"evil n0",1:"god n1",2:"evil n2",4:"evil n4",3:"good n3",6:"good n6",9:"good n9",7:"best n7",5:"neutral n5",8:"gate n8"};
// Colour modes. Each digit chip and bar carries a class for its digit (n0 to n9, set in CAT above
// and added to the chips already in the page below). The stylesheet repaints them from <html data-hue>.
const HUEKEY={
  groups:[["c-god","the one 1"],["c-evil","the tail 0 4 2"],["c-good","the threes 3 6 9"],["c-best","seven 7"],["c-neutral","five 5"],["c-gate","the gate 8"]],
  parity:[["n1","odd"],["n0","even"]],
  balance:[["n1","divides 10: 1, 2, 5 and 0"],["n3","the rest"]],
  doubling:[["n1","the doubling loop 1 2 4 8 7 5"],["n3","3 and 6 swap"],["n9","9 and 0 stay put"]]
};
function setHue(m){
  if(!HUEKEY[m])m="groups";
  const r=document.documentElement;
  if(m==="groups")r.removeAttribute("data-hue");else r.setAttribute("data-hue",m);
  document.querySelectorAll("button[data-hue]").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.hue===m)));
  const k=document.getElementById("hueKey");
  if(k){k.textContent="";HUEKEY[m].forEach(p=>{const s=h("span","hk",null,k);h("span","sw "+p[0],null,s);s.appendChild(document.createTextNode(p[1]));});}
  try{localStorage.setItem("showcase-hue",m);}catch(e){}
}
document.querySelectorAll(".d").forEach(e=>{const t=e.textContent.trim();if(/^[0-9]$/.test(t))e.classList.add("n"+t);});
document.querySelectorAll("button[data-hue]").forEach(b=>b.addEventListener("click",()=>setHue(b.dataset.hue)));
{let m="groups";try{m=localStorage.getItem("showcase-hue")||"groups";}catch(e){}setHue(m);}

// Every family on the site, as data. pre: numbers given outright. seeds: the start of each thread,
// then each thread follows "times mul, plus add". bit: for the families that grow on the right,
// the bit that row n adds. Everything in the tables below is worked out from this.
const FIB13=new Set();for(let x=1,y=2;x<=5000;[x,y]=[y,x+y])FIB13.add(x);
const PRIME13=new Set();(function(){const c=new Uint8Array(5001);for(let i=2;i<=5000;i++){if(c[i])continue;PRIME13.add(i);for(let j=i*i;j<=5000;j+=i)c[j]=1;}})();
const FAMS=[
  {name:"0101",href:"../1010/",shape:"10101...01",starts:"1, 5, 21, 85",rule:"times 4, plus 1",step:"2 bits, on the left",pre:[],seeds:[1],mul:4,add:1},
  {name:"1010",href:"../1010/",shape:"10101...10",starts:"2, 10, 42, 170",rule:"times 4, plus 2",step:"2 bits, on the left",pre:[],seeds:[2],mul:4,add:2},
  {name:"97s",href:"../67/",shape:"11000...01",starts:"13, 25, 49, 97",rule:"times 2, take away 1",step:"1 bit, on the left",pre:[1,3],seeds:[7],mul:2,add:-1},
  {name:"67s",href:"../67/",shape:"10000...11",starts:"11, 19, 35, 67",rule:"times 2, take away 3",step:"1 bit, on the left",pre:[1,3],seeds:[7],mul:2,add:-3},
  {name:"1null1s",href:"../101/",shape:"10000...01",starts:"5, 9, 17, 33",rule:"times 2, take away 1",step:"1 bit, on the left",pre:[1],seeds:[3],mul:2,add:-1},
  {name:"null1nulls",href:"../101/",shape:"01111...10",starts:"2, 6, 14, 30",rule:"times 2, plus 2",step:"1 bit, on the left",pre:[0],seeds:[0],mul:2,add:2},
  {name:"000111s",href:"../111000/",shape:"...111000111",starts:"1, 3, 7, 71, 199, 455",rule:"three threads, each times 64, plus 7",step:"6 bits a thread, on the left",pre:[],seeds:[1,3,7],mul:64,add:7},
  {name:"111000s",href:"../111000/",shape:"...000111000",starts:"8, 24, 56, 568",rule:"three threads, each times 64, plus 56",step:"6 bits a thread, on the left",pre:[],seeds:[8,24,56],mul:64,add:56},
  {name:"666s",href:"../666/",shape:"1010011010 1010...",starts:"1, 2, 5, 10, 20, 41",rule:"times 2, plus the next bit of 1010011010",step:"1 bit, on the right",bit:n=>Number("1010011010"[(n-1)%10]),
    parity:"half odd, half even",stay:"two rules take turns, so there are two: 0 and 9"},
  {name:"357s",href:"../666/",shape:"0101100101 0101...",starts:"0, 1, 2, 5, 11, 22",rule:"times 2, plus the next bit of 0101100101",step:"1 bit, on the right",bit:n=>Number("0101100101"[(n-1)%10]),
    parity:"half odd, half even",stay:"two rules take turns, so there are two: 0 and 9"},
  {name:"Fibonacci",href:"../fib/",shape:"1110100100001...",starts:"1, 3, 7, 14, 29, 58",rule:"times 2, plus 1 on a Fibonacci row",step:"1 bit, on the right",bit:n=>FIB13.has(n)?1:0,
    parity:"odd only on Fibonacci rows",ends:"no loop. 0 most often, then 2, 4, 6, 8",stay:"none, the pattern never repeats",roots:"no loop. Mostly 1, 2, 4, 5, 7, 8"},
  {name:"Fib. mirror",href:"../fib/",shape:"0001011011110...",starts:"0, 0, 0, 1, 2, 5, 11",rule:"times 2, plus 1 off a Fibonacci row",step:"1 bit, on the right",bit:n=>FIB13.has(n)?0:1,
    parity:"even only on Fibonacci rows",ends:"no loop. 9 most often, then 1, 3, 5, 7",stay:"none, the pattern never repeats",roots:"no loop. 8 most often"},
  {name:"Prime family",href:"../modulo/",shape:"0110101000101...",starts:"0, 1, 3, 6, 13, 26, 53",rule:"times 2, plus 1 on a prime row",step:"1 bit, on the right",bit:n=>PRIME13.has(n)?1:0,
    parity:"odd only on prime rows",ends:"no loop. An even digit nine rows in ten",stay:"none, the pattern never repeats",roots:"no loop. All nine, evenly"}
];
const root=n=>n===0n?0:Number((n-1n)%9n)+1;
// The first n numbers of a family.
function members(f,n){
  if(f.bit){const out=[];let x=0n;for(let i=1;i<=n;i++){x=2n*x+BigInt(f.bit(i));out.push(x);}return out;}
  const out=f.pre.map(BigInt),th=f.seeds.map(BigInt);
  th.forEach(v=>out.push(v));
  for(let t=0;out.length<n;t=(t+1)%th.length){th[t]=BigInt(f.mul)*th[t]+BigInt(f.add);out.push(th[t]);}
  return out;
}
// The repeating part of a list, shown from the first place the list settles into it.
// Gives back nothing if the list has no short loop.
function loopOf(vals){
  const tail=vals.slice(60);let p=1,found=false;
  for(;p<=60;p++){let ok=true;for(let i=0;i+p<tail.length;i++)if(tail[i]!==tail[i+p]){ok=false;break;}if(ok){found=true;break;}}
  if(!found)return null;
  let i=vals.length-p;
  while(i>0&&vals[i-1]===vals[i-1+p])i--;
  return vals.slice(i,i+p);
}
const mod10=v=>((v%10)+10)%10;
const linkName=(f,p)=>{const a=h("a",null,f.name,p);a.href=f.href;return a;};

/* ---------- how each one is built ---------- */
(function(){
  const tb=$("#built");if(!tb)return;
  FAMS.forEach(f=>{
    const tr=h("tr",null,null,tb);linkName(f,h("th",null,null,tr));
    h("td",null,f.shape,tr);h("td",null,f.starts,tr);h("td",null,f.rule,tr);h("td",null,f.step,tr);
  });
})();

/* ---------- how each one ends ---------- */
(function(){
  const tb=$("#ends");if(!tb)return;
  const chips=(list,p)=>{const w=h("span","chips",null,p);list.forEach(d=>h("span","d c-"+CAT[d],String(d),w));return w;};
  FAMS.forEach(f=>{
    const m=members(f,400),ends=loopOf(m.map(x=>Number(x%10n))),roots=loopOf(m.map(root));
    const late=m.slice(20),odd=late.filter(x=>x&1n).length/late.length;
    const tr=h("tr",null,null,tb);linkName(f,h("th",null,null,tr));
    h("td",null,f.parity||(odd===1?"all odd":odd===0?"all even":Math.round(odd*100)+"% odd"),tr);
    const e=h("td",null,null,tr);
    if(ends&&!f.ends){chips(ends,e);if(ends.length>6)e.appendChild(document.createTextNode(" (a loop of "+ends.length+")"));}else e.textContent=f.ends||"no loop";
    const st=h("td",null,null,tr);
    if(f.stay)st.textContent=f.stay;
    else{
      const seen=new Set(m.slice(6).map(x=>Number(x%10n)));
      let stay=-1;for(let d=0;d<10;d++)if(mod10(f.mul*d+f.add)===d)stay=d; // the one last digit the rule sends back to itself
      chips([stay],st);st.appendChild(document.createTextNode(seen.has(stay)?" one thread sits on it":" never reached"));
    }
    const rt=h("td",null,null,tr);
    if(f.roots||!roots)rt.textContent=f.roots||"no loop";
    else{
      const rset=Array.from(new Set(roots)).sort((a,b)=>a-b),miss=[1,2,3,4,5,6,7,8,9].filter(d=>rset.indexOf(d)<0);
      if(!miss.length)rt.textContent="all nine";
      else{chips(roots,rt);rt.appendChild(document.createTextNode(" never "+miss.join(", ")));}
    }
  });
})();

/* ---------- how related are they ---------- */
// Each of the twelve families gets a fingerprint from its first 100,000 numbers: how often each
// digit turns up as the last digit, as the second-last digit, and as the digital root.
// The distance between two families is how much of those three charts doesn't overlap, averaged:
// 0% means identical fingerprints, 100% means nothing in common.
// Only the remainders by 100 and by 9 are needed, so the numbers are never held in full.
(function(){
  const mapEl=$("#relMap");if(!mapEl)return;
  const N=100000,NS="http://www.w3.org/2000/svg";
  const el=(n,a,p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;};
  const FIBSET=new Set();for(let x=1,y=2;x<=N+5;[x,y]=[y,x+y])FIBSET.add(x);
  const P666="1010011010",P357="0101100101";
  const T=[
    {name:"0101",pair:0,pre:[],seeds:[1],mul:4,add:1},
    {name:"1010",pair:0,pre:[],seeds:[2],mul:4,add:2},
    {name:"97s",pair:1,pre:[1,3],seeds:[7],mul:2,add:-1},
    {name:"67s",pair:1,pre:[1,3],seeds:[7],mul:2,add:-3},
    {name:"1null1s",pair:2,pre:[1],seeds:[3],mul:2,add:-1},
    {name:"null1nulls",pair:2,pre:[0],seeds:[0],mul:2,add:2},
    {name:"000111s",pair:3,pre:[],seeds:[1,3,7],mul:64,add:7},
    {name:"111000s",pair:3,pre:[],seeds:[8,24,56],mul:64,add:56},
    {name:"666s",pair:4,bit:n=>Number(P666[(n-1)%10])},
    {name:"357s",pair:4,bit:n=>Number(P357[(n-1)%10])},
    {name:"Fibonacci",pair:5,bit:n=>FIBSET.has(n)?1:0},
    {name:"Fib. mirror",pair:5,bit:n=>FIBSET.has(n)?0:1}
  ];
  // A value is kept exactly while it is small, then only as its remainder by 900 (which gives
  // both the remainder by 100 and the remainder by 9).
  const mk=v=>v>=1000000?{v:v%900,big:true}:{v:v,big:false};
  const next=(s,mul,add)=>s.big?{v:(((mul*s.v+add)%900)+900)%900,big:true}:mk(mul*s.v+add);
  function fingerprint(f){
    const L=new Array(10).fill(0),S=new Array(10).fill(0),R=new Array(10).fill(0);let odd=0,count=0;
    const see=s=>{
      count++;const m=s.v%100;L[m%10]++;if(m%2)odd++;
      if(s.big||s.v>=10)S[Math.floor(m/10)]++;
      if(s.big||s.v>0){const r=s.v%9;R[r===0?9:r]++;}
    };
    if(f.bit){let s=mk(0);for(let n=1;n<=N;n++){s=next(s,2,f.bit(n));see(s);}}
    else{
      f.pre.forEach(v=>see(mk(v)));
      const th=f.seeds.map(mk);th.forEach(see);
      for(let t=0;count<N;t=(t+1)%th.length){th[t]=next(th[t],f.mul,f.add);see(th[t]);}
    }
    const norm=a=>{const t=a.reduce((x,y)=>x+y,0);return a.map(v=>v/t);};
    return {L:norm(L),S:norm(S),R:norm(R),odd:odd/count};
  }
  T.forEach(f=>{f.fp=fingerprint(f);});
  const tv=(p,q)=>p.reduce((s,v,i)=>s+Math.abs(v-q[i]),0)/2;
  const dist=(a,b)=>(tv(a.fp.L,b.fp.L)+tv(a.fp.S,b.fp.S)+tv(a.fp.R,b.fp.R))/3;
  const n=T.length,D=T.map(a=>T.map(b=>dist(a,b)));
  const pc=d=>Math.round(d*100)+"%";

  // identity in words, read off the fingerprint
  const join=(a,w)=>a.length>1?a.slice(0,-1).join(", ")+" "+w+" "+a[a.length-1]:String(a[0]);
  T.forEach(f=>{
    // endings in order of how common they are (ties in number order), leaving out the near-zero ones
    const ends=f.fp.L.map((v,d)=>[Math.round(v*1000),d]).filter(p=>p[0]>=10).sort((p,q)=>q[0]-p[0]||p[1]-q[1]).map(p=>p[1]);
    const have=[1,2,3,4,5,6,7,8,9].filter(d=>f.fp.R[d]>=0.005),miss=[1,2,3,4,5,6,7,8,9].filter(d=>f.fp.R[d]<0.005);
    const o=f.fp.odd;
    const parity=o===1?"All odd":o===0?"All even":o>0.999?"Almost always odd":o<0.001?"Almost always even":Math.round(o*100)+"% odd";
    const roots=!miss.length?"Every digital root turns up.":have.length<=3?"Digital root is only ever "+join(have,"or")+".":"Digital root is never "+join(miss,"or")+".";
    f.words=parity+". Ends in "+join(ends,"and")+". "+roots;
  });

  /* the map: classical scaling, so families with alike fingerprints sit close together */
  (function(){
    const J=D.map((r,i)=>r.map((v,j)=>v*v));
    const rm=J.map(r=>r.reduce((x,y)=>x+y,0)/n),tm=rm.reduce((x,y)=>x+y,0)/n;
    let B=J.map((r,i)=>r.map((v,j)=>-0.5*(v-rm[i]-rm[j]+tm)));
    const axis=()=>{ // the strongest direction left in B, by repeated multiplication
      let v=B.map((r,i)=>Math.sin(i*1.7)+1.3),lam=0;
      for(let it=0;it<400;it++){
        const w=B.map(r=>r.reduce((s,x,j)=>s+x*v[j],0));
        lam=Math.sqrt(w.reduce((s,x)=>s+x*x,0));v=w.map(x=>x/lam);
      }
      B=B.map((r,i)=>r.map((x,j)=>x-lam*v[i]*v[j]));
      return v.map(x=>x*Math.sqrt(lam));
    };
    const X=axis(),Y=axis();
    const W=720,H=440,PAD=64;
    const xs=Math.max.apply(null,X.map(Math.abs)),ys=Math.max.apply(null,Y.map(Math.abs));
    const px=i=>W/2+X[i]/xs*(W/2-PAD),py=i=>H/2-Y[i]/ys*(H/2-PAD);
    mapEl.setAttribute("viewBox","0 0 "+W+" "+H);
    for(let i=0;i<n;i+=2)el("line",{x1:px(i),y1:py(i),x2:px(i+1),y2:py(i+1),"class":"rlink"},mapEl);
    T.forEach((f,i)=>{
      const kind=f.fp.odd>0.999?"rodd":f.fp.odd<0.001||f.name==="Fibonacci"?"reven":"rmix";
      const g=el("g",{"class":"rnode "+kind},mapEl);
      el("circle",{cx:px(i).toFixed(1),cy:py(i).toFixed(1),r:7},g);
      const right=px(i)<W-110;
      el("text",{x:(px(i)+(right?12:-12)).toFixed(1),y:(py(i)+4).toFixed(1),"text-anchor":right?"start":"end"},g).textContent=f.name;
      el("title",{},g).textContent=f.name+": "+f.words;
    });
    mapEl.setAttribute("aria-label","A map of the twelve families. Families whose endings are alike sit close together. The odd families gather on one side and the even ones on the other, with each family joined to its mirror by a line.");
  })();

  /* closest and furthest relative of each family */
  const tb=$("#relTable");
  T.forEach((f,i)=>{
    let near=-1,far=-1;
    for(let j=0;j<n;j++){if(j===i)continue;if(near<0||D[i][j]<D[i][near])near=j;if(far<0||D[i][j]>D[i][far])far=j;}
    const mirror=i%2?i-1:i+1,tr=h("tr",null,null,tb);
    h("th",null,f.name,tr);h("td",null,f.words,tr);
    h("td",null,T[near].name+" ("+pc(D[i][near])+")",tr);
    h("td",null,T[far].name+" ("+pc(D[i][far])+")",tr);
    h("td",null,pc(D[i][mirror]),tr);
    f.near=near;f.nearD=D[i][near];
  });
  const pairs=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push([D[i][j],i,j]);
  pairs.sort((a,b)=>a[0]-b[0]);
  const say=p=>T[p[1]].name+" and "+T[p[2]].name+" ("+pc(p[0])+")";
  $("#relClose").textContent="Most alike: "+pairs.slice(0,4).map(say).join(", ")+".";
  $("#relFar").textContent="Least alike: "+pairs.slice(-4).reverse().map(say).join(", ")+".";
  const loner=T.slice().sort((a,b)=>b.nearD-a.nearD)[0];
  $("#relLoner").textContent="The loner is "+loner.name+": even its closest relative, "+T[loner.near].name+", is "+pc(loner.nearD)+" different.";

  /* the full grid */
  const grid=$("#relGrid");
  const hr=h("tr",null,null,h("thead",null,null,grid));h("th","rl","",hr);T.forEach(f=>h("th",null,f.name.replace("Fib. mirror","mirror").replace("Fibonacci","Fib."),hr));
  const gb=h("tbody",null,null,grid);
  T.forEach((f,i)=>{
    const tr=h("tr","pB",null,gb);h("th","rl",f.name,tr);
    T.forEach((g,j)=>{
      const td=h("td",null,i===j?"":String(Math.round(D[i][j]*100)),tr);
      if(i!==j){td.style.setProperty("--k",(Math.max(0,1-D[i][j]/0.7)*70).toFixed(1)+"%");td.title=f.name+" and "+g.name+": "+pc(D[i][j])+" different";}
    });
  });

  /* what each pair makes together */
  const ub=$("#relUnions");
  for(let i=0;i<n;i+=2){
    const a=T[i],b=T[i+1],U=a.fp.L.map((v,d)=>(v+b.fp.L[d])/2);
    const have=U.map((v,d)=>[v,d]).filter(p=>p[0]>=0.005).sort((p,q)=>q[0]-p[0]);
    const missing=U.map((v,d)=>v<0.005?d:-1).filter(d=>d>=0);
    const flat=U.reduce((s,v)=>s+Math.abs(v-0.1),0)/2;
    const tr=h("tr",null,null,ub);
    h("th",null,a.name+" with "+b.name,tr);
    h("td",null,have.map(p=>p[1]+" ("+Math.round(p[0]*100)+"%)").join(", "),tr);
    h("td",null,missing.length?missing.join(", "):"none",tr);
    h("td",null,pc(flat),tr);
    h("td",null,pc(D[i][i+1]),tr);
  }
})();
})();
