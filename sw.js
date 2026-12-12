// Service worker: guarda a "casca" do app e prefere sempre a versão nova da rede (as chamadas ao servidor nunca passam por aqui).
const CACHE = 'crono-ec-v1';
const ARQUIVOS = ['./', 'index.html', 'ec.html', 'config.js', 'manifest-ec.json', 'manifest-consulta.json',
  'icon-ec-192.png', 'icon-ec-512.png', 'icon-consulta-192.png', 'icon-consulta-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARQUIVOS).catch(function () {}); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(fetch(r).then(function (resp) {
    if (resp && resp.ok) { const cp = resp.clone(); caches.open(CACHE).then(function (c) { c.put(r, cp); }); }
    return resp;
  }).catch(function () { return caches.match(r).then(function (m) { return m || caches.match('index.html'); }); }));
});
