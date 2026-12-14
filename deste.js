// Ana menü: kart destesi. Kart tutulup çekilir, ekranı kaplar, nesnesi döner; oyun açılırken yükleme gösterilir.
const CANLI_VAR = !window.Capacitor?.isNativePlatform?.(); // Android uygulamasında canlı maç henüz yok
const GUNLUK_KART = { renk: "#2a2638", yazi: "#fff", nesne: "para" };
const OYNA_KART = { ad: "Oyna", alt: "Karışık, rakip, kupa, meydan", renk: "#6b2fd6", yazi: "#fff", nesne: "kupa", liste: () => [
  ["Karışık oyna", "Bütün konular, rekorunu kır", modlar.solo], ["Rakibe karşı", "Bilgisayar: kolay, orta, zor", modlar.rakip],
  ["Kupa", kupaYazi(), modlar.kupa], ["Meydan oku", "Aynı sorular, kim daha iyi", modlar.meydan]] };
const CANLI_KART = { ad: "Dereceli Mod", alt: "Rakibini yen, kupa topla, lig atla", renk: "#e4002b", yazi: "#fff", nesne: "simsek", liste: () => [
  ["Rakip bul", "", () => uyeyle(eslesPencere)], ["Arkadaşını çağır", "Dostluk maçı, kupa değişmez", () => uyeyle(davetPencere)], ["Davet koduyla katıl", "", () => uyeyle(canliPencere)],
  ["Kupam ve ligim", "Kazan, kupa topla, lig atla", () => uyeyle(ligPencere)], ["Sıralama", "Haftanın ve ayın en iyileri", () => siralamaPencere()], ["Hesabım", "", () => uyeyle(hesapPencere)]] };
const KARTLAR = [...(CANLI_VAR ? [CANLI_KART] : []), OYNA_KART, ...KATEGORILER.map(k => ({ ...k, alt: k.alt || k.konular.filter(ad => ad !== k.ad).join(", "), liste: () => {
  const konular = k.konular.filter(ad => KONULAR[ad]), karisik = konular.filter(ad => !KONU_BILGI[ad]?.grup);
  return [...(karisik.length > 1 ? [["Karışık oyna", "", () => oynaMod(k.ad, { tip: "solo", konular: karisik, get tohum() { return yeniTohum(); } })]] : []),
    ...konular.map(ad => [ad, CUZDAN.rozet.includes(ad) ? "Ustası oldun" : "", () => oynaMod(ad, { tip: "konu" })])];
} }))];

const AZ = matchMedia("(prefers-reduced-motion: reduce)").matches;
const bekleMs = ms => new Promise(r => setTimeout(r, AZ ? 0 : ms));
const oynat = (e, kareler, o = {}) => e.animate(kareler, { duration: 300, easing: "cubic-bezier(.2,.8,.2,1)", fill: "forwards", ...o, ...(AZ && { duration: 1, delay: 0 }) });
const durdur = e => e.getAnimations().forEach(a => a.cancel());
const gorunur = (id, v) => { $(id).hidden = !v; };
let mesgul = false, acikKart = null, kare = 0, donusHiz = 0, donusTik = 0;

// oynanan moda göre ekran rengi ve nesne
function gorunum() {
  if (MOD.tip === "gunluk") return GUNLUK_KART;
  if (MOD.tip === "canli") return CANLI_KART;
  return KARTLAR.find(k => MOD.tip === "konu" ? k.konular?.includes(konu) : MOD.tip === "solo" && k.konular && k.ad === konu) || OYNA_KART;
}
function renkVer(g) {
  document.body.classList.toggle("renkli", !!g);
  if (g) { document.body.style.setProperty("--c", g.renk); document.body.style.setProperty("--y", g.yazi); }
  document.querySelector('meta[name="theme-color"]').content = g ? g.renk : acikMi() ? "#efeaf6" : "#17151f";
}

// ---- dönen nesne: 24 karelik resim şeridi ----
function kareYaz() { const f = Math.floor(kare) % 24; $("acNesne").style.backgroundPosition = f % 6 * 20 + "% " + Math.floor(f / 6) * 100 / 3 + "%"; }
function don(hiz) {
  donusHiz = AZ ? 0 : hiz;
  if (donusTik || !donusHiz) return;
  let once = performance.now();
  const tik = t => {
    if (!donusHiz) { donusTik = 0; return; }
    kare = (kare + donusHiz * Math.max(0, Math.min(50, t - once)) / 1000) % 24; once = t; kareYaz();
    donusTik = requestAnimationFrame(tik);
  };
  donusTik = requestAnimationFrame(tik);
}
function kaplamaHazirla(g) {
  $("ac").style.setProperty("--c", g.renk); $("ac").style.setProperty("--y", g.yazi);
  $("acNesne").style.backgroundImage = "url(img/3b/" + g.nesne + "-don.webp)"; durdur($("acNesne")); kare = 0; kareYaz();
}
const kaplamaAc = v => { $("ac").classList.toggle("acik", v); $("ac").inert = !v; };

// ---- deste ----
const kartlar = KARTLAR.map((k, i) => {
  const b = document.createElement("button");
  b.className = "kart"; b.style.cssText = "--i:" + i + ";--c:" + k.renk + ";--y:" + k.yazi;
  b.innerHTML = '<span class="kyazi"><b></b><small></small></span><span class="knesne"></span>';
  b.querySelector("b").textContent = k.ad; b.querySelector("small").textContent = k.alt;
  const nesne = b.querySelector(".knesne"); nesne.style.backgroundImage = "url(img/3b/" + k.nesne + ".webp)";
  let y0 = null, x0, dy = 0;
  b.onpointerdown = e => { if (mesgul || e.button) return; y0 = e.clientY; x0 = e.clientX; dy = 0; b.setPointerCapture(e.pointerId); new Image().src = "img/3b/" + k.nesne + "-don.webp"; };
  const ustte = e => { if (e.pointerType === "mouse") b.classList.add("ust"); };
  b.onpointermove = e => { ustte(e);
    if (y0 === null || mesgul) return;
    dy = Math.min(0, e.clientY - y0); if (dy < -190) dy = -190 + (dy + 190) * .3;
    const g = -dy / 190;
    b.style.transform = "translateY(" + dy + "px) rotate(" + (e.clientX - x0) * .02 + "deg)";
    nesne.style.transform = "translateY(" + -18 * g + "px) scale(" + (1 + .25 * g) + ") rotate(" + -8 * g + "deg)";
    kartlar.forEach((d, j) => { if (j > i) d.style.transform = "translateY(" + 16 * g + "px)"; });
  };
  b.onpointerup = () => { if (y0 === null) return; y0 = null; if (dy < -70 || dy > -6) kartCek(i); else yerlestir(); };
  b.onpointercancel = () => { y0 = null; yerlestir(); };
  b.onpointerenter = ustte; b.onpointerleave = () => b.classList.remove("ust"); // fareyle kalkma
  b.onclick = e => { if (e.detail === 0) kartCek(i); }; // klavye
  $("deste").append(b);
  return b;
});
$("giris").style.setProperty("--n", kartlar.length);
function yerlestir() {
  for (const k of kartlar) for (const e of [k, k.querySelector(".knesne")]) {
    e.style.transition = "transform .35s cubic-bezier(.2,1.4,.4,1),translate .28s,scale .28s,rotate .28s"; e.style.transform = ""; setTimeout(() => e.style.transition = "", 380);
  }
}
const cekme = b => Math.min(250, b.offsetTop + 20); // kart desteden ne kadar yükselsin

async function kartCek(i) {
  if (mesgul || acikKart !== null) return;
  scrollTo(0, 0); mesgul = true; acikKart = i; $("deste").classList.add("cekili"); ses("tikla"); titret(12);
  const k = KARTLAR[i], b = kartlar[i], nesne = b.querySelector(".knesne"), E = $("giris").getBoundingClientRect(), yuk = cekme(b);
  kartlar.forEach((d, j) => { if (j > i) oynat(d, [{ transform: d.style.transform || "none" }, { transform: "translateY(26px)" }], { duration: 260 }); });
  await oynat(b, [{ transform: b.style.transform || "none" }, { transform: "translateY(" + -yuk + "px) rotate(-2.5deg)" }], { duration: 280, easing: "cubic-bezier(.3,.7,.3,1.15)" }).finished.catch(() => {});
  if (acikKart !== i) return; // davet bağlantısıyla maç başladıysa
  b.style.zIndex = 30;
  kaplamaHazirla(k);
  $("acBaslik").textContent = k.ad;
  $("acListe").replaceChildren(...k.liste().map(([ad, alt, is]) => {
    const d = document.createElement("button"); d.className = "dilim"; d.textContent = ad;
    if (alt) d.append(Object.assign(document.createElement("small"), { textContent: alt }));
    d.onclick = () => { if (!mesgul) { ses("tikla"); is(); } };
    return d;
  }));
  gorunur("acKonu", true); gorunur("acGeri", true); gorunur("acYukle", false);
  $("acKonu").scrollTop = 0;
  const d = $("acNesne").getBoundingClientRect(), q = nesne.getBoundingClientRect();
  oynat(nesne, [{ transform: nesne.style.transform || "none" }, { transform: "translate(" + (d.left + d.width / 2 - q.left - q.width / 2) + "px,-60px) scale(" + d.width / q.width * .8 + ")" }], { duration: 360 });
  await oynat(b, [{ transform: "translateY(" + -yuk + "px) rotate(-2.5deg)" }, { transform: "translateY(" + -b.offsetTop + "px) scale(" + E.width / b.offsetWidth * 1.02 + ",1)", height: E.height + "px", borderRadius: "0px" }], { duration: 380, easing: "cubic-bezier(.5,0,.2,1)" }).finished.catch(() => {});
  if (acikKart !== i) return;
  kaplamaAc(true); renkVer(k);
  oynat($("acNesne"), [{ transform: "translateY(14px) scale(.86)" }, { transform: "none" }], { duration: 400, easing: "cubic-bezier(.2,1.5,.4,1)" });
  [$("acBaslik"), ...$("acListe").children].forEach((e, j) => { durdur(e); oynat(e, [{ opacity: 0, transform: "translateY(34px)" }, { opacity: 1, transform: "none" }], { delay: j * 40, fill: "backwards" }); });
  don(7); mesgul = false; $("acGeri").focus({ preventScroll: true });
}
/** Desteyi ilk hâline döndürür. index.html'deki ekran("giris") de çağırır. */
function desteSifirla() {
  don(0); kaplamaAc(false); renkVer(null); acikKart = null; mesgul = false; $("deste").classList.remove("cekili");
  for (const k of kartlar) { for (const e of [k, k.querySelector(".knesne")]) { durdur(e); e.style.transform = ""; } k.style.zIndex = ""; }
}
async function kartBirak() {
  if (mesgul || acikKart === null) return;
  const b = kartlar[acikKart], yuk = cekme(b), E = $("giris").clientHeight;
  ses("tikla"); desteSifirla(); mesgul = true; $("deste").classList.add("cekili"); b.style.zIndex = 30;
  await oynat(b, [{ transform: "translateY(" + -b.offsetTop + "px)", height: E + "px" }, { transform: "translateY(" + -yuk + "px)", height: b.offsetHeight + "px" }], { duration: 240 }).finished.catch(() => {});
  if (!mesgul) return;
  b.style.zIndex = "";
  await oynat(b, [{ transform: "translateY(" + -yuk + "px)" }, { transform: "none" }], { duration: 240 }).finished.catch(() => {});
  if (mesgul) { durdur(b); mesgul = false; $("deste").classList.remove("cekili"); }
  b.focus({ preventScroll: true });
}
$("acGeri").onclick = kartBirak;

/** Oyun başlamadan önceki yükleme ekranı. Kart açık değilse (Günün Turu) önce renk ekranı kaplar. */
async function yukleme() {
  if (mesgul) return false;
  mesgul = true;
  const g = gorunum();
  if ($("giris").hidden) { renkVer(g); mesgul = false; return true; } // tekrar oynarken beklemeden başla
  if (acikKart === null) {
    kaplamaHazirla(g); gorunur("acKonu", false); gorunur("acGeri", false); gorunur("acYukle", false);
    const a = $("ac").getBoundingClientRect(), q = document.querySelector(".gunBar").getBoundingClientRect();
    kaplamaAc(true); renkVer(g); don(14);
    await oynat($("ac"), [{ clipPath: "inset(" + (q.top - a.top) + "px " + (a.right - q.right) + "px " + (a.bottom - q.bottom) + "px " + (q.left - a.left) + "px round 28px)" }, { clipPath: "inset(0px 0px 0px 0px round 0px)" }], { duration: 380, easing: "cubic-bezier(.5,0,.2,1)", fill: "none" }).finished.catch(() => {});
  } else {
    for (const e of [$("acBaslik"), ...$("acListe").children]) oynat(e, [{ opacity: 1 }, { opacity: 0, transform: "translateY(24px)" }], { duration: 170 });
    await bekleMs(160);
  }
  gorunur("acKonu", false); gorunur("acGeri", false);
  oynat($("acNesne"), [{ transform: "none" }, { transform: "translateY(8vh) scale(1.12)" }], { duration: 400 }); don(37);
  $("acTaslar").replaceChildren(...[..."HARFHARF"].map(h => Object.assign(document.createElement("s"), { textContent: h })));
  gorunur("acYukle", true);
  [...$("acTaslar").children].forEach((e, j) => oynat(e, [{ opacity: 0, transform: "translateY(-70px) rotate(-25deg)" }, { opacity: 1, transform: "none" }], { delay: j * 70, duration: 400, fill: "both", easing: "cubic-bezier(.3,1.6,.5,1)" }));
  await bekleMs(1150);
  oynat($("acNesne"), [{ transform: "translateY(8vh) scale(1.12)", opacity: 1 }, { transform: "translateY(-6vh) scale(2.2)", opacity: 0 }], { duration: 240, easing: "ease-in" });
  await bekleMs(200);
  durdur($("acBaslik")); desteSifirla(); renkVer(g);
  return true;
}
renkVer(null);
