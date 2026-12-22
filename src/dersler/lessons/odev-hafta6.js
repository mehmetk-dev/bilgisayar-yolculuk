// 6. hafta ödevi ("Dosyalar ve klasörler"): 13 görevlik kapsamlı gerçek bilgisayar uygulaması.
// Koordinatör tarafından src/dersler/lessons/odevler.js içine entegre edilir:
//   export const odev6 = odev(6, 'dosyalar ve klasörler', '📁', ODEV6_GOREVLER, ODEV6_ORTAM);

export const ODEV6_ORTAM = {
  progressVersion: 2,
  baslamadan: '<p>On üç görevi tek oturuşta bitirmeniz gerekmez; iki üç güne bölüp acele etmeden yapabilirsiniz. Windows 11’de bir dosyaya sağ tıkladığınızda menünün en üstünde yazı yerine küçük simgeler (<b>Kes</b>, <b>Kopyala</b>, <b>Yeniden adlandır</b>, <b>Paylaş</b>, <b>Sil</b>) görünür; klasik yazılı menü için en alttaki <b>Diğer seçenekleri göster</b>’e tıklayın. Windows 10 yolları da parantez içinde verilmiştir.</p>',
};

// Görev biçimi: [başlık, anlatım, ipucu, simge]
export const ODEV6_GOREVLER = [
  [
    'Klasör ağacı ve adres çubuğu',
    '<b>Dosya Gezgini</b>’ni açın ve soldan <b>Belgeler</b> klasörüne gidin. Üstteki <b>Yeni → Klasör</b> (ya da boş yere <b>sağ tık → Yeni → Klasör</b>) ile <b>Faturalar</b> adında bir klasör oluşturun. <b>Faturalar</b>’a çift tıklayıp içine girin ve burada da <b>2026</b> klasörünü oluşturun. <b>2026</b>’nın içine girip üstteki <b>adres çubuğunda</b> yolu okuyun (<b>Belgeler › Faturalar › 2026</b>), ardından adres çubuğundaki <b>Belgeler</b> yazısına tek tıklayarak tek seferde üst klasöre çıkın.',
    'Adres çubuğunda <b>OneDrive › Belgeler</b> yazıyorsa endişelenmeyin; bu bir hata değil, Belgeler klasörünüzün internetteki OneDrive hesabına yedeklendiğini gösterir. Dosyaların yanındaki <b>yeşil tik (✔)</b> dosyanın bilgisayarda olduğunu, <b>bulut simgesi (☁)</b> ise yalnızca internette durduğunu (açmak için internet gerektiğini) anlatır. OneDrive’dan sildiğiniz dosya başka cihazlarınızda da silinir.',
    '🗂',
  ],
  [
    'Randevu notunu kopyalayın ve aynı ad uyarısı',
    '<b>Dosya Gezgini → Belgeler</b> içinde <b>Randevu notu</b> dosyasını seçip <b>Ctrl + C</b>’ye basın. <b>Masaüstü → Ödevlerim</b> klasörünü açıp <b>Ctrl + V</b> ile yapıştırın. Önce buradaki kopyayı, ardından <b>Belgeler</b>’deki asıl dosyayı çift tıklayıp açarak ikisinde de <b>Randevu saati 10.00</b> yazdığını ve dosyanın iki konumda da durduğunu doğrulayın.<br>Şimdi aynı ad uyarısını görün: <b>Ödevlerim</b> klasöründeyken bir kez daha <b>Ctrl + V</b>’ye basın. Çıkan uyarı penceresindeki seçenekleri okuyun: <b>Hedefteki dosyayı değiştir</b> eski dosyayı siler; <b>İki dosyayı da tut</b> (ya da <b>Her iki dosya için bilgileri karşılaştır</b>; sürüme göre ifade biraz değişebilir) yeni dosyanın adına <b>(2)</b> ekleyerek ikisini de korur. Emin olmadığınızda hep iki dosyayı da tutan seçeneği ya da <b>Bu dosyayı atla</b>’yı seçin.',
    'Not yoksa Not Defteri’nde <b>Randevu saati 10.00</b> yazıp <b>Ctrl + S</b> ile <b>Belgeler</b>’e <b>Randevu notu</b> adıyla kaydedin. <b>Ödevlerim</b> yoksa masaüstünün boş yerine <b>sağ tık → Yeni → Klasör</b> deyip <b>Ödevlerim</b> adını verin. Pano boşaldıysa <b>Belgeler</b>’den yeniden <b>Ctrl + C</b> yapıp <b>Ödevlerim</b>’de <b>Ctrl + V</b>’ye basın.',
    '📄',
  ],
  [
    'Yeniden adlandırın (F2 ve sağ tık)',
    'Açık notları kapatın. <b>Masaüstü → Ödevlerim</b> içindeki <b>Randevu notu</b> kopyasına bir kez tıklayıp <b>F2</b> tuşuna basın (ya da dosyaya sağ tıklayın: Windows 11’de menünün en üstündeki simge sırasından <b>Yeniden adlandır</b> simgesine tıklayın; eski yazılı menü için <b>Diğer seçenekleri göster</b> ya da <b>Shift + F10</b>; Windows 10’da doğrudan <b>sağ tık → Yeniden adlandır</b>). Adını <b>Randevu notu - çalışma kopyası</b> yapıp <b>Enter</b>’a basın. <b>.txt</b> uzantısı görünüyorsa ona dokunmadan bırakın.',
    'Windows 11 sağ tık menüsünün üstündeki yazısız simgeler soldan sağa <b>Kes</b>, <b>Kopyala</b>, <b>Yeniden adlandır</b>, <b>Paylaş</b> ve <b>Sil</b>’dir; fareyi üzerinde bekletirseniz adı çıkar. Dosya adlarında <b>\\ / : * ? " &lt; &gt; |</b> işaretleri kullanılamaz; harf, rakam, boşluk ve tire (-) güvenle kullanılır.',
    '✏',
  ],
  [
    'Uzantıları açın ve Birlikte aç',
    'Dosya Gezgini’nin üst çubuğunda <b>Görüntüle → Göster → Dosya adı uzantıları</b> seçeneğini işaretleyin (Windows 10’da: <b>Görünüm</b> sekmesi → <b>Dosya adı uzantıları</b>). Klasörlerinizdeki dosyaların sonundaki <b>.txt</b>, <b>.jpg</b>, <b>.png</b>, <b>.pdf</b> uzantılarını okuyun.<br>Ardından bir fotoğraf ya da PDF dosyasına <b>sağ tık → Birlikte aç</b> menüsüne gelip (Windows 11’de görünmezse <b>Diğer seçenekleri göster</b>) o dosyayı açabilecek programların listesini inceleyin; örneğin bir <b>.jpg</b> fotoğrafı <b>Birlikte aç → Paint</b> ile açıp kapatabilirsiniz.',
    'Uzantılar görünür olduğunda <b>fatura.pdf.exe</b> gibi sahte dosya hilelerini en sondaki <b>.exe</b>’den hemen fark edersiniz. <b>Birlikte aç</b> penceresinde <b>Yalnızca bir kez</b> o anlık açar; <b>Her zaman</b> kutusu/düğmesi ise varsayılan programı değiştirir. Dosyanın sonuna elle yeni uzantı yazmak biçimini değiştirmez; biçim değiştirmek için programın içinden <b>Farklı kaydet</b> kullanılır.',
    '🏷',
  ],
  [
    'Masaüstü düzeni ve kısayol oku',
    'Masaüstünüzde dağınık duran 1–2 deneme dosyanız varsa onları fareyle sürükleyip <b>Ödevlerim</b> klasörüne toparlayın (masaüstü zaten düzenliyse doğrudan sonraki adıma geçin).<br>Şimdi kısayolu tanıyın: <b>Belgeler</b>’deki <b>Faturalar</b> klasörüne sağ tıklayın ve masaüstüne kısayol oluşturun — Windows 11’de <b>sağ tık → Diğer seçenekleri göster → Gönder → Masaüstü (kısayol oluştur)</b>, Windows 10’da doğrudan <b>sağ tık → Gönder → Masaüstü (kısayol oluştur)</b>. Masaüstünde oluşan simgenin sol alt köşesindeki <b>küçük kıvrık ok</b> işaretini görün. Bu kısayolu seçip <b>Delete</b> ile silin, sonra <b>Belgeler</b>’e dönüp asıl <b>Faturalar</b> klasörünün hâlâ yerinde durduğunu doğrulayın.',
    'Sol alt köşesinde küçük ok olan simge yalnızca <b>kısayoldur</b>; kısayolu silmek asıl klasörü ya da programı silmez. Bir gün masaüstündeki bütün simgeler birden kaybolursa paniklemeyin: boş yere <b>sağ tık → Görünüm → Masaüstü simgelerini göster</b>’e tıklayın.',
    '🔗',
  ],
  [
    'Silin ve Geri Dönüşüm Kutusu’ndan kurtarın',
    '<b>Masaüstü → Ödevlerim</b> içindeki <b>Randevu notu - çalışma kopyası</b> dosyasını seçip <b>Delete</b> tuşuyla (ya da Windows 11’de <b>sağ tık → çöp kutusu (Sil)</b> simgesi, Windows 10’da <b>sağ tık → Sil</b>) silin. Masaüstündeki <b>Geri Dönüşüm Kutusu</b>’na çift tıklayıp açın, sildiğiniz dosyayı bulun ve <b>sağ tık → Geri yükle</b> (ya da üstteki <b>Seçili öğeleri geri yükle</b>) deyin. <b>Ödevlerim</b> klasörüne dönüp dosyanın eski yerine geldiğini kontrol edin.',
    'Geri Dönüşüm Kutusu’nu <b>boşaltırsanız</b> içindekiler kalıcı olarak silinir; boşaltmadan önce içine mutlaka göz atın. Ayrıca <b>USB bellekten</b> silinen dosyalar Geri Dönüşüm Kutusu’na gitmez, doğrudan silinir.',
    '🗑',
  ],
  [
    'Çoklu seçim: Ctrl, Shift ve kutu çizme',
    '<b>Resimler</b> (ya da içinde en az 4–5 dosya bulunan bir) klasörü açın. İlk dosyaya normal tıklayın, sonra <b>Ctrl</b> tuşunu <b>basılı tutarak</b> aralıklı iki dosyaya daha tek tek tıklayın; üçü birden seçili kalsın. Seçimi bozmadan <b>Ctrl + C</b> ile kopyalayın, aynı yerde <b>Seçtiklerim</b> adlı yeni bir klasör açıp içine <b>Ctrl + V</b> ile topluca yapıştırın.<br>Ardından boş bir yere tıklayıp seçimi kaldırın. Bu kez bir dosyaya normal tıklayıp <b>Shift</b> tuşunu basılı tutarak birkaç sıra ilerideki dosyaya tıklayın (aradakilerin hepsi seçilir). Son olarak dosyaların yanındaki boş bir yerden sol tuşla sürükleyip <b>mavi seçim kutusu</b> çizmeyi deneyin.',
    '<b>Ctrl</b> ile yanlış bir dosyayı seçtiyseniz <b>Ctrl</b> basılıyken ona bir kez daha tıklayarak seçimden çıkarabilirsiniz. Tuşa basılı tutmak zor geliyorsa <b>Görüntüle → Göster → Öğe onay kutuları</b> (Windows 10: <b>Görünüm → Öğe onay kutuları</b>) ile her dosyanın köşesinde kutucuk açıp tek tek işaretleyebilirsiniz.',
    '🖱',
  ],
  [
    'Görünüm değiştirme ve Fotoğraflar',
    '<b>Resimler</b> klasöründe üstteki <b>Görüntüle</b> menüsünden (Windows 10: <b>Görünüm</b> sekmesi) önce <b>Büyük simgeler</b>, sonra <b>Ayrıntılar</b> görünümüne geçin. <b>Ayrıntılar</b> görünümünde <b>Değiştirme tarihi</b> ve <b>Boyut</b> sütun başlıklarına tıklayarak dosyaların tarihe ve boyuta göre nasıl sıralandığını görün.<br>Sonra bir fotoğrafa çift tıklayarak <b>Fotoğraflar</b> uygulamasında açın. Üstteki araç çubuğundan <b>döndürme</b> ve <b>yakınlaştırma / uzaklaştırma (+ / −)</b> düğmelerini deneyin; döndürdüğünüz fotoğrafı eski yönüne getirip pencereyi kapatın.',
    '<b>Ayrıntılar</b> görünümünde <b>Boyut</b>’a göre sıralamak, disk dolduğunda en çok yer kaplayan büyük videoları bulmanın en kolay yoludur (KB &lt; MB &lt; GB). Fotoğraflar arasında gezinmek için klavyedeki sol ve sağ ok tuşlarını da kullanabilirsiniz.',
    '🖼',
  ],
  [
    'Resim türleri: PNG ve JPG karşılaştırması',
    '<b>Paint</b>’i açın ve fırça ya da kalemle basit bir çizim (örneğin bir çiçek ya da yıldız) yapın. <b>Dosya → Farklı kaydet</b> ile önce <b>PNG resmi</b> seçerek <b>Resimler</b> klasörüne <b>cizim.png</b> adıyla, ardından aynı çizimi yeniden <b>Dosya → Farklı kaydet → JPEG resmi</b> seçerek <b>cizim.jpg</b> adıyla kaydedin. <b>Dosya Gezgini → Resimler</b> klasörüne <b>Ayrıntılar</b> görünümünde bakıp iki dosyanın <b>Tür</b> ve <b>Boyut</b> sütunlarını karşılaştırın.<br>İsterseniz tarayıcınızda güvendiğiniz bir sitede (örneğin bir belediye ya da müze sitesi) beğendiğiniz bir fotoğrafa <b>sağ tık → Resmi farklı kaydet…</b> diyerek doğrudan <b>Resimler</b> klasörüne anlaşılır bir adla (örneğin <b>çiçek fotoğrafı</b>) kaydetmeyi de deneyin.',
    'Çizim, yazı ve ekran alıntıları için <b>PNG</b> kenarları net tutar; çok renkli fotoğraflar için <b>JPG (JPEG)</b> daha küçük boyutlu olduğu için tercih edilir. Web’den indirdiğiniz bir resmi bulamazsanız tarayıcıda <b>Ctrl + J</b> (İndirilenler) tuşlarına basıp dosyanın yanındaki <b>Klasörde göster</b> simgesine tıklayın.',
    '🎨',
  ],
  [
    'İlk web sayfanız (.html) ve sayfa kaynağı',
    '<b>Not Defteri</b>’ni açın ve şu iki satırı yazın: ilk satıra <code>&lt;h1&gt;Merhaba&lt;/h1&gt;</code>, alt satıra <code>&lt;p&gt;İlk sayfam&lt;/p&gt;</code>. <b>Dosya → Farklı kaydet</b> penceresinde soldan <b>Belgeler</b> klasörünü seçin, alttaki <b>Kayıt türü</b> kutusunu <b>Tüm dosyalar (*.*)</b> yapın ve <b>Dosya adı</b> kutusuna <b>deneme.html</b> yazıp <b>Kaydet</b>’e basın.<br><b>Dosya Gezgini → Belgeler</b> içinde <b>deneme.html</b> dosyasına <b>çift tıklayın</b>: tarayıcınız açılır, büyük <b>Merhaba</b> başlığını ve altındaki paragrafı gösterir. Sayfa açıkken <b>Ctrl + U</b> tuşlarına basın (ya da sayfanın boş yerine <b>sağ tık → Sayfa kaynağını görüntüle</b>) ve sayfanın arkasındaki HTML kodunu inceleyin.',
    '<b>Kayıt türü</b>’nü “Tüm dosyalar” yapmayı unutursanız Not Defteri dosyayı <b>deneme.html.txt</b> olarak kaydeder; 4. görevde açtığınız uzantılardan bunu hemen görüp <b>F2</b> ile sondaki <b>.txt</b>’yi silebilirsiniz. İsterseniz Not Defteri’nde <b>Merhaba</b>’nın yanına adınızı ekleyip <b>Ctrl + S</b> ile kaydedin, ardından tarayıcıda <b>F5</b> (Yenile) ile değişimi görün.',
    '🌐',
  ],
  [
    'Arama ve Son kullanılanlar ile bulun',
    'Dosya Gezgini’nde soldan <b>Bu bilgisayar</b>’a (ya da <b>Belgeler</b>’e) tıklayın. Sağ üstteki <b>Ara</b> kutusuna bugün oluşturduğunuz bir dosyanın adından bir kelime (örneğin <b>Randevu</b>) ya da bir dosya türü (örneğin <b>.pdf</b>) yazıp <b>Enter</b>’a basın; alt klasörlerin içindeki dosyaların da bulunduğunu görün.<br>Ardından soldaki listenin en üstündeki <b>Giriş</b> sayfasına (Windows 10’da <b>Hızlı erişim</b>) geçin. Alttaki <b>Son kullanılanlar</b> listesinde yakın zamanda açtığınız bir dosyaya <b>sağ tık → Dosya konumunu aç</b> (Windows 11’de görünmezse <b>Diğer seçenekleri göster</b>) deyin ve dosyanın hangi klasörde durduğunu adres çubuğundan okuyun.',
    'Dosyanın adını bile hatırlamıyorsanız <b>Belgeler</b> ya da <b>İndirilenler</b>’de <b>Sırala → Değiştirme tarihi</b> (Windows 10: <b>Değiştirme tarihi</b> sütun başlığı) ile en son kaydettiğiniz dosyaları en üste getirebilirsiniz. İnternetten indirdiğiniz dosyalar kendiliğinden genellikle <b>İndirilenler</b>’e kaydolur.',
    '🕵️',
  ],
  [
    'ZIP sıkıştırma ve Tümünü Ayıkla',
    '<b>Belgeler → Faturalar</b> (ya da <b>Masaüstü → Ödevlerim</b>) klasörüne sağ tıklayıp sıkıştırın: Windows 11’de <b>sağ tık → ZIP dosyasına sıkıştır</b> (sürüme göre <b>Sıkıştır → ZIP dosyası</b> ya da <b>Diğer seçenekleri göster → Gönder → Sıkıştırılmış (zip’li) klasör</b>), Windows 10’da <b>sağ tık → Gönder → Sıkıştırılmış (zip’li) klasör</b>. Sonu <b>.zip</b> ile biten paketin oluştuğunu ve asıl klasörün de yerinde durduğunu görün.<br>Şimdi oluşan <b>.zip</b> dosyasına sağ tıklayıp <b>Tümünü ayıkla…</b> deyin (ya da dosyayı seçip üstteki <b>Tümünü ayıkla</b> düğmesine basın) ve açılan pencerede <b>Ayıkla</b>’ya tıklayın. Çıkarılan normal klasörün <b>.zip</b> dosyasının yanında oluştuğunu kontrol edin.',
    'Bir <b>.zip</b> paketinin içine çift tıklayıp girerek oradaki belgeyi <b>doğrudan açıp düzenlemeyin</b>; değişiklikleriniz geçici klasörde kaybolabilir. Önce mutlaka <b>Tümünü ayıkla</b> ile normal klasöre çıkarın, dosyayı oradan açın. E-postaya klasör eklenemez ama <b>.zip</b> paketi eklenebilir.',
    '🗜',
  ],
  [
    'USB bellekten kopyalayın ve güvenle çıkarın',
    'Varsa bir <b>USB bellek</b> (flaş bellek) takın ve Dosya Gezgini’nde soldan açın. İçindeki bir dosyayı <b>doğrudan USB üzerinde açıp düzenlemeyin</b>; önce <b>Ctrl + C</b> ile kopyalayıp <b>Belgeler</b> klasörünüze <b>Ctrl + V</b> ile yapıştırın ve gerekirse oradan açın.<br>Kopyalama çubuğu tamamen bittikten sonra belleği hemen çekmeyin: görev çubuğunun sağ altındaki <b>^</b> (gizli simgeler) okuna tıklayıp küçük USB simgesinden <b>Güvenle kaldır / Çıkar</b>’ı seçin (ya da Dosya Gezgini’nde USB sürücüsüne <b>sağ tık → Çıkar</b>). “Artık çıkarılabilir” uyarısını görünce belleği çıkarın.',
    'USB’deki bir dosyayı doğrudan açıp düzenlerseniz bellek çekildiğinde çalışmanız bozulabilir ya da kaybolabilir. Şu an elinizde USB bellek yoksa bu görevi bellek bulduğunuzda deneyin. USB’yi takınca “Kullanmadan önce biçimlendirmeniz gerekiyor” uyarısı çıkarsa <b>Biçimlendir</b>’e basmayın; içindeki her şey silinir.',
    '💾',
  ],
];
