// Üyelik, Dereceli Mod (canlı maç) ve sıralama. index.html'deki oyunun üstüne kurulur; puanı ve doğru cevabı sunucu bilir.
const UYGULAMA = !!window.Capacitor?.isNativePlatform?.(), IPHONE = UYGULAMA && window.Capacitor.getPlatform() === "ios";
const SITE = "https://harfharf.com.tr/";
const YEREL = !UYGULAMA && location.hostname === "localhost"; // uygulamanın kendi adresi de localhost
const API = YEREL ? "http://localhost:8787" : "https://api.harfharf.com.tr";
const GOOGLE_ID = YEREL ? "" : "451774078061-tagtq2np7rvhpj5570dbvnun9tv0htdt.apps.googleusercontent.com"; // Google girişi numarası, gizli değil
const IPHONE_ID = "451774078061-ohqsvsol7tsk3o586im0nd66i4epteur.apps.googleusercontent.com"; // iPhone için Google istemci numarası, gizli değil
const UYE_KEY = "harfharf-uye", OTURUM_KEY = "harfharf-oturum"; // oturum jetonu yalnız uygulamada; sitede çerez var
const oturum = () => { try { return UYGULAMA && localStorage.getItem(OTURUM_KEY) || ""; } catch (e) { return ""; } };
let BEN = null, lobi = null, oda = null, davetBekliyor = false;

const el = (ad, ozellik = {}, ...ic) => { const e = Object.assign(document.createElement(ad), ozellik); e.append(...ic); return e; };
const yazi = (metin, sinif = "") => el("p", { textContent: metin, className: sinif });
async function iste(yol, yontem = "GET", govde) {
  let y;
  try { y = await fetch(API + yol, { method: yontem, ...(UYGULAMA ? { headers: oturum() ? { Authorization: "Bearer " + oturum() } : {} } : { credentials: "include" }), body: govde && JSON.stringify(govde) }); }
  catch (e) { throw Error("Bağlantı kurulamadı, internetini kontrol et."); }
  const v = await y.json().catch(() => ({}));
  if (!y.ok) throw Object.assign(Error(v.hata || "Bir sorun oldu."), { durum: y.status });
  return v;
}
const uyeIsaret = v => { try { if (!v) localStorage.removeItem(OTURUM_KEY); v ? localStorage.setItem(UYE_KEY, "1") : localStorage.removeItem(UYE_KEY); } catch (e) {} };
const uyeIsaretli = () => { try { return localStorage.getItem(UYE_KEY) === "1"; } catch (e) { return false; } };
const hataPencere = (e, tekrar) => pencereAc("Olmadı", yazi(e.message || e), ...(tekrar ? [dugme("Tekrar dene", "ana", tekrar)] : []));

// ---- kupa ve lig (sınırlar sunucudaki ortak.js ile aynı) ----
const LIGLER = [["Bronz", 0, 0, "bronz"], ["Gümüş", 200, 50, "gumus"], ["Altın", 500, 100, "altin"], ["Elmas", 1000, 200, "elmas"], ["Efsane", 1800, 500, "efsane"], ["Veteran", 3000, 1000, "veteran"]]
  .map(([ad, sinir, odul, resim]) => ({ ad, sinir, odul, resim }));
function ligCerceveleri(b) {
  BEN = b;
  const eksik = LIGLER.filter(l => l.sinir && (b.en_kupa ?? b.kupa) >= l.sinir && !cerceveVar(l.resim));
  if (eksik.length) { CUZDAN.cerceveler.push(...eksik.map(l => l.resim)); altinYaz(); }
}
const ligi = kupa => LIGLER.findLast(l => kupa >= l.sinir);
const ligResim = (l, sinif = "ligResim") => el("img", { src: "img/3b/lig-" + l.resim + ".webp", alt: l.ad + " ligi", className: sinif });
/** Üç boyutlu amblem: 24 karelik şeritle hafifçe sağa sola döner. */
const ligDon = (l, sinif = "ligResim", ek = "") => { const e = el("span", { className: sinif + " ligDon" }); e.style.backgroundImage = "url(img/3b/lig-" + l.resim + ek + "-don.webp)"; e.setAttribute("role", "img"); e.setAttribute("aria-label", l.ad + " ligi"); return e; };
/** Karşılaşma ekranındaki amblem; yılbaşı etkinliğinde Noel şapkalı modeli. */
const ligVs = l => el("span", { className: "ligVs" }, ligDon(l, "ligResim", yilbasiAcik() ? "-noel" : ""));
const kupaSimge = () => el("span", { className: "kupaSimge" });
/** Amblem, kupa sayısı ve sıradaki lige kalan yol. */
function ligKart(kupa, fark) {
  const l = ligi(kupa), ust = LIGLER[LIGLER.indexOf(l) + 1], cubuk = el("i");
  cubuk.style.width = (ust ? (kupa - l.sinir) / (ust.sinir - l.sinir) * 100 : 100) + "%";
  return el("div", { className: "ligKart" }, ligDon(l), el("div", {},
    el("b", { textContent: l.ad + " ligi" }),
    el("span", { className: "kupaSayi" }, kupaSimge(), String(kupa), ...(fark ? [el("em", { className: fark > 0 ? "arti" : "eksi", textContent: (fark > 0 ? "+" : "−") + Math.abs(fark) })] : [])),
    el("span", { className: "yol" }, cubuk), el("small", { textContent: ust ? ust.ad + " ligine " + (ust.sinir - kupa) + " kupa" : "En tepedesin" })));
}
/** Dereceli Mod kartının tepesi: oyuncunun lig amblemi, kupası ve sıradaki lige kalan yol. */
function derecePano() {
  const kutu = el("button", { className: "derecePano", onclick: () => uyeyle(ligPencere) });
  const doldur = b => { const l = ligi(b.kupa);
    kutu.replaceChildren(ligKart(b.kupa), el("span", { className: "panoAlt" }, el("span", { textContent: (b.ad || "Sen") + " · Bu hafta " + (b.hafta?.galibiyet ?? 0) + " galibiyet" }), el("span", { textContent: "Ligler ›" })));
    kutu.classList.remove("misafir"); kutu.style.setProperty("--lig", "var(--lig-" + l.resim + ")"); };
  const misafir = () => { kutu.classList.add("misafir");
    kutu.replaceChildren(el("div", { className: "ligKart" }, ligResim(LIGLER[0]), el("div", {}, el("b", { textContent: "Ligini gör" }),
      el("small", { textContent: "Giriş yap, Bronz ligden başla, kupa toplayıp Veteran'a yüksel." }))), el("span", { className: "panoAlt" }, el("span", { textContent: "Giriş yap ›" }))); };
  BEN?.kupa != null ? doldur(BEN) : misafir();
  if (BEN || uyeIsaretli()) iste("/ben").then(b => { ligCerceveleri(b); doldur(b); }, () => {});
  return kutu;
}
function ligPencere() {
  iste("/ben").then(b => { ligCerceveleri(b); const su = ligi(b.kupa);
    pencereAc("Kupam ve ligim", ligKart(b.kupa), el("ol", { className: "ligler" }, ...LIGLER.map(l => el("li", { className: l === su ? "ben" : "" }, ligResim(l), el("span", { textContent: l.ad }), el("i", {}, kupaSimge(), String(l.sinir)), el("i", {}, ...(l.odul ? [el("span", { className: "para" }), String(l.odul), cerceveGiy(cerEl("span", "cMini"), l.resim)] : []))))),
      yazi("Gerçek rakibi yenince 20-40 kupa kazanırsın. Yenilince kupan düşer, ligin yükseldikçe kayıp da büyür. Efsane ve Veteran liginde yalnız gerçek rakip kupa kazandırır. Arkadaş davetinde kupa değişmez.", "not"),
      dugme("Kupa sıralaması", "ana ikincil", () => siralamaPencere("kupa"))); },
    e => e.durum === 401 ? (BEN = null, uyeIsaret(false), girisPencere(ligPencere)) : hataPencere(e, ligPencere));
}

// ---- giriş ----
/** Üye ve takma adı varsa işi yapar; yoksa önce giriş ekranlarını gösterir. */
async function uyeyle(is) {
  if (!BEN && uyeIsaretli()) {
    try { ligCerceveleri(await iste("/ben")); }
    catch (e) { if (e.durum !== 401) return hataPencere(e, () => uyeyle(is)); uyeIsaret(false); }
  }
  if (!BEN) return girisPencere(is);
  if (!BEN.ad) return adPencere(is);
  is();
}
function girisPencere(is) {
  const uyari = yazi("", "uyari"), yer = el("div", { className: "googleYer" });
  const bitti = async () => { try { uyeIsaret(true); ligCerceveleri(await iste("/ben")); uyeyle(is); } catch (e) { uyeIsaret(false); uyari.textContent = e.message; } };
  const icerik = [yazi("Dereceli Mod ve sıralama için giriş yap. Diğer oyunlar girişsiz oynanır." + (IPHONE ? " Sitede oynuyorsan Google ile gir, kupaların aynı kalsın." : ""))];
  // Google, Instagram ve Facebook'un kendi tarayıcısında girişe izin vermiyor
  if (!UYGULAMA && /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|; wv\)/i.test(navigator.userAgent)) {
    const kopyala = dugme("Bağlantıyı kopyala", "ana", async () => { try { await navigator.clipboard.writeText(location.origin + location.pathname + location.search); kopyala.textContent = "Kopyalandı"; } catch (e) { kopyala.textContent = "harfharf.com.tr"; } });
    return pencereAc("Tarayıcıda aç", yazi("Google girişi bu uygulamanın içinde çalışmıyor. Sağ üstteki üç noktaya dokun, “Tarayıcıda aç” seçeneğini seç."), kopyala);
  }
  pencereAc("Giriş yap", ...icerik, yer, uyari, el("p", { className: "not", innerHTML: 'Şifre, e-posta ve gerçek adın tutulmaz. 13 yaşından küçükler üye olamaz. <a href="' + SITE + 'gizlilik.html" target="_blank" rel="noopener">Gizlilik</a>' }));
  if (UYGULAMA) return uygulamaGirisi(yer, uyari, bitti);
  if (YEREL && !GOOGLE_ID) { // yalnız bu bilgisayarda deneme
    const kim = el("input", { placeholder: "deneme adı", className: "duz" });
    return yer.append(kim, dugme("Deneme girişi", "ana", () => iste("/giris-deneme", "POST", { kim: kim.value || "1" }).then(bitti, e => uyari.textContent = e.message)));
  }
  const ciz = () => {
    google.accounts.id.initialize({ client_id: GOOGLE_ID, callback: c => iste("/giris", "POST", { jeton: c.credential }).then(bitti, e => uyari.textContent = e.message) });
    google.accounts.id.renderButton(yer, { theme: acikMi() ? "outline" : "filled_blue", size: "large", shape: "pill", text: "continue_with", locale: "tr", width: 260 });
  };
  if (window.google?.accounts) return ciz();
  yer.textContent = "Yükleniyor…";
  document.head.append(el("script", { src: "https://accounts.google.com/gsi/client", onload: () => { yer.textContent = ""; ciz(); }, onerror: () => { yer.textContent = ""; uyari.textContent = "Google girişi yüklenemedi."; } }));
}
/** Uygulamada telefonun kendi giriş ekranı açılır. iPhone'da Apple ile giriş de sunulur (App Store kuralı). */
function uygulamaGirisi(yer, uyari, bitti) {
  const { SocialLogin } = window.Capacitor.Plugins;
  const gir = kaynak => async e => {
    const hepsi = [...yer.querySelectorAll("button")]; hepsi.forEach(b => b.disabled = true); uyari.textContent = "";
    try {
      await SocialLogin.initialize({ ...((!IPHONE || IPHONE_ID) && { google: { webClientId: GOOGLE_ID, ...(IPHONE && { iOSClientId: IPHONE_ID }) } }), ...(IPHONE && { apple: { clientId: "com.rkbmedia.harfharf", useProperTokenExchange: true } }) });
      const { result } = await SocialLogin.login({ provider: kaynak, options: kaynak === "apple" ? { scopes: [] } : {} });
      if (!result?.idToken) throw Error("Giriş tamamlanmadı, tekrar dene.");
      const v = await iste("/giris", "POST", { kaynak, jeton: result.idToken, kod: result.authorizationCode });
      try { localStorage.setItem(OTURUM_KEY, v.oturum); } catch (h) {}
      await bitti();
    } catch (h) { if (!/cancel|iptal|1001/i.test((h?.code || "") + " " + (h?.message || ""))) uyari.textContent = h?.message && /[çğışöü]/i.test(h.message) ? h.message : "Giriş yapılamadı, tekrar dene."; }
    hepsi.forEach(b => b.disabled = false);
  };
  if (IPHONE) yer.append(dugme("Apple ile devam et", "ana girisApple", gir("apple")));
  if (!IPHONE || IPHONE_ID) yer.append(dugme("Google ile devam et", "ana girisGoogle", gir("google")));
}
function adPencere(is) {
  const uyari = yazi("", "uyari"), kutu = el("input", { placeholder: "Takma adın", maxLength: 16, autocomplete: "off", className: "duz", value: BEN.ad || "" });
  kutu.setAttribute("aria-label", "Takma ad");
  const onay = el("input", { type: "checkbox", className: "anahtar" });
  const ilk = !BEN.ad;
  const kaydet = dugme("Kaydet", "ana", async () => {
    if (ilk && !onay.checked) return uyari.textContent = "Devam etmek için onay ver.";
    kaydet.disabled = true;
    try { BEN.ad = (await iste("/ad", "POST", { ad: kutu.value })).ad; is(); }
    catch (e) { uyari.textContent = e.message; kaydet.disabled = false; }
  });
  kutu.onkeydown = e => { if (e.key === "Enter") kaydet.click(); };
  pencereAc(ilk ? "Takma adını seç" : "Takma adını değiştir", yazi("Rakiplerin ve sıralama bu adı görür. Gerçek adını yazma."), kutu,
    ...(ilk ? [el("label", { className: "satir" }, el("span", { innerHTML: '13 yaşından büyüğüm, <a href="' + SITE + 'gizlilik.html" target="_blank" rel="noopener">gizlilik metnini</a> okudum' }), onay)] : []), uyari, kaydet);
}
function hesapPencere() {
  const s = (ad, v) => el("div", { className: "satir" }, el("span", { textContent: ad }), el("span", { textContent: v.puan + " puan · " + v.galibiyet + " galibiyet" }));
  iste("/ben").then(b => { ligCerceveleri(b); pencereAc(b.ad, ligKart(b.kupa), s("Bu hafta", b.hafta), s("Bu ay", b.ay), s("Tüm zamanlar", b.tum),
    dugme("Takma adı değiştir", "ana ikincil", () => adPencere(hesapPencere)),
    dugme("Çıkış yap", "ana ikincil", async () => { try { await iste("/cikis", "POST"); BEN = null; uyeIsaret(false); kapat("gunluk"); } catch (e) { hataPencere(e); } }),
    dugme("Hesabımı sil", "ana ikincil tehlike", () => pencereAc("Hesabın silinsin mi?", yazi("Takma adın ve bütün puanların kalıcı olarak silinir. Geri alınamaz."),
      dugme("Evet, sil", "ana tehlike", async () => { try { await iste("/ben", "DELETE"); BEN = null; uyeIsaret(false); pencereAc("Hesabın silindi", yazi("Dilediğin zaman yeniden üye olabilirsin.")); } catch (e) { hataPencere(e); } }),
      dugme("Vazgeç", "ana ikincil", hesapPencere)))); }, e => e.durum === 401 ? (BEN = null, uyeIsaret(false), girisPencere(hesapPencere)) : hataPencere(e, hesapPencere));
}

// ---- sıralama ----
const DONEMLER = { hafta: "Hafta", ay: "Ay", tum: "Tümü", kupa: "Kupa" };
async function siralamaPencere(donem = "hafta") {
  const sekmeler = el("div", { className: "secenek sekme" }, ...Object.entries(DONEMLER).map(([k, ad]) => dugme(ad, k === donem ? "secili" : "", () => siralamaPencere(k))));
  const yer = el("div", { className: "sira" }, yazi("Yükleniyor…"));
  pencereAc("Sıralama", sekmeler, yer,
    yazi(donem === "kupa" ? "Dereceli maçları kazandıkça kupan artar, ligin yükselir." : "Her doğru 1 puan, gerçek rakibi yenmek 10 puan. " + { hafta: "Her pazartesi sıfırlanır.", ay: "Her ayın 1'inde sıfırlanır.", tum: "Hiç sıfırlanmaz." }[donem], "not"),
    dugme(uyeIsaretli() ? "Hesabım" : "Giriş yap", "ana ikincil", () => uyeyle(hesapPencere)));
  let s; try { s = await iste("/siralama?donem=" + donem); } catch (e) { return yer.replaceChildren(yazi(e.message)); }
  const satir = x => el("li", { className: (x.ben ? "ben " : "") + (x.sira <= 3 ? "ilk" + x.sira : "") },
    el("b", { textContent: x.sira }), el("span", {}, x.ad, ...(s.birinci?.ad === x.ad ? [el("em", { textContent: donem === "hafta" ? "Geçen haftanın birincisi" : "Geçen ayın birincisi" })] : [])), ...(donem === "kupa" ? [ligResim(ligi(x.puan), "ligKucuk")] : []), el("i", { textContent: x.puan }));
  yer.replaceChildren(...(s.birinci && !s.liste.some(x => x.ad === s.birinci.ad) ? [yazi((donem === "hafta" ? "Geçen haftanın" : "Geçen ayın") + " birincisi: " + s.birinci.ad + " (" + s.birinci.puan + ")", "taht")] : []),
    s.liste.length ? el("ol", {}, ...s.liste.map(satir), ...(s.ben && !s.liste.some(x => x.ben) ? [satir(s.ben)] : [])) : yazi(donem === "kupa" ? "Henüz kimse kupa almadı. İlk sen ol!" : "Henüz kimse puan almadı. İlk sen ol!"));
}

// ---- canlı maç ----
const soket = yol => new WebSocket(API.replace("http", "ws") + yol, UYGULAMA ? ["harfharf", "oturum." + oturum()] : []);
function birak() { // beklerken vazgeçme
  clearTimeout(lobi?.sure); lobi?.ws.close(); lobi = null;
  if (oda && !oda.basladi) { try { oda.ws.send('{"t":"cik"}'); } catch (e) {} oda.kapali = true; oda.ws.close(); oda = null; }
  davetBekliyor = false;
}
// pencere kapanınca bekleme de biter
new MutationObserver(() => { if ($("gunluk").hidden) birak(); }).observe($("gunluk"), { attributes: true, attributeFilter: ["hidden"] });

function canliPencere() {
  birak(); odaBirak();
  const kutu = el("input", { placeholder: "Davet kodu", maxLength: 8, autocomplete: "off" });
  kutu.setAttribute("aria-label", "Davet kodu");
  const uyari = yazi("", "uyari");
  pencereAc("Davet koduyla katıl", yazi("İkinize de aynı 28 soru gelir. Dostluk maçında kupa değişmez."),
    dugme("Rakip bul", "ana", eslesPencere), dugme("Arkadaşını çağır", "ana ikincil", davetPencere), kutu,
    dugme("Kodla katıl", "ana ikincil", () => { const k = kutu.value.trim().toLocaleUpperCase("en"); if (/^[A-HJ-NP-Z2-9]{8}$/.test(k)) odayaGir(k); else uyari.textContent = "Kod hatalı, kontrol et."; }), uyari);
}
function eslesPencere() {
  birak();
  pencereAc("Rakip aranıyor", el("div", { className: "arama" }), yazi("12 saniyede kimse çıkmazsa bilgisayara karşı oynarsın."));
  const ws = soket("/ws/esles"), bu = lobi = { ws };
  ws.onopen = () => bu.sure = setTimeout(() => ws.readyState === 1 && ws.send("bilgisayar"), 12000);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.t === "oda" && lobi === bu) { clearTimeout(bu.sure); lobi = null; odayaGir(m.kod); } };
  ws.onclose = () => { clearTimeout(bu.sure); if (lobi === bu) { lobi = null; hataPencere("Bağlantı koptu.", () => uyeyle(eslesPencere)); } };
}
async function davetPencere() {
  birak();
  try {
    const { kod } = await iste("/oda", "POST"), link = (UYGULAMA ? SITE : location.origin + location.pathname) + "?mac=" + kod;
    davetBekliyor = true;
    const metin = OYUN_ADI + "'te bana karşı oyna! " + link;
    const gonder = dugme("Daveti gönder", "ana", async () => {
      if (UYGULAMA) return window.Capacitor.Plugins.Share.share({ text: metin }).catch(() => {});
      if (navigator.share) try { return await navigator.share({ text: metin }); } catch (e) { if (e.name === "AbortError") return; }
      try { await navigator.clipboard.writeText(metin); gonder.textContent = "Kopyalandı"; } catch (e) { gonder.textContent = "Kodu elle gönder"; }
    });
    pencereAc("Arkadaşını çağır", yazi("Davet kodu"), el("div", { className: "kod", textContent: kod }), gonder, yazi("Arkadaşın katılınca maç kendiliğinden başlar. Bu sayfayı kapatma.", "not"));
    odayaGir(kod);
  } catch (e) { e.durum === 401 ? (BEN = null, uyeIsaret(false), uyeyle(davetPencere)) : hataPencere(e, davetPencere); }
}
function odaBirak() { if (oda) { oda.kapali = true; clearTimeout(oda.yine); oda.ws.close(); oda = null; } }
function odayaGir(kod) {
  odaBirak();
  const bu = oda = { kod, basladi: false, deneme: 0 };
  const baglan = () => {
    const ws = bu.ws = soket("/ws/oda/" + kod + "?cerceve=" + cerceveTakili());
    ws.onmessage = e => { if (oda === bu && bu.ws === ws) odaMesaj(bu, JSON.parse(e.data)); };
    ws.onclose = () => {
      if (oda !== bu || bu.kapali || bu.ws !== ws) return;
      if (bu.bitti) { $("tekrar").disabled = false; return; }
      if (++bu.deneme > (bu.basladi ? 40 : 4)) { odaBirak(); clearInterval(saat); ekran("giris"); return hataPencere("Bağlantı koptu."); }
      if (bu.basladi) $("puan").textContent = "Bağlanıyor…";
      bu.yine = setTimeout(baglan, 1500);
    };
  };
  baglan();
}
function odaMesaj(bu, m) {
  bu.deneme = 0;
  if (m.t === "hata") { odaBirak(); davetBekliyor = false; return hataPencere(m.hata, () => uyeyle(canliPencere)); }
  if (m.t === "bekle" && !davetBekliyor) pencereAc("Rakip bekleniyor", el("div", { className: "arama" }), yazi("Maç birazdan başlıyor."));
  if (m.t === "basla") macBasla(bu, m);
  if (m.t === "sonuc" && MOD.oda === bu) cevapGeldi(m);
  if (m.t === "rakip" && MOD.oda === bu) { MOD.rakip.dogru = m.dogru; puanYaz(); }
  if (m.t === "bitti") macBitti(bu, m);
  if (m.t === "revans") { $("tekrar").textContent = "Rövanşı kabul et"; $("kazanc").textContent += " " + bu.rakipAd + " rövanş istiyor!"; }
  if (m.t === "oda") odayaGir(m.kod);
}
const vsKisi = (ad, kupa, cerceve) => cerceveGiy(el("b", {}, ...(kupa == null ? [] : [ligVs(ligi(kupa))]), ad, ...(kupa == null ? [] : [el("span", { className: "kupaSayi" }, kupaSimge(), String(kupa))])), cerceve);
function macBasla(bu, m) {
  const bas = Date.now() - m.gecen;
  davetBekliyor = false;
  if (MOD.oda === bu && oyunda()) { MOD.bas = bas; return cevaplariKur(m); } // kopup geri geldi
  if (!$("giris").hidden) desteSifirla(); // o sırada yüklenen tek kişilik tur başlamasın, günlük hak gitmesin
  bu.basladi = true; bu.rakipAd = m.rakip.ad;
  const sayi = el("div", { className: "sayac" });
  pencereAc("Rakip bulundu", el("div", { className: "vs" }, vsKisi(BEN?.ad || "Sen", m.kupa, cerceveTakili()), el("i", { textContent: "VS" }), vsKisi(m.rakip.ad, m.rakip.bot ? null : m.rakip.kupa, m.rakip.cerceve)), ...(m.dostluk ? [yazi("Dostluk maçı, kupa değişmez.", "not")] : []), sayi);
  $("gunlukKapat").hidden = true;
  const bekle = () => {
    if (oda !== bu) { $("gunlukKapat").hidden = false; return; }
    const kalanSn = Math.ceil((bas - Date.now()) / 1000);
    if (kalanSn > 0) { if (sayi.textContent !== String(kalanSn)) { sayi.textContent = kalanSn; ses("tik"); } return setTimeout(bekle, 100); }
    $("gunlukKapat").hidden = false;
    desteSifirla(); renkVer(CANLI_KART);
    oynaMod(m.dostluk ? "Dostluk Maçı" : "Dereceli Mod", { tip: "canli", oda: bu, bas, sure: m.sure, rakip: m.rakip, sorular: m.sorular.map(([h, s, siklar]) => [h, s, "", siklar]) });
    cevaplariKur(m);
  };
  bekle();
}
function cevaplariKur(m) {
  MOD.rakip.dogru = m.rakip.dogru;
  m.cevap.forEach((c, i) => { if (c) { durum[i] = c[0] ? "dogru" : "yanlis"; SORULAR[i][2] = SORULAR[i][3][c[1]]; } });
  kilit = false; canliSaat(); canliIlerle(true);
}
const rakipCanli = () => MOD.rakip.zaman ? MOD.rakip.zaman.filter(z => z <= Date.now() - MOD.bas).length : MOD.rakip.dogru;
function canliSaat() { // saat durmaz; telefon uyusa da gerçek zamandan hesaplanır
  kalan = Math.max(0, Math.ceil((MOD.bas + MOD.sure - Date.now()) / 1000)); gecen = toplamSure - kalan;
  sureYaz(); if (MOD.oda.ws.readyState === 1) puanYaz();
  if (kalan > 0 && kalan <= 10) ses("tik");
  if (kalan <= 0) canliBekle("Süre bitti");
}
function canliBekle(baslik) {
  kilit = true; $("pas").disabled = true; $("siklar").replaceChildren();
  $("soru").replaceChildren(el("small", { textContent: baslik.toLocaleUpperCase("tr") }), kalan > 0 ? "Rakibinin bitirmesi bekleniyor…" : "Sonuç geliyor…");
}
function canliIlerle(buSoru) {
  if (kalan <= 0) return;
  for (let k = buSoru ? 0 : 1; k <= SORULAR.length; k++) {
    const i = (sira + k) % SORULAR.length;
    if (durum[i] === "" || durum[i] === "pas") { sira = i; return goster(); }
  }
  boya(); canliBekle("Bitirdin");
}
function canliCevap(buton, k) {
  if (kilit || duraklat || MOD.oda.ws.readyState !== 1) return;
  kilit = true; $("pas").disabled = true; buton.classList.add("secildi");
  MOD.oda.ws.send(JSON.stringify({ t: "cevap", i: sira, s: k }));
}
function cevapGeldi({ i, ok, dogru }) {
  durum[i] = ok ? "dogru" : "yanlis"; SORULAR[i][2] = SORULAR[i][3][dogru];
  ses(durum[i]); if (ok) { turKazanc++; altinYaz(1); } else titret([60, 40, 60]);
  const b = $("siklar").children;
  document.querySelector("#siklar .secildi")?.classList.add(durum[i]);
  b[dogru]?.classList.add("dogru");
  boya(); puanYaz();
  const tur = durum;
  setTimeout(() => { if (tur !== durum || MOD.tip !== "canli" || !oyunda()) return; kilit = false; canliIlerle(); }, ok ? 500 : 1200);
}
function macBitti(bu, m) {
  bu.bitti = true;
  if (MOD.oda !== bu) { odaBirak(); kapat("gunluk"); return; } // sayfa yenilendiyse gösterecek tur yok
  m.cevap.forEach(([c, dogru], i) => { SORULAR[i][2] = SORULAR[i][3][dogru]; durum[i] = c === null ? (durum[i] === "pas" ? "pas" : "") : c ? "dogru" : "yanlis"; });
  MOD.sonuc = m; bitir();
}
// index.html'deki modSonuc çağırır
function canliSonuc(d, ek) {
  const m = MOD.sonuc;
  $("sonbaslik").textContent = m.neden === "cikti" ? "Maçtan çıktın" : m.neden === "rakipCikti" ? "Rakibin çıktı, kazandın!" : m.sonuc > 0 ? "Kazandın!" : m.sonuc < 0 ? m.rakip.ad + " kazandı" : "Berabere";
  ek.push(m.rakip.ad + ": " + m.rakip.dogru + "/28.", m.puan ? "Sıralamaya +" + m.puan + " puan." : m.neden === "hizli" ? "Çok hızlı oynandığı için puan sayılmadı." : m.neden === "cikti" || !d ? "Puan yok." : "Bugünkü puan sınırına ulaştın, bu maç puansız.");
  const { once, yeni, yeniLig } = m.kupa || {};
  $("kupaSonuc").hidden = !m.kupa || m.dostluk;
  if (m.kupa && !m.dostluk) {
    if (BEN) ligCerceveleri({ ...BEN, kupa: yeni, en_kupa: Math.max(BEN.en_kupa ?? once, once, yeni) });
    $("kupaSonuc").replaceChildren(ligKart(yeni, yeni - once));
    if (yeniLig) {
      const l = ligi(yeni); altinYaz(l.odul);
      setTimeout(() => {
        if ($("son").hidden || !BEN) return;
        const tak = dugme("Hemen tak", "ana", () => { cerceveTak(l.resim); ses("dogru"); tak.textContent = "Takıldı"; tak.disabled = true; });
        pencereAc(l.ad + " ligine çıktın!", ligDon(l, "ligBuyuk"), el("p", { className: "odul" }, el("span", { className: "para" }), "+" + l.odul + " altın"),
          cerceveGiy(cerEl("div", "cOrnek", l.ad + " çerçevesi senin!"), l.resim), tak); titret([80, 60, 160]);
      }, 900);
    }
  }
  $("tekrar").textContent = m.rakip.bot || m.neden ? "Yeni rakip bul" : "Rövanş iste";
  $("tekrar").disabled = false;
}
$("tekrar").onclick = () => {
  if (MOD.tip !== "canli") return basla();
  const m = MOD.sonuc;
  if (m.rakip.bot || m.neden || oda?.ws.readyState !== 1) { odaBirak(); return uyeyle(eslesPencere); }
  oda.ws.send('{"t":"revans"}'); $("tekrar").textContent = "Rakibin bekleniyor…"; $("tekrar").disabled = true;
};
$("degistir").addEventListener("click", () => { $("tekrar").disabled = false; odaBirak(); });

// maçtayken menü oyunu durdurmaz, çıkmak maçı kaybettirir
$("menuAc").addEventListener("click", () => {
  const canli = MOD.tip === "canli";
  $("menuBaslik").textContent = canli ? "Maç sürüyor" : "Duraklatıldı";
  $("anaMenu").textContent = canli ? "Maçtan çık" : "Ana menüye dön";
  document.querySelector("#menu .not").textContent = canli ? "Süre işlemeye devam ediyor. Çıkarsan maçı kaybedersin." : "Ana menüye dönersen bu tur kaydedilmez.";
});
const eskiCikis = $("anaMenu").onclick;
$("anaMenu").onclick = () => {
  if (MOD.tip !== "canli") return eskiCikis();
  duraklat = false; kapat("menu");
  if (oda?.ws.readyState === 1) oda.ws.send('{"t":"cik"}'); else { clearInterval(saat); odaBirak(); ekran("giris"); }
};

// ---- giriş noktaları ----
if (CANLI_VAR) {
  const davet = new URLSearchParams(location.search).get("mac");
  if (davet && /^[A-HJ-NP-Z2-9]{8}$/.test(davet)) {
    const gir = () => { history.replaceState(null, "", location.pathname); odayaGir(davet); };
    setTimeout(() => uyeyle(gir), 900); // açılış ekranı kalksın
  }
}
