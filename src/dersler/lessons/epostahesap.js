// 9. hafta ek dersi: uydurma E-Hesabım sitesinde kayıt akışını öğrenmek; gerçek bilgi/hesap kullanmadan.
import { desktopReady, maxed } from './common.js';
import { rehberSoru } from './kalip.js';
import { hazirlaHesapDersDevami } from '../apps/siteler-hesap.js';

const SITE = 'www.e-hesabim.com.tr';
const br = (c, url) => maxed(c, 'browser', url ? { url } : {});
// Masaüstü yeniden kurulursa simülatörün yalnızca bu ders için gereken uydurma önkoşullarını kur.
const resume = (c, stage, path) => { if (c.resumed) { hazirlaHesapDersDevami(c, stage); br(c, `https://${SITE}${path}`); } };
const KART = `<div class="kurs-kart">🪪 Kurs için verilen bilgiler<br>Ad: <b>Ayşe</b> · Soyad: <b>Yılmaz</b><br>Doğum tarihi: <b>12 Mart 1958</b><br>Cep telefonu: <b>0555 123 45 67</b></div>`;

export const epostaHesap = {
  id: 'eposta-hesap-ac', icon: '🆕', title: 'Kendi e-posta adresinizi açın', minutes: 30, stage: 'desktop',
  desc: 'Üstteki Hesap oluştur bağlantısını kullanın. Örnek ad ve telefonla kayıt olun; en az 12 karakterlik uydurma bir şifre belirleyin. SMS kodunu yalnızca bu sayfaya yazın.',
  summary: [
    ['Kendi adresiniz', 'Bu derste yalnızca uydurma benzetim adresi kullanılır; gerçek hesap açılmaz'],
    ['Kullanıcı adı', 'ad.soyad ve rakam: ayse.yilmaz1958. Küçük harf, rakam, nokta; Türkçe harf ve boşluk yok'],
    ['“Alınmış” uyarısı', 'Çok kişi aynı adı ister; öneriden seçin ya da sonuna doğum yılınızı ekleyin'],
    ['Şifre', 'Bu alıştırmada en az 12 karakterlik, başka yerde kullanmadığınız uydurma bir cümle belirleyin'],
    ['Kurtarma telefonu', 'Karttaki örnek numarayı kullanın; gerçek telefon numaranızı girmeyin'],
    ['SMS kodu', 'Yalnızca sitenin kutusuna yazılır; telefonla arayana asla söylenmez'],
    ['Kurtarma e-postası', 'Bu benzetimde boş bırakın; gerçek adres girmeyin'],
    ['Adres ve şifre', 'Gerçek adres veya şifre girmeyin; uydurma alıştırma bilgilerini kaydetmeyin ya da paylaşmayın'],
  ],
  steps: [
    {
      title: 'Neden kendi adresiniz?',
      html: `<p>E-posta adresi, internetteki <b>kimliğinizdir</b>. e-Devlet, banka, alışveriş, hastane randevusu: hepsi sizden bir adres ister ve şifre sıfırlama kodu da oraya gelir.</p>
        <p>Bir e-posta adresinin nasıl açıldığını öğreneceksiniz. Bu derste gerçek hesap oluşturulmaz; yalnızca örnek bilgileri olan bir benzetim kullanılır.</p>
        <p class="mut">Gerçek hayatta adresler <b>@gmail.com</b> ya da <b>@outlook.com</b> gibi biter. Bu alıştırmadaki uydurma adres <b>@ornek.com</b> ile bitecek. Gerçek kişisel bilgi veya şifre girmeyin. Örnek bilgileriniz bu kartta:</p>${KART}`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); },
    },
    {
      title: 'Siteyi açın',
      html: `<p>İnternet'i açın, adres çubuğuna <b>${SITE}</b> yazın. Giriş sayfasının üst kısmındaki <b>Hesap oluştur</b> düğmesine tıklayın.</p>`,
      hint: 'Hesap oluştur düğmesi giriş kutularının üstündedir.',
      setup: (c) => br(c),
      on: (ev, c) => {
        if (ev.type === 'web-nav' && ev.host === SITE && ev.path === '/kayit') return true;
        if (ev.type === 'web-nav' && ev.host === SITE) c.note('Site açıldı. Giriş kutularının üstündeki “Hesap oluştur” düğmesine tıklayın.');
        return false;
      },
      done: 'Hesap oluşturma sayfası açıldı. Altı küçük adım var; sayfanın üstünde “Adım 1 / 6” yazar.',
    },
    {
      title: 'Ad, soyad ve doğum tarihi',
      html: `<p>Karttaki bilgileri yazın: <b>Ayşe</b>, <b>Yılmaz</b>. Doğum tarihi için gün kutusuna <b>12</b>, <b>Ay</b> listesinden <b>Mart</b>, yıl kutusuna <b>1958</b>. Sonra <b>Sonraki</b>.</p>
        <p class="mut">Bu yalnızca bir benzetimdir. Gerçek ad, doğum tarihi veya telefon numarası girmeyin.</p>`,
      hint: 'Ay bir açılır listedir: tıklayın, Mart\'ı seçin. Yıl 4 rakam olmalı.',
      setup: (c) => resume(c, 'ad', '/kayit'),
      on: (ev, c) => {
        if (ev.type === 'acct-name' && !ev.ok) c.warn('Sayfadaki kırmızı uyarıyı okuyun ve düzeltin. Ad, soyad, gün, ay ve yılın hepsi dolu olmalı.');
        return ev.type === 'acct-name' && ev.ok;
      },
      done: 'Ad ve doğum tarihi alındı.',
    },
    {
      title: 'Kullanıcı adı: “alınmış”',
      html: `<p>Adresinizin başı sizin seçtiğiniz <b>kullanıcı adıdır</b>. Küçük harfle, ad ve soyadı bir noktayla birleştirerek yazın: <b>ayse.yilmaz</b>. Türkçe harf (ç, ğ, ı, ö, ş, ü) ve boşluk kullanamazsınız; <b>ş</b> yerine <b>s</b>, <b>ı</b> yerine <b>i</b> yazın. Sonra <b>Sonraki</b>.</p>
        <p class="mut">Bu ad büyük olasılıkla <b>başkasına aittir</b>. Uyarı çıkması normaldir.</p>`,
      hint: 'Ayşe Yılmaz için: ayse.yilmaz (hepsi küçük, aralarında nokta, boşluk yok).',
      setup: (c) => resume(c, 'user', '/kayit/adres'),
      on: (ev, c) => {
        if (ev.type === 'acct-name-taken') return true;
        if (ev.type === 'acct-user' && !ev.ok) c.warn('Kırmızı uyarıyı okuyun. Yalnızca küçük harf (a-z), rakam ve nokta; en az 6 karakter. Örnek: ayse.yilmaz');
        if (ev.type === 'acct-user' && ev.ok) { c.L.adSecildi = true; c.note('Bu ad boşmuş. Genellikle ad.soyad alınmış olur; sorun değil, yola devam edelim.'); return true; }
        return false;
      },
      done: 'Böyle uyarılar gerçek sitelerde de çıkar: kullanıcı adları <b>herkes için tektir</b>, bir kişi bir adı alınca başkası alamaz.',
    },
    {
      title: 'Öneriden ya da rakamla seçin',
      html: `<p>Sitenin önerdiği adreslerden birini seçin; kutuya yazılır. <b>ayse.yilmaz1958</b> gibi (ad, nokta, soyad, <b>doğum yılı</b>) olanı seçmeniz önerilir: okuması da söylemesi de kolaydır. Sonra <b>Sonraki</b>'ye tıklayın.</p>
        <p class="mut">Adreste doğum yılı olabilir, çünkü adres herkese görünür bir addır. Şifrede ise doğum yılı kullanmayın; tahmin edilir.</p>
        <p class="mut">Kaçının: çok uzun adlar, art arda rakamlar (ayse.yilmaz3847291). Telefonda birine adresinizi söylerken zor olur.</p>`,
      hint: 'Öneriler sarı kutuda düğme olarak duruyor. Birine tıklayınca kutuya yazılır; sonra Sonraki\'ye basın.',
      setup: (c) => resume(c, 'oner', '/kayit/adres'),
      check: (c) => !!c.L.adSecildi,
      on: (ev, c) => {
        if (ev.type === 'acct-pick') c.note('Adres kutuya yazıldı. Şimdi <b>Sonraki</b>\'ye tıklayın.');
        if (ev.type === 'acct-name-taken') c.warn('Bu ad da alınmış. Öneri düğmelerinden birini seçin.');
        if (ev.type === 'acct-user' && !ev.ok && ev.reason !== 'alinmis') c.warn('Kırmızı uyarıyı okuyun; kullanıcı adı yalnızca küçük harf, rakam ve nokta içerebilir.');
        return ev.type === 'acct-user' && ev.ok;
      },
      done: 'Adresiniz belli oldu. Okuması kolay bir ad, ileride işinizi çok kolaylaştırır.',
    },
    {
      title: 'Uzun bir şifre belirleyin',
      html: `<p>İki kutuya da aynı, en az <b>12 karakterlik</b> şifreyi yazın. Birkaç bağımsız kelimeyle kendinize ait uzun bir cümle uydurun; başka yerde kullandığınız şifreyi yazmayın.</p>
        <p class="mut">Örnek şifre kullanmayın; kendinize ait uydurma bir cümle belirleyin. Adınız, soyadınız, doğum yılınız ya da 123456 olmasın. <b>👁 Şifreyi göster</b> ile yazdığınızı yalnızca yanınızda kimse yokken kontrol edin.</p>`,
      hint: 'Boşluk da bir karakterdir: kelimeleri boşlukla ayırabilirsiniz. Sitenin renkli çubuğu şifrenin gücünü gösterir.',
      setup: (c) => resume(c, 'sifre', '/kayit/sifre'),
      on: (ev, c) => {
        if (ev.type === 'acct-pass-show') c.note('Şifreyi gözle kontrol edebilirsiniz; ama yalnızca yanınızda kimse yokken gösterin.');
        if (ev.type !== 'acct-pass') return false;
        if (ev.ok && ev.len >= 12) return true;
        if (ev.ok) { c.warn('Şifre kısa. En az 12 karakter olacak şekilde uzatın.'); return false; }
        if (ev.soft) c.warn('Bu şifre kısa. 12 ve üzeri olacak şekilde uzatın: birkaç kelime daha ekleyin.');
        else if (ev.reason === 'uyusmuyor') c.warn('İki şifre aynı değil. İkinci kutuya birincinin aynısını yazın; kopyalamak için şifreyi gösterebilirsiniz.');
        else c.warn('Şifre kabul edilmedi; sayfadaki kırmızı uyarıyı okuyup düzeltin.');
        return false;
      },
      done: 'Şifre kabul edildi. Uzun bir cümle, kısa ve karmaşık bir şifreden hem daha güçlü hem hatırlaması daha kolaydır.',
    },
    {
      title: 'Kurtarma telefonu',
      html: `<p>Şimdi telefon numaranızı yazın: <b>0555 123 45 67</b>. Şifrenizi unutursanız ya da biri hesabınıza girmeye çalışırsa <b>SMS kodu</b> bu numaraya gelir.</p>
        <p><b>Kurtarma e-postası</b> bu alıştırmada boş kalmalı. Gerçek adres girmeyin. Sonra <b>Kod gönder</b>'e tıklayın.</p>
        <p class="mut">Bu bir benzetimdir; gerçek telefon veya e-posta adresi girmeyin. Karttaki örnek telefon numarasını kullanın.</p>`,
      hint: 'Numarayı 0555 123 45 67 ya da 05551234567 diye yazabilirsiniz.',
      setup: (c) => resume(c, 'telefon', '/kayit/telefon'),
      on: (ev, c) => {
        if (ev.type === 'acct-phone' && !ev.ok) c.warn('Kırmızı uyarıyı okuyun. Numara 05 ile başlar ve 11 rakamdır. Kurtarma e-postasını yazmayacaksanız boş bırakın.');
        return ev.type === 'acct-phone' && ev.ok;
      },
      done: 'Telefonunuza SMS gönderildi. Ekranın sağ altında “SMS · E-HESABIM” çıkacak.',
    },
    {
      title: 'SMS kodunu yazın',
      html: '<p>Sağ altta çıkan <b>SMS</b>\'teki <b>6 haneli kodu</b> sayfadaki kutuya yazın ve <b>Doğrula</b>\'ya tıklayın.</p><p class="mut">Kod gelmediyse “Yeniden gönder”e basın.</p>',
      hint: 'Kod 6 rakamdır. SMS kutusu 40 saniye kalır.',
      setup: (c) => resume(c, 'kod', '/kayit/kod'),
      on: (ev, c) => {
        if (ev.type === 'acct-code' && !ev.ok) c.warn('Kod yanlış. SMS\'teki 6 haneli sayıyı dikkatle yazın; gerekirse “Yeniden gönder”e basın.');
        return ev.type === 'acct-code' && ev.ok;
      },
      done: 'Telefon doğrulandı. Bu kodu <b>kimseye söylemeyin</b>; hiçbir görevli sizi arayıp kod istemez.',
    },
    {
      title: 'Şartları kabul edin',
      html: '<p>Gizlilik ve şartlar metnini aşağı kaydırarak okuyun. <b>Şartları okudum ve kabul ediyorum</b> kutusunu işaretleyip <b>Hesabı oluştur</b>\'a tıklayın.</p><p class="mut">Gerçek sitelerde bu metin çok uzundur; en azından <b>şifreden kimin sorumlu olduğuna</b> ve <b>bilgilerin nasıl kullanıldığına</b> göz atın.</p>',
      hint: 'Kutuya tıklayınca içinde ✔ işareti çıkar.',
      setup: (c) => resume(c, 'sartlar', '/kayit/sartlar'),
      on: (ev, c) => {
        if (ev.type === 'acct-terms') c.warn('Hesap açmak için kutuyu işaretlemeniz gerekir.');
        if (ev.type === 'acct-created') { c.L.mail = ev.mail; return true; }
        return false;
      },
      done: 'Hesabınız açıldı. Sayfada yeni adresiniz büyük puntolarla yazıyor.',
    },
    {
      title: 'Yeni adresle giriş',
      html: (c) => `<p>Yeni uydurma adresiniz: <b>${c.L.mail || 'ayse.yilmaz1958@ornek.com'}</b>. Gerçek hesap açılmadı; hiçbir adres veya şifreyi kaydetmeyin ya da paylaşmayın.</p>
        <p>Sonra sayfadaki <b>giriş sayfasına</b> bağlantısına tıklayın ve yeni adresiniz ile kaydı tamamladığınız şifreyle <b>Giriş yap</b>'a tıklayın. Yeniden başlatılmış alıştırmada örnek giriş bilgileri hesap sayfasında görünür.</p>`,
      setup: (c) => { resume(c, 'giris', '/kayit/tamam'); if (c.resumed) c.L.mail = 'ayse.yilmaz1958@ornek.com'; },
      hint: 'Adresi @ornek.com ile birlikte tam yazın. Şifre, kaydı tamamladığınız uydurma şifredir; yeniden başlatılmış örnekte giriş bilgileri hesap sayfasında görünür.',
      on: (ev, c) => {
        if (ev.type === 'hesap-login' && !ev.ok) c.note('Giriş olmadı. Adresi @ornek.com ile birlikte tam yazın; şifreyi büyük-küçük harfine dikkat ederek yazın.');
        return ev.type === 'hesap-login' && ev.ok && ev.yeni;
      },
      done: 'İçeri girdiniz: hesabınız çalışıyor. Çıkış yapmayı unutmayın.',
    },
    rehberSoru({
      title: 'Telefon geldi',
      html: '<p>Birisi sizi arıyor: “Hesabınıza girilmeye çalışıldı. Telefonunuza <b>6 haneli bir kod</b> geldi, okur musunuz, hesabınızı koruyalım.” Ne yaparsınız?</p>',
      opts: ['Kodu okurum, hesabımı korumaya çalışıyor', 'Telefonu kapatırım; kodu kimseye söylemem', 'Kodun yarısını söylerim'], ok: 1,
      wrong: 'Bu dolandırıcılığın klasik yolu. Kod kimseye söylenmez.',
      why: 'Doğru. Kod yalnızca sizin sitenin kutusuna yazmanız içindir. İsteyen herkes dolandırıcıdır; bankalar ve e-posta şirketleri sizi arayıp kod istemez.',
    }),
    rehberSoru({
      title: 'Alıştırma bilgileri',
      html: '<p>Bu derste adres ve şifre olarak ne kullanmalısınız?</p>',
      opts: ['Kendi gerçek bilgilerimi', 'Karttaki örnekleri ve kendime ait uydurma bir şifreyi', 'Bir yakınımın bilgilerini'], ok: 1,
      wrong: 'Gerçek ya da başka birinin kişisel bilgisini bu alıştırmaya yazmayın.',
      why: 'Doğru. Bu benzetimde yalnızca karttaki örnek bilgileri ve başka yerde kullanmadığınız uydurma bir şifreyi kullanın. Gerçek adres veya şifreyi alıştırmaya yazmayın, cihazda saklamayın ya da paylaşmayın.',
    }),
    { final: true, title: 'Tebrikler! 🎉', html: '<p>Bir uydurma e-posta hesabının nasıl açıldığını ve doğrulandığını öğrendiniz. Gerçek bilgileriniz kullanılmadı.</p>' },
  ],
};
