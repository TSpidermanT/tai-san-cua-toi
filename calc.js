/* Phép tính tài sản. Dùng chung cho app và cho bài kiểm tra. */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.Calc = f(); })(this, function () {
  const DAY = 864e5;
  const toD = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  const toS = t => new Date(t).toISOString().slice(0, 10);
  const days = (a, b) => Math.round((toD(b) - toD(a)) / DAY);
  function addMonths(s, n) {
    const [y, m, d] = s.split('-').map(Number);
    const last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate();
    return toS(Date.UTC(y, m - 1 + n, Math.min(d, last)));
  }
  const interest = (p, rate, n) => p * rate / 100 * n / 365;

  /* s: {principal, rate(%/năm), start, term(tháng, 0 = không kỳ hạn), pay: end|month|quarter|upfront, roll: none|all|principal} */
  function savings(s, today, demandRate) {
    const P0 = +s.principal, r = +s.rate, term = +s.term || 0, dr = demandRate == null ? 0.1 : +demandRate;
    if (today < s.start) return { cost: P0, value: P0, earned: 0, received: 0, sellNow: P0, matured: false, maturity: term ? addMonths(s.start, term) : null, atMaturity: term ? interest(P0, r, days(s.start, addMonths(s.start, term))) : null };
    if (!term) {
      const e = interest(P0, r, days(s.start, today));
      return { cost: P0, value: P0 + e, earned: e, received: 0, sellNow: P0 + e, matured: false, maturity: null, atMaturity: null };
    }
    let k = 0, P = P0, past = 0, paid = 0, from = s.start, to = addMonths(s.start, term);
    // các kỳ đã trọn; mốc đáo hạn luôn tính từ ngày gửi gốc để không lệch ngày cuối tháng
    while (today >= to) {
      const i = interest(P, r, days(from, to)); past += i;
      if (s.roll === 'all' && s.pay === 'end') P += i; else paid += i;
      k++; 
      if (!s.roll || s.roll === 'none') return { cost: P0, value: P0 + past, earned: past, received: 0, sellNow: P0 + past, matured: true, maturity: to, atMaturity: past };
      from = to; to = addMonths(s.start, term * (k + 1));
    }
    const cur = interest(P, r, days(from, today)), full = interest(P, r, days(from, to));
    let recv = 0;
    if (s.pay === 'upfront') recv = full;
    else if (s.pay === 'month' || s.pay === 'quarter') {
      const step = s.pay === 'month' ? 1 : 3; let last = from;
      for (let j = step; ; j += step) { const d = addMonths(s.start, term * k + j); if (d > today || d >= to) break; last = d; }
      recv = interest(P, r, days(from, last));
    }
    const early = interest(P, Math.min(dr, r), days(from, today));
    return { cost: P0, value: P0 + past + cur, earned: past + cur, received: paid + recv, sellNow: P0 + past + early, matured: false, maturity: to, atMaturity: past + full };
  }

  /* Khối lượng quy về chỉ. 1 lượng = 10 chỉ = 37,5 g */
  const UNIT = { phan: 0.1, chi: 1, luong: 10, gram: 1 / 3.75, kg: 1000 / 3.75 };
  function metal(m, prices) {
    const chi = +m.qty * UNIT[m.unit], cost = +m.qty * +m.price;
    const p = prices && prices[m.type];
    if (m.type !== 'khac' && p && p.sell) return { cost, chi, value: chi * p.sell, sellNow: chi * (p.buy || p.sell), src: 'market', unitNow: p.sell * UNIT[m.unit] };
    if (+m.manual) return { cost, chi, value: +m.qty * +m.manual, sellNow: +m.qty * +m.manual, src: 'manual', unitNow: +m.manual };
    return { cost, chi, value: cost, sellNow: cost, src: 'cost', unitNow: +m.price };
  }

  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const median = a => { const b = [...a].sort((x, y) => x - y), h = b.length >> 1; return b.length % 2 ? b[h] : (b[h - 1] + b[h]) / 2; };
  /* Trung bình các cửa hàng: mỗi shop một giá, ưu tiên hàng còn bán, từ 3 shop trở lên thì bỏ giá lệch quá 40% so với trung vị */
  function shopAverage(list) {
    let l = (list || []).filter(x => x && x.price > 0); if (!l.length) return null;
    const live = l.filter(x => x.stock); const inStock = live.length > 0; if (inStock) l = live;
    const by = {}; l.forEach(x => (by[x.shop] = by[x.shop] || []).push(x.price));
    let s = Object.entries(by).map(([shop, ps]) => ({ shop, price: mean(ps) }));
    let dropped = [];
    if (s.length >= 3) { const md = median(s.map(x => x.price)); dropped = s.filter(x => Math.abs(x.price / md - 1) > 0.4); s = s.filter(x => !dropped.includes(x)); }
    return { price: mean(s.map(x => x.price)), shops: s.map(x => x.shop), dropped: dropped.map(x => x.shop), inStock };
  }
  /* Có giá cá nhân thì số tiền nếu bán hôm nay tính theo giá đó; giá thị trường không đổi */
  function item(it, ...a) { const v = value(it, ...a); if (+it.priv) v.sellNow = +it.priv * (+it.qty || 1); return v; }
  /* it: {qty, price, kind, vn:[id], tcg:{cat,group,id,sub}, mode, manual, manualDate, last} */
  function value(it, shops, intl, fx, today) {
    const q = +it.qty || 1, cost = q * +it.price;
    const out = (u, src, x) => Object.assign({ cost, value: u * q, sellNow: u * q, unitNow: u, src }, x);
    if (it.mode === 'manual' && +it.manual) return out(+it.manual, 'manual', { date: it.manualDate });
    const vn = shopAverage((it.vn || []).map(id => shops && shops[id]));
    if (vn) return out(vn.price, 'vn', { shops: vn.shops, dropped: vn.dropped, inStock: vn.inStock, date: today });
    if (it.kind !== 'graded' && it.tcg && fx && intl) {
      const usd = intl[it.tcg.id + '|' + (it.tcg.sub || '')];
      if (usd) return out(usd * fx, 'intl', { usd, date: today });
    }
    if (+it.manual) return out(+it.manual, 'manual', { date: it.manualDate });
    if (it.last && it.last.price) return out(it.last.price, 'last', { date: it.last.date, from: it.last.src });
    return out(+it.price, 'cost');
  }
  const sum = l => l.reduce((a, x) => ({ cost: a.cost + x.cost, value: a.value + x.value, sellNow: a.sellNow + x.sellNow }), { cost: 0, value: 0, sellNow: 0 });
  const pct = x => x.cost ? (x.value - x.cost) / x.cost * 100 : 0;
  return { savings, metal, item, shopAverage, sum, pct, addMonths, days, UNIT, interest };
});
