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


  // every prime, one row each: its inner bits, 1 orange, 0 black
  var cL = document.getElementById('plist'), plN = document.getElementById('plN'), plPx = document.getElementById('plPx');
  var plR = document.getElementById('plR'), plL = document.getElementById('plL'), plE = document.getElementById('plE'), alignR = true, PL = [];
  for (var q = 3; q < N && PL.length < 30000; q += 2) if (isP(q)) PL.push(q);
  function drawL(){
    var R = +plN.value, px = +plPx.value, MAXH = 30000;
    while (px > 1 && R * px > MAXH) px--;
    if (R * px > MAXH) R = Math.floor(MAXH / px);
    plPx.value = px;
    var ends = plE.checked, wmax = PL[R - 1].toString(2).length - (ends ? 0 : 2);
    document.getElementById('plNv').textContent = fmt(R) + ' (3 to ' + fmt(PL[R - 1]) + ')';
    document.getElementById('plPxv').textContent = px;
    var W = Math.max(wmax, 1) * px, H = R * px;
    cL.width = W; cL.height = H;
    var g = cL.getContext('2d'), lo = css('--lo'), mu = css('--edge');
    g.clearRect(0, 0, W, H);
    for (var i = 0; i < R; i++){
      var b = PL[i].toString(2), inner = b.slice(1, -1), row = ends ? b : inner, x0 = alignR ? wmax - row.length : 0;
      for (var j = 0; j < row.length; j++){
        var isEnd = ends && (j === 0 || j === row.length - 1);
        g.fillStyle = isEnd ? mu : (row[j] === '1' ? lo : '#000');
        g.fillRect((x0 + j) * px, i * px, px, px);
      }
    }
    cL._px = px; cL._R = R; cL._w = wmax;
  }
  function setAlign(r){ alignR = r; plR.setAttribute('aria-pressed', r); plL.setAttribute('aria-pressed', !r); drawL(); }
  plR.addEventListener('click', function(){ setAlign(true); });
  plL.addEventListener('click', function(){ setAlign(false); });
  plN.addEventListener('input', drawL); plPx.addEventListener('input', drawL); plE.addEventListener('change', drawL);
  cL.addEventListener('mousemove', function(e){
    var r = cL.getBoundingClientRect(), row = Math.floor((e.clientY - r.top) / cL._px), out = document.getElementById('plistout');
    if (row < 0 || row >= cL._R) return;
    var pr = PL[row], b = pr.toString(2), inner = b.slice(1, -1);
    out.textContent = 'Prime ' + fmt(row + 1) + ' (counting from 3): ' + fmt(pr) + ' = ' + b + '. Inner bits ' + (inner || '(none)') + (inner ? ' = ' + fmt(parseInt(inner, 2)) : '') + '.';
  });

  drawS(); drawA(); drawL();
  if (window.matchMedia) window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', function(){ drawS(); drawA(); drawL(); });
})();
