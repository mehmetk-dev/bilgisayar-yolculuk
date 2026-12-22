# Çınar Market · Mağaza sorumlusu

**Öğretmen kılavuzu** · Bu belge teslimlerin cevaplarını içerir. Öğrenciler [dersler sayfasında](../dist/index.html) **İş Hayatı Simülasyonu → Mağaza sorumlusu** kartından başlar. Doğrudan erişim için sayfa adresinin sonuna `#is/magaza` eklenebilir.

Öğrenci mağaza müdürü Selin Akın’ın verdiği işleri beş iş gününde tamamlar. Depo görevlisi Bora, Ova Tedarik ve müşteri Deniz Kaya ile yazışır. Adresler ve şirketler kurgusaldır. Tüm gönderimler sanal posta kutusunda gerçekleşir.

Büro personeli çalışmasını tamamlama şartı yoktur. İki mesleğin kayıtları ayrıdır. Her gün üç ipucu vardır. **Kaydet ve çık** ile yarım kalmış çalışmaya dönülebilir. **Bu günü baştan başlat** açık gündeki dosyaları ve ipuçlarını sıfırlar, önceki günleri korur. Taslaklar tablo hücrelerini, belge metnini, slayt metin ve grafiklerini, dosya yerlerini ve hazırlanmakta olan iletiyi içerir. Pencere konumu, açık filtre görünümü ve gelişmiş görsel biçimlendirmeler saklanmaz.

## Öğretmenin gözlemleyeceği beş iş günü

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

İlk slaytta mağaza adı yer alır. İkinci slaytta **Ekle → Grafik → Satış tablosundan al** seçeneği, Belgeler’deki güncel Hafta.xlsx dosyasından dört net tutarı okur. Üçüncü slaytta net toplam ve iade tutarı belirtilir. Müdürün adresine hem Excel hem sunu eklenir. Başarılı teslimden sonra öğrenci adına başarı belgesi ve beceri karnesi yazdırılabilir.

## Sınıf kontrolü

- Öğretmen `#ozet` ekranında mağaza ile büro günlerini, kullanılan ipucu sayılarını ve son teslim sorunlarını ayrı görür.
- İki öğrenci aynı bilgisayarı kullanıyorsa her biri kendi profiliyle başlamalıdır. Misafir profili ortaktır.
- Canlı sınıfta cihaz değişikliğini denemeden önce ilk cihazda eşitlemenin tamamlandığını kontrol edin. Canlı Supabase ile bu deneme henüz yapılmadı.
- Otomatik sınamalar için `npm run test:simulasyon` çalıştırılır. İlk iki mesleği aynı tarayıcı profilinde art arda oynatır. Yalnızca mağaza arayüzü için derlemeden sonra `node tools/simulasyon-arayuz-test.mjs --market` kullanılabilir.
