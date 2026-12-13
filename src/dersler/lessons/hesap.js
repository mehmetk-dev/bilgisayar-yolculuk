// 11. hafta: hesap tablosu (Excel benzeri). MEB Bilgisayar İşletmeni programının “Excel temel seviye” ünitesine göre:
// hücre, satır, sütun; veri girişi; formüller ve işlevler (TOPLA, ORTALAMA); otomatik toplam; biçimlendirme; sıralama; grafik.
import { K, desktopReady, maxed, norm } from './common.js';
import { rehberSoru } from './kalip.js';

const X = (c) => c.d.find('sheet')?.api;
const cell = (c, a) => X(c)?.cell(a) || { raw: '', value: '', text: '' };
const sheetOpen = (c, data) => maxed(c, 'sheet', data ? { data } : {});
const near = (v, n) => typeof v === 'number' && Math.abs(v - n) < 0.01;
const editEvents = ['xl-edit', 'xl-autosum', 'xl-format', 'xl-sort', 'xl-chart', 'xl-select', 'xl-paste', 'xl-fill', 'xl-cond', 'xl-filter', 'xl-filter-on'];
const when = (test) => (ev, c) => editEvents.includes(ev.type) && !!test(c);

// "Adımı Geç" bağımlılığı: atlanan adımın üretmesi gereken sonucu sessizce hazırlayan onSkip tohumları.
// Tohum olay yaymaz; atlanan adım tamamlanmış sayılmaz (finaldeki eksik adımlar listesinde kalır).
const seedIt = (map, fmtMap) => (c) => X(c)?.seed(map, fmtMap);
const fmtAll = (addrs, f) => seedIt(null, Object.fromEntries(addrs.map((a) => [a, { ...f }])));

const BUTCE = [['Gider', 'Tutar'], ['Kira', '5000'], ['Elektrik', '750'], ['Su', '300'], ['Market', '4000']];
const butceData = () => {
  const cells = {};
  BUTCE.forEach(([a, b], i) => { cells['A' + (i + 1)] = a; cells['B' + (i + 1)] = b; });
  cells.A6 = 'Toplam'; cells.B6 = '=TOPLA(B2:B5)';
  return { cells };
};

// Ders yeniden açıldığında mevcut adımın ihtiyaç duyduğu tabloyu kur.
const resumeBudget = ({ rows = BUTCE.length, total = false, updated = false, average = false, yearly = false } = {}) => (c) => {
  if (!c.resumed || X(c)) return;
  desktopReady(c);
  const { cells } = butceData();
  const checkpoint = {};
  for (let row = 1; row <= rows; row++) {
    checkpoint['A' + row] = cells['A' + row];
    checkpoint['B' + row] = cells['B' + row];
  }
  if (total) Object.assign(checkpoint, { A6: cells.A6, B6: cells.B6 });
  if (updated) checkpoint.B3 = '900';
  if (average) Object.assign(checkpoint, { A7: 'Ortalama', B7: '=ORTALAMA(B2:B5)' });
  if (yearly) Object.assign(checkpoint, { C1: 'Yıllık', C2: '=B2*12' });
  sheetOpen(c, { cells: checkpoint });
};
const resumeUpdatedBudget = resumeBudget({ total: true, updated: true });

export const hesap1 = {
  id: 'hesap1', icon: '📗', title: 'Hesap tablosu: hücreler ve formüller', minutes: 40, stage: 'desktop',
  desc: 'Satır, sütun, hücre; formül yazmak, TOPLA ve ORTALAMA.',
  summary: [
    ['Sütun', 'Yukarıdan aşağı: A, B, C…'],
    ['Satır', 'Soldan sağa: 1, 2, 3…'],
    ['Hücre adresi', 'Sütun harfi + satır numarası: B3'],
    ['Enter / Tab', 'Yazıyı onaylar; alttaki / sağdaki hücreye geçer'],
    ['=', 'Formül her zaman = ile başlar: =B2+B3'],
    ['=TOPLA(B2:B5)', 'B2\'den B5\'e kadar toplar (iki nokta: “den…e kadar”)'],
    ['=ORTALAMA(B2:B5)', 'Ortalamayı bulur'],
    ['∑ Otomatik Toplam', 'Üstteki sayıları toplayan formülü önerir; Enter ile onaylanır'],
    ['İşlev (fonksiyon)', 'Hazır hesap: TOPLA, ORTALAMA, MAK, MİN'],
  ],
  steps: [
    {
      title: 'Hesap tablosu nedir?',
      html: `<p>Hesap tablosu (en bilineni Microsoft Excel), <b>satır ve sütunlardan</b> oluşan büyük bir hesap kâğıdıdır. Ev bütçesi, fatura takibi, not çizelgesi, stok listesi… hesap gereken her iş bununla yapılır.</p>
        <ul class="big-list"><li><b>Sütunlar</b> harfle adlandırılır: A, B, C…</li><li><b>Satırlar</b> numarayla: 1, 2, 3…</li><li>Her kutuya <b>hücre</b> denir. Adı, sütun harfi ve satır numarasıdır: <b>B3</b>.</li></ul>
        <p>Bu derste bir <b>ev bütçesi</b> hazırlayacağız.</p>`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); },
    },
    {
      title: 'Programı açın',
      html: '<p>⊞ <b>Başlat</b>\'tan <b>📗 Hesap Tablosu</b>\'nu açın.</p><p class="mut">Gerçek bilgisayarda bu programın adı <b>Microsoft Excel</b>\'dir (yeşil simge, beyaz X). Açılınca önce şablon listesi çıkar; boş sayfa için <b>Boş çalışma kitabı</b>\'na tıklarsınız.</p>',
      mouse: '🖱 Başlat → Hesap Tablosu',
      check: (c) => !!c.d.find('sheet'),
      on: (ev) => ev.type === 'app-open' && ev.app === 'sheet',
      done: 'Sol üstteki küçük kutu <b>Ad kutusu</b>dur: seçili hücrenin adresini gösterir. Şu an A1.',
    },
    {
      title: 'Gerçek Excel\'in sekmeleri',
      setup: resumeBudget({ rows: 0 }),
      html: `<p>Bu alıştırma ekranında düğmelerin hepsi tek şeritte durur. Gerçek Excel'de ise düğmeler <b>sekmelere</b> dağılmıştır. Üstteki sekme adına tıklayınca o sekmenin düğmeleri görünür:</p>
        <table class="sum"><tr><th>Dosya</th><td>Kaydet, Farklı Kaydet, Aç, Yazdır</td></tr><tr><th>Giriş</th><td>Yazı tipi, kalın, kenarlık, dolgu rengi, hizalama, para ve yüzde biçimi, ∑ Otomatik Toplam, Koşullu Biçimlendirme, Sırala ve Filtre Uygula</td></tr>
        <tr><th>Ekle</th><td>Grafikler, Özet Tablo, resim</td></tr><tr><th>Sayfa Düzeni</th><td>Kâğıt yönü, kenar boşlukları, sığdırma</td></tr><tr><th>Formüller</th><td>İşlev listesi (TOPLA, EĞER…)</td></tr>
        <tr><th>Veri</th><td>Sırala, Filtre, Veri Doğrulama (açılır liste), Alt Toplam</td></tr><tr><th>Gözden Geçir</th><td>Sayfayı Koru</td></tr><tr><th>Görünüm</th><td>Bölmeleri Dondur</td></tr></table>
        <p class="mut">Derslerde “Gerçek Excel'de:” diye başlayan notlar, düğmenin gerçek Excel'de hangi sekmede olduğunu söyler.</p>`,
    },
    {
      title: 'Hücre adresi',
      html: '<p><b>C4</b> hücresine tıklayın: C sütunu ile 4. satırın kesiştiği kutu.</p>',
      mouse: '🖱 C4',
      setup: (c) => { desktopReady(c); sheetOpen(c); },
      hint: 'Önce üstteki harflerden C\'yi bulun, sonra aşağı inip soldaki 4 numarayla aynı hizadaki kutuya tıklayın.',
      on: (ev, c) => {
        if (ev.type !== 'xl-select') return false;
        if (ev.addr !== 'C4') c.note(`Şu an <b>${ev.addr}</b> seçili (Ad kutusuna bakın). C sütunu, 4. satır olmalı.`);
        return ev.addr === 'C4';
      },
      done: 'Ad kutusunda <b>C4</b> yazıyor. Sütun ve satır başlıkları da yeşil oldu.',
    },
    {
      title: 'Başlıkları yazın',
      setup: resumeBudget({ rows: 0 }),
      html: `<p><b>A1</b> hücresine tıklayın, <b>Gider</b> yazın ve ${K('Tab')}\'a basın (sağa geçer). <b>B1</b>\'e <b>Tutar</b> yazıp ${K('Enter')}.</p>`,
      combo: ['Tab'],
      hint: 'Hücreye tıklayıp doğrudan yazmaya başlayın; yazdığınız hem hücrede hem üstteki formül çubuğunda görünür.',
      on: when((c) => norm(cell(c, 'A1').raw) === 'gider' && norm(cell(c, 'B1').raw) === 'tutar'),
      onSkip: seedIt({ A1: 'Gider', B1: 'Tutar' }),
      done: 'Yazı (metin) hücrenin <b>soluna</b> yaslanır.',
    },
    {
      title: 'Giderleri yazın',
      setup: resumeBudget({ rows: 1 }),
      html: `<p>A sütununa giderleri, B sütununa tutarlarını yazın. Her hücreden sonra ${K('Enter')} ile aşağı inin:</p>
        <table class="sum">${BUTCE.slice(1).map(([a, b], i) => `<tr><th>A${i + 2}: ${a}</th><td>B${i + 2}: ${b}</td></tr>`).join('')}</table>`,
      hint: 'Önce A2\'ye tıklayıp dört gideri alt alta yazın. Sonra B2\'ye tıklayıp tutarları yazın. Sayılara TL yazmayın; sadece rakam.',
      on: when((c) => BUTCE.slice(1).every(([a, b], i) => norm(cell(c, 'A' + (i + 2)).raw) === norm(a) && near(cell(c, 'B' + (i + 2)).value, +b))),
      onSkip: (c) => { const m = {}; BUTCE.slice(1).forEach(([a, b], i) => { m['A' + (i + 2)] = a; m['B' + (i + 2)] = b; }); return X(c)?.seed(m); },
      done: 'Sayılar hücrenin <b>sağına</b> yaslanır. Böylece sayıyla yazıyı ayırt edebilirsiniz.',
    },
    {
      title: 'Sayı mı, yazı mı?',
      setup: resumeBudget(),
      html: `<p>Sayılar hücrede <b>sağa</b>, yazılar <b>sola</b> yaslanır. Hücreye sayı yerine metin girilirse kullanılan formül önemlidir.</p>
        <p>Örneğin A1 = 100, A2 = iki yüz (metin), A3 = 300 olsun. <b>=TOPLA(A1:A3)</b> metni atlayıp <b>400</b> verir. <b>=A1+A2+A3</b>, A2 metin olduğu için <b>#DEĞER!</b> verir. A2’ye 200 yazarsanız iki formül de 600 verir.</p>
        <ul class="big-list"><li>Ondalık için <b>virgül</b> yazın: <b>45,50</b>. Nokta ile <b>45.50</b> yazarsanız Excel bunu sayı saymaz; hücre sola yaslanır, toplam yanlış çıkar. <b>12.5</b> yazarsanız Excel bunu <b>12 Mayıs</b> tarihi sanar.</li><li>Bir sayı <b>sola</b> yaslıysa ve toplama girmiyorsa yazı sanılmıştır. Hücreyi silip virgülle yeniden yazın.</li><li>Telefon numarasının başındaki <b>0</b> silinir (0532 → 532). Önce hücreyi seçip <b>Giriş</b> sekmesindeki sayı biçimi listesinden <b>Metin</b>\'i seçin, sonra numarayı yazın. Kısa yol: numaranın başına kesme işareti koyun: <b>'0532…</b></li></ul>`,
    },
    {
      title: 'Otomatik toplam',
      setup: resumeBudget(),
      html: `<ol class="steps"><li><b>A6</b>\'ya <b>Toplam</b> yazın.</li><li><b>B6</b> hücresine tıklayın (sayıların hemen altı).</li><li>Üstteki <b>∑ Otomatik Toplam</b> düğmesine tıklayın.</li><li>Formül hücrede yazılı bekler: <b>=TOPLA(B2:B5)</b>. Toplanacak sayılar kesik çizgiyle çerçevelenir. Doğruysa ${K('Enter')}\'a basın.</li></ol>
        <p class="mut">Enter\'a basmadan başka bir hücreye tıklarsanız formüldeki aralık o hücreyle değişir. Öyle olursa ${K('Esc')} ile vazgeçip yeniden ∑\'ye basın.</p>`,
      mouse: '🖱 B6 → ∑ → Enter',
      hint: 'Gerçek Excel\'de ∑ Otomatik Toplam, Giriş sekmesinin sağ tarafındadır. Formül çıkınca Enter\'a basmayı unutmayın.',
      on: (ev, c) => {
        if (ev.type === 'xl-autosum' && ev.pending) c.note(`Formül hücrede yazılı: <b>${ev.formula}</b>. Aralık doğruysa <b>Enter</b>\'a basın.`);
        if (!editEvents.includes(ev.type)) return false;
        const b6 = cell(c, 'B6');
        if (ev.type === 'xl-edit' && ev.addr === 'B6' && near(b6.value, 10050) && !b6.raw.startsWith('=')) c.warn('Toplamı elle yazdınız. Doğru ama bir sayı değişince güncellenmez! B6\'ya tıklayıp ∑ düğmesini kullanın.');
        return near(b6.value, 10050) && b6.raw.startsWith('=') && norm(cell(c, 'A6').raw) === 'toplam';
      },
      onSkip: seedIt({ A6: 'Toplam', B6: '=TOPLA(B2:B5)' }),
      done: 'B6\'ya tıklayınca üstteki formül çubuğunda <b>=TOPLA(B2:B5)</b> görünür: “B2\'den B5\'e kadar topla”.',
    },
    {
      title: 'Değer değişince',
      setup: resumeBudget({ total: true }),
      html: '<p>Elektrik faturası arttı! <b>B3</b>\'e tıklayın, <b>900</b> yazıp Enter\'a basın. Toplama ne oluyor?</p>',
      on: when((c) => near(cell(c, 'B3').value, 900) && near(cell(c, 'B6').value, 10200)),
      onSkip: seedIt({ B3: '900' }),
      done: 'Toplam kendiliğinden <b>10.200</b> oldu. Hesap tablosunun gücü budur: formül bir kez yazılır, sayılar değişince sonuç güncellenir.',
    },
    {
      title: 'Yanlışlıkla sildim!',
      setup: resumeUpdatedBudget,
      html: `<p>Korkmayın, bozulan her şey geri gelir. Deneyelim: <b>B2</b>\'ye (kira) tıklayıp ${K('Delete')} tuşuna basın. Kira silinir, toplam da değişir.</p><p>Şimdi ${K('Ctrl')} + ${K('Z')} tuşlarına basın: silinen sayı geri gelir.</p>`,
      hint: 'Ctrl + Z yerine şeridin en solundaki ↶ (Geri al) düğmesine de basabilirsiniz. Fazla geri aldıysanız Ctrl + Y (↷ Yinele) ileri alır.',
      on: (ev, c) => {
        if (ev.type === 'xl-edit' && cell(c, 'B2').raw === '') c.s.cleared = true;
        if (ev.type !== 'xl-undo') return false;
        if (!c.s.cleared) { c.warn('Önce B2\'yi silin, sonra geri alın. Elektrik 750\'ye döndüyse Ctrl + Y ile yineleyin.'); return false; }
        return near(cell(c, 'B2').value, 5000) && near(cell(c, 'B3').value, 900) && near(cell(c, 'B6').value, 10200);
      },
      onSkip: seedIt({ B2: '5000', B3: '900' }),
      done: 'Kira geri geldi, toplam yine <b>10.200</b>. <b>Ctrl + Z</b> Word\'de, Not Defteri\'nde, hemen her programda çalışır; birkaç kez basarsanız daha geriye gider.',
    },
    {
      title: 'Hücreyi düzeltmek',
      setup: resumeUpdatedBudget,
      html: `<p>Hücrenin içindekini baştan yazmak yerine <b>çift tıklayın</b> ya da hücreyi seçip ${K('F2')} tuşuna basın. İmleç hücrenin içine girer; tek bir harfi ya da sayıyı düzeltebilirsiniz. ${K('Enter')} onaylar. Yazarken vazgeçerseniz ${K('Esc')} tuşuna basın.</p><p class="mut">Listenin sonuna yeni satır eklerseniz toplam formülünün onu kapsayıp kapsamadığına bakın: toplam hücresine çift tıklayınca formülün seçtiği alan renkli çerçeveyle görünür.</p>`,
    },
    {
      title: 'Formülü kendiniz yazın',
      setup: resumeUpdatedBudget,
      html: `<p><b>A7</b>\'ye <b>Ortalama</b> yazın. <b>B7</b>\'ye şu formülü yazıp ${K('Enter')}:</p><div class="target">=ORTALAMA(B2:B5)</div>`,
      hint: '= işareti Shift + 0. Parantez Shift + 8 ve Shift + 9. İki nokta (:) Shift + nokta.',
      on: (ev, c) => {
        if (ev.type === 'xl-edit' && ev.addr === 'B7' && ev.error) c.warn(`Formülde bir hata var (${ev.error}). B7\'ye tıklayıp formül çubuğunda kontrol edin: =ORTALAMA(B2:B5)`);
        return when((x) => near(cell(x, 'B7').value, 2550) && cell(x, 'B7').raw.startsWith('='))(ev, c);
      },
      onSkip: seedIt({ A7: 'Ortalama', B7: '=ORTALAMA(B2:B5)' }),
      done: 'Ortalama gider 2.550 TL. TOPLA ve ORTALAMA birer <b>işlev</b>dir (internette ve videolarda “fonksiyon” da denir). Diğer işlevler: <b>MAK</b> (en büyük), <b>MİN</b> (en küçük), <b>BAĞ_DEĞ_SAY</b> (kaç sayı var; Tarihler dersinde).',
    },
    {
      title: 'Dört işlem',
      setup: resumeBudget({ total: true, updated: true, average: true }),
      html: `<p>Kiranın bir yıllık tutarını bulalım. <b>C1</b>\'e <b>Yıllık</b> yazın. <b>C2</b>\'ye şunu yazın:</p><div class="target">=B2*12</div><p class="mut">Hesap tablosunda çarpı <b>*</b>, bölü <b>/</b> işaretiyle yazılır.</p>`,
      hint: '* işareti 0\'ın sağındaki tuştur. Bölü (/) Shift + 7, artı (+) Shift + 4 ile yazılır.',
      on: when((c) => near(cell(c, 'C2').value, 60000) && cell(c, 'C2').raw.startsWith('=')),
      onSkip: seedIt({ C1: 'Yıllık', C2: '=B2*12' }),
      done: 'Yıllık kira 60.000 TL. Formüller hücre adresleriyle yazılır, böylece kira değişirse yıllık tutar da değişir.',
    },
    {
      title: 'Kaydedin',
      setup: resumeBudget({ total: true, updated: true, average: true, yearly: true }),
      html: `<p>${K('Ctrl', 'S')} ile <b>Belgeler</b> klasörüne <b>ev bütçesi</b> adıyla kaydedin.</p>`,
      combo: ['Ctrl', 'KeyS'],
      on: (ev) => ev.type === 'xl-save',
      done: 'Excel dosyalarının uzantısı <b>.xlsx</b>\'tir; yeşil 📗 simgesiyle görünür.',
    },
    { final: true, title: 'Tebrikler! 🎉', html: '<p>İlk hesap tablonuzu hazırladınız:</p>' },
  ],
};

export const hesap2 = {
  id: 'hesap2', icon: '📊', title: 'Hesap tablosu: biçim, sıralama, grafik', minutes: 35, stage: 'desktop',
  desc: 'Hücre aralığı seçmek, biçimlendirme, sıralama, sütun grafiği.',
  summary: [
    ['Sürükleyerek seçmek', 'Birden fazla hücreyi seçer (aralık): B2:B6'],
    ['K (Ctrl + B)', 'Kalın'],
    ['₺', 'Para birimi biçimi: 5.000,00 ₺'],
    ['Durum çubuğu', 'Seçili sayıların toplamı ve ortalaması en altta görünür'],
    ['↓ Z→A', 'Etkin sütuna göre büyükten küçüğe sıralar'],
    ['📊 Sütun grafiği', 'Seçili adlar ve sayılardan sütun grafiği (Excel\'de Ekle → Grafikler)'],
    ['Ctrl + P', 'Yazdır'],
  ],
  steps: [
    {
      title: 'Hazır bir tablo',
      html: '<p>Geçen dersteki ev bütçesi açık. Bu derste onu <b>güzelleştirip</b> sıralayacak ve grafiğini çizeceğiz.</p>',
      setup: (c) => { desktopReady(c); c.d.closeAll(); maxed(c, 'sheet', { data: butceData() }); },
    },
    {
      title: 'Başlıkları kalın yapın',
      html: `<p><b>A1</b>\'e tıklayın, fare tuşunu basılı tutup <b>B1</b>\'e kadar sürükleyin: iki hücre birlikte seçilir. Sonra <b>K</b> düğmesine ya da ${K('Ctrl', 'B')}\'ye basın.</p>`,
      mouse: '🖱 A1 → B1 sürükle → K',
      setup: (c) => sheetOpen(c, butceData()),
      on: when((c) => cell(c, 'A1').bold && cell(c, 'B1').bold),
      onSkip: fmtAll(['A1', 'B1'], { b: true }),
      done: 'Seçili aralığın adı Ad kutusunda değil, formüllerde <b>A1:B1</b> diye yazılır.',
    },
    {
      title: 'Para birimi',
      html: '<p><b>B2</b>\'den <b>B6</b>\'ya kadar sürükleyerek seçin ve <b>₺</b> düğmesine tıklayın.</p>',
      mouse: '🖱 B2 → B6 sürükle → ₺',
      on: when((c) => ['B2', 'B3', 'B4', 'B5', 'B6'].every((a) => cell(c, a).f === 'tl')),
      onSkip: fmtAll(['B2', 'B3', 'B4', 'B5', 'B6'], { f: 'tl' }),
      hint: 'Gerçek Excel\'de: Giriş sekmesi → Sayı bölümündeki açılır liste → Para Birimi.',
      done: 'Tutarlar artık <b>5.000,00 ₺</b> gibi görünüyor. Sayının kendisi değişmedi, sadece görünüşü.',
    },
    {
      title: 'Durum çubuğu',
      html: '<p>Hâlâ seçiliyken pencerenin <b>en altındaki</b> durum çubuğuna bakın. Seçili sayıların toplamı ne kadar?</p><div class="rs-opts"></div>',
      setup: (c) => {
        const opts = ['10.050', '20.100', '4.000'];
        const box = document.querySelector('#stepBody .rs-opts');
        box.innerHTML = opts.map((o, i) => `<button type="button" class="btn" data-i="${i}">${o} ₺</button>`).join('');
        box.onclick = (e) => {
          const b = e.target.closest('[data-i]');
          if (!b || b.disabled) return;
          if (b.dataset.i === '1') { b.classList.add('right'); c.complete(); } else { b.classList.add('wrong'); b.disabled = true; c.warn('Bu değil. B2\'den B6\'ya kadar seçin ve en alttaki “Toplam”a bakın. Seçimde B6 (toplam satırı) da var!'); }
        };
      },
      on: () => false,
      done: 'Doğru: 20.100. Seçime toplam satırı da girdiği için iki kat çıktı. Durum çubuğu hızlı kontrol için çok kullanışlıdır; ama neyi seçtiğinize dikkat edin.',
    },
    {
      title: 'Sıralayın',
      html: '<p>En büyük gider en üstte olsun. Tutar sütunundan başlayarak <b>B2</b>\'den <b>A5</b>\'e doğru sürükleyin (başlık satırı ve Toplam satırı seçilmesin). Sonra <b>↓ Z→A</b> (büyükten küçüğe) düğmesine basın.</p><p class="mut">Toplam satırı seçilirse sıralamaya karışır. Benzetimde sıralama ölçütü, sürüklemeye başladığınız hücrenin sütunudur.</p><p>Gerçek Excel’de A1:B5’i seçin ve <b>Veri → Sırala</b> yolunu izleyin. <b>Verilerimde üst bilgi var</b> seçeneğini işaretleyin. Sütun olarak <b>Tutar</b>, düzen olarak <b>Büyükten Küçüğe</b> seçin. Böylece gider adı ve tutar birlikte taşınır.</p>',
      mouse: '🖱 B2 → A5 sürükle → ↓ Z→A',
      hint: 'Başlık satırını ve Toplam satırını seçmeyin. Fareyi B2\'ye basılı tutup A5\'e kadar sürükleyin: seçim A2:B5 olur ve sıralama B (Tutar) sütununa göre yapılır.',
      on: (ev, c) => {
        if (ev.type !== 'xl-sort') return false;
        if (ev.single) { c.note('Tek hücreye tıkladınız. Sıralamadan önce başlık ve Toplam satırı dışarıda kalacak şekilde veri aralığını seçin. Ctrl + Z ile geri alın; B2\'den A5\'e doğru sürükleyerek seçip yeniden deneyin.'); return false; }
        if (ev.from !== 'A2' || ev.to !== 'B5') { c.note('Seçim A2:B5 olmalı (başlık ve Toplam hariç). Ctrl + Z ile geri alıp B2\'den A5\'e doğru sürükleyerek yeniden seçin.'); return false; }
        if (ev.col !== 'B' || !ev.desc) { c.note('Sıralandı ama tutara göre büyükten küçüğe değil. Benzetimde sürüklemeye başladığınız hücrenin sütunu sıralama ölçütüdür. Ctrl + Z ile geri alıp Tutar sütunundan (B2) başlayarak A5\'e doğru sürükleyin, ↓ Z→A\'ya basın.'); return false; }
        return norm(cell(c, 'A2').raw) === 'kira';
      },
      onSkip: seedIt({ A2: 'Kira', B2: '5000', A3: 'Market', B3: '4000', A4: 'Elektrik', B4: '750', A5: 'Su', B5: '300' }),
      done: 'Kira en üstte. Gider adları da tutarlarıyla birlikte yer değiştirdi; satırlar bozulmadı.',
    },
    {
      title: 'Grafik',
      html: '<p><b>A1</b>\'den <b>B5</b>\'e kadar sürükleyerek seçin (adlar ve tutarlar, toplam hariç) ve <b>📊 Sütun grafiği</b>\'ne tıklayın.</p><p class="mut">Gerçek Excel\'de: Ekle sekmesi → Grafikler bölümü → Sütun.</p>',
      mouse: '🖱 A1 → B5 sürükle → 📊',
      hint: 'Toplam satırını seçime katmayın; yoksa grafikte en büyük çubuk toplam olur.',
      on: (ev, c) => {
        if (ev.type !== 'xl-chart') return false;
        if (/6/.test(ev.range)) { c.warn('Seçime toplam satırı (6) da girdi. Grafiği ✕ ile kaldırıp A1\'den B5\'e kadar seçin.'); return false; }
        return true;
      },
      done: 'Bir bakışta en büyük giderin kira olduğu görülüyor. Grafikler sayıları anlamayı kolaylaştırır.',
    },
    {
      title: 'Yazdırın',
      html: `<p>${K('Ctrl', 'P')} ile tabloyu yazdırın.</p>`,
      combo: ['Ctrl', 'KeyP'],
      on: (ev) => ev.type === 'xl-print',
      done: 'Yazdır\'a bastınız. Gerçek yazıcı seçiliyse tablo kâğıda çıkar; “PDF olarak kaydet” seçiliyse dosya olarak kaydedilir.',
    },
    { final: true, title: 'Tebrikler! 🎉', html: '<p>Hesap tablosunu biçimlendirip sıraladınız ve grafiğini çizdiniz:</p>' },
  ],
};

// ---- 3. ders: not çizelgesi. Formülü kopyalamak (göreli başvuru), doldurma tutamacı, EĞER, koşullu biçim, EĞERSAY ----
const NOTLAR = [['Ayşe', 70, 85], ['Mehmet', 45, 50], ['Fatma', 90, 95], ['Ali', 30, 55], ['Zeynep', 60, 40], ['Can', 80, 70]];
const notData = () => {
  const cells = { A1: 'Ad', B1: '1. Sınav', C1: '2. Sınav', D1: 'Ortalama', E1: 'Durum' };
  NOTLAR.forEach(([a, b, c], i) => { cells['A' + (i + 2)] = a; cells['B' + (i + 2)] = String(b); cells['C' + (i + 2)] = String(c); });
  return { cells, fmt: { A1: { b: true }, B1: { b: true }, C1: { b: true }, D1: { b: true }, E1: { b: true } } };
};
const ort = (i) => (NOTLAR[i][1] + NOTLAR[i][2]) / 2;
const rows = [2, 3, 4, 5, 6, 7];

export const hesap3 = {
  id: 'hesap3', icon: '🎓', title: 'Hesap tablosu: EĞER ve formül kopyalama', minutes: 40, stage: 'desktop',
  desc: 'Not çizelgesi: formülü kopyalamak, EĞER ile “Geçti / Kaldı”, koşullu biçim.',
  summary: [
    ['Ctrl + C → aralığı seç → Ctrl + V', 'Formülü birçok hücreye kopyalar'],
    ['Doldurma tutamacı', 'Seçili hücrenin sağ altındaki küçük kare: aşağı sürükleyince kopyalar'],
    ['Göreli başvuru', 'Formül bir alt satıra kopyalanınca B2 → B3 olur'],
    ['=EĞER(D2>=50;"Geçti";"Kaldı")', 'Koşul doğruysa ilki, değilse ikincisi'],
    ['; (noktalı virgül)', 'İşlevin parçalarını ayırır: Shift + virgül'],
    ['🎨 Koşullu Biçim', 'Belli değerdeki hücreleri kendiliğinden renklendirir'],
    ['=EĞERSAY(E2:E7;"Geçti")', 'Koşula uyan hücreleri sayar'],
    ['=MAK(…) / =MİN(…)', 'En büyük / en küçük değer'],
  ],
  steps: [
    {
      title: 'Not çizelgesi',
      html: `<p>Altı öğrencinin iki sınav notu tabloda hazır. Ortalamalarını hesaplayıp kimin geçtiğini bulacağız.</p>
        <p>Bu derste hesap tablosunun en çok zaman kazandıran özelliğini öğreneceğiz: <b>bir formülü bir kez yazıp bütün satırlara kopyalamak</b>.</p>`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); maxed(c, 'sheet', { data: notData() }); },
    },
    {
      title: 'İlk ortalama',
      html: '<p><b>D2</b> hücresine Ayşe\'nin ortalamasını yazın:</p><div class="target">=ORTALAMA(B2:C2)</div>',
      setup: (c) => sheetOpen(c, notData()),
      hint: '“B2:C2” B2\'den C2\'ye kadar demektir: Ayşe\'nin iki notu.',
      on: (ev, c) => {
        if (ev.type === 'xl-edit' && ev.addr === 'D2' && ev.error) c.warn(`Formülde hata var (${ev.error}). D2'ye tıklayıp formül çubuğunda kontrol edin.`);
        return when((x) => near(cell(x, 'D2').value, ort(0)) && cell(x, 'D2').raw.startsWith('='))(ev, c);
      },
      onSkip: seedIt({ D2: '=ORTALAMA(B2:C2)' }),
      done: 'Ayşe\'nin ortalaması 77,5. Şimdi diğer beş öğrenci için aynı formülü tek tek yazmayacağız.',
    },
    {
      title: 'Formülü kopyalayın',
      html: `<ol class="steps"><li><b>D2</b>\'ye tıklayın, ${K('Ctrl', 'C')} (hücrenin etrafında kesik çizgi belirir).</li><li><b>D3</b>\'ten <b>D7</b>\'ye kadar sürükleyerek seçin.</li><li>${K('Ctrl', 'V')}.</li></ol>`,
      combo: ['Ctrl', 'KeyV'],
      hint: 'Seçim yaparken fare tuşunu D3\'te basıp D7\'de bırakın. Bütün ortalamalar bir anda gelir.',
      on: when((c) => rows.slice(1).every((r, i) => near(cell(c, 'D' + r).value, ort(i + 1)))),
      onSkip: seedIt({ D3: '=ORTALAMA(B3:C3)', D4: '=ORTALAMA(B4:C4)', D5: '=ORTALAMA(B5:C5)', D6: '=ORTALAMA(B6:C6)', D7: '=ORTALAMA(B7:C7)' }),
      done: 'Altı ortalama bir anda hesaplandı!',
    },
    rehberSoru({
      title: 'Formül nasıl değişti?',
      html: '<p><b>D5</b> hücresine tıklayıp üstteki formül çubuğuna bakın. Ne yazıyor?</p>',
      opts: ['=ORTALAMA(B2:C2)', '=ORTALAMA(B5:C5)', '42,5'],
      ok: 1,
      wrong: 'D5\'e tıklayıp formül çubuğuna (fx yazan yerin yanı) bakın.',
      why: 'Formül kopyalanırken satır numaraları kendiliğinden kaydı: 2. satırdaki formül 5. satırda B5:C5 oldu. Buna <b>göreli başvuru</b> denir.',
    }),
    {
      title: 'EĞER: Geçti mi, kaldı mı?',
      html: '<p>Ortalaması <b>50 ve üstü</b> olan geçer. <b>E2</b>\'ye yazın:</p><div class="target">=EĞER(D2>=50;"Geçti";"Kaldı")</div>',
      hint: '; (noktalı virgül) Shift + virgül ile yazılır. Tırnak (") 1\'in solundaki tuştur. >= için önce > yazın: Z\'nin solundaki < tuşuna Shift ile basın; sonra =. Okunuşu: “D2, 50\'den büyük ya da eşitse Geçti, değilse Kaldı”.',
      on: (ev, c) => {
        if (ev.type === 'xl-edit' && ev.addr === 'E2' && ev.error) c.warn(`Formülde hata var (${ev.error}). Tırnakları ve noktalı virgülleri kontrol edin.`);
        return when((x) => cell(x, 'E2').text === 'Geçti' && cell(x, 'E2').raw.startsWith('='))(ev, c);
      },
      onSkip: seedIt({ E2: '=EĞER(D2>=50;"Geçti";"Kaldı")' }),
      done: 'EĞER bir soru sorar: koşul doğruysa ilk cevabı, yanlışsa ikinci cevabı yazar.',
    },
    {
      title: 'Doldurma tutamacı',
      html: '<p>Kopyalamanın daha hızlı yolu: <b>E2</b>\'ye tıklayın. Seçili hücrenin sağ alt köşesinde <b>küçük yeşil bir kare</b> var. Fareyle bu kareyi tutup <b>E7</b>\'ye kadar aşağı sürükleyin.</p>',
      mouse: '🖱 Sağ alttaki kareyi aşağı sürükleyin',
      hint: 'Fare tam kareye gelince işaretçi ince bir artıya dönüşür. Gerçek Excel\'de karenin üzerine çift tıklamak da tabloyu sonuna kadar doldurur.',
      on: when((c) => rows.every((r, i) => cell(c, 'E' + r).text === (ort(i) >= 50 ? 'Geçti' : 'Kaldı'))),
      onSkip: seedIt({ E2: '=EĞER(D2>=50;"Geçti";"Kaldı")', E3: '=EĞER(D3>=50;"Geçti";"Kaldı")', E4: '=EĞER(D4>=50;"Geçti";"Kaldı")', E5: '=EĞER(D5>=50;"Geçti";"Kaldı")', E6: '=EĞER(D6>=50;"Geçti";"Kaldı")', E7: '=EĞER(D7>=50;"Geçti";"Kaldı")' }),
      done: 'Mehmet ve Ali kaldı. Doldurma tutamacı sayı serilerini de devam ettirir: 1, 2 yazıp aşağı çekerseniz 3, 4, 5… gelir.',
    },
    {
      title: 'Kalanları kırmızı yapın',
      html: '<ol class="steps"><li><b>E2</b>\'den <b>E7</b>\'ye kadar seçin.</li><li>Şeritteki <b>🎨 Koşullu Biçim</b>\'e tıklayın.</li><li><b>eşit olanları</b> seçin, kutuya <b>Kaldı</b> yazın, renk <b>Kırmızı</b>, <b>Uygula</b>.</li></ol><p class="mut">Gerçek Excel\'de: Giriş → <b>Koşullu Biçimlendirme</b> → Hücre Vurgulama Kuralları → <b>Eşittir…</b> Sayılar için aynı listede <b>Büyüktür…</b> ve <b>Küçüktür…</b> var.</p>',
      mouse: '🖱 E2:E7 → 🎨',
      on: when((c) => cell(c, 'E3').color === 'kirmizi' && cell(c, 'E5').color === 'kirmizi' && !cell(c, 'E2').color),
      done: 'Kalanlar bir bakışta görünüyor. Bir not değişirse renk de kendiliğinden değişir.',
    },
    {
      title: 'Not değişince',
      html: '<p>Ali bütünleme sınavında 2. sınavdan <b>80</b> aldı. <b>C5</b>\'e <b>80</b> yazın ve ne olduğuna bakın.</p>',
      on: when((c) => cell(c, 'E5').text === 'Geçti'),
      onSkip: seedIt({ C5: '80' }),
      done: 'Ali\'nin ortalaması 55 oldu, durumu “Geçti”ye döndü ve kırmızı renk kalktı. Formüller ve koşullu biçim birlikte çalışır.',
    },
    {
      title: 'Sınıf istatistiği',
      html: '<p><b>A9</b>\'a <b>En yüksek</b>, <b>D9</b>\'a <b>=MAK(D2:D7)</b> yazın.</p><p><b>A10</b>\'a <b>Geçen sayısı</b>, <b>D10</b>\'a şunu yazın:</p><div class="target">=EĞERSAY(E2:E7;"Geçti")</div>',
      hint: 'EĞERSAY, aralıktaki hücrelerden koşula uyanları sayar. Koşul ">=50" gibi bir sayı karşılaştırması da olabilir.',
      on: when((c) => near(cell(c, 'D9').value, 92.5) && near(cell(c, 'D10').value, 5)),
      done: 'En yüksek ortalama 92,5; 6 öğrenciden 5\'i geçti.',
    },
    {
      title: 'Başarıya göre sıralayın',
      html: '<p><b>D</b> sütununda (Ortalama) bir öğrencinin hücresine tıklayın, <b>↓ Z→A</b> ile büyükten küçüğe sıralayın.</p><p class="mut">Bu tabloda Toplam satırı yok, o yüzden tek hücre yeter. Altında Toplam satırı olan bir tabloyu sıralarken ise önce yalnızca veri satırlarını seçin (Hesap Tablosu 2. ders).</p>',
      on: (ev, c) => ev.type === 'xl-sort' && ev.desc && ev.col === 'D' && norm(cell(c, 'A2').raw) === 'fatma' && near(cell(c, 'D2').value, 92.5),
      done: 'Fatma en üstte. Formüller satırlarıyla birlikte taşındı; ortalamalar ve durumlar yine doğru.',
    },
    { final: true, title: 'Tebrikler! 🎉', html: '<p>Formül kopyalamayı ve EĞER işlevini öğrendiniz:</p>' },
  ],
};

// ---- 4. ders: alışveriş ve faturalar. Yüzde, $ ile mutlak başvuru, ETOPLA, filtre ----
const ALIS = [['Ekmek', 'Market', 10], ['Süt', 'Market', 35], ['Elektrik', 'Fatura', 750], ['Deterjan', 'Market', 120], ['Su', 'Fatura', 300], ['İnternet', 'Fatura', 400]];
const alisData = () => {
  const cells = { A1: 'KDV oranı', B1: '%20', A3: 'Ürün', B3: 'Kategori', C3: 'Fiyat', D3: 'KDV\'li fiyat' };
  ALIS.forEach(([a, b, c], i) => { cells['A' + (i + 4)] = a; cells['B' + (i + 4)] = b; cells['C' + (i + 4)] = String(c); });
  return { cells, fmt: { B1: { f: 'pct', b: true }, A3: { b: true }, B3: { b: true }, C3: { b: true }, D3: { b: true } } };
};
const kdv = (i, o = 0.2) => ALIS[i][2] * (1 + o);

export const hesap4 = {
  id: 'hesap4', icon: '🧾', title: 'Hesap tablosu: mutlak başvuru ($), ETOPLA, filtre', minutes: 35, stage: 'desktop',
  desc: 'Fatura listesi: yüzde, mutlak başvuru ($), ETOPLA ve filtre.',
  summary: [
    ['%20', 'Yüzde: hücreye %20 yazılır, hesapta 0,2 olarak kullanılır'],
    ['B2 → B3', 'Göreli başvuru: formül aşağı kopyalanınca kayar'],
    ['$B$1', 'Mutlak (sabit) başvuru: formül kopyalanınca B1 hiç kaymaz'],
    ['F4 (gerçek Excel\'de)', 'Formülde hücre adresine $ işaretlerini koyar'],
    ['=ETOPLA(B4:B9;"Market";D4:D9)', 'Kategorisi Market olanların tutarlarını toplar'],
    ['🔽 Filtre', 'Başlıklara ▾ ekler; seçilen değerlere göre satırları gizler (Excel\'de Veri → Filtre)'],
    ['🔽 Filtre (tekrar)', 'Filtreyi kaldırır, bütün satırlar görünür'],
  ],
  steps: [
    {
      title: 'Alışveriş ve faturalar',
      html: `<p>Bir aylık harcamalar tabloda. Fiyatlara <b>KDV</b> ekleyip kategoriye göre toplayacağız.</p>
        <p><b>B1</b>\'de KDV oranı var: <b>%20</b>. Hücreye <b>%20</b> yazınca hesap tablosu bunu 0,2 olarak kullanır.</p>`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); maxed(c, 'sheet', { data: alisData() }); },
    },
    {
      title: 'Mutlak başvuru: $',
      html: `<p><b>D4</b>\'e ekmeğin KDV\'li fiyatını yazın:</p><div class="target">=C4*(1+$B$1)</div>
        <p>Neden <b>$</b>? Formülü aşağı kopyalayınca C4 → C5, C6 olsun isteriz; ama KDV oranı hep <b>B1</b>\'de kalmalı. <b>$</b> işareti adresi “sabitler”. Buna <b>mutlak (sabit) başvuru</b> denir.</p>`,
      setup: (c) => sheetOpen(c, alisData()),
      hint: '$ işareti AltGr + 4 ile yazılır. Gerçek Excel\'de formülde B1 yazdıktan sonra F4\'e basmak da $B$1 yapar.',
      on: (ev, c) => {
        if (ev.type === 'xl-edit' && ev.addr === 'D4' && ev.error) c.warn(`Formülde hata var (${ev.error}). Parantezleri ve $ işaretlerini kontrol edin.`);
        return when((x) => near(cell(x, 'D4').value, kdv(0)) && /\$B\$1/i.test(cell(x, 'D4').raw))(ev, c);
      },
      onSkip: seedIt({ D4: '=C4*(1+$B$1)' }),
      done: 'Ekmek KDV ile 12 TL. (Buradaki %20 örnek orandır; gerçekte ekmekte KDV daha düşüktür.)',
    },
    {
      title: 'Aşağı kopyalayın',
      html: '<p><b>D4</b>\'ün doldurma tutamacını (sağ alttaki küçük kare) <b>D9</b>\'a kadar aşağı sürükleyin. (Ctrl + C / Ctrl + V de olur.)</p>',
      mouse: '🖱 Doldurma tutamacı → D9',
      on: when((c) => ALIS.every((_, i) => near(cell(c, 'D' + (i + 4)).value, kdv(i)))),
      onSkip: seedIt({ D5: '=C5*(1+$B$1)', D6: '=C6*(1+$B$1)', D7: '=C7*(1+$B$1)', D8: '=C8*(1+$B$1)', D9: '=C9*(1+$B$1)' }),
      done: 'Bütün KDV\'li fiyatlar hesaplandı.',
    },
    rehberSoru({
      title: 'Hangisi sabit kaldı?',
      html: '<p><b>D9</b>\'a tıklayıp formül çubuğuna bakın. Ne yazıyor?</p>',
      opts: ['=C4*(1+$B$1)', '=C9*(1+$B$1)', '=C9*(1+B6)'], ok: 1,
      wrong: 'D9\'a tıklayıp üstteki formül çubuğuna bakın.',
      why: 'C4 → C9 oldu (göreli başvuru), ama $B$1 olduğu gibi kaldı (mutlak başvuru). $ olmasaydı B1 → B6 olurdu ve boş bir hücreyle hesap yapılırdı.',
    }),
    {
      title: 'Oran değişirse',
      html: '<p>Bu ürünlerde KDV <b>%10</b> oldu diyelim. <b>B1</b>\'e <b>%10</b> yazın. KDV\'li fiyatlara ne oluyor?</p>',
      on: when((c) => near(cell(c, 'D4').value, kdv(0, 0.1)) && near(cell(c, 'D9').value, kdv(5, 0.1))),
      onSkip: seedIt({ B1: '%10' }),
      done: 'Tek bir hücreyi değiştirdiniz, altı fiyat birden güncellendi. Oranı ayrı bir hücreye yazmanın faydası budur.',
    },
    {
      title: 'Kategori toplamı: ETOPLA',
      html: '<p><b>A11</b>\'e <b>Market toplamı</b> yazın. <b>D11</b>\'e:</p><div class="target">=ETOPLA(B4:B9;"Market";D4:D9)</div><p class="mut">Okunuşu: B4:B9\'da “Market” yazan satırların D sütunundaki tutarlarını topla.</p>',
      hint: 'Üç parça noktalı virgülle ayrılır: nerede aranacak; ne aranacak (tırnak içinde); neyin toplanacağı.',
      on: (ev, c) => {
        if (ev.type === 'xl-edit' && ev.addr === 'D11' && ev.error) c.warn(`Formülde hata var (${ev.error}).`);
        return when((x) => near(cell(x, 'D11').value, (10 + 35 + 120) * 1.1))(ev, c);
      },
      onSkip: seedIt({ A11: 'Market toplamı', D11: '=ETOPLA(B4:B9;"Market";D4:D9)' }),
      done: 'Markete KDV dahil 181,50 TL harcanmış. Faturalar için "Fatura" yazmanız yeter.',
    },
    {
      title: 'Filtre',
      html: '<p class="mut">Gerçek Excel\'de: Veri sekmesi → <b>Filtre</b> (ya da Giriş → Sırala ve Filtre Uygula → Filtre).</p><ol class="steps"><li>Tablonun içinde bir hücreye tıklayın (ör. <b>A4</b>).</li><li>Şeritteki <b>🔽 Filtre</b>\'ye tıklayın: başlıklarda ▾ belirir.</li><li><b>Kategori</b> başlığındaki <b>▾</b>\'ye tıklayın, <b>Market</b>\'in işaretini kaldırıp <b>Tamam</b>.</li></ol>',
      mouse: '🖱 Filtre → Kategori ▾',
      on: when((c) => cell(c, 'A4').hidden && !cell(c, 'A6').hidden && cell(c, 'A5').hidden),
      onSkip: (c) => X(c)?.filterSet('B', ['Fatura'], 'A4'),
      done: 'Yalnızca faturalar görünüyor. Satırlar silinmedi, sadece gizlendi; en altta kaç kaydın gösterildiği yazar.',
    },
    {
      title: 'Filtreyi kaldırın',
      html: '<p><b>🔽 Filtre</b> düğmesine bir kez daha tıklayın: bütün satırlar geri gelir.</p>',
      on: (ev, c) => ev.type === 'xl-filter-off' && !cell(c, 'A4').hidden,
      done: 'Filtre, uzun listelerde aradığınızı bulmanın en hızlı yoludur.',
    },
    { final: true, title: 'Tebrikler! 🎉', html: '<p>Mutlak başvuru, ETOPLA ve filtreyi öğrendiniz:</p>' },
  ],
};

// ---- 5. ders: yüzde hesabı ve mutlak başvuru. Toplam içindeki pay (=B2/$B$7), F4, Yüzde Stili, Ondalık Artır, indirim ve artış oranı ----
const PAY = [['Kira', 6000], ['Market', 5200], ['Elektrik', 800], ['Doğalgaz', 1600], ['Diğer', 2400]];
const PAY_TOP = 16000;
const yuzdeData = () => {
  const cells = { A1: 'Gider', B1: 'Tutar', C1: 'Payı', A7: 'Toplam',
    A9: 'Ürün', B9: 'Fiyat', C9: 'İndirimli fiyat', E9: 'İndirim oranı', E10: '%15', A10: 'Ceket', B10: '2400', A11: 'Ayakkabı', B11: '1800', A12: 'Çanta', B12: '950',
    A14: 'Eski kira', B14: '6000', A15: 'Yeni kira', B15: '7500', A16: 'Artış oranı' };
  PAY.forEach(([a, b], i) => { cells['A' + (i + 2)] = a; cells['B' + (i + 2)] = String(b); });
  const fmt = { E10: { f: 'pct' } };
  for (const a of ['A1', 'B1', 'C1', 'A7', 'B7', 'A9', 'B9', 'C9', 'E9', 'A16']) fmt[a] = { b: true };
  return { cells, fmt, colW: { 0: 10, 2: 11, 4: 11 } };
};
const yuzdeEv = ['xl-edit', 'xl-fill', 'xl-paste', 'xl-format', 'xl-style', 'xl-select'];
const yz = (test) => (ev, c) => yuzdeEv.includes(ev.type) && !!test(c);
const payOk = (c) => PAY.every(([, b], i) => near(cell(c, 'C' + (i + 2)).value, b / PAY_TOP));

export const excelYuzde = {
  id: 'excel-yuzde', icon: '💯', title: 'Yüzde hesabı ve mutlak başvuru ($)', minutes: 35, stage: 'desktop',
  desc: 'Her giderin toplam içindeki payı, F4 ile $ koymak, Yüzde Stili, indirim ve artış oranı.',
  summary: [
    ['=B2/$B$7', 'Payı: bir kalemin toplamın ne kadarı olduğu (bölme)'],
    ['Göreli başvuru (B2)', 'Formül aşağı kopyalanınca B3, B4… diye kayar'],
    ['Mutlak başvuru ($B$7)', 'Formül nereye kopyalanırsa kopyalansın hep B7\'yi gösterir'],
    ['F4', 'Formül yazarken adresi $\'lı yapar: B7 → $B$7 → B$7 → $B7 → B7'],
    ['% (Yüzde Stili)', '0,375 → 38%: sayıyı yüzde olarak gösterir'],
    ['Ondalık Artır', '38% → 37,5%: virgülden sonra bir basamak daha gösterir'],
    ['=B10*(1-$E$10)', '%15 indirimli fiyat'],
    ['=(B15-B14)/B14', 'Artış oranı: fark ÷ eski değer'],
    ['Gerçek Excel\'de', 'Yüzde Stili ve Ondalık Artır: Giriş sekmesi → Sayı bölümü'],
  ],
  steps: [
    {
      title: 'Toplamın yüzde kaçı?',
      html: `<p>Ay sonunda soru hep aynıdır: <b>Paramın ne kadarı kiraya gidiyor?</b> Bunun cevabı bir <b>yüzde</b>dir.</p>
        <p>Bir kalemin payı = kalem ÷ toplam. Kira 6.000 ₺, bütün giderler 16.000 ₺ ise 6000 ÷ 16000 = 0,375; yani <b>%37,5</b>.</p>
        <p>Bu derste payları formülle bulacağız, sonra indirimli fiyat ve zam oranı hesaplayacağız. Bu sırada Excel'in en önemli kurallarından birini öğreneceğiz: <b>mutlak başvuru</b>.</p>`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); maxed(c, 'sheet', { data: yuzdeData() }); },
    },
    {
      title: 'Önce toplam',
      html: `<p><b>B7</b> hücresine tıklayın, <b>∑ Otomatik Toplam</b>'a basın ve ${K('Enter')}.</p>`,
      setup: (c) => sheetOpen(c, yuzdeData()),
      hint: '∑ formülü önerir: =TOPLA(B2:B6). Enter\'a basınca onaylanır.',
      on: yz((c) => near(cell(c, 'B7').value, PAY_TOP) && cell(c, 'B7').raw.startsWith('=')),
      onSkip: seedIt({ B7: '=TOPLA(B2:B6)' }),
      done: 'Bütün giderler 16.000 ₺.',
    },
    {
      title: 'Kiranın payı',
      html: `<p><b>C2</b> hücresine yazın ve ${K('Enter')}:</p><div class="target">=B2/B7</div>`,
      hint: 'Bölü işareti (/) Shift + 7 ile yazılır.',
      on: yz((c) => near(cell(c, 'C2').value, 0.375) && cell(c, 'C2').raw.startsWith('=')),
      onSkip: seedIt({ C2: '=B2/B7' }),
      done: '<b>0,375</b> çıktı: kira, giderlerin 0,375\'i. Yüzde olarak göstermeyi birazdan yapacağız.',
    },
    {
      title: 'Aşağı çekin',
      html: '<p><b>C2</b>\'nin doldurma tutamacını (sağ alttaki küçük kare) <b>C6</b>\'ya kadar aşağı çekin. Ne oluyor?</p>',
      mouse: '🖱 Doldurma tutamacı → C6',
      on: yz((c) => (/^#/.test(cell(c, 'C3').text) || near(cell(c, 'C3').value, 4500 / PAY_TOP)) && cell(c, 'C6').raw !== ''),
      onSkip: seedIt({ C3: '=B3/B8', C4: '=B4/B9', C5: '=B5/B10', C6: '=B6/B11' }),
      done: 'Alttaki hücrelerde <b>#SAYI/0!</b> çıktı. C3\'e tıklayıp formül çubuğuna bakın: <b>=B3/B8</b>. B7 de kayıp B8 oldu; B8 boş, boş hücreye bölünemez.',
    },
    {
      title: 'Mutlak başvuru: F4',
      html: `<p>Formül aşağı kopyalanırken B2 → B3 olsun isteriz (buna <b>göreli başvuru</b> denir). Ama toplam hep <b>B7</b>'de kalmalı. Adresi sabitlemek için önüne <b>$</b> konur: <b>$B$7</b>. Buna <b>mutlak başvuru</b> denir.</p>
        <ol class="steps"><li><b>C2</b>'ye tıklayın ve ${K('F2')}'ye basın: imleç formülün sonunda, B7'nin hemen arkasında durur.</li><li>${K('F4')}'e bir kez basın: B7 → <b>$B$7</b> olur.</li><li>${K('Enter')}.</li></ol>`,
      hint: 'F4, klavyenin en üst sırasındaki F tuşlarından dördüncüsüdür. Dizüstü bilgisayarda Fn tuşuyla birlikte basmanız gerekebilir. $ işaretini elle de yazabilirsiniz: AltGr + 4.',
      on: (ev, c) => {
        if (ev.type === 'xl-f4') c.s.f4 = true;
        return yz((x) => /\$B\$7/i.test(cell(x, 'C2').raw) && near(cell(x, 'C2').value, 0.375))(ev, c);
      },
      onSkip: seedIt({ C2: '=B2/$B$7' }),
      done: (c) => (c.s.f4 ? 'Formül artık <b>=B2/$B$7</b>. F4 en kolay yoldur; yazarken adresin hemen arkasındayken basmanız yeter.' : 'Formül artık <b>=B2/$B$7</b>. $ işaretlerini elle yazdınız; gerçek Excel\'de F4 daha kolaydır, bir sonraki formülde deneyin.'),
    },
    {
      title: 'Yeniden aşağı çekin',
      html: '<p><b>C2</b>\'nin doldurma tutamacını yine <b>C6</b>\'ya kadar çekin.</p>',
      on: yz(payOk),
      check: payOk,
      onSkip: seedIt({ C2: '=B2/$B$7', C3: '=B3/$B$7', C4: '=B4/$B$7', C5: '=B5/$B$7', C6: '=B6/$B$7' }),
      done: 'Bütün paylar hesaplandı. Hata yok, çünkü her satırdaki formül aynı toplama ($B$7) bölüyor.',
    },
    rehberSoru({
      title: 'C5\'te ne yazıyor?',
      html: '<p><b>C5</b> hücresine tıklayıp formül çubuğuna bakın. Hangisi?</p>',
      opts: ['=B5/B10', '=B2/$B$7', '=B5/$B$7'], ok: 2,
      wrong: 'C5\'e tıklayın ve üstteki formül çubuğunu okuyun.',
      why: 'Doğru. B2 → B5 oldu (göreli başvuru, kaydı); $B$7 hiç değişmedi (mutlak başvuru).',
    }),
    {
      title: 'Yüzde Stili',
      html: '<p><b>C2</b>\'den <b>C6</b>\'ya kadar seçin ve şeritteki <b>%</b> (Yüzde Stili) düğmesine basın.</p>',
      hint: 'Gerçek Excel\'de: Giriş sekmesi → Sayı bölümündeki % düğmesi.',
      on: yz((c) => ['C2', 'C3', 'C4', 'C5', 'C6'].every((a) => cell(c, a).f === 'pct')),
      onSkip: fmtAll(['C2', 'C3', 'C4', 'C5', 'C6'], { f: 'pct' }),
      done: '0,375 artık <b>38%</b> görünüyor. Yüzde Stili sayıyı 100 ile çarpıp % işareti koyar; virgülden sonrasını yuvarlayarak gösterir.',
    },
    {
      title: 'Ondalık Artır',
      html: '<p>C2:C6 seçiliyken <b>Ondalık Artır</b> düğmesine (<b>,0→,00</b>) bir kez basın.</p>',
      on: yz((c) => X(c).fmtOf('C2').dp === 1 && X(c).fmtOf('C6').dp === 1),
      onSkip: fmtAll(['C2', 'C3', 'C4', 'C5', 'C6'], { dp: 1 }),
      done: 'Kira <b>37,5%</b>, market 32,5%. Görünüş değişti; sayının kendisi hep 0,375 idi.',
    },
    {
      title: '%15 indirim',
      html: `<p>Mağazada her şeyde <b>%15 indirim</b> var; oran <b>E10</b>'da yazılı. İndirimli fiyat = fiyat × (1 − oran).</p>
        <ol class="steps"><li><b>C10</b>'a <b>=B10*(1-E10</b> yazın.</li><li>${K('F4')}'e basın: E10 → <b>$E$10</b>.</li><li><b>)</b> yazıp ${K('Enter')}.</li><li>C10'un doldurma tutamacını <b>C12</b>'ye kadar çekin.</li></ol>`,
      target: '=B10*(1-$E$10)',
      hint: 'Kapanış parantezini F4\'ten sonra yazın; F4 imlecin hemen önündeki adresi değiştirir. Eksi (-) tuşu 0\'ın iki sağındadır.',
      on: yz((c) => near(cell(c, 'C10').value, 2040) && near(cell(c, 'C11').value, 1530) && near(cell(c, 'C12').value, 807.5) && /\$E\$10/i.test(cell(c, 'C11').raw)),
      onSkip: seedIt({ C10: '=B10*(1-$E$10)', C11: '=B11*(1-$E$10)', C12: '=B12*(1-$E$10)' }),
      done: 'Ceket 2.040 ₺, ayakkabı 1.530 ₺, çanta 807,50 ₺. İndirim %20 olursa yalnızca E10\'u değiştirmeniz yeter.',
    },
    {
      title: 'Kiraya yüzde kaç zam geldi?',
      html: `<p>Kira 6.000 ₺'den 7.500 ₺'ye çıktı. Artış oranı = (yeni − eski) ÷ eski.</p>
        <ol class="steps"><li><b>B16</b>'ya <b>=(B15-B14)/B14</b> yazıp ${K('Enter')}.</li><li>B16'yı seçip <b>%</b> (Yüzde Stili) düğmesine basın.</li></ol>`,
      target: '=(B15-B14)/B14',
      hint: 'Parantez önemlidir: önce fark bulunur, sonra eski kiraya bölünür. Parantezsiz yazarsanız Excel önce bölmeyi yapar.',
      on: yz((c) => near(cell(c, 'B16').value, 0.25) && cell(c, 'B16').f === 'pct'),
      onSkip: seedIt({ B16: '=(B15-B14)/B14' }, { B16: { f: 'pct' } }),
      done: 'Artış <b>25%</b>: 1.500 ₺\'lik fark, eski kiranın dörtte biri.',
    },
    rehberSoru({
      title: 'F4 ne yapar?',
      html: '<p>Formül yazarken <b>B7</b> adresinin hemen arkasındayken <b>F4</b>\'e bir kez basarsanız ne olur?</p>',
      opts: ['Formül onaylanır', 'B7, $B$7 olur: formül kopyalanınca B7 kaymaz', 'B7 silinir'], ok: 1,
      wrong: 'Bu derste C2\'deki formülde ne olduğunu hatırlayın.',
      why: 'Doğru. F4 adresi mutlak başvuruya çevirir. Bir daha basarsanız B$7, sonra $B7, sonra yeniden B7 olur.',
    }),
    { final: true, title: 'Tebrikler! 🎉', html: '<p>Yüzde hesabı ve mutlak başvuru:</p>' },
  ],
};
