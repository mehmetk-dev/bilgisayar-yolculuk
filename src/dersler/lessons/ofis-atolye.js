import {lab,task,select} from './atolye.js';
import {cards,order,correction,fill,settings} from './meslek-atolyeleri.js';

import {desktopReady, maxed} from './common.js';

const workshop=(prefix,icon,app,sample)=>(id,title,desc,...steps)=>({
  ...lab(prefix+id,icon,title,desc,steps),
  setup(c){ if (c.d?.setPower) desktopReady(c); c.d?.closeAll?.(); maxed(c,app,sample(id)); }
});
const xl=workshop('xl-atolye-','📊','sheet',sheetSample), doc=workshop('doc-atolye-','📄','word',wordSample), ppt=workshop('ppt-atolye-','📽️','slides',slideSample);
function preview(title,goal,source,options,draw,hint) {
  return task(title,goal,source,options.map(([label,choices,answer])=>
    select(label,choices,answer,label+' seçimini değiştirip önizlemeyi inceleyin.')),hint,'Önizleme hedefe uyuyor.',(root,inputs,form)=>{
    root.className='ofis-preview';
    root.setAttribute('aria-live','polite');
    // Yalnızca dersin sabit seçeneklerini önizlemeye aktar.
    const render=()=>{root.innerHTML=draw(...inputs.map((x,i)=>options[i][1].split('|')[x.selectedIndex-1]||''));};
    form.addEventListener('change',render);
    render();
  });
}
const grid=(headers,rows)=>'<table><thead><tr><th>'+headers.join('</th><th>')+'</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+r.join('</td><td>')+'</td></tr>').join('')+'</tbody></table>';
const sales=[['Ada','Batı',90],['Can','Doğu',60],['Ece','Batı',120],['Ali','Doğu',80]];
const salesHead=['Ad','Bölge','Satış'];
const chart=(values,line=false)=>'<svg viewBox="0 0 300 110" width="100%" aria-label="Satış grafiği">'+(line?'<polyline stroke="#087269" stroke-width="3" fill="none" points="'+values.map((v,i)=>(40+i*70)+','+(96-v/1.5)).join(' ')+'"/>':'')+values.map((v,i)=>'<rect x="'+(24+i*70)+'" y="'+(96-v/1.5)+'" width="32" height="'+(line?3:v/1.5)+'" fill="#087269"/><text x="'+(40+i*70)+'" y="109" text-anchor="middle" font-size="12">'+v+'</text>').join('')+'</svg>';
export const excelLabs=[
 xl('deger','Yalnızca değerleri yapıştırma','Tarife değişince eski teklifin sabit kalmasını sağlayın.',
  preview('Fiyatı arşivleyin','Birim fiyatı 60 yapın. Eski teklif 100 TL olarak kalsın.','İki ürün × 50 TL. Eski toplamı önce arşive kopyalayın.',[
    ['Yapıştır','Formüller|Değerler','Değerler'],['Yeni fiyat','40|50|60','60']],
    (a,b)=>grid(['Adet','Fiyat','Güncel','Arşiv'],[[2,b||50,2*(b||50),a==='Değerler'?100:a?2*(b||50):'—']]),'Formül yeniden hesaplanır. Değerler o andaki sonucu saklar.'),
  order('Yeni bir kopya','Listeyi bozmadan sabit sonuçları başka bir sayfaya aktarın.','Kaynak D2:D8 · Arşiv A2',['Özel Yapıştır → Değerler','Arşiv A2’yi seç','D2:D8’i seç','Kopyala'],[2,3,1,0],'Önce kaynağı kopyalayın.','Arşiv artık bağımsız.')),
 xl('tekrar','Yinelenen kayıtları kaldırma','Aynı isimli farklı kişilerin kayıtlarını koruyun.',
  preview('Kayıt numarasıyla ayırın','Her numara bir kez kalsın.','Kopya satırlardan ilkini koruyun.',[['Benzersiz alan','Ad|No','No']],a=>{
    const rows=[[11,'Ada'],[12,'Ada'],[11,'Ada'],[13,'Can']];
    const k=a==='Ad'?1:0;
    return grid(['No','Ad'],rows.filter((r,i)=>!a||rows.findIndex(x=>x[k]===r[k])===i));
  },'İsimler aynı olabilir.'),
  cards('Kopya satırlar','İlk kayıtları tutarak silinecek satırları seçin.','Anahtar sipariş numarasıdır.',['1 · S8','2 · S9','3 · S8','4 · S7','5 · S9'],[2,4],'Her numaranın ilk geçtiği satırı tutun.','Üç sipariş kaldı.')),
 xl('ayir','Metni sütunlara dönüştürme','İsim listesini ayırırken bitişik sütunları koruyun.',
  preview('Ad ve soyadı ayırın','Soyadını ayrı sütuna çıkarın, telefonları koruyun.','A sütununda Kaya,Deniz ve Can,Ece var. B sütunu dolu.',[
    ['Ayırıcı','Boşluk|Virgül','Virgül'],['Hedef','A1|C1','C1']],
    (a,b)=>grid(['A','B','C','D'],['Kaya,Deniz','Can,Ece'].map((v,i)=>{
      const row=[v,'5550'+i,'',''];if(b)row.splice(b==='A1'?0:2,2,...v.split(a==='Virgül'?',':' '));return row;
    })),'Boş iki sütunla başlayın.'),
  fill('Yeni liste','Noktalı virgülle ayrılmış kaydın üç alanını yazın.','A17;Ayşe Nur;Yılmaz',{Kod:'A17',Ad:'Ayşe Nur',Soyad:'Yılmaz'},'İki isim aynı alanda kalmalı.','Ayırıcı boşluk değildi.')),
 xl('tablo','Ctrl + T ile tablo oluşturma','Başlık satırını koruyup yeni satırı tabloya katın.',
  preview('Aralığı biçimlendirin','Tüm satışları seçip Ctrl + T penceresinde ilk satırı başlık olarak kullanın.','A1:C5 · İlk satır alan adları',[
    ['Aralık','A1:C4|A1:C5','A1:C5'],['Tablom üstbilgi içeriyor','Evet|Hayır','Evet']],
    (a,b)=>grid((b==='Hayır'?['Sütun1','Sütun2','Sütun3']:salesHead).map(x=>x+' ▾'),[...(b==='Hayır'?[salesHead]:[]),...sales.slice(0,a==='A1:C4'?3:4)]),'Son kayıt beşinci satırda.'),
  fill('Tabloyu büyütün','Tablonun hemen altına bir kişi daha eklenince yeni aralığı ve veri satırı sayısını bulun.','Başlangıç A1:C5 · Bir başlık satırı',{Aralık:'A1:C6','Kayıt sayısı':'5'},'Başlığı kayıt saymayın.','Yeni satır aralığa katıldı.')),
 xl('sirala','İki düzeyli sıralama','Aynı bölgedeki satışları büyükten küçüğe sıralayın.',
  preview('Bölge ve satış','Önce bölge A’dan Z’ye, her bölgede en yüksek satış ilk sırada olsun.','Satırları bütün olarak taşıyın.',[
    ['Öncelik','Satış|Bölge','Bölge'],['Satış sırası','Artan|Azalan','Azalan']],
    (a,b)=>grid(salesHead,[...sales].sort((x,y)=>(a==='Bölge'?x[1].localeCompare(y[1],'tr'):0)||(b==='Azalan'?-1:1)*(x[2]-y[2]))),'Düzey ekleyip Satış alanını ikinci sıraya alın.'),
  order('Sıralamayı uygulayın','Aynı kuralla yeni listeyi sıralayın.','Bölge artan, tutar azalan',['Doğu 50','Batı 60','Doğu 95','Batı 45'],[1,3,2,0],'Batı grubuyla başlayın.','İki grubun da lideri üstte.')),
 xl('filtre','Gelişmiş filtrede VE ve YADA','İki koşula uyan satırları bulun.',
  preview('Ölçüt aralığı','Yalnız Batı bölgesindeki 100 ve üzeri satışlar kalsın.','Aynı satırdaki ölçütler birlikte, farklı satırlardakiler alternatif olarak aranır.',[
    ['Bölge','Doğu|Batı','Batı'],['Tutar ≥ 100 ölçütü','Alt satır|Aynı satır','Aynı satır']],
    (a,b)=>grid(salesHead,sales.filter(r=>!a||(b==='Aynı satır'?r[1]===a&&r[2]>=100:r[1]===a||r[2]>=100))),'İki koşulu da sağlayan tek satış var.'),
  cards('Alternatif ölçüt','Doğu bölgesini veya 100 ve üstünü seçin.','İki farklı ölçüt satırı',sales.map(x=>x.join(' · ')),[1,2,3],'Doğu’daki iki kaydı da alın.','Alternatif koşullar üç satış getirdi.')),
 xl('sinir','Veri doğrulama ile puan sınırı','Sadece 0–100 arasındaki tam sayıları kabul edin.',
  preview('Girişi sınırlayın','Ondalıklı ve aralık dışındaki puanları engelleyin.','Veri → Veri Doğrulama → Arasında',[
    ['İzin verilen','Ondalık|Tam sayı','Tam sayı'],['Alt ve üst sınır','1–100|0–100|0–110','0–100']],
    (a,b)=>grid(['Deneme','Sonuç'],[0,55.5,100,101].map(n=>[String(n).replace('.',','),(a==='Tam sayı'&&!Number.isInteger(n))||n<(b==='1–100'?1:0)||n>(b==='0–110'?110:100)?'Dur':'Kabul'])),'Sıfır ve yüz dâhil.'),
  cards('Sınırları sınayın','Reddedilecek girişleri seçin.','Tam sayı · 1 ile 12 arası',['0','1','3,5','12','13'],[0,2,4],'Alt ve üst sınır kabul edilir.','Hatalı girişleri ayırt ettiniz.')),
 xl('cizgi','Çizgi grafiğiyle aylık değişim','Satış eğilimini zaman sırasına göre gösterin.',
  preview('Zaman ekseni','Ocaktan nisana değişimi çizgiyle gösterin.','Ocak 50 · Şubat 90 · Mart 65 · Nisan 120',[
    ['Tür','Sütun|Çizgi','Çizgi'],['Sıra','Tutar|Ay','Ay']],
    (a,b)=>chart(b==='Tutar'?[50,65,90,120]:[50,90,65,120],a==='Çizgi'),'Ayları satışa göre sıralamayın.'),
  fill('Düşüşü ölçün','Bir önceki aya göre düşüş olan ayı ve kayıp miktarını yazın.','Ocak 50 · Şubat 90 · Mart 65 · Nisan 120',{Ay:'Mart',Kayıp:'25'},'Şubat ile martı karşılaştırın.','Düşüş 25 birim.')),
 xl('ozet','Özet tablo ve yıllık kâr paneli','Bölgelere göre yıllık kârı özetleyip göstergeleri hesaplayın.',
  preview('Özet tabloyu kurun','Satırlarda bölge, değerlerde kâr toplamı olsun.','Batı 40 ve 60 · Doğu 50 ve 20 bin TL kâr',[
    ['Satırlar','Bölge|Dönem','Bölge'],['Kâr','Say|Toplam|Ortalama','Toplam']],
    (a,b)=>{const byRegion=a==='Bölge',values=byRegion?[100,70]:[90,80];
      const data=values.map(v=>b==='Say'?2:b==='Ortalama'?v/2:v);
      return grid([a||'Alan',b||'Değer'],(byRegion?['Batı','Doğu']:['İlk yarı','İkinci yarı']).map((x,i)=>[x,data[i]]))+chart(data);},'Say işlemi tutarı değil kayıt adedini verir.'),
  fill('Yönetim paneli','Yıllık kârı, lider bölgeyi ve hedefi aşan kısmı girin.','Bin TL · Batı 100 · Doğu 70 · Hedef 150',{'Toplam kâr':'170',Lider:'Batı','Hedef üstü':'20'},'İki toplamı birleştirip 150 çıkarın.','Yıllık kâr 170 bin TL.'))
];

const page=(body,wide=false)=>'<div class="ofis-paper'+(wide?' wide':'')+'">'+body+'</div>';
export const wordLabs=[
 doc('yapistir','İnternetten gelen biçimi temizleme','Renkli ve farklı boyuttaki yazıyı belgenin biçimine uydurun.',
  preview('Duyuruyu yapıştırın','Kaynağın kırmızı rengini kaldırın ve belgeyle aynı boyutta yazın.','Hedef belge 12 punto, siyah metin.',[
    ['Yapıştırma','Kaynak biçimini koru|Yalnızca metin','Yalnızca metin'],['Boyut','18|12','12']],
    (a,b)=>page('Kurs duyurusu<p style="color:'+(a==='Yalnızca metin'?'inherit':'#b21b28')+';font-size:'+(b||18)+'pt">Salı günü kayıt var.</p>'),'Yapıştırma seçeneklerinde A simgesini kullanın.'),
  correction('Kopyalama artıklarını silin','Menü ve reklamı kaldırıp yalnızca duyuruyu bırakın.','İlk ve son bölümler siteye ait.','Ana sayfa | Kayıtlar cuma başlıyor. | Reklam','Kayıtlar cuma başlıyor.','Dikey çizgileri de silin.','Temiz bir paragraf kaldı.')),
 doc('paragraf','¶ ile boş sayfanın nedenini bulma','Görünmeyen işaretleri açıp gereksiz son sayfayı kaldırın.',
  preview('Son sayfayı temizleyin','İşaretleri açın. İkinci sayfayı oluşturan kesmeyi kaldırın.','Giriş → ¶ · Ctrl + Shift + 8',[
    ['İşaretler','Gizle|Göster','Göster'],['Silinecek öğe','Başlık|Sayfa sonu|Hiçbiri','Sayfa sonu']],
    (a,b)=>page((b==='Başlık'?'':'Toplantı')+(a==='Göster'?' ¶':'')+(a==='Göster'&&b!=='Sayfa sonu'?'<hr>Sayfa sonu':''))+(b==='Sayfa sonu'?'':page(a==='Göster'?'¶':'')),'İçeriği değil, iki sayfa arasındaki kesmeyi seçin.'),
  cards('Fazla paragraflar','Başlık ve iki metin satırını tutun. Sadece boş paragrafları seçin.','¶ bir paragrafın bitişidir.',['Başlık ¶','¶','İlk gün ¶','¶','Son gün ¶'],[1,3],'Tek başına görünen işaretleri seçin.','Fazla boşluklar kaldırıldı.')),
 doc('liste','Çok düzeyli madde numaraları','Ana madde ve alt madde ilişkisini kurun.',
  preview('Yönetmelik düzeni','İzinler 1, Yıllık izin 1.1 ve Mesai 2 olsun.','Giriş → Çok Düzeyli Liste',[
    ['Liste','Madde işareti|1 / 1.1','1 / 1.1'],['Yıllık izin','Ana düzey|Alt düzey','Alt düzey']],
    (a,b)=>{const sub=b==='Alt düzey',num=a==='1 / 1.1';return page((num?'1':'•')+' İzinler<div style="margin-left:'+(sub?2:0)+'em">'+(num?sub?'1.1':'2':'•')+' Yıllık izin</div>'+(num?sub?'2':'3':'•')+' Mesai');},'Alt düzey için liste içinde Tab, üst düzey için Shift + Tab kullanın.'),
  fill('Sıradaki numara','İkinci alt başlığı ve sonraki ana başlığı numaralandırın.','3 Eğitim · 3.1 Bilgisayar',{Robotik:'3.2',Ulaşım:'4'},'Ulaşım yeni ana başlık.','Yeni başlık ana düzeyden devam etti.')),
 doc('bolum','Bölüm sonuyla yatay ve dikey sayfalar','Üç sayfalık raporda sadece ortadaki tabloyu yatay yapın.',
  preview('Tabloyu ayırın','Tablonun iki yanına bölüm sonu ekleyin. Yatay yönü yalnız bu bölüme uygulayın.','Düzen → Kesmeler → Sonraki Sayfa',[
    ['Kesme','Sayfa sonu|Bölüm sonu','Bölüm sonu'],['Yatay yön','Tüm belge|Bu bölüm','Bu bölüm']],
    (a,b)=>[1,2,3].map(i=>page(i===2?'Geniş tablo':'Metin '+i,!!b&&(i===2||a!=='Bölüm sonu'||b==='Tüm belge'))).join(''),'Sayfa sonu tek başına yönü ayırmaz.'),
  order('Raporu hazırlayın','Önce iki sınırı yerleştirin, ardından tablo yönünü ayarlayın.','İmleç raporun başında.',['Tablonun içine tıkla','Tablodan önce bölüm sonu','Bu bölümü yatay yap','Tablodan sonra bölüm sonu'],[1,3,0,2],'Baştan sona doğru ilerleyin.','Son sayfa dikey kaldı.')),
 doc('kapak','Kapaktan sonra 1 ile numaralandırma','İkinci bölümün alt bilgisini bağımsız yapın.',
  preview('Kapak numarasız kalsın','Kapağın ardından bölüm sonu var. İçeriği 1’den başlatın.','Alt Bilgi → Öncekine Bağla · Sayfa Numaralarını Biçimlendir',[
    ['Öncekine bağla','Açık|Kapalı','Kapalı'],['Başlangıç','Devam et|1','1']],
    (a,b)=>page('Kapak<hr>'+(a==='Kapalı'?'—':'1'))+page('İçerik<hr>'+(b==='1'?1:2)),'Önce bağlantıyı kapatın, sonra numarayı ikinci bölüme ekleyin.'),
  fill('İçindekileri kontrol edin','Bir kapak var ve içerik 1’den başlıyor. Basılı numaraları yazın.','Fiziksel sayfa 3 ve 6',{'3. sayfa':'2','6. sayfa':'5'},'Kapak sayılmıyor.','Numaralar içerikle eşleşti.')),
 doc('satir','Uzun tabloda başlık satırlarını yineleme','İkinci sayfada da sütun adlarını görünür tutun.',
  preview('Devam sayfası','Sadece ilk satırı her sayfada yineleyin.','Tablo Düzeni → Üst Bilgi Satırlarını Yinele',[
    ['Seçim','İlk iki satır|İlk satır','İlk satır'],['Yinele','Hayır|Evet','Evet']],
    (a,b)=>page('Sayfa 2'+grid(b==='Evet'?['Ürün','Adet']:['',''],[...(a==='İlk iki satır'&&b==='Evet'?[['Kalem',2]]:[]),['Silgi',7]]),true),'İlk ürün veri satırıdır.'),
  cards('İki satırlık başlık','Gruplu başlığın iki satırını birlikte seçin.','İlk kayıt Ada.',['Yıllık sonuçlar','Ad / Puan','Ada / 90','Ece / 85'],[0,1],'İlk kişiyi seçmeyin.','Başlıklar birlikte yinelenebilir.')),
 doc('karsilastir','İki belge sürümünü karşılaştırma','Eski ve yeni sürüm arasındaki anlamlı değişiklikleri ayırın.',
  cards('Değişen alanlar','Gözden Geçir → Karşılaştır sonucunda değişmiş alanları seçin.','Eski · Salı, 13.00, A salonu, 20 kişi<br>Yeni · Salı, 15.00, B salonu, 20 kişi',['Gün','Saat','Salon','Kapasite'],[1,2],'Gün ve kapasite aynı kaldı.','İki değişiklik var.'),
  correction('Onaylı metin','Yalnız saat değişikliğini kabul edin.','Salon değişikliği reddedildi. Yeni saat 15.00.','Salı 13.00 A salonu 20 kişi','Salı 15.00 A salonu 20 kişi','A salonunu koruyun.','Onaylanan sürüm hazır.')),
 doc('sozlesme','Örnek hizmet sözleşmesi düzenleme','Bir şablonu verilen iş bilgileriyle tamamlayın.',
  correction('Şablon alanları','Köşeli alanları değiştirin, diğer sözcükleri koruyun.','Mavi Atölye · 12 Mayıs · 3 oturum','[Kurum] için [tarih] günü [sayı] oturum planlandı.','Mavi Atölye için 12 Mayıs günü 3 oturum planlandı.','Tarihe yıl eklemeyin.','Şablon alanları doldu.'),
  fill('Teslim çizelgesi','Belgedeki toplam tutarı ve son teslim gününü yazın.','3 oturum × 800 TL · Teslim 14 Mayıs',{'Toplam (TL)':'2400','Teslim tarihi':'14 Mayıs'},'Oturum sayısıyla birim tutarı çarpın.','Çizelge metinle tutarlı.')),
 doc('form','Doldurulabilir personel formu','Serbest metin ve sınırlı seçenek için uygun içerik denetimlerini kullanın.',
  preview('Form tasarımı','Ad yazılabilsin. Birim yalnızca listeden seçilsin.','Geliştirici → Denetimler',[
    ['Ad alanı','Onay kutusu|Düz metin','Düz metin'],['Birim','Açılır liste|Düz metin','Açılır liste']],
    (a,b)=>page('Ad '+(a==='Düz metin'?'[________]':'☐')+'<hr>Birim '+(b==='Açılır liste'?'[Eğitim ▾]':'[________]')),'Sabit seçenekler için açılır liste kullanın.'),
  task('Deneme kaydı','Örnek çalışanı kaydedin.','Ece Tan · Eğitim · Kart teslim edildi',[
    {label:'Ad',answer:'Ece Tan',error:'Örnek adı girin.'},select('Birim','Satış|Eğitim','Eğitim','Birimi kontrol edin.'),select('Kart teslimi','Evet|Hayır','Evet','Kartı kontrol edin.')],'Gerçek çalışan bilgisi kullanmayın.','Form tamamlandı.')),
 doc('antet','Antetli yazı ve yeniden kullanılabilir şablon','Kurum bilgisini her sayfada gösterip boş şablonu saklayın.',
  preview('Kurumsal başlık','Kurum adı iki sayfada da görünsün. Şablon biçiminde saklayın.','Çınar Kurs Merkezi',[
    ['Kurum adı','Gövde|Üst bilgi','Üst bilgi'],['Biçim','DOCX|DOTX','DOTX']],
    (a,b)=>[1,2].map(i=>page((i===1||a==='Üst bilgi'?'Çınar Kurs Merkezi':'—')+'<hr>Sayfa '+i)).join('')+' '+b,'Üst bilgi yinelenir. Word şablonunun uzantısı .dotx olur.'),
  fill('Dosyaları ayırın','Şablon ve ondan hazırlanan belgeye uzantılarıyla ad verin.','Şablon adı Antet · Yazı adı Davet',{Şablon:'Antet.dotx',Yazı:'Davet.docx'},'Davet normal Word belgesi.','Boş şablon korunuyor.')),
 doc('etiket','Zarf ve adres etiketi hazırlama','Alıcıyla göndereni ayırıp etiket sayısını planlayın.',
  preview('Zarf yerleşimi','Göndereni sol üste, alıcıyı ortaya yerleştirin.','Gönderen Kurs Merkezi · Alıcı Ece Tan',[
    ['Sol üst','Ece Tan|Kurs Merkezi','Kurs Merkezi'],['Orta','Kurs Merkezi|Ece Tan','Ece Tan']],
    (a,b)=>page(a+'<p style="text-align:center">'+b+'</p>',true),'Postalar → Zarflar alanlarını kontrol edin.'),
  fill('Etiket baskısı','Bir sayfadaki etiket sayısını ve 25 adres için gereken sayfa sayısını girin.','3 sütun × 8 satır · Her adres bir kez',{Etiket:'24',Sayfa:'2'},'Son adres için yeni bir sayfa açılır.','İkinci sayfada tek etiket var.')),
 doc('model','Bağımsız çalışma · Örnek duyuruyu eşleştirme','Verilen örneği biçim ve içerik yönünden yeniden oluşturun.',
  preview('Örneği yakalayın','Örneğe bakarak başlığı ve gövdeyi biçimlendirin.','<div style="text-align:center;font-weight:bold">KURS DUYURUSU</div><div style="text-align:left">Kayıtlar başladı.</div>',[
    ['Başlık','Sol|Orta|Sağ','Orta'],['Yazı','Normal|Kalın','Kalın'],['Gövde','Orta|Sol','Sol']],
    (a,b,c)=>page('<div style="text-align:'+(a==='Orta'?'center':a==='Sağ'?'right':'left')+';font-weight:'+(b==='Kalın'?700:400)+'">KURS DUYURUSU</div><div style="text-align:'+(c==='Sol'?'left':'center')+'">Kayıtlar başladı.</div>',true),'Başlık kalın ve ortada, açıklama solda.'),
  correction('Son okuma','Metni kaynakla eşleştirin.','Örnek · 18 Mayıs Pazartesi, saat 10.30, Salon C','18 Mart Pazartesi, saat 10.00, Salon B','18 Mayıs Pazartesi, saat 10.30, Salon C','Ay, dakika ve salonu karşılaştırın.','Metin ve düzen tamam.'))
];

const slide=(html,style='')=>'<div class="ofis-slide" style="'+style+'">'+html+'</div>';
const tile=(x,y,name)=>'<b style="position:absolute;left:'+x+'%;top:'+y+'%;background:#146462;color:white;padding:3%">'+name+'</b>';
function rehearsal(){
  return task('İki slaytlık prova','Kaydı başlatın. İlk cümleyi okuyup sonraki slayta geçin. İkinci cümleyi okuyun, kaydı durdurun ve akışı oynatın.',
    'Ses kaydı benzetimi · Mikrofon açılmaz. Sadece slayt geçişi ve süreler kaydedilir.',[],
    'Her metin için en az iki saniye ayırın. Yeniden başlatmak için Sıfırla’yı kullanın.','İki slaytın da zamanlamasını denediniz.',root=>{
      root.innerHTML='<div class="ofis-preview"></div><p role="status"></p><div class="ofis-record"><button type="button">Kaydı başlat</button><button type="button">Sonraki slayt</button><button type="button">Durdur</button><button type="button">Oynat</button><button type="button">Sıfırla</button></div>';
      const [start,next,stop,play,reset]=root.querySelectorAll('button');
      const status=root.querySelector('p');
      const display=i=>{root.firstElementChild.innerHTML=slide(['Kurs merkezimize hoş geldiniz.','Başvurular cuma günü sona eriyor.'][i]);};
      let started,switched,ended,timer,played;
      function init(){
        clearTimeout(timer);
        played=false;
        display(0);
        start.disabled=false;
        next.disabled=stop.disabled=play.disabled=true;
        status.textContent='Prova hazır.';
      }
      init();
      reset.onclick=init;
      start.onclick=()=>{
        started=Date.now();
        start.disabled=true;
        next.disabled=false;
        status.textContent='● İlk slayt · Metni okuyun.';
      };
      next.onclick=()=>{
        if(Date.now()-started<2000){status.textContent='İlk cümle için en az iki saniye bekleyin.';return;}
        switched=Date.now();
        next.disabled=true;
        stop.disabled=false;
        display(1);
        status.textContent='● İkinci slayt · Metni okuyun.';
      };
      stop.onclick=()=>{
        if(Date.now()-switched<2000){status.textContent='İkinci cümle için en az iki saniye bekleyin.';return;}
        ended=Date.now();
        stop.disabled=true;
        play.disabled=false;
        status.textContent='Prova süresi '+Math.round((ended-started)/1000)+' saniye. Oynatarak kontrol edin.';
      };
      play.onclick=()=>{
        play.disabled=true;
        display(0);
        status.textContent='Hızlandırılmış önizleme · İlk slayt';
        timer=setTimeout(()=>{
          display(1);
          status.textContent='İkinci slayt · Geçiş '+((switched-started)/1000).toFixed(1)+' saniyede yapıldı.';
          played=true;
        },1000);
      };
      return ()=>played?'':'İki slaytı tamamlayıp önizlemeyi oynatın.';
    });
}
export const slideLabs=[
 ppt('hizala','Nesneleri hizalama ve dağıtma','Üç kutuyu aynı çizgide eşit aralıkla yerleştirin.',
  preview('Üç aşamalı süreç','Kutular üstten hizalı ve yatayda eşit aralıklı olsun.','Şekil Biçimi → Hizala',[
    ['Hizalama','Özgün|Üste hizala','Üste hizala'],['Dağıtım','Yatay dağıt|Özgün','Yatay dağıt']],
    (a,b)=>slide(tile(8,15,'1')+tile(b==='Yatay dağıt'?45:24,a==='Üste hizala'?15:55,'2')+tile(82,a==='Üste hizala'?15:34,'3')),'Önce üçünü de seçin. Hizalama ve dağıtma iki ayrı işlemdir.'),
  fill('Boşlukları hesaplayın','Üç eşit kutunun arasındaki iki boşluk da aynı olacak. Her boşluk kaç cm?','Kullanılabilir genişlik 24 cm · Her kutu 6 cm',{'Tek boşluk':'3'},'Kutular 18 cm yer kaplar.','Aralıklar eşit.')),
 ppt('grup','Şekilleri gruplama ve çözme','Simgeyle etiketin birlikte taşınmasını sağlayın.',
  preview('Rozeti taşıyın','Yıldızla A harfi birlikte sağ tarafa taşınsın.','İki şekli Shift ile seçin. Ctrl + G gruplar.',[
    ['Seçim','Yalnız yıldız|Grup','Grup'],['Konum','Sol|Sağ','Sağ']],
    (a,b)=>slide(tile(b==='Sağ'?63:10,33,'★')+tile(b==='Sağ'&&a==='Grup'?76:23,33,'A')),'Grup içi uzaklık değişmemeli.'),
  order('Tek harfi değiştirin','Önce grubu çözerek etiketi yenileyin, yeniden gruplandırın.','Ctrl + Shift + G grubu çözer.',['İki şekli seç','A yerine B yaz','Ctrl + G','Ctrl + Shift + G'],[3,1,0,2],'Önce çözün, sonra düzenleyin.','Yeni rozet hazır.')),
 ppt('katman','Seçim bölmesi ve katman sırası','Arkadaki başlığı görünür hâle getirin.',
  preview('Başlığı kurtarın','Fotoğraf arkada, başlık önde ve görünür olsun.','Seçim Bölmesi’nde üstteki nesne öndedir.',[
    ['En üstte','Fotoğraf|Başlık','Başlık'],['Başlık gözü','Kapalı|Açık','Açık']],
    (a,b)=>slide('<div style="position:absolute;inset:0;background:#075b73">🏞️</div>'+(b==='Açık'?'<strong style="position:relative;color:white;z-index:'+(a==='Başlık'?2:-1)+'">Yaz kursu</strong>':'')),'Göz görünürlüğü, listedeki sıra derinliği belirler.'),
  order('Önden arkaya','Metin renk şeridinin, şerit fotoğrafın önünde olmalı.','Seçim bölmesi sırası',['Fotoğraf','Başlık','Şerit'],[1,2,0],'En üstten başlayın.','Yazı açıkça okunuyor.')),
 ppt('boyut','Slayt boyutu ve yönü','Ekranla afiş için farklı en boy oranları kullanın.',
  preview('Geniş ekran','Yatay ve geniş bir monitörü doldurun.','Tasarım → Slayt Boyutu',[
    ['Oran','4:3|16:9','16:9'],['Yön','Dikey|Yatay','Yatay']],
    (a,b)=>slide('Kurs programı','aspect-ratio:'+(b==='Dikey'?a==='16:9'?'9/16':'3/4':a==='16:9'?'16/9':'4/3')+';width:45%'),'16 birim genişlik, 9 birim yükseklik.'),
  settings('Dikey afiş','Genişliği 21, yüksekliği 29,7 cm olacak şekilde ayarlayın.','Özel Slayt Boyutu',[['Yön','Yatay|Dikey','Dikey'],['Genişlik','29,7|21','21']],'Kısa kenar yatayda.','Afiş dikey oldu.')),
 ppt('kilavuz','Kılavuz çizgileriyle yerleştirme','Başlığı sol kenar çizgisine oturtun.',
  preview('Hizayı görün','Kılavuzu açın ve başlığı çizgiden başlatın.','Görünüm → Kılavuzlar · Sol boşluk %10',[
    ['Kılavuz','Kapalı|Açık','Açık'],['Sol boşluk','5|10|20','10']],
    (a,b)=>slide((a==='Açık'?'<i style="position:absolute;inset:0 auto 0 10%;border-left:2px dashed #b43535"></i>':'')+'<b style="position:absolute;left:'+(b||5)+'%">Program</b>'),'Kırmızı çizgiyle yazının solunu eşleştirin.'),
  fill('Sağ kenar','Her iki tarafta %10 boşluk bırakın.','Sol çizgi %10 · Tam genişlik %100',{'Sağ çizgi (%)':'90','İçerik genişliği (%)':'80'},'Her iki boşluğu çıkarın.','Kenarlıklar eşit.')),
 ppt('saydam','Görsel saydamlığı ve yazı kontrastı','Fotoğrafı hafifleterek başlığı okunur yapın.',
  preview('Kapak düzeni','Arka plan %70 saydam, metin koyu olsun.','Resim Biçimi → Saydamlık',[
    ['Saydamlık (%)','0|40|70','70'],['Yazı','Beyaz|Lacivert','Lacivert']],
    (a,b)=>slide('<div style="position:absolute;inset:0;background:linear-gradient(45deg,#154561,#137566);opacity:'+(1-Number(a)/100)+'"></div><b style="position:relative;color:'+(b==='Lacivert'?'#122444':'white')+'">Bahar şenliği</b>'),'Saydamlık arttıkça alttaki beyaz görünür.'),
  fill('Opaklığı bulun','%70 saydam görselin opaklığı kaçtır?','Saydamlık ve opaklık toplamı %100.',{'Opaklık (%)':'30'},'100’den 70 çıkarın.','İki ayarın farkını gördünüz.')),
 ppt('kirp','Kırpma ve arka plan kaldırma','Ürünün yanındaki fazlalıkla arka planı ayrı ayrı temizleyin.',
  preview('Ürün fotoğrafı','Sağdaki kutuyu kırpın, renkli zemini kaldırın.','Resim Biçimi → Kırp / Arka Planı Kaldır',[
    ['Kırp','Sol|Sağ|Yok','Sağ'],['Zemin','Koru|Kaldır','Kaldır']],
    (a,b)=>slide('<span style="font-size:2em;background:'+(b==='Kaldır'?'transparent':'#ffc567')+'">'+(a==='Sol'?'':'👜')+(a==='Sağ'?'':'📦')+'</span>'),'Solda çanta kalmalı.'),
  cards('Korunacak alanlar','Çantaya ait alanları işaretleyin.','Kaldırılacak zemin pembe renkle işaretlenmiş.',['Askı','Duvar','Fermuar','Masa','Çanta gövdesi'],[0,2,4],'Ürünün parçalarını seçin.','Ürünün tamamı korundu.')),
 ppt('sikistir','Resim sıkıştırma ve dağıtım kopyası','Orijinali koruyarak e-posta için küçük bir sunu planlayın.',
  preview('Boyutu düşürün','Tüm resimlere uygulayın. 5 MB altında kalan en yüksek çözünürlüğü seçin.','Örnek boyutlar bu sunuya aittir.',[
    ['Kapsam','Bu resim|Tümü','Tümü'],['Çözünürlük (ppi)','220|150|96','150']],
    (a,b)=>slide('Dosya boyutu · '+(a==='Tümü'?({220:8,150:4,96:2}[b]||12):12)+' MB'),'150 ppi bu örnekte 4 MB verir.'),
  order('Aslı koruyun','Önce kopya oluşturun, sonra görsel kalitesini kontrol edin.','Ana dosya yüksek çözünürlüklü kalmalı.',['Kopyayı sıkıştır','Farklı Kaydet','Kopyayı gönder','Görüntüyü kontrol et'],[1,0,3,2],'Önce çalışma kopyası.','Ana dosya korundu.')),
 ppt('duzelt','Okunmayan slaytı yeniden düzenleme','Uzun metni sadeleştirip okunur bir başlık oluşturun.',
  preview('Arka sıradan okunmalı','Koyu zeminde açık renk ve en az 32 punto seçin.','Başlık · Yeni dönem',[
    ['Boyut','16|24|32','32'],['Renk','Lacivert|Beyaz','Beyaz']],
    (a,b)=>slide('<b style="font-size:'+(a||16)+'pt;color:'+(b==='Beyaz'?'white':'#123754')+'">Yeni dönem</b>','background:#153955'),'Kontrastı ve boyutu birlikte artırın.'),
  correction('Mesajı kısaltın','Yalnız kayıt eylemini ve tarihini bırakın.','Hedef · Kayıtlar 5 Mayıs’ta başlıyor.','Değerli katılımcılar, sizlere bildirmek isteriz ki kayıtlar 5 Mayıs’ta başlıyor.','Kayıtlar 5 Mayıs’ta başlıyor.','Kayıtlar sözcüğüyle başlayın.','Tek mesaj kaldı.')),
 ppt('soru','Etkileşimli soru ve yanıt bağlantıları','Doğru ve yanlış yanıtlar için farklı slayt yolları tasarlayın.',
  preview('Düğmeleri bağlayın','Kaydet kısayolunu doğru seçen başarıya, diğer yanıt ipucuna gitsin.','1 Soru · 2 İpucu · 3 Başarı',[
    ['Ctrl + S','2|3','3'],['Ctrl + P','2|3','2']],
    (a,b)=>slide('Ctrl + S → '+(a||'?')+'<br>Ctrl + P → '+(b||'?')),'Yazdırma kısayolu ipucuna gider.'),
  order('Yanlış yanıttan dönün','Önce yanlış yanıt verin, ipucundan soruya dönüp doğru yanıtı seçin.','1 Soru · 2 İpucu · 3 Başarı',['1 → 3','2 → 1','1 → 2'],[2,1,0],'İlk hedef 2. slayt.','Her iki yol da tamam.')),
 ppt('kiosk','Kiosk ve döngüsel gösteri','Karşılama ekranını tıklama gerektirmeden oynatın.',
  preview('Bekleme ekranı','Üç slayt beşer saniye oynasın, sonrasında ilk slayta dönsün.','Geçişler → Sonra · Gösteri Ayarla → Bilgi noktası',[
    ['İlerleme','Tıklama|5 saniye','5 saniye'],['Bitiş','Dur|Döngü','Döngü']],
    (a,b)=>slide('1 → 2 → 3 → '+(b==='Döngü'?'1':'Son')+'<br>'+(a||'—')),'Döngü için otomatik zamanlama da gerekli.'),
  fill('Gösteri süresi','Bir turun süresini ve bir dakikada kaç tur oynadığını bulun.','3 slayt × 5 saniye',{'Tur (sn)':'15','Tur sayısı':'4'},'60’ı tur süresine bölün.','Ekran dakikada dört tur gösterir.')),
 ppt('ses','Seslendirme metni ve kayıt provası','Mikrofon kullanmadan kayıt sırasını ve zamanlamasını çalışın.',
  rehearsal(),
  preview('Süreyi ayarlayın','12 saniyelik konuşmanın ardından 2 saniye bekleyip ilerleyin.','Zaman çizelgesi · 0–16 saniye',[
    ['Otomatik geçiş (sn)','10|12|14|16','14']],
    a=>'<progress max="16" value="'+(a||0)+'"></progress> '+(a||0)+' sn · '+(a<12?'Konuşma kesilir':'Bekleme '+(a-12)+' sn'),'Konuşma ve beklemeyi toplayın.')),
 ppt('grafik','Excel grafiğini sunuya aktarma','Kaynak güncellendiğinde değişen bir satış grafiği hazırlayın.',
  preview('Bağlantılı yapıştırın','Kaynakta mart satışını 110 yapın. Sunu da güncellensin.','Ocak 60 · Şubat 80 · Mart 90',[
    ['Yapıştırma','Resim|Bağlantılı grafik','Bağlantılı grafik'],['Mart','90|110','110']],
    (a,b)=>chart([60,80,a==='Bağlantılı grafik'?Number(b||90):90]),'Statik resim değişmez.'),
  settings('Tek dosya teslimi','Kaynağa erişemeyen kişiye sabit görüntü gönderin.','Grafik değişmeden görünmeli.',[['Biçim','Bağlantı|Resim','Resim'],['Kaynak dosya gerekli mi?','Evet|Hayır','Hayır']],'Sabit resim tek başına görünür.','Bağlantı bağımlılığı kalktı.'))
];

// Örnek dosya ders açılırken bir kez hazırlanır. Adımlar arasında öğrencinin düzenlemeleri korunur.
function sheetSample(id) {
  const rows={
    deger:[['Adet','Fiyat','Tutar','Arşiv'],[2,50,'=A2*B2']],
    tekrar:[['No','Ad'],[11,'Ada'],[12,'Ada'],[11,'Ada'],[13,'Can']],
    ayir:[['Soyad,Ad','Telefon'],['Kaya,Deniz','55500'],['Can,Ece','55501']],
    sinir:[['Puan','Kontrol'],[0],[55.5],[100],[101]],
    cizgi:[['Ay','Satış'],['Ocak',50],['Şubat',90],['Mart',65],['Nisan',120]],
    ozet:[['Bölge','Dönem','Kâr (bin TL)'],['Batı','İlk yarı',40],['Doğu','İlk yarı',50],['Batı','İkinci yarı',60],['Doğu','İkinci yarı',20]]
  }[id] || [salesHead,...sales];
  const cells={},fmt={};
  rows.forEach((row,i)=>row.forEach((v,j)=>{
    const a='ABCD'[j]+(i+1);
    cells[a]=typeof v==='number'?v.toLocaleString('tr',{useGrouping:false}):v;
    if(!i)fmt[a]={b:true,bg:'#d9f2e6'};
  }));
  return {data:{cells,fmt,colW:{0:13,1:11,2:12,3:10}}};
}

function wordSample(id) {
  const docs={
    yapistir:'<p>Kurs duyurusu</p><p style="color:#b21b28;font-size:18pt">Salı günü kayıt var.</p>',
    paragraf:'<h1>Toplantı</h1><p>İlk gün</p><p>Son gün</p><hr class="wd-pb"><p><br></p>',
    liste:'<h1>Yönetmelik</h1><ol><li>İzinler</li><li>Yıllık izin</li><li>Mesai</li></ol>',
    bolum:'<h1>Yıllık rapor</h1><p>Satış sonuçları</p><hr class="wd-pb"><table><tr><td>Bölge</td><td>Ocak</td><td>Şubat</td><td>Mart</td></tr><tr><td>Batı</td><td>50</td><td>90</td><td>65</td></tr></table><hr class="wd-pb"><p>Değerlendirme</p>',
    kapak:'<h1>Kurs rehberi</h1><p>Çınar Kurs Merkezi</p><hr class="wd-pb"><h2>İçindekiler</h2><p>1. Eğitim programı</p>',
    satir:'<table><tr><th>Ürün</th><th>Adet</th></tr><tr><td>Kalem</td><td>2</td></tr><tr><td>Silgi</td><td>7</td></tr></table>',
    karsilastir:'<h2>İlk sürüm</h2><p>Salı 13.00 A salonu 20 kişi</p><h2>Yeni sürüm</h2><p>Salı 15.00 B salonu 20 kişi</p>',
    sozlesme:'<h1>Hizmet sözleşmesi</h1><p>[Kurum] için [tarih] günü [sayı] oturum planlandı.</p><p>Oturum ücreti 800 TL</p><p>Teslim tarihi [tarih]</p>',
    form:'<h1>Personel formu</h1><p>Ad ve soyad __________</p><p>Birim __________</p><p>☐ Kart teslim edildi</p>',
    antet:'<p>Çınar Kurs Merkezi</p><p>Sayın [Ad Soyad],</p><p>Sizi açılışımıza davet ediyoruz.</p><hr class="wd-pb"><p>Program</p>',
    etiket:'<p>Kurs Merkezi</p><p><br></p><p style="text-align:center">Ece Tan</p>',
    model:'<p>KURS DUYURUSU</p><p>Kayıtlar başladı.</p><p>18 Mart Pazartesi, saat 10.00, Salon B</p>'
  };
  return {html:docs[id]};
}

function slideSample(id) {
  const box=(text,x,y,kind='round')=>({text,x,y,kind,w:18,h:20,fill:'#13776b'});
  const cover=(title,sub='')=>({layout:'title',title,sub});
  const photo={emoji:'👜 📦',bg:['#ffedbc','#efb957']};
  const slides={
    hizala:[{layout:'only',title:'Üç aşamalı süreç',shapes:[box('1',8,28),box('2',34,61),box('3',75,38)]}],
    grup:[{layout:'only',title:'Rozet',shapes:[box('',10,40,'star'),box('A',28,40)]}],
    katman:[{layout:'only',title:'Yaz kursu',shapes:[box('Kurs',37,42),{...box('',34,37,'rect'),w:30,h:30}]}],
    boyut:[cover('Kurs programı','Yeni dönem')],
    kilavuz:[cover('Program','Kurs takvimi')],
    saydam:[{...cover('Bahar şenliği'),bg:{color:'#86c6b8'}}],
    kirp:[{layout:'only',title:'Ürün fotoğrafı',img:photo}],
    sikistir:[{layout:'only',title:'Ürün kataloğu',img:photo},{layout:'only',title:'İkinci ürün',img:{emoji:'🎒',bg:photo.bg}}],
    duzelt:[{...cover('Yeni dönem','Değerli katılımcılar, sizlere bildirmek isteriz ki kayıtlar 5 Mayıs’ta başlıyor.'),fs:{title:16},bg:{color:'#153955'},fc:{title:'#123754'}}],
    soru:[{layout:'only',title:'Kaydet kısayolu hangisi?',shapes:[box('Ctrl + S',22,45),box('Ctrl + P',60,45)]},cover('İpucu','Yazdır komutunu düşünün.'),cover('Başarı','Doğru yanıt!')],
    kiosk:[cover('Hoş geldiniz'),cover('Kurs programı'),cover('Kayıt masası')],
    ses:[cover('Kurs merkezimize hoş geldiniz.'),cover('Başvurular cuma günü sona eriyor.')],
    grafik:[{layout:'content',title:'Satışlar',chart:{type:'bar',data:[['Ocak',60],['Şubat',80],['Mart',90]]}}]
  }[id];
  return {data:{theme:'beyaz',slides}};
}
