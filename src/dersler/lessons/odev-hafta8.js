// 8. hafta ödevi verisi: internet, program kurma, yazıcı, ağ ve işletim sistemi.
// 8. haftadaki 13 dersin tamamını gerçek bilgisayarda uygulatan 13 görev.
// Koordinatör tarafından odevler.js içine entegre edilir:
//   export const odev8 = odev(8, 'internet, program kurma, yazıcı ve işletim sistemi', '🌐', ODEV8_GOREVLER, ODEV8_ORTAM);

export const ODEV8_ORTAM = { progressVersion: 2 };

// görev: [başlık, anlatım, ipucu, simge]
export const ODEV8_GOREVLER = [
  [
    'Tarayıcı, sekmeler, yer imleri ve geçmiş',
    'Bilgisayarınızda hangi tarayıcının (<b>Google Chrome</b>, <b>Microsoft Edge</b> ya da <b>Firefox</b>) açık olduğunu tanıyıp adını kâğıda yazın. Bir sayfa açıkken <b>Ctrl + T</b> ile (ya da üstteki <b>＋</b> düğmesiyle) yeni bir sekme açıp sık girdiğiniz güvenilir bir siteye gidin. Sayfayı adres çubuğunun sağındaki <b>☆ yıldız</b> simgesiyle (ya da <b>Ctrl + D</b>’ye basarak) yer imlerinize ekleyin. Ardından <b>Ctrl + H</b> ile <b>Geçmiş</b> sayfasını açın ve daha önce gezdiğiniz sayfaların burada sıralandığını görün.',
    'Yeni sekme: Ctrl + T, sekme kapatma: Ctrl + W, yenileme: F5. Bir sekmeyi yanlışlıkla kapatırsanız Geçmiş’ten (Ctrl + H) ya da Ctrl + Shift + T ile geri açabilirsiniz.',
    '🧭',
  ],
  [
    'Anahtar kelimeyle arama ve reklam ayırt etme',
    'Tarayıcınızda <b>ilçenizin adı + hava durumu</b> ya da <b>ilçenizin adı + nöbetçi eczane</b> gibi kısa anahtar kelimelerle arama yapın. Sonuç sayfasında en üstteki sonuçların yanında <b>“Sponsorlu”</b> ya da <b>“Reklam”</b> etiketi var mı kontrol edin. Reklamlı sonuçları atlayıp altındaki doğal sonuçların <b>başlığını ve site adresini</b> okuyarak güvenilir olana tıklayın; girdiğiniz sitenin adını kâğıda yazın.',
    'Arama motorunda ilk sıra her zaman en doğru ya da resmî site demek değildir. T.C. kimlik numarası, kart bilgisi ve şifre gibi kişisel bilgileri arama kutusuna asla yazmayın.',
    '🔎',
  ],
  [
    'Adres çubuğu, alan adı ve güvenlik simgesi',
    'Adres çubuğuna doğrudan bir resmî adres (örneğin <b>turkiye.gov.tr</b> ya da yaşadığınız yerin <b>.bel.tr</b> belediye sitesi) yazıp Enter’a basın. Sitenin asıl adı olan <b>alan adını</b> ve uzantısını (<b>.gov.tr</b> devlet, <b>.bel.tr</b> belediye, <b>.edu.tr</b> üniversite, <b>.com.tr</b> şirket) okuyun. Ardından adresin en solundaki simgeye tıklayıp <b>“Bağlantı güvenli”</b> bilgisini inceleyin: <b>Edge ve Firefox’ta 🔒 kilit</b> simgesi, güncel <b>Chrome’da iki çizgili “Site bilgileri”</b> simgesi görünür ve Chrome baştaki <b>https://</b> yazısını gizleyebilir.',
    'Kilit ya da Site bilgileri simgesi yalnızca bağlantının şifreli olduğunu gösterir; sitenin dürüst olduğunu tek başına kanıtlamaz. Alan adını ilk “/” işaretinden sola doğru okuyun; “Güvenli değil” yazan sitelere şifre ve kart bilgisi girmeyin.',
    '🔒',
  ],
  [
    'Ücretsiz dijital eğitim sitelerini keşfedin',
    'Tarayıcının adres çubuğuna doğrudan <b>hemba.gov.tr</b> (Halk Eğitimi Merkezleri Bilişim Ağı) yazıp Enter’a basın ve adresin <b>.gov.tr</b> ile bittiğini doğrulayın. Ücretsiz çevrim içi kurs kataloglarına göz atıp ilginizi çeken <b>iki kursun adını</b> kâğıda yazın. Dilerseniz yeni bir sekmede <b>btkakademi.gov.tr</b> (BTK Akademi) sayfasındaki ücretsiz teknoloji eğitimlerine de bakabilirsiniz. (Bu ödevde hesap açmanız ya da şifre girmeniz gerekmez.)',
    'Resmî eğitim kurumlarının adresleri çoğunlukla .gov.tr (MEB, HEMBA, BTK Akademi) ya da .edu.tr (üniversiteler) ile biter. Bir kurs duyurusundan ders notu PDF’si indirirseniz İndirilenler klasöründe bulursunuz.',
    '🎓',
  ],
  [
    'İnternet tuzakları, bildirimler ve çerezler',
    'Gezinirken karşınıza çıkan pencereleri dikkatle okuyun: bir site <b>“Bildirim göstermek istiyor”</b> ya da İngilizce <b>“Allow / Block”</b> diye sorarsa <b>Engelle (Block)</b> seçin. Çıkan yasal <b>çerez (cookie)</b> penceresinde <b>Reddet / Yalnızca gerekli</b> seçeneğini kullanın; site yine çalışır. Sahte <b>“Kazandınız!”</b>, <b>“Virüs bulundu, hemen arayın / güncelleyin”</b> sayfalarına ya da büyük renkli <b>“HEMEN İNDİR”</b> reklam düğmelerine tıklamadan o sekmeyi <b>Ctrl + W</b> (ya da sekmedeki <b>✕</b>) ile kapatın.',
    'Allow = İzin ver, Block = Engelle, Reject = Reddet, Cancel = Vazgeç. Emin olmadığınız İngilizce pencerede Cancel ya da ✕ güvenlidir. Yanlışlıkla bildirim izni verdiyseniz adresin solundaki kilit / Site bilgileri simgesinden kapatabilirsiniz.',
    '🪤',
  ],
  [
    'Güvenli dosya indirme ve Korumalı Görünüm',
    'Güvendiğiniz bir resmî kurumdan (örneğin belediyenizin sitesinden bir duyuru PDF’si, belge ya da görsel) örnek bir dosya indirin. Tarayıcıda <b>Ctrl + J</b>’ye basıp <b>İndirilenler</b> listesinde dosyayı görün ve <b>“Klasörde göster”</b> ile Dosya Gezgini’ndeki <b>İndirilenler</b> klasörünü açın. İnternetten inen bir Word ya da Excel belgesi açıldığında üstte çıkan sarı <b>“Korumalı Görünüm”</b> şeridinin farkını not alın: güvendiğiniz belgede <b>Düzenlemeyi Etkinleştir</b> basılabilir; ancak <b>“İçeriği Etkinleştir”</b> ya da <b>“Makroları etkinleştir”</b> diyorsa kesinlikle basmayın.',
    'İndirirken tarayıcı “Bu dosya zararlı olabilir” derse ve emin değilseniz Sil’e basın. Saklamak istediğiniz dosyaları İndirilenler’den kendi klasörünüze (Belgeler / Resimler) taşıyın.',
    '⬇',
  ],
  [
    'Program kurma kuralları: Resmî site, Yayımcı, Özel kurulum',
    'Bu görevde yeni bir program kurmanız <b>gerekmez</b>; gerçek kurulumda izleyeceğiniz <b>4 adımlık kontrol listesini</b> kâğıda yazıp saklayın: <b>1)</b> Programı arama reklamından değil, yalnızca kendi <b>resmî sitesinden</b> indirin. <b>2)</b> Mavi <b>“Windows bilgisayarınızı korudu” (SmartScreen)</b> ekranı çıkarsa bilmediğiniz dosyada <b>Çalıştırma</b> deyin (resmî siteden kendiniz indirdiyseniz Ek bilgi → Yine de çalıştır). <b>3)</b> İzin penceresinde <b>“Doğrulanmış yayımcı”</b> adına bakın; “Bilinmeyen yayımcı” ise Hayır deyin. <b>4)</b> Kurulum sihirbazında <b>“Özel kurulum”</b> seçip ek reklam ve araç çubuğu kutucuklarının işaretini kaldırın.',
    'Kurulum dosyaları genellikle .exe ya da .msi ile biter. “Hızlı kurulum (önerilen)” seçeneği bazen istenmeyen ek yazılımları gizler; Özel kurulumda hepsini görüp kaldırabilirsiniz.',
    '💿',
  ],
  [
    'Yüklü uygulamaları gözden geçirin',
    '<b>Başlat → Ayarlar → Uygulamalar → Yüklü uygulamalar</b> sayfasını açın (Windows 10’da: <b>Ayarlar → Uygulamalar</b>). Listeyi yukarıdan aşağıya inceleyip bilgisayarınızda hangi tarayıcıların ve programların kurulu olduğunu görün. Hiç tanımadığınız ya da kullanmadığınız programları kâğıda not alın; <b>kaldırmadan önce</b> eğitmeninize ya da güvendiğiniz birine sorun.',
    'Bazı programlar ve sürücüler bilgisayarın çalışması için gereklidir; adını tanımadığınız bir uygulamayı sormadan hemen silmeyin.',
    '📦',
  ],
  [
    'Yazıcı kontrolü ve yazdırma önizlemesi (Ctrl + P)',
    'Herhangi bir sayfada <b>Ctrl + P</b>’ye basıp yazdırma önizlemesini açın (yazdırmadan <b>İptal</b> ile çıkabilirsiniz). Üstteki yazıcı listesinde <b>“Microsoft Print to PDF / PDF olarak kaydet”</b> ile gerçek yazıcı arasındaki farka bakın: PDF seçeneği kâğıda değil bilgisayara dosya olarak yazdırır. Ardından <b>Ayarlar → Bluetooth ve cihazlar → Yazıcılar ve tarayıcılar</b> sayfasında (Windows 10’da: <b>Ayarlar → Aygıtlar → Yazıcılar ve tarayıcılar</b>) kayıtlı yazıcıların <b>Çevrimdışı</b> durumunu ve <b>Yazdırma kuyruğu</b> bölümünü inceleyin.',
    'Yazıcı yazmıyorsa sırayla bakın: 1) Açık mı, USB kablosu takılı mı ya da aynı Wi-Fi ağında mı? 2) Çevrimdışı yazıyorsa kapatıp açın. 3) Kuyrukta takılı iş varsa sağ tıklayıp İptal edin. 4) Kâğıt sıkıştıysa yazıcıyı kapatıp kâğıdı yırtmadan yavaşça çekin.',
    '🖨',
  ],
  [
    'İnternet kesildiğinde kontrol ve hız testi',
    'Evdeki (ya da kurstaki) modemin önündeki <b>Power</b>, <b>DSL / Internet</b> ve <b>WLAN / Wi-Fi</b> ışıklarına bakıp hangi renk yandıklarını kâğıda not alın. “Wi-Fi bağlı ama internet yok” durumunda ilk kuralı hatırlayın: <b>modemi kapatın → en az 10 saniye bekleyin → tekrar açın</b> ve ışıkların yerleşmesi için 2–3 dakika bekleyin. Ardından tarayıcıda <b>hız testi</b> aratıp ölçüm yapın; <b>indirme (Mbps)</b> ve <b>yükleme (Mbps)</b> hızınızı kâğıda yazın.',
    'DSL ışığı hiç yanmıyorsa kabloları kontrol edin, düzelmezse internet sağlayıcınızı arayın. Acil bir işinizde telefonunuzun Kişisel Erişim Noktası’nı kullanabilirsiniz; ancak mobil veriden harcadığı için iş bitince kapatın.',
    '📶',
  ],
  [
    'Ev Wi-Fi ve modem şifresi güvenliği',
    'Evdeki modemin altındaki ya da arkasındaki etiketi inceleyin; <b>Wi-Fi adı (SSID)</b>, <b>Wi-Fi şifresi</b>, <b>yönetim adresi (ör. 192.168.1.1)</b> ve <b>yönetim şifresi</b> satırlarının yerini tanıyın (şifreleri ödev kâğıdına yazmayın). Evdeki ağ sorumlusuyla şu üç noktayı kontrol edin: Wi-Fi adı ve şifresi fabrika varsayılanında kalmamış mı, <b>WPA2 / WPA3</b> şifreleme mi kullanılıyor ve modem yönetim şifresi (<b>admin / admin</b> gibi) değiştirilmiş mi? <b>Uyarı:</b> Bilmediğiniz modem ayarına dokunmayın ve arkasındaki <b>Reset</b> deliğine basmayın.',
    'Misafire yalnızca Wi-Fi şifresi verilir; yönetim şifresi asla paylaşılmaz. Wi-Fi şifresi değişirse evdeki telefon, televizyon ve tabletlerin hepsine yeni şifreyi yeniden girmek gerekir.',
    '🔑',
  ],
  [
    'Aygıt Yöneticisi, sürücüler ve Windows Update',
    '<b>⊞ Başlat</b> düğmesine <b>sağ tıklayıp Aygıt Yöneticisi</b>’ni açın (Windows 10 ve 11’de yol aynıdır). Aygıt kategorilerine göz atın ve herhangi bir aygıtın yanında <b>⚠ sarı ünlem</b> (eksik ya da sorunlu sürücü işareti) olup olmadığını kontrol edin; <b>hiçbir aygıtı devre dışı bırakmadan veya kaldırmadan</b> pencereyi kapatın. Ardından <b>Ayarlar → Windows Update</b> sayfasına (Windows 10’da: <b>Ayarlar → Güncelleştirme ve Güvenlik → Windows Update</b>) girip sistemin ve sürücülerin güncel olup olmadığına bakın.',
    'Sürücüleri yalnızca Windows Update (Gelişmiş seçenekler → İsteğe bağlı güncelleştirmeler) ya da cihaz üreticisinin kendi resmî sitesinden alın; internetteki “Sürücü güncelleyici” reklam programlarını asla indirmeyin. Kapatırken “Güncelleştir ve kapat” ya da “Güncelleştirmeler yapılıyor, bilgisayarınızı kapatmayın” çıkarsa bekleyin; güç düğmesine basmayın, fişi çekmeyin.',
    '🔧',
  ],
  [
    'İşletim sistemi sürümü ve yedek hazırlığı',
    '<b>Başlat → Ayarlar → Sistem → Hakkında</b> sayfasını açın (ya da <b>⊞ Windows + R</b> tuşlarına basıp <b>winver</b> yazıp Enter’a basın). Bilgisayarınızda <b>Windows 10</b> mu <b>Windows 11</b> mi kurulu olduğunu ve sürüm bilgisini kâğıda yazın. Ayrıca bilgisayar sıfırlanır ya da yeniden kurulursa (format) diskteki her şeyin silinebileceğini hatırlayarak, <b>format öncesinde kişisel dosyalarınızı mutlaka harici diske, USB belleğe ya da buluta yedeklemeniz gerektiğini</b> ve yedeklenecek klasörlerinizi (Belgeler, Resimler, Masaüstü) not edin.',
    'Windows 7, 8 ve 10’un ücretsiz güncelleme desteği sona erdi; eski bir sürüm kullanıyorsanız güvenlik için eğitmeninize danışın. Okullardaki akıllı tahtalarda yerli Linux sistemi Pardus (ETAP) çalışır.',
    '🪟',
  ],
];
