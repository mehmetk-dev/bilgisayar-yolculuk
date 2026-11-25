import { info } from './kalip.js';
import { ARAMA, KUTUPHANE, MUZE, SAATLER, tarayiciSahnesi } from './tarayicilar-sahne.js';

const adres = (s) => `<code>${s}</code>`;
const acildi = (ev, hedef, kaynak = 'address') =>
  ev.type === 'tb-git' && ev.kaynak === kaynak && ev.sayfa.adres === hedef && !ev.sayfa.hata;
const arandi = (ev) => ev.type === 'tb-git' && ev.kaynak === 'address' &&
  ev.sayfa.arama?.toLocaleLowerCase('tr').replace(/\s+/g, ' ') === ARAMA;

function sahneAdimi({ baslangic, markalariGoster, yenidenKur, on, ...adim }) {
  return {
    ...adim,
    scene(el, ctx) {
      tarayiciSahnesi(el, ctx, { baslangic, markalariGoster, yenidenKur });
    },
    on(ev, ctx) {
      if (ev.type === 'tb-bos-adres') {
        ctx.warn('Önce adres çubuğuna bir adres ya da arama kelimesi yazın.');
        return false;
      }
      return on(ev, ctx);
    },
  };
}

const gezintiSirasi = [
  ['Yeni sekmeyi açın.', (ev) => ev.type === 'tb-yeni' && ev.sekmeSirasi === 2],
  ['İkinci sekmede kütüphane adresine gidin.', (ev) => ev.sekmeSirasi === 2 && acildi(ev, KUTUPHANE)],
  ['Çalışma saatleri bağlantısını açın.', (ev) => ev.sekmeSirasi === 2 && acildi(ev, SAATLER, 'link')],
  ['Geri düğmesiyle kütüphaneye dönün.', (ev) => ev.type === 'tb-back' && ev.sekmeSirasi === 2 && ev.sayfa.adres === KUTUPHANE],
  ['İleri düğmesiyle çalışma saatlerine dönün.', (ev) => ev.type === 'tb-forward' && ev.sekmeSirasi === 2 && ev.sayfa.adres === SAATLER],
  ['Çalışma saatleri sayfasını yenileyin.', (ev) => ev.type === 'tb-reload' && ev.sekmeSirasi === 2 && ev.sayfa.adres === SAATLER],
  ['Çalışma saatlerini yıldızla kaydedin.', (ev) => ev.type === 'tb-bookmark' && ev.eklendi && ev.sekmeSirasi === 2 && ev.sayfa.adres === SAATLER],
  ['İkinci sekmeyi kapatın.', (ev) => ev.type === 'tb-close' && ev.tiklananSekmeSirasi === 2 && ev.sekmeSirasi === 1 && ev.sayfa.adres === MUZE],
];

export const tarayicilarBilgi = {
  id: 'tarayicilar', icon: '🧭', title: 'Tarayıcılar: Edge, Chrome, Firefox ve diğerleri',
  minutes: 25, stage: 'scene', progressVersion: 1,
  desc: 'Dört tarayıcıyı karşılaştırın. Adres, arama, sekmeler ve yer imlerini çevrimdışı deneyin.',
  summary: [
    ['Tarayıcı', 'Edge, Chrome, Firefox veya Safari gibi, internet sayfalarını gösteren uygulama. Opera ve Brave de birer tarayıcıdır.'],
    ['Arama motoru', 'Google veya Bing gibi, yazdığınız kelimelere göre sayfa bağlantıları bulan hizmet.'],
    ['İnternet sitesi', 'Bir adreste bulunan sayfalar. Örneğin kütüphanenin ana sayfası ve çalışma saatleri.'],
    ['Gezinme', 'Adres çubuğu bir adresi açar veya kelimeleri arar. Her sekmenin geri ve ileri yolu ayrıdır. Yenile açık sayfayı yeniden yükler.'],
    ['Yer imi', 'Daha sonra kolayca açmak istediğiniz bir sayfayı yıldızla kaydedin. Edge’de buna “Sık kullanılanlar” da denir.'],
    ['Menü', 'Daha önce ziyaret ettiklerinizi Geçmiş’te, aldığınız dosyaları İndirilenler’de bulun. Gizli pencere ziyaretleri normal geçmişe eklemez.'],
  ],
  steps: [
    sahneAdimi({
      title: 'Adres biliyorsanız gidin, bilmiyorsanız arayın',
      html: `<p><strong>Tarayıcı</strong>, sayfaları açan uygulamadır. Sağdaki örnek tarayıcıda bir <strong>siteyi</strong> doğrudan açıp ardından bir <strong>arama motoruyla</strong> başka bir siteyi bulacaksınız.</p>
        <ol class="steps">
          <li>Adres çubuğuna ${adres(KUTUPHANE)} yazın ve <b>Git</b>’e tıklayın.</li>
          <li>Çubuktaki adresi silip <b>${ARAMA}</b> yazın ve <b>Git</b>’e tıklayın. Arama motorunun bulduğu bağlantıya bakın.</li>
          <li><b>Kent Müzesi</b> sonucuna tıklayıp müzenin internet sitesini açın.</li>
        </ol>`,
      on(ev, c) {
        if (acildi(ev, KUTUPHANE)) {
          c.s.adresAcildi = true;
          c.note('Kütüphane sitesi doğrudan açıldı. Şimdi müze saatlerini arayın.');
        } else if (c.s.adresAcildi && arandi(ev)) {
          c.s.arandi = true;
          c.note('Arama motoru sonuç gösterdi. Kent Müzesi bağlantısını açın.');
        } else if (c.s.arandi && acildi(ev, MUZE, 'link')) {
          return true;
        } else if (ev.type === 'tb-git') {
          c.warn(c.s.adresAcildi ? 'Adres çubuğunda “müze saatleri” arayın ve bulunan Kent Müzesi sonucunu açın.' : 'Önce adres çubuğundan kutuphane.example sitesine gidin.');
        }
        return false;
      },
      done: 'Tarayıcı içinde bir adresi doğrudan açtınız, sonra bir arama sonucundan müzenin sayfasına ulaştınız.',
    }),
    sahneAdimi({
      title: 'Dört tarayıcıda aynı sayfa',
      markalariGoster: true,
      html: `<p><b>Edge, Chrome, Firefox ve Safari</b> düğmelerinin her birine tıklayın. Her seferinde <b>Kent Kütüphanesi</b> başka bir tarayıcıda açılacak.</p>
        <p>Her pencerede <b>adres çubuğunu</b>, açık sayfanın <b>sekmesini</b> ve <b>menü düğmesini</b> bulun. Safari örneğinde sekme satırının adres çubuğunun altına indiğine, Edge ve Chrome’da menü noktalarının yön değiştirdiğine bakın.</p>
        <p><b>Opera</b> (kırmızı O) ve <b>Brave</b> (turuncu aslan) da tarayıcıdır.</p>`,
      on(ev, c) {
        if (ev.type !== 'tb-marka') return false;
        (c.s.acilanlar ||= new Set()).add(ev.marka);
        return c.s.acilanlar.size === 4;
      },
      done: 'Dört tarayıcıda aynı siteyi gördünüz. Sekme, adres çubuğu ve menü her pencerede bulunur.',
    }),
    sahneAdimi({
      title: 'Sekme açın, gezin ve yer imi ekleyin',
      baslangic: MUZE,
      yenidenKur: true,
      html: `<p>Müze sayfası ilk sekmede açık kalsın. Kütüphanenin çalışma saatlerine ikinci sekmede bakın.</p>
        <ol class="steps">
          <li><b>+</b> ile ikinci sekmeyi açın. ${adres(KUTUPHANE)} yazıp <b>Git</b>’e ve ardından <b>Çalışma saatleri</b> bağlantısına tıklayın.</li>
          <li><b>← Geri</b> ile kütüphaneye dönün. <b>→ İleri</b> ile saatleri yeniden açın. <b>↻ Yenile</b>’ye tıklayın.</li>
          <li><b>☆</b> ile saatleri kaydedin. İkinci sekmedeki <b>×</b> ile sekmeyi kapatın.</li>
        </ol>`,
      on(ev, c) {
        if (ev.type === 'tb-reset') {
          c.s.gezinti = 0;
          c.note(gezintiSirasi[0][0]);
          return false;
        }
        const i = c.s.gezinti || 0;
        if (!gezintiSirasi[i][1](ev)) {
          if (['tb-git', 'tb-yeni', 'tb-close', 'tb-back', 'tb-forward', 'tb-reload', 'tb-bookmark'].includes(ev.type)) {
            if (ev.type === 'tb-close' && ev.tiklananSekmeSirasi === 1) {
              c.warn('İlk sekme kapandı. “Örneği baştan al” düğmesiyle tekrar deneyin.');
              return false;
            }
            if (ev.type === 'tb-close' && ev.tiklananSekmeSirasi === 2) c.s.gezinti = 0;
            c.warn(gezintiSirasi[c.s.gezinti || 0][0]);
          }
          return false;
        }
        c.s.gezinti = i + 1;
        if (c.s.gezinti === gezintiSirasi.length) return true;
        c.note(gezintiSirasi[c.s.gezinti][0]);
        return false;
      },
      done: 'Müze sayfası açık kaldı. Kütüphanenin çalışma saatlerini artık yer imlerinden açabilirsiniz.',
    }),
    sahneAdimi({
      title: 'Menüde günlük işler',
      baslangic: SAATLER,
      html: `<ol class="steps">
          <li>Dün baktığınız bir tarifi ararken <b>⋮ → Geçmiş</b> bölümüne bakarsınız.</li>
          <li>Burada <b>Saatleri indir</b>’e tıklayın. Bir bilet ya da belge indirirseniz yaptığınız gibi <b>⋮ → İndirilenler</b>’den dosya adını bulun.</li>
          <li>Ortak bilgisayarda sürpriz bir hediye ararken ziyaretleri normal geçmişe eklememek için <b>⋮ → Yeni Gizli pencere</b>’yi seçin. Edge’de bunun adı <b>InPrivate</b>’tır.</li>
        </ol>`,
      on(ev, c) {
        const bolum = ev.type === 'tb-ozel' ? 'private' : ev.type === 'tb-panel' ? ev.panel : '';
        if (!['history', 'downloads', 'private'].includes(bolum)) return false;
        if (bolum === 'downloads' && !ev.indirmeSayisi) {
          c.warn('Önce çalışma saatleri sayfasındaki “Saatleri indir” düğmesine tıklayın.');
          return false;
        }
        (c.s.bakilanlar ||= new Set()).add(bolum);
        return c.s.bakilanlar.size === 3;
      },
      done: 'Geçmiş, indirilen dosyalar ve gizli pencere menüden açılır.',
    }),
    sahneAdimi({
      title: 'Görev 1 · Siteye gidin',
      html: `<p>Kütüphanenin adresi ${adres(KUTUPHANE)}. Adresi çubuğa yazıp <b>Git</b>’e tıklayın.</p>`,
      on(ev, c) {
        if (acildi(ev, KUTUPHANE)) return true;
        if (ev.type === 'tb-git') c.warn('Kütüphane sitesine doğrudan gitmek için kutuphane.example adresini yazın.');
        return false;
      },
      done: 'Kent Kütüphanesi adres çubuğundan açıldı.',
    }),
    sahneAdimi({
      title: 'Görev 2 · İkinci sekmede arayın',
      baslangic: KUTUPHANE,
      html: `<p>Kütüphane ilk sekmede açık. <b>+</b> ile ikinci sekmeyi açın; adres çubuğuna <b>${ARAMA}</b> yazıp <b>Git</b>’e tıklayın.</p>`,
      on(ev, c) {
        if (ev.type === 'tb-yeni' && ev.sekmeSirasi === 2) c.note('İkinci sekme açık. Şimdi “müze saatleri” yazıp arayın.');
        if (arandi(ev) && ev.sekmeSirasi === 2) {
          if (ev.ilkSayfa.adres === KUTUPHANE) return true;
          c.warn('İlk sekmede kütüphane açık kalmalı. İlk sekmeye dönüp kutuphane.example adresini açın.');
          return false;
        }
        if (ev.type === 'tb-git') c.warn(ev.sekmeSirasi === 2 ? 'Arama için “müze saatleri” yazın.' : 'Aramayı ikinci sekmede yapın. İkinci sekme kapalıysa + düğmesiyle açın.');
        return false;
      },
      done: 'İkinci sekmede arama sonuçları, birinci sekmede kütüphane açık.',
    }),
    sahneAdimi({
      title: 'Görev 3 · Sayfayı yer imlerine ekleyin',
      baslangic: KUTUPHANE,
      html: '<p>Haftaya tekrar bakmak için açık olan <b>Kent Kütüphanesi</b> sayfasını <b>☆</b> düğmesiyle kaydedin.</p>',
      on(ev, c) {
        if (ev.type === 'tb-bookmark' && ev.eklendi && ev.sayfa.adres === KUTUPHANE) return true;
        if (ev.type === 'tb-bookmark' || ev.type === 'tb-git') c.warn('Kent Kütüphanesi ana sayfası açıkken adres çubuğunun sağındaki yıldıza tıklayın.');
        return false;
      },
      done: 'Yıldız doldu. Kent Kütüphanesi, Yer imleri satırında görünüyor.',
    }),
    { final: true, title: 'Tarayıcı görevlerini tamamladınız', html: '<p>Adres, arama ve yer imi görevlerini tamamladınız.</p>', scene: info('<div class="sc-big">🌐 ✔</div>') },
  ],
};
