(function () {
  // ---------- Falling snow on every page ----------
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce) {
    var layer = document.createElement('div');
    layer.className = 'snow-layer';
    layer.setAttribute('aria-hidden', 'true');
    var count = window.innerWidth < 768 ? 14 : 60;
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

  var ns = 'http://www.w3.org/2000/svg';
  var garland = document.createElement('div');
  garland.className = 'garland';
  garland.setAttribute('aria-hidden', 'true');
  header.parentNode.insertBefore(garland, header.nextSibling);

  // Seeded random so the garland looks the same on every rebuild
  var seed;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  var H = 84, TOP = 12, SAG = 24;
  var BULB_COLORS = [
    ['#ff4d4d', '#b30000'], ['#ffd54a', '#c88a00'], ['#4dd86b', '#16872e'],
    ['#5aa9ff', '#1257b8'], ['#ff8a3d', '#c04a00'], ['#ff7ad9', '#b0198a']
  ];
  var BAUBLES = [['#e8323c', '#7a0c12'], ['#f2c14e', '#8a5a00'], ['#2f5fd0', '#0f2466'], ['#e8323c', '#7a0c12'], ['#c9d6e3', '#5d6b7a']];

  function build() {
    seed = 20261225;
    var px = garland.clientWidth || window.innerWidth;
    var sc = px < 768 ? 0.68 : 1;
    var W = px / sc;
    var swags = Math.max(2, Math.round(W / 250));
    var sw = W / swags;
    function yAt(t) { return TOP + SAG * 4 * t * (1 - t); }

    var defs = '<defs>' +
      '<filter id="gGlow" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="3.2"/></filter>' +
      '<linearGradient id="gRibbon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef3b3b"/><stop offset=".55" stop-color="#b3121b"/><stop offset="1" stop-color="#7d0a12"/></linearGradient>' +
      '<linearGradient id="gGold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6a1f"/><stop offset=".5" stop-color="#f6dc8a"/><stop offset="1" stop-color="#8a6a1f"/></linearGradient>' +
      '<radialGradient id="gCone" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#9a6a3c"/><stop offset="1" stop-color="#3e2412"/></radialGradient>';
    BULB_COLORS.forEach(function (c, i) {
      defs += '<radialGradient id="gB' + i + '" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></radialGradient>';
    });
    BAUBLES.forEach(function (c, i) {
      defs += '<radialGradient id="gO' + i + '" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".18" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></radialGradient>';
    });
    defs += '</defs>';

    // --- Pine branches: thousands of short needle strokes in layered greens ---
    var greens = ['#0b2b15', '#123f20', '#1a5a2c', '#24733a', '#3a8f4c'];
    var needles = greens.map(function () { return ''; });
    var frost = '';
    for (var s = 0; s < swags; s++) {
      var N = Math.round(sw / 3);
      for (var k = 0; k <= N; k++) {
        var t = k / N, x = s * sw + t * sw, y = yAt(t);
        for (var j = 0; j < 10; j++) {
          var layer = Math.min(4, Math.floor(rnd() * 5 + j / 3));
          var ox = (rnd() - 0.5) * 8, oy = (rnd() - 0.5) * 16;
          var ang = rnd() * Math.PI * 2, len = 5 + rnd() * 7;
          needles[layer] += 'M' + (x + ox).toFixed(1) + ' ' + (y + oy).toFixed(1) +
            'l' + (Math.cos(ang) * len).toFixed(1) + ' ' + (Math.sin(ang) * len * 0.8).toFixed(1);
        }
        if (rnd() < 0.35) {
          frost += 'M' + (x + (rnd() - 0.5) * 6).toFixed(1) + ' ' + (y - 6 - rnd() * 3).toFixed(1) + 'l' + ((rnd() - 0.5) * 6).toFixed(1) + ' ' + (rnd() * 1.5).toFixed(1);
        }
      }
    }
    var base = '';
    for (var s0 = 0; s0 < swags; s0++) {
      var x0 = s0 * sw;
      base += (s0 === 0 ? 'M' : 'L') + x0 + ' ' + TOP + ' Q ' + (x0 + sw / 2) + ' ' + (TOP + SAG * 2) + ' ' + (x0 + sw) + ' ' + TOP + ' ';
    }
    var branches =
      '<path d="' + base + '" stroke="#071f0e" stroke-width="20" fill="none" stroke-linecap="round"/>' +
      needles.map(function (d, i) {
        return '<path d="' + d + '" stroke="' + greens[i] + '" stroke-width="' + (i === 4 ? 1.1 : 1.5) + '" stroke-linecap="round" fill="none"/>';
      }).join('') +
      '<path d="' + frost + '" stroke="#eef4fb" stroke-width="1.3" stroke-linecap="round" opacity=".55" fill="none"/>';

    // --- String of lights: dark wire with C7-style bulbs and glow ---
    var wire = '', glows = '', bulbs = '', n = 0;
    for (var s1 = 0; s1 < swags; s1++) {
      var per = Math.max(5, Math.round(sw / 34));
      var wd = '';
      for (var q = 0; q <= 40; q++) {
        var tq = q / 40, wx = s1 * sw + tq * sw, wy = yAt(tq) + 4 + Math.sin(tq * Math.PI * per) * 2;
        wd += (q === 0 ? 'M' : 'L') + wx.toFixed(1) + ' ' + wy.toFixed(1);
      }
      wire += wd;
      for (var b = 0; b < per; b++) {
        var tb = (b + 0.5) / per;
        var bx = s1 * sw + tb * sw, by = yAt(tb) + 4 + Math.sin(tb * Math.PI * per) * 2;
        var ci = n % BULB_COLORS.length, tilt = ((rnd() - 0.5) * 30).toFixed(1);
        var delay = ((n * 0.53) % 2.4).toFixed(2) + 's';
        glows += '<circle class="g-glow" cx="' + bx.toFixed(1) + '" cy="' + (by + 9).toFixed(1) + '" r="7" fill="' + BULB_COLORS[ci][0] + '" filter="url(#gGlow)" style="animation-delay:' + delay + '"/>';
        bulbs += '<g transform="translate(' + bx.toFixed(1) + ' ' + by.toFixed(1) + ') rotate(' + tilt + ')">' +
          '<rect x="-2.4" y="-1" width="4.8" height="5" rx="1" fill="#1d2b1f" stroke="#0a120b" stroke-width=".5"/>' +
          '<path class="bulb" d="M0 3.6 C-3.6 5.4 -4.4 10.4 -2 13.6 C-1 15 1 15 2 13.6 C4.4 10.4 3.6 5.4 0 3.6 Z" fill="url(#gB' + ci + ')" style="animation-delay:' + delay + '"/>' +
          '<ellipse cx="-1.2" cy="7.6" rx=".8" ry="1.8" fill="#fff" opacity=".6"/>' +
        '</g>';
        n++;
      }
    }
    var lights = '<path d="' + wire + '" stroke="#142016" stroke-width="1.1" fill="none"/>' + glows + bulbs;

    // --- Glass baubles hanging from the low point of each swag ---
    var baubles = '';
    for (var s2 = 0; s2 < swags; s2++) {
      var ox2 = s2 * sw + sw / 2, oy2 = yAt(0.5) + 2;
      var drop = s2 % 2 ? 8 : 14, r = s2 % 2 ? 8.5 : 10;
      var bi = s2 % BAUBLES.length, cy = oy2 + drop + r + 3;
      baubles += '<g class="g-bauble" style="transform-origin:' + ox2.toFixed(1) + 'px ' + oy2.toFixed(1) + 'px;animation-delay:' + (-s2 * 0.9) + 's">' +
        '<path d="M' + ox2 + ' ' + oy2 + ' v' + drop + '" stroke="#d9b45a" stroke-width=".8"/>' +
        '<circle cx="' + ox2 + '" cy="' + cy + '" r="' + r + '" fill="url(#gO' + bi + ')"/>' +
        '<path d="M' + (ox2 - r * 0.92) + ' ' + (cy + 1) + ' Q ' + ox2 + ' ' + (cy + r * 0.45) + ' ' + (ox2 + r * 0.92) + ' ' + (cy + 1) + '" stroke="#f6dc8a" stroke-width="1" fill="none" opacity=".7"/>' +
        '<rect x="' + (ox2 - 2.6) + '" y="' + (cy - r - 3.2) + '" width="5.2" height="4" rx=".8" fill="url(#gGold)"/>' +
        '<ellipse cx="' + (ox2 - r * 0.38) + '" cy="' + (cy - r * 0.4) + '" rx="' + (r * 0.22) + '" ry="' + (r * 0.34) + '" transform="rotate(30 ' + (ox2 - r * 0.38) + ' ' + (cy - r * 0.4) + ')" fill="#fff" opacity=".55"/>' +
      '</g>';
    }

    // --- Velvet bows with pinecones where swags meet ---
    function cone(x, y, rot) {
      var g = '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')"><ellipse cx="0" cy="0" rx="4.2" ry="7.5" fill="url(#gCone)"/>';
      for (var i = -1; i <= 1; i++) g += '<path d="M-4 ' + (i * 3.4) + ' Q0 ' + (i * 3.4 + 2.6) + ' 4 ' + (i * 3.4) + '" stroke="#24140a" stroke-width=".8" fill="none"/>';
      return g + '</g>';
    }
    var bows = '';
    for (var s3 = 1; s3 < swags; s3++) {
      var X = s3 * sw, Y = TOP + 1;
      bows += cone(X - 9, Y + 9, 28) + cone(X + 9, Y + 9, -28) +
        '<g>' +
        '<path d="M' + X + ' ' + (Y + 2) + ' C' + (X - 6) + ' ' + (Y + 14) + ' ' + (X - 9) + ' ' + (Y + 24) + ' ' + (X - 13) + ' ' + (Y + 32) + ' L' + (X - 7) + ' ' + (Y + 29) + ' L' + (X - 6) + ' ' + (Y + 35) + ' C' + (X - 3) + ' ' + (Y + 24) + ' ' + (X - 1) + ' ' + (Y + 14) + ' ' + (X + 1) + ' ' + (Y + 4) + ' Z" fill="url(#gRibbon)"/>' +
        '<path d="M' + X + ' ' + (Y + 2) + ' C' + (X + 6) + ' ' + (Y + 14) + ' ' + (X + 9) + ' ' + (Y + 24) + ' ' + (X + 13) + ' ' + (Y + 32) + ' L' + (X + 7) + ' ' + (Y + 29) + ' L' + (X + 6) + ' ' + (Y + 35) + ' C' + (X + 3) + ' ' + (Y + 24) + ' ' + (X + 1) + ' ' + (Y + 14) + ' ' + (X - 1) + ' ' + (Y + 4) + ' Z" fill="url(#gRibbon)"/>' +
        '<path d="M' + X + ' ' + Y + ' C' + (X - 8) + ' ' + (Y - 12) + ' ' + (X - 20) + ' ' + (Y - 8) + ' ' + (X - 18) + ' ' + Y + ' C' + (X - 17) + ' ' + (Y + 7) + ' ' + (X - 7) + ' ' + (Y + 6) + ' ' + X + ' ' + Y + ' Z" fill="url(#gRibbon)" stroke="#6a0810" stroke-width=".6"/>' +
        '<path d="M' + X + ' ' + Y + ' C' + (X + 8) + ' ' + (Y - 12) + ' ' + (X + 20) + ' ' + (Y - 8) + ' ' + (X + 18) + ' ' + Y + ' C' + (X + 17) + ' ' + (Y + 7) + ' ' + (X + 7) + ' ' + (Y + 6) + ' ' + X + ' ' + Y + ' Z" fill="url(#gRibbon)" stroke="#6a0810" stroke-width=".6"/>' +
        '<path d="M' + (X - 15) + ' ' + (Y - 2) + ' Q' + (X - 9) + ' ' + (Y - 7) + ' ' + (X - 4) + ' ' + (Y - 2) + ' M' + (X + 15) + ' ' + (Y - 2) + ' Q' + (X + 9) + ' ' + (Y - 7) + ' ' + (X + 4) + ' ' + (Y - 2) + '" stroke="#ff7a7a" stroke-width="1" fill="none" opacity=".6"/>' +
        '<rect x="' + (X - 4) + '" y="' + (Y - 4.5) + '" width="8" height="9" rx="2.5" fill="#a10f18" stroke="#6a0810" stroke-width=".6"/>' +
        '<path d="M' + (X - 2) + ' ' + (Y - 3) + ' h3" stroke="#ff8a8a" stroke-width="1" stroke-linecap="round" opacity=".7"/>' +
        '</g>';
    }

    garland.style.height = (H * sc) + 'px';
    garland.innerHTML =
      '<svg viewBox="0 0 ' + W.toFixed(1) + ' ' + H + '" preserveAspectRatio="none">' +
        defs + branches + lights + baubles + bows +
      '</svg>';
  }

  build();
  var lastW = garland.clientWidth, rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      if (garland.clientWidth !== lastW) { lastW = garland.clientWidth; build(); }
    }, 200);
  });
})();

(function () {
  if (sessionStorage.getItem('_v')) return;
  sessionStorage.setItem('_v', '1');
  var img = new Image();
  img.src = '/api/track?path=' + encodeURIComponent(location.pathname);
})();
