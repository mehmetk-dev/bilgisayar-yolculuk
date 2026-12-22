import {market,suppliers,products} from './defter.js';
import {task,rows,single,stockSheet,plus,minus,times} from './ortak.js';
import {grid} from '../site/tablolar.js';
export const titles=['Açılış sayımı','Raf siparişi','Kampanya afişi','Kısmi iade','Haftalık net satış',
  'Eksik mal kabulü','Kasa ve raf karşılaştırması','Fire ve ayırma','Kahve tedarikçisi','Teslim randevusu',
  'Kahvaltı seti','Set iadesi','Şubeler arası transfer','Parti karantinası','Müşteri bildirimi',
  'Tedarikçi değişimi','Kör sayım farkı','Kasa mutabakatı','Satış sunumu','Ay sonu mağaza devri'];
const boss=market.board,finance='kasa@cinarmarket.ornek',depot='depo@cinarmarket.ornek';
const changes={
  10:{message:'Araç gecikti. Teslim 11.30’da, kapı K2 olacak. İlk saat ve kapıyı PDF’den ve ileti metninden kaldırın.'},
  14:{message:'Üretici parti numarasını düzeltti. Doğru kod B71. Eski kod B17’yi tüm metinlerden kaldırın. Adet değişmedi.'}
};
export function assignment(day,l,selection,revised=false){
  const job=task(day,titles,changes[day],revised);
  const {stock,firm,net,cost,cash,received,expense}=l;
  const count=stock.reduce((s,v)=>s+v,0);
  const pick=suppliers.find(s=>s.name===selection)||suppliers[0];
  const gate=revised?'K2':'K1',time=revised?'11.30':'09.00',batch=revised?'B71':'B17';
  switch(day){
    case 6:return job('İlk haftanın raflarını devralın. Gelen çay kolisinde iki paket hasarlı. Sadece satılabilen ürünleri rafa ve tedarikçi ödemesine ekleyin.',
      [['İrsaliye M6','Gelen','Hasar','Alış TL'],['Çay',10,2,50],['Bal',6,0,90],['Zeytinyağı',4,0,160]],
      [['Devralınan ürün adedi',count],['Kabul edilen adet',18],['Reddedilen tutar',100],['Ödenecek',1580],['Yeni raf toplamı',count+18]],
      'Kabul.xlsx içinde D2–D5’e eski raf ve sağlam girişi toplayın. D6’ya yeni stok toplamını yazın.',
      'Müdüre M6, kabul edilen adet ve ödeme tutarını tabloyla gönderin.',boss,['M6',18,1580],
      'Stok kartına bakın. İadeden dönen iki kahve zaten açılışta. Ödemede 8 çay, 6 bal ve 4 yağ sayılır.',
      {sheet:stockSheet('Kabul',l,[0,8,6,4],plus)});
    case 7:return job('Kampanya sona erdi. Kasadaki ürünleri normal fiyatla eşleştirin. Z-07 raporunda aynı ödeme iki kez yazılmış.',
      [['Ürün','Satış','Birim TL'],['Kahve',4,120],['Çay',6,80],['Bal',5,150],['Zeytinyağı',3,240],['Z-07','Taslak',2670]],
      [['Satılan adet',18],['Doğru ciro',2430],['Fazla yazılan tutar',240],['Satış sonrası raf',count-18]],
      'Satış.xlsx içinde D2–D5’e adet × birim fiyat formülü, D6’ya toplamı yazın.',
      'Kasa ekibine Z-07, doğru satış ve farkı tabloyla bildirin.',finance,['Z-07',2430,240],
      'Önceki indirimli kahve fiyatını kullanmayın. Taslaktan dört satırın toplamını çıkarın.',
      {sheet:rows('Satış',['Ürün','Adet','Fiyat','Tutar'],products.map((p,i)=>[p,[4,6,5,3][i],[120,80,150,240][i]]))});
    case 8:return job('Raf kontrolünde iki çay ve bir bal satıştan ayrıldı. Aynı paket için iki tutanak var. Fireyi satış veya para çıkışı olarak kaydetmeyin.',
      [['Etiket','Ürün','Adet','Alış TL'],['F81','Çay',2,50],['F82','Bal',1,90],['F82','Fotoğraf',1,90]],
      [['Tekrar kodu','F82'],['Fire adedi',3],['Alış maliyeti',190],['Satılabilir kalan',count-3]],
      'Fire.xlsx içinde D2–D5’e raftan ayrılan adedi çıkarın. D6’da satılabilir toplamı bulun.',
      'Depoya F82, fire adedi ve maliyetini stok tablosuyla gönderin.',depot,['F82',3,190],
      'Maliyet için alış fiyatı kullanın. Fotoğraf ikinci bir kavanoz değildir.',
      {sheet:stockSheet('Fire',l,[0,2,1,0],minus)});
    case 9:return job('Kahveyi en az 15 pakete çıkarın. Paketler bölünmüyor. Üst sınır 800 TL. Düşük toplam maliyet veya yüksek stok önceliğini seçin.',
      [['Firma','Paket','Birim TL'],['Ova',10,70],['Kent',12,65],['Ada',8,60]],
      [['Adet nedeniyle elenen','Ada'],['Öncelik',pick.name==='Ova'?'Maliyet':'Stok',['Maliyet','Stok']],['Tedarikçi',pick.name,['Ova','Kent','Ada']],['Sipariş bedeli',pick.qty*pick.price],['Teslim sonrası kahve',stock[0]+pick.qty]],
      'Alım.xlsx içinde D2–D4’e her teklifin tam paket maliyetini formülle yazın.',
      'Müdüre firma, paket adedi, toplam bedel ve maliyet veya stok gerekçesiyle Excel gönderin. Ödeme yarın yapılacak.',boss,[pick.name,pick.qty,pick.qty*pick.price,pick.name==='Ova'?'maliyet':'stok'],
      'Stok kartında beş kahve var. Ada hedefi tutturamaz. Ova toplam bedelde, Kent adet sayısında avantajlı.',
      {sheet:grid('Alım',[['Firma','Adet','Fiyat','Toplam'],['Ova',10,70],['Kent',12,65],['Ada',8,60]],{D:times})});
    case 10:return job('Seçtiğiniz firmanın kahve sevkiyatını planlayın. Sevk belgesi ilk taslaktan sonra güncellenecek. Teslim sonunda tam ödeme yapılır.',
      [['Kod','Firma','Adet','Saat','Kapı'],['M10',firm.name,firm.qty,'09.00','K1'],['Birim',firm.price,'TL','—','—']],
      [['Firma',firm.name],['Gelen adet',firm.qty],['Ödeme',cost],['Kahve rafı',stock[0]+firm.qty]],
      'Word’de M10, firma, paket adedi, saat ve kapı bilgisiyle teslim randevusu hazırlayıp PDF oluşturun.',
      'Firmaya M10, güncel saat ve kapıyla son PDF’yi iletin. Kasa bakiyesi paylaşılmayacak.',firm.name==='Kent'?'sevk@kent.ornek':'siparis@ovatedarik.ornek',['M10',gate,time],
      'İlk PDF sonrasında gelen değişikliği uygulayın. Eski belgeyi farklı adla saklayabilirsiniz.',
      {pdf:['M10',firm.name,firm.qty,gate,time],forbidden:[cash,...(revised?['K1','09.00']:[])]});
    case 11:return job('Bir kahve ve bir baldan oluşan beş kahvaltı seti satıldı. Kasa set fiyatını kullanır, raf iki kalemden düşer.',
      [['Ürün','Normal TL','Set başına'],['Kahve',120,1],['Bal',150,1],['Set',240,'5 satış']],
      [['Normal set tutarı',270],['Set başı tasarruf',30],['Toplam satış',1200],['Raftan çıkan ürün',10]],
      'Set.xlsx içinde D2–D5’e kalan stokları, D6’ya raf toplamını hesaplayın.',
      'Müdüre beş setin satışını ve toplam tasarrufu Excel ile iletin. Gövdede “5 set” ifadesi olsun.',boss,['5 set',1200,150],
      'Her set iki ürün tüketir. Beş satışın indirimi 5 × 30 TL.',
      {sheet:stockSheet('Set',l,[5,0,5,0],minus)});
    case 12:return job('CM-212 fişindeki bir tam set sağlam halde döndü. Satış bedelini iade edin. Ürünlerin ayrı etiketlerini toplayarak ödeme yapmayın.',
      [['Fiş','Set','Ödenen'],['CM-212',1,240],['Raf','Kahve ve bal','İkisi de sağlam']],
      [['İade TL',240],['Rafa dönen ürün',2],['Kahve sonrası',stock[0]+1],['Net set satışı',960]],
      'Dönüş.xlsx içinde D2–D5’e iadeyi ekleyin ve D6’da toplamı alın. Word’de CM-212, “1 set”, iade ve ödenen tutarı içeren PDF oluşturun.',
      'Müşteriye CM-212 ve tutarla yalnız PDF gönderin. İç stok tablosunu ve alış fiyatlarını paylaşmayın.','deniz@posta.ornek',['CM-212',240],
      'İndirimli satış bedeli 240 TL. İki ürün geri gelir ama tek ödeme çıkar.',
      {sheet:stockSheet('Dönüş',l,[1,0,1,0],plus),pdf:['CM-212','1 set','iade',240],forbidden:[270,firm.price]});
    case 13:return job('Sahil şubesi üç kahve ve iki çay istiyor. Şube transferi satış değildir. Çıkış belgesini yalnız istenen ürünlerle hazırlayın.',
      [['Kod','Ürün','İstenen'],['T13','Kahve',3],['T13','Çay',2],['Raf alt sınırı','Her ürün',4]],
      [['Toplam transfer',5],['Kahve kalan',stock[0]-3],['Çay kalan',stock[1]-2],['Kasaya giren',0]],
      'Transfer.xlsx içinde D2–D5’e açık talep ile önceden karşılanan arasındaki farkı, D6’ya toplamı yazın. D sütununda yalnız sıfırdan büyük talepleri filtreleyin.',
      'Depoya T13, kahve ve çay adetleriyle tabloyu iletin.',depot,['T13','kahve',3,'çay',2],
      'D sütunu rafı değil gönderilecek miktarı gösterir. Filtre listesinden sıfırı çıkarın.',
      {sheet:rows('Transfer',['Ürün','Talep','Gönderilen','Kalan'],products.map((p,i)=>[p,[3,2,0,0][i],0]),minus),
        filter:true,filterRows:products.map((p,i)=>[p,[3,2,0,0][i]])});
    case 14:return job('Üretici bir bal partisini inceleme için ayırmamızı istedi. Taslak bildirimdeki parti kodu teyit edilecek. İki kavanozu satılabilir stoktan çıkarın.',
      [['Ürün','İlk kod','Adet'],['Bal','B17',2],['Konum','Karantina','Satışa kapalı']],
      [['Önceki bal',stock[2]],['Ayrılacak',2],['Satılabilir kalan',stock[2]-2],['Kasa etkisi',0]],
      'Word’de bal, parti kodu, “2 adet” ve karantina bilgileriyle iç tutanak yazın. PDF oluşturun.',
      'Depoya kesin parti kodu ve karantina bilgisiyle yalnız son PDF’yi gönderin.',depot,[batch,'karantina'],
      'İlk PDF’den sonra üreticinin düzeltmesini bekleyin. İki kodu birden bırakmayın.',
      {pdf:['bal',batch,'2 adet','karantina'],forbidden:revised?['B17']:[]});
    case 15:return job('Bir müşteri parti kontrolünü sordu. Yalnız kesinleşen kodla ilgili mağaza bilgilendirmesi yapın. İç sayım ve tedarikçi kayıtlarını paylaşmayın.',
      [['Kaynak','Kayıt'],['Depo onayı','B71'],['İptal','B17'],['Başvuru','Danışma'],['Gerekli bilgi','Fiş']],
      [['Güncel kod','B71'],['Başvuru noktası','Danışma'],['Belge','Fiş'],['Kapsam','Tek müşteri',['Grup listesi','Tek müşteri']]],
      'Word’de Çınar Market, bal, kesin parti kodu, danışma ve fiş bilgisiyle müşteri notu oluşturun. PDF kaydedin.',
      'Kayıtlı müşteriye doğru kod ve başvuru yerini PDF ile iletin. İptal edilen kodu eklemeyin.','deniz@posta.ornek',['B71','danışma'],
      'Müşteri notuna iç stok, karantina sayısı veya tedarikçi adı yazmayın.',
      {pdf:['Çınar Market','bal','B71','danışma','fiş'],forbidden:['B17','Ova','Kent','2 adet']});
    case 16:return job('Üretici iki ayrılmış kavanozu aldı. İki yeni kavanozu bedelsiz gönderdi. Eski ürünler satılabilir raftan zaten düşülmüştü.',
      [['Belge','Parti','Adet'],['Giden','B71',2],['Gelen','B82',2],['Fatura','Bedelsiz',0]],
      [['Satılabilir önce',stock[2]],['Yeni bal toplamı',stock[2]+2],['Karantina kalan',0],['Ödeme',0]],
      'Değişim.xlsx içinde D2–D5’e yeni satılabilir adetleri, D6’ya toplamı yazın.',
      'Depoya eski ve yeni parti kodlarını, yeni bal toplamını ve bedelsiz bilgisini Excel ile gönderin.',depot,['B71','B82',stock[2]+2,'bedelsiz'],
      'B71’i ikinci kez düşmeyin. Yalnız B82 raf girişidir.',
      {sheet:stockSheet('Değişim',l,[0,0,2,0],plus)});
    case 17:return job('Fiziksel sayımı stok kartıyla karşılaştırın. Bir fark var. Açığı satış olarak yazmayın. Yeniden sayım sonucu kesinleşti.',
      [['Ürün','Fiziksel'],['Kahve',firm.qty-2],['Çay',4],['Bal',4],['Zeytinyağı',8],['Yağ alış TL',160]],
      [['Eksik ürün','Zeytinyağı'],['Eksik adet',1],['Maliyet farkı',160],['Düzeltilmiş raf',count-1]],
      'Sayım farkı.xlsx içinde D2–D5’e kayıt eksi fiziksel sayımı, D6’ya toplam farkı yazın. Word’de S17, zeytinyağı, “1 adet”, maliyet ve yeniden sayım bilgisini PDF yapın.',
      'Müdüre S17 ve maliyet farkıyla yalnız tutanak PDF’sini gönderin. Excel mağazada kalır.',boss,['S17',160],
      'Kayıtlı yağ 9, fiziksel 8. Bu fark kasayı değiştirmez.',
      {sheet:rows('Sayım farkı',['Ürün','Kayıt','Fiziksel','Fark'],products.map((p,i)=>[p,stock[i],[firm.qty-2,4,4,8][i]]),minus),
        pdf:['S17','zeytinyağı','1 adet',160,'yeniden sayım']});
    case 18:return job('İlk haftanın net tutarı devirdir. Sonraki satışlar, tedarikçi ödemeleri ve tek set iadesiyle kasayı doğrulayın. İlk hafta iadesi zaten düşüldü.',
      [['Kayıt','TL'],['İlk hafta net',l.first],['Z-07',2430],['Set brüt',1200],['Set iadesi',240],['Alışlar',1580+cost]],
      [['Net satış',net],['Alış ödemeleri',1580+cost],['Toplam nakit çıkışı',expense],['Kasa',cash]],
      'Kasa.xlsx içinde D2’de girişlerden çıkışları düşün. F2’de sayılmış tutarla farkı hesaplayın.',
      'Kasa ekibine seçilen firma, net satış ve kasa bakiyesiyle Excel gönderin.',finance,[firm.name,net,cash],
      'Net satış = ilk hafta + Z-07 + set satışı − 240. Bakiye için alışları da düşmeniz gerekir.',
      {sheet:grid('Kasa',[['Dönem','Giriş','Çıkış','Bakiye','Sayım','Fark'],['Ocak',received,expense,null,cash]],{D:minus,F:i=>'D'+i+'-E'+i})});
    case 19:return job('Aylık sunumda net satışları üç gruba ayırın. Satış ile kasada kalan parayı ayrı gösterin.',
      [['Grup','Tutar'],['İlk hafta',l.first],['Tekil',2430],['Set','5 satıldı, 1 döndü']],
      [['Net set',960],['Net satış',net],['Kasa',cash],['Rafta kalan',count]],
      'Net satış.xlsx içinde D2–D4’te iadeyi düşün. D5’te toplamı alın. Üç slayt hazırlayın. İlk başlık Çınar Market, ikincisi net satış grafiği, üçüncüsü giriş, çıkış ve kasa tutarları olsun.',
      'Müdüre net satış ve kasa tutarlarıyla Excel ve sunuyu gönderin.',boss,[net,cash],
      'İlk hafta zaten net. İkinci slaytta Ekle → Grafik → Satış tablosundan al düğmesini kullanın.',
      {sheet:rows('Net satış',['Grup','Tutar','İade','Net'],[['İlk hafta',l.first,0],['Tekil',2430,0],['Set',1200,240]],minus),slides:true,attach:['xlsx','pptx']});
    case 20:return job('Devir için stok kartı, kasa ve satış raporunu birleştirin. Son üç günün özel belgelerini yönetim arşivinde tutun.',
      [['Kaynak','Kontrol'],['Stok kartı','Dört ürün'],['Kasa','Kapanış'],['Belgeler','Ocak kapanış']],
      [['Kahve',stock[0]],['Çay',stock[1]],['Bal',stock[2]],['Zeytinyağı',stock[3]],['Raf toplamı',count],['Net satış',net],['Kasa',cash]],
      'Ocak kapanış klasörünü ZIP yapın. Word’de Çınar Market, Ocak, net satış, kasa ve raf toplamı başlıklarıyla üç sonucu açıklayan PDF hazırlayın.',
      'Müdüre Ocak ve kasa bakiyesiyle toplu PDF gönderin. Depo ve kasayı Gizli alanına yazın. ZIP ve müşteri fişi paylaşılmayacak.',boss,['Ocak',cash],
      'Klasöre sağ tıklayıp ZIP oluşturun. Satış toplamı alış ödemelerinden etkilenmez.',
      {archive:true,pdf:['Çınar Market','Ocak','net satış',net,'kasa',cash,'raf toplamı',count],bcc:[depot,finance],forbidden:['CM-212','Deniz']});
  }
}
