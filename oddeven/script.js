/* Odd, Even, Odd: the odd and even no-echo stacks for every length, piled up as one picture. */
(function(){
"use strict";
var $=function(id){ return document.getElementById(id); };
/* long-run average of one length's rows read as a fraction (shares 7/15, 1/3, 1/5, proved on noecho-stack) */
var AVG={odd:[107,150,"107/150"],even:[343,450,"343/450"],both:[664,450,"664/450"],evenodd:[664,450,"664/450"],whole:[1,3,"1/3"]};
var OUTNAME=["9 on repeat","all 1s","1null1"], EVNAME=["12 on repeat","1010...10","11 0101...0100"];
var S={L:24,w:"odd",a:"left",o:"up",b:false,f:false,c:"plain",op:"xor",px:16,cnt:true,m:"none",pale:false};
var cv=$("cv"), ctx=cv.getContext("2d"), last=null, geo=null;

/* ---------- the halving rule (proved on noecho-stack) ---------- */
function v2(n){ var k=0; while(n%2===0){ n/=2; k++; } return k; }
var memo={};
function outcome(q){
  if(memo[q]!==undefined) return memo[q];
  var r;
  if(q===1) r=0;
  else if(q%2===0) r=v2(q)%2?1:0;
  else { var o=outcome((q+1)/2); r=v2(q-1)%2===0?o:(o===0?2:0); }
  return memo[q]=r;
}
function rep(s,n){ return n>0?new Array(n+1).join(s):""; }
function strings(L){
  var q=L/4, o=outcome(q);
  if(o===0) return [rep("1001",q),rep("1100",q),o];
  if(o===1) return [rep("1",L),rep("10",L/2),o];
  return ["1"+rep("0",L-2)+"1","11"+rep("01",L/2-2)+"00",o];
}
function turn(s){
  if(S.b) s=s.split("").reverse().join("");
  if(S.f) s=s.replace(/[01]/g,function(c){ return c==="1"?"0":"1"; });
  return s;
}

/* ---------- building ---------- */
function build(){
  var rows=[];
  for(var L=4;L<=S.L;L+=4){
    var t=strings(L);
    var od={L:L,k:"odd",o:t[2],s:turn(t[0])}, ev={L:L,k:"even",o:t[2],s:turn(t[1])};
    if(S.w==="odd") rows.push(od);
    else if(S.w==="even") rows.push(ev);
    else if(S.w==="both") rows.push(od,ev);
    else if(S.w==="evenodd") rows.push(ev,od);
    if(S.w==="whole") rows.push({L:L,k:"whole",o:t[2],s:turn(rep("01",L/2))});
  }
  if(S.o==="down") rows.reverse();
  var W=S.L;
  rows.forEach(function(r){ r.off=S.a==="left"?0:S.a==="right"?W-r.s.length:(W-r.s.length)/2; });
  fill(rows,W,S.m);
  var counts=new Array(W).fill(0);
  rows.forEach(function(r){ for(var c=0;c<W;c++) if(r.full[c]==="1"||r.full[c]==="A") counts[c]++; });
  var res;
  if(S.op==="xor") res=counts.map(function(n){ return n&1?"1":"0"; }).join("");
  else if(S.op==="or") res=counts.map(function(n){ return n?"1":"0"; }).join("");
  else if(S.op==="and") res=counts.map(function(n){ return n===rows.length?"1":"0"; }).join("");
  else {
    var sum=0n;
    rows.forEach(function(r){ sum+=BigInt("0b"+bitsOf(r.full)); });
    res=sum.toString(2); if(res.length<W) res=rep("0",W-res.length)+res;
  }
  return {rows:rows,W:W,counts:counts,res:res,lead:res.length-W,T:res.length};
}

/* ---------- mirror fill: empty cells take the picture turned round or mirrored ----------
   full[c]: "1"/"0" the row's own bits, "A"/"B" a filled 1/0, "." still empty */
function fill(rows,W,mode){
  var n=rows.length;
  function own(q,c){ var r=rows[q], j=c-r.off; return j>=0&&j<r.s.length?r.s[j]:""; }
  rows.forEach(function(r,i){
    var f=new Array(W);
    for(var c=0;c<W;c++){
      var v=own(i,c);
      if(v){ f[c]=v; continue; }
      var src=mode==="rot"?own(n-1-i,W-1-c):mode==="side"?own(i,W-1-c):mode==="updown"?own(n-1-i,c):"";
      f[c]=src==="1"?"A":src==="0"?"B":".";
    }
    r.full=f.join("");
  });
}
function bitsOf(full){ return full.replace(/A/g,"1").replace(/[B.]/g,"0"); }
function gridSym(m){
  var n=m.rows.length, W=m.W, g=m.rows.map(function(r){ return r.full.replace(/A/g,"1").replace(/B/g,"0"); });
  var rot=true, lr=true, ud=true, gaps=0;
  for(var i=0;i<n;i++) for(var c=0;c<W;c++){
    var v=g[i][c]; if(v===".") gaps++;
    if(rot&&v!==g[n-1-i][W-1-c]) rot=false;
    if(lr&&v!==g[i][W-1-c]) lr=false;
    if(ud&&v!==g[n-1-i][c]) ud=false;
  }
  var has=[]; if(rot) has.push("turned half way round"); if(lr) has.push("mirrored sideways"); if(ud) has.push("mirrored up and down");
  var lead=gaps?"<b>Filled in, "+gaps+" cells still empty.</b> ":"<b>Picture complete.</b> ";
  return lead+(has.length?"The finished picture matches itself "+has.join(", and ")+".":"The finished picture doesn't match itself turned round or mirrored: where the copy overlaps the rows, the rows win.");
}

/* ---------- symmetry of the picture ---------- */
function symmetry(m){
  /* mirror the whole picture left to right: row cells must land on row cells */
  var mirror=true, swap=true, W=m.W;
  m.rows.forEach(function(r){
    if(r.off!==W-r.off-r.s.length){ mirror=false; swap=false; return; }
    var b=r.s.split("").reverse().join("");
    if(b!==r.s) mirror=false;
    for(var i=0;i<b.length;i++) if(b[i]===r.s[i]){ swap=false; break; }
  });
  var rowsPal=m.rows.every(function(r){ return r.s===r.s.split("").reverse().join(""); });
  var rowsSwap=m.rows.every(function(r){ var b=r.s.split("").reverse().join(""); for(var i=0;i<b.length;i++) if(b[i]===r.s[i]) return false; return true; });
  if(!m.rows.length) return "No rows.";
  if(mirror) return "<b>Mirror picture.</b> Fold it down the middle and both halves match: every row reads the same backwards and sits in the centre.";
  if(swap) return "<b>Mirror swap.</b> Fold it down the middle and every 1 lands on a 0: each row backwards is the same row flipped.";
  if(rowsPal) return "<b>Every row is a mirror</b> on its own (it reads the same backwards), but the rows aren't centred, so the picture isn't. Line up in the centre to see it.";
  if(rowsSwap) return "<b>Every row is a mirror swap</b> on its own (backwards it's the same row flipped), but the rows aren't centred. Line up in the centre to see it.";
  return "<b>No mirror.</b> Odd rows are mirrors and even rows are mirror swaps, so a mix of both has neither. Pick odd or even alone.";
}

/* ---------- picture ---------- */
function css(v){ return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); }
function draw(m){
  var C={}; ["--one","--zero","--res","--muted","--line","--bg","--o0","--o1","--o2"].forEach(function(k){ C[k]=css(k); });
  var T=Math.max(m.T,1), nR=m.rows.length;
  var px=Math.max(1,Math.min(S.px,Math.floor(30000/T),Math.floor(30000/Math.max(1,nR+3))));
  var gap=px>=8?1:0, rh=px, gut=px>=9?44:6;
  var yCnt=nR*(rh+gap)+(nR?8:0), yRes=yCnt+(S.cnt?rh+gap+4:0);
  var Wpx=gut+T*(px+gap)+4, Hpx=yRes+rh+2, dpr=window.devicePixelRatio||1;
  cv.width=Math.round(Wpx*dpr); cv.height=Math.round(Hpx*dpr);
  cv.style.width=Wpx+"px"; cv.style.height=Hpx+"px";
  ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,Wpx,Hpx);
  geo={gut:gut,px:px,gap:gap,rh:rh,yCnt:yCnt,yRes:yRes};
  var fs=Math.max(8,Math.min(12,px-4)), mono=css("--mono");
  ctx.font="500 "+fs+"px "+mono; ctx.textBaseline="middle";
  m.rows.forEach(function(r,q){
    var y=q*(rh+gap);
    if(gut>6){ ctx.textAlign="right"; ctx.fillStyle=C["--muted"]; ctx.fillText(r.L+(S.w==="both"||S.w==="evenodd"?(r.k==="odd"?" o":" e"):""),gut-6,y+rh/2+1); }
    var oneC=S.c==="outcome"?C["--o"+r.o]:S.c==="kind"?(r.k==="even"?C["--o0"]:C["--one"]):C["--one"];
    for(var c=0;c<m.W;c++){
      var v=r.full[c]; if(v===".") continue;
      ctx.fillStyle=v==="1"||v==="A"?oneC:C["--zero"];
      if(S.pale&&(v==="A"||v==="B")) ctx.globalAlpha=0.45;
      ctx.fillRect(gut+(c+m.lead)*(px+gap),y,px,rh);
      ctx.globalAlpha=1;
    }
  });
  if(S.cnt){
    var mx=Math.max.apply(null,m.counts.concat([1]));
    ctx.textAlign="center";
    for(var c=0;c<m.W;c++){
      var n=m.counts[c], x=gut+(c+m.lead)*(px+gap);
      ctx.globalAlpha=n?0.25+0.6*n/mx:0.12; ctx.fillStyle=C["--muted"]; ctx.fillRect(x,yCnt,px,rh); ctx.globalAlpha=1;
      if(px>=13&&n){ ctx.fillStyle=C["--bg"]; ctx.font="600 "+(n>99?fs-4:n>9?fs-2:fs)+"px "+mono; ctx.fillText(String(n),x+px/2,yCnt+rh/2+1); }
    }
    ctx.font="500 "+fs+"px "+mono;
    if(gut>6){ ctx.textAlign="right"; ctx.fillStyle=C["--muted"]; ctx.fillText("#",gut-6,yCnt+rh/2+1); }
  }
  for(var j=0;j<m.T;j++){ ctx.fillStyle=m.res[j]==="1"?C["--res"]:C["--zero"]; ctx.fillRect(gut+j*(px+gap),yRes,px,rh); }
  if(gut>6){ ctx.textAlign="right"; ctx.fillStyle=C["--muted"]; ctx.fillText("=",gut-6,yRes+rh/2+1); }
  if(nR){ ctx.fillStyle=C["--line"]; ctx.fillRect(gut,yCnt-5,T*(px+gap),1); }
}
function key(){
  var k=[];
  if(S.c==="outcome") k=[["--o0","9 on repeat (even: 12)"],["--o1","all 1s (even: 1010...10)"],["--o2","1null1 (even: 11 0101...0100)"]];
  else if(S.c==="kind") k=[["--one","a 1 in an odd row"],["--o0","a 1 in an even row"]];
  else k=[["--one","a 1"]];
  k.push(["--zero","a 0"]); k.push(["--res","combined"]);
  $("key").innerHTML=k.map(function(p){ return '<span><i class="sw" style="background:var('+p[0]+')"></i>'+p[1]+'</span>'; }).join("");
}
cv.addEventListener("mousemove",function(e){
  if(!geo||!last) return;
  var r=cv.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top;
  var col=Math.floor((x-geo.gut)/(geo.px+geo.gap)), rowI=Math.floor(y/(geo.rh+geo.gap));
  var c=col-last.lead, msg="";
  if(rowI>=0&&rowI<last.rows.length){
    var R=last.rows[rowI], q=R.L/4;
    msg=R.L+" bits (quarter "+q+"), "+R.k+(R.k==="whole"?" family: 0101...01":" ones only: "+(R.k==="odd"?OUTNAME:EVNAME)[R.o])+".";
  }
  if(col>=0&&col<last.T){
    var n=c>=0&&c<last.W?last.counts[c]:0;
    msg+=(msg?" ":"")+"Column "+(col+1)+": "+n+(n===1?" one":" ones")+", "+S.op.toUpperCase()+" gives "+last.res[col]+".";
  }
  $("hover").textContent=msg||"Point at the picture.";
});
cv.addEventListener("mouseleave",function(){ $("hover").textContent="Point at the picture."; });

/* ---------- readouts ---------- */
function fmtBig(v){
  var t=v.toString();
  if(t.length<=120) return t.replace(/\B(?=(\d{3})+(?!\d))/g,",");
  return t.slice(0,40)+"..."+t.slice(-20)+" ("+t.length+" digits)";
}
function share(n,d){ return d?(Math.round(n*630/d)/10)+" of 63 ("+(Math.round(n*1000/d)/10)+"%)":""; }
function period(s){
  var L=s.length;
  for(var p=1;p<=L>>1;p++){
    var f=0; for(var i=L-p-1;i>=0;i--) if(s[i]!==s[i+p]){ f=i+1; break; }
    if(L-f>=2*p) return {p:p,f:f};
  }
  return null;
}
function stats(m){
  var s=m.res, ones=(s.match(/1/g)||[]).length, out=[];
  function add(k,v,sub){ out.push('<div class="stat"><b>'+k+'</b><span>'+v+'</span>'+(sub?'<small>'+sub+'</small>':'')+'</div>'); }
  add("Rows",m.rows.length,"lengths 4 to "+S.L+" bits");
  add("Length",s.length+" bits",m.lead>0?"carries added "+m.lead+" on the left":"");
  add("Ones",ones+" of "+s.length,share(ones,s.length));
  add("As a number",fmtBig(s.length?BigInt("0b"+s):0n),"");
  var p=period(s), cut=function(t){ return t.length>32?t.slice(0,32)+"...":t; };
  add("Repeats every",p?p.p+(p.p===1?" bit":" bits"):"no repeat",p?(p.f?"after a front of "+p.f+": ":"from the start: ")+cut(s.slice(p.f,p.f+p.p)):"");
  var b=s.split("").reverse().join(""), fl=b.replace(/[01]/g,function(c){ return c==="1"?"0":"1"; });
  add("Reads backwards",b===s?"the same":fl===s?"flipped":"different",b===s?"a palindrome":fl===s?"backwards it is the same row with every bit swapped":"neither a mirror nor a mirror swap");
  if(S.op==="add"&&!S.b&&!S.f&&m.rows.length){
    if(S.a==="left"){
      /* the top of the sum is (number of lengths) x (long-run average of one length's rows), in binary */
      var A=AVG[S.w], n=S.L/4, pred=n*A[0]/A[1], ip=Math.floor(pred), fr=pred-ip, pb=ip.toString(2);
      for(var i=0;i<s.length&&pb.length<s.length;i++){ fr*=2; var bt=fr>=1?1:0; pb+=bt; fr-=bt; }
      var lead=s.length-m.W, k=0;
      if(ip.toString(2).length===lead||(ip===0&&lead===0)) while(k<s.length&&s[k]===pb[k]) k++;
      add("Lengths x average",n+" x "+A[2]+" = "+(Math.round(pred*100)/100),"binary "+ip.toString(2)+"."+pb.slice(ip.toString(2).length,ip.toString(2).length+6)+"... matches the first "+k+" bits");
    } else if(S.a==="right"){
      var top=0n, keep=m.rows.slice().sort(function(a,b){ return b.s.length-a.s.length; }).slice(0,S.w==="odd"||S.w==="even"||S.w==="whole"?4:8);
      keep.forEach(function(r){ top+=BigInt("0b"+r.s); });
      var ts=top.toString(2), j=0, s1=s.replace(/^0+/,""); if(ts.length===s1.length) while(j<s1.length&&s1[j]===ts[j]) j++;
      add("Longest rows decide the top","the longest "+(keep.length===8?"4 lengths":"4 rows")+" alone","give the first "+j+" bits of "+s1.length);
    }
  }
  $("stats").innerHTML=out.join("");
}
function playLink(m){
  var total=m.rows.reduce(function(a,r){ return a+r.s.length; },0);
  var el=$("toPlay");
  if(total>60000||!m.rows.length){ el.setAttribute("href","../binary/"); el.textContent="Open the playground (too many bits to carry over)"; return; }
  var a=S.a==="right"?"r":"l";
  if(S.m!=="none"){
    el.setAttribute("href","../binary/#a=l&o="+S.op+"&r="+encodeURIComponent(m.rows.map(function(r){ return bitsOf(r.full)+".1.0.0."; }).join(",")));
    el.textContent="Open the filled rows in the playground"; return;
  }
  var rows=m.rows.map(function(r){
    var front=S.a==="centre"?r.off:0;
    return r.s+".1."+front+".0.";
  });
  el.setAttribute("href","../binary/#a="+a+"&o="+S.op+"&r="+encodeURIComponent(rows.join(",")));
  el.textContent="Open these rows in the playground";
}

/* ---------- controls ---------- */
function seg(el,items,key){
  el.innerHTML="";
  items.forEach(function(it){
    var b=document.createElement("button"); b.type="button"; b.textContent=it[1]; b.setAttribute("data-v",it[0]);
    b.addEventListener("click",function(){ S[key]=it[0]; sync(); render(); });
    el.appendChild(b);
  });
}
seg($("cW"),[["odd","Odd only"],["even","Even only"],["both","Odd, even, odd..."],["evenodd","Even, odd, even..."],["whole","Whole family"]],"w");
seg($("cA"),[["left","Left"],["centre","Centre"],["right","Right"]],"a");
seg($("cO"),[["up","Short first"],["down","Long first"]],"o");
seg($("cC"),[["plain","Plain"],["outcome","By outcome"],["kind","Odd and even"]],"c");
seg($("cOp"),[["xor","XOR"],["or","OR"],["and","AND"],["add","ADD"]],"op");
seg($("cM"),[["none","Off"],["rot","Turn round"],["side","Sideways"],["updown","Up and down"]],"m");
$("cPale").addEventListener("change",function(){ S.pale=this.checked; render(); });
function sync(){
  $("cPale").checked=S.pale;
  [["cW","w"],["cA","a"],["cO","o"],["cC","c"],["cOp","op"],["cM","m"]].forEach(function(p){
    [].forEach.call($(p[0]).children,function(b){ b.setAttribute("aria-pressed",String(b.getAttribute("data-v")===S[p[1]])); });
  });
  $("cL").value=S.L; $("cLn").value=S.L; $("cB").checked=S.b; $("cF").checked=S.f; $("cPx").value=S.px; $("cCnt").checked=S.cnt;
  $("cLv").textContent=(S.L/4)+(S.L===4?" length":" lengths")+": 4, 8, 12 ... "+S.L+" bits";
}
function setL(v){ v=parseInt(v,10); if(isNaN(v)) return; v=Math.max(4,Math.min(1000,Math.round(v/4)*4)); S.L=v; sync(); render(); }
$("cL").addEventListener("input",function(){ setL(this.value); });
$("cLn").addEventListener("change",function(){ setL(this.value); });
$("cB").addEventListener("change",function(){ S.b=this.checked; render(); });
$("cF").addEventListener("change",function(){ S.f=this.checked; render(); });
$("cPx").addEventListener("input",function(){ S.px=parseInt(this.value,10)||16; render(); });
$("cCnt").addEventListener("change",function(){ S.cnt=this.checked; render(); });
$("copyLink").addEventListener("click",function(){
  if(navigator.clipboard) navigator.clipboard.writeText(location.href).then(function(){ $("copied").textContent="Copied a link to this view."; setTimeout(function(){ $("copied").textContent=""; },2200); });
});

/* ---------- link state ---------- */
var KEYS=["L","w","a","o","c","op","px","m"];
function save(){
  var p=new URLSearchParams();
  KEYS.forEach(function(k){ p.set(k,S[k]); });
  if(S.b) p.set("b",1); if(S.f) p.set("f",1); if(!S.cnt) p.set("n",1); if(S.pale) p.set("pl",1);
  history.replaceState(null,"","#"+p.toString());
}
function load(){
  if(location.hash.length<2) return;
  var p=new URLSearchParams(location.hash.slice(1)), ok={w:["odd","even","both","evenodd","whole"],a:["left","centre","right"],o:["up","down"],c:["plain","outcome","kind"],op:["xor","or","and","add"],m:["none","rot","side","updown"]};
  Object.keys(ok).forEach(function(k){ if(ok[k].indexOf(p.get(k))>=0) S[k]=p.get(k); });
  var L=parseInt(p.get("L"),10); if(L>=4&&L<=1000) S.L=Math.round(L/4)*4;
  var px=parseInt(p.get("px"),10); if(px>=1&&px<=24) S.px=px;
  S.b=p.get("b")==="1"; S.f=p.get("f")==="1"; S.cnt=p.get("n")!=="1"; S.pale=p.get("pl")==="1"; if(!p.get("m")) S.m="none";
}

/* ---------- things to try ---------- */
var PRESETS=[
  ["Just the odds",{L:24,w:"odd",a:"left",o:"up",op:"xor",c:"plain",px:16},"The odd stacks for 4 to 24 bits, short first, lined up on the left and flipped together."],
  ["Odd, even, odd, added",{L:48,w:"both",a:"left",o:"up",op:"add",c:"kind",px:14},"Every odd row followed by its even row, added up as numbers. Orange 1s are odd rows, blue are even."],
  ["Just the evens, added",{L:24,w:"even",a:"left",o:"up",op:"add",c:"plain",px:16},"The even stacks for 4 to 24 bits, added up as numbers."],
  ["Odd mirror",{L:64,w:"odd",a:"centre",o:"up",op:"xor",c:"outcome",px:10},"The odd rows centred: a mirror picture. Coloured by which of the three answers each length gives. The XOR underneath reads the same backwards."],
  ["Even mirror swap",{L:64,w:"even",a:"centre",o:"up",op:"xor",c:"outcome",px:10},"The even rows centred: fold it down the middle and every 1 lands on a 0."],
  ["Outcomes to 400 bits",{L:400,w:"odd",a:"right",o:"up",op:"xor",c:"outcome",px:2},"A hundred lengths, one pixel per bit, coloured by outcome. Blue is 9 on repeat, gold all 1s, red 1null1."],
  ["Complete the picture",{L:96,w:"odd",a:"left",o:"up",op:"xor",c:"plain",px:8,m:"rot"},"The odd staircase with its empty corner filled by the same picture turned half way round, so the stack becomes a full rectangle. Tick \"show the fill paler\" to see which cells are the copy, and try Sideways and Up and down."],
  ["Mirror the evens",{L:96,w:"even",a:"left",o:"up",op:"xor",c:"plain",px:8,m:"side"},"Each even row copied backwards into its own empty space. An even row read backwards is its own flip, so the copy is the row with every bit swapped."],
  ["The steady beat",{L:96,w:"both",a:"left",o:"up",op:"xor",c:"kind",px:8},"Odd and even of the same length flip to 0101...01, so the whole pile flips to 0000 0101 0000 0101 ..."]
];
(function(){
  PRESETS.forEach(function(p){
    var b=document.createElement("button"); b.className="btn"; b.type="button"; b.textContent=p[0];
    b.addEventListener("click",function(){
      S.m="none"; Object.keys(p[1]).forEach(function(k){ S[k]=p[1][k]; }); S.b=false; S.f=false;
      $("presetNote").textContent=p[2]; sync(); render();
      $("h-pic").scrollIntoView({behavior:"smooth",block:"start"});
    });
    $("presets").appendChild(b);
  });
})();

function render(){
  var m=build(); last=m;
  draw(m); key(); stats(m); playLink(m);
  $("sym").innerHTML=S.m==="none"?symmetry(m):gridSym(m);
  var s=m.res; $("resBits").textContent=s.length>2000?s.slice(0,2000)+"... ("+s.length+" bits)":s;
  save();
}
load(); sync(); render();
window.matchMedia("(prefers-color-scheme: light)").addEventListener("change",render);
window.addEventListener("hashchange",function(){ load(); sync(); render(); });
[].forEach.call(document.querySelectorAll("a.live"),function(a){ a.addEventListener("click",function(){ setTimeout(function(){ $("h-pic").scrollIntoView({behavior:"smooth",block:"start"}); },0); }); });
})();
