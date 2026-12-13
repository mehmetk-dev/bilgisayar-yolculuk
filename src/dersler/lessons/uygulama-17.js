import {plan,write,wordEdit,saveAs,mail,calculate,values,cell,fold} from './uygulama-akisi.js';
import {cards,fill,settings,correction} from './meslek-atolyeleri.js';
import {task} from './atolye.js';
const timeIs=t=>v=>v.replace(':','.').replace(/^(\d)\./,'0$1.')===t;
// İki yolun da çalışması için önceki seçim her değiştiğinde ikinci soru yeniden kurulur.
function preview(path){
  return task(path+' kaydını deneyin',path==='Çevrimiçi'?'Bağlantı saati 18.00 olan bir çevrimiçi kayıt gönderin.':'Yüz yüze katılımı ve B salonunu seçerek kaydı deneyin.',
    'Deneme formu · Katılım türünü değiştirince eski yanıt temizlenmeli.',[],
    'İlk kutuda '+path+' seçin. İkinci kutu buna göre değişir.','Katılımcı yalnızca kendi yolundaki soruyu gördü.',root=>{
      root.innerHTML='<label>Katılım türü<select><option value="">Seçin…</option><option>Yüz yüze</option><option>Çevrimiçi</option></select></label><div></div>';
      const first=root.querySelector('select'),next=root.lastElementChild;
      first.onchange=()=>{next.innerHTML=!first.value?'':'<label>'+(first.value==='Yüz yüze'?'Salon<select><option value="">Seçin…</option><option>A</option><option>B</option>':'Bağlantı saati<select><option value="">Seçin…</option><option>17.00</option><option>18.00</option>')+'</select></label>';};
      return ()=>first.value!==path?'Katılım yolunu kontrol edin.':next.querySelector('select').value!==(path==='Yüz yüze'?'B':'18.00')?'İkinci yanıtı kontrol edin.':'';
    });
}
export const team={
 'anket-kur':plan(24,'Sabah ve öğle oturumlarına kayıt alacaksınız. Aynı kişinin iki grupta birden görünmesini önleyin.',
 'Bir daire tek tercih, kare kutular birden çok tercih içindir. Zorunlu soruyu boş bırakan kişi gönderememeli.',
 cards('En kısa formu kurun','Kişiyi kayıt koduyla tanıyın ve oturumunu öğrenin. Sadece iki alanı tutun.','Katılımcılara önceden kod verildi.',['Ev adresi','Kayıt kodu','İş yeri','Oturum'],[1,3],'Kim geliyor ve hangi gruba geliyor?','İhtiyaç dışı bilgi istemediniz.'),1,
 settings('Hatalı gönderimi taklit edin','Her iki denemede olması gereken davranışı ayarlayın.','Oturum zorunlu, seçim sayısı bir.',[['Boş yanıt','Kaydet|Uyar','Uyar'],['Sabah seçiliyken Öğle işaretlendi','İkisini tut|Yalnız Öğle','Yalnız Öğle']],'Tek seçimde son işaretlenen kalır.','Katılımcı kendi hatasını göndermeden düzeltebilir.'),2,
 calculate('Yanıtları Excel’de sayın','B2:B4 aralığında Sabah yazanları EĞERSAY ile sayın.','C2','=EĞERSAY(B2:B4;"Sabah")',2,'Yeni kayıt geldiğinde aralığı genişletin.',[['Kod','Oturum','Sabah sayısı'],['A01','Sabah'],['A02','Öğle'],['A03','Sabah']])),
 'anket-dallanma':plan(20,'Kayıt formunda çevrimiçi katılımcılara gereksiz yere salon soruluyor. İki katılım yolunu birbirinden ayırın.',
 'Dallanma, bir yanıtın sonraki bölümü belirlemesidir. Her yolu en az bir kez baştan sona deneyin.',1,preview('Yüz yüze'),2,preview('Çevrimiçi'),
 cards('Kayıtlardaki çelişkiler','Düzeltilmesi gereken iki kaydı bulun.','Her kayıtta bir katılım yolu ve yalnızca o yola ait ayrıntı olmalı.',['Yüz yüze · A','Çevrimiçi · Salon B','Çevrimiçi · 18.00','Yüz yüze · 17.00 bağlantısı'],[1,3],'Bir salon ve bir saat yanlış yolda.','Önizlemeden sonra kayıt çıktısına da bakın.')),
 'form-sinir':plan(17,'Kayıt sahibini unutanlar sisteme sıfır kişi yazıyor. Bazıları kayıt kodunun başındaki sıfırı kaybediyor.',
 'Adet üzerinde işlem yapılır. Kayıt kodu ise bir etikettir. 0017’yi 17 olarak saklamak iki karakter kaybettirir.',1,
 cards('Sınır testi','Formun reddetmesi gereken tüm girişleri işaretleyin.','Kişi sayısı 1–4 arasında tam sayı.',['0','1','2,5','4','5'],[0,2,4],'Sınırın hemen altını, üstünü ve kesirleri deneyin.','Uç değerler dâhil.'),
 write('Yol gösteren hata mesajı','Yanlış sayı giren kişiye alt sınırı, üst sınırı ve tam sayı koşulunu açıklayın.','Eski mesaj · Geçersiz giriş','Yeni mesaj',['1','4','tam sayı'],'Örneğin 1 ile 4 arasında tam sayı girin.','Hata iletisi nasıl düzeltileceğini söylemeli.'),2),
 'surum-gecmisi':plan(27,'Program saati değişti. Aynı gün katılımcı listesi silindi. İki ayrı soruna hangi sırayla müdahale edeceğinizi belirleyin.',
 'Yorum bir öneridir. Sürüm geri yüklemek ise başkalarının daha sonra yaptığı değişiklikleri de etkileyebilir.',1,
 wordEdit('Onaylanan düzeltmeyi uygulayın','Word’de yalnızca saati 14.30 yapın. Günü ve salonu koruyun.','Çarşamba 14.00, Salon B','Çarşamba 14.30, Salon B','14.00 içindeki son iki rakamı değiştirin.','Öneriyle asıl değişikliği ayrı yürüttünüz.'),2,
 cards('Geri yükleme sonrasını denetleyin','Son sürüme ayrıca taşınması gereken bilgileri seçin.','10.30 kopyasında 12 kayıt var. 10.45’te salon C oldu ve A13 kaydoldu. 11.00’de liste silindi.',['A13','Eski Salon B','Salon C','A01’i ikinci kez ekle'],[0,2],'Yedek alındıktan sonraki iki yeniliği arayın.','Geri yükleme sonrası son değişiklikleri birleştirin.'),
 mail('Ekibe haber verin','ekip@ornek.com','Liste güncellendi','Mesajda <b>13 kayıt</b>, <b>14.30</b> ve <b>Salon C</b> bilgilerini paylaşın.',['13 kayıt','14.30','salon c'])),
 'ortak-takvim':plan(23,'İki eğitmenle görüşmek için ortak boşluk arayın. Daha sonra salonun müsait olmadığı haberini alacaksınız.',
 'Takvimde bir toplantının bittiği dakikada diğeri başlayabilir. Hazırlık gerekiyorsa bu süreyi ayrıca ayırın.',1,2,
 fill('Salon çakışmasını giderin','İkinci ortak boşluğa geçin. Yine 15 dakika önce bildirim verin.','Salon 09.00–10.00 arasında dolu. İkinci ortak boşluk 11.00–11.30.',{Başlangıç:timeIs('11.00'),Bitiş:timeIs('11.30'),Hatırlatma:timeIs('10.45')},'11.00’dan çeyrek saat geri gidin.','Oda takvimini de denetlediniz.'),
 mail('Değişiklik duyurusu','ekip@ornek.com','Toplantı saati değişti','Eski saatin <b>09.00</b>, yenisinin <b>11.00</b> olduğunu ve <b>Salon A</b> bilgisini yazın.',['09.00','11.00','salon a'])),
 'ekip-pano':plan(21,'Baskı ekibi birbiriyle çelişen iki afiş aldı. Panoda sorumluyu, teslimi ve hangi dosyanın geçerli olduğunu belirtin.',
 'İyi bir görev kartında bir sorumlu, bir çıktı ve bir teslim zamanı bulunur. “Birisi bugün ilgilensin” görevi takip etmeye yetmez.',1,
 fill('Eksik kartı tamamlayın','Afiş taslağını teslim edecek kişiyi, son saati ve dosya adını girin.','Ece afis-v2.pdf dosyasını 13.30’da Can’a gönderecek.',{Sorumlu:'Ece',Saat:'13.30',Dosya:'afis-v2.pdf'},'Dosyayı gönderen sorumludur.','Teslim alan kişi ve sorumlu ayrıldı.'),2,
 correction('Yanlış teslimi durdurun','Güncel ad ve durumu yazın.','Sürüm v2. Örnek onay bekliyor.','afis-v1.pdf baskıya hazır','afis-v2.pdf onay bekliyor','Son durum onay bekliyor.','Onaydan önce baskıya gidilmedi.'),
 write('Devir notu','Can’a neyi, saat kaça kadar onaylayacağını yazın.','Dosya afis-v2.pdf · Onay son saati 15.00','Not',['Can','afis-v2.pdf','15.00','onay'],'Can, afis-v2.pdf için 15.00’e kadar onay bekliyorum.','Bir sonraki kişinin işi açık.')),
 'anket-kapat':plan(24,'Kontenjan dolduktan sonra bir katılımcı iptal etti. Sırayı bozmadan yerini yedekten doldurun.',
 'Yanıt sayısı ile dolu koltuk sayısı farklı olabilir. İptalleri kayıttan düşerken başvuru sırasını koruyun.',1,
 fill('Yedeği çağırın','İlk yedeği ve yeni kesin listeyi yazın. Kodları virgülle, boşluksuz ayırın.','İlk liste A01,A03,A04 · Yedekler A05,A06 · A03 ayrıldı.',{Çağrılacak:'A05','Yeni liste':v=>fold(v).replace(/\s+/g,'')==='a01,a04,a05'},'Diğer iki kişiyi koruyup A05’i sona ekleyin.','A06 hâlâ ilk yedek.'),2,
 values('Son listeyi kayda geçirin','Excel’de B2:B5 durumlarını sırasıyla Kesin, Kesin, Kesin, Yedek olarak doldurun.',{B2:'Kesin',B3:'Kesin',B4:'Kesin',B5:'Yedek'},'B sütununda ilk üç satır kesin.','İptal edilen kayıtlar aktif listede yok.',[['Kod','Durum'],['A01'],['A04'],['A05'],['A06']]),
 saveAs('Son-liste','sheet',c=>['kesin','kesin','kesin','yedek'].every((v,i)=>fold(cell(c,'B'+(i+2)).raw)===v))),
 'anket-parkur':plan(34,'Resim ve müzik atölyeleri aynı saatte yapılacak. İlk başvurulara göre salonları dağıtın ve geç gelen talepleri değerlendirin.',
 'Her kişi tek atölyeye katılır. Taşan grubu diğer salona dağıtmak, aynı anda iki etkinlik varsa çözüm olmaz.',1,
 cards('Hatalı yanıtları ayırın','Eksik veya çift tercihleri düzeltme listesine alın.','Kodların tamamı geçerli.',['R01 · Resim','R02 · Resim ve Müzik','R03 · Boş','R04 · Müzik'],[1,2],'Tam bir tercih arayın.','Geçersiz yanıtlar sayıya katılmadı.'),2,
 calculate('Resim kontenjanı','Kapasiteden kayıt sayısını çıkarın.','D2','=B2-C2',3,'B salonunda üç boş yer var.',[['Atölye','Kapasite','Kayıt','Boş'],['Resim',15,12],['Müzik',20,18]]),
 calculate('Müzik kontenjanı','Aynı hesabı müzik satırına uygulayın.','D3','=B3-C3',2,'A salonunda iki boş yer var.'),
 fill('Son dört başvuru','Dört kişi daha müzik istedi. Kaçı kesin, kaçı yedek olur?','Müzikte 20 yer, 18 kesin kayıt. Yeni talepler M19–M22.',{Kesin:'2',Yedek:'2','İlk yedek':'M21'},'M19 ve M20 salona sığar.','Tercihi değiştirmeden sıra korundu.'),
 mail('Koordinatöre bildirin','plan@ornek.com','Atölye planı','Mesajda <b>Resim B</b>, <b>Müzik A</b> ve <b>2 yedek</b> bilgilerini iletin.',['resim b','müzik a','2 yedek']))
};
