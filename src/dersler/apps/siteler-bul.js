// 15. hafta “Telefonum kayboldu” dersinin alıştırma sitesi (uydurma): Cihazımı Bul.
// Gerçeği Android'de android.com/find, iPhone'da icloud.com/find. Hesapla girilir; haritada telefonun son yeri,
// Çaldır, Kilitle (kilit ekranına mesaj ve ulaşılacak numara), Sil (geri alınamaz uyarısı, Vazgeç).
// Olaylar: cb-login, cb-ring {on}, cb-lock {tel, msg}, cb-lock-error, cb-wipe-ask, cb-wipe-cancel, cb-wipe.
import { esc } from './util.js';

export const BUL_HOST = 'www.cihazimi-bul.com';
export const BUL_HESAP = 'ogrenci@ornek.com';
const page = (title, html) => ({ title, html: `<div class="wp cb">${html}</div>` });
const digits = (s) => String(s || '').replace(/\D/g, '');

const cbIcon = (d, sz = 18) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

const CB_LOGO_SVG = `<svg width="32" height="32" viewBox="0 0 36 36" aria-hidden="true">
  <circle cx="18" cy="18" r="16" fill="#e8f0fe"/>
  <circle cx="18" cy="18" r="11" fill="none" stroke="#1a73e8" stroke-width="1.6" stroke-dasharray="3 3" opacity=".6"/>
  <path d="M18 8c-4.4 0-8 3.5-8 7.9 0 5.6 8 12.6 8 12.6s8-7 8-12.6C26 11.5 22.4 8 18 8z" fill="#34a853"/>
  <circle cx="18" cy="15.8" r="3.2" fill="#ffffff"/>
</svg>`;

const CB_PHONE_SVG = `<svg class="cb-phone-svg" width="40" height="58" viewBox="0 0 40 58" aria-hidden="true">
  <rect x="4" y="2" width="32" height="54" rx="6" fill="#1e293b"/>
  <rect x="7" y="6" width="26" height="44" rx="3.5" fill="#e8f0fe"/>
  <circle cx="20" cy="4.2" r="1" fill="#475569"/>
  <circle cx="20" cy="24" r="7" fill="#34a853" opacity=".2"/>
  <path d="M20 18c-2.6 0-4.6 2-4.6 4.5 0 3.2 4.6 7.5 4.6 7.5s4.6-4.3 4.6-7.5C24.6 20 22.6 18 20 18z" fill="#34a853"/>
  <circle cx="20" cy="22.5" r="1.8" fill="#ffffff"/>
  <rect x="11" y="34" width="18" height="3" rx="1.5" fill="#94a3b8"/>
  <rect x="14" y="40" width="12" height="2.5" rx="1.25" fill="#cbd5e1"/>
  <rect x="15" y="52.5" width="10" height="1.5" rx=".75" fill="#475569"/>
</svg>`;

const MAP_SVG = `<svg class="cb-svgmap" viewBox="0 0 640 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect width="640" height="340" fill="#eef2ed"/>
  <!-- Nehir -->
  <path d="M510 0 C495 90, 565 145, 550 220 C538 275, 595 310, 625 340 L640 340 L640 0 Z" fill="#cde5f7"/>
  <path d="M510 0 C495 90, 565 145, 550 220 C538 275, 595 310, 625 340" fill="none" stroke="#b5d6f0" stroke-width="2"/>
  <!-- Park -->
  <rect x="372" y="16" width="132" height="106" rx="14" fill="#cce7c4"/>
  <circle cx="408" cy="54" r="15" fill="#a8d49c"/>
  <circle cx="472" cy="48" r="11" fill="#9fd092"/>
  <circle cx="458" cy="92" r="18" fill="#a8d49c"/>
  <!-- Binalar -->
  <g fill="#dfe4ea" stroke="#cfd7df" stroke-width="1">
    <rect x="24" y="28" width="84" height="58" rx="4"/>
    <rect x="126" y="24" width="96" height="62" rx="4"/>
    <rect x="262" y="22" width="92" height="66" rx="4"/>
    <rect x="30" y="146" width="92" height="64" rx="4"/>
    <rect x="144" y="148" width="82" height="60" rx="4"/>
    <rect x="262" y="148" width="112" height="62" rx="4"/>
    <rect x="36" y="246" width="102" height="62" rx="4"/>
    <rect x="162" y="246" width="64" height="58" rx="4"/>
    <rect x="262" y="244" width="116" height="64" rx="4"/>
    <rect x="404" y="206" width="114" height="68" rx="4"/>
  </g>
  <!-- Yollar -->
  <path d="M0 118 H535" stroke="#ffffff" stroke-width="22"/>
  <path d="M0 118 H535" stroke="#f8db7a" stroke-width="11"/>
  <path d="M242 0 V340" stroke="#ffffff" stroke-width="18"/>
  <path d="M242 0 V340" stroke="#f8db7a" stroke-width="8"/>
  <path d="M390 118 V340" stroke="#ffffff" stroke-width="12"/>
  <path d="M0 228 H545" stroke="#ffffff" stroke-width="13"/>
  <path d="M132 0 V340" stroke="#ffffff" stroke-width="10"/>
  <path d="M0 228 H545" stroke="#eef1f4" stroke-width="1" stroke-dasharray="6 6"/>
  <circle cx="242" cy="118" r="14" fill="#ffffff" stroke="#e2c86a" stroke-width="3"/>
  <circle cx="242" cy="118" r="5" fill="#d9e5d2"/>
  <!-- Konum doğruluk çemberi -->
  <circle cx="318" cy="176" r="52" fill="#1a73e820" stroke="#1a73e866" stroke-width="1.5"/>
  <circle cx="318" cy="176" r="24" fill="#1a73e81f"/>
  <!-- Etiketler -->
  <text x="42" y="61" font-size="10.5" fill="#4b5563" font-family="sans-serif" font-weight="600">Çarşı Market</text>
  <text x="148" y="60" font-size="10" fill="#4b5563" font-family="sans-serif" font-weight="600">Eczane</text>
  <text x="278" y="60" font-size="10" fill="#4b5563" font-family="sans-serif" font-weight="600">Belediye</text>
  <text x="386" y="75" font-size="11.5" fill="#2d6a36" font-family="sans-serif" font-weight="700">Cumhuriyet Parkı</text>
  <text x="18" y="114" font-size="9.5" fill="#6b5b2a" font-family="sans-serif" font-weight="700">Atatürk Caddesi</text>
  <text x="252" y="294" font-size="9.5" fill="#6b5b2a" font-family="sans-serif" font-weight="700">Lale Sk.</text>
  <text x="422" y="244" font-size="10.5" fill="#4b5563" font-family="sans-serif" font-weight="600">Kültür Merkezi</text>
  <text x="530" y="148" font-size="10" fill="#2b6cb0" font-family="sans-serif" font-weight="600">Dere</text>
</svg>`;

const BUL = {
  name: 'Cihazımı Bul', secure: true,
  render(path, q, ctx) {
    const st = ctx.state;
    const user = ctx.desk.settings.user || 'Öğrenci';
    const head = `<header class="cb-head">
      <div class="cb-brand">${CB_LOGO_SVG}<div><b>Cihazımı Bul</b><small>Google Hesap Güvenliği</small></div></div>
      ${st.in ? `<div class="cb-user"><i>${esc((user || 'Ö')[0])}</i><span>${esc(BUL_HESAP)}</span></div>` : `<span class="cb-safe">${cbIcon('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', 14)} Güvenli oturum</span>`}
    </header>`;
    if (!st.in) {
      return page('Cihazımı Bul', `${head}<div class="cb-login-wrap"><div class="cb-login">
        <div class="cb-lic">${CB_LOGO_SVG}</div>
        <h1>Hesabınızla giriş yapın</h1>
        <p>Kaybolan telefonda hangi hesap açıksa (Android’de Gmail hesabı) onunla giriş yaparak cihazınızın son konumunu görebilirsiniz.</p>
        <button type="button" class="cb-acc" data-act="login"><b>${esc((user || 'Ö')[0])}</b><span><b>${esc(user)}</b><small>${esc(BUL_HESAP)}</small></span><i>${cbIcon('<path d="M5 12h14M13 6l6 6-6 6"/>', 18)}</i></button>
        <p class="ed-small">Kayıtlı tarayıcı hesabı seçildiğinde şifre yeniden sorulmaz.</p>
        <div class="cb-trust"><span>${cbIcon('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', 14)} Uçtan uca koruma</span><span>${cbIcon('<circle cx="12" cy="12" r="9"/><path d="M12 8v4l2.5 1.5"/>', 14)} Son konum kaydı</span></div>
      </div></div>`);
    }
    if (st.wiped) {
      return page('Cihazımı Bul', `${head}<div class="cb-body"><div class="cb-wiped-box"><div class="ed-bad">${cbIcon('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>', 18)} Telefonun içi silindi. Artık yeri de görünmüyor, çaldırılamıyor.</div><p><button type="button" class="ed-btn small ghost" data-act="reset">↻ Alıştırmayı baştan alın</button></p></div></div>`);
    }
    const ask = st.ask === 'wipe' ? `<div class="cb-panel cb-warn"><b>${cbIcon('<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>', 17)} Telefonun içindeki her şey silinsin mi?</b>
        <p>Fotoğraflar, mesajlar, uygulamalar silinir. <b>Geri alınamaz.</b> Silindikten sonra telefonun <b>yeri de görünmez</b>.</p>
        <p class="cb-pacts"><button type="button" class="ed-btn ghost" data-act="wipeNo">Vazgeç</button><button type="button" class="ed-btn cb-red" data-act="wipeYes">Sil</button></p></div>`
      : st.ask === 'lock' ? `<form class="cb-panel ed-form" data-act="lock"><b>${cbIcon('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', 16)} Telefonu kilitle</b>
        <label>Kilit ekranında görünecek mesaj<input name="msg" value="${esc(st.form?.msg ?? 'Bu telefon kayıp. Lütfen sahibine ulaşın.')}" autocomplete="off"></label>
        <label>Bulan kişinin arayacağı numara (başka bir telefon)<input name="tel" inputmode="tel" value="${esc(st.form?.tel ?? '')}" placeholder="0 5__ ___ __ __" autocomplete="off"></label>
        ${st.err ? `<small class="wf-err">${cbIcon('<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>', 14)} ${st.err}</small>` : ''}
        <p class="cb-pacts"><button type="button" class="ed-btn ghost" data-act="cancel">Vazgeç</button><button class="ed-btn">Kilitle</button></p></form>` : '';
    const lock = st.lock ? `<div class="ed-ok">${cbIcon('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', 16)} Telefon kilitlendi. Kilit ekranında: “${esc(st.lock.msg)}” · ${esc(st.lock.tel)}</div>` : '';
    const ring = st.ring ? `<div class="ed-ok cb-ringbar">${cbIcon('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"/>', 16)}<span>Telefon <b>5 dakika</b> boyunca tam sesle çalıyor (sessize alınmış olsa bile).</span><button type="button" class="ed-btn small ghost" data-act="ringOff">Durdur</button></div>` : '';
    return page('Cihazımı Bul', `${head}<div class="cb-body">
      <div class="cb-side">
        <div class="cb-dev">
          <div class="cb-dev-top">${CB_PHONE_SVG}<div><b>Telefonum</b><small>Android · Son görülme: 12 dk önce</small><span class="cb-status-pill">● Çevrimiçi</span></div></div>
          <div class="cb-dev-meta">
            <span>${cbIcon('<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 10v4"/><rect x="4" y="9" width="6" height="6" rx="1" fill="#d97706" stroke="none"/>', 16)} Pil: %38</span>
            <span>${cbIcon('<path d="M5 18h2M10 14h2M15 10h2M20 6h1"/>', 16)} Mobil veri (4.5G)</span>
          </div>
        </div>
        <button type="button" class="cb-btn" data-act="ring"><span class="cb-bic blue">${cbIcon('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"/>', 18)}</span><span class="cb-btxt"><b>Çaldır</b><small>Yakındaysa sesinden bulun</small></span></button>
        <button type="button" class="cb-btn" data-act="lockAsk"><span class="cb-bic teal">${cbIcon('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', 18)}</span><span class="cb-btxt"><b>Kilitle</b><small>Ekrana mesaj ve numara yazın</small></span></button>
        <button type="button" class="cb-btn cb-del" data-act="wipeAsk"><span class="cb-bic red">${cbIcon('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>', 18)}</span><span class="cb-btxt"><b>Cihazı sil</b><small>Geri alınamaz</small></span></button>
      </div>
      <div class="cb-main">${ring}${lock}${ask}
        <div class="cb-map cb-map-real">${MAP_SVG}
          <div class="cb-map-badge">${cbIcon('<circle cx="12" cy="12" r="9"/><path d="M12 8v4l2.5 1.5"/>', 13)} Son konum · 12 dk önce</div>
          <div class="cb-pin"><span class="cb-pin-ring"></span><span class="cb-pin-dot">${cbIcon('<path d="M12 21s7-4.5 7-11a7 7 0 0 0-14 0c0 6.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>', 20)}</span><small>Telefonum · ±20 m</small></div>
          <div class="cb-map-ctrls">
            <div class="cb-mbtn" title="Konumu ortala">${cbIcon('<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>', 16)}</div>
            <div class="cb-zoom"><span>＋</span><span>−</span></div>
          </div>
          <div class="cb-scale"><span></span><small>100 m</small></div>
        </div>
        <p class="ed-small">Konum yaklaşıktır (±20 m). Telefon kapalıysa ya da konumu kapalıysa son görüldüğü yer gösterilir.</p>
      </div></div>`);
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
