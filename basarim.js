// Başarımlar (6 başlık × 3 kademe) ve alttaki karttaki menü. Her şey CUZDAN içinde, yalnız bu cihazda saklanır.
// CUZDAN.dogru: toplam doğru, enIyi: tek turda en çok doğru, gunSeri: {gun, n}, galibiyet: sunucudaki canlı galibiyet, basarim: {kimlik: ödülü verilen kademe}
const BASARIM_EN_AZ = 10; // rastgele basılan turlar sayılmasın
const BASARIM_ODUL = [5, 10, 20], KADEME = ["Bronz", "Gümüş", "Altın"];
const BASARIMLAR = [
  { id: "bilgi", ad: "Bilgi Avcısı", hedef: [100, 500, 2500], is: n => "Toplam " + n + " doğru cevap ver", deger: () => CUZDAN.dogru || 0 },
  { id: "harf", ad: "Harf Cambazı", hedef: [20, 25, 28], is: n => "Tek turda " + n + " doğru yap", deger: () => CUZDAN.enIyi || 0 },
  { id: "konu", ad: "Çok Yönlü", hedef: [1, 5, 15], is: n => n + " konunun ustası ol (bir turda 25 doğru)", deger: () => CUZDAN.rozet.length },
  { id: "kupa", ad: "Kupa Koleksiyoncusu", hedef: [1, 5, 20], is: n => "Oyna kartındaki Kupa'yı " + n + " kez kazan", deger: () => CUZDAN.kupa || 0 },
  { id: "gun", ad: "Müdavim", hedef: [3, 7, 30], is: n => n + " gün üst üste Günün Turu'nda 10 doğru yap", deger: () => CUZDAN.gunSeri?.gun >= gunNo() - 1 ? CUZDAN.gunSeri.n : 0 },
  { id: "duello", ad: "Düellocu", hedef: [1, 10, 50], is: n => n + " canlı maç kazan", deger: () => CUZDAN.galibiyet || 0 }
];
if (!CUZDAN.basarim || typeof CUZDAN.basarim !== "object") CUZDAN.basarim = {};
const basarimKademe = b => Math.min(3, CUZDAN.basarim[b.id] || 0);
const basarimSayi = () => BASARIMLAR.reduce((t, b) => t + basarimKademe(b), 0);
const basarimResim = (b, sinif) => Object.assign(document.createElement("img"), { src: "img/basarim/" + b.id + ".webp", alt: "", className: sinif });

/** Yeni ulaşılan kademelerin altınını bir kez verir; kademe ve altın aynı kayıtta yazılır. */
function basarimKontrol() {
  const yeni = []; let odul = 0;
  for (const b of BASARIMLAR) {
    const eski = basarimKademe(b), simdi = b.hedef.filter(h => b.deger() >= h).length;
    if (simdi <= eski) continue;
    for (let k = eski; k < simdi; k++) odul += BASARIM_ODUL[k];
    CUZDAN.basarim[b.id] = simdi; yeni.push([b, simdi]);
  }
  if (yeni.length) { CUZDAN.basarimYeni = 1; altinYaz(odul); }
  altMenuYaz();
  return { yeni, odul };
}

function basarimPencere() {
  CUZDAN.basarimYeni = 0; altinYaz(); altMenuYaz();
  pencereAc("Başarımlar", cerEl("p", "bToplam", basarimSayi() + " / " + BASARIMLAR.length * 3 + " tamamlandı"),
    cerEl("div", "bListe", ...BASARIMLAR.map(b => {
      const k = basarimKademe(b), son = k === 3, h = b.hedef[Math.min(k, 2)], v = Math.min(b.deger(), h);
      const yol = cerEl("span", "yol", document.createElement("i")); yol.firstChild.style.width = (son ? 100 : v / h * 100) + "%";
      const alt = cerEl("small", "bAlt", son ? "Hepsi tamam" : v.toLocaleString("tr") + " / " + h.toLocaleString("tr"));
      if (!son) { const o = cerEl("span", "bOdul"); o.innerHTML = PARA + BASARIM_ODUL[k]; alt.append(o); }
      return cerEl("div", "bSatir" + (k ? "" : " kapali"), basarimResim(b, "bMadalya"), cerEl("div", "",
        cerEl("b", "", b.ad, ...(k ? [cerEl("em", "k" + k, KADEME[k - 1])] : [])), cerEl("small", "", b.is(h)), yol, alt));
    })), cerEl("p", "not", "En az " + BASARIM_EN_AZ + " doğruyla biten turlar sayılır. Başarımlar bu cihazda saklanır; uygulamayı ya da tarayıcı verilerini silersen gider."));
}

// ---- tur sonu ----
const basarimSonuc = cerEl("div", "bSonuc"); basarimSonuc.hidden = true; $("kazanc").after(basarimSonuc);
const basarimBitir = bitir;
bitir = () => {
  const tip = MOD.tip, sayilir = !MOD.altinsiz, d = say("dogru"); // MOD tur sonunda değişebiliyor
  basarimBitir();
  if (d >= BASARIM_EN_AZ && sayilir) {
    CUZDAN.dogru = (CUZDAN.dogru || 0) + d; CUZDAN.enIyi = Math.max(CUZDAN.enIyi || 0, d);
    const g = gunluk.gun, s = CUZDAN.gunSeri; // turun başladığı gün: gece yarısını geçen tur doğru güne yazılır
    if (tip === "gunluk" && s?.gun !== g) CUZDAN.gunSeri = { gun: g, n: s?.gun === g - 1 ? s.n + 1 : 1 };
    altinYaz();
  }
  basarimSonuc.hidden = true;
  basarimGoster(basarimKontrol());
  // canlı galibiyet sunucuda sayılır: maç bitince sorulur (bağlantı yoksa iki kez daha), yeni başarım varsa sonuç ekranında çıkar
  const tur = durum, ad = BEN?.ad, gecerli = () => durum === tur && uyeIsaretli(); // yeni tur başladıysa ya da çıkış yapıldıysa ya da hesap değiştiyse geç gelen cevap sayılmaz
  const sor = (...yine) => iste("/ben").then(b => { if (gecerli() && (!ad || b.ad === ad)) ligCerceveleri(b); }, () => { if (yine.length) setTimeout(() => { if (gecerli()) sor(...yine.slice(1)); }, yine[0]); });
  if (tip === "canli" && uyeIsaretli()) sor(3000, 7000);
};
function basarimGoster({ yeni, odul }) {
  if (!yeni.length) return;
  const not = cerEl("small", ""); not.innerHTML = "Başarım açıldı · " + PARA + "+" + odul;
  basarimSonuc.replaceChildren(basarimResim(yeni[0][0], "bMadalya"), cerEl("div", "", ...yeni.map(([b, k]) => cerEl("b", "", b.ad + " · " + KADEME[k - 1])), not));
  basarimSonuc.hidden = false;
}
// canlı galibiyet sayısını sunucu bilir (üyelerde)
const basarimLig = ligCerceveleri;
ligCerceveleri = b => { basarimLig(b); CUZDAN.galibiyet = Math.max(CUZDAN.galibiyet || 0, b.tum?.galibiyet || 0); const s = basarimKontrol(); if (!$("son").hidden) basarimGoster(s); };

// ---- alttaki kart: menü + Günün Turu ----
const altDugme = (id, ad, resim, is) => { const b = cerEl("button", "", Object.assign(document.createElement("img"), { src: "img/" + resim + ".webp", alt: "" }), cerEl("span", "", ad)); b.id = id; b.onclick = () => { if (!mesgul) is(); }; return b; };
$("altMenu").append(altDugme("amBasarim", "Başarımlar", "basarim/konu", basarimPencere), altDugme("amSira", "Sıralama", "menu/siralama", () => siralamaPencere()),
  altDugme("amCerceve", "Çerçeveler", "menu/cerceve", () => cercevePencere()),
  ...(UYGULAMA ? [altDugme("amMagaza", "Mağaza", "menu/magaza", () => $("magazaAc")?.click())] : []));
function altMenuYaz() { $("amBasarim").classList.toggle("yeni", !!CUZDAN.basarimYeni); }
basarimKontrol(); // daha önce kazanılmış rozet ve kupaların karşılığı
