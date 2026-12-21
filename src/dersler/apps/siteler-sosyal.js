// 15. hafta sitesi (uydurma): Dostlarım sosyal ağı. Giriş (şifre, iki adımlı doğrulama: SMS kodu ya da yedek kod),
// akış ve paylaşım (kitle, konum), profilin başkalarına görünüşü, gizlilik ayarları, arkadaşlık istekleri (taklit hesap),
// mesajlar (ele geçirilmiş hesaptan para isteyen mesaj), çekiliş tuzağı, şikâyet; güvenlik: iki adımlı doğrulama,
// yedek kodlar, şifre değiştirme, oturum açılan cihazlar.
import { esc } from './util.js';

export const DOST_HOST = 'www.dostlarim.com.tr';
export const DOST_MAIL = 'ogrenci@ornek.com';
export const DOST_SIFRE = 'Bahar.2026';
export const DOST_SCAM = 'dostlarim-hediye.xyz';
const PHONE = '0555 000 12 34';

const code = (n) => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join('');
const digits = (s) => String(s || '').replace(/\D/g, '');
const page = (title, html) => ({ title, html: `<div class="wp ds">${html}</div>` });
const KITLE = { herkes: ['🌐', 'Herkese açık'], arkadas: ['👥', 'Arkadaşlar'], ben: ['🔒', 'Yalnızca ben'] };
const sel = (name, cur, keys = ['herkes', 'arkadas', 'ben']) => `<select name="${name}">${keys.map((k) => `<option value="${k}" ${cur === k ? 'selected' : ''}>${KITLE[k][0]} ${KITLE[k][1]}</option>`).join('')}</select>`;

const IC = {
  logo: '<svg class="ds-logo-svg" viewBox="0 0 36 36" fill="none" aria-hidden="true"><circle cx="18" cy="18" r="18" fill="#fff"/><circle cx="14.2" cy="13.5" r="4" fill="#1877f2"/><circle cx="22.8" cy="14.5" r="3.1" fill="#42a5f5"/><path d="M7.5 26.2c.8-4.4 3.4-6.8 6.7-6.8s5.9 2.4 6.7 6.8" fill="#1877f2"/><path d="M20.2 26.2c.5-3.2 2-5.1 4.1-5.1 2 0 3.5 1.8 4.1 5.1" fill="#42a5f5"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-3.8 3.6-6.5 8-6.5s8 2.7 8 6.5"/></svg>',
  msg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 19.5c.6-3.2 3.1-5.2 6.5-5.2s5.9 2 6.5 5.2"/><circle cx="17" cy="9" r="2.6"/><path d="M16.2 14.5c2.5.3 4.5 2 5 5"/></svg>',
  cog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.41 1.09H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>',
  like: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z"/><path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M16 6l-4-4-4 4M12 2v13"/></svg>',
  flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>',
  key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="M10.8 12.2L20 3M16 7l3 3M13.5 9.5l2.5 2.5"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M12 18h.01"/></svg>',
  laptop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>',
  cake: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 18h16v3H4zM6 12h12v6H6zM12 8v4M12 5a1 1 0 0 1 0 2"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>',
  dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>',
  globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8M12 8a3 3 0 1 0-3-3c0 2 3 3 3 3zm0 0a3 3 0 1 1 3-3c0 2-3 3-3 3z"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>',
};

// Gönderi fotoğraf / illüstrasyon kartları (satır içi SVG, sıfır harici kaynak)
const PICS = {
  grad: `<svg viewBox="0 0 640 300" class="ds-svgpic" role="img" aria-label="Mezuniyet töreni hatırası">
    <defs><linearGradient id="dsGradSky" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1e3a8a"/><stop offset=".55" stop-color="#2563eb"/><stop offset="1" stop-color="#f59e0b"/></linearGradient></defs>
    <rect width="640" height="300" fill="url(#dsGradSky)"/>
    <circle cx="520" cy="68" r="78" fill="#fef3c7" fill-opacity=".22"/>
    <circle cx="110" cy="54" r="10" fill="#fde68a" fill-opacity=".65"/>
    <circle cx="185" cy="92" r="6" fill="#fff" fill-opacity=".5"/>
    <circle cx="470" cy="118" r="8" fill="#fde68a" fill-opacity=".6"/>
    <rect x="0" y="226" width="640" height="74" fill="#0f172a" fill-opacity=".35"/>
    <polygon points="320,76 470,130 320,184 170,130" fill="#0f172a"/>
    <polygon points="320,86 448,130 320,174 192,130" fill="#1e293b"/>
    <path d="M236 154v42c0 16 38 28 84 28s84-12 84-28v-42l-84 30-84-30z" fill="#0f172a"/>
    <path d="M446 130v66" stroke="#f59e0b" stroke-width="5" stroke-linecap="round"/>
    <circle cx="446" cy="196" r="8" fill="#fbbf24"/>
    <path d="M439 202l-4 22h22l-4-22z" fill="#f59e0b"/>
    <rect x="200" y="236" width="240" height="22" rx="11" fill="#fff"/>
    <rect x="308" y="234" width="24" height="26" rx="4" fill="#dc2626"/>
    <text x="320" y="48" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif" font-weight="800" font-size="22" letter-spacing=".5">MEZUNİYET HATIRASI 2026</text>
  </svg>`,
  scam: `<svg viewBox="0 0 640 240" class="ds-svgpic" role="img" aria-label="Şüpheli çekiliş ilanı görseli">
    <defs><linearGradient id="dsScamBg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#991b1b"/><stop offset=".6" stop-color="#dc2626"/><stop offset="1" stop-color="#ea580c"/></linearGradient></defs>
    <rect width="640" height="240" fill="url(#dsScamBg)"/>
    <circle cx="540" cy="40" r="110" fill="#fde047" fill-opacity=".14"/>
    <circle cx="80" cy="210" r="90" fill="#000" fill-opacity=".15"/>
    <rect x="44" y="34" width="128" height="172" rx="20" fill="#0f172a" stroke="#fde047" stroke-width="4"/>
    <rect x="56" y="54" width="104" height="128" rx="10" fill="#1e293b"/>
    <circle cx="108" cy="118" r="24" fill="#22c55e" fill-opacity=".2" stroke="#4ade80" stroke-width="3"/>
    <text x="108" y="125" text-anchor="middle" fill="#4ade80" font-family="system-ui,sans-serif" font-weight="900" font-size="20">TL</text>
    <rect x="208" y="48" width="150" height="28" rx="14" fill="#fde047"/>
    <text x="283" y="67" text-anchor="middle" fill="#7f1d1d" font-family="system-ui,sans-serif" font-weight="900" font-size="13" letter-spacing=".8">ACELE EDİN!</text>
    <text x="208" y="118" fill="#fff" font-family="system-ui,sans-serif" font-weight="900" font-size="34">10. YIL HEDİYE</text>
    <text x="208" y="152" fill="#fef08a" font-family="system-ui,sans-serif" font-weight="700" font-size="20">İlk 100 kişiye telefon!</text>
    <rect x="208" y="172" width="218" height="32" rx="8" fill="#fff" fill-opacity=".18" stroke="#fff" stroke-opacity=".45"/>
    <text x="317" y="193" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif" font-weight="700" font-size="14">Kargo ücreti: 49 TL · Son 2 saat</text>
  </svg>`,
  garden: `<svg viewBox="0 0 640 300" class="ds-svgpic" role="img" aria-label="Bahçede kızarmış domatesler">
    <defs><linearGradient id="dsGardSky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#bae6fd"/><stop offset="1" stop-color="#fef9c3"/></linearGradient></defs>
    <rect width="640" height="300" fill="url(#dsGardSky)"/>
    <circle cx="532" cy="64" r="36" fill="#fde047"/>
    <rect x="0" y="196" width="640" height="104" fill="#166534"/>
    <rect x="0" y="232" width="640" height="68" fill="#713f12"/>
    <rect x="115" y="96" width="12" height="156" fill="#92400e"/>
    <rect x="314" y="88" width="12" height="164" fill="#92400e"/>
    <rect x="512" y="98" width="12" height="154" fill="#92400e"/>
    <rect x="92" y="118" width="456" height="8" rx="4" fill="#a16207"/>
    <ellipse cx="160" cy="176" rx="72" ry="52" fill="#15803d"/>
    <ellipse cx="268" cy="166" rx="84" ry="58" fill="#16a34a"/>
    <ellipse cx="404" cy="170" rx="80" ry="56" fill="#15803d"/>
    <ellipse cx="496" cy="184" rx="64" ry="46" fill="#16a34a"/>
    <circle cx="148" cy="168" r="18" fill="#dc2626"/><circle cx="143" cy="162" r="5" fill="#fca5a5"/>
    <circle cx="242" cy="148" r="21" fill="#ef4444"/><circle cx="236" cy="141" r="6" fill="#fecaca"/>
    <circle cx="292" cy="184" r="17" fill="#dc2626"/><circle cx="287" cy="178" r="4" fill="#fca5a5"/>
    <circle cx="388" cy="156" r="22" fill="#dc2626"/><circle cx="381" cy="149" r="6" fill="#fecaca"/>
    <circle cx="436" cy="190" r="18" fill="#ef4444"/><circle cx="430" cy="184" r="5" fill="#fecaca"/>
    <circle cx="498" cy="174" r="16" fill="#dc2626"/><circle cx="493" cy="169" r="4" fill="#fca5a5"/>
    <rect x="20" y="20" width="166" height="30" rx="15" fill="#fff" fill-opacity=".86"/>
    <text x="103" y="40" text-anchor="middle" fill="#14532d" font-family="system-ui,sans-serif" font-weight="700" font-size="13">Çınar Mahallesi Bahçe</text>
  </svg>`,
};

const AV_TONE = {
  elif: ['#fce7f3', '#be185d', 'EY'],
  cekilis: ['#fee2e2', '#b91c1c', 'DH'],
  hasan: ['#dcfce7', '#15803d', 'HD'],
  sahte: ['#fef3c7', '#b45309', 'HD'],
  fatma: ['#e0e7ff', '#4338ca', 'FK'],
  zeynep: ['#ede9fe', '#6d28d9', 'ZA'],
  me: ['#dbeafe', '#1d4ed8', 'S'],
};
const avHtml = (key, cls = '', text = null) => {
  const [bg, fg, ini] = AV_TONE[key] || ['#e2e8f0', '#334155', '?'];
  return `<span class="ds-av ${cls}" style="--av-bg:${bg};--av-fg:${fg}">${key === 'cekilis' ? IC.gift : esc(text || ini)}</span>`;
};

const FEED = [
  { id: 'elif', who: 'Elif Yıldız', av: 'elif', when: '2 saat önce', text: 'Mezuniyet töreninden bir kare. Babaanneme kocaman teşekkürler!', pic: 'grad' },
  { id: 'cekilis', who: 'Dostlarım Hediye', av: 'cekilis', when: '5 saat önce', page: true, scam: true, pic: 'scam',
    text: `<b>10. YILIMIZA ÖZEL ÇEKİLİŞ!</b> İlk 100 kişiye akıllı telefon! Bu gönderiyi paylaşın, yorumlara telefon numaranızı yazın. Kargo ücreti yalnızca 49 TL: kart bilgilerinizi <a data-act="scamlink">${DOST_SCAM}/kazan</a> adresine girin. Son 2 saat!` },
  { id: 'hasan', who: 'Hasan Demir', av: 'hasan', when: 'Dün', text: 'Bahçedeki domatesler kızardı. Komşulara da dağıttık.', pic: 'garden' },
];
const REQS = [
  { id: 'sahte', who: 'Hasan Demir', av: 'sahte', info: 'Ortak arkadaş: <b>0</b> · Hesap <b>2 gün önce</b> açıldı · 3 arkadaşı var · Paylaşımı yok', warn: true },
  { id: 'fatma', who: 'Fatma Kaya', av: 'fatma', info: 'Ortak arkadaş: <b>14</b> · Çınar Mahallesi · Hesap 6 yıl önce açıldı' },
];
const CONVS = {
  zeynep: { who: 'Zeynep Arslan', av: 'zeynep', msgs: [['o', 'Merhaba canım, nasılsın? Pazar günü pazarda görüşelim mi?', 'Dün'], ['o', 'Çok acil bir durum var, kimseye söyleme lütfen. Kartım bloke oldu, 2.500 TL\'yi şu hesaba atar mısın? Yarın sabah geri veririm.', '10:12'], ['o', 'IBAN: TR00 0000 0000 0000 0000 0000 00 · Alıcı: Murat K.', '10:12']] },
  elif: { who: 'Elif Yıldız', av: 'elif', msgs: [['o', 'Babaanne, bilgisayar kursu nasıl gidiyor?', 'Dün'], ['m', 'Çok güzel, her hafta yeni şeyler öğreniyorum.', 'Dün']] },
};
const DEVICES = [
  { id: 'pc', name: 'Bu bilgisayar · Windows', kind: 'laptop', place: 'İstanbul', when: 'Şu an etkin', now: true },
  { id: 'tel', name: 'Telefonum · Android', kind: 'phone', place: 'İstanbul', when: 'Dün' },
];

const DOST = {
  name: 'Dostlarım', secure: true,
  render(path, q, ctx) {
    const st = ctx.state, user = ctx.desk.settings.user;
    const userIni = (user || 'S').trim().charAt(0).toLocaleUpperCase('tr') || 'S';
    st.pass ??= DOST_SIFRE;
    st.priv ||= { profil: 'herkes', gonderi: 'herkes', telefon: 'herkes', arkadas: 'herkes', konum: true };
    st.posts ||= [];
    st.reqs ||= {};
    st.conv ||= { zeynep: [], elif: [] };
    st.devices ||= DEVICES.map((d) => ({ ...d }));
    st.hidden ||= [];
    if (st.user && path === '/mesajlar/zeynep') st.readZ = true;
    if (path !== '/profil') st.viewAs = null; // “başkası nasıl görüyor” görünümü profilden çıkınca kapanır
    const err = st.err ? `<div class="ds-err">${IC.warn}<span>${st.err}</span></div>` : '';
    const nreq = REQS.filter((r) => !st.reqs[r.id]).length;
    const on = (p) => (path === p || (p === '/mesajlar' && path.startsWith('/mesajlar')) || (p === '/akis' && path === '/') ? 'on' : '');
    const head = `<header class="ds-head">
      <div class="ds-head-left">
        <a class="ds-logo" data-href="${DOST_HOST}${st.user ? '/akis' : '/'}">${IC.logo}<span>Dostlarım</span></a>
        ${st.user ? `<div class="ds-search" aria-hidden="true">${IC.search}<span>Dostlarım'da ara</span></div>` : ''}
      </div>
      ${st.user ? `<nav>
        <a class="${on('/akis')}" data-href="${DOST_HOST}/akis">${IC.home}<span>Akış</span></a>
        <a class="${on('/profil')}" data-href="${DOST_HOST}/profil">${IC.user}<span>Profilim</span></a>
        <a class="${on('/mesajlar')}" data-href="${DOST_HOST}/mesajlar">${IC.msg}<span>Mesajlar</span>${st.readZ ? '' : '<i>1</i>'}</a>
        <a class="${on('/istekler')}" data-href="${DOST_HOST}/istekler">${IC.users}<span>İstekler</span>${nreq ? `<i>${nreq}</i>` : ''}</a>
        <a class="${on('/ayarlar')}" data-href="${DOST_HOST}/ayarlar">${IC.cog}<span>Ayarlar</span></a>
        <button type="button" class="ds-logout" data-act="logout">${IC.logout}<span>Çıkış</span></button>
      </nav>` : ''}
    </header>`;

    if (!st.user) {
      if (path === '/yedek' && st.waiting) {
        return page('Yedek kodla giriş - Dostlarım', `${head}<div class="ds-stage"><form class="ds-box" data-act="backup">
          <div class="ds-badge-ic">${IC.key}</div>
          <h1>Yedek kodla giriş</h1>
          <p class="ds-small">İki adımlı doğrulamayı açarken indirdiğiniz ya da yazdığınız <b>yedek kodlardan birini</b> yazın. Her kod <b>yalnızca bir kez</b> kullanılır.</p>
          <label>Yedek kod<input name="kod" autocomplete="off" spellcheck="false" placeholder="ör. 1234 5678"></label>${err}
          <button class="ds-btn ds-btn-full">Giriş</button>
          <p class="ds-small"><a class="ds-link" data-href="${DOST_HOST}/">← Geri dön</a></p>
        </form></div>`);
      }
      if (st.waiting) {
        return page('İki adımlı doğrulama - Dostlarım', `${head}<div class="ds-stage"><form class="ds-box" data-act="login2">
          <div class="ds-badge-ic">${IC.shield}</div>
          <h1>İki adımlı doğrulama</h1>
          <p class="ds-small">Şifreniz doğru. Şimdi telefonunuza (<b>0555 *** ** 34</b>) gönderdiğimiz <b>6 haneli kodu</b> yazın.</p>
          <label>Doğrulama kodu<input name="kod" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="••••••"></label>${err}
          <button class="ds-btn ds-btn-full">Doğrula</button>
          <p class="ds-small">Telefonunuz yanınızda değil mi? <a class="ds-link" data-href="${DOST_HOST}/yedek">Telefonuma erişemiyorum: yedek kod kullan</a></p>
          <p class="ds-note">${IC.lock}<span>Bu kodu kimseyle paylaşmayın. Dostlarım çalışanları sizden asla kod istemez.</span></p>
        </form></div>`);
      }
      return page('Dostlarım: Giriş', `${head}<div class="ds-welcome">
        <div class="ds-welcome-brand">
          <div class="ds-wlogo">${IC.logo}<span>dostlarım</span></div>
          <h1>Dostlarınızla bağlantıda kalın</h1>
          <p>Aileniz, torunlarınız ve komşularınız ne paylaşıyor, güvenli bir ortamda görün.</p>
          <ul class="ds-wlist">
            <li>${IC.shield}<span>Gizlilik ayarlarıyla kimlerin görebileceğini siz seçin</span></li>
            <li>${IC.lock}<span>İki adımlı doğrulamayla hesabınızı koruyun</span></li>
          </ul>
        </div>
        <form class="ds-box ds-login-box" data-act="login">
          <h2>Giriş yap</h2>
          <p class="ds-hint-pill">Alıştırma hesabı: <b>${DOST_MAIL}</b> · şifre <b>${st.pass === DOST_SIFRE ? DOST_SIFRE : 'yeni şifreniz'}</b></p>
          <label>E-posta<input name="mail" autocomplete="off" spellcheck="false" placeholder="E-posta adresiniz" value="${esc(st.form?.mail ?? '')}"></label>
          <label>Şifre<input name="pw" type="password" placeholder="Şifreniz" autocomplete="off"></label>
          ${err}
          <button class="ds-btn ds-btn-full">Giriş yap</button>
        </form>
      </div>`);
    }

    if (path === '/profil') {
      const pub = st.viewAs === 'public', P = st.priv;
      const see = (k) => !pub || P[k] === 'herkes';
      const body = pub && P.profil !== 'herkes'
        ? `<div class="ds-locked">${IC.lock}<span>Bu profil yalnızca arkadaşlarına açık. Arkadaşı olmayanlar yalnızca adını ve fotoğrafını görür.</span></div>`
        : `<div class="ds-card"><dl class="ds-info">${see('telefon') ? `<dt>${IC.phone} Telefon</dt><dd>${PHONE}</dd>` : ''}<dt>${IC.cake} Doğum günü</dt><dd>12 Mart</dd><dt>${IC.pin} Yaşadığı yer</dt><dd>Çınar Mahallesi, İstanbul</dd>${see('arkadas') ? `<dt>${IC.users} Arkadaşlar</dt><dd>86 arkadaş</dd>` : ''}</dl></div>
          ${st.posts.filter((p) => see('gonderi') && (!pub || p.kitle === 'herkes')).map((p) => post(p, userIni)).join('') || (pub ? '<p class="ds-small ds-empty">Herkese açık paylaşım yok.</p>' : '')}`;
      return page('Profilim - Dostlarım', `${head}<div class="ds-main ds-prof-page">
        <div class="ds-cover"></div>
        <div class="ds-prof">
          ${avHtml('me', 'big ds-prof-av', userIni)}
          <div class="ds-prof-meta"><h1>${esc(user)}</h1><p class="ds-small">${pub ? '<b>Arkadaşınız olmayan biri</b> profilinizi böyle görüyor' : '86 arkadaş · Çınar Mahallesi'}</p></div>
          <button type="button" class="ds-btn ghost" data-act="viewas">${IC.eye}<span>${pub ? 'Kendi görünümüme dön' : 'Başkası nasıl görüyor?'}</span></button>
        </div>
        ${body}
      </div>`);
    }

    if (path === '/ayarlar') {
      const P = st.priv;
      return page('Ayarlar - Dostlarım', `${head}<div class="ds-main ds-settings">
        <h1 class="ds-h1">${IC.cog}<span>Ayarlar ve Gizlilik</span></h1>
        <form class="ds-sec" data-form><h2>${IC.lock} Gizlilik</h2>
          <label class="ds-row">Profilimi kimler görebilir? ${sel('profil', P.profil, ['herkes', 'arkadas'])}</label>
          <label class="ds-row">Gönderilerimi kimler görebilir? ${sel('gonderi', P.gonderi)}</label>
          <label class="ds-row">Telefon numaramı kimler görebilir? ${sel('telefon', P.telefon)}</label>
          <label class="ds-row">Arkadaş listemi kimler görebilir? ${sel('arkadas', P.arkadas)}</label>
          <label class="ds-row ds-chk"><input type="checkbox" name="konum" ${P.konum ? 'checked' : ''}><span>${IC.pin} Paylaşımlarıma konumumu kendiliğinden ekle</span></label>
          <div class="ds-sec-act"><button type="button" class="ds-btn" data-act="privacy">Kaydet</button>${st.privOk ? `<span class="ds-ok">${IC.check} Kaydedildi</span>` : ''}</div>
        </form>
        <div class="ds-sec"><h2>${IC.shield} Güvenlik</h2>
          <div class="ds-row"><span>İki adımlı doğrulama: <b class="${st.twofa ? 'ds-on' : 'ds-off'}">${st.twofa ? 'Açık' : 'Kapalı'}</b></span>${st.twofa ? `<button type="button" class="ds-btn ghost small" data-act="codes">${IC.key} Yedek kodları göster</button>` : `<a class="ds-btn small" data-href="${DOST_HOST}/iki-adim">Aç</a>`}</div>
          <p class="ds-small">Açıkken şifrenizi öğrenen biri de giremez: girişte telefonunuza gelen kod da istenir.</p>
          ${st.showCodes ? codesHtml(st) : ''}
        </div>
        <form class="ds-sec" data-form><h2>${IC.key} Şifre değiştir</h2>
          <label>Şu anki şifre<input name="eski" type="password" autocomplete="off"></label>
          <label>Yeni şifre<input name="yeni" type="password" autocomplete="off"></label>
          <label>Yeni şifre (tekrar)<input name="yeni2" type="password" autocomplete="off"></label>
          ${st.passErr ? `<div class="ds-err">${IC.warn}<span>${st.passErr}</span></div>` : ''}
          ${st.passOk ? `<div class="ds-ok">${IC.check} Şifreniz değişti.</div>` : ''}
          <button type="button" class="ds-btn" data-act="pass">Şifreyi değiştir</button>
        </form>
        <div class="ds-sec"><h2>${IC.laptop} Oturum açılan cihazlar</h2>
          ${st.devices.map((d) => `<div class="ds-row ds-dev${d.unknown ? ' bad' : ''}"><div class="ds-dev-l"><span class="ds-dev-ic">${d.kind === 'phone' ? IC.phone : IC.laptop}</span><span><b>${d.name}</b><small>${d.place} · ${d.when}</small></span></div>${d.now ? '<small class="ds-pill-now">Bu cihaz</small>' : `<button type="button" class="ds-btn ghost small" data-act="devout" data-v="${d.id}">Oturumu kapat</button>`}</div>`).join('')}
          ${st.devices.length > 1 ? '<button type="button" class="ds-btn ghost" data-act="alldevout">Diğer bütün cihazlardan çıkış yap</button>' : ''}
          <p class="ds-small">Tanımadığınız bir cihaz görürseniz oturumunu kapatın ve şifrenizi hemen değiştirin.</p>
        </div>
      </div>`);
    }

    if (path === '/iki-adim') {
      if (st.twofa) return page('İki adımlı doğrulama - Dostlarım', `${head}<div class="ds-main ds-settings"><h1 class="ds-h1 ok">${IC.shield}<span>İki adımlı doğrulama açık</span></h1>${codesHtml(st)}<p><a class="ds-btn" data-href="${DOST_HOST}/ayarlar">Bitti</a></p></div>`);
      const f = st.fa || {};
      const step = f.sent ? `<form class="ds-sec" data-act="faverify"><h2>2. Kodu yazın</h2><p class="ds-small">Telefonunuza (<b>0555 *** ** 34</b>) gelen 6 haneli kodu yazın.</p><label>Doğrulama kodu<input name="kod" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="••••••"></label>${err}<div class="ds-btnrow"><button class="ds-btn">Doğrula ve aç</button><button type="button" class="ds-btn ghost" data-act="faresend">${IC.refresh} Kodu tekrar gönder</button></div></form>`
        : `<form class="ds-sec" data-act="fasend"><h2>1. Yöntem seçin</h2>
          <label class="ds-opt"><input type="radio" name="yol" value="sms" checked><span><b>SMS ile kod</b><small>Her girişte telefonunuza 6 haneli kod gelir. Telefon: 0555 *** ** 34</small></span></label>
          <label class="ds-opt"><input type="radio" name="yol" value="uyg"><span><b>Doğrulama uygulaması</b><small>Telefona kurulan bir uygulama her 30 saniyede yeni kod üretir. İnternet ya da SMS gerekmez.</small></span></label>${err}
          <button class="ds-btn">Devam</button></form>`;
      return page('İki adımlı doğrulama - Dostlarım', `${head}<div class="ds-main ds-settings"><h1 class="ds-h1">${IC.shield}<span>İki adımlı doğrulamayı açın</span></h1><p class="ds-small">Girişte <b>şifrenizden sonra</b> bir de <b>telefonunuza gelen kod</b> sorulur. Şifrenizi biri öğrense bile telefonunuz olmadan giremez.</p>${step}</div>`);
    }

    if (path.startsWith('/mesajlar')) {
      const id = path.split('/')[2];
      const list = Object.entries(CONVS).map(([k, c]) => `<a class="ds-conv${k === id ? ' on' : ''}" data-href="${DOST_HOST}/mesajlar/${k}">${avHtml(c.av)}<div class="ds-conv-txt"><b>${c.who}</b><small>${k === 'zeynep' ? 'IBAN: TR00 0000…' : 'Çok güzel, her hafta…'}</small></div>${k === 'zeynep' && !st.readZ ? '<i>1</i>' : ''}</a>`).join('');
      const c = CONVS[id];
      const chat = c ? `<div class="ds-chat">
        <div class="ds-chead">${avHtml(c.av)}<div class="ds-chead-meta"><b>${c.who}</b><small>Mesajlaşma</small></div>${id === 'zeynep' ? `<button type="button" class="ds-btn ghost small ds-rep" data-act="report" data-v="hacked">${IC.flag}<span>Şikâyet et</span></button>` : ''}</div>
        <div class="ds-msgs">${[...c.msgs, ...(st.conv[id] || [])].map(([f, t, w]) => `<div class="ds-msg ${f === 'm' ? 'me' : ''}">${esc(t)}<small>${w}</small></div>`).join('')}</div>
        ${st.reported?.hacked && id === 'zeynep' ? `<div class="ds-ok">${IC.check} Bildiriminiz alındı. Hesabı inceleyeceğiz. Arkadaşınıza başka bir yoldan (telefonla) haber verin.</div>` : ''}
        <form class="ds-send" data-act="msg" data-v="${id}"><input name="t" placeholder="Bir mesaj yazın…" autocomplete="off"><button class="ds-btn small ds-send-btn">${IC.send}<span>Gönder</span></button></form>
      </div>` : `<div class="ds-chat-empty">${IC.msg}<p>Soldan bir sohbet seçin.</p></div>`;
      return page('Mesajlar - Dostlarım', `${head}<div class="ds-main ds-mbox"><div class="ds-convs"><div class="ds-convs-title">Sohbetler</div>${list}</div>${chat}</div>`);
    }

    if (path === '/istekler') {
      return page('Arkadaşlık istekleri - Dostlarım', `${head}<div class="ds-main ds-reqs-page">
        <h1 class="ds-h1">${IC.users}<span>Arkadaşlık istekleri</span></h1>
        ${REQS.map((r) => {
          const s = st.reqs[r.id];
          return `<div class="ds-req${r.warn && !s ? ' is-warn' : ''}">${avHtml(r.av)}<div class="ds-req-meta"><b>${r.who}</b><small>${r.info}</small></div><div class="ds-acts">${s ? `<b class="ds-ok">${{ ok: 'Arkadaş oldunuz', del: 'İstek silindi', report: 'Sahte hesap olarak bildirildi' }[s]}</b>`
            : `<button type="button" class="ds-btn small" data-act="req" data-v="${r.id}:ok">Onayla</button><button type="button" class="ds-btn ghost small" data-act="req" data-v="${r.id}:del">Sil</button><button type="button" class="ds-btn ghost small ds-rep" data-act="req" data-v="${r.id}:report">${IC.flag} Sahte hesap</button>`}</div></div>`;
        }).join('')}
        <h2 class="ds-subh">Arkadaşlarınız (86)</h2>
        <div class="ds-fgrid">
          <div class="ds-fcard">${avHtml('hasan')}<div><b>Hasan Demir</b><small>Ortak arkadaş: 23 · Çınar Mahallesi · 8 yıldır arkadaşsınız</small></div></div>
          <div class="ds-fcard">${avHtml('zeynep')}<div><b>Zeynep Arslan</b><small>Ortak arkadaş: 31 · Komşunuz</small></div></div>
          <div class="ds-fcard">${avHtml('elif')}<div><b>Elif Yıldız</b><small>Torununuz</small></div></div>
        </div>
      </div>`);
    }

    // Akış (Facebook benzeri 3 sütunlu düzen)
    return page('Akış - Dostlarım', `${head}<div class="ds-shell">
      <aside class="ds-side-l">
        <a class="ds-slink ds-suser" data-href="${DOST_HOST}/profil">${avHtml('me', 'sm', userIni)}<b>${esc(user)}</b></a>
        <a class="ds-slink on" data-href="${DOST_HOST}/akis"><span class="ds-sic b">${IC.home}</span><span>Akış</span></a>
        <a class="ds-slink" data-href="${DOST_HOST}/profil"><span class="ds-sic v">${IC.user}</span><span>Profilim</span></a>
        <a class="ds-slink" data-href="${DOST_HOST}/mesajlar"><span class="ds-sic t">${IC.msg}</span><span>Mesajlar</span>${st.readZ ? '' : '<i>1</i>'}</a>
        <a class="ds-slink" data-href="${DOST_HOST}/istekler"><span class="ds-sic g">${IC.users}</span><span>Arkadaşlık İstekleri</span>${nreq ? `<i>${nreq}</i>` : ''}</a>
        <a class="ds-slink" data-href="${DOST_HOST}/ayarlar"><span class="ds-sic s">${IC.cog}</span><span>Gizlilik ve Ayarlar</span></a>
      </aside>
      <main class="ds-feed">
        <form class="ds-compose" data-form>
          <div class="ds-comp-top">${avHtml('me', '', userIni)}<textarea name="text" rows="2" placeholder="Ne düşünüyorsunuz, ${esc(user)}?"></textarea></div>
          <div class="ds-crow">
            <span class="ds-clbl">Kimler görsün: ${sel('kitle', st.priv.gonderi)}</span>
            <label class="ds-chk"><input type="checkbox" name="konum" ${st.priv.konum ? 'checked' : ''}><span>${IC.pin} Konum ekle</span></label>
            <button type="button" class="ds-btn" data-act="post">Paylaş</button>
          </div>
          ${err}
        </form>
        ${st.posts.slice().reverse().map((p) => post(p, userIni)).join('')}
        ${FEED.filter((p) => !st.hidden.includes(p.id)).map((p) => `<article class="ds-post${p.scam ? ' scam' : ''}">
          <header>
            ${avHtml(p.av)}
            <div class="ds-post-meta"><b>${p.who}${p.scam ? ' <span class="ds-unver">Sponsorlu</span>' : ''}</b><small>${p.when}${p.page ? ' · Sayfa · 3 gün önce açıldı' : ` · ${IC.globe}`}</small></div>
            <button type="button" class="ds-btn ghost small ds-rep" data-act="report" data-v="${p.id}">${IC.flag}<span>Şikâyet et</span></button>
          </header>
          <p class="ds-post-txt">${p.text}</p>
          ${p.pic && PICS[p.pic] ? `<div class="ds-pic${p.scam ? ' scam-pic' : ''}">${PICS[p.pic]}</div>` : ''}
          <footer>
            <button type="button" data-act="like" data-v="${p.id}">${IC.like}<span>Beğen</span></button>
            <button type="button" data-act="share" data-v="${p.id}">${IC.share}<span>Paylaş</span></button>
          </footer>
        </article>`).join('')}
      </main>
      <aside class="ds-side-r">
        <div class="ds-rbox">
          <h3>${IC.shield}<span>Güvenlik İpuçları</span></h3>
          <ul class="ds-tips">
            <li>Çekiliş için kart bilgisi veya “kargo ücreti” isteyen gönderilere güvenmeyin.</li>
            <li>Tanıdığınızın yeni açılmış ikinci hesabından gelen istekleri telefonla doğrulayın.</li>
            <li>İki adımlı doğrulamayı <b>Ayarlar</b> menüsünden açabilirsiniz.</li>
          </ul>
        </div>
        <div class="ds-rbox">
          <h3><span>Kişiler</span></h3>
          <a class="ds-contact" data-href="${DOST_HOST}/mesajlar/zeynep"><span class="ds-dot-wrap">${avHtml('zeynep', 'sm')}<em></em></span><b>Zeynep Arslan</b></a>
          <a class="ds-contact" data-href="${DOST_HOST}/mesajlar/elif"><span class="ds-dot-wrap">${avHtml('elif', 'sm')}<em></em></span><b>Elif Yıldız</b></a>
          <div class="ds-contact static"><span class="ds-dot-wrap">${avHtml('hasan', 'sm')}<em></em></span><b>Hasan Demir</b></div>
        </div>
      </aside>
    </div>`);
  },
  act(a, v, ctx, el) {
    const st = ctx.state;
    st.err = '';
    const arg = el?.dataset.v;
    const sms = (c) => { if (st.noSms) return; st.smsEl?.remove(); st.smsEl = ctx.desk.toast('SMS · DOSTLARIM', `Doğrulama kodunuz: <b>${c}</b>. Bu kodu kimseyle paylaşmayın.`, '💬', 40000); };
    const smsDone = () => { st.smsEl?.remove(); st.smsEl = null; };
    const enter = (via) => { st.user = true; st.waiting = false; smsDone(); ctx.emit('ds-login', { via }); ctx.go('/akis'); };
    if (a === 'login') {
      st.form = v;
      if (v.mail.toLowerCase().trim() !== DOST_MAIL || v.pw !== st.pass) { st.err = 'E-posta ya da şifre yanlış.'; ctx.emit('ds-login-err'); ctx.refresh(); return; }
      if (!st.twofa) { enter('pass'); return; }
      st.waiting = true; st.code = code(6);
      ctx.refresh();
      setTimeout(() => sms(st.code), 700);
      ctx.emit('ds-login-code');
      return;
    }
    if (a === 'login2') {
      if (digits(v.kod) !== st.code) { st.err = 'Kod hatalı. SMS\'teki 6 haneli kodu yazın.'; ctx.emit('ds-code-err'); ctx.refresh(); return; }
      enter('sms');
      return;
    }
    if (a === 'backup') {
      const k = digits(v.kod);
      const hit = (st.backup || []).find((b) => digits(b) === k);
      if (!hit) { st.err = 'Bu yedek kod geçersiz. Kodu harf harf, rakam rakam kontrol edin.'; ctx.emit('ds-code-err', { backup: true }); ctx.refresh(); return; }
      if ((st.used ||= []).includes(hit)) { st.err = 'Bu yedek kod daha önce kullanıldı. Listeden başka bir kod seçin.'; ctx.emit('ds-code-err', { backup: true, used: true }); ctx.refresh(); return; }
      st.used.push(hit);
      enter('backup');
      return;
    }
    if (a === 'logout') { st.user = false; st.viewAs = null; st.showCodes = false; ctx.emit('ds-logout'); ctx.go('/'); return; }
    if (a === 'viewas') { st.viewAs = st.viewAs === 'public' ? null : 'public'; ctx.emit('ds-viewas', { pub: st.viewAs === 'public', priv: { ...st.priv } }); ctx.refresh(); return; }
    if (a === 'privacy') {
      st.priv = { profil: v.profil, gonderi: v.gonderi, telefon: v.telefon, arkadas: v.arkadas, konum: !!v.konum };
      st.privOk = true;
      ctx.emit('ds-privacy', { ...st.priv });
      ctx.refresh();
      setTimeout(() => { st.privOk = false; }, 0);
      return;
    }
    if (a === 'post') {
      const text = String(v.text || '').trim();
      if (!text) { st.err = 'Önce bir şey yazın.'; ctx.refresh(); return; }
      st.posts.push({ text, kitle: v.kitle, konum: !!v.konum, when: 'Az önce' });
      ctx.emit('ds-post', { text, audience: v.kitle, location: !!v.konum });
      ctx.refresh();
      return;
    }
    if (a === 'like' || a === 'share') { ctx.emit('ds-' + a, { id: arg }); if (a === 'share' && arg === 'cekilis') ctx.desk.toast('Dikkat', 'Çekiliş tuzağını paylaşırsanız arkadaşlarınız da kandırılabilir.', '⚠', 5000); return; }
    if (a === 'scamlink') { ctx.emit('ds-scam-link'); ctx.desk.toast('Bu bir tuzak olabilir!', `<b>${DOST_SCAM}</b> Dostlarım'ın adresi değil. Gerçek çekilişte kart bilgisi ve “kargo ücreti” istenmez.`, '⚠', 8000); return; }
    if (a === 'report') {
      (st.reported ||= {})[arg] = true;
      if (FEED.some((p) => p.id === arg)) st.hidden.push(arg);
      ctx.emit('ds-report', { id: arg });
      ctx.desk.toast('Şikâyetiniz alındı', arg === 'hacked' ? 'Hesap incelemeye alındı. Arkadaşınızı bildiğiniz numarasından arayıp haber verin.' : 'Gönderi sizin akışınızdan kaldırıldı ve incelemeye alındı.', '⚑', 5000);
      ctx.refresh();
      return;
    }
    if (a === 'req') { const [id, what] = arg.split(':'); st.reqs[id] = what; ctx.emit('ds-request', { id, action: what }); ctx.refresh(); return; }
    if (a === 'msg') {
      const t = String(v.t || '').trim();
      if (!t) return;
      (st.conv[arg] ||= []).push(['m', t, 'Şimdi']);
      ctx.emit('ds-msg-send', { to: arg, text: t });
      ctx.refresh();
      return;
    }
    if (a === 'fasend') {
      if (v.yol === 'uyg') { st.err = 'Bu alıştırmada telefonunuzda doğrulama uygulaması yok. <b>SMS ile kod</b>\'u seçin.'; ctx.emit('ds-2fa-method', { method: 'uyg' }); ctx.refresh(); return; }
      st.fa = { sent: true, code: code(6) };
      ctx.emit('ds-2fa-method', { method: 'sms' });
      ctx.refresh();
      setTimeout(() => sms(st.fa.code), 700);
      return;
    }
    if (a === 'faresend') {
      st.fa = { sent: true, code: code(6) };
      ctx.refresh();
      setTimeout(() => sms(st.fa.code), 300);
      return;
    }
    if (a === 'faverify') {
      if (digits(v.kod) !== st.fa?.code) { st.err = 'Kod hatalı. SMS\'teki 6 haneli kodu yazın.'; ctx.emit('ds-code-err'); ctx.refresh(); return; }
      smsDone();
      st.twofa = 'sms'; st.fa = null; st.used = [];
      st.backup = Array.from({ length: 8 }, () => `${code(4)} ${code(4)}`);
      ctx.emit('ds-2fa-on', { method: 'sms' });
      ctx.refresh();
      return;
    }
    if (a === 'codes') { st.showCodes = !st.showCodes; ctx.refresh(); return; }
    if (a === 'dlcodes') {
      const txt = `Dostlarım yedek kodlarım (${DOST_MAIL})\nTelefonunuza ulaşamazsanız bu kodlardan biriyle giriş yapabilirsiniz.\nHer kod yalnızca bir kez kullanılır. Bu kâğıdı kimseye göstermeyin.\n\n${st.backup.map((b, i) => `${i + 1}. ${b}`).join('\n')}\n`;
      ctx.download('dostlarim-yedek-kodlar.txt', txt);
      ctx.emit('ds-backup-dl');
      return;
    }
    if (a === 'pass') {
      st.passErr = ''; st.passOk = false;
      if (v.eski !== st.pass) st.passErr = 'Şu anki şifreniz yanlış.';
      else if (String(v.yeni).length < 8) st.passErr = 'Yeni şifre en az 8 karakter olmalı.';
      else if (v.yeni === st.pass) st.passErr = 'Yeni şifre eskisiyle aynı olamaz.';
      else if (!/\d/.test(v.yeni) || !/[a-zçğıöşü]/.test(v.yeni) || !/[A-ZÇĞİÖŞÜ]/.test(v.yeni)) st.passErr = 'Büyük harf, küçük harf ve rakam kullanın.';
      else if (v.yeni !== v.yeni2) st.passErr = 'İki yeni şifre aynı değil.';
      if (!st.passErr) { st.pass = v.yeni; st.passOk = true; }
      ctx.emit('ds-pass', { ok: !st.passErr });
      ctx.refresh();
      return;
    }
    if (a === 'devout' || a === 'alldevout') {
      const out = st.devices.filter((d) => !d.now && (a === 'alldevout' || d.id === arg));
      st.devices = st.devices.filter((d) => !out.includes(d));
      ctx.emit('ds-device-out', { ids: out.map((d) => d.id), unknown: out.some((d) => d.unknown), left: st.devices.length });
      ctx.refresh();
    }
  },
};

function post(p, userIni = 'S') {
  return `<article class="ds-post mine"><header>${avHtml('me', '', userIni)}<div class="ds-post-meta"><b>Siz</b><small>${p.when} · ${KITLE[p.kitle]?.[1] || ''}${p.konum ? ' · Çınar Mahallesi, İstanbul' : ''}</small></div></header><p class="ds-post-txt">${esc(p.text)}</p></article>`;
}
function codesHtml(st) {
  return `<div class="ds-codes"><h2>${IC.key} Yedek kodlarınız</h2><p>Telefonunuz kaybolur ya da bozulursa bu kodlarla girersiniz. Her kod <b>bir kez</b> kullanılır. İndirip saklayın ya da bir kâğıda yazıp evde güvenli bir yere koyun.</p>
    <ol>${st.backup.map((b) => `<li class="${st.used?.includes(b) ? 'used' : ''}">${b}</li>`).join('')}</ol><button type="button" class="ds-btn" data-act="dlcodes">${IC.dl} Yedek kodları indir (.txt)</button></div>`;
}

export const SOSYAL_SITES = { [DOST_HOST]: DOST };
