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

const BELEDIYE = {
  name: 'Çınar Belediyesi', secure: true,
  render(path, q, ctx) {
    const st = ctx.state, f = st.form || {};
    const head = `<div class="bl-topbar"><span>☎ Beyaz Masa: 153 (7/24)</span><span>📍 Atatürk Bulvarı No: 42 · Çınar</span></div>
      <header class="bl-head"><a class="bl-brand" data-href="${BELEDIYE_HOST}">🏛 <span><b>Çınar Belediyesi</b><small>Resmî Web Portalı</small></span></a><nav><a data-href="${BELEDIYE_HOST}" class="${path === '/' ? 'on' : ''}">Ana Sayfa</a><a data-href="${BELEDIYE_HOST}/cozum" class="${path === '/cozum' ? 'on' : ''}">Çözüm Merkezi</a><a data-href="${BELEDIYE_HOST}/takip" class="${path === '/takip' ? 'on' : ''}">Başvurum Ne Oldu?</a><a data-href="${KURS_HOST}">Kültür Merkezi</a></nav></header>`;
    const foot = `<footer class="bl-foot"><span>© 2026 T.C. Çınar Belediyesi · Bilgi İşlem Müdürlüğü</span><span>Alo 153 · cozum@cinar.bel.tr</span></footer>`;
    const err = st.err ? `<div class="bl-err">⚠ ${st.err}</div>` : '';
    if (path === '/cozum') {
      if (st.done) {
        return page('Başvurunuz alındı - Çınar Belediyesi', 'bl', `${head}<div class="bl-main"><div class="bl-ok"><h1>✔ Başvurunuz alındı</h1><p>Başvuru numaranız: <b class="bl-no">${st.done.no}</b></p>
          <p><b>Konu:</b> ${esc(st.done.konu)} · Bu numarayı not edin; <b>Başvurum ne oldu?</b> sayfasından durumunu takip edebilirsiniz. Ekip genellikle 3 iş günü içinde gelir.</p>
          <p class="bl-ok-links"><a class="bl-go" data-href="${BELEDIYE_HOST}/takip">🔎 Başvuru Durumunu Sorgula</a></p></div></div>${foot}`);
      }
      return page('Çözüm Merkezi - Çınar Belediyesi', 'bl', `${head}<div class="bl-main">
        <div class="bl-crumb"><a data-href="${BELEDIYE_HOST}">Ana Sayfa</a> / <span>Çözüm Merkezi</span></div>
        <h1>📣 Çözüm Merkezi: Talep ve Şikâyet</h1>
        <p class="bl-sub">Mahallenizdeki sokak lambası, yol, temizlik ve altyapı sorunlarını doğrudan ilgili müdürlüğe iletin.</p>
        <form class="bl-form" data-form>
        <label>Konu<select name="konu">${opts(KONULAR, f.konu)}</select></label>
        <label>Sorunun adresi (mahalle, sokak, kapı no)<input name="adres" value="${esc(f.adres || '')}" placeholder="ör. Çiçek Mah. Lale Sokak No: 5 önü" autocomplete="off"></label>
        <label>Açıklama<textarea name="acik" rows="3" placeholder="Sorunu kısaca anlatın">${esc(f.acik || '')}</textarea></label>
        <div class="bl-photo"><b>Fotoğraf</b> <small>(isteğe bağlı ama ekibin yeri bulmasını kolaylaştırır)</small><button type="button" class="bl-pick" data-act="photo">📎 Fotoğraf ekle</button>
          ${st.photo ? `<div class="bl-file"><img src="${pictureURL(st.photo.content)}" alt=""><span>✔ ${esc(st.photo.name)}</span></div>` : ''}</div>
        <div class="bl-row2">
          <label>Adınız soyadınız<input name="ad" value="${esc(f.ad || '')}" autocomplete="off"></label>
          <label>Cep telefonunuz<input name="tel" value="${esc(f.tel || '')}" inputmode="numeric" placeholder="05__ ___ __ __" autocomplete="off"></label>
        </div>${err}
        <button type="button" class="bl-go" data-act="send">Başvuruyu gönder</button></form></div>${foot}`);
    }
    if (path === '/takip') {
      const t = st.track;
      return page('Başvuru takibi - Çınar Belediyesi', 'bl', `${head}<div class="bl-main">
        <div class="bl-crumb"><a data-href="${BELEDIYE_HOST}">Ana Sayfa</a> / <span>Başvuru Takibi</span></div>
        <h1>🔎 Başvurum ne oldu?</h1>
        <p class="bl-sub">Çözüm Merkezi’nden aldığınız başvuru numarasını yazarak işlem aşamasını anlık görüntüleyin.</p>
        <form class="bl-form" data-act="track"><label>Başvuru numarası<input name="no" value="${esc(t?.no || '')}" placeholder="ÇB-2026-00000" autocomplete="off"></label><button class="bl-go">Sorgula</button></form>
        ${t ? (t.ok ? `<div class="bl-track-box"><div class="bl-track-head"><b>Başvuru No: ${esc(t.no)}</b><span>Konu: ${esc(st.done?.konu || 'Altyapı')}</span></div><ol class="bl-steps"><li class="on">Başvuru alındı</li><li class="on">Fen İşleri Müdürlüğü'ne iletildi</li><li>Ekip yönlendirildi</li><li>Sonuçlandı</li></ol></div>` : '<div class="bl-err">Bu numarayla bir başvuru bulunamadı. Numarayı kontrol edip yeniden deneyin.</div>') : ''}</div>${foot}`);
    }
    return page('Çınar Belediyesi', 'bl', `${head}
      <section class="bl-hero"><div><span class="bl-pill">Çınar için 7/24 Çalışıyoruz</span><h1>Hoş geldiniz</h1><p>Belediye hizmetlerine, Çözüm Merkezi’ne ve ücretsiz kültür kurslarına çevrimiçi olarak kolayca ulaşın.</p><a class="bl-hero-btn" data-href="${BELEDIYE_HOST}/cozum">📣 Arıza / Talep Bildir →</a></div></section>
      <div class="bl-main">
        <div class="bl-grid">
          <a class="bl-card" data-href="${BELEDIYE_HOST}/cozum">📣<b>Çözüm Merkezi</b><small>Sokak lambası, çukur, çöp… arıza ve şikâyet bildirin</small></a>
          <a class="bl-card" data-href="${BELEDIYE_HOST}/takip">🔎<b>Başvurum ne oldu?</b><small>Başvuru numarasıyla durumu sorgulayın</small></a>
          <a class="bl-card" data-href="${KURS_HOST}">🎭<b>Kültür Merkezi</b><small>Güz dönemi ücretsiz kurs başvuruları</small></a>
          <div class="bl-card">☎<b>Beyaz Masa: 153</b><small>7/24 telefonla da bildirebilirsiniz</small></div>
        </div>
        <div class="bl-news">
          <h2>Belediyeden Haberler ve Duyurular</h2>
          <div class="bl-nlist">
            <article><time>12 Aralık 2026</time><b>Çiçek Mahallesi aydınlatma yenileme çalışması</b><p>LED sokak aydınlatmaları bu hafta sonu tamamlanıyor.</p></article>
            <article><time>09 Aralık 2026</time><b>Ücretsiz kültür merkezi kurs kayıtları sürüyor</b><p>Ebru, resim ve bilgisayar kursları için başvurular çevrimiçi alınıyor.</p></article>
            <article><time>05 Aralık 2026</time><b>Semt pazarı kapalı alana taşındı</b><p>Cumartesi pazarında yeni tezgâh düzeni hizmete açıldı.</p></article>
          </div>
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
    const head = `<div class="cm-topbar"><span>T.C. Cumhurbaşkanlığı İletişim Başkanlığı</span><span>☎ Alo 150 · 7/24 Bilgi Edinme ve Başvuru</span></div>
      <header class="cm-head"><div class="cm-brand">🇹🇷 <div><b>CİMER</b><span>Cumhurbaşkanlığı İletişim Merkezi</span></div></div>
      <nav class="cm-nav"><a data-href="${CIMER_HOST}" class="on">Başvuru Yap</a><a data-href="www.turkiye.gov.tr">e-Devlet Kapısı</a></nav></header>`;
    const foot = `<footer class="cm-foot"><span>© 2026 T.C. Cumhurbaşkanlığı İletişim Merkezi (CİMER)</span><span>4982 Sayılı Bilgi Edinme Hakkı Kanunu kapsamında hizmet verir.</span></footer>`;
    if (st.done) {
      return page('Başvurunuz alındı - CİMER', 'cm', `${head}<div class="cm-main"><div class="bl-ok cm-ok"><h1>✔ Başvurunuz alındı</h1><p>Başvuru numaranız: <b class="cm-no">${st.done.no}</b></p><p>Başvurunuz <b>${esc(st.done.kurum)}</b>'ne iletilecek. Cevap en geç <b>30 gün</b> içinde e-Devlet ve e-posta yoluyla bildirilir.</p></div></div>${foot}`);
    }
    if (!st.user) {
      return page('CİMER', 'cm', `${head}<section class="cm-hero"><div class="cm-hero-in"><h1>Vatandaş ile Devlet Arasındaki Doğrudan Köprü</h1><p>Kamu kurumlarıyla ilgili şikâyet, istek, bilgi edinme ve önerilerinizi güvenli şekilde iletin.</p></div></section>
        <div class="cm-main"><div class="cm-login-card">
          <h2>Başvuru Yapın</h2>
          <p>Kimlik doğrulaması için e-Devlet Kapısı oturumunuzla güvenle giriş yapabilirsiniz.</p>
          <div class="cm-tip">💡 Önce sorunu ilgili kuruma (ör. belediyeye) bildirin. Sonuç alamazsanız CİMER'e başvurun ve <b>önceki başvuru numaranızı</b> yazın.</div>
          <button type="button" class="cm-go" data-act="login">🇹🇷 e-Devlet ile giriş yap</button>${st.err ? `<div class="bl-err">⚠ ${st.err}</div>` : ''}
        </div>
        <div class="cm-stats"><div><b>30 Gün</b><small>Yasal yanıt süresi</small></div><div><b>Alo 150</b><small>Telefonla başvuru</small></div><div><b>7/24</b><small>Kesintisiz erişim</small></div></div>
        </div>${foot}`);
    }
    return page('Yeni başvuru - CİMER', 'cm', `${head}<div class="cm-main"><div class="cm-userbar">✔ e-Devlet oturumu doğrulandı · Yeni Başvuru Formu</div>
      <h1>📝 Yeni Başvuru</h1><form class="bl-form cm-form" data-form>
      <fieldset class="cm-tur"><legend>Başvuru türü</legend>${TURLER.map((t) => `<label><input type="radio" name="tur" value="${t}" ${f.tur === t ? 'checked' : ''}> ${t}</label>`).join('')}</fieldset>
      <label>İlgili kurum<select name="kurum">${opts(KURUMLAR, f.kurum)}</select></label>
      <label>Daha önce kuruma başvurdunuz mu? Başvuru numarası<input name="onceki" value="${esc(f.onceki || '')}" placeholder="ör. ÇB-2026-00000 (yoksa boş bırakın)" autocomplete="off"></label>
      <label>Başvuru metni<textarea name="metin" rows="4" placeholder="Ne oldu, ne zaman, ne istiyorsunuz? Kısa ve açık yazın.">${esc(f.metin || '')}</textarea></label>${st.err ? `<div class="bl-err">⚠ ${st.err}</div>` : ''}
      <button type="button" class="cm-go" data-act="send">Başvuruyu gönder</button></form></div>${foot}`);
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
