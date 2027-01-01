// Ashen Bell: internetsiz açılış. İnternet varsa her zaman son sürüm gelir, yoksa telefondaki kopya açılır.
const C = 'ashen-bell-1', F = ['./', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('ashen-bell-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  const page = r.mode === 'navigate', key = page ? './' : r;
  const net = fetch(page ? u.href : r, { cache: 'no-cache' });
  // gelen yeni kopyayı sakla (yarım inerse eskisi kalır)
  const keep = net.then(a => { if (!a.ok || a.type !== 'basic') return; const b = a.clone(); return caches.open(C).then(c => c.put(key, b)); }).catch(() => { });
  e.waitUntil(keep);
  e.respondWith(caches.open(C).then(c => c.match(key)).then(old => {
    if (!old) return net;
    const late = new Promise(ok => setTimeout(() => ok(old), 5000)); // ağ çok yavaşsa bekletme
    return Promise.race([net.then(a => a.ok ? a : old), late]).catch(() => old);
  }));
});
