/* Parda plans inside onboarding (redesign v2, 2026-12-14). Skill: plan-onboarding (design-reference mode, references/parda-map.md).
   Loaded by app.js after pd-ready on every seller screen, BEFORE the panda tour, together with plans/plan-moments.css.
   EDIT COPY HERE ONLY (COPY below). Every sentence said here is also on s-plans-01 (hero line, FAQ rendered from COPY.faq).

   What the seller meets (the plan moments that fit Parda now)
   1. Trial start  · home card, once: «۷ روز همهٔ امکانات پلن پرو برات بازه» + an honest timeline (today · the reminder date ·
                     the end date, real Jalali dates) + what happens if he does nothing. A status, not a sale: no plan link.
   2. Trial chip   · home, calm, while the trial runs: «دایرکت خودکار · ۵ روز مانده · ۱۲ لینک فرستاد»; bold in the last 2 days.
                     Tap = the trial sheet (timeline). After the trial: «دایرکت خودکار · خاموش».
   3. Result       · from trial day 2, the home panda says once what the trial did: «اولین لینک‌های خرید رو خودکار فرستادم…» (outside any chapter).
   4. 2 days left  · after the first sale: one sheet «ادامه بدیم؟» → s-plans-01 (Eco picked) / «بعداً» / «دیگه یادآوری نکن».
                     Before the first sale only the chip turns bold (owner: no plan talk before the first sale except the trial).
   5. Limit / lock · s-account-03: «دستیار خریدار» card with a lock pill (after the first sale, plans without it) and, after the
                     trial, the comment→DM rule shows «خاموش» + lock. Tap = sheet → s-plans-01 with that plan picked.
   6. Trial ended  · home card, once: «دایرکت خودکار خاموش شد. لینک‌ها و کدهات مثل قبل کار می‌کنن.» (links keep working).
   7. Purchased    · s-plans-01 «پرداخت و فعال‌سازی» → home card «پلن … فعال شد تا …» + 3 things now on + «ببین چی باز شد»
                     = the small tour chapter «plan» (onboarding/tours-data.js).
   Also: s-account-01 «پلن و اشتراک» row shows the live status; s-plans-01 picks ?plan=, words its top line and Eco button by status.
   «first sale» everywhere here = PD.seller.live(): since 2026-12-16 the first order arriving (buyer paid), not shipping / Sheba.

   Rules (skill §3): at most ONE automatic plan surface per session (sessionStorage pd-plan-auto; the purchase card is the
   seller's own action and exempt); never while a tour chapter runs (html.tr-on), while typing, with a sheet or story open;
   1.2 s calm first. 2026-12-15 tour QA (T4, owner question, recommended option a): ONE automatic slot per session shared with the
   panda tour: a tour chapter wins: no plan moment in a visit where a chapter / resume offer ran or is due (PD.tour.visit(),
   incl. the celebration visit), nor in a session whose slot the tour already used (pd-tour-auto); the plan moment waits.
  2026-12-15 QA issue 2: inside a visit every automatic surface goes through PD.slot (below): plan moments wait for a free slot and
  hold it while their card / sheet / result line is on screen. Dismiss is always one tap. Analytics → window.PD_EVENTS: plan_prompt_shown {where, reason},
   plan_prompt_tapped, trial_started {feature, trigger}, trial_reminder_sent {day, channel}, trial_ended {converted},
   plan_purchased {plan, period, from}.

   OPEN DECISIONS (parda-map §5, not decided here; CFG switches keep both ways cheap):
     CFG.startOn  'post' (default: when auto DM can really work) | 'page' | 'signup'      test: ?start=post|page|signup
     CFG.baseFree true (default: links/codes keep working after the trial) | false        test: ?base=free|paid
   State: localStorage «pd-plan» { v, trial:{start}|null, plan:{id,m,until,at}|null, seen:{start,result,remind,end,bought}, noremind, cfg }.
   Test params (any page): ?trial=1..7 (day N of the trial) | ?trial=end | ?trial=off · ?bought=eco|plus|pro · ?reset=1 clears.
   API: PD.plan = { status(), day(), left(), buy(id, months, why), copy, cfg, state() } */
(function () {
  'use strict';
  if (window.PD_PLANS_ON || !window.PD || !PD.seller) return;
  window.PD_PLANS_ON = 1;
  var K = 'pd-plan', DAY = 864e5, page = PD.seller.page, html = document.documentElement;

  /* 2026-12-15 (QA issue 2, owner rule): PD.slot = ONE coordinator for every automatic surface of a page visit. It lives here
     because app.js loads this file first on every screen (before the tour); mascot/chat-panda.js uses it lazily.
     Priority: tour chapter (tour) > plan moment (plan, plan-result) > box greeting (greet) > notification bubble (nb).
     - at most one visible at a time (take / give); after the last one closes the next waits GAP (8 s, calm pacing);
     - a surface that is due registers want(); lower ones wait while a higher one is due (the tour is never gated: it wins);
     - nothing automatic while the chat popup is open (html.cx-open) or the tour runs (html.tr-on);
     - planned() = a plan moment is due or showed in this visit: the greeting is skipped then.
     Each surface keeps its own rules (one plan moment per session, bubble every ~45 s…). log = timeline (QA). */
  if (!PD.slot) PD.slot = (function () {
    var GAP = 8000, PRI = { tour: 4, plan: 3, greet: 2, nb: 1 }, on = {}, want = {}, shown = {}, last = 0, log = [];
    function pri(w) { return PRI[String(w).split('-')[0]] || 0; }
    function others(w) { for (var k in on) if (k !== w) return true; return false; }
    return {
      GAP: GAP, log: log,
      free: function (w) {
        if (others(w) || html.classList.contains('cx-open') || (w !== 'tour' && html.classList.contains('tr-on'))) return false;
        if (on[w] || w === 'tour') return true;
        if (Date.now() - last < GAP) return false;
        for (var k in want) if (want[k] && k !== w && pri(k) > pri(w)) return false;
        return true;
      },
      want: function (w, v) { want[w] = v !== false; },
      take: function (w) { want[w] = false; if (on[w]) return; on[w] = Date.now(); shown[String(w).split('-')[0]] = 1; log.push({ who: w, on: on[w] }); },
      give: function (w) {
        if (!on[w]) return; delete on[w];
        for (var i = log.length - 1; i >= 0; i--) if (log[i].who === w && !log[i].off) { log[i].off = Date.now(); break; }
        if (!others('')) last = Date.now();
      },
      holding: function (w) { return w ? !!on[w] : others(''); },
      only: function (w) { for (var k in on) if (k !== w) return false; return !!on[w]; },   // 2026-12-18 final review (#49): w alone holds the slot
      planned: function () { return !!(want.plan || want['plan-result'] || shown.plan); }
    };
  })();
  var NAMES = { eco: 'اکو', plus: 'پلاس', pro: 'پرو' };
  var LINKS = [4, 7, 9, 12, 14, 18, 20];                     // sample: links the auto DM sent by trial day (demo shop only, see links())

  /* ------------------------------------------------------------------ state */
  function blank() { return { v: 1, trial: null, plan: null, seen: {}, noremind: false, cfg: {} }; }
  var S = (function () { try { var s = JSON.parse(localStorage.getItem(K)); if (s && s.v === 1) return Object.assign(blank(), s); } catch (e) {} return blank(); })();
  function save() { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} }
  function sess(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function track(name, props) {
    var e = Object.assign({ ev: name, page: page, stage: PD.seller.stage(), t: Date.now() }, props || {});
    (window.PD_EVENTS = window.PD_EVENTS || []).push(e);
    if (window.console && console.debug) console.debug('[plan]', name, e);
  }

  /* test params (prototype only; production reads the real subscription) */
  var q = PD.q, now = Date.now();
  if (q.get('start')) S.cfg.startOn = q.get('start');
  if (q.get('base')) S.cfg.baseFree = q.get('base') !== 'paid';
  // 2026-12-16 full QA (Q11): ?trial= / ?bought= act once (like ?reset / ?event, T19): never on Back / Forward, and they leave the
  // address at once, so history cannot replay them (a reload of the same URL no longer wipes or re-plays the plan)
  var navT = ((performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {}).type, once = navT !== 'back_forward';
  if (q.get('trial') || q.get('bought')) { try { var pu = new URL(location.href); pu.searchParams.delete('trial'); pu.searchParams.delete('bought'); history.replaceState(history.state, '', pu.pathname + pu.search + pu.hash); } catch (e) {} }
  var tq = once && q.get('trial');
  if (tq) {
    if (tq === 'off') { S.trial = null; S.plan = null; }
    else { var dn = tq === 'end' ? 8 : Math.max(1, Math.min(7, +tq || 1)); S.trial = { start: now - (dn - 1) * DAY - 60000 }; S.plan = null; }
    S.seen = {}; S.noremind = false; try { sessionStorage.removeItem('pd-plan-auto'); } catch (e) {}
  }
  if (once && NAMES[q.get('bought')]) { S.plan = { id: q.get('bought'), m: 1, until: now + 30 * DAY, at: now, after: S.trial && Date.now() - S.trial.start > 7 * DAY ? 'ended' : '' }; S.seen.bought = false; if (!S.trial) S.trial = { start: now - ((S.cfg || {}).trialDays || 7) * DAY }; try { sessionStorage.removeItem('pd-plan-auto'); } catch (e) {} }
  save();
  // cardHold (Q07, option a): a home plan card holds PD.slot at most this long (ms), then the notification bubble may come; Infinity = until closed
  // remindPreSale (Q31, option a): the 2-days-left sheet also for a seller before the first sale (heads-up only, no plan link)
  var CFG = Object.assign({ startOn: 'post', baseFree: true, trialDays: 7, remindLeft: 2, cardHold: 8000, remindPreSale: true }, window.PD_PLAN_CFG || {}, S.cfg);

  function day() { return S.trial ? Math.floor((Date.now() - S.trial.start) / DAY) + 1 : 0; }
  function left() { return Math.max(0, CFG.trialDays - day() + 1); }
  // Billing may already be paid while the seller still has the free Pro days.
  function trialActive() { return day() > 0 && day() <= CFG.trialDays; }
  function hasProAccess() { return trialActive() || (status() === 'paid' && S.plan.id === 'pro'); }
  function status() {
    if (S.plan && S.plan.until > Date.now()) return 'paid';
    if (!S.trial) return 'none';
    return day() > CFG.trialDays ? 'ended' : 'trial';
  }
  /* 2026-12-15 tour QA (T21): the seller's own shop never shows more links than coded comments: none on the day the code went up,
     then at most the maze's «۴ کامنت با کد» (1 in the first-sale shop, as its home stats). The demo shop keeps the sample. */
  function links() {
    var n = LINKS[Math.min(Math.max(day(), 1), 7) - 1];
    if (!PD.seller.own()) return n;
    return day() <= 1 ? 0 : Math.min(n, PD.seller.firstSale() ? 1 : 4);
  }
  // 2026-12-18 chrome test: a date in another (Jalali) year carries its year: a yearly plan read «پلن اکو، تا ۲۹ آذر» (looked like 2 days left)
  // 2026-12-18 owner decision (dates): the one Jalali date helper of the prototype is PD.jfmt in app.js ('auto' = the year only when it is
  // not this year, the rule above); this file's own three Intl formatters are gone
  function jdate(ts) { return PD.jfmt ? PD.jfmt(new Date(ts), 'auto') : ''; }
  function remindAt() { return S.trial.start + (CFG.trialDays - CFG.remindLeft) * DAY; }   // the start of the day with 2 days left
  function endAt() { return S.trial.start + CFG.trialDays * DAY; }
  var fa = PD.fa, sold = function () { return PD.seller.live(); };

  /* the trial clock starts when auto DM can really work (default: the code is posted). A jump with ?stage= past that step
     starts it lazily, but never for the established demo shop (no pd-seller) or a live shop without a trial record. */
  var START_FACT = { post: 'post', page: 'page', signup: 'account' }[CFG.startOn] || 'post';
  function maybeStart(trigger) {
    if (S.trial || S.plan || !PD.seller.facts()[START_FACT]) return;
    if (trigger === 'lazy') { var has = false; try { has = !!localStorage.getItem('pd-seller'); } catch (e) {} if (!has || sold()) return; }
    S.trial = { start: Date.now() }; save();
    track('trial_started', { feature: 'auto-dm', trigger: trigger });
  }
  document.addEventListener('pd:milestone', function (e) { if (e.detail && e.detail.id === START_FACT) maybeStart('milestone'); });
  maybeStart('lazy');

  /* ------------------------------------------------------------------ copy (panda voice: informal, calm, Persian digits) */
  var COPY = {
    // T21: «،» between parts: a «·» next to Persian digits reads as a zero («۷۰ روز»)
    chipTrial: function () { return 'پلن پرو رایگان، ' + fa(left()) + ' روز مانده' + (links() ? '، ' + fa(links()) + ' لینک فرستاد' : ''); },
    chipEnded: 'دایرکت خودکار، خاموش',
    startTitle: '۷ روز همهٔ امکانات پلن پرو برات بازه',
    startBody: 'هر کی زیر پستت کد رو کامنت کنه، خودم لینک خرید رو براش دایرکت می‌کنم.',
    timeline: function () { return [['امروز', 'روشن شد'], [jdate(remindAt()), 'خبرت می‌کنم'], [jdate(endAt()), 'تموم می‌شه']]; },
    ifNothing: function () { return CFG.baseFree ? 'اگه کاری نکنی، دسترسی رایگان به امکانات پرو تموم می‌شه و پولی کم نمی‌شه.' : 'بعدش برای ادامه‌ی کار پردا یه پلن انتخاب می‌کنی؛ پولی خودکار کم نمی‌شه.'; },
    result: function () { return 'اولین لینک‌های خرید رو خودکار فرستادم؛ تا الان ' + fa(links()) + ' تا.'; },
    // Q18: from the real days left (day 7 = «فردا»)
    remindTitle: function () { return left() <= 1 ? 'فردا دوره‌ی رایگان پرو تموم می‌شه' : fa(left()) + ' روز دیگه دوره‌ی رایگان پرو تموم می‌شه'; },
    remindBody: function () { return 'این هفته ' + fa(links()) + ' تا لینک خرید خودکار فرستاد. تا ' + jdate(endAt()) + ' روشنه؛ ' + (CFG.baseFree ? 'بعدش فقط خاموش می‌شه و لینک‌ها و کدهات کار می‌کنن.' : 'بعدش برای ادامه‌ی کار پردا پلن لازمه.') + ' ادامه بدیم؟'; },
    remindPre: function () { return 'تا ' + jdate(endAt()) + ' روشنه؛ ' + (CFG.baseFree ? 'بعدش فقط خاموش می‌شه و لینک‌ها و کدهات مثل قبل کار می‌کنن.' : 'بعدش برای ادامه‌ی کار پردا پلن لازمه.'); },
    ecoPrice: 'پلن اکو ماهی ۱٬۰۰۰٬۰۰۰ تومانه؛ یکجا برای ۳ ماه، ۱۰٪ کمتر.',
    endTitle: function () { return CFG.baseFree ? 'دوره‌ی رایگان پرو تموم شد' : 'دوره‌ی رایگان تموم شد'; },
    endBody: function (live) { return CFG.baseFree ? 'لینک‌ها و کدهات مثل قبل کار می‌کنن. کامنت‌ها رو خودت جواب بده' + (live ? '، یا دوباره روشنش کن.' : '.') : 'برای ادامه‌ی کار پردا یه پلن انتخاب کن. پولی خودکار کم نشده.'; },
    boughtTitle: function (p) { return 'پلن ' + NAMES[p.id] + ' فعال شد تا ' + jdate(p.until); },
    // Q18: after a trial that had ended, auto DM comes back on («دوباره روشن شد»), it did not «stay» on
    boughtFirst: function (p) { return p.after === 'ended' ? 'دایرکت خودکار دوباره روشن شد.' : 'دایرکت خودکار روشن ماند.'; },
    boughtList: {
      eco: ['دایرکت خودکار روشن ماند.', 'هر کامنت با کد، لینک خرید رو در دایرکت می‌گیره.', 'تمدید و عوض کردن پلن: «حساب من»، بخش پول.'],
      plus: ['دایرکت خودکار روشن ماند.', 'دستیار خریدار به سؤال خریدارها در دایرکت جواب می‌ده.', 'تمدید و عوض کردن پلن: «حساب من»، بخش پول.'],
      pro: ['دایرکت خودکار و دستیار خریدار روشنن.', 'دستیار فروشنده (دستیار پردا) برای خودت روشنه.', 'تمدید و عوض کردن پلن: «حساب من»، بخش پول.']
    },
    lockBuyer: { title: 'دستیار خریدار', body: 'جواب خودکار به سؤال خریدار در دایرکت کار دستیار خریداره. در پلن پلاس و پرو هست؛ در پلن اکو ۱ روز رایگان امتحانش می‌کنی.', plan: 'plus' },
    lockDm: { title: 'دایرکت خودکار خاموشه', body: 'دوره‌ی ۷ روز رایگان پلن پرو تموم شد. با پلن اکو دوباره روشن می‌شه.', plan: 'eco' },
    accRow: function () { var s = status(); return s === 'paid' ? 'پلن ' + NAMES[S.plan.id] + '، تا ' + jdate(S.plan.until) : s === 'trial' ? 'دوره‌ی رایگان، ' + fa(left()) + ' روز مانده' : s === 'ended' ? 'دایرکت خودکار خاموش' : '۷ روز همهٔ امکانات پلن پرو رایگان'; },
    plansTop: function () { var s = status(); return s === 'paid' ? 'پلن فعلی تو: ' + NAMES[S.plan.id] + '، تا ' + jdate(S.plan.until) + '.' : s === 'trial' ? 'دوره‌ی رایگان پلن پرو: ' + fa(left()) + ' روز مانده.' : s === 'ended' ? 'دوره‌ی ۷ روز رایگان پلن پرو تموم شده.' : null; },
    faq: function () {
      return [
        ['دوره‌ی رایگان از کی شروع می‌شود؟', CFG.startOn === 'signup' ? 'از روز ثبت‌نام.' : CFG.startOn === 'page' ? 'از وقتی پیج اینستاگرامت را وصل کنی.' : 'از وقتی کد اولین محصولت را در اینستاگرام بگذاری؛ یعنی وقتی دایرکت خودکار واقعاً می‌تواند کار کند.'],
        ['کی خبرم می‌کنید؟', '۲ روز مانده به پایان دوره‌ی رایگان خبرت می‌کنیم.'],
        ['دوره‌ی رایگان که تمام شد چه می‌شود؟', CFG.baseFree ? 'دسترسی رایگان به امکانات پرو تمام می‌شود و پولی از تو کم نمی‌شود. لینک‌های خرید و کدهایت مثل قبل کار می‌کنند.' : 'برای ادامه‌ی کار پردا یکی از پلن‌ها را انتخاب می‌کنی. پولی خودکار کم نمی‌شود.']
      ];
    }
  };

  /* ------------------------------------------------------------------ helpers */
  function el(tag, cls, h) { var e = document.createElement(tag); if (cls) e.className = cls; if (h != null) e.innerHTML = h; return e; }
  function plansHref(plan, why) { return PD.from('s-plans-01.html?plan=' + plan + '&why=' + why); }
  function busy() {
    var a = document.activeElement;
    return html.classList.contains('tr-on') || html.classList.contains('gs-open') || !!document.querySelector('.sheet.is-open') ||
      (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) || !!document.querySelector('.gs-view:not([hidden])');
  }
  /* one automatic plan surface per session, after 1.2 s calm, never during a tour chapter / typing / sheet / story */
  function tourVisit() { return !!(PD.tour && PD.tour.visit && PD.tour.visit()); }
  function whenCalm(fn, exempt) {
    if (!exempt && (sess('pd-plan-auto') || sess('pd-tour-auto'))) return;
    PD.slot.want('plan');                                                           // QA issue 2: greeting / bubble wait (greeting skipped)
    var calm = Date.now(), tries = 0, poke = function () { calm = Date.now(); };
    ['scroll', 'pointerdown', 'keydown'].forEach(function (ev) { addEventListener(ev, poke, { passive: true, capture: true }); });
    (function check() {
      if (!PD.tour && tries < 20) { tries++; return setTimeout(check, 250); }       // T4: the tour engine (loaded next) decides first
      if (!exempt && (sess('pd-plan-auto') || sess('pd-tour-auto') || tourVisit())) return done(true);   // T4: the tour chapter wins
      // 2026-12-18 final review (#49): the purchase card (exempt, the seller's own action) does not wait for the notification bubble, which holds
      // the slot for as long as any notification is unsolved (in the demo shop: always): the card never came and the plan chapter was unreachable
      var slotOk = PD.slot.free('plan') || (exempt && PD.slot.only('nb') && !html.classList.contains('cx-open') && !html.classList.contains('tr-on'));
      if (Date.now() - calm < 1200 || busy() || !slotOk) { if (++tries > 480 && !exempt) return done(true); return setTimeout(check, 250); }   // gives up after ~2 min (Q33: not the purchase card)
      done(); if (!exempt) { sess('pd-plan-auto', '1'); window.PD_PLAN_VISIT = 1; }
      PD.slot.take('plan'); held(fn(), 'plan');
    })();
    function done(drop) { if (drop) PD.slot.want('plan', false); ['scroll', 'pointerdown', 'keydown'].forEach(function (ev) { removeEventListener(ev, poke, { capture: true }); }); }
  }
  /* QA issue 2: the plan surface holds the shared slot while it is on screen (card: until removed / closing; sheet: until closed) */
  function held(node, who) {
    if (!node) return PD.slot.give(who);
    var open = false, t0 = Date.now(), iv = setInterval(function () {
      var gone = !node.isConnected || node.classList.contains('pl-out');
      if (node.classList.contains('sheet')) { if (node.classList.contains('is-open')) open = true; else if (open || Date.now() - t0 > 3000) gone = true; }
      else if (Date.now() - t0 > CFG.cardHold) gone = true;                         // Q07 (owner question, option a): the card stays, the slot is free
      if (gone) { clearInterval(iv); PD.slot.give(who); }
    }, 250);
  }
  var sheetN = 0;
  function sheet(o) {   // o: { title, body, extra?, primary?:{label, href}, later?, off?, where, reason }
    var id = 'pl-sheet-' + (++sheetN), s = el('section', 'sheet pl-sheet');
    s.id = id; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); s.setAttribute('aria-labelledby', id + '-t');
    s.innerHTML = '<div class="grab"></div><div class="sheet-head"><h2 id="' + id + '-t">' + o.title + '</h2><button class="icon-btn" data-sheet-close aria-label="بستن"><span>' + PD.svg('x', 'ic-20') + '</span></button></div>' +
      '<p class="pl-p">' + o.body + '</p>' + (o.extra || '') +
      '<div class="stack pl-acts">' + (o.primary ? '<a class="btn btn-primary" data-pl-go href="' + o.primary.href + '">' + o.primary.label + '<span class="disc">' + PD.svg('chev') + '</span></a>' : '') +
      '<button class="btn btn-ghost" type="button" data-sheet-close>' + (o.later || 'بعداً') + '</button>' +
      (o.off ? '<button class="pl-off" type="button" data-pl-off>دیگه یادآوری نکن</button>' : '') + '</div>';
    document.body.appendChild(s);
    var go = s.querySelector('[data-pl-go]'); if (go) go.addEventListener('click', function () { track('plan_prompt_tapped', { where: o.where, reason: o.reason }); });
    var off = s.querySelector('[data-pl-off]'); if (off) off.addEventListener('click', function () { S.noremind = true; save(); track('plan_reminders_off', { where: o.where }); PD.sheet(id, false); });
    requestAnimationFrame(function () { PD.sheet(id, true); });
    track('plan_prompt_shown', { where: o.where, reason: o.reason });
    return s;
  }
  function timelineHTML() {
    return '<ol class="pl-tl">' + COPY.timeline().map(function (r, i) { return '<li' + (i === 0 ? ' class="on"' : '') + '><b>' + r[0] + '</b><span>' + r[1] + '</span></li>'; }).join('') + '</ol>';
  }
  function card(id, h) {
    var c = el('section', 'glass card pl-card', h); c.id = id; c.setAttribute('role', 'status');
    var z = zone(); z.appendChild(c);
    c.querySelectorAll('[data-pl-x]').forEach(function (b) { b.addEventListener('click', function () { c.classList.add('pl-out'); setTimeout(function () { c.remove(); }, 220); }); });
    return c;
  }
  function zone() {
    var z = document.getElementById('pl-zone'); if (z) return z;
    z = el('div', 'pl-zone'); z.id = 'pl-zone';
    // 2026-12-16 owner: plan cards sit BELOW the maze (the maze and its next-step button stay first and visible without scrolling)
    var mz = document.getElementById('maze'), hb = document.getElementById('hb'), main = document.querySelector('.app-main');
    var after = mz && mz.isConnected && mz.offsetParent !== null ? mz : hb;
    if (after && after.parentNode) after.parentNode.insertBefore(z, after.nextSibling); else if (main) main.insertBefore(z, main.firstChild);
    return z;
  }
  var X = function () { return '<button class="pl-x" type="button" data-pl-x aria-label="بستن">' + PD.svg('x', 'ic-18') + '</button>'; };

  /* ------------------------------------------------------------------ home */
  function home() {
    if (PD.state === 'loading' || !document.getElementById('hb')) return;
    var st = status(), live = sold();
    // 2 · the chip (rendered at once, before the tour measures the page)
    // 2026-12-15 owner: the home chip is removed for now (it moves somewhere else later); CFG.homeChip turns it back on
    if (CFG.homeChip && (st === 'trial' || st === 'ended')) {
      var hot = st === 'trial' && left() <= CFG.remindLeft;
      var chip = el('button', 'pl-chip' + (hot ? ' hot' : '') + (st === 'ended' ? ' off' : ''), PD.svg(st === 'ended' ? 'stop' : 'send', 'ic-16') + '<span>' + (st === 'ended' ? COPY.chipEnded : COPY.chipTrial()) + '</span>' + PD.svg('chev', 'ic-16'));
      chip.type = 'button'; chip.id = 'pl-chip';
      zone().appendChild(chip);
      chip.addEventListener('click', function () { st === 'ended' ? endSheet(live) : trialSheet(live); });
      if (hot && !S.seen.remindChip) { S.seen.remindChip = 1; save(); track('trial_reminder_sent', { day: day(), channel: 'in-app-chip' }); }
    }
    if (st === 'ended' && !S.seen.endTracked) { S.seen.endTracked = 1; save(); track('trial_ended', { converted: false }); }
    // 7 · purchase card (the seller's own action: not counted)
    if (st === 'paid' && S.seen.bought === false) return whenCalm(bought, true);
    // 6 · trial ended (once)
    if (st === 'ended' && !S.seen.end) return whenCalm(function () { S.seen.end = 1; save(); return endCard(live); });
    // 4 · two days left: one sheet after the first sale; before it only the bold chip
    if (st === 'trial' && left() <= CFG.remindLeft && (live || CFG.remindPreSale) && !S.seen.remind && !S.noremind) return whenCalm(function () {
      S.seen.remind = 1; save(); track('trial_reminder_sent', { day: day(), channel: 'in-app-sheet' });
      // Q31: before the first sale the same heads-up (the FAQ promise), without a plan link (owner: no plan talk before the first sale)
      if (!live) return sheet({ title: COPY.remindTitle(), body: COPY.remindPre(), later: 'باشه', where: 'home', reason: 'trial-2-days-presale' });
      return sheet({ title: COPY.remindTitle(), body: COPY.remindBody(), extra: '<p class="pl-meta">' + COPY.ecoPrice + '</p>', primary: { label: 'دیدن پلن‌ها', href: plansHref('eco', 'remind') }, off: true, where: 'home', reason: 'trial-2-days' });
    });
    // 1 · trial start (once, only on its first days)
    if (st === 'trial' && !S.seen.start) {
      if (day() > 2 || live) { S.seen.start = 1; save(); }                         // Q07: never first seen after the first sale
      else return whenCalm(function () { S.seen.start = 1; save(); return startCard(); });
    }
    // 3 · result: the box panda says once what the trial did (news, not a prompt)
    // QA issue 2: through the shared slot (waits for a free slot + the calm gap, gives up after ~90 s)
    if (st === 'trial' && day() >= 2 && !S.seen.result && S.seen.start && PD.seller.facts().post && links()) {
      PD.slot.want('plan-result');
      var rt0 = Date.now(), rIv = setInterval(function () {
        if (Date.now() - rt0 < 2600) return;
        // T11: never over the box greeting or a tip that is still open, never in a tour visit
        if (tourVisit() || Date.now() - rt0 > 90000) { clearInterval(rIv); PD.slot.want('plan-result', false); return; }
        var H = PD.homePanda; if (!H || !H.api || !H.api.say || busy() || document.querySelector('.cp-tip.show') || !PD.slot.free('plan-result')) return;
        clearInterval(rIv); PD.slot.take('plan-result');
        S.seen.result = 1; save(); H.api.say(COPY.result(), 5200); track('trial_result_shown', { links: links(), day: day() });
        setTimeout(function () { PD.slot.give('plan-result'); }, 5400);
      }, 400);
    }
  }
  function startCard() {
    // 2026-12-16 owner: compact one-line card; the full timeline opens in the trial sheet («جزئیات»)
    var c = card('pl-start', X() + '<p class="pl-k pl-one">' + PD.svg('spark', 'ic-18') + '<b>' + COPY.startTitle + '</b></p>' +
      '<button class="pl-more" type="button">جزئیات</button>');
    c.classList.add('pl-compact');
    c.querySelector('.pl-more').addEventListener('click', function () { trialSheet(sold()); });
    track('plan_prompt_shown', { where: 'home', reason: 'trial-start' });
    return c;
  }
  function trialSheet(live) {
    sheet({ title: 'پلن پرو رایگان، ' + fa(left()) + ' روز مانده',   // Q18/T21: «،» next to digits
      body: COPY.startBody, extra: timelineHTML() + '<p class="pl-meta">' + COPY.ifNothing() + '</p>',
      primary: live ? { label: 'دیدن پلن‌ها', href: plansHref('eco', 'chip') } : null, later: 'بستن', where: 'home-chip', reason: 'trial-chip' });
  }
  function endSheet(live) {
    sheet({ title: COPY.endTitle(), body: COPY.endBody(live), primary: live ? { label: CFG.baseFree ? 'روشن کردن دایرکت خودکار' : 'دیدن پلن‌ها', href: plansHref('eco', 'end') } : null,
      later: 'بستن', where: 'home-chip', reason: 'trial-ended' });
  }
  function endCard(live) {
    var go = live;   // owner 2026-12-15: trial ended before the first sale = no plan link here (also with ?base=paid); only the account row
    var c = card('pl-end', X() + '<p class="pl-k">' + PD.svg('stop', 'ic-18') + '<b>' + COPY.endTitle() + '</b></p><p class="pl-p">' + COPY.endBody(live) + '</p>' +
      '<div class="pl-row">' + (go ? '<a class="btn btn-primary" data-pl-go href="' + plansHref('eco', 'end') + '">' + (CFG.baseFree ? 'روشن کردن دایرکت خودکار' : 'دیدن پلن‌ها') + '<span class="disc">' + PD.svg('chev') + '</span></a>' : '') +
      '<button class="btn btn-' + (go ? 'ghost' : 'secondary') + ' pl-ok" type="button" data-pl-x>فهمیدم</button></div>');
    var g = document.querySelector('#pl-end [data-pl-go]'); if (g) g.addEventListener('click', function () { track('plan_prompt_tapped', { where: 'home', reason: 'trial-ended' }); });
    track('plan_prompt_shown', { where: 'home', reason: 'trial-ended' });
    return c;
  }
  function bought() {
    var p = S.plan;
    var c = card('pl-bought', X() + '<p class="pl-k">' + PD.svg('check', 'ic-18') + '<b>' + COPY.boughtTitle(p) + '</b></p>' +
      '<ul class="pl-list">' + COPY.boughtList[p.id].map(function (t, i) { if (i === 0 && p.id !== 'pro') t = COPY.boughtFirst(p); return '<li>' + PD.svg('check', 'ic-16') + '<span>' + t + '</span></li>'; }).join('') + '</ul>' +
      '<div class="pl-row"><button class="btn btn-primary" type="button" data-pl-tour>ببین چی باز شد<span class="disc">' + PD.svg('chev') + '</span></button><button class="btn btn-ghost pl-ok" type="button" data-pl-x>فهمیدم</button></div>');
    S.seen.bought = true; save();
    // Q33: the seller must see the confirmation: if the card lands under the nav / off screen, scroll it into view once
    setTimeout(function () {
      var r = c.getBoundingClientRect(), nav = document.querySelector('.nav-wrap'), nb = nav ? nav.getBoundingClientRect().top : innerHeight;
      if (r.bottom > nb - 8) window.scrollBy({ top: Math.min(r.top - 80, r.bottom - nb + 16), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }, 350);
    // T13: the chapter shows the card's own list once; then the card goes (no replay from the same card)
    var tb = c.querySelector('[data-pl-tour]');
    tb.addEventListener('click', function () {
      track('plan_tour_start', { plan: p.id }); if (!PD.tour) return;
      tb.hidden = true; PD.tour.start('plan', 'cta');
      var on = false, n = 0, iv = setInterval(function () {   // after the chapter has run (tr-on came and went)
        if (html.classList.contains('tr-on')) { on = true; return; } if (!on && ++n < 20) return;
        clearInterval(iv); c.classList.add('pl-out'); setTimeout(function () { c.remove(); }, 220);
      }, 300);
    });
    return c;
  }

  /* 2026-12-16 full QA (Q12): ONE answer to «is auto DM on?» for every screen: on with a plan or during the trial; off after the
     trial without a plan; in the seller's own shop also off before the trial started (code not posted yet). The demo shop without
     a trial record stays on (its sample data). */
  function dmOn() { var s = status(); return s === 'paid' || s === 'trial' || (s === 'none' && (!PD.seller.own() || !!PD.seller.facts().post)); }   // none + code posted = a stage jump without a trial record: on
  /* ------------------------------------------------------------------ s-account-01: the «پلن و اشتراک» row */
  function account01() {
    var rr = document.querySelector('#row-reply .pill');                             // Q12: the auto-DM row follows the same state
    if (rr && !dmOn()) { rr.className = 'pill' + (status() === 'ended' ? ' pl-lock' : ''); rr.innerHTML = (status() === 'ended' ? PD.svg('lock', 'ic-14') : '') + 'خاموش'; }
    var a = document.querySelector('a.li[href*="s-plans-01"]'); if (!a) return;
    var d = a.querySelector('.d'); if (d) d.textContent = COPY.accRow();
    var h = a.getAttribute('href'), extra = 'why=account&plan=' + (S.plan ? S.plan.id : 'eco');
    a.setAttribute('href', h + (h.indexOf('?') < 0 ? '?' : '&') + extra);
    if (status() === 'trial' && left() <= CFG.remindLeft) a.insertAdjacentHTML('beforeend', '<span class="pill wait">' + fa(left()) + ' روز</span>');
  }

  /* ------------------------------------------------------------------ s-account-03: lock next to the feature (limit) */
  function account03() {
    var main = document.querySelector('main[data-show~="main"]'); if (!main) return;
    var st = status(), planId = st === 'paid' ? S.plan.id : null;
    function lockSheet(c, reason) {
      sheet({ title: c.title, body: c.body, primary: { label: 'دیدن پلن‌ها', href: plansHref(c.plan, 'lock') }, where: 's-account-03', reason: reason });
    }
    // Q13 (T21): the seller's own shop shows its own counts: links = coded comments answered (0 before the code / on its first day,
    // at most 4, 1 in the first-sale shop); tracking codes only after its first order was shipped; no clock time in the future
    var A = window.PD_A03, own = PD.seller.own();
    if (A) {
      var hm = function (ts) { var d = new Date(ts); return fa(('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2)); };
      var n1 = own ? (!PD.seller.facts().post ? 0 : st === 'none' ? (PD.seller.firstSale() ? 1 : 0) : links()) : 12, n3 = own ? (PD.seller.has('ship') ? 1 : 0) : 2;
      A.counts([n1 ? 'امروز: ' + fa(n1) + '، آخرین بار: امروز، ' + hm(Date.now() - 25 * 60000) : 'امروز: ۰', 'امروز: ' + fa(n1), 'امروز: ' + fa(n3)]);
    }
    // Q12: off after the trial (no plan) and, in the own shop, before the trial started: master switch, all three rules, the note
    if (A && !dmOn()) A.lockOff(st === 'ended' ? 'خاموش است؛ دوره‌ی ۷ روز رایگان تموم شد. لینک‌های خرید و کدها کار می‌کنند.' : 'هنوز روشن نشده؛ کد اولین محصولت را که در اینستاگرام بگذاری، ۷ روز رایگان روشن می‌شود.',
      st === 'ended' && sold() ? function () { lockSheet(COPY.lockDm, 'lock-auto-dm'); } : null);
    // the comment → DM rule after the trial (no plan): off + lock
    var r1 = document.getElementById('rule-1');
    if (st === 'ended' && CFG.baseFree && r1) {
      var pill = r1.querySelector('[data-pill]'); if (pill) { pill.className = 'pill pl-lock'; pill.innerHTML = PD.svg('lock', 'ic-14') + 'خاموش'; }
      var cnt = r1.querySelector('[data-cnt]'); if (cnt) cnt.textContent = 'دوره‌ی رایگان تموم شد؛ لینک‌های خرید و کدها کار می‌کنن';
      if (sold()) {                                                                   // owner: no plan talk before the first sale
        r1.classList.add('pl-tap'); r1.setAttribute('role', 'button'); r1.tabIndex = 0;
        r1.addEventListener('click', function () { lockSheet(COPY.lockDm, 'lock-auto-dm'); });
      }
    }
    if (!sold()) return;                                                              // owner: no plan talk before the first sale
    // the buyer assistant (Plus and Pro): a locked rule card with the real need («۳ سؤال بی‌جواب»)
    if (hasProAccess() || planId === 'plus') return;
    var note = document.getElementById('rules-note'); if (!note) return;
    var c = el('section', 'glass card stack pl-tap', '<div class="row"><span class="icon-chip butter">' + PD.svg('comment', 'ic-20') + '</span>' +
      '<span class="grow"><span class="t-meta">وقتی خریدار در دایرکت سؤال بپرسد</span><b class="t-card" style="display:block">دستیار خریدار جوابش را می‌دهد</b></span>' +
      '<span class="pill pl-lock">' + PD.svg('lock', 'ic-14') + 'پلاس</span></div><p class="t-meta">' + (own ? 'سؤال خریدارها در دایرکت را با پلن پلاس خودکار جواب می‌دهد.' : 'این هفته ۳ سؤال خریدار بی‌جواب ماند.') + '</p>');   // Q13: no demo count in the own shop
    c.id = 'pl-lock-buyer'; c.setAttribute('role', 'button'); c.tabIndex = 0;
    note.parentNode.insertBefore(c, note.nextSibling);   // after «این سه پاسخ با هم…» (that note is about the three rules above)
    c.addEventListener('click', function () { lockSheet(COPY.lockBuyer, 'lock-buyer-assistant'); });
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); } });
  }

  /* ------------------------------------------------------------------ s-plans-01: words by status + FAQ from COPY */
  function plans() {
    var top = document.querySelector('.pl-trial span'), t = COPY.plansTop(); if (top && t) top.textContent = t;
    var acc = document.querySelector('.accordion'); if (acc && !document.getElementById('pl-faq')) {
      var mark = el('span'); mark.id = 'pl-faq'; mark.hidden = true; acc.parentNode.insertBefore(mark, acc.nextSibling);
      COPY.faq().reverse().forEach(function (f) {
        var d = el('details', 'accordion glass', '<summary>' + f[0] + PD.svg('down', 'ic-20') + '</summary><p>' + f[1] + '</p>');
        acc.parentNode.insertBefore(d, mark.nextSibling);
      });
    }
    track('plan_page_view', { why: q.get('why') || null, plan: q.get('plan') || null, status: status() });
  }

  /* production: Eco without a trial yet = the 7-day trial; otherwise the bank gateway, which returns here with the result.
     The prototype skips the gateway and lands on the home with the purchase card. */
  function buy(id, months, why) {
    if (id === 'eco' && status() === 'none') { S.trial = { start: Date.now() }; save(); track('trial_started', { feature: 'auto-dm', trigger: 'plans' }); return 's-home-01.html'; }
    if (status() === 'trial') track('trial_ended', { converted: true });
    // Q46: buying during the trial keeps its free days (the plan starts after them); Q18: remember an ended trial for the card copy
    var base = status() === 'trial' ? endAt() : status() === 'paid' ? S.plan.until : Date.now(), after = status() === 'ended' ? 'ended' : '';
    S.plan = { id: id, m: months || 1, until: base + (months || 1) * 30 * DAY, at: Date.now(), after: after }; S.seen.bought = false; save();
    track('plan_purchased', { plan: id, period: months || 1, from: why || q.get('why') || null });
    return 's-home-01.html';
  }

  PD.plan = { hasProAccess: hasProAccess, trialActive: trialActive, status: status, day: day, left: left, buy: buy, copy: COPY, cfg: CFG, track: track, state: function () { return JSON.parse(JSON.stringify(S)); } };

  document.dispatchEvent(new Event('pd-plan-ready'));
  if (q.get('shot') || q.get('mini')) return;
  if (page === 's-home-01') home();
  else if (page === 's-account-01') account01();
  else if (page === 's-account-03') account03();
  else if (page === 's-plans-01') plans();
})();
