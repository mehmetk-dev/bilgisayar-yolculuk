import {plan,action,write,pdfFile,findPdf,wordEdit,saveAs,mail,fold} from './uygulama-akisi.js';
import {cards,settings} from './meslek-atolyeleri.js';
import {task} from './atolye.js';
import {maxed,put} from './common.js';
const normSep=s=>fold(s).replace(/(\d{1,2}):(\d{2})/g,'$1.$2').replace(/\s*[·\-–,|]+\s*/g,' ').replace(/[.!]+$/,'').trim();
function tryDevice(screen){
 const labels=screen?['Görüntü modu','Projektöre gönder']:['Ses çıkışı','Tarayıcı sesi'];
 const options=screen?[['Yansıt','Genişlet'],['Notlar','Slayt']]:[['Ekran','Kulaklık'],['Sessiz','Açık']];
 return task(screen?'İzleyici ekranını sınayın':'Ses yolunu sınayın',screen?'Notlar bilgisayarınızda kalsın. Projektörde yalnız slayt görünsün.':'Tarayıcıdan gelen sinyali kulaklığa yönlendirin. Bu denemede ses yerine gösterge çalışır.','Ayarı değiştirip Dene’ye basın. Her değişiklikten sonra yeniden sınayın.',[],'İki ayarı da kontrol edin.','Ayarı değiştirdikten sonra sonucu gözlediniz.',root=>{
  root.innerHTML=labels.map((l,i)=>'<label>'+l+'<select>'+options[i].map(x=>'<option>'+x+'</option>').join('')+'</select></label>').join('')+'<button type="button">Dene</button><p role="status"></p>';
  const [a,b]=root.querySelectorAll('select'),out=root.lastChild;
  root.onchange=()=>out.textContent='';
  root.querySelector('button').onclick=()=>{
   out.textContent=screen?'Bilgisayar · Notlar | Projektör · '+(a.selectedIndex?b.value:'Notlar da görünüyor'):'Ekran · '+(!a.selectedIndex&&b.selectedIndex?'▰▰▰':'—')+' | Kulaklık · '+(a.selectedIndex&&b.selectedIndex?'▰▰▰':'—');
  };
  return ()=>!out.textContent?'Önce Dene’ye basın.':a.selectedIndex&&b.selectedIndex?'':'Sonuç hedefle uyuşmuyor. Diğer ayarı da deneyin.';
 });
}
const photo=()=>action('Fotoğrafı düzenleyiciyle açın','Belgeler içinde Deneme.jpg dosyasına sağ tıklayıp Birlikte aç menüsünden Paint’i seçin.','Çift tıklamak varsayılan uygulamayı açar.','Uzantı değişmeden farklı bir program açıldı.',e=>e.type==='ex-openwith'&&e.name==='Deneme.jpg'&&e.app==='paint',c=>{
 put(c,'docs','Deneme.jpg','file',{emoji:'🌅',bg:['#ffda73','#873342']});
 maxed(c,'explorer').api.go('docs');
});
export const faults={
'varsayilan-program':plan(17,'Muhasebe PDF dosyalarını hep okuyucuda açmak istiyor. Bir fotoğraf ise yalnızca bugün düzenlenecek.','Birlikte Aç menüsüyle dosyanın türünü değiştirmeden farklı bir program deneyebilirsiniz.',1,2,photo(),
 cards('Sonucu yorumlayın','Bir kez Paint kullandınız. Çift tıklayınca Fotoğraflar açılıyor. Doğru iki açıklamayı seçin.','Deneme.jpg',['Uzantı hâlâ jpg','Fotoğraf kayboldu','Varsayılan değişmedi','Paint kaldırıldı'],[0,2],'Tek seferlik açmayı düşünün.','Sonraki açılışın değişmemesi beklenen sonuçtur.')),
'dosya-kilitli':plan(22,'Bir toplantı tutanağını Ece düzenliyor. Notlarınızı ayrı tutup sonra birleştirmek istiyorsunuz.','Kilitli belgenin üzerine yazmayın. Yeni kopyayı ayrı adla saklayın.',1,
 wordEdit('Kendi notunuzu hazırlayın','Tutanak taslağında boş bırakılan yeri “Cuma” ile tamamlayın.','Tutanak · Son kontrol ___','Tutanak · Son kontrol Cuma','Üç alt çizgiyi değiştirin.','Paylaşılacak öneri hazır.'),
 saveAs('Tutanak-notlar'),
 mail('Öneriyi iletin','ece@ornek.com','Tutanak önerisi','Cuma günü son kontrol önerdiğinizi belirtin.',['cuma','son kontrol'],'Tutanak-notlar.docx'),2),
'ses-aygit':plan(15,'Karşı taraf sizi duyuyor, siz videoyu duymuyorsunuz. Sorunun nerede başladığını daraltın.','Önce sorunun tek uygulamada mı tüm bilgisayarda mı olduğunu sınayın.',1,2,tryDevice(false),
 settings('Ters yönde arıza','Şimdi video duyuluyor ama sizin sesiniz gitmiyor.','Mikrofon göstergesi konuşurken hareket etmiyor.',[['İncelenecek yol','Çıkış|Giriş','Giriş'],['İlk kontrol','Mikrofon sessizde mi?|Ekran çözünürlüğü','Mikrofon sessizde mi?']],'Karşıya giden ses mikrofondan başlar.','Ses girişini çıkıştan ayrı sınadınız.')),
'ikinci-ekran':plan(12,'Kendi ekranınızda anlatım notları var. Sınıfın yalnızca slaydı görmesini sağlayın.','Sunumu başlatmadan önce izleyici ekranına da bakın.',1,tryDevice(true),2),
'arsiv-sorun':plan(18,'Bir kurs paketi yarım indirilmiş. Dosya adlarını inceleyin, ardından tamamlanan örnek paketi açın.','Uzantıyı değiştirmek eksik veriyi tamamlamaz.',1,2,
 action('Paketi ayıklayın','Belgeler’de Kurs.zip dosyasına sağ tıklayın. Tümünü ayıkla ile iki belgeyi çıkarın.','Ayıkla düğmesiyle işlemi onaylayın.','Arşiv ve açılan klasör ayrı nesnelerdir.',e=>e.type==='zip-extract'&&e.name==='Kurs.zip'&&e.count===2,c=>{
  if(!c.d.fs.find('docs','Kurs.zip'))c.d.fs.compress(['Ders','Takvim'].map(n=>put(c,'desktop',n+'.txt','file','Kurs · '+n).id),'docs','Kurs.zip');
  maxed(c,'explorer').api.go('docs');
 }),
 action('Çıkan dosyayı doğrulayın','Belgeler → Kurs klasöründeki Takvim.txt dosyasını çift tıklayarak açın. Masaüstündeki kaynak kopyayı kullanmayın.','Dosya Gezgini’nde fermuarsız klasörü seçin.','Çıkarılan dosyayı açarak işlemi doğruladınız.',(e,c)=>e.type==='ex-open'&&e.name==='Takvim.txt'&&c.d.fs.get(e.id)?.parent===c.d.fs.find('docs','Kurs')?.id)),
'esitleme-sorun':plan(20,'İki bilgisayarda farklı kayıtlar yapılmış. Birleştirmeden önce hangi bilginin nerede olduğunu bulun.','Değiştirme zamanı tek başına hangi kopyanın eksiksiz olduğunu göstermez.',1,2,
 wordEdit('Birleştirilmiş sürümü yazın','İlk satırdaki saat ve ikinci satırdaki sorumlu korunsun. Tek satırda “Salon 3 · 14.00 · Sorumlu Deniz” oluşturun.','Salon 3 · 14.00\nSalon 3 · Sorumlu Deniz',v=>normSep(v)==='salon 3 14.00 sorumlu deniz','Yinelenen salonu kaldırın.','Üç bilgi birlikte korundu.'),
 saveAs('Toplantı birleşik'),
 mail('Yeni kopyayı duyurun','ekip@ornek.com','Birleşik not','Salon 3, 14.00 ve Deniz bilgilerini yazın.',['salon 3','14.00','deniz'],'Toplantı birleşik.docx')),
'destek-bildir':plan(16,'Destek ekibi sorunu sizin bilgisayarınızı görmeden tekrar edebilmeli.','İşi, hata metnini ve daha önce denediğiniz çözümü kaydedin.',1,2,
 write('Denemeyi kaydedin','Aynı PDF iki konumda denendi. İki farklı sonucu belirtin.','Belgeler · Başarılı / Ortak · Yazma izni yok','Deneme kaydı',['belgeler','başarılı','ortak','yazma izni yok'],'Konumları sonuçlarıyla eşleştirin.','Sorun yalnızca ortak klasörde oluşuyor.'),
 mail('Kayıt açın','destek@ornek.com','PDF kaydı','Sunu 2.0 ile PDF oluştururken Ortak klasörde “yazma izni yok” hatası aldığınızı, Belgeler’de başarılı olduğunu yazın.',['sunu 2.0','pdf','ortak','yazma izni yok','belgeler','başarılı'])),
'destek-parkur':plan(27,'Bir sınıfta bağlantı, görsel ve projektör sorunları bildirildi. Her birini ayrı sınayın.','Kayıt ancak kullanıcı aynı işi yeniden deneyip sonucu gördüğünde kapanır.',1,
 findPdf(pdfFile('Ekip.pdf',['Ekip klasörü · Erişim başarılı','Toplantı kodu T-402']),'T-402',2),2,photo(),tryDevice(true),
 mail('Kapanış raporu','destek@ornek.com','T-402 kontrolü','İş hesabı ile belgeye erişimi, Paint denemesini ve projektörde yalnız slayt göründüğünü yazın.',['iş hesab','paint','projektör','slayt']))
};
