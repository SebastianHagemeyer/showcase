// Write in the Prime Projections: a 5 x 5 alphabet found in the picture, letter by letter.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const L=LT.letters,ABC=Object.keys(L).sort();

/* ---- the colour rule, square by square ---- */
function divs(n){const s=[],b=[];for(let i=1;i*i<=n;i++)if(n%i===0){s.push(i);if(i*i!==n)b.push(n/i);}return s.concat(b.reverse());}
function green(n,k){if(k>=n-1)return 0;const A=divs(n),C=divs(k);for(let i=1;i<A.length-1;i++){const a=A[i];for(const c of C){if(c>=a)break;if(c*n>a*k)return 1;}}return 0;}

function css(k){return getComputedStyle(document.documentElement).getPropertyValue(k).trim();}
function fade(hex,t){const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex),p=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(css("--panel"));if(!m||!p)return hex;
  const v=[1,2,3].map(i=>Math.round(parseInt(p[i],16)+(parseInt(m[i],16)-parseInt(p[i],16))*t));return `rgb(${v[0]},${v[1]},${v[2]})`;}
function canvas(parent,px,label){const cv=h("canvas",null,null,parent);const r=Math.min(window.devicePixelRatio||1,2);cv.width=px*r;cv.height=px*r;cv.setAttribute("aria-label",label);
  const g=cv.getContext("2d");g.setTransform(r,0,0,r,0,0);return g;}
const fan=(t,c)=>(Math.atan((t+2)/(c+2))*180/Math.PI).toFixed(2)+"°";
const wallTxt=m=>m?`${m-1}/${m}`:"none";

/* a real copy: the 7 x 7 window (letter + border) and one square of context, from the numbers */
function drawCopy(g,top,c,px){const n=9,s=px/n;const G=css("--lg"),O=css("--lo");
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=green(top-2+i,c-2+j),inw=i>=1&&i<8&&j>=1&&j<8;
    g.fillStyle=inw?(v?G:O):fade(v?G:O,0.35);g.fillRect(j*s,i*s,s-0.6,s-0.6);}}
function drawPattern(g,rows,ink,px){const s=px/7,G=css("--lg"),O=css("--lo");
  for(let i=0;i<7;i++)for(let j=0;j<7;j++){let v=(i>=1&&i<=5&&j>=1&&j<=5)?+rows[i-1][j-1]:0;if(!ink)v=1-v;g.fillStyle=v?G:O;g.fillRect(j*s,i*s,s-1,s-1);}}

/* ---- write a word ---- */
let INK="best";const pick={};
function choose(ch){const d=L[ch];if(INK==="g")return ["g",1];if(INK==="o")return ["o",0];
  return d.g.perfect>=d.o.perfect?["g",1]:["o",0];}
function word(){const box=$("word");box.textContent="";const w=$("w").value.toUpperCase();let n=0,miss=[];
  for(const ch of w){
    if(ch===" "){h("div","lcard gap",null,box);continue;}
    if(!L[ch])continue;n++;
    const [key,ink]=choose(ch),d=L[ch][key],card=h("div","lcard",null,box);h("b",null,ch,card);
    const g=canvas(card,126,`The letter ${ch} found in the picture`);
    if(d.copies.length){const i=(pick[ch+key]||0)%d.copies.length,[t,c]=d.copies[i];drawCopy(g,t,c,126);
      h("small",null,`${ink?"green on orange":"orange on green"} · ring ${fmt(t)}, square ${fmt(c)}, ${fan(t,c)}`,card);
      const a=h("a",null,"open in the explorer",card);a.href=`../explorer/#n=${t+2}&k=${c+2}&z=5`;
      if(d.copies.length>1){const b=h("button",null,`another (${i+1} of ${d.copies.length}${d.perfect>d.copies.length?"+":""})`,card);b.type="button";
        b.addEventListener("click",()=>{pick[ch+key]=(pick[ch+key]||0)+1;word();});}}
    else{if(d.nearest.length){const [t,c,dd,cl]=d.nearest[0];drawCopy(g,t,c,126);
        h("small",null,`no perfect copy in this colour yet; nearest: ${dd} shape and ${24-cl} border squares off · ring ${fmt(t)}, ${fan(t,c)}`,card);
        const a=h("a",null,"open in the explorer",card);a.href=`../explorer/#n=${t+2}&k=${c+2}&z=5`;}
      else{drawPattern(g,L[ch].rows,ink,126);h("small",null,"not found in this colour yet",card);}
      miss.push(ch);}}
  $("wsay").textContent=n?`${n} letters. Each picture is the real picture at that ring and square: the letter, its border, and one faded square of context around it.`+(miss.length?` Not found perfect in this colour: ${miss.join(", ")}. Try the other colours.`:""):"Type some letters.";}
[["best","best colour for each letter"],["g","green on orange"],["o","orange on green"]].forEach(([m,t])=>{const b=h("button",null,t,$("inks"));b.type="button";b.setAttribute("aria-pressed",String(m===INK));
  b.addEventListener("click",()=>{INK=m;Array.from($("inks").children).forEach(c=>c.setAttribute("aria-pressed",String(c===b)));word();});});
$("w").addEventListener("input",word);

/* ---- the alphabet ---- */
function alpha(){const box=$("alpha");box.textContent="";
  for(const ch of ABC){const d=L[ch],ink=d.g.perfect>=d.o.perfect?1:0,card=h("div","acard",null,box);h("b",null,ch,card);
    drawPattern(canvas(card,84,`The letter ${ch} as a 5 by 5 shape`),d.rows,ink,84);
    h("small",null,`green on orange ${fmt(d.g.perfect)} · wall ${wallTxt(d.g.wall)}`,card);
    h("small",null,`orange on green ${fmt(d.o.perfect)} · wall ${wallTxt(d.o.wall)}`,card);}
  const tot=ch=>L[ch].g.perfect+L[ch].o.perfect;const s=ABC.slice().sort((a,b)=>tot(b)-tot(a));
  $("h-easy").textContent=s[0];$("h-hard").textContent=s[s.length-1];
  document.querySelectorAll(".upto").forEach(e=>e.textContent=fmt(LT.upto));
  $("foot").textContent=`The letters were searched on the graphics card in every ring from 1 to ${fmt(LT.upto)}, from half-way along each ring to the corner, and each copy is drawn here from the divisor test itself, not from stored pictures. A perfect copy means the 25 letter squares and all 24 border squares are exactly right. Up to 40 copies are kept for each letter. Data: tools/letters.py. None of this has been reviewed by a mathematician.`;}

function all(){word();alpha();}
all();
matchMedia("(prefers-color-scheme: light)").addEventListener("change",all);
})();
