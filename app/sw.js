/* Service worker: rende l'app installabile, funzionante offline e gestisce il clic sulle notifiche.
   Nella versione reale qui si riceve anche l'evento "push" inviato dal server (Web Push). */
const CACHE = 'solardesk-v3';
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'data.js', 'icon.svg', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Prima la rete (così la demo è sempre aggiornata), poi la cache se si è offline
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then((r) => { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('index.html')))
  );
});

// Notifica push dal server (non usata nella demo, pronta per la versione reale)
self.addEventListener('push', (e) => {
  const d = e.data ? e.data.json() : { title: 'SolarDesk', body: 'Nuovo aggiornamento' };
  e.waitUntil(self.registration.showNotification(d.title, { body: d.body, icon: 'icon-192.png', data: { url: d.url || '#/tech/notifiche' } }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '#/tech';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) { c.postMessage({ url }); return c.focus(); }
    return self.clients.openWindow('index.html' + url);
  }));
});
