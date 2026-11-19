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

const satir = (value) => value.normalize('NFC').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
export function basvuruBelgesiDolu(content) {
  if (typeof content?.html !== 'string') return false;
  const belge = new DOMParser().parseFromString(content.html, 'text/html');
  const satirlar = [...belge.body.children].map((el) => satir(el.textContent)).filter(Boolean);
  return satirlar.length === 4 && satirlar[0] === satir(BASVURU_BASLIK) &&
    BASVURU_ALANLARI.every(([alan, deger], i) => satirlar[i + 1].replace(/\s*:\s*/g, ': ') === satir(alan + ': ' + deger));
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

function sayfa(baslik, icerik) {
  return {
    title: baslik + ' – Örnek Kurs Merkezi',
    html: `<div class="wp"><header class="ed-head">Örnek Kurs Merkezi</header>
      <main class="ed"><p class="ed-small">Çevrimdışı alıştırma · Hayalî bilgiler</p>
      <h1>${baslik}</h1>${icerik}</main></div>`,
  };
}

const link = (path, label) => `<a class="ed-row" href="#" data-href="${K.host}${path}"><b>${label}</b></a>`;
const uyari = (metin) => metin ? `<p class="ed-bad" role="alert">${esc(metin)}</p>` : '';

export const BASVURU_SITES = {
  [K.host]: {
    name: 'Örnek Kurs Merkezi',
    secure: true,
    render(path, q, { state }) {
      if (path === K.duyuru) {
        return sayfa(K.ad, `<p>Bilgisayar kullanmaya yeni başlayan yetişkinler için yüz yüze kurs.</p>
          <ul><li>Salı ve Perşembe · Sabah grubu 10.00</li><li>İlk ders · Dosya ve klasör düzeni</li></ul>
          <p>Belgeler klasöründeki <b>${K.sablon}</b> belgesini doldurun. Başvuruya yalnızca <b>${K.pdf}</b> dosyasını yükleyin.</p>
          ${link(K.form, 'Başvuru sayfasına geç')}`);
      }
      if (path === K.onay && state.basvuru) {
        return sayfa('Başvurunuz alındı', `<p>Yüklenen dosya <b>${esc(state.basvuru.dosya)}</b></p>
          <p class="ed-ok">Onay numarası <strong>${state.basvuru.no}</strong></p>
          <form class="ed-form" data-act="onay-dogrula">
            <label>Onay numarasını yazın <input name="onayNo" value="${esc(state.onayGirisi || '')}" autocomplete="off" maxlength="16"></label>
            <p><button type="submit" class="ed-btn">Numarayı doğrula</button></p>
          </form>
          ${uyari(state.onayHatasi)}
          ${state.dogrulandi ? '<p class="ed-ok" role="status">Onay numarası doğrulandı.</p>' : ''}`);
      }
      if (path === K.onay) return sayfa('Başvuru onayı', `<p>Henüz başvuru gönderilmedi.</p>${link(K.form, 'Başvuru sayfasına geç')}`);
      if (path === K.form) {
        if (state.basvuru) return sayfa('Kurs başvurusu', link(K.onay, 'Başvuru onayını görüntüle'));
        return sayfa('Kurs başvurusu', `<p>${K.ad} · Sabah grubu</p>
          <p>İstenen belge <b>${K.pdf}</b></p>
          <p><button type="button" class="ed-btn" data-act="pdf-sec">${state.secim ? 'Başka dosya seç' : 'Dosya seç ve yükle'}</button></p>
          ${uyari(state.dosyaHatasi)}
          ${state.secim ? `<p class="ed-ok" role="status">Yüklendi · <b>${esc(state.secim.name)}</b></p>` : ''}
          <p><button type="button" class="ed-btn" data-act="basvuru-gonder">Başvuruyu gönder</button></p>
          ${link(K.duyuru, 'Duyuruya dön')}`);
      }
      return sayfa('Kurs duyuruları', link(K.duyuru, K.ad));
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
