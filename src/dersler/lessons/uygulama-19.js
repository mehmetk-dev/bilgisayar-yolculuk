import {plan,write} from './uygulama-akisi.js';
import {cards,fill,settings,correction} from './meslek-atolyeleri.js';
import {pdf,task,select} from './atolye.js';
// Sabit cevap yerine öğrencinin yerleşimini sınırlarla denetle.
function proof(name,date,vertical,mode){
 const goals={
   type:'Başlığı 26–34 piksel, ayrıntıyı 14–18 piksel yapın. Arada en az 12 piksel fark olsun.',
   color:'İki açık ve iki koyu renkten birer tane seçin. Yazı ile zemin arasında en az 4,5 kontrast oranı sağlayın.',
   margin:'Kesikli çizginin içinde kalın. Solda ve sağda 20–32 piksel bırakın. Başlık ve tarih aynı hizada başlasın.',
   badge:'Etiketi başlığın ve tarihin altına, kesikli çerçevenin içine taşıyın.'
 };
 return task('Önizleme · '+name,goals[mode],date,[],mode==='color'?'Zemin ve yazı renklerini açılır kutulardan değiştirin. Önizlemenin altındaki kontrast oranına bakın.':'Değerleri sürgülerle değiştirin. Önizlemenin altındaki ölçümlere bakın.','Baskı ve ekran için son görünümü kontrol ettiniz.',root=>{
  const palette=['#fffaf1','#ffda73','#26314f','#873342'];
  const range=(key,label,min,max,v)=>'<label>'+label+'<input type="range" name="'+key+'" min="'+min+'" max="'+max+'" value="'+v+'"></label>';
  const swatch=(key,label,def=0)=>'<label>'+label+'<select name="'+key+'">'+['Kırık beyaz','Bal sarısı','Gece mavisi','Bordo'].map((s,i)=>'<option value="'+palette[i]+'"'+(i===def?' selected':'')+'>'+s+'</option>').join('')+'</select></label>';
  root.innerHTML='<div style="position:relative;width:260px;max-width:100%;height:'+(vertical?330:260)+'px;margin:auto;border-radius:6px;overflow:hidden"><div style="position:absolute;inset:18px;border:1px dashed currentColor;opacity:.5"></div><strong style="display:block;line-height:1.1;padding-top:36px"></strong><div style="margin-top:10px"></div><span style="position:absolute;right:22px;background:#ffda73;color:#26314f;padding:4px 10px;font-size:13px;border-radius:18px">DAVET</span></div><p></p>'+
   ({type:range('a','Başlık',14,40,16)+range('b','Tarih',10,26,22),color:swatch('a','Zemin',0)+swatch('b','Yazı',1),margin:range('a','Başlık girintisi',0,42,0)+range('b','Tarih girintisi',0,42,40),badge:range('a','Etiketin üstten uzaklığı',0,vertical?310:240,45)})[mode];
  const box=root.firstChild,[,heading,info,label]=box.children;
  heading.textContent=name;info.textContent=date;
  const light=hex=>hex.slice(1).match(/../g).reduce((sum,x,i)=>{
    const v=parseInt(x,16)/255;
    return sum+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  },.05);
  function render(){
   const a=root.querySelector('[name=a]').value,b=root.querySelector('[name=b]')?.value;
   const color=mode==='color',margin=mode==='margin',type=mode==='type';
   box.style.background=color?a:palette[2];box.style.color=color?b:palette[0];
   heading.style.fontSize=(type?a:26)+'px';info.style.fontSize=(type?b:16)+'px';
   for(const [el,n] of [[heading,a],[info,b]])el.style.marginInline=(margin?n:24)+'px';
   label.style.top=(mode==='badge'?a:vertical?255:196)+'px';
   const ratio=color?Math.max(light(a)/light(b),light(b)/light(a)):0;
   const y=info.offsetTop+info.offsetHeight;
   box.nextSibling.textContent=color?'Kontrast '+ratio.toFixed(2):mode==='badge'?'Üstten '+a+' px · Tarihin altı '+y+' px':a+' px / '+b+' px';
   const ok=color?ratio>=4.5:type?+a>=26&&+a<=34&&+b>=14&&+b<=18&&+a-+b>=12:margin?+a===+b&&+a>=20&&+a<=32:+a>y&&+a+label.offsetHeight<=box.clientHeight-18;
   if(!ok)return goals[mode];
  }
  root.addEventListener('input',render);render();return render;
 });
}
const club=mode=>proof('Kitap Kulübü','Çarşamba 15.00',false,mode);
export const design={
'afis-tipografi':plan(15,'Kütüphane panosuna bakan kişi önce etkinliğin adını, sonra zamanı okuyabilmeli.','Yazı boyutlarını birbirine çok yaklaştırmak bilgi sırasını gizler.',1,club('type'),2,
 correction('Başlığı kısaltın','Afişte sadece etkinliğin adını bırakın.','Tarih zaten altta.','Çarşamba günü Kitap Kulübü etkinliği','Kitap Kulübü','İki sözcük yeterli.','Başlıkta tekrarı önlediniz.')),
'afis-renk':plan(13,'Krem kâğıt ve koyu ekran için okunaklı renk çiftleri bulun.','Renk adı tek başına yeterli olmaz. Zeminle yazıyı birlikte değerlendirin.',1,2,club('color')),
'afis-bosluk':plan(16,'Kesimde kenarlardaki metinler zarar görmüş. Aynı afişi yeni boşluklarla hazırlayın.','Metinleri ortak bir çizgide başlatmak okumayı kolaylaştırır.',1,club('margin'),2,
 fill('Kalan alan','İki kenardaki boşlukları düşünün.','360 px genişlik · Her kenar 24 px',{'Metin alanı (px)':'312'},'360’tan iki kez 24 çıkarın.','İki kenar birlikte 48 piksel kullanıyor.')),
'afis-katman':plan(14,'Davet etiketi tarihin üzerine gelmiş. Önce hangi nesnenin önde olduğunu inceleyin.','Katman sırası görünürlüğü değiştirir. İki yazıyı da okutmak için konumlarını ayırın.',1,2,club('badge')),
'afis-uyarla':plan(19,'Panodan telefona geçerken başlığın kaç satıra bölündüğünü gözleyin.','Ekran oranı değiştiğinde boşlukları ve etiket konumunu yeniden kontrol edin.',1,proof('Sahil Kitaplığı','Çarşamba 15.00',true,'type'),2,
 settings('Hangi dosya nereye?','Çıktıların yönünü eşleştirin.','Ölçüler genişlik × yükseklik olarak verildi.',[['Telefon','1920 × 1080|1080 × 1920','1080 × 1920'],['Pano','1920 × 1080|1080 × 1920','1920 × 1080']],'İlk sayı genişliktir.','Görseli çekiştirerek uzatmayın.')),
'tasarim-kare':plan(20,'Mahalle grubu Kitap Takası için kare bir duyuru bekliyor.','Görseldeki temel bilgileri paylaşım metnine de yazın.',proof('Kitap Takası','Pazar 13.00',false,'color'),proof('Kitap Takası','Pazar 13.00',false,'margin'),1,
 write('Görsel açıklaması','Ekran okuyucu kullananlar için etkinliği, gün ve saati yazın.','Kitap Takası · Pazar 13.00','Açıklama',['kitap takası','pazar','13.00'],'Resimdeki yazıyı aktarın.','Metin, görsel açılmadan da bilgi verir.')),
'tasarim-baski':plan(23,'Davetiyeyi matbaaya göndermeden önce kenarları ve prova sayfalarını inceleyin.','Baskı dosyasına sadece onaylı sayfaları alın.',proof('Çiçek Atölyesi','Cuma 15.00',true,'margin'),1,
 pdf('Prova sayfalarını ayıklayın','Eski tarihli taslağı çıkarın. Davetiye önde, kroki arkada ve düz olsun.',[['Kroki',90],['Eski taslak'],['Davetiye']],['Davetiye','Kroki'],'Krokiyi ↻ düğmesiyle üç kez sağa döndürerek (üçgen yukarı bakacak şekilde) düzeltin.'),
 fill('Baskı adedi','Ön ve arka aynı yaprakta. Beş yedek ayırın.','35 davetli · Kişi başı bir davetiye',{'Yaprak':'40','Basılacak yüz':'80'},'Her yaprak iki yüz.','Yüz sayısı ile yaprak sayısı farklıdır.')),
'tasarim-parkur':plan(30,'Kahve Günü için sosyal medya ve vitrin duyurusu hazırlayın. İki çıktı aynı etkinliği anlatmalı.','Gün ve saati her iki tasarımda da karşılaştırın. Vitrin için dikey PDF, sosyal medya için kare PNG isteniyor.',
 proof('Kahve Günü','Salı 10.00',false,'color'),proof('Kahve Günü','Salı 10.00',false,'type'),1,proof('Kahve Günü','Salı 10.00',true,'badge'),2,
 cards('Teslim klasörü','Sadece güncel iki sürümü seçin.','Son onay · Salı 10.00',['Kare Salı 10.00.png','Dikey Salı 11.00.pdf','Dikey Salı 10.00.pdf','Kare taslak.png'],[0,2],'Dosya adlarında saati kontrol edin.','Farklı ortamlarda çelişen saatler önlendi.'))
};
