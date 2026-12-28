// Soru kartı çerçeveleri ve zeminleri: altınla alınır ya da kazanılır. Yalnız görünüş; süreyi, puanı ve şansı değiştirmez.
// CUZDAN.cerceveler: sahip olunanlar, CUZDAN.cerceve: takılı olan. Bilinmeyen kimlik Klasik sayılır.
const CERCEVE = {
  klasik: { ad: "Klasik" },
  safir: { ad: "Safir", fiyat: 150 },
  ametist: { ad: "Ametist", fiyat: 400 },
  galaksi: { ad: "Galaksi", fiyat: 900 },
  bakir: { ad: "Bakır", fiyat: 250 },
  sarmasik: { ad: "Sarmaşık", fiyat: 450 },
  artdeco: { ad: "Art Deco", fiyat: 650 },
  istanbul: { ad: "İstanbul", takim: true },
  sampiyon: { ad: "Şampiyon", sart: "İlk kupanı kazanınca açılır" },
  yilbasi: { ad: "Yılbaşı", sart: "Yılbaşı Turu'nda 10 doğru yapınca açılır" },
  gumus: { ad: "Gümüş", sart: "Gümüş ligine çıkınca açılır" },
  altin: { ad: "Altın", sart: "Altın ligine çıkınca açılır" },
  elmas: { ad: "Elmas", sart: "Elmas ligine çıkınca açılır" },
  efsane: { ad: "Efsane", sart: "Efsane ligine çıkınca açılır" },
  veteran: { ad: "Veteran", sart: "Veteran ligine çıkınca açılır" }
};
// Kart görünümleri: soru kartının zemini. CUZDAN.kartlar: sahip olunanlar, CUZDAN.kart: takılı olan.
const KART = {
  klasik: { ad: "Klasik" },
  parsomen: { ad: "Parşömen", fiyat: 100, yazi: "#3d2411" },
  mermer: { ad: "Mermer", fiyat: 200, yazi: "#23272b" },
  gece: { ad: "Gece Mürekkebi", fiyat: 300, yazi: "#fff" },
  istanbul: { ad: "İstanbul", takim: true, yazi: "#14264f" }
};
if (!Array.isArray(CUZDAN.cerceveler)) CUZDAN.cerceveler = [];
if (!Array.isArray(CUZDAN.kartlar)) CUZDAN.kartlar = [];
// İstanbul takımı yalnız uygulamada satılır (magaza.js window.TAKIM'i kurar); CUZDAN.istanbul mağazadaki alımla eşlenir
const cerceveVar = id => id === "klasik" || (id === "istanbul" && !!CUZDAN.istanbul) || CUZDAN.cerceveler.includes(id) || (id === "sampiyon" && CUZDAN.kupa > 0);
const cerceveTakili = () => Object.hasOwn(CERCEVE, CUZDAN.cerceve || "") && cerceveVar(CUZDAN.cerceve) ? CUZDAN.cerceve : "klasik";
/** Bir kutuya çerçeve giydirir. id sunucudan da gelebilir, tanınmıyorsa çıplak kalır. */
function cerceveGiy(e, id) {
  const v = Object.hasOwn(CERCEVE, id || "") && id !== "klasik";
  e.classList.toggle("cer", v);
  if (v) e.style.setProperty("--cer", "url(" + new URL("img/cerceve/" + id + ".webp", document.baseURI) + ")"); else e.style.removeProperty("--cer");
  return e;
}
const kartVar = id => id === "klasik" || (id === "istanbul" ? !!CUZDAN.istanbul : CUZDAN.kartlar.includes(id));
const kartTakili = () => Object.hasOwn(KART, CUZDAN.kart || "") && kartVar(CUZDAN.kart) ? CUZDAN.kart : "klasik";
function kartGiy(e, id) {
  const v = Object.hasOwn(KART, id || "") && id !== "klasik";
  e.classList.toggle("kartli", v);
  if (v) { e.style.setProperty("--kart", "url(" + new URL("img/kart/" + id + ".webp", document.baseURI) + ")"); e.style.setProperty("--kartY", KART[id].yazi); }
  else { e.style.removeProperty("--kart"); e.style.removeProperty("--kartY"); }
  return e;
}
const gorunumGiy = () => { cerceveGiy($("soru"), cerceveTakili()); kartGiy($("soru"), kartTakili()); };
const kartTak = id => { CUZDAN.kart = id; altinYaz(); gorunumGiy(); };
const cerceveTak = id => { CUZDAN.cerceve = id; altinYaz(); cerceveGiy($("soru"), cerceveTakili()); };
gorunumGiy();

const cerEl = (ad, sinif, ...ic) => { const e = document.createElement(ad); e.className = sinif; e.append(...ic); return e; };
const GORUNUM = {
  cerceve: { ad: "Çerçeve", liste: CERCEVE, sahip: () => CUZDAN.cerceveler, var_: cerceveVar, takili: cerceveTakili, giy: cerceveGiy, tak: cerceveTak, dugme: "Bu çerçeveyi tak", alan: "cerceve" },
  kart: { ad: "Kart zemini", liste: KART, sahip: () => CUZDAN.kartlar, var_: kartVar, takili: kartTakili, giy: kartGiy, tak: kartTak, dugme: "Bu zemini kullan", alan: "kart" }
};
/** Önizleme + seçenekler + tek düğme. Mağazada ve ayarlardan açılan pencerede aynısı kullanılır. Açık sekme yer.dataset.tur'da durur. */
function cerceveSecici(yer, bak, degisti) {
  const tur = yer.dataset.tur === "kart" ? "kart" : "cerceve", G = GORUNUM[tur];
  bak = Object.hasOwn(G.liste, bak || "") ? bak : G.takili();
  const c = G.liste[bak], var_ = G.var_(bak), takili = G.takili() === bak, eksik = (c.fiyat || 0) - CUZDAN.altin, T = window.TAKIM;
  const yenile = id => cerceveSecici(yer, id, degisti);
  const sekme = cerEl("div", "cSekme", ...Object.entries(GORUNUM).map(([id, g]) => {
    const b = cerEl("button", id === tur ? "secili" : "", g.ad);
    b.setAttribute("aria-pressed", id === tur); b.onclick = () => { ses("tikla"); yer.dataset.tur = id; yenile(); yer.querySelector(".cSekme .secili").focus({ preventScroll: true }); };
    return b;
  }));
  // takım parçasına bakarken çerçeve ve zemin birlikte görünür
  const birlikte = c.takim && !var_, ornek = cerEl("div", "cOrnek", cerEl("small", "", "Ç İLE BAŞLIYOR"), "Soru kartın böyle görünecek");
  cerceveGiy(ornek, tur === "cerceve" || birlikte ? bak : cerceveTakili()); kartGiy(ornek, tur === "kart" || birlikte ? bak : kartTakili());
  const liste = cerEl("div", "cListe", ...Object.entries(G.liste).filter(([id, k]) => G.var_(id) || (k.takim ? !!T : id !== "yilbasi" || typeof yilbasiAcik === "function" && yilbasiAcik())).map(([id, k]) => {
    const alt = cerEl("small", "");
    if (G.var_(id)) alt.textContent = G.takili() === id ? "Takılı" : "Senin"; else if (k.takim) alt.textContent = T.fiyat(); else if (k.fiyat) alt.innerHTML = PARA + k.fiyat; else alt.textContent = "Ödül";
    const b = cerEl("button", "cSec" + (id === bak ? " secili" : ""), G.giy(cerEl("i", "cMini"), id), cerEl("b", "", k.ad), alt);
    b.dataset.id = id; b.setAttribute("aria-pressed", id === bak); b.onclick = () => { ses("tikla"); yenile(id); yer.querySelector('[data-id="' + id + '"]')?.focus({ preventScroll: true }); };
    return b;
  }));
  const is = cerEl("button", "ana"), not = cerEl("p", "not", tur === "kart" ? "Kart zeminini yalnız sen görürsün. Altınla aldıkların bu cihazda saklanır; uygulamayı ya da tarayıcı verilerini silersen gider."
    : "1v1'de rakibin de çerçeveni görür. Çerçeveler bu cihazda saklanır; uygulamayı ya da tarayıcı verilerini silersen gider.");
  if (c.takim) not.textContent = "İstanbul takımı: çini çerçeve ve laleli kart zemini birlikte. Uygulamayı silersen Mağaza'daki \"Satın alımı geri yükle\" ile geri gelir.";
  if (var_) { is.textContent = takili ? "Takılı" : G.dugme; is.disabled = takili; is.onclick = () => { G.tak(bak); ses("dogru"); yenile(bak); }; }
  else if (c.takim) {
    is.textContent = T ? "İstanbul takımını al · " + T.fiyat() : "Uygulamada satılır"; is.disabled = !T;
    is.onclick = async () => {
      is.disabled = true; const sonuc = await T.al();
      if (degisti) degisti(); else { yenile(bak); if (sonuc) yer.querySelector(".not").textContent = sonuc; }
    };
  }
  else if (c.fiyat) {
    is.textContent = eksik > 0 ? eksik + " altın daha lazım" : c.fiyat + " altınla al ve tak"; is.disabled = eksik > 0;
    is.onclick = () => {
      if (G.var_(bak) || CUZDAN.altin < c.fiyat) return; // çift dokunuş iki kez ödetmesin
      G.sahip().push(bak); CUZDAN[G.alan] = bak; altinYaz(-c.fiyat); // sahiplik ve altın tek kayıtta
      gorunumGiy(); ses("bitti"); titret(60); yenile(bak); degisti?.();
    };
  } else { is.textContent = c.sart; is.disabled = true; }
  yer.replaceChildren(sekme, ornek, liste, is, not);
}
function cercevePencere(bak) { const yer = cerEl("div", "cYer"); cerceveSecici(yer, bak); pencereAc("Soru kartı görünümü", yer); }

// giriş noktaları: ayarlar (her yerde) ve sitede üstteki altın (uygulamada altın mağazayı açar)
const cerceveAc = cerEl("button", "ana ikincil kucuk", "Soru kartı görünümü");
cerceveAc.id = "cerceveAc"; cerceveAc.onclick = () => { if (oyunda()) return; kapat("ayarlar"); cercevePencere(); };
$("gecmisSil").before(cerceveAc);
const cerceveAyar = ayarGoster; ayarGoster = () => { cerceveAc.hidden = oyunda(); cerceveAyar(); };
if (!window.Capacitor?.isNativePlatform?.()) { const a = document.querySelector("#giris .ustbar .altin"); a.setAttribute("role", "button"); a.setAttribute("aria-label", "Altınınla çerçeve al"); a.tabIndex = 0; a.style.cursor = "pointer"; a.onclick = () => cercevePencere(); a.onkeydown = e => { if (e.key === "Enter") cercevePencere(); }; }
