const CACHE_NAME = "dreamy-gallery-v3";
const ARTWORK = [
  "photo_2026-11-27_23-12-46.jpg",
  "photo_2026-11-27_23-12-57.jpg",
  "photo_2026-11-27_23-13-03.jpg",
  "photo_2026-11-27_23-13-05.jpg",
  "photo_2026-11-27_23-13-08.jpg",
  "photo_2026-11-27_23-13-10.jpg",
  "photo_2026-11-27_23-13-13.jpg",
  "photo_2026-11-27_23-13-15.jpg",
  "photo_2026-11-27_23-13-18.jpg",
  "photo_2026-11-27_23-13-20.jpg",
  "photo_2026-11-27_23-13-23.jpg",
  "photo_2026-11-27_23-13-25.jpg",
  "photo_2026-11-27_23-13-27.jpg",
  "photo_2026-11-27_23-13-29.jpg",
  "photo_2026-11-27_23-13-32.jpg",
  "photo_2026-11-27_23-13-34.jpg",
  "photo_2026-11-27_23-13-37.jpg",
  "photo_2026-11-27_23-13-39.jpg",
  "photo_2026-11-27_23-13-41.jpg",
  "photo_2026-11-27_23-13-44.jpg",
  "photo_2026-11-27_23-13-46.jpg",
];
const APP_SHELL = ["/", "/manifest.json", "/icon.svg", ...ARTWORK.map((image) => `/images/${image}`)];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
    ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    if (url.pathname.startsWith("/admin")) return;
    event.respondWith(
      fetch(request)
        .then(async (response) => {
          if (response.ok) {
            await caches.open(CACHE_NAME).then((cache) => cache.put(request, response.clone()));
          }
          return response;
        })
        .catch(async () => (await caches.match(request)) || (await caches.match("/"))),
    );
    return;
  }

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/images/") || ["/manifest.json", "/icon.svg"].includes(url.pathname)) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then(async (response) => {
            if (response.ok) {
              await caches.open(CACHE_NAME).then((cache) => cache.put(request, response.clone()));
            }
            return response;
          }),
      ),
    );
  }
});



