# Copilot & Geliştirici Kuralları — Karar Algoritmaları

- Eğitim amaçlıdır; tanı, tedavi, acil değerlendirme, triyaj veya yatırım kararlarında kullanılmaz.
- Hiçbir hasta verisi kaydedilmez veya dış sunucuya gönderilmez; hesaplamalar %100 tarayıcı içinde çalışır.
- Harici JS kütüphanesi ekleme; Netlify CSP (`script-src 'self'`) uyumluluğunu koru (satır içi `<script>` ekleme).
- Her değişiklikte hem `index.html` (TR) hem `en.html` (EN) uyumlu tutulmalı ve `node --check rehber.js` ile `node .tests/regression.mjs` testleri geçmelidir.
