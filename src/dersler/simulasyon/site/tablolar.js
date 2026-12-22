import { cellReader } from '../hesap.js';
import { parseNumber } from '../../apps/sheet.js';
import { offers, units } from './defter.js';

// Etkin tabloda verilen veriyi koru. Sonuçları hem asıl tabloyla hem de
// girdileri değiştirilmiş bir kopyayla sına. Hücre yazım biçimi serbest.
export function grid(name, rows, rules) {
  const cells = {}, checks = [];
  rows.forEach((row,i)=>{
    row.forEach((v,j)=>{ if (v!=null) cells['ABCDEFG'[j]+(i+1)]=String(v); });
    if (i) for (const [col,expr] of Object.entries(rules)) checks.push([col+(i+1),expr(i+1)]);
  });
  return {name:name+'.xlsx',cells,checks};
}
const plus = r=>'B'+r+'+C'+r, minus = r=>'B'+r+'-C'+r;
export function total(t, col, label='Toplam') {
  const end = Math.max(...t.checks.map(([a])=>+a.slice(1)));
  t.cells['A'+(end+1)]=label;
  t.checks.push([col+(end+1),'TOPLA('+col+'2:'+col+end+')']);
  return t;
}
export function sheet(day,l) {
  const {fee,carry,dues,paid,firm,repair,received,expense,opening} = l;
  switch(day) {
    case 2: return total(grid('Aidat',[['Daire','Aidat','Devir','Borç'],...units.map((u,i)=>[u,fee,carry[i]])],{D:plus}),'D');
    case 4: return total(grid('Bakiye',[['Daire','Borç','Ödenen','Kalan'],...units.map((u,i)=>[u,dues[i],paid[i]])],{D:minus}),'D');
    case 5: return total(grid('Tahsilat',[['Daire','Önceki','Yeni','Toplam'],['A3',paid[2],fee],['B5',paid[10],300]],{D:plus}),'D');
    case 6: return total(grid('Giderler',[['Kalem','Bütçe','Fatura','Kalan'],['Temizlik',2000,1800],['Bahçe',600,650],['Sigorta',1000,950]],{D:minus}),'D');
    case 7: return total(grid('Sayaç',[['Blok','Son','İlk','Tüketim','Birim TL','Tutar'],['A',1260,1220,null,12],['B',950,920,null,12]],{D:minus,F:r=>'D'+r+'*E'+r}),'F');
    case 9: return grid('Teklifler',[['Firma','İşçilik','Ulaşım','Toplam','Garanti'],...offers.map(o=>[o.name,o.base,o.extra,null,o.months])],{D:plus});
    case 12:return grid('Hakediş',[['Firma','Sözleşme','Avans','Ödenecek','Bütçe','Kalan'],[firm.name,repair,0,null,4000]],{D:minus,F:r=>'E'+r+'-D'+r});
    case 13:return total(grid('Enerji',[['Kalem','İlk tutar','İndirim','Net'],['Ortak alan',1120,160],['Otopark',300,0]],{D:minus}),'D');
    case 14:return total(grid('Bütçe',[['Kalem','Aylık','Ay','Yıllık'],['Temizlik',1800,12],['Bahçe',650,12],['Su',840,12],['Elektrik',1260,12],['Yedek',500,12]],{D:r=>'B'+r+'*C'+r}),'D');
    case 16:return total(grid('Oylar',[['Blok','Evet','Hayır','Çekimser','Katılım'],['A',4,1,0],['B',2,1,1]],{E:r=>'TOPLA(B'+r+':D'+r+')'}),'E');
    case 17:return total(grid('Son ödemeler',[['Daire','Borç','Yatan','Kalan'],['A2',l.debts[1],200],['B4',l.debts[9],fee]],{D:minus}),'D');
    case 18:return grid('Mutabakat',[['Hesap','Devir','Gelir','Gider','Kesinti','Bakiye'],['Ocak',opening,received,expense,60]],{F:r=>'B'+r+'+C'+r+'-D'+r+'-E'+r});
    case 19:return total(grid('Dağılım',[['Kalem','Tutar','Ek','Toplam'],['Hizmet',3400,0],['Tüketim',840,1260],['Bakım',repair,0],['Banka',60,0]],{D:plus}),'D');
  }
}
export function verifySheet(t,cells) {
  if (!cells) return t.name+' dosyasını kaydedip son sürümü kullanın.';
  for (const [addr,value] of Object.entries(t.cells)) {
    const n = parseNumber(value);
    if (n===null ? cells[addr]!==value : parseNumber(cells[addr])!==n) return addr+' hücresindeki kaynak veriyi kontrol edin. İlk değer '+value+'.';
  }
  for (const change of [0,1]) {
    const test = {...cells};
    if (change) for (const [key,v] of Object.entries(t.cells)) {
      if (parseNumber(v)!==null) test[key]=String(parseNumber(v)+key.charCodeAt(0)-64+Number(key.slice(1)));
    }
    const reference = {...test};
    for (const [key,expr] of t.checks) reference[key]='='+expr;
    const read = cellReader(test), expected = cellReader(reference);
    for (const [key] of t.checks) {
      try {
        if (cells[key]?.startsWith('=') && Number.isFinite(read(key)) && Math.abs(read(key)-expected(key))<1e-6) continue;
      } catch { /* Hatalı hücrenin adresini göster. */ }
      return key+' için kaynak hücrelere bağlı bir formül gerekiyor. Sonuç girdiler değiştiğinde de doğru kalmalı.';
    }
  }
  return '';
}
