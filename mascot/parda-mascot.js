/*! Parda AI assistant mascot «دستیار پردا» v3 (orb) — one self-contained file (code + styles + images).
 *
 *  Usage:
 *    <div style="position:relative;height:320px;overflow:hidden"><div id="m"></div></div>
 *    <script src="parda-mascot.js"></script>
 *    <script>
 *      const m = new PardaMascot(document.getElementById('m'), { size: 220 });
 *      m.play('wave');              // wave · blink · cheer · talk · think · sleep · jump · hop · roll
 *      m.play('talk', 'متن دلخواه'); // speech bubble with your own text
 *      m.roam(true);                // free mode: random states
 *      m.toLogo(); m.toPanda();     // panda ⇄ Parda logo
 *    </script>
 *  Or without code: <div data-parda-mascot data-size="220" data-roam></div>
 *
 *  Redesign v2 build (2026-12-14): kit v3 «orb» (no legs, floating ball), layers packed at 330x300; full kit Downloads/parda-mascot-v3.
 *  v2 (A1 with legs) kept in mascot/_v2-backup/.
 *  Full spec: SPEC.md. Images are 1002×912 layers; every position below is a % of that canvas.
 */
(function () {
  'use strict';
  if (window.PardaMascot) return;

  const IMG = {"base": "data:image/webp;base64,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", "armL": "data:image/webp;base64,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", "armR": "data:image/webp;base64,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", "irisL": "data:image/webp;base64,UklGRg4FAABXRUJQVlA4WAoAAAAQAAAASQEAKwEAQUxQSHoBAAABkLNtm2k77zdzTmzbtm3btm0nVa78BKtyUqe1rT6pbDtrZt547fILJyImANH/0f/R/9H/0f/R/9H/cbFirbVG9Ees4PtWlMcAKN1u6Ige1Q1gVccia+TBByT5+sKKUhDRG4s2p0nS+0DyzgxAtMZi8jt6F0gyeEfuyCGiMwYTSMef9Al3GiMaY9D4dfD86ZBwKYzGSNYROqYM/lUNMfpi0ZOeqR3XQ2EMdtGl8+FWYYi2CPLeoE/HwK6w2mJQ6y1DBhzn6YtFa2Y04Tpk/b5jUPstQwYc58NqiyDfTfoMBHbXFxjspUvnw52iEHWx6EufznEzDNRVJPsEXZrg39TWGBi0eBf8z4WEa2CgsQbTSfczIeGBLCMqA4vZn+hc+Cb4hNydWwRKa9D5EsngvSf5aCEgUFuLXJMOPSPJ99fXVoAIFNcAqNR93MQB9XIAFrorVvB9a6C/xlprjSD6P/o/+j/6P/o/+j/6P/o/+j/6P/o/+j/6P/r/d1pWUDggbgMAAPAkAJ0BKkoBLAE+MRiJRKIhiB0AEAGCWlu4XdhHdMzlh5X4me6AdYB6AH6AdYr+xnsAfw/+d/f/eOeTX9ks4B9XPyucfnAH65eQB4A0Vfnp/1/lc+UP+j7gX8e/mf+M/Mb/Bchj+tKbTb/ZhvG7IWYbxuyFmG8bshZhvG7IWYbxuyFmG8bshZhvG7IWYbxuyFmG8bshZhvG7IWYbxuyFmGuOkO67c3U/vGt+YjH/sWXDeN2Qsw3jYEvTP0TKpQE8enwp+cJBVkshZhvG7IjsSS3+zDeN2Qsw3jdkLMN43ZCzDeN2Qsw3jdkLMN43ZCzDeN2Qsw3jdkLMN43ZCzDeN2Qsw3jdkLMN43ZCzDeN2Qsw3jdkLMN43ZCzDeN2Qsw3jdkLMN43ZCzDeN2Qsw3ZAAA/v/6MDgAAApv/+Jslfz9DvLIqVSgt3n+s9q6OLufH2B9/3uZKCVHptJpShCdtf5n1gynou39xbPOiSB6BOXXDMbG+31pdWTAnQBVGF83iTJhQgDLhkSTNj6+c35RHBgmXoKlm5WaKxdp+AmG/c2WP5yX6ak01I/fQDFtrSbIDN+3g8HqcCMjAdjx069BZ36JXrZmNJN2gyHzbHkMqvY//XXJf0TGej1OZimBiQ09JwtfSpCs7EqQqoio4xa80X/s0RuBskJ2wbpzptzE10S/74UavijpsyeayxcpEAzLvvRgfqJj3TOL/nrcH7ImxzMGgaeMadfdq+23X9QCfkTNyz7X9RKRLyVd4WCXjzucP/O5URor47e2//ULr+nEfxTN71++Y22gnD/yLJhqbv++R0U1udqNupmW9FfUef01kMfllAg/tsQm3Q3iZFWEbHwXrKlNmO/jiOnR9zcq4TFmVFJhaFFfoKJEsLbMqz5/XHXXgsU2cRN/L6Xj+3EgXJSGME2cwojYTr4I73VRlIVlenYXNofQhZh0lqYWdohJOcmCFlVTMPqvUBnvSHh9nvfGf/dYQeADT8p8VKusDgM2ovK+16apqMx0GRbH6Xhw7QA+bYUciAm64/iJ8mE+WfwSZ8LmoFbQJ94Xb3dmZulsc/H/lBX5IFwRIduI8PIVPkfX/9GVzXhk9P+ER72suh4Paf8Dei8/mbb4jwqu8UHTjqfybDv3sf/pKwoJ9aWhTz0HAkOqAAAAAAAAAAAA", "irisR": "data:image/webp;base64,UklGRt4EAABXRUJQVlA4WAoAAAAQAAAASQEAKwEAQUxQSG8BAAABkKptt2or/xwD9+TuJEgeSe7uXATVk0uDS3D3SPXGHbi7rDXm/PG14kBHREwAwv/h//B/+D/8H/4P/4d1k6iqJP9JKvi+ivMIgL7TF6+YOb4joK6jwILj90jy3Z2tw4DkN4IJV0ky50Ly8SZB8hrFoufMVkiyZCOP9UDyGcGcT6z5k6Xmuc6SPEYw8jGNP19xJ8RnjtLYsFg1CeIvgklVLk1oPOIxir00Ni7lxVCItyTodeZmzFwB9RbBgEcsLRi3e8y4963UPOQyH1o67DEDH7di3OEvCR1uMLeQucpfIDhIa1bKq+EQh5la52bGE0jwV8EpWpNi9XSIy4x7xtyg4gEIPFaw2Fj/TKl5taskl4Fi5RualW9KNvJcHyQ4rWDSNZIlWyb5cnMHCNxWoSsuPCHJ6u6uMUCC4wqAwTPWbFw0sSugCa6bNOH7KvBfUVWVhPB/+D/8H/4P/4f/w//h//B/+D/8H/4P/4f/f3sEAFZQOCBIAwAAECQAnQEqSgEsAT4xGItEoiGhEBwEECADBLS3cLuwjumMQA3h79pPR3uz76Bymh7v9SzIGOT/zOkTb6vzff7z2J/3jxZfOv+w9wP+Sfyf/Of2X94/7dyIf68AN8EbEFRz2xF4gqOe2IvEFRz2xF4gqOe2IvEFRz2xF4gqOe2IvEFRz2xF4gqOe2IvEFRz2xF4gqOe2Iu7KKuLgJ1+h6t5SVqLfLm7IMUFRz2xF4gm0UMaLgih2PYnRnhgtN5CRF6q7Yi8QVHPbC7fuU1F1ZzkEbEFRz2xF4gqOe2IvEFRz2xF4gqOe2IvEFRz2xF4gqOe2IvEFRz2xF4gqOe2IvEFRz2xF4gqOe2IvEFRz2xF4gqOe2IvEFRz2xF4gqOe2IvEFRz2xF4gqOUAAP7/+OKwAAAHX//50xw6FPGlPEu+rOu7xerEdFj8HslFYnhH/2f9W/yifhiD/aA/s3He+uj/C794e4ywWdHIb2hzfduW3fCY0wBnx9cWd4aL2VJPOeb95Y3XR7exIYrlOUkudCKuXltv5fgD7zx7jnGjCprxA45uK73WS7xFy5x4oaRDzMmCwDkJjZv9oP+LTi/EmQ2DrsN7LbAVHjaDz2Klgv/GFxoo8MVpY1eOFUtXpU0QTDc8WVId8I4GMd6b+ohA3YsJRR4ykA3Wr/vBDNt+aLWu5fq5m1BOTkTAExsRBHOJG8oR2oPCkBcPryP/VgnkasU7h4k7EppfsVh2/XVziTmf9xRfqFkwF/4++T8nerrG9Uz8HKEyeTZ7zO4/L1hzyEIX4jX9Qr9jcsOQ2lGBzIvAlrN8+xRv3PhQgfGVxVcQEq3gauqeCNEYoOt1Lx7YqLZXlZuCfGA+mZ/guS5t8lAyJXpFBB8kQF/4TSj3QHmBOZ/Eh4zPPCJ8JsKlB5BH6rDV5xB9xmb9UO6gdpEU/7XNF6yTf/xBA8V77TNu5SYaIHl1TPnv9La1YeB4OR8+QeWzSy4Y/id/GD0Mb12oowy9ORKxk+qNdx9swq9aZTtIvEpZjbK2ZFCUdv7GP8qu/8papc1KOb3ZcnSYgcNnYWPIp+65/cIaIWj1UYDBYwwdA6sIXURixX7x3z6LgHi3KWRAAAAAAAAAAAAA", "mouth": "data:image/webp;base64,UklGRngFAABXRUJQVlA4WAoAAAAQAAAASQEAKwEAQUxQSLoBAAABkHNb27E5130/38zEtm2zMtpMFfwCO6mclLZdqbNLd05lsxvPvHiu8Omy1lPljogJgPnf/G/+N/+b/83/5n/zv/nf/P/PFw2VyBOPBc0H9e7Tt1+/fv369hrQLuo4TP7i0/Ky8vKy6jxZCRdxADdi0y1Pkl8OlzZD9NWZFbm/2RlxViREC2j8ltyGIicBohJJBOEibd+R+9QhUBBPW7YFJAAdPpC7JUTRdniTKKKY+frTZoj+RXVojedhFP5WwOjndavgIojDYZLbgIIKRJzDHGZ83hJFKoCoQ8+n5Pl6EkVWsy7n7uYAFACmf/fe83JnACIAxj9lXf6+OSR+KDq+YpLz8ZyuCjQadyJh7vOcr1cPKwEajjlezTTjKigiqGDcS+Yp+e3WyevPUvqUJBOy8sHZc89qyITcqiIxBIqeV0if8vcsJZ/N2JuRiSfJPCU/LwEEcdRBZ99P+NeXG1sB065V8a9fDvaCCGKpAsVj1164cOHiuS2lLQEnkMHzT126cOHSrpldAIeIKg6hKoAiVBVxVdTJ784Jfhd1KiKiTmH+N/+b/83/5n/zv/nf/G/+N/+b/83//wkOVlA4IJgDAABQKACdASpKASwBPjEYikSiIYgWqgoQAYJaW7hd2Ee9BGBvArCv9M+wB5IHWNegB5X3sI/tf6PdLhe1fkPk4/t35AbwB5Ef6Tkonyf/E6MZ5Ff9m8QaEr9s3xL/zn3AezL8Z/o/+m/p/wAfxv+cf4j+r/u9/dvlV6jD9XQKR7qf6NqHOMoB7qf6NqHOMoB7qf6NqHOMoB7qf6NqHOMoB7qf6NqHOMoB7qf6NqHOMoB7qf6NqHOMoB7qf6NqHOMoB56q0fZ2Is4e4k91P9G1DbEN+9UI80MzTSLcO2cEF1Yr8nW1g3b/68WEwB0OcZQD3U+6qLJcnF1P9G1DnGUA91P9G1DnGUA91P9G1DnGUA91P9G1DnGUA91P9G1DnGUA91P9G1DnGUA91P9G1DnGUA91P9G1DnGUA91P9G1DnGUA91P9G1DnGUA91P7wAP7/+aXAAAAAEr/D74ZL3BI73pFHg/v9/Xv4Bdkw+wCwWbbNYB+1SLFSmNVM9NBqgU50inC9pbURBJSYZSWASufXdcfRtYsrebZscg3SURwzVPA/5h+3hud5jj744BQ//UZlh3+vLP2/TncH3+hnDTEvYdV3/PW3RHGwdaxeVvdehsrx0ANqv+3Ct3+zRNb+ZKGNlJj6PRdjPH8eHR/VP6BsS7vRd8hjYpSq2opI4tv9g1tzDBwzJd+HgrG685vle0xWXekXBFsUJfrNTLR33gBeoaQglvZJy2M/wINghS6o3g79W6QAJyWuLbP3PQDYyE/9tmbBicxT6tsVVDt8SB4jjbi+kXjx+AFjr8zMPWsPM+biml3NCbmNNb8gi9ZbadCKTwXD/Ca82SPThh2FgajPDp/G6hJGhn8tMkriQD+rTtbDZArn++aGTEwtb7OFxR2Sh38Pv3bMbNHvl/Gz7kwcz517T4RGp4yZbmtjJV0yoK3aBbFkmQwc31nvfkMryF9TSykUrN99rRR5/v0kbajC3xzA4n/06fQlr8Wyc9CVKXxH49jDc35NHWbqVK9S2mWJiQHMwJ1YG/Du62WU38xpeECk2bLXn9453viVXmtqoHybzk3wvQn2UwaWBoB6OAk9VMczaNdPq9vgS+/SaCxTJF/hScb0cVkkxClZxef//MHsuEvc25TfX3b9uMo6rXQozrKDlnKqaQAHDEK1wFTtiuhYpulqzeFftAYET2Wk3d+FQTtsg08TILBDzfiQPEcRaAAAAAAAAAAAAA=="};

  const CSS = `
.pm{--s:220px;position:absolute;left:0;bottom:0;width:var(--s);cursor:pointer;will-change:transform;direction:ltr;-webkit-tap-highlight-color:transparent}
.pm *{box-sizing:border-box}
.pm-flip{transition:transform .25s}
.pm.pm-left .pm-flip{transform:scaleX(-1)}
.pm-roller{position:relative;transform-origin:50% 55%}
.pm-panda{position:relative;width:100%;aspect-ratio:1002/912;transform-origin:50% 89%;animation:pm-breathe 3.2s ease-in-out infinite}
.pm-panda::before{content:"";position:absolute;left:24%;right:24%;bottom:.5%;height:5%;border-radius:50%;background:#5B21B6;opacity:.16;filter:blur(4px)}
.pm-panda img{position:absolute;inset:0;width:100%;height:100%;user-select:none;-webkit-user-drag:none;pointer-events:none}
@keyframes pm-breathe{50%{transform:translateY(-2.2%) scale(1.018,.984)}}
.pm-arm{transition:transform .35s cubic-bezier(.3,1.4,.5,1)}
.pm-armL{transform-origin:19.76% 51.54%;animation:pm-swayL 3.2s ease-in-out infinite}
.pm-armR{transform-origin:80.24% 51.54%;animation:pm-swayR 3.2s ease-in-out infinite}
@keyframes pm-swayL{50%{transform:rotate(4deg)}}
@keyframes pm-swayR{50%{transform:rotate(-4deg)}}
.pm-mouth{transform-origin:49.88% 42.3%;transition:opacity .08s}
.pm-iris{transition:transform .15s}
.pm-open{position:absolute;left:46.2%;top:42.6%;width:7.4%;height:6.6%;border-radius:12% 12% 50% 50%/20% 20% 80% 80%;
  background:radial-gradient(ellipse at 50% 100%,#F472B6 0 34%,#3B1676 36%);transform:scaleY(0);transform-origin:50% 0;opacity:0}
.pm-lid{position:absolute;width:9.46%;height:10.4%;top:31.78%;border-radius:50%;pointer-events:none;
  background:radial-gradient(circle at 50% 35%,#6A3DBD,#4A2593 70%);transform:scaleY(0);transform-origin:50% 0;transition:transform .07s}
.pm-lid::after{content:"";position:absolute;left:16%;right:16%;bottom:34%;height:16%;border-bottom:calc(var(--s)*.012) solid #DDD6FE;border-radius:0 0 50% 50%}
.pm-lid.l{left:33.77%}.pm-lid.r{left:56.53%}
.pm-fx{position:absolute;opacity:0;transition:opacity .3s;pointer-events:none}
.pm-think{right:0;top:-4%;display:flex;gap:6%;width:20%}
.pm-think i{flex:1;aspect-ratio:1;border-radius:50%;background:#A78BFA;display:block}
.pm-zzz{right:6%;top:-8%;font:800 calc(var(--s)*.12) Vazirmatn,Tahoma,sans-serif;color:#7C3AED}
.pm-bubble{position:absolute;bottom:calc(var(--s)*.98);left:50%;transform:translateX(-50%) scale(.8);opacity:0;white-space:nowrap;
  direction:rtl;background:#fff;color:#1C1A2E;border:1.5px solid #DDD6FE;border-radius:16px;padding:8px 14px;
  font:400 14px Vazirmatn,Tahoma,sans-serif;box-shadow:0 6px 18px rgba(109,40,217,.15);transition:.2s;pointer-events:none;z-index:2}
.pm-bubble.show{opacity:1;transform:translateX(-50%) scale(1)}
.pm-panda.blink .pm-lid,.pm-panda.sleep .pm-lid,.pm-panda.winkR .pm-lid.r{transform:scaleY(1)}
.pm-panda.wave .pm-armR{animation:pm-wave .42s .3s ease-in-out 4 alternate;transform:rotate(-128deg)}
.pm-panda.cheer .pm-armR{animation:pm-wave .3s .3s ease-in-out 5 alternate;transform:rotate(-128deg)}
.pm-panda.cheer .pm-armL{animation:pm-waveL .3s .3s ease-in-out 5 alternate;transform:rotate(128deg)}
@keyframes pm-wave{from{transform:rotate(-128deg)}to{transform:rotate(-100deg)}}
@keyframes pm-waveL{from{transform:rotate(128deg)}to{transform:rotate(100deg)}}
.pm-panda.talk .pm-mouth{opacity:0}
.pm-panda.talk .pm-open{opacity:1;animation:pm-talk .2s ease-in-out infinite alternate}
@keyframes pm-talk{from{transform:scaleY(.5)}to{transform:scaleY(1)}}
.pm-panda.think .pm-think{opacity:1}
.pm-panda.think .pm-think i{animation:pm-dot 1s ease-in-out infinite}
.pm-panda.think .pm-think i:nth-child(2){animation-delay:.15s}
.pm-panda.think .pm-think i:nth-child(3){animation-delay:.3s}
@keyframes pm-dot{50%{transform:translateY(-35%)}}
.pm-panda.think .pm-iris{transform:translate(.6%,-.8%)!important}
.pm-panda.think .pm-armL{animation:none;transform:rotate(22deg)}
.pm-panda.sleep .pm-zzz{opacity:1;animation:pm-z 2.4s ease-in-out infinite}
.pm-panda.sleep{animation-duration:5s}
@keyframes pm-z{0%{opacity:0;transform:translate(0,20%)}40%{opacity:1}100%{opacity:0;transform:translate(30%,-40%)}}
.pm-morph{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.pm-morph>*{opacity:0}
.pm-ringG path{fill:none;stroke:#A990E6;stroke-width:40;stroke-linecap:round}
@media (prefers-reduced-motion:reduce){.pm-panda,.pm-armL,.pm-armR{animation:none}}`;

  function injectCSS() {
    if (document.getElementById('pm-style')) return;
    const s = document.createElement('style'); s.id = 'pm-style'; s.textContent = CSS; document.head.appendChild(s);
  }

  const wait = ms => new Promise(r => setTimeout(r, ms));
  const E = 'cubic-bezier(.6,0,.25,1)';
  const MORPH_MS = 2800;

  /* morph geometry, in layer-canvas pixels (1002×912) */
  const G = {
    ringL0: 'M500,527 A263,181 0 0 1 500,164', ringR0: 'M500,164 A263,181 0 0 1 500,527',
    ringL1: 'M500,440 A148,192 0 0 1 352,249', ringR1: 'M648,249 A148,192 0 0 1 500,440',
    ring0W: 40, ring1W: 81,
    dots: [ // [cx, cy, r0, dx, dy, r1, colour]
      [385.8, 337.2, 30, 40.3, 184.5, 23.1, '#6D28D9'],
      [613.8, 337.2, 30, -40, 184.5, 23.1, '#A78BFA'],
      [499.2, 371.4, 22, 0.8, 150.3, 41.5, '#FFFFFF']],
    logo: 'translate(268,153) scale(7.25)', glow: [500, 385, 277, 422],
    word: { x: 295, y: 479, size: 250, dx: 53 }
  };

  const TEMPLATE = () => `
  <div class="pm-bubble"></div>
  <div class="pm-flip"><div class="pm-roller">
    <div class="pm-panda">
      <img class="pm-arm pm-armL" src="${IMG.armL}" alt="">
      <img class="pm-arm pm-armR" src="${IMG.armR}" alt="">
      <img class="pm-base" src="${IMG.base}" alt="دستیار پردا">
      <img class="pm-iris" src="${IMG.irisL}" alt="">
      <img class="pm-iris" src="${IMG.irisR}" alt="">
      <img class="pm-mouth" src="${IMG.mouth}" alt="">
      <div class="pm-open"></div>
      <div class="pm-lid l"></div><div class="pm-lid r"></div>
      <div class="pm-fx pm-think"><i></i><i></i><i></i></div>
      <div class="pm-fx pm-zzz">Zz</div>
    </div>
    <svg class="pm-morph" viewBox="0 0 1002 912" aria-hidden="true">
      <circle class="pm-glow" cx="${G.glow[0]}" cy="${G.glow[1]}" r="10" fill="#DDD6FE"/>
      <g class="pm-ringG"><path class="pm-ringL" d="${G.ringL0}"/><path class="pm-ringR" d="${G.ringR0}"/></g>
      ${G.dots.map((d, i) => `<circle class="pm-dot${i}" cx="${d[0]}" cy="${d[1]}" r="${d[2]}" fill="#2A1458"/>`).join('')}
      <g class="pm-logo" transform="${G.logo}">
        <g transform="translate(-0.627,-6.235) scale(1.01961)">
          <path d="M12,19 Q12,45 32,45" fill="none" stroke="#6D28D9" stroke-width="11" stroke-linecap="round"/>
          <path d="M52,19 Q52,45 32,45" fill="none" stroke="#A78BFA" stroke-width="11" stroke-linecap="round"/>
          <circle cx="22" cy="56" r="3.1" fill="#6D28D9"/><circle cx="42" cy="56" r="3.1" fill="#A78BFA"/>
          <circle cx="32" cy="56" r="5.6" fill="#FFFFFF"/>
          <path class="pm-check" pathLength="1" d="M29.65,56.11 L31.44,57.90 L34.58,53.98" fill="none" stroke="#16A34A" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      </g>
      <text class="pm-word" x="${G.word.x}" y="${G.word.y}" text-anchor="end" font-family="Vazirmatn,Tahoma,sans-serif" font-weight="800" font-size="${G.word.size}" fill="#1C1A2E">پردا</text>
    </svg>
  </div></div>`;

  class PardaMascot {
    constructor(root, opts = {}) {
      injectCSS();
      this.o = Object.assign({ size: 220, autoBlink: true, followPointer: true, bounds: null, x: null, clickWave: true }, opts);
      this.root = root;
      root.classList.add('pm');
      root.style.setProperty('--s', this.o.size + 'px');
      root.innerHTML = TEMPLATE();
      this.P = root.querySelector('.pm-panda');
      this.roller = root.querySelector('.pm-roller');
      this.bubble = root.querySelector('.pm-bubble');
      this.irises = [...root.querySelectorAll('.pm-iris')];
      this.stage = this.o.bounds || root.parentElement;
      this.busy = false; this.isLogo = false; this.morph = null; this.roaming = false; this.alive = true; this.x = 0;
      requestAnimationFrame(() => { this.x = this.o.x ?? this.maxX() / 2; this.place(); });
      if (this.o.autoBlink) this._blinkLoop();
      if (this.o.followPointer) { this._onMove = e => this.lookAt(e.clientX, e.clientY); addEventListener('pointermove', this._onMove); }
      if (this.o.clickWave) root.addEventListener('click', () => this.play('wave'));
    }
    $(s) { return this.root.querySelector(s); }
    maxX() { return Math.max(0, this.stage.clientWidth - this.root.offsetWidth); }
    place() { this.root.style.transform = `translateX(${this.x}px)`; }
    face(to) { this.root.classList.toggle('pm-left', to < this.x); }

    async state(cls, ms) { this.P.classList.add(cls); await wait(ms); this.P.classList.remove(cls); }
    async blink() { this.P.classList.add('blink'); await wait(140); this.P.classList.remove('blink'); }
    async wink() { this.P.classList.add('winkR'); await wait(380); this.P.classList.remove('winkR'); }
    async say(text, ms = 2200) {
      this.bubble.textContent = text; this.bubble.classList.add('show'); this.P.classList.add('talk');
      await wait(Math.min(ms, 1400)); this.P.classList.remove('talk');
      await wait(Math.max(ms - 1400, 0)); this.bubble.classList.remove('show');
    }
    lookAt(cx0, cy0) {
      const r = this.P.getBoundingClientRect(), cx = r.left + r.width * .5, cy = r.top + r.height * .37;
      const dx = cx0 - cx, dy = cy0 - cy, k = Math.min(1, Math.hypot(dx, dy) / 300), a = Math.atan2(dy, dx);
      const f = this.root.classList.contains('pm-left') ? -1 : 1;
      this.irises.forEach(i => i.style.transform = `translate(${f * Math.cos(a) * .9 * k}%,${Math.sin(a) * .8 * k}%)`);
    }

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

    /* guarded entry point: ignored while another state runs or while shown as the logo */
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

    /* panda ⇄ Parda logo: face rim → «پ» bowl, eyes → side dots, nose → centre dot + check */
    _buildMorph() {
      const o = { duration: MORPH_MS, fill: 'both' }, A = [], k = (el, fr) => A.push(el.animate(fr, o)), $ = s => this.$(s);
      k(this.P, [{ opacity: 1, transform: 'scale(1)' }, { offset: .1, opacity: 1, transform: 'scale(1.05,.9)', easing: E },
        { offset: .28, opacity: 1, transform: 'scale(.97)', easing: E }, { offset: .46, opacity: 0, transform: 'scale(.82)' }, { opacity: 0, transform: 'scale(.82)' }]);
      k($('.pm-glow'), [{ opacity: 0, r: '10px' }, { offset: .3, opacity: 0, r: '10px', easing: 'ease-out' }, { offset: .42, opacity: .85, r: G.glow[2] + 'px', easing: 'ease-in' },
        { offset: .6, opacity: 0, r: G.glow[3] + 'px' }, { opacity: 0, r: G.glow[3] + 'px' }]);
      k($('.pm-ringG'), [{ opacity: 0 }, { offset: .22, opacity: 0 }, { offset: .32, opacity: 1 }, { offset: .76, opacity: 1 }, { offset: .86, opacity: 0 }, { opacity: 0 }]);
      const bend = (el, d0, d1, c1) => k(el, [{ d: `path('${d0}')`, strokeWidth: G.ring0W + 'px', stroke: '#A990E6' },
        { offset: .34, d: `path('${d0}')`, strokeWidth: G.ring0W + 'px', stroke: '#A990E6', easing: E },
        { offset: .76, d: `path('${d1}')`, strokeWidth: G.ring1W + 'px', stroke: c1 }, { d: `path('${d1}')`, strokeWidth: G.ring1W + 'px', stroke: c1 }]);
      bend($('.pm-ringL'), G.ringL0, G.ringL1, '#6D28D9');
      bend($('.pm-ringR'), G.ringR0, G.ringR1, '#A78BFA');
      G.dots.forEach(([, , r0, dx, dy, r1, c1], i) => k($('.pm-dot' + i), [
        { opacity: 0, transform: 'translate(0,0)', r: r0 + 'px', fill: '#2A1458' },
        { offset: .2, opacity: 0, transform: 'translate(0,0)', r: r0 + 'px', fill: '#2A1458' },
        { offset: .3, opacity: 1, transform: 'translate(0,0)', r: r0 + 'px', fill: '#2A1458', easing: E },
        { offset: .74, opacity: 1, transform: `translate(${dx}px,${dy}px)`, r: r1 + 'px', fill: c1 },
        { offset: .86, opacity: 0, transform: `translate(${dx}px,${dy}px)`, r: r1 + 'px', fill: c1 },
        { opacity: 0, transform: `translate(${dx}px,${dy}px)`, r: r1 + 'px', fill: c1 }]));
      k($('.pm-logo'), [{ opacity: 0 }, { offset: .74, opacity: 0 }, { offset: .86, opacity: 1 }, { opacity: 1 }]);
      k($('.pm-check'), [{ strokeDasharray: 1, strokeDashoffset: 1 }, { offset: .82, strokeDasharray: 1, strokeDashoffset: 1, easing: 'ease-out' },
        { offset: .94, strokeDasharray: 1, strokeDashoffset: 0 }, { strokeDasharray: 1, strokeDashoffset: 0 }]);
      k($('.pm-word'), [{ opacity: 0, transform: `translateX(${G.word.dx}px)` }, { offset: .84, opacity: 0, transform: `translateX(${G.word.dx}px)`, easing: E }, { opacity: 1, transform: 'translateX(0)' }]);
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

    _blinkLoop() {
      const tick = () => {
        if (!this.alive) return;
        this._bt = setTimeout(async () => { if (!this.P.classList.contains('sleep')) await this.blink(); tick(); }, 2500 + Math.random() * 3000);
      };
      tick();
    }
    destroy() { this.alive = false; this.roaming = false; clearTimeout(this._bt); if (this._onMove) removeEventListener('pointermove', this._onMove); this.root.innerHTML = ''; }
  }
  PardaMascot.images = IMG;
  PardaMascot.version = '2.0.0';
  window.PardaMascot = PardaMascot;

  /* no-code mode: <div data-parda-mascot data-size="220" data-roam></div> */
  function auto() {
    document.querySelectorAll('[data-parda-mascot]:not(.pm)').forEach(el => {
      const m = new PardaMascot(el, { size: +el.dataset.size || 220 });
      el.pardaMascot = m;
      if ('roam' in el.dataset) m.roam(true);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
