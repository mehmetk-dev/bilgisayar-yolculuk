// Canva (alıştırma sürümü): tarayıcı içinde gerçekçi grafik tasarım arayüzü.
// Şablon seçme, tuval boyutu, metin düzenleme, renk/kontrast, bileşen/rozet ekleme ve PNG/PDF indirme.
import { esc } from './util.js';

export const CANVA_HOST = 'www.canva.com';

const FORMATS = {
  kare: { label: 'Instagram Gönderisi', dim: '1080 × 1080 px', ratio: '1 / 1', cls: 'cv-kare' },
  afis: { label: 'A4 Dikey Afiş', dim: '21 × 29,7 cm', ratio: '3 / 4', cls: 'cv-afis' },
  hikaye: { label: 'Instagram Hikâyesi', dim: '1080 × 1920 px', ratio: '9 / 16', cls: 'cv-hikaye' },
};

const BG_COLORS = [
  { id: 'lacivert', name: 'Gece Laciverti', hex: '#1b2a4a', dark: true },
  { id: 'krem', name: 'Krem Kâğıt', hex: '#faf3e3', dark: false },
  { id: 'yesil', name: 'Orman Yeşili', hex: '#1e4635', dark: true },
  { id: 'bordo', name: 'Bordo', hex: '#6e1d2f', dark: true },
  { id: 'beyaz', name: 'Beyaz', hex: '#ffffff', dark: false },
  { id: 'sari', name: 'Bal Sarısı', hex: '#f8d86c', dark: false },
  { id: 'antrasit', name: 'Antrasit', hex: '#23272f', dark: true },
  { id: 'gok', name: 'Açık Mavi', hex: '#e6f2ff', dark: false },
];

const TEXT_COLORS = [
  { id: 'beyaz', name: 'Beyaz', hex: '#ffffff' },
  { id: 'lacivert', name: 'Lacivert', hex: '#1b2a4a' },
  { id: 'siyah', name: 'Koyu Gri', hex: '#18191b' },
  { id: 'altin', name: 'Altın Sarısı', hex: '#ffd54f' },
  { id: 'bordo', name: 'Bordo', hex: '#8b1e3f' },
  { id: 'yesil', name: 'Yeşil', hex: '#1b5e20' },
];

const BADGES = [
  { id: 'indirim', label: '%20 İNDİRİM', bg: '#ffd54f', fg: '#1b2a4a' },
  { id: 'ucretsiz', label: 'ÜCRETSİZ GİRİŞ', bg: '#2e7d32', fg: '#ffffff' },
  { id: 'yeni', label: 'YENİ DÖNEM', bg: '#7d2ae8', fg: '#ffffff' },
  { id: 'kahve', label: '☕ TAZE KAHVE', bg: '#ffecb3', fg: '#3e2723' },
  { id: 'kitap', label: '📚 KİTAP TAKASI', bg: '#e3f2fd', fg: '#0d47a1' },
  { id: 'konum', label: '📍 KÜLTÜR MERKEZİ', bg: '#fce4ec', fg: '#880e4f' },
];

const TEMPLATES = [
  {
    id: 'kafe',
    name: 'Kafe Kampanyası',
    format: 'kare',
    tag: 'Sosyal Medya',
    bg: '#1b2a4a',
    accent: '#ffd54f',
    title: 'Sabah Kahvesi',
    sub: 'Her gün 08.00 – 11.00 arası taze filtre kahve',
    detail: 'Çınar Kafe · Cumhuriyet Cad. No: 14',
    titleColor: '#ffffff',
    subColor: '#e2e8f0',
    titleSize: 34,
    align: 'center',
    badge: 'kahve',
  },
  {
    id: 'etkinlik',
    name: 'Etkinlik Afişi',
    format: 'afis',
    tag: 'A4 Baskı',
    bg: '#faf3e3',
    accent: '#1b2a4a',
    title: 'Mahalle Kitap Takası',
    sub: 'Okuduğun kitabı getir, yenisini seç',
    detail: 'Cumartesi · 14.00 · Kültür Merkezi Bahçesi',
    titleColor: '#1b2a4a',
    subColor: '#334155',
    titleSize: 32,
    align: 'center',
    badge: 'ucretsiz',
  },
  {
    id: 'kurs',
    name: 'Kurs & Atölye',
    format: 'afis',
    tag: 'Duyuru',
    bg: '#1e4635',
    accent: '#ffd54f',
    title: 'Bilgisayar Atölyesi',
    sub: 'Yetişkinler için uygulamalı ofis ve internet eğitimi',
    detail: 'Kayıtlar 15 Ekim’e kadar · Kontenjan 20 kişi',
    titleColor: '#ffffff',
    subColor: '#dcfce7',
    titleSize: 32,
    align: 'left',
    badge: 'yeni',
  },
  {
    id: 'indirim',
    name: 'Mağaza Duyurusu',
    format: 'kare',
    tag: 'Kampanya',
    bg: '#6e1d2f',
    accent: '#ffd54f',
    title: 'Hafta Sonu İndirimi',
    sub: 'Seçili kırtasiye ve defterlerde geçerlidir',
    detail: 'Cumartesi – Pazar · 10.00 – 20.00',
    titleColor: '#ffffff',
    subColor: '#fde8e8',
    titleSize: 34,
    align: 'center',
    badge: 'indirim',
  },
  {
    id: 'bos',
    name: 'Boş Tasarım',
    format: 'kare',
    tag: 'Sıfırdan',
    bg: '#ffffff',
    accent: '#7d2ae8',
    title: 'Başlık ekleyin',
    sub: 'Alt başlık veya kısa açıklama',
    detail: 'Tarih · Saat · Yer',
    titleColor: '#18191b',
    subColor: '#475569',
    titleSize: 28,
    align: 'center',
    badge: '',
  },
];

function luminance(hex) {
  const h = (hex || '#ffffff').replace('#', '');
  const parts = h.length === 3 ? h.split('').map((c) => c + c) : (h.match(/../g) || ['ff', 'ff', 'ff']);
  return parts.reduce((sum, x, i) => {
    const v = parseInt(x, 16) / 255;
    return sum + [0.2126, 0.7152, 0.0722][i] * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  }, 0) + 0.05;
}

export function contrastRatio(hexA, hexB) {
  const a = luminance(hexA);
  const b = luminance(hexB);
  return Math.max(a / b, b / a);
}

function defaultState() {
  return {
    tab: 'sablonlar',
    format: 'kare',
    fileName: 'Yeni Tasarım',
    templateId: 'bos',
    bg: '#ffffff',
    title: 'Başlık ekleyin',
    sub: 'Alt başlık veya kısa açıklama',
    detail: 'Tarih · Saat · Yer',
    titleColor: '#18191b',
    subColor: '#475569',
    titleSize: 28,
    align: 'center',
    bold: true,
    badge: '',
    selected: 'title',
    shareOpen: false,
    exportType: 'png',
    notice: '',
    history: [], redo: [], zoom: 100, panelHidden: false,
    italic: false, underline: false,
  };
}

function snapshot(st) {
  return {
    templateId: st.templateId, format: st.format, bg: st.bg, title: st.title, sub: st.sub, detail: st.detail,
    titleColor: st.titleColor, subColor: st.subColor, titleSize: st.titleSize,
    align: st.align, bold: st.bold, italic: st.italic, underline: st.underline, badge: st.badge,
  };
}

function pushHistory(st) {
  st.redo = [];
  st.history = [...(st.history || []).slice(-12), snapshot(st)];
}

function renderSvgDataUrl(st) {
  const isAfis = st.format === 'afis';
  const isHikaye = st.format === 'hikaye';
  const w = 600;
  const h = isAfis ? 800 : isHikaye ? 960 : 600;
  const badgeObj = BADGES.find((b) => b.id === st.badge);
  const anchor = st.align === 'left' ? 'start' : st.align === 'right' ? 'end' : 'middle';
  const x = st.align === 'left' ? 56 : st.align === 'right' ? w - 56 : w / 2;
  const badgeSvg = badgeObj
    ? `<rect x="${w / 2 - 115}" y="${h - 110}" width="230" height="44" rx="22" fill="${badgeObj.bg}"/><text x="${w / 2}" y="${h - 82}" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="700" fill="${badgeObj.fg}">${esc(badgeObj.label)}</text>`
    : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <rect width="${w}" height="${h}" fill="${st.bg}"/>
    <rect x="28" y="28" width="${w - 56}" height="${h - 56}" rx="18" fill="none" stroke="${st.titleColor}" stroke-opacity="0.22" stroke-width="2" stroke-dasharray="8 6"/>
    <text x="${x}" y="${Math.round(h * 0.36)}" text-anchor="${anchor}" font-family="sans-serif" font-size="${Math.round(st.titleSize * 1.45)}" font-style="${st.italic ? "italic" : "normal"}" text-decoration="${st.underline ? "underline" : "none"}" font-weight="${st.bold ? 800 : 500}" fill="${st.titleColor}">${esc(st.title)}</text>
    <text x="${x}" y="${Math.round(h * 0.50)}" text-anchor="${anchor}" font-family="sans-serif" font-size="24" fill="${st.subColor}">${esc(st.sub)}</text>
    <text x="${x}" y="${Math.round(h * 0.64)}" text-anchor="${anchor}" font-family="sans-serif" font-size="20" fill="${st.subColor}">${esc(st.detail)}</text>
    ${badgeSvg}
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function pdfContent(st) {
  const badgeObj = BADGES.find((b) => b.id === st.badge);
  const fmt = FORMATS[st.format] || FORMATS.kare;
  return {
    format: 'pdf',
    pages: [
      `<div style="background:${st.bg};color:${st.titleColor};padding:34px 28px;border-radius:12px;text-align:${st.align};min-height:320px;display:flex;flex-direction:column;justify-content:center;gap:14px;border:1px solid rgba(0,0,0,.12)">
        <div style="font-size:${st.titleSize}px;font-style:${st.italic ? "italic" : "normal"};text-decoration:${st.underline ? "underline" : "none"};font-weight:${st.bold ? 800 : 500};line-height:1.15">${esc(st.title)}</div>
        <div style="font-size:17px;color:${st.subColor}">${esc(st.sub)}</div>
        <div style="font-size:14px;color:${st.subColor};opacity:.9">${esc(st.detail)}</div>
        ${badgeObj ? `<div style="margin-top:10px"><span style="display:inline-block;background:${badgeObj.bg};color:${badgeObj.fg};padding:6px 14px;border-radius:99px;font-weight:700;font-size:13px">${esc(badgeObj.label)}</span></div>` : ''}
      </div>
      <p class="pdf-small" style="margin-top:10px">Canva PDF Baskı çıktısı · ${esc(fmt.label)} (${esc(fmt.dim)})</p>`,
    ],
  };
}

function renderLeftPanel(st) {
  if (st.tab === 'sablonlar') {
    return `<div class="cv-ptitle">Hazır şablonlar</div>
      <p class="cv-pdesc">Bir şablona tıklayarak hızlıca başlayın; ardından yazıları ve renkleri kendinize göre değiştirin.</p>
      <div class="cv-tpls">${TEMPLATES.map((t) => `
        <button type="button" class="cv-tpl ${st.templateId === t.id ? 'on' : ''}" data-act="tpl" data-id="${t.id}">
          <div class="cv-tpl-prev" style="background:${t.bg};color:${t.titleColor}">
            <small style="color:${t.accent}">${esc(t.tag)}</small>
            <b>${esc(t.title)}</b>
          </div>
          <span>${esc(t.name)}</span>
        </button>`).join('')}</div>`;
  }
  if (st.tab === 'bilesenler') {
    return `<div class="cv-ptitle">Rozet ve etiketler</div>
      <p class="cv-pdesc">Dikkat çekmek istediğiniz bilgiyi (indirim, ücretsiz, konum) rozet olarak ekleyin.</p>
      <div class="cv-badges">${BADGES.map((b) => `
        <button type="button" class="cv-bitem ${st.badge === b.id ? 'on' : ''}" data-act="badge" data-id="${b.id}">
          <span style="background:${b.bg};color:${b.fg}">${esc(b.label)}</span>
        </button>`).join('')}
        ${st.badge ? '<button type="button" class="cv-clear" data-act="badge" data-id="">✕ Rozeti kaldır</button>' : ''}
      </div>`;
  }
  if (st.tab === 'metin') {
    return `<div class="cv-ptitle">Metin alanları</div>
      <p class="cv-pdesc">Tasarımınızdaki başlık, alt başlık ve yer/saat bilgisini buradan kolayca düzenleyin.</p>
      <form class="cv-tform" data-act="apply-text">
        <label>Ana başlık
          <input name="title" value="${esc(st.title)}" maxlength="60" autocomplete="off">
        </label>
        <label>Alt başlık / açıklama
          <input name="sub" value="${esc(st.sub)}" maxlength="90" autocomplete="off">
        </label>
        <label>Tarih, saat ve yer
          <input name="detail" value="${esc(st.detail)}" maxlength="90" autocomplete="off">
        </label>
        <button type="submit" class="cv-apply">Metni güncelle</button>
      </form>`;
  }
  return `<div class="cv-ptitle">Arka plan rengi</div>
    <p class="cv-pdesc">Koyu zeminde açık, açık zeminde koyu yazı kullanın.</p>
    <div class="cv-swatches">${BG_COLORS.map((c) => `
      <button type="button" class="cv-sw ${st.bg === c.hex ? 'on' : ''}" data-act="bg" data-hex="${c.hex}" title="${esc(c.name)}">
        <i style="background:${c.hex}"></i><span>${esc(c.name)}</span>
      </button>`).join('')}</div>
    <div class="cv-ptitle" style="margin-top:14px">Tuval boyutu</div>
    <div class="cv-fmts">${Object.entries(FORMATS).map(([k, f]) => `
      <button type="button" class="cv-fmt ${st.format === k ? 'on' : ''}" data-act="format" data-id="${k}">
        <b>${esc(f.label)}</b><small>${esc(f.dim)}</small>
      </button>`).join('')}</div>`;
}

const CANVA = {
  name: 'Canva',
  secure: true,
  render(path, q, ctx) {
    if (!ctx.state.inited) {
      Object.assign(ctx.state, defaultState(), { inited: true });
    }
    const st = ctx.state;
    const fmt = FORMATS[st.format] || FORMATS.kare;
    const badgeObj = BADGES.find((b) => b.id === st.badge);
    const ratio = contrastRatio(st.bg, st.titleColor);
    const lowContrast = ratio < 4.5;

    const shareMenu = st.shareOpen ? `
      <div class="cv-share-pop" role="dialog" aria-label="Paylaş ve İndir">
        <div class="cv-sp-head"><b>Tasarımı indir</b><button type="button" data-act="toggle-share" aria-label="Kapat">✕</button></div>
        <label class="cv-sp-lbl">Dosya adı
          <input class="cv-sp-inp" data-live="fileName" value="${esc(st.fileName)}" maxlength="40" autocomplete="off">
        </label>
        <div class="cv-sp-lbl">Dosya türü</div>
        <div class="cv-sp-types">
          <button type="button" class="cv-etype ${st.exportType === 'png' ? 'on' : ''}" data-act="export-type" data-id="png">
            <b>PNG</b><small>Sosyal medya ve ekran için önerilen resim</small>
          </button>
          <button type="button" class="cv-etype ${st.exportType === 'pdf' ? 'on' : ''}" data-act="export-type" data-id="pdf">
            <b>PDF Baskı</b><small>Yazıcı ve matbaa için yüksek kaliteli belge</small>
          </button>
        </div>
        <button type="button" class="cv-dl-btn" data-act="download">⬇ İndir (${st.exportType.toUpperCase()})</button>
      </div>` : '';

    return {
      title: `${st.fileName} – Canva`,
      html: `<div class="wp cv-app">
        <header class="cv-top">
          <div class="cv-top-l">
            <span class="cv-logo">Canva</span>
            <span class="cv-sep"></span>
            <input class="cv-name" data-live="fileName" value="${esc(st.fileName)}" aria-label="Tasarım adı" maxlength="40">
            <span class="cv-dim">${esc(fmt.label)} · ${esc(fmt.dim)}</span>
          </div>
          <div class="cv-top-r">
            <button type="button" class="cv-tbtn" data-act="undo" ${st.history.length ? '' : 'disabled'} title="Geri al">↶ Geri al</button>
            <button type="button" class="cv-tbtn" data-act="redo" ${st.redo.length ? '' : 'disabled'} title="Yinele" aria-label="Yinele">↷</button>
            <button type="button" class="cv-share-btn" data-act="toggle-share">Paylaş / İndir</button>
            ${shareMenu}
          </div>
        </header>

        <div class="cv-body">
          <nav class="cv-rail" aria-label="Tasarım araçları">
            ${[
              ['sablonlar', 'M3 3h7v8H3zM14 3h7v5h-7zM3 15h7v6H3zM14 12h7v9h-7z', 'Şablonlar'],
              ['metin', 'M4 7V4h16v3M12 4v16M8 20h8', 'Metin'],
              ['bilesenler', 'M3 12l5-9 5 9zM3 15h8v6H3zM21 16a4 4 0 1 1-8 0 4 4 0 1 1 8 0', 'Bileşenler'],
              ['arkaplan', 'M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M17 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0', 'Arka Plan'],
            ].map(([id, ico, lbl]) => `
              <button type="button" class="cv-rbtn ${st.tab === id ? 'on' : ''}" data-act="tab" data-id="${id}">
                <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="${ico}"/></svg><span>${lbl}</span>
              </button>`).join('')}
          </nav>

          <aside class="cv-panel" ${st.panelHidden ? 'hidden' : ''}>${renderLeftPanel(st)}</aside>

          <section class="cv-stage">
            <div class="cv-ctx">
              <span class="cv-ctx-lbl">Yazı boyutu</span>
              <button type="button" class="cv-cbtn" data-act="size" data-d="-4" aria-label="Küçült">−</button>
              <span class="cv-cval">${st.titleSize} px</span>
              <button type="button" class="cv-cbtn" data-act="size" data-d="4" aria-label="Büyüt">+</button>
              <span class="cv-csep"></span>
              <span class="cv-ctx-lbl">Yazı rengi</span>
              <div class="cv-colors">${TEXT_COLORS.map((c) => `
                <button type="button" class="cv-dot ${st.titleColor === c.hex ? 'on' : ''}" data-act="tcolor" data-hex="${c.hex}" title="${esc(c.name)}" style="background:${c.hex}"></button>`).join('')}</div>
              <span class="cv-csep"></span>
              <button type="button" class="cv-cbtn ${st.bold ? 'on' : ''}" data-act="bold" title="Kalın"><b>B</b></button>
              ${[['italic', 'İtalik', '<i>İ</i>'], ['underline', 'Altı çizili', '<u>A</u>']].map(([key, label, icon]) => `
                <button type="button" class="cv-cbtn ${st[key] ? 'on' : ''}" data-act="${key}" aria-pressed="${st[key]}" title="Başlık: ${label}" aria-label="Başlık: ${label}">${icon}</button>`).join('')}
              <div class="cv-group">
                ${[['left', 3, 'Sola yasla'], ['center', 6, 'Ortala'], ['right', 9, 'Sağa yasla']].map(([al, x, ttl]) => `
                  <button type="button" class="cv-cbtn ${st.align === al ? 'on' : ''}" data-act="align" data-id="${al}" title="${ttl}" aria-label="${ttl}" aria-pressed="${st.align === al}">
                    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path d="M3 4h18 M${x} 9h12 M3 14h18 M${x} 19h12" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg>
                  </button>`).join('')}
              </div>
              <span class="cv-contrast ${lowContrast ? 'bad' : 'ok'}" title="Zemin ve yazı kontrast oranı">${lowContrast ? '⚠ Okunması zor' : '✓ Okunaklı'} (${ratio.toFixed(1)})</span>
            </div>

            ${st.notice ? `<div class="cv-toast" role="status">${esc(st.notice)}</div>` : ''}

            <div class="cv-canvas-wrap" style="--zoom:${st.zoom / 100}">
              <div class="cv-canvas ${fmt.cls}" style="background:${st.bg};text-align:${st.align}">
                <div class="cv-safe"></div>
                <div class="cv-el cv-el-title ${st.selected === 'title' ? 'sel' : ''}" data-act="select" data-id="title"
                  style="color:${st.titleColor};font-size:${st.titleSize}px;font-style:${st.italic ? "italic" : "normal"};text-decoration:${st.underline ? "underline" : "none"};font-weight:${st.bold ? 800 : 500}">
                  ${esc(st.title)}
                </div>
                <div class="cv-el cv-el-sub ${st.selected === 'sub' ? 'sel' : ''}" data-act="select" data-id="sub"
                  style="color:${st.subColor}">
                  ${esc(st.sub)}
                </div>
                <div class="cv-el cv-el-detail ${st.selected === 'detail' ? 'sel' : ''}" data-act="select" data-id="detail"
                  style="color:${st.subColor}">
                  ${esc(st.detail)}
                </div>
                ${badgeObj ? `<div class="cv-el cv-el-badge ${st.selected === 'badge' ? 'sel' : ''}" data-act="select" data-id="badge">
                  <span style="background:${badgeObj.bg};color:${badgeObj.fg}">${esc(badgeObj.label)}</span>
                </div>` : ''}
              </div>
            </div>
            <div class="cv-group cv-view">
              <button type="button" class="cv-cbtn" data-act="panel">${st.panelHidden ? 'Paneli aç' : 'Paneli gizle'}</button>
              <button type="button" class="cv-cbtn" data-act="zoom" data-d="-25" aria-label="Uzaklaştır" ${st.zoom <= 50 ? 'disabled' : ''}>−</button>
              <button type="button" class="cv-cbtn" data-act="zoom" data-d="0" title="Yakınlaştırmayı sıfırla">%${st.zoom}</button>
              <button type="button" class="cv-cbtn" data-act="zoom" data-d="25" aria-label="Yakınlaştır" ${st.zoom >= 200 ? 'disabled' : ''}>+</button>
            </div>
          </section>
        </div>
      </div>`,
    };
  },
  mount(el, ctx) {
    el.querySelectorAll('[data-live="fileName"]').forEach((inp) => {
      inp.addEventListener('input', () => {
        ctx.state.fileName = inp.value;
        el.querySelectorAll('[data-live="fileName"]').forEach((other) => {
          if (other !== inp) other.value = inp.value;
        });
      });
    });
    return 0;
  },
  act(action, values, ctx, el) {
    const st = ctx.state;
    st.notice = '';
    if (action === 'panel' || action === 'zoom') {
      if (action === 'panel') st.panelHidden = !st.panelHidden;
      else st.zoom = Number(el.dataset.d) ? Math.min(200, Math.max(50, st.zoom + Number(el.dataset.d))) : 100;
      ctx.refresh();
      return;
    }
    if (action === 'italic' || action === 'underline') {
      pushHistory(st);
      st[action] = !st[action];
      ctx.refresh();
      return;
    }
    if (action === 'tab' || action === 'select') st.panelHidden = false;
    if (action === 'tab') {
      st.tab = el.dataset.id;
      ctx.emit('canva-tab', { tab: st.tab });
      ctx.refresh();
      return;
    }
    if (action === 'select') {
      st.selected = el.dataset.id;
      if (['title', 'sub', 'detail'].includes(st.selected)) st.tab = 'metin';
      ctx.refresh();
      return;
    }
    if (action === 'tpl') {
      const tpl = TEMPLATES.find((t) => t.id === el.dataset.id);
      if (!tpl) return;
      pushHistory(st);
      st.templateId = tpl.id;
      st.format = tpl.format;
      st.bg = tpl.bg;
      st.title = tpl.title;
      st.sub = tpl.sub;
      st.detail = tpl.detail;
      st.titleColor = tpl.titleColor;
      st.subColor = tpl.subColor;
      st.titleSize = tpl.titleSize;
      st.align = tpl.align;
      st.badge = tpl.badge;
      st.bold = true;
      st.italic = false;
      st.underline = false;
      ctx.emit('canva-template', { id: tpl.id, format: tpl.format });
      ctx.refresh();
      return;
    }
    if (action === 'apply-text') {
      pushHistory(st);
      st.title = (values.title || '').trim() || st.title;
      st.sub = (values.sub || '').trim() || st.sub;
      st.detail = (values.detail || '').trim() || st.detail;
      st.notice = 'Metinler tuvalde güncellendi.';
      ctx.emit('canva-text', { title: st.title, sub: st.sub, detail: st.detail });
      ctx.refresh();
      return;
    }
    if (action === 'bg') {
      pushHistory(st);
      st.bg = el.dataset.hex;
      const bgObj = BG_COLORS.find((c) => c.hex === st.bg);
      st.subColor = bgObj?.dark ? '#e2e8f0' : '#334155';
      ctx.emit('canva-bg', { hex: st.bg, id: bgObj?.id || '', contrast: contrastRatio(st.bg, st.titleColor) });
      ctx.refresh();
      return;
    }
    if (action === 'tcolor') {
      pushHistory(st);
      st.titleColor = el.dataset.hex;
      const colObj = TEXT_COLORS.find((c) => c.hex === st.titleColor);
      ctx.emit('canva-color', { hex: st.titleColor, id: colObj?.id || '', contrast: contrastRatio(st.bg, st.titleColor) });
      ctx.refresh();
      return;
    }
    if (action === 'size') {
      pushHistory(st);
      st.titleSize = Math.max(18, Math.min(46, st.titleSize + Number(el.dataset.d || 0)));
      ctx.emit('canva-size', { size: st.titleSize });
      ctx.refresh();
      return;
    }
    if (action === 'bold') {
      pushHistory(st);
      st.bold = !st.bold;
      ctx.refresh();
      return;
    }
    if (action === 'align') {
      pushHistory(st);
      st.align = el.dataset.id;
      ctx.emit('canva-align', { align: st.align });
      ctx.refresh();
      return;
    }
    if (action === 'format') {
      pushHistory(st);
      st.format = el.dataset.id;
      ctx.emit('canva-format', { format: st.format });
      ctx.refresh();
      return;
    }
    if (action === 'badge') {
      pushHistory(st);
      st.badge = el.dataset.id || '';
      ctx.emit('canva-badge', { badge: st.badge });
      ctx.refresh();
      return;
    }
    if (action === 'undo' || action === 'redo') {
      const [from, to] = action === 'undo' ? [st.history, st.redo] : [st.redo, st.history];
      if (from.length) {
        to.push(snapshot(st));
        Object.assign(st, from.pop());
      }
      ctx.refresh();
      return;
    }
    if (action === 'toggle-share') {
      st.shareOpen = !st.shareOpen;
      ctx.refresh();
      return;
    }
    if (action === 'export-type') {
      st.exportType = el.dataset.id;
      ctx.refresh();
      return;
    }
    if (action === 'download') {
      const base = (st.fileName || 'Tasarım').trim().replace(/\.(png|pdf|jpg)$/i, '') || 'Tasarım';
      const ext = st.exportType === 'pdf' ? 'pdf' : 'png';
      const fullName = `${base}.${ext}`;
      const content = ext === 'pdf'
        ? pdfContent(st)
        : { src: renderSvgDataUrl(st), w: 600, h: st.format === 'afis' ? 800 : 600, emoji: '🎨', bg: [st.bg, st.titleColor] };
      ctx.download(fullName, content);
      st.shareOpen = false;
      st.notice = `✓ ${fullName} İndirilenler klasörüne indirildi.`;
      ctx.emit('canva-download', {
        name: fullName,
        ext,
        format: st.format,
        templateId: st.templateId,
        title: st.title,
        sub: st.sub,
        detail: st.detail,
        badge: st.badge,
        bg: st.bg,
        titleColor: st.titleColor,
        titleSize: st.titleSize,
        contrast: contrastRatio(st.bg, st.titleColor),
      });
      ctx.refresh();
    }
  },
};

export const CANVA_SITES = { [CANVA_HOST]: CANVA };
