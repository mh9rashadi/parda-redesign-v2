/* «دستیار پردا» chat data + state (v2, 2026-12-13). Needs app.js (PD). Loaded by app.js on every page with the nav
   (the nav badge reads it), by the home box panda (notification bubble) and by the conversation page s-ai-02.
   Journey from Hamsalam «همیار» (skill hamsalam-ai-chat); owner decisions 1–18 (all option الف), 2026-12-13:
   - Each notification is its own thread, started by the assistant. Open + unread threads on top, the rest by last message time.
   - Resolved: automatic when the job is done (e.g. stock proposal approved) + manual «برطرف شد». Resolved threads stay, faded, at the bottom.
   - Torob Pay is a promo thread: shown, but not counted in the nav badge. Old events (new order) are threads that start as read.
   - The user's own chats can be deleted (swipe); notification threads cannot, they only get resolved.
   Fake data only (seller «سارا», shop «طلق پرس ثابت»). State lives in localStorage «pd-ai-v1» (prototype only).
   2026-12-15 (owner): the seller has NO chat history any more (s-ai-01 removed); notification threads are shown only as the
   speech bubble above the home panda (notifs(), mascot/chat-panda.js) and open their real page (go). s-ai-02 = a new conversation.
   2026-12-14 (owner decision 3): the threads follow the seller's facts (PD.seller in app.js), not ?state=. Before the first real
   sale there are no shop notifications (no late orders, no «۳ سفارش»); while the first order waits for shipping there is one
   thread «اولین سفارشت رسید». ?reset=1 or ?ai=reset → forget the prototype's chat state.
   2026-12-16 (owner): the first order arriving IS the first real sale (maze 6 steps, no «ثبت ارسال» / «ثبت شبا» steps). The thread
   «اولین سفارشت منتظر ارساله» shows only after the celebration visit, while that paid order is unsent (a normal unsent order, not late).
   Sheba stays a normal feature in the chat (FLOWS below, the card saves it) but is no maze step. */
(function () {
  var KEY = 'pd-ai-v1';
  var q = PD.q;
  var store = {};
  function load() { try { store = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { store = {}; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  if (q.get('reset') || q.get('ai') === 'reset') { try { localStorage.removeItem(KEY); } catch (e) {} }
  load();
  ['read', 'resolved', 'deleted', 'extra', 'fb'].forEach(function (k) { store[k] = store[k] || {}; });
  store.user = store.user || [];

  /* t = minutes before "now" (sort key); at = shown time. Message: {from:'ai'|'me'|'sys', text, ...}
     ai extras: act:[label, href, primary?], chips:[...], prop:{rows:[[name, now, next]], ok, no}, media (me): [{type, ...}] */
  var SEED = [
    { id: 'orders', kind: 'notif', icon: 'truck', chip: 'peach', title: '۳ سفارش منتظر ارسال، ۱ دیرکرد', t: 18, at: '۱۰:۴۲',
      say: '۳ سفارش منتظر ارسال داری، یکیش دیر شده.', unread: true, count: true,
      pri: 1, line: 'یه سفارش ۲ روزه دیر شده!', cta: 'ثبت ارسال', go: 's-orders-02.html?state=late',
      msgs: [
        { from: 'ai', text: 'سارا، ۳ سفارش منتظر ارسالن. «کوله چرمی دست‌دوز» برای نگار احمدی ۲ روزه دیر شده؛ اول اونو بفرست که امتیاز فروشگاهت پایین نیاد.',
          act: ['ثبت ارسال', 's-orders-01.html?tab=unsent', 1], chips: ['کدوم سفارش‌ها؟', 'چرا دیر حساب شد؟'] }
      ] },
    { id: 'stock', kind: 'notif', icon: 'box', chip: 'butter', title: '۲ محصول رو به اتمام', t: 64, at: '۰۹:۵۶',
      say: '۲ تا محصولت داره تموم می‌شه.', unread: true, count: true,
      pri: 2, line: '۲ تا محصولت داره تموم می‌شه.', cta: 'دیدن محصولات', go: 's-products-01.html?sort=stock',   // 2026-12-15 owner: list sorted by lowest stock
      msgs: [
        { from: 'ai', text: 'از «کیف دوشی کوچک» ۲ تا و از «کلاه بافت زمستانی» ۱ دونه مونده. این هفته ۵ تا کیف فروختی؛ اگه موجودی داری، همین‌جا زیادش کنم؟',
          prop: { title: 'افزایش موجودی', rows: [['کیف دوشی کوچک', '۲', '۱۰'], ['کلاه بافت زمستانی', '۱', '۶']], ok: 'تأیید', no: 'فعلاً نه' } }
      ] },
    { id: 'torob', kind: 'notif', icon: 'spark', chip: 'mint', title: 'ترب‌پی', t: 190, at: '۰۷:۵۰', promo: true,
      say: 'ترب‌پی هم اومده، قسطی بفروش.', unread: true, count: false, go: 's-torob-01.html',
      msgs: [
        { from: 'ai', text: 'یه خبر خوب: حالا خریدارهات می‌تونن با ترب‌پی قسطی بخرن و تو پولت رو یکجا می‌گیری. اتصالش ۲ دقیقه طول می‌کشه.',
          act: ['اتصال ترب‌پی', 's-torob-01.html', 0], chips: ['کارمزدش چقدره؟', 'بعداً'] }
      ] },
    { id: 'neworder', kind: 'notif', icon: 'cart', chip: 'sky', title: 'سفارش تازه: شال نخی بهاره', t: 260, at: '۱۰:۲۴', unread: false, count: true, go: 's-orders-02.html',
      msgs: [
        { from: 'ai', text: 'سفارش تازه داری 🎉 مریم احمدی «شال نخی بهاره» رو خرید، ۴۸۰٬۰۰۰ تومان. تا ۱۸ آذر وقت داری بفرستیش.',
          act: ['دیدن سفارش', 's-orders-02.html', 0], chips: ['آدرسش کجاست؟'] }
      ] },
    { id: 'settle', kind: 'notif', icon: 'bank', chip: 'mint', title: 'تسویه‌ی هفته واریز شد', t: 1500, at: 'دیروز', unread: false, count: true, resolvedSeed: true, go: 's-wallet-01.html',
      msgs: [
        { from: 'ai', text: '۲٬۷۴۰٬۰۰۰ تومان تسویه‌ی این هفته به حساب سامانت واریز شد.', act: ['گزارش مالی', 's-wallet-01.html', 0] },
        { from: 'sys', text: 'برطرف شد' }
      ] },
    { id: 'u-sales', kind: 'user', title: 'فروش این هفته چطور بود؟', t: 1440, at: 'دیروز', unread: false,
      msgs: [
        { from: 'me', text: 'فروش این هفته چطور بود؟' },
        { from: 'ai', text: 'این هفته ۹ سفارش داشتی، روی هم ۶٬۳۲۰٬۰۰۰ تومان؛ ۲۲٪ بیشتر از هفته‌ی قبل. پرفروش‌ترین هم «شال نخی بهاره» بود.', act: ['دیدن فروش‌ها', 's-sales-01.html', 0] }
      ] },
    { id: 'u-caption', kind: 'user', title: 'یه کپشن برای این شال بنویس', t: 4400, at: '۲۰ آذر', unread: false,
      msgs: [
        { from: 'me', text: 'یه کپشن برای این شال بنویس', media: [{ type: 'image', ph: 'b', name: 'shal.jpg' }] },
        { from: 'ai', text: 'شال نخی بهاره 🌸\nسبک، خنک و نرم؛ برای روزهای اول بهار.\nرنگ‌بندی: کرم، سبز پسته‌ای، صورتی.\nقیمت: ۴۸۰٬۰۰۰ تومان؛ خرید با یه لمس از لینک بیو 💜' }
      ] }
  ];

  /* the one notification of the seller's own first-sale shop: its first order, paid and waiting to be shipped (2026-12-16) */
  function firstOrder() {
    var pr = PD.seller.product();
    return { id: 'first', kind: 'notif', icon: 'cart', chip: 'sky', title: 'اولین سفارشت منتظر ارساله', t: 5, at: 'همین الان', unread: true, count: true,
      say: 'اولین سفارشت منتظر ارساله.', pri: 1, line: 'اولین سفارشت منتظر ارساله.', cta: 'ثبت ارسال', go: 's-orders-02.html?o=first',
      msgs: [{ from: 'ai', text: 'نگار احمدی «' + pr.name + '» رو خریده و پولش رو داده. بسته‌بندی کن و بفرست، بعد کد رهگیری رو ثبت کن؛ تا ۲ روز وقت داری.',
        act: ['ثبت ارسال', 's-orders-02.html?o=first', 1], chips: ['کد رهگیری رو از کجا بیارم؟', 'با چی بفرستم بهتره؟'] }] };
  }
  function seeds() {
    if (PD.seller.live() && !PD.seller.view().celebrated) return [];                  // the celebration visit stays quiet
    if (PD.seller.firstSale()) return PD.seller.has('ship') ? [] : [firstOrder()];   // the seller's own first-sale shop: no demo threads
    return PD.seller.live() ? SEED : [];
  }
  function thread(id) { return list(true).filter(function (x) { return x.id === id; })[0] || null; }

  /* all threads with state applied; sorted per decision 1 (open+unread → by time; resolved at the bottom) */
  function list(all) {
    var base = seeds().map(function (s) { return JSON.parse(JSON.stringify(s)); });
    var out = base.concat(store.user.map(function (u) { return JSON.parse(JSON.stringify(u)); }));
    out = out.filter(function (x) { return !store.deleted[x.id]; });
    out.forEach(function (x) {
      if (store.read[x.id]) x.unread = false;
      x.resolved = !!(x.resolvedSeed || store.resolved[x.id]);
      if (store.extra[x.id]) { x.msgs = x.msgs.concat(store.extra[x.id]); }
      var lastT = store.extra[x.id + ':t']; if (lastT !== undefined) x.t = Math.min(x.t, Math.max(0, Math.round((Date.now() - lastT) / 60000)));
      if (store.extra[x.id + ':at']) x.at = store.extra[x.id + ':at'];
      x.last = lastLine(x);
    });
    out.sort(function (a, b) {
      var ka = a.resolved ? 2 : (a.kind === 'notif' && a.unread ? 0 : 1), kb = b.resolved ? 2 : (b.kind === 'notif' && b.unread ? 0 : 1);
      return ka - kb || a.t - b.t;
    });
    return out;
  }
  function lastLine(x) {
    for (var i = x.msgs.length - 1; i >= 0; i--) {
      var m = x.msgs[i];
      if (m.from === 'sys') continue;
      var s = m.text || '';
      if (!s && m.media && m.media.length) s = { image: '📷 عکس', video: '🎬 ویدیو', voice: '🎤 پیام صوتی' }[m.media[0].type];
      else if (m.media && m.media.length) s = { image: '📷 ', video: '🎬 ', voice: '🎤 ' }[m.media[0].type] + s;
      return (m.from === 'me' ? 'شما: ' : '') + s.replace(/\n/g, ' ');
    }
    return '';
  }
  /* nav badge = unread notification threads that count (promo excluded), not resolved */
  function badge() { return list().filter(function (x) { return x.kind === 'notif' && x.unread && x.count && !x.resolved; }).length; }
  /* 2026-12-15 (owner): notifications live ONLY in the speech bubble above the home box panda (mascot/chat-panda.js), one at a time.
     Same set as the badge (unread, counted, not resolved; Torob promo left out), most urgent first (pri, then newest).
     Each item: line (short one-line text), cta (small action label), go (the REAL page that handles it). */
  function notifs() {
    return list().filter(function (x) { return x.kind === 'notif' && x.unread && x.count && !x.resolved && x.go; })
      .sort(function (a, b) { return (a.pri || 9) - (b.pri || 9) || a.t - b.t; })
      .map(function (x) { return { id: x.id, line: x.line || x.say || x.title, cta: x.cta || 'دیدن', go: x.go, icon: x.icon, chip: x.chip }; });
  }
  function firstSay() { var t = list().filter(function (x) { return x.kind === 'notif' && x.unread && x.count && !x.resolved; })[0]; if (t) return t.say;
    var i = stepIndex(); return i < STEPS.length ? 'بریم سراغ قدم «' + STEPS[i].name + '»؟' : ''; }   // pre-sale: the panda talks about the current step

  function markRead(id) { store.read[id] = 1; save(); }
  function resolve(id, on) { if (on === false) delete store.resolved[id]; else store.resolved[id] = 1; store.read[id] = 1; save(); }
  function remove(id) { store.deleted[id] = 1; store.user = store.user.filter(function (u) { return u.id !== id; }); save(); }
  function undoRemove(id, data) { delete store.deleted[id]; if (data && data.kind === 'user' && !store.user.some(function (u) { return u.id === id; })) store.user.push(data); save(); }
  function nowAt() { var d = new Date(); return PD.fa(('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2)); }
  /* append a message to a thread (seed threads keep their extra messages apart) */
  function push(id, msg) {
    var u = store.user.filter(function (x) { return x.id === id; })[0];
    if (u) { u.msgs.push(msg); u.t = 0; u.at = nowAt(); }
    else { (store.extra[id] = store.extra[id] || []).push(msg); store.extra[id + ':t'] = Date.now(); store.extra[id + ':at'] = nowAt(); }
    save();
  }
  function update(id, idx, patch) { // idx = index inside the full message list
    var t = thread(id); if (!t) return;
    var u = store.user.filter(function (x) { return x.id === id; })[0];
    if (u) { Object.assign(u.msgs[idx], patch); }
    else { var seedLen = t.msgs.length - (store.extra[id] || []).length; if (idx >= seedLen) Object.assign(store.extra[id][idx - seedLen], patch); else { store.extra[id + ':p' + idx] = Object.assign(store.extra[id + ':p' + idx] || {}, patch); } }
    save();
  }
  function patchOf(id, idx) { return store.extra[id + ':p' + idx] || null; }
  function create(firstText) {
    var id = 'u-' + Date.now().toString(36);
    store.user.push({ id: id, kind: 'user', title: (firstText || 'گفت‌وگوی تازه').slice(0, 48), t: 0, at: nowAt(), unread: false, msgs: [] });
    save(); return id;
  }
  function retitle(id, text) { var u = store.user.filter(function (x) { return x.id === id; })[0]; if (u && (!u.msgs.length || u.title === 'گفت‌وگوی تازه')) { u.title = text.slice(0, 48); save(); } }
  function feedback(key, v) { if (v === undefined) return store.fb[key]; if (v) store.fb[key] = v; else delete store.fb[key]; save(); }

  /* =====================================================================
     MAZE + GUIDED SUGGESTIONS (owner rule, 2026-12-14). EDIT HERE.
     The home chat box (ai/home-box.js) shows the chips of the step the seller is on; tapping one opens s-ai-02 with a new
     conversation, and every answer ends with the next chips until the step is done. Then the chat says «قدم X از N تموم شد»
     and gives the next step's chips right there.
     The steps and their journeys are NOT final: only Sheba has a worked example (FLOWS below; a feature, no step since 2026-12-16). Every step
     uses the generic guide: chip → step.guide text + button to step.go + chips «انجام دادم» / «یه راه دیگه بگو».
     Chips are phrased in the seller's own voice.
     2026-12-14 (owner decision 4): steps are the seller's REAL facts (PD.seller in app.js). Only the real pages tick a step
     (connect success, product save, «گذاشتم», the first order = ?event=order). «انجام دادم» in the chat ticks nothing: it points
     to the real page. The Sheba card in the chat is a real save of the Sheba FEATURE (no maze tick, 2026-12-16).
     Current step = the first fact not done; ?step=2..6 (demo) shows another current step, ?step=done|won = all done.
     ===================================================================== */
  /* 2026-12-14 (owner): the REAL Parda seller journey (skill parda: /m/start onboarding + seller funnel of /insights).
     2026-12-16 (owner): 6 steps; «ثبت ارسال» and «ثبت شبا» are not steps of selling. The maze ends when the first order arrives.
     Steps are free (no lock): the current step is the first one not done. «ساخت حساب» and «معرفی فروشگاه» are done at sign-up. */
  var STEPS = [
    { id: 'account', name: 'ساخت حساب', go: ['حساب من', 's-account-01.html'], chips: [], guide: '' },
    { id: 'shop', name: 'معرفی فروشگاه', go: ['اطلاعات فروشگاه', 's-account-02.html'],
      chips: ['می‌خوام معرفی فروشگاهم رو بنویسم، کمکم کن', 'یه متن معرفی کوتاه برام بنویس', 'خریدار معرفی رو کجا می‌بینه؟'],
      guide: 'اسم فروشگاه و یه جمله درباره‌ی چیزی که می‌فروشی کافیه. خریدار این رو بالای صفحه‌ی خرید می‌بینه. موقع ثبت‌نام نوشتیش و از «اطلاعات فروشگاه» عوض می‌شه.' },
    { id: 'page', name: 'اتصال پیج اینستاگرام', go: ['اتصال پیج', 's-connect-01.html'],
      chips: ['می‌خوام پیج اینستاگرامم رو وصل کنم، راهنماییم کن', 'اتصالم نیمه‌کاره موند، چیکار کنم؟', 'پیجم باید بیزینسی باشه؟'],
      guide: 'وصل کردن پیج حدود یک دقیقه طول می‌کشه. دکمه‌ی پایین رو بزن، با اینستاگرامت وارد شو و همه‌ی اجازه‌ها رو تأیید کن. با لپ‌تاپ مطمئن‌تره. وصل که بشه، توی نقشه خودش تیک می‌خوره.' },
    { id: 'product', name: 'اولین محصول', go: ['آوردن محصول', 's-products-01.html'],   // owner 2026-12-14: the tour starts on the products tab (3 ways in)
      chips: ['می‌خوام اولین محصولم رو اضافه کنم، راهنماییم کن', 'می‌خوام از روی پست اینستاگرامم محصول بسازم', 'کد خرید محصول چیه؟'],
      guide: 'عکس، اسم و قیمت کافیه؛ کد خرید خودش ساخته می‌شه. بعد «شروع فروش» رو بزن؛ ذخیره که کنی، توی نقشه خودش تیک می‌خوره.' },
    { id: 'post', name: 'کد در اینستاگرام', go: ['عکس و کپشن آماده', 's-products-04.html?one=1'],
      chips: ['می‌خوام کد محصولم رو تو اینستاگرام بذارم، راهنماییم کن', 'یه کپشن فروش برام بنویس', 'استوری بذارم یا پست؟'],
      guide: 'یه پست یا استوری از محصولت بذار و توی کپشن بنویس «برای خرید، کد … رو کامنت کنید». عکس و کپشن آماده رو از دکمه‌ی پایین بگیر. گذاشتی، همون‌جا «گذاشتم» رو بزن.' },
    { id: 'order', name: 'اولین سفارش', go: ['یه استوری دیگه با کد', 's-products-04.html?one=1'],
      chips: ['چطوری زودتر اولین سفارشم رو بگیرم؟', 'یه استوری فروش برام بنویس', 'کسی کامنت گذاشته ولی نخریده، چرا؟'],
      guide: 'کدت تو اینستاگرامه و هر کامنت با کد خودکار لینک خرید می‌گیره. یه استوری دیگه با کد شانس رو بالا می‌بره. اولین سفارش که اومد (خریدار پول رو داد)، اولین فروش واقعی‌ت ثبت شده؛ خودم خبرت می‌کنم.' }
  ];
  // owner 2026-12-14: after the first sale the box hints are about the shop's real state (unsent / late orders, sales, stock),
  // not generic lines; each one matches an answer in ai-chat.js (کدوم سفارش / دیر / فروش / موجودی)
  var DONE_CHIPS = ['کدوم سفارش‌ها منتظر ارسالن؟', 'سفارش دیرکرده رو چیکار کنم؟', 'فروش این ماه چطور بوده؟', 'موجودی کدوم محصول‌ها داره تموم می‌شه؟'];
  // 2026-12-15 (owner): the first-sale shop (PD.seller.firstSale) has one order and nothing late: hints about THAT sale.
  // 2026-12-16: that order is paid and unsent until the seller ships it (shipping = a normal feature, no maze step)
  var FIRST_CHIPS = ['پول اولین فروشم کی میاد؟', 'سفارش اولم به کجا رسید؟', 'یه کپشن برای محصولم بنویس'];
  var FIRST_UNSENT = ['اولین سفارشم رو چطوری بفرستم؟', 'پول اولین فروشم کی میاد؟', 'یه کپشن برای محصولم بنویس'];
  function doneChips() { return (PD.seller.firstSale() ? (PD.seller.has('ship') ? FIRST_CHIPS : FIRST_UNSENT) : DONE_CHIPS).slice(); }
  var DID = 'انجام دادم', OTHER = 'یه راه دیگه بگو';
  /* worked example (Sheba; a feature since 2026-12-16, finish ticks no maze step). Keys = what the seller says (chip text). expect: what the next free message should be. */
  var FLOWS = {
    'می‌خوام شماره شبام رو ثبت کنم، راهنماییم کن': { step: 'sheba', text: 'خیلی راحته، دو راه داری:\n۱. عکس روی کارت بانکیت رو بفرست، شبا رو خودم ازش درمیارم.\n۲. یا شماره شبا رو همین‌جا بنویس.\nحساب باید به اسم خودت باشه.',
      chips: ['عکس کارتم رو می‌فرستم', 'شبا رو می‌نویسم', 'شماره شبام رو از کجا پیدا کنم؟'] },
    'عکس کارتم رو می‌فرستم': { step: 'sheba', expect: 'card', text: 'عکس روی کارت رو با دکمه‌ی + کنار کادر بفرست. فقط روی کارت کافیه.', chips: ['عکس نمونه بفرست'] },
    'شبا رو می‌نویسم': { step: 'sheba', expect: 'sheba', text: 'بنویسش؛ با IR شروع می‌شه و بعدش ۲۴ رقم داره.' },
    'شماره شبام رو از کجا پیدا کنم؟': { step: 'sheba', text: 'توی اپ یا اینترنت‌بانک بانکت، بخش «حساب‌ها» شماره شبا رو نوشته. ساده‌ترش اینه که عکس کارتت رو بفرستی.',
      chips: ['عکس کارتم رو می‌فرستم', 'شبا رو می‌نویسم'] },
    'sheba-card': { step: 'sheba', text: 'کارت رو خوندم. این حساب رو برای واریز پول فروش‌هات ثبت کنم؟',
      prop: { title: 'ثبت حساب برای تسویه', icon: 'bank', kv: [['صاحب حساب', 'سارا محمدی'], ['بانک', 'ملت'], ['شبا', 'IR06 0120 0000 0000 1234 5678 90']], ok: 'تأیید و ثبت', no: 'اشتباهه', sys: 'شبا ثبت شد', next: 'sheba-ok', nextNo: 'sheba-no' } },
    'sheba-ok': { finish: 'sheba', text: 'ثبت شد! از این به بعد پول هر فروش، طبق زمان‌بندی تسویه، به همین حساب میاد. 🎉' },
    'sheba-no': { step: 'sheba', text: 'باشه، ثبت نکردم. دوباره عکس کارت رو بفرست یا شبا رو بنویس.', chips: ['عکس کارتم رو می‌فرستم', 'شبا رو می‌نویسم'] }
  };
  function stepIndex() { // index of the current step (the first fact not done), or N = every step done (maze gone)
    var p = q.get('step'), n = STEPS.length;
    if (p) { if (p === 'done' || p === 'won') return n; var k = parseInt(p, 10); if (k >= 2 && k <= n) return k - 1; }
    for (var i = 0; i < n; i++) if (!PD.seller.has(STEPS[i].id)) return i;
    return n;
  }
  function stepDone(i) { var p = q.get('step'); if (p && p !== 'done' && p !== 'won') return i < stepIndex(); return PD.seller.has(STEPS[i].id); }
  function homeChips() { var i = stepIndex(); return i >= STEPS.length ? doneChips() : STEPS[i].chips.slice(); }
  function byId(sid) { for (var i = 0; i < STEPS.length; i++) if (STEPS[i].id === sid) return i; return -1; }
  function finish(sid) { // a REAL save inside the chat (Sheba card): ticks the fact; returns «قدم X از N تموم شد» + the next step's chips
    if (sid === 'sheba') { PD.seller.done('sheba'); return { chips: homeChips() }; }   // 2026-12-16: Sheba = feature, no «قدم X از N»
    var i = byId(sid), n = STEPS.length; if (i < 0) return {};
    PD.seller.done(sid);
    var c = stepIndex(), nx = STEPS[c], cnt = STEPS.filter(function (st) { return PD.seller.has(st.id); }).length;
    return { stepDone: { n: PD.fa(String(i + 1)), total: PD.fa(String(n)), pct: Math.round(cnt / n * 100), next: nx ? nx.name : '' }, chips: nx ? nx.chips.slice() : doneChips() };
  }
  /* «انجام دادم» ticks nothing (owner decision 4): if the fact is already done say so, else point to the real page */
  function didIt(sid) {
    if (sid === 'sheba') return PD.seller.has('sheba') ? { text: 'آفرین! 👏 حسابت ثبت شده و پول فروش‌هات به همون حساب میاد.', chips: homeChips() }
      : { step: sid, text: 'شبا وقتی ثبت می‌شه که همین‌جا عکس کارت رو بفرستی یا توی «حساب بانکی» ذخیره‌ش کنی.', act: ['حساب بانکی', 's-wallet-03.html', 1] };
    var i = byId(sid); if (i < 0) return null;
    var st = STEPS[i];
    if (PD.seller.has(sid)) { var c = stepIndex(), nx = STEPS[c]; return { text: 'آفرین! 👏 این قدم تیک خورده.' + (nx ? ' قدم بعد: ' + nx.name + '.' : ' همه‌ی قدم‌ها تموم شده 🏆'), chips: nx ? nx.chips.slice() : doneChips() }; }
    if (sid === 'order') return { step: sid, text: 'اولین سفارش که بیاد، خودم خبرت می‌کنم و توی «سفارش‌ها» می‌بینیش. تا اون موقع یه استوری دیگه با کد شانس رو بالا می‌بره.', act: [st.go[0], st.go[1], 1] };
    return { step: sid, text: 'این قدم وقتی تیک می‌خوره که توی صفحه‌ی خودش تمومش کنی. از دکمه‌ی پایین برو؛ همون‌جا که ذخیره کنی، توی نقشه تیک می‌خوره.', act: [st.go[0], st.go[1], 1] };
  }
  function norm(s) { return (s || '').replace(/‌/g, ' ').replace(/\s+/g, ' ').trim(); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function done(node) { if (node && node.finish) { var f = finish(node.finish); node.stepDone = f.stepDone; node.chips = f.chips; } return node; }
  /* guided answer for what the seller said, or null. opts.last = previous assistant message (expect/step), opts.image = an image was sent */
  function guide(text, opts) {
    opts = opts || {}; var s = norm(text), last = opts.last || {}, node = null;
    Object.keys(FLOWS).some(function (k) { if (norm(k) === s) { node = clone(FLOWS[k]); return true; } });
    if (!node && last.expect === 'card' && opts.image) node = clone(FLOWS['sheba-card']);
    if (!node && last.expect === 'sheba' && /IR|[0-9۰-۹]{8,}/i.test(s.replace(/\s/g, ''))) node = clone(FLOWS['sheba-card']);
    if (!node && s === norm(DID) && last.step) node = didIt(last.step);
    if (!node && s === norm(OTHER) && last.step) node = { step: last.step, text: 'اگه این راه جواب نداد، از بخش آموزش‌ها ویدیوی همین قدم رو ببین، یا برات تیکت پشتیبانی باز کنم.', chips: ['تیکت پشتیبانی باز کن', DID] };
    if (!node) STEPS.some(function (st) {
      if (st.chips.some(function (c) { return norm(c) === s; })) { node = { step: st.id, text: st.guide, act: [st.go[0], st.go[1], 1], chips: [DID, OTHER] }; return true; }
    });
    return done(node);
  }
  /* before the first real sale the chat never talks about the established shop (late orders, 3 orders, weekly sales, stock);
     2026-12-15: nor does the seller's own first-sale shop (one paid order; 2026-12-16: unsent until the seller ships it) */
  function preSale(text) {
    if (!PD.seller.own()) return null;
    var s = norm(text);
    if (!/سفارش|دیر|فروش|موجودی|تسویه|درآمد|ارسال|پول/.test(s)) return null;
    if (PD.seller.firstSale()) { var fo = PD.seller.firstOrder();
      if (!fo.sent) return { text: 'تا الان یه فروش داری: اولین سفارشت، «' + fo.product + '» برای ' + fo.buyer + '. پولش رو داده و منتظر ارساله؛ بسته‌بندی کن و بفرست، بعد کد رهگیری رو ثبت کن (تا ۲ روز وقت داری). پولش (' + PD.num(fo.total) + ' تومان) بعد از تحویل به تراز سلام‌پی‌ات میاد.',
        act: ['ثبت ارسال', 's-orders-02.html?o=first', 1], chips: ['کد رهگیری رو از کجا بیارم؟', 'یه کپشن برای محصولم بنویس'] };
      return { text: 'تا الان یه فروش داری: اولین سفارشت، «' + fo.product + '» برای ' + fo.buyer + '، که ارسالش رو ثبت کردی 👏 سفارش منتظر ارسال یا دیرکرده‌ای نداری. پولش (' + PD.num(fo.total) + ' تومان) بعد از تحویل به تراز سلام‌پی‌ات میاد.',
        act: ['دیدن سفارش', 's-orders-02.html?state=shipped&o=first', 1], chips: ['یه کپشن برای محصولم بنویس'] }; }
    var c = stepIndex(), st = STEPS[c];
    return { text: 'هنوز سفارش و فروشی نداری؛ اولین سفارش که بیاد، خودم خبرت می‌کنم.' + (st ? ' الان قدم «' + st.name + '» مونده.' : ''), act: st ? [st.go[0], st.go[1], 1] : undefined, chips: st ? st.chips.slice(0, 2) : undefined };
  }
  function guideNode(key) { return FLOWS[key] ? done(clone(FLOWS[key])) : null; }

  /* 2026-12-15 (owner): ONE continuous conversation with the assistant (home chat popup, ai/chat-popup.js), like Telegram: no
     sessions, no list. store.chat = the seller's own messages ({from:'me'|'ai'|'sys', text, voice:{dur, transcript}, at, d:'YYYY-MM-DD',
     act, chips, prop, ...}); the «دیروز» seed lives in chat-popup.js and is not stored. ?ai=reset clears it with the rest. */
  store.chat = store.chat || [];
  var chat = {
    msgs: function () { return store.chat; },
    push: function (m) { store.chat.push(m); save(); return store.chat.length - 1; },
    update: function (i, patch) { if (store.chat[i]) { Object.assign(store.chat[i], patch); save(); } }
  };

  window.PDAI = { list: list, thread: thread, badge: badge, notifs: notifs, firstSay: firstSay, markRead: markRead, resolve: resolve, remove: remove, undoRemove: undoRemove,
    push: push, update: update, patchOf: patchOf, create: create, retitle: retitle, feedback: feedback, nowAt: nowAt, chat: chat,
    maze: { steps: STEPS, index: stepIndex, isDone: stepDone, chips: homeChips, guide: guide, node: guideNode, preSale: preSale } };
})();
