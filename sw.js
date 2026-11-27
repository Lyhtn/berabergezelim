// sw.js — Denizli'yi Geziyoruz Çevrimdışı (Offline) PWA Önbellek Motoru
const CACHE_NAME = "dyg-pwa-v20261137";

const CORE_PRECACHE = [
  "./",
  "index.html",
  "nasilgiderim.html",
  "termal-turizm.html",
  "hakkinda.html",
  "iletisim.html",
  "manifest.json",
  "css/golge-portal.css?v=20261134",
  "css/chatbot.css?v=20261132",
  "js/golge-engine.js?v=20261137",
  "js/route-intel.js?v=20261137",
  "js/ai-chatbot.js?v=20261134",
  "img/icon.png",
  "img/pamukkale_new.webp",
  "img/seyirtepesi.webp"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => Promise.allSettled(CORE_PRECACHE.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

function matchNavigationCache(request) {
  return caches.match(request, { ignoreSearch: true }).then((hit) => {
    if (hit) return hit;
    const url = new URL(request.url);
    const path = url.pathname;
    if (path === "/" || path === "") return caches.match("index.html");
    if (!path.endsWith(".html")) {
      return caches.match(path.replace(/^\//, "") + ".html").then((htmlHit) => htmlHit || caches.match("nasilgiderim.html") || caches.match("index.html"));
    }
    return caches.match("nasilgiderim.html").then((fb) => fb || caches.match("index.html"));
  });
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;
  if (url.pathname === "/admin" || url.pathname === "/admin.html") return;

  const isNav =
    request.mode === "navigate" ||
    (request.headers.get("accept") || "").includes("text/html") ||
    url.pathname.endsWith(".html");

  if (isNav) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => matchNavigationCache(request))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((response) => {
          if (response && response.ok && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => cached);
    })
  );
});
