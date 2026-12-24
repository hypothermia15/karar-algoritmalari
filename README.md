# Karar Algoritmaları · Decision Algorithms

Doç. Dr. Miraç Barış Usta · Günlük yaşam ve karar bilimi etkileşimli rehberi · An interactive decision-science guide for everyday life

[Canlı Rehber](https://miracbarisusta.com/karar-algoritmalari/) · [Türkçe](index.html) · [English](en.html) · [Tüm 31 Rehber](https://miracbarisusta.com/rehberler/)

## Önce algoritma, sonra literatür ve hayat örneği

Ana sayfadan bir yöntem seçin. Her bölüm dört net adımdan oluşur:

1. **Algoritma ve literatürdeki yeri** — Yöntemin hangi soruyu yanıtladığını, İngilizce adını, bilgisayar bilimi ve karar bilimi literatüründeki yerini (*Hayatımızdaki Algoritmalar* / *Algorithms to Live By* ve birincil kaynaklarla birlikte) ve geçerlilik sınırlarını okuyun. Formülleri isterseniz açın.
2. **Hayat örneği** — “Örneğe geç” ile yöntemin günlük yaşamdaki en bilinen, çarpıcı örneklerini (kiralık ev, restoran seçimi, hafta sonu işleri, gardırop, yanlış alarm, deneme sınavı, düğün oturma planı, yağmurda şemsiye, yazı-tura riski) izleyin. İsterseniz kısa konuşma örneğini de açabilirsiniz.
3. **Uygulama** — Hesaplayıcıda veya benzetimde bir koşulu değiştirin ve sonucun nasıl değiştiğine canlı olarak bakın.
4. **Sorular** — Günlük hayattan iki anlaşılır soruyu yanıtlayın ve gerekçelerini okuyun. Tüm bölümlerin 18 günlük yaşam sorusunu karışık sırayla da çözebilirsiniz.

Aynı bölüm ve adımda kalmak için üstteki **TR / EN** düğmelerini kullanın. Yöntem adlarını iki dilde de arayabilirsiniz. Karar Pusulası, iki soruyla bir yöntem önerir ve o yöntemin açıklamasını açmanızı sağlar.

## Dokuz bölüm · Nine sections

| # | Algoritma veya kavram | English name | Öne çıkan hayat örneği |
| --- | --- | --- | --- |
| 1 | En uygun zamanda durma | Optimal Stopping | Kiralık ev aramak (%37 kuralı) ve park yeri bulmak |
| 2 | Keşif ve mevcut bilgiden yararlanma | Exploration–Exploitation Trade-off | Yeni restoran mı, bildiğiniz favori yer mi? |
| 3 | İşleri sıralama | Scheduling | Hafta sonu işleri (10 dk fatura vs. 2 sa dolap) ve teslim tarihleri |
| 4 | Önbellekleme | Caching | Gardırop kuralı, Yukio Noguchi rafı ve insan belleği |
| 5 | Bayes güncellemesi | Bayesian Updating | Nadir olayda yanlış alarm (%90 doğruluk yanılgısı) ve bekleme süresi |
| 6 | Aşırı öğrenme ve erken durdurma | Overfitting and Early Stopping | Deneme sınavı şıklarını ezberlemek ve yeni günde sınamak |
| 7 | Benzetimli tavlama | Simulated Annealing | Düğün oturma planı ve yeni şehirde kahveci aramak |
| 8 | En büyük pişmanlığı azaltma ve çok ölçütlü karar analizi | Minimax Regret and Multi-Criteria Decision Analysis | Yağmurda şemsiye almak ve kiralık ev önceliklerini tartmak |
| 9 | Kelly ölçütü | Kelly Criterion | %60 avantajlı yazı-tura oyununda tek sepete koymamak |

Tüm senaryolar kurgusaldır ve kişisel veri toplanmaz. Rehber yalnızca genel eğitim amaçlıdır. Tanı, tedavi, acil değerlendirme, triyaj veya yatırım kararlarında kullanılmaz.

## English

Open `en.html` and choose a method. Each section first explains the algorithm in plain language, gives its English/Turkish name, and shows its place in the scientific literature (primary papers and *Algorithms to Live By*) before introducing vivid everyday examples. Select **Go to the example** to see the method in daily life, adjust inputs in the interactive exercise, and answer two approachable everyday questions with explanations. A mixed quiz covers all 18 questions.

Search for method names in either language. The **TR / EN** switch opens the same section and step in the other language. Changing languages reloads the exercise with its default values.

All cases are fictional and no personal data is collected. This guide is for education only. Do not use it to guide diagnosis, treatment, emergency assessment, triage or investment decisions.

## Çalıştırma

`index.html`, `en.html`, `rehber.css` ve `rehber.js` dosyalarını aynı dizinde tutun. İstediğiniz dildeki HTML dosyasını tarayıcıda açın. Derleme gerekmez.

Hesaplamalar tarayıcıda yapılır; uygulama harici JavaScript kütüphanesi kullanmaz ve çevrimdışı çalışabilen **PWA** (`sw.js`, `manifest.webmanifest`) olarak kurulabilir. **Açık · Sepya · Koyu** okuma temaları, yazdırma düzeni (`@media print`) ve `TR / EN` dil geçişi yerleşiktir. Yazı tipleri Google Fonts üzerinden yüklenir; bağlantı yoksa sistem yazı tipleri kullanılır. Tarayıcı izin veriyorsa görünüm tercihleri, tamamlanan bölümler ve bölüm sorularının yanıtları yalnızca yerel tarayıcıda saklanır. Dil değiştiğinde uygulamadaki geçici değerler ve karışık test sıfırlanır.

## Geliştirici testleri

```sh
npm install --prefix .tests --no-save --no-package-lock --ignore-scripts linkedom@0.18.15
node --check rehber.js
node .tests/regression.mjs
```

Testler iki dilde bölüm sırasını, literatür kutularını, dil bağlantılarını, örnek hesapları, uç değerleri, eşitlikleri, aramayı, pusuladaki dokuz yolu ve soru anahtarlarını denetler. Gerçek cihazlardaki sayfa düzeni bu testlerin kapsamı dışındadır.

## Lisans

© 2026 Miraç Barış Usta. Tüm hakları saklıdır. Ayrıntılar için [LICENSE](LICENSE).
