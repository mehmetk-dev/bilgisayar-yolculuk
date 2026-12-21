// 14. hafta siteleri (uydurma): Çınar Belediyesi Çözüm Merkezi (sokaktaki arızayı fotoğraflı bildirmek, başvuru takibi)
// ve CİMER (kuruma başvurup sonuç alamayınca; e-Devlet oturumuyla giriş).
import { esc, pictureURL, isImage } from './util.js';
import { KURS_HOST } from './siteler-foto.js';

export const BELEDIYE_HOST = 'www.cinar.bel.tr';
export const CIMER_HOST = 'www.cimer.gov.tr';
const KONULAR = ['Sokak lambası yanmıyor', 'Yolda çukur / bozuk kaldırım', 'Çöp toplanmadı', 'Su arızası', 'Başıboş hayvan', 'Diğer'];
const KURUMLAR = ['Çınar Belediyesi', 'Sosyal Güvenlik Kurumu', 'Sağlık Bakanlığı', 'Milli Eğitim Bakanlığı'];
const TURLER = ['Şikâyet', 'İstek', 'Bilgi edinme', 'Öneri'];
const code = (n) => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join('');
const digits = (s) => String(s || '').replace(/\D/g, '');
const page = (title, cls, html) => ({ title, html: `<div class="wp ${cls}">${html}</div>` });
const opts = (list, cur) => `<option value="">Seçiniz</option>${list.map((k) => `<option${cur === k ? ' selected' : ''}>${k}</option>`).join('')}`;

// --- Satır içi SVG ikonlar ve armalar (Çınar Belediyesi) ---
const ico = (d, cls = 'bl-ico') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC_PHONE = ico('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>');
const IC_PIN = ico('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>');
const IC_SUN = ico('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>');
const IC_CROSS = ico('<path d="M12 5v14M5 12h14"/><rect x="3" y="3" width="18" height="18" rx="4"/>');
const IC_MEGA = ico('<path d="m3 11 18-5v12L3 13v-2Z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>');
const IC_SEARCH = ico('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>');
const IC_PALETTE = ico('<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>');
const IC_DOC = ico('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>');
const IC_HEADSET = ico('<path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z"/>');
const IC_CAM = ico('<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>');
const IC_CHECK = ico('<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>');
const IC_CLOCK = ico('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>');
const IC_SHIELD = ico('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>');
const IC_TRUCK = ico('<path d="M10 17h4V5H2v12h3m15 0h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5v8h1"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>');
const IC_ARROW = ico('<path d="M5 12h14m-6-6 6 6-6 6"/>');
const IC_GLOBE = ico('<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>');

const CINAR_ARMA = `<svg class="bl-arma" viewBox="0 0 48 48" aria-hidden="true">
  <circle cx="24" cy="24" r="22" fill="#065f46" stroke="#d4af37" stroke-width="2.2"/>
  <circle cx="24" cy="24" r="18.2" fill="none" stroke="#a7f3d0" stroke-width="0.9" stroke-dasharray="2 2" opacity="0.65"/>
  <path d="M24 37V22M24 10l2.8 5.2 4.9-2.2-1.9 5.5 5.6 1.2-4.6 3.5 1.8 3.9-5.2-1.1-3.4 4.2-3.4-4.2-5.2 1.1 1.8-3.9-4.6-3.5 5.6-1.2-1.9-5.5 4.9 2.2Z" fill="#ecfdf5"/>
  <path d="M24 22c0 4 0 9.5 0 15" stroke="#065f46" stroke-width="1.4" stroke-linecap="round"/>
  <circle cx="24" cy="40.5" r="1.4" fill="#d4af37"/>
</svg>`;

const HERO_ART = `<svg class="bl-hero-svg" viewBox="0 0 920 260" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="blSky" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#064e3b" stop-opacity="0"/>
      <stop offset="100%" stop-color="#022c22" stop-opacity="0.45"/>
    </linearGradient>
    <pattern id="blGeo" width="44" height="44" patternUnits="userSpaceOnUse">
      <path d="M22 0 44 22 22 44 0 22Z" fill="none" stroke="#a7f3d0" stroke-width="0.6" opacity="0.1"/>
    </pattern>
  </defs>
  <rect width="920" height="260" fill="url(#blGeo)"/>
  <rect width="920" height="260" fill="url(#blSky)"/>
  <g transform="translate(560,22)" opacity="0.22" fill="#a7f3d0">
    <rect x="0" y="138" width="38" height="100" rx="2"/>
    <rect x="44" y="106" width="46" height="132" rx="2"/>
    <polygon points="104,116 144,82 184,116 184,238 104,238"/>
    <rect x="196" y="128" width="52" height="110" rx="2"/>
    <path d="M262 238V148c0-22 18-38 40-38s40 16 40 38v90z"/>
  </g>
  <g transform="translate(708,34)" opacity="0.16" fill="#fef3c7">
    <path d="M84 18l14 26 24-10-10 28 28 6-23 18 9 20-26-6-16 20-16-20-26 6 9-20-23-18 28-6-10-28 24 10z"/>
    <rect x="81" y="114" width="6" height="58" rx="3"/>
  </g>
  <path d="M0 242 Q240 210 480 236 T920 220 V260 H0Z" fill="#022c22" opacity="0.32"/>
</svg>`;

const newsArt = (kind) => {
  if (kind === 'led') {
    return `<svg viewBox="0 0 320 140" class="bl-nart" aria-hidden="true">
      <rect width="320" height="140" fill="#0b3b34"/>
      <circle cx="240" cy="40" r="56" fill="#fde68a" opacity="0.14"/>
      <circle cx="240" cy="40" r="24" fill="#fef3c7" opacity="0.28"/>
      <circle cx="80" cy="52" r="38" fill="#fde68a" opacity="0.1"/>
      <rect y="106" width="320" height="34" fill="#062823"/>
      <path d="M0 106h320" stroke="#34d399" stroke-opacity="0.35"/>
      <rect x="76" y="42" width="6" height="72" fill="#94a3b8"/><path d="M76 44h22l4 5H76z" fill="#e2e8f0"/><ellipse cx="98" cy="54" rx="14" ry="5" fill="#fde047" opacity="0.85"/>
      <rect x="232" y="34" width="6" height="80" fill="#cbd5e1"/><path d="M232 36h26l5 6h-31z" fill="#f8fafc"/><ellipse cx="258" cy="46" rx="16" ry="5.5" fill="#fef08a" opacity="0.95"/>
      <path d="M24 106l12-22 14 22zM136 106l18-32 18 32zM284 106l12-24 12 24z" fill="#065f46"/>
    </svg>`;
  }
  if (kind === 'kurs') {
    return `<svg viewBox="0 0 320 140" class="bl-nart" aria-hidden="true">
      <rect width="320" height="140" fill="#134e4a"/>
      <circle cx="70" cy="70" r="52" fill="#2dd4bf" opacity="0.18"/>
      <circle cx="248" cy="52" r="64" fill="#fbbf24" opacity="0.15"/>
      <g transform="translate(88,28)">
        <rect width="144" height="86" rx="10" fill="#f0fdfa"/>
        <path d="M22 72c18-26 38-38 56-16s36-10 46-32" fill="none" stroke="#0d9488" stroke-width="5" stroke-linecap="round"/>
        <circle cx="48" cy="34" r="10" fill="#f59e0b" opacity="0.85"/>
        <circle cx="96" cy="56" r="8" fill="#0284c7" opacity="0.8"/>
        <rect x="18" y="14" width="38" height="6" rx="3" fill="#99f6e4"/>
      </g>
    </svg>`;
  }
  return `<svg viewBox="0 0 320 140" class="bl-nart" aria-hidden="true">
    <rect width="320" height="140" fill="#0f5132"/>
    <rect y="102" width="320" height="38" fill="#064e3b"/>
    <g transform="translate(46,32)">
      <path d="M0 44L114 4l114 40v46H0z" fill="#ecfdf5"/>
      <path d="M-8 44L114 0l122 44z" fill="#d97706"/>
      <rect x="26" y="54" width="36" height="36" rx="3" fill="#059669" opacity="0.25"/>
      <rect x="86" y="50" width="56" height="40" rx="3" fill="#065f46"/>
      <rect x="166" y="54" width="36" height="36" rx="3" fill="#059669" opacity="0.25"/>
      <path d="M22 44h184" stroke="#92400e" stroke-width="3"/>
    </g>
  </svg>`;
};

// --- Satır içi SVG (CİMER) ---
const CIMER_EMBLEM = `<svg class="cm-emblem" viewBox="0 0 64 64" aria-hidden="true">
  <circle cx="32" cy="32" r="30" fill="#7f1d1d" stroke="#d4af37" stroke-width="2.2"/>
  <circle cx="32" cy="32" r="19" fill="#991b1b" stroke="#f5deb3" stroke-width="1"/>
  <g fill="#f3d27a">
    ${Array.from({ length: 16 }, (_, idx) => {
      const ang = (idx * 360) / 16;
      return `<circle cx="32" cy="7.2" r="1.8" transform="rotate(${ang} 32 32)"/>`;
    }).join('')}
  </g>
  <path d="M35.5 22.8a10 10 0 1 0 0 18.4 8.2 8.2 0 1 1 0-18.4z" fill="#fff"/>
  <polygon points="41,28 42.3,31 45.5,31.2 43,33.2 43.8,36.4 41,34.6 38.2,36.4 39,33.2 36.5,31.2 39.7,31" fill="#fff"/>
</svg>`;

const CIMER_HERO_BG = `<svg class="cm-hero-bg" viewBox="0 0 900 220" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
  <g transform="translate(760,110)" opacity="0.14" fill="none" stroke="#f3d27a">
    <circle r="160" stroke-width="1.5"/>
    <circle r="126" stroke-width="1" stroke-dasharray="4 6"/>
    <circle r="92" stroke-width="1.2"/>
    ${Array.from({ length: 16 }, (_, idx) => {
      const ang = (idx * 360) / 16;
      return `<circle cx="0" cy="-142" r="4" fill="#f3d27a" transform="rotate(${ang})"/>`;
    }).join('')}
  </g>
  <path d="M0 198h900v22H0z" fill="#681414" opacity="0.45"/>
</svg>`;

const cmIco = (d, cls = 'cm-ico') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

const BELEDIYE = {
  name: 'Çınar Belediyesi', secure: true,
  render(path, q, ctx) {
    const st = ctx.state, f = st.form || {};
    const head = `<div class="bl-topbar">
        <div class="bl-top-in">
          <div class="bl-top-left">
            <span>${IC_PHONE} Alo 153 Beyaz Masa</span>
            <span>${IC_CROSS} Nöbetçi Eczaneler</span>
            <span>${IC_GLOBE} e-Belediye</span>
          </div>
          <div class="bl-top-right">
            <span>${IC_SUN} Çınar: 24°C Açık</span>
            <span class="bl-top-addr">${IC_PIN} Atatürk Blv. No: 42</span>
          </div>
        </div>
      </div>
      <header class="bl-head">
        <div class="bl-head-in">
          <a class="bl-brand" data-href="${BELEDIYE_HOST}">${CINAR_ARMA}<span><b>T.C. Çınar Belediyesi</b><small>Resmî Web Portalı</small></span></a>
          <nav class="bl-nav">
            <a data-href="${BELEDIYE_HOST}" class="${path === '/' ? 'on' : ''}">Ana Sayfa</a>
            <a data-href="${BELEDIYE_HOST}/takip" class="${path === '/takip' ? 'on' : ''}">Başvurum Ne Oldu?</a>
            <a data-href="${KURS_HOST}">Kültür Merkezi</a>
            <a data-href="${BELEDIYE_HOST}/cozum" class="bl-cta ${path === '/cozum' ? 'on' : ''}">${IC_MEGA} Çözüm Merkezi</a>
          </nav>
        </div>
      </header>`;
    const foot = `<footer class="bl-foot">
        <div class="bl-foot-grid">
          <div class="bl-foot-brand">${CINAR_ARMA}<div><b>T.C. Çınar Belediyesi</b><p>Atatürk Bulvarı No: 42, 06500 Çınar</p><p>Alo 153 · cozum@cinar.bel.tr</p></div></div>
          <div><h4>Hızlı Erişim</h4><ul><li><a data-href="${BELEDIYE_HOST}/cozum">Çözüm Merkezi</a></li><li><a data-href="${BELEDIYE_HOST}/takip">Başvuru Takibi</a></li><li><a data-href="${KURS_HOST}">Kültür Merkezi Kursları</a></li></ul></div>
          <div><h4>Hizmet Birimleri</h4><ul><li>Fen İşleri Müdürlüğü</li><li>Park ve Bahçeler</li><li>Zabıta ve Temizlik İşleri</li></ul></div>
          <div><h4>Çağrı Merkezi</h4><div class="bl-foot-alo">${IC_PHONE}<div><b>ALO 153</b><small>7/24 Kesintisiz Beyaz Masa</small></div></div></div>
        </div>
        <div class="bl-foot-bar"><span>© 2026 T.C. Çınar Belediyesi · Bilgi İşlem Müdürlüğü</span><span>KVKK ve Gizlilik İlkeleri</span></div>
      </footer>`;
    const err = st.err ? `<div class="bl-err">${ico('<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>')} <span>${st.err}</span></div>` : '';

    if (path === '/cozum') {
      if (st.done) {
        return page('Başvurunuz alındı - Çınar Belediyesi', 'bl', `${head}<div class="bl-main">
          <div class="bl-wizard">
            <span class="done"><b>${IC_CHECK}</b> Konu ve Adres</span>
            <span class="done"><b>${IC_CHECK}</b> Fotoğraf ve İletişim</span>
            <span class="on"><b>3</b> Tamamlandı</span>
          </div>
          <div class="bl-ok">
            <div class="bl-ok-ic">${IC_CHECK}</div>
            <h1>Başvurunuz alındı</h1>
            <p class="bl-ok-sub">Talebiniz ilgili müdürlüğe otomatik olarak yönlendirildi.</p>
            <div class="bl-no-box"><small>Başvuru Takip Numaranız</small><b class="bl-no">${st.done.no}</b></div>
            <p><b>Konu:</b> ${esc(st.done.konu)} · Bu numarayı not edin; <b>Başvurum ne oldu?</b> sayfasından durumunu takip edebilirsiniz. Ekip genellikle 3 iş günü içinde gelir.</p>
            <p class="bl-ok-links"><a class="bl-go" data-href="${BELEDIYE_HOST}/takip">${IC_SEARCH} Başvuru Durumunu Sorgula</a><a class="bl-ghost" data-href="${BELEDIYE_HOST}">Ana Sayfaya Dön</a></p>
          </div></div>${foot}`);
      }
      return page('Çözüm Merkezi - Çınar Belediyesi', 'bl', `${head}<div class="bl-main">
        <div class="bl-crumb"><a data-href="${BELEDIYE_HOST}">Ana Sayfa</a> / <span>Çözüm Merkezi</span></div>
        <div class="bl-page-head">
          <h1>${IC_MEGA} Çözüm Merkezi: Talep ve Şikâyet</h1>
          <p class="bl-sub">Mahallenizdeki sokak lambası, yol, temizlik ve altyapı sorunlarını doğrudan ilgili müdürlüğe iletin.</p>
        </div>
        <div class="bl-wizard">
          <span class="on"><b>1</b> Konu ve Adres</span>
          <span><b>2</b> Fotoğraf ve İletişim</span>
          <span><b>3</b> Takip Numarası</span>
        </div>
        <div class="bl-two">
          <form class="bl-form bl-panel" data-form>
            <label>Konu<select name="konu">${opts(KONULAR, f.konu)}</select></label>
            <label>Sorunun adresi (mahalle, sokak, kapı no)<input name="adres" value="${esc(f.adres || '')}" placeholder="ör. Çiçek Mah. Lale Sokak No: 5 önü" autocomplete="off"></label>
            <label>Açıklama<textarea name="acik" rows="3" placeholder="Sorunu kısaca anlatın">${esc(f.acik || '')}</textarea></label>
            <div class="bl-photo">
              <div class="bl-photo-hd">${IC_CAM}<div><b>Fotoğraf Ekle</b><small>İsteğe bağlıdır ama ekibin yeri hızlıca bulmasını sağlar</small></div></div>
              <button type="button" class="bl-pick" data-act="photo">${IC_CAM} Fotoğraf seç</button>
              ${st.photo ? `<div class="bl-file"><img src="${pictureURL(st.photo.content)}" alt=""><span>${IC_CHECK} ${esc(st.photo.name)}</span></div>` : ''}
            </div>
            <div class="bl-row2">
              <label>Adınız soyadınız<input name="ad" value="${esc(f.ad || '')}" autocomplete="off"></label>
              <label>Cep telefonunuz<input name="tel" value="${esc(f.tel || '')}" inputmode="numeric" placeholder="05__ ___ __ __" autocomplete="off"></label>
            </div>${err}
            <button type="button" class="bl-go" data-act="send">Başvuruyu gönder ${IC_ARROW}</button>
          </form>
          <aside class="bl-side">
            <div class="bl-box bl-box-accent"><h3>${IC_HEADSET} Acil Durumlar</h3><p>Su patlağı, devrilen ağaç veya tehlike oluşturan durumlar için doğrudan <b>Alo 153</b> Beyaz Masa hattını arayabilirsiniz.</p></div>
            <div class="bl-box"><h3>${IC_CLOCK} Ortalama Çözüm Süresi</h3><ul><li>Aydınlatma arızası: <b>2 iş günü</b></li><li>Yol ve kaldırım: <b>3–5 iş günü</b></li><li>Çöp ve temizlik: <b>24 saat</b></li></ul></div>
          </aside>
        </div></div>${foot}`);
    }

    if (path === '/takip') {
      const t = st.track;
      return page('Başvuru takibi - Çınar Belediyesi', 'bl', `${head}<div class="bl-main">
        <div class="bl-crumb"><a data-href="${BELEDIYE_HOST}">Ana Sayfa</a> / <span>Başvuru Takibi</span></div>
        <div class="bl-page-head">
          <h1>${IC_SEARCH} Başvurum ne oldu?</h1>
          <p class="bl-sub">Çözüm Merkezi’nden aldığınız başvuru numarasını yazarak işlem aşamasını anlık görüntüleyin.</p>
        </div>
        <form class="bl-form bl-panel bl-track-form" data-act="track">
          <label>Başvuru numarası<input name="no" value="${esc(t?.no || '')}" placeholder="ÇB-2026-00000" autocomplete="off"></label>
          <button class="bl-go">${IC_SEARCH} Sorgula</button>
        </form>
        ${t ? (t.ok ? `<div class="bl-track-box">
          <div class="bl-track-head">
            <div><small>Başvuru Numarası</small><b>${esc(t.no)}</b></div>
            <span class="bl-status-pill">${IC_CLOCK} İşlemde</span>
          </div>
          <p class="bl-track-konu"><b>Konu:</b> ${esc(st.done?.konu || 'Altyapı')} · <b>Sorumlu Birim:</b> Fen İşleri Müdürlüğü</p>
          <ol class="bl-timeline">
            <li class="on"><span class="bl-tl-dot">${IC_CHECK}</span><div><b>Başvuru alındı</b><small>Sistem tarafından kayıt oluşturuldu ve takip numarası atandı.</small></div></li>
            <li class="on"><span class="bl-tl-dot">${IC_DOC}</span><div><b>Fen İşleri Müdürlüğü'ne iletildi</b><small>İlgili saha sorumlusu talebinizi inceliyor.</small></div></li>
            <li><span class="bl-tl-dot">${IC_TRUCK}</span><div><b>Ekip yönlendirildi</b><small>Saha ekibi adrese sevk edilecek.</small></div></li>
            <li><span class="bl-tl-dot">${IC_SHIELD}</span><div><b>Sonuçlandı</b><small>Çalışma tamamlandığında SMS ile bilgilendirileceksiniz.</small></div></li>
          </ol>
        </div>` : `<div class="bl-err">${ico('<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>')} <span>Bu numarayla bir başvuru bulunamadı. Numarayı kontrol edip yeniden deneyin.</span></div>`) : ''}
        </div>${foot}`);
    }

    return page('Çınar Belediyesi', 'bl', `${head}
      <section class="bl-hero">
        ${HERO_ART}
        <div class="bl-hero-in">
          <span class="bl-pill">Çınar için 7/24 Çalışıyoruz</span>
          <h1>Daha Yaşanabilir Bir Çınar İçin Buradayız</h1>
          <p>Belediye hizmetlerine, Çözüm Merkezi’ne, başvuru takibine ve ücretsiz kültür kurslarına çevrimiçi olarak kolayca ulaşın.</p>
          <div class="bl-hero-btns">
            <a class="bl-hero-btn" data-href="${BELEDIYE_HOST}/cozum">${IC_MEGA} Arıza / Talep Bildir ${IC_ARROW}</a>
            <a class="bl-hero-ghost" data-href="${BELEDIYE_HOST}/takip">${IC_SEARCH} Başvuru Sorgula</a>
          </div>
        </div>
      </section>
      <div class="bl-main">
        <div class="bl-qgrid">
          <a class="bl-qcard" data-href="${BELEDIYE_HOST}/cozum"><span class="bl-qic emerald">${IC_MEGA}</span><b>Çözüm Merkezi</b><small>Arıza, aydınlatma, yol ve temizlik bildirimi</small></a>
          <a class="bl-qcard" data-href="${BELEDIYE_HOST}/takip"><span class="bl-qic teal">${IC_SEARCH}</span><b>Başvurum Ne Oldu?</b><small>Takip numarasıyla anlık durum sorgula</small></a>
          <a class="bl-qcard" data-href="${KURS_HOST}"><span class="bl-qic amber">${IC_PALETTE}</span><b>Kültür Merkezi</b><small>Ücretsiz güz dönemi kurs başvuruları</small></a>
          <div class="bl-qcard static"><span class="bl-qic blue">${IC_HEADSET}</span><b>Beyaz Masa: 153</b><small>7/24 telefonla destek hattı</small></div>
          <div class="bl-qcard static"><span class="bl-qic rose">${IC_CROSS}</span><b>Nöbetçi Eczaneler</b><small>İlçemizdeki güncel nöbetçi listesi</small></div>
          <div class="bl-qcard static"><span class="bl-qic slate">${IC_DOC}</span><b>e-Belediye</b><small>Online beyan ve bilgi hizmetleri</small></div>
        </div>
        <div class="bl-home-split">
          <section class="bl-news">
            <div class="bl-sec-hd"><h2>Belediyeden Haberler</h2><span>Güncel gelişmeler</span></div>
            <div class="bl-nlist">
              <article>${newsArt('led')}<div class="bl-nbody"><time>12 Aralık 2026</time><b>Çiçek Mahallesi aydınlatma yenileme çalışması</b><p>Enerji tasarruflu LED sokak aydınlatmaları bu hafta sonu tamamlanıyor.</p></div></article>
              <article>${newsArt('kurs')}<div class="bl-nbody"><time>09 Aralık 2026</time><b>Ücretsiz kültür merkezi kurs kayıtları sürüyor</b><p>Ebru, resim ve bilgisayar kursları için başvurular çevrimiçi alınıyor.</p></div></article>
              <article>${newsArt('pazar')}<div class="bl-nbody"><time>05 Aralık 2026</time><b>Semt pazarı kapalı alana taşındı</b><p>Cumartesi pazarında modern ve korunaklı tezgâh düzeni hizmete açıldı.</p></div></article>
            </div>
          </section>
          <aside class="bl-home-side">
            <div class="bl-mayor">
              <div class="bl-mayor-av"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#d1fae5"/><circle cx="24" cy="18" r="8" fill="#065f46"/><path d="M9 42c2-9 9-14 15-14s13 5 15 14" fill="#065f46"/></svg></div>
              <div><small>Başkan'dan Mesaj</small><b>“Her talebiniz bizim için yol haritasıdır.”</b><p>Çözüm Merkezi üzerinden ilettiğiniz tüm bildirimleri ekiplerimizle yakından takip ediyoruz.</p></div>
            </div>
            <div class="bl-metrics">
              <h3>Hizmet İstatistikleri</h3>
              <div class="bl-metric-grid">
                <div><b>%96</b><small>Çözüm Oranı</small></div>
                <div><b>24 Sa</b><small>Ort. İlk Yanıt</small></div>
                <div><b>12.480</b><small>Yıllık Talep</small></div>
              </div>
            </div>
            <div class="bl-ann-mini">
              <h3>Duyurular</h3>
              <ul>
                <li><time>14 Ara</time><span>Kışlık tuzlama araçlarımız 7/24 göreve hazır</span></li>
                <li><time>11 Ara</time><span>Park bakım çalışmaları Atatürk Parkı'nda sürüyor</span></li>
                <li><time>07 Ara</time><span>Ücretsiz sağlık taraması Cuma günü meydanda</span></li>
              </ul>
            </div>
          </aside>
        </div>
      </div>${foot}`);
  },
  async act(a, v, ctx) {
    const st = ctx.state;
    st.err = '';
    if (a === 'photo') {
      st.form = { ...st.form, ...v };
      const r = await ctx.desk.dialogs.file({ mode: 'open', fs: ctx.desk.fs.dialogApi(), folder: 'pictures', ext: '.jpg', typeLabel: 'Resimler (*.jpg; *.png)', accept: /\.(png|jpe?g)$/i });
      if (!r) return;
      const n = ctx.desk.fs.find(r.folder, r.name);
      if (n && isImage(r.name)) { st.photo = { name: r.name, content: n.content }; ctx.emit('belediye-photo', { name: r.name }); }
      ctx.refresh();
      return;
    }
    if (a === 'send') {
      st.form = v;
      if (!v.konu) st.err = 'Konuyu seçin.';
      else if ((v.adres || '').length < 8) st.err = 'Ekibin yeri bulabilmesi için adresi açık yazın (mahalle, sokak).';
      else if ((v.acik || '').length < 10) st.err = 'Sorunu birkaç kelimeyle anlatın.';
      else if (!v.ad) st.err = 'Adınızı yazın.';
      else if (!/^05\d{9}$/.test(digits(v.tel))) st.err = 'Telefon 05 ile başlamalı ve 11 haneli olmalı.';
      ctx.emit('belediye-form', { ok: !st.err });
      if (st.err) { ctx.refresh(); return; }
      st.done = { no: 'ÇB-2026-' + code(5), konu: v.konu, photo: !!st.photo };
      ctx.emit('belediye-basvuru', { konu: v.konu, photo: !!st.photo, no: st.done.no });
      ctx.refresh();
      return;
    }
    if (a === 'track') {
      const no = String(v.no || '').toLocaleUpperCase('tr').replace(/\s/g, '');
      st.track = { no, ok: !!st.done && no === st.done.no.toLocaleUpperCase('tr') };
      ctx.emit('belediye-track', { ok: st.track.ok });
      ctx.refresh();
    }
  },
};

const CIMER = {
  name: 'CİMER', secure: true,
  render(path, q, ctx) {
    const st = ctx.state, f = st.form || {};
    const head = `<div class="cm-topbar"><div class="cm-top-in"><span>T.C. Cumhurbaşkanlığı İletişim Başkanlığı</span><span>${cmIco('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>')} Alo 150 · 7/24 Bilgi Edinme ve Başvuru</span></div></div>
      <header class="cm-head"><div class="cm-head-in">
        <a class="cm-brand" data-href="${CIMER_HOST}">${CIMER_EMBLEM}<div><b>CİMER</b><span>Cumhurbaşkanlığı İletişim Merkezi</span></div></a>
        <nav class="cm-nav"><a data-href="${CIMER_HOST}" class="on">Başvuru Yap</a><a data-href="www.turkiye.gov.tr">e-Devlet Kapısı</a></nav>
      </div></header>`;
    const foot = `<footer class="cm-foot">
        <div class="cm-foot-grid">
          <div class="cm-foot-brand">${CIMER_EMBLEM}<div><b>T.C. Cumhurbaşkanlığı İletişim Merkezi</b><p>4982 Sayılı Bilgi Edinme Hakkı Kanunu ve 3071 Sayılı Dilekçe Hakkının Kullanılmasına Dair Kanun kapsamında hizmet verir.</p></div></div>
          <div><h4>Başvuru Kanalları</h4><ul><li>İnternet: cimer.gov.tr</li><li>e-Devlet Kapısı</li><li>Telefon: Alo 150</li></ul></div>
          <div><h4>Güvenli İşlem</h4><ul><li>256-bit Şifreli İletişim</li><li>Kimlik Doğrulama ile Giriş</li><li>KVKK Uyumlu Altyapı</li></ul></div>
        </div>
        <div class="cm-foot-bar"><span>© 2026 T.C. Cumhurbaşkanlığı İletişim Merkezi (CİMER)</span><span>Resmî Kamu Portalı</span></div>
      </footer>`;
    const errBox = st.err ? `<div class="bl-err">${cmIco('<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>')} <span>${st.err}</span></div>` : '';

    if (st.done) {
      return page('Başvurunuz alındı - CİMER', 'cm', `${head}<div class="cm-main"><div class="bl-ok cm-ok">
        <div class="cm-ok-ic">${cmIco('<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>')}</div>
        <h1>Başvurunuz alındı</h1>
        <div class="cm-no-box"><small>CİMER Başvuru Numaranız</small><b class="cm-no">${st.done.no}</b></div>
        <p>Başvurunuz <b>${esc(st.done.kurum)}</b>'ne iletilecek. Cevap en geç <b>30 gün</b> içinde e-Devlet ve e-posta yoluyla bildirilir.</p>
      </div></div>${foot}`);
    }
    if (!st.user) {
      return page('CİMER', 'cm', `${head}
        <section class="cm-hero">${CIMER_HERO_BG}<div class="cm-hero-in">
          <span class="cm-gold-pill">Resmî Başvuru ve Bilgi Edinme Kanalı</span>
          <h1>Vatandaş ile Devlet Arasındaki Doğrudan Köprü</h1>
          <p>Kamu kurumlarıyla ilgili şikâyet, istek, bilgi edinme ve önerilerinizi güvenli şekilde iletin.</p>
        </div></section>
        <div class="cm-main">
          <div class="cm-login-card">
            <div class="cm-login-hd">
              <span class="cm-shield">${cmIco('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>')}</span>
              <div><h2>e-Devlet ile Güvenli Giriş</h2><p>Kimlik doğrulaması için e-Devlet Kapısı oturumunuzla giriş yapabilirsiniz.</p></div>
            </div>
            <div class="cm-trust-row">
              <span>${cmIco('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>')} SSL Şifreli Oturum</span>
              <span>${cmIco('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>')} Resmî Kimlik Doğrulama</span>
              <span>${cmIco('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>')} Yasal Takip Güvencesi</span>
            </div>
            <div class="cm-tip"><b>Hatırlatma:</b> Önce sorunu ilgili kuruma (ör. belediyeye) bildirin. Sonuç alamazsanız CİMER'e başvurun ve <b>önceki başvuru numaranızı</b> yazın.</div>
            <button type="button" class="cm-go" data-act="login"><svg class="cm-flag" viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" rx="2" fill="#e30a17"/><circle cx="10" cy="8" r="4.2" fill="#fff"/><circle cx="11.1" cy="8" r="3.4" fill="#e30a17"/><polygon points="15.3,6.2 15.9,7.6 17.4,7.7 16.2,8.6 16.6,10 15.3,9.2 14,10 14.4,8.6 13.2,7.7 14.7,7.6" fill="#fff"/></svg> e-Devlet ile giriş yap</button>${errBox}
          </div>
          <div class="cm-stats">
            <div><span class="cm-st-ic">${cmIco('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>')}</span><b>30 Gün</b><small>Yasal yanıt süresi</small></div>
            <div><span class="cm-st-ic">${cmIco('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>')}</span><b>Alo 150</b><small>Telefonla başvuru</small></div>
            <div><span class="cm-st-ic">${cmIco('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>')}</span><b>7/24</b><small>Kesintisiz erişim</small></div>
          </div>
        </div>${foot}`);
    }
    return page('Yeni başvuru - CİMER', 'cm', `${head}<div class="cm-main">
      <div class="cm-userbar">${cmIco('<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>')} e-Devlet oturumu doğrulandı · Yeni Başvuru Formu</div>
      <div class="cm-form-card">
        <h1>${cmIco('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>')} Yeni Başvuru</h1>
        <p class="cm-form-sub">Lütfen başvuru türünü, ilgili kurumu ve talebinizin ayrıntılarını eksiksiz doldurun.</p>
        <form class="bl-form cm-form" data-form>
          <fieldset class="cm-tur"><legend>Başvuru türü</legend><div class="cm-tur-grid">${TURLER.map((t) => `<label class="cm-radio-card"><input type="radio" name="tur" value="${t}" ${f.tur === t ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
          <label>İlgili kurum<select name="kurum">${opts(KURUMLAR, f.kurum)}</select></label>
          <label>Daha önce kuruma başvurdunuz mu? Başvuru numarası<input name="onceki" value="${esc(f.onceki || '')}" placeholder="ör. ÇB-2026-00000 (yoksa boş bırakın)" autocomplete="off"></label>
          <label>Başvuru metni<textarea name="metin" rows="5" placeholder="Ne oldu, ne zaman, ne istiyorsunuz? Kısa ve açık yazın.">${esc(f.metin || '')}</textarea></label>${errBox}
          <button type="button" class="cm-go" data-act="send">Başvuruyu gönder</button>
        </form>
      </div></div>${foot}`);
  },
  act(a, v, ctx) {
    const st = ctx.state;
    st.err = '';
    if (a === 'login') {
      const ed = ctx.webData.webState['turkiye.gov.tr'];
      if (!ed?.user) { st.err = 'Önce e-Devlet\'e giriş yapın (turkiye.gov.tr), sonra bu sayfaya dönüp yeniden deneyin.'; ctx.emit('cimer-login', { ok: false }); ctx.refresh(); return; }
      st.user = true;
      ctx.desk.toast('e-Devlet ile giriş', 'Açık olan e-Devlet oturumunuzla CİMER\'e girdiniz.', '🇹🇷', 4000);
      ctx.emit('cimer-login', { ok: true });
      ctx.refresh();
      return;
    }
    if (a === 'send') {
      st.form = v;
      if (!v.tur) st.err = 'Başvuru türünü seçin.';
      else if (!v.kurum) st.err = 'İlgili kurumu seçin.';
      else if ((v.metin || '').length < 30) st.err = 'Başvuru metni çok kısa. Ne olduğunu, nerede ve ne zamandan beri olduğunu yazın.';
      ctx.emit('cimer-form', { ok: !st.err });
      if (st.err) { ctx.refresh(); return; }
      const prev = ctx.webData.webState['cinar.bel.tr']?.done?.no; // belediyeye yapılan başvurunun numarası
      st.done = { no: 'CMR-' + code(9), kurum: v.kurum };
      ctx.emit('cimer-basvuru', { tur: v.tur, kurum: v.kurum, prior: !!v.onceki, priorOk: !!prev && v.onceki.toLocaleUpperCase('tr').replace(/\s/g, '') === prev.toLocaleUpperCase('tr') });
      ctx.refresh();
    }
  },
};

export const KAMU_SITES = { [BELEDIYE_HOST]: BELEDIYE, [CIMER_HOST]: CIMER };
