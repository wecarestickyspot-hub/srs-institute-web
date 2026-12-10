const CACHE_NAME = "srs-pwa-static-v1";
const STATIC_ASSETS = [
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/logo.jpg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // NEVER cache authenticated portals, admin routes, or API endpoints
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/student") ||
    url.pathname.startsWith("/teacher") ||
    url.pathname.startsWith("/admin")
  ) {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(
            "<html><body style='font-family:sans-serif;text-align:center;padding:40px;background:#0a1128;color:#fff'><h2>You are offline</h2><p>Please check your internet connection to access SRS Student Portal.</p><button onclick='location.reload()' style='padding:10px 20px;background:#c59b27;color:#fff;border:none;border-radius:8px;font-weight:bold;margin-top:12px'>Retry</button></body></html>",
            {
              status: 503,
              headers: { "Content-Type": "text/html; charset=utf-8" },
            }
          )
      )
    );
    return;
  }

  // Static assets: cache-first for icons/images, network-first for other GETs
  if (STATIC_ASSETS.includes(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request))
    );
  }
});
