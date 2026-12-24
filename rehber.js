/* Karar Algoritmaları · Etkileşimli Rehber — Doç. Dr. Miraç Barış Usta
   Saf JavaScript, sıfır harici kütüphane, Netlify CSP (script-src 'self') ile tam uyumlu. */
(function () {
  "use strict";

  var kok = document.documentElement;
  kok.classList.add("js");
  var en = kok.getAttribute("lang") === "en";
  function dil(tr, english) { return en ? english : tr; }

  var ANAHTAR = "karar-algoritmalari:v1";
  var TEMEL_BASLIK = document.title;

  function okuDurum() {
    try { return JSON.parse(localStorage.getItem(ANAHTAR) || "{}") || {}; }
    catch (e) { return {}; }
  }
  var durum = okuDurum();
  if (typeof durum !== "object" || Array.isArray(durum)) durum = {};
  // Yenilenen sorularda eski seçenek numaraları artık aynı yanıtı temsil etmiyor.
  if (durum.soruSurumu !== 4) {
    durum.test = {};
    durum.soruSurumu = 4;
  }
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
    return x.toLocaleString(dil("tr-TR", "en-US"), { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function trYuzde(oran, ondalik) {
    if (!isFinite(oran)) return "—";
    var sayi = trSayi(oran * 100, ondalik === undefined ? 1 : ondalik);
    return en ? sayi + "%" : "%" + sayi;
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
  var temaSecBtns = $$("[data-tema-sec]");
  var TEMA_SIRASI = ["light", "sepia", "dark"];
  function aktifTema() {
    if (kok.dataset.theme === "dark" || kok.dataset.theme === "sepia" || kok.dataset.theme === "light") {
      return kok.dataset.theme;
    }
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "sepia";
  }
  function temaEtiket(sonraki) {
    if (sonraki === "sepia") return dil("Sepya", "Sepia");
    if (sonraki === "dark") return dil("Koyu", "Dark");
    return dil("Açık", "Light");
  }
  function temaUygula(t) {
    if (t === "dark" || t === "sepia" || t === "light") kok.dataset.theme = t;
    else {
      var varsayilan = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "sepia";
      kok.dataset.theme = varsayilan;
    }
    var cur = aktifTema();
    var metaRenk = $('meta[name="theme-color"]');
    if (metaRenk) metaRenk.setAttribute("content", cur === "dark" ? "#0f1218" : cur === "sepia" ? "#f3ecdd" : "#f6f5f2");
    temaSecBtns.forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.temaSec === cur ? "true" : "false");
    });
    if (temaBtn) {
      var next = TEMA_SIRASI[(TEMA_SIRASI.indexOf(cur) + 1) % TEMA_SIRASI.length];
      temaBtn.textContent = temaEtiket(next);
      temaBtn.setAttribute("title", dil("Tema: ", "Theme: ") + temaEtiket(cur) + " → " + temaEtiket(next));
    }
  }
  if (durum.tema) temaUygula(durum.tema); else temaUygula(null);
  temaSecBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      var yeni = b.dataset.temaSec;
      durum.tema = yeni;
      yazDurum();
      temaUygula(yeni);
    });
  });
  if (temaBtn) {
    temaBtn.addEventListener("click", function () {
      var cur = aktifTema();
      var yeni = TEMA_SIRASI[(TEMA_SIRASI.indexOf(cur) + 1) % TEMA_SIRASI.length];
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
    if (i > 0) h += '<a href="' + vAdres(gorunumler[i - 1]) + '"><span>' + dil('← Önceki', '← Previous') + '</span>' + kacis(vBaslik(gorunumler[i - 1])) + "</a>";
    if (i < gorunumler.length - 1) h += '<a href="' + vAdres(gorunumler[i + 1]) + '"><span>' + dil('Sonraki →', 'Next →') + '</span>' + kacis(vBaslik(gorunumler[i + 1])) + "</a>";
    nav.innerHTML = h;
  });

  var atifBalon = $("#atif-balon");
  function atifKapat() { if (atifBalon) atifBalon.hidden = true; }

  function goster(ad, alt, odakla) {
    var v = document.getElementById("v-" + ad) || document.getElementById("v-giris");
    ad = v.dataset.view;
    var hedef = alt ? document.getElementById(ad + "-" + alt) : null;
    var bolumler = $$(".adim", v);
    var adim = (hedef && hedef.closest(".adim")) || bolumler[0];
    var ustCubuk = $("[data-ust-ilerleme]");
    if (adim) {
      var aktifAdimIdx = 0;
      bolumler.forEach(function (x, idx) {
        x.hidden = x !== adim;
        if (x === adim) aktifAdimIdx = idx;
      });
      $$(".adimlar a", v).forEach(function (a, i) {
        if (bolumler[i] === adim) a.setAttribute("aria-current", "step");
        else a.removeAttribute("aria-current");
      });
      if (ustCubuk && bolumler.length) ustCubuk.style.width = Math.round(((aktifAdimIdx + 1) / bolumler.length) * 100) + "%";
    } else if (ustCubuk) {
      var topOk = moduller.filter(function (m) { return !!durum.okundu[m.dataset.view]; }).length;
      ustCubuk.style.width = (moduller.length ? Math.round((topOk / moduller.length) * 100) : 0) + "%";
    }
    // Keep the current method and the requested step when switching languages.
    var dilBag = $("a[data-dil]");
    var adres = hedef ? "#/" + ad + "/" + alt : vAdres(v);
    dilBag.setAttribute("href", dil("en.html", "index.html") + adres);
    $$(".dil [aria-current]").forEach(function (a) { a.setAttribute("href", adres); });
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
    atifKapat();
    if (hedef && hedef !== adim) {
      if (hedef.tagName === "DETAILS") hedef.open = true;
      hedef.tabIndex = -1;
      hedef.focus({ preventScroll: true });
      hedef.scrollIntoView({ block: "start" });
    } else {
      window.scrollTo(0, 0);
      if (odakla !== false) {
        var h = adim && alt ? $("h3", adim) : $("h1, h2", v);
        if (h) {
          h.tabIndex = -1;
          h.focus({ preventScroll: true });
        }
      }
    }
  }

  function altBolum(el) {
    var adim = el.closest(".adim");
    return adim ? adim.id.split("-").pop() : null;
  }

  var ilkAcilis = true;
  function rota() {
    var h = location.hash || "";
    var m = h.match(/^#\/([\w-]*)(?:\/([\w-]+))?$/);
    var odak = !ilkAcilis;
    ilkAcilis = false;
    if (!h || h === "#" || (m && !m[1])) return goster("giris", null, odak);
    if (m) return goster(m[1], m[2], odak);
    var el;
    try { el = document.getElementById(decodeURIComponent(h.slice(1))); }
    catch (err) { return goster("giris", null, odak); }
    var v = el && el.closest(".view");
    if (v) {
      goster(v.dataset.view, altBolum(el), false);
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
        btn.textContent = ok ? dil("✓ Bölüm tamamlandı", "✓ Section complete") : dil("Bu bölümü tamamladım", "Mark section complete");
      }
      var navD = $('[data-durum-nav="' + id + '"]');
      if (navD) navD.textContent = ok ? "✓" : "";
      var kartD = $('[data-durum="' + id + '"]');
      if (kartD) kartD.textContent = ok ? dil("✓ Tamamlandı", "✓ Completed") : "";
    });
    var yanP = $("[data-ilerleme]");
    if (yanP) yanP.textContent = dil("Tamamlanan: ", "Completed: ") + tamam + " / " + moduller.length + dil(" bölüm", " sections");
    var yanBar = $("[data-ilerleme-bar]");
    if (yanBar) yanBar.style.width = (moduller.length ? Math.round((tamam / moduller.length) * 100) : 0) + "%";

    var testSayisi = Object.keys(durum.test || {}).length;
    var ilKutu = $("#ilerlemem");
    var ilMetin = $("#ilerleme-metin");
    if (ilKutu && ilMetin) {
      if (tamam > 0 || testSayisi > 0) {
        ilKutu.hidden = false;
        ilMetin.textContent = tamam + " / " + moduller.length + dil(" bölüm tamamlandı · ", " sections complete · ") + testSayisi + dil(" bölüm sorusu yanıtlandı. İlerleme yalnızca bu tarayıcıda saklanır.", " / 18 section questions answered. Progress is saved only in this browser.");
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
      $$(".test-madde[data-modul]").forEach(soruSifirla);
      if ($("#karisik-liste").children.length) karisikTestKur();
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
      atifBalon.innerHTML = '<button type="button" class="kapat" aria-label="' + dil("Kapat", "Close") + '">×</button>' +
        k.innerHTML + '<p style="margin-top:8px"><a href="#/' + "kaynakca" + '">' + dil("Tüm kaynakçayı aç →", "All references →") + '</a></p>';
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
  function aramayaHazirla(s) {
    return katla(s).replace(/[’‘]/g, "'").replace(/[-–—/]/g, " ").replace(/\s+/g, " ").trim();
  }
  var araIndeks = $$("[data-ara], .adim > h3, .adim details > summary, .arac-kutu h4, .adim details p, .alan label").map(function (el) {
    var v = el.closest(".view");
    var ham = ($(".soru", el) || el).textContent.replace(/\s+/g, " ").trim();
    return { el: el, view: v, yer: v ? vBaslik(v) : "", ham: ham, kat: aramayaHazirla(ham) };
  });

  if (araInput && araSonuc) {
    araInput.addEventListener("input", function () {
      var q = araInput.value.trim();
      if (q.length < 2) { araSonuc.hidden = true; araSonuc.innerHTML = ""; return; }
      var qk = aramayaHazirla(q);
      if (!qk) { araSonuc.hidden = true; return; }
      var bulunan = [];
      for (var i = 0; i < araIndeks.length; i++) {
        var idx = araIndeks[i].kat.indexOf(qk);
        if (idx !== -1) bulunan.push({ item: araIndeks[i], idx: idx });
      }
      // Algorithm names take priority over incidental mentions in the text.
      bulunan.sort(function (a,b) {
        return Number(b.item.el.classList.contains("yontem")) - Number(a.item.el.classList.contains("yontem"));
      });
      bulunan = bulunan.slice(0, 10);
      araSonuc.hidden = false;
      if (!bulunan.length) {
        araSonuc.innerHTML = '<p class="bos">' + dil("Eşleşen sonuç bulunamadı.", "No matching results.") + '</p>';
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
            if (b.item.el.classList.contains("pusula-soru")) ornekGoster(b.item.el);
            // Kapalı bir açıklamadaki eşleşmeyi de görünür yap.
            var hedef = b.item.el;
            var ayrinti = hedef.closest("details");
            while (ayrinti) {
              ayrinti.open = true;
              ayrinti = ayrinti.parentElement.closest("details");
            }
            var alt = altBolum(hedef);
            var adres = vAdres(b.item.view) + (alt ? "/" + alt : "");
            if (location.hash !== adres) history.pushState(null, "", adres);
            goster(b.item.view.dataset.view, alt, false);
            if (hedef.tagName !== "BUTTON") hedef.tabIndex = -1;
            hedef.focus({ preventScroll: true });
            hedef.scrollIntoView({ block: "center" });
          }
        });
        araSonuc.appendChild(btn);
      });
    });
    $(".ara").addEventListener("keydown", function (e) {
      if (e.key === "Escape") { araSonuc.hidden = true; araInput.focus(); }
      if (e.key === "Enter" && e.target === araInput && !araSonuc.hidden) {
        var ilk = $("button", araSonuc);
        if (ilk) { e.preventDefault(); ilk.click(); }
      }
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
      et.textContent = bildi ? dil("✓ Doğru", "✓ Correct") : dil("✗ Yeniden düşünelim", "✗ Take another look");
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
    if (skorEl) skorEl.textContent = yanitlanan ? (dil("Doğru: ", "Correct: ") + dogru + " / " + sorular.length) : "";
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
    var rapor = $("#karisik-rapor"), tekrar = new Set();
    rapor.hidden = true;
    rapor.textContent = "";
    function gunc() {
      if (skorEl) skorEl.textContent = dil("Yanıtlanan: ", "Answered: ") + cSay + " / " + havuz.length + dil(" · Doğru: ", " · Correct: ") + dSay;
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
      etiket.textContent = dil("Soru ", "Question ") + (idx + 1) + " / " + havuz.length;
      klon.insertBefore(etiket, klon.firstChild);
      $$("button[data-secenek]", klon).forEach(function (b) {
        b.addEventListener("click", function () {
          var s = +b.dataset.secenek;
          cSay++;
          if (s === +klon.dataset.dogru) dSay++;
          else tekrar.add(v);
          if (cSay === havuz.length) {
            rapor.innerHTML = "<h3>" + dSay + " / " + cSay + dil(" doğru</h3>", " correct</h3>") +
              (tekrar.size ? dil("<p>Tekrar edebileceğiniz konular</p>", "<p>Topics to review</p>") : dil("<p>Bütün soruları doğru yanıtladınız.</p>", "<p>You answered every question correctly.</p>"));
            tekrar.forEach(function (konu) {
              var link = document.createElement("a");
              link.href = vAdres(konu);
              link.textContent = vBaslik(konu);
              rapor.appendChild(link);
            });
            rapor.hidden = false;
            rapor.tabIndex = -1;
            rapor.focus();
          }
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
  var sorular = $$(".pusula-soru");
  function ornekGoster(secili) {
    sorular.forEach(function (soru) {
      soru.setAttribute("aria-expanded", String(secili === soru));
      document.getElementById(soru.getAttribute("aria-controls")).hidden = secili !== soru;
    });
  }
  sorular.forEach(function (soru) {
    soru.addEventListener("click", function () {
      ornekGoster(soru);
      if (window.innerWidth <= 720) soru.scrollIntoView({ block: "start" });
    });
  });
  ornekGoster(sorular[0]);
  $$(".adim a[data-ornek]").forEach(function (link) {
    link.addEventListener("click", function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      var no = link.getAttribute("href").split("/")[1].split("-")[1];
      var ornek = $('[data-m' + no + '-preset="' + link.dataset.ornek + '"]');
      if (ornek) ornek.click();
    });
  });

  var pusulaKap = $("#pusula-kap");
  var pusulaBaslangic = {
    soru: dil("Hangi sorunu çözmek istiyorsunuz?", "What are you trying to do?"),
    secenekler: [
      { baslik: dil("Bir seçim yapmak", "Make a choice"), acik: dil("Şimdi seçmek, beklemek veya yeni seçenekleri denemek", "Choose now, wait or try another option"), sonraki: "sirali" },
      { baslik: dil("Sınırlı alanı veya zamanı kullanmak", "Manage limited time or space"), acik: dil("Sırayı belirlemek veya bilgiye erişimi hızlandırmak", "Order tasks or retrieve information faster"), sonraki: "zaman" },
      { baslik: dil("Yeni bilgiyi değerlendirmek", "Assess new information"), acik: dil("Olasılığı güncellemek veya bir tahmini sınamak", "Update a probability or check a prediction"), sonraki: "bilgi" },
      { baslik: dil("Bir planı değerlendirmek", "Evaluate a plan"), acik: dil("Daha iyi bir çözüm aramak, öncelikleri tartmak veya riski sınırlamak", "Search for a better solution, weigh priorities or limit risk"), sonraki: "plan" }
    ]
  };
  function secim(no) {
    var giris = $("#v-modul-" + no + " .oturum-bas");
    return { baslik: $(".slogan", giris).textContent, acik: $(".yontem", giris).textContent, modul: "modul-" + no };
  }
  var pusulaDallar = {
    sirali: { soru: dil("Bir kez mi yoksa tekrar tekrar mı seçeceksiniz?", "Will you choose once or repeatedly?"), secenekler: [1,2].map(secim) },
    zaman: { soru: dil("Zaman mı, yer mi sınırlı?", "Is time or space limited?"), secenekler: [3,4].map(secim) },
    bilgi: { soru: dil("Bir bulguyu mu, bir tahmini mi değerlendiriyorsunuz?", "Are you assessing a finding or a prediction?"), secenekler: [5,6].map(secim) },
    plan: { soru: dil("Planınızla ilgili hangi soruyu soruyorsunuz?", "What do you want to know about your plan?"), secenekler: [7,8,9].map(secim) }
  };
  function pusulaCiz(dal) {
    if (!pusulaKap) return;
    var veri = dal ? pusulaDallar[dal] : pusulaBaslangic;
    var html = '<p class="ust-baslik">' + dil("Adım ", "Step ") + (dal ? "2 / 2" : "1 / 2") + "</p>" +
      '<h3 tabindex="-1">' + kacis(veri.soru) + "</h3>" +
      '<div class="pusula-secenek">';
    veri.secenekler.forEach(function (s, idx) {
      html += '<button type="button" class="pusula-kart" data-p-idx="' + idx + '">' +
        "<strong>" + kacis(s.baslik) + "</strong><span>" + kacis(s.acik) + "</span></button>";
    });
    html += "</div>";
    if (dal) html += '<div class="dugme-satir"><button type="button" class="dugme dugme-ikincil dugme-kucuk" id="pusula-geri">' + dil("← İlk soruya dön", "← First question") + '</button></div>';
    pusulaKap.innerHTML = html;
    if (pusulaKap.closest(".aktif")) $("h3", pusulaKap).focus();
    $$(".pusula-kart", pusulaKap).forEach(function (b) {
      b.addEventListener("click", function () {
        var sec = veri.secenekler[+b.dataset.pIdx];
        if (sec.sonraki) { pusulaCiz(sec.sonraki); return; }
        var bolum = document.getElementById("v-" + sec.modul);
        var giris = $(".oturum-bas", bolum);
        var fikir = $("#"+sec.modul+"-kural > p", bolum);
        pusulaKap.innerHTML = '<h3 tabindex="-1" class="yontem">' + $(".yontem", giris).innerHTML + "</h3>" +
          '<p class="karar-ozet">' + kacis(fikir.textContent.trim()) + "</p>" +
          '<div class="dugme-satir">' +
          '<a class="dugme dugme-vurgu" href="#/' + sec.modul + '">' + dil("Yöntemi incele", "Explore the method") + ' →</a>' +
          '<button type="button" class="dugme dugme-ikincil" id="pusula-bastan">' + dil("Başka bir konu seç", "Choose another topic") + '</button></div>';
        $("h3", pusulaKap).focus();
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
      geriVal.textContent = trYuzde(p, 0);

      var enIyiR = 0, enIyiP = 1 / N;
      var dizi = [];
      for (var r = 0; r <= N; r++) {
        var prob = kesinBasari(N, r, p);
        dizi.push({ r: r, prob: prob });
        if (prob > enIyiP + 1e-12) { enIyiP = prob; enIyiR = r; }
      }
      var asimp = Math.exp(p - 1);
      var birimMap = dil({ aday: "kişi", yil: "yıl", ay: "ay", gun: "gün" },
        { aday: "candidate", yil: "year", ay: "month", gun: "day" });
      var birim = birimMap[tur] || birimMap.aday;
      var baslangic = Math.min(N, enIyiR + 1);

      esikEl.textContent = enIyiR + " " + birim + (en && enIyiR !== 1 ? "s" : "");
      asimpEl.textContent = trYuzde(asimp, 1);
      olEl.textContent = trYuzde(enIyiP, 1);
      rastEl.textContent = trYuzde(1 / N, 1);

      if (enIyiR >= N) {
        ozetEl.innerHTML = dil(
          "Bu koşullarda model, <strong>" + N + " seçeneğin tümünü</strong> karşılaştırdıktan sonra en iyisine dönmeyi önerir.",
          "Here the model favors comparing <strong>all " + N + " options</strong> and then trying to return to the best one.");
      } else {
        ozetEl.innerHTML = dil(
          "İlk <strong>" + enIyiR + " seçeneği</strong> karşılaştırın. <strong>" + baslangic + ". seçenekten</strong> başlayarak ilk grubun en iyisini geçen ilk seçenekte durun.",
          (enIyiR === 1 ? "Use the first option as your benchmark. " : "Compare the first <strong>" + enIyiR + " options</strong> to set your benchmark. ") + "Starting with <strong>option " + baslangic + "</strong>, take the first one to beat it.");
        ozetEl.innerHTML += p > 0
          ? dil(" Kimse ölçütü aşmazsa ilk grubun en iyisine dönme şansınız " + trYuzde(p, 0) + ".",
            " If no option beats the benchmark, you have a " + trYuzde(p, 0) + " chance of returning to the best option in the first group.")
          : dil(" Kimse ölçütü aşmazsa ve seçim zorunluysa son seçenek kalır.", " If no option beats the benchmark and you must choose, take the last option.");
      }
      if (tur !== "aday") ozetEl.innerHTML += dil(
        " Her " + birim + " için tek bir seçenek varsayıldı.",
        " The model assumes one new option per " + birim + ".");
      ozetEl.innerHTML += dil(
        " Bu kuralla en iyi seçeneği bulma olasılığı <strong>" + trYuzde(enIyiP, 1) + "</strong>. Rastgele seçimde bu olasılık " + trYuzde(1 / N, 1) + ".",
        " The chance of choosing the best option is <strong>" + trYuzde(enIyiP, 1) + "</strong> with this rule and " + trYuzde(1 / N, 1) + " with random selection.");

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
      var midY = H - padB - 0.5 * (H - padT - padB);
      var alanPts = padL + "," + (H - padB) + " " + pts + " " + (W - padR) + "," + (H - padB);

      svgKap.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img">' +
        (enIyiR > 0 ? '<rect x="' + padL + '" y="' + padT + '" width="' + Math.max(0, ox - padL).toFixed(1) + '" height="' + (H - padT - padB) + '" fill="var(--vurgu-acik)" opacity="0.55"/>' : "") +
        '<line class="svg-izgara" x1="' + padL + '" y1="' + midY.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + midY.toFixed(1) + '" stroke-dasharray="2 4"/>' +
        '<line class="svg-izgara" x1="' + padL + '" y1="' + (H - padB) + '" x2="' + (W - padR) + '" y2="' + (H - padB) + '"/>' +
        '<line class="svg-izgara" x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (H - padB) + '"/>' +
        '<polygon points="' + alanPts + '" fill="var(--vurgu)" opacity="0.11"/>' +
        '<line x1="' + padL + '" y1="' + ry.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + ry.toFixed(1) + '" stroke="var(--soluk)" stroke-dasharray="4 4" stroke-width="1.2"/>' +
        '<text class="svg-etiket" x="' + (W - padR - 4) + '" y="' + (ry - 5).toFixed(1) + '" text-anchor="end">' + dil("Rastgele", "Random") + ' (' + trYuzde(1 / N, 1) + ")</text>" +
        '<polyline fill="none" stroke="var(--vurgu)" stroke-width="2.6" stroke-linejoin="round" points="' + pts + '"/>' +
        '<line x1="' + ox.toFixed(1) + '" y1="' + oy.toFixed(1) + '" x2="' + ox.toFixed(1) + '" y2="' + (H - padB) + '" stroke="var(--camgobegi)" stroke-dasharray="3 3" stroke-width="1.6"/>' +
        '<circle cx="' + ox.toFixed(1) + '" cy="' + oy.toFixed(1) + '" r="10" fill="var(--camgobegi)" opacity="0.18"/>' +
        '<circle cx="' + ox.toFixed(1) + '" cy="' + oy.toFixed(1) + '" r="5.5" fill="var(--camgobegi)" stroke="var(--kart)" stroke-width="1.5"/>' +
        '<text class="svg-deger" x="' + sinirla(ox + 10, padL + 4, W - 170).toFixed(1) + '" y="' + Math.max(padT + 12, oy - 8).toFixed(1) + '">' + dil("En iyi eşik", "Best cutoff") + ' · ' + enIyiR + " (" + trYuzde(enIyiP, 1) + ")</text>" +
        '<text class="svg-etiket" x="' + padL + '" y="' + (H - 8) + '">0</text>' +
        '<text class="svg-etiket" x="' + ((padL + W - padR) / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' + dil("İlk grubun büyüklüğü (" + birim, "First group size (" + birim + "s") + ")</text>" +
        '<text class="svg-etiket" x="' + (W - padR) + '" y="' + (H - 8) + '" text-anchor="end">' + N + "</text>" +
        '<text class="svg-etiket" x="' + (padL - 6) + '" y="' + (padT + 4) + '" text-anchor="end">' + trYuzde(maxY, 0) + "</text>" +
        '<text class="svg-etiket" x="' + (padL - 6) + '" y="' + (H - padB) + '" text-anchor="end">' + trYuzde(0, 0) + '</text>' +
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
        btn.innerHTML = '<span class="k-no">' + dil("Görüşme ", "Interview ") + (i + 1) + "</span>" +
          '<span class="k-puan">' + (gorunur ? puanlar[i] : "?") + "</span>" +
          '<span class="k-bar" aria-hidden="true"><i style="width:' + (gorunur ? puanlar[i] : 0) + '%"></i></span>';
        kutularKap.appendChild(btn);
      }
      if (!bitti) {
        var kiyas = sira === 0 ? dil("İlk görüşme olduğu için henüz karşılaştırma yapamazsınız.", "This is your first interview. There is no one to compare with yet.") :
          puanlar[sira] >= simdiyeEnIyi ? dil("Şimdiye kadarki en yüksek puan.", "This is the highest score so far.") : (dil("Şimdiye kadarki en yüksek puan ", "The highest score so far is ") + simdiyeEnIyi + ".");
        durumEl.innerHTML = "<strong>" + dil((sira + 1) + ". görüşme · " + puanlar[sira] + " puan.",
          "Interview " + (sira + 1) + " · Score " + puanlar[sira] + ".") + "</strong> " + kiyas +
          (sira === KUTU_N - 1 ? dil(" Son adaya geldiniz. Seçimi tamamlamak için teklif verin.",
            " This is the last candidate. Make an offer to finish.") : "");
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
        oyunSonuc.innerHTML = en
          ? (secilen === enIyiIdx
            ? "<strong>You chose the top candidate (score " + enIyiPuan + ").</strong> "
            : "Your candidate scored <strong>" + puanlar[secilen] + "</strong> and ranked <strong>" + siralama + " of 15</strong>. Candidate " + (enIyiIdx + 1) + " had the highest score (" + enIyiPuan + "). ") +
            "The highest score in the first five interviews was " + ref + ". " +
            (puanlar[kuralIdx] > ref
              ? "The rule would select <strong>candidate " + (kuralIdx + 1) + "</strong>, the first to beat it (score " + puanlar[kuralIdx] + ")."
              : "Nobody beat that score, so the rule would select <strong>the last candidate</strong> (score " + puanlar[kuralIdx] + ").")
          : (secilen === enIyiIdx
            ? "<strong>En yüksek puanlı adayı seçtiniz (" + enIyiPuan + " puan).</strong> "
            : "Seçtiğiniz aday <strong>" + puanlar[secilen] + " puanla " + siralama + ". sırada.</strong> En yüksek puanı " + (enIyiIdx + 1) + ". aday aldı (" + enIyiPuan + " puan). ") +
            "İlk 5 görüşmede en yüksek puan " + ref + " idi. " +
            (puanlar[kuralIdx] > ref
              ? "Kural, bu puanı ilk aşan <strong>" + (kuralIdx + 1) + ". adayı</strong> seçerdi (" + puanlar[kuralIdx] + " puan)."
              : "Kimse bu puanı aşmadığı için kurala göre <strong>son aday</strong> seçilirdi (" + puanlar[kuralIdx] + " puan).");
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
      mcSonuc.innerHTML = dil(
        "Bilgisayar 15 kişilik <strong>1.000 grup</strong> oluşturdu. İlk 5 görüşmeyi karşılaştırmaya ayıran kural " + kuralEnIyi + " grupta, rastgele seçim ise " + rastEnIyi + " grupta en yüksek puanlı adayı buldu. İlk üçten birini seçme oranı bu kuralla " + trYuzde(kuralIlk3 / D, 1) + ", rastgele seçimle " + trYuzde(rastIlk3 / D, 1) + ". Her denemede sonuçlar biraz değişebilir.",
        "The computer simulated <strong>1,000 groups</strong> of 15 candidates. The rule that observes the first five found the best candidate in " + kuralEnIyi + " groups. Random selection found the best in " + rastEnIyi + ". The chance of selecting one of the top three was " + trYuzde(kuralIlk3 / D, 1) + " with the rule and " + trYuzde(rastIlk3 / D, 1) + " with random selection. Results vary from run to run.");

      var W = 560, H = 128;
      var barlar = [
        { ad: dil("Kuralla en iyi aday", "Best with rule"), v: kOran, renk: "var(--vurgu)" },
        { ad: dil("Rastgele en iyi aday", "Best by chance"), v: rOran, renk: "var(--soluk)" },
        { ad: dil("Kuralla ilk üçten biri", "Top three with rule"), v: kuralIlk3 / D, renk: "var(--camgobegi)" }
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
      var ilkKesif = T <= K ? T : sinirla(Math.round(K * (1 + c * Math.log(oran))), K, T - 1);
      ktEl.textContent = ilkKesif + dil(" hafta (", " weeks (") + trYuzde(ilkKesif / T, 0) + ")";
      koEl.textContent = trSayi(oran, 1) + dil(" hafta / seçenek", " weeks per option");
      fazaEl.textContent = T < K ? dil("Süre yetersiz", "Not enough time") : (T - ilkKesif) + dil(" hafta", T - ilkKesif === 1 ? " week" : " weeks");
      ozEl.textContent = en
        ? (T < K
          ? "There are " + K + " options and only " + T + " weeks. Try up to " + T + " different options or shorten the list."
          : T === K ? "Trying each option once leaves no time to repeat a choice."
          : "Try each option once in the first " + K + " weeks. This plan sets aside " + ilkKesif + " weeks in total for exploration. That leaves " + (T - ilkKesif) + (T - ilkKesif === 1 ? " week" : " weeks") + " to repeat your preferred option.")
        : T < K
          ? T + " haftada " + K + " seçeneğin hepsini deneyemezsiniz. En çok " + T + " farklı seçeneği deneyebilir veya listeyi daraltabilirsiniz."
          : T === K ? "Her seçeneği bir kez denerseniz tekrara zaman kalmaz."
          : "İlk " + K + " haftada her seçeneği bir kez deneyebilirsiniz. Bu örnek planda karşılaştırmaya toplam " + ilkKesif + " hafta ayrılıyor. Tercih ettiğiniz yöntemi tekrarlamak için " + (T - ilkKesif) + " hafta kalıyor.";

      var W = 640, H = 185, padL = 44, padR = 16, padT = 18, padB = 30;
      var maxN = Math.min(T, 40);
      var pts = [], maxB = c * Math.sqrt(Math.log(T));
      for (var n = 1; n <= maxN; n++) {
        var bonus = c * Math.sqrt(Math.log(T) / n);
        var x = padL + ((n - 1) / (maxN - 1)) * (W - padL - padR);
        var y = H - padB - (bonus / (maxB * 1.1)) * (H - padT - padB);
        pts.push(x.toFixed(1) + "," + y.toFixed(1));
      }
      var alanM2 = padL + "," + (H - padB) + " " + pts.join(" ") + " " + (W - padR) + "," + (H - padB);
      svgKap.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img">' +
        '<line class="svg-izgara" x1="' + padL + '" y1="' + (H - padB) + '" x2="' + (W - padR) + '" y2="' + (H - padB) + '"/>' +
        '<line class="svg-izgara" x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (H - padB) + '"/>' +
        '<polygon points="' + alanM2 + '" fill="var(--vurgu)" opacity="0.1"/>' +
        '<polyline fill="none" stroke="var(--vurgu)" stroke-width="2.5" points="' + pts.join(" ") + '"/>' +
        '<text class="svg-etiket" x="' + padL + '" y="' + (H - 8) + '">n=1</text>' +
        '<text class="svg-etiket" x="' + ((padL + W - padR) / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' + dil("Bir yöntemin denenme sayısı · Toplam hafta ", "Times an option was tried · Total weeks ") + T + "</text>" +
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

    /* 30 haftalık eğitim veya sosyal çevre oyunu ve 500 tekrarlı karşılaştırma */
    var TUR_MAX = 30;
    var temalar = {
      iliski: {
        adlar: dil(["Yeni tanışıklıklar", "Eski dostlar", "İlgi kulübü", "Bire bir sohbet"],
          ["New acquaintances", "Old friends", "Interest group", "One-on-one chat"]),
        acik: dil("Her hafta bir sosyal ortam seçin. Hedefiniz keyifli bir akşam geçirmek. Kartlarda kaç denemenizin keyifli geçtiğini ve oranını izleyin. 30 haftanın sonunda her ortama rastgele atanan olasılıkları göreceksiniz.",
          "Choose a social activity each week. Your goal is an enjoyable evening. The cards show how often each choice worked out and the success rate. After 30 weeks you can see the probabilities the game randomly assigned to each activity.")
      },
      klinik: {
        adlar: dil(["Olgu tartışması", "Rol canlandırma", "Küçük grup", "Soru ve yanıt"],
          ["Case discussion", "Role-play", "Small group", "Questions and answers"]),
        acik: $("#m2-tema-acik").textContent
      }
    };
    var aktifTema = "klinik";
    var adlar = temalar[aktifTema].adlar;
    var sonHafta = $("#m2-son-hafta");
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
      sonHafta.hidden = sonIdx < 0;
      if (sonIdx >= 0) sonHafta.textContent = dil(
        (TUR_MAX - kalan) + ". hafta · " + adlar[sonIdx] + (sonKaz ? " ile hedefe ulaştınız." : " ile hedefe ulaşamadınız."),
        "Week " + (TUR_MAX - kalan) + " · " + adlar[sonIdx] + (sonKaz ? " · Target met." : " · Target missed."));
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
        var gozYuzde = deneme[i] ? Math.round((basari[i] / deneme[i]) * 100) : 0;
        btn.innerHTML = '<span class="h-ad">' + adlar[i] + "</span>" +
          '<span class="h-oran">' + gozOran + "</span>" +
          '<span class="h-bar" aria-hidden="true"><i style="width:' + gozYuzde + '%"></i></span>' +
          '<span class="h-deneme">' + basari[i] + " / " + deneme[i] + dil(" deneme", deneme[i] === 1 ? " attempt" : " attempts") + "</span>" +
          (kalan === 0 ? '<span class="kucuk mono">' + dil("Oyundaki olasılık ", "Probability in this game ") + trYuzde(gercekP[i], 0) + "</span>" : "");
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
              oyunSon.innerHTML = dil(
                "30 haftanın <strong>" + toplam + "</strong> haftasında hedefe ulaştınız. Bu oyunda en yüksek olasılık <strong>“" + adlar[enIyiIdx] + "”</strong> seçeneğine aitti (%78). Hep bu seçeneği kullansaydınız birçok oyunun ortalamasında " + trSayi(enIyiBek, 1) + " hafta hedefe ulaşmanız beklenirdi. Olasılıklar oyun için üretildi.",
                "You met the target in <strong>" + toplam + " of 30 weeks</strong>. The best option in this game was <strong>“" + adlar[enIyiIdx] + "”</strong> (78%). Choosing it every week would produce an average of " + trSayi(enIyiBek, 1) + " successful weeks over many games. These probabilities are fictional.");
              mcSon.hidden = true;
              mcSvg.hidden = true;
              oyunSon.innerHTML += dil(" Kendi sonucunuzu grafikte görmek için dört kuralı karşılaştırın.", " Compare the four rules to see your own result on the chart.");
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
        { k: "thompson", ad: dil("Thompson örneklemesi", "Thompson Sampling"), renk: "var(--camgobegi)" },
        { k: "ucb", ad: dil("Üst güven sınırı (UCB1)", "Upper Confidence Bound"), renk: "var(--vurgu)" },
        { k: "eps", ad: dil("%15 rastgele seçim", "15% random selection"), renk: "var(--mor)" },
        { k: "rastgele", ad: dil("Rastgele seçim", "Random selection"), renk: "var(--soluk)" }
      ];
      var sonuclar = pols.map(function (p) {
        var t = 0;
        for (var i = 0; i < D; i++) t += haydutSimuleEt(p.k, gercekP, TUR_MAX);
        return { ad: p.ad, ort: t / D, renk: p.renk };
      });
      var thOrt = sonuclar[0].ort, rastOrt = sonuclar[3].ort;
      var kahin = Math.max.apply(null, gercekP) * TUR_MAX;
      if (kalan === 0) sonuclar.unshift({ ad: dil("Sizin sonucunuz (1 oyun)", "Your result (one game)"), ort: toplam, renk: "var(--turuncu)" });
      sonuclar.push({ ad: dil("Her hafta %78 ile beklenti", "Expected at 78% weekly"), ort: kahin, renk: "var(--yesil)" });

      mcSon.hidden = false;
      mcSon.innerHTML = en
        ? "The computer ran <strong>500 games</strong> per rule. Over 30 weeks, Thompson Sampling met the target in an average of <strong>" + trSayi(thOrt, 1) + " weeks</strong> and random selection in <strong>" + trSayi(rastOrt, 1) + " weeks</strong>. " +
          (kalan === 0 ? "Your score comes from one game, so chance can have a large effect." : "Finish your game and run the comparison again to include your score.")
        : "Bilgisayar her kuralı <strong>500 kez</strong> denedi. Otuz haftada hedefe ulaşma ortalaması Thompson örneklemesiyle <strong>" + trSayi(thOrt, 1) + " hafta</strong>, rastgele seçimle <strong>" + trSayi(rastOrt, 1) + " hafta</strong> oldu. " +
          (kalan === 0 ? "Sizin sonucunuz tek bir oyuna ait. Bir oyunda şansın etkisi büyük olabilir." : "Oyunu bitirip karşılaştırmayı tekrarladığınızda kendi sonucunuzu da grafikte görebilirsiniz.");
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
        { ad: dil("Toplantı notları", "Meeting notes"), p: 1, w: 10, d: 2 },
        { ad: dil("Eğitim programı", "Teaching schedule"), p: 2, w: 8, d: 4 },
        { ad: dil("Birim faaliyet raporu", "Department report"), p: 2, w: 7, d: 5 },
        { ad: dil("Seminer hazırlığı", "Seminar preparation"), p: 3, w: 9, d: 7 },
        { ad: dil("Arşiv düzenlemesi", "Organize the archive"), p: 4, w: 4, d: 9 }
      ],
      iliski: [
        { ad: dil("Akşam planı", "Evening plans"), p: 1.5, w: 10, d: 3 },
        { ad: dil("Okul hazırlıkları", "Prepare for school"), p: 2, w: 9, d: 4 },
        { ad: dil("Hafta sonu gezi planı", "Plan a weekend trip"), p: 2, w: 8, d: 5 },
        { ad: dil("Haftalık iş planı", "Weekly work plan"), p: 3, w: 7, d: 7 },
        { ad: dil("Haftalık ev düzeni ve dinlenme", "Chores and downtime"), p: 4, w: 5, d: 10 }
      ],
      akademik: [
        { ad: dil("Etik kurul revizyonu", "Ethics board revisions"), p: 1, w: 8, d: 3 },
        { ad: dil("Hakem yanıtı düzeltmesi", "Response to reviewers"), p: 2, w: 9, d: 5 },
        { ad: dil("Asistan seminer hazırlığı", "Residents’ seminar"), p: 3, w: 7, d: 6 },
        { ad: dil("Hasta izlem verisi analizi", "Analyze follow-up data"), p: 5, w: 8, d: 10 },
        { ad: dil("Makale tartışma bölümü", "Draft the discussion"), p: 6, w: 10, d: 14 }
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
      var labels = { ad: dil("Rutin iş", "Task"), p: dil("Süre (saat)", "Duration (hours)"), w: dil("Önem (1–10)", "Importance (1–10)"), d: dil("Teslime kalan süre (saat)", "Hours until deadline") };
      tbody.innerHTML = "";
      gorevler.forEach(function (g, idx) {
        var tr = document.createElement("tr");
        tr.innerHTML = '<td><input type="text" value="' + kacis(g.ad) + '" data-alan="ad"></td>' +
          '<td><input type="number" min="0.5" max="40" step="0.5" value="' + g.p + '" data-alan="p"></td>' +
          '<td><input type="number" min="1" max="10" step="1" value="' + g.w + '" data-alan="w"></td>' +
          '<td><input type="number" min="1" max="100" step="0.5" value="' + g.d + '" data-alan="d"></td>' +
          '<td><button type="button" class="sil-btn" aria-label="' + dil("Görevi sil", "Delete task") + '">×</button></td>';
        $$("input", tr).forEach(function (inp) {
          inp.setAttribute("aria-label", labels[inp.dataset.alan] + " (" + (idx + 1) + ")");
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
      // Bu araç rutin işler içindir. Açıkça acil olarak girilmiş işleri sıralama.
      if (gorevler.some(function (g) { return /(^|[^a-z])(acil|intihar|oz[ -]?kiyim|yasamsal risk|hayati risk|kendine zarar|triyaj|urgent|emergenc|suicid|self[ -]?harm|triage|life[ -]?threat|resuscitat|cardiac arrest)/.test(katla(g.ad)); })) {
        metKap.textContent = ganttKap.textContent = "";
        ozEl.textContent = dil("Sıralama durduruldu. Acil durumları bu rutin iş listesinden çıkarın. Bu araç klinik triyaj için kullanılamaz.", "Scheduling stopped. Remove urgent tasks from this routine list. Do not use this tool for clinical triage.");
        return;
      }
      if ($$("input[type=number]", tbody).some(function (inp) { return !inp.value || (inp.validity && !inp.validity.valid); })) {
        metKap.textContent = ganttKap.textContent = "";
        ozEl.textContent = dil("Süre için 0,5–40 saat, önem için 1–10 arasında tam sayı, teslim için 1–100 saat girin. Süreleri yarım saatlik adımlarla yazabilirsiniz.", "Enter 0.5–40 hours for duration, a whole number from 1 to 10 for importance, and 1–100 hours until the deadline. You can enter times in half-hour increments.");
        return;
      }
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
        { k: "wspt", ad: dil("Önem ve süre (Smith)", "Importance per hour (Smith)"), vur: dil("Yük: ", "Score: ") + trSayi(son.wspt.topAgir, 0), alt: son.wspt.geciken + dil(" iş geç · en fazla ", " late · up to ") + trSayi(son.wspt.maxGec, 1) + dil(" sa", " h") },
        { k: "edd", ad: dil("Teslim sırası (EDD)", "Deadline order (EDD)"), vur: dil("En uzun gecikme ", "Longest delay: ") + trSayi(son.edd.maxGec, 1) + dil(" sa", " h"), alt: son.edd.geciken + dil(" iş geç · yük ", " late · score ") + trSayi(son.edd.topAgir, 0) },
        { k: "moore", ad: dil("Zamanında bitenler (Moore)", "On-time tasks (Moore)"), vur: (list.length - son.moore.geciken) + " / " + list.length + dil(" zamanında", " on time"), alt: son.moore.geciken + dil(" iş geç · yük ", " late · score ") + trSayi(son.moore.topAgir, 0) },
        { k: "girilen", ad: dil("Girdiğiniz sıra", "Your order"), vur: dil("Yük: ", "Score: ") + trSayi(son.girilen.topAgir, 0), alt: son.girilen.geciken + dil(" iş geç · en fazla ", " late · up to ") + trSayi(son.girilen.maxGec, 1) + dil(" sa", " h") }
      ];
      metKap.innerHTML = kartBilgi.map(function (k) {
        return '<div class="metrik' + (k.k === secilen ? " vurgu" : "") + '"><span class="m-etiket">' + k.ad + '</span><span class="m-deger" style="font-size:17px">' + k.vur + '</span><span class="m-alt">' + k.alt + "</span></div>";
      }).join("");

      var aktif = son[secilen];
      ozEl.innerHTML = "<strong>" + (list.length - aktif.geciken) + " / " + list.length + dil(" iş zamanında bitiyor.</strong> ", " tasks finish on time.</strong> ") +
        (aktif.geciken ? dil("En uzun gecikme ", "Longest delay: ") + trSayi(aktif.maxGec, 1) + dil(" saat.", " h.") : dil("Teslim süresini aşan iş yok.", "All deadlines are met.")) + "<br>" +
        aktif.bloklar.map(function (b, i) { return (i + 1) + ". " + kacis(b.ad) + (b.gec > 0 ? " (" + trSayi(b.gec, 1) + dil(" saat geç)", " h late)") : " ✓"); }).join("<br>");

      /* Gantt SVG */
      var W = 640, satirH = 34, padL = 175, padR = 66, padT = 16, padB = 26;
      var H = padT + padB + aktif.bloklar.length * satirH;
      var maxT = Math.max(aktif.topSure, Math.max.apply(null, list.map(function (g) { return g.d; })));
      var xOf = function (t) { return padL + (t / maxT) * (W - padL - padR); };
      var svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + kacis(ganttKap.getAttribute("aria-label")) + '">';
      aktif.bloklar.forEach(function (b, idx) {
        var y = padT + idx * satirH;
        var x1 = xOf(b.bas), x2 = xOf(b.bit), xd = xOf(b.d);
        var renk = b.gec > 0 ? "var(--kirmizi)" : "var(--vurgu)";
        var adKisa = b.ad.length > 22 ? b.ad.slice(0, 21) + "…" : b.ad;
        svg += '<text class="svg-etiket" x="' + (padL - 8) + '" y="' + (y + 16) + '" text-anchor="end">' + kacis(adKisa) + "</text>" +
          '<rect x="' + x1.toFixed(1) + '" y="' + (y + 3) + '" width="' + Math.max(4, x2 - x1).toFixed(1) + '" height="20" rx="5" fill="' + renk + '" opacity="0.88"/>' +
          '<line x1="' + xd.toFixed(1) + '" y1="' + y + '" x2="' + xd.toFixed(1) + '" y2="' + (y + 26) + '" stroke="var(--camgobegi)" stroke-width="2" stroke-dasharray="2 2"/>' +
          '<text class="svg-etiket" x="' + (x2 + 4).toFixed(1) + '" y="' + (y + 16) + '">' + trSayi(b.bit, 1) + dil(" sa</text>", " h</text>");
      });
      svg += '<line class="svg-izgara" x1="' + padL + '" y1="' + (H - padB) + '" x2="' + (W - padR) + '" y2="' + (H - padB) + '"/>' +
        '<text class="svg-etiket" x="' + padL + '" y="' + (H - 8) + '">' + dil("0 sa", "0 h") + '</text>' +
        '<text class="svg-etiket" x="' + ((padL + W - padR) / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' + dil("Kesikli çizgi teslim zamanını gösterir", "Dashed lines mark deadlines") + '</text>' +
        '<text class="svg-etiket" x="' + (W - padR) + '" y="' + (H - 8) + '" text-anchor="end">' + trSayi(maxT, 1) + dil(" sa</text></svg>", " h</text></svg>");
      ganttKap.innerHTML = svg;
    }

    $("#m3-ekle-btn").addEventListener("click", function () {
      gorevler.push({ ad: dil("Yeni görev ", "New task ") + (gorevler.length + 1), p: 2, w: 5, d: 8 });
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
      malVal.textContent = c + dil(" dk", " min");
      bolVal.textContent = trSayi(s, 1) + dil(" / sa", " / h");
      var kayipOran = Math.min(1, (s * c) / 60);
      var verimOran = 1 - kayipOran;
      var netH = H * verimOran, kayH = H * kayipOran;
      verSa.textContent = trSayi(netH, 1) + dil(" sa", " h");
      kaySa.textContent = trSayi(kayH, 1) + dil(" sa", " h");
      verYz.textContent = trYuzde(verimOran, 0);
      var dakika = s * c;
      thrOz.innerHTML = dakika > 60
        ? dil(
          "Bu değerlerle bir saatte " + trSayi(dakika, 1) + " dakika gerekir. <strong>Kesintiler bir saate sığmıyor.</strong> Süreyi veya sıklığı yeniden değerlendirin. Grafikteki sıfır, hesaplamanın alt sınırıdır.",
          "These settings would require " + trSayi(dakika, 1) + " minutes per hour. <strong>That exceeds the time available.</strong> Check how often interruptions occur and how long it takes to refocus. The graph stops at zero."
        )
        : dil(
          "Her saatin <strong>" + trSayi(dakika, 1) + " dakikası</strong> işe dönmekle geçerse " + trSayi(H, 1) + " saat içinde asıl iş için <strong>" + trSayi(netH, 1) + " saat</strong> kalır.",
          "If you spend <strong>" + trSayi(dakika, 1) + " minutes</strong> of each hour refocusing, you have <strong>" + trSayi(netH, 1) + " hours</strong> left for the original task out of " + trSayi(H, 1) + " hours."
        );

      var W = 640, h = 175, pL = 44, pR = 16, pT = 16, pB = 28;
      var pts = [];
      for (var k = 0; k <= 10; k += 0.5) {
        var v = Math.max(0, 1 - (k * c) / 60);
        var x = pL + (k / 10) * (W - pL - pR);
        var y = h - pB - v * (h - pT - pB);
        pts.push(x.toFixed(1) + "," + y.toFixed(1));
      }
      var cx = pL + (s / 10) * (W - pL - pR), cy = h - pB - verimOran * (h - pT - pB);
      var thrAlan = pL + "," + (h - pB) + " " + pts.join(" ") + " " + (W - pR) + "," + (h - pB);
      thrSvg.innerHTML = '<svg viewBox="0 0 ' + W + " " + h + '" role="img" aria-label="' + kacis(thrSvg.getAttribute("aria-label")) + '">' +
        '<line class="svg-izgara" x1="' + pL + '" y1="' + (h - pB) + '" x2="' + (W - pR) + '" y2="' + (h - pB) + '"/>' +
        '<line class="svg-izgara" x1="' + pL + '" y1="' + pT + '" x2="' + pL + '" y2="' + (h - pB) + '"/>' +
        '<polygon points="' + thrAlan + '" fill="var(--turuncu)" opacity="0.1"/>' +
        '<polyline fill="none" stroke="var(--turuncu)" stroke-width="2.5" points="' + pts.join(" ") + '"/>' +
        '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="9" fill="var(--vurgu)" opacity="0.18"/>' +
        '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="5.5" fill="var(--vurgu)" stroke="var(--kart)" stroke-width="1.5"/>' +
        '<text class="svg-deger" x="' + sinirla(cx + 8, pL + 4, W - 135).toFixed(1) + '" y="' + Math.max(pT + 12, cy - 8).toFixed(1) + '">' + trYuzde(verimOran, 0) + dil(" süre kalır</text>", " left</text>") +
        '<text class="svg-etiket" x="' + pL + '" y="' + (h - 7) + '">0</text>' +
        '<text class="svg-etiket" x="' + ((pL + W - pR) / 2).toFixed(1) + '" y="' + (h - 7) + '" text-anchor="middle">' + dil("Saatteki kesinti sayısı", "Interruptions per hour") + '</text>' +
        '<text class="svg-etiket" x="' + (W - pR) + '" y="' + (h - 7) + '" text-anchor="end">' + dil("10 / sa", "10 / h") + '</text>' +
        '<text class="svg-etiket" x="' + (pL - 6) + '" y="' + (pT + 5) + '" text-anchor="end">' + trYuzde(1, 0) + '</text>' +
        '<text class="svg-etiket" x="' + (pL - 6) + '" y="' + (h - pB) + '" text-anchor="end">' + trYuzde(0, 0) + '</text></svg>';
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
      ozEl.innerHTML = dil(
          "Bu örnekte <strong>" + M + " kılavuzdan " + C + " tanesi</strong> açık. Aradığınız kılavuzu hemen bulma olasılığınız <strong>" + trYuzde(isabet, 1) + "</strong>.",
          "In this example, <strong>" + C + " of " + M + " guidelines</strong> stay open. The chance of finding the guideline you need right away is <strong>" + trYuzde(isabet, 1) + "</strong>."
        );

      var W = 640, H = 175, pL = 44, pR = 16, pT = 16, pB = 28;
      var pts = [];
      for (var i = 0; i < M; i++) {
        var x = pL + ((i + 1) / M) * (W - pL - pR);
        var y = H - pB - (kum[i] / top) * (H - pT - pB);
        pts.push(x.toFixed(1) + "," + y.toFixed(1));
      }
      var cx = pL + (C / M) * (W - pL - pR), cy = H - pB - isabet * (H - pT - pB);
      var zipfAlan = pL + "," + (H - pB) + " " + pts.join(" ") + " " + (W - pR) + "," + (H - pB);
      zipfSvg.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + kacis(zipfSvg.getAttribute("aria-label")) + '">' +
        '<line class="svg-izgara" x1="' + pL + '" y1="' + (H - pB) + '" x2="' + (W - pR) + '" y2="' + (H - pB) + '"/>' +
        '<line class="svg-izgara" x1="' + pL + '" y1="' + pT + '" x2="' + pL + '" y2="' + (H - pB) + '"/>' +
        '<polygon points="' + zipfAlan + '" fill="var(--camgobegi)" opacity="0.11"/>' +
        '<line x1="' + pL + '" y1="' + (H - pB) + '" x2="' + (W - pR) + '" y2="' + pT + '" stroke="var(--soluk)" stroke-dasharray="4 4" stroke-width="1"/>' +
        '<line x1="' + cx.toFixed(1) + '" y1="' + cy.toFixed(1) + '" x2="' + cx.toFixed(1) + '" y2="' + (H - pB) + '" stroke="var(--vurgu)" stroke-dasharray="3 3" stroke-width="1.3"/>' +
        '<polyline fill="none" stroke="var(--camgobegi)" stroke-width="2.5" points="' + pts.join(" ") + '"/>' +
        '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="9" fill="var(--vurgu)" opacity="0.18"/>' +
        '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="5.5" fill="var(--vurgu)" stroke="var(--kart)" stroke-width="1.5"/>' +
        '<text class="svg-deger" x="' + sinirla(cx + 8, pL + 4, W - 140).toFixed(1) + '" y="' + Math.max(pT + 14, cy + 4).toFixed(1) + '">' + C + dil(" açık → ", " open → ") + trYuzde(isabet, 0) + "</text>" +
        '<text class="svg-etiket" x="' + pL + '" y="' + (H - 7) + '">1</text>' +
        '<text class="svg-etiket" x="' + ((pL + W - pR) / 2).toFixed(1) + '" y="' + (H - 7) + '" text-anchor="middle">' + dil("Açık kılavuz sayısı", "Open guidelines") + '</text>' +
        '<text class="svg-etiket" x="' + (W - pR) + '" y="' + (H - 7) + '" text-anchor="end">' + M + "</text></svg>";
    }
    [topEl, kapEl, zipfEl].forEach(function (el) { el.addEventListener("input", hesaplaZipf); });
    hesaplaZipf();

    /* 5 Algoritmalı Önbellek Yarışı */
    var senaryolar = {
      kilavuz: dil("DEHB, OSB, DEHB, KAYGI, DEHB, OSB, TİK, DEHB, DEHB, OSB, OKB, DEHB, OSB, KAYGI, DEHB, OSB", "ADHD, ASD, ADHD, ANXIETY, ADHD, ASD, TICS, ADHD, ADHD, ASD, OCD, ADHD, ASD, ANXIETY, ADHD, ASD"),
      iliski: dil("Eş, Çocuk, Dost, Eş, Anne, Ekip, Eş, Çocuk, Dost, Çocuk, Eş, Tanıdık, Dost, Eş, Çocuk, Anne", "Partner, Child, Friend, Partner, Mother, Team, Partner, Child, Friend, Child, Partner, Neighbor, Friend, Partner, Child, Mother"),
      karsi: "A, B, A, C, B",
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
      diziGor.innerHTML = dil("Sıra (", "Sequence (") + adim + " / " + trace.length + "): " +
        trace.map(function (t, i) {
          if (i < adim - 1) return '<span class="soluk">' + kacis(t) + "</span>";
          if (i === adim - 1) return '<strong style="color:var(--vurgu);text-decoration:underline">' + kacis(t) + "</strong>";
          return kacis(t);
        }).join(" · ");

      var siraliAd = ["LRU", "FIFO", "LFU", "Rastgele", "Belady"];
      var etiketler = { Belady: dil("Sıra biliniyor (MIN)", "Future known (MIN)"), LRU: dil("Son kullanım (LRU)", "Recency (LRU)"), LFU: dil("Kullanım sayısı (LFU)", "Frequency (LFU)"), FIFO: dil("Açılış sırası (FIFO)", "Arrival order (FIFO)"), Rastgele: dil("Rastgele", "Random") };
      rafKap.innerHTML = siraliAd.map(function (k) {
        var d = durumlar[k];
        var oran = adim ? trYuzde(d.hit / adim, 0) : "—";
        var ogeler = d.raf.map(function (o) {
          var cls = o === d.son ? (d.sonHit ? " isabet" : " yeni") : "";
          return '<span class="raf-oge' + cls + '">' + kacis(o) + "</span>";
        }).join("") || '<span class="kucuk">' + dil("Boş", "Empty") + '</span>';
        return '<div class="raf-kart"><h5><span>' + etiketler[k] + '</span><span style="color:var(--vurgu)">' + oran + '</span></h5><div class="raf-yuvalar">' + ogeler + "</div></div>";
      }).join("");

      if (adim === 0) {
        simOz.textContent = trace.length ? dil("“Bir adım ilerleyin” ile sırayı izleyin. “Sonucu gösterin” ile tüm adımları tamamlayın.", "Choose “Next step” to follow the sequence or “Show results” to finish all steps.") : dil("Önce kısa adları virgülle ayırarak sırayı yazın.", "Enter a sequence of short names separated by commas.");
      } else {
        var lru = durumlar.LRU.hit, fifo = durumlar.FIFO.hit;
        var yorum = lru === fifo ? dil("Son kullanım ve açılış sırası aynı sayıda isabet sağladı.", "LRU and FIFO have the same number of hits.")
          : dil(
              (lru > fifo ? "Son kullanıma" : "Açılış sırasına") + " göre seçim " + Math.abs(lru - fifo) + " isabet daha sağladı.",
              (lru > fifo ? "LRU" : "FIFO") + " has " + Math.abs(lru - fifo) + (Math.abs(lru - fifo) === 1 ? " more hit." : " more hits.")
            );
        if (adim === trace.length && senEl.value === "karsi" && +simKapEl.value === 2) {
          yorum = dil("C açıldığında son kullanım kuralı B’yi kapattı. Açılış sırasını izleyen kural B’yi açık tuttu ve son adımda bir isabet daha kazandı.", "When C opened, LRU closed B. FIFO kept B open and gained an extra hit on the final step.");
        } else if (adim === trace.length && senEl.value === "belady") {
          yorum = dil("Bu sırada FIFO, 3 yerle 3 kez, 4 yerle 2 kez isabet sağlar. Daha fazla yer ayrıldığında isabetin azalmasına Bélády anomalisi denir.", "For this sequence, FIFO gets 3 hits with 3 slots and 2 hits with 4 slots. This drop in hits as capacity increases is called Bélády’s anomaly.");
        }
        simOz.innerHTML = "<strong>" + dil(adim + " adımda kaç kez hazırdı?", "Hits after " + adim + (adim === 1 ? " step" : " steps")) + "</strong> LRU: " + lru +
          " · FIFO: " + fifo + " · LFU: " + durumlar.LFU.hit + dil(" · Rastgele: ", " · Random: ") + durumlar.Rastgele.hit +
          " · MIN: " + durumlar.Belady.hit + "<br>" + yorum;
      }

      var W = 560, H = 175, renkler = { Belady: "var(--yesil)", LRU: "var(--vurgu)", LFU: "var(--camgobegi)", FIFO: "var(--turuncu)", Rastgele: "var(--soluk)" };
      var svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + kacis(simSvg.getAttribute("aria-label")) + '">';
      siraliAd.forEach(function (k, idx) {
        var oran = adim ? durumlar[k].hit / adim : 0;
        var y = 10 + idx * 32, bw = Math.max(2, oran * 320);
        svg += '<text class="svg-etiket" x="8" y="' + (y + 15) + '">' + etiketler[k] + "</text>" +
          '<rect x="165" y="' + y + '" width="' + bw.toFixed(1) + '" height="20" rx="5" fill="' + renkler[k] + '"/>' +
          '<text class="svg-deger" x="' + (173 + bw).toFixed(1) + '" y="' + (y + 15) + '">' + (adim ? durumlar[k].hit + "/" + adim + " (" + trYuzde(oran, 0) + ")" : "—") + "</text>";
      });
      svg += "</svg>";
      simSvg.innerHTML = svg;
    }

    senEl.addEventListener("change", function () {
      if (senEl.value !== "ozel") simKapEl.value = senEl.value === "karsi" ? "2" : "3";
      if (senaryolar[senEl.value]) diziEl.value = senaryolar[senEl.value];
      simSifirla();
    });
    diziEl.addEventListener("change", function () { senEl.value = "ozel"; simSifirla(); });
    simKapEl.addEventListener("input", simSifirla);
    $("#m4-adim-btn").addEventListener("click", function () { birAdimIlerle(); simCiz(); });
    $("#m4-hepsi-btn").addEventListener("click", function () { while (adim < trace.length) birAdimIlerle(); simCiz(); });
    $("#m4-sifirla-btn").addEventListener("click", simSifirla);
    simSifirla();
  })();

  /* ==================== MODÜL 5: BAYES GÜNCELLEMESİ ==================== */
  (function () {
    var prEl = $("#m5-prior"), seEl = $("#m5-sens"), spEl = $("#m5-spec");
    var prVal = $("#m5-prior-val"), seVal = $("#m5-sens-val"), spVal = $("#m5-spec-val");
    var onceEl = $("#m5-once"), ppvEl = $("#m5-ppv"), npvEl = $("#m5-npv"), lrpEl = $("#m5-lrp");
    var matrisEl = $("#m5-matris"), ozEl = $("#m5-ozet");
    var bayesPreset = {
      ilk: [1, 90, 90],
      tarama: [2, 90, 90],
      poliklinik: [30, 90, 90],
      iliski: [10, 75, 75],
      yuksek: [55, 90, 90],
      ayirtEtmeyen: [80, 50, 50]
    };

    // Yarım yüzde puanlık adımlarda 1.000 kişilik grupta en küçük birim 0,025.
    // Hesap ve grafik aynı beklenen frekansları kullanır.
    function bayesSayilari(p, se, sp) {
      var varN = 10 * p, yokN = 1000 - varN;
      var tp = varN * se / 100, fp = yokN * (100 - sp) / 100;
      var fn = varN - tp, tn = yokN - fp;
      return {
        varN: varN, yokN: yokN, tp: tp, fp: fp, fn: fn, tn: tn,
        ppv: tp / (tp + fp), npv: tn / (tn + fn), lrp: se / (100 - sp)
      };
    }

    function frekans(n) {
      return n.toLocaleString(dil("tr-TR", "en-US"), { maximumFractionDigits: 3 });
    }

    function bayesMatrisi(v) {
      var gruplar = [
        ["tp", dil("Gerçek pozitif", "True positive"), v.tp], ["fn", dil("Yanlış negatif", "False negative"), v.fn],
        ["fp", dil("Yanlış pozitif", "False positive"), v.fp], ["tn", dil("Gerçek negatif", "True negative"), v.tn]
      ];
      var kareler = "", lejant = "", bas = 0;
      gruplar.forEach(function (g) {
        var renk = "ikon-" + g[0], ad = g[1];
        lejant += '<span class="lejant-kutu"><span class="lejant-renk ' + renk + '"></span>' + ad + " (" + frekans(g[2]) + ")</span>";
        // Bir karede 5 kişi = 200 birim. Sınırdaki kareyi oranına göre böl.
        var son = bas + Math.round(g[2] * 40);
        while (bas < son) {
          var pay = Math.min(son - bas, 200 - bas % 200);
          if (pay === 200) {
            kareler += '<span class="ikon-nokta ' + renk + '" title="' + ad + '"></span>';
          } else {
            if (bas % 200 === 0) kareler += '<span class="ikon-nokta" style="display:flex;overflow:hidden">';
            kareler += '<span class="' + renk + '" style="width:' + (pay / 2) + '%" title="' + ad + '"></span>';
            if ((bas + pay) % 200 === 0) kareler += "</span>";
          }
          bas += pay;
        }
      });
      var onceOran = v.varN / 1000;
      var kiyasCubuk = '<div class="bayes-karsilastir" aria-hidden="true">' +
        '<div class="bayes-satir"><span class="soluk">' + dil("Test öncesi", "Pre-test") + '</span><span class="bayes-iz"><i style="width:' + Math.max(1, onceOran * 100).toFixed(1) + '%"></i></span><strong class="mono">' + trYuzde(onceOran, 1) + '</strong></div>' +
        '<div class="bayes-satir"><span>' + dil("Pozitif sonrası (PPV)", "Post-positive (PPV)") + '</span><span class="bayes-iz sonra"><i style="width:' + Math.max(1, v.ppv * 100).toFixed(1) + '%"></i></span><strong class="mono" style="color:var(--vurgu)">' + trYuzde(v.ppv, 1) + '</strong></div>' +
        "</div>";
      return kiyasCubuk + '<div class="ikon-matris" aria-hidden="true">' + kareler + '</div><div class="lejant-satir">' + lejant + "</div>";
    }

    function hesaplaBayes() {
      var p = +prEl.value, se = +seEl.value, sp = +spEl.value;
      var v = bayesSayilari(p, se, sp);
      prVal.textContent = onceEl.textContent = trYuzde(p / 100, 1);
      seVal.textContent = trYuzde(se / 100, 1);
      spVal.textContent = trYuzde(sp / 100, 1);
      var degisim = 100 * v.ppv - p;
      var basamak = v.lrp !== 1 && Math.abs(degisim) < 0.05 ? 3 : 1;
      ppvEl.textContent = trYuzde(v.ppv, basamak);
      npvEl.textContent = trYuzde(v.npv, v.npv >= 0.9995 ? 3 : 1);
      lrpEl.textContent = trSayi(v.lrp, 2);
      matrisEl.innerHTML = bayesMatrisi(v);

      var puanFarki = trSayi(Math.abs(degisim), basamak);
      var yorum = v.lrp === 1
        ? dil("Her iki grupta da pozitif sonuç aynı sıklıkta görülüyor. Test başlangıçtaki olasılığı değiştirmiyor.",
              "Both groups are equally likely to test positive. The result leaves the starting probability unchanged.")
        : dil("Olasılık " + puanFarki + " yüzde puan " + (degisim > 0 ? "arttı." : "azaldı."),
              "The probability " + (degisim > 0 ? "rose" : "fell") + " by " + puanFarki + " percentage points.");
      var benzetme = bayesPreset.iliski;
      if (p === benzetme[0] && se === benzetme[1] && sp === benzetme[2]) {
        yorum += dil(" Bu benzetmede geç yanıtı pozitif bulgu sayıyoruz. Gerçek bir arkadaşlık için bu oranları bilmiyoruz.", " In this analogy a late reply counts as a positive finding. We do not know these rates for an actual friendship.");
      }
      var toplam = "<strong>" + frekans(v.tp + v.fp) + "</strong>";
      var gercek = "<strong>" + frekans(v.tp) + "</strong>";
      var yanlis = "<strong>" + frekans(v.fp) + "</strong>";
      ozEl.innerHTML = "<strong>" + dil("Test öncesi ", "Before the test ") + onceEl.textContent +
        dil(" → pozitif sonuç sonrası ", " → after a positive result ") + ppvEl.textContent + "</strong><br>" +
        dil("1.000 kişide " + toplam + " pozitif sonuç bekliyoruz. Bunların " + gercek + " tanesi gerçek pozitif, " + yanlis + " tanesi yanlış pozitif.",
            "In 1,000 people, we expect " + toplam + " positive results, including " + gercek + " true positives and " + yanlis + " false positives.") +
        "<br>" + yorum;
      $$("[data-m5-preset]").forEach(function (b) {
        var a = bayesPreset[b.dataset.m5Preset];
        var aktif = p === a[0] && se === a[1] && sp === a[2];
        b.classList.toggle("secili", aktif);
        b.setAttribute("aria-pressed", String(aktif));
      });
    }

    [prEl, seEl, spEl].forEach(function (el) { el.addEventListener("input", hesaplaBayes); });
    $$("[data-m5-preset]").forEach(function (b) {
      b.addEventListener("click", function () {
        var v = bayesPreset[b.dataset.m5Preset];
        prEl.value = v[0]; seEl.value = v[1]; spEl.value = v[2];
        hesaplaBayes();
      });
    });
    hesaplaBayes();

    /* Griffiths & Tenenbaum (2006) Önsel Dağılım Tahmin Oyunu */
    var alanEl = $("#m5-alan"), gecEl = $("#m5-gecen"), tahEl = $("#m5-tahmin"), birimEl = $("#m5-birim");
    var gtSonuc = $("#m5-gt-sonuc"), gtSvg = $("#m5-gt-svg");
    var gtAyar = {
      gauss: { birim: dil("yıl", "years"), varsGec: 40, varsTah: 80, maxX: 160 },
      erlang: { birim: dil("seans", "sessions"), varsGec: 8, varsTah: 22, maxX: 65 },
      pareto: { birim: dil("yıl", "years"), varsGec: 10, varsTah: 15, maxX: 80 }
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

    // Rastgele gözlem anı için sonsal yoğunluk p(T|t) ∝ p(T)/T, T ≥ t.
    function sonsalYogunluk(alan, x) {
      return priorPdf(alan, x) / x;
    }

    function sureOrtancasi(alan, t, ust) {
      if (alan === "pareto") return t * Math.SQRT2; // T⁻³ için P(T > x | t) = (t/x)²
      if (alan === "erlang") return t + 10 * Math.LN2;

      // Normal önsel için trapez integrali ve ortancayı içeren aralıkta ara değer.
      var n = 1600, dx = (ust - t) / n, kum = [0];
      var onceki = sonsalYogunluk(alan, t);
      for (var i = 1; i <= n; i++) {
        var simdi = sonsalYogunluk(alan, t + i * dx);
        kum.push(kum[i - 1] + 0.5 * (onceki + simdi) * dx);
        onceki = simdi;
      }
      var hedef = kum[n] / 2;
      for (var j = 1; j <= n; j++) {
        if (kum[j] >= hedef) {
          var pay = (hedef - kum[j - 1]) / (kum[j] - kum[j - 1]);
          return t + (j - 1 + pay) * dx;
        }
      }
    }

    [gecEl, tahEl].forEach(function (el) {
      el.addEventListener("input", function () { gtSonuc.hidden = true; gtSvg.hidden = true; });
    });
    $("#m5-tahmin-btn").addEventListener("click", function () {
      var alan = alanEl.value;
      var tCur = +gecEl.value, kulTah = +tahEl.value;
      var birim = gtAyar[alan].birim;
      gtSonuc.hidden = false;
      gtSvg.hidden = true;
      if (!gecEl.validity.valid || !tahEl.validity.valid || tCur < 1 || kulTah < tCur) {
        gtSonuc.textContent = dil("Geçen süreyi 1–500 arasında tam sayı olarak girin. Toplam tahmin en az geçen süre kadar ve en fazla 1.000 olmalı.", "Enter the elapsed time as a whole number from 1 to 500. The total estimate must be at least as long as the time elapsed and no greater than 1,000.");
        return;
      }
      var ust = Math.max(tCur + 80, gtAyar[alan].maxX);
      var ortancaT = sureOrtancasi(alan, tCur, ust);
      var tahmin = "<strong>" + trSayi(kulTah, 1) + " " + birim + "</strong>";
      var gecen = trSayi(tCur, 0) + " " + (en && tCur === 1 ? (alan === "erlang" ? "session" : "year") : birim);
      var toplamSure = "<strong>" + trSayi(ortancaT, 1) + " " + birim + "</strong>";
      var kalan = trSayi(ortancaT - tCur, 1) + " " + birim;
      gtSonuc.innerHTML = dil(
        "Tahmininiz " + tahmin + ". Bu modelde " + gecen + " geçtikten sonra toplam sürenin ortancası " +
          toplamSure + " olur. Bunun " + kalan + " kadarı henüz geçmemiştir. Bu sonuç yalnızca seçilen varsayımlar için geçerlidir.",
        "You estimated " + tahmin + ". With " + gecen + " elapsed, the model gives a median total duration of " +
          toplamSure + ", leaving " + kalan + ". This result depends on the assumptions you selected."
      );

      /* SVG Koşullu yoğunluk */
      var W = 620, H = 175, pL = 42, pR = 16, pT = 18, pB = 28;
      var gMaxX = Math.max(kulTah, alan === "pareto" ? tCur * 5 : ust);
      var pts = [], maxP = 0, raw = [];
      for (var s = 0; s <= 120; s++) {
        var gx = tCur + (s / 120) * (gMaxX - tCur);
        var gp = sonsalYogunluk(alan, gx);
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
        '<text class="svg-deger" x="' + sinirla(xMed + 5, pL + 4, W - 125).toFixed(1) + '" y="' + (pT + 12) + '" fill="var(--camgobegi)">' + dil("Ortanca ", "Median ") + trSayi(ortancaT, 1) + "</text>" +
        '<line x1="' + xKul.toFixed(1) + '" y1="' + pT + '" x2="' + xKul.toFixed(1) + '" y2="' + (H - pB) + '" stroke="var(--turuncu)" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<text class="svg-deger" x="' + sinirla(xKul + 5, pL + 4, W - 125).toFixed(1) + '" y="' + (pT + 28) + '" fill="var(--turuncu)">' + dil("Tahmininiz ", "Your estimate ") + trSayi(kulTah, 1) + "</text>" +
        '<text class="svg-etiket" x="' + pL + '" y="' + (H - 7) + '">' + dil("Geçen süre ", "Elapsed ") + trSayi(tCur, 0) + "</text>" +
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
      optDEl.textContent = dil(enIyiD + ". derece", "Degree " + enIyiD);

      var fark = testHata[deg - 1] - enIyiH;
      ozEl.innerHTML = dil("Bu örnekte yeni ölçümlerde en az hata <strong>" + enIyiD + ". derecede</strong> bekleniyor",
                          "The curve with the lowest expected error on new measurements has <strong>degree " + enIyiD + "</strong>") +
        " (" + trSayi(enIyiH, 3) + "). " + (deg === enIyiD
          ? dil("Seçtiğiniz eğri bu örnekte en iyi sonucu verdi.", "You chose the best curve in this example.")
          : dil("Seçtiğiniz eğrinin beklenen hatası bundan " + trSayi(fark, 4) + " daha yüksek.",
                "The expected error of your curve is higher by " + trSayi(fark, 4) + ".")) +
        dil(" Yeni ölçümler ürettiğinizde sıralama değişebilir.", "The ranking may change when you generate new measurements.");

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
        '<text class="svg-etiket" x="' + (pL + 6) + '" y="' + (pT + 10) + '">' + dil("Kesikli çizgi gerçeği, mavi çizgi tahmini gösteriyor (derece ", "Dashed line shows the underlying pattern, blue shows the estimate (degree ") + deg + ")</text></svg>";

      /* U-eğrisi SVG */
      var H2 = 165, maxE = Math.max(0.6, Math.max.apply(null, testHata.concat(egitHata)) * 1.1);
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
        '<text class="svg-etiket" x="' + (pL + 6) + '" y="' + (pT + 10) + '">' + dil("Kırmızı çizgi yeni ölçümlerdeki, yeşil çizgi eldeki ölçümlerdeki hatayı gösteriyor", "Red shows expected error on new data, green shows error on original data") + '</text>' +
        '<text class="svg-etiket" x="' + pL + '" y="' + (H2 - 6) + '">1</text>' +
        '<text class="svg-etiket" x="' + ((pL + W - pR) / 2).toFixed(1) + '" y="' + (H2 - 6) + '" text-anchor="middle">' + dil("Eğrinin derecesi", "Degree of the curve") + '</text>' +
        '<text class="svg-etiket" x="' + (W - pR) + '" y="' + (H2 - 6) + '" text-anchor="end">9</text></svg>';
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
      [1, 3, 8].forEach(function (d) { $("#m6-oyun-btn-" + d).disabled = false; });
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
        '<polyline fill="none" stroke="var(--turuncu)" stroke-width="2" stroke-dasharray="9 3 2 3" points="' + egri(oModeller[8]) + '"/>' +
        trN + giz +
        '<text class="svg-etiket" x="' + pL + '" y="' + (H - 6) + '">' + dil("Gri kesikli çizgi · Mavi sürekli eğri · Turuncu kesikli eğri", "Dashed gray · Solid blue · Dashed orange") + (oAcildi ? dil(" · Kareler saklanan puanlar", " · Squares mark hidden scores") : "") + "</text></svg>";
    }
    function oyunM6Sec(secD) {
      if (oAcildi) return;
      oAcildi = true;
      oyunM6Ciz();
      var dereceler = [1, 3, 8];
      var hata = dereceler.map(function (d) {
        $("#m6-oyun-btn-" + d).disabled = true;
        return rmse(oHidX, oHidY, oModeller[d]);
      });
      var enAz = Math.min.apply(null, hata);
      var liderler = dereceler.filter(function (d, i) { return hata[i] - enAz < 1e-10; });
      oSon.hidden = false;
      var ad = {};
      dereceler.forEach(function (d) { ad[d] = $("#m6-oyun-btn-" + d).textContent; });
      var gorunen = dereceler.map(function (d) { return rmse(oTrainX, oTrainY, oModeller[d]); });
      var ilk = dereceler[gorunen.indexOf(Math.min.apply(null, gorunen))];
      var yorum = liderler.indexOf(ilk) === -1
        ? dil("Görünen 10 puana en iyi uyan çizgi, saklanan 5 puanda ilk sıraya yerleşemedi. Bu, aşırı öğrenmenin bir işareti olabilir.", "The model that best fit the ten visible scores made larger errors than another model on the five hidden scores. This can be a sign of overfitting.")
        : dil("Bu kez aynı çizgi iki grupta da en az hatayı yaptı. Yeni bir örnekte sıralama değişebilir.", "This time the same model made the smallest errors in both groups. The ranking may change in another example.");
      oSon.innerHTML = dil("Seçiminiz ", "Your choice was ") + "<strong>" + ad[secD] + "</strong>. " +
        dil("Saklanan 5 puanda en düşük hata ", "The lowest error on the five hidden scores came from ") +
        "<strong>" + liderler.map(function (d) { return ad[d]; }).join(dil(" ve ", " and ")) + "</strong>" +
        dil(" ile elde edildi.", ".") + "<br>" +
        dereceler.map(function (d, i) { return ad[d] + " (" + trSayi(hata[i], 3) + ")"; }).join(" · ") +
        "<br>" + yorum;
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
      deV.textContent = dE + dil(" puan", " points");

      var Tm = T0 * Math.pow(alfa, adim / 2);
      var Ts = T0 * Math.pow(alfa, adim);
      var pb = Math.exp(-dE / T0), pm = Math.exp(-dE / Tm), ps = Math.exp(-dE / Math.max(1e-6, Ts));
      pBas.textContent = trYuzde(pb, 1);
      pOrt.textContent = trYuzde(pm, 1);
      pSon.textContent = trYuzde(ps, 2);
      tSon.textContent = trSayi(Ts, 2);

      ozEl.innerHTML = dil(
        "Yöntemin <strong>" + dE + " puanlık</strong> bir düşüşü kabul etme olasılığı başlangıçta <strong>" + trYuzde(pb, 1) + "</strong>, " + adim + " adım sonunda <strong>" + trYuzde(ps, 2) + "</strong>.",
        "The probability of accepting a <strong>" + dE + "-point</strong> drop is <strong>" + trYuzde(pb, 1) + "</strong> at the start and <strong>" + trYuzde(ps, 2) + "</strong> after " + adim + " steps."
      );

      var W = 640, H = 165, pL = 44, pR = 16, pT = 16, pB = 26, pts = [];
      for (var t = 0; t <= adim; t++) {
        var Tt = T0 * Math.pow(alfa, t);
        var pr = Math.exp(-dE / Math.max(1e-6, Tt));
        var x = pL + (t / adim) * (W - pL - pR);
        var y = H - pB - pr * (H - pT - pB);
        pts.push(x.toFixed(1) + "," + y.toFixed(1));
      }
      var takAlan = pL + "," + (H - pB) + " " + pts.join(" ") + " " + (W - pR) + "," + (H - pB);
      takSvg.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img">' +
        '<line class="svg-izgara" x1="' + pL + '" y1="' + (H - pB) + '" x2="' + (W - pR) + '" y2="' + (H - pB) + '"/>' +
        '<polygon points="' + takAlan + '" fill="var(--vurgu)" opacity="0.11"/>' +
        '<polyline fill="none" stroke="var(--vurgu)" stroke-width="2.5" points="' + pts.join(" ") + '"/>' +
        '<text class="svg-etiket" x="' + pL + '" y="' + (H - 6) + '">' + dil("Başlangıç", "Start") + '</text>' +
        '<text class="svg-etiket" x="' + ((pL + W - pR) / 2).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">' + dil("Adım sayısı", "Steps") + '</text>' +
        '<text class="svg-etiket" x="' + (W - pR) + '" y="' + (H - 6) + '" text-anchor="end">' + adim + "</text>" +
        '<text class="svg-etiket" x="' + (pL - 6) + '" y="' + (pT + 4) + '" text-anchor="end">' + trYuzde(1, 0) + '</text>' +
        '<text class="svg-etiket" x="' + (pL - 6) + '" y="' + (H - pB) + '" text-anchor="end">' + trYuzde(0, 0) + '</text></svg>';
    }
    [t0El, alEl, adEl].forEach(function (el) {
      el.addEventListener("input", function () {
        $$("[data-m7-mod]").forEach(function (b) { b.classList.remove("secili"); });
        hesaplaM7();
        yarisiBaslat();
      });
    });
    deEl.addEventListener("input", hesaplaM7);
    hesaplaM7();

    /* Engebeli Arazi Yarışı */
    var basX = 16;
    var araziSvg = $("#m7-arazi-svg"), yarisOz = $("#m7-yaris-ozet"), mcSon = $("#m7-mc-sonuc");

    /* Aynı aralıkta 0,01 adımlı sayısal tarama. Bir puanlık tolerans iki yöntem için ortak. */
    var zirveX = 0, zirvePuan = arazi(0);
    for (var z = 1; z <= 10000; z++) {
      var puan = arazi(z / 100);
      if (puan > zirvePuan) { zirvePuan = puan; zirveX = z / 100; }
    }
    var zirveEsik = zirvePuan - 1;

    function kosYaris(baslangic) {
      var T = +t0El.value, alfa = +alEl.value, adim = +adEl.value;
      var hx = baslangic, sx = baslangic, enIyiX = baslangic;
      var h = arazi(hx), s = h, enIyi = h;
      var dusus = 0;
      for (var i = 0; i < adim; i++) {
        /* Her yöntem başlangıç puanını paylaşır ve turda tek yeni puan hesaplar. */
        var fark = (Math.random() - 0.5) * 26;
        var hAday = sinirla(hx + fark, 0, 100), sAday = sinirla(sx + fark, 0, 100);
        var hYeni = arazi(hAday), sYeni = arazi(sAday);
        if (hYeni >= h) { hx = hAday; h = hYeni; }
        if (sYeni >= s || Math.random() < Math.exp((sYeni - s) / T)) {
          if (sYeni < s) dusus++;
          sx = sAday;
          s = sYeni;
          if (s > enIyi) { enIyiX = sx; enIyi = s; }
        }
        T *= alfa;
      }
      return { hSon: hx, sEnIyi: enIyiX, hPuan: h, sPuan: enIyi, dusus: dusus };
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
        ekstra += '<circle cx="' + xm(son.hSon).toFixed(1) + '" cy="' + ym(arazi(son.hSon)).toFixed(1) + '" r="9" fill="var(--turuncu)" stroke="#fff" stroke-width="2"/>' +
          '<circle cx="' + xm(son.sEnIyi).toFixed(1) + '" cy="' + ym(arazi(son.sEnIyi)).toFixed(1) + '" r="5" fill="var(--vurgu)" stroke="#fff" stroke-width="2"/>';
      }
      araziSvg.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img">' +
        '<polygon points="' + dolgu + '" fill="var(--vurgu-acik)" opacity="0.6"/>' +
        '<polyline fill="none" stroke="var(--murekkep-2)" stroke-width="2" points="' + pts.join(" ") + '"/>' +
        '<text class="svg-etiket" x="' + xm(18).toFixed(1) + '" y="' + (ym(arazi(18)) - 8).toFixed(1) + '" text-anchor="middle">' + dil("İlk tepe (", "First peak (") + trSayi(arazi(18), 1) + ')</text>' +
        '<text class="svg-etiket" x="' + xm(44).toFixed(1) + '" y="' + (ym(arazi(44)) - 8).toFixed(1) + '" text-anchor="middle">' + dil("İkinci tepe (", "Second peak (") + trSayi(arazi(44), 1) + ')</text>' +
        '<text class="svg-etiket" x="' + xm(zirveX).toFixed(1) + '" y="' + (ym(zirvePuan) - 14).toFixed(1) + '" text-anchor="middle">' + dil("En yüksek puan (≈", "Best score (≈") + trSayi(zirvePuan, 2) + ')</text>' +
        ekstra +
        '<text class="svg-etiket" x="' + pL + '" y="' + (H - 6) + '">' + dil("Gri başlangıç · Turuncu tepe tırmanma · Mavi benzetimli tavlama", "Gray starting point · Orange hill climbing · Blue simulated annealing") + '</text></svg>';
    }

    function yarisiBaslat() {
      var son = kosYaris(basX);
      cizArazi(son);
      mcSon.hidden = true;
      mcSon.innerHTML = "";
      yarisOz.innerHTML = dil(
        "İki yöntem de " + adEl.value + " adım denedi. Buldukları en yüksek puan tepe tırmanmada <strong>",
        "Both methods ran for " + adEl.value + " steps. Hill climbing reached a best score of <strong>"
      ) + trSayi(son.hPuan, 2) + dil("</strong>, tavlamada <strong>", "</strong> and simulated annealing reached <strong>") +
        trSayi(son.sPuan, 2) + dil("</strong> oldu. ", "</strong>. ") +
        (son.dusus ? dil("Tavlama " + son.dusus + " kez daha düşük puanlı bir taslaktan devam etti.",
          "Simulated annealing accepted " + son.dusus + (son.dusus === 1 ? " lower-scoring plan." : " lower-scoring plans.")) :
          dil("Bu denemede tavlama da puan düşüren hiçbir adımı kabul etmedi.", "Simulated annealing rejected every drop in score in this run."));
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
        var hv = son.hPuan, sv = son.sPuan;
        hTop += hv; sTop += sv;
        if (hv >= zirveEsik) hKuresel++;
        if (sv >= zirveEsik) sKuresel++;
      }
      mcSon.hidden = false;
      mcSon.innerHTML = dil(
        "<strong>" + D + " denemenin kaçında en yüksek puana yaklaşıldı?</strong> Her denemede iki yöntem aynı, rastgele seçilen noktadan başladı. " +
          "En yüksek puana en fazla 1 puan uzakta kalan sonuçları saydık (yaklaşık " + trSayi(zirveEsik, 2) + " puan ve üzeri).<br>",
        "<strong>In how many of the " + D + " runs did each method get close to the best score?</strong> Both methods shared a random starting point in each run. " +
          "We counted scores within 1 point of the maximum (about " + trSayi(zirveEsik, 2) + " or higher).<br>"
      ) + dil("Tepe tırmanma", "Hill climbing") + " <strong>" + trYuzde(hKuresel / D, 1) + "</strong> (" + hKuresel + "/" + D + ")" +
        dil(", ortalama en iyi puan ", ", mean best score ") + trSayi(hTop / D, 2) +
        "<br>" + dil("Benzetimli tavlama", "Simulated annealing") + " <strong>" + trYuzde(sKuresel / D, 1) + "</strong> (" + sKuresel + "/" + D + ")" +
        dil(", ortalama en iyi puan ", ", mean best score ") + trSayi(sTop / D, 2) + ".";
    });
    yarisiBaslat();
  })();

  /* ==================== MODÜL 8: MİNİMAX PİŞMANLIK & MCDA ==================== */
  (function () {
    var sablonlar = {
      klinik: {
        kriterler: [dil("Okula devam", "School attendance"), dil("Ulaşım kolaylığı", "Ease of travel"), dil("Aile katılımı", "Family involvement"), dil("Erken randevu", "Earliest available visit")],
        ipucu: dil("İlk tabloda okula devamın ağırlığı %30. Aşağıdaki kaydırıcıyla bu değeri %20’ye indirin. Hangi saat öne çıkıyor?", "The initial weight for school attendance is 30%. Use the slider below to lower it to 20%. Which time now ranks first?"),
        agirlik: [30, 25, 25, 20],
        secenekler: [
          { ad: dil("A · Sabah", "A · Morning"), puan: [58, 95, 88, 68] },
          { ad: dil("B · Öğle arası", "B · Lunch break"), puan: [88, 62, 60, 82] },
          { ad: dil("C · Okul çıkışı", "C · After school"), puan: [94, 65, 90, 60] }
        ]
      },
      iliski: {
        kriterler: [dil("Aileye yakınlık", "Living near family"), dil("İş olanakları", "Job opportunities"), dil("Günlük huzur", "Peace of mind"), dil("Gelişim olanağı", "Opportunities for growth")],
        agirlik: [30, 25, 25, 20],
        secenekler: [
          { ad: dil("Aynı şehirde kalma", "Stay in this city"), puan: [88, 60, 82, 65] },
          { ad: dil("Taşınma", "Move to another city"), puan: [48, 92, 55, 88] },
          { ad: dil("İki şehirde çalışma", "Work in two cities"), puan: [74, 78, 72, 76] }
        ]
      },
      bag: {
        bag: true,
        kriterler: [dil("Kendini ifade etme", "Self-expression"), dil("Karşılıklı anlayış", "Mutual understanding"), dil("Zaman ayırma", "Time together"), dil("Uygulanabilirlik", "Feasibility")],
        agirlik: [30, 30, 20, 20],
        secenekler: [
          { ad: dil("Sakin bir konuşma", "Have a calm conversation"), puan: [78, 85, 62, 72] },
          { ad: dil("Beklentileri ayrı ayrı yazma", "Write down expectations separately"), puan: [90, 58, 82, 84] },
          { ad: dil("Dışarıdan destek arama", "Seek outside support"), puan: [80, 88, 55, 65] }
        ]
      },
      ergen: {
        senaryo: true,
        kriterler: [dil("Ergen konuşmak istemiyor", "Teenager reluctant to talk"), dil("Aile kaygılı", "Family worried"), dil("Herkes hazır", "Everyone ready")],
        agirlik: [35, 35, 30],
        secenekler: [
          { ad: dil("Önce gündem belirleme", "Set the agenda first"), puan: [35, 78, 92] },
          { ad: dil("Önce dinleme", "Listen first"), puan: [90, 62, 48] },
          { ad: dil("Dinleyip birlikte planlama", "Listen and plan together"), puan: [76, 84, 82] }
        ]
      }
    };

    var veri = JSON.parse(JSON.stringify(sablonlar.klinik));
    var matKap = $("#m8-matris-kap"), pisKap = $("#m8-pismanlik-kap");
    var wMcda = $("#m8-win-mcda"), wReg = $("#m8-win-regret"), wMin = $("#m8-win-maximin"), wMax = $("#m8-win-maximax");
    var duyKrit = $("#m8-duy-kriter"), duyAg = $("#m8-duy-agirlik"), duyVal = $("#m8-duy-agirlik-val");
    var duyOz = $("#m8-duy-ozet"), duySvg = $("#m8-duy-svg");

    var ozet = $("#m8-ozet");
    var kartlar = [wMcda, wReg, wMin, wMax];

    function matrisCiz() {
      $("#m8-bag-not").hidden = !veri.bag;
      $("#m8-reg-baslik").textContent = veri.senaryo ? dil("En az pişmanlık", "Minimax regret") : dil("En küçük puan açığı", "Smallest maximum gap");
      $("#m8-tanim").textContent = veri.senaryo
        ? dil("Her sütun görüşmenin farklı bir başlangıcını gösterir. En az pişmanlık hesabı için hangi durumun ne sıklıkta yaşandığını bilmeniz gerekmez.", "Each column shows one way the conversation might begin. Minimax regret does not require the probability of each scenario.")
        : (veri.ipucu || dil("Her sütun bir önceliği gösterir.", "Each column represents one priority.")) + dil(" Buradaki açık, bir öncelikte en iyi puanın kaç puan gerisinde kalındığını gösterir.", " The gap shows how far an option falls short of the best score for that priority.");
      var html = '<table class="veri-tablo" aria-describedby="m8-bilgi m8-tanim m8-girdi"><thead><tr><th scope="col">' + dil("Seçenek", "Option") + '</th>' +
        veri.kriterler.map(function (k) { return '<th scope="col">' + kacis(k) + "</th>"; }).join("") +
        '<th scope="col">' + dil("Ağırlıklı puan", "Weighted score") + '</th></tr></thead><tbody><tr><th scope="row">' + dil("Ağırlık", "Weight") + '</th>' +
        veri.agirlik.map(function (w, j) {
          return '<td><input type="number" required min="0" max="100" step="1" value="' + w + '" data-m8-w="' + j + '" aria-label="' + kacis(veri.kriterler[j]) + dil(" ağırlığı", " weight") + '"></td>';
        }).join("") + '<td class="mono kucuk" id="m8-w-top"></td></tr>';
      veri.secenekler.forEach(function (s, i) {
        html += '<tr><th scope="row"><input type="text" style="min-width:175px" maxlength="50" aria-label="' + dil((i + 1) + ". seçenek adı", "Option " + (i + 1) + " name") + '" value="' + kacis(s.ad) + '" data-m8-ad="' + i + '"></th>' +
          s.puan.map(function (u, j) {
            return '<td><input type="number" required min="0" max="100" step="1" value="' + u + '" data-m8-u="' + i + "," + j + '" aria-label="' + dil((i + 1) + ". seçenek, ", "Option " + (i + 1) + ", ") +
              kacis(veri.kriterler[j]) + dil(" puanı", " score") + '"></td>';
          }).join("") + '<td class="mono" id="m8-mcda-' + i + '">—</td></tr>';
      });
      matKap.innerHTML = html + "</tbody></table>";
      duyKrit.innerHTML = veri.kriterler.map(function (k, j) {
        return '<option value="' + j + '">' + kacis(k) + "</option>";
      }).join("");
      hesaplaM8(true);
    }

    matKap.addEventListener("input", function (e) {
      var inp = e.target, d = inp.dataset;
      if (d.m8Ad !== undefined) {
        veri.secenekler[+d.m8Ad].ad = inp.value.trim() || dil("Seçenek ", "Option ") + (+d.m8Ad + 1);
      } else {
        var v = inp.valueAsNumber;
        var sayi = Number.isInteger(v) && v >= 0 && v <= 100 ? v : null;
        inp.setAttribute("aria-invalid", String(sayi === null));
        if (d.m8W !== undefined) veri.agirlik[+d.m8W] = sayi;
        else if (d.m8U !== undefined) {
          var rc = d.m8U.split(",");
          veri.secenekler[+rc[0]].puan[+rc[1]] = sayi;
        }
      }
      hesaplaM8(d.m8W !== undefined);
    });

    // Sonuçları gösterim için yuvarlamadan önce tüm eşit seçenekleri bul.
    function ondekiler(puanlar, enKucuk) {
      var hedef = (enKucuk ? Math.min : Math.max).apply(null, puanlar);
      var ids = [];
      puanlar.forEach(function (puan, i) {
        if (Math.abs(puan - hedef) < 1e-9) ids.push(i);
      });
      return ids;
    }
    function adlar(ids) {
      return ids.map(function (i) { return veri.secenekler[i].ad; }).join(" / ");
    }
    function sonuc(ids) {
      return ids.length ? (ids.length > 1 ? dil("Eşit • ", "Tie • ") : "") + adlar(ids) : "—";
    }
    function hesaplaM8(ayarla) {
      var sec = veri.secenekler;
      var agirlikHatali = veri.agirlik.includes(null);
      var toplam = veri.agirlik.reduce(function (a, b) { return a + b; }, 0);
      var puanHatali = sec.some(function (s) { return s.puan.includes(null); });
      $("#m8-w-top").textContent = agirlikHatali ? "—" : dil("Toplam: ", "Total: ") + toplam;
      var hesaplanir = !agirlikHatali && !puanHatali && toplam > 0;
      duyAg.disabled = duyKrit.disabled = duySvg.hidden = !hesaplanir;
      if (!hesaplanir) {
        duyVal.textContent = "—";
        duySvg.innerHTML = "";
        duyOz.textContent = puanHatali || agirlikHatali
          ? dil("Tüm puan ve ağırlıkları 0 ile 100 arasında tam sayı olarak girin.", "Enter whole numbers from 0 to 100 for every score and weight.")
          : dil("Karşılaştırma için en az bir ağırlık sıfırdan büyük olmalı.", "To compare weighted scores, give at least one column a positive weight.");
      }
      if (puanHatali) {
        kartlar.forEach(function (el) { el.textContent = "—"; });
        sec.forEach(function (s, i) { $("#m8-mcda-" + i).textContent = "—"; });
        pisKap.innerHTML = "";
        ozet.textContent = duyOz.textContent;
        return;
      }

      var sutMax = veri.kriterler.map(function (k, j) {
        return Math.max.apply(null, sec.map(function (s) { return s.puan[j]; }));
      });
      var mcda = [], maxPisman = [], minPuan = [], maxPuan = [], pisMat = [];
      sec.forEach(function (s, i) {
        var pis = s.puan.map(function (u, c) { return sutMax[c] - u; });
        pisMat.push(pis);
        maxPisman.push(Math.max.apply(null, pis));
        minPuan.push(Math.min.apply(null, s.puan));
        maxPuan.push(Math.max.apply(null, s.puan));
        if (hesaplanir) {
          var agirlikli = s.puan.reduce(function (a, u, c) { return a + u * veri.agirlik[c]; }, 0);
          mcda.push(agirlikli / toplam);
        }
        $("#m8-mcda-" + i).textContent = hesaplanir ? trSayi(mcda[i], 2) : "—";
      });

      var ort = hesaplanir ? ondekiler(mcda) : [], fark = ondekiler(maxPisman, true);
      wMcda.textContent = sonuc(ort);
      wReg.textContent = sonuc(fark);
      wMin.textContent = sonuc(ondekiler(minPuan));
      wMax.textContent = sonuc(ondekiler(maxPuan));
      var ortak = ort.filter(function (i) { return fark.includes(i); });
      var yorum;
      if (!hesaplanir) {
        yorum = agirlikHatali ? dil("Ağırlıklar 0 ile 100 arasında tam sayı olmalı.", "Weights must be whole numbers from 0 to 100.") : dil("Ağırlıklı ortalama için en az bir ağırlık sıfırdan büyük olmalı.", "The weighted average requires at least one positive weight.");
        yorum += dil(" Diğer karşılaştırmalar ağırlıklara bağlı değildir.", " The other comparisons do not depend on weights.");
      } else if (ort.length === sec.length && fark.length === sec.length) {
        yorum = dil("Ağırlıklı puan ve en büyük fark açısından tüm seçenekler eşit.", "All options tie on both the weighted score and the maximum gap.");
      } else if (ort.length === 1 && fark.length === 1 && ortak.length) {
        yorum = dil("İki hesapta da aynı seçenek öne çıkıyor (", "The same option ranks first by both methods (") + adlar(ort) + ").";
      } else if (ort.length > 1 || fark.length > 1) {
        yorum = dil("En az bir hesapta eşitlik var. ", "At least one method produced a tie. ") + (ortak.length ? dil("İkisinde de öne çıkanlar arasında ", "Both methods rank “") + adlar(ortak) + dil(" yer alıyor.", "” among the top choices.") : dil("İki hesap farklı seçenekleri öne çıkarıyor.", "The two methods favor different options."));
      } else {
        yorum = dil(
          "Ağırlıklı puana göre " + adlar(ort) + " önde. Her sütunda en iyi puana yakın kalmayı önemsiyorsanız " + adlar(fark) + " öne çıkıyor.",
          "“" + adlar(ort) + "” has the highest weighted score. “" + adlar(fark) + "” has the smallest maximum gap."
        );
      }
      ozet.textContent = yorum + (hesaplanir ? dil(" En yüksek ağırlıklı puan ", " The highest weighted score is ") + trSayi(mcda[ort[0]], 2) + "." : "") +
        dil(" “" + adlar(fark) + "” için hiçbir sütunda en iyi puanla fark " + maxPisman[fark[0]] + " puanı aşmıyor.",
          " The largest gap for “" + adlar(fark) + "” is " + maxPisman[fark[0]] + (maxPisman[fark[0]] === 1 ? " point." : " points."));

      pisKap.innerHTML = '<table class="veri-tablo"><thead><tr><th scope="col">' + dil("Seçenek", "Option") + '</th>' +
        veri.kriterler.map(function (k) { return '<th scope="col">' + kacis(k) + "</th>"; }).join("") +
        '<th scope="col">' + dil("En büyük fark", "Largest gap") + '</th></tr></thead><tbody>' +
        sec.map(function (s, i) {
          var onde = fark.includes(i);
          return '<tr class="' + (onde ? "kazanan-satir" : "") + '"><th scope="row">' + kacis(s.ad) + "</th>" +
            pisMat[i].map(function (v) { return '<td class="mono">' + v + "</td>"; }).join("") +
            '<td class="mono">' + maxPisman[i] + (onde ? ' ✓<span class="gizli">' + dil(" En büyük farkı en düşük olan seçenek", " Option with the smallest maximum gap") + '</span>' : "") + "</td></tr>";
        }).join("") + "</tbody></table>";

      if (hesaplanir) {
        if (ayarla) duyAg.value = Math.round(1000 * veri.agirlik[+duyKrit.value || 0] / toplam) / 10;
        duyarlilikCiz();
      }
    }

    function duyarlilikCiz() {
      if (duyAg.disabled) return;
      var kIdx = +duyKrit.value || 0, wSec = +duyAg.value / 100;
      duyVal.textContent = trYuzde(wSec, 1);
      var digerTop = veri.agirlik.reduce(function (top, w, j) { return j === kIdx ? top : top + w; }, 0);
      var s0 = veri.secenekler.map(function (s) {
        return s.puan.reduce(function (top, u, j) {
          if (j === kIdx) return top;
          return top + u * (digerTop ? veri.agirlik[j] / digerTop : 1 / (s.puan.length - 1));
        }, 0);
      });
      var s1 = veri.secenekler.map(function (s) { return s.puan[kIdx]; });
      function skorlarAt(w) {
        return s0.map(function (a, i) { return (1 - w) * a + w * s1[i]; });
      }
      var anlik = skorlarAt(wSec), lider = ondekiler(anlik);
      // Doğrusal puanların kesişimleri, kaydırıcının adımından bağımsızdır.
      var dugumler = [0, 1];
      for (var i = 0; i < s0.length; i++) {
        for (var j = 0; j < i; j++) {
          var fark0 = s0[i] - s0[j], fark1 = s1[i] - s1[j];
          if (fark0 * fark1 < 0) dugumler.push(fark0 / (fark0 - fark1));
        }
      }
      dugumler.sort(function (a, b) { return a - b; });
      dugumler = dugumler.filter(function (w, i, a) { return !i || w - a[i - 1] > 1e-10; });
      var esikler = [];
      dugumler.forEach(function (w, i) {
        var esit = ondekiler(skorlarAt(w));
        if (esit.length < 2) return;
        var farkli = [dugumler[i - 1], dugumler[i + 1]].some(function (komsu) {
          return komsu !== undefined && ondekiler(skorlarAt((w + komsu) / 2)).join() !== esit.join();
        });
        if (farkli) esikler.push(trYuzde(w, 2) + " (" + adlar(esit) + ")");
      });
      duyOz.textContent = dil(
        "“" + veri.kriterler[kIdx] + "” için ağırlık " + trYuzde(wSec, 1) + " iken " +
          (lider.length === 1 ? "en yüksek puanı alan seçenek " : "ilk sırayı paylaşan seçenekler "),
        "With “" + veri.kriterler[kIdx] + "” weighted at " + trYuzde(wSec, 1) +
          (lider.length === 1 ? ", the leading option is " : ", the top options are ")
      ) + adlar(lider) + " (" + trSayi(anlik[lider[0]], 2) + "). " +
        (esikler.length ? dil("İlk sırada eşitlik şu ağırlıklarda oluşuyor (yaklaşık) ", "The top scores tie at approximately ") + esikler.join(", ") + "."
          : lider.length > 1 ? dil("Bu eşitlik tüm ağırlıklarda sürüyor.", "This tie persists at every weight.")
          : dil("Bu ağırlığı değiştirseniz de aynı seçenek önde kalıyor.", "The same option stays ahead at every weight."));

      var renkler = ["var(--vurgu)", "var(--camgobegi)", "var(--turuncu)"];
      var x = function (w) { return (36 + 560 * w).toFixed(2); };
      var y = function (v) { return (157 - 1.4 * v).toFixed(2); };
      var grafik = '<svg viewBox="0 0 620 185" role="img" aria-label="' + dil("Yatay eksen ağırlık yüzdesi, dikey eksen puan. Güncel değerler grafiğin altında.", "Weight as a percentage on the horizontal axis and score on the vertical axis. Current values are below the chart.") + '">';
      [0, 50, 100].forEach(function (p) {
        grafik += '<line class="svg-izgara" x1="36" x2="596" y1="' + y(p) + '" y2="' + y(p) + '"/>' +
          '<text class="svg-etiket" x="30" y="' + (+y(p) + 4) + '" text-anchor="end">' + p + '</text>' +
          '<text class="svg-etiket" x="' + x(p / 100) + '" y="177" text-anchor="middle">' + trYuzde(p / 100, 0) + '</text>';
      });
      grafik += '<line x1="' + x(wSec) + '" y1="17" x2="' + x(wSec) + '" y2="157" stroke="var(--soluk)" stroke-dasharray="3 3"/>';
      var lejant = veri.secenekler.map(function (s, i) {
        grafik += '<line x1="36" y1="' + y(s0[i]) + '" x2="596" y2="' + y(s1[i]) + '" stroke="' + renkler[i] + '" stroke-width="2.5"/>' +
          '<circle cx="' + x(wSec) + '" cy="' + y(anlik[i]) + '" r="4.5" fill="' + renkler[i] + '"/>';
        return '<span><span class="lejant-renk" style="background:' + renkler[i] + '"></span> ' +
          kacis(s.ad) + ' · ' + trSayi(anlik[i], 2) + (lider.includes(i) ? " ✓" : "") + "</span>";
      });
      duySvg.innerHTML = grafik + '</svg><div class="lejant-satir" style="overflow-wrap:anywhere">' + lejant.join("") + "</div>";
    }

    duyKrit.addEventListener("change", function () { hesaplaM8(true); });
    duyAg.addEventListener("input", duyarlilikCiz);
    var ornekler = $$("[data-m8-preset]");
    function secimGoster(anahtar) {
      ornekler.forEach(function (b) {
        var secili = b.dataset.m8Preset === anahtar;
        b.classList.toggle("secili", secili);
        b.setAttribute("aria-pressed", String(secili));
      });
    }
    secimGoster("klinik");
    ornekler.forEach(function (b) {
      b.addEventListener("click", function () {
        veri = JSON.parse(JSON.stringify(sablonlar[b.dataset.m8Preset]));
        secimGoster(b.dataset.m8Preset);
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
      return p * Math.log1p(b * f) + (1 - p) * Math.log1p(-f);
    }
    function sifirBuyumeEsigi(p, b, fStar) {
      if (fStar <= 0) return 0;
      var lo = fStar, hi = 1;
      for (var i = 0; i < 40; i++) {
        var mid = 0.5 * (lo + hi);
        if (logBuyume(mid, p, b) > 0) lo = mid; else hi = mid;
      }
      return 0.5 * (lo + hi);
    }

    function kellyOrani(p, b) {
      var ev = p * b - (1 - p);
      return ev > 1e-12 ? ev / b : 0;
    }

    function kellyYontemleri(p, b, S0) {
      var tam = kellyOrani(p, b);
      var yuksek = tam > 0 ? sinirla(Math.max(sifirBuyumeEsigi(p, b, tam) * 1.15, tam * 2.1), 0.15, 0.85) : 0.45;
      return [
        { ad: dil("Yarım Kelly", "Half Kelly"), f: tam / 2, renk: "var(--camgobegi)" },
        { ad: dil("Tam Kelly", "Full Kelly"), f: tam, renk: "var(--vurgu)" },
        { ad: dil("Sabit pay", "Fixed fraction"), f: 0.10, renk: "var(--mor)" },
        { ad: dil("Yüksek pay", "Higher fraction"), f: yuksek, renk: "var(--kirmizi)" }
      ].map(function (st) {
        st.ad += " (" + trYuzde(st.f, 1) + ")";
        st.yol = [S0]; st.son = []; st.cok = 0;
        return st;
      });
    }

    function puanYaz(v) {
      if (v > 0 && (v < 0.01 || v >= 1e8)) return v.toExponential(2).replace(".", dil(",", ".")).split("e").map(function (bolum, i) {
        return i ? " × 10" + String(+bolum).replace(/[-0-9]/g, function (d) { return "⁻⁰¹²³⁴⁵⁶⁷⁸⁹"["-0123456789".indexOf(d)]; }) : bolum;
      }).join("");
      return trSayi(v, v < 100 ? 2 : 0);
    }

    function hesaplaM9() {
      var p = +pEl.value / 100, b = +bEl.value, S = +serEl.value;
      $("#m9-buyume").textContent = "";
      mcTab.hidden = true;
      mcTab.innerHTML = "";
      turVal.textContent = turEl.value;
      $$("[data-m9-preset]").forEach(function (btn) {
        var v = kellyPreset[btn.dataset.m9Preset];
        var secili = v[0] === +pEl.value && v[1] === b;
        btn.classList.toggle("secili", secili);
        btn.setAttribute("aria-pressed", String(secili));
      });
      var gecerli = S >= 100 && S <= 1000000 && S % 100 === 0;
      $("#m9-mc-btn").disabled = $("#m9-sim-btn").disabled = !gecerli;
      pVal.textContent = trYuzde(p, 0);
      bVal.textContent = trSayi(b, 1);
      if (!gecerli) {
        tamEl.textContent = yarEl.textContent = esEl.textContent = evEl.textContent = "—";
        ozEl.textContent = dil("Başlangıç puanını 100 ile 1.000.000 arasında, 100’ün katı olarak girin.", "Enter a starting score between 100 and 1,000,000 in multiples of 100.");
        egSvg.innerHTML = yolSvg.innerHTML = simOz.innerHTML = "";
        return;
      }
      var ev = p * b - (1 - p);
      var fStar = kellyOrani(p, b);
      var fHalf = fStar / 2;
      var fZero = sifirBuyumeEsigi(p, b, fStar);

      evEl.textContent = (ev >= 0 ? "+" : "") + trSayi(ev, 2);
      tamEl.textContent = trYuzde(fStar, 1);
      yarEl.textContent = trYuzde(fHalf, 1);
      esEl.textContent = fZero >= 0.9995 ? dil(">%99,95", ">99.95%") : trYuzde(fZero, 1);

      if (!fStar) {
        ozEl.innerHTML = dil("Bu oyunda ortalama net kazanç sıfır ya da daha düşük. Tam ve yarım Kelly payı <strong>%0</strong> olduğu için her iki yöntemde de başlangıç puanı korunur.", "The expected net gain is zero or negative. Full Kelly and half Kelly both risk <strong>0%</strong>, so both preserve the starting score.");
      } else {
        var gFull = logBuyume(fStar, p, b), gHalf = logBuyume(fHalf, p, b);
        ozEl.innerHTML = en
          ? "Starting with " + puanYaz(S) + " points, you risk " + trSayi(S * fStar, 2) + " with full Kelly and " +
            trSayi(S * fHalf, 2) + " with half Kelly. <strong>If you lose this round,</strong> you have <strong>" +
            trSayi(S * (1 - fStar), 2) + "</strong> points left with full Kelly and <strong>" + trSayi(S * (1 - fHalf), 2) +
            "</strong> with half Kelly."
          : "İlk turda " + puanYaz(S) + " puandan tam Kelly ile " + trSayi(S * fStar, 2) +
          ", yarım Kelly ile " + trSayi(S * fHalf, 2) + " puan ayırırsınız. <strong>Bu turu kaybederseniz</strong> tam Kelly ile <strong>" +
          trSayi(S * (1 - fStar), 2) + "</strong>, yarım Kelly ile <strong>" + trSayi(S * (1 - fHalf), 2) + "</strong> puan kalır.";
        $("#m9-buyume").textContent = en
          ? "In this example, half Kelly retains " + trYuzde(gHalf / gFull, 1) + " of the expected logarithmic growth of full Kelly."
          : "Yarım Kelly bu örnekte tam Kelly’nin beklenen logaritmik büyümesinin " + trYuzde(gHalf / gFull, 1) + " kadarını korur.";
      }

      /* Büyüme eğrisi g(f) */
      var W = 640, H = 185, pL = 48, pR = 16, pT = 18, pB = 28;
      var maxF = Math.min(1, Math.max(0.5, fZero * 1.25));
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
      var kPozAlan = fStar > 0 ? '<rect x="' + pL + '" y="' + pT + '" width="' + Math.max(0, xm(Math.min(maxF, fZero)) - pL).toFixed(1) + '" height="' + Math.max(0, y0 - pT).toFixed(1) + '" fill="var(--yesil-z)" opacity="0.45"/>' : "";
      var kNegAlan = fZero < maxF ? '<rect x="' + xm(fZero).toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + Math.max(0, (W - pR) - xm(fZero)).toFixed(1) + '" height="' + Math.max(0, (H - pB) - y0).toFixed(1) + '" fill="var(--kirmizi-z)" opacity="0.45"/>' : "";
      var isaret = fStar > 0
        ? '<line x1="' + xm(fStar).toFixed(1) + '" y1="' + ym(logBuyume(fStar, p, b)).toFixed(1) + '" x2="' + xm(fStar).toFixed(1) + '" y2="' + y0.toFixed(1) + '" stroke="var(--vurgu)" stroke-dasharray="3 3" stroke-width="1.3"/>' +
          '<circle cx="' + xm(fHalf).toFixed(1) + '" cy="' + ym(logBuyume(fHalf, p, b)).toFixed(1) + '" r="5" fill="var(--camgobegi)" stroke="var(--kart)" stroke-width="1.3"/>' +
          '<circle cx="' + xm(fStar).toFixed(1) + '" cy="' + ym(logBuyume(fStar, p, b)).toFixed(1) + '" r="6" fill="var(--vurgu)" stroke="var(--kart)" stroke-width="1.5"/>' +
          '<circle cx="' + xm(fZero).toFixed(1) + '" cy="' + y0.toFixed(1) + '" r="5" fill="var(--kirmizi)" stroke="var(--kart)" stroke-width="1.3"/>' +
          '<text class="svg-etiket" x="' + sinirla(xm(fStar) + 6, pL + 4, W - 130).toFixed(1) + '" y="' + Math.max(pT + 11, ym(logBuyume(fStar, p, b)) - 6).toFixed(1) + '">' + dil("Tam Kelly", "Full Kelly") + " (" + trYuzde(fStar, 1) + ")</text>"
        : "";
      egSvg.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img">' +
        kPozAlan + kNegAlan +
        '<line class="svg-izgara" x1="' + pL + '" y1="' + y0.toFixed(1) + '" x2="' + (W - pR) + '" y2="' + y0.toFixed(1) + '"/>' +
        '<polyline fill="none" stroke="var(--vurgu)" stroke-width="2.5" points="' + pts.join(" ") + '"/>' +
        isaret +
        '<text class="svg-etiket" x="' + pL + '" y="' + (H - 6) + '">' + trYuzde(0, 0) + '</text>' +
        '<text class="svg-etiket" x="' + ((pL + W - pR) / 2).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">' + dil("Her turda ayrılan pay", "Fraction at risk per round") + '</text>' +
        '<text class="svg-etiket" x="' + (W - pR) + '" y="' + (H - 6) + '" text-anchor="end">' + trYuzde(maxF, 0) + "</text></svg>";

      simuleYolM9();
    }

    function simuleYolM9() {
      var p = +pEl.value / 100, b = +bEl.value, S0 = +serEl.value, T = +turEl.value;
      var strats = kellyYontemleri(p, b, S0);

      for (var t = 1; t <= T; t++) {
        var kaz = Math.random() < p;
        strats.forEach(function (st) {
          var once = st.yol[st.yol.length - 1];
          var yeni = kaz ? once * (1 + b * st.f) : once * (1 - st.f);
          st.yol.push(yeni);
        });
      }

      /* Log ölçekli yol grafiği */
      var W = 640, H = 205, pL = 74, pR = 16, pT = 18, pB = 28;
      var minL = Math.log10(S0 * 0.05), maxL = Math.log10(S0 * 10);
      strats.forEach(function (st) {
        st.yol.forEach(function (v) {
          var lv = Math.log10(v);
          if (lv > maxL) maxL = lv;
          if (lv < minL) minL = lv;
        });
      });
      minL = minL - 0.15;
      maxL = maxL + 0.15;
      var xm = function (t) { return pL + (t / T) * (W - pL - pR); };
      var ym = function (v) {
        var lv = Math.log10(v);
        return H - pB - ((lv - minL) / (maxL - minL)) * (H - pT - pB);
      };
      var svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img">' +
        '<line class="svg-izgara" x1="' + pL + '" y1="' + ym(S0).toFixed(1) + '" x2="' + (W - pR) + '" y2="' + ym(S0).toFixed(1) + '"/>';
      strats.forEach(function (st, idx) {
        var pts = st.yol.map(function (v, t) { return xm(t).toFixed(1) + "," + ym(v).toFixed(1); }).join(" ");
        svg += '<polyline fill="none" stroke="' + st.renk + '" stroke-width="2.2" points="' + pts + '"/>' +
          '<text class="svg-etiket" x="' + (pL + 6) + '" y="' + (pT + 10 + idx * 14) + '" fill="' + st.renk + '">■ ' + st.ad + ": " + puanYaz(st.yol[T]) + "</text>";
      });
      svg += '<text class="svg-etiket" x="' + (pL - 6) + '" y="' + (ym(S0) + 4).toFixed(1) + '" text-anchor="end">' + S0 + "</text>" +
        '<text class="svg-etiket" x="' + ((pL + W - pR) / 2).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">' +
        dil("Tur sayısı · Yatay çizgi başlangıç puanını gösterir", "Rounds · The horizontal line marks the starting score") + '</text></svg>';
      yolSvg.innerHTML = svg;

      simOz.innerHTML = dil(T + " tur sonunda kalan puanlar", "Points left after " + T + " rounds") + "<br>" + strats.map(function (st) {
        return st.ad + " <strong>" + puanYaz(st.yol[T]) + "</strong>";
      }).join(" · ");
    }

    $("#m9-mc-btn").addEventListener("click", function () {
      var p = +pEl.value / 100, b = +bEl.value, S0 = +serEl.value, T = +turEl.value;
      var strats = kellyYontemleri(p, b, S0);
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
      var html = '<table class="veri-tablo"><caption>' + D + dil(' oyun, her biri ', ' games of ') + T + dil(' tur', ' rounds each') +
        '</caption><thead><tr><th>' + dil('Yaklaşım', 'Strategy') + '</th><th>' + dil('Ortanca puan', 'Median score') +
        '</th><th>' + dil('Ortalama puan', 'Mean score') + '</th><th>' +
        dil('Başlangıç puanının dörtte birinden azıyla biten oyunlar', 'Games ending below one quarter of the starting score') +
        '</th></tr></thead><tbody>';
      strats.forEach(function (st) {
        html += "<tr><td><strong>" + st.ad + '</strong></td><td class="mono">' + puanYaz(ortanca(st.son)) +
          '</td><td class="mono">' + puanYaz(ortalama(st.son)) +
          '</td><td class="mono">' + trYuzde(st.cok / D, 1) + "</td></tr>";
      });
      html += '</tbody></table><p class="kucuk" style="margin-top:8px">' + (en
        ? 'With the higher fraction, ' + strats[3].cok + ' out of ' + D + ' games ended below ' + puanYaz(S0 * 0.25) +
          ' points. The last column counts final scores only. Results can vary from run to run.'
        : 'Yüksek payla oynanan ' + D + ' oyunun ' + strats[3].cok + ' tanesi ' + puanYaz(S0 * 0.25) +
          ' puanın altında bitti. Son sütun yalnızca son turu dikkate alır. Sonuçlar her tekrarda değişebilir.') + '</p>';
      mcTab.hidden = false;
      mcTab.innerHTML = html;
    });

    var kellyPreset = { ornek: [60, 1.0], iliski: [55, 1.2], proje: [35, 3.0], denge: [52, 1.0], toksik: [40, 1.2] };
    [pEl, bEl, serEl, turEl].forEach(function (el) { el.addEventListener("input", hesaplaM9); });
    $("#m9-sim-btn").addEventListener("click", simuleYolM9);
    $$("[data-m9-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var v = kellyPreset[btn.dataset.m9Preset];
        pEl.value = v[0]; bEl.value = v[1];
        if (btn.dataset.m9Preset === "ornek") serEl.value = 100;
        hesaplaM9();
      });
    });
    hesaplaM9();
  })();

  /* ==================== BAŞLAT ==================== */
  ilerlemeGuncelle();
  rota();

  /* Çevrimdışı PWA önbelleği (harici betik, Netlify CSP script-src 'self' ile tam uyumlu) */
  if (
    typeof navigator !== "undefined" &&
    navigator.serviceWorker &&
    typeof location !== "undefined" &&
    location.protocol &&
    location.protocol.indexOf("http") === 0
  ) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").catch(function () {});
    });
  }
})();
