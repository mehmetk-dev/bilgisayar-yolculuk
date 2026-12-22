// 8. hafta ek dersleri: internette bilgi bulmak, tuzakları tanımak, internet parkuru
import { desktopReady, maxed } from './common.js';
import { info, ayir, sec, rehberSoru } from './kalip.js';
import { MEB_KURS } from '../apps/sites.js';
import { HIZ_HOST, MODEM_HOST, MODEM_ETIKET } from '../apps/siteler-ag.js';

const brOpen = (c, url) => maxed(c, 'browser', url ? { url } : {});
const brEnsure = (c) => { if (!c.d.find('browser')) brOpen(c); };
const dec = (p) => { try { return decodeURIComponent(p || ''); } catch { return p || ''; } };

export const aramaPratik = {
  id: 'arama-pratik', icon: '🔎', title: 'İnternette bilgi bulmak', minutes: 25, stage: 'desktop',
  desc: 'Orta seviye: aramayla hava durumu, tarif ve haber bulmak; sekmeler.',
  summary: [
    ['Kısa arama', '“izmir hava durumu”, “mercimek çorbası tarifi”: birkaç anahtar kelime yeter'],
    ['Sonuçlar', 'Adrese (yeşil yazı) bakın; “Sponsorlu” yazanları atlayın'],
    ['Okumak', 'Sayfayı tekerlekle kaydırarak sonuna kadar'],
    ['＋ Yeni sekme', 'Açık sayfayı kaybetmeden başka bir şey aramak'],
    ['← Geri', 'Bir önceki sayfa'],
  ],
  steps: [
    {
      title: 'İyi arama nasıl yapılır?',
      html: `<ul class="big-list"><li>Uzun cümle yerine <b>birkaç anahtar kelime</b> yazın: “yarın izmirde hava nasıl olacak acaba” yerine <b>izmir hava durumu</b>.</li><li>Sonuçlarda başlığın üstündeki <b>adrese</b> bakın.</li><li>“Sponsorlu” yazan sonuçları atlayın.</li></ul>
        <p>Bu derste bulduğunuz sayfaları <b>okuyup</b> sorulara cevap vereceksiniz.</p>`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); brOpen(c); },
    },
    {
      title: 'Hava durumunu arayın',
      html: '<p>Arama kutusuna <b>hava durumu</b> yazıp aratın ve hava durumu sitesini açın.</p>',
      setup: brEnsure,
      on: (ev) => ev.type === 'web-nav' && ev.host === 'www.hava-durumu.com.tr',
    },
    {
      title: 'İzmir',
      html: '<p>Sayfanın üstündeki şehirlerden <b>İzmir</b>\'e tıklayın.</p>',
      setup: brEnsure,
      on: (ev) => ev.type === 'web-nav' && ev.host === 'www.hava-durumu.com.tr' && /İzmir/i.test(dec(ev.path)),
    },
    rehberSoru({
      title: 'Okuyun: yarın kaç derece?',
      html: '<p>Sayfaya bakın: İzmir\'de <b>yarın</b> hava kaç derece olacak?</p>',
      opts: ['24°', '29°', '18°'], ok: 1,
      why: 'Doğru: yarın İzmir\'de 29°, güneşli.',
      wrong: 'Bu değil. Sayfada “Yarın” yazan kutuya bakın.',
    }),
    {
      title: 'Yeni sekmede tarif',
      html: '<p>Hava durumu sayfası açık kalsın. <b>＋</b> ile yeni bir sekme açın ve <b>mercimek çorbası tarifi</b> arayıp tarifi açın.</p>',
      setup: brEnsure,
      on: (ev, c) => {
        if (ev.type === 'web-tab-new') c.s.t = true;
        if (ev.type === 'web-nav' && ev.path === '/mercimek' && !c.s.t) c.note('Tarif açıldı, ama aynı sekmede. Bir dahaki sefere önce ＋ ile yeni sekme açın.');
        return ev.type === 'web-nav' && ev.path === '/mercimek';
      },
    },
    rehberSoru({
      title: 'Okuyun: kaç dakika?',
      html: '<p>Tarife göre çorba kaç dakika pişiyor?</p>',
      opts: ['10 dakika', '25 dakika', '1 saat'], ok: 1,
      why: 'Doğru: 25 dakika pişirilip blenderdan geçiriliyor.',
      wrong: 'Bu değil. Tarifteki yazıyı yeniden okuyun.',
    }),
    {
      title: 'Adres yazarak haberler',
      html: '<p>Bu sefer arama yapmadan, adres çubuğuna doğrudan <b>www.gunun-haberleri.com.tr</b> yazıp Enter\'a basın.</p>',
      target: 'www.gunun-haberleri.com.tr',
      setup: brEnsure,
      on: (ev, c) => {
        if (ev.type === 'web-nav' && ev.error) c.warn('Adres bulunamadı; bir harf yanlış olabilir. Adres çubuğuna tıklayıp düzeltin.');
        return ev.type === 'web-nav' && ev.host === 'www.gunun-haberleri.com.tr';
      },
    },
    {
      title: 'Kurs haberi',
      html: '<p>Haber listesinde <b>bilgisayar kursu</b> haberini bulup açın.</p>',
      setup: brEnsure,
      on: (ev) => ev.type === 'web-nav' && ev.host === 'www.gunun-haberleri.com.tr' && /^\/haber\/1/.test(ev.path),
    },
    rehberSoru({
      title: 'Okuyun: hangi günler?',
      html: '<p>Haberde yazana göre kurslar hangi günler yapılacak?</p>',
      opts: ['Pazartesi ve çarşamba', 'Salı ve perşembe', 'Hafta sonu'], ok: 1,
      why: 'Doğru: salı ve perşembe günleri.',
      wrong: 'Bu değil. Haberin metnini dikkatle okuyun.',
    }),
    {
      title: 'Geri dönün ve kapatın',
      html: '<p>Sol üstteki <b>←</b> ile haber listesine dönün, sonra bu sekmeyi sekmedeki <b>✕</b> ile kapatın.</p>',
      setup: brEnsure,
      on: (ev, c) => {
        if (ev.type === 'web-back') { c.s.b = true; c.note('Geri döndünüz. Şimdi sekmeyi ✕ ile kapatın.'); }
        return !!c.s.b && ev.type === 'web-tab-close';
      },
      done: 'Öbür sekmeler açık kaldı; tarayıcı kapanmadı.',
    },
    { final: true, title: 'Tebrikler! 🎉', html: '<p>İnternette aradığınızı bulup okuyabiliyorsunuz:</p>' },
  ],
};

export const tuzaklar = {
  id: 'tuzaklar', icon: '🪤', title: 'İnternetteki tuzakları tanıyalım', minutes: 20, stage: 'scene',
  desc: 'Sahte indirme düğmeleri, “ödül kazandınız” pencereleri, sahte güncelleme.',
  summary: [
    ['Büyük renkli İNDİR', 'Genellikle reklam'],
    ['“Kazandınız!”', 'Kapatın; kimse bedava telefon vermez'],
    ['“Bildirim göstermek istiyor”', 'Engelle'],
    ['“Programınız eski, güncelleyin”', 'Siteden değil, Windows Update\'ten'],
    ['Çerez penceresi', 'Kabul ya da Reddet; ikisi de güvenli'],
    ['Adres', 'Harf harf okuyun: bankam / bankarn'],
  ],
  steps: [
    { title: 'Tuzaklar', html: '<p>İnternette karşınıza çıkabilecek tuzaklara bakacağız. Her ekranı okuyun ve ne yapacağınızı seçin.</p>', scene: info('<div class="sc-big">🪤⚠</div><p>Dur · Oku · Düşün</p>') },
    sec({
      title: 'Hangi düğme?', kind: 'web', from: '🔒 www.program-indir.com.tr/resim-gosterici',
      text: '<div style="display:grid;gap:.4em"><span class="btn" style="background:#2e7d32;color:#fff">⬇⬇ HEMEN İNDİR ⬇⬇ <small>Sponsorlu</small></span><span><b>Resim Gösterici 2.4</b><br><u style="color:#1a0dab">Resim Gösterici\'yi indir (12 MB)</u></span><span class="btn" style="background:#c62828;color:#fff">⚠ 3 sorun bulundu! Şimdi onarın</span></div>',
      q: 'Resim Gösterici\'yi indirmek için hangisine tıklarsınız?',
      opts: ['Yeşil HEMEN İNDİR', 'Programın adının yazdığı sade bağlantı', 'Kırmızı “3 sorun bulundu”'], ok: 1,
      why: '“Sponsorlu” yazan ve korkutan düğmeler reklamdır. Gerçek bağlantı programın adını ve boyutunu söyler.',
    }),
    sec({
      title: 'Ödül kazandınız', kind: 'web', from: '⚠ Güvenli değil | www.sanslı-ziyaretci.xyz',
      text: '<div class="fake-pop"><b>🎉 TEBRİKLER!</b><p>1.000.000. ziyaretçimiz oldunuz! Yeni telefonunuzu almak için bilgilerinizi girin. Kalan süre: 00:59</p></div>',
      q: 'Ne yaparsınız?',
      opts: ['Bilgilerimi girerim, süre bitmeden', 'Sekmeyi kapatırım', 'Arkadaşlarıma gönderirim'], ok: 1,
      why: 'Kimse bedava telefon dağıtmaz. Geri sayım acele ettirmek içindir. Bilgileriniz ve kart numaranız çalınır.',
    }),
    sec({
      title: 'Bildirim izni', kind: 'web', from: '🔒 www.haber-sitesi.xyz',
      text: '<div class="pl" style="border:1px solid #ccc;border-radius:8px;padding:.6em;background:#fff">🔔 <b>www.haber-sitesi.xyz</b> bildirim göstermek istiyor<br><br><span class="btn">İzin ver</span> <span class="btn">Engelle</span></div>',
      q: 'Bu küçük pencere çıktı. Ne seçersiniz?',
      opts: ['İzin ver', 'Engelle'], ok: 1,
      why: 'İzin verirseniz site, siz bakmasanız bile ekranın köşesine reklam ve sahte uyarılar gönderebilir. Tanımadığınız sitelere hep Engelle.',
    }),
    sec({
      title: 'Sahte güncelleme', kind: 'web', from: '⚠ Güvenli değil | www.film-izle-bedava.xyz',
      text: '<div class="fake-pop"><b>⚠ Video oynatıcınız eski!</b><p>Filmi izlemek için hemen güncelleyin.</p><p><span class="btn">Güncelle</span></p></div>',
      q: 'Film izlerken bu çıktı. Ne yaparsınız?',
      opts: ['Güncelle\'ye basarım', 'Basmam; sekmeyi kapatırım. Güncellemeler Windows Update\'ten ya da programın kendisinden gelir', 'Bilgisayarı kapatırım'], ok: 1,
      why: 'Sitelerin “güncelle” diye indirttiği dosyalar çoğunlukla virüstür.',
    }),
    sec({
      title: 'Çerez penceresi', kind: 'web', from: '🔒 www.lezzetli-tarifler.com.tr',
      text: '<div class="pl" style="border:1px solid #ccc;border-radius:8px;padding:.6em;background:#fff">🍪 Bu site, deneyiminizi iyileştirmek için çerezler kullanır.<br><br><span class="btn">Kabul et</span> <span class="btn">Reddet</span> <span class="btn">Ayarlar</span></div>',
      q: 'Tarif sitesinde bu pencere çıktı. Tehlikeli mi?',
      opts: ['Evet, hemen tarayıcıyı kapatırım', 'Hayır; yasal bir bilgilendirmedir. Kabul ya da Reddet\'i seçip devam ederim', 'Bilgilerimi girmem gerekir'], ok: 1,
      why: 'Çerez pencereleri yasa gereği çıkar ve kişisel bilgi istemez. Reddet derseniz site yine çalışır.',
    }),
    sec({
      title: 'Benzer adres', kind: 'plain',
      text: '<div class="addr-cmp"><div><b>A</b><span class="fake-addr">🔒 www.bankam.com.tr</span></div><div><b>B</b><span class="fake-addr">🔒 www.bankarn.com.tr</span></div></div>',
      q: 'İkisinde de kilit var. Hangisi gerçek banka?',
      opts: ['A', 'B'], ok: 0,
      why: 'B\'de “m” yerine “r” ve “n” yan yana yazılmış: bankarn. Uzaktan aynı görünür! Kilit yalnızca bağlantının şifreli olduğunu söyler, sitenin gerçek olduğunu değil.',
    }),
    ayir({
      title: 'Güvenli mi, şüpheli mi?',
      html: '<p>Son olarak kartları ayırın.</p>',
      bins: [{ id: 'ok', label: 'Güvenli', icon: '✅' }, { id: 'no', label: 'Şüpheli', icon: '🚩' }],
      items: [
        { label: 'Adresi kendim yazdığım banka sitesi', icon: '🏦', bin: 'ok', why: 'Adresi kendiniz yazmak en güvenli yoldur.' },
        { label: 'Programın kendi resmî sitesi', icon: '🌐', bin: 'ok', why: 'Programı yapan firmanın sitesi güvenilirdir.' },
        { label: 'Çerez penceresinde Reddet', icon: '🍪', bin: 'ok', why: 'Zararsızdır.' },
        { label: '“Virüs bulundu, bu numarayı arayın”', icon: '📞', bin: 'no', why: 'Sahte destek dolandırıcılığı.' },
        { label: '“Bedava telefon kazandınız”', icon: '🎁', bin: 'no', why: 'Bilgi toplamak için kurulan tuzak.' },
        { label: 'Sponsorlu yeşil İNDİR düğmesi', icon: '⬇', bin: 'no', why: 'Reklam.' },
        { label: '“Video oynatıcınızı güncelleyin”', icon: '▶', bin: 'no', why: 'Sahte güncelleme.' },
      ],
      done: 'Tuzakları tanıyorsunuz! Emin olmadığınızda: dur, düşün, sor.',
    }),
    { final: true, title: 'Tebrikler! 🎉', html: '<p>İnternette dikkat edilecekler:</p>', scene: info('<div class="sc-big">🛡</div>') },
  ],
};

export const internetParkur = {
  id: 'internet-parkur', icon: '🏁', title: 'İnternet parkuru', minutes: 35, stage: 'desktop', parkur: true,
  desc: 'Orta seviye: 16 görev, yönlendirme yok. Süreler tutulur.',
  steps: [
    {
      title: 'İnternet parkuru',
      html: '<p>8. haftada öğrendiklerinizi <b>16 görevle</b> tekrar edeceğiz: arama, yer imleri, MEB ders notu, güvenli indirme, temiz program kurma ve kaldırma, yazıcı, sürücü, hız testi ve modem Wi-Fi güvenliği. Nasıl yapılacağı yazmıyor; takılırsanız 💡 İpucu.</p><div class="box">Eğitmen notu: son ekranda her görevin süresi görünür.</div>',
      setup: (c) => { desktopReady(c); c.d.closeAll(); c.d.settings.netSim = false; c.d.settings.noInternet = false; c.d.settings.unknownDevice = true; c.d.settings.dm = { gone: [], off: [] }; },
    },
    {
      title: '1. Tarayıcıyı arayarak açın', html: '<p>İnternet tarayıcısını <b>Başlat\'tan arayarak</b> açın.</p>', hint: 'Başlat → “internet” yazın → Enter.',
      on: (ev) => ev.type === 'start-open' && ev.app === 'browser',
    },
    {
      title: '2. Tarif arayıp açın', html: '<p><b>börek tarifi</b> arayın ve sonuçlardan <b>Ispanaklı Börek Tarifi</b>\'ni açın.</p>', hint: 'Arama kutusuna “börek tarifi” yazıp Enter’a basın; çıkan sonuçlardan Ispanaklı Börek Tarifi’ne tıklayın.',
      setup: brEnsure,
      on: (ev) => ev.type === 'web-nav' && ev.path === '/borek',
    },
    {
      title: '3. Sonuna kadar okuyup yer işaretine ekleyin', html: '<p>Sayfanın <b>en sonuna</b> kadar kaydırıp gizli kelimeyi bulun ve bu sayfayı <b>yer işaretlerine (favorilere)</b> ekleyin.</p>', hint: 'Fare tekerleğiyle en alta inin; ardından adres çubuğunun sağındaki ☆ yıldız simgesine (veya Ctrl + D) tıklayın.',
      setup: (c) => {
        if (!/borek/.test(c.d.find('browser')?.api.url || '')) brOpen(c, 'www.lezzetli-tarifler.com.tr/borek');
        c.d.bookmarks = (c.d.bookmarks || []).filter((b) => !b.url.includes('/borek'));
        c.d.find('browser')?.api.refresh?.();
      },
      on: (ev, c) => {
        if (ev.type === 'web-scroll' && ev.atBottom) {
          c.s.bot = true;
          if (!c.s.bm) c.note('Gizli kelime: AFİYET. Şimdi sayfayı ☆ yıldızla yer işaretlerine ekleyin.');
        }
        if (ev.type === 'web-bookmark' && !ev.removed && ev.url.includes('/borek')) {
          c.s.bm = true;
          if (!c.s.bot) c.note('Yer işaretine eklendi. Şimdi sayfanın en sonuna kadar kaydırın.');
        }
        return !!(c.s.bot && c.s.bm);
      },
      done: 'Gizli kelime AFİYET bulundu ve tarif yer işaretlerine kaydedildi.',
    },
    {
      title: '4. Yeni sekmede MEB kurs notunu indirin', html: `<p><b>Yeni bir sekme</b> açın, <b>${MEB_KURS.host}</b> adresine gidip <b>Bilgisayar İşletmenliği Kurs Duyurusu</b>’ndan başlangıç notunu PDF olarak indirin.</p>`, hint: `＋ ile yeni sekme açın → ${MEB_KURS.host} yazıp Enter → Bilgisayar İşletmenliği Kurs Duyurusu → Başlangıç notunu indir (PDF).`,
      setup: brEnsure,
      on: (ev, c) => {
        if (ev.type === 'web-tab-new') c.s.t = true;
        if (ev.type === 'web-nav' && ev.error) c.warn('Adres bulunamadı; harfleri kontrol edin: ' + MEB_KURS.host);
        if (ev.type === 'download' && ev.name === MEB_KURS.file) {
          if (!c.s.t) c.note('Ders notu indirildi; bir dahaki sefere önce ＋ ile yeni sekme açmayı unutmayın.');
          return true;
        }
        return false;
      },
    },
    {
      title: '5. Program indirme sayfasını açın', html: '<p>Adres çubuğuna <b>www.program-indir.com.tr</b> yazıp gidin ve <b>Resim Gösterici</b> sayfasını açın.</p>', hint: 'Adres çubuğuna www.program-indir.com.tr yazıp Enter’a basın; listeden Resim Gösterici’ye tıklayın.',
      setup: brEnsure,
      on: (ev, c) => {
        if (ev.type === 'web-nav' && ev.error) c.warn('Adres bulunamadı; harfleri kontrol edin.');
        return ev.type === 'web-nav' && ev.host === 'www.program-indir.com.tr' && ev.path === '/resim-gosterici';
      },
    },
    {
      title: '6. Tuzaklara düşmeden indirin', html: '<p>Programı <b>sahte reklam düğmelerine tıklamadan</b> indirin.</p>', hint: 'Program kartının içindeki “Resim Gösterici\'yi indir (12 MB)” sade bağlantısına tıklayın.',
      setup: (c) => { if (!/resim-gosterici/.test(c.d.find('browser')?.api.url || '')) brOpen(c, 'www.program-indir.com.tr/resim-gosterici'); },
      on: (ev, c) => {
        if (ev.type === 'web-ad') c.warn('Bu bir <b>reklamdı</b>! Programın adının ve boyutunun yazdığı sade bağlantıyı bulun.');
        return ev.type === 'download' && /ResimGosterici/i.test(ev.name);
      },
    },
    {
      title: '7. İndirilenler’den kurulumu başlatın', html: '<p><b>İndirilenler</b> klasörünü açın, <b>ResimGosterici_Kurulum.exe</b> dosyasını çalıştırın ve izin penceresinde doğru cevabı verin.</p>', hint: 'İndirme kutusundaki “Klasörde göster” ya da Dosya Gezgini → İndirilenler → dosyaya çift tıklayın → Evet.',
      setup: (c) => { if (!c.d.fs.find('downloads', 'ResimGosterici_Kurulum.exe')) c.d.fs.write('downloads', 'ResimGosterici_Kurulum.exe', { setup: 'viewer' }); },
      on: (ev, c) => {
        if (ev.type === 'uac' && ev.answer === 'no') c.note('Hayır dediniz. Programı siz indirdiyseniz Evet diyebilirsiniz; dosyaya yeniden çift tıklayın.');
        return ev.type === 'uac' && ev.answer === 'yes';
      },
    },
    {
      title: '8. Ek yazılımları reddederek kurulumu tamamlayın', html: '<p>Kurulum sihirbazını tamamlayın; <b>Ek bileşenler</b> adımında <b>iki istenmeyen ek yazılım kutucuğunun da işaretini kaldırın</b>.</p>', hint: 'İleri → Lisansı kabul et → İleri → İleri → Ek bileşenlerde iki işareti de kaldırın → İleri → Kur → Son.',
      setup: (c) => {
        c.d.setSetting('toolbar', false);
        c.s.dirty = true;
        if (!c.d.find('setup')) {
          const n = c.d.fs.find('downloads', 'ResimGosterici_Kurulum.exe') || c.d.fs.write('downloads', 'ResimGosterici_Kurulum.exe', { setup: 'viewer' });
          c.d.open('setup', { node: n.id });
        }
      },
      on: (ev, c) => {
        if (ev.type === 'setup-extra') c.s.dirty = !!ev.all;
        if (ev.type === 'setup-page' && ev.page === 'ready' && c.s.dirty) {
          c.warn('Ek yazılım kutucukları hâlâ işaretli! <b>&lt; Geri</b> ile dönüp iki işareti de kaldırın.');
          return false;
        }
        if (ev.type === 'setup-done' && ev.product === 'viewer') {
          if (!ev.extras?.length) return true;
          c.d.setSetting('toolbar', false);
          c.warn('Ek yazılımlar da kuruldu! İndirilenler’den kurulumu yeniden açıp iki kutucuğu da boşaltın.');
        }
        return false;
      },
      done: 'Temiz kurulum tamamlandı; istenmeyen araç çubuğu kurulmadı.',
    },
    {
      title: '9. Programı kaldırın', html: '<p><b>Ayarlar → Uygulamalar</b> bölümünden <b>Resim Gösterici</b> programını kaldırın.</p>', hint: 'Başlat → Ayarlar → Uygulamalar → Resim Gösterici → Kaldır.',
      setup: (c) => {
        if (!c.d.settings.installed.includes('viewer')) c.d.settings.installed.push('viewer');
        c.d.find('settings')?.api?.onSettings?.();
      },
      on: (ev) => ev.type === 'uninstall' && ev.app === 'viewer',
    },
    {
      title: '10. Yazıcı ekleyin', html: '<p><b>Ayarlar → Bluetooth ve cihazlar → Yazıcılar ve tarayıcılar</b>’da <b>Renkli Yazıcı R-200 (Ağ)</b> yazıcısını ekleyin.</p>', hint: 'Ayarlar → Bluetooth ve cihazlar → Yazıcılar ve tarayıcılar → ＋ Cihaz ekle → bulunan yazıcıda Cihaz ekle.',
      setup: (c) => {
        c.d.settings.printers = ['PDF olarak kaydet'];
        c.d.find('settings')?.api?.onSettings?.();
      },
      on: (ev) => ev.type === 'printer-add',
    },
    {
      title: '11. Test sayfası yazdırın', html: '<p>Eklediğiniz <b>Renkli Yazıcı R-200</b> yazıcısından <b>Test sayfası yazdır</b> düğmesiyle çıktı gönderin.</p>', hint: 'Yazıcılar ve tarayıcılar listesinde R-200 satırındaki “Test sayfası yazdır” düğmesine tıklayın.',
      setup: (c) => {
        if (c.d.settings.printers.length < 2) c.d.settings.printers.push('Renkli Yazıcı R-200 (Ağ)');
        const w = c.d.ensure('settings');
        w.api.go('devices');
      },
      on: (ev) => ev.type === 'print' && /R-200/.test(ev.printer),
    },
    {
      title: '12. Eksik sürücüyü güncelleyin', html: '<p><b>Aygıt Yöneticisi</b>’ni açın (⊞ Başlat düğmesine sağ tık → Aygıt Yöneticisi) ve sarı ünlemli <b>⚠ Bilinmeyen aygıt</b>’ın sürücüsünü otomatik aratarak güncelleyin.</p>', hint: '⊞ Başlat’a sağ tıklayın → Aygıt Yöneticisi → Bilinmeyen aygıt’a sağ tık → Sürücüyü güncelleştir → Sürücüleri otomatik olarak ara → Kapat.',
      setup: (c) => {
        c.d.settings.unknownDevice = true;
        c.d.settings.dm = { gone: [], off: [] };
        c.d.wins.filter((w) => w.app === 'devmgr').forEach((w) => c.d.destroy(w));
        c.d.closeMenus();
      },
      on: (ev, c) => {
        if (ev.type === 'driver-choice' && ev.choice === 'browse') c.warn('Bilgisayarda sürücü yok; yeniden sağ tıklayıp “Sürücüleri otomatik olarak ara”yı seçin.');
        if (ev.type === 'dm-uninstall') c.warn('Aygıtı kaldırdınız! Üstteki araç çubuğundan “Donanım değişikliklerini tara”ya tıklayıp geri getirin ve sürücüyü güncelleyin.');
        return ev.type === 'driver-update';
      },
      done: 'Sürücü yüklendi; sarı ünlem kayboldu ve ses aygıtı tanındı.',
    },
    {
      title: '13. İnternet hızını ölçün', html: `<p>Tarayıcıda <b>${HIZ_HOST}</b> adresine gidin ve bağlantı hızınızı ölçün.</p>`, hint: `Adres çubuğuna ${HIZ_HOST} yazıp Enter → BAŞLAT düğmesine tıklayın.`,
      setup: (c) => {
        if (c.d.webState?.['hiztesti.com.tr']) c.d.webState['hiztesti.com.tr'].result = null;
        brEnsure(c);
      },
      on: (ev) => ev.type === 'speed-test',
    },
    {
      title: '14. Modem arayüzüne girin', html: `<p>Tarayıcıda <b>${MODEM_HOST}</b> adresini açın ve yönetim bilgileriyle (<b>${MODEM_ETIKET.user}</b> / <b>${MODEM_ETIKET.pass}</b>) giriş yapın.</p>`, hint: `Adres çubuğuna ${MODEM_HOST} yazıp Enter → Kullanıcı adı: ${MODEM_ETIKET.user}, Şifre: ${MODEM_ETIKET.pass} → Giriş Yap.`,
      setup: (c) => {
        if (c.d.webState?.['1.1']) delete c.d.webState['1.1'];
        brEnsure(c);
      },
      on: (ev, c) => {
        if (ev.type === 'router-login-fail') c.warn(ev.wifiPass ? 'Bu Wi-Fi şifresi; yönetim şifresi olan Kp7mR4xZ yazılmalı.' : 'Kullanıcı adı admin, yönetim şifresi Kp7mR4xZ olmalı.');
        return ev.type === 'router-login';
      },
    },
    {
      title: '15. Wi-Fi şifresini değiştirin', html: '<p>Modem menüsünden <b>Kablosuz (Wi-Fi)</b> bölümüne girin ve güçlü bir yeni Wi-Fi şifresi (ör. <b>Gul-Cay-Bahce-47</b>) kaydedin.</p>', hint: 'Soldaki menüden Kablosuz (Wi-Fi) → şifre kutusuna en az 12 karakterli yeni şifre yazın → Ayarları Kaydet.',
      setup: brEnsure,
      on: (ev, c) => {
        if (ev.type === 'router-reset-click') c.warn('Fabrika ayarlarına dönmeyin! Kablosuz (Wi-Fi) bölümünü seçin.');
        if (ev.type === 'wifi-pass-weak') c.warn(ev.soft ? 'Şifre kısa; 12 ve üzeri karakter önerilir.' : 'Zayıf ya da eski şifre kabul edilmedi. Yeni ve güçlü bir şifre yazın.');
        return ev.type === 'wifi-pass-saved';
      },
    },
    {
      title: '16. Hepsini kapatın', html: '<p>Açık bütün pencereleri kapatıp masaüstünü temiz bırakın.</p>', hint: 'Her pencerenin sağ üstündeki ✕ düğmesine tıklayın.',
      check: (c) => !c.d.wins.length,
      on: (ev, c) => ev.type === 'win-close' && !c.d.wins.length,
    },
    { final: true, title: 'Parkur bitti! 🏁', html: '<p>8. haftanın tüm internet, kurulum, yazıcı, sürücü ve ağ işlemlerini başarıyla tamamladınız.</p>' },
  ],
};
