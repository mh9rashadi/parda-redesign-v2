/* Parda AI assistant mascot ("پاندای پردا") — behaviour.
   Usage:
     <link rel="stylesheet" href="parda-mascot.css">
     <div id="stage" style="position:relative;height:300px"><div id="m"></div></div>
     <script src="parda-mascot.js"></script>
     <script>const m = new PardaMascot(document.getElementById('m'), {size: 210, assets: 'mascot/'});
             m.play('wave');</script>
   Full list of states and timings: SPEC.md */
(function () {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const E = 'cubic-bezier(.6,0,.25,1)';
  const MORPH_MS = 2800;

  const TEMPLATE = a => `
  <div class="pm-bubble"></div>
  <div class="pm-flip"><div class="pm-roller">
    <div class="pm-panda">
      <img class="pm-arm pm-armRup" src="${a}armRup.png" alt="">
      <img class="pm-arm pm-armLup" src="${a}armLup.png" alt="">
      <img class="pm-arm pm-armR" src="${a}armR.png" alt="">
      <img class="pm-arm pm-armL" src="${a}armL.png" alt="">
      <img class="pm-base" src="${a}base.png" alt="دستیار پردا">
      <img class="pm-iris" src="${a}irisL.png" alt="">
      <img class="pm-iris" src="${a}irisR.png" alt="">
      <img class="pm-mouth" src="${a}mouth.png" alt="">
      <div class="pm-lid l"></div><div class="pm-lid r"></div>
      <div class="pm-fx pm-think"><i></i><i></i><i></i></div>
      <div class="pm-fx pm-zzz">Zz</div>
    </div>
    <svg class="pm-morph" viewBox="-87 0 1522 1404" aria-hidden="true">
      <circle class="pm-glow" cx="701" cy="600" r="10" fill="#DDD6FE"/>
      <g class="pm-ringG">
        <path class="pm-ringL" d="M676,930 A397,373 0 0 1 676,184"/>
        <path class="pm-ringR" d="M676,184 A397,373 0 0 1 676,930"/>
      </g>
      <circle class="pm-dotL" cx="504.6" cy="516" r="42" fill="#2E1065"/>
      <circle class="pm-dotR" cx="854.6" cy="516" r="42" fill="#2E1065"/>
      <circle class="pm-dotN" cx="663" cy="565" r="28" fill="#2E1065"/>
      <g class="pm-logo" transform="translate(349,265) scale(11)">
        <g transform="translate(-0.627,-6.235) scale(1.01961)">
          <path d="M12,19 Q12,45 32,45" fill="none" stroke="#6D28D9" stroke-width="11" stroke-linecap="round"/>
          <path d="M52,19 Q52,45 32,45" fill="none" stroke="#A78BFA" stroke-width="11" stroke-linecap="round"/>
          <circle cx="22" cy="56" r="3.1" fill="#6D28D9"/><circle cx="42" cy="56" r="3.1" fill="#A78BFA"/>
          <circle cx="32" cy="56" r="5.6" fill="#FFFFFF"/>
          <path class="pm-check" pathLength="1" d="M29.65,56.11 L31.44,57.90 L34.58,53.98" fill="none" stroke="#16A34A" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      </g>
      <text class="pm-word" x="390" y="760" text-anchor="end" font-family="Vazirmatn,sans-serif" font-weight="800" font-size="380" fill="#1C1A2E">پردا</text>
    </svg>
  </div></div>`;

  class PardaMascot {
    constructor(root, opts = {}) {
      this.o = Object.assign({ size: 210, assets: 'mascot/', autoBlink: true, followPointer: true, bounds: null, x: null }, opts);
      this.root = root;
      root.classList.add('pm');
      root.style.setProperty('--s', this.o.size + 'px');
      root.innerHTML = TEMPLATE(this.o.assets);
      this.P = root.querySelector('.pm-panda');
      this.roller = root.querySelector('.pm-roller');
      this.bubble = root.querySelector('.pm-bubble');
      this.irises = [...root.querySelectorAll('.pm-iris')];
      this.stage = this.o.bounds || root.parentElement;
      this.busy = false; this.isLogo = false; this.morph = null; this.roaming = false; this.alive = true;
      this.x = 0;
      requestAnimationFrame(() => { this.x = this.o.x ?? this.maxX() / 2; this.place(); });
      if (this.o.autoBlink) this._blinkLoop();
      if (this.o.followPointer) {
        this._onMove = e => this.lookAt(e.clientX, e.clientY);
        addEventListener('pointermove', this._onMove);
      }
    }
    $(s) { return this.root.querySelector(s); }
    maxX() { return Math.max(0, this.stage.clientWidth - this.root.offsetWidth); }
    place() { this.root.style.transform = `translateX(${this.x}px)`; }
    face(to) { this.root.classList.toggle('pm-left', to < this.x); }

    /* ---------- building blocks ---------- */
    async state(cls, ms) { this.P.classList.add(cls); await wait(ms); this.P.classList.remove(cls); }
    async blink() { this.P.classList.add('blink'); await wait(140); this.P.classList.remove('blink'); }
    async wink() { this.P.classList.add('winkR'); await wait(380); this.P.classList.remove('winkR'); }
    async say(text, ms = 2200) {
      this.bubble.textContent = text; this.bubble.classList.add('show'); this.P.classList.add('talk');
      await wait(Math.min(ms, 1400)); this.P.classList.remove('talk');
      await wait(Math.max(ms - 1400, 0)); this.bubble.classList.remove('show');
    }
    lookAt(cx0, cy0) {
      const r = this.P.getBoundingClientRect(), cx = r.left + r.width * .504, cy = r.top + r.height * .37;
      const dx = cx0 - cx, dy = cy0 - cy, k = Math.min(1, Math.hypot(dx, dy) / 300), a = Math.atan2(dy, dx);
      const f = this.root.classList.contains('pm-left') ? -1 : 1;
      this.irises.forEach(i => i.style.transform = `translate(${f * Math.cos(a) * .7 * k}%,${Math.sin(a) * .6 * k}%)`);
    }

    /* ---------- states ---------- */
    async wave(text = 'سلام! من دستیار پردام 👋') { this.state('wave', 2300); await this.say(text, 1900); }
    async cheer(text = 'آفرین! سفارش ثبت شد 🎉') { this.state('cheer', 2000); await this.jump(); await this.say(text, 1400); }
    async talk(text = 'لینک پرداختت آماده‌ست، بفرستمش؟', ms = 2600) { await this.say(text, ms); }
    async think(ms = 2300) { await this.state('think', ms); }
    async sleep(ms = 3600) { await this.state('sleep', ms); }
    async blinkWink() { await this.blink(); await wait(300); await this.wink(); }
    async jump() {
      const x = this.x;
      await this.root.animate([
        { transform: `translateX(${x}px)` },
        { transform: `translateX(${x}px) translateY(8px) scale(1.06,.92)`, offset: .2 },
        { transform: `translateX(${x}px) translateY(-${this.o.size * .38}px)`, offset: .6 },
        { transform: `translateX(${x}px) translateY(4px) scale(1.05,.94)`, offset: .9 },
        { transform: `translateX(${x}px)` }], { duration: 820, easing: 'ease-out' }).finished;
    }
    async roll(to = this.x < this.maxX() / 2 ? this.maxX() : 0) {
      this.face(to);
      const d = to - this.x, dur = Math.abs(d) * 5 + 500, ease = 'cubic-bezier(.45,0,.3,1)';
      this.root.animate([{ transform: `translateX(${this.x}px)` }, { transform: `translateX(${to}px)` }], { duration: dur, easing: ease, fill: 'forwards' });
      this.roller.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${Math.abs(d) / (Math.PI * this.root.offsetWidth) * 360}deg)` }], { duration: dur, easing: ease });
      this.x = to; await wait(dur); this.place();
      this.root.getAnimations().forEach(a => a.cancel());
    }
    async hop(to = Math.random() * this.maxX()) {
      this.face(to);
      const n = Math.max(2, Math.round(Math.abs(to - this.x) / 60)), st = (to - this.x) / n;
      for (let i = 0; i < n; i++) {
        const a = this.x, b = this.x + st;
        await this.root.animate([{ transform: `translateX(${a}px)` }, { transform: `translateX(${(a + b) / 2}px) translateY(-${this.o.size * .1}px)` },
          { transform: `translateX(${b}px)` }], { duration: 320, easing: 'ease-in-out', fill: 'forwards' }).finished;
        this.x = b;
      }
      this.place(); this.root.getAnimations().forEach(a => a.cancel());
    }

    /* guarded entry point: ignores calls while busy or while shown as the logo */
    async play(name, ...args) {
      const map = { wave: 'wave', blink: 'blinkWink', roll: 'roll', hop: 'hop', jump: 'jump', cheer: 'cheer', talk: 'talk', think: 'think', sleep: 'sleep' };
      if (this.busy || this.isLogo || !map[name]) return;
      this.busy = true; try { await this[map[name]](...args); } finally { this.busy = false; }
    }
    async roam(on = true) {
      this.roaming = on;
      const pool = ['wave', 'roll', 'hop', 'hop', 'jump', 'think', 'blink', 'cheer', 'talk', 'sleep'];
      while (this.roaming && this.alive) {
        if (!this.busy && !this.isLogo) await this.play(pool[Math.floor(Math.random() * pool.length)]);
        await wait(1200 + Math.random() * 1800);
      }
    }

    /* ---------- panda <-> Parda logo ---------- */
    _buildMorph() {
      const o = { duration: MORPH_MS, fill: 'both' }, A = [], k = (el, fr) => A.push(el.animate(fr, o)), $ = s => this.$(s);
      k(this.P, [{ opacity: 1, transform: 'scale(1)' }, { offset: .1, opacity: 1, transform: 'scale(1.05,.9)', easing: E },
        { offset: .28, opacity: 1, transform: 'scale(.97)', easing: E }, { offset: .46, opacity: 0, transform: 'scale(.82)' }, { opacity: 0, transform: 'scale(.82)' }]);
      k($('.pm-glow'), [{ opacity: 0, r: '10px' }, { offset: .3, opacity: 0, r: '10px', easing: 'ease-out' }, { offset: .42, opacity: .85, r: '420px', easing: 'ease-in' },
        { offset: .6, opacity: 0, r: '640px' }, { opacity: 0, r: '640px' }]);
      k($('.pm-ringG'), [{ opacity: 0 }, { offset: .22, opacity: 0 }, { offset: .32, opacity: 1 }, { offset: .76, opacity: 1 }, { offset: .86, opacity: 0 }, { opacity: 0 }]);
      const bend = (el, d0, d1, c1) => k(el, [{ d: `path('${d0}')`, strokeWidth: '50px', stroke: '#7C3AED' },
        { offset: .34, d: `path('${d0}')`, strokeWidth: '50px', stroke: '#7C3AED', easing: E },
        { offset: .76, d: `path('${d1}')`, strokeWidth: '123px', stroke: c1 }, { d: `path('${d1}')`, strokeWidth: '123px', stroke: c1 }]);
      bend($('.pm-ringL'), 'M676,930 A397,373 0 0 1 676,184', 'M701,701 A224,291 0 0 1 477,410', '#6D28D9');
      bend($('.pm-ringR'), 'M676,184 A397,373 0 0 1 676,930', 'M925,410 A224,291 0 0 1 701,701', '#A78BFA');
      const dot = (el, dx, dy, r0, r1, c1) => k(el, [
        { opacity: 0, transform: 'translate(0,0)', r: r0 + 'px', fill: '#2E1065' },
        { offset: .2, opacity: 0, transform: 'translate(0,0)', r: r0 + 'px', fill: '#2E1065' },
        { offset: .3, opacity: 1, transform: 'translate(0,0)', r: r0 + 'px', fill: '#2E1065', easing: E },
        { offset: .74, opacity: 1, transform: `translate(${dx}px,${dy}px)`, r: r1 + 'px', fill: c1 },
        { offset: .86, opacity: 0, transform: `translate(${dx}px,${dy}px)`, r: r1 + 'px', fill: c1 },
        { opacity: 0, transform: `translate(${dx}px,${dy}px)`, r: r1 + 'px', fill: c1 }]);
      dot($('.pm-dotL'), 84.2, 308.5, 42, 35, '#6D28D9');
      dot($('.pm-dotR'), -41.6, 308.5, 42, 35, '#A78BFA');
      dot($('.pm-dotN'), 38, 259.5, 28, 63, '#FFFFFF');
      k($('.pm-logo'), [{ opacity: 0 }, { offset: .74, opacity: 0 }, { offset: .86, opacity: 1 }, { opacity: 1 }]);
      k($('.pm-check'), [{ strokeDasharray: 1, strokeDashoffset: 1 }, { offset: .82, strokeDasharray: 1, strokeDashoffset: 1, easing: 'ease-out' },
        { offset: .94, strokeDasharray: 1, strokeDashoffset: 0 }, { strokeDasharray: 1, strokeDashoffset: 0 }]);
      k($('.pm-word'), [{ opacity: 0, transform: 'translateX(80px)' }, { offset: .84, opacity: 0, transform: 'translateX(80px)', easing: E }, { opacity: 1, transform: 'translateX(0)' }]);
      return A;
    }
    async toLogo() {
      if (this.busy || this.isLogo) return; this.busy = true; this.root.classList.remove('pm-left');
      this.morph = this._buildMorph(); await Promise.all(this.morph.map(a => a.finished));
      this.isLogo = true; this.busy = false;
    }
    async toPanda() {
      if (this.busy || !this.isLogo) return; this.busy = true;
      this.morph.forEach(a => a.reverse()); await Promise.all(this.morph.map(a => a.finished));
      this.morph.forEach(a => a.cancel()); this.morph = null; this.isLogo = false; this.busy = false;
    }
    toggleLogo() { return this.isLogo ? this.toPanda() : this.toLogo(); }

    /* ---------- internals ---------- */
    _blinkLoop() {
      const tick = () => {
        if (!this.alive) return;
        this._bt = setTimeout(async () => { if (!this.P.classList.contains('sleep')) await this.blink(); tick(); }, 2500 + Math.random() * 3000);
      };
      tick();
    }
    destroy() { this.alive = false; this.roaming = false; clearTimeout(this._bt); if (this._onMove) removeEventListener('pointermove', this._onMove); this.root.innerHTML = ''; }
  }
  window.PardaMascot = PardaMascot;
})();
