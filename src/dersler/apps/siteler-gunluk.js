// Günlük işlerin yapıldığı örnek siteler: e-Devlet (giriş, hizmet arama, barkodlu belge, belge doğrulama),
// hastane randevusu (zorunlu alanlı form), internetten alışveriş (sepet, adres, kapıda/kartla ödeme, 3D Secure kodu,
// sipariş takibi) ve görüntülü görüşme (kamera/mikrofon izni, sessize alma, sohbet). Hepsi uydurmadır.
// render(path, q, ctx) sayfayı çizer; act(ad, formDeğerleri, ctx, düğme) data-act düğmelerine ve formlarına cevap verir.
// ctx.state her sitenin kendi bilgisidir (giriş yapıldı mı, sepet…); masaüstü sıfırlanınca silinir.
import { esc, setCookie } from './util.js';
import { FOTOLAR } from './fotolar.js';

const page = (title, html, cls = '') => ({ title, html: `<div class="wp ${cls}">${html}</div>` });
const tl = (n) => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
const code = (n) => String(Math.floor(10 ** (n - 1) + Math.random() * 9 * 10 ** (n - 1)));
const digits = (s) => String(s || '').replace(/\D/g, '');
// Hata iletileri: alanın altında kırmızı yazı
const errOf = (st, k) => (st.err?.[k] ? `<small class="wf-err">⚠ ${st.err[k]}</small>` : '');
const errTop = (st) => (st.err && Object.keys(st.err).length ? '<div class="wf-errtop">⚠ Lütfen kırmızıyla işaretli alanları düzeltin.</div>' : '');
const val = (st, k) => esc(st.form?.[k] ?? '');

// Satır içi SVG ikon yardımcısı (tümü çevrimdışı)
const ic = (d, cls = '', vb = '0 0 24 24', fill = 'none', sw = 1.9) =>
  `<svg class="${cls}" viewBox="${vb}" fill="${fill}" stroke="${fill === 'none' ? 'currentColor' : 'none'}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

export const KURS_TC = '12345678950';
export const KURS_SIFRE = 'Kurs2026';
// “İlk e-Devlet şifrenizi alın” dersi: state.ilk varken yalnızca zarftaki geçici şifre geçer, ardından yeni şifre istenir
export const ZARF_SIFRE = '582047';
// Yeni şifre kuralları (alıştırma): hata metni ya da ''
export function yeniSifreHata(a, b) {
  if (!a) return 'Yeni şifrenizi yazın.';
  if (a.length < 8) return 'Şifre en az 8 karakter olmalı.';
  if (!/\p{L}/u.test(a) || !/\d/.test(a)) return 'Şifrede hem harf hem rakam olmalı.';
  if (a === ZARF_SIFRE || a.includes(ZARF_SIFRE)) return 'Zarftaki geçici şifreyi kullanmayın; yeni bir şifre seçin.';
  if (a.includes(KURS_TC) || /1234|0123|abcd|qwer/i.test(a)) return 'Şifre çok kolay tahmin edilir (T.C. no, 1234, abcd gibi). Başka bir şifre seçin.';
  if (a !== b) return 'İki kutuya yazdığınız şifreler aynı değil. İkisini de dikkatle yeniden yazın.';
  return '';
}
export const TEST_KART = '4242 4242 4242 4242';

// ======================================================================= e-Devlet
const SERVICES = [
  { id: 'yerlesim', name: 'Yerleşim Yeri (İkametgâh) ve Diğer Adres Belgesi Sorgulama', kurum: 'Nüfus ve Vatandaşlık İşleri Genel Müdürlüğü', keys: ['ikametgah', 'ikametgâh', 'yerleşim', 'yerlesim', 'adres', 'ikamet'], belge: true },
  { id: 'sgk', name: 'SGK Tescil ve Hizmet Dökümü', kurum: 'Sosyal Güvenlik Kurumu', keys: ['sgk', 'hizmet', 'döküm', 'dokum', 'sigorta', 'emekli'], belge: true },
  { id: 'adli', name: 'Adli Sicil Kaydı (Sabıka Kaydı) Sorgulama', kurum: 'Adalet Bakanlığı', keys: ['sabıka', 'sabika', 'adli', 'sicil'], belge: true },
  { id: 'recete', name: 'Reçete Bilgilerim', kurum: 'Sağlık Bakanlığı', keys: ['reçete', 'recete', 'ilaç', 'ilac'] },
  { id: 'arac', name: 'Adıma Kayıtlı Araç Sorgulama', kurum: 'Emniyet Genel Müdürlüğü', keys: ['araç', 'arac', 'araba', 'plaka'] },
  { id: 'emekli', name: 'SGK Emekli Aylık Bilgileri', kurum: 'Sosyal Güvenlik Kurumu', keys: ['emekli', 'aylık', 'maaş', 'maas', 'kesinti'] },
  { id: 'hat', name: 'Mobil Hat Sorgulama (Adıma Kayıtlı Hatlar)', kurum: 'Bilgi Teknolojileri ve İletişim Kurumu', keys: ['hat', 'telefon', 'gsm', 'numara', 'operatör'] },
  { id: 'sirket', name: 'Şirket Ortaklık Bilgileri (Adıma Kayıtlı Şirketler)', kurum: 'Ticaret Bakanlığı', keys: ['şirket', 'sirket', 'ortak', 'ticaret'] },
];

const ED_ICONS = {
  yerlesim: ic('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M9.5 20v-6h5v6"/>'),
  sgk: ic('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/>'),
  adli: ic('<path d="M12 3v18"/><path d="M5 7h14"/><path d="M6 7l-2.5 5.5a3 3 0 0 0 5 0z"/><path d="M18 7l-2.5 5.5a3 3 0 0 0 5 0z"/><path d="M8 21h8"/>'),
  recete: ic('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 8v6M9 11h6"/><path d="M8 17h8"/>'),
  arac: ic('<path d="M5 11l2-5h10l2 5"/><rect x="3" y="11" width="18" height="6" rx="2"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/>'),
  emekli: ic('<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 12h.01M18 12h.01"/>'),
  hat: ic('<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/><path d="M10 7.5a3 3 0 0 1 4 0"/>'),
  sirket: ic('<path d="M3 21h18"/><path d="M5 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16"/><path d="M15 9h3a1 1 0 0 1 1 1v11"/><path d="M8.5 8h.01M11.5 8h.01M8.5 12h.01M11.5 12h.01M8.5 16h.01M11.5 16h.01"/>'),
  dogrula: ic('<path d="M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2"/><path d="M8 8v8M11 8v8M14 8v8M16 8v8"/>'),
};

const ED_LOGO_SVG = `<svg class="ed-emblem" viewBox="0 0 44 44" aria-hidden="true">
  <rect x="2" y="2" width="40" height="40" rx="11" fill="#c8102e"/>
  <rect x="4.5" y="4.5" width="35" height="35" rx="8.5" fill="none" stroke="#ffffff55" stroke-width="1"/>
  <path d="M26.5 14.5a9.2 9.2 0 1 0 0 15 7.4 7.4 0 1 1 0-15z" fill="#fff"/>
  <path d="m28.5 18.6.9 2.6 2.7.1-2.1 1.6.7 2.6-2.2-1.5-2.2 1.5.7-2.6-2.1-1.6 2.7-.1z" fill="#fff"/>
  <path d="M14 33.5h16" stroke="#ffffffcc" stroke-width="1.6" stroke-linecap="round"/>
</svg>`;

const ED_PHONE_IC = ic('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>', 'ed-ico-xs');
const ED_SEARCH_IC = ic('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', 'ed-ico-sm');
const ED_LOCK_IC = ic('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', 'ed-ico-sm');
const ED_CHEV_IC = ic('<path d="m9 18 6-6-6-6"/>', 'ed-chev');
const ED_HERO_PATTERN = `<svg class="ed-hero-pat" viewBox="0 0 800 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <g fill="none" stroke="#ffffff" stroke-opacity="0.06" stroke-width="1.2">
    <circle cx="680" cy="70" r="140"/><circle cx="680" cy="70" r="210"/><circle cx="680" cy="70" r="280"/>
    <path d="M0 290 Q200 180 400 260 T800 200"/>
    <path d="M0 320 Q220 220 440 290 T800 240"/>
    <path d="M90 320V160a45 45 0 0 1 90 0v160"/>
    <path d="M210 320V190a38 38 0 0 1 76 0v130"/>
    <rect x="615" y="130" width="130" height="130" rx="24" transform="rotate(22 680 195)"/>
  </g>
</svg>`;

const ED_QUICK = [
  ['İkametgâh', 'www.turkiye.gov.tr/hizmet/yerlesim'],
  ['SGK Hizmet Dökümü', 'www.turkiye.gov.tr/hizmet/sgk'],
  ['Adli Sicil', 'www.turkiye.gov.tr/hizmet/adli'],
  ['Emekli Aylığı', 'www.turkiye.gov.tr/hizmet/emekli'],
  ['Mobil Hat', 'www.turkiye.gov.tr/hizmet/hat'],
];

// Belge vermeyen, bilgi gösteren hizmetler (14. hafta: emekli aylığı, kayıtlı hatlar, şirket ortaklığı)
const INFO = {
  emekli: `<table class="nb-tbl"><tr><th>Dönem</th><th>Aylık</th><th>Kesinti</th><th>Ödenen</th><th>Ödeme günü</th></tr>
    <tr><td>Ağustos 2026</td><td>15.240,00 ₺</td><td>-</td><td>15.240,00 ₺</td><td>17.08.2026</td></tr><tr><td>Eylül 2026</td><td>15.240,00 ₺</td><td>-</td><td>15.240,00 ₺</td><td>17.09.2026</td></tr>
    <tr class="hi"><td>Ekim 2026</td><td>15.240,00 ₺</td><td>1.250,00 ₺<br><small>Kredi taksiti (Bankam)</small></td><td>13.990,00 ₺</td><td>17.10.2026</td></tr></table>
    <p class="ed-note">Kesintilerin nedeni tabloda yazar. Tanımadığınız bir kesinti görürseniz <b>ALO 170</b>'i arayıp SGK'ya sorun.</p>`,
  hat: `<table class="nb-tbl"><tr><th>Operatör</th><th>Numara</th><th>Tür</th><th>Açılış tarihi</th></tr>
    <tr><td>Mavi GSM</td><td>0532 *** ** 17</td><td>Faturalı</td><td>14.05.2009</td></tr><tr><td>Yıldız Mobil</td><td>0505 *** ** 42</td><td>Hazır kart</td><td>02.11.2015</td></tr>
    <tr class="hi"><td>Hızlı Net</td><td>0551 *** ** 08</td><td>Faturalı</td><td>03.10.2026</td></tr></table>
    <p class="ed-note">⚠ Bilmediğiniz bir hat görürseniz dolandırıcılar adınıza hat çıkarmış olabilir: hemen o operatöre başvurup hattı kapattırın, gerekirse savcılığa şikâyette bulunun.</p>`,
  sirket: '<div class="ed-ok">✅ Adınıza kayıtlı bir şirket ya da şirket ortaklığı bulunmamaktadır.</div><p class="ed-note">Kimlik bilgileriniz ele geçirilirse adınıza şirket kurulup borç çıkarılabilir. Yılda bir kez bu sayfaya bakmak iyi bir alışkanlıktır.</p>',
};
const AMAC = ['Resmî kuruma verilecek', 'Bankaya verilecek', 'İşverene verilecek', 'Okula verilecek'];

const edHead = (st) => `<div class="ed-topbar"><span>T.C. Cumhurbaşkanlığı Dijital Dönüşüm Ofisi · Resmî Hizmet Kapısı</span><span class="ed-call">${ED_PHONE_IC} e-Devlet Çağrı Merkezi: <b>160</b></span></div>
  <header class="ed-head">
    <a class="ed-brand" data-href="www.turkiye.gov.tr">${ED_LOGO_SVG}<span><b>e-Devlet Kapısı</b><small>turkiye.gov.tr</small></span></a>
    <nav>
      <a data-href="www.turkiye.gov.tr">Ana Sayfa</a>
      <a data-href="www.turkiye.gov.tr/dogrula">Belge Doğrulama</a>
      ${st.user ? `<span class="ed-user"><i class="ed-uav">${esc((st.userName || 'K')[0].toUpperCase())}</i>${esc(st.userName)}</span><button type="button" class="ed-out" data-act="logout">Çıkış</button>` : '<a class="ed-girisbtn" data-href="www.turkiye.gov.tr/giris">Giriş Yap</a>'}
    </nav>
  </header>`;

const edCrumb = (label, mid = '') => `<nav class="ed-crumb" aria-label="Sayfa yolu"><a data-href="www.turkiye.gov.tr">Ana Sayfa</a><span>›</span>${mid ? `<span>${esc(mid)}</span><span>›</span>` : ''}<strong>${esc(label)}</strong></nav>`;

const edFoot = `<footer class="ed-foot">
  <div class="ed-foot-grid">
    <div>
      <div class="ed-fbrand">${ED_LOGO_SVG}<span><b>e-Devlet Kapısı</b><small>Bilgi ve İletişim Teknolojileri Kurumsal Platformu</small></span></div>
      <p>Kamu hizmetlerine güvenli, hızlı ve tek noktadan erişim sağlamak amacıyla hazırlanmış alıştırma benzetimidir.</p>
    </div>
    <div>
      <b>Yardım ve Destek</b>
      <ul><li>Alo 160 Çağrı Merkezi (7/24)</li><li>Erişilebilirlik Özellikleri</li><li>Sıkça Sorulan Sorular</li></ul>
    </div>
    <div>
      <b>Güvenlik ve Gizlilik</b>
      <ul><li>Gizlilik ve Güvenlik Bildirimi</li><li>Kullanım Şartları</li><li>Kişisel Verilerin Korunması</li></ul>
    </div>
  </div>
  <div class="ed-foot-bot"><span>© 2026 T.C. e-Devlet Kapısı · Tüm hakları saklıdır.</span><span>Alo 160 · Erişilebilirlik · Gizlilik</span></div>
</footer>`;

const searchBox = (q = '') => `<form class="ed-search" data-act="search">${ED_SEARCH_IC}<input name="q" value="${esc(q)}" placeholder="Merhaba, size nasıl yardım edebilirim?" autocomplete="off" aria-label="Hizmet ara"><button type="submit">Ara</button></form>`;

const BARKOD_SVG = '<svg width="180" height="36" viewBox="0 0 180 36" aria-hidden="true"><g fill="#111"><rect x="4" y="2" width="3" height="32"/><rect x="9" y="2" width="1.5" height="32"/><rect x="13" y="2" width="4" height="32"/><rect x="20" y="2" width="2" height="32"/><rect x="25" y="2" width="1.5" height="32"/><rect x="29" y="2" width="3.5" height="32"/><rect x="36" y="2" width="2" height="32"/><rect x="41" y="2" width="4" height="32"/><rect x="48" y="2" width="1.5" height="32"/><rect x="52" y="2" width="3" height="32"/><rect x="58" y="2" width="2" height="32"/><rect x="63" y="2" width="4" height="32"/><rect x="70" y="2" width="1.5" height="32"/><rect x="74" y="2" width="3" height="32"/><rect x="80" y="2" width="2" height="32"/><rect x="85" y="2" width="3.5" height="32"/><rect x="92" y="2" width="1.5" height="32"/><rect x="96" y="2" width="4" height="32"/><rect x="103" y="2" width="2" height="32"/><rect x="108" y="2" width="3" height="32"/><rect x="114" y="2" width="1.5" height="32"/><rect x="118" y="2" width="4" height="32"/><rect x="125" y="2" width="2" height="32"/><rect x="130" y="2" width="3.5" height="32"/><rect x="137" y="2" width="1.5" height="32"/><rect x="141" y="2" width="3" height="32"/><rect x="147" y="2" width="2" height="32"/><rect x="152" y="2" width="4" height="32"/><rect x="159" y="2" width="1.5" height="32"/><rect x="163" y="2" width="3" height="32"/><rect x="169" y="2" width="3" height="32"/></g></svg>';

function belgeHtml(svc, st, desk, barkod, amac) {
  const d = desk.now().toLocaleDateString('tr-TR');
  const body = {
    yerlesim: `<p>T.C. Kimlik No: <b>${KURS_TC.slice(0, 3)}******${KURS_TC.slice(-2)}</b></p><p>Adı Soyadı: <b>${esc(st.userName)}</b></p><p>Yerleşim yeri adresi: Çiçek Mah. Lale Sok. No: 5 İç Kapı No: 2, Merkez</p><p>Adrese giriş tarihi: 01.03.2018</p>`,
    sgk: '<p>Toplam hizmet gün sayısı: <b>7.845</b></p><p>İlk işe giriş tarihi: 15.09.1994</p><p>Son işyeri: Örnek Tekstil A.Ş.</p>',
    adli: '<p>Adli sicil kaydı: <b>Yoktur.</b></p><p>Arşiv kaydı: <b>Yoktur.</b></p>',
  }[svc.id];
  return `<p class="pdf-org">T.C.<br>${esc(svc.kurum)}</p><h3>${esc(svc.name.replace(/ Sorgulama$/, ''))} Belgesi</h3>${body}<p>Belgenin veriliş amacı: ${esc(amac)}</p>
    <p class="pdf-barkod">${BARKOD_SVG}<br>Barkod: <b>${barkod}</b> · ${d}</p><p class="pdf-small">Bu belgenin doğruluğunu turkiye.gov.tr adresinden <b>barkod numarası</b> ile kontrol edebilirsiniz.</p>`;
}

const EDEVLET = {
  name: 'e-Devlet Kapısı', secure: true,
  render(path, q, ctx) {
    const st = ctx.state, head = edHead(st);
    const edPage = (title, body) => page(title, `${head}${body}${edFoot}`, 'ed-site');
    // En son bakılan hizmet ya da arama: üstteki “Giriş yap”la girilirse oraya dönülür
    if (path !== '/giris' && path !== '/onay') st.came = /^\/(ara|hizmet\/)/.test(path) ? [path, q] : null;
    if (st.mustChange) {
      return edPage('e-Devlet Kapısı: Yeni şifre', `<div class="ed ed-login-wrap">${edCrumb('Yeni Şifre Belirleme', 'Kimlik Doğrulama')}<form class="ed-login" data-act="newpass">
        <div class="ed-login-stripe"></div>
        <div class="ed-login-body">
          <div class="ed-login-head">${ED_LOGO_SVG}<div><h1>Yeni şifrenizi belirleyin</h1><small>İlk giriş güvenlik adımı</small></div></div>
          <p>Zarftaki şifre <b>geçicidir</b>. Devam etmek için yalnızca sizin bileceğiniz yeni bir şifre belirleyin.</p>
          <ul class="ed-pass-rules"><li>En az 8 karakter, harf ve rakam birlikte (12 ve üzeri daha iyi)</li><li>Doğum tarihiniz, T.C. numaranız, 1234 gibi kolay şeyler olmasın</li><li>Zarftaki şifreyle aynı olmasın</li></ul>
          ${st.err?.yeni ? `<div class="wf-errtop">⚠ ${st.err.yeni}</div>` : ''}
          <label>Yeni şifre<input name="s1" type="password" autocomplete="off"></label>
          <label>Yeni şifre (tekrar)<input name="s2" type="password" autocomplete="off"></label>
          <button class="ed-btn">Şifremi Değiştir</button>
          <p class="ed-small">Alıştırma kuralları. Gerçek sitede kurallar bu ekranda yazar; onlara uyun.</p>
        </div>
      </form></div>`);
    }
    if (path === '/onay') {
      if (!st.user || st.back !== 'enabiz') return edPage('e-Devlet Kapısı', `<div class="ed">${edCrumb('Uygulama Onayı')}<div class="ed-panel"><h1>Bekleyen bir istek yok</h1><p>Başka bir uygulamadan gelen bir giriş isteği görünmüyor.</p><a class="ed-btn ghost" data-href="www.turkiye.gov.tr">Ana sayfaya dön</a></div></div>`);
      return edPage('e-Devlet Kapısı: Onay', `<div class="ed">${edCrumb('e-Nabız Giriş Onayı', 'Kimlik Doğrulama')}<div class="ed-panel">
        <div class="ed-phead"><span class="ed-icbox">${ED_LOCK_IC}</span><div><h1>e-Nabız kimliğinizi öğrenmek istiyor</h1><p class="ed-kurum">T.C. Sağlık Bakanlığı · Güvenli kimlik aktarımı</p></div></div>
        <p>e-Nabız uygulamasına giriş yapabilmeniz için aşağıdaki bilgileriniz <b>e-Devlet</b> tarafından e-Nabız'a aktarılacak:</p>
        <ul class="ed-sharelist"><li>T.C. Kimlik Numarası</li><li>Ad ve soyad</li></ul>
        <p class="ed-note">Şifreniz e-Nabız'a <b>verilmez</b>. Yalnızca beklediğiniz bir uygulamaysa onaylayın.</p>
        <div class="ed-actions"><button type="button" class="ed-btn" data-act="consent">Onayla ve e-Nabız'a dön</button><button type="button" class="ed-btn ghost" data-act="consentNo">Vazgeç</button></div>
      </div></div>`);
    }
    if (path === '/giris') {
      const geldi = st.back === 'enabiz' ? '<div class="ed-note">🩺 <b>e-Nabız</b> sizi buraya yönlendirdi. Kimliğinizi yalnızca e-Devlet doğrular; şifrenizi e-Nabız görmez. Adres çubuğunda <b>turkiye.gov.tr</b> yazdığına dikkat edin.</div>' : '';
      return edPage('e-Devlet Kapısı: Giriş', `<div class="ed ed-login-wrap">
        <form class="ed-login" data-act="login">
          <div class="ed-login-stripe"></div>
          <div class="ed-login-head">${ED_LOGO_SVG}<div><h1>Kimlik Doğrulama Sistemi</h1><small>giris.turkiye.gov.tr · Güvenli Giriş</small></div></div>
          <div class="ed-tabs" role="tablist" aria-label="Doğrulama yöntemleri">
            <b role="tab" aria-selected="true" class="on">e-Devlet Şifresi</b>
            <span role="tab" aria-selected="false">Mobil İmza</span>
            <span role="tab" aria-selected="false">e-İmza</span>
            <span role="tab" aria-selected="false">T.C. Kimlik Kartı</span>
            <span role="tab" aria-selected="false">İnternet Bankacılığı</span>
          </div>
          <div class="ed-login-body">
            ${geldi}
            <div class="ed-secbox">${ED_LOCK_IC}<div><b>Güvenlik Uyarısı:</b> Adres çubuğunda <b>turkiye.gov.tr</b> yazdığından emin olun. Resmî e-Devlet Kapısı sizden e-posta veya telefonla şifre istemez.</div></div>
            ${errTop(st)}
            <label>T.C. Kimlik No<input name="tc" inputmode="numeric" maxlength="11" placeholder="11 haneli T.C. Kimlik Numaranız" autocomplete="off" value="${val(st, 'tc')}"></label>${errOf(st, 'tc')}
            <label>e-Devlet Şifresi<input name="sifre" type="password" placeholder="e-Devlet şifreniz" autocomplete="off"></label>${errOf(st, 'sifre')}
            <button class="ed-btn">Giriş Yap</button>
            ${st.flash ? `<div class="ed-ok">${st.flash}</div>` : ''}
            <p class="ed-small">e-Devlet şifreniz yoksa kimliğinizle PTT şubelerinden alabilirsiniz. Şifrenizi kimseyle paylaşmayın.</p>
          </div>
        </form>
      </div>`);
    }
    if (path === '/cikis') return edPage('e-Devlet Kapısı', `<div class="ed">${edCrumb('Güvenli Çıkış')}<div class="ed-panel ed-exit">
      <div class="ed-ok"><b>Güvenli çıkış yaptınız.</b><br>Oturumunuz başarıyla sonlandırıldı.</div>
      <p>Ortak kullanılan bilgisayarlarda işiniz bitince her zaman <b>Çıkış</b> yapın ve tarayıcı sekmesini kapatın.</p>
      <div class="ed-actions"><a class="ed-btn" data-href="www.turkiye.gov.tr">Ana Sayfaya Dön</a><a class="ed-btn ghost" data-href="www.turkiye.gov.tr/giris">Yeniden Giriş Yap</a></div>
    </div></div>`);
    if (path === '/ara') {
      const t = q.toLocaleLowerCase('tr');
      const hits = SERVICES.filter((s) => s.keys.some((k) => t.includes(k) || k.includes(t)) || s.name.toLocaleLowerCase('tr').includes(t));
      return edPage(`${q} - e-Devlet`, `<div class="ed">${edCrumb(`Arama: ${q}`, 'e-Hizmetler')}
        <div class="ed-phead ed-phead-search"><h1>Arama Sonuçları</h1>${searchBox(q)}<p class="ed-kurum">“${esc(q)}” için <b>${hits.length}</b> hizmet bulundu</p></div>
        <div class="ed-rows">${hits.map((s) => `<a class="ed-row" data-href="www.turkiye.gov.tr/hizmet/${s.id}"><span class="ed-icbox">${ED_ICONS[s.id]}</span><span class="ed-rtxt"><b>${esc(s.name)}</b><small>${esc(s.kurum)}</small></span>${ED_CHEV_IC}</a>`).join('') || '<div class="ed-panel"><p>Hizmet bulunamadı. “ikametgâh”, “sgk” veya “adli sicil” gibi başka bir kelimeyle arayın.</p></div>'}</div></div>`);
    }
    const m = path.match(/^\/hizmet\/(\w+)/);
    if (m) {
      const svc = SERVICES.find((s) => s.id === m[1]);
      if (!svc) return edPage('Sayfa bulunamadı', `<div class="ed">${edCrumb('404')}<div class="ed-panel"><h1>404 · Sayfa bulunamadı</h1><a class="ed-btn ghost" data-href="www.turkiye.gov.tr">Ana sayfaya dön</a></div></div>`);
      const phead = `<div class="ed-phead"><span class="ed-icbox">${ED_ICONS[svc.id]}</span><div><h1>${esc(svc.name)}</h1><p class="ed-kurum">${esc(svc.kurum)}</p></div></div>`;
      if (!st.user) {
        return edPage(svc.name, `<div class="ed">${edCrumb(svc.name, svc.kurum)}<div class="ed-panel">${phead}
          <div class="ed-secbox">${ED_LOCK_IC}<div>Bu hizmeti kullanabilmek için kimliğinizi doğrulamanız ve <b>giriş yapmanız</b> gerekmektedir.</div></div>
          <div class="ed-actions"><button type="button" class="ed-btn" data-act="needLogin" data-next="${path}">Giriş Yap</button><a class="ed-btn ghost" data-href="www.turkiye.gov.tr">Ana sayfaya dön</a></div></div></div>`);
      }
      const doc = st.docs?.[svc.id];
      if (!svc.belge) {
        if (INFO[svc.id]) setTimeout(() => ctx.emit('edevlet-view', { svc: svc.id }), 0);
        return edPage(svc.name, `<div class="ed">${edCrumb(svc.name, svc.kurum)}<div class="ed-panel">${phead}${INFO[svc.id] || '<p>Bu hizmette kayıtlı bilgi bulunmamaktadır.</p>'}</div></div>`);
      }
      return edPage(svc.name, `<div class="ed">${edCrumb(svc.name, svc.kurum)}<div class="ed-panel">${phead}
        ${doc ? `<div class="ed-ok"><b>✅ Belgeniz oluşturuldu.</b><br>Barkod numarası: <b>${doc.barkod}</b></div>
          <div class="ed-actions"><button type="button" class="ed-btn" data-act="dl" data-svc="${svc.id}">📄 Belgeyi indir (PDF)</button>
          <a class="ed-btn ghost" data-href="www.turkiye.gov.tr/belge/${svc.id}">👁 Belgeyi görüntüle</a></div>
          <p class="ed-small">Belgeyi yazdırıp götürebilir ya da e-postayla gönderebilirsiniz. Alan kurum barkoddan doğruluğunu kontrol eder.</p>`
        : `<form class="ed-form" data-act="make" data-svc="${svc.id}">${errTop(st)}<fieldset><legend>Belge kimin için?</legend><label><input type="radio" name="kim" value="kendim" checked> Kendim</label><label><input type="radio" name="kim" value="hane"> Hane halkımdan biri</label></fieldset>
          <label>Belge nereye verilecek?<select name="amac"><option value="">Seçiniz</option>${AMAC.map((a) => `<option>${a}</option>`).join('')}</select></label>${errOf(st, 'amac')}
          <button class="ed-btn">Belge Oluştur</button></form>`}</div></div>`);
    }
    const bm = path.match(/^\/belge\/(\w+)/);
    if (bm) {
      // Belge önizlemesi: hizmet sayfasından ayrı ekran; indirilen PDF'nin birebir görünümü
      const svc = SERVICES.find((s) => s.id === bm[1]);
      const doc = svc && st.docs?.[svc.id];
      if (!doc) return edPage('Belge bulunamadı', `<div class="ed">${edCrumb('Belge Önizleme')}<div class="ed-panel"><h1>Belge bulunamadı</h1><p class="ed-note">Önce hizmeti açıp <b>Belge Oluştur</b>'a basın; oluşturulan belgeyi buradan görüntüleyebilirsiniz.</p></div></div>`);
      setTimeout(() => ctx.emit('edevlet-doc-view', { svc: svc.id }), 0);
      return edPage(`${svc.name} (önizleme)`, `<div class="ed">${edCrumb('Belge Önizleme', svc.kurum)}<div class="ed-panel">
        <div class="ed-phead"><span class="ed-icbox">${ED_ICONS[svc.id]}</span><div><h1>${esc(svc.name.replace(/ Sorgulama$/, ''))} Belgesi</h1><p class="ed-kurum">${esc(svc.kurum)} · Barkodlu belge önizlemesi</p></div></div>
        <div class="pdf-doc ed-prev">${belgeHtml(svc, st, ctx.desk, doc.barkod, doc.amac)}</div>
        <div class="ed-actions"><button type="button" class="ed-btn" data-act="dl" data-svc="${svc.id}">📄 Belgeyi indir (PDF)</button>
        <a class="ed-btn ghost" data-href="www.turkiye.gov.tr/hizmet/${svc.id}">Hizmet sayfasına dön</a></div>
        <p class="ed-small">Önizleme yazdırılacak belgenin aynısıdır: adı soyadı, kurum, amaç ve barkod numarası belgede yazar.</p></div></div>`);
    }
    if (path === '/dogrula') {
      const r = st.verify;
      return edPage('Barkodlu Belge Doğrulama', `<div class="ed">${edCrumb('Barkodlu Belge Doğrulama')}<div class="ed-panel">
        <div class="ed-phead"><span class="ed-icbox">${ED_ICONS.dogrula}</span><div><h1>Barkodlu Belge Doğrulama</h1><p class="ed-kurum">Size verilen bir e-Devlet belgesinin gerçek olup olmadığını kontrol edin</p></div></div>
        <form class="ed-form" data-act="verify"><label>Barkod numarası<input name="barkod" autocomplete="off" placeholder="NVI-0000-0000" value="${esc(r?.barkod || '')}"></label><button class="ed-btn">Doğrula</button></form>
        ${r ? (r.ok ? `<div class="ed-ok">✅ Bu belge gerçektir: ${esc(r.name)}</div>` : '<div class="ed-bad">❌ Bu barkodla bir belge bulunamadı. Belge sahte olabilir.</div>') : ''}</div></div>`);
    }
    return edPage('e-Devlet Kapısı', `<section class="ed-hero">${ED_HERO_PATTERN}<div class="ed-hero-in">
        ${st.user ? `<h1>Hoş geldiniz, ${esc(st.userName)}</h1><p class="ed-hero-sub">Kamu hizmetlerinize güvenle ve tek noktadan ulaşın.</p>` : '<h1>Merhaba, size nasıl yardım edebilirim?</h1><p class="ed-hero-sub">Kamu hizmetlerine hızlı, güvenli ve tek noktadan erişim.</p>'}
        ${searchBox()}
        <div class="ed-quick"><span>Sık arananlar:</span>${ED_QUICK.map(([lbl, href]) => `<a data-href="${href}">${lbl}</a>`).join('')}</div>
      </div></section>
      <div class="ed-catbar"><div class="ed-catbar-in">
        <a class="ed-ctab on" data-href="www.turkiye.gov.tr">e-Hizmetler</a>
        <span class="ed-ctab">Kurumlar</span>
        <span class="ed-ctab">Belediyeler</span>
        <span class="ed-ctab">Firmalar</span>
        <span class="ed-ctab">Üniversiteler</span>
      </div></div>
      <div class="ed">
        <div class="ed-sec-head"><h2>En Çok Kullanılan Hizmetler</h2><small>${SERVICES.length + 1} popüler işlem</small></div>
        <div class="ed-grid">${SERVICES.map((s) => `<a class="ed-card" data-href="www.turkiye.gov.tr/hizmet/${s.id}"><span class="ed-icbox">${ED_ICONS[s.id]}</span><span class="ed-ctxt"><b>${esc(s.name)}</b><small>${esc(s.kurum)}</small></span>${ED_CHEV_IC}</a>`).join('')}<a class="ed-card" data-href="www.turkiye.gov.tr/dogrula"><span class="ed-icbox dogrula">${ED_ICONS.dogrula}</span><span class="ed-ctxt"><b>Barkodlu Belge Doğrulama</b><small>Size verilen bir belgenin gerçek olup olmadığını kontrol edin</small></span>${ED_CHEV_IC}</a></div>
        ${st.user ? '' : '<div class="ed-note ed-home-note">Hizmetlerin çoğu için <b>Giriş Yap</b> gerekir. e-Devlet şifrenizi kimliğinizle PTT şubelerinden alabilirsiniz.</div>'}
        <div class="ed-stats">
          <div><strong>65+ Milyon</strong><span>Kullanıcı</span></div>
          <div><strong>8.000+</strong><span>Hizmet</span></div>
          <div><strong>1.000+</strong><span>Kurum</span></div>
          <div><strong>7/24</strong><span>Kesintisiz Erişim</span></div>
        </div>
      </div>`);
  },
  act(a, v, ctx, el) {
    const st = ctx.state;
    st.err = {};
    if (a === 'search') { if (v.q) { ctx.emit('edevlet-search', { q: v.q }); ctx.go('/ara', v.q); } return; }
    if (a === 'needLogin') { st.next = el.dataset.next; ctx.go('/giris'); return; }
    if (a === 'login') {
      st.form = { tc: v.tc };
      const tc = digits(v.tc);
      if (tc.length !== 11) st.err.tc = 'T.C. Kimlik Numarası 11 haneli olmalıdır.';
      if (!v.sifre) st.err.sifre = 'Şifrenizi yazın.';
      else if (!st.err.tc) {
        // Dersin durumuna göre geçerli şifre: zarftaki (ilk giriş), kişinin belirlediği yeni şifre ya da kursun şifresi
        const dogru = st.ilk ? ZARF_SIFRE : st.sifre || KURS_SIFRE;
        if (st.sifre && v.sifre === ZARF_SIFRE) st.err.sifre = 'Bu, zarftaki geçici şifre; artık geçersiz. Kendi belirlediğiniz yeni şifreyi yazın.';
        else if (tc !== KURS_TC || v.sifre !== dogru) st.err.sifre = 'T.C. Kimlik Numarası veya şifre hatalı. (Büyük-küçük harfe dikkat edin.)';
      }
      st.flash = '';
      ctx.emit('edevlet-login', { ok: !Object.keys(st.err).length, zarf: !!st.ilk, yeni: !!st.sifre });
      if (!Object.keys(st.err).length && st.ilk) { st.mustChange = true; st.form = {}; ctx.refresh(); return; }
      if (Object.keys(st.err).length) { ctx.refresh(); return; }
      st.user = true;
      st.userName = ctx.desk.settings.user;
      st.form = {};
      const [np, nq] = st.back === 'enabiz' ? ['/onay', ''] : st.next ? [st.next, ''] : st.came || ['/', ''];
      st.next = null;
      st.came = null;
      ctx.go(np, nq);
      return;
    }
    if (a === 'consent' || a === 'consentNo') {
      const ok = a === 'consent';
      if (ok) { const nb = (ctx.webData.webState['enabiz.gov.tr'] ||= {}); nb.user = true; nb.name = st.userName; }
      st.back = null;
      ctx.emit(ok ? 'nabiz-login' : 'nabiz-login-cancel', { ok });
      ctx.visit('enabiz.gov.tr', '/');
      return;
    }
    if (a === 'newpass') {
      const err = yeniSifreHata(v.s1 || '', v.s2 || '');
      ctx.emit('edevlet-newpass', { ok: !err, err });
      if (err) { st.err.yeni = err; ctx.refresh(); return; }
      Object.assign(st, { sifre: v.s1, ilk: false, mustChange: false, user: true, userName: ctx.desk.settings.user, form: {} });
      ctx.go('/');
      return;
    }
    if (a === 'logout') { st.user = false; st.mustChange = false; st.back = null; ctx.emit('edevlet-logout'); ctx.go('/cikis'); return; }
    if (a === 'make') {
      if (!v.amac) { st.err.amac = 'Belgenin nereye verileceğini seçin.'; ctx.emit('edevlet-form-error'); ctx.refresh(); return; }
      const id = el.dataset.svc;
      (st.docs ||= {})[id] = { barkod: `NVI-${code(4)}-${code(4)}`, amac: v.amac };
      ctx.emit('edevlet-doc', { svc: id });
      ctx.refresh();
      return;
    }
    if (a === 'dl') {
      const svc = SERVICES.find((s) => s.id === el.dataset.svc), doc = st.docs[svc.id];
      const name = { yerlesim: 'yerlesim_yeri_belgesi.pdf', sgk: 'hizmet_dokumu.pdf', adli: 'adli_sicil_kaydi.pdf' }[svc.id];
      ctx.download(name, { html: belgeHtml(svc, st, ctx.desk, doc.barkod, doc.amac), barkod: doc.barkod });
      ctx.emit('edevlet-download', { svc: svc.id, name });
      return;
    }
    if (a === 'verify') {
      const b = (v.barkod || '').toUpperCase().replace(/\s/g, '');
      const hit = Object.entries(st.docs || {}).find(([, d]) => d.barkod === b);
      st.verify = { barkod: b, ok: !!hit, name: hit && SERVICES.find((s) => s.id === hit[0]).name.replace(/ Sorgulama$/, '') };
      ctx.emit('edevlet-verify', { ok: !!hit });
      ctx.refresh();
    }
  },
};

// ======================================================================= Hastane randevusu
const KLINIK = ['Aile Hekimliği', 'Dahiliye (İç Hastalıkları)', 'Göz Hastalıkları', 'Kulak Burun Boğaz', 'Kardiyoloji', 'Ortopedi'];
const HASTANE = ['Ankara Şehir Hastanesi', 'İstanbul Başakşehir Şehir Hastanesi', 'İzmir Tepecik Eğitim ve Araştırma Hastanesi', 'Bursa Şehir Hastanesi'];
const SAAT = [['09:00', 1], ['09:20', 0], ['10:40', 1], ['11:00', 0], ['14:00', 1], ['15:20', 1]];
function days(desk) {
  const out = [];
  const d = new Date(desk.now());
  while (out.length < 5) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) out.push(new Date(d)); }
  return out;
}
const dayLabel = (d) => d.toLocaleDateString('tr-TR', { weekday: 'short', day: 'numeric', month: 'long' });

const MH_LOGO_SVG = `<svg class="mh-logo" viewBox="0 0 44 44" aria-hidden="true">
  <rect x="2" y="2" width="40" height="40" rx="12" fill="#00897b"/>
  <path d="M15 11v8a7 7 0 0 0 14 0v-8" fill="none" stroke="#fff" stroke-width="2.7" stroke-linecap="round"/>
  <path d="M22 26v4a4 4 0 0 0 8 0v-2" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="30" cy="25" r="3" fill="#fff"/>
  <circle cx="15" cy="11" r="2" fill="#fff"/><circle cx="29" cy="11" r="2" fill="#fff"/>
  <circle cx="36" cy="8" r="5" fill="#d32f2f" stroke="#fff" stroke-width="1.5"/>
</svg>`;
const MH_CAL_IC = ic('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/><path d="M8 14h3M13 14h3M8 17h3"/>');
const MH_LIST_IC = ic('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="4.5" cy="18" r="1.2" fill="currentColor" stroke="none"/>');
const MH_PULSE_IC = ic('<path d="M3 12h4l2.5-6 4 12 2.5-6h5"/>');
const MH_INFO_IC = ic('<circle cx="12" cy="12" r="9"/><path d="M12 10v6M12 7h.01"/>');

const MHRS = {
  name: 'Merkezi Hekim Randevu Sistemi', secure: true,
  render(path, q, ctx) {
    const st = ctx.state, f = st.form || {};
    const head = `<div class="mh-topbar"><span><i class="mh-reddot"></i>T.C. Sağlık Bakanlığı</span><span class="mh-alo-top">${ED_PHONE_IC} ALO 182 · 7/24 Randevu Hattı</span></div>
      <header class="mh-head">
        <a class="mh-brand" data-href="www.mhrs.gov.tr">${MH_LOGO_SVG}<span><b>MHRS</b><small>Merkezi Hekim Randevu Sistemi</small></span></a>
        <nav><a data-href="www.mhrs.gov.tr" class="${path === '/' ? 'on' : ''}">Ana Sayfa</a><a data-href="www.mhrs.gov.tr/randevu" class="${path === '/randevu' ? 'on' : ''}">Randevu Al</a><a data-href="www.mhrs.gov.tr/randevularim" class="${path === '/randevularim' ? 'on' : ''}">Randevularım</a></nav>
      </header>`;
    const foot = `<footer class="mh-foot">
      <div class="mh-foot-grid">
        <div><div class="mh-fbrand">${MH_LOGO_SVG}<span><b>MHRS</b><small>T.C. Sağlık Bakanlığı</small></span></div><p>Hastane ve aile hekimi randevularınızı güvenle planlayın.</p></div>
        <div><b>Hızlı Erişim</b><ul><li>Hastane Randevusu Al</li><li>Aile Hekimi Randevusu</li><li>e-Nabız Sağlık Sistemi</li></ul></div>
        <div><b>İletişim ve Bilgi</b><ul><li>ALO 182 Randevu Hattı</li><li>KVKK Aydınlatma Metni</li><li>Erişilebilirlik Desteği</li></ul></div>
      </div>
      <div class="mh-foot-bot"><span>© 2026 T.C. Sağlık Bakanlığı · Merkezi Hekim Randevu Sistemi</span><span>ALO 182 · KVKK</span></div>
    </footer>`;
    const mhCrumb = (lbl) => `<nav class="mh-crumb" aria-label="Sayfa yolu"><a data-href="www.mhrs.gov.tr">Ana Sayfa</a><span>›</span><strong>${esc(lbl)}</strong></nav>`;
    if (path === '/randevu') {
      const dd = days(ctx.desk);
      const sel = (name, list) => `<select name="${name}"><option value="">Seçiniz</option>${list.map((x) => `<option ${f[name] === x ? 'selected' : ''}>${x}</option>`).join('')}</select>`;
      return page('Randevu al - MHRS', `${head}<div class="ed">${mhCrumb('Randevu Al')}<form class="wf" data-act="book">
        <div class="mh-fhead"><span class="mh-icbox">${MH_CAL_IC}</span><div><h1>Hastane Randevusu Al</h1><p class="wf-req">* işaretli alanların doldurulması zorunludur.</p></div></div>
        ${errTop(st)}
        <div class="mh-fgrid">
          <div><label>T.C. Kimlik No *<input name="tc" maxlength="11" inputmode="numeric" placeholder="11 haneli T.C. no" autocomplete="off" value="${val(st, 'tc')}"></label>${errOf(st, 'tc')}</div>
          <div><label>Cep telefonu *<input name="tel" placeholder="05XX XXX XX XX" autocomplete="off" value="${val(st, 'tel')}"></label>${errOf(st, 'tel')}</div>
        </div>
        <div class="mh-fgrid">
          <div><label>Klinik (bölüm) *${sel('klinik', KLINIK)}</label>${errOf(st, 'klinik')}</div>
          <div><label>Hastane *${sel('hastane', HASTANE)}</label>${errOf(st, 'hastane')}</div>
        </div>
        <fieldset><legend>Gün *</legend><div class="wf-days">${dd.map((d, i) => `<label class="wf-chip"><input type="radio" name="gun" value="${i}" ${f.gun === String(i) ? 'checked' : ''}><span>${dayLabel(d)}</span></label>`).join('')}</div></fieldset>${errOf(st, 'gun')}
        <fieldset><legend>Saat * <small>(gri olanlar dolu)</small></legend><div class="wf-days">${SAAT.map(([s, free]) => `<label class="wf-chip ${free ? 'free' : 'full'}"><input type="radio" name="saat" value="${s}" ${free ? '' : 'disabled'} ${f.saat === s ? 'checked' : ''}><span>${s}</span></label>`).join('')}</div></fieldset>${errOf(st, 'saat')}
        <label class="wf-check"><input type="checkbox" name="kvkk" ${f.kvkk ? 'checked' : ''}> <span><u>Kişisel verilerin korunması aydınlatma metnini</u> okudum. *</span></label>${errOf(st, 'kvkk')}
        <button class="ed-btn">Randevuyu onayla</button></form></div>${foot}`, 'mh mh-site');
    }
    if (path === '/onay' && st.last) {
      const r = st.last;
      return page('Randevunuz alındı - MHRS', `${head}<div class="ed">${mhCrumb('Randevu Onayı')}<div class="mh-slip">
        <div class="ed-ok"><b>✅ Randevunuz alındı.</b><br>SMS bilgilendirmesi telefonunuza iletildi.</div>
        <div class="mh-kodbox"><small>Randevu kodu</small><strong>${r.kod}</strong></div>
        <dl class="mh-dl"><dt>Hastane</dt><dd>${esc(r.hastane)}</dd><dt>Klinik</dt><dd>${esc(r.klinik)}</dd><dt>Tarih ve saat</dt><dd>${esc(r.gun)} · ${r.saat}</dd></dl>
        <p class="ed-note">Randevu saatinden 15 dakika önce hastanede olun. Gidemeyecekseniz <b>Randevularım</b>’dan iptal edin; başka biri o saati kullanabilir.</p>
        <div class="mh-actions"><button type="button" class="ed-btn small" data-act="pdf">⬇ Randevu belgesini indir (PDF)</button><a class="ed-btn ghost small" data-href="www.mhrs.gov.tr/randevularim">Randevularıma Git</a></div>
      </div></div>${foot}`, 'mh mh-site');
    }
    if (path === '/randevularim') {
      const list = st.list || [];
      return page('Randevularım - MHRS', `${head}<div class="ed">${mhCrumb('Randevularım')}<div class="mh-fhead"><span class="mh-icbox">${MH_LIST_IC}</span><div><h1>Randevularım</h1><p class="wf-req">Aldığınız randevuları buradan takip edebilir veya iptal edebilirsiniz.</p></div></div>
        ${list.length ? `<div class="mh-list">${list.map((r, i) => `<div class="mh-row ${r.iptal ? 'off' : ''}"><div><b>${esc(r.gun)} · ${r.saat}</b><small>${esc(r.klinik)} · ${esc(r.hastane)}</small><em class="mh-rcode">Kod: ${r.kod}</em></div>${r.iptal ? '<span class="mh-badge-off">İptal edildi</span>' : `<button type="button" class="ed-btn small ghost-red" data-act="cancel" data-i="${i}">İptal et</button>`}</div>`).join('')}</div>` : '<div class="mh-empty"><p>Aktif randevunuz bulunmamaktadır.</p></div>'}
        <p class="mh-actions"><a class="ed-btn small" data-href="www.mhrs.gov.tr/randevu">＋ Yeni randevu al</a></p></div>${foot}`, 'mh mh-site');
    }
    return page('MHRS', `${head}<section class="mh-hero"><div class="mh-hero-in">
        <div class="mh-hero-txt">
          <span class="mh-pill"><i class="mh-reddot"></i> T.C. Sağlık Bakanlığı · ALO 182</span>
          <h1>Hastane ve Aile Hekimi Randevusu</h1>
          <p>Sağlık Bakanlığı’na bağlı hastanelerden ve aile hekimlerinden hızlıca randevu alın ya da <b>ALO 182</b>’yi arayın.</p>
          <div class="mh-hero-btns"><a class="ed-btn" data-href="www.mhrs.gov.tr/randevu">Hemen Randevu Al →</a><a class="mh-hbtn-alt" data-href="www.mhrs.gov.tr/randevularim">Randevularım</a></div>
        </div>
        <div class="mh-hero-card">
          <div class="mh-alo-big">${ED_PHONE_IC}<div><small>Randevu Hattı</small><strong>ALO 182</strong></div></div>
          <ol class="mh-mini-steps"><li><b>1</b> Hastane ve klinik seçin</li><li><b>2</b> Uygun gün ve saati belirleyin</li><li><b>3</b> Randevunuzu onaylayın</li></ol>
        </div>
      </div></section>
      <div class="ed"><div class="ed-grid">
        <a class="ed-card" data-href="www.mhrs.gov.tr/randevu"><span class="mh-icbox">${MH_CAL_IC}</span><b>Randevu Al</b><small>Hastane, bölüm, gün ve saat seçin</small></a>
        <a class="ed-card" data-href="www.mhrs.gov.tr/randevularim"><span class="mh-icbox">${MH_LIST_IC}</span><b>Randevularım</b><small>Aldığınız randevuları görüntüleyin veya iptal edin</small></a>
        <a class="ed-card" data-href="enabiz.gov.tr"><span class="mh-icbox blue">${MH_PULSE_IC}</span><b>e-Nabız’a Git</b><small>Reçete ve tahlil sonuçlarınızı inceleyin</small></a>
      </div>
      <div class="mh-info">${MH_INFO_IC}<div><b>Bilgilendirme:</b> Gidemeyeceğiniz randevuları en geç 1 saat öncesinden iptal etmeniz diğer hastaların sıra bulmasına yardımcı olur.</div></div></div>${foot}`, 'mh mh-site');
  },
  act(a, v, ctx, el) {
    const st = ctx.state;
    if (a === 'book') {
      st.form = v;
      const e = (st.err = {});
      if (digits(v.tc).length !== 11) e.tc = v.tc ? 'T.C. Kimlik Numarası 11 haneli olmalıdır.' : 'Bu alan zorunludur.';
      const tel = digits(v.tel);
      if (!tel) e.tel = 'Bu alan zorunludur.'; else if (!/^05\d{9}$/.test(tel)) e.tel = 'Telefon 05 ile başlamalı ve 11 haneli olmalı (05XX XXX XX XX).';
      for (const k of ['klinik', 'hastane']) if (!v[k]) e[k] = 'Lütfen seçin.';
      if (!v.gun) e.gun = 'Bir gün seçin.';
      if (!v.saat) e.saat = 'Bir saat seçin.';
      if (!v.kvkk) e.kvkk = 'Devam etmek için aydınlatma metnini onaylamalısınız.';
      ctx.emit('form-submit', { site: 'mhrs', errors: Object.keys(e) });
      if (Object.keys(e).length) { ctx.refresh(); return; }
      const r = { kod: 'R' + code(7), klinik: v.klinik, hastane: v.hastane, gun: dayLabel(days(ctx.desk)[+v.gun]), saat: v.saat };
      (st.list ||= []).push(r);
      st.last = r;
      st.form = {};
      ctx.desk.toast('SMS · MHRS', `${r.gun} ${r.saat} ${esc(r.klinik)} randevunuz alınmıştır. Kod: ${r.kod}`, '💬', 8000);
      ctx.emit('appointment', { ...r });
      ctx.go('/onay');
      return;
    }
    if (a === 'pdf') {
      const r = st.last;
      if (!r) return;
      ctx.download('randevu belgesi.pdf', { pages: [`<p class="pdf-org">T.C. SAĞLIK BAKANLIĞI<br>Merkezi Hekim Randevu Sistemi</p><h3>Randevu Belgesi</h3><p>Randevu kodu: <b>${r.kod}</b></p><p>Hastane: ${esc(r.hastane)}</p><p>Klinik: ${esc(r.klinik)}</p><p>Tarih ve saat: <b>${esc(r.gun)} · ${r.saat}</b></p><p class="pdf-small">Randevu saatinden 15 dakika önce hastanede olunuz. Kimliğinizi yanınızda getirin.</p>`] });
      ctx.emit('mhrs-pdf', { kod: r.kod });
      return;
    }
    if (a === 'cancel') {
      const r = st.list[+el.dataset.i];
      ctx.desk.dialogs.ask({ title: 'Randevu iptali', icon: '❓', text: `<b>${esc(r.gun)} ${r.saat}</b> tarihli randevunuz iptal edilsin mi?`, buttons: [['yes', 'Evet, iptal et'], ['no', 'Vazgeç', true]] }).then((ans) => {
        if (ans !== 'yes') return;
        r.iptal = true;
        ctx.emit('appointment-cancel', { kod: r.kod });
        ctx.refresh();
      });
    }
  },
};

// ======================================================================= Alışveriş
const URUNLER = [
  { id: 'tava', img: 'urun-tava', cat: 'Mutfak', name: 'Döküm tava (28 cm)', price: 649, stars: 4.6, desc: 'Isıyı eşit dağıtan döküm gövde; ocak, fırın ve kamp ateşinde kullanılır. Sapı ısınırsa bezle tutun.', oz: ['Çap: 28 cm', 'Ağırlık: 2,1 kg', 'Bulaşık makinesine uygun değil; elde yıkayın'] },
  { id: 'caydanlik', img: 'urun-caydanlik', cat: 'Mutfak', name: 'Çaydanlık takımı', price: 899, stars: 4.4, desc: 'Paslanmaz çelik alt ve üst demlik; indüksiyon dahil tüm ocaklarda kullanılır.', oz: ['Alt demlik: 1,6 L', 'Üst demlik: 0,9 L', 'İndüksiyon uyumlu'] },
  { id: 'sepet', img: 'urun-sepet', cat: 'Ev', name: 'Çamaşır sepeti', price: 229, stars: 4.1, desc: 'Kapalı, hasır görünümlü çamaşır sepeti; havalandırma delikleri kokuyu önler.', oz: ['Hacim: 45 L', 'Kapaklı', 'Katlanmaz'] },
  { id: 'ampul', img: 'urun-ampul', cat: 'Ev', name: 'LED ampul (4\'lü)', price: 159, stars: 4.7, desc: 'Gün ışığı renginde, 9 W LED ampul; eski 60 W akkor ampulün yerini tutar.', oz: ['Duy: E27', 'Işık: 806 lümen', 'Ömür: ~15.000 saat'] },
  { id: 'battaniye', img: 'urun-battaniye', cat: 'Ev', name: 'Pamuklu battaniye', price: 549, stars: 4.5, desc: 'Çift kişilik, %100 pamuk dokuma battaniye; dört mevsim kullanılır.', oz: ['Ölçü: 200 × 220 cm', '30°\'de yıkanabilir', 'Kurutma makinesine uygun'] },
  { id: 'termos', img: 'urun-termos', cat: 'Mutfak', name: 'Çelik termos', price: 389, stars: 4.3, desc: 'Çift cidarlı çelik termos; içeceği 12 saat sıcak, 24 saat soğuk tutar.', oz: ['Hacim: 1 L', 'Sızdırmaz kapak', 'Bardak kapaklı'] },
];
const KARGO = 39.9, KAPIDA = 19.9, BEDAVA = 900; // 649 ₺ tava + 159 ₺ ampul = 808 ₺ (kargo ücretli, 92 ₺ eksik); ampul 2 paket olunca 967 ₺ (bedava)
const total = (st) => (st.cart || []).reduce((s, c) => s + URUNLER.find((u) => u.id === c.id).price * c.n, 0);
const cargo = (st) => (total(st) >= BEDAVA ? 0 : KARGO);
const count = (st) => (st.cart || []).reduce((s, c) => s + c.n, 0);
const STAGES = ['Sipariş alındı', 'Hazırlanıyor', 'Kargoya verildi', 'Dağıtımda', 'Teslim edildi'];

const FP_LOGO_SVG = `<svg viewBox="0 0 36 36" aria-hidden="true"><rect x="2" y="2" width="32" height="32" rx="9" fill="#6d28d9"/><path fill="#fde68a" d="M9 13h18l1.6 15H7.4z"/><path stroke="#fff" fill="none" stroke-width="2.4" stroke-linecap="round" d="M13 13v-2a5 5 0 0 1 10 0v2"/><path stroke="#4c1d95" fill="none" stroke-width="2.2" stroke-linecap="round" d="M13 19q5 7 10 0"/></svg>`;
const FP_CART_IC = ic('<circle cx="9" cy="20" r="1.5" fill="currentColor" stroke="none"/><circle cx="18" cy="20" r="1.5" fill="currentColor" stroke="none"/><path d="M2 3h3l2.6 11.5a2 2 0 0 0 2 1.5h8.9a2 2 0 0 0 2-1.5L22 7H6"/>', 'fp-ico-sm');
const FP_TRUCK_IC = ic('<path d="M2 18V5h13v13H2zM15 9h4l3 4v5h-7"/><circle cx="6.5" cy="18.5" r="2.2"/><circle cx="18" cy="18.5" r="2.2"/>', 'fp-ico-sm');
const FP_SHIELD_IC = ic('<path d="M12 2 4 6v6c0 5 3.4 9.5 8 10 4.6-.5 8-5 8-10V6z"/><path d="m9 12 2 2 4-4"/>', 'fp-ico-sm');
const fpStars = (s) => `<span class="fp-stars" aria-label="${String(s).replace('.', ',')} yıldız">★ ${String(s).replace('.', ',')}</span>`;

const SHOP = {
  name: 'Fırsat Pazarı', secure: true, askNotify: true,
  render(path, q, ctx) {
    const st = ctx.state, f = st.form || {};
    const promo = `<div class="fp-promo"><span>${FP_TRUCK_IC} <b>${BEDAVA} ₺</b> ve üzeri kargo bedava</span><span>14 gün ücretsiz iade</span><span>${FP_SHIELD_IC} Güvenli alışveriş</span></div>`;
    const head = `${promo}<header class="pi-head fp-head">
      <a class="fp-logo" data-href="www.firsat-pazari.com.tr">${FP_LOGO_SVG}<span><b>Fırsat Pazarı</b><small>Ev & Mutfak Mağazası</small></span></a>
      <nav>
        <a data-href="www.firsat-pazari.com.tr">Ürünler</a>
        <a data-href="www.firsat-pazari.com.tr/siparisler">Siparişlerim</a>
        <a data-href="www.firsat-pazari.com.tr/sepet" class="fp-cart">${FP_CART_IC} Sepetim <b>${count(st)}</b></a>
      </nav>
    </header>`;
    const foot = `<footer class="fp-foot">
      <div class="fp-foot-grid">
        <div><div class="fp-fbrand">${FP_LOGO_SVG}<b>Fırsat Pazarı</b></div><p>Alıştırma amaçlı örnek mağazadır; gerçek ödeme alınmaz ve kişisel veri saklanmaz.</p></div>
        <div><b>Müşteri Hizmetleri</b><ul><li>Sipariş Takibi</li><li>Kolay İade ve Değişim</li><li>Kargo ve Teslimat</li></ul></div>
        <div><b>Güvenli Alışveriş</b><ul><li>3D Secure Doğrulama</li><li>256-bit SSL Bağlantı</li><li>Mesafeli Satış Sözleşmesi</li></ul></div>
      </div>
      <div class="fp-foot-bot"><span>© 2026 Fırsat Pazarı · Örnek E-Ticaret Sitesi</span><span>Güvenli Ödeme</span></div>
    </footer>`;
    const fpPage = (title, body, extra = '') => page(title, `${head}${body}${foot}`, `fp-site ${extra}`);
    const steps = (i) => `<ol class="fp-steps">${['Sepet', 'Adres', 'Ödeme', 'Onay'].map((s, j) => `<li class="${j <= i ? 'on' : ''}${j < i ? ' done' : ''}"><i>${j + 1}</i><span>${s}</span></li>`).join('')}</ol>`;
    const sum = () => `<div class="fp-sum"><h3>Sipariş Özeti</h3><div><span>Ürünler</span><b>${tl(total(st))}</b></div><div><span>Kargo</span><b>${cargo(st) ? tl(cargo(st)) : 'Bedava'}</b></div>${st.pay === 'kapida' ? `<div><span>Kapıda ödeme hizmet bedeli</span><b>${tl(KAPIDA)}</b></div>` : ''}<div class="fp-tot"><span>Toplam</span><b>${tl(total(st) + cargo(st) + (st.pay === 'kapida' ? KAPIDA : 0))}</b></div></div>`;
    if (path === '/sepet') {
      const cart = st.cart || [];
      return fpPage('Sepetim - Fırsat Pazarı', `<div class="pi fp-wrap">${steps(0)}<h1>Sepetim (${count(st)} ürün)</h1><a class="fp-continue" data-href="www.firsat-pazari.com.tr">← Ürünlere dön</a>${cart.length ? `<div class="fp-cart-grid">
        <div class="fp-cart-lines">${cart.map((c) => { const u = URUNLER.find((x) => x.id === c.id); return `<div class="fp-line"><img class="fp-limg" src="${FOTOLAR[u.img].src}" alt=""><div class="fp-lname"><b>${esc(u.name)}</b><small>${esc(u.cat)} · Hızlı Kargo</small></div>
          <span class="fp-qty"><button type="button" data-act="dec" data-id="${u.id}" title="Azalt" aria-label="${esc(u.name)} adedini azalt" ${c.n === 1 ? 'disabled' : ''}>−</button><span>${c.n}</span><button type="button" data-act="inc" data-id="${u.id}" title="Artır" aria-label="${esc(u.name)} adedini artır">+</button></span><strong class="fp-ltot">${tl(u.price * c.n)}</strong><button type="button" class="fp-del" data-act="del" data-id="${u.id}" title="Sepetten çıkar" aria-label="${esc(u.name)} ürününü sepetten çıkar">🗑</button></div>`; }).join('')}
        ${cargo(st) ? `<p class="fp-hint">${FP_TRUCK_IC} <span><b>${tl(BEDAVA - total(st))}</b> daha alışveriş yaparsanız kargo bedava.</span></p>` : `<p class="fp-hint ok">${FP_TRUCK_IC} <span><b>Kargo bedava!</b> Siparişiniz ücretsiz teslim edilir.</span></p>`}</div>
        <div class="fp-cart-aside">${sum()}<button type="button" class="ed-btn fp-cta-full" data-act="toAddr">Alışverişi tamamla ›</button></div>
      </div>`
        : '<div class="fp-empty"><p>Sepetiniz şu an boş.</p><a class="ed-btn" data-href="www.firsat-pazari.com.tr">Ürünlere göz atın</a></div>'}</div>`);
    }
    if (path === '/adres') {
      return fpPage('Teslimat adresi - Fırsat Pazarı', `<form class="wf" data-act="addr"><small class="fp-practice">Alıştırma mağazası · Yalnızca örnek bilgiler kullanın.</small>${steps(1)}<h1>Teslimat adresi</h1>${errTop(st)}
        <label>Ad Soyad *<input name="ad" value="${val(st, 'ad')}" autocomplete="off"></label>${errOf(st, 'ad')}
        <label>Cep telefonu *<input name="tel" placeholder="05XX XXX XX XX" value="${val(st, 'tel')}" autocomplete="off"></label>${errOf(st, 'tel')}
        <label>İl *<select name="il"><option value="">Seçiniz</option>${['Ankara', 'İstanbul', 'İzmir', 'Bursa', 'Konya'].map((x) => `<option ${f.il === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>${errOf(st, 'il')}
        <label>Açık adres * <small>(mahalle, sokak, bina ve daire no)</small><textarea name="adres" rows="2">${val(st, 'adres')}</textarea></label>${errOf(st, 'adres')}
        <button class="ed-btn">Kaydet ve devam et ›</button></form>`);
    }
    if (path === '/odeme') {
      return fpPage('Ödeme - Fırsat Pazarı', `<form class="wf" data-act="pay"><small class="fp-practice">Alıştırma mağazası · Gerçek kart bilgilerinizi girmeyin.</small>${steps(2)}<h1>Ödeme</h1>${errTop(st)}
        <fieldset><legend>Ödeme yöntemi *</legend><label><input type="radio" name="yontem" value="kart" ${f.yontem !== 'kapida' ? 'checked' : ''}> 💳 Kart ile öde</label><label><input type="radio" name="yontem" value="kapida" ${f.yontem === 'kapida' ? 'checked' : ''}> 🚪 Kapıda nakit/kartla öde (+${tl(KAPIDA)})</label></fieldset>
        <div class="fp-card"><label>Kart numarası<input name="kart" inputmode="numeric" maxlength="19" placeholder="0000 0000 0000 0000" autocomplete="off" value="${val(st, 'kart')}"></label>${errOf(st, 'kart')}
          <label>Kart üzerindeki ad<input name="kartad" autocomplete="off" value="${val(st, 'kartad')}"></label>${errOf(st, 'kartad')}
          <div class="fp-row"><label>Son kullanma (AA/YY)<input name="skt" maxlength="5" placeholder="AA/YY" autocomplete="off" value="${val(st, 'skt')}"></label><label>Güvenlik kodu (CVV)<input name="cvv" maxlength="3" inputmode="numeric" autocomplete="off" type="password"></label></div>${errOf(st, 'skt')}${errOf(st, 'cvv')}
          <label class="wf-check"><input type="checkbox" name="kaydet" ${f.kaydet === false ? '' : 'checked'}> <span>Kartımı sonraki alışverişler için kaydet</span></label></div>
        <label class="wf-check"><input type="checkbox" name="sozlesme" ${f.sozlesme ? 'checked' : ''}> <span><u>Mesafeli satış sözleşmesini</u> okudum, onaylıyorum. *</span></label>${errOf(st, 'sozlesme')}
        ${sum()}<button class="ed-btn">Siparişi onayla</button><p class="ed-small">🔒 Ödeme sayfasının adresi firsat-pazari.com.tr ve kilitli. Kart bilgisi yalnızca böyle sayfalara girilir.</p></form>`);
    }
    if (path === '/3d') {
      return page('Bankam 3D Secure', `<div class="bk3"><header class="bk-head">🏦 Bankam · Güvenli Ödeme</header><form class="wf" data-act="verify3d"><p>Üye işyeri: <b>Fırsat Pazarı</b></p><p>Tutar: <b>${tl(st.order.tutar)}</b></p><p>Kart: **** **** **** ${st.order.son4}</p>
        <label>Telefonunuza SMS ile gelen <b>6 haneli doğrulama kodunu</b> girin<input name="kod" maxlength="6" inputmode="numeric" autocomplete="off"></label>${errOf(st, 'kod')}
        <div class="fp-3dbtns"><button class="ed-btn">Onayla</button><button type="button" class="ed-btn ghost" data-act="cancel3d">İptal</button><button type="button" class="ed-btn ghost" data-act="resend3d">💬 Kodu yeniden gönder</button></div>
        <p class="ed-small">Bu kod yalnızca bu ödeme içindir. <b>Kodu kimseye söylemeyin</b>; banka sizi arayıp bu kodu sormaz.</p></form></div>`, 'fp-site bk3-bg');
    }
    if (path === '/tamam' && st.last) {
      return fpPage('Siparişiniz alındı - Fırsat Pazarı', `<div class="pi fp-wrap">${steps(3)}<div class="fp-done-box"><div class="ed-ok">✅ Siparişiniz alındı. Sipariş no: <b>${st.last.no}</b></div><p>Sipariş özeti e-posta ve SMS ile gönderildi. Kargonun nerede olduğunu <a data-href="www.firsat-pazari.com.tr/siparisler">Siparişlerim</a>’den takip edebilirsiniz.</p><div class="fp-done-acts"><a class="ed-btn" data-href="www.firsat-pazari.com.tr/siparisler">Siparişlerimi Takip Et</a><a class="ed-btn ghost" data-href="www.firsat-pazari.com.tr">Alışverişe Dön</a></div></div></div>`);
    }
    if (path === '/siparisler') {
      const list = st.orders || [];
      return fpPage('Siparişlerim - Fırsat Pazarı', `<div class="pi fp-wrap"><h1>Siparişlerim</h1>${list.length ? list.map((o) => `<div class="fp-order"><div class="fp-order-top"><b>Sipariş ${o.no}</b><span class="fp-oprice">${tl(o.tutar)}</span><span class="fp-omethod">${o.yontem === 'kapida' ? 'Kapıda ödeme' : 'Kart'}</span></div>
          <ol class="fp-track">${STAGES.map((s, i) => `<li class="${i <= o.stage ? 'on' : ''}"><span>${s}</span></li>`).join('')}</ol><small class="fp-kargo">${FP_TRUCK_IC} Kargo takip no: <b>${o.kargo}</b></small></div>`).join('') : '<div class="fp-empty"><p>Henüz siparişiniz yok.</p><a class="ed-btn" data-href="www.firsat-pazari.com.tr">Ürünlere göz atın</a></div>'}</div>`);
    }
    if (path.startsWith('/urun/')) {
      const u = URUNLER.find((x) => x.id === path.slice(6));
      if (u) {
        const inCart = (st.cart || []).find((c) => c.id === u.id)?.n || 0;
        return fpPage(`${u.name} - Fırsat Pazarı`, `<div class="pi fp-wrap">
          <nav class="fp-crumb"><a data-href="www.firsat-pazari.com.tr">Ürünler</a><span>›</span><span>${esc(u.cat)}</span><span>›</span><strong>${esc(u.name)}</strong></nav>
          <div class="fp-detail">
            <div class="fp-dimg"><span class="fp-fast-badge">Hızlı Kargo</span><img src="${FOTOLAR[u.img].src}" alt="${esc(u.name)}"></div>
            <div class="fp-dinfo">
              <span class="fp-dcat">${esc(u.cat)}</span>
              <h1>${esc(u.name)}</h1>
              <div class="fp-drate">${fpStars(u.stars)} <span>· ${(u.stars * 431 | 0)} değerlendirme</span></div>
              <p class="fp-dprice">${tl(u.price)} <small>KDV dahil</small></p>
              <p class="fp-ddesc">${esc(u.desc)}</p>
              <ul class="fp-doz">${u.oz.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>
              <div class="fp-dacts"><button type="button" class="ed-btn" data-act="add" data-id="${u.id}">${FP_CART_IC} Sepete ekle</button>${inCart ? `<span class="fp-incart">Sepette ${inCart} adet</span>` : ''}<a class="ed-btn ghost" data-href="www.firsat-pazari.com.tr/sepet">Sepete git</a></div>
              <div class="fp-trust">
                <span>${FP_TRUCK_IC} Yarın kargoda</span>
                <span>${FP_SHIELD_IC} 14 gün ücretsiz iade</span>
                <span>Satıcı: Fırsat Pazarı (alıştırma mağazası)</span>
              </div>
            </div>
          </div>
        </div>`);
      }
    }
    const cats = ['Tümü', ...new Set(URUNLER.map((u) => u.cat))];
    const pcat = st.pcat || 'Tümü';
    const fold = s => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
    const pq = fold(st.pq || '').trim();
    const plist = URUNLER.filter((u) => (pcat === 'Tümü' || u.cat === pcat) && (!pq || fold(u.name).includes(pq)));
    const sorts = { default: 'Önerilen', low: 'En düşük fiyat', high: 'En yüksek fiyat', rating: 'En yüksek puan' };
    if (st.sort === 'low') plist.sort((a, b) => a.price - b.price);
    if (st.sort === 'high') plist.sort((a, b) => b.price - a.price);
    if (st.sort === 'rating') plist.sort((a, b) => b.stars - a.stars);
    const cards = plist.map(u => {
      const link = 'www.firsat-pazari.com.tr/urun/' + u.id;
      const n = st.cart?.find(c => c.id === u.id)?.n;
      return `<article class="fp-card">
        <a class="fp-cimg" data-href="${link}"><span class="fp-fast-badge">Hızlı Kargo</span><img src="${FOTOLAR[u.img].src}" alt="${esc(u.name)}">${n ? `<em>Sepette ${n} adet</em>` : ''}</a>
        <div class="fp-meta"><span>${u.cat}</span>${fpStars(u.stars)}</div>
        <a class="fp-name" data-href="${link}">${esc(u.name)}</a>
        <small class="fp-ship-note">Yarın kargoda</small>
        <strong class="fp-price">${tl(u.price)}</strong>
        <div class="fp-cbtns"><button type="button" class="ed-btn small" data-act="add" data-id="${u.id}">Sepete ekle</button><a class="ed-btn ghost small" data-href="${link}">İncele</a></div>
      </article>`;
    }).join('');
    return fpPage('Fırsat Pazarı', `<main class="pi fp-catalog">
      <div class="fp-top">
        <div class="fp-titlebox"><h1>Günün fırsatları</h1><small>Seçili ev ve mutfak ürünlerinde hızlı teslimat</small></div>
        <form class="fp-search" data-act="psearch">${ED_SEARCH_IC}<input name="q" value="${esc(st.pq || '')}" placeholder="Aradığınız ürün, kategori (ör. tava)" autocomplete="off" aria-label="Ürün ara"><button type="submit">Ara</button></form>
      </div>
      <div class="fp-shipping">${FP_TRUCK_IC}
        <b>${!count(st) ? BEDAVA + ' ₺ ve üzeri kargo bedava' : cargo(st) ? 'Ücretsiz kargoya ' + tl(BEDAVA - total(st)) + ' kaldı' : 'Kargo bedava!'}</b>
        <progress max="${BEDAVA}" value="${Math.min(BEDAVA, total(st))}" aria-label="Ücretsiz kargo hedefi"></progress>
        <a data-href="www.firsat-pazari.com.tr/sepet">Sepet · ${tl(total(st))} ›</a>
      </div>
      <div class="fp-tools">
        <div class="fp-cats">${cats.map(k => `<button type="button" class="${pcat === k ? 'on' : ''}" aria-pressed="${pcat === k}" data-act="pcat" data-v="${k}">${k}</button>`).join('')}</div>
        <small>${plist.length} ürün</small>
        <label>Sırala <select data-shop-sort>${Object.entries(sorts).map(([k, label]) => `<option value="${k}" ${st.sort === k ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
        ${pq || pcat !== 'Tümü' ? '<button type="button" data-act="clearProducts">Filtreleri temizle</button>' : ''}
      </div>
      <div class="fp-grid">${cards || '<div class="fp-empty"><p>Ürün bulunamadı. Aramayı veya kategoriyi değiştirin.</p></div>'}</div></main>`);
  },
  mount(root, ctx) {
    root.querySelector('[data-shop-sort]')?.addEventListener('change', e => {
      ctx.state.sort = e.target.value;
      ctx.refresh();
      root.querySelector('[data-shop-sort]')?.focus({ preventScroll: true });
    });
  },
  act(a, v, ctx, el) {
    const st = ctx.state;
    const cart = (st.cart ||= []);
    const line = el?.dataset.id && cart.find((c) => c.id === el.dataset.id);
    st.err = {};
    if (a === 'clearProducts') { st.pcat = 'Tümü'; st.pq = ''; ctx.refresh(); return; }
    if (a === 'psearch') { st.pq = v.q || ''; ctx.refresh(); return; }
    if (a === 'pcat') { st.pcat = el.dataset.v; ctx.refresh(); return; }
    if (a === 'add') {
      if (line) line.n++; else cart.push({ id: el.dataset.id, n: 1 });
      ctx.desk.toast('Sepete eklendi', `${esc(URUNLER.find((u) => u.id === el.dataset.id).name)} · Sepette ${count(st)} ürün`, '🛒', 2500);
      const ur = URUNLER.find((u) => u.id === el.dataset.id);
      // Üçüncü taraf: alışveriş sitesine gömülü reklam şirketi, baktığınız ürünü başka sitelerde reklam göstermek için kaydeder
      setCookie(ctx.webData, { site: 'reklam-takip.net', name: 'ilgi-alani', party: 'third', purpose: 'Baktığınız ürünü hatırlar; başka sitelerde size o ürünün reklamını gösterir', interest: ur.name });
      ctx.emit('shop-add', { id: el.dataset.id, count: count(st) });
      ctx.refresh();
      return;
    }
    if (a === 'inc' || a === 'dec' || a === 'del') {
      if (!line || (a === 'dec' && line.n <= 1)) return;
      if (a === 'inc') line.n++;
      else if (a === 'dec' && line.n > 1) line.n--;
      else st.cart = cart.filter((c) => c !== line);
      ctx.emit('shop-cart', { op: a, id: el.dataset.id, count: count(st), total: total(st) });
      ctx.refresh();
      return;
    }
    if (a === 'toAddr') { ctx.emit('shop-checkout', { total: total(st) }); ctx.go('/adres'); return; }
    if (a === 'addr') {
      st.form = { ...st.form, ...v };
      if (!v.ad || v.ad.split(/\s+/).length < 2) st.err.ad = 'Adınızı ve soyadınızı yazın.';
      if (!/^05\d{9}$/.test(digits(v.tel))) st.err.tel = 'Telefon 05 ile başlamalı ve 11 haneli olmalı.';
      if (!v.il) st.err.il = 'İl seçin.';
      if ((v.adres || '').length < 10) st.err.adres = 'Kargonun size ulaşması için açık adresinizi yazın.';
      ctx.emit('form-submit', { site: 'shop-addr', errors: Object.keys(st.err) });
      if (Object.keys(st.err).length) { ctx.refresh(); return; }
      ctx.go('/odeme');
      return;
    }
    if (a === 'pay') {
      st.form = { ...st.form, ...v };
      st.pay = v.yontem;
      if (v.yontem === 'kart') {
        if (digits(v.kart).length !== 16) st.err.kart = 'Kart numarası 16 haneli olmalı.';
        if (!v.kartad) st.err.kartad = 'Kart üzerindeki adı yazın.';
        if (!/^(0[1-9]|1[0-2])\/\d\d$/.test(v.skt || '')) st.err.skt = 'Son kullanma tarihini AA/YY biçiminde yazın (ör. 12/28).';
        if (digits(v.cvv).length !== 3) st.err.cvv = 'Kartın arkasındaki 3 haneli kodu yazın.';
      }
      if (!v.sozlesme) st.err.sozlesme = 'Sözleşmeyi onaylamadan sipariş verilemez.';
      ctx.emit('form-submit', { site: 'shop-pay', errors: Object.keys(st.err), save: !!v.kaydet });
      if (Object.keys(st.err).length) { ctx.refresh(); return; }
      const tutar = total(st) + cargo(st) + (v.yontem === 'kapida' ? KAPIDA : 0);
      st.order = { tutar, yontem: v.yontem, son4: digits(v.kart).slice(-4), kaydet: !!v.kaydet };
      if (v.yontem === 'kapida') return SHOP.finish(ctx);
      st.code = code(6);
      ctx.go('/3d');
      setTimeout(() => SHOP.sms(ctx), 900);
      ctx.emit('shop-3d', { tutar });
      return;
    }
    if (a === 'verify3d') {
      if (digits(v.kod) !== st.code) { st.err.kod = 'Kod hatalı. SMS\'teki 6 haneli kodu girin.'; ctx.emit('shop-3d-wrong'); ctx.refresh(); return; }
      SHOP.finish(ctx);
      return;
    }
    if (a === 'cancel3d') { ctx.emit('shop-3d-cancel'); ctx.go('/odeme'); return; }
    if (a === 'resend3d') { SHOP.sms(ctx); ctx.emit('shop-sms-resend'); } // SMS bildirimi kayboldu ya da kaçırıldı: aynı kod yeniden gösterilir
  },
  sms(ctx) {
    const st = ctx.state;
    ctx.desk.toast('SMS · BANKAM', `Fırsat Pazarı ${tl(st.order.tutar)} harcamanız için doğrulama kodu: <b>${st.code}</b>. Bu kodu kimseyle paylaşmayın.`, '💬', 30000);
  },
  finish(ctx) {
    const st = ctx.state;
    const o = { no: 'FP' + code(8), kargo: 'KRG' + code(10), tutar: st.order.tutar, yontem: st.order.yontem, stage: 1 };
    (st.orders ||= []).unshift(o);
    st.last = o;
    st.cart = [];
    st.form = {};
    if (st.order.kaydet && st.order.yontem === 'kart') ctx.desk.toast('Kartınız kaydedildi', '“Kartımı kaydet” işaretli kaldığı için kart bilgileriniz bu sitede saklanıyor. İstemiyorsanız o kutuyu boşaltın.', 'ℹ', 7000);
    ctx.emit('shop-order', { no: o.no, yontem: o.yontem, saved: st.order.kaydet });
    ctx.go('/tamam');
  },
};

// ======================================================================= Görüntülü görüşme
const PEOPLE = [['Elif', '#7c3aed', 'Torununuz'], ['Ahmet', '#0284c7', 'Kardeşiniz']];

const MT_LOGO_SVG = `<svg class="mt-logo" viewBox="0 0 36 28" aria-hidden="true">
  <path d="M21 8.5 27.5 3.5a1.5 1.5 0 0 1 2.5 1.1v18.8a1.5 1.5 0 0 1-2.5 1.1L21 19.5z" fill="#00ac47"/>
  <rect x="2" y="3" width="20" height="22" rx="4" fill="#00832d"/>
  <path d="M2 8.5h11v11H2z" fill="#0066da"/>
  <path d="M13 3h5a4 4 0 0 1 4 4v6.5h-9z" fill="#ffba00"/>
  <path d="M2 8.5 9.5 3H13v5.5z" fill="#e94235"/>
  <path d="M13 13.5h9V21a4 4 0 0 1-4 4h-5z" fill="#00ac47"/>
</svg>`;
const MT_MIC_ON = ic('<rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M5 10.5a7 7 0 0 0 14 0M12 17.5V21M8.5 21h7"/>');
const MT_MIC_OFF = ic('<rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M5 10.5a7 7 0 0 0 14 0M12 17.5V21M8.5 21h7M3 3l18 18"/>');
const MT_CAM_ON = ic('<rect x="2.5" y="6" width="14" height="12" rx="2.5"/><path d="m16.5 10 5-3v10l-5-3z"/>');
const MT_CAM_OFF = ic('<rect x="2.5" y="6" width="14" height="12" rx="2.5"/><path d="m16.5 10 5-3v10l-5-3zM2.5 2.5l19 19"/>');
const MT_HAND = ic('<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5.5a1.5 1.5 0 0 1 3 0v6.5M17 11V8.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-1.5a6.5 6.5 0 0 1-5.8-3.6L3.6 13a1.5 1.5 0 0 1 2.4-1.7L8 13"/>');
const MT_CHAT = ic('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>');
const MT_LEAVE = ic('<path d="M3.5 14.5c4.8-4.2 12.2-4.2 17 0l1.2 1.2a1.5 1.5 0 0 1-.2 2.3l-2.3 1.4a1.5 1.5 0 0 1-2-.4l-1.3-1.8a11 11 0 0 0-7.8 0L6.8 19a1.5 1.5 0 0 1-2 .4l-2.3-1.4a1.5 1.5 0 0 1-.2-2.3z"/>', '', '0 0 24 24', 'currentColor', 0);
const MT_SEND = ic('<path d="m3 20 18-8L3 4v6l11 2-11 2z"/>', '', '0 0 24 24', 'currentColor', 0);
const MT_MUTE_BADGE = ic('<path d="M9 3a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10a7 7 0 0 0 14 0M3 3l18 18"/>', 'mt-mbadge');

const MEET = {
  name: 'Google Meet', secure: true,
  render(path, q, ctx) {
    const st = ctx.state;
    st.phase ||= 'pre';
    if (st.mic === undefined) { st.mic = true; st.cam = true; st.chat = [{ who: 'Elif', text: 'Herkes hoş geldi! 🙂' }]; }
    const camP = ctx.perm('camera'), micP = ctx.perm('mic');
    const blocked = camP === 'block' || micP === 'block';
    const micOn = st.mic && micP === 'allow', camOn = st.cam && camP === 'allow';
    const mhead = `<header class="mt-top"><div class="mt-brand">${MT_LOGO_SVG}<span>Google <b>Meet</b></span></div><span class="mt-code">aile-toplantisi · 10:15</span></header>`;
    const av = (name, bg) => `<div class="mt-avc" style="background:${bg}">${esc((name || '?')[0].toUpperCase())}</div>`;
    const me = (big) => `<div class="mt-tile me ${big ? 'big' : ''}">${camOn ? `<div class="mt-cam">${av(st.name || ctx.desk.settings?.user || 'S', '#059669')}<small class="mt-live">● Kamera açık</small></div>` : `<div class="mt-av">${esc((st.name || ctx.desk.settings?.user || '?')[0])}</div>`}<span>${esc(st.name || 'Siz')} (siz) ${micOn ? '' : MT_MUTE_BADGE}</span>${!big && st.hand ? '<div class="mt-handnote">✋ Elinizi kaldırdınız</div>' : ''}</div>`;
    const bar = (inCall) => `<div class="mt-bar">${inCall ? '<div class="mt-bar-info"><b>10:15</b><span>|</span><span>aile-toplantisi</span></div>' : ''}<div class="mt-bar-btns">
      <button type="button" data-act="mic" class="${micOn ? '' : 'off'}" title="Mikrofon (sessize al)"><i>${micOn ? MT_MIC_ON : MT_MIC_OFF}</i><small>${micOn ? 'Sessize al' : 'Sesi aç'}</small></button>
      <button type="button" data-act="cam" class="${camOn ? '' : 'off'}" title="Kamera"><i>${camOn ? MT_CAM_ON : MT_CAM_OFF}</i><small>${camOn ? 'Kamerayı kapat' : 'Kamerayı aç'}</small></button>
      ${inCall ? `<button type="button" data-act="hand" class="${st.hand ? 'on' : ''}"><i>${MT_HAND}</i><small>${st.hand ? 'Elinizi indirin' : 'El kaldır'}</small></button><button type="button" data-act="chatT" class="${st.chatOpen ? 'on' : ''}"><i>${MT_CHAT}</i><small>Sohbet</small></button><button type="button" data-act="leave" class="mt-leave"><i>${MT_LEAVE}</i><small>Ayrıl</small></button>` : ''}</div>${inCall ? '<div class="mt-bar-spacer"></div>' : ''}</div>`;
    if (st.phase === 'left') return page('Görüşmeden ayrıldınız', `${mhead}<div class="mt mt-left"><div class="mt-left-card">${MT_LOGO_SVG}<h1>Görüşmeden ayrıldınız</h1><p>Görüşme bağlantısını kapatmak için sekmeyi kapatabilirsiniz.</p><button type="button" class="ed-btn" data-act="rejoin">Yeniden katıl</button></div></div>`, 'mt-bg mt-site');
    if (st.phase === 'pre') {
      return page('Aile toplantısı - Google Meet', `${mhead}<div class="mt mt-pre"><div class="mt-lobby">
        <div class="mt-lobby-cam">${me(true)}${bar(false)}</div>
        <div class="mt-lobby-info">
          <h1>Aile toplantısı</h1>
          <div class="mt-who"><i style="background:#7c3aed">E</i><i style="background:#0284c7">A</i><span>Elif ve Ahmet şu an görüşmede.</span></div>
          ${blocked ? '<div class="ed-bad">🚫 Kamera ya da mikrofon <b>engellendi</b>. Adres çubuğundaki 🔒 kilide tıklayın, <b>Kamera</b> ve <b>Mikrofon</b>’u “İzin ver” yapın, sonra sayfayı yenileyin (⟳).</div>' : !camP || !micP ? '<div class="ed-note">Tarayıcı kamera ve mikrofon için izin soruyor (yukarıda). Görüntülü görüşme için <b>İzin ver</b> deyin.</div>' : ''}
          <form class="mt-join" data-act="join"><label>Adınız<input name="ad" value="${esc(st.name || '')}" autocomplete="off" placeholder="Görüşmede görünecek adınız"></label>${errOf(st, 'ad')}<button class="ed-btn">Şimdi katıl</button></form>
        </div>
      </div></div>`, 'mt-bg mt-site');
    }
    return page('Aile toplantısı - Google Meet', `${mhead}<div class="mt mt-in"><div class="mt-main"><div class="mt-grid">${PEOPLE.map(([n, bg, w], i) => `<div class="mt-tile ${i === 0 && st.talk ? 'talk' : ''}"><div class="mt-cam">${av(n, bg)}</div><span>${n} · ${w} ${i === 1 ? MT_MUTE_BADGE : ''}</span></div>`).join('')}${me(false)}</div>${bar(true)}</div>
      ${st.chatOpen ? `<aside class="mt-chat"><div class="mt-chat-head"><b>Toplantı içi mesajlar</b><button type="button" data-act="chatT" aria-label="Sohbeti kapat">×</button></div><div class="mt-msgs">${st.chat.map((m) => `<p><b>${esc(m.who)}:</b> ${esc(m.text)}</p>`).join('')}</div><form data-act="send"><input name="msg" placeholder="Mesaj yazın" autocomplete="off"><button aria-label="Gönder">${MT_SEND}</button></form></aside>` : ''}</div>`, 'mt-bg mt-site');
  },
  mount(el, ctx) {
    const st = ctx.state;
    if (st.phase === 'pre' && (!ctx.perm('camera') || !ctx.perm('mic')) && !st.asked) {
      st.asked = true;
      setTimeout(() => ctx.askPerm(['camera', 'mic'], (v) => { ctx.emit('meet-perm', { value: v }); ctx.refresh(); }), 400);
    }
    if (st.phase !== 'in') return 0;
    // Elif konuşuyor: çerçevesi yanıp söner. Siz sessizdeyken sizi duyamadığını yazar.
    return setInterval(() => {
      if (!el.isConnected) return;
      st.talk = !st.talk;
      el.querySelector('.mt-grid .mt-tile')?.classList.toggle('talk', st.talk);
      st.tick = (st.tick || 0) + 1;
      if (st.tick >= 3 && !(st.mic && ctx.perm('mic') === 'allow') && !st.toldMute) {
        st.toldMute = true;
        st.chat.push({ who: 'Elif', text: 'Sizi duyamıyoruz 🙂 Mikrofonunuz kapalı galiba, alttaki 🔇 düğmesine basın.' });
        st.chatOpen = true;
        ctx.emit('meet-cant-hear');
        ctx.refresh();
      }
    }, 1200);
  },
  act(a, v, ctx) {
    const st = ctx.state;
    st.err = {};
    if (a === 'mic' || a === 'cam') {
      const p = ctx.perm(a === 'mic' ? 'mic' : 'camera');
      if (p !== 'allow') { ctx.desk.toast('İzin gerekli', `${a === 'mic' ? 'Mikrofon' : 'Kamera'} için izin verilmedi. Adres çubuğundaki 🔒 kilitten “İzin ver” yapın.`, '🔒', 5000); ctx.emit('meet-need-perm', { what: a }); return; }
      st[a] = !st[a];
      ctx.emit('meet-toggle', { what: a, on: st[a] });
      if (a === 'mic' && st[a] && st.phase === 'in' && st.toldMute && !st.thanked) { st.thanked = true; st.chat.push({ who: 'Elif', text: 'Şimdi duyuyoruz! 👋 Merhaba!' }); }
      ctx.refresh();
      return;
    }
    if (a === 'join') {
      if (!v.ad) { st.err.ad = 'Görüşmede görünecek adınızı yazın.'; ctx.refresh(); return; }
      st.name = v.ad;
      st.phase = 'in';
      st.tick = 0;
      ctx.emit('meet-join', { name: v.ad, mic: st.mic && ctx.perm('mic') === 'allow', cam: st.cam && ctx.perm('camera') === 'allow' });
      ctx.refresh();
      return;
    }
    if (a === 'hand') { st.hand = !st.hand; ctx.emit('meet-hand', { on: st.hand }); ctx.refresh(); return; }
    if (a === 'chatT') { st.chatOpen = !st.chatOpen; ctx.emit('meet-chat-open', { on: st.chatOpen }); ctx.refresh(); return; }
    if (a === 'send') {
      if (!v.msg) return;
      st.chat.push({ who: st.name || 'Siz', text: v.msg });
      ctx.emit('meet-chat', { text: v.msg });
      ctx.refresh();
      setTimeout(() => { st.chat.push({ who: 'Ahmet', text: 'Bizi görmek güzel! 😊' }); if (st.phase === 'in') ctx.refresh(); }, 2000);
      return;
    }
    if (a === 'leave') { st.phase = 'left'; st.hand = false; ctx.emit('meet-leave'); ctx.refresh(); return; }
    if (a === 'rejoin') { st.phase = 'pre'; ctx.refresh(); }
  },
};

export const GUNLUK_SITES = {
  'www.turkiye.gov.tr': EDEVLET,
  'www.mhrs.gov.tr': MHRS,
  'www.firsat-pazari.com.tr': SHOP,
  'meet.google.com': MEET,
};
