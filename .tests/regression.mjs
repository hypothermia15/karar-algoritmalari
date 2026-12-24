// Çevrim dışı DOM testleri. LinkeDOM sadece geliştirme sırasında kullanılır.
import {parseHTML} from 'linkedom/worker';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const read = file => readFileSync(new URL('../'+file, import.meta.url),'utf8');
const questionKeys = [];
for (const en of [false, true]) {
  const lang = en ? 'en' : 'tr';
  const otherFile = en ? 'index.html' : 'en.html';
  const {window, document} = parseHTML(read(en ? 'en.html' : 'index.html'));
  assert.equal(document.documentElement.getAttribute('lang'),lang);
  console.log(lang.toUpperCase());
  function percent(value) {
    return en ? value+'%' : '%'+value.replace('.',',');
  }
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const text = s => $(s).textContent.trim();
  const click = s => $(s).click();
  function input(s, value, event='input') {
    const el = typeof s === 'string' ? $(s) : s;
    el.value = String(value);
    el.dispatchEvent(new window.Event(event, {bubbles:true}));
  }
  // LinkeDOM'da yerleşik olmayan form alanları ve sayfa hareketleri.
  for (const el of all('select')) {
    Object.defineProperties(el, {
      selectedIndex: {get(){ return Math.max(0,[...this.options].findIndex(x=>x.selected)); }},
      value: {get(){ return this.options[this.selectedIndex]?.value || ''; },
        set(v){ for(const o of this.options) o.toggleAttribute('selected',o.value === v); }}
    });
  }
  Object.defineProperty(window.HTMLInputElement.prototype, 'valueAsNumber', {
    get(){ return this.value === '' ? NaN : Number(this.value); }, configurable:true
  });
  Object.defineProperty(window.HTMLInputElement.prototype, "validity", {get(){return {valid: this.value !== ""};},configurable:true});
  window.scrollTo = window.HTMLElement.prototype.scrollIntoView = ()=>{};
  const location = {hash:''};
  const history = {pushState(_,__,hash){location.hash=hash;}};
  const localStorage = { getItem:()=>JSON.stringify({soruSurumu:4,tema:'dark', test:{'modul-1:0':1},okundu:{'modul-1':true}}),setItem(){} };
  runInNewContext(read('rehber.js'),{document,window,location,history,localStorage,console});
  assert.equal(document.documentElement.dataset.theme,'dark');
  assert.equal(all('.test-madde.cevaplandi').length,0);
  for (const a of all('a[href^="#/"]')) {
    const [,view,part] = a.getAttribute('href').split('/');
    assert.ok(document.getElementById('v-'+(view||'giris')));
    if(part) assert.ok(document.getElementById(view+'-'+part),a.outerHTML);
  }
  for(const a of all('a[data-k]')) assert.ok(document.getElementById(a.dataset.k));
  for (const label of all('label[for]')) assert.ok(document.getElementById(label.getAttribute('for')),label.outerHTML);
  for (const a of all('a[data-ornek]')) {
    const mod = a.closest('.view').dataset.view;
    const number = mod.split('-')[1];
    assert.equal(a.closest('.adim').id,mod+'-ornekler');
    assert.ok($('#v-'+mod+' [data-m'+number+'-preset="'+a.dataset.ornek+'"]'),a.outerHTML);
  }
  const ids = all('[id]').map(x=>x.id);
  assert.equal(ids.length,new Set(ids).size);
  // Metindeki sayılar ile ilk açılan uygulamalar tutarlı kalmalı.
  assert.equal($('[data-okundu="modul-1"]').getAttribute('aria-pressed'),'true');
  assert.equal(all('.pusula-soru').length,5);
  assert.equal(all('.konusma').length,9);
  assert.match(text('.pusula-soru'),en ? /probability/ : /olasılığı/);
  assert.equal($('#m4-senaryo').value,'karsi');
  assert.equal($('#m4-sim-kap').value,'2');
  assert.equal($('#m5-prior').value,'1');
  assert.equal(text('#m5-ppv'),percent('8.3'));
  assert.match(text('#m5-ozet'),/108.*9.*99/);
  assert.equal($('#m9-sermaye').value,'100');
  assert.equal(text('#m9-tam'),percent('20.0'));
  assert.equal(text('#m9-yarim'),percent('10.0'));
  assert.equal(all('.ornek-grid > .ana-ornek:first-child').length,9);
  assert.equal(all('.adim[id$="-kural"] .literatur-kutu').length,9);
  assert.equal(all('.adim[id$="-ornekler"] .sinir-kutu').length,9);
  assert.ok(document.getElementById('k-belton2002'));
  assert.equal(all('details[open]').length,0);
  const names = [
    'Optimal Stopping','Exploration–Exploitation Trade-off','Scheduling','Caching',
    'Bayesian Updating','Overfitting and Early Stopping','Simulated Annealing','Minimax Regret and Multi-Criteria Decision Analysis','Kelly Criterion'
  ];
  function search(name,i) {
    input('#ara',name);
    assert.ok($('#ara-sonuc button'),name);
    click('#ara-sonuc button');
    assert.equal($('.view.aktif').id,'v-modul-'+i,name);
    assert.equal($('#ara-sonuc').hidden,true);
  }
  function go(hash) {
    location.hash=hash;
    window.dispatchEvent(new window.Event('hashchange'));
    assert.equal($('[data-dil]').getAttribute('href'), otherFile+hash);
  }
  assert.equal($('.dil [aria-current="page"]').getAttribute('lang'),lang);
  assert.equal($('[data-dil]').getAttribute('lang'),en ? 'tr' : 'en');
  assert.equal($('[data-dil]').getAttribute('href'),otherFile+'#/');
  go('#/giris/kurallar');
  assert.equal($('.view.aktif').id,'v-giris');
  assert.equal(all('[data-kart]').length,9);
  names.forEach((name,i)=>{
    const mod = 'modul-'+(i+1);
    const card = '[data-kart="'+mod+'"]';
    const view = '#v-'+mod;
    assert.equal($(card).getAttribute('href'),'#/'+mod);
    assert.equal($('[data-nav="'+mod+'"]').getAttribute('href'),'#/'+mod);
    for (const sel of [view+' .yontem',card+' .kart-baslik']) {
      const translation = $(sel+' .diger-ad');
      assert.equal(translation.getAttribute('lang'),en ? 'tr' : 'en');
      assert.match(translation.textContent,/^\(.+\)$/);
      assert.equal(en ? $(sel).firstChild.textContent.trim() : translation.textContent.slice(1,-1),name);
    }
    assert.equal(text(view+' .yontem'),text(card+' .kart-baslik'));
    const links = all(view+' .adimlar a');
    const steps = all(view+' .adim');
    assert.equal(links.length,4);
    assert.equal(steps.length,4);
    assert.equal(steps[0].id,mod+'-kural');
    assert.equal(steps[1].id,mod+'-ornekler');
    assert.ok(['hesap','sim'].includes(steps[2].id.split('-').pop()));
    assert.equal(steps[3].id,mod+'-soru');
    assert.ok(steps[0].querySelector('p'));
    assert.equal(steps[0].querySelectorAll('.uc-adim > li').length,3);
    assert.equal(steps[0].querySelector('.ornek-grid,.konusma,.test-madde,.arac-kutu'),null);
    assert.ok(steps[1].querySelector('.konusma'));
    assert.ok(steps[1].querySelector('.ornek-grid'));
    assert.ok(steps[2].querySelector('input,select,button'));
    assert.equal(steps[3].querySelectorAll('.test-madde').length,2);
    go($(card).getAttribute('href'));
    assert.equal($('.view.aktif').id,'v-'+mod);
    steps.forEach((step,j)=>{
      assert.equal(links[j].getAttribute('href'),'#/'+mod+'/'+step.id.slice(mod.length+1));
      assert.deepEqual(all(view+' .adim:not([hidden])').map(x=>x.id),[step.id]);
      assert.deepEqual(links.map(a=>a.getAttribute('aria-current')),steps.map(s=>s===step?'step':null));
      if(j<3) {
        const next = step.querySelector('.adim-gecis a.dugme-vurgu');
        assert.equal(next.getAttribute('href'),links[j+1].getAttribute('href'));
        if(!j) assert.match(next.textContent,en ? /Go to the example/ : /Örneğe geç/);
        next.click(); // Örneğin değerlerini uygula. LinkeDOM adres değişimini tetiklemez.
        go(next.getAttribute('href'));
      }
    });
    search(name.replace('–','-'),i+1);
    assert.equal(steps[0].hidden,false);
  });
  go('#/modul-5/sim');
  assert.ok($('#modul-5-sim').open);
  assert.equal($('#modul-5-hesap').hidden,false);
  search('Multi-Criteria Decision Analysis',8);
  search('Önbellekleme',4);
  search('Bayes guncellemesi',5);
  search('Explore/Exploit',2);
  search('Thompson Sampling',2);
  assert.ok($('#modul-2-kural details').open);
  search('Weighted Shortest Processing Time',3);
  assert.ok($('#modul-3-kural details').open);
  search("Bayes' Theorem",5);
  search('Ridge Regression',6);
  assert.ok($('#modul-6-kural details').open);
  search(en ? 'this result alone cannot confirm' : 'tek basina kesin tani',5);
  assert.equal($('#modul-5-ornekler').hidden,false);
  assert.ok($('#v-modul-5 .konusma').open);
  console.log('OK • 9 yöntem × 4 adım, dil geçişi, 9 konuşma, Türkçe ve İngilizce arama, kapalı ayrıntıları açma');
  for (const q of all('.pusula-soru')) {
    q.click();
    const shown=all('.pusula-yanit:not([hidden])');
    assert.equal(shown.length,1);
    assert.equal(shown[0].id,q.getAttribute('aria-controls'));
    assert.match(shown[0].querySelector('.dugme').getAttribute('href'),/^#\/modul-[1-9]$/);
  }
  assert.equal($('#m8-bag-not').hidden,true);
  assert.match(text('#m8-win-mcda'),en ? /After school/ : /Okul çıkışı/);
  input('#m8-duy-agirlik',20);
  assert.match(text('#m8-duy-ozet'),en ? /Morning/ : /Sabah/);
  click('a[data-ornek="bag"]');
  assert.equal($('#m8-bag-not').hidden,false);
  click('[data-m5-preset="tarama"]');
  assert.match(text('#m5-ozet'),/116.*18.*98/);
  assert.equal(text('#m5-ppv'),percent('15.5'));
  click('[data-m5-preset="poliklinik"]');
  assert.equal(text('#m5-ppv'),percent('79.4'));
  assert.match(text('#m5-ozet'),/340.*270.*70/);
  click('[data-m5-preset="tarama"]');
  assert.equal($('#m5-prior').value,'2');
  assert.match(text('#m1-esik'),/^5 /);
  assert.ok(text('#m1-olasilik').includes(percent('38.9')));
  input('#m1-geri',50);
  assert.match(text('#m1-esik'),/^9 /);
  assert.ok($('[data-m2-tema="klinik"]').classList.contains('secili'));
  for(let n=0;n<30;n++) click('#m2-kollar button');
  assert.ok(text('#m2-son-hafta'));
  assert.ok(text('#m2-oyun-sonuc'));
  click('#m2-mc-btn');
  assert.equal($('#m2-mc-sonuc').hidden,false);
  click('[data-m2-tema="iliski"]');
  assert.equal($('#m2-oyun-sonuc').hidden,true);
  input('#m2-k',12);input('#m2-t',8);
  assert.match(text('#m2-faza'),en ? /Not enough time/ : /yetersiz/);
  click('[data-m3-preset="poliklinik"]');
  input('#m3-algo','moore','change');
  assert.doesNotMatch(text('#m3-ozet'),en ? /suicid/i : /intihar/i);
  input('#m3-tablo-body input',en ? 'Urgent suicide risk assessment' : 'Acil intihar riski değerlendirmesi');
  assert.match(text('#m3-ozet'),en ? /stopped/ : /durduruldu/);
  input('#m4-senaryo','karsi','change');click('#m4-hepsi-btn');
  assert.match(text('#m4-sim-ozet'),/LRU: 1.*FIFO: 2/);
  click('[data-m5-preset="ayirtEtmeyen"]');
  assert.equal(text('#m5-ppv'),percent('80.0'));
  assert.match(text('#m5-ozet'),en ? /unchanged/ : /değiştirmiyor/);
  input('#m5-prior',0.5);input('#m5-spec',99.5);
  assert.equal(text('#m5-ppv'),percent('33.4'));
  assert.match(text('#m5-matris'),en ? /4\.975/ : /4,975/);
  input('#m5-alan','pareto','change');input('#m5-gecen',10);click('#m5-tahmin-btn');
  assert.match(text('#m5-gt-sonuc'),en ? /14\.1/ : /14,1/);
  click('#m6-oyun-btn-3');assert.ok(text('#m6-oyun-sonuc'));
  click('#m7-mc-btn');assert.ok(text('#m7-mc-sonuc'));
  click('[data-m8-preset="klinik"]');
  input('[data-m8-u="2,1"]',62);
  assert.match(text('#m8-win-regret'),en ? /Tie/ : /Eşit/);
  for(const el of all('[data-m8-u]')) input(el,50);
  for(const id of ['mcda','regret','maximin','maximax']) assert.match(text('#m8-win-'+id),en ? /Tie/ : /Eşit/);
  for(const el of all('[data-m8-w]')) input(el,0);
  assert.equal(text('#m8-w-top'),en ? 'Total: 0' : 'Toplam: 0');
  assert.equal(text('#m8-win-mcda'),'—');
  click('#m9-mc-btn');assert.equal($('#m9-mc-tablo').hidden,false);
  click('[data-m9-preset="toksik"]');assert.equal($('#m9-mc-tablo').hidden,true);
  questionKeys.push(all('.test-madde[data-modul]').map(el=>[el.dataset.modul,el.dataset.dogru]));
  go('#/test');
  const items=all('#karisik-liste .test-madde');
  assert.equal(items.length,18);
  for(const el of items) {
    const options=[...el.querySelectorAll('button[data-secenek]')];
    assert.equal(options.length,4);
    const letter='ABCD'[Number(el.dataset.dogru)];
    assert.ok(el.querySelector('.test-aciklama').textContent.includes((en ? 'Correct answer: ' : 'Doğru yanıt: ')+letter));
    options.reduce((a,b)=>a.textContent.length>=b.textContent.length?a:b).click();
  }
  assert.equal(text('#karisik-skor'),en ? 'Answered: 18 / 18 · Correct: 5' : 'Yanıtlanan: 18 / 18 · Doğru: 5');
  assert.ok(!$('#karisik-rapor').hidden);
  click('#karisik-yenile');
  assert.equal(all('#karisik-liste .cevaplandi').length,0);
  console.log('OK • 9 modül, 5 başlangıç sorusu, 18 test maddesi ve iç bağlantılar');
  for(const item of all('#karisik-liste .test-madde')) item.querySelector('[data-secenek="'+item.dataset.dogru+'"]').click();
  assert.match(text('#karisik-skor'),en ? /Correct: 18$/ : /Doğru: 18$/);
  const modules = new Set();
  for(let a=0;a<4;a++) {
    all('.pusula-kart')[a].click();
    const count=all('.pusula-kart').length;
    for(let b=0;b<count;b++) {
      if(b) all('.pusula-kart')[a].click();
      all('.pusula-kart')[b].click();
      assert.equal(all('#pusula-kap a').length,1);
      const href=$('#pusula-kap a').getAttribute('href');
      assert.match(href,/^#\/modul-[1-9]$/);
      const view=href.split('/')[1];
      assert.ok(document.getElementById('v-'+view));
      modules.add(view);
      click('#pusula-bastan');
    }
  }
  assert.equal(modules.size,9);
  for(const preset of all('[data-m5-preset]')) {
    preset.click();
    assert.equal(all('#m5-matris .ikon-nokta').length,200);
  }
  for (const preset of all('[data-m3-preset]')) {
    preset.click();
    for(const rule of ['wspt','edd','moore','girilen']){
      input('#m3-algo',rule,'change');
      assert.ok(text('#m3-ozet').includes('5.'));
    }
  }
  for(const key of ['m9-b','m9-tur','m9-p','m9-sermaye']){
    click('#m9-mc-btn');
    input('#'+key,$('#'+key).value);
    assert.ok($('#m9-mc-tablo').hidden);
  }
  console.log('OK • 9 pusula yolu, 18/18, 6 Bayes senaryosu, 12 çizelge, 4 Kelly girdisi');
}
assert.deepEqual(questionKeys[1],questionKeys[0]);
