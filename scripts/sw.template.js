const CACHE = "soiree-__VERSION__";
const URLS = __URLS__;

self.addEventListener("install", (event) => {
  // Pas de skipWaiting : la nouvelle version attend que l'app soit fermée, jamais en pleine partie.
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(URLS.map((url) => new Request(url, { cache: "reload" })))),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((n) => n.startsWith("soiree-") && n !== CACHE).map((n) => caches.delete(n)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;
  event.respondWith(respond(request, url));
});

async function respond(request, url) {
  const cache = await caches.open(CACHE);
  // Next.js ajoute « ?_rsc=… » et des en-têtes variables aux données de page.
  const options = { ignoreSearch: true, ignoreVary: true };
  const isPage = request.mode === "navigate" && !url.pathname.endsWith("/");
  const cached = await cache.match(isPage ? url.pathname + "/" : request, options);
  if (cached) return cached;
  try {
    return await fetch(request);
  } catch (error) {
    const home = request.mode === "navigate" && (await cache.match("/"));
    if (home) return home;
    throw error;
  }
}
