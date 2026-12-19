/* Karar Algoritmaları · Etkileşimli Rehber — Doç. Dr. Miraç Barış Usta
   Saf JavaScript, sıfır harici kütüphane, Netlify CSP (script-src 'self') ile tam uyumlu. */
(function () {
  "use strict";

  var kok = document.documentElement;
  kok.classList.add("js");

  var ANAHTAR = "karar-algoritmalari:v1";
  var TEMEL_BASLIK = document.title;

  function okuDurum() {
    try { return JSON.parse(localStorage.getItem(ANAHTAR) || "{}") || {}; }
    catch (e) { return {}; }
  }
  var durum = okuDurum();
  ["okundu", "test"].forEach(function (k) { durum[k] = durum[k] || {}; });
  function yazDurum() {
    try { localStorage.setItem(ANAHTAR, JSON.stringify(durum)); } catch (e) { /* özel pencere */ }
  }

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function kacis(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function katla(s) {
    return String(s).toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function trSayi(x, ondalik) {
    if (!isFinite(x)) return "—";
    var d = ondalik === undefined ? 1 : ondalik;
    return x.toLocaleString("tr-TR", { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function trYuzde(oran, ondalik) {
    if (!isFinite(oran)) return "—";
    return "%" + trSayi(oran * 100, ondalik === undefined ? 1 : ondalik);
  }
  function sinirla(v, mn, mx) { return Math.max(mn, Math.min(mx, v)); }
  function karistir(a) {
    var b = a.slice();
    for (var i = b.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = b[i]; b[i] = b[j]; b[j] = t;
    }
    return b;
  }

  /* Matematiksel örnekleme yardımcıları (Normal, Gamma, Beta) */
  function normalUret() {
    var u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }
  function gammaUret(sekil) {
    if (sekil < 1) {
      return gammaUret(sekil + 1) * Math.pow(Math.random(), 1 / sekil);
    }
    var d = sekil - 1 / 3;
    var c = 1 / Math.sqrt(9 * d);
    while (true) {
      var x, v;
      do {
        x = normalUret();
        v = 1 + c * x;
      } while (v <= 0);
      v = v * v * v;
      var u = Math.random();
      if (u < 1 - 0.0331 * x * x * x * x) return d * v;
      if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
    }
  }
  function betaUret(a, b) {
    var x = gammaUret(a);
    var y = gammaUret(b);
    return x / (x + y);
  }
  function ortanca(dizi) {
    if (!dizi.length) return 0;
    var s = dizi.slice().sort(function (a, b) { return a - b; });
    var m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }
  function ortalama(dizi) {
    if (!dizi.length) return 0;
    var t = 0;
    for (var i = 0; i < dizi.length; i++) t += dizi[i];
    return t / dizi.length;
  }

  /* ==================== TEMA & MOBİL MENÜ ==================== */
  var temaBtn = $("#tema-dugme");
  function koyuMu() {
    if (kok.dataset.theme === "dark") return true;
    if (kok.dataset.theme === "light") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function temaUygula(t) {
    if (t === "dark" || t === "light") kok.dataset.theme = t;
    else delete kok.dataset.theme;
    if (temaBtn) temaBtn.textContent = koyuMu() ? "Açık" : "Koyu";
  }
  if (durum.tema) temaUygula(durum.tema); else temaUygula(null);
  if (temaBtn) {
    temaBtn.addEventListener("click", function () {
      var yeni = koyuMu() ? "light" : "dark";
      durum.tema = yeni;
      yazDurum();
      temaUygula(yeni);
    });
  }

  /* Yazı boyutu (A− / A+) */
  var yaziSeviyeleri = ["kucuk", "normal", "buyuk", "cok-buyuk"];
  function yaziUygula(s) {
    if (s && s !== "normal" && yaziSeviyeleri.indexOf(s) !== -1) kok.dataset.yazi = s;
    else delete kok.dataset.yazi;
  }
  yaziUygula(durum.yazi || "normal");
  var yaziKuc = $("#yazi-kucult"), yaziBuy = $("#yazi-buyut");
  if (yaziKuc && yaziBuy) {
    function yaziDegistir(adim) {
      var simdi = durum.yazi || "normal";
      var idx = yaziSeviyeleri.indexOf(simdi);
      if (idx === -1) idx = 1;
      var yeni = yaziSeviyeleri[sinirla(idx + adim, 0, yaziSeviyeleri.length - 1)];
      durum.yazi = yeni;
      yazDurum();
      yaziUygula(yeni);
    }
    yaziKuc.addEventListener("click", function () { yaziDegistir(-1); });
    yaziBuy.addEventListener("click", function () { yaziDegistir(1); });
  }

  var menuBtn = $("#menu-dugme");
  function menuKapat() {
    document.body.classList.remove("menu-acik");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
  }
  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      var acik = document.body.classList.toggle("menu-acik");
      menuBtn.setAttribute("aria-expanded", acik ? "true" : "false");
    });
  }

  /* ==================== GÖRÜNÜM YÖNLENDİRİCİ ==================== */
  var gorunumler = $$(".view");
  var moduller = gorunumler.filter(function (v) { return !!$(".okundu", v); });
  var etkin = null;
  function vBaslik(v) { return v.getAttribute("data-baslik") || ""; }
  function vAdres(v) { return v.dataset.view === "giris" ? "#/" : "#/" + v.dataset.view; }

  /* Önceki / Sonraki bağlantıları */
  gorunumler.forEach(function (v, i) {
    var nav = $(".ileri-geri", v);
    if (!nav) return;
    var h = "";
    if (i > 0) h += '<a href="' + vAdres(gorunumler[i - 1]) + '"><span>← Önceki</span>' + kacis(vBaslik(gorunumler[i - 1])) + "</a>";
    if (i < gorunumler.length - 1) h += '<a href="' + vAdres(gorunumler[i + 1]) + '"><span>Sonraki →</span>' + kacis(vBaslik(gorunumler[i + 1])) + "</a>";
    nav.innerHTML = h;
  });

  var atifBalon = $("#atif-balon");
  function atifKapat() { if (atifBalon) atifBalon.hidden = true; }

  function goster(ad, alt, odakla) {
    var v = document.getElementById("v-" + ad) || document.getElementById("v-giris");
    ad = v.dataset.view;
    if (etkin !== v) {
      gorunumler.forEach(function (x) { x.classList.toggle("aktif", x === v); });
      etkin = v;
      $$(".yan a[data-nav]").forEach(function (a) {
        if (a.dataset.nav === ad) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      });
      document.title = (ad === "giris" ? "" : vBaslik(v) + " · ") + TEMEL_BASLIK;
      atifKapat();
      if (ad === "giris") ilerlemeGuncelle();
      if (ad === "test" && !$("#karisik-liste").children.length) karisikTestKur();
    }
    menuKapat();
    var hedef = alt ? document.getElementById(ad + "-" + alt) : null;
    if (hedef) {
      hedef.scrollIntoView({ block: "start" });
    } else {
      window.scrollTo(0, 0);
      if (odakla !== false) {
        var h = $("h1, h2", v);
        if (h) h.focus({ preventScroll: true });
      }
    }
  }

  var ilkAcilis = true;
  function rota() {
    var h = location.hash || "";
    var m = h.match(/^#\/([\w-]*)(?:\/([\w-]+))?$/);
    var odak = !ilkAcilis;
    ilkAcilis = false;
    if (!h || h === "#" || (m && !m[1])) return goster("giris", null, odak);
    if (m) return goster(m[1], m[2], odak);
    var el = document.getElementById(decodeURIComponent(h.slice(1)));
    var v = el && el.closest(".view");
    if (v) {
      goster(v.dataset.view, null, false);
      el.scrollIntoView({ block: "center" });
      el.classList.remove("parla");
      void el.offsetWidth;
      el.classList.add("parla");
    }
  }
  window.addEventListener("hashchange", rota);

  /* ==================== İLERLEME KAYDI ==================== */
  function ilerlemeGuncelle() {
    var tamam = 0;
    moduller.forEach(function (v) {
      var id = v.dataset.view;
      var ok = !!durum.okundu[id];
      if (ok) tamam++;
      var btn = $('.okundu[data-okundu="' + id + '"]');
      if (btn) {
        btn.setAttribute("aria-pressed", ok ? "true" : "false");
        btn.textContent = ok ? "✓ Kural tamamlandı" : "Bu kuralı tamamladım";
      }
      var navD = $('[data-durum-nav="' + id + '"]');
      if (navD) navD.textContent = ok ? "✓" : "";
      var kartD = $('[data-durum="' + id + '"]');
      if (kartD) kartD.textContent = ok ? "✓ Tamamlandı" : "";
    });
    var yanP = $("[data-ilerleme]");
    if (yanP) yanP.textContent = "Tamamlanan: " + tamam + " / " + moduller.length + " modül";

    var testSayisi = Object.keys(durum.test || {}).length;
    var ilKutu = $("#ilerlemem");
    var ilMetin = $("#ilerleme-metin");
    if (ilKutu && ilMetin) {
      if (tamam > 0 || testSayisi > 0) {
        ilKutu.hidden = false;
        ilMetin.textContent = tamam + " / " + moduller.length + " modül tamamlandı · " + testSayisi + " modül sorusu yanıtlandı. İlerleme yalnızca bu tarayıcıda saklanır.";
      } else {
        ilKutu.hidden = true;
      }
    }
  }

  $$(".okundu").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.dataset.okundu;
      durum.okundu[id] = !durum.okundu[id];
      yazDurum();
      ilerlemeGuncelle();
    });
  });

  var ilSif = $("#ilerleme-sifirla");
  if (ilSif) {
    ilSif.addEventListener("click", function () {
      durum.okundu = {};
      durum.test = {};
      yazDurum();
      $$(".test-madde").forEach(soruSifirla);
      moduller.forEach(function (v) { modulTestSkorGuncelle(v.dataset.view); });
      ilerlemeGuncelle();
    });
  }

  /* ==================== ATIF PENCERESİ ==================== */
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a.atif[data-k]");
    if (a) {
      e.preventDefault();
      var k = document.getElementById(a.dataset.k);
      if (!k || !atifBalon) return;
      atifBalon.innerHTML = '<button type="button" class="kapat" aria-label="Kapat">×</button>' +
        k.innerHTML + '<p style="margin-top:8px"><a href="#/' + "kaynakca" + '">Tüm kaynakçayı aç →</a></p>';
      atifBalon.hidden = false;
      var r = a.getBoundingClientRect();
      var bw = Math.min(440, window.innerWidth - 24);
      var sol = sinirla(r.left, 12, window.innerWidth - bw - 12);
      var ust = r.bottom + 8;
      if (ust + 160 > window.innerHeight) ust = Math.max(12, r.top - 150);
      atifBalon.style.left = sol + "px";
      atifBalon.style.top = ust + "px";
      $(".kapat", atifBalon).addEventListener("click", atifKapat);
      return;
    }
    if (atifBalon && !atifBalon.hidden && !e.target.closest("#atif-balon")) atifKapat();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { atifKapat(); menuKapat(); }
  });

  /* ==================== ARAMA ==================== */
  var araInput = $("#ara");
  var araSonuc = $("#ara-sonuc");
  var araIndeks = $$("[data-ara]").map(function (el) {
    var v = el.closest(".view");
    var ham = el.textContent.replace(/\s+/g, " ").trim();
    return { el: el, view: v, yer: v ? vBaslik(v) : "", ham: ham, kat: katla(ham) };
  });

  if (araInput && araSonuc) {
    araInput.addEventListener("input", function () {
      var q = araInput.value.trim();
      if (q.length < 2) { araSonuc.hidden = true; araSonuc.innerHTML = ""; return; }
      var qk = katla(q);
      var bulunan = [];
      for (var i = 0; i < araIndeks.length && bulunan.length < 10; i++) {
        var idx = araIndeks[i].kat.indexOf(qk);
        if (idx !== -1) bulunan.push({ item: araIndeks[i], idx: idx });
      }
      araSonuc.hidden = false;
      if (!bulunan.length) {
        araSonuc.innerHTML = '<p class="bos">Eşleşen sonuç bulunamadı.</p>';
        return;
      }
      araSonuc.innerHTML = "";
      bulunan.forEach(function (b) {
        var btn = document.createElement("button");
        btn.type = "button";
        var bas = Math.max(0, b.idx - 40);
        var parca = b.item.ham.slice(bas, bas + 135);
        btn.innerHTML = '<span class="yer">' + kacis(b.item.yer) + "</span>" +
          (bas > 0 ? "…" : "") + kacis(parca) + (bas + 135 < b.item.ham.length ? "…" : "");
        btn.addEventListener("click", function () {
          araSonuc.hidden = true;
          araInput.value = "";
          if (b.item.view) {
            location.hash = vAdres(b.item.view);
            goster(b.item.view.dataset.view, null, false);
            b.item.el.scrollIntoView({ block: "center" });
          }
        });
        araSonuc.appendChild(btn);
      });
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".ara")) araSonuc.hidden = true;
    });
  }

  /* ==================== MODÜL SORULARI & KARIŞIK TEST ==================== */
  function soruSifirla(m) {
    m.classList.remove("cevaplandi", "bildi", "bilemedi");
    $$("button[data-secenek]", m).forEach(function (b) {
      b.disabled = false;
      b.classList.remove("secenek-dogru", "secenek-yanlis");
    });
    var et = $(".sonuc-etiket", m);
    if (et) et.remove();
  }
  function soruUygula(m, secim) {
    var dogru = +m.dataset.dogru;
    var bildi = secim === dogru;
    m.classList.add("cevaplandi");
    m.classList.toggle("bildi", bildi);
    m.classList.toggle("bilemedi", !bildi);
    $$("button[data-secenek]", m).forEach(function (b) {
      var s = +b.dataset.secenek;
      b.disabled = true;
      b.classList.toggle("secenek-dogru", s === dogru);
      b.classList.toggle("secenek-yanlis", s === secim && !bildi);
    });
    var acik = $(".test-aciklama", m);
    if (acik && !$(".sonuc-etiket", acik)) {
      var et = document.createElement("span");
      et.className = "sonuc-etiket";
      et.textContent = bildi ? "✓ Doğru" : "✗ Yeniden düşünelim";
      acik.insertBefore(et, acik.firstChild);
    }
  }
  function modulTestSkorGuncelle(modId) {
    var sorular = $$('.test-madde[data-modul="' + modId + '"]');
    var yanitlanan = 0, dogru = 0;
    sorular.forEach(function (m) {
      var k = modId + ":" + m.dataset.no;
      if (durum.test[k] !== undefined) {
        yanitlanan++;
        if (durum.test[k] === +m.dataset.dogru) dogru++;
      }
    });
    var skorEl = $('[data-test-skor="' + modId + '"]');
    var sifEl = $('[data-test-sifirla="' + modId + '"]');
    if (skorEl) skorEl.textContent = yanitlanan ? ("Skor: " + dogru + " / " + sorular.length) : "";
    if (sifEl) sifEl.hidden = yanitlanan === 0;
  }

  $$(".test-madde[data-modul]").forEach(function (m) {
    var modId = m.dataset.modul;
    var k = modId + ":" + m.dataset.no;
    if (durum.test[k] !== undefined) soruUygula(m, durum.test[k]);
    $$("button[data-secenek]", m).forEach(function (b) {
      b.addEventListener("click", function () {
        var s = +b.dataset.secenek;
        durum.test[k] = s;
        yazDurum();
        soruUygula(m, s);
        modulTestSkorGuncelle(modId);
        ilerlemeGuncelle();
      });
    });
  });
  moduller.forEach(function (v) { modulTestSkorGuncelle(v.dataset.view); });

  $$("[data-test-sifirla]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var modId = btn.dataset.testSifirla;
      $$('.test-madde[data-modul="' + modId + '"]').forEach(function (m) {
        delete durum.test[modId + ":" + m.dataset.no];
        soruSifirla(m);
      });
      yazDurum();
      modulTestSkorGuncelle(modId);
      ilerlemeGuncelle();
    });
  });

  function karisikTestKur() {
    var liste = $("#karisik-liste");
    var skorEl = $("#karisik-skor");
    if (!liste) return;
    liste.innerHTML = "";
    var havuz = karistir($$(".test-madde[data-modul]"));
    var dSay = 0, cSay = 0;
    function gunc() {
      if (skorEl) skorEl.textContent = "Yanıtlanan: " + cSay + " / " + havuz.length + " · Doğru: " + dSay;
    }
    gunc();
    havuz.forEach(function (orig, idx) {
      var klon = orig.cloneNode(true);
      klon.removeAttribute("data-modul");
      soruSifirla(klon);
      var v = orig.closest(".view");
      var etiket = document.createElement("p");
      etiket.className = "kucuk mono";
      etiket.style.marginBottom = "6px";
      etiket.textContent = "Soru " + (idx + 1) + " · " + (v ? vBaslik(v) : "");
      klon.insertBefore(etiket, klon.firstChild);
      $$("button[data-secenek]", klon).forEach(function (b) {
        b.addEventListener("click", function () {
          var s = +b.dataset.secenek;
          cSay++;
          if (s === +klon.dataset.dogru) dSay++;
          soruUygula(klon, s);
          gunc();
        });
      });
      liste.appendChild(klon);
    });
  }
  var karYen = $("#karisik-yenile");
  if (karYen) karYen.addEventListener("click", karisikTestKur);

  /* ==================== KARAR PUSULASI ==================== */
  var pusulaKap = $("#pusula-kap");
  var pusulaAdimlari = [
    {
      soru: "Önünüzdeki ilişki, yaşam ya da klinik kararı en iyi hangisi tanımlar?",
      secenekler: [
        { baslik: "İnsanlar, uzmanlar ya da yöntemler sırayla karşıma çıkıyor", acik: "Eş/terapist seçimi, yeni sosyal çevreler, başa çıkma ya da tedavi yaklaşımları", sonraki: "sirali" },
        { baslik: "Klinik yüküm, aile önceliklerim veya zihinsel belleğim zorlanıyor", acik: "Poliklinik ve aile sıralaması, dikkat bölünmesi, yakın ilişki halkaları ve kılavuz belleği", sonraki: "zaman" },
        { baslik: "Belirsiz bir işaret, gürültülü belirti ya da tıkanmış bir döngü var", acik: "Tarama testi veya ilişkide yanlış alarm, aşırı yorumlama, konfor alanından çıkış", sonraki: "belirsizlik" },
        { baslik: "Aynı anda duran seçenekleri kıyaslıyor ya da enerji/güven paylaştırıyorum", acik: "Ortak tedavi kararı, büyük yaşam/ilişki dönemeçleri, duygusal enerji ve tükenmişlik dengesi", sonraki: "cerceve" }
      ]
    }
  ];
  var pusulaDallar = {
    sirali: {
      soru: "Seçimi bir kez mi yapacaksınız, yoksa haftalar/seanslar boyunca deneyerek mi ilerleyeceksiniz?",
      secenekler: [
        { baslik: "Tek seferlik seçim (pas geçtiğim kişiye/adaya dönmek zor)", acik: "Eş/partner arayışı, psikoterapist ya da klinik ekip üyesi seçimi", modul: "modul-1", ad: "1. Optimum Durdurma (%37 Kuralı)" },
        { baslik: "Tekrarlı seçim (deneyip öğrenerek iyi gelende derinleşeceğim)", acik: "Sosyal çevre ve yakın ilişkiler, klinik başa çıkma yöntemleri, uyarlamalı protokoller", modul: "modul-2", ad: "2. Keşfet / Sömür (Çok Kollu Haydut)" }
      ]
    },
    zaman: {
      soru: "Asıl zorluk zaman/öncelik sıralaması mı, yoksa yakın bellekte neyi tutmak mı?",
      secenekler: [
        { baslik: "Klinik ve aile önceliklerini sıralamak, bölünmeleri azaltmak", acik: "Poliklinik triyajı, aile/iş dengesi, kesintilerle eriyen odak", modul: "modul-3", ad: "3. Çizelgeleme (WSPT, EDD & Moore)" },
        { baslik: "Yakın çevre ve klinik bilgide neyi el altında/zihinde aktif tutmak", acik: "Yakın ilişki halkası, sık başvurulan tanı kılavuzları ve bellek düzeni", modul: "modul-4", ad: "4. Önbellekleme (LRU)" }
      ]
    },
    belirsizlik: {
      soru: "Hangi durumla karşı karşıyasınız?",
      secenekler: [
        { baslik: "Bir tarama testi veya ilişkideki soğuk davranış ne kadar anlamlı?", acik: "Yanlış pozitifler, taban oranı, terapi ve dostluk süresi tahminleri", modul: "modul-5", ad: "5. Bayes Güncellemesi" },
        { baslik: "Anlık iniş çıkışları ya da küçük örneklemi gereğinden fazla yorumluyorum", acik: "İlişkide gürültüyü kural sanma, küçük klinik veri setlerinde aşırı öğrenme", modul: "modul-6", ad: "6. Aşırı Öğrenme ve Erken Durdurma" },
        { baslik: "Alışılmış rutinim/ilişki döngüm fena değil ama daha iyi uyuma geçemiyorum", acik: "Konfor alanında (yerel tepede) sıkışma, kontrollü değişim adımları", modul: "modul-7", ad: "7. Rastgelelik ve Tavlama Benzetimi" }
      ]
    },
    cerceve: {
      soru: "Seçiminiz çok ölçütlü bir karar mı, yoksa tekrarlı duygusal enerji/zaman yatırımı mı?",
      secenekler: [
        { baslik: "Aynı anda duran 2–3 seçeneği önceliklere ve pişmanlığa göre kıyaslamak", acik: "Tedavi planı ortak kararı, şehir/ilişki dönüm noktası, aile görüşmesi stratejisi", modul: "modul-8", ad: "8. En Az Pişmanlık ve Çok Ölçütlü Karar" },
        { baslik: "Belirsiz bir ilişkiye, projeye ya da girişime enerjimin yüzde kaçını bağlamalı?", acik: "Güven ve zaman yatırımı, tükenmişlik (ruin) eşiği ve sürdürülebilir denge", modul: "modul-9", ad: "9. Oranlı Kaynak Dağılımı (Kelly Ölçütü)" }
      ]
    }
  };
  function pusulaCiz(dal) {
    if (!pusulaKap) return;
    var veri = dal ? pusulaDallar[dal] : pusulaAdimlari[0];
    var html = '<p class="ust-baslik">' + (dal ? "Adım 2 / 2" : "Adım 1 / 2") + "</p>" +
      '<h4 style="font-size:19px;margin-bottom:8px;">' + kacis(veri.soru) + "</h4>" +
      '<div class="pusula-secenek">';
    veri.secenekler.forEach(function (s, idx) {
      html += '<button type="button" class="pusula-kart" data-p-idx="' + idx + '">' +
        "<strong>" + kacis(s.baslik) + "</strong><span>" + kacis(s.acik) + "</span></button>";
    });
    html += "</div>";
    if (dal) html += '<div class="dugme-satir"><button type="button" class="dugme dugme-ikincil dugme-kucuk" id="pusula-geri">← Başa dön</button></div>';
    pusulaKap.innerHTML = html;
    $$(".pusula-kart", pusulaKap).forEach(function (b) {
      b.addEventListener("click", function () {
        var sec = veri.secenekler[+b.dataset.pIdx];
        if (sec.sonraki) { pusulaCiz(sec.sonraki); return; }
        pusulaKap.innerHTML = '<p class="ust-baslik">Önerilen Modül</p>' +
          '<h4 style="font-size:21px;margin-bottom:8px;">' + kacis(sec.ad) + "</h4>" +
          '<p class="karar-ozet">' + kacis(sec.acik) + " için en doğrudan hesaplayıcı ve simülasyon bu modülde yer alır.</p>" +
          '<div class="dugme-satir">' +
          '<a class="dugme dugme-vurgu" href="#/' + sec.modul + '">Modülü Aç →</a>' +
          '<button type="button" class="dugme dugme-ikincil" id="pusula-bastan">Yeni Karar Sor</button></div>';
        $("#pusula-bastan", pusulaKap).addEventListener("click", function () { pusulaCiz(null); });
      });
    });
    var geriBtn = $("#pusula-geri", pusulaKap);
    if (geriBtn) geriBtn.addEventListener("click", function () { pusulaCiz(null); });
  }
  pusulaCiz(null);

  /* ==================== MODÜL 1: OPTİMUM DURDURMA ==================== */
  (function () {
    var turEl = $("#m1-tur"), nEl = $("#m1-n"), geriEl = $("#m1-geri"), geriVal = $("#m1-geri-val");
    var esikEl = $("#m1-esik"), asimpEl = $("#m1-asimp"), olEl = $("#m1-olasilik"), rastEl = $("#m1-rastgele");
    var ozetEl = $("#m1-ozet"), svgKap = $("#m1-svg");

    function kesinBasari(N, r, p) {
      if (r <= 0) return 1 / N;
      var top = p;
      for (var k = r + 1; k <= N; k++) top += 1 / (k - 1);
      return (r / N) * top;
    }

    function hesaplaM1() {
      var N = sinirla(parseInt(nEl.value, 10) || 25, 3, 500);
      var p = (+geriEl.value || 0) / 100;
      var tur = turEl.value;
      geriVal.textContent = "%" + Math.round(p * 100);

      var enIyiR = 0, enIyiP = 1 / N;
      var dizi = [];
      for (var r = 0; r <= N; r++) {
        var prob = kesinBasari(N, r, p);
        dizi.push({ r: r, prob: prob });
        if (prob > enIyiP + 1e-12) { enIyiP = prob; enIyiR = r; }
      }
      var asimp = Math.exp(p - 1);
      var birimMap = { aday: "kişi", yil: "yıl", ay: "ay", gun: "gün" };
      var birim = birimMap[tur] || "kişi";
      var baslangic = Math.min(N, enIyiR + 1);

      esikEl.textContent = enIyiR + " " + birim;
      asimpEl.textContent = trYuzde(asimp, 1);
      olEl.textContent = trYuzde(enIyiP, 1);
      rastEl.textContent = trYuzde(1 / N, 1);

      if (enIyiR >= N) {
        ozetEl.innerHTML = "Geri dönme olasılığı çok yüksek olduğu için tüm <strong>" + N + " " + birim + "</strong> incelenip en iyisi geri çağrılmalıdır (beklenen başarı: <strong>" + trYuzde(enIyiP, 1) + "</strong>).";
      } else {
        ozetEl.innerHTML = "İlk <strong>" + enIyiR + " " + birim + "</strong> boyunca (" + trYuzde(enIyiR / N, 1) + ") seçim yapmadan yalnızca ölçüt belirleyin. <strong>" + baslangic + ". " + birim + "</strong> itibarıyla ilk dilimde gördüğünüz en iyiyi geçen <strong>ilk seçeneği</strong> alın. Bu kural en iyiyi bulma şansınızı rastgele seçime göre <strong>" + trSayi(enIyiP * N, 1) + " kat</strong> artırır.";
      }

      /* SVG Eşik vs Başarı Olasılığı */
      var W = 640, H = 200, padL = 44, padR = 16, padT = 18, padB = 30;
      var maxY = Math.max(0.45, Math.min(1.0, enIyiP * 1.18));
      var pts = dizi.map(function (d) {
        var x = padL + (d.r / N) * (W - padL - padR);
        var y = H - padB - (d.prob / maxY) * (H - padT - padB);
        return x.toFixed(1) + "," + y.toFixed(1);
      }).join(" ");
      var ox = padL + (enIyiR / N) * (W - padL - padR);
      var oy = H - padB - (enIyiP / maxY) * (H - padT - padB);
      var ry = H - padB - ((1 / N) / maxY) * (H - padT - padB);

      svgKap.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img">' +
        '<line class="svg-izgara" x1="' + padL + '" y1="' + (H - padB) + '" x2="' + (W - padR) + '" y2="' + (H - padB) + '"/>' +
        '<line class="svg-izgara" x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (H - padB) + '"/>' +
        '<line x1="' + padL + '" y1="' + ry.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + ry.toFixed(1) + '" stroke="var(--soluk)" stroke-dasharray="4 4" stroke-width="1.2"/>' +
        '<text class="svg-etiket" x="' + (W - padR - 4) + '" y="' + (ry - 5).toFixed(1) + '" text-anchor="end">Rastgele (' + trYuzde(1 / N, 1) + ")</text>" +
        '<polyline fill="none" stroke="var(--vurgu)" stroke-width="2.5" points="' + pts + '"/>' +
        '<line x1="' + ox.toFixed(1) + '" y1="' + oy.toFixed(1) + '" x2="' + ox.toFixed(1) + '" y2="' + (H - padB) + '" stroke="var(--camgobegi)" stroke-dasharray="3 3" stroke-width="1.5"/>' +
        '<circle cx="' + ox.toFixed(1) + '" cy="' + oy.toFixed(1) + '" r="5.5" fill="var(--camgobegi)"/>' +
        '<text class="svg-deger" x="' + sinirla(ox + 8, padL + 4, W - 165).toFixed(1) + '" y="' + Math.max(padT + 12, oy - 8).toFixed(1) + '">En iyi eşik: ' + enIyiR + " (" + trYuzde(enIyiP, 1) + ")</text>" +
        '<text class="svg-etiket" x="' + padL + '" y="' + (H - 8) + '">0</text>' +
        '<text class="svg-etiket" x="' + ((padL + W - padR) / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">Önce yalnızca izlenecek sayı (' + birim + ")</text>" +
        '<text class="svg-etiket" x="' + (W - padR) + '" y="' + (H - 8) + '" text-anchor="end">' + N + "</text>" +
        '<text class="svg-etiket" x="' + (padL - 6) + '" y="' + (padT + 4) + '" text-anchor="end">' + trYuzde(maxY, 0) + "</text>" +
        '<text class="svg-etiket" x="' + (padL - 6) + '" y="' + (H - padB) + '" text-anchor="end">%0</text>' +
        "</svg>";
    }

    [turEl, nEl, geriEl].forEach(function (el) { el.addEventListener("input", hesaplaM1); });
    $$("[data-m1-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var p = btn.dataset.m1Preset.split("|");
        nEl.value = p[0]; turEl.value = p[1]; geriEl.value = p[2];
        $$("[data-m1-preset]").forEach(function (b) { b.classList.toggle("secili", b === btn); });
        hesaplaM1();
      });
    });
    hesaplaM1();

    /* 15 Kapalı Kutu Oyunu + 1.000 Monte Carlo */
    var KUTU_N = 15, ESIK_15 = 5;
    var puanlar = [], sira = 0, bitti = false, secilen = -1, simdiyeEnIyi = -1;
    var kutularKap = $("#m1-kutular"), durumEl = $("#m1-durum");
    var secBtn = $("#m1-sec-btn"), gecBtn = $("#m1-gec-btn"), yeniBtn = $("#m1-yeni-btn"), mcBtn = $("#m1-mc-btn");
    var oyunSonuc = $("#m1-oyun-sonuc"), mcSonuc = $("#m1-mc-sonuc"), mcSvg = $("#m1-mc-svg");

    function yeniKutuOyunu() {
      var havuz = [];
      for (var i = 1; i <= 100; i++) havuz.push(i);
      puanlar = karistir(havuz).slice(0, KUTU_N);
      sira = 0; bitti = false; secilen = -1; simdiyeEnIyi = puanlar[0];
      oyunSonuc.hidden = true;
      kutulariCiz();
    }
    function kutulariCiz() {
      var enIyiPuan = Math.max.apply(null, puanlar);
      var enIyiIdx = puanlar.indexOf(enIyiPuan);
      kutularKap.innerHTML = "";
      for (var i = 0; i < KUTU_N; i++) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "kutu-kart";
        if (i < ESIK_15) btn.classList.add("esik-icinde");
        var gorunur = bitti || i <= sira;
        if (gorunur) btn.classList.add("acik");
        if (!bitti && i === sira) btn.classList.add("siradaki");
        if (bitti && i === secilen) btn.classList.add("secilen");
        if (bitti && i === enIyiIdx) btn.classList.add("en-iyi");
        btn.disabled = true;
        btn.innerHTML = '<span class="k-no">Görüşme ' + (i + 1) + "</span>" +
          '<span class="k-puan">' + (gorunur ? puanlar[i] : "?") + "</span>";
        kutularKap.appendChild(btn);
      }
      if (!bitti) {
        var kiyas = puanlar[sira] >= simdiyeEnIyi ? "Şimdiye kadarki en yüksek uyum puanı!" : ("Önceki en yüksek uyum: " + simdiyeEnIyi);
        durumEl.innerHTML = "<strong>Görüşme " + (sira + 1) + " / " + KUTU_N + "</strong> tamamlandı → Uyum puanı: <strong>" + puanlar[sira] + "</strong>. " + kiyas + (sira === KUTU_N - 1 ? " (Son görüşme — karar vermek zorundasınız.)" : "");
        secBtn.disabled = false;
        gecBtn.disabled = sira >= KUTU_N - 1;
      } else {
        secBtn.disabled = true;
        gecBtn.disabled = true;
        var siralama = puanlar.slice().sort(function (a, b) { return b - a; }).indexOf(puanlar[secilen]) + 1;
        /* %37 stratejisi bu aynı dizide ne yapardı? */
        var ref = Math.max.apply(null, puanlar.slice(0, ESIK_15));
        var kuralIdx = KUTU_N - 1;
        for (var j = ESIK_15; j < KUTU_N; j++) { if (puanlar[j] > ref) { kuralIdx = j; break; } }
        oyunSonuc.hidden = false;
        oyunSonuc.innerHTML = (secilen === enIyiIdx
          ? "<strong>Tebrikler! En yüksek uyumlu kişiyi (" + enIyiPuan + " puan) yakaladınız.</strong> "
          : "Seçiminiz: <strong>" + puanlar[secilen] + " uyum puanı</strong> (15 kişi içinde " + siralama + ". en iyi; en yüksek uyum <strong>" + enIyiPuan + "</strong> ile Görüşme " + (enIyiIdx + 1) + " idi). ") +
          "Aynı sırada %37 kuralı (ilk 5 görüşme keşif) <strong>Görüşme " + (kuralIdx + 1) + " (" + puanlar[kuralIdx] + " puan)</strong> seçerdi.";
      }
    }

    secBtn.addEventListener("click", function () {
      if (bitti) return;
      secilen = sira; bitti = true;
      kutulariCiz();
    });
    gecBtn.addEventListener("click", function () {
      if (bitti || sira >= KUTU_N - 1) return;
      sira++;
      if (puanlar[sira] > simdiyeEnIyi) simdiyeEnIyi = puanlar[sira];
      kutulariCiz();
    });
    yeniBtn.addEventListener("click", yeniKutuOyunu);

    mcBtn.addEventListener("click", function () {
      var D = 1000, kuralEnIyi = 0, rastEnIyi = 0, kuralIlk3 = 0, rastIlk3 = 0;
      for (var t = 0; t < D; t++) {
        var d = [];
        for (var i = 0; i < KUTU_N; i++) d.push(Math.random());
        var sirali = d.slice().sort(function (a, b) { return b - a; });
        var mx = sirali[0], ucuncu = sirali[2];
        var ref = Math.max.apply(null, d.slice(0, ESIK_15));
        var sec = d[KUTU_N - 1];
        for (var j = ESIK_15; j < KUTU_N; j++) { if (d[j] > ref) { sec = d[j]; break; } }
        var rast = d[Math.floor(Math.random() * KUTU_N)];
        if (sec === mx) kuralEnIyi++;
        if (rast === mx) rastEnIyi++;
        if (sec >= ucuncu) kuralIlk3++;
        if (rast >= ucuncu) rastIlk3++;
      }
      var kOran = kuralEnIyi / D, rOran = rastEnIyi / D;
      mcSonuc.hidden = false;
      mcSonuc.innerHTML = "<strong>1.000 Monte Carlo denemesi (N = 15 görüşme):</strong> Optimum durdurma (ilk 5 görüşme keşif) en uyumlu adayı <strong>" + trYuzde(kOran, 1) + "</strong> (ilk 3’ten birini " + trYuzde(kuralIlk3 / D, 1) + ") yakaladı; rastgele seçim yalnızca <strong>" + trYuzde(rOran, 1) + "</strong> (kuramsal %6,7; ilk 3’ten biri " + trYuzde(rastIlk3 / D, 1) + ") oranında bulabildi.";

      var W = 560, H = 128;
      var barlar = [
        { ad: "Optimum Durdurma (En İyi)", v: kOran, renk: "var(--vurgu)" },
        { ad: "Rastgele Seçim (En İyi)", v: rOran, renk: "var(--soluk)" },
        { ad: "Optimum Durdurma (İlk 3)", v: kuralIlk3 / D, renk: "var(--camgobegi)" }
      ];
      var svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img">';
      barlar.forEach(function (b, idx) {
        var y = 14 + idx * 36;
        var bw = Math.max(4, b.v * 300);
        svg += '<text class="svg-etiket" x="8" y="' + (y + 16) + '">' + b.ad + "</text>" +
          '<rect x="195" y="' + y + '" width="' + bw.toFixed(1) + '" height="22" rx="5" fill="' + b.renk + '"/>' +
          '<text class="svg-deger" x="' + (203 + bw).toFixed(1) + '" y="' + (y + 16) + '">' + trYuzde(b.v, 1) + "</text>";
      });
      svg += "</svg>";
      mcSvg.hidden = false;
      mcSvg.innerHTML = svg;
    });

    yeniKutuOyunu();
  })();

  /* ==================== MODÜL 2: KEŞFET / SÖMÜR ==================== */
  (function () {
    var kEl = $("#m2-k"), tEl = $("#m2-t"), cEl = $("#m2-c"), cVal = $("#m2-c-val");
    var ktEl = $("#m2-kesif-tur"), koEl = $("#m2-kesif-oran"), fazaEl = $("#m2-faza"), ozEl = $("#m2-ozet"), svgKap = $("#m2-svg");

    function hesaplaM2() {
      var K = sinirla(parseInt(kEl.value, 10) || 4, 2, 12);
      var T = sinirla(parseInt(tEl.value, 10) || 30, 8, 365);
      var c = +cEl.value || 1.4;
      cVal.textContent = trSayi(c, 1);

      var oran = T / K;
      var ilkKesif = Math.min(T, Math.max(K, Math.round(K * (1 + Math.log(Math.max(2, T / K))))));
      var faza = oran < 4 ? "Ağırlıklı Sömür" : (oran < 12 ? "Dengeli Keşif–Sömür" : "Geniş Keşif Ufku");

      ktEl.textContent = ilkKesif + " tur (" + trYuzde(ilkKesif / T, 0) + ")";
      koEl.textContent = trSayi(oran, 1) + " tur / seçenek";
      fazaEl.textContent = faza;
      ozEl.innerHTML = "<strong>" + K + " seçenek</strong> ve <strong>" + T + " haftalık/seanslık</strong> bir dönemde önce her seçeneği en az bir kez tanıyın (ilk " + K + " tur). Önünüzdeki süre ne kadar uzunsa başlangıçta yeni seçenekleri denemek o kadar değerlidir; süre azaldıkça en iyi sonucu veren seçenekte derinleşmek öne çıkar.";

      var W = 640, H = 185, padL = 44, padR = 16, padT = 18, padB = 30;
      var maxN = Math.min(40, Math.max(10, Math.round(T / 2)));
      var pts = [], maxB = c * Math.sqrt(Math.log(T));
      for (var n = 1; n <= maxN; n++) {
        var bonus = c * Math.sqrt(Math.log(T) / n);
        var x = padL + ((n - 1) / (maxN - 1)) * (W - padL - padR);
        var y = H - padB - (bonus / (maxB * 1.1)) * (H - padT - padB);
        pts.push(x.toFixed(1) + "," + y.toFixed(1));
      }
      svgKap.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img">' +
        '<line class="svg-izgara" x1="' + padL + '" y1="' + (H - padB) + '" x2="' + (W - padR) + '" y2="' + (H - padB) + '"/>' +
        '<line class="svg-izgara" x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (H - padB) + '"/>' +
        '<polyline fill="none" stroke="var(--vurgu)" stroke-width="2.5" points="' + pts.join(" ") + '"/>' +
        '<text class="svg-etiket" x="' + padL + '" y="' + (H - 8) + '">n=1</text>' +
        '<text class="svg-etiket" x="' + ((padL + W - padR) / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">Bir seçeneğin denenme sayısı (nᵢ) — T=' + T + "</text>" +
        '<text class="svg-etiket" x="' + (W - padR) + '" y="' + (H - 8) + '" text-anchor="end">n=' + maxN + "</text>" +
        '<text class="svg-etiket" x="' + (padL - 6) + '" y="' + (padT + 6) + '" text-anchor="end">+' + trSayi(maxB, 2) + "</text>" +
        '<text class="svg-etiket" x="' + (padL - 6) + '" y="' + (H - padB) + '" text-anchor="end">0</text>' +
        "</svg>";
    }
    [kEl, tEl, cEl].forEach(function (el) { el.addEventListener("input", hesaplaM2); });
    $$("[data-m2-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var p = btn.dataset.m2Preset.split("|");
        kEl.value = p[0]; tEl.value = p[1]; cEl.value = p[2];
        hesaplaM2();
      });
    });
    hesaplaM2();

    /* 30 Haftalık Sosyal Çevre veya Klinik Müdahale Haydut Oyunu + 500 Monte Carlo */
    var TUR_MAX = 30;
    var temalar = {
      iliski: {
        adlar: ["Yeni Tanışıklıklar", "Eski Dost Grubu", "Ortak İlgi Kulübü", "Bire Bir Sohbet"],
        acik: "Dört farklı sosyal ortamın size iyi gelme (duygusal doyum) olasılıkları başlangıçta gizli. 30 hafta boyunca en yüksek toplam iyilik hâlini toplayın; ardından aynı gizli olasılıklarla 500 Monte Carlo denemesi çalıştırıp sezginizi <strong>Rastgele</strong>, <strong>ε-Açgözlü</strong>, <strong>UCB1</strong> ve <strong>Thompson Örneklemesi</strong> ile kıyaslayın."
      },
      klinik: {
        adlar: ["Nefes & Gevşeme", "Davranışsal Aktivasyon", "Bilişsel Çerçeveleme", "Aile İletişim Ödevi"],
        acik: "Kurgusal bir danışan izleminde dört başa çıkma tekniğinin olumlu yanıt verme olasılıkları başlangıçta gizli. 30 seans/hafta boyunca en yüksek toplam iyilik hâline ulaşın ve uyarlamalı klinik algoritmalarla (Thompson Örneklemesi, UCB1) kıyaslayın."
      }
    };
    var aktifTema = "iliski";
    var adlar = temalar.iliski.adlar;
    var gercekP = [], deneme = [], basari = [], kalan = TUR_MAX, toplam = 0, sonIdx = -1, sonKaz = null;
    var kollarKap = $("#m2-kollar"), turEl = $("#m2-tur-sayac"), puanEl = $("#m2-toplam-puan");
    var oyunSon = $("#m2-oyun-sonuc"), mcSon = $("#m2-mc-sonuc"), mcSvg = $("#m2-mc-svg"), temaAcikEl = $("#m2-tema-acik");

    $$("[data-m2-tema]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        aktifTema = btn.dataset.m2Tema;
        adlar = temalar[aktifTema].adlar;
        if (temaAcikEl) temaAcikEl.innerHTML = temalar[aktifTema].acik;
        $$("[data-m2-tema]").forEach(function (b) { b.classList.toggle("secili", b === btn); });
        yeniHaydut();
      });
    });

    function yeniHaydut() {
      gercekP = karistir([0.25, 0.42, 0.58, 0.78]);
      deneme = [0, 0, 0, 0]; basari = [0, 0, 0, 0];
      kalan = TUR_MAX; toplam = 0; sonIdx = -1; sonKaz = null;
      oyunSon.hidden = true; mcSon.hidden = true; mcSvg.hidden = true;
      haydutCiz();
    }
    function haydutCiz() {
      turEl.textContent = kalan + " / " + TUR_MAX;
      puanEl.textContent = toplam + " / " + (TUR_MAX - kalan);
      var enIyiIdx = gercekP.indexOf(Math.max.apply(null, gercekP));
      kollarKap.innerHTML = "";
      for (var i = 0; i < 4; i++) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "haydut-kol";
        if (kalan > 0 && i === sonIdx) btn.classList.add(sonKaz ? "kazandi" : "kaybetti");
        if (kalan === 0 && i === enIyiIdx) btn.classList.add("en-iyi-kol");
        btn.disabled = kalan <= 0;
        var gozOran = deneme[i] ? trYuzde(basari[i] / deneme[i], 0) : "—";
        btn.innerHTML = '<span class="h-ad">' + adlar[i] + "</span>" +
          '<span class="h-oran">' + gozOran + "</span>" +
          '<span class="h-deneme">' + basari[i] + " / " + deneme[i] + " deneme</span>" +
          (kalan === 0 ? '<span class="kucuk mono">Gerçek: ' + trYuzde(gercekP[i], 0) + "</span>" : "");
        (function (idx) {
          btn.addEventListener("click", function () {
            if (kalan <= 0) return;
            var kaz = Math.random() < gercekP[idx] ? 1 : 0;
            deneme[idx]++; basari[idx] += kaz; toplam += kaz; kalan--;
            sonIdx = idx; sonKaz = !!kaz;
            haydutCiz();
            if (kalan === 0) {
              var enIyiBek = Math.max.apply(null, gercekP) * TUR_MAX;
              oyunSon.hidden = false;
              oyunSon.innerHTML = "<strong>30 tur tamamlandı!</strong> Toplam ödülünüz: <strong>" + toplam + "</strong> (en iyi seçeneği baştan bilen kahinin ortalaması: " + trSayi(enIyiBek, 1) + "). En iyi seçenek <strong>" + adlar[gercekP.indexOf(Math.max.apply(null, gercekP))] + " (%78)</strong> idi. Şimdi 500 Monte Carlo çalıştırarak algoritmalarla kıyaslayın.";
            }
          });
        })(i);
        kollarKap.appendChild(btn);
      }
    }

    function haydutSimuleEt(politika, probs, T) {
      var n = [0, 0, 0, 0], s = [0, 0, 0, 0], top = 0;
      for (var t = 1; t <= T; t++) {
        var kol = 0;
        if (politika === "rastgele") {
          kol = Math.floor(Math.random() * 4);
        } else if (politika === "eps") {
          if (Math.random() < 0.15) kol = Math.floor(Math.random() * 4);
          else {
            var best = -1;
            for (var i = 0; i < 4; i++) {
              var m = n[i] ? s[i] / n[i] : 0.5;
              if (m > best) { best = m; kol = i; }
            }
          }
        } else if (politika === "ucb") {
          var bos = n.indexOf(0);
          if (bos !== -1) kol = bos;
          else {
            var bestU = -1;
            for (var j = 0; j < 4; j++) {
              var u = (s[j] / n[j]) + Math.sqrt((2 * Math.log(t)) / n[j]);
              if (u > bestU) { bestU = u; kol = j; }
            }
          }
        } else if (politika === "thompson") {
          var bestT = -1;
          for (var k = 0; k < 4; k++) {
            var ornek = betaUret(s[k] + 1, (n[k] - s[k]) + 1);
            if (ornek > bestT) { bestT = ornek; kol = k; }
          }
        }
        var r = Math.random() < probs[kol] ? 1 : 0;
        n[kol]++; s[kol] += r; top += r;
      }
      return top;
    }

    $("#m2-yeni-btn").addEventListener("click", yeniHaydut);
    $("#m2-mc-btn").addEventListener("click", function () {
      var D = 500, pols = [
        { k: "thompson", ad: "Thompson (Uyarlamalı)", renk: "var(--camgobegi)" },
        { k: "ucb", ad: "UCB1 (İyimser Keşif)", renk: "var(--vurgu)" },
        { k: "eps", ad: "%15 Yeni Dene", renk: "var(--mor)" },
        { k: "rastgele", ad: "Rastgele Seçim", renk: "var(--soluk)" }
      ];
      var sonuclar = pols.map(function (p) {
        var t = 0;
        for (var i = 0; i < D; i++) t += haydutSimuleEt(p.k, gercekP, TUR_MAX);
        return { ad: p.ad, ort: t / D, renk: p.renk };
      });
      var thOrt = sonuclar[0].ort, rastOrt = sonuclar[3].ort;
      var kahin = Math.max.apply(null, gercekP) * TUR_MAX;
      if (kalan === 0) sonuclar.unshift({ ad: "Sizin Skorunuz (1 oyun)", ort: toplam, renk: "var(--turuncu)" });
      sonuclar.push({ ad: "En İyiyi Baştan Bilen (%78)", ort: kahin, renk: "var(--yesil)" });

      mcSon.hidden = false;
      mcSon.innerHTML = "<strong>500 denemenin ortalaması (30 hafta):</strong> Uyarlamalı keşif (Thompson) ortalama <strong>" + trSayi(thOrt, 1) + " iyi hafta</strong> yakalarken, rastgele seçim yalnızca <strong>" + trSayi(rastOrt, 1) + "</strong> haftada kaldı (fark: +" + trSayi(thOrt - rastOrt, 1) + " iyi hafta).";
      var W = 580, H = 20 + sonuclar.length * 34;
      var svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img">';
      sonuclar.forEach(function (s, idx) {
        var y = 12 + idx * 34;
        var bw = Math.max(4, (s.ort / TUR_MAX) * 310);
        svg += '<text class="svg-etiket" x="8" y="' + (y + 16) + '">' + s.ad + "</text>" +
          '<rect x="195" y="' + y + '" width="' + bw.toFixed(1) + '" height="22" rx="5" fill="' + s.renk + '"/>' +
          '<text class="svg-deger" x="' + (203 + bw).toFixed(1) + '" y="' + (y + 16) + '">' + trSayi(s.ort, 1) + " / 30</text>";
      });
      svg += "</svg>";
      mcSvg.hidden = false;
      mcSvg.innerHTML = svg;
    });

    yeniHaydut();
  })();

  /* ==================== MODÜL 3: ÇİZELGELEME ==================== */
  (function () {
    var sablonlar = {
      poliklinik: [
        { ad: "Acil intihar riski değerlendirmesi", p: 1, w: 10, d: 2 },
        { ad: "Aile geri bildirim görüşmesi", p: 2, w: 8, d: 4 },
        { ad: "Sağlık kurulu raporu", p: 2, w: 7, d: 5 },
        { ad: "Asistan vaka süpervizyonu", p: 3, w: 9, d: 7 },
        { ad: "Epikriz arşiv tamamlama", p: 4, w: 4, d: 9 }
      ],
      iliski: [
        { ad: "Eşle ertelenmiş zor konuşma", p: 1.5, w: 10, d: 3 },
        { ad: "Çocuğun okul / ödev saati", p: 2, w: 9, d: 4 },
        { ad: "Ebeveyn sağlık randevusu", p: 2, w: 8, d: 5 },
        { ad: "Acil iş / nöbet devri", p: 3, w: 7, d: 7 },
        { ad: "Haftalık ev düzeni ve dinlenme", p: 4, w: 5, d: 10 }
      ],
      akademik: [
        { ad: "Etik kurul revizyonu", p: 1, w: 8, d: 3 },
        { ad: "Hakem yanıtı düzeltmesi", p: 2, w: 9, d: 5 },
        { ad: "Asistan seminer hazırlığı", p: 3, w: 7, d: 6 },
        { ad: "Hasta izlem verisi analizi", p: 5, w: 8, d: 10 },
        { ad: "Makale tartışma bölümü", p: 6, w: 10, d: 14 }
      ]
    };
    var gorevler = sablonlar.poliklinik.map(function (x) { return Object.assign({}, x); });
    var tbody = $("#m3-tablo-body"), algoEl = $("#m3-algo"), metKap = $("#m3-metrikler"), ozEl = $("#m3-ozet"), ganttKap = $("#m3-gantt-svg");

    function degerlendir(sira) {
      var t = 0, topAgir = 0, geciken = 0, maxGec = 0;
      var bloklar = [];
      sira.forEach(function (g) {
        var bas = t;
        t += g.p;
        var gec = Math.max(0, t - g.d);
        if (gec > 0) geciken++;
        if (gec > maxGec) maxGec = gec;
        topAgir += g.w * t;
        bloklar.push({ ad: g.ad, bas: bas, bit: t, d: g.d, gec: gec, w: g.w, p: g.p });
      });
      return { bloklar: bloklar, topAgir: topAgir, geciken: geciken, maxGec: maxGec, topSure: t };
    }
    function mooreSirala(liste) {
      var edd = liste.slice().sort(function (a, b) { return a.d - b.d || a.p - b.p; });
      var zamaninda = [], ertelenen = [], t = 0;
      edd.forEach(function (g) {
        zamaninda.push(g);
        t += g.p;
        if (t > g.d) {
          var maxIdx = 0;
          for (var i = 1; i < zamaninda.length; i++) {
            if (zamaninda[i].p > zamaninda[maxIdx].p) maxIdx = i;
          }
          var cikan = zamaninda.splice(maxIdx, 1)[0];
          t -= cikan.p;
          ertelenen.push(cikan);
        }
      });
      return zamaninda.concat(ertelenen);
    }

    function tabloCiz() {
      tbody.innerHTML = "";
      gorevler.forEach(function (g, idx) {
        var tr = document.createElement("tr");
        tr.innerHTML = '<td><input type="text" value="' + kacis(g.ad) + '" data-alan="ad"></td>' +
          '<td><input type="number" min="0.5" max="40" step="0.5" value="' + g.p + '" data-alan="p"></td>' +
          '<td><input type="number" min="1" max="10" step="1" value="' + g.w + '" data-alan="w"></td>' +
          '<td><input type="number" min="1" max="100" step="0.5" value="' + g.d + '" data-alan="d"></td>' +
          '<td><button type="button" class="sil-btn" aria-label="Görevi sil">×</button></td>';
        $$("input", tr).forEach(function (inp) {
          inp.addEventListener("input", function () {
            var a = inp.dataset.alan;
            gorevler[idx][a] = a === "ad" ? inp.value : Math.max(0.5, +inp.value || 1);
            cizelgeHesapla();
          });
        });
        $(".sil-btn", tr).addEventListener("click", function () {
          if (gorevler.length <= 2) return;
          gorevler.splice(idx, 1);
          tabloCiz();
          cizelgeHesapla();
        });
        tbody.appendChild(tr);
      });
    }

    function cizelgeHesapla() {
      var list = gorevler.map(function (g) { return Object.assign({}, g); });
      var siralar = {
        wspt: list.slice().sort(function (a, b) { return (b.w / b.p) - (a.w / a.p); }),
        edd: list.slice().sort(function (a, b) { return a.d - b.d || a.p - b.p; }),
        moore: mooreSirala(list),
        girilen: list
      };
      var son = {
        wspt: degerlendir(siralar.wspt),
        edd: degerlendir(siralar.edd),
        moore: degerlendir(siralar.moore),
        girilen: degerlendir(siralar.girilen)
      };
      var secilen = algoEl.value;
      var kartBilgi = [
        { k: "wspt", ad: "Önem / Süre (Smith)", vur: "Yük: " + trSayi(son.wspt.topAgir, 0), alt: son.wspt.geciken + " geciken · en çok +" + trSayi(son.wspt.maxGec, 1) + " sa" },
        { k: "edd", ad: "Teslim Sırası (EDD)", vur: "Max gecikme: " + trSayi(son.edd.maxGec, 1) + " sa", alt: son.edd.geciken + " geciken · yük: " + trSayi(son.edd.topAgir, 0) },
        { k: "moore", ad: "En Çok İş (Moore)", vur: (list.length - son.moore.geciken) + " / " + list.length + " zamanında", alt: son.moore.geciken + " geciken · yük: " + trSayi(son.moore.topAgir, 0) },
        { k: "girilen", ad: "Girilen Sıra", vur: "Yük: " + trSayi(son.girilen.topAgir, 0), alt: son.girilen.geciken + " geciken · en çok +" + trSayi(son.girilen.maxGec, 1) + " sa" }
      ];
      metKap.innerHTML = kartBilgi.map(function (k) {
        return '<div class="metrik' + (k.k === secilen ? " vurgu" : "") + '"><span class="m-etiket">' + k.ad + '</span><span class="m-deger" style="font-size:17px">' + k.vur + '</span><span class="m-alt">' + k.alt + "</span></div>";
      }).join("");

      var aktif = son[secilen];
      ozEl.innerHTML = "<strong>Seçili sıralama (" + algoEl.options[algoEl.selectedIndex].text + "):</strong> " +
        aktif.bloklar.map(function (b, i) { return (i + 1) + ". " + kacis(b.ad) + (b.gec > 0 ? " (+" + trSayi(b.gec, 1) + " sa gecikme)" : " ✓"); }).join(" → ");

      /* Gantt SVG */
      var W = 640, satirH = 34, padL = 175, padR = 24, padT = 16, padB = 26;
      var H = padT + padB + aktif.bloklar.length * satirH;
      var maxT = Math.max(aktif.topSure, Math.max.apply(null, list.map(function (g) { return g.d; })));
      var xOf = function (t) { return padL + (t / maxT) * (W - padL - padR); };
      var svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img">';
      aktif.bloklar.forEach(function (b, idx) {
        var y = padT + idx * satirH;
        var x1 = xOf(b.bas), x2 = xOf(b.bit), xd = xOf(b.d);
        var renk = b.gec > 0 ? "var(--kirmizi)" : "var(--vurgu)";
        var adKisa = b.ad.length > 22 ? b.ad.slice(0, 21) + "…" : b.ad;
        svg += '<text class="svg-etiket" x="' + (padL - 8) + '" y="' + (y + 16) + '" text-anchor="end">' + kacis(adKisa) + "</text>" +
          '<rect x="' + x1.toFixed(1) + '" y="' + (y + 3) + '" width="' + Math.max(4, x2 - x1).toFixed(1) + '" height="20" rx="5" fill="' + renk + '" opacity="0.88"/>' +
          '<line x1="' + xd.toFixed(1) + '" y1="' + y + '" x2="' + xd.toFixed(1) + '" y2="' + (y + 26) + '" stroke="var(--camgobegi)" stroke-width="2" stroke-dasharray="2 2"/>' +
          '<text class="svg-etiket" x="' + (x2 + 4).toFixed(1) + '" y="' + (y + 16) + '">' + trSayi(b.bit, 1) + "s</text>";
      });
      svg += '<line class="svg-izgara" x1="' + padL + '" y1="' + (H - padB) + '" x2="' + (W - padR) + '" y2="' + (H - padB) + '"/>' +
        '<text class="svg-etiket" x="' + padL + '" y="' + (H - 8) + '">0 sa</text>' +
        '<text class="svg-etiket" x="' + ((padL + W - padR) / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">Kesikli yeşil çizgi = son teslim saati</text>' +
        '<text class="svg-etiket" x="' + (W - padR) + '" y="' + (H - 8) + '" text-anchor="end">' + trSayi(maxT, 1) + " sa</text></svg>";
      ganttKap.innerHTML = svg;
    }

    $("#m3-ekle-btn").addEventListener("click", function () {
      gorevler.push({ ad: "Yeni görev " + (gorevler.length + 1), p: 2, w: 5, d: 8 });
      tabloCiz(); cizelgeHesapla();
    });
    algoEl.addEventListener("change", cizelgeHesapla);
    $$("[data-m3-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        gorevler = sablonlar[btn.dataset.m3Preset].map(function (x) { return Object.assign({}, x); });
        $$("[data-m3-preset]").forEach(function (b) { b.classList.toggle("secili", b === btn); });
        tabloCiz(); cizelgeHesapla();
      });
    });
    tabloCiz(); cizelgeHesapla();

    /* Bağlam Değiştirme / Thrashing */
    var saatEl = $("#m3-saat"), malEl = $("#m3-gecis-maliyet"), bolEl = $("#m3-bolunme");
    var malVal = $("#m3-gecis-maliyet-val"), bolVal = $("#m3-bolunme-val");
    var verSa = $("#m3-verimli-saat"), kaySa = $("#m3-kayip-saat"), verYz = $("#m3-verim-yuzde"), thrOz = $("#m3-thrash-ozet"), thrSvg = $("#m3-thrash-svg");

    function hesaplaThrash() {
      var H = sinirla(+saatEl.value || 8, 2, 14);
      var c = +malEl.value || 12;
      var s = +bolEl.value || 0;
      malVal.textContent = c + " dk";
      bolVal.textContent = trSayi(s, 1) + " / sa";
      var kayipOran = Math.min(1, (s * c) / 60);
      var verimOran = 1 - kayipOran;
      var netH = H * verimOran, kayH = H * kayipOran;
      verSa.textContent = trSayi(netH, 1) + " sa";
      kaySa.textContent = trSayi(kayH, 1) + " sa";
      verYz.textContent = trYuzde(verimOran, 0);
      var esikS = 60 / c;
      thrOz.innerHTML = kayipOran >= 0.8
        ? "<strong>Dikkat erimesi bölgesindesiniz!</strong> Gününüzün <strong>" + trYuzde(kayipOran, 0) + "</strong> kadarı yalnızca kesintiler sonrası yeniden toparlanmaya gidiyor. Bildirimleri günde 2–3 sabit pencereye toplamak hem klinik veriminizi hem aileyle gerçek varlığınızı kurtarır."
        : "Saatte <strong>" + trSayi(s, 1) + "</strong> bölünme ile her kesinti " + c + " dk odak kaybettirdiğinde günün <strong>" + trSayi(kayH, 1) + " saati</strong> kaybolur. Saatte <strong>" + trSayi(esikS, 1) + "</strong> kesintinin üstünde gerçek odaklanma sıfırlanır.";

      var W = 640, h = 175, pL = 44, pR = 16, pT = 16, pB = 28;
      var pts = [];
      for (var k = 0; k <= 10; k += 0.5) {
        var v = Math.max(0, 1 - (k * c) / 60);
        var x = pL + (k / 10) * (W - pL - pR);
        var y = h - pB - v * (h - pT - pB);
        pts.push(x.toFixed(1) + "," + y.toFixed(1));
      }
      var cx = pL + (s / 10) * (W - pL - pR), cy = h - pB - verimOran * (h - pT - pB);
      thrSvg.innerHTML = '<svg viewBox="0 0 ' + W + " " + h + '" role="img">' +
        '<line class="svg-izgara" x1="' + pL + '" y1="' + (h - pB) + '" x2="' + (W - pR) + '" y2="' + (h - pB) + '"/>' +
        '<line class="svg-izgara" x1="' + pL + '" y1="' + pT + '" x2="' + pL + '" y2="' + (h - pB) + '"/>' +
        '<polyline fill="none" stroke="var(--turuncu)" stroke-width="2.5" points="' + pts.join(" ") + '"/>' +
        '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="5.5" fill="var(--vurgu)"/>' +
        '<text class="svg-deger" x="' + sinirla(cx + 8, pL + 4, W - 135).toFixed(1) + '" y="' + Math.max(pT + 12, cy - 8).toFixed(1) + '">' + trYuzde(verimOran, 0) + " verim</text>" +
        '<text class="svg-etiket" x="' + pL + '" y="' + (h - 7) + '">0</text>' +
        '<text class="svg-etiket" x="' + ((pL + W - pR) / 2).toFixed(1) + '" y="' + (h - 7) + '" text-anchor="middle">Saatlik görev / bildirim geçişi</text>' +
        '<text class="svg-etiket" x="' + (W - pR) + '" y="' + (h - 7) + '" text-anchor="end">10 / sa</text>' +
        '<text class="svg-etiket" x="' + (pL - 6) + '" y="' + (pT + 5) + '" text-anchor="end">%100</text>' +
        '<text class="svg-etiket" x="' + (pL - 6) + '" y="' + (h - pB) + '" text-anchor="end">%0</text></svg>';
    }
    [saatEl, malEl, bolEl].forEach(function (el) { el.addEventListener("input", hesaplaThrash); });
    hesaplaThrash();
  })();

  /* ==================== MODÜL 4: ÖNBELLEKLEME ==================== */
  (function () {
    var topEl = $("#m4-toplam"), kapEl = $("#m4-kapasite"), zipfEl = $("#m4-zipf"), zipfVal = $("#m4-zipf-val");
    var isabEl = $("#m4-isabet-oran"), ilkEl = $("#m4-ilk-yuzde"), ozEl = $("#m4-raf-ozet"), zipfSvg = $("#m4-zipf-svg");

    function hesaplaZipf() {
      var M = sinirla(parseInt(topEl.value, 10) || 60, 10, 500);
      var C = sinirla(parseInt(kapEl.value, 10) || 8, 1, M);
      var s = +zipfEl.value || 1.0;
      zipfVal.textContent = trSayi(s, 1);

      var kum = [], top = 0;
      for (var k = 1; k <= M; k++) { top += Math.pow(k, -s); kum.push(top); }
      var isabet = kum[C - 1] / top;
      ilkEl.textContent = trYuzde(C / M, 1);
      isabEl.textContent = trYuzde(isabet, 1);
      ozEl.innerHTML = "Toplam <strong>" + M + "</strong> kişi veya klinik başvuru kaynağının yalnızca <strong>" + C + " tanesini</strong> (" + trYuzde(C / M, 1) + ") yakın halkada / el altında tutmak, günlük temas ve başvuruların yaklaşık <strong>" + trYuzde(isabet, 1) + "</strong> kadarını anında karşılar.";

      var W = 640, H = 175, pL = 44, pR = 16, pT = 16, pB = 28;
      var pts = [];
      for (var i = 0; i < M; i++) {
        var x = pL + ((i + 1) / M) * (W - pL - pR);
        var y = H - pB - (kum[i] / top) * (H - pT - pB);
        pts.push(x.toFixed(1) + "," + y.toFixed(1));
      }
      var cx = pL + (C / M) * (W - pL - pR), cy = H - pB - isabet * (H - pT - pB);
      zipfSvg.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img">' +
        '<line class="svg-izgara" x1="' + pL + '" y1="' + (H - pB) + '" x2="' + (W - pR) + '" y2="' + (H - pB) + '"/>' +
        '<line class="svg-izgara" x1="' + pL + '" y1="' + pT + '" x2="' + pL + '" y2="' + (H - pB) + '"/>' +
        '<line x1="' + pL + '" y1="' + (H - pB) + '" x2="' + (W - pR) + '" y2="' + pT + '" stroke="var(--soluk)" stroke-dasharray="4 4" stroke-width="1"/>' +
        '<polyline fill="none" stroke="var(--camgobegi)" stroke-width="2.5" points="' + pts.join(" ") + '"/>' +
        '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="5.5" fill="var(--vurgu)"/>' +
        '<text class="svg-deger" x="' + sinirla(cx + 8, pL + 4, W - 140).toFixed(1) + '" y="' + Math.max(pT + 14, cy + 4).toFixed(1) + '">C=' + C + " → " + trYuzde(isabet, 0) + "</text>" +
        '<text class="svg-etiket" x="' + pL + '" y="' + (H - 7) + '">1</text>' +
        '<text class="svg-etiket" x="' + ((pL + W - pR) / 2).toFixed(1) + '" y="' + (H - 7) + '" text-anchor="middle">El altında tutulan öğe sayısı (C)</text>' +
        '<text class="svg-etiket" x="' + (W - pR) + '" y="' + (H - 7) + '" text-anchor="end">' + M + "</text></svg>";
    }
    [topEl, kapEl, zipfEl].forEach(function (el) { el.addEventListener("input", hesaplaZipf); });
    hesaplaZipf();

    /* 5 Algoritmalı Önbellek Yarışı */
    var senaryolar = {
      kilavuz: "DEHB, OSB, DEHB, KAYGI, DEHB, OSB, TİK, DEHB, DEHB, OSB, OKB, DEHB, OSB, KAYGI, DEHB, OSB",
      iliski: "Eş, Çocuk, Dost, Eş, Anne, Ekip, Eş, Çocuk, Dost, Çocuk, Eş, Tanıdık, Dost, Eş, Çocuk, Anne",
      belady: "1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5"
    };
    var senEl = $("#m4-senaryo"), diziEl = $("#m4-ozel-dizi"), simKapEl = $("#m4-sim-kap"), simKapVal = $("#m4-sim-kap-val");
    var diziGor = $("#m4-dizi-gorunum"), rafKap = $("#m4-raflar"), simOz = $("#m4-sim-ozet"), simSvg = $("#m4-sim-svg");
    var trace = [], adim = 0, durumlar = null;

    function parseTrace() {
      return diziEl.value.split(/[\s,;]+/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 40);
    }
    function simSifirla() {
      trace = parseTrace();
      adim = 0;
      simKapVal.textContent = simKapEl.value;
      durumlar = {
        LRU: { raf: [], hit: 0, son: "", sonHit: false },
        FIFO: { raf: [], hit: 0, son: "", sonHit: false },
        LFU: { raf: [], freq: {}, sonKull: {}, hit: 0, son: "", sonHit: false },
        Rastgele: { raf: [], hit: 0, son: "", sonHit: false },
        Belady: { raf: [], hit: 0, son: "", sonHit: false }
      };
      simCiz();
    }
    function birAdimIlerle() {
      if (adim >= trace.length) return;
      var x = trace[adim], cap = +simKapEl.value || 3;
      /* LRU */
      var d = durumlar.LRU, i = d.raf.indexOf(x);
      if (i !== -1) { d.hit++; d.raf.splice(i, 1); d.raf.unshift(x); d.sonHit = true; }
      else { if (d.raf.length >= cap) d.raf.pop(); d.raf.unshift(x); d.sonHit = false; }
      d.son = x;

      /* FIFO */
      d = durumlar.FIFO; i = d.raf.indexOf(x);
      if (i !== -1) { d.hit++; d.sonHit = true; }
      else { if (d.raf.length >= cap) d.raf.shift(); d.raf.push(x); d.sonHit = false; }
      d.son = x;

      /* LFU (eşitlikte LRU) */
      d = durumlar.LFU; i = d.raf.indexOf(x);
      d.freq[x] = (d.freq[x] || 0) + 1; d.sonKull[x] = adim;
      if (i !== -1) { d.hit++; d.sonHit = true; }
      else {
        if (d.raf.length >= cap) {
          var kurban = 0;
          for (var j = 1; j < d.raf.length; j++) {
            var a = d.raf[j], b = d.raf[kurban];
            if (d.freq[a] < d.freq[b] || (d.freq[a] === d.freq[b] && d.sonKull[a] < d.sonKull[b])) kurban = j;
          }
          d.raf.splice(kurban, 1);
        }
        d.raf.push(x); d.sonHit = false;
      }
      d.son = x;

      /* Rastgele */
      d = durumlar.Rastgele; i = d.raf.indexOf(x);
      if (i !== -1) { d.hit++; d.sonHit = true; }
      else {
        if (d.raf.length >= cap) d.raf.splice(Math.floor(Math.random() * d.raf.length), 1);
        d.raf.push(x); d.sonHit = false;
      }
      d.son = x;

      /* Bélády MIN */
      d = durumlar.Belady; i = d.raf.indexOf(x);
      if (i !== -1) { d.hit++; d.sonHit = true; }
      else {
        if (d.raf.length >= cap) {
          var enUzak = -1, kurIdx = 0;
          for (var m = 0; m < d.raf.length; m++) {
            var sonraki = trace.indexOf(d.raf[m], adim + 1);
            if (sonraki === -1) { kurIdx = m; break; }
            if (sonraki > enUzak) { enUzak = sonraki; kurIdx = m; }
          }
          d.raf.splice(kurIdx, 1);
        }
        d.raf.push(x); d.sonHit = false;
      }
      d.son = x;

      adim++;
    }
    function simCiz() {
      diziGor.innerHTML = "Erişim dizisi (" + adim + " / " + trace.length + "): " +
        trace.map(function (t, i) {
          if (i < adim - 1) return '<span class="soluk">' + kacis(t) + "</span>";
          if (i === adim - 1) return '<strong style="color:var(--vurgu);text-decoration:underline">' + kacis(t) + "</strong>";
          return kacis(t);
        }).join(" · ");

      var siraliAd = ["Belady", "LRU", "LFU", "FIFO", "Rastgele"];
      var etiketler = { Belady: "Geleceği Bilen Üst Sınır", LRU: "En Son Kullanılan (LRU)", LFU: "En Sık Kullanılan (LFU)", FIFO: "İlk Giren Çıkar (FIFO)", Rastgele: "Rastgele" };
      rafKap.innerHTML = siraliAd.map(function (k) {
        var d = durumlar[k];
        var oran = adim ? trYuzde(d.hit / adim, 0) : "—";
        var ogeler = d.raf.map(function (o) {
          var cls = o === d.son ? (d.sonHit ? " isabet" : " yeni") : "";
          return '<span class="raf-oge' + cls + '">' + kacis(o) + "</span>";
        }).join("") || '<span class="kucuk">Boş</span>';
        return '<div class="raf-kart"><h5><span>' + etiketler[k] + '</span><span style="color:var(--vurgu)">' + oran + '</span></h5><div class="raf-yuvalar">' + ogeler + "</div></div>";
      }).join("");

      if (adim === 0) {
        simOz.textContent = "Adım adım ilerleyin veya “Tümünü Çalıştır” düğmesiyle tüm erişim dizisini anında yarıştırın.";
      } else {
        simOz.innerHTML = "<strong>" + adim + " erişim sonrası isabet sayıları:</strong> Bélády MIN: <strong>" + durumlar.Belady.hit + "</strong> · LRU: <strong>" + durumlar.LRU.hit + "</strong> · LFU: <strong>" + durumlar.LFU.hit + "</strong> · FIFO: <strong>" + durumlar.FIFO.hit + "</strong> · Rastgele: <strong>" + durumlar.Rastgele.hit + "</strong>" +
          (senEl.value === "belady" ? " — İpucu: Bélády dizisinde kapasiteyi 3’ten 4’e çıkarınca FIFO isabetinin 3’ten 2’ye düştüğünü (ıska 9→10) görebilirsiniz!" : ".");
      }

      var W = 560, H = 175, renkler = { Belady: "var(--yesil)", LRU: "var(--vurgu)", LFU: "var(--camgobegi)", FIFO: "var(--turuncu)", Rastgele: "var(--soluk)" };
      var svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img">';
      siraliAd.forEach(function (k, idx) {
        var oran = adim ? durumlar[k].hit / adim : 0;
        var y = 10 + idx * 32, bw = Math.max(2, oran * 320);
        svg += '<text class="svg-etiket" x="8" y="' + (y + 15) + '">' + etiketler[k] + "</text>" +
          '<rect x="165" y="' + y + '" width="' + bw.toFixed(1) + '" height="20" rx="5" fill="' + renkler[k] + '"/>' +
          '<text class="svg-deger" x="' + (173 + bw).toFixed(1) + '" y="' + (y + 15) + '">' + durumlar[k].hit + "/" + adim + " (" + trYuzde(oran, 0) + ")</text>";
      });
      svg += "</svg>";
      simSvg.innerHTML = svg;
    }

    senEl.addEventListener("change", function () {
      if (senaryolar[senEl.value]) diziEl.value = senaryolar[senEl.value];
      simSifirla();
    });
    diziEl.addEventListener("change", function () { senEl.value = "ozel"; simSifirla(); });
    simKapEl.addEventListener("input", simSifirla);
    $("#m4-adim-btn").addEventListener("click", function () { birAdimIlerle(); simCiz(); });
    $("#m4-hepsi-btn").addEventListener("click", function () { while (adim < trace.length) birAdimIlerle(); simCiz(); });
    $("#m4-sifirla-btn").addEventListener("click", simSifirla);
    simSifirla();
    while (adim < trace.length) birAdimIlerle();
    simCiz();
  })();

  /* ==================== MODÜL 5: BAYES GÜNCELLEMESİ ==================== */
  (function () {
    var prEl = $("#m5-prior"), seEl = $("#m5-sens"), spEl = $("#m5-spec");
    var prVal = $("#m5-prior-val"), seVal = $("#m5-sens-val"), spVal = $("#m5-spec-val");
    var ppvEl = $("#m5-ppv"), npvEl = $("#m5-npv"), lrpEl = $("#m5-lrp"), tpfpEl = $("#m5-tp-fp");
    var matrisEl = $("#m5-matris"), ozEl = $("#m5-ozet");

    function hesaplaBayes() {
      var p = (+prEl.value || 5) / 100;
      var se = (+seEl.value || 90) / 100;
      var sp = (+spEl.value || 90) / 100;
      prVal.textContent = trYuzde(p, 1);
      seVal.textContent = trYuzde(se, 1);
      spVal.textContent = trYuzde(sp, 1);

      var tp = p * se;
      var fn = p * (1 - se);
      var tn = (1 - p) * sp;
      var fp = (1 - p) * (1 - sp);
      var ppv = tp / (tp + fp);
      var npv = tn / (tn + fn);
      var lrp = se / Math.max(1e-6, 1 - sp);

      var tp1000 = Math.round(tp * 1000), fp1000 = Math.round(fp * 1000);
      var fn1000 = Math.round(fn * 1000), tn1000 = Math.max(0, 1000 - tp1000 - fp1000 - fn1000);

      ppvEl.textContent = trYuzde(ppv, 1);
      npvEl.textContent = trYuzde(npv, 1);
      lrpEl.textContent = trSayi(lrp, 1) + "×";
      tpfpEl.textContent = tp1000 + " / " + fp1000;

      /* 200 birimlik görsel matris (her kare = 5 kişi) */
      var N200 = 200;
      var cTP = Math.round(tp * N200), cFN = Math.round(fn * N200), cFP = Math.round(fp * N200);
      if (tp > 0 && cTP === 0) cTP = 1;
      if (fp > 0 && cFP === 0) cFP = 1;
      var cTN = Math.max(0, N200 - cTP - cFN - cFP);
      var kareler = "";
      for (var i = 0; i < cTP; i++) kareler += '<span class="ikon-nokta ikon-tp" title="Gerçek pozitif"></span>';
      for (var j = 0; j < cFN; j++) kareler += '<span class="ikon-nokta ikon-fn" title="Yanlış negatif"></span>';
      for (var k = 0; k < cFP; k++) kareler += '<span class="ikon-nokta ikon-fp" title="Yanlış pozitif"></span>';
      for (var m = 0; m < cTN; m++) kareler += '<span class="ikon-nokta ikon-tn" title="Gerçek negatif"></span>';

      matrisEl.innerHTML = '<div class="ikon-matris">' + kareler + "</div>" +
        '<div class="lejant-satir">' +
        '<span class="lejant-kutu"><span class="lejant-renk ikon-tp"></span>Gerçek + (' + tp1000 + "/1000)</span>" +
        '<span class="lejant-kutu"><span class="lejant-renk ikon-fp"></span>Yanlış + (' + fp1000 + "/1000)</span>" +
        '<span class="lejant-kutu"><span class="lejant-renk ikon-fn"></span>Kaçırılan / Yanlış − (' + fn1000 + "/1000)</span>" +
        '<span class="lejant-kutu"><span class="lejant-renk ikon-tn"></span>Gerçek − (' + tn1000 + "/1000)</span></div>";

      var hukum = ppv < 0.25
        ? " <strong>Dikkat: Pozitif çıkanların çoğu yanlış alarmdır</strong> — tek başına tanı ya da kesin yargı konmaz."
        : (ppv >= 0.75 ? " <strong>Pozitif sonuç güçlü bir işarettir.</strong>" : " <strong>Orta düzey kanıt:</strong> ek değerlendirme ya da açık konuşma ile doğrulanmalıdır.");
      ozEl.innerHTML = "<strong>1.000 kişide tablo:</strong> Gerçekte durumun bulunduğu " + (tp1000 + fn1000) + " kişiden <strong>" + tp1000 + " kişi</strong> pozitif çıkar; bulunmadığı " + (tn1000 + fp1000) + " kişiden ise <strong>" + fp1000 + " kişi</strong> yanlış alarm verir. Yani pozitif çıkan " + (tp1000 + fp1000) + " kişiden yalnızca <strong>" + tp1000 + " kişide</strong> (" + trYuzde(ppv, 1) + ") durum gerçekten vardır." + hukum;
    }

    var bayesPreset = {
      tarama: [2, 90, 90],
      poliklinik: [30, 88, 86],
      iliski: [10, 75, 75],
      yuksek: [55, 90, 90]
    };
    [prEl, seEl, spEl].forEach(function (el) { el.addEventListener("input", hesaplaBayes); });
    $$("[data-m5-preset]").forEach(function (b) {
      b.addEventListener("click", function () {
        var v = bayesPreset[b.dataset.m5Preset];
        prEl.value = v[0]; seEl.value = v[1]; spEl.value = v[2];
        $$("[data-m5-preset]").forEach(function (x) { x.classList.toggle("secili", x === b); });
        hesaplaBayes();
      });
    });
    hesaplaBayes();

    /* Griffiths & Tenenbaum (2006) Önsel Dağılım Tahmin Oyunu */
    var alanEl = $("#m5-alan"), gecEl = $("#m5-gecen"), tahEl = $("#m5-tahmin"), birimEl = $("#m5-birim");
    var gtSonuc = $("#m5-gt-sonuc"), gtSvg = $("#m5-gt-svg");
    var gtAyar = {
      gauss: { birim: "yaş (yıl)", varsGec: 40, varsTah: 78, maxX: 120 },
      erlang: { birim: "seans", varsGec: 8, varsTah: 22, maxX: 65 },
      pareto: { birim: "yıl", varsGec: 10, varsTah: 20, maxX: 80 }
    };
    alanEl.addEventListener("change", function () {
      var a = gtAyar[alanEl.value];
      birimEl.textContent = a.birim;
      gecEl.value = a.varsGec;
      tahEl.value = a.varsTah;
      gtSonuc.hidden = true; gtSvg.hidden = true;
    });

    function priorPdf(alan, x) {
      if (x <= 0) return 0;
      if (alan === "gauss") {
        var z = (x - 78) / 14;
        return Math.exp(-0.5 * z * z) / (14 * Math.sqrt(2 * Math.PI));
      }
      if (alan === "erlang") {
        /* Erlang(k=2, mean=20 seans => lambda=0.10) */
        var lam = 0.10;
        return lam * lam * x * Math.exp(-lam * x);
      }
      /* Pareto / Kuvvet Yasası */
      return Math.pow(x, -2);
    }

    $("#m5-tahmin-btn").addEventListener("click", function () {
      var alan = alanEl.value;
      var tCur = Math.max(1, +gecEl.value || 10);
      var kulTah = Math.max(tCur, +tahEl.value || tCur + 10);
      var birim = gtAyar[alan].birim;

      /* Koşullu dağılım p(T | T > tCur) ∝ p(T) * (1/T) (rastgele an örneklemesi)
         Not: Griffiths & Tenenbaum (2006) rastgele gözlem anı varsayımıyla P(t | T) = 1/T kullanır!
         P(T | t) ∝ P(T) / T, T >= t */
      var üst = alan === "pareto" ? Math.max(tCur * 12, 200) : Math.max(tCur + 80, gtAyar[alan].maxX);
      var adimlar = 400, dx = (üst - tCur) / adimlar;
      var xs = [], ps = [], topAlan = 0;
      for (var i = 0; i <= adimlar; i++) {
        var x = tCur + i * dx;
        var w = priorPdf(alan, x) / x;
        xs.push(x); ps.push(w);
        if (i > 0) topAlan += 0.5 * (ps[i - 1] + ps[i]) * dx;
      }
      var ortancaT = tCur, kum = 0;
      if (alan === "pareto") {
        /* P(T|t) ∝ T^-3 => CDF = 1 - (t/T)^2 => ortanca = t * sqrt(2) (ya da alpha=1 survival medyanı 2t; burada Griffiths & Tenenbaum 2006 rastgele örnekleme formülünde alpha=1 için p(T) ∝ T^-2 => posterior ∝ T^-3 => medyan √2·t; p(T) ∝ T^-1 için 2·t. Açıkça belirtelim!) */
        ortancaT = tCur * 2.0;
      } else {
        for (var j = 1; j <= adimlar; j++) {
          kum += 0.5 * (ps[j - 1] + ps[j]) * dx;
          if (kum >= topAlan * 0.5) { ortancaT = xs[j]; break; }
        }
      }

      var kuralAdi = alan === "gauss" ? "Ortalama ömür kuralı"
        : (alan === "erlang" ? "Ortalama süreli terapi kuralı" : "Çarpımsal kural (uzun soluklu bağlar)");
      var fark = kulTah - ortancaT;
      gtSonuc.hidden = false;
      gtSonuc.innerHTML = "<strong>" + kuralAdi + ":</strong> Şu ana kadar <strong>" + trSayi(tCur, 0) + " " + birim + "</strong> geçmişken Bayes ortanca toplam tahmini <strong>" + trSayi(ortancaT, 1) + " " + birim + "</strong> (kalan ≈ " + trSayi(ortancaT - tCur, 1) + "). Sizin tahmininiz: <strong>" + trSayi(kulTah, 1) + "</strong> (fark: " + (fark >= 0 ? "+" : "") + trSayi(fark, 1) + ").";

      /* SVG Koşullu yoğunluk */
      var W = 620, H = 175, pL = 42, pR = 16, pT = 18, pB = 28;
      var gMaxX = alan === "pareto" ? tCur * 5 : üst;
      var pts = [], maxP = 0, raw = [];
      for (var s = 0; s <= 120; s++) {
        var gx = tCur + (s / 120) * (gMaxX - tCur);
        var gp = alan === "pareto" ? Math.pow(tCur / gx, 2) : (priorPdf(alan, gx) / gx);
        if (gp > maxP) maxP = gp;
        raw.push({ x: gx, p: gp });
      }
      raw.forEach(function (r) {
        var x = pL + ((r.x - tCur) / (gMaxX - tCur)) * (W - pL - pR);
        var y = H - pB - (r.p / (maxP * 1.1 || 1)) * (H - pT - pB);
        pts.push(x.toFixed(1) + "," + y.toFixed(1));
      });
      var xMed = pL + sinirla((ortancaT - tCur) / (gMaxX - tCur), 0, 1) * (W - pL - pR);
      var xKul = pL + sinirla((kulTah - tCur) / (gMaxX - tCur), 0, 1) * (W - pL - pR);
      gtSvg.hidden = false;
      gtSvg.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img">' +
        '<line class="svg-izgara" x1="' + pL + '" y1="' + (H - pB) + '" x2="' + (W - pR) + '" y2="' + (H - pB) + '"/>' +
        '<polyline fill="none" stroke="var(--vurgu)" stroke-width="2.5" points="' + pts.join(" ") + '"/>' +
        '<line x1="' + xMed.toFixed(1) + '" y1="' + pT + '" x2="' + xMed.toFixed(1) + '" y2="' + (H - pB) + '" stroke="var(--camgobegi)" stroke-width="2"/>' +
        '<text class="svg-deger" x="' + sinirla(xMed + 5, pL + 4, W - 125).toFixed(1) + '" y="' + (pT + 12) + '" fill="var(--camgobegi)">Bayes: ' + trSayi(ortancaT, 1) + "</text>" +
        '<line x1="' + xKul.toFixed(1) + '" y1="' + pT + '" x2="' + xKul.toFixed(1) + '" y2="' + (H - pB) + '" stroke="var(--turuncu)" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<text class="svg-deger" x="' + sinirla(xKul + 5, pL + 4, W - 125).toFixed(1) + '" y="' + (pT + 28) + '" fill="var(--turuncu)">Siz: ' + trSayi(kulTah, 1) + "</text>" +
        '<text class="svg-etiket" x="' + pL + '" y="' + (H - 7) + '">t=' + trSayi(tCur, 0) + "</text>" +
        '<text class="svg-etiket" x="' + (W - pR) + '" y="' + (H - 7) + '" text-anchor="end">' + trSayi(gMaxX, 0) + " " + birim + "</text></svg>";
    });
  })();

  /* ==================== MODÜL 6: AŞIRI ÖĞRENME & RIDGE ==================== */
  (function () {
    function gercekF(x) { return 0.65 * Math.sin(Math.PI * x) + 0.25 * x; }

    function cozLineer(A, b) {
      var n = b.length;
      var M = A.map(function (row, i) { return row.concat([b[i]]); });
      for (var i = 0; i < n; i++) {
        var maxR = i;
        for (var r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[maxR][i])) maxR = r;
        var tmp = M[i]; M[i] = M[maxR]; M[maxR] = tmp;
        var piv = M[i][i];
        if (Math.abs(piv) < 1e-12) piv = 1e-12;
        for (var j = i; j <= n; j++) M[i][j] /= piv;
        for (var k = 0; k < n; k++) {
          if (k === i) continue;
          var f = M[k][i];
          for (var c = i; c <= n; c++) M[k][c] -= f * M[i][c];
        }
      }
      return M.map(function (row) { return row[n]; });
    }

    function polinomUydur(xs, ys, deg, lam) {
      var m = deg + 1, n = xs.length;
      var A = [], b = [];
      for (var i = 0; i < m; i++) {
        A.push(new Array(m).fill(0));
        b.push(0);
      }
      for (var k = 0; k < n; k++) {
        var pow = [1];
        for (var p = 1; p < m; p++) pow.push(pow[p - 1] * xs[k]);
        for (var r = 0; r < m; r++) {
          b[r] += pow[r] * ys[k];
          for (var c = 0; c < m; c++) A[r][c] += pow[r] * pow[c];
        }
      }
      for (var d = 1; d < m; d++) A[d][d] += lam + 1e-8;
      A[0][0] += 1e-8;
      return cozLineer(A, b);
    }

    function polinomTahmin(w, x) {
      var s = 0, px = 1;
      for (var i = 0; i < w.length; i++) { s += w[i] * px; px *= x; }
      return s;
    }

    function rmse(xs, ys, w) {
      var t = 0;
      for (var i = 0; i < xs.length; i++) {
        var e = ys[i] - polinomTahmin(w, xs[i]);
        t += e * e;
      }
      return Math.sqrt(t / xs.length);
    }

    var degEl = $("#m6-derece"), gurEl = $("#m6-gurultu"), nEl = $("#m6-n"), lamEl = $("#m6-lambda");
    var degVal = $("#m6-derece-val"), gurVal = $("#m6-gurultu-val"), nVal = $("#m6-n-val"), lamVal = $("#m6-lambda-val");
    var trRmse = $("#m6-train-rmse"), teRmse = $("#m6-test-rmse"), optDEl = $("#m6-opt-d"), ozEl = $("#m6-ozet");
    var fitSvg = $("#m6-fit-svg"), uSvg = $("#m6-u-svg");

    var hamG = [], testX = [], testY = [];
    for (var ti = 0; ti < 120; ti++) {
      var tx = -1 + (2 * ti) / 119;
      testX.push(tx);
      testY.push(gercekF(tx));
    }

    function yeniVeriM6() {
      hamG = [];
      for (var i = 0; i < 30; i++) {
        var x = -0.95 + (1.9 * i) / 29 + (Math.random() - 0.5) * 0.04;
        hamG.push({ x: sinirla(x, -1, 1), eps: normalUret() });
      }
      cizM6();
    }

    function cizM6() {
      var deg = +degEl.value || 3;
      var sig = +gurEl.value || 0.25;
      var n = +nEl.value || 14;
      var lam = +lamEl.value || 0;
      degVal.textContent = deg;
      gurVal.textContent = trSayi(sig, 2);
      nVal.textContent = n;
      lamVal.textContent = trSayi(lam, 2);

      var xs = [], ys = [];
      for (var i = 0; i < n; i++) {
        var idx = Math.floor((i * (hamG.length - 1)) / (n - 1));
        xs.push(hamG[idx].x);
        ys.push(gercekF(hamG[idx].x) + sig * hamG[idx].eps);
      }

      var egitHata = [], testHata = [], enIyiD = 1, enIyiH = 1e9, secW = null;
      for (var d = 1; d <= 9; d++) {
        var w = polinomUydur(xs, ys, d, lam);
        var eTr = rmse(xs, ys, w);
        var eTe = Math.sqrt(Math.pow(rmse(testX, testY, w), 2) + sig * sig);
        egitHata.push(eTr);
        testHata.push(eTe);
        if (eTe < enIyiH) { enIyiH = eTe; enIyiD = d; }
        if (d === deg) secW = w;
      }

      trRmse.textContent = trSayi(egitHata[deg - 1], 3);
      teRmse.textContent = trSayi(testHata[deg - 1], 3);
      optDEl.textContent = "Derece " + enIyiD;

      var durumTxt = deg < enIyiD ? "Yorum fazla basit kalıyor; ana eğilimi yakalayamıyor."
        : (deg > enIyiD + 1 && lam < 0.25 ? "<strong>Aşırı yorumlama bölgesi!</strong> Geçmişteki her noktaya yaklaşıyor ama yeni haftalarda tahmini belirgin biçimde bozuluyor. Karmaşıklığı düşürün veya sadeleştirme frenini (λ) artırın."
          : "Dengeli bölge: gürültüye kapılmadan ana eğilimi yakalıyor.");
      ozEl.innerHTML = durumTxt;

      /* Fit SVG */
      var W = 640, H = 200, pL = 40, pR = 16, pT = 16, pB = 26;
      var xMap = function (x) { return pL + ((x + 1) / 2) * (W - pL - pR); };
      var yMap = function (y) { return H - pB - ((sinirla(y, -1.6, 1.6) + 1.6) / 3.2) * (H - pT - pB); };
      var gerPts = [], modPts = [];
      for (var s = 0; s <= 120; s++) {
        var x = -1 + (2 * s) / 120;
        gerPts.push(xMap(x).toFixed(1) + "," + yMap(gercekF(x)).toFixed(1));
        modPts.push(xMap(x).toFixed(1) + "," + yMap(polinomTahmin(secW, x)).toFixed(1));
      }
      var noktalar = xs.map(function (x, idx) {
        return '<circle cx="' + xMap(x).toFixed(1) + '" cy="' + yMap(ys[idx]).toFixed(1) + '" r="4" fill="var(--turuncu)" opacity="0.88"/>';
      }).join("");
      fitSvg.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img">' +
        '<line class="svg-izgara" x1="' + pL + '" y1="' + yMap(0).toFixed(1) + '" x2="' + (W - pR) + '" y2="' + yMap(0).toFixed(1) + '"/>' +
        '<polyline fill="none" stroke="var(--camgobegi)" stroke-width="2" stroke-dasharray="5 4" points="' + gerPts.join(" ") + '"/>' +
        '<polyline fill="none" stroke="var(--vurgu)" stroke-width="2.5" points="' + modPts.join(" ") + '"/>' +
        noktalar +
        '<text class="svg-etiket" x="' + (pL + 6) + '" y="' + (pT + 10) + '">Kesikli yeşil: gerçek eğilim · Mavi: yorum eğrisi (düzey ' + deg + ") · Turuncu: haftalık puanlar</text></svg>";

      /* U-eğrisi SVG */
      var H2 = 165, maxE = Math.min(1.8, Math.max(0.6, Math.max.apply(null, testHata) * 1.1));
      var trPts = [], tePts = [];
      for (var k = 0; k < 9; k++) {
        var ux = pL + (k / 8) * (W - pL - pR);
        var yTr = H2 - pB - (Math.min(maxE, egitHata[k]) / maxE) * (H2 - pT - pB);
        var yTe = H2 - pB - (Math.min(maxE, testHata[k]) / maxE) * (H2 - pT - pB);
        trPts.push(ux.toFixed(1) + "," + yTr.toFixed(1));
        tePts.push(ux.toFixed(1) + "," + yTe.toFixed(1));
      }
      var sx = pL + ((deg - 1) / 8) * (W - pL - pR);
      uSvg.innerHTML = '<svg viewBox="0 0 ' + W + " " + H2 + '" role="img">' +
        '<line class="svg-izgara" x1="' + pL + '" y1="' + (H2 - pB) + '" x2="' + (W - pR) + '" y2="' + (H2 - pB) + '"/>' +
        '<line x1="' + sx.toFixed(1) + '" y1="' + pT + '" x2="' + sx.toFixed(1) + '" y2="' + (H2 - pB) + '" stroke="var(--soluk)" stroke-dasharray="3 3"/>' +
        '<polyline fill="none" stroke="var(--camgobegi)" stroke-width="2" points="' + trPts.join(" ") + '"/>' +
        '<polyline fill="none" stroke="var(--kirmizi)" stroke-width="2.5" points="' + tePts.join(" ") + '"/>' +
        '<text class="svg-etiket" x="' + (pL + 6) + '" y="' + (pT + 10) + '">Kırmızı: Yeni Veri (Test) Hatası · Yeşil: Eğitim Hatası</text>' +
        '<text class="svg-etiket" x="' + pL + '" y="' + (H2 - 6) + '">d=1</text>' +
        '<text class="svg-etiket" x="' + ((pL + W - pR) / 2).toFixed(1) + '" y="' + (H2 - 6) + '" text-anchor="middle">Model Karmaşıklığı (Polinom Derecesi)</text>' +
        '<text class="svg-etiket" x="' + (W - pR) + '" y="' + (H2 - 6) + '" text-anchor="end">d=9</text></svg>';
    }

    [degEl, gurEl, nEl, lamEl].forEach(function (el) { el.addEventListener("input", cizM6); });
    $("#m6-yenile-btn").addEventListener("click", yeniVeriM6);
    yeniVeriM6();

    /* Mini Oyun: Gürültü mü, Sinyal mi? */
    var oSvg = $("#m6-oyun-svg"), oSon = $("#m6-oyun-sonuc");
    var oTrainX = [], oTrainY = [], oHidX = [], oHidY = [], oModeller = {}, oAcildi = false;

    function yeniOyunM6() {
      oTrainX = []; oTrainY = []; oHidX = []; oHidY = []; oAcildi = false;
      oSon.hidden = true;
      for (var i = 0; i < 10; i++) {
        var x = -0.92 + (1.84 * i) / 9;
        oTrainX.push(x); oTrainY.push(gercekF(x) + 0.28 * normalUret());
      }
      for (var j = 0; j < 5; j++) {
        var hx = -0.78 + (1.56 * j) / 4 + (Math.random() - 0.5) * 0.1;
        oHidX.push(hx); oHidY.push(gercekF(hx) + 0.28 * normalUret());
      }
      oModeller = {
        1: polinomUydur(oTrainX, oTrainY, 1, 0),
        3: polinomUydur(oTrainX, oTrainY, 3, 0.01),
        8: polinomUydur(oTrainX, oTrainY, 8, 0)
      };
      oyunM6Ciz();
    }
    function oyunM6Ciz() {
      var W = 620, H = 195, pL = 36, pR = 16, pT = 16, pB = 24;
      var xm = function (x) { return pL + ((x + 1) / 2) * (W - pL - pR); };
      var ym = function (y) { return H - pB - ((sinirla(y, -1.7, 1.7) + 1.7) / 3.4) * (H - pT - pB); };
      function egri(w) {
        var p = [];
        for (var s = 0; s <= 100; s++) {
          var x = -1 + (2 * s) / 100;
          p.push(xm(x).toFixed(1) + "," + ym(polinomTahmin(w, x)).toFixed(1));
        }
        return p.join(" ");
      }
      var giz = oAcildi ? oHidX.map(function (x, i) {
        return '<rect x="' + (xm(x) - 5).toFixed(1) + '" y="' + (ym(oHidY[i]) - 5).toFixed(1) + '" width="10" height="10" fill="var(--yesil)" stroke="#fff" stroke-width="1.5"/>';
      }).join("") : "";
      var trN = oTrainX.map(function (x, i) {
        return '<circle cx="' + xm(x).toFixed(1) + '" cy="' + ym(oTrainY[i]).toFixed(1) + '" r="4" fill="var(--murekkep)"/>';
      }).join("");
      oSvg.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img">' +
        '<polyline fill="none" stroke="var(--soluk)" stroke-width="2" stroke-dasharray="4 3" points="' + egri(oModeller[1]) + '"/>' +
        '<polyline fill="none" stroke="var(--vurgu)" stroke-width="2.5" points="' + egri(oModeller[3]) + '"/>' +
        '<polyline fill="none" stroke="var(--turuncu)" stroke-width="2" points="' + egri(oModeller[8]) + '"/>' +
        trN + giz +
        '<text class="svg-etiket" x="' + pL + '" y="' + (H - 6) + '">Gri: Derece 1 · Mavi: Derece 3 · Turuncu: Derece 8' + (oAcildi ? " · Yeşil kareler: gizli test noktaları" : "") + "</text></svg>";
    }
    function oyunM6Sec(secD) {
      oAcildi = true; oyunM6Ciz();
      var h1 = rmse(oHidX, oHidY, oModeller[1]), h3 = rmse(oHidX, oHidY, oModeller[3]), h8 = rmse(oHidX, oHidY, oModeller[8]);
      var enIyi = (h3 <= h1 && h3 <= h8) ? 3 : (h1 <= h8 ? 1 : 8);
      oSon.hidden = false;
      var adMap = { 1: "Çok Basit (Düz Çizgi)", 3: "Dengeli Eğilim", 8: "Aşırı Ayrıntılı (Kıvrımlı)" };
      oSon.innerHTML = (secD === enIyi ? "<strong>İsabetli seçim!</strong> " : "<strong>Bu 10 haftada “" + adMap[enIyi] + "” daha isabetli oldu.</strong> ") +
        "Gizli 5 haftadaki ortalama tahmin hatası — Düz Çizgi: <strong>" + trSayi(h1, 2) + "</strong> · Dengeli Eğilim: <strong>" + trSayi(h3, 2) + "</strong> · Aşırı Ayrıntılı: <strong>" + trSayi(h8, 2) + "</strong>. Her geçmiş noktadan kıvrılarak geçen yorum, gelecek haftalarda çoğu kez en çok yanılan olur.";
    }
    $("#m6-oyun-btn-1").addEventListener("click", function () { oyunM6Sec(1); });
    $("#m6-oyun-btn-3").addEventListener("click", function () { oyunM6Sec(3); });
    $("#m6-oyun-btn-8").addEventListener("click", function () { oyunM6Sec(8); });
    $("#m6-oyun-yeni").addEventListener("click", yeniOyunM6);
    yeniOyunM6();
  })();

  /* ==================== MODÜL 7: TAVLAMA BENZETİMİ ==================== */
  (function () {
    var t0El = $("#m7-t0"), alEl = $("#m7-alfa"), adEl = $("#m7-adim"), deEl = $("#m7-delta");
    var t0V = $("#m7-t0-val"), alV = $("#m7-alfa-val"), adV = $("#m7-adim-val"), deV = $("#m7-delta-val");
    var pBas = $("#m7-p-bas"), pOrt = $("#m7-p-orta"), pSon = $("#m7-p-son"), tSon = $("#m7-t-son");
    var ozEl = $("#m7-ozet"), takSvg = $("#m7-takvim-svg");

    function arazi(x) {
      /* x in [0, 100]: birden çok yerel zirve ve x≈72 civarında açık küresel zirve */
      return 38 + 22 * Math.exp(-Math.pow((x - 18) / 9, 2)) +
        30 * Math.exp(-Math.pow((x - 44) / 8, 2)) +
        56 * Math.exp(-Math.pow((x - 73) / 7.5, 2)) +
        25 * Math.exp(-Math.pow((x - 91) / 6, 2)) +
        4 * Math.sin(x * 0.32);
    }

    function hesaplaM7() {
      var T0 = +t0El.value || 25;
      var alfa = +alEl.value || 0.95;
      var adim = +adEl.value || 80;
      var dE = +deEl.value || 10;
      t0V.textContent = T0;
      alV.textContent = trSayi(alfa, 2);
      adV.textContent = adim;
      deV.textContent = dE + " puan";

      var Tm = T0 * Math.pow(alfa, adim / 2);
      var Ts = T0 * Math.pow(alfa, adim);
      var pb = Math.exp(-dE / T0), pm = Math.exp(-dE / Tm), ps = Math.exp(-dE / Math.max(1e-6, Ts));
      pBas.textContent = trYuzde(pb, 1);
      pOrt.textContent = trYuzde(pm, 1);
      pSon.textContent = trYuzde(ps, 2);
      tSon.textContent = trSayi(Ts, 2);

      ozEl.innerHTML = "Arama başında <strong>" + dE + " puanlık</strong> bir geçici zorlanmayı kabul etme şansı <strong>" + trYuzde(pb, 1) + "</strong> iken, " + adim + ". adımda sıcaklık " + trSayi(Ts, 2) + " düzeyine indiğinde bu olasılık <strong>" + trYuzde(ps, 2) + "</strong> düzeyine düşer.";

      var W = 640, H = 165, pL = 44, pR = 16, pT = 16, pB = 26, pts = [];
      for (var t = 0; t <= adim; t++) {
        var Tt = T0 * Math.pow(alfa, t);
        var pr = Math.exp(-dE / Math.max(1e-6, Tt));
        var x = pL + (t / adim) * (W - pL - pR);
        var y = H - pB - pr * (H - pT - pB);
        pts.push(x.toFixed(1) + "," + y.toFixed(1));
      }
      takSvg.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img">' +
        '<line class="svg-izgara" x1="' + pL + '" y1="' + (H - pB) + '" x2="' + (W - pR) + '" y2="' + (H - pB) + '"/>' +
        '<polyline fill="none" stroke="var(--vurgu)" stroke-width="2.5" points="' + pts.join(" ") + '"/>' +
        '<text class="svg-etiket" x="' + pL + '" y="' + (H - 6) + '">t=0</text>' +
        '<text class="svg-etiket" x="' + ((pL + W - pR) / 2).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">Arama adımı (soğuma süreci)</text>' +
        '<text class="svg-etiket" x="' + (W - pR) + '" y="' + (H - 6) + '" text-anchor="end">t=' + adim + "</text>" +
        '<text class="svg-etiket" x="' + (pL - 6) + '" y="' + (pT + 4) + '" text-anchor="end">%100</text>' +
        '<text class="svg-etiket" x="' + (pL - 6) + '" y="' + (H - pB) + '" text-anchor="end">%0</text></svg>';
    }
    [t0El, alEl, adEl, deEl].forEach(function (el) { el.addEventListener("input", hesaplaM7); });
    hesaplaM7();

    /* Engebeli Arazi Yarışı */
    var basX = 16;
    var araziSvg = $("#m7-arazi-svg"), yarisOz = $("#m7-yaris-ozet"), mcSon = $("#m7-mc-sonuc");

    function kosYaris(baslangic) {
      var T0 = +t0El.value || 25, alfa = +alEl.value || 0.95, adim = +adEl.value || 80;
      /* Tepe Tırmanma */
      var hx = baslangic, hYol = [hx];
      for (var i = 0; i < adim; i++) {
        var sol = sinirla(hx - 2.2, 1, 99), sag = sinirla(hx + 2.2, 1, 99);
        var f0 = arazi(hx), fL = arazi(sol), fR = arazi(sag);
        if (fL > f0 && fL >= fR) hx = sol;
        else if (fR > f0) hx = sag;
        hYol.push(hx);
      }
      /* Tavlama Benzetimi */
      var sx = baslangic, sYol = [sx], T = T0, enIyiX = sx, enIyiV = arazi(sx);
      for (var j = 0; j < adim; j++) {
        var aday = sinirla(sx + (Math.random() - 0.5) * 26, 1, 99);
        var dE = arazi(sx) - arazi(aday); /* >0 ise kötüleşme */
        if (dE <= 0 || Math.random() < Math.exp(-dE / Math.max(0.05, T))) sx = aday;
        if (arazi(sx) > enIyiV) { enIyiV = arazi(sx); enIyiX = sx; }
        sYol.push(sx);
        T *= alfa;
      }
      return { hSon: hx, sSon: sx, sEnIyi: enIyiX, hYol: hYol, sYol: sYol };
    }

    function cizArazi(son) {
      var W = 640, H = 215, pL = 34, pR = 16, pT = 18, pB = 26;
      var xm = function (x) { return pL + (x / 100) * (W - pL - pR); };
      var ym = function (v) { return H - pB - ((v - 25) / 80) * (H - pT - pB); };
      var pts = [];
      for (var x = 0; x <= 100; x += 0.5) pts.push(xm(x).toFixed(1) + "," + ym(arazi(x)).toFixed(1));
      var dolgu = pL + "," + (H - pB) + " " + pts.join(" ") + " " + (W - pR) + "," + (H - pB);
      var ekstra = '<circle cx="' + xm(basX).toFixed(1) + '" cy="' + ym(arazi(basX)).toFixed(1) + '" r="5" fill="var(--soluk)"/>';
      if (son) {
        ekstra += '<circle cx="' + xm(son.hSon).toFixed(1) + '" cy="' + ym(arazi(son.hSon)).toFixed(1) + '" r="7" fill="var(--turuncu)" stroke="#fff" stroke-width="2"/>' +
          '<circle cx="' + xm(son.sEnIyi).toFixed(1) + '" cy="' + ym(arazi(son.sEnIyi)).toFixed(1) + '" r="7" fill="var(--vurgu)" stroke="#fff" stroke-width="2"/>';
      }
      araziSvg.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img">' +
        '<polygon points="' + dolgu + '" fill="var(--vurgu-acik)" opacity="0.6"/>' +
        '<polyline fill="none" stroke="var(--murekkep-2)" stroke-width="2" points="' + pts.join(" ") + '"/>' +
        '<text class="svg-etiket" x="' + xm(18).toFixed(1) + '" y="' + (ym(arazi(18)) - 8).toFixed(1) + '" text-anchor="middle">Konfor Alanı (~60)</text>' +
        '<text class="svg-etiket" x="' + xm(44).toFixed(1) + '" y="' + (ym(arazi(44)) - 8).toFixed(1) + '" text-anchor="middle">Alışılmış Rutin (~68)</text>' +
        '<text class="svg-etiket" x="' + xm(73).toFixed(1) + '" y="' + (ym(arazi(73)) - 10).toFixed(1) + '" text-anchor="middle">Yüksek Uyum Zirvesi (~96)</text>' +
        ekstra +
        '<text class="svg-etiket" x="' + pL + '" y="' + (H - 6) + '">Gri: başlangıç · Turuncu: Tepe Tırmanma · Mavi: Tavlama Benzetimi</text></svg>';
    }

    function yarisiBaslat() {
      var son = kosYaris(basX);
      cizArazi(son);
      var hv = arazi(son.hSon), sv = arazi(son.sEnIyi);
      yarisOz.innerHTML = "<strong>Yalnızca konfor arayan (turuncu)</strong> uyum puanı <strong>" + trSayi(hv, 1) + "</strong> olan en yakın yerel tepede kaldı. <strong>Kontrollü değişim (mavi)</strong> ise geçici düşüşleri göze alarak <strong>" + trSayi(sv, 1) + "</strong> uyum düzeyine ulaştı.";
    }
    var m7Modlar = {
      hizli: [10, 0.86, 60],
      dengeli: [25, 0.95, 80],
      cesur: [45, 0.97, 140]
    };
    $$("[data-m7-mod]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var v = m7Modlar[btn.dataset.m7Mod];
        if (!v) return;
        t0El.value = v[0]; alEl.value = v[1]; adEl.value = v[2];
        $$("[data-m7-mod]").forEach(function (b) { b.classList.toggle("secili", b === btn); });
        hesaplaM7();
        yarisiBaslat();
      });
    });
    $("#m7-baslat-btn").addEventListener("click", yarisiBaslat);
    $("#m7-yeni-arazi-btn").addEventListener("click", function () {
      basX = 8 + Math.random() * 84;
      yarisiBaslat();
    });
    $("#m7-mc-btn").addEventListener("click", function () {
      var D = 200, hKuresel = 0, sKuresel = 0, hTop = 0, sTop = 0;
      for (var i = 0; i < D; i++) {
        var bx = 5 + Math.random() * 90;
        var son = kosYaris(bx);
        var hv = arazi(son.hSon), sv = arazi(son.sEnIyi);
        hTop += hv; sTop += sv;
        if (hv >= 90) hKuresel++;
        if (sv >= 90) sKuresel++;
      }
      mcSon.hidden = false;
      mcSon.innerHTML = "<strong>200 farklı başlangıç denemesi:</strong> Yalnızca anlık rahatlığa giden yaklaşım yüksek uyum zirvesine yalnızca <strong>" + trYuzde(hKuresel / D, 1) + "</strong> oranında ulaşabildi (ort. uyum " + trSayi(hTop / D, 1) + "). Başta geçici zorlanmayı göze alan kontrollü değişim ise <strong>" + trYuzde(sKuresel / D, 1) + "</strong> oranında zirveyi buldu (ort. uyum <strong>" + trSayi(sTop / D, 1) + "</strong>).";
    });
    yarisiBaslat();
  })();

  /* ==================== MODÜL 8: MİNİMAX PİŞMANLIK & MCDA ==================== */
  (function () {
    var sablonlar = {
      klinik: {
        kriterler: ["Hızlı Belirti Azalması", "Düşük Yan Etki", "Uzun Vadeli Beceri", "Aile Uyumu / Erişim"],
        agirlik: [30, 25, 25, 20],
        secenekler: [
          { ad: "Yalnızca Psikoterapi", puan: [58, 95, 88, 68] },
          { ad: "İlaç + Psikoeğitim", puan: [88, 62, 60, 82] },
          { ad: "Kombine Tedavi", puan: [94, 65, 90, 60] }
        ]
      },
      iliski: {
        kriterler: ["Eş / Aile Yakınlığı", "Kariyer & Özerklik", "Günlük Huzur", "Uzun Vadeli Gelişim"],
        agirlik: [30, 25, 25, 20],
        secenekler: [
          { ad: "Mevcut Şehirde Kalmak", puan: [88, 60, 82, 65] },
          { ad: "Yeni Şehre Taşınmak", puan: [48, 92, 55, 88] },
          { ad: "Hibrit / Esnek Düzen", puan: [74, 78, 72, 76] }
        ]
      },
      ergen: {
        kriterler: ["Ergen Savunmacıysa", "Aile Aşırı Kaygılıysa", "Acil Güvenlik Riski Varsa"],
        agirlik: [35, 35, 30],
        secenekler: [
          { ad: "Doğrudan Keskin Sınır", puan: [35, 78, 92] },
          { ad: "Önce Empatik Dinleme", puan: [90, 62, 48] },
          { ad: "Empati + Ortak Sözleşme", puan: [76, 84, 82] }
        ]
      }
    };

    var veri = JSON.parse(JSON.stringify(sablonlar.klinik));
    var matKap = $("#m8-matris-kap"), pisKap = $("#m8-pismanlik-kap");
    var wMcda = $("#m8-win-mcda"), wReg = $("#m8-win-regret"), wMin = $("#m8-win-maximin"), wMax = $("#m8-win-maximax");
    var duyKrit = $("#m8-duy-kriter"), duyAg = $("#m8-duy-agirlik"), duyVal = $("#m8-duy-agirlik-val");
    var duyOz = $("#m8-duy-ozet"), duySvg = $("#m8-duy-svg");

    function matrisCiz() {
      var html = '<table class="veri-tablo"><thead><tr><th>Seçenek</th>' +
        veri.kriterler.map(function (k) { return "<th>" + kacis(k) + "</th>"; }).join("") +
        "<th>Ağırlıklı Puan</th></tr></thead><tbody>" +
        '<tr style="background:var(--kart-2)"><td><strong>Ölçüt Ağırlığı</strong></td>' +
        veri.agirlik.map(function (w, j) {
          return '<td><input type="number" min="0" max="100" value="' + w + '" data-m8-w="' + j + '"></td>';
        }).join("") + '<td class="mono kucuk" id="m8-w-top"></td></tr>';

      veri.secenekler.forEach(function (s, i) {
        html += '<tr><td><input type="text" value="' + kacis(s.ad) + '" data-m8-ad="' + i + '"></td>' +
          s.puan.map(function (u, j) {
            return '<td><input type="number" min="0" max="100" value="' + u + '" data-m8-u="' + i + "," + j + '"></td>';
          }).join("") + '<td class="mono" style="font-weight:700" id="m8-mcda-' + i + '">—</td></tr>';
      });
      html += "</tbody></table>";
      matKap.innerHTML = html;

      $$("[data-m8-w]", matKap).forEach(function (inp) {
        inp.addEventListener("input", function () {
          veri.agirlik[+inp.dataset.m8W] = Math.max(0, +inp.value || 0);
          hesaplaM8();
        });
      });
      $$("[data-m8-ad]", matKap).forEach(function (inp) {
        inp.addEventListener("input", function () {
          veri.secenekler[+inp.dataset.m8Ad].ad = inp.value;
          hesaplaM8();
        });
      });
      $$("[data-m8-u]", matKap).forEach(function (inp) {
        inp.addEventListener("input", function () {
          var rc = inp.dataset.m8U.split(",");
          veri.secenekler[+rc[0]].puan[+rc[1]] = sinirla(+inp.value || 0, 0, 100);
          hesaplaM8();
        });
      });

      duyKrit.innerHTML = veri.kriterler.map(function (k, j) {
        return '<option value="' + j + '">' + kacis(k) + "</option>";
      }).join("");
      hesaplaM8();
    }

    function hesaplaM8() {
      var m = veri.kriterler.length, n = veri.secenekler.length;
      var topW = veri.agirlik.reduce(function (a, b) { return a + b; }, 0) || 1;
      var wTopEl = $("#m8-w-top");
      if (wTopEl) wTopEl.textContent = "Toplam: " + topW;

      var sutMax = [];
      for (var j = 0; j < m; j++) {
        var mx = -1;
        for (var i = 0; i < n; i++) if (veri.secenekler[i].puan[j] > mx) mx = veri.secenekler[i].puan[j];
        sutMax.push(mx);
      }

      var mcda = [], maxPisman = [], minPuan = [], maxPuan = [], pisMat = [];
      for (var r = 0; r < n; r++) {
        var sc = 0, pis = [], mp = -1, mn = 101, mx2 = -1;
        for (var c = 0; c < m; c++) {
          var u = veri.secenekler[r].puan[c];
          sc += u * (veri.agirlik[c] / topW);
          var reg = sutMax[c] - u;
          pis.push(reg);
          if (reg > mp) mp = reg;
          if (u < mn) mn = u;
          if (u > mx2) mx2 = u;
        }
        mcda.push(sc); maxPisman.push(mp); minPuan.push(mn); maxPuan.push(mx2); pisMat.push(pis);
        var h = $("#m8-mcda-" + r);
        if (h) h.textContent = trSayi(sc, 1);
      }

      var iMcda = mcda.indexOf(Math.max.apply(null, mcda));
      var iReg = maxPisman.indexOf(Math.min.apply(null, maxPisman));
      var iMin = minPuan.indexOf(Math.max.apply(null, minPuan));
      var iMax = maxPuan.indexOf(Math.max.apply(null, maxPuan));

      wMcda.textContent = veri.secenekler[iMcda].ad;
      wReg.textContent = veri.secenekler[iReg].ad;
      wMin.textContent = veri.secenekler[iMin].ad;
      wMax.textContent = veri.secenekler[iMax].ad;

      var m8Oz = $("#m8-ozet");
      if (m8Oz) {
        if (iMcda === iReg) {
          m8Oz.innerHTML = "<strong>Güçlü uzlaşma:</strong> Hem öncelik ağırlıklarınız hem de En Az Pişmanlık kuralı <strong>" + kacis(veri.secenekler[iMcda].ad) + "</strong> seçeneğini gösteriyor (en büyük olası pişmanlık yalnızca " + trSayi(maxPisman[iReg], 0) + " puan).";
        } else {
          m8Oz.innerHTML = "<strong>İki farklı bakış açısı ayrışıyor:</strong> Öncelik ortalaması <strong>" + kacis(veri.secenekler[iMcda].ad) + "</strong> (" + trSayi(mcda[iMcda], 1) + " puan) derken, En Az Pişmanlık kuralı hiçbir senaryoda büyük açık vermeyen <strong>" + kacis(veri.secenekler[iReg].ad) + "</strong> seçeneğini (en fazla " + trSayi(maxPisman[iReg], 0) + " pişmanlık) öneriyor. Aşağıdaki kaydırıcıyla hangi önceliğin kararı değiştirdiğini görün.";
        }
      }

      /* Pişmanlık Tablosu */
      var ph = '<table class="veri-tablo"><thead><tr><th>Seçenek</th>' +
        veri.kriterler.map(function (k) { return "<th>" + kacis(k) + "</th>"; }).join("") +
        "<th>En Büyük Pişmanlık</th></tr></thead><tbody>";
      veri.secenekler.forEach(function (s, idx) {
        ph += '<tr class="' + (idx === iReg ? "kazanan-satir" : "") + '"><td><strong>' + kacis(s.ad) + "</strong></td>" +
          pisMat[idx].map(function (v) { return '<td class="mono">' + trSayi(v, 0) + "</td>"; }).join("") +
          '<td class="mono" style="font-weight:700">' + trSayi(maxPisman[idx], 0) + (idx === iReg ? " ✓" : "") + "</td></tr>";
      });
      ph += "</tbody></table>";
      pisKap.innerHTML = ph;

      duyarlilikCiz();
    }

    function duyarlilikCiz() {
      var kIdx = +duyKrit.value || 0;
      var wSec = (+duyAg.value || 0) / 100;
      duyVal.textContent = "%" + Math.round(wSec * 100);

      var m = veri.kriterler.length, n = veri.secenekler.length;
      var digerTop = 0;
      for (var j = 0; j < m; j++) if (j !== kIdx) digerTop += veri.agirlik[j];

      function skorlarAt(w) {
        return veri.secenekler.map(function (s) {
          var dig = 0;
          for (var c = 0; c < m; c++) {
            if (c === kIdx) continue;
            var oran = digerTop > 0 ? veri.agirlik[c] / digerTop : 1 / Math.max(1, m - 1);
            dig += s.puan[c] * oran;
          }
          return w * s.puan[kIdx] + (1 - w) * dig;
        });
      }

      var anlik = skorlarAt(wSec);
      var lider = anlik.indexOf(Math.max.apply(null, anlik));
      /* Lider değişim eşiklerini tara */
      var gecisler = [], oncekiL = -1;
      for (var p = 0; p <= 100; p++) {
        var sc = skorlarAt(p / 100);
        var l = sc.indexOf(Math.max.apply(null, sc));
        if (oncekiL !== -1 && l !== oncekiL) gecisler.push({ p: p, eski: veri.secenekler[oncekiL].ad, yeni: veri.secenekler[l].ad });
        oncekiL = l;
      }

      duyOz.innerHTML = "<strong>" + kacis(veri.kriterler[kIdx]) + "</strong> ağırlığı <strong>%" + Math.round(wSec * 100) + "</strong> iken lider: <strong>" + kacis(veri.secenekler[lider].ad) + " (" + trSayi(anlik[lider], 1) + ")</strong>. " +
        (gecisler.length
          ? "Karar değişim eşiği: " + gecisler.map(function (g) { return "<strong>%" + g.p + "</strong> düzeyinde " + kacis(g.eski) + " → " + kacis(g.yeni); }).join("; ") + "."
          : "Bu ölçüt %0’dan %100’e değişse bile lider değişmiyor (karar bu ölçüte karşı tamamen sağlam).");

      var W = 620, H = 185, pL = 42, pR = 16, pT = 18, pB = 28;
      var renkler = ["var(--vurgu)", "var(--camgobegi)", "var(--turuncu)", "var(--mor)"];
      var s0 = skorlarAt(0), s1 = skorlarAt(1);
      var xOf = function (w) { return pL + w * (W - pL - pR); };
      var yOf = function (v) { return H - pB - (v / 100) * (H - pT - pB); };
      var cizgiler = "";
      for (var i = 0; i < n; i++) {
        cizgiler += '<line x1="' + xOf(0).toFixed(1) + '" y1="' + yOf(s0[i]).toFixed(1) + '" x2="' + xOf(1).toFixed(1) + '" y2="' + yOf(s1[i]).toFixed(1) + '" stroke="' + renkler[i % renkler.length] + '" stroke-width="2.5"/>' +
          '<circle cx="' + xOf(wSec).toFixed(1) + '" cy="' + yOf(anlik[i]).toFixed(1) + '" r="4.5" fill="' + renkler[i % renkler.length] + '"/>' +
          '<text class="svg-etiket" x="' + (pL + 6) + '" y="' + (pT + 12 + i * 14) + '" fill="' + renkler[i % renkler.length] + '">■ ' + kacis(veri.secenekler[i].ad) + ": " + trSayi(anlik[i], 1) + "</text>";
      }
      duySvg.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img">' +
        '<line class="svg-izgara" x1="' + pL + '" y1="' + (H - pB) + '" x2="' + (W - pR) + '" y2="' + (H - pB) + '"/>' +
        '<line x1="' + xOf(wSec).toFixed(1) + '" y1="' + pT + '" x2="' + xOf(wSec).toFixed(1) + '" y2="' + (H - pB) + '" stroke="var(--soluk)" stroke-dasharray="3 3"/>' +
        cizgiler +
        '<text class="svg-etiket" x="' + pL + '" y="' + (H - 6) + '">%0</text>' +
        '<text class="svg-etiket" x="' + ((pL + W - pR) / 2).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">' + kacis(veri.kriterler[kIdx]) + " ağırlık payı</text>" +
        '<text class="svg-etiket" x="' + (W - pR) + '" y="' + (H - 6) + '" text-anchor="end">%100</text></svg>';
    }

    duyKrit.addEventListener("change", duyarlilikCiz);
    duyAg.addEventListener("input", duyarlilikCiz);
    $$("[data-m8-preset]").forEach(function (b) {
      b.addEventListener("click", function () {
        veri = JSON.parse(JSON.stringify(sablonlar[b.dataset.m8Preset]));
        $$("[data-m8-preset]").forEach(function (x) { x.classList.toggle("secili", x === b); });
        matrisCiz();
      });
    });
    matrisCiz();
  })();

  /* ==================== MODÜL 9: KELLY ÖLÇÜTÜ & ERGODİSİTE ==================== */
  (function () {
    var pEl = $("#m9-p"), bEl = $("#m9-b"), serEl = $("#m9-sermaye");
    var pVal = $("#m9-p-val"), bVal = $("#m9-b-val");
    var evEl = $("#m9-ev"), tamEl = $("#m9-tam"), yarEl = $("#m9-yarim"), esEl = $("#m9-esik");
    var ozEl = $("#m9-ozet"), egSvg = $("#m9-egri-svg");
    var turEl = $("#m9-tur"), turVal = $("#m9-tur-val"), yolSvg = $("#m9-yol-svg"), simOz = $("#m9-sim-ozet"), mcTab = $("#m9-mc-tablo");

    function logBuyume(f, p, b) {
      if (f <= 0) return 0;
      if (f >= 1) return -Infinity;
      return p * Math.log(1 + b * f) + (1 - p) * Math.log(1 - f);
    }
    function sifirBuyumeEsigi(p, b, fStar) {
      if (fStar <= 0) return 0;
      var lo = fStar, hi = 0.9999;
      if (logBuyume(hi, p, b) > 0) return 1;
      for (var i = 0; i < 40; i++) {
        var mid = 0.5 * (lo + hi);
        if (logBuyume(mid, p, b) > 0) lo = mid; else hi = mid;
      }
      return 0.5 * (lo + hi);
    }

    function hesaplaM9() {
      var p = (+pEl.value || 55) / 100;
      var b = +bEl.value || 1.2;
      var S = Math.max(100, +serEl.value || 1000);
      pVal.textContent = "%" + Math.round(p * 100);
      bVal.textContent = trSayi(b, 1);

      var ev = p * b - (1 - p);
      var fStar = Math.max(0, ev / b);
      var fHalf = fStar / 2;
      var fZero = sifirBuyumeEsigi(p, b, fStar);

      evEl.textContent = (ev >= 0 ? "+" : "") + trSayi(ev, 2);
      tamEl.textContent = trYuzde(fStar, 1);
      yarEl.textContent = trYuzde(fHalf, 1);
      esEl.textContent = fStar > 0 ? trYuzde(fZero, 1) : "%0";

      if (ev <= 0) {
        ozEl.innerHTML = "<strong>Beklenen getiri pozitif değil (" + trSayi(ev, 2) + ").</strong> Kelly ölçütüne göre tek taraflı ya da negatif getirili bir döngüye kaynak/enerji bağlanmamalıdır (<strong>f* = %0</strong>).";
      } else {
        var gFull = logBuyume(fStar, p, b), gHalf = logBuyume(fHalf, p, b);
        ozEl.innerHTML = "Başlangıç <strong>" + S.toLocaleString("tr-TR") + "</strong> birimlik enerji/zaman bütçesinde Tam Kelly <strong>" + Math.round(S * fStar).toLocaleString("tr-TR") + "</strong> birim (" + trYuzde(fStar, 1) + "), <strong>Yarım Kelly</strong> ise <strong>" + Math.round(S * fHalf).toLocaleString("tr-TR") + "</strong> birim (" + trYuzde(fHalf, 1) + ") önerir. Yarım Kelly, sürdürülebilir büyüme hızının <strong>" + trYuzde(gHalf / gFull, 1) + "</strong> kadarını korurken sarsıntı ve tükenmişlik riskini keskin biçimde azaltır. <strong>" + trYuzde(fZero, 1) + "</strong> üstündeki bağlanma oranları zamanla kaynağı tüketir.";
      }

      /* Büyüme eğrisi g(f) */
      var W = 640, H = 185, pL = 48, pR = 16, pT = 18, pB = 28;
      var maxF = Math.min(0.95, Math.max(0.5, fZero * 1.25));
      var gMax = Math.max(0.015, logBuyume(fStar, p, b) * 1.25);
      var gMin = -gMax * 0.9;
      var xm = function (f) { return pL + (f / maxF) * (W - pL - pR); };
      var ym = function (g) { return H - pB - ((sinirla(g, gMin, gMax) - gMin) / (gMax - gMin)) * (H - pT - pB); };
      var pts = [];
      for (var i = 0; i <= 100; i++) {
        var f = (i / 100) * maxF;
        pts.push(xm(f).toFixed(1) + "," + ym(logBuyume(f, p, b)).toFixed(1));
      }
      var y0 = ym(0);
      var isaret = fStar > 0
        ? '<circle cx="' + xm(fHalf).toFixed(1) + '" cy="' + ym(logBuyume(fHalf, p, b)).toFixed(1) + '" r="5" fill="var(--camgobegi)"/>' +
          '<circle cx="' + xm(fStar).toFixed(1) + '" cy="' + ym(logBuyume(fStar, p, b)).toFixed(1) + '" r="5.5" fill="var(--vurgu)"/>' +
          '<circle cx="' + xm(Math.min(maxF, fZero)).toFixed(1) + '" cy="' + y0.toFixed(1) + '" r="5" fill="var(--kirmizi)"/>' +
          '<text class="svg-etiket" x="' + sinirla(xm(fStar) + 6, pL + 4, W - 130).toFixed(1) + '" y="' + Math.max(pT + 11, ym(logBuyume(fStar, p, b)) - 6).toFixed(1) + '">Tam Kelly (' + trYuzde(fStar, 0) + ")</text>"
        : "";
      egSvg.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img">' +
        '<line class="svg-izgara" x1="' + pL + '" y1="' + y0.toFixed(1) + '" x2="' + (W - pR) + '" y2="' + y0.toFixed(1) + '"/>' +
        '<polyline fill="none" stroke="var(--vurgu)" stroke-width="2.5" points="' + pts.join(" ") + '"/>' +
        isaret +
        '<text class="svg-etiket" x="' + pL + '" y="' + (H - 6) + '">%0</text>' +
        '<text class="svg-etiket" x="' + ((pL + W - pR) / 2).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">Bağlanan enerji / zaman payı · Yatay çizginin altı zamanla tüketir</text>' +
        '<text class="svg-etiket" x="' + (W - pR) + '" y="' + (H - 6) + '" text-anchor="end">' + trYuzde(maxF, 0) + "</text></svg>";

      simuleYolM9();
    }

    function simuleYolM9() {
      var p = (+pEl.value || 55) / 100;
      var b = +bEl.value || 1.2;
      var S0 = Math.max(100, +serEl.value || 1000);
      var T = +turEl.value || 100;
      turVal.textContent = T;

      var fStar = Math.max(0, (p * b - (1 - p)) / b);
      var fZero = sifirBuyumeEsigi(p, b, fStar);
      var fAsiri = fStar > 0 ? sinirla(Math.max(fZero * 1.15, fStar * 2.1), 0.15, 0.85) : 0.45;
      var strats = [
        { ad: "Yarım Kelly (" + trYuzde(fStar / 2, 0) + ")", f: fStar / 2, renk: "var(--camgobegi)", yol: [S0] },
        { ad: "Tam Kelly (" + trYuzde(fStar, 0) + ")", f: fStar, renk: "var(--vurgu)", yol: [S0] },
        { ad: "Temkinli %10", f: 0.10, renk: "var(--mor)", yol: [S0] },
        { ad: "Aşırı Bağlanma (" + trYuzde(fAsiri, 0) + ")", f: fAsiri, renk: "var(--kirmizi)", yol: [S0] }
      ];

      for (var t = 1; t <= T; t++) {
        var kaz = Math.random() < p;
        strats.forEach(function (st) {
          var once = st.yol[st.yol.length - 1];
          var yeni = kaz ? once * (1 + b * st.f) : once * (1 - st.f);
          st.yol.push(Math.max(0.01, yeni));
        });
      }

      /* Log ölçekli yol grafiği */
      var W = 640, H = 205, pL = 56, pR = 16, pT = 18, pB = 28;
      var minL = Math.log10(S0 * 0.05), maxL = Math.log10(S0 * 10);
      strats.forEach(function (st) {
        st.yol.forEach(function (v) {
          var lv = Math.log10(Math.max(0.01, v));
          if (lv > maxL) maxL = lv;
          if (lv < minL) minL = lv;
        });
      });
      minL = Math.max(-1, minL - 0.15);
      maxL = maxL + 0.15;
      var xm = function (t) { return pL + (t / T) * (W - pL - pR); };
      var ym = function (v) {
        var lv = Math.log10(Math.max(0.01, v));
        return H - pB - ((lv - minL) / (maxL - minL)) * (H - pT - pB);
      };
      var svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img">' +
        '<line class="svg-izgara" x1="' + pL + '" y1="' + ym(S0).toFixed(1) + '" x2="' + (W - pR) + '" y2="' + ym(S0).toFixed(1) + '"/>';
      strats.forEach(function (st, idx) {
        var pts = st.yol.map(function (v, t) { return xm(t).toFixed(1) + "," + ym(v).toFixed(1); }).join(" ");
        svg += '<polyline fill="none" stroke="' + st.renk + '" stroke-width="2.2" points="' + pts + '"/>' +
          '<text class="svg-etiket" x="' + (pL + 6) + '" y="' + (pT + 10 + idx * 14) + '" fill="' + st.renk + '">■ ' + st.ad + ": " + Math.round(st.yol[T]).toLocaleString("tr-TR") + "</text>";
      });
      svg += '<text class="svg-etiket" x="' + (pL - 6) + '" y="' + (ym(S0) + 4).toFixed(1) + '" text-anchor="end">' + S0 + "</text>" +
        '<text class="svg-etiket" x="' + ((pL + W - pR) / 2).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">Zaman (adım sayısı) · Yatay çizgi: başlangıç enerjisi</text></svg>';
      yolSvg.innerHTML = svg;

      simOz.innerHTML = T + " adım sonundaki tek örnek yaşam yolu: Yarım Kelly <strong>" + Math.round(strats[0].yol[T]).toLocaleString("tr-TR") + "</strong> · Tam Kelly <strong>" + Math.round(strats[1].yol[T]).toLocaleString("tr-TR") + "</strong> · Temkinli %10 <strong>" + Math.round(strats[2].yol[T]).toLocaleString("tr-TR") + "</strong> · Aşırı Bağlanma <strong>" + Math.round(strats[3].yol[T]).toLocaleString("tr-TR") + "</strong>.";
    }

    $("#m9-mc-btn").addEventListener("click", function () {
      var p = (+pEl.value || 55) / 100, b = +bEl.value || 1.2, S0 = Math.max(100, +serEl.value || 1000), T = +turEl.value || 100;
      var fStar = Math.max(0, (p * b - (1 - p)) / b);
      var fZero = sifirBuyumeEsigi(p, b, fStar);
      var fAsiri = fStar > 0 ? sinirla(Math.max(fZero * 1.15, fStar * 2.1), 0.15, 0.85) : 0.45;
      var strats = [
        { ad: "Yarım Kelly (" + trYuzde(fStar / 2, 1) + ")", f: fStar / 2, son: [], cok: 0 },
        { ad: "Tam Kelly (" + trYuzde(fStar, 1) + ")", f: fStar, son: [], cok: 0 },
        { ad: "Temkinli %10", f: 0.10, son: [], cok: 0 },
        { ad: "Aşırı Bağlanma (" + trYuzde(fAsiri, 1) + ")", f: fAsiri, son: [], cok: 0 }
      ];
      var D = 500;
      for (var d = 0; d < D; d++) {
        var vals = [S0, S0, S0, S0];
        for (var t = 0; t < T; t++) {
          var kaz = Math.random() < p;
          for (var s = 0; s < 4; s++) vals[s] = kaz ? vals[s] * (1 + b * strats[s].f) : vals[s] * (1 - strats[s].f);
        }
        for (var k = 0; k < 4; k++) {
          strats[k].son.push(vals[k]);
          if (vals[k] < S0 * 0.25) strats[k].cok++;
        }
      }
      var html = '<table class="veri-tablo"><thead><tr><th>Yaklaşım</th><th>Ortanca (Tipik Birey)</th><th>Topluluk Ortalaması</th><th>Tükenme Riski (&lt;%25)</th></tr></thead><tbody>';
      strats.forEach(function (st) {
        html += "<tr><td><strong>" + st.ad + '</strong></td><td class="mono">' + Math.round(ortanca(st.son)).toLocaleString("tr-TR") +
          '</td><td class="mono">' + Math.round(ortalama(st.son)).toLocaleString("tr-TR") +
          '</td><td class="mono">' + trYuzde(st.cok / D, 1) + "</td></tr>";
      });
      html += "</tbody></table><p class=\"kucuk\" style=\"margin-top:8px\">Aşırı Bağlanma satırına dikkat edin: 500 kişinin ortalaması yüksek görünse bile tek bir bireyin (ortanca) enerjisi çoğu zaman tükenir. Bu yüzden tek yaşamda güvenlik payı şarttır.</p>";
      mcTab.hidden = false;
      mcTab.innerHTML = html;
    });

    var kellyPreset = { iliski: [55, 1.2], proje: [35, 3.0], denge: [52, 1.0], toksik: [40, 1.2] };
    [pEl, bEl, serEl].forEach(function (el) { el.addEventListener("input", hesaplaM9); });
    turEl.addEventListener("input", simuleYolM9);
    $("#m9-sim-btn").addEventListener("click", simuleYolM9);
    $$("[data-m9-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var v = kellyPreset[btn.dataset.m9Preset];
        pEl.value = v[0]; bEl.value = v[1];
        $$("[data-m9-preset]").forEach(function (x) { x.classList.toggle("secili", x === btn); });
        hesaplaM9();
      });
    });
    hesaplaM9();
  })();

  /* ==================== BAŞLAT ==================== */
  ilerlemeGuncelle();
  rota();
})();
