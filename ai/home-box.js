/* Home chat box «دستیار پردا» (s-home-01, v2, 2026-12-14). Needs app.js (PD) and ai-data.js (PDAI.maze).
   Owner decisions: after the story circles, before the stats (the maze card will slot in between) · compact one-line box
   with the panda face inside · voice only (2026-12-15: photo removed; mic right, panda left) · 3–4 chips from the maze step the seller is on, in the seller's voice
   (data: STEPS in ai-data.js) · a chip or a typed message sends at once and opens s-ai-02 with a NEW conversation ·
   link «گفت‌وگوهای قبلی» · the box stays in place (no sticky mini box). */
(function () {
  function init() {
    var box = document.getElementById('hb'); if (!box || !window.PDAI || !PDAI.maze) return;
    var form = box.querySelector('form'), inp = form.querySelector('input'),
      go = box.querySelector('.hb-btn.go'), mic = box.querySelector('[data-hb-mic]');
    var to = function (extra) { return PD.from('s-ai-02.html?new=1' + extra); };   // from=home: the chat's back returns here
    // 2026-12-14 owner (sample R1): suggestions sit inside the field instead of a chip row; tapping the box = free typing.
    // 2026-12-14 owner: the hint no longer scrolls up by itself; it changes when the panda rolls across the box (mascot/chat-panda.js
    // calls PD.hbHint). Only without a live panda (reduced motion, ?shot, no slot) it still turns on its own every 10 s.
    var slot = box.querySelector('.hb-slot'), rot = box.querySelector('.hb-rot'), list = PDAI.maze.chips(), n = 0, cur = null;
    if (rot && list.length) {
      slot.classList.add('on'); cur = document.createElement('span'); cur.textContent = list[0]; rot.appendChild(cur);
      PD.hbHint = {
        can: function () { return list.length > 1 && !document.hidden && document.activeElement !== inp && !inp.value; },
        el: function () { return cur; },
        next: function () { n = (n + 1) % list.length; return list[n]; },
        set: function (t) { cur.textContent = t; }
      };
      var still = !document.getElementById('hb-ps') || !!PD.q.get('shot') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
      if (still) setInterval(function () {
        if (!PD.hbHint.can()) return;
        n = (n + 1) % list.length;
        var nw = document.createElement('span'); nw.className = 'below'; nw.textContent = list[n]; rot.appendChild(nw);
        void nw.offsetWidth; cur.classList.add('above'); nw.classList.remove('below');
        var old = cur; setTimeout(function () { old.remove(); }, 700); cur = nw;
      }, 10000);
    }
    function sync() { var any = !!inp.value.trim(); go.hidden = !any; mic.hidden = any; if (slot) slot.classList.toggle('typing', any || document.activeElement === inp); }
    inp.addEventListener('focus', sync); inp.addEventListener('blur', sync);
    inp.addEventListener('input', sync); sync();
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var v = inp.value.trim(); if (!v) { inp.focus(); return; }
      location.href = to('&q=' + encodeURIComponent(v));
    });
    // 2026-12-15 owner: the photo button left the box (mic on the right edge, panda on the left); older home variants may still have one
    var ph = box.querySelector('[data-hb-photo]'); if (ph) ph.href = to('&sheet=sheet-attach');
    mic.href = to('&rec=1');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
