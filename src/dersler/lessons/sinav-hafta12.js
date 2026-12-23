import { maxed, norm, put } from './common.js';

const slide = (title, items = [], layout = 'content') => ({
  layout, title, sub: '', body: items.map(x => '<li>' + x + '</li>').join(''),
  body2: '', trans: 'none', anim: { effect: 'none', start: 'click' }, anims: [],
});

export function practical12(seed = 0) {
  const subject = ['Fotoğraf', 'Seramik', 'Resim'][seed % 3];
  const title = subject + ' Atölyesi';
  const date = (10 + seed % 16) + ' Mayıs';
  const program = ['Tanışma', 'Uygulama', 'Sergi'];
  const cover = () => slide(title, [], 'title');
  const agenda = () => slide('Program', program);
  const end = () => slide('Kayıt', ['Danışmaya başvurun']);
  const full = () => [cover(), agenda(), end()];
  const image = subject + '.jpg';
  const count = 12 + seed % 8;
  const file = 'Atölye-' + count;
  // Her istasyon ayrı bir taslak açar. Atlanan bir işlem sonraki puanları etkilemez.
  const station = (review, label, text, hint, draft, test) => ({
    review, title: label, html: '<p>' + text + '</p>', hint,
    setup(c) {
      c.d.closeAll();
      maxed(c, 'slides', { data: { theme: 'beyaz', slides: draft() } });
    },
    on(e, c) {
      if (!e.type.startsWith('ppt-')) return false;
      const d = c.d.find('slides')?.api?.info();
      return !!d && !!test(d.slides, d, e);
    },
  });
  return {
    name: 'Atölye tanıtımı ve sunum provası', stage: 'desktop',
    setup(c) {
      [subject, 'Bahçe', 'Salon'].forEach((name, i) =>
        put(c, 'pictures', name + '.jpg', 'file', { emoji: ['🎨','🌳','🏛️'][i], bg: ['#ffecb3','#90caf9'] }));
    },
    steps: [
      station('sunu', 'Davet kapağı', `Kapağa <b>${title}</b> başlığını ve <b>${date}</b> alt başlığını yazın.`,
        'İlk kutuya etkinliği, altındaki kutuya tarihi girin.', () => [slide('', [], 'title')],
        ([s]) => s?.layout === 'title' && norm(s.title) === norm(title) && norm(s.sub) === norm(date)),
      station('sunu-kurallar', 'Metni sadeleştirin', 'İkinci slayttaki uzun açıklamayı sırayla üç kısa maddeye dönüştürün. <b>Tanışma, Uygulama, Sergi</b>.',
        'İçerik kutusundaki cümleyi silin. Her maddeyi ayrı satıra yazın.', () => [cover(), slide('Program', ['Önce tanışıp uygulama yapacağız ve gün sonunda eserleri sergileyeceğiz.'])],
        s => s[1]?.items.length === 3 && program.every((x,i) => norm(s[1].items[i]) === norm(x))),
      station('slayt-duzen', 'Akışı düzeltin', 'Kayıt slaydını sona taşıyın. Sıra kapak, Program, Kayıt olsun.',
        'Slayt Sıralayıcı’da ikinci slaydı üçüncünün arkasına sürükleyin.', () => [cover(), end(), agenda()],
        s => s.length === 3 && full().every((x,i) => s[i].title === x.title)),
      station('smartart', 'Aşamaları görselleştirin', 'Program slaydındaki üç maddeyi <b>Süreç</b> oklarıyla gösterin.',
        'İkinci slaydı seçin. Giriş → SmartArt’a Dönüştür → Süreç.', full,
        s => s[1]?.art === 'surec' && program.every((x,i) => s[1].items[i] === x)),
      station('asil-slayt', 'Kurum kimliği', 'Asıl Slayt üzerinden <b>Halk Eğitim</b> alt bilgisini tanımlayın ve tüm slaytlarda görünür yapın.',
        'Görünüm → Asıl Slayt → Alt Bilgi. Normal görünüme dönüp Ekle → Üst Bilgi ve Alt Bilgi’den alt bilgiyi açın.', full,
        (_,d) => d.hf.foot && !d.hf.hideTitle && norm(d.master.footer || '') === 'halk eğitim'),
      station('asil-slayt', 'Kontenjan tablosu', `İkinci slayda 2 sütun ve 3 satırlık bir tablo ekleyin. Üst satıra <b>Grup</b> ve <b>Yer</b>, ikinci satıra <b>Sabah</b> ve <b>${count}</b>, son satıra <b>Akşam</b> ve <b>8</b> girin.`,
        'Ekle → Tablo → 2 sütun × 3 satır. Tab ile sonraki hücreye geçin.', () => [cover(), slide('Kontenjan', [], 'only')],
        s => { const t = s[1]?.table; return t?.length === 3 && t.every(r => r.length === 2) &&
          t.flat().map(x => norm(String(x))).join('|') === 'grup|yer|sabah|' + count + '|akşam|8'; }),
      station('asil-slayt', 'Başvuruları karşılaştırın', `İkinci slayda <b>sütun grafiği</b> ekleyin. Sadece üç grubu gösterin. Sabah <b>${count}</b>, Öğle <b>10</b>, Akşam <b>8</b>.`,
        'Ekle → Grafik → Sütun grafiği. Örnek satırları değiştirin ve dördüncü satırın adını ve değerini temizleyin.',
        () => [cover(), slide('Başvurular', [], 'only')],
        s => {
          const chart = s[1]?.chart;
          if (chart?.type !== 'bar') return false;
          const rows = chart.data.filter(([label, value]) => label.trim() || value);
          return rows.length === 3 && [['sabah', count], ['öğle', 10], ['akşam', 8]].every(([group, total]) =>
            rows.some(([label, value]) => norm(label) === group && value === total));
        }),
      station('sunu-baglanti', 'Kayıt bağlantısı', 'İlk slayttaki <b>Kayıt</b> sözcüğüne 3. slayda giden bir köprü ekleyin.',
        'Kayıt metnini seçin. Ekle → Köprü → Bu Belgede → 3. slayt.', () => [slide('Menü', ['Kayıt']), agenda(), end()],
        s => s[0]?.links.some(l => norm(l.text) === 'kayıt' && l.href === 'slayt:3')),
      station('sunu', 'Örnek çalışma', `İkinci slayda Resimler klasöründeki <b>${image}</b> dosyasını ekleyin.`,
        'İkinci slaydı seçip Ekle → Resim ile dosyayı açın.', () => [cover(), slide('Örnek', [], 'only')],
        s => s[1]?.imgSource?.folder === 'pictures' && s[1].imgSource.name === image),
      station('ani-albumu', 'Sergi albümü', 'Resimler’den en az üç fotoğraf seçerek tek işlemde bir fotoğraf albümü oluşturun.',
        'Ekle → Fotoğraf Albümü. Üç resmi işaretleyip oluşturun.', () => [cover()],
        (s,d,e) => e.type === 'ppt-album' && e.count >= 3 && s.filter(x => x.layout === 'photo' && x.img).length >= 3),
      station('sunu', 'Görsel bütünlük', 'Beyaz dışında bir tema seçin ve üç slayda da aynı geçiş efektini verin.',
        'Tasarım’dan tema seçin. Geçişler’den efekt seçip Tümüne Uygula’ya basın.', full,
        (s,d) => d.theme !== 'beyaz' && s.length === 3 && s.every(x => x.trans && x.trans !== 'none' && x.trans === s[0].trans)),
      station('animasyon', 'Programın girişi', 'İkinci slaydın madde kutusuna bir giriş animasyonu verin. <b>Öncekinden Sonra</b> başlasın.',
        'Madde kutusunu seçin. Animasyonlar’dan Belirme seçip başlangıcı ayarlayın.', full,
        s => s[1]?.anims.some(a => a.t === 'body' && a.kind === 'in' && a.start === 'after')),
      station('animasyon-bolmesi', 'Gecikmeli vurgu', 'İkinci slayttaki başlığa <b>Darbe</b> efekti verin. Animasyon Bölmesi’nde gecikmesini <b>0,5 saniye</b> yapın.',
        'Başlığı seçip Animasyonlar → Vurgu → Darbe’yi seçin. Bölmede efektin gecikmesini değiştirin.', full,
        s => s[1]?.anims.some(a => a.t === 'title' && a.effect === 'pulse' && a.delay === 0.5)),
      station('sunu-ani', 'Konuşmacı notu', `Kayıt slaydının konuşmacı notlarına <b>Son başvuru ${date}</b> yazın.`,
        'Üçüncü slaydı seçin. Alttaki Notlar alanına yazın.', full,
        (_,d) => norm(d.notes[2] || '') === norm('Son başvuru ' + date)),
      station('sunu-ani', 'Numaralandırma', 'Slayt numaralarını açın, kapağı numarasız bırakın.',
        'Ekle → Üst Bilgi ve Alt Bilgi → Slayt numarası ve Başlık slaydında gösterme → Tümüne Uygula.', full,
        (_,d) => d.slideNum && d.hf.hideTitle),
      station('sunu-prova', 'Süre provası', 'Üç slaydı da süre provasında gösterin ve ölçülen süreleri saklayın.',
        'Slayt Gösterisi → Zamanlamaları Prova Et. Her slaytta durup ilerleyin ve sonunda Evet’i seçin.', full,
        (s,d,e) => e.type === 'ppt-rehearse' && e.saved && e.all && e.seen === 3),
      station('sunu-ani', 'Sahne kontrolü', 'Gösteriyi baştan başlatıp üç slaydı sırayla gösterin. Son slaytta veya gösteri bitince çıkın.',
        'F5, sağ oklarla ilerleme, son slaytta Esc.', full,
        (s,d,e) => e.type === 'ppt-show-exit' && !e.rehearse && e.from === 0 && e.allSeen && (e.finished || e.at === 2)),
      station('sunu-prova', 'Dinleyici kopyası', 'Not almak için çizgileri olan, sayfa başına üç slaytlık dinleyici notlarını yazdırın.',
        'Ctrl + P → Dinleyici Notları: 3 Slayt → Yazdır.', full,
        (s,d,e) => e.type === 'ppt-print' && e.kind === 'handout'),
      ...[['ppt-save','pptx','Düzenlenebilir sunu','Farklı Kaydet'], ['ppt-pdf','pdf','Paylaşım kopyası','Dışarı Aktar → PDF/XPS']].map(([type,ext,label,menu]) =>
        station('sunu', label, `Bu üç slaytlık taslağı Belgeler’e <b>${file}.${ext}</b> olarak kaydedin.`,
          'Dosya → ' + menu + '. Belgeler’i seçip dosya adını girin.', full,
          (s,d,e) => e.type === type && e.folder === 'docs' && e.name.toLocaleLowerCase('tr') === (file + '.' + ext).toLocaleLowerCase('tr') && s.length === 3)),
    ],
  };
}

export const TOPICS_12 = practical12().steps.map(s => s.review).join(' ');
