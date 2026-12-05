// Harf Harf soru kontrolü: node harfharf-oyun/kontrol.mjs
// index.html'deki sorular/*.js dosyalarını okur. Her konuda 28 harfin hepsi var mı,
// her soruda 3 yanlış şık var mı, hepsi o harfle mi başlıyor, tekrar eden şık/soru var mı.
// Harf başına soru sayısını da gösterir (hedef: en az 5).
import { readFileSync } from "node:fs";

const kok = new URL("./", import.meta.url);
const html = readFileSync(new URL("index.html", kok), "utf8");
const dosyalar = [...html.matchAll(/<script src="(sorular\/[^"]+\.js)"><\/script>/g)].map(m => m[1]);

const KONULAR = {};
const KONU = (ad, metin) => {
  const liste = KONULAR[ad] || (KONULAR[ad] = []);
  for (const satir of metin.trim().split("\n")) {
    const [h, soru, dogru, ...yanlis] = satir.split("|").map(s => s.trim());
    liste.push([h, soru, dogru, yanlis]);
  }
};
for (const d of dosyalar) Function("KONU", readFileSync(new URL(d, kok), "utf8"))(KONU);

const ALFABE = [..."ABCÇDEFGHIİJKLMNOÖPRSŞTUÜVYZ"];
const HEDEF = 5;
const bas = s => s.trim()[0].toLocaleUpperCase("tr");
let hata = 0, toplam = 0;
const yaz = (konu, msg) => { hata++; console.log(`HATA  ${konu}: ${msg}`); };

for (const [konu, sorular] of Object.entries(KONULAR)) {
  const sayi = Object.fromEntries(ALFABE.map(h => [h, 0]));
  const gorulen = new Set();
  for (const [h, soru, dogru, yanlis] of sorular) {
    if (!ALFABE.includes(h)) { yaz(konu, `bilinmeyen harf "${h}"`); continue; }
    sayi[h]++;
    if (!soru || !dogru) yaz(konu, `${h} boş soru/cevap`);
    if (gorulen.has(soru)) yaz(konu, `${h} aynı soru iki kez: ${soru}`);
    gorulen.add(soru);
    if (yanlis.length !== 3) { yaz(konu, `${h} "${soru}" 3 yanlış şık değil (${yanlis.length})`); continue; }
    const hepsi = [dogru, ...yanlis];
    for (const s of hepsi) if (!s || bas(s) !== h) yaz(konu, `${h} "${s}" ${h} ile başlamıyor (${soru})`);
    if (new Set(hepsi.map(s => s.toLocaleLowerCase("tr"))).size !== 4) yaz(konu, `${h} tekrar eden şık (${soru})`);
    if (soru.length > 60) console.log(`UYARI ${konu}: ${h} soru uzun (${soru.length}): ${soru}`);
  }
  const eksik = ALFABE.filter(h => !sayi[h]);
  if (eksik.length) yaz(konu, `sorusu olmayan harf: ${eksik.join(" ")}`);
  const az = Math.min(...Object.values(sayi));
  toplam += sorular.length;
  console.log(`${konu}: ${sorular.length} soru, harf başına en az ${az}${az < HEDEF ? ` (hedef ${HEDEF})` : ""}`);
}
console.log(`\nToplam ${Object.keys(KONULAR).length} konu, ${toplam} soru`);
console.log(hata ? `${hata} hata` : "Tamam, hata yok");
process.exit(hata ? 1 : 0);
