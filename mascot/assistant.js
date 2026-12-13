/* «دستیار پردا» in the seller panel (v2, 2026-12-13). Needs app.js (PD), parda-mascot.js (PardaMascot).
   Where the panda lives and what it does:
   1. Nav AI circle (every seller page): mini panda, idle (breathing, blinking, eyes follow the finger/pointer).
      Orange badge = today's open tasks (this replaces the old notifications bell and next-step cards).
      Desk, first visit of the session: wave + «سلام! من دستیار پردام 👋», then talk: the most urgent task.
      Night (23:00–06:00, or ?ai=sleep): sleeps with Zz until tapped.
   2. Sheet «دستیار پردا» (tap the circle): big panda on a stage.
      Very first open ever: Parda logo turns into the panda (toPanda), then wave. Later opens: wave + greeting.
      Idle on stage: blink / think / hop / jump now and then. Asking: think → talk (answer in the bubble).
      Last task dismissed: cheer. «کارهای امروز» = the parked next-step cards; «همه‌ی رویدادها» = the old notifications list.
   States: ?state=main (3 tasks) · any other state = no tasks. ?ai=open opens the sheet. */
(function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var BASE = window.PD_BASE || '../';
  var LAYERS = BASE + 'mascot/layers/';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var shot = PD.q.get('shot');
  var h = new Date().getHours();
  var night = PD.q.get('ai') === 'sleep' || (!PD.q.get('ai') && (h >= 23 || h < 6));
  var page = location.pathname.split('/').pop() || '';
  var onDesk = /s-home-01/.test(page);
  var store = function (k, v) { try { if (v === undefined) return localStorage.getItem('pd-' + k); localStorage.setItem('pd-' + k, v); } catch (e) { return null; } };
  var sess = function (k, v) { try { if (v === undefined) return sessionStorage.getItem('pd-' + k); sessionStorage.setItem('pd-' + k, v); } catch (e) { return null; } };

  var TASKS = PD.state === 'main' ? [
    { id: 'orders', chip: 'peach', icon: 'truck', t: '۳ سفارش منتظر ارسال', d: '۱ سفارش دیرکرد ارسال دارد', late: true,
      act: '<a class="btn btn-primary sm" href="s-orders-01.html?tab=unsent">ثبت ارسال</a>', say: '۳ سفارش منتظر ارسال داری، یکیش دیر شده.' },
    { id: 'stock', chip: 'butter', icon: 'box', t: '۲ محصول رو به اتمام', d: 'کیف دوشی کوچک، کلاه بافت زمستانی',
      act: '<a class="btn btn-secondary sm" href="s-products-01.html">دیدن</a>', say: '۲ تا محصولت داره تموم می‌شه.' },
    { id: 'torob', chip: 'mint', icon: 'spark', t: 'ترب‌پی', d: 'حالا خریدارهاتون می‌تونن با ترب‌پی قسطی بخرن',
      act: '<a class="btn btn-secondary sm" href="s-torob-01.html">اتصال</a><button class="icon-btn ai-x" type="button" data-ai-dismiss aria-label="بعداً"><span>' + PD.svg('x', 'ic-18') + '</span></button>' }
  ] : [];
  if (store('ai-torob-later') === '1') TASKS = TASKS.filter(function (x) { return x.id !== 'torob'; });

  var HISTORY = PD.state === 'main' ? [
    ['cart', 'سفارش تازه: شال نخی بهاره', 'مریم احمدی، ۴۸۰٬۰۰۰ تومان، امروز ۱۰:۲۴', 's-orders-02.html'],
    ['clock', 'دیرکرد ارسال', 'سفارش کوله چرمی دست‌دوز بیش از ۲ روز منتظر ارسال است.', 's-orders-02.html?state=late'],
    ['box', 'موجودی رو به اتمام', 'از کیف دوشی کوچک ۲ عدد مانده است.', '']
  ] : [];

  var ANSWERS = [
    ['فروش امروز چقدر بوده؟', 'امروز ۲ سفارش داشتی، روی هم ۹۲۰٬۰۰۰ تومان.'],
    ['کدوم سفارش‌ها دیر شدن؟', 'کوله چرمی دست‌دوز، برای نگار احمدی. ۲ روزه منتظر ارساله.'],
    ['لینک خرید بساز', 'از «محصولات» محصول رو انتخاب کن، لینکش رو همون‌جا برات می‌سازم.']
  ];

  /* ---------------- 1. nav circle ---------------- */
  var wrap = document.querySelector('.nav-wrap'), btn = wrap && wrap.querySelector('.nav-ai');
  if (!btn) return;
  var slot = btn.querySelector('.nav-ai-slot'); slot.innerHTML = '';
  var mEl = document.createElement('div'); slot.appendChild(mEl);
  var mini = new PardaMascot(mEl, { size: 72, assets: LAYERS, followPointer: !reduce, x: 0 });

  function badge() {
    var b = btn.querySelector('.ai-count'), n = TASKS.length;
    if (!n) { if (b) b.remove(); btn.setAttribute('aria-label', 'دستیار پردا'); return; }
    if (!b) { b = document.createElement('span'); b.className = 'ai-count'; btn.appendChild(b); }
    b.textContent = PD.fa ? PD.fa(n) : n;
    btn.setAttribute('aria-label', 'دستیار پردا، ' + (PD.fa ? PD.fa(n) : n) + ' کار امروز');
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

  function wake() { mini.P.classList.remove('sleep'); night = false; }
  if (TASKS.length) night = false;                          // open tasks keep the panda awake, even at night
  if (night && !shot) mini.P.classList.add('sleep');

  (async function greet() {
    if (shot || night || !onDesk || sess('ai-hi')) return;
    sess('ai-hi', '1');
    await wait(1100);
    say('سلام! من دستیار پردام 👋', 2300);
    await mini.play('wave');
    if (TASKS[0] && TASKS[0].say) { await wait(700); say(TASKS[0].say + ' بزن ببینیم.', 4200); }
  })();

  /* Attention: while there are open tasks the seller has not looked at yet, the panda keeps bouncing
     (jump / cheer / wave from the kit, in a varying order) until the assistant is opened.
     Seen = sheet opened this session with the same number of tasks. No tasks / seen = calm idle acts. */
  function unseen() { return TASKS.length > 0 && sess('ai-seen') !== String(TASKS.length); }
  function attnClass() { btn.classList.toggle('ai-attn', unseen() && !reduce); }
  attnClass();
  (async function navLoop() {
    if (reduce || shot) return;
    var fidget = ['jump', 'cheer', 'jump', 'wave', 'jump', 'jump', 'cheer'], calm = ['blink', 'jump', 'think', 'blink', 'wave'], i = 0;
    await wait(onDesk && !sess('ai-hi-done') ? 7000 : 1500); sess('ai-hi-done', '1');
    while (true) {
      var busyNow = document.hidden || (sheet && sheet.classList.contains('is-open')) || mini.busy;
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

  /* ---------------- 2. assistant sheet ---------------- */
  var sheet, big, idleOn = false;
  function taskHTML(x) {
    return '<div class="ai-task" data-task="' + x.id + '"><span class="icon-chip ' + x.chip + '">' + PD.svg(x.icon, 'ic-20') + '</span>' +
      '<div class="grow"><p class="t">' + x.t + '</p><p class="d' + (x.late ? ' late' : '') + '">' + x.d + '</p></div>' + x.act + '</div>';
  }
  function tasksHTML() {
    return TASKS.length ? TASKS.map(taskHTML).join('') :
      '<div class="ai-done">' + PD.svg('check', 'ic-20') + 'امروز کاری نمونده. هر وقت سفارش تازه بیاد، اینجا خبرت می‌کنم.</div>';
  }
  function build() {
    sheet = document.createElement('section');
    sheet.className = 'sheet'; sheet.id = 'sheet-ai'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-labelledby', 'ai-title');
    sheet.innerHTML = '<div class="grab"></div>' +
      '<div class="sheet-head"><h2 id="ai-title" class="grow">دستیار پردا</h2><button class="icon-btn" data-sheet-close aria-label="بستن"><span>' + PD.svg('x', 'ic-20') + '</span></button></div>' +
      '<div class="ai-stage"><div id="ai-panda"></div></div>' +
      '<p class="ai-you" aria-live="polite"></p>' +
      '<h3 class="ai-sec">کارهای امروز</h3><div class="ai-tasks">' + tasksHTML() + '</div>' +
      (HISTORY.length ? '<details class="ai-history"><summary class="ai-sec">همه‌ی رویدادها' + PD.svg('chev', 'chev ic-16') + '</summary><div class="deflist">' +
        HISTORY.map(function (r) { var tag = r[3] ? 'a' : 'div'; return '<' + tag + ' class="def" style="color:inherit"' + (r[3] ? ' href="' + PD.keep(r[3]) + '"' : '') + '>' + PD.svg(r[0]) + '<div class="grow"><p class="t">' + r[1] + '</p><p class="d">' + r[2] + '</p></div></' + tag + '>'; }).join('') +
        '</div></details>' : '') +
      '<form class="ai-ask" autocomplete="off"><div class="chips">' +
        ANSWERS.map(function (a, i) { return '<button class="chip" type="button" data-ai-q="' + i + '"><span>' + a[0] + '</span></button>'; }).join('') +
      '</div><div class="ai-row"><input name="q" type="text" placeholder="از دستیار بپرس…" aria-label="سؤال از دستیار"><button type="submit" aria-label="فرستادن">' + PD.svg('send', 'ic-20') + '</button></div></form>';
    document.body.appendChild(sheet);
    sheet.querySelectorAll('.ai-task a[href]').forEach(function (a) { a.setAttribute('href', PD.keep(a.getAttribute('href'))); });

    sheet.addEventListener('click', function (e) {
      var d = e.target.closest('[data-ai-dismiss]'); if (d) dismiss(d.closest('.ai-task'));
      var q = e.target.closest('[data-ai-q]'); if (q) ask(ANSWERS[+q.dataset.aiQ][0], ANSWERS[+q.dataset.aiQ][1]);
    });
    sheet.querySelector('.ai-ask').addEventListener('submit', function (e) {
      e.preventDefault(); var i = this.q, v = i.value.trim(); if (!v) return; i.value = '';
      var hit = ANSWERS.filter(function (a) { return a[0] === v; })[0];
      ask(v, hit ? hit[1] : 'این یکی رو هنوز یاد نگرفتم. به‌زودی جوابش رو بلد می‌شم.');
    });
  }

  async function ask(q, a) {
    if (!big || big.busy) return;
    sheet.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    sheet.querySelector('.ai-you').textContent = '«' + q + '»';
    await big.play('think', 1500);
    await big.play('talk', a, Math.max(3200, a.length * 75));
  }
  async function dismiss(card) {
    var id = card.dataset.task; if (id === 'torob') store('ai-torob-later', '1');
    card.classList.add('gone'); await wait(260); card.remove();
    TASKS = TASKS.filter(function (x) { return x.id !== id; }); badge(); sess('ai-seen', String(TASKS.length)); attnClass();
    if (!TASKS.length) { sheet.querySelector('.ai-tasks').innerHTML = tasksHTML(); big && big.play('cheer', 'همه‌ی کارهای امروز انجام شد 🎉'); }
  }

  async function idle() {
    if (idleOn || reduce) return; idleOn = true;
    var pool = ['blink', 'think', 'hop', 'blink', 'jump', 'hop'];
    while (sheet.classList.contains('is-open')) {
      await wait(6500 + Math.random() * 4500);
      if (!sheet.classList.contains('is-open')) break;
      if (!big.busy) await big.play(pool[Math.floor(Math.random() * pool.length)]);
    }
    idleOn = false;
  }

  async function open() {
    if (!sheet) build();
    PD.sheet('sheet-ai', true);
    sess('ai-seen', String(TASKS.length)); attnClass();
    var first = !big;
    if (first) { await wait(60); big = new PardaMascot(sheet.querySelector('#ai-panda'), { size: 132, assets: LAYERS, followPointer: !reduce }); await wait(80); }
    var hello = TASKS.length ? 'سلام سارا! امروز ' + PD.fa(TASKS.length) + ' کار داری 👋' : 'سلام سارا! امروز کاری نمونده 👋';
    if (first && !store('ai-intro') && !reduce && !shot) {
      store('ai-intro', '1');
      big.morph = big._buildMorph(); big.morph.forEach(function (x) { x.finish(); }); big.isLogo = true;   // start as the Parda logo
      await wait(500); await big.toPanda();
    }
    if (!shot) big.play('wave', hello);
    idle();
  }
  if (PD.q.get('ai') === 'open') setTimeout(open, 300);
  PD.assistant = { open: open, say: say, mini: mini };
})();
