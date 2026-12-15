/* Parda panda onboarding tour: chapter data (redesign v2, 2026-12-14). Engine: onboarding/tour.js. Skill: mascot-onboarding.
   EDIT COPY HERE ONLY. One chapter per maze step (ai/ai-data.js STEPS), 2–4 steps each, plus hello / won / tabs.

   Chapter fields
     id          chapter id (= the maze step id for page/product/post/order/ship/sheba)
     entry       page the help-page replay link opens (with ?tour=<id>)
     title       name in the help page list (s-help-01 «تور با پاندا»); help:false hides it there
     milestone   PD.seller fact that finishes the chapter (app.js PD.seller.done(id) fires pd:milestone). null = finishes after its last step
     stage       auto-start only in these seller stages (PD.seller.stage(): page|product|post|order|ship|sheba|live)
     auto        { page, param?, when?, always? }  automatic entry. Omitted = never automatic (starts from the maze button,
                 a CTA, the help page or ?tour=<id>). when:'won' = only while the maze shows its one-time celebration.
                 always:true = not counted in the «one automatic chapter per session» rule (the celebration)
     steps[]     { id, page, target, placement?, pose, say, advance, allowTarget?, story?, padding?, radius?, wait?, onMissing? }
       page        screen file name without .html; the step runs only there
       target      CSS selector of the real element, or null = free bubble (no dim)
       placement   'auto' (default: the dock goes to the edge away from the target) | 'top' | 'bottom'
       pose        kit act on show: wave | talk | think | cheer | jump | blink   ('talk' = mouth moves while the bubble appears)
       say         one short sentence, panda's voice (informal, first person), Persian digits
       advance     'next'                          «بعدی» button (orientation only)
                   { click: sel }                  the seller taps the real control
                   { input: sel, click?: sel }     the seller types in the real field (advances after a short pause or on change)
                   { show: sel }                   advances when that element becomes visible (e.g. the next sheet opened)
                   { route: page }                 the real control navigates; the chapter continues on that page
                   { milestone: true }             waits for the chapter milestone (the real save / submit)
                   { branch: [[sel, stepId], …] }  the seller's pick jumps to that step (a link = continues on its page)
       end         true = the last step of a branch: after it the chapter closes (not counted as done until its milestone)
       allowTarget taps go through the hole to the real element (default: true, false for 'next')
       story       { guide: '<live story id>' } (opens PDGuides, home only) or { sheet: '<sheet id on this page>' }
                   (unused since 2026-12-14: owner = no «اول ببین چطوری» links anywhere)
       onMissing   'bubble' (default: free bubble with «بعدی») | 'skip'
     done        the closing card: { page?, target?, pose, say, cta? }  page = where it shows (the milestone page navigates there)
                 cta: { label, href?, tour? }  href omitted = same page;  cta:'maze' = ring + reuse the maze's own button */
window.PD_TOURS = { v: 1, chapters: [

  /* ---- first home visit after sign-up (replaces the auto-open of the «اتصال پیج» story) ---- */
  { id: 'hello', entry: 's-home-01.html', title: 'سلام پاندا', milestone: null,
    stage: ['page', 'product', 'post', 'order', 'ship', 'sheba'],
    auto: { page: 's-home-01' },
    steps: [
      { id: 'hi', page: 's-home-01', target: null, pose: 'wave', advance: 'next',
        say: 'سلام! من پاندای پردام؛ تا اولین فروشت کنارتم.' },
      { id: 'maze', page: 's-home-01', target: '#maze .mz-map', pose: 'talk', advance: 'next',
        say: 'این نقشه‌ی راهته تا اولین فروش؛ قدم‌به‌قدم با هم می‌ریم.' },
      { id: 'stories', page: 's-home-01', target: '#guide-stories', pose: 'talk', advance: 'next',
        say: 'اینا آموزش‌هان؛ هر وقت خواستی همین‌جا ببینشون.' },
      { id: 'box', page: 's-home-01', target: '#hb .hb-field', pose: 'jump', advance: 'next',
        say: 'سؤال داشتی همین‌جا بپرس؛ خونه‌ی من اینجاست.' }
    ],
    done: { target: '#maze .mz-btn', pose: 'cheer', say: 'بریم سراغ قدم اول؟ با هم انجامش می‌دیم.', cta: 'maze' } },

  /* ---- maze step «اتصال پیج» ---- */
  { id: 'page', entry: 's-connect-01.html', title: 'اتصال پیج اینستاگرام', milestone: 'page', stage: ['page'],
    steps: [
      { id: 'btn', page: 's-connect-01', target: '.dock .btn-primary[data-sheet-open="sheet-vpn"]', pose: 'talk',
        advance: { click: '.dock .btn-primary[data-sheet-open="sheet-vpn"]' },
        say: 'این دکمه رو بزن؛ حدود ۱ دقیقه طول می‌کشه.' },
      { id: 'go', page: 's-connect-01', target: '#sheet-vpn .btn-primary', pose: 'talk', advance: { route: 's-connect-02' },
        say: 'فیلترشکنت روشنه؟ ادامه رو بزن و با پیج فروشگاهت وارد شو.' }
    ],
    done: { page: 's-connect-02', target: '[data-go^="s-products-01"]', pose: 'cheer', say: 'پیجت وصل شد! حالا اولین محصولت رو بسازیم.',
      cta: { label: 'افزودن اولین محصول', href: 's-products-01.html', tour: 'product' } } },

  /* ---- maze step «اولین محصول» ---- */
  /* owner 2026-12-14: starts on the products tab and shows the three ways to bring products in (build it / Instagram posts /
     previous shop = Basalam booth or own site through Hamsalam); the seller's pick branches the chapter (advance.branch). */
  { id: 'product', entry: 's-products-01.html', title: 'افزودن اولین محصول', milestone: 'product', stage: ['product'],
    steps: [
      { id: 'add', page: 's-products-01', target: '[data-sheet-open="sheet-add"]', pose: 'talk', advance: { show: '#sheet-add.is-open .ap-rows' },
        say: 'محصول‌هات اینجان. این دکمه رو بزن.' },
      { id: 'ways', page: 's-products-01', target: '#sheet-add .ap-rows', pose: 'talk', advance: 'next',
        say: 'سه راه داری: خودت بسازی، از پست‌های اینستاگرامت بیاری، یا از فروشگاه قبلیت.' },
      { id: 'pick', page: 's-products-01', target: '#sheet-add .ap-rows', pose: 'think',
        advance: { branch: [['#sheet-add a[href*="s-product-02"]', 'name'], ['#sheet-add a[href*="s-import-01"]', 'ig'], ['#to-prev', 'prev']] },
        say: 'یکی رو انتخاب کن؛ من همراهتم.' },
      /* branch: «خودم می‌سازم» — steps follow the form order: name → photo → price → save (owner 2026-12-15).
         The photo is optional: «skip» adds a bubble button that moves on without one (tour.js). */
      { id: 'name', page: 's-product-02', target: '#fld-name', pose: 'talk', advance: { input: '#name' },
        say: 'اسمش رو بنویس؛ همونی که خریدار باهاش می‌شناسه.' },
      { id: 'photo', page: 's-product-02', target: '#ph-add', pose: 'talk', advance: { click: '#ph-add' }, skip: 'بعداً عکس می‌ذارم',
        say: 'یه عکس هم بذار؛ با گوشی هم میشه. اگه الان نداری، اشکالی نداره.' },
      { id: 'price', page: 's-product-02', target: '#fld-price', pose: 'talk', advance: { input: '#price' },
        say: 'قیمتش چنده؟ به تومان بنویس.' },
      { id: 'save', page: 's-product-02', target: '#save', pose: 'jump', advance: { milestone: true },
        say: 'همه چی آماده‌ست؛ این دکمه رو بزن تا فروش شروع بشه.' },
      /* branch: «از اینستاگرام بیاور» */
      { id: 'ig', page: 's-import-01', target: '.ptile:not([disabled])', pose: 'talk', advance: { click: '.ptile' },
        say: 'پست‌هایی که می‌خوای محصول بشن رو بزن.' },
      { id: 'ig-go', page: 's-import-01', target: '#go', pose: 'talk', advance: { click: '#go' },
        say: 'حالا «افزودن» رو بزن.' },
      { id: 'ig-end', page: 's-import-01', target: null, pose: 'cheer', advance: 'next', end: true,
        say: 'اومدن! تو محصولات قیمت هر کدوم رو چک کن و «شروع فروش» رو بزن.' },
      /* branch: «از فروشگاه قبلی بیاور» → Basalam booth or own site (Hamsalam) */
      { id: 'prev', page: 's-products-01', target: '#sheet-prev .ap-rows', pose: 'talk',
        advance: { branch: [['#prev-basalam', 'bs'], ['#prev-site', 'site']] },
        say: 'محصولات غرفه‌ی باسلامت یا سایت خودت رو یکجا میاری.' },
      { id: 'bs', page: 's-import-02', target: '.ck[data-i2]', pose: 'talk', advance: { click: '.ck[data-i2]' },
        say: 'محصول‌هایی که می‌خوای رو تیک بزن.' },
      { id: 'bs-go', page: 's-import-02', target: '#go', pose: 'talk', advance: { click: '#go' },
        say: 'حالا «افزودن» رو بزن.' },
      { id: 'bs-end', page: 's-import-02', target: null, pose: 'cheer', advance: 'next', end: true,
        say: 'اومدن! تو محصولات هر کدوم رو باز کن و «شروع فروش» رو بزن.' },
      { id: 'site', page: 's-products-01', target: '#site-go', pose: 'talk', advance: { click: '#site-go' }, end: true,
        say: 'تو هم‌سلام سایتت رو وصل کن؛ محصول‌هاش خودشون اینجا میان.' }
    ],
    done: { page: 's-products-02', target: '#share', pose: 'cheer', say: 'محصولت آماده‌ی فروشه. این هم کد خریدش.',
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
    done: { page: 's-home-01', target: '#maze .mz-map', pose: 'cheer', say: 'آفرین! کدت تو اینستاگرامه.',
      cta: { label: 'بعدش چی میشه؟', tour: 'order' } } },

  /* ---- maze step «اولین سفارش» (waiting: the seller cannot do it, the buyer does) ---- */
  { id: 'order', entry: 's-home-01.html', title: 'منتظر اولین سفارش', milestone: null, stage: ['order'],
    auto: { page: 's-home-01' },
    steps: [
      { id: 'wait', page: 's-home-01', target: '#maze .mz-map', pose: 'talk', advance: 'next',
        say: 'حالا هر کی کد رو کامنت کنه، خودم لینک خرید رو براش می‌فرستم.' },
      { id: 'orders', page: 's-home-01', target: '.nav-cap a[data-i-nav="2"]', pose: 'talk', advance: 'next',
        say: 'اولین سفارش که بیاد، اینجا خبرت می‌کنم.' }
    ],
    done: { target: '#maze .mz-btn', pose: 'wave', say: 'تا اون موقع، یه استوری دیگه با کد خیلی کمک می‌کنه.' } },

  /* ---- maze step «ثبت ارسال» (the first order, s-orders-02 ?o=first) ---- */
  { id: 'ship', entry: 's-orders-02.html?o=first', title: 'ثبت ارسال اولین سفارش', milestone: 'ship', stage: ['ship'],
    steps: [
      { id: 'btn', page: 's-orders-02', target: '#dock-ship', pose: 'cheer', advance: { click: '#dock-ship' },
        say: 'اولین سفارشت رسید! ارسالش رو اینجا ثبت کن.' },
      { id: 'carrier', page: 's-orders-02', target: '#f-carrier', pose: 'talk', advance: { click: '#f-carrier .opt-tile' },
        say: 'با چی می‌فرستیش؟ یکی رو بزن.' },
      { id: 'track', page: 's-orders-02', target: '#f-track', pose: 'talk', advance: { input: '#in-track', click: '#ship-go' }, onMissing: 'skip',
        say: 'کد رهگیری مرسوله رو اینجا بنویس.' },
      { id: 'go', page: 's-orders-02', target: '#ship-go', pose: 'jump', advance: { milestone: true },
        say: 'حالا ثبت ارسال رو بزن؛ خریدار پیام پیگیری می‌گیره.' }
    ],
    done: { page: 's-home-01', target: '#maze .mz-btn', pose: 'cheer', say: 'ارسال ثبت شد. فقط شبا مونده تا پولت برسه.',
      cta: { label: 'ثبت شبا', href: 's-wallet-03.html', tour: 'sheba' } } },

  /* ---- maze step «ثبت شبا» ---- */
  { id: 'sheba', entry: 's-wallet-03.html?state=empty', title: 'ثبت حساب بانکی', milestone: 'sheba', stage: ['sheba'],
    steps: [
      { id: 'add', page: 's-wallet-03', target: '.state.empty .btn-primary[data-sheet-open="sheet-card"]', pose: 'talk',
        advance: { click: '.state.empty .btn-primary[data-sheet-open="sheet-card"]' },
        say: 'پول فروش‌هات به این حساب میاد؛ اینجا رو بزن.' },
      { id: 'card', page: 's-wallet-03', target: '#card-f', pose: 'talk', advance: { show: '#sheet-otp.is-open #otp' },
        say: 'شماره‌ی کارتت رو بنویس؛ شبا رو خود بانک پیدا می‌کنه.' },
      { id: 'otp', page: 's-wallet-03', target: '#otp', pose: 'talk', advance: { milestone: true },
        say: 'کد پیامکی رو بزن و تأیید کن.' }
    ],
    // when this was the last fact, the home shows the maze celebration and the «won» chapter replaces this card
    done: { page: 's-home-01', target: '#maze .mz-btn', pose: 'cheer', say: 'حساب بانکیت ثبت شد؛ پولت مستقیم به همین حساب میاد.' } },

  /* ---- the one-time celebration: the maze «won» moment (maze.js draws the small confetti; the panda only cheers) ---- */
  { id: 'won', entry: 's-home-01.html', title: 'جشن اولین فروش', help: false, milestone: null, stage: ['live'],
    auto: { page: 's-home-01', when: 'won', always: true },
    steps: [],
    done: { target: '#maze .mz-map', placement: 'bottom', pose: 'cheer', say: 'اولین فروش واقعی‌ت! از این به بعد آمار فروشگاهت همین‌جاست.',
      cta: { label: 'یه دور با هم بزنیم؟', tour: 'tabs' } } },

  /* ---- after the first sale, only on request (won card, help page, ?tour=tabs) ---- */
  { id: 'tabs', entry: 's-home-01.html', title: 'یه دور در پنل', milestone: null, stage: ['live'],
    steps: [
      { id: 'products', page: 's-home-01', target: '.nav-cap a[data-i-nav="1"]', pose: 'talk', advance: 'next',
        say: 'محصولاتت اینجان: ساختن، ویرایش و موجودی.' },
      { id: 'orders', page: 's-home-01', target: '.nav-cap a[data-i-nav="2"]', pose: 'talk', advance: 'next',
        say: 'هر سفارش تازه اینجا می‌شینه تا ارسالش کنی.' },
      { id: 'sales', page: 's-home-01', target: '.nav-cap a[data-i-nav="3"]', pose: 'talk', advance: 'next',
        say: 'فروش‌ها و پولی که میاد رو اینجا می‌بینی.' },
      { id: 'account', page: 's-home-01', target: '.nav-cap a[data-i-nav="4"]', pose: 'talk', advance: 'next',
        say: 'پیج، فروشگاه و حساب بانکیت اینجاست.' }
    ],
    done: { pose: 'wave', say: 'همین بود. هر وقت خواستی از راهنما دوباره نشونت می‌دم.' } },

  /* ---- after buying a plan, only on request: the purchase card's «ببین چی باز شد» (plans/plan-moments.js). No selling here. ---- */
  { id: 'plan', entry: 's-home-01.html', title: 'پلنت چی باز کرد', help: false, milestone: null,
    steps: [
      { id: 'list', page: 's-home-01', target: '#pl-bought .pl-list', pose: 'cheer', advance: 'next',
        say: 'اینا الان برات روشنه؛ خودم حواسم بهشون هست.' },
      { id: 'account', page: 's-home-01', target: '.nav-cap a[data-i-nav="4"]', pose: 'talk', advance: 'next',
        say: 'تمدید یا عوض کردن پلن تو «حساب من»، بخش پوله.' }
    ],
    done: { pose: 'wave', say: 'همین. سؤالی بود، تو جعبه‌ی دستیار ازم بپرس.' } }
] };
