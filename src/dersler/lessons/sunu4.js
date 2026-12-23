// 12. hafta ek dersleri: Asıl Slayt ile bütün sunuyu bir kerede değiştirmek, slayda tablo ve grafik eklemek;
// yönlendirmesiz Sunu parkuru (hazır sunuyu tamamlayıp PDF olarak kaydetmek).
import { K, desktopReady, maxed, norm, put } from './common.js';
import { rehberSoru } from './kalip.js';

const P = (c) => c.d.find('slides')?.api;
const info = (c) => P(c)?.info() || { slides: [], master: {}, theme: 'beyaz' };
const li = (...a) => a.map((t) => `<li>${t}</li>`).join('');
const sl = (layout, o = {}) => ({ layout, title: '', sub: '', body: '', body2: '', img: null, trans: 'none', art: null, anim: { effect: 'none', start: 'click' }, auto: 0, imgSize: 'M', ...o });
// Sunuda bir şey değişince (her ppt- olayında) durumu yeniden yoklar
const durum = (test) => ({ check: (c) => !!P(c) && !!test(c), on: (ev, c) => ev.type.startsWith('ppt-') && !!test(c) });
const hucre = (t, r, k) => norm(t?.[r]?.[k] || '');

const TOPLANTI = {
  theme: 'beyaz',
  slides: [
    sl('title', { title: 'Ekim Ayı Toplantısı', sub: 'Dernek üyelerine bilgilendirme' }),
    sl('content', { title: 'Gündem', body: li('Geçen ayın özeti', 'Gezi önerileri', 'Aidatlar') }),
    sl('only', { title: 'Gezi önerileri' }),
    sl('only', { title: 'Kim nereye gitmek istiyor?' }),
    sl('content', { title: 'Aidatlar', body: li('Aylık aidat 100 ₺', 'Son ödeme: ayın 15\'i', 'Banka hesabı panoda') }),
  ],
};

export const asilSlayt = {
  id: 'asil-slayt', icon: '🎨', title: 'Asıl Slayt; slayda tablo ve grafik', minutes: 40, stage: 'desktop',
  desc: 'Logo, alt bilgi, renk ve yazı tipini bütün slaytlara tek seferde vermek; tablo ve grafik eklemek.',
  summary: [
    ['Görünüm → 🎨 Asıl Slayt', 'Bütün slaytların ortak görünüşü; burada yapılan her şey tüm slaytlara uygulanır'],
    ['Asıl Slayt\'ta Ekle → Resim', 'Logo: bir kez eklenir, her slaytta aynı yerde görünür'],
    ['Asıl slayttaki Alt Bilgi kutusu', 'Kurum adı; görünmesi için Ekle → Üst Bilgi ve Alt Bilgi → Alt bilgi işaretlenir'],
    ['Asıl başlığa tıkla → Giriş → Yazı Tipi Rengi', 'Bütün başlıkların rengi bir kerede'],
    ['Asıl Slayt → Yazı Tipleri', 'Bütün slaytların yazı tipi bir kerede'],
    ['✖ Asıl Görünümü Kapat', 'Normal slaytlara döner; yazılar olduğu gibi kalır'],
    ['Ekle → ▦ Tablo', 'Sütun × satır seçilir; ilk satır başlıktır'],
    [K('Tab') + ' (tabloda)', 'Sonraki hücre; son hücrede yeni satır açar. ' + K('Shift', 'Tab') + ' geri gider'],
    ['Ekle → 📊 Grafik', 'Açılan küçük tabloya kategori ve değer yazılır; grafik kendiliğinden çizilir'],
    ['Sütun / Pasta', 'Sütun: karşılaştırma; Pasta: bütünün payları (yüzde)'],
  ],
  steps: [
    {
      title: 'Dernek toplantısı',
      html: `<p>Emekliler derneğinin <b>Ekim toplantısı</b> için 5 slaytlık bir sunu hazır. Başkan şunu istedi: <i>“Her slaydın köşesinde dernek logosu, altında derneğin adı olsun; başlıklar koyu mavi olsun.”</i></p>
        <p>Beş slaydı tek tek değiştirmek yerine hepsini bir kerede değiştireceğiz. Bunun yeri <b>Asıl Slayt</b>: bütün slaytların ortak kalıbı.</p>`,
      setup: (c) => {
        desktopReady(c); c.d.closeAll();
        put(c, 'pictures', 'dernek logosu.png', 'file', { emoji: '🌳', bg: ['#e8f5e9', '#a5d6a7'] });
        maxed(c, 'slides', { data: TOPLANTI });
      },
    },
    {
      title: 'Asıl Slayt\'ı açın',
      html: '<p>Üstteki <b>Görünüm</b> sekmesine tıklayın ve <b>🎨 Asıl Slayt</b>\'ı seçin.</p>',
      mouse: '🖱 Görünüm → Asıl Slayt',
      on: (ev) => ev.type === 'ppt-view' && ev.view === 'master',
      done: 'Solda büyük <b>asıl slayt</b> (kalıp), sağda bütün slaytlarınız. Üstte yeni bir <b>Asıl Slayt</b> sekmesi açıldı. Gerçek PowerPoint\'te asıl slayt, soldaki listenin <b>en üstündeki büyük slayttır</b>; altındakiler düzenlerdir.',
    },
    {
      title: 'Logo ekleyin',
      html: '<p>Asıl Slayt görünümü açıkken <b>Ekle</b> sekmesine tıklayın ve <b>🖼 Resim</b>\'e basın. <b>Resimler</b> klasöründen <b>dernek logosu.png</b>\'yi seçip <b>Aç</b>\'a tıklayın. Sağdaki küçük slaytlara bakın.</p><p class="mut">Gerçek PowerPoint\'te önce en üstteki büyük slayda tıklarsınız; Ekle → Resimler ile eklenen logoyu sürükleyip köşeye koyarsınız.</p>',
      hint: 'Ekle sekmesi Giriş\'in sağında. Asıl Slayt görünümünden çıktıysanız Görünüm → Asıl Slayt ile geri dönün.',
      ...durum((c) => info(c).master.logo),
      done: 'Logo bir kez eklendi, beş slaydın da sağ üst köşesine yerleşti.',
    },
    {
      title: 'Alt bilgi yazın',
      html: '<p>Soldaki büyük asıl slaytın en altında <b>Alt Bilgi</b> yazan kesik çizgili kutu var. İçine tıklayıp derneğin adını yazın: <b>Çınar Emekliler Derneği</b></p>',
      hint: 'Kutu, büyük asıl slaytın alt ortasında. Üzerinde soluk “Alt Bilgi” yazıyor.',
      ...durum((c) => norm(info(c).master.footer || '').includes('emekliler')),
      done: 'Yazı asıl slayta yazıldı. Ama sağdaki küçük slaytlara bakın: <b>henüz görünmüyor!</b> Gerçek PowerPoint\'te de böyledir; birazdan görünür yapacağız.',
    },
    {
      title: 'Başlık rengi',
      html: '<p>Büyük asıl slayttaki <b>Asıl başlık stili</b> yazısına bir kez tıklayın. Sonra <b>Giriş</b> sekmesinde <b>Yazı Tipi Rengi ▾</b>\'ya tıklayıp <b>Koyu Mavi</b>\'yi seçin.</p>',
      hint: 'Başlığa tıklayınca çevresinde çerçeve belirir. Fareyi renk karelerinin üzerinde bekletince adı çıkar; Koyu Mavi, Mavi\'nin sağında.',
      ...durum((c) => info(c).master.color === '#002060'),
      done: 'Bütün başlıklar koyu mavi oldu; başlık slaydı dahil.',
    },
    {
      title: 'Okunaklı yazı tipi',
      html: '<p>Arka sıradakiler de rahat okusun: üstteki <b>Asıl Slayt</b> sekmesine tıklayın, <b>Yazı Tipleri ▾</b>\'nden <b>Verdana</b>\'yı seçin.</p>',
      ...durum((c) => info(c).master.font === 'verdana'),
      done: 'Verdana geniş ve açık bir yazı tipi; ekranda ve projeksiyonda kolay okunur. Gerçek PowerPoint\'te Yazı Tipleri listesinde başlık ve metin için ikişer yazı tipi birlikte durur.',
    },
    {
      title: 'Asıl görünümü kapatın',
      html: '<p>Asıl Slayt sekmesinin sağ ucundaki <b>✖ Asıl Görünümü Kapat</b>\'a basın. Soldaki slaytlara tek tek bakın.</p>',
      check: (c) => info(c).view === 'normal',
      on: (ev) => ev.type === 'ppt-view' && (ev.from === 'master' || ev.view === 'normal'),
      done: 'Beş slaydın beşinde de logo ve koyu mavi başlık var; içlerindeki yazılara hiç dokunulmadı. Ama alt bilgi hâlâ yok.',
    },
    {
      title: 'Alt bilgiyi görünür yapın',
      html: `<ol class="steps"><li><b>Ekle → ▤ Üst Bilgi ve Alt Bilgi</b>'ye tıklayın.</li><li>Pencerede <b>Alt bilgi</b> kutusunu işaretleyin (yazınız altında hazır duruyor).</li><li><b>Tümüne Uygula</b>'ya basın.</li></ol>`,
      hint: 'Kutucuğa ya da yanındaki “Alt bilgi” yazısına tıklayınca işaret (✔) konur.',
      ...durum((c) => !!info(c).hf?.foot && norm(info(c).master.footer || '').includes('emekliler')),
      done: 'Şimdi bütün slaytların altında “Çınar Emekliler Derneği” yazıyor. Unutmayın: asıl slayta alt bilgi yazmak yetmez, <b>Üst Bilgi ve Alt Bilgi</b>\'de <b>Alt bilgi</b> işaretlenmelidir.',
    },
    rehberSoru({
      title: 'Hangi yol?',
      html: '<p>Derneğin logosu değişti. 30 slaytlık sunuda logoyu değiştirmenin en hızlı yolu?</p>',
      opts: ['30 slayda tek tek girip logoyu değiştirmek', 'Asıl Slayt\'ta logoyu bir kez değiştirmek', 'Sunuyu baştan hazırlamak'], ok: 1,
      wrong: 'Bu çok uzun sürer ve bir slaydı unutmak kolaydır.',
      why: 'Doğru: Asıl Slayt\'ta yapılan değişiklik bütün slaytlara birden geçer.',
    }),
    {
      title: 'Tablo ekleyin',
      html: '<p>Soldan <b>3. slayda</b> (Gezi önerileri) tıklayın. <b>Ekle</b> sekmesinde <b>▦ Tablo</b>\'ya basıp <b>2 sütun × 3 satır</b>\'ı seçin.</p>',
      hint: 'Tablo düğmesi Ekle sekmesinde, SmartArt\'ın sağında. Yanlış slayda eklerseniz aynı listeden “Tabloyu kaldır” (gerçek PowerPoint\'te: tablonun kenarına tıklayıp Delete).',
      on: (ev, c) => {
        if (ev.type !== 'ppt-table' || !ev.ok) return false;
        if (ev.index !== 2) { c.note('Tablo başka bir slayda eklendi. Ekle → Tablo → Tabloyu kaldır ile silin; 3. slayda geçip yeniden ekleyin.'); return false; }
        if (ev.cols !== 2 || ev.rows !== 3) { c.note('Tablo eklendi ama boyutu farklı. Ekle → Tablo listesinden 2 sütun × 3 satır seçerek yeniden ekleyin.'); return false; }
        return true;
      },
      done: 'İki sütunlu, üç satırlı boş bir tablo geldi. İlk satır renkli: orası başlık satırı.',
    },
    {
      title: 'Tabloyu doldurun',
      html: `<p>İlk hücreye tıklayıp yazın; sonraki hücreye geçmek için ${K('Tab')} tuşuna basın:</p>
        <table class="tbl"><tr><th>Gezi yeri</th><th>Gün</th></tr><tr><td>Kapadokya</td><td>3</td></tr><tr><td>Safranbolu</td><td>2</td></tr></table>`,
      hint: 'Tab sağdaki hücreye, satırın sonunda bir alt satırın başına gider. Yanlış hücreye yazdıysanız Shift + Tab ile geri dönün.',
      ...durum((c) => { const t = info(c).slides[2]?.table; return t && hucre(t, 0, 0) && hucre(t, 1, 0).includes('kapadokya') && hucre(t, 1, 1) === '3' && hucre(t, 2, 0).includes('safranbolu') && hucre(t, 2, 1) === '2'; }),
      done: 'Tablo doldu. Excel\'deki gibi hücre hücre, ama sunuda.',
    },
    {
      title: 'Yeni satır',
      html: `<p>Bir gezi yeri daha eklenecek. <b>Son hücreye</b> (2 yazan) tıklayıp ${K('Tab')}\'a basın: altta yeni bir satır açılır. <b>Amasra</b> ve <b>1</b> yazın.</p>`,
      ...durum((c) => { const t = info(c).slides[2]?.table; return t && hucre(t, 3, 0).includes('amasra') && hucre(t, 3, 1) === '1'; }),
      done: 'Son hücrede Tab, tabloya yeni satır ekler. Satır eklemek için başka bir şey aramanıza gerek yok.',
    },
    {
      title: 'Grafik ekleyin',
      html: '<p>Üyelere hangi geziye katılacaklarını sordunuz. Sonucu grafikle gösterelim: <b>4. slayda</b> tıklayın, <b>Ekle → 📊 Grafik → Sütun grafiği</b>\'ni seçin.</p>',
      on: (ev, c) => {
        if (ev.type !== 'ppt-chart' || !ev.ok) return false;
        if (ev.index !== 3) { c.note('Grafik başka bir slayda eklendi. Ekle → Grafik → Grafiği kaldır ile silin; 4. slayda geçip yeniden ekleyin.'); return false; }
        if (ev.kind !== 'bar') { c.note('Pasta grafiği eklendi. Bu adımda Sütun grafiği isteniyor: Ekle → Grafik → Sütun grafiği.'); return false; }
        return true;
      },
      done: 'Örnek verilerle bir grafik çizildi; sağ altta da <b>Grafik verileri</b> kutusu açıldı. Gerçek PowerPoint\'te bu kutu küçük bir Excel penceresidir.',
    },
    {
      title: 'Verileri yazın',
      html: `<p>Sağ alttaki <b>Grafik verileri</b> kutusunda örnek kategorilerin yerine şunları yazın:</p>
        <table class="tbl"><tr><th>Kategori</th><th>Değer</th></tr><tr><td>Kapadokya</td><td>24</td></tr><tr><td>Safranbolu</td><td>18</td></tr><tr><td>Amasra</td><td>12</td></tr></table>
        <p>Dördüncü satırdaki <b>Kategori 4</b>\'ü ve değerini silin.</p>`,
      hint: 'Kutuya tıklayın, Ctrl + A ile eskisini seçip yazın. Kutu kapandıysa grafiğe çift tıklayın.',
      ...durum((c) => {
        const d = info(c).slides[3]?.chart?.data || [];
        const want = [['kapadokya', 24], ['safranbolu', 18], ['amasra', 12]];
        const used = d.filter(([l, v]) => String(l).trim() && v > 0);
        return used.length === 3 && want.every(([l, v]) => used.some(([a, b]) => norm(a).includes(l) && b === v));
      }),
      done: 'Siz yazdıkça sütunlar boy değiştirdi. En çok kişi Kapadokya\'yı istiyor.',
    },
    {
      title: 'Pasta grafiği',
      html: '<p>Aynı veriyi <b>yüzde</b> olarak görelim: veri kutusunun altındaki <b>Grafik türü</b>\'nden <b>Pasta</b>\'yı seçin.</p>',
      hint: 'Veri kutusu kapandıysa grafiğe çift tıklayın. Ya da Ekle → Grafik → Pasta grafiği.',
      ...durum((c) => info(c).slides[3]?.chart?.type === 'pie'),
      done: 'Pasta, bütünün nasıl paylaşıldığını gösterir: Kapadokya %44, Safranbolu %33, Amasra %22.',
    },
    rehberSoru({
      title: 'Tablo mu, grafik mi?',
      html: '<p>Dinleyiciler “hangisi daha çok?” sorusunun cevabını <b>bir bakışta</b> görsün istiyorsunuz. Hangisi daha uygun?</p>',
      opts: ['Tablo: rakamlar yan yana', 'Grafik: farkı boylar ya da dilimler gösterir', 'Uzun bir paragraf'], ok: 1,
      wrong: 'Tablo kesin rakamları verir ama farkı bir bakışta göstermez.',
      why: 'Doğru: karşılaştırmada grafik, kesin rakamlarda tablo. İkisi aynı sunuda birlikte de kullanılabilir.',
    }),
    { final: true, title: 'Tebrikler! 🎉', html: '<p>Bütün sunuyu tek seferde düzenlemeyi, tablo ve grafik eklemeyi öğrendiniz:</p>' },
  ],
};

const GEZI = {
  theme: 'beyaz',
  slides: [
    sl('title'),
    sl('content', { title: 'Gezi programı' }),
    sl('content', { title: 'Peri bacaları', body: li('Milyonlarca yıllık kayalar', 'Balonla gün doğumu', 'Göreme Açık Hava Müzesi') }),
    sl('content', { title: 'Ücret ve kayıt', body: li('Kişi başı 2.500 ₺', 'Son kayıt: 25 Ekim', 'Dernek sekreterine bildirin') }),
  ],
};
const GEZI_DOSYA = 'Kapadokya gezisi.pptx';
const geziKayitli = (d) => d.folder === 'docs' && d.fileName?.toLocaleLowerCase('tr') === GEZI_DOSYA.toLocaleLowerCase('tr');
const sunuAcik = (c) => geziKayitli(info(c));
const geziBaslik = (s) => s?.layout === 'title' && norm(s.title) === 'kapadokya gezisi'
  && norm(s.sub) === 'çınar emekliler derneği';
const geziFoto = (s) => s?.imgSource?.folder === 'pictures' && s.imgSource.name.toLocaleLowerCase('tr') === 'peri bacaları.jpg';
const geziSon = (s) => s?.layout === 'only' && norm(s.title) === 'teşekkürler';
const gecisVar = (s) => !!s.trans && s.trans !== 'none';
const programHazir = d => d.slides[1]?.art === 'surec' && new Set(d.slides[1].items.map(norm).filter(Boolean)).size >= 3;
const kapakHaric = d => d.slideNum && d.hf?.hideTitle;
const fotografGiris = d => d.slides[2]?.anims?.some(a => a.t === 'img' && a.kind === 'in');
const kayitNotu = d => norm(d.notes?.[3] || '').includes('25 ekim');
function geziTamam(d, c) {
  const { slides } = d;
  if (slides.length !== 5 || !geziBaslik(slides[0]) || norm(slides[1].title) !== 'gezi programı'
    || slides[1].items.length < 3 || norm(slides[2].title) !== 'peri bacaları' || !geziFoto(slides[2])
    || norm(slides[3].title) !== 'ücret ve kayıt' || !geziSon(slides[4]) || !d.theme || d.theme === 'beyaz') {
    c.note('Beş slaydın sırasını, başlıklarını, 2. slaydın maddelerini, 3. slaydın fotoğrafını ve renkli temayı kontrol edin.');
    return false;
  }
  if (!programHazir(d) || !kapakHaric(d) || !fotografGiris(d) || !kayitNotu(d)) {
    c.note('Programın süreç şemasını, kapak dışındaki numaraları, fotoğrafın giriş efektini ve 4. slaydın 25 Ekim notunu kontrol edin.');
    return false;
  }
  if (!slides.every(gecisVar)) {
    c.note('Bir slaytta geçiş eksik. Geçişler sekmesinde bir efekt seçip Tümüne Uygula’ya basın ve yeniden kaydedin.');
    return false;
  }
  return true;
}

export const sunuParkur = {
  id: 'sunu-parkur', icon: '🏁', title: 'Sunu parkuru', minutes: 40, stage: 'desktop', parkur: true, progressVersion: 3,
  restartOnResume: true,
  desc: 'Gezi sunusunu hazırlayın, programı şemaya dönüştürün, gösteriyi deneyin ve düzenlenebilir dosyayla PDF kopyasını teslim edin.',
  setup: (c) => {
    put(c, 'docs', GEZI_DOSYA, 'file', GEZI);
    put(c, 'pictures', 'peri bacaları.jpg', 'file', { emoji: '🏜', bg: ['#ffcc80', '#90caf9'] });
  },
  steps: [
    {
      title: 'Sunu parkuru',
      html: `<p>Dernek için Kapadokya gezisi sunusu yarım kalmış. 12. haftada öğrendiklerinizle tamamlayın. <b>Nasıl yapılacağı yazmıyor</b>; takılırsanız 💡 İpucu.</p>`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); },
    },
    {
      title: '1. Sunuyu açın', html: '<p><b>Belgeler</b> klasöründeki <b>Kapadokya gezisi</b> sunusunu açın.</p>',
      hint: 'Dosya Gezgini → Belgeler → Kapadokya gezisi.pptx\'e çift tıklayın.',
      check: sunuAcik, on: (ev, c) => sunuAcik(c),
    },
    {
      title: '2. Başlık slaydı', html: '<p>İlk slaydın başlığına <b>Kapadokya Gezisi</b>, alt başlığına <b>Çınar Emekliler Derneği</b> yazın.</p>',
      hint: 'Soldan 1. slayda tıklayın; “Başlık eklemek için tıklayın” yazan kutuya tıklayıp yazın.',
      ...durum((c) => geziBaslik(info(c).slides[0])),
    },
    {
      title: '3. Maddeler', html: '<p>2. slayda (Gezi programı) <b>en az üç madde</b> yazın. Örneğin: Cuma sabah hareket, Cumartesi Göreme, Pazar dönüş.</p>',
      hint: 'Metin kutusuna tıklayın; her maddeden sonra Enter.',
      ...durum((c) => (info(c).slides[1]?.items.length || 0) >= 3),
    },
    {
      title: '4. Fotoğraf', html: '<p>3. slayda (Peri bacaları) <b>Resimler</b>\'deki <b>peri bacaları.jpg</b> fotoğrafını ekleyin.</p>',
      hint: '3. slaydı seçin → Ekle → 🖼 Resim → peri bacaları.jpg → Aç.',
      ...durum((c) => geziFoto(info(c).slides[2])),
    },
    {
      title: '5. Tema', html: '<p>Sunuya beyaz yerine renkli bir <b>tasarım teması</b> verin.</p>',
      hint: 'Tasarım sekmesinden beyazdan farklı herhangi bir tema.',
      ...durum((c) => info(c).theme && info(c).theme !== 'beyaz'),
    },
    {
      title: '6. Geçişler', html: '<p><b>Bütün slaytlara</b> bir geçiş efekti verin.</p>',
      hint: 'Geçişler sekmesinde bir geçiş (ör. Solma) seçin, sonra sağdaki Tümüne Uygula\'ya basın. Geçişi olan slaytın numarasının yanında ★ görünür.',
      ...durum((c) => { const s = info(c).slides; return s.length >= 4 && s.every(gecisVar); }),
    },
    {
      title: '7. Son slayt', html: '<p>Sununun <b>en sonuna</b> “Yalnızca başlık” düzeninde bir slayt ekleyin; başlığı <b>Teşekkürler</b> olsun.</p>',
      hint: 'Soldan son slayda tıklayın → Giriş → Yeni Slayt ▾ → Yalnızca başlık. Yeni slayt seçili slaydın altına gelir. Yeni slayda da geçiş vermeyi unutmayın.',
      ...durum((c) => { const { slides } = info(c); return slides.length === 5 && geziSon(slides[4]); }),
    },
    {
      title: '8. Gezi akışı', html: '<p>İkinci slayttaki en az üç farklı program maddesini <b>Süreç</b> oklarıyla gösterin.</p>',
      hint: 'Gezi programı slaydında Giriş → SmartArt’a Dönüştür → Süreç.',
      ...durum(c => programHazir(info(c))),
    },
    {
      title: '9. Sayfa takibi', html: '<p>Kapak hariç bütün slaytlarda slayt numarası görünsün.</p>',
      hint: 'Ekle → Üst Bilgi ve Alt Bilgi. Slayt numarası ile Başlık slaydında gösterme seçeneklerini işaretleyip tümüne uygulayın.',
      ...durum(c => kapakHaric(info(c))),
    },
    {
      title: '10. Fotoğrafı öne çıkarın', html: '<p>Üçüncü slayttaki fotoğrafa bir <b>giriş animasyonu</b> verin.</p>',
      hint: 'Fotoğrafı seçin. Animasyonlar sekmesinde Giriş grubundan Belirme’yı seçin.',
      ...durum(c => fotografGiris(info(c))),
    },
    {
      title: '11. Kayıt hatırlatması', html: '<p>Dördüncü slaydın konuşmacı notlarına son kayıt tarihi olan <b>25 Ekim</b> bilgisini ekleyin.</p>',
      hint: 'Ücret ve kayıt slaydının altındaki Notlar alanına yazın.',
      ...durum(c => kayitNotu(info(c))),
    },
    {
      title: '12. Genel prova', html: '<p>Son slayda da geçiş verin. Gösteriyi kapaktan başlatın, beş slaydı da gösterip kapanışta çıkın.</p>',
      hint: 'Son slayda geçiş verin. F5 ile başlayın. Animasyonları ve slaytları sağ okla ilerletin. Teşekkürler slaydında Esc’ye basın.',
      on: (e,c) => e.type === 'ppt-show-exit' && !e.rehearse && e.from === 0 && e.allSeen && (e.finished || e.at === 4) && geziTamam(info(c),c),
    },
    {
      title: '13. Kaydedin', html: '<p>Sunuyu <b>kaydedin</b> (aynı adla, aynı yere).</p>',
      hint: `${K('Ctrl', 'S')} ya da Dosya → Kaydet.`,
      on: (ev, c) => {
        if (ev.type !== 'ppt-save' && ev.type !== 'ppt-pdf') return false;
        if (ev.type !== 'ppt-save' || ev.folder !== 'docs' || ev.name.toLocaleLowerCase('tr') !== GEZI_DOSYA.toLocaleLowerCase('tr')) {
          c.note('Dosya → Farklı Kaydet ile sunuyu Belgeler klasörüne Kapadokya gezisi.pptx olarak kaydedin.');
          return false;
        }
        return geziTamam(info(c), c);
      },
    },
    {
      title: '14. PDF', html: '<p>Sunuyu <b>sanal PDF olarak</b> Belgeler\'e kaydedin.</p>',
      hint: 'Dosya → 📤 Dışarı Aktar → 📕 PDF/XPS Belgesi Oluştur → Kaydet. (Ya da Dosya → Farklı Kaydet → Kayıt türü: PDF.)',
      on: (ev, c) => {
        if (ev.type !== 'ppt-pdf') return false;
        const d = info(c);
        if (!geziTamam(d, c)) return false;
        if (!geziKayitli(d) || d.dirty) {
          c.note('Önce güncel sunuyu Belgeler klasörüne Kapadokya gezisi.pptx olarak kaydedin.');
          return false;
        }
        if (ev.folder === 'docs' && /\.pdf$/i.test(ev.name) && ev.slides === 5) return true;
        c.note('Beş sayfalık PDF’yi Belgeler klasörüne dışarı aktarın.');
        return false;
      },
    },
    { final: true, title: 'Parkur bitti! 🏁', html: '<p>Bir sunuyu baştan sona kendiniz tamamladınız.</p>' },
  ],
};
