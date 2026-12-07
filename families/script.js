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

// Every family on the site, as data. pre: numbers given outright. seeds: the start of each thread.
// Then each thread follows "times mul, plus add". Everything in the tables below is worked out from this.
const FAMS=[
  {name:"0101",href:"../1010/",shape:"10101...01",starts:"1, 5, 21, 85",rule:"times 4, plus 1",step:"2 bits",pre:[],seeds:[1],mul:4,add:1},
  {name:"1010",href:"../1010/",shape:"10101...10",starts:"2, 10, 42, 170",rule:"times 4, plus 2",step:"2 bits",pre:[],seeds:[2],mul:4,add:2},
  {name:"97s",href:"../67/",shape:"11000...01",starts:"13, 25, 49, 97",rule:"times 2, take away 1",step:"1 bit",pre:[1,3],seeds:[7],mul:2,add:-1},
  {name:"67s",href:"../67/",shape:"10000...11",starts:"11, 19, 35, 67",rule:"times 2, take away 3",step:"1 bit",pre:[1,3],seeds:[7],mul:2,add:-3},
  {name:"1null1s",href:"../101/",shape:"10000...01",starts:"5, 9, 17, 33",rule:"times 2, take away 1",step:"1 bit",pre:[1],seeds:[3],mul:2,add:-1},
  {name:"null1nulls",href:"../101/",shape:"01111...10",starts:"2, 6, 14, 30",rule:"times 2, plus 2",step:"1 bit",pre:[0],seeds:[0],mul:2,add:2},
  {name:"000111s",href:"../111000/",shape:"...111000111",starts:"1, 3, 7, 71, 199, 455",rule:"three threads, each times 64, plus 7",step:"6 bits a thread",pre:[],seeds:[1,3,7],mul:64,add:7},
  {name:"111000s",href:"../111000/",shape:"...000111000",starts:"8, 24, 56, 568",rule:"three threads, each times 64, plus 56",step:"6 bits a thread",pre:[],seeds:[8,24,56],mul:64,add:56}
];
const root=n=>n===0n?0:Number((n-1n)%9n)+1;
// The first n numbers of a family, threads taken in turn.
function members(f,n){
  const out=f.pre.map(BigInt),th=f.seeds.map(BigInt);
  th.forEach(v=>out.push(v));
  for(let t=0;out.length<n;t=(t+1)%th.length){th[t]=BigInt(f.mul)*th[t]+BigInt(f.add);out.push(th[t]);}
  return out;
}
// The repeating part of a list. The loop length is read from well past the start, then the loop
// is shown from the first place the list settles into it.
function loopOf(vals){
  const tail=vals.slice(30);let p=1;
  for(;p<40;p++){let ok=true;for(let i=0;i+p<tail.length;i++)if(tail[i]!==tail[i+p]){ok=false;break;}if(ok)break;}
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
    const m=members(f,140),ends=loopOf(m.map(x=>Number(x%10n))),roots=loopOf(m.map(root));
    const seen=new Set(m.slice(6).map(x=>Number(x%10n)));
    let stay=-1;for(let d=0;d<10;d++)if(mod10(f.mul*d+f.add)===d)stay=d; // the one last digit the rule sends back to itself
    const tr=h("tr",null,null,tb);linkName(f,h("th",null,null,tr));
    h("td",null,Number(m[m.length-1]%2n)?"all odd":"all even",tr);
    chips(ends,h("td",null,null,tr));
    const st=h("td",null,null,tr);chips([stay],st);st.appendChild(document.createTextNode(seen.has(stay)?" one thread sits on it":" never reached"));
    const rset=Array.from(new Set(roots)).sort((a,b)=>a-b),miss=[1,2,3,4,5,6,7,8,9].filter(d=>rset.indexOf(d)<0);
    const rt=h("td",null,null,tr);
    if(!miss.length)rt.textContent="all nine";
    else{chips(roots,rt);rt.appendChild(document.createTextNode(" never "+miss.join(", ")));}
  });
})();

/* ---------- how far in the pattern carries ---------- */
// The gap between the most and least common digit at each of the last nine places, in percentage
// points. Worked out exactly ahead of time by tools/places_deep.py.
(function(){
  const tb=$("#deep");if(!tb)return;
  const DEEP=[["0101",[50,20,0,0.8,0,0.032,0,0.00128,0]],["1010",[50,0,4,0,0.16,0,0.0064,0,0.000256]],
    ["97s",[25,0,0,0,0,0,0,0,0]],["67s",[25,10,0,0,0,0,0,0,0]],["1null1s",[25,0,0,0,0,0,0,0,0]],["null1nulls",[25,0,0,0,0,0,0,0,0]],
    ["000111s",[33.3333333,16.6666667,0,1.6,0,0,0.0085333,0.0021333,0]],["111000s",[33.3333333,16.6666667,0,1.0666667,0.2666667,0,0.0128,0,0]]];
  const hr=h("tr",null,null,h("thead",null,null,tb));h("th","rl","place from the end",hr);
  for(let i=1;i<=9;i++)h("th",null,String(i),hr);
  const body=h("tbody",null,null,tb);
  DEEP.forEach((r,ri)=>{
    const tr=h("tr",ri%2?"pB":"pA",null,body);h("th","rl",r[0],tr);
    r[1].forEach(v=>{
      const td=h("td",null,v===0?"0":String(v>=1?Number(v.toFixed(2)):Number(v.toPrecision(3))),tr);
      if(v>0)td.style.setProperty("--k",Math.max(8,Math.min(70,(Math.log10(v)+4)/6*70)).toFixed(1)+"%");
    });
  });
})();
})();
