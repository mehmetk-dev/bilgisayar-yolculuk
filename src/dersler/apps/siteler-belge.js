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
  { id: 'su', ad: 'Su abonelik başvuru formu', dosya: 'su abonelik başvuru formu.pdf', info: 'PDF · 2 sayfa · yeni su aboneliği için', size: '248 KB', cat: 'Su İşleri', pages: SU },
  { id: 'cevre', ad: 'Çevre temizlik talep formu', dosya: 'çevre temizlik talep formu.pdf', info: 'PDF · 1 sayfa · çöp, ilaçlama ve temizlik talepleri', size: '142 KB', cat: 'Çevre Temizlik', pages: CEVRE },
];

const obIco = (d, cls = 'ob-ico') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC_PHONE = obIco('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>');
const IC_PIN = obIco('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>');
const IC_DOC = obIco('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>');
const IC_BELL = obIco('<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>');
const IC_DROP = obIco('<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>');
const IC_DL = obIco('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>');
const IC_CLOCK = obIco('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>');
const IC_ARROW = obIco('<path d="M5 12h14m-6-6 6 6-6 6"/>');

const OB_SEAL = `<svg class="ob-seal-svg" viewBox="0 0 48 48" aria-hidden="true">
  <circle cx="24" cy="24" r="22" fill="#0f2d52" stroke="#eab308" stroke-width="2"/>
  <circle cx="24" cy="24" r="18" fill="none" stroke="#93c5fd" stroke-width="0.9" opacity="0.6"/>
  <path d="M12 31h24v3H12zM14 21h4v10h-4zM22 21h4v10h-4zM30 21h4v10h-4zM24 11l13 8H11z" fill="#eff6ff"/>
  <circle cx="24" cy="15.8" r="1.4" fill="#eab308"/>
</svg>`;

const OB_HERO_BG = `<svg class="ob-hero-svg" viewBox="0 0 900 240" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
  <defs>
    <pattern id="obGrid" width="36" height="36" patternUnits="userSpaceOnUse">
      <path d="M36 0H0v36" fill="none" stroke="#bfdbfe" stroke-width="0.6" opacity="0.14"/>
    </pattern>
  </defs>
  <rect width="900" height="240" fill="url(#obGrid)"/>
  <g transform="translate(610,48)" opacity="0.18" fill="#dbeafe">
    <polygon points="105,0 210,56 0,56"/>
    <rect x="18" y="64" width="24" height="106" rx="2"/>
    <rect x="68" y="64" width="24" height="106" rx="2"/>
    <rect x="118" y="64" width="24" height="106" rx="2"/>
    <rect x="168" y="64" width="24" height="106" rx="2"/>
    <rect x="0" y="170" width="210" height="22" rx="2"/>
  </g>
</svg>`;

const PDF_BADGE = `<svg class="ob-pdf-svg" viewBox="0 0 40 48" aria-hidden="true">
  <path d="M4 2h22l10 10v32a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#fef2f2" stroke="#fca5a5" stroke-width="1.5"/>
  <path d="M26 2v10h10" fill="#fee2e2" stroke="#fca5a5" stroke-width="1.2"/>
  <rect x="4" y="23" width="32" height="13" rx="2.5" fill="#dc2626"/>
  <text x="20" y="32.5" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff" font-family="system-ui,sans-serif">PDF</text>
</svg>`;

const ANNS = [
  { gun: '10', ay: 'ARA 2026', kat: 'Su İşleri', baslik: 'Kış dönemi su sayaçlarının donmaya karşı korunması', metin: 'Açıkta kalan su sayaçlarınızı yalıtım malzemesi ile kaplamanızı önemle hatırlatırız.' },
  { gun: '04', ay: 'ARA 2026', kat: 'Mali Hizmetler', baslik: 'Emlak vergisi 2. taksit ödemeleri tamamlandı', metin: 'Vezne ve çevrimiçi ödeme kanallarımızdan yapılan işlemlere ilişkin makbuzlar e-Devlet’te görüntülenebilir.' },
  { gun: '28', ay: 'KAS 2026', kat: 'Kültür', baslik: 'Mahalle kütüphanesi yeni çalışma saatleri', metin: 'Kültür Merkezi kütüphanemiz cumartesi günleri 10.00 – 18.00 arasında açıktır.' },
];

const BELEDIYE = {
  name: 'Örnek Belediyesi', secure: true,
  render(path, q, ctx) {
    const head = `<div class="ob-top"><div class="ob-top-in"><span>${IC_PHONE} Çağrı Merkezi: 153 · Hafta içi 08.30 – 17.00</span><span>${IC_PIN} Cumhuriyet Meydanı No: 1</span></div></div>
      <header class="ed-head bld-head ob-head">
        <div class="ob-head-in">
          <a class="ob-brand" data-href="${BELEDIYE_HOST}">${OB_SEAL}<span><b>Örnek Belediyesi</b><small>T.C. Örnek İlçe Belediyesi Resmî Portalı</small></span></a>
          <nav class="ob-nav"><a data-href="${BELEDIYE_HOST}" class="${path === '/' ? 'on' : ''}">Ana Sayfa</a><a data-href="${BELEDIYE_HOST}/formlar" class="${path === '/formlar' ? 'on' : ''}">Form ve Dilekçeler</a><a data-href="${BELEDIYE_HOST}/duyurular" class="${path === '/duyurular' ? 'on' : ''}">Duyurular</a></nav>
        </div>
      </header>`;
    const foot = `<footer class="ob-foot">
        <div class="ob-foot-grid">
          <div class="ob-foot-brand">${OB_SEAL}<div><b>T.C. Örnek Belediyesi</b><p>Cumhuriyet Meydanı No: 1 · Alo 153</p><p>bilgi@ornek-belediyesi.bel.tr</p></div></div>
          <div><h4>Kurumsal</h4><ul><li><a data-href="${BELEDIYE_HOST}/formlar">Form ve Dilekçeler</a></li><li><a data-href="${BELEDIYE_HOST}/duyurular">Güncel Duyurular</a></li></ul></div>
          <div><h4>Müdürlükler</h4><ul><li>Su İşleri Müdürlüğü</li><li>Çevre Temizlik Müdürlüğü</li></ul></div>
          <div><h4>Mesai Saatleri</h4><p>Hafta içi 08.30 – 17.00</p><p>Alo 153: 7/24 Hizmet</p></div>
        </div>
        <div class="ob-foot-bar"><span>© 2026 T.C. Örnek Belediyesi · Tüm hakları saklıdır.</span><span>e-Belediye Hizmet Portalı</span></div>
      </footer>`;

    if (path === '/formlar') {
      return page('Form ve dilekçeler - Örnek Belediyesi', `${head}<div class="ed ob-main">
        <div class="ob-crumb"><a data-href="${BELEDIYE_HOST}">Ana Sayfa</a> / <span>Form ve Dilekçeler</span></div>
        <div class="ob-page-hd"><h1>${IC_DOC} Form ve Dilekçeler</h1>
        <p class="ob-lead">Müdürlüklerimize yapacağınız başvurular için gerekli formları <b>PDF olarak indirip</b> bilgisayarınızda doldurabilir, yazdırıp hizmet gişemize teslim edebilirsiniz.</p></div>
        <div class="ob-flist">
          ${FORMS.map((f) => `<div class="ed-row bld-form ob-frow">
            <div class="ob-fic">${PDF_BADGE}</div>
            <div class="ob-fmeta">
              <b>${esc(f.ad)}</b>
              <small>${esc(f.info)}</small>
              <div class="ob-fbadges"><span>${esc(f.cat)}</span><span>${esc(f.size)}</span><span>PDF Belgesi</span></div>
            </div>
            <button type="button" class="ed-btn small ob-dlbtn" aria-label="${esc(f.dosya)} indir" data-act="dl" data-id="${f.id}">${IC_DL} PDF indir</button>
          </div>`).join('')}
        </div>
        <div class="ob-note">${IC_CLOCK} <div><b>Teslim Saatleri:</b> İndirip doldurduğunuz belgeleri hafta içi 08.30 – 17.00 saatleri arasında Belediye Hizmet Binası 1. kat gişelerine teslim edebilirsiniz.</div></div>
      </div>${foot}`, 'ob-site');
    }

    if (path === '/duyurular') {
      return page('Duyurular - Örnek Belediyesi', `${head}<div class="ed ob-main">
        <div class="ob-crumb"><a data-href="${BELEDIYE_HOST}">Ana Sayfa</a> / <span>Duyurular</span></div>
        <div class="ob-page-hd"><h1>${IC_BELL} Güncel Duyurular</h1><p class="ob-lead">Belediyemize ait hizmet saatleri, bakım ve bilgilendirme duyuruları.</p></div>
        <div class="ob-ann">
          ${ANNS.map((a) => `<article>
            <div class="ob-date"><strong>${a.gun}</strong><span>${a.ay}</span></div>
            <div class="ob-ann-body"><span class="ob-ann-cat">${esc(a.kat)}</span><b>${esc(a.baslik)}</b><p>${esc(a.metin)}</p></div>
          </article>`).join('')}
        </div>
      </div>${foot}`, 'ob-site');
    }

    return page('Örnek Belediyesi', `${head}<section class="ob-hero">
        ${OB_HERO_BG}
        <div class="ob-hero-in">
          <span class="ob-pill">e-Belediye Hizmet Portalı</span>
          <h1>Vatandaş Odaklı Hizmet, Kolay Başvuru</h1>
          <p>Su aboneliği, çevre temizlik talepleri, resmî form ve dilekçelere tek noktadan hızlıca ulaşın.</p>
          <a class="ed-btn ob-hero-btn" data-href="${BELEDIYE_HOST}/formlar">${IC_DOC} Form ve Dilekçelere Git ${IC_ARROW}</a>
        </div>
      </section>
      <div class="ed ob-main">
        <div class="ob-sec-hd"><h2>Hızlı İşlemler</h2><span>Sık kullanılan belediye hizmetleri</span></div>
        <div class="ed-grid ob-grid">
          <a class="ed-card ob-card" data-href="${BELEDIYE_HOST}/formlar"><span class="ob-cic navy">${IC_DOC}</span><b>Form ve Dilekçeler</b><small>Su aboneliği, çevre temizlik ve diğer PDF başvuru formları</small></a>
          <a class="ed-card ob-card" data-href="${BELEDIYE_HOST}/duyurular"><span class="ob-cic sky">${IC_BELL}</span><b>Güncel Duyurular</b><small>Belediye hizmet saatleri, bakım ve etkinlik bildirimleri</small></a>
          <a data-href="${BELEDIYE_HOST}/formlar" class="ed-card ob-card"><span class="ob-cic teal">${IC_DROP}</span><b>Su İşleri Müdürlüğü</b><small>Hafta içi 08.30 – 17.00 · Zemin Kat Gişe 2 · Formları aç</small></a>
          <div class="ed-card ob-card static"><span class="ob-cic amber">${IC_PHONE}</span><b>Alo 153 Çözüm Hattı</b><small>7/24 talep, öneri ve arıza bildirim hattı</small></div>
        </div>
      </div>${foot}`, 'ob-site');
  },
  act(a, v, ctx, el) {
    if (a !== 'dl') return;
    const f = FORMS.find((x) => x.id === el.dataset.id);
    ctx.download(f.dosya, { pages: f.pages });
    ctx.emit('form-indir', { name: f.dosya });
  },
};

export const BELGE_SITES = { [BELEDIYE_HOST]: BELEDIYE };
