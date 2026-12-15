/* «دستیار پردا» panda in the home chat box (v2, 2026-12-14). Owner: the panda leaves the bottom nav; the small STILL panda face inside
   the home chat box «از دستیار بپرس…» (s-home-01 .hb-field) becomes the live kit v3 «orb» and takes over everything the nav panda did
   (mascot/assistant.js, now unused because the nav has no panda): idle life, greeting, attention, night sleep, wall roll / peek,
   scroll tilt + hop, tap. Needs app.js (PD), parda-mascot.js (PardaMascot), ai-data.js (PDAI). Styles: mascot/chat-panda.css.

   PD.chatPanda(mini, host, { page: 'home' | 'list' | 'chat', tapGo: 's-ai-01.html', badge: true })   mini = the PardaMascot, host = its slot
   home: greeting + attention like the nav panda (bounces while unread notifications are unseen), orange unread badge, tap = opens the chat list.
   What it does (ported from assistant.js, re-aimed at the top-right header in RTL):
   1. Idle: eyes follow the finger (kit), blink (kit), one calm act every 6–12 s (blink / jump / think / wave).
   2. Greeting, list page, first visit of the session: wave + tip «سلام! من دستیار پردام 👋», then the most urgent unread notification
      («… بزن ببینیم.»); a tap on the tip opens that thread.
   3. Attention: while there are unread notification threads, the first ~20 s of a visit it keeps bouncing (jump / cheer / wave).
   4. Night (23:00–06:00 or ?ai=sleep): sleeps with Zz until tapped; unread notifications keep it awake.
   5. Wall acts, one every 2–3 min (the first one ~6 s in while unread notifications wait), in turn:
      box (home only, owner 2026-12-14) = rolls inside the chat box to the photo button, bumps it, rolls back (rotating hint hidden meanwhile);
        2026-12-15 owner: the box panda sits on the LEFT of the box now and the photo button is gone: it rolls RIGHTWARDS across the
        text to the mic (right edge), bumps it lightly and rolls back. Edge acts and tips follow the slot's side (left slot = left edge);
      roll = hops to the RIGHT screen edge, rolls two turns DOWN to mid-screen, waves «سلام! 👋», rolls back up and hops home (~5 s);
      peek = slips off the right edge, peeks in at mid height («اینجام!»), hides and drops back into the header from above (~5 s).
      Never while the chat is busy (panda thinking / talking), while typing, with a sheet open, in a hidden tab, or asleep.
   6. Scroll: tilts with the scroll speed, hops when the scroll stops.
   7. Tap: wakes it, waves, says a short line. In the conversation the chat itself still drives think / talk / cheer (ai-chat.js).
   8. hold(on) (2026-12-14, onboarding tour): stops every act and loop (box roll, life loop, wall acts, scroll tilt/hop, greeting)
      and keeps mini.busy set, so the tour (onboarding/tour.js) can fly its own panda out of this slot; hold(false) gives the life back.
   Reduced motion / ?shot: only the still panda. */
(function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  PD.chatPanda = function (mini, host, opt) {
    opt = opt || {};
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var still = reduce || !!PD.q.get('shot');
    var onList = opt.page === 'list' || opt.page === 'home', onHome = opt.page === 'home';
    var AI = window.PDAI || { badge: function () { return 0; }, firstSay: function () { return ''; }, list: function () { return []; } };
    var sess = function (k, v) { try { if (v === undefined) return sessionStorage.getItem('pd-' + k); sessionStorage.setItem('pd-' + k, v); } catch (e) { return null; } };
    var h = new Date().getHours();
    var night = PD.q.get('ai') === 'sleep' || (!PD.q.get('ai') && (h >= 23 || h < 6));
    if (AI.badge()) night = false;
    host.classList.add('cp-host');
    // owner 2026-12-14: while the panda acts, the box's rotating hint does not turn (home-box.js checks .cp-acting / .cp-wall)
    var play0 = mini.play.bind(mini);
    mini.play = function (n) { host.classList.add('cp-acting'); var pr = Promise.resolve(play0(n)); pr.then(function () { host.classList.remove('cp-acting'); }, function () { host.classList.remove('cp-acting'); }); return pr; };
    var COUNT = AI.badge();
    if (opt.badge && COUNT) { var bd = document.createElement('span'); bd.className = 'cp-count'; bd.textContent = PD.fa(COUNT); host.appendChild(bd); }
    function unseen() { return COUNT > 0 && sess('ai-seen') !== String(COUNT); }
    host.removeAttribute('aria-hidden');
    host.setAttribute('role', 'button'); host.setAttribute('tabindex', '0'); host.setAttribute('aria-label', 'دستیار پردا' + (opt.badge && COUNT ? '، ' + PD.fa(COUNT) + ' اعلان خوانده‌نشده' : ''));

    /* ---- speech tip under the panda (the header is at the top, so the tip opens downwards) ---- */
    var tip = document.createElement('div'); tip.className = 'cp-tip'; tip.setAttribute('role', 'status'); document.body.appendChild(tip);
    var tipT, tipGo = null;
    // 2026-12-15: the slot can sit on the left (home box) or the right (chat headers); the tips open from the panda's side
    function onLeft() { var r = host.getBoundingClientRect(); return r.left + r.width / 2 < innerWidth / 2; }
    function place() {
      var r = host.getBoundingClientRect(), L = onLeft(); tip.classList.toggle('cp-l', L); tip.style.top = (r.bottom + 8) + 'px';
      if (L) { tip.style.right = 'auto'; tip.style.left = Math.max(8, r.left - 4) + 'px'; } else { tip.style.left = 'auto'; tip.style.right = Math.max(8, innerWidth - r.right - 4) + 'px'; }
    }
    function say(text, ms, go) {
      clearTimeout(tipT); place(); tip.textContent = text; tipGo = go || null; tip.classList.toggle('go', !!go); tip.classList.add('show');
      mini.P.classList.add('talk'); setTimeout(function () { mini.P.classList.remove('talk'); }, 1400);
      tipT = setTimeout(function () { tip.classList.remove('show'); }, ms || 3200);
    }
    tip.addEventListener('click', function () { tip.classList.remove('show'); if (tipGo) location.href = PD.keep(tipGo); });
    addEventListener('scroll', function () { if (tip.classList.contains('show')) place(); }, { passive: true });

    function busy() { return held || mini.busy || mini.P.classList.contains('think') || mini.P.classList.contains('talk') || wallBusy; }
    function typing() { var x = document.activeElement; return !!x && /^(INPUT|TEXTAREA|SELECT)$/.test(x.tagName); }

    /* ---- night ---- */
    function wake() { if (mini.P.classList.contains('sleep')) { mini.P.classList.remove('sleep'); night = false; return true; } return false; }
    if (night && !still) mini.P.classList.add('sleep');

    /* ---- tap ---- */
    var LINES = onList ? ['چی کار برات بکنم؟', 'یه گفت‌وگوی تازه شروع کن 👇', 'هر اعلانی بیاد، همین‌جا برات باز می‌کنم.'] : ['دارم گوش می‌دم 👂', 'بپرس، جواب می‌دم.', 'بدون تأیید تو دست به چیزی نمی‌زنم.'];
    var li = 0;
    function tap() {
      if (wallBusy || held) return;
      if (wake()) { say('بیدارم! 😊', 1800); return; }
      if (opt.tapGo) {                              // like the nav panda: crouch + lift off, then the chat list
        var go = function () { location.href = PD.keep(opt.tapGo); };
        if (still) return go();
        mini.root.animate([{ transform: 'none' }, { offset: .5, transform: 'translateY(3px) scale(1.06,.92)' }, { transform: 'translateY(-10px) scale(.96,1.04)' }], { duration: 200, easing: 'ease-out', fill: 'forwards' });
        return setTimeout(go, 190);
      }
      if (still) return;
      if (busy()) return;
      mini.play('wave'); say(LINES[li++ % LINES.length], 2400);
    }
    host.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); tap(); });
    host.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } });
    var held = false;
    function hold(on) { held = !!on; mini.busy = held; host.classList.toggle('cp-held', held); if (held) tip.classList.remove('show'); }
    if (still) return { say: say, hold: hold };

    /* ---- greeting (list page, once per session) ---- */
    var urgent = (AI.list() || []).filter(function (x) { return x.kind === 'notif' && x.unread && x.count && !x.resolved; })[0];
    (async function greet() {
      if (!onList || night || held || sess('cp-hi')) return;
      sess('cp-hi', '1');
      await wait(900); if (held) return;
      say('سلام! من دستیار پردام 👋', 2300); await mini.play('wave');
      if (urgent && urgent.say) { await wait(600); say(urgent.say + ' بزن ببینیم.', 4600, 's-ai-02.html?id=' + urgent.id); }
    })();

    /* ---- wall acts (right screen edge, RTL) ---- */
    var wallBusy = false, lastWall = 0, lastAct = 0, wallN = 0, wallAbort = false;
    var wtip = document.createElement('div'); wtip.className = 'cp-walltip'; wtip.setAttribute('aria-hidden', 'true');
    function W(x, y, extra) { return 'translate(' + x + 'px,' + y + 'px)' + (extra ? ' ' + extra : ''); }
    function A(el, kf, ms, ease) { if (wallAbort) return Promise.reject(new Error('stop')); return el.animate(kf, { duration: ms, easing: ease || 'ease-in-out', fill: 'forwards' }).finished; }
    function roller() { return mini.root.querySelector('.pm-roller'); }
    function canWall(calm) {
      return !held && !wallBusy && !busy() && !document.hidden && !typing() && !mini.P.classList.contains('sleep') &&
        Date.now() - lastWall > 20000 && Date.now() - lastAct > (calm || 3000) && !document.querySelector('.sheet.is-open');
    }
    function wallTip(text, x, y, ms) {
      if (!wtip.parentNode) document.body.appendChild(wtip);
      var L = onLeft(); wtip.classList.toggle('cp-l', L);   // x = distance from the panda's own screen edge
      wtip.textContent = text; wtip.style.left = L ? x + 'px' : 'auto'; wtip.style.right = L ? 'auto' : x + 'px'; wtip.style.top = y + 'px'; wtip.classList.add('show');
      setTimeout(function () { wtip.classList.remove('show'); }, ms || 1600);
    }
    async function wall(kind) {
      var hs = null, HB = null, nextT = null;
      wallAbort = false; wallBusy = true; mini.busy = true; if (kind !== 'box') lastWall = Date.now(); host.classList.add('cp-wall'); tip.classList.remove('show');
      // sd = +1: slot on the right, acts use the right screen edge; -1: slot on the left (home box, 2026-12-15), everything mirrored
      var r = mini.root.getBoundingClientRect(), sd = onLeft() ? -1 : 1, dx = sd > 0 ? innerWidth - 2 - r.right : 2 - r.left,
        D = Math.max(140, innerHeight / 2 - r.top - r.height / 2), ro = roller();
      try {
        if (kind === 'box') {   // owner 2026-12-14: roll INSIDE the chat box to the far button, bump it, roll back
          // 2026-12-15 owner: panda on the left, photo button removed: the far button is the mic on the right edge (send while it shows)
          var field = host.closest('.hb-field'), ph = field && ([].filter.call(field.querySelectorAll('[data-hb-mic], .hb-btn.go, [data-hb-photo]'), function (b) { return b.offsetWidth; })[0]);
          if (!ph) throw new Error('no box');
          var pr = ph.getBoundingClientRect(), bx = sd < 0 ? Math.max(0, pr.left - 4 - r.right) : Math.min(0, pr.right + 4 - r.left), turns = bx / (Math.PI * r.width) * 360;
          field.classList.add('cp-rolling');
          // owner 2026-12-14: the hint text changes under the panda: rolling out it wipes the old hint away, rolling back it reveals the next
          var HB = PD.hbHint, hs = HB && HB.can() ? HB.el() : null, nextT = hs ? HB.next() : null;
          // the wipe edge follows the panda: rolling left it eats the hint from the right, rolling right (left slot) from the left
          var ins = function (v) { return sd < 0 ? 'inset(0 0 0 ' + v + ')' : 'inset(0 ' + v + ' 0 0)'; };
          var wipe = function (from, to, ms, ease) { if (hs) hs.animate([{ clipPath: ins(from) }, { clipPath: ins(to) }], { duration: ms, easing: ease, fill: 'forwards' }); };
          await A(host, [{ transform: 'none' }, { transform: 'scale(1.06,.92)' }, { transform: 'none' }], 200, 'ease-out');
          ro.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(' + turns + 'deg)' }], { duration: 1300, easing: 'cubic-bezier(.45,0,.3,1)' });
          wipe('0%', '100%', 1300, 'cubic-bezier(.45,0,.3,1)');
          await A(host, [{ transform: 'none' }, { transform: W(bx, 0) }], 1300, 'cubic-bezier(.45,0,.3,1)');
          if (hs && nextT) { HB.set(nextT); nextT = null; }
          ph.animate([{ transform: 'none' }, { transform: 'translateX(' + (-4 * sd) + 'px) rotate(' + (-8 * sd) + 'deg)' }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
          await A(host, [{ transform: W(bx, 0) }, { transform: W(bx + 3 * sd, 0, 'scale(.9,1.08)') }, { transform: W(bx, 0) }], 240, 'ease-out');
          mini.busy = false; await mini.play('blink'); mini.busy = true;
          ro.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(' + (-turns) + 'deg)' }], { duration: 1100, easing: 'cubic-bezier(.5,0,.5,1)' });
          wipe('100%', '0%', 1100, 'cubic-bezier(.5,0,.5,1)');
          await A(host, [{ transform: W(bx, 0) }, { transform: 'none' }], 1100, 'cubic-bezier(.5,0,.5,1)');
          await A(host, [{ transform: 'none' }, { transform: 'translateY(-8px)' }, { transform: 'none' }], 300, 'ease-out');
        } else if (kind === 'roll') {
          await A(host, [{ transform: 'none' }, { transform: W(dx * .5, -14, 'scale(.96,1.04)') }, { transform: W(dx, 0) }], 340, 'ease-out');
          ro.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(' + 720 * sd + 'deg)' }], { duration: 1500, easing: 'cubic-bezier(.45,0,.3,1)' });   // rolling down the edge
          await A(host, [{ transform: W(dx, 0) }, { transform: W(dx, D) }], 1500, 'cubic-bezier(.45,0,.3,1)');
          mini.busy = false; var wv = mini.play('wave'); wallTip('سلام! 👋', r.width + 8, r.top + D - 6, 1500); await wv; mini.busy = true;
          ro.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(' + (-720 * sd) + 'deg)' }], { duration: 1250, easing: 'cubic-bezier(.5,0,.75,1)' });
          await A(host, [{ transform: W(dx, D) }, { transform: W(dx, 0) }], 1250, 'cubic-bezier(.5,0,.75,1)');
          await A(host, [{ transform: W(dx, 0) }, { transform: W(dx, 0, 'scale(1.1,.88)') }, { transform: W(dx, 0) }], 220, 'ease-out');
          await A(host, [{ transform: W(dx, 0) }, { transform: W(dx * .5, -16) }, { transform: 'none' }], 340);
        } else {
          var out = sd > 0 ? innerWidth - r.left + 6 : -(r.right + 6), peek = sd > 0 ? innerWidth - r.left - r.width * .58 : r.width * .58 - r.right, Y = D, tl = 'rotate(' + (-16 * sd) + 'deg)';
          await A(host, [{ transform: 'none' }, { offset: .4, transform: W(10 * sd, -12) }, { transform: W(out, 0) }], 360, 'ease-in');
          await A(host, [{ transform: W(out, Y, tl) }, { transform: W(peek, Y, tl) }], 420, 'cubic-bezier(.2,1.4,.4,1)');
          mini.busy = false; await mini.play('blink');
          var wv2 = mini.play('wave'); wallTip('اینجام!', r.width * .58 + 6, r.top + Y - 30, 1600); await wv2; mini.busy = true;
          await A(host, [{ transform: W(peek, Y, tl) }, { transform: W(out, Y, tl) }], 260, 'ease-in');
          await A(host, [{ transform: W(0, -r.bottom - 10) }, { offset: .7, transform: W(0, 6, 'scale(1.06,.92)') }, { transform: 'none' }], 520, 'cubic-bezier(.3,.7,.4,1)');   // drops back in from above
        }
      } catch (e) { /* stopped */ } finally {
        host.getAnimations().forEach(function (x) { x.cancel(); }); if (ro) ro.getAnimations().forEach(function (x) { x.cancel(); });
        host.classList.remove('cp-wall'); var fl = host.closest('.hb-field'); if (fl) fl.classList.remove('cp-rolling');
        if (typeof hs !== 'undefined' && hs) { if (nextT) HB.set(nextT); hs.getAnimations().forEach(function (x) { x.cancel(); }); }
        mini.busy = held; wallBusy = false; lastAct = Date.now();
      }
    }
    // home: box roll, edge roll (down + «سلام! 👋»), box roll, peek — in turn; other pages: edge roll / peek
    // big acts take turns; the box roll has its own cadence below (it is how the box hint changes)
    var SEQ = ['roll', 'peek'];
    if (onHome && host.closest('.hb-field')) (async function boxLoop() {
      var nextBox = Date.now() + 9000;
      while (true) {
        await wait(1000);
        if (Date.now() < nextBox) continue;
        var HBk = PD.hbHint;
        if (!HBk || !HBk.can() || wallBusy || busy() || typing() || mini.P.classList.contains('sleep') || document.querySelector('.sheet.is-open')) continue;
        await wall('box'); nextBox = Date.now() + 14000 + Math.random() * 4000;   // a new hint every ~15 s
      }
    })();
    function tryWall(calm) { if (!canWall(calm)) return Promise.resolve(false); var k = SEQ[wallN++ % SEQ.length]; return wall(k).then(function () { return true; }); }
    function wallStop() { if (!wallBusy) return; wallAbort = true; host.getAnimations().concat(roller() ? roller().getAnimations() : []).forEach(function (x) { x.cancel(); }); wtip.classList.remove('show'); }
    addEventListener('pagehide', wallStop); addEventListener('pageswap', wallStop);
    document.addEventListener('focusin', function (e) { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) wallStop(); });
    var paused = [];
    document.addEventListener('visibilitychange', function () {
      var all = host.getAnimations().concat(roller() ? roller().getAnimations() : []);
      if (document.hidden) { paused = all.filter(function (x) { return x.playState === 'running'; }); paused.forEach(function (x) { x.pause(); }); }
      else { paused.forEach(function (x) { x.play(); }); paused = []; }
    });

    /* ---- scroll: tilt with the speed, hop when it stops ---- */
    var lastY = scrollY, lastT = performance.now(), stopT, lastHop = 0;
    addEventListener('scroll', function () {
      var now = performance.now(), v = (scrollY - lastY) / Math.max(16, now - lastT); lastY = scrollY; lastT = now;
      if (held || wallBusy || mini.P.classList.contains('sleep')) return;
      mini.root.style.transition = 'transform .12s'; mini.root.style.rotate = Math.max(-14, Math.min(14, v * 9)).toFixed(1) + 'deg';
      clearTimeout(stopT); stopT = setTimeout(function () {
        mini.root.style.transition = 'rotate .3s cubic-bezier(.3,1.6,.5,1)'; mini.root.style.rotate = '';
        if (Date.now() - lastHop > 2500 && !busy()) { lastHop = Date.now(); lastAct = Date.now(); mini.play('jump'); }
      }, 160);
    }, { passive: true });

    /* ---- life loop ---- */
    (async function loop() {
      var fidget = ['jump', 'cheer', 'jump', 'wave', 'jump', 'jump', 'cheer'], calm = ['blink', 'jump', 'think', 'blink', 'wave'], i = 0;
      await wait(onList && !sess('cp-hi-done') ? 7000 : 2500); sess('cp-hi-done', '1');
      var attnUntil = (onHome ? unseen() : onList && AI.badge()) ? Date.now() + 20000 : 0;   // owner 2026-12-14: bounce only the first 20 s of a visit
      var nextWall = Date.now() + (attnUntil ? 6000 : 120000 + Math.random() * 60000);
      while (true) {
        if (onHome && !unseen()) attnUntil = 0;
        var attn = Date.now() < attnUntil;
        host.classList.toggle('cp-attn', attn);
        await wait(attn ? 900 + Math.random() * 900 : 6000 + Math.random() * 6000);
        if (document.hidden || busy() || mini.P.classList.contains('sleep')) continue;
        if (Date.now() > nextWall && await tryWall(attn ? 1000 : 3000)) { nextWall = Date.now() + 120000 + Math.random() * 60000; continue; }   // owner 2026-12-14: at most one big act per 2 min
        if (attn) { await mini.play(fidget[i++ % fidget.length]); lastAct = Date.now(); }
        else if (Date.now() - lastAct > 3000) { await mini.play(calm[Math.floor(Math.random() * calm.length)]); lastAct = Date.now(); }
      }
    })();
    if (PD.q.get('wall')) setTimeout(function () { var k = PD.q.get('wall'); wall(/^(peek|box)$/.test(k) ? k : 'roll'); }, 1200);   // test: ?wall=box|roll|peek
    // hold(true) also stops a running wall/box act at once (its finally block keeps mini.busy while held)
    var hold0 = hold; hold = function (on) { hold0(on); if (on) { wallStop(); host.getAnimations().forEach(function (x) { x.cancel(); }); } else lastAct = Date.now(); };
    return { say: say, wall: wall, tap: tap, hold: function (on) { hold(on); } };
  };
})();
