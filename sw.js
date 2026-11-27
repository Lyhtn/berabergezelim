// sw.js — Denizli'yi Geziyoruz hafif PWA Service Worker (Network-First, /api/ hariç)
const CACHE_NAME = "denizliyigeziyoruz-v1";
const PRECACHE_URLS = [
  "/",
  "/index.html",
  "/nasilgiderim.html",
  "/css/golge-portal.css",
  "/css/chatbot.css",
  "/js/golge-engine.js",
  "/js/route-intel.js",
  "/js/ai-chatbot.js",
  "/manifest.json",
  "/img/icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // API ve dış servis isteklerini asla önbelleğe alma
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match("/404.html")))
  );
});
