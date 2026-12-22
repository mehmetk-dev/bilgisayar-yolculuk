import {board,rate,rooms,nights} from './defter.js';
import {sheet} from './tablolar.js';
export const titles=[
  'Sabah devri ve oda tahsisi','Değişen çıkış tarihi','İptal ve kapora iadesi','Mini bar itirazı','Toplu çıkış kontrolü',
  'Grup kontenjanı','Arıza ve oda değişimi','Çifte servis fişi','Grup kapanışı ve süit seçimi','Havalimanı transferi',
  'Kayıp eşya ve gizlilik','Süit hesabını kapat','Etkinlik için oda blokajı','İkram sayısı değişti','Organizasyon mutabakatı',
  'Kanal kesintisi','Uzatma ve rezervasyon çakışması','Yeni giriş ve bakiye','Geceleme sunumu','Son çıkış ve vardiya devri'
];
const finance='kasa@mavikiyi.ornek',floor='kat@mavikiyi.ornek',events='etkinlik@mavikiyi.ornek';
const guest=code=>code.toLowerCase()+'@konuk.ornek';
const updates={
  2:{message:'R13 dönüş biletini değiştirdi. Çıkış 8 Ocak oldu. PDF’de eski çıkışı, gece sayısını ve toplamı değiştirin. İletide yeni çıkış tarihini kullanın.'},
  10:{message:'Uçuş gecikti. Yeni karşılama 21.30, buluşma kapısı D4. PDF ve iletiyi düzeltin. Fiyat değişmedi.'},
  14:{message:'Altı kişi öğle yemeğini iptal etti. 12 kahve ve 6 öğle yemeği kaldı. PDF’yi düzeltin, güncel Excel ile birlikte gönderin.'}
};
export function assignment(day,l,selection,revised=false) {
  const {r,suite,price,cash,received,expense}=l;
  const chosen=selection==='202'?'202':'201';
  const update=updates[day],t=sheet(day,l);
  const end=revised?8:7, time=revised?'21.30':'19.30',gate=revised?'D4':'B2';
  const lunch=revised?6:12;
  const all=['R11','R12','R13','R14','G21','R31','G41','R51','R52'];
  function task(brief,source,fields,work,change,to,terms,tip,options={}) {
    const {pdf,attach=pdf?['pdf']:['xlsx'],bcc=[],forbidden=[],...rest}=options;
    const personal=all.find(c=>guest(c)===to);
    const privateCodes=personal||rest.archive?all.filter(c=>c!==personal):[];
    return {hotel:true,title:titles[day-1],brief,source,fields:fields.map(([label,value,choices])=>({label,value,choices})),
      sheet:day===14&&!revised?null:t,work,change:(revised&&update?update.message+' ':'')+change,tip,doc:pdf&&{terms:pdf},
      pending:!revised&&update,out:{to,terms,attachments:attach,bcc},forbidden:[...forbidden,...privateCodes],...rest};
  }
  switch(day) {
    case 1:return task('4 Ocak sabahı. R12 giriş yaptı. R11 için 7 Ocak çıkışlı, hazır ve tek numaralı bir standart oda seçin. Oda takviminde temizlik ve bakım durumuna bakın.',
      [['Kod','Gece','Gecelik TL','Kapora'],['R11',3,r,500],['R12',4,r+500,1000],['R14','6 Ocak giriş','Ayrı kayıt',800],['Standart','101–104','Süit','201–202']],
      [['R11 oda','101',rooms],['Bugünkü iki girişin gece toplamı',7],['İki girişin oda bedeli',7*r+2000],['Üç kapora toplamı',2300]],
      'Giriş.xlsx dosyasında D2 ve D3’e gece × fiyat, D4’e toplam formülü yazın.',
      'Müdüre tabloyu ekleyin. Gövdede R11, oda numarası ve üç kaporanın toplamını yazın.',board,['R11',101,2300],
      '103 bakımda. 104 henüz temizlenmedi. R14 kaporası kasaya girer, bugünkü oda bedeline girmez.',{pick:0});
    case 2:return task('R13 için 5 Ocak giriş, 7 Ocak çıkış istendi. 102 numaralı odayı takvimden kontrol edin. İlk teyitten sonra bilet yanıtını bekleyin.',
      [['Talep','Bilgi'],['Kod','R13'],['Oda',102],['Gecelik',r],['Kapora',600]],
      [['Oda','102',rooms],['İlk gece sayısı',2],['İlk toplam',2*r],['İlk kalan',2*r-600]],
      'Word’de R13, oda numarası, giriş ve çıkış tarihleri, gece sayısı ve tam bedelle rezervasyon teyidi hazırlayıp PDF kaydedin.',
      'Konuğa yalnız kendi güncel PDF’sini gönderin. Gövdede kod ve çıkış tarihi olsun.',guest('R13'),['R13',end+' Ocak'],
      'Çıkış gecesi ücret alınmaz. Gece sayısını “2 gece” gibi yazın. Bilet yanıtından sonra yeni adla kaydedin.',
      {pick:0,pdf:['R13',102,'5 Ocak',end+' Ocak',(end-5)+' gece',(end-5)*r],forbidden:revised?['7 Ocak',2*r]:[]});
    case 3:return task('R14 gelmeden iptal etti. Otelin bu rezervasyona özel anlaşmasında 200 TL kesinti var. Aynı banka bildirimini iki kez iade etmeyin.',
      [['Kod','İşlem','TL'],['P14','Ön ödeme',800],['P14','Kopya bildirim',800],['R14','Kesinti',200]],
      [['Boşalacak süit','202',rooms],['Tekil ödeme',800],['İade',600],['İade sonrası kasa',cash-600]],
      'İptal.xlsx içinde D2’ye ön ödemeden kesintiyi çıkaran formülü yazın.',
      'Kasa ekibine R14, P14, iade ve kesinti tutarlarını tabloyla bildirin.',finance,['R14','P14',600,200],
      '202 rezervasyonunu Oda takvimi’nde bulun. İade hareketi yalnız bir kez çıkar.',{pick:0});
    case 4:return task('R11 çıkışta mini bar hesabına itiraz ediyor. İmzalı fişleri sayın. Aynı fişin taramasını ayırın.',
      [['Fiş','Ürün','Tutar'],['M1','Su',60],['M2','Atıştırmalık',180],['M2','Tarama',180],['Oda','3 gece',3*r],['Kapora','R11',500]],
      [['Yinelenen kod','M2'],['Geçerli ekler',240],['Tahsil edilecek',3*r-260],['Çıkış odası','101',rooms]],
      'Folio.xlsx dosyasında D2 ve D3’e tutardan ödeneni düşün. D4’te tahsilatı toplayın.',
      'Kasa ekibine R11, mükerrer fiş kodu ve tahsil edilecek tutarı Excel ile gönderin.',finance,['R11','M2',3*r-260],
      'Folio misafir hesabıdır. Oda bedeline yalnız gerçek ekleri ekleyip kaporayı bir kez düşün.',{pick:3});
    case 5:return task('R12 ve R13 bugün çıkıyor. R11 dün kapandı. Güncel konaklama sürelerini takvimden doğrulayın.',
      [['Kod','Gecelik','Ön ödeme'],['R12',r+500,1000],['R13',r,600],['R11','Kapandı','Tamamı']],
      [['R12 kalan',4*r+1000],['R13 kalan',3*r-600],['Bugün gelen',7*r+400],['Üç kaydın toplam gecesi',10]],
      'Çıkış.xlsx içinde D2–D4’e kalanları, D5’e toplamı yazın. Kalan sütunundan sıfırı filtreleyin.',
      'Müdüre iki açık hesabı ve bugün alınacak toplamı tabloyla bildirin.',board,['R12','R13',7*r+400],
      'R13 üç gece kaldı. Excel’de Filtre → Kalan listesinden 0 işaretini kaldırın.',
      {filter:true,filterRows:[['R11',0],['R12',4*r+1000],['R13',3*r-600]]});
    case 6:return task('G21 ekibi 11–14 Ocak için üç standart oda istiyor. İlk üç numarayı ayırın. 104 yedek kalacak. Grup tarifesi gecelik 100 TL indirimli.',
      [['Talep','Bilgi'],['Kişi',6],['Oda kapasitesi',2],['Standart',r],['Avans',3000]],
      [['İlk oda','101',rooms],['İkinci oda','102',rooms],['Üçüncü oda','103',rooms],['Oda-gece',9],['Avans sonrası kalan',9*(r-100)-3000]],
      'Grup.xlsx içinde D2–D4’e oda başına konaklama bedelini ve D5’e toplamı hesaplayın.',
      'Müdüre G21, üç oda numarası ve indirimli toplamı Excel ile yazın.',board,['G21',101,102,103,9*(r-100)],
      'Her oda üç gece kullanılacak. İndirimi dokuz oda-geceye uygulayın.',{pick:0});
    case 7:return task('12 Ocak sabahı 103’te arıza çıktı. Odadaki iki kişiyi grubun kalan süresi için yedek standart odaya taşıyın. İlk gece eski kayıtta kalır.',
      [['Kayıt','Durum'],['A17','103 klima'],['G21','14 Ocak çıkış'],['Tarife','Fark alınmaz'],['Bakım','15 Ocak açılır']],
      [['Yeni oda','104',rooms],['Eski odada geçen gece',1],['Yeni odadaki gece',2],['Fiyat farkı',0]],
      'Word’de A17 arıza ve taşıma tutanağı düzenleyin. G21, eski ve yeni oda, klima ve 15 Ocak açılışını içeren PDF oluşturun.',
      'Kat hizmetlerine A17, eski ve yeni odayı yazıp tutanağı ekleyin. Fiyat ve avans paylaşmayın.',floor,['A17',103,104],
      '101 ve 102 grubun diğer odalarıdır. 104 yedekti. Geçmiş geceyi ikinci kez ücretlendirmeyin.',
      {pick:0,pdf:['A17','G21',103,104,'klima','15 Ocak'],forbidden:[3000]});
    case 8:return task('Oda taşımasından önce ve sonra açılan servis fişlerini birleştirin. Aynı numaralı kahve fişi iki odada da görünüyor.',
      [['Fiş','Oda','Adet','Birim'],['K31',103,6,50],['K31',104,6,50],['Ç8',104,2,150]],
      [['Mükerrer fiş','K31'],['Kahve toplamı',300],['Çamaşır toplamı',300],['G21 ek hizmet',600]],
      'Servis.xlsx içinde D2 ve D3’e tekil hizmetleri çarpımla yazın. D4’te toplamı alın.',
      'Kasa ekibine G21, mükerrer kod ve tekil ek hizmet toplamını tabloyla iletin.',finance,['G21','K31',600],
      'Oda değişince fişin numarası değişmedi. Aynı kahve siparişi yalnız bir kez ödenir.');
    case 9:return task('G21’i kapatın. Ardından 15–19 Ocak için R31’e süit ayırın. Konuk iki seçeneği de kabul ediyor. Tercihiniz sonraki vardiyaların hesabını değiştirecek.',
      [['Kalem','Bilgi','TL'],['G21','9 gece',9*(r-100)],['Ekler','Tekil',600],['Avans','Alındı',3000],['201','Bahçe · gecelik',r+500],['202','Deniz · gecelik',r+800]],
      [['G21 son tahsilat',9*(r-100)-2400],['Tercih',chosen==='201'?'Ekonomi':'Manzara',['Ekonomi','Manzara']],['R31 süit',chosen,['201','202']],['R31 dört gece',4*rate(chosen,r)]],
      'Grup kapanış.xlsx içinde D2 ve D3’e kalanları, D4’e G21 son tahsilatını yazın.',
      'Müdüre Excel ekleyin. G21 tahsilatı, R31 oda numarası ve dört gecelik fiyatı yazın.',board,['G21',9*(r-100)-2400,'R31',chosen,4*rate(chosen,r)],
      'Ekonomi için 201, manzara için 202 seçilebilir. R31 henüz ödeme yapmadı.',{pick:2});
    case 10:return task('R31 bugün giriş yapacak. Kapora ulaştı. Havalimanı karşılama belgesini oluşturun ve uçuş güncellemesini bekleyin.',
      [['Uçuş','Saat','Kapı','Transfer'],['MK80','19.30','B2',400],['R31','Kapora',1500,'19 Ocak çıkış']],
      [['Ayrılan oda',suite,rooms],['Kalınacak gece',4],['Transfer',400],['Kapora sonrası kasa',cash+1500]],
      'Word’de R31, MK80, saat, kapı ve transfer ücretini içeren karşılama PDF’si hazırlayın. Oda numarasını dış yazışmaya koymayın.',
      'Konuğa güncel PDF’yi ekleyin. İletide uçuş, son saat ve kapı olsun.',guest('R31'),['MK80',time,gate],
      'Önce ilk uçuş bilgisini PDF yapın. Güncelleme geldiğinde eski saat ve kapıyı kaldırın.',
      {pick:0,pdf:['R31','MK80',time,gate,400],forbidden:[suite,...(revised?['19.30','B2']:[])]});
    case 11:return task('Bir arayan R31’in oda numarasını ve bulunan çantayı soruyor. Otel prosedürü yalnız kayıtlı adrese bildirim ve danışmada doğrulama istiyor.',
      [['Kayıt','Bilgi'],['Emanet','E51'],['Yer','Danışma'],['Teslim','Doğrulama sonrası'],['Arayan','Kayıt dışı']],
      [['Emanet kodu','E51'],['Yanıt kanalı','Kayıtlı adres',['Telefon','Kayıtlı adres','Grup listesi']],['Oda paylaşımı','Hayır',['Evet','Hayır']],['Teslim noktası','Danışma']],
      'E51, danışma ve doğrulama ifadeleriyle kısa bir Word teslim notu oluşturup PDF kaydedin. Oda numarası kullanmayın.',
      'Yalnız kayıtlı konuğa E51 ve danışma bilgisiyle notu gönderin.',guest('R31'),['E51','danışma'],
      'Arayan kişinin beyanı yeterli değil. Kayıtlı adresi kullanın ve oda bilgisini hem metinden hem PDF’den çıkarın.',
      {pdf:['E51','danışma','doğrulama'],forbidden:rooms});
    case 12:return task('R31’in dört gecelik süit hesabını kapatın. Dönüş transferi iptal edildi. Emanet ücretsiz teslim edildi.',
      [['Kalem','Adet','Birim'],['Süit '+suite,4,price],['Geliş',1,400],['Dönüş',0,400],['Kapora',1,1500]],
      [['Oda toplamı',4*price],['Ücretli transfer sayısı',1],['Son tahsilat',4*price-1100],['Yeni kasa',cash+4*price-1100]],
      'Süit.xlsx içinde D2 ve D3’e kalanları, D4’e tahsilatı yazın.',
      'Kasaya R31, seçilen süit numarası ve tahsilatı tabloyla gönderin.',finance,['R31',suite,4*price-1100],
      'Geliş transferini ekleyip kaporayı çıkarın. Gecelik fiyat 9. gün seçtiğiniz süite bağlıdır.');
    case 13:return task('G41 organizasyonu 20–22 Ocak için iki süit istedi. Sözleşmede iki odaya da bahçe süit fiyatı uygulanıyor.',
      [['Kayıt','Bilgi'],['201 ve 202','İki gece'],['Anlaşmalı gecelik',r+500],['Avans',2000],['Misafir',4]],
      [['Bahçe oda','201',rooms],['Deniz oda','202',rooms],['Oda-gece',4],['Konaklama kalan',4*r]],
      'Kontenjan.xlsx içinde D2 ve D3’e oda toplamlarını, D4’e sözleşme toplamını yazın.',
      'Müdüre G41, iki oda numarası ve toplam konaklama tutarını tabloyla gönderin.',board,['G41',201,202,4*(r+500)],
      '202 için liste fiyatı geçerli değil. İki oda da aynı grup tarifesinde.',{pick:0});
    case 14:return task('G41 için ilk servis emrini hazırlayın. Katılımcı sayısı kesinleşince mutfağa güncel talebi gönderin.',
      [['İlk talep','Adet','Birim'],['Kahve',12,75],['Öğle',12,150],['Salon','Mercan','21 Ocak']],
      [['İlk kahve tutarı',900],['İlk öğle tutarı',1800],['İlk toplam',2700],['Salon','Mercan']],
      'Önce Word’de G41, Mercan, kahve ve öğle adetleri ile toplamı içeren PDF oluşturun. Son sayı gelince Etkinlik.xlsx içinde D2 ve D3’e tutarları, D4’e toplamı yazın.',
      'Etkinlik ekibine iki dosyayı ekleyin. Gövdede G41, salon ve güncel toplam olsun.',events,['G41','Mercan',900+lunch*150],
      'Adetleri “12 kahve” ve “12 öğle” biçiminde yazın. İlk PDF’den sonra revizyon gelir.',
      {pdf:['G41','Mercan','12 kahve',lunch+' öğle',900+lunch*150],attach:['pdf','xlsx'],forbidden:revised?[2700,'12 öğle']:[]});
    case 15:return task('G41 çıkışında salon talebinin son sürümünü kullanın. Konaklama avansı etkinlik için tekrar düşülmeyecek.',
      [['Kalem','TL'],['Konaklama',4*(r+500)],['Avans',2000],['Kahve',900],['Öğle',900]],
      [['Etkinlik',1800],['Tam bedel',4*r+3800],['Kalan',4*r+1800],['Boşalan süit sayısı',2]],
      'Organizasyon.xlsx dosyasında D2 ve D3’e kalan tutarları, D4’e toplamı yazın.',
      'Kasaya G41, etkinlik bedeli ve son tahsilatı Excel ile iletin.',finance,['G41',1800,4*r+1800],
      '2.000 TL avans yalnız konaklamadan düşülür. Öğle yemeğinin düzeltilmiş adedi altıdır.');
    case 16:return task('Acentenin aynı odaya ardışık iki kaydı var. Çıkış gecesi sayılmaz. İlk rezervasyonun komisyonunu hesaplayın.',
      [['Kod','Oda','Ocak','Gecelik'],['R51',101,'25–27',r],['R52',101,'27–29',r],['R51','Komisyon','%10','Peşin']],
      [['İlk rezervasyon gecesi',2],['Çakışan gece',0],['R51 kesinti',r/5],['Hesaba geçen',2*r-r/5]],
      'Kanal.xlsx içinde D2’ye brüt × oran / 100, E2’ye kesinti sonrası net formülünü yazın.',
      'Kasaya R51, brüt, komisyon ve net tutarla tabloyu iletin.',finance,['R51',2*r,r/5,2*r-r/5],
      'İlk misafir 27 sabahı ayrılacağı için oda o akşam yeniden satılabilir. R52 henüz ödemedi.');
    case 17:return task('R51 çıkışını 28 Ocak’a uzattı. Konuk odasında kalacak. Yarın gelecek R52’yi en küçük numaralı boş standart odaya kaydırın.',
      [['Kural','Bilgi'],['R51','101 sabit'],['R52','27–29 Ocak'],['Uzatma',r],['Ek gece','Komisyonsuz']],
      [['R52 yeni oda','102',rooms],['Çakışan gece sayısı',1],['R51 yeni gece sayısı',3],['Ek ücret',r]],
      'R52’ye Word’de yeni teyit yazın. R52, yeni oda, 27 Ocak giriş ve 29 Ocak çıkış bilgisiyle PDF kaydedin.',
      'R52’ye yalnız güncel PDF gönderin. Gövdede R52 ve yeni oda olsun. Diğer konuk veya eski oda bilgisi paylaşmayın.',guest('R52'),['R52',102],
      'Oda takviminde 27 gecesini kontrol edin. 101 artık müsait değil. Bu teyit kapanışa taşınır.',
      {pick:0,pdf:['R52',102,'27 Ocak','29 Ocak'],forbidden:[101]});
    case 18:return task('R52 yeni odasına girerken iki gecenin tamamını ödüyor. R51 ek geceyi şimdi ödeyecek. Acente komisyonu konuk borcu değildir.',
      [['Kod','Toplam','Önceden alınan'],['R51',3*r,2*r],['R52',2*r,'Bugün alındı'],['R52','Giriş','27 Ocak']],
      [['Giriş odası','102',rooms],['R51 ek gece',r],['R52 ön ödeme',2*r],['Bugün gelen',3*r]],
      'Ön ödeme.xlsx içinde D2 ve D3’e R52 ödemesi sonrası, R51 ek ödemesi öncesi kalanları yazın. D4’e toplamı alın.',
      'R51 de ödedi. Kasaya Excel ile birlikte R51, R52, bugün alınan toplam ve iki hesabın son durumunu “kapandı” diye bildirin.',finance,['R51','R52',3*r,'kapandı'],
      'Tablo ara kontrolü gösterir. Gövdede bugün alınan iki ödemenin toplamı olmalı.',{pick:0});
    case 19:return task('R51 ayrıldı. Son gece dahil kesinleşmiş oda-geceleri raporlayın. İptal edilen R14 ve oda taşıması mükerrer gece oluşturmaz.',
      [['Grup','Rezervasyonlar'],['İlk hafta','R11 + R12 + R13'],['Grup','G21'],['Süit','R31 + G41'],['Son hafta','R51 + R52']],
      [['İlk hafta',10],['G21',9],['İki süit kaydı',8],['Son hafta',5],['Genel toplam',nights(l.bookings)]],
      'Geceleme.xlsx içinde D2–D5’e satır toplamlarını, D6’ya genel toplamı yazın. Üç slayt hazırlayın. İlk başlık Mavi Kıyı Otel, ikincisi geceleme grafiği, üçüncüsü tahsilat, çıkış ve kasa tutarları olsun.',
      'Müdüre Excel ile sunuyu gönderin. Gövdede Ocak, oda-gece toplamı ve kasa olsun.',board,['Ocak',32,cash],
      'Takvimde giriş ve çıkış farkını oda başına alın. Sunu’da Ctrl + M ve Ekle → Grafik → Geceleme tablosundan al komutunu kullanın.',
      {slides:true,attach:['xlsx','pptx']});
    case 20:return task('R52 çıkışını tamamlayın. Bu ayın eğitim dönemini kapatın. Konuk belgeleri içeride, toplu sonuçlar yönetimde kalacak.',
      [['Kayıt','Kontrol'],['R52','İki gece peşin'],['Kasa','Tahsilat − iade − komisyon'],['Belgeler','Ocak kapanış'],['Son oda','Kat kontrolüne gönderildi']],
      [['Çıkış odası','102',rooms],['Son borç',0],['Tahsilat',received],['İade ve komisyon',expense],['Kasa',cash],['Oda-gece',32]],
      'Ocak kapanış klasörünü ZIP olarak sıkıştırın. Word’de Mavi Kıyı Otel ve Ocak başlığıyla tahsilat, çıkış, kasa ve geceleme toplamını içeren PDF oluşturun. Konuk kodu kullanmayın.',
      'Müdüre yazın. Kasa ve kat hizmetlerini Gizli alanına ekleyin. Gövdede Ocak ve kasa tutarı olsun. Sadece toplu PDF ekleyin.',board,['Ocak',cash],
      'Belgeler içinde klasöre sağ tıklayıp ZIP oluşturun. Gizli adresleri noktalı virgülle ayırın. ZIP gönderilmez.',
      {pick:0,archive:true,pdf:['Mavi Kıyı Otel','Ocak','tahsilat',received,'çıkış',expense,'kasa',cash,'geceleme',32],bcc:[finance,floor]});
  }
}
