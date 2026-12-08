// The No-Echo Explorer: stack a family of half-ones numbers with any keep rule, turn, order and shift.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
const of63=x=>(63*x).toFixed(1)+" of 63 ("+(100*x).toFixed(1)+"%)";
const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim()||"#888";
const CAP=4000000,COPYCAP=2000000,W48=48;
const st={L:16,keep:"five",m:3,which:"all",order:"up",flip:false,back:false,step:1,grow:0,seed:7};

// ---------- families: every L-bit number with half its bits on (cached) ----------
const HALF={};
function pop(n){n=n-((n>>>1)&0x55555555);n=(n&0x33333333)+((n>>>2)&0x33333333);return (((n+(n>>>4))&0x0F0F0F0F)*0x01010101)>>>24;}
function half(L){
  if(HALF[L])return HALF[L];
  const h=L/2,out=[];for(let n=1<<(L-1),e=2**L;n<e;n++)if(pop(n)===h)out.push(n);
  return HALF[L]=Int32Array.from(out);
}
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

// ---------- the list of rows ----------
function rowsList(){
  const L=st.L,all=half(L),R=rng(st.seed);let a=[];
  for(let i=0;i<all.length;i++){const n=all[i];
    if(st.keep==="five"&&n%5===0)continue;
    if(st.keep==="m"&&n%st.m===0)continue;
    if(st.keep==="rand"&&R()<0.2)continue;
    if(st.which==="odd"&&n%2===0)continue;
    if(st.which==="even"&&n%2===1)continue;
    a.push(n);}
  if(st.order==="down")a.reverse();
  if(st.order==="shuf")for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));const t=a[i];a[i]=a[j];a[j]=t;}
  const nums=Int32Array.from(a),pat=new Int32Array(a.length),mask=2**L-1;
  for(let i=0;i<a.length;i++){let v=a[i];if(st.flip)v=(~v)&mask;if(st.back){let r=0;for(let j=0;j<L;j++)r=r*2+((v>>j)&1);v=r;}pat[i]=v;}
  return {nums,pat};
}
function offsets(n){
  const off=[];let o=0,s=st.step;
  for(let k=0;k<n;k++){if(o+st.L>CAP)break;off.push(o);o+=s;s+=st.grow;}
  return off;
}

// ---------- state worked out from the controls ----------
let RS=null,OFF=null,COL=null,USED=0;
function compute(){
  RS=rowsList();OFF=offsets(RS.pat.length);USED=OFF.length;const L=st.L;
  const len=USED?OFF[USED-1]+L:0;COL=new Uint8Array(len);
  for(let k=0;k<USED;k++){const v=RS.pat[k],o=OFF[k];for(let j=0;j<L;j++)if((v>>(L-1-j))&1)COL[o+j]^=1;}
}

// ---------- controls ----------
function seg(box,vals,key,label,after){
  box.textContent="";vals.forEach(v=>{const b=document.createElement("button");b.type="button";b.textContent=label(v);
    b.addEventListener("click",()=>{st[key]=v;sync();run();if(after)after();});b.dataset.v=String(v);box.appendChild(b);});
}
seg($("cL"),[4,8,12,16,20,24],"L",v=>v+" bits");
seg($("cK"),["five","all","m","rand"],"keep",v=>({five:"no-echo (5s out)",all:"every half-ones",m:"another rule",rand:"a random fifth out"})[v]);
seg($("cW"),["all","odd","even"],"which",v=>({all:"all",odd:"odd only",even:"even only"})[v]);
seg($("cO"),["up","down","shuf"],"order",v=>({up:"small to big",down:"big to small",shuf:"shuffled"})[v]);
function sync(){
  [["cL","L"],["cK","keep"],["cW","which"],["cO","order"]].forEach(([id,k])=>[...$(id).children].forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===String(st[k])))));
  $("cMw").hidden=st.keep!=="m";$("cShufw").hidden=!(st.order==="shuf"||st.keep==="rand");
  $("cF").checked=st.flip;$("cB").checked=st.back;$("cS").value=st.step;$("cG").value=st.grow;$("cM").value=st.m;
  const o=[];let x=0,s=st.step;for(let k=0;k<6;k++){o.push(x);x+=s;s+=st.grow;}
  $("cOffs").textContent="rows start at "+o.join(", ")+"...";
}
const clampIn=(el,lo,hi)=>{let v=Math.round(+el.value);if(!isFinite(v))v=lo;return Math.max(lo,Math.min(hi,v));};
$("cM").addEventListener("change",()=>{st.m=clampIn($("cM"),2,99);sync();run();});
$("cS").addEventListener("change",()=>{st.step=clampIn($("cS"),0,64);sync();run();});
$("cG").addEventListener("change",()=>{st.grow=clampIn($("cG"),0,8);sync();run();});
$("cF").addEventListener("change",()=>{st.flip=$("cF").checked;run();});
$("cB").addEventListener("change",()=>{st.back=$("cB").checked;run();});
$("cShuf").addEventListener("click",()=>{st.seed=Math.floor(Math.random()*1e9);run();});
const PRESETS=[
  ["The plain stack",{L:16,keep:"five",which:"all",order:"up",flip:false,back:false,step:0,grow:0}],
  ["Odd ones only",{L:16,keep:"five",which:"odd",order:"up",flip:false,back:false,step:0,grow:0}],
  ["Odd ones, flipped",{L:16,keep:"five",which:"odd",order:"up",flip:true,back:false,step:0,grow:0}],
  ["Staircase",{L:16,keep:"five",which:"all",order:"up",flip:false,back:false,step:1,grow:0}],
  ["Staircase, keep every half-ones",{L:16,keep:"all",which:"all",order:"up",flip:false,back:false,step:1,grow:0}],
  ["Staircase, random fifth out",{L:16,keep:"rand",which:"all",order:"up",flip:false,back:false,step:1,grow:0}],
  ["Staircase, shuffled",{L:16,keep:"five",which:"all",order:"shuf",flip:false,back:false,step:1,grow:0}],
  ["Step 2",{L:16,keep:"five",which:"all",order:"up",flip:false,back:false,step:2,grow:0}],
  ["Growing step 0, 1, 3, 6...",{L:12,keep:"five",which:"all",order:"up",flip:false,back:false,step:1,grow:1}],
  ["Rows end to end",{L:12,keep:"five",which:"all",order:"up",flip:false,back:false,step:12,grow:0}]];
PRESETS.forEach(([name,p])=>{const b=document.createElement("button");b.type="button";b.textContent=name;b.addEventListener("click",()=>{Object.assign(st,p);sync();run();});$("presets").appendChild(b);});

// ---------- the rows picture ----------
function drawRows(){
  const cv=$("rows"),L=st.L,want=+$("rN").value,R=Math.min(want,USED);let px=+$("rPx").value;
  $("rNv").textContent=fmt(R)+" of "+fmt(USED)+" rows";
  const cols=R?OFF[R-1]+L:L,MAXW=16000,MAXH=16000;
  while(px>1&&(cols*px>MAXW||(R+2)*px>MAXH))px--;
  $("rPxv").textContent=px+" px";
  const shown=Math.min(cols,Math.floor(MAXW/px)),W=Math.max(shown*px,1),H=(R+2)*px;
  cv.width=W;cv.height=H;cv.style.width=W+"px";cv.style.height=H+"px";
  const g=cv.getContext("2d"),lo=css("--lo"),lg=css("--lg"),pan=css("--bg");
  g.fillStyle=pan;g.fillRect(0,0,W,H);
  for(let k=0;k<R;k++){const v=RS.pat[k],o=OFF[k];for(let j=0;j<L;j++){const x=o+j;if(x>=shown)break;g.fillStyle=(v>>(L-1-j))&1?lo:"#000";g.fillRect(x*px,k*px,px,px);}}
  for(let x=0;x<shown;x++){g.fillStyle=COL[x]?lg:"#000";g.fillRect(x*px,(R+1)*px,px,px);}
  cv._px=px;cv._R=R;cv._shown=shown;
}
$("rN").addEventListener("input",drawRows);$("rPx").addEventListener("input",drawRows);
$("rows").addEventListener("mousemove",e=>{
  const cv=$("rows"),r=cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/cv._px),y=Math.floor((e.clientY-r.top)/cv._px),L=st.L,out=$("rowsOut");
  if(y<cv._R){const v=RS.pat[y],n=RS.nums[y];
    out.textContent="Row "+fmt(y+1)+": "+fmt(n)+" = "+n.toString(2)+(v!==n?", turned to "+v.toString(2).padStart(L,"0"):"")+", starting at place "+fmt(OFF[y])+".";}
  else if(y===cv._R+1&&x<COL.length){let c=0;for(let k=0;k<USED&&OFF[k]<=x;k++)if(OFF[k]+L>x)c++;
    out.textContent="Stack, place "+fmt(x)+": "+(COL[x]?"on":"off")+" ("+fmt(c)+" rows reach this place).";}
});

// ---------- the stack: numbers, bits, copies ----------
const PAS=new Set();for(let n=4;n<=40;n++){let c=1;for(let k=1;k<n-1;k++){c=c*(n-k+1)/k;if(k>=2)PAS.add(Math.round(c));}}
function isPas(g){return PAS.has(g)||(st.step>1&&g%st.step===0&&PAS.has(g/st.step));}
function copies(){
  const n=Math.min(COL.length,COPYCAP);if(n<W48+1)return null;
  let size=1;while(size<2*n)size*=2;const kLo=new Uint32Array(size),kHi=new Int32Array(size).fill(-1),pos=new Int32Array(size),mask=size-1;
  let lo=0,hi=0,seen=0,tot=0;const gaps=new Map();
  for(let p=0;p<n;p++){hi=((hi<<1)|(lo>>>31))&0xFFFF;lo=((lo<<1)|COL[p])>>>0;if(p<W48-1)continue;if((lo===0&&hi===0)||(lo===0xFFFFFFFF&&hi===0xFFFF))continue;tot++;
    let h=(Math.imul(lo^(hi*0x9E37),0x85EBCA6B)^hi)>>>0;h=(h^(h>>>13))&mask;
    while(kHi[h]!==-1&&!(kHi[h]===hi&&kLo[h]===lo))h=(h+1)&mask;
    if(kHi[h]!==-1){seen++;const g=p-pos[h];gaps.set(g,(gaps.get(g)||0)+1);}else{kHi[h]=hi;kLo[h]=lo;}
    pos[h]=p;}
  return {seen,tot,gaps:[...gaps.entries()].sort((a,b)=>b[1]-a[1]).slice(0,12),n};
}
let job=0;
async function shrink(){
  if(!window.CompressionStream||!COL.length)return null;
  const bytes=new Uint8Array(Math.ceil(COL.length/8));for(let i=0;i<COL.length;i++)if(COL[i])bytes[i>>3]|=128>>(i&7);
  const s=new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  const out=await new Response(s).arrayBuffer();return out.byteLength/bytes.length;
}
function stat(label,val,sub){const d=document.createElement("div");d.className="stat";d.innerHTML="<b></b><small></small>";d.firstChild.textContent=val;d.lastChild.textContent=label+(sub?", "+sub:"");return d;}
function period(){const n=COL.length;for(let p=1;p<=Math.min(64,n/2);p++){let ok=true;for(let i=p;i<n;i++)if(COL[i]!==COL[i-p]){ok=false;break;}if(ok)return p;}return 0;}
function drawStack(){
  const my=++job,box=$("stats"),total=RS.pat.length;box.textContent="";
  let ones=0;for(let i=0;i<COL.length;i++)ones+=COL[i];
  box.appendChild(stat("numbers stacked",fmt(USED),USED<total?"of "+fmt(total)+" (the rest would run past 4,000,000 places)":"the whole list"));
  box.appendChild(stat("places long",fmt(COL.length)));
  box.appendChild(stat("places on",COL.length?of63(ones/COL.length):"-"));
  const sh=stat("shrinks to","...","after deflate; coin flips stay at 100%");box.appendChild(sh);
  const cp=copies();box.appendChild(stat("already seen",cp&&cp.tot?of63(cp.seen/cp.tot):"-","48-place stretches that appeared earlier"));
  shrink().then(r=>{if(my!==job)return;sh.firstChild.textContent=r==null||COL.length<512?"-":(100*Math.min(r,1)).toFixed(0)+"%";});
  // the bits themselves, when short
  const b=$("bits");b.textContent="";
  if(COL.length<=160){for(let i=0;i<COL.length;i++){const s=document.createElement("span");s.textContent=COL[i];if(COL[i])s.className="on";b.appendChild(s);}
    const p=period(),z=ones===0;b.appendChild(document.createTextNode(z?"   (all 0: everything cancelled)":p&&p<COL.length?"   (repeats every "+p+" places)":""));}
  else b.textContent="Too long to print: "+fmt(COL.length)+" places. Starts "+[...COL.slice(0,48)].join("")+"...";
  const gb=$("gaps");gb.textContent="";
  if(cp&&cp.gaps.length){cp.gaps.forEach(([g,c])=>{const s=document.createElement("span");s.textContent=fmt(g)+" back ×"+fmt(c);if(isPas(g))s.className="pas";gb.appendChild(s);});
    $("gapnote").textContent="The most common distances back to the nearest copy"+(cp.n<COL.length?" (first "+fmt(cp.n)+" places)":"")+". Green ones are Pascal's-triangle numbers"+(st.step>1?" (or a Pascal number times the step)":"")+".";}
  else $("gapnote").textContent=cp?"No 48-place stretch appears twice.":"Too short to look for copies.";
}

// ---------- the wrapped picture ----------
function drawWrap(){
  const cv=$("wrap"),w=+$("wWn").value,px=+$("wPx").value;$("wPxv").textContent=px+" px";
  const lines=Math.max(1,Math.ceil(COL.length/w)),maxLines=Math.min(lines,Math.floor(16000/px)),W=w*px,H=maxLines*px;
  cv.width=W;cv.height=H;cv.style.width=W+"px";cv.style.height=H+"px";
  const g=cv.getContext("2d"),img=g.createImageData(W,H),d=img.data;
  const hex=s=>{const m=s.replace("#","");return [parseInt(m.slice(0,2),16),parseInt(m.slice(2,4),16),parseInt(m.slice(4,6),16)];};
  const on=hex(css("--lo")),off=[0,0,0],bg=hex(css("--bg"));
  for(let y=0;y<H;y++){const line=Math.floor(y/px);for(let x=0;x<W;x++){const i=line*w+Math.floor(x/px),c=i<COL.length?(COL[i]?on:off):bg,q=4*(y*W+x);d[q]=c[0];d[q+1]=c[1];d[q+2]=c[2];d[q+3]=255;}}
  g.putImageData(img,0,0);cv._px=px;cv._w=w;
  $("wrapOut").textContent=fmt(lines)+" lines of "+fmt(w)+(maxLines<lines?", the first "+fmt(maxLines)+" drawn":"")+". Point at the picture.";
}
function setW(v){v=Math.max(8,Math.min(4096,Math.round(v)||256));$("wWn").value=v;$("wW").value=Math.min(v,1024);drawWrap();}
$("wW").addEventListener("input",()=>setW(+$("wW").value));$("wWn").addEventListener("change",()=>setW(+$("wWn").value));$("wPx").addEventListener("input",drawWrap);
$("wrap").addEventListener("mousemove",e=>{const cv=$("wrap"),r=cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/cv._px),y=Math.floor((e.clientY-r.top)/cv._px),i=y*cv._w+x;
  if(i<COL.length)$("wrapOut").textContent="Place "+fmt(i)+" (line "+fmt(y+1)+", across "+fmt(x)+"): "+(COL[i]?"on":"off")+".";});

// ---------- run ----------
function summary(){
  const k={five:"no-echo numbers",all:"numbers with half their bits on",m:"half-ones numbers, multiples of "+st.m+" out",rand:"half-ones numbers, a random fifth out"}[st.keep];
  const w={all:"",odd:", odd only",even:", even only"}[st.which],o={up:"small to big",down:"big to small",shuf:"shuffled"}[st.order];
  const t=(st.flip?", flipped":"")+(st.back?", backwards":"");
  $("sum").textContent=fmt(RS.pat.length)+" "+st.L+"-bit "+k+w+", "+o+t+". Step "+st.step+(st.grow?", growing by "+st.grow:"")+".";
}
function run(){compute();summary();drawRows();drawStack();drawWrap();}
sync();run();
if(window.matchMedia)window.matchMedia("(prefers-color-scheme: light)").addEventListener("change",()=>{drawRows();drawWrap();});
})();
