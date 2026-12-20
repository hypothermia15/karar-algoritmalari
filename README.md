# Karar Algoritmaları

Doç. Dr. Miraç Barış Usta · Hekimler için etkileşimli rehber

Poliklinikte, asistan eğitiminde ve günlük yaşamda karşılaşabileceğiniz dokuz karar problemini ele alın. Her bölüm bir soruyla başlar. Kısa yanıtı okuyabilir, aileyle veya ekiple konuşma örneğini açabilir ve bir koşulu değiştirerek sonucu gözleyebilirsiniz. Formüller ve ek yöntemler isteğe bağlıdır.

## Nereden başlayabilirim?

- **Aileye bir tarama sonucunu açıklamak için** 5. bölümü açın. Testin özelliklerini sabit tutup başlangıç sıklığını değiştirin. Testi pozitif çıkan çocukların kaçında aranan durumun bulunduğuna bakın.
- **Makale toplantısında bir tahmin aracını tartışmak için** 6. bölümdeki ölçümleri kullanın. On puana bakarak bir eğri seçin. Sonra saklanan beş puanı açın.
- **Ortak karar vermeyi tartışmak için** 8. bölümdeki randevu örneğini deneyin. Okula devam ile ulaşım kolaylığına farklı ağırlıklar verildiğinde sıralamayı karşılaştırın.

Sayılar ve olaylar eğitim amacıyla kurgulanmıştır. Hasta bilgisi girmeyin. Rehber tanı, tedavi, acil değerlendirme, triyaj veya yatırım kararlarında kullanılmaz.

## Dokuz bölüm

| Bölüm | Soru | Yöntem |
| --- | --- | --- |
| 1 | Ekibe katılacak uzmana ne zaman teklif götürmeli? | En uygun zamanda durma (Optimal Stopping) |
| 2 | Haftalık eğitimde yeni bir yöntem denemeli mi? | Keşif ve mevcut bilgiden yararlanma (Exploration–Exploitation Trade-off) |
| 3 | Poliklinikten sonra hangi rutin işle başlamalı? | İşleri sıralama (Scheduling) |
| 4 | Hangi kılavuzlar açık kalmalı? | Önbellekleme (Caching) |
| 5 | Aileye pozitif tarama sonucunu nasıl anlatırım? | Bayes güncellemesi (Bayesian Updating) |
| 6 | İzlem puanlarındaki her dalgalanmayı açıklamak gerekir mi? | Aşırı öğrenme (Overfitting) |
| 7 | Toplantıya katılımı artıracak bir saat bulabilir miyiz? | Benzetimli tavlama (Simulated Annealing) |
| 8 | Genç ve ailesiyle hangi izlem saatini seçelim? | En büyük pişmanlığı azaltma (Minimax Regret) ve çok ölçütlü karar analizi (Multi-Criteria Decision Analysis, MCDA) |
| 9 | Birkaç kez kaybedersek elimizde ne kalır? | Kelly ölçütü (Kelly Criterion) |

Karar Pusulası beş hazır soruyla açılır. Diğer konulara iki soruyu yanıtlayarak veya Türkçe ve İngilizce yöntem adlarını aratarak ulaşabilirsiniz. Her bölümün sonunda iki vaka sorusu vardır. 18 soruyu karışık sırayla da yanıtlayabilirsiniz.

## Çalıştırma

`index.html` dosyasını aynı dizindeki `rehber.css` ve `rehber.js` ile birlikte açın. Hedef yayın adresi [miracbarisusta.com/karar-algoritmalari](https://miracbarisusta.com/karar-algoritmalari/).

Hesaplamalar tarayıcıda çalışır. Uygulama harici JavaScript kütüphanesi kullanmaz. Yazı tipleri Google Fonts üzerinden yüklenir. Bağlantı yoksa sistem yazı tipleri kullanılır. Tarayıcıda yalnızca görünüm tercihleri, tamamlanan bölümler ve bölüm sorularının yanıtları saklanır. Yeni vaka sorularının önceki yanıtlarla işaretlenmemesi için eski yanıtlar sıfırlanır. Tamamlanan bölümler ve görünüm tercihleri korunur.

## Geliştirici testleri

```sh
npm install --prefix .tests --no-save --no-package-lock --ignore-scripts linkedom@0.18.15
node --check rehber.js
node .tests/regression.mjs
```

Testler örnek hesapları, uç değerleri, eşitlikleri, Türkçe ve İngilizce aramayı, iç bağlantıları, pusuladaki dokuz yolu ve soru anahtarlarını denetler. Gerçek cihazlardaki sayfa düzeni bu testlerin kapsamı dışındadır.

## Lisans

© 2026 Miraç Barış Usta. Tüm hakları saklıdır. Ayrıntılar için [LICENSE](LICENSE).

## About

*Decision Algorithms* is an interactive Turkish guide for physicians. Nine short cases introduce decision methods through clinical communication, medical education and everyday choices. The guide includes searchable English names, optional mathematical explanations, interactive examples and 18 questions with feedback. All scenarios are fictional and intended for teaching.
