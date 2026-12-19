# Discord bot paneli

## Önemli
GitHub Pages bot çalıştıramaz (sadece statik site). Bot 24 saat açık bir sunucuda çalışmalı:
Render, Railway, Koyeb veya kendi bilgisayarın/VPS. Bu proje site + botu tek yerden çalıştırır.

## Kurulum
1. Discord Developer Portal > Applications > New Application > Bot > token'ı kopyala.
   Bot sekmesinde "Message Content Intent" aç.
2. OAuth2 > URL Generator: scope `bot`, izin `Manage Channels` (+ Send Messages). Linkle botu sunucuna ekle.
3. Discord'da Geliştirici Modu'nu aç, sunucuya sağ tıkla > ID'yi kopyala (GUILD_ID).
4. `.env.example` dosyasını `.env` yap, değerleri doldur.
5. `npm install` sonra `npm start`, tarayıcıda http://localhost:3000

## Yayınlama (Render örneği)
GitHub'a yükle > Render > New Web Service > repo'yu seç > Build: `npm install`, Start: `npm start`
> Environment kısmına DISCORD_TOKEN, GUILD_ID, PANEL_PASSWORD ekle. Verdiği linkten paneli aç.
