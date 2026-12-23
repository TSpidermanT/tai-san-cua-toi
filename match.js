/* Đọc tên sản phẩm của shop: game, loại, ngôn ngữ, mã bộ; và ghép sản phẩm giống nhau giữa các shop. */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.Match = f(); })(this, function () {
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[’‘`´]/g, "'").replace(/[–—]/g, '-');
  function code(title) {
    const t = norm(title).replace(/\b(cbb\d|csv\d{1,2}(?:\.\d)?) c\b/g, '$1c');
    let m = t.match(/\b(op|eb|prb|st|dp)\s?-?\s?(\d{2})\b/); if (m) return m[1].toUpperCase() + m[2];
    m = t.match(/\b(csv\d{1,2}(?:\.\d)?c|cbb\d[a-z]|sv\d{1,2}(?:\.5|pt5|[a-z])?|swsh\d{1,2}|me\d{2}|m\d[a-z]?|s\d{1,2}[a-z]?)\b(?!\.\d)/); return m ? m[1].toUpperCase() : '';
  }
  function info(title, extra) {
    const t = norm(title), x = t + ' ' + norm(extra);
    const game = /one ?piece/.test(x) ? 'onepiece' : /pokemon|pikachu/.test(x) ? 'pokemon' : 'other';
    const lang = l => /tieng anh|english|\beng?\b/.test(l) ? 'EN' : /tieng nhat|japan|\bjpn?\b|\bjap\b/.test(l) ? 'JP' : /tieng han|korean|\bkor?\b/.test(l) ? 'KR' : /tieng trung|chinese|\bchn?\b/.test(l) ? 'CN' : '';
    const kind = /\balbum\b|acrylic|magnetic|nam cham|bao ve|\d-pocket/.test(t) ? 'other'
      : /sealed case|booster (box )?case|\bthung\b|\(case \d|mini tins?( pack set)? display/.test(t) ? 'case'
      : /\bha(?:lf|ft) booster|\b18 packs?\b/.test(t) ? 'half'
      : /build (?:&|and) battle/.test(t) ? 'bnb'
      : /easure chest/.test(t) ? 'set'
      : /\bcombo\b|box and booster|\+ ?booster/.test(t) ? 'combo'
      : /blister|\b[2-9] ?(la|vi)\b|\b[2-9][ -]pack\b/.test(t) ? 'blister'
      : /center elite|center etb|pokemon center.*elite/.test(t) ? 'pcetb'
      : /mini tin/.test(t) ? 'minitin'
      : /\btin\b/.test(t) ? 'tin'
      : /figure|mo hinh|gundam|nendoroid|funko|plush|gau bong|amiibo|figma|statue|scale \d/.test(t) ? 'figure'
      : /elite trainer|\betb\b/.test(t) ? 'etb'
      : /booster bundle|\bbundle\b/.test(t) ? 'bundle'
      : /double pack|premium collection|gift box|collection|\btin\b|surprise box|coin set|\bset\b(?!.*booster)/.test(t) && !/booster (box|pack)/.test(t) ? 'set'
      : /\bex box\b/.test(t) && !/booster/.test(t) ? 'set'
      : /\bgoi le\b|booster pack/.test(t) && !/booster box/.test(t) ? 'pack'
      : /booster box|display|\(\d+ (packs|goi)\)|hop booster|\bbox\b/.test(t) ? 'box'
      : /deck|bo bai/.test(t) ? 'deck'
      : /booster/.test(t) ? 'pack' : /^hop the bai/.test(t) ? 'box' : 'other';
    return { game, lang: lang(t) || lang(norm(extra)), kind, code: code(title) };
  }
  function english(title) {
    return String(title).replace(/^\[[^\]]*pre-?order[^\]]*\]\s*/i, '').replace(/^bộ cờ chiến thuật pokemon bộ cờ mở rộng\s*-?\s*/i, 'Pokemon ').replace(/:\s*hộp thẻ bài\s+/i, ': ').replace(/^(hộp |hôp |bộ |gói |vỉ )?(thẻ bài|bài|thẻ)( sưu tầm)?( tcg)?\s*/i, '').replace(/^bộ bài\s*/i, '').replace(/\s*[-–]?\s*((hộp|thùng \d+ hộp|thùng) )?thẻ bài.*$/i, '')
      .replace(/\s*(chính hãng|tại hà nội|gói lẻ|bản tiếng \S+|tiếng (anh|nhật|hàn|trung)).*$/i, '').replace(/\(\s*\)|\(\s*$/g, '').replace(/\s*[:–-]\s*$/, '').replace(/\s+/g, ' ').trim() || title;
  }
  /* Chỉ so phần tên riêng của bộ: bỏ từ chung, tên thế hệ và loại sản phẩm */
  const STOP = new Set('the of and a in to pokemon tcg one piece card cards game trading booster box pack packs half sleeved elite trainer etb mini tin tins display blister bundle case thung base premium collection series vol mega evolution scarlet violet sword shield sun moon ex promo coin coins random design center set the bai tieng anh nhat han trung chinh hang hop goi bo suu tap ban moi nguyen seal le tai ha noi english japanese korean chinese jpn kor chn eng jp en 2020 2021 2022 2023 2024 2025 2026 2027'.split(' '));
  const toks = s => new Set(norm(english(s)).replace(/\([^)]*\)/g, ' ').replace(/build (?:&|and) battle/g, ' ').replace(/[^a-z0-9.]+/g, ' ').split(' ').filter(w => (w.length > 1 || w === 'x' || w === 'y') && !STOP.has(w) && !/^\d{1,2}$/.test(w) && !code(w)));
  const nth = s => (norm(s).match(/\b(?:series|vol\.?|volume|pokemon day)\s?(\d+)/) || [])[1] || '';
  function similar(a, b) { if (nth(a) !== nth(b)) return 0; const A = toks(a), B = toks(b); if (!A.size || !B.size) return 0; let n = 0; A.forEach(w => B.has(w) && n++); return n / (A.size + B.size - n); }
  /* Hộp slim, jumbo hoặc khác số pack là món khác, dù cùng mã bộ */
  const packs = s => (norm(s).match(/\b(\d+)[ -](?:packs?|goi)\b|\bpack of (\d+)/) || []).slice(1).find(Boolean) || '';
  const size = s => (norm(s).match(/\b(slim|jumbo|deluxe)\b/) || [])[1] || '';
  const sameSize = (a, b) => size(a) === size(b) && (!packs(a) || !packs(b) || +packs(a) === +packs(b));
  /* Các niêm yết của shop khác cho cùng món: cùng game, loại, ngôn ngữ, cùng mã (hoặc tên rất giống), giá không lệch quá 2,5 lần */
  function siblings(pick, all) {
    return all.filter(x => x.id !== pick.id && x.shop !== pick.shop && x.game === pick.game && x.kind === pick.kind && x.kind !== 'other'
      && (x.lang && pick.lang ? x.lang === pick.lang : false)
      && (x.code && pick.code ? x.code === pick.code && !(pick.kind === 'set' && pick.game === 'pokemon' && similar(x.title, pick.title) < 0.5) : similar(x.title, pick.title) >= (pick.kind === 'set' ? 0.75 : 0.6)) && sameSize(x.title, pick.title)
      && x.price / pick.price < 2.5 && pick.price / x.price < 2.5);
  }
  function search(q, rows, get, max) {
    const w = norm(q).split(/\s+/).filter(Boolean); if (!w.length) return [];
    const r = []; for (const x of rows) { const t = norm(get(x)); if (w.every(k => t.includes(k))) { r.push(x); if (r.length >= (max || 60)) break; } } return r;
  }
  return { norm, info, english, siblings, search, similar, code };
});
