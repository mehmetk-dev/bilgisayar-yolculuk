// 7. hafta: Paint, Ekran Alıntısı, Ayarlar
import { flowerGuide, flowerTrace } from './paint-guide.js';
import { K, desktopReady, maxed } from './common.js';

// Çizim şablonu: dersin kılavuz çizgisi tuvalde soluk şablon olarak durur, öğrenci üstünden çizer.
// setTrace doğrudan çağrılır: ensure() açık pencereye args iletmez (browser gibi dersler buna güveniyor).
const paintOpen = (c) => { const w = maxed(c, 'paint'); w?.api?.setTrace?.(''); return w; };
const paintTrace = (k) => (c) => { const w = maxed(c, 'paint'); w?.api?.setTrace?.(flowerTrace(k)); return w; };

export const paint = {
  id: 'paint', icon: '🎨', title: 'Paint ile resim', minutes: 25, stage: 'desktop',
  desc: 'Kalem, renk, fırça, şekiller, yazı, silgi, kaydetme, arka plan yapma.',
  summary: [
    ['Kalem / Fırçalar', 'Sol tuşu basılı tutup çizin'],
    ['Renkler', 'Önce renge tıklayın, sonra çizin'],
    ['Şekiller', 'Çapraz sürükleyerek çizilir'],
    ['Dolgu (boya kovası)', 'Kapalı bir alanın içini boyar'],
    ['Metin (A)', 'Resme yazı ekler'],
    ['Ctrl + Z', 'Son yaptığınızı geri alır'],
    ['Ctrl + S', 'Kaydet (Resimler klasörüne)'],
  ],
  steps: [
    {
      title: 'Paint nedir?',
      html: '<p><b>Paint</b>, Windows\'la birlikte gelen basit bir çizim programıdır. Resim çizmek, fotoğrafa yazı eklemek, ekran görüntüsünü düzenlemek için kullanılır.</p><p>Bu derste araçları tek tek öğrenirken adım adım <b>saksıda bir çiçek</b> çizeceğiz:</p><div class="sc-big" style="text-align:center">🌷 ➜ 🪴</div>',
      setup: (c) => { desktopReady(c); c.d.closeAll(); },
    },
    {
      title: 'Paint\'i açın',
      html: '<p>Masaüstündeki <b>Paint</b> simgesine çift tıklayın (ya da Başlat → Paint).</p>',
      check: (c) => !!c.d.find('paint'),
      on: (ev) => ev.type === 'app-open' && ev.app === 'paint',
    },
    {
      title: 'Kalemle sap çizin',
      html: '<p>Kalem seçili. Sağdaki <b>Renkler</b> bölümünden <b>yeşile</b> tıklayın. Sonra tuvalin <b>ortasında</b>, sol tuşu <b>basılı tutarak</b> yukarıdan aşağıya uzun bir çizgi çizin: bu, çiçeğin <b>sapı</b>.</p>' + flowerGuide(0),
      hint: 'Tuvalin üst yarısının ortasından başlayın, aşağıya doğru çekin; altta saksıya yer kalsın.',
      mouse: '🖱 Bas, tut, çiz',
      setup: paintTrace(0),
      on: (ev, c) => {
        if (ev.type === 'paint-draw') {
          if (ev.colorName !== 'Yeşil') c.note('Bu çizgi yeşil olmadı. Önce üstteki yeşil renge tıklayın, sonra sapı çizin.');
          else if ((c.s.len = (c.s.len || 0) + ev.len) < 150) c.note('Güzel, biraz daha uzatın.');
        }
        return (c.s.len || 0) >= 150;
      },
      done: 'Sap hazır. Kalemle çizmek bu kadar: basılı tut, gezdir, bırak.',
    },
    {
      title: 'Çiçeği çizin',
      html: '<p>Şimdi <b>kırmızıya</b> tıklayın. Sapın <b>tepesine</b>, küçük yuvarlaklar çizerek çiçeğin taç yapraklarını yapın (papatya gibi, ortanın çevresinde 5-6 yuvarlak).</p>' + flowerGuide(1),
      setup: paintTrace(1),
      on: (ev, c) => {
        if (ev.type === 'paint-color') c.note(`Seçili renk: <b>${ev.colorName}</b>`);
        if (ev.type === 'paint-draw' && ev.colorName !== 'Kırmızı') c.note('Bu çizgi başka renkte oldu. Önce kırmızı renge tıklayın.');
        return ev.type === 'paint-draw' && ev.colorName === 'Kırmızı';
      },
    },
    {
      title: 'Fırça ile yapraklar',
      html: '<p><b>Fırçalar</b> bölümündeki fırça simgesine tıklayın, sonra <b>Boyut</b>\'a tıklayıp <b>Kalın</b>\'ı seçin, rengi yeniden <b>yeşil</b> yapın. Sapın iki yanına birer <b>yaprak</b> çizin.</p>' + flowerGuide(2),
      hint: 'Yaprak için sapın ortasından yana doğru kısa, kalın bir çizgi yeter.',
      setup: paintTrace(2),
      on: (ev, c) => {
        if (ev.type === 'paint-draw' && ev.tool === 'brush' && ev.size < 14) c.note('Fırça oldu; şimdi <b>Kalın</b>\'ı da seçip tekrar çizin.');
        return ev.type === 'paint-draw' && ev.tool === 'brush' && ev.size >= 14;
      },
    },
    {
      title: 'Dikdörtgenle saksı',
      html: '<p>Rengi <b>kahverengi</b> yapın ve <b>Şekiller</b> bölümünden <b>Dikdörtgen</b>\'i (boş kare) seçin. Sapın <b>alt ucuna</b> bir saksı çizin: saksının sol üst köşesinden başlayıp sol tuşu basılı tutarak sağ alta doğru <b>çapraz</b> sürükleyin, bırakın.</p>' + flowerGuide(3),
      setup: paintTrace(3),
      on: (ev) => ev.type === 'paint-shape' && ev.shape === 'rect',
      done: 'Saksı yerinde. Oval ve Çizgi de aynı şekilde, çapraz sürükleyerek çizilir.',
    },
    {
      title: 'Saksıyı boyayın',
      html: '<p><b>Araçlar</b> bölümünden <b>Dolgu</b>\'yu (boya kovası) seçin, <b>turuncu</b> renge tıklayın, sonra saksının <b>içine</b> tıklayın.</p>' + flowerGuide(4),
      setup: paintTrace(4),
      on: (ev, c) => {
        if (ev.type === 'paint-fill' && ev.pixels > 200000) c.note('Bütün sayfa boyandı: dikdörtgenin <b>dışına</b> tıkladınız. Ctrl + Z ile geri alıp içine tıklayın.');
        return ev.type === 'paint-fill' && ev.pixels <= 200000;
      },
      done: 'Doldurma, kenarları kapalı bir alanın içini boyar. Çiçeğin ortasını da sarıya boyayabilirsiniz.',
    },
    {
      title: 'Geri alın: Ctrl + Z',
      html: `<p>Bir hata mı yaptınız? ${K('Ctrl', 'Z')} son yaptığınızı geri alır. Deneyin: son yaptığınız şey geri gider. İsterseniz sonra yeniden yaparsınız.</p>`,
      combo: ['Ctrl', 'KeyZ'],
      setup: paintOpen,
      on: (ev) => ev.type === 'paint-undo',
      done: 'Not Defteri\'nde olduğu gibi Paint\'te de Ctrl + Z can simididir.',
    },
    {
      title: 'Yazı ekleyin',
      html: `<p><b>Metin</b> (A harfi) aracını seçin, saksının <b>altına</b> tıklayın, adınızı yazıp ${K('Enter')}'a basın. Resminizin imzası olsun.</p>`,
      setup: paintOpen,
      on: (ev) => ev.type === 'paint-text',
    },
    {
      title: 'Silgi',
      html: '<p><b>Araçlar</b> bölümünden <b>Silgi</b>\'yi (pembe) seçin. Taşan bir çizgi ya da beğenmediğiniz bir yer varsa silin (yoksa boş bir köşede deneyin).</p>',
      setup: paintOpen,
      on: (ev) => ev.type === 'paint-draw' && ev.tool === 'eraser',
    },
    {
      title: 'Kaydedin',
      html: `<ol class="steps"><li>${K('Ctrl', 'S')}'ye basın (ya da pencerenin üstündeki disket simgesi).</li><li><b>Resimler</b> klasörü seçili; dosya adına <b>çiçeğim</b> yazın.</li><li><b>Kaydet</b>'e tıklayın.</li></ol>`,
      combo: ['Ctrl', 'KeyS'],
      setup: paintOpen,
      on: (ev, c) => { if (ev.type === 'save' && ev.app === 'paint') { c.L.pic = ev.name; return true; } return false; },
      done: (c) => `Resminiz <b>${c.L.pic}</b> adıyla Resimler klasörüne kaydedildi.`,
    },
    {
      title: 'Resmi arka plan yapın',
      html: '<p>Paint\'i kapatın. Dosya Gezgini\'ni (📁) açıp <b>Resimler</b>\'e gidin. Resminize <b>sağ tıklayın</b> → <b>Masaüstü arka planı olarak ayarla</b>.</p>',
      mouse: '🖱 Resme sağ tık',
      on: (ev) => ev.type === 'wallpaper' && ev.custom,
      done: 'Masaüstünüzde artık kendi çiçeğiniz var!',
    },
    { final: true, title: 'Tebrikler! 🎉', html: '<p>Paint ile resim yapmayı öğrendiniz.</p>' },
  ],
};

const alintiFile = 'hata-mesaji.png';

function openAlintiExample(c) {
  desktopReady(c);
  let win = c.L.example;
  if (!win?.el.isConnected) c.L.example = win = c.d.open('browser');
  const page = win.el.querySelector('.br-page');
  if (!page.querySelector('.alinti-error')) {
    page.innerHTML = `<div style="padding:16px;max-width:480px;margin:auto;font:15px/1.45 system-ui">
      <p style="margin:0 0 12px"><b>Belge yükleme</b></p>
      <div class="alinti-error" style="width:fit-content;padding:8px 12px;background:#ffebe9;color:#771d17;border:1px solid #d87973;border-radius:6px">
        <b>Belge yüklenemedi</b><br><span>Dosya 5 MB sınırını aşıyor.</span>
      </div>
      <p style="margin:16px 0 0">E-posta<br>ornek@hesap.invalid</p>
      <small>Eğitim örneği · E-posta adresi kurgusaldır.</small>
    </div>`;
  }
  if (win.min) c.d.restore(win, true);
  c.d.focus(win, true);
}

function alintiFitsError(ev, c) {
  const error = c.L.example?.el.querySelector('.alinti-error');
  if (!error || ev.mode !== 'rect' || !ev.rect) return false;
  const screen = c.d.screen.getBoundingClientRect();
  const bounds = error.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return false;
  const { x, y, w, h } = ev.rect;
  const left = screen.left + x, top = screen.top + y;
  const right = left + w, bottom = top + h;
  // Metnin tamamı gerekir. Kutunun etrafında boşluk bırakılabilir.
  const textRects = Array.from(error.querySelectorAll('b, span'), (el) => el.getBoundingClientRect());
  return textRects.every((r) => left <= r.left && top <= r.top && right >= r.right && bottom >= r.bottom)
    && left >= bounds.left - 30 && right <= bounds.right + 30
    && top >= bounds.top - 10 && bottom <= bounds.bottom + 12;
}

export const alinti = {
  id: 'alinti', icon: '✂', title: 'Ekran Alıntısı', minutes: 20, stage: 'desktop',
  progressVersion: 2, restartOnResume: true,
  desc: 'Yardım isterken yalnızca hata mesajını alın, kaydettiğiniz resmi kontrol edin ve hatayı bir cümleyle açıklayın.',
  summary: [
    ['⊞ + Shift + S', 'Gerçek bilgisayarda Ekran Alıntısı kısayolu'],
    ['Dikdörtgen alıntı', 'Hata kutusunu seçin, kişisel bilgileri dışarıda bırakın'],
    ['Ctrl + V', 'Alıntıyı Paint’e yapıştırır'],
    ['Ctrl + S / Ctrl + O', 'Resmi kaydedin ve yeniden açıp kontrol edin'],
    ['Yardım mesajı', 'Hatayı almadan hemen önce ne yaptığınızı bir cümleyle yazın'],
  ],
  steps: [
    {
      title: 'Yardım istemeden önce',
      html: `<p>Belge yüklerken bir hata aldığınızı düşünün. Yardım isteyeceğiniz kişi hem <b>hata mesajını</b> hem de o sırada ne yaptığınızı bilirse sorunu daha kolay anlayabilir.</p>
        <p>Örnek ekranda hata kutusunun altında kurgusal bir e-posta adresi var. Yalnızca hata kutusunu resim olarak alacağız.</p>`,
      setup: openAlintiExample,
    },
    {
      title: 'Ekran Alıntısı’nı açın',
      html: '<p>⊞ <b>Başlat</b>’ı açın, <b>ekran</b> yazın ve <b>Ekran Alıntısı</b>’nı açın.</p>',
      setup: openAlintiExample,
      check: (c) => !!c.d.find('snip'),
      on: (ev) => ev.type === 'app-open' && ev.app === 'snip',
    },
    {
      title: 'Yalnızca hata kutusunu alın',
      html: '<p><b>＋ Yeni</b>’ye tıklayın. Ekran kararınca kırmızı hata kutusunun bir köşesinden karşı köşesine sürükleyin. Kutunun iki satırı da görünsün. E-posta adresini dışarıda bırakın.</p><p>Örnek sayfa kapanırsa <button type="button" class="btn" id="alinti-example">Örneği yeniden aç</button>.</p>',
      mouse: '🖱 Çapraz sürükleyin',
      setup: (c) => {
        delete c.L.clip;
        delete c.L.paintWin;
        delete c.L.saved;
        const prepare = () => { openAlintiExample(c); c.d.ensure('snip'); };
        prepare();
        document.querySelector('#alinti-example').onclick = prepare;
      },
      on: (ev, c) => {
        if (ev.type !== 'snip') return false;
        if (!alintiFitsError(ev, c)) {
          c.note('Tekrar <b>Yeni</b>’ye tıklayın ve <b>Dikdörtgen</b> kipinde kırmızı kutunun kenarlarından sürükleyin. Tüm hata yazısı içeride, e-posta adresi dışarıda kalsın.');
          return false;
        }
        c.L.clip = c.d.imageClip;
        return true;
      },
      done: 'Hata kutusu panoya kopyalandı.',
    },
    {
      title: 'Paint’e yapıştırın',
      html: `<p><b>Başlat</b>’tan <b>Paint</b>’i açın ve ${K('Ctrl', 'V')} ile alıntıyı yapıştırın. <b>Düzenle → Yapıştır</b> yolunu da kullanabilirsiniz.</p>`,
      combo: ['Ctrl', 'KeyV'],
      on: (ev, c) => {
        if (ev.type !== 'paint-paste') return false;
        if (!c.L.clip || c.d.imageClip !== c.L.clip) {
          c.note('<b>Geri</b> ile önceki adıma dönüp hata kutusunun alıntısını tekrar alın.');
          return false;
        }
        c.L.paintWin = ev.win;
        return true;
      },
    },
    {
      title: 'Resmi kaydedin',
      html: `<p>İsterseniz Paint’in <b>Şekiller</b> bölümünden <b>Oval</b> ve <b>kırmızı</b> rengi seçip önemli yerin etrafını, yazı okunacak biçimde işaretleyin.</p>
        <p>${K('Ctrl', 'S')} ile <b>Resimler</b> klasörüne <b>hata-mesaji</b> adıyla kaydedin. PNG uzantısı otomatik eklenir.</p>`,
      combo: ['Ctrl', 'KeyS'],
      on: (ev, c) => {
        if (ev.type !== 'save' || ev.app !== 'paint') return false;
        if (ev.pastedSource !== c.L.clip) {
          c.note('Bu Paint belgesi yalnızca doğru alıntıyı içermelidir. <b>Geri</b> ile yapıştırma adımına dönün. Paint’te <b>Dosya → Yeni</b> deyin ve doğru alıntıyı boş belgeye tekrar yapıştırın.');
          return false;
        }
        if (ev.win !== c.L.paintWin || ev.folder !== 'pictures' || ev.name.toLowerCase() !== alintiFile) {
          c.note('Alıntıyı yapıştırdığınız Paint penceresinde <b>Dosya → Farklı kaydet</b> ile resmi <b>Resimler</b> klasörüne <b>hata-mesaji.png</b> olarak kaydedin.');
          return false;
        }
        c.L.saved = c.d.fs.dialogApi().read(ev.folder, ev.name);
        return true;
      },
    },
    {
      title: 'Kaydedilen resmi yeniden açın',
      html: `<p>Paint’te ${K('Ctrl', 'O')} ile <b>Resimler</b> klasöründeki <b>hata-mesaji.png</b> dosyasını açın. <b>Dosya → Aç</b> menüsünü de kullanabilirsiniz.</p>`,
      combo: ['Ctrl', 'KeyO'],
      on: (ev, c) => {
        if (ev.type !== 'paint-image-loaded') return false;
        if (c.L.saved && ev.content === c.L.saved && ev.folder === 'pictures' && ev.name.toLowerCase() === alintiFile) return true;
        c.note('<b>Resimler</b> klasöründe bu derste kaydettiğiniz <b>hata-mesaji.png</b> dosyasını seçin.');
        return false;
      },
    },
    {
      title: 'Açılan resmi kontrol edin',
      html: '<p>Resimde hata mesajının tamamı okunuyor mu? E-posta adresi dışarıda kaldı mı? İkisini de kontrol edin. Gerekirse <b>Geri</b> düğmesiyle alıntı adımına dönüp resmi yeniden alın.</p>',
      manual: '✔ Kontrol ettim',
    },
    {
      title: 'Hatayı bir cümleyle açıklayın',
      html: `<p>Yardım isteyeceğiniz kişiye yalnızca resmi atmak bazen yetmez; hatanın <b>ne yaparken</b> çıktığını da kısaca yazmak gerekir.</p>
        <p class="mut">Örnek: <i>“Belge yüklerken dosya 5 MB sınırını aşıyor hatası aldım.”</i> (E-posta adresi gibi kişisel bilgi yazmayın.)</p>
        <form id="alinti-message"><label for="alinti-text">Yardım mesajınız</label>
          <textarea id="alinti-text" rows="2" maxlength="180" style="display:block;width:100%;margin:6px 0" placeholder="Örn: Belge yüklerken hata aldım."></textarea>
          <button type="submit" class="btn">Cümleyi kontrol et</button>
        </form>`,
      setup: (c) => {
        const form = document.querySelector('#alinti-message');
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          c.emit('alinti-message', { value: form.querySelector('textarea').value });
        });
      },
      on: (ev, c) => {
        if (ev.type !== 'alinti-message') return false;
        const value = ev.value.trim().toLocaleLowerCase('tr');
        const words = value.split(/\s+/).filter(Boolean);
        if (/[\w.+-]+@[\w.-]+/.test(value)) {
          c.note('E-posta adresini mesajdan çıkarın ve yeniden deneyin.');
        } else if (words.length < 2 || !/(belge|dosya|pdf|evrak|form|resim|foto|yükle|yukle|ekle|gönder|gonder|yolla|kaydet|boyut|mb|sınır|sinir|hata|uyarı|uyari)/.test(value)) {
          c.note('Tek kelime yerine ne yaparken hata aldığınızı kısaca yazın; örneğin: <b>Belge yüklerken hata aldım.</b>');
        } else {
          return true;
        }
        return false;
      },
      done: 'Yardım mesajınız, hatayı hangi işlem sırasında aldığınızı açıkça anlatıyor.',
    },
    {
      final: true, title: 'Tebrikler! 🎉',
      html: `<p>Hata mesajını içeren resmi ve bir cümlelik açıklamanızı birlikte paylaşabilirsiniz. Gerçek bilgisayarda ekran alıntısını ${K('⊞', 'Shift', 'S')} ile başlatabilirsiniz.</p>
        <div class="box">⚠ Göndermeden önce kaydettiğiniz resmi açın. Şifre, kart numarası, kimlik bilgisi veya e-posta adresi görünüyorsa alıntıyı yeniden alın.</div>`,
    },
  ],
};

export const ayarlar = {
  id: 'ayarlar', icon: '⚙', title: 'Ayarlar', minutes: 30, stage: 'desktop',
  desc: 'Arka plan, ses, parlaklık, Wi-Fi\'ye bağlanma, saati ve saat dilimini düzeltme, yazı boyutu, güncelleştirmeler.',
  desktop: { settings: { wifi: false, network: null, autoTime: false, timeOffset: -(2 * 3600e3 + 17 * 60e3) } },
  summary: [
    ['Ayarlar → Kişiselleştirme', 'Arka plan, açık/koyu mod'],
    ['Ayarlar → Sistem', 'Ses düzeyi, ekran parlaklığı'],
    ['Ayarlar → Ağ ve internet', 'Wi-Fi açma, ağa bağlanma (şifre modemin altında)'],
    ['Ayarlar → Saat ve dil', '“Saati otomatik olarak ayarla” açık olmalı'],
    ['Ayarlar → Erişilebilirlik', 'Metin boyutu: yazıları büyütür'],
    ['Ayarlar → Windows Update', 'Güncelleştirmeleri denetle; ertelemeyin'],
    ['⊞ + I', 'Gerçek bilgisayarda Ayarlar\'ı açar'],
  ],
  steps: [
    {
      title: 'Ayarlar uygulaması',
      html: `<p>Bilgisayarın görünüşü, sesi, interneti, saati… hepsi <b>Ayarlar</b>\'dan değiştirilir.</p><p>Açmanın yolları: ⊞ Başlat → ⚙ <b>Ayarlar</b>, ya da gerçek bilgisayarda ${K('⊞', 'I')}.</p>`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); },
    },
    {
      title: 'Ayarlar\'ı açın',
      html: '<p>⊞ Başlat → <b>⚙ Ayarlar</b>.</p>',
      check: (c) => !!c.d.find('settings'),
      on: (ev) => ev.type === 'app-open' && ev.app === 'settings',
    },
    {
      title: 'Arka planı değiştirin',
      html: '<p>Soldan <b>🎨 Kişiselleştirme</b>\'ye tıklayın. Resimlerden <b>Orman</b>\'a tıklayın.</p>',
      setup: (c) => c.d.ensure('settings'),
      on: (ev, c) => {
        if (ev.type === 'wallpaper' && ev.key !== 'orman') c.note(`Arka plan “${ev.name}” oldu. Bu adımda <b>Orman</b>\'ı seçin.`);
        return ev.type === 'wallpaper' && ev.key === 'orman';
      },
      done: 'Masaüstünün arka planı değişti. Pencereyi biraz kenara çekip bakabilirsiniz.',
    },
    {
      title: 'Kendi fotoğrafınız',
      html: '<p>Aynı sayfada <b>🖼 Fotoğraflara göz atın…</b>\'a tıklayın. <b>Resimler</b> klasöründen <b>kedimiz</b> fotoğrafını seçip <b>Aç</b>\'a tıklayın.</p>',
      setup: (c) => { const w = c.d.ensure('settings'); w.api.go('personal'); },
      on: (ev) => ev.type === 'wallpaper' && ev.custom,
      done: 'Torunlarınızın fotoğrafını da böyle arka plan yapabilirsiniz.',
    },
    {
      title: 'Ses düzeyi',
      html: '<p>Soldan <b>🖥 Sistem</b>\'e gidin. <b>Ses düzeyi</b> çubuğunu <b>30</b> civarına çekin, sonra <b>🎵 Sesi dene</b>\'ye tıklayın.</p>',
      setup: (c) => c.d.ensure('settings'),
      on: (ev, c) => {
        if (ev.type === 'sound-test' && ev.volume > 40) c.note(`Ses düzeyi şu an ${ev.volume}. Çubuğu sola çekip 30 civarına getirin.`);
        return ev.type === 'sound-test' && ev.volume <= 40 && ev.volume > 0 && !ev.muted;
      },
      done: 'Sesi kısmak da açmak da buradan ya da görev çubuğundaki 🔊\'dan yapılır.',
    },
    {
      title: 'Sesi kapatıp açın',
      html: '<p><b>Sesi kapat (sessiz)</b> anahtarına tıklayın: <b>Açık</b> olur. <b>🎵 Sesi dene</b>: ses gelmez. Sonra anahtarı tekrar kapatın.</p>',
      setup: (c) => { const w = c.d.ensure('settings'); w.api.go('system'); },
      on: (ev, c) => {
        if (ev.type === 'toggle' && ev.key === 'muted' && ev.on) { c.s.m = true; c.note('Ses kapandı (🔇). Şimdi anahtarı tekrar kapatıp sesi geri açın.'); }
        return !!c.s.m && ev.type === 'toggle' && ev.key === 'muted' && !ev.on;
      },
      done: 'Bilgisayardan ses gelmediğinde önce “sessiz”in açık olup olmadığına bakın.',
    },
    {
      title: 'Ekran parlaklığı',
      html: '<p>Aynı sayfada <b>Ekran</b> bölümündeki <b>☀ Parlaklık</b> çubuğunu <b>60 ile 80 arasına</b> getirin.</p><p class="mut">Masaüstü bilgisayarda parlaklık monitörün düğmelerindedir; bu çubuk görünmeyebilir.</p>',
      setup: (c) => { const w = c.d.ensure('settings'); w.api.go('system'); },
      on: (ev, c) => ev.type === 'setting' && ev.key === 'brightness' && c.d.settings.brightness >= 60 && c.d.settings.brightness <= 80,
      done: 'Parlaklık odaya uygun olmalı: karanlık odada çok parlak ekran gözü yorar. Dizüstünde klavyedeki ☀ tuşları da (çoğu zaman Fn ile) aynı işi yapar.',
    },
    {
      title: 'Wi-Fi\'yi açın',
      html: '<p>Soldan <b>📶 Ağ ve internet</b>\'e gidin. <b>Wi-Fi</b> anahtarı kapalı: tıklayıp açın.</p><p class="mut">Bilgisayarınız modeme kablolu bağlıysa Wi-Fi görünmeyebilir.</p>',
      setup: (c) => c.d.ensure('settings'),
      check: (c) => c.d.settings.wifi,
      on: (ev) => ev.type === 'toggle' && ev.key === 'wifi' && ev.on,
      done: 'Wi-Fi açıldı ve yakındaki ağlar listelendi.',
    },
    {
      title: 'Ağa bağlanın',
      html: `<ol class="steps"><li><b>EvAğı</b>\'nın yanındaki <b>Bağlan</b>\'a tıklayın.</li><li>Şifre olarak <b>evagi2024</b> yazın.</li><li><b>İleri</b>\'ye tıklayın.</li></ol>
        <p class="mut">Gerçekte Wi-Fi şifresi genellikle <b>modemin altındaki etikette</b> yazar.</p>`,
      setup: (c) => { const w = c.d.ensure('settings'); if (!c.d.settings.wifi) c.d.setSetting('wifi', true); w.api.go('network'); },
      check: (c) => c.d.settings.network === 'EvAğı',
      on: (ev, c) => {
        if (ev.type === 'wifi-connect' && !ev.ok) c.warn('Şifre kabul edilmedi. Küçük harflerle <b>evagi2024</b> yazın.');
        if (ev.type === 'wifi-connect' && ev.ok && ev.name !== 'EvAğı') c.note('Bağlandınız ama bu ağ sizin değil. Bağlantıyı kesip EvAğı\'na bağlanın.');
        return ev.type === 'wifi-connect' && ev.ok && ev.name === 'EvAğı';
      },
      done: 'İnternete bağlandınız. Görev çubuğunda 📶 simgesi göründü.',
    },
    {
      title: 'Şifresiz ağlara dikkat',
      html: '<p>Listede <b>Kafe_Ücretsiz</b> gibi şifresiz (açık) ağlar da var. Bu ağlarda <b>bankacılık işlemi yapmayın, şifre girmeyin</b>: aynı ağdaki başkaları görebilir.</p>',
    },
    {
      title: 'Saati düzeltin',
      html: '<p>Görev çubuğundaki saat yanlış! Soldan <b>🕒 Saat ve dil</b>\'e gidin ve <b>Saati otomatik olarak ayarla</b> anahtarını açın.</p>',
      setup: (c) => c.d.ensure('settings'),
      check: (c) => c.d.settings.autoTime,
      on: (ev) => ev.type === 'toggle' && ev.key === 'autoTime' && ev.on,
      done: 'Saat düzeldi. Saat yanlışsa bazı internet siteleri açılmayabilir; bu ayar hep açık kalsın.',
    },
    {
      title: 'Saat dilimi',
      html: '<p>Londra\'daki yakınınızın saatini merak ettiniz. Aynı sayfadaki <b>Saat dilimi</b> listesinden <b>Londra</b>\'yı seçin, sağ alttaki saatin değiştiğini görün, sonra yeniden <b>İstanbul</b> yapın.</p>',
      setup: (c) => { const w = c.d.ensure('settings'); w.api.go('time'); },
      on: (ev, c) => {
        if (ev.type === 'tz' && /Londra/.test(ev.tz)) { c.s.l = true; c.note('Sağ alttaki saat geri gitti. Şimdi yeniden İstanbul.'); }
        return !!c.s.l && ev.type === 'tz' && /İstanbul/.test(ev.tz);
      },
      done: 'Saat yanlış gösteriyorsa bir sebebi de yanlış saat dilimidir. Türkiye için <b>İstanbul</b> seçili olmalı.',
    },
    {
      title: 'Yazıları büyütün',
      html: '<p>Soldan <b>♿ Erişilebilirlik</b>\'e gidin. <b>Metin boyutu</b> çubuğunu <b>%130</b>\'a getirip <b>Uygula</b>\'ya tıklayın.</p>',
      setup: (c) => c.d.ensure('settings'),
      on: (ev) => ev.type === 'text-scale' && ev.value >= 120,
      done: 'Bütün yazılar büyüdü. Gözünüzü yormayan boyutu seçebilirsiniz.',
    },
    {
      title: 'Güncelleştirmeler',
      html: `<p>Soldan <b>🔄 Windows Update</b>\'e gidin ve <b>Güncelleştirmeleri denetle</b>\'ye tıklayın.</p>
        <p class="mut">Güncelleştirmeyi bilgisayar kendisi indirir; bitirmek için yeniden başlatmak gerekir. İşinizi kaydedin, sonra <b>Şimdi yeniden başlat</b>\'a tıklayın. Başlat → Güç menüsünde <b>Güncelleştir ve kapat</b> ya da <b>Güncelleştir ve yeniden başlat</b> yazıyorsa onu seçin; bu normaldir.</p>
        <p class="mut">Açılırken ya da kapanırken <b>“Güncelleştirmeler yapılıyor, bilgisayarınızı kapatmayın”</b> yazarsa sabırla bekleyin. Güç düğmesine basmayın, fişi çekmeyin; bilgisayar bozulabilir.</p>`,
      setup: (c) => c.d.ensure('settings'),
      on: (ev) => ev.type === 'update-check',
      done: 'Güncelleştirmeler güvenlik açıklarını kapatır; ertelemeyin. Bilgisayar “yeniden başlatılması gerekiyor” derse işiniz bitince yeniden başlatın.',
    },
    { final: true, title: 'Tebrikler! 🎉', html: '<p>Ayarlar\'ı kullanmayı öğrendiniz.</p>' },
  ],
};
