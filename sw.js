// Сохраняет страницу в телефоне: открывается мгновенно и без интернета, обновляется в фоне
const C = 'suv-v1';
const CORE = ['./', './index.html', './manifest.json', './icon-192.jpg', './icon-512.jpg', './icon-180.jpg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname.endsWith('script.google.com') || u.hostname.endsWith('script.googleusercontent.com')) return;
  const own = u.origin === location.origin;
  const key = own && r.mode === 'navigate' ? './' : r;
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(key, { ignoreSearch: own });
    const net = fetch(r).then(res => {
      if (res.ok || res.type === 'opaque') c.put(key, res.clone());
      return res;
    }).catch(() => hit || Response.error());
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
