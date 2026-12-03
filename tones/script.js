// An Echo Is One Note: a family's digit counts split into tones, the way a spectrum splits a sound.
(function(){
"use strict";
const D=window.TONES,$=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("en-US");
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const NS="http://www.w3.org/2000/svg";
function s(tag,attrs,p,txt){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const PLACES=4,ORD=["last digit","second-last digit","third-last digit","fourth-last digit"];
const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a/gcd(a,b)*b;
const num=a=>{const t=a.toFixed(a<0.01?4:3).replace(/0+$/,"").replace(/\.$/,"");return t;};
const andList=x=>x.length>1?x.slice(0,-1).join(", ")+" and "+x[x.length-1]:String(x[0]);

// A family: the number's bits sent over and over, one more bit per row. Counted over one whole loop.
function tally(block){
  const L=block.length,M=Math.pow(10,PLACES),cyc=lcm(L,4*Math.pow(5,PLACES)),skip=4*L+PLACES,bits=Array.from(block,c=>c==="1"?1:0),c=[];
  for(let i=0;i<PLACES;i++)c.push(new Array(10).fill(0));
  let v=0;
  for(let n=0;n<skip+cyc;n++){v=(2*v+bits[n%L])%M;if(n>=skip){let x=v;for(let i=0;i<PLACES;i++){c[i][x%10]++;x=Math.floor(x/10);}}}
  return {rows:cyc,counts:c};
}
// the bits that repeat: 153 is 10011001, whose block is 1001
function blockOf(n){const b=n.toString(2);for(let p=1;p<=b.length;p++)if(b.length%p===0&&b.slice(0,p).repeat(b.length/p)===b)return b.slice(0,p);return b;}
// Tone j of ten counts: every row pulls towards its digit's spot on a clock that tone j walks round j times.
// The tests for silence are done on the whole-number counts, so they are exact.
const level=c=>c.every(x=>x===c[0]);
const stirred=c=>[0,1].every(par=>c.every((x,d)=>d%2!==par||x===c[par]));
function hand(c,rows,j){let re=0,im=0;c.forEach((x,d)=>{const a=2*Math.PI*j*d/10;re+=x*Math.cos(a);im+=x*Math.sin(a);});return {re:re/rows,im:im/rows};}
function tonesOf(c,rows){
  if(level(c))return [0,0,0,0,0];
  const only5=stirred(c);
  return [1,2,3,4,5].map(j=>{if(only5&&j<5)return 0;const p=hand(c,rows,j),m=Math.hypot(p.re,p.im);return m<1e-9?0:m;});
}

let CUR=null,TONE=5,PLACE=0;
function read(){
  const n=Math.floor(Number(String($("num").value).replace(/[^\d]/g,"")));
  if(!n||n<1||n>65535)return null;
  const block=blockOf(n),t=tally(block);
  return {n:n,block:block,rows:t.rows,counts:t.counts,tones:t.counts.map(c=>tonesOf(c,t.rows))};
}
function describe(F){
  const T=F.tones,quiet=T.map(t=>t.every(a=>a===0)),who="The family of "+fmt(F.n)+" (bits "+F.block+" on repeat, "+fmt(F.rows)+" rows)";
  if(quiet.every(q=>q))return who+" is silent in every tone and every place. That is a no-echo family: every digit turns up exactly as often as every other.";
  const lastTones=[1,2,3,4,5].filter(j=>T[0][j-1]>0);
  const first=quiet[0]?"Its last digit is silent.":"Its last digit sounds "+(lastTones.length===1?"one note, tone "+lastTones[0]+", at "+num(T[0][lastTones[0]-1])+".":"tones "+andList(lastTones)+".");
  if(quiet.slice(1).every(q=>q))return who+": "+first+" Every place after it is silent, so the family is level after the last digit.";
  const one=T.slice(1).every(t=>t.slice(0,4).every(a=>a===0));
  if(one){const fives=T.slice(1).map(t=>num(t[4]));return who+": "+first+" Past the last digit only tone 5 is left, at "+andList(fives)+". Each is a fifth of the one before, like an echo dying away.";}
  return who+": "+first+" Other tones carry on past the last digit. That only happens in families built on 5, where the block's length or its value is a multiple of 5.";
}
function draw(){
  CUR=read();const host=$("spec");host.textContent="";
  if(!CUR){$("specout").textContent="Type a whole number from 1 to 65,535.";$("clock").textContent="";$("clockout").textContent="";return;}
  const top=Math.max(0.5,Math.max.apply(null,CUR.tones.map(t=>Math.max.apply(null,t))));
  CUR.tones.forEach((t,p)=>{
    const card=h("div","panel",null,host);card.id="pl"+p;h("h3",null,ORD[p],card);
    const bars=h("div","tbars",null,card);
    t.forEach((a,i)=>{
      const col=h("div","col",null,bars);
      if(a>0){const bar=h("div","bar"+(i===4?" five":""),null,col);bar.style.height="max(3px,"+(a/top*100)+"%)";h("b",null,num(a),bar);}
      h("span","dg",String(i+1),col);
    });
    if(t.every(a=>a===0))h("span","hush","silence",bars);
  });
  $("specout").textContent=describe(CUR);
  drawClock();
}

/* ---------- the clock: how one tone of one place is measured ---------- */
function drawClock(){
  document.querySelectorAll("#tone button").forEach((b,i)=>b.setAttribute("aria-pressed",i+1===TONE));
  document.querySelectorAll("#place button").forEach((b,i)=>b.setAttribute("aria-pressed",i===PLACE));
  const host=$("clock");host.textContent="";if(!CUR)return;
  const c=CUR.counts[PLACE],rows=CUR.rows,R=92,CX=150,CY=150,spots={};
  c.forEach((x,d)=>{const k=(TONE*d)%10;(spots[k]=spots[k]||{digits:[],count:0}).digits.push(d);spots[k].count+=x;});
  const svg=s("svg",{viewBox:"0 0 300 300",role:"img","aria-label":"Tone "+TONE+" of the "+ORD[PLACE]+" of the family of "+CUR.n},host);
  s("circle",{cx:CX,cy:CY,r:R,style:"fill:none;stroke:var(--line);stroke-width:1.5"},svg);
  const pos=(k,r)=>{const a=2*Math.PI*k/10;return [CX+r*Math.sin(a),CY-r*Math.cos(a)];};
  const keys=Object.keys(spots).map(Number).sort((a,b)=>a-b);
  keys.forEach(k=>{
    const sp=spots[k],share=sp.count/rows,xy=pos(k,R),lab=pos(k,R+30);
    s("line",{x1:CX,y1:CY,x2:xy[0],y2:xy[1],style:"stroke:var(--line);stroke-width:1"},svg);
    s("circle",{cx:xy[0],cy:xy[1],r:Math.max(2.5,26*Math.sqrt(share)),style:"fill:var(--lg);stroke:var(--bg);stroke-width:2"},svg);
    s("text",{x:lab[0],y:lab[1]+4,"text-anchor":"middle",style:"font:500 "+(sp.digits.length>2?10:12.5)+"px var(--mono);fill:var(--fg)"},svg,sp.digits.join(" "));
  });
  const still=TONE===5?c.reduce((a,x,d)=>a+(d%2?-x:x),0)===0:(level(c)||(stirred(c)&&TONE<5));
  const p=still?{re:0,im:0}:hand(c,rows,TONE),m=Math.hypot(p.re,p.im);
  const tip=[CX+R*p.im,CY-R*p.re];
  if(m>1e-9)s("line",{x1:CX,y1:CY,x2:tip[0],y2:tip[1],style:"stroke:var(--lo);stroke-width:4;stroke-linecap:round"},svg);
  s("circle",{cx:tip[0],cy:tip[1],r:7,style:"fill:var(--lo);stroke:var(--bg);stroke-width:2"},svg);
  const parts=keys.map(k=>andList(spots[k].digits)+": "+(spots[k].count/rows*100).toFixed(spots[k].count*100%rows?1:0)+"%");
  $("clockout").textContent="Tone "+TONE+", "+ORD[PLACE]+", the family of "+fmt(CUR.n)+". Share of rows pulling towards each spot: "+parts.join("; ")+". "+
    (m>1e-9?"The pulls don't cancel. The hand ends "+num(m)+" of the way out, so this tone sounds at "+num(m)+".":"The pulls cancel exactly. The hand stays in the middle: silence.");
}

/* ---------- sound: the four places one after another, loudness from the tones ---------- */
let AC=null,TIMERS=[];
function play(){
  if(!CUR)return;
  const A=window.AudioContext||window.webkitAudioContext;if(!A){$("specout").textContent="This browser can't play sound.";return;}
  if(!AC)AC=new A();if(AC.state==="suspended")AC.resume();
  TIMERS.forEach(clearTimeout);TIMERS=[];
  const out=AC.createDynamicsCompressor();out.connect(AC.destination);
  const master=AC.createGain();master.gain.value=0.3;master.connect(out);
  const PITCH=[130.81,261.63,392.0,523.25,654.06],GAP=0.75,t0=AC.currentTime+0.08;
  CUR.tones.forEach((t,p)=>{
    const at=t0+p*GAP;
    const tick=AC.createOscillator(),tg=AC.createGain();tick.type="square";tick.frequency.value=1800;
    tg.gain.setValueAtTime(0.05,at);tg.gain.exponentialRampToValueAtTime(0.0001,at+0.03);tick.connect(tg);tg.connect(master);tick.start(at);tick.stop(at+0.04);
    t.forEach((a,i)=>{
      if(a<=0)return;
      const o=AC.createOscillator(),g=AC.createGain();o.type="sine";o.frequency.value=PITCH[i];
      g.gain.setValueAtTime(0.0001,at+0.04);g.gain.exponentialRampToValueAtTime(Math.max(0.0002,a),at+0.07);
      g.gain.exponentialRampToValueAtTime(0.0001,at+GAP-0.08);o.connect(g);g.connect(master);o.start(at+0.04);o.stop(at+GAP-0.05);
    });
    TIMERS.push(setTimeout(()=>{document.querySelectorAll("#spec .panel").forEach((e,i)=>e.classList.toggle("beat",i===p));},(p*GAP+0.08)*1000));
  });
  TIMERS.push(setTimeout(()=>{document.querySelectorAll("#spec .panel").forEach(e=>e.classList.remove("beat"));},(PLACES*GAP+0.08)*1000));
}

[8,37,67,9,12,1,5,25].forEach(v=>{const b=h("button",null,String(v),$("quick"));b.type="button";b.addEventListener("click",()=>{$("num").value=v;draw();});});
[1,2,3,4,5].forEach(j=>{const b=h("button",null,"tone "+j,$("tone"));b.type="button";b.addEventListener("click",()=>{TONE=j;drawClock();});});
ORD.forEach((t,i)=>{const b=h("button",null,t,$("place"));b.type="button";b.addEventListener("click",()=>{PLACE=i;drawClock();});});
$("num").addEventListener("input",draw);
$("play").addEventListener("click",play);

/* ---------- the figures counted over every family ---------- */
(function(){
  const C=D.cats,big=$("big"),tile=(a,b)=>{const d=h("div",null,null,big);h("b",null,a,d);h("small",null,b,d);};
  tile("1 note","is all that's left of an echo past the last digit");
  tile("a fifth","as loud in each place further in");
  tile(fmt(C.silent),"families of "+fmt(D.top)+" are silent everywhere");
  const sounding=C.one_note,quietPast=C.silent+C.silent_past_last;
  $("s1").textContent="I split every family from 1 to "+fmt(D.top)+" into tones, "+D.places+" places deep. In "+fmt(sounding)+" of them the places after the last digit sound tone 5 and nothing else. Another "+
    fmt(quietPast)+" are silent there. The remaining "+fmt(C.other)+" keep other tones going, and all "+fmt(D.other_five)+" of those are built on 5: the block's length or its value is a multiple of 5.";
  $("s2").textContent="In all "+fmt(D.fifth)+" families with the one note, tone 5 in each place is exactly a fifth of tone 5 in the place before. The family of 8 goes "+
    D.eight.map(t=>num(t[4])).join(", ")+". It gets quiet fast, but it never reaches zero.";
  $("s3").textContent=fmt(C.silent)+" families are silent in every tone and every place, and they are the same "+fmt(C.silent)+" the echo page calls no-echo, number for number. The smallest are "+
    andList(D.first.silent.slice(0,4))+". A further "+fmt(C.silent_past_last)+" make a sound in the last digit only, such as the family of "+D.first.silent_past_last[0]+", and are silent after it.";
})();
draw();
})();
