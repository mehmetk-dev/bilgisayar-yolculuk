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
    10:{old:['11.00','13.00'],updates:['12.00','14.00'],message:'Servis bir saat gecikecek. Yeni aralık 12.00–14.00. Eski iki saati PDF’den kaldırın. İleti metninde “bakım” sözcüğü, '+firm.arrival+' Ocak tarihi ve yeni başlangıç saati 12.00 yer alsın.'},
    15:{old:['Çam Salonu'],updates:['Göl Salonu'],message:'Çam Salonu kullanıma kapandı. PDF’de salonu Göl Salonu olarak değiştirin. İleti metninde “toplantı” sözcüğü, 25 Ocak tarihi, 19.30 saati ve Göl Salonu adı yer alsın.'},
  }[day];
  // Ön inceleme → uygulamada üretim → teslim. Son talep ilk incelemeden sonra gelir.
  function task(brief,source,fields,work,change,out,tip,extra={}) {
    if (revision && revised) {
      const {old,updates,message}=revision;
      extra.doc.terms=extra.doc.terms.filter(t=>!old.includes(t)).concat(updates);
      extra.forbidden.push(...old);
      out.terms.push(updates[0]);
      source.push(day===10
        ? ['Son değişiklik',firm.arrival+' Ocak',updates.join('–')]
        : ['Son değişiklik','25 Ocak','19.30',updates[0]]);
      work=message+' Word’de ilk taslağı düzeltin ve yeni bir adla PDF olarak kaydedin. '+work;
      if (day===10) change+=' Mesajda yeni başlangıç saatini de belirtin.';
      change+=' Yalnızca güncel PDF’yi ekleyin.';
      tip='İlk PDF’yi göndermeyin. Güncel belgeyi farklı adla PDF yapın. Gizli alanını Bilgi / Gizli düğmesiyle açabilirsiniz.';
    }
    change+=' E-postaya açıklayıcı bir konu yazın.';
    if (extra.forbidden && day!==8) work+=' PDF’de, e-posta konusunda ve mesajda şu bilgilere yer vermeyin → '+extra.forbidden.join(' · ')+'.';
    if (extra.privateUnit) {
      change+=' Konuda ve mesajda sakin adı kullanmayın. Daire kodu olarak yalnızca '+extra.privateUnit+' yazabilirsiniz.';
    } else if (out.bcc.length || day===8) {
      work+=' PDF’ye, e-posta konusuna veya mesaja sakin adı ya da daire kodu yazmayın.';
    }
    return {...base,brief,source,fields,work,change,out,tip,pending:revised?null:revision,...extra};
  }
  switch(day) {
    case 1:return task('İki blok ve 12 daireyi devralın. İmzalı devir fişini eski listeyle karşılaştırın.',
      [['Kaynak','Kayıt','Not'],['Banka','7.900 TL','Ekstre'],['Kasa','600 TL','Sayım fişi'],['Eski liste','8.600 TL','Düzeltilmeli'],['Taşınma','B6','Yeni sakin Mert'],['Karar 01',money(f),'Daire başına aidat']],
      [F('Doğrulanmış devir (TL)',opening),F('Eski listedeki fazla (TL)',100),F('Değişen daire','B6'),F('Yeni sakin','Mert')],
      'Belgeler’de Ocak klasörü açın. İçinde Daireler, Mali işler ve Bakım oluşturun. Masaüstündeki Daire listesi.docx dosyasını Daireler’e, Devir fişi.docx dosyasını Mali işler’e, Bakım planı.docx dosyasını Bakım’a taşıyın. İçerikleri değiştirmeyin.',
      'Kurul hatalı listeyi iptal etti. İletinin gövdesine gerçek devir tutarını ve değişen daire kodunu yazın. Kişi listesini eklemeyin.',
      mail(board,[opening,'B6']),'Ekstre ve sayım fişini toplayın. Dosyaları Kes ve Yapıştır ile taşıyın. Bakım planı Bakım’a, devir fişi Mali işler’e, liste Daireler’e gider.',
      {folders:files});
    case 2:return task('Aylık aidata önceki borcu ekleyin, peşin ödemeyi borçtan çıkarın. Excel’de peşin ödeme zaten eksi işaretlidir.',
      [['Kayıt','Devir','İşlem'],['A2',300,'Borç'],['B4',200,'Borç'],['B2',100,'Peşin ödeme'],['Diğer 9 daire',0,'Devir yok'],['Daire başı',f,'12 daire']],
      [F('Yeni aidatların toplamı',12*f),F('Net devir',400),F('B2 için tahakkuk',f-100),F('Tüm daireler toplamı',due)],
      'Aidat.xlsx içinde D2–D13’e her dairenin borcunu formülle yazın. D14’te toplamı alın.',
      'Hesap sorumlusu tabloyu ve ileti gövdesinde toplam tahakkuku istiyor. Kişisel tabloyu gruba göndermeyin.',
      mail(finance,[due],x),'B sütununa işaretli C devrini ekleyin. B2 dairesinin alacağı tabloda zaten eksidir.');
    case 3:return task('Ekstreyi dairelere dağıtın. Aynı işlem kodu ikinci defa sayılmaz. Parçalı ödemeleri birleştirin. Ödemesi olmayan daireler için 0 girin.',
      [['İşlem','Açıklama','TL'],['101','A1',f],['102','A2',f+100],['103','A4',f],['104','A5',400],['105','A5',f-400],['106','A6',f],['107','B1',f],['108','B2',f-100],['109','Referans R39',f],['109','Ekstre kopyası',f],['110','B5',f-300],['111','B6',f],['R39','B3 dekontu','Eşleşti']],
      [...list('yatan TL',units,l.amounts),F('Yinelenen kod','109'),F('Tekil tahsilat toplamı',sum(l.amounts))],
      'Word’de banka eşleştirme notu yazın. R39 referansını ve eşleştiği daire kodunu, yinelenen işlem kodunu, parçalı ödeme yapan dairenin kodunu ve tekil tahsilat toplamını belirtin. PDF olarak kaydedin.',
      'Denetçi mükerrer hareketi ayrıca sordu. Gövdede yinelenen işlem kodunu ve R39 referansını açıklayın. Notu PDF ekleyin.',
      mail(inspector,['109','R39'],['pdf']),'Hiç ödeme gelmeyen daireye 0 yazın. Önce işlem kodlarına, sonra daire kodlarına göre gruplandırın.',
      {doc:doc('Eşleştirme',['R39','B3','109','A5',sum(l.amounts)])});
    case 4:return task('Daire defterini inceleyin. Ödeme yapmayanlarla kısmen ödeyenleri ayırın. A2 özel bir döküm istedi.',
      [['İnceleme','Kural'],['Borç','Tahakkuk − ödenen'],['Kısmi','Ödenen ve kalan sıfırdan büyük'],['Kaynak','Daireler sekmesi']],
      [F('Hiç ödemeyen daire sayısı',2),F('Kısmi ödeyen sayısı',2),F('A2 kalan',200),F('Site toplam kalan',remaining)],
      'Bakiye.xlsx içinde D2–D13’e kalan borcu, D14’e toplamı yazın. Filtre’yi açın. Kalan sütununun listesinden yalnızca 0 işaretini kaldırın. Kaydedin.',
      'Yalnızca A2’ye eksiz yanıt gönderin. Mesajda A2 kodunu, dairenin ödediği tutarı ve kalan borcunu belirtin. Site toplamını paylaşmayın.',
      mail('a2@camlik.ornek',['A2',f+100,200]),'Kısmi ödemeleri bulmak için ödenen tutarla tahakkuku karşılaştırın. Excel’de Filtre → Kalan listesinden yalnız 0 işaretini kaldırın.',{filter:true,privateUnit:'A2'});
    case 5:return task('İki gecikmiş ödeme geldi. Toplam tahakkuk için Daireler sekmesini kullanın. İlk haftanın tahsilatını ve kapanış bakiyesini bulun.',
      [['Saat','Daire','Yeni ödeme'],['10.15','A3',f],['14.20','B5',300],['Önceki tahsilat','Tüm site',received],['Kasa','Önceki',cash]],
      [F('Bugün gelen',f+300),F('Toplam tahsilat',11*f),F('Kalan borç',due-11*f),F('Kasa kapanışı',opening+11*f)],
      'Tahsilat.xlsx içinde D2 ve D3’e her dairenin önceki ve yeni ödemelerinin toplamını yazın. D4’te yalnız bu iki daireyi toplayın.',
      'Kurula Excel ekleyin. Gövdede tüm sitenin tahsilatı, kalan borcu ve kasa kapanışını açıklayın.',
      mail(board,[11*f,due-11*f,opening+11*f],x),'İki dairenin eski ve yeni ödemelerini toplayın. D4 tüm sitenin toplamı değildir.');
    case 6:return task('Fatura defterini temizleyin. Aynı numaralı kopya ikinci kez ödenmemeli.',
      [['No','Kalem','Fatura','Bütçe'],['T-41','Temizlik',1800,2000],['B-12','Bahçe',650,600],['B-12','Tarama kopyası',650,'—'],['S-08','Sigorta',950,1000]],
      [F('Yinelenen fatura','B-12'),F('Tekil gider',3400),F('Bütçesini aşan kalem','Bahçe'),F('Aşım tutarı',50)],
      'Giderler.xlsx içinde D2–D4’e bütçeden kalanları, D5’e toplam farkı formülle yazın. Aşım negatif olmalı.',
      'Denetçiye Excel’i gönderin. Gövdede kopya numarasını, tekil gider toplamını ve bütçeyi aşan kalemin aşım tutarını açıklayın.',
      mail(inspector,['B-12',3400,50],x),'Faturaları numaralarına göre ayırın. Her kalemde bütçeden fatura tutarını çıkarın.');
    case 7:return task('İki blok için ortak alan su faturasını endeks fişleriyle kontrol edin.',
      [['Blok','İlk','Son','Birim fiyat'],['A',1220,1260,12],['B',920,950,12],['Taslak fatura','—','—','960 TL']],
      [F('A tüketimi',40),F('B tüketimi',30),F('Doğru fatura',840),F('Taslak fazlası',120)],
      'Sayaç.xlsx içinde D2–D3’e tüketim, F2–F3’e tutar ve F4’e toplam formülü yazın.',
      'Düzeltme geldi. Muhasebeye tabloyu ekleyin. Mesajda düzeltilmiş fatura tutarını ve ilk taslaktan düşülen farkı belirtin.',
      mail(finance,[840,120],x),'Son endeksten ilk endeksi çıkarıp birim fiyatla çarpın. 960 TL ilk taslaktır.');
    case 8:return task('Üç bakım kaydını en acil olandan başlayarak sıraya alın. Servis için yalnız gerekli konum ve kayıt bilgisini paylaşın.',
      [['Kod','Talep','İç öncelik'],['K19','Pano boyası','P3 · gelecek hafta'],['K17','B blok hidrofor arızası','P1 · bugün'],['K18','A blok kapı yayı','P2 · yarın']],
      [F('1. sıradaki kayıt kodu','K17'),F('2. sıradaki kayıt kodu','K18'),F('3. sıradaki kayıt kodu','K19'),pick('İlk kaydı yönlendir',['Peyzaj','Teknik servis','Muhasebe'],1)],
      'Word’de ilk sıraya aldığınız talep için iş emri hazırlayın. Kayıt kodunu, blok adını, arızalı ekipmanı ve öncelik kodunu yazıp PDF oluşturun. Diğer kayıtları ve sakin bilgilerini eklemeyin.',
      'Yalnızca iş emrini ekleyin. İleti gövdesine blok adını ve ilk kaydın kodunu yazın.',
      mail('destek@servis.ornek',['K17','B blok'],['pdf']),'Sıralama için iç öncelik sütunundaki zaman bilgilerini karşılaştırın.',
      {doc:doc('İş emri',['K17','B blok','hidrofor','P1']),forbidden:['K18','K19']});
    case 9:return task('K17 için bütçe 4.000 TL. Bütçeye uyan ve en az 12 ay garanti veren bir firma seçin. Bu seçim sonraki günlerin tarihini ve giderlerini değiştirir.',
      [['Firma','İşçilik','Yol','Garanti','Ocak'],...offers.map(o=>[o.name,o.base,o.extra,o.months+' ay',o.arrival])],
      [F('Garanti nedeniyle elenen firma','Doruk'),pick('Önceliğiniz',['Düşük maliyet','Uzun garanti'],chosen.name==='Koru'?1:0),F('Seçilen firma',chosen.name,['Doruk','Ada','Koru']),F('Seçtiğiniz teklifin toplamı',chosen.base+chosen.extra)],
      'Teklifler.xlsx dosyasında her firmanın işçilik ve ulaşım bedellerini toplayarak D2–D4’ü doldurun. Her teklifin garanti süresini kontrol edin.',
      'Kurula tabloyu ekleyin. Mesajda seçtiğiniz firmanın adını, garanti süresini ay olarak ve toplam bedeli belirtin. Gerekçenizi seçiminize göre “maliyet” veya “garanti” sözcüğüyle açıklayın.',
      mail(board,[chosen.name,chosen.months,chosen.base+chosen.extra,chosen.name==='Ada'?'maliyet':'garanti'],x),'Önce bütçe ve garanti koşullarını uygulayın. Kalan teklifleri önceliğinize göre karşılaştırın.');
    case 10:return task('Yüklenicinin kesin randevusunu duyurun. Eski tarih ve saati kullanmayın.',
      [['Gönderen','Tarih','Saat'],['İlk taslak','13 Ocak','09.00'],[firm.name,firm.arrival+' Ocak','11.00–13.00'],['Kapsam','B blok','Hidrofor']],
      [F('Kesin gün (sayı)',firm.arrival),F('Süre (saat)',2),pick('Gönderim kapsamı',['Tek daire','B blok','Tüm site'],1)],
      'Word’deki hidrofor bakım duyurusunda firma adını, B blok bilgisini, tarihi ve başlangıç ile bitiş saatlerini belirtin. Duyuruyu PDF olarak kaydedin.',
      'Kime alanına yönetimi, Gizli alanına yalnızca bakımdan etkilenen bloğun listesini yazın. Mesajda “bakım” sözcüğünü ve tarihi gün ve ay olarak belirtin.',
      mail(self,['bakım',firm.arrival+' Ocak'],['pdf'],[audience[1]]),'Başlangıç ve bitiş saatlerini saat.dakika biçiminde yazın. Bilgi / Gizli düğmesiyle gizli alıcı kutusunu açın.',
      {doc:doc('Bakım duyurusu',['B blok','hidrofor',firm.name,firm.arrival+' Ocak','11.00','13.00']),forbidden:['09.00','13 Ocak']});
    case 11:return task('K17 saha dönüşünde servis raporunu ve kabul koşullarını karşılaştırın. Üç kanıt da gelmeden ödeme açılmıyor.',
      [['Kanıt','Durum'],['Servis formu','Var'],['Etiket fotoğrafı','Var'],['Test tutanağı','Eksik'],['Yüklenici',firm.name],['Ödeme talebi',money(repair)]],
      [F('Eksik belge','Test tutanağı'),F('Teslim alınan kanıt sayısı',2),pick('Ödeme kararı',['Öde','Beklet'],1),F('Bugün ödenecek',0)],
      'Word’de eksik iş notu hazırlayın. Firma adını, K17 kodunu, eksik belgenin tam adını ve ödeme durumunu (“onaylı” veya “beklemede”) yazıp PDF oluşturun.',
      'Firmaya sadece eksik iş notunu ekleyin. Gövdede K17 kodunu belirtin ve eksik belgeyi tam adıyla isteyin.',
      mail(firmMail,['K17','test tutanağı'],['pdf']),'Kanıt sayısını bulurken yalnızca teslim edilmiş belgeleri sayın.',
      {doc:doc('Eksik iş',[firm.name,'K17','test tutanağı','beklemede'])});
    case 12:return task('Eksik belge geldi. Yükleniciye ayrılan tutarı ve kullanılmayan bütçeyi hesaplayın.',
      [['Kalem','Bilgi'],['Test tutanağı','T-71 · onaylı'],['Yüklenici',firm.name],['Sözleşme',repair],['Avans',0],['Tavan',4000]],
      [F('Belge kodu','T-71'),F('Ödenecek',repair),F('Bütçeden kalan',4000-repair),F('Ödeme sonrası kasa',cash-repair)],
      'Hakediş.xlsx dosyasında D2’de sözleşme tutarından avansı çıkarın. F2’de tavan ile ödenecek tutarın farkını bulun.',
      'Muhasebeye tabloyu iletin. Gövdede firma adını, K17 kodunu, onaylı tutanağın kodunu ve ödeme tutarını belirtin.',
      mail(finance,[firm.name,'K17','T-71',repair],x),'Dosyada D2 için B2−C2, F2 için E2−D2 işlemini kullanın. Ödeme öncesi bakiyeyi Kasa sekmesinden alın.');
    case 13:return task('Elektrik itirazı sonuçlandı. Eski faturayla düzeltme belgesini birlikte değerlendirin. Ödeme öncesi bakiyeyi Kasa sekmesinden alın.',
      [['Kalem','İlk tahakkuk','İndirim'],['Ortak alan',1120,160],['Otopark',300,0],['Belge','EL-26','Düzeltme onaylı']],
      [F('İlk toplam',1420),F('İndirim',160),F('Net ödeme',1260),F('Ödeme sonrası kasa',cash-1260)],
      'Enerji.xlsx dosyasında D2 ve D3’e net tutarları yazın. D4’te toplamı alın.',
      'Denetçiye tabloyu ekleyin. Mesajda düzeltme belgesinin kodunu, indirim tutarını ve net ödemeyi belirtin.',
      mail(inspector,['EL-26',160,1260],x),'İndirim sadece ortak alan satırına uygulanır. Otopark tutarı aynen kalır.');
    case 14:return task('Gelecek yıl için düzenli gider planı hazırlayın. Tek seferlik bakım ile sigortayı bu beş kaleme eklemeyin.',
      [['Kalem','Aylık TL'],['Temizlik',1800],['Bahçe',650],['Su',840],['Elektrik',1260],['Yedek',500]],
      [F('Aylık toplam',5050),F('Yıllık toplam',60600),F('Yıllık yedek',6000),F('Daire başına yıllık pay (12 daire)',5050)],
      'Bütçe.xlsx içinde D2–D6’ya yıllık tutarları yazın. D7’ye yıllık toplam formülü ekleyin.',
      'Kurul, tabloya ek olarak ileti gövdesinde yıllık tutarı ve yıllık yedek payını istiyor.',
      mail(board,[60600,6000],x),'Her aylık tutar 12 ile çarpılır. Yıllık toplamı 12 daireye bölün. Yedek bir kez hesaba girer.');
    case 15:return task('İki blok için kurul toplantısı düzenleyin. İlk inceleme formunu Onaylı satırına göre doldurun.',
      [['Sürüm','Tarih','Saat','Yer'],['Eski','24 Ocak','18.00','Lobi'],['Onaylı','25 Ocak','19.30','Çam Salonu'],['Gündem','Bütçe','Bakım','Oylama']],
      [F('Gün (sayı)',25),F('Saat','19.30'),F('Salon','Çam Salonu'),F('Gündem maddesi sayısı',3)],
      'Word’deki davete tarih, saat, güncel salon ve tüm gündem maddelerini yazın. Daveti PDF olarak kaydedin.',
      'Yönetimi Kime alanına yazın. İki blok listesini Gizli alanında noktalı virgülle ayırın. Mesajda “toplantı” sözcüğünü kullanın. Tarihi gün ve ay olarak yazın, saati ve güncel salonu belirtin.',
      group(['toplantı','25 Ocak','19.30'],['pdf']),'Gizli adresleri noktalı virgülle ayırın. Güncel davetten eski salon ve saati kaldırın.',
      {doc:doc('Davet',['25 Ocak','19.30','Çam Salonu','bütçe','bakım','oylama']),forbidden:['Lobi','24 Ocak','18.00']});
    case 16:return task('12 daireden her birini en fazla bir kez sayın. Asıl katıldıysa vekili saymayın. Çekimserler katılıma dahildir. Bu örnekte karar için en az 5 evet aranır.',
      [['Blok','Evet','Hayır','Çekimser'],['A','A1 A2 A3 A4','A5','—'],['B','B1 B2','B3','B4'],['Mükerrer','A2 vekili','—','Asıl katıldı']],
      [F('Tekil katılım',9),F('Evet',6),F('Katılmayan',3),pick('Sonuç',['Kabul','Ret'],0)],
      'Oylar.xlsx içinde E2 ve E3’e blok katılımlarını, E4’e genel katılımı formülle yazın.',
      'Kurula tabloyu ve gövdede katılım sayısını, evet sayısını ve kararı gönderin.',
      mail(board,[9,6,'kabul'],x),'Katılım için her daire kodunu yalnız bir kez sayın. Blok satırlarında B ile D arasını toplayın.');
    case 17:return task('Ödemeleri Excel’e, kurul kararını ayrı bir Word belgesine kaydedin. Yeni kasayı bulmak için bugünkü tahsilatı Kasa sekmesindeki bakiyeye ekleyin.',
      [['Daire','Eski borç','Bugün yatan'],['A2',l.debts[1],200],['B4',l.debts[9],f],['Karar','K-06','60.600 TL yıllık bütçe kabul edildi']],
      [F('Bugün gelen',f+200),F('A2 kalan',0),F('B4 kalan',200),F('Yeni kasa',cash+f+200)],
      'Son ödemeler.xlsx içinde D2 ve D3’e kalanları, D4’e toplamı yazın. Word’de K-06 kararıyla yıllık bütçenin kabul edildiğini ve tutarını yazın. PDF olarak kaydedin. Karar belgesine sakin adı, daire kodu veya bireysel ödeme bilgisi eklemeyin.',
      'Yalnızca B4’e eksiz yanıt gönderin. B4 kodu, bugün yatırdığı tutar ve kalan borç bulunsun. Karar belgesi ve tablo yönetimde kalacak.',
      mail('b4@camlik.ornek',['B4',f,200]),'Kalan borcu bulmak için bugünkü ödemeyi eski borçtan çıkarın. Karar dosyasına daire bilgisi yazmayın.',
      {privateUnit:'B4',doc:doc('Karar',['K-06','bütçe','kabul',60600])});
    case 18:return task('Kasa defterini hesap özetiyle karşılaştırın. Eksik banka hareketini belirleyin, gideri iki kez kaydetmeyin.',
      [['Kayıt','Tutar veya kod'],['Açılış',opening],['Tahsilat',received],['İşlenmiş giderler',expense],['Banka ve kasa toplamı',cash-60],['Hizmet fişi','BK-47']],
      [F('Defter bakiyesi',cash),F('Eksik gider',60),F('Düzeltilmiş gider',expense+60),F('Kesin bakiye',cash-60)],
      'Mutabakat.xlsx içinde F2’ye devir + gelir − gider − kesinti formülünü yazın.',
      'Denetçiye Excel dosyasını ekleyin. Mesajda hizmet fişinin kodunu, fark tutarını ve kesin bakiyeyi belirtin.',
      mail(inspector,['BK-47',60,cash-60],x),'Defter bakiyesinden banka ve kasa toplamını çıkarın. E sütunundaki kesinti henüz D içindeki giderlere dahil değil.');
    case 19:return task('Kasa sekmesindeki giderleri dört grupta toplayın. Gider tutarlarını pozitif yazın. Çift kayıt ve geçmiş taslak tutarlarını dışarıda bırakın.',
      [['Grup','Bileşenler'],['Hizmet','Temizlik, bahçe, sigorta'],['Tüketim','Su ve elektrik'],['Bakım',firm.name],['Banka','Hizmet fişi']],
      [F('Hizmet toplamı',3400),F('Tüketim',2100),F('Bakım',repair),F('Genel gider',expense)],
      'Dağılım.xlsx dosyasında D2–D5’e B ve C toplamlarını, D6’ya genel toplamı yazın. Tabloyu kaydedin. Üç görünür slayt hazırlayın. İlk slaytın başlığı Çamlık Sitesi olsun. İkinci slaytta Ekle → Grafik → Gider tablosundan al komutunu kullanın. Üçüncü slayta tahsilat, gider ve kasa tutarlarını yazın. Sunuyu PPTX olarak kaydedin.',
      'Kurula yalnızca Excel ve sunuyu ekleyin. Gövdede Ocak ayı ve kapanış bakiyesi bulunsun.',
      mail(board,['Ocak',cash],['xlsx','pptx']),'Tabloyu kaydedin. Sunu’da Ctrl + M ile slayt ekleyip ikinci slaytta Ekle → Grafik → Gider tablosundan al komutunu kullanın.',
      {slides:true});
    case 20:return task('Ocak ayını kapatın. Özel belgeleri yönetim arşivinde tutun. İki blok için yalnızca toplu mali sonuçları paylaşın.',
      [['Denetim','Kaynak'],['Açılış ve hareketler','Kasa sekmesi'],['Açık bakiye','Daireler sekmesi'],['Arşiv','Belgeler → Ocak kapanış']],
      [F('Tahsilat',received),F('Toplam gider',expense),F('Kasa',cash),F('Kalan alacak',remaining)],
      'Belgeler’deki Ocak kapanış klasörünü üç özgün dosyasıyla birlikte ZIP olarak sıkıştırın. İçeriği değiştirmeyin. Ayrı bir Word belgesinde Çamlık Sitesi, Ocak, tahsilat, gider, kasa ve alacak başlıklarıyla dört tutarı yazın. Kişi veya daire belirtmeden PDF oluşturun.',
      'Kime yönetim, Gizli iki blok listesi. Gövdede Ocak ve kasa tutarını yazın. Yalnızca toplu özet PDF’sini ekleyin. ZIP içeride kalacak.',
      group(['Ocak',cash],['pdf']),'Dosyalar’da Ocak kapanış klasörüne sağ tıklayıp ZIP dosyasına sıkıştırın. Kasa = devir + tahsilat − gider. Alacak henüz kasaya girmez.',
      {archive:true,doc:doc('Ay sonu',['Çamlık Sitesi','Ocak','tahsilat',received,'gider',expense,'kasa',cash,'alacak',remaining])});
  }
}
