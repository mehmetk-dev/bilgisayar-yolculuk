// Derslerdeki tahminler sabittir, internet gerekmez.
const HD = {
  İstanbul: { d: ['☀', 24, '⛅', 22, '🌧', 18, '🌧', 17, '☀', 23], lo: [17, 15, 13, 12, 15], nem: 62, ruz: 14, yon: 'KD', uv: 6, bas: 1016, gor: 10, his: 25, acik: 'Güneşli, akşam bulutlanıyor', uyari: '' },
  Ankara:   { d: ['☀', 20, '☀', 21, '⛅', 19, '☀', 22, '⛅', 18], lo: [9, 10, 8, 10, 7],   nem: 41, ruz: 9,  yon: 'K',  uv: 7, bas: 1021, gor: 12, his: 19, acik: 'Açık ve kuru', uyari: '' },
  İzmir:    { d: ['☀', 28, '☀', 29, '☀', 27, '⛅', 26, '☀', 28], lo: [19, 20, 18, 18, 19], nem: 55, ruz: 18, yon: 'KB', uv: 8, bas: 1014, gor: 10, his: 30, acik: 'Sıcak ve güneşli', uyari: 'Öğle saatlerinde (11.00–16.00) güneş ışınlarına karşı tedbirli olun.' },
  Bursa:    { d: ['⛅', 22, '🌧', 19, '🌧', 18, '⛅', 21, '☀', 23], lo: [13, 12, 11, 12, 14], nem: 70, ruz: 8,  yon: 'GB', uv: 4, bas: 1012, gor: 8,  his: 22, acik: 'Parçalı bulutlu, öğleden sonra yağmur', uyari: '' },
  Antalya:  { d: ['☀', 31, '☀', 32, '☀', 30, '☀', 31, '⛅', 29], lo: [22, 23, 21, 22, 20], nem: 48, ruz: 12, yon: 'G',  uv: 9, bas: 1013, gor: 12, his: 33, acik: 'Açık, deniz suyu 26°', uyari: 'Yüksek sıcaklık ve UV indeksi: bol su tüketin.' },
  Trabzon:  { d: ['🌧', 19, '🌧', 18, '⛅', 20, '🌧', 19, '⛅', 21], lo: [14, 13, 14, 13, 15], nem: 81, ruz: 11, yon: 'KB', uv: 2, bas: 1009, gor: 6,  his: 19, acik: 'Yağışlı, şemsiye alın', uyari: 'Kuvvetli sağanak beklentisi: ulaşımda dikkatli olun.' },
};

const status = { '☀': 'Güneşli', '⛅': 'Parçalı bulutlu', '🌧': 'Yağmurlu', night: 'Açık gece' };

const LOGO_SVG = `<svg class="wx-logo-svg" viewBox="0 0 36 36" width="32" height="32" aria-hidden="true">
  <defs><linearGradient id="wxLgS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd95a"/><stop offset="1" stop-color="#ff9900"/></linearGradient>
  <linearGradient id="wxLgC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cde6fb"/></linearGradient></defs>
  <circle cx="14" cy="14" r="7.5" fill="url(#wxLgS)"/>
  <path d="M14 2v2.5M14 23.5V26M2 14h2.5M5.5 5.5l1.8 1.8M22.5 5.5l-1.8 1.8" stroke="#ffd95a" stroke-width="2" stroke-linecap="round"/>
  <path d="M13 28h14a5.5 5.5 0 0 0 .9-10.9A7.5 7.5 0 0 0 13.6 15a5 5 0 0 0-.6 13Z" fill="url(#wxLgC)"/>
</svg>`;

const cloudPath = 'M19 49a10.5 10.5 0 1 1 1.6-20.9 14.5 14.5 0 0 1 27.8 4.4A8.5 8.5 0 0 1 48 49Z';

function icon(kind, cls = 'wx-symbol') {
  const uid = kind === '☀' ? 's' : kind === '⛅' ? 'p' : kind === '🌧' ? 'r' : 'n';
  if (kind === 'night') {
    return `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true">
      <defs><linearGradient id="wxMn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset="1" stop-color="#f5b832"/></linearGradient></defs>
      <path fill="url(#wxMn)" d="M44 47A21 21 0 0 1 25 8a22 22 0 1 0 19 39Z"/>
      <path fill="#ffe485" d="m46 11 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>
      <circle cx="52" cy="29" r="2" fill="#ffe89c" opacity=".85"/>
    </svg>`;
  }
  const sun = `<g transform="${kind === '☀' ? 'translate(32 32)' : 'translate(22 22) scale(.72)'}">
    <g stroke="#ffbe32" stroke-width="3.6" stroke-linecap="round">
      ${Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45})" d="M0 -19v-6.5"/>`).join('')}
    </g>
    <circle r="14" fill="#ffd95a"/>
    <circle r="10.5" fill="#ffe887" opacity=".65"/>
  </g>`;
  if (kind === '☀') {
    return `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true">${sun}</svg>`;
  }
  const cloud = `<path d="${cloudPath}" fill="${kind === '🌧' ? '#dbe7f3' : '#f8fcff'}" stroke="${kind === '🌧' ? '#8ca8c4' : '#b7d0e6'}" stroke-width="1.6"/>
    <path d="M21 44a7.5 7.5 0 0 1 4-13.5 11.5 11.5 0 0 1 18.8 2.5A6.2 6.2 0 0 1 44 44Z" fill="#ffffff" opacity="${kind === '🌧' ? '.35' : '.7'}"/>`;
  if (kind === '🌧') {
    return `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true">
      <g transform="translate(0 -9)">${cloud}</g>
      <g stroke="#5bc8ff" stroke-width="3.2" stroke-linecap="round">
        <path d="M22 45l-3.5 8"/><path d="M33 46l-3.5 8"/><path d="M44 45l-3.5 8"/>
        <path d="M27 52l-2 5" opacity=".7"/><path d="M38 52l-2 5" opacity=".7"/>
      </g>
    </svg>`;
  }
  return `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true" data-k="${uid}">${sun}${cloud}</svg>`;
}

const miniIcon = (kind) => icon(kind, 'wx-mini-ic');

function sparkline(temps, wet) {
  const W = 600, H = 96, padX = 46, padTop = 26, padBot = 16;
  const min = Math.min(...temps), max = Math.max(...temps), span = Math.max(1, max - min);
  const pts = temps.map((t, i) => {
    const x = padX + (i * (W - padX * 2)) / (temps.length - 1);
    const y = padTop + (1 - (t - min) / span) * (H - padTop - padBot);
    return [x, y, t];
  });
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const cx = ((x0 + x1) / 2).toFixed(1);
    d += ` C ${cx} ${y0.toFixed(1)}, ${cx} ${y1.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  const area = `${d} L ${pts[pts.length - 1][0].toFixed(1)} ${H} L ${pts[0][0].toFixed(1)} ${H} Z`;
  const stroke = wet ? '#2563eb' : '#ea580c';
  const fillTop = wet ? '#60a5fa' : '#fb923c';
  return `<svg class="wx-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="wxSpGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${fillTop}" stop-opacity=".30"/>
      <stop offset="1" stop-color="${fillTop}" stop-opacity=".02"/>
    </linearGradient></defs>
    <path d="${area}" fill="url(#wxSpGrad)"/>
    <path d="${d}" fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>
    ${pts.map(([x, y, t]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="#fff" stroke="${stroke}" stroke-width="2.5"/>
      <text x="${x.toFixed(1)}" y="${(y - 10).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="#1e293b">${t}°</text>`).join('')}
  </svg>`;
}

const dropSvg = '<svg viewBox="0 0 12 16" width="9" height="12" aria-hidden="true"><path d="M6 1C6 1 1 7.2 1 10.5a5 5 0 0 0 10 0C11 7.2 6 1 6 1Z" fill="#3b82f6"/></svg>';

export const weatherSite = {
  name: 'Hava Durumu', secure: true,
  render(path, q, ctx) {
    const [, slug, day] = path.split('/');
    let requested;
    try { requested = decodeURIComponent(slug || '').toLocaleLowerCase('tr'); } catch { requested = ''; }
    const cities = Object.keys(HD);
    const city = cities.find((c) => c.toLocaleLowerCase('tr') === requested) || 'İstanbul';
    const selected = /^[0-4]$/.test(day) ? Number(day) : 0;
    const cur = HD[city], data = cur.d;
    const now = ctx?.desk?.now?.() || new Date();
    const dates = Array.from({ length: 5 }, (_, i) => {
      const date = new Date(now);
      date.setDate(now.getDate() + i);
      return date;
    });
    const days = dates.map((d, i) => ['Bugün', 'Yarın'][i] || d.toLocaleDateString('tr-TR', { weekday: 'long' }));
    const shortDates = dates.map((d) => d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }));
    const kind = data[selected * 2], temp = data[selected * 2 + 1], low = cur.lo[selected];
    const condition = selected ? status[kind] : cur.acik;
    const wet = kind === '🌧', partly = kind === '⛅';
    const times = ['08.00', '11.00', '14.00', '17.00', '20.00', '23.00'];
    const temps = [-4, -1, 0, -1, -3, -5].map(n => Math.max(low, temp + n));
    const rainCh = wet ? [70, 85, 90, 80, 65, 50] : partly ? [15, 25, 35, 30, 20, 10] : [0, 5, 5, 10, 5, 0];
    const url = 'www.hava-durumu.com.tr/';

    const allHi = Array.from({ length: 5 }, (_, i) => data[i * 2 + 1]);
    const gMin = Math.min(...cur.lo), gMax = Math.max(...allHi), gSpan = Math.max(1, gMax - gMin);

    const forecast = days.map((d, i) => {
      const hi = data[i * 2 + 1], lo = cur.lo[i];
      const leftPct = Math.round(((lo - gMin) / gSpan) * 100);
      const widthPct = Math.max(18, Math.round(((hi - lo) / gSpan) * 100));
      return `<a data-href="${url}${city}/${i}" class="wx-day" ${i === selected ? 'aria-current="date"' : ''}>
        <span class="wx-dname"><b>${d}</b><small>${shortDates[i]}</small></span>
        ${icon(data[i * 2])}
        <span class="wx-dstat">${status[data[i * 2]]}</span>
        <span class="wx-drange"><em class="wx-lo">${lo}°</em><span class="wx-bar"><i style="left:${leftPct}%;width:${widthPct}%"></i></span><strong>${hi}°</strong></span>
      </a>`;
    }).join('');

    const nemVal = selected ? (wet ? 82 : partly ? 65 : 49) : cur.nem;
    const ruzVal = cur.ruz + (selected % 3) * 2;
    const uvVal = wet ? Math.max(1, cur.uv - 3) : partly ? Math.max(2, cur.uv - 1) : cur.uv;
    const basVal = cur.bas + (wet ? -4 : selected % 3);
    const gorVal = wet ? Math.max(4, cur.gor - 3) : cur.gor;

    const metrics = [
      ['Hissedilen', `${temp + cur.his - data[1]}°`],
      ['Nem', `%${nemVal}`],
      ['Rüzgâr', `${ruzVal} km/sa ${cur.yon}`],
      ['UV İndeksi', `${uvVal} · ${uvVal >= 7 ? 'Yüksek' : uvVal >= 4 ? 'Orta' : 'Düşük'}`],
      ['Basınç', `${basVal} hPa`],
      ['Görüş', `${gorVal} km`],
    ];

    const alertHtml = ((!selected && cur.uyari) || wet)
      ? `<div class="wx-alert ${wet ? 'rain' : 'heat'}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 2 1.5 20.5h21L12 2Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 9v5m0 3.2v.6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><div><b>Meteorolojik Uyarı (${city}):</b> ${wet ? days[selected] + ' aralıklı sağanak yağış beklenmektedir. Şemsiye bulundurun ve trafikte dikkatli olun.' : cur.uyari}</div></div>`
      : '';

    const otherCities = cities.map((c) => {
      const x = HD[c];
      return `<a data-href="${url}${c}${selected ? '/' + selected : ''}" class="wx-citycard ${c === city ? 'on' : ''}">${miniIcon(x.d[selected * 2])}<div><b>${c}</b><small>${status[x.d[selected * 2]]}</small></div><strong>${x.d[selected * 2 + 1]}°</strong></a>`;
    }).join('');

    return {
      title: `${city} Hava Durumu`,
      html: `<div class="wp wx">
        <header class="hd-head">
          <a data-href="${url}${city}" class="wx-brand">${LOGO_SVG}<span><b>Hava Durumu</b><small>Türkiye Meteoroloji Tahmini</small></span></a>
          <div class="wx-hmeta"><span class="wx-live"><i></i>Güncelleme: 08.00</span><span class="wx-unit">°C</span></div>
        </header>
        <main class="hd">
          <nav class="hd-cities" aria-label="Şehirler">${cities.map((c) => `<a data-href="${url}${c}${selected ? '/' + selected : ''}" aria-current="${c === city ? 'page' : 'false'}" class="${c === city ? 'on' : ''}">${miniIcon(HD[c].d[selected * 2])}<span>${c}</span><b>${HD[c].d[selected * 2 + 1]}°</b></a>`).join('')}</nav>
          ${alertHtml}
          <section class="wx-sky ${wet ? 'rain' : partly ? 'cloudy' : 'sunny'}">
            <div class="wx-hero-main">
              ${selected ? `<a class="wx-today" data-href="${url}${city}">← Bugüne dön</a>` : ''}<div class="wx-date">${days[selected]} · ${dates[selected].toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
              <h1>${city}</h1>
              <div class="wx-temp-row">
                <div class="wx-temp">${temp}°<small>C</small></div>
                <div class="wx-hi-lo"><span>Y: <b>${temp}°</b></span><span>D: <b>${low}°</b></span></div>
              </div>
              <p class="wx-cond">${condition}</p>
            </div>
            <div class="wx-hero-ic">${icon(kind)}</div>
            <dl class="wx-metrics">${metrics.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
          </section>
          <section class="wx-panel">
            <div class="wx-phead"><h2>Saatlik tahmin <small>${days[selected]}</small></h2><span>Sıcaklık eğrisi ve yağış olasılığı</span></div>
            <div class="wx-spark-wrap">${sparkline(temps, wet)}</div>
            <div class="wx-hourly">${times.map((h, i) => `<div class="wx-hr"><time>${h}</time>${icon(i >= 4 && kind === '☀' ? 'night' : i === 3 && !selected && city === 'İstanbul' ? '⛅' : kind)}<b>${temps[i]}°</b><span class="wx-rainch">${dropSvg}%${rainCh[i]}</span></div>`).join('')}</div>
          </section>
          <section class="wx-panel">
            <div class="wx-phead"><h2>5 günlük tahmin</h2><span>En düşük – en yüksek aralık</span></div>
            <div class="hd-days">${forecast}</div>
          </section>
          <section class="wx-panel wx-turkey">
            <div class="wx-phead"><h2>Türkiye genel görünüm</h2><span>Büyükşehirler anlık özet</span></div>
            <div class="wx-cgrid">${otherCities}</div>
          </section>
        </main>
        <footer class="wx-foot">
          <div class="wx-fgrid">
            <div><b>Hava Durumu</b><p>Türkiye genelinde 5 günlük ve saatlik meteoroloji tahminleri, rüzgâr, nem, UV indeksi ve uyarı bültenleri.</p></div>
            <div><b>Hızlı Şehirler</b><p>${cities.slice(0, 3).map((c) => `<a data-href="${url}${c}">${c}</a>`).join(' · ')}<br>${cities.slice(3).map((c) => `<a data-href="${url}${c}">${c}</a>`).join(' · ')}</p></div>
            <div><b>Veri Notu</b><p>Veriler saat başı yenilenir. Bu sayfa eğitim amaçlı sabit çevrimdışı tahmin verisi gösterir.</p></div>
          </div>
          <div class="wx-fbot"><span>© 2026 Hava Durumu · Tüm hakları saklıdır.</span><span>Meteorolojik Tahmin Servisi</span></div>
        </footer>
      </div>`,
    };
  },
};
