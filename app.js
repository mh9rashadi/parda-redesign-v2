/* Parda next · prototype helper. Load in <head> (no defer): the first block must run before paint.
   URL params (all optional, also remembered in localStorage):
     ?theme=light|dark   ?glass=lite|full|auto   ?state=<name>   ?sheet=<id>   ?shot=1 (hide prototype chrome)  */
(function () {
  window.PD_BASE = (document.currentScript && document.currentScript.src || '').replace(/app\.js(\?.*)?$/, '');
  window.PD_V = ((document.currentScript && document.currentScript.src || '').match(/\?v=[^&#]+/) || [''])[0];   // publish version (build_site.py), reused for files loaded from here
  var q = new URLSearchParams(location.search), d = document.documentElement, ls = {};
  try { ls = window.localStorage; } catch (e) {}
  function pref(k, def) { var v = q.get(k); if (v) { try { ls.setItem('pd-' + k, v); } catch (e) {} return v; } try { return ls.getItem('pd-' + k) || def; } catch (e) { return def; } }
  var theme = q.get('theme') === 'dark' ? 'dark' : 'light';   // 2026-12-16 owner: light only from now on; dark only on an explicit ?theme=dark, never remembered
  var glass = 'auto';
  // Glass rule (checkpoint 1): full glass is the default everywhere. Lite only when the browser cannot blur
  // or the OS asks for reduced transparency. The hub toggle (?glass=lite|full|auto) stays for testing.
  var canBlur = window.CSS && (CSS.supports('backdrop-filter', 'blur(1px)') || CSS.supports('-webkit-backdrop-filter', 'blur(1px)'));
  var capable = canBlur && !matchMedia('(prefers-reduced-transparency: reduce)').matches;
  d.setAttribute('data-theme', theme);
  d.classList.toggle('glass-full', glass === 'full' || (glass === 'auto' && capable));
  if (q.get('shot') || q.get('mini')) d.classList.add('shot');
  if (q.get('mini')) d.classList.add('mini');   // live mini render inside the story viewer
  // prototype flags kept in localStorage: pd-setup-hidden (checklist finished and gone), pd-tour-seen (old intro story, unused), pd-tour (panda tour, onboarding/tour.js)
  // 2026-12-15 tour QA (T19): ?reset=1 acts once: it is removed from the address at once, so Back / reload never reset again
  var navE0 = (window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
  if (q.get('reset') && navE0.type !== 'back_forward') { try { ls.removeItem('pd-setup-hidden'); ls.removeItem('pd-tour-seen'); ls.removeItem('pd-story-seen'); ls.removeItem('pd-torob-hidden'); ls.removeItem('pd-sync-card-products'); ls.removeItem('pd-seller'); ls.removeItem('pd-tour'); ls.removeItem('pd-ai-v1'); ls.removeItem('pd-plan'); ls.removeItem('pd-cp-hi'); sessionStorage.clear(); } catch (e) {} }
  if (q.get('reset')) { try { var ru = new URL(location.href); ru.searchParams.delete('reset'); history.replaceState(history.state, '', ru.pathname + ru.search + ru.hash); } catch (e) {} }

  /* ---- 2026-12-14 (owner decisions 1–10): the seller's REAL facts drive the whole panel ----
     localStorage «pd-seller» = { account, shop, page, product, post, order (steps), ship, sheba (features): bool, celebrated, firstSale: bool, info:{name,shop,about}, prod:{name,price,code} }.
     Stage = the first fact not done (maze step id), or «live» when all are done. No pd-seller yet = the established demo shop (live).
     ?stage=<step id|live> sets the facts (steps before it done, it and after undone; live = all done + celebrated) on a normal
     navigation; when it equals the saved stage nothing changes (so facts done out of order survive). PD.keep() carries it on every link.
     Legacy hub links: ?state=empty|new|main on the home (and the tab roots in LEGACY) show that stage for that page view only.
     2026-12-17 (4 tabs / sales report): «the tab roots» here = the tab roots + s-sales-01 (now the non-tab sales report page) in LEGACY.
     2026-12-15 (owner): «firstSale» flag in pd-seller. done() sets it when the seller's OWN journey completes the last fact (since
     2026-12-16: the first order arrives, ?event=order). Then every tab shows the seller's own first-sale data (their one product, their
     one paid order SC-7K2MQD — unsent until they ship it —, that one sale, that amount in the wallet, home stats 1 order / 0 late).
     Without it, stage «live» = the established demo shop (5 products, 23 orders…): a plain ?stage=live URL with no saved journey
     (factsFor drops the flag), no pd-seller at all, and ?state=main hub links. Helpers: PD.seller.firstSale(), .own(), .firstOrder().
     2026-12-16 (owner): «ثبت ارسال» and «ثبت شبا» are NOT steps of selling. The maze has 6 steps (account … order); the first order
     arriving (buyer paid) IS the first real sale: stage «live», firstSale, the celebration once on the next home visit.
     ship / sheba stay as plain FEATURE flags (FEATS): done('ship') on the first order's ship form, done('sheba') on a Sheba save;
     they never move the stage, never fire pd:milestone (pd:feature instead) and never celebrate. The demo live shop has both.
     ?event=order = the real order event of the prototype (the buyer paid the first order): every step done, firstSale, not yet
     celebrated; ?event=sold = the same, already celebrated (the seller's own data after the celebration). Acts once (like ?reset). */
  /* 2026-12-16 full QA (Q57): a picture that fails to load never shows the broken-image glyph: a story face keeps its tone colour,
     an avatar shows the shop's first letter */
  document.addEventListener('error', function (e) {
    var t = e.target; if (!t || t.tagName !== 'IMG') return;
    var av = t.closest && t.closest('.avatar'); t.style.display = 'none';
    if (av && !av.dataset.ini) { av.dataset.ini = 1; var n = (window.PD && PD.seller && PD.seller.info() && PD.seller.info().shop) || 'پ'; av.insertBefore(document.createTextNode(n.charAt(0)), av.firstChild); }
  }, true);
  var STEPS = ['account', 'shop', 'page', 'product', 'post', 'order'], FEATS = ['ship', 'sheba'];
  var page = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  function factsFor(st) { var i = STEPS.indexOf(st), f = {}; STEPS.forEach(function (k, j) { f[k] = st === 'live' || i < 0 || j < i; }); FEATS.forEach(function (k) { f[k] = st === 'live' || i < 0; }); f.celebrated = st === 'live' || i < 0; return f; }
  function stageOf(f) { for (var i = 0; i < STEPS.length; i++) if (!f[STEPS[i]]) return STEPS[i]; return 'live'; }
  function allDone(f) { return stageOf(f) === 'live'; }
  var saved = null; try { saved = JSON.parse(ls.getItem('pd-seller') || 'null'); } catch (e) {}
  var facts = saved || factsFor('live');
  function store() { try { ls.setItem('pd-seller', JSON.stringify(facts)); } catch (e) {} }
  // 2026-12-18 owner decision (bank cards): the old single card «bank» {no, bank, ok} becomes the list «banks» [{bank, no, ok, main}] on read
  if (facts.bank && !facts.banks) { facts.banks = facts.bank.no ? [{ bank: facts.bank.bank, no: facts.bank.no, ok: !!facts.bank.ok, main: !!facts.bank.ok }] : []; delete facts.bank; store(); }
  /* 2026-12-18 owner decision (bank cards): several bank cards; ONE verified card is «کارت تسویه» (main) and gets the settlements.
     pd-seller.banks = [{ bank, no (16 digits), ok (approved by the bank), main (settlement card), sh (last 4 of the Sheba, demo card only) }].
     No list saved yet: fact sheba = the demo shop's verified Mellat card, otherwise no card. */
  var DEMO_BANK = { bank: 'بانک ملت', no: '6104337800002735', sh: '4412', ok: true, main: true };
  function banksOf(v) { var l = v.banks || facts.banks; return l ? l : v.sheba ? [Object.assign({}, DEMO_BANK)] : []; }
  function okBank(v) { return banksOf(v).some(function (b) { return b.ok; }); }
  // 2026-12-18 owner decision (#21): same rule as seller.own() below, for the DEF table (a page view of the seller's OWN data)
  function ownOf(v) { return !allDone(v) || (!!v.firstSale && q.get('state') !== 'main'); }
  var navE =(window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
  var urlStage = q.get('stage');
  if (urlStage && (urlStage === 'live' || STEPS.indexOf(urlStage) > -1) && urlStage !== stageOf(facts) && navE.type !== 'back_forward') {
    // T19: a jump FORWARD keeps facts the seller already did out of order (a Sheba registered before the first order stays);
    // a jump back resets the later steps as before. imports (T3) are kept like info / prod.
    var fwd = saved && STEPS.indexOf(urlStage) > STEPS.indexOf(stageOf(facts)) && urlStage !== 'live', old = facts;
    facts = Object.assign(factsFor(urlStage), { info: facts.info, prod: facts.prod, imports: facts.imports, pedits: facts.pedits, banks: facts.sheba ? facts.banks : undefined, prodDel: facts.prodDel, shopName: facts.shopName, shipCost: facts.shipCost });   // 2026-12-18 owner decision: the card list (was bank) and a deleted own product (prodDel) are kept like prod
    if (fwd) STEPS.forEach(function (k, j) { if (j > STEPS.indexOf(urlStage) && old[k]) facts[k] = true; });
    if (fwd && old.sheba) facts.sheba = true;                             // 2026-12-16: a Sheba registered early (a feature, not a step) survives a forward jump
    store();
  }
  // 2026-12-16: ?event=order|sold = the buyer paid the seller's first order (see above). Acts once, then the address says stage=live.
  var ev = q.get('event');
  if ((ev === 'order' || ev === 'sold') && navE.type !== 'back_forward' && !(facts.order && facts.firstSale)) {
    STEPS.forEach(function (k) { facts[k] = true; }); facts.ship = false; facts.firstSale = true; facts.celebrated = ev === 'sold'; store();
  }
  if (ev) { try { var eu = new URL(location.href); eu.searchParams.delete('event'); if (eu.searchParams.get('stage')) eu.searchParams.set('stage', stageOf(facts)); history.replaceState(history.state, '', eu.pathname + eu.search + eu.hash); } catch (e) {} }
  var LEGACY = { 's-home-01': { empty: 'page', 'new': 'product', main: 'live' }, 's-account-01': { 'new': 'page', main: 'live' },
    's-products-01': { empty: 'page', main: 'live' }, 's-orders-01': { empty: 'page', main: 'live' }, 's-sales-01': { empty: 'page', main: 'live' },
    's-wallet-01': { empty: 'page', main: 'live' } };   // 2026-12-15: s-ai-01 (chat list) removed, no history
  var leg = !urlStage && LEGACY[page] && LEGACY[page][q.get('state')];
  var view = leg && leg !== stageOf(facts) ? factsFor(leg) : facts;   // what THIS page view shows
  // default page state from the facts (an explicit ?state= always wins, so every hub link renders as before)
  var DEF = {
    's-home-01': function (v) { return allDone(v) && v.celebrated ? 'main' : 'new'; },
    's-products-01': function (v) { return (v.product && !(v.prodDel && ownOf(v))) || (v.imports && v.imports.length) ? 'main' : 'empty'; },   // T3: imported drafts count · 2026-12-18 owner decision (#21): a deleted own product leaves the list (the step stays done)
    's-products-04': function (v) { return v.product ? 'main' : 'empty'; },
    's-orders-01': function (v) { return v.order ? 'main' : 'empty'; },
    's-sales-01': function (v) { return v.order ? 'main' : 'empty'; },                       // the first paid order is a sale (2026-12-16: = stage live, firstSale)
    's-wallet-01': function (v) { return allDone(v) && !v.firstSale ? (okBank(v) ? 'main' : 'nobank') : v.order ? (v.sheba ? 'zero' : 'nobank') : 'empty'; },   // own first sale: pending amount (page script) · 2026-12-18 owner decision (bank cards): no verified card = nobank
    's-wallet-03': function (v) { var l = banksOf(v); return !l.length ? 'empty' : okBank(v) ? 'main' : 'pending'; },   // Q17: a new card stays «در حال بررسی» until checked · 2026-12-18 owner decision (bank cards): main = at least one verified card
    's-paylink-01': function (v) { return !allDone(v) || v.firstSale ? (v.paylinks && v.paylinks.length ? 'main' : 'empty') : 'main'; },    // Q26: the own shop shows only its own pay links (Q47)
    's-account-01': function (v) { return v.page ? 'main' : 'new'; },
    's-account-02': function (v) { return v.shop ? 'main' : 'empty'; },
    's-account-03': function (v) { return v.page ? 'main' : 'noconnect'; },
    's-import-01': function (v) { return v.page ? 'main' : 'noconnect'; }
  };
  var state0 = q.get('state') || (DEF[page] ? DEF[page](view) : 'main');
  var seller = {
    steps: STEPS, page: page,
    facts: function () { return facts; }, view: function () { return view; },
    stage: function () { return stageOf(view); },                         // stage of this page view (carried by PD.keep)
    live: function () { return allDone(view); },                          // first real sale done (all facts)
    has: function (k) { return !!view[k]; },
    product: function () { return facts.prod || { name: 'کیف چرمی دست‌دوز مشکی', price: 450000, code: 'کیف' }; },
    setProduct: function (p) { facts.prod = p; delete facts.prodDel; if (view !== facts) delete view.prodDel; store(); try { sessionStorage.setItem('pd-product', JSON.stringify(p)); } catch (e) {} },   // 2026-12-18 owner decision (#21): a new own product clears «deleted» (prodDel)
    /* 2026-12-15 tour QA (T2/T3): products brought in from Instagram posts / the previous store / Hamsalam (2026-12-17 removed own-site & Mixin routes (owner)).
       [{ src:'ig'|'bs'|'hs'|'new', i, name, price, code, on }] (on:false = «شروع نشده»; 2026-12-16 add-product v2: the old src 'site' = Hamsalam is retired). The first import of a seller without a product IS the first product
       (owner question T2, recommended option a): it becomes PD.seller.product() and the fact «product» is done; the rest show
       on s-products-01 as «شروع نشده» drafts. Returns true when this import made the first product. */
    imports: function () { return facts.imports || []; },
    addImports: function (list) {
      // 2026-12-18 owner decision (#21): after the own product was deleted (step still done), the next import becomes the own product again, no new milestone
      var cur = facts.imports || [], need = !facts.product, first = need || !!facts.prodDel;
      list.forEach(function (it) { if (!cur.some(function (x) { return x.src === it.src && x.i === it.i; })) cur.push(it); });
      facts.imports = cur; if (view !== facts) view.imports = cur;
      // 2026-12-18 final review (#77): the first import keeps its own stock (none = «همیشه», as every other imported item); it got the old default 10
      if (first && list.length) { seller.setProduct(Object.assign({}, list[0], { from: list[0].src + ':' + list[0].i, stock: list[0].stock == null ? null : list[0].stock })); }
      store();
      if (need && list.length) seller.done('product');
      return need && list.length > 0;
    },
    info: function () { return facts.info || null; },
    /* a real milestone happened: mark the fact, save, tell listeners (a future onboarding tour hooks into pd:milestone).
       Returns true when this completed the last fact (the home then shows the celebration once). */
    done: function (id) {
      if (FEATS.indexOf(id) > -1) {   // 2026-12-16: shipping / Sheba = features, no maze effect
        facts[id] = true; if (view !== facts) view[id] = true; store();
        document.dispatchEvent(new CustomEvent('pd:feature', { detail: { id: id } })); return false;
      }
      if (STEPS.indexOf(id) < 0) return false;
      var was = allDone(facts); facts[id] = true; if (view !== facts) view[id] = true;
      if (!was && allDone(facts)) { facts.firstSale = true; if (view !== facts) view.firstSale = true; }   // the seller's own journey reached live
      store();
      document.dispatchEvent(new CustomEvent('pd:milestone', { detail: { id: id } }));
      return !was && allDone(facts) && !facts.celebrated;
    },
    celebrate: function () { facts.celebrated = true; if (view !== facts) view.celebrated = true; store(); document.dispatchEvent(new CustomEvent('pd:badge')); },   // Q39: the nav badge redraws
    /* 2026-12-16 full QA: small saved values of the seller (Q17 bank card {no, bank, ok}, Q25 shop name / shipping); set(k, v) saves, get(k) reads */
    set: function (k, v) { facts[k] = v; if (view !== facts) view[k] = v; store(); },
    get: function (k) { return view[k] !== undefined ? view[k] : facts[k]; },
    /* Q16/Q25: edits saved on a product ({ name, price, code, stock (null = همیشه), models: [stock per model] }), read by products-data.js */
    pedit: function (key, patch) { var all = facts.pedits || {}; if (patch === undefined) return all[key] || null; all[key] = Object.assign(all[key] || {}, patch); facts.pedits = all; if (view !== facts) view.pedits = all; store(); return all[key]; },
    /* 2026-12-16 full QA (Q23, owner question, recommended option a): a signed-up seller's Instagram page is named after the shop
       typed at sign-up («شال سارا» → @shal.sara), not the demo page. null = the demo shop (طلق پرس ثابت / @talghpress.sabet) */
    igPage: function () {
      var inf = facts.info; if (!inf || !inf.shop || !seller.own()) return null;
      var T = { 'ا': 'a', 'آ': 'a', 'ب': 'b', 'پ': 'p', 'ت': 't', 'ث': 's', 'ج': 'j', 'چ': 'ch', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z', 'ژ': 'zh', 'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'z', 'ط': 't', 'ظ': 'z', 'ع': '', 'غ': 'gh', 'ف': 'f', 'ق': 'gh', 'ک': 'k', 'ك': 'k', 'گ': 'g', 'ل': 'l', 'م': 'm', 'ن': 'n', 'و': 'o', 'ه': 'h', 'ی': 'i', 'ي': 'i', 'ئ': 'i', 'ء': '', 'ۀ': 'e', 'ة': 'e' };
      var h = inf.shop.trim().split(/\s+/).map(function (w) { return w.split('').map(function (c) { return T[c] !== undefined ? T[c] : /[a-z0-9_]/i.test(c) ? c.toLowerCase() : ''; }).join(''); }).filter(Boolean).join('.');
      var k = 0; for (var i = 0; i < inf.shop.length; i++) k = (k * 31 + inf.shop.charCodeAt(i)) % 900;
      return { name: inf.shop.trim(), handle: (h || 'shop').slice(0, 30), followers: 180 + k };
    },
    /* Q17: the seller's bank card line for the wallet / account rows (null = the demo shop's verified Mellat account) */
    // 2026-12-18 owner decision (bank cards): the line of the settlement card (the first card while none is verified); null while the
    // card list was never touched (the pages keep their demo Mellat text) unless any is true (the payout request saves where it goes)
    bankLine: function (any) {
      if (!any && !view.banks && !facts.banks) return null;
      var l = banksOf(view), b = l.filter(function (x) { return x.ok && x.main; })[0] || l[0]; if (!b || !b.no) return null;
      return { t: seller.bankText(b), ok: !!b.ok };
    },
    /* 2026-12-18 owner decision (bank cards): the card list (copies) and its changes. setBanks keeps exactly one verified card as «کارت تسویه»:
       the chosen one, else the first verified; a pending card never is. No card left = fact sheba off. */
    banks: function () { return banksOf(view).map(function (b) { return Object.assign({}, b); }); },
    bankText: function (b) { return b.sh ? b.bank + '، شبا …' + PD.fa(b.sh) : b.bank + '، کارت ' + PD.fa(b.no.slice(0, 4)) + ' … ' + PD.fa(b.no.slice(-4)); },
    setBanks: function (l) {
      var seen = false; l.forEach(function (b) { b.ok = !!b.ok; b.main = !!(b.ok && b.main && !seen); if (b.main) seen = true; });
      if (!seen) { var f = l.filter(function (b) { return b.ok; })[0]; if (f) f.main = true; }
      facts.banks = l; if (view !== facts) view.banks = l;
      if (!l.length) { facts.sheba = false; if (view !== facts) view.sheba = false; }
      store();
    },
    addBank: function (no, bank) { var l = seller.banks(); l.push({ bank: bank, no: no, ok: false, main: false }); seller.setBanks(l); },   // a new card = pending; the settlement card stays
    approveBanks: function () { var l = seller.banks(); l.forEach(function (b) { b.ok = true; }); seller.setBanks(l); },                  // the bank check passed (prototype: «بررسی دوباره»); main does not move
    setMainBank: function (i) { var l = seller.banks(); if (!l[i] || !l[i].ok) return; l.forEach(function (b, k) { b.main = k === i; }); seller.setBanks(l); },
    removeBank: function (i) { var l = seller.banks(); l.splice(i, 1); seller.setBanks(l); },
    // today's settlement request is on its way (s-wallet-01, pd-seller.payout): its card cannot go while it is the only verified one
    payoutPending: function () { var p = seller.get('payout'); return !!(p && p.day === new Date().toDateString()); },
    /* 2026-12-18 owner decision (#21): the seller deletes their OWN product (before it has an order): it leaves the list, its page and the
       home; the maze step «product» stays done (prodDel marks it; PD.seller.product() falls back to the sample for stories that need a name).
       The import it came from goes too (it would come back as a card). A new product (setProduct) clears it. */
    dropProduct: function () {
      var p = facts.prod; if (p && p.from) { facts.imports = (facts.imports || []).filter(function (x) { return x.src + ':' + x.i !== p.from; }); if (view !== facts) view.imports = facts.imports; }
      delete facts.prod; facts.prodDel = true; if (view !== facts) view.prodDel = true; store();
      try { sessionStorage.removeItem('pd-product'); } catch (e) {}
    },
    prodGone: function () { return !!facts.prodDel && !facts.prod && seller.own(); },
    /* finishing sign-up: a fresh seller (account + shop done, everything else undone) */
    signup: function (info) { facts = factsFor('page'); facts.info = info; view = facts; store(); try { ls.removeItem('pd-tour-seen'); ls.removeItem('pd-tour'); ls.removeItem('pd-plan'); ls.removeItem('pd-cp-hi'); sessionStorage.removeItem('pd-tour-auto'); sessionStorage.removeItem('pd-plan-auto'); } catch (e) {} },   // a fresh seller starts the panda tour from zero
    // live reached through the seller's own journey (not the demo shop; ?state=main always shows the demo shop)
    firstSale: function () { return !!view.firstSale && allDone(view) && q.get('state') !== 'main'; },
    // this page view shows the seller's OWN data (pre-sale stages, or the first-sale shop) instead of the established demo shop
    own: function () { return !allDone(view) || seller.firstSale(); },
    // the seller's first order (= the first real sale; paid, then shipped like any order): their product, buyer نگار احمدی, total = price + ۸۰٬۰۰۰ shipping
    firstOrder: function () { var p = seller.product(); return { code: 'SC-7K2MQD', buyer: 'نگار احمدی', city: 'شیراز', product: p.name, total: (p.price || 0) + 80000, sent: !!view.ship }; },
    // orders badge on the nav: removed permanently (2026-12-30 owner request)
    ordersBadge: function () { return ''; }
  };
  window.PD = { theme: theme, glass: glass, state: state0, q: q, seller: seller,
    flag: function (k, v) { try { if (v === undefined) return ls.getItem('pd-' + k); ls.setItem('pd-' + k, v); } catch (e) { return null; } },
    fa: function (n) { return String(n).replace(/\d/g, function (c) { return '۰۱۲۳۴۵۶۷۸۹'[c]; }); },
    num: function (n) { return PD.fa(String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '٬')); } };
  /* 2026-12-18 owner decision (dates): ONE «today» for every demo date of the prototype (owner: «باید تاریخ واقعی بیاد از بکند بشینه روش»).
     In production these dates come from the backend; the prototype fakes them relative to the real current date (as the plan trial
     in plans/plan-moments.js does, which now formats with this helper too). Every story keeps its offsets: the late order 2 days past
     its deadline, the newest orders today, ship dates from tomorrow …
     PD.today() = today (local, noon) · PD.jdate(offsetDays, fmt) = that day in the Jalali calendar (Intl 'fa-IR-u-ca-persian'):
     fmt 'd' (default) «۱۶ آذر» · 'dy' «۱۶ آذر ۱۴۰۵» · 'wdy' «چهارشنبه ۱۶ آذر ۱۴۰۵» · 'n' «۱۴۰۵/۰۹/۱۶» · 'k' «14050916» (sort key)
     · 'auto' = 'd', plus the year when it is not this year. PD.jfmt(date, fmt) formats any Date; PD.jparts(offsetDays) = { y, m, d }.
     Static markup: an empty <span data-jd="-2"></span> (or data-jd="2 wdy") is filled with that date while the page is parsed. */
  var JP = (function () { try { return new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric' }); } catch (e) { return null; } })();
  var JM = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
  var JW = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'];
  function today() { var d = new Date(); d.setHours(12, 0, 0, 0); return d; }
  function dayAt(off) { var d = today(); d.setDate(d.getDate() + (+off || 0)); return d; }
  function jparts(d) {
    var p = { y: 0, m: 0, d: 0 }; if (!JP) return p;
    JP.formatToParts(d).forEach(function (x) { var n = parseInt(String(x.value).replace(/\D/g, ''), 10); if (x.type === 'year') p.y = n; else if (x.type === 'month') p.m = n; else if (x.type === 'day') p.d = n; });
    return p;
  }
  function jfmt(d, fmt) {
    var p = jparts(d), z = function (n) { return (n < 10 ? '0' : '') + n; }; if (!p.y) return '';
    if (fmt === 'k') return p.y + z(p.m) + z(p.d);
    if (fmt === 'n') return PD.fa(p.y + '/' + z(p.m) + '/' + z(p.d));
    if (fmt === 'auto') fmt = p.y === jparts(today()).y ? 'd' : 'dy';
    var s = PD.fa(p.d) + ' ' + JM[p.m - 1] + (fmt === 'dy' || fmt === 'wdy' ? ' ' + PD.fa(p.y) : '');
    return fmt === 'wdy' ? JW[d.getDay()] + ' ' + s : s;
  }
  PD.today = today; PD.jfmt = jfmt; PD.jdate = function (off, fmt) { return jfmt(dayAt(off), fmt); }; PD.jparts = function (off) { return jparts(dayAt(off)); };
})();

(function () {
  var I = {
    home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
    box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
    coin: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10.5h4M9.5 13.5h4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    instagram: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>',
    back: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    chev: '<path d="M15 6l-6 6 6 6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    warn: '<path d="M12 3l10 18H2zM12 10v5M12 18h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    steps: '<path d="M10 6h10M10 12h10M10 18h10M4 5l1.5-1v4M4 11h2l-2 3h2M4 17h2v3H4"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 13h18"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    comment: '<path d="M4 5h16v11H9l-5 4z"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v5h-5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    rocket: '<path d="M5 19c0-3 1-5 3-6l3 3c-1 2-3 3-6 3zM9 13c1-5 5-9 11-9 0 6-4 10-9 11zM15 9h.01"/>',
    store: '<path d="M3 9l2-5h14l2 5M4 9v11h16V9M9 20v-6h6v6M3 9h18"/>',
    bank: '<path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
    spark: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
    login: '<path d="M14 4h5v16h-5M4 12h11M11 8l4 4-4 4"/>',
    swap: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M4 18l5-4 4 3 3-2 4 3"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    offline: '<path d="M3 9a14 14 0 0 1 18 0M6.5 12.5a9 9 0 0 1 11 0M10 16a4 4 0 0 1 4 0M12 19.5h.01M4 4l16 16"/>',
    server: '<rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="13" width="16" height="7" rx="2"/><path d="M8 7.5h.01M8 16.5h.01"/>',
    logout: '<path d="M10 4H5v16h5M9 12h11M16 8l4 4-4 4"/>',
    hourglass: '<path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"/>',
    tag: '<path d="M4 4h8l8 8-8 8-8-8zM8.5 8.5h.01"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
    more: '<path d="M12 5h.01M12 12h.01M12 19h.01"/>',
    qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2M14 18h2v2M18 18h2v2"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    minus: '<path d="M5 12h14"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>',
    scale: '<path d="M12 4v16M6 20h12M5 8h14M5 8l-2.5 6a3 3 0 0 0 5 0zM19 8l-2.5 6a3 3 0 0 0 5 0z"/>',
    text: '<path d="M5 6h14M5 11h14M5 16h9"/>',
    phone: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',
    sms: '<path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5"/>',
    download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
    wallet: '<path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4zM4 7V5a1 1 0 0 1 1-1h11v3M16 13.5h.01"/>',
    send: '<path d="M21 3L3 10l7 3 3 7zM10 13l5-4"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    sort: '<path d="M7 5v14M4 16l3 3 3-3M17 19V5M14 8l3-3 3 3"/>',
    stop: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9v6M14.5 9v6"/>',
    print: '<path d="M7 8V4h10v4M7 17H4V9h16v8h-3M7 14h10v6H7z"/>',
    truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7M7.5 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17.5 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/>',
    chart: '<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>',
    book: '<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12M9 8h6"/>',
    video: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9v6l5-3z"/>',
    pin: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    zip: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M10 11v2M10 15v2M12 13v2"/>',
    percent: '<path d="M6 18L18 6M7.5 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM16.5 18a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/>',
    cart: '<path d="M3 4h3l2.5 11h9L20 8H7M9.5 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM17 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"/>',
    power: '<path d="M12 4v8M7 7a7 7 0 1 0 10 0"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M10.8 12.2L20 3M16 7l3 3M14 9l2 2"/>',
    'eye-off': '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'
  };
  function svg(n, cls) { return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (I[n] || '') + '</svg>'; }
  PD.svg = svg;

  // 2026-12-14 (owner: "switching tabs feels like a reload"). Runs in <head>, before the first paint:
  // 1) blocks of other states (data-show) are hidden at once, not removed later on DOMContentLoaded (they flashed);
  // 2) the four tab pages are prefetched, so a tab change opens from cache (2026-12-17, 4 tabs / sales report:
  //    s-sales-01 left the nav and the prefetch list);
  // 3) cross-page view transition (components.css @view-transition) keeps the nav still and fades the content.
  (function () {
    var st = document.createElement('style'), cur = PD.state;
    function paint() { st.textContent = '[data-show]:not([data-show~="' + String(cur).replace(/[^\w-]/g, '') + '"]){display:none!important}'; }
    Object.defineProperty(PD, 'state', { enumerable: true, get: function () { return cur; }, set: function (v) { cur = v; paint(); } });   // pages may alias the state in <head>
    paint(); document.head.appendChild(st);
    document.addEventListener('DOMContentLoaded', function () { st.remove(); });   // from here the blocks are removed for real (below)
    if (HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
      var sr = document.createElement('script'); sr.type = 'speculationrules';
      sr.textContent = JSON.stringify({ prefetch: [{ source: 'list', urls: ['s-home-01.html', 's-products-01.html', 's-orders-01.html', 's-account-01.html'].map(function (u) { return keep(u); }) }] });
      if (/\/screens\//.test(location.pathname)) document.head.appendChild(sr);
    }
    // 4) on the tab pages the panda kit + assistant load here, render-blocking, so the nav panda is in the first frame
    //    instead of popping in after the page (owner 2026-12-14: «مسکات هم ریلود میشه»).
    // 2026-12-14 owner: the panda leaves the nav (it moves into the AI chat page later) -> no kit/assistant preload on tab pages.
    var pg = location.pathname.split('/').pop();
    // 2026-12-17 (4 tabs / sales report): sales-01 dropped from the tab regex (not a tab any more)
    if (window.PD_NAV_PANDA && /^s-(home-01|products-01|orders-01|account-01|ai-01)\.html$/.test(pg)) {
      window.PD_HEADLOAD = 1;   // the DOMContentLoaded chain below must not load them a second time
      var lk = document.createElement('link'); lk.rel = 'stylesheet'; lk.href = PD_BASE + 'mascot/assistant.css' + PD_V; document.head.appendChild(lk);
      var files = ['mascot/parda-mascot.js'].concat(/home-01|home-v[abc]|ai-01/.test(pg) ? [] : ['ai/ai-data.js'], ['mascot/assistant.js']);
      files.forEach(function (f) { var sc = document.createElement('script'); sc.src = PD_BASE + f + PD_V; sc.async = false; sc.setAttribute('blocking', 'render'); document.head.appendChild(sc); });
    }
  })();

  /* 2026-12-16 full QA (Q50): a cross-page view transition that the browser skips (a second navigation, the tour removed on
     pageswap) rejects its promises; they are handled here so the console stays clean */
  ['pageswap', 'pagereveal'].forEach(function (ev) {
    addEventListener(ev, function (e) { var vt = e.viewTransition; if (!vt) return; [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function (p) { if (p && p.catch) p.catch(function () {}); }); });
  });
  /* 2026-12-18 final review (#70): every automatic reload of a page goes through freshReload(): a plain reload kept the page's old ?stage=
     (e.g. stage=product on a page left before the first product was saved) and, being a 'reload' navigation, re-applied it, which undid the
     step the seller had just finished (page / first product / code posted). The page now reopens with the stage of the saved facts. */
  function freshReload() {
    try {
      var u = new URL(location.href), f = JSON.parse(localStorage.getItem('pd-seller') || 'null');
      if (f && u.searchParams.get('stage')) { u.searchParams.set('stage', PD.seller.steps.filter(function (k) { return !f[k]; })[0] || 'live'); location.replace(u.href); return; }
    } catch (x) {}
    location.reload();
  }
  PD.freshReload = freshReload;
  /* Q59: another tab changed the seller's facts (stage, first order …): this tab reloads to show them (when it is seen again) */
  var staleFacts = false;
  addEventListener('storage', function (e) {
    if (e.key !== 'pd-seller') return;
    try { var n = JSON.parse(e.newValue || 'null'), o = PD.seller.facts(); if (n && ['account', 'shop', 'page', 'product', 'post', 'order', 'ship', 'celebrated', 'firstSale'].some(function (k) { return !!n[k] !== !!o[k]; })) staleFacts = true; } catch (x) {}
    if (staleFacts && document.visibilityState === 'visible' && !document.documentElement.classList.contains('tr-on')) freshReload();
  });
  document.addEventListener('visibilitychange', function () { if (staleFacts && document.visibilityState === 'visible') freshReload(); });   // #70

  // Parda's 4 seller tabs, right → left (same order as the live panel). 2026-12-17 (4 tabs / sales report; owner: فروش‌ها
  // left the nav; its data = s-sales-01 report page, opened
  // from home «گزارش‌های بیشتر»); the home label «میز کار» became «خانه». Indices: home 0 · products 1 · orders 2 · account 3.
  var TABS = [['home', 'خانه', 'home', 's-home-01.html'], ['products', 'محصولات', 'box', 's-products-01.html'], ['orders', 'سفارش‌ها', 'list', 's-orders-01.html'], ['account', 'حساب من', 'user', 's-account-01.html']];
  var MAIN_TABS = ['s-home-01', 's-products-01', 's-orders-01', 's-account-01'];
  var NON_HOME_TABS = ['s-products-01', 's-orders-01', 's-account-01'];

  function keep(href, from) { // carry theme/glass/shot + the seller stage across pages so the prototype stays in the chosen mode
    if (!href || /^(#|https?:|mailto:|javascript:)/.test(href)) return href;
    var u = href.split('#'), p = new URLSearchParams((u[0].split('?')[1]) || ''), path = u[0].split('?')[0];
    ['theme', 'glass', 'shot', 'mini'].forEach(function (k) { if (PD.q.get(k) && !p.get(k)) p.set(k, PD.q.get(k)); });
    if (/(^|\/)(s-[\w-]+|out-instagram)\.html$/.test(path) && /^(s-|out-)/.test(PD.seller.page)) {   // not from the hub: its ?state= rows stay as they were
      p.set('stage', PD.seller.stage());                                   // owner decision 2: the stage travels on every internal link
      if (from && path.replace(/^.*\//, '').replace(/\.html$/, '') !== PD.seller.page && !p.get('from')) p.set('from', PD.seller.page);
    }
    var s = p.toString(); return path + (s ? '?' + s : '') + (u[1] ? '#' + u[1] : '');
  }
  PD.keep = keep;
  /* back buttons (owner decision 9): a cross-link adds ?from=<page>; the page's top back button then returns there.
     Without from, back keeps its fixed parent. from is never carried further (one hop). */
  PD.from = function (href) { return keep(href, true); };
  function isBack(a) { return a.matches('.icon-btn') && /^(بازگشت|برگشت)/.test(a.getAttribute('aria-label') || ''); }
  /* 2026-12-16 (owner): the real pages report the facts that solve a home notification (late order shipped, stock raised) into the
     assistant's store «pd-ai-v1».facts; ai/ai-data.js solved() reads them. Through PDAI when the page loaded it (keeps one copy). */
  PD.notifFact = function (k, v) {
    if (window.PDAI && PDAI.fact) return PDAI.fact(k, v);
    try { var L = localStorage, s = JSON.parse(L.getItem('pd-ai-v1') || '{}') || {}; s.facts = s.facts || {}; if (v === undefined) return s.facts[k]; s.facts[k] = v; L.setItem('pd-ai-v1', JSON.stringify(s)); } catch (e) {}
  };

  PD.toast = function (msg, kind) {
    var host = document.querySelector('.toast-host');
    if (!host) { host = document.createElement('div'); host.className = 'toast-host'; host.setAttribute('role', 'status'); host.setAttribute('aria-live', 'polite'); document.body.appendChild(host); }
    var t = document.createElement('div'); t.className = 'toast ' + (kind || '');
    t.innerHTML = '<span class="tic">' + svg(kind === 'err' ? 'warn' : kind === 'info' ? 'info' : 'check') + '</span><span>' + msg + '</span>';
    host.appendChild(t);
    if (!PD.q.get('shot')) setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 300); }, 3200);
  };
  /* 2026-12-16 full QA (Q22): an open sheet keeps the focus (Tab cycles inside it, see the keydown listener below) and closing
     it returns the focus to the control that opened it */
  var sheetOpener = {};
  PD.sheet = function (id, open) {
    var s = document.getElementById(id), sc = document.querySelector('.scrim'); if (!s) return;
    if (!sc) { sc = document.createElement('div'); sc.className = 'scrim'; document.body.appendChild(sc); sc.addEventListener('click', function () { document.querySelectorAll('.sheet.is-open').forEach(function (x) { PD.sheet(x.id, false); }); }); }
    var was = s.classList.contains('is-open'), a = document.activeElement;
    if (open && !was && a && a !== document.body && !a.closest('.sheet')) sheetOpener[id] = a;
    s.classList.toggle('is-open', open); sc.classList.toggle('is-open', !!document.querySelector('.sheet.is-open'));
    if (open && !PD.q.get('shot') && !PD.q.get('mini')) { var f = s.querySelector('button, a'); f && f.focus({ preventScroll: true }); }
    if (!open && was) { var o = sheetOpener[id], ae = document.activeElement; delete sheetOpener[id]; if (o && o.isConnected && (!ae || ae === document.body || s.contains(ae))) { try { o.focus({ preventScroll: true }); } catch (e) {} } }
  };
  PD.focusables = function (root) { return [].filter.call(root.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])'), function (x) { return !x.disabled && !x.hidden && x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden'; }); };
  PD.copy = function (text, msg) { try { navigator.clipboard && navigator.clipboard.writeText(text); } catch (e) {} PD.toast(msg || 'کپی شد.'); };
  PD.icons = function (root) { (root || document).querySelectorAll('[data-i]').forEach(icons1); };
  PD.soon = function () { PD.toast('این بخش در مرحلهٔ بعدی طراحی می‌شود.', 'info'); };

  // step-by-step content inside a sheet or the story viewer: [{t, d, art}], art = HTML
  PD.stepper = function (root, steps, opts) {
    var i = 0, bars = root.querySelector('[data-bars]'), art = root.querySelector('[data-art]'), t = root.querySelector('[data-t]'), dsc = root.querySelector('[data-d]'),
      cnt = root.querySelector('[data-count]'), nx = root.querySelector('[data-next]'), pv = root.querySelector('[data-prev]');
    var fa = PD.fa;
    function draw() {
      var s = steps[i];
      bars.innerHTML = steps.map(function (_, k) { return '<i class="' + (k <= i ? 'on' : '') + '"></i>'; }).join('');
      art.innerHTML = s.art || ''; t.textContent = s.t; dsc.textContent = s.d;
      if (cnt) cnt.textContent = fa(i + 1) + ' از ' + fa(steps.length);
      if (pv) pv.hidden = i === 0;
      if (nx && opts && opts.lastLabel) nx.firstChild.textContent = i === steps.length - 1 ? opts.lastLabel : (opts.nextLabel || 'بعدی');
      root.querySelectorAll('[data-i]').forEach(icons1);
      opts && opts.onDraw && opts.onDraw(i, s);
    }
    function go(n) { if (n >= steps.length) { opts && opts.onDone && opts.onDone(); return; } if (n < 0) return; i = n; draw(); }
    nx && nx.addEventListener('click', function () { go(i + 1); }); pv && pv.addEventListener('click', function () { go(i - 1); });
    root.querySelectorAll('[data-tap]').forEach(function (b) { b.addEventListener('click', function () { go(i + (b.dataset.tap === 'next' ? 1 : -1)); }); });
    draw(); return { go: go, reset: function () { i = 0; draw(); }, set: function (list) { steps = list; i = 0; draw(); } };
  };

  function icons1(el) { if (el.dataset.done || !el.parentNode) return; el.dataset.done = 1; el.outerHTML = svg(el.dataset.i, el.className); }
  // 2026-12-18 owner decision (dates): <span data-jd="<offset days> [fmt]"></span> = a demo date relative to today (PD.jdate)
  function jd1(el) { if (el.dataset.jdDone) return; var a = el.dataset.jd.split(' '); el.textContent = PD.jdate(+a[0], a[1] || 'd'); el.dataset.jdDone = 1; }
  function factOff(el) { var k = el.dataset.fact, neg = k.charAt(0) === '!'; return PD.seller.has(neg ? k.slice(1) : k) === neg; }

  /* 2026-12-18 (owner: the nav still "jumps / reloads" on a tab change). Before: the nav was built on DOMContentLoaded (the new
     page painted one frame without it), a tap waited 200 ms for the pill and the view transition cross-faded the whole nav.
     Now: 1) the nav, the icons and the fact blocks are built the moment the parser adds them (MutationObserver from <head>,
     always before the first paint); 2) a tab tap navigates at once; the ink pill starts its slide here, and the next page goes
     on with the same slide from the exact point this page stopped at (sessionStorage pd-navx, written on pagehide), label
     colours too, so the pill moves once and the nav never blinks; 3) components.css shows the new page's nav at once (no nav
     cross-fade), only the content fades. Browsers without view transitions get the same nav continuation. */
  var NAV_MS = 200, navPend = null;
  function navEase(x) {   // cubic-bezier(.42,0,.58,1) = the .nav-ind CSS transition
    var lo = 0, hi = 1, t = x; for (var k = 0; k < 18; k++) { t = (lo + hi) / 2; if (3 * (1 - t) * (1 - t) * t * .42 + 3 * (1 - t) * t * t * .58 + t * t * t < x) lo = t; else hi = t; }
    return 3 * (1 - t) * t * t + t * t * t;
  }
  function navPos(el) {   // where the pill is now, in tab units (0 = rightmost)
    var ind = el.querySelector('.nav-ind'), w = ind && ind.offsetWidth;
    try { var m = new DOMMatrixReadOnly(getComputedStyle(ind).transform); return w ? -m.m41 / w : 0; } catch (e) { return parseFloat(el.style.getPropertyValue('--nav-i')) || 0; }
  }
  function navReset(el) {   // back to this page's own tab, no slide (back/forward cache return)
    var idx = TABS.findIndex(function (t) { return t[0] === el.dataset.nav; }), ind = el.querySelector('.nav-ind'), ls = el.querySelectorAll('.nav-cap a'); if (!ind) return;
    ind.style.transition = 'none'; el.style.setProperty('--nav-i', idx < 0 ? 0 : idx);
    ls.forEach(function (x) { if (+x.dataset.iNav === idx) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); x.style.transition = 'none'; });
    void ind.offsetWidth; ind.style.transition = ''; ls.forEach(function (x) { x.style.transition = ''; });
  }
  function navTop() { try { return window.top === window && !PD.q.get('mini'); } catch (e) { return false; } }   // not the story previews (iframes)
  function navSlide(el, v0, p0, cols, now) {   // pill from v0 to this page's tab, the rest (from p0) of the 200 ms slide; label colours from cols
    var idx = +el.style.getPropertyValue('--nav-i'), ind = el.querySelector('.nav-ind');
    if (!(Math.abs(v0 - idx) > .02) || !ind || !ind.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    (now ? function (f) { f(); } : requestAnimationFrame)(function () {   // first frame of this page (a bfcache return: at once)
      var ms = NAV_MS * (1 - p0), e0 = navEase(p0), kf = [];
      for (var k = 0; k <= 8; k++) { var p = p0 + (1 - p0) * k / 8, v = v0 + (idx - v0) * (e0 < 1 ? (navEase(p) - e0) / (1 - e0) : 1); kf.push({ transform: 'translateX(' + (-100 * v) + '%)' }); }
      ind.animate(kf, { duration: ms, easing: 'linear' });
      el.querySelectorAll('.nav-cap a').forEach(function (a, i) { var c = getComputedStyle(a).color; if (cols && cols[i] && cols[i] !== c) a.animate([{ color: cols[i] }, { color: c }], { duration: ms, easing: 'ease-out' }); });
    });
  }
  function navCols(el) { return [].map.call(el.querySelectorAll('.nav-cap a'), function (a) { return getComputedStyle(a).color; }); }
  function navGo(el) {   // the pill comes from where the previous page left it: the tapped tab goes on with the same slide; a link = one slide
    var x = null; try { x = JSON.parse(sessionStorage.getItem('pd-navx') || 'null'); sessionStorage.removeItem('pd-navx'); } catch (e) {}
    if (!x || !navTop() || Math.abs(Date.now() - x.at) > 1500) return;
    navSlide(el, x.v, x.t === +el.style.getPropertyValue('--nav-i') && x.p < 1 ? x.p : 0, x.c);
  }
  function peekFly() {
    var f = null;
    try {
      f = JSON.parse(sessionStorage.getItem('pd-pfly') || 'null');
      if (f && Date.now() - f.t >= 2500) { sessionStorage.removeItem('pd-pfly'); return null; }
    } catch (e) { return null; }
    return navTop() && f && Date.now() - f.t < 2500 && f.to === PD.seller.page ? f : null;
  }
  function buildNav(el) {
    if (el.dataset.navBuilt) return; el.dataset.navBuilt = 1;
    var act = el.dataset.nav, idx = TABS.findIndex(function (t) { return t[0] === act; });
    var isMainTab = MAIN_TABS.indexOf(PD.seller.page) > -1;
    var isNonHome = NON_HOME_TABS.indexOf(PD.seller.page) > -1;
    var still = !!PD.q.get('shot') || !!PD.q.get('mini') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    var fly = isMainTab && !still ? peekFly() : null;
    var startWithPanda = isNonHome ? !(fly && fly.from === 's-home-01' && fly.kind !== 'hop') : !!(fly && NON_HOME_TABS.indexOf(fly.from) > -1 && fly.kind !== 'hop');
    // v2 2026-12-13: Digikala-style floating capsule; 2026-12-14 owner pick N2: stretched full width, icon + tab name, ink pill
    // indicator behind the active tab. 2026-12-30 panda-nav: main tabs carry free-standing .nav-ai (hidden on Home, seated left on tabs).
    el.className = 'nav-wrap' + (startWithPanda ? ' has-panda' : ''); el.style.setProperty('--nav-i', idx < 0 ? 0 : idx);
    el.innerHTML = '<nav class="nav-cap" aria-label="منوی فروشنده"><span class="nav-ind" aria-hidden="true"></span>' + TABS.map(function (t, i) {
      var on = t[0] === act;
      return '<a href="' + (t[3] ? keep(t[3]) : '#') + '" data-i-nav="' + i + '" aria-label="' + t[1] + '" title="' + t[1] + '"' + (on ? ' aria-current="page"' : '') + (t[3] ? '' : ' data-soon') + '>' + svg(t[2]) + '<span class="lb">' + t[1] + '</span></a>';
    }).join('') + '</nav>' + (isMainTab ? '<button type="button" class="nav-ai" id="nav-ai" aria-label="دستیار پردا" tabindex="' + (isNonHome ? '0' : '-1') + '"' + (isNonHome ? '' : ' aria-hidden="true"') + '><span class="nav-ai-slot" id="nav-ai-slot"></span></button>' : '');
    if (isMainTab && startWithPanda !== isNonHome) {
      setTimeout(function () {
        if (document.querySelector('.fly-stage:not([hidden])')) return;
        el.classList.toggle('has-panda', isNonHome);
        var b = el.querySelector('#nav-ai');
        if (b) { b.tabIndex = isNonHome ? 0 : -1; if (isNonHome) b.removeAttribute('aria-hidden'); else b.setAttribute('aria-hidden', 'true'); }
      }, 600);
    }
    el.querySelector('.nav-cap').addEventListener('click', function (e) {
      var a = e.target.closest('a[data-i-nav]'); if (!a || a.hasAttribute('data-soon') || a.getAttribute('aria-current')) return;
      e.preventDefault(); navPend = { t: +a.dataset.iNav, tap: Date.now(), el: el };
      el.style.setProperty('--nav-i', a.dataset.iNav);
      el.querySelectorAll('.nav-cap a').forEach(function (x) { x.removeAttribute('aria-current'); }); a.setAttribute('aria-current', 'page');
      location.href = a.href;   // at once (was a 200 ms wait); Q50: a second tap starts a new navigation, the last tap wins
    });
    navGo(el);
  }
  addEventListener('pagehide', function () {   // the old page stops here: hand the pill's exact state to the next page
    var el = document.querySelector('[data-nav-built]'); if (!el || !navTop()) return;
    var n = navPend, p = n ? (Date.now() - n.tap) / NAV_MS : 1;
    try { sessionStorage.setItem('pd-navx', JSON.stringify({ t: n ? n.t : -1, v: navPos(el), p: Math.max(0, Math.min(1, p)), at: Date.now(), c: navCols(el) })); } catch (x) {}
  });
  /* Back / Forward from the back-forward cache: the restored page kept the tap that left it (pill and labels moved to the other tab).
     It goes back to its own tab from where the pill really froze (the browser shows that frozen frame first, so a slide from the other
     tab would flash), i.e. practically no move. This page fires pageshow before the page we leave fires pagehide (no hand-over here). */
  addEventListener('pageshow', function (e) { if (!e.persisted) return; navPend = null; document.querySelectorAll('[data-nav-built]').forEach(function (el) { var v = navPos(el), c = navCols(el); navReset(el); if (navTop()) navSlide(el, v, 0, c, 1); }); });
  /* 2026-12-18 chrome test: a page left through a loading button (form submit → next page, e.g. «ثبت ارسال» on s-orders-02) came back
     on Back from the back-forward cache exactly as it was left: the old form, its sheet open, the spinner still turning, the order still
     «در انتظار ارسال». Such a page is reloaded, so it shows the seller's current facts (the first order = shipped). */
  /* 2026-12-18 final review (#70): that reload kept the page's old ?stage= (e.g. stage=product on the add form) and, being a 'reload'
     navigation, re-applied it: the step the seller had just finished (page / first product / code posted) was undone. The page now
     reopens with the stage of the seller's current saved facts, so nothing changes. */
  addEventListener('pageshow', function (e) { if (e.persisted && document.querySelector('.is-loading')) freshReload(); });
  /* 2026-12-18 final review (N1, #29): a page restored by Back from the back-forward cache showed the facts it had when it was left
     (a renamed or stopped product, a shipped order, auto DM switched off). If the saved facts changed meanwhile, it reopens fresh. */
  var factsAtHide = null;
  addEventListener('pagehide', function () { try { factsAtHide = localStorage.getItem('pd-seller'); } catch (x) {} });
  addEventListener('pageshow', function (e) { if (!e.persisted || document.querySelector('.is-loading')) return; try { if (localStorage.getItem('pd-seller') !== factsAtHide) freshReload(); } catch (x) {} });
  function early(n) {
    if (n.nodeType !== 1) return;
    [n].concat([].slice.call(n.querySelectorAll('[data-nav],[data-i],[data-fact],[data-jd]'))).forEach(function (el) {
      if (el.hasAttribute('data-nav')) buildNav(el);
      else if (el.hasAttribute('data-i')) icons1(el);
      else if (el.hasAttribute('data-jd')) jd1(el);   // 2026-12-18 owner decision (dates)
      else if (el.hasAttribute('data-fact') && factOff(el)) { el.style.setProperty('display', 'none', 'important'); el.dataset.factHid = 1; }   // removed for real on DOMContentLoaded
    });
  }
  if (window.MutationObserver) {
    var earlyMO = new MutationObserver(function (rs) { rs.forEach(function (r) { [].forEach.call(r.addedNodes, early); }); });
    earlyMO.observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', function () { earlyMO.takeRecords().forEach(function (r) { [].forEach.call(r.addedNodes, early); }); earlyMO.disconnect(); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.body.dataset.state = PD.state;
    // state-dependent blocks: <div data-show="main loading">
    document.querySelectorAll('[data-show]').forEach(function (el) { if (el.dataset.show.split(' ').indexOf(PD.state) < 0) el.remove(); });
    // fact-dependent blocks: <a data-fact="sheba"> only when the fact is done, data-fact="!sheba" only when it is not
    document.querySelectorAll('[data-fact]').forEach(function (el) { if (factOff(el)) el.remove(); else if (el.dataset.factHid) { el.style.removeProperty('display'); delete el.dataset.factHid; } });   // facts may have changed since the early pass
    // nav (normally built already by the early pass above; 2026-12-18)
    document.querySelectorAll('[data-nav]').forEach(buildNav);
    try { if (navTop()) sessionStorage.removeItem('pd-navx'); } catch (e) {}
    document.querySelectorAll('[data-i]').forEach(icons1);
    document.querySelectorAll('[data-jd]').forEach(jd1);   // 2026-12-18 owner decision (dates)
    // Q23: the seller's own page name / handle / followers replace the demo page wherever a screen shows it (one place for all screens)
    var ig = PD.seller.igPage();
    if (ig) [].forEach.call(document.querySelectorAll('b, span, p, h3'), function (el) {
      if (el.children.length) return; var t = el.textContent.trim();
      if (t === '@talghpress.sabet') el.textContent = '@' + ig.handle; else if (t === 'talghpress.sabet') el.textContent = ig.handle;
      else if (t === 'طلق پرس ثابت') el.textContent = ig.name; else if (t === '۲٬۴۸۰ دنبال‌کننده') el.textContent = PD.num(ig.followers) + ' دنبال‌کننده'; else if (t === '۲٬۴۸۰') el.textContent = PD.num(ig.followers);
    });
    if (ig) [].forEach.call(document.querySelectorAll('.avatar'), function (av) { var n = av.firstChild; if (n && n.nodeType === 3 && n.textContent.trim() === 'س') n.textContent = ig.name.charAt(0); });
    // 2026-12-18 chrome test: the demo shop's photo (shop-avatar.jpg, s-account-01 page card) next to the seller's own handle → their first letter, like s-connect-02
    if (ig) [].forEach.call(document.querySelectorAll('.avatar.has-img > img[src*="shop-avatar"]'), function (im) { var av = im.parentNode; av.classList.remove('has-img'); av.replaceChild(document.createTextNode(ig.name.charAt(0)), im); });
    // 2026-12-18 chrome test: a signed-up seller's bank card said «به نام سارا محمدی» (the demo seller) on s-wallet-03 → the name they signed up with
    var sInf = PD.seller.info(); if (ig && sInf && sInf.name) [].forEach.call(document.querySelectorAll('.t-meta'), function (el) { if (!el.children.length && el.textContent.trim() === 'به نام سارا محمدی') el.textContent = 'به نام ' + sInf.name; });
    // v2 2026-12-13: legacy «دستیار پردا» loader; only when legacy PD_NAV_PANDA mode is enabled
    if (window.PD_NAV_PANDA && document.querySelector('.nav-ai')) {
      ['mascot/assistant.css'].forEach(function (f) { if (document.querySelector('link[href*="' + f + '"]')) return; var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = PD_BASE + f + PD_V; document.head.appendChild(l); });
      // 2026-12-13 AI chat: chain kit → ai/ai-data.js (chats + nav badge) → assistant.js; skip files the page already loaded
      var chain = [['PardaMascot', 'mascot/parda-mascot.js'], ['PDAI', 'ai/ai-data.js'], ['PD_ASSIST', 'mascot/assistant.js']];
      if (!window.PD_HEADLOAD) (function next(i) { if (i >= chain.length) return; if (chain[i][0] && window[chain[i][0]]) return next(i + 1);
        var sc = document.createElement('script'); sc.src = PD_BASE + chain[i][1] + PD_V; sc.onload = function () { next(i + 1); }; document.body.appendChild(sc); })(0);
    }
    // links: carry the mode + stage; a link from this page to another screen also says where it came from (not tabs, not back buttons)
    document.querySelectorAll('a[href]').forEach(function (a) { a.setAttribute('href', keep(a.getAttribute('href'), !a.closest('.nav-wrap') && !isBack(a))); });
    var from = PD.q.get('from');
    if (from && /^s-[\w-]+$/.test(from) && from !== PD.seller.page) document.querySelectorAll('a.icon-btn').forEach(function (a) { if (isBack(a)) a.setAttribute('href', keep(from + '.html')); });
    // a link rendered before a milestone on this page must carry the stage of the click moment, not of the page load
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
      var h = a.getAttribute('href'); if (/[?&]stage=/.test(h)) a.setAttribute('href', h.replace(/([?&]stage=)[^&#]*/, '$1' + PD.seller.stage()));
    }, true);
    // G-08: the «فهرست» chip (prototype chrome, fixed top-left) must not cover a top-left icon button
    // (the «+» on محصولات, the edit pencil on حساب من) — hide it when one sits in that corner.
    var protoChip = document.querySelector('.proto-bar');
    if (protoChip) {
      var covered = Array.prototype.some.call(document.querySelectorAll('.app .icon-btn, .app .txt-btn'), function (el) {
        var r = el.getBoundingClientRect();
        return r.width > 0 && r.top < 120 && r.left < 72;
      });
      if (covered) protoChip.remove();
    }
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-soon],[data-sheet-open],[data-sheet-close],[data-go],[data-toast],[data-copy]'); if (!el) return;
      if (el.dataset.copy) { e.preventDefault(); PD.copy(el.dataset.copy, el.dataset.copyMsg); }
      if (el.matches('[data-soon]')) { e.preventDefault(); PD.soon(); }
      if (el.matches('[data-sheet-close]')) { e.preventDefault(); PD.sheet(el.closest('.sheet').id, false); }
      if (el.dataset.sheetOpen) { e.preventDefault(); PD.sheet(el.dataset.sheetOpen, true); }
      if (el.dataset.toast) PD.toast(el.dataset.toast, el.dataset.toastKind);
      // 2026-12-17 full test: only page targets (.html) navigate; s-product-02's error summary uses data-go="<field id>" for its own scroll (it led to a 404 «fld-name»)
      if (el.dataset.go && /\.html/.test(el.dataset.go)) { e.preventDefault(); el.classList.add('is-loading'); setTimeout(function () { if (el.hasAttribute('data-replace')) location.replace(keep(el.dataset.go)); else location.href = keep(el.dataset.go); }, 900); } // button loading pattern; data-replace (2026-12-18 final review N2): a confirm step that Back must not reopen
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') document.querySelectorAll('.sheet.is-open').forEach(function (x) { PD.sheet(x.id, false); }); });
    // Q22: Tab / Shift+Tab stay inside the open sheet (aria-modal); not while the panda tour runs (it has its own Tab loop)
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab' || document.documentElement.classList.contains('tr-on')) return;
      var sh = [].slice.call(document.querySelectorAll('.sheet.is-open')).pop(); if (!sh) return;
      var l = PD.focusables(sh); if (!l.length) return;
      var k = l.indexOf(document.activeElement);
      if (k < 0) { e.preventDefault(); l[0].focus(); return; }
      if (e.shiftKey && k === 0) { e.preventDefault(); l[l.length - 1].focus(); } else if (!e.shiftKey && k === l.length - 1) { e.preventDefault(); l[0].focus(); }
    });
    if (PD.q.get('sheet')) PD.sheet(PD.q.get('sheet'), true);
    // Q40: a one-time ?toast= shows once; it leaves the address so a reload / Back does not repeat it
    // 2026-12-18 final review (#63): the address text is escaped (a crafted ?toast=<img onerror> ran as HTML); page-made toasts keep their HTML
    if (PD.q.get('toast')) { PD.toast(PD.q.get('toast').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }), PD.q.get('kind') || ''); try { var tu = new URL(location.href); tu.searchParams.delete('toast'); tu.searchParams.delete('kind'); history.replaceState(history.state, '', tu.pathname + tu.search + tu.hash); } catch (e) {} }
    // orders badge removed permanently (2026-12-30 owner request)
    document.querySelectorAll('.nav-cap .count').forEach(function (c) { c.remove(); });
    document.dispatchEvent(new Event('pd-ready'));
    // 2026-12-14: panda onboarding tour (onboarding/: tour.css, tours-data.js = chapters + copy, tour.js = engine; skill mascot-onboarding).
    // Loaded after pd-ready on every seller screen (not the story previews ?mini, not ?shot, not the hub); the engine itself loads the
    // mascot kit only when a chapter runs. TOUR_V = cache version of the three files (bump it when one of them changes).
    // 2026-12-14: plans inside onboarding (plans/plan-moments.js|css, skill plan-onboarding) load first, so the home trial chip is in
    // the page before the tour measures it. PLAN_V = cache version of those two files.
    var TOUR_V = '?v=20261218t4', PLAN_V = '?v=20261228p16';   /* 2026-12-18 owner decision (dates): plan-moments.js jdate() uses PD.jfmt · 2026-12-18 chrome test: plan-moments.js jdate() year · 2026-12-18 final review: tour.js + tours-data.js (#13 #50 #51 #83), plan-moments.js (#49) */   // 2026-12-17 removed own-site & Mixin routes (owner): tour.js + tours-data.js · 2026-12-17 add-product QA (m4 m8 m9): tour.js + tours-data.js changed · 2026-12-17 4 tabs / sales report: tours-data.js tab indices
    if (/^(s-|out-)/.test(PD.seller.page) && PD.seller.page !== 's-story-art' && !PD.q.get('mini') && !PD.q.get('shot')) {
      var tl = document.createElement('link'); tl.rel = 'stylesheet'; tl.href = PD_BASE + 'onboarding/tour.css' + TOUR_V; document.head.appendChild(tl);
      var pl = document.createElement('link'); pl.rel = 'stylesheet'; pl.href = PD_BASE + 'plans/plan-moments.css' + PLAN_V; document.head.appendChild(pl);
      [['PD_PLANS_ON', 'plans/plan-moments.js', PLAN_V], ['PD_TOURS', 'onboarding/tours-data.js', TOUR_V], ['PD_TOUR', 'onboarding/tour.js', TOUR_V]].reduce(function (p, f) {
        return p.then(function () { return window[f[0]] ? null : new Promise(function (res) { var sc = document.createElement('script'); sc.src = PD_BASE + f[1] + f[2]; sc.onload = sc.onerror = res; document.body.appendChild(sc); }); });
      }, Promise.resolve());
    }
    // ?hl=<css selector>: story slides show this screen with one control highlighted and the rest dimmed (Directam's story slides)
    if (PD.q.get('hl')) {
      var hole = null, place = function () {
        var el = null; try { el = document.querySelector(PD.q.get('hl')); } catch (e) {}
        if (!el) return;
        var fixed = el.closest('.sheet, .nav-wrap'), r = el.getBoundingClientRect(), vh = window.innerHeight, pad = 6;
        if (!fixed) { window.scrollTo(0, Math.max(0, r.top + window.scrollY - Math.max(24, (vh - r.height) / 2))); r = el.getBoundingClientRect(); }
        if (!hole) { hole = document.createElement('div'); hole.className = 'pd-hl'; document.body.appendChild(hole); }
        hole.style.cssText = 'position:' + (fixed ? 'fixed' : 'absolute') + ';top:' + (r.top + (fixed ? 0 : window.scrollY) - pad) + 'px;left:' + (r.left - pad) + 'px;width:' + (r.width + pad * 2) + 'px;height:' + (r.height + pad * 2) + 'px';
      };
      setTimeout(place, 80); setTimeout(place, 600); window.addEventListener('load', place);
    }
  });
})();
