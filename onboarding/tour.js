/* Parda panda onboarding tour engine (redesign v2, 2026-12-14). Skill: mascot-onboarding. Data/copy: onboarding/tours-data.js.
   Loaded by app.js on every screen (after pd-ready), together with tour.css. Needs app.js (PD, PD.seller) and, only when a
   chapter runs, the mascot kit (mascot/parda-mascot.js, PardaMascot v3 «orb», loaded on demand).

   What it does
   - Short chapters (2–4 steps), one per maze step. A step rings a REAL element on a ~45% ink dim (one SVG path with a rounded
     hole, Driver.js technique); taps go through the hole to the real control, which advances the step (click / input / show /
     route / the real milestone). Orientation steps have «بعدی».
   - Owner rule 2026-12-15: the bubble never holds a button that duplicates the real control. A step or closing card that
     rings a real control = text only (the seller taps the ringed element); an informational step or card (advance 'next',
     no target, a ringed area that is not a control) = ONE button «بعدی» / «فهمیدم» (the won card: its cta label).
   - The panda: on the home it flies out of the chat-box slot #hb-ps (the box panda is held and hidden, PD.homePanda.api.hold)
     and back at the end; on other pages the tour makes its own kit v3 actor that drops in from the top edge and leaves upwards.
     During a step the panda and its speech bubble sit right next to the ringed target (2026-12-15, see place()) and it looks at it.
   - A chapter ends with the real milestone (PD.seller.done(id) → pd:milestone, see app.js). Its closing card offers the next
     chapter; the maze button opens the step page with ?tour=<id>.
   - State in localStorage «pd-tour» (survives navigation, reload, bfcache):
       { v:1, run:{ch, step, at, go?, back?}, done:[ids], snooze:{ch: sessionId}, off:bool, next:{ch, page, at}? }
       run.step = index of the step to show (steps.length = the closing card); run.go = the page the flow expects next
       (a route step or a milestone that navigates) → that page resumes by itself; any other way back offers «ادامه بدیم؟».
   - Rules: at most one automatic chapter per session (sessionStorage pd-tour-auto; the celebration is exempt), never while
     typing, with a sheet or story open, or while the box panda is mid-act. Dismiss (no «بعداً» button since 2026-12-15):
     Esc / Android back (CloseWatcher) / a tap on the dim = snooze the chapter for this session (on a step the first dim tap
     only nudges + shows a hint, a second within 3 s snoozes; a closing card or the resume offer closes on the first tap).
     Turning the automatic tour off lives only in the help page switch (and ?tour=off). Replay: help page or ?tour=<id>.
   - 2026-12-15 tour QA (CHANGELOG T1–T22): hello stops once any other chapter starts or the page is connected (chapter.fact);
     one automatic slot per session SHARED with plans/plan-moments.js (a chapter wins; PD.tour.visit()); dismissed twice =
     no longer automatic (S.dismiss); a closing card chains only into an undone chapter of the current stage (canChain);
     resume offers only for fresh runs past step 0 whose chapter still fits; a reload continues quietly; a missing target
     rewinds to the step that opens it (prevOf/rewind, branch aware); step.allow = extra holes; help lists current + past only.
   - 2026-12-15 QA leftovers: the bubble never covers the ring or a small allow control (keepOut); the tour is the top surface of
     the page coordinator PD.slot (plans/plan-moments.js): build = take, teardown = give, a due automatic chapter = want.
   - URL: ?tour=<id>[.<step>] starts a chapter (QA, help links, maze button), ?tour=off = off. The param is removed after reading.
   - Reduced motion / ?shot: no flight, hop, pulse or smooth scroll (fades only). ?shot and ?mini (story previews) never run a tour.
   - a11y: the bubble is a non-modal dialog, focus moves to it (not while the seller types), aria-live announces «قدم x از y»,
     Tab cycles bubble ↔ target, Esc = snooze, focus returns at the end; the target gets aria-describedby → the bubble text.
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
  var navE = (window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
  var reduce = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !!PD.q.get('shot');
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* ------------------------------------------------------------------ state */
  function blank() { return { v: 1, run: null, done: [], snooze: {}, dismiss: {}, off: false, next: null }; }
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
  /* 2026-12-15 tour QA fixes (T1–T22, CHANGELOG): helpers */
  function txt(x) { return typeof x === 'function' ? x() : x; }                    // say may depend on facts (data: say: function)
  function fits(c) { return !c.stage || c.stage.indexOf(PD.seller.stage()) > -1; }  // the chapter belongs to the seller's stage
  function seen(c) { return isDone(c.id) || (c.milestone && factDone(c)) || (c.fact && !!PD.seller.facts()[c.fact]); }
  /* T5: a closing card / CTA chains only into a chapter that is not done yet and fits the stage (never re-teaches, never jumps ahead) */
  function canChain(id) { var c = ch(id); return !!c && !seen(c) && fits(c); }
  /* T7: the step before j in the flow (branch aware: the step whose advance.branch leads to j, else j-1 unless that ends a branch) */
  function prevOf(c, j) {
    var id = c.steps[j] && c.steps[j].id;
    for (var k = 0; k < c.steps.length; k++) { var b = c.steps[k].advance && c.steps[k].advance.branch; if (b && b.some(function (x) { return x[1] === id; })) return k; }
    var p = c.steps[j - 1]; return p && !p.end && !(p.advance && p.advance.branch) ? j - 1 : -1;
  }
  /* 2026-12-16 full QA (Q36): «قدم x از y» counts only the steps of the current branch (path from step 0 to i via prevOf, then
     forward until the next branch starts; before the pick, through the first branch) */
  /* 2026-12-17 add-product QA (m9): a skippable step of THIS page whose target is not in the page at all (ig-connect / hs when already
     connected) is not counted, so the numbers never jump (۳ → ۵). 2026-12-17 removed own-site & Mixin routes (owner): every
     branch now has its own steps, none shared. */
  /* 2026-12-18 final review (#51): ...but a step the seller already SAW in this run (S.seen, e.g. «تو هم‌سلام وصلش کن» before s-sync-02) still
     counts when its target is gone afterwards (the counter repeated «۴» and the total dropped from ۶ to ۵) */
  function gone(x, c) { return !!x && x.onMissing === 'skip' && x.page === page && !!x.target && !document.querySelector(x.target) && !(c && (S.seen || []).indexOf(c.id + ':' + x.id) > -1); }
  function pathCount(c, i) {
    var tgtOf = {}; c.steps.forEach(function (x) { (x.advance && x.advance.branch || []).forEach(function (b) { tgtOf[b[1]] = 1; }); });
    var back = 0, k = i, g = 0; while (k > -1 && g++ < 50) { if (k === i || !gone(c.steps[k], c)) back++; k = prevOf(c, k); }
    var j = i, fw = 0; g = 0;
    while (g++ < 50) {
      var x = c.steps[j]; if (!x || x.end) break;
      var br = x.advance && x.advance.branch, nj = -1;
      if (br) c.steps.forEach(function (y, m) { if (y.id === br[0][1]) nj = m; }); else if (j + 1 < c.steps.length && !tgtOf[c.steps[j + 1].id]) nj = j + 1;
      if (nj < 0) break; j = nj; if (!gone(c.steps[j], c)) fw++;
    }
    return { i: back - 1, n: back + fw };
  }
  function realStep(s) { return !!s && !!s.target && s.advance && s.advance !== 'next'; }
  /* T7: a real-control step whose target is not on screen now (closed sheet after a reload) rewinds to the step that opens it */
  function rewind(c, i) {
    var j = i;
    while (j > -1 && c.steps[j] && c.steps[j].page === page && c.steps[j].target && !pick(c.steps[j].target)) { var k = prevOf(c, j); if (k < 0 || c.steps[k].page !== page) break; j = k; }
    return j > -1 ? j : i;
  }
  /* 2026-12-16 full QA (Q03): a resumed run never starts past an earlier input step of this page whose field is empty now
     (a reload empties the product form: back to «اسمش رو بنویس» instead of a save that fails) */
  function unfilled(c, i) {
    var best = i, k = prevOf(c, i), g = 0;
    while (k > -1 && g++ < 50) {
      var x = c.steps[k];
      if (x.page === page && x.advance && x.advance.input) { var f = document.querySelector(x.advance.input); if (f && 'value' in f && !String(f.value).trim()) best = k; }
      k = prevOf(c, k);
    }
    return best;
  }
  var visited = false;                                                                // T4: a chapter / resume offer ran (or is due) in this page visit

  function track(name, props) {
    var e = Object.assign({ ev: name, page: page, stage: PD.seller.stage(), t: Date.now() }, props || {});
    (window.PD_EVENTS = window.PD_EVENTS || []).push(e);
    if (window.console && console.debug) console.debug('[tour]', name, e);
  }

  /* chapters whose milestone happened without the tour count as done (an established shop never gets the pre-sale tour) */
  /* 2026-12-15 (T1/T12): chapter.fact counts too (hello once the page is connected, order once the first order came); a run
     blocks it only while fresh (T6: a stale run no longer keeps a chapter undone forever) */
  function sync() {
    (D.chapters || []).forEach(function (c) {
      var f = c.milestone || c.fact, live = S.run && S.run.ch === c.id && Date.now() - S.run.at < STALE;
      if (f && PD.seller.facts()[f] && !isDone(c.id) && !live) markDone(c.id);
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
    return typing() || !!document.querySelector('.sheet.is-open') || html.classList.contains('gs-open') || html.classList.contains('cx-open') ||   // cx-open: the chat popup
      !!document.querySelector('.cp-host.cp-wall');                                      // the box panda is mid wall/box act
  }
  function homePanda() { var H = PD.homePanda; return H && H.host && H.host.isConnected ? H : null; }
  function kit() {
    if (window.PardaMascot) return Promise.resolve();
    return new Promise(function (res) { var s = document.createElement('script'); s.src = (window.PD_BASE || '../') + KIT; s.onload = s.onerror = function () { res(); }; document.head.appendChild(s); });
  }

  /* ------------------------------------------------------------------ UI */
  var ui = null, actor = null, entered = false, cur = null, idx = 0, st = null, tgt = null, token = 0, offs = [], stepOffs = [];
  var revealAt = 0, lastFocus = null, t0 = 0, raf = 0, lastRect = '', guardT = 0, paused = false, card = null, hop = false, cw = null, dimAt = 0, hintT = 0;
  function on(t, ev, fn, o, list) { t.addEventListener(ev, fn, o); (list || offs).push(function () { t.removeEventListener(ev, fn, o); }); }
  function $(s) { return ui && ui.querySelector(s); }

  function build() {
    ui = document.createElement('div'); ui.className = 'tr no-dim tr-wait'; ui.setAttribute('dir', 'rtl');   // T22: nothing shows before the first reveal
    ui.innerHTML =
      '<svg class="tr-ov" aria-hidden="true"><path fill-rule="evenodd"/></svg>' +
      '<div class="tr-block" aria-hidden="true" hidden></div>' +
      '<div class="tr-ring" aria-hidden="true" hidden></div>' +
      '<div class="tr-ps" aria-hidden="true" style="visibility:hidden"><div class="tr-pm"></div></div>' +   // T22: not at (0,0) before its first spot
      '<div class="tr-dock" role="dialog" aria-modal="false" aria-labelledby="tr-say" data-side="free">' +
        '<div class="tr-bub" tabindex="-1">' +
          '<p class="tr-say" id="tr-say"></p>' +
          '<div class="tr-meta"><span class="tr-dots" aria-hidden="true"></span><span class="tr-count"></span></div>' +
          '<p class="tr-hint" hidden>یه بار دیگه بیرون رو بزنی، فعلاً می‌رم.</p>' +
          '<div class="tr-act"><button class="tr-next" type="button">بعدی</button></div>' +
        '</div>' +
      '</div>' +
      '<p class="tr-sr" aria-live="polite"></p><i class="tr-sa" aria-hidden="true"></i>';
    document.body.appendChild(ui);
    actor = new PardaMascot($('.tr-pm'), { size: 64, followPointer: false, clickWave: false, x: 0 });
    entered = false;
    $('.tr-ov').addEventListener('click', dimTap);                                       // a tap on the dim = «not now» (dimTap)
    // 2026-12-16 full QA (Q05): a second tap of a double tap (within 500 ms of a new bubble / card) is ignored, so «بعدی» moves one step
    ui.addEventListener('click', function (e) { if (Date.now() - revealAt < 500 && e.target.closest && e.target.closest('.tr-next')) { e.stopPropagation(); e.preventDefault(); } }, true);
    on(window, 'keydown', escTyping, true);                                             // T17: Esc in a field only leaves the field (before app.js closes the sheet)
    $('.tr-block').addEventListener('click', function () { if (actor) actor.play('jump'); });   // the ringed area of a «بعدی» step: nudge
    // Android back / Esc as a close request (Chrome CloseWatcher, no fake history entry); Esc also via keys()
    if (window.CloseWatcher) { try { cw = new CloseWatcher(); cw.onclose = function () { cw = null; if (ui && !closing) later(); }; } catch (e) { cw = null; } }
    on(document, 'keydown', keys);
    on(window, 'resize', place);
    if (window.visualViewport) { on(visualViewport, 'resize', place); on(visualViewport, 'scroll', place); }   // keyboard: the free zone shrinks
    html.classList.add('tr-on');
    if (PD.slot) PD.slot.take('tour');                                                  // shared automatic slot (plans/plan-moments.js PD.slot)
    loop();
    guardT = setInterval(guard, 300);
  }

  /* hole path: outer rect + rounded inner rect, fill-rule evenodd (taps pass through the unpainted hole) */
  function holePath(r, pad, rad) {
    var w = innerWidth, h = innerHeight, x = r.left - pad, y = r.top - pad, W = r.width + pad * 2, H = r.height + pad * 2, k = Math.min(rad, W / 2, H / 2);
    return 'M0,0H' + w + 'V' + h + 'H0Z M' + (x + k) + ',' + y + 'h' + (W - 2 * k) + 'a' + k + ',' + k + ' 0 0 1 ' + k + ',' + k + 'v' + (H - 2 * k) +
      'a' + k + ',' + k + ' 0 0 1 -' + k + ',' + k + 'h-' + (W - 2 * k) + 'a' + k + ',' + k + ' 0 0 1 -' + k + ',-' + k + 'v-' + (H - 2 * k) + 'a' + k + ',' + k + ' 0 0 1 ' + k + ',-' + k + 'z';
  }
  /* 2026-12-15 owner: panda + bubble sit RIGHT NEXT TO the ringed target (the old «edge dock» made the seller look at the top
     while the ring was at the bottom). Geometry (all in viewport px):
     - free zone B = the visible area (visualViewport, so an open keyboard counts) minus safe areas, minus a fixed/sticky top bar
       and minus the N2 nav / a sticky page dock at the bottom (not while a sheet is open: its scrim covers them anyway);
     - the bubble goes directly below or above the ring (GAP from the ring), on the side with room; input steps and targets
       inside a sheet prefer above (the keyboard / the sheet's own button sit below); spot.placement 'above' | 'below' forces
       a side when it fits;
     - it spans the 390 app column (16px gutters) minus the panda column PW on the left; the panda stands in that column
       (beside the bubble, never under it), level with the bubble edge nearest the target, and looks at the target;
       a comic speech tail on the bubble's left edge points at the panda's mouth, so the words read as the panda's;
     - no target (free step, resume offer, card without target) = bubble in the middle of the free zone, a bit above centre;
     - if neither side fits (very tall target on a short screen) show() first scrolls the page so ring + bubble fit; a target in
       a fixed layer (nav, dock, sheet, top bar) is never scrolled. Last resort: the bubble is clamped inside the free zone. */
  var GAP = 14, PW = 70;                                                                // panda 64px at col+12 → 6px air, the tail lives there
  function appCol() { var a = document.querySelector('.app'), r = a ? a.getBoundingClientRect() : null; return r && r.width ? { l: r.left, r: r.right } : { l: 0, r: innerWidth }; }
  function safe() { var p = $('.tr-sa'), cs = p ? getComputedStyle(p) : null; return cs ? { t: parseFloat(cs.paddingTop) || 0, b: parseFloat(cs.paddingBottom) || 0 } : { t: 0, b: 0 }; }
  function zone() {
    var vv = window.visualViewport, sa = safe();
    var t = (vv ? vv.offsetTop : 0) + sa.t + 8, b = (vv ? vv.offsetTop + vv.height : innerHeight) - 8;
    if (b >= innerHeight - 9) b = innerHeight - sa.b - 8;
    if (!document.querySelector('.sheet.is-open')) {
      document.querySelectorAll('.topbar, .app > header').forEach(function (x) {
        var p = getComputedStyle(x).position; if (p !== 'fixed' && p !== 'sticky') return;
        var r = x.getBoundingClientRect(); if (r.height && r.top <= 4 && r.bottom > 0) t = Math.max(t, r.bottom + 8);
      });
      ['.nav-wrap', '.app > .dock', 'footer.dock', 'main + .dock'].forEach(function (s) {
        var x = document.querySelector(s); if (!x) return; var r = x.getBoundingClientRect();
        if (r.height && r.bottom >= innerHeight - 30 && r.top < b + 8) b = Math.min(b, r.top - 8);
      });
    }
    return { t: t, b: b };
  }
  function sideFor(spot, ring, hb, B) {
    var up = ring.t - GAP - hb >= B.t, down = ring.b + GAP + hb <= B.b;
    var want = spot.placement === 'top' || spot.placement === 'above' ? 'above' : spot.placement === 'bottom' || spot.placement === 'below' ? 'below' :
      (spot.advance && spot.advance.input) || inSheet(tgt) ? 'above' : 'below';             // keyboard / the rest of a sheet open below
    if (want === 'above' ? up : down) return want;
    if (want === 'above' ? down : up) return want === 'above' ? 'below' : 'above';
    return (ring.t - B.t) > (B.b - ring.b) ? 'above' : 'below';                          // neither fits: the roomier side, clamped
  }
  /* T8 leftover: keep-out rects of a step (viewport px, clipped to the free zone): all = ring + every visible allow element;
     hard = only the small ones (ring / control height <= 40% of the zone), which must never be covered; + the open sheet that
     holds the target (its title and text) */
  function keepOut(spot, R, B) {
    var zh = B.b - B.t, ring = { l: R.l, r: R.rt, t: R.t, b: R.b }, all = [ring], hard = R.b - R.t <= zh * 0.4 ? [ring] : [];
    if (spot.allow) document.querySelectorAll(spot.allow).forEach(function (x) {
      if (!visible(x) || x === R.el || x.contains(R.el)) return;
      var a = x.getBoundingClientRect(), k = { l: a.left - 4, r: a.right + 4, t: Math.max(a.top - 4, B.t), b: Math.min(a.bottom + 4, B.b) };
      if (k.b - k.t < 8) return;                                                        // off screen or under a fixed bar
      all.push(k); if (a.height <= zh * 0.4) hard.push(k);
    });
    // owner 2026-12-15: a target inside a sheet (the VPN sheet «ادامه») = the bubble never lies on the sheet's own title / text;
    // a sheet up to 60% of the zone is a hard keep-out, so the bubble stands above it over the scrim
    var sh = R.el && R.el.closest('.sheet.is-open');
    if (sh) { var s = sh.getBoundingClientRect(), sk = { l: s.left, r: s.right, t: Math.max(s.top, B.t), b: Math.min(s.bottom, B.b) }; all.push(sk); if (s.height <= zh * 0.6) hard.push(sk); }
    return { all: all, hard: hard };
  }
  function spotRect(spot) {
    var el = tgt && tgt.isConnected ? tgt : null, r = el ? el.getBoundingClientRect() : null;
    if (!r || !r.width || !r.height) return null;
    var pad = spot.padding == null ? 8 : spot.padding;
    return { el: el, r: r, pad: pad, t: r.top - pad, b: r.bottom + pad, l: r.left - pad, rt: r.right + pad };
  }

  /* position everything for the current step (called on show, resize, scroll and every frame the target moves) */
  function place() {
    if (!ui) return;
    var spot = card ? card.step : st; if (!spot) return;
    var R = spotRect(spot), r = R && R.r, el = R && R.el;
    var pad = R ? R.pad : 8, rad = spot.radius == null ? 16 : spot.radius;
    // the bubble: width first (its height depends on it), then the side next to the target
    var dock = $('.tr-dock'), bub = $('.tr-bub'), col = appCol(), B = zone();
    var bl = col.l + 16 + PW, w = Math.max(200, col.r - 16 - bl);
    dock.style.left = bl + 'px'; dock.style.width = w + 'px';
    var hb = bub.offsetHeight || 120, side = 'free', y;
    if (R) {
      side = sideFor(spot, R, hb, B);
      y = side === 'below' ? R.b + GAP : R.t - GAP - hb;
    } else y = B.t + Math.max(0, (B.b - B.t - hb) * 0.42);
    y = Math.max(B.t, Math.min(y, B.b - hb));
    // 2026-12-15 (T8 leftover): every control the step invites stays uncovered. The ring and the step's allow elements are
    // keep-out zones for bubble + panda; if the spot above hits one, the nearest y in the free zone that hits none wins. Pass 1
    // avoids all of them; pass 2 (a huge ring or a big allow area such as the post grid fills the zone, or pass 1 lands more
    // than 120px away from the spot) only the small ones
    // (ring and controls up to 40% of the zone height, e.g. «انتخاب همه» under ig-go / bs-go). Nothing free: the old spot.
    if (R) {
      var ko = keepOut(spot, R, B), xl = col.l + 12, xr = col.r - 16;
      var hits = function (yy, list) { return list.some(function (k) { return k.r > xl && k.l < xr && k.t < yy + hb + 8 && k.b > yy - 8; }); };
      if (hits(y, ko.all)) {
        var near = function (list) { var bst = null; for (var yy = Math.ceil(B.t); yy <= B.b - hb; yy += 2) if (!hits(yy, list) && (bst == null || Math.abs(yy - y) < Math.abs(bst - y))) bst = yy; return bst; };
        var best = near(ko.all);
        if (best == null || Math.abs(best - y) > 120) { var b2 = near(ko.hard); if (b2 != null) best = b2; }   // stay next to the target (owner: no bubble far away at the top)
        if (best != null) { y = best; side = y >= R.b ? 'below' : y + hb <= R.t ? 'above' : side; }
      }
    }
    dock.style.top = Math.round(y) + 'px';
    dock.dataset.side = side;
    // the panda: in its own column left of the bubble (never under it), level with the bubble edge that faces the target
    var px = col.l + 12, py = side === 'below' ? y - 2 : side === 'above' ? y + hb - 58 : y + hb - 60;
    py = Math.round(Math.max(B.t - 6, Math.min(py, B.b - 54)));
    // speech tail on the bubble's left edge, at the panda's mouth (owner 2026-12-15: the words must come out of the panda)
    dock.style.setProperty('--tr-ty', Math.round(Math.max(18, Math.min(hb - 18, py + 30 - y))) + 'px');
    if (ui.classList.contains('tr-wait')) return;                                       // measuring only (show() before the reveal)
    // inside a sheet its own scrim already dims; a free bubble (no target) dims the whole page so a tap outside = «not now»
    var dim = r ? !inSheet(el) : !document.querySelector('.sheet.is-open');
    ui.classList.toggle('no-dim', !dim);
    var ring = $('.tr-ring'), block = $('.tr-block');
    if (r) {
      var dpath = holePath(r, pad, rad);
      if (spot.allow) {                                                                 // T8: extra holes (no ring), e.g. the post grid under «افزودن»
        var R0 = function (a, p) { return { left: a.left - p, top: a.top - p, right: a.right + p, bottom: a.bottom + p }; };
        var holes = [R0(r, pad)];
        // evenodd: overlapping holes would paint again, so each extra hole is trimmed to its largest piece outside the others
        var trim = function (a, b) {
          if (a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom) return a;
          var c = [{ left: a.left, right: a.right, top: a.top, bottom: b.top }, { left: a.left, right: a.right, top: b.bottom, bottom: a.bottom },
            { left: a.left, right: b.left, top: a.top, bottom: a.bottom }, { left: b.right, right: a.right, top: a.top, bottom: a.bottom }];
          c.sort(function (m, n) { return (n.right - n.left) * (n.bottom - n.top) - (m.right - m.left) * (m.bottom - m.top); });
          return c[0].right - c[0].left > 10 && c[0].bottom - c[0].top > 10 ? c[0] : null;
        };
        document.querySelectorAll(spot.allow).forEach(function (x) {
          if (!visible(x) || x === el || x.contains(el)) return;
          var a = R0(x.getBoundingClientRect(), 4); a.top = Math.max(a.top, 0); a.bottom = Math.min(a.bottom, innerHeight);
          for (var k = 0; a && k < holes.length; k++) a = trim(a, holes[k]);
          if (!a) return; holes.push(a);
          dpath += ' ' + holePath({ left: a.left, top: a.top, width: a.right - a.left, height: a.bottom - a.top }, 0, 12).replace(/^M0,0H[^Z]*Z /, '');
        });
      }
      $('.tr-ov path').setAttribute('d', dpath);
      ring.hidden = false;
      ring.style.cssText = 'left:' + (r.left - pad) + 'px;top:' + (r.top - pad) + 'px;width:' + (r.width + pad * 2) + 'px;height:' + (r.height + pad * 2) + 'px;border-radius:' + (rad + 2) + 'px';
      block.hidden = spot.allowTarget !== false && !(spot.advance === 'next' && spot.allowTarget !== true);
      block.style.cssText = ring.style.cssText;
    } else { $('.tr-ov path').setAttribute('d', 'M0,0H' + innerWidth + 'V' + innerHeight + 'H0Z'); ring.hidden = true; block.hidden = true; }
    moveActor(px, py);
    if (r && actor) actor.lookAt(r.left + r.width / 2, r.top + r.height / 2);
  }
  /* before a step shows: scroll the page so the ring and the bubble both fit in the free zone (never for fixed layers) */
  async function makeRoom(spot, my) {
    var R = spotRect(spot); if (!R || inFixed(R.el)) return;
    var B = zone(), hb = $('.tr-bub').offsetHeight || 120, need = hb + GAP;
    // T8 leftover: the small controls the step also invites (allow) come into view with the ring when ring + them + bubble fit
    if (spot.allow) document.querySelectorAll(spot.allow).forEach(function (x) {
      if (!visible(x) || x === R.el || x.contains(R.el) || inFixed(x)) return;
      var a = x.getBoundingClientRect(); if (a.height > (B.b - B.t) * 0.4) return;
      var t = Math.min(R.t, a.top - 4), b = Math.max(R.b, a.bottom + 4);
      if (b - t + need <= B.b - B.t) R = Object.assign({}, R, { t: t, b: b });
    });
    var inView = R.t >= B.t && R.b <= B.b;
    if (inView && (R.t - need >= B.t || R.b + need <= B.b)) return;
    var above = sideFor(spot, { t: -1e5, b: 1e5 }, 0, { t: -1e6, b: 1e6 }) === 'above';  // the preferred side, room ignored
    var zh = B.b - B.t, grp = R.b - R.t + need;
    if (grp > zh) above = true;                                                         // Q06: a tall target (import grid) = bubble above its first row, not on it
    var want = grp <= zh ? B.t + (zh - grp) / 2 + (above ? need : 0) : B.t + (above ? need : 0);
    var dy = R.t - want; if (Math.abs(dy) < 2) return;
    window.scrollBy({ top: dy, behavior: reduce ? 'instant' : 'smooth' });
    if (reduce) return;
    await new Promise(function (res) { var d = false, f = function () { if (!d) { d = true; removeEventListener('scrollend', f); res(); } }; addEventListener('scrollend', f); setTimeout(f, 550); });
  }
  /* 2026-12-18 final review (#50): a reload mid-chapter: the browser restored the old scroll position after makeRoom() had run, so the
     ringed field sat above the screen with the page fully dimmed. Once the page has loaded (and 700 ms later), a ring that is fully
     off screen is scrolled back into view the same way. */
  function refit(s, my) {
    var f = function () { if (my !== token || st !== s || !tgt) return; var r = tgt.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) makeRoom(s, my).then(function () { lastRect = ''; place(); }); };
    if (document.readyState !== 'complete') addEventListener('load', function () { setTimeout(f, 80); }, { once: true });
    setTimeout(f, 700);
  }
  /* follow the target every frame while a step shows (sheets slide in with transforms, which no observer reports) */
  function loop() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function tick() {
      if (!ui) return;
      // the bubble's own height counts too (late web font, wrapped CTA label): it decides the side and the tail
      if (!paused && (st || card) && !ui.classList.contains('tr-wait')) { var r = tgt ? tgt.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 }, bb = $('.tr-bub'), k = [r.left, r.top, r.width, r.height, innerWidth, innerHeight, bb ? bb.offsetHeight : 0, scrollY].map(Math.round).join(); if (k !== lastRect) { lastRect = k; place(); } }   // scrollY: the allow holes move with the page
      raf = requestAnimationFrame(tick);
    });
  }

  /* ---- the actor: entrance (from the box slot or the top edge), hops between docks, exit ---- */
  function moveActor(x, y) {
    var ps = $('.tr-ps'); if (!ps) return;
    var ox = parseFloat(ps.style.left), oy = parseFloat(ps.style.top);
    ps.style.left = x + 'px'; ps.style.top = y + 'px';
    if (!entered) { entered = true; ps.style.visibility = ''; return enter(ps, x, y); }
    if (!hop || reduce || isNaN(ox) || (Math.abs(ox - x) < 3 && Math.abs(oy - y) < 3)) return;   // following a scroll: no hop
    hop = false;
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
    o.say = txt(o.say);
    $('.tr-say').textContent = o.say || '';
    var n = o.total || 0;
    $('.tr-dots').innerHTML = n > 1 ? Array.apply(null, Array(n)).map(function (_, k) { return '<i' + (k === o.i ? ' class="on"' : k < o.i ? ' class="was"' : '') + '></i>'; }).join('') : '';
    $('.tr-count').textContent = n > 1 ? PD.fa(o.i + 1) + ' از ' + PD.fa(n) : '';
    var nx = $('.tr-next'); nx.hidden = !o.next; nx.textContent = o.next || '';        // the only button there is (informational only)
    dimAt = 0; clearTimeout(hintT); $('.tr-hint').hidden = true;
    $('.tr-sr').textContent = (n > 1 ? 'قدم ' + PD.fa(o.i + 1) + ' از ' + PD.fa(n) + ': ' : '') + (o.say || '');
    if (o.hold) return;                                                                 // content only: show() measures, scrolls, then reveals
    reveal();
  }
  function reveal() {
    var b = $('.tr-bub');
    ui.classList.remove('tr-wait'); paused = false; ui.classList.remove('tr-paused'); hop = true; revealAt = Date.now();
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
    visited = true;
    // T1 (owner question, recommended option a): hello is only for a seller who has not started anything: any other pre-sale
    // chapter that starts marks it done. T4: a chapter that is not a replay also takes this session's automatic slot (shared with
    // plans/plan-moments.js), except the celebration and the plan chapter (the seller's own action).
    if (id !== 'hello' && c.stage && c.stage.indexOf('live') < 0) markDone('hello');
    if (!c.auto || !c.auto.always) { if (id !== 'plan' && !seen(c)) sess('pd-tour-auto', id); }
    if (!ui) { lastFocus = document.activeElement; holdBox(true); await kit(); if (!window.PardaMascot) { holdBox(false); return; } build(); }
    clearStep(); card = null; cur = c; S.next = null; save();
    track(trigger === 'resume' ? 'tour_resume' : (isDone(id) && trigger !== 'auto') ? 'tour_replay' : 'tour_chapter_start', { ch: id, trigger: trigger });
    if (i == null || isNaN(i)) i = 0;
    if (!i) { S.seen = (S.seen || []).filter(function (k) { return k.indexOf(id + ':') !== 0; }); save(); }   // #51: a new run of the chapter counts afresh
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
    // 2026-12-17 add-product QA (m8): a skippable step whose target is not in the page at all (app.js removed its data-show block: the page
    // is already connected) is skipped at once instead of waiting 3 s for an element that cannot come
    if (s.onMissing === 'skip' && s.target && !document.querySelector(s.target)) { track('tour_target_missing', { ch: cur.id, step: s.id, fast: true }); return show(i + 1); }
    var el = await waitFor(s.target, s.wait || 3000); if (my !== token) return;
    if (s.target && !el) {
      track('tour_target_missing', { ch: cur.id, step: s.id });
      if (s.onMissing === 'skip') return show(i + 1);
      // T7: a real-control step without its target (sheet closed, reload) goes back to the step that opens it
      var rw = rewind(cur, i); if (rw !== i && pick(cur.steps[rw].target)) return show(rw);
    }
    st = s; tgt = el; lastRect = '';
    if (el) { var sk = cur.id + ':' + s.id; S.seen = S.seen || []; if (S.seen.indexOf(sk) < 0) { S.seen.push(sk); save(); } }   // #51
    // owner 2026-12-15: a real target to tap = no button at all; informational ('next') = «بعدی» («فهمیدم» on the last step or
    // a branch end); T7: a real-control step whose target is missing = «فهمیدم», which closes (never walks into another branch)
    var adv = s.advance, orphan = !el && realStep(s), last = i === cur.steps.length - 1 || !!s.end;
    var nextLbl = orphan ? 'فهمیدم' : adv === 'next' || !el ? (last ? 'فهمیدم' : 'بعدی') : '';
    var pc = pathCount(cur, i);                                                         // Q36: count of the branch the seller is on
    bubble({ hold: true, say: s.say, i: pc.i, total: pc.n, next: nextLbl });
    place(); await makeRoom(s, my); if (my !== token) return;                           // ring + bubble must both fit next to each other
    reveal(); lastRect = '';
    describe(el); place(); pose(s.pose); arm(s, el, my); t0 = Date.now();
    if (s.swipe) swipeHint(s.swipe, my);
    refit(s, my);
    if (orphan) $('.tr-next').onclick = function () { S.run = null; save(); close(true); };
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
    // 2026-12-17 removed own-site & Mixin routes (owner): advance.ok (only their connect buttons used it) is gone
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

  /* swipe hint (owner 2026-12-16): a finger drags a scrollable row so the seller sees there is more (stories row on home).
     step.swipe = CSS selector of the scroll container. Two slow drags, the row really scrolls and comes back. */
  function swipeHint(sel, my) {
    var row = document.querySelector(sel); if (!row || !ui || reduce) return;
    var f = document.createElement('div'); f.className = 'tr-finger'; f.setAttribute('aria-hidden', 'true');
    f.innerHTML = '<svg viewBox="0 0 48 48" width="44" height="44"><circle class="tap" cx="17" cy="9" r="7"/><path d="M14 30V9a3 3 0 0 1 6 0v12m0-3a3 3 0 0 1 6 0v4m0-2a3 3 0 0 1 6 0v3m0-1a3 3 0 0 1 6 0v8c0 7-5 12-12 12h-3c-4 0-7-2-9-5l-6-9a3 3 0 0 1 5-3l3 4"/></svg>';
    ui.appendChild(f);
    var alive = true, t0 = null, dist = Math.min(140, row.scrollWidth - row.clientWidth);
    stepOffs.push(function () { alive = false; f.remove(); try { row.scrollTo({ left: 0, behavior: 'smooth' }); } catch (e) { row.scrollLeft = 0; } });
    var dir = getComputedStyle(row).direction === 'rtl' ? -1 : 1;   // RTL: more items to the left, scrollLeft goes negative
    function frame(ts) {
      if (!alive || my !== token) return;
      if (t0 === null) t0 = ts;
      var r = row.getBoundingClientRect(), cyc = 2600, k = ((ts - t0) % cyc) / cyc, n = Math.floor((ts - t0) / cyc);
      if (n >= 2) { f.remove(); row.scrollTo({ left: 0, behavior: 'smooth' }); return; }
      // 0-.15 press, .15-.55 drag (finger moves right, row reveals the left side), .55-.7 lift, .7-1 row eases back
      var drag = k < .15 ? 0 : k < .55 ? (k - .15) / .4 : k < .7 ? 1 : 1 - (k - .7) / .3;
      var ease = drag * drag * (3 - 2 * drag);
      var x0 = r.left + r.width * .30, y = r.top + r.height * .32;
      f.style.transform = 'translate(' + (x0 + ease * 120 * (k < .7 ? 1 : 0) + (k >= .7 ? 120 : 0)) + 'px,' + y + 'px)';
      f.style.opacity = k < .05 ? k / .05 : k < .62 ? 1 : k < .7 ? 1 - (k - .62) / .08 : 0;
      f.classList.toggle('down', k > .1 && k < .6);
      row.scrollLeft = dir * dist * ease;
      requestAnimationFrame(frame);
    }
    setTimeout(function () { if (alive) requestAnimationFrame(frame); }, 500);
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

  /* closing card: cheer + one sentence; the chapter counts as done from here. Owner 2026-12-15: when the card rings a real
     control (the connect-success «افزودن اولین محصول», the maze button…) the bubble is text only and that real tap is the next
     action (it chains cta.tour through S.next); otherwise ONE button (cta.label, or «فهمیدم» without a cta). */
  function ctl(el) { return !!el && el.matches('a[href],button,[data-go],[data-sheet-open],[role="button"]'); }
  async function finish() {
    var c = cur; clearStep(); token++;
    var d = c.done;
    if (d && d.page && d.page !== page) { S.run = { ch: c.id, step: c.steps.length, at: Date.now(), go: d.page }; save(); return teardown(); }
    markDone(c.id); S.run = null; save();
    track('tour_chapter_complete', { ch: c.id });
    if (c.id !== 'won' && page === 's-home-01' && wonShowing() && !isDone('won')) return start('won', 'chain');   // the celebration replaces it
    if (!d) return close(true);
    if (ui) ui.classList.add('tr-wait');                                                // T22: the last step's bubble does not linger while the card's target is found
    var el = d.target ? await waitFor(d.target, 1500) : null; if (!cur || cur !== c) return;
    var cta = d.cta === 'maze' ? mazeCta() : txt(d.cta) || null;                       // Q37: cta may depend on the facts
    // T5/T10: the card chains only into an undone chapter of the seller's stage; otherwise it just closes («فهمیدم»)
    if (cta && cta.tour && !canChain(cta.tour)) cta = cta.href || cta.maze ? Object.assign({}, cta, { tour: null }) : null;
    var real = ctl(el);
    card = { step: { target: d.target, placement: d.placement, allowTarget: true, padding: d.padding != null ? d.padding : 8, radius: 16 }, cta: cta, ch: c, real: real };   // 2026-12-18 final review (#83): d.padding
    tgt = el; lastRect = ''; ui.classList.add('tr-wait'); var my = token;
    bubble({ hold: true, say: d.say, next: real ? '' : cta && (cta.tour || cta.href) ? cta.label : 'فهمیدم' });
    place(); await makeRoom(card.step, my); if (!cur || cur !== c || my !== token) return;
    reveal(); lastRect = '';
    describe(el); place(); pose(d.pose || 'cheer');
    $('.tr-next').onclick = function () { cta ? goCta(cta, c) : close(true); };
    if (real) on(document, 'click', function (e) {
      if (!e.target.closest || !e.target.closest(d.target)) return;
      if (cta && cta.tour) { S.next = { ch: cta.tour, page: pageOf(cta.href || el.getAttribute('href') || el.dataset.go || ''), at: Date.now() }; save(); }
      track('tour_cta_click', { ch: c.id, to: cta && cta.tour, via: d.cta === 'maze' ? 'maze' : 'target' });
      setTimeout(function () { if (ui && card && card.ch === c) close(true); }, 450);  // the real control navigates; if it does not, the card goes
    }, true, stepOffs);
  }
  function mazeCta() { var b = document.querySelector('#maze .mz-btn'); return b ? { label: (b.textContent || '').trim(), href: b.getAttribute('href'), maze: true } : null; }
  function goCta(cta, c) {
    if (cta.tour && !canChain(cta.tour)) cta = Object.assign({}, cta, { tour: null });  // T5
    track('tour_cta_click', { ch: c.id, to: cta.tour || pageOf(cta.href) });
    if (!cta.href) { if (cta.tour) return start(cta.tour, 'cta'); return close(true); }   // the next chapter on this same page
    if (cta.tour) { S.next = { ch: cta.tour, page: pageOf(cta.href), at: Date.now() }; save(); }
    var href = cta.maze ? cta.href : PD.from(cta.href);
    close(false); location.href = href;
  }

  /* Esc / back / dim tap: a step or the resume offer = snooze this chapter for the session; a closing card = just close */
  function later() { if (card && !card.resume) close(true); else snooze(); }
  function snooze() {
    if (!cur) return close(true);
    S.snooze[cur.id] = sid(); S.run = null;
    S.dismiss = S.dismiss || {}; S.dismiss[cur.id] = (S.dismiss[cur.id] || 0) + 1; save();   // T9: after 2 dismissals no longer automatic
    track('tour_snooze', { ch: cur.id, step: st ? st.id : null });
    close(true);
  }
  /* a tap on the dim: on a step the first tap nudges and shows the hint, a second one within 3 s snoozes (an accidental tap
     costs nothing); a closing card or the resume offer closes on the first tap */
  function dimTap(e) {
    if (!ui || ui.classList.contains('tr-wait') || closing) return;
    if (Date.now() - revealAt < 500) return;                                            // Q05: the rest of a double tap on «بعدی» never reaches the dim
    // T16b: a tap on the (empty) home panda slot is not «outside»: the panda only hops
    // 2026-12-16 full QA (Q04): the same for the tour panda itself (.tr-ps): a toy, it hops; the tour stays and nothing under it fires
    var HP = homePanda(), hr = HP && HP.host.getBoundingClientRect(), tp = $('.tr-ps'), pr = tp && tp.getBoundingClientRect();
    var over = function (q) { return q && q.width && e.clientX >= q.left - 6 && e.clientX <= q.right + 6 && e.clientY >= q.top - 6 && e.clientY <= q.bottom + 6; };
    if (e && (over(hr) || over(pr))) { if (actor) actor.play('jump'); return; }
    // T16a: a closing card closes on the first tap AND the tap reaches the control under it («بعداً، میز کار» on connect-success)
    if (card && !card.resume && e) {
      var ov = $('.tr-ov'), ovp = $('.tr-ov path'); ov.style.pointerEvents = ovp.style.pointerEvents = 'none';
      var under = document.elementFromPoint(e.clientX, e.clientY); ov.style.pointerEvents = ovp.style.pointerEvents = '';
      var hit = under && !ui.contains(under) && under.closest('a[href],button,[data-go],[role="button"]');
      if (card.ch && card.ch.id === 'won') hit = null;                                  // Q30 (owner question, option a): the celebration card only closes
      later(); if (hit) setTimeout(function () { hit.click(); }, 0);
      return;
    }
    if (card || Date.now() - dimAt < 3000) { dimAt = 0; return later(); }
    dimAt = Date.now(); if (actor) actor.play('jump');
    var h = $('.tr-hint'); h.hidden = false; clearTimeout(hintT);
    hintT = setTimeout(function () { var x = $('.tr-hint'); if (x) x.hidden = true; }, 3000);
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
    cancelAnimationFrame(raf); clearInterval(guardT); clearTimeout(hintT);
    if (cw) { var w = cw; cw = null; try { w.destroy(); } catch (e) {} }
    if (actor) { try { actor.destroy(); } catch (e) {} }
    if (ui) ui.remove();
    ui = actor = null; entered = false; paused = false;
    html.classList.remove('tr-on', 'tr-out');
    if (PD.slot) PD.slot.give('tour');                                                  // the next automatic surface waits its calm gap from here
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
        goneSince = 0; var rw = rewind(cur, idx);                                     // T7: branch-aware, back to the step that opens it
        token++; return show(rw);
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

  /* keyboard: Esc = snooze (as a dim tap on a card); Tab cycles the bubble controls and the target (soft loop, the page is not made inert) */
  function escTyping(e) {
    if (e.key !== 'Escape' || !ui || !typing()) return;
    e.stopPropagation(); e.preventDefault(); try { document.activeElement.blur(); } catch (x) {}
  }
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
    visited = true;
    lastFocus = document.activeElement; holdBox(true); await kit(); if (!window.PardaMascot) { holdBox(false); return; }
    if (!ui) build();
    cur = c; idx = i; card = { step: { target: null }, ch: c, resume: true };
    bubble({ say: 'راهنمای «' + c.title + '» نیمه‌کاره موند؛ ادامه بدیم؟', next: 'ادامه بدیم' });   // a tap outside / Esc / back = no
    place(); pose('wave');
    $('.tr-next').onclick = function () { card = null; track('tour_resume', { ch: c.id, step: i, trigger: 'offer' }); show(i); };
  }

  /* automatic entry at a natural moment: stage matches, not done/snoozed/off, then a 1.2 s calm with no scroll, tap or typing */
  function auto() {
    if (S.off || PD.state === 'loading' || ui) return;
    var stage = PD.seller.stage();
    var c = (D.chapters || []).filter(function (x) {
      var a = x.auto; if (!a || a.page !== page || seen(x) || S.snooze[x.id] === sid()) return false;
      if (x.stage && x.stage.indexOf(stage) < 0) return false;
      if (a.param && !PD.q.get(a.param)) return false;
      if (a.when === 'won' && !wonShowing()) return false;
      if (a.always) return true;
      if (S.dismiss && S.dismiss[x.id] >= 2) return false;                              // T9 (owner question, option a): dismissed twice = maze / help only
      return !sess('pd-tour-auto') && !sess('pd-plan-auto') && !window.PD_PLAN_VISIT;   // T4: one automatic surface per session, shared with the plan moments
    })[0];
    if (!c) return;
    visited = true;                                                                     // T4: claimed before plan-moments.js decides (it waits for PD.tour)
    if (PD.slot) PD.slot.want('tour');                                                  // greeting / notification bubble wait for it
    var calmSince = Date.now(), tries = 0;
    var poke = function () { calmSince = Date.now(); };
    ['scroll', 'pointerdown', 'keydown'].forEach(function (ev) { addEventListener(ev, poke, { passive: true, capture: true }); });
    (function check() {                                                                 // Q38: while the chat popup is open the tries do not count (hello comes after it closes)
      if (ui) return done();
      if (Date.now() - calmSince < 1200 || busyPage()) { if (!html.classList.contains('cx-open') && ++tries > 60) { if (PD.slot) PD.slot.want('tour', false); return done(); } return setTimeout(check, 250); }
      done(); if (!c.auto.always) sess('pd-tour-auto', c.id);
      start(c.id, 'auto', 0);
    })();
    function done() { ['scroll', 'pointerdown', 'keydown'].forEach(function (ev) { removeEventListener(ev, poke, { capture: true }); }); }
  }

  /* help page (s-help-01): the «تور با پاندا» list (replay + ✓) and the automatic on/off switch */
  function helpList() {
    if (page !== 's-help-01' || document.getElementById('tour-help')) return;
    var anchor = document.querySelector('main .sec-label[data-sec]'); if (!anchor) return;
    var h = document.createElement('h2'); h.className = 'sec-label'; h.textContent = 'تور با پاندا'; h.setAttribute('data-sec', '');   // Q44: part of the help search
    var box = document.createElement('div'); box.className = 'glass list'; box.id = 'tour-help';
    // T10 (owner question, recommended option a): only chapters of the current stage and, before the first sale, the past ones
    // (replays of past chapters write nothing new and never chain: canChain); after the first sale only the live chapters
    var stg = PD.seller.stage();
    var fitsHelp = function (c) { if (!c.stage || c.stage.indexOf(stg) > -1) return true; return stg !== 'live' && seen(c); };
    box.innerHTML = (D.chapters || []).filter(function (c) { return c.help !== false && c.entry && fitsHelp(c); }).map(function (c) {
      var href = c.entry + (c.entry.indexOf('?') < 0 ? '?' : '&') + 'tour=' + c.id;
      return '<a class="li" href="' + PD.from(href) + '" data-tour="' + c.id + '" data-q="' + c.title + ' تور پاندا راهنما"><span class="icon-chip' + (isDone(c.id) ? ' mint' : '') + '">' + PD.svg(isDone(c.id) ? 'check' : 'play') + '</span>' +
        '<span class="grow"><span class="t">' + c.title + '</span><br><span class="d">' + (isDone(c.id) ? 'دیده شده · دوباره ببین' : 'قدم‌به‌قدم با پاندا') + '</span></span>' + PD.svg('chev', 'chev ic-18') + '</a>';
    }).join('') +
      // Q44: a real switch (role switch + on/off pill), not a sentence that reads like a command
      '<button class="li" type="button" id="tour-auto" role="switch" aria-checked="' + !S.off + '" data-q="راهنمای خودکار پاندا تور"><span class="icon-chip">' + PD.svg('spark') + '</span><span class="grow"><span class="t">راهنمای خودکار پاندا</span><br><span class="d" id="tour-auto-d"></span></span><span class="pill" id="tour-auto-p"></span></button>';
    anchor.parentNode.insertBefore(h, anchor); anchor.parentNode.insertBefore(box, anchor);
    var b = document.getElementById('tour-auto'), d = document.getElementById('tour-auto-d');
    var pp = document.getElementById('tour-auto-p');
    var paint = function () { b.setAttribute('aria-checked', String(!S.off)); d.textContent = S.off ? 'پاندا فقط وقتی خودت بخوای راهنما رو نشون می‌ده.' : 'پاندا سر هر قدم خودش راهنما رو نشون می‌ده.'; pp.className = 'pill' + (S.off ? '' : ' ok'); pp.textContent = S.off ? 'خاموش' : 'روشن'; };
    paint(); if (window.PD_HELP_APPLY) PD_HELP_APPLY();
    b.addEventListener('click', function () { S.off = !S.off; save(); track(S.off ? 'tour_off' : 'tour_on', { via: 'help' }); paint(); });
  }

  /* ------------------------------------------------------------------ boot */
  function boot() {
    if (PD.q.get('shot') || PD.q.get('mini') || page === 'out-instagram') return;      // Instagram's own page: the flow waits for the return
    S = load(); visited = false;
    // T6: drop a run that cannot be resumed meaningfully: stale, its milestone already happened, its stage has passed,
    // or it never got past step 0 (a pending closing card of a done milestone stays: it shows on its page)
    var r0 = S.run, c0 = r0 && ch(r0.ch);
    var flow0 = r0 && r0.go === page && Date.now() - r0.at < STALE;                    // the flow continues here (also a replay): keep it
    if (r0 && (!c0 || Date.now() - r0.at > STALE || (!flow0 && r0.step < c0.steps.length && ((c0.milestone && factDone(c0)) || !fits(c0) || (!r0.step && navE.type !== 'reload'))))) { S.run = null; save(); }
    sync(); helpList();
    var q = PD.q.get('tour');
    if (q) {
      try { var u = new URL(location.href); u.searchParams.delete('tour'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); } catch (e) {}
      if (q === 'off') { S.off = true; save(); track('tour_off', { via: 'url' }); }
      else { var p = q.split('.'), id = p[0] === '1' ? 'hello' : p[0]; if (ch(id)) { var stp = p[1] != null ? +p[1] : 0; if (S.run && S.run.ch === id && p[1] == null && S.run.step < ch(id).steps.length && ch(id).steps[S.run.step] && ch(id).steps[S.run.step].page === page) stp = S.run.step; return start(id, 'url', stp); } }
    }
    if (S.next && S.next.page === page && Date.now() - S.next.at < STALE) { var n = S.next.ch; S.next = null; save(); if (canChain(n)) return start(n, 'cta', 0); }   // T5
    var r = S.run, c = r && ch(r.ch);
    if (c) {
      var fresh = Date.now() - r.at < STALE, n2 = c.steps.length, b = r.back != null && c.steps[r.back];
      if (r.step >= n2) {                                                               // closing card pending
        var dp = (c.done && c.done.page) || r.go || page;
        if (dp === page && factDone(c)) return start(c.id, 'resume', n2);
        // T18: a route step left before its page came (Instagram «Cancel» → s-connect-01?state=error): ring the button again
        if (!factDone(c) && b && b.page === page && fresh) return start(c.id, 'resume', rewind(c, r.back));
      } else {
        var s = c.steps[r.step];
        // the expected next page, or a reload of the step's own page (T6d): the same flow, quietly (T7: back to the step that opens a closed sheet)
        if (s && s.page === page && fresh && (r.go === page || navE.type === 'reload')) return start(c.id, 'resume', unfilled(c, rewind(c, r.step)));
        if (s && s.page === page) return offerResume(c, unfilled(c, rewind(c, r.step)));
        if (b && b.page === page) return offerResume(c, r.back);
      }
    }
    auto();
  }

  document.addEventListener('pd:milestone', onMilestone);
  addEventListener('pageswap', function () { if (ui) teardown(); });
  addEventListener('pagehide', function () { if (ui) teardown(); });
  addEventListener('pageshow', function (e) { if (e.persisted) boot(); });              // back/forward cache

  // visit(): a chapter or resume offer ran, runs or is due in this page visit (T4: plans/plan-moments.js and the box greeting
  // stay quiet then; T11)
  PD.tour = { start: start, close: function () { close(true); }, auto: auto, track: track, visit: function () { return visited || !!ui; },
    state: function () { return JSON.parse(JSON.stringify(S)); },
    reset: function () { S = blank(); save(); try { sessionStorage.removeItem('pd-tour-auto'); } catch (e) {} } };

  // app.js loads this file after pd-ready has fired; the maze and the page scripts have run by then
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
