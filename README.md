# Karar Algoritmaları · Decision Algorithms

Doç. Dr. Miraç Barış Usta · Hekimler için etkileşimli rehber · An interactive guide for physicians

[Canlı Rehber](https://miracbarisusta.com/karar-algoritmalari/) · [Türkçe](index.html) · [English](en.html) · [Tüm 31 Rehber](https://miracbarisusta.com/rehberler/)

## Önce algoritma

Ana sayfadan bir yöntem seçin. Her bölümde dört adım var.

1. **Algoritma** — Hangi soruyu yanıtladığını, nasıl çalıştığını ve hangi koşullarda geçerli olduğunu okuyun. Formülleri isterseniz açın.
2. **Örnek** — “Örneğe geç” ile yöntemin klinikte, eğitimde veya günlük yaşamda nasıl uygulanabileceğini izleyin. Aileyle veya ekiple konuşma örneğini açabilirsiniz.
3. **Uygulama** — Hesaplayıcıda veya benzetimde bir koşulu değiştirin ve sonucun nasıl değiştiğine bakın.
4. **Sorular** — İki soruyu yanıtlayın ve gerekçelerini okuyun. Tüm bölümlerin 18 sorusunu karışık sırayla da çözebilirsiniz.

Örneğin Bayes güncellemesinde önce yeni bir bulgunun olasılığı nasıl değiştirdiğini öğrenirsiniz. Ardından kurgusal bir taramada pozitif çıkan 108 çocuktan kaçında aranan durumun bulunduğunu hesaplarsınız.

Aynı bölüm ve adımda kalmak için üstteki **TR / EN** düğmelerini kullanın. Yöntem adlarını iki dilde de arayabilirsiniz. Karar Pusulası, iki soruyla bir yöntem önerir ve o yöntemin açıklamasını açmanızı sağlar.

## Dokuz bölüm · Nine sections

| # | Algoritma veya kavram | English name | Örnek |
| --- | --- | --- | --- |
| 1 | En uygun zamanda durma | Optimal Stopping | Ekibe katılacak uzmana teklif götürme |
| 2 | Keşif ve mevcut bilgiden yararlanma | Exploration–Exploitation Trade-off | Asistan eğitiminde bir yöntem seçme |
| 3 | İşleri sıralama | Scheduling | Poliklinik sonrası rutin işleri planlama |
| 4 | Önbellekleme | Caching | Sınırlı sayıda kılavuzu açık tutma |
| 5 | Bayes güncellemesi | Bayesian Updating | Pozitif tarama sonucunu aileye açıklama |
| 6 | Aşırı öğrenme ve erken durdurma | Overfitting and Early Stopping | Eksik izlem puanlarını tahmin etme |
| 7 | Benzetimli tavlama | Simulated Annealing | Eğitim toplantısı için gün ve saat seçme |
| 8 | En büyük pişmanlığı azaltma ve çok ölçütlü karar analizi | Minimax Regret and Multi-Criteria Decision Analysis | Genç ve ailesiyle izlem saati seçme |
| 9 | Kelly ölçütü | Kelly Criterion | Puanla oynanan bir oyunda riski sınırlama |

Tüm senaryolar kurgusaldır. Hasta bilgisi girmeyin. Rehber yalnızca eğitim amaçlıdır. Tanı, tedavi, acil değerlendirme, triyaj veya yatırım kararlarında kullanılmaz.

## English

Open `en.html` and choose a method. Each section explains the algorithm, its steps and its limits before introducing a case. Select **Go to the example** to see the method in context. Then change an input in the interactive exercise and answer two questions with feedback. A mixed quiz covers all 18 questions.

Search for method names in either language. The **TR / EN** switch opens the same section and step in the other language. Changing languages reloads the exercise with its default values.

All cases are fictional. Do not enter patient information. This guide is for education only. Do not use it to guide diagnosis, treatment, emergency assessment, triage or investment decisions.

## Çalıştırma

`index.html`, `en.html`, `rehber.css` ve `rehber.js` dosyalarını aynı dizinde tutun. İstediğiniz dildeki HTML dosyasını tarayıcıda açın. Derleme gerekmez.

Hesaplamalar tarayıcıda yapılır; uygulama harici JavaScript kütüphanesi kullanmaz ve çevrimdışı çalışabilen **PWA** (`sw.js`, `manifest.webmanifest`) olarak kurulabilir. **Açık · Sepya · Koyu** okuma temaları, yazdırma düzeni (`@media print`) ve `TR / EN` dil geçişi yerleşiktir. Yazı tipleri Google Fonts üzerinden yüklenir; bağlantı yoksa sistem yazı tipleri kullanılır. Tarayıcı izin veriyorsa görünüm tercihleri, tamamlanan bölümler ve bölüm sorularının yanıtları yalnızca yerel tarayıcıda saklanır. Dil değiştiğinde uygulamadaki geçici değerler ve karışık test sıfırlanır.

## Geliştirici testleri

```sh
npm install --prefix .tests --no-save --no-package-lock --ignore-scripts linkedom@0.18.15
node --check rehber.js
node .tests/regression.mjs
```

Testler iki dilde bölüm sırasını, dil bağlantılarını, örnek hesapları, uç değerleri, eşitlikleri, aramayı, pusuladaki dokuz yolu ve soru anahtarlarını denetler. Gerçek cihazlardaki sayfa düzeni bu testlerin kapsamı dışındadır.

## Lisans

© 2026 Miraç Barış Usta. Tüm hakları saklıdır. Ayrıntılar için [LICENSE](LICENSE).
