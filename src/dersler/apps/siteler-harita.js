// 13. hafta sitesi (uydurma): Haritalar. Yer arama, yakınlaştırma, uydu görünümü, konumum (izin ister),
// yürüyerek / toplu taşımayla / arabayla yol tarifi ve sarı insanı sokağa sürükleyerek Sokak Görünümü.
import { district } from './harita-mahalle.js';
import { ic } from './google-ui.js';
import { streetScene } from './harita-sokak.js';
import { esc } from './util.js';

export const HARITA_HOST = 'www.haritalar.com.tr';

// Harita 1000 × 600 birimlik bir düzlemdir; 1 birim yaklaşık 2,6 metre
const M_PER = 2.6;
// Her satır, sokağın başlangıcından sonuna doğru sol ve sağ cepheyi eşler.
const fronts = {
  ataturk: [
    ['Taş Fırın','Deniz Bankası'], ['Çiçek Parkı','Limon Kafe'], ['Yıldız Kitabevi','Şen Market'],
    ['Kent İş Hanı','Papatya Çiçekçilik'], ['Merkez Postanesi','Güneş Optik'],
    ['Simit Fırını','Mavi Kırtasiye'], ['Umut Apartmanı','Dost Veteriner'],
    ['Nar Kafe','Köşe Manavı'], ['Atlas İş Hanı','Stadyum Girişi'],
    ['Renk Fotoğraf','Duru Apartmanı'], ['Sahil Lokantası','Barış Kitabevi'],
  ],
  hastane: [
    ['İnci Apartmanı','Umay Optik'], ['Kültür Merkezi','Perde Kafe'],
    ['Nil Evleri','Gökkuşağı Anaokulu'], ['Bilge Kitabevi','Çınar Market'],
    ['Çınar Devlet Hastanesi','Havuzlu Park'], ['Hastane Otoparkı','Vadi Apartmanı'],
    ['Sağlık Ocağı','Durak Fırını'],
  ],
  lale: [['Ada Market','Bahar Apartmanı'],['Yasemin Evleri','Eviniz'],
    ['Çam Apartmanı','Sarmaşık Evleri'],['Gül Fırını','Pınar Apartmanı']],
  pazar: [['Meydan Bankası','Kuzey Apartmanı'],['Petek Fırını','Zeytin Kafe'],
    ['Çarşı İş Hanı','Elma Manavı'],['Şifa Eczanesi','Bereket Market'],
    ['Çınar Kırtasiye','Başak Apartmanı'],['Rüya Evleri','Mert Berber'],
    ['Kardelen Çiçekçilik','Güney İş Hanı']],
  cinar: [['Göl Evleri','Altın Apartmanı'],['Çınar Polikliniği','Nehir Optik'],
    ['Park Kafe','Çınar Kitabevi'],['Tribün Market','Koza Apartmanı'],
    ['Çınar Stadı','Işık Evleri'],['Spor Kafe','Ekin Apartmanı'],['Köşk Evleri','Mavi Fırın']],
  menekse: [['Köşe Kafe','Beyaz Apartmanı'],['Derya Evleri','Minik Adımlar Anaokulu'],
    ['Gül Apartmanı','Orkide Çiçekçilik'],['Sedir Apartmanı','Damla Market'],
    ['Stadyum Kafe','Bulut Evleri'],['Kumru Fırını','Ardıç Apartmanı'],['Kırlangıç Evleri','Akasya Apartmanı']],
};

function facade(n, index) {
  const kind = /Otopark/.test(n) ? 'parking' : /Parkı| Park$/.test(n) ? 'park'
    : /Stadı|Girişi/.test(n) ? 'stadium' : /Evleri/.test(n) ? 'house'
    : /Apartmanı/.test(n) ? 'flat' : /Bankası|Hanı|Polikliniği/.test(n) ? 'office'
    : /Kafe|Fırın|Lokanta/.test(n) ? 'cafe' : 'shop';
  const c = ['#ebcfab','#d8e6e3','#e6b4a0','#f0e8cf','#bed3de','#e4d5c8','#cad5b7'][index%7];
  return { n, kind, c, index };
}

export const PLACES = {
  ev: { name: 'Eviniz', emoji: '🏠', x: 200, y: 387, addr: 'Çiçek Mah. Lale Sokak No: 5', keys: ['ev', 'lale', 'konum'], street: 'lale', slot: 1, side: 'r' },
  hastane: { name: 'Çınar Devlet Hastanesi', emoji: '🏥', x: 770, y: 160, addr: 'Hastane Caddesi No: 1', info: 'Acil servis 7/24 · Poliklinik 08:00–17:00', tel: '0 (212) 555 01 01', keys: ['hastane', 'devlet', 'acil'], via: 700, bus: { line: '12', from: 'Lale Sokak durağı', to: 'Hastane durağı', stops: 5, ride: 11 }, street: 'hastane', slot: 4, side: 'l' },
  eczane: { name: 'Şifa Eczanesi (nöbetçi)', emoji: '💊', x: 430, y: 309, addr: 'Pazar Caddesi No: 14', info: 'Bu gece nöbetçi · 08:30–08:30', tel: '0 (212) 555 02 02', keys: ['eczane', 'şifa', 'nöbetçi', 'ilaç'], via: 430, street: 'pazar', slot: 3, side: 'l' },
  kultur: { name: 'Kültür Merkezi', emoji: '🎭', x: 515, y: 160, addr: 'Hastane Caddesi No: 9', info: 'Kurslar 09:00–21:00', tel: '0 (212) 555 03 03', keys: ['kültür', 'kurs', 'belediye'], via: 430, bus: { line: '12', from: 'Lale Sokak durağı', to: 'Kültür Merkezi durağı', stops: 3, ride: 7 }, street: 'hastane', slot: 1, side: 'l' },
  kizim: { name: 'Gül Apartmanı (kızınızın evi)', emoji: '🏘', x: 600, y: 470, addr: 'Menekşe Sokak No: 8', info: 'Kızınız Elif burada oturuyor', keys: ['gül', 'menekşe', 'kız', 'elif'], via: 430, street: 'menekse', slot: 2, side: 'l' },
};

// Sokaklar: a → b yönünde eşit aralıklı noktalar (slot); her noktada solda ve sağda bir bina
const STREETS = [
  { id: 'ataturk', name: 'Atatürk Caddesi', a: [60, 300], b: [940, 300] },
  { id: 'hastane', name: 'Hastane Caddesi', a: [430, 160], b: [940, 160] },
  { id: 'lale', name: 'Lale Sokak', a: [200, 300], b: [200, 560] },
  { id: 'pazar', name: 'Pazar Caddesi', a: [430, 60], b: [430, 560] },
  { id: 'cinar', name: 'Çınar Bulvarı', a: [700, 60], b: [700, 560] },
  { id: 'menekse', name: 'Menekşe Sokak', a: [430, 470], b: [940, 470] },
];
const details = {
  hastane: ['hospital','Acil servis · Ana giriş'],
  eczane: ['pharmacy','Nöbetçi · Gece zili'],
  kultur: ['culture','Kurs kayıt'],
  kizim: ['flat','Menekşe Sokak No: 8'],
  ev: ['house','Lale Sokak No: 5'],
};
for (const [j,s] of STREETS.entries()) {
  s.slots = fronts[s.id].map(([l,r],i) => ({l:facade(l,j*9+i*2), r:facade(r,j*9+i*2+1)}));
  s.n = s.slots.length;
  s.pt = (i) => [s.a[0] + ((s.b[0] - s.a[0]) * i) / (s.n - 1), s.a[1] + ((s.b[1] - s.a[1]) * i) / (s.n - 1)];
  s.horiz = s.a[1] === s.b[1];
}
for (const [id, p] of Object.entries(PLACES)) {
  const s = STREETS.find((x) => x.id === p.street);
  const [kind,door] = details[id];
  Object.assign(s.slots[p.slot][p.side], {kind,door,place:id});
}

const findPlace = (q) => {
  const t = String(q || '').toLocaleLowerCase('tr');
  if (!t.trim()) return null;
  const words = t.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return Object.entries(PLACES).find(([, p]) => p.name.toLocaleLowerCase('tr') === t.trim())?.[0]
    || Object.entries(PLACES).find(([, p]) => p.keys.some((k) => words.some((w) => w.startsWith(k))))?.[0] || null;
};

// Evden bir yere giden yol: Lale Sokak → Atatürk Caddesi → hedefin bulunduğu dik cadde → hedef
function routeTo(id) {
  const e = PLACES.ev, d = PLACES[id];
  const raw = [[e.x, e.y], [e.x, 300], [d.via, 300], [d.via, d.y], [d.x, d.y]];
  const pts = raw.filter((p, i) => !i || p[0] !== raw[i - 1][0] || p[1] !== raw[i - 1][1]);
  const len = pts.slice(1).reduce((n, p, i) => n + Math.abs(p[0] - pts[i][0]) + Math.abs(p[1] - pts[i][1]), 0);
  const m = Math.round((len * M_PER) / 10) * 10;
  return { pts, m, walk: Math.round(m / 75), car: Math.max(3, Math.round(m / 400) + 2), bus: d.bus ? 3 + d.bus.ride + 2 : null };
}
const km = (m) => (m >= 1000 ? `${(m / 1000).toFixed(1).replace('.', ',')} km` : `${m} m`);
const MODES = [['walk', '🚶', 'Yürüyerek'], ['bus', '🚌', 'Toplu taşıma'], ['car', '🚗', 'Arabayla']];
const DIRS = ['Kuzey', 'Doğu', 'Güney', 'Batı'];
const ZOOMS = [1, 1.55, 2.7, 4.6];

function mapSvg(st) {
  const z = ZOOMS[st.zoom || 0], sat = st.layer === 'sat';
  const k = 1 / Math.sqrt(z); // yazılar ve işaretler yakınlaşınca fazla büyümesin
  const focus = st.dir?.ok ? PLACES[st.dir.to] : st.place ? PLACES[st.place] : null;
  const [cx,cy] = st.center || (focus ? [focus.x,focus.y-35] : [500,300]);
  const w = 1000 / z, h = 600 / z;
  const vx = Math.max(0, Math.min(1000 - w, cx - w / 2)), vy = Math.max(0, Math.min(600 - h, cy - h / 2));
  const line = (s, sw, col) => `<line x1="${s.a[0]}" y1="${s.a[1]}" x2="${s.b[0]}" y2="${s.b[1]}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`;
  const names = [
    [302,300,'Atatürk Caddesi'],[609,160,'Hastane Caddesi'],[860,160,'Hastane Caddesi'],
    [200,486,'Lale Sokak',1],[430,211,'Pazar Caddesi',1],[700,224,'Çınar Bulvarı',1],
    [791,470,'Menekşe Sokak'],[511,470,'Menekşe Sokak'],[129,256,'Çiçek Parkı',0,1],
    [766,389,'Çınar Stadı',0,1],[564,60,'Okul Sokak'],[328,560,'Gül Sokak'],
    [129,110,'ÇİÇEK MAHALLESİ',0,1],[817,260,'ÇINAR MAHALLESİ',0,1],
  ];
  const labels = names.map(([x,y,name,vertical,area]) =>
    `<text transform="translate(${x} ${y}) rotate(${vertical? -90:0})" class="hr-sl" font-size="${(area?14:12)*k}" dy=".34em" style="fill:${sat?'white':area?'#397360':'#535b67'};stroke:${sat?'#252928':'white'};stroke-width:${3*k}px">${name}</text>`).join('');
  const hits = STREETS.map((s) => `<line class="hr-hit" data-street="${s.id}" x1="${s.a[0]}" y1="${s.a[1]}" x2="${s.b[0]}" y2="${s.b[1]}" stroke="transparent" stroke-width="34"/>`).join('');
  const blue = STREETS.map((s) => line(s, 6, '#1e88e5')).join('');
  let route = '';
  if (st.dir?.ok) {
    const r = routeTo(st.dir.to);
    const pts = r.pts.map((p) => p.join(',')).join(' ');
    const col = st.dir.mode === 'bus' ? '#2e7d32' : '#1a73e8';
    route = `<polyline points="${pts}" fill="none" stroke="#0005" stroke-width="12" stroke-linejoin="round"/><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="8" stroke-linejoin="round" ${st.dir.mode === 'walk' ? 'stroke-dasharray="2 12" stroke-linecap="round"' : ''}/>`;
    if (st.dir.mode === 'bus') route += `<text x="${r.pts[1][0] + 8}" y="${r.pts[1][1] - 10}" class="hr-bus">🚏</text>`;
  }
  const marks = Object.entries(PLACES).filter(([id]) => id !== 'ev' || st.loc || st.place === 'ev').map(([id, p]) => {
    if (id === 'ev' && st.place !== 'ev') return `<g transform="translate(${p.x} ${p.y}) scale(${k})"><circle r="16" fill="#1a73e833"/><circle r="7" fill="#1a73e8" stroke="#fff" stroke-width="3"/></g>`;
    const on = st.place === id || st.dir?.to === id;
    const [x,y,title,color,glyph] = {
      hastane:[769,127,'Çınar Devlet Hastanesi','#da414a','H'],
      ev:[174,391,'Eviniz','#3971bf','⌂'], kultur:[515,132,'Kültür Merkezi','#9058bc','♪'],
      kizim:[600,451,'Gül Apartmanı','#3971bf','⌂'], eczane:[458,329,'Şifa Eczanesi','#d93643','E'],
    }[id];
    return `<g class="hr-mk" data-act="place" data-v="${id}" transform="translate(${x} ${y}) scale(${k})">
      <path d="M0 0C-3 -5 -14 -15 -14 -24a14 14 0 1 1 28 0C14 -15 3 -5 0 0" fill="${on?'#d93025':color}" stroke="white" stroke-width="2"/>
      <text y="-19" text-anchor="middle" fill="white" font-weight="bold" font-size="15">${glyph}</text>
      <text y="-44" class="hr-pl" style="fill:${sat?'white':color};stroke:${sat?'#222a':'white'}">${title}</text></g>`;

  }).join('');
  return `<svg class="hr-svg${st.pegArm ? ' arm' : ''}" viewBox="${vx} ${vy} ${w} ${h}" preserveAspectRatio="xMidYMid ${st.dir?.ok && !st.zoom ? 'meet' : 'slice'}">
    <foreignObject width="1000" height="600" pointer-events="none"><canvas style="width:1000px;height:600px;max-width:none;display:block"></canvas></foreignObject>
    ${labels}<g class="hr-blue">${blue}</g>${route}${hits}${marks}</svg>`;
}

// Sokak Görünümü: önde yol, iki yanda binalar; sağa/sola dönünce binanın önü tam görünür
function svHtml(st) {
  const s = STREETS.find((x) => x.id === st.sv.street);
  const { i, h } = st.sv;
  const sl = s.slots[i];
  const abs = (s.horiz ? [1, 2, 3, 0] : [2, 3, 0, 1])[h];
  // h=2 yönünde yürürken haritadaki sağ taraf gözlemcinin solundadır.
  const facing = h === 1 ? sl.r : h === 3 ? sl.l : null;
  const next = s.slots[i + (h === 2 ? -1 : 1)];
  const signs = ['l','r'].map((turn,j) => {
    const side = h === 2 ? (j ? 'l' : 'r') : turn;
    return `<button type="button" data-act="sv" data-v="${turn}">
      <small>${j ? 'Sağınızda ↗' : '↖ Solunuzda'}</small><strong>${esc(sl[side].n)}</strong>
      ${next ? `<span>İleride · ${esc(next[side].n)}</span>` : '<span>Sokak sonu</span>'}</button>`;
  }).join('');
  const view = streetScene(s, i, h);
  const ahead = h === 0 ? i < s.n - 1 : h === 2 ? i > 0 : false;
  return `<div class="sv" data-h="${h}"><div class="sv-sky"></div>${view}
    <div class="sv-top"><button type="button" class="sv-exit" data-act="sv-exit"> ${ic('back',18)} Haritaya dön</button><span class="sv-name">${ic('pin',17)} ${esc(s.name)}</span><span class="sv-comp">Yön <b>${DIRS[abs]}</b></span></div>
    <div class="sv-ctl"><button type="button" data-act="sv" data-v="l" title="Sola dön"> ${ic('back')} <span>Sol</span></button><button type="button" data-act="sv" data-v="f" title="İlerle" ${ahead ? '' : 'disabled'}> ${ic('fwd',20,'hr-north')} <span>İlerle</span></button><button type="button" data-act="sv" data-v="r" title="Sağa dön"> ${ic('fwd')} <span>Sağ</span></button></div>
    ${facing ? `<div class="sv-hint">${esc([facing.n,facing.door].filter(Boolean).join(' · '))}</div>`
      : `<div class="sv-signs">${signs}</div>`}</div>`;
}

function side(st) {
  if (st.dirOpen) {
    const d = st.dir || {};
    let res = '';
    if (d.err) res = `<div class="hr-err">⚠ ${d.err}</div>`;
    else if (d.ok) {
      const r = routeTo(d.to), p = PLACES[d.to];
      if (d.mode === 'bus' && !p.bus) res = `<div class="hr-err">🚌 Bu kısa yol için otobüs yok. Yürüyerek <b>${r.walk} dk</b> (${km(r.m)}).</div>`;
      else {
        const min = r[d.mode];
        const steps = d.mode === 'bus'
          ? [`🚶 3 dk yürüyün: <b>${esc(p.bus.from)}</b>`, `🚌 <b>${p.bus.line} numaralı otobüs</b> · ${p.bus.stops} durak (${p.bus.ride} dk)`, `🛑 <b>${esc(p.bus.to)}</b>'nda inin`, `🚶 2 dk yürüyün: ${esc(p.name)}`]
          : [`Lale Sokak'tan çıkıp <b>Atatürk Caddesi</b>'ne sağa dönün`, ...(d.to !== 'eczane' ? [`<b>${d.to === 'hastane' ? 'Çınar Bulvarı' : 'Pazar Caddesi'}</b>'na ${d.to === 'kizim' ? 'sağa' : 'sola'} dönün`] : ['Pazar Caddesi köşesinde durun']), ...(['hastane', 'kultur', 'kizim'].includes(d.to) ? [`<b>${d.to === 'kizim' ? 'Menekşe Sokak' : 'Hastane Caddesi'}</b>'na dönün`] : []), `🏁 ${esc(p.name)} ${p.side === 'l' ? 'solunuzda' : 'sağınızda'}`];
        res = `<div class="hr-res"><div class="hr-big">${MODES.find((x) => x[0] === d.mode)[1]} <b>${min} dk</b> <small>${km(r.m)}</small></div><ol>${steps.map((x) => `<li>${x}</li>`).join('')}</ol></div>`;
      }
    }
    return `<div class="hr-dir" data-form><div class="hr-dh"><b>Yol tarifi</b><button type="button" class="hr-x" data-act="dirclose" title="Kapat">✕</button></div>
      <div class="hr-modes">${MODES.map(([k, ic, n]) => `<button type="button" class="${(d.mode || 'walk') === k ? 'on' : ''}" data-act="mode" data-v="${k}" title="${n}">${ic}<small>${n}</small></button>`).join('')}</div>
      <label>🟢 Nereden<input name="from" value="${esc(d.from || '')}" placeholder="Başlangıç noktası (ör. Lale Sokak 5)" autocomplete="off"></label>
      <button type="button" class="hr-myloc" data-act="myloc">📍 Konumunuz</button>
      <label>📍 Nereye<input name="to" value="${esc(d.toText || '')}" placeholder="Hedef (ör. hastane)" autocomplete="off"></label>
      <button type="button" class="hr-go" data-act="route">Yol tarifi al</button>${res}</div>`;
  }
  if (st.place) {
    const p = PLACES[st.place];
    return `<div class="hr-card"><div class="hr-photo" style="position:relative;overflow:hidden;height:115px">${streetScene(STREETS.find(s => s.id === p.street), p.slot, p.side === 'r' ? 1 : 3)}</div><h2>${esc(p.name)}</h2><p>📌 ${esc(p.addr)}</p>${p.info ? `<p>🕘 ${esc(p.info)}</p>` : ''}${p.tel ? `<p>📞 ${esc(p.tel)}</p>` : ''}
      <div class="hr-cbtn"><button type="button" class="hr-go" data-act="dirto" data-v="${st.place}"> ${ic('fwd',18)} Yol tarifi</button><button type="button" data-act="svplace" data-v="${st.place}"> ${ic('person',18)} Sokak Görünümü</button></div></div>`;
  }
  if (st.miss) return `<div class="hr-card"><p>“${esc(st.miss)}” için sonuç bulunamadı.</p><p class="hr-tip">Yerin adını ya da sokağını yazın: ör. <b>hastane</b>, <b>eczane</b>, <b>Menekşe Sokak</b>.</p></div>`;
  return `<div class="hr-card"><p class="hr-tip">🔍 Yukarıdaki kutuya bir yer yazın (hastane, eczane…) ya da haritadaki simgelere tıklayın.</p><p class="hr-tip">🧍 Sağ alttaki <b>sarı insanı</b> bir sokağın üzerine sürükleyip bırakırsanız, o sokağı oradaymış gibi gezersiniz.</p></div>`;
}

const HARITA = {
  name: 'Haritalar', secure: true,
  render(path, q, ctx) {
    const st = ctx.state;
    st.zoom ||= 0;
    const main = st.sv ? svHtml(st) : `${mapSvg(st)}
      <div class="hr-zoom"><button type="button" data-act="zoom" data-v="1" title="Yakınlaştır" aria-label="Yakınlaştır">${ic('add')}</button><button type="button" data-act="zoom" data-v="-1" title="Uzaklaştır" aria-label="Uzaklaştır"><span class="hr-minus"></span></button></div>
      <button type="button" class="hr-layer" data-act="layer">${ic('image',18)} ${st.layer === 'sat' ? 'Harita' : 'Uydu'}</button>
      <div class="hr-peg${st.pegArm ? ' on' : ''}" title="Sokak Görünümü: sarı insanı bir sokağın üzerine sürükleyin">🧍</div>
      ${st.pegArm ? '<div class="hr-armnote">Mavi çizgili bir sokağa bırakın ya da tıklayın · Vazgeçmek için Esc</div>' : ''}`;
    return { title: 'Haritalar', html: `<div class="wp hr"><header class="hr-head"><span class="hr-logo">${ic('pin',25)} Haritalar</span>
      <form class="hr-search" data-act="search"><input name="q" value="${esc(st.q || '')}" placeholder="Haritalarda arayın" autocomplete="off"><button aria-label="Ara">${ic('search')}</button></form>
      <button type="button" class="hr-dbtn" data-act="diropen" title="Yol tarifi"> ${ic('fwd',18)} Yol tarifi</button><button type="button" class="hr-full" data-act="map-full" title="Tam ekranı aç veya kapat">${ic('expand')}<span class="hr-enter">Tam ekran</span><span class="hr-leave">Küçült</span></button></header>
      <div class="hr-body">${!st.sv && (st.dirOpen || st.place || st.miss) ? `<aside class="hr-side">${side(st)}</aside>` : ''}<div class="hr-map">${main}</div></div></div>` };
  },
  act(a, v, ctx, el) {
    const st = ctx.state;
    const val = el?.dataset?.v;
    if (a === 'map-full') {
      const browser = el.closest('.br');
      if (document.fullscreenElement === browser) document.exitFullscreen();
      else if (browser.matches(':popover-open')) browser.hidePopover();
      else {
        const expandWindow = () => { browser.setAttribute('popover', 'auto'); browser.showPopover();
          const closed = (event) => {
            if (event.newState === 'closed') { browser.removeAttribute('popover'); browser.removeEventListener('toggle', closed); }
          };
          browser.addEventListener('toggle', closed); };
        if (browser.requestFullscreen) browser.requestFullscreen().catch(expandWindow);
        else expandWindow();
      }
      return;
    }
    if (st.dirOpen && st.dir) { if ('from' in v) st.dir.from = v.from; if ('to' in v) st.dir.toText = v.to; }
    if (a === 'search') {
      st.center = st.dir = null; st.q = v.q; const id = findPlace(v.q);
      st.place = id; st.miss = id ? null : v.q; st.dirOpen = false; st.sv = null;
      if (id && st.zoom < 1) st.zoom = 1;
      ctx.emit('map-search', { q: v.q, place: id });
    } else if (a === 'place') { st.center = st.dir = null; st.zoom = Math.max(1,st.zoom); st.place = val; st.miss = null; st.dirOpen = false; ctx.emit('map-place', { place: val }); }
    else if (a === 'zoom') { st.zoom = Math.max(0, Math.min(ZOOMS.length - 1, st.zoom + +val)); ctx.emit('map-zoom', { zoom: st.zoom, max: st.zoom === ZOOMS.length - 1 }); }
    else if (a === 'layer') { st.layer = st.layer === 'sat' ? 'map' : 'sat'; ctx.emit('map-layer', { layer: st.layer }); }
    else if (a === 'diropen' || a === 'dirto') {
      st.dirOpen = true;
      st.dir = { mode: 'walk', ...(st.dir || {}), ok: false, err: null };
      if (a === 'dirto') { st.dir.to = val; st.dir.toText = PLACES[val].name; }
      ctx.emit('map-diropen', { to: st.dir.to || null });
    } else if (a === 'dirclose') { st.dirOpen = false; st.dir = null; }
    else if (a === 'mode') { st.dir.mode = val; ctx.emit('map-mode', { mode: val }); }
    else if (a === 'myloc') {
      const done = (ok) => {
        if (ok) { st.dir.from = 'Konumunuz'; st.loc = true; } else st.dir.err = 'Konum izni verilmedi. Başlangıç noktasını elle yazın: ör. Lale Sokak 5';
        ctx.emit('map-myloc', { ok }); ctx.refresh();
      };
      const perm = ctx.perm('location');
      if (perm === 'allow') done(true);
      else if (perm === 'block') done(false);
      else ctx.askPerm(['location'], (r) => done(r === 'allow'));
      return;
    } else if (a === 'route') {
      const from = findPlace(st.dir.from), to = findPlace(st.dir.toText);
      st.dir.err = null; st.dir.ok = false;
      if (from !== 'ev') st.dir.err = st.dir.from ? `“${esc(st.dir.from)}” bulunamadı. Evinizden yola çıkmak için <b>Lale Sokak 5</b> yazın ya da 📍 Konumunuz'a basın.` : 'Önce “Nereden” kutusunu doldurun.';
      else if (!to || to === 'ev') st.dir.err = 'Nereye gideceğinizi yazın (ör. hastane).';
      else { st.dir.to = to; st.dir.toText = PLACES[to].name; st.place = to; st.dir.ok = true; st.loc = true; st.zoom = 0; st.center = null; }
      if (st.dir.ok) { const r = routeTo(to), p = PLACES[to]; ctx.emit('map-route', { to, mode: st.dir.mode, min: st.dir.mode === 'bus' ? (p.bus ? r.bus : null) : r[st.dir.mode], m: r.m, bus: p.bus?.line || null }); }
    } else if (a === 'svplace') {
      const p = PLACES[val];
      st.sv = { street: p.street, i: p.slot, h: 0 };
      ctx.emit('sv-open', { street: p.street, via: 'card' });
    } else if (a === 'sv-exit') { st.sv = null; ctx.emit('sv-exit'); }
    else if (a === 'sv') {
      const s = STREETS.find((x) => x.id === st.sv.street);
      if (val === 'l') st.sv.h = (st.sv.h + 3) % 4;
      if (val === 'r') st.sv.h = (st.sv.h + 1) % 4;
      if (val === 'f') st.sv.i = Math.max(0, Math.min(s.n - 1, st.sv.i + (st.sv.h === 0 ? 1 : st.sv.h === 2 ? -1 : 0)));
      const sl = s.slots[st.sv.i], face = st.sv.h === 1 ? sl.r : st.sv.h === 3 ? sl.l : null;
      ctx.emit('sv-move', { street: s.id, i: st.sv.i, h: st.sv.h, how: val, facing: face?.place || null });
    }
    ctx.refresh();
  },
  // Sarı insan: sürükleyip bir sokağa bırakınca (ya da tıklayıp sokağa tıklayınca) Sokak Görünümü açılır
  mount(el, ctx) {
    const st = ctx.state;
    const svg = el.querySelector('.hr-svg'), peg = el.querySelector('.hr-peg');
    if (!svg || !peg) return 0;
    const base = district(st.layer === 'sat');
    const canvas = svg.querySelector('canvas');
    canvas.width = base.width;
    canvas.height = base.height;
    canvas.getContext('2d').drawImage(base,0,0);
    const view = svg.viewBox.baseVal;
    // Görünür alanı pencereye göre hesapla. Rota açıldığında başlangıç ve hedef birlikte görünür.
    const fit = () => {
      const aspect = svg.clientWidth / svg.clientHeight;
      if (!Number.isFinite(aspect) || !aspect) return;
      const focus = PLACES[st.dir?.ok ? st.dir.to : st.place];
      const [x,y] = st.center || (focus ? [focus.x,focus.y-35] : [500,300]);
      const overview = st.dir?.ok && !st.zoom;
      view.width = overview ? 820 : Math.min(1000,600*aspect)/ZOOMS[st.zoom];
      view.height = overview ? 450 : Math.min(600,1000/aspect)/ZOOMS[st.zoom];
      view.x = overview ? 90 : Math.max(0,Math.min(1000-view.width,x-view.width/2));
      view.y = overview ? 35 : Math.max(0,Math.min(600-view.height,y-view.height/2));
    };
    fit();
    const observer = new ResizeObserver(() => {
      if (!svg.isConnected) observer.disconnect();
      else fit();
    });
    observer.observe(svg);
    const point = e => new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    svg.addEventListener('wheel', e => {
      e.preventDefault();
      const step = Math.sign(-e.deltaY);
      const next = ZOOMS[st.zoom+step];
      if (!next || !step) return;
      const p = point(e), ratio = ZOOMS[st.zoom]/next;
      st.center = [p.x+(view.x+view.width/2-p.x)*ratio,p.y+(view.y+view.height/2-p.y)*ratio];
      el.querySelector(`.hr-zoom [data-v="${step}"]`).click();
    }, {passive:false});
    svg.addEventListener('pointerdown', e => {
      if((st.dir?.ok && !st.zoom) || st.pegArm || e.button || e.target.closest('.hr-mk')) return;
      const origin = point(e);
      svg.setPointerCapture(e.pointerId);
      svg.onpointermove = ev => {
        const p = point(ev);
        view.x = Math.max(0,Math.min(1000-view.width,view.x+origin.x-p.x));
        view.y = Math.max(0,Math.min(600-view.height,view.y+origin.y-p.y));
        st.center = [view.x+view.width/2,view.y+view.height/2];
      };
      svg.onlostpointercapture = () => { svg.onpointermove = null; };
    });
    const openAt = (target, x, y) => {
      if (!target?.closest?.('[data-street]')) return false;
      // Kavşakta en yakın sokak seçilir (üstte çizilen değil)
      const p = new DOMPoint(x, y).matrixTransform(svg.getScreenCTM().inverse());
      const off = (z) => (z.horiz ? Math.abs(p.y - z.a[1]) + (p.x < z.a[0] || p.x > z.b[0] ? 99 : 0) : Math.abs(p.x - z.a[0]) + (p.y < z.a[1] || p.y > z.b[1] ? 99 : 0));
      const s = STREETS.reduce((m, z) => (off(z) < off(m) ? z : m));
      let best = 0, bd = Infinity;
      for (let i = 0; i < s.n; i++) { const [px, py] = s.pt(i); const d = Math.hypot(px - p.x, py - p.y); if (d < bd) { bd = d; best = i; } }
      st.pegArm = false;
      st.sv = { street: s.id, i: best, h: best === s.n - 1 ? 2 : 0 };
      ctx.emit('sv-open', { street: s.id, i: best, via: 'peg' });
      ctx.refresh();
      return true;
    };
    peg.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const x0 = e.clientX, y0 = e.clientY;
      let ghost = null;
      const move = (ev) => {
        if (!ghost && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 6) { ghost = peg.cloneNode(true); ghost.className = 'hr-ghost'; document.body.append(ghost); svg.classList.add('arm'); }
        if (ghost) Object.assign(ghost.style, { left: ev.clientX - 14 + 'px', top: ev.clientY - 30 + 'px' });
      };
      const up = (ev) => {
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', up);
        if (!ghost) { st.pegArm = !st.pegArm; ctx.emit('sv-arm', { on: st.pegArm }); ctx.refresh(); return; }
        ghost.remove();
        svg.classList.remove('arm');
        if (!openAt(document.elementFromPoint(ev.clientX, ev.clientY), ev.clientX, ev.clientY)) ctx.emit('sv-miss');
      };
      document.addEventListener('pointermove', move);
      document.addEventListener('pointerup', up);
    });
    if (st.pegArm) {
      svg.addEventListener('click', (e) => { if (!openAt(e.target, e.clientX, e.clientY)) { st.pegArm = false; ctx.emit('sv-miss'); ctx.refresh(); } }, { capture: true });
      el.querySelector('.hr').addEventListener('keydown', (e) => { if (e.key === 'Escape') { st.pegArm = false; ctx.refresh(); } });
    }
    return 0;
  },
};

export const HARITA_SITES = { [HARITA_HOST]: HARITA };
