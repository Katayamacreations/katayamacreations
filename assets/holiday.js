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
