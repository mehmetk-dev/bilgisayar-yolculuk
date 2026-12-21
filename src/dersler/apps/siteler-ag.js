// 8. hafta ek sitesi (uydurma): internet hız testi. İndirme / yükleme hızı (Mbps) ve gecikme (ping) ölçülür;
// sonuçların ne anlama geldiği sade bir dille yazılır.
// Modem yönetim sayfası (192.168.1.1): giriş (etiketteki yönetim şifresi), Durum, Kablosuz (Wi-Fi adı ve şifresi), ileri ayarlar.
// Wi-Fi şifresi yalnızca bu sitenin kendi içinde değişir; Ayarlar'daki gerçek Wi-Fi ağına dokunmaz.
import { HOTSPOT } from './modem.js';
import { esc } from './util.js';
import { strength } from '../lessons/scenes.js';

export const HIZ_HOST = 'www.hiztesti.com.tr';
const fmt = (n) => n.toLocaleString('tr-TR', { maximumFractionDigits: 1 });

const HIZ_LOGO_SVG = `<svg class="ht-logo-svg" viewBox="0 0 36 36" width="30" height="30" aria-hidden="true">
  <defs>
    <linearGradient id="htLogoGrad" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stop-color="#06b6d4"/>
      <stop offset="100%" stop-color="#22d3ee"/>
    </linearGradient>
  </defs>
  <circle cx="18" cy="18" r="16" fill="#0f172a" stroke="url(#htLogoGrad)" stroke-width="2.5"/>
  <path d="M9.5 23.5 A10 10 0 1 1 26.5 23.5" fill="none" stroke="#334155" stroke-width="2.8" stroke-linecap="round"/>
  <path d="M9.5 23.5 A10 10 0 0 1 24.5 11.2" fill="none" stroke="url(#htLogoGrad)" stroke-width="2.8" stroke-linecap="round"/>
  <line x1="18" y1="18.5" x2="23.5" y2="12" stroke="#f8fafc" stroke-width="2.2" stroke-linecap="round"/>
  <circle cx="18" cy="18.5" r="2.2" fill="#22d3ee"/>
</svg>`;

const gaugeSvg = (val = 0, max = 100, label = 'Mbps') => {
  const pct = Math.max(0, Math.min(1, val / max));
  const dash = 251.2;
  const off = dash * (1 - pct);
  const ticks = [0, 20, 40, 60, 80, 100].map((v) => {
    const a = Math.PI - (v / 100) * Math.PI;
    const x1 = 100 + Math.cos(a) * 63;
    const y1 = 105 - Math.sin(a) * 63;
    const x2 = 100 + Math.cos(a) * 57;
    const y2 = 105 - Math.sin(a) * 57;
    const tx = 100 + Math.cos(a) * 48;
    const ty = 105 - Math.sin(a) * 48;
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#475569" stroke-width="1.6" stroke-linecap="round"/>
      <text x="${tx.toFixed(1)}" y="${(ty + 3).toFixed(1)}" text-anchor="middle" fill="#64748b" font-size="8.5" font-weight="600">${v}</text>`;
  }).join('');
  return `<svg class="ht-svg" viewBox="0 0 200 124" aria-hidden="true">
    <defs>
      <linearGradient id="htArcGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#06b6d4"/>
        <stop offset="55%" stop-color="#22d3ee"/>
        <stop offset="100%" stop-color="#38bdf8"/>
      </linearGradient>
    </defs>
    <path d="M 20 105 A 80 80 0 0 1 180 105" fill="none" stroke="#1b263b" stroke-width="14" stroke-linecap="round"/>
    <path d="M 28 105 A 72 72 0 0 1 172 105" fill="none" stroke="#0f172a" stroke-width="1.5" stroke-dasharray="2 5" opacity=".7"/>
    ${ticks}
    <path class="ht-arc" d="M 20 105 A 80 80 0 0 1 180 105" fill="none" stroke="url(#htArcGrad)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${dash}" stroke-dashoffset="${off.toFixed(1)}"/>
    <text x="100" y="84" text-anchor="middle" fill="#f8fafc" font-size="30" font-weight="800" class="ht-num">${fmt(val)}</text>
    <text x="100" y="106" text-anchor="middle" fill="#67e8f9" font-size="11" font-weight="700" letter-spacing="0.06em">${label}</text>
  </svg>`;
};

const htIcon = (d, col = 'currentColor') => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

const HIZ = {
  name: 'Hız Testi', secure: true,
  render(path, q, ctx) {
    const r = ctx.state.result;
    const phone = ctx.desk.settings?.network === HOTSPOT.name;
    const isp = phone ? 'Mobil Operatör 4.5G' : 'Örnek Fiber Telekom';
    const ipAddr = phone ? '176.88.214.63' : '88.241.104.19';
    const infoCards = `<div class="ht-cards">
      <div class="ht-card"><span class="ht-cic">${htIcon('<path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z"/><path d="M2 12h20"/><path d="M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z"/>', '#22d3ee')}</span><div><small>ISS / Sağlayıcı</small><b>${isp}</b></div></div>
      <div class="ht-card"><span class="ht-cic">${htIcon('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>', '#a78bfa')}</span><div><small>Genel IP Adresi</small><b>${ipAddr}</b></div></div>
      <div class="ht-card"><span class="ht-cic">${htIcon('<path d="M12 21s7-4.5 7-11a7 7 0 0 0-14 0c0 6.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>', '#34d399')}</span><div><small>Ölçüm Sunucusu</small><b>İstanbul, TR · 4 ms</b></div></div>
    </div>`;
    const res = r ? `<div class="ht-res-head">
        <span class="ht-badge-ok">Ölçüm tamamlandı</span>
        <span class="ht-via">Bağlantı: <b>${r.phone ? esc(HOTSPOT.name) + ' (mobil veri)' : 'EvAğı (ev interneti)'}</b> · Sunucu: <b>İstanbul</b></span>
      </div>
      <div class="ht-meter">${gaugeSvg(r.down, 100, 'Mbps İndirme')}</div>
      <div class="ht-res">
        <div class="ht-rcard ping"><small>${htIcon('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#f59e0b')} Ping (Gecikme)</small><b>${r.ping}</b><span>ms</span></div>
        <div class="ht-rcard down"><small>${htIcon('<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8.5 12.5 12 16l3.5-3.5"/>', '#22d3ee')} İndirme</small><b>${fmt(r.down)}</b><span>Mbps</span></div>
        <div class="ht-rcard up"><small>${htIcon('<circle cx="12" cy="12" r="9"/><path d="M12 16V8M8.5 11.5 12 8l3.5 3.5"/>', '#a78bfa')} Yükleme</small><b>${fmt(r.up)}</b><span>Mbps</span></div>
      </div>
      ${infoCards}
      <div class="ht-exp"><b>Ne demek?</b><ul><li><b>İndirme</b>: internetten size gelen hız. Görüntülü görüşme için 3 Mbps, film için 5 Mbps, çok net (4K) film için 25 Mbps yeter.</li>
        <li><b>Yükleme</b>: sizden internete giden hız (fotoğraf gönderme, görüntülü görüşmede kameranız).</li><li><b>Ping</b>: tepki süresi. Küçük olması iyidir; 100 ms'nin altı rahattır.</li></ul></div>
      <p class="ht-retry"><button type="button" class="ht-go small" data-act="start">${htIcon('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>', '#e0f2fe')} Yeniden ölç</button></p>` : '';
    return { title: 'Hız Testi', html: `<div class="wp ht ht-dark">
      <header class="ht-head">
        <div class="ht-brand">${HIZ_LOGO_SVG}<span class="ht-btxt"><b>HIZTESTİ</b><small>.com.tr · Speedtest</small></span></div>
        <nav class="ht-nav"><span class="ht-pill">${htIcon('<path d="M5 12.55a11 11 0 0 1 14 0M8.5 16a6 6 0 0 1 7 0M12 20h.01"/>', '#22d3ee')} Çoklu Bağlantı</span><span class="ht-srv">İstanbul · ${isp}</span></nav>
      </header>
      <div class="ht-main">${r ? res : `<div class="ht-idle">
        <div class="ht-go-ring"><button type="button" class="ht-go" data-act="start"><span>BAŞLAT</span></button></div>
        <p class="ht-note">Ölçüm sırasında başka bir dosya indirmeyin veya video izlemeyin.</p>
        ${infoCards}
        <div class="ht-meta-bar"><span>${htIcon('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#f59e0b')} Ping</span><span>${htIcon('<path d="M12 5v14M7 14l5 5 5-5"/>', '#22d3ee')} İndirme (Mbps)</span><span>${htIcon('<path d="M12 19V5M7 10l5-5 5 5"/>', '#a78bfa')} Yükleme (Mbps)</span></div>
      </div>`}</div>
      <footer class="ht-foot"><span>HızTesti İnternet Ölçüm Servisi · İstanbul TR</span><span>IPv4 · Türkiye Sunucuları</span></footer>
    </div>` };
  },
  act(a, v, ctx, el) {
    if (a !== 'start' || ctx.state.running) return;
    ctx.state.running = true;
    const phone = ctx.desk.settings?.network === HOTSPOT.name;
    const r = phone ? { down: 18.4, up: 6.2, ping: 41, phone } : { down: 48.7, up: 9.8, ping: 18, phone };
    const main = el.closest('.ht').querySelector('.ht-main');
    main.innerHTML = `<div class="ht-gauge">${gaugeSvg(0, 100, 'Mbps')}<small class="ht-what">İndirme ölçülüyor…</small></div>
      <div class="ht-live-meta"><span>Bağlanılan sunucu: <b>İstanbul, TR</b></span><span>Mod: <b>Çoklu akış</b></span></div>`;
    const num = main.querySelector('.ht-num'), arc = main.querySelector('.ht-arc'), what = main.querySelector('.ht-what');
    const t0 = Date.now();
    const id = setInterval(() => {
      const t = (Date.now() - t0) / 1000;
      if (!num.isConnected) { clearInterval(id); ctx.state.running = false; return; }
      let cur = 0;
      if (t < 2.4) cur = r.down * Math.min(1, t / 1.6) * (0.92 + Math.random() * 0.12);
      else if (t < 4) { what.textContent = 'Yükleme ölçülüyor…'; cur = r.up * (0.9 + Math.random() * 0.15); }
      else {
        clearInterval(id);
        ctx.state.running = false;
        ctx.state.result = r;
        ctx.refresh();
        ctx.emit('speed-test', { down: r.down, up: r.up, ping: r.ping, phone });
        return;
      }
      num.textContent = fmt(cur);
      if (arc) arc.setAttribute('stroke-dashoffset', (251.2 * (1 - Math.min(1, cur / 100))).toFixed(1));
    }, 120);
  },
};

// ---- Modem yönetim sayfası ----
export const MODEM_HOST = '192.168.1.1';
// Modemin altındaki etiket. Wi-Fi bilgileri Ayarlar'daki “EvAğı” ağıyla aynıdır.
export const MODEM_ETIKET = { ssid: 'EvAğı', wifi: 'evagi2024', user: 'admin', pass: 'Kp7mR4xZ' };
export const MODEM_CIHAZLAR = [['phone', 'phone', 'Telefon'], ['tv', 'tv', 'Televizyon'], ['tablet', 'tablet', 'Torunun tableti']];

const mdmSvg = (d, sz = 16) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const MDM_LOGO_SVG = `<svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
  <rect x="2" y="2" width="32" height="32" rx="8" fill="#0ea5e9"/>
  <path d="M9 22h18a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2z" fill="#ffffff"/>
  <path d="M12 22v-6M24 22v-6" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M13 12.5a7 7 0 0 1 10 0M15.8 15.2a3.5 3.5 0 0 1 4.4 0" stroke="#e0f2fe" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <circle cx="12" cy="25" r="1.3" fill="#16a34a"/>
  <circle cx="16.5" cy="25" r="1.3" fill="#16a34a"/>
  <circle cx="21" cy="25" r="1.3" fill="#0ea5e9"/>
</svg>`;
const DEV_ICON = {
  pc: mdmSvg('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'),
  phone: mdmSvg('<rect x="7" y="2" width="10" height="20" rx="2"/><circle cx="12" cy="18" r=".8"/>'),
  tv: mdmSvg('<rect x="2" y="5" width="20" height="13" rx="2"/><path d="M8 21h8"/>'),
  tablet: mdmSvg('<rect x="5" y="2.5" width="14" height="19" rx="2"/><circle cx="12" cy="18" r=".8"/>'),
};
const MENU = [
  ['/durum', mdmSvg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>'), 'Durum'],
  ['/kablosuz', mdmSvg('<path d="M5 12.55a11 11 0 0 1 14 0M8.5 16a6 6 0 0 1 7 0M12 20h.01"/>'), 'Kablosuz (Wi-Fi)'],
  ['/ileri', mdmSvg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01A1.65 1.65 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'), 'İleri Ayarlar'],
];

const mpage = (title, html) => ({ title, html: `<div class="wp mdm">${html}</div>` });
const ledStrip = (wifiWarn = false) => `<div class="mdm-leds" aria-label="Modem ışıkları">
  <span class="mdm-led on"><i></i>Güç</span>
  <span class="mdm-led on"><i></i>DSL</span>
  <span class="mdm-led on"><i></i>İnternet</span>
  <span class="mdm-led ${wifiWarn ? 'blink' : 'on'}"><i></i>2.4G</span>
  <span class="mdm-led ${wifiWarn ? 'blink' : 'on'}"><i></i>5G</span>
</div>`;
const mhead = (wifiWarn = false) => `<header class="mdm-head">
  <div class="mdm-brand">${MDM_LOGO_SVG}<div><b>FiberGate AC1200</b><small>Çift Bant Gigabit VDSL2 Modem · 192.168.1.1</small></div></div>
  ${ledStrip(wifiWarn)}
  <span class="mdm-fw">v2.4.18 · LAN</span>
</header>`;
const merr = (st, k) => (st.err?.[k] ? `<small class="wf-err">${mdmSvg('<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>', 14)} ${st.err[k]}</small>` : '');
const body = (path, inner, wifiWarn = false) => `${mhead(wifiWarn)}<div class="mdm-shell"><aside class="mdm-side">${MENU.map(([p, ic, l]) => `<a data-href="${MODEM_HOST}${p}" class="${p === path ? 'on' : ''}">${ic}<span>${l}</span></a>`).join('')}<button type="button" class="mdm-out" data-act="logout">${mdmSvg('<path d="M12 2v10"/><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/>', 15)}<span>Oturumu Kapat</span></button></aside><main class="mdm-main">${inner}</main></div>`;

const topologySvg = (onlineCount, totalCount) => `<div class="mdm-topo">
  <div class="mdm-tnode">
    <div class="mdm-tic net">${mdmSvg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z"/>', 22)}</div>
    <b>İnternet (WAN)</b>
    <small class="mdm-ok">● Çevrimiçi</small>
  </div>
  <div class="mdm-tline"><span class="mdm-trate">50 / 10 Mbps</span><i></i></div>
  <div class="mdm-tnode center">
    <div class="mdm-tic box">${mdmSvg('<rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 13V8M17 13V8M9 16.5h.01M12.5 16.5h.01M16 16.5h.01"/>', 22)}</div>
    <b>FiberGate AC1200</b>
    <small>192.168.1.1</small>
  </div>
  <div class="mdm-tline"><span class="mdm-trate">LAN + Wi-Fi</span><i></i></div>
  <div class="mdm-tnode">
    <div class="mdm-tic devs">${mdmSvg('<rect x="2" y="4" width="14" height="10" rx="2"/><rect x="17" y="9" width="5" height="11" rx="1"/><path d="M6 18h6"/>', 22)}<em class="mdm-tcnt">${onlineCount}/${totalCount}</em></div>
    <b>Ev Cihazları</b>
    <small>${onlineCount} aktif bağlantı</small>
  </div>
</div>`;

const MODEM = {
  name: 'Modem Yönetimi', secure: false,
  render(path, q, ctx) {
    const st = ctx.state;
    st.ssid ||= MODEM_ETIKET.ssid;
    st.wpa ||= MODEM_ETIKET.wifi;
    st.dev ||= {};
    const seen = (page) => setTimeout(() => ctx.emit('router-page', { page }), 0);
    if (!st.in) {
      return mpage('Modem Yönetimi: Giriş', `${mhead(false)}<div class="mdm-login-wrap"><form class="ed-login mdm-login" data-act="login">
        <div class="mdm-lic">${MDM_LOGO_SVG}</div>
        <h1>Yönetim Girişi</h1>
        <p class="mut">Kullanıcı adı ve yönetim şifresi modemin altındaki etikette yazar. (Bu, Wi-Fi şifresi değildir.)</p>
        ${st.err?.top ? `<div class="wf-errtop">${mdmSvg('<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>', 15)} ${st.err.top}</div>` : ''}
        <label>Kullanıcı adı<input name="user" autocomplete="off" spellcheck="false" placeholder="admin"></label>
        <label>Yönetim şifresi<input name="pw" type="password" autocomplete="off" placeholder="••••••••"></label>
        <button class="ed-btn mdm-btn">Giriş Yap</button>
        <div class="mdm-lfoot"><span>Yerel ağ erişimi</span><span>WPA2 / AES Korumalı</span></div></form></div>`);
    }
    if (path === '/kablosuz') {
      seen('kablosuz');
      const f = st.form || {};
      return mpage('Kablosuz ayarları', body('/kablosuz', `<div class="mdm-ph"><h1>Kablosuz (Wi-Fi) Ayarları</h1><div class="mdm-bands"><span class="mdm-band b24">2.4 GHz · Aktif</span><span class="mdm-band b5">5 GHz · Aktif</span></div></div>
        <p class="mdm-sub">2.4 GHz &amp; 5 GHz birleşik kablosuz ağ adı ve güvenlik anahtarını buradan değiştirebilirsiniz.</p>
        <form class="ed-login mdm-form" data-act="savewifi">
        <label>Wi-Fi adı (SSID)<input name="ssid" autocomplete="off" spellcheck="false" value="${esc(f.ssid ?? st.ssid)}"></label>${merr(st, 'ssid')}
        <small class="ed-small">Evdeki ağınızın adı. Adınızı ya da adresinizi yazmayın.</small>
        <label>Wi-Fi şifresi (WPA anahtarı)<input name="wpa" autocomplete="off" spellcheck="false" value="${esc(f.wpa ?? st.wpa)}"></label>${merr(st, 'wpa')}
        <small class="ed-small">Modem en az 8 karakter ister; siz 12 ve üzerini tercih edin. Doğum yılı, 1234 gibi tahmin edilebilir şeyler olmasın.</small>
        <label>Güvenlik protokolü<select name="enc" disabled><option>WPA2-PSK / AES (önerilen)</option></select></label>
        <p><button class="ed-btn mdm-btn">Ayarları Kaydet</button></p></form>`));
    }
    if (path === '/kaydedildi') {
      const left = MODEM_CIHAZLAR.filter(([id]) => st.dev[id] !== 'ok').length;
      return mpage('Kaydedildi', body('/kablosuz', `<div class="mdm-ph"><h1>Ayarlar Kaydedildi</h1><div class="mdm-bands"><span class="mdm-band b24">2.4 GHz · Yeniden başlatıldı</span><span class="mdm-band b5">5 GHz · Yeniden başlatıldı</span></div></div>
        <div class="ed-note">Kablosuz ağ yeniden başlıyor. <b>Kablosuz bağlıysanız bağlantınız koptu; bu normaldir.</b> Eski şifreyle bağlı bütün cihazlar da koptu. Her birine <b>yeni şifreyi</b> yazmanız gerekir.</div>
        <p class="mdm-newssid">Yeni Wi-Fi adı: <b>${esc(st.ssid)}</b></p>
        <table class="mdm-tbl"><tr><th>Cihaz</th><th>Bağlantı Türü</th><th>Bağlantı Durumu</th><th></th></tr>${MODEM_CIHAZLAR.map(([id, icKey, ad]) => `<tr><td class="mdm-dcell">${DEV_ICON[icKey]}<span>${ad}</span></td>
          <td><span class="mdm-band b24">${id === 'tv' ? '5 GHz' : '2.4 GHz'}</span></td>
          <td>${st.dev[id] === 'ok' ? '<b class="mdm-ok">● Yeni şifreyle bağlandı</b>' : '<span class="mdm-off">● Bağlantı koptu</span>'}</td>
          <td style="text-align:right">${st.dev[id] === 'ok' ? '' : `<button type="button" class="ed-btn small mdm-btn" data-act="dev" data-id="${id}">Yeni şifreyi girdim</button>`}</td></tr>`).join('')}</table>
        <p class="ed-small">Gerçekte bunu her cihazın kendi ekranında yaparsınız: Wi-Fi listesinden ağınızı seçip yeni şifreyi yazarsınız. Burada her cihaz için “Yeni şifreyi girdim”e basın.</p>
        ${left === 0 ? '<div class="ed-note mdm-allok">Bütün cihazlar yeni şifreyle bağlandı.</div>' : ''}`, left > 0));
    }
    if (path === '/ileri') {
      seen('ileri');
      return mpage('İleri ayarlar', body('/ileri', `<div class="mdm-ph"><h1>İleri Ayarlar</h1></div>
        <div class="wf-errtop">${mdmSvg('<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>', 15)} Bu bölüm uzmanlar içindir. Ne işe yaradığını bilmediğiniz hiçbir ayara dokunmayın; internetiniz kesilebilir.</div>
        <div class="mdm-adv-grid">
          <div><span class="mdm-aic">${mdmSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', 18)}</span><b>Güvenlik Duvarı</b><small>Etkin · Dışarıdan gelen bağlantıları süzer</small></div>
          <div><span class="mdm-aic">${mdmSvg('<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>', 18)}</span><b>Port Yönlendirme</b><small>0 kural · Kamera ve uzaktan erişim için</small></div>
          <div><span class="mdm-aic">${mdmSvg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z"/>', 18)}</span><b>DNS ve WAN Ayarları</b><small>Otomatik (ISS tarafından atanır)</small></div>
          <div><span class="mdm-aic">${mdmSvg('<path d="M12 19V5M5 12l7-7 7 7"/>', 18)}</span><b>Yazılım Güncelleme</b><small>Sürüm v2.4.18 (Güncel)</small></div>
        </div>
        <p><button type="button" class="ed-btn ghost small" data-act="factory">Fabrika ayarlarına dön</button></p>
        ${st.factory ? '<div class="ed-note">Bu alıştırmada hiçbir şey olmaz. Gerçek modemde bu düğme <b>bütün ayarları siler</b>: Wi-Fi adı ve şifresi eski haline döner, internet bağlantı bilgileri de gidebilir ve internet kesilir. Bunu kendi başınıza yapmayın; internet sağlayıcınızı arayın.</div>' : ''}`));
    }
    seen('durum');
    const onlineDevs = 1 + MODEM_CIHAZLAR.filter(([id]) => !(st.saved && st.dev[id] !== 'ok')).length;
    const devs = MODEM_CIHAZLAR.map(([id, icKey, ad], k) => `<tr><td class="mdm-dcell">${DEV_ICON[icKey]}<span>${ad}</span></td><td><span class="mdm-band ${id === 'tv' ? 'b5' : 'b24'}">${id === 'tv' ? '5 GHz' : '2.4 GHz'}</span></td><td class="mdm-ip">192.168.1.${12 + k}</td><td>${st.saved && st.dev[id] !== 'ok' ? '<span class="mdm-off">● Koptu</span>' : '<b class="mdm-ok">● Bağlı</b>'}</td></tr>`).join('');
    return mpage('Modem durumu', body('/durum', `<div class="mdm-ph"><h1>Ağ Haritası ve Hat Durumu</h1><div class="mdm-bands"><span class="mdm-band b24">2.4 GHz · Kanal 6</span><span class="mdm-band b5">5 GHz · Kanal 36</span></div></div>
      ${topologySvg(onlineDevs, MODEM_CIHAZLAR.length + 1)}
      <div class="mdm-cards">
        <div><small>İnternet (WAN)</small><b class="mdm-ok">● Çevrimiçi</b><span>IP: 88.241.104.19</span></div>
        <div><small>Kablosuz Ağ (SSID)</small><b>${esc(st.ssid)}</b><span>WPA2-PSK / AES · Çift Bant</span></div>
        <div><small>Çalışma Süresi</small><b>14 gün 06 sa</b><span>Hat hızı: 50 / 10 Mbps</span></div>
      </div>
      <h2>Bağlı Cihazlar (${onlineDevs}/${MODEM_CIHAZLAR.length + 1})</h2>
      <table class="mdm-tbl"><tr><th>Cihaz</th><th>Bağlantı</th><th>Yerel IP</th><th>Durum</th></tr>
        <tr><td class="mdm-dcell">${DEV_ICON.pc}<span>Bu bilgisayar</span></td><td><span class="mdm-band blan">LAN 1</span></td><td class="mdm-ip">192.168.1.10</td><td><b class="mdm-ok">● Bağlı (Kablolu)</b></td></tr>${devs}</table>`, st.saved && onlineDevs < MODEM_CIHAZLAR.length + 1));
  },
  act(a, v, ctx, el) {
    const st = ctx.state;
    st.err = {};
    if (a === 'login') {
      st.form = null;
      if (v.user.toLowerCase() === MODEM_ETIKET.user && v.pw === MODEM_ETIKET.pass) { st.in = true; ctx.emit('router-login', {}); ctx.go('/durum'); return; }
      st.err.top = 'Kullanıcı adı ya da şifre yanlış. Modemin altındaki etikette “yönetim şifresi” yazan satıra bakın; Wi-Fi şifresi değildir.';
      ctx.emit('router-login-fail', { wifiPass: v.pw === st.wpa || v.pw === MODEM_ETIKET.wifi });
      ctx.refresh();
      return;
    }
    if (a === 'logout') { st.in = false; st.form = null; ctx.emit('router-logout'); ctx.go('/'); return; }
    if (a === 'factory') { st.factory = true; ctx.emit('router-reset-click'); ctx.refresh(); return; }
    if (a === 'dev') {
      st.dev[el.dataset.id] = 'ok';
      const left = MODEM_CIHAZLAR.filter(([id]) => st.dev[id] !== 'ok').length;
      ctx.emit('router-device', { id: el.dataset.id, left });
      ctx.refresh();
      return;
    }
    if (a === 'savewifi') {
      st.form = v;
      if (!v.ssid) st.err.ssid = 'Wi-Fi adı boş olamaz.';
      if (v.wpa.length < 8) st.err.wpa = 'Çok kısa. En az 8 karakter olmalı. Siz 12 ve üzerini tercih edin.';
      else if (v.wpa === st.wpa) st.err.wpa = 'Bu, şu anki şifrenizle aynı. Yeni bir şifre yazın.';
      else if (strength(v.wpa) < 2) st.err.wpa = 'Tahmin edilmesi kolay: 1234, doğum yılı ya da kolay bir sözcük içeriyor. Birkaç sözcüğü, rakamı ve işareti karıştırın.';
      if (st.err.ssid || st.err.wpa) { ctx.emit('wifi-pass-weak', { why: st.err.wpa ? 'wpa' : 'ssid', len: v.wpa.length }); ctx.refresh(); return; }
      // 8-11 karakter: kabul edilir ama kısa; aynı şifreyle ikinci basışta kaydedilir
      if (v.wpa.length < 12 && st.soft !== v.wpa) {
        st.soft = v.wpa;
        st.err.wpa = 'Kabul edilir ama kısa. 12 ve üzeri karakter daha güvenlidir. Yine de bu şifreyle devam etmek isterseniz Kaydet\'e tekrar basın.';
        ctx.emit('wifi-pass-weak', { why: 'kisa12', soft: true, len: v.wpa.length });
        ctx.refresh();
        return;
      }
      st.soft = null;
      st.ssid = v.ssid;
      st.wpa = v.wpa;
      st.saved = true;
      st.form = null;
      st.dev = {};
      ctx.emit('wifi-pass-saved', { ssid: v.ssid, len: v.wpa.length });
      ctx.go('/kaydedildi');
    }
  },
};

export const AG_SITES = { [HIZ_HOST]: HIZ, [MODEM_HOST]: MODEM };
