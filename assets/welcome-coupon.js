(function () {
  var CODE = 'WELCOME5';
  // Shows once on every page load. The code itself is limited to one use per
  // account on the server (see netlify/functions/_coupons.mts).
  if (/^\/admin/.test(location.pathname)) return;
  // Once the visitor clicks "Shop now", keep the popup away for the rest of
  // their visit so it doesn't reappear on the shop page.
  try { if (sessionStorage.getItem('kc_coupon_dismissed') === '1') return; } catch (_) {}

  var css = document.createElement('style');
  css.textContent = [
    '.kc-coupon-backdrop{position:fixed;inset:0;background:rgba(8,4,20,.7);display:flex;align-items:center;justify-content:center;z-index:10000;padding:20px;opacity:0;transition:opacity .25s ease;}',
    '.kc-coupon-backdrop.show{opacity:1;}',
    '.kc-coupon{position:relative;max-width:380px;width:100%;background:linear-gradient(160deg,#2a1748 0%,#1a0f2e 100%);border:1px solid rgba(192,192,210,.3);border-radius:18px;padding:28px 24px 22px;text-align:center;color:#e8e3f0;box-shadow:0 20px 60px rgba(0,0,0,.5);font-family:inherit;}',
    '.kc-coupon h2{margin:0 0 6px;font-size:24px;}',
    '.kc-coupon p{margin:0 0 16px;color:#c0bcd0;font-size:14px;line-height:1.5;}',
    '.kc-coupon .kc-amt{font-size:44px;font-weight:800;color:#b8e0c2;margin:4px 0 10px;}',
    '.kc-coupon .kc-code{display:flex;align-items:center;justify-content:center;gap:10px;border:2px dashed rgba(184,224,194,.6);border-radius:12px;padding:10px 14px;margin:0 0 16px;font-size:20px;font-weight:700;letter-spacing:2px;}',
    '.kc-coupon .kc-copy{background:none;border:1px solid rgba(192,192,210,.4);color:#e8e3f0;border-radius:8px;padding:4px 10px;font-size:12px;letter-spacing:0;cursor:pointer;}',
    '.kc-coupon .kc-shop{display:block;width:100%;padding:12px;border-radius:12px;border:none;background:linear-gradient(135deg,#4a2d75 0%,#6b48a6 100%);color:#fff;font-weight:700;font-size:15px;cursor:pointer;text-decoration:none;box-sizing:border-box;}',
    '.kc-coupon .kc-close{position:absolute;top:10px;right:12px;background:none;border:none;color:#8b87a0;font-size:22px;cursor:pointer;line-height:1;}',
    '.kc-coupon small{display:block;margin-top:12px;color:#8b87a0;font-size:11px;}'
  ].join('');
  document.head.appendChild(css);

  function saveCode() { try { localStorage.setItem('kc_coupon_code', CODE); } catch (_) {} }

  function open() {
    var wrap = document.createElement('div');
    wrap.className = 'kc-coupon-backdrop';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', 'Welcome discount');
    wrap.innerHTML =
      '<div class="kc-coupon">' +
        '<button type="button" class="kc-close" aria-label="Close">&times;</button>' +
        '<h2>A little gift for you 📚</h2>' +
        '<div class="kc-amt">$5 OFF</div>' +
        '<p>Use this code at checkout to take $5 off your order.</p>' +
        '<div class="kc-code"><span>' + CODE + '</span><button type="button" class="kc-copy">Copy</button></div>' +
        '<a class="kc-shop" href="/dashboard.html">Shop now</a>' +
        '<small>One use per account. Sign in to apply it at checkout.</small>' +
      '</div>';
    document.body.appendChild(wrap);
    requestAnimationFrame(function () { wrap.classList.add('show'); });

    function close() {
      wrap.classList.remove('show');
      setTimeout(function () { wrap.remove(); }, 250);
    }
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    wrap.querySelector('.kc-close').addEventListener('click', close);
    document.addEventListener('keydown', function onKey(e) {
      if (e.key === 'Escape') { close(); document.removeEventListener('keydown', onKey); }
    });
    var copyBtn = wrap.querySelector('.kc-copy');
    copyBtn.addEventListener('click', function () {
      saveCode();
      var done = function () { copyBtn.textContent = 'Copied!'; };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(CODE).then(done, done);
      } else { done(); }
    });
    wrap.querySelector('.kc-shop').addEventListener('click', function (e) {
      saveCode();
      try { sessionStorage.setItem('kc_coupon_dismissed', '1'); } catch (_) {}
      // Already on the shop page: just close the popup instead of reloading.
      if (/^\/dashboard(\.html)?\/?$/.test(location.pathname)) {
        e.preventDefault();
        close();
      }
    });
  }

  setTimeout(open, 1500);
})();
