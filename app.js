'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const DEMO = window.DEMO || null;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const NF = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }), QF = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 3 });
const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
const dmy = s => s ? s.split('-').reverse().join('/') : '';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const hid = () => S.settings.hide;
const vnd = n => hid() ? '••••••' : NF.format(Math.round(n)) + ' ₫';
const short = n => { if (hid()) return '••••'; const a = Math.abs(n), s = n < 0 ? '−' : ''; const f = (x, u) => s + x.toLocaleString('vi-VN', { maximumFractionDigits: x < 10 ? 2 : 1 }) + ' ' + u; return a >= 1e9 ? f(a / 1e9, 'tỷ') : a >= 1e6 ? f(a / 1e6, 'tr') : s + NF.format(a) + ' ₫'; };
const pc = p => (p > 0 ? '+' : p < 0 ? '−' : '') + Math.abs(p).toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
const cls = d => Math.round(d) > 0 ? 'up' : Math.round(d) < 0 ? 'down' : '';
const sgn = d => (Math.round(d) > 0 ? '+' : Math.round(d) < 0 ? '−' : '');
const gain = (v, big) => { const d = v.value - v.cost; return `<span class="${cls(d)}">${hid() ? '' : sgn(d) + (big ? vnd(Math.abs(d)) : short(Math.abs(d))) + ' '}${big && !hid() ? '(' + pc(Calc.pct(v)) + ')' : pc(Calc.pct(v))}</span>`; };
const I = { home: '<path d="M4 20V9l8-5 8 5v11H4zM9 20v-6h6v6"/>', s: '<path d="M4 5h7a3 3 0 0 1 1 2v13a3 3 0 0 0-2-1H4zM20 5h-7a3 3 0 0 0-1 2v13a3 3 0 0 1 2-1h6z"/>', m: '<path d="M8 6h8l2 5H6zM4 13h7l1.500 5H2.500zM13 13h7l1.500 5h-9"/>', c: '<path d="M9 4h9a1.500 1.500 0 0 1 1.500 1.500v13A1.500 1.500 0 0 1 18 20H9a1.500 1.500 0 0 1-1.500-1.500v-13A1.500 1.500 0 0 1 9 4zM4.500 7v11"/><path d="M13.500 9l1 2.200 2.300.3-1.700 1.600.4 2.400-2-1.200-2 1.200.4-2.400-1.700-1.600 2.300-.3z"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', off: '<path d="M3 3l18 18M10 5.200A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3 3.700M6 7a17 17 0 0 0-4 5s4 7 10 7a10 10 0 0 0 4-.8"/>', set: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>' };
const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const CH = { s: 'Tiết kiệm', m: 'Kim loại quý', c: 'Đồ sưu tầm' };
const MT = { sjc: 'Vàng miếng SJC', nhan: 'Vàng nhẫn trơn 9999', nt9999: 'Nữ trang 24K (999.9)', nt999: 'Nữ trang 999', nt99: 'Nữ trang 99', nt75: 'Nữ trang 18K (75%)', nt58: 'Nữ trang 14K (58,5%)', nt41: 'Nữ trang 10K (41,7%)', bac: 'Bạc 999 miếng, thỏi', khac: 'Kim loại khác (tự nhập giá)' };
const UN = { luong: 'lượng', chi: 'chỉ', phan: 'phân', gram: 'gram', kg: 'kg' };
const PAY = { end: 'Cuối kỳ', month: 'Hằng tháng', quarter: 'Hằng quý', upfront: 'Đầu kỳ (trả trước)' };
const ROLL = { all: 'Tái tục cả gốc và lãi', principal: 'Tái tục gốc, lãi trả về tài khoản', none: 'Không tái tục' };
const KIND = { sealed: 'Box, pack còn seal', raw: 'Thẻ chưa chấm điểm', graded: 'Thẻ đã chấm điểm', other: 'Mô hình, đồ chơi khác' };
const TK = { box: 'sealed', pack: 'sealed', case: 'sealed', etb: 'sealed', bundle: 'sealed', half: 'sealed', combo: 'sealed', blister: 'sealed', pcetb: 'sealed', minitin: 'sealed', tin: 'sealed', set: 'sealed', deck: 'sealed', figure: 'other', other: 'sealed' };

/* ---------- lưu trữ: chỉ trên máy này ---------- */
const blank = () => ({ v: 1, savings: [], metals: [], items: [], settings: { hide: false, demand: 0.1 }, snaps: {}, lastBackup: '' });
let S = blank(), PH = {}, D = { metals: null, hist: {}, shops: null, byId: {}, intl: {}, fx: null, status: null, tcg: {} }, tab = 'home', sale = 0;
let dbp; const db = () => dbp || (dbp = new Promise((ok, no) => { const r = indexedDB.open('tai-san', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
const kvGet = async k => { const d = await db(); return new Promise((ok, no) => { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); };
const kvSet = async (k, v) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => ok(); t.onerror = t.onabort = () => no(t.error); }); };
async function save() { if (DEMO) return true; try { await kvSet('state', S); await kvSet('photos', PH); return true; } catch (e) { toast('Chưa lưu được: bộ nhớ điện thoại đầy hoặc bị chặn'); return false; } }
let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3200); };

/* ---------- giá thị trường ---------- */
const getJ = async f => { if (DEMO) return DEMO.data[f] || null; try { const r = await fetch('data/' + f); return r.ok ? await r.json() : null; } catch { return null; } };
async function loadMarket() {
  const [m, h, s, fx, st] = await Promise.all(['metals.json', 'metals-history.json', 'shops.json', 'fx.json', 'status.json'].map(getJ));
  if (m) D.metals = m; if (h) D.hist = h; if (s) { D.shops = s; D.byId = Object.fromEntries(s.list.map(x => [x.id, x])); } if (fx) D.fx = fx; D.status = st;
  await loadGroups(); 
}
async function loadGroups() {
  const g = [...new Set(S.items.filter(i => i.tcg).map(i => i.tcg.group))];
  (await Promise.all(g.map(x => getJ(`g/${x}.json`)))).forEach(o => o && Object.assign(D.intl, o));
}
const vS = s => Calc.savings(s, today(), S.settings.demand), vM = m => Calc.metal(m, D.metals && D.metals.types);
const vC = c => Calc.item(c, D.byId, D.intl, D.fx && D.fx.usd, D.shops ? D.shops.updated : today());
const totals = () => { const s = Calc.sum(S.savings.map(vS)), m = Calc.sum(S.metals.map(vM)), c = Calc.sum(S.items.map(vC)); return { s, m, c, all: Calc.sum([s, m, c]) }; };
async function snapshot() {
  for (const c of S.items) { const v = vC(c); if (v.src === 'vn' || v.src === 'intl') c.last = { price: v.unitNow, date: v.date, src: v.src }; }
  if (S.savings.length + S.metals.length + S.items.length) { const t = totals(); S.snaps[today()] = [t.all.cost, t.all.value].map(Math.round); }
  await save();
}

/* ---------- các màn hình ---------- */
const head = (t, extra = '') => `<header><h1>${t}</h1><div style="display:flex">${extra}<button class="ic" data-a="hide" aria-label="${hid() ? 'Hiện số tiền' : 'Ẩn số tiền'}">${ico(hid() ? 'off' : 'eye')}</button><button class="ic" data-a="settings" aria-label="Cài đặt và sao lưu">${ico('set')}</button></div></header>`;
function chart(pts, fmt) {
  if (pts.length < 2) return ''; const W = 340, H = 150, v = pts.map(p => p[1]), lo = Math.min(...v), hi = Math.max(...v), r = hi - lo || hi * .02 || 1;
  const X = i => 4 + i * (W - 8) / (pts.length - 1), Y = n => 26 + (1 - (n - lo) / r) * (H - 56);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Từ ${fmt(v[0])} ngày ${dmy(pts[0][0])} đến ${fmt(v[v.length - 1])} ngày ${dmy(pts[pts.length - 1][0])}"><polyline points="${pts.map((p, i) => X(i).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="2.200" stroke-linejoin="round"/><circle cx="${X(pts.length - 1)}" cy="${Y(v[v.length - 1])}" r="4" fill="var(--ink)"/><g fill="var(--mut)" font-size="12"><text x="4" y="14">Cao nhất ${fmt(hi)}</text><text x="${W - 4}" y="14" text-anchor="end">Thấp nhất ${fmt(lo)}</text><text x="4" y="${H - 4}">${dmy(pts[0][0])}</text><text x="${W - 4}" y="${H - 4}" text-anchor="end">${dmy(pts[pts.length - 1][0])}</text></g></svg>`;
}
function home() {
  const t = totals(), n = { s: S.savings.length, m: S.metals.length, c: S.items.length }, any = n.s + n.m + n.c;
  const w = [];
  S.savings.forEach(s => { const v = vS(s); if (v.maturity) { const d = Calc.days(today(), v.maturity); if (v.matured) w.push(['s', s.id, `Sổ ${esc(s.bank)} đã đáo hạn ngày ${dmy(v.maturity)}`]); else if (d <= 7) w.push(['s', s.id, `Sổ ${esc(s.bank)} đáo hạn ${d ? 'sau ' + d + ' ngày' : 'hôm nay'}`]); } });
  const old = S.items.filter(c => { const v = vC(c); return v.src === 'manual' && c.manualDate && Calc.days(c.manualDate, today()) > 30; }).length; if (old) w.push(['go', 'c', `${old} món có giá tự nhập đã quá 30 ngày`]);
  if (any && !DEMO && (!S.lastBackup || Calc.days(S.lastBackup, today()) > 14)) w.push(['settings', '', S.lastBackup ? 'Đã hơn 14 ngày chưa sao lưu' : 'Chưa có bản sao lưu nào']);
  const share = k => t.all.value ? t[k].value / t.all.value : 0;
  const slab = k => `<button class="slab ${k}" data-a="go" data-id="${k}" style="min-height:${Math.round(98 + 130 * share(k))}px"><span><span class="n">${CH[k]}${any ? ', ' + Math.round(share(k) * 100) + '%' : ''}</span><span class="v">${n[k] ? vnd(t[k].value) : 'Chưa có'}</span><span class="d">${n[k] ? (hid() ? '' : sgn(t[k].value - t[k].cost) + short(Math.abs(t[k].value - t[k].cost)) + ' ') + '(' + pc(Calc.pct(t[k])) + ')' : 'Chạm để thêm'}</span></span><i></i></button>`;
  const sn = Object.entries(S.snaps).sort().slice(-90).map(([d, x]) => [d, x[1]]);
  return head('Tài sản của tôi') + `<section class="total"><p>Tổng theo giá thị trường</p><strong>${vnd(t.all.value)}</strong><p class="gain">${gain(t.all, 1)} <span style="font-weight:400;color:var(--mut)">so với giá gốc</span></p>
  <p class="sell"><span>Giá gốc</span><b>${vnd(t.all.cost)}</b></p><p class="sell" style="border:0;margin:0;padding-top:4px"><span>Nếu bán, rút hôm nay</span><b>${vnd(t.all.sellNow)}</b></p></section>
  ${w.map(x => `<button class="warn" data-a="${x[0] === 's' ? 'view' : x[0]}" data-k="${x[0]}" data-id="${esc(x[1])}">${x[2]}</button>`).join('')}
  <section class="stack" aria-label="Các kênh đầu tư">${slab('s')}${slab('m')}${slab('c')}</section>
  ${sn.length > 1 ? `<h2>Tổng tài sản theo ngày</h2><div class="card">${chart(sn, short)}</div>` : ''}<p class="note" style="margin-top:16px">${fresh()}</p>`;
}
function fresh() { const a = []; if (D.metals) a.push('Giá vàng bạc ngày ' + dmy(D.metals.updated)); if (D.shops) a.push('giá sưu tầm ngày ' + dmy(D.shops.updated)); return a.length ? a.join(', ') + '.' : 'Chưa tải được giá thị trường. Các món đang tính theo giá gốc.'; }
const bar = (v, n) => `<div class="sumbar"><div><strong>${vnd(v.value)}</strong><span class="gain">${gain(v, 1)}</span></div><div class="r note">Giá gốc<br>${vnd(v.cost)}</div></div><button class="btn" data-a="add">${n}</button>`;
const empty = (img, t, b) => `<div class="empty"><img src="img/${img}.webp" alt="" onerror="this.remove()"><p>${t}</p><button class="btn" data-a="add">${b}</button></div>`;
const thumb = c => { const u = PH[c.id] || c.img; return u ? `<img class="thumb" src="${esc(u)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.visibility='hidden'">` : `<div class="thumb">${ico('c')}</div>`; };
function listS() {
  if (!S.savings.length) return head(CH.s) + empty('tiet-kiem', 'Thêm sổ tiết kiệm để app tính lãi đến từng ngày.', 'Thêm sổ tiết kiệm');
  return head(CH.s) + bar(totals().s, 'Thêm sổ tiết kiệm') + `<h2>${S.savings.length} khoản gửi</h2><div class="list">` + S.savings.map(s => { const v = vS(s); return `<button class="row" data-a="view" data-k="s" data-id="${s.id}"><span class="g"><b>${esc(s.bank)}</b><small>${QF.format(s.rate)}%/năm, ${s.term ? s.term + ' tháng' : 'không kỳ hạn'}</small><small>${v.matured ? 'Đã đáo hạn ' + dmy(v.maturity) : v.maturity ? 'Đáo hạn ' + dmy(v.maturity) : 'Lãi trả ' + PAY[s.pay].toLowerCase()}</small></span><span class="r"><b>${short(v.value)}</b><small class="${cls(v.earned)}">${hid() ? pc(Calc.pct(v)) : '+' + short(v.earned)}</small></span></button>`; }).join('') + '</div>';
}
function listM() {
  const T = D.metals && D.metals.types;
  const board = T ? `<h2>Giá trung bình các cửa hàng</h2><p class="note" style="margin:-6px 0 10px">Nghìn đồng mỗi chỉ, ngày ${dmy(D.metals.updated)}. Chạm để xem từng cửa hàng.</p><div class="list">${Object.entries(T).map(([k, x]) => `<button class="row" data-a="price" data-id="${k}"><span class="g"><b>${MT[k]}</b><small>${x.sources.map(z => z.shop).join(', ')}${x.date !== D.metals.updated ? ' (giá ngày ' + dmy(x.date) + ')' : ''}</small></span><span class="r"><b>${NF.format(x.sell / 1000)}</b><small>Mua vào ${NF.format(x.buy / 1000)}</small></span></button>`).join('')}</div>` : '';
  if (!S.metals.length) return head(CH.m) + empty('kim-loai', 'Thêm vàng, bạc bạn đang giữ để so với giá bán ra hôm nay.', 'Thêm vàng, bạc') + board;
  return head(CH.m) + bar(totals().m, 'Thêm vàng, bạc') + `<h2>${S.metals.length} khoản đang giữ</h2><div class="list">` + S.metals.map(m => { const v = vM(m); return `<button class="row" data-a="view" data-k="m" data-id="${m.id}"><span class="g"><b>${esc(m.name || MT[m.type])}</b><small>${QF.format(m.qty)} ${UN[m.unit]}${m.name ? ', ' + MT[m.type] : ''}</small></span><span class="r"><b>${short(v.value)}</b><small>${gain(v)}</small></span></button>`; }).join('') + '</div>' + board;
}
const SRC = v => v.src === 'vn' ? 'Trung bình ' + v.shops.length + ' shop Việt Nam' + (v.inStock ? '' : ' (hết hàng)') : v.src === 'intl' ? 'Giá quốc tế (TCGplayer)' : v.src === 'manual' ? 'Giá tự nhập' + (v.date ? ' ' + dmy(v.date) : '') : v.src === 'last' ? 'Giá gần nhất ' + dmy(v.date) : 'Chưa có giá, dùng giá gốc';
let fil = '';
function listC() {
  if (!S.items.length) return head(CH.c) + empty('suu-tam', 'Tìm thẻ, box hoặc mô hình theo tên tiếng Anh. Ảnh và giá sẽ tự hiện ra.', 'Thêm món sưu tầm');
  const ks = [...new Set(S.items.map(c => c.kind))]; if (fil && !ks.includes(fil)) fil = ''; const L = S.items.filter(c => !fil || c.kind === fil);
  return head(CH.c) + bar(totals().c, 'Thêm món sưu tầm') + (ks.length > 1 ? `<div class="seg" style="overflow-x:auto">${['', ...ks].map(k => `<button data-a="fil" data-id="${k}" aria-pressed="${fil === k}">${{ '': 'Tất cả', sealed: 'Seal', raw: 'Thẻ', graded: 'Chấm điểm', other: 'Mô hình' }[k]}</button>`).join('')}</div>` : '') + `<h2>${L.length} món</h2><div class="list">` + L.map(c => { const v = vC(c); return `<button class="row" data-a="view" data-k="c" data-id="${c.id}">${thumb(c)}<span class="g"><b>${esc(c.name)}</b><small>${[c.kind === 'graded' ? esc(c.grader + ' ' + c.grade) : '', c.lang, c.qty > 1 ? 'SL ' + c.qty : ''].filter(Boolean).join(', ')}</small><small>${SRC(v)}</small></span><span class="r"><b>${short(v.value)}</b><small>${gain(v)}</small></span></button>`; }).join('') + '</div>';
}
function render() {
  $('#main').innerHTML = { home, s: listS, m: listM, c: listC }[tab]();
  $('#nav').innerHTML = [['home', 'Tổng quan', 'home'], ['s', 'Tiết kiệm', 's'], ['m', 'Kim loại', 'm'], ['c', 'Sưu tầm', 'c']].map(x => `<button data-a="go" data-id="${x[0]}" ${tab === x[0] ? 'aria-current="page"' : ''}>${ico(x[2])}${x[1]}</button>`).join('');
}

/* ---------- hộp thoại; nút Back của Android đóng hộp thoại ---------- */
const dlg = $('#dlg');
function open(title, body) { dlg.innerHTML = `<div class="dh"><h2>${title}</h2><button class="ic" data-a="close" aria-label="Đóng">${ico('x')}</button></div><div class="db">${body}</div>`; if (!dlg.open) { dlg.showModal(); if (!DEMO) history.pushState({ d: 1 }, ''); } $('.db', dlg).scrollTop = 0; }
function close() { if (!dlg.open) return; if (DEMO) dlg.close(); else history.back(); }
addEventListener('popstate', () => dlg.open && dlg.close());
dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
const money = i => { const n = i.value.replace(/\D/g, ''); i.value = n ? NF.format(+n) : ''; };
const mv = n => n ? NF.format(n) : '';
const dec = s => { s = String(s).trim().replace(/\s/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); return Number(s) || 0; };
const dcv = n => n == null || n === '' ? '' : String(n).replace('.', ',');
const sel = (n, o, v) => `<select name="${n}">${Object.entries(o).map(([k, t]) => `<option value="${k}" ${String(v) === k ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
const inp = (n, l, v, x = '', sm = '') => `<label class="f">${l}${sm ? ` <small>${sm}</small>` : ''}<input name="${n}" value="${esc(v == null ? '' : v)}" autocomplete="off" ${x}></label>`;
const M = 'inputmode="numeric" data-money', DC = 'inputmode="decimal"';
const acts = o => `<p class="err" hidden role="alert"></p><div class="btns ${o.id ? 'two' : ''}">${o.id ? '<button class="btn alt del" type="button" data-a="del">Xóa</button>' : ''}<button class="btn">Lưu</button></div>`;
const fd = f => Object.fromEntries(new FormData(f)), num = s => +String(s || '').replace(/\D/g, '');
let cur = null;
function done(k, o) { const L = { s: 'savings', m: 'metals', c: 'items' }[k], i = S[L].findIndex(x => x.id === o.id); i < 0 ? S[L].push(o) : S[L][i] = o; }
function fail(f, m) { const e = $('.err', f); e.textContent = m; e.hidden = false; e.scrollIntoView({ block: 'nearest' }); }

function formS(o = {}) {
  cur = { k: 's', o };
  open(o.id ? 'Sửa khoản tiết kiệm' : 'Thêm khoản tiết kiệm', `<form data-f="s">${inp('bank', 'Tên ngân hàng', o.bank, 'list="banks" required')}<datalist id="banks">${['Vietcombank', 'VietinBank', 'BIDV', 'Agribank', 'Techcombank', 'MB', 'ACB', 'VPBank', 'Sacombank', 'TPBank', 'HDBank', 'VIB', 'SHB', 'OCB', 'MSB', 'SeABank', 'Eximbank', 'LPBank', 'Nam A Bank', 'Bac A Bank', 'KienlongBank', 'SCB'].map(b => `<option>${b}`).join('')}</datalist>
  ${inp('principal', 'Số tiền gốc', mv(o.principal), M)}<div class="two">${inp('rate', 'Lãi suất', dcv(o.rate), DC, '%/năm')}${inp('term', 'Kỳ hạn', o.term == null ? 12 : o.term, 'inputmode="numeric"', 'tháng')}</div><p class="note" style="margin-top:6px">Tiền gửi không kỳ hạn: nhập kỳ hạn là 0.</p>
  ${inp('start', 'Ngày gửi', o.start || today(), 'type="date"')}<label class="f">Hình thức trả lãi${sel('pay', PAY, o.pay || 'end')}</label><label class="f">Khi đáo hạn${sel('roll', ROLL, o.roll || 'all')}</label>${inp('note', 'Ghi chú', o.note)}<div class="calc" aria-live="polite"></div>${acts(o)}</form>`); prev();
}
const readS = f => { const d = fd(f); return { ...cur.o, bank: d.bank.trim(), principal: num(d.principal), rate: dec(d.rate), term: num(d.term), start: d.start, pay: d.pay, roll: d.roll, note: d.note.trim() }; };
function formM(o = {}) {
  cur = { k: 'm', o };
  open(o.id ? 'Sửa vàng, bạc' : 'Thêm vàng, bạc', `<form data-f="m"><label class="f">Loại${sel('type', MT, o.type || 'sjc')}</label><div class="two">${inp('qty', 'Số lượng', dcv(o.qty), DC)}<label class="f">Đơn vị${sel('unit', UN, o.unit || 'chi')}</label></div>${inp('price', 'Giá mua mỗi đơn vị', mv(o.price), M, 'gồm cả tiền công')}
  <div data-khac>${inp('manual', 'Giá hiện tại mỗi đơn vị', mv(o.manual), M)}</div>${inp('date', 'Ngày mua', o.date || today(), 'type="date"')}${inp('name', 'Tên gọi', o.name, '', 'không bắt buộc')}${inp('note', 'Ghi chú', o.note)}<div class="calc" aria-live="polite"></div>${acts(o)}</form>`); prev();
}
const readM = f => { const d = fd(f); return { ...cur.o, type: d.type, qty: dec(d.qty), unit: d.unit, price: num(d.price), manual: d.type === 'khac' ? num(d.manual) : 0, date: d.date, name: d.name.trim(), note: d.note.trim() }; };
function formC(o = {}) {
  cur = { k: 'c', o };
  const links = [...(o.vn || []).map(id => D.byId[id]).filter(Boolean)], extra = links.length ? Match.siblings(links[0], D.shops.list).filter(x => !links.includes(x)) : [];
  const t = o.tcg, u = PH[o.id] || o.img;
  open(o.id && S.items.some(x => x.id === o.id) ? 'Sửa món sưu tầm' : 'Thêm món sưu tầm', `<form data-f="c">${u ? `<img class="pic" src="${esc(u)}" alt="" referrerpolicy="no-referrer">` : ''}<button type="button" class="btn alt" data-a="find">${o.name ? 'Tìm lại sản phẩm' : 'Tìm sản phẩm theo tên'}</button>
  ${inp('name', 'Tên sản phẩm (tiếng Anh)', o.name)}<label class="f">Loại${sel('kind', KIND, o.kind || 'sealed')}</label>
  <div class="two" data-gr><label class="f">Đơn vị chấm${sel('grader', { PSA: 'PSA', BGS: 'BGS', CGC: 'CGC', SGC: 'SGC', TAG: 'TAG' }, o.grader || 'PSA')}</label>${inp('grade', 'Điểm', dcv(o.grade || 10), DC)}</div>
  <div class="two"><label class="f">Ngôn ngữ${sel('lang', { '': 'Không rõ', EN: 'Tiếng Anh', JP: 'Tiếng Nhật', KR: 'Tiếng Hàn', CN: 'Tiếng Trung' }, o.lang || '')}</label>${inp('qty', 'Số lượng', o.qty || 1, 'inputmode="numeric"')}</div>${inp('price', 'Giá mua mỗi món', mv(o.price), M)}${inp('date', 'Ngày mua', o.date || today(), 'type="date"')}
  <label class="f">Giá thị trường${sel('mode', { auto: 'Tự cập nhật mỗi ngày', manual: 'Tôi tự nhập giá' }, o.mode || 'auto')}</label>
  ${links.length + extra.length ? `<div data-vn><p class="note" style="margin:12px 0 6px">Giá lấy trung bình từ các niêm yết được chọn. Bỏ chọn nếu không đúng món.</p>${[...links, ...extra].map(x => `<label class="chk"><input type="checkbox" name="vn" value="${esc(x.id)}" ${links.includes(x) ? 'checked' : ''}><span>${esc(x.title)}<small class="note">${esc(x.shop)}${x.stock ? '' : ', hết hàng'}</small></span><b>${short(x.price)}</b></label>`).join('')}</div>` : ''}
  ${t ? `<p class="note" style="margin-top:12px">Giá quốc tế: ${esc(t.name)}${t.sub ? ' (' + esc(t.sub) + ')' : ''}. Chỉ dùng khi không có shop Việt Nam niêm yết.</p>` : ''}
  <div data-man>${inp('manual', 'Giá hiện tại mỗi món', mv(o.manual), M)}<p class="note" style="margin-top:6px" data-look></p></div>
  <label class="f">Ảnh tự chụp <small>không bắt buộc</small><input type="file" name="photo" accept="image/*"></label>${inp('note', 'Ghi chú', o.note)}<div class="calc" aria-live="polite"></div>${acts(S.items.some(x => x.id === o.id) ? o : {})}</form>`); prev();
}
const readC = f => { const d = fd(f), man = num(d.manual), o = cur.o; return { ...o, name: d.name.trim(), kind: d.kind, grader: d.kind === 'graded' ? d.grader : '', grade: d.kind === 'graded' ? dec(d.grade) : '', lang: d.lang, qty: num(d.qty) || 1, price: num(d.price), date: d.date, mode: d.mode, vn: $('[data-vn]', f) ? $$('[name=vn]:checked', f).map(x => x.value) : (o.vn || []), manual: man, manualDate: man ? (man === o.manual && o.manualDate) || today() : '', note: d.note.trim() }; };
const READ = { s: readS, m: readM, c: readC };
function prev() {
  const f = $('form', dlg); if (!f) return; const k = f.dataset.f, o = READ[k](f), c = $('.calc', f), L = a => `<dl>${a.map(x => `<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('')}</dl>`; let h = '';
  if (k === 's' && o.principal && o.start) { const v = vS(o); h = L([['Lãi đến hôm nay', vnd(v.earned)], ...(v.maturity ? [['Ngày đáo hạn', dmy(v.maturity)], ['Lãi khi đáo hạn', vnd(v.atMaturity)]] : [])]); }
  if (k === 'm') { $('[data-khac]', f).hidden = o.type !== 'khac'; if (o.qty) { const v = vM(o); h = L([['Tổng giá gốc', vnd(v.cost)], ['Giá trị hôm nay', vnd(v.value)], ['Tăng giảm', gain(v, 1)]]); } }
  if (k === 'c') {
    $('[data-gr]', f).hidden = o.kind !== 'graded'; const v = vC(o); $('[data-man]', f).hidden = !(o.mode === 'manual' || o.manual || !['vn', 'intl'].includes(v.src));
    const q = encodeURIComponent([o.name, o.kind === 'graded' ? o.grader + ' ' + o.grade : ''].join(' ').trim());
    $('[data-look]', f).innerHTML = o.name ? `Tham khảo: <a href="https://www.ebay.com/sch/i.html?_nkw=${q}&LH_Sold=1&LH_Complete=1" target="_blank" rel="noopener">giá đã bán trên eBay</a>${D.fx ? `. 1 USD = ${NF.format(D.fx.usd)} ₫` : ''}` : '';
    if (o.price || v.src !== 'cost') h = L([['Giá thị trường mỗi món', vnd(v.unitNow)], ['Nguồn giá', SRC(v)], ['Tăng giảm', o.price ? gain(v, 1) : 'Nhập giá mua để so sánh']]);
  }
  c.innerHTML = h; c.hidden = !h;
}
/* ---------- tìm sản phẩm ---------- */
let F = { src: 'vn', cat: 68, q: '' }, hits = [], fseq = 0;
function find() {
  const f = $('form', dlg); if (f) { cur.o = readC(f); F.q = F.q || cur.o.name; }
  open('Tìm sản phẩm', `<div class="seg"><button data-a="src" data-id="vn" aria-pressed="${F.src === 'vn'}">Shop Việt Nam</button><button data-a="src" data-id="intl" aria-pressed="${F.src === 'intl'}">Quốc tế</button></div>
  ${F.src === 'intl' ? `<div class="seg">${[[68, 'One Piece'], [3, 'Pokémon Anh'], [85, 'Pokémon Nhật']].map(x => `<button data-a="cat" data-id="${x[0]}" aria-pressed="${F.cat === x[0]}">${x[1]}</button>`).join('')}</div>` : ''}
  <input class="q" type="search" placeholder="${F.src === 'vn' ? 'Ví dụ: OP-13 booster box' : 'Tên hoặc số thẻ, ví dụ: Luffy OP01-003'}" value="${esc(F.q)}" aria-label="Tên sản phẩm" autocomplete="off"><div id="hits" style="margin-top:10px"></div><div class="btns"><button class="btn alt" data-a="back">Không tìm thấy, tôi tự nhập</button></div>`); runFind();
}
const okc = x => x.replace(/\b(op|eb|prb|st|dp)[-\s]?(\d{2})\b/gi, '$1$2');
async function runFind() {
  const n = ++fseq, box = $('#hits'), q = F.q.trim(); if (!box) return; if (q.length < 2) { box.innerHTML = '<p class="note">Gõ ít nhất 2 ký tự.</p>'; return; }
  let rows, get, view;
  if (F.src === 'vn') { rows = D.shops ? D.shops.list : null; get = x => okc(x.title); view = x => [x.img, x.name, `${x.shop}${x.lang ? ', ' + x.lang : ''}${x.stock ? '' : ', hết hàng'}`, short2(x.price)]; }
  else { if (!D.tcg[F.cat]) { box.innerHTML = '<p class="note">Đang tải danh mục, lần đầu có thể mất vài giây.</p>'; const d = await getJ(`tcg-${F.cat}.json`); if (n !== fseq) return; if (d) D.tcg[F.cat] = d; } const d = D.tcg[F.cat]; rows = d && d.rows; get = x => okc(x[1] + ' ' + x[2] + ' ' + d.groups[x[4]][1]); view = x => [`https://tcgplayer-cdn.tcgplayer.com/product/${x[0]}_200w.jpg`, x[1], [x[2], d.groups[x[4]][1], x[6]].filter(Boolean).join(', '), D.fx ? short2(x[5] * D.fx.usd) : '$' + x[5]]; }
  if (!rows) { box.innerHTML = '<p class="note">Danh mục giá chưa tải được. Kiểm tra mạng rồi thử lại, hoặc tự nhập.</p>'; return; }
  hits = Match.search(okc(q), rows, get, 60);
  box.innerHTML = hits.length ? `<div class="list" style="background:var(--field)">${hits.map((x, i) => { const v = view(x); return `<button class="row" data-a="pick" data-id="${i}"><img class="thumb" src="${esc(v[0])}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.visibility='hidden'"><span class="g"><b>${esc(v[1])}</b><small>${esc(v[2])}</small></span><span class="r"><b>${v[3]}</b></span></button>`; }).join('')}</div>${hits.length === 60 ? '<p class="note" style="margin-top:8px">Còn nhiều kết quả khác. Gõ thêm mã bộ hoặc số thẻ để thu hẹp.</p>' : ''}` : `<p class="note">Không có kết quả. ${F.src === 'vn' ? 'Thử mục Quốc tế, nhất là với thẻ lẻ.' : 'Thử bớt từ hoặc đổi danh mục.'}</p>`;
}
const short2 = n => n >= 1e6 ? (n / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tr' : NF.format(n) + ' ₫';
async function pick(i) {
  const x = hits[i], o = cur.o; o.id = o.id || uid();
  if (F.src === 'vn') { Object.assign(o, { name: x.name, img: x.img, lang: x.lang, kind: TK[x.kind] || 'sealed', vn: [x.id, ...Match.siblings(x, D.shops.list).map(y => y.id)], tcg: null, last: null }); }
  else { const d = D.tcg[F.cat], g = d.groups[x[4]]; Object.assign(o, { name: x[1] + (x[2] && !x[1].includes(x[2]) ? ' ' + x[2] : ''), img: `https://tcgplayer-cdn.tcgplayer.com/product/${x[0]}_400w.jpg`, lang: F.cat === 85 ? 'JP' : 'EN', kind: x[2] ? (o.kind === 'graded' ? 'graded' : 'raw') : 'sealed', vn: [], tcg: { cat: F.cat, group: g[0], id: x[0], sub: x[6], name: x[1] + ', ' + g[1] }, last: null }); D.intl[x[0] + '|' + x[6]] = x[5];
    if (o.kind === 'sealed' && D.shops) { const p = { id: '', shop: '', title: x[1] + ' ' + g[1], price: x[5] * (D.fx ? D.fx.usd : 0), ...Match.info(x[1], g[1] + (F.cat === 68 ? ' one piece' : ' pokemon')) }; p.lang = o.lang; p.code = p.code || Match.code(g[1]); if (p.price) o.vn = Match.siblings(p, D.shops.list).map(y => y.id); } }
  F.q = ''; formC(o);
}
/* ---------- xem chi tiết ---------- */
function view(k, id) {
  const o = S[{ s: 'savings', m: 'metals', c: 'items' }[k]].find(x => x.id === id); if (!o) return; cur = { k, o }; let t, r, x = '';
  if (k === 's') { const v = vS(o); t = esc(o.bank); r = [['Tiền gốc', vnd(o.principal)], ['Lãi đến hôm nay', vnd(v.earned)], ['Gốc và lãi', vnd(v.value)], ...(v.received > 0 ? [['Trong đó lãi đã trả về tài khoản', vnd(v.received)]] : []), ['Lãi suất', QF.format(o.rate) + '%/năm'], ['Kỳ hạn', o.term ? o.term + ' tháng' : 'Không kỳ hạn'], ['Trả lãi', PAY[o.pay]], ['Ngày gửi', dmy(o.start)], ...(v.maturity ? [['Đáo hạn', dmy(v.maturity)], ['Lãi khi đáo hạn', vnd(v.atMaturity)], ['Khi đáo hạn', ROLL[o.roll]]] : []), ...(v.matured || !o.term ? [] : [['Nếu rút hôm nay', vnd(v.sellNow)]])]; }
  if (k === 'm') { const v = vM(o), p = D.metals && D.metals.types[o.type]; t = esc(o.name || MT[o.type]); r = [['Loại', MT[o.type]], ['Số lượng', QF.format(o.qty) + ' ' + UN[o.unit]], ['Giá mua', vnd(o.price) + '/' + UN[o.unit]], ['Giá bán ra hôm nay', vnd(v.unitNow) + '/' + UN[o.unit]], ['Tổng giá gốc', vnd(v.cost)], ['Giá trị hôm nay', vnd(v.value)], ['Tăng giảm', gain(v, 1)], ['Nếu bán lại cho tiệm', vnd(v.sellNow)], ['Ngày mua', dmy(o.date)]]; if (p) x = shopsM(o.type); }
  if (k === 'c') { const v = vC(o), u = PH[o.id] || o.img; t = esc(o.name); r = [['Loại', KIND[o.kind]], ...(o.kind === 'graded' ? [['Điểm', esc(o.grader + ' ' + dcv(o.grade))]] : []), ...(o.lang ? [['Ngôn ngữ', { EN: 'Tiếng Anh', JP: 'Tiếng Nhật', KR: 'Tiếng Hàn', CN: 'Tiếng Trung' }[o.lang]]] : []), ['Số lượng', o.qty], ['Giá mua mỗi món', vnd(o.price)], ['Giá thị trường mỗi món', vnd(v.unitNow)], ['Nguồn giá', SRC(v)], ['Tổng giá trị', vnd(v.value)], ['Tăng giảm', gain(v, 1)], ['Ngày mua', dmy(o.date)]];
    const l = (o.vn || []).map(i => D.byId[i]).filter(Boolean); if (l.length) x = `<h2>Giá tại shop</h2>${l.map(z => `<div class="chk"><span><a href="${esc(z.url)}" target="_blank" rel="noopener">${esc(z.shop)}</a><small class="note">${esc(z.title)}${z.stock ? '' : ', hết hàng'}${v.dropped && v.dropped.includes(z.shop) ? ', không tính vì giá lệch nhiều' : ''}</small></span><b>${short2(z.price)}</b></div>`).join('')}`;
    if (u) r.pic = u; }
  if (o.note) r.push(['Ghi chú', esc(o.note)]);
  open(t, `${r.pic ? `<img class="pic" src="${esc(r.pic)}" alt="${t}" referrerpolicy="no-referrer">` : ''}<dl>${r.map(z => `<dt>${z[0]}</dt><dd>${z[1]}</dd>`).join('')}</dl>${x}<div class="btns two"><button class="btn alt del" data-a="del">Xóa</button><button class="btn" data-a="edit">Sửa</button></div>`);
}
function shopsM(k) { const p = D.metals.types[k], h = Object.entries(D.hist).sort().filter(([, x]) => x[k]).slice(-90).map(([d, x]) => [d, x[k][1]]); return `<h2>Giá mỗi chỉ tại cửa hàng</h2>${p.sources.map(s => `<div class="chk"><span>${s.shop}<small class="note">Mua vào ${NF.format(s.buy)} ₫</small></span><b>${NF.format(s.sell)} ₫</b></div>`).join('')}<div class="chk"><span><b>Trung bình</b><small class="note">Mua vào ${NF.format(p.buy)} ₫, ngày ${dmy(p.date)}</small></span><b>${NF.format(p.sell)} ₫</b></div>${h.length > 1 ? `<h2>Giá bán ra theo ngày</h2>${chart(h, n => NF.format(n / 1000) + 'k')}` : ''}`; }
function settings() {
  const bad = D.status ? D.status.sources.filter(s => !s.ok).map(s => s.name) : [];
  open('Cài đặt và sao lưu', `<p>Số liệu tài sản chỉ nằm trên điện thoại này. Xóa dữ liệu Chrome hoặc mất máy khi chưa sao lưu thì không lấy lại được.</p><p class="note" style="margin-top:8px">${S.lastBackup ? 'Lần sao lưu gần nhất: ' + dmy(S.lastBackup) : 'Chưa sao lưu lần nào.'}</p><div class="btns"><button class="btn" data-a="backup">Tạo file sao lưu</button><label class="btn alt" style="text-align:center;cursor:pointer">Khôi phục từ file<input type="file" id="restore" accept=".json,application/json" hidden></label></div>
  <form data-f="set">${inp('demand', 'Lãi suất khi rút trước hạn', dcv(S.settings.demand), DC, '%/năm')}<p class="note" style="margin-top:6px">Dùng để tính dòng "Nếu bán, rút hôm nay".</p><div class="btns"><button class="btn alt">Lưu lãi suất</button></div></form>
  <h2>Nguồn giá</h2><p class="note">${fresh()} ${D.fx ? `1 USD = ${NF.format(D.fx.usd)} ₫ (${dmy(D.fx.date)}). ` : ''}${bad.length ? 'Lần cập nhật gần nhất chưa lấy được: ' + esc(bad.join(', ')) + '. App giữ giá cũ của các nguồn này.' : ''}</p><p class="note" style="margin-top:8px">Vàng bạc: PNJ, DOJI, Phú Quý. Sưu tầm: nShop, GameUS, BulbaShop, NINTCG. Quốc tế: TCGplayer qua TCGCSV.</p>`);
}
async function backup() {
  const n = `Tai san ${today()}.json`, blob = new Blob([JSON.stringify({ app: 'tai-san', S, PH })], { type: 'application/json' }), file = new File([blob], n, { type: 'application/json' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file] }); else throw 0; }
  catch (e) { if (e && e.name === 'AbortError') return; const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); }
  S.lastBackup = today(); await save(); settings(); render(); toast('Đã tạo file sao lưu');
}
async function restore(file) {
  try { const d = JSON.parse(await file.text()); if (d.app !== 'tai-san' || !d.S || !['savings', 'metals', 'items'].every(k => Array.isArray(d.S[k]))) throw 0;
    const n = S.savings.length + S.metals.length + S.items.length; if (n && !confirm(`Thay ${n} khoản đang có bằng dữ liệu trong file?`)) return;
    const b = blank(); S = { ...b, ...d.S, settings: { ...b.settings, ...d.S.settings } }; PH = d.PH || {}; await loadGroups(); await snapshot(); close(); render(); toast('Đã khôi phục'); }
  catch { toast('File này không phải bản sao lưu của app'); }
}
const shrink = file => new Promise((ok, no) => { const u = URL.createObjectURL(file), i = new Image(); i.onload = () => { const k = Math.min(1, 700 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .82)); }; i.onerror = no; i.src = u; });

/* ---------- thao tác ---------- */
const A = {
  go: id => { if (dlg.open) close(); tab = id; render(); scrollTo(0, 0); }, hide: async () => { S.settings.hide = !hid(); render(); save(); }, settings, close,
  add: () => { sale = 0; ({ s: formS, m: formM, c: () => { F.q = ''; formC(); } })[tab](); }, view: (id, b) => view(b.dataset.k, id), fil: id => { fil = id; render(); },
  edit: () => ({ s: formS, m: formM, c: formC })[cur.k]({ ...cur.o }), price: id => open(MT[id], shopsM(id)), find, back: () => formC(cur.o), pick: id => pick(+id), src: id => { F.src = id; find(); }, cat: id => { F.cat = +id; find(); }, backup,
  del: async () => { if (!confirm('Xóa khoản này? Không khôi phục được nếu chưa sao lưu.')) return; const L = { s: 'savings', m: 'metals', c: 'items' }[cur.k]; S[L] = S[L].filter(x => x.id !== cur.o.id); delete PH[cur.o.id]; await snapshot(); close(); render(); toast('Đã xóa'); }
};
document.addEventListener('click', e => { if (e.target === dlg) return close(); const b = e.target.closest('[data-a]'); if (b) { e.preventDefault(); A[b.dataset.a](b.dataset.id, b); } });
let ft; document.addEventListener('input', e => { const i = e.target; if (i.dataset.money != null) money(i); if (i.classList.contains('q')) { F.q = i.value; clearTimeout(ft); ft = setTimeout(runFind, 220); } else if (i.closest('form') && dlg.contains(i)) prev(); });
document.addEventListener('change', e => { if (e.target.id === 'restore' && e.target.files[0]) restore(e.target.files[0]); });
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, k = f.dataset.f;
  if (k === 'set') { S.settings.demand = dec(fd(f).demand); await save(); render(); toast('Đã lưu'); return; }
  const o = READ[k](f), T = today();
  if (k === 's') { if (!o.bank) return fail(f, 'Nhập tên ngân hàng.'); if (!o.principal) return fail(f, 'Nhập số tiền gốc.'); if (!(o.rate > 0 && o.rate < 30)) return fail(f, 'Lãi suất cần lớn hơn 0 và nhỏ hơn 30%/năm.'); if (o.term > 120) return fail(f, 'Kỳ hạn tối đa 120 tháng.'); if (!o.start) return fail(f, 'Chọn ngày gửi.'); }
  if (k === 'm') { if (!(o.qty > 0)) return fail(f, 'Nhập số lượng.'); if (!o.price) return fail(f, 'Nhập giá mua mỗi đơn vị.'); }
  if (k === 'c') { if (!o.name) return fail(f, 'Nhập tên sản phẩm.'); if (!o.price) return fail(f, 'Nhập giá mua mỗi món.'); if (o.mode === 'manual' && !o.manual) return fail(f, 'Nhập giá hiện tại, hoặc chọn tự cập nhật.'); }
  if (k !== 's' && o.date > T) return fail(f, 'Ngày mua không thể ở tương lai.');
  o.id = o.id || uid();
  if (k === 'c') { const p = f.photo.files[0]; if (p) try { PH[o.id] = await shrink(p); } catch { return fail(f, 'Không đọc được ảnh này. Chọn ảnh khác.'); } }
  done(k, o); if (o.tcg) await loadGroups(); await snapshot(); close(); render(); toast('Đã lưu');
});
document.addEventListener('visibilitychange', async () => { if (!document.hidden && !DEMO && !dlg.open) { await loadMarket(); await snapshot(); render(); } });
(async () => {
  if (DEMO) S = { ...blank(), ...DEMO.S }; else try { const s = await kvGet('state'); if (s) S = { ...blank(), ...s, settings: { ...blank().settings, ...s.settings } }; PH = (await kvGet('photos')) || {}; } catch { toast('Không mở được dữ liệu trên máy. Đừng dùng chế độ ẩn danh.'); }
  render(); await loadMarket(); await snapshot(); if (!dlg.open) render();
  if (!DEMO && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {}); if (!DEMO && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();
