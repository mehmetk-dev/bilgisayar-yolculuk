import {documents as plan16} from './uygulama-16.js';
import {team as plan17} from './uygulama-17.js';
import {office as plan18} from './uygulama-18.js';
import {design as plan19} from './uygulama-19.js';
import {ai as plan20} from './uygulama-20.js';
import {faults as plan21} from './uygulama-21.js';
import {finals as plan22} from './uygulama-22.js';
import { expandWeek } from './meslek-atolyeleri.js';
import { lab, task, select as pick, field as fill, pdf, poster, week } from './atolye.js';
import { desktopReady } from './common.js';

const normOp = (s) => s.replace(/sıte:/g, 'site:').replace(/fıletype:/g, 'filetype:');
const search = (name,domain,term) => task(name,
  'Aramayı tek siteyle sınırlamak için <b>site:</b> ile alan adını bitişik yazın. Tam ifadeyi tırnak içine alın. PDF için sonuna <b>filetype:pdf</b> ekleyin.',
  `<b>${domain}</b> içinde “${term}” ifadesini aynen içeren PDF belgelerini bulun.`,[
    fill('Arama kutusu',v=>{
      const n=normOp(v.replace(/[“”]/g,'"'));
      return n.split('"'+term+'"').length===2 &&
        n.replace('"'+term+'"','').trim().split(/\s+/).sort().join(' ')==='filetype:pdf site:'+domain;
    },'Alan adını, düz çift tırnakları ve dosya türünü kontrol edin. Operatör ile değeri arasına boşluk koymayın.')
  ],`site:${domain} "${term}" filetype:pdf`,'site: alan adını, filetype: dosya türünü sınırlar.');
export const advancedSearch = lab('arama-operatorleri','🔎','Aramayı daraltın: ifade, site ve dosya türü',
  'Uzun sonuç listeleri yerine hedefli iki arama sorgusu yazın.',[
    search('Kurs programı','meb.gov.tr','bilgisayar işletmenliği'),search('Sınav takvimi','osym.gov.tr','sınav takvimi')]);

export const rules = lab('posta-kurallari','✉','Gelen kutusuna otomatik filtre kurun','Düzenli gelen iletileri etiketleyin ve yanlış eşleşmeleri ayıklayın.',[
  task('Gönderene göre etiket','Bir filtre, yeni ileti kurala uyduğunda seçilen işlemi uygular. Yalnızca eğitmenin postaları Kurs etiketi alsın.',
    'Eğitmen · ders@ornek.test<br>Danışma · bilgi@ornek.test',[
      pick('Koşul','Konu|Gönderen|Alıcı','Gönderen','Kimden geldiğini denetleyin.'),
      fill('Eşleşen adres','ders@ornek.test','Eğitmenin tam adresini girin.'),
      pick('İşlem','Arşivle|Kurs etiketi ekle|Sil','Kurs etiketi ekle','İletiyi gelen kutusunda tutun.')
    ],'Gönderen alanına ders@ornek.test yazın.','Etiket, iletiyi silmeden gruplar.'),
  task('İki koşulu birlikte sınayın','Kuralı denemek için doğru satır numarasını girin. Gönderen mağaza olmalı ve konu “Fatura” içermeli.',
    '1 · Mağaza / İndirim<br>2 · Mağaza / Fatura 45<br>3 · Kurs / Fatura 19',[
      fill('Eşleşen satır','2','İki koşulun da aynı satırda sağlanması gerekiyor.')
    ],'Önce mağazadan gelenleri bulun, sonra konuyu okuyun.','Filtreyi eski iletilere uygulamadan önce önizleyin.')
]);

export const returns = lab('urun-iade','🛒','Yanlış ürünü iade edin','Siparişi bulun, iade nedenini seçin ve geri ödemeyi takip edin.',[
  task('İade kaydı açın','Mavi çanta yerine kırmızı çanta geldi. Örnek mağazada yalnızca bu ürünü iade edin.',
    'Sipariş 81 · Mavi çanta · 420 TL<br>Sipariş 82 · Kalem · 30 TL',[
      fill('Sipariş numarası','81','Çantanın siparişine bakın.'),
      pick('Neden','Vazgeçtim|Yanlış ürün geldi|Ürün kırık','Yanlış ürün geldi','Renk siparişle uyuşmuyor.')
    ],'Siparişlerim bölümünde ürün adıyla numarayı eşleştirin.','Ürünü, siparişi ve nedeni birlikte kontrol edin.'),
  task('Kargo kodunu ayırın','Şubeye verilecek kodu girin. Kartınıza yansıyan tutarla beklenen iadeyi karşılaştırın.',
    'Sipariş 81 · İade gönderi kodu K2456<br>Beklenen 420 TL · Hesaba geçen 320 TL',[
      fill('Gönderi kodu','K2456','Sipariş numarası ile kargo kodu farklıdır.'),
      fill('Eksik tutar (TL)','100','Beklenenden hesaba geçeni çıkarın.'),
      pick('Sonraki işlem','Kaydı kapat|Mağazanın destek bölümüne başvur','Mağazanın destek bölümüne başvur','Fark için sipariş sayfasından destek alın.')
    ],'420 − 320 işlemini yapın.','Kargo makbuzunu ve iade kaydını tutar eşleşene kadar saklayın.')
]);

const documents = week(16,'PDF ve taranmış belgeler',[
  lab('sayfa-atolyesi','📄','PDF sayfalarını birleştirin ve düzeltin','Farklı taramalardan tek bir okunaklı belge oluşturun.',[
    pdf('Sıralayın ve döndürün','İki tarama tek çalışma alanında. Ön yüzü başa alın. ↻ ile sağa çevirerek iki üçgeni de yukarı getirin.',[['Arka yüz'],['Ön yüz',270]],['Ön yüz','Arka yüz'],'Ön yüzde ↑ ve ardından ↻ düğmesini kullanın.'),
    pdf('Gereksiz sayfayı ayırın','Sadece dilekçe ve ekini bu sırayla bırakın. Boş sayfayı çıkarın. Yönleri düzeltin.',[['Boş'],['Ek',180],['Dilekçe']],['Dilekçe','Ek'],'Boş sayfada Sil, dilekçede ↑, ekte iki kez ↻ kullanın.')]),
  lab('tarama-kontrol','📸','Fotoğraftan metne: OCR ve dosya boyutu','Taramadan alınan metni aslıyla karşılaştırın ve yükleme sınırına uygun kopya hazırlayın.',[
    task('Okuma hatasını düzeltin','OCR, resimdeki yazıyı düzenlenebilir metne dönüştürür. Yanlış okunan sıfır ve birleri düzeltip kaynak kodunu yazın.',
      'Tarama · <b>AB-1080</b><br>Otomatik metin · AB-IO8O',[fill('Düzeltilmiş kod','AB-1080','Tireden sonraki dört karakter rakam olmalı.')],
      'I yerine 1, O yerine 0 yazın.','Özellikle tarihler ve numaralar asıllarıyla karşılaştırılır.'),
    task('Yükleme sınırına inin','Başvuru sistemi en fazla 2 MB kabul ediyor. Okunabilen en ayrıntılı uygun kopyayı seçin. Yeni dosyayı <b>form-kucuk.pdf</b> adıyla saklayın.',
      'Asıl 5 MB · Net kopya 1,8 MB · Bulanık kopya 0,4 MB',[
        pick('Belge','Asıl|Net kopya|Bulanık kopya','Net kopya','Hem okunaklı hem de sınırın altında olmalı.'),
        fill('Yeni dosya adı (uzantıyla)','form-kucuk.pdf','form-kucuk adına PDF uzantısını ekleyin.')
      ],'Aslı koruyun. Kopyaya form-kucuk.pdf adını verin.','Sıkıştırma sonrasında küçük yazıları büyütüp kontrol edin.')]),
  lab('evrak-parkur','🏁','Parkur: başvuru dosyası','Başvuruya yalnızca istenen üç sayfayı ekleyin.',[
    pdf('Teslim kopyası','Kapak, form ve sertifika sırasıyla, tümü dik olsun. Kişisel notu dışarıda bırakın.',[['Form',90],['Kişisel not'],['Sertifika',180],['Kapak']],['Kapak','Form','Sertifika'],'Kapak en üstte olmalı. Sağa üç dönüş, sola bir dönüşle aynıdır.')],true)
],['Üç sayfalık örnek bir metin hazırlayın ve PDF olarak kaydedin.','Yazdır ekranında PDF hedefini seçip yalnızca 1 ve 3. sayfaları ayrı bir dosyaya alın.','Asıl üç sayfa, yeni dosya iki sayfa olmalı. İki dosyayı yeniden açın.'],[
  ['OCR','Görseldeki yazıyı metne hangi işlem dönüştürür?','OCR|Döndürme|Sıkıştırma','OCR karakterleri tanır.'],
  ['Kopya','Sayfa çıkarırken aslı nasıl korursunuz?','Yeni adla kaydederim|Üzerine yazarım|Aynı dosyada sayfaları gizlerim','İki ayrı dosya hatadan dönüş sağlar.'],
  ['Boyut','1 MB sınırında hangi okunaklı belge sığar?','800 KB|2 MB|8 MB','800 KB bir megabayttan küçüktür.'],
  ['Çift taraflı','İki yüzü de yazılı 3 yaprak tarandığında kaç sayfa beklenir?','6 sayfa|3 sayfa|9 sayfa','Her yaprağın ön ve arka yüzü birer sayfadır.'],
  ['Aralık','Bir PDF belgesinden 4–8 aralığı seçildiğinde kaç sayfa çıkar?','5 sayfa|4 sayfa|8 sayfa','4, 5, 6, 7 ve 8 birlikte beş sayfadır.'],
  ['Gizlilik','Duyurudan kişisel bilgiyi kalıcı olarak kaldırmak için ne yaparsınız?','Metni silip yeni PDF oluştururum|Üstünü siyah kutuyla kapatırım|Yazı rengini beyaz yaparım','Üstü örtülen metin dosyada kalmaya devam eder.']
]);

const formTask=(title,question,options)=>task(title,'Tek yanıt alınacak bir soru kurun. Seçenekleri hazır olan sorularda tek seçim kullanın. Yanıtsız geçilmesini önleyin.',
  question+'<br>Yanıtlar · '+options,[
    fill('Soru metni',question,'Örnekteki soruyu soru işaretiyle birlikte yazın.'),
    pick('Yanıt türü','Onay kutuları|Tek seçim|Uzun metin','Tek seçim','Birden fazla işaretlemeye izin vermeyin.'),
    pick('Zorunlu','Hayır|Evet','Evet','Yanıt vermeden geçilememeli.')
  ],'Tek seçim ve Zorunlu → Evet kullanın.','Soru türü hangi yanıtların kabul edildiğini belirler.',(root,controls,form)=>{
    const render=()=>{
      const [text,type,required]=controls.map(x=>x.value);
      root.innerHTML='<div class="at-preview"><small>Katılımcı önizlemesi</small><b></b><div></div></div>';
      root.querySelector('b').textContent=(text||'Sorunuz')+(required==='Evet'?' *':'');
      root.querySelector('.at-preview div').textContent=type==='Uzun metin'?'Yanıtınızı yazın…':
        options.split(' / ').map(o=>(type==='Onay kutuları'?'☐ ':'◯ ')+o).join('    ');
    };
    form.addEventListener('input',render);
    render();
  });
const restore=task('Sürüm geçmişi','Liste yanlışlıkla temizlendi. Son eksiksiz sürümü bulun. Geri yüklemeden önce mevcut kopyayı saklayın.',
  '09.00 · 8 kayıt<br>10.30 · 12 kayıt, kontrol edildi<br>11.00 · 0 kayıt',[
    pick('Önce','Mevcut sürümü kopyala|Geçmişi sil','Mevcut sürümü kopyala','Geçerli durumu ayrı kaydedin.'),
    pick('Geri yüklenecek sürüm','09.00|10.30|11.00','10.30','Silme işleminden hemen önceki tam listeyi arayın.')
  ],'Kontrol edilmiş 12 kayıt aranıyor.','Sürüm geçmişi, yanlış değişiklikten önceki içeriğe dönmeyi sağlar.');
const team = week(17,'Çevrimiçi formlar ve ekip çalışması',[
  lab('anket-kur','📋','Google Formlar mantığıyla kayıt formu','Soruyu tasarlayın ve örnek yanıtları sayın.',[
    formTask('Oturum seçimi','Hangi oturuma katılacaksınız?','Sabah / Öğle'),
    task('Yanıtları inceleyin','Sabah için üç yer var. Sabah kayıt sayısını ve kalan yeri hesaplayın.',
      'A01 · Sabah<br>A02 · Öğle<br>A03 · Sabah',[fill('Sabah kayıtları','2','Öğle grubunu dahil etmeyin.'),fill('Kalan yer','1','Üçten sabah kayıtlarını çıkarın.')],
      'A01 ve A03 aynı oturuma geliyor.','Seçenekler tutarlı olduğunda grupları saymak kolaylaşır.')]),
  lab('surum-gecmisi','🔗','Ortak belgede yorum ve sürüm geçmişi','Bir düzeltme önerin, ardından silinen kayıtları geri alın.',[
    task('Yorumu doğru yere ekleyin','Çalışma arkadaşınız metni değiştirmeden öneri iletsin. Hatalı saati seçip doğru saati yazın.',
      'Onaylı program 14.30 · Taslak “Çarşamba 14.00, Salon B”',[
        pick('Paylaşım rolü','Görüntüleyici|Düzenleyici|Yorumcu','Yorumcu','Sadece okuyup yorum yapabilsin.'),
        pick('Yorum konumu','Çarşamba|14.00|Salon B','14.00','Saat alanına yorum ekleyin.'),
        fill('Önerilen saat','14.30','Onaylı programa bakın.')
      ],'Yorumcu rolünü seçip taslaktaki saate yorum bırakın.','Yorum, metni doğrudan değiştirmeden öneri iletir.'),restore]),
  lab('anket-parkur','🏁','Parkur: atölye seçimi','Tek tercih toplayıp salonları planlayın.',[
    formTask('Etkinlik tercihi','Hangi atölyeyi seçtiniz?','Resim / Müzik'),
    task('Salonları dağıtın','Her gruba yetecek en küçük salonu verin.','Resim 12 kişi · Müzik 18 kişi<br>A 20 kişilik · B 15 kişilik',[
      pick('Resim','A|B','B','Küçük grup küçük salona sığar.'),pick('Müzik','A|B','A','En az 18 yer gerekiyor.')
    ],'15 kişilik salon müzik grubuna yetmiyor.','Planlamada yanıt sayılarını kapasiteyle karşılaştırın.')],true)
],['Bir form ya da tabloda iki soruluk (biri tek seçim, biri kısa yanıt) etkinlik kaydı tasarlayın.','Üç örnek yanıtı tabloya yazın. Dosyanın ikinci sürümünde bir satırı değiştirin.','İki sürümü açın, değişen satırı ve eski değerini gösterin.'],[
  ['Soru türü','Tek bir oturum seçilecek. Hangi alan uygun?','Tek seçim|Çoklu seçim|Paragraf','Tek seçim bir tercihe izin verir.'],
  ['Yorum','Metni değiştirmeden öneri için hangi rol?','Yorumcu|Görüntüleyici|Sahip','Yorumcu metne öneri bırakabilir.'],
  ['Geçmiş','Dün silinen paragrafı nerede ararsınız?','Sürüm geçmişi|Son kullanılanlar listesi|Belge özellikleri','Eski sürümlerde önceki metni bulabilirsiniz.'],
  ['Dallanma','Çevrimiçi katılımcıya salon sorulmaması için ne kullanılır?','Yanıta göre bölüm (dallanma)|Zorunlu soru ayarı|Çoklu seçim kutusu','Dallanma katılımcıyı yalnızca ilgili soruya yönlendirir.'],
  ['Kayıt kodu','0142 gibi baştaki sıfırlı kayıt kodları nasıl saklanmalıdır?','Metin alanı olarak|Sayı alanı olarak|Tarih alanı olarak','Sayı biçimi baştaki sıfırı siler.'],
  ['Kontenjan','Dolu listede biri iptal edince boş yer kime verilir?','İlk yedek başvurusuna|En son başvuran kişiye|Tüm kayıtlar sıfırlanarak','Başvuru sırası yedek listede de korunur.']
]);

const sheet = (c,addr) => c.d.find('sheet')?.api?.cell(addr)||{};
const state = fn => ({check:fn,on:(_,c)=>fn(c)});
const start = {title:'İş emri',setup:c=>{desktopReady(c);c.d.closeAll();}};
const finish = {title:'Teslim kontrolü',html:'<p>Sonucunuzu ve kullandığınız yöntemi açıklayın.</p>',final:true};
const stock = {
  id:'stok-takibi', icon:'📗',title:'Excel’de hareketli stok takibi',stage:'desktop',minutes:20,restartOnResume:true,
  desc:'Mal giriş ve çıkışlarını işleyin. Yeni satıştan sonra kalan miktarın kendiliğinden değiştiğini görün.',
  steps:[
    {...start,html:'<p>Kırtasiyenin defter stokunu yöneteceksiniz. Devir, dünden kalan miktardır. Giriş eklenir, çıkış düşülür.</p>'},
    {title:'Stok kartı',html:'<p>Hesap Tablosu’nu açın. İlk satırda A1’den D1’e <b>Devir, Giriş, Çıkış, Kalan</b> başlıklarını ayrı hücrelere yazın. A2’ye 20, B2’ye 8, C2’ye 6 girin.</p>',
      hint:'Başlat → Hesap Tablosu. Tab tuşuyla sağa geçin.',
      ...state(c=>['devir','giriş','çıkış','kalan'].every((v,i)=>String(sheet(c,'ABCD'[i]+'1').value).trim().toLocaleLowerCase('tr')===v)&&[20,8,6].every((v,i)=>sheet(c,'ABC'[i]+'2').value===v))},
    {title:'Kalanı hesaplatın',html:'<p>D2’ye devir ile girişi toplayıp çıkışı düşen bir formül yazın. 22 görmelisiniz.</p>',
      hint:'D2’ye =A2+B2-C2 yazıp Enter’a basın.',
      ...state(c=>sheet(c,'D2').value===22&&['=','A2','B2','C2'].every(v=>String(sheet(c,'D2').raw).toUpperCase().includes(v)))},
    {title:'İki yeni satış',html:'<p>İki defter daha satıldı. C2’deki günlük çıkışı güncelleyin. D2’yi elle değiştirmeyin.</p>',
      hint:'6 yerine 8 yazın. Kalan 20 olur.',
      ...state(c=>sheet(c,'C2').value===8&&sheet(c,'D2').value===20&&String(sheet(c,'D2').raw).startsWith('='))},
    finish
  ],summary:[['Kalan','Devir + Giriş − Çıkış'],['Kontrol','Çıkış arttığında kalan aynı miktarda azalır.']]
};
const pricing = task('Teklif toplamı','Tedarikçinin birim fiyatını adetle çarpın. Teslim ücretini bir kez ekleyin.',
  '12 kutu × 45 TL · Sipariş başına teslim 60 TL',[
    fill('Ürün toplamı (TL)','540','12 × 45 işlemini kontrol edin.'),fill('Teslim dahil (TL)','600','Ürün toplamına 60 TL ekleyin.')
  ],'540 + 60 işlemini yapın.','Teslim ücretinin ürün başına mı sipariş başına mı olduğunu okuyun.');
const office=week(18,'Ofiste stok, kayıt ve teklifler',[
  stock,
  lab('veri-temizle','📊','Mükerrer kayıtları ayıklayın','Aynı isimli farklı müşterileri koruyun. Hatalı kaydı düzeltin.',[
    task('Müşteri numarasını karşılaştırın','İlk kaydı koruyun. Aynı numara ve isimle tekrarlanan satırı bulun.',
      '1 · K01 Deniz Kaya<br>2 · K02 Deniz Kaya<br>3 · K01 Deniz Kaya<br>4 · K04 Ali Can',[
        fill('Çıkarılacak satır','3','Sadece isimlere bakmayın. İlk K01 kaydını koruyun.'),
        fill('Kalan müşteri sayısı','3','Dört satırdan sadece birini çıkarın.')
      ],'1 ile 3 aynı müşteridir.','Müşterileri benzersiz numaralarıyla ayırt edin.'),
    task('Baştaki sıfırları koruyun','Kayıt numarası bir hesaplama değeri değildir. 0042 kodunu elektronik tabloda aynen saklayın.',
      'Kaynak kayıt 0042 · Hatalı aktarım 42',[
        pick('Girişten önce hücre biçimi','Sayı|Tarih|Metin','Metin','Sayısal biçimde baştaki sıfırlar kaybolabilir.'),
        fill('Yeniden girilecek değer','0042','Dört haneyi de girin.')
      ],'Önce Metin biçimi seçin, sonra kodu yazın.','Özgün kodu kaynaktan kontrol ederek tekrar girin.')]),
  lab('tedarik-parkur','🏁','Parkur: hangi tedarikçi?','Teslim ücretleriyle birlikte iki teklifi karşılaştırın.',[
    pricing,task('Satın alma kararı','Aynı ürün için daha düşük toplamlı teklifi seçin ve tasarrufu yazın.',
      'A · Teslim dahil 600 TL<br>B · 12 kutu × 48 TL, ücretsiz teslim',[
        pick('Tedarikçi','A|B','B','İkinci firmanın teslim ücreti yok.'),fill('Fark (TL)','24','600’den 12 × 48 sonucunu çıkarın.')
      ],'B teklifi toplam 576 TL.','Birim fiyat tek başına karar vermeye yetmez.')],true)
],['Yeni bir hesap tablosunda defter, kalem ve silgi için stok kartı açın.','Her ürüne 30 devir, 10 giriş, 5 çıkış girin. Kalan formülünü aşağı kopyalayın. Kalem çıkışını 9 yapın.','Kalanlar sırayla 35, 31, 35 olmalı. Formülleri gösterin.'],[
  ['Stok','20 ürünün 4’ü satılıp 3’ü gelirse kaç kalır?','19|21|27','20 − 4 + 3 = 19.'],
  ['Tekrar','Aynı isimli müşteriler nasıl ayırt edilir?','Müşteri numarası|Kayıt sırası|Adın baş harfi','Benzersiz numarayı karşılaştırın.'],
  ['Kod','0017 kodunu aynen girmek için hangi biçim?','Metin|Sayı|Genel','Metin baştaki sıfırları korur.'],
  ['CSV','“Özge;İzmir;12,50” satırında sütunları ayıran işaret hangisidir?','Noktalı virgül (;)|Virgül (,)|İki nokta (:)','Virgül ondalık ayırıcı, noktalı virgül sütun ayırıcıdır.'],
  ['Teklif','İki tedarikçide yalnız birim fiyata bakmak neden yanıltır?','Teslim ücreti toplam maliyeti değiştirebilir|Birim fiyat sadece tek ürün içindir|Kutu adedi her teklifte farklıdır','Tek seferlik teslim gideri toplamda hesaba katılır.'],
  ['Kasa','Sayım − Beklenen kasa sonucu −15 çıkarsa ne anlama gelir?','Kasada 15 TL eksik var|Kasada 15 TL fazla var|Toplam 15 TL ödeme yapılmış','Eksi fark, fiilî sayımın beklenenden az olduğunu gösterir.']
]);

const design=week(19,'Dijital afiş ve davetiye tasarımı',[
  lab('tasarim-kare','🎨','Sosyal medya için kare afiş','Canlı önizlemede başlık, simge ve renkleri değiştirin. PNG bir resim biçimidir.',[
    poster('Kitap Takası','Pazar 13.00','Kare','Kitap','PNG')]),
  lab('tasarim-baski','🖌','Baskı için dikey davetiye','Dikey düzeni deneyin ve baskı için PDF çıktısını seçin.',[
    poster('Çiçek Atölyesi','Cuma 15.00','Dikey','Çiçek','PDF')]),
  lab('tasarim-parkur','🏁','Parkur: kahve dükkânı','Açılış duyurusunu iki farklı ortam için hazırlayın.',[
    poster('Kahve Günü','Salı 10.00','Kare','Fincan','PNG'),poster('Kahve Günü','Salı 10.00','Dikey','Fincan','PDF')],true)
],['Sunu programında boş bir slayt açıp hayalî işletmenize isim verin.','Açılış günü, saati ve bir simge ekleyin. Koyu zemin üzerinde açık renk kullanın.','Sunuyu PDF kaydedip yeniden açın. Başlık uzaktan okunuyor mu, yazı kesilmiş mi kontrol edin.'],[
  ['Renk','Krem zeminde en okunaklı yazı hangisi?','Koyu lacivert|Açık sarı|Beyaz','Açık ve koyu tonlar kolay ayırt edilir.'],
  ['Oran','Hangi boyut karedir?','1080 × 1080|1080 × 1920|800 × 600','Karede iki kenar eşittir.'],
  ['Çıktı','Hangi seçenek doğrudan resim dosyası üretir?','PNG|DOCX|XLSX','PNG bir görsel biçimidir.'],
  ['Tipografi','Afişte başlığın tarihten belirgin büyük olması ne sağlar?','İlk bakışta ne duyurulduğu anlaşılır|Dosya boyutu küçülür|Yazıcı daha az mürekkep harcar','Boyut farkı gözün bilgi sırasını izlemesini kolaylaştırır.'],
  ['Boşluk','Baskı afişinde yazıyı kenardan içeride tutmak neden önemlidir?','Kesim sırasında yazılar zarar görmez|Renkler daha parlak basılır|PDF dosya adı kısalır','Kenar boşluğu kesim payı ve ferah görünüm sağlar.'],
  ['Uyarlama','Yatay pano görselini telefona uyarlarken ne yapılmamalıdır?','Görseli kenarlardan çekiştirip uzatmak|Dikey oran seçip metni yeniden yerleştirmek|Başlığın satır kırılımını kontrol etmek','Çekiştirme yazıları ve simgeleri bozar.']
]);

const ai=week(20,'Yapay zekâ ile belge ve tablo kontrolü',[
  lab('yapay-zeka-kaynak','🤖','Belgeden bilgi çıkarın ve doğrulayın','Örnek yapay zekâ yanıtını kaynak metinle satır satır denetleyin.',[
    task('İsteği sınırlandırın','Bir duyurudan yalnızca üç alan aktarılacak. Eksik bilgileri tahmin ettirmeyin.',
      'Duyuru · Fotoğraf kursu perşembe günü Salon C’de başlıyor.',[
        pick('Kaynak','Sadece duyuru|Benzer etkinlikler','Sadece duyuru','Tek kaynağınız duyuru.'),
        pick('Çıktı','Uzun hikâye|Gün, yer, saat tablosu','Gün, yer, saat tablosu','Üç alanı birlikte isteyin.'),
        pick('Eksik bilgi','Tahmin et|Belirtilmedi yaz','Belirtilmedi yaz','Kaynakta olmayan alanı uydurmayın.')
      ],'Sadece duyuruyu kullan, gün, yer ve saati tabloya yaz. Eksikse belirtilmedi de.','Kaynak, çıktı ve eksik bilgi kuralını belirtin.'),
    task('Uydurulan saati düzeltin','Kaynağı kullanarak örnek yanıtı yeniden yazın. Eksik alana “Belirtilmedi” yazın.',
      'Kaynak · Perşembe, Salon C<br>Model · Perşembe, Salon G, 13.00',[
        fill('Yer','Salon C','Salon harfini kaynaktan okuyun.'),fill('Saat','Belirtilmedi','13.00 duyuruda yok.')
      ],'Salon C ve Belirtilmedi yazın.','Akıcı bir yanıtta da yanlış ayrıntılar olabilir.')]),
  lab('yapay-zeka-formul','📗','Önerilen Excel formülünü sınayın','Yapay zekânın ürettiği hesaplamayı küçük sayılarla test edin.',[
    task('Eksik satırı bulun','Modelin formülünde son ürün eksik. Tüm tutarları içeren TOPLA formülünü yazın.',
      'B2 = 10 · B3 = 20 · B4 = 40<br>Model · =TOPLA(B2:B3)',[
        fill('Düzeltilmiş formül',v=>v.replaceAll(' ','')==='=topla(b2:b4)','B2’den B4’e kadar olan aralığı kullanın.'),
        fill('Elle kontrol','70','10, 20 ve 40’ı toplayın.')
      ],'=TOPLA(B2:B4)','Formül aralığının ilk ve son hücresini kontrol edin.'),
    task('Değişiklik testi','B4’ü 40 yerine 0 yapınca hangi sonuç beklenir? Ardından B4 yerine 1 koyun.',
      'B2 = 10 · B3 = 20 · B4 değişken',[fill('Sıfır ile','30','10 + 20 + 0'),fill('Bir ile','31','10 + 20 + 1')],
      'Sonuç son hücredeki değişimi izlemeli.','Tek örnekle yetinmeyin, farklı girişler deneyin.')]),
  lab('yapay-zeka-parkur','🏁','Parkur: toplantı notunu düzeltin','Modelin hazırladığı görev listesini asıl notla karşılaştırın.',[
    task('Görev dağılımı','Afişin sorumlusunu ve broşürün teslim gününü kaynaktan çıkarın. Bilinmeyen alan için Belirtilmedi yazın.',
      'Not · Ece afişi salı teslim edecek. Can broşürü hazırlıyor.<br>Model · Can afiş, Ece broşür. İkisi de salı.',[
        fill('Afiş sorumlusu','Ece','Notun ilk cümlesini okuyun.'),fill('Broşür teslim günü','Belirtilmedi','Afişin tarihi broşür için de geçerli mi?')
      ],'Salı yalnızca afişe ait.','Her görevin kişisini ve tarihini ayrı doğrulayın.')],true)
],['Not Defteri’nde iki etkinlik için yer ve zaman yazın. Birinin saatini boş bırakın.','Bir yapay zekâya verilecek talimatı yazın. Altına beklediğiniz tabloyu kendiniz oluşturun.','Eksik saat için tahmin yapılmadığını ve tüm satırların kaynağa uyduğunu gösterin.'],[
  ['Kaynak','Duyuruda ücret yazmıyor. Ne aktarmalısınız?','Belirtilmedi|Ücretsiz|Geçen yılki ücret','Ücret verilmemesi ücretsiz olduğu anlamına gelmez.'],
  ['Formül','Modelin önerdiği toplamı nasıl sınarsınız?','Küçük örnek sayılarla elle hesaplarım|Formülü başka sayfaya yapıştırırım|Hücre biçimini Para yaparım','Beklenen değerle karşılaştırın.'],
  ['Denetim','İki özet çelişiyorsa neye dönersiniz?','Asıl belgeye|Uzun özete|Kısa özete','Kaynak belgeyi kontrol edin.'],
  ['Gizlilik','Yapay zekâ sohbetine hangisi kesinlikle yazılmamalıdır?','T.C. kimlik, kart numarası ve şifre|Yemek tarifi için kişi sayısı|Duyuru metninin konusu','Özel ve finansal bilgiler yapay zekâya paylaşılmaz.'],
  ['Talimat','Yapay zekâdan daha işe yarar metin almak için ne eklersiniz?','Alıcı, kaynak bilgi ve uzunluk sınırı|Yalnızca tek kelimelik başlık|Boş bir belge bağlantısı','Bağlam ve sınırlar yanıtın kalitesini artırır.'],
  ['Birimler','Tabloda miktar ve birim neden ayrı sütunlarda tutulur?','Miktar sütununda formülle hesaplama yapılabilsin|Metin daha uzun görünsün|Sütun başlıkları gizlensin','Sayı ile metin aynı hücrede olunca formül çalışmaz.']
]);

const fileFix=(ext,program,scope)=>task(ext+' dosyası yanlış açılıyor',
  'Birlikte Aç menüsünde uygun uygulamayı ve seçimin ne kadar geçerli olacağını belirleyin.',
  scope==='Her zaman'?'Bundan böyle bu türdeki tüm dosyalar uygun programla açılsın.':'Yalnızca bu belgeyi bir kez farklı bir uygulamada inceleyin.',[
    pick('Uygulama','PDF okuyucu|Fotoğraflar|Hesap tablosu',program,'Uzantıyı belgenin türüyle eşleştirin.'),
    pick('Kapsam','Yalnızca bir kez|Her zaman',scope,'Sonraki açılışların da değişmesi isteniyor mu?')
  ],program+' → '+scope,'Bir kez açmak ile varsayılan uygulamayı değiştirmek farklı işlemlerdir.');
const faults=week(21,'Uygulama sorunlarını çözün',[
  lab('varsayilan-program','⚙','Birlikte Aç ve varsayılan uygulamalar','Tek seferlik açma ile kalıcı seçimi deneyin.',[
    fileFix('Fatura.pdf','PDF okuyucu','Her zaman'),fileFix('Liste.xlsx','Hesap tablosu','Yalnızca bir kez')]),
  lab('dosya-kilitli','🔐','Dosyam neden kaydedilmiyor?','Kilit, izin ve kapasite sorunlarını birbirinden ayırın.',[
    task('Düzenleme kilidi','Bir ekip arkadaşınız belgeyi düzenliyor. Onun değişikliklerini koruyarak <b>Tutanak-notlar.docx</b> adlı bir kopya hazırlayın.',
      'Tutanak.docx · Salt okunur · Düzenleyen Ece',[
        pick('İşlem','Aslı sil|Farklı kaydet|Aslı değiştir','Farklı kaydet','Asıl belgeyi koruyun.'),
        fill('Yeni ad (uzantı dahil)','tutanak-notlar.docx','Tutanak adına -notlar ekleyip uzantıyı koruyun.')
      ],'Tutanak-notlar.docx adıyla kendi klasörünüze kaydedin.','Kopyadaki notları ekip arkadaşınızla karşılaştırmadan asıl belgenin üzerine yazmayın.'),
    task('Kopyalama yarıda kaldı','Tek dosyanın sığacağı ve yazma izninizin olduğu hedefi belirleyin.',
      'Dosya 650 MB<br>A · 400 MB boş<br>B · 900 MB boş, yalnızca okuma<br>C · 800 MB boş, yazılabilir',[
        pick('Hedef','A|B|C','C','Boş alan ve yazma izni birlikte gerekli.'),
        fill('Kalan alan (MB)','150','Boş alandan dosya boyutunu çıkarın.')
      ],'800 − 650 işlemini yapın.','Hedefteki kopyayı açmadan kaynağı silmeyin.')]),
  lab('destek-parkur','🏁','Parkur: destek kaydını kapatın','Sorunun kaynağını bulun ve çözümü sınayın.',[
    task('Belgeye erişilemiyor','Ekip klasörüne erişimi olan kişi onaylı iş hesabını kullanmalı. Belgeyi herkese açmadan sorunu çözün.',
      'Açık hesap · ev@ornek.test<br>Davet · is@ornek.test',[
        fill('Kullanılacak hesap','is@ornek.test','Davet adresine bakın.'),
        pick('Doğrulama','Aynı bağlantıyı iş hesabıyla aç|Belgeyi herkese aç','Aynı bağlantıyı iş hesabıyla aç','Paylaşım kapsamını genişletmeyin.')
      ],'Davet edilen hesaba geçin.','Hesap ve izinleri ayrı kontrol edin.'),
    fileFix('Afiş.png','Fotoğraflar','Her zaman')],true)
],['Örnek bir metin dosyası oluşturun. Özgün dosyayı saklayın.','Birlikte Aç menüsünü inceleyin. Varsayılanı değiştirmeden belgeyi bir metin düzenleyicide açıp başka adla kaydedin.','Kopyaya bir cümle ekleyin. Asıl dosyanın değişmediğini gösterin.'],[
  ['Kilit','Başkasının açık belgesinde not almak için?','Ayrı kopya|Aslı sil|Adını değiştir','Kopya başkasının çalışmasını korur.'],
  ['Kapsam','Varsayılan değişmesin. Hangi seçim?','Bir kez|Her zaman|Kaldır','Bir kez yalnızca bu açılışa uygulanır.'],
  ['İzin','Boş alan var ama yazılamıyor. Neyi kontrol edersiniz?','Klasörün yazma izni|Dosyanın oluşturulma tarihi|İnternet hızı','Boş alan yazma hakkı sağlamaz.'],
  ['Ses','Videonun sesi gelmiyorsa ilk ayrım ne olmalıdır?','Sorun tek uygulamada mı, tüm bilgisayarda mı?|Bilgisayarı sıfırlamak gerekir mi?|Ekran parlaklığı yeterli mi?','Önce sorunun kapsamını daraltın.'],
  ['İkinci ekran','Projektörde yalnız slayt, kendi ekranınızda notlar görünsün. Hangi mod?','Genişlet|Yansıt|Yalnızca bilgisayar ekranı','Genişlet modu iki ekranda farklı içerik gösterir.'],
  ['Destek','Destek kaydı açarken en yararlı bilgi hangisidir?','Yapılan işlem, tam hata metni ve denenen adımlar|Yalnızca “çalışmıyor” yazmak|Bilgisayarın satın alma tarihi','Tekrarlanabilir bilgi çözümü hızlandırır.']
]);

const folder = c=>c.d.fs.children('docs').find(n=>n.type==='folder'&&n.name.trim().toLocaleLowerCase('tr')==='teklifler');
const delivery = {
  id:'ofis-teslim',title:'Bitirme parkuru: ilk iş gününüz',icon:'🏁',stage:'desktop',parkur:true,restartOnResume:true,minutes:30,
  desc:'Teklif klasörü oluşturun, maliyet tablosunu formülle hazırlayın ve doğru eki gönderin.',
  steps:[
    {...start,html:'<p>Bir eğitim merkezi için 15 sandalye alınacak. Bir sandalye 400 TL. Satın alma sorumlusu Ahmet maliyet tablosu bekliyor.</p><p>Çalışmayı aynı oturumda bitirin. Masaüstü yeniden açıldığında sıfırlanır.</p>'},
    {title:'Dosyalama',html:'<p>Belgeler içinde <b>Teklifler</b> adlı klasör oluşturun.</p>',hint:'Dosya Gezgini → Belgeler → Yeni → Klasör.',...state(c=>!!folder(c))},
    {title:'Maliyet',html:'<p>Hesap Tablosu’nda A1’e <b>Sandalye</b>, B1’e adet (15), C1’e birim fiyat (400) yazın. D1’de hücreleri çarparak toplamı hesaplatın.</p>',
      hint:'D1’e =B1*C1 yazın.',
      ...state(c=>String(sheet(c,'A1').value).trim().toLocaleLowerCase('tr')==='sandalye'&&sheet(c,'B1').value===15&&sheet(c,'C1').value===400&&sheet(c,'D1').value===6000&&(/^=(B1\*C1|C1\*B1)$/.test(String(sheet(c,'D1').raw).toUpperCase().replace(/[\s$()]/g,''))||/^=ÇARPIM\((B1[;:]C1|C1[;:]B1)\)$/.test(String(sheet(c,'D1').raw).toUpperCase().replace(/\s/g,''))))},
    {title:'Teklifi saklayın',html:'<p>Tabloyu Belgeler → Teklifler içine <b>Maliyet</b> adıyla kaydedin.</p>',hint:'Ctrl + S ile klasörü seçin. Gerekirse Farklı Kaydet kullanın.',
      on:(ev,c)=>{
        if(ev.type!=='xl-save') return false;
        if(!folder(c)||ev.folder!==folder(c).id||!/^maliyet(\.xlsx?)?$/i.test(ev.name.toLocaleLowerCase('tr'))){c.warn('Klasörü ve dosya adını kontrol edin.');return false;}
        return true;
      }},
    {title:'Teslim',html:'<p><b>ahmet@ornek.com</b> adresine <b>Sandalye teklifi</b> konulu bir e-posta gönderin. Mesajda toplamı <b>6000 TL</b> olarak belirtin. Maliyet tablosunu ekleyin.</p>',
      hint:'E-posta → Yeni posta → Dosya ekle → Belgeler → Teklifler. Konu ve iletiyi ayrı doldurun.',
      on:(ev,c)=>{
        if(ev.type!=='mail-send')return false;
        if(ev.toList.length!==1||ev.toList[0].toLowerCase()!=='ahmet@ornek.com'||ev.cc.length||ev.bcc.length)c.warn('Yalnızca Ahmet’e gönderin.');
        else if(ev.subject.trim().toLocaleLowerCase('tr').replace(/\s+/g,' ')!=='sandalye teklifi'||!/(^|\D)6[. ]?000(?:,00)?\s*tl/i.test(ev.body))c.warn('Konu ve mesajdaki toplam tutarı kontrol edin.');
        else if(ev.attachments.length!==1||!/^maliyet\.xlsx?$/.test(ev.attachments[0].toLocaleLowerCase('tr')))c.warn('Yalnızca Maliyet tablosunu ekleyerek yeniden gönderin.');
        else return true;
        return false;
      }},finish
  ],summary:[['Dosya','Belgeler → Teklifler → Maliyet'],['Toplam','15 × 400 = 6000 TL'],['Teslim','Alıcı, konu, tutar ve ek aynı işe ait olmalı.']]
};
const finals=week(22,'Bağımsız iş ve günlük yaşam görevleri',[
  lab('tasima-parkur','🏁','Parkur: taşınma bütçesi','İki ilanı ilk ay ve sonraki aylar için değerlendirin.',[
    task('İlk ayın ödemesi','Kira, tek seferlik depozito ve nakliye dahil ilk ay toplamlarını yazın. Sayıları ayraçsız girin.',
      'A · Kira 12000, depozito 12000, nakliye 3000 TL<br>B · Kira 14000, depozito 7000, nakliye 2000 TL',[
        fill('A (TL)','27000','A için üç kalemi toplayın.'),fill('B (TL)','23000','B için üç kalemi toplayın.')
      ],'12000 + 12000 + 3000 ve 14000 + 7000 + 2000.','İlk ay için tek seferlik ödemeler de gerekir.'),
    task('İki ayrı karar','İlk ay en fazla 25000 TL ödeyebilirsiniz. İlk ay bütçesine uyan evi ve sonraki aylarda kirası daha düşük evi ayrı seçin.',
      'A · Başlangıç 27000, aylık 12000 TL<br>B · Başlangıç 23000, aylık 14000 TL',[
        pick('Bütçeye uyan','A|B','B','İlk ay sınırını kontrol edin.'),pick('Kirası düşük olan','A|B','A','Sadece kira sütununu karşılaştırın.')
      ],'Başlangıç ve aylık maliyeti ayrı okuyun.','Bir defalık ve tekrarlanan ödemeleri ayırın.')],true),
  lab('etkinlik-teslim','🏁','Parkur: etkinlik dosyası','Katılımcılara yönelik duyuruyu ve etkinlik programını hazırlayın.',[
    poster('Okuma Saati','Pazar 11.00','Dikey','Kitap','PDF'),
    pdf('Programı düzenleyin','Önce duyuru, sonra program. İç bütçeyi paylaşmayın. Her sayfa dik olsun.',[['İç bütçe'],['Program',270],['Duyuru']],['Duyuru','Program'],'İç bütçeyi çıkarın, programı sağa döndürün.')],true),
  delivery
],['Kurs kapanışı için Etkinlik klasörü oluşturun.','Bir duyuru ve 20 kişi için kişi başı 35 TL ikram maliyetini formülle hesaplayan tablo hazırlayın. İkisini klasöre kaydedin.','Klasörü açın, toplamın 700 TL olduğunu gösterin. Kişi sayısını 25 yapınca 875 TL olmalı.'],[
  ['Maliyet','B1 adet, C1 birim fiyat. Tutar nedir?','=B1*C1|=B1+C1|=B1/C1','Adet ile birim fiyat çarpılır.'],
  ['Teslim','Katılımcılara hangi belge gider?','Duyuru ve program|Taslak kopya ve iç bütçe|Ham çalışma dosyalarının tamamı','Yalnızca gerekli sayfaları paylaşın.'],
  ['Bütçe','Her ay tekrarlanan kalem hangisi?','Aylık kira|Depozito ödemesi|Taşınma nakliye bedeli','Kira düzenli ödenir; depozito ve nakliye tek seferliktir.'],
  ['Yoklama','Devamsızlık yalnız Y için sayılırken İ (izinli) neden dışarıda bırakılır?','İzinli günler devamsızlıktan sayılmaz|EĞERSAY yalnız bir harf okuyabilir|İzinli günler sonradan silinir','Koşula uygun işareti saymak doğru sonucu verir.'],
  ['Kargo','Teslim edildi görünen ama ulaşmayan pakette hangi iki numara ayrılır?','Mağaza sipariş numarası ve kargo takip numarası|Fatura tutarı ve kart son dört hanesi|Posta kodu ve telefon numarası','Her kurum kendi kayıt numarasıyla işlem yapar.'],
  ['Başvuru','İlan başvurusunda iki PDF gönderirken en kritik kontrol nedir?','İlan kodu, dosya adları ve eklerin eksiksizliği|E-posta metninin en az üç sayfa olması|Aynı dosyanın iki kez eklenmesi','Alıcı, konu, dosya adı ve ekler birlikte doğrulanır.']
]);

const plans={...plan16,...plan17,...plan18,...plan19,...plan20,...plan21,...plan22};
export const extraWeeks = [documents,team,office,design,ai,faults,finals].map(expandWeek).map(w=>({
  ...w,lessons:w.lessons.map(l=>plans[l.id]?.(l)??l)
}));

