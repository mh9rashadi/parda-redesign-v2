/* Free-standing nav panda + parabolic arc flight between Home chat box (#hb-ps) and bottom nav (#nav-ai-slot).
   Runs on the 4 main tab pages: s-home-01, s-products-01, s-orders-01, s-account-01.
   Depends on: app.js (PD), mascot/parda-mascot.js (PardaMascot), mascot/chat-panda.js (PD.chatPanda). */
(function () {
  if (!window.PD || !PD.seller) return;
  var page = PD.seller.page;
  var MAIN = ['s-home-01', 's-products-01', 's-orders-01', 's-account-01'];
  var TABS = ['s-products-01', 's-orders-01', 's-account-01'];
  if (MAIN.indexOf(page) < 0) return;

  var isHome = page === 's-home-01';
  var isTab = TABS.indexOf(page) > -1;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var still = reduce || !!PD.q.get('shot') || !!PD.q.get('mini');
  var activeFlight = null;

  function navTop() { try { return window.top === window && !PD.q.get('mini'); } catch (e) { return false; } }
  function pmRect(slot, size) {
    if (!slot) return null;
    var pm = slot.querySelector('.pm');
    var r = pm ? pm.getBoundingClientRect() : slot.getBoundingClientRect();
    return { left: r.left, top: r.bottom - size, size: size };
  }
  function targetNavRect(wrap, size) {
    var wr = wrap.getBoundingClientRect();
    // .nav-ai (56px) centered inside 64px .nav-cap => bottom wr.bottom - 4; .nav-ai-slot bottom:-1px, left:-5px
    return { left: wr.left - 5, top: wr.bottom - 3 - size, size: size };
  }
  function setNavBtnA11y(wrap, on) {
    var b = wrap && wrap.querySelector('#nav-ai');
    if (!b) return;
    b.tabIndex = on ? 0 : -1;
    if (on) b.removeAttribute('aria-hidden'); else b.setAttribute('aria-hidden', 'true');
  }

  function saveFly(from, to) {
    if (!navTop() || still) return;
    try {
      if (from === 's-home-01' && TABS.indexOf(to) > -1) {
        var hr = pmRect(document.getElementById('hb-ps'), 50);
        if (hr) sessionStorage.setItem('pd-pfly', JSON.stringify({ from: from, to: to, r: hr, size: 50, t: Date.now() }));
      } else if (TABS.indexOf(from) > -1 && to === 's-home-01') {
        var nr = pmRect(document.getElementById('nav-ai-slot'), 66);
        if (nr) sessionStorage.setItem('pd-pfly', JSON.stringify({ from: from, to: to, r: nr, size: 66, t: Date.now() }));
      } else if (TABS.indexOf(from) > -1 && TABS.indexOf(to) > -1 && from !== to) {
        sessionStorage.setItem('pd-pfly', JSON.stringify({ from: from, to: to, kind: 'hop', t: Date.now() }));
      }
    } catch (e) {}
  }

  function takeFly() {
    var f = null;
    try {
      f = JSON.parse(sessionStorage.getItem('pd-pfly') || 'null');
      sessionStorage.removeItem('pd-pfly');
    } catch (e) { return null; }
    if (!navTop() || !f || Date.now() - f.t >= 2500 || f.to !== page) return null;
    return f;
  }

  // Capture-phase listener runs BEFORE app.js nav click preventDefault()
  document.addEventListener('click', function (e) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.hasAttribute('data-soon') || a.getAttribute('aria-current') === 'page' || a.target === '_blank') return;
    var raw = a.getAttribute('href');
    if (!raw || /^(#|mailto:|tel:|javascript:)/.test(raw)) return;
    var u;
    try { u = new URL(a.href, location.href); } catch (err) { return; }
    if (u.origin !== location.origin) return;
    var m = u.pathname.match(/\/(s-[\w-]+)\.html$/);
    if (!m) return;
    saveFly(page, m[1]);
  }, true);

  function cancelFlight() {
    if (!activeFlight) return;
    var f = activeFlight;
    activeFlight = null;
    f.done();
  }

  function runFlight(fly, ctx) {
    var wrap = document.querySelector('.nav-wrap');
    if (!wrap || !ctx || !ctx.host || !ctx.mini) return;
    cancelFlight();

    var fromHomeToNav = isTab && fly.from === 's-home-01';
    var navToHome = isHome && TABS.indexOf(fly.from) > -1;
    if (!fromHomeToNav && !navToHome) return;

    var startSize = fromHomeToNav ? 50 : 66;
    var endSize = fromHomeToNav ? 66 : 50;
    var wr = wrap.getBoundingClientRect();
    var sr = fly.r || { left: wr.left + 10, top: 180, size: startSize };
    var sX = sr.left, sY = sr.top;
    if (sY < -40 || sY > innerHeight) { sX = wr.left + 10; sY = 180; }

    var dr = fromHomeToNav ? targetNavRect(wrap, endSize) : pmRect(ctx.host, endSize);
    if (!dr || (navToHome && (dr.top + endSize < 10 || dr.top > innerHeight + 20))) {
      wrap.classList.toggle('has-panda', fromHomeToNav);
      setNavBtnA11y(wrap, fromHomeToNav);
      ctx.host.classList.remove('cp-flying');
      if (ctx.api && ctx.api.sync) ctx.api.sync();
      return;
    }

    var dX = dr.left, dY = dr.top;
    var pmEl = ctx.mini.root;
    var stage = document.createElement('div');
    stage.className = 'fly-stage';
    stage.style.width = startSize + 'px';
    stage.style.height = startSize + 'px';
    stage.style.left = sX + 'px';
    stage.style.top = sY + 'px';
    document.body.appendChild(stage);

    ctx.host.classList.add('cp-flying');
    stage.appendChild(pmEl);
    pmEl.style.setProperty('--s', startSize + 'px');

    requestAnimationFrame(function () {
      wrap.classList.toggle('has-panda', fromHomeToNav);
      setNavBtnA11y(wrap, fromHomeToNav);
    });

    // Bottom-center origin alignment (matches .fly-stage transform-origin: 50% 100%)
    var dx = (dX + endSize / 2) - (sX + startSize / 2);
    var dy = (dY + endSize) - (sY + startSize);
    var cpX = dx * 0.5 + (fromHomeToNav ? 95 : 85);
    var cpY = Math.min(0, dy) - (fromHomeToNav ? 70 : 95);
    var scEnd = endSize / startSize;

    var STEPS = 18, kf = [];
    kf.push({ offset: 0, transform: 'translate(0px, 0px) scale(1.08, .88) rotate(0deg)' });
    for (var i = 1; i <= STEPS; i++) {
      var p = i / STEPS;
      var t = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      var u = 1 - t;
      var x = 2 * u * t * cpX + t * t * dx;
      var y = 2 * u * t * cpY + t * t * dy;
      var sc = 1 + (scEnd - 1) * t + Math.sin(t * Math.PI) * 0.14;
      var rot = Math.sin(t * Math.PI) * (fromHomeToNav ? -16 : 16);
      kf.push({
        offset: 0.08 + p * 0.80,
        transform: 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + sc.toFixed(3) + ') rotate(' + rot.toFixed(1) + 'deg)'
      });
    }
    kf.push({ offset: 0.93, transform: 'translate(' + dx.toFixed(1) + 'px,' + (dy + 4).toFixed(1) + 'px) scale(' + (scEnd * 1.12).toFixed(3) + ',' + (scEnd * 0.86).toFixed(3) + ') rotate(0deg)' });
    kf.push({ offset: 1, transform: 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + scEnd.toFixed(3) + ') rotate(0deg)' });

    var anim = stage.animate(kf, { duration: 540, easing: 'linear', fill: 'forwards' });
    if (ctx.mini.play) ctx.mini.play('blink');

    var cleaned = false;
    function finish(settled) {
      if (cleaned) return;
      cleaned = true;
      if (activeFlight && activeFlight.anim === anim) activeFlight = null;
      try { anim.cancel(); } catch (e) {}
      if (ctx.host && pmEl.parentNode !== ctx.host) ctx.host.appendChild(pmEl);
      pmEl.style.setProperty('--s', endSize + 'px');
      if (stage.parentNode) stage.remove();
      ctx.host.classList.remove('cp-flying');
      wrap.classList.toggle('has-panda', fromHomeToNav);
      setNavBtnA11y(wrap, fromHomeToNav);
      if (ctx.api && ctx.api.sync) ctx.api.sync();
      if (settled && ctx.mini.play) ctx.mini.play(fromHomeToNav ? 'jump' : 'blink');
    }

    activeFlight = { anim: anim, done: function () { finish(false); } };
    anim.finished.then(function () { finish(true); }, function () { finish(false); });
  }

  function mountNavPanda() {
    if (!isTab) return null;
    if (PD.navPanda) return PD.navPanda;
    var slot = document.getElementById('nav-ai-slot');
    var btn = document.getElementById('nav-ai');
    if (!slot || !btn || !window.PardaMascot || !PD.chatPanda) return null;
    var d = document.createElement('div');
    slot.appendChild(d);
    var m = new PardaMascot(d, { size: 66, followPointer: !reduce, clickWave: false, x: 0 });
    PD.navPanda = { mini: m, host: slot, btn: btn, api: PD.chatPanda(m, slot, { page: 'nav', badge: true, notif: true, btn: btn }) };
    return PD.navPanda;
  }

  function boot() {
    var wrap = document.querySelector('.nav-wrap');
    var ctx = isTab ? mountNavPanda() : PD.homePanda;
    if (!wrap) return;
    if (still || !ctx) {
      wrap.classList.toggle('has-panda', isTab);
      setNavBtnA11y(wrap, isTab);
      return;
    }
    var fly = takeFly();
    if (fly && fly.kind === 'hop' && isTab) {
      wrap.classList.add('has-panda');
      setNavBtnA11y(wrap, true);
      setTimeout(function () { if (ctx.mini && ctx.mini.play && !ctx.host.classList.contains('cp-held')) ctx.mini.play('jump'); }, 90);
      return;
    }
    if (fly) {
      runFlight(fly, ctx);
    } else {
      wrap.classList.toggle('has-panda', isTab);
      setNavBtnA11y(wrap, isTab);
      if (ctx.api && ctx.api.sync) ctx.api.sync();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  addEventListener('pagehide', cancelFlight);
  addEventListener('pageswap', cancelFlight);
  addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    cancelFlight();
    document.querySelectorAll('.fly-stage').forEach(function (el) { el.remove(); });
    document.querySelectorAll('.cp-flying').forEach(function (el) { el.classList.remove('cp-flying'); });
    var wrap = document.querySelector('.nav-wrap');
    var ctx = isTab ? (PD.navPanda || mountNavPanda()) : PD.homePanda;
    var fly = !still ? takeFly() : null;
    if (fly && fly.kind !== 'hop' && ctx) {
      runFlight(fly, ctx);
      return;
    }
    if (wrap) { wrap.classList.toggle('has-panda', isTab); setNavBtnA11y(wrap, isTab); }
    if (ctx && ctx.api && ctx.api.sync) ctx.api.sync();
    if (fly && fly.kind === 'hop' && isTab && ctx && ctx.mini && !still) {
      setTimeout(function () { if (ctx.mini.play && !ctx.host.classList.contains('cp-held')) ctx.mini.play('jump'); }, 90);
    }
  });
})();
