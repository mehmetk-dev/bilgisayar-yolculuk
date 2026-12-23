import { gunlukParkur as original } from './parkurlar.js';
import { desktopReady, maxed, put } from './common.js';
import { advancedSearch } from './ileri-atolyeler.js';
import { ingilizce } from './ingilizce.js';
import { videoHz } from './videohz.js';
import { FATURA } from './gunluk2.js';
import { SEARCH_HOST, siteName } from '../apps/sites.js';
import { HARITA_HOST } from '../apps/siteler-harita.js';
import { WA_HOST } from '../apps/siteler-mesaj.js';
import { KURS_BASVURU as K, BASVURU_BASLIK, BASVURU_ALANLARI } from '../apps/siteler-basvuru.js';

const invoice = 'elektrik faturası.pdf';
const photo = 'benim fotoğrafım.jpg';
const weather = 'www.hava-durumu.com.tr';
const youtube = 'www.youtube.com';
const lower = s => String(s ?? '').trim().toLocaleLowerCase('tr');
const task = (review, title, text, hint, setup, on) =>
  ({ review, title, html: '<p>' + text + '</p>', hint, setup, on });
const open = (app, args) => c => {
  c.d.closeAll();
  maxed(c, app, args(c));
};
const web = url => open('browser', () => ({ url }));
const documentWindow = (app, folder, name) => open(app, c => ({ node: c.d.fs.find(folder, name).id }));

export function practical13(seed = 0) {
  const number = 10 + seed % 80;
  const note = 'Gezi ' + number;
  const width = seed % 2 ? 1000 : 800;
  const speed = seed % 2 ? 0.5 : 0.75;
  const form = 'katılım formu.pdf';
  const saved = 'katılım ' + number + '.pdf';
  const application = '<h1>' + BASVURU_BASLIK + '</h1>' + BASVURU_ALANLARI.map(([key, value]) => '<p>' + key + ': ' + value + '</p>').join('');
  return {
    name: 'Arama, medya, belge ve çevrim içi başvuru', stage: 'desktop',
    setup(c) {
      desktopReady(c);
      put(c, 'desktop', invoice, 'file', { pages: FATURA });
      put(c, 'pictures', photo, 'file', { emoji: '🧓', bg: ['#bbdefb', '#c8e6c9'], w: 4000, h: 3000 });
      put(c, 'desktop', form, 'file', { pages: ['<h3>Gezi katılım formu</h3><p>Ad Soyad ...................................</p>'] });
      put(c, 'docs', K.pdf, 'file', { format: 'pdf', html: application, pages: [application] });
    },
    steps: [
      { ...advancedSearch.steps[1 + seed % 2], review: advancedSearch.id,
        html: '<p>İstenen ifadeyi aynen arayan, tek alan adıyla ve PDF dosyalarıyla sınırlı bir sorgu yazın.</p>' },
      task('sorun-ara', 'Ses sorunu için destek bulun',
        'Windows 11’de ses gelmiyor. İşletim sistemi ve sorunu birlikte aratın. Sonuçlardan Microsoft’un ilgili destek sayfasını açın.',
        '“Windows 11 ses gelmiyor” araması yapın. Sponsorlu sonuçları geçin, support.microsoft.com adresini bulun.',
        web(SEARCH_HOST), (e, c) => {
          if (e.type === 'web-search') c.s.sound = /windows/i.test(e.q) && /11/.test(e.q) && /ses/i.test(e.q);
          if (e.type === 'web-ad') c.warn('Bu sonuç bir reklam. Geri dönüp Microsoft Desteği bağlantısını bulun.');
          return !!c.s.sound && e.type === 'web-nav' && e.via === 'link' && e.host === 'support.microsoft.com' && e.path === '/ses';
        }),
      { ...ingilizce.steps[5], review: ingilizce.id, title: 'İngilizce bildirim isteği', hint: 'Allow izin verir. Block engeller.' },
      task('gunluk-web', 'Gezi fotoğrafını indirin',
        'Ücretsiz fotoğraflar sitesinden <b>Kapadokya balonları</b> fotoğrafını bilgisayara indirin.',
        'Fotoğrafın altındaki İndir düğmesini kullanın. Dosya İndirilenler’e kaydolur.',
        web('www.ucretsiz-fotograflar.com.tr'),
        (e, c) => e.type === 'download' && lower(e.name) === 'kapadokya.jpg' && c.d.fs.find('downloads', e.name)?.id === e.id),
      task('tarayici', 'Tarayıcıya uzantı ekleyin',
        'Chrome Web Mağazası’ndan <b>Yapışkan Not</b> uzantısını kurun.',
        'Adres çubuğunun sağındaki yapboz simgesi → Chrome Web Mağazası → Yapışkan Not → Chrome’a ekle → Uzantı ekle.',
        c => { c.d.settings.ext.note = false; web(SEARCH_HOST)(c); },
        (e, c) => e.type === 'ext-add' && e.id === 'note' && !!c.d.settings.ext.note),
      task('tarayici-not', 'Hava durumu sayfasına not bırakın',
        'Hava Durumu sitesine Yapışkan Not ile <b>' + note + '</b> yazıp kaydedin.',
        'Adres çubuğunun yanındaki not simgesini açın. Metni yazıp Notu kaydet’e basın.',
        c => { c.d.settings.ext.note = true; web(weather)(c); },
        e => e.type === 'ext-note' && e.url === weather && lower(e.text) === lower(note)),
      task('cerezler', 'İzleme çerezlerini sınırlandırın',
        'Tarayıcıda üçüncü taraf çerezlerini engelleyin.',
        '⋮ → Ayarlar → Çerezler ve site verilerini gör → Üçüncü taraf çerezlerini engelle.',
        c => { c.d.settings.blockThird = false; web(weather)(c); },
        (e, c) => e.type === 'cookie-block-third' && e.on && c.d.settings.blockThird),
      task('video-gazete', 'Tarifi yavaşlatın',
        'Çay videosunda altyazıyı açın ve oynatma hızını <b>' + String(speed).replace('.', ',') + '×</b> yapın.',
        'Gerekirse reklamı atlayın. CC ile altyazıyı, dişli simgesinden oynatma hızını ayarlayın.',
        web(youtube + '/izle/cay'), (e, c) => {
          if (!['iz-speed', 'iz-cc'].includes(e.type) || c.d.find('browser')?.api.url !== youtube + '/izle/cay') return false;
          const player = c.d.webState?.[siteName(youtube)];
          return !!player?.cc && player.speed === speed;
        }),
      { ...videoHz.steps[4], review: videoHz.id, title: 'Ekranın yenileme hızını karşılaştırın',
        html: '<p>Hareketi <b>5 Hz</b>, <b>60 Hz</b> ve seçeceğiniz bir başka hızda karşılaştırın.</p>',
        hint: 'Üç ayrı hız düğmesine basın. Düşük hızda nesnenin hareketindeki sıçramalara bakın.' },
      task('telefon', 'Kameradan bilgisayara kopyalayın',
        'Bağlı telefonu dosya aktarımına açın. Kamera klasöründeki bir <b>IMG_</b> fotoğrafını aslı telefonda kalacak şekilde <b>Resimler</b> klasörüne kopyalayın.',
        'Telefon bildiriminden Dosya aktarımı’nı seçin. Dosya Gezgini → Telefonum → Dahili depolama → DCIM → Kamera. Ctrl + C, ardından Resimler’de Ctrl + V.',
        c => { c.d.closeAll(); c.d.plugPhone(); }, (e, c) => {
          if (!['file-paste', 'drop'].includes(e.type) || e.to !== 'pictures' || !/^IMG_/.test(e.name)) return false;
          const fs = c.d.fs;
          const storage = fs.find('phone', 'Dahili depolama');
          const dcim = storage && fs.find(storage.id, 'DCIM');
          const camera = dcim && fs.find(dcim.id, 'Kamera');
          return !!camera && !!fs.find(camera.id, e.name) && !!fs.find('pictures', e.name);
        }),
      task('foto-boyut', 'Fotoğrafı orantılı küçültün',
        'Paint’te açık fotoğrafı oranını koruyarak <b>' + width + ' piksel</b> genişliğe getirin.',
        'Yeniden boyutlandır → Piksel → En boy oranını koru. Yatay değeri değiştirip Tamam’a basın.',
        c => { c.d.unplugPhone(); documentWindow('paint', 'pictures', photo)(c); },
        e => e.type === 'paint-resize' && e.keep && e.w === width && e.h === width * 3 / 4),
      task('pdf-calis', 'Faturadan tek sayfa çıkarın',
        'Elektrik faturasında <b>son ödeme tarihinin</b> bulunduğu sayfayı bulun. Yalnız o sayfayı yazdırın.',
        'Ctrl + F ile “son ödeme” arayın. Yazdır penceresinde yalnızca 2. sayfayı seçin.',
        documentWindow('pdf', 'desktop', invoice),
        e => e.type === 'pdf-print' && e.name === invoice && e.from === 2 && e.pagesPrinted === 1),
      task('pdf-duzenle', 'Katılım formunu doldurup kaydedin',
        'PDF’ye örnek ad olarak <b>Deniz Örnek</b> yazın. Dolu kopyayı <b>Belgeler</b> klasörüne <b>' + saved + '</b> adıyla kaydedin.',
        'Metin ekleme aracını seçin, ad satırına tıklayıp adı tek kutuya yazın. Kaydet ile klasörü ve yeni adı belirleyin.',
        documentWindow('pdf', 'desktop', form), (e, c) => {
          if (e.type !== 'pdf-save' || e.folder !== 'docs' || lower(e.name) !== saved) return false;
          const pdf = c.d.fs.find(e.folder, e.name)?.content;
          return pdf?.pages?.[0] === c.d.fs.find('desktop', form).content.pages[0]
            && pdf.annots?.some(a => a.t === 'text' && lower(a.text) === 'deniz örnek');
        }),
      task('telefon-tarama', 'Taranmış belgeyi alın',
        'Mesajlaş Web’e bağlanın. <b>Kendime mesaj</b> sohbetinden <b>tarama.pdf</b> dosyasını indirin.',
        'Telefonla karekodu okut → Kendime mesaj → tarama.pdf üzerindeki indirme düğmesi.',
        web(WA_HOST), (e, c) => e.type === 'wa-download' && e.name === 'tarama.pdf' && !!c.d.fs.find('downloads', e.name)),
      task('mesajlas-web', 'Belge gönderip oturumu kapatın',
        'Mesajlaş Web’de gerekirse yeniden bağlanın. Ahmet’e masaüstündeki <b>' + invoice + '</b> dosyasını gönderin ve bu bilgisayardaki oturumu kapatın.',
        'Ahmet → ataç → belge → Masaüstü → faturayı seçin. Gönderimden sonra sohbet listesinin üstündeki ⋮ menüsünden çıkış yapın.',
        web(WA_HOST), (e, c) => {
          if (e.type === 'wa-send-doc') c.s.sent = e.toId === 'ahmet' && e.name === invoice;
          if (e.type !== 'wa-logout') return false;
          if (c.s.sent && c.d.webState?.[siteName(WA_HOST)]?.linked === false) return true;
          c.warn('Tekrar bağlanın. Faturayı Ahmet’e gönderip çıkış yapın.');
          return false;
        }),
      task('harita', 'Toplu taşıma rotası bulun',
        'Haritalar’da evinizden <b>Kültür Merkezi</b>’ne otobüsle yol tarifi alın.',
        'Kültür Merkezi’ni arayın → Yol tarifi → Konumunuz → Toplu taşıma → Yol tarifi al.',
        web(HARITA_HOST), e => e.type === 'map-route' && e.to === 'kultur' && e.mode === 'bus' && e.min > 0),
      task('ornek-kurs-basvurusu', 'Kurs başvurusunu doğrulayın',
        'Örnek kurs başvuru sayfasında <b>Belgeler</b> klasöründeki hazır <b>' + K.pdf + '</b> dosyasını yükleyip gönderin. Onay numarasını doğrulayın.',
        'Dosya seç ve yükle → Belgeler → kurs başvurusu.pdf → Başvuruyu gönder. Onay ekranındaki numarayı kısa çizgisiyle yazıp doğrulayın.',
        web(K.host + K.form), (e, c) => e.type === 'basvuru-dogrula' && e.host === K.host && e.ok && !!c.d.webState?.[K.host]?.dogrulandi),
    ],
  };
}

export const TOPICS_13 = practical13().steps.map(s => s.review).join(' ');

const [, directions, , , , , connect, , logout] = original.steps;
const practice = practical13(5);
const exercise = id => practice.steps.find(step => step.review === id);
const route = [
  directions,
  task('gunluk-web', 'Yol tarifini yakalayın',
    'Otobüsle yol tarifi ekrandayken ekran görüntüsünü panoya alın.',
    'Harita açıkken PrtSc veya Windows + Shift + S kullanın. Tarayıcının ekran yakalama aracını da kullanabilirsiniz.',
    undefined, (e, c) => {
      if (!['printscreen', 'snip', 'web-capture'].includes(e.type) || !c.d.imageClip) return false;
      const dir = c.d.webState?.[siteName(HARITA_HOST)]?.dir;
      if (!c.d.find('browser')?.api.url.startsWith(HARITA_HOST) || !dir?.ok || dir.to !== 'kultur' || dir.mode !== 'bus') return false;
      c.L.routeImage = c.d.imageClip;
      return true;
    }),
  task('gunluk-web', 'Tarifi Paint ile saklayın',
    'Panodaki görüntüyü Paint’e yapıştırın. Resimler’de <b>yol tarifi.png</b> olarak kaydedin.',
    'Başlat → Paint → Ctrl + V → Ctrl + S → Resimler → yol tarifi. Dosya türü PNG olmalı.',
    undefined, (e, c) => e.type === 'save' && !!e.pastedSource && e.pastedSource === c.L.routeImage
      && e.folder === 'pictures' && lower(e.name) === 'yol tarifi.png' && !!c.d.fs.find(e.folder, e.name)),
  task('pdf-calis', 'Ödeme tarihini arayın',
    'Masaüstündeki <b>elektrik faturası.pdf</b> belgesini açıp <b>ödeme</b> sözcüğünü arayın.',
    'PDF Okuyucu’da Ctrl + F → ödeme → Enter.',
    undefined, e => e.type === 'pdf-find' && e.name === invoice && lower(e.q) === 'ödeme' && e.found > 0),
  { ...exercise('pdf-calis'), setup: undefined },
  connect,
  { ...exercise('telefon-tarama'), setup: undefined, html: '<p>Kendime mesaj sohbetindeki <b>tarama.pdf</b> belgesini bilgisayara indirin.</p>' },
  task('mesajlas-web', 'Yol tarifini paylaşın',
    'Mesajlaş Web’de <b>Ahmet</b> sohbetine Resimler’deki <b>yol tarifi.png</b> dosyasını gönderin.',
    'Ahmet → ataç → Resimler → yol tarifi.png → Aç.',
    undefined, e => e.type === 'wa-send-doc' && e.toId === 'ahmet' && lower(e.name) === 'yol tarifi.png'),
  task('mesajlas-web', 'Faturayı gönderin',
    'Ahmet’e masaüstündeki <b>elektrik faturası.pdf</b> belgesini gönderin.',
    'Ahmet sohbetinde ataç → Masaüstü → elektrik faturası.pdf.',
    undefined, e => e.type === 'wa-send-doc' && e.toId === 'ahmet' && e.name === invoice),
  logout,
  exercise('tarayici'),
  exercise('tarayici-not'),
  exercise('cerezler'),
  exercise('pdf-duzenle'),
  exercise('ornek-kurs-basvurusu'),
];
export const gunlukParkur = {
  ...original, minutes: 35, restartOnResume: true, progressVersion: 2, setup: practice.setup,
  desc: 'Haritadaki rotayı Paint ile kaydedin, faturadan tek sayfa çıkarın, belgeleri gönderin ve kursa başvurun. Her görevin süresi ölçülür.',
  steps: [original.steps[0],
    ...route.map((s, i) => ({ ...s, title: (i + 1) + '. ' + s.title.replace(/^\d+\. /, '') })),
    original.steps.at(-1)],
};
