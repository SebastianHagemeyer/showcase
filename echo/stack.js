// Stacking the no-echos: copies of 1010... started at every no-echo number, flipped together,
// and the no-echo numbers themselves stacked as rows. Everything is worked out here in the browser.
(function(){
"use strict";
const $=s=>document.querySelector(s);
const fmt=n=>n.toLocaleString("en-US");
const SIZES=[4,8,12,16];
// a family: every number with this many bits (a multiple of 4), half of them ones, not a multiple of 5
const pop=n=>{let c=0;while(n){c+=n&1;n>>>=1;}return c;};
const FAM={};
SIZES.forEach(L=>{const a=[];for(let n=1<<(L-1);n<(1<<L);n++)if(pop(n)*2===L&&n%5)a.push(n);FAM[L]=a;});
const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim()||"#888";
function colours(){return {fg:css("--fg"),muted:css("--muted"),line:css("--line"),bg:css("--bg"),panel:css("--panel"),even:css("--lo"),odd:css("--lg"),gold:css("--best")};}
function fit(cv,w,h){const r=window.devicePixelRatio||1;cv.width=Math.round(w*r);cv.height=Math.round(h*r);cv.style.width=w+"px";cv.style.height=h+"px";const g=cv.getContext("2d");g.setTransform(r,0,0,r,0,0);return g;}
// the stack: column c is the column two to its left, flipped if a copy starts at c
function stack(starts,hi){const S=new Set(starts),col=new Uint8Array(hi+3);for(let c=0;c<hi+3;c++)col[c]=(S.has(c)?1:0)^(c>=2?col[c-2]:0);return col;}

// ---------- 1. the first two families, copy by copy ----------
function drawCopies(){
  const cv=$("#stCopies");if(!cv)return;const C=colours();
  const starts=FAM[4].concat(FAM[8]),hi=240,lo=0;
  const W=Math.max(cv.parentNode.clientWidth,640),gut=46,cw=(W-gut-6)/(hi-lo+1);
  const rh=13,rows=starts.length,H=rows*rh+rh*3.2+30;
  const g=fit(cv,W,H);g.clearRect(0,0,W,H);
  g.font="10px "+css("--mono");g.textBaseline="middle";
  const x=c=>gut+(c-lo)*cw;
  // column guides every 20
  g.strokeStyle=C.line;g.lineWidth=1;g.fillStyle=C.muted;g.textAlign="center";
  for(let c=0;c<=hi;c+=20){g.beginPath();g.moveTo(x(c)+cw/2,4);g.lineTo(x(c)+cw/2,H-22);g.stroke();g.fillText(String(c),x(c)+cw/2,H-10);}
  starts.forEach((s,i)=>{
    const y=i*rh+4;g.fillStyle=C.muted;g.textAlign="right";g.fillText(String(s),gut-6,y+rh/2);
    g.fillStyle=s%2?C.odd:C.even;
    for(let c=s;c<=hi;c+=2)g.fillRect(x(c),y+1,Math.max(cw*0.9,1),rh-2);
  });
  const col=stack(starts,hi),y=rows*rh+4+rh*0.9;
  g.fillStyle=C.fg;g.textAlign="right";g.fillText("stack",gut-6,y+rh);
  g.strokeStyle=C.fg;g.beginPath();g.moveTo(gut,y-rh*0.45);g.lineTo(W-6,y-rh*0.45);g.stroke();
  for(let c=lo;c<=hi;c++)if(col[c]){g.fillStyle=c%2?C.odd:C.even;g.fillRect(x(c),y,Math.max(cw*0.9,1),rh*2);}
  let last=0;for(let c=0;c<=hi;c++)if(col[c])last=c;
  $("#stCopiesNote").textContent="28 copies: 9 and 12, then the 26 numbers with 8 bits from 139 to 232. Orange copies start on an even column, green on an odd one, so an orange never cancels a green. The last 1 in the stack is at column "+last+": the copy starting at 232 switches the even columns off, and from 231 on every column is 0, for ever.";
}

// ---------- 2. the stack for any choice of families, wrapped row after row ----------
let pick=new Set([4,8]);
function drawWrap(){
  const cv=$("#stWrap");if(!cv)return;const C=colours();
  const sizes=SIZES.filter(L=>pick.has(L)),starts=[].concat(...sizes.map(L=>FAM[L])).sort((a,b)=>a-b);
  const out=$("#stWrapOut");
  if(!starts.length){fit(cv,cv.parentNode.clientWidth,10);out.textContent="Pick at least one family.";return;}
  const first=starts[0],last=starts[starts.length-1],span=last-first;
  const wrap=span>5000?256:64,lo=Math.floor(first/wrap)*wrap,hi=(Math.floor((last+2)/wrap)+1)*wrap-1;
  const col=stack(starts,hi),rows=Math.ceil((hi-lo+1)/wrap);
  const W=Math.max(cv.parentNode.clientWidth,300),gut=50,cw=(W-gut-4)/wrap,ch=Math.max(cw,1.2),H=rows*ch+14;
  const g=fit(cv,W,H);g.clearRect(0,0,W,H);g.font="10px "+css("--mono");g.textBaseline="middle";g.textAlign="right";
  const labelEvery=Math.max(1,Math.ceil(13/ch));
  for(let r=0;r<rows;r++){
    const c0=lo+r*wrap,y=8+r*ch;
    if(r%labelEvery===0){g.fillStyle=C.muted;g.fillText(fmt(c0),gut-6,y+ch/2);}
    for(let k=0;k<wrap;k++){const c=c0+k;if(c>hi)break;if(col[c]){g.fillStyle=c%2?C.odd:C.even;g.fillRect(gut+k*cw,y,Math.max(cw-(cw>3?1:0),1),Math.max(ch-(ch>3?1:0),1));}}
  }
  let ev=0,od=0;starts.forEach(s=>s%2?od++:ev++);
  const tail=col[last+1]&&col[last+2];
  let lastOne=0;for(let c=0;c<=last;c++)if(col[c])lastOne=c;
  const names=sizes.map(L=>L+"-bit").join(" + ");
  out.textContent=names+": "+fmt(starts.length)+" copies, "+fmt(ev)+" starting on an even column and "+fmt(od)+" on an odd one. "+
    (tail?"Both counts are odd, so neither colour cancels out: from column "+fmt(last)+" the stack runs on as 1111 for ever.":
     "Both counts are even, so everything cancels in the end: the last 1 is at column "+fmt(lastOne)+" and the stack is 0 for ever after.")+
    " Each row is "+wrap+" columns.";
}

// ---------- 3. the numbers themselves, stacked as rows ----------
let rowsL=8;
function drawRows(){
  const cv=$("#stRows");if(!cv)return;const C=colours();
  const L=rowsL,f=FAM[L],n=f.length;
  const W=Math.min(Math.max(cv.parentNode.clientWidth,280),560),gut=58,cw=(W-gut-6)/L;
  const rh=Math.max(1.2,Math.min(cw*0.55,16,460/n)),gap=rh>3?1:0;
  const cnt=new Array(L).fill(0);let x=0;f.forEach(v=>{x^=v;for(let i=0;i<L;i++)if((v>>i)&1)cnt[i]++;});
  const H=n*rh+16+22+cw*0.7+30;const g=fit(cv,W,H);g.clearRect(0,0,W,H);
  g.font="10px "+css("--mono");g.textBaseline="middle";
  const colX=i=>gut+(L-1-i)*cw; // place i (0 = last bit) drawn with the top bit on the left
  f.forEach((v,r)=>{const y=r*rh;
    if(rh>=9){g.fillStyle=C.muted;g.textAlign="right";g.fillText(String(v),gut-6,y+rh/2);}
    for(let i=0;i<L;i++){if((v>>i)&1){g.fillStyle=C.fg;g.fillRect(colX(i)+1,y,cw-2,Math.max(rh-gap,1));}}
  });
  if(rh<9){g.fillStyle=C.muted;g.textAlign="right";g.fillText(fmt(n)+" rows",gut-6,n*rh/2);}
  let y=n*rh+8;g.strokeStyle=C.fg;g.beginPath();g.moveTo(gut,y);g.lineTo(gut+L*cw,y);g.stroke();
  y+=12;g.textAlign="center";g.fillStyle=C.muted;g.textAlign="right";g.fillText("ones",gut-6,y);g.textAlign="center";
  for(let i=0;i<L;i++){g.fillStyle=cnt[i]%2?C.gold:C.muted;g.font=(cw<26?"8px ":"10px ")+css("--mono");g.fillText(fmt(cnt[i]),colX(i)+cw/2,y);}
  g.font="10px "+css("--mono");y+=14;const bh=cw*0.7;
  g.fillStyle=C.fg;g.textAlign="right";g.fillText("flipped",gut-6,y+bh/2);
  for(let i=0;i<L;i++){if(cnt[i]%2){g.fillStyle=C.gold;g.fillRect(colX(i)+1,y,cw-2,bh);}else{g.strokeStyle=C.line;g.strokeRect(colX(i)+1.5,y+.5,cw-3,bh-1);}}
  const bits=x.toString(2).padStart(L,"0");
  $("#stRowsOut").textContent="The "+fmt(n)+" numbers with "+L+" bits, one per row, top bit on the left. Flip them all together and you get "+bits+", which is "+fmt(x)+" = ("+fmt(Math.pow(2,L))+" - 1) / 3.";
}

// ---------- the table ----------
function table(){
  const tb=$("#stRowsTbl");if(!tb)return;tb.textContent="";
  SIZES.forEach(L=>{
    const f=FAM[L];let x=0,ev=0,od=0;f.forEach(v=>{x^=v;v%2?od++:ev++;});
    const col=stack(f,f[f.length-1]+2),run=col[f[f.length-1]+1]&&col[f[f.length-1]+2];
    const tr=document.createElement("tr");
    [L+" bits",fmt(f.length),fmt(ev),fmt(od),fmt(x),x.toString(2),run?"1111 for ever, from "+fmt(f[f.length-1]):"stops"].forEach((t,i)=>{const e=document.createElement(i?"td":"th");e.textContent=t;tr.appendChild(e);});
    tb.appendChild(tr);
  });
}

function seg(box,vals,cur,label,on){
  box.textContent="";vals.forEach(v=>{const b=document.createElement("button");b.type="button";b.textContent=label(v);b.setAttribute("aria-pressed",String(cur(v)));b.addEventListener("click",()=>{on(v);[...box.children].forEach((c,i)=>c.setAttribute("aria-pressed",String(cur(vals[i]))));});box.appendChild(b);});
}
function all(){drawCopies();drawWrap();drawRows();}
function init(){
  if(!$("#stCopies"))return;
  seg($("#stPick"),SIZES,L=>pick.has(L),L=>L+" bits ("+fmt(FAM[L].length)+")",L=>{pick.has(L)?pick.delete(L):pick.add(L);drawWrap();});
  seg($("#stRowsPick"),[4,8,12],L=>L===rowsL,L=>L+" bits",L=>{rowsL=L;drawRows();});
  table();all();
  let t;window.addEventListener("resize",()=>{clearTimeout(t);t=setTimeout(all,120);});
  const mq=window.matchMedia("(prefers-color-scheme: light)");if(mq.addEventListener)mq.addEventListener("change",all);
  new MutationObserver(all).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
