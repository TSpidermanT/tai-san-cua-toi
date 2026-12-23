'use strict';
/* Các hàm đọc dữ liệu từng nguồn. Mọi giá vàng bạc trả về VND mỗi CHỈ. */
const { norm, info, english } = require('../match.js');
const NAMES = { sjc: 'Vàng miếng SJC', nhan: 'Vàng nhẫn trơn 9999', nt9999: 'Nữ trang 24K (999.9)', nt999: 'Nữ trang 999', nt99: 'Nữ trang 99', nt75: 'Nữ trang 18K (75%)', nt58: 'Nữ trang 14K (58,5%)', nt41: 'Nữ trang 10K (41,7%)', bac: 'Bạc 999 miếng, thỏi' };
const num = s => { const n = Number(String(s == null ? '' : s).replace(/[^\d]/g, '')); return n || 0; };
const RANGE = { gold: [2e6, 6e7], silver: [3e4, 2e6] };
const ok = (t, b, s) => { const [lo, hi] = t === 'bac' ? RANGE.silver : RANGE.gold; return s > lo && s < hi && b > lo && b <= s * 1.001; };
const put = (o, t, buy, sell) => { if (!o[t] && ok(t, buy, sell)) o[t] = { buy, sell }; };

function sjc(json) {
  const o = {}, d = (json.data || []); const b = d.filter(x => x.BranchName === (d[0] || {}).BranchName);
  for (const x of b) { const n = norm(x.TypeName), buy = x.BuyValue / 10, sell = x.SellValue / 10;
    if (/^vang sjc 1l/.test(n)) put(o, 'sjc', buy, sell); else if (/nhan sjc.*1 chi/.test(n)) put(o, 'nhan', buy, sell);
    else if (/nu trang 99,99/.test(n)) put(o, 'nt9999', buy, sell); else if (/nu trang 99%/.test(n)) put(o, 'nt99', buy, sell);
    else if (/nu trang 75/.test(n)) put(o, 'nt75', buy, sell); else if (/nu trang 58/.test(n)) put(o, 'nt58', buy, sell); else if (/nu trang 41/.test(n)) put(o, 'nt41', buy, sell); }
  return o;
}
function pnj(json) {
  const o = {}, M = { SJC: 'sjc', N24K: 'nhan', '24K': 'nt9999', 999: 'nt999', 99: 'nt99', 75: 'nt75', 58.5: 'nt58', 41: 'nt41' };
  for (const x of json.data || []) if (M[x.masp]) put(o, M[x.masp], num(x.giamua) * 1000, num(x.giaban) * 1000);
  return o;
}
function rows(html) {
  return [...String(html).matchAll(/<tr[\s\S]*?<\/tr>/gi)].map(m => [...m[0].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(c => c[1].replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/\s+/g, ' ').trim()));
}
function doji(html) {
  const o = {};
  for (const c of rows(html)) { if (c.length < 4) continue; const n = norm(c[1]), b = num(c[2]) * 1000, s = num(c[3]) * 1000;
    if (/^vang mieng sjc/.test(n)) put(o, 'sjc', b, s); else if (/^nhan tron 9999/.test(n)) put(o, 'nhan', b, s);
    else if (/^nu trang 9999$/.test(n)) put(o, 'nt9999', b, s); else if (/^nu trang 999$/.test(n)) put(o, 'nt999', b, s); else if (/^nu trang 99$/.test(n)) put(o, 'nt99', b, s);
    else if (/^bac doji 99\.9 - 1 luong/.test(n)) put(o, 'bac', b / 10, s / 10); }
  return o;
}
function phuquy(html) {
  const o = {};
  for (const c of rows(html)) { if (c.length < 3) continue; const n = norm(c[0]), b = num(c[1]), s = num(c[2]);
    if (/^vang mieng sjc/.test(n)) put(o, 'sjc', b, s); else if (/^nhan tron/.test(n)) put(o, 'nhan', b, s);
    else if (/^vang trang suc 999\.9/.test(n)) put(o, 'nt9999', b, s); else if (/^vang trang suc 999$/.test(n)) put(o, 'nt999', b, s); else if (/^vang trang suc 99$/.test(n)) put(o, 'nt99', b, s);
    else if (/^bac thoi phu quy 999/.test(n)) put(o, 'bac', b, s); }
  return o;
}
/* res: {tên shop: {loại:{buy,sell}}}; prev: bảng giá lần trước */
function combine(res, prev, date) {
  const types = {};
  for (const t of Object.keys(NAMES)) {
    const src = Object.entries(res).filter(([, r]) => r[t]).map(([shop, r]) => ({ shop, buy: r[t].buy, sell: r[t].sell }));
    if (src.length) { const a = k => Math.round(src.reduce((x, y) => x + y[k], 0) / src.length); types[t] = { name: NAMES[t], sell: a('sell'), buy: a('buy'), date, sources: src }; }
    else if (prev && prev.types && prev.types[t]) types[t] = prev.types[t];
  }
  return { updated: date, types };
}
const KEEP = /pokemon|one ?piece|\btcg\b|figure|mo hinh|gundam|nendoroid|funko|figma|amiibo/;
/* Shopify/Haravan dùng title/handle; Sapo (NINTCG) dùng name/alias */
/* lang: ngôn ngữ mặc định, hoặc hàm đoán từ tên khi shop không ghi */
function haravan(products, shop, base, lang) {
  return products.map(p => { const title = ent(p.title || p.name || '').trim(); const v = (p.variants || []).filter(x => +x.price > 0); if (!v.length) return null;
    const extra = [p.product_type, Array.isArray(p.tags) ? p.tags.join(',') : p.tags].join(' '); if (!KEEP.test(norm(title + ' ' + extra))) return null;
    const live = v.filter(x => x.available); const price = Math.min(...(live.length ? live : v).map(x => +x.price)); if (price < 10000) return null;
    const i = info(title, extra); if (!i.lang && i.game !== 'other') i.lang = (typeof lang === 'function' ? lang(title, i) : lang) || ''; const img = (p.image && p.image.src) || (p.images && typeof p.images[0] === 'string' && p.images[0]) || (p.images && p.images[0] && p.images[0].src) || '';
    return { id: shop + ':' + p.id, shop, title, name: english(title), price, stock: !!p.available, url: base + (p.handle ? '/products/' + p.handle : '/' + p.alias), img: img.replace(/^\/\//, 'https://'), ...i }; }).filter(Boolean);
}
const ent = s => String(s).replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&amp;/g, '&').replace(/&quot;/g, '"');
function woo(products, shop) {
  return products.map(p => { const price = +p.prices.price / 10 ** (p.prices.currency_minor_unit || 0); if (!(price >= 10000)) return null; const t = ent(p.name).trim();
    const extra = (p.categories || []).map(c => ent(c.name)).join(' ');
    return { id: shop + ':' + p.id, shop, title: t, name: english(t), price, stock: !!p.is_in_stock, url: p.permalink, img: (p.images && p.images[0] && (p.images[0].thumbnail || p.images[0].src)) || '', ...info(t, extra + ' pokemon') }; }).filter(Boolean);
}
/* Dòng gọn: [productId, tên, số thẻ, độ hiếm, vị trí bộ, giá USD, kiểu in] */
function tcg(products, prices, gi) {
  const by = {}; for (const x of prices) { const p = x.marketPrice || x.midPrice; if (p) (by[x.productId] = by[x.productId] || []).push([p, x.subTypeName || '']); }
  const out = [];
  for (const p of products) { const ex = k => { const e = (p.extendedData || []).find(z => z.name === k); return e ? e.value : ''; };
    for (const [pr, sub] of by[p.productId] || []) out.push([p.productId, p.name, ex('Number'), ex('Rarity'), gi, pr, sub]); }
  return out;
}
/* Rachel TCG: bản Anh One Piece luôn ghi English Version; Pokémon bản Nhật ghi mã bộ, bản Anh thì không */
const rachel = (t, i) => i.game === 'onepiece' ? 'JP' : i.code || /mega expansion|sealed case sv/i.test(t) ? 'JP' : 'EN';
/* Shop bán nhiều thẻ lẻ và phụ kiện: chỉ giữ hộp, gói nguyên seal */
const sealed = l => l.filter(x => !['other', 'figure'].includes(x.kind) && x.game !== 'other' && !/lá bài lẻ|thẻ hình|mystery/i.test(x.title));
module.exports = { rachel, sealed, sjc, pnj, doji, phuquy, combine, haravan, woo, tcg, NAMES, rows };
