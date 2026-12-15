/* «مسیر تا اولین فروش واقعی» maze card on s-home-01 (v2, 2026-12-14). Needs app.js (PD) and ai-data.js (PDAI.maze).
   Design: shots/maze-variants/compare-real.html (owner liked every state). Owner rules:
   - Steps = the seller's REAL facts (PDAI.maze.steps, 8 steps, PD.seller in app.js; «ساخت حساب» + «معرفی فروشگاه» done at
     sign-up, «ثبت شبا» last). Free order: a step is done when its fact is done; the current step is the first one not done.
     A skipped step stays orange («رد شده»).
   - The maze ends when every step is done (= first real sale + Sheba). Until then the home shows the maze and NO store
     stats; after it the maze is gone for good and «آمار فروشگاه» shows. No «بعداً», no collapse, no rewards.
   - The last fact completed: the next home visit shows the celebration ONCE (no stats next to it), then pd-seller.celebrated.
   - Button = the step's real page with the panda tour (?tour=<id>); no story opens from the maze (owner 2026-12-14).
   - Under the button: «گذاشتم» on the post step (ticks «کد در اینستاگرام») only. The first order comes from the real system.
   Demo params: ?step=2..8 (current step) · ?step=won (celebration) · ?step=done (after: stats only) · ?mz=warn (page connect
   left half-done) · ?mz=skip (page skipped, seller moved on). Numbers and names are samples. */
(function () {
  var ICON = {
    account: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0"/>',
    shop: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6zM9.5 20v-5h5v5"/>',
    page: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r=".6" fill="currentColor"/>',
    product: '<path d="M5.5 8h13l-1 12h-11z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
    post: '<path d="M4 10v4h3l7 4V6L7 10zM17.5 9.5a3.5 3.5 0 0 1 0 5"/>',
    order: '<path d="M3 4h3l2.5 11h9L20 8H7"/><circle cx="9.5" cy="19" r="1.2"/><circle cx="17" cy="19" r="1.2"/>',
    ship: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    sheba: '<path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5.5a2.5 2.5 0 0 0 2.8 3.6M16 6h2.5a2.5 2.5 0 0 1-2.8 3.6M12 13v4M8.5 20h7M9.5 17h5v3h-5z"/>',
    check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
    alert: '<path d="M12 7.5v6M12 16.6v.4"/><circle cx="12" cy="12" r="9"/>',
    wait: '<path d="M7 3.5h10M7 20.5h10M8 3.5c0 4 8 5 8 8.5s-8 4.5-8 8.5M16 3.5c0 4-8 5-8 8.5"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
    chev: '<path d="M14.5 6 8.5 12l6 6"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>'
  };
  var SHORT = { account: 'ساخت حساب', shop: 'معرفی فروشگاه', page: 'اتصال پیج', product: 'اولین محصول', post: 'کد در اینستاگرام', order: 'اولین سفارش', ship: 'ثبت ارسال', sheba: 'ثبت شبا' };
  // what the panel under the map says for each step (sample copy; order = waiting, the seller cannot do it)
  var PANEL = {
    shop: { title: 'اسم و معرفی فروشگاهت رو بنویس', why: 'خریدار این را بالای صفحه‌ی خرید می‌بیند.', time: 'حدود ۱ دقیقه', btn: 'نوشتن معرفی فروشگاه' },
    page: { title: 'پیج اینستاگرامت رو وصل کن', why: 'هر کس کد محصول را کامنت کند، لینک خرید خودکار در دایرکتش می‌رود.', time: 'حدود ۱ دقیقه', btn: 'اتصال پیج', go: 'حالا پیجم رو وصل می‌کنم', link: ['راهنمای اتصال در اندروید', 's-help-01.html'] },
    product: { title: 'اولین محصولت رو بساز', why: 'عکس، اسم و قیمت کافی است؛ کد خرید خودش ساخته می‌شود.', time: 'حدود ۳ دقیقه', btn: 'افزودن اولین محصول', go: 'حالا محصولم رو می‌سازم' },
    post: { title: 'کد محصول رو تو اینستاگرام بذار', why: 'پست یا استوری با این کپشن: «برای خرید، کد ' + PD.seller.product().code + ' را کامنت کنید.»', time: 'حدود ۲ دقیقه', btn: 'عکس و کپشن آماده', go: 'گرفتن عکس و کپشن آماده', sub: 'posted' },
    order: { title: 'منتظر اولین خریدار', why: 'کد تو اینستاگرامه؛ هر کامنت با کد خودکار لینک خرید می‌گیرد.', btn: 'یه استوری دیگه با کد بذار', go: 'گرفتن عکس و کپشن آماده', icon: 'wait',
      fun: [['۴', 'کامنت با کد'], ['۴', 'لینک فرستاده‌شده'], ['۳', 'بازدید صفحه‌ی خرید'], ['۱', 'شروع پرداخت']] },
    // the ship step names the seller's first order and opens that same order (s-orders-02 ?o=first)
    ship: { title: 'اولین سفارشت رسید! ارسالش رو ثبت کن', why: PD.seller.product().name + ' · نگار احمدی · SC-7K2MQD', time: 'تا ۲ روز، بعدش دیرکرد', hot: 1, btn: 'ثبت ارسال اولین سفارش', go: 'حالا ارسال رو ثبت می‌کنم', href: 's-orders-02.html?o=first' },
    sheba: { title: 'شماره شبات رو ثبت کن', why: 'پول فروش‌هات به همین حساب واریز می‌شود.', time: 'حدود ۱ دقیقه', btn: 'ثبت شبا', go: 'حالا شبا رو ثبت می‌کنم' }
  };
  var WARN = { title: 'اتصال پیج نیمه‌کاره ماند', why: 'اجازه‌ها کامل تأیید نشد. از همان‌جا ادامه بده؛ با لپ‌تاپ مطمئن‌تر است.', btn: 'ادامه‌ی اتصال پیج', go: 'ادامه‌ی اتصال', link: ['راهنمای اتصال در اندروید', 's-help-01.html'], icon: 'alert', tone: 'warn' };
  var WON = { title: 'اولین فروش واقعی‌ت ثبت شد!', why: 'پول این فروش در تراز سلام‌پی‌ات است. از این به بعد آمار فروشگاهت همین‌جاست.', btn: 'ساخت محصول بعدی', href: 's-product-02.html', link: ['برداشت پول این فروش', 's-wallet-01.html?state=locked'], icon: 'trophy', tone: 'win' };

  // 3-row road, right→left first; the trophy closes the top row (viewBox 320×258). 2026-12-14: 8 steps (+ «ثبت شبا») = 3 + 3 + 2 + trophy
  var H = 258, P = [[272, 212], [164, 212], [56, 212], [84, 132], [178, 132], [270, 132], [246, 52], [172, 52], [100, 52]];   // owner 2026-12-14: compact, whole home on one screen
  var SEG = [' L164 212', ' L56 212', ' C4 212 22 132 84 132', ' L178 132', ' L270 132', ' C322 132 298 52 246 52', ' L172 52', ' L100 52'];
  /* colour themes (owner 2026-12-14: «less ink in the middle of the page» → light options to compare; ?mzc=<key>).
     card = the card itself, bg = map gradient, sky = stars (night) or a soft dot grid (light). */
  var THEMES = {
    night: { card: ['#323B66', '#fff', 'rgb(255 255 255 / .14)', 'rgb(255 255 255 / .12)'], btn: ['#fff', '#1B1724'], bg: ['#252C52', '#1C2244'], sky: 'stars',
      road: 'rgb(255 255 255/.08)', done: '#8FD4B5', doneIc: '#173F31', cur: '#7C3AED', ring: '#C4B5FD', lockF: '#2E3762', lockL: 'rgb(255 255 255/.22)',
      lockIc: 'rgb(255 255 255/.5)', lab: '#fff', labLock: 'rgb(255 255 255/.5)', goal: '#F2C94C', goalIc: '#3A2A05', todo: 'rgb(196 181 253/.55)', warn: '#FFB547' },
    paper: { card: ['var(--pd-card-strong)', 'var(--pd-text)', 'var(--pd-card-border)', 'var(--pd-sunken)'], btn: ['#1B1724', '#fff'], bg: ['#FBF8F2', '#F4EEE3'], sky: '#E6DCCB',
      road: '#EAE2D4', done: '#1F7556', doneIc: '#fff', cur: '#6D28D9', ring: '#B9A2F0', lockF: '#fff', lockL: '#DCD2C2', lockIc: '#A39A8C',
      lab: '#1B1724', labLock: '#8F8678', goal: '#D9A21B', goalIc: '#fff', todo: '#B9A8E6', warn: '#E08A00' },
    lilac: { card: ['#F3EEFD', '#2A1F45', '#E4DAFA', 'rgb(109 40 217 / .1)'], btn: ['#6D28D9', '#fff'], bg: ['#FFFFFF', '#F1EBFD'], sky: '#E4DAFA',
      road: '#E9E1FA', done: '#7C3AED', doneIc: '#fff', cur: '#D62976', ring: '#F5A3C7', lockF: '#fff', lockL: '#DACFF5', lockIc: '#A497C4',
      lab: '#2A1F45', labLock: '#9286B0', goal: '#E0A21B', goalIc: '#fff', todo: '#C9B6F5', warn: '#E08A00' },
    mint: { card: ['#EEF8F3', '#14382B', '#D3ECDF', 'rgb(31 117 86 / .1)'], btn: ['#1F7556', '#fff'], bg: ['#FFFFFF', '#E5F4EC'], sky: '#CFE8DB',
      road: '#DCEFE5', done: '#1F7556', doneIc: '#fff', cur: '#6D28D9', ring: '#B9A2F0', lockF: '#fff', lockL: '#C7E2D4', lockIc: '#8FAE9F',
      lab: '#14382B', labLock: '#7E9C8E', goal: '#D9A21B', goalIc: '#fff', todo: '#9FD3B9', warn: '#E08A00' },
    peach: { card: ['#FFF4EC', '#3A1F14', '#FBDCC8', 'rgb(214 41 118 / .08)'], btn: ['#1B1724', '#fff'], bg: ['#FFF9F4', '#FFE7D8'], sky: '#F8D6C2',
      road: '#FBE3D4', done: '#1F7556', doneIc: '#fff', cur: '#D62976', ring: '#F5A3C7', lockF: '#fff', lockL: '#F0CDB8', lockIc: '#B8968A',
      lab: '#3A1F14', labLock: '#A8877B', goal: '#E0A21B', goalIc: '#fff', todo: '#F3B39B', warn: '#E08A00' },
    // owner 2026-12-14: «the maze in the page background colour, the touch points in the ink colour» — three takes
    base: { card: ['var(--pd-bg)', 'var(--pd-text)', '#E2D9CB', '#E7DFD3'], btn: ['#323B66', '#fff'], bg: ['#F4EFE7', '#F4EFE7'], sky: '#E2D9CB',
      road: '#E7DFD3', done: '#323B66', doneIc: '#fff', cur: '#323B66', ring: '#8E99D6', lockF: '#FBF8F3', lockL: '#D8CEBF', lockIc: '#A39A8C',
      lab: '#1B1724', labLock: '#8F8678', goal: '#D9A21B', goalIc: '#fff', todo: '#A9B1DA', warn: '#E08A00', flat: 1 },
    base2: { card: ['transparent', 'var(--pd-text)', 'transparent', '#E7DFD3'], btn: ['#323B66', '#fff'], bg: ['#F4EFE7', '#F4EFE7'], sky: 'none',
      road: '#E9E1D5', done: 'url(#mz-ink)', doneIc: '#fff', cur: '#323B66', ring: '#8E99D6', lockF: '#FBF8F3', lockL: '#D8CEBF', lockIc: '#A39A8C',
      lab: '#1B1724', labLock: '#8F8678', goal: '#D9A21B', goalIc: '#fff', todo: '#A9B1DA', warn: '#E08A00', nodeDone: '#3E4980', flat: 1, bare: 1 },
    base3: { card: ['var(--pd-bg)', 'var(--pd-text)', '#E2D9CB', '#E7DFD3'], btn: ['#323B66', '#fff'], bg: ['#F4EFE7', '#F4EFE7'], sky: '#E2D9CB',
      road: '#E7DFD3', done: '#323B66', doneIc: '#323B66', cur: '#323B66', ring: '#8E99D6', lockF: '#FBF8F3', lockL: '#D8CEBF', lockIc: '#A39A8C',
      lab: '#1B1724', labLock: '#8F8678', goal: '#323B66', goalIc: '#F2C94C', todo: '#A9B1DA', warn: '#E08A00', flat: 1, ring2: 1 },
    // owner 2026-12-14: the trophy bright and eye-catching, the current step NOT ink — three takes on «ج»
    jv: null, jp: null, jg: null,
    story: { card: ['var(--pd-card-strong)', 'var(--pd-text)', 'var(--pd-card-border)', 'var(--pd-sunken)'], btn: ['#1B1724', '#fff'], bg: ['#FFFFFF', '#FAF6FC'], sky: '#EFE6F3',
      road: '#F1EAF5', done: 'url(#mz-ig)', doneIc: '#fff', cur: '#D62976', ring: '#FA7E1E', lockF: '#fff', lockL: '#E6DCEB', lockIc: '#A898B0',
      lab: '#1B1724', labLock: '#9A8BA2', goal: '#FA7E1E', goalIc: '#fff', todo: '#E7B6CF', warn: '#E08A00', nodeDone: '#962FBF' }
  };
  function J(cur, ring) { var t = Object.assign({}, THEMES.base3, { cur: cur, ring: ring, goal: '#FFC21A', goalIc: '#5A3B00', goalGlow: 1, labGoal: '#C98A00' }); return t; }
  THEMES.jv = J('#7C3AED', '#C4B5FD'); THEMES.ji = J('#323B66', '#AEB6D9'); THEMES.jp = J('#E1306C', '#F7A8C4'); THEMES.jg = J('#12A57A', '#9BE3C9');
  var TK = THEMES[PD.q.get('mzc')] ? PD.q.get('mzc') : 'ji', C = THEMES[TK];   // owner 2026-12-14 picked «ج۱» (page background, hollow ink done steps, bright gold trophy); later the same day: current step INK, not violet (ji)

  function sv(n, x, y, s, col) { return '<svg x="' + (x - s / 2) + '" y="' + (y - s / 2) + '" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="' + col + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="color:' + col + '">' + ICON[n] + '</svg>'; }
  function I(n) { return '<svg class="mz-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[n] + '</svg>'; }
  function tx(x, y, s, size, w, col) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="' + w + '" fill="' + col + '">' + s + '</text>'; }

  // owner 2026-12-14: no panda on the map. Instead a small «اینجایی» tag that bobs over the current step, the step breathes,
  // and tapping the step does what the button does (opens its guide).
  function here(x, y, col, t) {
    var w = t.length * 7 + 14, top = y - 42;
    return '<g class="mz-here" aria-hidden="true"><rect x="' + (x - w / 2) + '" y="' + top + '" width="' + w + '" height="18" rx="9" fill="' + col + '"/>' +
      '<path d="M' + (x - 4.5) + ' ' + (top + 17.5) + ' L' + x + ' ' + (top + 22) + ' L' + (x + 4.5) + ' ' + (top + 17.5) + 'z" fill="' + col + '"/>' +
      '<text x="' + x + '" y="' + (top + 12.8) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">' + t + '</text></g>';
  }
  function road(steps, cur, mark, won) {
    var n = steps.length, reach = won ? n : cur, st = 'M' + P[0][0] + ' ' + P[0][1];
    var full = st + SEG.join(''), done = st + SEG.slice(0, reach).join(''), todo = 'M' + P[reach][0] + ' ' + P[reach][1] + SEG.slice(reach).join('');
    var GL = C.flat ? '' : ' filter="url(#mz-gl)"';
    var s = '<defs><linearGradient id="mz-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.bg[0] + '"/><stop offset="1" stop-color="' + C.bg[1] + '"/></linearGradient>' +
      '<linearGradient id="mz-ink" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#46528A"/><stop offset="1" stop-color="#323B66"/></linearGradient>' +
      '<linearGradient id="mz-ig" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FEDA75"/><stop offset=".3" stop-color="#FA7E1E"/><stop offset=".6" stop-color="#D62976"/><stop offset="1" stop-color="#962FBF"/></linearGradient>' +
      '<filter id="mz-gl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>' +
      '<rect width="320" height="' + H + '" rx="16" fill="url(#mz-bg)"/>';
    var seed = 13; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    if (C.sky === 'stars') { for (var k = 0; k < 18; k++) s += '<circle class="mz-tw" style="animation-delay:' + (rnd() * 3).toFixed(1) + 's" cx="' + Math.round(8 + rnd() * 304) + '" cy="' + Math.round(8 + rnd() * (H - 16)) + '" r="' + [.6, .8, 1, 1.2][k % 4] + '" fill="#fff" opacity="' + [.35, .5, .7][k % 3] + '"/>'; }
    else for (var yy = 14; yy < H; yy += 18) for (var xx = 14; xx < 320; xx += 18) s += '<circle cx="' + xx + '" cy="' + yy + '" r=".8" fill="' + C.sky + '"/>';
    s += '<path d="' + full + '" fill="none" stroke="' + C.road + '" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>';
    if (!won) s += '<path class="mz-flow" d="' + todo + '" fill="none" stroke="' + C.todo + '" stroke-width="1.6" stroke-dasharray="3 8" stroke-linecap="round"/>';
    s += '<path d="' + done + '" fill="none" stroke="' + C.done + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"' + GL + '/>';
    s += '<circle r="3" fill="' + (C.flat ? '#F2C94C' : '#fff') + '"' + GL + '><animateMotion dur="3s" repeatCount="indefinite" path="' + done + '"/><animate attributeName="opacity" values="0;1;1;0" dur="3s" repeatCount="indefinite"/></circle>';
    steps.forEach(function (stp, i) {
      var x = P[i][0], y = P[i][1], id = stp.id, ly = y + 27, lab = SHORT[id] || stp.name;
      if (mark === 'skip' && id === 'page' && !won) {
        s += '<circle cx="' + x + '" cy="' + y + '" r="12" fill="#3A3550" stroke="' + C.warn + '" stroke-width="1.6" stroke-dasharray="3 3"/>' + sv('page', x, y, 12.5, C.warn) +
          tx(x, ly, lab, 10.5, 700, C.warn) + tx(x, ly + 13, 'رد شده', 9, 700, C.warn);
      } else if (won || (i !== cur && PDAI.maze.isDone(i))) {
        s += '<circle cx="' + x + '" cy="' + y + '" r="12" fill="' + (C.ring2 ? '#fff' : (C.nodeDone || C.done)) + '"' + (C.ring2 ? ' stroke="#323B66" stroke-width="2"' : '') + '/>' + sv('check', x, y, 13, C.doneIc) + tx(x, ly, lab, 10.5, 600, C.nodeDone || C.done);
      } else if (i === cur) {
        var w = mark === 'warn', wait = id === 'order';
        s += wait ? '<circle class="mz-spin" cx="' + x + '" cy="' + y + '" r="20" fill="none" stroke="' + C.ring + '" stroke-width="1.6" stroke-dasharray="4 5"/>'
          : '<circle class="mz-ring" cx="' + x + '" cy="' + y + '" r="20" fill="none" stroke="' + (w ? C.warn : C.ring) + '" stroke-width="1.4"/>';
        s += '<g class="mz-now" data-mz-node="1" style="cursor:pointer"><circle cx="' + x + '" cy="' + y + '" r="15" fill="' + (w ? C.warn : C.cur) + '"' + GL + '/>' + sv(w ? 'alert' : wait ? 'wait' : id, x, y, 15, w ? '#1B1724' : '#fff') +
          '</g>' + tx(x, ly + 3, lab, 11, 800, w ? C.warn : C.lab) + here(x, y, w ? C.warn : C.cur, wait ? 'منتظریم' : 'اینجایی');
      } else {
        s += '<circle cx="' + x + '" cy="' + y + '" r="11.5" fill="' + C.lockF + '" stroke="' + C.lockL + '" stroke-width="1.4"/>' + sv(id, x, y, 12.5, C.lockIc) + tx(x, ly, lab, 10.5, 600, C.labLock);
      }
    });
    var g = P[n];
    s += '<circle class="mz-ring" cx="' + g[0] + '" cy="' + g[1] + '" r="21" fill="none" stroke="' + C.goal + '" stroke-width="1.2" opacity=".7"/>' +
      (C.goalGlow ? '<circle cx="' + g[0] + '" cy="' + g[1] + '" r="26" fill="' + C.goal + '" opacity=".22"/>' : '') + '<circle cx="' + g[0] + '" cy="' + g[1] + '" r="' + (won ? 19 : 17) + '" fill="' + C.goal + '" filter="url(#mz-gl)"/>' + sv('trophy', g[0], g[1], won ? 18 : 16, C.goalIc) +
      tx(g[0] - 60, g[1] + 5, 'فروش واقعی', 12, 800, C.labGoal || C.goal) + (won ? here(g[0], g[1] + 2, C.cur, 'رسیدی!') : '');
    if (won) [[66, 22, '#F2C94C'], [122, 18, '#8FD4B5'], [134, 60, '#C4B5FD'], [56, 70, '#FA7E1E'], [150, 34, '#F2C94C'], [40, 40, '#D62976']].forEach(function (c, j) {
      s += '<rect class="mz-conf" style="animation-delay:' + (j * .2).toFixed(1) + 's" x="' + c[0] + '" y="' + c[1] + '" width="5" height="9" rx="1.5" fill="' + c[2] + '" transform="rotate(' + j * 35 + ' ' + c[0] + ' ' + c[1] + ')"/>';
    });
    return s;
  }

  // GUIDE = the live guide story of each step (kept for reference / the chat; since 2026-12-14 the maze button no longer opens it).
  var GUIDE = { page: 'connect', product: 'add-product', post: 'code-post-story', order: 'code-post-story', ship: 'shipping' };
  GUIDE.sheba = 'bank-card';
  // 2026-12-14 (owner decision 4): «گذاشتم» = the seller says the code is in a post/story (ticks «کد در اینستاگرام»);
  // The first order arrives from the real system (buyer pays) — no button for it.
  var SUB = { posted: ['گذاشتم، کد تو اینستاگرامه', 'post', 'کد تو اینستاگرامه؛ حالا منتظر اولین خریداریم.']
  };
  /* 2026-12-14 (owner, onboarding tour): the button opens the step's REAL page with the panda tour (?tour=<step id>, chapters in
     ../onboarding/tours-data.js) and nothing else: no story opens from the maze (the guide stories stay in the «آموزش‌ها» row).
     «اولین سفارش» has no page tour (the buyer acts), so its button only opens the photo + caption pack. */
  var TOUR = { page: 1, product: 1, post: 1, ship: 1, sheba: 1 };
  function withTour(href, id) { return TOUR[id] ? href + (href.indexOf('?') < 0 ? '?' : '&') + 'tour=' + id : href; }
  function panel(p, id) {
    var sb = p.sub && SUB[p.sub], win = p.tone === 'win';
    return '<a class="mz-btn' + (p.tone ? ' ' + p.tone : p.hot ? ' hot' : '') + '" href="' + (win ? PD.keep(p.href) : PD.from(withTour(p.href, id))) + '"><span>' + p.btn + '</span><i>' + I('chev') + '</i></a>' +
      (sb ? '<button type="button" class="mz-sub" data-mz-sub="' + sb[1] + '" data-msg="' + sb[2] + '">' + sb[0] + '</button>' : '');
  }
  function panelFull(p, id) {
    var h = '<div class="mz-pn' + (p.tone ? ' ' + p.tone : p.hot ? ' hot' : '') + '"><div class="mz-pn-h"><span class="mz-pn-ic">' + I(p.icon || id) + '</span><div><b>' + p.title + '</b><span>' + p.why + '</span></div></div>';
    if (p.time) h += '<div class="mz-chips"><span class="mz-chip' + (p.hot ? ' hot' : '') + '">' + I('clock') + p.time + '</span></div>';
    if (p.nag) h += p.nag;
    if (p.fun) h += '<div class="mz-fun">' + p.fun.map(function (f) { return '<div><b>' + f[0] + '</b><span>' + f[1] + '</span></div>'; }).join('') + '</div>';
    h += '<a class="mz-btn" href="' + PD.keep(p.href) + '"><span>' + p.btn + '</span><i>' + I('chev') + '</i></a>';
    if (p.link) h += '<a class="mz-lnk" href="' + (p.link[1].charAt(0) === '#' ? p.link[1] : PD.keep(p.link[1])) + '">' + p.link[0] + '</a>';
    return h + '</div>';
  }

  function init() {
    var box = document.getElementById('maze'); if (!box || !window.PDAI || !PDAI.maze) return;
    var steps = PDAI.maze.steps, n = steps.length, cur = PDAI.maze.index(), mark = PD.q.get('mz') || '';
    var sp = PD.q.get('step'), won = sp === 'won';
    // the last fact was just completed: celebrate once on this home visit (not when the hub asks for an explicit ?state=)
    if (!won && !sp && !PD.q.get('state') && PD.seller.live() && !PD.seller.view().celebrated) { won = true; if (!PD.q.get('shot') && !PD.q.get('mini')) PD.seller.celebrate(); }
    var stats = [document.querySelector('.sec-label'), document.getElementById('tiles')];
    if (cur >= n && !won) { box.remove(); return; }                       // every step done: the maze is gone, the stats stay
    stats.forEach(function (el) { if (el) el.remove(); });               // before the first sale (and during the celebration) no stats
    if (mark === 'warn') cur = 2;                                         // page connect left half-done
    if (mark === 'skip' && cur <= 2) cur = 3;                             // page skipped, the seller moved on
    var st = steps[Math.min(cur, n - 1)], p = won ? WON : mark === 'warn' ? WARN : Object.assign({ href: st.go[1] }, PANEL[st.id]);
    if (mark === 'skip' && !won) p.nag = '<div class="mz-nag">' + I('alert') + '<span>پیج وصل نیست؛ بدون آن لینک خرید خودکار نمی‌رود.</span><a href="' + PD.keep('s-connect-01.html') + '">وصل کن</a></div>';
    if (!p.href) p.href = st.go[1];
    var pc = won ? P[n] : P[cur], done = won ? n : cur;
    var T = C.card; box.style.cssText = '--mz-card:' + T[0] + ';--mz-fg:' + T[1] + ';--mz-line:' + T[2] + ';--mz-chip:' + T[3] + ';--mz-btn:' + C.btn[0] + ';--mz-btn-fg:' + C.btn[1];
    box.classList.toggle('mz-light', TK !== 'night'); box.classList.toggle('mz-bare', !!C.bare);
    box.innerHTML =
      '<div class="mz-ttl"><h2 class="t-card">مسیر تا اولین فروش واقعی</h2><span class="mz-cnt">' + (won ? 'تمام شد' : 'قدم ' + PD.fa(String(cur + 1)) + ' از ' + PD.fa(String(n))) + '</span></div>' +
      '<div class="mz-map"><svg viewBox="0 0 320 ' + H + '" width="100%" role="img" aria-label="' + (won ? 'اولین فروش واقعی ثبت شد' : 'قدم ' + PD.fa(String(cur + 1)) + ' از ' + PD.fa(String(n)) + ': ' + st.name) + '">' + road(steps, cur, mark, won) + '</svg>' +
      '</div>' +
      panel(p, st.id);
    var nodeEl = box.querySelector('[data-mz-node]'), mbtn = box.querySelector('.mz-btn');
    if (nodeEl && mbtn) nodeEl.addEventListener('click', function () { mbtn.click(); });
    var sub = box.querySelector('[data-mz-sub]');
    if (sub) sub.addEventListener('click', function () {
      sub.classList.add('is-loading'); PD.seller.done(sub.dataset.mzSub);
      setTimeout(function () { location.href = PD.keep('s-home-01.html?toast=' + encodeURIComponent(sub.dataset.msg)); }, 600);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
