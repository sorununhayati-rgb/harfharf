// Site izinleri (açık rıza): ziyaret ölçümü (Google Analytics) ve reklam (AdSense). İkisi ayrı sorulur, izin yoksa Google kodu hiç yüklenmez.
// Karar gizlilik sayfasından değişir. <html data-reklam="var">: reklamlı sayfa. <html data-sorma>: kutu çıkmaz, yalnız önceden verilen izin kullanılır.
(() => {
  if (window.Capacitor?.isNativePlatform?.()) return; // uygulamada çalışmaz
  const ANAHTAR = "harfharf-site-reklam-izni", GTM = "GTM-KRHTKNJH", GA = "G-0Z123PBP3X";
  const kok = document.documentElement, REKLAM = kok.dataset.reklam === "var", SORMA = "sorma" in kok.dataset;
  const CANLI = /(^|\.)harfharf\.com\.tr$/.test(location.hostname);
  const oku = () => { try { const v = JSON.parse(localStorage.getItem(ANAHTAR)) || {}; return { reklam: v.reklam || v.karar || null, olcum: v.olcum || null }; } catch (e) { return { reklam: null, olcum: null }; } };
  const yaz = v => { try { localStorage.setItem(ANAHTAR, JSON.stringify({ ...v, tarih: new Date().toISOString() })); } catch (e) {} };
  const kod = (src, ek) => { const s = document.createElement("script"); s.async = true; Object.assign(s, ek); s.src = src; document.head.append(s); };
  let reklamVar = false, olcumVar = false;
  function gtag() { dataLayer.push(arguments); }
  const yukle = () => {
    const v = oku(), izin = b => b ? "granted" : "denied";
    if (v.olcum === "evet" && !olcumVar && CANLI) {
      olcumVar = true;
      window.dataLayer = window.dataLayer || [];
      gtag("consent", "default", { analytics_storage: "granted", ad_storage: izin(v.reklam === "evet"), ad_personalization: izin(v.reklam === "evet"), ad_user_data: "denied" });
      gtag("set", { allow_google_signals: false });
      gtag("js", new Date());
      kod("https://www.googletagmanager.com/gtm.js?id=" + GTM);
    }
    if (v.reklam === "evet" && !reklamVar && REKLAM) {
      reklamVar = true;
      kod("https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3948335589323968", { crossOrigin: "anonymous" });
    }
  };
  const olcumSil = () => { // izin geri alınınca ölçüm çerezleri de gider
    window["ga-disable-" + GA] = true;
    document.cookie.split(";").map(c => c.split("=")[0].trim()).filter(a => /^_ga/.test(a)).forEach(a => ["", "; domain=" + location.hostname, "; domain=.harfharf.com.tr"].forEach(d => document.cookie = a + "=; Max-Age=0; path=/" + d));
  };
  const durum = () => {
    const d = document.getElementById("izinDurum"), v = oku(), soz = { evet: "izin verdin", hayir: "izin vermedin" };
    if (d) d.textContent = "Şu an: ziyaret ölçümü için " + (soz[v.olcum] || "seçim yapmadın, kullanılmıyor") + "; reklam için " + (soz[v.reklam] || "seçim yapmadın, kullanılmıyor") + ".";
  };
  const METIN = {
    olcum: "<b>Ziyaret ölçümü:</b> Google Analytics hangi sayfaların açıldığını sayar.",
    reklam: "<b>Reklam:</b> Google reklam göstermek ve ölçmek için çerez kullanır."
  };
  const sor = konular => {
    if (document.querySelector(".izinKutu")) return;
    const cok = konular.length > 1, v = oku(), onceki = document.activeElement, k = document.createElement("section");
    if (!document.getElementById("izinStil")) {
      const s = document.createElement("style"); s.id = "izinStil";
      s.textContent = ".izinKutu{position:fixed;z-index:50;left:12px;right:12px;bottom:12px;max-width:560px;margin:0 auto;padding:14px 16px;border-radius:22px;text-align:left;background:var(--yuzey,#1d2740);color:var(--yazi,#f4f1ec);border:1px solid var(--cizgi,#ffffff14);box-shadow:0 18px 44px #0009;font-family:Rubik,system-ui,sans-serif}.izinKutu p,.izinKutu label{margin:0;font-size:14px;line-height:1.45;color:inherit;text-shadow:none}.izinKutu a{color:var(--vurgu,#ff8a4c)}.izinKutu label{display:flex;gap:10px;align-items:flex-start;padding:8px 0 0}.izinKutu input{width:20px;height:20px;margin:0;flex:none;accent-color:var(--vurgu,#ff8a4c)}.izinKutu div{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.izinKutu button{font:700 15px Rubik,system-ui,sans-serif;min-height:46px;padding:0 10px;border-radius:50px;border:1px solid var(--soluk,#9aa6c2);background:transparent;color:inherit;box-shadow:none;cursor:pointer}.izinKutu .genis{grid-column:1/-1}.izinKutu button:focus-visible{outline:2px solid var(--vurgu,#ff8a4c);outline-offset:3px}";
      document.head.append(s);
    }
    k.className = "izinKutu"; k.setAttribute("aria-label", "Çerez izni");
    k.innerHTML = "<p><b>Çerez izni:</b> İzin verirsen verilerin yurt dışında işlenebilir. İzin vermezsen site aynen çalışır. <a href=\"gizlilik.html#izinler\">Ayrıntılar</a></p>"
      + konular.map(a => cok ? `<label><input type="checkbox" data-a="${a}"${v[a] === "evet" ? " checked" : ""}><span>${METIN[a]}</span></label>` : `<p style="margin-top:6px">${METIN[a]}</p>`).join("")
      + `<div><button type="button" data-k="hayir">İzin verme</button><button type="button" data-k="evet">${cok ? "İkisine de izin ver" : "İzin ver"}</button>${cok ? '<button type="button" class="genis" data-k="secim">Seçtiklerime izin ver</button>' : ""}</div>`;
    k.addEventListener("click", e => {
      const karar = e.target.dataset?.k;
      if (!karar) return;
      const eski = oku(), yeni = { ...eski };
      konular.forEach(a => yeni[a] = karar === "secim" ? (k.querySelector(`[data-a="${a}"]`).checked ? "evet" : "hayir") : karar);
      yaz(yeni); k.remove(); durum(); onceki?.focus?.();
      const geri = a => eski[a] === "evet" && yeni[a] === "hayir";
      if (geri("olcum")) olcumSil();
      if (geri("olcum") && olcumVar || geri("reklam") && reklamVar) location.reload(); else yukle();
    });
    (document.getElementById("siteAlt") || document.body).append(k); // oyunda yalnız giriş ekranında görünür
  };
  const basla = () => {
    durum(); yukle();
    document.getElementById("izinDegistir")?.addEventListener("click", () => sor(["olcum", "reklam"]));
    const v = oku(), eksik = ["olcum", ...(REKLAM ? ["reklam"] : [])].filter(a => !v[a]);
    if (eksik.length && !SORMA) sor(eksik);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", basla); else basla();
})();
