/* Present burst: wrapped gifts explode out of the checkout button when an order is placed.
 * Usage: window.presentBurst(elementOrRect)
 */
(function () {
  const PALETTES = [
    { box: '#c8102e', dark: '#8e0b20', ribbon: '#f5c542' },
    { box: '#1f7a4d', dark: '#145236', ribbon: '#f3e9d2' },
    { box: '#f5c542', dark: '#c79a22', ribbon: '#c8102e' },
    { box: '#2f5fb3', dark: '#1f3f7a', ribbon: '#e8e8f5' },
    { box: '#8a4fd8', dark: '#5e3299', ribbon: '#ffd6f0' },
    { box: '#f3e9d2', dark: '#c9bc9c', ribbon: '#1f7a4d' },
    { box: '#ec6fa6', dark: '#b2487a', ribbon: '#ffffff' },
  ];
  const CONFETTI = ['#f5c542', '#c8102e', '#1f7a4d', '#ffffff', '#ec6fa6', '#7fd1ff'];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawPresent(ctx, p) {
    const s = p.size, c = p.pal, h = s * p.aspect;
    const lidH = s * 0.24;
    // Body
    const g = ctx.createLinearGradient(-s / 2, 0, s / 2, 0);
    g.addColorStop(0, c.box); g.addColorStop(1, c.dark);
    ctx.fillStyle = g;
    roundRect(ctx, -s / 2, -h / 2 + lidH * 0.6, s, h - lidH * 0.6, s * 0.06);
    ctx.fill();
    // Pattern dots
    if (p.dots) {
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 6; i++) {
        const dx = ((i % 3) - 1) * s * 0.3, dy = (i < 3 ? 0.1 : 0.32) * h;
        ctx.beginPath(); ctx.arc(dx, dy, s * 0.035, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Lid (lifts off as the present opens)
    ctx.save();
    ctx.translate(0, -p.lidLift);
    ctx.rotate(p.lidTilt);
    ctx.fillStyle = c.box;
    roundRect(ctx, -s * 0.56, -h / 2, s * 1.12, lidH, s * 0.05);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(-s * 0.56, -h / 2, s * 1.12, lidH * 0.35);
    ctx.fillStyle = c.ribbon;
    ctx.fillRect(-s * 0.08, -h / 2, s * 0.16, lidH);
    // Bow
    ctx.beginPath();
    ctx.ellipse(-s * 0.17, -h / 2 - s * 0.08, s * 0.17, s * 0.1, -0.5, 0, Math.PI * 2);
    ctx.ellipse(s * 0.17, -h / 2 - s * 0.08, s * 0.17, s * 0.1, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath(); ctx.arc(0, -h / 2 - s * 0.04, s * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c.ribbon;
    ctx.beginPath(); ctx.arc(0, -h / 2 - s * 0.05, s * 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Ribbon on body
    ctx.fillStyle = c.ribbon;
    ctx.fillRect(-s * 0.08, -h / 2 + lidH * 0.6, s * 0.16, h - lidH * 0.6);
    ctx.fillRect(-s / 2, h * 0.08, s, s * 0.12);
  }

  function presentBurst(origin) {
    let rect;
    if (origin && typeof origin.getBoundingClientRect === 'function') rect = origin.getBoundingClientRect();
    else rect = origin || null;
    const W = window.innerWidth, H = window.innerHeight;
    if (!rect || rect.width === 0) rect = { left: W / 2 - 60, top: H / 2 - 20, width: 120, height: 40 };
    const ox = rect.left + rect.width / 2, oy = rect.top + rect.height / 2;

    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const canvas = document.createElement('canvas');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, {
      position: 'fixed', inset: '0', width: W + 'px', height: H + 'px',
      pointerEvents: 'none', zIndex: '99999',
    });
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const scale = Math.min(1, W / 900) * 0.5 + 0.5;
    const presents = [], bits = [], rings = [];

    if (reduce) {
      // Gentle version: a few presents float up and fade, no spinning or explosions.
      for (let i = 0; i < 7; i++) {
        presents.push({
          x: ox + (i - 3) * 38 * scale, y: oy, vx: 0, vy: -rand(0.6, 1.1), rot: 0, vr: 0,
          size: rand(26, 36) * scale, aspect: rand(0.85, 1.1), pal: PALETTES[i % PALETTES.length],
          dots: false, life: 0, maxLife: 140, popAt: Infinity, lidLift: 0, lidTilt: 0, gravity: 0, gentle: true,
        });
      }
    } else {
      rings.push({ r: 4, life: 0, max: 36, color: 'rgba(245,197,66,' }, { r: 2, life: -6, max: 44, color: 'rgba(255,255,255,' });
      const count = W < 600 ? 16 : 24;
      for (let i = 0; i < count; i++) {
        const ang = -Math.PI / 2 + rand(-1.25, 1.25) + (Math.random() < 0.2 ? rand(-0.6, 0.6) : 0);
        const speed = rand(9, 17) * scale;
        presents.push({
          x: ox + rand(-rect.width / 3, rect.width / 3), y: oy,
          vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
          rot: rand(-0.4, 0.4), vr: rand(-0.18, 0.18),
          size: rand(22, 44) * scale, aspect: rand(0.8, 1.2), pal: pick(PALETTES), dots: Math.random() < 0.4,
          life: 0, maxLife: 200, popAt: Math.random() < 0.55 ? rand(28, 60) | 0 : Infinity,
          lidLift: 0, lidTilt: 0, gravity: 0.32, popped: false,
        });
      }
      // Initial spray of confetti and sparkles from the button itself
      for (let i = 0; i < 90; i++) spawnBit(ox, oy, rand(4, 14) * scale, -Math.PI / 2, 1.5);
    }

    function spawnBit(x, y, speed, baseAng, spread) {
      const ang = baseAng + rand(-spread, spread);
      const type = Math.random() < 0.25 ? 'star' : Math.random() < 0.35 ? 'curl' : 'rect';
      bits.push({
        x, y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
        rot: rand(0, Math.PI * 2), vr: rand(-0.3, 0.3), color: pick(CONFETTI),
        w: rand(5, 10), h: rand(3, 6), type, life: 0, max: rand(70, 130), flip: rand(0, Math.PI * 2),
      });
    }

    function popPresent(p) {
      p.popped = true;
      p.lidVy = -rand(4, 7);
      rings.push({ r: 2, life: 0, max: 22, color: 'rgba(255,255,255,', x: p.x, y: p.y, small: true });
      for (let i = 0; i < 26; i++) spawnBit(p.x, p.y - p.size * 0.4, rand(2, 8), -Math.PI / 2, Math.PI);
    }

    function drawStar(x, y, r) {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rr = i % 2 ? r * 0.45 : r, a = (i * Math.PI) / 5 - Math.PI / 2;
        ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      ctx.closePath(); ctx.fill();
    }

    let frame = 0;
    function tick() {
      frame++;
      ctx.clearRect(0, 0, W, H);

      // Shockwave rings
      for (const r of rings) {
        r.life++;
        if (r.life < 0 || r.life > r.max) continue;
        const t = r.life / r.max;
        ctx.strokeStyle = r.color + (1 - t) * 0.8 + ')';
        ctx.lineWidth = (r.small ? 2 : 5) * (1 - t) + 1;
        ctx.beginPath();
        ctx.arc(r.x ?? ox, r.y ?? oy, r.r + t * (r.small ? 50 : 180) * scale, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Central flash
      if (!reduce && frame < 14) {
        const t = frame / 14;
        const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, 120 * scale);
        g.addColorStop(0, `rgba(255,245,200,${0.85 * (1 - t)})`);
        g.addColorStop(1, 'rgba(255,245,200,0)');
        ctx.fillStyle = g;
        ctx.fillRect(ox - 130, oy - 130, 260, 260);
      }

      let alive = 0;
      for (const p of presents) {
        p.life++;
        if (p.life > p.maxLife || p.y > H + 120) continue;
        alive++;
        p.vy += p.gravity; p.vx *= 0.992;
        p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        if (!p.popped && p.life >= p.popAt) popPresent(p);
        if (p.popped) {
          p.lidVy += 0.25; p.lidLift = Math.max(0, p.lidLift - p.lidVy);
          p.lidTilt += p.vr * 0.8;
        }
        let alpha = 1;
        if (p.gentle) alpha = Math.min(1, p.life / 20) * (1 - p.life / p.maxLife);
        else if (p.life > p.maxLife - 30) alpha = (p.maxLife - p.life) / 30;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        const pop = p.life < 8 ? 0.4 + (p.life / 8) * 0.6 : 1;
        ctx.scale(pop, pop);
        ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
        drawPresent(ctx, p);
        ctx.restore();
      }

      for (const b of bits) {
        b.life++;
        if (b.life > b.max) continue;
        alive++;
        b.vy += 0.16; b.vx *= 0.97; b.vy *= 0.985;
        b.x += b.vx + Math.sin(b.life * 0.1 + b.flip) * 0.6; b.y += b.vy; b.rot += b.vr;
        ctx.save();
        ctx.globalAlpha = Math.min(1, (b.max - b.life) / 25);
        ctx.translate(b.x, b.y); ctx.rotate(b.rot);
        ctx.fillStyle = b.color; ctx.strokeStyle = b.color;
        if (b.type === 'star') {
          ctx.shadowColor = b.color; ctx.shadowBlur = 6;
          drawStar(0, 0, b.w * 0.7);
        } else if (b.type === 'curl') {
          ctx.lineWidth = 2; ctx.beginPath();
          for (let i = 0; i <= 12; i++) ctx.lineTo(i * 1.4 - 8, Math.sin(i * 0.9) * 3);
          ctx.stroke();
        } else {
          ctx.scale(1, Math.cos(b.life * 0.2 + b.flip));
          ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
        }
        ctx.restore();
      }

      if (alive > 0 && frame < 400) requestAnimationFrame(tick);
      else canvas.remove();
    }
    requestAnimationFrame(tick);

    // A little celebratory bounce on the button itself
    if (!reduce && origin && origin.animate) {
      try {
        origin.animate(
          [{ transform: 'scale(1)' }, { transform: 'scale(0.9)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }],
          { duration: 450, easing: 'ease-out' }
        );
      } catch (_) {}
    }
  }

  window.presentBurst = presentBurst;
})();
