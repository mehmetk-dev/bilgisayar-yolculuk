// 16. hafta: Canva ile tasarım — sosyal medya gönderisi, baskı afişi ve işletme duyuru parkuru.
import { desktopReady, maxed, norm } from './common.js';
import { rehberSoru } from './kalip.js';
import { CANVA_HOST } from '../apps/siteler-canva.js';
import { test } from './testler.js';

const br = (c, url) => { const w = maxed(c, 'browser'); if (url) w.api.go(url, 'link'); return w; };
const TR_MAP = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' };
const fold = (s) => norm(s).replace(/[çğıöşü]/g, (c) => TR_MAP[c]);

export const canvaGiris = {
  id: 'canva-giris',
  icon: '🎨',
  title: 'Canva ile ilk sosyal medya gönderisi',
  minutes: 25,
  stage: 'desktop',
  restartOnResume: true,
  desc: 'Canva’da hazır şablon seçmek, metinleri ve renkleri düzenlemek, PNG olarak indirip kontrol etmek.',
  summary: [
    ['Canva', 'Tarayıcıda çalışan, hazır şablonlarla afiş ve sosyal medya görseli hazırlama aracı'],
    ['Şablon', 'Sıfırdan çizmek yerine hazır düzen seçip metin ve rengi kendinize uyarlarsınız'],
    ['Kontrast', 'Koyu zeminde açık yazı, açık zeminde koyu yazı okunaklılığı sağlar'],
    ['PNG', 'Instagram, WhatsApp ve web paylaşımları için en uygun görsel biçimi'],
    ['İndirilenler', 'Canva’dan indirdiğiniz dosya bilgisayarınızın İndirilenler klasörüne düşer'],
  ],
  steps: [
    {
      title: 'Tasarım için pahalı program gerekmez',
      html: `<p>İşletmeniz, kursunuz ya da bir mahalle etkinliği için afiş veya Instagram gönderisi hazırlamak istediğinizde profesyonel tasarım programları bilmeniz gerekmez. <b>Canva</b>, tarayıcıda çalışan ve hazır şablonlarla dakikalar içinde düzenli görseller üretmenizi sağlayan bir araçtır.</p>
        <p>Bu derste gerçeğine çok benzeyen alıştırma <b>Canva</b> ekranında ilk gönderinizi hazırlayıp bilgisayarınıza indireceksiniz.</p>`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); br(c); },
    },
    {
      title: 'Canva’yı açın',
      html: `<p>Tarayıcının adres çubuğuna <b>${CANVA_HOST}</b> yazıp Enter’a basın.</p>`,
      hint: 'Üstteki adres çubuğuna tıklayın, www.canva.com yazıp Enter tuşuna basın.',
      on: (ev) => ev.type === 'web-nav' && ev.host === CANVA_HOST,
      done: 'Canva açıldı. Solda Şablonlar, Metin, Bileşenler ve Arka Plan araçları; ortada ise tasarım tuvaliniz var.',
    },
    {
      title: 'Hazır bir şablon seçin',
      html: '<p>Sıfırdan başlamak yerine sol paneldeki <b>Şablonlar</b> bölümünden <b>Kafe Kampanyası</b> şablonuna tıklayın.</p>',
      hint: 'Sol panelde “Kafe Kampanyası” kartına tıklayın.',
      on: (ev) => ev.type === 'canva-template' && ev.id === 'kafe',
      done: 'Şablon tuvale yerleşti. Dikkat edin: oran otomatik olarak kare (1080 × 1080 px) Instagram gönderisine ayarlandı.',
    },
    {
      title: 'Başlığı kendi işletmenize göre değiştirin',
      html: '<p>Sol menüden <b>Metin</b> sekmesine tıklayın (ya da tuvaldeki başlığa tıklayın). <b>Ana başlık</b> kutusuna <b>Mahalle Kahvesi</b> yazıp <b>Metni güncelle</b> düğmesine basın.</p>',
      hint: 'Sol raydaki “T Metin” düğmesine basın, Ana başlık alanını “Mahalle Kahvesi” yapıp Metni güncelle’ye tıklayın.',
      on: (ev) => ev.type === 'canva-text' && fold(ev.title).includes('mahalle kahvesi'),
      done: 'Başlık güncellendi. Aynı yerden alt başlığı ve adres satırını da dilediğiniz gibi değiştirebilirsiniz.',
    },
    {
      title: 'Arka plan rengini deneyin',
      html: '<p>Sol raydan <b>Arka Plan</b> sekmesine geçin ve <b>Orman Yeşili</b> rengini seçin. Üst çubuktaki <b>✓ Okunaklı</b> göstergesine dikkat edin.</p>',
      hint: 'Sol rayda 🖼 Arka Plan → Orman Yeşili kutusuna tıklayın.',
      on: (ev) => ev.type === 'canva-bg' && ev.id === 'yesil',
      done: 'Koyu yeşil zeminde beyaz yazı çok net okunuyor. Canva’da marka renginizi tek tıkla böyle değiştirebilirsiniz.',
    },
    {
      title: 'PNG olarak indirin',
      html: '<p>Tasarımınız hazır! Sağ üstteki <b>Paylaş / İndir</b> düğmesine tıklayın. Dosya türünün <b>PNG</b> olduğundan emin olup <b>⬇ İndir (PNG)</b> düğmesine basın.</p>',
      hint: 'Sağ üst köşedeki beyaz “Paylaş / İndir” düğmesine tıklayın, açılan kutuda PNG seçiliyken İndir’e basın.',
      on: (ev) => ev.type === 'canva-download' && ev.ext === 'png',
      done: 'Harika! Görseliniz İndirilenler klasörüne PNG olarak kaydedildi.',
    },
    {
      title: 'İndirilen dosyayı kontrol edin',
      html: '<p>Gerçek hayatta paylaşmadan önce indirilen dosyayı bir kez açıp bakmak iyi alışkanlıktır. <b>Dosya Gezgini</b>’ni açıp <b>İndirilenler</b> klasörüne gidin.</p>',
      hint: 'Görev çubuğundaki sarı klasör simgesine tıklayın, soldan İndirilenler’i seçin.',
      on: (ev, c) => (ev.type === 'nav' && ev.folder === 'downloads') || (ev.type === 'app-open' && ev.app === 'explorer' && c.d.find('explorer')?.api?.folder === 'downloads'),
      done: 'Dosyanız İndirilenler’de görünüyor. Artık WhatsApp’tan ya da sosyal medyadan paylaşmaya hazır.',
    },
    rehberSoru({
      title: 'Sosyal medya için hangi biçim?',
      html: '<p>Instagram’da veya WhatsApp durumunda paylaşacağınız bir görseli Canva’dan hangi dosya türüyle indirirsiniz?</p>',
      opts: ['PNG (resim dosyası)', 'XLSX (hesap tablosu)', 'DOCX (Word belgesi)'],
      ok: 0,
      wrong: 'Sosyal medya ve WhatsApp görsel (resim) dosyalarını doğrudan gösterir.',
      why: 'Doğru: ekran ve sosyal medya paylaşımlarında PNG net ve keskin sonuç verir.',
    }),
    { final: true, title: 'Tebrikler! 🎉', html: '<p>Canva’da şablon seçip düzenlediniz ve sosyal medya için PNG çıktısı aldınız.</p>' },
  ],
};

export const canvaAfis = {
  id: 'canva-afis',
  icon: '🖌',
  title: 'Baskı için A4 afiş, kontrast ve PDF çıktısı',
  minutes: 25,
  stage: 'desktop',
  restartOnResume: true,
  desc: 'Dikey A4 afiş hazırlamak, kötü renk kontrastını düzeltmek, rozet eklemek ve PDF Baskı çıktısını incelemek.',
  summary: [
    ['A4 Dikey', 'Duvar, pano ve vitrin baskıları için dikey oran seçilir'],
    ['Kontrast', 'Açık zemin + açık yazı uzaktan hiç okunmaz; en az 4,5 kontrast oranı arayın'],
    ['Bilgi sırası', 'Ana başlık alt yazıdan belirgin biçimde büyük olmalı'],
    ['Rozet', '“Ücretsiz”, “%20 İndirim” gibi dikkat çekici bilgiyi ayrı etiketle vurgulayın'],
    ['PDF Baskı', 'Matbaa veya yazıcıya göndermeden önce PDF indirip PDF Okuyucu’da kontrol edin'],
  ],
  steps: [
    {
      title: 'Ekrandan kâğıda geçiş',
      html: `<p>Sosyal medya gönderisi ile duvara asılacak bir afişin kuralları farklıdır. Baskı afişi genellikle <b>A4 dikey</b> hazırlanır, uzaktan okunması için başlık büyük tutulur ve matbaaya <b>PDF Baskı</b> olarak gönderilir.</p>
        <p>Bu derste bir mahalle etkinliği için A4 afiş hazırlayıp PDF olarak inceleyeceğiz.</p>`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); br(c, CANVA_HOST); },
    },
    {
      title: 'Dikey A4 şablonunu seçin',
      html: '<p>Sol paneldeki <b>Şablonlar</b> listesinden <b>Etkinlik Afişi</b> şablonuna tıklayın.</p>',
      hint: 'Şablonlar sekmesinde “Etkinlik Afişi” (A4 Baskı) kartına tıklayın.',
      on: (ev) => ev.type === 'canva-template' && ev.id === 'etkinlik',
      done: 'A4 dikey tuval açıldı. Kenardaki kesikli çizgi baskı güvenliği içindir; yazılar bunun içinde kalmalı.',
    },
    {
      title: 'Kötü kontrastı fark edin ve düzeltin',
      html: '<p>Üst çubuktaki <b>Yazı rengi</b> dairelerinden <b>Altın Sarısı</b>’na tıklayın; krem zeminde nasıl zor okunduğunu görün (⚠ uyarısı çıkar). Sonra okunaklı olması için tekrar <b>Lacivert</b> veya <b>Koyu Gri</b> yapın.</p>',
      hint: 'Önce sarı daireye tıklayıp uyarıyı görün, ardından koyu lacivert veya koyu gri daireye tıklayın.',
      on: (ev, c) => {
        if (ev.type !== 'canva-color') return false;
        if (ev.contrast < 4.5) { c.s.sawBad = true; c.note('Gördüğünüz gibi açık krem üzerinde sarı yazı neredeyse kayboluyor. Şimdi koyu bir yazı rengi seçin.'); return false; }
        return !!c.s.sawBad;
      },
      done: 'İşte bu! Koyu yazı açık zeminde hemen öne çıktı ve ✓ Okunaklı göstergesi yandı.',
    },
    {
      title: 'Başlığı uzaktan okunacak kadar büyütün',
      html: '<p>Pano başından geçerken ilk göze çarpan şey başlıktır. Üst araç çubuğundaki <b>+</b> düğmesiyle başlık boyutunu <b>en az 36 px</b> yapın.</p>',
      hint: 'Üst çubukta “Yazı boyutu” yanındaki + düğmesine birkaç kez basın.',
      on: (ev) => ev.type === 'canva-size' && ev.size >= 36,
      done: 'Başlık artık alt yazıdan belirgin biçimde büyük; göz önce etkinliğin adını yakalıyor.',
    },
    {
      title: 'Konum rozeti ekleyin',
      html: '<p>Sol raydan <b>✨ Bileşenler</b> sekmesine geçin ve <b>📍 KÜLTÜR MERKEZİ</b> rozetini seçin.</p>',
      hint: 'Sol raydaki ✨ Bileşenler → 📍 KÜLTÜR MERKEZİ düğmesine tıklayın.',
      on: (ev) => ev.type === 'canva-badge' && ev.badge === 'konum',
      done: 'Rozet eklendi. Önemli tek bir bilgiyi rozetle ayırmak afişi çok daha düzenli gösterir.',
    },
    {
      title: 'PDF Baskı olarak indirin',
      html: '<p>Sağ üstten <b>Paylaş / İndir</b>’i açın. Dosya adını <b>Kitap-Takasi-Afis</b> yapın, dosya türü olarak <b>PDF Baskı</b>’yı seçip <b>⬇ İndir (PDF)</b> düğmesine basın.</p>',
      hint: 'Paylaş / İndir → Dosya adı kutusuna Kitap-Takasi-Afis yazın → PDF Baskı → İndir (PDF).',
      on: (ev, c) => {
        if (ev.type !== 'canva-download') return false;
        if (ev.ext !== 'pdf') { c.warn('Baskı için dosya türünü PDF Baskı seçin.'); return false; }
        if (fold(ev.name).replace(/\.pdf$/i, '').replace(/\s+/g, '') !== 'kitaptakasiafis') { c.warn('Dosya adını Kitap-Takasi-Afis olarak yazıp indirin.'); return false; }
        return true;
      },
      done: 'PDF baskı dosyası İndirilenler klasörüne indi.',
    },
    {
      title: 'Baskı öncesi PDF’yi açıp kontrol edin',
      html: '<p>Matbaaya ya da yazıcıya göndermeden önce PDF’yi mutlaka açıp bakın. <b>Dosya Gezgini → İndirilenler</b> içinde <b>Kitap-Takasi-Afis.pdf</b> dosyasına çift tıklayın.</p>',
      hint: 'Dosya Gezgini’ni açın, İndirilenler’e gidin ve Kitap-Takasi-Afis.pdf dosyasına çift tıklayın.',
      on: (ev, c) => ev.type === 'app-open' && ev.app === 'pdf' && fold(c.d.fs.get(ev.args?.node)?.name || '').replace(/\s+/g, '') === 'kitaptakasiafis.pdf',
      done: 'Afişiniz PDF Okuyucu’da net bir şekilde açıldı. Yazılar kesilmemiş, renkler okunaklı.',
    },
    { final: true, title: 'Harika iş! 🎉', html: '<p>Artık baskıya hazır A4 afiş tasarlayıp PDF kontrolü yapabiliyorsunuz.</p>' },
  ],
};

export const canvaParkur = {
  id: 'canva-parkur',
  icon: '🏁',
  title: 'Parkur: İşletme kampanyası hazırla ve e-postayla gönder',
  minutes: 30,
  stage: 'desktop',
  parkur: true,
  restartOnResume: true,
  desc: 'Canva’da kampanya görseli tasarla, PNG indir ve E-posta ile ek olarak gönder.',
  summary: [
    ['Uçtan uca akış', 'Tasarla → Uygun biçimde indir → E-posta ile ek olarak gönder'],
    ['Kontrol', 'Göndermeden önce başlık, tarih ve okunaklılığı mutlaka gözden geçirin'],
  ],
  steps: [
    {
      title: 'Gerçek bir işletme görevi',
      html: `<p>Bir kırtasiye dükkânı hafta sonu kampanyası duyuracak. Göreviniz:</p>
        <ol><li>Canva’da <b>Mağaza Duyurusu</b> şablonunu açın.</li>
        <li>Başlığı <b>Okula Dönüş İndirimi</b> yapın ve <b>%20 İNDİRİM</b> rozetinin göründüğünden emin olun.</li>
        <li><b>Kampanya.png</b> adıyla indirin.</li>
        <li>E-posta uygulamasıyla <b>reklam@ornek.com</b> adresine ek olarak gönderin.</li></ol>`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); br(c, CANVA_HOST); },
    },
    {
      title: 'Kampanya şablonunu açın',
      html: '<p>Canva’da <b>Mağaza Duyurusu</b> şablonunu seçin.</p>',
      hint: 'Sol panelde Şablonlar → Mağaza Duyurusu.',
      on: (ev) => ev.type === 'canva-template' && ev.id === 'indirim',
      done: 'Şablon hazır. Şimdi başlığı güncelleyin.',
    },
    {
      title: 'Başlığı güncelleyin',
      html: '<p><b>Metin</b> sekmesinden Ana başlığı <b>Okula Dönüş İndirimi</b> yapıp <b>Metni güncelle</b>’ye basın.</p>',
      hint: 'Sol rayda T Metin → Ana başlık: Okula Dönüş İndirimi → Metni güncelle.',
      on: (ev) => ev.type === 'canva-text' && fold(ev.title).includes('okula donus'),
      done: 'Başlık güncellendi.',
    },
    {
      title: 'Kampanya.png olarak indirin',
      html: '<p>Sağ üstten <b>Paylaş / İndir</b>’i açın. Dosya adını <b>Kampanya</b> yapın, <b>PNG</b> seçiliyken <b>İndir</b>’e basın.</p>',
      hint: 'Paylaş / İndir → Dosya adı: Kampanya → PNG → İndir (PNG).',
      on: (ev, c) => {
        if (ev.type !== 'canva-download') return false;
        if (ev.ext !== 'png' || fold(ev.name) !== 'kampanya.png') { c.warn('Dosya adını Kampanya yapıp PNG olarak indirin.'); return false; }
        if (ev.contrast < 4.5) { c.warn('Yazı ve zemin kontrastı düşük; okunaklı bir renk seçin.'); return false; }
        return true;
      },
      done: 'Kampanya.png İndirilenler klasörüne indi. Şimdi e-posta ile gönderme zamanı.',
    },
    {
      title: 'E-posta ile gönderin',
      html: '<p><b>E-posta</b> uygulamasını açın. Alıcı <b>reklam@ornek.com</b>, konu <b>Hafta sonu kampanyası</b> olsun. Kısa bir mesaj yazıp <b>İndirilenler → Kampanya.png</b> dosyasını ekleyin ve gönderin.</p>',
      hint: 'Başlat → E-posta → Yeni posta → Dosya ekle → İndirilenler → Kampanya.png.',
      on: (ev, c) => {
        if (ev.type !== 'mail-send') return false;
        const okTo = ev.toList.length === 1 && fold(ev.toList[0]) === 'reklam@ornek.com';
        const okSub = fold(ev.subject).includes('kampanya');
        const okAtt = ev.attachments.some((a) => fold(a) === 'kampanya.png');
        if (!okTo || !okSub || !okAtt) {
          c.warn('Alıcıyı (reklam@ornek.com), konuyu ve Kampanya.png ekini kontrol edin.');
          return false;
        }
        return true;
      },
      done: 'Tasarım hazırlandı, indirildi ve ek olarak başarıyla gönderildi!',
    },
    { final: true, title: 'Parkur tamamlandı! 🏆', html: '<p>Baştan sona bir kampanya görseli hazırlayıp teslim ettiniz.</p>' },
  ],
};

export const odev16 = {
  id: 'odev16',
  icon: '🏠',
  title: '16. hafta ev uygulaması',
  stage: 'scene',
  minutes: 20,
  desc: 'Kendi bilgisayarınızda ücretsiz Canva hesabıyla veya PowerPoint ile bir duyuru görseli hazırlayın.',
  steps: [
    { title: 'Hazırlık', html: '<p>Gerçek ya da hayalî bir etkinlik seçin (ör. mahalle kermesi, aile yemeği, küçük işletme duyurusu).</p>', scene: (el) => { el.className = 'sc sc-info'; el.innerHTML = '<div class="sc-big">🎨</div><p>Etkinlik adı, tarih, saat ve yer bilgilerini bir kâğıda not alın.</p>'; } },
    { title: 'Tasarım', html: '<p>canva.com’da ücretsiz hesapla bir Instagram gönderisi ya da A4 afiş şablonu seçin. Bilgilerinizi yazıp kontrastı kontrol edin.</p>', scene: (el) => { el.className = 'sc sc-info'; el.innerHTML = '<div class="sc-big">🖌</div><p>Koyu zemin + açık yazı veya açık zemin + koyu yazı kuralına uyun.</p>'; } },
    { title: 'İndirme ve kontrol', html: '<p>Sosyal medya için PNG, yazıcıdan çıkarmak için PDF Baskı olarak indirin. İndirilenler klasöründen açıp yazım hatası var mı kontrol edin.</p>', scene: (el) => { el.className = 'sc sc-info'; el.innerHTML = '<div class="sc-big">✅</div><p>İsteğe bağlı ev çalışmasıdır; sonucu eğitmeninize gösterebilirsiniz.</p>'; } },
    { final: true, title: 'Elinize sağlık!', html: '<p>Kendi tasarımınızı hazırladınız.</p>', scene: (el) => { el.className = 'sc sc-info'; el.innerHTML = '<div class="sc-big">🎉</div><p>Tasarımınızı paylaşmaya hazırsınız.</p>'; } },
  ],
  summary: [['Ev uygulaması', 'Canva ile kendi duyuru görselinizi PNG veya PDF olarak hazırlayın']],
};

export const test16 = test({
  id: 'test16',
  no: 16,
  title: '16. hafta testi',
  desc: 'Canva ile tasarım, kontrast ve çıktı biçimleri üzerine kısa tekrar.',
  qs: [
    { t: 'Biçim', q: 'Instagram ve WhatsApp paylaşımları için Canva’dan hangi dosya türünü indirmek en uygundur?', opts: ['PNG', 'XLSX', 'TXT'], ok: 0, why: 'PNG ekran ve sosyal medya paylaşımları için net resim üretir.' },
    { t: 'Baskı', q: 'Matbaaya veya yazıcıya göndereceğiniz A4 afişi hangi biçimde indirmelisiniz?', opts: ['PDF Baskı', 'MP3', 'ZIP'], ok: 0, why: 'PDF Baskı yazıları ve düzeni her yazıcıda aynı korur.' },
    { t: 'Kontrast', q: 'Açık krem rengi bir afiş zemininde hangi yazı rengi en rahat okunur?', opts: ['Koyu lacivert', 'Açık sarı', 'Beyaz'], ok: 0, why: 'Açık zeminle koyu yazı yüksek kontrast oluşturur.' },
    { t: 'Oran', q: 'Instagram kare gönderisi için hangi boyut doğrudur?', opts: ['1080 × 1080 px', '1080 × 1920 px', '21 × 29,7 cm'], ok: 0, why: 'Kare gönderide genişlik ve yükseklik eşittir.' },
    { t: 'Şablon', q: 'Canva’da şablon kullanmanın en büyük faydası nedir?', opts: ['Düzen, boşluk ve hizalamayı baştan kurmakla uğraşmadan hızlıca profesyonel görünüm elde etmek', 'Bilgisayarı hızlandırmak', 'İnternet faturasını düşürmek'], ok: 0, why: 'Hazır şablonlar tasarım dengesini korur; siz yalnız içeriği uyarlarsınız.' },
    { t: 'Kenar payı', q: 'Baskı afişinde yazıları kenarlardan biraz içeride tutmak neden önemlidir?', opts: ['Kesim ve yazdırma sırasında yazıların kenardan kesilmesini önlemek için', 'Dosya boyutunu büyütmek için', 'Yazı rengini değiştirmek için'], ok: 0, why: 'Yazıcılar sayfanın en uç kenarına basamayabilir; kenar boşluğu yazıyı korur.' },
  ],
});
