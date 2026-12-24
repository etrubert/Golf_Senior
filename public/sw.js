/* Ouvre l'app vite, même avec un réseau faible ou absent.
   Fichiers de assets/ : leur nom change à chaque version, donc la copie du téléphone suffit.
   Page : le réseau d'abord, mais au bout de 2 secondes la copie s'affiche. */
const CACHE = 'stats-golf';
const PATIENCE = 2000;

/* Garde la page une fois ses fichiers gardés : jamais une page dont il manque un morceau */
async function keepPage(cache, page) {
  const html = await page.clone().text();
  const files = [...html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)].map((m) => m[1]);
  for (const f of files) if (!(await cache.match(f))) await cache.add(f);
  await cache.put('./', page);
}

self.addEventListener('install', (e) => {
  e.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await keepPage(cache, await fetch('./', { cache: 'no-cache' }));
      self.skipWaiting();
    })(),
  );
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const target = e.request.mode === 'navigate' ? './' : e.request;
      const copy = await cache.match(target);
      if (copy && url.pathname.includes('/assets/')) return copy;
      const network = fetch(e.request);
      e.waitUntil(
        network
          .then((answer) => {
            if (!answer.ok) return;
            return target === './' ? keepPage(cache, answer.clone()) : cache.put(target, answer.clone());
          })
          .catch(() => {}),
      );
      if (!copy) return network;
      const wait = new Promise((ok) => setTimeout(ok, PATIENCE, copy));
      return Promise.race([network.catch(() => copy), wait]);
    })(),
  );
});
