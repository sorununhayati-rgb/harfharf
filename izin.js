// Reklam çerezi izni: Google reklam kodu yalnız "İzin ver" denirse yüklenir. Karar gizlilik sayfasından değişir.
(() => {
  const ANAHTAR = "harfharf-site-reklam-izni", REKLAM = document.documentElement.dataset.reklam === "var";
  const oku = () => { try { return JSON.parse(localStorage.getItem(ANAHTAR))?.karar || null; } catch (e) { return null; } };
  const yaz = karar => { try { localStorage.setItem(ANAHTAR, JSON.stringify({ karar, tarih: new Date().toISOString() })); } catch (e) {} };
  let yuklendi = false;
  const yukle = () => {
    if (yuklendi || !REKLAM) return;
    yuklendi = true;
    const s = document.createElement("script");
    s.async = true; s.crossOrigin = "anonymous";
    s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3948335589323968";
    document.head.append(s);
  };
  const durum = () => { const d = document.getElementById("izinDurum"); if (d) d.textContent = { evet: "Şu an: izin verdin.", hayir: "Şu an: izin vermedin." }[oku()] || "Şu an: henüz seçim yapmadın, reklam çerezi kullanılmıyor."; };
  const sor = () => {
    if (document.querySelector(".izinKutu")) return;
    const onceki = document.activeElement, k = document.createElement("section");
    k.className = "izinKutu"; k.setAttribute("aria-label", "Reklam çerezi izni");
    k.innerHTML = '<p><b>Reklam çerezine izin verir misin?</b> İzin verirsen Google bu sitede reklam göstermek ve ölçmek için çerez kullanır, verilerin yurt dışında işlenebilir. İzin vermezsen site aynen çalışır. <a href="gizlilik.html#reklam">Ayrıntılar</a></p><div><button type="button" data-k="hayir">İzin verme</button><button type="button" data-k="evet">İzin ver</button></div>';
    k.addEventListener("click", e => {
      const karar = e.target.dataset?.k;
      if (!karar) return;
      const geri = oku() === "evet" && karar === "hayir";
      yaz(karar); k.remove(); durum(); onceki?.focus?.();
      if (karar === "evet") yukle(); else if (geri && REKLAM) location.reload();
    });
    document.body.append(k);
  };
  const basla = () => {
    durum();
    document.getElementById("izinDegistir")?.addEventListener("click", sor);
    if (oku() === "evet") yukle(); else if (REKLAM && !oku()) sor();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", basla); else basla();
})();
