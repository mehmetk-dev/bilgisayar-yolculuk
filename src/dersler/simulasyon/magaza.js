import { parseNumber } from '../apps/sheet.js';
import { deliverMail, splitAddrs } from '../apps/mail.js';
import { readDoc } from './buro.js';
import { cellReader } from './hesap.js';

const manager = 'selin@cinarmarket.ornek';
const supplier = 'siparis@ovatedarik.ornek';
const customer = 'deniz@posta.ornek';
const lead = { fromName:'Selin Akın', from:manager, role:'Mağaza müdürü', to:manager };
const stock = [['Kahve','8101',12,120],['Çay','8102',9,80],['Bal','8103',7,150],['Zeytinyağı','8104',10,240]];
const sold = [10,3,4,2];
export const marketJobs = [
  {
    ...lead, skill:'Barkod ve sayım', subject:'Açılış sayımı', file:'Sayım.xlsx',
    body:'Hoş geldiniz! Belgeler’deki Sayım.xlsx dosyasında aynı barkod iki kez girilmiş. Fazla satırın A–D arasındaki tüm hücrelerini temizleyin. Raf sayımı için gelen kutusundaki depo notuna bakın. Adetleri düzeltin, barkodları ve fiyatları koruyun. Kaydedip yalnızca Sayım.xlsx dosyasını bana gönderin.',
    note:'Kahve 12, çay 9, bal 7, zeytinyağı 10 adet. Tekrarlanan kayıt ikinci bir koli değil. Barkodlar ve fiyatlar doğru.',
    reminder:'Yalnızca dört farklı barkod kalmalı. Her ürünün sayımını depo notuyla karşılaştırın.',
    hints:['E-posta’da Depo notu iletisini açın. Ürünleri ve sayıları not edin.',
      'Dosyalar → Belgeler → Sayım.xlsx içinde aynı barkodu taşıyan iki satırı bulun. Bir kopyanın tüm hücrelerini temizleyin.',
      'Tekrarlanan satırda A–D aralığını seçip Delete tuşuna basın. C sütununu depo notuna göre düzeltin. Ctrl + S ile kaydedip dosyayı müdüre ek olarak gönderin.'],
    ok:'Dört barkod ve 38 ürün doğrulandı. Yarın bu sayımla satışları karşılaştıracağız.',
  },
  {
    ...lead, skill:'Stok ve sipariş', subject:'Rafları tamamlayalım', file:'Stok.xlsx', to:supplier,
    body:'Belgeler’de Stok.xlsx dosyasını açın. D2–D5’te her ürünün açılış adedinden satılan adedi çıkaran formüller yazın. D sütununu filtreleyerek yalnızca 5’in altında kalanları gösterin. Kaydedin. Ova Tedarik’e yalnızca filtrede kalan ürünleri sipariş edin. Her satıra önce ürün adını, sonra rafı 12’ye tamamlamak için gereken ek adedi yazın. Örnek biçim “Pirinç 6 adet”. Dosya eklemeyin.',
    reminder:'Tedarikçi her ürünü ayrı bir satırda, önce ürün adı sonra sipariş adediyle istiyor. Örneğin “Pirinç 6 adet”.',
    hints:['Kalan stok açılıştaki adetten satışın çıkarılmasıyla bulunur. Her satıra kendi formülünü yazın.',
      'D2’ye =B2-C2 yazıp aşağı doldurun. Tablo içinde Filtre’ye basın. Kalan başlığındaki açılır listede yalnızca sınırın altındaki değerleri seçin.',
      'Kalanları 12’den çıkarın. Ctrl + S ile kaydedin. İletiye filtredeki her ürün için ayrı satırda ürün adını ve sipariş adedini yazın. Ek göndermeyin.'],
    ok:'Tedarikçi 10 kahve ve 9 balı teslim etti. İki ürünün de rafında 12 adet var.',
  },
  {
    ...lead, skill:'İndirim ve kampanya', subject:'Vitrin kampanyası', file:'Kampanya.xlsx',
    body:'Belgeler’deki Kampanya.xlsx dosyasında D2 ve D3’e ilk oranlarla fiyatı hesaplayan formüller yazın. Her ürünün fiyatından kendi indirim tutarını çıkarın. Kaydettikten sonra son fiyat onayımı bekleyin. Word’de “Çınar Market” başlıklı bir afiş hazırlayın. Başlığın altına ayrı satırlarda “Kahve … TL” ve “Bal … TL” yazın. Boşluklara yalnızca onay sonrası fiyatları girin. Afişi PDF olarak kaydedip güncel Excel ile birlikte bana gönderin.',
    reminder:'Son karar geldi. Kahvede indirim %20 oldu. C2’yi %20 yapın, bal %10 kalsın. Excel’i yeniden kaydedin ve afişte yeni fiyatları kullanın.',
    hints:['Eski fiyatı, birden indirim oranını çıkararak bulduğunuz katsayıyla çarpın.',
      'D2’ye =B2*(1-C2), D3’e =B3*(1-C3) yazın. Ctrl + S ile kaydedin. Müdürün mesajını okuyup oranı güncelleyin.',
      'Onaydan sonra D sütununu kontrol edin. Word’de mağaza adının altına her ürünün adını ve güncel fiyatını TL olarak yazın. Dosya → PDF olarak kaydet ile afişi çıkarın. İki eki de ekleyin.'],
    ok:'Excel ve afiş fiyatları aynı. Kampanyada 5 kahve, 4 bal satıldı.',
  },
  {
    ...lead, skill:'İade ve müşteri yanıtı', subject:'Kısmi iade', file:'İade.xlsx', to:customer,
    body:'Deniz Hanım’ın iletisini ve Belgeler’deki İade.xlsx dosyasını inceleyin. İade adedini D2’ye girin. E2’de geri ödemeyi, F2’de yeni raf adedini formülle bulun. Dosyayı kaydedin. Deniz Kaya’ya eksiz yanıt gönderin. İleti metnine fiş numarasını ve geri ödeme tutarını rakamla yazın. Tutarın sonuna TL ekleyin.',
    reminder:'Ürünler sağlam ve tekrar rafa kondu. İade tutarını kampanyadaki satış fiyatıyla hesaplayın.',
    hints:['Gelen kutusundaki müşteri talebinde kaç ürünün iade edildiğini kontrol edin.',
      'İade tutarı, kampanya fiyatı × iade adedi. Raf adedine yalnızca geri gelenleri ekleyin.',
      'D2’ye talepteki adedi, E2’ye =B2*D2 ve F2’ye =C2+D2 yazın. Kaydedin. Deniz Hanım’a A2’deki fiş numarasını ve E2’deki tutarı TL olarak yazın. Dosya eklemeyin.'],
    ok:'Müşteriye 192 TL iade edildi. Rafta 9 kahve kaldı. Haftalık raporda iadeyi bir kez düşeceğiz.',
  },
  {
    ...lead, skill:'Net satış ve sunu', subject:'Haftalık mağaza raporu', file:'Hafta.xlsx',
    body:'Belgeler → Hafta.xlsx içinde D2–D5’e brütten iadeyi çıkaran, D6’ya net satışları toplayan formüller yazıp kaydedin. Sunu’da üç görünür slayt hazırlayın. İlk slaydın başlık kutusuna “Çınar Market” yazın. İkincisine Ekle → Grafik → Satış tablosundan al yoluyla dört ürünün net satış grafiğini ekleyin. Son slayta haftalık net toplamı ve toplam iadeyi rakamla yazın. Excel ve PPTX dosyalarını birlikte bana gönderin.',
    reminder:'Grafik brüt satışları değil, iadeden sonraki tutarları göstermeli. İadeyi toplamdan ikinci kez düşmeyin.',
    hints:['Brüt tutardan iade tutarını çıkarın. Net satış sütununu toplayın.',
      'D2’ye =B2-C2 yazıp D5’e kadar doldurun. D6’ya =TOPLA(D2:D5) yazın. Ctrl + S ile kaydedin.',
      'Sunu’da Ctrl + M ile slayt ekleyin. İkinci slaytta Ekle → Grafik → Satış tablosundan al yolunu kullanın. Son slayta D6’daki net satışı ve C sütunundaki iadelerin toplamını yazın. .pptx ve .xlsx dosyalarını ekleyin.'],
    ok:'Haftalık net satış 3.348 TL. Kasa, iade ve grafik birbiriyle uyumlu.',
  },
];

function table(rows) {
  const cells = {};
  rows.forEach((row,i) => row.forEach((value,j) => { cells['ABCDEF'[j]+(i+1)] = String(value); }));
  return cells;
}

// Sonraki güne yalnızca teslimde doğrulanan sayısal sonuçlar geçer.
export function marketData(day, days) {
  const counts = days[0]?.values;
  const prices = days[2]?.values;
  switch (day) {
    case 1: return table([['Ürün','Barkod','Adet','Fiyat'],stock[0],['Çay','8102',8,80],stock[2],stock[3],stock[2]]);
    case 2: return table([['Ürün','Açılış','Satılan','Kalan'],...stock.map(([name],i)=>[name,counts[i],sold[i]])]);
    case 3: return table([['Ürün','Fiyat','İndirim','Yeni fiyat'],['Kahve',120,'10%'],['Bal',150,'10%']]);
    case 4: return table([['Fiş','Fiyat','Raf','İade adet','İade TL','Yeni raf'],['CM-104',prices[0],days[1].values[0]-5]]);
    case 5: return table([['Ürün','Brüt TL','İade TL','Net TL'],
      ...stock.map(([name,,,price],i)=>[name,price*sold[i]+[5*prices[0],0,4*prices[1],0][i],i===0?days[3].values[0]:0]),['Toplam']]);
  }
}

const fail = (issue,message) => ({ok:false,issue,message});
const lower = s => String(s || '').toLocaleLowerCase('tr').trim();
const clean = s => lower(s).replace(/(\d)[.\s](?=\d{3}\b)/g,'$1').replace(/,00\b/g,'');
function checkStock(cells) {
  const rows = new Set(Object.keys(cells).filter(k=>/^[A-D]\d+$/.test(k) && +k.slice(1)>1 && cells[k]).map(k=>k.slice(1)));
  if (rows.size !== 4) return 'Tabloda dört ürün satırı kalmalı. Fazla kaydın tüm hücrelerini temizleyin.';
  for (const [name,code,count,price] of stock) {
    const row = [...rows].find(r=>cells['B'+r]===code);
    if (!row || lower(cells['A'+row])!==lower(name)) return name+' için barkod ve ürün adını kontrol edin.';
    if (parseNumber(cells['C'+row])!==count || parseNumber(cells['D'+row])!==price) return name+' adedini ve fiyatını depo notuyla karşılaştırın.';
  }
  return '';
}

export function marketSheet(day, cells, original, revised = true) {
  if (!cells) return 'Excel dosyasını bulamadım. Dosyayı kaydedip yeniden kontrol edin.';
  if (day === 1) return checkStock(cells);
  const expected = {...original};
  if (day === 3 && revised) expected.C2 = '20%';
  if (day === 4) expected.D2 = '2';
  for (const [key,value] of Object.entries(expected)) {
    const num = parseNumber(value);
    if (num === null ? lower(cells[key]) !== lower(value) : parseNumber(cells[key]) !== num)
      return key+' hücresini kontrol edin. '+(day===4 && key==='D2' ? 'Müşterinin iade adedini girin.' : 'Beklenen değer '+value+'.');
  }
  // İkinci deneme sabit sonuç yazan formülleri de ayırt eder.
  for (const change of [0,1]) {
    const test = {...cells};
    const targets = {};
    if (day===4) {
      test.D2 = String(2+change);
      targets.E2 = +test.B2 * +test.D2;
      targets.F2 = +test.C2 + +test.D2;
    } else {
      for (let r=2;r<=(day===3?3:5);r++) {
        const b = parseNumber(cells['B'+r]) + change*r;
        const c = parseNumber(cells['C'+r]) + change*(day===3 ? 0.05 : 1);
        test['B'+r] = String(b);
        test['C'+r] = String(c).replace('.',',');
        targets['D'+r] = day===3 ? b*(1-c) : b-c;
      }
      if (day===5) targets.D6 = Object.values(targets).reduce((a,b)=>a+b,0);
    }
    const read = cellReader(test);
    for (const [addr,value] of Object.entries(targets)) {
      try {
        const result = read(addr);
        if (cells[addr]?.startsWith('=') && Number.isFinite(result) && Math.abs(result-value)<0.00001) continue;
      } catch { /* Aynı hücreye özgü düzeltme mesajı. */ }
      return addr+' hücresinde girdiler değişince güncellenen bir formül kullanın.';
    }
  }
  return '';
}

export function prepareMarket(desk, day, state) {
  const job = marketJobs[day-1];
  const original = marketData(day,state.days);
  const fs = desk.fs;
  if (!state.draft.files) fs.write('docs',job.file,{cells:{...original}});
  desk.mail.contacts = [{name:'Selin Akın',email:manager},{name:'Ova Tedarik',email:supplier},{name:'Deniz Kaya',email:customer}];
  if (day===1) deliverMail(desk,{fromName:'Bora Eren',from:'depo@cinarmarket.ornek',subject:'Depo notu',body:job.note},true);
  if (day===4) deliverMail(desk,{fromName:'Deniz Kaya',from:customer,subject:'CM-104 · İade talebi',body:'Merhaba, CM-104 numaralı fişimdeki kahvelerden iki paketi iade ettim. Geri ödeme tutarını öğrenebilir miyim?'},true);
  if (day===5) desk.officeChart = () => {
    const cells = fs.find('docs',job.file)?.content?.cells;
    if (marketSheet(day,cells,original)) return null;
    const read = cellReader(cells);
    return stock.map(([name],i)=>[name,read('D'+(i+2))]);
  };
  return original;
}

function labelledAmount(body,name,amount) {
  const lines = clean(body).split(/[\n;]+/).filter(line=>new RegExp('(^|[^\\p{L}])'+name+'(?!\\p{L})','u').test(line));
  if (lines.length !== 1) return false;
  const numbers = lines[0].match(/\d+(?:[.,]\d+)?/g) || [];
  return numbers.length === 1 && parseNumber(numbers[0]) === amount;
}

export function checkMarket(day, mail, fs, original, event) {
  const job = marketJobs[day-1];
  if (mail?.folder!=='sent' || splitAddrs(mail.to).join(';').toLowerCase()!==job.to || splitAddrs(mail.cc).length || splitAddrs(mail.bcc).length)
    return fail('Alıcı','Yalnızca '+job.to+' adresine gönderin.');
  const files = mail.attachments;
  const file = ext => files.find(a=>lower(a.name).endsWith(ext))?.content;
  const privateTable = day===2 || day===4;
  if (privateTable && files.length) return fail('İç kayıt','Mağaza tablosunu dışarıya göndermeyin. Eki kaldırarak yeni bir ileti hazırlayın.');
  if (day===2 && !event) return fail('Filtre','Kalan sütununda yalnızca 5’in altındaki değerleri filtreleyin.');
  if (day===3 && !event) return fail('Fiyat onayı','Önce ilk iki fiyatı %10 indirimle hesaplayıp kaydedin. Ardından onayımı bekleyin.');
  const cells = privateTable ? fs.find('docs',job.file)?.content?.cells : file('.xlsx')?.cells;
  const error = marketSheet(day,cells,original);
  if (error) return fail('Excel kontrolü',error);
  const read = cellReader(cells);
  let values;
  if (day===1) {
    if (files.length!==1) return fail('Sayım eki','Yalnızca sayım tablosunu gönderin.');
    values = stock.map(([,code]) => {
      const key = Object.keys(cells).find(k=>/^B[0-9]+$/.test(k) && k!=='B1' && cells[k]===code);
      return read('C'+key.slice(1));
    });
  } else if (day===2) {
    if (!labelledAmount(mail.body,'kahve',12-read('D2')) || !labelledAmount(mail.body,'bal',12-read('D4')) || /çay|zeytinyağı/.test(lower(mail.body)))
      return fail('Sipariş','Yalnızca eksik ürünleri, her satırda önce ad sonra sipariş adedi olacak şekilde yazın. Hedef stok 12.');
    values = [12,read('D3'),12,read('D5')];
  } else if (day===3) {
    const pdf = file('.pdf');
    const text = pdf?.format==='pdf' && clean(readDoc(pdf).text);
    if (files.length!==2 || !text || !text.includes('çınar market') || !labelledAmount(text,'kahve',read('D2')) ||
        !labelledAmount(text,'bal',read('D3')) || !/(?:tl\b|₺)/.test(text))
      return fail('Kampanya afişi','PDF’de Çınar Market başlığı ile ayrı satırlarda “Kahve … TL” ve “Bal … TL” bulunmalı. Güncel fiyatlarla tekrar PDF oluşturun.');
    values = [read('D2'),read('D3')];
  } else if (day===4) {
    const body = clean(mail.body).replace(/cm\s*[-–—]\s*104/g,'cm-104').replace(/₺\s*(\d+)/g,'$1 tl');
    if (!/\bcm-104\b/.test(body) || !new RegExp('\\b'+read('E2')+'\\s*(tl\\b|₺)').test(body)) return fail('İade yanıtı','Fiş numarasıyla birlikte geri ödeme tutarını TL olarak belirtin.');
    values = [read('E2'),read('F2')];
  } else {
    const slides = file('.pptx')?.slides;
    if (files.length!==2 || !Array.isArray(slides) || slides.length!==3 || slides.some(s=>s.hidden))
      return fail('Rapor ekleri','Excel dosyasıyla birlikte üç görünür slayt içeren sunuyu gönderin.');
    const plain = html => clean(readDoc({html}).text);
    if (!plain(slides[0].title).includes('çınar market')) return fail('Sunu başlığı','İlk slaydın başlığına mağaza adını yazın.');
    const data = slides[1].chart?.data;
    if (data?.length!==4 || !stock.every(([name],i)=>data.some(([l,v])=>lower(l)===lower(name) && +v===read('D'+(i+2)))))
      return fail('Net satış grafiği','İkinci slaytta dört ürünün net satış tutarları yer almalı. Güncel dosyadan grafiği tekrar alın.');
    const s = slides[2];
    const last = plain([s.title,s.body,s.body2,s.sub].join(' '));
    if (!/\b3348\b/.test(last) || !/\b192\b/.test(last)) return fail('Haftalık sonuç','Son slayta net satış toplamını ve iade tutarını yazın.');
    values = [read('D6')];
  }
  return {ok:true,day,values};
}
