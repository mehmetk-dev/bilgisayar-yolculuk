// 15. hafta “Telefonum kayboldu” dersinin alıştırma sitesi (uydurma): Cihazımı Bul.
// Gerçeği Android'de android.com/find, iPhone'da icloud.com/find. Hesapla girilir; haritada telefonun son yeri,
// Çaldır, Kilitle (kilit ekranına mesaj ve ulaşılacak numara), Sil (geri alınamaz uyarısı, Vazgeç).
// Olaylar: cb-login, cb-ring {on}, cb-lock {tel, msg}, cb-lock-error, cb-wipe-ask, cb-wipe-cancel, cb-wipe.
import { esc } from './util.js';

export const BUL_HOST = 'www.cihazimi-bul.com';
export const BUL_HESAP = 'ogrenci@ornek.com';
const page = (title, html) => ({ title, html: `<div class="wp cb">${html}</div>` });
const digits = (s) => String(s || '').replace(/\D/g, '');

const MAP_SVG = `<svg class="cb-svgmap" viewBox="0 0 600 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect width="600" height="320" fill="#eef3ea"/>
  <rect x="380" y="18" width="185" height="118" rx="14" fill="#cde8c5"/>
  <circle cx="430" cy="60" r="14" fill="#a9d69d"/><circle cx="515" cy="92" r="18" fill="#a9d69d"/>
  <g fill="#dde3e9" stroke="#cfd7df" stroke-width="1">
    <rect x="36" y="34" width="76" height="54" rx="4"/><rect x="130" y="34" width="90" height="54" rx="4"/>
    <rect x="255" y="28" width="90" height="62" rx="4"/><rect x="44" y="140" width="96" height="62" rx="4"/>
    <rect x="165" y="145" width="78" height="58" rx="4"/><rect x="275" y="218" width="102" height="58" rx="4"/>
    <rect x="415" y="195" width="130" height="72" rx="4"/>
  </g>
  <path d="M0 118 H600" stroke="#ffffff" stroke-width="20"/>
  <path d="M0 118 H600" stroke="#f7d774" stroke-width="10"/>
  <path d="M242 0 V320" stroke="#ffffff" stroke-width="18"/>
  <path d="M242 0 V320" stroke="#f7d774" stroke-width="8"/>
  <path d="M398 118 V320" stroke="#ffffff" stroke-width="12"/>
  <path d="M0 228 H398" stroke="#ffffff" stroke-width="12"/>
  <circle cx="242" cy="118" r="14" fill="#ffffff" stroke="#d8c06e" stroke-width="3"/>
  <circle cx="312" cy="164" r="46" fill="#1a73e826" stroke="#1a73e866" stroke-width="1.5"/>
  <text x="58" y="66" font-size="11" fill="#4b5563" font-family="sans-serif" font-weight="600">Çarşı Market</text>
  <text x="442" y="80" font-size="12" fill="#2d6a36" font-family="sans-serif" font-weight="700">Cumhuriyet Parkı</text>
  <text x="18" y="114" font-size="10" fill="#6b5b2a" font-family="sans-serif" font-weight="700">Atatürk Caddesi</text>
  <text x="252" y="275" font-size="10" fill="#6b5b2a" font-family="sans-serif" font-weight="700">Lale Sk.</text>
  <text x="440" y="236" font-size="11" fill="#4b5563" font-family="sans-serif" font-weight="600">Kültür Merkezi</text>
</svg>`;

const BUL = {
  name: 'Cihazımı Bul', secure: true,
  render(path, q, ctx) {
    const st = ctx.state;
    const head = `<header class="cb-head"><div class="cb-brand"><span class="cb-dot">📍</span><b>Cihazımı Bul</b><small>Hesap Güvenliği</small></div>${st.in ? `<span class="cb-user">👤 ${esc(BUL_HESAP)}</span>` : ''}</header>`;
    if (!st.in) {
      return page('Cihazımı Bul', `${head}<div class="cb-login"><div class="cb-lic">🔐</div><h1>Hesabınızla giriş yapın</h1>
        <p>Kaybolan telefonda hangi hesap açıksa (Android’de Gmail hesabı) onunla giriş yaparak cihazınızın son konumunu görebilirsiniz.</p>
        <button type="button" class="cb-acc" data-act="login"><b>${esc((ctx.desk.settings.user || 'Ö')[0])}</b><span><b>${esc(ctx.desk.settings.user || 'Öğrenci')}</b><small>${esc(BUL_HESAP)}</small></span><i>→</i></button>
        <p class="ed-small">Kayıtlı tarayıcı hesabı seçildiğinde şifre yeniden sorulmaz.</p></div>`);
    }
    if (st.wiped) {
      return page('Cihazımı Bul', `${head}<div class="cb-body"><div class="ed-bad">🗑 Telefonun içi silindi. Artık yeri de görünmüyor, çaldırılamıyor.</div><p><button type="button" class="ed-btn small ghost" data-act="reset">↻ Alıştırmayı baştan alın</button></p></div>`);
    }
    const ask = st.ask === 'wipe' ? `<div class="cb-panel cb-warn"><b>⚠ Telefonun içindeki her şey silinsin mi?</b>
        <p>Fotoğraflar, mesajlar, uygulamalar silinir. <b>Geri alınamaz.</b> Silindikten sonra telefonun <b>yeri de görünmez</b>.</p>
        <p><button type="button" class="ed-btn ghost" data-act="wipeNo">Vazgeç</button><button type="button" class="ed-btn cb-red" data-act="wipeYes">Sil</button></p></div>`
      : st.ask === 'lock' ? `<form class="cb-panel ed-form" data-act="lock"><b>🔒 Telefonu kilitle</b>
        <label>Kilit ekranında görünecek mesaj<input name="msg" value="${esc(st.form?.msg ?? 'Bu telefon kayıp. Lütfen sahibine ulaşın.')}" autocomplete="off"></label>
        <label>Bulan kişinin arayacağı numara (başka bir telefon)<input name="tel" inputmode="tel" value="${esc(st.form?.tel ?? '')}" placeholder="0 5__ ___ __ __" autocomplete="off"></label>
        ${st.err ? `<small class="wf-err">⚠ ${st.err}</small>` : ''}
        <p><button type="button" class="ed-btn ghost" data-act="cancel">Vazgeç</button><button class="ed-btn">Kilitle</button></p></form>` : '';
    const lock = st.lock ? `<div class="ed-ok">🔒 Telefon kilitlendi. Kilit ekranında: “${esc(st.lock.msg)}” · 📞 ${esc(st.lock.tel)}</div>` : '';
    const ring = st.ring ? '<div class="ed-ok">🔔 Telefon <b>5 dakika</b> boyunca tam sesle çalıyor (sessize alınmış olsa bile). <button type="button" class="ed-btn small ghost" data-act="ringOff">Durdur</button></div>' : '';
    return page('Cihazımı Bul', `${head}<div class="cb-body">
      <div class="cb-side"><div class="cb-dev"><div class="cb-dev-top"><span>📱</span><div><b>Telefonum</b><small>Android · Son görülme: 12 dk önce</small></div></div>
        <div class="cb-dev-meta"><span>🔋 Pil: %38</span><span>📶 Mobil veri (4.5G)</span></div></div>
        <button type="button" class="cb-btn" data-act="ring">🔔 Çaldır<small>Yakındaysa sesinden bulun</small></button>
        <button type="button" class="cb-btn" data-act="lockAsk">🔒 Kilitle<small>Ekrana mesaj ve numara yazın</small></button>
        <button type="button" class="cb-btn cb-del" data-act="wipeAsk">🗑 Cihazı sil<small>Geri alınamaz</small></button></div>
      <div class="cb-main">${ring}${lock}${ask}
        <div class="cb-map cb-map-real">${MAP_SVG}
          <div class="cb-pin">📍<small>Telefonum · yaklaşık 20 m</small></div>
          <div class="cb-zoom"><span>＋</span><span>−</span></div>
        </div>
        <p class="ed-small">Konum yaklaşıktır (±20 m). Telefon kapalıysa ya da konumu kapalıysa son görüldüğü yer gösterilir.</p></div></div>`);
  },
  act(a, v, ctx) {
    const st = ctx.state;
    st.err = '';
    if (a === 'login') { st.in = true; ctx.emit('cb-login'); ctx.refresh(); return; }
    if (a === 'ring') { st.ring = true; st.ask = ''; ctx.emit('cb-ring', { on: true }); ctx.refresh(); return; }
    if (a === 'ringOff') { st.ring = false; ctx.emit('cb-ring', { on: false }); ctx.refresh(); return; }
    if (a === 'lockAsk') { st.ask = 'lock'; ctx.refresh(); return; }
    if (a === 'cancel') { st.ask = ''; st.form = null; ctx.refresh(); return; }
    if (a === 'lock') {
      st.form = { msg: v.msg, tel: v.tel };
      if (digits(v.tel).length < 10) { st.err = 'Bulan kişinin sizi arayabileceği bir numara yazın (başka bir telefon: eşiniz, çocuğunuz, ev telefonu).'; ctx.emit('cb-lock-error'); ctx.refresh(); return; }
      st.lock = { msg: v.msg || 'Bu telefon kayıp.', tel: v.tel };
      st.ask = '';
      ctx.emit('cb-lock', { tel: v.tel, msg: v.msg });
      ctx.refresh();
      return;
    }
    if (a === 'wipeAsk') { st.ask = 'wipe'; ctx.emit('cb-wipe-ask'); ctx.refresh(); return; }
    if (a === 'wipeNo') { st.ask = ''; ctx.emit('cb-wipe-cancel'); ctx.refresh(); return; }
    if (a === 'reset') { st.wiped = false; st.lock = null; ctx.refresh(); return; }
    if (a === 'wipeYes') { st.ask = ''; st.wiped = true; st.ring = false; ctx.emit('cb-wipe'); ctx.refresh(); }
  },
};

export const BUL_SITES = { [BUL_HOST]: BUL };
