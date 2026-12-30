import { board,suppliers } from './defter.js';
import { sheet } from './tablolar.js';

export const titles=[
  'Kasa ve banka devri','İrsaliye ile alış faturası','İskontolu satış','Banka referanslarını eşleştir','Müşteri iadesi',
  'Vadesi geçen hesaplar','POS kesintisi','Masraf fişi incelemesi','Baskı tedarikçisi seçimi','Revizeli fiyat teklifi',
  'Siparişi faturaya dönüştür','Kısmi tedarikçi ödemesi','Kusurlu mal iadesi','Baskı hakedişi','Açıklamasız havale',
  'Kasadan bankaya para aktarımı','KDV kontrol çizelgesi','Banka mutabakatı','Nakit çıkışları sunumu','Ay sonu dosya devri'
];
const accountant='muhasebe@ufuk.ornek', audit='denetim@ufuk.ornek', lale='lale@cari.ornek', deniz='deniz@cari.ornek';
const flows='Hareketler’de 1. günün Devir satırını ve Virman satırını atlayın. Kalan banka ve kasa girişlerini brüt tahsilat, çıkışları pozitif tutar olarak toplayın. POS komisyonu çıkıştır. Tuna’ya yapılan devir borcu ödemesini çıkışa katın. Dönem sonu nakdi için açılıştaki banka ve kasa toplamına tahsilatı ekleyip çıkışı çıkarın.';
const revisions={
  5:{old:[648,3],next:[432,2],message:'Depo düzeltmesi geldi. Üçüncü dosya kullanılmış. Yalnız 2 adet kabul edildi. PDF’de adedi, iade tutarını ve ileti metnindeki tutarı güncelleyin.'},
  10:{old:[20,5800,6960],next:[18,5400,6480],message:'Satış müdürü davet birim fiyatını 18 TL yaptı. Afişler değişmedi. PDF’de davet fiyatını, matrahı ve genel toplamı yenileyin. İletide son toplamı kullanın.'}
};
export function assignment(day,l,selection,revised=false) {
  const {bank0,bank,till,ar,ap,firm,vat,cost,received,expense,cash}=l;
  const chosen=suppliers.find(f=>f.name===selection)||suppliers[0];
  const rev=revisions[day], route=revised?rev?.next:rev?.old;
  const [amount,count]=route||[];
  const t=sheet(day,l);
  const X=['xlsx'],P=['pdf'];
  function task(brief,source,fields,work,change,to,terms,tip,extra={}) {
    const {pdf,attach=pdf?P:X,bcc=[],...options}=extra;
    return {accounting:true,title:titles[day-1],brief,source,fields:fields.map(([label,value,choices,description])=>({label,value,choices,description})),
      sheet:t,work,change:(rev&&revised?rev.message+' ':'')+change,tip,doc:pdf&&{terms:pdf},
      out:{to,terms,attachments:attach,bcc},pending:!revised&&rev,...options};
  }
  switch(day) {
    case 1:return task('Ocak başında Ufuk Ofis’in elindeki parayı, müşterilerden alacağını ve ödeyeceği borcu ayrı ayrı kaydedin.',
      [['Belge','TL','Ne gösteriyor?'],['Banka ekstresi',bank0,'Hesaptaki para'],['Kasa sayımı',2000,'Bugün sayılan para'],['Eski kasa listesi',2100,'Önceki kayıt'],['Lale',4800,'Bize ödeyecek'],['Mavi',3600,'Bize ödeyecek'],['Deniz',2400,'Bize ödeyecek'],['Tuna',6000,'Biz ödeyeceğiz']],
      [['Kasa farkı',100],['Toplam nakit',bank0+2000],['Ticari alacak',10800],['Tedarikçi borcu',6000]],
      'Excel’de Devir.xlsx tablosunu açın. B2’de banka, C2’de sayılan kasa tutarı var. D2 (Toplam) hücresini seçin. = ile başlayıp iki hücre adresini + işaretiyle birleştirin. Enter’a basın ve dosyayı kaydedin.',
      'Müdüre yazacağınız e-postada toplam nakdi, ticari alacağı ve tedarikçi borcunu ayrı ayrı belirtin. Devir.xlsx dosyasını ekleyin.',board,[bank0+2000,10800,6000],
      'Eski listeyi yalnız farkı bulmak için kullanın. Elimizdeki paraya henüz almadığımız veya ödemediğimiz tutarları katmayın.');
    case 2:return task('Tuna’nın A-21 fatura taslağını kontrol edin. İrsaliye teslim alınan adedi gösterir. Net fiyat vergi içermez. Bu alışta katma değer vergisi (KDV) %20. Vadeli aldığımız için bugün ödeme yapmıyoruz.',
      [['Ürün','İrsaliye adedi','Taslak adedi','Net birim (TL)'],['Dosya',40,42,100],['Klasör',20,20,150]],
      [['Fazla adet',2,undefined,'Her üründe taslak adedinden irsaliye adedini çıkarın. Farkları toplayın.'],['Net alış',7000,undefined,'Teslim alınan adetle birim fiyatı çarpın. İki ürünün tutarını toplayın.'],['Alış KDV’si',1400,undefined,'Net alışın %20’sini bulun.'],['Tuna’ya toplam borç',14400,undefined,'Cari hesaplar’da Tuna’nın Açık tutarına net alışı ve vergiyi ekleyin.']],
      'Alış.xlsx dosyasında 2. ve 3. satırları formülle doldurun. D’de adet ile birim fiyatı çarpın. F’de net tutarı KDV oranıyla çarpıp 100’e bölün. G’de net ile vergiyi toplayın. G4’te iki ürünün G tutarlarını toplayıp kaydedin.',
      'Muhasebeye e-posta gönderin. Gövdede fatura kodunu, düzeltilmiş KDV dahil fatura toplamını ve devir dahil Tuna borcunu belirtin. Alış.xlsx dosyasını ekleyin.',accountant,['A-21',8400,14400],
      'Cari hesap, bir kişi ya da firmayla aramızdaki borç ve alacak kaydıdır. Açık sütunu henüz kapanmamış tutarı gösterir. Excel’de çarpma için * ve bölme için / kullanın.');
    case 3:return task('Lale’nin S-31 siparişinde her ürüne %10 iskonto (indirim) yapın. İndirimden sonra kalan tutar KDV’nin hesaplandığı matrahtır. KDV oranı %20. Lale bugün ödeme yapmadı.',
      [['Sipariş','Adet','Birim (TL)'],['Dosya',10,200],['Klasör',5,400],['S-31','Son ödeme','8 Ocak']],
      [['İndirim öncesi tutar',4000,undefined,'Her ürün için adet ile fiyatı çarpıp sonuçları toplayın.'],['İskonto tutarı',400,undefined,'Toplam tutarın %10’unu TL olarak yazın.'],['Satış KDV’si',720,undefined,'İndirimi çıkarıp kalan tutarın %20’sini alın.'],['Lale’nin yeni borcu',9120,undefined,'Cari hesaplar’da Lale’nin Açık tutarına matrahı ve KDV’yi ekleyin.']],
      'Satış.xlsx dosyasında 2. ve 3. satırlara formül girin. D’de adet ile fiyatı çarpın. F’de brüt tutardan indirimi çıkarın. G’de matraha KDV ekleyin. G4’te iki G tutarını toplayın. Kaydedin.',
      'Muhasebeye e-posta gönderin. Gövdeye sipariş kodunu, toplam iskonto tutarını TL olarak, KDV dahil fatura toplamını ve vade tarihini yazın. Satış.xlsx dosyasını ekleyin.',accountant,['S-31',400,4320,'8 Ocak'],
      'F2 için brüt × (100 − iskonto oranı) / 100. G2 için matrah × 120 / 100.');
    case 4:return task('Bankaya gelen müşteri ödemelerini (tahsilatları) kontrol edin. Referans, bankanın işleme verdiği koddur. Aynı kodlu ikinci satır kopyadır. Dekont ise ödemenin kimden geldiğini gösteren belgedir.',
      [['Referans','Açıklama','Gelen (TL)'],['H41','Lale',3000],['H42','Mavi',3600],['H42','Tarama kopyası',3600],['H43','—',1200],['H43 dekontu','Gönderen Deniz','—']],
      [['Mükerrer kod','H42',undefined,'İki kez görünen referansı yazın.'],['H43 göndereni','Deniz',undefined,'Dekontta bu koda karşılık gelen adı bulun.'],['Toplam tahsilat',7800,undefined,'Her referans için Gelen tutarını yalnız bir kez ekleyin.'],['Kalan alacak',ar-7800,undefined,'Cari hesaplar’da müşterilerin Açık toplamından tahsilatı çıkarın.']],
      'Havale.xlsx tablosunda D2–D5 hücrelerinin her birinde Önceki tutardan Gelen tutarını çıkarın. D6’da dört kalanı formülle toplayıp kaydedin.',
      'Denetçiye göndereceğiniz e-postada mükerrer kodu, H43 sahibini ve kopya hariç toplam tahsilatı belirtin. Havale.xlsx dosyasını ekleyin.',audit,['H42','Deniz',7800],
      'Referansları karşılaştırın. Açık alacaktan yalnız yeni tahsilatı düşün.');
    case 5:return task('Lale, S-31 satışından üç dosyayı geri getirdi. Formu ve ilk PDF’yi üç dosya için hazırlayın. İade müşterinin borcundan düşülecek. Depo kararından sonra yalnız PDF’yi ve e-postayı güncelleyin.',
      [['Satış','Dosya adedi','Etiket (TL)','İskonto','KDV'],['S-31',3,200,'%10','%20']],
      [['İndirimli birim',180,undefined,'Tek dosyanın etiket fiyatından %10 indirim çıkarın.'],['İlk matrah',540,undefined,'İndirimli birim fiyatı getirilen adetle çarpın.'],['İlk KDV',108,undefined,'İlk matrahın %20’sini alın.'],['İlk iade toplamı',648,undefined,'İlk matrahı ve vergiyi toplayın.']],
      'Word’de Lale için İ-5 ve S-31 kodlarını, iade adedini ve KDV dahil iade tutarını içeren PDF hazırlayın.',
      'Lale’ye yazacağınız e-postada iade kodunu ve onaylanan KDV dahil iade toplamını belirtin. Yalnız son PDF’yi ekleyin. PDF ve mesajda diğer müşterilere veya tedarikçilere yer vermeyin.',lale,['İ-5',amount],
      'İlk inceleme formunu olduğu gibi bırakın. Depo kararı geldiğinde kabul edilen adetle matrahı ve vergiyi yeniden hesaplayın. Son PDF’yi farklı adla kaydedin.',
      {pdf:['Lale','İ-5','S-31',count,amount],forbidden:['Deniz','Mavi','Tuna',...(revised?[648]:[])]});
    case 6:return task('Bugün 11 Ocak. Cari hesaplar’da Açık tutarı sıfırdan büyük olan müşterileri bulun. Vade, ödemenin son günüdür. Vadesi bugünden önce olan açık borç gecikmiştir.',
      [['Müşteri','Vade'],['Lale','8 Ocak'],['Deniz','15 Ocak'],['Mavi','6 Ocak'],['Sedir','Hareket yok']],
      [['Açık müşteri sayısı',2,undefined,'Borcu kalan müşterileri sayın.'],['Geciken müşteri','Lale',undefined,'Açık müşterilerin vadelerini karşılaştırıp gecikenin adını yazın.'],['Geciken tutar',5688,undefined,'Bu müşterinin Açık tutarını alın.'],['Vadesi geçmeyen tutar',1200,undefined,'Diğer açık müşterilerin kalan borçlarını toplayın.']],
      'Açıklar.xlsx içinde D2–D5’e toplamdan kapananı çıkarın. D6’ya toplamı yazın. Kalan sütununda 0 seçimini kaldırıp yalnız açık hesapları gösterin.',
      'Vadesi geçen müşteriye e-postayla vade tarihini ve kalan tutarı nazikçe hatırlatın. Ek göndermeyin ve diğer müşterilerin bilgilerini paylaşmayın.',lale,['8 Ocak',5688],
      'Cari hesaplarda iadeler de kapanan tutara dahildir. Excel’de Filtre ile Kalan listesinden 0 işaretini kaldırın.',
      {filter:true,attach:[],forbidden:['Deniz','Mavi','Tuna','Sedir',1200]});
    case 7:return task('POS, kartla ödeme aldığımız cihazdır. Sedir satış tutarının tamamını kartla ödedi. Banka hizmet bedelini (komisyonu) satıştan kesip kalanı hesabımıza aktardı.',
      [['Parti','KDV dahil','Komisyon','Bankaya geçen'],['POS-7',6000,'%2',5880],['KDV','%20','Matrah üzerinden','—']],
      [['Satış matrahı',5000,undefined,'KDV dahil satış tutarını 1,20’ye bölün.'],['Satış KDV’si',1000,undefined,'KDV dahil tutardan matrahı çıkarın.'],['Komisyon',120,undefined,'Vergi dahil satış tutarının %2’sini alın.'],['Sedir’in kalan borcu',0,undefined,'Satıştan müşterinin kartla ödediği tutarı çıkarın.']],
      'POS.xlsx dosyasında D2’de Brüt ile Oran değerlerini çarpıp 100’e bölün. E2’de brütten kesintiyi çıkarın. Sonucu ekstreyle karşılaştırıp kaydedin.',
      'Muhasebeye e-posta gönderin. Gövdeye parti kodunu, brüt satış tutarını, komisyonu ve bankaya geçen net tutarı yazın. POS.xlsx dosyasını ekleyin.',accountant,['POS-7',6000,120,5880],
      'Dahil tutarı 1,20’ye bölerek matrahı bulun. Komisyon brütün yüzde ikisidir.');
    case 8:return task('Fiş zarfında bir kopya ve bir belgesiz talep var. Kasa ödemesine sadece tekil belgeli giderleri alın. Hareketler’deki kasa bakiyesinden onaylı giderleri çıkarın.',
      [['No','Tür','Adet','Birim'],['K8','Kargo',3,120],['U8','Ulaşım',4,60],['K8','Kopya',3,120],['—','Belgesiz',1,150]],
      [['Kopya fiş no','K8',undefined,'Tekrar eden belge numarasını bulun.'],['Dışarıda kalan tutar',510,undefined,'Kopya ve belgesiz satırlarda adet ile birimi çarpıp sonuçları toplayın.'],['Onaylı gider',600,undefined,'Geçerli fişlerin adetlerini birim fiyatlarıyla çarpıp tutarları toplayın.'],['Kalan kasa',till-600,undefined,'Hareketler’deki kasadan onaylı gideri çıkarın.']],
      'Masraf.xlsx içinde D2 ve D3’e satır tutarlarını, D4’e toplamı yazın.',
      'Denetçiye e-posta gönderin. Gövdeye kopya fiş numarasını, belgesiz talep tutarını ve onaylı gider toplamını yazın. Masraf.xlsx dosyasını ekleyin.',audit,['K8',150,600],
      'Aynı numaralı fişleri bir kez sayın. Belgesiz talebi ayrı tutun. Banka hesabına dokunmayın.');
    case 9:return task('Deniz siparişi için baskı hizmeti alın. Teslim en fazla 4 gün, KDV dahil tavan 4.000 TL. Baskı ve yol toplamına KDV ekleyin. Önceliğinizi kendiniz belirleyin. İki sınırı da karşılayanlar arasından Maliyet için en ucuz, Hız için en hızlı firmayı seçin.',
      [['Firma','Baskı','Yol','Gün','KDV'],['Pera',2800,200,4,'%20'],['Atlas',3200,100,2,'%20'],['Ekin',2500,200,7,'%20']],
      [['Geç teslim eden firma','Ekin',undefined,'Gün sayısını teslim sınırıyla karşılaştırın.'],['Öncelik',chosen.days===2?'Hız':'Maliyet',['Maliyet','Hız'],'Düşük maliyeti veya hızlı teslimi seçin.'],['Seçilen firma',chosen.name,['Pera','Atlas','Ekin'],'İki sınıra da uyanları önceliğinize göre karşılaştırın.'],['KDV dahil bedel',chosen.net*1.2,undefined,'Seçilen firmanın baskı ve yol toplamına %20 ekleyin.']],
      'Teklif.xlsx içinde üç firmada da D’ye baskı ve nakliye toplamını, F’ye KDV dahil bedeli yazın.',
      'Müdüre yazacağınız e-postada seçtiğiniz firmanın adını, teslim süresini gün olarak ve KDV dahil bedeli belirtin. Gerekçenizde seçtiğiniz önceliği adıyla yazın. Teklif.xlsx dosyasını ekleyin.',board,[chosen.name,chosen.days,chosen.net*1.2,chosen.days===2?'hız':'maliyet'],
      'Yol da matraha giriyor. Sınırları aşan teklifleri eledikten sonra kalanları önceliğinize göre sıralayın. Seçim ödeme ve kapanışı etkiler.');
    case 10:return task('Deniz için T-44 taslağını hazırlayın. İlk hesaplarda ve taslakta tablodaki fiyatları kullanın. Müdürün düzeltmesinden sonra PDF ve mesajı yenileyin. PDF’de ve e-postada baskı firmalarının adları ve maliyetleri gizli kalmalı.',
      [['Kalem','Adet','Net birim'],['Davet',200,20],['Afiş',30,60],['Geçerlilik','20 Ocak','KDV %20']],
      [['İlk davet tutarı',4000,undefined,'Davet adedini ilk birim fiyatla çarpın.'],['Afiş tutarı',1800,undefined,'Afiş adedini birim fiyatla çarpın.'],['İlk matrah',5800,undefined,'İki kalemin vergisiz tutarını toplayın.'],['İlk toplam',6960,undefined,'İlk matraha %20 KDV ekleyin.']],
      'Tedarikçi adı ve maliyeti yazmayın. Word’de T-44 teklifine Deniz, davet birim fiyatı, matrah, KDV dahil toplam ve 20 Ocak geçerlilik tarihini yazın. PDF oluşturun.',
      'Deniz’e e-posta gönderin. Gövdeye teklif kodunu, güncel KDV dahil toplamı ve geçerlilik tarihini yazın. Yalnız güncel teklif PDF’sini ekleyin.',deniz,['T-44',route[2],'20 Ocak'],
      '200 davet ve 30 afiş var. Matraha %20 ekleyin. Revizyonda yalnız davet birim fiyatını değiştirin.',
      {pdf:['T-44','Deniz','davet',...route,'20 Ocak'],forbidden:['Pera','Atlas','Ekin',...(revised?[6960,5800]:[])]});
    case 11:return task('Deniz revize teklifi onayladı. Cari hesaplar’daki önceki bakiyesine KDV dahil yeni faturayı ekleyin. Eski fiyatı taşıyan sipariş kopyasını ayırın. Bugün ödeme yok.',
      [['Belge','Davet','Afiş','KDV'],['Eski',4000,1800,'%20'],['T-44 onay',3600,1800,'%20'],['Yeni fatura','S-44','Vadeli','—']],
      [['Net fiyat farkı',400,undefined,'Eski satırın toplamından onay satırının toplamını çıkarın.'],['Fatura KDV’si',1080,undefined,'Onaylı davet ve afiş toplamının %20’sini alın.'],['KDV dahil fatura',6480,undefined,'Onaylı toplama vergiyi ekleyin.'],['Deniz’in toplam borcu',7680,undefined,'Deniz’in Açık tutarına yeni faturayı ekleyin.']],
      'Fatura.xlsx dosyasında 2. ve 3. satırlarda D’ye adet ile birim fiyatın çarpımını, F’ye net tutarın %20’sini, G’ye net ile verginin toplamını formülle yazın. G4’te iki G tutarını toplayın.',
      'Muhasebeye göndereceğiniz e-postada yeni fatura ve onaylı teklif kodlarını birlikte yazın. KDV dahil fatura tutarını ve Deniz’in toplam borcunu belirtin. Fatura.xlsx dosyasını ekleyin.',accountant,['S-44','T-44',6480,7680],
      'Deniz’in önceki borcunu Cari hesaplar’dan kontrol edin. Fatura tahsilat değildir.');
    case 12:return task('Tuna’ya banka üzerinden devir borcunun tamamını ve A-21 faturasının yarısını ödeyin. Ödeme öncesi banka bakiyesi için Hareketler’e bakın. Ödeme talimatı taslağındaki tekrar satırını çıkarın.',
      [['Belge','Borç','Talimat'],['Devir',6000,'Tamamı'],['A-21',8400,'%50'],['A-21','Kopya','%50']],
      [['A-21 ödemesi',4200,undefined,'Fatura borcunun yarısını alın.'],['Toplam havale',10200,undefined,'Eski dönemden kalan devir borcunun tamamını A-21 ödemesine ekleyin.'],['Tuna’ya kalan borç',4200,undefined,'Tuna’nın Açık tutarından havaleyi çıkarın.'],['Kalan banka',bank-10200,undefined,'Hareketler’deki bankadan havaleyi çıkarın.']],
      'Ödeme.xlsx dosyasında D2 ve D3’te Borç sütunundan Ödenen sütununu çıkarın. D4’te iki kalanı toplayın.',
      'Müdüre e-posta gönderin. Gövdeye kısmen ödenen faturanın kodunu, toplam havaleyi ve Tuna’ya kalan borcu yazın. Ödeme.xlsx dosyasını ekleyin.',board,['A-21',10200,4200],
      'Kopya talimatı ikinci bir ödeme olarak işlemeyin. Banka bakiyesi Hareketler’de.');
    case 13:return task('Tuna beş kusurlu dosyayı geri aldı. Nakit iadesi yok. Alış fiyatına KDV ekleyin ve iadeyi Cari hesaplar’daki Tuna borcundan düşürün.',
      [['Belge','Adet','Net birim','KDV'],['İ-13',5,100,'%20'],['Satış etiketi','—',200,'Kullanmayın']],
      [['İade matrahı',500,undefined,'Adet ile alış birim fiyatını çarpın.'],['İade KDV’si',100,undefined,'İade matrahının %20’sini alın.'],['Borçtan düşülecek',600,undefined,'Matrahı ve vergiyi toplayın.'],['Tuna’ya kalan borç',ap-600,undefined,'Tuna’nın Açık tutarından vergili iadeyi çıkarın.']],
      'İade.xlsx içinde D2 net, F2 KDV, G2 dahil ve G3 toplam formüllerini kurun.',
      'Muhasebeye e-posta gönderin. Gövdeye iade kodunu, KDV dahil iade tutarını ve Tuna’ya kalan borcu yazın. İade.xlsx dosyasını ekleyin.',accountant,['İ-13',600,ap-600],
      'Satış fiyatı yerine A-21 alış bedelini alın. Kasaya para eklemeyin.');
    case 14:return task('Baskı tamamlandı. Kabul belgesi, işi teslim eden firmanın ödemeye hak kazandığını gösteriyor. Bu bedelin (hakedişin) tamamını KDV dahil bankadan ödeyin.',
      [['Kabul','Firma','Net','KDV'],['B-14',firm.name,firm.net,'%20'],['Avans','Yok',0,'—']],
      [['Hak sahibi',firm.name,undefined,'B-14 belgesindeki firma adını yazın.'],['Baskı KDV’si',vat,undefined,'Net bedelin %20’sini alın.'],['Ödeme',cost,undefined,'Net bedel ve vergiyi toplayıp varsa avansı çıkarın.'],['Kalan banka',bank-cost,undefined,'Hareketler’deki bankadan ödemeyi çıkarın.']],
      'Baskı.xlsx içinde D2’ye net ve vergi toplamını, F2’ye ödeme sonrası banka bakiyesini yazın.',
      'Müdüre e-posta gönderin. Gövdeye kabul belgesinin kodunu, firma adını, ödeme tutarını ve ödeme sonrası banka bakiyesini yazın. Baskı.xlsx dosyasını ekleyin.',board,['B-14',firm.name,cost,bank-cost],
      'Aynı gün fatura ve ödeme kaydı oluşur. Banka hesabından KDV dahil bedeli düşün.');
    case 15:return task('H82’de müşteri adı eksik. Dekonttan göndereni bulun. Cari hesaplar’daki açık tutarlardan bugünkü ödemeleri çıkarın. H82 yalnız eski bakiyeyi kapatır. S-44 henüz ödenmedi.',
      [['Kod','Gönderen','Tutar'],['H81','Lale',5688],['H82','—',1200],['Dekont','Deniz','Eski bakiye']],
      [['H82 göndereni','Deniz',undefined,'Dekonttaki adı yazın.'],['Bugün gelen',6888,undefined,'İki havalenin tutarını toplayın.'],['Lale’nin kalan borcu',0,undefined,'Lale’nin Açık tutarından kendi ödemesini çıkarın.'],['Deniz’in kalan borcu',6480,undefined,'Deniz’in Açık tutarından kendi ödemesini çıkarın.']],
      'Tahsilat.xlsx içinde D2–D5’te önceki borçtan gelen ödemeyi çıkararak kalan borçları, D6’da toplamı hesaplayın. Word’de H82 sahibinin adını, havale kodunu, gelen tutarı, ödenmemiş fatura kodunu ve kalan borcu içeren mutabakat PDF’si hazırlayın.',
      'H82 sahibine e-posta gönderin. Gövdeye havale kodunu ve kalan borcu yazın. Yalnız bu müşterinin mutabakat PDF’sini ekleyin. PDF ve mesajda başka müşterilerin adlarına veya tutarlarına yer vermeyin.',deniz,['H82',6480],
      'Mutabakat, hesap kayıtlarının uyuştuğunu kontrol etmektir. Müşteriye yalnız kendi hareketini gösteren PDF’yi gönderin. Excel içeride kalır.',
      {pdf:['Deniz','H82',1200,'S-44',6480],forbidden:['Lale','Mavi','Sedir','Tuna',5688]});
    case 16:return task('Kasadan bankaya 1.000 TL yatırıldı. Banka bunu gelir diye etiketledi. İşlemi sınıflandırın. Hareketler’deki son kasa ve banka bakiyelerine ilgili giriş veya çıkışı uygulayın. İki yeni bakiyeyi toplayın.',
      [['Belge','İşlem','TL'],['V-16','Kasadan çıkış',1000],['V-16','Bankaya giriş',1000],['Kaynak','Hareketler','Önceki gün']],
      [['İşlem türü','Virman',['Gelir','Virman','Gider'],'Virman, işletmenin kendi hesapları arasındaki para aktarımıdır.'],['Son kasa',till-1000,undefined,'Hareketler’deki kasadan çıkışı çıkarın.'],['Son banka',bank+1000,undefined,'Hareketler’deki bankaya girişi ekleyin.'],['Toplam nakit',cash,undefined,'Yeni kasa ve banka tutarlarını toplayın.']],
      'V-16.xlsx içinde D2 ve D3’te Önce ve Hareket sütunlarını formülle toplayın. Hareketlerin işaretlerini koruyun.',
      'Denetçiye e-posta gönderin. Gövdeye belge kodunu, işlem türünü ve yeni kasa ve banka bakiyelerini yazın. V-16.xlsx dosyasını ekleyin.',audit,['V-16','virman',till-1000,bank+1000],
      'İşlemi sınıflandırmak için paranın nereden gelip nereye gittiğini izleyin.');
    case 17:return task('Bu sınıf alıştırmasında yalnız listedeki belgelerin KDV tutarlarını karşılaştırın. İade KDV’sini kendi grubundan çıkarıp diğer KDV’yi ekleyin. Kontrol farkı için net satış KDV’sinden net alış KDV’sini çıkarın. Resmî beyan hazırlanmaz.',
      [['Grup','İlk','İade','Diğer KDV'],['Satış',720,72,'POS 1000 + S-44 1080'],['Alış',1400,100,firm.name+' '+vat]],
      [['Net satış KDV’si',2728,undefined,'Satışta ilk vergiden iadeyi çıkarıp iki ek vergiyi ekleyin.'],['Net alış KDV’si',1300+vat,undefined,'Alışta ilk vergiden iadeyi çıkarıp baskı vergisini ekleyin.'],['Kontrol farkı',1428-vat,undefined,'Net satış vergisinden net alış vergisini çıkarın.'],['İade KDV toplamı',172,undefined,'İade sütunundaki iki tutarı toplayın.']],
      'Vergi.xlsx içinde E2 ve E3’e ilk − iade + diğer formüllerini yazın. Word’de Ocak KDV kontrol notuna net satış KDV’sini, net alış KDV’sini ve kontrol farkını yazıp PDF kaydedin.',
      'Muhasebeye e-posta gönderin. Gövdede KDV ifadesini ve kontrol farkının tutarını kullanın. Yalnız kontrol PDF’sini ekleyin. Ödeme kaydı yapmayın.',accountant,['KDV',1428-vat],
      'Satıştan alış tarafını çıkarın. İadelerin toplamı için İade sütununu toplayın. Baskı vergisi seçtiğiniz firmaya bağlı.',
      {pdf:['Ocak','KDV',2728,1300+vat,1428-vat]});
    case 18:return task('Banka ekstresi defterden düşük. Defter ile ekstre arasındaki fark yeni hesap ücretidir. Toplam nakit için düzeltilmiş bankaya Hareketler’deki kasayı ekleyin. POS komisyonunu tekrar işlemeyin.',
      [['Belge','TL'],['Banka defteri',bank],['Ekstre',bank-80],['Eski POS kesintisi',120],['Yeni fiş','BK-18']],
      [['Yeni ücret',80,undefined,'Banka defterinden ekstre tutarını çıkarın.'],['Düzeltilmiş banka',bank-80,undefined,'Defter tutarından yeni ücreti çıkarın.'],['Toplam nakit',cash-80,undefined,'Düzeltilmiş bankaya Hareketler’deki kasayı ekleyin.'],['Son fark',0,undefined,'Düzeltilmiş bankadan ekstre tutarını çıkarın.']],
      'Banka.xlsx içinde D2’ye defterden ücreti düşün. F2’de düzeltilmiş bakiye ile ekstre farkını alın.',
      'Denetçiye e-posta gönderin. Gövdeye yeni fişin kodunu, hesap ücretini ve düzeltilmiş banka bakiyesini yazın. Banka.xlsx dosyasını ekleyin.',audit,['BK-18',80,bank-80],
      'Ekstre banka hesabını gösterir. Kasadaki tutarı yalnız toplam nakit için ekleyin.');
    case 19:return task('Ocak çıkışlarını aşağıdaki dört gruba ayırın. Genel toplama kasa giderlerini de ekleyin. '+flows,
      [['Grup','Kaynak'],['Tuna','Devir borcu ve A-21'],['Baskı',firm.name],['Kasa','Kargo ve ulaşım'],['Banka','POS ve hesap ücreti']],
      [['Tuna ödemesi',10200,undefined,'Tuna’nın iki banka çıkışını toplayın.'],['Baskı ödemesi',cost,undefined,'Kabul edilen firmanın banka çıkışını bulun.'],['Banka kesintileri',200,undefined,'POS komisyonu ile banka ücretini toplayın.'],['Toplam çıkış',expense,undefined,'Üç tutara kasadan ödenen kargo ve ulaşımı ekleyin.']],
      'Dağılım.xlsx içinde D2–D5’te İlk ve Ek sütunlarını toplayın. D6’da dört grubun toplamını hesaplayın. Tabloyu kaydedin. Üç görünür slayt hazırlayın. İlk başlığa Ufuk Ofis yazın. İkinciye Ekle → Grafik → Gider tablosundan al ile çıkış grafiğini ekleyin. Üçüncüye brüt tahsilatı, toplam çıkışı ve dönem sonu nakdini yazın. Sunuyu kaydedin.',
      'Müdüre e-posta gönderin. Gövdede ayın adını ve toplam çıkış tutarını belirtin. Dağılım.xlsx dosyasını ve sunuyu birlikte ekleyin.',board,['Ocak',expense],
      'Tabloyu kaydedin. Ctrl + M ile yeni slayt açın. İkinci slaytta Ekle → Grafik → Gider tablosundan al seçeneğini kullanın.',{slides:true,attach:['xlsx','pptx']});
    case 20:return task('Ocak ayını kapatın. '+flows+' Cari hesaplar’da Açık sütununu müşteri ve tedarikçiler için ayrı ayrı toplayın. Net cari fark için müşteri alacağından tedarikçi borcunu çıkarın.',
      [['Kontrol','Kaynak'],['Tahsilat, çıkış ve nakit','Hareketler'],['Alacak ve borç','Cari hesaplar → Açık'],['Arşiv','Belgeler → Ocak kapanış']],
      [['Tahsilat',received,undefined,'Açılış ve virman dışındaki girişleri toplayın.'],['Çıkış',expense,undefined,'Virman dışındaki ödemeleri ve kesintileri pozitif tutarlarla toplayın.'],['Nakit',cash,undefined,'Açılış nakdine tahsilatı ekleyip çıkışı çıkarın.'],['Alacak',ar,undefined,'Müşterilerin Açık tutarlarını toplayın.'],['Borç',ap,undefined,'Tedarikçilerin Açık tutarlarını toplayın.'],['Net cari fark',ar-ap,undefined,'Alacaktan borcu çıkarın.']],
      'Belgeler’de Ocak kapanış klasörüne sağ tıklayıp üç belgeyi klasörle birlikte ZIP olarak sıkıştırın. Word’de Ufuk Ofis ve Ocak başlıklı PDF’ye tahsilat, çıkış, nakit, alacak ve borç kalemlerini tutarlarıyla yazın. PDF’de müşteri ve tedarikçi adlarına yer vermeyin.',
      'Müdüre e-posta gönderin. Gizli alanında muhasebe ve denetim adreslerini noktalı virgülle ayırın. Gövdeye ayın adını ve toplam nakit tutarını yazın. Müşteri ve tedarikçi adlarını kullanmayın. Yalnız toplu PDF’yi ekleyin.',board,['Ocak',cash],
      'Belgeler’de Ocak kapanış klasörüne sağ tıklayıp ZIP olarak sıkıştırın. Gizli adreslerini noktalı virgülle ayırın.',
      {archive:true,pdf:['Ufuk Ofis','Ocak','tahsilat',received,'çıkış',expense,'nakit',cash,'alacak',ar,'borç',ap],bcc:[accountant,audit],forbidden:['Tuna','Pera','Atlas','Ekin','Lale','Mavi','Deniz','Sedir']});
  }
}
