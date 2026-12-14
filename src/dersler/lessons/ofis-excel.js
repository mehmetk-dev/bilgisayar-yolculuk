import { evaluate, parseNumber } from '../apps/sheet.js';
import { desktopReady, maxed } from './common.js';

// Son sütuna formül yazılır. İkinci kontrolde girdi değişir, aynı formül yeniden çalışmalıdır.
export const cases = [
  ['mantik', 'VE ve YADA ile kurs kabulü', 'Puan en az 60 ve sabah veya akşam gruplarından biri uygun olmalı. VE tüm koşulları, YADA en az birini arar.',
    'Puan|Sabah|Akşam|Kabul', '65|Hayır|Evet', 'VE(A2>=60;YADA(B2="Evet";C2="Evet"))', true, 'A2', '59', false],
  ['not', 'İç içe EĞER ile not çizelgesi', '80 ve üstü İyi, 50 ve üstü Geçti, diğerleri Tekrar olsun. Önce en yüksek eşiği sınayın.',
    'Kursiyer|Puan|Durum', 'Ada|63', 'EĞER(B2>=80;"İyi";EĞER(B2>=50;"Geçti";"Tekrar"))', 'Geçti', 'B2', '85', 'İyi'],
  ['taksit', 'EĞERHATA ile taksit planı', 'Tutarı taksit sayısına bölün. Sıfıra bölme hatası oluşursa Sayı gir yazdırın. EĞERHATA önce hesabı dener, hata varsa ikinci değeri gösterir.',
    'Tutar|Taksit|Aylık', '2400|0', 'EĞERHATA(A2/B2;"Sayı gir")', 'Sayı gir', 'B2', '6', 400],
  ['restoran', 'ÇOKETOPLA ile restoran cirosu', 'Sadece öğlen satılan çorbaların TL tutarlarını toplayın. İlk aralık tutar, diğer ikisi öğün ve ürün aralıklarıdır.',
    'Öğün|Ürün|Tutar|Ciro', 'Öğle|Çorba|90\nAkşam|Çorba|75\nÖğle|Pilav|70\nÖğle|Çorba|80', 'ÇOKETOPLA(C2:C5;A2:A5;"Öğle";B2:B5;"Çorba")', 170, 'B4', 'Çorba', 240],
  ['donem', 'Üç sayfadan dönem toplamı', 'Özet sayfasında Ocak, Şubat ve Mart sayfalarının B2 tutarlarını toplayın. Sayfa adıyla hücre arasına ! koyun. A2 düzeltmesini de ekleyin.',
    'Düzeltme|Toplam', '0', 'Ocak!B2+Şubat!B2+Mart!B2+A2', 600, 'A2', '-50', 550],
];

export function exerciseData(id, head, rows) {
  const cells = {};
  [head, ...rows.split('\n')].forEach((row, i) => row.split('|').forEach((v, j) => { cells['ABCD'[j] + (i + 1)] = v; }));
  const data = { cells, colW: { 0: 12, 1: 12, 2: 10, 3: 12 } };
  if (id === 'donem') data.sheets = [{ name: 'Özet', ...data }, ...['Ocak', 'Şubat', 'Mart'].map((name, i) => ({ name, cells: { A1: 'Ay', B1: 'Tutar', A2: name, B2: String(100 * (i + 1)) } }))];
  return data;
}

const guide = {
  mantik: 'VE(koşul1;koşul2) içinde ikinci koşulu YADA ile kurun. Metinleri çift tırnak arasına alın.',
  not: 'EĞER(koşul;doğruysa;yanlışsa) kalıbında son bölüme ikinci EĞER işlevini yerleştirin.',
  taksit: 'EĞERHATA(hesap;hata durumunda gösterilecek metin) kalıbını kullanın.',
  restoran: 'ÇOKETOPLA(toplam aralığı;öğün aralığı;öğün;ürün aralığı;ürün) biçiminde yazın.',
  donem: 'Örneğin Ocak!B2 ocak ayının tutarını getirir. Diğer sekmeleri inceleyip Özet sekmesine dönün.',
};

const label = (v) => (typeof v === 'boolean' ? (v ? 'DOĞRU' : 'YANLIŞ') : v);

export const formulaLessons = cases.map(([id, title, desc, head, rows, formula, first, input, newValue, last]) => {
  const out = 'ABCD'[head.split('|').length - 1] + '2';
  const functions = formula.match(/[A-ZÇĞİÖŞÜ]+(?=\()/g) || [];
  const cell = (c, a) => c.d.find('sheet')?.api.cell(a) || {};
  const reference = exerciseData(id, head, rows);
  const equal = (value, target) => (typeof target === 'number' ? typeof value === 'number' && Math.abs(value - target) < 0.001 : value === target);
  // Öğrencinin formülünü değiştirilmemiş örnekte ve ikinci veri kümesinde ayrı ayrı sınayın.
  function matches(raw, changed) {
    const read = (address, name) => {
      const source = name ? reference.sheets?.find((s) => s.name.toLocaleUpperCase('tr') === name) : reference;
      if (!source) throw new Error('Sayfa bulunamadı');
      const v = changed && !name && address === input ? newValue : source.cells[address] ?? '';
      return parseNumber(v) ?? v;
    };
    try { return equal(evaluate(raw.slice(1), read), changed ? last : first); }
    catch { return false; }
  }
  const valid = (c, target) => {
    const { raw = '', value } = cell(c, out);
    const expr = raw.toLocaleUpperCase('tr').replace(/"[^"]*"|[\s$]/g, '');
    return expr.startsWith('=') && functions.every((fn) => expr.includes(fn + '('))
      && (id !== 'donem' || ['OCAK', 'ŞUBAT', 'MART'].every((m) => expr.includes(m + '!B2')))
      && equal(value, target) && matches(raw, false) && matches(raw, true);
  };
  return {
    id: 'xl-pratik-' + id, icon: '📊', title, desc, stage: 'desktop', restartOnResume: true, minutes: 12,
    steps: [
      {
        title: 'Tabloyu inceleyin',
        html: '<p>' + desc + '</p><p>Sonuç hücresi <b>' + out + '</b>. Sayı veya metin yerine = ile başlayan bir formül kullanın.</p>',
        setup(c) { desktopReady(c); c.d.closeAll(); maxed(c, 'sheet', { data: exerciseData(id, head, rows) }); },
      },
      {
        title: 'Formülü kurun',
        html: '<p>' + desc + '</p><p>' + guide[id] + '</p><p><b>' + out + '</b> hücresine formülü yazıp Enter’a basın. İlk sonuç <b>' + label(first) + '</b> olmalı.</p>',
        hint: '=' + formula.replaceAll('&', '&amp;').replaceAll('<', '&lt;'),
        on: (e, c) => {
          if (!e.type.startsWith('xl-')) return false;
          if (valid(c, first)) return true;
          if (e.type === 'xl-edit' && e.addr === out) c.note('Hücre adreslerini ve işlevleri kontrol edin. Formül farklı değerlerle de çalışmalı.');
          return false;
        },
        done: 'İlk sonuç doğru. Şimdi farklı veriyle deneyin.',
      },
      {
        title: 'Değişikliği sınayın',
        html: '<p>' + input + ' hücresine <b style="white-space:pre-wrap">' + newValue + '</b> yazın. ' + out + ' hücresindeki formül yeni sonucu vermeli.</p>',
        hint: 'Sonuç hücresini değiştirmeyin. ' + input + ' değerini güncelleyip Enter’a basın.',
        on: (e, c) => e.type.startsWith('xl-') && cell(c, input).raw.replace(/ +/g, ' ') === newValue.replace(/ +/g, ' ') && valid(c, last),
        done: 'Yeni sonuç ' + label(last) + '.',
      },
      { final: true, title: 'Sonuç', html: '<p>' + out + ' hücresinin sonucu ' + label(first) + ' değerinden ' + label(last) + ' değerine değişti.</p>' },
    ],
  };
});
