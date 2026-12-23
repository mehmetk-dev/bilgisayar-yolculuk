// Haftalık tekrar testleri. Her soru bir adımdır: yanlış cevapta açıklama çıkar, doğru cevap bulununca geçilir.
// Son adımda ilk denemede doğru bilinen soruların sayısı ve tekrar bakılacak konular gösterilir (lesson.test).
import { quiz } from './scenes.js';
import { K } from './common.js';

const IDS = ['a', 'b', 'c', 'd'];
const info = (html) => (el) => { el.className = 'sc sc-info'; el.innerHTML = html; };

// Bir soru: { t: adım başlığı, pic: resim/emoji (isteğe bağlı), q: soru, opts: seçenekler, ok: doğru seçeneğin sırası (0'dan), why: açıklama }
function soru({ t, pic, q, opts, ok, why }) {
  return {
    title: t,
    quiz: true,
    html: '<p>Yandaki soruyu okuyun ve doğru cevaba tıklayın.</p>',
    scene: quiz({
      kind: 'plain', text: pic ? `<div class="qz-pic">${pic}</div>` : '', question: q,
      options: opts.map((o, i) => [IDS[i], o]), correct: IDS[ok], explain: why,
      column: opts.some((o) => o.replace(/<[^>]+>/g, '').length > 24), shuffle: true,
    }),
    on: (ev, c) => {
      if (ev.type === 'quiz' && !ev.ok) c.warn('Bu sefer olmadı. Yandaki açıklamayı okuyun ve başka bir seçeneği deneyin.');
      return ev.type === 'quiz' && ev.ok;
    },
    done: 'Doğru!',
  };
}

// intro / scene / icon verilirse haftalık test yerine başka bir sınav olur (ör. kurs bitirme sınavı)
export function test({ id, no, title, desc, qs, intro, scene, icon = '✅', not }) {
  return {
    id, icon, title, desc, stage: 'scene', test: true, progressVersion: no >= 9 && no <= 13 && id === 'test' + no ? 2 : undefined, minutes: Math.round(qs.length * 1.5),
    steps: [
      {
        title: 'Nasıl çözülür?',
        html: `<p>${intro || `${no}. haftada öğrendiklerimizi`} <b>${qs.length} soruyla</b> tekrar edeceğiz.</p>
          <ul class="big-list"><li>Her soruda doğru cevaba tıklayın.</li><li>Yanlış seçerseniz açıklama çıkar; okuyup yeniden deneyin.</li><li>Sonunda kaç soruyu <b>ilk denemede</b> bildiğinizi göreceksiniz.</li></ul>
          <p class="mut">${not || 'Not değil, tekrar içindir. Acele etmeyin.'}</p>`,
        scene: info(scene || `<div class="sc-big">✅ ❓ ✅</div><p>${no}. hafta tekrar testi</p>`),
      },
      ...qs.map(soru),
      { final: true, title: 'Test bitti! 🎉', html: '', scene: info('<div class="sc-big">🏆</div><p>Tebrikler! Sonucunuz solda.</p>') },
    ],
  };
}

export const test1 = test({
  id: 'test1', no: 1, title: '1. hafta testi',
  desc: 'Açma-kapama, fare, tekerlek, touchpad ve pencereler üzerine 12 soru.',
  qs: [
    {
      t: 'Bilgisayarı açmak', pic: '⏻',
      q: 'Bilgisayarı açmak için nereye basarız?',
      opts: ['Klavyedeki Enter tuşuna', 'Kasadaki güç düğmesine', 'Farenin sol tuşuna'], ok: 1,
      why: 'Güç düğmesi kasanın önündedir; üzerinde ⏻ işareti vardır. Dizüstü bilgisayarda klavyenin üst köşesindedir.',
    },
    {
      t: 'Bilgisayarı kapatmak', pic: '🔌',
      q: 'İşimiz bitti. Bilgisayarı nasıl kapatırız?',
      opts: ['Fişini çekeriz', 'Ekranın düğmesine basarız', 'Başlat → ⏻ Güç → Kapat'], ok: 2,
      why: 'Fişi çekmek açık dosyaları bozabilir. Ekranın düğmesi yalnızca ekranı kapatır; kasa çalışmaya devam eder.',
    },
    {
      t: 'Uyku', pic: '🌙',
      q: 'Yarım saat ara vereceğiz, açık işlerimiz kaybolmasın istiyoruz. Hangisini seçeriz?',
      opts: ['Uyku', 'Kapat', 'Yeniden başlat'], ok: 0,
      why: 'Uyku, açık programları olduğu gibi bekletir. Fareyi oynatınca ya da bir tuşa basınca kaldığınız yerden devam edersiniz.',
    },
    {
      t: 'Yeniden başlat', pic: '🐢',
      q: 'Bilgisayar çok yavaşladı, takılıyor. İlk ne denenir?',
      opts: ['Fişi çekip takmak', 'Yeniden başlatmak', 'Uykuya almak'], ok: 1,
      why: 'Yeniden başlat, bilgisayarı düzgünce kapatıp açar ve takılan programları temizler. Hiçbir şey tepki vermiyorsa güç düğmesine 5–10 saniye basılı tutun; fişten çekmeyin.',
    },
    {
      t: 'Şifre neden görünmez?', pic: '🔒 ●●●●',
      q: 'Şifreyi yazarken harfler yerine ●●●● görünüyor. Neden?',
      opts: ['Yazdıklarınız bilgisayara ulaşmıyor', 'Yanımızdakiler şifreyi görmesin diye', 'Caps Lock açık'], ok: 1,
      why: 'Şifre her zaman gizli gösterilir. Yazdığınız harfler bilgisayara yine de ulaşır.',
    },
    {
      t: 'Çift tık', pic: '📝',
      q: 'Masaüstündeki bir programı açmak için ne yaparız?',
      opts: ['Bir kez tıklarız', 'Hızlıca iki kez tıklarız', 'Sağ tuşla tıklarız'], ok: 1,
      why: 'Tek tık yalnızca seçer (simge mavi olur). Çift tık açar. İki tıklama arasında beklemeyin: “tık-tık”.',
    },
    {
      t: 'Sağ tık', pic: '🖱',
      q: 'Bir dosyayı silmek ya da adını değiştirmek için çıkan küçük menüyü nasıl açarız?',
      opts: ['Farenin sağ tuşuna bir kez basarak', 'Tekerleği çevirerek', 'Sol tuşa üç kez basarak'], ok: 0,
      why: 'Sağ tık, üzerine tıkladığınız şeyle ilgili işlerin listesini açar: Aç, Kopyala, Sil, Yeniden adlandır…',
    },
    {
      t: 'Sürükle-bırak', pic: '📄 ➜ 📁',
      q: 'Bir dosyayı klasöre sürüklerken doğru sıra hangisi?',
      opts: ['Tıkla, bırak, sonra taşı', 'Sol tuşu basılı tut → taşı → klasörün üzerinde bırak', 'Çift tıkla, sonra sağ tıkla'], ok: 1,
      why: 'Tut, taşı, bırak. Sol tuşu klasörün tam üzerine gelene kadar bırakmayın.',
    },
    {
      t: 'Pencere düğmeleri', pic: '<b>—</b> &nbsp; ☐ &nbsp; ✕',
      q: 'Pencerenin sağ üstündeki <b>—</b> düğmesi ne yapar?',
      opts: ['Pencereyi kapatır', 'Pencereyi küçültüp görev çubuğuna indirir', 'Pencereyi ekranı kaplayacak kadar büyütür'], ok: 1,
      why: '— küçültür, ☐ ekranı kaplatır, ✕ kapatır. Küçülen pencere kapanmaz; görev çubuğundaki simgesine tıklayınca geri gelir.',
    },
    {
      t: 'Silinen dosya', pic: '🗑',
      q: 'Yanlışlıkla sildiğimiz bir dosya önce nereye gider?',
      opts: ['Tamamen yok olur', 'Masaüstüne', 'Geri Dönüşüm Kutusu\'na'], ok: 2,
      why: 'Silinen dosya Geri Dönüşüm Kutusu\'nda bekler; oradan geri yüklenebilir. Kutu boşaltılınca tamamen silinir.',
    },
    {
      t: 'Tekerlek', pic: '🖱',
      q: 'Uzun bir sayfada aşağıya doğru inmek için fare tekerleği nasıl çevrilir?',
      opts: ['Kendimize doğru', 'İleri doğru', 'Tekerleğe basılı tutarak'], ok: 0,
      why: 'Tekerleği kendinize doğru çekince sayfa aşağı iner, ileri itince yukarı çıkar.',
    },
    {
      t: 'Dizüstü touchpad', pic: '💻',
      q: 'Dizüstü bilgisayarda fare takılı değilken ekrandaki oku nasıl hareket ettirirsiniz?',
      opts: ['Klavyenin altındaki dokunmatik yüzeyde (touchpad) parmağımı kaydırarak', 'Ekrana klavyeyle vurarak', 'Yalnızca ok tuşlarıyla'], ok: 0,
      why: 'Touchpad, dizüstü bilgisayarların yerleşik faresidir; parmakla kaydırınca ok hareket eder, dokununca tıklar.',
    },
  ],
});

export const test2 = test({
  id: 'test2', no: 2, title: '2. hafta testi',
  desc: 'Klavyenin tuşları, büyük harf, Türkçe harfler ve işaretler üzerine 12 soru.',
  qs: [
    {
      t: 'Enter', pic: '<kbd>Enter ↵</kbd>',
      q: 'Not Defteri\'nde Enter tuşuna basınca ne olur?',
      opts: ['Bir harf silinir', 'Alt satıra geçilir', 'Harfler büyür'], ok: 1,
      why: 'Enter yeni bir satır açar. Pencerelerde ise “Tamam” demek yerine de kullanılır.',
    },
    {
      t: 'Backspace ve Delete', pic: '<kbd>⌫</kbd> &nbsp; <kbd>Delete</kbd>',
      q: 'Backspace ile Delete arasındaki fark nedir?',
      opts: ['İkisi aynı işi yapar', 'Backspace imlecin solundakini, Delete sağındakini siler', 'Backspace sağındakini, Delete solundakini siler'], ok: 1,
      why: 'Backspace geriye (sola), Delete ileriye (sağa) doğru siler.',
    },
    {
      t: 'Tek büyük harf', pic: 'Ali',
      q: '“Ali” yazarken yalnızca A\'yı büyük yazmak için ne yaparız?',
      opts: ['Caps Lock\'a basarız', 'Shift\'i basılı tutup A\'ya basarız', 'Enter\'a basarız'], ok: 1,
      why: 'Shift, basılı tuttuğunuz sürece büyük harf yazar. Caps Lock ise kapatana kadar her şeyi büyük yazar.',
    },
    {
      t: 'Harfler siliniyor', pic: '<kbd>Insert</kbd>',
      q: 'Yazının ortasına yeni harf eklerken sağdaki harfler siliniyor (üzerine yazıyor). Hangi tuşa yanlışlıkla basılmıştır?',
      opts: ['Insert', 'Caps Lock', 'Tab'], ok: 0,
      why: 'Insert tuşu üzerine yazma modunu açıp kapatır; bir kez daha basınca normale döner.',
    },
    {
      t: 'Şifre kabul edilmiyor', pic: '🔒 “Şifre yanlış”',
      q: 'Şifrenizi doğru bildiğiniz halde “şifre yanlış” diyor. İlk neye bakarsınız?',
      opts: ['İnternet bağlantısı açık mı?', 'Caps Lock ışığı yanıyor mu?', 'Ekran yakınlaştırması %100 mü?'], ok: 1,
      why: 'Şifrelerde büyük-küçük harf farklıdır. Caps Lock açıksa şifre yanlış yazılır.',
    },
    {
      t: '@ işareti', pic: '@',
      q: 'Türkçe Q klavyede @ işareti nasıl yazılır?',
      opts: [K('Shift', '2'), K('AltGr', 'Q'), K('Ctrl', 'A')], ok: 1,
      why: 'AltGr (boşluğun sağındaki Alt) basılı tutulup Q\'ya basılır. AltGr yoksa Ctrl + Alt + Q da olur.',
    },
    {
      t: 'Soru işareti', pic: '?',
      q: 'Soru işareti hangi tuşlarla yazılır?',
      opts: [K('Shift', '1'), K('Shift', '*'), K('AltGr', '?')], ok: 1,
      why: 'Shift + * soru işareti yazar. Shift + 1 ise ünlem (!) yazar.',
    },
    {
      t: 'İ ile I', pic: 'İZMİR · IĞDIR',
      q: 'İZMİR\'deki noktalı büyük <b>İ</b> hangi tuştadır?',
      opts: ['O\'nun solundaki I tuşunda', 'Ş\'nin yanındaki İ tuşunda', 'Caps Lock\'ın üstünde'], ok: 1,
      why: 'Türkçe klavyede iki ayrı tuş vardır: I tuşu noktasız ı/I, İ tuşu noktalı i/İ yazar.',
    },
    {
      t: 'Satırın sonu', pic: '<kbd>Home</kbd> &nbsp; <kbd>End</kbd>',
      q: 'İmleç uzun bir satırın ortasında. Tek tuşla satırın sonuna nasıl gidilir?',
      opts: ['Home', 'Enter', 'End'], ok: 2,
      why: 'Home satırın başına, End satırın sonuna götürür.',
    },
    {
      t: 'İmleç', pic: 'Merhaba<span style="color:var(--acc)">|</span>',
      q: 'Yazının içinde yanıp sönen ince çizginin adı nedir?',
      opts: ['Fare oku', 'İmleç', 'Kaydırma çubuğu'], ok: 1,
      why: 'İmleç, bir sonraki harfin nereye yazılacağını gösterir. Fareyle tıklayarak ya da ok tuşlarıyla yerini değiştirebilirsiniz.',
    },
    { t: 'F ve Q klavye', pic: '⌨ Q · F', q: 'Klavyenizde üst harf sırası “Q W E R T Y” diye gidiyor. Bu hangi klavyedir?', opts: ['Q klavye', 'F klavye', 'Dokunmatik klavye'], ok: 0, why: 'Q klavye. F klavyenin üst sırası “F G Ğ I O D” ile başlar.' },
    { t: 'ENG yazısı', pic: 'TUR · ENG', q: 'Yazarken ş, ğ, ü harfleri yerine işaretler çıkıyor. Sağ alttaki yazıya bakınca ENG görüyorsunuz. Ne yaparsınız?', opts: ['Alt + Shift ile TUR yaparım', 'Caps Lock tuşuna basarım', 'Num Lock tuşunu kapatırım'], ok: 0, why: 'Klavye dili İngilizce olmuş. Alt + Shift ya da sağ alttaki yazıya tıklayıp TUR seçmek yeter.' },
  ],
});

export const test3 = test({
  id: 'test3', no: 3, title: '3. hafta testi',
  desc: 'Seçme, kopyalama, kesme, geri alma, bul-değiştir ve kaydetme üzerine 14 soru.',
  qs: [
    {
      t: 'Önce seçmek', pic: '<span style="background:#b3d4fc">bilgisayar</span>',
      q: 'Bir yazıyı kopyalamadan önce ne yapmalıyız?',
      opts: ['Kaydetmeliyiz', 'Seçmeliyiz (mavi olmalı)', 'Enter\'a basmalıyız'], ok: 1,
      why: 'Kopyalama, kesme ve silme işlemleri seçili (mavi) yazıya uygulanır.',
    },
    {
      t: 'Hepsini seçmek', pic: K('Ctrl', 'A'),
      q: 'Ctrl + A ne yapar?',
      opts: ['Hepsini seçer', 'Kaydeder', 'Yazıyı siler'], ok: 0,
      why: 'A, İngilizce “All” (hepsi) kelimesinden gelir.',
    },
    {
      t: 'Kopyala ile Kes', pic: K('Ctrl', 'C') + ' &nbsp; ' + K('Ctrl', 'X'),
      q: 'Kopyala ile Kes arasındaki fark nedir?',
      opts: ['İkisi aynıdır', 'Kes, yazıyı tamamen siler; geri gelmez', 'Kopyalada yazı yerinde kalır; keste yerinden alınır'], ok: 2,
      why: 'İkisinde de yazı Pano\'ya gider. Kesilen yazı Ctrl + V ile yeni yerine konur: buna taşımak denir.',
    },
    {
      t: 'Pano', pic: '📋',
      q: 'Pano nedir?',
      opts: ['Kopyaladığımız ya da kestiğimiz yazının geçici olarak durduğu yer', 'Masaüstündeki bir klasör', 'Silinen dosyaların gittiği yer'], ok: 0,
      why: 'Pano\'daki yazı, siz yeni bir şey kopyalayana kadar orada kalır; istediğiniz kadar yapıştırabilirsiniz.',
    },
    {
      t: 'Can simidi', pic: '😱',
      q: 'Bütün yazı seçiliyken yanlışlıkla bir harfe bastınız ve yazının hepsi gitti! Ne yaparsınız?',
      opts: [`${K('Ctrl', 'X')} ile keserim`, 'Baştan yazarım', `${K('Ctrl', 'Z')} ile geri alırım`], ok: 2,
      why: 'Ctrl + Z son yaptığınızı geri alır; yazı geri gelir. Birkaç kez basarak daha da geriye gidebilirsiniz.',
    },
    {
      t: 'Yinele', pic: K('Ctrl', 'Y'),
      q: 'Ctrl + Y ne zaman işe yarar?',
      opts: ['Ctrl + Z ile geri aldığımı geri getirmek için', 'Yazıyı yazdırmak için', 'Yeni sayfa açmak için'], ok: 0,
      why: 'Ctrl + Z geri alır, Ctrl + Y yineler. Bir şey geri almadıysanız Ctrl + Y bir şey yapmaz.',
    },
    {
      t: 'Fareyle kopyalamak', pic: '🖱 Sağ tık',
      q: 'Kısayolu unuttunuz. Seçili yazıyı fareyle nasıl kopyalarsınız?',
      opts: ['Yazıya üç kez tıklarım', 'Seçili yazıya sağ tıklayıp “Kopyala”yı seçerim', 'Boş bir yere çift tıklarım'], ok: 1,
      why: 'Sağ tık menüsünde Kes, Kopyala ve Yapıştır hep vardır.',
    },
    {
      t: 'Başlıktaki yıldız', pic: '*Adsız - Not Defteri',
      q: 'Pencerenin başlığında *Adsız yazıyor. Baştaki yıldız ne demek?',
      opts: ['Dosya çok önemli', 'Kaydedilmemiş değişiklik var', 'Dosya silinmiş'], ok: 1,
      why: 'Kaydedince yıldız kaybolur ve başlıkta dosyanın adı yazar.',
    },
    {
      t: 'Kapatırken soru', pic: '❓ Değişiklikleri kaydetmek istiyor musunuz?',
      q: 'Not Defteri ya da Word\'ü kapatırken “Değişiklikleri kaydetmek istiyor musunuz?” sorusu çıktı. “Kaydetme”ye basarsanız ne olur?',
      opts: ['Program kapanmaz', 'Son kaydettiğinizden sonra yazdıklarınız gider', 'Dosya otomatik kaydedilir'], ok: 1,
      why: 'Üç düğme vardır. <b>Kaydet</b>: yazdıklarınızı saklar, sonra kapatır. <b>Kaydetme</b>: son kaydınızdan sonra yazdıklarınızı atar, sonra kapatır. <b>İptal</b>: kapatmaktan vazgeçer; yazınız açık kalır. Emin değilseniz İptal\'e basıp önce Ctrl + S ile kaydedin.',
    },
    {
      t: 'Kaydetmek', pic: '💾',
      q: 'Yazdıklarımızın kaybolmaması için hangi kısayolu kullanırız?',
      opts: [K('Ctrl', 'S'), K('Ctrl', 'O'), K('Ctrl', 'V')], ok: 0,
      why: 'S, İngilizce “Save” (kaydet) kelimesinden gelir. İlk kayıtta dosyaya bir ad verilir.',
    },
    {
      t: 'Açmak', pic: '📂',
      q: 'Dün kaydettiğiniz bir yazıyı Not Defteri\'nde yeniden açmak için?',
      opts: [K('Ctrl', 'Z'), K('Ctrl', 'O'), K('Ctrl', 'A')], ok: 1,
      why: 'Ctrl + O (Dosya → Aç) kaydettiğiniz dosyaların listesini gösterir. O, İngilizce “Open” (aç) kelimesinden gelir.',
    },
    {
      t: 'Üç kez tıklama', pic: '🖱 ×3',
      q: 'Bir satırın ya da paragrafın tamamını fareyle en hızlı nasıl seçersiniz?',
      opts: ['Tek tıkla', 'Çift tıkla', 'Hızlıca üç kez tıklayarak'], ok: 2,
      why: 'Tek tık imleci koyar, çift tık kelimeyi seçer, üç tık satırın/paragrafın tamamını seçer.',
    },
    {
      t: 'Kaydet ve Farklı kaydet', pic: '💾',
      q: 'Asıl dosyayı bozmadan aynı yazıyı başka bir adla ya da başka bir klasöre kaydetmek için hangisi kullanılır?',
      opts: ['Farklı kaydet', 'Yeni sekme', 'Geri al'], ok: 0,
      why: 'Farklı kaydet yeni bir kopya oluşturur; asıl dosya olduğu gibi kalır.',
    },
    {
      t: 'Bul ve Değiştir', pic: '🔎',
      q: 'Uzun bir yazıda bir kelimeyi bulmak ve yenisiyle değiştirmek için hangi kısayollar kullanılır?',
      opts: [K('Ctrl', 'F') + ' ve ' + K('Ctrl', 'H'), K('Ctrl', 'C') + ' ve ' + K('Ctrl', 'V'), K('Ctrl', 'A') + ' ve ' + K('Ctrl', 'S')], ok: 0,
      why: 'Ctrl + F (Find) kelimeyi bulur, Ctrl + H kelimeyi yenisiyle değiştirir.',
    },
  ],
});

export const test4 = test({
  id: 'test4', no: 4, title: '4. hafta testi',
  desc: 'Donanım-yazılım, yazılım türleri, giriş-çıkış, RAM, disk ve ilk kontroller üzerine 12 soru.',
  qs: [
    {
      t: 'Donanım', pic: '⌨ 🎨 🪟',
      q: 'Hangisi donanımdır?',
      opts: ['Paint', 'Klavye', 'Windows'], ok: 1,
      why: 'Donanım elle tutulur. Paint ve Windows ise programdır, yani yazılımdır.',
    },
    {
      t: 'Yazılım', pic: '🖨 📝 🖱',
      q: 'Hangisi yazılımdır?',
      opts: ['Yazıcı', 'Fare', 'Not Defteri'], ok: 2,
      why: 'Not Defteri bir programdır, elle tutulmaz. Yazıcı ve fare donanımdır.',
    },
    {
      t: 'Giriş birimi', pic: '➡ 🗄',
      q: 'Hangisi giriş birimidir (bilgisayara bilgi verir)?',
      opts: ['Hoparlör', 'Mikrofon', 'Yazıcı'], ok: 1,
      why: 'Mikrofon sesimizi bilgisayara verir. Hoparlör ve yazıcı bilgisayardan bilgi alır: çıkış birimidir.',
    },
    {
      t: 'Çıkış birimi', pic: '🗄 ➡',
      q: 'Hangisi çıkış birimidir (bilgisayardan bilgi alır)?',
      opts: ['Ekran', 'Kamera', 'Klavye'], ok: 0,
      why: 'Ekran, bilgisayarın gösterdiğini bize iletir. Kamera ve klavye giriş birimidir.',
    },
    {
      t: 'Dokunmatik ekran', pic: '👆📱',
      q: 'Dokunmatik ekran hangisidir?',
      opts: ['Yalnızca giriş', 'Yalnızca çıkış', 'Hem giriş hem çıkış'], ok: 2,
      why: 'Görüntüyü gösterir (çıkış), dokunuşumuzu da bilgisayara verir (giriş).',
    },
    {
      t: 'RAM', pic: '⚡ 📝 ❌',
      q: 'Elektrik kesildi; yazdığınız ama kaydetmediğiniz yazı kayboldu. Çünkü yazı neredeydi?',
      opts: ['Diskte', 'RAM\'de (çalışma masası)', 'USB bellekte'], ok: 1,
      why: 'RAM, o an açık olan işlerin durduğu çalışma masasıdır; elektrik gidince boşalır. Kaydedilen dosya ise diske yazılır ve kalıcıdır.',
    },
    {
      t: 'İşlemci', pic: '🧠',
      q: 'Bilgisayarın “beyni” sayılan, hesapları yapan parça hangisi?',
      opts: ['İşlemci (CPU)', 'Güç kaynağı', 'Kasa fanı'], ok: 0,
      why: 'İşlemci, programların istediği bütün hesapları yapar. Güç kaynağı elektrik verir, fan soğutur.',
    },
    {
      t: 'Dosya taşımak', pic: '💾 ➜ 🏠',
      q: 'Fotoğrafları evdeki başka bir bilgisayara götürmek istiyorsunuz. Hangisini kullanırsınız?',
      opts: ['RAM', 'Ekran kartı', 'USB bellek'], ok: 2,
      why: 'USB bellek takılıp çıkarılabilen küçük bir disktir; dosyaları cebinizde taşırsınız.',
    },
    {
      t: 'İşletim sistemi', pic: '🪟',
      q: 'Windows nedir?',
      opts: ['Bir donanım parçası', 'İşletim sistemi: bilgisayarı çalıştıran ana yazılım', 'Bir internet sitesi'], ok: 1,
      why: 'İşletim sistemi açılışta ilk çalışan yazılımdır; diğer programlar onun üzerinde çalışır.',
    },
    {
      t: 'Ekran kablosu', pic: '🖥 🔌',
      q: 'Ekranı bilgisayara bağlamak için günümüzde en çok hangi giriş kullanılır?',
      opts: ['HDMI', 'Kulaklık girişi', 'İnternet (Ethernet) girişi'], ok: 0,
      why: 'HDMI görüntüyü (ve sesi) ekrana taşır. Eski bilgisayarlarda mavi VGA girişi de görülür. Portları 3B uygulamada inceleyebilirsiniz.',
    },
    {
      t: 'Sistem ve uygulama yazılımı', pic: '⚙ 📦',
      q: 'Hangisi işletim sistemi (sistem yazılımı) değil, bir uygulama yazılımıdır?',
      opts: ['Windows', 'Kelime İşlemci (Word)', 'Linux / Pardus'], ok: 1,
      why: 'Windows ve Linux/Pardus bilgisayarı yöneten işletim sistemleridir. Word ise belge yazma işini gören bir uygulama yazılımıdır.',
    },
    {
      t: 'İlk kontrol', pic: '🖱❓',
      q: 'Kablosuz fare ekranda hiç hareket etmiyorsa ilk neye bakılır?',
      opts: ['Pil, altındaki açma düğmesi ve USB alıcısına', 'Ekran kablosuna', 'İnternet modemine'], ok: 0,
      why: 'Kablosuz farelerde pil bitmiş, alttaki düğme kapalı ya da USB alıcısı gevşemiş olabilir.',
    },
  ],
});

export const test5 = test({
  id: 'test5', no: 5, title: '5. hafta testi',
  desc: 'Başlat menüsü, görev çubuğu, pencereler, yan yana yerleştirme ve Görev Yöneticisi üzerine 12 soru.',
  qs: [
    {
      t: 'Başlat menüsü', pic: '⊞',
      q: 'Bilgisayardaki bütün programları nerede bulursunuz?',
      opts: ['Geri Dönüşüm Kutusu\'nda', '⊞ Başlat menüsünde', 'Masaüstü arka plan ayarlarında'], ok: 1,
      why: 'Başlat menüsü görev çubuğundadır. Masaüstünde simgesi olmayan programlar da oradadır.',
    },
    {
      t: 'Yazarak aramak', pic: '⊞ 🔍',
      q: 'Bir programı en hızlı nasıl bulursunuz?',
      opts: ['Başlat\'ı açıp programın adını yazmaya başlarım', 'Bütün klasörleri tek tek açarım', 'Bilgisayarı yeniden başlatırım'], ok: 0,
      why: 'Başlat açıkken yazmaya başlayınca arama yapılır; en üstteki sonucu Enter ile açarsınız.',
    },
    {
      t: 'Görev çubuğu', pic: '▁▁▁▁▁',
      q: 'Görev çubuğu nerededir?',
      opts: ['Pencerenin en üstünde', 'Ekranın en altındaki şeritte', 'Klavyenin üstünde'], ok: 1,
      why: 'Görev çubuğunda Başlat, arama, açık programlar ve sağda saat, ses, internet simgeleri bulunur.',
    },
    {
      t: 'Simgenin altındaki çizgi', pic: '🎨<br><span style="font-size:.4em">▬</span>',
      q: 'Görev çubuğundaki bir simgenin altında küçük bir çizgi var. Bu ne demek?',
      opts: ['Program açık', 'Program sabitlenmiş ama kapalı', 'Program güncelleme bekliyor'], ok: 0,
      why: 'Çizgi, programın açık olduğunu gösterir. Simgeye tıklayınca pencere öne gelir.',
    },
    {
      t: 'Küçülen pencere', pic: '<b>—</b>',
      q: 'Küçültülmüş (—) bir pencereyi nasıl geri getirirsiniz?',
      opts: ['Programı yeniden kurarım', 'Bilgisayarı yeniden başlatırım', 'Görev çubuğundaki simgesine tıklarım'], ok: 2,
      why: 'Küçülen pencere kapanmaz; görev çubuğunda bekler.',
    },
    {
      t: 'Alt + Tab', pic: K('Alt', 'Tab'),
      q: 'Alt + Tab ne işe yarar?',
      opts: ['Açık pencereler arasında geçmeye', 'Bilgisayarı kapatmaya', 'Yazıyı büyütmeye'], ok: 0,
      why: 'Alt\'ı basılı tutup Tab\'a basınca açık pencereler sırayla öne gelir.',
    },
    {
      t: 'Masaüstünü göstermek', pic: '🪟🪟🪟',
      q: 'Masaüstündeki bir dosyaya bakmak istiyorsunuz ama pencereler önünü kapatıyor. En hızlı yol?',
      opts: ['Hepsini tek tek kapatırım', 'Görev çubuğunun en sağ köşesine tıklarım', 'Bilgisayarı kapatırım'], ok: 1,
      why: 'Sağ alt köşedeki ince çizgi bütün pencereleri küçültür; bir daha tıklayınca geri gelirler.',
    },
    {
      t: 'Ses gelmiyor', pic: '🔇',
      q: 'Hoparlörden ses gelmiyor. İlk nereye bakarsınız?',
      opts: ['Sağ alttaki 🔊 simgesine', 'Başlat menüsündeki Paint\'e', 'Geri Dönüşüm Kutusu\'na'], ok: 0,
      why: 'Ses kısılmış ya da kapatılmış (🔇) olabilir. Simgeye tıklayıp çubuğu sağa çekin.',
    },
    {
      t: 'İnternet simgesi', pic: '📶',
      q: 'Sağ alttaki 📶 simgesi neyi gösterir?',
      opts: ['Pilin doluluğunu', 'İnternet (Wi-Fi) bağlantısını', 'Sesin düzeyini'], ok: 1,
      why: 'Wi-Fi simgesi, kablosuz internete bağlı olup olmadığınızı gösterir. Tıklayınca ağlar listelenir.',
    },
    {
      t: 'Masaüstü simgeleri', pic: '📝 🧮 🎨',
      q: 'Masaüstündeki simgeler ne işe yarar?',
      opts: ['Bilgisayarı hızlandırır', 'Yalnızca internet bağlantısını açar', 'Sık kullanılan programlara ve dosyalara hızlı ulaşmayı sağlar'], ok: 2,
      why: 'Simgeye çift tıklayınca program ya da dosya açılır.',
    },
    { t: 'Yan yana pencere', pic: '🪟🪟', q: 'Bir pencereyi ekranın sağ yarısına yerleştirmenin kısayolu hangisi?', opts: ['⊞ Windows tuşu + → (sağ ok)', 'Ctrl + →', 'Alt + F4'], ok: 0, why: 'Windows tuşu + sağ ok pencereyi sağ yarıya yerleştirir; sol ok sol yarıya. Pencereyi ekranın kenarına sürüklemek de aynı işi yapar.' },
    {
      t: 'Görev Yöneticisi', pic: K('Ctrl', 'Shift', 'Esc'),
      q: 'Donup kapanmayan bir programı sonlandırmak için Görev Yöneticisi hangi kısayolla açılır?',
      opts: [K('Ctrl', 'Shift', 'Esc'), K('Ctrl', 'C'), K('Alt', 'Shift')], ok: 0,
      why: 'Ctrl + Shift + Esc doğrudan Görev Yöneticisi’ni açar; donan programı seçip Görevi sonlandır diyebilirsiniz.',
    },
  ],
});

export const test6 = test({
  id: 'test6', no: 6, title: '6. hafta testi',
  desc: 'Klasör, taşıma, kopyalama, uzantılar, ZIP ve Geri Dönüşüm Kutusu üzerine 13 soru.',
  qs: [
    {
      t: 'Dosya ve klasör', pic: '📄 📁',
      q: 'Dosya ile klasör arasındaki fark nedir?',
      opts: ['İkisi aynıdır', 'Dosya bir kâğıt gibidir; klasör dosyaları bir arada tutar', 'Klasör bir programdır'], ok: 1,
      why: 'Klasörün içine dosya da başka klasör de konabilir.',
    },
    {
      t: 'Ad değiştirmek', pic: '✏',
      q: 'Seçili bir dosyanın adını değiştirmek için hangi tuşa basılır?',
      opts: ['F2', 'Enter', 'Delete'], ok: 0,
      why: 'F2 (ya da sağ tık → Yeniden adlandır). Yeni adı yazıp Enter\'a basılır.',
    },
    {
      t: 'Klasöre sürüklemek', pic: '📄 ➜ 📁',
      q: 'Bir dosyayı aynı diskteki bir klasörün üzerine sürüklerseniz ne olur?',
      opts: ['Kopyalanır', 'Silinir', 'Taşınır'], ok: 2,
      why: 'Aynı disk içinde sürüklemek taşır: dosya eski yerinden kalkar, yeni yerine gider.',
    },
    {
      t: 'USB\'ye sürüklemek', pic: '📄 ➜ 💾',
      q: 'Bir fotoğrafı USB belleğe sürüklerseniz ne olur?',
      opts: ['Kopyalanır; aslı yerinde kalır', 'Taşınır; aslı silinir', 'Hiçbir şey olmaz'], ok: 0,
      why: 'Farklı bir sürücüye (USB bellek gibi) sürüklemek kopyalar.',
    },
    {
      t: 'Silineni geri getirmek', pic: '♻',
      q: 'Delete ile sildiğiniz dosyayı nasıl geri getirirsiniz?',
      opts: ['Geri getirilemez', 'Geri Dönüşüm Kutusu\'nu açıp “Geri yükle”ye tıklarım', 'Bilgisayarı yeniden başlatırım'], ok: 1,
      why: 'Geri yükle, dosyayı silindiği eski yerine koyar.',
    },
    {
      t: 'Kutuyu boşaltmak', pic: '🗑 ➜ ∅',
      q: 'Geri Dönüşüm Kutusu boşaltılırsa içindekilere ne olur?',
      opts: ['Masaüstüne geri gelir', 'Tamamen silinir', 'USB belleğe taşınır'], ok: 1,
      why: 'Boşaltmadan önce içinde gerekli bir şey olmadığından emin olun.',
    },
    {
      t: 'USB\'yi çıkarmak', pic: '⏏',
      q: 'USB belleği bilgisayardan çekmeden önce ne yapmalısınız?',
      opts: ['Hiçbir şey, hemen çekebilirim', 'Bilgisayarı kapatmalıyım', '⏏ Çıkar\'a basıp “Donanım güvenle çıkarılabilir” yazısını beklemeliyim'], ok: 2,
      why: 'Dosya yazılırken çekilirse dosya bozulabilir.',
    },
    {
      t: 'Adres çubuğu', pic: '<small>Adres çubuğu</small>📄 Belgeler › Torunlarım',
      q: 'Dosya Gezgini\'nin adres çubuğunda “Belgeler › Torunlarım” yazıyor. Neredesiniz?',
      opts: ['Belgeler\'in içindeki Torunlarım klasöründe', 'Masaüstünde', 'USB bellekte'], ok: 0,
      why: 'Adres çubuğu, hangi klasörün içinde olduğunuzu soldan sağa gösterir. ← Geri ile bir önceki klasöre dönersiniz.',
    },
    {
      t: 'Dosya uzantısı', pic: '📄 fatura.pdf.exe',
      q: 'İndirdiğiniz dosyanın adı “fatura.pdf.exe” görünüyor. Bu dosya aslında nedir?',
      opts: ['Çalıştırılabilir bir programdır; güvenmiyorsanız açılmamalıdır', 'Sıradan bir PDF faturasıdır', 'Sıkıştırılmış bir fotoğraf paketidir'], ok: 0,
      why: 'Dosyanın gerçek türünü her zaman en sondaki uzantı belirler. .exe bir programdır; uzantıları açık tutarak bu tuzağı fark edersiniz.',
    },
    {
      t: 'Dosyada kısayollar', pic: K('Ctrl', 'C') + ' ➜ ' + K('Ctrl', 'V'),
      q: 'Not Defteri\'ndeki Ctrl + C ve Ctrl + V kısayolları dosyalarda da çalışır mı?',
      opts: ['Hayır, yalnızca yazıda çalışır', 'Evet: dosyayı seçip Ctrl + C, gideceği klasörde Ctrl + V', 'Yalnızca USB bellekte çalışır'], ok: 1,
      why: 'Ctrl + X ile kesip Ctrl + V ile yapıştırmak da dosyayı taşır.',
    },
    { t: 'Tek tek seçmek', pic: 'Ctrl + 🖱', q: 'Klasördeki 50 fotoğraftan yalnızca 3\'ünü seçmek için ne yaparsınız?', opts: ['Ctrl\'yi basılı tutup istediklerime tek tek tıklarım', 'Shift\'i basılı tutup ilkine ve sonuncusuna tıklarım', 'Ctrl + A\'ya basarım'], ok: 0, why: 'Ctrl ile aradan istediklerinizi seçersiniz. Shift baştan sona aralık seçer, Ctrl + A hepsini seçer.' },
    { t: 'Kayıp dosya', pic: '🕵️', q: 'Az önce kaydettiğiniz belgeyi bulamıyorsunuz. En hızlı yol?', opts: ['Dosya Gezgini → Giriş → Son kullanılanlar', 'Bilgisayarı yeniden başlatmak', 'Geri Dönüşüm Kutusu\'nu boşaltmak'], ok: 0, why: 'Giriş sayfası son açılan ve kaydedilen dosyaları gösterir; sağ tık → Dosya konumunu aç ile klasörü de bulursunuz.' },
    {
      t: 'ZIP dosyası', pic: '🗜 .zip',
      q: 'İnternetten indirdiğiniz bir .zip dosyasının içindeki belgelere güvenli şekilde nasıl ulaşırsınız?',
      opts: ['Önce “Tümünü ayıkla” ile normal bir klasöre çıkarırım', 'Adının sonundaki .zip yazısını silerim', 'Dosyayı Paint ile açarım'], ok: 0,
      why: 'ZIP dosyası sıkıştırılmış bir pakettir; önce ayıklayıp normal klasörden çalışmak gerekir.',
    },
  ],
});

export const test7 = test({
  id: 'test7', no: 7, title: '7. hafta testi',
  desc: 'Paint, Ekran Alıntısı ve Ayarlar üzerine 12 soru.',
  qs: [
    {
      t: 'Paint', pic: '🎨',
      q: 'Paint ne işe yarar?',
      opts: ['Resim çizmeye ve düzenlemeye', 'Yazı yazmaya ve hesap yapmaya', 'İnternette gezinmeye'], ok: 0,
      why: 'Paint basit bir resim programıdır: kalem, fırça, şekil, doldurma, yazı ve silgi araçları vardır.',
    },
    {
      t: 'Renk seçmek', pic: '🔴🟢🔵',
      q: 'Paint\'te kırmızı bir çizgi çizmek istiyorsunuz. Sıra nasıl olmalı?',
      opts: ['Önce çizerim, sonra rengi seçerim', 'Önce kırmızıya tıklarım, sonra çizerim', 'Rengi dosyayı kaydettikten sonra seçerim'], ok: 1,
      why: 'Seçtiğiniz renk, bundan sonra çizeceklerinize uygulanır.',
    },
    {
      t: 'İçini boyamak', pic: '▭ ➜ 🟥',
      q: 'Çizdiğiniz bir dikdörtgenin içini tek tıkla boyamak için hangi araç?',
      opts: ['Silgi', 'Kalem', 'Doldur (🪣 boya kovası)'], ok: 2,
      why: 'Doldur aracı kapalı bir alanın içini boyar. Şeklin çizgisinde boşluk varsa boya taşar; o zaman Ctrl + Z.',
    },
    {
      t: 'Yanlış çizim', pic: '〰❌',
      q: 'Paint\'te yanlış bir şey çizdiniz. En hızlı düzeltme hangisi?',
      opts: [K('Ctrl', 'Z'), 'Paint\'i kapatıp açmak', 'Bütün resmi silgiyle silmek'], ok: 0,
      why: 'Ctrl + Z, Not Defteri\'nde olduğu gibi Paint\'te de son yaptığınızı geri alır.',
    },
    {
      t: 'Ekran Alıntısı', pic: '✂',
      q: 'Ekran Alıntısı ne işe yarar?',
      opts: ['Ekranın bir bölümünün resmini almaya', 'Pencereleri yan yana dizmeye', 'Yazıları büyütmeye'], ok: 0,
      why: 'Örneğin bir hata mesajının resmini alıp yardım isteyeceğiniz kişiye gönderebilirsiniz.',
    },
    {
      t: 'Alıntı kısayolu', pic: '✂ ⌨',
      q: 'Gerçek Windows bilgisayarda Ekran Alıntısı hangi kısayolla açılır?',
      opts: [K('Ctrl', 'S'), K('⊞', 'Shift', 'S'), K('Alt', 'Tab')], ok: 1,
      why: 'Windows tuşu + Shift + S. Alınan resim panoya gider; Ctrl + V ile Paint\'e, e-postaya ya da mesaja yapıştırılır.',
    },
    {
      t: 'Arka plan', pic: '🖼',
      q: 'Masaüstünün arka plan resmini nereden değiştirirsiniz?',
      opts: ['Ayarlar → Kişiselleştirme', 'Ayarlar → Saat ve dil', 'Görev Yöneticisi'], ok: 0,
      why: 'Kişiselleştirme\'den hazır resimlerden birini ya da kendi fotoğrafınızı seçebilirsiniz.',
    },
    {
      t: 'Wi-Fi şifresi', pic: '📶 🔑',
      q: 'Evdeki Wi-Fi ağına bağlanırken istenen şifre nedir?',
      opts: ['Bankamın şifresi', 'Modemin altında yazan (ya da ev sahibinden alınan) ağ şifresi', 'E-posta şifrem'], ok: 1,
      why: 'Wi-Fi şifresi modemin altındaki etikette yazar. Başka hiçbir şifrenizi buraya yazmayın.',
    },
    {
      t: 'Şifresiz ağlar', pic: '📶 🔓',
      q: 'Kafede şifresiz (açık) bir Wi-Fi ağına bağlandınız. Ne yapmamalısınız?',
      opts: ['Haber okumak', 'Hava durumuna bakmak', 'Banka işlemi yapmak, şifre girmek'], ok: 2,
      why: 'Şifresiz ağlarda gönderdikleriniz başkalarınca görülebilir. Banka işlemlerini evde ya da telefonun kendi internetiyle yapın.',
    },
    {
      t: 'Küçük yazılar', pic: '<span style="font-size:.35em">küçük yazı</span> ➜ büyük',
      q: 'Ekrandaki yazılar okunamayacak kadar küçük. Ne yaparsınız?',
      opts: ['Ayarlar → Erişilebilirlik → Metin boyutu ile büyütürüm', 'Ekran çözünürlüğünü en düşüğe çekerim', 'Ekran parlaklığını artırırım'], ok: 0,
      why: 'Metin boyutu bütün programlardaki yazıları büyütür. Tarayıcıda ise Ctrl + tekerlek de sayfayı büyütür.',
    },
    { t: 'Saat yanlış', pic: '🕒 ❌', q: 'Bilgisayarın saati yıllarca geride ve güvenli siteler “Bağlantınız gizli değil” diyor. İlk neye bakarsınız?', opts: ['Tarih ve saatin doğru olup olmadığına: Ayarlar → Saat ve dil → Saati otomatik ayarla', 'Sitelerin hepsinin bozuk olduğuna', 'Masaüstü arka plan resmine'], ok: 0, why: 'Yanlış tarih, sitelerin sertifikasını geçersiz gösterir. Saati otomatik ayarlamak çoğu zaman sorunu çözer.' },
    { t: 'Denetim Masası', pic: '🎛', q: 'Windows 7’de bir programı kaldırmak için hangi yol izlenir?', opts: ['Denetim Masası → Programlar ve Özellikler → programı seç → Kaldır', 'Masaüstündeki simgeyi Geri Dönüşüm Kutusu’na atmak', 'Programı Başlat menüsüne sabitlemek'], ok: 0, why: 'Programlar ve Özellikler, yüklü programların listesini gösterir ve kaldırır. Yeni Windows’ta aynı iş Ayarlar → Uygulamalar’dan da yapılır.' },
  ],
});

export const test8 = test({
  id: 'test8', no: 8, title: '8. hafta testi',
  desc: 'İnternet, indirme, program kurma ve işletim sistemi üzerine 16 soru.',
  qs: [
    {
      t: 'Adresi bilmiyorsanız', pic: '🔍',
      q: 'Bir sitenin adresini bilmiyorsunuz. Ne yaparsınız?',
      opts: ['Aradığımı kelimelerle yazıp ararım', 'Adresi ezberleyene kadar beklerim', 'Dosya Gezgini\'nde ararım'], ok: 0,
      why: 'Adresi biliyorsanız adres çubuğuna yazın; bilmiyorsanız aradığınızı kelimelerle yazın, sonuçlardan seçin.',
    },
    {
      t: '“Sponsorlu” yazan sonuç', pic: '<span class="ad-tag">Sponsorlu</span>',
      q: 'Arama sonuçlarının en üstünde “Sponsorlu” yazan bir sonuç var. Bu ne demek?',
      opts: ['En güvenilir sonuçtur', 'Para verilerek üste konmuştur; genellikle tıklanmaz', 'Devletin resmî sitesidir'], ok: 1,
      why: 'Reklamlar bazen asıl siteye benzeyen sahte ya da ücretli sayfalara götürür. Altındaki normal sonuçlara bakın.',
    },
    {
      t: 'Hangi İNDİR düğmesi?', pic: '🟩 İNDİR 🟩 İNDİR',
      q: 'Bir program sayfasında birçok büyük yeşil “İNDİR” düğmesi var. Hangisine tıklarsınız?',
      opts: ['Sayfanın en üstündeki ilk yeşil düğmeye', 'Yanıp sönen reklam kutusuna', 'Hiçbirine; programın adının yazdığı sade indirme bağlantısına'], ok: 2,
      why: 'Büyük, parlak İNDİR düğmeleri çoğunlukla reklamdır. Mümkünse programın kendi resmî sitesinden indirin.',
    },
    {
      t: 'İndirilenler', pic: '⬇',
      q: 'İnternetten indirdiğiniz dosyalar nereye gider?',
      opts: ['Masaüstüne', 'İndirilenler klasörüne', 'Geri Dönüşüm Kutusu\'na'], ok: 1,
      why: 'Dosya Gezgini\'nin solunda ⬇ İndirilenler klasörü vardır.',
    },
    {
      t: 'İzin penceresi', pic: '🛡 “Değişiklik yapılsın mı?”',
      q: 'Kurulumda “Bu uygulamanın cihazınızda değişiklik yapmasına izin veriyor musunuz?” sorusu çıktı. Ne yaparsınız?',
      opts: ['Her zaman Evet derim', 'Programı ben indirdiysem Evet; tanımıyorsam Hayır derim', 'Bilgisayarı kapatırım'], ok: 1,
      why: 'Bu pencere sizi korumak içindir. Siz başlatmadığınız bir kurulumda çıkarsa Hayır deyin.',
    },
    {
      t: 'Ek yazılımlar', pic: '☑ Araç çubuğunu da kur',
      q: 'Kurulum sırasında önceden işaretlenmiş “Önerilen: araç çubuğunu da kur” kutucukları var. Ne yaparsınız?',
      opts: ['İşaretlerini kaldırırım', 'Olduğu gibi bırakırım', 'Kurulumu yarıda keserim'], ok: 0,
      why: 'Bu ek yazılımlar çoğunlukla istenmeyen reklam programlarıdır. Her kurulum ekranını okuyarak ilerleyin.',
    },
    {
      t: 'Programı kaldırmak', pic: '🗑 💿',
      q: 'Artık kullanmadığınız bir programı nasıl kaldırırsınız?',
      opts: ['Masaüstündeki simgesini silerim', 'Ayarlar → Uygulamalar → Kaldır', 'Bilgisayarı yeniden başlatırım'], ok: 1,
      why: 'Masaüstündeki simge yalnızca bir kısayoldur; silmek programı kaldırmaz.',
    },
    {
      t: 'Sürücü', pic: '🖨 ↔ 🗄',
      q: 'Sürücü (driver) nedir?',
      opts: ['İnternet tarayıcısının bir eklentisi', 'Bir parçanın (yazıcı gibi) bilgisayarla anlaşmasını sağlayan küçük program', 'Bir çeşit USB bellek'], ok: 1,
      why: 'Sürücüsü olmayan yazıcı takılı olsa bile çalışmaz.',
    },
    {
      t: 'Sarı ünlem', pic: '⚠',
      q: 'Aygıt Yöneticisi\'nde bir aygıtın yanında sarı ünlem var. Ne demek?',
      opts: ['Aygıt çok yeni', 'Aygıt kapalı', 'O aygıtın sürücüsü eksik ya da sorunlu'], ok: 2,
      why: 'Sağ tık → Sürücüyü güncelleştir ile çözülebilir; olmazsa üreticinin kendi sitesinden indirilir.',
    },
    {
      t: 'Kurulumdan önce', pic: '💽 ➜ 🗄',
      q: 'İşletim sistemini yeniden kurmadan önce ilk ne yapılmalı?',
      opts: ['Önemli dosyaların yedeği alınmalı', 'Masaüstü arka planı değiştirilmeli', 'Yazıcı kâğıdı eklenmeli'], ok: 0,
      why: 'Kurulum seçilen diski biçimlendirebilir; diskteki her şey silinir.',
    },
    { t: 'İşletim sistemi', pic: '🪟 🐧 🐆', q: 'Okullardaki akıllı tahtalarda çalışan yerli işletim sistemi hangisidir?', opts: ['Pardus (ETAP)', 'Windows 7', 'macOS'], ok: 0, why: 'Pardus, TÜBİTAK ULAKBİM’in geliştirdiği Linux tabanlı yerli işletim sistemidir; akıllı tahtalarda Pardus ETAP kullanılır.' },
    { t: 'Tarayıcı mı, arama motoru mu?', pic: '🌐 🔎', q: 'Hangisi bir arama motorudur?', opts: ['Microsoft Edge', 'Google Chrome', 'Bing'], ok: 2, why: 'Edge ve Chrome tarayıcıdır (program); Bing, Google, Yandex arama motorudur (tarayıcının içinde açılan site).' },
    { t: 'Antivirüs', pic: '🛡', q: 'Windows 10 ve 11’de ek antivirüs programı almak zorunlu mudur?', opts: ['Hayır; Windows Güvenliği hazır gelir ve kendiliğinden güncellenir', 'Evet, aksi hâlde internete hiç girilemez', 'Evet, ama yalnızca ücretli olanlar işe yarar'], ok: 0, why: 'Windows Güvenliği çoğu ev kullanıcısı için yeterlidir. Birden çok antivirüs birbirini bozar.' },
    { t: 'Video kalitesi', pic: '🎞 1080p', q: 'Telefonda kotanız kısıtlı. Video izlerken hangi kalite kotanızı en az harcar?', opts: ['4K', '360p', '1080p'], ok: 1, why: 'Sayı küçüldükçe video daha az veri harcar. Küçük ekranda 360p–480p yeterlidir.' },
    { t: 'Allow / Block', pic: 'Allow · Block', q: 'Ekrana “Allow” ve “Block” düğmeleri çıktı. “Block” ne demek?', opts: ['Engelle', 'İzin ver', 'İleri'], ok: 0, why: 'Allow izin ver, Block engelle, Next ileri, Cancel vazgeç demektir.' },
    { t: 'Modem', pic: '📶❌', q: 'Wi-Fi bağlı görünüyor ama internet yok. Modemi nasıl yeniden başlatırsınız?', opts: ['Kapatır, yaklaşık 10 saniye bekler, yeniden açarım', 'Kapatıp hemen açarım', 'Kablolarını sökerim'], ok: 0, why: 'Modem tam kapansın diye 10 saniye beklenir; açılınca ışıklar yerine oturana kadar 1–2 dakika bekleyin.' },
  ],
});

// 3B "Donanım dersi"nin (bilgisayar.html#ders) tekrar testi
export const testDonanim = test({
  id: 'testDonanim', no: 4, title: 'Donanım testi: kasanın içi',
  desc: '3B donanım dersinin tekrarı: parçalar ve kablolar üzerine 15 soru.',
  qs: [
    { t: 'Anakart', pic: '🟩', q: 'Bütün parçaların takıldığı, onları birbirine bağlayan büyük kart hangisi?', opts: ['Ekran kartı', 'Anakart', 'Güç kaynağı'], ok: 1, why: 'Anakart şehrin yolları gibidir: işlemci, RAM, disk ve kartlar onun üzerinden haberleşir.' },
    { t: 'İşlemci', pic: '🧠', q: 'Bilgisayarın “beyni”, bütün hesapları yapan parça hangisi?', opts: ['İşlemci (CPU)', 'RAM', 'Fan'], ok: 0, why: 'İşlemci lokantadaki aşçı gibidir: tıkladığımız, yazdığımız her şey onun hesabından geçer.' },
    { t: 'İşlemcinin adı', pic: 'i5-4590', q: 'İlanda “Intel Core i5-4590” yazıyor. Tireden sonraki ilk sayı (4) ne demek?', opts: ['4. nesil: hangi yılın işlemcisi olduğu', '4 GB RAM', '4 tane fan'], ok: 0, why: 'Tireden sonraki ilk sayı nesildir, yani işlemcinin yılı: 4. nesil 2014 civarı, 12. nesil 2022 civarı. i3, i5, i7 ise sınıfıdır.' },
    { t: 'Yeni mi, güçlü mü?', pic: '🚗 2014 · 2022', q: 'Hangisi büyük ihtimalle daha hızlıdır?', opts: ['i7, 4. nesil', 'i5, 12. nesil', 'İkisi aynı'], ok: 1, why: 'Arabanın model yılı gibi: yeni nesil, eski nesilden çoğu zaman hızlıdır. Önce nesle, sonra sınıfa bakılır.' },
    { t: 'Soğutucu', pic: '🌡 🌀', q: 'İşlemcinin üstündeki metal kanatlar ve fan ne işe yarar?', opts: ['İşlemciyi hızlandırır', 'İşlemcinin ısısını alıp uzaklaştırır', 'Elektrik verir'], ok: 1, why: 'İşlemci çalışırken çok ısınır. Soğutucu arabanın radyatörü gibidir; olmasa işlemci kendini korumak için kapanır.' },
    { t: 'RAM: geçici hafıza', pic: '🗒', q: 'RAM için hangisi doğrudur?', opts: ['Fotoğraflar yıllarca burada saklanır', 'Açık işleri tutar; elektrik gidince içi silinir', 'Görüntüyü ekrana gönderir'], ok: 1, why: 'RAM çalışma masasıdır: üzerinde çalıştığınız işler oradadır, akşam masa temizlenir. Kalıcı saklama diskin işidir.' },
    { t: 'Elektrik kesildi', pic: '⚡ 📝 ❌', q: 'Kaydetmediğiniz yazı elektrik kesilince kayboldu. Yazı neredeydi?', opts: ['Diskte', 'RAM’de', 'Ekran kartında'], ok: 1, why: 'Yazı masanın üstündeydi (RAM), dolaba (diske) konmamıştı. Ctrl + S ile kaydetmek, masadakini dolaba koymaktır.' },
    { t: 'Disk dolu', pic: '🗄 100%', q: 'Bilgisayar “Disk dolu” uyarısı veriyor. Ne gerekir?', opts: ['Daha çok RAM', 'Daha büyük disk ya da gereksiz dosyaları silmek', 'Daha güçlü fan'], ok: 1, why: 'Dolap dolmuştur. RAM ise masadır; aynı anda çok program açınca yavaşlama oluyorsa artırılır.' },
    { t: 'İlan okumak', pic: '🏷', q: 'İlanda “16 GB RAM, 512 GB SSD” yazıyor. Fotoğraflarınız hangisine kaydedilir?', opts: ['16 GB RAM’e', '512 GB SSD’ye', 'İkisine de sığmaz'], ok: 1, why: 'SSD diskidir: dosyalar orada kalıcı durur. 16 GB RAM, o an açık işler için masadır.' },
    { t: 'SSD', pic: '⚡💽', q: 'Eski bilgisayar çok geç açılıyor. Hangi değişiklik en çok hızlandırır?', opts: ['Daha büyük ekran', 'HDD yerine SSD takmak', 'Yeni klavye'], ok: 1, why: 'SSD’de dönen parça yoktur; bilgiyi yongalarda saklar ve HDD’den kat kat hızlıdır.' },
    { t: 'Ekran kartı', pic: '🎨 ➜ 🖥', q: 'Ekrandaki görüntüyü çizip monitöre gönderen parça hangisi?', opts: ['Ekran kartı', 'Güç kaynağı', 'Disk'], ok: 0, why: 'Ekran kartı ressam gibidir; saniyede onlarca resim çizer. Monitör kablosu onun çıkışına takılır.' },
    { t: 'Güç kaynağı', pic: '🔌', q: 'Güç kaynağı (PSU) ne yapar?', opts: ['Dosyaları saklar', 'Prizdeki elektriği parçalara uygun hale getirip dağıtır', 'İnternete bağlar'], ok: 1, why: 'Telefonun şarj aleti gibidir: prizdeki güçlü elektriği parçalara uygun zayıf elektriğe çevirir ve kablolarla dağıtır.' },
    { t: 'Kablolar', pic: '🟧 🟦', q: 'Masaüstü bilgisayardaki bir SATA diske hangi kablolar takılır?', opts: ['Yalnızca güç kablosu', 'Yalnızca veri kablosu', 'Bir güç, bir veri kablosu'], ok: 2, why: 'Güç kablosu elektrik getirir, veri kablosu bilgiyi anakarta taşır. Biri eksikse bilgisayar diski kullanamaz. (M.2 SSD doğrudan anakarta takılır; kablosu yoktur.)' },
    { t: 'Fotoğrafın yolculuğu', pic: '🖼', q: 'Bir fotoğrafı açınca parçalar hangi sırayla çalışır?', opts: ['Ekran kartı → işlemci → disk → RAM', 'Disk → RAM → işlemci → ekran kartı', 'RAM → disk → ekran kartı → işlemci'], ok: 1, why: 'Dolaptan alınır (disk), masaya konur (RAM), işlenir (işlemci), çizilip gösterilir (ekran kartı → ekran).' },
    { t: 'Güvenlik', pic: '🔧 ⚠', q: 'Kasanın kapağını açmadan önce ilk ne yapılır?', opts: ['Bilgisayar kapatılır ve fişi çekilir', 'Fanlar elle durdurulur', 'Hiçbir şey; açıkken daha kolay'], ok: 0, why: 'Önce kapatıp fişi çekin, sonra bir metale dokunup statik elektriği boşaltın. Güç kaynağının içini ise hiç açmayın.' },
  ],
});

export const test9 = test({
  id: 'test9', no: 9, title: '9. hafta testi',
  desc: 'E-posta hesabı, yazışma, ekler, paylaşım izinleri ve kutu yönetimi üzerine 20 soru.',
  qs: [
    { t: 'Alıcı adresi', pic: '✉', q: 'Kartta “ayse.yilmaz@ornek.com” yazıyor. Kime alanına hangi adresi girmelisiniz?', opts: ['ayse.yilmaz@ornek.co', 'ayse.yilmaz@ornekk.com', 'ayse.yilmaz@ornek.com'], ok: 2, why: 'Tek bir harf farkı bile postayı başka bir alıcıya yönlendirebilir. Adresin @ işaretinden sonraki bölümünü de kontrol edin.' },
    { t: 'Kişisel cevap', pic: '✉', q: 'Öğretmen tüm sınıfa yazdı. Yalnızca öğretmene teşekkür etmek için hangi düğmeyi kullanırsınız?', opts: ['Yanıtla', 'Tümünü yanıtla', 'İlet'], ok: 0, why: 'Yanıtla ile gönderenin adresi gelir. Göndermeden önce alıcı satırını kontrol edin.' },
    { t: 'Faturayı aktarma', pic: '📄', q: 'Gelen faturayı ekiyle birlikte oğlunuza göndereceksiniz. Hangi işlemle başlarsınız?', opts: ['Yanıtla', 'İlet', 'Tümünü yanıtla'], ok: 1, why: 'İlet ile yeni alıcı seçebilir, ekleri ve önceki yazışmayı kontrol edip gönderebilirsiniz.' },
    { t: 'Müdüre kopya', pic: '✉', q: 'Dilekçeyi sekreterliğe gönderiyorsunuz. Müdürün de görünür bir kopya alması isteniyor. Müdürü hangi alana eklersiniz?', opts: ['Gizli (Bcc)', 'Bilgi (Cc)', 'Konu'], ok: 1, why: 'Bilgi alanındaki adresler diğer alıcılara görünür. Gizli alanı bu adresleri saklar.' },
    { t: 'Toplu duyuru', pic: '👥', q: 'Birbirini tanımayan 30 kişiye tek bir duyuru göndereceksiniz. Adresleri birbirinden nasıl saklarsınız?', opts: ['Adresleri Bilgi alanına yazarım', 'Adresleri Kime alanında virgülle ayırırım', 'Adresleri Gizli alanına yazarım'], ok: 2, why: 'Gizli (Bcc) alanındaki alıcılar birbirlerinin adresini göremez.' },
    { t: 'Yarım kalan ileti', pic: '📝', q: '“Taslak kaydedildi” yazısını gördükten sonra sekmeyi kapattınız. Yazmaya nereden devam edersiniz?', opts: ['Taslaklar', 'Gönderilmiş Öğeler', 'Giden Kutusu'], ok: 0, why: 'Taslaklar, henüz göndermediğiniz iletileri saklar.' },
    { t: 'İndirilen ek', pic: '📎', q: 'Bir eki indirdiniz ama hangi klasöre kaydettiğinizi unuttunuz. Tarayıcıda en doğrudan nasıl bulursunuz?', opts: ['Geçmişten posta sitesini açarım', 'Yer işaretlerinde dosya adını ararım', 'İndirmeler listesinden klasörünü açarım'], ok: 2, why: 'İndirmeler listesi dosyanın konumunu gösterir. Varsayılan klasör çoğunlukla İndirilenler’dir.' },
    { t: 'Sahte posta', pic: '🎣', q: '“Hesabınız askıya alındı, hemen şifrenizi girin” diyen bir posta geldi. Ne yaparsınız?', opts: ['Bağlantıya tıklayıp şifremi girerim', 'Bağlantıya tıklamam, İstenmeyen\'e atar ve gerekirse bankamı kendim ararım', 'Gönderene yanıt verip doğrularım'], ok: 1, why: 'Bankalar e-postayla şifre istemez. Bağlantıya tıklamayın; şüphede bankayı kartın arkasındaki numaradan arayın.' },
    { t: 'Ek sınırı', pic: '🎬', q: '850 MB’lık aile videosu ek sınırını aştı. Orijinalini yalnız ailenize nasıl ulaştırırsınız?', opts: ['Buluta yükleyip aile üyelerine erişim veririm', 'Dosyayı herkese açık bağlantıyla paylaşırım', 'Videoyu yeniden adlandırıp eklerim'], ok: 0, why: 'Ek sınırı hizmete göre değişir. Bulutta erişimi seçtiğiniz hesaplarla sınırlayıp bağlantıyı gönderin.' },
    { t: 'Şifre sıfırlama', pic: '🔑', q: 'Biri sizi arayıp “size gelen SMS kodunu söyleyin” diyor. Ne yaparsınız?', opts: ['Kapatırım; doğrulama kodu yalnızca ilgili sayfaya yazılır', 'Kodu söylerim', 'Kodu e-postayla gönderirim'], ok: 0, why: 'Hiçbir görevli kodu telefonda istemez. İsteyen dolandırıcıdır. Kod yalnızca kendi ekranınızdaki sayfaya yazılır.' },
    { t: 'Gmail ve Hotmail', pic: '@gmail · @hotmail', q: 'Adresi @hotmail.com olan biri ile @gmail.com olan biri birbirine e-posta gönderebilir mi?', opts: ['Hayır, aynı hizmette olmaları gerekir', 'Yalnızca ek yoksa', 'Evet, e-posta hizmetleri birbirine posta gönderir'], ok: 2, why: 'E-posta ortak bir sistemdir: hangi hizmette olursanız olun adres doğruysa posta ulaşır.' },
    { t: 'Bültenler', pic: '📰', q: 'Daha önce kaydolduğunuz güvenilir mağazanın bültenleri artık gelmesin istiyorsunuz. Ne yaparsınız?', opts: ['Son bülteni arşivlerim', 'Abonelikten çıkarım', 'İletileri okundu olarak işaretlerim'], ok: 1, why: 'Abonelikten çıkma işlemi yeni bültenleri durdurur. Şüpheli iletilerdeki bağlantıları açmayın.' },
    { t: 'İletinin sonu', pic: '✍', q: 'Yazdığınız her e-postanın altına adınızın ve telefonunuzun kendiliğinden eklenmesi için ne ayarlanır?', opts: ['Ayarlar → İmza', 'Taslaklar', 'Bilgi (Cc)'], ok: 0, why: 'E-posta ayarlarında tanımlanan imza, her yeni postanın altına otomatik olarak eklenir.' },
    { t: 'Depolama alanı', pic: '🧹', q: 'Büyük ekli iletiler çöp kutusunda hâlâ yer tutuyor. Nasıl alan açarsınız?', opts: ['İletileri gelen kutusuna geri taşırım', 'İçeriği kontrol edip gereksizleri kalıcı silerim', 'İletileri okundu olarak işaretlerim'], ok: 1, why: 'Kalıcı silmeden önce saklanacak belgeleri ayırın. Kota göstergesinin güncellenmesi zaman alabilir.' },
    { t: 'Hesap açma', pic: '👤', q: 'Seçtiğiniz kullanıcı adı alınmış. Nasıl devam edersiniz?', opts: ['Aynı adı farklı parolayla denerim', 'Yalnızca görünen adımı değiştiririm', 'Uygun başka bir kullanıcı adı denerim'], ok: 2, why: 'Hizmet, her hesap için benzersiz bir adres ister. Görünen ad adresi değiştirmez.' },
    { t: 'Hesaba dönüş', pic: '🔑', q: 'Parolanızı unuttunuz. Posta hizmetinin kendi giriş ekranında hangi seçeneği kullanırsınız?', opts: ['Yeni hesap oluştur', 'Şifremi unuttum', 'Başka hesap ekle'], ok: 1, why: 'Kurtarma adımlarıyla mevcut hesabınıza yeniden erişebilirsiniz. Yeni hesabın gelen kutusu ayrıdır.' },
    { t: 'Konuyu seçme', pic: '📝', q: 'Kurs merkezine mayıs ayı yoklama çizelgesini yolluyorsunuz. Hangi konu daha sonra aramayı kolaylaştırır?', opts: ['Mayıs ayı kurs yoklama çizelgesi', 'İstenen belge ektedir', 'Merhaba, iyi çalışmalar'], ok: 0, why: 'Dönem ve belge türü konu satırında olursa alıcı iletiyi kolayca ayırt eder.' },
    { t: 'Göndermeden önce', pic: '📎', q: 'Metinde “Özgeçmişim ektedir” yazdınız. Ekin hazır olduğunu nasıl anlarsınız?', opts: ['Dosya yolunu konu satırına yapıştırırım', 'Belgeyi bilgisayarımda açık bırakırım', 'Dosya adını görür, yüklemenin bitmesini beklerim'], ok: 2, why: 'Ataşla seçtiğiniz dosyanın adını ve yükleme durumunu kontrol edin. Yerel dosya yolu alıcıda çalışmaz.' },
    { t: 'Paylaşım yetkisi', pic: '☁', q: 'Bir arkadaşınız bütçeyi okuyabilsin ama değiştiremesin. Hangi rolü verirsiniz?', opts: ['Düzenleyici', 'Sahip', 'Görüntüleyici'], ok: 2, why: 'Görüntüleyici belgeyi açıp okuyabilir. Düzenleyici belgenin içeriğini değiştirebilir.' },
    { t: 'Gönderim kontrolü', pic: '📤', q: 'Başvuru postasını iki kez göndermek istemiyorsunuz. İlk gönderimde kullanılan adresi nereden kontrol edersiniz?', opts: ['Kişiler', 'Gönderilmiş Öğeler', 'Gelen Kutusu'], ok: 1, why: 'Gönderilmiş iletiyi açarak alıcıyı ve ekleri görebilirsiniz. Bu kayıt alıcının iletiyi okuduğunu göstermez.' },
  ],
});

export const test10 = test({
  id: 'test10', no: 10, title: '10. hafta testi',
  desc: 'Word’de belge düzeni, tablo, başlıklar, gözden geçirme ve teslim üzerine 28 soru.',
  qs: [
    { t: 'Başlık', pic: '📢', q: 'Merdivene asılacak duyurunun başlığını uzaktan okunur yapmak için ne yapılır?', opts: ['Büyük, kalın ve ortalı yazılır', 'Küçük ve sola dayalı yazılır', 'Altı çizgili yazılır'], ok: 0, why: 'Büyük, kalın ve ortalı başlık uzaktan okunur. Boyut “punto” ile ayarlanır (24–28).' },
    { t: 'Dilekçe metni', pic: '📄', q: 'Dilekçede paragrafın hem sol hem sağ kenarı düz görünsün. Hangi hizalamayı seçersiniz?', opts: ['Ortala', 'İki yana yasla', 'Sağa hizala'], ok: 1, why: 'İki yana yaslama sözcük aralıklarını ayarlar. Paragrafın son satırı kısa kalabilir.' },
    { t: 'Kâğıda sığdırmak', pic: '📄 📄', q: 'Belgenin son iki satırı ikinci sayfaya taştı. En iyi çözüm hangisi?', opts: ['Enter\'a basarak sayfayı doldurmak', 'İkinci sayfayı hiç yazdırmamak', 'Kenar boşluklarını daraltmak ya da yazıyı bir punto küçültmek'], ok: 2, why: 'Kenar boşluğunu daraltmak ve yazıyı biraz küçültmek sayfa sayısını azaltır.' },
    { t: 'Çıktı kontrolü', pic: '🖨', q: 'Belgenin son satırı ikinci kâğıda taşmış olabilir. Yazdırmadan nereden kontrol edersiniz?', opts: ['Ctrl + F ile arama kutusundan', 'Ctrl + H ile değiştirme ekranından', 'Ctrl + P ile önizlemeden'], ok: 2, why: 'Yazdırma önizlemesi sayfa sayısını ve satırların kâğıda nasıl yerleşeceğini gösterir.' },
    { t: 'Geniş çizelge', pic: '📄', q: 'Kâğıt boyutunu ve yazı büyüklüğünü koruyarak geniş tabloya nasıl daha çok yatay alan açarsınız?', opts: ['Yönlendirmeyi yatay yaparım', 'Satır aralığını azaltırım', 'Üst kenar boşluğunu daraltırım'], ok: 0, why: 'Yatay yönlendirme kâğıdın uzun kenarını genişlik olarak kullanır.' },
    { t: 'Taslak belge', pic: '📄', q: 'Her sayfanın arkasına soluk bir TASLAK yazısı ekleyeceksiniz. Hangi özelliği seçersiniz?', opts: ['Sayfa kenarlığı', 'Filigran', 'Vurgu rengi'], ok: 1, why: 'Filigran belge içeriğinin arkasında görünür.' },
    { t: 'Yeni bölüm', pic: '📑', q: 'Üstteki metin değişse bile yeni bölüm hep sonraki sayfadan başlasın. Başlığın önüne ne eklersiniz?', opts: ['Ctrl + Enter ile sayfa sonu', 'Shift + Enter ile satır sonu', 'Enter ile boş paragraflar'], ok: 0, why: 'Sayfa sonu, önceki metnin uzunluğu değişse de yeni bölümü ayrı sayfada başlatır.' },
    { t: 'Tabloya satır ekleme', pic: '▦ +', q: 'Hazır tabloya yeni bir komşu eklemek istiyorsunuz. Ne yaparsınız?', opts: ['Yeni tablo çizerim', 'Tabloyu silip baştan yazarım', 'Tabloya tıklayıp Tablo Düzeni → Alta ekle'], ok: 2, why: 'Tabloya tıklayınca Tablo Düzeni çıkar; oradan satır ya da sütun eklenip silinir.' },
    { t: 'Hücreleri birleştirme', pic: '⊞', q: 'Tablonun üstüne tek parça bir başlık koymak için ne yapılır?', opts: ['Sütunlar silinir', 'Hücreler seçilip birleştirilir', 'Yazı küçültülür'], ok: 1, why: 'Yan yana hücreleri seçip “Hücreleri birleştir” dersiniz; tek büyük hücre olur.' },
    { t: 'Kaydetmek', pic: '💾', q: 'Dilekçeyi yazdınız ve bilgisayarı kapatmadan önce yazdıklarınızın kaybolmamasını istiyorsunuz. Ne yaparsınız?', opts: ['Yazıyı yalnızca kopyalarım (Ctrl + C)', 'Ctrl + S ile kaydeder, ad verip Belgeler klasörüne koyarım', 'Pencereyi kapatıp "Kaydetme" derim'], ok: 1, why: 'Ctrl + S dosyayı kaydeder. İlk kayıtta ad verilir ve klasör seçilir; sonra aynı tuşla güncellenir. Kaydetmeden kapatırsanız yazı kaybolur.' },
    { t: 'Ad düzeltme', pic: '🔍', q: 'Formdaki tüm “Ahmet” adlarını “Mehmet” yapacaksınız. Hangi kısayolla değişiklik penceresini açarsınız?', opts: ['Ctrl + H', 'Ctrl + F', 'Ctrl + K'], ok: 0, why: 'Ctrl + H ile eski ve yeni metni girin. Tümünü Değiştir seçeneğinden önce eşleşmeleri kontrol edin.' },
    { t: 'Klavyede olmayan işaretler', pic: '₺ ½ ©', q: 'Klavyenizde ₺ ya da ½ işareti bulamıyorsunuz. Ne yaparsınız?', opts: ['İnternetten kopyalarım', 'Dosya → Yazdır menüsünden eklerim', 'Ekle → Simge menüsünden seçerim'], ok: 2, why: 'Simge menüsünde klavyede olmayan işaretler hazır durur.' },
    { t: 'Kaçan resim', pic: '🖼', q: 'Word\'e eklediğiniz resim yazının arasında sıkışıyor, istediğiniz yere taşınmıyor. Ne yaparsınız?', opts: ['Resmi silip yeniden eklerim', 'Resmin yanındaki Düzen Seçenekleri\'nden Kare ya da Sıkı\'yı seçerim', 'Yazı tipini büyütürüm'], ok: 1, why: 'Kare/Sıkı seçilince yazı resmin çevresinden akar, resim serbestçe sürüklenir.' },
    { t: 'Başlıkların görünümü', pic: '🖌', q: 'Beğendiğiniz bir başlığın rengini ve boyutunu öbür başlıklara kopyalamak için?', opts: ['Kopyala - Yapıştır', 'Satır aralığı', 'Biçim Boyacısı (fırça)'], ok: 2, why: 'Biçim Boyacısı yalnızca biçimi kopyalar, yazıyı değil. Çift tıklarsanız birden çok başlığa sürebilirsiniz.' },
    { t: 'Sayfa altında açıklama', pic: 'ab¹', q: 'Bir sözcüğe sayfanın altında küçük yazıyla açıklama eklemek için ne kullanılır?', opts: ['Başvurular → Dipnot Ekle', 'Ekle → Üst bilgi', 'Düzen → Sütunlar'], ok: 0, why: 'Dipnot sözcüğün yanına küçük bir sayı koyar; açıklama sayfanın altına yazılır. Kısayolu Alt + Ctrl + F.' },
    { t: 'Tıklanabilir metin', pic: '🔗', q: 'Belgedeki “Çınar Belediyesi” yazısına tıklayınca belediyenin sitesi açılsın istiyorsunuz. Ne yaparsınız?', opts: ['Yazıyı mavi renge boyarım', 'Adresi alt bilgiye yazarım', 'Yazıyı seçip Ctrl + K ile bağlantı (köprü) eklerim'], ok: 2, why: 'Köprü eklenen yazı mavi ve altı çizili olur; Ctrl basılıyken tıklayınca site açılır.' },
    { t: 'İçindekiler tablosu', pic: '📑', q: 'Word\'ün içindekiler tablosunda bir bölüm adının çıkması için o satıra ne yapılmalıdır?', opts: ['Kalın ve 16 punto yapılmalı', 'Giriş → Stiller\'den Başlık 1 verilmeli', 'Altı çizilmeli'], ok: 1, why: 'İçindekiler tablosu yalnızca Başlık 1, Başlık 2… stilli satırları toplar. Kalın ve büyük ama Normal stilli bir satır ona sıradan yazıdır.' },
    { t: 'Eksik bölüm', pic: '⟳', q: 'İçindekiler tablosunu ekledikten sonra yeni bir başlık yazdınız; tabloda görünmüyor. Ne yaparsınız?', opts: ['Başvurular → Tabloyu Güncelleştir → Tüm tabloyu', 'Tabloyu silip başlıkları elle yazarım', 'Belgeyi kapatıp açarım'], ok: 0, why: 'Tablo kendiliğinden yenilenmez. Başlık eklediyseniz ya da sayfalar kaydıysa Tabloyu Güncelleştir\'e basın; yazdırmadan önce de bir kez yapın.' },
    { t: 'Noktalı satır', pic: 'Adı Soyadı: ........', q: 'Formdaki “Adı Soyadı: ......” satırlarının noktaları hep aynı yerde bitsin istiyorsunuz. Ne kullanırsınız?', opts: ['Sekme durağı ve noktalı öncü, sonra Tab', 'Nokta tuşuna basıp durmak', 'Boşluk tuşuyla hizalamak'], ok: 0, why: 'Sekmeler… penceresinde konum (ör. 15 cm) ve öncü 2 (.....) seçilir; Tab\'a basınca noktalar o konuma kadar uzar. Elle yazılan noktalar aynı hizada bitmez.' },
    { t: 'Paragraf başlangıcı', pic: '↘ ¶', q: 'Sınavda “paragrafların ilk satırı 1,25 cm içeriden başlasın” isteniyor. Ölçüyü nereden verirsiniz?', opts: ['Boşluk tuşuna beş kez basarak', 'Yazı boyutunu büyüterek', 'Giriş → Paragraf bölümünün sağ altındaki küçük ok → Özel: İlk satır, Ölçü: 1,25 cm'], ok: 2, why: 'Paragraf penceresinde Özel kutusundan İlk satır seçilir, Ölçü yazılır. Aynı pencerede satır aralığı (1,5 satır) ve paragraftan önce/sonra boşluk da verilir.' },
    { t: 'Özel kenar boşluğu', pic: '▤', q: '“Üst kenar boşluğu 2,5 cm, sol 3 cm olsun” deniyor. Hangi yolu izlersiniz?', opts: ['Giriş → Ortala', 'Düzen → Kenar Boşlukları → Özel Kenar Boşlukları…', 'Ekle → Tablo'], ok: 1, why: 'Hazır listede (Normal, Dar, Geniş) istenen ölçü yoksa en alttaki Özel Kenar Boşlukları… penceresinde Üst, Alt, Sol, Sağ kutularına ölçü yazılır.' },
    { t: 'Yazdır ekranından çıkmak', pic: '← 🖨', q: 'Ctrl + P ile Word\'ün Yazdır ekranına baktınız, yazdırmadan belgeye dönmek istiyorsunuz. Ne yaparsınız?', opts: ['Sağ üstteki ✕\'e basarım', 'Ctrl + S\'ye basıp beklerim', 'Sol üstteki ← (geri ok) düğmesine ya da Esc\'ye basarım'], ok: 2, why: 'Yazdır ekranı belgenin yerine açılır. ← ya da Esc belgeye döndürür. Sağ üstteki ✕ ise Word\'ü kapatır.' },
    { t: 'Değişiklikler görünmüyor', pic: '📝', q: 'Değişiklikleri İzle açık ama silinen ve eklenen yazılar görünmüyor; yalnızca satırın solunda kırmızı çizgi var. Ne yaparsınız?', opts: ['Gözden Geçir\'deki Basit İşaretleme kutusunu Tüm İşaretlemeler yaparım', 'Görünüm → Yakınlaştır\'ı açarım', 'Yazı rengini kırmızı yaparım'], ok: 0, why: 'Word değişiklikleri önce Basit İşaretleme ile gösterir. Tüm İşaretlemeler seçilince silinen yazı üstü çizili, eklenen yazı altı çizili renkli görünür.' },
    { t: 'Öneriyi onaylamak', pic: '✔', q: 'Bir arkadaşınızın belgede Değişiklikleri İzle ile yaptığı düzeltmeyi doğru buldunuz. Ne yaparsınız?', opts: ['Gözden Geçir → Reddet', 'Gözden Geçir → Kabul Et', 'Değişiklikleri İzle\'yi kapatırım'], ok: 1, why: 'Kabul Et değişikliği belgeye işler, Reddet geri alır. Belgeyi göndermeden önce bekleyen değişiklik bırakmayın.' },
    { t: 'Belgeyi koruma', pic: '🔐', q: 'Bir üye listesini açarken parola sorulsun istiyorsunuz. Hangi ayarı seçersiniz?', opts: ['Değişiklikleri İzle', 'Parola ile şifrele', 'Son olarak işaretle'], ok: 1, why: 'Açma parolası belgeyi okumak için gerekir. Parolayı güvenli bir yerde saklayın.' },
    { t: 'İki sütunlu bülten', pic: '📰', q: 'Bültende başlık tam genişlikte kalsın, altındaki yazı iki sütun olsun. Ne yaparsınız?', opts: ['Tüm belgeye iki sütun uygularım', 'Her satırın ortasına sekme eklerim', 'Gövde metnini seçip iki sütun uygularım'], ok: 2, why: 'Sütun ayarını seçili metne uyguladığınızda başlığı ayrı tutabilirsiniz.' },
    { t: 'Şablonu saklama', pic: '💾', q: 'Geçen ayın duyurusunu yeni tarihli duyuruya temel alacaksınız. Önce hangi işlemi yaparsınız?', opts: ['Farklı Kaydet ile yeni ad veririm', 'Tarihi değiştirip Ctrl + S yaparım', 'Eski dosyanın adını değiştiririm'], ok: 0, why: 'Yeni bir kopya oluşturduğunuzda eski duyuru kendi adı ve içeriğiyle kalır.' },
    { t: 'Özgeçmiş teslimi', pic: '📤', q: 'İşveren PDF istedi. Özgeçmişi ileride düzenlemek de istiyorsunuz. Hangi dosyaları saklarsınız?', opts: ['Yalnızca sayfaların ekran görüntülerini', 'Word belgesini ve dışa aktardığım PDF’yi', 'Uzantısını PDF yaptığım Word dosyasını'], ok: 1, why: 'Word belgesinde düzenlemeye devam edebilirsiniz. Dışa aktardığınız PDF’yi açıp son görünümü kontrol edin.' },
  ],
});

export const test11 = test({
  id: 'test11', no: 11, title: '11. hafta testi',
  desc: 'Excel’de hesaplama, biçimlendirme, filtreleme, özetleme ve yazdırma üzerine 28 soru.',
  qs: [
    { t: 'Formül', pic: '🧮', q: 'B2 ile B5 arasındaki sayıların toplamını bulan formül hangisidir?', opts: ['=B2+B5', '=TOPLA(B2:B5)', 'TOPLA B2 B5'], ok: 1, why: 'Formüller = ile başlar. TOPLA(B2:B5) iki nokta ile aralığı verir: B2, B3, B4 ve B5.' },
    { t: 'Mutlak başvuru', pic: '📋', q: 'D2\'de =C2*(1+$B$1) formülü var. Bu formül D3\'e kopyalanınca ne olur?', opts: ['=C3*(1+$B$2)', '=C2*(1+$B$1)', '=C3*(1+$B$1)'], ok: 2, why: 'C2 göreli başvurudur, bir satır aşağıda C3 olur. $B$1 mutlak başvurudur, hiç kaymaz. Formül yazarken F4\'e basmak $ işaretlerini koyar.' },
    { t: 'EĞER', pic: '=EĞER(…)', q: 'D2\'de 45 yazıyor. =EĞER(D2>=50;"Geçti";"Kaldı") formülü ne yazar?', opts: ['Kaldı', 'Geçti', '45'], ok: 0, why: '45, 50\'den büyük ya da eşit değildir; koşul yanlış olduğu için ikinci cevap (“Kaldı”) yazılır.' },
    { t: 'ETOPLA', pic: '=ETOPLA(…)', q: 'B2:B9\'da kategori (Market, Fatura…), C2:C9\'da tutar var. =ETOPLA(B2:B9;"Market";C2:C9) ne verir?', opts: ['Market satırlarındaki tutarların toplamını', 'B sütununda “Market” yazan hücrelerin kaç tane olduğunu', 'C2:C9 aralığındaki bütün tutarların toplamını, kategoriye bakmadan'], ok: 0, why: 'ETOPLA koşula uyan satırların tutarlarını toplar. Kaç tane olduğunu saymak için EĞERSAY kullanılır.' },
    { t: 'Sıralama', pic: '↓ Z→A', q: 'Gerçek Excel’de altına Toplam satırı yazılmış bir gider tablosunu tutara göre nasıl sıralarsınız?', opts: ['Yalnız Tutar sütununu sıralarım', 'Gider ve Tutar sütunlarını birlikte seçer, Toplam satırını dışarıda bırakır ve Veri → Sırala’da Tutarı seçerim', 'Toplam satırını da seçip bütün alanı sıralarım'], ok: 1, why: 'İki sütun birlikte seçildiğinde gider ve tutar aynı satırda kalır. Toplam satırı seçime girerse o da sıralanır. Başlığı seçtiyseniz Veri → Sırala’da Verilerimde üst bilgi var seçeneğini işaretleyin.' },
    { t: 'Nota göre renk', pic: '🎨', q: 'Durum sütununda “Kaldı” yazan hücreler kendiliğinden kırmızı olsun; bir not değişince renk de değişsin. Hangisini kullanırsınız?', opts: ['Hücreleri tek tek Dolgu Rengi ile boyamak', 'Metni Kaydır', 'Giriş → Koşullu Biçimlendirme → Hücre Vurgulama Kuralları → Eşittir'], ok: 2, why: 'Koşullu biçimlendirme değere bakar: değer değişince renk de kendiliğinden değişir. Dolgu Rengi ise sabittir.' },
    { t: 'Otomatik doldurma', pic: '■ ↓', q: 'A2 hücresine Ocak yazdınız. Aralık\'a kadar devam ettirmenin en hızlı yolu hangisi?', opts: ['Her ayı tek tek yazmak', 'Hücrenin sağ alt köşesindeki kareyi aşağı çekmek', 'Hücreye çift tıklayıp beklemek'], ok: 1, why: 'Doldurma tutamacı ay, gün ve sayı listelerini kendiliğinden devam ettirir.' },
    { t: 'Sayı görünümü', pic: '#####', q: 'Pozitif bir tutar, sütunu daraltınca ##### oldu. İlk neyi denersiniz?', opts: ['Sütunu genişletmeyi', 'Satırı yükseltmeyi', 'Formülü yeniden yazmayı'], ok: 0, why: 'Sayı sığmadığında Excel bu işaretleri gösterebilir. Genişliği artırmak değeri değiştirmez.' },
    { t: 'Sütunu genişletmek', pic: '↔', q: 'Bir sütunu içeriğine göre otomatik genişletmenin en kolay yolu?', opts: ['Hücreleri birleştirmek', 'Yazıyı küçültmek', 'Sütun harflerinin arasındaki çizgiye çift tıklamak'], ok: 2, why: 'Başlıktaki çizgiye çift tıklamak, sütunu en uzun yazıya göre genişletir.' },
    { t: 'Çizelgenin başlığı', pic: '⊞', q: 'Tablonun üstündeki başlığı birkaç hücreye yaymak için ne yapılır?', opts: ['Başlık her hücreye ayrı yazılır', 'Üst Satırı Dondur seçilir', 'Hücreler seçilip Birleştir ve Ortala\'ya tıklanır'], ok: 2, why: 'Yan yana hücreleri seçip Birleştir ve Ortala dersiniz; başlık tek hücre olur ve ortalanır.' },
    { t: 'Uzun açıklama', pic: '↲', q: 'Hücrenin içindeki uzun yazı kesiliyor. Sütunu genişletmeden alt satıra indirmek için hangi düğme kullanılır?', opts: ['Filtre', 'Metni Kaydır', 'Üst Satırı Dondur'], ok: 1, why: 'Metni Kaydır uzun yazıyı hücre içinde alt satıra indirir ve satırı yükseltir.' },
    { t: 'Uzun listede başlık', pic: '❄', q: '300 satırlık listede aşağı inince başlıkların kaybolmaması için ne yapılır?', opts: ['Üst Satırı Dondur', 'Metni Kaydır seçmek', 'Yazı rengini değiştirmek'], ok: 0, why: 'Üst Satırı Dondur, başlık satırının hep ekranda kalmasını sağlar.' },
    { t: 'Çalışma sayfası', pic: '📑', q: 'Ocak ayı tablosunu bozmadan Şubat için aynısını hazırlamanın en kolay yolu?', opts: ['Her şeyi sıfırdan yazmak', 'Ocak\'ı silip Şubat yazmak', 'Ocak sekmesine sağ tık → Taşı veya Kopyala → Kopya oluştur'], ok: 2, why: 'Kopya hazır tabloyu korur; yalnızca değişen rakamları güncellersiniz. Ocak aynen kalır.' },
    { t: 'Sayfa sekmeleri', pic: '📑', q: 'Çalışma kitabına yeni bir sayfa eklemek için nereye tıklanır?', opts: ['Alttaki sekmelerin yanındaki ＋', 'Formül çubuğuna', 'Sütun harflerine'], ok: 0, why: 'Alt kısımdaki ＋ düğmesi yeni çalışma sayfası ekler. Sekmeye çift tıklayarak adı değiştirilir.' },
    { t: 'Yazdırma', pic: '🖨', q: 'Tablonun son sütunu ikinci kâğıda taşıyor. Hangisi sorunu çözer?', opts: ['Yazı tipini kalın yapmak', 'Yazdırma ayarında “Tüm sütunları bir sayfaya sığdır”ı seçmek', 'Sayfa sekmesini yeniden adlandırmak'], ok: 1, why: 'Çözüm yazdırma ayarlarındadır: sütunları bir sayfaya sığdırmak ya da kâğıdı yatay yapmak.' },
    { t: 'Fiyat listesi', pic: '🔎', q: 'Listenin ilk sütununda ürün kodu, ikinci sütununda fiyat var. Bir kodun fiyatını hangi işlevle ararsınız?', opts: ['DÜŞEYARA', 'TOPLA', 'ORTALAMA'], ok: 0, why: 'DÜŞEYARA ilk sütunda kodu arar. İkinci sütundan fiyatı almak için sütun numarası 2, tam eşleşme için son bağımsız değişken YANLIŞ olur.' },
    { t: 'TOPLA ve artı işareti', pic: '🧮', q: 'A1’de 100, A2’de “iki yüz” metni, A3’te 300 var. =TOPLA(A1:A3) ve =A1+A2+A3 sırasıyla ne verir?', opts: ['İkisi de 600', 'İkisi de #DEĞER!', '400 ve #DEĞER!'], ok: 2, why: 'TOPLA, A1:A3 aralığındaki metni atlar. Artı işareti A2’deki metni sayı olarak kullanamadığı için #DEĞER! verir. A2’ye 200 yazınca iki sonuç da 600 olur.' },
    { t: 'Ad ve soyadı birleştirmek', pic: '👤', q: 'A2\'de ad, B2\'de soyad var. İkisini araya boşluk koyarak tek hücrede göstermek için hangisi yazılır?', opts: ['=TOPLA(A2;B2)', '=BİRLEŞTİR(A2;" ";B2)', '=A2+B2'], ok: 1, why: 'BİRLEŞTİR yazıları yan yana ekler; " " araya boşluk koyar. =A2&" "&B2 de aynı sonucu verir.' },
    { t: 'Kuruş hesabı', pic: '💰', q: 'B2’deki tutarın kendisini iki ondalık basamağa yuvarlayıp C2’ye aktarmak istiyorsunuz. Hangi formülü yazarsınız?', opts: ['=YUVARLA(B2;0)', '=YUVARLA(B2;2)', '=B2/100'], ok: 1, why: 'İkinci bağımsız değişken virgülden sonraki basamak sayısını belirler. Hücre biçimi yalnızca görünümü değiştirir.' },
    { t: 'Yaş hesabı', pic: '🎂', q: 'B2\'de doğum tarihi, H2\'de =BUGÜN() var. Yaşı, doğum gününün geçip geçmediğine de bakarak bulan formül hangisi?', opts: ['=ETARİHLİ(B2;H2;"Y")', '=H2+B2', '=TOPLA(B2;H2)'], ok: 0, why: 'ETARİHLİ iki tarih arasındaki tam yılı verir; "Y" yıl demektir. Doğum günü bu yıl henüz gelmediyse onu da hesaba katar.' },
    { t: 'Tarihe gün eklemek', pic: '📅', q: 'D2\'de kayıt tarihi var. Ödeme günü kayıttan 30 gün sonra. E2\'ye ne yazarsınız?', opts: ['=D2*30', '30 gün sonra', '=D2+30'], ok: 2, why: 'Excel tarihleri gün sayısı olarak saklar; tarihe 30 eklemek 30 gün sonrasını verir. Ay sonunu Excel kendisi hesaplar.' },
    { t: 'Sayma işlevleri', pic: '85 · 70 · girmedi · boş', q: 'Not sütununda kimi hücrede not, kimi “girmedi” yazısı var, kimi boş. Notu olanları (sınava girenleri) saymak için hangisi?', opts: ['=BAĞ_DEĞ_SAY(F2:F7)', '=BAĞ_DEĞ_DOLU_SAY(F2:F7)', '=BOŞLUKSAY(F2:F7)'], ok: 0, why: 'BAĞ_DEĞ_SAY yalnızca sayıları sayar. BAĞ_DEĞ_DOLU_SAY “girmedi” yazısını da sayardı; BOŞLUKSAY ise boş hücreleri sayar.' },
    { t: 'Kategori toplamları', pic: '🧮', q: 'Yüzlerce satırlık harcama tablosunda her kategorinin toplamını formül yazmadan tek seferde özetlemek için ne kullanılır?', opts: ['Metni Kaydır', 'Ekle → Özet Tablo', 'Üst Satırı Dondur'], ok: 1, why: 'Özet Tablo, kategorilere göre toplam ve sayım özetini formül yazmadan otomatik çıkarır.' },
    { t: 'Açılır liste', pic: '▾', q: 'Bir sütuna yalnızca “Ödendi” veya “Ödenmedi” yazılabilsin, yanlış yazım engellensin istiyorsunuz. Ne kullanırsınız?', opts: ['Koşullu Biçimlendirme', 'Birleştir ve Ortala', 'Veri → Veri Doğrulama (Liste)'], ok: 2, why: 'Veri Doğrulama ile hücreye açılır liste konur; liste dışındaki girişler engellenir.' },
    { t: 'İndirimli fiyat', pic: '🏷', q: 'B2’de 500 TL, C2’de %20 indirim oranı var. Kasada ödenecek 400 TL’yi hangi formül verir?', opts: ['=B2*C2', '=B2*(1+C2)', '=B2*(1-C2)'], ok: 2, why: '500 ile %20’yi çarparsanız indirim tutarı 100 TL çıkar. Kalan %80 için 500 ile 0,80’i çarpın.' },
    { t: 'Aidat takibi', pic: '🏠', q: 'Listede yalnızca borcu olanları görmek, ödeyenleri de dosyada tutmak istiyorsunuz. Ne yaparsınız?', opts: ['Durum sütununu Ödenmedi değerine göre filtrelerim', 'Durum sütununu A’dan Z’ye sıralarım', 'Ödendi yazan satırları silerim'], ok: 0, why: 'Filtre diğer satırları geçici olarak gizler. Filtreyi temizleyince tüm kayıtları görürsünüz.' },
    { t: 'Görünen tutarlar', pic: '🧮', q: 'Market satırlarını filtrelediniz. Filtreyi değiştirince yalnızca görünen satırların toplamı güncellensin. Hangisini kullanırsınız?', opts: ['=TOPLA(C2:C20)', '=ALTTOPLAM(9;C2:C20)', '=ORTALAMA(C2:C20)'], ok: 1, why: 'ALTTOPLAM içinde 9 toplama işlemini seçer. Filtrenin gizlediği satırlar hesaba girmez.' },
    { t: 'Bütçe kontrolü', pic: '💰', q: 'B2’de gelir, C2’de toplam gider var. =B2-C2 sonucu −250 çıktı. Nasıl yorumlarsınız?', opts: ['Gelir gideri 250 TL aşmış', 'Toplam gider 250 TL olmuş', 'Gider geliri 250 TL aşmış'], ok: 2, why: 'Gelirden gideri çıkarınca negatif bakiye çıkması, giderin daha yüksek olduğunu gösterir.' },
  ],
});

export const test12 = test({
  id: 'test12', no: 12, title: '12. hafta testi',
  desc: 'PowerPoint’te slayt düzeni, görsel anlatım, animasyon, prova ve paylaşım üzerine 24 soru.',
  qs: [
    { t: 'İki fotoğraf', pic: '🖼', q: 'İki fotoğrafı aynı slaytta yan yana, ayrı içerik alanlarına koyacaksınız. Hangi düzen uygundur?', opts: ['Yalnızca Başlık', 'Başlık Slaydı', 'İki İçerik'], ok: 2, why: 'İki İçerik düzeninde başlığın altında yan yana iki alan bulunur.' },
    { t: 'Arka sıradan okuma', pic: '👓', q: 'Arka sıradakiler uzun paragrafı okuyamıyor. Anlatım ayrıntılarını koruyarak slaytı nasıl sadeleştirirsiniz?', opts: ['Ana noktaları büyütüp ayrıntıları konuşmacı notlarına alırım', 'Yazıyı küçültüp satır aralığını azaltırım', 'Paragrafın tamamını büyük harfle yazarım'], ok: 0, why: 'Kısa maddeler ve büyük yazı uzaktan okunur. Ayrıntıları notlarınızdan anlatabilirsiniz.' },
    { t: 'Benzer sayfalar', pic: '⧉', q: 'Çok benzer ikinci bir slayt yapacaksınız. En hızlı yol hangisi?', opts: ['İkincisini sıfırdan çizmek', 'Küçük resme sağ tıklayıp Slaytı Çoğalt, sonra yazıyı değiştirmek', 'Sunuyu kapatıp yeni dosya açmak'], ok: 1, why: 'Soldaki küçük resme sağ tık → Slaytı Çoğalt (ya da Ctrl + D). Düzen ve renkler aynı kalır; siz yalnızca yazıyı değiştirirsiniz.' },
    { t: 'Sunu akışı', pic: '▦', q: 'Bütün slaytları kuşbakışı görüp sürükleyerek yerlerini değiştirmek için hangi görünüm kullanılır?', opts: ['Yazdırma önizlemesi', 'Slayt Sıralayıcı', 'Slayt gösterisi'], ok: 1, why: 'Slayt Sıralayıcı: küçük resimler tek ekranda; sürükleyip bırakınca sıra değişir.' },
    { t: 'Aile ağacı', pic: '🌳', q: 'Aile soy ağacı çizmek için en kolay yol hangisi?', opts: ['Her kutuyu elle çizmek', 'Tablo ekleyip birleştirmek', 'Maddeleri Giriş → SmartArt\'a Dönüştür ile şemaya çevirmek'], ok: 2, why: 'Giriş → SmartArt\'a Dönüştür maddeleri tek tıkla kutulara, oklara ya da soy ağacına çevirir. Kişi eklemek için şemanın Metin Bölmesi\'ne yazılır.' },
    { t: 'Sıra göstermek', pic: '1 ➜ 2 ➜ 3', q: 'Bir tarifin adımlarını okla bağlı göstermek istiyorsunuz. Hangi SmartArt?', opts: ['Süreç', 'Liste', 'Soy ağacı'], ok: 0, why: 'Süreç, kutuları oklarla bağlar ve sıra olduğunu belirtir.' },
    { t: 'Geçiş mi, animasyon mu?', pic: '✨ ⟷ 🎞', q: 'Slayttaki maddelerin ekrana tek tek gelmesi nedir?', opts: ['Geçiş', 'Tasarım', 'Animasyon'], ok: 2, why: 'Animasyon aynı slayt içindeki yazı ve resimlerin hareketidir. Geçiş, slayttan slayda geçerken olur.' },
    { t: 'Otomatik ilerleme', pic: '⏱', q: 'Sununun kimse tıklamadan kendi kendine akmasını istiyorsunuz. Ne yaparsınız?', opts: ['Her slayta animasyon eklemek', 'Geçişler → Sonra: kutusuna süre yazıp Tümüne Uygula', 'Sunuyu PDF yapmak'], ok: 1, why: 'Geçişler sekmesindeki Sonra: kutusu slaydın kaç saniye sonra ilerleyeceğini belirler; Tümüne Uygula bunu bütün slaytlara verir.' },
    { t: 'Telefonda albüm', pic: '📱', q: 'Aileniz albümü hareketleri ve zamanlamasıyla telefonun video oynatıcısında izlemek istiyor. Hangi biçimi seçersiniz?', opts: ['MP4', 'PDF', 'JPG'], ok: 0, why: 'Video olarak dışa aktarırken slayt sürelerini kontrol edin. PDF ve JPG sabit görüntüler sunar.' },
    { t: 'Kâğıt tasarrufu', pic: '🖨', q: '30 slaytlık sunuyu az kâğıtla yazdırmak için ne yaparsınız?', opts: ['Yazdır → Tam Sayfa Slaytlar → Dinleyici Notları: 4 Slayt', 'Her slaytı ayrı kâğıda yazdırırım', 'Slaytların yarısını silerim'], ok: 0, why: 'Dinleyici Notları\'nda 4 slayt seçilirse 30 slayt yalnızca 8 kâğıda çıkar.' },
    { t: 'Kısa ara', pic: '▶', q: 'Gösteriyi bitirmeden ekranı geçici olarak siyah yapmak için hangi tuşa basarsınız?', opts: ['W', 'Esc', 'B'], ok: 2, why: 'B ekranı karartır. Yeniden B ile geri dönersiniz. W beyaz ekran açar, Esc gösteriyi bitirir.' },
    { t: 'Menüden bölüme', pic: '🔗', q: 'Menüdeki “Gezi” yazısına tıklayınca sekizinci slayt açılsın. Ne eklersiniz?', opts: ['Yazıya giriş animasyonu', 'Bu belgedeki sekizinci slayda bağlantı', 'Sekizinci slayda solma geçişi'], ok: 1, why: 'Yazıyı seçip Ctrl + K ile bu sunudaki hedef slaydı seçin. Bağlantıyı gösteride deneyin.' },
    { t: 'Ortak logo', pic: '🎨', q: 'Sununun bütün slaytlarına aynı logoyu ve alt bilgiyi tek seferde eklemek için?', opts: ['Görünüm → Asıl Slayt', 'Her slayda tek tek eklemek', 'Slayt Sıralayıcı'], ok: 0, why: 'Asıl Slayt bütün slaytların ortak kalıbıdır; burada yapılan her değişiklik bütün slaytlara geçer.' },
    { t: 'Tabloda Tab', pic: '▦ Tab', q: 'Slayttaki tablonun son hücresindeyken Tab tuşuna basarsanız ne olur?', opts: ['Önceki sütun gizlenir', 'Tabloya yeni bir satır eklenir', 'Yazı boyutu büyür'], ok: 1, why: 'Tab sonraki hücreye geçer; son hücrede yeni satır açar.' },
    { t: 'Gösteride kalem', pic: '▶ 🖊', q: 'Slayt gösterisi sırasında bir yazının çevresine daire çizmek istiyorsunuz. Hangi tuşlara basarsınız?', opts: ['F5', 'Ctrl + S', 'Ctrl + P'], ok: 2, why: 'Gösteride Ctrl + P fareyi kalem yapar. E harfi o slayttaki çizimleri siler, Ctrl + A fareyi yeniden ok yapar.' },
    { t: 'Sunum süresi', pic: '⏱', q: 'Konuşmanızın kaç dakika süreceğini ölçmek için ne kullanırsınız?', opts: ['Görünüm → Okuma Görünümü', 'Slayt Gösterisi → Zamanlamaları Prova Et', 'Görünüm → Not Sayfası'], ok: 1, why: 'Zamanlamaları Prova Et gösteriyi başlatır ve her slaytta geçen süreyi sayar. Süreler Slayt Sıralayıcı\'da görünür.' },
    { t: 'Slayt numarası', pic: '1 · 2 · 3', q: 'Bütün slaytlarda slayt numarası olsun ama kapak slaydında görünmesin istiyorsunuz. Ne yaparsınız?', opts: ['Ekle → Üst Bilgi ve Alt Bilgi\'de “Başlık slaydında gösterme”yi işaretlerim', 'Numaraları her slayda elle yazarım', 'Slayt Sıralayıcı\'yı kapatırım'], ok: 0, why: 'Üst Bilgi ve Alt Bilgi penceresinde Slayt numarası ve Başlık slaydında gösterme işaretlenip Tümüne Uygula denir.' },
    { t: 'Bütün slaytlara geçiş', pic: '✨ ⧉', q: 'Sınavda “bütün slaytlara aynı geçişi verin” deniyor. En kısa yol hangisi?', opts: ['Her slayda tek tek tıklayıp geçişi seçmek', 'Tasarım sekmesinden tema seçmek', 'Geçişler sekmesinde geçişi seçip Tümüne Uygula\'ya basmak'], ok: 2, why: 'Geçiş seçilir, sonra Geçişler sekmesindeki <b>Tümüne Uygula</b>\'ya basılır. Sonra: kutusuna verilen süre de bununla bütün slaytlara geçer.' },
    { t: 'PDF olarak kaydetmek', pic: '📕', q: 'Gerçek PowerPoint\'te sunuyu PDF yapmanın yolu hangisi?', opts: ['Ekle → PDF', 'Giriş → PDF olarak kaydet', 'Dosya → Dışarı Aktar → PDF/XPS Belgesi Oluştur'], ok: 2, why: 'Dosya → <b>Dışarı Aktar</b> → PDF/XPS Belgesi Oluştur. Başka yol: Dosya → Farklı Kaydet → Kayıt türü: PDF.' },
    { t: 'Animasyon gri', pic: '✦ ?', q: 'Animasyonlar sekmesindeki efektlerin hepsi gri, tıklanmıyor. Neden?', opts: ['Tema seçilmemiş', 'Slayttaki bir nesne (yazı, resim) seçili değil', 'Sunu kaydedilmemiş'], ok: 1, why: 'Animasyon bir nesneye verilir. Önce slayttaki yazı kutusuna ya da resme tıklayın; efektler o zaman seçilebilir.' },
    { t: 'Dosyayı açma', pic: '▶', q: 'PowerPoint yüklü bilgisayarda dosyaya çift tıklanınca doğrudan gösteri başlasın. Hangi biçimde kaydedersiniz?', opts: ['PowerPoint Gösterisi (.ppsx)', 'PowerPoint Sunusu (.pptx)', 'PowerPoint Şablonu (.potx)'], ok: 0, why: 'PPSX dosyası PowerPoint ile açıldığında gösteriyi başlatır.' },
    { t: 'Animasyon başlangıcı', pic: '✦ ⏱', q: 'Bir slaytta fotoğraf gelirken altındaki açıklamanın da tam aynı anda görünmesi için hangi başlangıç ayarı seçilir?', opts: ['Tıklatıldığında', 'Öncekiyle', 'Geçişler → Sonra'], ok: 1, why: 'Öncekiyle seçilirse iki animasyon aynı anda oynar; Öncekinden Sonra biri bitince öbürünü başlatır.' },
    { t: 'Efekt sırası', pic: '🎞', q: 'Başlıktan önce fotoğraf beliriyor. Slaytların yerini değiştirmeden bunu nerede düzeltirsiniz?', opts: ['Slayt Sıralayıcı’da', 'Tasarım sekmesinde', 'Animasyon Bölmesi’nde'], ok: 2, why: 'Animasyon Bölmesi aynı slayttaki efektleri sıralar. Başlığın efektini fotoğraftan önceye taşıyın.' },
    { t: 'Prova başlangıcı', pic: '▶', q: 'Yedinci slayt seçili. İlk altı slaydı atlayıp provaya buradan başlamak için hangi tuşları kullanırsınız?', opts: ['Shift + F5', 'F5', 'Ctrl + P'], ok: 0, why: 'Shift + F5 seçili slayttan, F5 ise sununun başından gösteriyi başlatır.' },
  ],
});

export const test13 = test({
  id: 'test13', no: 13, title: '13. hafta testi',
  desc: 'Günlük aramalar, tarayıcı, video, PDF, mesajlaşma, harita ve başvuru üzerine 22 soru.',
  qs: [
    { t: 'Ekrandan bir bölüm', pic: '📸', q: 'Yalnızca hata kutusunun görüntüsünü almak istiyorsunuz. Windows’ta alan seçmeyi hangi kısayolla başlatırsınız?', opts: ['Windows + Shift + S', 'Windows + E', 'Windows + D'], ok: 0, why: 'Dikdörtgen modunda hata kutusunun çevresini sürükleyin. Paylaşmadan önce kişisel bilgiler görünmediğini kontrol edin.' },
    { t: 'Telefonla belge tarama', pic: '📱 📄', q: 'Kâğıttaki bir belgeyi telefonla PDF olarak tararken en iyi sonucu almak için neye dikkat edilir?', opts: ['Karanlık odada uzaktan çekmek', 'Düz ve iyi aydınlatılmış yüzeyde, gölge düşürmeden düz çekmek', 'Belgeyi katlayıp parça parça çekmek'], ok: 1, why: 'İyi ışık ve düz zemin yazının net okunmasını sağlar; kenarlar düzgünce kırpılır.' },
    { t: 'Duyuruda isim arama', pic: '🔍', q: 'Uzun bir internet sayfasında soyadınızı arayacaksınız. Hangi kısayolu kullanırsınız?', opts: ['Ctrl + P', 'Ctrl + H', 'Ctrl + F'], ok: 2, why: 'Ctrl + F açık sayfada arama kutusunu açar. Soyadınızı yazıp Enter ile eşleşmeleri gezebilirsiniz.' },
    { t: 'Yakınlaştırma', pic: '🔍', q: 'İnternet sayfasındaki yazılar küçük. En hızlı çözüm hangisi?', opts: ['Bilgisayarı yeniden başlatmak', 'Ekran parlaklığını artırmak', 'Ctrl basılıyken fare tekerleği'], ok: 2, why: 'Ctrl + tekerlek (ya da Ctrl ve +) sayfayı yakınlaştırır; Ctrl + 0 eski boyuna döndürür.' },
    { t: 'Belge biçimi', pic: '📄', q: 'Duyuruyu PDF olarak gönderdiğinizde hangi özelliğe güvenebilirsiniz?', opts: ['Sayfa düzeninin büyük ölçüde korunmasına', 'Metnin hiçbir araçla değiştirilememesine', 'Dosyanın otomatik olarak şifrelenmesine'], ok: 0, why: 'PDF sayfa düzenini korumaya yardımcı olur. Uygun bir araçla düzenlenebilir ve ayrıca korunmadıkça parola gerektirmez.' },
    { t: 'PDF simgeleri', pic: '⬇ 🖨', q: 'PDF faturayı bilgisayara kaydetmek için hangi simge kullanılır?', opts: ['🖨 Yazdır', '⬇ İndir', '⟳ Döndür'], ok: 1, why: '⬇ bilgisayara kaydeder; 🖨 kâğıda çıkarır; ⟳ yalnızca sayfayı çevirir.' },
    { t: 'Telefonla bağlantı', pic: '▦', q: 'Mesajlaşma uygulamasını bilgisayarda açmak için ne yapılır?', opts: ['Telefonla ekrandaki karekodu okutmak', 'Telefon numarasını herkese açık yazmak', 'Tarayıcı geçmişini silmek'], ok: 0, why: 'Telefonla karekodu okutursunuz; telefon ve bilgisayar eşleşir. Şifre ya da kod kimseye söylenmez.' },
    { t: 'Belge gönderme', pic: '📎 📕', q: 'Bilgisayarınızdaki PDF belgesini sohbette göndermek için hangi simgeye tıklanır?', opts: ['➤ Gönder düğmesine', '⋮ Menüsüne', '📎 Ataş'], ok: 2, why: 'Ataş, bilgisayardan belge ya da fotoğraf seçip sohbete ekler.' },
    { t: 'Ortak bilgisayar', pic: '⏻', q: 'Ortak bilgisayarda mesajlarınıza baktınız. Ne yapmalısınız?', opts: ['Yalnızca ekranı kapatmalı', 'Oturumu kapatmalı', 'Pencereyi küçültmeli'], ok: 1, why: 'Açık kalan oturumu sonraki kişi görür. İş bitince mutlaka oturumu kapatın.' },
    { t: 'Sahte mesaj', pic: '🎣', q: 'Tanımadığınız numaradan “hesabınız kapanacak, bağlantıya tıklayın” mesajı geldi. Ne yaparsınız?', opts: ['Bağlantıya tıklayıp bilgilerimi doğrularım', 'Tıklamam, numarayı engellerim', 'Şifremi gönderirim'], ok: 1, why: 'Hiçbir uygulama hesabınızı bağlantıyla doğrulatmaz. Tıklarsanız sahte sayfaya düşersiniz.' },
    { t: 'Reklam tercihleri', pic: '🍪', q: 'Bir sitede zorunlu çerezleri açık tutup reklam amaçlı izlemeyi azaltmak istiyorsunuz. Ne seçersiniz?', opts: ['İsteğe bağlı reklam çerezlerini reddet', 'Tümünü kabul et', 'Yalnızca dil ayarını değiştir'], ok: 0, why: 'Çerez tercihlerinde reklam izinlerini kapatabilirsiniz. Bazı siteler temel işlevler için zorunlu çerezleri kullanır.' },
    { t: 'PDF yazdırma', pic: '🖨 PDF', q: 'Beş sayfalık bir PDF’den yalnızca ikinci sayfayı yazdıracaksınız. Ne yaparsınız?', opts: ['Hepsini yazdırıp gerisini atarım', 'Sayfayı döndürürüm', 'Yazdırma penceresinde Sayfalar’dan yalnızca 2. sayfayı seçerim'], ok: 2, why: 'Sayfalar bölümünden “Aralık: 2” yazılarak yalnızca istenen sayfa yazdırılır; kâğıt ve mürekkep tasarrufu olur.' },
    { t: '2 MB sınırı', pic: '📐', q: 'Başvuruya yükleyeceğiniz fotoğraf 4,8 MB. Sınır 2 MB. Aslını koruyarak ne yaparsınız?', opts: ['Dosyanın adını kısaltırım', 'Küçültüp ayrı kaydeder, boyutunu kontrol ederim', 'Fotoğrafı ayrı bir klasöre kopyalarım'], ok: 1, why: 'Piksel sayısı ve sıkıştırma dosya boyutunu etkiler. Küçülttükten sonra hem okunaklılığı hem de MB değerini kontrol edin.' },
    { t: 'Sokak Görünümü', pic: '🧍', q: 'Haritada gideceğiniz binanın kapısını önceden görmek için ne yaparsınız?', opts: ['Uydu düğmesine basarım', 'Haritayı yazdırırım', 'Sarı insanı o sokağın üzerine sürükleyip bırakırım'], ok: 2, why: 'Sarı insan Sokak Görünümü\'nü açar; ⬆ ile ilerler, ↶ ↷ ile binalara bakarsınız.' },
    { t: 'Tam ifadeyi arama', pic: '🔎', q: 'Sonuçlarda “yetişkinler için bilgisayar” sözleri tam bu sırayla geçsin istiyorsunuz. Nasıl ararsınız?', opts: ['İfadeyi çift tırnak içine alırım', 'Kelimeler arasına virgül koyarım', 'İfadeyi büyük harfle yazarım'], ok: 0, why: 'Arama motorunda çift tırnak, kelimeleri birlikte ve aynı sırada aramaya yarar.' },
    { t: 'Hata çözümü', pic: '🖨', q: 'Yazıcıda “Kâğıt sıkıştı” uyarısı çıktı. Hangi arama kendi cihazınıza uygun yardımı bulmayı kolaylaştırır?', opts: ['Yalnızca yazıcı markası', 'Yazıcı fiyatları ve yorumları', 'Yazıcının modeli ve tam hata mesajı'], ok: 2, why: 'Model ve uyarı metni aramayı daraltır. Sonuçlarda üreticinin destek sayfasını kontrol edin.' },
    { t: 'İngilizce uyarı', pic: '💬', q: '“Save changes?” sorusunu gördünüz. Karar vermeden belgeye dönmek için ne seçersiniz?', opts: ['Save', 'Cancel', 'Don’t Save'], ok: 1, why: 'Cancel işlemi iptal eder. Save kaydeder, Don’t Save ise değişiklikleri kaydetmeden devam eder.' },
    { t: 'Kapanan sekme', pic: '🌐', q: 'Yanlışlıkla son kapattığınız sekmeyi geri getirmek için hangi kısayolu denersiniz?', opts: ['Ctrl + Shift + T', 'Ctrl + T', 'Ctrl + W'], ok: 0, why: 'Ctrl + Shift + T son kapatılan sekmeyi yeniden açar. Ctrl + T boş sekme açar, Ctrl + W sekme kapatır.' },
    { t: 'Ders videosu', pic: '🎬', q: 'Anlatılanları defterinize yazarken konuşmaya yetişemiyorsunuz. Hangi ayar yardımcı olur?', opts: ['Oynatma hızını 0,75’e indirmek', 'Kaliteyi 480p yapmak', 'Oynatma hızını 1,5’e çıkarmak'], ok: 0, why: '1 normal hızdır. 0,75 videoyu yavaşlatır. Görüntü kalitesi konuşma hızını değiştirmez.' },
    { t: 'Sayfaları ayırma', pic: '📑', q: 'On sayfalık belgenin yalnızca 3 ve 4. sayfalarını tek PDF olarak göndereceksiniz. Ne yaparsınız?', opts: ['Belgenin tümünü yeni adla kaydederim', '3 ve 4. sayfaları döndürürüm', '3–4 aralığını PDF olarak ayrı kaydederim'], ok: 2, why: 'Yazdır ekranında PDF hedefini ve sayfa aralığını seçin. Kaydettiğiniz dosyada yalnızca istenen iki sayfanın olduğunu kontrol edin.' },
    { t: 'Başvuru kaydı', pic: '📋', q: 'Başvuru sonunda ekranda bir takip numarası belirdi. Sonucu daha sonra sorgulamak için neyi saklarsınız?', opts: ['Yalnızca boş formun adresini', 'Onay belgesini ve takip numarasını', 'Yalnızca yüklediğim fotoğrafı'], ok: 1, why: 'Takip numarası ilgili başvuruyu tanımlar. Onay belgesini kolay bulabileceğiniz bir klasöre kaydedin.' },
    { t: 'Yol tarifi', pic: '🗺', q: 'Kurs merkezine yürüyerek gideceksiniz. Harita araç yolunu gösteriyor. Neyi değiştirirsiniz?', opts: ['Uydu görünümünü açarım', 'Haritayı yakınlaştırırım', 'Ulaşım türünü Yaya yaparım'], ok: 2, why: 'Yaya modu yürüyüşe uygun güzergâhı ve tahmini süreyi hesaplar.' },
  ],
});

export const test14 = test({
  id: 'test14', no: 14, title: '14. hafta testi',
  desc: 'e-Devlet, MHRS, alışveriş, internet bankacılığı ve ilan sitelerinde güvenlik üzerine 13 soru.',
  qs: [
    { t: 'Resmî site', pic: '🇹🇷', q: 'Devletin resmî sitelerinin adresi nasıl biter?', opts: ['.gov.tr (belediyelerde .bel.tr)', '.xyz', '.com'], ok: 0, why: '.gov.tr devlet kurumlarına, .bel.tr belediyelere verilir. turkiye-gov-giris.com gibi benzer adresler sahte olabilir.' },
    { t: 'Barkodlu belge', pic: '📄 ||||', q: 'e-Devlet\'ten aldığınız belgenin doğruluğunu karşı taraf nasıl kontrol eder?', opts: ['Belgedeki barkod numarasıyla e-Devlet\'te doğrulayarak', 'Yazıcıdan bakarak', 'Telefonla arayarak şifre sorarak'], ok: 0, why: 'Barkodlu belge, e-Devlet\'te barkod numarası yazılarak doğrulanır.' },
    { t: 'Zorunlu alan', pic: '* ⚠', q: 'Formu gönderdiniz, bir alanın altında kırmızı yazı çıktı. Ne yaparsınız?', opts: ['Kırmızı yazıyı okuyup o alanı düzeltirim', 'Sayfayı kapatırım', 'Aynı bilgiyi tekrar tekrar gönderirim'], ok: 0, why: 'Kırmızı yazı neyin eksik ya da hatalı olduğunu söyler. Düzeltince form gider.' },
    { t: 'SMS kodu', pic: '💬 123456', q: 'Alışverişte telefonunuza doğrulama kodu geldi. Kodu nereye yazarsınız?', opts: ['Yalnızca açık olan ödeme sayfasına', 'Telefonla arayan kişiye', 'Arkadaşlarıma iletirim'], ok: 0, why: 'Doğrulama kodu sadece sizin ekranınızdaki ilgili sayfaya yazılır. Telefonda kimse kodu sormaz.' },
    { t: 'Görüntülü görüşme', pic: '🎤 📷', q: 'Görüntülü görüşmede karşıdakiler sizi duyamıyor. İlk neye bakarsınız?', opts: ['Mikrofonun açık olup olmadığına', 'Ekran parlaklığına', 'Masaüstü arka planına'], ok: 0, why: 'Çoğu zaman mikrofon sessize alınmıştır ya da tarayıcıda izin verilmemiştir.' },
    { t: 'e-Nabız', pic: '🩺', q: 'e-Nabız\'da bir tahlil değerinin yanında ⚠ işareti var. Ne yaparsınız?', opts: ['Doktora gösterip yorum alırım', 'İnternetten ilaç alıp kullanırım', 'Tahlili hiç dikkate almam'], ok: 0, why: 'Referans dışı değer tek başına hastalık demek değildir; doktor yorumlar.' },
    { t: 'Randevu belgesi', pic: '⬇ 📕', q: 'Randevu belgesini bilgisayarınıza saklamak için hangi düğmeye basarsınız?', opts: ['İndir (PDF)', 'Yazdır önizleme', 'Yer işareti ekle'], ok: 0, why: 'İndir düğmesi belgeyi İndirilenler klasörüne kaydeder; oradan açılır ve yazdırılır.' },
    { t: 'Sahte ilan', pic: '🏚 💸', q: '“Ev sahibi yurtdışında, anahtar kargoyla, hemen kapora yatırın” diyen ilan hakkında ne düşünürsünüz?', opts: ['Dolandırıcılık olabilir; kapora göndermem', 'Hemen telefonla kart bilgimi veririm', 'Yarısını önden gönderip beklerim'], ok: 0, why: 'Evi göstermeden ve acele ettirerek para isteyen ilan genellikle sahtedir.' },
    { t: 'Fatura ödeme', pic: '🧾 ✔', q: 'İnternet bankacılığında abone numarasını girip fatura sorguladınız. “Öde” demeden önce mutlaka neyi kontrol edersiniz?', opts: ['Ekranda çıkan abone adının ve fatura tutarının size ait olduğunu', 'Ekranın parlaklık düzeyini', 'Bilgisayarın saat dilimini'], ok: 0, why: 'Tek rakam hatası başkasının faturasını ödemenize yol açabilir; ad ve tutarı mutlaka doğrulayın.' },
    { t: 'Çıkış', pic: '⏻', q: 'Kütüphanede e-Devlet\'ten belge aldınız. Çıkarken ne yapmalısınız?', opts: ['Çıkış yapmalı', 'Pencereyi simge durumuna küçültmeli', 'Yalnızca tarayıcıyı yenilemeli'], ok: 0, why: 'Ortak bilgisayarda mutlaka çıkış yapılır; açık oturumu sonraki kişi kullanabilir.' },
    { t: 'IBAN', pic: 'TR…', q: 'Apartman yöneticisi IBAN\'ını mesajla gönderdi. Bankada nasıl yazarsınız?', opts: ['Mesajdan seçip kopyalar, bankadaki kutuya yapıştırırım', 'Bakarak elle yazarım', 'Yalnızca son 4 hanesini yazarım'], ok: 0, why: 'IBAN 26 karakterdir; tek rakam hatası paranın gitmemesine ya da yanlış kişiye gitmesine yol açar. Kopyala-yapıştır en güvenlisidir.' },
    { t: 'Sanal kart', pic: '💳', q: 'İnternet alışverişi için limitli sanal kart kullanmanın faydası nedir?', opts: ['Bilgileri çalınsa bile en fazla limiti kadar harcanabilir', 'Banka şifresi gerekmez', 'Harcamalara fatura kesilmez'], ok: 0, why: 'Sanal kart asıl kartınızdan ayrı bir numaradır; iş bitince silinebilir.' },
    { t: 'Adıma kayıtlı hat', pic: '📱', q: 'e-Devlet\'te adınıza açılmış, bilmediğiniz bir telefon hattı gördünüz. Ne yaparsınız?', opts: ['Hattı açan operatöre başvurup kapattırırım; gerekirse savcılığa şikâyet ederim', 'Önemsemem', 'Sadece e-Devlet şifremi değiştirip bırakırım'], ok: 0, why: 'Dolandırıcılar kopyalanan kimlikle hat açabilir; hemen kapattırın.' },
  ],
});

export const test15 = test({
  id: 'test15', no: 15, title: '15. hafta testi',
  desc: 'Bilgi güvenliği: antivirüs, yedekleme, iki adımlı doğrulama, kayıp telefon, sosyal medya, kişisel veriler, ortak Wi-Fi ve dolandırılınca yapılacaklar üzerine 15 soru.',
  qs: [
    { t: 'Yedek', pic: '💾', q: 'Yedek nedir?', opts: ['Önemli dosyaların başka bir yerde (USB bellek, harici disk, bulut) duran kopyası', 'Dosyanın adını değiştirmek', 'Dosyayı masaüstüne taşımak'], ok: 0, why: 'Yedek, asıl dosya kaybolunca işe yarayan kopyadır. Aynı bilgisayardaki ikinci klasör yedek sayılmaz.' },
    { t: 'Yedeği denemek', pic: '💾 👁', q: 'Yedek aldıktan sonra ne yapmak iyi olur?', opts: ['Yedekteki bir iki dosyayı açıp çalıştığına bakmak', 'Asıl dosyaları hemen silmek', 'Belleği hep takılı bırakmak'], ok: 0, why: 'Açılmayan yedek, yedek değildir. Bakıp kontrol edin, sonra belleği güvenle çıkarıp saklayın.' },
    { t: 'Üç kopya', pic: '💻 💾 ☁', q: '“Üç kopya” kuralına hangisi uyar?', opts: ['Bilgisayarda + USB bellekte + bulutta', 'Bilgisayarda üç ayrı klasörde', 'Yalnızca telefonda'], ok: 0, why: 'Kopyalardan biri başka bir cihazda, biri de evin dışında (bulutta) olsun; yangın ve hırsızlıkta da kurtulur.' },
    { t: 'Fidye yazılımı', pic: '🔒💸', q: 'Bilgisayarda “Dosyalarınız şifrelendi, açmak için para gönderin” yazısı çıktı. Ne yaparsınız?', opts: ['Ödemem; bilgisayarı internetten ayırıp temizletir, yedekten geri yüklerim', 'Hemen öderim', 'Bilgisayarı uyku moduna alırım'], ok: 0, why: 'Ödemek dosyaların açılacağını garanti etmez. Asıl çare önceden alınmış yedektir.' },
    { t: 'İki adımlı doğrulama', pic: '🔑 + 📱', q: 'İki adımlı doğrulama açıkken şifrenizi öğrenen biri hesabınıza girebilir mi?', opts: ['Telefonunuza gelen kod olmadan giremez', 'Hemen girer', 'Yalnızca başka tarayıcıdan girebilir'], ok: 0, why: 'Şifreden sonra telefonunuza gelen kod da istenir. Bu yüzden kodu kimseye söylemeyin.' },
    { t: 'Yedek kodlar', pic: '🗝', q: 'İki adımlı doğrulamanın yedek kodları ne işe yarar?', opts: ['Telefonunuz kaybolunca ya da bozulunca hesaba girmeye', 'Şifreyi daha kısa yapmaya', 'Arkadaşlarla paylaşmaya'], ok: 0, why: 'Her yedek kod bir kez kullanılır. Kâğıda yazıp evde güvenli bir yerde saklayın.' },
    { t: 'Kod isteyen arama', pic: '📞', q: '“Güvenlik ekibinden arıyoruz, telefonunuza gelen kodu söyleyin” diyen biri için ne düşünürsünüz?', opts: ['Dolandırıcıdır; kodu söylemem, kapatırım', 'Gerçekten güvenlik ekibidir', 'Kodu SMS ile geri yollarım'], ok: 0, why: 'Hiçbir banka ya da site kodu telefonla istemez.' },
    { t: 'Tatil paylaşımı', pic: '🏖', q: 'Tatile giderken sosyal medyada hangisi güvenlidir?', opts: ['Döndükten sonra, yalnızca arkadaşlara paylaşmak', 'Giderken “2 hafta ev boş” yazmak', 'Evin konumunu ekleyip herkese açık paylaşmak'], ok: 0, why: 'Evden uzakta olduğunuzu ve evinizin yerini aynı anda söylemek hırsıza davetiyedir.' },
    { t: 'Taklit hesap', pic: '👥 👥', q: 'Zaten arkadaşınız olan birinin adıyla yeni bir arkadaşlık isteği geldi; ortak arkadaş yok, hesap yeni açılmış. Ne yaparsınız?', opts: ['Onaylamam; sahte hesap olarak bildiririm, gerekirse kişiye telefonla sorarım', 'Onaylarım', 'Hesabımı herkese açık yaparım'], ok: 0, why: 'Dolandırıcılar tanıdığınızın adını ve fotoğrafını kopyalayıp sizden para ister.' },
    { t: 'Acil para mesajı', pic: '💬 💸', q: 'Bir arkadaşınızın hesabından “Çok acil para lazım, kimseye söyleme” mesajı geldi. Ne yaparsınız?', opts: ['Para göndermem; arkadaşımı bildiğim numarasından ararım', 'Hemen gönderirim', 'Mesajdaki IBAN\'a yarısını gönderirim'], ok: 0, why: 'Hesaplar ele geçirilebilir. Acele ve gizlilik isteği dolandırıcılığın işaretidir.' },
    { t: 'Anne kızlık soyadı', pic: '☎', q: 'Telefonda bir “kargo görevlisi” anne kızlık soyadınızı soruyor. Ne yaparsınız?', opts: ['Söylemem; kurumu kendi numarasından ben ararım', 'Söylerim', 'Adresimle birlikte mesaj atarım'], ok: 0, why: 'Anne kızlık soyadı bankalarda güvenlik sorusudur; kargo için gerekmez.' },
    { t: 'Ortak Wi-Fi', pic: '📶 ☕', q: 'Kafedeki şifresiz Wi-Fi\'ye bağlısınız. Hangisini yapmazsınız?', opts: ['İnternet bankacılığı ve e-Devlet işlemi', 'Hava durumuna bakmak', 'Haber okumak'], ok: 0, why: 'Şifresiz ağda gönderdikleriniz başkalarınca görülebilir. Banka işi için ev ağınızı ya da mobil interneti kullanın; Windows sorarsa “Ortak ağ” seçin.' },
    { t: 'Dolandırıldım', pic: '🆘', q: 'Kartınızdan tanımadığınız harcama yapıldı. İlk ne yaparsınız?', opts: ['Kartı hemen kapatırım (internet şubesi ya da kartın arkasındaki numara), sonra harcamaya itiraz ederim', 'Birkaç gün beklerim', 'Sosyal medyada herkese yazarım'], ok: 0, why: 'Sonra şifreleri değiştirin, ekran görüntüleriyle delil saklayın ve karakola ya da savcılığa şikâyette bulunun.' },
    { t: 'Windows Güvenliği', pic: '🛡', q: 'Şüpheli bir USB bellek ya da dosya indirdiğinizde Windows’ta tarama yapmak için hangi yerleşik araç kullanılır?', opts: ['Windows Güvenliği → Virüs ve tehdit koruması', 'Not Defteri', 'Görev Görünümü'], ok: 0, why: 'Windows Güvenliği yerleşik antivirüstür; hızlı tarama ve özel klasör/USB taraması yapar.' },
    { t: 'Kayıp telefon', pic: '📱 🔎', q: 'Telefonunuzu kaybettiğinizde ya da çaldırdığınızda Cihazımı Bul ile ilk olarak hangi adımları atarsınız?', opts: ['Haritada yerini kontrol edip cihazı kilitlemek, operatörden hattı kapattırmak', 'Sadece yeni telefon alıp beklemek', 'Şifreleri değiştirmeden birkaç hafta beklemek'], ok: 0, why: 'Cihazı kilitleyip hattı ve banka erişimini güvenceye almak hesaplarınızı korur.' },
  ],
});
