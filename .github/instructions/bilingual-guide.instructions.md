---
applyTo: "index.html,en.html,rehber.js,rehber.css"
---

# Çift Dilli Klinik Karar Rehberi Kuralları

Bu dosyalarda yapılan her değişiklikte şu kuralları uygula:

1. **TR / EN Birebir Eşlik:** `index.html` (Türkçe) ve `en.html` (İngilizce) içerikleri, algoritma dalları, kaynakça DOI'leri ve arayüz öğeleri eşzamanlı güncellenmelidir. Tek dilde bırakılan değişiklik yapma.
2. **Sıfır Harici Kütüphane ve Sıkı CSP:** Harici CDN, üçüncü taraf JS kütüphanesi veya satır içi `<script>` / `onclick="..."` ekleme. Netlify CSP (`script-src 'self'`) politikasına tam uyumlu kal.
3. **Hasta Gizliliği ve Çevrimdışı Çalışma:** Hiçbir hasta verisi `localStorage`, çerez veya harici API'ye gönderilmez. Tüm değerlendirme adımları istemci tarafında çevrimdışı çalışır.
4. **Eğitim ve Klinik Güvenlik Uyarısı:** Rehberlerin eğitim ve akademik kaynak amaçlı olduğunu; tanı, tedavi, acil değerlendirme veya triyaj yerine geçmediğini belirten uyarıyı koru.
5. **Birleştirme Öncesi Çevrimdışı Doğrulama:** Düzenleme bitiminde `node --check rehber.js && node --check sw.js && node .tests/regression.mjs` komutunu çalıştırıp tüm regresyon testlerinin geçtiğini doğrula.
