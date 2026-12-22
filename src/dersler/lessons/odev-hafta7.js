// 7. hafta (Paint, Ekran Alıntısı ve Ayarlar) ödev tanımı: haftadaki 15 dersin tamamını
// gerçek bilgisayarda uygulatan 14 görev. odevler.js tarafından içe aktarılır.
// Biçim: [başlık, anlatım, ipucu, simge]

export const ODEV7_GOREVLER = [
  [
    'Paint ile tebrik kartı hazırlayın',
    '<b>Paint</b>’i açın (Başlat’a <b>Paint</b> yazıp açabilirsiniz). <b>Dolgu</b> (boya kovası) aracıyla boş tuvale açık bir arka plan rengi verin. <b>Şekiller</b> bölümünden bir <b>Oval</b> (balon ya da güneş) veya <b>Dikdörtgen</b> (pasta ya da ev) çizip içini boyayın. <b>Metin (A)</b> aracıyla kartın üzerine kısa bir mesaj yazın (örneğin <b>İyi ki doğdun!</b>). Hata yaparsanız <b>Ctrl + Z</b> ile geri alın. Bitince <b>Ctrl + S</b> ile <b>Resimler</b> klasörüne <b>tebrik-karti.png</b> adıyla kaydedin.',
    'Şeklin çizgisinde küçük bir açıklık kalırsa Dolgu bütün sayfayı boyar; hemen Ctrl + Z ile geri alın. İsterseniz Resimler klasöründe kaydettiğiniz resme sağ tıklayıp (Windows 11’de gerekirse Diğer seçenekleri göster →) Masaüstü arka planı olarak ayarla seçeneğini inceleyebilirsiniz.',
    '🎨',
  ],
  [
    'Ekran Alıntısı ile bölge yakalayın',
    'Klavyede <b>⊞ Windows + Shift + S</b> tuşlarına birlikte basın (ya da Başlat’ta <b>Ekran Alıntısı Aracı</b> yazıp <b>＋ Yeni</b>’ye tıklayın). Ekran karardığında farenin sol tuşunu basılı tutup çapraz sürükleyerek ekranın yalnızca küçük bir bölümünü seçin. Ardından <b>Paint</b>’i açıp <b>Ctrl + V</b> ile görüntüyü yapıştırın; isterseniz kırmızı <b>Oval</b> ile bir yeri işaretleyip <b>Ctrl + S</b> ile <b>Resimler</b> klasörüne kaydedin ve yeniden açarak kontrol edin. <b>Güvenlik kuralı:</b> Ekranda şifre, kart numarası, T.C. kimlik bilgisi ya da kişisel e-posta görünüyorsa o görüntüyü kesinlikle paylaşmayın.',
    '⊞ Windows + Shift + S ile alınan görüntü panoya kopyalanır; Paint’e, e-postaya ya da WhatsApp Web’e Ctrl + V ile doğrudan yapıştırılır. Tüm ekranı almak için PrtSc tuşu da kullanılır. Yardım isterken resmin yanına ne yaparken hata aldığınızı tek cümleyle yazın.',
    '✂',
  ],
  [
    'Ses ve ekran parlaklığını ayarlayın',
    'Sağ alttaki <b>🔊 hoparlör simgesinden</b> ses düzeyini değiştirip kısa bir ses ya da video açarak deneyin; sesi kapatıp (sessiz 🔇) yeniden eski düzeyine getirin. Ardından <b>⊞ Windows + I</b> (ya da Başlat → <b>⚙ Ayarlar</b>) ile <b>Ayarlar → Sistem → Ekran</b> sayfasını açın. Dizüstü bilgisayardaysanız <b>Parlaklık</b> çubuğunu gözünüzü yormayan rahat bir düzeye (örneğin %60–80) ayarlayın. <b>Masaüstü bilgisayar notu:</b> Harici monitörlerde Ayarlar’da parlaklık çubuğu çıkmaz; bu normaldir — parlaklığı monitörün alt ya da yan kenarındaki kendi düğmelerinden ayarlarsınız.',
    'Hoparlör simgesinde çarpı (✕) ya da çizgi varsa ses tamamen kapalıdır. Dizüstü bilgisayarda klavyedeki güneş (☀) tuşları da (çoğu zaman Fn tuşuyla birlikte) parlaklığı hızlıca değiştirir.',
    '🔊',
  ],
  [
    'Wi-Fi veya kablolu ağı kontrol edin',
    'Sağ alttaki <b>ağ simgesine</b> tıklayın. Kablosuz bağlıysanız <b>📶 Wi-Fi</b> simgesinden bağlı olduğunuz ev ya da kurs ağının adını okuyup kâğıda yazın (şifreyi kesinlikle yazmayın). <b>Masaüstü bilgisayar notu:</b> Bilgisayarınız modeme kabloyla bağlıysa Wi-Fi anahtarı görünmeyebilir ve sağ altta Wi-Fi yerine <b>kablo / bilgisayar simgesi</b> (Ethernet) çıkar; internet çalışıyorsa sorun yoktur. <b>Güvenlik kuralı:</b> Kafe, hastane gibi yerlerdeki ortak ya da şifresiz ağlarda <b>bankacılık, e-Devlet ve alışveriş</b> işlemi yapmayın.',
    'Sağ altta ✈ (uçak modu) simgesi görünüyorsa Wi-Fi ve Bluetooth birlikte kapanmıştır; hızlı ayarlardan ya da Ayarlar → Ağ ve internet içinden Uçak modu’nu kapatın. Ev Wi-Fi şifresi genelde modemin altındaki etikette yazar.',
    '📶',
  ],
  [
    'Saat, tarih ve saat dilimini kontrol edin',
    'Sağ alttaki <b>saat ve tarihe</b> tıklayıp takvimde bugünün tarihinin ve saatin doğru göründüğünü kontrol edin. Ardından <b>Ayarlar → Saat ve dil → Tarih ve saat</b> sayfasını açın (sağ alttaki saate <b>sağ tık → Tarih ve saati ayarla</b> ile de doğrudan gidebilirsiniz). <b>Saati otomatik olarak ayarla</b> anahtarının <b>Açık</b> ve <b>Saat dilimi</b> seçeneğinin <b>(UTC+03:00) İstanbul</b> olduğunu doğrulayın.',
    'Bilgisayarın tarih ve saati çok yanlışsa güvenli internet siteleri “Bağlantınız gizli değil” uyarısıyla açılmayabilir; böyle bir hata görürseniz önce saate ve tarihe bakın. Bilgisayarı her kapatıp açtığınızda saat sıfırlanıyorsa anakarttaki küçük düğme pili bitmiş olabilir.',
    '🕒',
  ],
  [
    'Fare hızı ve çift tıklama hızını inceleyin',
    '<b>Ayarlar → Bluetooth ve cihazlar → Fare</b> sayfasını açın (Windows 10’da: <b>Ayarlar → Aygıtlar → Fare</b>) ve <b>Fare işaretçisi hızı</b> ile <b>Birincil fare düğmesi</b> seçeneklerini görün. Gerçek Windows’ta <b>Çift tıklama hızı</b> bu ilk sayfada değildir: sayfanın en altındaki <b>Ek fare ayarları</b> bağlantısına tıklayın (Windows 10’da <b>Ek fare seçenekleri</b>). Açılan <b>Fare Özellikleri</b> penceresindeki <b>Düğmeler</b> sekmesinden gerçek <b>Çift tıklama hızı</b> çubuğunu ve yanındaki klasör deneme kutusunu inceleyin (ortak bilgisayardaysanız ayarları değiştirmeden <b>İptal</b> ile kapatın).',
    'Çift tıklama zor geliyorsa bir simgeye tek tıklayıp klavyeden Enter’a basmak da aynı işi yapar. İmleci ekranda rahat görmek için Ayarlar → Erişilebilirlik → Fare işaretçisi ve dokunma (Windows 10: Erişim Kolaylığı → Fare işaretçisi) bölümünden boyutu ve rengi değiştirebilirsiniz.',
    '🖱',
  ],
  [
    'Metin boyutu ve Büyüteç’i deneyin',
    '<b>Ayarlar → Erişilebilirlik → Metin boyutu</b> sayfasını açın (Windows 10’da: <b>Ayarlar → Erişim Kolaylığı → Ekran</b>). Çubuğu biraz sağa çekerek örnek yazının nasıl büyüdüğünü inceleyin (ortak bilgisayarda uyguladıysanız sonra yeniden %100’e getirin). Ardından klavyede <b>⊞ Windows + Artı (+)</b> tuşlarına basarak <b>Büyüteç</b>’i açın, fareyi ekranda gezdirip görüntünün sizi izlediğini görün ve <b>⊞ Windows + Esc</b> tuşlarıyla kapatın.',
    'Yalnızca tek bir internet sayfası ya da Not Defteri penceresindeki yazıyı büyütmek için Ctrl tuşunu basılı tutup fare tekerleğini ileri çevirin (veya Ctrl + Artı); eski boyutuna dönmek için Ctrl + 0 tuşlarına basın.',
    '🔍',
  ],
  [
    'Ekran Klavyesi ile fareyle yazın',
    'Klavyede bir tuş takıldığında ya da bozulduğunda kullanmak üzere <b>Başlat</b>’ta <b>Ekran Klavyesi</b> yazıp açın (Ayarlar → Erişilebilirlik → Klavye; Windows 10’da <b>Erişim Kolaylığı → Klavye</b> altından da açılır). Ardından <b>Not Defteri</b>’ni açıp beyaz yazı alanına bir kez tıklayın ve fiziksel klavyeye dokunmadan, yalnızca <b>Ekran Klavyesi’nin tuşlarına fareyle tıklayarak</b> birkaç kelime yazın. Deneme bitince sağ üstteki <b>✕</b> ile kapatın.',
    'Büyük harf yazmak için önce Shift tuşuna, sonra harfe tıklayın; yanlış harfi ⌫ (Backspace) ile silin. Tuşlara basmadan önce yazacağınız kutunun içine bir kez tıklamayı unutmayın.',
    '⌨',
  ],
  [
    'Sesle yazmayı (Windows + H) deneyin',
    '<b>Not Defteri</b>’ni açıp beyaz yazı alanına bir kez tıklayın. Klavyede <b>⊞ Windows + H</b> tuşlarına birlikte basın. Bilgisayarınızda mikrofon varsa yavaş ve net biçimde kısa bir cümle söyleyin (örneğin <i>“Bugün bilgisayar dersi yapıyorum.”</i>), sonra mikrofon simgesine ya da yeniden <b>⊞ Windows + H</b>’ye basarak durdurun. Yanlış anlaşılan bir kelime olursa klavyeyle düzeltin. <b>Gizlilik kuralı:</b> Şifre, kart numarası ve T.C. kimlik bilgilerini asla konuşarak yazdırmayın.',
    'İlk denemede Windows mikrofon izni isterse izin verin; ses tanıma için internet bağlantısı gerekebilir. Masaüstü bilgisayarda mikrofon takılı değilse uyarı çıkması normaldir — aynı özelliği akıllı telefonunuzun klavyesindeki mikrofon simgesinde de deneyebilirsiniz.',
    '🎤',
  ],
  [
    'Temalar, Koyu mod ve arka planı deneyin',
    '<b>Ayarlar → Kişiselleştirme</b> sayfasını açın (masaüstünün boş yerine <b>sağ tık → Kişiselleştir</b> de olur). <b>Renkler</b> bölümünden <b>Koyu</b> ve <b>Açık</b> modu (ya da <b>Temalar</b> bölümünden hazır temaları) ve <b>Arka plan</b> seçeneklerini deneyerek görünümün nasıl değiştiğine bakın. <b>Ortak bilgisayar notu:</b> Kurs ya da ortak bir bilgisayardaysanız denemenin sonunda ayarları mutlaka <b>eski hâline</b> döndürün.',
    'Koyu mod akşamları gözü daha az yorar. Windows 11’de Kişiselleştirme → Görev çubuğu altından simgeleri sola hizalayabilirsiniz (Windows 10’da Başlat zaten sol alttadır). Yeni tema ya da uygulama indirecekseniz yalnızca Microsoft Store (Mağaza) kullanın; yüklemeden önce yayımcıya, puana ve istenen izinlere bakın.',
    '🌗',
  ],
  [
    'Bluetooth ayarlarını inceleyin',
    '<b>Ayarlar → Bluetooth ve cihazlar</b> sayfasını açın (Windows 10’da: <b>Ayarlar → Aygıtlar → Bluetooth ve diğer cihazlar</b>). <b>Bluetooth</b> anahtarının açık mı kapalı mı olduğunu ve aşağıda daha önce <b>eşleştirilmiş cihazlar</b> (kablosuz kulaklık, hoparlör, fare) bulunup bulunmadığını kontrol edin. Kendinize ait olmayan, tanımadığınız cihazlara kesinlikle bağlanmayın; Bluetooth’u kullanmadığınızda <b>Kapalı</b> tutun.',
    'Birçok masaüstü bilgisayarda yerleşik Bluetooth donanımı bulunmaz; sayfada Bluetooth anahtarı yoksa bilgisayarınızda Bluetooth adaptörü yok demektir, bu normaldir. Sağ alttaki hızlı ayarlar panelinden de Bluetooth’u tek tıkla açıp kapatabilirsiniz.',
    '🎧',
  ],
  [
    'Ekranı kilitleyin ve PIN güvenliğini inceleyin',
    'Yerinizden kısa süreliğine kalkarken bilgisayarı korumak için <b>⊞ Windows + L</b> tuşlarına basın (ya da <b>Başlat → hesap adınız → Kilitle</b>). Kilit ekranı gelince mevcut şifreniz ya da PIN’inizle tekrar oturum açın ve açık pencerelerinizin bozulmadan durduğunu görün. Ardından <b>Ayarlar → Hesaplar → Oturum açma seçenekleri</b> sayfasını inceleyin. <b>Önemli uyarı:</b> Ortak ya da kurs bilgisayarında <b>mevcut şifre ve PIN’i kesinlikle değiştirmeyin</b>! Kendi bilgisayarınızda PIN belirlerken 1234 gibi kolay sayılar seçmeyin; PIN’i unutursanız giriş ekranındaki <b>PIN’imi unuttum</b> bağlantısıyla sıfırlayabilmek için Microsoft hesabınızın <b>kurtarma e-posta adresi ve telefon numarasını güncel</b> tutun.',
    'İnternetsiz (yerel) hesapta unutulan şifreyi kurtarmak zordur; şifrenizi monitör kenarına değil, evde güvenli bir deftere not edin. Bilgisayarı başka aile bireyleri de kullanıyorsa Ayarlar → Hesaplar altından ayrı kullanıcı hesabı açmak en güvenlisidir.',
    '🔐',
  ],
  [
    'Denetim Masası’nı açıp inceleyin',
    '<b>Başlat</b>’ta <b>Denetim Masası</b> yazıp açın. Sağ üstteki <b>Görüntüleme ölçütü</b> bölümünden <b>Kategori</b> ve <b>Büyük simgeler</b> görünümleri arasında geçiş yapıp öğelerin nasıl dizildiğini inceleyin. Sağ üstteki arama kutusuna <b>fare</b> ya da <b>program</b> yazarak sonuçları görün; <b>Programlar ve Özellikler</b> ile <b>Sistem</b> bölümlerinin yerini inceleyip <b>hiçbir ayarı bozmadan ve hiçbir programı kaldırmadan</b> pencereyi kapatın.',
    'Yeni Windows sürümlerinde çoğu ayar modern ⚙ Ayarlar uygulamasına taşınmıştır; Denetim Masası’ndaki bazı öğeler tıklayınca sizi doğrudan Ayarlar’a götürür. İkisi birbirini tamamlar.',
    '🎛',
  ],
  [
    'Disk Temizleme, Geri Yükleme ve güncelleme kuralı',
    '<b>Başlat</b>’ta <b>Disk Temizleme</b> yazıp açın (sürücü sorarsa <b>C:</b> seçin); <b>Geçici dosyalar</b> ve <b>Geri Dönüşüm Kutusu</b> satırlarının ne kadar yer kapladığına bakıp silme yapmak istemiyorsanız <b>İptal</b> ile çıkın. Ardından Başlat’ta <b>geri yükleme noktası oluştur</b> yazıp açın; <b>Sistem Koruması</b> sekmesinde <b>C:</b> sürücüsü için korumanın açık olup olmadığını kontrol edip kapatın (Sistem Geri Yükleme programları ve ayarları eski bir güne döndürür, belgelerinize dokunmaz). Son olarak <b>Ayarlar → Windows Update</b> (Windows 10’da: <b>Ayarlar → Güncelleştirme ve Güvenlik → Windows Update</b>) sayfasına bakın. <b>Altın kural:</b> Kapatırken <b>“Güncelleştir ve kapat”</b> çıkması normaldir; <b>“Güncelleştirmeler yapılıyor (%37)… Bilgisayarınızı kapatmayın”</b> ekranında <b>asla fişi çekmeyin ve güç düğmesine basılı tutmayın</b>, bitmesini bekleyin.',
    'Sık açtığınız bir klasöre masaüstünden kısayol koymak için klasöre sağ tık → Diğer seçenekleri göster (Windows 11) → Gönder → Masaüstü (kısayol oluştur) yolunu kullanabilirsiniz; kısayolu silmek asıl klasörü silmez. Ayrıca Ekran ayarlarında Çözünürlük hep (Önerilen) kalmalı, yazılar küçükse Ölçek (%125 / %150) artırılmalıdır.',
    '🧰',
  ],
];

export const ODEV7_ORTAM = { progressVersion: 2 };
