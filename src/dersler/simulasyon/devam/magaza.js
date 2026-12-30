import {market,suppliers,products} from './defter.js';
import {task,rows,stockSheet,plus,minus,times} from './ortak.js';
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
function cashSheet(l){
  const sheet=grid('Kasa',[
    ['İşlem','Giriş','Çıkış','Bakiye','Sayım','Fark'],
    ['Ocak toplamı'],
    ['İlk hafta net',l.first],['Z-07',2430],['Set satışı',1200],
    ['Mal kabul',null,1580],[l.firm.name,null,l.cost],['Set iadesi',null,240],
    ['Kâğıt para',null,null,null,4000],['Bozuk para',null,null,null,l.cash-4000]
  ],{});
  sheet.checks.push(['B2','TOPLA(B3:B5)'],['C2','TOPLA(C6:C8)'],['D2','B2-C2'],['E2','TOPLA(E9:E10)'],['F2','D2-E2']);
  return sheet;
}
// Eski taslakta giriş, çıkış ve sayım sonuçları hazırdı. Öğrencinin
// bakiye ve fark formüllerini koru. Gönderi eklerini otomatik değiştirme.
export function updateCashDraft(draft,sheet) {
  const saved=draft.files?.find(f=>f.parent==='docs' && f.name===sheet.name)?.doc;
  for (const doc of [saved,draft.table,draft.editing]) {
    const c=doc?.cells;
    if (!c || c.A1!=='Dönem' || c.A2!=='Ocak' || c.F1!=='Fark' || c.A3!=null) continue;
    doc.cells={...c,...sheet.cells};
    for (const addr of ['B2','C2','E2']) if (!String(c[addr]).startsWith('=')) delete doc.cells[addr];
  }
}
export function assignment(day,l,selection,revised=false){
  const job=task(day,titles,changes[day],revised);
  const {stock,firm,net,cost,cash,expense}=l;
  const count=stock.reduce((s,v)=>s+v,0);
  const pick=suppliers.find(s=>s.name===selection)||suppliers[0];
  const gate=revised?'K2':'K1',time=revised?'11.30':'09.00',batch=revised?'B71':'B17';
  switch(day){
    case 6:return job('İlk haftanın raflarını devralın. İrsaliyede hasarlı ürünler var. Devir adedini stok kartından alın. Hasarlı ürünlerin alış bedelini reddedin. Yalnız sağlamları rafa ekleyip alış fiyatından ödeyin.',
      [['İrsaliye M6','Gelen','Hasar','Alış TL'],['Çay',10,2,50],['Bal',6,0,90],['Zeytinyağı',4,0,160]],
      [['Devralınan ürün adedi',count],['Kabul edilen adet',18],['Reddedilen tutar',100],['Ödenecek',1580],['Yeni raf toplamı',count+18]],
      'Kabul.xlsx içinde D2–D5’te önceki raf adediyle sağlam giriş adedini toplayın. D6’ya yeni stok toplamını yazın.',
      'Müdüre yazacağınız iletide M6 kodunu, kabul edilen toplam adedi ve ödenecek tutarı belirtin. Kabul.xlsx dosyasını ekleyin.',boss,['M6',18,1580],
      'Stok kartına bakın. Her satırda gelen adetten hasarı çıkarıp kalan adedi alış fiyatıyla çarpın.',
      {sheet:stockSheet('Kabul',l,[0,8,6,4],plus)});
    case 7:return job('Kampanya sona erdi. Kasadaki ürünleri normal fiyatla eşleştirin. Z-07 raporunda aynı ödeme iki kez yazılmış.',
      [['Ürün','Satış','Birim TL'],['Kahve',4,120],['Çay',6,80],['Bal',5,150],['Zeytinyağı',3,240],['Z-07','Taslak',2670]],
      [['Satılan adet',18],['Doğru ciro',2430],['Fazla yazılan tutar',240],['Satış sonrası raf',count-18]],
      'Satış.xlsx içinde D2–D5’e adet × birim fiyat formülü, D6’ya toplamı yazın.',
      'Kasa ekibine Z-07 kodunu, doğru ciroyu ve taslağın bu ciroyu kaç TL aştığını yazın. Satış.xlsx dosyasını ekleyin.',finance,['Z-07',2430,240],
      'Önceki indirimli kahve fiyatını kullanmayın. Taslaktan dört satırın toplamını çıkarın.',
      {sheet:rows('Satış',['Ürün','Adet','Fiyat','Tutar'],products.map((p,i)=>[p,[4,6,5,3][i],[120,80,150,240][i]]))});
    case 8:return job('Raf kontrolünde ayrılan ürünleri etiket kayıtlarından belirleyin. Aynı etiket koduna ait tutanak ve fotoğrafı bir kez sayın. Fireyi satış veya para çıkışı olarak kaydetmeyin.',
      [['Etiket','Ürün','Adet','Alış TL'],['F81','Çay',2,50],['F82','Bal',1,90],['F82','Fotoğraf',1,90]],
      [['Tekrar kodu','F82'],['Fire adedi',3],['Alış maliyeti',190],['Satılabilir kalan',count-3]],
      'Fire.xlsx içinde D2–D5’te raf adedinden ayrılan adedi çıkarın. D6’da satılabilir toplamı bulun.',
      'Depoya tekrar eden etiket kodunu, toplam fire adedini ve toplam alış maliyetini yazın. Fire.xlsx dosyasını ekleyin.',depot,['F82',3,190],
      'Maliyet için alış fiyatı kullanın. Etiket kodlarını karşılaştırarak aynı ürünü iki kez saymadığınızı kontrol edin.',
      {sheet:stockSheet('Fire',l,[0,2,1,0],minus)});
    case 9:return job('Kahveyi en az 15 pakete çıkarın. Mevcut rafa tek firmanın teklifindeki paketlerin tamamını ekleyin. Üst sınır 800 TL. Düşük toplam maliyet veya yüksek stok önceliğini seçin.',
      [['Firma','Paket','Birim TL'],['Ova',10,70],['Kent',12,65],['Ada',8,60]],
      [['Adet nedeniyle elenen','Ada'],['Öncelik',pick.name==='Ova'?'Maliyet':'Stok',['Maliyet','Stok']],['Tedarikçi',pick.name,['Ova','Kent','Ada']],['Sipariş bedeli',pick.qty*pick.price],['Teslim sonrası kahve',stock[0]+pick.qty]],
      'Alım.xlsx içinde D2–D4’e her teklifin tam paket maliyetini formülle yazın.',
      'Müdüre seçtiğiniz firmayı, sipariş adedini ve toplam bedeli yazın. Gerekçenizde önceliğinize göre “maliyet” veya “stok” sözcüğünü kullanın. Alım.xlsx dosyasını ekleyin. Ödeme yarın yapılacak.',boss,[pick.name,pick.qty,pick.qty*pick.price,pick.name==='Ova'?'maliyet':'stok'],
      'Stok kartındaki kahve adedine her teklifi ayrı ayrı ekleyin. Hem raf hedefini hem bütçeyi karşılayan teklifleri önceliğinize göre karşılaştırın.',
      {sheet:grid('Alım',[['Firma','Adet','Fiyat','Toplam'],['Ova',10,70],['Kent',12,65],['Ada',8,60]],{D:times})});
    case 10:return job('Seçtiğiniz firmanın kahve sevkiyatını planlayın. Sevk belgesi ilk taslaktan sonra güncellenecek. Teslim sonunda tam ödeme yapılır.',
      [['Kod','Firma','Adet','Saat','Kapı'],['M10',firm.name,firm.qty,'09.00','K1'],['Birim',firm.price,'TL','—','—']],
      [['Firma',firm.name],['Gelen adet',firm.qty],['Ödeme',cost],['Kahve rafı',stock[0]+firm.qty]],
      'Word’de M10, firma, paket adedi, saat ve kapı bilgisiyle teslim randevusu hazırlayıp PDF oluşturun. Değişiklik gelince saati ve kapıyı düzeltip yeniden PDF kaydedin.',
      'Firmaya M10 kodunu, güncel saati ve kapıyı yazın. Yalnız son PDF’yi ekleyin. İletide ve PDF’de kasa bakiyesine yer vermeyin.',firm.name==='Kent'?'sevk@kent.ornek':'siparis@ovatedarik.ornek',['M10',gate,time],
      'İlk PDF sonrasında gelen değişikliği uygulayın. Eski belgeyi farklı adla saklayabilirsiniz.',
      {pdf:['M10',firm.name,firm.qty,gate,time],forbidden:[cash,...(revised?['K1','09.00']:[])]});
    case 11:return job('Bir kahve ve bir baldan oluşan beş kahvaltı seti satıldı. Satışı set fiyatıyla hesaplayın. Tasarruf için iki normal fiyatın toplamından set fiyatını çıkarın. Satılan her set için raftan bir kahve ve bir bal çıkarın.',
      [['Ürün','Normal TL','Set başına'],['Kahve',120,1],['Bal',150,1],['Set',240,'5 satış']],
      [['İki ürünün setsiz fiyatı',270],['Set başı tasarruf',30],['Toplam satış',1200],['Raftan çıkan ürün',10]],
      'Set.xlsx içinde D2–D5’te kalan stokları, D6’da raf toplamını hesaplayın.',
      'Müdüre “5 set” ifadesini, toplam satış tutarını ve beş setin toplam tasarrufunu yazın. Set.xlsx dosyasını ekleyin.',boss,['5 set',1200,150],
      'Set başına tasarrufu satılan set sayısıyla çarpın.',
      {sheet:stockSheet('Set',l,[5,0,5,0],minus)});
    case 12:return job('CM-212 fişindeki bir tam set sağlam halde döndü. Fişte ödenen bedeli iade edin. Net set satışını bulmak için dün aynı birim fiyattan satılan beş setin toplamından bu iadeyi çıkarın.',
      [['Fiş','Set','Ödenen'],['CM-212',1,240],['Raf','Kahve ve bal','İkisi de sağlam']],
      [['İade TL',240],['Rafa dönen ürün',2],['İade sonrası kahve',stock[0]+1],['Net set satışı',960]],
      'Dönüş.xlsx içinde D2–D5’e iadeyi ekleyin ve D6’da toplamı alın. Word’de CM-212 kodunu, “1 set” ve “iade” ifadelerini ve ödenen tutarı içeren PDF oluşturun.',
      'Müşteriye CM-212 kodunu ve iade tutarını yazın. Yalnız PDF’yi ekleyin. İletide ve PDF’de ürünlerin indirimsiz toplam satış fiyatını, kahvenin alış fiyatını veya iç stok bilgilerini paylaşmayın.','deniz@posta.ornek',['CM-212',240],
      'Rafa her bileşeni ayrı ekleyin. Geri ödeme için fişteki set bedelini kullanın.',
      {sheet:stockSheet('Dönüş',l,[1,0,1,0],plus),pdf:['CM-212','1 set','iade',240],forbidden:[270,firm.price]});
    case 13:return job('Sahil şubesi üç kahve ve iki çay istiyor. Şube transferi satış değildir. Her üründen rafta en az dört adet bırakın. Henüz sevkiyat yapılmadı. Talebi karşılarsanız rafta kaç ürün kalacağını hesaplayın.',
      [['Kod','Ürün','İstenen'],['T13','Kahve',3],['T13','Çay',2],['Raf alt sınırı','Her ürün',4]],
      [['Toplam transfer',5],['Kahve kalan',stock[0]-3],['Çay kalan',stock[1]-2],['Kasaya giren',0]],
      'Transfer.xlsx içinde D2–D5’e talep edilen adetten gönderileni çıkararak kalan talebi, D6’ya toplamı yazın. D sütununda yalnız sıfırdan büyük talepleri filtreleyin.',
      'Depoya T13 kodunu, kahve ve çay adlarını ve her birinden kaç adet gönderileceğini yazın. Transfer.xlsx dosyasını ekleyin.',depot,['T13','kahve',3,'çay',2],
      'D sütununda henüz gönderilmeyen miktarı hesaplayın. Filtreyi kalan talebe göre uygulayın.',
      {sheet:rows('Transfer',['Ürün','Talep','Gönderilen','Kalan'],products.map((p,i)=>[p,[3,2,0,0][i],0]),minus),
        filter:true,filterRows:products.map((p,i)=>[p,[3,2,0,0][i]])});
    case 14:return job('Üretici bir bal partisini inceleme için ayırmamızı istedi. Taslak bildirimdeki parti kodu teyit edilecek. İki kavanozu satılabilir stoktan çıkarın.',
      [['Ürün','İlk kod','Adet'],['Bal','B17',2],['Konum','Karantina','Satışa kapalı']],
      [['Önceki bal',stock[2]],['Ayrılacak',2],['Satılabilir bal',stock[2]-2],['Kasa etkisi',0]],
      'Word’de bal, parti kodu, “2 adet” ve “karantina” sözcüğüyle iç tutanak yazın. İlk PDF’yi kaydedin. Düzeltme geldiğinde kodu değiştirip yeniden PDF oluşturun.',
      'Depoya kesin parti kodunu ve “karantina” sözcüğünü yazın. Yalnız son PDF’yi ekleyin.',depot,[batch,'karantina'],
      'İlk PDF’den sonra üreticinin düzeltmesini bekleyin. İki kodu birden bırakmayın.',
      {pdf:['bal',batch,'2 adet','karantina'],forbidden:revised?['B17']:[]});
    case 15:return job('Bir müşteri parti kontrolünü sordu. Yalnız kesinleşen kodla ilgili mağaza bilgilendirmesi yapın. İç sayım ve tedarikçi kayıtlarını paylaşmayın.',
      [['Kaynak','Kayıt'],['Depo onayı','B71'],['İptal','B17'],['Başvuru','Danışma'],['Gerekli bilgi','Fiş']],
      [['Güncel kod','B71'],['Başvuru noktası','Danışma'],['Belge','Fiş'],['Kapsam','Tek müşteri',['Grup listesi','Tek müşteri']]],
      'Word’de Çınar Market, bal, kesin parti kodu, danışma ve fiş bilgisiyle müşteri notu oluşturun. PDF kaydedin.',
      'Müşteriye yazacağınız iletiye güncel parti kodunu ve başvuru yerini yazın. Yalnız PDF’yi ekleyin. İptal edilen kodu, ayrılan adedi ve tedarikçi adlarını hem iletiden hem PDF’den çıkarın.','deniz@posta.ornek',['B71','danışma'],
      'Müşteri notuna iç stok, karantina sayısı veya tedarikçi adı yazmayın.',
      {pdf:['Çınar Market','bal','B71','danışma','fiş'],forbidden:['B17','Ova','Kent','2 adet']});
    case 16:return job('Üretici iki ayrılmış kavanozu aldı. İki yeni kavanozu bedelsiz gönderdi. Eski ürünler satılabilir raftan zaten düşülmüştü.',
      [['Belge','Parti','Adet'],['Giden','B71',2],['Gelen','B82',2],['Fatura','Bedelsiz',0]],
      [['Değişim öncesi satılabilir bal adedi',stock[2]],['Değişim sonrası satılabilir bal adedi',stock[2]+2],['Karantinada kalan adet',0],['Ödeme',0]],
      'Değişim.xlsx içinde D2–D5’e yeni satılabilir adetleri, D6’ya toplamı yazın.',
      'Depoya eski ve yeni parti kodlarını, raftaki yeni bal adedini ve “bedelsiz” sözcüğünü yazın. Değişim.xlsx dosyasını ekleyin.',depot,['B71','B82',stock[2]+2,'bedelsiz'],
      'Karantinadaki ürünleri ikinci kez düşmeyin. Giriş için değişim belgesindeki gelen partiye bakın.',
      {sheet:stockSheet('Değişim',l,[0,0,2,0],plus)});
    case 17:return job('Fiziksel sayımı stok kartıyla karşılaştırın. Bir fark var. Açığı satış olarak yazmayın. Yeniden sayım sonucu kesinleşti.',
      [['Ürün','Fiziksel sayım','Birim alış TL'],['Kahve',firm.qty-2,firm.price],['Çay',4,50],['Bal',4,90],['Zeytinyağı',8,160]],
      [['Eksik ürün','Zeytinyağı'],['Eksik adet',1],['Maliyet farkı',160],['Düzeltilmiş raf',count-1]],
      'Sayım farkı.xlsx içinde D2–D5’te kayıtlı adetten fiziksel sayımı çıkarın. D6’da farkları toplayın. Word’de S17 koduyla tutanak hazırlayın. Eksik ürünün adını, farkı “... adet” biçiminde, toplam maliyet farkını ve “yeniden sayım” ifadesini yazıp PDF kaydedin.',
      'Müdüre S17 kodunu ve maliyet farkını yazıp yalnız tutanak PDF’sini ekleyin. Excel mağazada kalır.',boss,['S17',160],
      'D sütununda fark olan satırı bulun. Eksik adedi ilgili alış fiyatıyla çarpın.',
      {sheet:rows('Sayım farkı',['Ürün','Kayıt','Fiziksel','Fark'],products.map((p,i)=>[p,stock[i],[firm.qty-2,4,4,8][i]]),minus),
        pdf:['S17','zeytinyağı','1 adet',160,'yeniden sayım']});
    case 18:return job('İlk haftanın net tutarı devirdir. Sonraki satışlar, tedarikçi ödemeleri ve tek set iadesiyle kasayı doğrulayın. İlk hafta iadesi zaten düşüldü. Net satıştan alışları düşmeyin. Toplam nakit çıkışına alışları ve set iadesini dahil edin.',
      [['Kayıt','TL'],['İlk hafta net',l.first],['Z-07',2430],['Set brüt',1200],['Set iadesi',240],['Mal kabul ödemesi',1580],[firm.name+' kahve ödemesi',cost]],
      [['Net satış',net],['Alış ödemeleri',1580+cost],['Toplam nakit çıkışı',expense],['Kasa',cash]],
      'Kasa.xlsx içinde formülle B2’de girişleri (B3–B5), C2’de çıkışları (C6–C8), E2’de sayılan parayı (E9–E10) toplayın. D2’de girişlerden çıkışları, F2’de hesaplanan bakiyeden sayılan tutarı çıkarın.',
      'Kasa ekibine kahveyi aldığınız firmanın adını, net satış tutarını ve kasa bakiyesini yazın. Kasa.xlsx dosyasını ekleyin.',finance,[firm.name,net,cash],
      'Net satış = ilk hafta + Z-07 + set satışı − set iadesi. Bakiye için alışları da düşmeniz gerekir.',
      {sheet:cashSheet(l)});
    case 19:return job('Aylık sunumda net satışları üç gruba ayırın. Satış ile kasada kalan parayı ayrı gösterin.',
      [['Grup','Tutar'],['İlk hafta',l.first],['Tekil',2430],['Set','5 satıldı, 1 döndü'],['Mal kabul ödemesi',1580],[firm.name+' kahve ödemesi',cost]],
      [['Net set',960],['Net satış',net],['Kasa',cash],['Rafta kalan',count]],
      'Net satış.xlsx içinde D2–D4’te tutardan iadeyi çıkarın. D5’te net toplamı alıp kaydedin. Üç görünür slayt hazırlayın. İlk slaydın başlık kutusuna “Çınar Market” yazın. İkinciye Ekle → Grafik → Satış tablosundan al ile net satış grafiğini ekleyin. Üçüncüye toplam tahsilatı, toplam nakit çıkışını ve kasa bakiyesini rakamla yazın. Tahsilat için ilk hafta net tutarını, tekil satışları ve iade öncesi set satışını, nakit çıkışı için alış ödemelerini ve set iadesini toplayın.',
      'Müdüre net satış toplamını ve kasa bakiyesini yazın. Net satış.xlsx dosyasını ve PPTX sunusunu ekleyin.',boss,[net,cash],
      'İlk hafta zaten net. İkinci slaytta Ekle → Grafik → Satış tablosundan al düğmesini kullanın.',
      {sheet:rows('Net satış',['Grup','Tutar','İade','Net'],[['İlk hafta',l.first,0],['Tekil',2430,0],['Set',1200,240]],minus),slides:true,attach:['xlsx','pptx']});
    case 20:return job('Devir için stok kartı, kasa ve satış raporunu birleştirin. Son üç günün özel belgelerini yönetim arşivinde tutun.',
      [['Kaynak','Kontrol'],['Stok kartı','Dört ürün'],['Kasa','18. günün kasa hareketleri'],['Belgeler','Ocak kapanış']],
      [['Kahve',stock[0]],['Çay',stock[1]],['Bal',stock[2]],['Zeytinyağı',stock[3]],['Raf toplamı',count],['Net satış',net],['Kasa',cash]],
      'Belgeler’deki Ocak kapanış klasörünü içindeki üç dosyayı değiştirmeden ZIP olarak sıkıştırın. Word’de “Çınar Market” ve “Ocak” ifadelerini içeren bir PDF hazırlayın. “Net satış” ve “kasa” başlıklarının altına ilgili tutarları, “raf toplamı” altına tüm ürünlerin toplam adedini rakamla yazın.',
      'Müdüre “Ocak” ve kasa bakiyesini yazın. Gizli alanına depo@cinarmarket.ornek ve kasa@cinarmarket.ornek adreslerini noktalı virgülle ayırarak yazın. Yalnız PDF’yi ekleyin. Müşteri adını ve fiş kodunu iletide veya PDF’de kullanmayın.',boss,['Ocak',cash],
      'Klasöre sağ tıklayıp ZIP oluşturun. Satış toplamı alış ödemelerinden etkilenmez.',
      {archive:true,pdf:['Çınar Market','Ocak','net satış',net,'kasa',cash,'raf toplamı',count],bcc:[depot,finance],forbidden:['CM-212','Deniz']});
  }
}
