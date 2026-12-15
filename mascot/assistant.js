/* «دستیار پردا» in the seller panel (v2, 2026-12-13). Needs app.js (PD), parda-mascot.js (PardaMascot), ai/ai-data.js (PDAI).
   Where the panda lives and what it does:
   1. Nav (every seller page): free-standing mini panda, idle (breathing, blinking, eyes follow the finger/pointer).
      Orange badge = unread notification chats (PDAI.badge(): Torob Pay promo and resolved chats not counted).
      Desk, first visit of the session: wave + «سلام! من دستیار پردام 👋», then talk: the most urgent unread chat.
      Night (23:00–06:00, or ?ai=sleep): sleeps with Zz until tapped (unread chats keep it awake).
   2. Tap (or its speech tip) → the full chat page screens/s-ai-01.html (chat list). Since 2026-12-13 (AI chat task) this replaces
      the old «دستیار پردا» bottom sheet; the sheet code and its CSS were removed. Inside the chat page the panda is the live avatar
      (ai/ai-chat.js). ?ai=open on any page also goes to the chat page. */
/* 2026-12-14 (owner: the panda must not reload on a tab change): app.js loads this file in <head> on the tab pages, so the
   panda is drawn in the first frame; the body waits for the nav that app.js builds on DOMContentLoaded. */
window.PD_ASSIST = 1;
(function (start) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start(); })(function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var BASE = window.PD_BASE || '../';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var shot = PD.q.get('shot');
  var h = new Date().getHours();
  var night = PD.q.get('ai') === 'sleep' || (!PD.q.get('ai') && (h >= 23 || h < 6));
  var page = location.pathname.split('/').pop() || '';
  var onDesk = /s-home-01/.test(page), onChat = /s-ai-0/.test(page);
  var CHAT = (/\/screens\//.test(location.pathname) ? '' : 'screens/') + 's-home-01.html';   // 2026-12-15: s-ai-01 removed (no chat history); this file is unused (no nav panda)
  var sess = function (k, v) { try { if (v === undefined) return sessionStorage.getItem('pd-' + k); sessionStorage.setItem('pd-' + k, v); } catch (e) { return null; } };
  var AI = window.PDAI || { badge: function () { return 0; }, firstSay: function () { return ''; } };
  var COUNT = AI.badge(), SAY = AI.firstSay();

  /* ---------------- 1. nav circle ---------------- */
  var wrap = document.querySelector('.nav-wrap'), btn = wrap && wrap.querySelector('.nav-ai');
  if (!btn) return;
  var slot = btn.querySelector('.nav-ai-slot'); slot.innerHTML = '';
  /* 2026-12-13 (owner: "after the tap it must leave its place"): on the chat list (s-ai-01) the panda is NOT in the nav slot;
     the slot stays empty (kept as a gap so the capsule does not shift) and the panda sits in the page header instead. */
  var home = slot, head = onChat && document.querySelector('.ai-head');
  if (head) {
    wrap.classList.add('ai-away');
    home = document.createElement('div'); home.className = 'ps ai-head-ps'; home.setAttribute('aria-hidden', 'true');
    head.insertBefore(home, head.firstChild);
  }
  var mEl = document.createElement('div'); home.appendChild(mEl);
  var mini = new PardaMascot(mEl, { size: head ? 46 : 72, followPointer: !reduce, clickWave: false, x: 0 });   // kit v2 (2026-12-14): images inside the JS; taps handled here
  if (head) home.addEventListener('click', function () { if (!reduce) mini.play('wave'); });

  /* ---- the move between nav slot and chat header (owner 2026-12-13) ----
     Tap in the nav: the panda crouches and lifts off (kit jump start), then the page changes. On the chat page it lands from
     where the nav slot was into the header (arc + kit jump squash, ~560 ms) while the page fades in. Leaving the chat: the same
     flight back down into the nav slot. The start box travels in sessionStorage pd-ai-fly ({dir, r, t}); older than 3 s = ignored.
     Reduced motion / ?shot: no motion, the panda just is in its new place. */
  var still = reduce || shot;
  function rect(el) { var r = el.getBoundingClientRect(); return { l: r.left, b: r.bottom, w: r.width }; }
  function takeFly() { var f = null; try { f = JSON.parse(sessionStorage.getItem('pd-ai-fly') || 'null'); sessionStorage.removeItem('pd-ai-fly'); } catch (e) {} return f && Date.now() - f.t < 3000 ? f : null; }
  function putFly(dir, el) { try { sessionStorage.setItem('pd-ai-fly', JSON.stringify({ dir: dir, r: rect(el), t: Date.now() })); } catch (e) {} }
  function land(f) {
    var R = mini.root; R.getAnimations().forEach(function (a) { a.cancel(); }); mini.busy = false;
    if (!f || still) { R.style.opacity = ''; return; }
    var main = document.querySelector('.app-main');
    if (main) main.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'ease-out' });
    var to = rect(R), s = f.r.w / to.w, dx = (f.r.l + f.r.w / 2) - (to.l + to.w / 2), dy = f.r.b - to.b;
    var up = Math.min(f.r.b, to.b) - to.b - 36;          // top of the arc: a little above the higher end
    mini.busy = true; R.style.zIndex = '60'; R.style.transformOrigin = '50% 100%';
    var a = R.animate([
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')', opacity: 1 },
      { offset: .55, transform: 'translate(' + dx * .3 + 'px,' + up + 'px) scale(' + (1 + (s - 1) * .3) + ')' },
      { offset: .85, transform: 'translate(0,3px) scale(1.05,.94)' },
      { transform: 'none', opacity: 1 }], { duration: 560, easing: 'cubic-bezier(.3,.7,.4,1)' });
    R.style.opacity = '';
    a.finished.then(function () { mini.busy = false; R.style.zIndex = ''; R.style.transformOrigin = ''; }, function () { mini.busy = false; });
  }
  var fly0 = takeFly();
  if (fly0 && fly0.dir === (head ? 'in' : 'out') && !still) mini.root.style.opacity = '0';   // hidden until the flight starts
  setTimeout(function () { land(fly0 && fly0.dir === (head ? 'in' : 'out') ? fly0 : null); }, 40);   // timer, not rAF: a background tab must not keep the panda hidden
  if (head) addEventListener('pagehide', function () { putFly('out', mini.root); });          // leaving the chat list: fly back down
  addEventListener('pageshow', function (e) {                                                  // back/forward cache: reset + land again
    if (!e.persisted) return;
    var tries = 0;                                            // the old page's pagehide can arrive a moment after this pageshow
    (function look() { var f = takeFly(); if (f && f.dir === (head ? 'in' : 'out')) return land(f);
      if (++tries < 6) return setTimeout(look, 60); land(null); })();
  });

  function badge() {
    var b = btn.querySelector('.ai-count'), n = COUNT;
    if (!n) { if (b) b.remove(); btn.setAttribute('aria-label', 'دستیار پردا'); return; }
    if (!b) { b = document.createElement('span'); b.className = 'ai-count'; btn.appendChild(b); }
    b.textContent = PD.fa ? PD.fa(n) : n;
    btn.setAttribute('aria-label', 'دستیار پردا، ' + (PD.fa ? PD.fa(n) : n) + ' اعلان خوانده‌نشده');
  }
  badge();

  var tip = document.createElement('div'); tip.className = 'nav-ai-tip'; tip.setAttribute('role', 'status'); wrap.appendChild(tip);
  var tipTimer;
  function say(text, ms) {
    clearTimeout(tipTimer); tip.textContent = text; tip.classList.add('show');
    mini.P.classList.add('talk'); setTimeout(function () { mini.P.classList.remove('talk'); }, 1400);
    tipTimer = setTimeout(function () { tip.classList.remove('show'); }, ms || 3200);
  }
  tip.addEventListener('click', function () { tip.classList.remove('show'); open(); });
  btn.setAttribute('href', PD.keep(CHAT));

  function wake() { mini.P.classList.remove('sleep'); night = false; }
  if (COUNT) night = false;                                 // unread notification chats keep the panda awake, even at night
  if (night && !shot) mini.P.classList.add('sleep');

  (async function greet() {
    if (shot || night || !onDesk || sess('ai-hi')) return;
    sess('ai-hi', '1');
    await wait(1100);
    say('سلام! من دستیار پردام 👋', 2300);
    await mini.play('wave');
    if (SAY) { await wait(700); say(SAY + ' بزن ببینیم.', 4200); }
  })();

  /* Attention: while there are unread notification chats the seller has not looked at yet, the panda keeps bouncing
     (jump / cheer / wave from the kit, in a varying order) until the chat page is opened.
     Seen = chat page opened this session with the same unread count (ai-chat.js writes pd-ai-seen). None / seen = calm idle acts. */
  function unseen() { return COUNT > 0 && !onChat && sess('ai-seen') !== String(COUNT); }
  function attnClass() { btn.classList.toggle('ai-attn', unseen() && !reduce); }
  attnClass();
  /* ---- wall acts + liveliness (owner 2026-12-14, sample «الف» in shots/panda-wall-roll/compare.html) ----
     roll: the panda sticks to the left screen edge, rolls exactly two turns up to the middle of the screen, waves «سلام! 👋»,
           rolls back down and hops into its nav slot (~5 s).
     peek: it slips off the left edge and peeks in at mid height («اینجام!»), then hides and comes back from below (~5 s).
     When: during attention (unseen unread chats) one every 25–35 s, the first ~4 s in; when idle one every 2–3 min. Never twice
     within 20 s, never right after another act (3 s calm; 1.2 s during attention), roll and peek take turns. Not on the chat list (panda is in the header),
     not while asleep, not while the seller is typing, not in a hidden tab (a running move pauses when the tab hides).
     The target height dodges the home chat box (field + suggestion row) so the panda and its tip never sit over it.
     The orange badge travels with the panda and goes back to the nav when it lands.
     While moving, the nav button and panda take no taps (pointer-events none), so whatever is under it stays tappable.
     Also: idle fidget every 6–12 s (was 14–26 s); scroll = the panda tilts with the scroll speed and hops when the scroll stops;
     tab tap in the capsule = it looks at that tab and hops. Reduced motion / ?shot: none of this. */
  var lively = !head && !still;
  var wallBusy = false, lastWall = 0, lastAct = 0, wallN = 0;
  var wtip = document.createElement('div'); wtip.className = 'nav-ai-walltip'; wtip.setAttribute('aria-hidden', 'true');
  function W(x, y, extra) { return 'translate(' + x + 'px,' + y + 'px)' + (extra ? ' ' + extra : ''); }
  var wallAbort = false;   // set by wallStop(): every later step of a running act fails at once
  function A(el, kf, ms, ease) { if (wallAbort) return Promise.reject(new Error('wall stopped')); return el.animate(kf, { duration: ms, easing: ease || 'ease-in-out', fill: 'forwards' }).finished; }
  function roller() { return mini.root.querySelector('.pm-roller'); }
  function typing() { var x = document.activeElement; return !!x && /^(INPUT|TEXTAREA|SELECT)$/.test(x.tagName); }
  function canWall(calm) {
    return lively && !wallBusy && !mini.busy && !document.hidden && !typing() && !mini.P.classList.contains('sleep') &&
      Date.now() - lastWall > 20000 && Date.now() - lastAct > (calm || 3000) && !document.querySelector('.sheet.is-open, .v-quick');
  }
  function midBottom(r) {                                   // panda bottom when its centre is at mid-screen, clear of the home chat box
    var bt = innerHeight / 2 + r.height / 2, zone = null;   // owner 2026-12-14: field AND suggestion row, so the «سلام! 👋» tip never covers the box
    ['#hb .hb-field', '#hb .hb-chips', '#hb .vb-card'].forEach(function (sel) {
      var el = document.querySelector(sel), q = el && el.getBoundingClientRect();
      if (!q || !q.height) return;
      zone = zone ? { top: Math.min(zone.top, q.top), bottom: Math.max(zone.bottom, q.bottom) } : { top: q.top, bottom: q.bottom };
    });
    if (zone && bt > zone.top - 6 && bt - r.height < zone.bottom + 8) bt = (zone.bottom + 8 + r.height < r.bottom - 120) ? zone.bottom + 8 + r.height : zone.top - 8;
    return bt;
  }
  function wallTip(text, x, y, ms) {
    if (!wtip.parentNode) document.body.appendChild(wtip);
    wtip.textContent = text; wtip.style.left = x + 'px'; wtip.style.top = y + 'px'; wtip.classList.add('show');
    setTimeout(function () { wtip.classList.remove('show'); }, ms || 1600);
  }
  async function wall(kind) {
    wallAbort = false; wallBusy = true; mini.busy = true; lastWall = Date.now(); btn.classList.add('ai-wall'); tip.classList.remove('show');
    var bdg = btn.querySelector('.ai-count');               // owner 2026-12-14: the badge travels with the panda (same spot over its head)
    if (bdg) { bdg.style.top = '2px'; bdg.style.right = '-1px'; slot.appendChild(bdg); }
    var r = mini.root.getBoundingClientRect(), dx = 2 - r.left, D = Math.max(120, r.bottom - midBottom(r)), ro = roller();
    try {
      if (kind === 'roll') {
        await A(slot, [{ transform: 'none' }, { transform: W(dx * .5, -16, 'scale(.96,1.04)') }, { transform: W(dx, 0) }], 340, 'ease-out');
        ro.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-720deg)' }], { duration: 1500, easing: 'cubic-bezier(.45,0,.3,1)' });   // two turns: upright at the top
        await A(slot, [{ transform: W(dx, 0) }, { transform: W(dx, -D) }], 1500, 'cubic-bezier(.45,0,.3,1)');
        mini.busy = false; var wv = mini.play('wave'); wallTip('سلام! 👋', 2 + r.width + 4, r.bottom - D - r.height + 6, 1500); await wv; mini.busy = true;
        ro.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(720deg)' }], { duration: 1250, easing: 'cubic-bezier(.5,0,.75,1)' });
        await A(slot, [{ transform: W(dx, -D) }, { transform: W(dx, 0) }], 1250, 'cubic-bezier(.5,0,.75,1)');
        await A(slot, [{ transform: W(dx, 0) }, { transform: W(dx, 0, 'scale(1.1,.88)') }, { transform: W(dx, 0) }], 220, 'ease-out');
        await A(slot, [{ transform: W(dx, 0) }, { transform: W(dx * .5, -18) }, { transform: 'none' }], 340);
      } else {
        var out = -r.left - r.width - 6, peek = -r.left - r.width * .42, Y = -D;
        await A(slot, [{ transform: 'none' }, { offset: .4, transform: W(-10, -14) }, { transform: W(out, 0) }], 360, 'ease-in');
        await A(slot, [{ transform: W(out, Y, 'rotate(16deg)') }, { transform: W(peek, Y, 'rotate(16deg)') }], 420, 'cubic-bezier(.2,1.4,.4,1)');
        mini.busy = false; await mini.play('blink');
        var wv2 = mini.play('wave'); wallTip('اینجام!', r.width * .58 + 6, r.bottom - D - r.height - 22, 1600); await wv2; mini.busy = true;
        await A(slot, [{ transform: W(peek, Y, 'rotate(16deg)') }, { transform: W(out, Y, 'rotate(16deg)') }], 260, 'ease-in');
        await A(slot, [{ transform: W(out, 0) }, { offset: .6, transform: W(-6, -26) }, { transform: 'none' }], 460, 'ease-out');
      }
    } catch (e) { /* stopped by wallStop(): leave quietly */ } finally {
      slot.getAnimations().forEach(function (x) { x.cancel(); }); ro.getAnimations().forEach(function (x) { x.cancel(); });
      if (bdg) { bdg.style.top = bdg.style.right = ''; btn.appendChild(bdg); }
      btn.classList.remove('ai-wall'); mini.busy = false; wallBusy = false; lastAct = Date.now();
    }
  }
  function tryWall(calm) { if (!canWall(calm)) return Promise.resolve(false); var k = wallN++ % 2 ? 'peek' : 'roll'; return wall(k).then(function () { return true; }); }
  // 2026-12-14 (owner): a tab tap in the middle of a wall act left the panda frozen up the wall (the page snapshot of the
  // cross-page transition kept it there) and it then "came down" on the new page. Leaving the page = the act stops at once
  // and the panda is back in its slot before the snapshot. Cancelling the animations ends wall() through its finally.
  function wallStop() {
    if (!wallBusy) return;
    slot.getAnimations().concat(roller() ? roller().getAnimations() : []).forEach(function (x) { x.cancel(); });
    wallAbort = true; wtip.classList.remove('show');
  }
  wrap.addEventListener('click', function (e) { if (e.target.closest('.nav-cap a')) wallStop(); }, true);
  addEventListener('pageswap', wallStop); addEventListener('pagehide', wallStop);
  var pausedW = [];
  document.addEventListener('visibilitychange', function () {               // hidden tab: freeze a running wall act, resume on return
    if (document.hidden) { pausedW = slot.getAnimations().concat(roller().getAnimations()).filter(function (x) { return x.playState === 'running'; }); pausedW.forEach(function (x) { x.pause(); }); }
    else { pausedW.forEach(function (x) { x.play(); }); pausedW = []; }
  });
  if (lively) {
    var lastY = scrollY, lastT = performance.now(), stopT, lastHop = 0;
    addEventListener('scroll', function () {
      var now = performance.now(), v = (scrollY - lastY) / Math.max(16, now - lastT); lastY = scrollY; lastT = now;
      if (wallBusy || mini.P.classList.contains('sleep')) return;
      slot.style.transition = 'transform .12s'; slot.style.transform = 'rotate(' + Math.max(-14, Math.min(14, v * 9)).toFixed(1) + 'deg)';
      clearTimeout(stopT); stopT = setTimeout(function () {
        slot.style.transition = 'transform .3s cubic-bezier(.3,1.6,.5,1)'; slot.style.transform = '';
        if (Date.now() - lastHop > 2500 && !wallBusy) { lastHop = Date.now(); lastAct = Date.now(); mini.play('jump'); }
      }, 160);
    }, { passive: true });
    var cap = wrap.querySelector('.nav-cap');
    if (cap) cap.addEventListener('click', function (e) {
      var t = e.target.closest('a[data-i-nav]'); if (!t || wallBusy) return;
      var q = t.getBoundingClientRect(); mini.lookAt(q.left + q.width / 2, q.top + q.height / 2); lastAct = Date.now(); mini.play('jump');
    });
  }

  (async function navLoop() {
    if (reduce || shot) return;
    var fidget = ['jump', 'cheer', 'jump', 'wave', 'jump', 'jump', 'cheer'], calm = ['blink', 'jump', 'think', 'blink', 'wave'], i = 0;
    await wait(onDesk && !sess('ai-hi-done') ? 7000 : 1500); sess('ai-hi-done', '1');
    var attnStart = 0, nextIdleWall = Date.now() + 120000 + Math.random() * 60000;
    while (true) {
      var busyNow = document.hidden || mini.busy || wallBusy;
      if (unseen()) {
        if (!attnStart) attnStart = Date.now();
        var due = lastWall ? Date.now() - lastWall > 25000 + Math.random() * 10000 : Date.now() - attnStart > 4000;
        if (!busyNow && due) { await wait(1200); if (await tryWall(1000)) { await wait(3000); continue; } }   // a short pause between the bounce and the wall act
        if (!busyNow) { await mini.play(fidget[i++ % fidget.length]); lastAct = Date.now(); if (i % 3 === 0) await mini.play('jump'); }
        await wait(900 + Math.random() * 900);
      } else {
        attnStart = 0;
        await wait(6000 + Math.random() * 6000);
        busyNow = document.hidden || mini.busy || wallBusy;
        if (night || busyNow) continue;
        if (Date.now() > nextIdleWall && await tryWall()) { nextIdleWall = Date.now() + 120000 + Math.random() * 60000; continue; }
        if (Date.now() - lastAct > 3000) { await mini.play(calm[Math.floor(Math.random() * calm.length)]); lastAct = Date.now(); }
      }
    }
  })();

  btn.addEventListener('click', function (e) { e.preventDefault(); wake(); tip.classList.remove('show'); open(); });

  /* tap → the full chat page (was: the assistant sheet) */
  function open() {
    if (onChat && /s-ai-01/.test(page)) { if (!reduce) mini.play('wave'); return; }
    if (still) { location.href = PD.keep(CHAT); return; }
    putFly('in', mini.root);                                  // start box for the landing on the chat page
    var R = mini.root; mini.busy = true; R.style.transformOrigin = '50% 100%';
    R.animate([{ transform: 'none' }, { offset: .5, transform: 'translateY(4px) scale(1.06,.92)' }, { transform: 'translateY(-14px) scale(.96,1.04)', opacity: .9 }],
      { duration: 200, easing: 'ease-out', fill: 'forwards' });
    setTimeout(function () { location.href = PD.keep(CHAT); }, 190);
  }

  if (PD.q.get('ai') === 'open') setTimeout(open, 300);
  PD.assistant = { state: function () { return { lively: lively, wallBusy: wallBusy, still: still }; }, open: open, say: say, mini: mini, wall: function (k) { return lively && !wallBusy ? wall(k || 'roll') : Promise.resolve(); } };
});
