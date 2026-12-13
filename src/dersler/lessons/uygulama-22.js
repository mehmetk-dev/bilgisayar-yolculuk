import {plan,extend,write,pdfFile,findPdf,wordEdit,saveAs,mail,calculate,cell,fold} from './uygulama-akisi.js';
import {fill} from './meslek-atolyeleri.js';
import {pdf} from './atolye.js';
import {maxed,put} from './common.js';
const teklifFolder=(e,c)=>{const f=c.d.fs.children('docs').find(n=>n.type==='folder'&&fold(n.name)==='teklifler');return !!f&&e.folder===f.id;};
export const finals={
'gezi-bilet':plan(18,'İki kişilik gezi için varış saati ve bütçeyi birlikte değerlendirin.','Servis ücreti kişi başına, rezervasyon ücreti işlem başına alınabilir.',1,2,
 calculate('Biletleri karşılaştırın','Bilet ve servisi toplayıp kişi sayısıyla çarpın.','D2','=(A2+B2)*C2',910,'İki kişilik yolculuk 910 TL.',[['Bilet','Servis','Kişi','Tutar'],[420,35,2],[450,35,2]]),
 calculate('İlk sefer doldu','İkinci direkt seferin maliyetini hesaplayın.','D3','=(A3+B3)*C3',970,'İkinci seçenek 970 TL.'),
 fill('Bütçe kararı','Rezervasyon ücreti iki kişi için toplam 20 TL.','Limit 1000 TL · Biletler ve servis 970 TL',{'Ödenecek TL':'990','Kalan TL':'10'},'20 TL’yi bir kez ekleyin.','İkinci sefer de bütçeye uyuyor.')),
'is-ilani':plan(25,'BK42 ilanına yalnızca istenen iki örnek PDF ile başvurun. Gerçek kişisel veri kullanmayın.','Dosya boyutunu, adını, alıcıyı ve konu biçimini ayrı ayrı kontrol edin.',1,2,
 wordEdit('Ön yazıyı düzeltin','Eski ilan kodunu BK42 ile değiştirin. Gereksiz adres satırını silin.','BK24 için başvuruyorum. Özgeçmiş ve çalışma örneği ektedir. Deniz Kaya\nAdres · Örnek Sokak','BK42 için başvuruyorum. Özgeçmiş ve çalışma örneği ektedir. Deniz Kaya','İlk iki rakamın sırasını BK42 yapın ve Adres · Örnek Sokak satırını silin.','Metin doğru ilanla eşleşiyor.'),
 findPdf(pdfFile('CV.pdf',['Deniz Kaya · Ofis becerileri · Excel']),'Excel',1),
 {...mail('İki ekle başvurun','ik@ornek.test','BK42 - Deniz Kaya','BK42 için başvurun. Özgeçmiş ve çalışma örneği ifadelerini kullanın.',['bk42','özgeçmiş','çalışma örneği'],['CV.pdf','Ornek.pdf']),setup(c){
  put(c,'docs','CV.pdf','file',{pages:['<h3>CV.pdf · 1</h3><p>Deniz Kaya · Ofis becerileri · Excel</p>']});
  put(c,'docs','Ornek.pdf','file',{pages:['<p>Örnek maliyet tablosu</p>']});maxed(c,'mail');
 }}),
'kurs-yoklama':plan(24,'İzinli günleri devamsızlığa katmadan telafi grubu oluşturun.','Eşik iki devamsızlık. Sadece Y işaretlerini sayın.',1,
 calculate('İzinli günleri dışarıda bırakın','A02 için B2:E2 aralığında yalnız Y yazanları EĞERSAY ile sayın.','F2','=EĞERSAY(B2:E2;"Y")',1,'İki izinli gün eşiği değiştirmedi.',[['Kod','Pzt','Sal','Çar','Per','Y sayısı'],['A02','İ','İ','Y','G'],['A03','Y','Y','Y','G']]),
 calculate('Diğer kaydı kontrol edin','A03 için aynı hesabı üçüncü satıra uyarlayın.','F3','=EĞERSAY(B3:E3;"Y")',3,'A03 için telafi gerekiyor.'),2,
 mail('Salon talep edin','salon@ornek.com','Telafi planı','İsim paylaşmadan 14 kişi için 3 oturum ve son oturumda 2 kişi olacağını belirtin.',['14 kişi','3 oturum','2 kişi'])),
'kargo-izle':plan(17,'Teslim edildi olarak işaretlenen paket elinize ulaşmadı. Mağaza ve kargo firmasının kayıtlarını ayırın.','Her görüşmede ilgili numarayı kullanın ve destek kaydını saklayın.',1,2,
 mail('Mağazadan inceleme isteyin','magaza@ornek.com','S-418 inceleme','S-418 siparişi ve K-108 takibi için “teslim almadım” ifadesini kullanın.',['s-418','k-108','teslim almadım']),
 wordEdit('Yanıtı kayda alın','D-212 destek kodunu ve “İnceleniyor” durumunu boşluklara ekleyin.','S-418 / K-108 / ___ / ___','S-418 / K-108 / D-212 / İnceleniyor','İki alt çizgi grubunu değiştirin.','Üç kayıt birbirine bağlandı.'),
 saveAs('Kargo D-212')),
'ikinci-el':plan(15,'Kullanılmış bir monitör için doğru açıklama ve pazarlık hesabı hazırlayın.','Fotoğraf ile metin aynı kusuru göstermeli. Net tutarı hesaplarken kargoyu unutmayın.',1,2,
 write('İlan açıklaması','Ölçüyü, köşedeki çiziği ve sadece HDMI kablosunun dahil olduğunu kendi cümlenizle yazın.','24 inç monitör · Köşe çizik · HDMI kablosu','Açıklama',['24 inç','köşe','çizi','hdmi'],'Dört özelliği bir cümlede toplayın.','Alıcı durumu ve kutu içeriğini biliyor.'),
 fill('Teklifi değerlendirin','Kargoyu satıcı karşılıyor.','Teklif 1850 TL · Kargo 120 TL · En az 1750 TL net istiyorsunuz.',{'Elde kalan TL':'1730','Hedefe eksik TL':'20'},'Tekliften kargoyu çıkarın.','Teklif net hedefin altında.')),
'tasima-parkur':plan(28,'İki evin ilk ödemesini ve üç aylık nakit ihtiyacını karşılaştırın.','Depozito burada ilk ay ödenen nakde dahil. Sonraki iki ay yalnızca kira eklenir.',1,2,
 calculate('A evini modelleyin','Üç aylık kira, bir depozito ve bir nakliye giderini toplayın. Ay sayısı B5’te.','E2','=B2*B5+C2+D2',51000,'A için 51 bin TL nakit gerekiyor.',[['Ev','Kira','Depozito','Nakliye','Ödeme'],['A',12000,12000,3000],['B',14000,7000,2000],[],['Ay',3]]),
 calculate('B evini modelleyin','Aynı ay sayısını kullanarak B evini hesaplayın.','E3','=B3*B5+C3+D3',51000,'Üçüncü ayda toplam ödemeler eşit.'),
 calculate('Altı aylık plan','B5’i 6 yapın. B evinin toplamından A evinin toplamını çıkarın.','E4','=E3-E2',6000,'Altı aylık nakit ihtiyacı A’da 6000 TL daha az.'),
 saveAs('Taşınma planı','sheet',c=>cell(c,'E2').value===87000&&cell(c,'E3').value===93000)),
'etkinlik-teslim':plan(30,'Okuma Saati için iç bütçe ve herkese açık program hazırlayın. Ayırdığınız bütçe katılımcılara gitmemeli.','İç çalışma dosyasını ayrı saklayıp yalnızca duyuruyu ve programı paylaşın.',1,
 calculate('İkram bütçesi','Katılımcı sayısı ile birim fiyatı çarpın.','C2','=A2*B2',700,'İlk tahmin 700 TL.',[['Kişi','İkram TL','Bütçe'],[20,35]]),
 calculate('Beş yeni katılımcı','A2’yi güncelleyin. Bütçe kendiliğinden değişmeli.','C2','=A2*B2',875,'Yeni bütçe 875 TL.',null,{hint:'A2 hücresine 25 yazıp Enter’a basın. C2 formülü (=A2*B2) sonucu otomatik günceller.',req:{A2:25}}),
 saveAs('İç bütçe','sheet'),2,
 wordEdit('Paylaşım metnini hazırlayın','Bütçe satırını silin. Etkinlik ve program kalsın.','Okuma Saati · Pazar 11.00\n11.30 Söyleşi\nBütçe 875 TL','Okuma Saati · Pazar 11.00 11.30 Söyleşi','Yalnızca son satırı kaldırın.','Paylaşım kopyasında iç bilgi bulunmuyor.'),
 saveAs('Okuma programı','pdf',c=>!c.d.find('word').api.info().text.includes('875')),
 mail('Katılımcılara iletin','grup@ornek.com','Okuma Saati','Pazar 11.00 ve 11.30 söyleşi saatlerini belirtin.',['pazar','11.00','11.30','söyleşi'],'Okuma programı.pdf')),
'ofis-teslim':extend(38,
 calculate('Adet revizyonu','Ahmet üç sandalye daha istedi. Görev çubuğundan Hesap Tablosu’na dönün. B1’i güncelleyin, D1 formülünü koruyun.','D1','=B1*C1',7200,'18 sandalye için 7200 TL gerekiyor.',null,{hint:'B1 hücresine 18 yazıp Enter’a basın. D1 formülü (=B1*C1) sonucu otomatik günceller.',req:{B1:18}}),
 calculate('Nakliyeyi ekleyin','E1’e tek seferlik 350 TL nakliye girin. D1’deki toplamla birleştirin.','F1','=D1+E1',7550,'Nakliye sandalye başına eklenmedi.'),
 saveAs('Maliyet v2','sheet',c=>cell(c,'F1').value===7550,teklifFolder),
 mail('Eski teklifi güncelleyin','ahmet@ornek.com','Sandalye teklifi v2','18 sandalye, 350 TL nakliye ve 7550 TL toplamı bildirin.',['18 sandalye','350 tl','7550 tl'],'Maliyet v2.xlsx'))
};
