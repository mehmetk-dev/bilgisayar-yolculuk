// 18. hafta: Sorun giderme ve gerçek iş günü parkuru — ZIP/Birlikte Aç/Farklı Kaydet, Görev Yöneticisi/Ses, uçtan uca ofis teslimi.
import { K, desktopReady, maxed, put, norm } from './common.js';
import { rehberSoru } from './kalip.js';
import { test } from './testler.js';

const TR_MAP = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' };
const fold = (s) => norm(s).replace(/[çğıöşü]/g, (c) => TR_MAP[c]);
const cell = (c, key) => c.d.find('sheet')?.api?.cell(key) || {};
const teklifFolder = (c) => c.d.fs.children('docs').find((n) => n.type === 'folder' && fold(n.name) === 'teklifler');

export const dosyaProgramSorun = {
  id: 'dosya-program-sorun',
  icon: '🛠',
  title: 'ZIP açma, Birlikte Aç ve kilitli belgeyi kurtarma',
  minutes: 25,
  stage: 'desktop',
  restartOnResume: true,
  desc: 'Sıkıştırılmış ZIP paketini ayıklamak, bir dosyayı tek seferlik başka programla açmak ve kilitli belgeden kopya almak.',
  summary: [
    ['ZIP paketi', 'Fermuarlı dosyaya sağ tıklayıp “Tümünü ayıkla” deyin; içindeki dosyalar ayrı klasöre çıkar'],
    ['Birlikte aç', 'Dosyanın varsayılan programını bozmadan tek seferlik Paint, Word vb. ile açmanızı sağlar'],
    ['Salt okunur / Kilitli', 'Başkasının açık tuttuğu belgenin üzerine yazmaya çalışmayın; “Farklı Kaydet” ile kendi kopyanızı alın'],
  ],
  steps: [
    {
      title: 'Günlük hayatta en sık çıkan 3 dosya sorunu',
      html: `<p>İş yerinde ya da günlük işlerde sıkça şu üç durumla karşılaşırsınız: e-postadan gelen <b>.zip</b> paketi açılmaz, bir fotoğrafı tek seferlik <b>Paint</b>’te düzenlemek istersiniz ya da ortak bir <b>Word</b> dosyası salt okunur uyarısı verir.</p>
        <p>Bu derste üçünü de gerçek Dosya Gezgini, Paint ve Word üzerinde adım adım çözeceksiniz.</p>`,
      setup: (c) => {
        desktopReady(c);
        c.d.closeAll();
        if (!c.d.fs.find('docs', 'Belgelerim.zip')) {
          const ids = ['Ders', 'Takvim'].map((n) => put(c, 'desktop', n + '.txt', 'file', 'Kurs · ' + n).id);
          c.d.fs.compress(ids, 'docs', 'Kurs.zip');
        }
        put(c, 'docs', 'Afis.jpg', 'file', { emoji: '🌅', bg: ['#ffda73', '#873342'] });
        maxed(c, 'explorer').api.go('docs');
      },
    },
    {
      title: 'ZIP paketini ayıklayın',
      html: '<p><b>Belgeler</b> klasöründeki fermuarlı <b>Kurs.zip</b> dosyasına <b>sağ tıklayın</b> ve <b>Tümünü ayıkla</b> seçeneğiyle içindeki iki belgeyi dışarı çıkarın.</p>',
      hint: 'Kurs.zip üzerine sağ tıklayın → Tümünü ayıkla → Ayıkla.',
      on: (ev) => ev.type === 'zip-extract' && ev.name === 'Kurs.zip' && ev.count === 2,
      done: 'Kurs.zip ayıklandı ve yanında fermuarsız, normal bir <b>Kurs</b> klasörü oluştu.',
    },
    {
      title: 'Ayıklanan klasördeki dosyayı açın',
      html: '<p>Yeni oluşan <b>Kurs</b> klasörüne çift tıklayıp girin ve içindeki <b>Takvim.txt</b> dosyasını açarak işlemin başarılı olduğunu doğrulayın.</p>',
      hint: 'Belgeler içindeki fermuarsız Kurs klasörüne girin, Takvim.txt dosyasına çift tıklayın.',
      on: (ev, c) => ev.type === 'ex-open' && ev.name === 'Takvim.txt' && c.d.fs.get(ev.id)?.parent === c.d.fs.find('docs', 'Kurs')?.id,
      done: 'Dosya sorunsuz açıldı. Unutmayın: ZIP içindeki dosyayı doğrudan düzenlemek yerine önce ayıklamak her zaman daha güvenlidir.',
    },
    {
      title: 'Fotoğrafı Birlikte Aç ile Paint’te açın',
      html: '<p><b>Belgeler</b> klasörüne geri dönün. <b>Afis.jpg</b> dosyasına çift tıklarsanız Fotoğraflar açılır. Bunun yerine <b>sağ tıklayın → Birlikte aç → Paint</b> yolunu seçin.</p>',
      hint: 'Belgeler klasöründe Afis.jpg’ye sağ tıklayın, Birlikte aç menüsünden Paint’i seçin.',
      setup: (c) => { maxed(c, 'explorer').api.go('docs'); },
      on: (ev) => ev.type === 'ex-openwith' && ev.name === 'Afis.jpg' && ev.app === 'paint',
      done: 'Harika! Fotoğraf tek seferlik Paint’te açıldı; varsayılan uygulamanız (Fotoğraflar) ve dosya uzantısı (.jpg) bozulmadı.',
    },
    {
      title: 'Kilitli belgeyi Farklı Kaydet ile kurtarın',
      html: '<p>Bir iş arkadaşınız <b>Tutanak.docx</b> dosyasını açık bırakmış, belge salt okunur görünüyor. Kendi notunuzu ekleyin: Word’deki <b>___</b> yerine <b>Cuma</b> yazıp belgeyi <b>Belgeler</b> içine <b>Tutanak-notlar</b> adıyla <b>Farklı Kaydet</b> yapın.</p>',
      hint: '___ yerine Cuma yazın, ardından Dosya → Farklı Kaydet ile Belgeler klasörüne Tutanak-notlar adıyla kaydedin.',
      setup: (c) => {
        const w = c.d.find('word');
        if (w) c.d.destroy(w);
        const original = put(c, 'docs', 'Tutanak.docx', 'file', { html: '<p>Haftalık Toplantı Tutanağı</p><p>Son teslim günü: ___</p>' });
        maxed(c, 'word', { node: original.id, readOnlySource: original.name });
      },
      on: (ev, c) => {
        if (ev.type !== 'doc-save') return false;
        const txt = fold(c.d.find('word')?.api?.info().text || '');
        if (!/son teslim gunu\s+cuma\b/.test(txt) || c.d.find('word').api.info().text.includes('___')) { c.warn('Kaydetmeden önce ___ yerine Cuma yazın.'); return false; }
        if (ev.folder !== 'docs' || ev.quick || fold(ev.name).replace(/\.docx$/, '').replace(/\s+/g, '') !== 'tutanaknotlar') { c.warn('Belgeler içine Tutanak-notlar adıyla kaydedin.'); return false; }
        return true;
      },
      done: 'Asıl belgeyi bozmadan kendi kopyanızı güvenle oluşturdunuz.',
    },
    rehberSoru({
      title: 'Birlikte Aç ne işe yarar?',
      html: '<p>Bir fotoğrafı yalnızca bugünlüğüne Paint’te açmak için “Birlikte aç → Paint” kullandınız. Yarın aynı fotoğrafa çift tıkladığınızda ne olur?</p>',
      opts: ['Yine normal fotoğraf görüntüleyici (varsayılan program) ile açılır', 'Fotoğraf silinir', 'Dosyanın uzantısı .docx olur'],
      ok: 0,
      wrong: 'Tek seferlik Birlikte Aç seçimi varsayılan uygulamayı değiştirmez.',
      why: 'Doğru: “Birlikte aç” sadece o an için başka program kullanmanızı sağlar.',
    }),
    { final: true, title: 'Harika! 🎉', html: '<p>ZIP ayıklama, Birlikte Aç ve Farklı Kaydet ile kilitli belge kurtarma artık elinizin altında.</p>' },
  ],
};

export const sistemKurtarma = {
  id: 'sistem-kurtarma',
  icon: '⚙',
  title: 'Program dondu, ses yok ve bilgisayar yavaş açılıyor',
  minutes: 25,
  stage: 'desktop',
  restartOnResume: true,
  desc: 'Görev Yöneticisi ile donan programı kapatmak, başlangıç uygulamalarını azaltmak ve Ayarlar’dan sesi açıp sınamak.',
  summary: [
    ['Donan program', 'Bilgisayarı fişten çekmeyin! Ctrl + Shift + Esc ile Görev Yöneticisi’ni açıp “Görevi sonlandır” deyin'],
    ['Yavaş açılış', 'Görev Yöneticisi → Başlangıç uygulamaları bölümünden gereksizleri devre dışı bırakın'],
    ['Ses gelmiyor', 'Önce Ayarlar → Sistem → Ses bölümünden “Sessiz” düğmesine ve ses düzeyine bakın, sonra sınayın'],
  ],
  steps: [
    {
      title: 'Paniğe kapılmadan sorun çözmek',
      html: `<p>Bir program donduğunda ya da hoparlörden ses gelmediğinde çoğu kişi hemen bilgisayarı düğmeden kapatır. Oysa Windows’un kendi araçlarıyla bu sorunlar 30 saniyede çözülür.</p>
        <p>Bu derste <b>Görev Yöneticisi</b> ve <b>Ayarlar</b> uygulamalarını gerçek bir arıza senaryosunda kullanacağız.</p>`,
      setup: (c) => {
        desktopReady(c);
        c.d.closeAll();
        c.d.setSetting('muted', true);
        c.d.ensure('notepad');
      },
    },
    {
      title: 'Görev Yöneticisi’ni açın',
      html: `<p>Arka planda çalışan bir programı kontrol etmek için ${K('Ctrl', 'Shift', 'Esc')} tuşlarına basın (ya da alttaki görev çubuğunun boş yerine sağ tıklayıp <b>Görev Yöneticisi</b>’ni seçin).</p>`,
      combo: ['Ctrl', 'Shift', 'Escape'],
      hint: 'Ctrl + Shift + Esc tuşlarına birlikte basın ya da görev çubuğuna sağ tıklayıp Görev Yöneticisi’ni açın.',
      on: (ev) => ev.type === 'app-open' && ev.app === 'taskmgr',
      done: 'Görev Yöneticisi açıldı. Burada bilgisayarda çalışan tüm uygulamaları ve ne kadar bellek/işlemci kullandıklarını görürsünüz.',
    },
    {
      title: 'Takılan uygulamayı güvenle sonlandırın',
      html: '<p><b>İşlemler</b> listesinde <b>Not Defteri</b>’ne tıklayıp seçin, ardından sağ üstteki <b>Görevi sonlandır</b> düğmesine basın.</p>',
      hint: 'Listeden Not Defteri satırına tıklayın, sonra üstteki “Görevi sonlandır” düğmesine basın.',
      on: (ev) => ev.type === 'task-end' && (ev.app === 'notepad' || fold(ev.name).includes('not defteri')),
      done: 'Not Defteri bilgisayarı yeniden başlatmaya gerek kalmadan temizce kapatıldı!',
    },
    {
      title: 'Açılışı yavaşlatan bir uygulamayı kapatın',
      html: '<p>Bilgisayar açılırken kendiliğinden başlayan çok program varsa açılış yavaşlar. Sol menüden <b>Başlangıç uygulamaları</b> sekmesine geçin, <b>Etkin</b> görünen bir satırı seçip <b>Devre dışı bırak</b> düğmesine basın.</p>',
      hint: 'Görev Yöneticisi’nde soldan Başlangıç uygulamaları’na tıklayın → Etkin bir programı seçin → Devre dışı bırak.',
      on: (ev) => ev.type === 'startup-toggle' && ev.on === false,
      done: 'Bu program artık bilgisayar açılırken kendiliğinden çalışıp sistemi yavaşlatmayacak (istediğinizde kendiniz açabilirsiniz).',
    },
    {
      title: 'Sesi açın ve sınayın',
      html: '<p>Şimdi videodan ses gelmediğini düşünelim. <b>Başlat → Ayarlar</b>’ı açın, <b>Sistem</b> bölümünde <b>Sesi kapat (sessiz)</b> düğmesini <b>kapalı</b> duruma getirin ve <b>Sesi sına</b> düğmesine basın.</p>',
      hint: 'Başlat → Ayarlar → Sistem → Sesi kapat (sessiz) anahtarını kapatın → Sesi sına düğmesine tıklayın.',
      on: (ev, c) => {
        if (ev.type !== 'sound-test') return false;
        if (ev.muted || !ev.audible) {
          c.warn('Ses hâlâ kapalı (sessiz) görünüyor. Önce “Sesi kapat (sessiz)” anahtarını kapatıp sesi açın, sonra tekrar sınayın.');
          return false;
        }
        return true;
      },
      done: 'Ses geri geldi! Ses sorunlarında ilk kontrol her zaman sessiz modu ve ses düzeyidir.',
    },
    rehberSoru({
      title: 'Program yanıt vermiyor!',
      html: '<p>Çalıştığınız program dondu ve çarpı (✕) düğmesine basınca kapanmıyor. İlk yapmanız gereken en güvenli işlem nedir?</p>',
      opts: ['Ctrl + Shift + Esc ile Görev Yöneticisi’ni açıp yalnız o programın görevini sonlandırmak', 'Bilgisayarın fişini prizden çekmek', 'Monitörü kapatıp açmak'],
      ok: 0,
      wrong: 'Fişi çekmek açık diğer belgelerinizi kaybetmenize ve diske zarar vermenize yol açabilir.',
      why: 'Doğru: Görev Yöneticisi yalnız donan programı kapatır, diğer işleriniz zarar görmez.',
    }),
    { final: true, title: 'Tebrikler! 🎉', html: '<p>Bilgisayarınızda en sık yaşanan donma, yavaş açılış ve ses sorunlarını kendi başınıza çözebilirsiniz.</p>' },
  ],
};

export const isGunuParkur = {
  id: 'ofis-teslim',
  icon: '🏁',
  title: 'Bitirme parkuru: Gerçek bir iş günü',
  minutes: 35,
  stage: 'desktop',
  parkur: true,
  restartOnResume: true,
  desc: 'Klasör aç, Excel’de formülle teklif hesapla ve revize et, Word’den PDF teklif yazısı al, ikisini birden e-postayla gönder.',
  summary: [
    ['Düzen', 'Belgeler → Teklifler klasörü ile iş dosyalarını ayrı tutmak'],
    ['Formül gücü', 'Adet 15’ten 18’e çıkınca =B2*C2 formülü toplamı 7200 TL olarak otomatik günceller'],
    ['PDF çıktı', 'Müşteriye gidecek kapak yazısı Word’den PDF olarak kaydedilir'],
    ['Teslim', 'Tek e-postada doğru alıcı, açık konu ve hem Excel hem PDF eki birlikte gönderilir'],
  ],
  steps: [
    {
      title: 'İlk iş gününüz',
      html: `<p>Bir eğitim merkezi için sandalye teklifi hazırlayacaksınız. Baştan sona gerçek bir ofis akışı yapacaksınız:</p>
        <ol><li><b>Belgeler</b> içinde <b>Teklifler</b> klasörü açın.</li>
        <li><b>Excel</b>’de 15 sandalye × 400 TL maliyetini formülle hesaplayın, müşteri 18’e çıkarınca güncelleyip <b>Maliyet.xlsx</b> kaydedin.</li>
        <li><b>Word</b>’de kısa teklif yazısını <b>Teklif.pdf</b> olarak kaydedin.</li>
        <li><b>ahmet@ornek.com</b> adresine her iki dosyayı ekleyip gönderin.</li></ol>`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); },
    },
    {
      title: '1. Teklifler klasörünü açın',
      html: '<p><b>Dosya Gezgini</b>’nde <b>Belgeler</b> klasörünün içine <b>Teklifler</b> adlı yeni bir klasör oluşturun.</p>',
      hint: 'Dosya Gezgini → Belgeler → Yeni → Klasör → Teklifler.',
      on: (_, c) => !!teklifFolder(c),
      done: 'Teklifler klasörü hazır. Artık tüm teklif dosyaları tek yerde toplanacak.',
    },
    {
      title: '2. Excel’de maliyet tablosunu kurun',
      html: '<p><b>Hesap Tablosu</b>’nu açın. İlk satıra başlıkları, ikinci satıra <b>Sandalye</b>, <b>15</b>, <b>400</b> girin ve <b>D2</b> hücresinde formülle (<code>=B2*C2</code>) toplamı <b>6000</b> olarak hesaplatın.</p>',
      hint: 'A2: Sandalye, B2: 15, C2: 400, D2: =B2*C2 yazıp Enter’a basın.',
      setup: (c) => {
        maxed(c, 'sheet', {
          data: {
            cells: { A1: 'Ürün', B1: 'Adet', C1: 'Birim Fiyat', D1: 'Toplam' },
            fmt: { A1: { b: true, bg: '#d9f2e6' }, B1: { b: true, bg: '#d9f2e6' }, C1: { b: true, bg: '#d9f2e6' }, D1: { b: true, bg: '#d9f2e6' } },
            colW: { 0: 14, 1: 10, 2: 13, 3: 13 },
          },
        });
      },
      on: (ev, c) => {
        if (!ev.type.startsWith('xl-')) return false;
        const { raw = '', value } = cell(c, 'D2');
        const f = String(raw).toUpperCase().replace(/[\s$()]/g, '');
        return fold(cell(c, 'A2').raw) === 'sandalye' && cell(c, 'B2').value === 15 && cell(c, 'C2').value === 400 && value === 6000 && f.startsWith('=') && f.includes('B2') && f.includes('C2');
      },
      done: 'İlk teklif 6.000 TL olarak formülle hesaplandı!',
    },
    {
      title: '3. Müşteri revizyonu: adedi 18 yapın ve kaydedin',
      html: '<p>Ahmet Bey aradı: 3 sandalye daha istiyor! <b>B2</b> hücresini <b>18</b> yapın (D2 kendiliğinden <b>7200</b> olmalı). Ardından tabloyu <b>Belgeler → Teklifler</b> içine <b>Maliyet</b> adıyla kaydedin.</p>',
      hint: 'B2’ye 18 yazıp Enter’a basın (D2 = 7200 olur). Dosya → Farklı Kaydet → Belgeler → Teklifler → Maliyet.',
      on: (ev, c) => {
        if (ev.type !== 'xl-save') return false;
        const f = teklifFolder(c);
        if (cell(c, 'B2').value !== 18 || cell(c, 'D2').value !== 7200 || !String(cell(c, 'D2').raw).startsWith('=')) {
          c.warn('Önce B2 hücresini 18 yapın ve D2 formülünün 7200 verdiğini görün.');
          return false;
        }
        if (!f || ev.folder !== f.id || !fold(ev.name).startsWith('maliyet')) {
          c.warn('Belgeler → Teklifler klasörüne Maliyet adıyla kaydedin.');
          return false;
        }
        return true;
      },
      done: 'Maliyet.xlsx güncel hâliyle Teklifler klasörüne kaydedildi.',
    },
    {
      title: '4. Word’de teklif yazısını PDF olarak kaydedin',
      html: '<p>Açılan Word belgesinde tutarı <b>7200 TL</b> olarak tamamlayın (<code>___</code> yerine <b>7200 TL</b> yazın) ve <b>Dosya → PDF olarak kaydet</b> ile <b>Belgeler → Teklifler</b> (ya da Belgeler) içine <b>Teklif.pdf</b> adıyla kaydedin.</p>',
      hint: '___ yerine 7200 TL yazın → Dosya → PDF olarak kaydet → Teklif.',
      setup: (c) => {
        const w = c.d.find('word');
        if (w) c.d.destroy(w);
        maxed(c, 'word', { html: '<p><b>Sandalye Teklifi</b></p><p>18 adet sandalye için toplam tutar: ___</p><p>Saygılarımızla,</p>' });
      },
      on: (ev, c) => {
        if (ev.type !== 'doc-pdf') return false;
        const txt = fold(c.d.find('word')?.api?.info().text || '').replace(/\./g, '');
        if (!txt.includes('7200')) { c.warn('PDF almadan önce ___ yerine 7200 TL yazın.'); return false; }
        const f = teklifFolder(c);
        const okFolder = ev.folder === 'docs' || (f && ev.folder === f.id);
        if (!okFolder || !fold(ev.name).startsWith('teklif')) { c.warn('Dosyayı Teklif.pdf adıyla Belgeler veya Teklifler klasörüne kaydedin.'); return false; }
        return true;
      },
      done: 'Teklif.pdf hazır! Artık hem hesap tablonuz hem de müşterinin okuyacağı PDF yazınız tamam.',
    },
    {
      title: '5. İki dosyayı e-postayla teslim edin',
      html: '<p><b>E-posta</b> uygulamasında <b>ahmet@ornek.com</b> adresine, konu <b>Sandalye teklifi</b> olacak şekilde yazın. Mesajda <b>18 sandalye</b> ve <b>7200 TL</b> bilgilerini verip hem <b>Maliyet.xlsx</b> hem <b>Teklif.pdf</b> dosyalarını ekleyin ve gönderin.</p>',
      hint: 'Yeni posta → ahmet@ornek.com → Dosya ekle ile hem Maliyet.xlsx (Teklifler içinde) hem Teklif.pdf dosyalarını ekleyin.',
      setup: (c) => { maxed(c, 'mail'); },
      on: (ev, c) => {
        if (ev.type !== 'mail-send') return false;
        const body = fold(ev.body).replace(/(\d)\.(\d{3})/g, '$1$2');
        const atts = ev.attachments.map(fold);
        if (ev.toList.length !== 1 || fold(ev.toList[0]) !== 'ahmet@ornek.com') { c.warn('Alıcıyı yalnız ahmet@ornek.com yapın.'); return false; }
        if (!fold(ev.subject).includes('sandalye')) { c.warn('Konu satırına “Sandalye teklifi” yazın.'); return false; }
        if (!body.includes('18') || !body.includes('7200')) { c.warn('Mesajda 18 sandalye ve 7200 TL bilgisini belirtin.'); return false; }
        if (!atts.some((a) => a.startsWith('maliyet.xls')) || !atts.includes('teklif.pdf')) { c.warn('Hem Maliyet.xlsx hem de Teklif.pdf dosyalarını birlikte ekleyin.'); return false; }
        return true;
      },
      done: 'Kusursuz teslimat! Klasörleme, Excel formülü, Word PDF ve çoklu ekli e-posta tek iş akışında tamamlandı.',
    },
    { final: true, title: 'Tebrikler, kursun zirvesi! 🏆', html: '<p>Gerçek bir iş gününde karşınıza çıkabilecek tüm ofis adımlarını tek başınıza, hatasız tamamladınız.</p>' },
  ],
};

export const odev18 = {
  id: 'odev18',
  icon: '🏠',
  title: '18. hafta ev uygulaması',
  stage: 'scene',
  minutes: 20,
  desc: 'Kendi bilgisayarınızda Görev Yöneticisi’ni açıp başlangıç uygulamalarını inceleyin ve bir klasörü ZIP olarak sıkıştırıp açın.',
  steps: [
    { title: 'Başlangıç kontrolü', html: '<p>Kendi bilgisayarınızda Ctrl + Shift + Esc ile Görev Yöneticisi’ni açın ve Başlangıç uygulamalarına göz atın (emin olmadığınız sistem uygulamalarını kapatmayın).</p>', scene: (el) => { el.className = 'sc sc-info'; el.innerHTML = '<div class="sc-big">⚙</div><p>Açılışta yüksek etkili ve kullanmadığınız uygulamaları fark etmek bile büyük kolaylıktır.</p>'; } },
    { title: 'ZIP denemesi', html: '<p>Masaüstünde iki örnek metin dosyasını seçip sağ tık → Sıkıştır (ZIP) yapın, sonra başka bir klasöre ayıklayın.</p>', scene: (el) => { el.className = 'sc sc-info'; el.innerHTML = '<div class="sc-big">🗜</div><p>ZIP dosyaları birden çok belgeyi tek ek hâlinde e-postayla göndermek için çok işe yarar.</p>'; } },
    { final: true, title: 'Elinize sağlık!', html: '<p>Artık bilgisayarınızı güvenle yönetebiliyorsunuz.</p>', scene: (el) => { el.className = 'sc sc-info'; el.innerHTML = '<div class="sc sc-big">🎉</div><p>Tüm programı başarıyla tamamladınız.</p>'; } },
  ],
  summary: [['Ev uygulaması', 'Başlangıç uygulamalarını inceleyin ve ZIP oluşturup ayıklamayı deneyin']],
};

export const test18 = test({
  id: 'test18',
  no: 18,
  title: '18. hafta testi',
  desc: 'Sorun giderme, dosya yönetimi ve ofis iş akışı üzerine kısa tekrar.',
  qs: [
    { t: 'Donma', q: 'Bir program donduğunda bilgisayarı fişten çekmek yerine hangi kısayolla Görev Yöneticisi açılır?', opts: ['Ctrl + Shift + Esc', 'Alt + Tab', 'Ctrl + P'], ok: 0, why: 'Ctrl + Shift + Esc doğrudan Görev Yöneticisi’ni açar.' },
    { t: 'ZIP', q: 'E-postadan gelen bir .zip dosyasının içindeki belgelerle güvenle çalışmak için önce ne yapmalısınız?', opts: ['Sağ tıklayıp “Tümünü ayıkla” ile normal bir klasöre çıkarmak', 'Uzantısını .pdf yapmak', 'Dosyayı silmek'], ok: 0, why: 'Ayıklanan dosyalar normal klasöre çıkar ve sorunsuz düzenlenir.' },
    { t: 'Birlikte Aç', q: 'Bir fotoğrafı varsayılan programını değiştirmeden tek seferlik Paint’te açmak için ne kullanılır?', opts: ['Sağ tık → Birlikte aç → Paint', 'Dosyayı yeniden adlandırmak', 'Geri Dönüşüm Kutusu’na atmak'], ok: 0, why: 'Birlikte Aç, uzantıyı ve varsayılan programı bozmadan başka programla açar.' },
    { t: 'Kilitli dosya', q: 'Ortak klasördeki bir belge “salt okunur” açıldıysa kendi notunuzu nasıl saklarsınız?', opts: ['Farklı Kaydet ile yeni bir adla kaydederek', 'Asıl dosyayı silerek', 'Pencereyi kapatarak'], ok: 0, why: 'Farklı Kaydet başkasının çalışmasını korurken sizin kopyanızı saklar.' },
    { t: 'Açılış hızı', q: 'Bilgisayar çok yavaş açılıyorsa Görev Yöneticisi’nde hangi sekmeyi kontrol edersiniz?', opts: ['Başlangıç uygulamaları', 'Yazıcı kuyruğu', 'Duvar kâğıdı'], ok: 0, why: 'Açılışta otomatik başlayan gereksiz programlar bilgisayarı yavaşlatır.' },
    { t: 'Teslim', q: 'Müşteriye gidecek teklif yazısını Word’den hangi biçimde dışa aktarmak en güvenlidir?', opts: ['PDF', 'TMP', 'ZIP'], ok: 0, why: 'PDF her cihazda aynı görünür ve yanlışlıkla bozulmaz.' },
  ],
});
