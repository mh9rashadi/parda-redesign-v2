/* «دستیار پردا» panda in the home chat box (v2, 2026-12-14). Owner: the panda leaves the bottom nav; the small STILL panda face inside
   the home chat box «از دستیار بپرس…» (s-home-01 .hb-field) becomes the live kit v3 «orb» and takes over everything the nav panda did
   (mascot/assistant.js, now unused because the nav has no panda): idle life, greeting, attention, night sleep, box roll,
   scroll tilt + hop, tap.
   2026-12-15 (owner): NO vertical travel any more (it looked bad): the edge «roll» (down the screen edge + «سلام! 👋») and the
   «peek» (off the edge, in at mid height, back from above) are removed with their scheduler, wall tips and ?wall=roll|peek.
   The panda only moves sideways inside the box (box roll) and in place (small hops, wave, cheer, think, spin, giggle). Needs app.js (PD), parda-mascot.js (PardaMascot), ai-data.js (PDAI). Styles: mascot/chat-panda.css.

   PD.chatPanda(mini, host, { page: 'home' | 'list' | 'chat', badge: true, notif: true })   mini = the PardaMascot, host = its slot
   home: greeting + attention like the nav panda (bounces while unread notifications are unseen), orange unread badge.
   2026-12-15 (owner): the seller has NO chat history (s-ai-01 removed) and voice is the main way to talk (the box mic).
   The panda is NOT a button any more: a tap opens nothing, it plays one playful reaction (see 7). Notifications live ONLY in
   a speech bubble above the panda (opt.notif, see 9); the badge counts the ones left.
   What it does (ported from assistant.js, re-aimed at the top-right header in RTL):
   1. Idle: eyes follow the finger (kit), blink (kit), one calm act every 6–12 s (blink / jump / think / wave).
   2. Greeting, first visit of the session: wave + tip «سلام! من پاندای پردام 👋» (notifications come after it, in the bubble).
      2026-12-15 tour QA (T11): one name («پاندای پردا», as in the tour) and no greeting in a visit where a tour chapter starts.
   3. Attention: while there are unread notification threads, the first ~20 s of a visit it keeps bouncing (jump / cheer / wave).
   4. Night (23:00–06:00 or ?ai=sleep): sleeps with Zz until tapped; unread notifications keep it awake.
   5. Box roll (home only, owner 2026-12-14; the only travelling act, horizontal, its own ~15 s cadence):
      box = rolls inside the chat box to the photo button, bumps it, rolls back (rotating hint hidden meanwhile);
        2026-12-15 owner: the box panda sits on the LEFT of the box now and the photo button is gone: it rolls RIGHTWARDS across the
        text to the mic (right edge), bumps it lightly and rolls back. (Edge roll / peek removed 2026-12-15, see above.)
      Never while the chat is busy (panda thinking / talking), while typing, with a sheet open, in a hidden tab, or asleep.
   6. Scroll: tilts with the scroll speed, hops when the scroll stops.
   7. Tap (2026-12-15 owner, a toy, not a button): asleep -> wakes up first. Otherwise ONE reaction, never the same twice in a row:
      the mic tip «برای حرف زدن با من، میکروفون رو بزن و بگو 🎙️» + the mic pulses with a small arrow (first tap of the session,
      then every 2nd–3rd tap), box roll (changes the hint), jump / cheer / wave / spin / giggle with a short funny line.
      Nothing while a big act runs, while held by the tour or while text is typed in the box; reduced motion = the mic tip only.
   8. hold(on) (2026-12-14, onboarding tour): stops every act and loop (box roll, life loop, scroll tilt/hop, greeting)
      and keeps mini.busy set, so the tour (onboarding/tour.js) can fly its own panda out of this slot; hold(false) gives the life back.
   9. Notification bubble (opt.notif, 2026-12-15 owner): PDAI.notifs() (ai-data.js, stage-aware, most urgent first), one at a time,
      in a comic speech bubble above the panda (tail to the panda, white card, ink text, 16px gutters). It shows after the greeting,
      stays 8 s and comes back every 45 s while items remain; never during the tour (html.tr-on), a sheet, a story, typing, a panda
      act/tip, or with the panda off screen. Tap = marks it read and opens the REAL page (PD.from, so back returns home);
      2026-12-16 (owner): on s-home-01 the tap opens the chat popup instead, the notification goes into the thread and the assistant
      answers with guidance + the action (ai/chat-popup.js PDChat.notif); never while the popup is open, 8 s calm after it closes;
      owner correction 2026-12-16: the tap does NOT mark it read (it stays until its problem is solved, ai-data.js solved()), and
      a panda tap while the bubble shows = the bubble tap (playful reactions only without a bubble);
      x = hidden for this session (sessionStorage pd-nb-x; REMOVED 2026-12-18, see 11). The badge = items left.
   10. 2026-12-15 QA issue 2 (owner: one automatic surface at a time, calm pacing): the greeting and the bubble go through the page
      coordinator PD.slot (plans/plan-moments.js): tour > plan moment > greeting > bubble, one visible at a time, 8 s calm gap after
      the last one closed, greeting skipped in a visit with a plan moment, nothing while the chat popup is open. Own rules unchanged.
   11. 2026-12-18 (owner, strict): while ANY notification is unsolved the bubble is ALWAYS on: no timeout, no fade-out, no «×»
      (the only way out is solving it, ai-data.js solved()), never replaced by playful chatter. Owner decision 2026-12-18 (2):
      one automatic thing at a time again: while any item is unsolved the bubble HOLDS PD.slot ('nb', taken at once, even before
      it shows), so plan moments (plans/plan-moments.js, own give-up timers kept) and the one-time greeting WAIT; the slot is given
      back when the last item is solved (then the usual 8 s calm gap). The tour is not gated by it. It steps aside only while the onboarding tour or the chat popup holds
      the panda (hold(): the tour flies its own panda, the popup covers the page) and is back as soon as they let go.
      2+ unsolved = the same bubble swaps between them every 8 s (ROT, a short fade of its content), forever, in notifs() order;
      a tap on the bubble or the panda acts on the one shown now; a solved one drops out at once (the next takes its place);
      none left = the bubble goes. Meanwhile the panda is never a toy: no tap reactions, no idle acts, no box roll, no scroll hop,
      no mic rings. It only calls for the bubble (attention moves, ATT below): urgency per type in ai-data.js (URGENCY:
      first / orders = urgent, stock = gentle). Owner decision 2026-12-18 (1): the strength = the MOST urgent unsolved item in the
      queue, not the one shown (urgent moves go on while the bubble shows low stock); gentle only when every item is gentle. Urgent = every 5 s a crouch-and-spring up
      toward the bubble with a wiggle, eyes on the bubble, and the bubble nudges; gentle = every 10 s a soft lean and a glance up,
      the bubble breathes once. Between calls the eyes come back to the seller. Paused in a hidden tab, under a sheet / story /
      the popup. Reduced motion: no moves, the bubble's halo pulses calmly (CSS). All solved = the playful panda is back.
   Reduced motion: only the still panda (the bubble stays, calm halo pulse). ?shot: still panda, no bubble. */
(function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  PD.chatPanda = function (mini, host, opt) {
    opt = opt || {};
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var still = reduce || !!PD.q.get('shot');
    var onNav = opt.page === 'nav';
    var onList = opt.page === 'list' || opt.page === 'home', onHome = opt.page === 'home';
    var clickEl = opt.btn || host;
    var AI = window.PDAI || { badge: function () { return 0; }, firstSay: function () { return ''; }, list: function () { return []; } };
    var sess = function (k, v) { try { if (v === undefined) return sessionStorage.getItem('pd-' + k); sessionStorage.setItem('pd-' + k, v); } catch (e) { return null; } };
    // 2026-12-15 QA issue 2: the page coordinator of automatic surfaces (plans/plan-moments.js); looked up lazily, absent = free
    var SL = function () { return PD.slot || null; }, slotFree = function (w) { return !SL() || SL().free(w); };
    var h = new Date().getHours();
    var night = PD.q.get('ai') === 'sleep' || (!PD.q.get('ai') && (h >= 23 || h < 6));
    if (AI.badge()) night = false;
    host.classList.add('cp-host');
    // owner 2026-12-14: while the panda acts, the box's rotating hint does not turn (home-box.js checks .cp-acting / .cp-wall)
    var play0 = mini.play.bind(mini);
    mini.play = function (n) { host.classList.add('cp-acting'); var pr = Promise.resolve(play0(n)); pr.then(function () { host.classList.remove('cp-acting'); }, function () { host.classList.remove('cp-acting'); }); return pr; };
    // 2026-12-15 owner: notifications = the bubble's queue; the badge shows how many are left.
    // 2026-12-18 owner: no «×» any more (an old sessionStorage pd-nb-x is ignored): an item leaves the queue only when it is solved
    function nbQueue() { if (!opt.notif || !AI.notifs) return []; return AI.notifs(); }
    function hasN() { return !!opt.notif && nbQueue().length > 0; }
    function cnt() { return opt.notif ? nbQueue().length : AI.badge(); }
    function unseen() { return cnt() > 0 && !sess('nb-seen'); }
    // a toy on home/list (owner 2026-12-15); on nav tabs the parent <button id="nav-ai"> is the accessible control
    var LABEL = 'پاندای دستیار؛ برای صحبت میکروفون را بزنید', bd = null;
    if (!onNav) { host.removeAttribute('aria-hidden'); host.removeAttribute('tabindex'); host.setAttribute('role', 'img'); }
    /* 2026-12-18 final review (#52): «during the celebration» = the confetti is there AND (the tour runs, or its «won» chapter is not done yet).
       The confetti stays in the page, so after the celebration the badge never came back until a reload. */
    function celebrating() {
      if (!document.querySelector('#maze .mz-conf')) return false;
      if (document.documentElement.classList.contains('tr-on')) return true;
      var t = PD.tour && PD.tour.state ? PD.tour.state() : null; if (!t) return true;   // the tour engine is not loaded yet: it decides first
      return !t.off && (t.done || []).indexOf('won') < 0;
    }
    function updateLabel(n) {
      var c = n === undefined ? cnt() : n;
      if (onNav) { clickEl.setAttribute('aria-label', 'دستیار پردا' + (opt.badge && c ? '؛ ' + PD.fa(c) + ' اعلان تازه' : '') + (pandaLocked() ? ' (ویژهٔ پلن پرو)' : '')); return; }
      if (pandaLocked() && hasN()) clickEl.setAttribute('aria-label', 'پاندای دستیار؛ ' + (opt.badge && c ? PD.fa(c) + ' اعلان تازه؛ ' : '') + 'برای دیدن جزئیات بزنید');
      else if (pandaLocked()) clickEl.setAttribute('aria-label', 'دستیار فروشنده (ویژهٔ پلن پرو)؛ برای دیدن پلن‌ها بزنید');
      else clickEl.setAttribute('aria-label', LABEL + (opt.badge && c ? '؛ ' + PD.fa(c) + ' اعلان تازه' : ''));
    }
    function setCount(n) {
      if (celebrating()) n = 0;                                                     // Q35: no pending badge during the one-time celebration
      if (opt.badge) {
        if (n && !bd) { bd = document.createElement('span'); bd.className = 'cp-count'; bd.setAttribute('aria-hidden', 'true'); host.appendChild(bd); }
        if (bd) { if (n) bd.textContent = PD.fa(n); else { bd.remove(); bd = null; } }
      }
      updateLabel(n);
    }
    setCount(cnt());
    // 2026-12-28 (owner, sample 3): lock below home/nav panda when NOT in trial and WITHOUT Pro plan.
    function pandaLocked() {
      if ((opt.page !== 'home' && opt.page !== 'nav') || !window.PD || !PD.plan) return false;
      return !PD.plan.hasProAccess();
    }
    var lk = null;
    function syncLock() {
      var on = pandaLocked();
      if (on && !lk) {
        lk = document.createElement('span'); lk.className = 'cp-lock'; lk.setAttribute('aria-hidden', 'true');
        lk.innerHTML = '<svg viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
        host.appendChild(lk);
      } else if (!on && lk) { lk.remove(); lk = null; setCount(cnt()); return; }
      updateLabel();
    }
    syncLock();
    // plans/plan-moments.js loads dynamically after pd-ready; re-check so lock matches live trial/plan state
    document.addEventListener('pd-plan-ready', syncLock);

    /* ---- speech tip under the panda (the header is at the top, so the tip opens downwards) ---- */
    var tip = document.createElement('div'); tip.className = 'cp-tip'; tip.setAttribute('role', 'status'); document.body.appendChild(tip);
    var tipT, tipGo = null;
    // 2026-12-15: the slot can sit on the left (home box) or the right (chat headers); the tips open from the panda's side
    function onLeft() { var r = host.getBoundingClientRect(); return r.left + r.width / 2 < innerWidth / 2; }
    function place() {
      var r = host.getBoundingClientRect(), L = onLeft(); tip.classList.toggle('cp-l', L); tip.style.top = (r.bottom + 8) + 'px';
      if (L) { tip.style.right = 'auto'; tip.style.left = Math.max(8, r.left - 4) + 'px'; } else { tip.style.left = 'auto'; tip.style.right = Math.max(8, innerWidth - r.right - 4) + 'px'; }
    }
    function say(text, ms, go) {
      clearTimeout(tipT); place(); tip.textContent = text; tipGo = go || null; tip.classList.toggle('go', !!go); tip.classList.add('show');
      mini.P.classList.add('talk'); setTimeout(function () { mini.P.classList.remove('talk'); }, 1400);
      tipT = setTimeout(function () { tip.classList.remove('show'); }, ms || 3200);
    }
    tip.addEventListener('click', function () { tip.classList.remove('show'); if (tipGo) location.href = PD.keep(tipGo); });
    addEventListener('scroll', function () { if (tip.classList.contains('show')) place(); }, { passive: true });

    function busy() { return held || mini.busy || mini.P.classList.contains('think') || mini.P.classList.contains('talk') || wallBusy; }
    function typing() { var x = document.activeElement; return !!x && /^(INPUT|TEXTAREA|SELECT)$/.test(x.tagName); }

    /* ---- night ---- */
    function wake() { if (mini.P.classList.contains('sleep')) { mini.P.classList.remove('sleep'); night = false; return true; } return false; }
    if (night && !still) mini.P.classList.add('sleep');

    /* ---- tap (2026-12-15 owner): a toy, not a button. No page, no sheet: one playful reaction per tap, never the same twice
       in a row. The mic tip comes on the first tap of the session and then every 2nd–3rd tap (voice is the main way to talk). ---- */
    var field = host.closest('.hb-field');
    var LINES = ['دارم گوش می‌دم 👂', 'بپرس، جواب می‌دم.', 'بدون تأیید تو دست به چیزی نمی‌زنم.'], li = 0;   // a panda without the box (no toy reactions)
    var FUN = { jump: 'من اینجام!', cheer: 'هورا! بریم بفروشیم 🎉', wave: 'سلام سلام! 👋', spin: 'وای، سرم گیج رفت! 😵', giggle: 'قلقلکم نده! 😄', roll: '' };
    var lastTap = '', sinceMic = 0, micGap = 0, tapQ = false;
    function micTip() {
      say('برای حرف زدن با من، میکروفون رو بزن و بگو 🎙️', 3800);
      var mic = field && field.querySelector('[data-hb-mic]');
      if (mic && mic.offsetWidth) {   // the mic pulses and a small arrow nudges toward it (CSS .cp-mic-hint)
        mic.classList.remove('cp-mic-hint'); void mic.offsetWidth; mic.classList.add('cp-mic-hint');
        clearTimeout(mic._cpT); mic._cpT = setTimeout(function () { mic.classList.remove('cp-mic-hint'); }, 3800);
      }
      if (!still) mini.play('wave');
    }
    function fun(k) {
      if (k === 'roll') return wall('box');   // rolls across the box to the mic and back; the hint changes on the way
      say(FUN[k], 2200);
      if (k === 'spin') {
        host.classList.add('cp-acting'); var ro = roller();
        if (ro) ro.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(' + (onLeft() ? 360 : -360) + 'deg)' }], { duration: 750, easing: 'cubic-bezier(.4,0,.3,1)' });
        host.animate([{ transform: 'none' }, { offset: .45, transform: 'translateY(-14px)' }, { transform: 'none' }], { duration: 750, easing: 'ease-in-out' })
          .finished.then(function () { host.classList.remove('cp-acting'); }, function () { host.classList.remove('cp-acting'); });
        return;
      }
      if (k === 'giggle') {
        host.classList.add('cp-acting');
        host.animate([{ transform: 'none' }, { transform: 'scale(1.12,.86)' }, { transform: 'scale(.94,1.06) rotate(-6deg)' }, { transform: 'scale(1.06,.94) rotate(6deg)' },
          { transform: 'scale(.97,1.03) rotate(-4deg)' }, { transform: 'none' }], { duration: 700, easing: 'ease-in-out' })
          .finished.then(function () { host.classList.remove('cp-acting'); mini.play('blink'); }, function () { host.classList.remove('cp-acting'); });
        return;
      }
      mini.play(k);   // jump · cheer · wave (kit acts)
    }
    function tap() {
      if (wallBusy || held || host.classList.contains('cp-flying')) return;
      if (onNav) {
        wake();
        if (hasN()) { host.dataset.react = 'notif'; openNotif(nbQueue()[0]); return; }
        if (window.PDChat && PDChat.open) { host.dataset.react = 'chat'; PDChat.open({}); return; }
        return;
      }
      // 2026-12-16 owner: while a notification bubble shows, the panda tap = the bubble tap (chat popup + that notification, incl. locked escape hatch)
      // 2026-12-18 owner: while ANY notification is unsolved the panda is never a toy; the tap acts on the one shown now
      if (hasN()) {
        if (nbCur && nbGoFn) { host.dataset.react = 'notif'; nbGoFn(); }
        else host.dataset.react = 'none';
        return;
      }
      if (pandaLocked()) { location.href = PD.from('s-plans-01.html?plan=pro'); return; }
      if (wake()) { say('بیدارم! 😊', 1800); return; }
      if (!field) { if (still || busy()) return; mini.play('wave'); say(LINES[li++ % LINES.length], 2400); return; }
      var inp = field.querySelector('input'); if (inp && inp.value.trim()) return;   // the seller is writing in the box
      if (mini.busy || host.classList.contains('cp-acting')) {   // one reaction at a time: a tap during a short idle act waits for it (max 1.5 s)
        // Q60: a tap that waited too long still reacts (a short line), it is never dropped
        if (!tapQ) { tapQ = true; var t0 = Date.now(); (function retry() { if (!mini.busy && !host.classList.contains('cp-acting')) { tapQ = false; tap(); } else if (Date.now() - t0 < 1500) setTimeout(retry, 120); else { tapQ = false; lastTap = 'jump'; host.dataset.react = 'jump'; say(FUN.jump, 1800); } })(); }
        else { host.dataset.react = 'queued'; }
        return;
      }
      var first = !sess('cp-tapped'); sess('cp-tapped', '1');
      if (first || still || sinceMic >= micGap) { sinceMic = 0; micGap = 1 + Math.round(Math.random()); lastTap = 'mic'; host.dataset.react = 'mic'; return micTip(); }
      var ks = Object.keys(FUN).filter(function (k) { return k !== lastTap && !(k === 'roll' && nbCur); });   // no roll under an open bubble
      var k = ks[Math.floor(Math.random() * ks.length)]; lastTap = k; sinceMic++; host.dataset.react = k; fun(k);   // data-react: last reaction (QA)
    }
    clickEl.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); tap(); });
    var held = false;
    function hold(on) { held = !!on; mini.busy = held; host.classList.toggle('cp-held', held); if (held) { tip.classList.remove('show'); nbHide(); } }

    /* ---- notifications: bubble ONLY on Home (opt.notif && !onNav); on bottom-nav tabs only panda + badge + lock ---- */
    var nb = null, nbGoFn = null, nbCur = null, nbK = 0, nbAt = 0, nbN = -1, nbCel = null, nbSwapT = 0, nbFirst = Date.now() + (still ? 600 : 1200);
    var ROT = 8000;   // 2026-12-18 owner: 2+ unsolved notifications swap in the same bubble every 8 s
    var html = document.documentElement;
    function urgOf(it) { return (it && it.urg) || (AI.urgency ? AI.urgency(it && it.id) : 'gentle'); }
    // owner decision 2026-12-18 (1): the attention strength = the most urgent unsolved item in the queue
    function urgQ(q) { return (q || nbQueue()).some(function (x) { return urgOf(x) === 'urgent'; }) ? 'urgent' : 'gentle'; }
    // owner decision 2026-12-18 (2): while any item is unsolved the bubble holds the shared slot, so plan moments and the greeting wait
    function nbSlot(on) { var S = SL(); if (!S) return; if (on && !S.holding('nb')) S.take('nb'); else if (!on && S.holding('nb')) S.give('nb'); }
    function openNotif(it) {
      if (!it) return;
      if (window.PDChat && PDChat.notif) { PDChat.notif(it); return; }
      location.href = PD.from(it.go);
    }
    function nbPlace() {
      if (!nb) return;
      var r = host.getBoundingClientRect(), L = onLeft();
      nb.style.maxWidth = Math.min(innerWidth - 32, 358) + 'px';
      if (L) { nb.style.left = '16px'; nb.style.right = 'auto'; } else { nb.style.right = '16px'; nb.style.left = 'auto'; }
      nb.style.top = Math.round(r.top + scrollY - nb.offsetHeight - 12) + 'px';
      if (onHome) html.style.setProperty('--cp-nb-gap', Math.max(8, Math.round(nb.offsetHeight - 6)) + 'px');
      var b = nb.getBoundingClientRect(), tx = r.left + r.width / 2 - b.left;
      nb.style.setProperty('--tx', Math.round(Math.max(22, Math.min(b.width - 22, tx))) + 'px');
    }
    function nbFill(it) {
      nbCur = it; nb.dataset.id = it.id; nb.dataset.urg = urgOf(it);
      nb.querySelector('.cp-nb-t').textContent = it.line;
      var a = nb.querySelector('.cp-nb-a'); a.textContent = it.cta; a.insertAdjacentHTML('beforeend', PD.svg('chev', 'ic-16'));
      nb.querySelector('.cp-nb-go').setAttribute('aria-label', it.line + '، ' + (window.PDChat && PDChat.notif ? 'از دستیار بپرس' : it.cta));
    }
    function nbTalk() { if (!still) { mini.P.classList.add('talk'); setTimeout(function () { mini.P.classList.remove('talk'); }, 1400); } }
    function nbShow(it) {
      nbFill(it); nbAt = Date.now(); nb.setAttribute('aria-live', 'polite');
      nb.hidden = false; if (onHome) html.classList.add('cp-nb-on'); nbPlace(); void nb.offsetWidth; nb.classList.add('show');
      sess('nb-seen', '1'); nbTalk(); attnKick();
    }
    // the next notification in the SAME bubble: its content fades out and in (no transform with reduced motion), the bubble stays
    function nbSwap(it) {
      nbAt = Date.now(); nb.setAttribute('aria-live', 'off');   // a rotation every 8 s is not re-announced (the label still updates)
      clearTimeout(nbSwapT); nb.classList.add('cp-nb-swap');
      nbSwapT = setTimeout(function () { if (!nbCur) return; nbFill(it); nbPlace(); nb.classList.remove('cp-nb-swap'); nbTalk(); attnKick(); }, 220);
    }
    function nbHide() {
      if (!nb || !nbCur) return; nbCur = null; clearTimeout(nbSwapT); nb.classList.remove('show', 'cp-nb-swap');
      if (onHome) html.classList.remove('cp-nb-on');
      setTimeout(function () { if (!nbCur) nb.hidden = true; }, 240);
    }
    function syncNotif() {
      var q = nbQueue(), cel = celebrating();
      if (q.length !== nbN || cel !== nbCel) {
        var was = nbN;
        nbN = q.length; nbCel = cel;
        setCount(q.length);
        host.classList.toggle('cp-attn', q.length > 0);
        host.classList.toggle('cp-notif', q.length > 0);
        if (!nb && q.length > 0 && was <= 0) attnKick();
      }
      if (!nb) return;
      nbSlot(q.length > 0);                                                      // decision (2): held while unsolved, given back when all are solved
      if (!q.length) { if (nbCur) nbHide(); return; }                           // all solved: the bubble goes, the toy is back
      // only the tour / the chat popup / flight take the panda away, and the first moment of the visit; nothing else hides it
      if (held || html.classList.contains('tr-on') || host.classList.contains('cp-flying') || Date.now() < nbFirst) { if (nbCur) nbHide(); return; }
      if (!nbCur) { nbK = nbK % q.length; nbShow(q[nbK]); return; }
      var i = q.map(function (x) { return x.id; }).indexOf(nbCur.id);
      if (i < 0) { nbK = nbK % q.length; nbSwap(q[nbK]); return; }               // solved: it drops out, the next takes its place
      nbK = i;
      if (q.length > 1 && Date.now() - nbAt >= ROT && !nb.classList.contains('cp-nb-swap')) { nbK = (i + 1) % q.length; nbSwap(nbK < q.length ? q[nbK] : q[0]); return; }
      nbPlace();
    }
    if (opt.notif && !onNav && !PD.q.get('shot')) {
      nb = document.createElement('div'); nb.className = 'cp-nb'; nb.setAttribute('role', 'status'); nb.hidden = true;
      // 2026-12-18 owner: no «×» close button (a notification leaves only when its problem is solved)
      nb.innerHTML = '<button type="button" class="cp-nb-go"><span class="cp-nb-dot" aria-hidden="true"></span><span class="cp-nb-t"></span><span class="cp-nb-a"></span></button>' +
        '<i class="cp-nb-tail" aria-hidden="true"></i>';
      document.body.appendChild(nb);
      if (nbQueue().length) nbSlot(true);   // at once, before any plan moment can take the slot (the bubble itself shows ~1.2 s later)
      nb.querySelector('.cp-nb-go').addEventListener('click', nbGoFn = function () {
        var it = nbCur; if (!it) return; nbAt = Date.now();
        openNotif(it);
      });
      setInterval(syncNotif, 400);
      addEventListener('pageshow', function (e) { if (e.persisted) { nbN = -1; syncNotif(); } });   // back from the real page (bfcache): re-read facts
    } else if (opt.notif) {
      syncNotif();
      setInterval(syncNotif, 400);
      addEventListener('pageshow', function (e) { if (e.persisted) { nbN = -1; syncNotif(); } });   // back from the real page (bfcache): re-read facts
    }

    /* ---- attention moves: on Home calls for the bubble (2026-12-18 comment 11); on bottom-nav tabs calls toward its orange badge ---- */
    var ATT = { urgent: nb ? 5000 : 5200, gentle: 10000 }, attnNext = 0, attnN = 0;
    function attnKick() { attnNext = Date.now() + 700; }   // a call right after the bubble shows / swaps
    function lookUser() { var r = mini.P.getBoundingClientRect(); mini.lookAt(r.left + r.width / 2, r.top + r.height * .37); }   // eyes centred = on the seller
    function attention(u) {
      attnN++; host.dataset.attn = u; host.dataset.attnN = attnN;   // QA hooks: last call + how many
      if (reduce || still) return;
      var sd = onLeft() ? 1 : -1, up = u === 'urgent';
      if (nb) {
        var b = nb.getBoundingClientRect(); mini.lookAt(b.left + b.width / 2, b.top + b.height / 2);   // eyes up at the bubble
        var kfb = up ? [
          { transform: 'none' },
          { offset: .14, transform: 'translateY(3px) scale(1.1,.88)' },
          { offset: .36, transform: 'translateY(-18px) rotate(' + 8 * sd + 'deg) scale(.94,1.07)' },
          { offset: .5, transform: 'translateY(-12px) rotate(' + -5 * sd + 'deg)' },
          { offset: .64, transform: 'translateY(-15px) rotate(' + 7 * sd + 'deg)' },
          { offset: .84, transform: 'translateY(2px) scale(1.07,.93)' },
          { transform: 'none' }
        ] : [
          { transform: 'none' },
          { offset: .35, transform: 'translateY(-4px) rotate(' + 5 * sd + 'deg)' },
          { offset: .7, transform: 'translateY(-4px) rotate(' + 5 * sd + 'deg)' },
          { transform: 'none' }
        ];
        host.classList.add('cp-acting');
        var doneb = function () { host.classList.remove('cp-acting'); setTimeout(lookUser, 700); };
        host.animate(kfb, { duration: up ? 1150 : 1500, easing: 'ease-in-out' }).finished.then(doneb, doneb);
        // the bubble answers the call: urgent = a quick nudge + wiggle, gentle = one soft breath
        nb.animate(up ? [
          { transform: 'none' }, { offset: .3, transform: 'translateY(-5px) scale(1.05)' }, { offset: .5, transform: 'translateY(-3px) rotate(-1.6deg) scale(1.04)' },
          { offset: .7, transform: 'translateY(-3px) rotate(1.6deg) scale(1.03)' }, { transform: 'none' }
        ] : [
          { transform: 'none' }, { offset: .5, transform: 'scale(1.025)' }, { transform: 'none' }
        ], { duration: up ? 900 : 1500, delay: up ? 320 : 250, easing: 'ease-in-out' });
        return;
      }
      var r = host.getBoundingClientRect(); mini.lookAt(r.left + r.width / 2, r.top - 12);
      var kf = up ? [
        { transform: 'none' },
        { offset: .18, transform: 'translateY(3px) scale(1.08,.9)' },
        { offset: .42, transform: 'translateY(-12px) rotate(' + 6 * sd + 'deg) scale(.96,1.06)' },
        { offset: .68, transform: 'translateY(2px) scale(1.05,.95)' },
        { transform: 'none' }
      ] : [
        { transform: 'none' },
        { offset: .45, transform: 'translateY(-4px) rotate(' + 4 * sd + 'deg)' },
        { transform: 'none' }
      ];
      host.classList.add('cp-acting');
      var done = function () { host.classList.remove('cp-acting'); setTimeout(lookUser, 700); };
      host.animate(kf, { duration: up ? 760 : 1000, easing: 'ease-in-out' }).finished.then(done, done);
    }
    if (nb) setInterval(function () {
      if (!nbCur || !nb.classList.contains('show') || Date.now() < attnNext) return;
      if (document.hidden || held || html.classList.contains('cx-open') || document.querySelector('.sheet.is-open, .gs-view:not([hidden])') ||
        wallBusy || mini.busy || host.classList.contains('cp-acting') || host.classList.contains('cp-flying') || nb.classList.contains('cp-nb-swap')) { attnNext = Date.now() + 800; return; }
      var u = urgQ(); attnNext = Date.now() + ATT[u]; attention(u);   // decision (1): the most urgent item in the queue
    }, 250);
    else if (opt.notif && !still) setInterval(function () {
      if (!hasN() || Date.now() < attnNext) return;
      if (document.hidden || held || html.classList.contains('cx-open') || document.querySelector('.sheet.is-open, .gs-view:not([hidden])') ||
        wallBusy || mini.busy || host.classList.contains('cp-acting') || host.classList.contains('cp-flying')) { attnNext = Date.now() + 800; return; }
      var u = urgQ(); attnNext = Date.now() + ATT[u]; attention(u);
    }, 250);

    /* ---- mic attention by itself (2026-12-15 owner): about every 30 s in idle the mic sends out the same soft rings as the tap tip
       (CSS .cp-mic-idle, 2 short rings, no arrow, no text). Skipped while typing / the field is focused, held by the tour, a sheet,
       story or the notification bubble shows, in a hidden tab; on a panda act or tip it retries ~4 s later. Reduced motion: never. ---- */
    if (field && !still) (function () {
      var next = Date.now() + 30000;
      setInterval(function () {
        if (Date.now() < next) return;
        var mic = field.querySelector('[data-hb-mic]'), inp = field.querySelector('input');
        if (!mic || !mic.offsetWidth || held || document.hidden || typing() || (inp && inp.value.trim()) || nbCur || hasN() ||
          html.classList.contains('tr-on') || html.classList.contains('gs-open') || document.querySelector('.sheet.is-open, .gs-view:not([hidden])')) { next = Date.now() + 4000; return; }
        if (mini.busy || wallBusy || host.classList.contains('cp-acting') || tip.classList.contains('show') || mic.classList.contains('cp-mic-hint')) { next = Date.now() + 4000; return; }
        mic.classList.remove('cp-mic-idle'); void mic.offsetWidth; mic.classList.add('cp-mic-idle');
        setTimeout(function () { mic.classList.remove('cp-mic-idle'); }, 2600);
        next = Date.now() + 28000 + Math.random() * 4000;
      }, 1000);
    })();
    if (still) return { say: say, hold: hold, sync: function () { syncNotif(); syncLock(); } };

    /* ---- greeting (list page, once per session) ---- */
    (async function greet() {
      // Q35: the self-introduction comes once per seller (localStorage, cleared with ?reset / a new sign-up), never over the celebration
      var hiOnce = function () { try { return localStorage.getItem('pd-cp-hi'); } catch (e) { return null; } };
      if (!onList || night || held || sess('cp-hi') || hiOnce() || document.querySelector('#maze .mz-conf')) return;
      // owner decision 2026-12-18 (2): never while a notification is unsolved; it waits on this page and may come once all are solved
      while (hasN()) await wait(1000);
      sess('cp-hi', '1');
      await wait(900);
      for (var gk = 0; gk < 10 && !(PD.tour && PD.tour.visit); gk++) await wait(150);   // the tour engine decides first (T11)
      if (held || html.classList.contains('tr-on') || (PD.tour && PD.tour.visit && PD.tour.visit())) return;
      // QA issue 2: skipped in a visit with a plan moment; otherwise it waits (max 12 s) for a free shared slot, then holds it
      if (SL() && SL().planned()) return;
      if (SL()) SL().want('greet');
      for (var gw = 0; gw < 48 && (held || mini.busy || !slotFree('greet')); gw++) await wait(250);
      if (held || !slotFree('greet') || (SL() && SL().planned())) { if (SL()) SL().want('greet', false); return; }
      if (SL()) SL().take('greet');
      try { localStorage.setItem('pd-cp-hi', '1'); } catch (e) {}
      say('سلام! من پاندای پردام 👋', 2300); setTimeout(function () { if (SL()) SL().give('greet'); }, 2500);
      if (!hasN()) await mini.play('wave');   // 2026-12-15: no thread link; notifications follow in the bubble. 2026-12-18: no wave while one is unsolved (line only)
    })();

    /* ---- box roll (2026-12-15 owner: the only travelling act, sideways inside the box; edge roll / peek removed) ---- */
    var wallBusy = false, lastAct = 0, wallAbort = false;
    function W(x, y, extra) { return 'translate(' + x + 'px,' + y + 'px)' + (extra ? ' ' + extra : ''); }
    function A(el, kf, ms, ease) { if (wallAbort) return Promise.reject(new Error('stop')); return el.animate(kf, { duration: ms, easing: ease || 'ease-in-out', fill: 'forwards' }).finished; }
    function roller() { return mini.root.querySelector('.pm-roller'); }
    async function wall(kind) {
      if (kind !== 'box') return;   // 2026-12-15 owner: no vertical acts (edge roll / peek removed)
      var hs = null, HB = null, nextT = null;
      wallAbort = false; wallBusy = true; mini.busy = true; host.classList.add('cp-wall'); tip.classList.remove('show');
      // sd = +1: slot on the right; -1: slot on the left (home box, 2026-12-15), everything mirrored
      var r = mini.root.getBoundingClientRect(), sd = onLeft() ? -1 : 1, ro = roller();
      try {
        {   // owner 2026-12-14: roll INSIDE the chat box to the far button, bump it, roll back
          // 2026-12-15 owner: panda on the left, photo button removed: the far button is the mic on the right edge (send while it shows)
          var field = host.closest('.hb-field'), ph = field && ([].filter.call(field.querySelectorAll('[data-hb-mic], .hb-btn.go, [data-hb-photo]'), function (b) { return b.offsetWidth; })[0]);
          if (!ph) throw new Error('no box');
          var pr = ph.getBoundingClientRect(), bx = sd < 0 ? Math.max(0, pr.left - 4 - r.right) : Math.min(0, pr.right + 4 - r.left), turns = bx / (Math.PI * r.width) * 360;
          field.classList.add('cp-rolling');
          // owner 2026-12-14: the hint text changes under the panda: rolling out it wipes the old hint away, rolling back it reveals the next
          var HB = PD.hbHint, hs = HB && HB.can() ? HB.el() : null, nextT = hs ? HB.next() : null;
          // the wipe edge follows the panda: rolling left it eats the hint from the right, rolling right (left slot) from the left
          var ins = function (v) { return sd < 0 ? 'inset(0 0 0 ' + v + ')' : 'inset(0 ' + v + ' 0 0)'; };
          var wipe = function (from, to, ms, ease) { if (hs) hs.animate([{ clipPath: ins(from) }, { clipPath: ins(to) }], { duration: ms, easing: ease, fill: 'forwards' }); };
          await A(host, [{ transform: 'none' }, { transform: 'scale(1.06,.92)' }, { transform: 'none' }], 200, 'ease-out');
          ro.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(' + turns + 'deg)' }], { duration: 1300, easing: 'cubic-bezier(.45,0,.3,1)' });
          wipe('0%', '100%', 1300, 'cubic-bezier(.45,0,.3,1)');
          await A(host, [{ transform: 'none' }, { transform: W(bx, 0) }], 1300, 'cubic-bezier(.45,0,.3,1)');
          if (hs && nextT) { HB.set(nextT); nextT = null; }
          ph.animate([{ transform: 'none' }, { transform: 'translateX(' + (-4 * sd) + 'px) rotate(' + (-8 * sd) + 'deg)' }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
          await A(host, [{ transform: W(bx, 0) }, { transform: W(bx + 3 * sd, 0, 'scale(.9,1.08)') }, { transform: W(bx, 0) }], 240, 'ease-out');
          mini.busy = false; await mini.play('blink'); mini.busy = true;
          ro.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(' + (-turns) + 'deg)' }], { duration: 1100, easing: 'cubic-bezier(.5,0,.5,1)' });
          wipe('100%', '0%', 1100, 'cubic-bezier(.5,0,.5,1)');
          await A(host, [{ transform: W(bx, 0) }, { transform: 'none' }], 1100, 'cubic-bezier(.5,0,.5,1)');
          await A(host, [{ transform: 'none' }, { transform: 'translateY(-8px)' }, { transform: 'none' }], 300, 'ease-out');
        }
      } catch (e) { /* stopped */ } finally {
        host.getAnimations().forEach(function (x) { x.cancel(); }); if (ro) ro.getAnimations().forEach(function (x) { x.cancel(); });
        host.classList.remove('cp-wall'); var fl = host.closest('.hb-field'); if (fl) fl.classList.remove('cp-rolling');
        if (typeof hs !== 'undefined' && hs) { if (nextT) HB.set(nextT); hs.getAnimations().forEach(function (x) { x.cancel(); }); }
        mini.busy = held; wallBusy = false; lastAct = Date.now();
      }
    }
    // the box roll has its own cadence (it is how the box hint changes); 2026-12-15: edge roll / peek removed (no vertical travel)
    if (onHome && host.closest('.hb-field')) (async function boxLoop() {
      var nextBox = Date.now() + 9000;
      while (true) {
        await wait(1000);
        if (Date.now() < nextBox) continue;
        var HBk = PD.hbHint;
        if (!HBk || !HBk.can() || wallBusy || busy() || typing() || host.closest('.hb-field').querySelector('.cp-mic-idle') || mini.P.classList.contains('sleep') || document.querySelector('.sheet.is-open')) continue;
        if (nbCur || hasN() || Date.now() - unheldAt < 9000) continue;   // 2026-12-18: no box roll while a notification is unsolved; calm 9 s after tour
        await wall('box'); nextBox = Date.now() + 14000 + Math.random() * 4000;   // a new hint every ~15 s
      }
    })();
    function wallStop() { if (!wallBusy) return; wallAbort = true; host.getAnimations().concat(roller() ? roller().getAnimations() : []).forEach(function (x) { x.cancel(); }); }
    addEventListener('pagehide', wallStop); addEventListener('pageswap', wallStop);
    document.addEventListener('focusin', function (e) { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) wallStop(); });
    var paused = [];
    document.addEventListener('visibilitychange', function () {
      var all = host.getAnimations().concat(roller() ? roller().getAnimations() : []);
      if (document.hidden) { paused = all.filter(function (x) { return x.playState === 'running'; }); paused.forEach(function (x) { x.pause(); }); }
      else { paused.forEach(function (x) { x.play(); }); paused = []; }
    });

    /* ---- scroll: tilt with the speed, hop when it stops ---- */
    var lastY = scrollY, lastT = performance.now(), stopT, lastHop = 0;
    addEventListener('scroll', function () {
      var now = performance.now(), v = (scrollY - lastY) / Math.max(16, now - lastT); lastY = scrollY; lastT = now;
      if (held || wallBusy || host.classList.contains('cp-flying') || mini.P.classList.contains('sleep')) return;
      mini.root.style.transition = 'transform .12s'; mini.root.style.rotate = Math.max(-14, Math.min(14, v * 9)).toFixed(1) + 'deg';
      clearTimeout(stopT); stopT = setTimeout(function () {
        mini.root.style.transition = 'rotate .3s cubic-bezier(.3,1.6,.5,1)'; mini.root.style.rotate = '';
        if (Date.now() - lastHop > 2500 && !busy() && !hasN()) { lastHop = Date.now(); lastAct = Date.now(); mini.play('jump'); }   // 2026-12-18: no hop while a notification is unsolved
      }, 160);
    }, { passive: true });

    /* ---- life loop ---- */
    (async function loop() {
      var fidget = ['jump', 'cheer', 'jump', 'wave', 'jump', 'jump', 'cheer'], calm = ['blink', 'jump', 'think', 'blink', 'wave'], i = 0;
      await wait(onList && !sess('cp-hi-done') ? 7000 : 2500); sess('cp-hi-done', '1');
      // 2026-12-18: with the bubble (opt.notif) the old 20 s fidget bounce is replaced by its attention moves (comment 11)
      var attnUntil = !opt.notif && (onHome ? unseen() : onList && cnt()) ? Date.now() + 20000 : 0;   // owner 2026-12-14: bounce only the first 20 s of a visit
      while (true) {
        if (onHome && !unseen()) attnUntil = 0;
        var attn = Date.now() < attnUntil;
        if (!opt.notif) host.classList.toggle('cp-attn', attn);
        await wait(attn ? 900 + Math.random() * 900 : 6000 + Math.random() * 6000);
        if (document.hidden || busy() || mini.P.classList.contains('sleep') || hasN()) continue;   // 2026-12-18: no idle acts while unsolved
        if (attn) { await mini.play(fidget[i++ % fidget.length]); lastAct = Date.now(); }
        else if (Date.now() - lastAct > 3000) { await mini.play(calm[Math.floor(Math.random() * calm.length)]); lastAct = Date.now(); }
      }
    })();
    if (PD.q.get('wall') === 'box') setTimeout(function () { wall('box'); }, 1200);   // test: ?wall=box (roll / peek removed 2026-12-15)
    // hold(true) also stops a running wall/box act at once (its finally block keeps mini.busy while held)
    var unheldAt = 0;
    var hold0 = hold; hold = function (on) { hold0(on); if (on) { wallStop(); host.getAnimations().forEach(function (x) { x.cancel(); }); } else { lastAct = Date.now(); unheldAt = Date.now(); } };
    return { say: say, wall: wall, tap: tap, hold: function (on) { hold(on); }, sync: function () { syncNotif(); syncLock(); } };
  };
})();
