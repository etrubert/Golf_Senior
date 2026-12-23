/* Permet de rouvrir l'app sans réseau : le réseau d'abord, sinon la dernière copie. */
const CACHE = 'stats-golf';

self.addEventListener('install', (e) => {
  e.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const page = await fetch('./', { cache: 'no-cache' });
      const html = await page.clone().text();
      await cache.put('./', page);
      await cache.addAll([...html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)].map((m) => m[1]));
      self.skipWaiting();
    })(),
  );
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.includes('/front/')) return; // le nouveau front ne doit pas remplacer l'app en mémoire
  e.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const target = e.request.mode === 'navigate' ? './' : e.request;
      try {
        const answer = await fetch(e.request);
        if (answer.ok) await cache.put(target, answer.clone());
        return answer;
      } catch (error) {
        const copy = await cache.match(target);
        if (copy) return copy;
        throw error;
      }
    })(),
  );
});
