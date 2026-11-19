# MEB Bilgisayar İşletmenliği kurs programı ile eşleştirme

Bu tablo, sitedeki haftaların MEB Bilgisayar İşletmenliği kurs programının hangi modülüne karşılık geldiğini gösterir. Plan yazarken, denetimde ya da "bu konu nerede?" sorusunda kullanılır.

- **Modül saatlerinin kaynağı** Merzifon Şehit Abdulmuttalip Kesikbaş Halk Eğitimi Merkezi’nin 15.12.2025 tarihli *Bilgisayar İşletmenliği (Operatörlüğü) Kursumuz* duyurusunda altı modül toplam 163 ders saati, Elektronik Tablolama modülü 35 ders saati olarak belirtiliyor. Aşağıdaki MEB saatleri bu duyurudan alınmıştır. [Merzifon HEM duyurusu](https://merzifonhem.meb.k12.tr/icerikler/bilgisayarisletmenligioperatorlugukursumuz_16954823.html)
- **Kurs kapsamı** Avcılar Halk Eğitimi Merkezi’nin *Bilgisayar İşletmenliği Kursu* duyurusu kursun amaçlarını ve işlenen konu alanlarını açıklar. [Avcılar HEM duyurusu](https://avcilarhem.meb.k12.tr/icerikler/bilgisayarisletmenligikursu_16814249.html)
- **Özel öğretim kurs programı** MEB Özel Öğretim Kurumları Genel Müdürlüğünün *Bilgisayar İşletmeni Yetiştirme Kurs Programı* TTK’nin 02.09.2019 tarihli ve 25 sayılı kararıyla kabul edilmiştir. Program, özel öğretim kursları için 42 saat teorik ve 118 saat uygulamalı eğitim olmak üzere toplam 160 ders saati öngörür. [2019 programı, PDF’nin 2. ve 4. sayfaları](https://ookgm.meb.gov.tr/meb_iys_dosyalar/2019_09/03164428_Bilgisayar_YYletmeni_YetiYtirme_Kurs_ProgramY_2019_25.pdf)
- **Sitedeki süre** Alıştırma, parkur, ödev, bağımsız Office görevi ve test dahil olmak üzere derslerin `minutes` alanlarının toplamıdır. Bir ders saati 40 dakika kabul edilmiştir. Sonuç, sınıftaki anlatımın ve ek tekrarın süresini içermez.

| MEB modülü | MEB (ders saati) | Sitedeki haftalar ve dersler | Sitedeki süre |
|---|---|---|---|
| Bilgisayara Giriş (Windows) | 52 | 1–7. hafta tamamı; 8. haftadan Program kurma, Yazıcı ve sürücüler, İnternet kesildi, İşletim sistemleri, İşletim sistemi kurulumu | 1962 dk ≈ 49 saat |
| İnternet ve E-posta Yönetimi | 22 | 8. hafta (güvenlik ve Windows dersleri dışında; modem ve Wi-Fi şifresi dahil), 9. hafta, 13. hafta (örnek kurs başvurusu dahil, Çerezler dışında), 14. hafta | 1426 dk ≈ 36 saat |
| Bilgi Güvenliği Bilinçlendirme | 17 | 15. hafta tamamı; 8. haftadan URL okuma, İnternetteki tuzaklar, Windows Güvenliği araçları (Virüs taraması, güvenlik duvarı ve Disk Temizleme), Virüsler ve antivirüs; 13. haftadan Çerezler; Ek: İnternette güvenlik | 460 dk ≈ 12 saat |
| Kelime İşlemci (Word) | 22 | 10. hafta, bağımsız duyuru hazırlama görevi dahil | 756 dk ≈ 19 saat |
| Elektronik Tablolama (Excel) | 35 | 11. hafta, bağımsız harcama takibi görevi dahil | 698 dk ≈ 17 saat |
| Sunu Hazırlama (PowerPoint) | 15 | 12. hafta, bağımsız üç slayt sunma görevi dahil | 532 dk ≈ 13 saat |
| Genel (modül dışı) | – | Ek: Yapay zekâ, Yazma hızı, Büyük parkur, Kurs bitirme sınavı | 122 dk ≈ 3 saat |
| **Toplam** | **163** | | **5956 dk ≈ 149 saat** |

## Ne anlama geliyor?

- **İnternet/E-posta** MEB saatini aşıyor. **Windows** 52 saatin 49'unu karşılıyor. Kalan süre gerçek bilgisayarda ek tekrarla doldurulabilir. Süreler, tabloda belirtilen ders kapsamları için `WEEKS` içindeki `minutes` değerlerinden hesaplanmıştır. Her ders bu toplamda yalnızca bir modüle atanmıştır. 8. haftadaki Windows Güvenliği araçları gibi bazı dersler birden çok MEB konusuna değinir.
- **Excel** (35 saatin 17'si), **Word** (22'nin 19'u) ve **PowerPoint** (15'in 13'ü) sitede MEB saatinin altında kalıyor. Haftalık ödevler (`odevler.js`) ve bağımsız Office görevleri (`office-pratik.js`) sitedeki süreye dahildir. Kalan süre gerçek Office programında ek uygulamalarla doldurulabilir.
- **Bilgi güvenliği** 15. hafta eklenince 17 saatin 12'sine çıktı. Kalan süre sınıfta tartışma ve örnek olaylarla doldurulabilir.

## Modüllerin alt konuları ve karşılığı

| MEB konusu | Ders (hafta) |
|---|---|
| Bilgisayarı açma-kapama, fare, klavye | Açma-kapama, Fare, Klavye, On parmak (1–2) |
| Masaüstü, Başlat, pencereler, görev çubuğu | 5. hafta dersleri ve 1. hafta ödevi (duyurudan dersliği bulma, yazıyı büyütme ve küçültülen pencereye dönme) |
| Dosya ve klasör işlemleri, sıkıştırma | 6. hafta ve zip (sıkıştırma) alıştırması. 5–6. hafta ödevleri (Ödevlerim klasörünü hazırlama, 3. haftanın Randevu notunu kopyalayıp iki konumdan açma) |
| Masaüstüne kısayol, ekran ayarları | Kısayol, ekran ayarı ve geri yükleme (7) |
| Denetim Masası, Ayarlar, kullanıcı hesabı | Ayarlar, Denetim Masası, Şifre ve PIN (7) |
| Sistem Geri Yükleme, Dosya Geçmişi | Kısayol, ekran ayarı ve geri yükleme (7) |
| Donanım birimleri | Donanım dersi (3B), Kasanın içi, Portlar ve 4. hafta ödevi (fareyi kontrol etme, yazılı destek notu) |
| Yazıcı ve sürücü, program kurma | 8. hafta |
| Web tarayıcı, arama, indirme | 8. ve 13. hafta |
| Web formu ve dosya yükleme | Bir kursa başvurun (13. hafta). Word formunu örnek bilgilerle doldurma, PDF yükleme ve başvuru numarasını doğrulama |
| E-posta | 9. hafta |
| Parola, zararlı yazılım, güvenli internet | URL okuma, Virüsler (8), İnternette güvenlik (Ek), 15. hafta |
| Yedekleme, iki adımlı doğrulama, sosyal medya, kişisel veriler | 15. hafta |
| Word: biçimlendirme (yazı tipi adı dahil), numaralandırma, Paragraf penceresi (ilk satır girintisi, önce/sonra aralık, satır aralığı), sekme durakları, kenarlık ve gölgelendirme, stiller ve içindekiler tablosu, sütunlar, tablo (Tablo Stilleri, hücre gölgelendirme), resim, metin kutusu ve WordArt, sayfa düzeni (özel kenar boşlukları; Tasarım: filigran, sayfa kenarlıkları), üst/alt bilgi, sayfa numarası, dipnot, köprü, yazdırma (kopya, sayfa aralığı), adres mektup birleştirme, değişiklikleri izleme ve açıklama (kabul et / reddet), belgeyi parolayla koruma, MEB sınav provası | 10. hafta |
| Excel: hücre biçimlendirme (yazı tipi, kenarlık, dolgu, hizalama, ondalık), yüzde ve mutlak başvuru ($, F4), formüller, işlevler (TOPLA, ORTALAMA, EĞER, DÜŞEYARA, ETOPLA, YUVARLA, metin işlevleri, BAĞ_DEĞ_SAY, BAĞ_DEĞ_DOLU_SAY, BOŞLUKSAY), tarih işlevleri (BUGÜN, ETARİHLİ, YIL), grafik, sıralama, filtre, alt toplam (ALTTOPLAM), koruma, yazdırma | 11. hafta |
| PowerPoint: slayt, tasarım ve Arka Planı Biçimlendir, yazı rengi ve hizalama, resim (boyut, Kırp), geçiş (Sonra:, Tümüne Uygula), animasyon (giriş, vurgu, çıkış; Animasyon Bölmesi, Başlangıç / Süre / Gecikme), Asıl Slayt, tablo, grafik, şekil, WordArt, video, köprü ve eylem düğmesi, üst/alt bilgi (tarih, slayt numarası), konuşmacı notları, görünümler (Not Sayfası, Okuma, Slayt Sıralayıcı), gösteride kalem ve vurgulayıcı, Zamanlamaları Prova Et, dinleyici notları yazdırma, PDF (Dışarı Aktar) ve PowerPoint Gösterisi (.ppsx), sunum, MEB sınav provası | 12. hafta |
