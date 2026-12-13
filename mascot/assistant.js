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
  var LAYERS = BASE + 'mascot/layers/';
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
  var mEl = document.createElement('div'); slot.appendChild(mEl);
  var mini = new PardaMascot(mEl, { size: 72, assets: LAYERS, followPointer: !reduce, x: 0 });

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
    location.href = PD.keep(CHAT);
  }

  if (PD.q.get('ai') === 'open') setTimeout(open, 300);
  PD.assistant = { open: open, say: say, mini: mini };
})();
