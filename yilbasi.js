// Yılbaşı etkinliği: 30 Aralık 2026 - 10 Ocak 2027 (telefonun tarihiyle). Süre dışında hiçbir şey göstermez, kazanılan çerçeve kalır.
// Bilgisayarda erken görmek için adrese ?yilbasi ekle (yalnız kapı numaralı yerel adreste çalışır).
const yilbasiDene = location.hostname === "localhost" && !!location.port && new URLSearchParams(location.search).has("yilbasi");
const yilbasiAcik = () => yilbasiDene || (Date.now() >= new Date(2026, 11, 30) && Date.now() < new Date(2027, 0, 11));
// Ana havuza (KONULAR) girmez; yalnız Yılbaşı Turu kullanır.
const YILBASI_SORULAR = `
A|2026'da dört astronotla Ay'ın çevresini dolaşan görev?|Artemis II|Artemis I|Apollo 8|Apollo 13
B|2026'nın ilk günü avroya geçen ülke?|Bulgaristan|Belçika|Bosna Hersek|Belarus
C|2026 Kış Olimpiyatları'na Milano'yla ev sahipliği yapan kent?|Cortina d'Ampezzo|Courmayeur|Como|Cervinia
Ç|Türkiye'de, kışın donunca üstünde atlı kızakla gezilen göl?|Çıldır|Çavuşçu|Çernek|Çorak
D|Rusya'da çocuklara yılbaşı hediyesi getiren "Ayaz Dede"?|Ded Moroz|Domovoy|Dajbog|Dobrinya
E|Etiyopya'nın eylülde kutlanan yeni yıl bayramı?|Enkutatash|Epifani|Ekadaşi|Eisteddfod
F|Clara'ya Noel'de verilen oyuncağın canlandığı sahne eseri?|Fındıkkıran|Faust|Fidelio|Falstaff
G|"Sessiz Gece" adlı Noel şarkısının Avusturyalı bestecisi?|Gruber|Gluck|Grieg|Gounod
H|İskoçların yılbaşı gecesine verdiği ad?|Hogmanay|Halloween|Hanuka|Holi
I|Davraz Kayak Merkezi nerede?|Isparta|Iğdır|Ilgaz|Ilıca
İ|2026 Dünya Kupası finalinde Arjantin'i yenen takım?|İspanya|İngiltere|İtalya|İsviçre
J|MÖ 45'te 1 Ocak'ta başlayan yeni takvimi getiren Romalı?|Jül Sezar|Justinianus|Jovianus|Juvenalis
K|Yeni yıla dünyada ilk giren ülke?|Kiribati|Kanada|Kamboçya|Kolombiya
L|Sırtüstü ve ayaklar önde kayılan kızak sporu?|Luge|Langlauf|Lakros|Logrolling
M|Japonların yılbaşında yediği dövülmüş pirinç keki?|Mochi|Miso|Matcha|Mirin
N|Bugünkü Noel Baba'yı 1860'larda çizen karikatürist?|Nast|Nadar|Nolde|Noguchi
O|Japonya'da çocuklara zarfta verilen yılbaşı parası?|Otoshidama|Omamori|Origami|Onigiri
Ö|Eski Türkçede "zaman" anlamına gelen söz?|Öd|Ög|Öz|Ök
P|Yılbaşında satılan Atatürk çiçeğinin öteki adı?|Ponsetya|Petunya|Primula|Papatya
R|Noel Baba'nın resmî memleketi sayılan Fin kenti?|Rovaniemi|Rauma|Raahe|Riihimäki
S|Kölelerle efendilerin aynı sofraya oturduğu Roma aralık şenliği?|Saturnalia|Septimontium|Samhain|Suovetaurilia
Ş|Divan şiirinde yılın en uzun gecesi?|Şebiyelda|Şebiarus|Şehrayin|Şebnem
T|Vietnam'ın ay takvimine göre kutlanan yeni yılı?|Tet|Tanabata|Thingyan|Tsagaan Sar
U|Kulakları örten Rus kürk şapkası?|Uşanka|Ulanka|Uşkur|Urba
Ü|İspanyolların gece yarısı 12 tane yediği yılbaşı meyvesi?|Üzüm|Üvez|Ünnap|Üryani eriği
V|2026 Eurovision'a ev sahipliği yapan şehir?|Viyana|Venedik|Varşova|Valensiya
Y|Kuzey Avrupa'nın Noel'le birleşen eski kış şenliği?|Yule|Yelda|Yılgayak|Yom Kippur
Z|Halk takviminde kışın en soğuk dönemi?|Zemheri|Zeval|Zilhicce|Zilkade
`;
const yilbasiSorular = YILBASI_SORULAR.trim().split("\n").map(s => { const [h, soru, dogru, ...yanlis] = s.split("|"); return [h, soru, dogru, yanlis]; });
const YILBASI_DOGRU = 10;
const YILBASI_KART = { ad: "Yılbaşı Turu", alt: "10 Ocak'a kadar, özel çerçeve ödüllü", renk: "#cfeeff", yazi: "#06324a", nesne: "hediye", liste: () => [
  ["Tura başla", "28 harf · 3 dakika · kış, yılbaşı ve 2026 soruları", () => yilbasiAcik() ? oynaMod("Yılbaşı Turu", { tip: "yilbasi", sorular: yilbasiSorular }) : yilbasiBitti()],
  ["Ödül: Yılbaşı çerçevesi", cerceveVar("yilbasi") ? "Kazandın" : YILBASI_DOGRU + " doğru yap, senin olsun", () => cercevePencere("yilbasi")]] };
const yilbasiBitti = () => pencereAc("Etkinlik bitti", cerEl("p", "", "Yılbaşı Turu sona erdi. Kazandığın çerçeve sende kalır."));
// aynı 28 soru tekrar oynanabilir, altın yalnız ilk turda verilir
function yilbasiBasla() { MOD.altinsiz = !!CUZDAN.yilbasi; if (!CUZDAN.yilbasi) { CUZDAN.yilbasi = 1; altinYaz(); } }
function yilbasiSonuc(d, ek) {
  if (cerceveVar("yilbasi")) return;
  if (d < YILBASI_DOGRU) { ek.push(YILBASI_DOGRU + " doğru yapınca Yılbaşı çerçevesi senin olur."); return; }
  CUZDAN.cerceveler.push("yilbasi"); altinYaz();
  const tak = dugme("Hemen tak", "ana", () => { cerceveTak("yilbasi"); ses("dogru"); tak.textContent = "Takıldı"; tak.disabled = true; });
  $("kupaSonuc").replaceChildren(cerceveGiy(cerEl("div", "cOrnek", "Yılbaşı çerçevesi senin!"), "yilbasi"), tak);
  $("kupaSonuc").hidden = false;
}
// uygulama günlerce açık kalabilir: etkinlik başlayınca ya da bitince ana menüye dönüşte sayfa yenilenir
const yilbasiIlk = yilbasiAcik();
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && yilbasiAcik() !== yilbasiIlk && !$("giris").hidden && !document.querySelector(".perde:not([hidden])")) location.reload();
});
// menü süsü: çam dalı ve kar. Tur ekranında kış gecesi. Dokunmayı engellemez; hareket azaltma açıksa kar yağmaz.
if (yilbasiAcik()) {
  const resim = ad => "url(" + new URL("img/yilbasi/" + ad + ".webp", document.baseURI) + ")";
  document.head.insertAdjacentHTML("beforeend", `<style>
:root{--sus:30px}
#giris .ustbar{top:var(--sus)}
#kis{position:absolute;inset:0;z-index:25;overflow:hidden;pointer-events:none}
#kis b{position:absolute;inset:0 0 auto;height:48px;background:${resim("isik")} 50% 0/auto 48px repeat-x;filter:drop-shadow(0 4px 4px #0005)}
#kis i{position:absolute;top:-30px;background:${resim("kar")} 0 0/600% 100%;animation:kar linear infinite}
@keyframes kar{to{transform:translate(var(--s),110vh) rotate(var(--d))}}
@media(prefers-reduced-motion:reduce){#kis i{display:none}}
body.kisGece.renkli{--c:#0b1a6e!important;--y:#fff!important}
body.kisGece.renkli::before{content:"";display:block;position:fixed;inset:0;z-index:-1;opacity:1;-webkit-mask:none;mask:none;background:${resim("arka")} 50% 100%/cover}
body.kisGece #ac{--c:#0b1a6e!important;--y:#fff!important;background:${resim("arka")} 50% 100%/cover!important}
</style>`);
  const kis = document.createElement("div"); kis.id = "kis"; kis.setAttribute("aria-hidden", "true");
  kis.innerHTML = "<b></b>" + Array.from({ length: 16 }, (_, i) => { const b = 10 + i * 7 % 13; return '<i style="left:' + i * 37 % 97 + "%;width:" + b + "px;height:" + b + "px;opacity:" + (.6 + i % 4 * .1) + ";background-position:" + i % 6 * 20 + "% 0;--s:" + (i % 2 ? 30 : -24) + "px;--d:" + (i % 2 ? 200 : -160) + "deg;animation-duration:" + (10 + i * 5 % 9) + "s;animation-delay:-" + (i * 1.9 % 17).toFixed(1) + 's"></i>'; }).join("");
  $("giris").append(kis);
}
