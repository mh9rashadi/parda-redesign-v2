/* Home chat box «دستیار پردا» (s-home-01, v2, 2026-12-14). Needs app.js (PD) and ai-data.js (PDAI.maze).
   Owner decisions: after the story circles, before the stats (the maze card will slot in between) · compact one-line box
   with the panda face inside · photo + voice only · 3–4 chips from the maze step the seller is on, in the seller's voice
   (data: STEPS in ai-data.js) · a chip or a typed message sends at once and opens s-ai-02 with a NEW conversation ·
   link «گفت‌وگوهای قبلی» · the box stays in place (no sticky mini box). */
(function () {
  function init() {
    var box = document.getElementById('hb'); if (!box || !window.PDAI || !PDAI.maze) return;
    var chips = box.querySelector('.hb-chips'), form = box.querySelector('form'), inp = form.querySelector('input'),
      go = box.querySelector('.hb-btn.go'), mic = box.querySelector('[data-hb-mic]');
    var to = function (extra) { return PD.keep('s-ai-02.html?new=1' + extra); };
    chips.innerHTML = PDAI.maze.chips().map(function (c) {
      return '<a role="listitem" href="' + to('&q=' + encodeURIComponent(c)) + '"><span>' + c + '</span>' + PD.svg('chev') + '</a>';
    }).join('');
    function sync() { var any = !!inp.value.trim(); go.hidden = !any; mic.hidden = any; }
    inp.addEventListener('input', sync); sync();
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var v = inp.value.trim(); if (!v) { inp.focus(); return; }
      location.href = to('&q=' + encodeURIComponent(v));
    });
    box.querySelector('[data-hb-photo]').href = to('&sheet=sheet-attach');
    mic.href = to('&rec=1');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
