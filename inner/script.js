// The Inner Bits: odd numbers as 1 + inner bits + 1, grouped by length (register k = k + 2 bits).
(function(){
  'use strict';
  var N = 1 << 22;
  var comp = new Uint8Array(N); comp[0] = comp[1] = 1;
  for (var i = 2; i * i < N; i++) if (!comp[i]) for (var j = i * i; j < N; j += i) comp[j] = 1;
  function isP(n){ return n < N && !comp[n]; }
  function num(k, v){ return Math.pow(2, k + 1) + 2 * v + 1; }
  function bits(v, k){ var s = v.toString(2); while (s.length < k) s = '0' + s; return k ? s : ''; }
  function css(name){ return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
  function fmt(x){ return x.toLocaleString('en-US'); }
  function share(c, t){ return (63 * c / t).toFixed(1) + ' of 63 (' + (100 * c / t).toFixed(1) + '%)'; }
  function primeRegs(fn, maxK){ var r = []; for (var k = 0; k <= maxK; k++){ var n = fn(k); if (n !== null && isP(n)) r.push(k); } return r; }

  // first registers
  var first = document.getElementById('first'), fout = document.getElementById('firstout');
  for (var k = 0; k <= 4; k++){
    var row = document.createElement('div'); row.className = 'rrow';
    var lab = document.createElement('span');
    lab.textContent = 'reg ' + k + ' (' + (k + 2) + ' bits)';
    row.appendChild(lab);
    var cells = document.createElement('div'); cells.className = 'rcells';
    for (var v = 0; v < (1 << k); v++){
      var n = num(k, v), b = document.createElement('button');
      b.type = 'button'; b.className = 'ib' + (isP(n) ? ' p' : '');
      b.innerHTML = '<span class="end">1</span>' + bits(v, k) + '<span class="end">1</span><small>' + n + '</small>';
      b.dataset.k = k; b.dataset.v = v;
      b.addEventListener('click', function(){
        var kk = +this.dataset.k, vv = +this.dataset.v, nn = num(kk, vv);
        first.querySelectorAll('.cur').forEach(function(e){ e.classList.remove('cur'); });
        this.classList.add('cur');
        fout.textContent = nn + ' = ' + nn.toString(2) + ' in binary. ' +
          (kk ? 'Inner bits ' + bits(vv, kk) + ' = ' + vv + '. ' : 'No inner bits. ') +
          (isP(nn) ? 'Prime.' : 'Not prime: ' + factor(nn) + '.');
      });
      cells.appendChild(b);
    }
    row.appendChild(cells); first.appendChild(row);
  }
  function factor(n){ var f = [], p = 2; while (p * p <= n){ while (n % p === 0){ f.push(p); n /= p; } p++; } if (n > 1) f.push(n); return f.join(' \u00d7 '); }

  // stretched map
  var cS = document.getElementById('mapS'), depth = document.getElementById('depth'), dv = document.getElementById('depthv');
  var LAB = 130, PADT = 8;
  function drawS(){
    var K = +depth.value; dv.textContent = '0 to ' + K;
    var rh = Math.max(18, Math.floor(520 / (K + 1))), W = cS.width, H = (K + 1) * rh + PADT;
    cS.height = H;
    var g = cS.getContext('2d'), pr = css('--pr'), off = css('--line'), mu = css('--muted');
    g.clearRect(0, 0, W, H);
    g.font = '13px "IBM Plex Mono", monospace'; g.textBaseline = 'middle';
    var w = W - LAB;
    for (var k = 0; k <= K; k++){
      var y = PADT + k * rh, cnt = 1 << k, cw = w / cnt;
      g.fillStyle = mu; g.fillText('reg ' + k, 6, y + rh / 2);
      g.fillStyle = off; g.fillRect(LAB, y + 2, w, rh - 4);
      g.fillStyle = pr;
      for (var v = 0; v < cnt; v++) if (isP(num(k, v))){
        var x0 = LAB + v * cw;
        g.fillRect(x0, y + 2, Math.max(cw - (cw > 4 ? 1 : 0), 0.6), rh - 4);
      }
    }
    cS._rh = rh; cS._K = K;
  }
  depth.addEventListener('input', drawS);
  cS.addEventListener('mousemove', function(e){
    var r = cS.getBoundingClientRect(), x = (e.clientX - r.left) * cS.width / r.width, y = (e.clientY - r.top) * cS.height / r.height;
    var k = Math.floor((y - PADT) / cS._rh), out = document.getElementById('mapSout');
    if (k < 0 || k > cS._K || x < LAB) return;
    var v = Math.min((1 << k) - 1, Math.floor((x - LAB) / (cS.width - LAB) * (1 << k))), n = num(k, v);
    out.textContent = 'Register ' + k + ', inner ' + (k ? bits(v, k) + ' = ' + fmt(v) : '(none)') + ': ' + fmt(n) + (isP(n) ? ', prime.' : ', not prime.');
  });

  // aligned map
  var cA = document.getElementById('mapA'), bL = document.getElementById('alL'), bR = document.getElementById('alR');
  var KA = 8, right = false;
  function drawA(){
    var W = cA.width, cols = 1 << KA, cw = (W - LAB) / cols, rh = 46, H = (KA + 1) * rh + PADT;
    cA.height = H;
    var g = cA.getContext('2d'), pr = css('--pr'), off = css('--line'), mu = css('--muted');
    g.clearRect(0, 0, W, H);
    g.font = '13px "IBM Plex Mono", monospace'; g.textBaseline = 'middle';
    for (var k = 0; k <= KA; k++){
      var y = PADT + k * rh, cnt = 1 << k;
      g.fillStyle = mu; g.fillText('reg ' + k, 6, y + rh / 2);
      for (var v = 0; v < cnt; v++){
        var col = right ? cols - cnt + v : v;
        g.fillStyle = isP(num(k, v)) ? pr : off;
        g.fillRect(LAB + col * cw, y + 2, Math.max(cw - 1, 1), rh - 4);
      }
    }
    cA._cw = cw; cA._rh = rh;
  }
  function setAl(r){ right = r; bL.setAttribute('aria-pressed', !r); bR.setAttribute('aria-pressed', r); drawA(); }
  bL.addEventListener('click', function(){ setAl(false); });
  bR.addEventListener('click', function(){ setAl(true); });
  cA.addEventListener('mousemove', function(e){
    var r = cA.getBoundingClientRect(), x = (e.clientX - r.left) * cA.width / r.width;
    if (x < LAB) return;
    var col = Math.floor((x - LAB) / cA._cw), cols = 1 << KA, out = document.getElementById('mapAout'), regs, txt;
    if (!right){
      var v = col, c = 2 * v + 1;
      regs = primeRegs(function(k){ return v < (1 << k) ? num(k, v) : null; }, 20);
      txt = 'Inner value ' + v + ' (bits ' + (v ? v.toString(2) : '0') + ' with zeros in front): the family 2^n + ' + c + '.';
    } else {
      var w = cols - 1 - col, c2 = 2 * w + 1;
      regs = primeRegs(function(k){ return w < (1 << k) ? Math.pow(2, k + 2) - c2 : null; }, 20);
      txt = 'All ones minus ' + w + ': the family 2^n \u2212 ' + c2 + '.';
    }
    out.textContent = txt + ' Prime in registers ' + (regs.length ? regs.join(', ') : 'none') + ' (checked to register 20).';
  });

  // counts
  var t = '<thead><tr><th scope="col">Register</th><th scope="col">Numbers</th><th scope="col">Odd numbers</th><th scope="col">Prime</th><th scope="col">Share prime</th></tr></thead><tbody>';
  for (var k2 = 0; k2 <= 20; k2++){
    var c3 = 0, tot = 1 << k2;
    for (var v2 = 0; v2 < tot; v2++) if (isP(num(k2, v2))) c3++;
    t += '<tr><th scope="row">' + k2 + '</th><td class="mono">' + fmt(Math.pow(2, k2 + 1)) + ' to ' + fmt(Math.pow(2, k2 + 2) - 1) + '</td><td class="mono">' + fmt(tot) + '</td><td class="mono">' + fmt(c3) + '</td><td class="mono">' + share(c3, tot) + '</td></tr>';
  }
  document.getElementById('cnt').innerHTML = t + '</tbody>';


  // one pixel per number: row k = register k, 2^k pixels, orange prime, black not
  var cP = document.getElementById('pyr'), pyK = document.getElementById('pyK'), pyPx = document.getElementById('pyPx');
  var pyC = document.getElementById('pyC'), pyM = document.getElementById('pyM'), centred = false, MAXW = 16384;
  function hexrgb(h){ var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(h) || [0,'d9','77','2f']; return [parseInt(m[1],16), parseInt(m[2],16), parseInt(m[3],16)]; }
  function drawP(){
    var K = +pyK.value, px = +pyPx.value;
    while (px > 1 && (1 << K) * px > MAXW) px--;
    pyPx.value = px;
    document.getElementById('pyKv').textContent = '0 to ' + K;
    document.getElementById('pyPxv').textContent = px;
    var Wc = (1 << K), W = Wc * px, H = (K + 1) * px;
    cP.width = W; cP.height = H;
    var g = cP.getContext('2d'), img = g.createImageData(W, H), d = img.data, on = hexrgb(css('--lo'));
    for (var k = 0; k <= K; k++){
      var cnt = 1 << k, x0 = centred ? (Wc - cnt) / 2 : 0;
      for (var v = 0; v < cnt; v++){
        var c = isP(num(k, v)) ? on : [0, 0, 0];
        for (var yy = k * px; yy < (k + 1) * px; yy++){
          var o = (yy * W + Math.floor((x0 + v) * px)) * 4;
          for (var xx = 0; xx < px; xx++, o += 4){ d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; }
        }
      }
    }
    g.putImageData(img, 0, 0);
    cP._px = px; cP._K = K;
  }
  function setPy(c){ centred = c; pyC.setAttribute('aria-pressed', !c); pyM.setAttribute('aria-pressed', c); drawP(); }
  pyC.addEventListener('click', function(){ setPy(false); });
  pyM.addEventListener('click', function(){ setPy(true); });
  pyK.addEventListener('input', drawP); pyPx.addEventListener('input', drawP);
  cP.addEventListener('mousemove', function(e){
    var r = cP.getBoundingClientRect(), px = cP._px, K = cP._K;
    var k = Math.floor((e.clientY - r.top) / px), col = (e.clientX - r.left) / px, out = document.getElementById('pyrout');
    if (k < 0 || k > K) return;
    var cnt = 1 << k, v = centred ? col - ((1 << K) - cnt) / 2 : col;
    v = Math.floor(v);
    if (v < 0 || v >= cnt){ out.textContent = 'Row ' + k + ' has ' + fmt(cnt) + ' pixels.'; return; }
    var n = num(k, v);
    out.textContent = 'Row ' + k + ', pixel ' + (v + 1) + ': ' + fmt(n) + ' = ' + n.toString(2) + (isP(n) ? ', prime (orange).' : ', not prime (black).');
  });

  // a new row at every prime: row = prime, then the odd numbers up to the next prime
  var cR = document.getElementById('prow'), prN = document.getElementById('prN'), prPx = document.getElementById('prPx'), PR = [];
  for (var q = 3; q < N && PR.length < 16001; q += 2) if (isP(q)) PR.push(q);
  function drawR(){
    var R = +prN.value, px = +prPx.value, MAXH = 16384;
    while (px > 1 && R * px > MAXH) px--;
    if (R * px > MAXH) R = MAXH;
    prPx.value = px;
    document.getElementById('prNv').textContent = fmt(R) + ' (3 to ' + fmt(PR[R - 1]) + ')';
    document.getElementById('prPxv').textContent = px;
    var wmax = 1;
    for (var i = 0; i < R; i++) wmax = Math.max(wmax, (PR[i + 1] - PR[i]) / 2);
    var W = wmax * px, H = R * px;
    cR.width = W; cR.height = H;
    var g = cR.getContext('2d'), lo = css('--lo');
    g.clearRect(0, 0, W, H);
    for (var j = 0; j < R; j++){
      var len = (PR[j + 1] - PR[j]) / 2;
      g.fillStyle = '#000'; g.fillRect(px, j * px, (len - 1) * px, px);
      g.fillStyle = lo; g.fillRect(0, j * px, px, px);
    }
    cR._px = px; cR._R = R;
  }
  prN.addEventListener('input', drawR); prPx.addEventListener('input', drawR);
  cR.addEventListener('mousemove', function(e){
    var r = cR.getBoundingClientRect(), px = cR._px, row = Math.floor((e.clientY - r.top) / px), col = Math.floor((e.clientX - r.left) / px);
    if (row < 0 || row >= cR._R) return;
    var p0 = PR[row], gap = PR[row + 1] - p0, len = gap / 2, out = document.getElementById('prowout');
    var t = 'Row ' + fmt(row + 1) + ': the prime ' + fmt(p0) + ', next prime ' + fmt(PR[row + 1]) + ', gap ' + gap + ', so ' + len + (len === 1 ? ' pixel' : ' pixels') + '.';
    if (col >= 0 && col < len) t += ' This pixel is ' + fmt(p0 + 2 * col) + (col ? ' = ' + factor(p0 + 2 * col) + '.' : ' (prime).');
    out.textContent = t;
  });

  drawS(); drawA(); drawP(); drawR();
  if (window.matchMedia) window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', function(){ drawS(); drawA(); drawP(); drawR(); });
})();
