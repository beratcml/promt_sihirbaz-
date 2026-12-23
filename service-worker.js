// Prompt Sihirbazı: servis çalışanı
// Strateji: ÖNCE İNTERNET, internet yoksa kayıtlı kopya.
// Böylece siteyi GitHub'a her yüklediğinde kullanıcılar yeni sürümü hemen görür,
// eski sürümde takılıp kalmaz.

const CACHE = "prompt-sihirbazi-v1";
const PRECACHE = [
  "./",
  "index.html",
  "manifest.json",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Sadece kendi sitemizin GET isteklerine karış.
  // Supabase (yapay zeka) ve Google Form istekleri hiç cache'lenmez, doğrudan gider.
  if (req.method !== "GET" || url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req.url, { cache: "no-cache" })
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((hit) => hit || caches.match("index.html"))
      )
  );
});
