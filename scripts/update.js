'use strict';
/* Chạy mỗi ngày trên GitHub Actions. Chỉ lấy giá công khai, không có dữ liệu tài sản cá nhân. */
const fs = require('fs'), path = require('path'), { execFile } = require('child_process');
const P = require('./parse.js');
const OUT = path.join(__dirname, '..', 'data'), UA = 'TaiSanCuaToi/1.0 (personal, non-commercial; daily)';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const today = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
const read = f => { try { return JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')); } catch { return null; } };
const write = (f, d) => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(d)); };
async function get(url, tries = 3) {
  for (let i = 1; ; i++) try {
    const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json,text/html' }, signal: AbortSignal.timeout(30000) });
    if (!r.ok) throw new Error('HTTP ' + r.status); return r;
  } catch (e) { if (i >= tries) throw new Error(url + ': ' + e.message); await sleep(2000 * i); }
}
const json = async u => (await get(u)).json();
/* Trang DOJI dựng bảng giá bằng script nên cần trình duyệt không giao diện (có sẵn trên máy GitHub). */
const dom = url => new Promise((res, rej) => execFile(process.env.CHROME || 'google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--virtual-time-budget=15000', '--dump-dom', url], { maxBuffer: 3e7, timeout: 60000 }, (e, out) => out ? res(out) : rej(e || new Error('trang trống'))));
const status = [];
async function step(name, fn) { try { const n = await fn(); status.push({ name, ok: n > 0, n, date: today }); console.log(n > 0 ? 'OK  ' : 'RỖNG', name, n); } catch (e) { status.push({ name, ok: false, n: 0, date: today }); console.log('LỖI ', name, e.message); } }

async function metals() {
  const res = {}, add = (k, r) => { res[k] = r; return Object.keys(r).length; };
  // sjc.com.vn từ chối truy cập từ GitHub (403); giá vàng miếng SJC lấy theo ba cửa hàng dưới đây
  await step('PNJ', async () => add('PNJ', P.pnj(await json('https://edge-api.pnj.io/ecom-frontend/v1/get-gold-price?zone=00'))));
  await step('DOJI', async () => add('DOJI', P.doji(await dom('https://banggia.doji.vn/gold-price'))));
  await step('Phú Quý', async () => { let r = P.phuquy(await (await get('https://phuquygroup.vn/')).text()); if (!Object.keys(r).length) r = P.phuquy(await dom('https://phuquygroup.vn/')); return add('Phú Quý', r); });
  const m = P.combine(res, read('metals.json'), today); write('metals.json', m);
  const h = read('metals-history.json') || {}; const row = {}; for (const [k, v] of Object.entries(m.types)) if (v.date === today) row[k] = [v.buy, v.sell];
  if (Object.keys(row).length) h[today] = row; write('metals-history.json', h);
}
async function shops() {
  const old = read('shops.json') || { list: [] }; let list = [];
  const keep = (shop, l) => { if (!l.length) l = old.list.filter(x => x.shop === shop); const seen = new Set(); list.push(...l.filter(x => !seen.has(x.id) && seen.add(x.id))); };
  async function hara(shop, base, fallback, all = '/collections/all', lang = '', pickOnly = x => x) {
    let l = [];
    await step(shop, async () => {
      const crawl = async (col, max) => { const r = []; let first = ''; for (let p = 1; p <= max; p++) { const d = (await json(`${base}${col}/products.json?limit=250&page=${p}`)).products || []; if (!d.length || String(d[0].id) === first) break; first = String(d[0].id); r.push(...d); await sleep(400); } return r; };
      let raw = []; try { raw = await crawl(all, 60); } catch (e) { console.log('  ', shop, e.message); }
      l = pickOnly(P.haravan(raw, shop, base, lang));
      if (l.length < 20) for (const c of fallback) try { l.push(...P.haravan(await crawl('/collections/' + c, 20), shop, base, lang)); } catch (e) { console.log('  ', c, e.message); }
      return l.length; });
    keep(shop, l);
  }
  await hara('nShop', 'https://www.nshop.com.vn', ['one-piece-card-game', 'the-bai-pokemon-tcg-ocg-chinh-hang']);
  await hara('GameUS', 'https://gameus.com.vn', ['onepiece-tcg'], '/collections/all', 'EN'); // hàng Nhật được ghi rõ trong tên
  await hara('NINTCG', 'https://nintcg.com', [], '', 'EN');
  await hara('Rachel TCG', 'https://racheltcg.com', [], '/collections/all', P.rachel, P.sealed);
  await hara('Kawaii Kulture', 'https://kawaikulture.vn', [], '', '', P.sealed);
  await hara('Dannam TCG', 'https://dannamtcg.vn', [], '', 'EN', P.sealed);
  let b = []; await step('BulbaShop', async () => { for (let p = 1; p <= 20; p++) { const d = await json(`https://bulbashop.com/wp-json/wc/store/v1/products?per_page=100&page=${p}`); b.push(...P.woo(d, 'BulbaShop')); if (d.length < 100) break; await sleep(400); } return b.length; }); keep('BulbaShop', b);
  write('shops.json', { updated: today, list });
}
async function intl() {
  let fx = read('fx.json');
  await step('Tỷ giá USD', async () => { const v = (await json('https://open.er-api.com/v6/latest/USD')).rates.VND; if (!(v > 15000 && v < 60000)) throw new Error('tỷ giá lạ ' + v); fx = { date: today, usd: v }; return 1; });
  if (fx) write('fx.json', fx);
  const base = 'https://tcgcsv.com/tcgplayer/';
  for (const [cat, name] of [[3, 'Pokémon EN'], [85, 'Pokémon JP'], [68, 'One Piece EN']]) await step('TCGplayer ' + name, async () => {
    const had = read(`tcg-${cat}.json`); if (had && had.updated === today) return had.rows.length; // TCGCSV chỉ đổi giá mỗi ngày một lần
    const gs = (await json(base + cat + '/groups')).results, groups = [], rows = [];
    for (const g of gs) try {
      const pr = (await json(`${base}${cat}/${g.groupId}/products`)).results; await sleep(120);
      const pc = (await json(`${base}${cat}/${g.groupId}/prices`)).results; await sleep(120);
      const r = P.tcg(pr, pc, groups.length); if (!r.length) continue;
      groups.push([g.groupId, g.name]); rows.push(...r);
      const o = {}; r.forEach(x => o[x[0] + '|' + x[6]] = x[5]); write(`g/${g.groupId}.json`, o);
    } catch (e) { console.log('  ', e.message); }
    if (rows.length) write(`tcg-${cat}.json`, { updated: today, groups, rows }); return rows.length; });
}
(async () => {
  const only = process.argv[2];
  if (!only || only === 'metals') await metals(); if (!only || only === 'shops') await shops(); if (!only || only === 'intl') await intl();
  write('status.json', { updated: today, sources: status });
  if (!status.some(s => s.ok)) process.exit(1);
})();
