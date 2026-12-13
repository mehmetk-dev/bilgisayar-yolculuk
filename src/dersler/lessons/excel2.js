// 11. hafta ek dersleri: hücre incelikleri (Birleştir ve Ortala, Metni Kaydır, #####), otomatik doldurma ve bölmeleri dondurma,
// çalışma sayfaları (bir ayı diğerine kopyalamak), Excel'de yazdırma, tablo parkuru
import { K, desktopReady, maxed, norm } from './common.js';
import { rehberSoru } from './kalip.js';

const X = (c) => c.d.find('sheet')?.api;
const cell = (c, a) => X(c)?.cell(a) || { raw: '', value: '', text: '' };
const sheetOpen = (c, data) => maxed(c, 'sheet', data ? { data } : {});
const near = (v, n) => typeof v === 'number' && Math.abs(v - n) < 0.01;
const editEvents = ['xl-row', 'xl-edit', 'xl-autosum', 'xl-format', 'xl-sort', 'xl-select', 'xl-paste', 'xl-fill', 'xl-merge', 'xl-wrap', 'xl-colw', 'xl-freeze', 'xl-page', 'xl-sheet'];
const when = (test) => (ev, c) => editEvents.includes(ev.type) && !!test(c);

// Başlangıç tabloları
const gider = () => ({
  cells: { A1: 'AYLIK HARCAMA ÇİZELGESİ', A3: 'Gider kalemi', B3: 'Tutar', C3: 'Açıklama', A4: 'Kira', B4: '18500', C4: 'Her ayın beşinde ev sahibine elden ödenir', A5: 'Elektrik', B5: '1245,5', C5: 'İki ayda bir', A6: 'Su', B6: '387,25', A7: 'Market', B7: '7850' },
  fmt: { A1: { b: true }, A3: { b: true }, B3: { b: true }, C3: { b: true }, B4: { f: 'tl' }, B5: { f: 'tl' }, B6: { f: 'tl' }, B7: { f: 'tl' } },
  colW: { 1: 5, 2: 9 },
});
const gunluk = () => {
  const cells = { A1: 'Gün', B1: 'Harcama (₺)', C1: 'Ne aldım?' };
  const items = ['Ekmek', 'Süt', 'Domates', 'Peynir', 'Çay', 'Şeker', 'Yumurta', 'Zeytin', 'Makarna', 'Pirinç'];
  for (let i = 0; i < 30; i++) { cells['A' + (i + 2)] = String(i + 1); cells['B' + (i + 2)] = String(20 + ((i * 37) % 90)); cells['C' + (i + 2)] = items[i % items.length]; }
  return { cells, fmt: { A1: { b: true }, B1: { b: true }, C1: { b: true } } };
};
const butce = () => ({
  cells: { A1: 'Gider', B1: 'Tutar', A2: 'Kira', B2: '18500', A3: 'Elektrik', B3: '1250', A4: 'Su', B4: '380', A5: 'Market', B5: '7800', A6: 'Toplam', B6: '=TOPLA(B2:B5)' },
  fmt: { A1: { b: true }, B1: { b: true }, A6: { b: true }, B6: { b: true, f: 'tl' }, B2: { f: 'tl' }, B3: { f: 'tl' }, B4: { f: 'tl' }, B5: { f: 'tl' } },
});
const GENIS = () => ({
  cells: { A1: 'Ay', B1: 'Kira', C1: 'Elektrik', D1: 'Su', E1: 'Doğalgaz', F1: 'Market', G1: 'Toplam', A2: 'Ocak', B2: '18500', C2: '1250', D2: '380', E2: '2100', F2: '7800', G2: '=TOPLA(B2:F2)', A3: 'Şubat', B3: '18500', C3: '1190', D3: '395', E3: '2400', F3: '7350', G3: '=TOPLA(B3:F3)', A4: 'Mart', B4: '18500', C4: '1120', D4: '370', E4: '1800', F4: '8100', G4: '=TOPLA(B4:F4)' },
  fmt: { A1: { b: true }, B1: { b: true }, C1: { b: true }, D1: { b: true }, E1: { b: true }, F1: { b: true }, G1: { b: true } },
  colW: { 0: 11, 1: 11, 2: 11, 3: 11, 4: 11, 5: 11, 6: 11 },
});

export const hucreInce = {
  id: 'hucre-ince', icon: '📐', title: 'Hücre incelikleri: Birleştir ve Ortala, Metni Kaydır, #####', minutes: 30, stage: 'desktop',
  desc: 'Birleştir ve Ortala, Metni Kaydır, ##### işaretini düzeltmek, satır eklemek ve silmek.',
  summary: [
    ['Birleştir ve Ortala', 'Yan yana hücreleri seçin; başlığı tek hücre yapar ve ortalar'],
    ['Metni Kaydır', 'Uzun yazıyı hücre içinde alt satıra indirir; satır yükselir'],
    ['#####', 'Hata değil: sütun dar. Sütun başlığındaki çizgiye çift tıklayın'],
    ['Sütun çizgisini sürükleyin', 'Sütunu elle genişletir'],
    ['Çift tıkla sığdır', 'Sütun, en uzun yazıya göre genişler'],
    ['Satır numarasına sağ tık → Ekle', 'Üstüne boş bir satır ekler; alttakiler aşağı kayar'],
    ['Satır numarasına sağ tık → Sil', 'Bütün satırı siler; alttakiler yukarı kayar'],
  ],
  steps: [
    {
      title: 'Sıkışık tablo',
      html: `<p>Hesap tablosunda ilk 5 dakikada herkesin takıldığı üç şey var: <b>başlığın tek hücreye sığmaması</b>, <b>uzun yazının taşması</b> ve <b>#####</b> işareti. Hepsi çözülür.</p>
        <p>Önünüzde bir harcama çizelgesi var; <b>Tutar</b> sütununda garip işaretler görünüyor.</p>`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); sheetOpen(c, gider()); },
    },
    {
      title: '##### nedir?',
      html: `<p><b>Tutar</b> sütununa bakın: sayıların yerinde <b>#####</b> yazıyor. Bilgisayar bozulmadı, sayılar da silinmedi.</p>
        <p><b>#####</b>, “sayı bu sütuna sığmıyor” demektir. <b>Tutar</b> sütunundaki bir hücreye tıklayın; üstteki formül çubuğunda gerçek sayıyı göreceksiniz.</p>`,
      hint: 'Tutar sütunundaki herhangi bir hücreye tıklayın (B4 gibi).',
      setup: (c) => { if (!X(c)) sheetOpen(c, gider()); },
      on: (ev, c) => ev.type === 'xl-select' && /^B[4-7]$/.test(ev.addr) && X(c).hashes > 0,
      done: 'Formül çubuğunda sayı sağlam. Yalnızca sütun dar kaldı.',
    },
    {
      title: 'Sütunu genişletin',
      html: `<p>Sütun harflerinin (A, B, C) arasındaki dikey çizgiye fareyi götürün; imleç çift yönlü oka döner. <b>B</b> ile <b>C</b> arasındaki çizgiye <b>çift tıklayın</b>: sütun içeriğe göre kendiliğinden genişler.</p>`,
      hint: 'Başlık satırında B harfinin sağ kenarına tıklayın. Çift tıklamak sürüklemekten kolaydır.',
      on: (ev, c) => ev.type === 'xl-colw' && ev.col === 'B' && X(c).hashes === 0,
      done: 'Rakamlar göründü. Sütun çizgisine çift tıklamak, en çok işe yarayan kısayoldur.',
    },
    {
      title: 'Başlığı birleştirip ortalayın',
      html: `<p>Üstteki <b>AYLIK HARCAMA ÇİZELGESİ</b> yazısı yalnızca A1'de duruyor. Onu tablonun genişliğine yaymak için:</p>
        <ol class="steps"><li>A1'den <b>D1</b>'e kadar fareyle sürükleyerek seçin (4 hücre).</li><li>Şeritteki <b>⊞ Birleştir ve Ortala</b>'ya tıklayın.</li></ol>`,
      hint: 'A1\'e basılı tutup fareyi D1\'e kadar sürükleyin, bırakın. Sonra düğmeye basın.',
      on: (ev) => ev.type === 'xl-merge' && ev.on && ev.cols >= 3,
      done: 'Başlık dört hücrenin ortasına yerleşti. Birleştirmeyi geri almak için hücreyi seçip düğmeye yeniden basın.',
    },
    {
      title: 'Uzun yazıyı kaydırın',
      html: `<p><b>Açıklama</b> sütunundaki “Her ayın beşinde ev sahibine elden ödenir” yazısı hücreye sığmıyor, kesiliyor. <b>C4</b> hücresine tıklayın, sonra <b>↲ Metni Kaydır</b>'a basın.</p>`,
      hint: 'C4, Kira satırındaki Açıklama hücresi.',
      on: (ev) => ev.type === 'xl-wrap' && ev.on,
      done: 'Yazı hücre içinde alt satıra indi, satır yükseldi. Sütunu genişletmek yerine bu yolu seçebilirsiniz.',
    },
    {
      title: 'Sütunu elle genişletin',
      html: '<p>Şimdi <b>C</b> ile <b>D</b> arasındaki çizgiyi <b>sağa sürükleyerek</b> Açıklama sütununu genişletin. Yazının kaç satıra düştüğünü gözlemleyin.</p>',
      hint: 'Fareyi C harfinin sağ kenarına götürüp basılı tutarak sağa çekin.',
      on: (ev, c) => ev.type === 'xl-colw' && ev.col === 'C' && !ev.auto,
      done: 'Sürükleyerek genişlik ayarı da olur; çift tıklama ise tam uyar.',
    },
    {
      title: 'Araya satır ekleyin',
      html: '<p>Doğalgazı unutmuşsunuz; <b>Elektrik</b> ile <b>Su</b> arasına girmeli. Soldaki satır numaralarından <b>6</b>\'ya (Su satırı) <b>sağ tıklayın</b> ve <b>➕ Ekle</b>\'yi seçin.</p>',
      hint: 'Hücreye değil, en soldaki gri sütunda yazan <b>6</b> rakamına sağ tıklayın.',
      on: (ev, c) => {
        if (ev.type === 'xl-row' && ev.op === 'insert' && ev.row !== 6) c.note(`Boş satır ${ev.row}. satıra eklendi. O satıra sağ tık → Sil, sonra 6\'ya sağ tık → Ekle.`);
        return ev.type === 'xl-row' && ev.op === 'insert' && ev.row === 6;
      },
      done: 'Boş bir satır açıldı; Su ve Market birer satır aşağı kaydı.',
    },
    {
      title: 'Yeni satırı doldurun',
      html: '<p><b>A6</b>\'ya <b>Doğalgaz</b>, <b>B6</b>\'ya <b>2100</b> yazın.</p>',
      on: when((c) => norm(cell(c, 'A6').raw) === 'doğalgaz' && near(cell(c, 'B6').value, 2100)),
      done: 'Satır eklemek, tabloyu baştan yazmadan araya bilgi sokmanın yoludur. <b>Dikkat:</b> listenin sonuna, Toplam satırının hemen altına ya da üstüne satır eklerseniz yeni tutar toplama girmeyebilir. Toplam hücresine çift tıklayın: formülün seçtiği alan renkli çerçeveyle görünür. Yeni satır çerçevenin dışındaysa toplamı yeniden hesaplatın (∑ Otomatik Toplam).',
    },
    {
      title: 'Boş satırı silin',
      html: '<p>Başlıkla tablo arasındaki <b>2. satır</b> boş. Satır numarası <b>2</b>\'ye sağ tıklayıp <b>🗑 Sil</b>\'i seçin.</p>',
      hint: 'Silmek, satırın içini boşaltmaktan farklıdır: satır tamamen kalkar, alttakiler yukarı çıkar.',
      on: (ev) => ev.type === 'xl-row' && ev.op === 'delete' && ev.row === 2,
      done: 'Tablo bir satır yukarı çıktı. Silmeden önce doğru satırı seçtiğinize bakın: silinen satırı yeniden ekleyip yazmanız gerekir.',
    },
    rehberSoru({
      title: 'Bu işaret ne?',
      html: '<p>Hücrede <b>#####</b> görüyorsunuz. Sayı silindi mi?</p>',
      opts: ['Evet, sayı kayboldu', 'Hayır; sütun dar. Sütun başlığındaki çizgiye çift tıklarım', 'Bilgisayar virüslü'], ok: 1,
      wrong: 'Bu pek öyle değil. Hücreye tıklayıp formül çubuğuna bakın: sayı orada duruyor.',
      why: 'Doğru. ##### yalnızca “sütun dar” demektir. Sütun çizgisine çift tıklayınca genişler ve sayı görünür.',
    }),
    { final: true, title: 'Tebrikler! 🎉', html: '<p>Tablonun görünümünü düzeltebiliyorsunuz:</p>' },
  ],
};

export const doldurDondur = {
  id: 'doldur-dondur', icon: '📅', title: 'Otomatik doldurma ve üst satırı dondurma', minutes: 30, stage: 'desktop',
  desc: 'Doldurma tutamacıyla listeleri doldurmak, Üst Satırı Dondur ve Bölmeleri Çöz.',
  summary: [
    ['Doldurma tutamacı', 'Seçili hücrenin sağ alt köşesindeki küçük kare; sürükleyin'],
    ['Ocak → Şubat → Mart', 'Ay ve gün adları kendiliğinden devam eder'],
    ['1, 2 → 3, 4, 5…', 'İki sayı seçip çekerseniz aynı artışla devam eder'],
    ['❄ Bölmeleri Dondur → Üst Satırı Dondur', 'Aşağı inerken en üstteki başlık satırı yerinde kalır (Excel\'de Görünüm sekmesi)'],
    ['❄ Bölmeleri Dondur → Bölmeleri Çöz', 'Dondurmayı kaldırır'],
  ],
  steps: [
    {
      title: 'Tek tek yazmayın',
      html: `<p>12 ayı, 31 günü ya da 1'den 100'e kadar sayıları <b>tek tek yazmak</b> yerine bilgisayara devam ettirin. Hücrenin sağ alt köşesindeki küçük kareyi (<b>doldurma tutamacı</b>) çekmek yeter.</p>`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); sheetOpen(c, { cells: { A1: 'Ay', B1: 'Sıra' }, fmt: { A1: { b: true }, B1: { b: true } } }); },
    },
    {
      title: 'Ay adlarını doldurun',
      html: `<p><b>A2</b> hücresine <b>Ocak</b> yazın, Enter'a basın. Sonra <b>A2</b>'ye tıklayın; sağ alt köşesinde küçük bir kare belirir. Onu <b>A13</b>'e kadar aşağı sürükleyin.</p>`,
      hint: 'Kare, hücre çerçevesinin sağ alt köşesinde. Fareyi basılı tutup A13\'e kadar inin, bırakın.',
      on: when((c) => norm(cell(c, 'A2').raw) === 'ocak' && norm(cell(c, 'A13').raw) === 'aralık'),
      done: 'On iki ay, tek hareketle yazıldı: Ocak, Şubat… Aralık.',
    },
    {
      title: 'Sayıları doldurun',
      html: `<p><b>B2</b>'ye <b>1</b>, <b>B3</b>'e <b>2</b> yazın. İkisini birlikte seçin (B2'den B3'e sürükleyin). Seçimin sağ alt köşesindeki kareyi <b>B13</b>'e kadar çekin.</p>`,
      hint: 'İki sayı yazarsanız bilgisayar aradaki farkı (1) anlar ve devam eder. Tek sayıyı çekerseniz hep aynı sayı olur.',
      on: when((c) => near(cell(c, 'B2').value, 1) && near(cell(c, 'B3').value, 2) && near(cell(c, 'B13').value, 12)),
      done: '1\'den 12\'ye sayılar doldu. 5, 10 yazıp çekseniz 15, 20… devam ederdi.',
    },
    {
      title: 'Uzun liste',
      html: `<p>Şimdi başka bir tabloya geçelim: bir aylık <b>günlük market harcamaları</b>, 30 satır. Aşağı inince ne olacak? Fare tekerleğiyle tabloyu <b>aşağı kaydırın</b> ve üstteki başlıklara (Gün, Harcama, Ne aldım?) bakın.</p>`,
      setup: (c) => { c.d.closeAll(); sheetOpen(c, gunluk()); },
      on:e=>e.type==='xl-scroll' && !e.frozen && e.top>30,
      done: 'Aşağı inince başlıklar kayboldu; hangi sütunun ne olduğunu hatırlamak zorlaşır. Çözüm: üst satırı dondurmak.',
    },
    {
      title: 'Üst satırı dondurun',
      html: '<p>Şeritteki <b>❄ Bölmeleri Dondur</b> düğmesine tıklayın. Açılan listeden <b>Üst Satırı Dondur</b>\'u seçin. Sonra tabloyu yeniden aşağı kaydırın: başlık satırı yerinde kalır.</p>',
      mouse: '🖱 ❄ Bölmeleri Dondur → Üst Satırı Dondur',
      hint: 'Gerçek Excel\'de: Görünüm sekmesi → Bölmeleri Dondur → Üst Satırı Dondur.',
      on: (ev) => ev.type === 'xl-freeze' && ev.on,
      done: 'Başlık satırı artık sabit. Aşağıdaki 30 satır akıp gider, başlık yerinde kalır.',
    },
    {
      title: 'Kaydırıp doğrulayın',
      html: '<p>Fare tekerleğiyle aşağı inin, başlıkların yerinde durduğunu görün.</p>',
      setup:c=>c.d.find('sheet')?.api.scrollTop(),
      on:e=>e.type==='xl-scroll' && e.frozen && e.top>30,
    },
    {
      title: 'Dondurmayı kaldırın',
      html: '<p>Dondurma bazen işi karıştırır. Yine <b>❄ Bölmeleri Dondur</b>\'a tıklayın; bu kez listede <b>Bölmeleri Çöz</b> var. Onu seçin.</p>',
      hint: 'Gerçek Excel\'de de aynı yol: Görünüm → Bölmeleri Dondur → Bölmeleri Çöz. Üst Satırı Dondur\'a ikinci kez basmak dondurmayı kaldırmaz.',
      on: (ev) => ev.type === 'xl-freeze' && !ev.on,
      done: 'Dondurma kalktı. Dondurmak ve çözmek aynı listededir: Bölmeleri Dondur.',
    },
    rehberSoru({
      title: 'Hangi kısayol?',
      html: '<p>Ocak ve Şubat yazdınız; Aralık\'a kadar devam ettirmek istiyorsunuz. En hızlı yol?</p>',
      opts: ['Kalan 10 ayı tek tek yazmak', 'İkisini seçip doldurma tutamacını aşağı çekmek', 'Başlık satırını dondurmak'], ok: 1,
      wrong: 'Tek tek yazmak yavaş. Hücrenin köşesindeki küçük karenin bir işi var.',
      why: 'Doğru. Doldurma tutamacı (sağ alt köşedeki kare) ay, gün ve sayı listelerini devam ettirir.',
    }),
    { final: true, title: 'Tebrikler! 🎉', html: '<p>Hızlı doldurma ve sabit başlık:</p>' },
  ],
};

export const calismaSayfalari = {
  id: 'calisma-sayfalari', icon: '📑', title: 'Çalışma sayfaları: Ocak sayfasını Şubat\'a kopyalamak', minutes: 30, stage: 'desktop',
  desc: 'Yeni sayfa açmak, adını değiştirmek, sayfayı çoğaltmak.',
  summary: [
    ['＋ (alt sekme çubuğunda)', 'Yeni çalışma sayfası ekler'],
    ['Sekmeye çift tık', 'Sayfanın adını değiştirir'],
    ['Sekmeye sağ tık', 'Yeniden adlandır, Sekme rengi, Taşı veya Kopyala, Sil'],
    ['Taşı veya Kopyala → ☑ Kopya oluştur → Tamam', 'Aynı tabloyu yeni sayfaya çoğaltır; asıl sayfa bozulmaz. Kutu işaretlenmezse sayfa yalnızca taşınır'],
    ['Her ay bir sayfa', 'Ocak, Şubat, Mart… tek dosyada, ayrı ayrı sekmelerde'],
  ],
  steps: [
    {
      title: 'Her ay için bir sayfa',
      html: `<p>Her ay yeni bir hesap tablosu dosyası açmak yerine <b>tek dosyada ay ay sayfa</b> tutabilirsiniz: Ocak, Şubat, Mart… Ekranın altındaki <b>sekmeler</b> bu işe yarar.</p>
        <p>Önünüzde Ocak ayının bütçesi var. Şubat'ı sıfırdan yazmayacağız; Ocak'ı <b>kopyalayıp</b> rakamları güncelleyeceğiz.</p>`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); sheetOpen(c, butce()); },
    },
    {
      title: 'Sayfaya ad verin',
      html: `<p>Alttaki sekmede <b>Sayfa1</b> yazıyor. Üzerine <b>çift tıklayın</b>, adı <b>Ocak</b> yapıp Enter'a basın.</p>`,
      hint: 'Sekme tablonun hemen altında, soldaki küçük kutu. Çift tık: iki hızlı tık.',
      on: (ev) => ev.type === 'xl-sheet' && ev.op === 'rename' && norm(ev.name) === 'ocak',
      done: 'Sekme artık “Ocak”. Anlamlı ad, bir yıl sonra bile aradığınızı bulmanızı sağlar.',
    },
    {
      title: 'Sekmeyi renklendirin',
      html: '<p>“Ocak” sekmesine <b>sağ tıklayın</b>, <b>🎨 Sekme rengi: Mavi</b>\'yi seçin. Kış aylarını maviyle işaretleyelim.</p>',
      hint: 'Sağ tık menüsünde Yeniden adlandır, Taşı veya Kopyala, renkler ve Sil var.',
      on: (ev) => ev.type === 'xl-sheet' && ev.op === 'color' && !!ev.color,
      done: 'Sekmenin altında renkli çizgi göründü. Renkler, sayfaları ayırmayı kolaylaştırır.',
    },
    {
      title: 'Ocak\'ı kopyalayın',
      html: `<p>“Ocak” sekmesine yine <b>sağ tıklayın</b> ve <b>📑 Taşı veya Kopyala…</b>'yı seçin. Açılan pencerede:</p>
        <ol class="steps"><li>Alttaki <b>Kopya oluştur</b> kutusunu işaretleyin.</li><li><b>Tamam</b>'a basın.</li></ol>`,
      hint: 'Kutuyu işaretlemeden Tamam derseniz sayfa kopyalanmaz, yalnızca yeri değişir. Gerçek Excel\'de de pencere aynıdır.',
      on: (ev, c) => {
        if (ev.type === 'xl-sheet' && ev.op === 'move') c.note('Sayfa kopyalanmadı, yalnızca taşındı: <b>Kopya oluştur</b> kutusu işaretli değildi. Yeniden sağ tıklayıp kutuyu işaretleyin.');
        return ev.type === 'xl-sheet' && ev.op === 'copy';
      },
      done: 'Ocak\'ın birebir kopyası oluştu: “Ocak (2)”. İkisinin de içi aynı.',
    },
    {
      title: 'Kopyayı Şubat yapın',
      html: '<p>Yeni sekmeye (<b>Ocak (2)</b>) çift tıklayıp adını <b>Şubat</b> yapın.</p>',
      on: (ev) => ev.type === 'xl-sheet' && ev.op === 'rename' && norm(ev.name) === 'şubat',
      done: 'Sekme artık “Şubat”. Şimdi bu sayfanın rakamlarını güncelleyeceğiz.',
    },
    {
      title: 'Şubat\'ın rakamlarını girin',
      html: `<p>Şubat sayfasındayken <b>Market</b> giderini (B5) <b>7.350</b> olarak değiştirin: B5'e tıklayıp <b>7350</b> yazın, Enter.</p>`,
      hint: 'B5, “Market” satırındaki tutar. Toplam kendiliğinden güncellenir.',
      on: when((c) => norm(X(c).sheets[X(c).sheetIndex]?.name || '') === 'şubat' && near(cell(c, 'B5').value, 7350)),
      done: 'Toplam kendiliğinden yeniden hesaplandı. Formüller kopyayla birlikte geldi.',
    },
    {
      title: 'Ocak bozulmadı mı?',
      html: '<p><b>Ocak</b> sekmesine tıklayıp Market giderine (B5) bakın: hâlâ 7.800 mü?</p>',
      on: (ev, c) => ev.type === 'xl-sheet' && ev.op === 'switch' && norm(ev.name) === 'ocak' && X(c).sheetCell(X(c).sheetIndex, 'B5') === '7800',
      done: 'Ocak aynen duruyor. Kopyayı değiştirmek asıl sayfayı bozmaz; işte kopyanın faydası.',
    },
    {
      title: 'Yeni boş sayfa',
      html: '<p>Alt sekme çubuğundaki <b>＋</b> düğmesine tıklayarak yeni bir sayfa ekleyin. İsterseniz adını <b>Mart</b> yapın.</p>',
      on: (ev) => ev.type === 'xl-sheet' && ev.op === 'add',
      done: 'Boş sayfa eklendi. Sayfa sayısında sınır yok denecek kadar çoktur.',
    },
    rehberSoru({
      title: 'En doğru yol',
      html: '<p>Şubat tablonuzu, Ocak\'tan farkı yalnızca birkaç rakam olduğu hâlde sıfırdan mı yazarsınız?</p>',
      opts: ['Evet, sıfırdan', 'Hayır; Ocak sayfasını Taşı veya Kopyala ile kopyalayıp rakamları güncellerim', 'Ocak\'ı silip yerine Şubat yazarım'], ok: 1,
      wrong: 'Bu çok zahmetli ve Ocak\'ı kaybedersiniz. Sekmeye sağ tıklayınca daha kısa bir yol var.',
      why: 'Doğru. Kopyalamak zaman kazandırır, formülleri korur ve eski ayı bozmaz.',
    }),
    { final: true, title: 'Tebrikler! 🎉', html: '<p>Her ay bir sayfa:</p>' },
  ],
};

export const excelYazdir = {
  id: 'excel-yazdir', icon: '🖨', title: 'Excel\'de yazdırma: tablom neden iki sayfaya bölündü?', minutes: 30, stage: 'desktop',
  desc: 'Tabloyu tek kâğıda sığdırmak ve çizgileriyle yazdırmak.',
  summary: [
    ['Ctrl + P', 'Yazdırma önizlemesi: kaç sayfa olacağını gösterir'],
    ['Tüm sütunları bir sayfaya sığdır', 'Tabloyu küçültüp tek kâğıda alır'],
    ['Yatay', 'Geniş tablolar için kâğıdı yan çevirir'],
    ['Kılavuz çizgilerini yazdır', 'Excel kâğıda çizgileri varsayılan olarak çıkarmaz; açın'],
    ['Önce önizleme', 'Yazdırmadan önce hep önizlemeye bakın'],
  ],
  steps: [
    {
      title: 'Taşan sütunlar',
      html: `<p>Geniş bir tabloyu yazdırınca <b>son sütunlar ikinci kâğıda</b> geçer, ya da tablo çizgileri hiç çıkmaz. Bu, hesap tablosunda <b>en çok yaşanan yazdırma sorunudur</b>. Çözümü basit.</p>`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); sheetOpen(c, GENIS()); },
    },
    {
      title: 'Önizlemeye bakın',
      html: `<p>${K('Ctrl', 'P')}'ye basın. Önizlemede kâğıdı ve altındaki <b>sayfa sayısını</b> okuyun. Sonra <b>İptal</b>'e tıklayın.</p>`,
      combo: ['Ctrl', 'KeyP'],
      setup: (c) => { if (!X(c)) sheetOpen(c, GENIS()); },
      on: (ev) => ev.type === 'xl-print-open',
      done: 'Tablo birden çok sayfaya bölünüyor: son sütun (Toplam) ikinci kâğıda taşıyor.',
    },
    {
      title: 'Tek sayfaya sığdırın',
      html: '<p>Şeritteki <b>⤢ Tüm sütunları bir sayfaya sığdır</b>\'a tıklayın. Tablo küçülüp tek kâğıda girer.</p><p class="mut">Gerçek Excel\'de: Dosya → Yazdır → Ayarlar\'ın en altındaki <b>Ölçeklendirme Yok</b> listesinden <b>Tüm Sütunları Bir Sayfaya Sığdır</b>.</p>',
      mouse: '🖱 Tüm sütunları bir sayfaya sığdır',
      on: (ev) => ev.type === 'xl-page' && ev.fit,
      done: 'Düğme yeşil renkte (açık). Tablo biraz küçülecek ama bütün sütunlar tek kâğıtta olacak.',
    },
    {
      title: 'Yatay kâğıt',
      html: '<p>Bir de başka çözüm var: kâğıdı <b>yan çevirmek</b>. Şeritte <b>▭ Yatay</b>\'a tıklayın.</p><p class="mut">Gerçek Excel\'de: Dosya → Yazdır → Ayarlar → <b>Yatay Yönlendirme</b> (ya da Sayfa Düzeni → Yönlendirme → Yatay).</p>',
      on: (ev) => ev.type === 'xl-page' && ev.orient === 'yatay',
      done: 'Yatay kâğıt geniş tablolar içindir: kâğıt yan döner, daha çok sütun sığar. “Bir sayfaya sığdır” açıkken de yazı daha az küçülür.',
    },
    {
      title: 'Tablo çizgileri',
      html: `<p>Önizlemeye (${K('Ctrl', 'P')}) bakın: ekranda gördüğünüz <b>tablo çizgileri</b> kâğıtta yok! Excel çizgileri kendiliğinden yazdırmaz. <b>▦ Kılavuz çizgilerini yazdır</b>'a tıklayın.</p><p class="mut">Gerçek Excel'de: Sayfa Düzeni sekmesi → Kılavuz Çizgileri → <b>Yazdır</b> kutusu. Tabloya <b>kenarlık</b> verirseniz (Tabloyu güzelleştirin dersi) çizgiler bu ayar olmadan da kâğıtta çıkar.</p>`,
      on: (ev) => ev.type === 'xl-page' && ev.grid,
      done: 'Artık çizgiler kâğıtta çıkacak. Önizlemede ızgara göründü.',
    },
    {
      title: 'Yazdırın',
      html: `<p>${K('Ctrl', 'P')}'ye basın. Önizlemede <b>tek sayfa</b> ve <b>çizgiler</b> görünüyor mu? Evetse <b>🖨 Yazdır</b>'a tıklayın.</p>`,
      combo: ['Ctrl', 'KeyP'],
      on: (ev, c) => {
        if (ev.type !== 'xl-print') return false;
        if (ev.pages > 1) c.warn(`Tablo hâlâ ${ev.pages} sayfa. “Tüm sütunları bir sayfaya sığdır” ya da Yatay düğmesini açın.`);
        else if (!ev.grid) c.warn('Sayfa tek ama çizgiler yok. “Kılavuz çizgilerini yazdır”ı açıp yeniden yazdırın.');
        return ev.pages === 1 && ev.grid;
      },
      done: 'Yazdır\'a bastınız: tablo tek sayfada, çizgileriyle çıkar. Gerçek yazıcı seçiliyse kâğıda, “PDF olarak kaydet” seçiliyse dosyaya yazılır.',
    },
    rehberSoru({
      title: 'Hangisi çözüm?',
      html: '<p>Yazdırdığınız hesap tablosunun son sütunu ikinci kâğıda geçmiş. Ne yaparsınız?</p>',
      opts: ['Sütunları tek tek silerim', 'Yatay kâğıt ya da “Tüm sütunları bir sayfaya sığdır”ı kullanırım', 'Yazıcıyı değiştiririm'], ok: 1,
      wrong: 'Bu çok büyük bir adım. Yazdırma ayarlarında basit bir çözüm var.',
      why: 'Doğru. Yatay kâğıt ya da “bir sayfaya sığdır” sorunu çözer; her zaman önce önizlemeye bakın.',
    }),
    { final: true, title: 'Tebrikler! 🎉', html: '<p>Tablolarınızı düzgün yazdırabiliyorsunuz:</p>' },
  ],
};

const PAZAR = [['Domates', 45], ['Peynir', 120.5], ['Zeytin', 85], ['Ekmek', 15], ['Süt', 38.75]];
const PAZAR_SIRALI = [...PAZAR].sort((a, b) => b[1] - a[1]);
const pazarRows = (c, products) => products.every(([name, price], i) => (
  norm(cell(c, 'A' + (i + 1)).raw) === norm(name) && near(cell(c, 'B' + (i + 1)).value, price)
));
const pazarTotal = (c) => {
  const total = cell(c, 'B6');
  return /^=\s*TOPLA\s*\(\s*\$?B\$?1\s*:\s*\$?B\$?5\s*\)$/i.test(total.raw.trim()) && near(total.value, 304.25);
};
const pazarCurrency = (c) => ['B1', 'B2', 'B3', 'B4', 'B5', 'B6'].every((a) => cell(c, a).f === 'tl');

export const tabloParkur = {
  id: 'tablo-parkur', icon: '🏁', title: 'Tablo parkuru', minutes: 25, stage: 'desktop', parkur: true,
  restartOnResume: true,
  desc: 'Orta seviye: pazar harcamasını yazıp toplatmak, sıralamak. Süreler tutulur.',
  steps: [
    {
      title: 'Tablo parkuru',
      html: '<p>11. haftada öğrendiklerinizi bir pazar alışverişinde kullanın. <b>Nasıl yapılacağı yazmıyor</b>; takılırsanız 💡 İpucu.</p>',  // Eğitmen notu: son ekranda her görevin süresi görünür.
      setup: (c) => { desktopReady(c); c.d.closeAll(); },
    },
    { title: '1. Hesap tablosunu açın', html: '<p><b>Hesap Tablosu</b>\'nu açın.</p>', hint: 'Başlat\'a tıklayın; aramaya “hesap tablosu” yazın ya da listeden Hesap Tablosu\'nu seçin. (Yalnız “hesap” yazarsanız Hesap Makinesi açılır.)', check: (c) => !!X(c), on: (ev) => ev.type === 'app-open' && ev.app === 'sheet' },
    {
      title: '2. Pazar listesini yazın',
      html: '<p>A1\'den A5\'e ürün adlarını, B1\'den B5\'e fiyatlarını yazın:<br><b>Domates 45 · Peynir 120,50 · Zeytin 85 · Ekmek 15 · Süt 38,75</b></p>',
      hint: 'Her satırda ürün adını yazıp Tab\'a basın (yan hücreye geçer), fiyatı yazıp Enter\'a basın (alt satırın başına iner). Virgülü kuruş için kullanın: 120,50.',
      setup: (c) => { if (!X(c)) sheetOpen(c); },
      onSkip: (c) => X(c)?.seed({ A1: 'Domates', B1: '45', A2: 'Peynir', B2: '120,5', A3: 'Zeytin', B3: '85', A4: 'Ekmek', B4: '15', A5: 'Süt', B5: '38,75' }),
      on: when((c) => pazarRows(c, PAZAR)),
    },
    { title: '3. Toplamı bulun', html: '<p><b>B6</b> hücresinde pazarın <b>toplamını bir formülle</b> hesaplayın.</p>', hint: "B6’ya tıklayıp ∑ Otomatik Toplam’a basın, sonra Enter. Ya da =TOPLA(B1:B5) yazın.", onSkip: (c) => X(c)?.seed({ B6: '=TOPLA(B1:B5)' }), on: when((c) => pazarRows(c, PAZAR) && pazarTotal(c)) },
    { title: '4. Toplamı kalın yapın', html: '<p>Toplam hücresini (B6) <b>kalın</b> yapın.</p>', hint: 'B6’yı seçip K düğmesine veya Ctrl + B’ye basın.', onSkip: (c) => X(c)?.seed({}, { B6: { b: true } }), on: when((c) => cell(c, 'B6').bold) },
    { title: '5. Para biçimi', html: '<p>B1’den B6’ya kadar fiyatları <b>₺ (para birimi)</b> biçiminde gösterin.</p>', hint: 'B1:B6’yı fareyle sürükleyerek seçin, ₺ düğmesine tıklayın.', onSkip: (c) => X(c)?.seed({}, { B1: { f: 'tl' }, B2: { f: 'tl' }, B3: { f: 'tl' }, B4: { f: 'tl' }, B5: { f: 'tl' }, B6: { f: 'tl' } }), on: when(pazarCurrency) },
    {
      title: '6. En pahalıdan sıralayın',
      html: '<p>A1:B5 aralığını fiyata göre <b>büyükten küçüğe</b> sıralayın. Her ürünün fiyatı kendi satırında, toplam ise B6’da kalsın.</p><p class="mut">Gerçek Excel’de A1:B5’in iki sütununu birlikte seçin. <b>Veri → Sırala</b> penceresinde <b>Verilerimde üst bilgi var</b> kutusunu boş bırakın, <b>B sütunu</b> ve <b>Büyükten Küçüğe</b> seçeneklerini seçin.</p>',
      hint: 'Benzetimde sıralama sütununu seçmek için B1’den başlayıp A5’e sürükleyin. Sonra ↓ Z→A’ya basın.',
      on: (ev, c) => ev.type === 'xl-sort' && ev.desc && ev.col === 'B' && ev.from === 'A1' && ev.to === 'B5'
        && pazarRows(c, PAZAR_SIRALI) && pazarTotal(c),
    },
    {
      title: '7. Kaydedin',
      html: '<p>Dosyayı <b>pazar</b> adıyla <b>Belgeler</b> klasörüne kaydedin.</p>',
      hint: 'Ctrl + S’ye basın, Belgeler klasörünü seçip dosya adını pazar yazın. Yanlış klasöre veya adla kaydettiyseniz Dosya → Farklı kaydet’i kullanın.',
      on: (ev, c) => {
        if (ev.type !== 'xl-save') return false;
        if (ev.folder !== 'docs' || ev.name.toLowerCase() !== 'pazar.xlsx') {
          c.warn('Belgeler klasörüne pazar.xlsx adıyla kaydedin.');
          return false;
        }
        if (!pazarRows(c, PAZAR_SIRALI) || !pazarTotal(c) || !cell(c, 'B6').bold || !pazarCurrency(c)) {
          c.warn('Sıralı ürün ve fiyatları, B6’daki toplam formülünü, kalın yazıyı ve para biçimini kontrol edip yeniden kaydedin.');
          return false;
        }
        return true;
      },
    },
    { final: true, title: 'Parkur bitti! 🎉', html: '<p>Pazar listesini yazıp topladınız, biçimlendirdiniz ve sıraladınız.</p>' },
  ],
};

// ---- Tabloyu güzelleştirmek (MEB: hücre biçimlendirme): yazı tipi, boyut, renk, dolgu, hizalama, kenarlık, ondalık ----
const fatura = () => {
  const cells = { A1: 'EV FATURALARI', A3: 'Fatura', B3: 'Tutar', C3: 'Son ödeme', D3: 'Ödendi mi?', A9: 'Toplam', B9: '=TOPLA(B4:B8)', A11: 'Not: Tutarlar Kasım ayına aittir.' };
  [['Elektrik', '1245,5', '15.11.2026', 'Evet'], ['Su', '387,25', '20.11.2026', 'Hayır'], ['Doğalgaz', '2100', '22.11.2026', 'Hayır'], ['İnternet', '650', '25.11.2026', 'Evet'], ['Telefon', '420,9', '28.11.2026', 'Evet']]
    .forEach(([a, b, c, d], i) => Object.assign(cells, { ['A' + (i + 4)]: a, ['B' + (i + 4)]: b, ['C' + (i + 4)]: c, ['D' + (i + 4)]: d }));
  const fmt = { A1: { b: true }, A9: { b: true } };
  for (let r = 4; r <= 9; r++) fmt['B' + r] = { f: 'tl', ...(r === 9 ? { b: true } : {}) };
  return { cells, fmt, colW: { 0: 10, 1: 10, 2: 9, 3: 9 } };
};
const F = (c, a) => X(c)?.fmtOf(a) || {};
const area = (r1, r2, cols = 'ABCD') => { const out = []; for (let r = r1; r <= r2; r++) for (const k of cols) out.push(k + r); return out; };
const bicimEv = ['xl-style', 'xl-format', 'xl-select', 'xl-edit'];
const bicim = (test) => (ev, c) => bicimEv.includes(ev.type) && !!test(c);

export const excelBicim = {
  id: 'excel-bicim', icon: '🎨', title: 'Tabloyu güzelleştirin: kenarlık, dolgu, yazı tipi, hizalama', minutes: 30, stage: 'desktop',
  desc: 'Yazı tipi ve boyutu, yazı rengi, dolgu rengi, ortalamak, tüm kenarlıklar, ondalık azaltmak.',
  summary: [
    ['Yazı Tipi / Yazı Tipi Boyutu', 'Şeridin solundaki iki kutu: Calibri, 11 → Arial, 16'],
    ['K · T · A', 'Kalın · İtalik · Altı Çizili'],
    ['Yazı Tipi Rengi (A ▾)', 'Yazının rengi; ▾ okuna basıp renk seçilir'],
    ['Dolgu Rengi (🪣 ▾)', 'Hücrenin zemin rengi'],
    ['Kenarlıklar (▦ ▾)', 'Tüm Kenarlıklar, Dış Kenarlıklar, Kalın Dış Kenarlık, Kenarlık Yok'],
    ['Sola Hizala · Ortala · Sağa Hizala', 'Yazının hücre içindeki yeri'],
    ['Üste · Ortaya · Alta Hizala', 'Yüksek satırlarda yazının dikey yeri'],
    ['Ondalık Artır / Azalt', 'Virgülden sonra kaç basamak görüneceği; sayının kendisi değişmez'],
    ['Gerçek Excel\'de', 'Hepsi Giriş sekmesinde: Yazı Tipi, Hizalama ve Sayı bölümleri. Hepsi bir arada: sağ tık → Hücreleri Biçimlendir (Ctrl + 1)'],
    ['Kenarlık ve kâğıt', 'Kenarlıklar kâğıtta çıkar; gri kılavuz çizgileri çıkmaz'],
  ],
  steps: [
    {
      title: 'Düz bir tablo',
      html: `<p>Önünüzde ev faturalarının tablosu var. Rakamlar doğru ama tablo <b>düz</b>: başlık küçük, çizgi yok, başlık satırı öbür satırlardan ayrılmıyor.</p>
        <p>Bu derste tabloyu <b>okunur ve düzgün</b> hâle getireceğiz. MEB sınavında da hemen her zaman “tabloya kenarlık verin, başlığı renklendirin” istenir.</p>
        <p class="mut">Gerçek Excel'de bu düğmelerin hepsi <b>Giriş</b> sekmesindedir.</p>`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); sheetOpen(c, fatura()); },
    },
    {
      title: 'Başlığı büyütün',
      html: '<p><b>A1</b> hücresine (EV FATURALARI) tıklayın. Şeridin solundaki <b>Yazı Tipi Boyutu</b> kutusunda <b>11</b> yazıyor. Kutuyu açıp <b>16</b>\'yı seçin.</p>',
      mouse: '🖱 A1 → Yazı Tipi Boyutu → 16',
      setup: (c) => { if (!X(c)) sheetOpen(c, fatura()); },
      hint: 'Boyut kutusu, yazı tipi adının (Calibri) hemen sağındaki küçük kutudur.',
      on: bicim((c) => F(c, 'A1').fs === 16),
      done: 'Başlık büyüdü. Yazı boyutu “punto” ile ölçülür; Excel\'de yazılar 11 punto başlar.',
    },
    {
      title: 'Yazı tipini değiştirin',
      html: '<p>A1 seçiliyken <b>Yazı Tipi</b> kutusunu (Calibri yazan) açın ve <b>Arial</b>\'ı seçin.</p>',
      hint: 'Yeni Excel sürümlerinde kutuda Calibri yerine Aptos yazabilir; ikisi de yazı tipi adıdır.',
      on: bicim((c) => F(c, 'A1').fn === 'Arial'),
      done: 'Başlığın yazı tipi Arial oldu. Bir tabloda en çok iki yazı tipi kullanın; fazlası karışık durur.',
    },
    {
      title: 'Yazı rengi',
      html: '<p>A1 seçiliyken <b>Yazı Tipi Rengi</b> düğmesinin (altı renkli <b>A</b>) yanındaki küçük <b>▾</b> okuna tıklayın. Açılan renklerden <b>Koyu Mavi</b>\'yi seçin.</p>',
      mouse: '🖱 A ▾ → Koyu Mavi',
      hint: 'Renklerin üzerine fareyle gelince adı yazar. Koyu Mavi, sondan ikinci renktir. Düğmenin kendisine (A) basmak son seçilen rengi uygular.',
      on: bicim((c) => F(c, 'A1').fc === '#002060'),
      done: 'Başlık koyu mavi oldu.',
    },
    {
      title: 'Başlık satırını kalın yapın',
      html: '<p><b>A3</b>\'ten <b>D3</b>\'e kadar sürükleyerek seçin (Fatura, Tutar, Son ödeme, Ödendi mi?) ve <b>K</b> (Kalın) düğmesine basın.</p>',
      on: bicim((c) => area(3, 3).every((a) => F(c, a).b)),
      done: 'Sütun başlıkları kalın.',
    },
    {
      title: 'Dolgu rengi',
      html: '<p>A3:D3 hâlâ seçiliyken <b>Dolgu Rengi</b> düğmesinin (🪣) yanındaki <b>▾</b> okuna tıklayın ve <b>Sarı</b>\'yı seçin.</p>',
      mouse: '🖱 🪣 ▾ → Sarı',
      hint: 'Dolgu, hücrenin zemin rengidir. Yanlış renk seçerseniz aynı listeden “Dolgu Yok” ile kaldırabilirsiniz.',
      on: bicim((c) => area(3, 3).every((a) => F(c, a).bg === '#ffff00')),
      done: 'Başlık satırı tablodan ayrıldı. Açık renkler seçin; koyu zeminde siyah yazı okunmaz.',
    },
    {
      title: 'Ortalayın',
      html: '<p>A3:D3 seçiliyken <b>Ortala</b> düğmesine basın (fareyle üzerine gelince adı “Ortala” yazar).</p>',
      hint: 'Hizalama düğmeleri üçer üçer durur: önce Üste, Ortaya, Alta Hizala; sonra Sola Hizala, Ortala, Sağa Hizala.',
      on: bicim((c) => area(3, 3).every((a) => F(c, a).al === 'c')),
      done: 'Başlıklar hücrelerin ortasında. Sayı sütunlarında başlığı <b>Sağa Hizala</b> ile sayıların hizasına da getirebilirsiniz.',
    },
    {
      title: 'Tüm kenarlıklar',
      html: '<p><b>A3</b>\'ten <b>D9</b>\'a kadar bütün tabloyu seçin (Toplam satırı dahil). <b>Kenarlıklar</b> düğmesinin (▦) yanındaki <b>▾</b>\'ya tıklayın ve <b>Tüm Kenarlıklar</b>\'ı seçin.</p>',
      mouse: '🖱 A3:D9 → ▦ ▾ → Tüm Kenarlıklar',
      hint: 'A3\'e basılı tutup D9\'a kadar sürükleyin. Listede Alt Kenarlık, Kenarlık Yok, Tüm Kenarlıklar, Dış Kenarlıklar gibi seçenekler var.',
      on: bicim((c) => area(3, 9).every((a) => { const b = F(c, a).bd || {}; return b.t && b.b && b.l && b.r; })),
      done: 'Her hücrenin çevresinde ince siyah çizgi var. Bu çizgiler, gri kılavuz çizgilerinden farklı olarak <b>kâğıtta da çıkar</b>.',
    },
    {
      title: 'Kalın dış kenarlık',
      html: '<p>A3:D9 seçiliyken yine <b>▦ ▾</b> listesini açın ve <b>Kalın Dış Kenarlık</b>\'ı seçin.</p>',
      hint: 'Dış Kenarlıklar yalnızca seçimin çevresine ince çizgi çeker; Kalın Dış Kenarlık kalın çizgi çeker. Bir yanlışlık olursa Kenarlık Yok ile hepsini silip yeniden başlayabilirsiniz.',
      on: bicim((c) => F(c, 'A3').bd?.t === 2 && F(c, 'D9').bd?.r === 2 && F(c, 'A9').bd?.b === 2 && F(c, 'A5').bd?.l === 2),
      done: 'Tablonun çevresi kalın çizgiyle çerçevelendi; içteki çizgiler ince kaldı.',
    },
    {
      title: 'Kuruşları gizleyin',
      html: '<p>Tutarlarda kuruş görünüyor (1.245,50 ₺). Tam lira görünsün: <b>B4</b>\'ten <b>B9</b>\'a kadar seçin ve <b>Ondalık Azalt</b> düğmesine (<b>,00→,0</b>) <b>iki kez</b> basın.</p>',
      hint: 'Her basış virgülden sonra bir basamak azaltır: önce 1.245,5 ₺, sonra 1.246 ₺. Ondalık Artır (,0→,00) geri getirir.',
      on: bicim((c) => area(4, 9, 'B').every((a) => F(c, a).dp === 0)),
      done: 'Tutarlar tam lira görünüyor. Dikkat: sayının kendisi değişmedi; formül çubuğunda hâlâ 1245,5 yazar ve toplam kuruşlarıyla hesaplanır. Sayının kendisini yuvarlamak için YUVARLA işlevi kullanılır.',
    },
    {
      title: 'İtalik not',
      html: '<p>Tablonun altındaki not (<b>A11</b>) daha sönük dursun: A11\'e tıklayıp <b>T</b> (İtalik) düğmesine basın.</p>',
      on: bicim((c) => F(c, 'A11').i),
      done: 'Not eğik yazıldı. Altı Çizili (A) de aynı şekilde çalışır; bir daha basınca kalkar.',
    },
    {
      title: 'Kâğıtta nasıl görünür?',
      html: `<p>${K('Ctrl', 'P')}'ye basıp önizlemeye bakın. Sonra <b>İptal</b>'e basın.</p>`,
      combo: ['Ctrl', 'KeyP'],
      on: (ev) => ev.type === 'xl-print-open',
      done: '“Kılavuz çizgilerini yazdır” kapalı olduğu hâlde tablonun çizgileri önizlemede var: onlar sizin verdiğiniz <b>kenarlıklar</b>. Renkler de kâğıda çıkar.',
    },
    rehberSoru({
      title: 'Hangisi kâğıtta çıkar?',
      html: '<p>Ekrandaki gri çizgiler ile Kenarlıklar düğmesiyle verdiğiniz çizgiler arasındaki fark nedir?</p>',
      opts: ['Gri kılavuz çizgileri her zaman kâğıtta çıkar', 'Hiçbir çizgi kâğıtta çıkmaz', 'Kenarlıklar kâğıtta çıkar; gri kılavuz çizgileri ayrıca açılmazsa çıkmaz'], ok: 2,
      wrong: 'Az önce önizlemede ne gördüğünüzü hatırlayın.',
      why: 'Doğru. Gri çizgiler yalnızca ekranda yol gösterir. Kâğıtta çizgi istiyorsanız tabloya kenarlık verin.',
    }),
    { final: true, title: 'Tebrikler! 🎉', html: '<p>Tablonuzu biçimlendirdiniz:</p>' },
  ],
};
