// Harf Harf çevrimdışı önbellek. Oyunu güncelleyince SURUM'ü artır.
const SURUM = "harfharf-3";
const DOSYALAR = [
  "./", "index.html", "manifest.json", "ikon-192.png", "ikon-512.png",
  "img/logo.webp", "img/arkaplan.jpg", "img/konu-tarih.webp", "img/konu-cografya.webp",
  "img/konu-bilim.webp", "img/maskot-mutlu.webp", "img/maskot-uzgun.webp",
  "sorular/besiktas.js", "sorular/bilim.js", "sorular/biyoloji.js", "sorular/cografya.js", "sorular/edebiyat.js", "sorular/fenerbahce.js", "sorular/galatasaray.js", "sorular/genel-kultur.js", "sorular/kimya.js", "sorular/muzik.js", "sorular/sinema.js", "sorular/spor.js", "sorular/tarih.js", "sorular/trabzonspor.js"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(adlar => Promise.all(adlar.filter(a => a !== SURUM).map(a => caches.delete(a))))
    .then(() => self.clients.claim()));
});

// önce ağ, olmazsa önbellek: güncel sürüm gelsin, internetsiz de açılsın
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then(yanit => {
        if (yanit.ok && new URL(e.request.url).origin === location.origin) {
          const kopya = yanit.clone();
          caches.open(SURUM).then(c => c.put(e.request, kopya));
        }
        return yanit;
      })
      .catch(() => caches.match(e.request))
  );
});
