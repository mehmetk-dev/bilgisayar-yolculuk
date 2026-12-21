import { esc } from './util.js';

export const KURS_BASVURU = {
  host: 'ornek-kurs.test',
  duyuru: '/duyurular/bilgisayar',
  form: '/basvuru',
  onay: '/onay',
  ad: 'Temel Bilgisayar Kursu',
  sablon: 'kurs başvuru şablonu.docx',
  docx: 'kurs başvurusu.docx',
  pdf: 'kurs başvurusu.pdf',
};
const K = KURS_BASVURU;
export const BASVURU_BASLIK = 'Kurs Başvuru Formu';
export const BASVURU_ALANLARI = [
  ['Ad Soyad', 'Deniz Örnek'],
  ['Kurs', K.ad],
  ['Tercih', 'Sabah'],
];
const ONAY_NO = 'KB-1048';

const satir = (value) => String(value || '').normalize('NFC').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
const fold = (value) => satir(value).replace(/[çğıöşü]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c] || c));
const temizDeger = (value) => fold(value).replace(/^\[+|\]+$/g, '').replace(/[.!;:,]+$/g, '').trim();

function belgeSatirlari(html) {
  const belge = new DOMParser().parseFromString(html, 'text/html');
  belge.querySelectorAll('br').forEach((br) => br.replaceWith('\n'));
  belge.querySelectorAll('p, div, h1, h2, h3, h4, h5, h6, li, tr, blockquote').forEach((el) => el.append('\n'));
  return (belge.body.textContent || '').split(/\r?\n/).map(satir).filter(Boolean);
}

export function basvuruBelgesiHata(content) {
  if (typeof content?.html !== 'string') return 'Belge içeriği okunamadı. Word kopyasını kaydedip tekrar deneyin.';
  const baslikKey = fold(BASVURU_BASLIK);
  const satirlar = belgeSatirlari(content.html).filter((s) => fold(s) !== baslikKey);
  const beklenen = [
    ['Ad Soyad', 'Deniz Örnek', (v) => v === 'deniz ornek'],
    ['Kurs', K.ad, (v) => v === 'temel bilgisayar kursu' || v === 'temel bilgisayar'],
    ['Tercih', 'Sabah', (v) => /^sabah(\s+grubu)?(\s+10[.:]00)?$/.test(v) || v === 'sali ve persembe sabah' || v === 'sali persembe sabah'],
  ];
  for (const [alan, ornek, ok] of beklenen) {
    const alanKey = fold(alan);
    const bulunan = satirlar.find((s) => /^[:\-–]/.test(fold(s).slice(alanKey.length).trimStart()) && fold(s).startsWith(alanKey))
      || satirlar.find((s) => { const f = fold(s); return f === alanKey || f.startsWith(alanKey + ' '); });
    if (!bulunan) return `Belgede “${alan}” satırı bulunamadı. Alan adını silmeden “${alan}: ${ornek}” biçiminde yazın.`;
    const ham = fold(bulunan).slice(alanKey.length).replace(/^\s*[:\-–]?\s*/, '');
    const deger = temizDeger(ham);
    if (!deger || deger.includes('yaziniz')) return `“${alan}” satırındaki [yazınız] yerini silip <b>${ornek}</b> yazın.`;
    if (!ok(deger)) return `“${alan}” satırına örnek bilgi olan <b>${ornek}</b> değerini yazıp Ctrl + S ile kaydedin.`;
  }
  return '';
}

export function basvuruBelgesiDolu(content) {
  return !basvuruBelgesiHata(content);
}

function dosyaHatasi(desk, secim) {
  if (!secim) return 'Önce başvuru PDF’sini seçip yükleyin.';
  if (/\.docx$/i.test(secim.name)) return 'Word belgesini seçtiniz. Word kopyasını saklayın ve .pdf ile biten dosyayı seçin.';
  if (!/\.pdf$/i.test(secim.name)) return 'Yalnızca PDF dosyası yüklenebilir. Dosya adının sonunda .pdf yazmalı.';
  if (secim.name.toLocaleLowerCase('tr') !== K.pdf || secim.folder !== 'docs') {
    return 'Bu, istenen başvuru PDF’si değil. Belgeler klasöründeki “kurs başvurusu.pdf” dosyasını seçin.';
  }
  const n = desk.fs.find(secim.folder, secim.name);
  if (n?.content?.format !== 'pdf') {
    return 'Dosya adını değiştirmek belgeyi PDF yapmaz. Word’de Dosya → PDF olarak kaydet yolunu kullanın.';
  }
  if (n.id !== secim.id || !basvuruBelgesiDolu(n.content)) {
    return 'Bu dosyada doldurulmuş başvuru formu bulunamadı. Word kopyasındaki üç alanı kontrol edip PDF’yi yeniden oluşturun ve yükleyin.';
  }
  return '';
}

// --- Satır içi SVG (Örnek Kurs Merkezi) ---
const okmIco = (d, cls = 'okm-ico') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC_PHONE = okmIco('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>');
const IC_MAIL = okmIco('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>');
const IC_LAPTOP = okmIco('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/>');
const IC_PALETTE = okmIco('<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><path d="M12 2a10 10 0 1 0 10 10c0-3-2.5-5-5-5h-1.5a1.5 1.5 0 0 1-1.5-1.5V4a2 2 0 0 0-2-2z"/>');
const IC_LANG = okmIco('<path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/>');
const IC_CHECK = okmIco('<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>');
const IC_ALERT = okmIco('<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>');
const IC_DOC = okmIco('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>');
const IC_UPLOAD = okmIco('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>');

const OKM_LOGO = `<svg class="okm-logo-svg" viewBox="0 0 44 44" aria-hidden="true">
  <rect width="44" height="44" rx="11" fill="#1d4ed8"/>
  <path d="M22 11 6 19l16 8 16-8-16-8z" fill="#fff"/>
  <path d="M12 22.8V29c0 2.6 4.5 5 10 5s10-2.4 10-5v-6.2l-10 5-10-5z" fill="#bfdbfe"/>
  <path d="M35 20.5v9" stroke="#fde047" stroke-width="2" stroke-linecap="round"/>
  <circle cx="35" cy="30.5" r="2" fill="#fde047"/>
</svg>`;

const OKM_HERO_ILLUST = `<svg class="okm-hero-art" viewBox="0 0 320 200" aria-hidden="true">
  <circle cx="220" cy="96" r="82" fill="#fff" opacity="0.08"/>
  <circle cx="110" cy="148" r="56" fill="#60a5fa" opacity="0.18"/>
  <g transform="translate(56,42)">
    <rect x="0" y="0" width="184" height="112" rx="10" fill="#0f172a" stroke="#93c5fd" stroke-width="2"/>
    <rect x="10" y="10" width="164" height="84" rx="4" fill="#eff6ff"/>
    <rect x="24" y="24" width="66" height="8" rx="4" fill="#1d4ed8"/>
    <rect x="24" y="40" width="110" height="6" rx="3" fill="#93c5fd"/>
    <rect x="24" y="52" width="90" height="6" rx="3" fill="#bfdbfe"/>
    <rect x="24" y="68" width="44" height="14" rx="4" fill="#10b981"/>
    <circle cx="144" cy="40" r="14" fill="#dbeafe"/>
    <path d="M138 40l4 4 8-8" fill="none" stroke="#1d4ed8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="-18" y="112" width="220" height="10" rx="5" fill="#cbd5e1"/>
  </g>
  <g transform="translate(216,22)">
    <rect width="58" height="70" rx="8" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/>
    <circle cx="29" cy="24" r="9" fill="#d97706"/>
    <rect x="12" y="42" width="34" height="5" rx="2.5" fill="#b45309" opacity="0.6"/>
    <rect x="16" y="52" width="26" height="5" rx="2.5" fill="#b45309" opacity="0.4"/>
  </g>
</svg>`;

const PDF_ICON = `<svg class="okm-pdf-svg" viewBox="0 0 40 48" aria-hidden="true">
  <path d="M4 2h22l10 10v32a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#eff6ff" stroke="#93c5fd" stroke-width="1.5"/>
  <path d="M26 2v10h10" fill="#dbeafe" stroke="#93c5fd" stroke-width="1.2"/>
  <rect x="4" y="23" width="32" height="13" rx="2.5" fill="#dc2626"/>
  <text x="20" y="32.5" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff" font-family="system-ui,sans-serif">PDF</text>
</svg>`;

function sayfa(baslik, icerik, aktif = '') {
  const nav = [
    ['/', 'Ana Sayfa'],
    [K.duyuru, 'Kurslar'],
    [K.form, 'Başvuru'],
    [K.onay, 'Başvuru Onayı'],
  ].map(([p, l]) => `<a href="#" data-href="${K.host}${p}" class="${aktif === p ? 'on' : ''}">${l}</a>`).join('');
  return {
    title: baslik + ' – Örnek Kurs Merkezi',
    html: `<div class="wp okm">
      <div class="okm-topbar"><div class="okm-top-in"><span>${IC_PHONE} (0212) 444 0 540 · Hafta içi 08.30 – 17.30</span><span>${IC_MAIL} bilgi@ornek-kurs.test</span></div></div>
      <header class="okm-head"><div class="okm-head-in">
        <a class="okm-brand" href="#" data-href="${K.host}/">${OKM_LOGO}<span><b>Örnek Kurs Merkezi</b><small>Hayat Boyu Öğrenme ve Mesleki Eğitim</small></span></a>
        <nav class="okm-nav">${nav}</nav>
      </div></header>
      <main class="okm-main">${icerik}</main>
      <footer class="okm-foot">
        <div class="okm-foot-grid">
          <div class="okm-foot-brand">${OKM_LOGO}<div><b>Örnek Kurs Merkezi</b><p>Merkez Mah. Eğitim Cad. No: 12</p></div></div>
          <div><h4>Bağlantılar</h4><ul><li><a href="#" data-href="${K.host}${K.duyuru}">Kurs Duyuruları</a></li><li><a href="#" data-href="${K.host}${K.form}">Başvuru Sayfası</a></li><li><a href="#" data-href="${K.host}${K.onay}">Başvuru Onayı</a></li></ul></div>
          <div><h4>İletişim</h4><p>(0212) 444 0 540</p><p>bilgi@ornek-kurs.test</p></div>
        </div>
        <div class="okm-foot-bar"><span>© 2026 Örnek Kurs Merkezi</span><span>Ücretsiz halk eğitimi ve sertifikalı kurslar</span></div>
      </footer>
    </div>`,
  };
}

const link = (path, label) => `<a class="ed-row okm-link" href="#" data-href="${K.host}${path}"><b>${label}</b><span>→</span></a>`;
const uyari = (metin) => metin ? `<p class="ed-bad" role="alert">${IC_ALERT} <span>${esc(metin)}</span></p>` : '';

export const BASVURU_SITES = {
  [K.host]: {
    name: 'Örnek Kurs Merkezi',
    secure: true,
    render(path, q, { state }) {
      if (path === K.duyuru) {
        return sayfa(K.ad, `<div class="okm-crumb"><a href="#" data-href="${K.host}/">Ana Sayfa</a> / <span>Kurs Duyuruları</span></div>
          <div class="okm-split">
            <article class="okm-card">
              <span class="okm-badge">Kayıtlar Açık · 2026 Güz</span>
              <h1>${K.ad}</h1>
              <p class="okm-lead">Bilgisayar kullanmaya yeni başlayan yetişkinler için uygulamalı, yüz yüze temel bilgisayar eğitimi.</p>
              <div class="okm-info-grid">
                <div><small>Gün ve Saat</small><b>Salı ve Perşembe · 10.00 (Sabah)</b></div>
                <div><small>Süre</small><b>8 Hafta · Toplam 32 Saat</b></div>
                <div><small>Kontenjan</small><b>20 Kişi (Ücretsiz)</b></div>
                <div><small>Derslik</small><b>Bilgisayar Laboratuvarı B-2</b></div>
              </div>
              <h2>Ders Programı Özeti</h2>
              <ul class="okm-list">
                <li><b>İlk ders:</b> Dosya ve klasör düzeni, fare ve klavye temelleri</li>
                <li><b>İnternet ve e-Devlet:</b> Güvenli tarayıcı kullanımı ve çevrimiçi işlemler</li>
                <li><b>Ofis araçları:</b> Belge yazma, PDF kaydetme ve yazdırma</li>
              </ul>
              <div class="okm-callout">
                ${IC_DOC}
                <div><b>Başvuru Belgesi Nasıl Hazırlanır?</b>
                <p>Belgeler klasöründeki <b>${K.sablon}</b> belgesini doldurup Word’den PDF olarak kaydedin. Başvuruya yalnızca <b>${K.pdf}</b> dosyasını yükleyin.</p></div>
              </div>
              <div class="okm-actions"><a class="ed-btn" href="#" data-href="${K.host}${K.form}">Başvuru sayfasına geç →</a></div>
            </article>
            <aside class="okm-side">
              <div class="okm-box"><h3>Gerekli Belgeler</h3><ul><li>Doldurulmuş başvuru formu (PDF)</li><li>Kimlik fotokopisi (ilk derste)</li></ul></div>
              <div class="okm-box"><h3>Kurs Danışma</h3><p>Kayıt işlemleri hakkında sorularınız için hafta içi 08.30 – 17.30 arasında öğrenci işleri birimimize ulaşabilirsiniz.</p></div>
            </aside>
          </div>`, K.duyuru);
      }
      if (path === K.onay && state.basvuru) {
        return sayfa('Başvurunuz alındı', `<div class="okm-steps"><span class="done"><b>${IC_CHECK}</b> Duyuru</span><span class="done"><b>${IC_CHECK}</b> Belge Yükleme</span><span class="on"><b>3</b> Onay</span></div>
          <div class="okm-card okm-narrow">
            <div class="okm-ok-head"><span class="okm-ok-ic">${IC_CHECK}</span><div><h1>Başvurunuz alındı</h1><p>Yüklenen dosya: <b>${esc(state.basvuru.dosya)}</b></p></div></div>
            <div class="okm-code-box"><small>Başvuru Onay Numaranız</small><strong>${state.basvuru.no}</strong></div>
            <p class="ed-ok" style="display:none">Onay numarası <strong>${state.basvuru.no}</strong></p>
            <form class="ed-form okm-form" data-act="onay-dogrula">
              <label>Kayıt doğrulaması için yukarıdaki onay numarasını yazın <input name="onayNo" value="${esc(state.onayGirisi || '')}" placeholder="Ör. KB-1048" autocomplete="off" maxlength="16"></label>
              <p><button type="submit" class="ed-btn">Numarayı doğrula</button></p>
            </form>
            ${uyari(state.onayHatasi)}
            ${state.dogrulandi ? `<p class="ed-ok" role="status">${IC_CHECK} Onay numarası doğrulandı. Kayıt özetiniz sisteme işlendi.</p>` : ''}
          </div>`, K.onay);
      }
      if (path === K.onay) {
        return sayfa('Başvuru onayı', `<div class="okm-card okm-narrow"><h1>Başvuru onayı</h1><p>Henüz tamamlanmış bir başvurunuz bulunmuyor. Başvuru formunu yükleyerek kaydınızı başlatabilirsiniz.</p>${link(K.form, 'Başvuru sayfasına geç')}</div>`, K.onay);
      }
      if (path === K.form) {
        if (state.basvuru) return sayfa('Kurs başvurusu', `<div class="okm-card okm-narrow"><h1>Kurs başvurusu</h1><p>Başvurunuz zaten alınmıştır.</p>${link(K.onay, 'Başvuru onayını görüntüle')}</div>`, K.form);
        return sayfa('Kurs başvurusu', `<div class="okm-steps"><span class="done"><b>${IC_CHECK}</b> Duyuru</span><span class="on"><b>2</b> Belge Yükleme</span><span><b>3</b> Onay</span></div>
          <div class="okm-card okm-narrow">
            <h1>Kurs başvurusu</h1>
            <p class="okm-lead"><b>${K.ad}</b> · Salı ve Perşembe · Sabah grubu (10.00)</p>
            <div class="okm-dropzone">
              <div class="okm-upload-ic">${PDF_ICON}</div>
              <div class="okm-upload-copy">
                <b>İstenen belge: ${K.pdf}</b>
                <small>Yalnızca doldurulmuş PDF dosyası kabul edilir (.docx yerine .pdf seçin)</small>
                <div class="okm-format-pills"><span>Sadece .PDF</span><span>Belgeler Klasörü</span></div>
              </div>
              <button type="button" class="ed-btn" data-act="pdf-sec">${IC_UPLOAD} ${state.secim ? 'Başka dosya seç' : 'Dosya seç ve yükle'}</button>
            </div>
            ${uyari(state.dosyaHatasi)}
            ${state.secim ? `<p class="ed-ok" role="status">${IC_CHECK} Yüklendi · <b>${esc(state.secim.name)}</b></p>` : ''}
            <div class="okm-actions">
              <button type="button" class="ed-btn" data-act="basvuru-gonder">Başvuruyu gönder</button>
              <a class="ed-btn ghost" href="#" data-href="${K.host}${K.duyuru}">← Duyuruya dön</a>
            </div>
          </div>`, K.form);
      }
      return sayfa('Ana Sayfa', `<section class="okm-hero">
          <div class="okm-hero-copy">
            <span class="okm-badge">2026 Güz Dönemi Kayıtları Başladı</span>
            <h1>Örnek Kurs Merkezi</h1>
            <p>Yetişkinlere yönelik ücretsiz bilgisayar, dil ve meslek edindirme kurslarıyla kendinizi geliştirin.</p>
            <a class="ed-btn okm-hero-btn" href="#" data-href="${K.host}${K.duyuru}">Temel Bilgisayar Kursu’nu İncele →</a>
          </div>
          ${OKM_HERO_ILLUST}
        </section>
        <section class="okm-sec">
          <h2>Güncel Kurs Duyuruları</h2>
          <div class="okm-grid">
            <a class="okm-course featured" href="#" data-href="${K.host}${K.duyuru}">
              <div class="okm-c-top"><span class="okm-c-ic blue">${IC_LAPTOP}</span><span class="okm-tag">Kayıt Açık</span></div>
              <b>${K.ad}</b>
              <p>Bilgisayara sıfırdan başlayanlar için dosya düzeni, internet ve ofis uygulamaları.</p>
              <small>Salı – Perşembe · 10.00 · 8 Hafta</small>
            </a>
            <div class="okm-course muted">
              <div class="okm-c-top"><span class="okm-c-ic purple">${IC_PALETTE}</span><span class="okm-tag gray">Kontenjan Doldu</span></div>
              <b>Ebru ve Hat Atölyesi</b>
              <p>Geleneksel el sanatları başlangıç grubu. Yeni dönem kayıtları Ocak ayında.</p>
              <small>Çarşamba · 14.00 · 6 Hafta</small>
            </div>
            <div class="okm-course muted">
              <div class="okm-c-top"><span class="okm-c-ic slate">${IC_LANG}</span><span class="okm-tag gray">Yakında</span></div>
              <b>Günlük İngilizce A1</b>
              <p>Temel konuşma ve okuma pratikleri. Ön kayıtlar gelecek hafta açılacak.</p>
              <small>Pazartesi – Çarşamba · 18.00</small>
            </div>
          </div>
        </section>`, '/');
    },
    async act(action, values, ctx) {
      const { desk, loc, state } = ctx;
      if (loc.path === K.onay && action === 'onay-dogrula' && state.basvuru) {
        state.onayGirisi = values.onayNo || '';
        state.dogrulandi = state.onayGirisi.toUpperCase() === state.basvuru.no;
        state.onayHatasi = state.dogrulandi ? '' : 'Numara eşleşmedi. Ekrandaki harfleri, kısa çizgiyi ve rakamları kontrol edin.';
        ctx.refresh();
        ctx.emit('basvuru-dogrula', { ok: state.dogrulandi });
        return;
      }

      if (loc.path !== K.form || state.basvuru) return;
      if (action === 'pdf-sec') {
        if (desk.dialogs.busy) return;
        const r = await desk.dialogs.file({
          mode: 'open', fs: desk.fs.dialogApi(), folder: 'docs',
          ext: '', typeLabel: 'Bütün dosyalar (*.*)', accept: /./,
        });
        if (!r) return;
        const secim = { name: r.name, folder: r.folder, id: desk.fs.find(r.folder, r.name)?.id };
        state.dosyaHatasi = dosyaHatasi(desk, secim);
        state.secim = state.dosyaHatasi ? null : secim;
        ctx.refresh();
        ctx.emit('basvuru-yukle', { ok: !!state.secim, error: state.dosyaHatasi });
      }
      if (action === 'basvuru-gonder') {
        state.dosyaHatasi = dosyaHatasi(desk, state.secim);
        if (state.dosyaHatasi) {
          state.secim = null;
          ctx.refresh();
          ctx.emit('basvuru-gonder', { ok: false, error: state.dosyaHatasi });
          return;
        }
        state.basvuru = { no: ONAY_NO, dosya: state.secim.name };
        ctx.go(K.onay);
        ctx.emit('basvuru-gonder', { ok: true });
      }
    },
  },
};
