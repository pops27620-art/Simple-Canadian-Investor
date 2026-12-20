'use strict';
// Cache only the launcher, never financial tools, data, analytics or external pages.
const CACHE = 'sci-launcher-v1.0.0';
const SHELL = ['/app/','/app/app.css','/app/app.js','/app/icons/icon-192.png','/app/icons/icon-512.png','/app/icons/apple-touch-icon.png','/app/icons/maskable-512.png','/app/manifest.webmanifest'];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL))));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith('sci-launcher-') && key !== CACHE) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate' && ['/app/','/app/index.html'].includes(url.pathname)) {
    event.respondWith(fetch(request).catch(() => caches.match('/app/')));
  } else if (SHELL.includes(url.pathname)) {
    event.respondWith(fetch(request).catch(() => caches.match(url.pathname)));
  }
});
