# 20. hafta sonrası planı — İş Hayatı Simülasyonu (Sadeleştirilmiş Plan)

**Durum** · Sadeleştirilmiş uygulama taslağı. Kodlama henüz başlamadı.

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
| **Faz 3** | 3 ek meslek (Mağaza, Apartman Yönetimi, Otel / Ön Muhasebe) | Meslek başına ~2,5–3 saat | Ortak görev motorunun Faz 2'de oturması |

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

Sınıf denemesi sorunsuz geçerse aynı mesleğe 3 gün daha eklenerek tam bir iş haftası oluşturulur:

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

## 4. Faz 3 — Ek Meslekler (Mevcut Ofis Araçlarıyla %100 Uyumlu)

Yeni arayüz veya özel donanım ekranı gerektirmeyen, doğrudan mevcut simülasyon uygulamalarıyla çalışan 3 meslek:

1. **Apartman / Site Yöneticisi (Çamlık Sitesi · Kolay-Orta):** Aidat tablosunda ödemeyenleri filtreleme (`Excel`), genel kurul duyurusu hazırlama (`Word` → `PDF`), gelir-gider özetini komşulara `Gizli (Bcc)` ile kişisel verileri ifşa etmeden gönderme (`E-posta`).
2. **Mağaza Sorumlusu (Çınar Market · Orta):** Stok listesinde mükerrer barkodu temizleme ve azalan ürünleri filtreleme (`Excel`), indirim afişi hazırlama (`Canva` benzetimi veya `Word`), iade tutarını düşüp haftalık net satış raporu gönderme (`Excel` + `E-posta`).
3. **Ön Muhasebe / Resepsiyon (Ufuk Ofis veya Mavi Kıyı Otel · Zor):** Gelir-gider mutabakatında hatalı satırı bulma, KDV/oran hesaplı teklif taslağını PDF yapma, vadesi geçen müşteriye nazik hatırlatma postası gönderme.

---

## 5. Mevcut Kod Tabanıyla Bağlantı ve Kayıt Mimarisi

Simülasyon mevcut sistemi bozmadan, en az yeni kodla şu dosyalara bağlanır:

| Mevcut dosya | Nasıl kullanılacak / ne eklenecek? |
| --- | --- |
| [index.js](../src/dersler/lessons/index.js) ve [app.js](../src/dersler/app.js) | Ana sayfaya kurs yüzdesini etkilemeyen ayrı **İş Hayatı Simülasyonu** giriş kartı ve `#is/buro/1` benzeri rota. |
| [desktop.js](../src/dersler/desktop.js) ve [vfs.js](../src/dersler/vfs.js) | Her iş günü başlangıcında temiz şirket masaüstünü kuran `seedJobDay(job, day, prevSummary)` yardımcısı ve gün içi değişiklikler için hafif VFS delta serileştiricisi. |
| [mail.js](../src/dersler/apps/mail.js), [word.js](../src/dersler/apps/word.js), [sheet.js](../src/dersler/apps/sheet.js) | Mevcut `mail-send`, `doc-save`, `doc-pdf`, `xl-save` olayları ve `deliverMail()` bildirimi doğrudan teslim/geri bildirim motoru olarak kullanılacak. |
| [okul.js](../src/okul.js) ve [okul.sql](../supabase/okul.sql) | İlerleme mevcut `pc` kaydının içindeki `sim` alanında (`store.sim`) tutulacak; `mergeField('pc', ...)` fonksiyonuna `sim` birleştirme kuralı eklenecek. |

### Neden `store.sim` + Checkpoint?
- **Veritabanı şeması değiştirmeden çalışır:** [okul.sql](../supabase/okul.sql) şu an `pc` alanını hem kaydediyor hem de öğretmen `ozet` sorgusunda otomatik döndürüyor. `store.sim` içinde yalnızca tamamlanan günler, ipucu sayıları, son takıldığı kontrol ve gün içi hafif metin/tablo deltası tutulursa öğrenci başına boyut **5–10 KB** altında kalır ([okul.js](../src/okul.js) içindeki 64 KB `keepalive` sınırına ve 5 MB `localStorage` kotasına takılmaz).
- **Farklı bilgisayardan devam:** Öğrenci ertesi ders sınıfta başka bir bilgisayara otursa bile adını seçtiğinde Supabase'den `pc.sim` gelir ve kaldığı iş gününden devam eder.
- **Öğretmen özeti (`#ozet`):** Ayrı bir öğretmen paneli yazmaya gerek kalmadan mevcut `#ozet` tablosunda simülasyona başlayan öğrencilerin yanında `Büro: Gün 2/2 · 1 ipucu` veya `Gün 2: PDF eki eksik` etiketi görünür.

---

## 6. Uygulama Sırası ve Kabul Ölçütleri

1. **S1 — Kayıt ve Checkpoint altyapısı:** `store.sim` veri yapısı, `okul.js` içinde `mergeField` desteği, aynı bilgisayarda iki farklı öğrenci arasında simülasyon dosyalarının karışmadığının doğrulanması.
2. **S2 — Görev kabuğu ve Yıldız Ticaret 1–2. Gün:** Ana sayfa kartı, sol görev/ipucu çekmecesi, **Bu günü baştan başlat** sıfırlama düğmesi, 1. gün klasörleme kontrolü ve 2. gün Word → PDF → E-posta teslim döngüsü.
3. **S3 — Otomatik doğrulama testi:** `tools/` altında hem doğru teslimleri (farklı taşıma/kaydetme yollarıyla) hem de eksik teslimlerde dönen iş arkadaşı mesajlarını doğrulayan hızlı test betiği (`node build.mjs` dahil).
4. **S4 — Sınıf gözlemi sonrası Faz 2'ye geçiş:** 2–3 mezun öğrencinin takıldığı yerler ve yanlışlıkla reddedilen geçerli çözümler düzeltildikten sonra 3–5. günlerin eklenmesi.

### Faz 1 Kabul Ölçütleri
- [ ] Simülasyona girip çıkmak öğrencinin 20 haftalık ders, sınav ve test yüzdesini değiştirmez.
- [ ] 1. günde sürükle-bırak, `Ctrl + X / V` ve sağ tık menüsüyle taşıma aynı sonucu verir.
- [ ] Eksik teslimde tamamlanan işler silinmez; yalnızca eksik olan kısım iş arkadaşı mesajıyla söylenir.
- [ ] 1. gün tamamlanıp 2. güne geçildiğinde (veya başka bilgisayardan oturum açıldığında) 1. günün klasör yapısı ve dosyaları eksiksiz gelir.
- [ ] Gün ortasında bir şeyler ters giderse öğrenci **Bu günü baştan başlat** ile önceki günlerini kaybetmeden o günü sıfırlayabilir.
- [ ] Aynı tarayıcıda öğrenci değiştirildiğinde önceki öğrencinin sanal masaüstü ve e-postaları görünmez.
- [ ] Öğretmen mevcut `#ozet` ekranından öğrencinin hangi günde olduğunu, kaç ipucu kullandığını ve nerede takıldığını görebilir.
