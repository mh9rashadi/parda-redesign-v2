/*! Parda AI assistant mascot «دستیار پردا» v2 — one self-contained file (code + styles + images).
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
 *  Redesign v2 build (2026-12-14): kit work/src.js unchanged, packed with the layers at 330x300 (shown at most 150px wide);
 *  full-size originals in mascot/layers-full/ (not published).
 *  Full spec: SPEC.md. Images are 1002×912 layers; every position below is a % of that canvas.
 */
(function () {
  'use strict';
  if (window.PardaMascot) return;

  const IMG = {"base": "data:image/webp;base64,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", "armL": "data:image/webp;base64,UklGRhQJAABXRUJQVlA4WAoAAAAQAAAASQEAKwEAQUxQSD0DAAARoEXbsmnbmVUV27Zt27adb9u2bdu2bdu27eTUqvmcvXZU4Y6ICUDn/87/nf87/3f+7/zf+b/zf+f/zv+d/zv//9aKDVDyRxUDtewxYIyV9zz5lF0WHgKaOiKY+NC3OcAHloMkjgKbfEQWd/dg7A2VrDGMdBHpwQF6cHto0ijGv5ceHHgpP84DTRnFhM+yx0F23miSMYoxHqbzF4bPDc0XkWFvZo+/1LkLLF3E9Fz22MBV0HQZDLuzx19e+JBCksWweq9EI88MlS2KGb9gYSMPW7KIjPgonU06r4EgU8VwLp0NnQVLFcOOdDa1d64YFvmpREPB5VJFMc6rLGw2+PmE0DwR0yvobNh5pwry1LA5nc3tAcsTxZxfl2gqoiwITRPREZ5iYdOFr48ISRPDMXQ27jwLiiw1LOmFzRduCMsSkVFfZYXgd9NAs0RxLJ3NFz4zFCRJFAv9VKKC8xwoclR06EdZWOUAWJIYNmVhnW2yRGXsd6NO4bppgkPprBpcKklUJvksokrw55mhOYJD6Kz04/Q5ohj3o4haP8+cI4YdWVgr5k4RwXAvRi0GF4cliGEZBmsXrpoiinPo1ZybZohg9PcZLdg7QwwrMtiCEzNEcQK9DVdC00Mw5BMsbbhbINmhmPxbRr3Cp4fMD8PKDNYPvjlyfgyGreit+Gic/DAc05JPx4Nmh+C2lnwxQYbc0YrCd0eFJIdAH2JpQfDdkRNkyGdaUfjMYAky2KOtcN4LQXrIvS25EJodUFxJb8XuGCw9DEe3onBDWIJs1obgzzNCE2SBEvUKnxgKkh6Ckd9iqeY8EYr8VJxJrxaxLCxBDCsxapV4dmhIggiGeyFKLW4HQ4YatqTXKfHuGCIpIjL8CyxVnFvAkKOKVYpHBef9Q6skCQxHsNdc4VczQ5GlosPcyF5TJXxNKPJUMNKd7EUjzrIRDJmqGOUS0uMXhfPrdWDIVcVge/9AehmUKE4+NCcU2SrAHJf2yHAv/buTfGub4WDIV1Fg3pPf4iD+9OD2YwOKlFUBRl9u54sefOH5Z+8+ebPZBwNMkLWq6H+IoYcWADBB5oqZon81FSSwiAg6/3f+7/zf+b/zf+f/fzgCAFZQOCCwBQAAcC0AnQEqSgEsAT5VKpNHI6MhoSDXGEhwColpbuF2sR70HNLv1+oH+rwgZzbW87f6APKA60b0Rukk/b/9x/gA/Xv/65pnt3vk62uWv9YufPw9/CvUb/q/qn/1Pjf/Mf8v/2vcE/kv9H/4HYg9AD9LAXOGOkF+KrGg9ynLly5cuXLly5cuXLly5cuXLly5cuXLly5cuXLly5cuXLly5cuXLly5cuXLly5cuXLly5cuXLly5cuXLly5cuXLly5cuXLly5cuVmTsqP1fwcL67qRoPPAYL1QWpBfiqq9OpCAmo0TC+fpxofe3zD89p7bV1UuDy7hjpBfiqxk3HemTDBOm3Jx3Dpdrn75aB7lOXLly4QLy/akWjJ9p3yvkImv2nB69yM0uXLly5cuVie2eJe0YNmAvGSIraxXF8udBhfiqxoPcpwuCx6rZXpIPcpy5cuXLly5cuXLly5cuXLly5cuXLly5cuXLly5cuXLly5cuXLly5cIAAP7/5L+AAAAAAy/Ynifuy12Mu58uTK/aEED+6wL1By2kFr5swaOk5mkiU0hniOu17h9NBMT97PS+1N4AScSXfftm7SRTRz6/AHcxs29zZ5Ux6bCvLOwo93F/7sRwaP+PSh26a1jAxH1tHWR9dnYht0+qJJ8kTIfFFYApKB6KuwH50Ath8x8OP5Bn4WBKVvQucRub4mRIAjmExDyfb5yvi6Ot4wKSSN32VOPy8ov5DLPyNtPGD8zU9Rm0pFJHesT4H/HCFFxlf7/RIm0/24y/BaxM/+zmDstpGVgJSBT4XHTYIeHdDnbGkYMVVF4K7NnV+8owiXH4n/WXuT03Es8f0q1k8nyHrdWUqn+BkIRgzfGM1rlsWbo+RaFg8mzqbwe5JoT58KAta8rorhCei9yCTcZhvDXhQQYbvPt+FX0Lrqnaf7/+kM9TGlUGh0+SYHnysUqWh7NhOETCYKwFTuUADPfIoYeeNWNLyoesCmpbwXd8v6OVCqEwiUNbLJAeIzaRWJgcLKx7vGy9XTTvhXN/TRFp2g3f0Ft/n95TDqBb/N6U8X9pyVLzueXYveUcHsGP4cOvRHkwh3rafysEIdEI8ezDsrzP5qoglIjtizPa/fWPHtd7ub/JT5zMTpfTtz3sdbNA/w/bbup9M4iQla/9M8Fj2AAmpdwnx1MwjJy7trJ1HUEeCMOLl/gYfx70ubG19PuLPZnhqF8LQiutG8KM6k3FHY4VR2D0Odx4hrTmwA6/T69aE+9QDHkoYOS+ThlqtCxlF//qyQ5NfAWzOAWpHygpPhS8Owvy7m7v8x8NO2Jk+yt0oiGYdeX4qXfWSOjQ7JblFveOV/RbqEHA4o0RNbn/8PAj3TXfyRcVOaxtv/BTnuP+DA6O+PHwJnpWag2jjrGpoWyaTb3Wb/EoYbohmX56S2vHXLIbiqBTtruJAFge9A7nYv8VCfzn9MEazf1ZDjbN9a/pN8ySjnorHjEARQqwrZVNpWBvgE8nxf1f93/wvOVUE2vRa/9UdhzoT3XC5520Zgw8Le5F3zckIhczm2d3V//GDUr4/3Umq5rjz8CRwVdMcBcrni/ZCf5/6aCu6z8F/0RD5uOGij5l/78EZ6dQCIkE5F4THKVrbtg16M4LS/m1Ih7SyzHmcynq9Ygtl/+WfR0/cLj09f+Y5Xs55MtL6XF7b+tbq05fm30thIhCkE6L4Jsk/2m/1xjSRLOVhOCxzy1/875puCudO2LcM6KiE2RVFhcZju2gztGgr61qIm+X7BJHfn2I5Xr+RHtLlAJmWO+tMkhzCnJT5raVFSv+umP9FXxEmN54t3W/Y0UOupHYEKBUBiEDyAsv3E3d+P89fXY+k+1KIIKikN6ik8oEdrnKu6T7po0oD//TGkTG5CVDYCZfRdS9yGr0KzmUGtRvKv4DXyydjlzE3bcpNUeXYlUcAAAAAAAAAA==", "armR": "data:image/webp;base64,UklGRroIAABXRUJQVlA4WAoAAAAQAAAASQEAKwEAQUxQSD8DAAARoIVtkyHJ+iPy2LZt27Zt27Zt2zaubNu2bS86Iv7D2cq6isOKiAlA5//O/53/O/93/u/83/m/83/n/87/nf87/2erlsFKKSr5I4o/LZI8Coy79nEXnLLT3IMBmjqKYQ/5hL/vPbzhECiJI5jwQdLNzEjeNztUskZkxEfZC/4+3PndllBJGsXJHMg+GnkAVFJGMXM/j74wnMdDJWMKTqOx72E8ECVhBEM9Hz4IDOM2GCxfFNP8zBgUhg9cCSVdChZik86vZkDJl2UZDdD57OjQdFm4GRpv0CK5opi2P6MJGvdByZbxvmoovLc8SqoIhn2F3gidn04NzRQorqI1Q+ODw6hkSsEujdF4IkqmKObqMRoKi7VQEkUwzEv0huj8dCJonqDgbFpTdN46hEqmrE1vjMb9UfJEMeFXjMbCf54PmiYQ3E5rjM4nhldJk4KDatB4DEqiLMuoEN5vXmiWKCb6mtEcnQ8NrZIkguHfoFegcVeUNBnsiToRn44vmiMQ3EKrQeOZyBLFpZXC+80KzZGCYyrReEWeHFErot8s0CQ5phaN56fJqdUivpkcmiGKi6rReDBKjtxYz/nc0JD8EOgj9FqMWAolQ4Z9tQXG06H5oRjzE0Y158vDQBJk6p9bwLD5UBJk7miDcc8EKViWwTZcB02Q9ektcL4yHCQ/tqG1IPjd+ND82KEVpM2Jkh2DYad2GDfMj4KN6e3YNEM2orVjBwyWH0vS27EvSn7MxlYad80PxcQ/MFqxTX4IhnyF3gLnavkBwR20esGYC5oeBUe144vxUmTpiHrOhwskPRRjfMqoZjwBBfmpuIJWLWLxFClYll7L45VhIQkiGPppeiXjQSjI0IKNaXXcv5gImiIiQz9Gq2I8CIocVSw8wKKC84WRNUugOJy95iJ+nhuKLBUd/Gr2mnLnVlDkqWC4m2jRiJO7oSBTBcNcQloMUvTYb0uopAoUsvN3pHlfwo18cTEoslUEM1w2gAwzd3czI/nBASOjIGELMPd577KPAx7bbRxAkbIqwOjLH3jtky+98sI9Z2w92+BAEWStKgAMPsxQg+P3RZC5UooAgJSigvwVEUHn/87/nf87/3f+7/z/t0gAVlA4IFQFAACQLACdASpKASwBPlUqlEcjoqIhIRVYOHAKiWlu4XdhHvHaQRWcT65V6Qts/zvfob8mDrWf2A9hTy0/Yx/cr9vPgE/Wn/0XotjEowWtY9pKL4QPQezvfQ3/U9wT+O/1Dqo/tj7FH6pAxkX/cMdITADorGg92Yv+4Y6QmAHRWNB7sxf9wx0hMAOisaD3Zi/7hjpCYAdFY0HuzF/3DHSEwA6KxoPdmL/uGOkJgB0VjQe7MX/cMdITADorGg92Yv+4Y6Ql4/yGUExCjbrX7MDBlUq7O/XXDHSEwA6JiO3SDyf4/Qeew1AgAW+PX1MzMt6KxoPdmLz5RCDkMWfNlZTfXjZHfZqMUw8MdITADoqr82icyo+TAiWrzac2qB8nYeKBYvVRf9wx0hLx8/hAoPUnAH50tnbLrbLGMzf5ITfLisaD3Zi/7ZxfETyGOkJgB0VjQe7MX/cMdITADorGg92Yv+4Y6QmAHRWNB7sxf9wvwAD+//E/gAAAAADN/+aMgJVU6mGbHL4y2evZFAL5enJ1ov2U+r1qyYIwXg7w9EDT2gW1aa0//WZFV+ZDsuUmgHv2dl+p4fTtXVRzQNPUJhPgQg2FmBsXsZaG9+LPArMIR3dqS++SXMaZztfdW5FAaNRLHOSAyDjdzKfup5x0xOIGYfEYcJsIS2f0NsGazyHOsfpQNEpY2A4DhGU+yO/2g13+Kl+WFTWSpX2zK0Wo4AshMXuCuRka8l2UCSAHuKsfyyEGEPm8l9VQYoz4gTOdD/mu3ve8cfb8OeEkampe4B9d+oQ0+OXe9gbeVBZHJdxgGe+NXqGbWdewBwCLELs76LhniyfR99zHnRUQ2iE3wW3GWwSvdoRdgTgRaLFhUo0lH9L9iceEEQA/4SaTH4/DqwH/K31Hr+zk+cilCkIaSxVAjW6GQKLS2pH5ivVEp0A/IrbhsWg8p1zW74zSq52B0IhZLfISYQXXY2fFE7GV4tGIu4WLj3Sfi1tsNyv2QUanlPRPTy2heQqXm5Xg9zJYOiweGa7+3SG3eSKNuWKd3/2WkwYt1DhPHhIJJlZIGL6V8PJncUPveMtxX8wVnQntOfn/pG6t3XWBH3ncjOWA7RJLxzd2v1I4wt+NBSNgIQAYyvKuZCu2TN2pEmY+2f73MFwX/I11dASJz5GnfPuqmPQXwulCS9TUm3sXdnl6c2CJ3tNL6CJDggJ1prc5G8Ea3fsrwXhdZ9L4v0vByxapjBSforUa7gtdJYy13J1Fuzo0eESUTT11PEosH0itWC/GmcHdjrSUgceBcSEb+4GYxwdYAUQpJ0r3+dPJBsV5/Zgzb9+aq+nbDtkRRRodwUw6z1Vq+t/LjEyN1i7DnU+oURalU7NZvsgZWNns3YLFnvO6diS8D0v16h+Df+/lGERLeb/HVv+2qhU6LsSmQ4AdoGPiNo8373/mnyiSJcMDBrNzcWj6leqLMsEuuz55aI38E18crxo6oI7QJ0OBMyFkqWcSfmQKIA6W0nmfPIsyEHRLzNqeC85WvUuPVgdLTGxxMZRWynT81b+E4Trch8LROFV0YE0jbw70T3QZH2p8JcDAcqvmBXez8huLwWFua/T73yS9LsHld5aZRWDPGU4MPjfw6b61Kh2HzlfzYaVwfFN3NCfvLJHOHTd38vnv7SRip+RlQh+ua3vw0fGmgnkw1yk1suBxqy3kdvHGzHiO2M5yORSI54RZtolkL0hHUEjZyYhnG/i+pIRGAl9IpQkvTQKtxtR5vBUDQcuP9DRLlFuI8KIdeB4DZ6I6FuY+w1xAJbhVf18E8W1VVmPmpHNEpL/bMAAAAAAAAA==", "irisL": "data:image/webp;base64,UklGRooEAABXRUJQVlA4WAoAAAAQAAAASQEAKwEAQUxQSHoBAAARkLNtm2k77zdzTmzbtm3btm0nVa78BKtyUqe1rT6pbDtrZt547fILJyImANH/0f/R/9H/0f/R/9H/cbFirbVG9Ees4PtWlMcAKN1u6Ige1Q1gVccia+TBByT5+sKKUhDRG4s2p0nS+0DyzgxAtMZi8jt6F0gyeEfuyCGiMwYTSMef9Al3GiMaY9D4dfD86ZBwKYzGSNYROqYM/lUNMfpi0ZOeqR3XQ2EMdtGl8+FWYYi2CPLeoE/HwK6w2mJQ6y1DBhzn6YtFa2Y04Tpk/b5jUPstQwYc58NqiyDfTfoMBHbXFxjspUvnw52iEHWx6EufznEzDNRVJPsEXZrg39TWGBi0eBf8z4WEa2CgsQbTSfczIeGBLCMqA4vZn+hc+Cb4hNydWwRKa9D5EsngvSf5aCEgUFuLXJMOPSPJ99fXVoAIFNcAqNR93MQB9XIAFrorVvB9a6C/xlprjSD6P/o/+j/6P/o/+j/6P/o/+j/6P/o/+j/6P/r/d1pWUDgg6gIAAHAiAJ0BKkoBLAE+VSqUR6OioiEgVVgIcAqJaW7hd2Ed4IPASw1+s3sAfqB1hP7n/qB7gH90u0T6NXcVgKBPjL86PN39Df9X3AP5J/R/9XwJP6mpxS2i4QZBDVUmu20XCDIIaqk122i4QZBDVUmu20XCDIIaqk122i4QZBDVUmu20XCDIIaqk122i4QXpTt9KNvDBZfgLKzV1YuDOkcUtouEGQQvKAYF7WXkoJDkWeGRklBS2i4QZBDVZ1CJrttFwgyCGqpNdtouEGQQ1VJrttFwgyCGqpNdtouEGQQ1VJrttFwgyCGqpNdtouEGQQ1VJrttFwgyCGqpNdtouEGQQ1VJrttFwgyCGqpNdtouEGQQ1VJrttFwgyCGqmwAAP7/9hkAAAA+P+CVZ9K9hIMF0LjoLCGpW5b7dHMcTK589eVytDKXMV5ntRm5j8Brw8NxW8UJ4bzv3PzGhodWjizdiHjdCPtmJV1co1a6CB37cEq+00fGB5Tb84f7OTqRhgtJ6/4859Y1SnAz2IynOd9K7nTRuPA90Bt6gcE1aefuSdFfO8zn+/z8TNYWTwG2QES5OZ77IAKE6N/B+FVf/0/8rDzC339R+Y3XfYP+LYTSesqMzI7OEBhs988ixn/4JP5Bb76+N3Sb5mxYnysStKve2ZKCPMg/mmtwf6z8NvqcRr7UwuL4ojyeoRfzd2AO7w/TyowcjH9BqymqZk612hiuDFhFp1nw8zVvdfhOk+QL1eebd0CW1YtY9Q1cBdTQrrrOTD+7m8qNkiXtBr8I9/hIV0/DqrKolFvibmIuO3wdjBZ1q8mvlLGXQCnEAsRhWeTHnOTa3/P2LADD1+zM9XeNG5O8+mJiKqjGxDvZ5b19jjs9WqSDQf9dcnixLDV5L+TuLMV5wqBtk3bBjM1/9+6fPIrXTlpZGJ7Dt6P320+RhLMe/6yzoZ1grlxNn+M2+kfM98hIfaYhEO0d+Fcb8La36hQAAAAAAAAAAAAA", "irisR": "data:image/webp;base64,UklGRmAEAABXRUJQVlA4WAoAAAAQAAAASQEAKwEAQUxQSG8BAAARkKptt2or/xwD9+TuJEgeSe7uXATVk0uDS3D3SPXGHbi7rDXm/PG14kBHREwAwv/h//B/+D/8H/4P/4d1k6iqJP9JKvi+ivMIgL7TF6+YOb4joK6jwILj90jy3Z2tw4DkN4IJV0ky50Ly8SZB8hrFoufMVkiyZCOP9UDyGcGcT6z5k6Xmuc6SPEYw8jGNP19xJ8RnjtLYsFg1CeIvgklVLk1oPOIxir00Ni7lxVCItyTodeZmzFwB9RbBgEcsLRi3e8y4963UPOQyH1o67DEDH7di3OEvCR1uMLeQucpfIDhIa1bKq+EQh5la52bGE0jwV8EpWpNi9XSIy4x7xtyg4gEIPFaw2Fj/TKl5taskl4Fi5RualW9KNvJcHyQ4rWDSNZIlWyb5cnMHCNxWoSsuPCHJ6u6uMUCC4wqAwTPWbFw0sSugCa6bNOH7KvBfUVWVhPB/+D/8H/4P/4f/w//h//B/+D/8H/4P/4f/f3sEAFZQOCDKAgAAsCEAnQEqSgEsAT5VKpJHo6KhoSA4CCBwColpbuF3YR3UMIAbxPWOehB8mPgOzZ3QWoLGl6mH9B4u/or2A/41/Qf9pwHn6xgN8EbEFRz2xF4gqOe2IvEFRz2xF4gqOe2IvEFRz2xF4gqOe2IvEFRz2xF4gqOe2IvEFRz2xF4gqOe2Iu7KKuLgIJlToXFOIqar3XD+FdsReIKjntaIMmTOtixZW2b9GqJe+laqyBPiCo57Yi8QTbfuU1F1ZzkEbEFRz2xF4gqOe2IvEFRz2xF4gqOe2IvEFRz2xF4gqOe2IvEFRz2xF4gqOe2IvEFRz2xF4gqOe2IvEFRz2xF4gqOe2IvEFRz2xF4gqOe2IvEFRz2xF4gqOUAA/v/yX8AAABr//9TbD5Zli+/R50a3a8nXCHB76TtgosfGY3P+r4O5wFVLe/qbgAA1Fbef1VcG8aONkWJ79UaYf9PZN/ykgNz6FxrnAi3ANTvYv2vJM1CXoQ/bLt0Wq863/RbeQYdLvp/rNgnQxD8j0sjCKI55zo4CfViMSfi2fqfUvamLz6mpeOt9P9ie1O6mOq1yz26TD22CivOZgBytoG6HS3/1ZuSESJ1bpODP19LduClURmtNKqMlvq/dfmFWZWkrehw79ZH8maQUFBTuTyiPrsA+imTR0/5TdC4cjZBbdV6d9dF9q5aBRRAZdCEhsyD/37Kf/nidfEZ6+pjXduAgORUgt0j+W+tC2ocbymHY/4p4SKgBQBdlBezGtrTbv+pYT2P0Hx5SMiBky9PM9JZc7Qn5v3Z8H1HeZGuZDk5QQ8TAFolqgwOecmrNf1a6u+6NHm27x2c1mTel+R2Dx+dDCTzRDU6BYaGh8x34GuqdcLWDG5RErMtvkgraf++89km87ceN0pF5EmNGM7nBInlDBintrKeZ+JhAHD6PP2GZmDOH6AJGGjoYHgAAAAAAAAAA", "mouth": "data:image/webp;base64,UklGRuYEAABXRUJQVlA4WAoAAAAQAAAASQEAKwEAQUxQSLoBAAARkHNb27E5130/38zEtm2zMtpMFfwCO6mclLZdqbNLd05lsxvPvHiu8Omy1lPljogJgPnf/G/+N/+b/83/5n/zv/nf/P/PFw2VyBOPBc0H9e7Tt1+/fv369hrQLuo4TP7i0/Ky8vKy6jxZCRdxADdi0y1Pkl8OlzZD9NWZFbm/2RlxViREC2j8ltyGIicBohJJBOEibd+R+9QhUBBPW7YFJAAdPpC7JUTRdniTKKKY+frTZoj+RXVojedhFP5WwOjndavgIojDYZLbgIIKRJzDHGZ83hJFKoCoQ8+n5Pl6EkVWsy7n7uYAFACmf/fe83JnACIAxj9lXf6+OSR+KDq+YpLz8ZyuCjQadyJh7vOcr1cPKwEajjlezTTjKigiqGDcS+Yp+e3WyevPUvqUJBOy8sHZc89qyITcqiIxBIqeV0if8vcsJZ/N2JuRiSfJPCU/LwEEcdRBZ99P+NeXG1sB065V8a9fDvaCCGKpAsVj1164cOHiuS2lLQEnkMHzT126cOHSrpldAIeIKg6hKoAiVBVxVdTJ784Jfhd1KiKiTmH+N/+b/83/5n/zv/nf/G/+N/+b/83//wkOVlA4IAYDAADwIQCdASpKASwBPlUqkUejoiGhIFqoKHAKiWlu4XdhHdZzwEsAbwjWM/wg59xK1/zlsCmGeKD8h/qv/D/u/wAfyP+j/7LgL/1kApHup/o2oc4ygHup/o2oc4ygHup/o2oc4ygHup/o2oc4ygHup/o2oc4ygHup/o2oc4ygHup/o2oc4ygHup/o2oc4ygHnqrR9nZCeAOhzjKAe6n94KP+/E3O3EgJx28uCpA/Cq7W1fFgRuZkTh7qf6NqHOAslz0LY5G1DnGUA91P9G1DnGUA91P9G1DnGUA91P9G1DnGUA91P9G1DnGUA91P9G1DnGUA91P9G1DnGUA91P9G1DnGUA91P9G1DnGUA91P9G1DnGUA91P9G1BgAAP7/82MgAAAAQX3Ngw7jjJ7fUld/r9vOW1mEmXGG90+0e8aNjqV4zXsbU933M6xw85TK9ndFwSPsc9UNKTUeai/0brIe9RP7n/jS1fdf/SjIkPc/PVzin2CLaOFhMs8FV3sgxeUfBo5JmhhnpwXvjsSbk+NM2T9T1mzHqCAupNed9VXT54ff+t/zyTiLrb3iFqAFXrIq3VVuojo028q8nZXX4EXF0uRtptQytSMLm4jHqWfCOJ/QsIP2gr/qNI56dkAIAkQ+8H/I/6nCskmZv6DTWbyQnrUFhsC5Ubh/39yiVChvGyPrxfC2aLU361p/8sLx/FnwTSp2qr+m+Eqnq7XP/7zgGw696wxXrJAtV3gOXGVmLnbLp+X3uqM7HxMNnJkgpnJKJve47FPZpsFda5fpPSinPJT0PK5GDr1XVP+ICAw3/NrplHaaEd9s3scpu+eDN3Tt1+7iei5x/Bu3IG0+b9LdRCOort9o7cEuvO2c7CIUG/qUnnZOmy5Hf7etjEjMLrncJDcxvGR5RWvtedPYDFiecnblgct19x/GIAw69hPpFr0Z8y3pl/53+7Nz/6UMH27AQzsnQq2jh0MUE9ShPI/+bthhCmDRZzoJ+6UqqyJ1M391cbHL4ZHbqw4ecGB3AAAAAAAAAAAAAAA="};

  const CSS = `
.pm{--s:220px;position:absolute;left:0;bottom:0;width:var(--s);cursor:pointer;will-change:transform;direction:ltr;-webkit-tap-highlight-color:transparent}
.pm *{box-sizing:border-box}
.pm-flip{transition:transform .25s}
.pm.pm-left .pm-flip{transform:scaleX(-1)}
.pm-roller{position:relative;transform-origin:50% 55%}
.pm-panda{position:relative;width:100%;aspect-ratio:1002/912;transform-origin:50% 97%;animation:pm-breathe 3.2s ease-in-out infinite}
.pm-panda::before{content:"";position:absolute;left:24%;right:24%;bottom:.5%;height:5%;border-radius:50%;background:#5B21B6;opacity:.16;filter:blur(4px)}
.pm-panda img{position:absolute;inset:0;width:100%;height:100%;user-select:none;-webkit-user-drag:none;pointer-events:none}
@keyframes pm-breathe{50%{transform:scale(1.018,.984)}}
.pm-arm{transition:transform .35s cubic-bezier(.3,1.4,.5,1)}
.pm-armL{transform-origin:17.56% 51.54%;animation:pm-swayL 3.2s ease-in-out infinite}
.pm-armR{transform-origin:82.44% 51.54%;animation:pm-swayR 3.2s ease-in-out infinite}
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
