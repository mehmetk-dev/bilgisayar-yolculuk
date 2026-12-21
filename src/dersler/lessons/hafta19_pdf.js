// 19. hafta: iLovePDF ile PDF yönetimi — birleştirme, sıkıştırma ve fotoğrafları tek PDF yapıp gönderme.
import { desktopReady, maxed, put, norm } from './common.js';
import { rehberSoru } from './kalip.js';
import { ILOVEPDF_HOST } from '../apps/siteler-ilovepdf.js';
import { test } from './testler.js';

const br = (c, url) => { const w = maxed(c, 'browser'); if (url) w.api.go(url, 'link'); return w; };
const TR_MAP = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' };
const fold = (s) => norm(s).replace(/[çğıöşü]/g, (c) => TR_MAP[c]);

export const pdfBirlestir = {
  id: 'ilovepdf-birlestir',
  icon: '📑',
  title: 'iLovePDF ile PDF birleştirme ve sıralama',
  minutes: 25,
  stage: 'desktop',
  restartOnResume: true,
  desc: 'Ayrı duran CV, diploma ve sertifika PDF’lerini doğru sırayla tek bir başvuru dosyasında birleştirmek.',
  summary: [
    ['iLovePDF', 'Program kurmadan tarayıcıda PDF birleştirme, sıkıştırma, bölme ve dönüştürme aracı'],
    ['Sıralama', 'Birleştirmeden önce ◀ ▶ oklarıyla kapak/özgeçmiş en başa gelecek şekilde sırayı düzenleyin'],
    ['Kontrol', 'İndirilen birleşik PDF’yi PDF Okuyucu’da açıp sayfa sayısını doğrulayın'],
    ['Güvenlik', 'Çok gizli resmî belgeleri bilmediğiniz rastgele sitelere yüklemeyin'],
  ],
  steps: [
    {
      title: '“Belgeleri tek PDF olarak yükleyin” sorunu',
      html: `<p>İş başvurusu, burs, okul kaydı ya da e-Devlet işlemlerinde sistemler sık sık <b>“Tüm belgeleri tek bir PDF dosyasında birleştirip yükleyin”</b> ister.</p>
        <p>Belgeler klasörünüzde ayrı duran <b>Ozgecmis.pdf</b> ve <b>Sertifika.pdf</b> dosyalarını alıştırma <b>iLovePDF</b> sitesinde tek belge yapacağız.</p>`,
      setup: (c) => {
        desktopReady(c);
        c.d.closeAll();
        put(c, 'docs', 'Ozgecmis.pdf', 'file', { format: 'pdf', sizeKb: 420, pages: ['<h3>Özgeçmiş · Ahmet Yılmaz</h3><p>Ofis ve Bilgisayar İşletmenliği mezunu.</p>'] });
        put(c, 'docs', 'Sertifika.pdf', 'file', { format: 'pdf', sizeKb: 510, pages: ['<h3>Başarı Sertifikası</h3><p>Bilgisayar İşletmenliği Kursu tamamlandı.</p>'] });
        br(c);
      },
    },
    {
      title: 'iLovePDF’yi açın',
      html: `<p>Tarayıcının adres çubuğuna <b>${ILOVEPDF_HOST}</b> yazıp Enter’a basın.</p>`,
      hint: 'Adres çubuğuna www.ilovepdf.com yazıp Enter tuşuna basın.',
      on: (ev) => ev.type === 'web-nav' && ev.host === ILOVEPDF_HOST,
      done: 'iLovePDF açıldı. Ana sayfada en çok kullanılan 4 araç var: Birleştir, Sıkıştır, JPG’den PDF’ye ve Böl.',
    },
    {
      title: 'PDF Birleştir aracına girin',
      html: '<p>Kırmızı ikonlu <b>PDF Birleştir</b> kartına tıklayın.</p>',
      hint: 'Ana sayfadaki ilk kart olan “PDF Birleştir”e tıklayın.',
      on: (ev) => ev.type === 'ilp-tool' && ev.tool === 'merge',
      done: 'Şimdi bilgisayardan birleştirilecek PDF’leri seçeceğiz.',
    },
    {
      title: 'İki PDF dosyasını seçin',
      html: '<p><b>PDF dosyalarını seç</b> düğmesine tıklayın. Açılan listeden hem <b>Ozgecmis.pdf</b> hem <b>Sertifika.pdf</b> dosyalarını seçip <b>Tamam</b>’a basın.</p>',
      hint: 'PDF dosyalarını seç → Ozgecmis.pdf ve Sertifika.pdf üzerine tıklayın → Tamam.',
      on: (ev) => ev.type === 'ilp-pick' && ev.tool === 'merge' && ev.files.includes('Ozgecmis.pdf') && ev.files.includes('Sertifika.pdf'),
      done: 'İki belge çalışma alanına geldi. Özgeçmiş ilk sırada, sertifika ikinci sırada görünüyor.',
    },
    {
      title: 'Dosya adını verip birleştirin',
      html: '<p>Sağ paneldeki <b>Çıktı dosya adı</b> kutusuna <b>Basvuru-Dosyam</b> yazın ve alttaki kırmızı <b>PDF Birleştir →</b> düğmesine basın.</p>',
      hint: 'Sağ panelde “Çıktı dosya adı”nı Basvuru-Dosyam yapıp kırmızı PDF Birleştir → düğmesine tıklayın.',
      on: (ev, c) => {
        if (ev.type !== 'ilp-process' || ev.tool !== 'merge') return false;
        if (ev.order[0] !== 'Ozgecmis.pdf') { c.warn('Ozgecmis.pdf ilk sırada olmalı; ◀ okuyla başa alın.'); return false; }
        return true;
      },
      done: 'İki ayrı dosya 2 sayfalık tek PDF hâline getirildi!',
    },
    {
      title: 'Birleştirilmiş PDF’yi indirin ve açın',
      html: '<p>Önce kırmızı <b>⬇ … dosyasını indir</b> düğmesine tıklayın; ardından <b>Dosya Gezgini → İndirilenler</b> klasöründen indirdiğiniz PDF’ye çift tıklayıp kontrol edin.</p>',
      hint: 'Önce iLovePDF’deki indir düğmesine basın, sonra Dosya Gezgini → İndirilenler içindeki PDF’yi çift tıklayın.',
      on: (ev, c) => {
        if (ev.type === 'ilp-download' && ev.tool === 'merge') { c.s.dlOk = true; c.note('Dosya İndirilenler’e indi! Şimdi Dosya Gezgini → İndirilenler içinden açıp 2 sayfa olduğunu doğrulayın.'); return false; }
        return !!c.s.dlOk && ev.type === 'app-open' && ev.app === 'pdf';
      },
      done: 'Harika! Üstte “Sayfa 1 / 2” görünüyor; iki belgeniz tek dosyada birleşti.',
    },
    { final: true, title: 'Tebrikler! 🎉', html: '<p>Artık birden fazla PDF belgesini doğru sırayla tek dosya yapabilirsiniz.</p>' },
  ],
};

export const pdfSikistir = {
  id: 'ilovepdf-sikistir',
  icon: '🗜',
  title: 'Büyük PDF dosyasını sıkıştırmak (2 MB sınırına indirmek)',
  minutes: 25,
  stage: 'desktop',
  restartOnResume: true,
  desc: '6,4 MB’lık taranmış belgeyi okunaklılığını bozmadan 2 MB sınırının altına indirmek.',
  summary: [
    ['Boyut sınırı', 'Resmî başvuru siteleri ve e-postalar sıkça 2 MB veya 5 MB sınırı koyar'],
    ['Önerilen sıkıştırma', 'Hem boyutu ciddi ölçüde küçültür (%70+) hem yazıları net bırakır'],
    ['Aşırı sıkıştırma', 'Çok küçük yapar ama küçük yazıları ve imzaları bulanıklaştırabilir'],
    ['Aslı koruyun', 'Sıkıştırılan kopya yeni adla iner; orijinal dosyanız Belgeler’de güvende kalır'],
  ],
  steps: [
    {
      title: '“Dosya boyutu en fazla 2 MB olabilir” hatası',
      html: `<p>Telefonla çekilmiş veya tarayıcıdan yüksek çözünürlüklü taranmış bir PDF kolayca <b>6–10 MB</b> olabilir. Yükleme ekranı “En fazla 2 MB” dediğinde belgeyi yeniden taramanıza gerek yok: <b>PDF Sıkıştır</b> ile saniyeler içinde küçültebilirsiniz.</p>`,
      setup: (c) => {
        desktopReady(c);
        c.d.closeAll();
        put(c, 'docs', 'Basvuru-Tarama.pdf', 'file', {
          format: 'pdf',
          sizeKb: 6554, // ~6.4 MB
          pages: [
            '<h3>Kayıt Başvuru Formu (Tarama)</h3><p>Ad Soyad: Ahmet Yılmaz · Başvuru No: 2026-412</p>',
            '<h3>İkametgâh ve İmza Sayfası</h3><p>Onaylı belge · İmza alanı net okunmalıdır.</p>',
          ],
        });
        br(c, ILOVEPDF_HOST);
      },
    },
    {
      title: 'PDF Sıkıştır aracını açın',
      html: '<p>iLovePDF ana sayfasında yeşil ikonlu <b>PDF Sıkıştır</b> kartına tıklayın.</p>',
      hint: 'Yeşil ikonlu “PDF Sıkıştır” kartına tıklayın.',
      on: (ev) => ev.type === 'ilp-tool' && ev.tool === 'compress',
      done: 'Sıkıştırma aracı açıldı.',
    },
    {
      title: '6,4 MB’lık dosyayı seçin',
      html: '<p><b>PDF dosyalarını seç</b> düğmesine basıp Belgeler’deki <b>Basvuru-Tarama.pdf</b> (6,4 MB) dosyasını seçin.</p>',
      hint: 'PDF dosyalarını seç → Basvuru-Tarama.pdf üzerine tıklayın.',
      on: (ev) => ev.type === 'ilp-pick' && ev.tool === 'compress' && ev.files.includes('Basvuru-Tarama.pdf'),
      done: 'Dosya yüklendi. Sağ paneldeki 3 sıkıştırma düzeyine ve tahmini yeni boyutlara bakın.',
    },
    {
      title: 'Önerilen Sıkıştırma ile küçültün',
      html: '<p>Yazıların bulanıklaşmaması ama 2 MB’ın altına inmesi için <b>Önerilen Sıkıştırma</b> seçeneğinin (≈ 1,6 MB) seçili olduğundan emin olup <b>PDF Sıkıştır →</b> düğmesine basın.</p>',
      hint: 'Ortadaki “Önerilen Sıkıştırma” kutusu kırmızı çerçeveliyken alttaki PDF Sıkıştır → düğmesine basın.',
      on: (ev, c) => {
        if (ev.type !== 'ilp-process' || ev.tool !== 'compress') return false;
        if (ev.level === 'less') { c.warn('Daha Az Sıkıştırma 4,3 MB civarında kalır; 2 MB sınırına sığmaz. Önerilen Sıkıştırma’yı seçin.'); return false; }
        if (ev.level === 'extreme') { c.warn('Aşırı Sıkıştırma yazıları bulanıklaştırabilir. Dengeli sonuç için Önerilen Sıkıştırma’yı seçin.'); return false; }
        return true;
      },
      done: 'Müthiş! Dosya %75 küçülerek 6,4 MB’tan 1,6 MB’a indi.',
    },
    {
      title: 'Küçültülmüş kopyayı indirin',
      html: '<p><b>⬇ Basvuru-Tarama-kucuk.pdf dosyasını indir</b> düğmesine tıklayın.</p>',
      hint: 'Kırmızı indir düğmesine basın.',
      on: (ev) => ev.type === 'ilp-download' && ev.tool === 'compress',
      done: 'Küçük kopya İndirilenler’de, orijinal dosya ise Belgeler’de olduğu gibi duruyor.',
    },
    rehberSoru({
      title: 'Neden Aşırı Sıkıştırma değil?',
      html: '<p>İmzalı ve küçük yazılı bir resmî belgeyi 2 MB sınırına indirmek için neden genellikle “Önerilen Sıkıştırma” tercih edilir?</p>',
      opts: ['Boyutu yeterince düşürürken yazıların ve imzanın okunaklılığını koruduğu için', 'Dosyayı daha büyük yaptığı için', 'PDF’yi resme çevirdiği için'],
      ok: 0,
      wrong: 'Aşırı sıkıştırma yazıları bulanıklaştırıp başvurunun reddedilmesine yol açabilir.',
      why: 'Doğru: her zaman hem sınırı sağlayan hem de okunaklı kalan ayarı seçin.',
    }),
    { final: true, title: 'Harika! 🎉', html: '<p>Artık “dosya çok büyük” hatasına takılmadan belgelerinizi güvenle sıkıştırabilirsiniz.</p>' },
  ],
};

export const pdfParkur = {
  id: 'ilovepdf-parkur',
  icon: '🏁',
  title: 'Parkur: Telefon fotoğraflarını tek PDF yap ve e-postayla gönder',
  minutes: 30,
  stage: 'desktop',
  parkur: true,
  restartOnResume: true,
  desc: 'İki belge fotoğrafını JPG’den PDF’ye çevirip indir ve E-posta ile insan kaynaklarına gönder.',
  summary: [
    ['JPG → PDF', 'Telefonla çekilen ayrı ayrı belge fotoğraflarını tek bir düzenli PDF belgesinde toplar'],
    ['Profesyonel teslim', 'Dağınık 4-5 fotoğraf yerine tek PDF eklemek çok daha düzenli görünür'],
  ],
  steps: [
    {
      title: 'Gerçek hayat görevi: fotoğrafları tek PDF yap',
      html: `<p>İnsan kaynakları sizden diploma ve kurs belgenizi istedi. İkisi de <b>Belgeler</b> klasöründe ayrı fotoğraf (<code>Diploma-Foto.jpg</code> ve <code>Kurs-Belgesi.jpg</code>) olarak duruyor.</p>
        <ol><li>iLovePDF’de <b>JPG’den PDF’ye</b> aracını açın.</li>
        <li>İki fotoğrafı seçip <b>Evraklarim</b> adıyla tek PDF’ye dönüştürün ve indirin.</li>
        <li><b>E-posta</b> ile <b>ik@ornek.com</b> adresine <b>Evraklarim.pdf</b> dosyasını ek olarak gönderin.</li></ol>`,
      setup: (c) => {
        desktopReady(c);
        c.d.closeAll();
        put(c, 'docs', 'Diploma-Foto.jpg', 'file', { emoji: '🎓', bg: ['#dbeafe', '#1e40af'], sizeKb: 920 });
        put(c, 'docs', 'Kurs-Belgesi.jpg', 'file', { emoji: '📜', bg: ['#fef3c7', '#b45309'], sizeKb: 780 });
        br(c, ILOVEPDF_HOST);
      },
    },
    {
      title: 'JPG’den PDF’ye aracını açıp iki fotoğrafı seçin',
      html: '<p><b>JPG’den PDF’ye</b> aracına girin ve hem <b>Diploma-Foto.jpg</b> hem <b>Kurs-Belgesi.jpg</b> dosyalarını seçin.</p>',
      hint: 'Sarı ikonlu JPG’den PDF’ye → JPG resimlerini seç → iki fotoğrafı işaretleyip Tamam’a basın.',
      on: (ev) => ev.type === 'ilp-pick' && ev.tool === 'jpg2pdf' && ev.files.includes('Diploma-Foto.jpg') && ev.files.includes('Kurs-Belgesi.jpg'),
      done: 'İki fotoğraf da eklendi.',
    },
    {
      title: 'Evraklarim.pdf olarak dönüştürüp indirin',
      html: '<p>Sağ panelde çıktı dosya adını <b>Evraklarim</b> yapın, <b>JPG’den PDF’ye →</b> düğmesine basın ve oluşan <b>Evraklarim.pdf</b> dosyasını indirin.</p>',
      hint: 'Çıktı dosya adı: Evraklarim → JPG’den PDF’ye → İndir.',
      on: (ev, c) => {
        if (ev.type !== 'ilp-download' || ev.tool !== 'jpg2pdf') return false;
        if (fold(ev.fileName) !== 'evraklarim.pdf') { c.warn('Çıktı adını Evraklarim olarak belirleyip indirin.'); return false; }
        return true;
      },
      done: 'Evraklarim.pdf İndirilenler klasörüne indi! Şimdi e-posta ile gönderin.',
    },
    {
      title: 'E-posta ile gönderin',
      html: '<p><b>E-posta</b> uygulamasını açın. Alıcı <b>ik@ornek.com</b>, konu <b>Başvuru evrakları</b> olsun. Kısa bir mesaj yazıp <b>İndirilenler → Evraklarim.pdf</b> dosyasını ekleyin ve gönderin.</p>',
      hint: 'Başlat → E-posta → Yeni posta → ik@ornek.com → Dosya ekle → İndirilenler → Evraklarim.pdf.',
      on: (ev, c) => {
        if (ev.type !== 'mail-send') return false;
        const okTo = ev.toList.length === 1 && fold(ev.toList[0]) === 'ik@ornek.com';
        const okAtt = ev.attachments.some((a) => fold(a) === 'evraklarim.pdf');
        if (!okTo || !okAtt) { c.warn('Alıcıyı ik@ornek.com yapın ve Evraklarim.pdf dosyasını ekleyin.'); return false; }
        return true;
      },
      done: 'İki dağınık fotoğraf yerine tertemiz tek bir PDF gönderdiniz!',
    },
    { final: true, title: 'Parkur tamamlandı! 🏆', html: '<p>PDF birleştirme, sıkıştırma ve fotoğraftan PDF oluşturma artık elinizin altında.</p>' },
  ],
};

export const odev19 = {
  id: 'odev19',
  icon: '🏠',
  title: '19. hafta ev uygulaması',
  stage: 'scene',
  minutes: 20,
  desc: 'Kendi bilgisayarınızda iki örnek PDF dosyasını birleştirip sayfa sayısını kontrol edin.',
  steps: [
    { title: 'Örnek belge seçin', html: '<p>İçinde kişisel kimlik numaranız olmayan iki basit PDF (ör. iki ders notu veya tarif) seçin.</p>', scene: (el) => { el.className = 'sc sc-info'; el.innerHTML = '<div class="sc-big">📑</div><p>Özel belgeleri bilmediğiniz çevrimdışı olmayan sitelere yüklememeye özen gösterin.</p>'; } },
    { title: 'Birleştirin ve açın', html: '<p>İki dosyayı tek PDF yapıp indirin, ardından PDF Okuyucu’da sayfa sırasını kontrol edin.</p>', scene: (el) => { el.className = 'sc sc-info'; el.innerHTML = '<div class="sc-big">✅</div><p>Sonucu eğitmeninize gösterebilirsiniz.</p>'; } },
    { final: true, title: 'Elinize sağlık!', html: '<p>PDF araçlarını güvenle kullanabiliyorsunuz.</p>', scene: (el) => { el.className = 'sc sc-info'; el.innerHTML = '<div class="sc-big">🎉</div><p>Harika çalışma!</p>'; } },
  ],
  summary: [['Ev uygulaması', 'İki örnek PDF’yi birleştirip sayfa sırasını doğrulayın']],
};

export const test19 = test({
  id: 'test19',
  no: 19,
  title: '19. hafta testi',
  desc: 'PDF birleştirme, sıkıştırma, bölme ve JPG → PDF dönüştürme üzerine kısa tekrar.',
  qs: [
    { t: 'Birleştirme', q: 'İş başvurusu için ayrı duran CV ve sertifika PDF’lerini tek dosya yapmak için hangi araç kullanılır?', opts: ['PDF Birleştir', 'PDF Böl', 'ZIP’ten çıkar'], ok: 0, why: 'PDF Birleştir birden fazla PDF’yi seçtiğiniz sırayla tek belgede toplar.' },
    { t: 'Boyut sınırı', q: '6 MB’lık taranmış belge 2 MB sınırına sığmıyorsa hangi sıkıştırma ayarı en dengelidir?', opts: ['Önerilen Sıkıştırma', 'Daha Az Sıkıştırma', 'Dosya adını kısaltmak'], ok: 0, why: 'Önerilen Sıkıştırma yazıları net tutarken dosya boyutunu ciddi biçimde düşürür.' },
    { t: 'JPG → PDF', q: 'Telefonla çektiğiniz 3 belge fotoğrafını resmî başvuruya eklemenin en düzenli yolu nedir?', opts: ['JPG’den PDF’ye ile tek bir PDF belgesine dönüştürmek', 'Fotoğrafları tek tek farklı e-postalarda atmak', 'Uzantılarını elle .pdf diye değiştirmek'], ok: 0, why: 'Uzantıyı elle değiştirmek dosyayı bozar; JPG → PDF gerçek bir PDF üretir.' },
    { t: 'PDF Böl', q: '20 sayfalık bir kılavuzdan yalnız 4–6. sayfaları ayrı dosya yapmak için hangi araç kullanılır?', opts: ['PDF Böl', 'PDF Birleştir', 'JPG → PDF'], ok: 0, why: 'PDF Böl belirli sayfa aralığını yeni bir belge olarak ayırır.' },
    { t: 'Asıl dosya', q: 'Bir PDF’yi sıkıştırdığınızda asıl dosyanıza ne olur?', opts: ['Orijinal dosya yerinde kalır, sıkıştırılmış kopya İndirilenler’e iner', 'Orijinal dosya otomatik silinir', 'Dosyanın sayfaları ters döner'], ok: 0, why: 'Çevrimiçi araçlar yeni bir kopya indirir; orijinal belgeniz korunur.' },
    { t: 'Kontrol', q: 'Birleştirdiğiniz PDF’yi karşı tarafa göndermeden önce mutlaka ne yapmalısınız?', opts: ['İndirilenler’den açıp sayfa sırasını ve okunaklılığı kontrol etmek', 'Hiç açmadan hemen göndermek', 'Dosyayı iki kez sıkıştırmak'], ok: 0, why: 'Ters sayfa veya yanlış sıra olup olmadığını göndermeden görmek hatayı önler.' },
  ],
});
