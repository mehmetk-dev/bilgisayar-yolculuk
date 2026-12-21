// 20. hafta: Google Formlar — kayıt/anket formu oluşturma, önizleme testi, yanıt grafiği ve link paylaşımı.
import { desktopReady, maxed, norm } from './common.js';
import { rehberSoru } from './kalip.js';
import { GFORMS_HOST } from '../apps/siteler-gforms.js';
import { test } from './testler.js';

const br = (c, url) => { const w = maxed(c, 'browser'); if (url) w.api.go(url, 'link'); return w; };
const TR_MAP = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' };
const fold = (s) => norm(s).replace(/[çğıöşü]/g, (c) => TR_MAP[c]);

export const gformsKur = {
  id: 'gforms-kur',
  icon: '📋',
  title: 'Google Formlar ile kayıt formu oluşturmak',
  minutes: 25,
  stage: 'desktop',
  restartOnResume: true,
  desc: 'Başlık koymak, çoktan seçmeli soru eklemek, zorunlu alan işaretlemek ve katılımcı önizlemesinde denemek.',
  summary: [
    ['Google Formlar', 'Veli toplantısı, kurs kaydı, sipariş veya anket toplamanın en kolay yolu'],
    ['Çoktan seçmeli (◯)', 'Katılımcının yalnızca TEK bir seçenek seçmesini sağlar'],
    ['Onay kutuları (☐)', 'Birden fazla seçeneğin aynı anda işaretlenmesine izin verir'],
    ['Zorunlu (*)', 'Önemli sorunun boş geçilmesini engeller'],
    ['👁 Önizleme', 'Formu paylaşmadan önce bir katılımcı gibi doldurup mutlaka test edin'],
  ],
  steps: [
    {
      title: 'WhatsApp grubunda kaybolan listelere son',
      html: `<p>Bir etkinlik, kurs ya da veli toplantısı için kimlerin geleceğini WhatsApp mesajlarından tek tek toplamak çok yorucudur. <b>Google Formlar</b> ile 2 dakikada bir kayıt formu açarsınız; herkes linke tıklayıp doldurur, yanıtlar otomatik olarak grafik ve tabloya düşer.</p>
        <p>Bu derste gerçeğine çok benzeyen <b>Google Formlar</b> ekranında kendi kayıt formunuzu kurup test edeceksiniz.</p>`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); br(c); },
    },
    {
      title: 'Google Formlar’ı açın',
      html: `<p>Tarayıcının adres çubuğuna <b>${GFORMS_HOST}</b> yazıp Enter’a basın.</p>`,
      hint: 'Adres çubuğuna forms.google.com yazıp Enter tuşuna basın.',
      on: (ev) => ev.type === 'web-nav' && (ev.host === GFORMS_HOST || ev.host === 'docs.google.com'),
      done: 'Google Formlar açıldı. Üstte Sorular, Yanıtlar ve Ayarlar sekmeleri; ortada ise form kartlarınız var.',
    },
    {
      title: 'Formunuza başlık verin',
      html: '<p>En üstteki mor şeritli kartta “Başlıksız form” yazısına tıklayıp <b>Kurs Kayıt Formu</b> yazın.</p>',
      hint: '“Başlıksız form” alanını seçip Kurs Kayıt Formu yazın.',
      on: (ev) => ev.type === 'gforms-title' && fold(ev.title).includes('kurs kayit'),
      done: 'Formunuzun adı artık üst çubukta da görünüyor.',
    },
    {
      title: 'Yeni bir çoktan seçmeli soru ekleyin',
      html: '<p>Alttaki <b>＋ Yeni soru ekle</b> düğmesine basın. Yeni soru otomatik olarak <b>Çoktan seçmeli (◯)</b> açılacak.</p>',
      hint: 'Soru kartının altındaki “＋ Yeni soru ekle” düğmesine tıklayın.',
      on: (ev) => ev.type === 'gforms-add-q' && ev.count >= 2,
      done: 'İkinci soru kartı eklendi. Şimdi bu soruyu düzenleyelim.',
    },
    {
      title: 'Soruyu yazın ve Zorunlu yapın',
      html: '<p>Yeni eklediğiniz sorunun metnini <b>Hangi oturuma katılacaksınız?</b> yapın, seçenekleri <b>Sabah</b> ve <b>Öğle</b> olarak yazın ve kartın sağ altındaki <b>Zorunlu</b> anahtarını açın.</p>',
      hint: 'Soru kutusuna “Hangi oturuma katılacaksınız?”, seçeneklere Sabah ve Öğle yazın; sağ alttaki Zorunlu düğmesini mor (açık) yapın.',
      on: (ev) => {
        if (ev.type !== 'gforms-question') return false;
        const opts = (ev.options || []).map(fold);
        return ev.type === 'gforms-question' && ev.required && opts.some((o) => o.includes('sabah')) && opts.some((o) => o.includes('ogle'));
      },
      done: 'Soru zorunlu yapıldı! Katılımcılar artık oturum seçmeden formu gönderemez.',
    },
    {
      title: 'Önizleme ile formu kendiniz deneyin',
      html: '<p>Sağ üstteki <b>👁 Önizleme</b> düğmesine tıklayın. Katılımcı ekranında adınızı yazıp bir oturum seçin ve <b>Gönder</b> düğmesine basın.</p>',
      hint: 'Üst sağdan 👁 Önizleme → Adınız Soyadınız ve oturum seçimi → Gönder.',
      on: (ev) => ev.type === 'gforms-preview-submit',
      done: '“Yanıtınız kaydedildi.” mesajını gördünüz! Üstelik bu deneme yanıtı hemen Yanıtlar sekmesine eklendi.',
    },
    { final: true, title: 'Tebrikler! 🎉', html: '<p>Google Formlar’da profesyonel bir kayıt formu oluşturup katılımcı gözüyle test ettiniz.</p>' },
  ],
};

export const gformsYanitPaylas = {
  id: 'gforms-yanit-paylas',
  icon: '📊',
  title: 'Yanıtları incelemek, formu kapatmak ve link paylaşmak',
  minutes: 25,
  stage: 'desktop',
  restartOnResume: true,
  desc: 'Gelen yanıtları grafikle görmek, CSV/Excel’e aktarmak, kontenjan dolunca formu kapatmak ve kısa linki e-postayla göndermek.',
  summary: [
    ['Yanıtlar sekmesi', 'Kaç kişinin hangi seçeneği işaretlediğini anında yüzdeli grafikle gösterir'],
    ['Tabloya aktar', 'Tüm yanıtları Excel’de açılacak tablo (.csv) olarak indirmenizi sağlar'],
    ['Yanıt kabul ediliyor', 'Kontenjan dolunca kapatılır; mevcut yanıtlar silinmez, yeni giriş durur'],
    ['Kısa URL', '“Gönder → URL’yi kısalt” ile uzun karmaşık adres yerine kısa forms.gle linki alınır'],
  ],
  steps: [
    {
      title: 'Formu paylaştıktan sonra ne olur?',
      html: `<p>Formu hazırlamak işin ilk yarısıdır. Asıl kolaylık <b>Yanıtlar</b> sekmesinde başlar: gelen kayıtları grafikle izler, tek tıkla tabloya indirir ve kontenjan dolduğunda yeni başvuruları kapatırsınız.</p>`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); br(c, GFORMS_HOST); },
    },
    {
      title: 'Yanıtlar sekmesini açın',
      html: '<p>Üst ortadaki <b>Yanıtlar</b> sekmesine tıklayın ve gelen 3 kaydın dağılım grafiğini inceleyin.</p>',
      hint: 'Üst çubukta “Sorular”ın yanındaki “Yanıtlar” sekmesine tıklayın.',
      on: (ev) => ev.type === 'gforms-tab' && ev.tab === 'yanitlar',
      done: 'Sabah ve Öğle dağılımı anında yüzdeli grafik ve katılımcı listesi olarak karşınızda.',
    },
    {
      title: 'Yanıtları tabloya aktarın',
      html: '<p>Katılımcı listesini bilgisayarınızda saklamak için yeşil <b>📗 Yanıtları tabloya aktar (.csv)</b> düğmesine basın.</p>',
      hint: 'Yanıtlar kartının sağ üstündeki yeşil düğmeye tıklayın.',
      on: (ev) => ev.type === 'gforms-export',
      done: 'Form-Yanitlari.csv İndirilenler klasörüne kaydedildi; Excel’de açıp düzenleyebilirsiniz.',
    },
    {
      title: 'Kontenjan doldu: formu kapatın',
      html: '<p>Başvurular sona erdi. <b>Yanıt kabul ediliyor</b> anahtarına tıklayıp formu yeni yanıtlara kapatın. (Eski yanıtların silinmediğine dikkat edin!)</p>',
      hint: '“Yanıt kabul ediliyor” yazısının yanındaki mor anahtara tıklayıp kapalı yapın.',
      on: (ev) => ev.type === 'gforms-accept' && ev.accepting === false,
      done: 'Form yeni yanıtlara kapatıldı, eski 3 kayıt ise aynen duruyor.',
    },
    {
      title: 'Kısa paylaşım bağlantısını kopyalayın',
      html: '<p>Sağ üstteki mor <b>Gönder</b> düğmesine basın. <b>URL’yi kısalt</b> kutusunu işaretleyin ve <b>Bağlantıyı kopyala</b> düğmesine tıklayın.</p>',
      hint: 'Sağ üstten Gönder → URL’yi kısalt kutusunu işaretle → Bağlantıyı kopyala.',
      on: (ev, c) => {
        if (ev.type !== 'gforms-copy') return false;
        if (!ev.short) { c.warn('Önce “URL’yi kısalt” kutusunu işaretleyip kısa bağlantıyı kopyalayın.'); return false; }
        return true;
      },
      done: 'Kısa bağlantı (https://forms.gle/kurs2026) kopyalandı! Artık WhatsApp’ta veya e-postada çok daha temiz görünür.',
    },
    rehberSoru({
      title: '“Erişim izni iste” hatası neden çıkar?',
      html: '<p>Hazırladığınız bir Google Formunun linkini gruba attınız ama herkes “İzin gerekiyor” hatası alıyor. Sorun nerededir?</p>',
      opts: ['Ayarlar’da erişim “Yalnızca davetliler” seçili kalmıştır; “Bağlantıya sahip herkes” yapılmalıdır', 'Formun rengi mor olduğu için', 'URL kısaltılmadığı için'],
      ok: 0,
      wrong: 'Paylaşım izinleri formun ya da Drive dosyasının kimler tarafından açılacağını belirler.',
      why: 'Doğru: dışarıdan herkesin dolduracağı formlarda erişim “Bağlantıya sahip herkes” olmalıdır.',
    }),
    { final: true, title: 'Harika! 🎉', html: '<p>Artık Google Formlar’da yanıtları yönetebilir, tabloya alabilir ve sorunsuz paylaşabilirsiniz.</p>' },
  ],
};

export const gformsParkur = {
  id: 'gforms-parkur',
  icon: '🏁',
  title: 'Parkur: Veli toplantısı formu kur ve davet e-postası gönder',
  minutes: 30,
  stage: 'desktop',
  parkur: true,
  restartOnResume: true,
  desc: 'Veli toplantısı kayıt formu oluştur, zorunlu soru ekle, kısa linki kopyalayıp e-postayla paylaş.',
  summary: [
    ['Uçtan uca akış', 'Formu kur → Önizlemede dene → Kısa bağlantıyı al → E-posta ile duyur'],
  ],
  steps: [
    {
      title: 'Gerçek hayat görevi: veli toplantısı kaydı',
      html: `<p>Okul veli grubu için toplantı katılım formu hazırlayacaksınız:</p>
        <ol><li>Form başlığını <b>Veli Toplantısı</b> yapın.</li>
        <li>Yeni bir soru ekleyip <b>Zorunlu</b> yapın.</li>
        <li><b>Gönder → URL’yi kısalt → Bağlantıyı kopyala</b> ile kısa linki alın.</li>
        <li><b>E-posta</b> ile <b>veliler@ornek.com</b> adresine kısa linki (<code>forms.gle/kurs2026</code>) içeren daveti gönderin.</li></ol>`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); br(c, GFORMS_HOST); },
    },
    {
      title: 'Başlığı “Veli Toplantısı” yapın',
      html: '<p>Form başlığına <b>Veli Toplantısı</b> yazın.</p>',
      hint: 'Mor şeritli karttaki başlık kutusuna Veli Toplantısı yazın.',
      on: (ev) => ev.type === 'gforms-title' && fold(ev.title).includes('veli toplantisi'),
      done: 'Başlık hazır.',
    },
    {
      title: 'Zorunlu bir katılım sorusu ekleyin',
      html: '<p><b>＋ Yeni soru ekle</b> düğmesine basın ve yeni sorunun <b>Zorunlu</b> anahtarını açın.</p>',
      hint: '＋ Yeni soru ekle → sağ alttaki Zorunlu anahtarını açın.',
      on: (ev) => ev.type === 'gforms-question' && ev.required && ev.id >= 2,
      done: 'Katılım sorusu zorunlu yapıldı.',
    },
    {
      title: 'Kısa bağlantıyı kopyalayın',
      html: '<p><b>Gönder</b> → <b>URL’yi kısalt</b> → <b>Bağlantıyı kopyala</b> adımlarını uygulayın.</p>',
      hint: 'Sağ üstten Gönder → URL’yi kısalt kutusunu işaretle → Bağlantıyı kopyala.',
      on: (ev) => ev.type === 'gforms-copy' && ev.short,
      done: 'Kısa link kopyalandı. Şimdi davet e-postasını gönderin.',
    },
    {
      title: 'Davet e-postasını gönderin',
      html: '<p><b>E-posta</b> uygulamasını açın. Alıcı <b>veliler@ornek.com</b>, konu <b>Veli toplantısı kaydı</b> olsun. Mesaja kopyaladığınız kısa linki (<b>forms.gle/kurs2026</b>) yapıştırıp gönderin.</p>',
      hint: 'Başlat → E-posta → Yeni posta → veliler@ornek.com → mesajın içine forms.gle/kurs2026 yazın veya Ctrl + V ile yapıştırın.',
      on: (ev, c) => {
        if (ev.type !== 'mail-send') return false;
        const okTo = ev.toList.length === 1 && fold(ev.toList[0]) === 'veliler@ornek.com';
        const okLink = fold(ev.body).includes('forms.gle');
        if (!okTo || !okLink) { c.warn('Alıcıyı veliler@ornek.com yapın ve mesajda forms.gle/kurs2026 bağlantısına yer verin.'); return false; }
        return true;
      },
      done: 'Kusursuz! Formunuz kuruldu, kısaltıldı ve gruba davet e-postası gönderildi.',
    },
    { final: true, title: 'Parkur tamamlandı! 🏆', html: '<p>Artık her türlü etkinlik, sipariş ve toplantı için kendi çevrimiçi formlarınızı kolayca hazırlayabilirsiniz.</p>' },
  ],
};

export const odev20 = {
  id: 'odev20',
  icon: '🏠',
  title: '20. hafta ev uygulaması',
  stage: 'scene',
  minutes: 20,
  desc: 'Kendi Google hesabınızla forms.google.com’da 3 soruluk küçük bir aile/arkadaş buluşma anketi hazırlayın.',
  steps: [
    { title: 'Formu kurun', html: '<p>Ad Soyad (kısa yanıt, zorunlu), Gün tercihi (çoktan seçmeli) ve Notunuz (isteğe bağlı) sorularını ekleyin.</p>', scene: (el) => { el.className = 'sc sc-info'; el.innerHTML = '<div class="sc-big">📋</div><p>Kendi kendinize bir kez doldurup Yanıtlar sekmesinde grafiği görün.</p>'; } },
    { title: 'Kısa link alın', html: '<p>Gönder → Bağlantı → URL’yi kısalt adımıyla kısa linki kopyalayıp bir yakınınıza test için gönderin.</p>', scene: (el) => { el.className = 'sc sc-info'; el.innerHTML = '<div class="sc-big">🔗</div><p>İsteğe bağlı ev çalışmasıdır; sonucu eğitmeninize gösterebilirsiniz.</p>'; } },
    { final: true, title: 'Elinize sağlık!', html: '<p>Tüm 20 haftalık programı başarıyla tamamladınız.</p>', scene: (el) => { el.className = 'sc sc-info'; el.innerHTML = '<div class="sc-big">🎉</div><p>Tebrikler!</p>'; } },
  ],
  summary: [['Ev uygulaması', 'Gerçek bir Google Formu oluşturup önizlemede test edin']],
};

export const test20 = test({
  id: 'test20',
  no: 20,
  title: '20. hafta testi',
  desc: 'Google Formlar soru türleri, zorunlu alan, yanıt yönetimi ve paylaşım üzerine kısa tekrar.',
  qs: [
    { t: 'Soru türü', q: 'Katılımcının yalnızca TEK bir oturum (Sabah veya Öğle) seçmesini istiyorsanız hangi soru türünü kullanırsınız?', opts: ['Çoktan seçmeli (◯)', 'Onay kutuları (☐)', 'Paragraf'], ok: 0, why: 'Çoktan seçmeli (yuvarlak düğme) tek tercih almanızı sağlar.' },
    { t: 'Zorunlu alan', q: 'Bir soruda “Zorunlu” anahtarını açmak ne işe yarar?', opts: ['Katılımcı bu soruyu yanıtlamadan formu gönderemez', 'Form otomatik silinir', 'Sorunun rengi değişir'], ok: 0, why: 'Zorunlu alanlar eksik bilgiyle gönderim yapılmasını önler.' },
    { t: 'Önizleme', q: 'Formu gruba göndermeden önce 👁 Önizleme düğmesine neden basmalısınız?', opts: ['Katılımcının gözünden görüp olası yazım veya seçenek hatalarını önceden yakalamak için', 'İnterneti hızlandırmak için', 'Yanıtları silmek için'], ok: 0, why: 'Önizleme ile formu bizzat deneyerek hataları paylaşmadan düzeltirsiniz.' },
    { t: 'Formu kapatma', q: 'Kontenjan dolduğunda “Yanıt kabul ediliyor” anahtarını kapatırsanız mevcut yanıtlara ne olur?', opts: ['Mevcut yanıtlar korunur, yalnızca yeni yanıt gönderilmesi durur', 'Tüm eski yanıtlar silinir', 'Form tamamen yok olur'], ok: 0, why: 'Yanıt alımını kapatmak eski kayıtları silmez.' },
    { t: 'Kısa URL', q: 'Gönder penceresindeki “URL’yi kısalt” seçeneği ne sağlar?', opts: ['Uzun ve karmaşık adres yerine WhatsApp ve e-postada derli toplu duran kısa bir bağlantı verir', 'Formdaki soruları kısaltır', 'Yanıt sayısını azaltır'], ok: 0, why: 'Kısa forms.gle bağlantısı mobilde ve mesajlarda çok daha temiz görünür.' },
    { t: 'Paylaşım', q: 'Form linkini tıklayanlar “Erişim izni iste” uyarısı görüyorsa ne yapmalısınız?', opts: ['Erişim ayarını “Bağlantıya sahip herkes” olarak güncellemek', 'Formu silip baştan yazmak', 'Bilgisayarı yeniden başlatmak'], ok: 0, why: 'Kısıtlı erişim ayarı dışarıdaki kişilerin formu açmasını engeller.' },
  ],
});
