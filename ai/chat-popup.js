/* Home chat popup «دستیار پردا» (s-home-01, 2026-12-15, owner pick «Q1» in shots/voice-popup/compare2.html). Replaces s-ai-02.
   Needs app.js (PD), parda-mascot.js (PardaMascot), ai-data.js (PDAI, PDAI.chat = storage) and ai-chat.js (PDAI.reply = the fake
   answer table, stage-aware via ai-data.js: maze guidance, first-sale data). Styles: chat-popup.css.
   Owner rules:
   - Big centred card (12px from the sides, ~56px from top/bottom) over the blurred + dimmed home. A tap outside does NOT close it;
     only ×, Esc and Android back (a history entry is pushed on open, so back closes the popup instead of leaving home).
   - ONE continuous conversation like Telegram (no sessions, no list): the «دیروز» seed below (not stored, follows the stage) +
     the seller's own messages (PDAI.chat, localStorage pd-ai-v1) with day dividers, scrolled to the latest.
   - Every assistant control on the RIGHT: mic on the right of the field; while typing the mic becomes send in the same spot.
     Recording bar: stop/send right · timer + wave middle · trash left. After a voice message the composer is idle again.
   - Opening: home box mic = open + record at once; typed text in the home box = open + send it (ai/home-box.js calls PDChat.open).
     The panda stays a toy. An answer's action pill closes the popup and opens the real page (back returns home).
   URL: ?chat=1 open · ?chat=rec open recording · ?chat=answer open + a demo voice question with its answer (not saved) · &q=<text>
   sends that text (old s-ai-02 links land here). */
(function () {
  if (!window.PD || !window.PDAI || !PDAI.chat) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var svg = PD.svg;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var MIC = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  var pad = function (n) { return ('0' + n).slice(-2); };
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return iso(new Date()); }
  function yday() { var d = new Date(); d.setDate(d.getDate() - 1); return iso(d); }
  function dayLabel(d) {
    if (d === today()) return 'امروز'; if (d === yday()) return 'دیروز';
    try { return new Date(d + 'T12:00:00').toLocaleDateString('fa-IR', { day: 'numeric', month: 'long' }); } catch (e) { return d; }
  }
  function mmss(s) { s = Math.max(0, Math.round(s)); return PD.fa(Math.floor(s / 60) + ':' + pad(s % 60)); }

  /* «دیروز» seed: a few realistic messages incl. one voice message, matching the seller's stage (not stored) */
  function seed() {
    var M;
    if (PD.seller.firstSale()) M = [
      ['me', 'اولین سفارشم رو تا کی باید بفرستم؟', '۲۱:۰۴'],
      ['ai', 'تا ۲ روز بعد از پرداخت ارسالش رو ثبت کن که دیرکرد نخوره. یه بسته‌بندی ساده و تمیز کافیه.', '۲۱:۰۴'],
      ['mev', 'کد رهگیری رو کجا وارد کنم؟', '۲۱:۰۶', 4],
      ['ai', 'توی «سفارش‌ها» روی سفارش بزن و «ثبت ارسال» رو انتخاب کن؛ کد رهگیری رو همون‌جا بنویس. خودم برای خریدار پیامکش می‌کنم.', '۲۱:۰۶']];
    else if (!PD.seller.own()) M = [   // the established demo shop
      ['me', 'موجودی کیف دوشی رو چند تا کنم؟', '۲۱:۰۴'],
      ['ai', 'الان ۲ تا داری و این هفته ۵ تا فروختی. اگه ۱۰ تا بذاری تا آخر هفته کافیه.', '۲۱:۰۴'],
      ['mev', 'باشه، موجودی کیف دوشی رو ۱۰ تا کن.', '۲۱:۰۶', 4],
      ['ai', 'باشه، موجودی کیف دوشی رو ۱۰ تا کردم ✅', '۲۱:۰۶']];
    else M = [                          // before the first sale
      ['me', 'پردا دقیقاً چیکار می‌کنه؟', '۲۱:۰۴'],
      ['ai', 'هر کی زیر پستت کد محصول رو کامنت کنه، خودم لینک خرید رو براش دایرکت می‌کنم و پولش با سلام‌پی میاد.', '۲۱:۰۴'],
      ['mev', 'از کجا شروع کنم؟', '۲۱:۰۶', 4],
      ['ai', 'قدم به قدم با هم می‌ریم؛ «مسیر فروش» توی میز کار رو دنبال کن. هر جا گیر کردی، میکروفون رو بزن و بپرس.', '۲۱:۰۶']];
    var y = yday();
    return M.map(function (r) {
      return r[0] === 'mev' ? { from: 'me', voice: { dur: r[3], transcript: r[1] }, at: r[2], d: y, seed: 1 } : { from: r[0], text: r[1], at: r[2], d: y, seed: 1 };
    });
  }

  var tmp = [];   // demo messages (?chat=answer), shown but not saved
  var SEED = seed();
  function all() { return SEED.concat(PDAI.chat.msgs(), tmp); }
  function update(i, patch) {
    var n = SEED.length, st = PDAI.chat.msgs().length;
    if (i < n) return; if (i < n + st) PDAI.chat.update(i - n, patch); else if (tmp[i - n - st]) Object.assign(tmp[i - n - st], patch);
  }
  function lastAi() { var a = all(); for (var i = a.length - 1; i >= 0; i--) if (a[i].from === 'ai') return a[i]; return null; }

  /* ---------- DOM (built once, on first open) ---------- */
  var scrim, card, thread, comp, ta, micB, sendB, stopB, delB, tmr, statusEl, live, hp, built = false, isOpen = false;
  var busy = false, rec = null, lastDay = null;
  function build() {
    if (built) return; built = true;
    scrim = document.createElement('div'); scrim.className = 'cx-scrim'; scrim.hidden = true;
    card = document.createElement('section'); card.className = 'cx'; card.hidden = true; card.tabIndex = -1;
    card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-labelledby', 'cx-name');
    var wave = ''; for (var i = 0; i < 26; i++) wave += '<i></i>';
    card.innerHTML =
      '<header class="cx-h"><div class="ps" aria-hidden="true"></div><div class="who"><b id="cx-name">دستیار پردا</b><small id="cx-st">● آنلاین</small></div>' +
        '<button class="x" type="button" aria-label="بستن گفت‌وگو">' + svg('x') + '</button></header>' +
      '<div class="cx-t" role="log" aria-label="گفت‌وگو با دستیار"></div>' +
      '<div class="cx-sr" aria-live="polite" aria-atomic="true"></div>' +
      '<div class="cx-c">' +
        '<div class="cx-in">' +
          '<button class="cx-btn mic" type="button" aria-label="ضبط پیام صوتی">' + MIC + '</button>' +
          '<button class="cx-btn send" type="button" aria-label="فرستادن" hidden>' + svg('send') + '</button>' +
          '<textarea rows="1" placeholder="پیام بنویس…" aria-label="پیام به دستیار" enterkeyhint="send"></textarea>' +
        '</div>' +
        '<div class="cx-rec" role="group" aria-label="در حال ضبط پیام صوتی">' +
          '<button class="cx-btn stop" type="button" aria-label="فرستادن پیام صوتی">' + svg('send') + '</button>' +
          '<span class="mid"><span class="dot" aria-hidden="true"></span><span class="tmr" role="timer">۰:۰۰</span><span class="wave" aria-hidden="true">' + wave + '</span></span>' +
          '<button class="del" type="button" aria-label="لغو ضبط">' + svg('trash') + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(scrim); document.body.appendChild(card);
    thread = card.querySelector('.cx-t'); comp = card.querySelector('.cx-c'); ta = card.querySelector('textarea');
    micB = card.querySelector('.mic'); sendB = card.querySelector('.send'); stopB = card.querySelector('.stop'); delB = card.querySelector('.del');
    tmr = card.querySelector('.tmr'); statusEl = card.querySelector('#cx-st'); live = card.querySelector('.cx-sr');
    try { var d = document.createElement('div'); card.querySelector('.ps').appendChild(d); hp = new PardaMascot(d, { size: 42, clickWave: false, x: 0, followPointer: false }); } catch (e) { hp = null; }

    card.querySelector('.x').addEventListener('click', function () { close(); });
    micB.addEventListener('click', function () { startRec(); });
    sendB.addEventListener('click', function () { sendText(ta.value); });
    stopB.addEventListener('click', function () { stopRec(true); });
    delB.addEventListener('click', function () { stopRec(false); });
    ta.addEventListener('input', function () { grow(); sync(); });
    ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendText(ta.value); } });
    thread.addEventListener('click', onThread);
    card.addEventListener('keydown', trap);
  }
  function grow() { ta.style.height = 'auto'; ta.style.height = Math.min(120, ta.scrollHeight) + 'px'; }
  function sync() { var any = !!ta.value.trim(); sendB.hidden = !any; micB.hidden = any; sendB.disabled = busy; }
  function status(s) { statusEl.textContent = s || '● آنلاین'; statusEl.classList.toggle('busy', !!s && s.charAt(0) !== '●'); }

  /* ---------- render ---------- */
  function bars(n, k) { var h = ''; for (var i = 0; i < n; i++) h += '<i style="height:' + (5 + Math.round(Math.abs(Math.sin(i * 1.7 + k)) * 15)) + 'px"></i>'; return h; }
  function msgHTML(m, i, isLast, fresh) {
    var cls = 'cx-m ' + (m.from === 'me' ? 'me' : 'ai') + (fresh ? ' new' : ''), tm = '<span class="tm">' + esc(m.at || '') + '</span>';
    if (m.from === 'sys') return '<div class="cx-d sys">' + svg('check') + esc(m.text) + '</div>';
    if (m.from === 'me') {
      if (m.voice) return '<div class="' + cls + ' vm" data-i="' + i + '"><span class="vo"><button class="pl" type="button" data-play aria-label="پخش پیام صوتی">' + svg('play') + '</button>' +
        '<span class="vb" aria-hidden="true">' + bars(20, m.voice.dur) + '</span><span class="du">' + mmss(m.voice.dur) + '</span></span>' +
        (m.voice.transcript ? '<span class="tx">«' + esc(m.voice.transcript) + '»</span>' : '') + tm + '</div>';
      return '<div class="' + cls + '" data-i="' + i + '">' + (m.photo ? '<span class="ph" aria-label="عکس کارت بانکی">' + svg('image') + '</span>' : '') + esc(m.text) + tm + '</div>';
    }
    var h = esc(m.text);
    if (m.stepDone) h += '<span class="step" role="status">قدم ' + esc(m.stepDone.n) + ' از ' + esc(m.stepDone.total) + ' تموم شد' +
      (m.stepDone.next ? '؛ قدم بعد: ' + esc(m.stepDone.next) : ' 🏆') + '<i><b style="width:' + (m.stepDone.pct || 0) + '%"></b></i></span>';
    if (m.prop && m.prop.kv) {
      h += '<div class="kv"><p>' + esc(m.prop.title) + '</p><table><tbody>' + m.prop.kv.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td class="v"><bdi>' + esc(r[1]) + '</bdi></td></tr>'; }).join('') + '</tbody></table>' +
        (m.propSt ? '<p class="st' + (m.propSt === 'ok' ? ' ok' : '') + '">' + (m.propSt === 'ok' ? 'ثبت شد ✓' : 'ثبت نشد') + '</p>' :
          '<div class="bt"><button type="button" data-ok="' + i + '">' + esc(m.prop.ok) + '</button><button type="button" data-no="' + i + '">' + esc(m.prop.no) + '</button></div>') + '</div>';
    }
    if (m.act) h += '<span class="acts"><a class="go' + (isLast ? '' : ' o') + '" href="' + esc(PD.keep(m.act[1])) + '" data-page="' + esc(m.act[1]) + '">' + esc(m.act[0]) + '</a></span>';
    var out = '<div class="' + cls + '" data-i="' + i + '">' + h + tm + '</div>';
    if (isLast && m.chips && m.chips.length && !m.chipsUsed) out += '<div class="cx-chips" data-for="' + i + '">' + m.chips.map(function (c) { return '<button type="button" data-say="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div>';
    return out;
  }
  function renderAll() {
    var a = all(), h = '', lastAiI = -1; lastDay = null;
    for (var k = a.length - 1; k >= 0; k--) if (a[k].from === 'ai') { lastAiI = k; break; }
    a.forEach(function (m, i) {
      if (m.d !== lastDay) { h += '<div class="cx-d">' + dayLabel(m.d) + '</div>'; lastDay = m.d; }
      h += msgHTML(m, i, i === lastAiI && i === a.length - 1, false);
    });
    thread.innerHTML = h; toEnd();
  }
  function appendMsg(m, i) {
    // older answers lose their filled pill and their chips: one primary action, chips only under the newest answer
    thread.querySelectorAll('.go:not(.o)').forEach(function (g) { g.classList.add('o'); });
    thread.querySelectorAll('.cx-chips').forEach(function (c) { c.remove(); });
    var h = '';
    if (m.d !== lastDay) { h += '<div class="cx-d">' + dayLabel(m.d) + '</div>'; lastDay = m.d; }
    h += msgHTML(m, i, m.from === 'ai', !reduce);
    thread.insertAdjacentHTML('beforeend', h); toEnd();
  }
  function toEnd() { requestAnimationFrame(function () { thread.scrollTop = thread.scrollHeight; }); }

  /* ---------- sending + fake answers ---------- */
  function add(m, opt) {
    m.at = PDAI.nowAt(); m.d = today();
    if (opt && opt.temp) tmp.push(m); else PDAI.chat.push(m);
    var i = all().length - 1; appendMsg(m, i); return i;
  }
  function sendText(t, opt) {
    t = String(t || '').trim(); if (!t || busy) return;
    add({ from: 'me', text: t }, opt);
    if (ta && ta.value) { ta.value = ''; grow(); sync(); }
    answer(t, [], opt);
  }
  var vn = 0;
  function nextTranscript() {   // what the fake recorder «heard»: the home box hints of the seller's stage, in turn
    var list = (PDAI.maze && PDAI.maze.chips()) || []; if (!list.length) list = [(PDAI.transcripts || {})['default'] || 'فروش امروز چقدر بوده؟'];
    return list[(vn++) % list.length];
  }
  function sendVoice(dur, opt) {
    var tr = nextTranscript();
    add({ from: 'me', voice: { dur: Math.max(1, dur), transcript: tr } }, opt);
    answer(tr, [{ type: 'voice', transcript: tr }], opt);
  }
  async function answer(text, media, opt) {
    busy = true; sync(); status('در حال نوشتن…');
    if (hp && !reduce) hp.P.classList.add('think');
    thread.insertAdjacentHTML('beforeend', '<div class="cx-m ai typing" aria-label="در حال نوشتن"><i></i><i></i><i></i></div>'); toEnd();
    await wait(reduce ? 400 : 1100 + Math.random() * 400);
    var ty = thread.querySelector('.typing'); if (ty) ty.remove();
    if (hp) hp.P.classList.remove('think');
    var r = PDAI.reply ? PDAI.reply(text, media, lastAi()) : { text: 'الان نمی‌تونم جواب بدم؛ یه کم دیگه دوباره بپرس.' };
    r = JSON.parse(JSON.stringify(r)); r.from = 'ai';
    add(r, opt);
    live.textContent = r.text;
    if (hp && !reduce) { hp.P.classList.add('talk'); setTimeout(function () { hp.P.classList.remove('talk'); }, 1200); }
    busy = false; sync(); status();
  }
  async function onThread(e) {
    var t;
    if ((t = e.target.closest('[data-say]'))) {
      var box = t.closest('.cx-chips'); if (box) { update(+box.dataset.for, { chipsUsed: 1 }); box.remove(); }
      if (t.dataset.say === 'عکس نمونه بفرست') {   // prototype: a fake bank-card photo (Sheba flow)
        if (busy) return; add({ from: 'me', text: 'عکس کارت', photo: 1 }); answer('', [{ type: 'image' }]); return;
      }
      sendText(t.dataset.say); return;
    }
    if ((t = e.target.closest('a.go[data-page]'))) {   // a real page: close the popup, go there; back returns home
      e.preventDefault(); var url = PD.from(t.dataset.page);
      close(true, true); location.replace(url); return;
    }
    if ((t = e.target.closest('[data-ok],[data-no]'))) {
      var ok = t.hasAttribute('data-ok'), i = +(ok ? t.dataset.ok : t.dataset.no), m = all()[i]; if (!m || !m.prop || busy) return;
      update(i, { propSt: ok ? 'ok' : 'no' });
      var kv = t.closest('.kv'); kv.querySelector('.bt').outerHTML = '<p class="st' + (ok ? ' ok' : '') + '">' + (ok ? 'ثبت شد ✓' : 'ثبت نشد') + '</p>';
      if (ok && m.prop.sys) add({ from: 'sys', text: m.prop.sys });
      var key = ok ? m.prop.next : m.prop.nextNo, nm = key && PDAI.maze.node(key);
      if (nm) { nm.from = 'ai'; busy = true; await wait(reduce ? 200 : 700); add(nm); live.textContent = nm.text; busy = false; sync(); if (ok && hp && !reduce) hp.play('cheer'); }
      return;
    }
    if ((t = e.target.closest('[data-play]'))) play(t);
  }
  function play(btn) {
    var vo = btn.closest('.vo'), bs = vo.querySelectorAll('.vb i'), on = !btn.classList.contains('on');
    clearInterval(vo._t); bs.forEach(function (b) { b.classList.remove('on'); });
    btn.classList.toggle('on', on); btn.innerHTML = svg(on ? 'stop' : 'play'); btn.setAttribute('aria-label', on ? 'توقف' : 'پخش پیام صوتی');
    if (!on) return; var i = 0;
    vo._t = setInterval(function () { if (i >= bs.length) { clearInterval(vo._t); btn.classList.remove('on'); btn.innerHTML = svg('play'); btn.setAttribute('aria-label', 'پخش پیام صوتی'); bs.forEach(function (b) { b.classList.remove('on'); }); return; } bs[i++].classList.add('on'); }, 160);
  }

  /* ---------- fake recorder ---------- */
  var MAXREC = 120;
  function startRec() {
    if (rec || busy) return;
    rec = { t: 0 }; comp.classList.add('rec'); tmr.textContent = mmss(0); status('● دارم گوش می‌دم…');
    rec.tick = setInterval(function () { rec.t++; tmr.textContent = mmss(rec.t); if (rec.t >= MAXREC) stopRec(true); }, 1000);
    stopB.focus({ preventScroll: true });
  }
  function stopRec(send, quiet) {
    if (!rec) return; clearInterval(rec.tick); var dur = rec.t; rec = null;
    comp.classList.remove('rec'); status();
    if (!quiet) micB.focus({ preventScroll: true });
    if (send) sendVoice(dur);
  }

  /* ---------- open / close ---------- */
  var app = document.querySelector('.app'), heldPanda = false, vvOn = false;
  function panda(on) {
    var hpd = PD.homePanda; if (!hpd || !hpd.api || !hpd.api.hold) return;
    if (on) { if (hpd.host && hpd.host.classList.contains('cp-held')) return; heldPanda = true; hpd.api.hold(true); }
    else if (heldPanda) { heldPanda = false; hpd.api.hold(false); }
  }
  function fitKeyboard() {   // the open keyboard shrinks the visual viewport: lift the card above it
    if (!isOpen || !window.visualViewport) return;
    var gap = innerHeight - visualViewport.height - visualViewport.offsetTop;
    card.style.bottom = gap > 80 ? (gap + 10) + 'px' : '';
  }
  function open(o) {
    o = o || {}; build();
    if (!isOpen) {
      isOpen = true; renderAll();
      scrim.hidden = false; card.hidden = false;
      document.documentElement.classList.add('cx-open');
      if (app) app.inert = true;
      panda(true);
      var hbIn = document.querySelector('#hb input'); if (hbIn) hbIn.blur();
      if (reduce) { scrim.classList.add('on'); card.classList.add('on'); }
      else { void card.offsetWidth; requestAnimationFrame(function () { scrim.classList.add('on'); card.classList.add('on'); }); }
      try { if (!(history.state && history.state.pdChat)) history.pushState({ pdChat: 1 }, ''); } catch (e) {}
      if (window.visualViewport && !vvOn) { vvOn = true; visualViewport.addEventListener('resize', fitKeyboard); }
      card.focus({ preventScroll: true });
    }
    if (o.text) sendText(o.text, o);
    else if (o.rec) startRec();
  }
  function close(fromPop, toPage) {
    if (!isOpen) return; isOpen = false;
    stopRec(false, true);
    scrim.classList.remove('on'); card.classList.remove('on'); card.style.bottom = '';
    var hide = function () { if (!isOpen) { scrim.hidden = true; card.hidden = true; } };
    if (reduce || toPage) hide(); else setTimeout(hide, 280);
    document.documentElement.classList.remove('cx-open');
    if (app) app.inert = false;
    panda(false);
    if (!fromPop && history.state && history.state.pdChat) { try { history.back(); } catch (e) {} }
    if (!toPage) { var mic = document.querySelector('#hb [data-hb-mic]'); if (mic) mic.focus({ preventScroll: true }); }
  }
  function trap(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    var f = [].filter.call(card.querySelectorAll('button, a[href], textarea'), function (x) { return !x.disabled && x.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === card)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  document.addEventListener('keydown', function (e) { if (isOpen && e.key === 'Escape' && !card.contains(e.target)) close(); });
  window.addEventListener('popstate', function () { if (isOpen) close(true); });
  window.addEventListener('pageshow', function (e) { if (e.persisted && isOpen) close(true, true); });   // back from a real page (bfcache)

  window.PDChat = { open: open, close: close, isOpen: function () { return isOpen; } };

  /* ?chat=1 | rec | answer (hub rows, old s-ai-02 links): drop the param from the URL so back / reload give the plain home */
  var c = PD.q.get('chat');
  if (c) {
    var qtext = PD.q.get('q');
    try { var u = new URL(location.href); u.searchParams.delete('chat'); u.searchParams.delete('q'); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (e) {}
    var go = function () {
      if (c === 'answer') { open({}); sendVoice(6, { temp: true }); }
      else open({ rec: c === 'rec', text: qtext || '' });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(go, 60); }); else setTimeout(go, 60);
  }
})();
