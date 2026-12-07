// Inspections service worker: lets the app open with no signal.
// Bump VERSION whenever you upload a new index.html so tablets pick it up.
const VERSION = "inspections-v15";

const SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-512.png",
  "./icons/apple-touch-icon.png"
];

// Scanner and label libraries, loaded from public CDNs.
const LIBS = [
  "https://cdnjs.cloudflare.com/ajax/libs/jsbarcode/3.11.6/JsBarcode.all.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js",
  "https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(SHELL);
    await Promise.all(LIBS.map(url =>
      fetch(new Request(url, { mode: "no-cors" })).then(r => cache.put(url, r)).catch(() => {})
    ));
    self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== VERSION) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Pages: try the network first so updates show, fall back to the cached app.
  if (req.mode === "navigate") {
    event.respondWith((async () => {
      const cached = async () => (await caches.match("./index.html")) || (await caches.match("./"));
      try {
        const fresh = await fetch(req);
        // Only keep a good page. If the site is down or gone (404, 500), keep using the saved app.
        if (fresh.ok) {
          const cache = await caches.open(VERSION);
          cache.put("./index.html", fresh.clone());
          return fresh;
        }
        return (await cached()) || fresh;
      } catch (e) {
        return (await cached()) || Response.error();
      }
    })());
    return;
  }

  // Everything else (icons, libraries, fonts): cache first, refresh in the background.
  const cacheable = url.origin === location.origin || LIBS.includes(req.url) ||
    url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (!cacheable) return;
  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = await cache.match(req);
    const net = fetch(req).then(r => { if (r && (r.ok || r.type === "opaque")) cache.put(req, r.clone()); return r; }).catch(() => null);
    return hit || (await net) || Response.error();
  })());
});
