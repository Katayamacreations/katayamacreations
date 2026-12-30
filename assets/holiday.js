// Seasonal theme: New Year 2027
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Falling confetti on every page ----------
  if (!reduce) {
    var layer = document.createElement('div');
    layer.className = 'confetti-layer';
    layer.setAttribute('aria-hidden', 'true');
    var count = window.innerWidth < 768 ? 14 : 44;
    var colors = ['#f6dc8a', '#e9c46a', '#d9d6e6', '#b794f6', '#f6dc8a'];
    var shapes = ['strip', 'dot', 'star'];
    for (var i = 0; i < count; i++) {
      var piece = document.createElement('span');
      var shape = shapes[i % shapes.length];
      var size = shape === 'star' ? 9 + Math.random() * 7 : 4 + Math.random() * 4;
      var fall = 10 + Math.random() * 12;
      piece.className = 'confetti ' + shape;
      piece.style.left = (Math.random() * 100) + 'vw';
      piece.style.width = size + 'px';
      piece.style.height = (shape === 'strip' ? size * 2 : size) + 'px';
      piece.style.color = colors[Math.floor(Math.random() * colors.length)];
      piece.style.opacity = (0.45 + Math.random() * 0.45).toFixed(2);
      piece.style.animationDuration = fall + 's';
      piece.style.animationDelay = (-Math.random() * fall) + 's';
      var inner = document.createElement('i');
      inner.style.animationDuration = (2.5 + Math.random() * 3) + 's';
      inner.style.animationDelay = (-Math.random() * 3) + 's';
      piece.appendChild(inner);
      layer.appendChild(piece);
    }
    document.body.appendChild(layer);
  }

  // Everything below is for the home page only
  var path = location.pathname.replace(/\/index(\.html)?$/, '/');
  if (path !== '/') return;

  hangBunting();
  startCountdown();
  if (!reduce) launchFireworks();

  // ---------- Plain-text countdown to midnight in the visitor's own time zone ----------
  function startCountdown() {
    var el = document.getElementById('newYearCountdown');
    if (!el) return;
    var midnight = new Date(2027, 0, 1).getTime();
    function unit(n, name) { return n + '\u00a0' + name + (n === 1 ? '' : 's'); }
    function tick() {
      var left = midnight - Date.now();
      if (left <= 0) { el.textContent = 'Happy New Year 2027!'; return; }
      var s = Math.ceil(left / 1000);
      var days = Math.floor(s / 86400);
      el.textContent = (days ? unit(days, 'day') + ' ' : '') +
        unit(Math.floor(s / 3600) % 24, 'hour') + ' ' +
        unit(Math.floor(s / 60) % 60, 'minute') + ' ' +
        unit(s % 60, 'second') + ' until 2027';
      setTimeout(tick, left % 1000 || 1000); // wake as the next second turns over
    }
    tick();
  }

  // ---------- Bunting: one swag of lettered flags per word ----------
  function hangBunting() {
    var header = document.querySelector('header');
    if (!header) return;
    var WORDS = ['HAPPY', 'NEW', 'YEAR', '2027'];
    var bunting = document.createElement('div');
    bunting.className = 'bunting';
    bunting.setAttribute('role', 'img');
    bunting.setAttribute('aria-label', 'Happy New Year 2027');
    header.parentNode.insertBefore(bunting, header.nextSibling);

    function star(x, y, r) {
      var d = '';
      for (var p = 0; p < 10; p++) {
        var a = -Math.PI / 2 + p * Math.PI / 5, rr = p % 2 ? r * 0.45 : r;
        d += (p ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1);
      }
      return '<path d="' + d + 'Z" fill="url(#nyGold)" stroke="#7a5a14" stroke-width=".6"/>';
    }

    function build() {
      var W = bunting.clientWidth || window.innerWidth;
      var small = W < 768;
      var unit = W / (WORDS.join('').length + WORDS.length); // each word gets its letters plus one letter of breathing room
      var top = small ? 7 : 10, sag = small ? 9 : 18;
      var fw = Math.min(46, unit), fh = fw * 1.3;
      var H = Math.ceil(top + sag + fh + 6);
      function yAt(t) { return top + sag * 4 * t * (1 - t); }

      var beads = '', flags = '', stars = '', x0 = 0;
      WORDS.forEach(function (word, s) {
        var sw = (word.length + 1) * unit, isYear = word === '2027';
        var n = Math.round(sw / (small ? 6 : 9));
        for (var b = 0; b <= n; b++) {
          beads += '<circle cx="' + (x0 + b / n * sw).toFixed(1) + '" cy="' + yAt(b / n).toFixed(1) + '" r="' + (small ? 1.5 : 2.3) + '" fill="url(#nyBead)"/>';
        }
        for (var k = 0; k < word.length; k++) {
          var x = x0 + sw / 2 + (k - (word.length - 1) / 2) * fw;
          var y = yAt((x - x0) / sw), h = fw * 0.46;
          flags += '<g class="flag" style="transform-origin:' + x.toFixed(1) + 'px ' + y.toFixed(1) + 'px;animation-delay:' + (-(s * 5 + k) * 0.37).toFixed(2) + 's">' +
            '<path d="M' + (x - h) + ' ' + y + 'H' + (x + h) + 'V' + (y + fh * 0.76) + 'L' + x + ' ' + (y + fh) + 'L' + (x - h) + ' ' + (y + fh * 0.76) + 'Z" fill="url(#' + (isYear ? 'nyGold' : 'nyPlum') + ')" stroke="' + (isYear ? '#7a5a14' : '#e9c46a') + '" stroke-width="' + (small ? 0.8 : 1.2) + '"/>' +
            '<text x="' + x + '" y="' + (y + fh * 0.62) + '" font-size="' + (fw * 0.62).toFixed(1) + '" fill="' + (isYear ? '#2a1245' : '#f9e6a8') + '">' + word[k] + '</text></g>';
        }
        if (s > 0) stars += star(x0, top, small ? 7 : 13);
        x0 += sw;
      });

      bunting.style.height = H + 'px';
      bunting.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><defs>' +
        '<linearGradient id="nyGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbeeb8"/><stop offset=".45" stop-color="#e9c46a"/><stop offset="1" stop-color="#b98a2c"/></linearGradient>' +
        '<linearGradient id="nyPlum" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b3692"/><stop offset="1" stop-color="#33195c"/></linearGradient>' +
        '<radialGradient id="nyBead" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff6d0"/><stop offset=".5" stop-color="#e9c46a"/><stop offset="1" stop-color="#7a5a14"/></radialGradient>' +
        '</defs>' + beads + flags + stars + '</svg>';
    }

    build();
    var lastW = bunting.clientWidth, timer;
    window.addEventListener('resize', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (bunting.clientWidth !== lastW) { lastW = bunting.clientWidth; build(); }
      }, 200);
    });
  }

  // ---------- Fireworks in the banner's night sky ----------
  function launchFireworks() {
    var banner = document.querySelector('.banner');
    if (!banner || !window.IntersectionObserver) return;
    var canvas = document.createElement('canvas');
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.className = 'fireworks';
    canvas.setAttribute('aria-hidden', 'true');
    banner.classList.add('has-fireworks');
    banner.appendChild(canvas);

    var COLORS = ['#ffd970', '#ffe9b0', '#c9a2ff', '#ff9ecb', '#e8e6ff'];
    var W, H, rockets = [], sparks = [], nextLaunch = 0.3, side = 0, last = 0, frame = null, visible = false;

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = banner.clientWidth; H = banner.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function launch() {
      side = 1 - side; // alternate sides so the shop name in the middle stays readable
      var x = W * (side ? 0.7 + Math.random() * 0.22 : 0.08 + Math.random() * 0.22);
      rockets.push({ x: x, y: H * 0.8, sy: H * 0.8, ty: H * (0.26 + Math.random() * 0.2), t: 0, color: COLORS[Math.floor(Math.random() * COLORS.length)] });
    }

    function burst(r) {
      var n = W < 768 ? 44 : 80, reach = Math.min(W * 0.32, H * 0.5) * (0.8 + Math.random() * 0.4);
      for (var i = 0; i < n; i++) {
        var a = i / n * Math.PI * 2, v = reach * (i % 3 ? 1.5 : 0.85) * (0.9 + Math.random() * 0.2);
        sparks.push({ x: r.x, y: r.ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: 1.5 + Math.random() * 0.7, color: i % 3 ? r.color : '#ffe9b0' });
      }
    }

    function tick(now) {
      var dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';

      nextLaunch -= dt;
      if (nextLaunch <= 0) { launch(); nextLaunch = 1.3 + Math.random() * 1.1; }

      rockets = rockets.filter(function (r) {
        r.t += dt / 0.9;
        if (r.t >= 1) { burst(r); return false; }
        r.y = r.sy + (r.ty - r.sy) * (1 - Math.pow(1 - r.t, 2));
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = '#ffe9b0';
        ctx.fillRect(r.x - 1, r.y, 2, 16 * (1 - r.t) + 3);
        return true;
      });

      var drag = Math.pow(0.14, dt);
      ctx.lineCap = 'round';
      ctx.lineWidth = 1.8;
      sparks = sparks.filter(function (p) {
        p.age += dt;
        if (p.age >= p.life) return false;
        p.vx *= drag;
        p.vy = p.vy * drag + 34 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        // Two overlapping strokes give each spark a bright head and a fading tail
        var fade = Math.pow(1 - p.age / p.life, 0.8);
        ctx.strokeStyle = p.color;
        [[0.5, 0.35], [0.18, 0.65]].forEach(function (tail) {
          ctx.globalAlpha = fade * tail[1];
          ctx.beginPath();
          ctx.moveTo(p.x - p.vx * tail[0], p.y - p.vy * tail[0]);
          ctx.lineTo(p.x, p.y + 0.1);
          ctx.stroke();
        });
        return true;
      });
      frame = requestAnimationFrame(tick);
    }

    // Only animate while the banner is on screen
    function update() {
      var run = visible && !document.hidden;
      if (run && frame === null) { last = performance.now(); frame = requestAnimationFrame(tick); }
      if (!run && frame !== null) { cancelAnimationFrame(frame); frame = null; }
    }

    resize();
    window.addEventListener('resize', function () {
      if (banner.clientWidth !== W || banner.clientHeight !== H) resize();
    });
    document.addEventListener('visibilitychange', update);
    new IntersectionObserver(function (entries) {
      visible = entries[entries.length - 1].isIntersecting;
      update();
    }).observe(banner);
  }
})();

(function () {
  if (sessionStorage.getItem('_v')) return;
  sessionStorage.setItem('_v', '1');
  var img = new Image();
  img.src = '/api/track?path=' + encodeURIComponent(location.pathname);
})();
