# Copilot & Geliştirici Kuralları — Karar Algoritmaları

- Eğitim amaçlıdır; tanı, tedavi, acil değerlendirme, triyaj veya yatırım kararlarında kullanılmaz.
- Hiçbir hasta verisi kaydedilmez veya dış sunucuya gönderilmez; hesaplamalar %100 tarayıcı içinde çalışır.
- Harici JS kütüphanesi ekleme; Netlify CSP (`script-src 'self'`) uyumluluğunu koru (satır içi `<script>` ekleme).
- Her değişiklikte hem `index.html` (TR) hem `en.html` (EN) uyumlu tutulmalı ve `node --check rehber.js` ile `node .tests/regression.mjs` testleri geçmelidir.
- Çevrimdışı doğrulama komutu (Copilot bulut ajanı güvenlik duvarı altında tam uyumlu):
  `node --check rehber.js && node --check sw.js && node .tests/regression.mjs`
  (`linkedom@0.18.15` bağımlılığı `.github/workflows/copilot-setup-steps.yml` ile önceden kuruludur; `.tests/node_modules` dizinini asla commit etme.)
- Kaynakça DOI doğrulaması dış ağ gerektirdiğinden bulut ajanı içinde elle çalıştırılmaz; PR açıldığında `.github/workflows/doi-kontrol.yml` GitHub Actions üzerinde tüm DOI'leri birleştirme öncesinde otomatik doğrular.
- `LICENSE` dosyasına asla dokunma ve projeyi "açık kaynak" olarak yeniden etiketleme; atıf üstverilerini yalnızca `CITATION.cff` içinde sürüm/tarih uyumuyla koru.
