import { lab, task, field, select } from './atolye.js';

const lesson = (id, icon, title, desc, ...steps) => lab(id,icon,title,desc,steps);
const fill = (title, instruction, source, answers, hint, done) =>
  task(title,instruction,source,Object.entries(answers).map(([label,value]) =>
    field(label,value,'“'+label+'” alanını örnek verilerle karşılaştırın.')),hint,done);
const settings = (title, instruction, source, options, hint, done) =>
  task(title,instruction,source,options.map(([label,values,correct]) =>
    select(label,values,correct,'“'+label+'” seçimini kontrol edin.')),hint,done);

// Seçim, sıralama ve düzeltme etkinlikleri yalnızca bu adımdaki örnek veriyi değiştirir.
function cards(title, instruction, source, items, target, hint, done, ordered=false) {
  return task(title,instruction,source,[],hint,done,root=>{
    root.className='ma-cards';
    const chosen=[];
    const buttons=items.map((name,i)=>{
      const b=document.createElement('button');
      b.type='button';
      b.onclick=()=>{
        const pos=chosen.indexOf(i);
        if(pos<0) chosen.push(i);
        else chosen.splice(pos,1);
        draw();
      };
      root.append(b);
      return b;
    });
    const caption=document.createElement('small');
    caption.textContent=ordered?'Sırayla seçin. Tekrar tıklarsanız numara kalkar.':'Birden fazla seçim yapabilirsiniz. Seçimi kaldırmak için tekrar tıklayın.';
    root.prepend(caption);
    function draw(){
      buttons.forEach((b,i)=>{
        const pos=chosen.indexOf(i);
        b.setAttribute('aria-pressed',String(pos>=0));
        b.textContent=(pos<0?'○  ':ordered?(pos+1)+'.  ':'✓  ')+items[i];
      });
    }
    draw();
    return ()=>{
      if(chosen.length!==target.length)return 'Toplam '+target.length+' kart seçin.';
      if(chosen.some(i=>!target.includes(i)))return 'Seçtiğiniz kartlardan biri koşullara uymuyor.';
      if(ordered&&chosen.some((i,j)=>target[j]!==i))return 'Kartlar doğru. İşlem sırasını yeniden düşünün.';
    };
  });
}
const order = (...args)=>cards(...args,true);

function correction(title, instruction, source, initial, expected, hint, done) {
  return task(title,instruction,source,[],hint,done,root=>{
    root.innerHTML='<label>Düzenleme alanı<textarea rows="4" spellcheck="false"></textarea></label>';
    const area=root.querySelector('textarea');
    area.value=initial;
    const norm=s=>s.trim().toLocaleLowerCase('tr').replace(/ı/g,'i').replace(/\s+/g,' ').replace(/[.!]$/,'');
    return ()=>norm(area.value)!==norm(expected)?'Sadece belirtilen bölümleri değiştirin. Metni kaynakla karşılaştırın.':'';
  });
}

const documents = [
  lesson('tarama-profili','📸','Tarayıcıda belgeye uygun ayarlar','Çift taraflı bir evrakla renkli fotoğrafı farklı ayarlarla tarayın.',
    settings('İki yüzü de alın','Metni siyah beyaz, her iki yüzü tek dosyada isteniyor.','Üç yaprak · Altı dolu yüz · Yazılı evrak',[
      ['Yüz','Tek taraf|Çift taraf','Çift taraf'],['Renk','Renkli|Siyah beyaz','Siyah beyaz'],['Dosya','JPG|Çok sayfalı PDF','Çok sayfalı PDF']
    ],'Çift taraf seçeneği ön ve arka yüzü birlikte okur.','Yaprak ve sayfa sayısını ayrı kontrol edin.'),
    settings('Aile albümü','Tek fotoğrafın renklerini koruyun ve istenen biçimi seçin.','Albüm uygulaması yalnızca JPG kabul ediyor. Arka yüz boş.',[
      ['Renk','Gri tonlama|Renkli','Renkli'],['Dosya','PDF|JPG','JPG'],['Yüz','Tek taraf|Çift taraf','Tek taraf']
    ],'Fotoğrafın yalnızca ön yüzüne ihtiyacınız var.','Tarama ayarını belgeyi kullanacağınız yere göre seçin.')),
  lesson('pdf-aralik','📄','PDF içinden belirli sayfaları çıkarın','Sayfa aralığı yazarak uzun bir belgeden kısa bir kopya hazırlayın.',
    fill('Aralıksız bölüm','Başlangıç ve bitişi kısa çizgiyle yazın. Başlık sayfasını da dahil edin.','1–3 Önsöz · 4–8 Başvuru koşulları · 9–12 Ekler',{'Başvuru koşulları':v=>v.replace(/\s+/g,'').replace(/[–—]/g,'-')==='4-8','Çıkan sayfa sayısı':'5'},'4, 5, 6, 7 ve 8 birlikte beş sayfadır.','Aralıkta iki uç da yer alır.'),
    fill('Ayrı bölümler','Kapak, ücretler ve son sayfayı tek seçimde belirtin. Ayrı bölümleri virgülle ayırın, boşluk kullanmayın.','Kapak 1 · Ücretler 5–7 · Son sayfa 12',{'Özel aralık':v=>v.replace(/\s+/g,'').replace(/[–—]/g,'-')==='1,5-7,12','Toplam sayfa':'5'},'Tek sayfa, aralık, tek sayfa biçimini kullanın.','Önizlemede seçilen sayfaların sayısını karşılaştırın.')),
  lesson('pdf-notlar','📝','Belgede düzeltme notlarıyla çalışın','Taslağın içeriğini değiştirmeden düzeltme isteyin ve açık notları takip edin.',
    cards('Not eklenecek satırlar','Taslakta kaynakla uyuşmayan iki satırı işaretleyin.','Onaylı bilgi · 18 Mayıs · 14.00 · Salon D · Ücretsiz',
      ['18 Mayıs','Saat 15.00','Salon B','Ücretsiz'],[1,2],'Gün ile ücret doğru.','Yorum eklerken ilgili satırı seçin.'),
    correction('Düzeltme notu','Notta yalnızca saati ve salonu düzeltin.','Onaylı bilgi · 14.00 · Salon D','Saat 15.00, Salon B olarak güncellensin.','Saat 14.00, Salon D olarak güncellensin.','Cümlenin geri kalanı aynı kalsın.','Değişikliği yeni sürümde gördükten sonra notu kapatın.')),
  lesson('evrak-dizin','🗂','Evrak arşivi ve sürüm numarası','Tarihe göre sıralanan dosya adları oluşturun, onaylı sürümü bulun.',
    fill('Adlandırma düzeni','Örnek kurala göre dosyayı adlandırın. Gün ve ay iki basamaklı olmalı.','Kural · YYYY-AA-GG_konu_v01.pdf<br>7 Mart 2026 · tutanak · ilk sürüm',{'Tam dosya adı':'2026-03-07_tutanak_v01.pdf'},'Yılı en başa, ayı ortaya yazın.','Tarihi yıl, ay, gün sırasıyla yazmak dosyaları sıralamayı kolaylaştırır.'),
    cards('Gönderim kopyası','Mart ayına ait onaylı en yeni tutanağı ve ekini seçin.','Taslaklar kurum içinde kalacak.',
      ['03-07 tutanak v01 · onaylı','03-07 tutanak v03 · taslak','03-07 tutanak v02 · onaylı','03-07 ek · onaylı','04-01 ek · onaylı'],[2,3],'En yüksek sürüm her zaman onaylı olmayabilir.','Tarih, sürüm ve onay birlikte kontrol edilir.')),
  lesson('evrak-gizle','🔐','Belgeyi paylaşmadan önce gizlilik kontrolü','İlan panosuna çıkacak belgedeki kişisel bilgileri ayıklayın.',
    cards('Yayından çıkarın','Açık bir kurs duyurusundan kaldırılması gereken iki alanı seçin.','Kayıtlar kurumun danışma masasından yapılacak.',
      ['Kurs adı','Eğitmenin kişisel telefon numarası','Ders saati','Katılımcıların ev adresleri','Kurumun danışma numarası'],[1,3],'Kişisel iletişim bilgilerini kurum bilgisinden ayırın.','Duyuruda yalnızca katılmak için gereken bilgiler kalmalı.'),
    order('Temiz kopya','Orijinali koruyarak duyuruyu yayına hazırlayın.','Üstünü şekille kapatmak alttaki yazıyı silmez.',
      ['Çıktıyı yeniden açıp metni ve ekleri kontrol et','Kopyadan kişisel alanları sil','Kaynak belgenin kopyasını oluştur','Kopyayı PDF olarak dışa aktar'],[2,1,3,0],'Önce kopya, en son çıktı kontrolü.','Paylaşılacak dosyayı son haliyle inceleyin.'))
];

const team = [
  lesson('anket-dallanma','📋','Yanıta göre değişen form oluşturun','Katılımcıyı yalnızca ilgili sorulara yönlendirin.',
    settings('Katılım yolu','Her seçeneği doğru bölüme bağlayın.','Yüz yüze katılana salon, çevrimiçi katılana bağlantı saati sorulacak.',[
      ['Yüz yüze','Bağlantı saati|Salon seçimi','Salon seçimi'],['Çevrimiçi','Bağlantı saati|Salon seçimi','Bağlantı saati']
    ],'İlk sorunun her yanıtına farklı bölüm tanımlayın.','Formun bölümleri önceki yanıta göre değişebilir.'),
    order('Önizleme testi','Çevrimiçi katılımcının izlemesi gereken üç ekranı sıralayın.','Salon seçimi çevrimiçi katılımcıya görünmemeli.',
      ['Salon seçimi','Gönderim onayı','Katılım türü','Bağlantı saati'],[2,3,1],'Seçimle başlayıp onayla bitirin.','Formu yayımlamadan önce her yolu deneyin.')),
  lesson('form-sinir','🔢','Geçersiz yanıtları girişte önleyin','Form alanlarına sayı ve uzunluk sınırları koyun.',
    fill('Grup büyüklüğü','Kayıt şartına uygun alt ve üst sınırları yazın.','Bir kişi kendisiyle birlikte en fazla üç misafir kaydedebilir.',{'En az kişi':'1','En çok kişi':'4'},'Kayıt sahibini de sayın.','Sınır değerlerinin dahil olup olmadığını kontrol edin.'),
    cards('Kod kontrolü','Yalnızca tam dört rakamdan oluşan kayıt kodlarını kabul edin.','Baştaki sıfırlar geçerlidir.',
      ['0142','42','A142','7744','11003'],[0,3],'Hem karakter türünü hem sayısını denetleyin.','Kodu sayı gibi dönüştürmek baştaki sıfırı kaybettirebilir.')),
  lesson('ortak-takvim','📅','Ortak takvimde boş saat bulun','İki kişinin takvimini karşılaştırıp çakışmayan toplantı düzenleyin.',
    cards('Uygun saatler','İki kişinin de müsait olduğu yarım saatlik dilimleri seçin.','Ece 09.30–10.30, Can 10.00–11.00 arasında meşgul.',
      ['09.00–09.30','09.30–10.00','10.00–10.30','10.30–11.00','11.00–11.30'],[0,4],'Bir kişinin bile meşgul olduğu dilimi eleyin.','Davet öncesi herkesin takvimini karşılaştırın.'),
    fill('Davet hazırlığı','En erken uygun dilimde yarım saatlik bir toplantı planlayın.','Uygun başlangıçlar · 09.00 ve 11.00<br>Hatırlatma 15 dakika önce',{'Başlangıç':v=>v.replace(':','.').replace(/^(\d)\./,'0$1.')==='09.00','Bitiş':v=>v.replace(':','.').replace(/^(\d)\./,'0$1.')==='09.30','Hatırlatma':v=>v.replace(':','.').replace(/^(\d)\./,'0$1.')==='08.45'},'Başlangıçtan 15 dakika geriye gidin.','Hatırlatma toplantı başlamadan önce gelmelidir.')),
  lesson('ekip-pano','📌','Ekip panosunda işleri devredin','Görevlerin durumunu güncelleyin ve teslim sırasını belirleyin.',
    settings('Panoyu güncelleyin','Her işi doğru sütuna yerleştirin.','Metin onaylandı. Afiş çiziliyor. Baskı henüz başlamadı.',
      ['Metin','Afiş','Baskı'].map((x,i)=>[x,'Bekliyor|Üzerinde çalışılıyor|Tamamlandı',['Tamamlandı','Üzerinde çalışılıyor','Bekliyor'][i]]),
      'Bitmiş, başlamış ve bekleyen işleri ayırın.','Durum bilgisi ekipte sıradaki işi görünür kılar.'),
    order('Devir sırası','Baskı için onaylı örnek gerekiyor. Önce tasarımın bitmesi gerekiyor.','Baskıya geçmeden örneği kontrol edin.',
      ['Örneği onayla','Afişi tamamla','Baskıya teslim et','Önizlemeyi oluştur'],[1,3,0,2],'Önizlemeden önce afiş tamamlanmalı.','Bağımlı işler önceki adım bitmeden başlatılmaz.')),
  lesson('anket-kapat','📊','Kayıtları kapatın ve yedek liste çıkarın','Başvuru sırası ile devam durumunu birlikte değerlendirin.',
    cards('Kesin kayıtlar','İptal edilenleri atlayarak ilk üç geçerli başvuruyu seçin.','Salon üç kişilik. Liste başvuru sırasındadır.',
      ['A01 · geçerli','A02 · iptal','A03 · geçerli','A04 · geçerli','A05 · geçerli'],[0,2,3],'İptal edilen kişi kontenjan kullanmaz.','Kontenjanı geçerli kayıtlar üzerinden izleyin.'),
    order('Listeyi arşivleyin','Son yanıtların da arşivde olması için işlemleri sıralayın.','Yanıt formu hâlâ açık.',
      ['Son listeyi indir','Yeni yanıt alımını kapat','Arşivdeki satır sayısını doğrula'],[1,0,2],'İndirmeden önce listeyi sabitleyin.','Yanıt alımını kapatmak mevcut yanıtları silmez.'))
];

function worksheet(id,title,desc,headers,values,expression,total,change,updated) {
  const cell=(c,key)=>c.d.find('sheet')?.api?.cell(key)||{};
  const check=fn=>({check:fn,on:(_,c)=>fn(c)});
  const result=(c,expected)=>{
    const {raw,value}=cell(c,'D2');
    const f=String(raw).toUpperCase().replace(/[\s$]/g,'');
    return cell(c,'A2').value===values[0] && cell(c,'B2').value===values[1] && value===expected && f.startsWith('=') && ['A2','B2','C2'].every(ref=>f.includes(ref));
  };
  return {id,title,desc,icon:'📗',minutes:15,stage:'desktop',restartOnResume:true,
    steps:[
      {title,html:'<p>'+desc+'</p><p>Hesap Tablosu’nda boş bir sayfa açın. Çalışmayı aynı oturumda bitirin.</p>',
        check:c=>!!c.d.find('sheet'),on:e=>e.type==='app-open'&&e.app==='sheet',hint:'Başlat menüsünde Hesap Tablosu’nu seçin.'},
      {title:'Tabloyu kurun',html:'<p>Başlıkları ve değerleri örnekteki hücrelere girin. D2 şimdilik boş kalsın.</p><table class="sum"><tr><th></th><th>A</th><th>B</th><th>C</th><th>D</th></tr><tr><th>1</th>'+headers.map(x=>'<td>'+x+'</td>').join('')+'</tr><tr><th>2</th>'+values.map(x=>'<td>'+x+'</td>').join('')+'<td>?</td></tr></table>',
        hint:'Tab ile sağa geçin. Sayıları birim yazmadan girin.',
        ...check(c=>headers.every((v,i)=>String(cell(c,'ABCD'[i]+'1').raw).trim().toLocaleLowerCase('tr')===v.toLocaleLowerCase('tr'))&&values.every((v,i)=>cell(c,'ABC'[i]+'2').value===v))},
      {title:'Hesabı yapın',html:'<p>'+desc+' D2’ye üç hücreyi kullanan bir formül yazın.</p>',hint:'D2 için '+expression+' yazıp Enter’a basın.',...check(c=>result(c,total))},
      {title:'Yeni durumu sınayın',html:'<p>C2 değerini <b>'+change+'</b> yapın. D2’deki sonucun otomatik değişmesini bekleyin.</p>',hint:'A2 ve B2 aynı kalmalı. D2’ye sayı girmeyin.',...check(c=>cell(c,'C2').value===change&&result(c,updated))},
      {title:'Hesap kontrolü',final:true,html:'<p>Önceki sonucu yeni sonuçla karşılaştırın.</p>'}
    ],summary:[['Formül',expression],['İlk sonuç',String(total)],['Yeni sonuç',String(updated)]]};
}

const office=[
  worksheet('vardiya-saat','Vardiya ve mola çizelgesi','Çıkış saatinden giriş saatini ve mola süresini çıkararak çalışılan saati bulun. Tüm değerler tam saattir.',
    ['Giriş','Çıkış','Mola','Süre'],[8,18,1],'=B2-A2-C2',9,2,8),
  worksheet('kasa-gun','Gün sonu kasa kontrolü','Başlangıç tutarına tahsilatı ekleyin, yapılan ödemeyi çıkarın. Tutarlar TL cinsindendir.',
    ['Açılış','Tahsilat','Ödeme','Kasa'],[450,820,270],'=A2+B2-C2',1000,300,970),
  worksheet('ambalaj-maliyet','Paketleme maliyetini hesaplayın','Paket sayısıyla birim fiyatı çarpıp siparişin sabit etiket giderini ekleyin.',
    ['Paket','Fiyat','Etiket','Tutar'],[24,5,30],'=A2*B2+C2',150,45,165),
  lesson('teslim-al','📋','İrsaliye ile teslimatı karşılaştırın','Yanlış gelen ürünlerle eksik gelenleri ayırt edin.',
    cards('Farkları bulun','Siparişten farklı gelen satırları seçin.','Sipariş · 12 kalem, 8 defter, 4 mavi klasör, 2 makas',
      ['12 kalem','6 defter','4 yeşil klasör','2 makas'],[1,2],'Miktar kadar ürünün rengi de önemli.','Kod, özellik ve miktarı birlikte kontrol edin.'),
    fill('Eksik teslim raporu','Eksik defter sayısını ve değişmesi gereken klasör sayısını yazın.','8 defterden 6 geldi. Dört klasörün tamamı yanlış renk.',{'Eksik defter':'2','Değişecek klasör':'4'},'Eksik miktar siparişten teslimi çıkarınca bulunur.','Eksik ürün ve değişim taleplerini ayrı kaydedin.')),
  lesson('csv-aktar','📊','CSV dosyasını sütunlara ayırın','Dışarıdan gelen listeyi başlık ve ayırıcıyla içe aktarın.',
    settings('Önizlemeyi düzeltin','Ad, şehir ve tutar üç ayrı sütun olmalı.','Ad;Şehir;Tutar<br>Özge;İzmir;12,50<br>Ali;Ordu;8,25',[
      ['Ayırıcı','Virgül|Noktalı virgül|Boşluk','Noktalı virgül'],['İlk satır','Veri|Sütun başlığı','Sütun başlığı']
    ],'Virgül tutarların içinde de geçiyor.','Ayırıcı verinin bir parçası olan işaretle karıştırılmamalı.'),
    fill('Önizlemeyi doğrulayın','Başlık hariç kayıt sayısını, sütun sayısını ve ikinci kişinin şehrini yazın.','Ad | Şehir | Tutar<br>Özge | İzmir | 12,50<br>Ali | Ordu | 8,25',{'Kayıt':'2','Sütun':'3','İkinci şehir':'Ordu'},'Başlığı veri olarak saymayın.','Önizlemede Türkçe harfleri ve ondalık sayıları da kontrol edin.'))
];

function layout(title,goal,style,expected,hint) {
  const choices={
    size:['Başlık boyutu','18|26|36'],align:['Metin hizası','Sol|Orta|Sağ'],
    gap:['İç boşluk','4|16|28'],tone:['Zemin','Beyaz|Lacivert|Krem'],
    ink:['Yazı rengi','Sarı|Beyaz|Lacivert'],shape:['Tuval','Kare|Yatay|Dikey'],
    layer:['Öndeki nesne','Etiket|Başlık'],spot:['Etiket yeri','Üst|Alt']
  };
  const keys=Object.keys(expected);
  return task(title,goal,'Sahil Kitaplığı · Tasarım önizlemesi',keys.map(k=>select(...choices[k],expected[k],choices[k][0]+' ayarını gözden geçirin.')),
    hint,goal,(root,controls,form)=>{
      root.innerHTML='<div class="ma-design"><span>YENİ</span><strong>Kitap Kulübü</strong><div>Çarşamba · 15.00</div></div>';
      const box=root.firstChild;
      const colors={Beyaz:'#fff',Sarı:'#ffdf61',Lacivert:'#173451',Krem:'#fff3d6'};
      function update(){
        const cfg={size:26,gap:16,align:'Sol',tone:'Krem',ink:'Lacivert',shape:'Yatay',layer:'Başlık',spot:'Alt',...style};
        keys.forEach((k,i)=>{if(controls[i].value)cfg[k]=controls[i].value;});
        Object.assign(box.style,{backgroundColor:colors[cfg.tone],color:colors[cfg.ink],padding:cfg.gap+'px',textAlign:({Sol:'left',Orta:'center',Sağ:'right'})[cfg.align],aspectRatio:({Kare:'1',Yatay:'2',Dikey:'4/5'})[cfg.shape]});
        box.children[1].style.fontSize=cfg.size+'px';
        Object.assign(box.firstChild.style,{top:cfg.spot==='Üst'?'12px':'auto',bottom:cfg.spot==='Alt'?'12px':'auto',zIndex:cfg.layer==='Etiket'?'2':'0'});
      }
      form.addEventListener('input',update);
      update();
    });
}
const design=[
  lesson('afis-tipografi','🔠','Başlık ve bilgi sırasını kurun','Başlık boyutunu ve hizasını değiştirerek gözün önce nereye gittiğini inceleyin.',
    layout('Uzaktan okunacak başlık','En büyük başlığı seçin ve ortalayın.',{size:18},{size:'36',align:'Orta'},'Boyut büyüdükçe başlığın kapladığı alan artar.'),
    layout('Bülten başlığı','Orta büyüklükte başlık kullanın. Metin soldan başlasın.',{size:36,align:'Sağ'},{size:'26',align:'Sol'},'Üç boyuttan ortadakini kullanın.')),
  lesson('afis-renk','🎨','Yazı ve zemin kontrastını deneyin','Açık ve koyu zeminlerde okunabilir renk çiftleri oluşturun.',
    layout('Gece duyurusu','Lacivert zeminde beyaz başlık oluşturun.',{tone:'Beyaz',ink:'Sarı'},{tone:'Lacivert',ink:'Beyaz'},'Önce zemini, ardından yazıyı değiştirin.'),
    layout('Kâğıt görünümü','Krem zemin üstüne en koyu yazıyı yerleştirin.',{tone:'Lacivert',ink:'Sarı'},{tone:'Krem',ink:'Lacivert'},'Koyu yazı açık zeminde daha belirgindir.')),
  lesson('afis-bosluk','🖼','Kenar boşluğu ve hizalama','İçeriği kenarlardan uzaklaştırıp iki farklı yerleşim deneyin.',
    layout('Dengeli afiş','İç boşluğu 28 piksele çıkarın ve yazıyı ortalayın.',{gap:4},{gap:'28',align:'Orta'},'İç boşluk, metin ile kenar arasındaki uzaklıktır.'),
    layout('Sağ sütun','Sağa hizalı, 16 piksel boşluklu bir yerleşim hazırlayın.',{align:'Orta',gap:28},{gap:'16',align:'Sağ'},'Ortadaki boşluk değerini seçin.')),
  lesson('afis-katman','🖌','Üst üste gelen nesneleri ayırın','Başlığın üzerine gelen etiketi katman ve konum araçlarıyla düzeltin.',
    layout('Başlığı öne alın','Etiket üstte kalsın. Başlık etiketin önünde görünsün.',{layer:'Etiket',spot:'Üst',size:36},{layer:'Başlık',spot:'Üst'},'Öndeki nesne alttaki nesneyi kapatır.'),
    layout('Çakışmayı kaldırın','Etiketi alt köşeye taşıyın ve kendi katmanını öne getirin.',{layer:'Başlık',spot:'Üst'},{layer:'Etiket',spot:'Alt'},'Öne almakla yerini değiştirmek iki ayrı işlemdir.')),
  lesson('afis-uyarla','📱','Aynı duyuruyu iki ekrana uyarlayın','Dikey telefon ekranı ve yatay bilgi panosu için aynı duyuruyu düzenleyin.',
    layout('Telefon ekranı','Dikey tuval, ortalı metin ve 28 piksel boşluk kullanın.',{gap:4},{shape:'Dikey',align:'Orta',gap:'28'},'Dikey tuvalin yüksekliği genişliğinden fazladır.'),
    layout('Bilgi panosu','Yatay tuvale geçin. Başlığı 36 piksele büyütün ve sola hizalayın.',{shape:'Dikey',align:'Orta'},{shape:'Yatay',size:'36',align:'Sol'},'Yatay alanda büyük başlık için daha fazla yer bulunur.'))
];

const ai=[
  lesson('yz-istek','🤖','Belirsiz isteği netleştirin','Bir duyuru isteğine hedef kitle, uzunluk ve çıktı biçimi ekleyin.',
    cards('İşe yarayan ayrıntılar','İlk kez kursa gelecek yetişkinlere kısa bir SMS hazırlatın. Uygun üç talimatı seçin.','Kaynak · Çarşamba 10.00, Salon 2',
      ['Yeni kursiyerlere hitap et','İki sayfalık rapor yaz','Gün, saat ve salonu koru','En fazla 160 karakter kullan','Yeni etkinlikler uydur'],[0,2,3],'Alıcı, korunacak bilgi ve uzunluğu belirleyin.','İyi bir istek hedefi ve sınırlamaları açıklar.'),
    correction('Biçimi değiştirin','Sadece “herkese” yerine “kursiyerlere”, “rapor” yerine “SMS” yazın.','Kanal değişince metin türünü de güncelleyin.','Herkese kısa bir rapor hazırla.','Kursiyerlere kısa bir SMS hazırla.','Diğer sözcükleri değiştirmeyin.','Aynı kaynaktan farklı kitlelere uygun metin üretilebilir.')),
  lesson('yz-temizle','🛡','Örnek metni kimlik bilgilerinden arındırın','Bir destek isteğini paylaşmadan önce gereksiz kişisel ayrıntıları çıkarın.',
    correction('Kişi adını kaldırın','Ad ve soyadı [Kişi] ile değiştirin. Sorunu koruyun.','Bu örnekte adın çözüm için önemi yok.','Örnek Kaya dosyayı açamıyor.','[Kişi] dosyayı açamıyor.','İki sözcük yerine tek bir [Kişi] yazın.','İş için gerekmeyen kimlik bilgilerini çıkarın.'),
    cards('Teknik destek isteği','Yalnızca hatayı açıklamaya yarayan üç teknik bilgiyi seçin.','Örnek dosyanın boyutu yükleme sınırını aşıyor.',
      ['Kullanıcının ev adresi','Dosya boyutu','Ekrandaki hata metni','Hesap parolası','İzin verilen en büyük boyut'],[1,2,4],'Sorun dosyanın boyutuyla ilgili.','Çözüm için gereken en az veriyi kullanın.')),
  lesson('yz-tablo','📊','Dağınık notları tabloya dönüştürün','Yapay zekâdan tablo isterken sütunları tanımlayın ve satırları kaynağa göre düzeltin.',
    order('Sütun düzeni','Önce ürün, sonra miktar, en son ölçü birimi gelsin.','Her satır bir ürünü gösterecek.',
      ['Birim','Ürün','Miktar'],[1,2,0],'Örnek satır · Elma | 3 | kg','Ayrı sütunlar sıralama ve toplamayı kolaylaştırır.'),
    correction('Karışan birimleri düzeltin','İki satırın sonundaki birimleri düzeltin. Noktalı virgülleri koruyun.','Kaynak · 3 kg elma ve 2 adet defter','Elma;3;adet\nDefter;2;kg','Elma;3;kg\nDefter;2;adet','Elma kg, defter adet olarak sayılıyor.','Sayısal değer ile ölçü birimini birlikte kontrol edin.')),
  lesson('yz-ozet','📝','Uzun bir yazıdan yapılacakları çıkarın','Bir özette son tarih, teslim yeri ve gerekli belgeleri denetleyin.',
    cards('Özette ne eksik?','Kaynakta olup özette yer almayan iki bilgiyi seçin.','Kaynak · Formu 8 Nisan’a kadar danışmaya, bir fotoğrafla teslim edin.<br>Özet · Formu danışmaya teslim edin.',
      ['Teslim yeri','Son tarih','Fotoğraf','Form'],[1,2],'İki metni yan yana okuyun.','Kısa bir özette bile son tarih ve ekler korunmalı.'),
    fill('Takip kaydı','Duyurudan bir iş kaydı çıkarın. Tarihi gün ve ay olarak yazın.','10 Mayıs tarihli duyuru · Katılım listesini 14 Mayıs akşamına kadar sekreterliğe verin.',
      {'Son tarih':'14 Mayıs','Teslim yeri (yalın ad)':'Sekreterlik','Belge adı':'Katılım listesi'},'Duyuru tarihi ile son tarihi ayırın.','Görev, tarih ve teslim yeri birlikte kaydedilir.'))
];

const support=[
  lesson('ses-aygit','🎧','Toplantıda ses yanlış aygıttan geliyor','Giriş ve çıkış aygıtlarını ayırın, uygulama sesini kontrol edin.',
    settings('Kulaklıkla toplantı','Karşı tarafı kulaklıktan dinleyin. Sesiniz masadaki USB mikrofondan gitsin.','Bağlı aygıtlar · Ekran hoparlörü, kulaklık, USB mikrofon',[
      ['Ses çıkışı','Ekran hoparlörü|Kulaklık','Kulaklık'],['Ses girişi','Dahili mikrofon|USB mikrofon','USB mikrofon']
    ],'Çıkış sizin duyduğunuz, giriş ise karşıya giden sestir.','Aygıtları toplantıdan önce ayrı ayrı sınayın.'),
    cards('Sadece tarayıcı sessiz','Sorun yalnızca tarayıcıdaysa kontrol edilecek iki ayarı işaretleyin.','Kulaklıktan müzik geliyor. Tarayıcıdaki video sessiz.',
      ['Video oynatıcısının sessiz düğmesi','Ekran parlaklığı','Ses karıştırıcısında tarayıcı','Mikrofon hassasiyeti'],[0,2],'Diğer sesler çalışıyor.','Tek uygulamadaki sorunu o uygulamanın ses ayarlarından başlayarak araştırın.')),
  lesson('ikinci-ekran','🖥','Projektör ve ikinci ekranı ayarlayın','Ders anlatırken aynı görüntüyü, sunum yaparken ayrı notları gösterin.',
    settings('Görüntü modları','Her durum için uygun ekran modunu belirleyin.','Yansıt aynı görüntüyü gösterir. Genişlet iki ayrı çalışma alanı sağlar.',[
      ['Sınıf ekranımın aynısını görsün','Genişlet|Yansıt','Yansıt'],['Konuşmacı notlarım bende kalsın','Genişlet|Yansıt','Genişlet']
    ],'Notlar için iki ayrı ekran alanı gerekir.','Genişlet modunda sununun hangi ekranda açıldığını ayrıca kontrol edin.'),
    order('Sunum öncesi prova','Önce bağlantıyı, ardından ekran modunu ve son görüntüyü kontrol edin.','Toplantı başlamadan bir deneme slaydı açın.',
      ['İzleyici ekranında sadece slaydı doğrula','Genişlet modunu seç','Projektörü bağla','Konuşmacı görünümünü başlat'],[2,1,3,0],'Prova son adımda dışarıdan kontrol edilir.','Notların izleyiciye görünmediğini kontrol edin.')),
  lesson('arsiv-sorun','🗂','İndirilen arşiv neden açılmıyor?','Yarım kalan indirmeyi tanıyın ve eksik parçaları bulun.',
    cards('Tamamlanmamış indirme','İndirmesi henüz tamamlanmamış iki dosyayı seçin.','Örnek tarayıcı geçici dosyada .part veya .crdownload kullanıyor.',
      ['ders.zip.part','ders.pdf','liste.zip','resim.zip.crdownload'],[0,3],'En sondaki uzantıya bakın.','Yarım dosyayı yeniden adlandırmak eksik veriyi tamamlamaz.'),
    fill('Bölünmüş arşiv','Dört parçanın eksik olanını tam adıyla yazın.','arsiv.001 · arsiv.002 · arsiv.004',{'Eksik parça':'arsiv.003'},'Üçüncü parçayı arayın.','Tüm parçalar aynı klasörde ve doğru adlarla bulunmalı.')),
  lesson('esitleme-sorun','🔗','Bulut eşitleme çakışmasını giderin','Çevrimdışı değişen iki belgede kaybolabilecek bilgileri koruyun.',
    cards('İki kopyayı karşılaştırın','Birleştirilmiş kayıtta bulunması gereken üç bilgiyi seçin.','Bilgisayar · Salon 3, 14.00<br>Bulut · Salon 3, sorumlu Deniz',
      ['Salon 3','14.00','Sorumlu Deniz','Salon 5'],[0,1,2],'İki kopyada ortak olan salonu bir kez kullanın.','Daha yeni dosya tüm eski bilgileri içermeyebilir.'),
    order('Çakışma çözümü','İki dosyayı kaybetmeden tek sürüm hazırlayın.','Eşitleme iki farklı kopya oluşturmuş.',
      ['Eksikleri yeni belgede birleştir','İki sürümü ayrı ayrı sakla','Son belgeyi yeniden açıp doğrula','Farkları karşılaştır'],[1,3,0,2],'Koruyun, karşılaştırın, birleştirin ve doğrulayın.','Son kopyayı kontrol etmeden eski sürümleri kaldırmayın.')),
  lesson('destek-bildir','🛠','Anlaşılır bir arıza kaydı oluşturun','Sorunu başka bir kişinin tekrar deneyebileceği şekilde bildirin.',
    cards('Gerekli bilgiler','Teknik desteğe göndereceğiniz üç yararlı ayrıntıyı seçin.','Sunu PDF olarak dışa aktarılırken hata oluşuyor.',
      ['Program adı ve sürümü','Masaüstü arka planı','Hatanın tam metni','Hatadan hemen önce yapılan işlem','Hesap şifresi'],[0,2,3],'Sorunun nerede, nasıl ve hangi mesajla çıktığını belirtin.','Parola gibi gizli bilgileri destek kaydına koymayın.'),
    correction('Belirsiz ifadeyi düzeltin','“Bir şey” yerine “PDF”, “olmuyor” yerine “yazma izni yok hatası çıkıyor” yazın.','Kısa bir kayıt için dosya türü ve hata yeterli.','Bir şey kaydederken olmuyor.','PDF kaydederken yazma izni yok hatası çıkıyor.','PDF kaydederken ifadesiyle başlayın.','Somut hata metni araştırmayı kolaylaştırır.'))
];

const cases=[
  lesson('gezi-bilet','🗺','Gezi için uygun otobüs biletini bulun','Bütçe, saat ve aktarma şartlarını aynı anda karşılayan seferi seçin.',
    cards('Uygun sefer','En geç 12.00’de varan, aktarmasız ve en fazla 450 TL olan seferleri seçin.','Saatler varış saatidir.',
      ['10.45 · 420 TL · direkt','11.30 · 390 TL · aktarmalı','12.15 · 400 TL · direkt','12.00 · 450 TL · direkt'],[0,3],'12.00 ve 450 TL sınıra dahildir.','Tek bir koşula göre seçim yapmayın.'),
    fill('Yol bütçesi','İki kişi için en ucuz uygun direkt seferi kullanın. Servisi kişi başına bir kez ekleyin.','Bilet seçenekleri 420 ve 450 TL · Servis kişi başı 35 TL',{'İki bilet (TL)':'840','Servis dahil (TL)':'910'},'İki kişilik servis 70 TL.','Kişi başına ve toplu ücretleri ayırın.')),
  lesson('is-ilani','📋','İş ilanına göre başvuru paketi hazırlayın','İlandaki dosya ve konu koşullarını karşılayan bir gönderi hazırlayın.',
    cards('Ekleri ayıklayın','Şartları karşılayan iki eki seçin.','Örnek ilan · PDF özgeçmiş ve PDF çalışma örneği isteniyor. Her ek en fazla 2 MB.',
      ['CV.docx · 1 MB','CV.pdf · 800 KB','Ornek.pdf · 3 MB','Ornek.pdf · 1 MB','Kimlik.jpg · 1 MB'],[1,3],'Her dosyanın uzantısını ve boyutunu ayrı kontrol edin.','İlanda istenmeyen kişisel belgeleri göndermeyin.'),
    fill('Başvuru iletisi','Örnek ilandaki adresi ve konu düzenini uygulayın.','Alıcı · ik@ornek.test<br>Konu düzeni · İlan kodu - Ad Soyad<br>BK42 · Deniz Kaya',{'Alıcı':'ik@ornek.test','Konu':'BK42 - Deniz Kaya'},'Kod ve isim arasına boşluk, kısa çizgi ve boşluk koyun.','Göndermeden önce konu ve alıcıyı ilanla karşılaştırın.')),
  lesson('kurs-yoklama','📊','Kurs yoklaması ve telafi listesi','Katılım kayıtlarından telafiye çağrılacak kişileri belirleyin.',
    cards('Telafi grubu','İki veya daha fazla devamsızlığı olanları seçin.','G geldi, Y yok, İ izinli. İzinli günler devamsızlığa eklenmiyor.',
      ['A01 · G Y G Y','A02 · İ İ Y G','A03 · Y Y Y G','A04 · G G G G'],[0,2],'Y harflerini sayın.','İzinli durumunu ayrı değerlendirin.'),
    fill('Telafi salonu','Kapasiteyi aşmadan gereken oturum sayısını ve son oturumdaki kişi sayısını bulun.','14 kişi · Her oturum en fazla 6 kişi · Önceki oturumlar tamamen dolacak.',{'Oturum sayısı':'3','Son oturum':'2'},'İlk iki oturuma toplam 12 kişi girer.','Kalan kişiler için ayrı bir oturum gerekebilir.')),
  lesson('kargo-izle','🛒','Kayıp kargo için kayıt açın','Sipariş, takip ve destek kodlarını doğru alanlara aktarın.',
    fill('Doğru numarayı bulun','Kargo firmasına takip numarasını, mağazaya sipariş numarasını verin.','Sipariş S-418 · Kargo K-108 · Destek D-212',{'Kargo takibi':'K-108','Mağaza siparişi':'S-418'},'Kodların ön eklerini de girin.','Sipariş ve gönderi farklı kayıtlar olabilir.'),
    order('Sorun takibi','Teslim edildi görünen paketi bulamadınız. Aşamaları sıralayın.','Başvuru kaydını sonuçlanıncaya kadar saklayın.',
      ['Destek numarasını kaydet','Sipariş sayfasından teslim bilgisini incele','Teslim yerini ve teslim alan kişiyi kontrol et','Paket bulunamazsa mağazadan destek iste'],[1,2,3,0],'Kayıt numarası başvurudan sonra oluşur.','Destek kaydıyla sonraki görüşmeye kaldığınız yerden devam edebilirsiniz.')),
  lesson('ikinci-el','📸','İkinci el ilanı hazırlayın','Ürünü açıkça tanıtan fotoğrafları seçip açıklamayı düzeltin.',
    cards('Fotoğraf seçimi','Ürünün durumunu gösteren ve kişisel bilgi içermeyen kareleri seçin.','Satılacak ürün · Çalışan, alt köşesi çizik bir monitör.',
      ['Açık ekran ve sade masa','Ev adresi görünen fatura','Çiziğin yakın çekimi','Özel mesajlar açıkken çekilmiş ekran','Bağlantı girişleri'],[0,2,4],'Kusur ve bağlantıları gösterin. Kişisel bilgileri dışarıda bırakın.','Fotoğraflar ürünün mevcut durumunu göstermelidir.'),
    correction('İlanı doğrulayın','Başlıktaki “Sıfır” ve “kusursuz” ifadelerini “İkinci el” ve “köşesi çizik” olarak düzeltin.','Monitör 24 inç, kullanılmış ve köşesinde çizik var.','Sıfır 24 inç monitör, kusursuz.','İkinci el 24 inç monitör, köşesi çizik.','Ölçüyü koruyun, ürünün durumunu düzeltin.','İlan metni ile fotoğraflar aynı bilgiyi vermelidir.'))
];

// Konu anlatımı önce, bağımsız parkurlar en sonda kalır.
const additions={16:documents,17:team,18:office,19:design,20:ai,21:support,22:cases};
export function expandWeek(w) {
  const lessons=w.lessons.filter(l=>!l.parkur&&!l.test&&!l.id.startsWith('atolye-odev-'));
  const end=w.lessons.filter(l=>!lessons.includes(l));
  const extra=additions[w.no];
  if(w.no===16) lessons.unshift(extra[0]);
  if(w.no===17) lessons.splice(1,0,...extra.slice(0,2));
  if(w.no===19) lessons.unshift(...extra.slice(0,4));
  if(w.no===20) lessons.unshift(...extra.slice(0,2));
  const rest=extra.filter(l=>!lessons.includes(l));
  return {...w,lessons:[...lessons,...rest,...end]};
}
export {cards, order, correction, fill, settings};
