/* «مسیر تا اولین فروش واقعی» maze card on s-home-01 (v2, 2026-12-14). Needs app.js (PD) and ai-data.js (PDAI.maze).
   Design: map look since 2026-12-17 = shots/maze-game/g3-r1.html «R1» (first variant, no panda); states/copy from
   shots/maze-variants/compare-real.html. Owner rules:
   - Steps = the seller's REAL facts (PDAI.maze.steps, 6 steps since 2026-12-16, PD.seller in app.js; «ساخت حساب» + «معرفی
     فروشگاه» done at sign-up, «اولین سفارش» last). Free order: a step is done when its fact is done; the current step is the
     first one not done. A skipped step stays orange («رد شده»). «ثبت ارسال» / «ثبت شبا» are features, not steps (owner 2026-12-16).
   - The maze ends when the first order arrives (buyer paid = the first real sale). Until then the home shows the maze and NO
     store stats; after it the maze is gone for good and «آمار فروشگاه» shows. No «بعداً», no collapse, no rewards.
   - The order arrived: the next home visit shows the celebration ONCE (no stats next to it), then pd-seller.celebrated.
   - Button = the step's real page with the panda tour (?tour=<id>); no story opens from the maze (owner 2026-12-14).
   - Under the button: «گذاشتم» on the post step (ticks «کد در اینستاگرام») only. The first order comes from the real system.
   Demo params: ?step=2..6 (current step) · ?step=won (celebration) · ?step=done (after: stats only) · ?mz=warn (page connect
   left half-done) · ?mz=skip (page skipped, seller moved on). Numbers and names are samples. */
(function () {
  var ICON = {
    account: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0"/>',
    shop: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6zM9.5 20v-5h5v5"/>',
    page: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r=".6" fill="currentColor"/>',
    product: '<path d="M5.5 8h13l-1 12h-11z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
    post: '<path d="M4 10v4h3l7 4V6L7 10zM17.5 9.5a3.5 3.5 0 0 1 0 5"/>',
    order: '<path d="M3 4h3l2.5 11h9L20 8H7"/><circle cx="9.5" cy="19" r="1.2"/><circle cx="17" cy="19" r="1.2"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5.5a2.5 2.5 0 0 0 2.8 3.6M16 6h2.5a2.5 2.5 0 0 1-2.8 3.6M12 13v4M8.5 20h7M9.5 17h5v3h-5z"/>',
    check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
    alert: '<path d="M12 7.5v6M12 16.6v.4"/><circle cx="12" cy="12" r="9"/>',
    wait: '<path d="M7 3.5h10M7 20.5h10M8 3.5c0 4 8 5 8 8.5s-8 4.5-8 8.5M16 3.5c0 4-8 5-8 8.5"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
    chev: '<path d="M14.5 6 8.5 12l6 6"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>'
  };
  var SHORT = { account: 'ساخت حساب', shop: 'معرفی فروشگاه', page: 'اتصال پیج', product: 'اولین محصول', post: 'کد در اینستاگرام', order: 'اولین سفارش' };
  // what the panel under the map says for each step (sample copy; order = waiting, the seller cannot do it)
  var PANEL = {
    shop: { title: 'اسم و معرفی فروشگاهت رو بنویس', why: 'خریدار این را بالای صفحه‌ی خرید می‌بیند.', time: 'حدود ۱ دقیقه', btn: 'نوشتن معرفی فروشگاه' },
    page: { title: 'پیج اینستاگرامت رو وصل کن', why: 'هر کس کد محصول را کامنت کند، لینک خرید خودکار در دایرکتش می‌رود.', time: 'حدود ۱ دقیقه', btn: 'اتصال پیج', go: 'حالا پیجم رو وصل می‌کنم', link: ['راهنمای اتصال در اندروید', 's-help-01.html'] },
    product: { title: 'اولین محصولت رو بساز', why: 'عکس، اسم و قیمت کافی است؛ کد خرید خودش ساخته می‌شود.', time: 'حدود ۳ دقیقه', btn: 'افزودن اولین محصول', go: 'حالا محصولم رو می‌سازم' },
    post: { title: 'کد محصول رو تو اینستاگرام بذار', why: 'پست یا استوری با این کپشن: «برای خرید، کد ' + PD.seller.product().code + ' را کامنت کنید.»', time: 'حدود ۲ دقیقه', btn: 'عکس و کپشن آماده', go: 'گرفتن عکس و کپشن آماده', sub: 'posted' },
    order: { title: 'منتظر اولین خریدار', why: 'کد تو اینستاگرامه؛ هر کامنت با کد خودکار لینک خرید می‌گیرد.', btn: 'یه استوری دیگه با کد بذار', go: 'گرفتن عکس و کپشن آماده', icon: 'wait',
      fun: [['۴', 'کامنت با کد'], ['۴', 'لینک فرستاده‌شده'], ['۳', 'بازدید صفحه‌ی خرید'], ['۱', 'شروع پرداخت']] }
  };
  var WARN = { title: 'اتصال پیج نیمه‌کاره ماند', why: 'اجازه‌ها کامل تأیید نشد. از همان‌جا ادامه بده؛ با لپ‌تاپ مطمئن‌تر است.', btn: 'ادامه‌ی اتصال پیج', go: 'ادامه‌ی اتصال', link: ['راهنمای اتصال در اندروید', 's-help-01.html'], icon: 'alert', tone: 'warn' };
  // 2026-12-16: won = the first order arrived and is paid. The button opens that order (paid, waiting to be shipped like any order).
  var WON = { title: 'اولین فروش واقعی‌ت ثبت شد!', why: 'خریدار پولش رو داده. سفارش رو بفرست؛ پولش بعد از تحویل به تراز سلام‌پی‌ات میاد.', btn: 'دیدن اولین سفارش', href: 's-orders-02.html?o=first', icon: 'trophy', tone: 'win' };

  /* 2026-12-17 (owner pick «R1 dirt-road treasure map», shots/maze-game/g3-r1.html first variant «پیچ‌وخم متوسط», wiggle 16;
     owner: no panda on the map). One look only: the old colour themes (?mzc=) and the «اینجایی» pill are gone.
     Paper card + dotted map, a wide dirt road with one soft bend between every two steps, 3+3 layout (bottom row right→left:
     account, shop, page; U-turn on the left; top row left→right: product, post, order) ending in the gold treasure «فروش واقعی».
     Ink footprints along the travelled part up to the current step. Done = ink circle + white icon + small red flag;
     current = white circle, ink ring, soft pulse (tap = the button); future = pale circle, grey icon. Labels under the nodes. */
  var W = 340, H = 226, WIG = 16;
  var NODE = [[296, 182], [190, 182], [84, 182], [70, 86], [168, 86], [262, 86]], GOAL = [306, 30];
  var IC = {
    account: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    shop: '<path d="M4 10h16l-1.5-5h-13zM5 10v10h14V10M9 20v-6h6v6"/>',
    page: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.6" cy="7.4" r=".9" fill="currentColor"/>',
    product: '<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>',
    post: '<path d="M4 10v4h3l7 4V6L7 10zM17 9.5a3.5 3.5 0 0 1 0 5"/>',
    order: '<path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L20 8H6.2"/><circle cx="10" cy="20" r="1.2"/><circle cx="17" cy="20" r="1.2"/>',
    flag: '<path d="M6 21V4M6 4h10l-2 3.5 2 3.5H6"/>',
    chest: '<path d="M4 11h16v8H4zM4 11V9a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v2M11 11v3h2v-3"/>',
    alert: '<path d="M12 7.5v6M12 16.6v.4"/><circle cx="12" cy="12" r="9"/>'
  };
  var INK = '#323B66';
  function ic(k, x, y, s, col) { return '<g transform="translate(' + (x - s / 2) + ',' + (y - s / 2) + ') scale(' + (s / 24) + ')" fill="none" stroke="' + col + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:' + col + '">' + IC[k] + '</g>'; }
  function tx(x, y, s, size, w, col, cls) { return '<text' + (cls ? ' class="' + cls + '"' : '') + ' x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="' + w + '" fill="' + col + '">' + s + '</text>'; }
  function tag(x, y, t, col, cls) {   // small pill (منتظریم / رسیدی! / رد شده) centred on x, top at y
    var w = t.length * 6.6 + 14;
    return '<g class="mz-tag' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><rect x="' + (x - w / 2) + '" y="' + y + '" width="' + w + '" height="17" rx="8.5" fill="' + col + '"/>' +
      '<text x="' + x + '" y="' + (y + 12.2) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">' + t + '</text></g>';
  }
  function curve(pts) {   // Catmull-Rom → cubic Bézier through the waypoints (same as g3-r1.html)
    var d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' +
        (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0] + ' ' + p2[1];
    }
    return d;
  }
  var WP = [], WI = [];   // waypoints: node, one soft bend to the next node (alternating down / up), the U-turn, the climb to the treasure
  (function () {
    for (var i = 0; i < 6; i++) {
      WI[i] = WP.length; WP.push(NODE[i]);
      if (i === 2) { WP.push([40, 160], [24, 128], [40, 100]); continue; }
      if (i === 5) { WP.push([300, 70]); continue; }
      var a = NODE[i], b = NODE[i + 1];
      WP.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (i % 2 ? -1 : 1) * WIG]);
    }
    WI[6] = WP.length; WP.push(GOAL);
  })();
  // label under each node: [dx, dy from the node centre]; nudged so no text sits on the road (checked with isPointInStroke)
  var LAB = [[0, 32], [0, 32], [0, 32], [6, 34], [-4, 34], [8, 34]];

  function road(steps, cur, mark, won) {
    var n = steps.length, reach = won ? n : Math.min(cur, n - 1), full = curve(WP), trail = curve(WP.slice(0, WI[reach] + 1));
    var s = '<defs><pattern id="mz-dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#D9CDB6"/></pattern></defs>' +
      '<rect width="' + W + '" height="' + H + '" rx="16" fill="url(#mz-dots)"/>' +
      '<path class="mz-road" d="' + full + '" fill="none" stroke="#D6C7AA" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + full + '" fill="none" stroke="#E3D6BD" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>' +
      (reach > 0 ? '<path class="mz-steps" d="' + trail + '" fill="none" stroke="' + INK + '" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>' : '');
    steps.forEach(function (stp, i) {
      var x = NODE[i][0], y = NODE[i][1], id = stp.id, lab = SHORT[id] || stp.name, lx = x + LAB[i][0], ly = y + LAB[i][1];
      if (mark === 'skip' && id === 'page' && !won) {          // skipped: pale node, dashed orange ring, «رد شده» tag above
        s += '<circle cx="' + x + '" cy="' + y + '" r="15" fill="#F6F0E3" stroke="#E08A00" stroke-width="1.6" stroke-dasharray="3 3"/>' + ic(id, x, y, 14, '#E08A00') +
          tx(lx, ly, lab, 10, 700, '#B86E00', 'mz-lab') + tag(x, y - 38, 'رد شده', '#E08A00');
      } else if (won || (i !== cur && PDAI.maze.isDone(i))) {  // done: ink circle, white icon, small red flag
        s += '<circle cx="' + x + '" cy="' + y + '" r="16" fill="' + INK + '"/>' + ic(id, x, y, 16, '#fff') + ic('flag', x + 14, y - 22, 15, '#C24A2B') +
          tx(lx, ly, lab, 10, 700, '#655D6B', 'mz-lab');
      } else if (i === cur) {                                   // current: white circle, ink ring, soft pulse; tap = the button
        var w = mark === 'warn', wait = id === 'order', ring = w ? '#E08A00' : INK;
        s += '<circle class="mz-pulse' + (wait ? ' slow' : '') + '" cx="' + x + '" cy="' + y + '" r="20" fill="' + (w ? '#F5B85A' : '#7C8BD1') + '"/>' +
          '<g class="mz-now' + (wait ? ' wait' : '') + '" data-mz-node="1" style="cursor:pointer"><circle cx="' + x + '" cy="' + y + '" r="26" fill="transparent"/><circle cx="' + x + '" cy="' + y + '" r="21" fill="#fff" stroke="' + ring + '" stroke-width="3"/>' +   /* 2026-12-18 final review (#53): an invisible r=26 hit area, ≥ 44 px at 360 (the r=21 circle was 37 px) */
          ic(w ? 'alert' : id, x, y, 20, ring) + '</g>' + tx(lx, ly + 3, lab, 11, 900, w ? '#B86E00' : '#1B1724', 'mz-lab');
        if (wait) s += tag(lx, ly + 14, 'منتظریم', INK, 'bob');   // under the step name (above it the treasure label is too close); Q58: 3 more units of air under the label (its bob touched it)
      } else {                                                  // future: pale circle, grey icon
        s += '<circle cx="' + x + '" cy="' + y + '" r="15" fill="#F6F0E3" stroke="#CDBFA4" stroke-width="1.5"/>' + ic(id, x, y, 14, '#A99E8F') +
          tx(lx, ly, lab, 10, 700, '#A49A8C', 'mz-lab');
      }
    });
    var gx = GOAL[0], gy = GOAL[1];
    s += '<g class="mz-goal' + (won ? ' won' : '') + '"><circle class="mz-shine" cx="' + gx + '" cy="' + gy + '" r="' + (won ? 28 : 24) + '" fill="#FFE07A" opacity=".5"/>' +
      '<circle cx="' + gx + '" cy="' + gy + '" r="' + (won ? 19 : 17) + '" fill="#FFC21A"/>' + ic('chest', gx, gy, won ? 21 : 19, '#5A3B00') + '</g>' +
      tx(gx - 54, gy + 5, 'فروش واقعی', 11, 900, '#C98A00', 'mz-lab') + (won ? tag(gx - 54 - 58, gy - 8, 'رسیدی!', INK, 'bob') : '');
    if (won) [[272, 4, '#F2C94C'], [334, 22, '#8FD4B5'], [326, 58, '#C4B5FD'], [284, 54, '#FA7E1E'], [262, 44, '#C24A2B'], [318, 2, '#8E99D6']].forEach(function (c, j) {
      s += '<rect class="mz-conf" style="animation-delay:' + (j * .2).toFixed(1) + 's" x="' + c[0] + '" y="' + c[1] + '" width="5" height="9" rx="1.5" fill="' + c[2] + '" transform="rotate(' + j * 35 + ' ' + c[0] + ' ' + c[1] + ')"/>';
    });
    return s;
  }
  function I(n) { return '<svg class="mz-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[n] + '</svg>'; }

  // GUIDE = the live guide story of each step (kept for reference / the chat; since 2026-12-14 the maze button no longer opens it).
  var GUIDE = { page: 'connect', product: 'add-product', post: 'code-post-story', order: 'code-post-story' };
  // 2026-12-14 (owner decision 4): «گذاشتم» = the seller says the code is in a post/story (ticks «کد در اینستاگرام»);
  // The first order arrives from the real system (buyer pays) — no button for it.
  var SUB = { posted: ['گذاشتم، کد تو اینستاگرامه', 'post', 'کد تو اینستاگرامه؛ حالا منتظر اولین خریداریم.']
  };
  /* 2026-12-14 (owner, onboarding tour): the button opens the step's REAL page with the panda tour (?tour=<step id>, chapters in
     ../onboarding/tours-data.js) and nothing else: no story opens from the maze (the guide stories stay in the «آموزش‌ها» row).
     «اولین سفارش» has no page tour (the buyer acts), so its button only opens the photo + caption pack. */
  var TOUR = { page: 1, product: 1, post: 1 };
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
    box.classList.add('mz-r1');
    box.innerHTML =
      '<div class="mz-ttl"><h2 class="t-card">مسیر تا اولین فروش واقعی</h2><span class="mz-cnt">' + (won ? 'تمام شد' : 'قدم ' + PD.fa(String(cur + 1)) + ' از ' + PD.fa(String(n))) + '</span></div>' +
      '<div class="mz-map"><svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="' + (won ? 'اولین فروش واقعی ثبت شد' : 'قدم ' + PD.fa(String(cur + 1)) + ' از ' + PD.fa(String(n)) + ': ' + st.name) + '">' + road(steps, cur, mark, won) + '</svg>' +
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
