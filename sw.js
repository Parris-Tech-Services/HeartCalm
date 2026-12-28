/* Calm — service worker
   Cache-first for the app shell so it works fully offline once loaded.
   Bump CACHE when you change any file to force an update. */
const CACHE = 'calm-v10';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './pure.js',
  './app.js',
  './breath-media.js',
  './audio/breath/naomy-in.mp3',
  './audio/breath/naomy-hold.mp3',
  './audio/breath/naomy-out.mp3',
  './audio/breath/naomy-in-1.mp3',
  './audio/breath/naomy-hold-1.mp3',
  './audio/breath/naomy-out-1.mp3',
  './audio/breath/kaia-in-0.mp3',
  './audio/breath/kaia-in-1.mp3',
  './audio/breath/kaia-hold-0.mp3',
  './audio/breath/kaia-hold-1.mp3',
  './audio/breath/kaia-out-0.mp3',
  './audio/breath/kaia-out-1.mp3',
  './audio/breath/mick-in-0.mp3',
  './audio/breath/mick-in-1.mp3',
  './audio/breath/mick-hold-0.mp3',
  './audio/breath/mick-hold-1.mp3',
  './audio/breath/mick-out-0.mp3',
  './audio/breath/mick-out-1.mp3',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      // cache same-origin successful responses for offline use
      if (res.ok && new URL(e.request.url).origin === location.origin) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error()))
  );
});

/* Best-effort background reminders (upgrade #4). Periodic Background Sync is
   only supported on some Chromium browsers and needs an installed PWA; the
   in-page ticker remains the reliable fallback. */
self.addEventListener('periodicsync', event => {
  if (event.tag === 'calm-reminders') {
    event.waitUntil(self.registration.showNotification('Calm', {
      body: 'Time for a breathing round — and a sip of water.',
      tag: 'calm-reminder',
    }));
  }
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: 'window' }).then(list => {
    for (const c of list) { if ('focus' in c) return c.focus(); }
    if (self.clients.openWindow) return self.clients.openWindow('./index.html');
  }));
});
