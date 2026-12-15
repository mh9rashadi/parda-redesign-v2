/* «دستیار پردا» chat pages (v2, 2026-12-13). Needs app.js (PD), parda-mascot.js (PardaMascot, kit unchanged), ai-data.js (PDAI).
   body[data-ai="list"]  = s-ai-01 chat list / history
   body[data-ai="chat"]  = s-ai-02 one conversation
   Journey + behaviours from Hamsalam «همیار» (skill hamsalam-ai-chat); look = Warm Glass v2; owner decisions 1–18 (option الف).
   Everything is simulated: answers come from a small keyword table, uploads and the voice recorder are fake. */
(function () {
  var mode = document.body.dataset.ai;
  var BASE = window.PD_BASE || '../', FACE = BASE + 'mascot/face.webp';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var shot = !!PD.q.get('shot');
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var svg = PD.svg;
  var SUGGEST = PD.seller.live() && !PD.seller.firstSale() ? ['فروش امروز چقدر بوده؟', 'کدوم سفارش‌ها دیر شدن؟', 'یه کپشن برای محصولم بنویس'] : PDAI.maze.chips().slice(0, 3);   // pre-sale: the current step's chips
  function seen() { try { sessionStorage.setItem('pd-ai-seen', String(PDAI.badge())); } catch (e) {} }
  /* small still panda for avatars: mascot/face.webp = kit v2 layers composited (idle pose), head crop, 120px (2026-12-14) */
  function faceImgs() { return '<img src="' + FACE + '" alt="">'; }
  function mmss(s) { s = Math.max(0, Math.round(s)); return PD.fa(Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2)); }
  /* the kit makes its root absolute: always mount it on a fresh child of the (relative) stage */
  function mount(stage, size) { var d = document.createElement('div'); stage.appendChild(d); return new PardaMascot(d, { size: size, followPointer: !reduce }); }
  function offlineNow() { return PD.state === 'offline' || (navigator.onLine === false); }

  document.addEventListener('DOMContentLoaded', function () { if (mode === 'list') list(); else if (mode === 'chat') chat(); });

  /* =====================================================================
     S-AI-01 · list
     ===================================================================== */
  function list() {
    var box = document.getElementById('list'), qIn = document.getElementById('q'), zero = document.getElementById('zero'),
      hello = document.getElementById('hello'), hint = document.getElementById('hint'), cnt = document.getElementById('cnt');
    seen();
    if (offlineNow()) document.getElementById('off').hidden = false;
    if (PD.q.get('q')) qIn.value = PD.q.get('q');

    function hay(x) { return (x.title + ' ' + x.msgs.map(function (m) { return (m.text || '') + ' ' + ((m.media || []).map(function (d) { return d.transcript || ''; }).join(' ')); }).join(' ')).toLowerCase(); }
    function row(x) {
      var av = x.kind === 'notif' ? '<span class="icon-chip ' + x.chip + '">' + svg(x.icon, 'ic-20') + '</span>' : '<span class="ai-av" aria-hidden="true">' + faceImgs() + '</span>';
      var tail = (x.resolved ? '<span class="ai-ok">' + svg('check') + 'برطرف شد</span>' : '') + (x.promo && !x.resolved ? '<span class="ai-tag">پیشنهاد</span>' : '') +
        (x.unread && !x.resolved ? '<span class="ai-dot" aria-label="خوانده‌نشده"></span>' : '');
      var label = (x.kind === 'notif' ? 'اعلان: ' : 'گفت‌وگو: ') + x.title + (x.unread ? '، خوانده‌نشده' : '') + (x.resolved ? '، برطرف شد' : '');
      return '<div class="ai-row" role="listitem" data-id="' + x.id + '">' +
        (x.kind === 'user' ? '<button class="rm" type="button" data-rm="' + x.id + '" tabindex="-1">' + svg('trash', 'ic-20') + 'حذف</button>' : '') +
        '<a class="ai-item' + (x.unread && !x.resolved ? ' unread' : '') + (x.resolved ? ' resolved' : '') + '" href="' + PD.keep('s-ai-02.html?id=' + x.id) + '" aria-label="' + esc(label) + '"' + (x.kind === 'user' ? ' data-swipe' : '') + '>' + av +
        '<span class="grow"><span class="tt"><span class="t">' + esc(x.title) + '</span><span class="when">' + esc(x.at) + '</span></span>' +
        '<span class="d"><span>' + esc(x.last) + '</span>' + tail + '</span></span></a></div>';
    }
    function render() {
      var all = PDAI.list(), qq = qIn.value.trim().toLowerCase();
      var items = qq ? all.filter(function (x) { return hay(x).indexOf(qq) >= 0; }) : all;
      var n = PDAI.badge();
      cnt.textContent = all.length ? (n ? PD.fa(n) + ' اعلان خوانده‌نشده' : 'همه‌چیز خونده شده') : '';
      var empty = !all.length;
      hello.hidden = !empty; document.getElementById('search-row').hidden = empty;
      box.hidden = empty || !items.length; zero.hidden = empty || !!items.length;
      hint.hidden = empty || !items.some(function (x) { return x.kind === 'user'; }) || !!qq;
      box.innerHTML = items.map(row).join('');
      if (!items.length && qq) document.getElementById('ask-q').setAttribute('href', PD.keep('s-ai-02.html?new=1&q=' + encodeURIComponent(qIn.value.trim())));
      if (empty) greet();
    }
    var hp;
    function greet() {
      if (hp) return;
      var chips = document.getElementById('hello-chips');
      chips.innerHTML = SUGGEST.map(function (s) { return '<a class="chip" href="' + PD.keep('s-ai-02.html?new=1&q=' + encodeURIComponent(s)) + '"><span>' + s + '</span></a>'; }).join('');
      hp = mount(document.getElementById('hello-panda'), 150);
      if (!reduce && !shot) setTimeout(function () { hp.play('wave'); }, 400);
    }
    qIn.addEventListener('input', render);
    render();

    /* swipe right (RTL: toward the row's end) to reveal «حذف» on own chats */
    var drag = null;
    box.addEventListener('pointerdown', function (e) {
      var a = e.target.closest('[data-swipe]'); if (!a) return;
      box.querySelectorAll('.ai-item.open').forEach(function (o) { if (o !== a) { o.classList.remove('open'); o.style.transform = ''; o.parentNode.classList.remove('swiping'); } });
      drag = { a: a, x: e.clientX, y: e.clientY, dx: 0, base: a.classList.contains('open') ? 88 : 0, moved: false };
    });
    box.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { drag.moved = true; drag.a.classList.add('drag'); try { drag.a.setPointerCapture(e.pointerId); } catch (er) {} }
      if (!drag.moved) return;
      drag.dx = Math.max(0, Math.min(104, drag.base + dx));
      drag.a.style.transform = 'translateX(' + drag.dx + 'px)'; drag.a.parentNode.classList.add('swiping');
    });
    function end() {
      if (!drag) return; var d = drag; drag = null; d.a.classList.remove('drag');
      if (!d.moved) return;
      var open = d.dx > 44; d.a.classList.toggle('open', open); if (!open) setTimeout(function () { d.a.parentNode.classList.remove('swiping'); }, 260); d.a.style.transform = open ? 'translateX(88px)' : '';
      d.a.dataset.justDragged = '1'; setTimeout(function () { delete d.a.dataset.justDragged; }, 50);
      var rm = d.a.parentNode.querySelector('.rm'); if (rm) rm.tabIndex = open ? 0 : -1;
      if (open && rm) rm.focus({ preventScroll: true });
    }
    box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
    box.addEventListener('click', function (e) {
      var a = e.target.closest('.ai-item');
      if (a && (a.dataset.justDragged || a.classList.contains('open'))) { e.preventDefault(); if (!a.dataset.justDragged) { a.classList.remove('open'); a.style.transform = ''; var rw = a.parentNode; setTimeout(function () { rw.classList.remove('swiping'); }, 260); } return; }
      var rm = e.target.closest('[data-rm]');
      if (rm) { PDAI.remove(rm.dataset.rm); render(); PD.toast('گفت‌وگو حذف شد.'); }
    });
  }

  /* =====================================================================
     S-AI-02 · conversation
     ===================================================================== */
  function chat() {
    var $ = function (id) { return document.getElementById(id); };
    var msgsEl = $('msgs'), ta = $('ta'), tray = $('tray'), st = $('st');
    var id = PD.q.get('id'), isNew = !id || PD.q.get('new');
    var demo = PD.q.get('demo');
    var th = id ? PDAI.thread(id) : null;
    if (id && !th) { location.replace(PD.keep('s-ai-01.html')); return; }
    if (isNew) id = null;
    var items = [];          // tray: {type, url, name, size, dur, transcript, ph}
    var URLS = {};           // media key → object URL (this session only)
    var off = offlineNow();
    var failOnce = { upload: PD.q.get('fail') === 'upload', send: PD.q.get('fail') === 'send', answer: PD.state === 'error' };
    var streaming = null;
    if (th) { PDAI.markRead(id); seen(); }

    /* ---- header panda: the live avatar ---- */
    var hp = mount($('hp'), 46);
    function pandaThink(on) { if (reduce) return; hp.P.classList.toggle('think', on); }
    function pandaTalk(on) { if (reduce) return; hp.P.classList.toggle('talk', on); }
    function status(s, busy) { st.textContent = s || (off ? 'آفلاین' : 'آنلاین'); st.classList.toggle('busy', !!busy); }
    status();
    if (off) $('off').hidden = false;

    /* ---- render ---- */
    function ctxHTML(t) {
      if (!t || t.kind !== 'notif') return '';
      return '<div class="glass card ai-ctx' + (t.resolved ? ' done' : '') + '" id="ctx"><span class="icon-chip ' + t.chip + '">' + svg(t.icon, 'ic-20') + '</span>' +
        '<div class="grow"><p class="k">' + (t.promo ? 'پیشنهاد' : 'اعلان') + '، ' + (/[۰-۹]:[۰-۹]/.test(t.at) ? 'امروز ساعت ' : '') + esc(t.at) + '</p><p class="t">' + esc(t.title) + '</p></div>' +
        (t.resolved ? '<span class="ai-ok">' + svg('check') + 'برطرف شد</span>' : '<button class="btn btn-secondary" type="button" id="ctx-ok">' + svg('check', 'ic-16') + 'برطرف شد</button>') + '</div>';
    }
    function helloHTML() {
      return '<section class="ai-hello" id="hello"><div class="stage" id="hello-panda"></div><h2>سلام سارا! من دستیار پردام</h2>' +
        '<p>درباره‌ی فروش، سفارش یا محصولاتت بپرس. می‌تونی عکس، ویدیو یا پیام صوتی هم بفرستی.</p>' +
        '<div class="chips">' + SUGGEST.map(function (s) { return '<button class="chip" type="button" data-say="' + esc(s) + '"><span>' + s + '</span></button>'; }).join('') + '</div></section>';
    }
    function mediaHTML(m, idx) {
      var md = m.media || [], vis = md.filter(function (d) { return d.type !== 'voice'; }), voice = md.filter(function (d) { return d.type === 'voice'; })[0], h = '';
      if (vis.length) {
        h += '<div class="mm n' + vis.length + '">' + vis.map(function (d, k) {
          var url = d.key && URLS[d.key], inner;
          if (url && d.type === 'image') inner = '<img src="' + url + '" alt="عکس فرستاده‌شده">';
          else if (url && d.type === 'video') inner = '<video src="' + url + '" muted playsinline preload="metadata" aria-label="ویدیو فرستاده‌شده"></video>';
          else inner = '<span class="ph ' + (d.ph || '') + '">' + svg(d.type === 'video' ? 'video' : 'image') + '</span>';
          return '<div class="md" data-md="' + k + '">' + inner + (d.type === 'video' ? '<span class="dur">' + svg('play') + mmss(d.dur || 0) + '</span>' : '') + upHTML(d, idx, k) + '</div>';
        }).join('') + '</div>';
      }
      if (voice) {
        var bars = ''; for (var i = 0; i < 26; i++) bars += '<i style="height:' + (5 + Math.round(Math.abs(Math.sin(i * 1.7 + (voice.dur || 3))) * 20)) + 'px"></i>';
        var vk = md.indexOf(voice);
        h += '<div class="vm" data-vm="' + idx + '">' + (voice.st === 'up' || voice.st === 'fail' ? '<span class="up" data-md="' + vk + '">' + ringHTML(voice) + '</span>' :
          '<button class="pl" type="button" data-play aria-label="پخش پیام صوتی">' + svg('play') + '</button>') +
          '<span class="wf">' + bars + '</span><span class="dur">' + mmss(voice.dur || 0) + '</span></div>';
        if (voice.transcript) h += '<p class="tr"><b>متن صوت:</b> ' + esc(voice.transcript) + '</p>';
      }
      return h;
    }
    function ringHTML(d) {
      if (d.st === 'fail') return '<span class="ring" style="--p:0"><b>!</b></span>';
      return '<span class="ring" style="--p:' + (d.p || 0) + '"><b>' + PD.fa(Math.round(d.p || 0)) + '٪</b></span>';
    }
    function upHTML(d) {
      if (d.st === 'up') return '<span class="up">' + ringHTML(d) + '</span>';
      if (d.st === 'fail') return '<span class="up err">' + svg('warn') + '</span>';
      return '';
    }
    function meHTML(m, idx) {
      var meta = '';
      if (m.st === 'sending') meta = svg('clock') + 'در حال ارسال…';
      else if (m.st === 'queued') meta = svg('clock') + 'در صف؛ وقتی وصل شدی فرستاده می‌شه';
      else if (m.st === 'failed') meta = svg('warn') + 'ارسال نشد <button type="button" data-retry="' + idx + '">دوباره</button>';
      else meta = (m.at ? esc(m.at) + ' ' : '') + svg('check');
      return '<div class="m me' + (m.st === 'failed' ? ' failed' : '') + '" data-idx="' + idx + '">' + mediaHTML(m, idx) +
        (m.text ? '<div class="bub">' + esc(m.text) + '</div>' : '') + '<p class="meta">' + meta + '</p></div>';
    }
    function propHTML(m, idx) {
      var p = m.prop; if (!p) return '';
      if (p.kv) { // key/value card (maze guided flows, e.g. Sheba)
        var kv = p.kv.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td class="v"><bdi>' + esc(r[1]) + '</bdi></td></tr>'; }).join('');
        var f2 = m.propSt === 'ok' ? '<p class="pst ok">' + svg('check', 'ic-16') + 'ثبت شد</p>' : m.propSt === 'no' ? '<p class="pst">ثبت نشد</p>' :
          '<div class="bt"><button class="btn btn-primary" type="button" data-prop-ok="' + idx + '">' + p.ok + '</button><button class="btn btn-secondary" type="button" data-prop-no="' + idx + '">' + p.no + '</button></div>';
        return '<div class="prop kv"><p class="h">' + svg(p.icon || 'edit', 'ic-16') + esc(p.title) + '</p><table><tbody>' + kv + '</tbody></table>' + f2 + '</div>';
      }
      var rows = p.rows.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td class="n">' + r[1] + '</td><td class="n nx">' + r[2] + '</td></tr>'; }).join('');
      var foot = m.propSt === 'ok' ? '<p class="pst ok">' + svg('check', 'ic-16') + 'اعمال شد</p>' : m.propSt === 'no' ? '<p class="pst">کنار گذاشته شد</p>' :
        '<div class="bt"><button class="btn btn-primary" type="button" data-prop-ok="' + idx + '">' + p.ok + '</button><button class="btn btn-secondary" type="button" data-prop-no="' + idx + '">' + p.no + '</button></div>';
      return '<div class="prop"><p class="h">' + svg('edit', 'ic-16') + esc(p.title) + '</p><table><thead><tr><th>محصول</th><th class="n">الان</th><th class="n">پیشنهاد</th></tr></thead><tbody>' + rows + '</tbody></table>' + foot + '</div>';
    }
    function aiHTML(m, idx, live) {
      var key = (id || 'new') + ':' + idx, fb = PDAI.feedback(key);
      var under = live ? '' : underHTML(m, idx, fb);
      return '<div class="m ai" data-idx="' + idx + '"><div class="row-ai"><span class="face" aria-hidden="true">' + faceImgs() + '</span>' +
        '<div class="txt' + (m.err ? ' err' : '') + '">' + esc(live ? '' : m.text) + (live ? '<span class="caret"></span>' : '') + '</div></div>' + '<div class="under">' + under + '</div></div>';
    }
    function underHTML(m, idx, fb) {
      var h = propHTML(m, idx);
      if (m.stepDone) h += '<div class="ai-step" role="status"><span>قدم ' + m.stepDone.n + ' از ' + m.stepDone.total + ' تموم شد</span><span class="bar" aria-hidden="true"><i style="width:' + (m.stepDone.pct || 0) + '%"></i></span></div>' +
        (m.stepDone.next ? '<p class="ai-next">قدم بعد: ' + esc(m.stepDone.next) + '</p>' : '<p class="ai-next">همه‌ی قدم‌ها تموم شد 🏆</p>');
      if (m.act) h += '<div class="go"><a class="btn ' + (m.act[2] ? 'btn-primary' : 'btn-secondary') + '" href="' + PD.keep(m.act[1]) + '">' + esc(m.act[0]) + '</a></div>';
      if (m.chips && m.chips.length && !m.chipsUsed) h += '<div class="chips">' + m.chips.map(function (c) { return '<button class="chip" type="button" data-say="' + esc(c) + '" data-from="' + idx + '"><span>' + esc(c) + '</span></button>'; }).join('') + '</div>';
      if (!m.err) h += '<div class="acts"><button type="button" data-copy-ai="' + idx + '" aria-label="کپی پاسخ">' + svg('copy') + '</button>' +
        '<button type="button" data-fb="like" data-k="' + idx + '" aria-label="پسندیدم" aria-pressed="' + (fb === 'like') + '"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11v9H4v-9zM7 11l4-7c1.5 0 2.5 1 2.2 2.6L12.6 10H19a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17.8 20H7"/></svg></button>' +
        '<button type="button" data-fb="dislike" data-k="' + idx + '" aria-label="نپسندیدم" aria-pressed="' + (fb === 'dislike') + '"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 13V4H4v9zM7 13l4 7c1.5 0 2.5-1 2.2-2.6L12.6 14H19a2 2 0 0 0 2-2.3l-1.2-6A2 2 0 0 0 17.8 4H7"/></svg></button></div>';
      return h;
    }
    function sysHTML(m) { return '<div class="m sys"><span class="pill">' + svg(m.open ? 'refresh' : 'check') + esc(m.text) + (m.at ? '، ساعت ' + esc(m.at) : '') + '</span></div>'; }
    function msgHTML(m, idx) {
      if (th) { var p = PDAI.patchOf(id, idx); if (p) m = Object.assign({}, m, p); }
      return m.from === 'me' ? meHTML(m, idx) : m.from === 'sys' ? sysHTML(m) : aiHTML(m, idx);
    }
    function msgsNow() { th = id ? PDAI.thread(id) : null; return th ? th.msgs : []; }
    function renderAll() {
      var ms = msgsNow(), h = '';
      if (!th) h = helloHTML();
      else {
        h += ctxHTML(th) + '<p class="ai-day">' + (/[آ-ی]/.test(th.at) && !/^\d|[۰-۹]{2}:/.test(th.at) ? esc(th.at) : 'امروز') + '</p>';
        h += ms.map(msgHTML).join('');
      }
      msgsEl.innerHTML = h;
      demote(); menuState();
      if (!th) { var hello = mount($('hello-panda'), 150); if (!reduce && !shot) setTimeout(function () { hello.play('wave'); }, 350); }
    }
    function rerender(idx) {
      var el = msgsEl.querySelector('.m[data-idx="' + idx + '"]'), ms = msgsNow(); if (!el || !ms[idx]) return;
      var tmp = document.createElement('div'); tmp.innerHTML = msgHTML(ms[idx], idx); el.replaceWith(tmp.firstChild);
    }
    function append(html) { var tmp = document.createElement('div'); tmp.innerHTML = html; var n = tmp.firstChild; msgsEl.appendChild(n); toEnd(); return n; }
    function toEnd(smooth) { requestAnimationFrame(function () { window.scrollTo({ top: document.documentElement.scrollHeight, behavior: smooth && !reduce ? 'smooth' : 'auto' }); }); }
    function menuState() {
      var r = $('m-resolve'), d = $('m-del');
      r.hidden = !(th && th.kind === 'notif'); d.hidden = !(th && th.kind === 'user');
      if (th && th.kind === 'notif') r.querySelector('span').textContent = th.resolved ? 'دوباره باز کن' : 'برطرف شد';
    }

    /* ---- answers (fake): small keyword table, thread-aware ---- */
    function norm(s) { return (s || '').replace(/‌/g, ' ').replace(/\s+/g, ' ').trim(); }
    function has(s, words) { return words.some(function (w) { return s.indexOf(w) >= 0; }); }
    var CAPTION = 'شال نخی بهاره 🌸\nسبک، خنک و نرم؛ مناسب روزهای اول بهار.\nرنگ‌بندی: کرم، سبز پسته‌ای، صورتی.\nقیمت: ۴۸۰٬۰۰۰ تومان؛ خرید با یه لمس از لینک بیو 💜';
    if (PD.seller.own() && PD.seller.has('product')) { var myP = PD.seller.product(); CAPTION = myP.name + ' ✨\nقیمت: ' + PD.num(myP.price || 0) + ' تومان\nبرای خرید، کد «' + myP.code + '» رو زیر همین پست کامنت کن تا لینک خرید توی دایرکتت بیاد 💜'; }   // 2026-12-15: the seller's own product, not the demo shawl
    function reply(text, media) {
      var s = norm(text), md = media || [];
      var img = md.some(function (d) { return d.type === 'image'; }), vid = md.some(function (d) { return d.type === 'video'; }), voice = md.filter(function (d) { return d.type === 'voice'; })[0];
      if (voice && !s) s = norm(voice.transcript);
      /* maze steps (home chat box, 2026-12-14): guided answers from ai-data.js (PDAI.maze) come first */
      var ms = msgsNow(), last = null; for (var li = ms.length - 1; li >= 0; li--) if (ms[li].from === 'ai') { last = ms[li]; break; }
      var g = PDAI.maze && PDAI.maze.guide(s, { last: last, image: img }); if (g) return g;
      var ps = PDAI.maze && PDAI.maze.preSale(s); if (ps) return ps;   // 2026-12-14: a shop before its first sale has no orders/sales to talk about
      if (img && (!s || has(s, ['کپشن']))) return { text: 'عکس رو دیدم 😍 نور طبیعیش خوبه و رنگ‌ها درست دیده می‌شن. یه کپشن برات نوشتم:\n\n' + CAPTION, chips: ['کوتاه‌ترش کن', 'با هشتگ بنویس'] };
      if (img) return { text: 'عکس رو دیدم. اگه برای محصول می‌خوایش: پس‌زمینه‌ی ساده و یه عکس نزدیک از بافت، فروش رو بیشتر می‌کنه. بذارمش روی محصول یا کپشن بنویسم؟', chips: ['کپشن بنویس'] };
      if (vid) return { text: 'ویدیو رسید 🎬 برای ریلز خوبه؛ فقط ۳ ثانیه‌ی اول رو با نمای نزدیک محصول شروع کن که آدم‌ها رد نشن. براش کپشن هم بنویسم؟', chips: ['آره، کپشن بنویس'] };
      if (has(s, ['کدوم سفارش'])) return { text: '۳ سفارش منتظر ارسالن:\n۱. کوله چرمی دست‌دوز، نگار احمدی (شیراز)، دیرکرد\n۲. شال نخی بهاره × ۲، مریم کاظمی (تهران)، تا ۱۸ آذر\n۳. دستبند مهره‌ای، الهام رضایی (اصفهان)، تا ۱۸ آذر', act: ['ثبت ارسال', 's-orders-01.html?tab=unsent', 1] };
      if (has(s, ['دیر'])) return { text: 'سفارشی که تا ۲ روز بعد از پرداخت ارسالش ثبت نشه، دیرکرد حساب می‌شه. کوله‌ی نگار احمدی ۱۳ آذر پرداخت شده و هنوز ارسال نشده؛ امروز بفرستیش مشکلی نیست.', act: ['دیدن سفارش', 's-orders-02.html?state=late', 0] };
      if (has(s, ['رهگیری'])) return { text: 'توی «سفارش‌ها» روی سفارش بزن و «ثبت ارسال» رو انتخاب کن. کد رهگیری رو همون‌جا وارد کن؛ خودم برای خریدار پیامکش می‌کنم.', act: ['ثبت ارسال', 's-orders-01.html?tab=unsent', 1] };
      if (has(s, ['کارمزد'])) return { text: 'کارمزد ترب‌پی ۳٪ هر سفارشه. خریدار قسطی می‌خره و تو پولت رو ۲۴ ساعت بعد از تحویل، یکجا می‌گیری.', act: ['اتصال ترب‌پی', 's-torob-01.html', 0] };
      if (has(s, ['بعدا', 'بعداً'])) return { text: 'باشه 👍 هر وقت خواستی همین‌جا بگو، با هم وصلش می‌کنیم.' };
      if (has(s, ['آدرس'])) return { text: 'مریم احمدی، تهران، سعادت‌آباد. کد پستی و شماره‌ش توی جزئیات سفارشه.', act: ['دیدن سفارش', 's-orders-02.html', 0] };
      if (has(s, ['تیکت'])) return { text: 'تیکت پشتیبانی ثبت شد ✅ شماره‌ی تیکت: ۴۸۲۱۵. جوابش که بیاد، همین‌جا یه گفت‌وگوی تازه برات باز می‌کنم.' };
      if (has(s, ['کوتاه'])) return { text: 'شال نخی بهاره 🌸 سبک و خنک، ۴۸۰ هزار تومان. خرید از لینک بیو 💜' };
      if (has(s, ['هشتگ'])) return { text: CAPTION + '\n\n#شال_نخی #شال_بهاره #بوتیک_سارا #مد_بهاره' };
      if (has(s, ['کپشن'])) return { text: 'اینم یه پیشنهاد:\n\n' + CAPTION, chips: ['کوتاه‌ترش کن', 'با هشتگ بنویس'] };
      if (has(s, ['فروش'])) return { text: 'امروز ۲ سفارش داشتی، روی هم ۹۲۰٬۰۰۰ تومان. دیروز همین موقع ۱ سفارش بود 📈', act: ['دیدن فروش‌ها', 's-sales-01.html', 0] };
      if (has(s, ['موجودی', 'تموم'])) return { text: 'از «کیف دوشی کوچک» ۲ تا و از «کلاه بافت زمستانی» ۱ دونه مونده. بقیه‌ی محصولات موجودی کافی دارن.', act: ['دیدن محصولات', 's-products-01.html', 0] };
      if (has(s, ['لینک'])) return { text: 'از «محصولات» محصول رو انتخاب کن؛ لینک خریدش همون‌جا ساخته می‌شه و می‌تونی توی دایرکت بفرستیش.', act: ['دیدن محصولات', 's-products-01.html', 0] };
      if (has(s, ['سلام'])) return { text: 'سلام سارا 👋 چه کمکی از دستم برمیاد؟', chips: SUGGEST.slice() };
      if (has(s, ['ممنون', 'مرسی', 'دستت درد'])) return { text: 'خواهش می‌کنم 💜 هر وقت کاری داشتی همین‌جام.' };
      return { text: 'این یکی رو هنوز دقیق بلد نیستم. درباره‌ی فروش، سفارش‌ها، موجودی و کپشن می‌تونم کمکت کنم؛ یا برات تیکت پشتیبانی باز کنم.', chips: ['تیکت پشتیبانی باز کن'] };
    }
    var TRANSCRIPTS = { orders: 'سفارش نگار احمدی رو امروز می‌فرستم، کد رهگیری رو کجا وارد کنم؟', stock: 'موجودی کیف دوشی رو چند تا کنم بهتره؟', 'default': 'فروش امروز چقدر بوده؟' };

    /* ---- sending ---- */
    function ensureThread(firstText) {
      if (id) return;
      id = PDAI.create(firstText);
      try { history.replaceState(null, '', PD.keep('s-ai-02.html?id=' + id)); } catch (e) {}
      th = PDAI.thread(id); renderAll();
    }
    function send(textArg, mediaArg) {
      if (streaming) return;
      var text = (textArg != null ? textArg : ta.value).trim(), media = mediaArg || items.splice(0);
      if (!text && !media.length) { ta.focus(); return; }
      var title = text || (media[0].type === 'voice' ? 'پیام صوتی' : media[0].type === 'video' ? 'ویدیو' : 'عکس');
      ensureThread(title);
      var stored = media.map(function (d, k) {
        var key = d.url ? 'k' + Date.now().toString(36) + k : null; if (key) URLS[key] = d.url;
        return { type: d.type, key: key, ph: d.ph || ['', 'b', 'c'][k % 3], name: d.name || '', dur: d.dur || 0, transcript: d.transcript || '', st: off ? 'wait' : 'up', p: 0, fail: /fail/i.test(d.name || '') };
      });
      var msg = { from: 'me', text: text, media: stored.length ? stored : undefined, at: PDAI.nowAt(), st: off ? 'queued' : 'sending' };
      if (!stored.length) delete msg.media;
      PDAI.push(id, msg);
      var idx = msgsNow().length - 1;
      append(meHTML(msg, idx)); toEnd(true);
      ta.value = ''; drawTray(); grow(); toggleBtns();
      if (!off) deliver(idx);
    }
    async function deliver(idx) {
      var ms = msgsNow(), m = ms[idx]; if (!m) return;
      m.st = 'sending'; PDAI.update(id, idx, { st: 'sending' }); rerender(idx);
      if (m.media) {
        var failed = false;
        await Promise.all(m.media.map(function (d, k) { return upload(idx, k, m); })).then(function (res) { failed = res.some(function (r) { return !r; }); });
        if (failed) { PDAI.update(id, idx, { st: 'failed', media: m.media }); rerender(idx); return; }
      }
      await wait(m.media ? 200 : 350);
      if (failOnce.send && !m.media) { failOnce.send = false; PDAI.update(id, idx, { st: 'failed' }); rerender(idx); return; }
      PDAI.update(id, idx, { st: 'sent', media: m.media }); rerender(idx);
      if (id) PDAI.retitle(id, m.text || (m.media && m.media[0].type === 'voice' ? 'پیام صوتی' : 'عکس'));
      answer(m);
    }
    function upload(idx, k, m) {
      var d = m.media[k];
      return new Promise(function (done) {
        var shouldFail = d.fail || (failOnce.upload && k === 0); if (k === 0) failOnce.upload = false;
        d.st = 'up'; d.p = 0; PDAI.update(id, idx, { media: m.media }); rerender(idx);
        var dur = reduce ? 300 : (d.type === 'video' ? 2400 : d.type === 'voice' ? 900 : 1400), t0 = performance.now();
        (function tick() {
          var p = Math.min(100, (performance.now() - t0) / dur * 100);
          if (shouldFail && p > 55) { d.st = 'fail'; d.p = 0; PDAI.update(id, idx, { media: m.media }); rerender(idx); done(false); return; }
          d.p = p; var el = msgsEl.querySelector('.m[data-idx="' + idx + '"] [data-md="' + k + '"] .ring');
          if (el) { el.style.setProperty('--p', p); el.querySelector('b').textContent = PD.fa(Math.round(p)) + '٪'; }
          if (p >= 100) { d.st = 'ok'; delete d.p; delete d.fail; done(true); return; }
          setTimeout(tick, 60);
        })();
      });
    }
    async function answer(userMsg) {
      var text = userMsg.text || '';
      if (norm(text) === 'دوباره تلاش کن') { // Hamsalam: the retry chip re-asks the last real question
        var ms0 = msgsNow(); for (var i = ms0.length - 2; i >= 0; i--) if (ms0[i].from === 'me' && norm(ms0[i].text) !== 'دوباره تلاش کن') { userMsg = ms0[i]; text = userMsg.text || ''; break; }
      }
      streaming = { stop: false }; toggleBtns();
      status('داره فکر می‌کنه…', true); pandaThink(true);
      var think = append('<div class="m ai think"><div class="row-ai"><span class="face" aria-hidden="true">' + faceImgs() + '</span><div class="txt">دارم بررسی می‌کنم<span class="dots"><i></i><i></i><i></i></span></div></div></div>');
      await wait(reduce ? 400 : 1100 + Math.random() * 500);
      think.remove(); pandaThink(false);
      if (failOnce.answer) {
        failOnce.answer = false;
        var e = { from: 'ai', text: 'جوابت نرسید؛ یه بار دیگه امتحان کن.', err: 1, chips: ['دوباره تلاش کن'] };
        PDAI.push(id, e); append(aiHTML(e, msgsNow().length - 1)); streaming = null; toggleBtns(); status(); return;
      }
      var r = reply(text, userMsg.media); r.from = 'ai';
      PDAI.push(id, r); var idx = msgsNow().length - 1;
      await stream(r, idx);
      streaming = null; toggleBtns(); status();
    }
    async function stream(r, idx) {
      var node = append(aiHTML(r, idx, true)), txt = node.querySelector('.txt');
      status('داره می‌نویسه…', true); pandaTalk(true);
      if (!reduce) {
        var words = r.text.split(/(\s+)/), out = '';
        for (var i = 0; i < words.length; i++) {
          if (streaming && streaming.stop) { PDAI.update(id, idx, { text: out.trim() + ' …', chips: undefined, act: undefined, prop: undefined }); break; }
          out += words[i]; txt.innerHTML = esc(out) + '<span class="caret"></span>';
          if (i % 2 === 0) { await wait(38); if (i % 16 === 0) toEnd(); }
        }
      }
      pandaTalk(false); rerender(idx); demote(); toEnd();
    }
    /* one primary action per screen: only the newest answer keeps a filled button */
    function demote() { var b = msgsEl.querySelectorAll('.m.ai .go .btn-primary, .prop .btn-primary'); for (var i = 0; i < b.length - 1; i++) { b[i].classList.remove('btn-primary'); b[i].classList.add('btn-secondary'); } }

    /* ---- resolve (manual, or automatic when the job is done) ---- */
    function resolve(how) {
      if (!th || th.kind !== 'notif' || th.resolved) return;
      PDAI.resolve(id);
      var s = { from: 'sys', text: how === 'auto' ? 'خودکار برطرف شد' : 'برطرف شد', at: PDAI.nowAt() };
      PDAI.push(id, s); renderAll(); toEnd(true);
      if (!reduce) hp.play('cheer');
      status('آفرین! حل شد 🎉'); setTimeout(function () { status(); }, 2600);
    }
    function reopen() { PDAI.resolve(id, false); PDAI.push(id, { from: 'sys', text: 'دوباره باز شد', open: 1, at: PDAI.nowAt() }); renderAll(); toEnd(true); }

    /* ---- composer ---- */
    function grow() { ta.style.height = 'auto'; ta.style.height = Math.min(136, ta.scrollHeight) + 'px'; }
    function toggleBtns() {
      var any = ta.value.trim() || items.length;
      $('send').hidden = !!streaming || !any; $('mic').hidden = !!streaming || !!any; $('stop').hidden = !streaming;
      ta.placeholder = items.length ? 'توضیح بنویس (اختیاری)…' : 'از دستیار بپرس…';
    }
    function drawTray() {
      tray.innerHTML = items.map(function (d, k) {
        var x = '<button class="x" type="button" data-unt="' + k + '" aria-label="حذف پیوست">' + svg('x') + '</button>';
        if (d.type === 'voice') return '<div class="pv voice">' + x + svg('play', 'ic-16') + 'پیام صوتی، ' + mmss(d.dur) + '</div>';
        var inner = d.url ? (d.type === 'image' ? '<img src="' + d.url + '" alt="">' : '<video src="' + d.url + '" muted playsinline preload="metadata"></video>') :
          '<span class="ph ' + (d.ph || '') + '" style="width:100%;height:100%;display:grid;place-items:center;background:linear-gradient(135deg,var(--pd-butter),var(--pd-peach));color:var(--pd-ink-900)">' + svg(d.type === 'video' ? 'video' : 'image') + '</span>';
        return '<div class="pv">' + inner + (d.type === 'video' ? '<span class="dur">' + mmss(d.dur) + '</span>' : '') + x + '</div>';
      }).join('');
      toggleBtns();
    }
    ta.addEventListener('input', function () { grow(); toggleBtns(); });
    ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } });
    $('send').addEventListener('click', function () { send(); });
    $('stop').addEventListener('click', function () { if (streaming) streaming.stop = true; });
    tray.addEventListener('click', function (e) { var b = e.target.closest('[data-unt]'); if (b) { items.splice(+b.dataset.unt, 1); drawTray(); } });

    /* attachments: image ≤ 4 per message, ≤ 10 MB each; video ≤ 1 (one per message), ≤ 1 min, ≤ 50 MB */
    $('pick-img').addEventListener('click', function () { PD.sheet('sheet-attach', false); $('f-img').click(); });
    $('pick-vid').addEventListener('click', function () { PD.sheet('sheet-attach', false); $('f-vid').click(); });
    $('f-img').addEventListener('change', function () {
      var files = [].slice.call(this.files || []); this.value = '';
      var room = 4 - items.filter(function (d) { return d.type !== 'voice'; }).length;
      if (files.length > room) PD.toast('حداکثر ۴ پیوست در هر پیام.', 'err');
      files.slice(0, Math.max(0, room)).forEach(function (f) {
        if (f.size > 10 * 1024 * 1024) { PD.toast('«' + f.name + '» بیشتر از ۱۰ مگه.', 'err'); return; }
        items.push({ type: 'image', url: URL.createObjectURL(f), name: f.name, size: f.size });
      });
      drawTray(); ta.focus();
    });
    $('f-vid').addEventListener('change', function () {
      var f = this.files && this.files[0]; this.value = ''; if (!f) return;
      if (items.some(function (d) { return d.type === 'video'; })) { PD.toast('هر پیام فقط یه ویدیو می‌تونه داشته باشه.', 'err'); return; }
      if (items.filter(function (d) { return d.type !== 'voice'; }).length >= 4) { PD.toast('حداکثر ۴ پیوست در هر پیام.', 'err'); return; }
      if (f.size > 50 * 1024 * 1024) { PD.toast('ویدیو باید حداکثر ۵۰ مگ باشه.', 'err'); return; }
      var url = URL.createObjectURL(f), v = document.createElement('video'); v.preload = 'metadata'; v.muted = true;
      v.onloadedmetadata = function () {
        if (v.duration > 60.5) { PD.toast('ویدیو باید حداکثر ۱ دقیقه باشه.', 'err'); URL.revokeObjectURL(url); return; }
        items.push({ type: 'video', url: url, name: f.name, size: f.size, dur: v.duration }); drawTray();
      };
      v.onerror = function () { items.push({ type: 'video', url: url, name: f.name, size: f.size, dur: 0 }); drawTray(); };
      v.src = url;
    });

    /* voice (fake recorder): tap mic → timer + level bars; ✕ cancels; ↑ sends; auto-stop at 2:00 into the tray */
    var rec = null, MAXREC = 120;
    function startRec(frozenAt) {
      if (streaming) return;
      $('bar').hidden = true; $('rec').hidden = false; tray.hidden = true;
      rec = { t: frozenAt || 0, lv: $('rec-lv') }; rec.lv.innerHTML = '';
      for (var i = 0; i < 34; i++) addLevel();
      if (frozenAt != null) { $('rec-t').textContent = mmss(frozenAt); return; }
      $('rec-t').textContent = mmss(0);
      rec.tick = setInterval(function () { rec.t++; $('rec-t').textContent = mmss(rec.t); if (rec.t >= MAXREC) stopRec('tray'); }, 1000);
      if (!reduce) rec.wave = setInterval(addLevel, 130);
      $('rec-send').focus({ preventScroll: true });
    }
    function addLevel() { if (!rec) return; var i = document.createElement('i'); i.style.height = (4 + Math.round(Math.random() * 18)) + 'px'; rec.lv.appendChild(i); while (rec.lv.children.length > 40) rec.lv.firstChild.remove(); }
    function stopRec(to) {
      if (!rec) return; clearInterval(rec.tick); clearInterval(rec.wave);
      var dur = Math.max(1, rec.t); rec = null;
      $('rec').hidden = true; $('bar').hidden = false; tray.hidden = false;
      if (to === 'cancel') { PD.toast('ضبط لغو شد.', 'info'); $('mic').focus({ preventScroll: true }); return; }
      var v = { type: 'voice', dur: dur, transcript: TRANSCRIPTS[id] || TRANSCRIPTS['default'] };
      if (to === 'tray') { items = items.filter(function (d) { return d.type !== 'voice'; }); items.push(v); drawTray(); PD.toast('به سقف ۲ دقیقه رسید؛ ضبط تموم شد.', 'info'); return; }
      send('', [v].concat(items.splice(0)));
    }
    $('mic').addEventListener('click', function () { startRec(); });
    $('rec-x').addEventListener('click', function () { stopRec('cancel'); });
    $('rec-send').addEventListener('click', function () { stopRec('send'); });

    /* ---- clicks inside the conversation ---- */
    msgsEl.addEventListener('click', async function (e) {
      var t;
      if ((t = e.target.closest('[data-say]'))) {
        if (t.dataset.from != null && th) { PDAI.update(id, +t.dataset.from, { chipsUsed: 1 }); var cs = t.closest('.chips'); cs && cs.remove(); }
        if (t.dataset.say === 'عکس نمونه بفرست') { send('', [{ type: 'image', ph: 'b', name: 'card.jpg' }]); return; } // prototype: fake bank-card photo
        send(t.dataset.say, []); return;
      }
      if ((t = e.target.closest('[data-retry]'))) { var i = +t.dataset.retry, m = msgsNow()[i]; if (m && m.media) m.media.forEach(function (d) { d.fail = false; }); if (m) { PDAI.update(id, i, { media: m.media }); } deliver(i); return; }
      if ((t = e.target.closest('[data-copy-ai]'))) { var mm = msgsNow()[+t.dataset.copyAi]; PD.copy(mm ? mm.text : '', 'پاسخ کپی شد.'); return; }
      if ((t = e.target.closest('[data-fb]'))) {
        var key = id + ':' + t.dataset.k, cur = PDAI.feedback(key), v = cur === t.dataset.fb ? null : t.dataset.fb;
        PDAI.feedback(key, v); t.parentNode.querySelectorAll('[data-fb]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.fb === v)); });
        if (v === 'dislike') PD.toast('ممنون که گفتی؛ بهترش می‌کنم.', 'info');
        return;
      }
      if ((t = e.target.closest('[data-prop-ok]'))) {
        var pi = +t.dataset.propOk; t.classList.add('is-loading'); t.nextSibling && (t.nextSibling.disabled = true);
        await wait(reduce ? 200 : 900);
        PDAI.update(id, pi, { propSt: 'ok' }); rerender(pi);
        var pm = msgsNow()[pi]; if (pm && pm.prop && pm.prop.next) { // maze flow: the card says what comes next
          if (pm.prop.sys) { var sm = { from: 'sys', text: pm.prop.sys, at: PDAI.nowAt() }; PDAI.push(id, sm); append(sysHTML(sm)); }
          var nm = PDAI.maze.node(pm.prop.next); nm.from = 'ai'; PDAI.push(id, nm); await stream(nm, msgsNow().length - 1); if (!reduce) hp.play('cheer'); return;
        }
        var okMsg = { from: 'ai', text: 'انجام شد ✅ موجودی «کیف دوشی کوچک» ۱۰ و «کلاه بافت زمستانی» ۶ شد. این اعلان رو بستم؛ اگه چیزی بود همین‌جا بپرس.' };
        PDAI.push(id, okMsg); await stream(okMsg, msgsNow().length - 1);
        resolve('auto'); return;
      }
      if ((t = e.target.closest('[data-prop-no]'))) {
        var ni = +t.dataset.propNo; PDAI.update(id, ni, { propSt: 'no' }); rerender(ni);
        var pn = msgsNow()[ni]; if (pn && pn.prop && pn.prop.nextNo) { var nn = PDAI.maze.node(pn.prop.nextNo); nn.from = 'ai'; PDAI.push(id, nn); stream(nn, msgsNow().length - 1); return; }
        var noMsg = { from: 'ai', text: 'باشه، دست نزدم. هر وقت خواستی بگو «موجودی رو زیاد کن».' }; PDAI.push(id, noMsg); stream(noMsg, msgsNow().length - 1); return;
      }
      if ((t = e.target.closest('#ctx-ok'))) { resolve('manual'); return; }
      if ((t = e.target.closest('[data-play]'))) { playVoice(t); return; }
    });
    function playVoice(btn) {
      var vm = btn.closest('.vm'), bars = vm.querySelectorAll('.wf i'), on = btn.classList.toggle('on');
      btn.innerHTML = on ? svg('stop') : svg('play'); btn.setAttribute('aria-label', on ? 'توقف' : 'پخش پیام صوتی');
      clearInterval(vm._t); bars.forEach(function (b) { b.classList.remove('on'); });
      if (!on) return; var i = 0;
      vm._t = setInterval(function () { if (i >= bars.length) { clearInterval(vm._t); btn.classList.remove('on'); btn.innerHTML = svg('play'); bars.forEach(function (b) { b.classList.remove('on'); }); return; } bars[i++].classList.add('on'); }, 160);
    }
    $('m-resolve').addEventListener('click', function () { PD.sheet('sheet-menu', false); if (th && th.resolved) reopen(); else resolve('manual'); });
    $('m-del').addEventListener('click', function () { PD.sheet('sheet-menu', false); PDAI.remove(id); location.href = PD.keep('s-ai-01.html?toast=' + encodeURIComponent('گفت‌وگو حذف شد.')); });

    /* ---- offline queue ---- */
    function setOff(v) {
      off = v; $('off').hidden = !v; status();
      if (!v) msgsNow().forEach(function (m, i) { if (m.from === 'me' && m.st === 'queued') deliver(i); });
    }
    $('reconnect').addEventListener('click', function () { setOff(false); PD.toast('دوباره وصل شدی.'); });
    window.addEventListener('offline', function () { setOff(true); });
    window.addEventListener('online', function () { if (PD.state !== 'offline') setOff(false); });

    /* ---- «رفتن به آخرین پیام» when scrolled up ---- */
    var latest = document.createElement('button'); latest.type = 'button'; latest.className = 'ai-latest'; latest.hidden = true;
    latest.innerHTML = svg('down') + 'رفتن به آخرین پیام'; document.body.appendChild(latest);
    latest.addEventListener('click', function () { toEnd(true); });
    window.addEventListener('scroll', function () { latest.hidden = document.documentElement.scrollHeight - window.scrollY - window.innerHeight < 320; }, { passive: true });

    /* ---- start ---- */
    renderAll(); toggleBtns(); toEnd();
    if (isNew && PD.q.get('q')) setTimeout(function () { send(PD.q.get('q'), []); }, 450);
    if (isNew && PD.q.get('rec') && !shot) setTimeout(function () { startRec(); }, 450);   // home box mic → start recording
    // 2026-12-14 voice test, option A (s-home-va): hold-to-talk on home already recorded → arrives here as a sent voice message
    if (isNew && PD.q.get('vn') && !shot) setTimeout(function () { send('', [{ type: 'voice', dur: Math.max(1, +PD.q.get('vn') || 3), transcript: PD.q.get('vt') || TRANSCRIPTS['default'] }]); }, 450);
    if (th && id === 'orders' && PD.q.get('auto') && !th.resolved) {
      setTimeout(async function () {
        var m = { from: 'ai', text: 'دیدم ارسال هر ۳ سفارش رو ثبت کردی 👏 کد رهگیری‌ها برای خریدارها پیامک شد.' };
        PDAI.push(id, m); await stream(m, msgsNow().length - 1); resolve('auto');
      }, 900);
    }
    if (demo) runDemo(demo);

    /* frozen states for screenshots / review (not saved) */
    function runDemo(d) {
      var fake = function (m) { return msgHTML(m, 900 + msgsEl.children.length); };
      if (d === 'thinking' || d === 'streaming') {
        if (!th) { msgsEl.innerHTML = ''; }
        append(fake({ from: 'me', text: 'کدوم سفارش‌ها؟', at: PDAI.nowAt(), st: 'sent' }));
        if (d === 'thinking') { status('داره فکر می‌کنه…', true); hp.P.classList.add('think'); append('<div class="m ai think"><div class="row-ai"><span class="face" aria-hidden="true">' + faceImgs() + '</span><div class="txt">دارم بررسی می‌کنم<span class="dots"><i></i><i></i><i></i></span></div></div></div>'); }
        else { status('داره می‌نویسه…', true); hp.P.classList.add('talk'); var n = append(aiHTML({ text: '' }, 999, true)); n.querySelector('.txt').innerHTML = esc('۳ سفارش منتظر ارسالن:\n۱. کوله چرمی دست‌دوز، نگار احمدی (شیراز)، دیرکرد\n۲. شال نخی') + '<span class="caret"></span>'; streaming = { stop: false }; toggleBtns(); }
      }
      if (d === 'recording') startRec(12);
      if (d === 'attach') { items = [{ type: 'image', ph: '' }, { type: 'image', ph: 'b' }, { type: 'video', ph: 'c', dur: 24 }]; drawTray(); ta.value = 'برای این شال یه کپشن بنویس'; grow(); toggleBtns(); }
      if (d === 'upload') {
        append(fake({ from: 'me', text: 'برای این شال یه کپشن بنویس', media: [{ type: 'image', ph: '', st: 'up', p: 64 }, { type: 'image', ph: 'b', st: 'up', p: 38 }], at: PDAI.nowAt(), st: 'sending' }));
        append(fake({ from: 'me', text: '', media: [{ type: 'voice', dur: 9, transcript: TRANSCRIPTS.orders, st: 'fail' }], at: PDAI.nowAt(), st: 'failed' }));
      }
      toEnd();
    }
  }
})();
