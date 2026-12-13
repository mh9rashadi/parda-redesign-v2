/* «دستیار پردا» chat data + state (v2, 2026-12-13). Needs app.js (PD). Loaded by app.js on every page with the nav
   (the nav badge reads it) and by the two chat pages s-ai-01 (list) and s-ai-02 (conversation).
   Journey from Hamsalam «همیار» (skill hamsalam-ai-chat); owner decisions 1–18 (all option الف), 2026-12-13:
   - Each notification is its own thread, started by the assistant. Open + unread threads on top, the rest by last message time.
   - Resolved: automatic when the job is done (e.g. stock proposal approved) + manual «برطرف شد». Resolved threads stay, faded, at the bottom.
   - Torob Pay is a promo thread: shown, but not counted in the nav badge. Old events (new order) are threads that start as read.
   - The user's own chats can be deleted (swipe); notification threads cannot, they only get resolved.
   Fake data only (seller «سارا», shop «طلق پرس ثابت»). State lives in localStorage «pd-ai-v1» (prototype only).
   ?state=empty → no threads · ?reset=1 or ?ai=reset → forget the prototype's chat state. */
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
      msgs: [
        { from: 'ai', text: 'سارا، ۳ سفارش منتظر ارسالن. «کوله چرمی دست‌دوز» برای نگار احمدی ۲ روزه دیر شده؛ اول اونو بفرست که امتیاز فروشگاهت پایین نیاد.',
          act: ['ثبت ارسال', 's-orders-01.html?tab=unsent', 1], chips: ['کدوم سفارش‌ها؟', 'چرا دیر حساب شد؟'] }
      ] },
    { id: 'stock', kind: 'notif', icon: 'box', chip: 'butter', title: '۲ محصول رو به اتمام', t: 64, at: '۰۹:۵۶',
      say: '۲ تا محصولت داره تموم می‌شه.', unread: true, count: true,
      msgs: [
        { from: 'ai', text: 'از «کیف دوشی کوچک» ۲ تا و از «کلاه بافت زمستانی» ۱ دونه مونده. این هفته ۵ تا کیف فروختی؛ اگه موجودی داری، همین‌جا زیادش کنم؟',
          prop: { title: 'افزایش موجودی', rows: [['کیف دوشی کوچک', '۲', '۱۰'], ['کلاه بافت زمستانی', '۱', '۶']], ok: 'تأیید', no: 'فعلاً نه' } }
      ] },
    { id: 'torob', kind: 'notif', icon: 'spark', chip: 'mint', title: 'ترب‌پی', t: 190, at: '۰۷:۵۰', promo: true,
      say: 'ترب‌پی هم اومده، قسطی بفروش.', unread: true, count: false,
      msgs: [
        { from: 'ai', text: 'یه خبر خوب: حالا خریدارهات می‌تونن با ترب‌پی قسطی بخرن و تو پولت رو یکجا می‌گیری. اتصالش ۲ دقیقه طول می‌کشه.',
          act: ['اتصال ترب‌پی', 's-torob-01.html', 0], chips: ['کارمزدش چقدره؟', 'بعداً'] }
      ] },
    { id: 'neworder', kind: 'notif', icon: 'cart', chip: 'sky', title: 'سفارش تازه: شال نخی بهاره', t: 260, at: '۱۰:۲۴', unread: false, count: true,
      msgs: [
        { from: 'ai', text: 'سفارش تازه داری 🎉 مریم احمدی «شال نخی بهاره» رو خرید، ۴۸۰٬۰۰۰ تومان. تا ۱۸ آذر وقت داری بفرستیش.',
          act: ['دیدن سفارش', 's-orders-02.html', 0], chips: ['آدرسش کجاست؟'] }
      ] },
    { id: 'settle', kind: 'notif', icon: 'bank', chip: 'mint', title: 'تسویه‌ی هفته واریز شد', t: 1500, at: 'دیروز', unread: false, count: true, resolvedSeed: true,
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

  function pad(m) { return m; }
  function thread(id) { return list(true).filter(function (x) { return x.id === id; })[0] || null; }

  /* all threads with state applied; sorted per decision 1 (open+unread → by time; resolved at the bottom) */
  function list(all) {
    var base = PD.state === 'empty' && !all ? [] : SEED.map(function (s) { return JSON.parse(JSON.stringify(s)); });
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
    if (PD.state === 'empty' && !all) out = out.filter(function (x) { return x.kind === 'user'; });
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
  function firstSay() { var t = list().filter(function (x) { return x.kind === 'notif' && x.unread && x.count && !x.resolved; })[0]; return t ? t.say : ''; }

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

  window.PDAI = { list: list, thread: thread, badge: badge, firstSay: firstSay, markRead: markRead, resolve: resolve, remove: remove, undoRemove: undoRemove,
    push: push, update: update, patchOf: patchOf, create: create, retitle: retitle, feedback: feedback, nowAt: nowAt };
})();
