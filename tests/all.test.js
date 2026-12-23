const t = require('node:test'), a = require('node:assert'), C = require('../calc.js'), M = require('../match.js'), P = require('../scripts/parse.js');
const near = (x, y, e = 1) => a.ok(Math.abs(x - y) <= e, x + ' khác ' + y);
const S = o => ({ principal: 100e6, rate: 6, start: '2026-01-01', term: 12, pay: 'end', roll: 'none', ...o });
t('tiết kiệm: nửa chừng, đáo hạn, tái tục', () => {
  near(C.savings(S(), '2026-07-02').earned, 100e6 * .06 * 182 / 365);
  let r = C.savings(S(), '2027-03-01'); near(r.value, 106e6); a.ok(r.matured);
  r = C.savings(S({ roll: 'all' }), '2028-01-01'); near(r.value, 106e6 * 1.06);
  r = C.savings(S({ roll: 'principal' }), '2028-01-01'); near(r.value, 112e6);
  near(C.savings(S({ pay: 'upfront' }), '2026-01-01').received, 6e6);
  near(C.savings(S({ pay: 'month' }), '2026-03-15').received, 100e6 * .06 * 59 / 365);
  near(C.savings(S(), '2026-07-02', .1).sellNow, 100e6 + 100e6 * .001 * 182 / 365);
  near(C.savings(S(), '2025-12-01').value, 100e6);
  near(C.savings(S({ term: 0, rate: .5 }), '2027-01-01').earned, 5e5);
});
t('cuối tháng không trượt ngày', () => { a.equal(C.addMonths('2026-01-31', 1), '2026-02-28'); const r = C.savings(S({ start: '2026-01-31', term: 1, roll: 'all' }), '2026-03-15'); a.equal(r.maturity, '2026-03-31'); });
const sj = { data: [['Vàng SJC 1L, 10L, 1KG', 130.5e6, 134.5e6], ['Vàng SJC 0.5 chỉ, 1 chỉ, 2 chỉ', 130.5e6, 134.53e6], ['Vàng nhẫn SJC 99,99% 1 chỉ, 2 chỉ, 5 chỉ', 130.3e6, 134.3e6], ['Nữ trang 99,99%', 129.8e6, 133.8e6], ['Nữ trang 99%', 125475247, 132475247], ['Nữ trang 75%', 90710036, 100510036]].map(([TypeName, BuyValue, SellValue]) => ({ TypeName, BranchName: 'Hồ Chí Minh', BuyValue, SellValue })) };
const pj = { data: [['SJC', '13450', '13050'], ['N24K', '12900', '12450'], ['24K', '12750', '12300'], ['75', '9563', '8943'], ['RAW_9999', '', '11800']].map(([masp, giaban, giamua]) => ({ masp, giaban, giamua })) };
const tr = r => '<table>' + r.map(c => '<tr>' + c.map(x => `<td><p>${x}</p></td>`).join('') + '</tr>').join('') + '</table>';
const dj = tr([['1', 'BẠC DOJI 99.9 - 1 LƯỢNG', '1,542', '1,612'], ['2', 'BẠC DOJI 99.9 - 5 LƯỢNG', '7,710', '8,060'], ['1', 'VÀNG MIẾNG SJC', '13,050', '13,450'], ['3', 'NHẪN TRÒN 9999 HƯNG THỊNH VƯỢNG', '12,980', '13,380'], ['6', 'NỮ TRANG 9999', '12,250', '12,650']]);
const pq = tr([['Vàng miếng SJC', '13,000,000', '13,450,000'], ['Nhẫn tròn Phú Quý 999.9', '13,000,000', '13,350,000'], ['Vàng trang sức 999.9', '12,700,000', '13,200,000'], ['Vàng 999.9 phi SJC', '11,650,000', '—'], ['Bạc thỏi Phú Quý 999 (1Kilo, 10 lượng, 5 lượng, 1 lượng)', '150,300', '154,900']]);
const comb = () => P.combine({ SJC: P.sjc(sj), PNJ: P.pnj(pj), DOJI: P.doji(dj), 'Phú Quý': P.phuquy(pq) }, null, '2026-12-22');
t('đọc giá vàng bạc và lấy trung bình', () => {
  const m = comb().types; a.equal(m.sjc.sources.length, 4); near(m.sjc.sell, 13.45e6); near(m.sjc.buy, (13.05e6 * 3 + 13e6) / 4);
  near(m.nhan.sell, (13.43e6 + 12.9e6 + 13.38e6 + 13.35e6) / 4); near(m.bac.sell, (161200 + 154900) / 2); a.equal(m.nt75.sources.length, 2);
  const old = P.combine({}, comb(), '2026-12-23'); a.equal(old.types.sjc.date, '2026-12-22');
});
t('kim loại: bán ra so giá gốc, quy đổi đơn vị', () => {
  const m = comb().types; let r = C.metal({ type: 'sjc', qty: 2, unit: 'luong', price: 120e6 }, m); near(r.value, 269e6); near(r.cost, 240e6); near(r.sellNow, 20 * m.sjc.buy);
  r = C.metal({ type: 'bac', qty: 1, unit: 'kg', price: 40e6 }, m); near(r.value, m.bac.sell * 1000 / 3.75);
  a.equal(C.metal({ type: 'khac', qty: 1, unit: 'chi', price: 5 }, m).src, 'cost');
});
t('trung bình shop: ưu tiên còn hàng, bỏ giá lệch', () => {
  const x = (shop, price, stock = true) => ({ shop, price, stock });
  near(C.shopAverage([x('A', 100), x('B', 120)]).price, 110); near(C.shopAverage([x('A', 100), x('B', 500, false)]).price, 100);
  const r = C.shopAverage([x('A', 100), x('B', 110), x('C', 300)]); near(r.price, 105); a.deepEqual(r.dropped, ['C']);
  near(C.shopAverage([x('A', 100), x('A', 200), x('B', 250)]).price, 200);
});
t('món sưu tầm: thứ tự nguồn giá', () => {
  const shops = { 1: { shop: 'A', price: 2e6, stock: true } }, intl = { '9|Holofoil': 10 };
  const it = { qty: 2, price: 1e6, kind: 'raw', vn: [1], tcg: { id: 9, sub: 'Holofoil' } };
  a.equal(C.item(it, shops, intl, 26000).value, 4e6); a.equal(C.item({ ...it, vn: [] }, shops, intl, 26000).value, 520000);
  a.equal(C.item({ ...it, vn: [], kind: 'graded' }, shops, intl, 26000).src, 'cost');
  a.equal(C.item({ ...it, vn: [7], tcg: null, last: { price: 5, date: 'x', src: 'vn' } }, shops, intl, 26000).src, 'last');
});
t('đọc tên sản phẩm thật của shop', () => {
  const i = (s, e) => { const r = M.info(s, e); return [r.game, r.kind, r.lang, r.code].join(); };
  a.equal(i('Thẻ bài TCG One Piece Booster Box : Heroines Edition Vol. 2  EB-05 (English)'), 'onepiece,box,EN,EB05');
  a.equal(i('Thẻ bài One Piece Card Game Booster Pack OP-08 Two Legends', 'TCG,One Piece OCG Jap'), 'onepiece,pack,JP,OP08');
  a.equal(i('ABYSS EYE (m5) – Mega Evolution Booster Box (30 packs) 2026 – Hộp thẻ bài Pokemon TCG chính hãng (Tiếng Nhật JPN)'), 'pokemon,box,JP,M5');
  a.equal(i('Abyss Eye (m5) - Mega Evolution Booster Pack (gói lẻ) 05 cards bản tiếng Nhật (Japanese JPN) 2026'), 'other,pack,JP,M5');
  a.equal(i('Thẻ bài Pokemon TCG ME05 Pitch Black Booster Pack tiếng Anh'), 'pokemon,pack,EN,ME05');
  a.equal(M.english('Thẻ bài Pokemon TCG ME05 Pitch Black Booster Pack tiếng Anh'), 'Pokemon TCG ME05 Pitch Black Booster Pack');
  a.equal(M.english('ABYSS EYE (m5) – Mega Evolution Booster Box (30 packs) 2026 – Hộp thẻ bài Pokemon TCG chính hãng (Tiếng Nhật JPN)'), 'ABYSS EYE (m5) – Mega Evolution Booster Box (30 packs) 2026');
});
t('ghép cùng món giữa các shop, không lẫn pack với box hay EN với JP', () => {
  const mk = (id, shop, title, price, x) => ({ id, shop, title, price, stock: true, ...M.info(title, x) });
  const p = mk(1, 'A', 'One Piece Booster Box OP-13 (Japanese)', 3e6), all = [p, mk(2, 'B', 'One Piece Card Game Booster Box OP-13 Carrying On His Will tiếng Nhật', 3.2e6), mk(3, 'B', 'One Piece Booster Pack OP-13 (Japanese)', 15e4), mk(4, 'B', 'One Piece Booster Box OP-13 (English)', 6e6), mk(5, 'C', 'One Piece Booster Box OP-14 (Japanese)', 3e6)];
  a.deepEqual(M.siblings(p, all).map(x => x.id), [2]);
});
t('dòng giá quốc tế', () => { const r = P.tcg([{ productId: 1, name: 'Luffy', extendedData: [{ name: 'Number', value: 'OP01-003' }] }], [{ productId: 1, marketPrice: null, midPrice: 3, subTypeName: 'Foil' }], 0); a.deepEqual(r, [[1, 'Luffy', 'OP01-003', '', 0, 3, 'Foil']]); });
if (process.env.SEED) { const m = comb(); }
module.exports = { sj, pj, dj, pq };
t('đọc sản phẩm Sapo (NINTCG) và tên thùng của BulbaShop', () => {
  const r = P.haravan([{ id: 1, name: '[Pre-Order] One Piece TCG - Booster Box OP-13', alias: 'op13', product_type: 'OP SEALED', tags: ['One Piece'], available: true, images: ['//x/y.jpg'], variants: [{ price: 5000000, available: true }] }], 'NINTCG', 'https://nintcg.com', 'EN')[0];
  a.deepEqual([r.name, r.url, r.lang, r.kind, r.code, r.img], ['One Piece TCG - Booster Box OP-13', 'https://nintcg.com/op13', 'EN', 'box', 'OP13', 'https://x/y.jpg']);
  const w = P.woo([{ id: 2, name: '30th Celebration Booster Bundle Sealed Case (25 bundles, 150 packs) 2026 &#8211; Thùng 25 hộp thẻ bài Pokemon TCG chính hãng (Tiếng Anh ENG)', prices: { price: '69750000', currency_minor_unit: 0 }, is_in_stock: true, images: [] }], 'BulbaShop')[0];
  a.deepEqual([w.kind, w.lang, w.name], ['case', 'EN', '30th Celebration Booster Bundle Sealed Case (25 bundles, 150 packs) 2026']);
});
t('ghép theo tên riêng của bộ trên tên thật', () => {
  const ok = (x, y) => M.similar(x, y) >= .6;
  a.ok(ok('Pokemon TCG Booster Box : Scarlet and Violet Paradox RIFT', 'Paradox Rift – Scarlet & Violet Booster Box (36 Packs) 2024 – Hộp thẻ bài Pokemon TCG chính hãng (Tiếng Anh ENG)'));
  a.ok(ok('Thẻ bài Pokemon TCG ME03 Mega Evolution Perfect Order Elite Trainer Box', 'PERFECT ORDER – Mega Evolution Elite Trainer Box (09 packs, 01 promo) 2026 – Hộp thẻ bài Pokemon'));
  a.ok(ok('Pokemon TCG - Scarlet & Violet: Shrouded Fable - Booster Pack', 'Shrouded Fable – Scarlet & Violet Booster Pack (10 cards) 2024 – Gói thẻ bài Pokemon TCG'));
  a.ok(!ok('First Partner Illustration Collection Series 3', 'Thẻ bài Pokemon TCG First Partner Illustration Collection Series 2 tiếng Anh'));
  a.ok(!ok('Pokemon TCG Booster Box : Mega Evolution', 'NIHIL ZERO (m3) Mega Zygarde ex – Mega Evolution Booster Box (30 packs) 2026'));
  a.ok(!ok('Pokemon TCG: Charizard ex Special Premium Collection', 'Charizard ex Super Premium Collection (SPC) (Scarlet & Violet)'));
  a.equal(M.info('Pokemon TCG Half Booster Box : Mega Evolution Chaos Rising').kind, 'half');
});
t('tách các loại hộp dễ lẫn', () => {
  const k = s => M.info(s).kind;
  a.equal(k('Pokemon TCG Center Elite Trainer Box : Mega Evolution Pitch Black'), 'pcetb'); a.equal(k('Pokemon TCG Elite Trainer Box : Mega Evolution Pitch Black'), 'etb');
  a.equal(k('Pokemon TCG : 30th Celebration 2-Pack Trainer Elite Box and Booster Bundle'), 'combo'); a.equal(k('30th Celebration Mini Tin (random design, 02 packs) 2026'), 'minitin'); a.equal(k('Pokemon TCG : 30th Celebration Ex Tin'), 'tin');
  a.equal(k('Pokemon TCG 3 Pack Blister : Mega Evolution Perfect - Order'), 'blister'); a.equal(k('PERFECT ORDER – Mega Evolution Booster Box (36 Packs) 2026 – Hộp thẻ bài'), 'box'); a.equal(k('PERFECT ORDER – Mega Evolution Elite Trainer Box (09 packs, 01 promo) 2026'), 'etb');
  a.ok(M.similar('Pokemon TCG Booster Box : Scarlet & Violet Base Set SV01', 'MEGA EVOLUTION Base Set Booster Box (36 Packs) 2025') < .6);
});

t('ba shop mới: tên thật, ngôn ngữ, loại, lọc phụ kiện', () => {
  const mk = (n, o = {}) => ({ id: n, title: n, handle: 'x', product_type: 'Pokémon', available: true, variants: [{ price: '2000000', available: true }], ...o });
  const g = (n, l, o) => { const r = P.sealed(P.haravan([mk(n, o)], 'X', 'https://x.vn', l))[0]; return r ? [r.game, r.kind, r.lang, r.code].join() : ''; }, R = n => g(n, P.rachel);
  a.equal(R('Pokémon TCG: Nihil Zero M3-Booster Box'), 'pokemon,box,JP,M3'); a.equal(R('Pokémon TCG: Mega Dream EX High Class M2A - Booster Box'), 'pokemon,box,JP,M2A');
  a.equal(R('Pokémon TCG: Mega Evolution - Delta Reign Booster Box (36 Packs)'), 'pokemon,box,EN,'); a.equal(R('Pokémon TCG: MEGA Expansion 30th Celebration - Booster Box'), 'pokemon,box,JP,');
  a.equal(R('One Piece TCG: Heroines Edition - Extra Booster Box EB-03 (English Version)'), 'onepiece,box,EN,EB03'); a.equal(R("ONE PIECE Card Game Booster Box,The World's Strongest Warriors OP-17 (Pack of 24)"), 'onepiece,box,JP,OP17');
  a.equal(R('Pokemon Gem Pack Vol 5 CBB5 C Simplified Chinese Booster Box'), 'pokemon,box,CN,CBB5C'); a.equal(R('Pokémon TCG: Mega Evolution Ascended Heroes M2.5 (Case 10 box)'), 'pokemon,case,EN,');
  a.equal(R('Hộp Acrylic Bảo Vệ Pokémon Elite Trainer Box'), ''); a.equal(R('Pokémon TCG : Hộp thẻ bài 30th Celebration ex Box'), 'pokemon,set,EN,');
  a.equal(g('Hộp thẻ bài One Piece Card Game OP-17 世界最強の戦士 tiếng Nhật chính hãng - Japan', ''), 'onepiece,box,JP,OP17'); a.equal(g('Hộp thẻ bài Munikis Zero M3 Booster Box tiếng Nhật chính hãng - Japan Pokemon SEALED', ''), 'pokemon,box,JP,M3');
  a.equal(g("Thẻ hình Pokemon Iono's Bellibolt ex SAR 236/193 - Lá bài lẻ Mega Dream ex M2a tiếng Nhật chính hãng", ''), ''); a.equal(g('Album Sưu Tập Ultra Pro Pokemon 9-Pocket Binder Pitch Black', 'EN'), '');
  a.equal(g('Bộ Cờ Chiến Thuật Pokemon Bộ Cờ Mở Rộng - ME05 Mega Evolution - Pitch Black Booster Display Box 18 pack - Tiếng Anh', 'EN'), 'pokemon,half,EN,ME05'); a.equal(g('Hộp Thẻ Bài One Piece Starter Deck RED Monkey.D.Luffy ST-31', 'EN'), 'onepiece,deck,EN,ST31');
  a.equal(M.english('Pokémon TCG: Hộp thẻ bài Mega Evolution Delta Reign Build & Battle Box'), 'Pokémon TCG: Mega Evolution Delta Reign Build & Battle Box'); a.equal(M.english('Gói thẻ bài Pitch Black Booster Pack tiếng Anh chính hãng'), 'Pitch Black Booster Pack');
});
t('ghép shop mới với shop cũ, tách slim, jumbo, số pack', () => {
  let n = 0; const mk = (shop, title, price, l) => { const i = M.info(title, ''); i.lang = i.lang || l; return { id: ++n, shop, title, price, stock: true, ...i }; };
  const B = 'Hộp thẻ bài Pokemon TCG chính hãng (Tiếng Nhật JPN)', all = [mk('Bulba', 'NIHIL ZERO (m3) – Mega Evolution Booster Box (30 packs) 2026 – ' + B, 285e4), mk('Rachel', 'Pokémon TCG: Nihil Zero M3-Booster Box', 22e5, 'JP'), mk('Kawaii', 'Hộp thẻ bài Munikis Zero M3 Booster Box tiếng Nhật chính hãng - Japan Pokemon SEALED', 25e5),
    mk('Bulba', '30th Celebration (M6a) – Booster Box (20 packs) 2026 – ' + B, 475e4), mk('Rachel', 'Pokémon TCG: MEGA Expansion 30th Celebration - Booster Box', 55e5, 'JP')];
  a.deepEqual(M.siblings(all[0], all).map(x => x.id), [2, 3]); a.deepEqual(M.siblings(all[3], all).map(x => x.id), [5]);
  const c = [mk('Bulba', 'White Flare (CSV10.6C) Slim Booster Box (15 packs) 2026 Pokemon', 1e6, 'CN'), mk('Y', 'White Flare (CSV10.6C) Jumbo Booster Box (06 packs) 2026 Pokemon', 11e5, 'CN')]; a.equal(M.siblings(c[0], c).length, 0);
  const e = [mk('G', 'Pokemon TCG Booster Box : Mega Evolution Delta Reign', 5999e3, 'EN'), mk('Rachel', 'Pokémon TCG: Mega Evolution - Delta Reign Booster Box (36 Packs)', 58e5, 'EN')]; a.equal(M.siblings(e[0], e).length, 1);
});
t('giá cá nhân chỉ đổi số tiền nếu bán', () => { const r = C.item({ qty: 2, price: 1e6, kind: 'sealed', vn: [1], priv: 15e5 }, { 1: { shop: 'A', price: 2e6, stock: true } }, {}, 26000); a.equal(r.value, 4e6); a.equal(r.sellNow, 3e6); a.equal(r.src, 'vn'); });

t('các cặp từng ghép sai trên dữ liệu thật', () => {
  let n = 0; const mk = (title, price = 2e6, l = 'EN') => { const i = M.info(title, ''); i.lang = i.lang || l; return { id: ++n, shop: 's' + n, title, price, stock: true, ...i }; };
  const m = (x, y, l) => { const p = [mk(x, 2e6, l), mk(y, 2e6, l)]; return M.siblings(p[0], p).length; };
  for (const [x, y, l] of [['Pokemon TCG Haft Booster Box : Mega Evolution Delta Reign', 'Pokémon TCG: Mega Evolution - Delta Reign Booster Box (36 Packs)'], ['Pokemon TCG : Mega Evolution Delta Reign Build & Battle Box', 'Pokémon TCG: Sword & Shield Chilling Reign Build & Battle Box'],
    ['Pokemon TCG : Phantasmal Flames Build & Battle Box', 'Pokémon TCG: Scarlet & Violet—Obsidian Flames Build & Battle Box'], ['Thẻ bài TCG One Piece Booster Box : Reasure Chest Vol.2 TC-02 OP-17', "Hộp Thẻ Bài One Piece OP-17 The World's Strongest Warriors Booster Box"],
    ['Pokémon TCG: Unova Mini Tin Display Box (8 Tins)', 'Hộp Thẻ Bài Pokemon Mega Heroes Mini Tin Display'], ['Pokemon TCG 3 Pack Blister : 30th Celebration Tech Sticker', 'Hộp Thẻ Bài Pokemon 30th Celebration 2-Pack Blister'], ['Pokémon TCG: White Flare SV11W - Deluxe Booster Box', 'White Flare (sv11w) – Booster Box (20 packs) Pokemon', 'JP'],
    ['Pokemon TCG : Pokemon Day 2027 Collection', 'Hộp Thẻ Bài Pokemon Day 2026 Collection'], ['Pokemon TCG : Mega Charizard X ex Ultra-Premium Collection', 'CHARIZARD – Sword & Shield Ultra Premium Collection Pokemon']]) a.equal(m(x, y, l), 0, x + ' / ' + y);
  for (const [x, y, l] of [['Pokemon TCG : Prismatic Evolutions Mini Tin', 'Hộp Thẻ Bài Pokemon Prismatic Evolutions Mini Tin Flareon'], ['Pokemon TCG : Surging Sparks Build & Battle Box', 'Pokémon TCG: Scarlet & Violet-Surging Sparks Build & Battle Box'], ['One Piece TCG: The Time of Battle Booster Box OP-16', 'Hôp Thẻ Bài One Piece OP16 The Time of Battle Booster Box'],
    ['Pokemon TCG Half Booster Box : Mega Evolution Pitch Black', 'Bộ Cờ Chiến Thuật Pokemon Bộ Cờ Mở Rộng - ME05 Mega Evolution - Pitch Black Booster Display Box 18 pack - Tiếng Anh'], ['Pokemon TCG : 30th Celebration Ex Tin', 'Hộp Thẻ Bài Pokemon 30th Celebration ex Tin Greninja ex']]) a.equal(m(x, y, l), 1, x + ' / ' + y);
});
