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
      <div class="okm-topbar"><span>☎ (0212) 444 0 540 · Hafta içi 08.30 – 17.30</span><span>✉ bilgi@ornek-kurs.test</span></div>
      <header class="okm-head">
        <a class="okm-brand" href="#" data-href="${K.host}/"><span class="okm-logo">🎓</span><span><b>Örnek Kurs Merkezi</b><small>Hayat Boyu Öğrenme ve Mesleki Eğitim</small></span></a>
        <nav class="okm-nav">${nav}</nav>
      </header>
      <main class="okm-main">${icerik}</main>
      <footer class="okm-foot"><span>© 2026 Örnek Kurs Merkezi · Merkez Mah. Eğitim Cad. No: 12</span><span>Ücretsiz halk eğitimi ve sertifikalı kurslar</span></footer>
    </div>`,
  };
}

const link = (path, label) => `<a class="ed-row okm-link" href="#" data-href="${K.host}${path}"><b>${label}</b><span>→</span></a>`;
const uyari = (metin) => metin ? `<p class="ed-bad" role="alert">⚠ ${esc(metin)}</p>` : '';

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
                <b>📄 Başvuru Belgesi Nasıl Hazırlanır?</b>
                <p>Belgeler klasöründeki <b>${K.sablon}</b> belgesini doldurup Word’den PDF olarak kaydedin. Başvuruya yalnızca <b>${K.pdf}</b> dosyasını yükleyin.</p>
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
        return sayfa('Başvurunuz alındı', `<div class="okm-steps"><span>1. Duyuru</span><span>2. Belge Yükleme</span><span class="on">3. Onay</span></div>
          <div class="okm-card okm-narrow">
            <div class="okm-ok-head"><span>✔</span><div><h1>Başvurunuz alındı</h1><p>Yüklenen dosya: <b>${esc(state.basvuru.dosya)}</b></p></div></div>
            <div class="okm-code-box"><small>Başvuru Onay Numaranız</small><strong>${state.basvuru.no}</strong></div>
            <p class="ed-ok" style="display:none">Onay numarası <strong>${state.basvuru.no}</strong></p>
            <form class="ed-form okm-form" data-act="onay-dogrula">
              <label>Kayıt doğrulaması için yukarıdaki onay numarasını yazın <input name="onayNo" value="${esc(state.onayGirisi || '')}" placeholder="Ör. KB-1048" autocomplete="off" maxlength="16"></label>
              <p><button type="submit" class="ed-btn">Numarayı doğrula</button></p>
            </form>
            ${uyari(state.onayHatasi)}
            ${state.dogrulandi ? '<p class="ed-ok" role="status">✔ Onay numarası doğrulandı. Kayıt özetiniz sisteme işlendi.</p>' : ''}
          </div>`, K.onay);
      }
      if (path === K.onay) {
        return sayfa('Başvuru onayı', `<div class="okm-card okm-narrow"><h1>Başvuru onayı</h1><p>Henüz tamamlanmış bir başvurunuz bulunmuyor. Başvuru formunu yükleyerek kaydınızı başlatabilirsiniz.</p>${link(K.form, 'Başvuru sayfasına geç')}</div>`, K.onay);
      }
      if (path === K.form) {
        if (state.basvuru) return sayfa('Kurs başvurusu', `<div class="okm-card okm-narrow"><h1>Kurs başvurusu</h1><p>Başvurunuz zaten alınmıştır.</p>${link(K.onay, 'Başvuru onayını görüntüle')}</div>`, K.form);
        return sayfa('Kurs başvurusu', `<div class="okm-steps"><span>1. Duyuru</span><span class="on">2. Belge Yükleme</span><span>3. Onay</span></div>
          <div class="okm-card okm-narrow">
            <h1>Kurs başvurusu</h1>
            <p class="okm-lead"><b>${K.ad}</b> · Salı ve Perşembe · Sabah grubu (10.00)</p>
            <div class="okm-upload">
              <div class="okm-upload-ic">📄</div>
              <div><b>İstenen belge: ${K.pdf}</b><small>Yalnızca doldurulmuş PDF dosyası kabul edilir (.docx yerine .pdf seçin)</small></div>
              <button type="button" class="ed-btn" data-act="pdf-sec">${state.secim ? 'Başka dosya seç' : 'Dosya seç ve yükle'}</button>
            </div>
            ${uyari(state.dosyaHatasi)}
            ${state.secim ? `<p class="ed-ok" role="status">✔ Yüklendi · <b>${esc(state.secim.name)}</b></p>` : ''}
            <div class="okm-actions">
              <button type="button" class="ed-btn" data-act="basvuru-gonder">Başvuruyu gönder</button>
              <a class="ed-btn ghost" href="#" data-href="${K.host}${K.duyuru}">← Duyuruya dön</a>
            </div>
          </div>`, K.form);
      }
      return sayfa('Ana Sayfa', `<section class="okm-hero">
          <span class="okm-badge">2026 Güz Dönemi Kayıtları Başladı</span>
          <h1>Örnek Kurs Merkezi</h1>
          <p>Yetişkinlere yönelik ücretsiz bilgisayar, dil ve meslek edindirme kurslarıyla kendinizi geliştirin.</p>
          <a class="ed-btn" href="#" data-href="${K.host}${K.duyuru}">Temel Bilgisayar Kursu’nu İncele →</a>
        </section>
        <section class="okm-sec">
          <h2>Güncel Kurs Duyuruları</h2>
          <div class="okm-grid">
            <a class="okm-course featured" href="#" data-href="${K.host}${K.duyuru}">
              <span class="okm-tag">Kayıt Açık</span>
              <b>💻 ${K.ad}</b>
              <p>Bilgisayara sıfırdan başlayanlar için dosya düzeni, internet ve ofis uygulamaları.</p>
              <small>Salı – Perşembe · 10.00 · 8 Hafta</small>
            </a>
            <div class="okm-course muted">
              <span class="okm-tag gray">Kontenjan Doldu</span>
              <b>🎨 Ebru ve Hat Atölyesi</b>
              <p>Geleneksel el sanatları başlangıç grubu. Yeni dönem kayıtları Ocak ayında.</p>
              <small>Çarşamba · 14.00 · 6 Hafta</small>
            </div>
            <div class="okm-course muted">
              <span class="okm-tag gray">Yakında</span>
              <b>🗣 Günlük İngilizce A1</b>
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
