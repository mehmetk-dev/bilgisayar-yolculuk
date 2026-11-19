import { K as key, desktopReady, maxed } from './common.js';
import { KURS_BASVURU as K, BASVURU_ALANLARI, BASVURU_BASLIK, basvuruBelgesiDolu } from '../apps/siteler-basvuru.js';

const sablon = {
  html: `<h1>${BASVURU_BASLIK}</h1>` +
    BASVURU_ALANLARI.map(([alan]) => `<p>${alan}: [yazınız]</p>`).join(''),
};

const kayit = (c, ad) => c.d.fs.find('docs', ad)?.content;
const word = (c) => c.d.find('word')?.api?.info();
function wordDosyasi(c, ad) {
  const belge = word(c);
  return belge?.folder === 'docs' && belge.fileName?.toLocaleLowerCase('tr') === ad;
}
const formDolu = (c) => basvuruBelgesiDolu(kayit(c, K.docx));
function pdfHazir(c) {
  const pdf = kayit(c, K.pdf);
  return pdf?.format === 'pdf' && basvuruBelgesiDolu(pdf);
}
const portal = (c) => c.d.webState?.[K.host];
const url = (c) => c.d.find('browser')?.api?.url;
const duyuruAcik = (c) => url(c) === K.host + K.duyuru;
const formAcik = (c) => url(c) === K.host + K.form;
const onayAcik = (c) => url(c) === K.host + K.onay && !!portal(c)?.basvuru;
const portalOlayi = (ev, type) => ev.type === type && ev.host === K.host;

function tarayiciyiOneAl(c) {
  maxed(c, 'browser', c.d.find('browser') ? undefined : { url: K.host });
}

function sablonuKoru(ev, c) {
  if (ev.type !== 'doc-save' || ev.folder !== 'docs' || ev.name.toLocaleLowerCase('tr') !== K.sablon) return false;
  c.d.fs.write('docs', K.sablon, sablon);
  c.warn('Şablonu eski hâline döndürdük. Word’de Dosya → Farklı Kaydet ile <b>kurs başvurusu.docx</b> adlı kopyayı oluşturun.');
  return true;
}

function ciktiDogrula(ev, c, ad) {
  if (ev.folder !== 'docs' || ev.name.toLocaleLowerCase('tr') !== ad) {
    c.warn(`Kaydetme penceresinde <b>Belgeler</b> klasörünü seçin ve dosya adını <b>${ad}</b> yapın.`);
    return false;
  }
  return true;
}

export const basvuru = {
  id: 'ornek-kurs-basvurusu', icon: '📋', title: 'Bir kursa başvurun', minutes: 15, stage: 'desktop',
  restartOnResume: true,
  desc: 'Bir kurs duyurusu bulun, Word şablonunu doldurup PDF yükleyin ve başvuru onayını doğrulayın.',
  summary: [
    ['Duyuru', 'Kursun saatini ve istenen dosyanın adını okuyun.'],
    ['Farklı Kaydet', 'Hazır şablondan bir Word kopyası oluşturun. Düzenlemeleri kopyaya kaydedin.'],
    ['PDF', 'Başvuruda istenen ad ve klasörü kullanın. Dosya seçerken .pdf uzantısını kontrol edin.'],
    ['Onay', 'Gönderdikten sonra onay numarasını bulun ve doğrulayın.'],
  ],
  setup: (c) => {
    desktopReady(c);
    c.d.fs.write('docs', K.sablon, sablon);
  },
  steps: [
    {
      title: 'Kurs duyurusunu bulun',
      html: '<p><b>Temel Bilgisayar Kursu</b> duyurusunu açın. Hangi saat grubuna başvuracağımızı ve istenen belgeyi okuyun.</p><p>Bu çevrimdışı alıştırmada <b>Deniz Örnek</b> adlı hayalî bir kişi için başvuru hazırlayacağız. Kendi bilgilerinizi yazmayın.</p>',
      hint: 'Örnek Kurs Merkezi’nde “Kurs duyuruları” başlığının altındaki bağlantıya tıklayın.',
      setup: tarayiciyiOneAl,
      check: duyuruAcik,
      on: (ev, c) => ev.type.startsWith('web-') && duyuruAcik(c),
      done: 'Sabah grubu 10.00’da başlıyor. Başvuruda doldurulmuş PDF isteniyor.',
    },
    {
      title: 'Hazır şablonu Word’de açın',
      html: `<p>Görev çubuğundan <b>Dosya Gezgini</b>’ni açın. <b>Belgeler</b> klasöründeki <b>${K.sablon}</b> dosyasını açın.</p>`,
      hint: 'Dosya Gezgini’nde soldaki Belgeler’e tıklayın. Dosyayı seçip Enter’a basın veya dosyaya çift tıklayın.',
      check: (c) => wordDosyasi(c, K.sablon),
      on: (ev, c) => (ev.type === 'doc-open' || (ev.type === 'app-open' && ev.app === 'word')) && wordDosyasi(c, K.sablon),
    },
    {
      title: 'Şablonu farklı adla kaydedin',
      html: `<p>Word’de <b>Dosya → Farklı Kaydet</b> ile şablonun bir kopyasını çıkarın. Kopyayı <b>Belgeler</b> klasörüne <b>${K.docx}</b> adıyla kaydedin.</p>`,
      hint: 'Kaydetme penceresinde “Dosya adı” kutusundaki eski adı silip yeni adı yazın. Solda Belgeler’in seçili olduğuna bakın.',
      setup: (c) => { if (c.d.find('word')) maxed(c, 'word'); },
      check: (c) => wordDosyasi(c, K.docx) && !!kayit(c, K.docx),
      on: (ev, c) => {
        if (sablonuKoru(ev, c) || ev.type !== 'doc-save') return false;
        return ciktiDogrula(ev, c, K.docx);
      },
      done: 'Şablonun düzenini taşıyan bir Word kopyanız var. Bilgileri bu kopyaya yazın.',
    },
    {
      title: 'Üç alanı doldurun ve kaydedin',
      html: `<p>Her satırdaki <b>[yazınız]</b> yerine aşağıdaki örnek bilgiyi yazın. Başlığı ve alan adlarını bırakın.</p>
        <ul>${BASVURU_ALANLARI.map(([alan, deger]) => `<li>${alan}: <b>${deger}</b></li>`).join('')}</ul>
        <p>Üçünü de doldurduktan sonra ${key('Ctrl', 'S')} ile Word kopyasını kaydedin.</p>`,
      hint: 'Bir satırdaki [yazınız] bölümünü köşeli parantezleriyle birlikte fareyle seçin. Yeni bilgiyi yazınca seçili bölüm değişir.',
      check: formDolu,
      on: (ev, c) => {
        if (sablonuKoru(ev, c) || ev.type !== 'doc-save' || !ciktiDogrula(ev, c, K.docx)) return false;
        if (formDolu(c)) return true;
        c.warn('Üç satırı örnekle karşılaştırın. Başlığı ve alan adlarını koruyun, [yazınız] yerlerini doldurup tekrar kaydedin.');
        return false;
      },
    },
    {
      title: 'Doldurulmuş belgeyi PDF yapın',
      html: `<p><b>Dosya → PDF olarak kaydet</b> yolunu kullanın. Dosyayı <b>Belgeler</b> klasörüne <b>${K.pdf}</b> adıyla kaydedin.</p>`,
      hint: 'Kaydetmeden önce dosya adında .pdf yazdığını ve solda Belgeler’in seçili olduğunu kontrol edin.',
      check: (c) => formDolu(c) && pdfHazir(c),
      on: (ev, c) => {
        if (sablonuKoru(ev, c) || ev.type !== 'doc-pdf' || !ciktiDogrula(ev, c, K.pdf)) return false;
        if (wordDosyasi(c, K.docx) && formDolu(c) && pdfHazir(c)) return true;
        c.warn('Belgeler’deki doldurulmuş <b>kurs başvurusu.docx</b> dosyasını açın ve PDF’yi bu Word kopyasından oluşturun.');
        return false;
      },
    },
    {
      title: 'Başvuru sayfasına geçin',
      html: '<p>Görev çubuğundaki <b>İnternet</b> düğmesiyle kurs duyurusuna dönün. Duyuruda <b>Başvuru sayfasına geç</b> bağlantısına tıklayın.</p>',
      hint: `Tarayıcıyı kapattıysanız adres çubuğuna <b>${K.host}</b> yazıp Enter’a basın ve duyuruyu yeniden açın.`,
      check: (c) => formAcik(c) || onayAcik(c),
      on: (ev, c) => ev.type.startsWith('web-') && (formAcik(c) || onayAcik(c)),
    },
    {
      title: 'Doğru dosyayı seçip yükleyin',
      html: `<p><b>Dosya seç ve yükle</b> düğmesine tıklayın. <b>Belgeler</b> klasöründen <b>${K.pdf}</b> dosyasını seçip <b>Aç</b>’a tıklayın.</p>`,
      hint: 'İki dosyanın adı birbirine benzer. Word dosyası .docx, göndereceğiniz dosya .pdf ile biter. Sayfa bir hata gösterirse aynı düğmeyle tekrar seçin.',
      check: (c) => !!(portal(c)?.secim || portal(c)?.basvuru),
      on: (ev, c) => {
        if (!portalOlayi(ev, 'basvuru-yukle')) return false;
        if (!ev.ok) c.warn(ev.error);
        return ev.ok;
      },
      done: 'PDF yüklendi. Başvuruyu göndermeden önce ekrandaki dosya adını okuyun.',
    },
    {
      title: 'Başvuruyu gönderin',
      html: `<p>Yüklenen dosya adının <b>${K.pdf}</b> olduğunu kontrol edin. <b>Başvuruyu gönder</b> düğmesine tıklayın.</p>`,
      hint: 'Sayfadan ayrıldıysanız yeniden başvuru sayfasına gidin. Dosya görünmüyorsa yüklemeyi tekrarlayın.',
      check: onayAcik,
      on: (ev, c) => {
        if (ev.type.startsWith('web-') && onayAcik(c)) return true;
        if (!portalOlayi(ev, 'basvuru-gonder')) return false;
        if (!ev.ok) c.warn(ev.error);
        return ev.ok && onayAcik(c);
      },
    },
    {
      title: 'Onay numarasını doğrulayın',
      html: '<p><b>Başvurunuz alındı</b> ekranındaki onay numarasını okuyun. Aynı numarayı kutuya yazıp <b>Numarayı doğrula</b> düğmesine tıklayın.</p>',
      hint: 'Numarada harfler, kısa çizgi ve rakamlar var. Başvuru sayfasına geri döndüyseniz “Başvuru onayını görüntüle” bağlantısıyla onayı açın.',
      check: (c) => onayAcik(c) && !!portal(c)?.dogrulandi,
      on: (ev, c) => {
        if (!portalOlayi(ev, 'basvuru-dogrula')) return false;
        if (!ev.ok) c.warn('Sayfadaki numarayı kutuya harfleri, kısa çizgiyi ve rakamlarıyla birlikte yazın.');
        return ev.ok;
      },
    },
    {
      final: true, title: 'Başvuru tamamlandı',
      html: '<p>Örnek kurs başvurunuzun PDF’sini yüklediniz ve onay numarasını doğruladınız. Word kopyanız daha sonra düzenleyebilmeniz için Belgeler klasöründe duruyor.</p>',
    },
  ],
};
