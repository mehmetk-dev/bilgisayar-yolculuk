import { cellReader } from './hesap.js';
import { parseNumber } from '../apps/sheet.js';
import { splitAddrs, deliverMail } from '../apps/mail.js';
import { readDoc, rebuild } from './buro.js';

const boss = 'ahmet@yildizticaret.ornek';
const customer = 'teklif@egeofis.ornek';
const manager = { from: boss, fromName: 'Ahmet Yılmaz', role: 'Genel müdür', to: boss };
export const extraJobs = [
  {
    ...manager, subject: 'Satış raporu',
    body: 'Ekteki Satış.xlsx dosyasını indirin. İlk kez kaydederken adet ve fiyatları değiştirmeyin. D2–D6’da her ürünün adedini birim fiyatıyla çarpın. D7’de beş tutarın toplamını, D8’de ortalamasını hesaplayın. Tüm sonuçlar hücrelere bağlı formüllerle güncellenmeli. Dosyayı kaydedip benden gelecek düzeltme iletisini bekleyin. Düzeltmeyi uygulayıp yeniden kaydedin. Yalnızca güncel Satış.xlsx dosyasını ekleyip bana (ahmet@yildizticaret.ornek) gönderin. Başka alıcı eklemeyin.',
    hints: ['E-posta uygulamasında “Satış raporu” başlıklı iletisini açıp eki indirin. Dosya İndirilenler’e gelir.',
      'Her satırda adedi birim fiyatla çarpın. Son iki satır beş ürünün toplamı ve ortalamasıdır.',
      'D2’de B ve C sütunlarını kullanarak çarpma formülü oluşturun. Formülü D6’ya kadar doldurun. D7 ve D8 için TOPLA ve ORTALAMA işlevlerini kullanın. Ctrl + S ile kaydedin. Düzeltme gelince ilgili adedi güncelleyip tekrar kaydedin.'],
    reminder: 'Düzeltme geldi. Fare adedi 24 değil 25 olacak. Lütfen tabloyu güncelleyip yeniden kaydedin ve yeni kopyayı gönderin.',
    ok: 'Güncel satış raporu ulaştı. Toplam ve ortalama doğru.',
  },
  {
    ...manager, to: customer, subject: 'Teklifin düzeltilmesi',
    body: 'Parola isteyen fatura iletisini yanıtlamadan Önemsiz olarak işaretleyin. Geri Dönüşüm Kutusu’ndan Teklif.docx dosyasını geri yükleyip Belgeler’de açın. Ege Ofis ve 10 klavye bilgilerini koruyun. Eski fiyatları kaldırıp birim fiyatı 480 TL olarak güncelleyin ve toplam tutarı yeniden hesaplayıp yazın. Kaydedin ve güncel teklifin PDF kopyasını oluşturun. Yalnızca bu PDF’yi ekleyip tek alıcı olarak Ege Ofis’e (teklif@egeofis.ornek) gönderin.',
    hints: ['Gönderenin alan adını kontrol edin. Şüpheli iletiyi açıp Önemsiz düğmesini kullanın.',
      'Geri Dönüşüm Kutusu’nda Teklif.docx dosyasına sağ tıklayın ve Geri yükle seçeneğini kullanın. Belge, Belgeler’e döner.',
      'Word’de birim fiyatı değiştirin. Adet ile yeni fiyatı çarpıp eski toplamı güncelleyin. Kaydedin, ardından PDF kopyası oluşturun. Dosyayı yeni bir e-postaya ekleyin.'],
    reminder: 'Müşteri, teklifte hem birim fiyatı hem de genel toplamı görmek istiyor. Eski fiyatın belgede kalmadığından emin olun.',
    ok: 'Şüpheli ileti ayrıldı ve güncel teklif müşteriye gönderildi.',
  },
  {
    ...manager, subject: 'Haftalık sunu ve arşiv',
    body: 'Belgeler → Hafta içindeki Satış.xlsx raporundan üç görünür slayt hazırlayın. İlk slaydın başlığı “Haftalık satış” olsun. İkinci slayta “Satış tablosundan al” ile beş ürünün satış tutarlarını gösteren grafiği ekleyin. Üçüncü slayta rapordaki toplamı ve ortalamayı rakamla yazın. Sunuyu Hafta dışında .pptx olarak kaydedin. Satış.xlsx ve Teklif.pdf içeren Hafta klasörünü ZIP yapın. Tek alıcı olarak bana (ahmet@yildizticaret.ornek) aynı e-postada yalnızca .pptx sunusunu ve Hafta klasörünün ZIP arşivini gönderin.',
    hints: ['Hafta klasöründe güncel Excel raporu ve teklif PDF’si bulunur. Sunuyu bu klasörün dışına kaydedin.',
      'Sunu uygulamasında Ctrl + M ile slayt ekleyin. İkinci slaytta Grafik menüsünden “Satış tablosundan al” seçeneğini kullanın.',
      'Son slayta güncel raporun D7 ve D8 hücrelerindeki tutarları yazın. Sunuyu kaydedin. Hafta klasörüne sağ tıklayıp ZIP dosyasına sıkıştırın. İki dosyayı ayrı ayrı ekleyin.'],
    reminder: 'Arşivi teslim etmeden önce satış raporunun ve teklifin arşivde olduğunu kontrol edin. Sunuyu ayrıca ekleyin.',
    ok: 'Haftalık sunu ve arşiv geldi. İlk iş haftanızı tamamladınız!',
  },
];

const products = [['Klavye',15,450],['Fare',24,250],['Monitör',8,4500],['Kulaklık',12,700],['Yazıcı',4,6000]];
export function salesTable() {
  const cells = { A1:'Ürün', B1:'Adet', C1:'Birim fiyat', D1:'Tutar', A7:'Toplam', A8:'Ortalama' };
  products.forEach((row,i) => row.forEach((v,j) => { cells['ABC'[j] + (i+2)] = String(v); }));
  return { cells };
}

function calculate(cells) {
  const get = cellReader(cells);
  return Array.from({length:7}, (_,i) => get('D'+(i+2)));
}

// Doğru sayıyı sabit yazan formülleri ayıklamak için girdileri de değiştir.
export function sheetIssue(cells, quantity) {
  if (!cells) return 'Excel dosyasını ekleyin.';
  try {
    for (let i=0; i<5; i++) {
      const [name, units, price] = products[i];
      const r = i+2;
      if (cells['A'+r] !== name || parseNumber(cells['B'+r] || '') !== (i===1 ? quantity : units) ||
          parseNumber(cells['C'+r] || '') !== price) return name + ' satırındaki ürün, adet ve fiyatı kaynak dosya ve varsa düzeltme iletisiyle karşılaştırın.';
    }
    for (let r=2; r<=8; r++) if (!cells['D'+r]?.startsWith('=')) return 'D'+r+' hücresinde formül olmalı.';
    for (const delta of [0,1]) {
      const data = {...cells};
      const expected = products.map(([,units,price],i) => {
        const n = (i===1 ? quantity : units) + delta*(i+1);
        data['B'+(i+2)] = String(n);
        data['C'+(i+2)] = String(price + delta);
        return n*(price + delta);
      });
      const sum = expected.reduce((a,b) => a+b,0);
      const result = calculate(data);
      const bad = [...expected,sum,sum/5].findIndex((v,i) => typeof result[i] !== 'number' || Math.abs(result[i]-v)>1e-6);
      if (bad !== -1) return 'D'+(bad+2)+' formülünü kontrol edin. Adet ve fiyat değiştiğinde sonuç da güncellenmeli.';
    }
    return '';
  } catch { return 'Formül hatası var. Hücre başvurularını ve işlem işaretlerini kontrol edin.'; }
}

export function prepareWeek(desk, day, state) {
  const fs = desk.fs, draft = state.draft;
  const job = extraJobs[day-3];
  desk.mail.contacts.push({ name: manager.fromName, email: boss }, {name:'Ege Ofis',email:customer});
  if (day === 4) {
    deliverMail(desk, { key:'fake', fromName:'Fatura Merkezi', from:'acil@odeme-hemen.ornek',
      subject:'Son uyarı! Faturanız gecikti', body:'Hemen hesabınızın parolasını yanıt olarak gönderin. Yoksa hesabınız kapanacak.',
      folder: draft.spam ? 'spam' : 'inbox' }, true);
    if (!draft.files) fs.remove(fs.write('docs', 'Teklif.docx', {html:'<h2>Ege Ofis • Teklif</h2><p>10 klavye</p><p>Birim fiyat 450 TL</p><p>Toplam 4.500 TL</p>'}).id);
  }
  if (day === 5) {
    const cells = state.days[2].cells;
    if (!draft.files) {
      const folder = fs.create('docs',{name:'Hafta',type:'folder'}).id;
      fs.write(folder,'Satış.xlsx',{cells:{...cells}});
      fs.write(folder,'Teklif.pdf',rebuild(state.days[3].quote));
    }
    desk.officeChart = () => {
      const data = fs.findPath('docs/Hafta/Satış.xlsx')?.content?.cells;
      if (sheetIssue(data,25)) return null;
      const amounts = calculate(data);
      return products.map(([name],i) => [name,amounts[i]]);
    };
  }
  deliverMail(desk, { from:job.from, fromName:job.fromName, subject:job.subject, body:job.body,
    attachments: day === 3 ? [{name:'Satış.xlsx',content:salesTable()}] : [] }, true);
}

const fail = (issue,message) => ({ok:false, issue,message});
function quoteOk(content) {
  if (content?.format !== 'pdf') return false;
  const s = readDoc(content).text.toLocaleLowerCase('tr').replace(/(\d)[.\s](?=\d{3}\b)/g,'$1');
  return /ege\s+ofis/.test(s) && /klavye/.test(s) && /\b10\b/.test(s) && /\b480\b/.test(s) && /\b4800\b/.test(s) && !/\b(450|4500)\b/.test(s);
}

export function checkWeek(day, mail, flags) {
  const job = extraJobs[day-3];
  if (mail?.folder !== 'sent' || splitAddrs(mail.to).join(';').toLowerCase() !== job.to || splitAddrs(mail.cc).length || splitAddrs(mail.bcc).length)
    return fail('Alıcı','Tek alıcı ' + job.to + ' olmalı.');
  const files = mail.attachments;
  const file = ext => files.find(a => a.name.toLowerCase().endsWith(ext))?.content;
  if (day === 3) {
    if (!flags.event) return fail('İlk hesaplama','Önce adetleri değiştirmeden ilk tabloyu formüllerle kaydedin. Düzeltme mesajını bekleyin.');
    const cells = file('.xlsx')?.cells;
    if (!cells || files.length !== 1) return fail('Excel eki','Yalnızca güncel .xlsx dosyasını ekleyin.');
    const error = sheetIssue(cells,25);
    return error ? fail('Satış tablosu',error) : {ok:true, day, cells};
  }
  if (day === 4) {
    if (!flags.spam) return fail('Şüpheli ileti','Şüpheli fatura mesajı hâlâ Önemsiz klasöründe değil.');
    if (!flags.restored) return fail('Geri yükleme','Önce silinen Teklif.docx dosyasını geri yükleyin.');
    const pdf = file('.pdf');
    if (files.length !== 1 || !quoteOk(pdf)) return fail('Teklif','Güncel teklif PDF’sinde Ege Ofis, 10 klavye, birim fiyat ve toplam yer almalı. Eski fiyatları kaldırın.');
    return {ok:true, day, quote: readDoc(pdf,'Teklif.pdf','Hafta')};
  }
  const slides = file('.pptx')?.slides;
  if (!Array.isArray(slides) || slides.length !== 3 || slides.some(s=>s.hidden)) return fail('Sunu','Üç görünür slayt içeren .pptx dosyasını ekleyin.');
  const plain = html => readDoc({html}).text.toLocaleLowerCase('tr');
  if (!plain(slides[0].title).includes('satış')) return fail('Başlık','İlk slaydın başlığında satış konusunu belirtin.');
  const chart = slides[1].chart?.data;
  if (chart?.length !== 5 || !products.every(([name,n,p],i)=>chart.some(([label,v])=>label.trim()===name && +v===(i===1?25:n)*p)))
    return fail('Grafik','İkinci slayta beş ürünün güncel satış tutarlarını gösteren grafiği ekleyin.');
  const last = slides[2];
  const totals = plain([last.title,last.body,last.body2,last.sub].join(' ')).replace(/(\d)[.\s](?=\d{3}\b)/g,'$1');
  if (!/\b81400\b/.test(totals) || !/\b16280\b/.test(totals)) return fail('Sonuçlar','Son slaytta güncel toplam ve ortalamayı belirtin.');
  const zip = file('.zip')?.zip;
  const all = nodes => nodes.flatMap(n => n.children ? all(n.children) : [n]);
  const archived = zip ? all(zip) : [];
  if (files.length !== 2 || !archived.some(n=>/\.xlsx$/i.test(n.name) && !sheetIssue(n.content?.cells,25)) ||
      !archived.some(n=>/\.pdf$/i.test(n.name) && quoteOk(n.content))) return fail('Haftalık arşiv','Sunuyla birlikte güncel Excel ve teklif PDF’sini içeren ZIP dosyasını gönderin.');
  return {ok:true, day};
}
