"""Gemini'nin yeşil fonlu resim tablosunu tek tek ikonlara böler.
Kullanım: python harfharf-oyun/tablo_kes.py ham/tablo1.jpeg ad1,ad2,...   (adlar soldan sağa, yukarıdan aşağıya)
Çıkış: img/konu-<ad>.webp (160 px genişlik, saydam)"""
import sys
from collections import deque
from pathlib import Path
from PIL import Image, ImageFilter

def anahtar(im):
    """Yeşil baskınlığına göre saydamlık + yeşil taşmayı bastır (gorsel_hazirla.py ile aynı)."""
    im = im.convert("RGB")
    px = im.load()
    w, h = im.size
    out = Image.new("RGBA", (w, h))
    op = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            dom = g - max(r, b)
            a = 255 if dom < 25 else 0 if dom > 85 else int(255 * (85 - dom) / 60)
            if dom > 0:
                g = max(r, b) + min(dom, 10)
            op[x, y] = (r, g, b, a)
    return out

KOK = Path(__file__).parent
giris, adlar = KOK / sys.argv[1], sys.argv[2].split(",")

im = Image.open(giris)
im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
rgba = anahtar(im)

# küçük boyutta maske; yakın parçalar (kabarcık, nota) birleşsin diye genişlet
S = 360
k = S / rgba.width
m = rgba.getchannel("A").resize((S, round(rgba.height * k)), Image.BILINEAR).point(lambda v: 255 if v > 100 else 0)
m = m.filter(ImageFilter.MaxFilter(9))
w, h = m.size
px = m.load()
gor = [[False] * w for _ in range(h)]
kutular = []
for y in range(h):
    for x in range(w):
        if px[x, y] and not gor[y][x]:
            q = deque([(x, y)]); gor[y][x] = True
            x0 = x1 = x; y0 = y1 = y; n = 0
            while q:
                cx, cy = q.popleft(); n += 1
                x0, x1, y0, y1 = min(x0, cx), max(x1, cx), min(y0, cy), max(y1, cy)
                for nx, ny in ((cx+1, cy), (cx-1, cy), (cx, cy+1), (cx, cy-1)):
                    if 0 <= nx < w and 0 <= ny < h and px[nx, ny] and not gor[ny][nx]:
                        gor[ny][nx] = True; q.append((nx, ny))
            kutular.append((n, x0, y0, x1, y1))

enb = max(k_[0] for k_ in kutular)
kutular = [b for b in kutular if b[0] > enb * 0.15]
# satırlara ayır (dikey merkeze göre), sonra soldan sağa
kutular.sort(key=lambda b: (b[2] + b[4]) / 2)
satirlar, sira = [], []
for b in kutular:
    if sira and (b[2] + b[4]) / 2 - (sira[-1][2] + sira[-1][4]) / 2 > h * 0.2:
        satirlar.append(sira); sira = []
    sira.append(b)
satirlar.append(sira)
sirali = [b for s in satirlar for b in sorted(s, key=lambda b: b[1])]
print(f"{len(sirali)} ikon bulundu, {len(adlar)} ad verildi")
if len(sirali) != len(adlar):
    sys.exit("ikon sayısı ad sayısına uymuyor")

for (n, x0, y0, x1, y1), ad in zip(sirali, adlar):
    pay = 6
    kut = (max(0, (x0 - pay) / k), max(0, (y0 - pay) / k), min(rgba.width, (x1 + pay) / k), min(rgba.height, (y1 + pay) / k))
    parca = rgba.crop(tuple(round(v) for v in kut))
    parca = parca.crop(parca.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox())
    kenar = max(parca.size)
    kare = Image.new("RGBA", (kenar, kenar))
    kare.alpha_composite(parca, ((kenar - parca.width) // 2, (kenar - parca.height) // 2))
    kare = kare.resize((160, 160), Image.LANCZOS)
    yol = KOK / "img" / f"konu-{ad}.webp"
    kare.save(yol, "WEBP", quality=88, method=6)
    print(yol.name, yol.stat().st_size // 1024, "KB")
