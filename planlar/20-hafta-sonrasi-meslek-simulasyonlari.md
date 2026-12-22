# 20. hafta sonrası planı — İş Hayatı Simülasyonu (Sadeleştirilmiş Plan)

**Mavi Kıyı Otel** · [20 günlük resepsiyon kılavuzu ve teslim anahtarı](mavi-kiyi-otel-resepsiyon.md). Senaryo `#is/otel` üzerinden açılır ve `pc.sim.otel` altında saklanır.

**Ufuk Ofis** · [Ön muhasebe için 20 iş günü ve kontrol anahtarı](ufuk-ofis-on-muhasebe.md). Dört haftalık senaryo `#is/muhasebe` üzerinden açılır ve `pc.sim.muhasebe` altında saklanır.

**Çamlık Sitesi** · [20 iş günü ve öğretmen kılavuzu](camlik-sitesi-yoneticisi.md). Dört haftalık senaryo `#is/site` üzerinden açılır ve `pc.sim.site` altında saklanır.

**Çınar Market** · [Mağaza sorumlusu kılavuzu ve teslim anahtarı](cinar-market-magaza-sorumlusu.md) eklendi. Beş iş günü `#is/magaza` adresinden açılır. Mağaza ilerlemesi `pc.sim.magaza` altında, büro ilerlemesi `pc.sim.buro` altında saklanır.

**Yıldız Ticaret** · İlk iki gün hazır. S4 sınıf gözlemi beklenirken 3–5. günler isteğe bağlı önizleme olarak eklendi. İkinci günün özetinde **3. güne başla · Önizleme** düğmesi görünür. [Dersleri açın](../dist/index.html) ve **İş Hayatı Simülasyonu → İşe başla** kartını seçin. Doğrudan açmak için dersler adresinin sonuna `#is/buro` ekleyin.

**Test kapsamı** · `npm run test:simulasyon` uygulamayı derler, kayıt ve teslim kurallarını sınar, benzetilmiş okul sunucusuna iki oturumla bağlanır ve Chromium’da beş mesleğin toplam yetmiş gününü oynatıp yazdırma görünümünü sınar. Chromium başka konumdaysa `CHROME_BIN` değişkeniyle yolunu verin. Canlı Supabase’e test verisi gönderilmedi. Word, PDF ve ek içeren tarayıcı örneğinde ikinci gün taslağı 2.028 bayt ölçüldü. Bu değer her öğrenci için sabit değildir.

**Kayıt sınırları** · Gün içinde klasör ve belge konumları, duyuru metni, logo referansı, etkin Word taslağı, Excel hücreleri, slayt metin ve grafikleri, haftalık arşiv, bir e-posta taslağı ve ekleri saklanır. Gelişmiş Office biçimlendirmeleri, pencere konumları ve tüm yazışma geçmişi saklanmaz. Alıştırmada yalnızca kurgusal veriler kullanılmalıdır. Öğretmen özeti ders yüzdesinden bağımsız olarak günü, toplam ipucunu ve son teslim sorununu gösterir.

20 haftayı erken bitiren yetişkin kursiyerler, sınıfın geri kalanı derslere devam ederken öğretmene bağımlı kalmadan kendi başlarına çalışabilsin. Öğrenci adım adım *“şimdi şuraya tıkla”* komutu almak yerine sanal iş yerindeki gelen kutusundan iş talebini okusun, hangi programı açacağına kendisi karar versin, işi teslim etsin ve eksik varsa iş arkadaşından gelen cevaba göre düzeltsin.

## Temel tasarım kararları (Neleri budadık?)

İlk taslaktaki aşırı oyunlaştırma ve teknik risk yaratan bölümler sınıf gerçeğine ve mevcut kod tabanına göre sadeleştirildi:

1. **125 görev yerine önce 1 meslek × 2 iş günü (Sınıf Denemesi):** İlk hedef yalnızca **Yıldız Ticaret (Büro)** senaryosunun ilk 2 iş gününü kurup sınıfta erken bitiren 2–3 kursiyerle denemek. Çalışırsa önce 5 güne, sonra diğer mesleklere büyütülecek.
2. **Stajyer / Personel / Uzman ayrımı, paralel iş yükü, rozet ve 7 basamaklı kariyer kaldırıldı:** Yetişkin kursiyere aynı anda 3–5 paralel iş vermek kafa karışıklığı yaratır. **Tek mod** olacak; her iş net bir sırayla gelecek, takılan öğrenci **İpucu** düğmesiyle 3 kademeli yardım açabilecek.
3. **Öğretmen onayına düşen açık uçlu adım olmayacak (%100 otomatik kontrol):** Amaç öğretmen sınıfla ilgilenirken mezun öğrencinin kendi başına ilerleyebilmesi. Metin güzelliği gibi öznel kriterler yerine tarih, saat, yer, formül, dosya konumu, PDF eki ve doğru e-posta alıcısı otomatik doğrulanacak.
4. **Ham dosya sistemi (VFS) taşımak yerine “Gün Sonu Kilidi (Checkpoint)” kullanılacak:** Öğrencinin 1. gün bozduğu veya yanlış adlandırdığı masaüstünü 2. güne ham hâliyle taşımak hem zincirleme tıkanmaya hem de kayıt boyutu sınırına takılmaya yol açar. Bunun yerine 1. günün teslim kontrolü geçilmeden 2. gün açılmayacak; 2. gün, 1. günün doğrulanmış temiz çıktısı ve öğrencinin ürettiği içerik özeti üzerine kurulacak.
5. **Bilgi İşlem mesleği çıkarıldı:** Mevcut `Dosya Gezgini`, `Word`, `Excel`, `PowerPoint` ve `E-posta` uygulamalarıyla doğal biçimde çözülemeyen donanım/kablo mini-oyunları yerine **Apartman / Site Yönetimi** gibi doğrudan ofis araçlarını kullanan gerçekçi senaryolar seçildi.

| Aşama | Kapsam | Tahmini öğrenci süresi | Geçiş koşulu |
| --- | --- | --- | --- |
| **Faz 1 (Prototip)** | Yıldız Ticaret (Büro) · 1. ve 2. iş günü | 45–75 dakika | Sınıfta en az 2–3 mezun öğrenciyle gözlem |
| **Faz 2** | Yıldız Ticaret (Büro) · 3, 4 ve 5. iş günleri | +90–120 dakika | Faz 1'de yanlış reddedilen teslim kalmaması |
| **Faz 3** | 4 ek meslek (Mağaza, Apartman Yönetimi, Otel, Ön Muhasebe) | 5 + 20 + 20 + 20 iş günü | Ortak görev motorunun Faz 2'de oturması |

---

## 1. Öğrenci ne görecek?

Ana sayfada mevcut 20 haftalık müfredat, haftalık uygulama sınavları ve kurs bitirme sınavı aynen korunur. En altta (ve 20. haftayı tamamlayanlarda üstte öneri olarak) **İş Hayatı Simülasyonu** kartı yer alır.

1. **İşe başla:** Kartta iş yerini, günü (ör. *Yıldız Ticaret · 1. Gün*) ve kısa açıklamayı görür.
2. **İletiyi oku:** Sanal masaüstünde **E-posta** (veya sol görev paneli) açılır; müdürün ya da iş arkadaşının mesajında ne istendiği yazar. Hangi programa tıklayacağı söylenmez.
3. **Serbest çalış:** Dosya Gezgini, Word, Excel, PowerPoint ve E-posta arasında istediği sırayla çalışır. Takılırsa sol panelden kademeli **İpucu** açar:
   - *1. İpucu:* Hangi dosyaya veya programa bakması gerektiğini hatırlatır.
   - *2. İpucu:* Yapılacak işlemi söyler (ör. *“Word'de Dosya → PDF olarak kaydet yolunu kullanın”*).
   - *3. İpucu:* Adım adım açık yolu gösterir.
4. **Teslim et ve geri bildirim al:** Klasör düzenleme görevlerinde sol paneldeki **İşi Teslim Et** düğmesine basar; yazışma görevlerinde ise doğrudan **E-posta gönder** işlemi teslim sayılır. Eksik varsa sistem genel bir *“Yanlış”* uyarısı vermez; iş arkadaşından neyin eksik olduğunu söyleyen doğal bir yanıt düşer.
5. **Günü tamamla veya mola ver:** Ders süresi biterse gün ortasında çıkabilir, kaldığı günün taslağı korunur. İstediği an **Bu günü baştan başlat** düğmesiyle o günün başlangıç dosyalarına temiz dönüş yapabilir.

---

## 2. Faz 1 — Sınıf Denemesi: Yıldız Ticaret (1. ve 2. Gün)

Öğrenci **Yıldız Ticaret**'te büro personeli olarak işe başlar. **Ahmet Yılmaz** (Müdür) ve **Zeynep Kaya** (Satış Sorumlusu) ile yazışır. Tüm e-posta adresleri ve şirket verileri kurgusaldır.

### 1. Gün — Dağınık masaüstünü düzene sokma

> **Ahmet Yılmaz (`ahmet@yildizticaret.ornek`) · Konu: Aramıza hoş geldiniz**
> Günaydın. Masaüstünde biriken 7 iş belgesini toparlayarak başlayalım. **Belgeler** klasörünün içinde **2026 Çalışmaları** adında bir ana klasör, onun içinde de **Faturalar**, **Müşteriler** ve **Toplantılar** alt klasörlerini açar mısınız? Masaüstündeki 7 dosyayı konularına göre bu üç klasöre taşıyın. Dosya adları değişmesin. Yarın toplantı dosyalarına ihtiyacımız olacak.

| Başlangıçta Masaüstündeki Dosya | Beklenen Hedef Klasör (`Belgeler/2026 Çalışmaları/...`) |
| --- | --- |
| `Ocak Faturası.pdf`, `Şubat Faturası.pdf`, `Mart Faturası.pdf` | `Faturalar` |
| `Müşteri Listesi.xlsx`, `Müşteri Adresleri.xlsx` | `Müşteriler` |
| `Toplantı Notları.docx`, `Toplantı Takvimi.docx` | `Toplantılar` |

- **Otomatik teslim kontrolü (`İşi Teslim Et` düğmesi):**
  - Türkçe büyük/küçük harf ve ufak boşluk farkları esnek karşılaştırılır (`2026 Çalışmaları`), ancak klasör hiyerarşisi (`Belgeler` altında ana klasör ve 3 alt klasör) doğru olmalıdır.
  - Sürükle-bırak, `Ctrl + X / Ctrl + V` veya sağ tık `Kes / Yapıştır` yöntemlerinin tamamı geçerlidir (yalnızca sonuç durumuna bakılır).
  - Öğrenci taşıma yerine *Kopyala* yaptıysa: *“Dosyalar klasörlere yerleşmiş ama masaüstünde kopyaları kalmış. Masaüstündeki fazlalıkları temizler misiniz?”* geri bildirimi döner.
  - Yanlış klasöre atılan dosya varsa tek tek söylenir: *“6 dosya doğru yerde; ancak Müşteri Adresleri.xlsx şu an Toplantılar klasöründe görünüyor.”*
  - Yanlışlıkla silinen dosya Geri Dönüşüm Kutusu'ndaysa geri yüklemesi hatırlatılır.

### 2. Gün — Dünkü takvimden toplantı duyurusu hazırlama

2. gün açıldığında masaüstü temizdir ve `Belgeler/2026 Çalışmaları` altında 1. günün doğrulanmış klasör ve dosyaları hazır durur (`Toplantı Takvimi.docx` içinde satış toplantısının **Cuma**, saat **14.00**, **Mavi Salon** olduğu yazar; `Belgeler/Ortak` klasöründe `Yıldız Logo.png` bulunur; E-posta adres defterinde `satis@yildizticaret.ornek` ve `personel@yildizticaret.ornek` kayıtlıdır).

> **Zeynep Kaya (`zeynep@yildizticaret.ornek`) · Konu: Satış toplantısı duyurusu**
> Günaydın. Dün düzenlediğiniz **Toplantılar** klasöründeki takvimden haftalık satış toplantısının gününü, saatini ve salonunu kontrol eder misiniz? Word'de şirket logolu (`Belgeler/Ortak` içinde) kısa bir duyuru hazırlayıp düzenlenebilir `.docx` kopyasını **Toplantılar** klasörüne kaydedin. Ardından belgenin **PDF** kopyasını yalnızca **Satış Ekibi**'ne (`satis@yildizticaret.ornek`) e-postayla gönderin.

- **Otomatik teslim kontrolü (`mail-send` olayı tetiklendiğinde):**

| Öğrencinin yaptığı hata | Sanal iş arkadaşından gelen otomatik cevap / uyarı |
| --- | --- |
| Alıcıya `personel@...` (Tüm Personel) eklenmiş | *“Duyuruyu tüm personele göndermek üzeresiniz / gönderdiniz; yalnızca Satış Ekibi (`satis@yildizticaret.ornek`) seçilmeli.”* |
| E-postada ek yok veya `.docx` eklenmiş | Zeynep Kaya: *“İletiniz geldi ama PDF ekini göremedim. Duyuruyu Word'den PDF olarak kaydedip ekler misiniz?”* |
| PDF metninde gün (`Cuma`), saat (`14.00` / `14:00`) veya salon (`Mavi Salon`) eksik/yanlış | Zeynep Kaya: *“Duyuruyu açtım ancak toplantı günü, saati veya salon bilgisi takvimle uyuşmuyor. Toplantı Takvimi.docx dosyasını tekrar kontrol eder misiniz?”* |
| Belgede logo resmi yok | Zeynep Kaya: *“Bilgiler doğru, elinize sağlık. Yalnız üst kısma `Belgeler/Ortak` klasöründeki şirket logosunu da ekleyip PDF'yi yenileyebilir misiniz?”* |
| PDF gönderildi ama `.docx` `Toplantılar` klasörüne kaydedilmedi | Zeynep Kaya: *“PDF ulaştı, teşekkürler! Son olarak düzenlenebilir Word kopyasını da `Toplantılar` klasörüne kaydederseniz yarın güncelleyebiliriz.”* |
| Tüm koşullar sağlandı | Zeynep Kaya'dan teşekkür iletisi gelir ve **2. Gün Tamamlandı** özeti açılır. |

---

## 3. Faz 2 — Yıldız Ticaret'i 5 İş Gününe Tamamlama

Önizleme üç yeni iş günü içerir. İlk iki günün mevcut kayıtları korunur. Öğrenci isterse ikinci günün özetinden derslere dönebilir.

| Gün | Senaryo özeti | Ölçülen beceriler (mevcut uygulamalarla) | Otomatik bitiş koşulu |
| --- | --- | --- | --- |
| **1** | Dağınık masaüstündeki 7 belgeyi 3 alt klasöre ayırma | Dosya Gezgini, klasör açma, taşıma, Çöp Kutusu | 7 dosya doğru klasörde, masaüstü temiz |
| **2** | Takvimden bilgi bulup logolu Word duyurusunu PDF olarak gönderme | Dosya bulma, Word resim/metin, Farklı Kaydet + PDF, E-posta eki ve alıcı seçimi | `.docx` klasörde + doğru içerikli `.pdf` `satis@...` adresine gönderildi |
| **3** | E-postayla gelen satış tablosunu formülle hesaplama + müdürden gelen adet değişikliği revizyonu | E-posta eki indirme, Excel `=B2*C2`, `TOPLA`, `ORTALAMA`, formülün yeni veriye uyumu | Sabit sayı yerine formül kullanılmış güncel `.xlsx` dosyası müdüre gönderildi |
| **4** | Gelen kutusundaki oltalama (sahte fatura) iletisini bildirme + yanlışlıkla silinen teklifi kurtarıp fiyatı güncelleme | Bilgi güvenliği (istenmeyen/oltalama), Çöp Kutusu'ndan kurtarma, Word/PDF revizyonu | Sahte ileti bildirildi + kurtarılan teklif yeni fiyatla müşteriye PDF olarak gitti |
| **5** | Haftanın satış grafiğini 3 slaytlık özet sunuya aktarma ve haftalık dosyaları ZIP arşivi yapıp teslim etme | Excel grafik / PowerPoint 3 slayt + ZIP sıkıştırma + çoklu ekli teslim | Sunu ve `.zip` arşivi müdüre eksiksiz teslim edildi |

**3. gün için formül doğrulama verisi:**
Klavye (`15 × 450`), Fare (`24 × 250`), Monitör (`8 × 4500`), Kulaklık (`12 × 700`), Yazıcı (`4 × 6000`) → İlk toplam **81.150 TL**, ortalama **16.230 TL**. Öğrenci tabloyu kaydettikten sonra Ahmet Bey'den *“Fare satışı 25 adet olarak güncellendi, tabloyu yenileyip gönderir misiniz?”* mesajı düşer. Öğrenci formül kurduysa tek hücreyi `25` yapınca toplam otomatik **81.400 TL** olur; elle sayı yazdıysa sistem formül kullanması için uyarır.

---

### Önizlemede teslimler nasıl denetleniyor?

- **3. gün** · Tablo kaydedildiğinde D2–D8 formülleri iki farklı veri kümesiyle sınanır. İlk hesaplama doğruysa düzeltme iletisi gelir. Son teslimde gönderilen Excel ekinin 25 fare, 81.400 TL toplam ve 16.280 TL ortalama içermesi gerekir.
- **4. gün** · Şüpheli fatura Önemsiz klasörüne taşınır. Öğrenci Teklif.docx dosyasını geri yükler. Ege Ofis’e gönderilen PDF’de 10 klavye, 480 TL birim fiyat ve 4.800 TL toplam aranır.
- **5. gün** · Belgeler → Hafta içinde öğrencinin önceki iki teslimi bulunur. Sunu’da ikinci slaytta Ekle → Grafik → Satış tablosundan al komutu tutarları bu tablodan okur. Gönderilen üç slayt, grafikteki beş tutar ve ZIP içindeki iki dosya denetlenir. Gün sonunda tek sayfalık belge ve beceri karnesi yazdırılabilir.

## 4. Faz 3 — Ek meslekler

Mağaza sorumlusu, site yöneticisi, ön muhasebe ve otel resepsiyonu uygulandı.

1. **Apartman / Site Yöneticisi (Çamlık Sitesi · 20 gün · Uygulandı):** Aidat tablosunda ödemeyenleri filtreleme (`Excel`), genel kurul duyurusu hazırlama (`Word` → `PDF`), gelir-gider özetini komşulara `Gizli (Bcc)` ile kişisel verileri ifşa etmeden gönderme (`E-posta`).
2. **Mağaza Sorumlusu (Çınar Market · Orta · Uygulandı):** Stok listesinde mükerrer barkodu temizleme ve azalan ürünleri filtreleme (`Excel`), indirim afişi hazırlama (`Word`), iade tutarını düşüp haftalık net satış raporu gönderme (`Excel` + `E-posta`).
3. **Ön Muhasebe (Ufuk Ofis · 20 gün · Uygulandı):** Gelir-gider mutabakatında hatalı satırı bulma, KDV/oran hesaplı teklif taslağını PDF yapma, vadesi geçen müşteriye nazik hatırlatma postası gönderme.
4. **Otel Resepsiyonu (Mavi Kıyı Otel · 20 gün · Uygulandı)** Oda takvimi, grup girişi, oda taşıma, uçuş değişikliği, acente komisyonu ve vardiya kapanışı.

---

## 5. Mevcut Kod Tabanıyla Bağlantı ve Kayıt Mimarisi

Simülasyon mevcut sistemi bozmadan, en az yeni kodla şu dosyalara bağlanır:

| Mevcut dosya | Nasıl kullanılacak / ne eklenecek? |
| --- | --- |
| [index.js](../src/dersler/lessons/index.js) ve [app.js](../src/dersler/app.js) | Ana sayfaya kurs yüzdesini etkilemeyen ayrı **İş Hayatı Simülasyonu** giriş kartı ve `#is/buro` rotası. |
| [desktop.js](../src/dersler/desktop.js) ve [vfs.js](../src/dersler/vfs.js) | [buro.js](../src/dersler/simulasyon/buro.js) içindeki `seed` ve `snapshot` başlangıç verilerini ve gün içi dosyaları yönetir. |
| [mail.js](../src/dersler/apps/mail.js), [word.js](../src/dersler/apps/word.js), [sheet.js](../src/dersler/apps/sheet.js) | Mevcut `mail-send`, `doc-save`, `doc-pdf`, `xl-save` olayları ve `deliverMail()` bildirimi doğrudan teslim/geri bildirim motoru olarak kullanılacak. |
| [okul.js](../src/okul.js) ve [okul.sql](../supabase/okul.sql) | İlerleme mevcut `pc` kaydının içindeki `sim` alanında (`store.sim`) tutulacak; `mergeField('pc', ...)` fonksiyonuna `sim` birleştirme kuralı eklenecek. |

### Neden `store.sim` + Checkpoint?
- **Veritabanı şeması değiştirmeden çalışır:** [okul.sql](../supabase/okul.sql) şu an `pc` alanını hem kaydediyor hem de öğretmen `ozet` sorgusunda otomatik döndürüyor. `store.sim` içinde yalnızca tamamlanan günler, ipucu sayıları, son takıldığı kontrol ve gün içi hafif metin/tablo deltası tutulursa kayıt küçük kalır. S1, `pc.sim` için UTF-8 olarak 15 KiB altında kalmayı zorunlu tutar. Logo yalnızca `yildiz` referansıyla saklanır. [okul.js](../src/okul.js) tüm istek gövdesini ayrıca bayt cinsinden ölçer. Büyük isteklerde sayfa kapatılmadan eşitleme tamamlanmalıdır.
- **Farklı bilgisayardan devam:** Öğrenci ertesi ders sınıfta başka bir bilgisayara otursa bile adını seçtiğinde Supabase'den `pc.sim` gelir ve kaldığı iş gününden devam eder.
- **Öğretmen özeti (`#ozet`):** Ayrı bir öğretmen paneli yazmaya gerek kalmadan mevcut `#ozet` tablosunda simülasyona başlayan öğrencilerin yanında `Büro: Gün 2/2 · 1 ipucu` veya `Gün 2: PDF eki eksik` etiketi görünür.

---

### Sonraki adımlarda korunacak davranışlar

- Her gün işin gidişine göre bir mesaj veya değişiklik gelsin. Öğrenci aynı anda tek işe odaklansın.
- S2’de `mail-send` olayındaki kimlikle gönderilen iletiyi bulup ekin o andaki içeriğini kontrol edin. Sonradan değişen Word belgesi veya aynı adlı yeni bir PDF eski eki geçerli kılmamalı.
- S1 taslaklarında metin, dosya konumu ve logo referansı tutulur. S2’de bunları sanal masaüstüne geri yükleyip iki gerçek oturumda ayrıca deneyin.
- Beşinci günün sonunda yazdırılabilir bir başarı belgesi ve beceri karnesi sunun.

## 6. Uygulama sırası ve kabul ölçütleri

1. **S1 — Kayıt ve Checkpoint altyapısı:** `store.sim` veri yapısı, `okul.js` içinde `mergeField` desteği, aynı bilgisayarda iki farklı öğrenci arasında simülasyon dosyalarının karışmadığının doğrulanması.
2. **S2 — Görev kabuğu ve Yıldız Ticaret 1–2. Gün:** Ana sayfa kartı, sol görev/ipucu çekmecesi, **Bu günü baştan başlat** sıfırlama düğmesi, 1. gün klasörleme kontrolü ve 2. gün Word → PDF → E-posta teslim döngüsü.
3. **S3 — Otomatik doğrulama testi:** `tools/` altında hem doğru teslimleri (farklı taşıma/kaydetme yollarıyla) hem de eksik teslimlerde dönen iş arkadaşı mesajlarını doğrulayan hızlı test betiği (`node build.mjs` dahil).
4. **S4 — Sınıf gözlemi sonrası Faz 2'ye geçiş:** 2–3 mezun öğrencinin takıldığı yerler ve yanlışlıkla reddedilen geçerli çözümler düzeltildikten sonra 3–5. günlerin önizlemeden çıkarılması.

### Faz 1 Kabul Ölçütleri
- [x] Simülasyona girip çıkmak öğrencinin 20 haftalık ders, sınav ve test yüzdesini değiştirmez.
- [x] 1. günde sürükle-bırak, `Ctrl + X / V` ve sağ tık menüsüyle taşıma aynı sonucu verir.
- [x] Eksik teslimde tamamlanan işler silinmez; yalnızca eksik olan kısım iş arkadaşı mesajıyla söylenir.
- [x] 1. gün tamamlanıp 2. güne geçildiğinde (ikinci tarayıcı oturumunda benzetilmiş sunucuyla da sınandı) 1. günün klasör yapısı ve dosyaları eksiksiz gelir.
- [x] Gün ortasında bir şeyler ters giderse öğrenci **Bu günü baştan başlat** ile önceki günlerini kaybetmeden o günü sıfırlayabilir.
- [x] Aynı tarayıcıda öğrenci değiştirildiğinde önceki öğrencinin sanal masaüstü ve e-postaları görünmez.
- [x] Öğretmen mevcut `#ozet` ekranından öğrencinin hangi günde olduğunu, kaç ipucu kullandığını ve nerede takıldığını görebilir.

## 7. S4 sınıf gözlem formu

Denemeyi 20 haftayı bitirmiş 2–3 öğrenciyle yapın. Her öğrenci kendi sınıf profilini kullansın. İlk denemede müdür mesajını okuyup kendi yolunu seçmesine fırsat verin. Öğretmen müdahalesi gerekirse hangi ekranda ve neden gerektiğini kaydedin.

| Gözlem | Öğrenci A | Öğrenci B | Öğrenci C |
| --- | --- | --- | --- |
| 1. gün süresi ve kullanılan taşıma yöntemi | | | |
| 2. gün süresi ve açılan ipucu sayısı | | | |
| Hangi mesajdan sonra yardıma ihtiyaç duydu? | | | |
| Doğru yaptığı hâlde reddedilen işlem var mı? | | | |
| Taslağı ikinci cihazda açabildi mi? | | | |
| E-postayı düzeltip kendi başına teslim edebildi mi? | | | |

- [ ] Canlı sınıf hesabında **Kaydet ve çık** sonrasında eşitlemenin tamamlandığını kontrol edin. Aynı profili ikinci cihazda açın ve son taslağı karşılaştırın.
- [ ] Başka öğrenciye geçince önceki öğrencinin dosyalarının ve postalarının görünmediğini doğrulayın.
- [ ] Öğretmen ekranında gün, ipucu sayısı ve son sorunu öğrenci ekranıyla karşılaştırın.
- [ ] En az iki katılımcının gözlemlerini kaydedin. Hatalı retleri tekrarlanabilir testlere dönüştürüp düzeltin.

3–5. günleri önizlemeden çıkarma kararı sınıf gözleminden sonra verilecek. Bu deneme için öğrenci adı, gerçek e-posta adresi veya belge içeriği kaydetmeyin.
