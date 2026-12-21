import { desktopReady, put } from './common.js';
import { task, field, select, pdf, poster } from './atolye.js';
import { BELEDIYE_HOST } from '../apps/siteler-belge.js';
import { BANKA_HOST, BANKA_SIFRE, FATURA_BANKA } from '../apps/siteler-banka.js';
import { KURS_TC } from '../apps/siteler-gunluk.js';
import { CANVA_HOST } from '../apps/siteler-canva.js';
import { YZ_HOST } from '../apps/siteler-yz.js';
import { ILOVEPDF_HOST } from '../apps/siteler-ilovepdf.js';
import { GFORMS_HOST } from '../apps/siteler-gforms.js';

const lower = s => String(s ?? '').trim().toLocaleLowerCase('tr');
const action = (title, text, hint, on, setup) => ({title,html:'<p>'+text+'</p>',hint,on,setup});
const event = (type, match = () => true) => (e,c) => e.type === type && match(e,c);
const state = check => (_,c) => check(c);
const open = app => c => c.d.ensure(app);
const cell = (c,key) => c.d.find('sheet')?.api?.cell(key) || {};
const wordInfo = c => c.d.find('word')?.api?.info();
const word = c => wordInfo(c)?.blocks || [];
const deckInfo = c => c.d.find('slides')?.api?.info();
const slides = c => deckInfo(c)?.slides || [];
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
      const docName = `etkinlik-${n}.docx`;
      const docTitle = `${topic} Günü Duyurusu`;
      const docHtml = `<p>${docTitle}</p>
<p>Halk Eğitim Merkezi bünyesinde ${day} günü saat ${hour} itibarıyla ${n} kişilik salonda ${lower(topic)} etkinliği düzenlenecektir. Katılım ücretsiz olup tüm kursiyerlerimiz davetlidir.</p>
<p>Etkinlik süresince aşağıdaki oturum planı uygulanacaktır. Katılımcıların başlangıç saatinden on beş dakika önce salonda bulunmaları rica olunur.</p>
<table class="wd-t"><tr><td>Oturum</td><td>Saat</td><td>Salon</td></tr><tr><td>Açılış</td><td>${hour}</td><td>Salon ${n}</td></tr><tr><td>Atölye</td><td>15.00</td><td>Salon ${n}</td></tr></table>`;
      const near = (x, y) => Math.abs((x || 0) - y) < 0.06;
      const opened = c => { const d = wordInfo(c); return d?.folder === 'docs' && lower(d.fileName) === lower(docName); };
      const headingOk = c => {
        const h = word(c).find(x => lower(x.text) === lower(docTitle));
        const szOk = h?.sizes?.length ? h.sizes.every(s => near(s, 14)) : h?.size === 14;
        return !!(h && h.bold && h.align === 'center' && szOk);
      };
      const bodyOk = c => {
        const blks = word(c);
        const p1 = blks.find(x => lower(x.text).includes('düzenlenecektir'));
        const p2 = blks.find(x => lower(x.text).includes('rica olunur'));
        return !!(p1 && p2 && [p1, p2].every(p => p.align === 'justify' && near(p.lh, 1.5)));
      };
      const listOk = c => word(c).some(x => (x.tag === 'UL' || x.tag === 'OL') && (x.items || []).filter(s => s.trim()).length >= 2);
      const tableOk = c => !!wordInfo(c)?.table?.headShade;
      const pageOk = c => {
        const d = wordInfo(c);
        const l = d?.layout;
        const mgOk = l?.margin === 'normal' || (l?.margin === 'ozel' && ['top', 'bottom', 'left', 'right'].every(k => near(l.mg?.[k], 2.5)));
        return !!(mgOk && d?.pageNum);
      };
      return desktop('Word ile resmî duyuru ve çizelge', [
        action('Belgeyi açma', `Belgeler klasöründeki <b>${docName}</b> belgesini Kelime İşlemci’de açın.`, 'Dosya Gezgini → Belgeler → dosyaya çift tıklayın. Ya da Kelime İşlemci → Dosya → Aç.', state(opened)),
        action('Başlık biçimlendirme', `İlk satırdaki <b>${docTitle}</b> başlığını <b>kalın</b>, <b>ortalı</b> ve <b>14 punto</b> yapın.`, 'Başlığı seçin; Giriş sekmesinden Kalın (Ctrl + B), Ortala (Ctrl + E) ve yazı tipi boyutunu 14 yapın.', state(headingOk)),
        action('Paragraf düzeni', 'İki gövde paragrafını <b>iki yana yaslayın</b> ve <b>1,5 satır aralığı</b> verin.', 'İki paragrafı seçip Giriş → İki Yana Yasla (Ctrl + J) ve Satır Aralığı → 1,5 seçin.', state(bodyOk)),
        action('Madde listesi', 'Belgeye en az <b>2 maddelik</b> bir <b>madde işaretli veya numaralı liste</b> ekleyin (ör. Kimlik, Kalem).', 'Yeni bir satıra geçip Giriş → Madde İşaretleri veya Numaralandırma düğmesine basın; her maddeden sonra Enter.', state(listOk)),
        action('Tablo başlığı', 'Belgedeki tablonun <b>ilk satırındaki</b> (Oturum, Saat, Salon) tüm hücreleri <b>gölgelendirin</b>.', 'Tablonun ilk satırındaki üç hücreyi seçip Tablo Tasarımı → Gölgelendirme menüsünden bir renk seçin.', state(tableOk)),
        action('Sayfa düzeni ve numara', 'Kenar boşluklarını <b>Normal (2,5 cm)</b> yapın ve sayfanın altına <b>sayfa numarası</b> ekleyin.', 'Düzen → Kenar Boşlukları → Normal. Ardından Ekle → Sayfa Numarası → Sayfanın Altı.', state(pageOk)),
        save('doc-save', 'duyuru-' + n, 'docx', headingOk),
        action('PDF kopyası', `Düzenlenen belgeyi <b>duyuru-${n}.pdf</b> adıyla <b>PDF</b> olarak kaydedin.`, 'Dosya → PDF olarak kaydet.', event('doc-pdf', (e, c) => file('duyuru-' + n, 'pdf')(e) && headingOk(c)))
      ], c => { put(c, 'docs', docName, 'file', { html: docHtml, layout: { margin: 'dar' } }); });
    }
    case 11: {
      const sheetName = `satis-${n}.xlsx`;
      const qty = [10, 4, 2, 5];
      const price = [amount + 30, 25, 300 + (seed % 5) * 10, 20 + (seed % 4) * 5];
      const tots = qty.map((q, i) => q * price[i]);
      const grand = tots.reduce((s, v) => s + v, 0);
      const avg = grand / tots.length;
      const seedCells = {
        A1: 'Ürün', B1: 'Adet', C1: 'Birim Fiyat', D1: 'Tutar', E1: 'Durum',
        A2: 'Defter', B2: String(qty[0]), C2: String(price[0]),
        A3: 'Kalem', B3: String(qty[1]), C3: String(price[1]),
        A4: 'Çanta', B4: String(qty[2]), C4: String(price[2]),
        A5: 'Dosya', B5: String(qty[3]), C5: String(price[3]),
        A6: 'Genel Toplam', A7: 'Ortalama'
      };
      const opened = c => lower(cell(c, 'A1').raw) === 'ürün' && cell(c, 'B2').value === qty[0] && cell(c, 'C2').value === price[0];
      const rowsOk = c => tots.every((t, i) => formula(c, 'D' + (i + 2), t, ['B' + (i + 2), 'C' + (i + 2)]));
      const sumOk = c => {
        const { raw, value } = cell(c, 'D6');
        const expr = String(raw).toLocaleUpperCase('tr').replace(/[\s$]/g, '');
        if (value !== grand || !expr.startsWith('=')) return false;
        if (expr === '=TOPLA(D2:D5)') return true;
        return ['D2', 'D3', 'D4', 'D5'].every(r => expr.includes(r));
      };
      const avgOk = c => {
        const { raw, value } = cell(c, 'D7');
        const expr = String(raw).toLocaleUpperCase('tr').replace(/[\s$]/g, '');
        return typeof value === 'number' && Math.abs(value - avg) < 0.01 && expr.startsWith('=') && expr.includes('ORTALAMA(') && expr.includes('D2') && expr.includes('D5');
      };
      const ifOk = c => tots.every((t, i) => {
        const r = i + 2;
        const { raw, value } = cell(c, 'E' + r);
        const expr = String(raw).toLocaleUpperCase('tr').replace(/[\s$]/g, '');
        return expr.startsWith('=') && expr.includes('EĞER(') && expr.includes('D' + r) && lower(value) === (t >= 500 ? 'yüksek' : 'normal');
      });
      const fmtOk = c => ['A1', 'B1', 'C1', 'D1', 'E1'].every(a => cell(c, a).bold) && [2, 3, 4, 5, 6, 7].every(r => cell(c, 'D' + r).f === 'tl');
      const chartOk = c => !!c.d.find('sheet')?.api?.chart;
      return desktop('Satış ve bütçe tablosu analizi', [
        action('Tabloyu açma', `Belgeler klasöründeki <b>${sheetName}</b> dosyasını Hesap Tablosu’nda açın.`, 'Dosya Gezgini → Belgeler → dosyaya çift tıklayın. Ya da Hesap Tablosu → Dosya → Aç.', (e, c) => opened(c) || (e.type === 'xl-open' && lower(e.name) === lower(sheetName))),
        action('Tutar formülü', '<b>D2:D5</b> hücrelerinde her ürün için <b>Adet × Birim Fiyat</b> tutarını formülle hesaplayın.', 'D2 hücresine =B2*C2 yazıp Enter’a basın; sonra D5’e kadar aşağı doldurun.', state(rowsOk)),
        action('Genel toplam', '<b>D6</b> hücresinde dört ürünün toplam tutarını <b>TOPLA</b> formülüyle hesaplayın.', 'D6’ya =TOPLA(D2:D5) yazın ya da ∑ Otomatik Toplam düğmesini kullanın.', state(sumOk)),
        action('Ortalama tutar', '<b>D7</b> hücresinde dört ürünün ortalama tutarını <b>ORTALAMA</b> formülüyle hesaplayın.', 'D7 hücresine =ORTALAMA(D2:D5) yazıp Enter’a basın.', state(avgOk)),
        action('Koşullu değerlendirme', '<b>E2:E5</b> hücrelerinde tutarı <b>500 ve üzeri</b> olanlar için <b>"Yüksek"</b>, diğerleri için <b>"Normal"</b> yazdıran <b>EĞER</b> formülünü kurun.', 'E2’ye =EĞER(D2>=500;"Yüksek";"Normal") yazıp Enter’a basın; sonra E5’e kadar aşağı doldurun.', state(ifOk)),
        action('Başlık ve para biçimi', 'Başlık satırını (<b>A1:E1</b>) <b>kalın</b> yapın ve tutarları (<b>D2:D7</b>) <b>TL para birimi</b> biçimine çevirin.', 'A1:E1’i seçip Kalın (Ctrl + B) yapın. D2:D7’yi seçip ₺ Para Birimi düğmesine basın.', state(fmtOk)),
        action('Grafik ekleme', 'Tablodaki verileri görselleştirmek için bir <b>grafik</b> (sütun, çizgi veya pasta) ekleyin.', 'Ürün ve tutar hücrelerini seçip araç çubuğundan Sütun grafiği düğmesine basın.', state(chartOk)),
        save('xl-save', 'rapor-' + n, 'xlsx', c => rowsOk(c) && sumOk(c))
      ], c => { put(c, 'docs', sheetName, 'file', { cells: seedCells, fmt: {}, colW: { 0: 14, 1: 8, 2: 12, 3: 12, 4: 12 } }); });
    }
    case 12: {
      const picName = `etkinlik-${n}.jpg`;
      const titles = [topic + ' Günü', 'Program', 'Etkinlik Alanı', 'Salon ' + n];
      const subText = day + ' ' + hour;
      const deckCore = c => {
        const d = deckInfo(c);
        return !!(d && d.slides.length === 4 && d.theme && d.theme !== 'beyaz' && titles.every((t, i) => lower(d.slides[i].title) === lower(t)));
      };
      const themeNumOk = c => {
        const d = deckInfo(c);
        return !!(d && d.theme && d.theme !== 'beyaz' && (d.slideNum || d.hf?.num));
      };
      const fxOk = c => {
        const s = slides(c);
        return s.length === 4 && s.every(x => x.trans && x.trans !== 'none') && s.some(x => (x.anim && x.anim !== 'none') || (x.anims && x.anims.length > 0));
      };
      return desktop('Dört slaytlık tanıtım sunusu', [
        action('Kapak slaytı', `Sunu’da ilk slaydın başlığını <b>${titles[0]}</b>, alt başlığını <b>${subText}</b> yapın.`, 'İlk slayttaki başlık ve alt başlık kutularına tıklayıp yazın.', state(c => titleOf(c, 0, titles[0]) && lower(slides(c)[0]?.sub) === lower(subText))),
        action('İçerik slaytı', `<b>Başlık ve içerik</b> düzeninde ikinci slayt ekleyin; başlığı <b>${titles[1]}</b> olsun ve altına en az <b>3 madde</b> yazın.`, 'Giriş → Yeni Slayt → Başlık ve içerik. Her maddeden sonra Enter’a basın.', state(c => titleOf(c, 1, titles[1]) && (slides(c)[1]?.items?.length || 0) >= 3)),
        action('Resimli slayt', `Üçüncü slayt ekleyin; başlığı <b>${titles[2]}</b> olsun ve Resimler klasöründeki <b>${picName}</b> resmini bu slayda ekleyin.`, `Giriş → Yeni Slayt. Ardından Ekle → Resim → ${picName} → Aç.`, state(c => titleOf(c, 2, titles[2]) && !!slides(c)[2]?.img)),
        action('Kapanış slaytı', `Dördüncü slayt ekleyin; başlığı <b>${titles[3]}</b> olsun. Sunuda toplam <b>4 slayt</b> bulunmalı.`, 'Soldan 3. slayda tıklayın, Giriş → Yeni Slayt ile dördüncü slaytı ekleyin.', state(c => slides(c).length === 4 && titleOf(c, 3, titles[3]))),
        action('Tema ve slayt numarası', 'Beyaz dışında bir <b>tasarım teması</b> seçin ve slaytlara <b>slayt numarası</b> ekleyin.', 'Tasarım sekmesinden bir tema seçin. Ardından Ekle → Slayt Numarası (veya Üstbilgi ve Altbilgi) ile numaraları açın.', state(themeNumOk)),
        action('Geçiş ve animasyon', '<b>Tüm slaytlara</b> bir <b>geçiş efekti</b> uygulayın ve en az bir slayda <b>animasyon</b> ekleyin.', 'Geçişler → bir efekt seçip Tümüne Uygula. Sonra Animasyonlar sekmesinden bir nesneye/slayda efekt verin.', state(fxOk)),
        save('ppt-save', 'program-' + n, 'pptx', deckCore),
        action('Gösteri', 'Dört slaytı baştan sona <b>slayt gösterisi</b> olarak izleyip son slaytta çıkın.', 'F5 ile gösteriyi başlatın, sağ ok ile ilerleyin ve son slaytta Esc kullanın.', event('ppt-show-exit', (e, c) =>
          e.from === 0 && !e.rehearse && e.allSeen && (e.finished || e.at === 3) && deckCore(c)))
      ], c => { put(c, 'pictures', picName, 'file', { emoji: '🏛️', bg: ['#ffe0b2', '#90caf9'] }); });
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
    case 16:return desktop('Canva ile etkinlik duyurusu hazırlayın',[
      action('Canva’yı açın',`Tarayıcıda <b>${CANVA_HOST}</b> adresine gidin.`,'Tarayıcıyı açıp adres çubuğuna www.canva.com yazın.',event('web-nav',e=>e.host===CANVA_HOST),open('browser')),
      action('Şablon seçin','Sol paneldeki Şablonlar’dan herhangi bir hazır şablon seçin.','Şablonlar sekmesinden bir karta tıklayın.',event('canva-template')),
      action('Başlığı düzenleyin',`Metin sekmesinden ana başlığı <b>${topic} Günü</b> yapıp güncelleyin.`,'Sol rayda T Metin → Ana başlık → Metni güncelle.',event('canva-text',e=>lower(e.title).includes(lower(topic+' günü')))),
      action('PNG indirin',`Tasarımı <b>duyuru-${n}.png</b> adıyla, okunaklı renklerle PNG olarak indirin.`,'Paylaş / İndir → Dosya adı: duyuru-'+n+' → PNG → İndir.',event('canva-download',(e,c)=>{
        if(e.ext==='png'&&lower(e.name)==='duyuru-'+n+'.png'&&e.contrast>=4.5)return true;
        c.warn('Okunaklı renklerle duyuru-'+n+'.png adında PNG olarak indirin.');
      }))
    ]);
    case 17:return desktop('Yapay zekâ ve Excel ile gider kontrolü',[
      action('Dijital Yardımcı’yı açın',`Tarayıcıda <b>${YZ_HOST}</b> adresine gidin.`,'Tarayıcı adres çubuğuna gemini.google.com yazın.',event('web-nav',e=>e.host===YZ_HOST),open('browser')),
      action('Formül isteyin','Dijital Yardımcı’dan <b>Excel formülü</b> isteyin.','“📗 Excel formülü iste” düğmesini kullanıp Gönder’e basın.',event('ai-ask',e=>e.intent==='formul')),
      action('Doğru toplamı kurun',`Hesap Tablosu’nda B1’e ${n}, B2’ye 10, B3’e ${amount} girin ve B4’te <b>=TOPLA(B1:B3)</b> formülüyle toplamı hesaplayın.`,'B4 hücresine =TOPLA(B1:B3) yazıp Enter’a basın.',state(c=>cell(c,'B1').value===n&&cell(c,'B2').value===10&&cell(c,'B3').value===amount&&formula(c,'B4',n+10+amount,['B1','B3'])),open('sheet')),
      save('xl-save','gider-'+n,'xlsx',c=>formula(c,'B4',n+10+amount,['B1','B3']))
    ]);
    case 18:return desktop('Büroda sipariş teslimi',[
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
    case 19:return desktop('iLovePDF ile iki belgeyi birleştirin',[
      action('iLovePDF’yi açın',`Tarayıcıda <b>${ILOVEPDF_HOST}</b> adresine gidin.`,'Tarayıcı adres çubuğuna www.ilovepdf.com yazın.',event('web-nav',e=>e.host===ILOVEPDF_HOST),open('browser')),
      action('PDF Birleştir aracını seçin','Ana sayfadan <b>PDF Birleştir</b> kartına tıklayın.','Kırmızı ikonlu PDF Birleştir kartına basın.',event('ilp-tool',e=>e.tool==='merge')),
      action('İki PDF’yi seçin',`Belgeler’deki <b>Kapak-${n}.pdf</b> ve <b>Ek-${n}.pdf</b> dosyalarını seçin.`,'PDF dosyalarını seç → iki dosyayı işaretleyip Tamam’a basın.',event('ilp-pick',e=>e.tool==='merge'&&e.files.includes(`Kapak-${n}.pdf`)&&e.files.includes(`Ek-${n}.pdf`))),
      action('Birleştirip indirin','Dosyaları birleştirip oluşan PDF’yi indirin.','Sağ alttan PDF Birleştir → ardından İndir düğmesine basın.',event('ilp-download',e=>e.tool==='merge'))
    ],c=>{
      put(c,'docs',`Kapak-${n}.pdf`,'file',{format:'pdf',sizeKb:380,pages:[`<h3>Kapak ${n}</h3><p>Başvuru kapağı</p>`]});
      put(c,'docs',`Ek-${n}.pdf`,'file',{format:'pdf',sizeKb:440,pages:[`<h3>Ek ${n}</h3><p>Başvuru eki</p>`]});
    });
    case 20:return desktop('Google Formlar ile etkinlik kaydı kurun',[
      action('Google Formlar’ı açın',`Tarayıcıda <b>${GFORMS_HOST}</b> adresine gidin.`,'Tarayıcı adres çubuğuna forms.google.com yazın.',event('web-nav',e=>e.host===GFORMS_HOST||e.host==='docs.google.com'),open('browser')),
      action('Form başlığı',`Formun başlığını <b>${topic} Kayıt ${n}</b> yapın.`,'En üstteki mor şeritli karttaki başlık kutusuna yazın.',event('gforms-title',e=>lower(e.title).includes(lower(`${topic} kayıt ${n}`)))),
      action('Zorunlu soru ekleyin','Yeni bir soru ekleyin ve <b>Zorunlu</b> anahtarını açın.','＋ Yeni soru ekle → kartın sağ altındaki Zorunlu anahtarını açın.',event('gforms-question',e=>e.required&&e.id>=2)),
      action('Kısa bağlantıyı kopyalayın','Gönder penceresinden <b>URL’yi kısalt</b> kutusunu işaretleyip bağlantıyı kopyalayın.','Sağ üstten Gönder → URL’yi kısalt → Bağlantıyı kopyala.',event('gforms-copy',e=>e.short))
    ]);
  }
}

// Her görevden, aynı haftadaki ilgili anlatıma dönüş.
const topics = {
  1:'fare2 pencereler pencereler surukle pencereler fare2 pencereler ackapa',
  2:'klavye isaretler klavye rakamlar isaretler', 3:'secme secme kisayol-yarisi', 4:'portlar portlar parcalar portlar donanim',
  5:'masaustu masaustu yan-yana masaustu gorev', 6:'klasor-agaci dosyalar dosyalar dosyalar',
  7:'paint tebrik-karti paint ayarlar temalar', 8:'adres internet internet', 9:'eposta eposta-iletme eposta',
  10:'dilekce dilekce belge-duzen apartman-duyuru tablo-ince sayfa-duzeni dilekce belge-gonder',
  11:'hesap1 hesap2 hesap1 hesap3 hesap4 excel-bicim hesap3 hesap1',
  12:'sunu slayt-duzen sunu slayt-duzen sunu-kurallar animasyon sunu sunu-ani',
  13:'foto-boyut foto-boyut foto-boyut harita', 14:'randevu randevu fatura-ode fatura-ode',
  15:'kisisel-veri sosyal-medya-guvenlik sosyal-medya-guvenlik',
  16:'canva-giris canva-giris canva-giris canva-afis',
  17:'yapay-zeka yz-excel-kontrol yz-excel-kontrol yz-excel-kontrol',
  18:'ofis-teslim ofis-teslim ofis-teslim ofis-teslim ofis-teslim',
  19:'ilovepdf-birlestir ilovepdf-birlestir ilovepdf-birlestir ilovepdf-birlestir',
  20:'gforms-kur gforms-kur gforms-kur gforms-yanit-paylas'
};

// Sınavın adımları aynı deneme boyunca aynı örnek verilerle oluşturulur.
export function examFor(no) {
  const {name,stage}=practical(no,0);
  const exam={
    id:'uygulama-'+no, icon:'🎯', title:'Uygulama sınavı · '+name, stage, exam:true,
    desc:'Bağımsız görevler · Süre sınırı yok · Başarı puanı 70/100', minutes:[10,11,12].includes(no)?25:15,
    restartOnResume:stage==='desktop',
    prepare(seed){
      const {steps,setup}=practical(no,seed);
      exam.setup=setup;
      const intro=`<p>${steps.length} görev var. İşlemleri alıştırma alanında yapın. Sonuçlar otomatik kontrol edilir.</p>
        <p>İpucu açarsanız o görevin puanının %80’ini alabilirsiniz. Geçtiğiniz görev 0 puandır. Geri dönüş yoktur. 70 puanla başarılı olursunuz.</p>
        <p>Süre sınırı yok. ${stage==='desktop'?'Masaüstü sıfırlandığı için sınavı tek oturumda bitirin.':''}</p>`;
      exam.steps=[{title:name,html:intro,setup:stage==='desktop'?c=>{desktopReady(c);c.d.closeAll();}:undefined,
        scene:stage==='scene'?el=>{el.className='sc sc-info';el.textContent='🎯 '+name;}:undefined},
        ...steps.map((s,i)=>({...s,review:s.review || topics[no].split(' ')[i],points:no===1?[10,15,10,10,15,10,15,15][i]:Math.floor(100/steps.length)+(i<100%steps.length?1:0)})),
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
