(function () {
  // ---------- Falling snow on every page ----------
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce) {
    var layer = document.createElement('div');
    layer.className = 'snow-layer';
    layer.setAttribute('aria-hidden', 'true');
    var count = window.innerWidth < 768 ? 30 : 60;
    var glyphs = ['❄', '❅', '❆', '•'];
    for (var i = 0; i < count; i++) {
      var f = document.createElement('span');
      f.className = 'snowflake';
      f.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
      var size = 8 + Math.random() * 16;
      var fall = 8 + Math.random() * 12;
      f.style.left = (Math.random() * 100) + 'vw';
      f.style.fontSize = size + 'px';
      f.style.opacity = (0.4 + Math.random() * 0.6).toFixed(2);
      f.style.animationDuration = fall + 's, ' + (2 + Math.random() * 3) + 's';
      f.style.animationDelay = (-Math.random() * fall) + 's, ' + (-Math.random() * 3) + 's';
      layer.appendChild(f);
    }
    document.body.appendChild(layer);
  }

  // ---------- Christmas garland, home page only ----------
  var path = location.pathname.replace(/\/index\.html$/, '/');
  if (path !== '/') return;

  var header = document.querySelector('header');
  if (!header) return;

  var W = 1200, H = 64, sag = 26;
  var ns = 'http://www.w3.org/2000/svg';
  var svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  svg.setAttribute('preserveAspectRatio', 'none');

  // Garland swags: several drooping arcs across the width
  var swags = 5, sw = W / swags;
  var greens = ['#1f5e2e', '#2e7d3c', '#174a24'];
  function yAt(t) { return 6 + sag * 4 * t * (1 - t); } // parabola within each swag

  // Draw thick layered needle strokes
  for (var layerIdx = 0; layerIdx < 3; layerIdx++) {
    var d = '';
    for (var s = 0; s < swags; s++) {
      var x0 = s * sw, x1 = x0 + sw;
      d += (s === 0 ? 'M' : 'L') + x0 + ' 6 Q ' + (x0 + sw / 2) + ' ' + (6 + sag * 2) + ' ' + x1 + ' 6 ';
    }
    var p = document.createElementNS(ns, 'path');
    p.setAttribute('d', d);
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke', greens[layerIdx]);
    p.setAttribute('stroke-width', 16 - layerIdx * 4);
    p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('stroke-dasharray', layerIdx === 0 ? 'none' : '3 4');
    svg.appendChild(p);
  }

  // Needle tufts along the garland
  for (var s2 = 0; s2 < swags; s2++) {
    for (var k = 0; k <= 24; k++) {
      var t = k / 24;
      var cx = s2 * sw + t * sw;
      var cy = yAt(t);
      var tuft = document.createElementNS(ns, 'circle');
      tuft.setAttribute('cx', cx + (Math.random() - 0.5) * 6);
      tuft.setAttribute('cy', cy + (Math.random() - 0.5) * 6);
      tuft.setAttribute('r', 4 + Math.random() * 3);
      tuft.setAttribute('fill', greens[k % 3]);
      svg.appendChild(tuft);
    }
  }

  // Twinkling bulbs and ornaments
  var colors = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#ff7043', '#ffffff'];
  var n = 0;
  for (var s3 = 0; s3 < swags; s3++) {
    for (var b = 1; b < 8; b++) {
      var tb = b / 8;
      var bx = s3 * sw + tb * sw;
      var by = yAt(tb) + 8;
      var color = colors[n % colors.length];
      var g = document.createElementNS(ns, 'g');
      var bulb = document.createElementNS(ns, 'ellipse');
      bulb.setAttribute('class', 'bulb');
      bulb.setAttribute('cx', bx);
      bulb.setAttribute('cy', by);
      bulb.setAttribute('rx', 4);
      bulb.setAttribute('ry', 6);
      bulb.setAttribute('fill', color);
      bulb.style.filter = 'drop-shadow(0 0 4px ' + color + ')';
      bulb.style.animationDelay = (n % 4) * 0.4 + 's';
      g.appendChild(bulb);
      svg.appendChild(g);
      n++;
    }
    // Red bow where swags meet
    var bowX = (s3 + 1) * sw;
    if (s3 < swags - 1) {
      var bow = document.createElementNS(ns, 'g');
      bow.innerHTML =
        '<path d="M' + bowX + ' 8 l-14 -7 v14 z" fill="#c62828"/>' +
        '<path d="M' + bowX + ' 8 l14 -7 v14 z" fill="#c62828"/>' +
        '<path d="M' + bowX + ' 10 l-6 18 l4 -2 l2 4 z" fill="#b71c1c"/>' +
        '<path d="M' + bowX + ' 10 l6 18 l-4 -2 l-2 4 z" fill="#b71c1c"/>' +
        '<circle cx="' + bowX + '" cy="8" r="4.5" fill="#e53935"/>';
      svg.appendChild(bow);
    }
  }

  var garland = document.createElement('div');
  garland.className = 'garland';
  garland.setAttribute('aria-hidden', 'true');
  garland.appendChild(svg);
  header.parentNode.insertBefore(garland, header.nextSibling);
})();

(function () {
  if (sessionStorage.getItem('_v')) return;
  sessionStorage.setItem('_v', '1');
  var img = new Image();
  img.src = '/api/track?path=' + encodeURIComponent(location.pathname);
})();

// ---------- Christmas countdown with Santa's sleigh (home page only) ----------
(function () {
  var path = location.pathname.replace(/\/index\.html$/, '/');
  if (path !== '/') return;

  // Hide at 12:00 PM Pacific (PST, UTC-8) on Christmas Day 2026 = 20:00 UTC
  var HIDE_AT = Date.UTC(2026, 11, 25, 20, 0, 0);
  if (Date.now() >= HIDE_AT) return;

  var box = document.createElement('div');
  box.className = 'xmas-countdown';
  box.setAttribute('role', 'timer');
  box.setAttribute('aria-live', 'off');
  box.innerHTML =
    '<svg class="xmas-sleigh" viewBox="0 0 160 56" aria-hidden="true">' +
      // reins
      '<path d="M30 22 Q62 30 96 30" stroke="#d4af37" stroke-width="1" fill="none"/>' +
      // reindeer (two)
      [8, 30].map(function (x) {
        return '<g class="xmas-deer" transform="translate(' + x + ' 0)">' +
          '<path d="M2 8 l-3 -6 M2 8 l2 -7 M6 8 l2 -7 M6 8 l5 -5" stroke="#8d6e63" stroke-width="1.4" stroke-linecap="round" fill="none"/>' +
          '<ellipse cx="4" cy="11" rx="3.2" ry="2.8" fill="#795548"/>' +
          '<circle cx="1.2" cy="11.6" r="1.4" fill="#e53935"/>' +
          '<path d="M6 13 Q9 17 10 19" stroke="#795548" stroke-width="3" fill="none"/>' +
          '<ellipse cx="15" cy="21" rx="7" ry="4" fill="#795548"/>' +
          '<path d="M10 24 l-2 6 M12 24 l1 6 M18 24 l2 6 M20 24 l3 5" stroke="#5d4037" stroke-width="1.5" stroke-linecap="round"/>' +
        '</g>';
      }).join('') +
      // Santa
      '<g>' +
        '<ellipse cx="112" cy="24" rx="9" ry="8" fill="#d32f2f"/>' +
        '<circle cx="110" cy="14" r="5" fill="#ffccbc"/>' +
        '<path d="M105 15 Q110 24 115 15 Z" fill="#fff"/>' +
        '<path d="M104 12 Q110 2 118 6 L116 11 Z" fill="#d32f2f"/>' +
        '<circle cx="118.5" cy="6" r="1.8" fill="#fff"/>' +
        '<rect x="104" y="10.5" width="12" height="2.4" rx="1.2" fill="#fff"/>' +
        '<path d="M104 24 L97 29" stroke="#d32f2f" stroke-width="3" stroke-linecap="round"/>' +
      '</g>' +
      // gift sack
      '<path d="M124 28 Q122 14 132 12 Q142 14 138 28 Z" fill="#6d4c41"/>' +
      '<rect x="126" y="9" width="6" height="6" fill="#43a047"/><rect x="133" y="8" width="5" height="7" fill="#fdd835"/>' +
      // sleigh body
      '<path d="M94 26 H144 Q150 26 148 34 L144 40 H100 Q94 40 94 32 Z" fill="#c62828" stroke="#d4af37" stroke-width="1.2"/>' +
      '<path d="M98 33 H142" stroke="#d4af37" stroke-width="0.8"/>' +
      // runner
      '<path d="M100 40 v6 M140 40 v6 M90 48 H146 Q154 48 154 42" stroke="#d4af37" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
    '</svg>' +
    '<div class="xmas-title">Christmas Countdown</div>' +
    '<div class="xmas-time"></div>';
  document.body.appendChild(box);

  var timeEl = box.querySelector('.xmas-time');

  function unit(n, label) {
    return '<span><b>' + n + '</b><small>' + label + '</small></span>';
  }

  var timer;
  function tick() {
    var now = new Date();
    if (now.getTime() >= HIDE_AT) {
      clearInterval(timer);
      box.remove();
      return;
    }
    var y = now.getFullYear();
    // Christmas Day itself
    if (now.getMonth() === 11 && now.getDate() === 25) {
      timeEl.innerHTML = '<span class="xmas-merry">Merry Christmas! 🎄</span>';
      box.setAttribute('aria-label', 'Merry Christmas!');
      return;
    }
    var target = new Date(y, 11, 25);
    var diff = Math.max(0, target - now);
    var d = Math.floor(diff / 86400000);
    var h = Math.floor(diff / 3600000) % 24;
    var m = Math.floor(diff / 60000) % 60;
    var s = Math.floor(diff / 1000) % 60;
    function pad(v) { return v < 10 ? '0' + v : '' + v; }
    timeEl.innerHTML = unit(d, d === 1 ? 'day' : 'days') + unit(pad(h), 'hrs') + unit(pad(m), 'min') + unit(pad(s), 'sec');
    box.setAttribute('aria-label', d + ' days, ' + h + ' hours and ' + m + ' minutes until Christmas');
  }
  tick();
  timer = setInterval(tick, 1000);
})();
