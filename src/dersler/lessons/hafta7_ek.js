// 7. hafta ek dersleri: Paint ile ev çizimi, tebrik kartı, ekran alıntısıyla yardım istemek, Ayarlar parkuru
import { houseGuide, cardGuide, houseTrace, cardTrace } from './paint-guide.js';
import { K, desktopReady, maxed } from './common.js';

const paintReady = (c) => { desktopReady(c); c.d.closeAll(); maxed(c, 'paint'); };
// Çizim şablonu: setTrace doğrudan çağrılır (ensure açık pencereye args iletmez)
const paintOpen = (c) => { const w = maxed(c, 'paint'); w?.api?.setTrace?.(''); return w; };
const houseTraceAt = (k) => (c) => { const w = maxed(c, 'paint'); w?.api?.setTrace?.(houseTrace(k)); return w; };
const cardTraceAt = (k) => (c) => { const w = maxed(c, 'paint'); w?.api?.setTrace?.(cardTrace(k)); return w; };
const settingsAt = (page) => (c) => { const w = c.d.ensure('settings'); if (page) w.api.go(page); };

// Paint'te belli bir şekli bekleyen adım
const shape = (kind, test = () => true) => (ev) => ev.type === 'paint-shape' && ev.shape === kind && test(ev);

export const evCiz = {
  id: 'ev-ciz', icon: '🏠', title: 'Paint ile ev çizelim', minutes: 25, stage: 'desktop',
  desc: 'Şekil araçlarıyla bir ev çizmek: gövde, çatı, kapı, güneş, çimen.',
  summary: [
    ['Şekiller: Dikdörtgen', 'Bir köşeden karşı köşeye sürükleyin'],
    ['Şekiller: Çizgi', 'Başlangıçtan bitişe sürükleyin'],
    ['Şekiller: Oval', 'Shift basılıyken tam daire'],
    ['Dolgu (boya kovası)', 'Kapalı şeklin içine tıklayın'],
    ['Fırçalar', 'Kalın ve yumuşak çizgi'],
    ['Ctrl + Z', 'Beğenmediğinizi geri alın'],
  ],
  steps: [
    {
      title: 'Ne çizeceğiz?',
      html: '<p>Şekil araçlarıyla basit bir ev resmi yapacağız: <b>gövde, çatı, kapı, pencereler, güneş ve çimen</b>.</p><p>Beğenmediğiniz her şeyi ' + K('Ctrl', 'Z') + ' ile geri alabilirsiniz.</p>',
      setup: paintReady,
    },
    {
      title: 'Evin gövdesi',
      html: '<p><b>Şekiller</b> bölümünden <b>Dikdörtgen</b>\'i seçin. Tuvalin ortasında, sol üstten sağ alta doğru sürükleyerek <b>büyük</b> bir dikdörtgen çizin.</p>' + houseGuide(0),
      setup: houseTraceAt(0),
      on: (ev, c) => {
        if (shape('rect')(ev) && (ev.w < 120 || ev.h < 80)) c.note('Biraz daha büyük çizin; içine kapı ve pencere sığacak.');
        return shape('rect', (e) => e.w >= 120 && e.h >= 80)(ev);
      },
      done: 'Gövde hazır.',
    },
    {
      title: 'Çatı',
      html: '<p><b>Şekiller</b> bölümünden <b>Çizgi</b>\'yi seçin. Gövdenin sol üst köşesinden yukarı-ortaya, oradan sağ üst köşeye <b>iki çizgi</b> çekerek üçgen bir çatı yapın.</p>' + houseGuide(1),
      setup: houseTraceAt(1),
      on: (ev, c) => {
        if (!shape('line')(ev)) return false;
        c.s.n = (c.s.n || 0) + 1;
        if (c.s.n === 1) c.note('Bir çizgi tamam, şimdi öbür yanı.');
        return c.s.n >= 2;
      },
      done: 'Çatı oldu.',
    },
    {
      title: 'Kapı',
      html: '<p>Rengi <b>kahverengi</b> yapın ve gövdenin altına, ortaya <b>uzun ince</b> bir dikdörtgen çizin: kapı.</p>' + houseGuide(2),
      setup: houseTraceAt(2),
      on: shape('rect', (e) => e.h > e.w),
      done: 'Kapı yerinde.',
    },
    {
      title: 'Pencereler',
      html: '<p>Rengi <b>mavi</b> yapın ve kapının iki yanına iki küçük kare çizin.</p>' + houseGuide(3),
      setup: houseTraceAt(3),
      on: (ev, c) => {
        if (!shape('rect')(ev)) return false;
        c.s.n = (c.s.n || 0) + 1;
        return c.s.n >= 2;
      },
    },
    {
      title: 'Güneş',
      html: '<p>Rengi <b>sarı</b> yapın, <b>Şekiller</b>\'den <b>Oval</b>\'i seçip sağ üst köşeye bir güneş çizin. Sonra <b>Dolgu</b> (boya kovası) ile içine tıklayıp sarıya boyayın.</p>' + houseGuide(4),
      setup: houseTraceAt(4),
      on: (ev, c) => {
        if (shape('ellipse')(ev)) { c.s.e = true; c.note('Güneş çizildi. Şimdi Dolgu aracıyla içine tıklayın.'); }
        return !!c.s.e && ev.type === 'paint-fill';
      },
      done: '☀ Güneş parlıyor.',
    },
    {
      title: 'Gövdeyi boyayın',
      html: '<p>Bir renk seçin (örneğin turuncu) ve <b>Dolgu</b> (boya kovası) ile evin gövdesine, kapı ve pencerelerin dışında bir yere tıklayın.</p>',
      hint: 'Boya bütün tuvale taştıysa çizgilerde boşluk vardır: Ctrl + Z ile geri alın ve boşluğu kapatın.',
      setup: paintOpen,
      on: (ev) => ev.type === 'paint-fill',
    },
    {
      title: 'Çimen',
      html: '<p><b>Fırçalar</b>\'dan fırçayı ve <b>yeşil</b> rengi seçin. Evin altına sola-sağa sürükleyerek çimen çizin.</p>' + houseGuide(5),
      setup: houseTraceAt(5),
      on: (ev) => ev.type === 'paint-draw' && ev.tool === 'brush' && ev.len > 100,
      done: 'Resminiz tamam!',
    },
    {
      title: 'Kaydedin',
      html: `<p>${K('Ctrl', 'S')} ile resmi <b>evim</b> adıyla kaydedin.</p>`,
      setup: paintOpen,
      on: (ev) => ev.type === 'save' && ev.app === 'paint',
      done: (c) => 'Resminiz Resimler klasöründe.',
    },
    { final: true, title: 'Ne güzel bir ev! 🏠', html: '<p>Kullandığınız araçlar:</p>' },
  ],
};

export const tebrikKarti = {
  id: 'tebrik-karti', icon: '🎂', title: 'Paint ile tebrik kartı', minutes: 25, stage: 'desktop',
  desc: 'Orta seviye: arka plan, şekil, yazı, fırça, kaydetme.',
  summary: [
    ['Boş tuvale Dolgu', 'Bütün arka planı boyar'],
    ['Metin (A)', 'Tıklayın, yazın, Enter'],
    ['Boyut', 'Fırçanın ve çizgilerin kalınlığı'],
    ['Ctrl + Z', 'Geri al'],
    ['Sağ tık → Masaüstü arka planı', 'Kartı masaüstüne koyar'],
  ],
  steps: [
    {
      title: 'Doğum günü kartı',
      html: '<p>Bir yakınınız için doğum günü kartı hazırlayacağız: renkli bir arka plan, bir <b>balon</b>, mumlu bir <b>pasta</b> ve <b>İyi ki doğdun!</b> yazısı.</p><div class="sc-big" style="text-align:center">🎈 🎂</div><p>Bu sefer adımlar kısa; araçları önceki dersten hatırlayın. Takılırsanız 💡 İpucu.</p>',
      setup: paintReady,
    },
    {
      title: 'Arka plan rengi',
      html: '<p>Açık bir renk seçip (sarı, pembe…) <b>boş tuvali baştan sona boyayın</b>.</p>',
      hint: 'Araçlardan Dolgu (boya kovası) aracını seçip boş tuvalin herhangi bir yerine bir kez tıklayın.',
      setup: paintOpen,
      on: (ev, c) => {
        if (ev.type === 'paint-fill' && ev.pixels < 20000) c.note('Küçük bir alan boyandı. Boş, beyaz bir yere tıklayın.');
        return ev.type === 'paint-fill' && ev.pixels >= 20000;
      },
    },
    {
      title: 'Bir balon',
      html: '<p>Kartın <b>sol üst</b> tarafına büyükçe bir <b>balon</b> çizin: boyu eninden biraz uzun bir elips. Sonra içini kırmızı ya da mavi boyayın.</p>' + cardGuide(0),
      hint: 'Şekiller\'den Oval ile sürükleyin, sonra renk seçip Dolgu ile içine tıklayın.',
      setup: cardTraceAt(0),
      on: (ev, c) => {
        if (shape('ellipse', (e) => e.w > 40)(ev)) c.s.e = true;
        return !!c.s.e && ev.type === 'paint-fill';
      },
    },
    {
      title: 'Balonun ipi',
      html: '<p>Balonun altından aşağı doğru bir ip çizin. <b>Boyut</b>\'tan <b>İnce</b>\'yi seçmeyi unutmayın.</p>' + cardGuide(1),
      hint: 'Kalem ya da Çizgi aracı. Boyut düğmesi şeridin ortasındadır.',
      setup: cardTraceAt(1),
      on: (ev) => shape('line')(ev) || (ev.type === 'paint-draw' && ev.len > 40),
    },
    {
      title: 'Pasta',
      html: '<p>Kartın <b>alt kısmına</b> bir doğum günü pastası çizin: <b>kahverengi</b> bir dikdörtgen (pasta) ve üstüne dik <b>3 mum</b> (kısa çizgiler). İsterseniz pastanın içini Dolgu ile boyayın.</p>' + cardGuide(2),
      hint: 'Şekiller\'den Dikdörtgen ile pastayı çizin. Sonra Çizgi aracıyla pastanın üst kenarından yukarı doğru üç kısa çizgi çekin.',
      setup: cardTraceAt(2),
      on: (ev, c) => {
        if (shape('rect', (e) => e.w > 60)(ev)) { c.s.pasta = true; c.note('Pasta hazır. Şimdi üstüne üç mum.'); return false; }
        if (!c.s.pasta || !(shape('line')(ev) || (ev.type === 'paint-draw' && ev.len > 15))) return false;
        c.s.mum = (c.s.mum || 0) + 1;
        if (c.s.mum < 3) c.note(`Mum: ${c.s.mum} / 3`);
        return c.s.mum >= 3;
      },
      done: 'Pasta mumlarıyla hazır! İsterseniz mumların ucuna sarı küçük alevler çizin.',
    },
    {
      title: 'Yazı',
      html: '<p><b>Metin</b> (A harfi) aracıyla kartın ortasına <b>İyi ki doğdun!</b> yazın.</p>',
      hint: 'Metin aracını seçin, tuvale tıklayın, yazıp Enter\'a basın.',
      setup: paintOpen,
      on: (ev, c) => {
        if (ev.type !== 'paint-text') return false;
        if (!/doğdun/i.test(ev.text)) { c.note(`“${ev.text}” yazıldı. Kartta <b>İyi ki doğdun!</b> yazsın.`); return false; }
        return true;
      },
      done: 'Kartın mesajı hazır.',
    },
    {
      title: 'Süsleyin ve geri alın',
      html: `<p>Fırçanın <b>kalınlığını değiştirin</b> (Boyut düğmesi) ve kartın kenarlarına süs çizin. Sonra son çizdiğinizi ${K('Ctrl', 'Z')} ile geri alıp yeniden çizin.</p>`,
      setup: paintOpen,
      on: (ev, c) => {
        if (ev.type === 'paint-size') c.s.size = true;
        if (ev.type === 'paint-draw' && c.s.size) c.s.drew = true;
        if (ev.type === 'paint-undo' && c.s.drew) { c.s.undo = true; c.note('Geri alındı. Şimdi yeniden çizin.'); }
        return !!c.s.undo && ev.type === 'paint-draw';
      },
    },
    {
      title: 'Kaydedin',
      html: '<p>Kartı <b>doğum günü kartı</b> adıyla kaydedin.</p>',
      hint: 'Ctrl + S.',
      setup: paintOpen,
      on: (ev) => ev.type === 'save' && ev.app === 'paint',
    },
    {
      title: 'Arka plan yapın',
      html: '<p>Paint\'i kapatın. Dosya Gezgini\'nde <b>Resimler</b>\'deki kartınıza sağ tıklayıp <b>Masaüstü arka planı olarak ayarla</b>\'yı seçin.</p>',
      on: (ev) => ev.type === 'wallpaper' && ev.custom,
      done: 'Kartınız masaüstünde! Gerçekte bu resmi e-postayla ya da mesajla da gönderebilirsiniz.',
    },
    { final: true, title: 'İyi ki doğdun! 🎂', html: '<p>Kartınız hazır:</p>' },
  ],
};

export const alintiPratik = {
  id: 'alinti-pratik', icon: '🆘', title: 'Ekran alıntısıyla yardım istemek', minutes: 20, stage: 'desktop',
  desc: 'Hata sayfasının resmini alıp Paint\'te işaretlemek: yardım isterken en büyük kolaylık.',
  summary: [
    ['⊞ + Shift + S', 'Gerçek bilgisayarda Ekran Alıntısı'],
    ['Alanı sürükleyin', 'Yalnızca gerekli kısmı alın'],
    ['Ctrl + V', 'Paint\'e, e-postaya, WhatsApp\'a yapıştırır'],
    ['Kırmızı daire', 'Sorunlu yeri gösterir'],
    ['Dikkat', 'Şifre, kart numarası görünen ekranların resmini paylaşmayın'],
  ],
  steps: [
    {
      title: 'Bir sorun çıktı',
      html: '<p>Belediyenin randevu sayfasına girmek istediniz ama sayfa açılmadı. Torununuza sormak istiyorsunuz. Anlatmak yerine <b>ekranın resmini</b> göndermek çok daha kolaydır.</p>',
      setup: (c) => { desktopReady(c); c.d.closeAll(); maxed(c, 'browser', { url: 'www.belediye-randevu.com.tr' }); },
    },
    {
      title: 'Ekran Alıntısı\'nı açın',
      html: '<p>Başlat\'tan arayarak <b>Ekran Alıntısı</b>\'nı açın.</p>',
      hint: 'Başlat → “alıntı” yazın → Enter.',
      on: (ev) => ev.type === 'app-open' && ev.app === 'snip',
    },
    {
      title: 'Hata yazısının resmini alın',
      html: '<p><b>＋ Yeni</b>\'ye tıklayın. Ekran soluklaşınca hata yazısının olduğu bölgeyi <b>çapraz sürükleyerek</b> seçin.</p>',
      hint: 'Sol tuşu basılı tutun, hata yazısının sol üstünden sağ altına doğru sürükleyip bırakın.',
      on: (ev, c) => {
        if (ev.type === 'snip-cancel' && ev.small) c.note('Alan çok küçüktü; biraz daha büyük sürükleyin.');
        return ev.type === 'snip';
      },
      done: 'Resim panoya alındı.',
    },
    {
      title: 'Paint\'e yapıştırın',
      html: `<p>Paint'i açın ve ${K('Ctrl', 'V')} ile yapıştırın.</p>`,
      on: (ev) => ev.type === 'paint-paste',
    },
    {
      title: 'Sorunlu yeri işaretleyin',
      html: '<p><b>Kırmızı</b> rengi ve <b>Şekiller</b>\'den <b>Oval</b>\'i seçip hata yazısının çevresine bir daire çizin.</p>',
      on: (ev, c) => {
        if (shape('ellipse')(ev) && ev.colorName !== 'Kırmızı') c.note(`Daire ${ev.colorName.toLowerCase()} oldu. Kırmızı daha dikkat çeker: Ctrl + Z, kırmızıyı seçip yeniden çizin.`);
        return shape('ellipse', (e) => e.colorName === 'Kırmızı')(ev);
      },
      done: 'Bakan kişi sorunu hemen görür.',
    },
    {
      title: 'Kaydedin',
      html: '<p>Resmi <b>hata mesajı</b> adıyla kaydedin.</p>',
      hint: 'Ctrl + S.',
      on: (ev) => ev.type === 'save' && ev.app === 'paint',
      done: 'Resimler klasörüne kaydedildi; artık e-postaya ya da mesaja ekleyebilirsiniz.',
    },
    {
      title: 'Gerçek hayatta',
      html: `<ol class="steps"><li>${K('⊞', 'Shift', 'S')} ile alanı seçin.</li><li>WhatsApp Web'de ya da e-postada mesaj kutusuna tıklayıp ${K('Ctrl', 'V')}.</li><li>Altına kısaca ne yapmaya çalıştığınızı yazın.</li></ol>
        <div class="box">⚠ Ekranda şifre, kart numarası ya da kimlik bilgisi görünüyorsa o resmi kimseyle paylaşmayın.</div>`,
    },
    { final: true, title: 'Tebrikler! 🎉', html: '<p>Yardım istemenin en kolay yolunu öğrendiniz:</p>' },
  ],
};

export const ayarlarParkur = {
  id: 'ayarlar-parkur', icon: '🏁', title: 'Ayarlar parkuru', minutes: 30, stage: 'desktop', parkur: true,
  desc: 'Orta seviye: 15 görev, yönlendirme yok. Süreler tutulur.',
  steps: [
    {
      title: 'Ayarlar parkuru',
      html: '<p>Ayarlar ve Windows araçlarında öğrendiklerinizi <b>15 görevle</b> tekrar edeceğiz. Nasıl yapılacağı yazmıyor; takılırsanız 💡 İpucu.</p><div class="box">Eğitmen notu: son ekranda her görevin süresi görünür.</div>',
      setup: (c) => { desktopReady(c); c.d.closeAll(); },
    },
    { title: '1. Ayarlar\'ı açın', html: '<p><b>Ayarlar</b> uygulamasını açın.</p>', hint: 'Başlat → ⚙ Ayarlar.', on: (ev) => ev.type === 'app-open' && ev.app === 'settings' },
    { title: '2. Koyu mod', html: '<p><b>Koyu modu</b> açın.</p>', hint: 'Kişiselleştirme → Renkler → Koyu mod.', setup: settingsAt(), on: (ev) => ev.type === 'toggle' && ev.key === 'dark' && ev.on },
    { title: '3. Arka plan', html: '<p>Masaüstü arka planını <b>Orman</b> yapın.</p>', hint: 'Kişiselleştirme → Arka plan.', setup: settingsAt(), on: (ev) => ev.type === 'wallpaper' && ev.key === 'orman' },
    {
      title: '4. Parlaklık', html: '<p>Ekran parlaklığını <b>60 ile 80 arasına</b> getirin.</p>', hint: 'Sistem → Ekran → Parlaklık çubuğu.', setup: settingsAt(),
      on: (ev, c) => ev.type === 'setting' && ev.key === 'brightness' && c.d.settings.brightness >= 60 && c.d.settings.brightness <= 80,
    },
    { title: '5. Yazıları büyütün', html: '<p>Metin boyutunu <b>en az %120</b> (ör. %130) yapıp uygulayın.</p>', hint: 'Erişilebilirlik → Metin boyutu çubuğu → Uygula.', setup: settingsAt(), on: (ev) => ev.type === 'text-scale' && ev.value >= 120 },
    { title: '6. Eski boyuta dönün', html: '<p>Metin boyutunu yeniden <b>%100</b> yapın.</p>', setup: settingsAt(), leave: (c) => { c.d.settings.textScale = 100; c.d.applySettings(); }, on: (ev) => ev.type === 'text-scale' && ev.value === 100 },
    {
      title: '7. Açık ağa bağlanın', html: '<p>Bir kafedesiniz: <b>Kafe_Ücretsiz</b> ağına bağlanın.</p>', hint: 'Ağ ve internet → Kafe_Ücretsiz → Bağlan. Çıkan uyarıyı okuyun.',
      setup: (c) => { if (!c.d.settings.wifi) { c.d.settings.wifi = true; c.d.applySettings(); } const w = c.d.ensure('settings'); w.api.onSettings?.(); },
      on: (ev) => ev.type === 'wifi-connect' && ev.ok && /Kafe/.test(ev.name),
      done: 'Bağlandınız; ama bu ağ şifresiz ve güvensiz. Burada banka işlemi yapmayın!',
    },
    {
      title: '8. Ev ağına dönün', html: '<p>Eve döndünüz: <b>EvAğı</b>\'na bağlanın. Şifre modemin altında yazıyor: <b>evagi2024</b></p>', hint: 'EvAğı → Bağlan → şifreyi yazıp İleri.',
      setup: (c) => { if (!c.d.settings.wifi) { c.d.settings.wifi = true; c.d.applySettings(); } const w = c.d.ensure('settings'); w.api.onSettings?.(); },
      on: (ev, c) => {
        if (ev.type === 'wifi-connect' && !ev.ok) c.note('Şifre yanlış. Büyük-küçük harfe dikkat ederek yeniden yazın: evagi2024');
        return ev.type === 'wifi-connect' && ev.ok && ev.name === 'EvAğı';
      },
    },
    {
      title: '9. Saat dilimi', html: '<p>Londra\'daki oğlunuzun saatini merak ettiniz. Saat dilimini <b>Londra</b> yapın, saatin değiştiğini görün, sonra yeniden <b>İstanbul</b> yapın.</p>', hint: 'Saat ve dil → Saat dilimi listesi.', setup: settingsAt(),
      on: (ev, c) => {
        if (ev.type === 'tz' && /Londra/.test(ev.tz)) { c.s.l = true; c.note('Sağ alttaki saat 3 saat geri gitti. Şimdi yeniden İstanbul.'); }
        return !!c.s.l && ev.type === 'tz' && /İstanbul/.test(ev.tz);
      },
    },
    {
      title: '10. Fare: çift tıklama hızı',
      html: '<p><b>Ek fare ayarları</b>’nı açın, <b>çift tıklama hızını 3 veya daha az</b> yapıp klasör kutusuna çift tıklayarak deneyin.</p>',
      hint: 'Bluetooth ve cihazlar → Fare → Ek fare ayarları → Çift tıklama hızı çubuğunu 3 veya altına çekip klasöre çift tıklayın.',
      setup: (c) => { c.d.settings.dblSpeed = 8; c.d.applySettings(); const w = c.d.ensure('settings'); w.api.mouseProps?.(false); w.api.onSettings?.(); },
      leave: (c) => { c.d.find('settings')?.api?.mouseProps?.(false); },
      on: (ev, c) => {
        if (ev.type === 'dbl-speed' && ev.speed > 3) c.note(`Hız şu an ${ev.speed}. 3 veya daha küçük yapın.`);
        if (ev.type === 'dbl-test' && ev.speed > 3) { c.warn('Klasör açıldı ama hız hâlâ yüksek. 3 veya daha az yapıp tekrar deneyin.'); return false; }
        return ev.type === 'dbl-test' && ev.speed <= 3;
      },
    },
    {
      title: '11. Bluetooth kulaklık',
      html: '<p><b>Bluetooth</b>’u açın ve <b>Kablosuz Kulaklık K-30</b> cihazına bağlanın.</p>',
      hint: 'Bluetooth ve cihazlar → Bluetooth anahtarını açın → ＋ Cihaz ekle → Kablosuz Kulaklık K-30 → Bağlan.',
      setup: (c) => { c.d.settings.bluetooth = false; c.d.settings.btDevices = []; c.d.applySettings(); const w = c.d.ensure('settings'); w.api.onSettings?.(); },
      on: (ev, c) => {
        if (ev.type === 'bt-unknown') { c.note('Tanımadığınız cihaza bağlanmayın; Kablosuz Kulaklık K-30’u seçin.'); return false; }
        if (ev.type !== 'bt-pair') return false;
        if (ev.unknown) { c.warn('Tanımadığınız cihaza bağlandınız. Kaldırıp Kablosuz Kulaklık K-30’a bağlanın.'); return false; }
        return /Kulaklık/.test(ev.name);
      },
    },
    {
      title: '12. Oturum açma PIN’i',
      html: '<p>Hesabınıza 4–6 rakamlı güvenli bir <b>PIN</b> ekleyin (1234 ya da 1111 olmasın).</p>',
      hint: 'Hesaplar → PIN (Windows Hello) → Ekle → aynı PIN’i iki kutuya yazıp Kaydet.',
      setup: (c) => { c.d.settings.pin = ''; c.d.applySettings(); const w = c.d.ensure('settings'); w.api.onSettings?.(); },
      on: (ev, c) => {
        if (ev.type !== 'pin-set') return false;
        if (!ev.ok) { c.warn('PIN kaydedilemedi. 4–6 rakam, iki kutu aynı ve 1234/1111 gibi kolay olmasın.'); return false; }
        return true;
      },
    },
    { title: '13. Güncelleştirmeler', html: '<p>Bilgisayarın güncel olup olmadığını <b>denetleyin</b>.</p>', hint: 'Windows Update → Güncelleştirmeleri denetle.', setup: settingsAt(), on: (ev) => ev.type === 'update-check' },
    {
      title: '14. Denetim Masası: güç',
      html: '<p><b>Denetim Masası</b>’nı açın ve <b>Güç Seçenekleri</b>’nden <b>Ekranı kapat</b> süresini <b>5 dakika</b> yapıp kaydedin.</p>',
      hint: 'Başlat → "denetim" yazıp Denetim Masası’nı açın → Güç Seçenekleri → Ekranı kapat: 5 dakika → Değişiklikleri kaydet.',
      setup: (c) => { c.d.settings.screenOff = 10; const old = c.d.find('denetim'); if (old) c.d.close(old); },
      on: (ev, c) => {
        if (ev.type !== 'cp-power') return false;
        if (ev.screenOff === 5) return true;
        c.warn(`Ekranı kapat süresi ${ev.screenOff} dakika olarak kaydedildi. 5 dakika seçip Değişiklikleri kaydet’e basın.`);
        return false;
      },
    },
    {
      title: '15. Masaüstüne kısayol',
      html: '<p>Dosya Gezgini’nde <b>Belgeler</b> içindeki <b>Faturalar</b> klasörünün <b>masaüstüne kısayolunu</b> oluşturun.</p>',
      hint: 'Dosya Gezgini → Belgeler → Faturalar’a sağ tık → Diğer seçenekleri göster → Gönder → Masaüstü (kısayol oluştur).',
      setup: (c) => { const w = maxed(c, 'explorer', { folder: 'docs' }); if (w?.api?.folder !== 'docs') w?.api?.go?.('docs'); },
      on: (ev) => ev.type === 'shortcut' && /Faturalar/.test(ev.target),
    },
    { final: true, title: 'Parkur bitti! 🏁', html: '<p>Bütün ayarları ve Windows araçlarını kendiniz kullandınız.</p>' },
  ],
};
