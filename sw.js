// sw.js — Denizli'yi Geziyoruz güvenli PWA Service Worker (v2)
const CACHE_NAME = "denizliyigeziyoruz-v2";
const STATIC_CACHE_PATHS = [
  "/css/golge-portal.css",
  "/css/chatbot.css",
  "/js/golge-engine.js",
  "/js/route-intel.js",
  "/js/ai-chatbot.js",
  "/manifest.json",
  "/img/icon.png",
  "/404.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_CACHE_PATHS)).catch(() => {})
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
  if (url.origin !== self.location.origin) return;

  // API, XML/TXT ve sayfa yönlendirmelerini (navigate) doğrudan ağa bırak — SW yönlendirme hatasını önle
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname === "/sitemap.xml" ||
    url.pathname === "/robots.txt"
  ) {
    return;
  }

  // HTML sayfa gezinmeleri: Ağ öncelikli; sadece gerçekten çevrimdışıysa güvenli Fallback döndür
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        return (
          (await cache.match(req)) ||
          (await cache.match("/404.html")) ||
          new Response("Bağlantı kurulamadı.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" }
          })
        );
      })
    );
    return;
  }

  // Statik varlıklar (CSS/JS/görseller): Network-First + güvenli önbellek
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req);
        return cached || Response.error();
      })
  );
});
