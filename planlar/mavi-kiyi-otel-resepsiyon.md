# Mavi Kıyı Otel · Öğretmen kılavuzu

[Simülasyonu açın](../dist/index.html#is/otel) veya ana sayfada **İş Hayatı Simülasyonu → Otel resepsiyonu** kartını seçin. Senaryo 4–29 Ocak 2027 arasındaki 20 iş gününü kapsar. Hafta sonu geceleri de konaklama ücretine dahildir. Kişiler, kayıtlar ve otel kuralları kurgusaldır. Gerçek konuk bilgisi kullanmayın.

## Vardiya düzeni

Öğrenci her sabah **Resepsiyon masası** üzerinden talebi okur. **Oda takvimi** onaylanan kayıtları gösterir. Önceki ve sonraki düğmeleriyle yedi gecelik çizelgeyi kaydırabilir. **Bugün** vardiya tarihine döner. Çizelgede bir günün hücresi o akşamı ifade eder. Konuk sabah çıkarsa o gece boş görünebilir. Rezervasyon defterinde başlangıç ve çıkış tarihleri de bulunur.

**Kasa** sekmesi sadece tamamlanan vardiyaların para hareketlerini içerir. Formda bugün yapılacak ödemeleri ayrıca hesaba katın. **Ay planı** geçmiş ve gelecek işleri gösterir. Öğrenci oda kartına basarak ya da açılır listeden seçim yaparak formu doldurabilir. İnceleme tamamlanınca yeni görev e-postayla gelir.

Excel dosyalarını Belgeler içinde aynı adla kaydedin. PDF revizyonlarında ilk dosyayı saklayıp yenisine farklı ad vermek iki sürümü karşılaştırmayı kolaylaştırır. **Çalışmayı kontrol et** ile kaydedilen belgeler incelenir. Günün kapanması için konu ve metin içeren e-postayı doğru eklerle göndermek gerekir. E-postalar sanal ortamda kalır.

## Günlük kontrol anahtarı

**T**, öğrenci adına göre 1.000, 1.100 veya 1.200 TL olan gecelik standart fiyattır. 101–104 standart odalardır. 201 bahçe süitinin normal fiyatı T + 500, 202 deniz süitinin fiyatı T + 800 TL’dir. **S**, 9. gün R31 için seçilen süitin gecelik fiyatıdır.

| Gün | Ön büro kararı ve hesap | Teslim |
| --- | --- | --- |
| 1 | R11 için 101 hazır. 103 bakımda, 104 temizlikte. R11 ve R12 toplam 7 gece. Üç kapora 2.300 TL. | Müdüre Giriş.xlsx ve oda bilgisi. |
| 2 | R13 için 102. İlk çıkış 7 Ocak, bilet değişince 8 Ocak. Yeni bedel 3T. | Konuğa yenilenmiş teyit PDF’si. |
| 3 | R14 iptal. P14 tekil 800, iade 600, kesinti 200. 202 serbest kalır. | Kasaya İptal.xlsx. |
| 4 | R11’in M2 fişi iki kez görünür. Ekler 240. Kapora sonrası 3T − 260 alınır. | Kasaya Folio.xlsx. |
| 5 | R11 kapandı. R12 ve R13 için 7T + 400 tahsil edilir. | Çıkış.xlsx içinde iki açık hesabı filtreleyip müdüre gönderin. |
| 6 | G21 için 101, 102 ve 103 ayrılır. 9 oda-gece, indirimli toplam 9 × (T − 100), avans 3.000. | Müdüre Grup.xlsx. |
| 7 | A17 klima arızası. 103’te bir gece, 104’te iki gece. Ek ücret yok. | Kat hizmetlerine fiyat içermeyen taşıma PDF’si. |
| 8 | K31 bir kez sayılır. Kahve 300, çamaşır 300. | Kasaya Servis.xlsx. |
| 9 | G21’den 9 × (T − 100) − 2.400 alınır. Ekonomi için 201, manzara için 202 seçilir. | Müdüre Grup kapanış.xlsx ve R31’in dört gecelik fiyatı. |
| 10 | MK80 önce 19.30 ve B2. Uçuş değişince 21.30 ve D4. Transfer 400, kapora 1.500. | Konuğa güncel karşılama PDF’si. Oda numarası paylaşılmaz. |
| 11 | E51 kayıp eşya kaydı kayıtlı adrese bildirilir. Teslim danışmada doğrulama sonrası yapılır. | Oda numarası içermeyen emanet PDF’si. |
| 12 | R31 için tek transfer ve dört gece. Kapora sonrası 4S − 1.100 alınır. | Kasaya Süit.xlsx. |
| 13 | G41 iki süitte iki gece kalır. İkisine de T + 500 grup fiyatı uygulanır. Avans sonrası 4T kalır. | Müdüre Kontenjan.xlsx. |
| 14 | İlk talep 12 kahve ve 12 öğle, toplam 2.700. Altı öğle iptal edilince toplam 1.800. | Etkinlik ekibine güncel PDF ve revizyonda açılan Etkinlik.xlsx. |
| 15 | G41 için avans bir kez düşülür. Kalan 4T + 1.800. | Kasaya Organizasyon.xlsx. |
| 16 | R51 ve R52 aynı odaya ardışık kayıtlıdır. R51 brüt 2T, komisyon T / 5. | Kasaya Kanal.xlsx. |
| 17 | R51 bir gece uzattı. 27 Ocak gecesi çakışır. R52 için 102 seçilir. | R52’ye özel yeni teyit PDF’si. Eski oda ve diğer konuk paylaşılmaz. |
| 18 | R52 iki gece peşin öder. R51 ek geceyi kapatır. Günlük tahsilat 3T. | Kasaya ara bakiyeyi gösteren Ön ödeme.xlsx ve son durum. |
| 19 | İlk hafta 10, grup 9, süit kayıtları 8 ve son hafta 5 oda-gece. Toplam 32. | Müdüre Geceleme.xlsx ve üç slayt. İkinci slaytta grafik, üçüncüde kasa sonuçları. |
| 20 | R52’nin borcu sıfır. Son üç günün teyidi, tablosu ve sunusu Ocak kapanış ZIP’inde tutulur. | Müdüre toplu PDF, kasa ve kat hizmetleri Gizli alanında. ZIP içeride kalır. |

## Sınıf değerlendirmesi

Standart fiyatı aynı olan iki öğrenciden farklı süit seçmelerini isteyin. T = 1.000 TL ise 201 için brüt tahsilat 40.940 TL, 202 için 42.140 TL olur. Her iki durumda da 600 TL iade ve 200 TL komisyon düşülür. Son kasa sırasıyla 40.140 ve 41.340 TL’dir. Fiyat seçimi oda-gece sayısını değiştirmez.

- 103’ten 104’e taşınan misafirin önceki gecesi neden silinmemeli?
- R52’nin 27 Ocak girişinde sorun yokken uzatma sonrasında neden oda değiştirmek gerekti?
- Acentenin kestiği tutarı konuğa bir kez daha yansıtmak hesabı nasıl etkiler?

Öğrenci üç kademeli ipucu kullanabilir. Öğretmen özetinde gün, ipuçları ve son sorun görünür. Son gün yazdırılabilir başarı belgesi ve haftalık beceri karnesi açılır. Sistem alıcıları, ek içeriklerini, formülleri ve gerekli ifadeleri sınar. Yazışma nezaketini ve bütün anlam hatalarını otomatik değerlendiremez.

## Kayıt ve test

İlerleme `pc.sim.otel` altında saklanır. **Kaydet ve çık** açık günün taslağını korur. **Bu günü baştan başlat** yalnızca açık günü sıfırlar. Ortak simülasyon kayıt sınırı 15 KiB’dir. Belge içerikleri sadeleştirilerek kaydedilir. Tüm biçimlendirme ve yazışma geçmişi taşınmaz.

`npm run test:otel` altı otel senaryosunda oda çakışmalarını ve mali sonuçları, ardından Chromium’da 20 günlük akışı sınar. `npm run test:simulasyon` diğer meslekleri ve benzetilmiş okul sunucusundaki oturumları da kapsar.
