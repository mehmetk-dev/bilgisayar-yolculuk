import { board,suppliers } from './defter.js';
import { sheet } from './tablolar.js';

export const titles=[
  'Kasa ve banka devri','İrsaliye ile alış faturası','İskontolu satış','Banka referanslarını eşleştir','Müşteri iadesi',
  'Vadesi geçen hesaplar','POS kesintisi','Masraf fişi incelemesi','Baskı tedarikçisi seçimi','Revizeli fiyat teklifi',
  'Siparişi faturaya dönüştür','Kısmi tedarikçi ödemesi','Kusurlu mal iadesi','Baskı hakedişi','Açıklamasız havale',
  'Kasadan bankaya virman','KDV kontrol çizelgesi','Banka mutabakatı','Nakit çıkışları sunumu','Ay sonu dosya devri'
];
const accountant='muhasebe@ufuk.ornek', audit='denetim@ufuk.ornek', lale='lale@cari.ornek', deniz='deniz@cari.ornek';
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
    return {accounting:true,title:titles[day-1],brief,source,fields:fields.map(([label,value,choices])=>({label,value,choices})),
      sheet:t,work,change:(rev&&revised?rev.message+' ':'')+change,tip,doc:pdf&&{terms:pdf},
      out:{to,terms,attachments:attach,bcc},pending:!revised&&rev,...options};
  }
  switch(day) {
    case 1:return task('Ufuk Ofis’in Ocak hesaplarını devralın. İlk iki satır nakit varlıktır. Müşteri ve tedarikçi bakiyelerini ayrı izleyin.',
      [['Devir belgesi','TL','Durum'],['Banka',bank0,'Ekstre'],['Kasa',2000,'Sayım'],['Eski kasa listesi',2100,'Güncel değil'],['Lale / Mavi','4800 / 3600','Alacak'],['Deniz',2400,'Alacak'],['Tuna',6000,'Borç']],
      [['Kasa listesi fazlası',100],['Toplam nakit',bank0+2000],['Ticari alacak',10800],['Tedarikçi borcu',6000]],
      'Devir.xlsx içinde D2’ye banka ve sayılmış kasanın toplamını formülle yazın.',
      'Müdüre Excel ile birlikte toplam nakdi, alacağı ve borcu yazın. Bunlar ayrı kalemlerdir.',board,[bank0+2000,10800,6000],
      'Lale, Mavi ve Deniz’in borçlarını toplayın. Tahsil edilmemiş tutarı kasaya eklemeyin.');
    case 2:return task('Tuna’dan gelen irsaliyeyi A-21 taslağıyla karşılaştırın. Bu örnekte bütün ürünlerde KDV %20. Yalnız teslim alınan malları kaydedin.',
      [['Ürün','İrsaliye','Taslak adet','Net birim'],['Dosya',40,42,100],['Klasör',20,20,150],['Ödeme','Vadeli','Bugün yok','—']],
      [['Fazla yazılan adet',2],['Net alış',7000],['KDV',1400],['Tuna toplam borç',14400]],
      'Alış.xlsx içinde D sütununa net, F’ye KDV, G’ye dahil tutar ve G4’e toplam formülünü yazın.',
      'Düzeltilmiş A-21 geldi. Muhasebeye kod, yeni fatura toplamı ve devir dahil Tuna borcunu tabloyla iletin.',accountant,['A-21',8400,14400],
      'D = adet × birim. F = net × oran / 100. G = net + KDV. Tuna devri Cari hesaplar’da.');
    case 3:return task('Lale’nin S-31 siparişine iki satırda da %10 iskonto uygulayın. İskontodan sonra %20 KDV ekleyin. Ödeme henüz gelmedi.',
      [['Ürün','Adet','Birim TL'],['Dosya',10,200],['Klasör',5,400],['Vade','8 Ocak','S-31']],
      [['İskonto öncesi',4000],['İskonto TL',400],['KDV',720],['Lale yeni bakiye',9120]],
      'Satış.xlsx içinde D’ye brüt, F’ye iskonto sonrası matrah, G’ye KDV dahil satırları ve G4’e toplamı yazın.',
      'Satışı muhasebeye bildirin. Gövdede S-31, iskonto, fatura toplamı ve vade tarihi bulunsun.',accountant,['S-31',400,4320,'8 Ocak'],
      'F2 için brüt × (100 − iskonto oranı) / 100. G2 için matrah × 120 / 100.');
    case 4:return task('Aynı banka referansını bir kez işleyin. Açıklamasız kaydın sahibini dekonttan bulun.',
      [['Referans','Açıklama','Gelen'],['H41','Lale',3000],['H42','Mavi',3600],['H42','Tarama kopyası',3600],['H43','—',1200],['Dekont','H43','Deniz']],
      [['Mükerrer kod','H42'],['H43 sahibi','Deniz'],['Tekil tahsilat',7800],['Toplam açık',ar-7800]],
      'Havale.xlsx içinde D2–D5’e önceki borçtan geleni düşün. D6’ya kalan toplamını yazın.',
      'Denetçi mükerrer kodu, H43 sahibini ve tekil toplamı soruyor. Excel’i ekleyin.',audit,['H42','Deniz',7800],
      'Mavi tam kapandı. Lale ve Deniz kısmen ödedi. Açık alacaktan yalnız yeni tahsilatı düşün.');
    case 5:return task('Lale ilk inceleme için üç dosya getirdi. Satıştaki indirimli birim üzerinden hesaplayın. Depo son kararını PDF taslağından sonra verecek.',
      [['Belge','Adet','Etiket','İskonto','KDV'],['S-31',3,200,'%10','%20'],['İade','İ-5','Cari hesaba','Nakit yok','—']],
      [['Net birim',180],['İlk inceleme matrahı',540],['İlk KDV',108],['İlk iade toplamı',648]],
      'Word’de Lale için İ-5 ve S-31 kodlarını, kabul edilen adedi ve KDV dahil iade tutarını içeren PDF hazırlayın.',
      'Lale’ye İ-5 kodu ve iade toplamıyla sadece son PDF’yi iletin. Başka carileri yazmayın.',lale,['İ-5',amount],
      'Birim iade 180 × 1,20. Onaylanmış son adedi kullanın. İlk taslağı farklı adla yenileyin.',
      {pdf:['Lale','İ-5','S-31',count,amount],forbidden:['Deniz','Mavi','Tuna',...(revised?[648]:[])]});
    case 6:return task('11 Ocak itibarıyla açık müşterileri bulun. Vade bugün ise gecikmiş saymayın. Yalnız gecikmiş müşteriye yazın.',
      [['Müşteri','Vade'],['Lale','8 Ocak'],['Deniz','15 Ocak'],['Mavi','6 Ocak'],['Sedir','Hareket yok']],
      [['Açık hesap sayısı',2],['Gecikmiş müşteri','Lale'],['Geciken tutar',5688],['Henüz gecikmeyen tutar',1200]],
      'Açıklar.xlsx içinde D2–D5’e toplamdan kapananı çıkarın. D6’ya toplamı yazın. Kalan sütununda sıfırları filtreleyin.',
      'Lale’ye 8 Ocak vadesini ve kalan tutarı nazikçe hatırlatın. İç tabloyu veya diğer müşteri bilgilerini göndermeyin.',lale,['8 Ocak',5688],
      'Cari hesaplarda iadeler de kapanan tutara dahildir. Excel’de Filtre ile Kalan listesinden 0 işaretini kaldırın.',
      {filter:true,attach:[],forbidden:['Deniz','Mavi','Tuna','Sedir',1200]});
    case 7:return task('Sedir’in kartlı satışını POS ekstresiyle karşılaştırın. Müşteri brüt tutarı ödedi. Banka kesintisi işletmeye aittir.',
      [['Parti','KDV dahil','Komisyon','Bankaya geçen'],['POS-7',6000,'%2',5880],['KDV','%20','Matrah üzerinden','—']],
      [['Satış matrahı',5000],['Satış KDV',1000],['Komisyon',120],['Sedir kalan',0]],
      'POS.xlsx içinde D2’ye brüt üzerinden komisyonu, E2’ye bankaya geçen neti formülle yazın.',
      'Muhasebeye POS-7, brüt, kesinti ve net tutarı tabloyla iletin.',accountant,['POS-7',6000,120,5880],
      'Dahil tutarı 1,20’ye bölerek matrahı bulun. Komisyon brütün yüzde ikisidir.');
    case 8:return task('Fiş zarfında bir kopya ve bir belgesiz talep var. Kasa ödemesine sadece tekil belgeli giderleri alın.',
      [['No','Tür','Adet','Birim'],['K8','Kargo',3,120],['U8','Ulaşım',4,60],['K8','Kopya',3,120],['—','Belgesiz',1,150]],
      [['Kopya numarası','K8'],['Dışarıda kalan toplam',510],['Onaylı gider',600],['Yeni kasa',till-600]],
      'Masraf.xlsx içinde D2 ve D3’e satır tutarlarını, D4’e toplamı yazın.',
      'Denetçiye K8, belgesiz talep tutarı ve onaylı toplamla birlikte tabloyu iletin.',audit,['K8',150,600],
      'Kopya 360 ve belgesiz 150 dışarıda kalır. Banka hesabına dokunmayın.');
    case 9:return task('Deniz siparişi için baskı hizmeti alın. Teslim en fazla 4 gün, KDV dahil tavan 4.000 TL. Maliyet veya hız önceliğine göre seçin.',
      [['Firma','Baskı','Yol','Gün','KDV'],['Pera',2800,200,4,'%20'],['Atlas',3200,100,2,'%20'],['Ekin',2500,200,7,'%20']],
      [['Süreyi aşan firma','Ekin'],['Öncelik',chosen.days===2?'Hız':'Maliyet',['Maliyet','Hız']],['Seçilen firma',chosen.name,['Pera','Atlas','Ekin']],['Dahil bedel',chosen.net*1.2]],
      'Teklif.xlsx içinde üç firmada da D’ye baskı ve nakliye toplamını, F’ye KDV dahil bedeli yazın.',
      'Müdüre seçilen firmayı, gün sayısını, dahil bedeli ve hız veya maliyet gerekçesini tabloyla gönderin.',board,[chosen.name,chosen.days,chosen.net*1.2,chosen.days===2?'hız':'maliyet'],
      'Yol da matraha giriyor. Pera düşük maliyet, Atlas hızlı teslim sunuyor. Seçim ödeme ve kapanışı etkiler.');
    case 10:return task('Deniz için T-44 taslağını hazırlayın. Satış müdürünün yanıtından önce göndermeyin. Firma maliyetini müşteriye açıklamayın.',
      [['Kalem','Adet','Net birim'],['Davet',200,20],['Afiş',30,60],['Geçerlilik','20 Ocak','KDV %20']],
      [['İlk davet tutarı',4000],['Afiş tutarı',1800],['İlk matrah',5800],['İlk toplam',6960]],
      'Word’de T-44 teklifine Deniz, davet birim fiyatı, matrah, KDV dahil toplam ve 20 Ocak geçerlilik tarihini yazın. PDF oluşturun.',
      'Deniz’e T-44 kodu, dahil toplam ve geçerlilik tarihiyle güncel teklifi gönderin.',deniz,['T-44',route[2],'20 Ocak'],
      '200 davet ve 30 afiş var. Matraha %20 ekleyin. Revizyonda yalnız davet birim fiyatını değiştirin.',
      {pdf:['T-44','Deniz','davet',...route,'20 Ocak'],forbidden:['Pera','Atlas','Ekin',...(revised?[6960,5800]:[])]});
    case 11:return task('Deniz revize teklifi onayladı. Eski fiyatı taşıyan sipariş kopyasını ayırın. Bugün ödeme yok.',
      [['Belge','Davet','Afiş','KDV'],['Eski',4000,1800,'%20'],['T-44 onay',3600,1800,'%20'],['Yeni fatura','S-44','Vadeli','—']],
      [['Fiyat farkı net',400],['KDV',1080],['Fatura dahil',6480],['Deniz toplam borç',7680]],
      'Fatura.xlsx içinde D’ye net, F’ye KDV, G’ye dahil tutar ve G4’e toplam formülü yazın.',
      'Muhasebeye S-44 ile T-44 bağlantısını, dahil tutarı ve Deniz’in toplam borcunu bildirin.',accountant,['S-44','T-44',6480,7680],
      'Deniz’in eski 1.200 TL borcu devam ediyor. Fatura tahsilat değildir.');
    case 12:return task('Tuna’nın eski borcunu tamamen, A-21 faturasını yarı yarıya kapatın. Ödeme talimatı taslağındaki tekrar satırını çıkarın.',
      [['Belge','Borç','Talimat'],['Devir',6000,'Tamamı'],['A-21',8400,'%50'],['A-21','Kopya','%50']],
      [['A-21 ödemesi',4200],['Havale',10200],['Tuna kalan',4200],['Banka sonrası',bank-10200]],
      'Ödeme.xlsx içinde D2 ve D3’te açık tutarı, D4’te toplamı hesaplayın.',
      'Müdür A-21 kodunu, toplam havaleyi ve kalan borcu Excel ile istiyor.',board,['A-21',10200,4200],
      'Kopya talimatı ikinci bir ödeme olarak işlemeyin. Banka bakiyesi Hareketler’de.');
    case 13:return task('Tuna beş kusurlu dosyayı geri aldı. Nakit iadesi yok. Alış fiyatını kullanın ve kalan borçtan düşün.',
      [['Belge','Adet','Net birim','KDV'],['İ-13',5,100,'%20'],['Satış etiketi','—',200,'Kullanmayın']],
      [['Matrah',500],['İade KDV',100],['Borçtan düşülecek',600],['Tuna kalan',ap-600]],
      'İade.xlsx içinde D2 net, F2 KDV, G2 dahil ve G3 toplam formüllerini kurun.',
      'Muhasebeye İ-13 kodunu, iade dahil tutarını ve kalan borcu Excel ile bildirin.',accountant,['İ-13',600,ap-600],
      'Satış fiyatı yerine A-21 alış bedelini alın. Kasaya para eklemeyin.');
    case 14:return task('Baskı teslim edildi. Seçtiğiniz firma ile kabul belgesini eşleştirin. Teklif aşamasındaki diğer firmaya ödeme çıkarmayın.',
      [['Kabul','Firma','Net','KDV'],['B-14',firm.name,firm.net,'%20'],['Avans','Yok',0,'—']],
      [['Hak sahibi',firm.name],['KDV',vat],['Ödeme',cost],['Banka sonrası',bank-cost]],
      'Baskı.xlsx içinde D2’ye net ve vergi toplamını, F2’ye ödeme sonrası banka bakiyesini yazın.',
      'Müdüre B-14, firma, ödeme ve banka bakiyesiyle tabloyu gönderin.',board,['B-14',firm.name,cost,bank-cost],
      'Aynı gün fatura ve ödeme kaydı oluşur. Bu firmanın açık hesabı sıfırlanır.');
    case 15:return task('H82’de müşteri adı eksik. Dekont ekinden eski bakiyeyi kapatın. S-44 henüz ödenmedi.',
      [['Kod','Gönderen','Tutar'],['H81','Lale',5688],['H82','—',1200],['Dekont','Deniz','Eski bakiye']],
      [['H82 sahibi','Deniz'],['Bugün gelen',6888],['Lale kalan',0],['Deniz kalan',6480]],
      'Tahsilat.xlsx içinde D sütununda güncel borçları, D6’da toplamı hesaplayın. Word’de Deniz, H82, 1200, S-44 ve kalan tutarı içeren mutabakat PDF’si hazırlayın.',
      'Deniz’e sadece kendi PDF’sini gönderin. Gövdede H82 ve kalan tutar olsun. İç tabloyu eklemeyin.',deniz,['H82',6480],
      'İki müşteriye ait Excel içeride kalır. Deniz’in 1.200 TL ödemesi önceki bakiyeyi kapatır.',
      {pdf:['Deniz','H82',1200,'S-44',6480],forbidden:['Lale','Mavi','Sedir','Tuna',5688]});
    case 16:return task('Kasadan bankaya 1.000 TL yatırıldı. Banka bunu gelir diye etiketledi. İşlemi doğru sınıflandırın.',
      [['Belge','İşlem','TL'],['V-16','Kasadan çıkış',1000],['V-16','Bankaya giriş',1000],['Kaynak','Hareketler','Önceki gün']],
      [['Tür','Virman',['Gelir','Virman','Gider']],['Son kasa',till-1000],['Son banka',bank+1000],['Toplam nakit',cash]],
      'Virman.xlsx içinde D2 ve D3’e işaretli hareketle yeni bakiyeyi hesaplayın.',
      'Denetçiye V-16, virman, yeni kasa ve banka bakiyelerini tabloyla iletin.',audit,['V-16','virman',till-1000,bank+1000],
      'Banka artışı kasadaki azalışa eşit. Toplam nakit değişmez.');
    case 17:return task('Bu sınıf alıştırmasında yalnız listedeki belgelerin KDV tutarlarını karşılaştırın. İadeler ilgili taraftan düşülür. Resmî beyan hazırlanmaz.',
      [['Grup','İlk','İade','Diğer KDV'],['Satış',720,72,'POS 1000 + S-44 1080'],['Alış',1400,100,firm.name+' '+vat]],
      [['Satış KDV net',2728],['Alış KDV net',1300+vat],['Kontrol farkı',1428-vat],['İki iadenin KDV toplamı',172]],
      'Vergi.xlsx içinde E2 ve E3’e ilk − iade + diğer formüllerini yazın. Word’de Ocak KDV kontrol notuna iki net tutarı ve farkı yazıp PDF kaydedin.',
      'Muhasebeye yalnız kontrol PDF’sini gönderin. Gövdede KDV ve fark olsun. Ödeme kaydı yapmayın.',accountant,['KDV',1428-vat],
      'Satıştan alış tarafını çıkarın. İade vergileri 72 ve 100 TL. Baskı vergisi seçtiğiniz firmaya bağlı.',
      {pdf:['Ocak','KDV',2728,1300+vat,1428-vat]});
    case 18:return task('Banka ekstresi defterden düşük. Yeni hesap ücretini bulun. POS komisyonunu tekrar işlemeyin.',
      [['Belge','TL'],['Banka defteri',bank],['Ekstre',bank-80],['Eski POS kesintisi',120],['Yeni fiş','BK-18']],
      [['Yeni ücret',80],['Düzeltilmiş banka',bank-80],['Kasa dahil nakit',cash-80],['Son fark',0]],
      'Banka.xlsx içinde D2’ye defterden ücreti düşün. F2’de düzeltilmiş bakiye ile ekstre farkını alın.',
      'Denetçiye BK-18, ücret ve düzeltilmiş banka tutarıyla tabloyu gönderin.',audit,['BK-18',80,bank-80],
      'Ekstre banka hesabını gösterir. Kasadaki tutarı yalnız toplam nakit için ekleyin.');
    case 19:return task('Aylık nakit çıkışlarını gruplayın. Virman, vadeli belgeler ve nakit doğurmayan iadeler çıkış değildir.',
      [['Grup','Kaynak'],['Tuna','İki ödeme'],['Baskı',firm.name],['Kasa','Kargo ve ulaşım'],['Banka','POS ve hesap ücreti']],
      [['Tuna ödemesi',10200],['Baskı',cost],['Banka kesintileri',200],['Toplam çıkış',expense]],
      'Dağılım.xlsx içinde D2–D5’e satır toplamı, D6’ya genel toplam yazın. İlk slayt başlığı Ufuk Ofis, ikinci slayt çıkış grafiği, üçüncü slayt toplam tahsilat, çıkış ve nakit tutarları olsun.',
      'Müdüre Excel ve sunuyu birlikte gönderin. Gövdede Ocak ve toplam çıkış yer alsın.',board,['Ocak',expense],
      'Tabloyu kaydedin. Ctrl + M ile yeni slayt açın. İkinci slaytta Ekle → Grafik → Gider tablosundan al seçeneğini kullanın.',{slides:true,attach:['xlsx','pptx']});
    case 20:return task('Ayı kapatın. Tahsilat ve çıkışları cari bakiyelerden ayırın. Kişi veya firma adlarını toplu özete almayın.',
      [['Kontrol','Kaynak'],['Nakit','Hareketler'],['Alacak ve borç','Cari hesaplar'],['Arşiv','Belgeler → Ocak kapanış']],
      [['Tahsilat',received],['Çıkış',expense],['Nakit',cash],['Alacak',ar],['Borç',ap],['Net cari fark',ar-ap]],
      'Ocak kapanış klasörünü ZIP yapın. Word’de Ufuk Ofis ve Ocak başlıklı PDF’ye tahsilat, çıkış, nakit, alacak ve borç kalemlerini tutarlarıyla yazın.',
      'Müdüre yazın. Muhasebe ve denetim Gizli alanında olsun. Gövdede Ocak ve nakit tutarı bulunsun. Yalnız toplu PDF’yi ekleyin.',board,['Ocak',cash],
      'Belgeler’de Ocak kapanış klasörüne sağ tıklayıp ZIP olarak sıkıştırın. Gizli adreslerini noktalı virgülle ayırın.',
      {archive:true,pdf:['Ufuk Ofis','Ocak','tahsilat',received,'çıkış',expense,'nakit',cash,'alacak',ar,'borç',ap],bcc:[accountant,audit],forbidden:['Tuna','Pera','Atlas','Lale','Mavi','Deniz','Sedir']});
  }
}
