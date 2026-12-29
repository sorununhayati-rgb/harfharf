// Harf Harf çevrimdışı önbellek. Oyunu güncelleyince SURUM'ü artır.
const SURUM = "harfharf-44";
const DOSYALAR = [
  "ses/tikla.mp3", "ses/kart.mp3", "ses/dogru.mp3", "ses/yanlis.mp3", "ses/pas.mp3", "ses/altin.mp3", "ses/tik.mp3", "ses/bitti.mp3",
  "sorular/codex-ek2.js",
  "sorular/codex-turlar19.js",
  "sorular/codex-ek3.js",
  "sorular/ek-25aralik.js",
  "sorular/ek-27aralik.js", "sorular/ek-28aralik.js", "sorular/ek-27aralik-2.js", "sorular/ek-29aralik.js",
  "./", "index.html", "font/rubik.css", "font/rubik-latin.woff2", "font/rubik-latin-ext.woff2", "manifest.json", "canli.js", "deste.js", "deste.css", "cerceve.js", "img/cerceve/bakir.webp", "img/cerceve/sarmasik.webp", "img/cerceve/artdeco.webp", "img/kart/parsomen.webp", "img/kart/mermer.webp", "img/kart/gece.webp", "yilbasi.js", "izin.js", "basarim.js", "img/metal.webp", "img/3b/hediye.webp", "img/basarim/bilgi.webp", "img/basarim/duello.webp", "img/basarim/gun.webp", "img/basarim/harf.webp", "img/basarim/konu.webp", "img/basarim/kupa.webp", "img/cerceve/altin.webp", "img/cerceve/ametist.webp", "img/cerceve/efsane.webp", "img/cerceve/elmas.webp", "img/cerceve/galaksi.webp", "img/cerceve/gumus.webp", "img/cerceve/safir.webp", "img/cerceve/sampiyon.webp", "img/cerceve/veteran.webp", "img/cerceve/yilbasi.webp", "img/menu/cerceve.webp", "img/menu/magaza.webp", "img/menu/siralama.webp", "img/sahne/90lar.webp", "img/sahne/atasoz.webp", "img/sahne/bilim.webp", "img/sahne/biyoloji.webp", "img/sahne/bjk.webp", "img/sahne/cografya.webp", "img/sahne/dizi.webp", "img/sahne/edebiyat.webp", "img/sahne/fb.webp", "img/sahne/fizik.webp", "img/sahne/genel.webp", "img/sahne/gs.webp", "img/sahne/halka.webp", "img/sahne/havai.webp", "img/sahne/karisik.webp", "img/sahne/kilic.webp", "img/sahne/kilit.webp", "img/sahne/kimya.webp", "img/sahne/kupa.webp", "img/sahne/matematik.webp", "img/sahne/meydan.webp", "img/sahne/mitoloji.webp", "img/sahne/muzik.webp", "img/sahne/podyum.webp", "img/sahne/rakip.webp", "img/sahne/saglik.webp", "img/sahne/sahne.webp", "img/sahne/sinema.webp", "img/sahne/siyer.webp", "img/sahne/spor.webp", "img/sahne/tarih.webp", "img/sahne/teknoloji.webp", "img/sahne/turk.webp", "img/sahne/uyelik.webp", "img/sahne/uzay.webp", "img/sahne/yemek.webp", "img/sahne/yesilcam.webp", "img/yilbasi/arka.webp", "img/yilbasi/isik.webp", "img/yilbasi/kar.webp", "img/3b/logo.webp", "img/3b/simsek.webp", "img/3b/atom.webp", "img/3b/tapinak.webp", "img/3b/kitap.webp", "img/3b/tv.webp", "img/3b/fincan.webp", "img/3b/top.webp", "img/3b/kupa.webp", "img/3b/para.webp", "img/3b/lig-bronz.webp", "img/3b/lig-gumus.webp", "img/3b/lig-altin.webp", "img/3b/lig-elmas.webp", "img/3b/lig-efsane.webp", "img/3b/lig-veteran.webp", "img/3b/para-kucuk-don.webp", "ikon-192.png", "ikon-512.png",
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
