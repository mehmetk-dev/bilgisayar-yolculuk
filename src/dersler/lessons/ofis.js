import { formulaLessons as formulas } from './ofis-excel.js';

const levels = ['Başlangıç', 'Orta seviye', 'İleri seviye', 'İş hayatı uygulamaları', 'Sınavlar'];

export function groupOffice(no, lessons) {
  const base = lessons.filter((l) => !l.exam && !l.test);
  const exams = lessons.filter((l) => l.exam || l.test);
  const pickIds = (ids) => ids.map((id) => base.find((l) => l.id === id)).filter(Boolean);
  const pickFormulas = (ids) => ids.map((id) => formulas.find((l) => l.id === 'xl-pratik-' + id)).filter(Boolean);
  let parts;
  if (no === 10) {
    parts = [
      pickIds(['office-yoksa', 'dilekce', 'apartman-duyuru', 'belge-ekle', 'word-resim']),
      pickIds(['tablo-ince', 'belge-duzen', 'bicim-boyacisi', 'sayfa-duzeni', 'simge-sekil', 'kelime-harf', 'ozgecmis']),
      pickIds(['mektup', 'kelime-dipnot', 'kelime-icindekiler', 'kelime-bulten', 'kelime-izle', 'kelime-parola']),
      pickIds(['kelime-ilan', 'dilekce-parkur', 'meb-prova', 'belge-gonder']),
    ];
  } else if (no === 11) {
    parts = [
      pickIds(['hesap1', 'hesap2', 'excel-bicim', 'hucre-ince', 'doldur-dondur', 'calisma-sayfalari', 'excel-yazdir']),
      [...pickIds(['hesap3', 'hesap4', 'excel-yuzde', 'excel-yazi-koruma', 'excel-tarih-sayma']), ...pickFormulas(['mantik', 'not'])],
      [...pickIds(['duseyara', 'excel-hata', 'excel-alt-toplam', 'aidat-takip']), ...pickFormulas(['taksit', 'restoran', 'donem'])],
      pickIds(['butce', 'excel-word-tablo', 'tablo-parkur']),
    ];
  } else {
    parts = [
      pickIds(['sunu', 'sunu-kurallar', 'slayt-duzen']),
      pickIds(['smartart', 'animasyon', 'sunu-ani', 'ani-albumu']),
      pickIds(['asil-slayt', 'sunu-baglanti', 'animasyon-bolmesi', 'sunu-prova']),
      pickIds(['sunu-parkur', 'sunu-sinav']),
    ];
  }
  const used = new Set(parts.flat());
  const rest = base.filter((l) => !used.has(l));
  if (rest.length) parts[3].push(...rest);
  return [...parts, exams].flatMap((part, i) => part.map((l) => Object.assign(l, { section: levels[i] })));
}
