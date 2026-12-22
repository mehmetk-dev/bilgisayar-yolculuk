// 8. hafta uygulama sınavı: internet, tarayıcılar, adres okuma, arama motorları, dijital eğitim,
// tuzaklar, program kurma/kaldırma, yazıcı ve sürücüler, internet hız testi, modem Wi-Fi şifresi, sistem ve OS kurulumu.
import { desktopReady, maxed } from './common.js';
import { SEARCH_HOST, MEB_KURS } from '../apps/sites.js';
import { BELEDIYE_HOST } from '../apps/siteler-belge.js';
import { HIZ_HOST, MODEM_HOST, MODEM_ETIKET } from '../apps/siteler-ag.js';

const lower = (s) => String(s ?? '').trim().toLocaleLowerCase('tr');
const brOpen = (c, url) => maxed(c, 'browser', url ? { url } : {});
const ensureExe = (c) => {
  if (!c.d.fs.find('downloads', 'ResimGosterici_Kurulum.exe')) {
    c.d.fs.write('downloads', 'ResimGosterici_Kurulum.exe', { setup: 'viewer' });
  }
};

export const TOPICS_8 = [
  'arama-motorlari',
  'tarayicilar',
  'adres',
  'dijital-egitim',
  'tuzaklar',
  'kurulum',
  'kurulum',
  'yazici',
  'yazici',
  'internet-kesildi',
  'modem-wifi-sifre',
  'isletim-sistemleri',
  'oskurulum',
].join(' ');

export function practical8(seed = 0) {
  const pick = (...options) => options[seed % options.length];
  const searchTask = pick(
    {
      q: 'e-devlet',
      host: 'www.turkiye.gov.tr',
      label: 'e-Devlet Kapısı (www.turkiye.gov.tr)',
      adNote: 'Sponsorlu yazan turkiye-gov-giris.com reklamını atlayın.',
    },
    {
      q: 'resim gösterici program indir',
      host: 'www.program-indir.com.tr',
      label: 'Resim Gösterici: Ücretsiz İndir (www.program-indir.com.tr)',
      adNote: 'Sponsorlu yazan super-hizlandirici.xyz reklamını atlayın.',
    },
    {
      q: 'yazıcı sürücü indir',
      host: 'www.yazici-destek.com.tr',
      label: 'Renkli Yazıcı R-200 Sürücüleri (www.yazici-destek.com.tr)',
      adNote: 'Sponsorlu yazan super-hizlandirici.xyz reklamını atlayın.',
    },
  );
  const bmSite = pick(
    { host: BELEDIYE_HOST, label: 'Örnek Belediyesi' },
    { host: 'www.hava-durumu.com.tr', label: 'Hava Durumu' },
    { host: 'www.gunun-haberleri.com.tr', label: 'Günün Haberleri' },
  );
  const form = pick('su abonelik başvuru formu', 'çevre temizlik talep formu');
  const sampleWifi = pick('Bahar-Yeli-47', 'Deniz-Kiyi-83', 'Cinar-Park-62');

  return {
    name: 'İnternet, program kurma, yazıcı ve sistem yönetimi',
    stage: 'desktop',
    setup(c) {
      desktopReady(c);
      c.d.settings.netSim = false;
      c.d.settings.noInternet = false;
      c.d.settings.unknownDevice = true;
      c.d.settings.dm = { gone: [], off: [] };
    },
    steps: [
      {
        title: 'Reklamsız doğru sonucu açma',
        review: 'arama-motorlari',
        html: `<p>Tarayıcıda <b>${searchTask.q}</b> araması yapın. En üstteki <b>“Sponsorlu · Reklam”</b> sonucuna tıklamadan, gerçek <b>${searchTask.label}</b> sonucunu açın.</p>`,
        hint: `Google arama kutusuna “${searchTask.q}” yazıp Enter’a basın. ${searchTask.adNote}`,
        setup(c) {
          desktopReady(c);
          const w = brOpen(c, SEARCH_HOST);
          if (w.api.url !== SEARCH_HOST) w.api.go(SEARCH_HOST, 'home');
        },
        on(ev, c) {
          if (ev.type === 'web-ad') {
            c.warn('Bu bir <b>Sponsorlu reklam</b>dı! Geri dönüp adresi kontrol ederek gerçek sonucu seçin.');
            return false;
          }
          if (ev.type === 'web-search') c.s.searched = true;
          return ev.type === 'web-nav' && ev.host === searchTask.host && ev.via === 'link';
        },
      },
      {
        title: 'Yeni sekme ve yer işareti ekleme',
        review: 'tarayicilar',
        html: `<p>Tarayıcıda <b>＋</b> ile <b>yeni bir sekme</b> açın, adres çubuğundan <b>${bmSite.host}</b> (${bmSite.label}) sayfasına gidin ve bu sayfayı <b>☆ yıldız</b> ile yer işaretlerine ekleyin.</p>`,
        hint: `Üstteki ＋ düğmesine (veya Ctrl + T) basın, adres çubuğuna ${bmSite.host} yazıp Enter’a basın, ardından adres çubuğunun sağındaki ☆ yıldız simgesine (veya Ctrl + D) tıklayın.`,
        setup(c) {
          desktopReady(c);
          const w = brOpen(c);
          c.d.bookmarks = (c.d.bookmarks || []).filter((b) => !b.url.includes(bmSite.host));
          w.api.refresh?.();
          c.s.initTabs = w.api.tabs;
        },
        on(ev, c) {
          if (ev.type === 'web-tab-new') c.s.newTab = true;
          if (ev.type === 'web-nav' && ev.error) {
            c.warn('Adres bulunamadı; harfleri ve noktaları kontrol edip yeniden deneyin.');
            return false;
          }
          if (ev.type === 'web-bookmark' && !ev.removed && ev.url.includes(bmSite.host)) {
            if (c.s.newTab || (c.d.find('browser')?.api.tabs || 0) > (c.s.initTabs || 0)) return true;
            c.warn('Sayfayı yer işaretlerine eklediniz ancak önce ＋ ile yeni bir sekme açmanız gerekiyordu. Yeni sekme açıp sayfayı orada açın ve yıldızlayın.');
          }
          return false;
        },
      },
      {
        title: 'Adres kontrolü ve belediyeden form indirme',
        review: 'adres',
        html: `<p>Adres çubuğuna <b>${BELEDIYE_HOST}</b> yazıp Örnek Belediyesi sayfasını açın. Adres çubuğunun solundaki <b>🔒 kilit</b> simgesine tıklayarak alan adını doğrulayın, ardından <b>Form ve Dilekçeler</b> bölümünden <b>${form}</b> dosyasını PDF olarak indirin.</p>`,
        hint: `Önce ${BELEDIYE_HOST} adresine gidin; 🔒 kilide tıklayıp site bilgilerini görün, sonra Form ve Dilekçeler → ${form} yanındaki PDF indir düğmesine tıklayın.`,
        setup(c) {
          desktopReady(c);
          brOpen(c);
        },
        on(ev, c) {
          if (ev.type === 'web-nav' && ev.error) {
            c.warn('Belediye adresi yanlış yazıldı. Doğru adres: ' + BELEDIYE_HOST);
            return false;
          }
          if (ev.type === 'web-siteinfo' && ev.host === BELEDIYE_HOST && ev.secure) {
            c.s.checked = true;
            if (!c.s.downloaded) c.note('Alan adı doğrulandı (.bel.tr). Şimdi Form ve Dilekçeler bölümünden istenen PDF formunu indirin.');
          }
          if (ev.type === 'download' && lower(ev.name) === form + '.pdf') {
            c.s.downloaded = true;
            if (!c.s.checked) c.note('PDF formu indirildi. Şimdi adres çubuğunun solundaki 🔒 kilit simgesine tıklayarak site bilgilerini kontrol edin.');
          }
          return !!(c.s.checked && c.s.downloaded);
        },
      },
      {
        title: 'Dijital eğitim duyurusu ve ders notu indirme',
        review: 'dijital-egitim',
        html: `<p>Millî Eğitim Bakanlığı’nın resmî sitesine (<b>${MEB_KURS.host}</b>) gidin, <b>Bilgisayar İşletmenliği Kurs Duyurusu</b> sayfasını açın ve <b>Başlangıç notunu indir (PDF)</b> düğmesiyle ders notunu indirin.</p>`,
        hint: `Adres çubuğuna ${MEB_KURS.host} yazıp Enter’a basın (veya Google’da “kurs” aratın). Duyuruyu açıp “Başlangıç notunu indir (PDF)” düğmesine tıklayın.`,
        setup(c) {
          desktopReady(c);
          brOpen(c);
        },
        on(ev, c) {
          if (ev.type === 'web-nav' && ev.error) {
            c.warn('Adres bulunamadı. Doğru adres: ' + MEB_KURS.host);
            return false;
          }
          return ev.type === 'download' && lower(ev.name) === lower(MEB_KURS.file);
        },
      },
      {
        title: 'Tuzaklara düşmeden güvenli program indirme',
        review: 'tuzaklar',
        html: '<p><b>www.program-indir.com.tr</b> adresinde <b>Resim Gösterici</b> sayfasını açın. Büyük renkli <b>HEMEN İNDİR</b> ya da <b>3 sorun bulundu</b> reklam düğmelerine tıklamadan, program kartındaki gerçek indirme bağlantısıyla kurulum dosyasını indirin.</p>',
        hint: 'Adres çubuğuna www.program-indir.com.tr yazın → Resim Gösterici → “Resim Gösterici\'yi indir (12 MB)” bağlantısına tıklayın.',
        setup(c) {
          desktopReady(c);
          brOpen(c);
        },
        on(ev, c) {
          if (ev.type === 'web-ad') {
            c.warn('Bu büyük renkli düğme bir <b>reklam tuzağı</b>ydı! Program kartının içindeki “Resim Gösterici\'yi indir (12 MB)” sade bağlantısını kullanın.');
            return false;
          }
          return ev.type === 'download' && lower(ev.name) === 'resimgosterici_kurulum.exe';
        },
      },
      {
        title: 'Ek yazılımsız temiz program kurulumu',
        review: 'kurulum',
        html: '<p>İndirilenler klasöründeki <b>ResimGosterici_Kurulum.exe</b> dosyasını çalıştırın, izin penceresinde <b>Evet</b> deyin. Kurulum sihirbazında <b>Ek bileşenler</b> adımındaki <b>iki ek yazılım kutucuğunun da işaretini kaldırarak</b> kurulumu tamamlayın.</p>',
        hint: 'Dosya Gezgini → İndirilenler → ResimGosterici_Kurulum.exe’ye çift tıklayın → Evet → İleri → Lisansı kabul et → İleri → Ek bileşenlerde iki kutucuğu da boşaltın → İleri → Kur → Son.',
        setup(c) {
          desktopReady(c);
          ensureExe(c);
          c.d.setSetting('toolbar', false);
          c.s.dirty = true;
        },
        on(ev, c) {
          if (ev.type === 'uac' && ev.answer === 'no') {
            c.warn('Hayır dediğiniz için kurulum başlamadı. Dosyaya yeniden çift tıklayıp Evet deyin.');
            return false;
          }
          if (ev.type === 'setup-extra') c.s.dirty = !!ev.all;
          if (ev.type === 'setup-page' && ev.page === 'ready' && c.s.dirty) {
            c.warn('İstenmeyen ek yazılım kutucukları hâlâ işaretli! <b>&lt; Geri</b> düğmesiyle dönüp iki işareti de kaldırın.');
            return false;
          }
          if (ev.type === 'setup-done' && ev.product === 'viewer') {
            if (!ev.extras?.length) return true;
            c.d.setSetting('toolbar', false);
            c.warn('Ek yazılımlar da kuruldu! İndirilenler’den kurulumu yeniden açıp Ek bileşenler adımında iki kutucuğun da işaretini kaldırın.');
          }
          return false;
        },
      },
      {
        title: 'Gereksiz programı Ayarlar’dan kaldırma',
        review: 'kurulum',
        html: '<p><b>Ayarlar → Uygulamalar</b> sayfasını açın ve yüklü uygulamalar listesinden <b>Resim Gösterici</b> programını kaldırın.</p>',
        hint: '⊞ Başlat → ⚙ Ayarlar → soldan Uygulamalar → Resim Gösterici satırındaki Kaldır düğmesi → onay penceresinde Kaldır.',
        setup(c) {
          desktopReady(c);
          if (!c.d.settings.installed.includes('viewer')) c.d.settings.installed.push('viewer');
          c.d.find('settings')?.api?.onSettings?.();
        },
        on(ev) {
          return ev.type === 'uninstall' && ev.app === 'viewer';
        },
      },
      {
        title: 'Yazıcı ekleme ve test sayfası yazdırma',
        review: 'yazici',
        html: '<p><b>Ayarlar → Bluetooth ve cihazlar → Yazıcılar ve tarayıcılar</b> bölümünden <b>＋ Cihaz ekle</b> ile <b>Renkli Yazıcı R-200 (Ağ)</b> yazıcısını ekleyin ve ardından <b>Test sayfası yazdır</b> düğmesine tıklayın.</p>',
        hint: 'Ayarlar → Bluetooth ve cihazlar → Yazıcılar ve tarayıcılar → Cihaz ekle → bulunan R-200 yazıcısında Cihaz ekle → kurulum bitince Test sayfası yazdır.',
        setup(c) {
          desktopReady(c);
          c.d.settings.printers = ['PDF olarak kaydet'];
          c.d.find('settings')?.api?.onSettings?.();
        },
        on(ev, c) {
          if (ev.type === 'printer-add') c.note('Yazıcı eklendi. Şimdi yanındaki <b>Test sayfası yazdır</b> düğmesine tıklayın.');
          return ev.type === 'print' && /R-200/.test(ev.printer);
        },
      },
      {
        title: 'Aygıt Yöneticisi’nde eksik sürücüyü güncelleştirme',
        review: 'yazici',
        html: '<p>⊞ <b>Başlat</b> düğmesine <b>sağ tıklayıp Aygıt Yöneticisi</b>’ni açın. Listede sarı ünlemli <b>⚠ Bilinmeyen aygıt</b>’a sağ tıklayın ve <b>Sürücüyü güncelleştir → Sürücüleri otomatik olarak ara</b> yoluyla sürücüyü yükleyin.</p>',
        hint: '⊞ Başlat düğmesine sağ tık → Aygıt Yöneticisi → ⚠ Bilinmeyen aygıt’a sağ tık → Sürücüyü güncelleştir → Sürücüleri otomatik olarak ara → Kapat.',
        setup(c) {
          desktopReady(c);
          c.d.settings.unknownDevice = true;
          c.d.settings.dm = { gone: [], off: [] };
          c.d.wins.filter((w) => w.app === 'devmgr').forEach((w) => c.d.destroy(w));
          c.d.closeMenus();
        },
        on(ev, c) {
          if (ev.type === 'driver-choice' && ev.choice === 'browse') {
            c.warn('Bilgisayarda bu aygıt için sürücü yok. Yeniden sağ tıklayıp <b>Sürücüleri otomatik olarak ara</b> seçeneğini kullanın.');
            return false;
          }
          if (ev.type === 'dm-uninstall') {
            c.warn('Aygıtı kaldırdınız! Üstteki araç çubuğundan <b>Donanım değişikliklerini tara</b> düğmesiyle geri getirin, sonra sürücüsünü güncelleyin.');
            return false;
          }
          return ev.type === 'driver-update';
        },
      },
      {
        title: 'İnternet hız testi ölçümü',
        review: 'internet-kesildi',
        html: `<p>Tarayıcıda <b>${HIZ_HOST}</b> adresini açın ve <b>BAŞLAT</b> düğmesine tıklayarak bağlantı hızı ölçümünü tamamlayın.</p>`,
        hint: `Tarayıcı adres çubuğuna ${HIZ_HOST} yazıp Enter’a basın, ardından ortadaki BAŞLAT düğmesine tıklayıp ölçüm bitene kadar bekleyin.`,
        setup(c) {
          desktopReady(c);
          c.d.settings.netSim = false;
          c.d.settings.noInternet = false;
          if (c.d.webState?.['hiztesti.com.tr']) c.d.webState['hiztesti.com.tr'].result = null;
          brOpen(c);
        },
        on(ev) {
          return ev.type === 'speed-test';
        },
      },
      {
        title: 'Modem arayüzünde Wi-Fi şifresini güçlendirme',
        review: 'modem-wifi-sifre',
        html: `<p>Tarayıcıda <b>${MODEM_HOST}</b> modem yönetim sayfasına gidin. Etiketteki yönetim bilgileriyle (kullanıcı adı: <b>${MODEM_ETIKET.user}</b>, yönetim şifresi: <b>${MODEM_ETIKET.pass}</b>) giriş yapıp <b>Kablosuz (Wi-Fi)</b> bölümünden eski şifreyi değiştirin ve güçlü bir yeni şifre (ör. <b>${sampleWifi}</b>) kaydedin.</p>`,
        hint: `Adres çubuğuna ${MODEM_HOST} yazıp Enter → Kullanıcı adı: ${MODEM_ETIKET.user}, Şifre: ${MODEM_ETIKET.pass} → Kablosuz (Wi-Fi) → şifreyi ${sampleWifi} gibi en az 12 karakterli güçlü bir şifreyle değiştirip Ayarları Kaydet’e basın.`,
        setup(c) {
          desktopReady(c);
          c.d.settings.netSim = false;
          c.d.settings.noInternet = false;
          if (c.d.webState?.['1.1']) delete c.d.webState['1.1'];
          brOpen(c);
        },
        on(ev, c) {
          if (ev.type === 'router-login-fail') {
            c.warn(ev.wifiPass ? `Bu Wi-Fi şifresi. Modem girişi için yönetim şifresi <b>${MODEM_ETIKET.pass}</b> yazılmalı.` : `Giriş başarısız. Kullanıcı adı <b>${MODEM_ETIKET.user}</b>, yönetim şifresi <b>${MODEM_ETIKET.pass}</b> olmalı.`);
            return false;
          }
          if (ev.type === 'router-reset-click') {
            c.warn('Fabrika ayarlarına dönmeyin! Soldaki menüden <b>Kablosuz (Wi-Fi)</b> bölümüne gidin.');
            return false;
          }
          if (ev.type === 'wifi-pass-weak') {
            c.warn(ev.soft ? `Şifre kısa; 12 ve üzeri karakter önerilir (ör. <b>${sampleWifi}</b>). Uzatıp kaydedin.` : `Zayıf veya eski şifre kabul edilmedi. <b>${sampleWifi}</b> gibi güçlü bir yeni şifre yazın.`);
            return false;
          }
          return ev.type === 'wifi-pass-saved' && ev.len >= 8;
        },
      },
      {
        title: 'İşletim sistemi sürümünü kontrol etme',
        review: 'isletim-sistemleri',
        html: '<p><b>Ayarlar</b> uygulamasında <b>Sistem → Hakkında</b> bölümünü açarak bilgisayardaki Windows sürümünü ve cihaz özelliklerini görüntüleyin.</p>',
        hint: '⊞ Başlat → ⚙ Ayarlar → soldaki menüden Sistem’e tıklayın (veya “Bir ayar bul” kutusuna hakkında yazıp Hakkında’ya tıklayın).',
        setup(c) {
          desktopReady(c);
          const w = c.d.find('settings');
          if (w) w.api.go('apps');
        },
        on(ev, c) {
          if (ev.type === 'app-open' && ev.app === 'settings') {
            c.note('Ayarlar açıldı. Sol menüden <b>Sistem</b>’e (ya da arama kutusuna <b>hakkında</b> yazıp <b>Hakkında</b>’ya) tıklayarak sürümü doğrulayın.');
          }
          return ev.type === 'settings-page' && ev.page === 'system';
        },
      },
      {
        title: 'İşletim sistemi temiz kurulum adımları',
        review: 'oskurulum',
        html: '<p>Kurulum USB’si başlatıldı. Ekrana tıklayıp sırasıyla <b>Dil/Klavye → Şimdi yükle → Ürün anahtarım yok → Windows 11 Home → Lisansı kabul et → Özel: Yalnızca Windows’u yükleyin</b> yolunu izleyin ve kurulum yapılacak <b>Sürücü 0 Ayrılmamış Alan</b> diskini seçin.</p>',
        hint: 'Ekrana tıklayın → İleri → Şimdi yükle → Ürün anahtarım yok → Windows 11 Home + İleri → Kabul ediyorum + İleri → Özel: Yalnızca Windows’u yükleyin → Sürücü 0 satırına tıklayın.',
        setup(c) {
          desktopReady(c);
          c.d.osInstall();
        },
        leave(c) {
          if (c.d.power === 'os') c.d.setPower('desktop', true);
        },
        on(ev, c) {
          if (ev.type === 'os-wrong' && ev.what === 'repair') {
            c.warn('Onarım yerine yeni kurulum için ortadaki <b>Şimdi yükle</b> düğmesine tıklayın.');
            return false;
          }
          if (ev.type === 'os-wrong' && ev.what === 'key') {
            c.warn('Anahtar girmeden ilerlemek için <b>Ürün anahtarım yok</b> bağlantısına tıklayın.');
            return false;
          }
          if (ev.type === 'os-wrong' && ev.what === 'upgrade') {
            c.warn('Temiz kurulum için Yükseltme değil, <b>Özel: Yalnızca Windows’u yükleyin</b> seçeneğini seçin.');
            return false;
          }
          if (ev.type === 'os-edition' && ev.edition !== 'Windows 11 Home') {
            c.warn('Ev bilgisayarları için <b>Windows 11 Home</b> sürümünü seçmeniz önerilir.');
          }
          return ev.type === 'os-disk';
        },
      },
    ],
  };
}
