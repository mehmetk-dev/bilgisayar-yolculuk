// Google (www.google.com): arama motoru. Ana sayfa, sonuç sayfası (Tümü, Görseller, Haberler, Videolar), "Sponsorlu" reklam sonucu.
// Hepsi uydurma ve hazır sonuçludur; internete bağlanılmaz. Sonuç verileri sites.js'den gelir (döngüsel içe aktarma olmasın diye parametreyle).
import { esc } from './util.js';
import { ic, icMic, icLens, icApps, gLogo, favicon } from './google-ui.js';
import { VIDEOS } from './siteler-medya.js';
import { FOTOLAR } from './fotolar.js';

const escAttr = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const page = (title, html) => ({ title, html: `<div class="wp gg">${html}</div>` });
const soon = (cls, label, inner) => `<a class="${cls}" data-soon="1" title="${label}">${inner}</a>`;

const fmtDur = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
// Sonuç sayfası: aranan kelimeye göre "yaklaşık N sonuç (0,42 saniye)"
const count = (n, q) => `Yaklaşık ${(n * 1240000).toLocaleString('tr-TR')} sonuç bulundu (0,${String(28 + (q.length * 7) % 60).padStart(2, '0')} saniye)`;
const siteLabel = (url, SITES) => {
  const host = url.split('/')[0];
  const name = (SITES[host]?.name || '').replace(/\s*\(sahte\)/i, '') || host.replace(/^www\./, '').split('.')[0].replace(/-/g, ' ');
  return name.charAt(0).toLocaleUpperCase('tr') + name.slice(1);
};
// "www.site.com/yol/alt" -> "https://www.site.com › yol › alt"
const crumb = (url) => { const [h, ...r] = url.split('/'); return 'https://' + h + r.filter(Boolean).map((p) => ' › ' + p).join(''); };

// Arama kutusu: büyüteç, yazı, (sonuç sayfasında temizle), mikrofon, Lens. extra: kutunun altındaki düğmeler (aynı formun içinde)
export const searchBox = (q, big, extra = '', ph = '') => `<form class="gg-frm" data-search><div class="gg-box ${big ? 'big' : 'sm'}"><span class="gg-bi">${ic('search', 20)}</span><input name="q" value="${escAttr(q)}" placeholder="${escAttr(ph)}" autocomplete="off" spellcheck="false" aria-label="Ara">
  ${big ? '' : `<button type="button" class="gg-ib clr" data-clearq="1" title="Temizle" ${q ? '' : 'hidden'}>${ic('close', 20)}</button><i class="gg-sep"></i>`}<span class="gg-ib" title="Sesle arama">${icMic(22)}</span><span class="gg-ib" title="Resimle arama">${icLens(22)}</span>${big ? '' : `<button class="gg-go" title="Google Arama">${ic('search', 22)}</button>`}</div>${extra}</form>`;

// Sekme simgeleri (satır içi SVG, harici bağımlılık yok)
const TAB_ICONS = {
  all: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>',
  img: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>',
  news: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM6 8h5v5H6V8zm12 8H6v-1.5h12V16zm0-3h-5v-1.5h5V13zm0-3h-5V8h5v2z"/></svg>',
  vid: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M10 16.5l6-4.5-6-4.5v9zM19 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 14H5V6h14v12z"/></svg>',
  map: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>',
};

// Temiz satır içi SVG konu görselleri (Görseller galerisi ve Haberler editoryal kapakları)
// 4:3 (400×300) viewBox + xMidYMid meet ile 4:3 kartlarda, haber küçük resimlerinde ve önizleme panelinde kırpılma olmaz.
const SVG_CARDS = {
  hava: `<svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <defs><linearGradient id="ggHava" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b4f8c"/><stop offset="1" stop-color="#1f8ad6"/></linearGradient></defs>
    <rect width="400" height="300" fill="url(#ggHava)"/>
    <circle cx="332" cy="58" r="58" fill="#fde047" opacity=".24"/>
    <circle cx="332" cy="58" r="30" fill="#facc15"/>
    <text x="28" y="54" font-family="Arial,sans-serif" font-size="14" font-weight="700" fill="#e0f2fe">HAVA DURUMU · 5 GÜNLÜK</text>
    <text x="28" y="106" font-family="Arial,sans-serif" font-size="48" font-weight="700" fill="#fff">19°</text>
    <text x="116" y="100" font-family="Arial,sans-serif" font-size="16" fill="#e0f2fe">Parçalı Bulutlu</text>
    <text x="28" y="130" font-family="Arial,sans-serif" font-size="12" fill="#bae6fd">İstanbul · Rüzgâr 14 km/sa · Nem %58</text>
    <g font-family="Arial,sans-serif" text-anchor="middle">
      <rect x="26" y="152" width="64" height="118" rx="10" fill="#ffffff" opacity=".18"/>
      <text x="58" y="178" font-size="12" font-weight="700" fill="#fff">Pzt</text>
      <circle cx="58" cy="208" r="11" fill="#fde047"/>
      <text x="58" y="248" font-size="16" font-weight="700" fill="#fff">19°</text>
      <rect x="97" y="152" width="64" height="118" rx="10" fill="#ffffff" opacity=".15"/>
      <text x="129" y="178" font-size="12" font-weight="700" fill="#fff">Sal</text>
      <ellipse cx="129" cy="210" rx="14" ry="8" fill="#e2e8f0"/>
      <text x="129" y="248" font-size="16" font-weight="700" fill="#fff">16°</text>
      <rect x="168" y="152" width="64" height="118" rx="10" fill="#ffffff" opacity=".15"/>
      <text x="200" y="178" font-size="12" font-weight="700" fill="#fff">Çar</text>
      <ellipse cx="200" cy="205" rx="14" ry="8" fill="#cbd5e1"/>
      <path d="M192 218l-3 7M200 218l-3 7M208 218l-3 7" stroke="#93c5fd" stroke-width="2.5" stroke-linecap="round"/>
      <text x="200" y="248" font-size="16" font-weight="700" fill="#fff">13°</text>
      <rect x="239" y="152" width="64" height="118" rx="10" fill="#ffffff" opacity=".15"/>
      <text x="271" y="178" font-size="12" font-weight="700" fill="#fff">Per</text>
      <circle cx="271" cy="208" r="11" fill="#fde047"/>
      <text x="271" y="248" font-size="16" font-weight="700" fill="#fff">17°</text>
      <rect x="310" y="152" width="64" height="118" rx="10" fill="#ffffff" opacity=".15"/>
      <text x="342" y="178" font-size="12" font-weight="700" fill="#fff">Cum</text>
      <circle cx="342" cy="208" r="11" fill="#fde047"/>
      <text x="342" y="248" font-size="16" font-weight="700" fill="#fff">21°</text>
    </g>
  </svg>`,
  edevlet: `<svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <rect width="400" height="300" fill="#f1f5f9"/>
    <rect width="400" height="68" fill="#c41e2f"/>
    <circle cx="46" cy="34" r="15" fill="#fff"/>
    <circle cx="50" cy="34" r="12" fill="#c41e2f"/>
    <text x="74" y="40" font-family="Arial,sans-serif" font-size="18" font-weight="700" fill="#fff">e-Devlet Kapısı</text>
    <rect x="284" y="22" width="92" height="24" rx="12" fill="#ffffff" opacity=".2"/>
    <text x="330" y="38" text-anchor="middle" font-family="Arial,sans-serif" font-size="11" font-weight="700" fill="#fff">turkiye.gov.tr</text>
    <rect x="26" y="88" width="348" height="40" rx="9" fill="#fff" stroke="#cbd5e1"/>
    <text x="44" y="113" font-family="Arial,sans-serif" font-size="13" fill="#64748b">Hizmet veya kurum arayın...</text>
    <g font-family="Arial,sans-serif">
      <rect x="26" y="148" width="106" height="120" rx="12" fill="#fff" stroke="#e2e8f0"/>
      <rect x="40" y="164" width="36" height="36" rx="9" fill="#fee2e2"/>
      <path d="M51 182h14M58 175v14" stroke="#c41e2f" stroke-width="3" stroke-linecap="round"/>
      <text x="40" y="226" font-size="12" font-weight="700" fill="#1e293b">Belgelerim</text>
      <rect x="40" y="236" width="66" height="7" rx="3.5" fill="#cbd5e1"/>
      <rect x="147" y="148" width="106" height="120" rx="12" fill="#fff" stroke="#e2e8f0"/>
      <rect x="161" y="164" width="36" height="36" rx="9" fill="#dbeafe"/>
      <circle cx="179" cy="182" r="9" fill="none" stroke="#1d4ed8" stroke-width="3"/>
      <text x="161" y="226" font-size="12" font-weight="700" fill="#1e293b">Başvurular</text>
      <rect x="161" y="236" width="66" height="7" rx="3.5" fill="#cbd5e1"/>
      <rect x="268" y="148" width="106" height="120" rx="12" fill="#fff" stroke="#e2e8f0"/>
      <rect x="282" y="164" width="36" height="36" rx="9" fill="#dcfce7"/>
      <path d="M292 182l5 5 11-11" fill="none" stroke="#15803d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="282" y="226" font-size="12" font-weight="700" fill="#1e293b">Randevular</text>
      <rect x="282" y="236" width="66" height="7" rx="3.5" fill="#cbd5e1"/>
    </g>
  </svg>`,
  belediye: `<svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <defs><linearGradient id="ggBel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f3d5e"/><stop offset="1" stop-color="#147a74"/></linearGradient></defs>
    <rect width="400" height="300" fill="url(#ggBel)"/>
    <circle cx="64" cy="84" r="34" fill="#ffffff" opacity=".18"/>
    <path d="M64 60l16 10v16c0 11-7 18-16 22-9-4-16-11-16-22V70l16-10z" fill="#e6fffa" opacity=".95"/>
    <path d="M64 70v22M56 80h16" stroke="#0f766e" stroke-width="3.5" stroke-linecap="round"/>
    <text x="114" y="78" font-family="Arial,sans-serif" font-size="22" font-weight="700" fill="#fff">Çınar Belediyesi</text>
    <text x="114" y="102" font-family="Arial,sans-serif" font-size="13" fill="#ccfbf1">Vatandaş Hizmet ve Kültür Portalı</text>
    <g font-family="Arial,sans-serif">
      <rect x="28" y="148" width="106" height="118" rx="12" fill="#ffffff" opacity=".95"/>
      <text x="42" y="182" font-size="13" font-weight="700" fill="#0f3d5e">Kurs Kayıt</text>
      <text x="42" y="205" font-size="11" fill="#475569">Ücretsiz eğitim</text>
      <rect x="42" y="226" width="68" height="16" rx="8" fill="#0f766e"/>
      <rect x="147" y="148" width="106" height="118" rx="12" fill="#ffffff" opacity=".95"/>
      <text x="161" y="182" font-size="13" font-weight="700" fill="#0f3d5e">Başvurular</text>
      <text x="161" y="205" font-size="11" fill="#475569">Talep ve takip</text>
      <rect x="161" y="226" width="68" height="16" rx="8" fill="#0284c7"/>
      <rect x="266" y="148" width="106" height="118" rx="12" fill="#ffffff" opacity=".95"/>
      <text x="280" y="182" font-size="13" font-weight="700" fill="#0f3d5e">Duyurular</text>
      <text x="280" y="205" font-size="11" fill="#475569">Mahalle hizmetleri</text>
      <rect x="280" y="226" width="68" height="16" rx="8" fill="#d97706"/>
    </g>
  </svg>`,
  katplani: `<svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <rect width="400" height="300" fill="#f8fafc"/>
    <g stroke="#e2e8f0" stroke-width="1">
      <path d="M0 50h400M0 100h400M0 150h400M0 200h400M0 250h400M50 0v300M100 0v300M150 0v300M200 0v300M250 0v300M300 0v300M350 0v300"/>
    </g>
    <rect x="34" y="42" width="332" height="226" fill="#ffffff" stroke="#1e3a5f" stroke-width="4"/>
    <line x1="210" y1="42" x2="210" y2="268" stroke="#1e3a5f" stroke-width="3.5"/>
    <line x1="34" y1="168" x2="210" y2="168" stroke="#1e3a5f" stroke-width="3"/>
    <line x1="210" y1="156" x2="366" y2="156" stroke="#1e3a5f" stroke-width="3"/>
    <line x1="292" y1="156" x2="292" y2="268" stroke="#1e3a5f" stroke-width="3"/>
    <rect x="58" y="64" width="82" height="28" rx="4" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/>
    <rect x="236" y="64" width="90" height="50" rx="4" fill="#dcfce7" stroke="#16a34a" stroke-width="1.5"/>
    <rect x="62" y="186" width="66" height="40" rx="4" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
    <g font-family="Arial,sans-serif" text-anchor="middle" fill="#1e293b">
      <text x="122" y="118" font-size="14" font-weight="700">SALON</text>
      <text x="122" y="136" font-size="11" fill="#64748b">28 m²</text>
      <text x="286" y="138" font-size="12" font-weight="700">YATAK ODASI</text>
      <text x="122" y="248" font-size="12" font-weight="700">MUTFAK · 14 m²</text>
      <text x="251" y="216" font-size="11" font-weight="700">HOL</text>
      <text x="329" y="216" font-size="11" font-weight="700">BANYO</text>
    </g>
    <rect x="34" y="16" width="154" height="20" rx="4" fill="#1e3a5f"/>
    <text x="111" y="30" text-anchor="middle" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" fill="#fff">2+1 ÖRNEK KAT PLANI</text>
  </svg>`,
  kurs: `<svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <defs><linearGradient id="ggKurs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#172554"/><stop offset="1" stop-color="#2563eb"/></linearGradient></defs>
    <rect width="400" height="300" fill="url(#ggKurs)"/>
    <circle cx="340" cy="54" r="72" fill="#60a5fa" opacity=".18"/>
    <rect x="108" y="64" width="184" height="122" rx="11" fill="#0f172a" stroke="#93c5fd" stroke-width="4"/>
    <rect x="122" y="78" width="156" height="94" rx="5" fill="#1e3a8a"/>
    <rect x="138" y="96" width="80" height="11" rx="3" fill="#60a5fa"/>
    <rect x="138" y="116" width="120" height="8" rx="3" fill="#bfdbfe" opacity=".8"/>
    <rect x="138" y="132" width="96" height="8" rx="3" fill="#bfdbfe" opacity=".6"/>
    <circle cx="246" cy="146" r="15" fill="#22c55e"/>
    <path d="M239 146l5 5 9-10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M84 192h232l-18 16H102Z" fill="#cbd5e1"/>
    <text x="200" y="248" text-anchor="middle" font-family="Arial,sans-serif" font-size="14" font-weight="700" fill="#eff6ff">ÜCRETSİZ BİLGİSAYAR KURSU</text>
  </svg>`,
};

// 18 gömülü gerçek fotoğraf (FOTOLAR'ın tamamı) + 4 satır içi SVG konu görseli = 22 görsel
const IMG_CATS = ['Tümü', 'Manzara', 'Yemek', 'Ev & Mutfak', 'Doğa', 'Yaşam & Eğitim'];
const IMG_GALLERY = [
  { id: 'kapadokya', img: 'kapadokya', title: 'Kapadokya sıcak hava balonları', site: 'Ücretsiz Fotoğraflar', href: 'www.ucretsiz-fotograflar.com.tr', dims: '800 × 447', cat: 'Manzara', keys: ['kapadokya', 'balon', 'manzara', 'nevşehir', 'gezi', 'turizm', 'fotoğraf', 'duvar kağıdı'] },
  { id: 'deniz-manzarasi', img: 'deniz-manzarasi', title: 'Deniz manzarası ve gün batımı', site: 'Ücretsiz Fotoğraflar', href: 'www.ucretsiz-fotograflar.com.tr', dims: '800 × 447', cat: 'Manzara', keys: ['deniz', 'manzara', 'gün batımı', 'sahil', 'tatil', 'fotoğraf', 'duvar kağıdı'] },
  { id: 'kis', img: 'kis', title: 'Karlı dağ manzarası ve kış yolu', site: 'Ücretsiz Fotoğraflar', href: 'www.ucretsiz-fotograflar.com.tr', dims: '800 × 447', cat: 'Manzara', keys: ['kış', 'kar', 'dağ', 'manzara', 'soğuk', 'kış lastiği', 'hava', 'yol'] },
  { id: 'svg-hava', svg: SVG_CARDS.hava, title: 'Hava Durumu: 5 Günlük Tahmin Kartı', site: 'Hava Durumu', href: 'www.hava-durumu.com.tr', dims: '1280 × 720', cat: 'Manzara', keys: ['hava', 'durumu', 'tahmin', 'sıcaklık', 'yağmur', 'güneş', 'meteoroloji', 'manzara'] },
  { id: 'orman', img: 'orman', title: 'Yeşil orman yürüyüş yolu', site: 'Ücretsiz Fotoğraflar', href: 'www.ucretsiz-fotograflar.com.tr', dims: '800 × 537', cat: 'Doğa', keys: ['orman', 'ağaç', 'doğa', 'yeşil', 'manzara', 'yürüyüş', 'fotoğraf'] },
  { id: 'lale', img: 'lale', title: 'Renkli bahar lale bahçesi', site: 'Ücretsiz Fotoğraflar', href: 'www.ucretsiz-fotograflar.com.tr', dims: '800 × 537', cat: 'Doğa', keys: ['lale', 'çiçek', 'bahçe', 'bahar', 'doğa', 'park', 'fotoğraf'] },
  { id: 'kedi', img: 'kedi', title: 'Uykucu sarman kedi fotoğrafı', site: 'Ücretsiz Fotoğraflar', href: 'www.ucretsiz-fotograflar.com.tr', dims: '800 × 537', cat: 'Doğa', keys: ['kedi', 'hayvan', 'evcil', 'sevimli', 'uyku', 'fotoğraf'] },
  { id: 'iz-domates', img: 'iz-domates', title: 'Domates fidesi dikimi ve bahçe bakımı', site: 'YouTube', href: 'www.youtube.com/izle/fide', dims: '800 × 537', cat: 'Doğa', keys: ['domates', 'fide', 'bahçe', 'sebze', 'doğa', 'tarım', 'saksı'] },
  { id: 'borek', img: 'borek', title: 'Ispanaklı börek tarifi (fırında çıtır)', site: 'Lezzetli Tarifler', href: 'www.lezzetli-tarifler.com.tr/borek', dims: '800 × 537', cat: 'Yemek', keys: ['börek', 'ıspanak', 'tarif', 'yemek', 'hamur işi', 'mutfak', 'kahvaltı'] },
  { id: 'mercimek', img: 'mercimek', title: 'Lokanta usulü kırmızı mercimek çorbası', site: 'Lezzetli Tarifler', href: 'www.lezzetli-tarifler.com.tr/mercimek', dims: '800 × 800', cat: 'Yemek', keys: ['mercimek', 'çorba', 'tarif', 'yemek', 'sıcak', 'mutfak'] },
  { id: 'iz-cay', img: 'iz-cay', title: 'Türk çayı nasıl demlenir?', site: 'YouTube', href: 'www.youtube.com/izle/cay', dims: '800 × 537', cat: 'Yemek', keys: ['çay', 'demleme', 'içecek', 'mutfak', 'yemek', 'bardak', 'kahvaltı'] },
  { id: 'urun-tava', img: 'urun-tava', title: 'Döküm demir ızgara tava', site: 'Fırsat Pazarı', href: 'www.firsat-pazari.com.tr', dims: '640 × 640', cat: 'Ev & Mutfak', keys: ['tava', 'döküm', 'mutfak', 'alışveriş', 'yemek', 'ürün', 'ev'] },
  { id: 'urun-caydanlik', img: 'urun-caydanlik', title: 'Paslanmaz çelik aile çaydanlığı', site: 'Fırsat Pazarı', href: 'www.firsat-pazari.com.tr', dims: '640 × 640', cat: 'Ev & Mutfak', keys: ['çaydanlık', 'çay', 'mutfak', 'çelik', 'alışveriş', 'ürün', 'ev'] },
  { id: 'urun-termos', img: 'urun-termos', title: 'Paslanmaz çelik termos (1 litre)', site: 'Fırsat Pazarı', href: 'www.firsat-pazari.com.tr', dims: '640 × 857', cat: 'Ev & Mutfak', keys: ['termos', 'kamp', 'çay', 'mutfak', 'alışveriş', 'ürün', 'ev'] },
  { id: 'urun-ampul', img: 'urun-ampul', title: 'Tasarruflu LED ampul (gün ışığı)', site: 'Fırsat Pazarı', href: 'www.firsat-pazari.com.tr', dims: '640 × 429', cat: 'Ev & Mutfak', keys: ['ampul', 'led', 'aydınlatma', 'ev', 'alışveriş', 'ürün', 'enerji'] },
  { id: 'urun-battaniye', img: 'urun-battaniye', title: 'Yumuşak polar TV battaniyesi', site: 'Fırsat Pazarı', href: 'www.firsat-pazari.com.tr', dims: '640 × 640', cat: 'Ev & Mutfak', keys: ['battaniye', 'ev', 'kış', 'salon', 'alışveriş', 'ürün'] },
  { id: 'urun-sepet', img: 'urun-sepet', title: 'Örgü çamaşır ve düzenleme sepeti', site: 'Fırsat Pazarı', href: 'www.firsat-pazari.com.tr', dims: '640 × 640', cat: 'Ev & Mutfak', keys: ['sepet', 'düzen', 'ev', 'banyo', 'alışveriş', 'ürün'] },
  { id: 'svg-katplani', svg: SVG_CARDS.katplani, title: 'Örnek 2+1 daire kat planı', site: 'İlan Pazarı', href: 'www.ilan-pazari.com.tr', dims: '1200 × 800', cat: 'Ev & Mutfak', keys: ['kat planı', 'daire', 'ev', 'emlak', 'kiralık', 'ilan', 'mimari', 'oda'] },
  { id: 'iz-egzersiz', img: 'iz-egzersiz', title: 'Sandalyede sağlıklı egzersiz hareketleri', site: 'YouTube', href: 'www.youtube.com/izle/egzersiz', dims: '800 × 1071', cat: 'Yaşam & Eğitim', keys: ['egzersiz', 'spor', 'sağlık', 'sandalye', 'yaşam', 'hareket'] },
  { id: 'iz-telefon', img: 'iz-telefon', title: 'Telefon dolandırıcılığına karşı güvenlik uyarısı', site: 'Günün Haberleri', href: 'www.gunun-haberleri.com.tr/haber/2', dims: '800 × 1071', cat: 'Yaşam & Eğitim', keys: ['telefon', 'güvenlik', 'dolandırıcı', 'sms', 'şifre', 'uyarı', 'eğitim'] },
  { id: 'svg-edevlet', svg: SVG_CARDS.edevlet, title: 'e-Devlet Kapısı portal önizleme', site: 'e-Devlet Kapısı', href: 'www.turkiye.gov.tr', dims: '1200 × 750', cat: 'Yaşam & Eğitim', keys: ['e-devlet', 'devlet', 'belge', 'portal', 'kamu', 'türkiye', 'başvuru'] },
  { id: 'svg-belediye', svg: SVG_CARDS.belediye, title: 'Çınar Belediyesi hizmet ve kurs kartı', site: 'Çınar Belediyesi', href: 'www.cinar.bel.tr', dims: '1200 × 750', cat: 'Yaşam & Eğitim', keys: ['belediye', 'çınar', 'kurs', 'hizmet', 'başvuru', 'kültür', 'duyuru', 'eğitim'] },
];

// Önemli anlar (Videolar sekmesi)
const VIDEO_MOMENTS = {
  cay: [['0:00', 'Giriş ve malzemeler'], ['1:15', 'Demleme oranı'], ['3:30', 'Püf noktaları']],
  fide: [['0:00', 'Toprak hazırlığı'], ['1:10', 'Fide dikimi'], ['2:55', 'İlk sulama']],
  egzersiz: [['0:00', 'Doğru oturuş'], ['1:40', 'Kol ve omuz'], ['4:10', 'Esneme ve bitiş']],
  dolandirici: [['0:00', 'Sık yapılan tuzak'], ['1:45', 'SMS kodu uyarısı'], ['3:50', 'Ne yapmalı?']],
};

const NEWS_CATS = ['Tümü', 'Gündem', 'Yerel', 'Ekonomi', 'Eğitim & Sağlık'];

const box = searchBox;
export function googleSite({ SEARCH_HOST, RESULTS, AD, AD_DEVLET, PHOTOS, sorunSonuc, getSites, HARITA_HOST, GUN_HOST }) {
  const fold = (s) => String(s).toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
  const words = (q) => String(q).toLocaleLowerCase('tr').split(/\s+/).filter(Boolean);
  const indexed = RESULTS.map((r) => ({ r, keys: r.keys.map(fold) }));

  function search(q) {
    const w = words(q), sk = sorunSonuc(q);
    const phrase = fold(w.join(' ')), tokens = words(phrase).filter((x) => x.length > 1);
    // Kısa kelimeler yalnız tam eşleşirse puan alır. “e ticaret” tüm sayfaları getirmesin.
    const hits = sk ? sk.hits : indexed.map(({ r, keys }) => {
      let score = 0;
      for (const token of tokens) {
        if (keys.includes(token)) score += 4;
        else if (token.length >= 3 && keys.some((k) => !k.includes(' ') && (k.includes(token) || (k.length >= 3 && token.includes(k))))) score++;
      }
      if (keys.some((k) => k.includes(' ') && phrase.includes(k))) score += 10;
      return { r, score };
    }).filter((x) => x.score).sort((a, b) => b.score - a.score).map((x) => x.r);
    const devlet = w.some((x) => x.includes('devlet'));
    const showAd = sk || devlet || w.some((x) => ['indir', 'program', 'yavaş', 'hızlandır', 'resim'].some((k) => x.includes(k)));
    const ad = showAd ? (sk ? sk.ad : devlet ? AD_DEVLET : AD) : null;
    return { hits, ad };
  }

  const avatar = (ctx) => `<span class="gg-av" title="Google Hesabı">${esc((ctx.desk.settings.user || 'K').charAt(0).toLocaleUpperCase('tr'))}</span>`;
  const topLinks = (ctx) => `<nav class="gg-top">${soon('gg-tl', 'Gmail', 'Gmail')}<button type="button" class="gg-tl gg-tl-btn" data-act="topimg">Görseller</button>${soon('gg-ib', 'Google uygulamaları', icApps(22))}${avatar(ctx)}</nav>`;

  const TABS = [['all', 'Tümü'], ['img', 'Görseller'], ['news', 'Haberler'], ['vid', 'Videolar'], ['map', 'Haritalar']];
  const header = (q, ctx, tab) => `<header class="gg-rh"><a class="gg-home" data-href="${SEARCH_HOST}" title="Google">${gLogo('sm')}</a>${box(q, false)}<span class="gg-rr">${soon('gg-ib', 'Ayarlar', ic('gear', 22))}${soon('gg-ib', 'Google uygulamaları', icApps(22))}${avatar(ctx)}</span></header>
    <nav class="gg-tabs">${TABS.map(([k, l]) => `<button type="button" data-act="tab" data-v="${k}" class="${tab === k ? 'on' : ''}">${TAB_ICONS[k] || ''}<span>${l}</span></button>`).join('')}${soon('gg-tabmore', 'Diğer', `Diğer ${ic('down', 18)}`)}<span class="gg-tabsp"></span>${soon('gg-tabtools', 'Araçlar', 'Araçlar')}</nav>`;

  const thumbs = {
    'www.lezzetli-tarifler.com.tr/borek': 'borek',
    'www.lezzetli-tarifler.com.tr/mercimek': 'mercimek',
    'www.ucretsiz-fotograflar.com.tr': 'kapadokya',
    'www.firsat-pazari.com.tr': 'urun-tava',
    'www.youtube.com': 'iz-cay',
    'www.gazete-oku.com.tr': 'kis',
  };
  const preview = (r) => (thumbs[r.url] && FOTOLAR[thumbs[r.url]] ? `<img class="gg-preview" alt="" src="${FOTOLAR[thumbs[r.url]].src}">` : '');
  const row = (r, SITES, ad) => `<div class="gg-r${ad ? ' ad' : ''}">${ad ? '<div class="gg-sp"><b>Sponsorlu</b> · Reklam</div>' : ''}<div class="gg-rs">${favicon(siteLabel(r.url, SITES), r.url.split('/')[0])}<div class="gg-rn"><span class="gg-sn">${esc(siteLabel(r.url, SITES))}</span><cite class="gg-cite">${esc(crumb(r.url))}</cite></div></div>
    ${preview(r)}<a class="gg-rt" data-href="${r.url}"${ad ? ' data-ad="1"' : ''}>${r.title}</a><p class="gg-rd">${r.snip}</p></div>`;

  // İlgili aramalar: aramaya uygun 6 tıklanabilir öneri
  const relatedQueries = (q) => {
    const f = fold(q);
    let list;
    if (/borek|mercimek|tarif|corba|yemek|cay/.test(f)) {
      list = ['ıspanaklı börek tarifi', 'mercimek çorbası tarifi', 'çay nasıl demlenir', 'evde kolay yemekler', 'alışveriş', 'sağlıklı egzersiz'];
    } else if (/hava|yagmur|sicaklik|kis/.test(f)) {
      list = ['hava durumu İstanbul', 'hava durumu Ankara', 'hava durumu İzmir', 'kış lastiği uygulaması', 'haberler', 'harita'];
    } else if (/haber|gundem|gazete|belediye/.test(f)) {
      list = ['günün haberleri', 'yerel gazete', 'ücretsiz bilgisayar kursu', 'hava durumu', 'e-devlet', 'meb duyuruları'];
    } else if (/devlet|randevu|mhrs|enabiz|saglik|hastane/.test(f)) {
      list = ['e-devlet giriş', 'mhrs hastane randevusu', 'e-nabız reçete', 'belediye başvuru formu', 'meb kurslar', 'haberler'];
    } else if (/alisveris|ticaret|indirim|firsat|tava|termos/.test(f)) {
      list = ['fırsat pazarı', 'döküm tava', 'paslanmaz termos', 'çaydanlık takımı', 'led ampul', 'kiralık ev ilanları'];
    } else if (/program|indir|resim|yazici|hiz|pdf/.test(f)) {
      list = ['resim gösterici program indir', 'ücretsiz fotoğraflar', 'internet hız testi', 'ilovepdf birleştirme', 'yazıcı sürücüleri', 'canva tasarım'];
    } else {
      list = ['börek tarifi', 'hava durumu', 'haberler', 'alışveriş', 'e-devlet', 'ücretsiz fotoğraflar'];
    }
    const clean = list.filter((x) => fold(x) !== f);
    const pool = ['börek tarifi', 'hava durumu', 'haberler', 'alışveriş', 'e-devlet', 'harita', 'youtube', 'ücretsiz fotoğraflar'];
    for (const p of pool) {
      if (clean.length >= 6) break;
      if (fold(p) !== f && !clean.some((c) => fold(c) === fold(p))) clean.push(p);
    }
    return clean.slice(0, 6);
  };
  const relatedBox = (q) => `<section class="gg-rel" aria-label="İlgili aramalar"><h2>İlgili aramalar</h2><div class="gg-rel-grid">${relatedQueries(q).map((t) => `<button type="button" class="gg-rel-pill" data-q="${escAttr(t)}">${ic('search', 16)}<span>${esc(t)}</span></button>`).join('')}</div></section>`;

  // Görseller sekmesi yardımcıları
  const imgMedia = (item, cls = '') => (item.svg
    ? `<div class="gg-isvg ${cls}">${item.svg}</div>`
    : `<img class="${cls}" src="${FOTOLAR[item.img]?.src || ''}" alt="${esc(item.title)}">`);

  const scoreImg = (item, tokens) => {
    if (!tokens.length) return 0;
    const hay = fold(`${item.title} ${item.site} ${item.cat} ${item.keys.join(' ')}`);
    let s = 0;
    for (const tk of tokens) {
      if (item.keys.some((k) => fold(k) === tk)) s += 5;
      else if (hay.includes(tk)) s += 2;
    }
    return s;
  };

  const imgs = (q, st) => {
    const cat = st.imgCat || 'Tümü';
    const tokens = words(fold(q)).filter((x) => x.length > 1);
    const scored = IMG_GALLERY.map((item, idx) => ({ item, idx, score: scoreImg(item, tokens) }));
    const matchCount = scored.filter((x) => x.score > 0).length;

    let sorted;
    if (cat !== 'Tümü') {
      sorted = scored.filter((x) => x.item.cat === cat).sort((a, b) => b.score - a.score || a.idx - b.idx);
    } else {
      const topCat = scored.filter((x) => x.score > 0).sort((a, b) => b.score - a.score)[0]?.item.cat;
      sorted = scored.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        const aSame = topCat && a.item.cat === topCat ? 1 : 0;
        const bSame = topCat && b.item.cat === topCat ? 1 : 0;
        if (bSame !== aSame) return bSame - aSame;
        return a.idx - b.idx;
      });
    }
    const list = sorted.map((x) => x.item);
    const picked = st.imgPick ? IMG_GALLERY.find((x) => x.id === st.imgPick) : null;
    const similar = picked
      ? IMG_GALLERY.filter((x) => x.id !== picked.id)
          .sort((a, b) => (b.cat === picked.cat ? 1 : 0) - (a.cat === picked.cat ? 1 : 0))
          .slice(0, 3)
      : [];

    const chips = `<div class="gg-chips" role="tablist" aria-label="Görsel kategorileri">${IMG_CATS.map((c) => `<button type="button" role="tab" aria-selected="${cat === c}" class="gg-chip${cat === c ? ' on' : ''}" data-act="imgcat" data-v="${escAttr(c)}">${esc(c)}</button>`).join('')}</div>`;
    const noteText = cat !== 'Tümü'
      ? `<b>${esc(cat)}</b> kategorisinde ${list.length} görsel gösteriliyor`
      : matchCount > 0
        ? `“${esc(q)}” için ${matchCount} doğrudan eşleşme ve benzer görseller (${list.length} sonuç)`
        : `Tam eşleşme yok, benzer görseller gösteriliyor. “${esc(q)}” için ${list.length} görsel`;

    const grid = `<div class="gg-imgs">${list.map((p) => `<figure class="gg-icard${picked?.id === p.id ? ' on' : ''}" data-act="imgpick" data-id="${escAttr(p.id)}" role="button" tabindex="0" aria-label="${escAttr(p.title)}">
      <div class="gg-ithumb">
        ${imgMedia(p, 'gg-ipic')}
        <span class="gg-idims">${esc(p.dims)}</span>
      </div>
      <figcaption>
        <span class="gg-isrc">${favicon(p.site, p.href)}<small>${esc(p.site)}</small></span>
        <b>${esc(p.title)}</b>
      </figcaption>
    </figure>`).join('')}</div>`;

    const drawer = picked ? `<aside class="gg-img-panel" aria-label="Görsel önizleme">
      <div class="gg-ip-head">
        <span class="gg-ip-site">${favicon(picked.site, picked.href)}<span>${esc(picked.site)}</span></span>
        <button type="button" class="gg-ip-close" data-act="imgclose" aria-label="Önizlemeyi kapat">Kapat ✕</button>
      </div>
      <div class="gg-ip-stage">
        ${imgMedia(picked, 'gg-ip-big')}
        <span class="gg-ip-badge">${esc(picked.dims)}</span>
      </div>
      <div class="gg-ip-info">
        <span class="gg-ip-cat">${esc(picked.cat)}</span>
        <h3>${esc(picked.title)}</h3>
        <p class="gg-ip-url">${esc(crumb(picked.href))}</p>
        <a class="gg-ip-visit" data-href="${escAttr(picked.href)}">Siteyi ziyaret et</a>
        <p class="gg-ip-note">Görseller telif hakkına tabi olabilir. Kendi çalışmalarınızda kullanmadan önce lisans bilgilerini kontrol edin.</p>
      </div>
      <div class="gg-ip-sim">
        <h4>Benzer görseller</h4>
        <div class="gg-ip-sim-grid">${similar.map((s) => `<button type="button" class="gg-ip-sth" data-act="imgpick" data-id="${escAttr(s.id)}" title="${escAttr(s.title)}">${imgMedia(s, '')}<span>${esc(s.title)}</span></button>`).join('')}</div>
      </div>
    </aside>` : '';

    return `${chips}<p class="gg-note">${noteText}</p>
      <div class="gg-img-layout${picked ? ' has-panel' : ''}">
        <div class="gg-img-main">
          ${grid}
          <p class="gg-warn">Görsellerin çoğunun <b>telif hakkı</b> vardır: izinsiz kullanmayın; serbest kullanım yazan sitelerden alın.</p>
        </div>
        ${drawer}
      </div>`;
  };

  // Haberler sekmesi (7 haber kartı; ilk 3 Günün Haberleri başlığı test kancasıyla birebir uyumlu)
  const NEWS_ITEMS = [
    {
      href: `${GUN_HOST}/haber/1`,
      source: 'Günün Haberleri',
      favKey: 'gunun',
      time: '2 saat önce',
      cat: 'Yerel',
      title: 'Belediyeden yaşlılara ücretsiz bilgisayar kursu',
      snip: 'Kurslar her hafta salı ve perşembe günleri yapılacak; katılımcılara sertifika verilecek.',
      svg: SVG_CARDS.kurs,
    },
    {
      href: `${GUN_HOST}/haber/0`,
      source: 'Günün Haberleri',
      favKey: 'gunun',
      time: '5 saat önce',
      cat: 'Gündem',
      title: 'Kış lastiği uygulaması yarın başlıyor',
      snip: 'Sürücülerin kış lastiği takması için son gün yaklaşıyor.',
      img: 'kis',
    },
    {
      href: `${GUN_HOST}/haber/2`,
      source: 'Günün Haberleri',
      favKey: 'gunun',
      time: 'Dün',
      cat: 'Ekonomi',
      title: 'Dolandırıcılara karşı uyarı: kodunuzu kimseyle paylaşmayın',
      snip: 'Bankalar, telefonla şifre ya da doğrulama kodu istenmesinin dolandırıcılık olduğunu hatırlattı.',
      img: 'iz-telefon',
    },
    {
      href: 'www.gazete-oku.com.tr/haber/1',
      source: 'Gazete Oku',
      favKey: 'www.gazete-oku.com.tr',
      time: 'bugün 08:30',
      cat: 'Eğitim & Sağlık',
      title: 'Eczaneler nöbetçi listesini yeniledi',
      snip: 'Hafta sonu nöbetçi eczanelerin güncel listesi eczacı odasının internet sitesinde yayımlandı.',
      img: 'iz-egzersiz',
    },
    {
      href: 'www.gazete-oku.com.tr/haber/2',
      source: 'Gazete Oku',
      favKey: 'www.gazete-oku.com.tr',
      time: 'dün 19:40',
      cat: 'Gündem',
      title: 'Hafta sonu hava yağışlı geçecek',
      snip: 'Meteoroloji cumartesi günü sağanak yağış beklendiğini, pazar günü havanın açacağını duyurdu.',
      svg: SVG_CARDS.hava,
    },
    {
      href: 'www.cinar.bel.tr',
      source: 'Çınar Belediyesi',
      favKey: 'www.cinar.bel.tr',
      time: 'dün 15:20',
      cat: 'Yerel',
      title: 'Çınar Belediyesi mahalle aydınlatma ve kaldırım çalışmalarını sürdürüyor',
      snip: 'Atatürk Bulvarı ve yan sokaklarda yeni enerji tasarruflu LED aydınlatma direkleri devreye alınıyor.',
      svg: SVG_CARDS.belediye,
    },
    {
      href: 'www.meb.gov.tr/duyurular/bilgisayar-isletmenligi',
      source: 'Millî Eğitim Bakanlığı',
      favKey: 'www.meb.gov.tr',
      time: '2 gün önce',
      cat: 'Eğitim & Sağlık',
      title: 'Halk eğitimi merkezlerinde yeni bilgisayar işletmenliği kursları açıldı',
      snip: 'Yetişkinlere yönelik temel bilgisayar ve ofis uygulamaları kursları için başvurular başladı.',
      img: 'iz-cay',
    },
  ];

  const news = (q, st) => {
    const cat = st.newsCat || 'Tümü';
    const list = cat === 'Tümü' ? NEWS_ITEMS : NEWS_ITEMS.filter((n) => n.cat === cat);
    const chips = `<div class="gg-chips" role="tablist" aria-label="Haber kategorileri">${NEWS_CATS.map((c) => `<button type="button" role="tab" aria-selected="${cat === c}" class="gg-chip${cat === c ? ' on' : ''}" data-act="newscat" data-v="${escAttr(c)}">${esc(c)}</button>`).join('')}</div>`;
    return `${chips}<p class="gg-note">“${esc(q)}” için son haberler${cat !== 'Tümü' ? ` · <b>${esc(cat)}</b>` : ''}</p>
      <div class="gg-news-list">${list.map((n) => `<article class="gg-r gg-news">
        <div class="gg-news-body">
          <div class="gg-rs">${favicon(n.source, n.favKey)}<div class="gg-rn"><span class="gg-sn">${esc(n.source)}</span><cite class="gg-cite">${esc(n.time)} · ${esc(n.cat)}</cite></div></div>
          <a class="gg-rt" data-href="${n.href}">${n.title}</a>
          <p class="gg-rd">${esc(n.snip)}</p>
        </div>
        <div class="gg-nth" aria-hidden="true">${n.svg ? `<div class="gg-isvg">${n.svg}</div>` : `<img src="${FOTOLAR[n.img]?.src || ''}" alt="">`}</div>
      </article>`).join('')}</div>
      <p class="gg-warn">Haberler tarihe göre sıralanır; yine de haberin asıl kaynağına ve tarihine bakın.</p>`;
  };

  // Videolar sekmesi
  const vids = (q) => {
    const w = words(q), pick = VIDEOS.filter((v) => w.some((x) => v.keys.some((k) => k.includes(x) || x.includes(k)) || v.title.toLocaleLowerCase('tr').includes(x)));
    const list = pick.length ? pick : VIDEOS;
    return `<p class="gg-note">“${esc(q)}” için videolar${pick.length ? '' : ' (tam eşleşme yok, benzerleri gösteriliyor)'}</p>
      <div class="gg-vid-list">${list.map((v) => {
        const moments = VIDEO_MOMENTS[v.id] || [['0:00', 'Giriş'], ['1:15', 'Uygulama'], ['3:30', 'İpuçları']];
        return `<article class="gg-vid">
          <a class="gg-vth" data-href="www.youtube.com/izle/${v.id}" aria-label="${escAttr(v.title)}">
            <img src="${FOTOLAR[v.img]?.src || ''}" alt="">
            <i class="gg-vplay">${ic('play', 22)}</i>
            <span class="gg-vdur">${fmtDur(v.dur)}</span>
          </a>
          <div class="gg-vinfo">
            <div class="gg-vsrc"><span class="gg-yt-badge">${ic('play', 12)}</span><cite class="gg-cite">YouTube › www.youtube.com › izle › ${esc(v.id)}</cite></div>
            <a class="gg-rt" data-href="www.youtube.com/izle/${v.id}">${esc(v.title)}</a>
            <p class="gg-vmeta"><b>${esc(v.by)}</b> · ${esc(v.views)} izlenme · 2 hafta önce</p>
            <p class="gg-rd">${esc(v.cc?.[0] || '')} ${esc(v.cc?.[1] || '')}</p>
            <div class="gg-vmoments"><span class="gg-vm-lbl">Önemli anlar:</span>${moments.map(([t, l]) => `<a class="gg-vm-chip" data-href="www.youtube.com/izle/${v.id}"><b>${t}</b> ${esc(l)}</a>`).join('')}</div>
          </div>
        </article>`;
      }).join('')}</div>`;
  };

  return {
    name: 'Google', secure: true,
    act(a, v, ctx, el) {
      if (a === 'topimg') {
        ctx.state.tab = 'img';
        ctx.state.tabQ = 'manzara';
        ctx.state.imgCat = 'Tümü';
        ctx.state.imgPick = null;
        ctx.emit('search-tab', { tab: 'img' });
        ctx.visit(SEARCH_HOST, '/search', 'manzara');
      } else if (a === 'tab') {
        const k = el.dataset.v;
        ctx.emit('search-tab', { tab: k });
        if (k === 'map') { ctx.visit(HARITA_HOST); return; }
        ctx.state.tab = k;
        ctx.state.tabQ = ctx.loc.q;
        ctx.state.imgPick = null;
        ctx.refresh();
      } else if (a === 'imgcat') {
        ctx.state.imgCat = el.dataset.v;
        ctx.state.imgPick = null;
        ctx.refresh();
      } else if (a === 'imgpick') {
        const id = el.dataset.id;
        ctx.state.imgPick = ctx.state.imgPick === id ? null : id;
        ctx.refresh();
      } else if (a === 'imgclose') {
        ctx.state.imgPick = null;
        ctx.refresh();
      } else if (a === 'newscat') {
        ctx.state.newsCat = el.dataset.v;
        ctx.refresh();
      } else if (a === 'lucky') {
        // Kendimi Şanslı Hissediyorum: ilk sonuca doğrudan gider
        const q = (v.q || '').trim();
        const first = q && search(q).hits[0];
        if (!first) { ctx.desk.toast('Kendimi Şanslı Hissediyorum', 'Önce kutuya aradığınız şeyi yazın. Bu düğme sizi ilk sonuca doğrudan götürür.', 'ⓘ', 5000); return; }
        ctx.emit('search-lucky', { q });
        const i = first.url.indexOf('/');
        ctx.visit(i < 0 ? first.url : first.url.slice(0, i), i < 0 ? '/' : first.url.slice(i));
      }
    },
    render(path, q, ctx) {
      const SITES = getSites();
      if (path.startsWith('/search')) {
        const sameQ = ctx && ctx.state.tabQ === q;
        const tab = sameQ ? ctx.state.tab || 'all' : 'all';
        const st = sameQ ? ctx.state : {};
        const head = header(q, ctx, tab);
        if (tab === 'img') return page(`${q} - Google Görseller`, `${head}<main class="gg-body wide">${imgs(q, st)}</main>`);
        if (tab === 'news') return page(`${q} - Google Haberler`, `${head}<main class="gg-body wide-news">${news(q, st)}</main>`);
        if (tab === 'vid') return page(`${q} - Google Video`, `${head}<main class="gg-body wide-vid">${vids(q)}</main>`);
        const { hits, ad } = search(q);
        const empty = `<p class="gg-none">Aramanız - <b>${esc(q)}</b> - hiçbir belgeyle eşleşmedi.</p><p>Öneriler:</p><ul><li>Tüm sözcüklerin doğru yazıldığından emin olun.</li><li>Farklı anahtar sözcükler deneyin.</li><li>Daha genel anahtar sözcükler deneyin.</li></ul>`;
        return page(`${q} - Google Arama`, `${head}<main class="gg-body">${hits.length ? `<p class="gg-count">${count(hits.length, q)}</p>` : ''}${ad ? row(ad, SITES, true) : ''}${hits.map((r) => row(r, SITES)).join('') || empty}${relatedBox(q)}</main>`);
      }
      return page('Google', `<div class="gg-homepg">${topLinks(ctx)}<main class="gg-center">${gLogo('xl')}${box('', true, `<div class="gg-btns"><button type="submit" class="gg-btn">Google'da Ara</button><button type="button" class="gg-btn" data-act="lucky">Kendimi Şanslı Hissediyorum</button></div>`)}
        <p class="gg-lang">Google.com.tr şu dilde de kullanılabilir: ${soon('gg-lnk', 'English', 'English')}</p>
        <p class="gg-tip">Deneyin: <a data-q="börek tarifi">börek tarifi</a> · <a data-q="hava durumu">hava durumu</a> · <a data-q="haberler">haberler</a> · <a data-q="alışveriş">alışveriş</a></p></main>
        <footer class="gg-ft"><div class="gg-ft1">Türkiye</div><div class="gg-ft2"><span>${soon('gg-lnk', 'Hakkında', 'Hakkında')}${soon('gg-lnk', 'Reklam', 'Reklam')}${soon('gg-lnk', 'İşletme', 'İşletme')}${soon('gg-lnk', 'Arama nasıl çalışır?', 'Arama nasıl çalışır?')}</span><span>${soon('gg-lnk', 'Gizlilik', 'Gizlilik')}${soon('gg-lnk', 'Şartlar', 'Şartlar')}${soon('gg-lnk', 'Ayarlar', 'Ayarlar')}</span></div></footer></div>`);
    },
  };
}
