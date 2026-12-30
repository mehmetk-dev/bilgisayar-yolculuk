import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const { outputFiles } = await build({
  stdin: { resolveDir: process.cwd(), contents: `
    export * from './src/dersler/simulasyon/buro.js';
    export * from './src/dersler/simulasyon/hafta.js';
    export * from './src/dersler/simulasyon/magaza.js';
    export { VFS } from './src/dersler/vfs.js';
  ` }, format: 'iife', globalName: 'office', bundle: true, write: false,
});
const context = { structuredClone, document: new JSDOM('').window.document };
vm.runInNewContext(outputFiles[0].text, context);
const { seed, checkFiles, checkSent, SALES, LOGO, VFS, snapshot } = context.office;
const fs = new VFS();
seed(fs, 1, {});
assert.equal(fs.children('desktop').length, 7);
const root = fs.create('docs', { type: 'folder', name: '2026   ÇALIŞMALARI' }).id;
const groups = ['FATURALAR','MÜŞTERİLER','TOPLANTILAR'].map(name => fs.create(root, { type:'folder', name }).id);
for (const n of fs.children('desktop')) fs.move(n.id, groups[n.name.endsWith('.pdf') ? 0 : n.name.endsWith('.xlsx') ? 1 : 2]);
assert.ok(checkFiles(fs).ok);
const n = fs.children(groups[1])[0];
fs.move(n.id, groups[2]);
assert.equal(checkFiles(fs).issue,'Dosya konumu');
fs.remove(n.id);
const draft = {files:snapshot(fs)};
fs.reset();
seed(fs, 1, draft);
assert.equal(checkFiles(fs).issue,'Kayıp belge');
fs.restore(n.id);
fs.move(n.id, groups[1]);
assert.ok(checkFiles(fs).ok);

fs.reset();
seed(fs, 2, {});
const dir = fs.findPath('docs/2026 Çalışmaları/Toplantılar').id;
const content = {html:'<p>Pazarlama ve satış toplantısı Cuma günü 14.00’te Mavi Salon’da.</p><img src="' + LOGO + '">'};
const attachment = { name:'Duyuru.pdf', content:{...content, format:'pdf'} };
const sent = { folder:'sent', to:SALES, attachments:[attachment] };
const test = (mail, expected) => assert.equal(checkSent(fs, {...sent,...mail}).issue, expected);
test({}, 'Word kopyası');
fs.write(dir,'Toplantı duyurusu.docx',content);
assert.ok(checkSent(fs,sent).ok);
assert.ok(checkSent(fs,{...sent,to:SALES+'; '}).ok);
for (const field of ['cc','bcc','to']) test({[field]:'personel@yildizticaret.ornek'},'Alıcı');
test({attachments:[]},'PDF eki');
test({attachments:[attachment, attachment]},'PDF eki');
test({attachments:[{name:'Duyuru.pdf',content}]},'PDF eki');
for (const [from,to,issue] of [
  ['Cuma','Perşembe','Toplantı bilgileri'],['14.00','15.00','Toplantı bilgileri'],
  ['Mavi Salon','Yeşil Salon','Toplantı bilgileri'],[LOGO,'yanlış','Şirket logosu'],
  ['satış','stok','Word kopyası'],
]) {
  const old = { ...attachment, content: {format:'pdf',html:content.html.replace(from,to)} };
  fs.write(dir, attachment.name, attachment.content);
  test({attachments:[old]}, issue);
}
console.log('Klasör, geri yükleme, logo, yanlış alıcı, eski PDF ve içerik kontrolleri geçti.');

const { checkWeek, sheetIssue, salesTable, extraJobs, readDoc, rebuild } = context.office;
const {cells} = salesTable();
for (let i=2; i<=6; i++) cells['D'+i] = '=B'+i+'*C'+i;
Object.assign(cells,{D7:'=TOPLA(D2:D6)',D8:'=ORTALAMA(D2:D6)'});
assert.equal(sheetIssue(cells,24),'');
assert.match(sheetIssue({...cells,D7:'=81150'},24),/D7/);
assert.match(sheetIssue({...cells,D2:'6750'},24),/D2/);
assert.match(sheetIssue({...cells,D8:'=D8'},24),/Formül/);
const excel = { name:'Satış.xlsx',content:{cells} };
const send = (day, attachments, flags={event:true,restored:true,spam:true}) =>
  checkWeek(day,{folder:'sent',to:extraJobs[day-3].to,attachments},flags);
assert.equal(send(3,[excel]).issue,'Satış tablosu');
cells.B3='25';
assert.equal(send(3,[excel],{}).issue,'İlk hesaplama');
assert.ok(send(3,[excel]).ok);
const quote = {name:'Teklif.pdf',content:{format:'pdf',html:'Ege Ofis 10 klavye 480 TL toplam 4.800 TL'}};
assert.equal(send(4,[quote],{}).issue,'Şüpheli ileti');
assert.equal(send(4,[quote],{spam:true}).issue,'Geri yükleme');
assert.equal(send(4,[attachment]).issue,'Teklif');
assert.ok(send(4,[quote]).ok);
const archive = {name:'Hafta.zip',content:{zip:[excel,quote]}};
const deck = {name:'Hafta.pptx',content:{slides:[{title:'Haftalık Satış'}, {chart:{type:'bar',data:[
  ['Klavye',6750],['Fare',6250],['Monitör',36000],['Kulaklık',8400],['Yazıcı',24000],
]}}, {title:'Toplam 81.400 TL, ortalama 16.280 TL'}]}};
assert.ok(send(5,[deck,archive]).ok);
assert.ok(send(5,[deck,archive].map(a=>({name:a.name,content:rebuild(readDoc(a.content))}))).ok);
assert.equal(send(5,[deck]).issue,'Haftalık arşiv');
const stale = structuredClone(archive);
stale.content.zip[0].content.cells.B3='24';
assert.equal(send(5,[deck,stale]).issue,'Haftalık arşiv');
deck.content.slides[1].chart.data[1][1]=6000;
assert.equal(send(5,[deck,archive]).issue,'Grafik');
console.log('3–5. gün formül, revizyon, teklif, grafik, arşiv ve eski ek denetimleri geçti.');

const {marketJobs,marketData,marketSheet,checkMarket} = context.office;
const days = [];
function marketSubmit(day, cells, body='', other=[], event=true, to=marketJobs[day-1].to) {
  const job = marketJobs[day-1];
  const internal = [2,4].includes(day);
  const attachments = internal ? [...other] : [{name:job.file,content:{cells}},...other];
  if (internal) fs.write('docs',job.file,{cells});
  return checkMarket(day,{to,folder:'sent',body,attachments},fs,marketData(day,days),event);
}
const advance = result => {
  assert.ok(result.ok,result.message);
  days.push(result);
};
const counts = marketData(1,days);
assert.equal(marketSubmit(1,counts).issue,'Excel kontrolü');
for (const c of 'ABCD') delete counts[c+'6'];
assert.equal(marketSubmit(1,counts).issue,'Excel kontrolü');
counts.C3='9';
assert.equal(marketSubmit(1,counts,'',[],true,'yanlis@posta.ornek').issue,'Alıcı');
advance(marketSubmit(1,counts));
const inventory = marketData(2,days);
for (let i=2;i<=5;i++) inventory['D'+i]='=B'+i+'-C'+i;
const order = 'Kahve 10 adet\nBal 9 adet';
assert.equal(marketSubmit(2,inventory,order,[],false).issue,'Filtre');
assert.equal(marketSubmit(2,inventory,order,[excel]).issue,'İç kayıt');
assert.equal(marketSubmit(2,inventory,'Kahve 10 adet\nBal 90 adet').issue,'Sipariş');
assert.equal(marketSubmit(2,{...inventory,D3:'=6'},order).issue,'Excel kontrolü');
assert.ok(marketSubmit(2,inventory,'10 adet kahve; 9 adet bal').ok);
advance(marketSubmit(2,inventory,order));
const promo = {...marketData(3,days),D2:'=B2*(1-C2)',D3:'=B3-B3*C3'};
assert.equal(marketSheet(3,promo,marketData(3,days),false),'');
const poster = price => ({name:'Afiş.pdf',content:{format:'pdf',html:'<h1>Çınar Market</h1><p>Kahve '+price+' TL</p><p>Bal 135 TL</p>'}});
assert.equal(marketSubmit(3,promo,'',[poster(108)]).issue,'Excel kontrolü');
promo.C2='20%';
assert.equal(marketSubmit(3,promo,'',[poster(96)],false).issue,'Fiyat onayı');
assert.equal(marketSubmit(3,promo,'',[poster(108)]).issue,'Kampanya afişi');
assert.ok(marketSubmit(3,promo,'',[{name:'Afiş.pdf',content:{format:'pdf',html:'<h1>Çınar Market</h1><p>96 TL Kahve</p><p>135 TL Bal</p>'}}]).ok);
advance(marketSubmit(3,promo,'',[poster(96)]));
const refund = {...marketData(4,days), D2:'2', E2:'=D2*B2',F2:'=C2+D2'};
assert.equal(marketSubmit(4,refund,'CM-104 240 TL').issue,'İade yanıtı');
assert.equal(marketSubmit(4,refund,'CM-104 192 TL',[excel]).issue,'İç kayıt');
assert.ok(marketSubmit(4,refund,'CM – 104 iade bedeli ₺192,00').ok);
advance(marketSubmit(4,refund,'CM-104 iadeniz 192 TL'));
const weekly = {...marketData(5,days),D6:'=TOPLA(D2:D5)'};
for (let i=2;i<=5;i++) weekly['D'+i]='=B'+i+'-C'+i;
const chart = {name:'Rapor.pptx',content:{slides:[{title:'Çınar Market'},
  {chart:{data:[['Kahve',1680],['Çay',240],['Bal',1140],['Zeytinyağı',480]]}},
  {title:'3.348 TL net, 192 TL iade'}]}};
assert.equal(marketSubmit(5,weekly,'',[chart]).issue,'Net satış grafiği');
chart.content.slides[1].chart.data[0][1]=1488;
assert.equal(marketSubmit(5,{...weekly,D6:'=TOPLA(D2:D5)-192'},'',[chart]).issue,'Excel kontrolü');
advance(marketSubmit(5,weekly,'',[chart]));
assert.equal(days[4].values[0],3348);
console.log('Mağaza sayım, filtre, sipariş, indirim değişikliği, iade ve net satış denetimleri geçti.');
