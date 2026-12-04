// The Tilt From Outside: the seesaw's tilt as two halves of a binary string, and every number as a point in a square.
(function(){
"use strict";
const $=id=>document.getElementById(id),NS="http://www.w3.org/2000/svg";
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function sv(tag,attrs,txt,p){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const of63=p=>(63*p).toFixed(1)+" of 63 ("+(100*p).toFixed(1)+"%)";
const cssv=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const isPrime=n=>{if(n<2)return false;if(n%2===0)return n===2;for(let d=3;d*d<=n;d+=2)if(n%d===0)return false;return true;};
// the seesaw's own rule: pad to an even count of bits, fold at the middle, places 3, 9, 27 outward, right adds and left takes away
function seesaw(n){let b=n.toString(2);if(b.length%2)b="0"+b;const k=b.length/2;let t=0;for(let i=0;i<k;i++)t+=((b[k+i]==="1"?1:0)-(b[k-1-i]==="1"?1:0))*Math.pow(3,i+1);return t;}
// the same thing as two halves
function halves(n){let b=n.toString(2);if(b.length%2)b="0"+b;const k=b.length/2;return {k:k,L:b.slice(0,k),R:b.slice(k),Rr:b.slice(k).split("").reverse().join("")};}
const base3=s=>{let t=0;for(let i=0;i<s.length;i++)t=t*3+(s[i]==="1"?1:0);return t;};
const tiltOf=n=>{const x=halves(n);return 3*(base3(x.Rr)-base3(x.L));};
let CUR=379;

/* ---------- one number, step by step ---------- */
function tiles(host,s,cls,places){for(let i=0;i<s.length;i++){const t=h("div","tile "+cls+(s[i]==="1"?" lit":" off"),null,host);h("span","sg","",t);h("div","dg",s[i],t);h("span","pv",places?String(Math.pow(3,s.length-1-i)):"",t);}}
function cut(host){const c=h("div","tile cut",null,host);h("i",null,null,c);}
const sumText=s=>{const parts=[];for(let i=0;i<s.length;i++)if(s[i]==="1")parts.push(Math.pow(3,s.length-1-i));return parts.length?parts.join(" + "):"0";};
function drawSteps(){
  const n=CUR,x=halves(n),raw=n.toString(2),a=base3(x.L),b=base3(x.Rr),t=3*(b-a),la=parseInt(x.L,2),rb=parseInt(x.Rr,2);
  ["s1","s2","s3"].forEach(id=>$(id).textContent="");
  tiles($("s1"),x.L,"l");cut($("s1"));tiles($("s1"),x.R,"r");
  $("s1t").textContent=fmt(n)+" is "+raw+" in binary"+(raw.length%2?", which has an odd count of bits, so a 0 goes in front":"")+". The left half is "+x.L+" and the right half is "+x.R+".";
  tiles($("s2"),x.L,"l");cut($("s2"));tiles($("s2"),x.Rr,"r");
  $("s2t").textContent=x.R===x.Rr?"The right half "+x.R+" reads the same both ways, so turning it round changes nothing.":"The right half "+x.R+" turned round is "+x.Rr+". The left half stays as it is.";
  tiles($("s3"),x.L,"l",true);cut($("s3"));tiles($("s3"),x.Rr,"r",true);
  $("s3t").textContent="Left: "+sumText(x.L)+" = "+a+". Right: "+sumText(x.Rr)+" = "+b+". These are base-3 places, but only ever holding a 0 or a 1.";
  const s=$("saw"),ang=t>0?9:t<0?-9:0;s.textContent="";
  const g=sv("g",{transform:"rotate("+ang+" 200 92)"},null,s);
  sv("line",{"class":"plank",x1:50,x2:350,y1:92,y2:92},null,g);
  sv("circle",{"class":"lw",cx:70,cy:70,r:20},null,g);sv("text",{x:70,y:75},String(a),g);
  sv("circle",{"class":"rw",cx:330,cy:70,r:20},null,g);sv("text",{x:330,y:75},String(b),g);
  sv("path",{"class":"piv",d:"M182 140 L200 96 L218 140 z"},null,s);
  $("s4t").textContent="Tilt = 3 \u00D7 ("+b+" - "+a+") = "+t+". "+(t===0?"The two halves match, so it balances.":"As ordinary numbers the halves are "+la+" on the left and "+rb+" on the right. The "+(t>0?"right":"left")+" one is bigger, so it tips "+(t>0?"right":"left")+".");
}
function setNum(n,quiet){CUR=n;if(!quiet)$("num").value=String(n);drawSteps();drawFlat();markSquare();}
$("num").addEventListener("input",()=>{const raw=String($("num").value).replace(/[^\d]/g,"");if(raw.length&&raw.length<=9&&+raw>0)setNum(+raw,true);});
[379,13,30,33,21,87,97,255,1000,2026,4095].forEach(q=>{const b=h("button",null,String(q),$("quick"));b.type="button";b.onclick=()=>setNum(q);});
(function(){let ok=true,same=true;for(let n=1;n<65536;n++){const t=tiltOf(n);if(t!==seesaw(n))ok=false;const x=halves(n),d=parseInt(x.Rr,2)-parseInt(x.L,2);if(Math.sign(d)!==Math.sign(t))same=false;}
  $("checkline").textContent="The seesaw page folds the string and gives places 3, 9, 27 going outward from the middle. Cutting it in half and turning the right half round lines both halves up the same way, so each is an ordinary base-3 reading. "+
    (ok&&same?"Checked just now in your browser on every number below 65,536: the two rules give the same tilt every time, and the tip always goes to the bigger half.":"Checked below 65,536, with exceptions.");})();

/* ---------- every number as a point ---------- */
const S={k:5,mode:"way",prime:false,rev:true,m3:false,m5:false,m7:false};
const revk=(B,k)=>{let r=0;for(let i=0;i<k;i++)if(B&(1<<i))r|=1<<(k-1-i);return r;};
const hex=c=>{c=c.replace("#","");if(c.length===3)c=c.split("").map(x=>x+x).join("");return [0,2,4].map(i=>parseInt(c.substr(i,2),16));};
const mix=(a,b,t)=>"rgb("+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(",")+")";
function numAt(x,y){const k=S.k;return x*(1<<k)+(S.rev?revk(y,k):y);}       // x = left half, y = the row, counted from the bottom
function inSquare(n){return n.toString(2).length>2*S.k-2;}                 // numbers of 2k or 2k - 1 bits live in this square
function drawSquare(){
  const cv=$("sq"),k=S.k,N=1<<k,px=Math.max(1,Math.floor(768/N)),g=cv.getContext("2d",{willReadFrequently:true});cv.width=cv.height=N*px;
  const P=hex(cssv("--panel")),G=hex(cssv("--lg")),O=hex(cssv("--lo")),F=cssv("--fg"),E=cssv("--edge"),line=cssv("--line"),maxT=3*(Math.pow(3,k)-1)/2;
  g.fillStyle=line;g.fillRect(0,0,cv.width,cv.height);
  let right=0,left=0,bal=0,pr=0,pl=0,oR=0,oL=0;
  for(let x=0;x<N;x++)for(let y=0;y<N;y++){const n=numAt(x,y);if(n<1||!inSquare(n))continue;
    const t=seesaw(n),X=x*px,Y=(N-1-y)*px;let col;
    if(S.m3&&n%3===0)col=E;else if(S.m5&&n%5===0)col="#3b9fd8";else if(S.m7&&n%7===0)col="#8a6fd8";
    else if(S.m3||S.m5||S.m7)col=cssv("--panel");else if(t===0)col=F;else{const s=S.mode==="far"?0.18+0.82*Math.pow(Math.abs(t)/maxT,0.6):0.55;col=mix(P,t>0?G:O,s);}
    g.fillStyle=col;g.fillRect(X,Y,px,px);
    if(n.toString(2).length===2*k){if(t>0)right++;else if(t<0)left++;else bal++;if(n%2){if(t>0)oR++;else if(t<0)oL++;}}
    if(S.prime&&isPrime(n)){g.fillStyle=F;const r=Math.max(1,Math.round(px*0.5)),o=Math.floor((px-r)/2);g.fillRect(X+o,Y+o,r,r);}
    if(isPrime(n)&&n.toString(2).length===2*k){if(t>0)pr++;else if(t<0)pl++;}}
  $("axmid").textContent="left half "+(N/2)+": numbers of "+(2*k)+" bits start here";$("axmax").textContent=String(N-1);
  $("splitline").textContent="Of the "+fmt(N*N/2)+" numbers with exactly "+(2*k)+" bits, "+fmt(bal)+" balance (the diagonal), "+fmt(right)+" tip right and "+fmt(left)+" tip left. It isn't an even split, because a number of exactly "+(2*k)+" bits has a left half that starts with 1, and the right half only matches that when the number is odd. Among the odd ones it is even: "+fmt(oR)+" tip right and "+fmt(oL)+" tip left.";
  $("primeline").textContent="Among the primes with exactly "+(2*k)+" bits, "+fmt(pr)+" tip right and "+fmt(pl)+" tip left"+(pr+pl?": "+of63(pr/(pr+pl))+" right":"")+". Odd numbers of that size split evenly, and the primes follow them.";
  markSquare(true);
  [["ksize",S.k],["kmode",S.mode]].forEach(p=>[...$(p[0]).children].forEach(c=>c.setAttribute("aria-pressed",String(c.dataset.v===String(p[1])))));
}
let snap=null;
function markSquare(fresh){
  const cv=$("sq"),g=cv.getContext("2d",{willReadFrequently:true}),k=S.k,N=1<<k,px=cv.width/N;
  if(fresh||!snap)snap=g.getImageData(0,0,cv.width,cv.height);else g.putImageData(snap,0,0);
  const b=CUR.toString(2).length;
  if(b<=2*k&&b>2*k-2){const x=CUR>>k,low=CUR&(N-1),y=S.rev?revk(low,k):low,X=x*px,Y=(N-1-y)*px;
    g.strokeStyle=cssv("--fg");g.lineWidth=2;g.beginPath();g.moveTo(X+px/2,0);g.lineTo(X+px/2,cv.height);g.moveTo(0,Y+px/2);g.lineTo(cv.width,Y+px/2);g.stroke();
    $("sqout").textContent=describe(CUR)+" It's marked with the cross.";}
  else $("sqout").textContent=fmt(CUR)+" has "+b+" bits, so it isn't in this square. Pick the size with "+(b%2?b+1:b)+" bits to see it"+(b>16?" (the biggest here is 16).":".");
}
function describe(n){const x=halves(n),t=seesaw(n);return fmt(n)+" = "+x.L+" | "+x.R+". Left half "+parseInt(x.L,2)+", right half turned round "+parseInt(x.Rr,2)+". Tilt "+t+(t>0?", tips right.":t<0?", tips left.":", balanced.")+(isPrime(n)?" Prime.":"");}
function at(ev){const cv=$("sq"),r=cv.getBoundingClientRect(),p=ev.touches?ev.touches[0]:ev,N=1<<S.k;
  const x=Math.min(N-1,Math.max(0,Math.floor((p.clientX-r.left)/r.width*N))),y=N-1-Math.min(N-1,Math.max(0,Math.floor((p.clientY-r.top)/r.height*N)));return numAt(x,y);}
["mousemove","touchmove"].forEach(t=>$("sq").addEventListener(t,ev=>{const n=at(ev);$("sqout").textContent=n>=1&&inSquare(n)?describe(n):"Left half too small: that string is a shorter number, which lives in a smaller square.";},{passive:true}));
$("sq").addEventListener("click",ev=>{const n=at(ev);if(n>=1&&inSquare(n))setNum(n);});
$("sq").addEventListener("mouseleave",()=>markSquare());
[4,5,6,7,8].forEach(k=>{const b=h("button",null,(2*k)+" bits",$("ksize"));b.type="button";b.dataset.v=k;b.onclick=()=>{S.k=k;snap=null;drawSquare();drawFlat();};});
[["way","which way it tips"],["far","how far it tips"]].forEach(p=>{const b=h("button",null,p[1],$("kmode"));b.type="button";b.dataset.v=p[0];b.onclick=()=>{S.mode=p[0];snap=null;drawSquare();};});
[["tprime","prime"],["trev","rev"],["t3","m3"],["t5","m5"],["t7","m7"]].forEach(p=>$(p[0]).addEventListener("change",e=>{S[p[1]]=e.target.checked;snap=null;drawSquare();}));

/* ---------- the flat view ---------- */
function drawFlat(){
  const cv=$("flat"),g=cv.getContext("2d"),W=cv.width,H=cv.height,k=S.k,lo=1<<(2*k-2),hi=(1<<(2*k))-1,maxT=3*(Math.pow(3,k)-1)/2;
  const x=n=>8+(n-lo)/(hi-lo)*(W-16),y=t=>H/2-t/maxT*(H/2-10);
  g.fillStyle=cssv("--panel");g.fillRect(0,0,W,H);g.fillStyle=cssv("--edge");g.fillRect(0,H/2,W,1);
  const G=cssv("--lg"),O=cssv("--lo"),F=cssv("--fg");
  for(let n=lo;n<=hi;n++){const t=seesaw(n);g.fillStyle=t>0?G:t<0?O:F;g.fillRect(x(n),y(t),1.6,1.6);}
  if(CUR>=lo&&CUR<=hi){const t=seesaw(CUR);g.strokeStyle=F;g.lineWidth=1.5;g.beginPath();g.moveTo(x(CUR),0);g.lineTo(x(CUR),H);g.moveTo(0,y(t));g.lineTo(W,y(t));g.stroke();g.beginPath();g.arc(x(CUR),y(t),6,0,7);g.stroke();}
}

/* ---------- where the primes fall ---------- */
(function(){let odd=0,oddR=0,pr=0,prR=0;for(let n=3;n<65536;n+=2){if(n.toString(2).length%2){odd++;const r=seesaw(n)>0;if(r)oddR++;if(isPrime(n)){pr++;if(r)prR++;}}}
  $("oddline").textContent="A number with an odd count of bits gets a 0 put in front, so its left half starts with 0. If the number is odd, its turned-round right half starts with 1, and a half starting with 1 is always the bigger one. Checked below 65,536: "+
    fmt(oddR)+" of the "+fmt(odd)+" odd numbers with an odd count of bits tip right, and so do "+fmt(prR)+" of the "+fmt(pr)+" primes among them.";})();

drawSteps();drawSquare();drawFlat();
})();
