# Karar Algoritmaları: İlişkiler, Seçimler ve Klinik İçin Etkileşimli Rehber

İnsan ilişkileri, yaşam dönüm noktaları ve klinik pratikte karşılaşılan seçim, zamanlama, belirsizlik ve risk problemleri için dokuz temel karar algoritmasını hesaplayıcılar ve mini simülasyonlarla sunan etkileşimli rehber (Doç. Dr. Miraç Barış Usta, Aralık 2026).

**Hedef yayın adresi:** https://miracbarisusta.com/karar-algoritmalari/

## Karar Pusulası

Girişteki beş sorudan birini seçip ilgili örneği açın. İlişki sorusu sonraki adımları karşılaştırır. Tarama örneği aynı testin farklı başlangıç olasılıklarında nasıl yorumlandığını gösterir. Diğer üç soru aramayı ne zaman durdurma, rutin işleri sıralama ve eksik ölçümleri tahmin etme deneylerine gider. İki adımlı pusula dokuz modülün tamamını kapsar.

Hesaplayıcılardaki örnek veriler kurgusaldır. Planlayıcı yalnızca ertelenebilir işler içindir. Acil durum değerlendirmesi ve klinik triyaj bu aracın kapsamı dışındadır. Tedavi puanları etkililik verisi sunmaz.

## İçerik

- **7 çekirdek bilgisayar bilimi ve karar kuramı algoritması:**
  1. Optimum Durdurma (%37 Kuralı / Sekreter Problemi — eş/uzman/ekip seçimi, geri dönme olasılığı duyarlılığı + 15 görüşme oyunu ve 1.000 Monte Carlo karşılaştırması)
  2. Keşfet / Sömür (Çok Kollu Haydut — sosyal çevre veya klinik başa çıkma temalı 30 haftalık deney ve 500 Monte Carlo yarışı)
  3. Çizelgeleme (Poliklinik sonrası idari işler ve ilişki–aile dengesi için WSPT, EDD ve Moore–Hodgson + dikkat bölünmesi/thrashing simülatörü)
  4. Önbellekleme (Yakın ilişki halkaları ve klinik kılavuz belleği için Zipf hesaplayıcı + 5 algoritmalı önbellek yarışı ve Bélády anomalisi)
  5. Bayes Güncellemesi (Okul/poliklinik taraması ve ilişkide yanlış alarm için 1.000 kişilik doğal frekans matrisi + ömür, terapi ve dostluk süresi tahmin oyunu)
  6. Aşırı Öğrenme ve Erken Durdurma (Belirti ve ilişki duygudurumu gürültüsü için Ridge polinom laboratuvarı + 10 gözlem arasındaki 5 gizli ölçümü tahmin oyunu)
  7. Rastgelelik ve Tavlama Benzetimi (Alışkanlık/ilişki değişimi takvimi + konfor alanından çıkış yarışı ve 200 Monte Carlo)
- **Koleksiyonu tamamlayan 2 ek karar algoritması:**
  8. En Az Pişmanlık ve Çok Ölçütlü Karar (Klinik ortak karar verme, ilişki/yaşam dönüm noktası ve zor aile görüşmesi için Savage Minimax Regret + öncelik duyarlılık eğrisi)
  9. Oranlı Kaynak Dağılımı (Duygusal enerji, güven ve zaman yatırımı için Kelly Ölçütü + 25–200 adımlık bütçe simülasyonu ve 500 oyunluk karşılaştırma)
- **Okunabilirlik ve yapı:** Her modülde önce 3 adımda sade anlatım ve tek bakışta SVG görsel şema, ardından en bilinen **İnsan İlişkilerinde** ve **Klinikte** örnekleri, sonra jargonsuz etkileşimli deney, **Akılda Kalsın** kutusu ve 2 kısa senaryo sorusu yer alır. Matematiksel formüller ve ek gelişmiş araçlar “Meraklısına” başlığı altında katlı tutulur.
- **Ek araçlar:** Giriş sayfasında **Tek Bakışta 9 Kural** tablosu, **Karar Pusulası** ("Hangi kural bana uygun?"), 18 soruluk karışık test, `A− / A+` yazı boyutu ayarı, açık/koyu tema, 19 makale ve bir kitap ve tarayıcı içi ilerleme kaydı (`localStorage`).

## Teknik Mimari

- Saf HTML, CSS ve JavaScript; dış betik kütüphanesi, sunucu ya da takipçi kullanmaz.
- `miracbarisusta.com` içerik güvenlik politikası (CSP: `script-src 'self'`) ile tam uyumludur; satır içi betik ve satır içi olay yöneticisi içermez.
- Tüm hesaplamalar ve simülasyonlar tamamen kullanıcının tarayıcısında çalışır.

## Denetim

Rehberi açmak için `index.html` yeterlidir. Aşağıdaki komutlar sadece geliştirme sırasında, Node.js ile DOM testlerini çalıştırmak içindir.

```sh
npm install --prefix .tests --no-save --no-package-lock --ignore-scripts linkedom@0.18.15
node --check rehber.js
node .tests/regression.mjs
```

Testler kullanıcı girişlerini, uç değerleri, eşitlikleri, soru anahtarlarını ve iç bağlantıları kontrol eder. Yerleşim ve gerçek cihaz deneyimi ayrıca kontrol edilmelidir. Önceki sürümdeki soru yanıtları yenilendiğinden eski seçenek numaraları puanlamaya taşınmaz. Tamamlanan modüller, tema ve yazı boyutu korunur.

## Lisans

© 2026 Miraç Barış Usta. Tüm hakları saklıdır; ayrıntılar için [LICENSE](LICENSE).

---

## About (English)

**Karar Algoritmaları** (*Decision Algorithms*) is an interactive Turkish guide covering seven core computer-science decision algorithms and two complementary decision-theory frameworks (Minimax Regret / MCDA and the Kelly Criterion). Every module combines mathematical rules and assumptions with a live user-input calculator, an interactive simulation or mini-game, clinical/academic notes, and verified primary references. Built with zero external JavaScript dependencies for `miracbarisusta.com/rehberler/`.
