import {plan,action,pdfFile,findPdf,wordEdit,saveAs,mail,clean,fold} from './uygulama-akisi.js';
import {cards,order,fill,correction} from './meslek-atolyeleri.js';
import {pdf} from './atolye.js';
import {maxed,put} from './common.js';
const normNote=s=>fold(s).replace(/[,]+/g,' ').replace(/(\d{1,2}):(\d{2})/g,'$1.$2').replace(/\s+/g,' ').trim();
const form=pdfFile('Yükleme formu.pdf',['Başvuru sahibi Ece Can','Başvuru kodu AB-1080. Son gün 12 Mart.']);
const guide=pdfFile('Kurs rehberi.pdf',['Kapak','Önsöz','Tanıtım','Başvuru koşulları','Takvim','Ücretler','Ödeme','İtiraz','Ek A','Ek B','Ek C','İletişim']);
const draft=pdfFile('Davet taslağı.pdf',['18 Mayıs · Saat 15.00 · Salon B · Ücretsiz']);
const packet=pdfFile('Başvuru örneği.pdf',['Kapak · B-17','Form · İmza burada','Sertifika · Kurs tamamlandı']);
const nextPage=(setup,n,topic)=>action('Sayfa sayacını kullanın','PDF Okuyucu’da üstteki oklarla '+n+'. sayfaya gidin. '+topic,
  'Sayfa numarasının sağındaki oka basın.','Sayacı kontrol etmek eksik sayfayı fark ettirir.',e=>e.type==='pdf-page'&&e.n===n,setup);
const savePdf=(name,kind,text)=>action('İşaretli kopyayı saklayın','PDF Okuyucu’da Kaydet ile Belgeler içine <b>'+name+'.pdf</b> oluşturun. İşaretinizi koruyun.',
  'Kaydet düğmesi yeni bir kopya oluşturur.','Yeni dosyanın içinde işaret de var.',(e,c)=>{
    if(e.type!=='pdf-save')return false;
    if(e.folder!=='docs'||fold(e.name)!==fold(name+'.pdf')){c.warn('Belgeler içine '+name+'.pdf adıyla kaydedin.');return false;}
    const ok=c.d.fs.find('docs',e.name)?.content?.annots?.some(a=>a.t===kind&&(!text||normNote(a.text)===normNote(text))&&(kind!=='sign'||a.p===1));
    if(!ok)c.warn('Kaydetmeden önce istenen '+(kind==='sign'?'imzanın':'notun')+' belgede olduğundan emin olun.');
    return !!ok;
  });
export const documents={
 'tarama-profili':plan(22,'Üç yapraklık kayıt dosyasının arka yüzlerinde de imzalar var. Daha sonra bir fotoğrafı aile albümüne aktaracaksınız.',
 'Yaprak kâğıdın kendisidir. İki yüzünde de yazı olan iki yaprak tarandığında dört sayfa beklenir.',
 fill('Taramadan önce sayın','Üç yaprağın iki yüzü de dolu. Önizlemede yalnızca üç ön yüz görünüyor.','Dosya 1/3 · 2/3 · 3/3',{'Beklenen sayfa':'6','Eksik yüz':'3'},'Her yaprak için iki yüz sayın.','Altı yüzün üçünü yeniden taramak gerekiyor.'),
 1,
 cards('Önizlemedeki kusurlar','Yeniden taranması gerekenleri seçin.','İstenen çıktı altı okunaklı sayfa. Yön hatası yazılımla düzeltilebilir.',['1 · İmzanın yarısı kesilmiş','2 · Tam ama ters','3 · Yazı bulanık','4 · Tam ve net'],[0,2],'Kesilen alanı döndürmek geri getirmez.','Ters sayfayı döndürmek yeterli.'),
 action('Ters belgeyi düzeltin','PDF Okuyucu’da açılan belgeyi Döndür ile okunur hâle getirin.','Her tıklama sağa 90 derece döndürür.','Artık belge düz okunuyor.',e=>e.type==='pdf-rotate'&&e.fixed,pdfFile('Tarama.pdf',['Kurs katılım formu · İmza alanı'],180)),2),
 'sayfa-atolyesi':plan(24,'Kayıt masasından iki ayrı tarama geldi. Önce her belgenin sırasını düzeltin, sonra ortak dosyayı hazırlayın.',
 'Sayfaları taşırken başlığı izleyin. Sıra numaraları her taşımada değişir. Üçgen üst kenarı gösterir.',
 1,2,
 pdf('İki kaynağı birleştirin','Başvuru önce, ardından ekin iki sayfası, en son onay gelsin. Deneme taramasını çıkarın.',
 [['Ek 2',90],['Deneme'],['Onay',180],['Ek 1'],['Başvuru',270]],['Başvuru','Ek 1','Ek 2','Onay'],'Başvuruyu en üste taşıyın. Ek 2’yi üç kez sağa döndürün.'),
 nextPage(pdfFile('Birleşik dosya.pdf',['Başvuru','Ek 1','Ek 2','Onay · Evrak no 731']),4,'En sondaki evrak numarasına bakın.'),
 fill('Son sayfayı doğrulayın','Açtığınız son sayfadan evrak numarasını okuyun.','Önizlemenin arkasındaki PDF’ye görev çubuğundan dönebilirsiniz.',{'Evrak no':'731'},'Onay satırına bakın.','Son ekin de aktarıldığını doğruladınız.')),
 'tarama-kontrol':plan(23,'Telefonla çekilmiş formu başvuru sistemine yükleyeceksiniz. Sistem metni otomatik tanıdı ama okunmayan iki rakam var.',
 'OCR, görüntüdeki harfleri tahmin eder. Görüntü net olsa bile O ile 0 veya I ile 1 karışabilir.',
 findPdf(form,'Başvuru kodu',2),1,
 correction('Tarihi ve adı düzeltin','Kaynakla karşılaştırıp adı ve tarihi düzeltin.','Kaynak · Ece Can, 12 Mart','Ece Cam, I2 Mart','Ece Can, 12 Mart','Soyadın son harfi n. Tarih iki rakamlı.','Kod dışındaki alanları da gözden geçirin.'),
 2,fill('Eklerin toplam boyutu','İki dosya birlikte en fazla 2 MB olabilir. Hangisiyle ikinci dosyayı ekleyebilirsiniz? A veya B yazın.','Form 1,8 MB · A 0,3 MB · B 0,15 MB',{Ek:'B','Toplam (MB)':v=>v.replace('.',',')==='1,95'},'1,80 ile 0,15’i toplayın.','Tek dosya sınırıyla toplam sınırı ayrı kontrol edin.')),
 'pdf-aralik':plan(26,'On iki sayfalık kılavuzun tamamını basmak yerine başvuru bölümünü paylaşın.',
 '3–6 seçimi dört sayfa verir. Sayfa numaraları belgenin basılı alt bilgisinden farklıysa okuyucunun sayacını esas alın.',
 findPdf(guide,'Başvuru koşulları',4),1,
 action('Baskı aralığını deneyin','Yazdır penceresini açın. Yalnızca 4 ile 8 arasını, tek kopya ve çift taraflı yazdırın. Bu işlem benzetimdedir.','Ctrl + P → sayfa aralığı 4–8 → çift taraflı.','Beş sayfa için üç yaprak kullanılır.',(e,c)=>{
   if(e.type!=='pdf-print')return false;
   if(e.from===4&&e.to===8&&e.copies===1&&e.duplex)return true;
   c.warn('Sayfa aralığını 4–8, kopya sayısını 1 ve yönü çift taraflı seçin.');
   return false;
 },guide),
 2,
 pdf('Ayrı parçaları çıkarın','Kapak, ücretler ve iletişim kalsın. Sıra bu şekilde olsun.',[['Kapak'],['Önsöz'],['Ücretler'],['İç not'],['İletişim']],['Kapak','Ücretler','İletişim'],'Önsöz ve iç notu silin.'),
 fill('Kâğıt hesabı','Beş sayfalık bölümün üç kişiye ayrı ayrı çift yönlü basılması için gereken yaprak sayısını yazın.','Her kişinin kopyası yeni bir yapraktan başlar.',{Yaprak:'9'},'Bir kopyaya 3 yaprak gerekir.','Üçer yapraktan üç ayrı takım hazır.')),
 'pdf-notlar':plan(28,'Davetiyenin onaylı saati ve salonuyla taslaktakiler farklı. Belgeyi hazırlayana açıklamalı bir inceleme kopyası verin.',
 'Vurgu sorunun yerini gösterir. Düzeltme notu ise yerine ne yazılacağını söyler.',1,2,
 findPdf(draft,'15.00',1),
 action('Düzeltmeyi sayfaya ekleyin','Yazı ekle aracını seçin. Boş alana tıklayıp <b>14.00 Salon D</b> yazın.','Yazıyı başlığın üzerine getirmeyin.','Not asıl metni değiştirmeden eklendi.',(e,c)=>{
   if(e.type!=='pdf-annot')return false;
   if(e.kind==='text'&&normNote(e.text)==='14.00 salon d')return true;
   c.warn('Yazı ekle aracını seçip not olarak 14.00 Salon D yazın.');
   return false;
 },draft),
 savePdf('Davet-notlu','text','14.00 salon d'),
 cards('Hangi not açık kalacak?','Yeni sürümde henüz düzeltilmeyen alanı seçin.','Yeni belge · 18 Mayıs, 14.00, Salon B. Onaylı yer Salon D.',['Tarih','Saat','Salon'],[2],'Onaylı yerle karşılaştırın.','Yalnızca salon notu açık kalır.')),
 'evrak-dizin':plan(20,'Mart toplantısının tutanağı üç kez değişti. Arşive girecek sürümle ekini ayırın.',
 'Dosya adına yıl, ay ve günü büyükten küçüğe yazmak alfabetik sıralamayla tarih sırasını eşleştirir.',1,
 order('Arşivi eskiden yeniye dizin','Aynı gün içinde küçük sürüm önce gelir.','Gün ve ay iki basamaklıdır.',['2026-03-07_v02','2025-12-20_v01','2026-03-07_v01','2026-04-01_v01'],[1,2,0,3],'Önce yıl, sonra ay, gün ve sürüm.','İki mart kaydı art arda geldi.'),2,
 action('Arşiv klasörünü açın','Dosya Gezgini’nde Belgeler altında <b>Mart Tutanakları</b> klasörü oluşturun.','Belgeler → Yeni → Klasör. Adı yazıp Enter’a basın.','Artık belgeleri ayırabileceğiniz bir klasör var.',(_,c)=>c.d.fs.children('docs').some(n=>n.type==='folder'&&fold(n.name)==='mart tutanaklari'),c=>{const w=maxed(c,'explorer',{folder:'docs'});w.api?.go('docs');}),
 action('Tarih ve sürümle adlandırın','Belgeler’deki <b>Tarama-7.pdf</b> dosyasını <b>2026-03-07_tutanak_v02.pdf</b> olarak yeniden adlandırın.','Dosyaya sağ tıklayın. Yeniden adlandır ile uzantıyı koruyun.','Arşiv için tarih ve sürüm bilgisi hazır.',(e,c)=>{
   if(e.type!=='rename')return false;
   if(fold(e.name)==='2026-03-07_tutanak_v02.pdf')return true;
   c.warn('Dosya adını tam olarak 2026-03-07_tutanak_v02.pdf yapın.');
   return false;
 },c=>{put(c,'docs','Tarama-7.pdf','file',{html:'<p>Mart tutanağı</p>'});maxed(c,'explorer').api.go('docs');}),
 action('Tutanağı arşive kaldırın','Yeni adını verdiğiniz belgeyi Mart Tutanakları klasörüne taşıyın. Belgeler’de ikinci kopya kalmasın.','Dosyayı seçin, Ctrl + X ile kesin. Mart Tutanakları içine girip Ctrl + V ile yapıştırın.','Tutanak doğru adla doğru klasörde.',(_,c)=>{
  const fs=c.d.fs,folder=fs.find('docs','Mart Tutanakları'),name='2026-03-07_tutanak_v02.pdf';
  return folder&&fs.find(folder.id,name)&&!fs.find('docs',name);
 })),

 'evrak-gizle':plan(25,'İç kullanım için hazırlanan liste ilan panosuna çıkacak. Duyuruyu kişisel bilgilerden arındırın.',
 'Siyah bir dikdörtgen metni örtebilir. Aynı metin seçilip kopyalanabiliyorsa hâlâ dosyadadır.',1,2,
 wordEdit('Yayın metnini temizleyin','Word’de kişisel iki satırı silin. Kurs adı, saat ve danışma bilgisi aynı sırada kalsın.','Bilgisayar kursu\nTelefon 555 000\nSaat 10.00\nEv adresi Örnek Sokak\nDanışma masası','Bilgisayar kursu Saat 10.00 Danışma masası','Satırın tamamını seçip Delete ile silin.','Yayına açık üç bilgi kaldı.'),
 saveAs('Duyuru','pdf',c=>fold(c.d.find('word')?.api.info().text)==='bilgisayar kursu saat 10.00 danisma masasi'),
 cards('Ekleri son kez ayırın','Yalnızca panoda yayımlanabilecek ekleri seçin.','İç kullanım dosyaları gönderilmeyecek.',['Duyuru.pdf','Adresler.xlsx','Herkese açık ders takvimi.pdf','Öğrenci imza listesi'],[0,2],'Ders takvimi kişisel kayıt içermez.','Dosya kadar eklerin içeriği de önemlidir.')),
 'evrak-parkur':plan(35,'Başvuru B-17 için sisteme tek dosya yüklenecek. Önce talebi okuyun, sonra dosyayı düzenleyip ilgili birime ulaştırın.',
 'Teslim şartları · Kapak, imzalı form ve sertifika. Ortak belge kodu B-17. En fazla 2 MB.',
 cards('Kaynakları toplayın','Yalnızca bu başvuruya ait üç sayfayı seçin.','Aynı klasörde önceki başvuru da duruyor.',['B-17 kapak','B-71 form','B-17 sertifika','B-17 form','İç not'],[0,2,3],'Kodları rakam sırasına dikkat ederek okuyun.','Başka başvuruya ait form elendi.'),1,
 fill('Boyutu kontrol edin','Üç sayfanın toplamını ve kalan kapasiteyi MB cinsinden yazın.','Kapak 0,2 · Form 0,7 · Sertifika 0,8 · Sınır 2 MB',{Toplam:v=>v.replace('.',',')==='1,7',Kalan:v=>v.replace('.',',')==='0,3'},'İlk iki sayfa toplam 0,9 MB.','Dosya sınırın altında.'),
 findPdf(packet,'İmza',2),
 action('Formu imzalayın','Benzetimde İmza aracını kullanıp formun ikinci sayfasına örnek imza ekleyin. Gerçek imza kullanmayın.','İkinci sayfayı açın, İmza’yı seçip boş alana tıklayın.','İmza doğru sayfaya eklendi.',(e,c)=>{
   if(e.type!=='pdf-annot')return false;
   if(e.kind==='sign'&&e.page===2)return true;
   c.warn('İkinci sayfaya gidip İmza aracıyla tıklayın.');
   return false;
 },packet),
 savePdf('B-17','sign'),
 mail('Başvuruyu iletin','kayit@ornek.com','B-17 başvuru','Mesajda dosyanın <b>3 sayfa</b> olduğunu ve <b>sertifika</b> içerdiğini belirtin.',['3 sayfa','sertifika'],'B-17.pdf'))
};
