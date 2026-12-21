// 13. hafta sitesi (uydurma): belediye kültür merkezi kurs başvurusu. Vesikalık fotoğraf yüklenirken
// “en fazla 2 MB” ve “dik (vesikalık) olmalı” kuralları denetlenir; Paint'te küçültüp kırpınca geçer.
import { esc, pictureURL, isImage } from './util.js';
import { fmtSize } from './explorer.js';

export const KURS_HOST = 'www.kultur-kurslari.bel.tr';
export const FOTO_SINIR = 2e6;
const KURSLAR = ['Ebru sanatı', 'Resim (yağlı boya)', 'Bilgisayar kullanımı', 'Türk halk müziği'];

// Resmin piksel boyutu: Paint'in kaydettiği büyük resimlerde içerikte yazar, ötekilerde resim açılıp ölçülür
function pixels(content) {
  if (content?.w && content?.h) return Promise.resolve([content.w, content.h]);
  return new Promise((res) => { const im = new Image(); im.onload = () => res([im.naturalWidth, im.naturalHeight]); im.onerror = () => res([0, 0]); im.src = pictureURL(content); });
}

const kkIco = (d, cls = 'kk-ico') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC_PHONE = kkIco('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>');
const IC_CAL = kkIco('<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>');
const IC_CAM = kkIco('<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>');
const IC_CHECK = kkIco('<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>');
const IC_UPLOAD = kkIco('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>');
const IC_ALERT = kkIco('<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>');

const KK_SEAL = `<svg class="kk-seal-svg" viewBox="0 0 48 48" aria-hidden="true">
  <circle cx="24" cy="24" r="22" fill="#4c1d95" stroke="#fbbf24" stroke-width="2"/>
  <circle cx="24" cy="24" r="18" fill="none" stroke="#ddd6fe" stroke-width="0.9" opacity="0.55"/>
  <path d="M24 10c4 5 7 9 7 15a7 7 0 0 1-14 0c0-6 3-10 7-15z" fill="#fef3c7"/>
  <path d="M24 15c2.2 3.2 4 6 4 10a4 4 0 0 1-8 0c0-4 1.8-6.8 4-10z" fill="#7c3aed"/>
  <path d="M14 28c3-1.5 6 0 10 4 4-4 7-5.5 10-4-1.5 5-5.5 9-10 9s-8.5-4-10-9z" fill="#ddd6fe"/>
</svg>`;

const PORTRAIT_GUIDE = `<div class="kk-guide" aria-hidden="true">
  <div class="kk-gitem ok">
    <svg viewBox="0 0 60 76"><rect x="3" y="3" width="54" height="70" rx="5" fill="#ecfdf5" stroke="#10b981" stroke-width="2"/><circle cx="30" cy="28" r="11" fill="#059669" opacity="0.75"/><path d="M12 66c2-14 10-20 18-20s16 6 18 20z" fill="#059669" opacity="0.75"/></svg>
    <span>✓ Dik (3:4)</span>
  </div>
  <div class="kk-gitem no">
    <svg viewBox="0 0 80 56"><rect x="3" y="3" width="74" height="50" rx="5" fill="#fef2f2" stroke="#ef4444" stroke-width="2" stroke-dasharray="4 3"/><circle cx="40" cy="22" r="8" fill="#dc2626" opacity="0.45"/><path d="M26 48c2-9 8-13 14-13s12 4 14 13z" fill="#dc2626" opacity="0.45"/></svg>
    <span>✕ Yatay</span>
  </div>
</div>`;

const KURS = {
  name: 'Kültür Kursları', secure: true,
  render(path, q, ctx) {
    const st = ctx.state;
    const head = `<div class="kk-top"><div class="kk-top-in"><span>Çınar Belediyesi Kültür ve Sosyal İşler Müdürlüğü</span><span>${IC_PHONE} Beyaz Masa: 153</span></div></div>
      <header class="kk-head"><div class="kk-head-in">
        <a class="kk-brand" data-href="${KURS_HOST}">${KK_SEAL}<div><b>Çınar Belediyesi Kültür Merkezi</b><span>2026 Güz Dönemi · Çevrimiçi Kurs Başvurusu</span></div></a>
        <nav class="kk-nav"><a data-href="www.cinar.bel.tr">Belediye Ana Sayfa</a><a class="on" data-href="${KURS_HOST}">Kurs Başvurusu</a></nav>
      </div></header>`;
    const foot = `<footer class="kk-foot">
        <div class="kk-foot-grid">
          <div class="kk-foot-brand">${KK_SEAL}<div><b>Çınar Belediyesi Kültür Merkezi</b><p>Sanat Cad. No: 18 · Alo 153</p></div></div>
          <div><h4>Kurslar</h4><ul><li>Ebru Sanatı &amp; Resim</li><li>Bilgisayar Kullanımı</li><li>Türk Halk Müziği</li></ul></div>
          <div><h4>Bilgilendirme</h4><p>Tüm kültür ve sanat kurslarımız ücretsizdir. Kontenjanlar başvuru sırasına göre belirlenir.</p></div>
        </div>
        <div class="kk-foot-bar"><span>© 2026 Çınar Belediyesi Kültür Merkezi</span><span>Resmî Kurs Başvuru Sistemi</span></div>
      </footer>`;
    if (st.done) {
      return { title: 'Başvurunuz alındı', html: `<div class="wp kk">${head}<div class="kk-wrap kk-single"><div class="kk-main kk-ok">
        <div class="kk-ok-ic">${IC_CHECK}</div>
        <h1>Başvurunuz alındı</h1>
        <div class="kk-code-box"><small>Ön Kayıt Numaranız</small><b class="kk-code">${st.done}</b></div>
        <p><b>${esc(st.ad)}</b>, <b>${esc(st.kurs)}</b> kursuna ön kaydınız oluşturuldu. Kurs başlamadan bir hafta önce SMS ve telefonla bilgilendirileceksiniz.</p>
        <img class="kk-thumb" src="${pictureURL(st.photo.content)}" alt=""></div></div>${foot}</div>` };
    }
    const p = st.photo;
    return { title: 'Kurs Başvurusu - Çınar Belediyesi', html: `<div class="wp kk">${head}<div class="kk-wrap">
      <div class="kk-crumb-row"><div class="kk-crumb"><a data-href="www.cinar.bel.tr">Çınar Belediyesi</a> / <span>Kültür Merkezi</span> / <b>Kurs Başvurusu</b></div></div>
      <div class="kk-main">
        <span class="kk-pill">2026 Güz Dönemi · Ücretsiz Kayıt</span>
        <h1>Kurs Başvuru Formu</h1>
        <p class="kk-sub">Aşağıdaki bilgileri eksiksiz doldurup vesikalık fotoğrafınızı ekleyerek ücretsiz kültür ve sanat kurslarına başvurabilirsiniz.</p>
        <form class="kk-form" data-form>
          <div class="kk-fields">
            <label>Adınız soyadınız<input name="ad" autocomplete="off" placeholder="Ör. Ayşe Yılmaz" value="${esc(st.ad || '')}"></label>
            <label>Başvurmak istediğiniz kurs<select name="kurs"><option value="">Seçin…</option>${KURSLAR.map((k) => `<option${st.kurs === k ? ' selected' : ''}>${k}</option>`).join('')}</select></label>
          </div>
          <div class="kk-photo">
            <div class="kk-photo-top">
              <div><b>${IC_CAM} Vesikalık Fotoğraf</b><p class="kk-photo-desc">Kimlik kartı ve kurs yoklama belgesi için dik vesikalık fotoğraf yükleyin.</p></div>
              ${PORTRAIT_GUIDE}
            </div>
            <div class="kk-rules">
              <span><b>Biçim:</b> JPG / PNG</span>
              <span><b>Boyut:</b> En fazla 2 MB</span>
              <span><b>Oran:</b> Dik (vesikalık)</span>
            </div>
            <button type="button" class="kk-pick" data-act="pick">${IC_UPLOAD} Fotoğraf seç</button>
            ${p ? `<div class="kk-file"><img src="${pictureURL(p.content)}" alt=""><span>${IC_CHECK} <b>${esc(p.name)}</b><small>${fmtSize(p.size)} · ${p.w} × ${p.h} piksel</small></span></div>` : ''}
            ${st.err ? `<div class="kk-err">${IC_ALERT} <span>${st.err}</span></div>` : ''}
          </div>
          <button type="button" class="kk-go" data-act="apply">Başvuruyu Tamamla</button>
        </form>
      </div>
      <aside class="kk-aside">
        <div class="kk-card"><h3>${IC_CAL} Dönem Takvimi</h3><ul><li><b>Son başvuru:</b> 25 Aralık 2026</li><li><b>Ders başlangıcı:</b> 4 Ocak 2027</li><li><b>Ücret:</b> Tamamen ücretsiz</li></ul></div>
        <div class="kk-card"><h3>${IC_CAM} Fotoğraf İpucu</h3><p>Yatay ya da büyük boyutlu bir fotoğrafınız varsa <b>Paint</b>’te kırpıp yeniden boyutlandırarak dik vesikalık biçimine getirebilirsiniz.</p></div>
        <div class="kk-card kk-card-soft"><h3>Açık Kurslar</h3><ul class="kk-tags">${KURSLAR.map((k) => `<li>${esc(k)}</li>`).join('')}</ul></div>
      </aside>
    </div>${foot}</div>` };
  },
  async act(a, v, ctx) {
    const st = ctx.state;
    st.ad = v.ad ?? st.ad; st.kurs = v.kurs ?? st.kurs;
    if (a === 'pick') {
      const r = await ctx.desk.dialogs.file({ mode: 'open', fs: ctx.desk.fs.dialogApi(), folder: 'pictures', ext: '.jpg', typeLabel: 'Bütün dosyalar (*.*)', accept: /./ });
      if (!r) return;
      const n = ctx.desk.fs.find(r.folder, r.name);
      if (!n) return;
      const size = ctx.desk.fs.sizeOf(n);
      const [w, h] = isImage(r.name) ? await pixels(n.content) : [0, 0];
      let reason = null;
      if (!/\.(jpe?g|png)$/i.test(r.name)) { reason = 'type'; st.err = `“${esc(r.name)}” bir fotoğraf dosyası değil. Yalnızca JPG ya da PNG yükleyebilirsiniz.`; }
      else if (size > FOTO_SINIR) { reason = 'size'; st.err = `Dosya boyutu <b>2 MB</b>'den büyük olamaz. Seçtiğiniz dosya: <b>${fmtSize(size)}</b> (${w} × ${h} piksel).`; }
      else if (w >= h) { reason = 'shape'; st.err = `Fotoğraf <b>yatay</b> (${w} × ${h}). Vesikalık fotoğraf <b>dik</b> olmalı ve yalnızca yüzünüz görünmeli: fotoğrafı kırpın.`; }
      else st.err = '';
      st.photo = reason ? null : { name: r.name, size, w, h, content: n.content };
      ctx.emit('foto-upload', { ok: !reason, reason, name: r.name, size, w, h });
      ctx.refresh();
      return;
    }
    if (a === 'apply') {
      if (!st.ad || !st.kurs) { st.err = 'Adınızı yazın ve bir kurs seçin.'; ctx.refresh(); return; }
      if (!st.photo) { st.err = 'Vesikalık fotoğrafınızı ekleyin.'; ctx.refresh(); return; }
      st.done = 'KM-2026-' + (4100 + Math.floor(Math.random() * 800));
      ctx.emit('kurs-basvuru', { ad: st.ad, kurs: st.kurs, photo: st.photo.name });
      ctx.refresh();
    }
  },
};

export const FOTO_SITES = { [KURS_HOST]: KURS };
