import { tabloParkur } from './excel2.js';
import { desktopReady, maxed } from './common.js';

const ready = c => { desktopReady(c); c.d.closeAll(); };
const sheet = c => c.d.find('sheet')?.api;
const formula = (x, addr) => x.cell(addr).raw.toLocaleUpperCase('tr').replace(/\s/g, '');
const value = (x, addr, expected) => Math.abs(x.cell(addr).value - expected) < 0.00001;
const range = (s, r1, c1, r2, c2) => s && s.r1 === r1 && s.c1 === c1 && s.r2 === r2 && s.c2 === c2;

// Sorular aynı satış kaydının farklı aşamalarını kullanır. Her aşama temiz bir kopyayla başlar.
function task(review, title, text, hint, cells, test) {
  return {
    review, title, html: '<p>' + text + '</p>', hint,
    setup(c) {
      ready(c);
      maxed(c, 'sheet', { data: { cells, colW: { 0: 16, 1: 12, 2: 14, 3: 12 } } });
    },
    on(e, c) {
      const x = sheet(c);
      return !!x && e.type.startsWith('xl-') && !!test(x, e, c);
    },
  };
}

export function practical11(seed = 0) {
  const n = 10 + seed % 80;
  const price = 50 + 5 * (seed % 5);
  const items = ['Defter', 'Kalem', 'Çanta'];
  const totals = [price * 10, 100, 600];
  const sum = totals.reduce((a, b) => a + b);
  const rows = [2, 3, 4];
  const sale = {
    A1: 'Ürün', B1: 'Adet', C1: 'Birim fiyat', D1: 'Tutar',
    A2: items[0], B2: '10', C2: String(price),
    A3: items[1], B3: '4', C3: '25',
    A4: items[2], B4: '2', C4: '300',
  };
  const report = { ...sale, D2: '=B2*C2', D3: '=B3*C3', D4: '=B4*C4', A5: 'Toplam', A6: 'Ortalama' };
  const complete = { ...report, D5: '=TOPLA(D2:D4)', D6: '=ORTALAMA(D2:D4)' };
  const costs = { A1: 'Gider', B1: 'Tutar', A2: 'Kira', B2: '900', A3: 'Su', B3: '100', A4: 'Elektrik', B4: String(n) };
  const copy = task('excel-word-tablo', 'Word’e aktarım', 'Satış tablosundan <b>A1:D2</b> aralığını kopyalayın. Ardından açılacak Kelime İşlemci belgesine tablo olarak yapıştırın.',
    'A1’den D2’ye sürükleyip Ctrl + C yapın. Belge açıldığında Ctrl + V kullanın.', report);
  copy.on = (e, c) => {
    if (e.type === 'xl-copy' && !e.cut && e.range === 'A1:D2') {
      maxed(c, 'word');
      return false;
    }
    if (e.type !== 'doc-clip' || e.op !== 'paste' || e.source !== 'sheet') return false;
    const table = c.d.find('word')?.api.page.querySelector('table.wd-t');
    return table?.rows.length === 2 && [...table.rows].every((r, i) =>
      r.cells.length === 4 && [...r.cells].every((cell, j) => cell.innerText.trim() === sheet(c)?.cell('ABCD'[j] + (i + 1)).text));
  };
  return {
    name: 'Excel ile satış ve gider takibi', stage: 'desktop', setup: ready,
    steps: [
      task('hesap1', 'Yeni ürün kaydı', `Yeni satıra <b>A5 Kitap, B5 ${n}, C5 35,50</b> girin. Sayılar hesaplamaya uygun olsun.`,
        'A5’ten başlayıp Tab ile yan hücreye geçin. Kuruşları virgülle ayırın ve Enter’a basın.', sale,
        x => x.cell('A5').text.trim() === 'Kitap' && x.cell('B5').value === n && x.cell('C5').value === 35.5),
      task('doldur-dondur', 'Tutarları hesaplama', '<b>D2:D4</b> aralığında her satırın adediyle birim fiyatını formülle çarpın.',
        'D2’ye =B2*C2 girin. Hücrenin sağ alt köşesinden D4’e kadar çekin.', sale,
        x => rows.every((r, i) => value(x, 'D' + r, totals[i]) && [`=B${r}*C${r}`, `=C${r}*B${r}`].includes(formula(x, 'D' + r).replace(/\$/g, '')))),
      task('hesap1', 'Satış özeti', '<b>D5</b> hücresinde TOPLA, <b>D6</b> hücresinde ORTALAMA ile <b>D2:D4</b> aralığını özetleyin.',
        'D5’e =TOPLA(D2:D4), D6’ya =ORTALAMA(D2:D4) girin.', report,
        x => formula(x, 'D5').replace(/\$/g, '') === '=TOPLA(D2:D4)' && value(x, 'D5', sum) &&
          formula(x, 'D6').replace(/\$/g, '') === '=ORTALAMA(D2:D4)' && value(x, 'D6', sum / 3)),
      task('hesap3', 'Satış sınıfı', '<b>E2:E4</b> hücrelerinde EĞER ile tutarı <b>500 veya üzeri</b> olan satırlara <b>Yüksek</b>, diğerlerine <b>Normal</b> yazdırın.',
        'E2’ye =EĞER(D2>=500;"Yüksek";"Normal") yazıp E4’e kadar doldurun.', { ...report, E1: 'Sınıf' },
        x => rows.every((r, i) => {
          const f = formula(x, 'E' + r).replace(/\$/g, '');
          return [`=EĞER(D${r}>=500;"YÜKSEK";"NORMAL")`, `=EĞER(D${r}<500;"NORMAL";"YÜKSEK")`].includes(f) &&
            x.cell('E' + r).text.toLocaleLowerCase('tr') === (totals[i] >= 500 ? 'yüksek' : 'normal');
        })),
      task('excel-bicim', 'Okunaklı rapor', '<b>A1:D1</b> başlıklarını kalın, <b>D2:D6</b> tutarlarını TL para birimi biçiminde gösterin.',
        'Başlıkları seçip Ctrl + B uygulayın. Tutarları seçip ₺ düğmesine basın.', complete,
        x => [...'ABCD'].every(k => x.cell(k + 1).bold) && [2, 3, 4, 5, 6].every(r => x.cell('D' + r).f === 'tl')),
      task('hucre-ince', 'Tek başlık', '<b>A1:D1</b> aralığını birleştirip ortalayın. Satışlar başlığını koruyun.',
        'A1’den D1’e sürükleyip Birleştir ve Ortala’yı kullanın.', { A1: 'Satışlar', A2: 'Ürün', B2: 'Adet', C2: 'Fiyat', D2: 'Tutar' },
        x => x.merges.some(m => range(m, 0, 0, 0, 3)) && x.cell('A1').text === 'Satışlar'),
      task('hesap2', 'Giderleri sıralama', 'Üst satırı dondurun. Başlıkları yerinde bırakın. <b>A2:B4</b> aralığını tutara göre küçükten büyüğe sıralayın.',
        'Bölmeleri Dondur → Üst Satırı Dondur. B2’den A4’e sürükleyin. Sıralama sütunu B olmalı. A→Z düğmesine basın.', costs,
        x => x.frozen && rows.every((r, i) =>
          x.cell('A' + r).text === ['Elektrik', 'Su', 'Kira'][i] && x.cell('B' + r).value === [n, 100, 900][i])),
      task('butce', 'Gider dağılımı', 'Gider adlarıyla tutarlarını içeren <b>A2:B4</b> aralığından pasta grafiği oluşturun.',
        'A2’den B4’e sürükleyip Pasta Grafiği düğmesine basın.', costs,
        x => range(x.chart, 1, 0, 3, 1) && x.chart.type === 'pie'),
      task('hesap4', 'Sabit indirim oranı', '<b>C2:C4</b> hücrelerinde B sütunundaki tutarları E2’deki oranla çarpıp indirim miktarlarını bulun. E2 başvurusunu satır ve sütun olarak sabitleyin.',
        'C2’ye =B2*$E$2 girin. F4 ile başvuruyu sabitleyebilirsiniz. C4’e kadar doldurun.', { ...costs, C1: 'İndirim', E1: 'Oran', E2: '0,1' },
        x => rows.every(r => [`=B${r}*$E$2`, `=$E$2*B${r}`].includes(formula(x, 'C' + r)) && value(x, 'C' + r, +costs['B' + r] / 10))),
      task('excel-yuzde', 'Kiranın bütçedeki payı', '<b>C2</b> hücresinde kirayı (B2) toplam gidere (B5) formülle bölün ve yüzde biçiminde gösterin.',
        'C2’ye =B2/B5 girin. Hücreyi yeniden seçip % düğmesine basın.', { ...costs, A5: 'Toplam', B5: '=TOPLA(B2:B4)', C1: 'Pay' },
        x => formula(x, 'C2').replace(/\$/g, '') === '=B2/B5' && value(x, 'C2', 900 / (1000 + n)) && x.cell('C2').f === 'pct'),
      task('duseyara', 'Listeden fiyat getirme', 'B2’de <b>DÜŞEYARA</b> ile A2’deki ürünü D2:E3 listesinde tam eşleşmeyle arayın. İkinci sütundaki fiyatı getirin.',
        'B2’ye =DÜŞEYARA(A2;$D$2:$E$3;2;YANLIŞ) girin.',
        { A1: 'Aranan', A2: 'Defter', B1: 'Fiyat', D1: 'Ürün', E1: 'Fiyat', D2: 'Kalem', E2: '25', D3: 'Defter', E3: String(price) },
        x => /^=DÜŞEYARA\(A2;D2:E3;2;(YANLIŞ|0)\)$/.test(formula(x, 'B2').replace(/\$/g, '')) && x.cell('B2').value === price),
      task('excel-hata', 'Bozuk toplamı düzeltme', '<b>B5</b> hücresindeki işlev adını düzeltin. B2:B4 aralığını TOPLA ile hesaplayın.',
        'B5’e çift tıklayın. Fazladan yazılan A harfini silip Enter’a basın.', { ...costs, A5: 'Toplam', B5: '=TOPLAA(B2:B4)' },
        x => formula(x, 'B5') === '=TOPLA(B2:B4)' && x.cell('B5').value === 1000 + n),
      task('excel-yazi-koruma', 'Adları düzenleme', 'B2’de <b>YAZIM.DÜZENİ</b> ile A2’deki adı her kelimenin ilk harfi büyük olacak şekilde dönüştürün.',
        'B2’ye =YAZIM.DÜZENİ(A2) girin.', { A1: 'Kaynak', A2: 'ayşe ak', B1: 'Ad soyad' },
        x => /^=YAZIM\.DÜZEN[İI]\(A2\)$/.test(formula(x, 'B2')) && x.cell('B2').text === 'Ayşe Ak'),
      task('excel-tarih-sayma', 'Eksik ödemeler', 'B5’te <b>BOŞLUKSAY</b> ile B2:B4 arasındaki boş ödeme tarihi hücrelerini sayın.',
        'B5’e =BOŞLUKSAY(B2:B4) yazın.', { A1: 'Ad', B1: 'Ödeme tarihi', A2: 'Ada', A3: 'Can', A4: 'Ece', B3: '12.04.2026', A5: 'Bekleyen' },
        x => formula(x, 'B5') === '=BOŞLUKSAY(B2:B4)' && x.cell('B5').value === 2),
      task('aidat-takip', 'Aidat seçenekleri', 'B2:B4 için yalnızca <b>Ödendi</b> ve <b>Ödenmedi</b> seçeneklerini içeren açılır liste oluşturun.',
        'B2:B4’ü seçin. Açılır Liste → Kaynak kutusuna Ödendi;Ödenmedi yazıp uygulayın.', { A1: 'Ad', B1: 'Durum', A2: 'Ada', A3: 'Can', A4: 'Ece' },
        x => x.valids.some(v => range(v, 1, 1, 3, 1) && v.list.length === 2 && ['Ödendi', 'Ödenmedi'].every(s => v.list.includes(s)))),
      task('excel-alt-toplam', 'Kategori toplamları', 'Sıralı giderlere her <b>Kategori</b> değiştiğinde yalnızca <b>Tutar</b> sütununu toplayan Alt Toplam ekleyin.',
        'Tabloda bir hücre seçip Alt Toplam’ı açın. Kategori, Topla ve Tutar’ı seçin.',
        { A1: 'Kategori', B1: 'Tutar', A2: 'Gıda', B2: '50', A3: 'Gıda', B3: '30', A4: 'Ulaşım', B4: String(n), A5: 'Ulaşım', B5: '20' },
        x => x.subtotal?.by === 'A' && x.subtotal.fn === 9 && x.subtotal.cols.join() === 'B' && x.subtotal.rows.length === 2 && x.cell('B' + x.subtotal.grand).value === 100 + n),
      task('calisma-sayfalari', 'Dönem sekmesi', `Yeni çalışma sayfası ekleyip adını <b>Dönem ${n}</b> yapın. İlk sayfa yerinde kalsın.`,
        'Alttaki + düğmesini kullanın. Yeni sekmeye çift tıklayıp adını yazın ve Enter’a basın.', complete,
        x => x.sheets.length === 2 && x.sheets[0].name === 'Sayfa1' && x.sheets[1].name === 'Dönem ' + n),
      task('excel-yazdir', 'Baskı önizleme', 'Yatay yönlendirme seçin, tüm sütunları bir sayfaya sığdırın ve yazdırma önizlemesini açın.',
        'Şeritte Yatay ve Tüm sütunları bir sayfaya sığdır düğmelerini açın. Ctrl + P kullanın.', complete,
        (x, e) => e.type === 'xl-print-open' && x.pageSet.orient === 'yatay' && x.pageSet.fit && e.pages === 1),
      copy,
      task('hesap1', 'Raporu saklama', `Hazır satış raporunu Belgeler’e <b>rapor-${n}.xlsx</b> adıyla kaydedin.`,
        'Ctrl + S ile Belgeler’i seçin. Yanlış ad verirseniz Dosya → Farklı kaydet kullanın.', complete,
        (x, e, c) => {
          if (e.type !== 'xl-save') return false;
          if (e.folder === 'docs' && e.name.toLowerCase() === 'rapor-' + n + '.xlsx' && value(x, 'D5', sum) && value(x, 'D6', sum / 3)) return true;
          c.warn('Dosya adını, klasörü ve hazır toplamları kontrol edip yeniden kaydedin.');
          return false;
        }),
    ],
  };
}

export const TOPICS_11 = practical11().steps.map(s => s.review).join(' ');

// Pazar listesi kaydedildikten sonra aynı dosyada bütçe analizi yapılır.
const prices = [120.5, 85, 45, 38.75, 15];
const total = prices.reduce((a, b) => a + b);
const shares = x => prices.every((p, i) => formula(x, 'C' + (i + 1)) === '=B' + (i + 1) + '/$B$6' && value(x, 'C' + (i + 1), p / total));
const percentages = x => prices.every((_, i) => x.cell('C' + (i + 1)).f === 'pct');
const average = x => formula(x, 'B7') === '=ORTALAMA(B1:B5)' && value(x, 'B7', total / 5);
const chart = x => range(x.chart, 0, 0, 4, 1) && x.chart.type === 'pie';
const page = x => x.pageSet.fit && x.pageSet.orient === 'yatay';
function edit(title, text, hint, test) {
  const check = c => !!sheet(c) && test(sheet(c));
  return { title, html: '<p>' + text + '</p>', hint, check, on: (e, c) => e.type.startsWith('xl-') && check(c) };
}
export const parkur11 = {
  ...tabloParkur, title: 'Excel parkuru · Pazardan bütçeye', minutes: 40,
  desc: 'Pazar listesini oluşturun, sıralayın, her ürünün payını bulun ve grafikli bütçe raporu kaydedin. Her görev ayrı ölçülür.',
  steps: [
    ...tabloParkur.steps.slice(0, -1),
    edit('8. Ürünlerin payı', 'Aynı listede <b>C1:C5</b> için her fiyatı B6’daki toplama bölün. B6 başvurusunu satır ve sütun olarak sabitleyin.',
      'C1’e =B1/$B$6 girin. Doldurma tutamacını C5’e çekin.', shares),
    edit('9. Yüzde biçimi', '<b>C1:C5</b> paylarını yüzde biçiminde gösterin.',
      'C1:C5’i seçip % düğmesini kullanın.', percentages),
    edit('10. Ortalama fiyat', '<b>B7</b> hücresinde beş ürünün ortalama fiyatını ORTALAMA ile bulun.',
      'B7’ye =ORTALAMA(B1:B5) yazın. Toplam satırını hesaba katmayın.', average),
    edit('11. Gider grafiği', 'Ürün adlarını ve fiyatlarını içeren <b>A1:B5</b> aralığından pasta grafiği oluşturun.',
      'A1’den B5’e sürükleyin. Pasta Grafiği düğmesine basın.', chart),
    edit('12. Baskı ayarları', 'Kâğıdı yatay yapın ve tüm sütunları bir sayfaya sığdırın.',
      'Şeritte Yatay ve Tüm sütunları bir sayfaya sığdır seçeneklerini açın.', page),
    {
      title: '13. Bütçe kopyası', html: '<p>Özgün pazar listesini koruyun. Analiz ve grafik içeren kopyayı Belgeler’e <b>bütçe.xlsx</b> adıyla kaydedin.</p>',
      hint: 'Dosya → Farklı kaydet. Belgeler klasörünü seçin. Payları, yüzde biçimini, ortalamayı, grafiği ve baskı ayarlarını koruyun.',
      on(e, c) {
        if (e.type !== 'xl-save') return false;
        const x = sheet(c);
        if (x && e.folder === 'docs' && e.name.toLocaleLowerCase('tr') === 'bütçe.xlsx' &&
          [shares, percentages, average, chart, page].every(test => test(x))) return true;
        c.warn('Klasörü, dosya adını ve önceki beş görevdeki işlemleri kontrol edip tekrar kaydedin.');
        return false;
      },
    },
    { final: true, title: 'Excel parkuru tamamlandı', html: '<p>Liste, bütçe hesabı ve raporlama sürelerinizi karşılaştırın.</p>' },
  ],
};
