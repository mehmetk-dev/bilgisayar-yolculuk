// Her haftanın sonunda “Gerçek bilgisayarda deneyin” ödevi: alıştırma bilgisayarı yerine kursiyerin kendi (ya da kurstaki gerçek) bilgisayarında
// yapacağı 6–10 küçük görev. Görevler isteğe bağlıdır; son ekran yazdırılabilir ödev kâğıdıdır (takıldığım yerler için boşluklu).
import { info } from './kalip.js';
import { downloadXlsx } from '../xlsx.js';

const KURAL = '<p class="mut">Gerçek bilgisayarda çalışırken <b>şifrelerinizi ve kimlik bilgilerinizi</b> yalnızca bildiğiniz, güvendiğiniz sitelere yazın. Takıldığınız yeri not alın, derste sorun: hata yapmak öğrenmenin parçasıdır.</p>';

// görev: [başlık, anlatım, ipucu (isteğe bağlı), simge, ek (isteğe bağlı: { indir: {...} } indirilebilir dosya)]
const SAYI = ['', 'Bir', 'İki', 'Üç', 'Dört', 'Beş', 'Altı', 'Yedi', 'Sekiz', 'Dokuz', 'On', 'On bir', 'On iki'];
function odev(n, konu, icon, gorevler, ortam) {
  const kac = SAYI[gorevler.length] || String(gorevler.length); // 12'den çok görevde sayı yazıyla değil rakamla
  const baslik = ortam?.baslik || 'Gerçek bilgisayarda deneyin';
  const steps = [
    {
      title: baslik,
      html: `<p>${ortam?.giris || `Bu ödev <b>alıştırma bilgisayarında değil</b>, <b>kendi bilgisayarınızda</b> (ya da kurstaki gerçek bilgisayarda) yapılır. ${n}. haftada öğrendiğiniz <b>${konu}</b> konusunu gerçekte denersiniz.`}</p>
        ${ortam?.baslamadan || ''}<p>${kac} küçük görev var. Bu çalışma puanlanmaz. Hepsi bitince son ekranda yazdırılabilir <b>ödev kâğıdı</b> çıkar.</p>${ortam?.giris ? '' : KURAL}`,
      scene: info(`<div class="sc-big">${icon}<br>💻</div><p>${n}. hafta ödevi: ${ortam?.kisa || 'kendi bilgisayarınızda'}</p>`),
    },
    ...gorevler.map(([t, h, ip, ic, ek], i) => ({
      title: `Görev ${i + 1}: ${t}`,
      html: `<p>${h}</p>${ek?.indir ? `<p><button type="button" class="btn odev-indir">⬇ ${ek.indir.dugme}</button></p>` : ''}`,
      hint: ip,
      scene: info(`<div class="sc-big">${ic || '✅'}</div><p>Görev ${i + 1} / ${gorevler.length}</p>`),
      done: i === gorevler.length - 1 ? 'Son görevi de bitirdiniz!' : undefined,
      // İndirme düğmesi adımın setup'ında bağlanır: gerçek Excel (.xlsx) dosyası öğrencinin bilgisayarına iner
      ...(ek?.indir && {
        setup: () => {
          const b = document.querySelector('#stepBody .odev-indir');
          if (b) b.onclick = () => {
            downloadXlsx(ek.indir.ad, ek.indir.sayfa, ek.indir.satirlar, ek.indir.genislik);
            b.textContent = '✔ İndirildi — "İndirilenler" klasörüne bakın (tekrar indirebilirsiniz)';
          };
        },
      }),
    })),
    { final: true, title: 'Ödev kâğıdı 🎉', html: `<p>Aşağıdaki kâğıdı yazdırıp çalışmanızı işaretleyebilir, takıldığınız yerleri not alıp derse getirebilirsiniz.</p>`, scene: info('<div class="sc-big">🏠✔</div>') },
  ];
  return {
    id: `odev${n}`, icon: '🏠', title: `${n}. hafta ödevi: ${baslik.toLocaleLowerCase('tr')}`, minutes: 25, stage: 'scene',
    ...(ortam?.progressVersion && { progressVersion: ortam.progressVersion }),
    desc: `${konu}: ${kac.toLocaleLowerCase('tr')} küçük görev. ${ortam?.aciklama || 'Kendi bilgisayarınızda yapılır; ödev kâğıdı yazdırılabilir.'}`,
    summary: [...gorevler.map(([t], i) => [`☐ ${i + 1}. ${t}`, 'Not: ______________']), ['Takıldığım yerler', '__________________________________']],
    steps,
  };
}

export const odev1 = odev(1, 'açma-kapama ve fare', '🖱', [
  ['Bilgisayarı açın', 'Bilgisayarı <b>kendiniz açın</b>: güç düğmesine bir kez basın, ekran gelene kadar bekleyin. Bilgisayar zaten açıksa açık bırakın. Oturum açma ekranında <b>şifrenizi ya da PIN\'inizi</b> yazın ve masaüstünün gelmesini bekleyin.', 'Açılırken düğmeye tekrar tekrar basmayın; birkaç saniye bekleyin.', '⏻'],
  ['İmleci gezdirin', 'Fareyi tutup imleci (oku) masaüstünde gezdirin. Bir simgenin üzerine <b>tıklamadan</b> götürün, sonra <b>bir kez tıklayarak</b> seçin (renkleniyor).', 'Fare kayıyorsa fare altına kitap ya da fare altlığı koyun.', '🖱'],
  ['Çift tıklayıp kapatın', '<b>Dosya Gezgini</b>\'nde (ya da masaüstünde) bir klasöre (örneğin <b>Belgeler</b>) <b>çift tıklayarak</b> açın. Sonra pencerenin <b>sağ üstündeki ✕</b> ile kapatın.', 'Çift tıklamak zor geliyorsa: simgeyi bir kez tıklayıp Enter\'a basın. Hızı yavaşlatmak için: Ayarlar → Bluetooth ve cihazlar → Fare → Ek fare ayarları → Düğmeler sekmesi → “Çift tıklama hızı” çubuğunu sola çekin (Windows 10\'da: Ayarlar → Aygıtlar → Fare → Ek fare seçenekleri). 7. haftada bunu birlikte yapacağız.', '📂'],
  ['Sağ tık menüsü', 'Masaüstünün boş bir yerine <b>sağ tıklayın</b>. Açılan menüyü okuyun; <b>hiçbir şeye basmadan</b> klavyede <b>Esc</b> tuşuyla kapatın.', 'Menüyü kapatmak için boş bir yere sol tıklamak da olur.', '☰'],
  ['Duyuruyu okuyup pencereye dönün', '<b>Örnek duyuru:</b> Bilgisayar dersi salı günü saat 14.00’te, 2. kattaki B-204 dersliğinde yapılacak.<br>Dersliğin kodunu bulun ve bir kâğıda yazın. Bu sayfanın açık olduğu tarayıcı penceresini sağ üstteki <b>— (Simge durumuna küçült)</b> düğmesiyle küçültün. Ekranın altındaki görev çubuğunda tarayıcı simgesine tıklayarak bu sayfaya dönün. Duyuruyla notunuzu karşılaştırın.', 'Küçültme düğmesi pencereyi görev çubuğuna indirir. Kapatma düğmesi ✕ işaretlidir.', '📌'],
  ['Pencereyi taşıyın', 'Bir programı (örneğin Hesap Makinesi) açın ve <b>başlık çubuğundan</b> tutup sürükleyerek masaüstünde başka yere taşıyın. Sonra kapatın.', 'Başlık çubuğu, pencerenin en üstündeki ad yazan çubuktur.', '🪟'],
  ['Doğru kapatın', 'Ders sonunda eğitmeniniz uygun görürse bilgisayarı <b>güç düğmesiyle değil</b> menüden kapatın: <b>Başlat → ⏻ Güç → Kapat</b>. Ekran kararıp ışık sönene kadar bekleyin.', 'Dizüstüyse kapağı kapatmak bilgisayarı kapatmaz, uykuya alır.', '🔌'],
], {
  progressVersion: 1,
  baslamadan: '<p>Yazılar küçükse tarayıcının sağ üst köşesindeki menüyü açın. <b>Yakınlaştır</b> satırında <b>+</b> düğmesine, yazıları rahat okuyana kadar basın.</p>',
});

export const odev2 = odev(2, 'klavye', '⌨', [
  ['Adınızı yazın', '<b>Not Defteri</b>\'ni açın ve adınızı soyadınızı yazın: ilk harfler büyük, kalanı küçük olsun (büyük harf için <b>Shift</b>).', 'Shift tuşunu basılı tutup harfe basın, sonra bırakın.', '✍'],
  ['Türkçe harfler', 'Şu cümleyi yazın: <b>Şükrü öğlen Iğdır\'dan çıkıp aşağı indi.</b> ş, ğ, ü, ö, ç, ı, I, İ harflerine dikkat edin.', 'Harfler çıkmıyorsa sağ alttaki dil yazısı TUR mu? Alt + Shift ile değiştirin.', 'Ş'],
  ['Caps Lock\'u deneyin', '<b>Caps Lock</b>\'a basıp <b>MERHABA</b> yazın, sonra tekrar basıp kapatın ve <b>merhaba</b> yazın. Tuşun (ya da ekrandaki) ışığına bakın.', 'Şifreniz “yanlış” çıkıyorsa Caps Lock açık olabilir.', '🔠'],
  ['Silme tuşları', 'Bir cümle yazın. <b>Backspace</b> imlecin <b>solundaki</b> harfi, <b>Delete</b> ise <b>sağındakini</b> siler: ikisini de deneyin. <b>Enter</b> ile alt satıra geçin.', 'Ok tuşlarıyla imleci yazının içinde gezdirin.', '⌫'],
  ['@ işareti', 'Kendi e-posta adresinizi Not Defteri\'ne yazın. <b>@</b> işareti için <b>AltGr + Q</b> (ya da Ctrl + Alt + Q) tuşlarına basın.', 'Telefon numaralarınızı ve adresinizi bu şekilde ayrı satırlara yazıp kaydedebilirsiniz.', '@'],
  ['Dil değiştirin', 'Sağ alttaki <b>TUR</b> yazısını bulun. <b>Alt + Shift</b> ile <b>ENG</b> yapıp bir şey yazın (ş harfi ne oldu?), sonra tekrar <b>TUR</b> yapın.', 'Yanlışlıkla ENG\'de kalırsanız aynı tuşlarla geri dönün.', '🌐'],
]);

export const odev3 = odev(3, 'metin seçme ve kısayollar', '🖱', [
  ['Seçip kopyalayın', 'Not Defteri\'nde iki üç cümle yazın. Bir kelimeyi <b>çift</b>, bütün satırı <b>üç kez tıklayarak</b> seçin; <b>Ctrl + C</b> ile kopyalayın, satır sonuna gelip <b>Ctrl + V</b> ile yapıştırın.', 'C: kopyala, V: yapıştır, X: kes.', '📋'],
  ['Geri alın', 'Bir cümleyi silin; <b>Ctrl + Z</b> ile geri getirin. Pişman olduğunuzda <b>Ctrl + Y</b> ile yineleyin.', 'Ctrl + Z, bilgisayardaki “bozdum” korkusunun ilacıdır.', '↶'],
  ['Hepsini seçin', '<b>Ctrl + A</b> ile bütün yazıyı seçin; sonra boş bir yere tıklayarak seçimi kaldırın. Seçili yazıyı yazarsanız üzerine yazılır: dikkat!', 'Yanlışlıkla silerseniz Ctrl + Z.', '🔲'],
  ['Randevu notunu ve kopyasını kaydedin', 'Not Defteri\'nde yeni bir dosyaya <b>Randevu saati 10.00</b> yazın. <b>Ctrl + S</b> ile <b>Belgeler</b> klasörüne <b>Randevu notu</b> adıyla kaydedin. <b>Dosya → Farklı kaydet</b> ile aynı klasöre <b>Randevu notu - kopya</b> adıyla kaydedin. Kopyadaki saati <b>11.00</b> yapın ve <b>Ctrl + S</b> ile kaydedin. Açık dosyaları kapatın, sonra <b>Dosya Gezgini → Belgeler</b> üzerinden iki dosyayı da açın. Asıl notta <b>10.00</b>, kopyada <b>11.00</b> olduğunu görün.', 'Asıl dosyanın saatini korumak için önce Farklı kaydet ile kopyayı oluşturun, sonra kopyadaki saati değiştirin.', '💾'],
  ['Kesip taşıyın', 'Yazının bir satırını <b>Ctrl + X</b> ile kesin ve başka bir yere <b>Ctrl + V</b> ile yapıştırarak taşıyın.', 'Kopyalama yazıyı çoğaltır, kesme taşır.', '✂'],
  ['Başa ve sona gidin', 'Uzun bir yazıda <b>Ctrl + Home</b> ile en başa, <b>Ctrl + End</b> ile en sona gidin. Ardından <b>Shift + ok</b> tuşlarıyla birkaç kelime seçin.', 'Satır başı için Home, satır sonu için End; yazının tamamı için başlarına Ctrl eklenir.', '⤒'],
]);

export const odev4 = odev(4, 'donanım ve yazılım', '🧰', [
  ['Bağlantıları sayın', 'Bilgisayarınızın (ya da dizüstünün) kenarlarına ve arkasına bakıp <b>USB</b>, <b>kulaklık</b>, <b>şarj</b> ve (varsa) <b>HDMI</b> girişlerini sayın. Kâğıda yazın.', 'USB: dikdörtgen küçük delik; kulaklık: yuvarlak delik.', '🔌'],
  ['Marka ve model', 'Bilgisayarın üzerinde ya da <b>altındaki etiketten</b> markasını ve modelini bulup yazın.', 'Etiket yoksa Başlat → Ayarlar → Sistem → Hakkında\'da yazar.', '🏷'],
  ['İşlemci ve RAM', '<b>Başlat → Ayarlar → Sistem → Hakkında</b> sayfasını açın ve <b>işlemci</b> ile <b>yüklü RAM</b> bilgisini kâğıda yazın.', 'RAM, “8,00 GB” gibi yazar. Hız (GHz) işlemcinin adının sonundadır.', '🧠'],
  ['Bakım ve oturuş', 'Bilgisayar <b>kapalıyken</b> ekranı kuru, yumuşak bir bezle silin. Sonra oturuşunuza bakın: ekran bir kol boyu uzakta mı, sırtınız destekli, ayaklarınız yerde mi? Kablolar yürüme yolunda mı? Düzeltmeniz gerekenleri kâğıda yazın.', 'Ekrana cam sil püskürtmeyin; kasayı kendiniz açmayın.', '🧹'],
  ['Disk doluluğu', '<b>Dosya Gezgini → Bu bilgisayar</b>\'a gidip <b>C:</b> sürücüsünün ne kadar dolu olduğuna bakın (mavi çubuk).', 'Kırmızıya dönmüşse yer açmak gerekir.', '💽'],
  ['Pil ve şarj', 'Dizüstüyseniz sağ alttaki <b>pil simgesine</b> bakın: yüzde kaç? Şarj aleti takılı mı (⚡)? Masaüstüyseniz güç kablolarının sağlam takıldığını kontrol edin.', 'Pili %20\'nin altına düşürmemeye çalışın.', '🔋'],
  ['Fareyi kontrol edip destek notu yazın', 'Fareyi hareket ettirmenize rağmen ekrandaki okun yerinden oynamadığını varsayın. <b>Kablolu farede</b> kablonun USB girişine tam oturup oturmadığına bakın. <b>Kablosuz farede</b> farenin altındaki açma düğmesini kontrol edin. Ardından bir kâğıda ya da Not Defteri’ne <b>ne zaman oldu, ne oldu ve neyi kontrol ettiniz</b> bilgilerini tek cümlede yazın.', 'Örnek not: Bugün saat 10.00’da fareyi hareket ettirdiğimde ekrandaki ok yerinden oynamadı, USB kablosunun tam oturduğunu kontrol ettim.', '🛠'],
], { progressVersion: 1 });

export const odev5 = odev(5, 'masaüstü, Başlat menüsü ve pencereler', '🪟', [
  ['Başlat ve arama', '<b>Başlat</b> düğmesine tıklayın, arama kutusuna <b>hesap</b> yazın ve <b>Hesap Makinesi</b>\'ni açıp bir toplama yapın.', 'Başlat menüsünü kapatmak için Esc ya da boş bir yere tıklayın.', '🔍'],
  ['Görev Yöneticisi', '<b>Ctrl + Shift + Esc</b> tuşlarına basın. <b>Performans</b> sekmesinde bellek (RAM) ve işlemci kullanım yüzdesine bakın. Sonra kapatın.', 'Yüzde sürekli %90\'ın üzerindeyse bilgisayar yoruluyor demektir.', '📊'],
  ['Yan yana yerleştirin', 'İki pencere açın. <b>⊞ Windows + ←</b> ile birini sola, <b>⊞ + →</b> ile ötekini sağa yapıştırın.', 'Kısayol çalışmazsa pencereyi başlık çubuğundan tutup ekranın sol ya da sağ kenarına sürükleyin; yarım ekran olur.', '↔'],
  ['Ödevlerim klasörünü hazırlayın', 'Masaüstünün boş yerine <b>sağ tık → Yeni → Klasör</b> deyin ve adını <b>Ödevlerim</b> yapıp Enter’a basın. Klasör zaten varsa onu kullanın. Ardından <b>Dosya Gezgini → Belgeler</b> yoluyla 3. haftada kaydettiğiniz <b>Randevu notu</b> dosyasını bulun. Gelecek hafta bu dosyayı Ödevlerim’e kopyalayacaksınız.', 'Not yoksa Not Defteri’ni açın, <b>Randevu saati 10.00</b> yazın ve <b>Ctrl + S</b> ile <b>Belgeler</b> klasörüne <b>Randevu notu</b> adıyla kaydedin.', '📁'],
  ['Arka planı değiştirin', '<b>Başlat → Ayarlar → Kişiselleştirme → Arka plan</b> bölümünden bir resim seçin. Sonra tekrar eskisine döndürün.', 'Ortak bilgisayarda değiştirdiğiniz ayarı eski hâline getirin.', '🖼'],
  ['Alarm kurun', '<b>Başlat</b>\'ta <b>Saat</b> (Windows 10\'da <b>Alarmlar ve Saat</b>) yazıp açın; 5 dakika sonrasına <b>“Çay”</b> adında bir alarm kurun.', 'Alarm için bilgisayarın açık ve sesinin açık olması gerekir.', '⏰'],
]);

export const odev6 = odev(6, 'dosyalar ve klasörler', '📁', [
  ['Klasör içinde klasör', '<b>Belgeler</b>\'in içinde <b>Faturalar</b> adında bir klasör açın; onun içinde de <b>2026</b> klasörü açın.', 'Üstteki adres çubuğunda yolu okuyun: Belgeler › Faturalar › 2026.', '🗂'],
  ['Randevu notunu kopyalayıp iki yerden açın', '<b>Dosya Gezgini → Belgeler</b> içinde <b>Randevu notu</b> dosyasını seçip <b>Ctrl + C</b>’ye basın. <b>Masaüstü → Ödevlerim</b> klasörünü açıp <b>Ctrl + V</b> ile yapıştırın. Önce buradaki kopyayı, ardından <b>Belgeler</b> içindeki asıl dosyayı çift tıklayarak açın. Her ikisinde de <b>Randevu saati 10.00</b> yazısını ve dosyanın iki konumda da durduğunu kontrol edin.', 'Not yoksa Not Defteri’nde <b>Randevu saati 10.00</b> yazıp <b>Ctrl + S</b> ile <b>Belgeler</b>’e <b>Randevu notu</b> adıyla kaydedin. Ödevlerim yoksa masaüstünün boş yerine <b>sağ tık → Yeni → Klasör</b> deyip <b>Ödevlerim</b> adını verin.', '📄'],
  ['Adını değiştirin', 'Açık notları kapatın. <b>Masaüstü → Ödevlerim</b> içindeki kopyayı seçip <b>F2</b> tuşuna basın. Adını <b>Randevu notu - çalışma kopyası</b> yapın. <b>.txt</b> uzantısı görünüyorsa olduğu gibi bırakın.', 'Sağ tık → Yeniden adlandır da aynı işi yapar.', '✏'],
  ['Silin ve geri alın', '<b>Ödevlerim</b> içindeki <b>Randevu notu - çalışma kopyası</b> dosyasını seçip <b>Delete</b> ile silin. Masaüstündeki <b>Geri Dönüşüm Kutusu</b>’nu açıp bu dosyayı bulun ve <b>sağ tık → Geri yükle</b> deyin. Kopyanın Ödevlerim’e döndüğünü kontrol edin.', 'Kutuyu boşaltırsanız dosyalar kalıcı olarak gider.', '🗑'],
  ['Uzantıları gösterin', 'Dosya Gezgini\'nde <b>Görüntüle → Göster → Dosya adı uzantıları</b>\'nı işaretleyin (Windows 10\'da <b>Görünüm → Dosya adı uzantıları</b>). Dosyaların sonundaki .txt, .jpg, .pdf yazılarını okuyun.', 'Sahte dosya hilesini (belge.pdf.exe) bu ayar sayesinde görürsünüz.', '🏷'],
  ['Bellekten kopyalayın', 'Varsa bir <b>USB bellek</b> takın; içindeki bir dosyayı <b>Belgeler</b>\'e kopyalayın. Sonra belleği tepsideki <b>⏏ Güvenle kaldır</b> ile çıkarın.', 'Belleği çekmeden önce mutlaka güvenle kaldırın.', '💾'],
  ['Birkaç dosya seçin', 'Resimler klasöründe <b>Ctrl</b>\'yi basılı tutup üç fotoğrafa tek tek tıklayın; üçü birden seçilsin. Sağ tıklayıp <b>Kopyala</b>, sonra yeni bir klasöre <b>Yapıştır</b>.', 'Shift ile tıklarsanız aradaki hepsi seçilir. Yanlış seçerseniz boş bir yere tıklayıp yeniden başlayın.', '🖱'],
  ['Son kullanılanlar', 'Dosya Gezgini\'ni açın; soldaki <b>Giriş</b> sayfasında (<b>Hızlı erişim</b> ve <b>Son kullanılanlar</b> burada) <b>son açtığınız dosyalara</b> bakın. Birine sağ tıklayıp <b>Dosya konumunu aç</b>\'ı seçin.', 'Nereye kaydettiğinizi unuttuğunuz dosyayı en hızlı buradan bulursunuz.', '🕵️'],
], { progressVersion: 1 });

export const odev7 = odev(7, 'Paint, ekran alıntısı ve ayarlar', '🎨', [
  ['Paint ile çizin', '<b>Paint</b>\'i açıp kalemle basit bir ev ya da çiçek çizin. <b>Ctrl + S</b> ile <b>Resimler</b> klasörüne <b>cizim.png</b> adıyla kaydedin.', 'Renk paletinden farklı renkler deneyin.', '🎨'],
  ['Ekran alıntısı', '<b>⊞ Windows + Shift + S</b> tuşlarına basıp ekranınızdan bir bölge seçin; sonra Paint\'e <b>Ctrl + V</b> ile yapıştırın.', 'Tüm ekranı almak için PrtSc tuşu da kullanılır.', '✂'],
  ['Ses ayarı', 'Sağ alttaki <b>hoparlör simgesinden</b> ses düzeyini değiştirin ve bir müzik ya da video açıp duyarak deneyin. Sonra eski düzeye getirin.', 'Hoparlör çizili ise ses kapalıdır.', '🔊'],
  ['Parlaklık', 'Ekran çok parlak ya da loşsa <b>Ayarlar → Sistem → Ekran → Parlaklık</b> (dizüstüde klavyedeki güneş tuşları) ile ayarlayın.', 'Gözünüzü yormayan, okuması rahat bir düzey seçin.', '☀'],
  ['Saat ve tarih', 'Sağ alttaki <b>saate</b> tıklayın: tarih ve saat doğru mu? <b>Ayarlar → Saat ve dil</b>\'de “Saati otomatik ayarla” açık mı?', 'Açık olması en iyisidir.', '🕒'],
  ['Wi-Fi\'ye bakın', 'Sağ alttaki <b>Wi-Fi simgesine</b> tıklayın ve bağlı olduğunuz ağın adını okuyup kâğıda yazın. (Şifreyi yazmayın!)', 'Simgede ✈ ya da ✕ varsa uçak modu ya da bağlantı yok demektir.', '📶'],
]);

export const odev8 = odev(8, 'internet, güvenlik ve bakım', '🌐', [
  ['Arama yapın', 'Tarayıcıyı açın ve <b>bugünün hava durumu</b> diye aratın. İlk sonuç <b>reklam</b> mı (“Sponsorlu” yazıyor mu)? Hangi siteye girdiniz? Adresi okuyun.', 'Adres çubuğundaki adrese bakın: .com.tr, .gov.tr…', '🔎'],
  ['Kilidi kontrol edin', 'Adres çubuğunun solundaki <b>🔒 kilide</b> tıklayın. “Bağlantı güvenli” yazıyor mu? Sitenin asıl adını bulun.', 'Kilit, sitenin dürüst olduğunu göstermez; yalnızca bağlantının şifreli olduğunu.', '🔒'],
  ['Yüklü programlar', '<b>Ayarlar → Uygulamalar → Yüklü uygulamalar</b>\'ı açın (Windows 10\'da <b>Ayarlar → Uygulamalar</b>). Listede tanımadığınız ya da hiç kullanmadığınız programları kâğıda yazın; <b>kaldırmadan önce</b> güvendiğiniz birine sorun.', 'Bazı programlar bilgisayarın çalışması için gereklidir; tanımadığınızı hemen silmeyin.', '📦'],
  ['Resim indirin', 'Güvendiğiniz bir siteden bir fotoğraf indirin (sağ tık → Resmi farklı kaydet). Kaydet penceresinde klasör olarak <b>İndirilenler</b>\'i seçin. Sonra Dosya Gezgini\'nde <b>İndirilenler</b> klasöründe bulun.', 'İndirdiğiniz dosyayı hemen kendi klasörünüze taşıyın.', '⬇'],
  ['Virüs taraması', '<b>Başlat → Windows Güvenliği → Virüs ve tehdit koruması → Hızlı tarama</b> deyin ve bitmesini bekleyin. Sonucu kâğıda yazın.', 'Tarama sırasında bilgisayarı kullanabilirsiniz.', '🛡'],
  ['Güncellemeye bakın', '<b>Ayarlar → Windows Update</b>\'e (Windows 10\'da <b>Ayarlar → Güncelleştirme ve Güvenlik → Windows Update</b>) girin: “Güncelsiniz” mi yazıyor, yoksa bekleyen güncelleme var mı? Varsa işinizi kaydedip güncelleyin.', 'Güncelleme sırasında bilgisayarı kapatmayın.', '🔄'],
  ['İngilizce pencere', 'Bir sitede “<b>Allow / Block</b>” ya da “<b>Accept / Reject</b>” soran bir pencere görünce okuyun: Allow izin ver, Block engelle demektir. Bildirim isteyen siteye <b>Block</b> deyin.', 'Emin olmadığınız İngilizce pencerede Cancel (vazgeç) ya da ✕ güvenlidir.', '🔤'],
  ['Modem ve hız', 'Evinizdeki modemin <b>ışıklarına</b> bakın: Power, Internet/DSL ve WLAN yanıyor mu? Sonra tarayıcıda “<b>hız testi</b>” arayıp internet hızınızı ölçün ve not alın.', 'İnternet kesilirse modemi kapatın, 10 saniye bekleyip açın.', '📶'],
]);

export const odev9 = odev(9, 'e-posta', '✉', [
  ['Hesabınıza girin', 'E-postanızın sitesine (ör. <b>gmail.com</b> ya da <b>outlook.com</b>) <b>adresi kendiniz yazarak</b> girin ve oturum açın.', 'E-postadaki bağlantıdan değil, adres çubuğuna yazarak girin.', '🔑'],
  ['Kendinize yazın', 'Kendi adresinize <b>“Deneme”</b> konulu kısa bir posta gönderin. Birkaç saniye içinde gelen kutusuna düşmeli.', 'Adreste Türkçe harf ve boşluk olmaz.', '✉'],
  ['Yanıtlayın', 'Gelen “Deneme” postasını açıp <b>Yanıtla</b>\'ya basın ve bir cümle yazıp gönderin.', 'Yanıtla yalnızca gönderene cevap verir.', '↩'],
  ['İletin', 'Aynı postayı güvendiğiniz bir yakınınıza <b>İlet</b> ile gönderin; <b>Cc</b> kutusuna kendinizi de yazın.', 'Cc: bilgisi olsun istediğiniz kişi.', '↪'],
  ['Spam klasörü', '<b>Spam</b> (ya da Önemsiz E-posta) klasörüne bakın. Tanıdığınız birinin postası yanlışlıkla orada mı? Varsa “Spam değil” deyin. Bağlantılara tıklamayın.', 'Şüpheli postadaki bağlantılara hiç tıklamayın.', '🚫'],
  ['Eski postayı bulun', 'E-postanızın arama kutusuna bir <b>göndericinin adını</b> (ör. bankanız ya da elektrik şirketi) yazın; geçen ayki postayı bulun. Ekli postalar için arama seçeneklerine bakın.', 'Gmail\'de “has:attachment”, Outlook\'ta “Ekleri var” filtresi ekli postaları gösterir.', '🔍'],
  ['Abonelikten çıkın', 'Sürekli gelen bir reklam bülteninin en altındaki <b>Abonelikten çık</b> (Unsubscribe) bağlantısını bulun ve bültenden çıkın.', 'Yalnızca tanıdığınız mağazaların bültenlerinde yapın; şüpheli postadaki bağlantıya tıklamayın, silin.', '📰'],
  ['Çıkış yapın', 'Bir eki varsa indirip kendi klasörünüze taşıyın. İşiniz bitince hesabınızdan <b>Oturumu kapat</b> (Çıkış yap) düğmesine basın.', 'Ortak bilgisayarda çıkış yapmak şarttır.', '🚪'],
]);

export const odev10 = odev(10, 'kelime işlemci (Word)', '📘', [
  ['Dilekçe yazın', 'Word ya da benzeri bir programda <b>kısa bir dilekçe</b> yazın: üstte makam (ortalı, kalın), konu, bir paragraf, altta tarih ve adınız.', 'Satır sonunda Enter\'a basmayın; paragraf bitince basın.', '📝'],
  ['Sınavdaki gibi ölçülü biçim', 'Dilekçeyi MEB sınavındaki ölçülere getirin: bütün yazı <b>Times New Roman 12</b>; başlık <b>ortalı, kalın, 14</b>; paragraf <b>iki yana yaslı</b>, <b>1,5 satır aralığı</b>, <b>ilk satır girintisi 1,25 cm</b>; kenar boşlukları <b>2,5 cm</b>; sayfanın altında ortada <b>sayfa numarası</b>.', 'Girinti ve satır aralığı: Giriş → Paragraf bölümünün sağ altındaki küçük ok. Kenar boşluğu: Düzen → Kenar Boşlukları → Özel Kenar Boşlukları…. Sayfa numarası: Ekle → Sayfa Numarası → Sayfanın Altı → Düz Numara 2.', '📏'],
  ['Önizleyin', '<b>Ctrl + P</b> ile yazdırma önizlemesine bakın: altındaki sayaç <b>1 / 1</b> mi? Sonra sol üstteki <b>←</b> ya da <b>Esc</b> ile belgeye dönün.', 'Sağ üstteki ✕\'e basmayın: Word kapanır. Belge taşıyorsa yazıyı kısaltın.', '👁'],
  ['PDF yapın', 'Belgeyi <b>PDF olarak kaydedin</b> (gerçek Word\'de: <b>Dosya → Farklı Kaydet</b>, sonra <b>Kayıt türü: PDF</b>; ya da Dosya → Dışarı Aktar → PDF/XPS Oluştur). PDF\'i çift tıklayıp açın.', 'PDF, her bilgisayarda aynı görünür. Word dosyanızı da saklayın: PDF\'in yazısını değiştiremezsiniz.', '📕'],
  ['Tablo ekleyin', 'Yeni bir belgede <b>3 sütun × 4 satırlık</b> bir tablo ekleyin (Ekle → Tablo) ve içine aidat bilgilerini yazın.', 'Tab tuşu bir sonraki hücreye geçirir.', '▦'],
  ['Resmi yerleştirin', 'Word\'e bir fotoğraf ekleyin. Fotoğrafa tıklayıp yanındaki <b>Düzen Seçenekleri</b> simgesinden <b>Kare</b>\'yi seçin; resmi sürükleyerek yazının yanına taşıyın, köşesinden küçültün.', 'Resim yazıyı dağıtırsa Ctrl + Z ile geri alın.', '🖼'],
  ['Biçim Boyacısı', 'Bir başlığı renkli ve büyük yapın. Başlığa tıklayıp <b>Biçim Boyacısı</b>\'na (fırça) basın, sonra başka bir başlığı fareyle boyayın. Satırları <b>1,5 satır aralığı</b> ile ferahlatın.', 'Fırçaya çift tıklarsanız birden çok başlığa sürebilirsiniz; Esc ile bırakılır.', '🖌'],
  ['İçindekiler tablosu', 'Yeni bir belgeye üç bölüm yazın (ör. <b>Ailem</b>, <b>Memleketim</b>, <b>Hobilerim</b>), her birinin altına birkaç satır. Her bölüm adına tıklayıp <b>Giriş → Stiller → Başlık 1</b> verin. Belgenin başına tıklayıp <b>Başvurular → İçindekiler Tablosu → Otomatik Tablo 1</b>\'i seçin. Tablonun altına <b>Ctrl + Enter</b> ile sayfa sonu koyup <b>Tabloyu Güncelleştir</b>\'e basın.', 'Kalın ve büyük yapılan ama Başlık 1 verilmeyen satır tabloda çıkmaz. Ctrl basılıyken tablodaki bir başlığa tıklayınca o bölüme atlarsınız.', '📑'],
  ['Noktalı form', 'Belgenin sonuna alt alta <b>Adı Soyadı:</b>, <b>Telefon:</b>, <b>İmza:</b> yazın ve üç satırı seçin. <b>Giriş</b> sekmesinde <b>Paragraf</b> bölümünün sağ altındaki küçük oka, sonra <b>Sekmeler…</b>\'e basın: konum <b>15 cm</b>, öncü <b>2 (.....)</b>; önce <b>Ayarla</b>, sonra <b>Tamam</b>. Her satırın sonunda <b>Tab</b>\'a basın.', 'Noktaları nokta tuşuna basarak yazmayın; satırlar aynı yerde bitmez.', '✂'],
  ['Kaydedin', 'Belgelerin hepsini <b>Belgeler</b> klasörüne anlaşılır adlarla kaydedin: <b>dilekçe</b>, <b>aidat tablosu</b> ve <b>el kitabım</b>. Dosya Gezgini\'nde görün.', 'Ad olarak tarih eklemek bulmayı kolaylaştırır.', '💾'],
]);

// İndirilebilir ödev verisi: ders boyunca kullanılan market/kırtasiye harcaması listesi.
// Öğrenci dosyayı gerçek bilgisayarına indirir, Excel'de açar; toplam ve ortalamayı kendi bulur.
const MARKET = {
  ad: 'market-verileri.xlsx', sayfa: 'Market', genislik: [18, 12],
  dugme: 'market-verileri.xlsx dosyasını indir',
  satirlar: [['Kalem', 'Tutar'], ['Defter', 40], ['Kalem', 15], ['Silgi', 5], ['Dosya', 20], ['Kitap', 150], ['Çanta', 400], ['Cetvel', 70]],
};

export const odev11 = odev(11, 'hesap tablosu (Excel)', '📗', [
  ['Market verilerini indirin', 'Bu haftanın verileri hazır: aşağıdaki düğmeye basın, <b>market-verileri.xlsx</b> dosyası bilgisayarınıza iner. Dosya, tarayıcının <b>İndirilenler</b> klasörüne kaydedilir.', 'Dosyayı bulamazsanız tarayıcıda Ctrl + J\'ye (İndirilenler) basın; dosyanın yanındaki "Klasörde göster"e tıklayın.', '⬇', { indir: MARKET }],
  ['Excel\'de açın', '<b>İndirilenler</b> klasörünü açın ve market-verileri.xlsx dosyasına <b>çift tıklayın</b>. Tablo hazır: <b>A1</b>\'de <b>Kalem</b>, <b>B1</b>\'de <b>Tutar</b> yazıyor; 2–8. satırlarda 7 harcama var (defter, kalem, silgi, dosya, kitap, çanta, cetvel).', 'Excel "Düzenlemeyi Etkinleştir" diye sorarsa etkinleştirin. Excel yoksa ücretsiz LibreOffice Calc da dosyayı açar.', '📗'],
  ['Toplamı bulun', '<b>B9</b> hücresine tıklayın ve <b>=TOPLA(B2:B8)</b> yazıp Enter\'a basın. Ya da B9\'a tıklayıp <b>∑ Otomatik Toplam</b> düğmesine basın, önerilen formül doğruysa <b>Enter</b>\'a basın.', '∑ formülü önerir; Enter\'a basmadan sonuç çıkmaz. Toplamın <b>700</b> olması gerekir. Tutar değişince toplam kendiliğinden güncellenir.', '∑'],
  ['Ortalamayı bulun', '<b>A10</b>\'a <b>Ortalama</b> yazın. <b>B10</b>\'a <b>=ORTALAMA(B2:B8)</b> yazıp Enter\'a basın: her kaleme ortalama ne kadar harcanmış görürsünüz.', 'Sonucun <b>100</b> çıkması gerekir. ORTALAMA, TOPLA gibi hazır bir işlevdir; parantez içine aralık yazılır.', '📊'],
  ['Para biçimi', '<b>B2:B10</b> aralığını seçip <b>₺ (Para birimi)</b> biçimine çevirin.', 'Sütun dar kalırsa ##### çıkar; sütun çizgisine çift tıklayın.', '₺'],
  ['Sıralayın', 'Excel\'de <b>A1:B8</b> aralığını seçin, ardından <b>Veri → Sırala</b>\'yı açın. <b>Verilerimde üst bilgi var</b> seçeneğini işaretleyip sütun olarak <b>Tutar</b>, düzen olarak <b>Büyükten Küçüğe</b> seçin. <b>Tamam</b>\'a basıp en pahalı kalemin en üstte olduğunu görün.', 'İki sütunu birlikte seçince kalem ve tutar aynı satırda kalır. B9 (toplam) ve B10 (ortalama) hücrelerini seçime katmayın.', '↓'],
  ['Başlığı donatın', 'Tablonun üstüne yeni bir satır ekleyin (1. satır numarasına sağ tık → Ekle). <b>A1</b>\'e <b>HAFTALIK HARCAMA</b> yazıp A1 ile B1\'i seçin ve <b>Birleştir ve Ortala</b> ile tek başlık yapın.', 'Başlığı kalın yapmak okunurluğu artırır. Satır eklenince alttaki her şey bir satır aşağı kayar: formüllerin aralıkları kendiliğinden güncellenir.', '🏷'],
  ['Metni sayıya çevirin', 'Tablonun dışındaki <b>F1</b>, <b>F2</b> ve <b>F3</b> hücrelerine sırasıyla <b>100</b>, <b>iki yüz</b> ve <b>300</b> yazın. <b>F4</b>\'e <b>=TOPLA(F1:F3)</b>, <b>F5</b>\'e <b>=F1+F2+F3</b> yazın. <b>TOPLA</b> metin hücresini atlar ve eksik toplam <b>400</b> çıkar. <b>+</b> ile toplama ise <b>#DEĞER!</b> hatası verir. F2\'ye rakamla <b>200</b> yazın. İki sonucun da <b>600</b> olduğunu görün.', '400 de bir sorun işaretidir: toplamda 200 eksiktir.', '⚠'],
  ['Özet Tablo', 'Kategorileri <b>C</b> sütununa yazın: <b>C2</b>\'ye <b>Kategori</b>, <b>C3:C9</b>\'a her harcamanın kategorisini (Kırtasiye, Çanta, Kitap…). <b>A2:C9</b> aralığını fareyle seçin; toplam ve ortalama satırlarını seçmeyin. Sonra <b>Ekle → Özet Tablo → Tamam</b>.', 'Sağdaki listeden <b>Kategori</b> ve <b>Tutar</b> kutularını işaretleyin: her kategorinin toplamı çıkar.', '🧮'],
  ['Yaş hesabı', 'Alttaki <b>＋</b> ile yeni bir sayfa açın. 1. satıra <b>Ad</b>, <b>Doğum tarihi</b>, <b>Yaş</b> yazın; 2. satırdan başlayarak beş hayalî kişinin adını ve doğum tarihini girin (ör. <b>Kişi 1</b>, <b>12.04.1958</b>). <b>E1</b>\'e <b>=BUGÜN()</b>, <b>C2</b>\'ye <b>=ETARİHLİ(B2;$E$1;"Y")</b> yazıp aşağı doldurun.', 'Tarih sağa yaslanmalı; sola yaslandıysa Excel onu yazı sanmıştır. Excel ETARİHLİ\'yi yazarken önermez, harf harf yazın.', '🎂'],
  ['Sayın ve gün ekleyin', 'Aynı sayfada <b>D1</b>\'e <b>Telefon</b> yazıp altına <b>Örnek 1</b>, <b>Örnek 2</b> gibi yer tutucular yazın ve bir hücreyi boş bırakın. Altına <b>=BAĞ_DEĞ_DOLU_SAY(A2:A6)</b> ile kaç kişi olduğunu, <b>=BOŞLUKSAY(D2:D6)</b> ile kaç telefonun eksik olduğunu bulun. Boş bir hücreye <b>=E1+30</b> yazıp 30 gün sonrasının tarihini görün.', 'Kaç kişi yazdıysanız aralığı ona göre değiştirin (ör. 8 kişi için A2:A9).', '🔢'],
  ['Kaydedin', '<b>Dosya → Farklı Kaydet</b> ile <b>Belgeler</b> klasörüne <b>market harcamaları</b> adıyla kaydedin. Kapatıp yeniden açarak toplamın ve ortalamanın durduğunu görün.', 'Ad olarak tarih eklemek dosyayı bulmayı kolaylaştırır. Haftaya yeni bir sayfa sekmesiyle devam edin.', '💾'],
], { progressVersion: 2 });

export const odev12 = odev(12, 'sunu (PowerPoint)', '📙', [
  ['Üç slayt', 'PowerPoint\'i açıp <b>Boş sunu</b>\'ya tıklayın. <b>“Ailem”</b> konulu üç slaytlık bir sunu hazırlayın: kapak, bir aile üyesinin tanıtımı, bir anı. Yeni slayt için <b>Giriş → Yeni Slayt</b>.', 'Slayt başına en çok 3–5 kısa madde yazın.', '📙'],
  ['Yazı ve arka plan', 'Bir başlığın içine tıklayıp <b>Giriş → Ortala</b> ile ortalayın, <b>Giriş → Yazı Tipi Rengi</b> (kırmızı çizgili A) ile rengini değiştirin. Sonra <b>Tasarım → Arka Planı Biçimlendir</b>\'de <b>Düz dolgu</b> ile bir slaydın arka plan rengini değiştirin.', 'Yazı rengi için önce yazıyı seçin. Arka plan bölmesinin altındaki Tümüne Uygula, rengi bütün slaytlara verir.', '🎨'],
  ['Fotoğraf ekleyin', 'Bilgisayarınızdaki bir fotoğrafı slayda ekleyin (<b>Ekle → Resimler → Bu Cihaz</b>). Köşesindeki yuvarlaktan sürükleyerek boyutunu ayarlayın; <b>Resim Biçimi → Kırp</b> ile kenarından biraz kırpın.', 'Kırparken siyah çizgileri içeri sürükleyin, bitince resmin dışına tıklayın.', '🖼'],
  ['Geçiş ve animasyon', '<b>Geçişler</b> sekmesinde bir geçiş seçip <b>Tümüne Uygula</b>\'ya basın. Sonra fotoğrafa tıklayıp <b>Animasyonlar</b> sekmesinden bir giriş efekti verin.', 'Fazla çeşit kullanmayın. Animasyon için önce nesneye tıklamak gerekir; yoksa efektler gri durur.', '✨'],
  ['Slayt numarası ve gösteri', '<b>Ekle → Slayt Numarası</b>\'na tıklayın; pencerede <b>Slayt numarası</b> ve <b>Başlık slaydında gösterme</b>\'yi işaretleyip <b>Tümüne Uygula</b>. Sonra <b>F5</b> ile sunuyu baştan izleyin; <b>Esc</b> ile çıkın.', 'B tuşu ekranı karartır. Dizüstünde F5 için Fn gerekebilir.', '▶'],
  ['Kaydedin, PDF yapın', '<b>Ctrl + S</b> ile <b>Belgeler</b>\'e kaydedin. Sonra <b>Dosya → Dışarı Aktar → PDF/XPS Belgesi Oluştur</b> → <b>PDF/XPS Oluştur</b> → <b>Yayımla</b> ile PDF yapın ve açıp bakın. Bir de <b>Dosya → Farklı Kaydet</b>\'te <b>Kayıt türü: PowerPoint Gösterisi</b> seçip kaydedin; çift tıklayınca doğrudan gösteri açıldığını görün.', 'Düğme adları sizin PowerPoint\'inizde biraz farklıysa ne yazdığını not alın, derste sorun.', '📕'],
  ['Asıl Slayt', '<b>Görünüm → Asıl Slayt</b>\'ı açın; soldaki en üstteki büyük slayda tıklayın. <b>Ekle → Resimler</b> ile köşeye küçük bir resim koyun; alt bilgi kutusuna adınızı yazın. <b>Asıl Görünümü Kapat</b>\'a basın. Adınız slaytlarda görünmüyorsa <b>Ekle → Üst Bilgi ve Alt Bilgi</b>\'de <b>Alt bilgi</b>\'yi işaretleyip <b>Tümüne Uygula</b>.', 'Asıl slayta yazılan alt bilgi, Üst Bilgi ve Alt Bilgi\'de işaretlenmeden görünmez.', '🎨'],
  ['Tablo ya da grafik', 'Bir slayda <b>Ekle → Tablo</b> ile küçük bir tablo (ör. haftalık yürüyüş süreleri) ya da <b>Ekle → Grafik</b> ile sütun grafiği ekleyin.', 'Tabloda Tab sonraki hücreye geçer; son hücrede yeni satır açar. Grafikte açılan küçük Excel penceresine verileri yazın.', '📊'],
  ['Notlar ve prova', 'Slaytların altındaki <b>Notlar</b> kutusuna (görünmüyorsa alttaki durum çubuğunda <b>Notlar</b>\'a tıklayın) ne söyleyeceğinizi yazın. <b>Slayt Gösterisi → Zamanlamaları Prova Et</b> ile sunuyu konuşur gibi geçin; kaç dakika sürdüğünü not alın. Son olarak <b>Dosya → Yazdır</b>\'da <b>Tam Sayfa Slaytlar</b>\'a basıp <b>Dinleyici Notları → 3 Slayt</b>\'ı seçin ve önizlemeye bakın.', 'Yazdırmanız gerekmez. Süreleri kaydetmek istemiyorsanız sorulunca Hayır deyin.', '⏱'],
  ['Birine gösterin', 'Sununuzu bir yakınınıza gösterin ve bir <b>iyi</b>, bir de <b>geliştirilecek</b> yanını sorun. Kâğıda not alın.', 'Eleştiri öğrenmenin en hızlı yoludur.', '👥'],
]);

export const odev13 = odev(13, 'günlük işler: bilgisayarda ve tarayıcıda', '📑', [
  ['Telefondan aktarın', 'Telefonunuzdan <b>bir fotoğrafı</b> bilgisayara aktarın (kabloyla, Dosya aktarımı) ya da WhatsApp Web ile indirin. <b>Resimler</b> klasöründe bulun.', 'Kabloyu taktıktan sonra telefon ekranında “Dosya aktarımı”nı seçin.', '📱'],
  ['PDF\'te arayın', 'Bir PDF (fatura, tahlil) açıp <b>Ctrl + F</b> ile içinde bir kelime arayın.', 'Taranmış PDF\'lerde arama çalışmaz.', '📑'],
  ['PDF\'i yazdırma önizlemesi', 'Aynı PDF için <b>Ctrl + P</b> ile yazdırma penceresini açın; <b>yalnızca 1. sayfayı</b> seçin (yazdırmadan iptal edebilirsiniz).', 'İki yüze yazdırmak kâğıdı yarıya indirir.', '🖨'],
  ['Çerezleri görün', 'Tarayıcının Ayarlar sayfasında <b>Çerezler ve site verileri</b>\'ni bulun; kaç site çerez bırakmış? <b>Üçüncü taraf çerezler</b> engelli mi?', 'Engellemek reklam takibini azaltır; siteler yine çalışır.', '🍪'],
  ['Gizli pencere', '<b>Ctrl + Shift + N</b> (Firefox\'ta <b>Ctrl + Shift + P</b>) ile gizli pencere açıp bir site gezin; pencereyi kapatınca geçmişte görünüp görünmediğine bakın.', 'Gizli pencere sizi internette görünmez yapmaz.', '🕶'],
  ['Fotoğraf küçültün', 'Telefondan aldığınız bir fotoğrafı Paint\'te açın; <b>Yeniden boyutlandır</b> ile yüzde 50 küçültüp <b>Farklı kaydet</b> ile yeni adla kaydedin. İki dosyanın boyutunu (MB) karşılaştırın.', 'Dosya Gezgini\'nde dosyaya sağ tık → Özellikler boyutu gösterir.', '📐'],
  ['Yol tarifi', 'Gerçek bir harita sitesinde evinizden sık gittiğiniz bir yere (hastane, pazar) <b>yol tarifi</b> alın. Sonra <b>Sokak Görünümü</b> ile oranın kapısına bakın.', 'Harita konum izni isterse yalnızca harita sitesine verin.', '🗺'],
  ['WhatsApp Web ve çıkış', 'Dilerseniz <b>web.whatsapp.com</b>\'a girip telefonla karekodu okutun; bir mesaja bakın; <b>mutlaka “Oturumu kapat”</b> yapın.', 'Ortak bilgisayarda bunu atlamayın.', '💬'],
]);

export const odev14 = odev(14, 'e-Devlet, randevu ve internette işlemler', '🏛', [
  ['Adresi kontrol edin', '<b>e-Devlet’ten belge almak</b> dersindeki alıştırma tarayıcısına <b>turkiye.gov.tr</b> yazın. Adres çubuğunu okuyup <b>Giriş Yap</b>’ı seçin ve derste gösterilen örnek hesap kartını kullanın.', 'Ortak bilgisayarda tarayıcı şifreyi kaydetmeyi sorarsa Hayır’ı seçin ve “Beni hatırla” kutusunu boş bırakın.', '🏛'],
  ['Örnek belgeyi indirin', 'Aynı derste <b>ikametgâh</b> hizmetini bulun. Örnek belgeyi oluşturun, <b>Belgeyi indir (PDF)</b>’ye basın ve dosya adını <b>İndirilenler</b>’de bulun. Sınıf uygulamasında öğretmenin hazırladığı <b>egitim-belgesi.pdf</b> dosyasını indirin.', 'Temizleme adımında doğru dosyayı seçebilmek için adını aklınızda tutun.', '📄'],
  ['Örnek barkodu doğrulayın', 'Alıştırma e-Devlet ana sayfasındaki <b>Barkodlu Belge Doğrulama</b> bölümünü açın. Örnek PDF’in altındaki barkodu yazıp <b>Doğrula</b>’ya basın.', 'Sınıfta öğretmenin gösterdiği örnek barkodu eğitim sayfasında deneyin.', '🔎'],
  ['Örnek randevuyu görün', '<b>Hastane randevusu: form doldurmak</b> dersinde formu örnek bilgilerle doldurun ve <b>Randevularım</b>’da oluşturduğunuz alıştırma randevusunu bulun.', 'Sınıf uygulamasında örnek randevu ekranında tarih, saat ve bölümün yerini gösterin.', '🏥'],
  ['Örnek sağlık ekranını inceleyin', '<b>e-Nabız: reçete ve tahlil sonuçlarınıza bakmak</b> dersindeki <b>e-Devlet ile giriş yap</b> düğmesini kullanın. Girişten önce alıştırma tarayıcısının adres çubuğunu kontrol edin, sonra <b>Tahlil sonuçlarım</b>’dan bir örnek açın.', 'Sınıf uygulamasında örnek yönlendirme ekranının adresini okuyup sağlık ekranında sonuç listesini gösterin.', '🩺'],
  ['Örnek hat listesini okuyun', '<b>e-Devlet: SGK, emekli aylığı, kayıtlı hatlar; belediye ve CİMER</b> dersinde <b>Mobil Hat Sorgulama</b> hizmetini açın. Örnek listede tanınmayan bir hat gördüğünüzde kime başvuracağınızı söyleyin.', 'Sınıf uygulamasında öğretmenin verdiği örnek listeyi kullanın.', '📱'],
  ['Örnek kart ayarını bulun', '<b>Sanal kart, IBAN kopyalama ve dekont</b> dersinde Bankam’ın örnek şubesinde <b>Kartlarım</b>’ı açıp <b>İnternet alışverişine açık</b> kutusunu ve <b>Sanal kart oluştur</b> bölümünü bulun. Sınıfta öğretmenin hazırladığı örnek kart ayarları ekranında <b>İnternet alışverişi</b> ve <b>Sanal kart</b> seçeneklerini gösterin.', 'Örnek kartta limitin ne işe yaradığını söyleyin.', '💳'],
  ['Oturumu kapatın', 'Her uygulamayı bitirdiğinizde açtığınız eğitim hesabının <b>Çıkış</b> düğmesine basın. e-Nabız’dan çıktıktan sonra örnek e-Devlet oturumunu da kontrol edin. Sınıftaki eğitim hesabında çıkış yaptıktan sonra <b>Giriş Yap</b> ekranının yeniden geldiğini görün.', 'Sekmeyi kapatmadan önce çıkış yapın.', '🚪'],
  ['Eğitim indirmesini temizleyin', 'PDF’yi kapatın. Belgeyi indirdiğiniz bilgisayarda <b>Dosya Gezgini → İndirilenler</b>’i açın. <b>Yalnızca indirdiğiniz örnek PDF’yi</b> seçip <b>Sil</b>’e basın ve klasörden kalktığını kontrol edin.', 'Dosya Geri Dönüşüm Kutusu’na taşındıysa yalnızca aynı örnek PDF’yi kutuda seçip silin.', '🗑'],
], {
  baslik: 'Örnek bilgilerle deneyin',
  progressVersion: 2,
  giris: 'Benzetim için 14. haftadaki ilgili dersleri kullanın. Her dersten ayrılmadan önce son iki görevdeki çıkış ve indirme temizliği adımlarını uygulayın. Sınıfta çalışıyorsanız öğretmenin hazırladığı eğitim hesabını, örnek ekranları ve <b>egitim-belgesi.pdf</b> dosyasını kullanın. Sınıf malzemeleri yoksa benzetimi seçin. <b>Yalnızca örnek bilgiler kullanın.</b> Gerçek hesap açmayın veya kimlik, şifre, sağlık ve banka bilgisi girmeyin.',
  kisa: 'eğitim hesabıyla alıştırma',
  aciklama: 'Benzetimde veya sınıftaki eğitim ortamında yapılır. Ödev kâğıdı yazdırılabilir.',
});

export const odev15 = odev(15, 'bilgi güvenliği', '🛡', [
  ['Fotoğrafları yedekleyin', 'Bir USB bellek ya da harici disk takın; içinde <b>Yedek</b> klasörü açıp <b>Resimler</b> klasörünüzdeki fotoğrafları oraya <b>kopyalayın</b>. Yedekteki bir fotoğrafı açıp bakın, sonra belleği <b>güvenle çıkarın</b>.', 'Kopyala (Ctrl + C) kullanın, Kes değil: asıllar bilgisayarda kalsın.', '💾'],
  ['Bir belgeyi buluta koyun', 'Kullandığınız bulut depoya (e-posta hesabınızla gelen) önemli bir belgenizi yükleyin. Telefonunuzdan aynı hesaba girip belgenin göründüğüne bakın.', 'Kimlik, banka belgesi gibi şeyleri “herkese açık bağlantı” ile paylaşmayın.', '☁'],
  ['İki adımlı doğrulama', 'E-posta hesabınızın <b>Güvenlik</b> ayarlarında iki adımlı (iki aşamalı) doğrulamayı bulun ve açın. Size verilen <b>yedek kodları</b> bir kâğıda yazıp evde güvenli bir yere koyun.', 'Takılırsanız bir yakınınızla birlikte yapın; kodu telefonda kimseye söylemeyin.', '📱'],
  ['Gizlilik ayarları', 'Kullandığınız sosyal medya hesabında profilinizi <b>“Başkası nasıl görüyor?”</b> gibi bir seçenekle inceleyin. Telefon numaranızı ve doğum tarihinizi yalnızca size görünür yapın; gönderileriniz yalnızca arkadaşlara açık olsun.', 'Ayarlar → Gizlilik bölümüne bakın.', '🔒'],
  ['Arkadaş listesine bakın', 'Arkadaş listenizde aynı kişiden <b>iki hesap</b> var mı, tanımadığınız biri var mı bakın. Şüphelendiğiniz hesabı arkadaşlıktan çıkarın ya da gerçek kişiye telefonla sorun.', 'Yeni açılmış, ortak arkadaşı olmayan hesaplara dikkat.', '🤝'],
  ['Oturum açılan cihazlar', 'E-posta ya da sosyal medya hesabınızın güvenlik sayfasında <b>oturum açık cihazlar</b> listesine bakın. Tanımadığınız bir cihaz varsa oturumunu kapatıp şifrenizi değiştirin.', 'Listede kendi telefonunuz ve bilgisayarınız olmalı.', '💻'],
  ['Ortak Wi-Fi', 'Bir kafede ya da hastanede şifresiz Wi-Fi\'ye bağlanırsanız Windows\'un sorusuna <b>Hayır (Ortak ağ)</b> deyin. O ağda banka ve e-Devlet işlemi yapmayın.', 'Ayarlar → Ağ ve internet → Wi-Fi → ağın özellikleri: Ağ profili türü.', '📶'],
  ['Acil numaraları yazın', 'Bankanızın kartın arkasında yazan numarasını ve acil durumda polis veya jandarmayı aramak için 112’yi telefon rehberinize ve bir kâğıda yazın. Kartınız çalınırsa ilk arayacağınız yer bankanızdır.', 'Bankanın numarasını mesajlardan değil, kartın arkasından ya da bankanın kendi sitesinden alın.', '🆘'],
]);

export const ODEVLER = [odev1, odev2, odev3, odev4, odev5, odev6, odev7, odev8, odev9, odev10, odev11, odev12, odev13, odev14, odev15];
