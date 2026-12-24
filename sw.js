/* Mở được khi mất mạng: luôn thử lấy bản mới trước, không được thì dùng bản đã lưu. */
const V = 'ts-10', SHELL = ['./', 'index.html', 'app.css', 'app.js', 'calc.js', 'match.js', 'manifest.webmanifest', 'img/tiet-kiem.webp', 'img/kim-loai.webp', 'img/suu-tam.webp', 'data/metals.json', 'data/metals-history.json', 'fonts/latin.woff2', 'fonts/vietnamese.woff2', 'img/tuong.webp', ...['so', 'mieng', 'nhan', 'trang-suc', 'bac', 'box', 'pack', 'slab', 'mo-hinh'].map(x => `img/v-${x}.webp`)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x !== 'pics').map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (u.origin !== location.origin) { // ảnh sản phẩm: lấy bản đã lưu trước
    if (r.destination === 'image') e.respondWith(caches.open('pics').then(async c => { const h = await c.match(r); if (h) return h; const n = await fetch(r); const ks = await c.keys(); if (ks.length > 300) await c.delete(ks[0]); c.put(r, n.clone()).catch(() => {}); return n; }).catch(() => Response.error()));
    return;
  }
  e.respondWith((async () => { const c = await caches.open(V);
    try { const n = await fetch(r, { cache: 'no-cache' }); if (n.ok) c.put(r, n.clone()); else { const h = await c.match(r, { ignoreSearch: true }); if (h) return h; } return n; }
    catch { return (await c.match(r, { ignoreSearch: true })) || (r.mode === 'navigate' ? c.match('index.html') : Response.error()); } })());
});
