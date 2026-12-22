// 7. hafta uygulama sınavı: Paint, Ekran Alıntısı, Ayarlar, Erişilebilirlik, Bluetooth, Hesaplar, Denetim Masası ve Kısayol
import { desktopReady, maxed, put } from './common.js';

const lower = (s) => String(s ?? '').trim().toLocaleLowerCase('tr');
const npText = (c) => c.d.find('notepad')?.el.querySelector('textarea')?.value || '';

const syncSettings = (c, page) => {
  c.d.applySettings();
  const w = c.d.ensure('settings');
  if (page) w.api.go(page);
  else w.api.onSettings?.();
  return w;
};

export const TOPICS_7 = 'alinti paint tebrik-karti ayarlar temalar saat-tarih fare-ayar okuma-kolay ekran-klavyesi sesle-yazma bluetooth hesap-pin denetim-masasi windows-araclar';

export function practical7(seed) {
  const pick = (...options) => options[seed % options.length];
  const pick2 = (...options) => options[Math.floor(seed / 3) % options.length];
  const n = 10 + (seed % 80);
  const topic = pick('Kitap', 'Çiçek', 'Kahve', 'Bahar', 'Müzik');
  const fillColor = pick('Turuncu', 'Sarı', 'Yeşil', 'Mavi');
  const [bMin, bMax] = pick([60, 80], [50, 70], [65, 85]);
  const vMax = pick2(35, 40, 45);
  const [wallKey, wallName] = pick(['orman', 'Orman'], ['deniz', 'Deniz'], ['lavanta', 'Lavanta'], ['gunbatimi', 'Gün batımı']);
  const wrongTz = pick('Londra (UTC+0)', 'Berlin (UTC+1)', 'New York (UTC-5)');
  const maxDbl = pick(2, 3);
  const minScale = pick(120, 130, 140);
  const oskWord = pick('merhaba', 'selam', 'günaydın');
  const btTarget = pick('Kablosuz Kulaklık K-30', 'Bluetooth Hoparlör Mini');
  const pinCode = pick('4829', '6194', '7358', '5926', '8417');
  const screenMin = pick(2, 5, 15);
  const scFolder = pick('Faturalar', `Dilekçeler ${n}`, `Kayıtlar ${n}`);

  const steps = [
    {
      title: 'Ekran alıntısı alma',
      review: 'alinti',
      html: '<p><b>Ekran Alıntısı Aracı</b>’nı açın ve <b>Dikdörtgen</b> kipinde ekrandan bir bölge yakalayın.</p>',
      hint: 'Başlat → Ekran Alıntısı → ＋ Yeni düğmesine tıklayın ve ekranın herhangi bir yerinden çapraz sürükleyin.',
      setup: (c) => {
        desktopReady(c);
        c.d.closeAll();
      },
      leave: (c) => {
        c.d.screen.querySelector('.dk-snip [data-m="x"]')?.click();
      },
      on: (ev, c) => {
        if (ev.type === 'snip-cancel' && ev.small) {
          c.warn('Seçtiğiniz alan çok küçüktü. Tekrar Yeni’ye basıp biraz daha geniş sürükleyin.');
          return false;
        }
        if (ev.type !== 'snip') return false;
        if (ev.mode !== 'rect') {
          c.warn('Bu görevde <b>Dikdörtgen</b> kipini seçip bir alanı sürükleyerek yakalayın.');
          return false;
        }
        return true;
      },
    },
    {
      title: 'Paint: şekil ve dolgu',
      review: 'paint',
      html: `<p>Paint’te en az <b>120 × 80 piksel</b> bir <b>dikdörtgen</b> çizin ve içini <b>Dolgu (boya kovası)</b> aracıyla <b>${fillColor}</b> renge boyayın.</p>`,
      hint: `Şekiller bölümünden Dikdörtgen’i seçip geniş bir çerçeve çizin. Sonra Dolgu (boya kovası) ve ${fillColor} rengini seçip dikdörtgenin içine tıklayın.`,
      setup: (c) => {
        desktopReady(c);
        const w = maxed(c, 'paint');
        w?.api?.setTrace?.('');
      },
      on: (ev, c) => {
        if (ev.type === 'paint-shape' && ev.shape === 'rect') {
          if (ev.w >= 120 && ev.h >= 80) {
            c.s.rect = true;
            c.note(`Dikdörtgen hazır. Şimdi Dolgu (boya kovası) ile içini <b>${fillColor}</b> renge boyayın.`);
          } else {
            c.warn('Dikdörtgen biraz küçük kaldı. En az 120 × 80 piksel olacak biçimde daha büyük çizin.');
          }
          return false;
        }
        if (ev.type !== 'paint-fill') return false;
        if (!c.s.rect) {
          c.warn('Önce Şekiller bölümünden en az 120 × 80 piksel bir dikdörtgen çizin.');
          return false;
        }
        if (ev.pixels > 200000) {
          c.warn('Dikdörtgenin dışına tıkladınız; tüm tuval boyandı. Ctrl + Z ile geri alıp dikdörtgenin içine tıklayın.');
          return false;
        }
        if (ev.colorName !== fillColor) {
          c.warn(`Seçilen renk ${ev.colorName}. <b>${fillColor}</b> rengini seçip dikdörtgenin içine tekrar tıklayın.`);
          return false;
        }
        return true;
      },
    },
    {
      title: 'Paint: başlık ve kaydetme',
      review: 'tebrik-karti',
      html: `<p>Paint’te <b>Metin (A)</b> aracıyla <b>${topic} Günü</b> yazın, ardından çalışmayı <b>Resimler</b> klasörüne <b>kart-${n}.png</b> adıyla kaydedin.</p>`,
      hint: `Araçlar’dan A (Metin) simgesini seçip tuvale tıklayın, "${topic} Günü" yazıp Enter’a basın. Sonra Ctrl + S ile Resimler klasörüne kart-${n}.png olarak kaydedin.`,
      setup: (c) => {
        desktopReady(c);
        const old = c.d.find('paint');
        if (old && !/^\*?Adsız\s*-\s*Paint$/i.test(old.title || '')) c.d.destroy(old);
        const w = maxed(c, 'paint');
        w?.api?.setTrace?.('');
      },
      on: (ev, c) => {
        if (ev.type === 'paint-text') {
          if (lower(ev.text) === lower(`${topic} Günü`)) {
            c.s.titled = true;
            c.note(`Başlık eklendi. Şimdi Ctrl + S ile <b>Resimler</b> klasörüne <b>kart-${n}.png</b> adıyla kaydedin.`);
          } else {
            c.warn(`Başlık tam olarak <b>${topic} Günü</b> olmalı.`);
          }
          return false;
        }
        if (ev.type !== 'save' || ev.app !== 'paint') return false;
        if (!c.s.titled) {
          c.warn(`Önce Metin (A) aracıyla <b>${topic} Günü</b> başlığını yazın, sonra yeniden kaydedin.`);
          return false;
        }
        const okName = [`kart-${n}`, `kart-${n}.png`].includes(lower(ev.name));
        if (!okName || ev.folder !== 'pictures') {
          c.warn(`Çalışmayı <b>Resimler</b> klasörüne <b>kart-${n}.png</b> adıyla kaydedin. Farklı ad veya klasör seçmek için <b>Dosya → Farklı kaydet</b> (Ctrl + Shift + S) kullanın.`);
          return false;
        }
        return true;
      },
    },
    {
      title: 'Ekran parlaklığı ve ses',
      review: 'ayarlar',
      html: `<p>Ayarlar → Sistem sayfasında ekran <b>parlaklığını ${bMin} ile ${bMax} arasına</b> getirin; <b>ses düzeyini ${vMax} veya altına</b> (sıfırdan büyük) indirip <b>Sesi dene</b>’ye basın.</p>`,
      hint: `Ayarlar → Sistem bölümünde önce Parlaklık çubuğunu ${bMin}–${bMax} arasına, Ses düzeyi çubuğunu 1–${vMax} arasına çekin ve Sesi dene düğmesine tıklayın.`,
      setup: (c) => {
        desktopReady(c);
        c.d.settings.brightness = 100;
        c.d.settings.volume = 80;
        c.d.settings.muted = false;
        syncSettings(c, 'system');
      },
      on: (ev, c) => {
        const brightOk = c.d.settings.brightness >= bMin && c.d.settings.brightness <= bMax;
        if (ev.type === 'sound-test') {
          if (ev.muted || ev.volume <= 0) {
            c.warn('Ses kapalı ya da sıfırda. Sesi açıp 1 ile ' + vMax + ' arasında bir değerde Sesi dene’ye basın.');
            return false;
          }
          if (ev.volume > vMax) {
            c.warn(`Ses düzeyi şu an ${ev.volume}. Çubuğu ${vMax} veya altına çekip Sesi dene’ye basın.`);
            return false;
          }
          c.s.soundOk = true;
          if (!brightOk) c.note(`Ses denemesi tamam. Şimdi ekran parlaklığını ${bMin} ile ${bMax} arasına getirin.`);
        }
        return !!c.s.soundOk && brightOk && !c.d.settings.muted && c.d.settings.volume > 0 && c.d.settings.volume <= vMax;
      },
    },
    {
      title: 'Koyu mod ve arka plan',
      review: 'temalar',
      html: `<p>Ayarlar → Kişiselleştirme sayfasında <b>Koyu modu</b> açın ve masaüstü arka planını <b>${wallName}</b> yapın.</p>`,
      hint: `Ayarlar → Kişiselleştirme → Renkler bölümünden Koyu mod anahtarını açın; Arka plan bölümünden ${wallName} resmini seçin.`,
      setup: (c) => {
        desktopReady(c);
        c.d.settings.dark = false;
        c.d.settings.wallpaper = 'mavi';
        c.d.settings.customWall = null;
        syncSettings(c, 'personal');
      },
      on: (ev, c) => {
        if (ev.type === 'wallpaper' && ev.key !== wallKey) {
          c.warn(`Arka plan olarak <b>${wallName}</b> resmini seçin.`);
          return false;
        }
        const ok = !!c.d.settings.dark && c.d.settings.wallpaper === wallKey;
        if (ok) return true;
        if (ev.type === 'wallpaper' && ev.key === wallKey && !c.d.settings.dark) {
          c.note('Arka plan değişti. Şimdi Renkler bölümünden <b>Koyu modu</b> açın.');
        } else if ((ev.type === 'toggle' && ev.key === 'dark' && ev.on) || (ev.type === 'theme' && c.d.settings.dark)) {
          c.note(`Koyu mod açıldı. Şimdi Arka plan bölümünden <b>${wallName}</b> resmini seçin.`);
        }
        return false;
      },
    },
    {
      title: 'Otomatik saat ve saat dilimi',
      review: 'saat-tarih',
      html: '<p>Ayarlar → Saat ve dil sayfasında <b>Saati otomatik olarak ayarla</b> anahtarını açın ve saat dilimini <b>İstanbul (UTC+3)</b> yapın.</p>',
      hint: 'Ayarlar → Saat ve dil bölümünde "Saati otomatik olarak ayarla" düğmesini Açık yapın ve Saat dilimi listesinden İstanbul (UTC+3) seçin.',
      setup: (c) => {
        desktopReady(c);
        c.d.settings.autoTime = false;
        c.d.settings.tz = wrongTz;
        c.d.settings.timeOffset = -(2 * 3600e3 + 17 * 60e3);
        syncSettings(c, 'time');
      },
      on: (ev, c) => {
        const isIst = /İstanbul/.test(c.d.settings.tz || '');
        if (ev.type === 'tz' && !/İstanbul/.test(ev.tz || '')) {
          c.warn('Türkiye için <b>İstanbul (UTC+3)</b> saat dilimini seçin.');
          return false;
        }
        if (c.d.settings.autoTime && isIst) return true;
        if (ev.type === 'toggle' && ev.key === 'autoTime' && ev.on && !isIst) {
          c.note('Otomatik saat açıldı. Şimdi Saat dilimi listesinden <b>İstanbul (UTC+3)</b> seçin.');
        } else if (ev.type === 'tz' && isIst && !c.d.settings.autoTime) {
          c.note('Saat dilimi İstanbul oldu. Şimdi <b>Saati otomatik olarak ayarla</b> anahtarını açın.');
        }
        return false;
      },
    },
    {
      title: 'Fare: çift tıklama hızı',
      review: 'fare-ayar',
      html: `<p>Ayarlar → Bluetooth ve cihazlar → Fare bölümünden <b>Ek fare ayarları</b>’nı açın. <b>Çift tıklama hızını ${maxDbl} veya daha az</b> yapıp klasör kutusuna çift tıklayarak deneyin.</p>`,
      hint: `Fare bölümünde "Ek fare ayarları" düğmesine tıklayın. Çift tıklama hızı çubuğunu ${maxDbl} veya daha küçük bir sayıya çekin, sonra klasör kutusuna çift tıklayın.`,
      setup: (c) => {
        desktopReady(c);
        c.d.settings.dblSpeed = 9;
        const w = syncSettings(c, 'devices');
        w.api.mouseProps?.(false);
      },
      leave: (c) => {
        c.d.find('settings')?.api?.mouseProps?.(false);
      },
      on: (ev, c) => {
        if (ev.type === 'dbl-speed' && ev.speed > maxDbl) {
          c.note(`Hız şu an ${ev.speed}. Çubuğu sola çekip ${maxDbl} veya daha küçük yapın.`);
        }
        if (ev.type === 'dbl-test' && ev.speed > maxDbl) {
          c.warn(`Klasör açıldı ama hız hâlâ yüksek. Çubuğu ${maxDbl} veya daha az yapıp bir kez daha çift tıklayın.`);
          return false;
        }
        return ev.type === 'dbl-test' && ev.speed <= maxDbl;
      },
    },
    {
      title: 'Okuma kolaylığı: metin boyutu',
      review: 'okuma-kolay',
      html: `<p>Ayarlar → Erişilebilirlik sayfasında <b>Metin boyutu</b> ölçeğini en az <b>%${minScale}</b> yapıp <b>Uygula</b> düğmesine basın.</p>`,
      hint: `Ayarlar → Erişilebilirlik → Metin boyutu çubuğunu %${minScale} veya üzerine çekin ve Uygula’ya tıklayın.`,
      setup: (c) => {
        desktopReady(c);
        c.d.settings.textScale = 100;
        syncSettings(c, 'access');
      },
      leave: (c) => {
        c.d.settings.textScale = 100;
        c.d.applySettings();
      },
      on: (ev, c) => {
        if (ev.type !== 'text-scale') return false;
        if (ev.value < minScale) {
          c.warn(`Metin boyutu %${ev.value} oldu. En az %${minScale} seçip Uygula’ya basın.`);
          return false;
        }
        return true;
      },
    },
    {
      title: 'Ekran Klavyesi ile yazma',
      review: 'ekran-klavyesi',
      html: `<p><b>Ekran Klavyesi</b>’ni açın ve Not Defteri’nin yazı alanına Ekran Klavyesi tuşlarına fareyle tıklayarak <b>${oskWord}</b> yazın.</p>`,
      hint: `Başlat → "ekran klavyesi" (veya Ayarlar → Erişilebilirlik → Ekran klavyesini aç). Önce Not Defteri’nin beyaz alanına bir kez tıklayın, sonra Ekran Klavyesi tuşlarıyla "${oskWord}" yazın.`,
      setup: (c) => {
        desktopReady(c);
        const old = c.d.find('osk');
        if (old) c.d.close(old);
        const np = c.d.ensure('notepad');
        const ta = np.el.querySelector('textarea');
        if (ta) {
          ta.value = '';
          ta.focus();
          c.d.lastInput = ta;
        }
      },
      leave: (c) => {
        const old = c.d.find('osk');
        if (old) c.d.close(old);
      },
      on: (ev, c) => {
        if (ev.type === 'app-open' && ev.app === 'osk') {
          const np = c.d.ensure('notepad');
          const ta = np?.el.querySelector('textarea');
          if (ta) {
            ta.focus({ preventScroll: true });
            c.d.lastInput = ta;
          }
          c.note(`Ekran Klavyesi açıldı. Not Defteri’nin yazı alanına tuşlarla <b>${oskWord}</b> yazın.`);
          return false;
        }
        if (ev.type !== 'osk-key') return false;
        if (lower(npText(c)).includes(lower(oskWord))) return true;
        const ta = c.d.find('notepad')?.el.querySelector('textarea');
        if (ta && c.d.lastInput !== ta) {
          c.warn('Yazı Not Defteri’ne gitmedi. Önce Not Defteri’nin beyaz yazı alanına bir kez tıklayın, sonra Ekran Klavyesi tuşlarıyla yazın.');
        }
        return false;
      },
    },
    {
      title: 'Sesle yazma (dikte)',
      review: 'sesle-yazma',
      html: '<p>Not Defteri açıkken <b>Sesle Yazma</b> aracını başlatın, <b>Konuş (benzetim)</b> düğmesiyle bir cümle yazdırın ve ardından mikrofon düğmesine basarak dinlemeyi <b>durdurun</b>.</p>',
      hint: '⊞ Windows + H tuşlarına basın veya görev çubuğunun sağındaki 🎤 simgesine tıklayın. Üst şeritte Konuş (benzetim) düğmesine basın; yazı bitince kırmızı mikrofon simgesine tıklayıp kapatın.',
      setup: (c) => {
        desktopReady(c);
        c.d.dictation(false, true);
        c.d.dictIdx = seed % 3;
        const np = c.d.ensure('notepad');
        const ta = np.el.querySelector('textarea');
        if (ta) {
          ta.value = '';
          ta.focus();
          c.d.lastInput = ta;
        }
        c.d.dictationButton(true);
      },
      leave: (c) => {
        c.d.dictation(false, true);
        c.d.dictationButton(false);
      },
      on: (ev, c) => {
        if (ev.type === 'dictation' && ev.on) {
          if (!ev.field) {
            const np = c.d.find('notepad');
            const ta = np?.el.querySelector('textarea');
            if (ta && !np.min) {
              ta.focus({ preventScroll: true });
              c.d.lastInput = ta;
              const st = c.d.screen.querySelector('.dk-dict .dd-st');
              if (st) st.textContent = 'Dinliyor…';
            }
          }
          c.note('Sesle yazma açıldı. Üst şeritteki <b>Konuş (benzetim)</b> düğmesine basın.');
          return false;
        }
        if (ev.type === 'dictation-nofield') {
          c.warn('Önce Not Defteri’nin beyaz yazı alanına bir kez tıklayın, sonra Konuş düğmesine basın.');
          return false;
        }
        if (ev.type === 'dictation-text' && ev.text?.trim()) {
          c.s.dictated = true;
          c.note('Cümle yazıldı. Şimdi üst şeritteki kırmızı <b>mikrofon</b> düğmesine basarak dinlemeyi durdurun.');
          return false;
        }
        return !!c.s.dictated && ev.type === 'dictation' && !ev.on;
      },
    },
    {
      title: 'Bluetooth cihazı eşleştirme',
      review: 'bluetooth',
      html: `<p>Ayarlar → Bluetooth ve cihazlar sayfasında <b>Bluetooth</b>’u açın, cihaz arayın ve <b>${btTarget}</b> cihazına bağlanın. Bilinmeyen cihaza bağlanmayın.</p>`,
      hint: `Bluetooth anahtarını Açık yapın → ＋ Cihaz ekle → liste gelince ${btTarget} yanındaki Bağlan düğmesine tıklayın.`,
      setup: (c) => {
        desktopReady(c);
        c.d.settings.bluetooth = false;
        c.d.settings.btDevices = [];
        syncSettings(c, 'devices');
      },
      on: (ev, c) => {
        if (ev.type === 'bt-unknown') {
          c.note(`Doğru karar: tanımadığınız cihaza bağlanmayın. <b>${btTarget}</b> cihazını seçin.`);
          return false;
        }
        if (ev.type !== 'bt-pair') return false;
        if (ev.unknown) {
          c.warn(`Tanımadığınız cihaza bağlandınız! Onu kaldırıp <b>${btTarget}</b> cihazına bağlanın.`);
          return false;
        }
        if (ev.name !== btTarget) {
          c.warn(`Bu görevde <b>${btTarget}</b> cihazına bağlanın.`);
          return false;
        }
        return true;
      },
    },
    {
      title: 'Oturum açma PIN’i belirleme',
      review: 'hesap-pin',
      html: `<p>Ayarlar → Hesaplar → Oturum açma seçenekleri bölümünde <b>PIN (Windows Hello)</b> olarak <b>${pinCode}</b> değerini ayarlayın.</p>`,
      hint: `Ayarlar → Hesaplar → PIN (Windows Hello) satırında Ekle’ye tıklayın; her iki kutuya ${pinCode} yazıp Kaydet’e basın.`,
      setup: (c) => {
        desktopReady(c);
        c.d.settings.pin = '';
        syncSettings(c, 'accounts');
      },
      on: (ev, c) => {
        if (ev.type !== 'pin-set') return false;
        if (!ev.ok) {
          c.warn(`PIN kaydedilemedi. Her iki kutuya da <b>${pinCode}</b> yazıp Kaydet’e basın.`);
          return false;
        }
        if (c.d.settings.pin !== pinCode) {
          c.warn(`PIN kaydedildi ancak bu görevde istenen PIN <b>${pinCode}</b>. Değiştir düğmesiyle <b>${pinCode}</b> olarak güncelleyin.`);
          return false;
        }
        return true;
      },
    },
    {
      title: 'Denetim Masası: güç ayarları',
      review: 'denetim-masasi',
      html: `<p><b>Denetim Masası</b>’nı açın, <b>Güç Seçenekleri</b>’ne girip <b>Ekranı kapat</b> süresini <b>${screenMin} dakika</b> yapın ve değişiklikleri kaydedin.</p>`,
      hint: `Başlat → arama kutusuna "denetim" yazıp Denetim Masası’nı açın → Güç Seçenekleri → Ekranı kapat: ${screenMin} dakika → Değişiklikleri kaydet.`,
      setup: (c) => {
        desktopReady(c);
        c.d.settings.screenOff = 10;
        const old = c.d.find('denetim');
        if (old) c.d.close(old);
      },
      on: (ev, c) => {
        if (ev.type !== 'cp-power') return false;
        if (ev.screenOff === screenMin) return true;
        c.warn(`Ekranı kapat süresi ${ev.screenOff} dakika olarak kaydedildi. <b>${screenMin} dakika</b> seçip Değişiklikleri kaydet’e basın.`);
        return false;
      },
    },
    {
      title: 'Masaüstüne kısayol oluşturma',
      review: 'windows-araclar',
      html: `<p>Dosya Gezgini’nde <b>Belgeler</b> klasöründeki <b>${scFolder}</b> klasörünün <b>masaüstüne kısayolunu</b> oluşturun.</p>`,
      hint: `Belgeler klasöründe "${scFolder}" klasörüne sağ tıklayın → Diğer seçenekleri göster → Gönder → Masaüstü (kısayol oluştur).`,
      setup: (c) => {
        desktopReady(c);
        put(c, 'docs', scFolder, 'folder');
        const w = maxed(c, 'explorer', { folder: 'docs' });
        if (w?.api?.folder !== 'docs') w?.api?.go?.('docs');
      },
      on: (ev, c) => {
        if (ev.type !== 'shortcut') return false;
        if (lower(ev.target) === lower(scFolder)) return true;
        c.warn(`Başka bir öğenin kısayolunu oluşturdunuz. Belgeler içindeki <b>${scFolder}</b> klasörüne sağ tıklayıp Masaüstü (kısayol oluştur) seçin.`);
        return false;
      },
    },
  ];

  return {
    name: 'Paint, Ekran Alıntısı ve Ayarlar',
    stage: 'desktop',
    steps,
    setup: (c) => {
      put(c, 'docs', scFolder, 'folder');
    },
  };
}
