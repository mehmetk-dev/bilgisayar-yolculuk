import {desktopReady,put} from './common.js';
import {meeting} from '../apps/siteler-ofis.js';

function browser(c,url) {
  desktopReady(c);
  const win=c.d.find('browser');
  if(!win)return c.d.open('browser',{url});
  c.d.ensure('browser');
  if(url)win.api.go(url);
  return win;
}
function expenses(c) {
  return put(c,'desktop','giderler.xlsx','file',{calcMode:true,cells:{
    A1:'Gider', B1:'Tutar (TL)', A2:'Çay', B2:'120', A3:'Kurabiye', B3:'80', A4:'Toplam'
  },fmt:{A1:{b:true},B1:{b:true},A4:{b:true}}});
}
const wordHost=h=>['office.com','www.office.com','microsoft365.com'].includes(h);
const documentOK=d=>d?.name.trim().toLocaleLowerCase('tr')===meeting.toLocaleLowerCase('tr') &&
  /cumartesi/i.test(d.text.toLocaleLowerCase('tr')) && /14[.:]00/.test(d.text) && /kütüphane/.test(d.text.toLocaleLowerCase('tr'));
function exportStep(pdf) {
  const format=pdf?'pdf':'docx';
  return {
    title:pdf?'Baskı için PDF hazırlayın':'Word kopyasını indirin',
    html:pdf?'<p>Duyuruyu panoya asacaksınız. Sayfa düzeni korunsun diye <b>Dosya → İndir → PDF belgesi</b> yolunu izleyin.</p>':
      '<p>Şimdi Google Dokümanlar’dasınız. Öğretmeninizin Word’de düzenleyebilmesi için bu kez Google’dan bir Word dosyası indirin. <b>Dosya → İndir</b> menüsünden Microsoft Word biçimini seçin.</p>',
    hint:'Tarayıcının menüsü yerine belgenin sol üstündeki Dosya düğmesini kullanın. '+(pdf?'PDF belgesi (.pdf) seçin.':'Microsoft Word (.docx) seçin.'),
    setup:c=>browser(c),
    on:(e,c)=>{
      if(e.type!=='office-export'||e.host!=='docs.google.com')return false;
      if(e.format===format)return true;
      c.warn(pdf?'Baskı için PDF belgesini seçin.':'Düzenleme için Microsoft Word biçimini seçin.');
      return false;
    },
    done:'Kopya İndirilenler klasörüne kaydedildi. Drive’daki belge yerinde kaldı.'
  };
}

export const officeYoksa={
  id:'office-yoksa',icon:'🆓',title:'Evde Office yoksa: ücretsiz seçenekler',minutes:25,
  stage:'desktop',progressVersion:4,restartOnResume:true,
  desc:'Windows’ta tarayıcıdan Word’e girin, Google Dokümanlar’dan iki kopya indirin ve Calc’ta giderleri hesaplayın.',
  summary:[
    ['Web için Word','office.com üzerinden Microsoft hesabınızla çalışabilirsiniz. Belgelerinizi OneDrive’da bulun.'],
    ['Google Dokümanlar','docs.google.com üzerinde Dosya → İndir ile Word veya PDF kopyası alın.'],
    ['LibreOffice','Writer yazı, Calc tablo, Impress sunu içindir. Kurduktan sonra çevrimdışı çalışabilirsiniz.'],
    ['Dosya biçimleri','Word .docx, Excel .xlsx, PowerPoint .pptx kullanır. Writer .odt, Calc .ods biçiminde de kaydeder.'],
    ['Güvenli kurulum','LibreOffice için libreoffice.org adresini kullanın. Kaynağı belirsiz etkinleştiricileri çalıştırmayın.']
  ],
  steps:[
    {title:'Tarayıcıdan Word’e girin',
      html:'<p>Önce Word’de bir duyuru yazacak, sonra bir kopyasını Google Dokümanlar’da açacaksınız.</p><p>Windows’ta açık tarayıcının <b>adres çubuğuna office.com</b> yazın ve Enter’a basın.</p><p>Bu eğitim masaüstünde örnek hesap açıktır. Gerçek şifre girmeyin. Dosyalar bu dersin içinde kalır.</p>',
      hint:'Adres çubuğunu seçmek için Ctrl + L tuşlarına basın. office.com yazıp Enter’a basın.',
      setup:c=>browser(c),on:e=>e.type==='web-nav'&&wordHost(e.host),done:'Word tarayıcıda açıldı. Kurulum gerekmedi.'},
    {title:'Yeni belge oluşturun',html:'<p>Word ana sayfasında <b>Boş belge</b> seçin.</p>',
      hint:'Sol üstte artı işareti olan beyaz sayfayı seçin.',
      setup:c=>browser(c,'office.com'),on:e=>e.type==='web-nav'&&wordHost(e.host)&&e.path==='/word'},
    {title:'Duyuruyu yazın',html:'<p>Üstteki dosya adını <b>Kurs buluşması</b> olarak değiştirin. Beyaz sayfaya aşağıdaki duyuruyu yazın.</p><p><b>Cumartesi saat 14.00’te kütüphanede buluşuyoruz.</b></p>',
      hint:'Belge 1 yazısını seçip değiştirin. Metinde Cumartesi, 14.00 ve kütüphane bilgileri olsun.',
      setup:c=>browser(c,'office.com/word'),on:e=>e.type==='office-document'&&wordHost(e.host)&&documentOK(e),
      done:'Duyuru OneDrive’a kaydedildi. Sonraki adımda Word’de kalıp bilgisayara bir kopya indireceksiniz.'},
    {title:'Word’den bir kopya indirin',
      html:'<p>Şu anda <b>Web için Word</b> açık. Aynı metni başka bir programda deneyeceğiz. Bunun için önce bir dosya indirelim.</p><p>Sol üstten <b>Dosya → Bir kopyasını indir</b> seçeneğine tıklayın.</p>',
      hint:'Word’ün mavi çubuğunun hemen altındaki Dosya düğmesini kullanın. PDF seçmeyin.',
      setup:c=>browser(c,'office.com/word'),
      on:e=>e.type==='office-export'&&wordHost(e.host)&&e.format==='docx'&&documentOK(e),
      done:'Kurs buluşması.docx İndirilenler klasöründe. Asıl belge OneDrive’da duruyor.'},
    {title:'Google Dokümanlar’a geçin',
      html:'<p>Word’de işimiz bitti. <b>Google Dokümanlar</b> da tarayıcıda çalışan bir yazı programıdır. Şimdi indirdiğiniz dosyayı orada açacağız.</p><p>Tarayıcının üstündeki adres çubuğuna tıklayın. <b>docs.google.com</b> yazıp <b>Enter</b> tuşuna basın.</p>',
      hint:'Ctrl + L ile adres çubuğunu seçebilirsiniz. Adresi beyaz belgeye yazmayın.',
      setup:c=>browser(c),
      on:e=>e.type==='web-nav'&&e.host==='docs.google.com'&&e.path==='/',
      done:'Google Dokümanlar açıldı. Word dosyasını henüz seçmediniz.'},
    {title:'İndirdiğiniz belgeyi açın',
      html:'<p><b>Dosya aç</b> ekranında İndirilenler bölümünü bulun. <b>Kurs buluşması.docx</b> satırına tıklayın.</p><p>Bu alıştırmada dosya seçme ve yükleme işlemi tek ekrandadır.</p>',
      hint:'Dosya görünmüyorsa office.com/word adresinde Dosya → Bir kopyasını indir seçeneğini kullanıp docs.google.com adresine dönün.',
      setup:c=>browser(c),
      on:e=>e.type==='office-import'&&e.host==='docs.google.com'&&documentOK(e),
      done:'Duyurunun kopyası Google Drive’da açıldı. Buradaki değişiklikler Word’deki asıl belgeyi etkilemez.'},
    exportStep(false),exportStep(true),
    {title:'İndirdiğiniz PDF’yi açın',html:'<p>İndirilenler klasöründe <b>.pdf</b> uzantılı duyuruya çift tıklayıp sayfa düzenini kontrol edin.</p>',
      hint:'Dosya Gezgini’nde PDF simgesini bulun. İki kez hızlıca tıklayın.',
      setup:c=>{c.d.closeAll();c.d.open('explorer',{folder:'downloads'});},
      on:(e,c)=>e.type==='app-open'&&e.app==='pdf'&&c.d.fs.get(e.args?.node)?.parent==='downloads'&&
        c.d.fs.get(e.args.node).name.toLocaleLowerCase('tr').startsWith(meeting.toLocaleLowerCase('tr'))},
    {title:'Çevrimdışı çalışın',html:'<p>İnternet kesildi. Masaüstündeki <b>giderler.xlsx</b> dosyasına çift tıklayın. Kurulu LibreOffice Calc ile açılacak.</p>',
      hint:'Masaüstünde giderler adlı hesap tablosunu bulun.',
      setup:c=>{c.d.closeAll();expenses(c);},
      on:(e,c)=>e.type==='app-open'&&e.app==='sheet'&&e.args?.node===expenses(c).id},
    {title:'Giderleri toplayıp kaydedin',
      html:'<p>Calc’ta <b>B4</b> hücresine tıklayın. <b>=B2+B3</b> yazıp Enter’a basın. Toplam 200 TL olunca <b>Kaydet</b> düğmesini kullanın.</p>',
      hint:'B sütunu ile 4. satırın kesiştiği hücreyi seçin. Formül = işaretiyle başlar. Ctrl + S ile de kaydedebilirsiniz.',
      setup:c=>{if(!c.d.find('sheet'))c.d.openNode(expenses(c));},
      on:(e,c)=>{
        if(e.type!=='xl-save'||e.name!=='giderler.xlsx')return false;
        const cell=c.d.find('sheet')?.api.cell('B4');
        if(cell?.value===200&&/^=(B2\+B3|B3\+B2|(SUM|TOPLA)\(B2:B3\))$/.test(cell.raw.toUpperCase().replace(/\s/g,'')))return true;
        c.warn('B4 hücresine =B2+B3 formülünü girip tekrar kaydedin.');return false;
      },done:'Giderler toplamını formülle hesapladınız ve tabloya kaydettiniz.'},
    {final:true,title:'Buluşma dosyalarınız',html:'<p>İndirilenler’deki Word ve PDF kopyalarını açabilirsiniz. Hesap tablosu masaüstünde, kaynak belge Belgeler içindeki OneDrive klasöründedir.</p>',
      setup:c=>{c.d.closeAll();c.d.open('explorer',{folder:'downloads'});}}
  ]
};
