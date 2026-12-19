# Karar Algoritmaları: Belirsizlik ve Seçim İçin Etkileşimli Rehber

Günlük yaşam, akademik çalışma ve klinik pratikte karşılaşılan seçim, zamanlama, belirsizlik ve risk problemleri için dokuz temel karar algoritmasını hesaplayıcılar ve mini simülasyonlarla sunan etkileşimli rehber (Doç. Dr. Miraç Barış Usta, Aralık 2026).

**Hedef yayın adresi:** https://miracbarisusta.com/karar-algoritmalari/

## İçerik

- **7 çekirdek bilgisayar bilimi ve karar kuramı algoritması:**
  1. Optimum Durdurma (%37 Kuralı / Sekreter Problemi — geri dönme olasılığı duyarlılığı + 15 kutu oyunu ve 1.000 Monte Carlo karşılaştırması)
  2. Keşfet / Sömür (Çok Kollu Haydut — UCB1 / Thompson Örneklemesi hesaplayıcısı + 30 turluk 4 seçenek oyunu ve 500 Monte Carlo yarışı)
  3. Çizelgeleme (EDD, Smith Ağırlıklı En Kısa İş Önce ve Moore–Hodgson algoritmaları + bağlam değiştirme/thrashing simülatörü)
  4. Önbellekleme (LRU, FIFO, LFU, Rastgele ve Bélády MIN + Zipf erişim hesaplayıcısı ve Bélády anomalisi deneyi)
  5. Bayes Güncellemesi (1.000 kişilik doğal frekans matrisi + Griffiths & Tenenbaum önsel dağılım tahmin oyunu)
  6. Aşırı Öğrenme ve Erken Durdurma (Ridge düzenlileştirmeli polinom regresyonu laboratuvarı + gürültü/sinyal tahmin oyunu)
  7. Rastgelelik ve Tavlama Benzetimi (Soğutma takvimi hesaplayıcısı + engebeli arazide Tepe Tırmanma vs. Tavlama Benzetimi canlı yarışı)
- **Koleksiyonu tamamlayan 2 ek karar algoritması:**
  8. En Az Pişmanlık ve Çok Ölçütlü Karar (Minimax Regret / Savage ölçütü, Maximin/Maximax ve ağırlık duyarlılık analizi)
  9. Oranlı Kaynak Dağılımı (Kelly Ölçütü, kesirli Kelly ve 100 turluk ergodisite / geometrik büyüme simülatörü)
- **Ek araçlar:** Karar Pusulası ("Hangi algoritma bana uygun?"), 18 soruluk karışık senaryo testi, 20 doğrulanmış bilimsel kaynaktan oluşan kaynakça ve tarayıcı içi ilerleme kaydı (`localStorage`).

## Teknik Mimari

- Saf HTML, CSS ve JavaScript; dış betik kütüphanesi, sunucu ya da takipçi kullanmaz.
- `miracbarisusta.com` içerik güvenlik politikası (CSP: `script-src 'self'`) ile tam uyumludur; satır içi betik ve satır içi olay yöneticisi içermez.
- Tüm hesaplamalar ve simülasyonlar tamamen kullanıcının tarayıcısında çalışır.

## Lisans

© 2026 Miraç Barış Usta. Tüm hakları saklıdır; ayrıntılar için [LICENSE](LICENSE).

---

## About (English)

**Karar Algoritmaları** (*Decision Algorithms*) is an interactive Turkish guide covering seven core computer-science decision algorithms and two complementary decision-theory frameworks (Minimax Regret / MCDA and the Kelly Criterion). Every module combines mathematical rules and assumptions with a live user-input calculator, an interactive simulation or mini-game, clinical/academic notes, and verified primary references. Built with zero external JavaScript dependencies for `miracbarisusta.com/rehberler/`.
