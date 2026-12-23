// Çevrimdışı ders sitelerinin arama, bağlantı ve alışveriş kontrolleri.
// node tools/ders-siteleri-test.mjs
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const cache = resolve('node_modules/.cache/ders-siteleri');
mkdirSync(cache, { recursive: true });
const outfile = resolve(cache, 'siteler.cjs');
await build({ entryPoints: ['src/dersler/apps/sites.js'], bundle: true, platform: 'node', outfile, loader: { '.webp':'dataurl' } });
const { SITES, SEARCH_HOST } = createRequire(import.meta.url)(outfile);
const context = host => ({
  desk: { settings: {}, fs: { children: () => [] }, now: () => new Date(2026,11,12), toast() {} },
  loc: { host, path: '/' }, state: {}, webData: { webState:{}, settings:{}, cookies:[] },
  emit() {}, refresh() {}, perm: () => '', go(path) { this.loc.path = path; },
});
for (const [host,site] of Object.entries(SITES)) {
  const page = site.render('/', '', context(host));
  const office = ['office.com','www.office.com','microsoft365.com'].includes(host);
  assert(page.title && page.html.includes(host === 'docs.google.com' ? 'class="eo-google eo-upload' : office ? 'class="eo-home' : 'class="wp'), host);
}
const search = (q, tab='all') => SITES[SEARCH_HOST].render('/search',q,{ ...context(SEARCH_HOST),state:{tabQ:q,tab} }).html;
for (const [q,expected] of Object.entries({
  'börek tarifi': 'www.lezzetli-tarifler.com.tr/borek', 'mercimek çorbası tarifi': 'www.lezzetli-tarifler.com.tr/mercimek',
  'hava durumu': 'www.hava-durumu.com.tr', 'e ticaret': 'www.firsat-pazari.com.tr', alisveris: 'www.firsat-pazari.com.tr',
  'haberler':'www.gunun-haberleri.com.tr', 'harita':'www.haritalar.com.tr', 'gemini':'gemini.google.com',
  'hız testi':'www.hiztesti.com.tr', 'randevu':'www.mhrs.gov.tr', 'drive':'drive.google.com', 'meet':'meet.google.com',
  'resim gösterici program indir':'www.program-indir.com.tr/resim-gosterici', 'e-devlet':'www.turkiye.gov.tr',
})) {
  const page = search(q);
  assert.equal(page.match(/class="gg-rt" data-href="([^"]+)"(?! data-ad)/)?.[1],expected,q);
  if (['e-devlet','resim gösterici program indir'].includes(q)) assert(page.includes('data-ad="1"'));
}
const headlines = [...search('haber','news').matchAll(/data-href="www.gunun-haberleri.com.tr\/haber\/(\d+)">([^<]+)/g)];
assert.equal(headlines.length,3);
for (const [,id,title] of headlines) {
  assert.equal(SITES['www.gunun-haberleri.com.tr'].render('/haber/'+id,'',context('www.gunun-haberleri.com.tr')).title,title);
}
const weather = SITES['www.hava-durumu.com.tr'];
for (const city of ['İstanbul','Ankara','İzmir','Bursa','Antalya','Trabzon']) {
  for(let day=0;day<5;day++) {
    const {html,title} = weather.render('/'+encodeURIComponent(city)+'/'+day,'',context('www.hava-durumu.com.tr'));
    assert(title.startsWith(city));
    assert.equal(html.match(/class="wx-day"/g)?.length,5);
    assert.equal(html.match(/<time>/g)?.length,6);
    assert(html.includes('/'+city+'/'+day+'" class="wx-day" aria-current="date"'));
    if(city==='İzmir' && day===1) assert(html.includes('class="wx-temp">29°'));
  }
}
const host = 'www.firsat-pazari.com.tr', store = SITES[host], ctx = context(host);
const render = (path='/') => store.render(path,'',ctx).html;
const act = (name,id,values={}) => store.act(name,values,ctx,{dataset:{id,v:id}});
assert.equal(render().match(/class="fp-card"/g)?.length,6);
for(const [,path] of render().matchAll(/class="fp-cimg" data-href="www.firsat-pazari.com.tr([^"]+)"/g)) assert(render(path).includes('fp-detail'));
act('psearch',null,{q:'dokum'});
assert.equal(render().match(/class="fp-card"/g)?.length,1);
act('pcat','Ev');
assert(render().includes('Ürün bulunamadı'));
act('clearProducts');
for (const [sort,first] of [['low','ampul'],['high','caydanlik'],['rating','ampul']]) {
  ctx.state.sort=sort;
  assert.equal(render().match(/data-act="add" data-id="([^"]+)"/)?.[1],first);
}
act('add','tava');
act('add','ampul');
assert(render('/sepet').includes('92,00 ₺'));
assert(render('/sepet').includes('847,90 ₺'));
act('inc','ampul');
assert(render('/sepet').includes('967,00 ₺'));
assert(render('/sepet').includes('Kargo bedava'));
act('toAddr');
assert.equal(ctx.loc.path,'/adres');
act('addr',null,{ad:'Örnek Öğrenci',tel:'05000000000',il:'İzmir',adres:'Örnek Mahalle No 1'});
assert.equal(ctx.loc.path,'/odeme');
act('pay',null,{yontem:'kapida',sozlesme:true});
assert.equal(ctx.loc.path,'/tamam');
assert(render('/siparisler').includes(ctx.state.last.no));
assert.equal(ctx.state.cart.length,0);
console.log(Object.keys(SITES).length+' site, arama sonuçları, 30 tahmin ve örnek sipariş doğrulandı.');
