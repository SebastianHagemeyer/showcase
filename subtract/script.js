(function(){
"use strict";
const $=s=>document.querySelector(s);
function h(tag,cls,txt,p){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
const J=5,M=100000,ROWS=["last","2nd last","3rd last","4th last","5th last"];
const MINUS="−";
const num=v=>String(Number(v.toFixed(2)));
const signed=v=>Math.abs(v)<0.005?"0":(v>0?"+":MINUS)+num(Math.abs(v));

// One whole cycle of the last five digits of m^k. Sixty steps in is past any run-in.
const cache={};
function cycle(m){
  if(cache[m])return cache[m];
  let x=1;for(let i=0;i<60;i++)x=x*m%M;
  const s=x,out=[];
  do{out.push(x);x=x*m%M;}while(x!==s);
  return cache[m]=out;
}
// Share of each digit (percent) at each of the last five places of m^k + c, over one cycle.
function shares(m,c){
  const r=cycle(m),t=[];
  for(let j=0;j<J;j++)t.push(new Array(10).fill(0));
  r.forEach(x=>{let v=((x+c)%M+M)%M;for(let j=0;j<J;j++){t[j][v%10]++;v=Math.floor(v/10);}});
  return t.map(row=>row.map(n=>n/r.length*100));
}
const gap=row=>Math.max.apply(null,row)-Math.min.apply(null,row);
const depth=t=>{let d=0;t.forEach((row,i)=>{if(gap(row)>0.005)d=i+1;});return d;};
function head(tb,first){
  const hr=h("tr",null,null,h("thead",null,null,tb));h("th","rl",first,hr);
  for(let d=0;d<10;d++)h("th",null,String(d),hr);
  return h("tbody",null,null,tb);
}
function famName(c){
  const base=c<0?"take away "+(-c):"add "+c;
  return base+(c===1?" (the 97s)":c===3?" (the 67s)":"");
}
function famTable(box,cls,letter,c,t){
  const wrap=h("div","plbox "+cls,null,box);
  h("h4",null,letter+": "+famName(c),wrap);
  const body=head(h("table","pl",null,h("div","plwrap",null,wrap)),"place");
  t.forEach((row,i)=>{
    const tr=h("tr",null,null,body),mx=Math.max.apply(null,row);h("th","rl",ROWS[i],tr);
    row.forEach(v=>{const td=h("td",null,num(v),tr);td.style.setProperty("--k",(v/Math.max(mx,25)*70).toFixed(1)+"%");});
  });
}
function places(n){return n+" place"+(n===1?"":"s");}
function run(){
  const a=Math.trunc(Number($("#ca").value)),b=Math.trunc(Number($("#cb").value)),msg=$("#smsg");
  if(!Number.isFinite(a)||!Number.isFinite(b)||Math.abs(a)>999||Math.abs(b)>999||a%2===0||b%2===0){
    msg.textContent="Use odd whole numbers between "+MINUS+"999 and 999, so the families stay odd.";return;
  }
  msg.textContent="";
  const ta=shares(2,a),tb=shares(2,b),pair=$("#pair");pair.textContent="";
  famTable(pair,"pA","A",a,ta);famTable(pair,"pB","B",b,tb);
  const dt=$("#diff");dt.textContent="";
  const body=head(dt,"place");let rowsOn=0;
  ta.forEach((row,i)=>{
    const tr=h("tr",null,null,body);h("th","rl",ROWS[i],tr);let on=false;
    row.forEach((v,d)=>{
      const x=v-tb[i][d],zero=Math.abs(x)<0.005,td=h("td",zero?"z":(x>0?"pA":"pB"),signed(x),tr);
      if(!zero){on=true;td.style.setProperty("--k",Math.max(16,Math.min(70,Math.abs(x)/25*70)).toFixed(1)+"%");}
    });
    if(on)rowsOn=i+1;
  });
  const da=depth(ta),db=depth(tb),bits=c=>Math.abs(c).toString(2);
  $("#dnote").textContent=(rowsOn===0?"The two tables are identical in all five places."
    :"The difference reaches "+places(rowsOn)+" in"+(rowsOn<J?" and is exactly 0 after that.":", and may go further than the five shown."))
    +" A's own lean reaches "+places(da)+" ("+Math.abs(a)+" is "+bits(a)+" in binary) and B's reaches "+places(db)+" ("+Math.abs(b)+" is "+bits(b)+")."
    +(Math.max(Math.abs(a),Math.abs(b))>31?" Numbers past 31 lean further in than the five places shown.":"")
    +" Every row adds up to 0.";
}
$("#sform").addEventListener("submit",e=>{e.preventDefault();run();});
[[1,3],[3,7],[7,13],[3,-3],[1,-1],[5,9],[27,31]].forEach(p=>{
  const c=h("button","chip",p[0]+" and "+String(p[1]).replace("-",MINUS),$("#spresets"));c.type="button";
  c.addEventListener("click",()=>{$("#ca").value=p[0];$("#cb").value=p[1];run();});
});
run();

/* ---------- how far in each added number leans ---------- */
(function(){
  const tb=$("#deep"),hr=h("tr",null,null,h("thead",null,null,tb));
  h("th","rl","add",hr);h("th","t","in binary",hr);
  ROWS.forEach(r=>h("th",null,r,hr));h("th","t","places reached",hr);
  const body=h("tbody",null,null,tb);
  for(let c=1;c<=31;c+=2){
    const t=shares(2,c),tr=h("tr",null,null,body);
    h("th","rl",String(c),tr);h("td","t",c.toString(2),tr);
    t.forEach(row=>{
      const g=gap(row),td=h("td",g>0.005?null:"z",g>0.005?num(g):"0",tr);
      if(g>0.005)td.style.setProperty("--k",Math.max(14,Math.min(70,(Math.log10(g)+1.6)/3*70)).toFixed(1)+"%");
    });
    h("td","t",String(depth(t))+" (bits: "+c.toString(2).length+")",tr);
  }
})();

/* ---------- bare powers of other multipliers ---------- */
(function(){
  const tb=$("#mul"),hr=h("tr",null,null,h("thead",null,null,tb));
  h("th","rl","powers of",hr);h("th","t","last digits",hr);
  ROWS.forEach(r=>h("th",null,r,hr));
  const body=h("tbody",null,null,tb);
  [2,8,12,4,64,16,6,3,7,9,11].forEach(m=>{
    const t=shares(m,0),tr=h("tr",null,null,body);
    h("th","rl",String(m),tr);
    const last=[];t[0].forEach((v,d)=>{if(v>0)last.push(d);});
    h("td","t",last.join(" "),tr);
    t.forEach(row=>{
      const g=gap(row),td=h("td",g>0.005?null:"z",g>0.005?num(g):"0",tr);
      if(g>0.005)td.style.setProperty("--k",Math.max(14,Math.min(70,(Math.log10(g)+1.6)/3.6*70)).toFixed(1)+"%");
    });
  });
})();
})();
