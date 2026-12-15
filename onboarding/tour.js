/* Parda panda onboarding tour engine (redesign v2, 2026-12-14). Skill: mascot-onboarding. Data/copy: onboarding/tours-data.js.
   Loaded by app.js on every screen (after pd-ready), together with tour.css. Needs app.js (PD, PD.seller) and, only when a
   chapter runs, the mascot kit (mascot/parda-mascot.js, PardaMascot v3 «orb», loaded on demand).

   What it does
   - Short chapters (2–4 steps), one per maze step. A step rings a REAL element on a ~45% ink dim (one SVG path with a rounded
     hole, Driver.js technique); taps go through the hole to the real control, which advances the step (click / input / show /
     route / the real milestone). Orientation steps have «بعدی».
   - The panda: on the home it flies out of the chat-box slot #hb-ps (the box panda is held and hidden, PD.homePanda.api.hold)
     and back at the end; on other pages the tour makes its own kit v3 actor that drops in from the top edge and leaves upwards.
     During a chapter it sits with the bubble at the screen edge away from the target (the «edge dock») and looks at the target.
   - A chapter ends with the real milestone (PD.seller.done(id) → pd:milestone, see app.js). Its closing card offers the next
     chapter; the maze button opens the step page with ?tour=<id>.
   - State in localStorage «pd-tour» (survives navigation, reload, bfcache):
       { v:1, run:{ch, step, at, go?, back?}, done:[ids], snooze:{ch: sessionId}, off:bool, next:{ch, page, at}? }
       run.step = index of the step to show (steps.length = the closing card); run.go = the page the flow expects next
       (a route step or a milestone that navigates) → that page resumes by itself; any other way back offers «ادامه بدیم؟».
   - Rules: at most one automatic chapter per session (sessionStorage pd-tour-auto; the celebration is exempt), never while
     typing, with a sheet or story open, or while the box panda is mid-act; «بعداً» snoozes the chapter for this session;
     «دیگه راهنما نشون نده» (last step, closing card, help page) stops every automatic chapter. Replay: help page or ?tour=<id>.
   - URL: ?tour=<id>[.<step>] starts a chapter (QA, help links, maze button), ?tour=off = off. The param is removed after reading.
   - Reduced motion / ?shot: no flight, hop, pulse or smooth scroll (fades only). ?shot and ?mini (story previews) never run a tour.
   - a11y: the bubble is a non-modal dialog, focus moves to it (not while the seller types), aria-live announces «قدم x از y»,
     Tab cycles bubble ↔ target, Esc = «بعداً», focus returns at the end; the target gets aria-describedby → the bubble text.
   - Analytics: PD.tour.track() → window.PD_EVENTS + console.debug (tour_chapter_start, tour_step_view, tour_step_advance,
     tour_target_missing, tour_snooze, tour_off, tour_chapter_complete, tour_cta_click, tour_resume, tour_replay).
   API: PD.tour = { start(id, trigger, step), close(), auto(), state(), reset(), track(name, props) } */
(function () {
  'use strict';
  if (window.PD_TOUR || !window.PD || !PD.seller) return;
  window.PD_TOUR = 1;

  var D = window.PD_TOURS || { chapters: [] };
  var K = 'pd-tour', KIT = 'mascot/parda-mascot.js?v=3', STALE = 30 * 60 * 1000;
  var page = PD.seller.page, html = document.documentElement;
  var reduce = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !!PD.q.get('shot');
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* ------------------------------------------------------------------ state */
  function blank() { return { v: 1, run: null, done: [], snooze: {}, off: false, next: null }; }
  function load() { try { var s = JSON.parse(localStorage.getItem(K)); if (s && s.v === 1) return Object.assign(blank(), s); } catch (e) {} return blank(); }
  var S = load();
  function save() { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} }
  function sess(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function sid() { var s = sess('pd-sid'); if (!s) { s = String(Date.now()); sess('pd-sid', s); } return s; }
  function ch(id) { return (D.chapters || []).filter(function (c) { return c.id === id; })[0] || null; }
  function isDone(id) { return S.done.indexOf(id) > -1; }
  function markDone(id) { if (!isDone(id)) S.done.push(id); }
  function factDone(c) { return !c.milestone || !!PD.seller.facts()[c.milestone]; }
  function pageOf(href) { return (href || '').split(/[?#]/)[0].split('/').pop().replace(/\.html$/, ''); }
  function wonShowing() { return !!document.querySelector('#maze .mz-conf'); }   // maze.js draws confetti only in its one-time «won» state

  function track(name, props) {
    var e = Object.assign({ ev: name, page: page, stage: PD.seller.stage(), t: Date.now() }, props || {});
    (window.PD_EVENTS = window.PD_EVENTS || []).push(e);
    if (window.console && console.debug) console.debug('[tour]', name, e);
  }

  /* chapters whose milestone happened without the tour count as done (an established shop never gets the pre-sale tour) */
  function sync() {
    (D.chapters || []).forEach(function (c) {
      if (c.milestone && factDone(c) && !isDone(c.id) && !(S.run && S.run.ch === c.id)) markDone(c.id);
    });
    save();
  }

  /* ------------------------------------------------------------------ page helpers */
  function visible(el) {
    if (!el || !el.isConnected) return false;
    var r = el.getBoundingClientRect(); if (!r.width || !r.height) return false;
    var sh = el.closest('.sheet'); if (sh && !sh.classList.contains('is-open')) return false;   // closed sheets sit off screen
    return getComputedStyle(el).visibility !== 'hidden';
  }
  function pick(sel) { if (!sel) return null; try { var all = document.querySelectorAll(sel); for (var i = 0; i < all.length; i++) if (visible(all[i])) return all[i]; } catch (e) {} return null; }
  /* wait until the element exists and is visible (MutationObserver), max ms; null on timeout */
  function waitFor(sel, ms) {
    return new Promise(function (res) {
      if (!sel) return res(null);
      var el = pick(sel); if (el) return res(el);
      var done = false, iv;
      var fin = function (x) { if (done) return; done = true; mo.disconnect(); clearInterval(iv); clearTimeout(to); res(x); };
      var mo = new MutationObserver(function () { var e = pick(sel); if (e) fin(e); });
      mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
      iv = setInterval(function () { var e = pick(sel); if (e) fin(e); }, 150);          // sheet slide-ins end without a mutation
      var to = setTimeout(function () { fin(null); }, ms || 3000);
    });
  }
  function inFixed(el) { return !!(el && el.closest('.nav-wrap, .sheet, .topbar, .dock')); }   // never scroll for these (same rule as ?hl)
  function inSheet(el) { return !!(el && el.closest('.sheet')); }
  function typing() { var a = document.activeElement; return !!a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); }
  function busyPage() {
    return typing() || !!document.querySelector('.sheet.is-open') || html.classList.contains('gs-open') ||
      !!document.querySelector('.cp-host.cp-wall');                                      // the box panda is mid wall/box act
  }
  function homePanda() { var H = PD.homePanda; return H && H.host && H.host.isConnected ? H : null; }
  function kit() {
    if (window.PardaMascot) return Promise.resolve();
    return new Promise(function (res) { var s = document.createElement('script'); s.src = (window.PD_BASE || '../') + KIT; s.onload = s.onerror = function () { res(); }; document.head.appendChild(s); });
  }

  /* ------------------------------------------------------------------ UI */
  var ui = null, actor = null, entered = false, cur = null, idx = 0, st = null, tgt = null, token = 0, offs = [], stepOffs = [];
  var lastFocus = null, t0 = 0, raf = 0, lastRect = '', guardT = 0, paused = false, card = null;
  function on(t, ev, fn, o, list) { t.addEventListener(ev, fn, o); (list || offs).push(function () { t.removeEventListener(ev, fn, o); }); }
  function $(s) { return ui && ui.querySelector(s); }

  function build() {
    ui = document.createElement('div'); ui.className = 'tr no-dim'; ui.setAttribute('dir', 'rtl');
    ui.innerHTML =
      '<svg class="tr-ov" aria-hidden="true"><path fill-rule="evenodd"/></svg>' +
      '<div class="tr-block" aria-hidden="true" hidden></div>' +
      '<div class="tr-ring" aria-hidden="true" hidden></div>' +
      '<div class="tr-ps" aria-hidden="true"><div class="tr-pm"></div></div>' +
      '<div class="tr-dock" role="dialog" aria-modal="false" aria-labelledby="tr-say" data-edge="bottom">' +
        '<div class="tr-bub" tabindex="-1">' +
          '<p class="tr-say" id="tr-say"></p>' +
          '<div class="tr-meta"><span class="tr-dots" aria-hidden="true"></span><span class="tr-count"></span></div>' +
          '<div class="tr-act">' +
            '<button class="tr-next" type="button">بعدی</button>' +
            '<button class="tr-story" type="button">اول ببین چطوری</button>' +
            '<button class="tr-later" type="button">بعداً</button>' +
          '</div>' +
          '<button class="tr-off" type="button">دیگه راهنما نشون نده</button>' +
        '</div>' +
      '</div>' +
      '<p class="tr-sr" aria-live="polite"></p>';
    document.body.appendChild(ui);
    actor = new PardaMascot($('.tr-pm'), { size: 64, followPointer: false, clickWave: false, x: 0 });
    entered = false;
    $('.tr-later').addEventListener('click', later);
    $('.tr-off').addEventListener('click', turnOff);
    $('.tr-ov').addEventListener('click', function () { if (actor) actor.play('jump'); });   // a tap on the dim: gentle nudge, nothing else
    $('.tr-block').addEventListener('click', function () { if (actor) actor.play('jump'); });
    on(document, 'keydown', keys);
    on(window, 'resize', place);
    if (window.visualViewport) on(visualViewport, 'resize', place);                     // keyboard opened → dock moves to the top
    html.classList.add('tr-on');
    loop();
    guardT = setInterval(guard, 300);
  }

  /* hole path: outer rect + rounded inner rect, fill-rule evenodd (taps pass through the unpainted hole) */
  function holePath(r, pad, rad) {
    var w = innerWidth, h = innerHeight, x = r.left - pad, y = r.top - pad, W = r.width + pad * 2, H = r.height + pad * 2, k = Math.min(rad, W / 2, H / 2);
    return 'M0,0H' + w + 'V' + h + 'H0Z M' + (x + k) + ',' + y + 'h' + (W - 2 * k) + 'a' + k + ',' + k + ' 0 0 1 ' + k + ',' + k + 'v' + (H - 2 * k) +
      'a' + k + ',' + k + ' 0 0 1 -' + k + ',' + k + 'h-' + (W - 2 * k) + 'a' + k + ',' + k + ' 0 0 1 -' + k + ',-' + k + 'v-' + (H - 2 * k) + 'a' + k + ',' + k + ' 0 0 1 ' + k + ',-' + k + 'z';
  }
  /* bottom offset for the dock: above the nav capsule or a sticky page dock, whichever is higher */
  function bottomGap() {
    var top = innerHeight;
    ['.nav-wrap', '.app > .dock', 'footer.dock'].forEach(function (s) {
      var el = document.querySelector(s); if (!el) return; var r = el.getBoundingClientRect();
      if (r.height && r.bottom >= innerHeight - 30 && r.top < top) top = r.top;
    });
    return Math.max(16, innerHeight - top + 14);
  }
  function appCol() { var a = document.querySelector('.app'), r = a ? a.getBoundingClientRect() : null; return r && r.width ? { l: r.left, r: r.right } : { l: 0, r: innerWidth }; }

  /* position everything for the current step (called on show, resize, scroll and every frame the target moves) */
  function place() {
    if (!ui) return;
    var spot = card ? card.step : st; if (!spot) return;
    var el = tgt && tgt.isConnected ? tgt : null, r = el ? el.getBoundingClientRect() : null;
    if (r && (!r.width || !r.height)) r = null;
    var pad = spot.padding == null ? 8 : spot.padding, rad = spot.radius == null ? 16 : spot.radius;
    var dim = !!r && !inSheet(el);                                                      // inside a sheet its own scrim already dims
    ui.classList.toggle('no-dim', !dim);
    var ring = $('.tr-ring'), block = $('.tr-block');
    if (r) {
      $('.tr-ov path').setAttribute('d', holePath(r, pad, rad));
      ring.hidden = false;
      ring.style.cssText = 'left:' + (r.left - pad) + 'px;top:' + (r.top - pad) + 'px;width:' + (r.width + pad * 2) + 'px;height:' + (r.height + pad * 2) + 'px;border-radius:' + (rad + 2) + 'px';
      block.hidden = spot.allowTarget !== false && !(spot.advance === 'next' && spot.allowTarget !== true);
      block.style.cssText = ring.style.cssText;
    } else { ring.hidden = true; block.hidden = true; }
    // the edge dock: away from the target; keyboard open → top; free bubble → middle
    var dock = $('.tr-dock'), col = appCol(), H = innerHeight;
    var kb = window.visualViewport && visualViewport.height < H * 0.78;
    var edge = !r ? 'mid' : spot.placement === 'top' ? 'top' : spot.placement === 'bottom' ? 'bottom' :
      (kb || (r.top + r.height / 2) > H * 0.55) ? 'top' : 'bottom';
    if (kb && edge === 'bottom') edge = 'top';
    dock.dataset.edge = edge;
    dock.style.left = (col.l + 16) + 'px'; dock.style.right = (innerWidth - col.r + 16) + 'px';
    dock.style.setProperty('--tr-b', bottomGap() + 'px');
    // the panda stands on the bubble's left corner (RTL text starts on the right, so it never hides the first words)
    var d = dock.getBoundingClientRect(), x = d.left + 6, y = edge === 'top' ? d.bottom - 14 : d.top - 52;
    moveActor(x, y);
    if (r && actor) actor.lookAt(r.left + r.width / 2, r.top + r.height / 2);
  }
  /* follow the target every frame while a step shows (sheets slide in with transforms, which no observer reports) */
  function loop() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function tick() {
      if (!ui) return;
      if (tgt && !paused) { var r = tgt.getBoundingClientRect(), k = [r.left, r.top, r.width, r.height, innerWidth, innerHeight].map(Math.round).join(); if (k !== lastRect) { lastRect = k; place(); } }
      raf = requestAnimationFrame(tick);
    });
  }

  /* ---- the actor: entrance (from the box slot or the top edge), hops between docks, exit ---- */
  function moveActor(x, y) {
    var ps = $('.tr-ps'); if (!ps) return;
    var ox = parseFloat(ps.style.left), oy = parseFloat(ps.style.top);
    ps.style.left = x + 'px'; ps.style.top = y + 'px';
    if (!entered) { entered = true; return enter(ps, x, y); }
    if (reduce || isNaN(ox) || (Math.abs(ox - x) < 3 && Math.abs(oy - y) < 3)) return;
    if (ps.getAnimations().length) return;                                              // mid flight: let it land on the new spot
    ps.animate([{ transform: 'translate(' + (ox - x) + 'px,' + (oy - y) + 'px)' },
      { offset: 0.5, transform: 'translate(' + (ox - x) / 2 + 'px,' + ((oy - y) / 2 - 34) + 'px)' }, { transform: 'none' }], { duration: 320, easing: 'ease-in-out' });
  }
  function enter(ps, x, y) {
    var HP = homePanda(), from = HP && HP.host.querySelector('.pm');
    if (from) html.classList.add('tr-out');                                             // the box panda hides as the actor leaves its slot
    if (reduce) { ps.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 }); return; }
    var fr = from ? from.getBoundingClientRect() : null;
    if (fr && fr.width && fr.bottom > 0 && fr.top < innerHeight) {                     // home: fly out of the chat-box slot on an arc
      var s0 = fr.width / 64, dx = fr.left - x, dy = fr.bottom - (y + 58);
      ps.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + s0 + ')', transformOrigin: '0 100%' },
        { offset: 0.55, transform: 'translate(' + dx * 0.4 + 'px,' + (dy * 0.4 - 70) + 'px) scale(' + (s0 + 1) / 2 + ')', transformOrigin: '0 100%' },
        { offset: 0.85, transform: 'translate(0,4px) scale(1.08,.9)', transformOrigin: '50% 100%' }, { transform: 'none', transformOrigin: '50% 100%' }],
        { duration: 560, easing: 'cubic-bezier(.3,.7,.4,1)' });
    } else {                                                                            // other pages: drop in from the top edge
      ps.animate([{ transform: 'translateY(' + (-(y + 90)) + 'px)' }, { offset: 0.75, transform: 'translateY(6px) scale(1.06,.92)' }, { transform: 'none' }],
        { duration: 520, easing: 'cubic-bezier(.3,.7,.4,1)' });
    }
  }
  function exit() {
    var ps = $('.tr-ps'); if (!ps) return Promise.resolve();
    var HP = homePanda(), to = HP && HP.host.querySelector('.pm'), r = ps.getBoundingClientRect();
    if (reduce) return ps.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).finished.catch(function () {});
    var tr = to ? to.getBoundingClientRect() : null, a;
    if (tr && tr.width && tr.bottom > 0 && tr.top < innerHeight) {                     // back into the box slot
      var s1 = tr.width / 64, dx = tr.left - r.left, dy = tr.bottom - r.bottom;
      a = ps.animate([{ transform: 'none', transformOrigin: '0 100%' }, { offset: 0.45, transform: 'translate(' + dx * 0.6 + 'px,' + (dy * 0.6 - 60) + 'px) scale(' + (s1 + 1) / 2 + ')', transformOrigin: '0 100%' },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + s1 + ')', transformOrigin: '0 100%' }], { duration: 520, easing: 'cubic-bezier(.5,0,.4,1)', fill: 'forwards' });
    } else if (to) {
      a = ps.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
    } else {                                                                            // leaves through the top edge
      a = ps.animate([{ transform: 'none' }, { offset: 0.25, transform: 'translateY(6px) scale(1.06,.92)' }, { transform: 'translateY(' + (-(r.bottom + 40)) + 'px)' }], { duration: 420, easing: 'ease-in', fill: 'forwards' });
    }
    return a.finished.catch(function () {});
  }
  function pose(name) {
    if (!actor) return;
    if (name === 'talk') { actor.P.classList.add('talk'); setTimeout(function () { if (actor) actor.P.classList.remove('talk'); }, 1400); }
    else if (name) actor.play(name);                                                    // guarded by the kit (ignored while busy)
  }

  /* ---- bubble content ---- */
  function bubble(o) {
    var b = $('.tr-bub');
    $('.tr-say').textContent = o.say || '';
    var n = o.total || 0;
    $('.tr-dots').innerHTML = n > 1 ? Array.apply(null, Array(n)).map(function (_, k) { return '<i' + (k === o.i ? ' class="on"' : k < o.i ? ' class="was"' : '') + '></i>'; }).join('') : '';
    $('.tr-count').textContent = n > 1 ? PD.fa(o.i + 1) + ' از ' + PD.fa(n) : '';
    var nx = $('.tr-next'); nx.hidden = !o.next; nx.textContent = o.next || '';
    $('.tr-story').hidden = !o.story;
    $('.tr-later').textContent = o.later || 'بعداً';
    $('.tr-off').hidden = !o.off || S.off;
    $('.tr-sr').textContent = (n > 1 ? 'قدم ' + PD.fa(o.i + 1) + ' از ' + PD.fa(n) + ': ' : '') + (o.say || '');
    ui.classList.remove('tr-wait'); paused = false; ui.classList.remove('tr-paused');
    b.classList.remove('tr-in'); void b.offsetWidth; b.classList.add('tr-in');
    if (!typing()) b.focus({ preventScroll: true });                                    // never steal focus from a field being typed in
  }
  function describe(el) {
    document.querySelectorAll('[data-tr-desc]').forEach(function (x) { x.removeAttribute('aria-describedby'); x.removeAttribute('data-tr-desc'); });
    if (el && !el.hasAttribute('aria-describedby')) { el.setAttribute('aria-describedby', 'tr-say'); el.setAttribute('data-tr-desc', ''); }
  }

  /* ------------------------------------------------------------------ chapter flow */
  async function start(id, trigger, i) {
    var c = ch(id); if (!c) return;
    if (!ui) { lastFocus = document.activeElement; holdBox(true); await kit(); if (!window.PardaMascot) { holdBox(false); return; } build(); }
    clearStep(); card = null; cur = c; S.next = null; save();
    track(trigger === 'resume' ? 'tour_resume' : (isDone(id) && trigger !== 'auto') ? 'tour_replay' : 'tour_chapter_start', { ch: id, trigger: trigger });
    if (i == null || isNaN(i)) i = 0;
    if (i >= c.steps.length) return finish();
    show(i);
  }

  async function show(i) {
    var my = ++token; clearStep();
    if (!cur) return;
    if (i >= cur.steps.length) return factDone(cur) ? finish() : waitMilestone();
    var s = cur.steps[i];
    if (s.page !== page) { S.run = { ch: cur.id, step: i, at: Date.now(), go: s.page }; save(); return teardown(); }   // continues on that page
    idx = i; S.run = { ch: cur.id, step: i, at: Date.now() }; save();
    ui.classList.add('tr-wait');                                                        // bubble hidden while the target is found
    var el = await waitFor(s.target, s.wait || 3000); if (my !== token) return;
    if (s.target && !el) { track('tour_target_missing', { ch: cur.id, step: s.id }); if (s.onMissing === 'skip') return show(i + 1); }
    if (el && !inFixed(el)) {                                                           // bring the target into the free zone
      var r = el.getBoundingClientRect();
      if (r.top < 70 || r.bottom > innerHeight - 220) {
        el.scrollIntoView({ block: 'center', behavior: reduce ? 'instant' : 'smooth' });
        await new Promise(function (res) { if (reduce) return res(); var d = false, f = function () { if (!d) { d = true; removeEventListener('scrollend', f); res(); } }; addEventListener('scrollend', f); setTimeout(f, 500); });
        if (my !== token) return;
      }
    }
    st = s; tgt = el; lastRect = '';
    var adv = s.advance, free = !el, nextLbl = adv === 'next' || free ? (i === cur.steps.length - 1 ? 'فهمیدم' : 'بعدی') : (s.skip || '');   // skip: an optional control (product photo) can be passed
    bubble({ say: s.say, i: i, total: cur.steps.length, next: nextLbl, story: !!s.story && storyOk(s.story), off: i === cur.steps.length - 1 && adv === 'next' });
    describe(el); place(); pose(s.pose); arm(s, el, my); t0 = Date.now();
    track('tour_step_view', { ch: cur.id, step: s.id, idx: i + 1, total: cur.steps.length });
  }

  /* advance conditions for one step; every listener is removed when the step changes */
  function arm(s, el, my) {
    var a = s.advance;
    var go = function (m) {
      if (my !== token) return; token++;
      track('tour_step_advance', { ch: cur.id, step: s.id, method: m, ms: Date.now() - t0 });
      if (s.end) { S.run = null; save(); return close(true); }   // last step of a branch: close; the chapter is done only by its milestone
      show(idx + 1);
    };
    // branch (owner 2026-12-14, product chapter): the seller's pick decides the next step; a link continues on its page
    if (a && a.branch) on(document, 'click', function (e) {
      if (my !== token || !e.target.closest) return;
      for (var b = 0; b < a.branch.length; b++) {
        if (!e.target.closest(a.branch[b][0])) continue;
        var j = -1; cur.steps.forEach(function (x, k) { if (x.id === a.branch[b][1]) j = k; }); if (j < 0) return;
        track('tour_step_advance', { ch: cur.id, step: s.id, method: 'branch', to: a.branch[b][1], ms: Date.now() - t0 });
        var nav = e.target.closest('a[href]');
        if (nav || cur.steps[j].page !== page) { token++; S.run = { ch: cur.id, step: j, at: Date.now(), go: cur.steps[j].page }; save(); return; }
        token++; return setTimeout(function () { show(j); }, 60);
      }
    }, true, stepOffs);
    $('.tr-next').onclick = function () { go('next'); };
    if (!el || a === 'next' || !a) return;
    // QA 2026-12-14: a branch's last step whose control is a link (Hamsalam «ادامه در هم‌سلام») navigates before the timer fires;
    // clear the run at once so the return page does not offer «ادامه بدیم؟» for a finished branch
    if (a.click) on(document, 'click', function (e) { if (e.target.closest && e.target.closest(a.click)) { if (s.end && my === token) { S.run = null; save(); } setTimeout(function () { go('click'); }, 60); } }, true, stepOffs);
    if (a.input) {
      var t;
      on(document, 'input', function (e) { if (!e.target.closest || !e.target.closest(a.input)) return; clearTimeout(t); if (e.target.value.trim()) t = setTimeout(function () { go('input'); }, 1600); }, true, stepOffs);
      on(document, 'change', function (e) { if (e.target.closest && e.target.closest(a.input) && e.target.value.trim()) { clearTimeout(t); go('input'); } }, true, stepOffs);
      stepOffs.push(function () { clearTimeout(t); });
    }
    if (a.show) { var iv = setInterval(function () { if (pick(a.show)) { clearInterval(iv); go('show'); } }, 200); stepOffs.push(function () { clearInterval(iv); }); }
    if (a.route) {                                                                      // stored before the seller leaves: that page resumes by itself
      S.run = { ch: cur.id, step: idx + 1, at: Date.now(), go: a.route, back: idx }; save();
    }
  }
  function clearStep() { stepOffs.forEach(function (f) { f(); }); stepOffs = []; st = null; tgt = null; describe(null); }

  /* the chapter milestone happened (real save / submit, app.js PD.seller.done → pd:milestone) */
  function onMilestone(e) {
    var id = e.detail && e.detail.id, c = cur || (S.run && ch(S.run.ch));
    if (!c || c.milestone !== id) return;
    var d = c.done, there = d && d.page && d.page !== page;
    S.run = { ch: c.id, step: c.steps.length, at: Date.now(), go: there ? d.page : page }; save();
    track('tour_step_advance', { ch: c.id, step: st && st.id, method: 'milestone', ms: Date.now() - t0 });
    if (!cur) return;
    if (there) { token++; clearStep(); pose('cheer'); ui.classList.add('tr-wait'); return; }   // the page navigates to the card's page now
    token++; finish();
  }
  function waitMilestone() { S.run = { ch: cur.id, step: cur.steps.length, at: Date.now() }; save(); close(true); }

  /* closing card: cheer + one sentence + the next action; the chapter counts as done from here */
  async function finish() {
    var c = cur; clearStep(); token++;
    var d = c.done;
    if (d && d.page && d.page !== page) { S.run = { ch: c.id, step: c.steps.length, at: Date.now(), go: d.page }; save(); return teardown(); }
    markDone(c.id); S.run = null; save();
    track('tour_chapter_complete', { ch: c.id });
    if (c.id !== 'won' && page === 's-home-01' && wonShowing() && !isDone('won')) return start('won', 'chain');   // the celebration replaces it
    if (!d) return close(true);
    var el = d.target ? await waitFor(d.target, 1500) : null; if (!cur || cur !== c) return;
    var cta = d.cta === 'maze' ? mazeCta() : d.cta || null;
    card = { step: { target: d.target, placement: d.placement, allowTarget: true, padding: 8, radius: 16 }, cta: cta, ch: c };
    if (el && !inFixed(el)) { var r = el.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 220) { el.scrollIntoView({ block: 'center', behavior: reduce ? 'instant' : 'smooth' }); await wait(reduce ? 0 : 450); } }
    tgt = el; lastRect = '';
    bubble({ say: d.say, next: cta ? cta.label : 'فهمیدم', later: cta ? 'الان نه' : 'بستن', off: c.id !== 'won' && c.id !== 'tabs' && c.id !== 'plan' });
    $('.tr-later').hidden = !cta;
    describe(el); place(); pose(d.pose || 'cheer');
    $('.tr-next').onclick = function () { cta ? goCta(cta, c) : close(true); };
    if (el && cta && cta.tour) on(document, 'click', function (e) { if (e.target.closest && e.target.closest(d.target)) { S.next = { ch: cta.tour, page: pageOf(cta.href || el.getAttribute('href') || el.dataset.go || ''), at: Date.now() }; save(); track('tour_cta_click', { ch: c.id, to: cta.tour, via: 'target' }); } }, true, stepOffs);
    if (el && d.cta === 'maze') on(document, 'click', function (e) { if (e.target.closest && e.target.closest(d.target)) track('tour_cta_click', { ch: c.id, via: 'maze' }); }, true, stepOffs);
  }
  function mazeCta() { var b = document.querySelector('#maze .mz-btn'); return b ? { label: (b.textContent || '').trim(), href: b.getAttribute('href'), maze: true } : null; }
  function goCta(cta, c) {
    track('tour_cta_click', { ch: c.id, to: cta.tour || pageOf(cta.href) });
    if (!cta.href) { if (cta.tour) return start(cta.tour, 'cta'); return close(true); }   // the next chapter on this same page
    if (cta.tour) { S.next = { ch: cta.tour, page: pageOf(cta.href), at: Date.now() }; save(); }
    var href = cta.maze ? cta.href : PD.from(cta.href);
    close(false); location.href = href;
  }

  /* «بعداً» / Esc: a step or the resume offer = snooze this chapter for the session; a closing card = just close */
  function later() { if (card && !card.resume) close(true); else snooze(); }
  function snooze() {
    if (!cur) return close(true);
    S.snooze[cur.id] = sid(); S.run = null; save();
    track('tour_snooze', { ch: cur.id, step: st ? st.id : null });
    close(true);
  }
  function turnOff() {
    S.off = true; S.run = null; save();
    track('tour_off', { ch: cur ? cur.id : null });
    close(true);
  }

  /* end a chapter on this page: the panda flies back (home) or leaves upwards; fly=false = instant (navigation) */
  var closing = false;
  async function close(fly) {
    if (!ui || closing) return;
    closing = true; token++; clearStep(); card = null; cur = null;
    ui.classList.add('tr-wait', 'tr-leaving');
    if (fly) await exit();
    closing = false; teardown();
    try { if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true }); } catch (e) {}
  }
  /* remove every tour node at once (also on pageswap/pagehide, so nothing freezes into the view-transition snapshot) */
  function teardown() {
    token++; clearStep(); card = null; cur = null;
    offs.forEach(function (f) { f(); }); offs = [];
    cancelAnimationFrame(raf); clearInterval(guardT);
    if (actor) { try { actor.destroy(); } catch (e) {} }
    if (ui) ui.remove();
    ui = actor = null; entered = false; paused = false;
    html.classList.remove('tr-on', 'tr-out');
    holdBox(false);
  }
  function holdBox(onoff) { var H = homePanda(); if (H && H.api && H.api.hold) H.api.hold(onoff); }

  /* pause while something else covers the page (a story, a sheet that is not part of this step) */
  var goneSince = 0;
  function guard() {
    if (!ui) return;
    var spot = card ? card.step : st; if (!spot) return;
    if (st && tgt && !card && !paused) {
      if (visible(tgt)) goneSince = 0;
      else if (!goneSince) goneSince = Date.now();
      else if (Date.now() - goneSince > 500) {
        goneSince = 0; var pv = cur.steps[idx - 1];
        token++; return show(pv && pv.page === page && pick(pv.target) ? idx - 1 : idx);
      }
    }
    var sheet = document.querySelector('.sheet.is-open');
    var blocked = html.classList.contains('gs-open') || (!!sheet && !(tgt && sheet.contains(tgt)));
    if (blocked !== paused) {
      paused = blocked; ui.classList.toggle('tr-paused', blocked);
      if (!blocked && cur && !card) {                                                   // back: maybe the seller already moved on (story → sheet)
        var nx = cur.steps[idx + 1];
        if (nx && nx.page === page && nx.target && pick(nx.target)) { token++; return show(idx + 1); }
        if (tgt && !tgt.isConnected) return show(idx);
        place();
      }
    }
  }
  function storyOk(s) { return s.guide ? !!window.PDGuides : s.sheet ? !!document.getElementById(s.sheet) : false; }
  function openStory() {
    var s = st && st.story; if (!s) return;
    track('tour_story', { ch: cur && cur.id, step: st.id });
    if (s.guide && window.PDGuides) PDGuides.open(s.guide);
    else if (s.sheet) PD.sheet(s.sheet, true);
  }

  /* keyboard: Esc = «بعداً»; Tab cycles the bubble controls and the target (soft loop, the page is not made inert) */
  function keys(e) {
    if (!ui || ui.classList.contains('tr-wait') || paused) return;
    if (e.key === 'Escape') { e.preventDefault(); later(); return; }
    if (e.key !== 'Tab') return;
    var list = [].slice.call(ui.querySelectorAll('.tr-bub button')).filter(function (b) { return !b.hidden; });
    if (tgt && !(st && st.advance === 'next')) { var f = tgt.matches('a,button,input,textarea,select,[tabindex]') ? tgt : tgt.querySelector('a,button,input,textarea,select'); if (f) list.push(f); }
    if (!list.length) return;
    var k = list.indexOf(document.activeElement);
    if (k < 0 && !ui.contains(document.activeElement)) { e.preventDefault(); list[0].focus(); return; }
    e.preventDefault(); list[(k + (e.shiftKey ? -1 : 1) + list.length) % list.length].focus();
  }

  /* «ادامه بدیم؟» for a chapter left in the middle (never forced) */
  async function offerResume(c, i) {
    if (S.off || S.snooze[c.id] === sid()) return;
    lastFocus = document.activeElement; holdBox(true); await kit(); if (!window.PardaMascot) { holdBox(false); return; }
    if (!ui) build();
    cur = c; idx = i; card = { step: { target: null }, ch: c, resume: true };
    bubble({ say: 'راهنمای «' + c.title + '» نیمه‌کاره موند؛ ادامه بدیم؟', next: 'ادامه', later: 'بعداً' });
    place(); pose('wave');
    $('.tr-next').onclick = function () { card = null; track('tour_resume', { ch: c.id, step: i, trigger: 'offer' }); show(i); };
  }

  /* automatic entry at a natural moment: stage matches, not done/snoozed/off, then a 1.2 s calm with no scroll, tap or typing */
  function auto() {
    if (S.off || PD.state === 'loading' || ui) return;
    var stage = PD.seller.stage();
    var c = (D.chapters || []).filter(function (x) {
      var a = x.auto; if (!a || a.page !== page || isDone(x.id) || S.snooze[x.id] === sid()) return false;
      if (x.stage && x.stage.indexOf(stage) < 0) return false;
      if (a.param && !PD.q.get(a.param)) return false;
      if (a.when === 'won' && !wonShowing()) return false;
      return a.always || !sess('pd-tour-auto');
    })[0];
    if (!c) return;
    var calmSince = Date.now(), tries = 0;
    var poke = function () { calmSince = Date.now(); };
    ['scroll', 'pointerdown', 'keydown'].forEach(function (ev) { addEventListener(ev, poke, { passive: true, capture: true }); });
    (function check() {
      if (ui) return done();
      if (Date.now() - calmSince < 1200 || busyPage()) { if (++tries > 60) return done(); return setTimeout(check, 250); }
      done(); if (!c.auto.always) sess('pd-tour-auto', c.id);
      start(c.id, 'auto', 0);
    })();
    function done() { ['scroll', 'pointerdown', 'keydown'].forEach(function (ev) { removeEventListener(ev, poke, { capture: true }); }); }
  }

  /* help page (s-help-01): the «تور با پاندا» list (replay + ✓) and the automatic on/off switch */
  function helpList() {
    if (page !== 's-help-01' || document.getElementById('tour-help')) return;
    var anchor = document.querySelector('main .sec-label[data-sec]'); if (!anchor) return;
    var h = document.createElement('h2'); h.className = 'sec-label'; h.textContent = 'تور با پاندا';
    var box = document.createElement('div'); box.className = 'glass list'; box.id = 'tour-help';
    box.innerHTML = (D.chapters || []).filter(function (c) { return c.help !== false && c.entry; }).map(function (c) {
      var href = c.entry + (c.entry.indexOf('?') < 0 ? '?' : '&') + 'tour=' + c.id;
      return '<a class="li" href="' + PD.from(href) + '" data-tour="' + c.id + '"><span class="icon-chip' + (isDone(c.id) ? ' mint' : '') + '">' + PD.svg(isDone(c.id) ? 'check' : 'play') + '</span>' +
        '<span class="grow"><span class="t">' + c.title + '</span><br><span class="d">' + (isDone(c.id) ? 'دیده شده · دوباره ببین' : 'قدم‌به‌قدم با پاندا') + '</span></span>' + PD.svg('chev', 'chev ic-18') + '</a>';
    }).join('') +
      '<button class="li" type="button" id="tour-auto" aria-pressed="' + !S.off + '"><span class="icon-chip">' + PD.svg('spark') + '</span><span class="grow"><span class="t">راهنمای خودکار پاندا</span><br><span class="d" id="tour-auto-d"></span></span></button>';
    anchor.parentNode.insertBefore(h, anchor); anchor.parentNode.insertBefore(box, anchor);
    var b = document.getElementById('tour-auto'), d = document.getElementById('tour-auto-d');
    var paint = function () { b.setAttribute('aria-pressed', String(!S.off)); d.textContent = S.off ? 'خاموش؛ بزن تا دوباره روشن بشه' : 'روشن؛ بزن تا دیگه خودکار نشون نده'; };
    paint();
    b.addEventListener('click', function () { S.off = !S.off; save(); track(S.off ? 'tour_off' : 'tour_on', { via: 'help' }); paint(); });
  }

  /* ------------------------------------------------------------------ boot */
  function boot() {
    if (PD.q.get('shot') || PD.q.get('mini') || page === 'out-instagram') return;      // Instagram's own page: the flow waits for the return
    S = load(); sync(); helpList();
    var q = PD.q.get('tour');
    if (q) {
      try { var u = new URL(location.href); u.searchParams.delete('tour'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); } catch (e) {}
      if (q === 'off') { S.off = true; save(); track('tour_off', { via: 'url' }); }
      else { var p = q.split('.'), id = p[0] === '1' ? 'hello' : p[0]; if (ch(id)) { var stp = p[1] != null ? +p[1] : 0; if (S.run && S.run.ch === id && p[1] == null && S.run.step < ch(id).steps.length && ch(id).steps[S.run.step] && ch(id).steps[S.run.step].page === page) stp = S.run.step; return start(id, 'url', stp); } }
    }
    if (S.next && S.next.page === page && Date.now() - S.next.at < STALE) { var n = S.next.ch; S.next = null; save(); return start(n, 'cta', 0); }
    var r = S.run, c = r && ch(r.ch);
    if (c) {
      var fresh = Date.now() - r.at < STALE, n2 = c.steps.length;
      if (r.step >= n2) {                                                               // closing card pending
        var dp = (c.done && c.done.page) || r.go || page;
        if (dp === page && factDone(c)) return start(c.id, 'resume', n2);
      } else {
        var s = c.steps[r.step];
        if (r.go === page && s && s.page === page && fresh) return start(c.id, 'resume', r.step);   // the expected next page: same flow
        if (s && s.page === page) return offerResume(c, r.step);
        var b = r.back != null && c.steps[r.back];
        if (b && b.page === page) return offerResume(c, r.back);
      }
    }
    auto();
  }

  document.addEventListener('pd:milestone', onMilestone);
  document.addEventListener('click', function (e) { if (ui && e.target.closest && e.target.closest('.tr-story')) { e.preventDefault(); openStory(); } });
  addEventListener('pageswap', function () { if (ui) teardown(); });
  addEventListener('pagehide', function () { if (ui) teardown(); });
  addEventListener('pageshow', function (e) { if (e.persisted) boot(); });              // back/forward cache

  PD.tour = { start: start, close: function () { close(true); }, auto: auto, track: track,
    state: function () { return JSON.parse(JSON.stringify(S)); },
    reset: function () { S = blank(); save(); try { sessionStorage.removeItem('pd-tour-auto'); } catch (e) {} } };

  // app.js loads this file after pd-ready has fired; the maze and the page scripts have run by then
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
