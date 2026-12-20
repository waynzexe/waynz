# Dönen 3D Kalp

29 dilde "seni seviyorum" yazan kelimelerden oluşan, canlı çalışan dönen 3D kalp.
Sadece HTML + CSS + JavaScript (WebGL2). Kurulum, derleme, Python gerekmez.

## GitHub'a yükleme (Pages ile site açma)

1. Zip'i bilgisayarında **klasöre çıkar**.
2. github.com'da **+ → New repository**, isim ver (ör. `kalp`), **Public** seç, **Create repository**.
3. Açılan sayfada **uploading an existing file** bağlantısına tıkla.
4. Klasörün **içindeki dosyaları** (`index.html`, `style.css`, `heart.js`, `README.md`) seçip sayfaya sürükle bırak. Klasörün kendisini değil, içindekileri.
5. **Commit changes**.
6. **Settings → Pages → Source: Deploy from a branch → Branch: main / (root) → Save**.
7. 1-2 dakika sonra site açılır: `https://KULLANICIADIN.github.io/kalp/`

## Önceki dosyaları silme / değiştirme

- Aynı isimli dosyaları yüklersen üzerine yazılır (silmen gerekmez).
- Silmek için: repoda dosyaya tıkla → sağ üstte **⋯ → Delete file** → **Commit changes**.
- Hepsini silip sıfırdan başlamak istersen yeni repo açmak en kolayı.

## Kullanım

| Tuş / hareket | Ne yapar |
| --- | --- |
| Sürükle | Kalbi elinle döndürür |
| Boşluk | Durdur / devam |
| R | Animasyonu başa sarar |
| F veya çift tıklama | Tam ekran |

## Müzik ekleme

1. Şarkını (mp3) **`muzik.mp3`** adıyla `index.html`'in yanına koy. Yani reponun ana klasörüne, diğer dosyalarla aynı yere yükle.
2. Hepsi bu. Siteyi açan kişi ilk tıkladığında/dokunduğunda müzik başlar. Sağ altta "müziği kapat" düğmesi çıkar (M tuşu da aynı işi görür).
3. Dosya yoksa düğme görünmez, site müziksiz çalışır.

Notlar: tarayıcılar sesi kullanıcı dokunmadan başlatmaya izin vermez, bu yüzden ilk dokunuş gerekir. GitHub web yüklemesinde dosya sınırı 25 MB; sayfa hızlı açılsın diye 3-5 MB civarı (ör. 128 kbps) tercih et. Yayınladığın şarkının izni sende olsun (kendi şarkın veya telifsiz müzik).

## Özelleştirme

`heart.js` dosyasının en üstündeki ayarlar Python dosyasındakilerle aynı isimde:

- `PHRASES`: dil listesi, istediğin cümleyi ekleyebilirsin
- `PINK`, `NEON_GLOW`: renkler
- `INTRO_SECONDS`, `LOOP_SECONDS`: giriş ve dönüş hızı
- `GLOW`, `BRIGHTNESS`: parlaklık

## Notlar

- WebGL2 gerekir (Chrome, Edge, Firefox, Safari 15+). Yavaş cihazlarda çözünürlüğü otomatik düşürür.
- Dillerin görünmesi için cihazda ilgili yazı tipleri olmalı (Windows, Mac, Android ve iOS'ta hazır gelir).
