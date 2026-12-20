// Çevrim dışı DOM testleri. LinkeDOM sadece geliştirme sırasında kullanılır.
import {parseHTML} from 'linkedom/worker';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const read = file => readFileSync(new URL('../'+file, import.meta.url),'utf8');
const {window, document} = parseHTML(read('index.html'));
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
const localStorage = { getItem:()=>JSON.stringify({soruSurumu:2,tema:'dark', test:{'modul-1:0':1},okundu:{'modul-1':true}}),setItem(){} };
runInNewContext(read('rehber.js'),{document,window,location,history,localStorage,console});
assert.equal(document.documentElement.dataset.theme,'dark');
assert.equal(all('.test-madde.cevaplandi').length,0);
for (const a of all('a[href^="#/"]')) {
  const [,view,part] = a.getAttribute('href').split('/');
  assert.ok(document.getElementById('v-'+(view||'giris')));
  if(part) assert.ok(document.getElementById(view+'-'+part),a.outerHTML);
}
for(const a of all('a[data-k]')) assert.ok(document.getElementById(a.dataset.k));
const ids = all('[id]').map(x=>x.id);
assert.equal(ids.length,new Set(ids).size);
// Metindeki sayılar ile ilk açılan uygulamalar tutarlı kalmalı.
assert.equal($('[data-okundu="modul-1"]').getAttribute('aria-pressed'),'true');
assert.equal(all('.pusula-soru').length,5);
assert.equal(all('.konusma').length,9);
assert.match(text('.pusula-soru'),/Tarama/);
assert.equal($('#m4-senaryo').value,'karsi');
assert.equal($('#m4-sim-kap').value,'2');
assert.equal($('#m5-prior').value,'1');
assert.equal(text('#m5-ppv'),'%8,3');
assert.match(text('#m5-ozet'),/108.*9.*99/);
assert.equal($('#m9-sermaye').value,'100');
assert.equal(text('#m9-tam'),'%20,0');
assert.equal(text('#m9-yarim'),'%10,0');
assert.equal(all('.ornek-grid > .klinik:first-child').length,9);
assert.equal(all('details[open]').length,0);
const names = [
  'Optimal Stopping','Exploration–Exploitation Trade-off','Scheduling','Caching',
  'Bayesian Updating','Overfitting','Simulated Annealing','Minimax Regret','Kelly Criterion'
];
function search(name,i) {
  input('#ara',name);
  assert.ok($('#ara-sonuc button'),name);
  click('#ara-sonuc button');
  assert.equal($('.view.aktif').id,'v-modul-'+i,name);
  assert.equal($('#ara-sonuc').hidden,true);
}
names.forEach((name,i)=>{
  const mod = 'modul-'+(i+1);
  for (const sel of ['#v-'+mod+' .yontem','[data-kart="'+mod+'"] .kart-ust']) {
    assert.ok(text(sel).includes('('+name+')'),name);
  }
  search(name.replace('–','-'),i+1);
});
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
search('cocugunuzun',5);
assert.ok($('#v-modul-5 .konusma').open);
console.log('OK • İlk örnekler, 9 konuşma, Türkçe ve İngilizce arama, kapalı ayrıntıları açma');
for (const q of all('.pusula-soru')) {
  q.click();
  const shown=all('.pusula-yanit:not([hidden])');
  assert.equal(shown.length,1);
  assert.equal(shown[0].id,q.getAttribute('aria-controls'));
  shown[0].querySelector('.dugme').click();
}
assert.equal($('#m8-bag-not').hidden,true);
assert.match(text('#m8-win-mcda'),/Okul çıkışı/);
input('#m8-duy-agirlik',20);
assert.match(text('#m8-duy-ozet'),/Sabah/);
click('a[data-ornek="bag"]');
assert.equal($('#m8-bag-not').hidden,false);
assert.match(text('#m5-ozet'),/116.*18.*98/);
assert.equal(text('#m5-ppv'),'%15,5');
click('[data-m5-preset="poliklinik"]');
assert.equal(text('#m5-ppv'),'%79,4');
assert.match(text('#m5-ozet'),/340.*270.*70/);
click('[data-m5-preset="tarama"]');
assert.equal($('#m5-prior').value,'2');
assert.match(text('#m1-esik'),/^5 /);
assert.match(text('#m1-olasilik'),/%38,9/);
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
assert.match(text('#m2-faza'),/yetersiz/);
click('[data-m3-preset="poliklinik"]');
input('#m3-algo','moore','change');
assert.doesNotMatch(text('#m3-ozet'),/intihar/i);
input('#m3-tablo-body input','Acil intihar riski değerlendirmesi');
assert.match(text('#m3-ozet'),/durduruldu/);
input('#m4-senaryo','karsi','change');click('#m4-hepsi-btn');
assert.match(text('#m4-sim-ozet'),/LRU: 1.*FIFO: 2/);
click('[data-m5-preset="ayirtEtmeyen"]');
assert.match(text('#m5-ppv'),/%80/);
assert.doesNotMatch(text('#m5-ozet'),/güçlü bir işaret/);
input('#m5-prior',0.5);input('#m5-spec',99.5);
assert.match(text('#m5-ppv'),/%33,4/);
assert.match(text('#m5-matris'),/4,975/);
input('#m5-alan','pareto','change');input('#m5-gecen',10);click('#m5-tahmin-btn');
assert.match(text('#m5-gt-sonuc'),/14,1/);
click('#m6-oyun-btn-3');assert.ok(text('#m6-oyun-sonuc'));
click('#m7-mc-btn');assert.ok(text('#m7-mc-sonuc'));
click('[data-m8-preset="klinik"]');
input('[data-m8-u="2,1"]',62);
assert.match(text('#m8-win-regret'),/Eşit/);
for(const el of all('[data-m8-u]')) input(el,50);
for(const id of ['mcda','regret','maximin','maximax']) assert.match(text('#m8-win-'+id),/Eşit/);
for(const el of all('[data-m8-w]')) input(el,0);
assert.equal(text('#m8-w-top'),'Toplam: 0');
assert.equal(text('#m8-win-mcda'),'—');
click('#m9-mc-btn');assert.equal($('#m9-mc-tablo').hidden,false);
click('[data-m9-preset="toksik"]');assert.equal($('#m9-mc-tablo').hidden,true);
location.hash='#/test';window.dispatchEvent(new window.Event('hashchange'));
const items=all('#karisik-liste .test-madde');
assert.equal(items.length,18);
for(const el of items) {
  const options=[...el.querySelectorAll('button[data-secenek]')];
  assert.equal(options.length,4);
  const letter='ABCD'[Number(el.dataset.dogru)];
  assert.ok(el.querySelector('.test-aciklama').textContent.includes('Doğru yanıt: '+letter));
  options.reduce((a,b)=>a.textContent.length>=b.textContent.length?a:b).click();
}
assert.equal(text('#karisik-skor'),'Yanıtlanan: 18 / 18 · Doğru: 5');
assert.ok(!$('#karisik-rapor').hidden);
click('#karisik-yenile');
assert.equal(all('#karisik-liste .cevaplandi').length,0);
console.log('OK • 9 modül, 5 başlangıç sorusu, 18 test maddesi ve iç bağlantılar');
for(const item of all('#karisik-liste .test-madde')) item.querySelector('[data-secenek="'+item.dataset.dogru+'"]').click();
assert.match(text('#karisik-skor'),/Doğru: 18$/);
const modules = new Set();
for(let a=0;a<4;a++) {
  all('.pusula-kart')[a].click();
  const count=all('.pusula-kart').length;
  for(let b=0;b<count;b++) {
    if(b) all('.pusula-kart')[a].click();
    all('.pusula-kart')[b].click();
    const [,view,part]=all('#pusula-kap a')[1].getAttribute('href').split('/');
    assert.ok(document.getElementById(view+'-'+part));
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
