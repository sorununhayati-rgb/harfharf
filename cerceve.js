// Soru kartı çerçeveleri: altınla alınır ya da kazanılır. Yalnız görünüş; süreyi, puanı ve şansı değiştirmez.
// CUZDAN.cerceveler: sahip olunanlar, CUZDAN.cerceve: takılı olan. Bilinmeyen kimlik Klasik sayılır.
const CERCEVE = {
  klasik: { ad: "Klasik" },
  safir: { ad: "Safir", fiyat: 150 },
  ametist: { ad: "Ametist", fiyat: 400 },
  galaksi: { ad: "Galaksi", fiyat: 900 },
  sampiyon: { ad: "Şampiyon", sart: "İlk kupanı kazanınca açılır" },
  yilbasi: { ad: "Yılbaşı", sart: "Yılbaşı Turu'nda 10 doğru yapınca açılır" },
  gumus: { ad: "Gümüş", sart: "Gümüş ligine çıkınca açılır" },
  altin: { ad: "Altın", sart: "Altın ligine çıkınca açılır" },
  elmas: { ad: "Elmas", sart: "Elmas ligine çıkınca açılır" },
  efsane: { ad: "Efsane", sart: "Efsane ligine çıkınca açılır" },
  veteran: { ad: "Veteran", sart: "Veteran ligine çıkınca açılır" }
};
if (!Array.isArray(CUZDAN.cerceveler)) CUZDAN.cerceveler = [];
const cerceveVar = id => id === "klasik" || CUZDAN.cerceveler.includes(id) || (id === "sampiyon" && CUZDAN.kupa > 0);
const cerceveTakili = () => Object.hasOwn(CERCEVE, CUZDAN.cerceve || "") && cerceveVar(CUZDAN.cerceve) ? CUZDAN.cerceve : "klasik";
/** Bir kutuya çerçeve giydirir. id sunucudan da gelebilir, tanınmıyorsa çıplak kalır. */
function cerceveGiy(e, id) {
  const v = Object.hasOwn(CERCEVE, id || "") && id !== "klasik";
  e.classList.toggle("cer", v);
  if (v) e.style.setProperty("--cer", "url(" + new URL("img/cerceve/" + id + ".webp", document.baseURI) + ")"); else e.style.removeProperty("--cer");
  return e;
}
const cerceveTak = id => { CUZDAN.cerceve = id; altinYaz(); cerceveGiy($("soru"), cerceveTakili()); };
cerceveGiy($("soru"), cerceveTakili());

const cerEl = (ad, sinif, ...ic) => { const e = document.createElement(ad); e.className = sinif; e.append(...ic); return e; };
/** Önizleme + seçenekler + tek düğme. Mağazada ve ayarlardan açılan pencerede aynısı kullanılır. */
function cerceveSecici(yer, bak = cerceveTakili(), degisti) {
  const c = CERCEVE[bak], var_ = cerceveVar(bak), takili = cerceveTakili() === bak, eksik = (c.fiyat || 0) - CUZDAN.altin;
  const yenile = id => cerceveSecici(yer, id, degisti);
  const ornek = cerceveGiy(cerEl("div", "cOrnek", cerEl("small", "", "Ç İLE BAŞLIYOR"), "Soru kartın böyle görünecek"), bak);
  const liste = cerEl("div", "cListe", ...Object.entries(CERCEVE).filter(([id]) => id !== "yilbasi" || cerceveVar(id) || typeof yilbasiAcik === "function" && yilbasiAcik()).map(([id, k]) => {
    const alt = cerEl("small", "");
    if (cerceveVar(id)) alt.textContent = cerceveTakili() === id ? "Takılı" : "Senin"; else if (k.fiyat) alt.innerHTML = PARA + k.fiyat; else alt.textContent = "Ödül";
    const b = cerEl("button", "cSec" + (id === bak ? " secili" : ""), cerceveGiy(cerEl("i", "cMini"), id), cerEl("b", "", k.ad), alt);
    b.dataset.id = id; b.setAttribute("aria-pressed", id === bak); b.onclick = () => { ses("tikla"); yenile(id); yer.querySelector('[data-id="' + id + '"]')?.focus({ preventScroll: true }); };
    return b;
  }));
  const is = cerEl("button", "ana");
  if (var_) { is.textContent = takili ? "Takılı" : "Bu çerçeveyi tak"; is.disabled = takili; is.onclick = () => { cerceveTak(bak); ses("dogru"); yenile(bak); }; }
  else if (c.fiyat) {
    is.textContent = eksik > 0 ? eksik + " altın daha lazım" : c.fiyat + " altınla al ve tak"; is.disabled = eksik > 0;
    is.onclick = () => {
      if (cerceveVar(bak) || CUZDAN.altin < c.fiyat) return; // çift dokunuş iki kez ödetmesin
      CUZDAN.cerceveler.push(bak); CUZDAN.cerceve = bak; altinYaz(-c.fiyat); // sahiplik ve altın tek kayıtta
      cerceveGiy($("soru"), bak); ses("bitti"); titret(60); yenile(bak); degisti?.();
    };
  } else { is.textContent = c.sart; is.disabled = true; }
  yer.replaceChildren(ornek, liste, is, cerEl("p", "not", "1v1'de rakibin de çerçeveni görür. Çerçeveler bu cihazda saklanır; uygulamayı ya da tarayıcı verilerini silersen gider."));
}
function cercevePencere(bak) { const yer = cerEl("div", "cYer"); cerceveSecici(yer, bak); pencereAc("Soru kartı çerçevesi", yer); }

// giriş noktaları: ayarlar (her yerde) ve sitede üstteki altın (uygulamada altın mağazayı açar)
const cerceveAc = cerEl("button", "ana ikincil kucuk", "Soru kartı çerçevesi");
cerceveAc.id = "cerceveAc"; cerceveAc.onclick = () => { if (oyunda()) return; kapat("ayarlar"); cercevePencere(); };
$("gecmisSil").before(cerceveAc);
const cerceveAyar = ayarGoster; ayarGoster = () => { cerceveAc.hidden = oyunda(); cerceveAyar(); };
if (!window.Capacitor?.isNativePlatform?.()) { const a = document.querySelector("#giris .ustbar .altin"); a.setAttribute("role", "button"); a.setAttribute("aria-label", "Altınınla çerçeve al"); a.tabIndex = 0; a.style.cursor = "pointer"; a.onclick = () => cercevePencere(); a.onkeydown = e => { if (e.key === "Enter") cercevePencere(); }; }
