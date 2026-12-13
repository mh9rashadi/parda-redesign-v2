/* Parda next · tutorial stories: viewer + the picture of every slide.
   2026-12-13: the desk row now shows the LIVE Parda guides (stories-data.js PD_STORIES): each slide = the live screenshot with its
   highlight box (place()), plus the live closing card (PD_STORY_END). The text below describes the parked stories (PD_STORIES_PARKED). Load after app.js and stories-data.js (texts).
   Mirrors Directam's stories: 9 stories with the same slide counts; each slide = the real screen, dimmed, with ONE control highlighted,
   a short numbered caption, segment bars that fill by themselves, tap right/left = previous/next, hold = pause, last slide = white CTA.
   The picture is a LIVE mini render of the prototype screen (iframe with ?mini=1&hl=<selector>), so it follows the theme and never goes stale.
   Screens that are not built yet come from screens/s-story-art.html?a=<key> (simplified mocks) and are swapped for the real ones later.
   Open from markup: <button data-story="connect">. From a URL: ?open=<key>&at=<n> · ?story=<n> (= connect) · ?tour=1 / ?first=1 (intro tour, once). */
(function () {
  var A = 's-story-art.html?a=', H = function (n) { return '[data-hl="' + n + '"]'; };
  // ART[key][i] = [screen url (relative to screens/), css selector to highlight or '']
  // Still mocks (Instagram or the buyer's page, no seller screen): ig-comment, ig-dm, ig-post, ig-login, ig-allow, buyer-pay, track.
  var ART = {
    start: [['s-home-01.html?state=main', '#conn'], ['s-auth-03.html?state=filled', '#fld2'], ['s-home-01.html?state=empty', '#gs'], ['s-home-01.html?state=empty', '#conn'],
      ['s-home-01.html', '#tiles'], ['s-products-01.html', '.page-head'], ['s-orders-01.html', '#o-first'], ['s-home-01.html', '.nav-wrap']],
    connect: [['s-connect-01.html', ''], [A + 'ig-login', H('login')], ['s-home-01.html?state=empty', ''], ['s-home-01.html?state=empty', '#conn .btn'],
      ['s-connect-01.html?sheet=sheet-vpn', '#sheet-vpn .btn-primary'], [A + 'ig-allow', H('allow')], ['s-connect-02.html', '']],
    features: [['s-home-01.html', ''], [A + 'ig-comment', H('reply')], [A + 'ig-dm', H('link')], ['s-product-04.html?state=models', ''],
      [A + 'buyer-pay', H('methods')], ['s-account-05.html', '#row-torob'], ['s-wallet-01.html', '#bal']],
    product: [['s-products-02.html', '#summary'], ['s-products-01.html?sheet=sheet-add', '#sheet-add .li'], ['s-product-02.html?state=filled', '#sec-photo'], ['s-product-02.html?state=filled', '#sec-price'],
      ['s-product-02.html?state=filled', '#sec-cat'], ['s-product-02.html?state=filled', '#sec-stock'], ['s-product-02.html?state=models', '#sec-models'], ['s-product-02.html?state=filled', '#sec-status'],
      ['s-product-02.html?state=filled', '#save'], ['s-products-02.html', '#share']],
    comment: [[A + 'ig-comment', ''], ['s-home-01.html', '#conn'], ['s-products-01.html', '.pcard'], ['s-products-02.html', '#cap-card'], [A + 'ig-post', H('caption')],
      [A + 'ig-comment', H('comment')], [A + 'ig-comment', H('reply')], ['s-product-04.html', ''], [A + 'buyer-pay', H('methods')], ['s-orders-01.html', '#o-first'], [A + 'ig-dm', H('code')]],
    ship: [['s-home-01.html', '#next-orders'], ['s-orders-02.html', '#rcv'], ['s-orders-02.html', '#btn-label'], ['s-orders-02.html?sheet=sheet-ship', '#f-carrier'], ['s-orders-02.html?sheet=sheet-ship', '#f-eta'],
      ['s-orders-02.html?state=shipped&sheet=sheet-msg', '#msg'], ['s-orders-02.html', '#btn-cancel'], [A + 'track', H('timeline')]],
    publish: [['s-products-02.html', '#share'], ['s-products-02.html', '#link-box'], ['s-products-02.html', '#cap-card'], ['s-products-04.html', '.pack'], ['s-products-02.html?sheet=sheet-qr', ''],
      ['s-products-02.html?sheet=sheet-card', ''], ['s-products-02.html', '#details'], ['s-import-01.html?sel=1', '#grid'], ['s-products-02.html?sheet=sheet-stop', '']],
    reply: [[A + 'ig-comment', H('reply')], ['s-account-01.html', '#row-reply'], ['s-account-03.html', '#rule-1'], ['s-account-03.html', '#master-card'], ['s-products-02.html?sheet=sheet-stop', ''],
      ['s-account-03.html', '#rules-note'], ['s-account-03.html?state=off', '#off-banner'], ['s-account-03.html?state=off', '#master-card']],
    money: [['s-home-01.html', '#tiles'], ['s-account-01.html', '#row-pay'], ['s-account-05.html', '#methods'], ['s-account-05.html', '#row-torob'], ['s-torob-01.html?sheet=sheet-have', '#have-no'],
      ['s-wallet-01.html', '#bal'], ['s-wallet-01.html?state=locked', '#lock'], ['s-wallet-03.html', '#bank-card'], ['s-wallet-01.html?sheet=sheet-settle', '#st-submit'], ['s-wallet-01.html?state=requested', '#req']]
  };
  var DUR = 8000;   // one slide; Directam's bars fill at about this pace

  document.addEventListener('pd-ready', function () {
    // the desk row = the live Parda guides (PD_STORIES). Parked stories stay openable by key (tour), live wins on a shared key.
    var LIST = window.PD_STORIES || [], END = window.PD_STORY_END, BY = {};
    (window.PD_STORIES_PARKED || []).forEach(function (s) { BY[s.key] = s; }); LIST.forEach(function (s) { BY[s.key] = s; s.live = true; });
    // circle face: a brand mark (live: Instagram, Salam Pay, Torob Pay) on a paper face, or our outline icon on scene glass
    function face(s, cls) { return s.mark ? '<img src="' + s.mark + '" alt="">' : PD.svg(s.icon, cls || ''); }
    function faceBg(s) { return s.mark ? 'var(--pd-mock-bg)' : (s.bg || 'var(--pd-scene-card-glass)'); }
    var shot = PD.q.get('shot') || PD.q.get('mini');
    var sv = document.createElement('div'); sv.className = 'sv'; sv.id = 'sv'; sv.setAttribute('role', 'dialog'); sv.setAttribute('aria-modal', 'true');
    sv.innerHTML = '<div class="sv-bars"></div>' +
      '<div class="sv-head"><span class="avatar" style="width:36px;height:36px"></span><div><b></b><small></small></div><button class="icon-btn" aria-label="بستن"><span>' + PD.svg('x', 'ic-20') + '</span></button></div>' +
      '<div class="sv-media"><span class="sv-load"></span><button class="sv-tap prev" aria-label="قبلی"></button><button class="sv-tap next" aria-label="بعدی"></button></div>' +
      '<div class="sv-cap" aria-live="polite"><h3></h3><p></p></div><a class="btn sv-cta" href="#" hidden></a><div class="sv-pad"></div>';
    document.body.appendChild(sv);
    var $ = function (s) { return sv.querySelector(s); }, bars = $('.sv-bars'), media = $('.sv-media'), cta = $('.sv-cta');
    var cur = null, all = [], i = 0, timer = null, left = DUR, started = 0, frame = null;

    function seen(k) { var l = []; try { l = JSON.parse(PD.flag('story-seen') || '[]'); } catch (e) {} if (k && l.indexOf(k) < 0) { l.push(k); PD.flag('story-seen', JSON.stringify(l)); } return l; }
    function markSeen() { var l = seen(); document.querySelectorAll('.story[data-story]').forEach(function (b) { b.classList.toggle('seen', !shot && l.indexOf(b.dataset.story) >= 0); }); }
    // live slide: the real Parda screenshot scaled to the stage width, moved so the highlight box sits in the middle,
    // the rest dimmed (same idea as live guide_stories.js). No box: the whole screenshot, fitted.
    function place() {
      var sh = media.querySelector('.sv-shot'), s = all[i]; if (!sh || !s || !s.shot) return;
      var W = sh.clientWidth, H = sh.clientHeight, iw = s.size[0], ih = s.size[1], sc = s.box ? W / iw : Math.min(W / iw, H / ih), top = 0, img = sh.querySelector('img'), hole = sh.querySelector('.sv-hole');
      if (s.box) top = Math.max(0, Math.min(ih * sc - H, (s.box[1] + s.box[3] / 2) * sc - H / 2));
      img.style.width = Math.round(iw * sc) + 'px'; img.style.height = Math.round(ih * sc) + 'px';
      img.style.transform = 'translate(' + (-(W - iw * sc) / 2) + 'px,' + (-top) + 'px)';
      if (hole) { var p = 4, x = (W - iw * sc) / 2 + s.box[0] * sc; hole.style.cssText = 'right:auto;left:' + (x - p) + 'px;top:' + (s.box[1] * sc - top - p) + 'px;width:' + (s.box[2] * sc + p * 2) + 'px;height:' + (s.box[3] * sc + p * 2) + 'px'; }
    }
    function fit() { place(); if (!frame) return; var w = media.clientWidth, h = media.clientHeight, s = Math.min(1, (w - 28) / 390); frame.style.height = Math.round((h - 28) / s) + 'px'; frame.style.transform = 'translateX(-50%) scale(' + s + ')'; }
    function tick(ms) { clearTimeout(timer); if (shot) return; left = ms; started = Date.now(); timer = setTimeout(function () { go(i + 1); }, ms); }
    function draw() {
      var s = all[i], art = (ART[cur.key] || [])[i] || ['s-home-01.html', ''];
      bars.innerHTML = all.map(function (_, k) { return '<i class="' + (k < i ? 'on' : k === i ? 'cur' : '') + '"></i>'; }).join('');
      $('.sv-head small').textContent = PD.fa(i + 1) + ' از ' + PD.fa(all.length);
      $('.sv-cap h3').textContent = s.t; $('.sv-cap p').textContent = s.d;
      if (s.cta) { cta.hidden = false; cta.textContent = s.cta[0]; cta.dataset.act = s.cta[1]; cta.setAttribute('href', /^(story:|close|soon)/.test(s.cta[1]) ? '#' : PD.keep(s.cta[1])); } else cta.hidden = true;
      if (/^https?:/.test(s.cta && s.cta[1] || '')) { cta.target = '_blank'; cta.rel = 'noopener'; } else { cta.removeAttribute('target'); cta.removeAttribute('rel'); }
      if (s.end) { cta.innerHTML = PD.svg('send', 'ic-20') + s.cta[0]; $('.sv-cap p').innerHTML = 'به پیج <bdi dir="ltr">' + s.handle + '</bdi> پیام بدین.'; }
      if (frame) { frame.remove(); frame = null; }
      var old = media.querySelector('.sv-shot, .sv-end'); if (old) old.remove();
      if (cur.live) {   // live guide: screenshot slide, or the closing card (live: no auto-close on it)
        var box = document.createElement('div');
        if (s.end) { box.className = 'sv-end'; box.innerHTML = '<span class="ring"><span style="background:' + faceBg(cur) + '">' + face(cur) + '</span></span><b>' + cur.title + '</b>'; }
        else { box.className = 'sv-shot'; box.innerHTML = '<img alt="" decoding="async">' + (s.box ? '<span class="sv-hole"></span>' : ''); var im = box.querySelector('img'); im.alt = s.alt || s.t; im.src = s.shot; var nx = all[i + 1]; if (nx && nx.shot) (new Image()).src = nx.shot; }
        media.insertBefore(box, media.firstChild.nextSibling); place();
        // reading time: the live lines are long, so the bar runs 6–12 s by text length
        var ms = s.end ? 0 : Math.max(6000, Math.min(12000, 4000 + 55 * (s.t.length + s.d.length)));
        sv.style.setProperty('--sv-dur', (ms || 1) + 'ms'); if (ms) tick(ms); else clearTimeout(timer);
        return;
      }
      sv.style.removeProperty('--sv-dur');
      frame = document.createElement('iframe'); frame.className = 'sv-frame'; frame.setAttribute('tabindex', '-1'); frame.setAttribute('aria-hidden', 'true'); frame.setAttribute('title', '');
      frame.src = art[0] + (art[0].indexOf('?') < 0 ? '?' : '&') + 'mini=1&theme=' + PD.theme + '&glass=' + PD.glass + (art[1] ? '&hl=' + encodeURIComponent(art[1]) : '');
      media.insertBefore(frame, media.firstChild.nextSibling); fit(); tick(DUR);
    }
    function go(n) { if (!cur) return; if (n >= all.length) return close(); if (n < 0) n = 0; i = n; draw(); }
    function open(key, at) {
      cur = BY[key]; if (!cur) return PD.soon();
      all = cur.slides.slice(); if (cur.live && END) all.push({ t: END.t, d: END.d, handle: END.handle, cta: END.cta, end: true });
      $('.sv-head b').textContent = cur.title; sv.setAttribute('aria-label', 'آموزش ' + cur.title);
      var av = $('.sv-head .avatar'); av.style.background = faceBg(cur); av.style.color = 'var(--pd-on-scene)'; av.innerHTML = face(cur, 'ic-20');
      sv.classList.add('is-open'); sv.classList.remove('paused'); seen(key); markSeen(); go(at || 0);
      if (!shot) $('.sv-head .icon-btn').focus({ preventScroll: true });
    }
    function close() { clearTimeout(timer); sv.classList.remove('is-open'); if (frame) { frame.remove(); frame = null; } var o = media.querySelector('.sv-shot, .sv-end'); if (o) o.remove(); cur = null; }
    function pause(on) { if (!cur || shot || (all[i] && all[i].end)) return; sv.classList.toggle('paused', on); if (on) { clearTimeout(timer); left = Math.max(300, left - (Date.now() - started)); } else tick(left); }

    $('.sv-tap.next').addEventListener('click', function () { go(i + 1); });
    $('.sv-tap.prev').addEventListener('click', function () { go(i - 1); });
    var hold; media.addEventListener('pointerdown', function () { hold = setTimeout(function () { pause(true); }, 220); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { media.addEventListener(ev, function () { clearTimeout(hold); if (sv.classList.contains('paused')) pause(false); }); });
    $('.sv-head .icon-btn').addEventListener('click', close);
    cta.addEventListener('click', function (e) {
      var a = cta.dataset.act || '';
      if (a === 'close') { e.preventDefault(); close(); } else if (a === 'soon') { e.preventDefault(); close(); PD.soon(); } else if (a.indexOf('story:') === 0) { e.preventDefault(); open(a.slice(6)); }
    });
    document.addEventListener('keydown', function (e) { if (!cur) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') go(i + 1); if (e.key === 'ArrowRight') go(i - 1); });
    document.addEventListener('click', function (e) { var b = e.target.closest('[data-story]'); if (b) { e.preventDefault(); open(b.dataset.story); } });
    window.addEventListener('resize', fit);
    PD.story = { open: open, close: close, list: LIST, mark: markSeen, face: face, faceBg: faceBg };
    markSeen();

    if (PD.q.get('mini')) return;                                   // a mini render never opens a viewer inside itself
    if (PD.q.get('story')) open('connect', +PD.q.get('story') || 0);
    if (PD.q.get('open')) open(PD.q.get('open'), +PD.q.get('at') || 0);
    // intro tour (S-START-02): «شروع کار» opens by itself once, on the first visit to the desk
    if (PD.q.get('tour') || (PD.q.get('first') && !PD.flag('tour-seen'))) { PD.flag('tour-seen', '1'); open('connect'); }   // owner 2026-12-13: the tour = the live «اتصال پیج» guide (parked «start» kept)
  });
})();
