import { desktopReady, put } from './common.js';
import { task, field, select, pdf, poster } from './atolye.js';
import { BELEDIYE_HOST } from '../apps/siteler-belge.js';
import { BANKA_HOST, BANKA_SIFRE, FATURA_BANKA } from '../apps/siteler-banka.js';
import { KURS_TC } from '../apps/siteler-gunluk.js';

const lower = s => String(s ?? '').trim().toLocaleLowerCase('tr');
const action = (title, text, hint, on, setup) => ({title,html:'<p>'+text+'</p>',hint,on,setup});
const event = (type, match = () => true) => (e,c) => e.type === type && match(e,c);
const state = check => (_,c) => check(c);
const open = app => c => c.d.ensure(app);
const cell = (c,key) => c.d.find('sheet')?.api?.cell(key) || {};
const word = c => c.d.find('word')?.api?.info().blocks || [];
const slides = c => c.d.find('slides')?.api?.info().slides || [];
const formula = (c,key,total,refs) => {
  const {raw,value} = cell(c,key);
  const f=String(raw).toUpperCase().replace(/[\s$]/g,'');
  return value===total && f.startsWith('=') && refs.every(r=>f.includes(r));
};
const file = (name,ext) => e => [name,name+'.'+ext].includes(lower(e.name));
const save = (type,name,ext,ready=()=>true) => action('Dosyayı kaydetme', 'Çalışmayı <b>'+name+'</b> adıyla kaydedin.',
  'Dosya menüsünde Farklı Kaydet seçeneğini kullanın.',event(type,(e,c)=>file(name,ext)(e)&&ready(c)));
const text = (title,target,hint) => task(title,'Örnek metni noktalama ve büyük harflere dikkat ederek yazın.',target,[
  field('Metin',v=>v===lower(target),'Harfleri, sayıları ve boşlukları kontrol edin.')
],hint,'',(root,[input])=>{
  input.onpaste=e=>e.preventDefault();
  input.ondrop=e=>e.preventDefault();
  return ()=>input.value.trim()===target ? '' : 'Büyük ve küçük harfleri kontrol edin.';
});
const folderOpen = id => (e,c) => (e.type==='nav' && e.folder===id) ||
  (e.type==='app-open' && e.app==='explorer' && c.d.find('explorer')?.api?.folder===id);
const move = side => action('Pencereyi taşıma','Dosya Gezgini penceresini belirgin biçimde <b>'+side+'</b> sürükleyin.',
  'Ekranı kaplıyorsa önce eski boyutuna döndürün. Başlık çubuğunu tutup sürükleyin.',
  event('win-move',e=>e.app==='explorer' && e.dx*(side==='sağa'?1:-1)>35),open('explorer'));
const namedFolder = (c,name) => c.d.fs.children('docs').find(n=>n.type==='folder'&&lower(n.name)===lower(name));
const create = name => action('Klasör oluşturma','Belgeler içinde <b>'+name+'</b> adlı bir klasör oluşturun.',
  'Dosya Gezgini → Belgeler → Yeni → Klasör.',state(c=>!!namedFolder(c,name)));
const titleOf = (c,i,t) => lower(slides(c)[i]?.title)===lower(t);
const calculate = (a,b) => action('Hesaplama',`Hesap Makinesi’nde <b>${a} + ${b}</b> işlemini yapın.`,
  'C ile temizleyin. İki sayıyı aralarına + koyarak girin ve = düğmesine basın.',event('calc-result',(e,c)=>{
    if(e.value===a+b && +e.a===a && +e.b===b) return true;
    c.warn('Sayıları verilen sırada girin ve toplama işlemini kontrol edin.');
  }),open('calc'));

function practical(no,seed) {
  const pick = (...options) => options[seed%options.length];
  const n=10+seed%80, a=101+seed%250, b=21+seed%50;
  const [dir,label]=pick(['docs','Belgeler'],['pictures','Resimler'],['downloads','İndirilenler']);
  const side=pick('sağa','sola');
  const day=pick('Salı','Cuma','Pazar'), hour=['11.00','14.30','16.00'][Math.floor(seed/3)%3];
  const topic=pick('Kitap','Çiçek','Kahve');
  const photo='portre-'+n+'.jpg';
  const amount=pick(25,35,45);
  const desktop = (name,steps,setup) => ({name,steps,setup,stage:'desktop'});
  const scene = (name,steps) => ({name,steps,stage:'scene'});
  switch(no) {
    case 1: return desktop('Masaüstünde bir iş günü',[
      action('Program açma','Hesap Makinesi’ni açın.','Masaüstündeki simgeye çift tıklayın.',event('app-open',e=>e.app==='calc')),
      calculate(a,b),
      action('Küçültme','Hesap Makinesi’ni kapatmadan görev çubuğuna indirin.','Pencerenin sağ üstündeki — düğmesini kullanın.',event('win-min',e=>e.app==='calc'),open('calc')),
      action('Çöpe atma','Masaüstündeki <b>eski not.txt</b> dosyasını Geri Dönüşüm Kutusu’na sürükleyin.','Dosyayı sol tuşla tutup Geri Dönüşüm Kutusu simgesinin üzerine bırakın.',(e)=>((e.type==='drop'&&e.to==='recycle')||e.type==='delete')&&e.name==='eski not.txt',c=>{put(c,'desktop','eski not.txt','file','Eski not');}),
      move(side),
      action('Sağ tıklama','Masaüstünün boş yerinde sağ tık menüsünü açın.','Gerekirse pencereleri önce küçültün.',event('context',e=>e.kind==='desktop')),
      action('Pencereleri kapatma','Küçültülenler dahil tüm açık pencereleri kapatın.','Görev çubuğundan geri getirip ✕ ile kapatın.',event('win-close',(_,c)=>!c.d.wins.length),c=>{if(!c.d.wins.length)c.d.ensure('calc');}),
      action('Güvenli kapatma','Alıştırma ekranındaki bilgisayarı menüden kapatın. Gerçek bilgisayar açık kalsın.','Başlat → Güç → Kapat.',event('power',e=>e.state==='off'))
    ]);
    case 2: return scene('Müşteri kartı girişi',[
      text('Ad ve soyad',pick('İpek Çelik','Özgür Şen','Çağrı Gül'),'Büyük harf için Shift tuşunu basılı tutun.'),
      text('Adres',`Çınar Sokak No: ${n}/2`,'İki nokta, boşluk ve eğik çizgiye dikkat edin.'),
      text('E-posta adresi',`kurs${n}@ornek.test`,'Türkçe Q klavyede @ için AltGr + Q kullanın.'),
      text('Tarih ve saat',`29.10.2026 - ${hour}`,'Nokta ve iki nokta (Shift + .) işaretlerine dikkat edin.'),
      text('Tutar ve indirim',`Toplam: ${amount * 10},50 TL (%20)`,'Yüzde için Shift + 5, parantez için Shift + 8 ve 9 kullanın.')
    ]);
    case 3: return scene('Duyuru metnini düzeltme',[
      edit('Fazla sözcüğü silin',`Salon ${n} bugün bugün açık.`,`Salon ${n} bugün açık.`,'İkinci bugün sözcüğünü ve yanındaki boşluğu seçip silin.'),
      edit('Tarihi düzeltin',`Pazartesi saat 09.00`,`${day} saat ${hour}`,'Ctrl + A ile tamamını seçip yeni metni yazabilirsiniz.'),
      edit('Satırı çoğaltın',`Kayıt ${n}`,`Kayıt ${n}\nKayıt ${n}`,'Ctrl + A, Ctrl + C, End, Enter, Ctrl + V sırasını deneyin.',true)
    ]);
    case 4: return scene('Çalışma masasını bağlama',[
      connect('Görüntü ve ses',pick(['HDMI kablosu','HDMI'],['Kulaklık (3,5 mm)','Ses çıkışı']),['HDMI','Ses çıkışı','Ethernet']),
      connect('Çevre birimi',pick(['USB-A fare','USB-A'],['Ağ kablosu','Ethernet']),['USB-A','HDMI','Ethernet']),
      connect('Kasanın içi',pick(['Bellek modülü','RAM yuvası'],['İşlemci','İşlemci soketi']),['RAM yuvası','İşlemci soketi','SATA']),
      connect('Depolama ve çevre',pick(['Sabit disk (SSD)','SATA'],['Harici yazıcı','USB-A']),['SATA','USB-A','HDMI']),
      connect('Yazılım türü',pick(['Windows 11','Sistem yazılımı'],['Kelime İşlemci (Word)','Uygulama yazılımı']),['Sistem yazılımı','Uygulama yazılımı','Donanım'])
    ]);
    case 5: return desktop('Pencereler arasında çalışın',[
      action('Başlat menüsü','Not Defteri’ni Başlat menüsünden açın.','Masaüstü simgesi yerine Başlat listesini kullanın.',event('start-open',e=>e.app==='notepad')),
      action('İkinci pencere','Not Defteri açıkken Dosya Gezgini’ni açın.','Görev çubuğundaki klasör simgesini kullanın.',event('app-open',(e,c)=>e.app==='explorer'&&!!c.d.find('notepad')),open('notepad')),
      move(side),
      action('Görev çubuğu','Dosya Gezgini’ni küçültüp görev çubuğundan geri getirin.','— ile küçültün, klasör simgesine tıklayın.',(e,c)=>{
        if(e.app!=='explorer')return false;
        if(e.type==='win-min')c.s.min=true;
        return e.type==='win-restore'&&c.s.min;
      },open('explorer')),
      action('Görev Yöneticisi','Görev Yöneticisi’ni açın.','Ctrl + Shift + Esc tuşlarına basın ya da görev çubuğuna sağ tıklayıp Görev Yöneticisi’ni seçin.',event('app-open',e=>e.app==='taskmgr'))
    ]);
    case 6: {
      const name='Arşiv '+n;
      return desktop('İndirilenleri düzenleyin',[
        create(name),
        ...[['liste.txt','docs',name],['bahçe.jpg','pictures','Resimler'],['not.txt','docs','Belgeler']].map(([f,id,to],i)=>
          action('Taşıma · '+f,`İndirilenler’den <b>${f}</b> dosyasını ${i===0?'Belgeler → ':''}<b>${to}</b> içine taşıyın. Kaynakta kopyası kalmasın.`,
          'Ctrl + X ile kesin. Hedef klasörde Ctrl + V kullanın.',state(c=>{
            const dest=i? id:namedFolder(c,name)?.id;
            return dest && c.d.fs.find(dest,f) && !c.d.fs.find('downloads',f);
          }),c=>{if(!i)put(c,'docs',name,'folder');}))
      ],c=>{c.L.files={};for(const f of ['liste.txt','bahçe.jpg','not.txt'])c.L.files[f]=put(c,'downloads',f).id;});
    }
    case 7: return desktop('Paint ve Ayarlar uygulaması',[
      action('Çerçeve','Paint’te en az 120 × 80 piksel bir dikdörtgen çizin.','Şekillerden dikdörtgeni seçip geniş bir alan çizin.',event('paint-shape',e=>e.shape==='rect'&&e.w>=120&&e.h>=80),open('paint')),
      action('Başlık',`Metin aracıyla <b>${topic} Günü</b> yazın ve metin kutusunun dışına tıklayın.`,'A simgesini seçip resme tıklayın.',event('paint-text',e=>lower(e.text)===lower(topic+' Günü')),open('paint')),
      save('save','kart-'+n,'png'),
      action('Ekran parlaklığı','Ayarlar’da ekran parlaklığını <b>60 ile 80</b> arasına getirin.','Başlat → Ayarlar → Sistem → Ekran → Parlaklık çubuğu.',event('setting',(e,c)=>e.key==='brightness'&&c.d.settings.brightness>=60&&c.d.settings.brightness<=80)),
      action('Koyu mod','Ayarlar’da <b>Koyu modu</b> açın.','Ayarlar → Kişiselleştirme → Renkler → Koyu mod.',event('toggle',e=>e.key==='dark'&&e.on))
    ]);
    case 8: {
      const form=pick('su abonelik başvuru formu','çevre temizlik talep formu');
      return desktop('Belediyeden belge indirme',[
        action('Siteyi bulun',`İnternet uygulamasında <b>${BELEDIYE_HOST}</b> adresine gidin.`,'Adresi üst çubuğa yazıp Enter’a basın.',event('web-nav',e=>e.host===BELEDIYE_HOST)),
        action('Doğru belge',`Örnek belediyeden <b>${form}</b> dosyasını PDF olarak indirin.`,'Form ve dilekçeler bölümünü açın.',event('download',e=>lower(e.name)===form+'.pdf')),
        action('Dosyanın konumu','İndirilenler klasörünü açın.','Dosya Gezgini veya indirme listesindeki Klasörde göster seçeneğini kullanın.',(e,c)=>folderOpen('downloads')(e,c)||e.type==='download-folder'&&e.folder==='downloads')
      ]);
    }
    case 9: return desktop('E-postayı ekle yanıtlayın',[
      action('Gelen ileti','E-posta uygulamasında Bilgisayar Hocası’nın “Bu haftaki ders” iletisini açın.','Gelen Kutusu’nda göndereni arayın.',event('mail-open',e=>e.key==='hoca')),
      action('Yanıt hazırlama','Bu iletiye yanıt vermek için yazma alanını açın.','İletiyi açın ve Yanıtla düğmesini kullanın.',event('mail-compose',e=>e.reply)),
      action('Doğru eki gönderme',`Hocanın iletisine yanıt olarak <b>Kayıt ${n}</b> yazın. Belgeler’den <b>liste-${n}.txt</b> dosyasını ekleyip gönderin.`,'Dosya ekle → Belgeler. Yanlış gönderirseniz özgün iletiyi açıp tekrar yanıtlayın.',event('mail-send',(e,c)=>{
        if(e.replyKey==='hoca'&&lower(e.body).trim().split('\n')[0].trim()==='kayıt '+n&&e.attachments.length===1&&e.attachments[0]==='liste-'+n+'.txt')return true;
        c.warn('İlk satırı, ek dosyasını ve doğru iletiye yanıt verdiğinizi kontrol edin.');
      }))
    ],c=>{put(c,'docs','liste-'+n+'.txt','file','Kayıt '+n);put(c,'docs','eski-liste.txt');});
    case 10: {
      const heading=c=>{const h=word(c).find(x=>x.text.trim());return lower(h?.text)==='kurs müdürlüğüne'&&h.bold&&h.align==='center';};
      const request=c=>word(c).some(x=>lower(x.text)===lower(day+' günü '+n+' kişilik salon talep ediyorum.'));
      return desktop('Word ile salon talep dilekçesi',[
        action('Kurum başlığı','Kelime İşlemci’de ilk satıra <b>Kurs Müdürlüğüne</b> yazın. Kalın ve ortalı yapın.','Başlığı seçin. Ctrl + B ve Ctrl + E kullanın.',state(heading)),
        action('Talep metni',`Yeni bir satıra <b>${day} günü ${n} kişilik salon talep ediyorum.</b> yazın.`,'Başlığın sonunda Enter’a basın.',state(request)),
        save('doc-save','talep-'+n,'docx',c=>heading(c)&&request(c)),
        action('PDF kopyası',`Belgeyi <b>talep-${n}.pdf</b> adıyla PDF olarak kaydedin.`,'Dosya → PDF olarak kaydet.',event('doc-pdf',(e,c)=>file('talep-'+n,'pdf')(e)&&heading(c)&&request(c)))
      ]);
    }
    case 11: {
      const list=c=>['ekmek','süt','elma'].every((x,i)=>lower(cell(c,'A'+(i+1)).raw)===x&&cell(c,'B'+(i+1)).value===[15,amount,n][i]);
      const sum=c=>{
        const {raw,value}=cell(c,'B4');
        const expr=String(raw).toUpperCase().replace(/[\s$]/g,'');
        if(value!==15+amount+n)return false;
        if(expr==='=TOPLA(B1:B3)')return true;
        const refs=expr.match(/^=TOPLA\((B[123][;,]B[123][;,]B[123])\)$/);
        return expr.startsWith('=') && (refs?refs[1].split(/[;,]/):expr.slice(1).split('+')).sort().join(',')==='B1,B2,B3';
      };
      return desktop('Market sepetini hesaplayın',[
      action('Alışveriş listesi',`Hesap Tablosu’nda A1:A3’e Ekmek, Süt, Elma yazın. B1:B3’e sırasıyla 15, ${amount}, ${n} girin.`,'Her ürünü ayrı satıra yazın.',state(list)),
      action('Genel toplam','B4 hücresinde üç tutarı formülle toplayın.','B4’e =TOPLA(B1:B3) yazın.',state(sum)),
      save('xl-save','sepet-'+n,'xlsx',c=>list(c)&&sum(c))
    ]);
    }
    case 12: {
      const titles=[topic+' Günü',day+' '+hour,'Salon '+n];
      const ready=c=>{
        const deck=c.d.find('slides')?.api.info();
        return deck?.slides.length===3 && deck.theme!=='beyaz' && titles.every((t,i)=>lower(deck.slides[i].title)===lower(t))
          && deck.slides[1].items.some(item=>lower(item)==='kayıt masası');
      };
      return desktop('Üç slaytlık program',[
        action('Kapak',`Sunu’da ilk başlık <b>${titles[0]}</b> olsun.`,'İlk slaydın başlık kutusunu kullanın.',state(c=>titleOf(c,0,titles[0]))),
        action('Program',`İkinci slayda <b>${titles[1]}</b> başlığını ve <b>Kayıt masası</b> maddesini ekleyin.`,'Başlık ve içerik düzeninde yeni slayt ekleyin.',state(c=>titleOf(c,1,titles[1])&&slides(c)[1].items.some(item=>lower(item)==='kayıt masası'))),
        action('Tema ve kayıt',`Üçüncü başlık <b>${titles[2]}</b> olsun. Beyaz dışında bir tema seçin. Üç slaytı <b>program-${n}</b> adıyla kaydedin.`,'Tasarım → Tema. Dosya → Farklı Kaydet.',event('ppt-save',(e,c)=>file('program-'+n,'pptx')(e)&&ready(c))),
        action('Gösteri','Üç slaytı baştan sona gösterip sonuncuda çıkın.','F5, sağ ok ile ilerleyin ve son slaytta Esc kullanın.',event('ppt-show-exit',(e,c)=>
          e.from===0&&!e.rehearse&&e.allSeen&&(e.finished||e.at===2)&&ready(c)))
      ]);
    }
    case 13: return desktop('Başvuru fotoğrafı hazırlayın',[
      action('Fotoğrafı açma',`Paint içinde Resimler’den <b>${photo}</b> dosyasını açın.`,'Paint → Dosya → Aç.',event('open',(e,c)=>e.name===photo&&c.d.active?.app==='paint')),
      action('Orantılı küçültme','Fotoğrafın oranını koruyarak 800 × 600 piksele küçültün.','Yeniden boyutlandır → yüzde 50. En boy oranını koruyun.',event('paint-resize',e=>e.w===800&&e.h===600&&e.keep)),
      action('Yeni kopya',`800 × 600 boyutundaki resmi <b>aday-${n}</b> adıyla kaydedin.`,'Farklı Kaydet → PNG veya JPEG.',event('save',e=>e.w===800&&e.h===600&&[file('aday-'+n,'png'),file('aday-'+n,'jpg')].some(f=>f(e)))),
      action('Yol tarifi','Haritalar uygulamasında (harita.ornek.com) <b>Kültür Merkezi</b> için <b>toplu taşıma</b> yol tarifi alın.','Tarayıcıda harita.ornek.com adresine gidin, Nereye kutusuna Kültür Merkezi yazıp Toplu taşıma seçin.',event('map-route',e=>e.to==='kultur'&&e.mode==='bus'))
    ],c=>put(c,'pictures',photo,'file',{emoji:'👤',bg:['#c8e6c9','#bbdefb'],w:1600,h:1200}));
    case 14: {
      const f=FATURA_BANKA;
      return desktop('Randevu ve fatura işlemleri',[
        action('Randevu',`Benzetimde mhrs.gov.tr üzerinden randevu alın. Örnek kimlik <b>${KURS_TC}</b>, telefon <b>0555 123 45 ${n}</b>. Gerçek bilgi kullanmayın.`,'Randevu al → klinik, hastane, gün ve uygun saat seçin. Zorunlu alanları tamamlayın.',event('appointment')),
        action('Randevu belgesi','Randevunun PDF belgesini indirin.','Onay sayfasının altını kontrol edin.',event('mhrs-pdf')),
        action('Doğru abone',`Örnek bankada <b>${BANKA_HOST}</b> adresini açın. Kimlik ${KURS_TC}, örnek şifre ${BANKA_SIFRE}. ${f.kurum} için <b>${f.no}</b> numaralı faturayı sorgulayın.`,'Ödemeler → Fatura Öde. Kurumu ve numarayı kontrol edin.',event('bill-query',e=>e.found&&e.mine)),
        action('Örnek ödeme',`Ad ${f.ad} (ekranda AH*** YI***), tutar ${f.tutar} TL ise benzetimde ödemeyi tamamlayın.`,'Öde düğmesinden sonra alıştırmadaki SMS kodunu kullanın.',event('bill-paid'))
      ]);
    }
    default: return advanced(no,n,amount,day,hour,topic,pick,scene,desktop);
  }
}

function edit(title,initial,target,hint,copy=false) {
  return task(title,'Metni örneğe uygun biçimde düzenleyin.'+(copy?' İkinci satırı kopyalayıp yapıştırarak oluşturun.':''),
    '<b>Hedef</b><br>'+target.replace('\n','<br>'),[],hint,'',(el)=>{
      el.innerHTML='<label>Düzenlenecek metin<textarea rows="4"></textarea></label>';
      const box=el.querySelector('textarea');
      box.value=initial;
      let copied=false,pasted=false;
      box.oncopy=()=>{copied=box.value.slice(box.selectionStart,box.selectionEnd).trim()===initial.trim();};
      box.onpaste=e=>{pasted=copied&&e.clipboardData?.getData('text/plain').trim()===initial.trim();};
      return ()=>box.value.trim()!==target?'Düzenlediğiniz metni hedefle karşılaştırın.':copy&&!pasted?'İlk satırı seçip kopyalayın ve ikinci satıra yapıştırın.':'';
    });
}

function connect(title,[device,port],options) {
  return task(title,'Önce parçayı, sonra uyumlu bağlantı noktasını seçin.',device,[],
    'Bağlantı adını ve kullanım amacını karşılaştırın.','',el=>{
      el.innerHTML='<button type="button">'+device+'</button><div class="at-sayfa">'+options.slice().sort(()=>Math.random()-.5).map(s=>'<button type="button">'+s+'</button>').join('')+'</div><output></output>';
      const out=el.querySelector('output');
      let selected=false,choice='';
      el.firstChild.onclick=()=>{
        selected=true;
        el.firstChild.classList.add('on');
        el.firstChild.setAttribute('aria-pressed','true');
        out.textContent=device+' → ?';
      };
      for(const btn of el.querySelectorAll('.at-sayfa button'))btn.onclick=()=>{
        if(!selected){out.textContent='Önce parçayı seçin.';return;}
        choice=btn.textContent;
        out.textContent=device+' → '+choice;
      };
      return ()=>choice===port?'':'Bağlantı noktasını kontrol edin.';
    });
}

function advanced(no,n,amount,day,hour,topic,pick,scene,desktop) {
  const order='sipariş-'+n;
  const number=(label,v)=>field(label,String(v),'“'+label+'” değerini verilen bilgilerle karşılaştırın.');
  const message=(title,body,answer,hint)=>task(title,'Örnek iletinin gerektirdiği işlemi belirleyin.',body,[
    select('İşlem','Şüpheli bildir|Takvime ekle|Ayrı kanaldan doğrula',answer,'Gönderenin kim olduğunu ve sizden ne istendiğini kontrol edin.')
  ],hint,'');
  switch(no){
    case 15: {
      const inbox = [
      message('Kargo bildirimi',`“Paket ${n} için kart şifrenizi bu mesaja yanıt olarak iletin.”`,'Şüpheli bildir','Bir kargo firması kart şifresi istemez.'),
      message('Tanıdık bir isim',`“Telefonum değişti, ben kuzeninim. Bugün ${n}00 TL yollar mısın?”`,'Ayrı kanaldan doğrula','Kişiyi önceden bildiğiniz numaradan arayın.'),
      message('Kurs duyurusu',`Eğitmeninizin sınıfta doğruladığı duyuru: “${day} ${hour}, Salon ${n}.”`,'Takvime ekle','Duyuru doğrulanmış ve bir etkinlik saati bildiriyor.')
      ];
      const offset=n%3;
      inbox.forEach((s,i)=>{s.review=topics[no].split(' ')[i];});
      return scene('Şüpheli iletileri ayıklayın',inbox.slice(offset).concat(inbox.slice(0,offset)));
    }
    case 16:return scene('Dosya teslimi için PDF düzenleyin',[
      pdf('Sıra ve yön',`Önce Kapak ${n}, sonra Ek. Sayfaları dik hale getirin.`,[['Ek',pick(90,180,270)],['Kapak '+n,180]],['Kapak '+n,'Ek'],'Oklarla sıralayın. Üçgen yukarı bakmalı.'),
      pdf('Özel notu ayırma','Dik halde yalnızca Form ve ardından Makbuz kalsın.',[['Makbuz',180],['İç not'],['Form',pick(180,270)]],['Form','Makbuz'],'İç notu silip formu ilk sıraya taşıyın.'),
      task('Boyut denetimi','Toplam yükleme sınırı 1000 KB. Başka kaç KB ekleyebilirsiniz?',`Form ${n*5} KB · Makbuz 240 KB`,[number('Kalan KB',760-n*5)],'İki boyutu toplayıp sınırdan çıkarın.','')
    ]);
    case 17: {
      const cap=n+pick(8,10,12,14,16);
      return scene('Kurs başvurularını planlayın',[
        task('Kayıt alanları','Tek oturum seçilecek. Alanı zorunlu yapın. Başlığı örnekteki gibi yazın.',`Grup ${n} - Oturum tercihi`,[
          field('Başlık','Grup '+n+' - Oturum tercihi','Grup numarasını ve başlığı kontrol edin.'),
          select('Yanıt biçimi','Birden çok seçim|Tek seçim|Uzun metin','Tek seçim','Her kişi bir kez katılacak.'),
          select('Zorunlu','Hayır|Evet','Evet','Boş yanıta izin vermeyin.')
        ],'Tek seçim ve Evet kullanın.',''),
        task('Yanıt özeti','İptalleri düşüp boş yer sayısını hesaplayın.',`Kapasite ${cap} · Başvuru ${n} · İptal 3`,[number('Kesin kayıt',n-3),number('Boş yer',cap-(n-3))],'Önce kayıt sayısından iptalleri çıkarın.',''),
        task('İzin düzenleme','Yalnızca yorum bırakmasına izin verilen kişiye uygun rolü verin.','Koordinatör öneri bırakacak. Kayıtlar değişmemeli.',[
          select('Yetki','Görüntüleyici|Yorumcu|Düzenleyici','Yorumcu','Hem okuma hem yorum yetkisi gerekli.')
        ],'Yorumcu rolünü seçin.','')
      ]);
    }
    case 18:return desktop('Mağazanın stok ve değer raporu',[
      action('Stok verileri',`Hesap Tablosu’nda A1’e Kalem, B1’e açılış stoku ${n}, C1’e gelen 12, D1’e satılan 8, E1’e birim fiyat ${amount} girin.`,'Aynı satırda sağa ilerlemek için Tab kullanın.',state(c=>lower(cell(c,'A1').raw)==='kalem'&&[n,12,8,amount].every((x,i)=>cell(c,'BCDE'[i]+'1').value===x))),
      action('Kalan stok','F1’de kalanı hücrelerle hesaplayın.','B1’e C1 eklenir, D1 çıkarılır.',state(c=>formula(c,'F1',n+4,['B1','C1','D1']))),
      action('Stok değeri','G1’de kalanı birim fiyatla çarpın.','F1 ve E1 hücrelerini çarpın.',state(c=>formula(c,'G1',(n+4)*amount,['F1','E1']))),
      save('xl-save','stok-'+n,'xlsx',c=>formula(c,'F1',n+4,['B1','C1','D1'])&&formula(c,'G1',(n+4)*amount,['F1','E1']))
    ]);
    case 19:return scene('Etkinlik için iki görsel ve baskı provası hazırlayın',[
      poster(topic+' Buluşması',day+' '+hour,'Kare',topic==='Kahve'?'Fincan':topic,'PNG'),
      poster(topic+' Buluşması',day+' '+hour,'Dikey',topic==='Kahve'?'Fincan':topic,'PDF'),
      pdf('Baskı provası','Eski taslağı çıkarın. Önce Davetiye, sonra Kroki gelsin; tüm sayfalar dik olsun.',[['Kroki',pick(90,180,270)],['Eski taslak'],['Davetiye',180]],['Davetiye','Kroki'],'Eski taslağı silin, Davetiye’yi en üste alın ve üçgenler yukarı bakana kadar döndürün.')
    ]);
    case 20:return scene('Yapay zekâ raporunu denetleyin',[
      task('Kaynak karşılaştırması','Sadece asıl kayda göre alanları düzeltin. Yazılmayan bilgi için Belirtilmedi girin.',
        `Asıl kayıt · ${day}, Salon ${n}<br>Model · Pazartesi 12.00, Salon ${n+1}`,[
          field('Gün',day,'Kaynakta yazan günü girin.'),number('Salon numarası',n),field('Saat','Belirtilmedi','Kaynakta saat yok.')
        ],'İlk satır tek kaynaktır.',''),
      task('Hesap hatası','Eksik aralığı TOPLA işleviyle düzeltin. Sonucu ayrıca yazın.',
        `C3 = ${n}, C4 = 10, C5 = ${amount}<br>Önerilen formül =TOPLA(C3:C4)`,[
          field('Formül',v=>['=topla(c3:c5)','=topla(c3;c4;c5)'].includes(v.replace(/[\s$]/g,'')),'İlk ve son satırı kontrol edin.'),number('Sonuç',n+10+amount)
        ],'C3 ile C5 arasındaki tüm hücreleri kullanın.',''),
      task('Sınama','C4 iki katına çıkarsa yeni sonuç ne olur?',`C3 = ${n} · C4 = 10 · C5 = ${amount}`,[number('Yeni sonuç',n+20+amount)],'Yalnızca 10 değerini ikiyle çarpın.','')
    ]);
    case 21:return scene('Üç destek talebini çözün',[
      task('Depolama','Dosyayı alabilecek yazılabilir hedefi seçip kalan alanı belirtin.',`Dosya ${n} MB · A salt okunur, 200 MB · B yazılabilir, 100 MB · C yazılabilir, 5 MB`,[
        select('Hedef','A|B|C','B','Boyut ve yazma izni birlikte gerekli.'),number('Kalan MB',100-n)
      ],'B sürücüsünün boş alanından dosyayı çıkarın.',''),
      task('Yanlış program','Bundan sonra faturalar her seferinde uygun okuyucuyla açılsın.',`Fatura-${n}.pdf, Paint ile açılıyor.`,[
        select('Program','Paint|PDF okuyucu|Hesap tablosu','PDF okuyucu','Uzantıyı kontrol edin.'),select('Kapsam','Bir kez|Her zaman','Her zaman','Kalıcı seçim istendi.')
      ],'PDF okuyucuyu varsayılan yapın.',''),
      task('Yanlış hesap','Davet edilen hesabı yazın ve belgeyi kapalı tutun.',`Davet kurs${n}@ornek.test · Açık hesap ev@ornek.test`,[
        field('Kullanılacak hesap',`kurs${n}@ornek.test`,'Davet adresini kontrol edin.'),select('Erişim','Herkes|Davetliler','Davetliler','Paylaşımı genişletmeyin.')
      ],'Davet edilen adrese geçin.','')
    ]);
    case 22:return desktop('Büroda sipariş teslimi',[
      create(order),
      action('Sipariş satırı',`Hesap Tablosu’nda A1’e Kutu, B1’e adet ${n}, C1’e fiyat ${amount} girin.`,'Her birini ayrı hücreye yazın.',state(c=>lower(cell(c,'A1').raw)==='kutu'&&cell(c,'B1').value===n&&cell(c,'C1').value===amount)),
      action('Teklif toplamı','D1’de adet ve birim fiyatı formülle çarpın.','Çarpma işareti yıldızdır.',state(c=>formula(c,'D1',n*amount,['B1','C1']))),
      action('Arşivleme',`Tabloyu Belgeler → <b>${order}</b> içinde <b>kutu-${n}</b> adıyla kaydedin.`,'Farklı Kaydet ile doğru klasörü seçin. Eksikse klasörü oluşturun.',event('xl-save',(e,c)=>{
        if(file('kutu-'+n,'xlsx')(e)&&!!e.folder&&e.folder===namedFolder(c,order)?.id)return true;
        c.warn(`Belgeler → ${order} klasörüne kutu-${n}.xlsx adıyla kaydedin.`);
      })),
      action('Siparişi iletme',`Yalnızca <b>ahmet@ornek.com</b> adresine <b>${order}</b> konusunda yazın. İletiye sadece toplamı ve TL yazın. <b>kutu-${n}.xlsx</b> dosyasını ekleyin.`,
        'Örneğin tutar 100 ise mesaj alanına 100 TL yazın. Yanlış gönderirseniz yeni ileti oluşturun.',event('mail-send',(e,c)=>{
          const body=lower(e.body).replace(/(\d)\.(\d{3})(?!\d)/g,'$1$2').replace(/[\s.!]+/g,'');
          if(e.toList.length===1&&lower(e.toList[0])==='ahmet@ornek.com'&&!e.cc.length&&!e.bcc.length&&lower(e.subject)===order&&body===n*amount+'tl'&&e.attachments.length===1&&lower(e.attachments[0])==='kutu-'+n+'.xlsx')return true;
          c.warn('Alıcıyı, konuyu, toplamı ve eki kontrol edin.');
        }))
    ]);
  }
}

// Her görevden, aynı haftadaki ilgili anlatıma dönüş.
const topics = {
  1:'fare2 pencereler pencereler surukle pencereler fare2 pencereler ackapa',
  2:'klavye isaretler klavye rakamlar isaretler', 3:'secme secme kisayol-yarisi', 4:'portlar portlar parcalar portlar donanim',
  5:'masaustu masaustu yan-yana masaustu gorev', 6:'klasor-agaci dosyalar dosyalar dosyalar',
  7:'paint tebrik-karti paint ayarlar temalar', 8:'adres internet internet', 9:'eposta eposta-iletme eposta',
  10:'dilekce dilekce dilekce belge-gonder', 11:'hesap1 hesap1 hesap1', 12:'sunu slayt-duzen sunu sunu-ani',
  13:'foto-boyut foto-boyut foto-boyut harita', 14:'randevu randevu fatura-ode fatura-ode',
  15:'kisisel-veri sosyal-medya-guvenlik sosyal-medya-guvenlik', 16:'sayfa-atolyesi sayfa-atolyesi tarama-kontrol',
  17:'anket-kur anket-kur surum-gecmisi', 18:'stok-takibi stok-takibi tedarik-parkur stok-takibi',
  19:'tasarim-kare tasarim-baski tasarim-baski', 20:'yapay-zeka-kaynak yapay-zeka-formul yapay-zeka-formul',
  21:'dosya-kilitli varsayilan-program destek-parkur', 22:'ofis-teslim ofis-teslim ofis-teslim ofis-teslim ofis-teslim'
};

// Sınavın adımları aynı deneme boyunca aynı örnek verilerle oluşturulur.
export function examFor(no) {
  const {name,stage}=practical(no,0);
  const exam={
    id:'uygulama-'+no, icon:'🎯', title:'Uygulama sınavı · '+name, stage, exam:true,
    desc:'Bağımsız görevler · Süre sınırı yok · Başarı puanı 70/100', minutes:15,
    restartOnResume:stage==='desktop',
    prepare(seed){
      const {steps,setup}=practical(no,seed);
      exam.setup=setup;
      const intro=`<p>${steps.length} görev var. İşlemleri alıştırma alanında yapın. Sonuçlar otomatik kontrol edilir.</p>
        <p>İpucu açarsanız o görevin puanının %80’ini alabilirsiniz. Geçtiğiniz görev 0 puandır. Geri dönüş yoktur. 70 puanla başarılı olursunuz.</p>
        <p>Süre sınırı yok. ${stage==='desktop'?'Masaüstü sıfırlandığı için sınavı tek oturumda bitirin.':''}</p>`;
      exam.steps=[{title:name,html:intro,setup:stage==='desktop'?c=>{desktopReady(c);c.d.closeAll();}:undefined,
        scene:stage==='scene'?el=>{el.className='sc sc-info';el.textContent='🎯 '+name;}:undefined},
        ...steps.map((s,i)=>({...s,review:s.review || topics[no].split(' ')[i],points:no===12?[20,20,25,35][i]:no===1?[10,15,10,10,15,10,15,15][i]:Math.floor(100/steps.length)+(i<100%steps.length?1:0)})),
        {title:'Uygulama karnesi',final:true,scene:el=>{el.className='sc sc-info';el.innerHTML='<div class="sc-big">📋</div><p>Sonucunuzu ve tekrar önerilerini inceleyin.</p>';}}];
    }
  };
  exam.prepare(0);
  return exam;
}

export function examResult(exam,p) {
  const rows=exam.steps.slice(1,-1).map((s,i)=>{
    const r=p.stats?.[i+1]||{};
    const earned=r.skipped||!p.stats?.[i+1]?0:r.h?Math.round(s.points*.8):s.points;
    return {title:s.title,earned,max:s.points,h:!!r.h,w:r.w||0,t:r.t||0};
  });
  const sum=k=>rows.reduce((total,r)=>total+Number(r[k]),0);
  const score=sum('earned');
  return {rows,score,hints:sum('h'),warnings:sum('w'),seconds:sum('t'),completed:rows.filter(r=>r.earned).length,
    level:score>=85?'Çok iyi':score>=70?'Başarılı':score>=50?'Biraz daha pratik gerekli':'Konuyu tekrar çalışın'};
}
