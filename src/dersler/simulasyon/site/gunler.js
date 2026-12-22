import { board, self, audience, offers, money, sum, units } from './defter.js';
import { sheet } from './tablolar.js';

const finance = 'hesap@camlik.ornek';
const inspector = 'denetim@camlik.ornek';
const F = (label,value,choices) => ({label,value,choices});
const pick = (label,choices,index) => F(label,choices[index],choices);
const list = (label,names,values) => names.map((name,i)=>F(name+' · '+label,values[i]));
const files = ['Daireler','Mali işler','Bakım'];
const mail = (to,terms,attachments=[],bcc=[]) => ({to,terms,attachments,bcc});
const group = (terms,attachments=[])=>mail(self,terms,attachments,audience);
const doc = (name,terms) => ({name,terms});
export const titles = [
  'Anahtar ve arşiv devri','Aidat tahakkuku','Banka hareketlerini eşleştir','Kısmi ödeme ve özel bildirim','İlk hafta mutabakatı',
  'Çift fatura incelemesi','Ortak su sayaçları','Arıza masası','Teklif ve garanti seçimi','Bakım takvimi değişikliği',
  'Eksik iş ve kabul tutanağı','Hakediş ve ödeme','Elektrik faturası itirazı','Yıllık bütçe taslağı','Toplantı çağrısı',
  'Katılım ve oy dökümü','Karar kaydı ve son ödemeler','Banka farkını kapat','Kurula mali sunum','Ay sonu devir dosyası',
];
export function assignment(day,l,selection,revised=false) {
  const {fee:f,opening,firm,repair,received,expense,cash,due,remaining} = l;
  const chosen = offers.find(o=>o.name===selection) || offers[1];
  const firmMail = firm.name.toLowerCase()+'@servis.ornek';
  const t = sheet(day,l);
  const x = ['xlsx'];
  const base = {title:titles[day-1],sheet:t};
  // Kurul ilk doğru taslağı gördükten sonra ikinci bir bildirim yollar.
  const revision = {
    10:{old:['11.00','13.00'],updates:['12.00','14.00'],message:'Servis bir saat gecikecek. Yeni aralık 12.00–14.00. Eski iki saati PDF’den kaldırın. Başlangıç saatini ileti metnine de yazın.'},
    15:{old:['Çam Salonu'],updates:['Göl Salonu'],message:'Çam Salonu kullanıma kapandı. Toplantı aynı saatte Göl Salonu’nda. PDF’de salonu değiştirin ve yeni salonu ileti metnine ekleyin.'},
  }[day];
  // Ön inceleme → uygulamada üretim → teslim. Son talep ilk incelemeden sonra gelir.
  function task(brief,source,fields,work,change,out,tip,extra={}) {
    if (revision && revised) {
      const {old,updates,message}=revision;
      extra.doc.terms=extra.doc.terms.filter(t=>!old.includes(t)).concat(updates);
      extra.forbidden.push(...old);
      out.terms.push(updates[0]);
      source.push(['Son değişiklik',...updates]);
      change=message+' '+change;
      tip='İlk PDF’yi göndermeyin. Güncel belgeyi farklı adla PDF yapın. Gizli alanını Bilgi / Gizli düğmesiyle açabilirsiniz.';
    }
    return {...base,brief,source,fields,work,change,out,tip,pending:revised?null:revision,...extra};
  }
  switch(day) {
    case 1:return task('İki blok ve 12 daireyi devralın. İmzalı devir fişini eski listeyle karşılaştırın.',
      [['Kaynak','Kayıt','Not'],['Banka','7.900 TL','Ekstre'],['Kasa','600 TL','Sayım fişi'],['Eski liste','8.600 TL','Düzeltilmeli'],['Taşınma','B6','Yeni sakin Mert'],['Karar 01',money(f),'Daire başına aidat']],
      [F('Doğrulanmış devir (TL)',opening),F('Eski listedeki fazla (TL)',100),F('Değişen daire','B6'),F('Yeni sakin','Mert')],
      'Belgeler’de Ocak klasörü açın. İçinde Daireler, Mali işler ve Bakım oluşturun. Masaüstündeki üç belgeyi ilgili alt klasörlere taşıyın.',
      'Kurul hatalı listeyi iptal etti. İletinin gövdesine gerçek devir tutarını ve değişen daire kodunu yazın. Kişi listesini eklemeyin.',
      mail(board,[opening,'B6']),'Ekstre ve sayım fişini toplayın. Dosyaları Kes ve Yapıştır ile taşıyın. Bakım planı Bakım’a, devir fişi Mali işler’e, liste Daireler’e gider.',
      {folders:files});
    case 2:return task('Aylık aidata önceki borcu ekleyin, peşin ödeme yapan dairenin alacağını düşün.',
      [['Kayıt','Devir','İşlem'],['A2',300,'Borç'],['B4',200,'Borç'],['B2',100,'Peşin ödeme'],['Diğer 9 daire',0,'Devir yok'],['Daire başı',f,'12 daire']],
      [F('Yeni aidatların toplamı',12*f),F('Net devir',400),F('B2 için tahakkuk',f-100),F('Tüm daireler toplamı',due)],
      'Aidat.xlsx içinde D2–D13’e her dairenin borcunu formülle yazın. D14’te toplamı alın.',
      'Hesap sorumlusu tabloyu ve ileti gövdesinde toplam tahakkuku istiyor. Kişisel tabloyu gruba göndermeyin.',
      mail(finance,[due],x),'B sütununa işaretli C devrini ekleyin. B2 dairesinin alacağı tabloda zaten eksidir.');
    case 3:return task('Ekstreyi dairelere dağıtın. Aynı işlem kodu ikinci defa sayılmaz. Parçalı ödemeleri birleştirin.',
      [['İşlem','Açıklama','TL'],['101','A1',f],['102','A2',f+100],['103','A4',f],['104','A5',400],['105','A5',f-400],['106','A6',f],['107','B1',f],['108','B2',f-100],['109','Referans R39',f],['109','Ekstre kopyası',f],['110','B5',f-300],['111','B6',f],['R39','B3 dekontu','Eşleşti']],
      [...list('yatan TL',units,l.amounts),F('Yinelenen kod','109'),F('Tekil tahsilat toplamı',sum(l.amounts))],
      'Word’de banka eşleştirme notu yazın. Metinde R39, B3, 109, A5 ve tekil tahsilat toplamı olsun. PDF olarak kaydedin.',
      'Denetçi mükerrer hareketi ayrıca sordu. Gövdede 109 kodunu ve R39 referansını açıklayın. Notu PDF ekleyin.',
      mail(inspector,['109','R39'],['pdf']),'Hiç ödeme gelmeyen daireye 0 yazın. A5 için 104 ve 105’i toplayın. 109’u bir kez sayın.',
      {doc:doc('Eşleştirme',['R39','B3','109','A5',sum(l.amounts)])});
    case 4:return task('Daire defterini inceleyin. Ödeme yapmayanlarla kısmen ödeyenleri ayırın. A2 özel bir döküm istedi.',
      [['İnceleme','Kural'],['Borç','Tahakkuk − ödenen'],['Kısmi','Ödenen ve kalan sıfırdan büyük'],['Kaynak','Daireler sekmesi']],
      [F('Hiç ödemeyen daire sayısı',2),F('Kısmi ödeyen sayısı',2),F('A2 kalan',200),F('Site toplam kalan',remaining)],
      'Bakiye.xlsx içinde D2–D13’e kalan borcu, D14’e toplamı yazın. Kalan sütununda sıfırları filtreleyip yalnızca borçlu dört daireyi gösterin. Kaydedin.',
      'A2’ye özel yanıt yazın. A2 kodu, yatırdığı tutar ve kalan borç yer alsın. Başka daire kodu veya ek kullanmayın.',
      mail('a2@camlik.ornek',['A2',f+100,200]),'Daireler sekmesinde A2 ve B5 kısmi ödemedir. Excel’de Filtre → Kalan listesinden yalnız 0 işaretini kaldırın.',{filter:true,privateUnit:'A2'});
    case 5:return task('İki gecikmiş ödeme geldi. İlk haftanın tahsilatını ve kapanış bakiyesini bulun.',
      [['Saat','Daire','Yeni ödeme'],['10.15','A3',f],['14.20','B5',300],['Önceki tahsilat','Tüm site',received],['Kasa','Önceki',cash]],
      [F('Bugün gelen',f+300),F('Toplam tahsilat',11*f),F('Kalan borç',due-11*f),F('Kasa kapanışı',opening+11*f)],
      'Tahsilat.xlsx içinde D2 ve D3’e güncellenmiş kişi toplamlarını yazın. D4’te yalnız bu iki daireyi toplayın.',
      'Kurula Excel ekleyin. Gövdede tüm sitenin tahsilatı, kalan borcu ve kasa kapanışını açıklayın.',
      mail(board,[11*f,due-11*f,opening+11*f],x),'İki dairenin eski ve yeni ödemelerini toplayın. D4 tüm sitenin toplamı değildir.');
    case 6:return task('Fatura defterini temizleyin. Aynı numaralı kopya ikinci kez ödenmemeli.',
      [['No','Kalem','Fatura','Bütçe'],['T-41','Temizlik',1800,2000],['B-12','Bahçe',650,600],['B-12','Tarama kopyası',650,'—'],['S-08','Sigorta',950,1000]],
      [F('Yinelenen fatura','B-12'),F('Tekil gider',3400),F('Bütçesini aşan kalem','Bahçe'),F('Aşım tutarı',50)],
      'Giderler.xlsx içinde D2–D4’e bütçeden kalanları, D5’e toplam farkı formülle yazın. Aşım negatif olmalı.',
      'Denetçiye Excel’i gönderin. Gövdede kopya numarasını, tekil gider toplamını ve bahçe aşımını açıklayın.',
      mail(inspector,['B-12',3400,50],x),'Üç ayrı gider var. Bütçeden faturayı çıkarın. Kopya 650 TL toplamı etkilemez.');
    case 7:return task('İki blok için ortak alan su faturasını endeks fişleriyle kontrol edin.',
      [['Blok','İlk','Son','Birim fiyat'],['A',1220,1260,12],['B',920,950,12],['Taslak fatura','—','—','960 TL']],
      [F('A tüketimi',40),F('B tüketimi',30),F('Doğru fatura',840),F('Taslak fazlası',120)],
      'Sayaç.xlsx içinde D2–D3’e tüketim, F2–F3’e tutar ve F4’e toplam formülü yazın.',
      'Düzeltme geldi. Muhasebeye tabloyu, doğru toplamı ve düşülen farkı gönderin.',
      mail(finance,[840,120],x),'Son endeksten ilk endeksi çıkarıp birim fiyatla çarpın. 960 TL ilk taslaktır.');
    case 8:return task('Üç bakım kaydını kurumun öncelik çizelgesine göre sıraya alın. Servis için yalnız gerekli konum ve kayıt bilgisini paylaşın.',
      [['Kod','Talep','İç öncelik'],['K17','B blok hidrofor arızası','P1 · bugün'],['K18','A blok kapı yayı','P2 · yarın'],['K19','Pano boyası','P3 · gelecek hafta']],
      [F('İlk kayıt','K17'),F('İkinci kayıt','K18'),F('Son kayıt','K19'),pick('İlk kaydı yönlendir',['Peyzaj','Teknik servis','Muhasebe'],1)],
      'Word’de K17 için B blok hidrofor servis talebi hazırlayın. P1 önceliğini yazıp PDF oluşturun. Diğer kayıtları ve sakin bilgilerini eklemeyin.',
      'Servis tek bir dosya istiyor. Konumu ve K17 kodunu ileti gövdesine de yazın.',
      mail('destek@servis.ornek',['K17','B blok'],['pdf']),'P1 ilk sıradadır. Talep yalnızca arızayı, bloğu, aciliyeti ve kayıt kodunu içersin.',
      {doc:doc('İş emri',['K17','B blok','hidrofor','P1']),forbidden:['K18','K19']});
    case 9:return task('K17 için bütçe 4.000 TL. En az 12 ay garantili iki uygun seçenekten birini seçin. Bu seçim sonraki günlerin tarihini ve giderlerini değiştirir.',
      [['Firma','İşçilik','Yol','Garanti','Ocak'],...offers.map(o=>[o.name,o.base,o.extra,o.months+' ay',o.arrival])],
      [F('Garanti nedeniyle elenen firma','Doruk'),pick('Önceliğiniz',['Düşük maliyet','Uzun garanti'],chosen.name==='Koru'?1:0),F('Seçilen firma',chosen.name,['Doruk','Ada','Koru']),F('Seçtiğiniz teklifin toplamı',chosen.base+chosen.extra)],
      'Teklifler.xlsx dosyasında her firmanın işçilik ve ulaşım bedellerini toplayarak D2–D4’ü doldurun. En ucuz teklifin garanti koşuluna dikkat edin.',
      'Kurula tabloyu, seçtiğiniz firmanın adını, garanti süresini ve toplam bedeli gönderin. Tercih gerekçenizi de yazın.',
      mail(board,[chosen.name,chosen.months,chosen.base+chosen.extra,chosen.name==='Ada'?'maliyet':'garanti'],x),'Düşük maliyet için Ada, uzun garanti için Koru uygundur. İletide “maliyet” veya “garanti” gerekçesini kullanın.');
    case 10:return task('Yüklenicinin kesin randevusunu duyurun. Eski tarih ve saati kullanmayın.',
      [['Gönderen','Tarih','Saat'],['İlk taslak','13 Ocak','09.00'],[firm.name,firm.arrival+' Ocak','11.00–13.00'],['Kapsam','B blok','Hidrofor']],
      [F('Kesin gün (sayı)',firm.arrival),F('Süre (saat)',2),pick('Gönderim kapsamı',['Tek daire','B blok','Tüm site'],1)],
      'B blok sakinlerine Word’de hidrofor bakım duyurusu hazırlayın. Firma, B blok, gün ve iki saat bilgisi olsun. PDF oluşturun.',
      'Kime alanına yönetimi, Gizli alanına sadece B blok listesini yazın. Gövdede bakım ve kesin gün olsun. PDF ekleyin.',
      mail(self,['bakım',firm.arrival+' Ocak'],['pdf'],[audience[1]]),'11.00 ve 13.00 saatlerini ayrı ayrı yazın. Bilgi / Gizli düğmesiyle gizli alıcı kutusunu açın.',
      {doc:doc('Bakım duyurusu',['B blok','hidrofor',firm.name,firm.arrival+' Ocak','11.00','13.00']),forbidden:['09.00','13 Ocak']});
    case 11:return task('K17 saha dönüşünde servis raporunu ve kabul koşullarını karşılaştırın. Üç kanıt da gelmeden ödeme açılmıyor.',
      [['Kanıt','Durum'],['Servis formu','Var'],['Etiket fotoğrafı','Var'],['Test tutanağı','Eksik'],['Ödeme talebi',money(repair)]],
      [F('Eksik belge','Test tutanağı'),F('Kanıt sayısı',2),pick('Ödeme kararı',['Öde','Beklet'],1),F('Bugün ödenecek',0)],
      'Eksik iş notunda firma adı, K17, test tutanağı ve ödemenin beklemede olduğunu belirtin. PDF hazırlayın.',
      'Firmaya sadece eksik iş notunu ekleyin. Gövdede K17 ve test tutanağı talebini tekrarlayın.',
      mail(firmMail,['K17','test tutanağı'],['pdf']),'Fatura tek başına yeterli değil. Notta “ödeme beklemede” ifadesini kullanın.',
      {doc:doc('Eksik iş',[firm.name,'K17','test tutanağı','beklemede'])});
    case 12:return task('Eksik belge geldi. Yükleniciye ayrılan tutarı ve kullanılmayan bütçeyi hesaplayın.',
      [['Kalem','Bilgi'],['Test tutanağı','T-71 · onaylı'],['Yüklenici',firm.name],['Sözleşme',repair],['Avans',0],['Tavan',4000]],
      [F('Belge kodu','T-71'),F('Ödenecek',repair),F('Bütçeden kalan',4000-repair),F('Ödeme sonrası kasa',cash-repair)],
      'Hakediş.xlsx dosyasında D2’ye sözleşmeden avansı düşün, F2’de tavan ile ödenecek tutarın farkını bulun.',
      'Muhasebeye tabloyu iletin. Gövdede firma, K17, T-71 ve ödeme tutarı olsun.',
      mail(finance,[firm.name,'K17','T-71',repair],x),'Dosyada D2 için B2−C2, F2 için E2−D2 işlemini kullanın. Ödeme önceki gün yapılmadı.');
    case 13:return task('Elektrik itirazı sonuçlandı. Eski faturayla düzeltme belgesini birlikte değerlendirin.',
      [['Kalem','İlk tahakkuk','İndirim'],['Ortak alan',1120,160],['Otopark',300,0],['Belge','EL-26','Düzeltme onaylı']],
      [F('İlk toplam',1420),F('İndirim',160),F('Net ödeme',1260),F('Ödeme sonrası kasa',cash-1260)],
      'Enerji.xlsx dosyasında D2 ve D3’e net tutarları yazın. D4’te toplamı alın.',
      'Denetçiye EL-26 kodunu, indirim tutarını ve net ödemeyi tabloyla gönderin.',
      mail(inspector,['EL-26',160,1260],x),'İndirim sadece ortak alan satırına uygulanır. Otopark tutarı aynen kalır.');
    case 14:return task('Gelecek yıl için düzenli gider planı hazırlayın. Tek seferlik bakım ile sigortayı bu beş kaleme eklemeyin.',
      [['Kalem','Aylık TL'],['Temizlik',1800],['Bahçe',650],['Su',840],['Elektrik',1260],['Yedek',500]],
      [F('Aylık toplam',5050),F('Yıllık toplam',60600),F('Yıllık yedek',6000),F('12 daire için kişi başı yıllık pay',5050)],
      'Bütçe.xlsx içinde D2–D6’ya yıllık tutarları yazın. D7’ye yıllık toplam formülü ekleyin.',
      'Kurul, tabloya ek olarak ileti gövdesinde yıllık tutarı ve yıllık yedek payını istiyor.',
      mail(board,[60600,6000],x),'Her aylık tutar 12 ile çarpılır. Yıllık toplamı 12 daireye bölün. Yedek bir kez hesaba girer.');
    case 15:return task('İki blok için kurul toplantısı organize edin. Salon değişikliği nedeniyle son rezervasyonu esas alın.',
      [['Sürüm','Tarih','Saat','Yer'],['Eski','24 Ocak','18.00','Lobi'],['Onaylı','25 Ocak','19.30','Çam Salonu'],['Gündem','Bütçe','Bakım','Oylama']],
      [F('Gün (sayı)',25),F('Saat','19.30'),F('Salon','Çam Salonu'),F('Gündem maddesi sayısı',3)],
      'Word’de davet hazırlayın. Onaylı tarih, saat, salon ve üç gündem maddesini ekleyin. PDF oluşturun.',
      'Kime yönetim, Gizli iki blok listesi olacak. Gövdede toplantı, gün ve saat yer alsın. Sadece davet PDF’sini ekleyin.',
      group(['toplantı','25 Ocak','19.30'],['pdf']),'Gizli adresleri noktalı virgülle ayırın. Güncel davetten eski salon ve saati kaldırın.',
      {doc:doc('Davet',['25 Ocak','19.30','Çam Salonu','bütçe','bakım','oylama']),forbidden:['Lobi','24 Ocak','18.00']});
    case 16:return task('Hazırun listesinden aynı daire adına iki oy kullanılmasını önleyin. Bu örnekte karar için en az 5 evet aranır.',
      [['Blok','Evet','Hayır','Çekimser'],['A','A1 A2 A3 A4','A5','—'],['B','B1 B2','B3','B4'],['Mükerrer','A2 vekili','—','Asıl katıldı']],
      [F('Tekil katılım',9),F('Evet',6),F('Katılmayan',3),pick('Sonuç',['Kabul','Ret'],0)],
      'Oylar.xlsx içinde E2 ve E3’e blok katılımlarını, E4’e genel katılımı formülle yazın.',
      'Kurula tabloyu ve gövdede katılım sayısını, evet sayısını ve kararı gönderin.',
      mail(board,[9,6,'kabul'],x),'A2 vekilini tekrar saymayın. Çekimser katılımı artırır. Blok satırlarında B ile D arasını toplayın.');
    case 17:return task('Karar defterine yeni ödeme bilgilerini işleyin. Kalan borcu yalnızca ilgili daireyle paylaşın.',
      [['Daire','Eski borç','Bugün yatan'],['A2',l.debts[1],200],['B4',l.debts[9],f],['Karar','K-06','60.600 TL yıllık bütçe kabul edildi']],
      [F('Bugün gelen',f+200),F('A2 kalan',0),F('B4 kalan',200),F('Yeni kasa',cash+f+200)],
      'Son ödemeler.xlsx içinde D2 ve D3’e kalanları, D4’e toplamı yazın. Word’de K-06, bütçe, kabul ve yıllık tutarı içeren karar PDF’sini hazırlayın.',
      'B4’e özel ek içermeyen hesap yanıtı yazın. B4 kodu, bugün yatırdığı tutar ve kalan borç bulunsun. Karar belgesi ve tablo yönetimde kalacak.',
      mail('b4@camlik.ornek',['B4',f,200]),'A2 borcunu kapattı. K-06 kararı 60.600 TL bütçeye ilişkin. Karar dosyasına daire bilgisi yazmayın.',
      {privateUnit:'B4',doc:doc('Karar',['K-06','bütçe','kabul',60600])});
    case 18:return task('Kasa defterini hesap özetiyle karşılaştırın. Eksik banka hareketini belirleyin, gideri iki kez kaydetmeyin.',
      [['Kayıt','TL'],['Açılış',opening],['Tahsilat',received],['İşlenmiş giderler',expense],['Banka ve kasa toplamı',cash-60],['Hizmet fişi','BK-60']],
      [F('Defter bakiyesi',cash),F('Eksik gider',60),F('Düzeltilmiş gider',expense+60),F('Kesin bakiye',cash-60)],
      'Mutabakat.xlsx içinde F2’ye devir + gelir − gider − kesinti formülünü yazın.',
      'Denetçiye BK-60 kodu, fark ve kesin bakiye ile birlikte Excel dosyasını gönderin.',
      mail(inspector,['BK-60',60,cash-60],x),'Defterden bankayı çıkarın. E sütunundaki kesinti henüz D içindeki giderlere dahil değil.');
    case 19:return task('Denetim sunusu için giderleri dört grupta birleştirin. Çift kayıt ve geçmiş taslak tutarlarını dışarıda bırakın.',
      [['Grup','Bileşenler'],['Hizmet','Temizlik, bahçe, sigorta'],['Tüketim','Su ve elektrik'],['Bakım',firm.name],['Banka','Hizmet fişi']],
      [F('Hizmet toplamı',3400),F('Tüketim',2100),F('Bakım',repair),F('Genel gider',expense)],
      'Dağılım.xlsx dosyasında D2–D5’e B ve C toplamlarını, D6’ya genel toplamı yazın. Üç slayt oluşturun. İlk başlık Çamlık Sitesi, ikincisi gider grafiği, üçüncüsü tahsilat, gider ve kasa tutarları olsun.',
      'Kurula yalnızca Excel ve sunuyu ekleyin. Gövdede Ocak ayı ve kapanış bakiyesi bulunsun.',
      mail(board,['Ocak',cash],['xlsx','pptx']),'Tabloyu kaydedin. Sunu’da Ctrl + M ile slayt ekleyip ikinci slaytta Ekle → Grafik → Gider tablosundan al komutunu kullanın.',
      {slides:true});
    case 20:return task('Ocak ayını kapatın. Özel belgeleri yönetim arşivinde tutun. İki blok için yalnızca toplu mali sonuçları paylaşın.',
      [['Denetim','Kaynak'],['Açılış ve hareketler','Kasa sekmesi'],['Açık bakiye','Daireler sekmesi'],['Arşiv','Belgeler → Ocak kapanış']],
      [F('Tahsilat',received),F('Toplam gider',expense),F('Kasa',cash),F('Kalan alacak',remaining)],
      'Ocak kapanış klasörünü ZIP olarak sıkıştırın. Ayrı bir Word belgesinde Çamlık Sitesi, Ocak, tahsilat, gider, kasa ve alacak başlıklarıyla dört tutarı yazın. Kişi veya daire belirtmeden PDF oluşturun.',
      'Kime yönetim, Gizli iki blok listesi. Gövdede Ocak ve kasa tutarını yazın. Yalnızca toplu özet PDF’sini ekleyin. ZIP içeride kalacak.',
      group(['Ocak',cash],['pdf']),'Dosyalar’da Ocak kapanış klasörüne sağ tıklayıp ZIP dosyasına sıkıştırın. Kasa = devir + tahsilat − gider. Alacak henüz kasaya girmez.',
      {archive:true,doc:doc('Ay sonu',['Çamlık Sitesi','Ocak','tahsilat',received,'gider',expense,'kasa',cash,'alacak',remaining])});
  }
}
