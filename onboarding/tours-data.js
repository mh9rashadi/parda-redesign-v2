/* Parda panda onboarding tour: chapter data (redesign v2, 2026-12-14). Engine: onboarding/tour.js. Skill: mascot-onboarding.
   EDIT COPY HERE ONLY. One chapter per maze step (ai/ai-data.js STEPS), 2–4 steps each, plus hello / won / tabs.

   Chapter fields
     id          chapter id (= the maze step id for page/product/post/order; 2026-12-16: no ship / sheba chapters, not maze steps)
     entry       page the help-page replay link opens (with ?tour=<id>)
     title       name in the help page list (s-help-01 «تور با پاندا»); help:false hides it there
     milestone   PD.seller fact that finishes the chapter (app.js PD.seller.done(id) fires pd:milestone). null = finishes after its last step
     fact        (2026-12-15 tour QA) PD.seller fact that marks a milestone-less chapter as done/seen once it is true (sync, help ✓,
                 never automatic again): hello → 'page' (only a seller who has not started anything meets it), order → 'order'
     stage       auto-start only in these seller stages (PD.seller.stage(): page|product|post|order|live)
     auto        { page, param?, when?, always? }  automatic entry. Omitted = never automatic (starts from the maze button,
                 a CTA, the help page or ?tour=<id>). when:'won' = only while the maze shows its one-time celebration.
                 always:true = not counted in the «one automatic chapter per session» rule (the celebration)
     steps[]     { id, page, target, placement?, pose, say, advance, allowTarget?, story?, padding?, radius?, wait?, onMissing? }
       page        screen file name without .html; the step runs only there
       target      CSS selector of the real element, or null = free bubble (no dim)
       placement   'auto' (default) | 'above' | 'below': the bubble's side of the target. Since 2026-12-15 the panda and its
                   bubble always sit right next to the target (tour.js place()); auto = below, above for input steps, or the
                   side that has room ('top'/'bottom' are read as above/below)
       pose        kit act on show: wave | talk | think | cheer | jump | blink   ('talk' = mouth moves while the bubble appears)
       say         one short sentence, panda's voice (informal, first person), Persian digits
       advance     'next'                          «بعدی» button (orientation only; the last step reads «فهمیدم»)
                   { click: sel }                  the seller taps the real control
                   { click: sel, ok: fn }          (2026-12-17) … and only when fn() is true 60 ms later (the page accepted the tap)
                   { input: sel, click?: sel }     the seller types in the real field (advances after a short pause or on change)
                   { show: sel }                   advances when that element becomes visible (e.g. the next sheet opened)
                   { route: page }                 the real control navigates; the chapter continues on that page
                   { milestone: true }             waits for the chapter milestone (the real save / submit)
                   { branch: [[sel, stepId], …] }  the seller's pick jumps to that step (a link = continues on its page)
       end         true = the last step of a branch: after it the chapter closes (not counted as done until its milestone)
       allow       (2026-12-15) extra CSS selectors that are also cut out of the dim (taps reach them; no ring), e.g. the post
                   grid while the ring sits on «افزودن», so several items can be picked
       allowTarget taps go through the hole to the real element (default: true, false for 'next')
       story       { guide: '<live story id>' } (opens PDGuides, home only) or { sheet: '<sheet id on this page>' }
                   (unused since 2026-12-14: owner = no «اول ببین چطوری» links anywhere)
       onMissing   'bubble' (default) | 'skip'. 2026-12-17: 'skip' with a target that is not in the page at all = skipped at once
                   (no 3 s wait) and not counted in «قدم x از y». 2026-12-15: a step whose real target is missing first rewinds to the step
                   that opens it (sheet closed, reload); an informational step keeps «بعدی», a real-control step gets «فهمیدم» (closes)
     say / done.say may also be a function (evaluated when shown), for copy that depends on the seller's facts
       Bubble buttons (owner 2026-12-15): a step with a real target and a real advance has NO button (the seller taps the
       ringed control); 'next' steps and free bubbles have exactly one («بعدی» / «فهمیدم»). Never write copy that points
       at a bubble button. Dismissing = Esc / back / a tap on the dim (snoozes the chapter for this session).
     done        the closing card: { page?, target?, pose, say, cta? }  page = where it shows (the milestone page navigates there)
                 cta: { label, href?, tour? }  href omitted = same page;  cta:'maze' = ring + reuse the maze's own button
                 When target is a real control (link / button) the card is text only: the seller taps that control, and
                 cta.tour + cta.href only chain the next chapter (label = fallback if the target is missing). When target is
                 not a control or there is none, the card has ONE button = cta.label (or «فهمیدم» without a cta). */
window.PD_TOURS = { v: 1, chapters: [

  /* ---- first home visit after sign-up (replaces the auto-open of the «اتصال پیج» story) ---- */
  /* 2026-12-15 tour QA (T1): only a seller who has not started anything: fact 'page' and the start of any other chapter mark it done */
  { id: 'hello', entry: 's-home-01.html', title: 'سلام پاندا', milestone: null, fact: 'page',
    stage: ['page', 'product', 'post', 'order'],
    auto: { page: 's-home-01' },
    steps: [
      { id: 'hi', page: 's-home-01', target: null, pose: 'wave', advance: 'next',
        say: 'سلام! من پاندای پردام؛ تا اولین فروشت کنارتم.' },
      { id: 'maze', page: 's-home-01', target: '#maze .mz-map', pose: 'talk', advance: 'next',
        say: 'این نقشه‌ی راهته تا اولین فروش؛ قدم‌به‌قدم با هم می‌ریم.' },
      { id: 'stories', page: 's-home-01', target: '#guide-stories', pose: 'talk', advance: 'next', swipe: '#guide-stories .gs__list',
        say: 'اینا آموزش‌هان؛ بکش کنار، بقیه‌شون هم هست.' },
      { id: 'box', page: 's-home-01', target: '#hb .hb-field', pose: 'jump', advance: 'next',
        say: 'سؤال داشتی همین‌جا بپرس؛ خونه‌ی من اینجاست.' }
    ],
    done: { target: '#maze .mz-btn', pose: 'cheer', say: 'بریم سراغ قدم بعدی؟ این دکمه رو بزن، با هم انجامش می‌دیم.', cta: 'maze' } },

  /* ---- maze step «اتصال پیج» ---- */
  { id: 'page', entry: 's-connect-01.html', title: 'اتصال پیج اینستاگرام', milestone: 'page', stage: ['page'],
    steps: [
      { id: 'btn', page: 's-connect-01', target: '.dock .btn-primary[data-sheet-open="sheet-vpn"]', pose: 'talk',
        advance: { click: '.dock .btn-primary[data-sheet-open="sheet-vpn"]' },
        say: function () { return PD.state === 'error' ? 'نشد؟ عیبی نداره؛ دوباره این دکمه رو بزن و تو اینستاگرام «Allow» رو بزن.' : 'این دکمه رو بزن؛ حدود ۱ دقیقه طول می‌کشه.'; } },   // Q61: after Instagram «Cancel»
      { id: 'go', page: 's-connect-01', target: '#sheet-vpn .btn-primary', pose: 'talk', advance: { route: 's-connect-02' },
        say: 'فیلترشکنت روشنه؟ ادامه رو بزن و با پیج فروشگاهت وارد شو.' }
    ],
    /* 2026-12-16 full QA (Q37): a seller who already made a product goes on to the post step (s-connect-02 turns the button into
       «گذاشتن کد در اینستاگرام» → s-products-04?one=1) and the card chains the post chapter */
    done: { page: 's-connect-02', target: '.dock .btn-primary[data-go]', pose: 'cheer',
      say: function () { return PD.seller.has('product') && !PD.seller.has('post') ? 'پیجت وصل شد! محصولت هم آماده‌ست؛ حالا با همین دکمه کدش رو تو اینستاگرام بذار.' : PD.seller.has('product') ? 'پیجت وصل شد! محصولت هم آماده‌ست؛ با همین دکمه برو سراغش.' : 'پیجت وصل شد! حالا همین دکمه رو بزن تا اولین محصولت رو بسازیم.'; },
      cta: function () { return PD.seller.has('product') && !PD.seller.has('post') ? { label: 'گذاشتن کد در اینستاگرام', href: 's-products-04.html?one=1', tour: 'post' } : { label: 'افزودن اولین محصول', href: 's-products-01.html', tour: 'product' }; } } },

  /* ---- maze step «اولین محصول» ---- */
  /* owner 2026-12-14: starts on the products tab and shows the ways to bring products in; the seller's pick branches the chapter
     (advance.branch). 2026-12-16 add-product v2 (build-plan §6.3): six rows = build it / Instagram / previous store / own site /
     Mixin / Hamsalam. Steps run in array order inside a branch, so the one-shot sources that end on the hub (s-import-02) each get
     their own copy of the hub steps (web → bs, mx → mx-bs) instead of a jump: a jump would leave the bubble over the busy read. */
  { id: 'product', entry: 's-products-01.html', title: 'افزودن اولین محصول', milestone: 'product', stage: ['product'],
    steps: [
      { id: 'add', page: 's-products-01', target: '[data-sheet-open="sheet-add"]', pose: 'talk', advance: { show: '#sheet-add.is-open .ap-rows' },
        say: 'محصول‌هات اینجان. این دکمه رو بزن.' },
      { id: 'ways', page: 's-products-01', target: '#sheet-add .ap-rows', pose: 'talk', advance: 'next',
        say: 'چند راه داری: خودت بسازی، یا از اینستاگرام، فروشگاه قبلی، سایتت یا هم‌سلام بیاری.' },
      { id: 'pick', page: 's-products-01', target: '#sheet-add .ap-rows', pose: 'think',
        advance: { branch: [['#sheet-add a[href*="s-product-02"]', 'name'], ['#sheet-add a[href*="s-import-01"]', 'ig-connect'],
          ['#sheet-add a[href*="s-import-02"]', 'bs'], ['#sheet-add a[href*="s-import-05"]', 'web'],
          ['#sheet-add a[href*="s-import-04"]', 'mx-site'], ['#sheet-add a[href*="s-sync-01"]', 'hs']] },
        say: 'یکی رو انتخاب کن؛ من همراهتم.' },
      /* branch: «خودم می‌سازم» — steps follow the form order: name → photo → price → save (owner 2026-12-15).
         2026-12-15 (no bubble buttons): the photo step advances only by the real «افزودن عکس» tap (no «بعداً عکس می‌ذارم»). */
      { id: 'name', page: 's-product-02', target: '#fld-name', pose: 'talk', advance: { input: '#name' },
        say: 'اسمش رو بنویس؛ همونی که خریدار باهاش می‌شناسه.' },
      { id: 'photo', page: 's-product-02', target: '#ph-add', allow: '#fld-price', pose: 'talk', advance: { click: '#ph-add, #fld-price, #price' },
        say: 'یه عکس هم بذار؛ با گوشی هم میشه.' },
      { id: 'price', page: 's-product-02', target: '#fld-price', pose: 'talk', advance: { input: '#price' },
        say: 'قیمتش چنده؟ به تومان بنویس.' },
      { id: 'save', page: 's-product-02', target: '#save', pose: 'jump', advance: { milestone: true },
        say: 'همه چی آماده‌ست؛ این دکمه رو بزن تا فروش شروع بشه.' },
      /* branch: «از اینستاگرام بیاور» (Instagram spec §4). ig-connect only in state noconnect: the connect link leaves the page, so it
         is a route step and the run resumes on s-import-01 when s-connect-02 «بریم سراغ پست‌ها» comes back. Added tiles are links,
         so the pick advances on button.ptile only. The review «شروع فروش» is the milestone (addImports → done('product')). */
      { id: 'ig-connect', page: 's-import-01', target: '#ig-connect', pose: 'talk', advance: { route: 's-import-01' }, onMissing: 'skip',
        say: 'اول پیجت رو وصل کن؛ بعدش برمی‌گردیم همین‌جا.' },
      { id: 'ig', page: 's-import-01', target: '#grid', pose: 'talk', advance: { click: 'button.ptile' },
        say: 'پست‌هایی که محصولن رو بزن.' },
      { id: 'ig-go', page: 's-import-01', target: '#go', allow: '#grid', pose: 'talk', advance: { click: '#go' },
        say: 'حالا «ادامه» رو بزن.' },
      { id: 'ig-price', page: 's-import-01', target: '.rv-card .field.has-suffix', allow: '#sell', pose: 'talk', advance: { input: '.rv-price', click: '#sell' },
        say: 'قیمت‌ها رو چک کن؛ اگه تو کپشن بود، خودم گذاشتم.' },
      { id: 'ig-sell', page: 's-import-01', target: '#sell', allow: '#rv', pose: 'jump', advance: { milestone: true },
        say: 'همه چی آماده‌ست؛ بزن تا فروش شروع بشه.' },
      /* branch: «از سایت خودم بیاور» (own-site spec §5, first two rows): the scan lands on the hub, the hub steps follow */
      { id: 'web', page: 's-import-05', target: '#fld-site', pose: 'talk', advance: { input: '#site-url' },
        say: 'نشانی سایتت رو بنویس؛ همونی که مشتری‌ها باز می‌کنن.' },
      { id: 'web-scan', page: 's-import-05', target: '#go-scan', pose: 'talk', advance: { click: '#go-scan', ok: function () { return PD.state === 'scan'; } },
        say: 'حالا این رو بزن تا محصول‌هات رو پیدا کنم.' },
      /* 2026-12-17 add-product QA (m9): the own-site branch gets its own copy of the hub steps (as Mixin), so «قدم x از y» counts one path */
      { id: 'web-bs', page: 's-import-02', target: '#grid', allow: '#all', pose: 'talk', advance: { click: '.ck[data-i2], #all' },
        say: 'محصول‌هات اینجان. هر کدوم رو می‌خوای تیک بزن.' },
      { id: 'web-bs-go', page: 's-import-02', target: '#go', allow: '#grid, #all', pose: 'talk', advance: { milestone: true },
        say: 'بقیه رو هم اگه خواستی تیک بزن، بعد «شروع فروش» رو بزن.' },
      /* branch: «از فروشگاه قبلی بیاور» (the hub, direct from the sheet row); 2026-12-17: no longer also the end of the own-site branch */
      { id: 'bs', page: 's-import-02', target: '#grid', allow: '#all', pose: 'talk', advance: { click: '.ck[data-i2], #all' },
        say: 'محصول‌هات اینجان. هر کدوم رو می‌خوای تیک بزن.' },
      { id: 'bs-go', page: 's-import-02', target: '#go', allow: '#grid, #all', pose: 'talk', advance: { milestone: true },
        say: 'بقیه رو هم اگه خواستی تیک بزن، بعد «شروع فروش» رو بزن.' },
      /* branch: «از سایت میکسین بیاور» (Mixin spec §4); the panda says nothing during the read; then the hub steps (copy of bs / bs-go) */
      { id: 'mx-site', page: 's-import-04', target: '#fld-site', pose: 'talk', advance: { input: '#site' },
        say: 'نشانی سایتت رو بنویس؛ همونی که مشتری‌ها باز می‌کنن.' },
      { id: 'mx-key', page: 's-import-04', target: '#fld-key', allow: '[data-sheet-open="sheet-key"]', pose: 'talk', advance: { input: '#key' },
        say: 'کلید رو از پنل میکسین کپی کن و اینجا بذار. بلد نیستی؟ «کلید رو از کجا بیارم» رو بزن.' },
      { id: 'mx-go', page: 's-import-04', target: '#go', pose: 'talk', advance: { click: '#go', ok: function () { var g = document.getElementById('go'); return !!g && g.classList.contains('ap-busy'); } },
        say: 'حالا بزن؛ محصول‌هات میان تو صفحه‌ی انتخاب.' },
      { id: 'mx-bs', page: 's-import-02', target: '#grid', allow: '#all', pose: 'talk', advance: { click: '.ck[data-i2], #all' },
        say: 'محصول‌هات اینجان. هر کدوم رو می‌خوای تیک بزن.' },
      { id: 'mx-bs-go', page: 's-import-02', target: '#go', allow: '#grid, #all', pose: 'talk', advance: { milestone: true },
        say: 'بقیه رو هم اگه خواستی تیک بزن، بعد «شروع فروش» رو بزن.' },
      /* branch: «از هم‌سلام بیاور» (Hamsalam spec §5). #hs-go leaves for Hamsalam / s-sync-02 (route step; the panda never shows on
         s-sync-02); skipped when the connection already exists (s-sync-01 then opens in main) */
      { id: 'hs', page: 's-sync-01', target: '#hs-go', pose: 'talk', advance: { route: 's-sync-01' }, onMissing: 'skip',
        say: 'تو هم‌سلام وصلش کن؛ برمی‌گردی همین‌جا.' },
      { id: 'hs-pick', page: 's-sync-01', target: '#hs-list', allow: '#hs-all', pose: 'talk', advance: { click: '.ck, #hs-all' },
        say: 'محصول‌هایی که می‌خوای بفروشی رو تیک بزن.' },
      { id: 'hs-go', page: 's-sync-01', target: '#hs-start', allow: '#hs-list, #hs-all', pose: 'jump', advance: { milestone: true },
        say: 'حالا «شروع فروش» رو بزن.' }
    ],
    /* 2026-12-15: the card rings the real «بستهٔ انتشار در اینستاگرام» link (was the code card + a duplicate CTA button) */
    done: { page: 's-products-02', target: '#tools', pose: 'cheer', say: 'محصولت آماده‌ی فروشه! حالا کدش رو تو اینستاگرام بذار.',
      cta: { label: 'کد رو تو اینستاگرام بذار', href: 's-products-04.html?one=1', tour: 'post' } } },

  /* ---- maze step «کد در اینستاگرام» ---- */
  { id: 'post', entry: 's-products-04.html?one=1', title: 'گذاشتن کد در اینستاگرام', milestone: 'post', stage: ['post'],
    steps: [
      { id: 'photo', page: 's-products-04', target: '.pack .copy-btn', pose: 'talk', advance: { click: '.pack .copy-btn' },
        say: 'اول عکس آماده‌ش رو بگیر.' },
      { id: 'caption', page: 's-products-04', target: '.pack [data-copy]', pose: 'talk', advance: { click: '.pack [data-copy]' },
        say: 'حالا کپشن رو کپی کن؛ کد خرید توشه.' },
      { id: 'posted', page: 's-products-04', target: '#posted', pose: 'jump', advance: { milestone: true },
        say: 'پست یا استوری رو که گذاشتی، این رو بزن.' }
    ],
    done: { page: 's-home-01', target: '#maze .mz-map', pose: 'cheer', say: 'آفرین! این قدم هم تیک خورد.',
      cta: { label: 'بعدی', tour: 'order' } } },

  /* ---- maze step «اولین سفارش» (waiting: the seller cannot do it, the buyer does) ---- */
  /* 2026-12-15 tour QA (T12): copy does not repeat the trial card or promise auto DM (fits a trial that ended); the card closes
     with «فهمیدم» instead of ringing the post pack; fact 'order' = seen once the first order came */
  { id: 'order', entry: 's-home-01.html', title: 'منتظر اولین سفارش', milestone: null, fact: 'order', stage: ['order'],
    auto: { page: 's-home-01' },
    steps: [
      { id: 'wait', page: 's-home-01', target: '#maze .mz-map', pose: 'talk', advance: 'next',
        say: 'قدم آخر دست خریداره؛ سفارش بده و پولش رو بده، می‌شه اولین فروش واقعی‌ت.' },
      { id: 'orders', page: 's-home-01', target: '.nav-cap a[data-i-nav="2"]', pose: 'talk', advance: 'next',
        say: 'اولین سفارش که بیاد، اینجا می‌شینه و خبرت می‌کنم.' }
    ],
    // 2026-12-16: the chapter ends in the celebration: the order arriving shows the maze «won» state + the «won» chapter
    done: { pose: 'wave', say: 'اون موقع همین‌جا با هم جشن می‌گیریم. تا اون موقع کاری لازم نیست؛ سؤالی داشتی، تو جعبه‌ی دستیار بپرس.' } },

  /* 2026-12-16 (owner): «ثبت ارسال» and «ثبت شبا» are not maze steps any more (chapters ship / sheba deleted). The first order
     arriving is the first real sale: the order chapter above ends there and the «won» celebration below takes over. */

  /* ---- the one-time celebration: the maze «won» moment = the first order arrived (maze.js draws the small confetti; the panda only cheers) ---- */
  { id: 'won', entry: 's-home-01.html', title: 'جشن اولین فروش', help: false, milestone: null, stage: ['live'],
    auto: { page: 's-home-01', when: 'won', always: true },
    steps: [],
    done: { target: '#maze .mz-map', placement: 'below', pose: 'cheer', say: 'هورا! اولین سفارشت رسید و پولش رو داده؛ این اولین فروش واقعی‌ته. بقیه‌ی پنل رو هم نشونت بدم؟',
      cta: { label: 'یه دور بزنیم', tour: 'tabs' } } },

  /* ---- after the first sale, only on request (won card, help page, ?tour=tabs) ---- */
  /* 2026-12-17 (4 tabs / sales report): 4 tabs, home 0 · products 1 · orders 2 · account 3; the «فروش‌ها» step left with the tab */
  { id: 'tabs', entry: 's-home-01.html', title: 'یه دور در پنل', milestone: null, stage: ['live'],
    steps: [
      { id: 'products', page: 's-home-01', target: '.nav-cap a[data-i-nav="1"]', pose: 'talk', advance: 'next',
        say: 'محصولاتت اینجان: ساختن، ویرایش و موجودی.' },
      { id: 'orders', page: 's-home-01', target: '.nav-cap a[data-i-nav="2"]', pose: 'talk', advance: 'next',
        say: function () { return PD.seller.firstSale() && !PD.seller.has('ship') ? 'اولین سفارشت اینجاست؛ بفرستش و ارسالش رو همون‌جا ثبت کن.' : 'هر سفارش تازه اینجا می‌شینه تا ارسالش کنی.'; } },
      { id: 'account', page: 's-home-01', target: '.nav-cap a[data-i-nav="3"]', pose: 'talk', advance: 'next',
        say: 'پیج، فروشگاه و حساب بانکیت اینجاست.' }
    ],
    done: { pose: 'wave', say: 'همین بود. هر وقت خواستی از راهنما دوباره نشونت می‌دم.' } },

  /* ---- after buying a plan, only on request: the purchase card's «ببین چی باز شد» (plans/plan-moments.js). No selling here. ---- */
  { id: 'plan', entry: 's-home-01.html', title: 'پلنت چی باز کرد', help: false, milestone: null,
    steps: [
      { id: 'list', page: 's-home-01', target: '#pl-bought .pl-list', pose: 'cheer', advance: 'next',
        say: 'اینا الان برات روشنه؛ خودم حواسم بهشون هست.' },
      { id: 'account', page: 's-home-01', target: '.nav-cap a[data-i-nav="3"]', pose: 'talk', advance: 'next',   // 2026-12-17 4 tabs: account = 3
        say: 'پلنت همیشه همین‌جا تو «حساب من» هست.' }
    ],
    done: { pose: 'wave', say: 'همین. سؤالی بود، تو جعبه‌ی دستیار ازم بپرس.' } }
] };
