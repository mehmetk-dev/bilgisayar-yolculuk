# Çınar Market · Mağaza sorumlusu

**Öğretmen kılavuzu** · Bu belge teslimlerin cevaplarını içerir. Öğrenciler [dersler sayfasında](../dist/index.html) **İş Hayatı Simülasyonu → Mağaza sorumlusu** kartından başlar. Doğrudan erişim için sayfa adresinin sonuna `#is/magaza` eklenebilir.

Öğrenci mağaza müdürü Selin Akın’ın verdiği işleri 20 iş gününde tamamlar. Depo görevlisi Bora, Ova Tedarik ve müşteri Deniz Kaya ile yazışır. Adresler ve şirketler kurgusaldır. Tüm gönderimler sanal posta kutusunda gerçekleşir.

Büro personeli çalışmasını tamamlama şartı yoktur. İki mesleğin kayıtları ayrıdır. Her gün üç ipucu vardır. **Kaydet ve çık** ile yarım kalmış çalışmaya dönülebilir. **Bu günü baştan başlat** açık gündeki dosyaları ve ipuçlarını sıfırlar, önceki günleri korur. Taslaklar tablo hücrelerini, belge metnini, slayt metin ve grafiklerini, dosya yerlerini ve hazırlanmakta olan iletiyi içerir. Pencere konumu, açık filtre görünümü ve gelişmiş görsel biçimlendirmeler saklanmaz.

## İlk haftanın beş iş günü

| Gün | Görev | Teslim | Özellikle gözlenecek beceri |
| --- | --- | --- | --- |
| 1 | Barkod ve raf sayımı | Müdüre düzeltilmiş Excel eki | Aynı ürünü iki kez saymadan depo notuyla karşılaştırma |
| 2 | Stok ve sipariş | Tedarikçiye iki satırlık sipariş | Filtre uygulama, kalan stokla sipariş miktarını ayırma |
| 3 | Kampanya değişikliği | Müdüre Excel ve PDF | Sonradan gelen indirimi her iki dosyaya yansıtma |
| 4 | Kısmi iade | Müşteriye fiş numarasıyla geri ödeme tutarı | Fişteki gerçek satış fiyatını kullanma, iç kayıtları koruma |
| 5 | Haftalık kapanış | Müdüre Excel ve üç slaytlık sunu | İadeyi bir kez düşme, net satışları grafiğe aktarma |

## 1. gün · Açılış sayımı

Öğrenci Belgeler’deki Sayım.xlsx dosyasını depo iletisiyle karşılaştırır. Bal iki kez girilmiştir. Bir fazla kaydın tüm hücreleri temizlenmeli ve çay adedi 8’den 9’a düzeltilmelidir. Doğru tabloda 4 ayrı barkod ve 38 ürün kalır. Gönderilen Excel kopyası denetlenir.

| Barkod | Ürün | Açılış adedi | Birim fiyat |
| --- | --- | ---: | ---: |
| 8101 | Kahve | 12 | 120 TL |
| 8102 | Çay | 9 | 80 TL |
| 8103 | Bal | 7 | 150 TL |
| 8104 | Zeytinyağı | 10 | 240 TL |

## 2. gün · Rafları tamamlamak

Stok.xlsx açılış adetlerini önceki günün onaylı sayımından alır. D2–D5’te başlangıçtan satış düşülür. Öğrenci filtreyi açıp D sütununda yalnızca 2 ve 3 değerlerini gösterir. Doğru filtre sonucunda sipariş biçimini açıklayan ileti gelir.

| Ürün | Açılış | Satış | Kalan | Sipariş |
| --- | ---: | ---: | ---: | ---: |
| Kahve | 12 | 10 | 2 | 10 |
| Çay | 9 | 3 | 6 | 0 |
| Bal | 7 | 4 | 3 | 9 |
| Zeytinyağı | 10 | 2 | 8 | 0 |

Sadece 5’in altındaki kalemler 12’ye tamamlanır. Öğrenci hesap tablosunu kaydeder. Tedarikçiye ek göndermeden ayrı satırlarda “Kahve 10 adet” ve “Bal 9 adet” yazar.

## 3. gün · Kampanya afişi

Kampanya.xlsx dosyasında her iki ürün de başlangıçta %10 indirimlidir. D2 ve D3’e örneğin `=B2*(1-C2)` ve `=B3*(1-C3)` yazılabilir. İlk kayıt doğruysa müdür kahvenin indirimini %20’ye çıkarır. Kahve 108 TL’den 96 TL’ye iner. Bal 135 TL kalır.

Öğrenci güncellenmiş tabloyu tekrar kaydeder. Word’de Çınar Market başlıklı bir afiş hazırlar, her ürün ile fiyatını aynı satırda yazar ve PDF kopyasını oluşturur. Müdürün adresine bir Excel dosyası ve bir PDF gider. Eski fiyatlı eki sonradan diskte düzeltmek yeterli değildir. Eki de değiştirmek gerekir.

## 4. gün · Kısmi iade

Kampanyada 5 kahve ve 4 bal satılmıştır. Müşteri CM-104 numaralı fişten iki kahveyi geri getirir. İade.xlsx dosyasında D2’ye 2 girilir. E2’de `=B2*D2` ile 192 TL, F2’de `=C2+D2` ile 9 adet hesaplanır. Müşteriye ek göndermeden fiş numarası ve 192 TL tutarı iletilir. İç stok tablosu müşteriye veya tedarikçiye gönderilirse sistem düzeltme ister.

## 5. gün · Haftalık kapanış

Hafta.xlsx önceki kampanya ve iade sonuçlarını kullanır. D2–D5 her ürünün net satışını, D6 toplamı verir. Sabit sayıların ve girdilere bağlı olmayan formüllerin kabul edilmemesi için ikinci bir veri kümesiyle hesap tekrar edilir.

| Ürün | Brüt satış | İade | Net satış |
| --- | ---: | ---: | ---: |
| Kahve | 1.680 TL | 192 TL | 1.488 TL |
| Çay | 240 TL | 0 TL | 240 TL |
| Bal | 1.140 TL | 0 TL | 1.140 TL |
| Zeytinyağı | 480 TL | 0 TL | 480 TL |
| **Toplam** | **3.540 TL** | **192 TL** | **3.348 TL** |

İlk slaytta mağaza adı yer alır. İkinci slaytta **Ekle → Grafik → Satış tablosundan al** seçeneği, Belgeler’deki güncel Hafta.xlsx dosyasından dört net tutarı okur. Üçüncü slaytta net toplam ve iade tutarı belirtilir. Müdürün adresine hem Excel hem sunu eklenir. Başarılı teslimden sonra haftalık özet ve 6. güne geçiş açılır.

## İkinci haftadan itibaren mağaza masası

Beş günü daha önce bitiren öğrenci aynı profilden 6. güne geçer. **Stok kartı** satılabilir adedi ve hareketleri, **Kasa** giriş çıkışları, **Ay planı** tamamlanan ve kalan günleri gösterir. İlk hafta satışından gelen 3.348 TL net tutar devir kabul edilir. 192 TL iade tekrar düşülmez. Açılışta 9 kahve, 6 çay, 8 bal ve 8 zeytinyağı vardır.

İnceleme formu onaylanınca yeni talep gelir. Excel dosyalarını Belgeler’de aynı adla kaydedin. **Çalışmayı kontrol et** ile kayıtlı dosyaları inceleyin. Gönderimde gerçek ekler ayrıca kontrol edilir. Bir revizyon geldiğinde son PDF’yi farklı adla kaydetmek eski ve yeni sürümleri ayırmayı kolaylaştırır.

| Gün | Karar ve sonuç | Teslim |
| --- | --- | --- |
| 6 | M6 için 18 ürün kabul, iki hasarlı çay ret. Ödeme 1.580 TL. Rafta 49 adet. | Müdüre Kabul.xlsx. |
| 7 | Normal fiyatlı satış 2.430 TL. Taslak 240 fazla. Rafta 31 adet. | Kasa ekibine Z-07 ve Satış.xlsx. |
| 8 | F82 fotoğrafı ikinci bir kayıp sayılmaz. Fire üç ürün ve 190 TL maliyet. Kasa değişmez. | Depoya Fire.xlsx. |
| 9 | Beş kahve kalır. Ada hedefi tutturmaz. Ova 10 paket 700 TL, Kent 12 paket 780 TL. | Müdüre Alım.xlsx ve maliyet veya stok gerekçesi. |
| 10 | M10 ilk saat 09.00 ve K1. Sevk değişikliği 11.30 ve K2. | Seçilen firmaya son PDF. Satın alma ödemesi yapılır. |
| 11 | Beş set için 10 ürün düşer. Satış 1.200 TL, toplam indirim 150 TL. | Müdüre Set.xlsx. |
| 12 | CM-212 için bir kahve ve bir bal geri gelir. İade 240 TL. Net set satışı 960 TL. | Dönüş.xlsx içeride kalır. Müşteriye özel PDF. |
| 13 | T13 ile üç kahve ve iki çay Sahil şubesine gider. Kasa hareketi oluşmaz. | Transfer.xlsx içinde yalnız iki açık talebi filtreleyip depoya gönderin. |
| 14 | İki bal ayrılır. İlk kod B17, üreticinin düzelttiği kod B71. Satılabilir bal iki adet. | Depoya yalnız düzeltilmiş karantina PDF’si. |
| 15 | Müşteriye B71 için fiş ile danışmaya başvuru bilgisi verilir. | Müşteri PDF’sine stok ve tedarikçi bilgisi eklenmez. |
| 16 | B71’in yerine B82 gelir. İki yeni bal eklenir, eski ürünler ikinci kez düşülmez. | Depoya Değişim.xlsx. |
| 17 | Kayıtlı yağ 9, fiziksel 8. Maliyet farkı 160 TL. | Sayım farkı.xlsx içeride kalır. Müdüre S17 tutanak PDF’si. |
| 18 | Giriş 6.978 TL, net satış 6.738 TL. Alışlar ve 240 TL iade kasadan düşer. | Kasa ekibine Kasa.xlsx. |
| 19 | Net satış grupları 3.348, 2.430 ve 960 TL. | Müdüre Net satış.xlsx ve üç slayt. İkinci slayt grafik, üçüncü giriş, çıkış ve bakiye. |
| 20 | Ocak kapanış klasöründeki tutanak, mutabakat ve sunu ZIP içinde saklanır. | Müdüre toplu PDF. Depo ve kasa Gizli alanında. Müşteri fişi ve ZIP gönderilmez. |

### Seçimin ay sonuna etkisi

| Tedarikçi | Kahve | Çay | Bal | Yağ | Toplam adet | Nakit çıkışı | Kasa |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Ova | 8 | 4 | 4 | 8 | 24 | 2.520 TL | 4.458 TL |
| Kent | 10 | 4 | 4 | 8 | 26 | 2.600 TL | 4.378 TL |

Öğrencilerden iki mağazanın net satışı aynıyken neden farklı kasa ve stokla kapandığını açıklamalarını isteyin. 20. gün sonunda başarı belgesi ve dört haftalık beceri karnesi yazdırılabilir.

## Sınıf kontrolü

- Öğretmen `#ozet` ekranında mağaza ile büro günlerini, kullanılan ipucu sayılarını ve son teslim sorunlarını ayrı görür.
- İki öğrenci aynı bilgisayarı kullanıyorsa her biri kendi profiliyle başlamalıdır. Misafir profili ortaktır.
- Canlı sınıfta cihaz değişikliğini denemeden önce ilk cihazda eşitlemenin tamamlandığını kontrol edin. Canlı Supabase ile bu deneme henüz yapılmadı.
- Otomatik sınamalar için `npm run test:simulasyon` çalıştırılır. İlk iki mesleği aynı tarayıcı profilinde art arda oynatır. Yalnızca mağaza arayüzü için derlemeden sonra `node tools/simulasyon-arayuz-test.mjs --market` kullanılabilir.
