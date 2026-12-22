import {office,couriers} from './defter.js';
import {task,rows,single,plus,minus,times} from './ortak.js';
import {grid} from '../site/tablolar.js';
export const titles=['Dosya düzeni','Toplantı duyurusu','Satış tablosu','Güvenli teklif','Hafta arşivi',
  'Tekliften siparişe','Şüpheli adres talebi','Parçalı sevkiyat','Kargo sözleşmesi','Teslim kapısı değişti',
  'Hasar kaydı','Değişim ve tahsilat','Eğitim kapasitesi','Malzeme açığı','Salon ve saat revizyonu',
  'Katılım ve kararlar','Eylem takibi','Bütçe mutabakatı','Proje sunumu','İş dosyasını kapat'];
const boss=office.board,client='teklif@egeofis.ornek',depot='depo@yildizticaret.ornek',finance='hesap@yildizticaret.ornek';
const groups=['satis@yildizticaret.ornek','destek@yildizticaret.ornek'];
const changes={
  10:{message:'Ege Ofis güvenliği A kapısını kapattı. Yeni giriş B kapısı, saat 15.30. Eski kapıyı ve saati hem PDF’den hem iletiden çıkarın.'},
  15:{message:'Mavi Salon bakımda. Aynı gün Çınar Salonu saat 11.00 için onay geldi. İlk PDF’yi ve iletiyi güncelleyin.'}
};
export function assignment(day,l,selection,revised=false){
  const job=task(day,titles,changes[day],revised);
  const {firm,cash,received,expense}=l;
  const pick=couriers.find(c=>c.name===selection)||couriers[0];
  const gate=revised?'B kapısı':'A kapısı',time=revised?'15.30':'13.00';
  const room=revised?'Çınar Salonu':'Mavi Salon',hour=revised?'11.00':'09.30';
  switch(day){
    case 6:return job('Ege Ofis ilk haftaki teklifi kabul etti. İş takip defterindeki teklif ile satın alma talebini karşılaştırın. Proje hesabı yalnız bu siparişi izler.',
      [['Belge','Ürün','Adet','Birim TL'],['S-26','Klavye',10,480],['Eski taslak','Klavye',12,480],['Avans','Banka','%25','Bugün']],
      [['Onaylı adet',10],['Sipariş toplamı',4800],['Avans',1200],['Açık tutar',3600]],
      'Sipariş.xlsx içinde D2’ye adet × fiyat, F2’ye avans yüzdesinin TL karşılığı, G2’ye kalanı formülle yazın.',
      'Muhasebeye S-26, avans ve kalan tutarı tabloyla iletin. Eski haftanın satışlarını bu tahsilata eklemeyin.',finance,['S-26',1200,3600],
      'D2 ile E2’yi çarpıp 100’e bölün. G2 toplamdan avans çıkarılınca kalandır.',
      {sheet:grid('Sipariş',[['Kod','Adet','Birim','Tutar','Avans %','Avans','Kalan'],['S-26',10,480,null,25]],{D:times,F:i=>'D'+i+'*E'+i+'/100',G:i=>'D'+i+'-F'+i})});
    case 7:return job('Teslimden önce iki farklı adres talebi geldi. Şirketin kuralına göre değişiklik yalnız kayıtlı adres ve telefon teyidi birlikte varsa işlenir.',
      [['Kayıt','Gönderen','Telefon','Talep'],['K-06',client,'Teyitli','Merkez'],['K-07','depo@ege-ofis.ornek','Yok','Yeni adres'],['S-26','İç not','—','Avans 1200 TL']],
      [['Geçerli kayıt','K-06'],['Şüpheli kayıt','K-07'],['Adres kararı','Merkez',['Yeni adres','Merkez']],['İşlem','Teyit iste',['Onayla','Teyit iste']]],
      'Word’de S-26 için K-07 değişikliğinin beklemede olduğunu ve Merkez teslimi için teyit istediğinizi yazın. PDF yapın.',
      'Yalnız kayıtlı müşteriye S-26 ve teyit talebiyle PDF gönderin. Avansı ve şüpheli adresi paylaşmayın.',client,['S-26','teyit'],
      'Kayıtlı kişi ilk hafta teklifi alan kişidir. PDF’de “K-07 beklemede” ifadesini kullanın.',
      {pdf:['S-26','K-07','beklemede','Merkez','teyit'],forbidden:[1200,'ege-ofis']});
    case 8:return job('Merkez teyit edildi. S-26 için ana depoda sekiz ürün hazır. Eksik iki ürünü yedek depodan aktarın. Aynı koli etiketi ikinci kez taranmış.',
      [['Etiket','Depo','Adet'],['P1','Ana',5],['P2','Ana',3],['P2','Tarama kopyası',3],['P3','Yedek',2]],
      [['Mükerrer etiket','P2'],['Ana depo',8],['Aktarılacak',2],['Tekil koli sayısı',3]],
      'Sevk.xlsx içinde D2–D4’e istenen adetten hazır adedi çıkarın. D5’e açık toplamını yazın. D sütununu filtreleyip yalnız aktarım gereken koliyi gösterin.',
      'Depoya P-08 sevk kodu, aktarım etiketi ve eksik adedi Excel ile bildirin.',depot,['P-08','P3',2],
      'P3 için ana depoda 0 hazır. Kalan sütunundan yalnız 0 işaretini kaldırın.',
      {sheet:rows('Sevk',['Koli','İstenen','Hazır','Kalan'],[['P1',5,5],['P2',3,3],['P3',2,0]],minus),filter:true,filterRows:[['P1',0],['P2',0],['P3',2]]});
    case 9:return job('Teslim için son gün 18 Ocak, taşıma limiti 320 TL. İki uygun firmadan hız veya maliyet önceliğine göre birini seçin.',
      [['Firma','Taşıma','Sigorta','Ocak'],['Yel',150,30,18],['Ok',260,40,15],['Dağ',100,20,19]],
      [['Gecikecek firma','Dağ'],['Öncelik',pick.name==='Ok'?'Hız':'Maliyet',['Hız','Maliyet']],['Firma',pick.name,['Dağ','Yel','Ok']],['Sigortalı tutar',pick.cost]],
      'Kargo.xlsx içinde her teklifin sigorta dahil fiyatını D2–D4’e yazın.',
      'Müdüre firma, teslim tarihi, toplam bedel ve hız veya maliyet gerekçesiyle Excel gönderin. Seçim onaylandığında ücret ödenir.',boss,[pick.name,pick.date+' Ocak',pick.cost,pick.name==='Ok'?'hız':'maliyet'],
      'Yel daha ucuz, Ok daha hızlıdır. En düşük teklif son tarihe yetişemiyor.',
      {sheet:grid('Kargo',[['Firma','Taşıma','Sigorta','Toplam'],['Yel',150,30],['Ok',260,40],['Dağ',100,20]],{D:plus})});
    case 10:return job('Sabah dağıtım listesini kesinleştirin. Seçtiğiniz firmanın teslim tarihini kullanın. Güvenlik birimi ilk PDF’yi inceleyecek.',
      [['Kod','Taşıyıcı','Teslim','Yer','Saat'],['S-26',firm.name,firm.date+' Ocak','A kapısı','13.00'],['P-08','3 koli','Merkez','10 klavye','—']],
      [['Taşıyıcı',firm.name],['Gün',firm.date],['Koli',3],['Ürün',10]],
      'Word’de S-26 teslim belgesine firma, tarih, kapı, saat ve “3 koli” bilgisini ekleyip PDF oluşturun.',
      'Ege Ofis’e S-26, kapı ve saat bilgisiyle güncel PDF’yi gönderin. İç taşıma ücretini yazmayın.',client,['S-26',gate,time],
      'İlk formdan sonra güvenlik notunu bekleyin. Kapı ve saati iki yerde de güncelleyin.',
      {pdf:['S-26',firm.name,firm.date+' Ocak',gate,time,'3 koli'],forbidden:[firm.cost,...(revised?['A kapısı','13.00']:[])]});
    case 11:return job('Müşteri üçüncü kolide bir klavyenin hasarlı olduğunu bildirdi. Aynı seri numarasını taşıyan fotoğraf ve tutanağı iki ürün saymayın.',
      [['Kanıt','Seri','Durum'],['Tutanak','KL77','Hasarlı'],['Fotoğraf','KL77','Hasarlı'],['Teslim','10 klavye','1 değişim'],['Kayıt','D-11','Bedelsiz']],
      [['Tekil hasar',1],['Sağlam adet',9],['Değişim bedeli',0],['Dosya kodu','D-11']],
      'Word’de D-11 numaralı değişim notuna S-26, KL77, bedelsiz ve “1 klavye” bilgilerini yazıp PDF alın.',
      'Müşteriye D-11 ve bedelsiz değişim teyidi ile yalnız bu PDF’yi gönderin.',client,['D-11','bedelsiz'],
      'Fotoğraf ikinci bir ürün değildir. Değişim yeni satış oluşturmaz.',{pdf:['D-11','S-26','KL77','bedelsiz','1 klavye']});
    case 12:return job('Yeni ürün kabul edildi. Kalan banka ödemesini siparişle eşleştirin. Değişim kargosunu firma karşılıyor.',
      [['Kayıt','TL'],['Sipariş',4800],['Önceden alınan',1200],['B12 havale',3600],['Değişim kargosu',90],['Önceki proje bakiyesi',cash]],
      [['Toplam tahsilat',4800],['Müşteri borcu',0],['Bugünkü net giriş',3510],['Yeni proje bakiyesi',cash+3510]],
      'Kapanış.xlsx içinde D2’de avanstan sonra beklenen tutarı, F2’de havaleden sonra kalan borcu bulun.',
      'Muhasebeye S-26, B12, son havale ve “kapandı” bilgisini tabloyla iletin.',finance,['S-26','B12',3600,'kapandı'],
      'Kargo işletme gideridir. F2 için beklenenden gelen havaleyi çıkarın.',
      {sheet:grid('Kapanış',[['Kod','Toplam','Avans','Beklenen','Gelen','Borç'],['S-26',4800,1200,null,3600]],{D:minus,F:i=>'D'+i+'-E'+i})});
    case 13:return job('Satış ve destek ekipleri 25 Ocak’ta eğitim alacak. Ortak çalışanların ikinci kayıtlarını çıkarın. En küçük uygun salonu seçin.',
      [['Liste','Kişi'],['Satış',12],['Destek',9],['İki listede ortak',3],['Mavi Salon',20],['Küçük Salon',16]],
      [['Ham kayıt',21],['Tekil katılımcı',18],['Salon','Mavi Salon',['Küçük Salon','Mavi Salon']],['Boş koltuk',2]],
      'Katılım.xlsx içinde D2 ve D3’e kayıt sayısından tekrarı düşün. D4’te tekil sayıyı toplayın.',
      'Müdüre E-25, tekil sayı ve ilk salon seçimiyle tabloyu gönderin.',boss,['E-25',18,'Mavi Salon'],
      'Üç ortak çalışan satışta kalıyor. Destek satırında yalnız bir kez düşülüyor.',
      {sheet:rows('Katılım',['Ekip','Kayıt','Tekrar','Tekil'],[['Satış',12,0],['Destek',9,3]],minus)});
    case 14:return job('Her katılımcı için bir eğitim dosyası gerekiyor. Hazır görünen eski sürümler geçersiz. Matbaa kopya sayısını iki kez yazmış.',
      [['Belge','Adet','Birim'],['Eski sürüm',6,0],['E-25 baskı',18,30],['E-25 kopya',18,30],['Tavan',600,'TL']],
      [['Geçerli baskı',18],['Geçersiz dosya',6],['Ödenecek',540],['Bütçe farkı',60]],
      'Baskı.xlsx içinde D2’ye miktar × fiyat, F2’ye tavandan kalan bütçeyi yazın.',
      'Muhasebeye E-25, baskı adedi ve tutarını tabloyla gönderin.',finance,['E-25',18,540],
      'Tavan tutarı ikinci gider değil. F2 için E2’den D2’yi çıkarın.',
      {sheet:grid('Baskı',[['Kod','Adet','Birim','Tutar','Tavan','Kalan'],['E-25',18,30,null,600]],{D:times,F:i=>'E'+i+'-D'+i})});
    case 15:return job('İlk salon talebine göre davet taslağını hazırlayın. Kesin rezervasyon yanıtı ilk PDF’den sonra gelecek.',
      [['Etkinlik','Tarih','Saat','Yer'],['E-25','25 Ocak','09.30','Mavi Salon'],['Ücret',600,'18 kişi','İki ekip']],
      [['Gün',25],['Katılımcı',18],['Salon bütçesi',600],['Grup sayısı',2]],
      'Word’de E-25 eğitim davetine tarih, saat ve salonu ekleyin. PDF oluşturun.',
      'Kime alanında müdür, Gizli alanında satış ve destek ekipleri olsun. Gövdede E-25, kesin salon ve saat yer alsın.',boss,['E-25',room,hour],
      'İlk taslağı saklayın. Yeni salonu ve saati farklı bir PDF’ye kaydedin. Gizli adreslerini noktalı virgülle ayırın.',
      {pdf:['E-25','eğitim','25 Ocak',room,hour],bcc:groups,forbidden:[600,...(revised?['Mavi Salon','09.30']:[])]});
    case 16:return job('İmza çizelgesinde biri iki kez imza attı. İkram önceden sipariş edilen 18 kişiye göre faturalandırılıyor.',
      [['Kalem','Adet'],['Satış imza',11],['Destek imza',6],['Satış tekrar',1],['Sipariş',18],['Birim TL',100]],
      [['Tekil katılım',16],['Mazeret',2],['İkram tutarı',1800],['Kullanılmayan ikram TL',200]],
      'İmza.xlsx içinde D2 ve D3’te tekrarları çıkarın. D4’te tekil katılımı toplayın.',
      'Müdüre K-16, katılım, mazeret ve ikram toplamını tabloyla bildirin.',boss,['K-16',16,2,1800],
      '11 + 6 imzanın biri tekrar. Hazırlanan ikramların tamamı ödendi.',
      {sheet:rows('İmza',['Ekip','İmza','Tekrar','Katılım'],[['Satış',11,1],['Destek',6,0]],minus)});
    case 17:return job('Karar tutanağındaki açık görevleri ayırın. Biten işi tekrar atamayın. Önce teslim edilecek işi belirleyin.',
      [['Kod','Ekip','Son gün','Durum'],['A1','Satış','28 Ocak','Açık'],['A2','Destek','27 Ocak','Açık'],['A3','Satış','25 Ocak','Bitti']],
      [['Açık görev',2],['İlk kod','A2'],['İlk ekip','Destek'],['Son gün',28]],
      'T-17 başlıklı Word takip notuna A1 ile Satış ve 28 Ocak bilgilerini, A2 ile Destek ve 27 Ocak bilgilerini yazın. PDF alın.',
      'Müdüre T-17 ve önce tamamlanacak görev koduyla PDF gönderin. A3 yer almasın.',boss,['T-17','A2'],
      'İki açık görevi iki ayrı satırda gösterin. Bu belge arşive taşınır.',{pdf:['T-17','A1','Satış','28 Ocak','A2','Destek','27 Ocak'],forbidden:['A3']});
    case 18:return job('Proje masraf dökümüne aynı değişim fişi iki kez alınmış. İş takip defteri ve proje hesabını kullanarak kayıtla mutabakat yapın.',
      [['Belge','TL'],['Tahsilat',received],['Masraf taslağı',expense+90],['İkinci D-11',90],['Doğrulanmış bakiye',cash]],
      [['Mükerrer tutar',90],['Tekil gider',expense],['Net proje bakiyesi',cash],['Son fark',0]],
      'Mutabakat.xlsx içinde D2’ye taslaktan tekrarı düşün. F2’de tahsilattan doğru gideri çıkarın.',
      'Muhasebeye D-11, tekil gider ve proje bakiyesiyle tabloyu gönderin.',finance,['D-11',expense,cash],
      'İlk haftanın satış raporu başka bir hesap. F2 = E2 − D2.',
      {sheet:grid('Mutabakat',[['Dosya','Taslak','Tekrar','Gider','Tahsilat','Net'],['S-26',expense+90,90,null,received]],{D:minus,F:i=>'E'+i+'-D'+i})});
    case 19:return job('İki kargo belgesini tek başlıkta birleştirin. Dört gider grubunun toplamını mutabakatla karşılaştırın.',
      [['Başlık','Kaynak'],['Kargo',firm.name+' + değişim'],['Dosya','Baskı'],['Salon','Rezervasyon'],['İkram','18 sipariş']],
      [['Kargo toplamı',firm.cost+90],['Eğitim toplamı',2940],['Genel gider',expense],['Proje bakiyesi',cash]],
      'Dağılım.xlsx içinde D2–D5’e satır toplamlarını, D6’ya genel toplamı yazın. Üç slayt hazırlayın. İlk başlık Yıldız Ticaret, ikinci gider grafiği, üçüncü tahsilat, gider ve bakiye tutarları olsun.',
      'Müdüre S-26 ve bakiye ile Excel ve sunuyu gönderin.',boss,['S-26',cash],
      'Kaydedilen tabloyu ikinci slaytta Ekle → Grafik → Gider tablosundan al ile kullanın.',
      {sheet:rows('Dağılım',['Grup','İlk','Ek','Tutar'],[['Kargo',firm.cost,90],['Dosya',540,0],['Salon',600,0],['İkram',1800,0]],plus),slides:true,attach:['xlsx','pptx']});
    case 20:return job('Müdür iki açık görevin de zamanında kapandığını bildirdi. İlk hafta satışını S-26 proje tahsilatından ayrı tutun. Yönetim arşivini kapatın.',
      [['Kontrol','Bilgi'],['A2','27 Ocak kapandı'],['A1','28 Ocak kapandı'],['İlk hafta','İş takip defteri'],['Arşiv','Belgeler → Ocak kapanış']],
      [['Açık görev',0],['İlk hafta satış',l.sales],['Proje tahsilatı',received],['Gider',expense],['Bakiye',cash]],
      'Ocak kapanış klasörünü ZIP olarak sıkıştırın. Word’de Yıldız Ticaret, S-26, taşıyıcı, tahsilat, gider, bakiye ve üç proje tutarı ile kapanış PDF’si oluşturun.',
      'Müdüre Ocak ve proje bakiyesiyle yalnız PDF gönderin. Muhasebeyi Gizli alanına alın. ZIP ve ilk hafta satışı paylaşılmayacak.',boss,['Ocak',cash],
      'Son üç teslim klasörde hazır. Klasöre sağ tıklayıp ZIP oluşturun. Raporda tahsilat 4.800 TL.',
      {archive:true,pdf:['Yıldız Ticaret','S-26',firm.name,'tahsilat',received,'gider',expense,'bakiye',cash],bcc:[finance],forbidden:[l.sales]});
  }
}
