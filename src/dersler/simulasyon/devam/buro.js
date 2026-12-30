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
  15:{message:'Mavi Salon bakımda. Aynı gün Çınar Salonu saat 11.00 için onay geldi. Eski salon ve saati kaldırın. Güncel PDF’yi farklı adla kaydedin.'}
};
export function assignment(day,l,selection,revised=false){
  const job=task(day,titles,changes[day],revised);
  const {firm,cash,received,expense}=l;
  const pick=couriers.find(c=>c.name===selection)||couriers[0];
  const gate=revised?'B kapısı':'A kapısı',time=revised?'15.30':'13.00';
  const room=revised?'Çınar Salonu':'Mavi Salon',hour=revised?'11.00':'09.30';
  switch(day){
    case 6:return job('Ege Ofis’in kabul ettiği teklifi iş takip defterinden bulun. S-26 satın alma talebiyle karşılaştırın. Eski taslağı ve ilk haftanın satışlarını hesaba katmayın. Avans bugün yatıyor. Onaylı adedi, sipariş toplamını, avansı ve açık tutarı belirleyin.',
      [['Belge','Ürün','Adet','Birim TL'],['S-26','Klavye',10,480],['Eski taslak','Klavye',12,480],['Avans','Banka','%25','Bugün']],
      [['Onaylı adet',10],['Sipariş toplamı',4800],['Avans',1200],['Açık tutar',3600]],
      'Sipariş.xlsx dosyasında D2’de adet ile birim fiyatı çarpın. F2’de toplam tutar ve E2’deki yüzde değerinden avansı TL olarak hesaplayın. G2’de avans sonrası borcu bulun.',
      'Muhasebeye (hesap@yildizticaret.ornek) Sipariş.xlsx dosyasını gönderin. İleti metnine S-26 kodunu, avans tutarını ve kalan borcu TL olarak yazın.',finance,['S-26',1200,3600],
      'D2 ile E2’yi çarpıp 100’e bölün. G2 toplamdan avans çıkarılınca kalandır.',
      {sheet:grid('Sipariş',[['Kod','Adet','Birim','Tutar','Avans %','Avans','Kalan'],['S-26',10,480,null,25]],{D:times,F:i=>'D'+i+'*E'+i+'/100',G:i=>'D'+i+'-F'+i})});
    case 7:return job('Ege Ofis’in kayıtlı adresi teklif@egeofis.ornek. Adres değişikliği için hem kayıtlı adresten talep hem telefon teyidi gerekiyor. Geçerli ve şüpheli kayıtların kodlarını bulun. Teslim yerini ve doğrulanmamış taleple ilgili işlemi seçin.',
      [['Kayıt','Gönderen','Telefon','Talep'],['K-06',client,'Teyitli','Merkez'],['K-07','depo@ege-ofis.ornek','Yok','Yeni adres'],['S-26','İç not','—','Avans 1200 TL']],
      [['Geçerli kayıt','K-06'],['Şüpheli kayıt','K-07'],['Adres kararı','Merkez',['Yeni adres','Merkez']],['İşlem','Teyit iste',['Onayla','Teyit iste']]],
      'Word’de sipariş kodunu (S-26), adres değişikliği talebinin kayıt kodunu ve geçerli teslim yerini yazın. Talebin durumunu “onaylandı” veya “beklemede” olarak belirtin. Telefon teyidi eksikse “teyit” sözcüğüyle doğrulama isteyin. Belgeyi PDF olarak kaydedin.',
      'Yalnızca adres kontrol PDF’sini kayıtlı müşteri adresine gönderin. İleti metninde S-26 kodunu yazın. Eksik doğrulama varsa “teyit” isteyin. Konuda, metinde ve PDF’de avans tutarına ve şüpheli e-posta adresine yer vermeyin.',client,['S-26','teyit'],
      'Gönderen adreslerini harf harf karşılaştırın. Her kayıt için telefon sütununu da kontrol edin.',
      {pdf:['S-26','K-07','beklemede','Merkez','teyit'],forbidden:[1200,'ege-ofis']});
    case 8:return job('S-26 siparişinin tamamı Merkez’e gidecek. Aynı etiketin tekrar taranmasını ikinci koli saymayın. Tekrarlanan etiketi ve tekil koli sayısını belirleyin. Ana depoda hazır olan ve yedek depodan aktarılacak adetleri ayrı hesaplayın.',
      [['Etiket','Depo','Adet'],['P1','Ana',5],['P2','Ana',3],['P2','Ana',3],['P3','Yedek',2]],
      [['Mükerrer etiket','P2'],['Ana depodaki ürün adedi',8],['Aktarılacak ürün adedi',2],['Tekil koli sayısı',3]],
      'Sevk.xlsx dosyasında D2–D4’te istenen adetten hazır adedi çıkarın. D5’te eksik adetleri toplayın. D sütununda sıfırları filtre dışında bırakıp kaydedin.',
      'Depoya (depo@yildizticaret.ornek) Sevk.xlsx dosyasını gönderin. İleti metnine P-08 sevk kodunu, yedek depodan aktarılacak kolinin etiketini ve eksik ürün adedini yazın.',depot,['P-08','P3',2],
      'Kalan sütununda filtreyi açın. Sıfır değerinin işaretini kaldırın. Toplam satırını koruyun.',
      {sheet:rows('Sevk',['Koli','İstenen','Hazır','Kalan'],[['P1',5,5],['P2',3,3],['P3',2,0]],minus),filter:true,filterRows:[['P1',0],['P2',0],['P3',2]]});
    case 9:return job('Teslim için son gün 18 Ocak. Sigorta dahil üst sınır 320 TL. Gecikecek firmayı belirleyin. Ardından tek bir öncelik seçin. Her iki sınırı da karşılayan teklifler arasından hız önceliğinde en erken teslim eden, maliyet önceliğinde sigortalı toplamı en düşük olan firmayı seçin.',
      [['Firma','Taşıma (TL)','Sigorta (TL)','Teslim günü (Ocak)'],['Yel',150,30,18],['Ok',260,40,15],['Dağ',100,20,19]],
      [['Gecikecek firma','Dağ'],['Öncelik',pick.name==='Ok'?'Hız':'Maliyet',['Hız','Maliyet']],['Firma',pick.name,['Dağ','Yel','Ok']],['Sigortalı tutar',pick.cost]],
      'Kargo.xlsx içinde D2–D4’te her teklifin taşıma ve sigorta ücretlerini formülle toplayın.',
      'Müdüre (ahmet@yildizticaret.ornek) Kargo.xlsx dosyasını gönderin. İleti metnine seçtiğiniz firmayı, teslim tarihini gün ve ay olarak, sigortalı toplamı TL olarak ve önceliğinizi (“hız” veya “maliyet”) yazın.',boss,[pick.name,pick.date+' Ocak',pick.cost,pick.name==='Ok'?'hız':'maliyet'],
      'Önce teslim gününü ve sigortalı toplamı sınırlarla karşılaştırın. Kalan teklifleri önceliğinize göre sıralayın.',
      {sheet:grid('Kargo',[['Firma','Taşıma','Sigorta','Toplam'],['Yel',150,30],['Ok',260,40],['Dağ',100,20]],{D:plus})});
    case 10:return job('Sabah dağıtım listesini kesinleştirin. Seçtiğiniz firmanın teslim tarihini kullanın. Güvenlik birimi ilk PDF’yi inceleyecek.',
      [['Kayıt','Bilgi'],['S-26',firm.name+' · '+firm.date+' Ocak'],['Merkez','A kapısı · 13.00'],['P-08','3 koli · 10 klavye']],
      [['Taşıyıcı',firm.name],['Teslim günü (sayıyla)',firm.date],['Koli sayısı',3],['Ürün adedi',10]],
      'Word’de teslim belgesine S-26 kodunu, taşıyıcı adını, teslim gününü ve ayını, kapıyı, saati ve koli sayısını yazın. PDF oluşturun. Taşıma ücretini hiçbir aşamada paylaşmayın.',
      'Ege Ofis’e (teklif@egeofis.ornek) yalnız güncel PDF’yi gönderin. İleti metnine S-26 kodunu, yeni kapıyı ve saati yazın. Eski kapı, eski saat ve taşıma ücreti konu, metin veya PDF’de bulunmasın.',client,['S-26',gate,time],
      'İlk formdan sonra güvenlik notunu bekleyin. Kapı ve saati iki yerde de güncelleyin.',
      {pdf:['S-26',firm.name,firm.date+' Ocak',gate,time,'3 koli'],forbidden:[firm.cost,...(revised?['A kapısı','13.00']:[])]});
    case 11:return job('Müşteri üçüncü kolide hasar bildirdi. Aynı seri numarasını taşıyan fotoğraf ve tutanağı iki ürün saymayın.',
      [['Kanıt','Seri','Durum'],['Tutanak','KL77','Hasarlı'],['Fotoğraf','KL77','Hasarlı'],['Teslim','—','10 klavye'],['Kayıt','D-11','Bedelsiz']],
      [['Tekil hasar',1],['Sağlam adet',9],['Değişim bedeli',0],['Dosya kodu','D-11']],
      'Word’de değişim notuna kayıt kodunu, S-26 sipariş kodunu, seri numarasını ve ücret durumunu yazın. Değişecek adedi rakamla belirtip yanına “klavye” yazın. Notu PDF olarak kaydedin.',
      'Ege Ofis’e (teklif@egeofis.ornek) yalnız değişim PDF’sini gönderin. İleti metninde değişim kayıt kodunu ve ücret durumunu belirtin.',client,['D-11','bedelsiz'],
      'Kanıtları seri numarasına göre eşleştirin. Ücret durumunu kayıt satırından okuyun.',{pdf:['D-11','S-26','KL77','bedelsiz','1 klavye']});
    case 12:return job('S-26 değişimi kabul edildi. Önceki proje bakiyesine avans zaten dahil. Bugünkü net girişi bulurken gelen havaleden işletmenin ödediği değişim kargosunun ücretini çıkarın. Kargoyu müşteri borcuna eklemeyin.',
      [['Kayıt','TL'],['Sipariş',4800],['Önceden alınan',1200],['B12 havale',3600],['Değişim kargosu',90],['Önceki proje bakiyesi',cash]],
      [['Toplam tahsilat',4800],['Müşteri borcu',0],['Bugünkü net giriş',3510],['Yeni proje bakiyesi',cash+3510]],
      'Kapanış.xlsx içinde D2’de avanstan sonra beklenen tutarı, F2’de havaleden sonra kalan borcu bulun.',
      'Muhasebeye (hesap@yildizticaret.ornek) Kapanış.xlsx dosyasını gönderin. İleti metnine S-26 sipariş kodunu, B12 havale kodunu, son havale tutarını ve borcun durumunu F2’ye göre “açık” veya “kapandı” olarak yazın.',finance,['S-26','B12',3600,'kapandı'],
      'Kargo işletme gideridir. F2 için beklenenden gelen havaleyi çıkarın.',
      {sheet:grid('Kapanış',[['Kod','Toplam','Avans','Beklenen','Gelen','Borç'],['S-26',4800,1200,null,3600]],{D:minus,F:i=>'D'+i+'-E'+i})});
    case 13:return job('25 Ocak eğitimi için önce iki listedeki kayıtları toplayın. Ortak çalışanları yalnız satışta sayın. Herkese yer olan en küçük salonu seçip boş koltukları hesaplayın.',
      [['Liste','Kişi'],['Satış',12],['Destek',9],['İki listede ortak',3],['Mavi Salon',20],['Küçük Salon',16]],
      [['Ham kayıt',21],['Tekil katılımcı',18],['Salon','Mavi Salon',['Küçük Salon','Mavi Salon']],['Boş koltuk',2]],
      'Katılım.xlsx dosyasında D2 ve D3’te kayıt sayısından tekrarları çıkarın. D4’te iki ekibin tekil katılımcı sayılarını toplayın.',
      'Müdüre (ahmet@yildizticaret.ornek) Katılım.xlsx dosyasını gönderin. İleti metnine E-25 kodunu, tekil katılımcı sayısını ve seçtiğiniz salonun adını yazın.',boss,['E-25',18,'Mavi Salon'],
      'Ortak çalışanları yalnızca Destek satırındaki kayıt sayısından çıkarın.',
      {sheet:rows('Katılım',['Ekip','Kayıt','Tekrar','Tekil'],[['Satış',12,0],['Destek',9,3]],minus)});
    case 14:return job('Her katılımcıya bir güncel dosya gerekiyor. Eski sürümleri kullanmayın. Matbaa kayıtlarında aynı baskı kodunu yalnızca bir kez sayın. Eski sürüm sayısına tekrarlanan kayıtları eklemeyin. Toplam baskı ücretini hesaplayıp 600 TL’lik bütçeden kalan tutarı bulun.',
      [['Belge','Adet','Birim fiyat (TL)'],['Eski sürüm',6,0],['E-25 baskı',18,30],['E-25 baskı',18,30]],
      [['Geçerli baskı',18],['Eski sürüm adedi',6],['Ödenecek',540],['Bütçe farkı',60]],
      'Baskı.xlsx içinde D2’ye miktar × fiyat, F2’ye tavandan kalan bütçeyi yazın.',
      'Muhasebeye (hesap@yildizticaret.ornek) Baskı.xlsx dosyasını gönderin. İleti metnine E-25 kodunu, geçerli baskı adedini ve toplam baskı ücretini yazın.',finance,['E-25',18,540],
      'Kalan bütçeyi hesaplarken toplam baskı ücretini bütçe sınırından çıkarın.',
      {sheet:grid('Baskı',[['Kod','Adet','Birim','Tutar','Tavan','Kalan'],['E-25',18,30,null,600]],{D:times,F:i=>'E'+i+'-D'+i})});
    case 15:return job('İlk salon talebine göre davet taslağını hazırlayın. Kesin rezervasyon yanıtı ilk PDF’den sonra gelecek.',
      [['Kayıt','Bilgi'],['E-25','25 Ocak · 09.30'],['Yer','Mavi Salon'],['Salon ücreti','600 TL'],['Katılım','18 kişi · İki ekip']],
      [['Eğitim günü (sayıyla)',25],['Katılımcı sayısı',18],['Salon bütçesi',600],['Grup sayısı',2]],
      'Word’de davete E-25 kodunu, “eğitim” sözcüğünü, tarihi, saati ve salon adını yazın. PDF oluşturun. Salon ücretini taslak dahil hiçbir belgeye veya iletiye yazmayın.',
      'Kime alanına müdürü (ahmet@yildizticaret.ornek), Gizli alanına satış ve destek ekiplerini (satis@yildizticaret.ornek ve destek@yildizticaret.ornek) yazın. Ekip adreslerini noktalı virgülle ayırın. İleti metnine E-25 kodunu, kesin salon adını ve saati yazın. Yalnız güncel PDF’yi ekleyin. Konudan, metinden ve PDF’den eski salonu, eski saati ve ücreti çıkarın.',boss,['E-25',room,hour],
      'Taslağı göndermeden rezervasyon yanıtını bekleyin. Gizli adreslerini noktalı virgülle ayırın.',
      {pdf:['E-25','eğitim','25 Ocak',room,hour],bcc:groups,forbidden:[600,...(revised?['Mavi Salon','09.30']:[])]});
    case 16:return job('Her ekipte tekrarlanan imzaları çıkarın. Herkes için bir ikram sipariş edildi. Gelmeyenleri mazeretli sayın. Toplam faturayı sipariş sayısına, kullanılmayan ikram bedelini mazeretli kişi sayısına göre hesaplayın.',
      [['Kalem','Adet'],['Satış imza',11],['Destek imza',6],['Satış tekrar',1],['Sipariş',18],['Birim TL',100]],
      [['Tekil katılım',16],['Mazeret',2],['İkram tutarı',1800],['Kullanılmayan ikram TL',200]],
      'İmza.xlsx içinde D2 ve D3’te tekrarları çıkarın. D4’te tekil katılımı toplayın.',
      'Müdüre (ahmet@yildizticaret.ornek) İmza.xlsx dosyasını gönderin. İleti metninde K-16 kodunu, tekil katılımcı sayısını, mazeretli kişi sayısını ve toplam ikram bedelini belirtin.',boss,['K-16',16,2,1800],
      'Katılım için imza kayıtlarını, fatura için sipariş sayısını kullanın.',
      {sheet:rows('İmza',['Ekip','İmza','Tekrar','Katılım'],[['Satış',11,1],['Destek',6,0]],minus)});
    case 17:return job('Yalnız açık görevleri sayın. En erken teslim edilecek görevin kodunu ve ekibini belirleyin. En geç teslim günü alanına açık görevler arasındaki en geç teslim tarihinin gününü rakamla yazın.',
      [['Kod','Ekip','Son gün','Durum'],['A1','Satış','28 Ocak','Açık'],['A2','Destek','27 Ocak','Açık'],['A3','Satış','25 Ocak','Bitti']],
      [['Açık görev',2],['İlk kod','A2'],['İlk ekip','Destek'],['En geç teslim günü',28]],
      'Word’de T-17 başlıklı takip notu oluşturun. Her açık görevi ayrı satırda kodu, sorumlu ekibi ve teslim tarihiyle (gün ve ay) yazıp PDF alın. Biten göreve değinmeyin.',
      'Müdüre (ahmet@yildizticaret.ornek) takip PDF’sini gönderin. İleti metnine T-17 kodunu ve en erken teslim edilecek açık görevin kodunu yazın. Biten görevin kodunu konuya, metne veya PDF’ye yazmayın.',boss,['T-17','A2'],
      'Durum sütununa göre açık görevleri ayırın ve tarihlerini karşılaştırın.',{pdf:['T-17','A1','Satış','28 Ocak','A2','Destek','27 Ocak'],forbidden:['A3']});
    case 18:return job('Aynı değişim fişi masraf taslağına iki kez alınmış. Tekrarı çıkarıp proje giderini ve net bakiyeyi hesaplayın. Kontrol için Proje hesabı’ndaki girişleri ve çıkışları ayrı ayrı toplayın. Hesapladığınız bakiyeden bu kayıtların net tutarını çıkarın.',
      [['Belge','TL'],['Tahsilat',received],['Masraf taslağı',expense+90],['İkinci D-11',90],['Kontrol kaynağı','Proje hesabı']],
      [['Mükerrer tutar',90],['Tekil gider',expense],['Net proje bakiyesi',cash],['Son fark',0]],
      'Mutabakat.xlsx dosyasında D2’de taslaktan yinelenen gideri çıkarın. F2’de tahsilattan düzeltilmiş gideri çıkarın.',
      'Muhasebeye (hesap@yildizticaret.ornek) Mutabakat.xlsx dosyasını gönderin. İleti metninde D-11 kodunu, düzeltilmiş toplam gideri ve net proje bakiyesini belirtin.',finance,['D-11',expense,cash],
      'İlk haftanın satış raporu başka bir hesap. F2 = E2 − D2.',
      {sheet:grid('Mutabakat',[['Dosya','Taslak','Tekrar','Gider','Tahsilat','Net'],['S-26',expense+90,90,null,received]],{D:minus,F:i=>'E'+i+'-D'+i})});
    case 19:return job('Onaylanan hareketlerden ilk sevk ve değişim kargosunu toplayın. Eğitim giderine dosya baskısı, salon ve ikramı dahil edin. Genel gideri ve kalan proje bakiyesini mutabakatla karşılaştırın.',
      [['Başlık','Kaynak'],['Kargo',firm.name+' + değişim'],['Dosya','Baskı'],['Salon','Rezervasyon'],['İkram','18 sipariş']],
      [['Kargo toplamı',firm.cost+90],['Eğitim toplamı',2940],['Genel gider',expense],['Proje bakiyesi',cash]],
      'Dağılım.xlsx dosyasında D2–D5’te İlk ve Ek tutarlarını toplayın. D6’da genel toplamı hesaplayıp kaydedin. Üç görünür slayt hazırlayın. İlk slaydın başlığına “Yıldız Ticaret” yazın. İkinci slayta “Gider tablosundan al” ile grafik ekleyin. Üçüncü slayta tahsilat, gider ve bakiye tutarlarını yazın. Sunuyu .pptx olarak kaydedin.',
      'Müdüre (ahmet@yildizticaret.ornek) aynı iletide Dağılım.xlsx dosyasını ve sunuyu gönderin. İleti metnine S-26 kodunu ve proje bakiyesini yazın.',boss,['S-26',cash],
      'Kaydedilen tabloyu ikinci slaytta Ekle → Grafik → Gider tablosundan al ile kullanın.',
      {sheet:rows('Dağılım',['Grup','İlk','Ek','Tutar'],[['Kargo',firm.cost,90],['Dosya',540,0],['Salon',600,0],['İkram',1800,0]],plus),slides:true,attach:['xlsx','pptx']});
    case 20:return job('İş takip defterindeki açık görevleri kapanış kayıtlarıyla karşılaştırın. İlk hafta satışını S-26 proje tahsilatından ayrı tutun. Yönetim arşivini kapatın.',
      [['Kontrol','Bilgi'],['A2','27 Ocak kapandı'],['A1','28 Ocak kapandı'],['İlk hafta','İş takip defteri'],['Arşiv','Belgeler → Ocak kapanış']],
      [['Açık görev',0],['İlk hafta satış',l.sales],['Proje tahsilatı',received],['Gider',expense],['Bakiye',cash]],
      'Belgeler → Ocak kapanış klasörünü içindeki üç dosyayı değiştirmeden ZIP yapın. Klasör dışında Word’den bir kapanış PDF’si oluşturun. Yıldız Ticaret, S-26 ve taşıyıcı adını yazın. Proje tutarlarını “tahsilat”, “gider” ve “bakiye” başlıklarıyla verin. İlk hafta satış tutarını eklemeyin.',
      'Kime alanına müdürü (ahmet@yildizticaret.ornek), Gizli alanına muhasebeyi (hesap@yildizticaret.ornek) yazın. İleti metninde “Ocak” ayını ve proje bakiyesini belirtin. Yalnız kapanış PDF’sini ekleyin. ZIP’i göndermeyin. İlk hafta satış tutarını konuya veya metne yazmayın.',boss,['Ocak',cash],
      'Son üç teslim klasörde hazır. Klasöre sağ tıklayıp ZIP oluşturun. Tahsilatı iş takip defterindeki proje girişlerinden kontrol edin.',
      {archive:true,pdf:['Yıldız Ticaret','S-26',firm.name,'tahsilat',received,'gider',expense,'bakiye',cash],bcc:[finance],forbidden:[l.sales]});
  }
}
