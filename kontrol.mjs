// Harf Harf soru kontrolü: node harfharf-oyun/kontrol.mjs
// Her konuda 28 harf, sıra, şık sayısı, şıkların o harfle başlaması, tekrar eden şık.
import { readFileSync } from "node:fs";

const dosya = new URL("./index.html", import.meta.url);
const html = readFileSync(dosya, "utf8");
const m = html.match(/const KONULAR = (\{[\s\S]*?\n\});/);
if (!m) { console.error("KONULAR bulunamadı"); process.exit(1); }
const KONULAR = Function(`return ${m[1]}`)();

const ALFABE = [..."ABCÇDEFGHIİJKLMNOÖPRSŞTUÜVYZ"];
const bas = s => s.trim()[0].toLocaleUpperCase("tr");
let hata = 0;
const yaz = (konu, msg) => { hata++; console.log(`HATA  ${konu}: ${msg}`); };

for (const [konu, sorular] of Object.entries(KONULAR)) {
  const harfler = sorular.map(s => s[0]);
  if (harfler.join() !== ALFABE.join()) yaz(konu, `harf sırası/eksik: ${harfler.join("")}`);
  for (const [h, soru, dogru, yanlis] of sorular) {
    if (!soru || !dogru) yaz(konu, `${h} boş soru/cevap`);
    if (!Array.isArray(yanlis) || yanlis.length !== 3) { yaz(konu, `${h} 3 yanlış şık değil`); continue; }
    const hepsi = [dogru, ...yanlis];
    for (const s of hepsi) if (bas(s) !== h) yaz(konu, `${h} "${s}" ${h} ile başlamıyor`);
    if (new Set(hepsi.map(s => s.toLocaleLowerCase("tr"))).size !== 4) yaz(konu, `${h} tekrar eden şık`);
    if (soru.length > 60) console.log(`UYARI ${konu}: ${h} soru uzun (${soru.length} harf)`);
  }
  console.log(`${konu}: ${sorular.length} soru`);
}
console.log(hata ? `\n${hata} hata` : "\nTamam, hata yok");
process.exit(hata ? 1 : 0);
