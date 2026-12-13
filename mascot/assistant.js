/* «دستیار پردا» in the seller panel (v2, 2026-12-13). Needs app.js (PD), parda-mascot.js (PardaMascot), ai/ai-data.js (PDAI).
   Where the panda lives and what it does:
   1. Nav (every seller page): free-standing mini panda, idle (breathing, blinking, eyes follow the finger/pointer).
      Orange badge = unread notification chats (PDAI.badge(): Torob Pay promo and resolved chats not counted).
      Desk, first visit of the session: wave + «سلام! من دستیار پردام 👋», then talk: the most urgent unread chat.
      Night (23:00–06:00, or ?ai=sleep): sleeps with Zz until tapped (unread chats keep it awake).
   2. Tap (or its speech tip) → the full chat page screens/s-ai-01.html (chat list). Since 2026-12-13 (AI chat task) this replaces
      the old «دستیار پردا» bottom sheet; the sheet code and its CSS were removed. Inside the chat page the panda is the live avatar
      (ai/ai-chat.js). ?ai=open on any page also goes to the chat page. */
(function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var BASE = window.PD_BASE || '../';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var shot = PD.q.get('shot');
  var h = new Date().getHours();
  var night = PD.q.get('ai') === 'sleep' || (!PD.q.get('ai') && (h >= 23 || h < 6));
  var page = location.pathname.split('/').pop() || '';
  var onDesk = /s-home-01/.test(page), onChat = /s-ai-0/.test(page);
  var CHAT = (/\/screens\//.test(location.pathname) ? '' : 'screens/') + 's-ai-01.html';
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
  (async function navLoop() {
    if (reduce || shot) return;
    var fidget = ['jump', 'cheer', 'jump', 'wave', 'jump', 'jump', 'cheer'], calm = ['blink', 'jump', 'think', 'blink', 'wave'], i = 0;
    await wait(onDesk && !sess('ai-hi-done') ? 7000 : 1500); sess('ai-hi-done', '1');
    while (true) {
      var busyNow = document.hidden || mini.busy;
      if (unseen()) {
        if (!busyNow) { await mini.play(fidget[i++ % fidget.length]); if (i % 3 === 0) await mini.play('jump'); }
        await wait(900 + Math.random() * 900);
      } else {
        await wait(14000 + Math.random() * 12000);
        if (!night && !busyNow) await mini.play(calm[Math.floor(Math.random() * calm.length)]);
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
  PD.assistant = { open: open, say: say, mini: mini };
})();
