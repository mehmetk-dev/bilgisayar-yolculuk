// 13. hafta ek sitesi (uydurma): Örnek Belediyesi'nin form sayfası. PDF form indirilir; PDF Okuyucu'da doldurulur, kaydedilir, yazdırılır.
import { esc } from './util.js';

const page = (title, html, cls = '') => ({ title, html: `<div class="wp ${cls}">${html}</div>` });
export const BELEDIYE_HOST = 'www.ornek-belediyesi.bel.tr';

const SU = [
  `<p class="pdf-org">ÖRNEK BELEDİYESİ<br>Su İşleri Müdürlüğü</p><h3>Su Abonelik Başvuru Formu</h3>
    <div class="pdf-form"><p>Adı soyadı: <span class="pdf-blank"></span></p><p>T.C. Kimlik No: <span class="pdf-blank"></span></p><p>Adres: <span class="pdf-blank" style="width:20em"></span></p><p>Telefon: <span class="pdf-blank"></span></p>
    <p>Başvuru ücreti: <b>150 ₺</b> (ödeme belediye veznesine yapılır)</p><p>İmza: <span class="pdf-blank"></span></p></div><p class="pdf-small">Sayfa 1 / 2</p>`,
  `<p class="pdf-org">ÖRNEK BELEDİYESİ<br>Su İşleri Müdürlüğü</p><h3>Başvuruda istenen belgeler</h3>
    <ul><li>Kimlik fotokopisi</li><li>Tapu fotokopisi ya da kira sözleşmesi</li><li>Doldurulmuş ve imzalanmış başvuru formu (1. sayfa)</li></ul>
    <p>Başvurular hafta içi 08.30 – 17.00 arasında, Su İşleri Müdürlüğü gişelerinde alınır.</p><p class="pdf-small">Sayfa 2 / 2: Bu sayfayı teslim etmeniz gerekmez.</p>`,
];
const CEVRE = [`<p class="pdf-org">ÖRNEK BELEDİYESİ<br>Çevre Temizlik Müdürlüğü</p><h3>Çevre Temizlik Talep Formu</h3><div class="pdf-form"><p>Adı soyadı: <span class="pdf-blank"></span></p><p>Mahalle ve sokak: <span class="pdf-blank" style="width:20em"></span></p><p>Talep: <span class="pdf-blank" style="width:20em"></span></p></div>`];

const FORMS = [
  { id: 'su', ad: 'Su abonelik başvuru formu', dosya: 'su abonelik başvuru formu.pdf', info: 'PDF · 2 sayfa · yeni su aboneliği için', pages: SU },
  { id: 'cevre', ad: 'Çevre temizlik talep formu', dosya: 'çevre temizlik talep formu.pdf', info: 'PDF · 1 sayfa · çöp, ilaçlama ve temizlik talepleri', pages: CEVRE },
];

const BELEDIYE = {
  name: 'Örnek Belediyesi', secure: true,
  render(path, q, ctx) {
    const head = `<div class="ob-top"><span>☎ Çağrı Merkezi: 153 · Hafta içi 08.30 – 17.00</span><span>📍 Cumhuriyet Meydanı No: 1</span></div>
      <header class="ed-head bld-head ob-head">
        <a class="ob-brand" data-href="${BELEDIYE_HOST}"><span class="ob-seal">🏛</span><span><b>Örnek Belediyesi</b><small>T.C. Örnek İlçe Belediyesi Resmî Portalı</small></span></a>
        <nav><a data-href="${BELEDIYE_HOST}" class="${path === '/' ? 'on' : ''}">Ana Sayfa</a><a data-href="${BELEDIYE_HOST}/formlar" class="${path === '/formlar' ? 'on' : ''}">Form ve Dilekçeler</a><a data-href="${BELEDIYE_HOST}/duyurular" class="${path === '/duyurular' ? 'on' : ''}">Duyurular</a></nav>
      </header>`;
    const foot = `<footer class="ob-foot"><span>© 2026 T.C. Örnek Belediyesi · Tüm hakları saklıdır.</span><span>Alo 153 · bilgi@ornek-belediyesi.bel.tr</span></footer>`;
    if (path === '/formlar') {
      return page('Form ve dilekçeler - Örnek Belediyesi', `${head}<div class="ed ob-main">
        <div class="ob-crumb"><a data-href="${BELEDIYE_HOST}">Ana Sayfa</a> / <span>Form ve Dilekçeler</span></div>
        <h1>Form ve Dilekçeler</h1>
        <p class="ob-lead">Müdürlüklerimize yapacağınız başvurular için gerekli formları <b>PDF olarak indirip</b> bilgisayarınızda doldurabilir, yazdırıp hizmet gişemize teslim edebilirsiniz.</p>
        <div class="ob-flist">
          ${FORMS.map((f) => `<div class="ed-row bld-form ob-frow"><div class="ob-fic">📕</div><div class="ob-fmeta"><b>${esc(f.ad)}</b><small>${esc(f.info)}</small></div><button type="button" class="ed-btn small" data-act="dl" data-id="${f.id}">⬇ PDF indir</button></div>`).join('')}
        </div>
        <div class="ob-note"><b>📌 Teslim Saatleri:</b> İndirip doldurduğunuz belgeleri hafta içi 08.30 – 17.00 saatleri arasında Belediye Hizmet Binası 1. kat gişelerine teslim edebilirsiniz.</div>
      </div>${foot}`, 'ob');
    }
    if (path === '/duyurular') {
      return page('Duyurular - Örnek Belediyesi', `${head}<div class="ed ob-main">
        <div class="ob-crumb"><a data-href="${BELEDIYE_HOST}">Ana Sayfa</a> / <span>Duyurular</span></div>
        <h1>Güncel Duyurular</h1>
        <div class="ob-ann">
          <article><time>10 Aralık 2026</time><b>Kış dönemi su sayaçlarının donmaya karşı korunması</b><p>Açıkta kalan su sayaçlarınızı yalıtım malzemesi ile kaplamanızı önemle hatırlatırız.</p></article>
          <article><time>04 Aralık 2026</time><b>Emlak vergisi 2. taksit ödemeleri tamamlandı</b><p>Vezne ve çevrimiçi ödeme kanallarımızdan yapılan işlemlere ilişkin makbuzlar e-Devlet’te görüntülenebilir.</p></article>
          <article><time>28 Kasım 2026</time><b>Mahalle kütüphanesi yeni çalışma saatleri</b><p>Kültür Merkezi kütüphanemiz cumartesi günleri 10.00 – 18.00 arasında açıktır.</p></article>
        </div>
      </div>${foot}`, 'ob');
    }
    return page('Örnek Belediyesi', `${head}<section class="ob-hero">
        <div class="ob-hero-in">
          <span class="ob-pill">e-Belediye Hizmet Portalı</span>
          <h1>Vatandaş Odaklı Hizmet, Kolay Başvuru</h1>
          <p>Su aboneliği, çevre temizlik talepleri, resmi form ve dilekçelere tek noktadan hızlıca ulaşın.</p>
          <a class="ed-btn" data-href="${BELEDIYE_HOST}/formlar">📄 Form ve Dilekçelere Git →</a>
        </div>
      </section>
      <div class="ed ob-main">
        <h2>Hızlı İşlemler</h2>
        <div class="ed-grid ob-grid">
          <a class="ed-card ob-card" data-href="${BELEDIYE_HOST}/formlar"><span>📄</span><b>Form ve Dilekçeler</b><small>Su aboneliği, çevre temizlik ve diğer PDF başvuru formları</small></a>
          <a class="ed-card ob-card" data-href="${BELEDIYE_HOST}/duyurular"><span>📢</span><b>Güncel Duyurular</b><small>Belediye hizmet saatleri, bakım ve etkinlik bildirimleri</small></a>
          <div class="ed-card ob-card static"><span>💧</span><b>Su İşleri Müdürlüğü</b><small>Hafta içi 08.30 – 17.00 · Zemin Kat Gişe 2</small></div>
          <div class="ed-card ob-card static"><span>☎</span><b>Alo 153 Çözüm Hattı</b><small>7/24 talep, öneri ve arıza bildirim hattı</small></div>
        </div>
      </div>${foot}`, 'ob');
  },
  act(a, v, ctx, el) {
    if (a !== 'dl') return;
    const f = FORMS.find((x) => x.id === el.dataset.id);
    ctx.download(f.dosya, { pages: f.pages });
    ctx.emit('form-indir', { name: f.dosya });
  },
};

export const BELGE_SITES = { [BELEDIYE_HOST]: BELEDIYE };
