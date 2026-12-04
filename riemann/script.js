(function () {
  "use strict";
  var R = window.RIEMANN, NS = "http://www.w3.org/2000/svg";
  var $ = function (id) { return document.getElementById(id); };
  var num = function (n) { return n.toLocaleString("en-US"); };
  function el(tag, attrs, text) {
    var e = document.createElementNS(NS, tag), k;
    for (k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  function share(p) { return (63 * p).toFixed(1) + " of 63 (" + (100 * p).toFixed(1) + "%)"; }

  /* ---- the spike signal ---- */
  var cur = R.spec.length - 1, svg = $("spike"), W = 1000, H = 300, L = 14, Rt = 14, TOP = 18, BOT = 262;
  var tEnd = R.t0 + R.dt * (R.spec[0].f.length - 1);
  function tx(t) { return L + (t - R.t0) / (tEnd - R.t0) * (W - L - Rt); }
  function drawSpike() {
    var s = R.spec[cur], f = s.f, lo = Math.min.apply(null, f), hi = Math.max.apply(null, f), i, pts = [];
    lo = Math.min(lo, 0);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var zeros = R.zeros.filter(function (z) { return z <= tEnd; });
    if ($("showz").checked) zeros.forEach(function (z, k) {
      svg.appendChild(el("line", { "class": "zero", x1: tx(z), x2: tx(z), y1: TOP, y2: BOT }));
      svg.appendChild(el("text", { "class": "z", x: tx(z), y: BOT + (k % 2 ? 28 : 15), "text-anchor": "middle" }, z.toFixed(2)));
    });
    for (i = 0; i < f.length; i += 1) pts.push(tx(R.t0 + i * R.dt).toFixed(1) + "," + (BOT - (f[i] - lo) / (hi - lo) * (BOT - TOP)).toFixed(1));
    svg.appendChild(el("polyline", { "class": "curve", points: pts.join(" ") }));
    $("spikeout").textContent = "Primes up to " + num(s.x) + ": " + num(s.primes) + " primes. The 14 tallest spikes are all within " + s.miss.toFixed(2) + " of one of Riemann's zeros.";
  }
  R.spec.forEach(function (s, i) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = num(s.x); b.setAttribute("aria-pressed", String(i === cur));
    b.addEventListener("click", function () {
      cur = i;
      Array.prototype.forEach.call($("xs").children, function (c, j) { c.setAttribute("aria-pressed", String(j === i)); });
      drawSpike();
    });
    $("xs").appendChild(b);
  });
  $("showz").addEventListener("change", drawSpike);
  drawSpike();
  $("hz").textContent = R.zeros[0].toFixed(2);
  $("missline").textContent = "With only the " + R.spec[0].primes + " primes below 100, the 14 tallest spikes are already within " + R.spec[0].miss.toFixed(2) +
    " of a zero. With the " + num(R.spec[R.spec.length - 1].primes) + " primes below a million they are within " + R.spec[R.spec.length - 1].miss.toFixed(2) + ". More primes make the spikes thinner, not different.";

  /* ---- spike heights ---- */
  R.grow.forEach(function (row) {
    var tr = document.createElement("tr"), th = document.createElement("td");
    th.textContent = num(row[0]); tr.appendChild(th);
    row.slice(1).forEach(function (v) { var td = document.createElement("td"); td.textContent = v.toFixed(2); tr.appendChild(td); });
    $("grow").appendChild(tr);
  });
  $("stepline").textContent = "Each time the primes go ten times further, a spike grows by about " + R.step.toFixed(2) + " on average. The exact step would be " + R.ln10.toFixed(2) +
    ", which is how much the length of a number grows when it gains one decimal digit. The spikes add. They don't multiply.";

  /* ---- the balance tally ---- */
  R.tally.forEach(function (row) {
    var tr = document.createElement("tr");
    ["2^" + row[0] + " = " + num(Math.pow(2, row[0])), (row[1] > 0 ? "+" : "") + num(row[1]), String(row[2]), String(row[0] / 2)].forEach(function (t) {
      var td = document.createElement("td"); td.textContent = t; tr.appendChild(td);
    });
    $("tally").appendChild(tr);
  });
  (function () {
    var s = $("walk"), w = R.walk, HH = 280, T = 16, B = 236, mid = (T + B) / 2, span = 0.55, pts = [], i, b;
    function bx(bits) { return 44 + (bits - 10) / (R.bits - 10) * (W - 44 - 14); }
    function gy(v) { return mid - v / span * (B - T) / 2; }
    [-0.5, -0.25, 0, 0.25, 0.5].forEach(function (v) {
      s.appendChild(el("line", { "class": v === 0 ? "axis" : "grid", x1: 44, x2: W - 14, y1: gy(v), y2: gy(v) }));
      s.appendChild(el("text", { x: 38, y: gy(v) + 4, "text-anchor": "end" }, (v > 0 ? "+" : "") + v.toFixed(2)));
    });
    for (b = 10; b <= R.bits; b += 1) s.appendChild(el("text", { x: bx(b), y: B + 18, "text-anchor": "middle" }, String(b)));
    s.appendChild(el("text", { x: (W + 30) / 2, y: HH - 8, "text-anchor": "middle" }, "bits in the number"));
    for (i = 0; i < w.length; i += 1) pts.push(bx(10 + (R.bits - 10) * i / (w.length - 1)).toFixed(1) + "," + gy(w[i]).toFixed(1));
    s.appendChild(el("polyline", { "class": "curve", points: pts.join(" "), style: "stroke-width:1" }));
    s.appendChild(el("line", { "class": "wave", x1: bx(20), x2: bx(20 + R.bitwave[0]), y1: T + 4, y2: T + 4 }));
    s.appendChild(el("text", { "class": "z", x: bx(20 + R.bitwave[0]) + 8, y: T + 8 }, "one wave of the first zero: " + R.bitwave[0].toFixed(2) + " of a bit"));
  }());
  $("bandline").textContent = "For every number from 1,000 up to 2^" + R.bits + " (" + num(Math.pow(2, R.bits)) + "), the tally never gets further from 0 than " + R.ratio_max.toFixed(2) +
    " times the square root. The furthest point is at " + num(R.ratio_at) + ". A fair coin would wander about that far too, which is the point: the scores behave like coin flips.";
  $("beatline").textContent = "Read the curve as a sum of waves and its strongest beats are at " + R.beats.map(function (b) { return b.toFixed(2); }).join(", ") +
    ". Those are Riemann's zeros, found this time without the spike signal.";
  $("bitline").textContent = "The first zero's wave repeats every " + R.bitwave[0].toFixed(2) + " of a bit: each time a number gets about 1.56 times bigger. The next three repeat every " +
    R.bitwave.slice(1).map(function (b) { return b.toFixed(2); }).join(", ") + " of a bit. Higher zeros are faster waves.";
  $("sqline").textContent = "Numbers with a repeated prime score 0. The share that do get a +1 or -1 is exactly 6 / \u03C0\u00B2, which is " + share(6 / (Math.PI * Math.PI)) +
    ". Counted here up to 2^" + R.bits + ": " + share(R.squarefree) + ".";

  /* ---- back from the zeros ---- */
  R.back.forEach(function (b, i) { $("b" + i).textContent = "Primes found up to " + num(b.top); });
  R.back[0].hits.forEach(function (h, k) {
    var tr = document.createElement("tr"), td = document.createElement("td");
    td.textContent = num(h[0]); tr.appendChild(td);
    R.back.forEach(function (b) { var c = document.createElement("td"); c.textContent = b.hits[k][1] + " of " + b.primes; tr.appendChild(c); });
    $("back").appendChild(tr);
  });
  (function () {
    var a = R.back[0], c = R.back[R.back.length - 1], last = a.hits.length - 1, k = 0;
    while (a.hits[k][1] < a.primes && k < last) k += 1;
    $("backline").textContent = "With " + a.hits[k][0] + " zeros, the top " + a.primes + " scores below " + a.top + " are exactly the " + a.primes + " primes. Below " + num(c.top) + ", " +
      c.hits[last][0] + " zeros find " + c.hits[last][1] + " of the " + c.primes + " primes. The misses are of two kinds: powers of primes like 4, 9 and 25, which ring too, and numbers squeezed between two primes, like 600 between 599 and 601, where the waves aren't fine enough yet to split the pair.";
  }());

  /* ---- the notes of a base ---- */
  $("nz").textContent = num(R.nzeros);
  var primeB = { 2: 1, 3: 1, 7: 1, 11: 1 };
  R.notes.forEach(function (n) {
    var p = document.createElement("div"), h = document.createElement("h3"), bars = document.createElement("div"), lab = document.createElement("div"), cap = document.createElement("p");
    var top = Math.max.apply(null, n.bins.concat([R.nzeros / 10])) * 1.08, sp = document.createElement("span"), line = document.createElement("u");
    p.className = "panel"; h.textContent = "Base " + n.base;
    sp.textContent = primeB[n.base] ? "prime" : (n.base === 9 ? "3 \u00D7 3" : "not prime"); h.appendChild(sp);
    bars.className = "bars" + (primeB[n.base] || n.base === 9 ? "" : " flat");
    n.bins.forEach(function (v) { var i = document.createElement("i"); i.style.height = (100 * v / top).toFixed(1) + "%"; i.title = String(v); bars.appendChild(i); });
    line.style.bottom = (100 * (R.nzeros / 10) / top).toFixed(1) + "%"; bars.appendChild(line);
    lab.className = "barlab"; lab.innerHTML = "<span>on a note</span><span>halfway</span><span>on a note</span>";
    cap.innerHTML = "note " + n.note.toFixed(2) + ". Near a note: <b>" + n.near + "</b>. Near halfway: <b>" + n.mid + "</b>.";
    p.appendChild(h); p.appendChild(bars); p.appendChild(lab); p.appendChild(cap); $("notes").appendChild(p);
  });
  (function () {
    var by = {}; R.notes.forEach(function (n) { by[n.base] = n; });
    $("noteline").textContent = "Take the tenth of a step either side of a note. Chance puts " + R.notes_chance + " of the " + R.nzeros + " zeros there. Base 2 has " + by[2].near + ", base 3 has " + by[3].near +
      ", base 7 has " + by[7].near + " and base 11 has " + by[11].near + ". The missing zeros crowd towards halfway. Base 9 is a weaker copy of base 3, with " + by[9].near + ".";
    $("flatline").textContent = "Base 6 has " + by[6].near + " and base 10 has " + by[10].near + ", against " + R.notes_chance + " by chance. The zeros can't see a base that isn't a prime or a power of one. Ten's rollovers leave no mark on them.";
  }());
  $("anchorline").textContent = "The three anchor systems were tried against the scores of every number up to 2^" + R.bits + ": does the side of the balance point a number reads on say anything about its +1 or -1? The biggest gap was " +
    R.anchor_worst.toFixed(1) + " spreads, where 2 or less is nothing.";
}());
