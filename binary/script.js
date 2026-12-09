/* The Binary Playground: pad, repeat, flip and slide strings of bits, stack them, combine each column. */
(function(){
"use strict";
var MAXLEN=8192;
var OPS=[["xor","XOR"],["or","OR"],["and","AND"],["add","ADD"]];
var OPNOTE={
  xor:"XOR: a column is on when it holds an odd number of 1s. Two 1s cancel.",
  or:"OR: a column is on when it holds at least one 1.",
  and:"AND: a column is on only when every row has a 1 there. A gap counts as a 0.",
  add:"ADD: ordinary adding with carries, each row read as a number with the rightmost column worth 1. Extra columns appear on the left if the carries run past the top."
};
var S={align:"left",op:"xor",stag:0,px:18,cnt:true,fill:"none",pale:false,rows:[]};
function R(b,o){ o=o||{}; return {b:b,r:o.r||1,f:o.f||0,k:o.k||0,n:!!o.n,v:!!o.v,on:o.on!==false}; }

var $=function(id){ return document.getElementById(id); };
var rowsEl=$("rows"), cv=$("cv"), ctx=cv.getContext("2d");

/* ---------- building each row ---------- */
function clean(s){ return String(s).replace(/[^01]/g,""); }
function rep(ch,n){ return n>0?new Array(n+1).join(ch):""; }
function core(r){
  var s=r.b, n=Math.max(1,Math.min(r.r|0,Math.floor(MAXLEN/Math.max(1,s.length))));
  s=s.length?rep("x",n).replace(/x/g,s):"";
  if(r.v) s=s.split("").reverse().join("");
  if(r.n) s=s.replace(/[01]/g,function(c){ return c==="1"?"0":"1"; });
  return s;
}
/* a placed row is a string of "1", "0" and "p" (padding) */
function built(){
  var out=[], k=0;
  S.rows.forEach(function(r,i){
    if(!r.on) return;
    var extra=k*S.stag, f=r.f+(S.align!=="right"?extra:0), b=r.k+(S.align==="right"?extra:0);
    out.push({i:i,s:rep("p",Math.min(f,MAXLEN))+core(r)+rep("p",Math.min(b,MAXLEN))});
    k++;
  });
  return out;
}
function one(v){ return v==="1"||v==="A"; }
function bigOf(bits){ return bits.length?BigInt("0b"+bits):0n; }

function compute(){
  var rows=built(), W=0;
  rows.forEach(function(r){ if(r.s.length>W) W=r.s.length; });
  /* cell at column c of a row (in a W-wide frame): "1","0","p" or "" (outside the row) */
  rows.forEach(function(r){ r.off=S.align==="left"?0:S.align==="right"?W-r.s.length:Math.floor((W-r.s.length)/2); });
  function own(r,c){ var j=c-r.off; return j>=0&&j<r.s.length?r.s[j]:""; }
  /* mirror fill: a cell outside every row takes the cell the picture turned round or mirrored puts there
     ("A" a filled 1, "B" a filled 0); padding is copied as a 0 */
  var n=rows.length;
  rows.forEach(function(r,q){ r.q=q; });
  function cell(r,c){
    var v=own(r,c); if(v||S.fill==="none") return v;
    var src=S.fill==="rot"?own(rows[n-1-r.q],W-1-c):S.fill==="side"?own(r,W-1-c):own(rows[n-1-r.q],c);
    return src==="1"?"A":src==="0"||src==="p"?"B":"";
  }
  var counts=new Array(W), res="";
  for(var c=0;c<W;c++){
    var k=0; for(var q=0;q<rows.length;q++) if(one(cell(rows[q],c))) k++;
    counts[c]=k;
  }
  var xorBits=counts.map(function(n){ return n&1?"1":"0"; }).join("");
  if(S.op==="xor") res=xorBits;
  else if(S.op==="or") res=counts.map(function(n){ return n?"1":"0"; }).join("");
  else if(S.op==="and") res=counts.map(function(n){ return rows.length&&n===rows.length?"1":"0"; }).join("");
  else {
    var sum=0n;
    rows.forEach(function(r){
      var t=""; for(var c=0;c<W;c++) t+=one(cell(r,c))?"1":"0";
      sum+=bigOf(t);
    });
    res=W?sum.toString(2):"";
    if(res.length<W) res=rep("0",W-res.length)+res;
  }
  var lead=res.length-W; /* extra columns the carries added on the left */
  return {rows:rows,W:W,T:res.length,lead:lead,counts:counts,res:res,xor:xorBits,cell:cell};
}

/* ---------- reading the result ---------- */
function period(s){
  var L=s.length; if(!L) return null;
  if(L>20000) return {big:true};
  for(var p=1;p<=L>>1;p++){
    var f=0;
    for(var i=L-p-1;i>=0;i--) if(s[i]!==s[i+p]){ f=i+1; break; }
    if(L-f>=2*p) return {p:p,f:f};
  }
  return null;
}
function fmtBig(v){
  var t=v.toString();
  if(t.length<=120) return t.replace(/\B(?=(\d{3})+(?!\d))/g,",");
  return t.slice(0,40)+"..."+t.slice(-20)+" ("+t.length+" digits)";
}
function share(n,d){
  if(!d) return "";
  var of63=Math.round(n*63/d*10)/10, pc=Math.round(n*1000/d)/10;
  return of63+" of 63 ("+pc+"%)";
}

/* ---------- picture ---------- */
function css(v){ return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); }
var C={}, geo=null, last=null;
function draw(m){
  ["--one","--zero","--off","--res","--fg","--muted","--line","--bg","--hi","--edge"].forEach(function(k){ C[k]=css(k); });
  var T=Math.max(m.T,1), px=Math.max(2,Math.min(S.px,Math.floor(30000/T)));
  var gut=Math.max(26,px+10), gap=px>=8?1:0, rh=px;
  var nR=m.rows.length, yCnt=nR*(rh+gap)+(nR?8:0), yRes=yCnt+(S.cnt?rh+gap+4:0);
  var Wpx=gut+T*(px+gap)+4, Hpx=yRes+rh+2;
  var dpr=window.devicePixelRatio||1;
  cv.width=Math.round(Wpx*dpr); cv.height=Math.round(Hpx*dpr);
  cv.style.width=Wpx+"px"; cv.style.height=Hpx+"px";
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,Wpx,Hpx);
  geo={gut:gut,px:px,gap:gap,T:T,yCnt:yCnt,yRes:yRes,rh:rh};
  var fs=Math.max(8,Math.min(13,px-5));
  ctx.font="500 "+fs+"px "+css("--mono");
  ctx.textBaseline="middle"; ctx.textAlign="right";
  m.rows.forEach(function(r,q){
    var y=q*(rh+gap);
    ctx.fillStyle=C["--muted"]; if(px>=9) ctx.fillText(String(r.i+1),gut-6,y+rh/2+1);
    for(var c=0;c<m.W;c++){
      var v=m.cell(r,c); if(!v) continue;
      var x0=gut+(c+m.lead)*(px+gap);
      if(v==="p"){ ctx.strokeStyle=C["--edge"]; ctx.lineWidth=1; ctx.strokeRect(x0+1.5,y+1.5,px-3,rh-3); continue; }
      ctx.fillStyle=one(v)?C["--one"]:C["--zero"];
      if(S.pale&&(v==="A"||v==="B")) ctx.globalAlpha=0.45;
      ctx.fillRect(x0,y,px,rh); ctx.globalAlpha=1;
    }
  });
  ctx.textAlign="center";
  if(S.cnt&&m.W){
    var mx=Math.max.apply(null,m.counts.concat([1]));
    for(var c=0;c<m.W;c++){
      var n=m.counts[c], x=gut+(c+m.lead)*(px+gap);
      ctx.globalAlpha=n?0.25+0.6*n/mx:0.12; ctx.fillStyle=C["--muted"]; ctx.fillRect(x,yCnt,px,rh); ctx.globalAlpha=1;
      if(px>=12&&n){ ctx.fillStyle=C["--bg"]; ctx.font="600 "+(n>9?fs-2:fs)+"px "+css("--mono"); ctx.fillText(String(n),x+px/2,yCnt+rh/2+1); }
    }
    ctx.textAlign="right"; ctx.fillStyle=C["--muted"]; ctx.font="500 "+fs+"px "+css("--mono");
    if(px>=9) ctx.fillText("#",gut-6,yCnt+rh/2+1);
    ctx.textAlign="center";
  }
  for(var c2=0;c2<m.T;c2++){
    ctx.fillStyle=m.res[c2]==="1"?C["--res"]:C["--zero"];
    ctx.fillRect(gut+c2*(px+gap),yRes,px,rh);
  }
  ctx.textAlign="right"; ctx.fillStyle=C["--muted"];
  if(px>=9) ctx.fillText("=",gut-6,yRes+rh/2+1);
  if(nR){ ctx.fillStyle=C["--line"]; ctx.fillRect(gut,yCnt-5,T*(px+gap),1); }
}
cv.addEventListener("mousemove",function(e){
  if(!geo||!last) return;
  var rect=cv.getBoundingClientRect(), x=e.clientX-rect.left;
  var col=Math.floor((x-geo.gut)/(geo.px+geo.gap));
  if(col<0||col>=last.T){ $("hover").textContent="Point at a column."; return; }
  var c=col-last.lead, pl=last.T-1-col, who=[];
  if(c>=0&&c<last.W) last.rows.forEach(function(r){ if(one(last.cell(r,c))) who.push(r.i+1); });
  var n=c>=0&&c<last.W?last.counts[c]:0;
  $("hover").textContent="Column "+(col+1)+" of "+last.T+" from the left, worth 2^"+pl+" from the right. "+
    (n?n+(n===1?" one":" ones")+" (row"+(who.length>1?"s ":" ")+who.join(", ")+")":"No 1s")+". "+
    S.op.toUpperCase()+" gives "+last.res[col]+".";
});
cv.addEventListener("mouseleave",function(){ $("hover").textContent="Point at a column."; });

/* ---------- stats ---------- */
function stats(m){
  var s=m.res, ones=(s.match(/1/g)||[]).length, v=bigOf(s), out=[];
  function add(k,val,sub){ out.push('<div class="stat"><b>'+k+'</b><span>'+val+'</span>'+(sub?'<small>'+sub+'</small>':'')+'</div>'); }
  add("Length",s.length+" bits",m.lead>0?"carries added "+m.lead+" on the left":"");
  add("Ones",ones+" of "+s.length,share(ones,s.length));
  add("As a number",fmtBig(v),v>0n?"binary "+(s.replace(/^0+/,"").length)+" bits without front zeros":"");
  var p=period(s);
  add("Repeats every",p?(p.big?"too long to check":p.p+(p.p===1?" bit":" bits")):"no repeat",
    p&&!p.big?(p.f?"after a front of "+p.f+": "+s.slice(p.f,p.f+Math.min(p.p,32))+(p.p>32?"...":""):"from the start: "+s.slice(0,Math.min(p.p,32))+(p.p>32?"...":"")):"");
  var mir=s===s.split("").reverse().join("");
  add("Backwards",mir?"same":"different",mir?"reads the same both ways":s.split("").reverse().join("").slice(0,32)+(s.length>32?"...":""));
  if(S.op==="add"){
    var x=rep("0",m.lead)+m.xor, d=0; for(var i=0;i<s.length;i++) if(s[i]!==x[i]) d++;
    add("Against XOR",d+" columns differ","that is what the carries changed");
  }
  if(S.op==="xor"||S.op==="or"||S.op==="and"){
    var t=m.rows.map(function(r){ var z=""; for(var c=0;c<m.W;c++) z+=one(m.cell(r,c))?"1":"0"; return bigOf(z); });
    var sum=t.reduce(function(a,b){ return a+b; },0n);
    add("Added instead",fmtBig(sum),sum===v?"same: no column held two 1s":"the carries make the difference");
  }
  $("stats").innerHTML=out.join("");
}

/* ---------- row editor ---------- */
function num(v,lo,hi){ v=parseInt(v,10); if(isNaN(v)) v=lo; return Math.max(lo,Math.min(hi,v)); }
function rowInfo(r){
  var s=core(r), v=bigOf(s);
  return s.length+" bits"+(s.length&&s.length<=64?", "+fmtBig(v):"");
}
function buildRows(){
  rowsEl.innerHTML="";
  if(!S.rows.length){ rowsEl.innerHTML='<p class="note">No rows yet. Add some below, or pick something to try further down.</p>'; return; }
  S.rows.forEach(function(r,i){
    var d=document.createElement("div"); d.className="r"+(r.on?"":" off");
    d.innerHTML=
      '<label class="tog" title="Use this row"><input type="checkbox" data-k="on"'+(r.on?" checked":"")+'> '+(i+1)+'</label>'+
      '<input class="bits" type="text" data-k="b" spellcheck="false" inputmode="numeric" aria-label="Bits for row '+(i+1)+'">'+
      '<div class="acts"><button class="ib" type="button" data-a="up" aria-label="Move up">&uarr;</button><button class="ib" type="button" data-a="dn" aria-label="Move down">&darr;</button><button class="ib" type="button" data-a="dup" aria-label="Copy row">+</button><button class="ib" type="button" data-a="del" aria-label="Remove row">&times;</button></div>'+
      '<div class="opts">'+
        '<label class="tog"><span class="lbl">repeat</span><input type="number" data-k="r" min="1" max="999" value="'+r.r+'"></label>'+
        '<label class="tog"><span class="lbl">front</span><input type="number" data-k="f" min="0" max="999" value="'+r.f+'"></label>'+
        '<label class="tog"><span class="lbl">back</span><input type="number" data-k="k" min="0" max="999" value="'+r.k+'"></label>'+
        '<label class="tog"><input type="checkbox" data-k="n"'+(r.n?" checked":"")+'> flip</label>'+
        '<label class="tog"><input type="checkbox" data-k="v"'+(r.v?" checked":"")+'> backwards</label>'+
        '<span class="note" data-info>'+rowInfo(r)+'</span>'+
      '</div>';
    d.querySelector(".bits").value=r.b;
    d.addEventListener("input",function(e){
      var k=e.target.getAttribute("data-k"); if(!k) return;
      if(k==="b"){ var c=clean(e.target.value); if(c!==e.target.value){ var p=e.target.selectionStart-(e.target.value.length-c.length); e.target.value=c; e.target.setSelectionRange(p,p); } r.b=c; }
      else if(k==="r") r.r=num(e.target.value,1,999);
      else if(k==="f"||k==="k") r[k]=num(e.target.value,0,999);
      else if(k==="on"||k==="n"||k==="v"){ r[k]=e.target.checked; if(k==="on") d.classList.toggle("off",!r.on); }
      d.querySelector("[data-info]").textContent=rowInfo(r);
      render();
    });
    d.addEventListener("click",function(e){
      var a=e.target.getAttribute&&e.target.getAttribute("data-a"); if(!a) return;
      if(a==="del") S.rows.splice(i,1);
      else if(a==="dup") S.rows.splice(i+1,0,JSON.parse(JSON.stringify(r)));
      else if(a==="up"&&i>0) S.rows.splice(i-1,0,S.rows.splice(i,1)[0]);
      else if(a==="dn"&&i<S.rows.length-1) S.rows.splice(i+1,0,S.rows.splice(i,1)[0]);
      buildRows(); render();
    });
    rowsEl.appendChild(d);
  });
}

/* ---------- segmented controls ---------- */
function seg(el,items,key){
  el.innerHTML="";
  items.forEach(function(it){
    var b=document.createElement("button"); b.type="button"; b.textContent=it[1]; b.setAttribute("data-v",it[0]);
    b.addEventListener("click",function(){ S[key]=it[0]; syncCtl(); render(); });
    el.appendChild(b);
  });
}
seg($("cAlign"),[["left","Left"],["centre","Centre"],["right","Right"]],"align");
seg($("cOp"),OPS,"op");
seg($("cFill"),[["none","Off"],["rot","Turn round"],["side","Sideways"],["updown","Up and down"]],"fill");
$("cPale").addEventListener("change",function(){ S.pale=this.checked; render(); });
function syncCtl(){
  $("cPale").checked=S.pale;
  [["cAlign","align"],["cOp","op"],["cFill","fill"]].forEach(function(p){
    [].forEach.call($(p[0]).children,function(b){ b.setAttribute("aria-pressed",String(b.getAttribute("data-v")===S[p[1]])); });
  });
  $("cStag").value=S.stag; $("cPx").value=S.px; $("cCnt").checked=S.cnt;
  $("opNote").textContent=OPNOTE[S.op];
  $("alignNote").textContent=S.align==="left"?"like words: front zeros slide a row right":S.align==="centre"?"every row sits in the middle (a row with an odd gap goes half a cell left)":"like numbers: back zeros slide a row left (each one doubles it)";
}
$("cStag").addEventListener("input",function(){ S.stag=num(this.value,0,64); render(); });
$("cPx").addEventListener("input",function(){ S.px=num(this.value,2,40); render(); });
$("cCnt").addEventListener("change",function(){ S.cnt=this.checked; render(); });

/* ---------- adding rows ---------- */
$("aBitsGo").addEventListener("click",function(){
  var b=clean($("aBits").value); if(!b) return;
  S.rows.push(R(b,{r:num($("aRep").value,1,999)})); buildRows(); render();
});
$("aNumGo").addEventListener("click",function(){
  var t=$("aNum").value.replace(/[^0-9]/g,""); if(!t) return;
  var v=BigInt(t); S.rows.push(R(v.toString(2))); buildRows(); render();
});
function timesRows(a,b){
  var out=[];
  for(var i=b.length-1;i>=0;i--) if(b[i]==="1") out.push(R(a,{k:b.length-1-i}));
  return out;
}
$("aMulGo").addEventListener("click",function(){
  var a=clean($("aMa").value), b=clean($("aMb").value); if(!a||!b) return;
  S.rows=S.rows.concat(timesRows(a,b)); S.align="right"; syncCtl(); buildRows(); render();
});
$("clr").addEventListener("click",function(){ S.rows=[]; buildRows(); render(); });

/* ---------- using the result ---------- */
$("useAdd").addEventListener("click",function(){ if(last&&last.res){ S.rows.push(R(last.res)); buildRows(); render(); } });
$("useOnly").addEventListener("click",function(){ if(last&&last.res){ S.rows=[R(last.res)]; S.stag=0; syncCtl(); buildRows(); render(); } });
function copy(t,msg){
  var done=function(){ $("copied").textContent=msg; setTimeout(function(){ $("copied").textContent=""; },2200); };
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done,function(){ $("copied").textContent="Couldn't reach the clipboard."; });
}
$("copyRes").addEventListener("click",function(){ if(last) copy(last.res,"Copied the bits."); });
$("copyAll").addEventListener("click",function(){
  if(!last) return;
  var lines=last.rows.map(function(r){ var z=rep(" ",last.lead); for(var c=0;c<last.W;c++){ var v=last.cell(r,c); z+=v==="p"||v==="B"?"0":v==="A"?"1":v||" "; } return z.replace(/\s+$/,""); });
  lines.push(rep("-",last.T)); lines.push(last.res+"   "+S.op.toUpperCase());
  copy(lines.join("\n"),"Copied the stack as text.");
});
$("copyLink").addEventListener("click",function(){ copy(location.href,"Copied a link to this stack."); });

/* ---------- link state ---------- */
function save(){
  var p=new URLSearchParams();
  p.set("a",S.align[0]); p.set("o",S.op); if(S.stag) p.set("s",S.stag); if(S.fill!=="none") p.set("m",S.fill); if(S.pale) p.set("pl",1);
  p.set("r",S.rows.map(function(r){ return [r.b||"",r.r,r.f,r.k,(r.n?"n":"")+(r.v?"v":"")+(r.on?"":"x")].join("."); }).join(","));
  history.replaceState(null,"","#"+p.toString());
}
function load(){
  if(location.hash.length<2) return false;
  try{
    var p=new URLSearchParams(location.hash.slice(1));
    S.align=p.get("a")==="r"?"right":p.get("a")==="c"?"centre":"left";
    S.op=OPS.some(function(o){ return o[0]===p.get("o"); })?p.get("o"):"xor";
    S.stag=num(p.get("s")||0,0,64);
    S.fill=["rot","side","updown"].indexOf(p.get("m"))>=0?p.get("m"):"none"; S.pale=p.get("pl")==="1";
    S.rows=(p.get("r")||"").split(",").filter(Boolean).map(function(t){
      var q=t.split("."), fl=q[4]||"";
      return R(clean(q[0]),{r:num(q[1],1,999),f:num(q[2],0,999),k:num(q[3],0,999),n:fl.indexOf("n")>=0,v:fl.indexOf("v")>=0,on:fl.indexOf("x")<0});
    });
    return true;
  }catch(e){ return false; }
}

/* ---------- things to try ---------- */
function pascal(n){ var out=[], row=[1]; for(var i=0;i<n;i++){ out.push(R(row.join(""))); var nx=[1]; for(var j=1;j<row.length;j++) nx.push(row[j-1]^row[j]); nx.push(1); row=nx; } return out; }
function noecho(L){
  var out=[];
  for(var v=1<<(L-1);v<(1<<L);v++){ var b=v.toString(2); if((b.match(/1/g)||[]).length===L/2&&v%5) out.push(R(b)); }
  return out;
}
var PRESETS=[
  ["9 and 12 on repeat",function(){ return {align:"left",op:"xor",stag:0,rows:[R("1001",{r:6}),R("1100",{r:6})]}; },
    "The odd-ones-only stack (9 on repeat) against the even-ones-only stack (12 on repeat). XOR leaves 0101 on repeat. Try OR and AND too."],
  ["11 times 13",function(){ return {align:"right",op:"add",stag:0,rows:timesRows("1011","1101")}; },
    "1011 (11) copied at each 1 of 1101 (13). Added, the stack is 143. Switch to XOR and the carryless product is 1111111: all 1s."],
  ["Pascal's triangle",function(){ return {align:"left",op:"xor",stag:0,rows:pascal(16)}; },
    "Sixteen rows of Pascal's triangle with odd numbers as 1s. The whole triangle XORs down to a single 1 at the far end. Untick the bottom 8 rows and the top 8 do the same."],
  ["Flip-stack of 1010",function(){ return {align:"left",op:"xor",stag:1,rows:[R("10",{r:16}),R("10",{r:16}),R("10",{r:16}),R("10",{r:16})]}; },
    "The flip-stacks from Do You Like Jazz?: copies of the strongest signal 1010..., each slid one place further along, flipped together. Four copies cancel in pairs and only the ends survive. Remove one and see what three leave."],
  ["Powers of two",function(){ return {align:"right",op:"or",stag:0,rows:[0,1,2,3,4,5,6,7].map(function(k){ return R("1",{k:k}); })}; },
    "1, 10, 100 and so on. OR gives 11111111, and ADD gives the same 255, because no column ever holds two 1s, so nothing carries."],
  ["Every carry fires",function(){ return {align:"right",op:"add",stag:0,rows:[R("11111111"),R("1")]}; },
    "255 plus 1. Every column carries into the next and the answer is 1 followed by eight 0s. XOR only changes the last column."],
  ["67 and its mirror",function(){ return {align:"left",op:"xor",stag:0,rows:[R("1000011"),R("1000011",{v:true})]}; },
    "67 is 1000011 and read backwards it is 97 (1100001). XOR keeps only the places where the two disagree."],
  ["The sieve to 120",function(){
      /* column c stands for the number c; row p puts a 1 on p*p, p*p+p, ... */
      return {align:"left",op:"or",stag:0,rows:[2,3,5,7].map(function(p){
        var reps=Math.floor((120-p*p)/p)+1, f=p*p-(p-1), len=f+reps*p;
        return R(rep("0",p-1)+"1",{r:reps,f:f,k:121-len});
      })};
    },
    "Each row is one signal: a 1 every p places, slid along to start at p x p, for p = 2, 3, 5 and 7. Column c stands for the number c. OR them and every number with a small factor lights up; the 0s left after column 1 are exactly the primes up to 120. That's the sieve of Eratosthenes. To go further you need a new row for every prime up to the square root, so the layers have to keep growing."],
  ["The 8-bit no-echo family",function(){ return {align:"left",op:"xor",stag:0,rows:noecho(8)}; },
    "Every 8-bit number with four 1s that isn't a multiple of 5: the no-echo family from Stacking the No-Echos. XOR them all and you get 01010101."]
];
(function(){
  var el=$("presets");
  PRESETS.forEach(function(p){
    var b=document.createElement("button"); b.className="btn"; b.type="button"; b.textContent=p[0];
    b.addEventListener("click",function(){
      var st=p[1](); S.align=st.align; S.op=st.op; S.stag=st.stag; S.rows=st.rows; S.fill=st.fill||"none";
      $("presetNote").textContent=p[2];
      syncCtl(); buildRows(); render();
      document.getElementById("h-stack").scrollIntoView({behavior:"smooth",block:"start"});
    });
    el.appendChild(b);
  });
})();

/* ---------- render ---------- */
function render(){
  var m=compute(); last=m;
  draw(m);
  $("resBits").textContent=m.res||"Nothing to combine yet.";
  stats(m);
  save();
}
if(!load()){ var st=PRESETS[0][1](); S.align=st.align; S.op=st.op; S.stag=st.stag; S.rows=st.rows; $("presetNote").textContent=PRESETS[0][2]; }
syncCtl(); buildRows(); render();
window.matchMedia("(prefers-color-scheme: light)").addEventListener("change",render);
window.addEventListener("hashchange",function(){ if(load()){ $("presetNote").textContent=""; syncCtl(); buildRows(); render(); } });
})();
