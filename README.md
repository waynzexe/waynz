# Video Atölyesi

Tarayıcıda çalışan iki video aracı (CompressBase altyapısı):
- **Kalite ve FPS** – `patchVideo` (js/quality.js)
- **1080p'ye küçült** – `downscaleVideo` (js/downscale.js)

## Klasörler
- `index.html` – sayfa
- `css/style.css` – tasarım
- `js/` – main.js, tabs.js, loader.js, quality.js, downscale.js, util.js
- `assets/` – favicon
- `api/` – CompressBase'den aldığımız orijinal örnekler + Python betiği (siteye dahil değil)

## Çalıştırma
ES modülleri kullanıldığı için `index.html`'e çift tıklama çalışmaz. Yerelde denemek için klasörde:

    python3 -m http.server 8000

ve tarayıcıda http://localhost:8000 aç. Yayınlamak için klasörü Netlify, GitHub Pages
veya kendi hosting'ine olduğu gibi yükle.

## Not
`api/compress_under_20mb.py` bilgisayarında çalışan bir FFmpeg betiğidir
(Python 3.10+, ffmpeg, ffprobe gerekir). Web sitesinin parçası değildir.
