import { dilekceParkur } from './kelime2.js';
import { desktopReady, maxed, put } from './common.js';

const lower = s => String(s ?? '').trim().toLocaleLowerCase('tr');
const ready = c => { desktopReady(c); c.d.closeAll(); };
const word = c => c.d.find('word')?.api;

// Her görev kendi taslağını açar. Atlanan bir işlem sonraki görevin puanını etkilemez.
function task(review, title, text, hint, html, test, prepare) {
  return {
    review, title, html: '<p>' + text + '</p>', hint,
    setup(c) {
      ready(c);
      if (prepare) prepare(c);
      if (html) maxed(c, 'word', { html });
    },
    on(e, c) {
      if (!html) return !!test(null, e, c);
      if (!/^(doc-|merge-)/.test(e.type)) return false;
      const d = word(c)?.info();
      return !!d && !!test(d, e, c);
    },
  };
}

export function practical10(seed = 0) {
  const n = 10 + seed % 80;
  const topic = ['Kitap', 'Çiçek', 'Kahve'][seed % 3];
  const title = topic + ' Günü';
  const unit = 'Kurs Merkezi ' + n;
  const hall = 'Salon ' + n;
  const invitation = `<p>${title}</p><p>${hall} için kayıtlar açıldı. Etkinliğe katılmak isteyenler danışmaya başvurabilir.</p><p>Katılım ücretsizdir. Konuklarımızın açılıştan on dakika önce gelmesini rica ederiz.</p>`;
  const program = '<table class="wd-t"><tr><td>Oturum</td><td>Saat</td><td>Salon</td></tr><tr><td>Açılış</td><td>11.00</td><td>' + n + '</td></tr></table>';
  const list = 'davetliler-' + n + '.xlsx';
  const file = 'duyuru-' + n;
  const match = (d, text) => d.blocks.find(b => b.text.trim() === text);
  const output = (type, ext) => (d, e, c) => {
    if (e.type !== type) return false;
    if (e.folder === 'docs' && lower(e.name) === file + ext && match(d, title) && d.text.includes(hall)) return true;
    c.warn('Etkinlik adı ve salonu koruyun. Belgeler klasörünü ve dosya adını kontrol edip yeniden kaydedin.');
    return false;
  };
  return {
    name: 'Word ile etkinlik dosyası hazırlama', stage: 'desktop', setup: ready,
    steps: [
      task('dilekce', 'Dilekçenin son satırı', 'Dilekçeyi ayrı bir satırda <b>Gereğini arz ederim.</b> cümlesiyle bitirin.',
        'Son cümlenin sonuna tıklayıp Enter’a basın. Noktayı unutmayın.',
        `<p>KURS MERKEZİ MÜDÜRLÜĞÜNE</p><p>${title} için ${hall} tahsis edilmesini rica ediyorum.</p>`,
        d => d.blocks.filter(b => b.text).at(-1)?.text === 'Gereğini arz ederim.' && d.text.includes(hall)),
      task('apartman-duyuru', 'Duyuru başlığı', `İlk satırdaki <b>${title}</b> başlığının tamamını <b>kalın, ortalı ve 14 punto</b> yapın.`,
        'Başlığı seçip Giriş sekmesinde boyutu 14 yapın. Ctrl + B ve Ctrl + E kullanabilirsiniz.', invitation,
        d => {
          const b = d.blocks[0];
          return b?.text === title && b.bold && b.align === 'center' && b.size === 14 && b.sizes.every(s => Math.abs(s - 14) < 0.1);
        }),
      task('bicim-boyacisi', 'Gövde paragrafları', 'Başlığı dışarıda bırakın. İki gövde paragrafını iki yana yaslayıp satır aralığını <b>1,5</b> yapın.',
        'İki paragrafı birlikte seçip Ctrl + J uygulayın. Giriş → Satır Aralığı → 1,5.', invitation,
        d => d.blocks[0]?.text === title && d.blocks[0].align !== 'justify' &&
          [hall, 'Katılım'].every(s => d.blocks.some(b => b.text.startsWith(s) && b.align === 'justify' && Math.abs(b.lh - 1.5) < 0.06))),
      task('belge-ekle', 'Malzeme listesi', 'Yalnızca <b>Kalem</b> ve <b>Defter</b> satırlarını madde işaretli liste yapın.',
        'İki satırı seçip Giriş → Madde İşaretleri düğmesini kullanın.', '<p>Yanınızda getirin</p><p>Kalem</p><p>Defter</p>',
        d => d.blocks.some(b => b.tag === 'UL' && b.items.join('|') === 'Kalem|Defter')),
      task('tablo-ince', 'Program çizelgesi', 'Çizelgenin yalnızca ilk satırındaki üç hücreye gölgelendirme uygulayın.',
        'İlk satırdaki üç hücreyi seçin. Tablo Tasarımı → Gölgelendirme ile bir renk seçin.', program,
        d => d.table?.headShade && d.table.shaded === 3 && d.table.rows === 2 && d.table.headCells.map(x => x.text).join() === 'Oturum,Saat,Salon'),
      task('word-resim', 'Metni resmin çevresine sarma', 'Duyuruya bir resim ekleyin ve metin kaydırmayı <b>Kare</b> yapın.',
        'Ekle → Resimler. Resmi seçip Düzen Seçenekleri → Kare’ye tıklayın.', invitation,
        d => d.pics.some(p => p.wrap === 'kare')),
      task('simge-sekil', 'Yönlendirme levhası', `Bir şekil ekleyip içine <b>${hall}</b> yazın.`,
        'Ekle → Şekil menüsünden bir şekil seçin. Şeklin içindeki yazıyı değiştirin.', '<p>Etkinlik girişi</p><p><br></p>',
        (d, e, c) => [...word(c).page.querySelectorAll('.wd-shape')].some(s => lower(s.textContent) === lower(hall))),
      task('kelime-ilan', 'İlan başlığı', `İlanın üstüne <b>WordArt</b> kullanarak <b>${title}</b> yazın.`,
        'İlk boş satırda Ekle → WordArt ile bir biçim seçin. Örnek metnin yerine başlığı yazın.', '<p><br></p><p>Hepiniz davetlisiniz.</p>',
        d => d.wordArt.some(x => lower(x.text) === lower(title))),
      task('kelime-bulten', 'İki sütunlu bülten', 'Başlığı tek sütunda bırakın. Altındaki iki paragrafı <b>iki sütuna</b> ayırın.',
        'Yalnızca iki gövde paragrafını seçin. Düzen → Sütunlar → İki.', invitation,
        d => match(d, title)?.cols === 0 && [hall, 'Katılım'].every(s => d.blocks.some(b => b.text.startsWith(s) && b.cols === 2))),
      task('kelime-icindekiler', 'İçindekiler tablosu', 'Kayıt ve Program başlıkları hazır. Belgeye bu iki bölümü içeren otomatik içindekiler tablosu ekleyin.',
        'Başvurular → İçindekiler Tablosu düğmesini kullanın.', '<h1>Kayıt</h1><p>Danışmaya başvurun.</p><h1>Program</h1>' + program,
        d => d.toc?.map(x => x.text).join() === 'Kayıt,Program'),
      task('kelime-dipnot', 'Bilgilendirme notu', 'Duyuruya <b>Kimlik gereklidir.</b> metnini içeren bir dipnot ekleyin.',
        'Cümlenin sonuna tıklayın. Başvurular → Dipnot Ekle ile alttaki metni yazın.', invitation,
        d => d.footnotes.some(f => f.text.includes('Kimlik gereklidir.'))),
      task('kelime-izle', 'Editöre not', `Metindeki <b>${hall}</b> ifadesini seçip <b>Onay bekliyor</b> açıklamasını ekleyin.`,
        'Salon adını numarasıyla birlikte seçin. Gözden Geçir → Yeni Açıklama ile sağdaki balona yazın.', invitation,
        d => d.comments.some(x => x.anchor.trim() === hall && lower(x.text) === 'onay bekliyor')),
      task('mektup', 'Kişiye özel davet', `Belgeler’deki <b>${list}</b> alıcı listesini bağlayın. Mektuba <b>Ad</b> birleştirme alanını ekleyin.`,
        'Postalar → Alıcıları seç. Sayın kelimesinin sonuna tıklayıp Birleştirme alanı ekle → Ad seçin.',
        `<p>Sayın </p><p>${title} etkinliğine davetlisiniz.</p>`,
        d => d.merge?.list === list && d.merge.count === 2 && d.fields.includes('Ad'),
        c => put(c, 'docs', list, 'file', { cells: { A1: 'Ad', B1: 'Adres', A2: 'Ada Ak', B2: 'Gül Sokak', A3: 'Can Aksu', B3: 'Park Sokak' } })),
      task('sayfa-duzeni', 'Baskı düzeni', `Sayfayı yatay yapın. Üst bilgiye <b>${unit}</b> yazın. Sayfanın altına otomatik sayfa numarası ekleyin.`,
        'Düzen → Yatay. Ekle → Üst Bilgi. Metni yazıp belgeye dönün. Ekle → Sayfa Numarası.', invitation,
        d => d.layout.orient === 'yatay' && d.header === unit && d.pageNum),
      task('ozgecmis', 'Özgeçmiş şablonu', 'Yeni bir <b>Özgeçmiş (CV)</b> şablonu açın. Ad ve soyad yer tutucusunu <b>Ada Ak</b> ile değiştirin.',
        'Dosya → Yeni → Özgeçmiş (CV). İlk satırdaki köşeli parantezler dahil tüm adı seçip yazın.', '<p><br></p>',
        d => d.blocks[0]?.text === 'Ada Ak' && d.text.includes('Hakkımda') && d.text.includes('[Telefon]')),
      task('kelime-parola', 'Katılımcı listesini koruma', 'Belgeye bir açılış parolası tanımlayın. Yalnızca bu alıştırma için uydurduğunuz bir parola kullanın.',
        'Dosya → Bilgi → Belgeyi Koru → Parola ile Şifrele. Aynı değeri iki kez girin.', '<p>Katılımcılar</p><p>Ada Ak</p><p>Can Aksu</p>',
        (d, e) => e.type === 'doc-protect' && e.on && d.protected),
      task('belge-duzen', 'Düzenlenebilir kopya', `Hazır duyuruyu Belgeler’e <b>${file}.docx</b> adıyla kaydedin.`,
        'Ctrl + S ile Belgeler’i seçin ve dosya adını yazın.', invitation, output('doc-save', '.docx')),
      task('belge-gonder', 'Paylaşım kopyası', `Hazır duyuruyu Belgeler’e <b>${file}.pdf</b> olarak kaydedin.`,
        'Dosya → PDF olarak kaydet. Belgeler’i seçin.', invitation, output('doc-pdf', '.pdf')),
      task('belge-gonder', 'Duyuruyu gönderme', `E-posta benzetiminde <b>hoca@ornek.com</b> adresine <b>${title}</b> konulu bir ileti gönderin. Yalnızca Belgeler’deki <b>${file}.pdf</b> dosyasını ekleyin.`,
        'Yeni posta açın. Kime ve Konu alanlarını doldurup Dosya ekle ile PDF’yi seçin.', null,
        (_, e, c) => {
          if (e.type !== 'mail-send') return false;
          if (lower(e.to) === 'hoca@ornek.com' && lower(e.subject) === lower(title) && e.attachments.join() === file + '.pdf') return true;
          c.warn('Alıcı, konu ve PDF ekini kontrol ederek yeni bir ileti gönderin.');
          return false;
        }, c => { put(c, 'docs', file + '.pdf', 'file', { html: invitation, format: 'pdf' }); maxed(c, 'mail'); }),
      task('office-yoksa', 'Tarayıcıda duyuru', `Web üzerinde Word’de belgenin adını <b>${title}</b> yapın. Sayfaya <b>${hall}</b> yazın.`,
        'Üstte Belge 1 adını değiştirin. Ardından beyaz sayfaya salon bilgisini yazın.', null,
        (_, e) => e.type === 'office-document' && e.name.trim() === title && e.text.trim() === hall,
        c => maxed(c, 'browser', { url: 'office.com/word' })),
    ],
  };
}

export const TOPICS_10 = practical10().steps.map(s => s.review).join(' ');

// Dilekçeden sonra aynı başvuru için ek belge düzenlenir ve iki PDF birlikte teslim edilir.
const attachment = '<p>Arıza Bildirimi</p><p>Bakım ekibi için konum bilgisi</p><table class="wd-t"><tr><td>Sokak</td><td>Direk</td></tr><tr><td>Çınar</td><td>14</td></tr></table><p><br></p>';
const heading = d => d.blocks.some(b => b.text === 'Arıza Bildirimi' && b.bold && b.align === 'center');
const shaded = d => d.table?.headShade && d.table.rows === 2 && d.table.headCells.map(x => x.text).join() === 'Sokak,Direk';
const photo = d => d.pics.some(p => p.wrap === 'kare');
const numbered = d => d.header === 'Ek 1' && !!d.pageNum;
function edit(title, text, hint, test) {
  const check = c => !!word(c) && test(word(c).info());
  return { title, html: '<p>' + text + '</p>', hint, check, on: (e, c) => e.type.startsWith('doc-') && check(c) };
}
export const parkur10 = {
  ...dilekceParkur, title: 'Word parkuru · Dilekçe ve ekleri', minutes: 40,
  desc: 'Dilekçenizi yazın, arıza çizelgesini resimle tamamlayın ve iki PDF’yi aynı iletiye ekleyin. Her görev ayrı ölçülür.',
  steps: [
    ...dilekceParkur.steps.slice(0, -1),
    {
      ...edit('10. Dilekçenin eki', 'Arıza çizelgesi açıldı. <b>Arıza Bildirimi</b> başlığını kalın yapıp ortalayın.',
        'Başlığı seçip Ctrl + B ve Ctrl + E uygulayın.', heading),
      setup(c) { ready(c); maxed(c, 'word', { html: attachment }); },
    },
    edit('11. Konum çizelgesi', 'Sokak ve Direk hücrelerinin arka planını renklendirin.',
      'İlk satırı seçip Tablo Tasarımı → Gölgelendirme ile renk seçin.', shaded),
    edit('12. Örnek fotoğraf', 'Çizelgeye bir örnek resim ekleyip metin kaydırmayı <b>Kare</b> yapın.',
      'Tablonun altına tıklayın. Ekle → Resimler. Düzen Seçenekleri → Kare.', photo),
    edit('13. Eki numaralandırın', 'Üst bilgiye <b>Ek 1</b> yazın. Sayfa numarası ekleyin.',
      'Ekle sekmesinde Üst Bilgi ve Sayfa Numarası düğmelerini kullanın.', numbered),
    {
      title: '14. Eki PDF yapın', html: '<p>Biçimlendirilmiş çizelgeyi Belgeler’e <b>konum.pdf</b> olarak kaydedin.</p>',
      hint: 'Dosya → PDF olarak kaydet. Başlık, tablo, resim, üst bilgi ve sayfa numarası korunmalı.',
      on(e, c) {
        if (e.type !== 'doc-pdf') return false;
        const d = word(c)?.info();
        if (d && e.folder === 'docs' && lower(e.name) === 'konum.pdf' && [heading, shaded, photo, numbered].every(test => test(d))) return true;
        c.warn('Dosya adını, klasörü ve önceki dört görevin düzenlemelerini kontrol edip yeniden kaydedin.');
        return false;
      },
    },
    {
      title: '15. Başvuruyu gönderin',
      html: '<p>E-posta benzetiminde <b>hoca@ornek.com</b> adresine <b>Sokak lambası</b> konulu bir ileti gönderin. <b>dilekçe.pdf</b> ve <b>konum.pdf</b> dosyalarını birlikte ekleyin.</p>',
      hint: 'Yeni posta → Dosya ekle → Belgeler. Her iki PDF için de dosya ekleme işlemini yapın.',
      setup: c => maxed(c, 'mail'),
      on(e, c) {
        if (e.type !== 'mail-send') return false;
        const names = e.attachments.map(lower);
        if (lower(e.to) === 'hoca@ornek.com' && lower(e.subject) === 'sokak lambası' && names.length === 2 &&
          names.includes('dilekçe.pdf') && names.includes('konum.pdf')) return true;
        c.warn('Alıcı, konu ve iki PDF ekini kontrol edip yeni bir ileti gönderin.');
        return false;
      },
    },
    { final: true, title: 'Word parkuru tamamlandı', html: '<p>Dilekçe, çizelge ve teslim görevlerinin sürelerini karşılaştırın.</p>' },
  ],
};
