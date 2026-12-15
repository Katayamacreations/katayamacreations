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

// ---------- Christmas countdown with Santa's sleigh (home page only) ----------
(function () {
  var path = location.pathname.replace(/\/index\.html$/, '/');
  if (path !== '/') return;

  // Hide at 12:00 PM Pacific (PST, UTC-8) on Christmas Day 2026 = 20:00 UTC
  var HIDE_AT = Date.UTC(2026, 11, 25, 20, 0, 0);
  if (Date.now() >= HIDE_AT) return;

  var SIL = '#0d0719'; // silhouette colour against the moon

  // A leaping reindeer, facing left (~46 x 30 units)
  function reindeer(x, y, s, cls, nose) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="' + cls + '">' +
      // antlers
      '<path d="M8 3.5 C7.5 -0.5 10 -3.5 13.5 -4.5 M10.2 -1.2 L7.6 -3.4 M12 -3.6 L11.4 -6.6 M9.6 3 C11.6 0.6 14.6 -0.4 17 -2.6 M14.4 -0.4 L15 -3.6" stroke="' + SIL + '" stroke-width="1.1" stroke-linecap="round" fill="none"/>' +
      // neck + head + ear
      '<path d="M15 13.5 C12.5 10.5 10.5 8.5 8.8 6.6 L11.6 5 C13.6 7.2 16.4 9.4 19 11.2 Z" fill="' + SIL + '"/>' +
      '<ellipse cx="7" cy="5.6" rx="3.7" ry="2.3" transform="rotate(-14 7 5.6)" fill="' + SIL + '"/>' +
      '<path d="M4.2 5 L0.8 6.8 L4.4 7.8 Z" fill="' + SIL + '"/>' +
      '<path d="M9.4 3.6 L12 2 L11.2 4.6 Z" fill="' + SIL + '"/>' +
      // body + tail
      '<path d="M14 12 C18.5 8.6 30 8.8 36 10.8 C40.4 12.2 41 16.4 38 18.2 C32 20.4 20 20.4 15 18.4 C12 17.2 12 13.4 14 12 Z" fill="' + SIL + '"/>' +
      '<path d="M38 12 L41.6 10 L40.4 13.6 Z" fill="' + SIL + '"/>' +
      // front legs tucked, hind legs stretched back
      '<g class="deer-legs-f"><path d="M16.5 17 L12.5 19.5 L9.5 17.2 M19 18.4 L15.6 22.4 L12.2 21.4" stroke="' + SIL + '" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>' +
      '<g class="deer-legs-h"><path d="M35.4 17 L40.4 20.2 L45.4 21 M33 18.4 L37 23.2 L42 25" stroke="' + SIL + '" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>' +
      (nose ? '<circle class="rudolph-nose" cx="1.2" cy="6.9" r="1.5" fill="#ff3b30"/>' : '') +
    '</g></g>';
  }

  // Santa in his sleigh, facing left (~58 x 28 units)
  var sleigh =
    '<g transform="translate(146 28) scale(0.6)"><g class="xmas-sleigh-body">' +
      // gift sack
      '<path d="M31 13 C28 6 32 0.5 37.5 -0.5 C39.5 -1.4 42 0.5 41 2.6 C45.5 5.6 45.5 11 43.4 14 Z" fill="' + SIL + '"/>' +
      // Santa: body, head, hat with pompom, arm holding reins
      '<ellipse cx="24" cy="10" rx="7.2" ry="6.2" fill="' + SIL + '"/>' +
      '<circle cx="20.8" cy="3" r="3.3" fill="' + SIL + '"/>' +
      '<path d="M17.4 2.2 C18.4 -3.2 25 -4.4 28.6 -0.8 L30.6 2.4 L23.6 1.2 Z" fill="' + SIL + '"/>' +
      '<circle cx="31" cy="2.8" r="1.4" fill="' + SIL + '"/>' +
      '<path d="M19.5 8.5 L11 6.5" stroke="' + SIL + '" stroke-width="2.4" stroke-linecap="round"/>' +
      // sleigh body with curled front
      '<path d="M4 8 C2 3.6 6.4 0.8 9.4 3 C11.4 4.8 9.8 8 7.4 7.2 L10.4 14 L44 14 L46 4 L52.4 3.6 C53.6 3.6 54 4.6 53.4 5.4 L50.4 18 C49.8 19 49 19.4 48 19.4 L12.4 19.6 C8.4 19.6 6 14.4 4 8 Z" fill="' + SIL + '"/>' +
      // runner and struts
      '<path d="M14 19 L14 23.4 M44 19 L44 23.4 M1 23.4 L50 23.4 C54 23.4 56.4 21.6 56.4 18.8 M1 23.4 C-1.4 23.4 -2.6 21.4 -1.2 19.8" stroke="' + SIL + '" stroke-width="1.6" stroke-linecap="round" fill="none"/>' +
    '</g></g>';

  // Moon with craters
  var moon =
    '<circle cx="112" cy="48" r="58" fill="url(#xmMoonGlow)"/>' +
    '<circle cx="112" cy="48" r="38" fill="url(#xmMoon)"/>' +
    '<circle cx="99" cy="34" r="6" fill="#d9d2b8" opacity=".5"/>' +
    '<circle cx="127" cy="62" r="8" fill="#d9d2b8" opacity=".4"/>' +
    '<circle cx="124" cy="30" r="3.5" fill="#d9d2b8" opacity=".45"/>' +
    '<circle cx="95" cy="64" r="4" fill="#d9d2b8" opacity=".35"/>' +
    '<circle cx="138" cy="46" r="2.5" fill="#d9d2b8" opacity=".4"/>';

  // Stars
  var stars = '';
  var starPts = [[10,10],[28,26],[44,8],[24,52],[56,18],[40,40],[178,8],[196,22],[214,10],[230,30],[186,40],[220,56],[200,66],[12,70],[170,24]];
  starPts.forEach(function (p, i) {
    stars += '<circle class="xm-star" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i % 3 === 0 ? 1.1 : 0.7) + '" fill="#fff" style="animation-delay:' + (i * 0.37 % 3).toFixed(2) + 's"/>';
  });

  // Snowy hills with pines and a lit cottage
  function pine(x, y, h) {
    var w = h * 0.42;
    return '<path d="M' + x + ' ' + (y - h) + ' L' + (x + w) + ' ' + y + ' L' + (x - w) + ' ' + y + ' Z" fill="#14301f"/>' +
      '<path d="M' + x + ' ' + (y - h) + ' L' + (x + w * 0.45) + ' ' + (y - h * 0.5) + ' L' + (x - w * 0.45) + ' ' + (y - h * 0.5) + ' Z" fill="#e8eef7" opacity=".85"/>';
  }
  var ground =
    '<path d="M0 98 C40 86 80 92 120 96 C160 100 200 84 240 90 L240 110 L0 110 Z" fill="#c9d3e6"/>' +
    pine(18, 96, 16) + pine(32, 94, 22) + pine(46, 96, 13) + pine(204, 92, 18) + pine(220, 91, 24) +
    // cottage
    '<path d="M150 99 L150 89 L158 83 L166 89 L166 99 Z" fill="#2b1a3d"/>' +
    '<path d="M147.5 90 L158 81.5 L168.5 90" stroke="#eef3fb" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
    '<rect x="161.5" y="81" width="2.4" height="5" fill="#2b1a3d"/>' +
    '<rect class="xm-window" x="153" y="91" width="4" height="4" fill="#ffcf6b"/>' +
    '<path d="M0 104 C60 96 120 106 180 100 C210 97 228 100 240 102 L240 110 L0 110 Z" fill="#eef3fb"/>';

  // Sparkle trail behind the sleigh
  var trail = '';
  for (var t = 0; t < 9; t++) {
    trail += '<circle class="xm-dust" cx="' + (184 + t * 6) + '" cy="' + (46 + t * 2.2 + (t % 2) * 2) + '" r="' + (1.2 - t * 0.1).toFixed(2) + '" fill="#ffe8a3" style="animation-delay:' + (t * 0.15).toFixed(2) + 's"/>';
  }

  var scene =
    '<svg class="xmas-scene" viewBox="0 0 240 110" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="xmSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1030"/><stop offset=".6" stop-color="#23295e"/><stop offset="1" stop-color="#4a3f7c"/></linearGradient>' +
        '<radialGradient id="xmMoon" cx=".4" cy=".38" r=".7"><stop offset="0" stop-color="#fffdf2"/><stop offset=".7" stop-color="#f4ecd0"/><stop offset="1" stop-color="#e2d6ae"/></radialGradient>' +
        '<radialGradient id="xmMoonGlow"><stop offset=".6" stop-color="#fff6d6" stop-opacity=".35"/><stop offset="1" stop-color="#fff6d6" stop-opacity="0"/></radialGradient>' +
        '<filter id="xmGlow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="1.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '</defs>' +
      '<rect width="240" height="110" fill="url(#xmSky)"/>' +
      stars + moon +
      '<g class="xmas-team">' +
        trail +
        '<path d="M64 39 Q90 44 110 40 Q130 37 152 33" stroke="' + SIL + '" stroke-width=".6" fill="none" opacity=".9"/>' +
        reindeer(60, 34, 0.6, 'xm-deer d1', true) +
        reindeer(84, 38, 0.6, 'xm-deer d2') +
        reindeer(92, 30, 0.6, 'xm-deer d3') +
        reindeer(116, 35, 0.6, 'xm-deer d4') +
        reindeer(124, 27, 0.6, 'xm-deer d5') +
        sleigh +
      '</g>' +
      ground +
    '</svg>';

  var holly =
    '<svg class="xmas-holly" viewBox="0 0 44 30" aria-hidden="true">' +
      '<path d="M22 16 C16 8 6 10 2 6 C4 12 2 16 6 20 C10 18 16 20 22 16 Z" fill="#1f6b35" stroke="#124522" stroke-width=".8"/>' +
      '<path d="M22 16 C28 8 38 10 42 6 C40 12 42 16 38 20 C34 18 28 20 22 16 Z" fill="#2a8043" stroke="#124522" stroke-width=".8"/>' +
      '<path d="M22 16 C12 14 4 4 2 6 M22 16 C32 14 40 4 42 6" stroke="#124522" stroke-width=".6" fill="none"/>' +
      '<circle cx="19" cy="18" r="3.4" fill="#c4161c"/><circle cx="25" cy="18.5" r="3.4" fill="#d81e24"/><circle cx="22" cy="13.5" r="3.4" fill="#b3131a"/>' +
      '<circle cx="18" cy="17" r=".9" fill="#fff" opacity=".7"/><circle cx="24" cy="17.4" r=".9" fill="#fff" opacity=".7"/><circle cx="21" cy="12.4" r=".9" fill="#fff" opacity=".7"/>' +
    '</svg>';

  var box = document.createElement('div');
  box.className = 'xmas-countdown';
  box.setAttribute('role', 'timer');
  box.setAttribute('aria-live', 'off');
  box.innerHTML =
    holly +
    '<div class="xmas-frame">' + scene + '</div>' +
    '<div class="xmas-title"><span>Santa arrives in</span></div>' +
    '<div class="xmas-time"></div>';
  document.body.appendChild(box);

  var timeEl = box.querySelector('.xmas-time');
  var LABELS = ['days', 'hrs', 'min', 'sec'];
  timeEl.innerHTML = LABELS.map(function (l) {
    return '<span class="xm-tile"><b class="xm-num">--</b><small>' + l + '</small></span>';
  }).join('');
  var nums = timeEl.querySelectorAll('.xm-num');
  var dayLabel = timeEl.querySelector('small');

  function setNum(el, v) {
    if (el.textContent === v) return;
    el.textContent = v;
    el.classList.remove('flip');
    void el.offsetWidth; // restart animation
    el.classList.add('flip');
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
      timeEl.innerHTML = '<span class="xmas-merry">Merry Christmas!</span>';
      box.querySelector('.xmas-title span').textContent = 'He came!';
      box.setAttribute('aria-label', 'Merry Christmas!');
      clearInterval(timer);
      return;
    }
    var target = new Date(y, 11, 25);
    var diff = Math.max(0, target - now);
    var d = Math.floor(diff / 86400000);
    var h = Math.floor(diff / 3600000) % 24;
    var m = Math.floor(diff / 60000) % 60;
    var s = Math.floor(diff / 1000) % 60;
    function pad(v) { return v < 10 ? '0' + v : '' + v; }
    setNum(nums[0], pad(d));
    setNum(nums[1], pad(h));
    setNum(nums[2], pad(m));
    setNum(nums[3], pad(s));
    dayLabel.textContent = d === 1 ? 'day' : 'days';
    box.setAttribute('aria-label', d + ' days, ' + h + ' hours and ' + m + ' minutes until Christmas');
  }
  tick();
  timer = setInterval(tick, 1000);
})();
