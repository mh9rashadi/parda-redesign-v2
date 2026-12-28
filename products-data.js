/* Parda prototype · the demo shop's products, ONE source (2026-12-16 full QA Q16/Q25).
   Read by screens/s-products-02.html (product page) and screens/s-product-02.html (?mode=edit form), so the edit form always
   shows the same data as the page it edits. Edits the seller saves (stock sheet, edit form) live in pd-seller.pedits[key]
   (PD.seller.pedit, app.js) and are applied on top by PD_CATALOG.get(key) here and by the products list (s-products-01).
   stock: a number, or null = «همیشه» (unlimited, not counted). models: [[value of opt 1, value of opt 2 …, price, stock], …]. */
window.PD_CATALOG = (function () {
  var C = {
    kole:  { name: 'کوله چرمی دست‌دوز', price: 1250000, code: 'کوله', tok: 'Sara7xQ2mBn4Lp9tWv1cZr8dYe3hKf6J', sold: 3, img: '', ph: ['', 'b'],
             cat: 'کوله‌پشتی', weight: 650, desc: 'چرم طبیعی، دوخت دست، بند قابل تنظیم.', act: 'start',
             opts: [['رنگ', ['مشکی', 'قهوه‌ای', 'عسلی']], ['سایز', ['کوچک', 'بزرگ']]],
             models: [['مشکی', 'کوچک', 1250000, 4], ['مشکی', 'بزرگ', 1380000, 3], ['قهوه‌ای', 'کوچک', 1250000, 5], ['قهوه‌ای', 'بزرگ', 1380000, 2], ['عسلی', 'کوچک', 1290000, 0], ['عسلی', 'بزرگ', 1420000, 0]] },
    shal:  { name: 'شال نخی بهاره', price: 480000, code: 'شال', tok: 'Shal4mK9pRt2Xw7bNq5vLc8zDy1gHj3F', stock: null, sold: 11, img: 'b', ph: ['b'], cat: 'شال و روسری', weight: 120, desc: 'نخ خالص، مناسب بهار و تابستان.', act: 'start' },
    kolah: { name: 'کلاه بافت زمستانی', price: 320000, code: 'کلاه', tok: 'Kolah2bH6sTn8Qx4mVr9wPc1zLd5yGf7', stock: 1, sold: 0, img: 'c', ph: ['c'], cat: '', weight: 0, desc: '', act: 'draft' },
    kif:   { name: 'کیف دوشی کوچک', price: 890000, code: 'کیف', tok: 'Kif8dB3nWq6Zt1xMv4pRc9sLy2hGj5Fa', stock: 2, sold: 7, img: '', ph: [''], cat: 'کیف دوشی زنانه', weight: 300, desc: '', act: 'save' },
    dast:  { name: 'دستبند مهره‌ای', price: 210000, code: 'دستبند', tok: 'Dast5nD1kXq8Wt3bMv6pRc2zLy9hGj4F', stock: 0, sold: 5, img: 'b', ph: ['b'], cat: 'دستبند', weight: 40, desc: '', act: 'start' }
  };
  // installments show only with a category AND when cashOnly is off (same rule as s-product-02 drawCat)
  function inst(p) {
    if (p.cashOnly) return 'خاموش (فقط نقدی)';
    return p.cat ? 'نمایش داده می‌شود' : 'بدون دسته، خرید قسطی نمایش داده نمی‌شود';
  }
  // 2026-12-18 final review (#27): kolah's stock is 1, the value of the home low-stock notification (ai-data LOW) and the ?stock=low sheet (was 5)
  // 2026-12-18 final review (#23/#24): the edit form saves desc / weight / cat and the models' prices too (mprices), status (st: live|draft|stopped), del
  function get(key) {
    var b = C[key]; if (!b) return null;
    var p = JSON.parse(JSON.stringify(b)), e = (window.PD && PD.seller && PD.seller.pedit) ? PD.seller.pedit(key) : null;
    if (e) {
      ['name', 'price', 'code', 'stock', 'desc', 'weight', 'cat', 'cashOnly'].forEach(function (k) { if (e[k] !== undefined) p[k] = e[k]; });
      if (e.models && p.models) e.models.forEach(function (n, i) { if (p.models[i]) p.models[i][p.models[i].length - 1] = n; });
      if (e.mprices && p.models) e.mprices.forEach(function (n, i) { if (p.models[i] && n) p.models[i][p.models[i].length - 2] = n; });
    }
    if (p.models) { p.stock = p.models.reduce(function (s, m) { return s + m[m.length - 1]; }, 0); p.price = Math.min.apply(null, p.models.map(function (m) { return m[m.length - 2]; })); }
    p.inst = inst(p);
    return p;
  }
  return { keys: Object.keys(C), get: get };
})();
