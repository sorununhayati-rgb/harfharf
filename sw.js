// Harf Harf çevrimdışı önbellek. Oyunu güncelleyince SURUM'ü artır.
const SURUM = "harfharf-38";
const DOSYALAR = [
  "sorular/codex-ek2.js",
  "sorular/codex-turlar19.js",
  "sorular/codex-ek3.js",
  "sorular/ek-25aralik.js",
  "./", "index.html", "manifest.json", "canli.js", "deste.js", "deste.css", "img/3b/logo.webp", "img/3b/simsek.webp", "img/3b/atom.webp", "img/3b/tapinak.webp", "img/3b/kitap.webp", "img/3b/tv.webp", "img/3b/fincan.webp", "img/3b/top.webp", "img/3b/kupa.webp", "img/3b/para.webp", "img/3b/lig-bronz.webp", "img/3b/lig-gumus.webp", "img/3b/lig-altin.webp", "img/3b/lig-elmas.webp", "img/3b/lig-efsane.webp", "img/3b/lig-veteran.webp", "img/3b/para-kucuk-don.webp", "ikon-192.png", "ikon-512.png",
  "img/logo.webp", "img/arkaplan.jpg", "img/konu-tarih.webp", "img/konu-cografya.webp",
  "img/konu-bilim.webp", "img/maskot-mutlu.webp", "img/maskot-uzgun.webp",
  "img/konu-besiktas.webp", "img/konu-biyoloji.webp", "img/konu-edebiyat.webp", "img/konu-fenerbahce.webp", "img/konu-galatasaray.webp", "img/konu-genel-kultur.webp", "img/konu-kimya.webp", "img/konu-muzik.webp", "img/konu-sinema.webp", "img/konu-spor.webp", "img/konu-trabzonspor.webp",
  "sorular/bilim-ek.js", "sorular/cografya-ek.js", "sorular/edebiyat-ek.js", "sorular/kimya-ek.js", "sorular/muzik-ek.js", "sorular/sinema-ek.js", "sorular/tarih-ek.js",
  "sorular/genel-kultur-ek.js", "sorular/biyoloji-ek.js", "sorular/spor-ek.js", "sorular/mitoloji.js", "sorular/yemek.js", "sorular/siyer.js", "sorular/turk-kulturu.js", "sorular/fizik.js", "sorular/matematik.js", "sorular/tarih-ek2.js", "sorular/cografya-ek2.js", "sorular/edebiyat-ek2.js", "sorular/biyoloji-ek2.js", "sorular/yemek-ek.js", "sorular/besiktas-ek.js", "sorular/galatasaray-ek.js", "sorular/fenerbahce-ek.js", "sorular/kimya-ek2.js", "sorular/fizik-ek.js", "sorular/tarih-ek3.js", "sorular/cografya-ek3.js", "sorular/yesilcam.js", "sorular/doksanlar.js", "sorular/teknoloji.js", "sorular/uzay.js", "sorular/saglik.js", "sorular/biyoloji-ek3.js", "sorular/matematik-ek.js", "sorular/spor-ek2.js", "sorular/spor-ek3.js", "sorular/muzik-ek2.js", "sorular/sinema-ek2.js", "sorular/fizik-ek2.js", "sorular/kimya-ek3.js", "sorular/edebiyat-ek3.js", "sorular/tarih-ek4.js", "sorular/trabzonspor-ek.js", "sorular/mitoloji-ek3.js", "sorular/cografya-ek5.js", "sorular/bilim-ek2.js", "sorular/genel-ek2.js", "sorular/codex-ek1.js", "sorular/atasozleri.js", "sorular/turk-dizileri.js", "sorular/besiktas.js", "sorular/bilim.js", "sorular/biyoloji.js", "sorular/cografya.js", "sorular/edebiyat.js", "sorular/fenerbahce.js", "sorular/galatasaray.js", "sorular/genel-kultur.js", "sorular/kimya.js", "sorular/muzik.js", "sorular/sinema.js", "sorular/spor.js", "sorular/tarih.js", "sorular/trabzonspor.js"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR.map(d => new Request(d, { cache: "reload" })))).then(() => self.skipWaiting()));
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
    fetch(e.request, new URL(e.request.url).origin === location.origin ? { cache: "no-cache" } : undefined) // 10 dakikalık tarayıcı hafızasını atla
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
