// 8. hafta ek sitesi (uydurma): internet hız testi. İndirme / yükleme hızı (Mbps) ve gecikme (ping) ölçülür;
// sonuçların ne anlama geldiği sade bir dille yazılır.
// Modem yönetim sayfası (192.168.1.1): giriş (etiketteki yönetim şifresi), Durum, Kablosuz (Wi-Fi adı ve şifresi), ileri ayarlar.
// Wi-Fi şifresi yalnızca bu sitenin kendi içinde değişir; Ayarlar'daki gerçek Wi-Fi ağına dokunmaz.
import { HOTSPOT } from './modem.js';
import { esc } from './util.js';
import { strength } from '../lessons/scenes.js';

export const HIZ_HOST = 'www.hiztesti.com.tr';
const fmt = (n) => n.toLocaleString('tr-TR', { maximumFractionDigits: 1 });

const gaugeSvg = (val = 0, max = 100, label = 'Mbps') => {
  const pct = Math.max(0, Math.min(1, val / max));
  const dash = 251.2;
  const off = dash * (1 - pct);
  return `<svg class="ht-svg" viewBox="0 0 200 120" aria-hidden="true">
    <path d="M 20 105 A 80 80 0 0 1 180 105" fill="none" stroke="#1e293b" stroke-width="14" stroke-linecap="round"/>
    <path class="ht-arc" d="M 20 105 A 80 80 0 0 1 180 105" fill="none" stroke="#38bdf8" stroke-width="14" stroke-linecap="round" stroke-dasharray="${dash}" stroke-dashoffset="${off.toFixed(1)}"/>
    <text x="100" y="84" text-anchor="middle" fill="#f8fafc" font-size="30" font-weight="800" class="ht-num">${fmt(val)}</text>
    <text x="100" y="105" text-anchor="middle" fill="#94a3b8" font-size="12" font-weight="600">${label}</text>
  </svg>`;
};

const HIZ = {
  name: 'Hız Testi', secure: true,
  render(path, q, ctx) {
    const r = ctx.state.result;
    const phone = ctx.desk.settings?.network === HOTSPOT.name;
    const isp = phone ? 'Mobil Operatör 4.5G' : 'Örnek Fiber Telekom';
    const res = r ? `<div class="ht-meter">${gaugeSvg(r.down, 100, 'Mbps İndirme')}</div>
      <div class="ht-res"><div><small>⬇ İndirme</small><b>${fmt(r.down)}</b><span>Mbps</span></div><div><small>⬆ Yükleme</small><b>${fmt(r.up)}</b><span>Mbps</span></div><div><small>⏱ Gecikme (ping)</small><b>${r.ping}</b><span>ms</span></div></div>
      <p class="ht-via">Bağlantı: <b>${r.phone ? '📱 ' + HOTSPOT.name + ' (mobil veri)' : '📶 EvAğı (ev interneti)'}</b> · Sunucu: <b>İstanbul</b></p>
      <div class="ht-exp"><b>Ne demek?</b><ul><li><b>İndirme</b>: internetten size gelen hız. Görüntülü görüşme için 3 Mbps, film için 5 Mbps, çok net (4K) film için 25 Mbps yeter.</li>
        <li><b>Yükleme</b>: sizden internete giden hız (fotoğraf gönderme, görüntülü görüşmede kameranız).</li><li><b>Ping</b>: tepki süresi. Küçük olması iyidir; 100 ms'nin altı rahattır.</li></ul></div>
      <p><button type="button" class="ht-go small" data-act="start">⟳ Yeniden ölç</button></p>` : '';
    return { title: 'Hız Testi', html: `<div class="wp ht ht-dark">
      <header class="ht-head"><div class="ht-brand">⚡ <b>HIZTESTİ</b><small>.com.tr</small></div><span class="ht-srv">🌐 Sunucu: İstanbul · ${isp}</span></header>
      <div class="ht-main">${r ? res : `<div class="ht-idle"><button type="button" class="ht-go" data-act="start">BAŞLA</button><p class="ht-note">Ölçüm sırasında başka bir dosya indirmeyin.</p><div class="ht-meta-bar"><span>📡 Sağlayıcı: <b>${isp}</b></span><span>📍 Sunucu: <b>İstanbul (TR)</b></span></div></div>`}</div>
      <footer class="ht-foot"><span>HızTesti İnternet Ölçüm Servisi</span><span>IPv4 · Türkiye Sunucuları</span></footer>
    </div>` };
  },
  act(a, v, ctx, el) {
    if (a !== 'start' || ctx.state.running) return;
    ctx.state.running = true;
    const phone = ctx.desk.settings?.network === HOTSPOT.name;
    const r = phone ? { down: 18.4, up: 6.2, ping: 41, phone } : { down: 48.7, up: 9.8, ping: 18, phone };
    const main = el.closest('.ht').querySelector('.ht-main');
    main.innerHTML = `<div class="ht-gauge">${gaugeSvg(0, 100, 'Mbps')}<small class="ht-what">İndirme ölçülüyor…</small></div>`;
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
export const MODEM_CIHAZLAR = [['phone', '📱', 'Telefon'], ['tv', '📺', 'Televizyon'], ['tablet', '💻', 'Torunun tableti']];

const mpage = (title, html) => ({ title, html: `<div class="wp mdm">${html}</div>` });
const mhead = '<header class="mdm-head"><div class="mdm-brand">📡 <b>FiberGate AC1200</b><small>Modem Yönetim Paneli · 192.168.1.1</small></div><span class="mdm-fw">Yazılım: v2.4.18 · LAN</span></header>';
const merr = (st, k) => (st.err?.[k] ? `<small class="wf-err">⚠ ${st.err[k]}</small>` : '');
const MENU = [['/durum', '📊 Durum'], ['/kablosuz', '📶 Kablosuz (Wi-Fi)'], ['/ileri', '⚙ İleri Ayarlar']];
const body = (path, inner) => `${mhead}<div class="mdm-shell"><aside class="mdm-side">${MENU.map(([p, l]) => `<a data-href="${MODEM_HOST}${p}" class="${p === path ? 'on' : ''}">${l}</a>`).join('')}<button type="button" class="mdm-out" data-act="logout">⏻ Oturumu Kapat</button></aside><main class="mdm-main">${inner}</main></div>`;

const MODEM = {
  name: 'Modem Yönetimi', secure: false,
  render(path, q, ctx) {
    const st = ctx.state;
    st.ssid ||= MODEM_ETIKET.ssid;
    st.wpa ||= MODEM_ETIKET.wifi;
    st.dev ||= {};
    const seen = (page) => setTimeout(() => ctx.emit('router-page', { page }), 0);
    if (!st.in) {
      return mpage('Modem Yönetimi: Giriş', `${mhead}<div class="mdm-login-wrap"><form class="ed-login mdm-login" data-act="login">
        <div class="mdm-lic">📡</div><h1>Yönetim Girişi</h1>
        <p class="mut">Kullanıcı adı ve yönetim şifresi modemin altındaki etikette yazar. (Bu, Wi-Fi şifresi değildir.)</p>
        ${st.err?.top ? `<div class="wf-errtop">⚠ ${st.err.top}</div>` : ''}
        <label>Kullanıcı adı<input name="user" autocomplete="off" spellcheck="false" placeholder="admin"></label>
        <label>Yönetim şifresi<input name="pw" type="password" autocomplete="off" placeholder="••••••••"></label>
        <button class="ed-btn mdm-btn">Giriş Yap</button></form></div>`);
    }
    if (path === '/kablosuz') {
      seen('kablosuz');
      const f = st.form || {};
      return mpage('Kablosuz ayarları', body('/kablosuz', `<h1>📶 Kablosuz (Wi-Fi) Ayarları</h1>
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
      return mpage('Kaydedildi', body('/kablosuz', `<h1>✅ Ayarlar Kaydedildi</h1>
        <div class="ed-note">Kablosuz ağ yeniden başlıyor. <b>Kablosuz bağlıysanız bağlantınız koptu; bu normaldir.</b> Eski şifreyle bağlı bütün cihazlar da koptu. Her birine <b>yeni şifreyi</b> yazmanız gerekir.</div>
        <p>Yeni Wi-Fi adı: <b>${esc(st.ssid)}</b></p>
        <table class="mdm-tbl"><tr><th>Cihaz</th><th>Bağlantı Durumu</th><th></th></tr>${MODEM_CIHAZLAR.map(([id, ic, ad]) => `<tr><td>${ic} ${ad}</td>
          <td>${st.dev[id] === 'ok' ? '<b class="mdm-ok">✔ Yeni şifreyle bağlandı</b>' : '<span class="mdm-off">● Bağlantı koptu</span>'}</td>
          <td style="text-align:right">${st.dev[id] === 'ok' ? '' : `<button type="button" class="ed-btn small mdm-btn" data-act="dev" data-id="${id}">Yeni şifreyi girdim</button>`}</td></tr>`).join('')}</table>
        <p class="ed-small">Gerçekte bunu her cihazın kendi ekranında yaparsınız: Wi-Fi listesinden ağınızı seçip yeni şifreyi yazarsınız. Burada her cihaz için “Yeni şifreyi girdim”e basın.</p>
        ${left === 0 ? '<div class="ed-note" style="background:#e3f4e3">🎉 Bütün cihazlar yeni şifreyle bağlandı.</div>' : ''}`));
    }
    if (path === '/ileri') {
      seen('ileri');
      return mpage('İleri ayarlar', body('/ileri', `<h1>⚠ İleri Ayarlar</h1>
        <div class="wf-errtop">Bu bölüm uzmanlar içindir. Ne işe yaradığını bilmediğiniz hiçbir ayara dokunmayın; internetiniz kesilebilir.</div>
        <div class="mdm-adv-grid">
          <div><b>🛡 Güvenlik Duvarı</b><small>Etkin · Dışarıdan gelen bağlantıları süzer</small></div>
          <div><b>🔀 Port Yönlendirme</b><small>0 kural · Kamera ve uzaktan erişim için</small></div>
          <div><b>🌐 DNS ve WAN Ayarları</b><small>Otomatik (ISS tarafından atanır)</small></div>
          <div><b>⬆ Yazılım Güncelleme</b><small>Sürüm v2.4.18 (Güncel)</small></div>
        </div>
        <p><button type="button" class="ed-btn ghost small" data-act="factory">Fabrika ayarlarına dön</button></p>
        ${st.factory ? '<div class="ed-note">Bu alıştırmada hiçbir şey olmaz. Gerçek modemde bu düğme <b>bütün ayarları siler</b>: Wi-Fi adı ve şifresi eski haline döner, internet bağlantı bilgileri de gidebilir ve internet kesilir. Bunu kendi başınıza yapmayın; internet sağlayıcınızı arayın.</div>' : ''}`));
    }
    seen('durum');
    const devs = MODEM_CIHAZLAR.map(([id, ic, ad], k) => `<tr><td>${ic} ${ad}</td><td>192.168.1.${12 + k}</td><td>${st.saved && st.dev[id] !== 'ok' ? '<span class="mdm-off">Koptu</span>' : '<b class="mdm-ok">● Bağlı</b>'}</td></tr>`).join('');
    return mpage('Modem durumu', body('/durum', `<h1>📊 Sistem ve Hat Durumu</h1>
      <div class="mdm-cards">
        <div><small>İnternet (WAN)</small><b class="mdm-ok">● Çevrimiçi</b><span>IP: 88.241.104.19</span></div>
        <div><small>Kablosuz Ağ (SSID)</small><b>${esc(st.ssid)}</b><span>WPA2-PSK · Kanal 6</span></div>
        <div><small>Çalışma Süresi</small><b>14 gün 06 sa</b><span>Hat hızı: 50 / 10 Mbps</span></div>
      </div>
      <h2>Bağlı Cihazlar (${MODEM_CIHAZLAR.length + 1})</h2>
      <table class="mdm-tbl"><tr><th>Cihaz</th><th>Yerel IP</th><th>Durum</th></tr>
        <tr><td>🖥 Bu bilgisayar</td><td>192.168.1.10</td><td><b class="mdm-ok">● Bağlı (Kablolu)</b></td></tr>${devs}</table>`));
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
