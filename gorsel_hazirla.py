"""Harf Harf görsellerini hazırlar: yeşil fonu saydam yapar, küçük parçaları (konfeti, gölge yazı) atar,
kırpar ve oyuna uygun boyuta getirir.  Kullanım:  python harfharf-oyun/gorsel_hazirla.py
Giriş: ham/g1..g7.jpeg  Çıkış: img/*.webp, img/arkaplan.jpg"""
from collections import deque
from pathlib import Path
from PIL import Image, ImageFilter

KOK = Path(__file__).parent
HAM, IMG = KOK / "ham", KOK / "img"
IMG.mkdir(exist_ok=True)

# dosya -> (çıkış adı, genişlik)
YESIL = {
    "g1.jpeg": ("logo", 640),
    "g2.jpeg": ("konu-tarih", 160),
    "g3.jpeg": ("konu-cografya", 160),
    "g4.jpeg": ("konu-bilim", 160),
    "g6.jpeg": ("maskot-mutlu", 400),
    "g7.jpeg": ("maskot-uzgun", 400),
}


def anahtar(im):
    """Yeşil baskınlığına göre saydamlık + yeşil taşmayı bastır."""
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
                g = max(r, b) + min(dom, 10)  # despill
            op[x, y] = (r, g, b, a)
    return out


def buyuk_parcalar(rgba, oran=0.08):
    """Alfa maskesinde en büyük parçanın %8'inden küçük parçaları sil."""
    S = 256
    w, h = rgba.size
    m = rgba.getchannel("A").resize((S, S), Image.BILINEAR).point(lambda v: 255 if v > 100 else 0)
    mp = m.load()
    etiket = [[0] * S for _ in range(S)]
    alanlar = {}
    n = 0
    for y in range(S):
        for x in range(S):
            if mp[x, y] and not etiket[y][x]:
                n += 1
                q = deque([(x, y)])
                etiket[y][x] = n
                say = 0
                while q:
                    cx, cy = q.popleft()
                    say += 1
                    for nx, ny in ((cx+1, cy), (cx-1, cy), (cx, cy+1), (cx, cy-1)):
                        if 0 <= nx < S and 0 <= ny < S and mp[nx, ny] and not etiket[ny][nx]:
                            etiket[ny][nx] = n
                            q.append((nx, ny))
                alanlar[n] = say
    if not alanlar:
        return rgba
    enb = max(alanlar.values())
    tut = {k for k, v in alanlar.items() if v >= enb * oran}
    keep = Image.new("L", (S, S))
    kp = keep.load()
    for y in range(S):
        for x in range(S):
            if etiket[y][x] in tut:
                kp[x, y] = 255
    keep = keep.filter(ImageFilter.MaxFilter(5)).resize((w, h), Image.BILINEAR)
    a = Image.composite(rgba.getchannel("A"), Image.new("L", (w, h)), keep)
    rgba.putalpha(a)
    return rgba


for ad, (cikis, genislik) in YESIL.items():
    im = Image.open(HAM / ad)
    im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)  # hız için
    rgba = buyuk_parcalar(anahtar(im))
    rgba = rgba.crop(rgba.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox())
    oran = genislik / rgba.width
    rgba = rgba.resize((genislik, round(rgba.height * oran)), Image.LANCZOS)
    yol = IMG / f"{cikis}.webp"
    rgba.save(yol, "WEBP", quality=88, method=6)
    print(f"{yol.name}: {rgba.size} {yol.stat().st_size // 1024} KB")

ap = Image.open(HAM / "g5.jpeg").convert("RGB").resize((720, 1290), Image.LANCZOS)
ap.save(IMG / "arkaplan.jpg", "JPEG", quality=80, optimize=True, progressive=True)
print(f"arkaplan.jpg: {ap.size} {(IMG / 'arkaplan.jpg').stat().st_size // 1024} KB")
