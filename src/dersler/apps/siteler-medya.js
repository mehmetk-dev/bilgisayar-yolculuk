// Video, radyo ve gazete sitelerinin ders benzetimleri: YouTube (arama, reklamı atla, tam ekran, altyazı, hız, radyo)
// ve Gazete Oku (haber okurken reklam ve galeri tuzakları).
import { esc, playTune } from './util.js';
import { ic } from './google-ui.js';
import { FOTOLAR } from './fotolar.js';

const page = (title, html, cls = '') => ({ title, html: `<div class="wp ${cls}">${html}</div>` });

// Satır içi küçük SVG ikonları (harici bağımlılık yok)
const svg = {
  like: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v11H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h3Zm0 0 4.2-6.8A2 2 0 0 1 15 4.3V9h4.6a2 2 0 0 1 2 2.4l-1.3 7.6a2 2 0 0 1-2 1.6H7"/></svg>',
  dislike: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 14V3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-3Zm0 0-4.2 6.8A2 2 0 0 1 9 19.7V15H4.4a2 2 0 0 1-2-2.4L3.7 5a2 2 0 0 1 2-1.6H17"/></svg>',
  share: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 5l7 7-7 7M21 12H9a6 6 0 0 0-6 6v1"/></svg>',
  save: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h12a1 1 0 0 1 1 1v15l-7-4-7 4V5a1 1 0 0 1 1-1Z"/></svg>',
  bell: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21a2 2 0 0 0 4 0"/></svg>',
  verified: '<svg class="iz-ver" viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><circle cx="10" cy="10" r="8.5" fill="#606060"/><path d="m6.5 10.2 2.2 2.2 4.8-4.8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  radio: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.9 19.1a10 10 0 0 1 0-14.2M7.8 16.2a6 6 0 0 1 0-8.4M16.2 7.8a6 6 0 0 1 0 8.4M19.1 4.9a10 10 0 0 1 0 14.2"/><circle cx="12" cy="12" r="2" fill="currentColor"/></svg>',
  back10: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><text x="12" y="15.3" text-anchor="middle" font-size="7.8" font-weight="800" fill="currentColor" stroke="none" font-family="system-ui,sans-serif">10</text></svg>',
  fwd10: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/><text x="12" y="15.3" text-anchor="middle" font-size="7.8" font-weight="800" fill="currentColor" stroke="none" font-family="system-ui,sans-serif">10</text></svg>',
  check: '<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 10.5 3.5 3.5 7.5-8"/></svg>',
  newspaper: '<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><rect x="3" y="5" width="26" height="22" rx="2" fill="#182032"/><rect x="6" y="8" width="20" height="4" fill="#d92d20"/><rect x="6" y="14" width="9" height="9" fill="#f8fafc"/><rect x="17" y="14" width="9" height="2" fill="#e2e8f0"/><rect x="17" y="18" width="9" height="2" fill="#cbd5e1"/><rect x="17" y="22" width="6" height="2" fill="#cbd5e1"/></svg>',
  baitVideo: '<svg viewBox="0 0 120 72" width="100%" height="100%" aria-hidden="true"><defs><linearGradient id="izBt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f59e0b"/><stop offset="1" stop-color="#dc2626"/></linearGradient></defs><rect width="120" height="72" fill="url(#izBt)"/><circle cx="60" cy="36" r="20" fill="#fff" opacity=".22"/><path d="M60 22v17m0 6v2" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>',
  galleryPic: (n) => `<svg viewBox="0 0 320 180" class="gz-gsvg" aria-hidden="true"><defs><linearGradient id="gzGg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2e8f0"/><stop offset="1" stop-color="#cbd5e1"/></linearGradient></defs><rect width="320" height="180" rx="10" fill="url(#gzGg)"/><circle cx="110" cy="68" r="20" fill="#94a3b8"/><path d="M55 150l58-56 44 42 36-30 72 44Z" fill="#64748b"/><rect x="18" y="16" width="84" height="24" rx="12" fill="#111827" opacity=".78"/><text x="60" y="33" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${n} / 20</text></svg>`,
};

// ======================================================================= YouTube
export const VIDEOS = [
  { id: 'cay', img: 'iz-cay', dur: 312, cat: 'Mutfak', title: 'Çay nasıl demlenir? (5 dakikada)', by: 'Mutfak Rehberi', views: '412 bin', likes: '14 B', subs: '248 B', keys: ['çay', 'cay', 'demleme', 'demlik'], cc: ['Önce suyu kaynatın.', 'Demliğe üç kaşık çay koyun.', 'Üzerine kaynar su ekleyin.', 'Kısık ateşte on beş dakika demlenmeye bırakın.', 'Afiyet olsun!'] },
  { id: 'fide', img: 'iz-domates', dur: 245, cat: 'Bahçe', title: 'Domates fidesi nasıl dikilir?', by: 'Bahçıvan Ahmet', views: '98 bin', likes: '4,2 B', subs: '61 B', keys: ['domates', 'fide', 'bahçe', 'bahce', 'sebze'], cc: ['Fideyi saksıdan nazikçe çıkarın.', 'Toprağı bir karış derinlikte açın.', 'Fideyi gömüp çevresine toprak sıkıştırın.', 'Bol su verin.', 'İki günde bir sulamayı unutmayın.'] },
  { id: 'egzersiz', img: 'iz-egzersiz', dur: 408, cat: 'Sağlık', title: 'Sandalyede sağlıklı egzersiz (her yaşa uygun)', by: 'Sağlıklı Yaşam', views: '1,2 milyon', likes: '48 B', subs: '512 B', keys: ['egzersiz', 'sandalye', 'spor', 'jimnastik', 'sağlık'], cc: ['Sandalyeye dik oturun.', 'Kollarınızı yavaşça yukarı kaldırın.', 'Beş saniye bekleyin.', 'Yavaşça indirin.', 'Bunu on kez tekrarlayın.'] },
  { id: 'dolandirici', img: 'iz-telefon', dur: 356, cat: 'Güvenlik', title: 'Telefon dolandırıcılığına karşı 5 kural', by: 'Güvenli Yaşam', views: '2,4 milyon', likes: '96 B', subs: '890 B', keys: ['dolandırıcı', 'dolandirici', 'güvenlik', 'guvenlik', 'telefon', 'sms'], cc: ['Bankalar şifrenizi telefonda istemez.', 'SMS ile gelen kodu kimseyle paylaşmayın.', 'Acele ettiren aramalardan şüphelenin.', 'Şüphede kapatın, bankayı kendiniz arayın.', 'Yakınlarınıza da anlatın.'] },
];
export const RADIOS = [['Türkü Radyo', '🎻', 'Türkü ve halk müziği', '92.4 FM'], ['Sabah Haberleri FM', '📰', 'Haber ve gündem', '98.0 FM'], ['Nostalji Radyo', '📻', 'Eski güzel şarkılar', '104.2 FM']];
const SPEEDS = [1, 0.75, 0.5, 1.25, 1.5];
const MENU_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5];
const QUALITIES = [
  { v: 1080, label: '1080p Full HD', short: '1080p HD', badge: 'HD', hd: true, scale: 1, smooth: true },
  { v: 720, label: '720p HD', short: '720p HD', badge: 'HD', hd: true, scale: 0.72, smooth: true },
  { v: 480, label: '480p', short: '480p', badge: '480p', hd: false, scale: 0.35, smooth: true },
  { v: 360, label: '360p', short: '360p', badge: '360p', hd: false, scale: 0.18, smooth: false },
  { v: 144, label: '144p', short: '144p', badge: '144p', hd: false, scale: 0.06, smooth: false },
];
const getQ = (q) => QUALITIES.find((x) => x.v === +q) || QUALITIES[1];
const fmtT = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const fmtSpd = (s) => s === 1 ? 'Normal (1x)' : `${String(s).replace('.', ',')}x`;
const LEN = 60;
const chapterIdx = (v, t, dur) => {
  const n = v?.cc?.length || 1;
  return Math.min(n - 1, Math.max(0, Math.floor((t / Math.max(1, dur)) * n)));
};
const chapterText = (v, t, dur) => `Bölüm ${chapterIdx(v, t, dur) + 1}/${v?.cc?.length || 1}`;
const ccText = (v, t, dur) => (v?.cc ? v.cc[chapterIdx(v, t, dur)] : '');

function syncPlayerUI(el, st, v) {
  const dur = v?.dur || LEN;
  const t = Math.min(dur, Math.max(0, st.t));
  const pct = (t / dur) * 100;
  const prog = el.querySelector('.iz-prog');
  if (prog) {
    prog.setAttribute('aria-valuenow', String(Math.round(t)));
    prog.setAttribute('aria-valuemax', String(dur));
    prog.setAttribute('aria-valuetext', `${fmtT(t)} / ${fmtT(dur)}`);
  }
  const bar = el.querySelector('.iz-prog i');
  if (bar) bar.style.width = `${pct}%`;
  const tm = el.querySelector('.iz-time');
  if (tm) tm.textContent = `${fmtT(t)} / ${fmtT(dur)}`;
  const ch = el.querySelector('.iz-chapter');
  if (ch && v) ch.textContent = chapterText(v, t, dur);
  if (st.cc) {
    const cc = el.querySelector('.iz-cc');
    if (cc && v) cc.textContent = ccText(v, t, dur);
  }
}

function flashSeek(el, st, delta) {
  const scr = el.querySelector('.iz-screen');
  if (!scr) return;
  let fl = scr.querySelector('.iz-seek-flash');
  if (!fl) {
    fl = document.createElement('div');
    fl.className = 'iz-seek-flash';
    fl.setAttribute('aria-live', 'polite');
    scr.appendChild(fl);
  }
  fl.textContent = `${delta < 0 ? '−' : '+'}${Math.abs(delta)} sn`;
  fl.classList.remove('left', 'right', 'show');
  fl.classList.add(delta < 0 ? 'left' : 'right');
  void fl.offsetWidth;
  fl.classList.add('show');
  clearTimeout(st.seekFlashTimer);
  st.seekFlashTimer = setTimeout(() => { fl.classList.remove('show'); }, 720);
}

function renderQualityFrame(el, quality) {
  const scr = el.querySelector('.iz-screen');
  if (!scr) return;
  const qObj = getQ(quality);
  scr.dataset.quality = String(qObj.v);
  scr.classList.remove('iz-qfallback');
  const img = scr.querySelector('.iz-bg');
  const canvas = scr.querySelector('.iz-qcanvas');
  if (!img || !canvas) return;
  if (qObj.v === 1080) {
    canvas.hidden = true;
    img.style.opacity = '1';
    return;
  }
  if (!img.complete || !img.naturalWidth || !img.naturalHeight) {
    img.addEventListener('load', () => {
      if (el.isConnected) renderQualityFrame(el, scr.dataset.quality);
    }, { once: true });
    return;
  }
  try {
    const rect = scr.getBoundingClientRect();
    const cw = Math.max(320, Math.min(960, Math.round(rect.width || 640)));
    const ch = Math.max(180, Math.min(540, Math.round(rect.height || cw * 9 / 16)));
    const baseW = 864;
    const baseH = Math.round(baseW * (ch / cw));
    const sw = Math.max(24, Math.round(baseW * qObj.scale));
    const sh = Math.max(14, Math.round(baseH * qObj.scale));
    const srcRatio = img.naturalWidth / img.naturalHeight;
    const dstRatio = cw / ch;
    let sx = 0, sy = 0, sWidth = img.naturalWidth, sHeight = img.naturalHeight;
    if (srcRatio > dstRatio) {
      sWidth = Math.round(img.naturalHeight * dstRatio);
      sx = Math.round((img.naturalWidth - sWidth) / 2);
    } else if (srcRatio < dstRatio) {
      sHeight = Math.round(img.naturalWidth / dstRatio);
      sy = Math.round((img.naturalHeight - sHeight) / 2);
    }
    const tmp = document.createElement('canvas');
    tmp.width = sw;
    tmp.height = sh;
    const tctx = tmp.getContext('2d');
    if (!tctx) throw new Error('no 2d ctx');
    tctx.imageSmoothingEnabled = true;
    tctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, sw, sh);
    canvas.width = cw;
    canvas.height = ch;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) throw new Error('no 2d ctx');
    ctx2d.imageSmoothingEnabled = qObj.smooth;
    ctx2d.clearRect(0, 0, cw, ch);
    ctx2d.drawImage(tmp, 0, 0, sw, sh, 0, 0, cw, ch);
    canvas.hidden = false;
    img.style.opacity = '0';
  } catch {
    canvas.hidden = true;
    img.style.opacity = '1';
    scr.classList.add('iz-qfallback');
  }
}

const izHead = (q = '') => `<header class="iz-head">
  <a href="#iz-home" data-href="www.youtube.com" class="iz-logo"><span>${ic('play', 20)}</span><b>YouTube</b><sup>TR</sup></a>
  <form class="iz-search" data-act="search"><input name="q" aria-label="Video ara" value="${esc(q)}" placeholder="Ara" autocomplete="off"><button aria-label="Ara">${ic('search', 20)}</button></form>
  <a href="#iz-radio" data-href="www.youtube.com/radyo" class="iz-nav">${svg.radio}<span>Radyo</span></a>
</header>`;

const avatar = (v) => `<span aria-hidden="true" class="iz-avatar iz-avatar-${v.id}">${v.by.split(' ').map((w) => w[0]).join('')}</span>`;
const thumb = (v) => `<a href="#iz-${v.id}" class="iz-card" data-href="www.youtube.com/izle/${v.id}">
  <div class="iz-th"><img src="${FOTOLAR[v.img].src}" alt=""><b class="iz-dur">${fmtT(v.dur)}</b></div>
  <div class="iz-meta">${avatar(v)}<div><b>${esc(v.title)}</b><small>${esc(v.by)} ${svg.verified}</small><small>${v.views} görüntüleme · 2 hafta önce</small></div></div>
</a>`;

const IZ = {
  name: 'YouTube', secure: true,
  render(path, q, ctx) {
    const st = ctx.state;
    if (path === '/ara') {
      const words = q.toLocaleLowerCase('tr').split(/\s+/).filter(Boolean);
      const hits = VIDEOS.filter((v) => words.some((w) => v.keys.some((k) => k.includes(w) || w.includes(k)) || v.title.toLocaleLowerCase('tr').includes(w)));
      return page(`${q} - YouTube`, `${izHead(q)}<div class="iz-body"><div class="iz-reshead"><h2>“${esc(q)}” için ${hits.length} sonuç</h2><a data-href="www.youtube.com" class="iz-back">← Tüm videolar</a></div><div class="iz-grid">${hits.map(thumb).join('') || '<p class="mut">Video bulunamadı. Başka kelimelerle arayın.</p>'}</div></div>`, 'iz');
    }
    if (path === '/radyo') {
      return page('Radyo - YouTube', `${izHead()}<div class="iz-body"><div class="iz-radio-hero">${svg.radio}<div><h2>Canlı İnternet Radyosu</h2><p class="mut">İstediğiniz kanalın yanındaki Dinle düğmesine tıklayın. Başka kanala geçince önceki kanal otomatik kapanır.</p></div></div>
        <div class="iz-radios">${RADIOS.map(([n, e, d, freq]) => `<div class="iz-radio${st.radio === n ? ' on' : ''}">
          <span class="iz-rad-ic">${st.radio === n ? '<i class="iz-eq"><b></b><b></b><b></b></i>' : e}</span>
          <div><b>${n}</b><small>${d} · <span class="iz-freq">${freq}</span></small></div>
          <button type="button" data-act="radio" data-n="${n}">${st.radio === n ? '■ Durdur' : '▶ Dinle'}</button>
        </div>`).join('')}</div></div>`, 'iz');
    }
    const m = path.match(/^\/izle\/(\w+)/);
    if (m) {
      const v = VIDEOS.find((x) => x.id === m[1]);
      if (!v) return page('Video bulunamadı', `${izHead()}<div class="iz-body"><h2>Video bulunamadı</h2></div>`, 'iz');
      if (st.vid !== v.id) Object.assign(st, { vid: v.id, adLeft: 5, adDone: false, playing: true, t: 0, mute: false, cc: false, speed: 1, full: false, quality: st.quality || 720, qmenu: false, qToast: '', qToastUntil: 0 });
      if (!st.quality) st.quality = 720;
      const dur = v.dur || LEN;
      const qObj = getQ(st.quality);
      const line = st.cc ? ccText(v, st.t, dur) : '';
      const toastOn = st.qToast && Date.now() < (st.qToastUntil || 0);
      const qMenuHtml = st.qmenu ? `<div class="iz-qpop" role="menu" aria-label="Video ayarları">
        <div class="iz-qsec">Kalite</div>
        ${QUALITIES.map((qo) => `<button type="button" role="menuitemradio" aria-checked="${qObj.v === qo.v}" data-act="quality" data-v="${qo.v}" class="iz-qopt${qObj.v === qo.v ? ' on' : ''}"><span class="iz-qchk">${qObj.v === qo.v ? svg.check : ''}</span><span>${esc(qo.label)}</span>${qo.hd ? '<em class="iz-qhd">HD</em>' : ''}</button>`).join('')}
        <div class="iz-qdiv"></div>
        <div class="iz-qsec">Oynatma hızı</div>
        ${MENU_SPEEDS.map((sp) => `<button type="button" role="menuitemradio" aria-checked="${st.speed === sp}" data-act="setSpeed" data-v="${sp}" class="iz-qopt${st.speed === sp ? ' on' : ''}"><span class="iz-qchk">${st.speed === sp ? svg.check : ''}</span><span>${esc(fmtSpd(sp))}</span></button>`).join('')}
      </div>` : '';
      const player = `<div class="iz-player${st.full ? ' iz-fs' : ''}${st.adDone && st.playing ? ' playing' : ''}">
        <div class="iz-screen" data-quality="${qObj.v}"><img class="iz-bg" src="${FOTOLAR[v.img].src}" alt=""><canvas class="iz-qcanvas" aria-hidden="true" hidden></canvas>${!st.adDone ? `<div class="iz-ad" data-act="adclick" data-ad="1"><span class="iz-adtag">Reklam · Sponsorlu</span><b>Yeni nesil diz ağrısı kremi: %50 indirim!</b><small>Reklamı <span class="iz-adtxt">${st.adLeft}</span> sn sonra atlayabilirsiniz</small><button type="button" class="iz-skip" data-act="skipad" ${st.adLeft > 0 ? 'hidden' : ''}>Reklamı atla ▶</button></div>` : ''}
          ${st.adDone ? `<span class="iz-chapter">${esc(chapterText(v, st.t, dur))}</span>` : ''}
          ${toastOn ? `<div class="iz-qtoast" role="status">${esc(st.qToast)}</div>` : ''}
          ${st.cc && st.adDone ? `<div class="iz-cc">${esc(line)}</div>` : ''}${st.adDone && !st.playing ? '<div class="iz-pause">⏸</div>' : ''}
          <div class="iz-seek-flash" aria-live="polite"></div></div>
        <div class="iz-bar"><div class="iz-prog${st.adDone ? '' : ' disabled'}" role="slider" aria-label="Video ilerleme çubuğu" aria-valuemin="0" aria-valuemax="${dur}" aria-valuenow="${Math.round(st.t)}" aria-valuetext="${fmtT(st.t)} / ${fmtT(dur)}" tabindex="${st.adDone ? '0' : '-1'}"><i style="width:${st.t / dur * 100}%"></i><span class="iz-seek-tip" hidden>0:00</span></div>
          <div class="iz-ctrls"><button type="button" data-act="play" title="Oynat / durdur">${st.playing ? '<span class="iz-pause-icon"></span>' : ic('play')}</button>
            <button type="button" data-act="seekBack" class="iz-skip10" title="10 saniye geri" aria-label="10 saniye geri">${svg.back10}</button>
            <button type="button" data-act="seekFwd" class="iz-skip10" title="10 saniye ileri" aria-label="10 saniye ileri">${svg.fwd10}</button>
            <span class="iz-time">${fmtT(st.t)} / ${fmtT(dur)}</span>
            <button type="button" data-act="mute" title="Ses">${ic('volume', 20, st.mute ? 'iz-muted' : '')}</button><span class="iz-sp"></span>
            <button type="button" data-act="cc" class="${st.cc ? 'on' : ''}" title="Altyazı">CC</button>
            <button type="button" data-act="speed" title="Oynatma hızı">${ic('gear', 17)} ${String(st.speed).replace('.', ',')}x</button>
            <button type="button" data-act="qmenu" class="iz-qbtn${st.qmenu ? ' on' : ''}" title="Ayarlar / Kalite" aria-label="Ayarlar ve kalite" aria-haspopup="menu" aria-expanded="${!!st.qmenu}">${ic('gear', 17)}<sup class="iz-qbadge${qObj.hd ? ' hd' : ''}">${esc(qObj.badge)}</sup></button>
            <button type="button" data-act="full" title="Tam ekran">${ic('expand')}</button></div></div>
        ${qMenuHtml}
        ${st.full ? '<div class="iz-esc">Tam ekrandan çıkmak için <b>Esc</b> tuşuna basın</div>' : ''}</div>`;
      return page(v.title, `${izHead()}<div class="iz-body iz-watch"><section>${player}${st.full ? '' : `<h1>${esc(v.title)}</h1>
        <div class="iz-by-row">
          <div class="iz-by">${avatar(v)}<div><b>${esc(v.by)} ${svg.verified}</b><small>${v.subs || '120 B'} abone</small></div><span class="iz-sub">${svg.bell} Abone ol</span></div>
          <div class="iz-actbar">
            <span class="iz-pillpair"><em class="iz-act">${svg.like}<b>${v.likes || '12 B'}</b></em><i class="iz-sep"></i><em class="iz-act">${svg.dislike}</em></span>
            <span class="iz-act">${svg.share} Paylaş</span>
            <span class="iz-act">${svg.save} Kaydet</span>
          </div>
        </div>
        <div class="iz-desc"><b>${v.views} görüntüleme · 2 hafta önce · #${esc(v.cat)}</b><p>${esc(v.title)} — adım adım uygulamalı anlatım. Altyazı (CC) ve oynatma hızı ayarlarını oynatıcı çubuğundan açabilirsiniz.</p></div>
        <div class="iz-comms"><h3>2 Yorum</h3>
          <div class="iz-citem"><span class="iz-cav">AT</span><div><b>Ayşe T. <small>· 3 gün önce</small></b><p>Çok anlaşılır anlatmışsınız, elinize sağlık.</p></div></div>
          <div class="iz-citem"><span class="iz-cav c2">HK</span><div><b>Hasan K. <small>· 1 hafta önce</small></b><p>Altyazı özelliği sayesinde çok rahat takip ettim.</p></div></div>
        </div></section><aside>
        <h3>Sıradaki videolar</h3>
        <div class="iz-grid">${VIDEOS.filter((x) => x.id !== v.id).slice(0, 3).map(thumb).join('')}
          <a class="iz-card ad iz-bait" data-ad="1" data-act="adclick"><div class="iz-th bait">${svg.baitVideo}</div><div class="iz-meta"><div><b>ŞOK! Bu videoyu izleyen herkes hayretler içinde kaldı…</b><small class="iz-adpill">Sponsorlu · Reklam</small></div></div></a>
        </div></aside>`}${st.full ? '</section>' : ''}</div>`, 'iz');
    }
    return page('YouTube', `${izHead()}<div class="iz-body"><div class="iz-cats">${['Tümü', ...new Set(VIDEOS.map((x) => x.cat))].map((k) => `<button type="button" class="${(st.cat || 'Tümü') === k ? 'on' : ''}" data-act="icat" data-v="${esc(k)}">${esc(k)}</button>`).join('')}</div>
      <h2>${st.cat && st.cat !== 'Tümü' ? `${esc(st.cat)} videoları` : 'Sizin için seçtiklerimiz'}</h2><div class="iz-grid">${VIDEOS.filter((x) => !st.cat || st.cat === 'Tümü' || x.cat === st.cat).map(thumb).join('')}</div></div>`, 'iz');
  },
  mount(el, ctx) {
    const st = ctx.state;
    if (st.onKey) document.removeEventListener('keydown', st.onKey, true);
    if (st.onDocClick) document.removeEventListener('click', st.onDocClick, false);
    if (st.onDragMove) document.removeEventListener('pointermove', st.onDragMove, true);
    if (st.onDragUp) document.removeEventListener('pointerup', st.onDragUp, true);
    st.onDragMove = null;
    st.onDragUp = null;
    st.onDocClick = (e) => {
      if (!st.qmenu) return;
      if (!el.isConnected) { document.removeEventListener('click', st.onDocClick, false); return; }
      if (e.target.closest('.iz-qpop, .iz-qbtn')) return;
      st.qmenu = false;
      el.querySelector('.iz-qpop')?.remove();
      const qb = el.querySelector('.iz-qbtn');
      if (qb) { qb.classList.remove('on'); qb.setAttribute('aria-expanded', 'false'); }
    };
    document.addEventListener('click', st.onDocClick, false);
    st.onKey = (e) => {
      if (!el.isConnected) { document.removeEventListener('keydown', st.onKey, true); return; }
      if (!ctx.loc.path.startsWith('/izle')) return;
      if (e.key === 'Escape') {
        if (st.full) { st.full = false; st.qmenu = false; ctx.emit('iz-full', { on: false, via: 'esc' }); ctx.refresh(); return; }
        if (st.qmenu) { st.qmenu = false; ctx.refresh(); return; }
      }
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
      if (!st.adDone) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const v = VIDEOS.find((x) => x.id === st.vid);
        if (!v) return;
        e.preventDefault();
        const delta = e.key === 'ArrowLeft' ? -5 : 5;
        const dur = v.dur || LEN;
        st.t = Math.min(dur, Math.max(0, st.t + delta));
        syncPlayerUI(el, st, v);
        flashSeek(el, st, delta);
        ctx.emit('iz-seek', { t: Math.round(st.t), delta, via: 'key' });
      }
    };
    document.addEventListener('keydown', st.onKey, true);
    if (!ctx.loc.path.startsWith('/izle')) return 0;
    // Reklam engelleyici açıksa reklam hiç gelmez: video doğrudan başlar
    if (!st.adDone && !el.querySelector('.iz-ad')) { st.adDone = true; setTimeout(() => ctx.refresh(), 0); return 0; }
    // Kalite motoru: canvas üzerine seçili çözünürlükle çizim
    renderQualityFrame(el, st.quality || 720);
    // Kalite bildirimi süresi dolunca gizle
    clearTimeout(st.qToastTimer);
    if (st.qToast && Date.now() < (st.qToastUntil || 0)) {
      st.qToastTimer = setTimeout(() => {
        st.qToast = '';
        const qt = el.querySelector('.iz-qtoast');
        if (qt) qt.classList.add('hide');
      }, Math.max(120, st.qToastUntil - Date.now()));
    }
    // İlerleme çubuğu: tıklama, sürükleme ve önizleme etiketi
    const prog = el.querySelector('.iz-prog');
    const tip = prog?.querySelector('.iz-seek-tip');
    if (prog) {
      let dragging = false;
      let justScrubbed = false;
      const ratioAt = (clientX) => {
        const r = prog.getBoundingClientRect();
        if (!r.width) return 0;
        return Math.min(1, Math.max(0, (clientX - r.left) / r.width));
      };
      const showTip = (clientX) => {
        if (!tip || !st.adDone) return;
        const v = VIDEOS.find((x) => x.id === st.vid);
        const dur = v?.dur || LEN;
        const ratio = ratioAt(clientX);
        tip.hidden = false;
        tip.textContent = fmtT(ratio * dur);
        tip.style.left = `${Math.min(94, Math.max(6, ratio * 100))}%`;
      };
      const seekTo = (clientX, via) => {
        if (!st.adDone) return;
        const v = VIDEOS.find((x) => x.id === st.vid);
        if (!v) return;
        const dur = v.dur || LEN;
        const ratio = ratioAt(clientX);
        st.t = Math.min(dur, Math.max(0, ratio * dur));
        syncPlayerUI(el, st, v);
        showTip(clientX);
        if (via) ctx.emit('iz-seek', { t: Math.round(st.t), via });
      };
      prog.addEventListener('pointermove', (e) => {
        if (!st.adDone) return;
        showTip(e.clientX);
        if (dragging) seekTo(e.clientX, null);
      });
      prog.addEventListener('pointerleave', () => {
        if (tip && !dragging) tip.hidden = true;
      });
      prog.addEventListener('pointerdown', (e) => {
        if (!st.adDone || e.button > 0) return;
        dragging = true;
        justScrubbed = true;
        prog.classList.add('scrubbing');
        try { prog.setPointerCapture(e.pointerId); } catch {}
        seekTo(e.clientX, null);
        st.onDragMove = (ev) => {
          if (!dragging) return;
          seekTo(ev.clientX, null);
        };
        st.onDragUp = (ev) => {
          if (!dragging) return;
          dragging = false;
          prog.classList.remove('scrubbing');
          if (tip) tip.hidden = true;
          seekTo(ev.clientX, 'scrub');
          document.removeEventListener('pointermove', st.onDragMove, true);
          document.removeEventListener('pointerup', st.onDragUp, true);
          st.onDragMove = null;
          st.onDragUp = null;
          setTimeout(() => { justScrubbed = false; }, 0);
        };
        document.addEventListener('pointermove', st.onDragMove, true);
        document.addEventListener('pointerup', st.onDragUp, true);
      });
      prog.addEventListener('click', (e) => {
        if (!st.adDone) return;
        if (justScrubbed) { justScrubbed = false; return; }
        seekTo(e.clientX, 'click');
      });
    }
    return setInterval(() => {
      if (!el.isConnected || st.vid === undefined) return;
      if (!st.adDone) {
        if (st.adLeft > 0) st.adLeft--;
        const tx = el.querySelector('.iz-adtxt');
        if (tx) tx.textContent = st.adLeft;
        if (st.adLeft <= 0) {
          const sk = el.querySelector('.iz-skip');
          if (sk) { sk.hidden = false; el.querySelector('.iz-ad small').textContent = 'Reklam bitti ya da atlanabilir'; }
        }
        return;
      }
      if (!st.playing) return;
      const v = VIDEOS.find((x) => x.id === st.vid);
      const dur = v?.dur || LEN;
      st.t = Math.min(dur, st.t + st.speed);
      syncPlayerUI(el, st, v);
      if (st.t >= dur) { st.playing = false; ctx.refresh(); }
    }, 1000);
  },
  act(a, v, ctx, el) {
    const st = ctx.state;
    if (a === 'search') { if (v.q) { ctx.emit('iz-search', { q: v.q }); ctx.go('/ara', v.q); } return; }
    if (a === 'icat') { st.cat = el.dataset.v; ctx.refresh(); return; }
    if (a === 'radio') {
      const n = el.dataset.n;
      st.radio = st.radio === n ? null : n;
      if (st.radio) playTune(ctx.desk, [392, 440, 494, 440, 392], 0.25);
      ctx.emit('iz-radio', { name: n, on: !!st.radio });
      ctx.refresh();
      return;
    }
    if (a === 'adclick') {
      ctx.emit('iz-ad-click');
      ctx.desk.toast('Reklama tıkladınız', 'Gerçekte yeni bir reklam sayfası açılırdı. Reklamdan kurtulmak için “Reklamı atla” düğmesini kullanın.', '⚠', 5000);
      return;
    }
    if (a === 'skipad') { st.adDone = true; ctx.emit('iz-ad-skip'); ctx.refresh(); return; }
    if (a === 'play') {
      st.playing = !st.playing;
      const cur = VIDEOS.find((x) => x.id === st.vid);
      if (st.t >= (cur?.dur || LEN)) st.t = 0;
      ctx.emit('iz-play', { on: st.playing });
      ctx.refresh();
      return;
    }
    if (a === 'seekBack' || a === 'seekFwd') {
      if (!st.adDone) return;
      const cur = VIDEOS.find((x) => x.id === st.vid);
      const dur = cur?.dur || LEN;
      const delta = a === 'seekBack' ? -10 : 10;
      st.t = Math.min(dur, Math.max(0, st.t + delta));
      const root = el.closest('.br-page') || el.closest('.iz-player')?.parentElement || document;
      syncPlayerUI(root, st, cur);
      flashSeek(root, st, delta);
      ctx.emit('iz-seek', { t: Math.round(st.t), delta, via: 'button' });
      return;
    }
    if (a === 'mute') { st.mute = !st.mute; ctx.emit('iz-mute', { on: st.mute }); ctx.refresh(); return; }
    if (a === 'cc') { st.cc = !st.cc; ctx.emit('iz-cc', { on: st.cc }); ctx.refresh(); return; }
    if (a === 'speed') { st.speed = SPEEDS[(SPEEDS.indexOf(st.speed) + 1) % SPEEDS.length]; ctx.emit('iz-speed', { speed: st.speed }); ctx.refresh(); return; }
    if (a === 'setSpeed') {
      const sp = Number(el.dataset.v);
      if (SPEEDS.includes(sp)) { st.speed = sp; st.qmenu = false; ctx.emit('iz-speed', { speed: st.speed }); ctx.refresh(); }
      return;
    }
    if (a === 'qmenu') { st.qmenu = !st.qmenu; ctx.refresh(); return; }
    if (a === 'quality') {
      const qObj = getQ(el.dataset.v);
      st.quality = qObj.v;
      st.qmenu = false;
      st.qToast = `Kalite: ${qObj.short}`;
      st.qToastUntil = Date.now() + 1800;
      ctx.emit('iz-quality', { quality: qObj.v });
      ctx.refresh();
      return;
    }
    if (a === 'full') { st.full = !st.full; st.qmenu = false; ctx.emit('iz-full', { on: st.full, via: 'button' }); ctx.refresh(); }
  },
};

// ======================================================================= Gazete Oku
const NEWS = [
  { id: 0, cat: 'Yerel', time: 'bugün 09:15', img: 'iz-telefon', title: 'Belediyeden yaşlılara ücretsiz bilgisayar kursu', lead: '60 yaş üstü vatandaşlara yönelik ücretsiz bilgisayar kursu salı ve perşembe günleri başlıyor.', body: ['Belediye Kültür Merkezi\'nde başlayacak kurs, 60 yaş üstü vatandaşlara yönelik. Eğitimler <b>her salı ve perşembe günü saat 10.00\'da</b> yapılacak.', 'Başvurular <b>20 Ekim\'e kadar</b> Kültür Merkezi\'nden ya da internet sitesinden alınabilecek. Katılımcılara sertifika verilecek.', 'Kursun kontenjanı 24 kişiyle sınırlı. Kurslar boyunca bilgisayar ve eğitim malzemeleri belediye tarafından ücretsiz sağlanacak.'] },
  { id: 1, cat: 'Sağlık', time: 'bugün 08:30', img: 'iz-egzersiz', title: 'Eczaneler nöbetçi listesini yeniledi', lead: 'Hafta sonu nöbetçi eczanelerin güncel listesi yayımlandı.', body: ['Hafta sonu nöbetçi eczanelerin listesi eczacı odasının internet sitesinde yayımlandı.', 'Vatandaşlar nöbetçi eczaneye gitmeden önce listeyi kontrol etmeye çağrıldı.'] },
  { id: 2, cat: 'Hava Durumu', time: 'dün 19:40', img: 'kis', title: 'Hafta sonu hava yağışlı geçecek', lead: 'Cumartesi sağanak yağış bekleniyor, pazar günü hava açacak.', body: ['Meteoroloji, cumartesi günü sağanak yağış beklendiğini duyurdu. Pazar günü hava açacak.'] },
];
const gzHead = `<div class="gz-topbar"><span>14 Aralık 2026 · Pazartesi · Sayı: 4.812</span><span class="gz-mkt">USD 34,82 · EUR 37,15 · İstanbul 14°</span></div>
  <header class="gz-head">
    <a class="gz-logo" data-href="www.gazete-oku.com.tr">${svg.newspaper}<span><b>GAZETE OKU</b><small>Güne Bir Bakışta · Günlük Dijital Gazete</small></span></a>
    <nav class="gz-cats"><a data-href="www.gazete-oku.com.tr" class="on">Gündem</a><span>Yerel</span><span>Ekonomi</span><span>Sağlık</span><span>Hava</span><span>Spor</span></nav>
  </header>`;
const gzFoot = `<footer class="gz-foot"><div class="gz-fgrid"><div><b>GAZETE OKU</b><p>Tarafsız, sade ve güvenilir günlük yerel gazete arşivi.</p></div><div><b>Bölümler</b><p>Gündem · Yerel · Sağlık · Hava Durumu</p></div><div><b>Künye</b><p>İletişim · Yayın İlkeleri · Gizlilik Politikası</p></div></div><div class="gz-fbot"><span>© 2026 Gazete Oku</span><span>Eğitim amaçlı çevrimdışı gazete benzetimi</span></div></footer>`;
const gzAd = (txt, cls = '') => `<div class="gz-ad ad ${cls}" data-ad="1" data-act="adclick"><span class="iz-adtag">Reklam</span><button type="button" class="gz-adx" data-act="adclose" title="Reklamı kapat">✕</button><b>${txt}</b><small>Sponsorlu içerik — tıklamadan önce kontrol edin</small></div>`;

// Reklama tıklayınca uyarı: bildirim kutusu (toast) sayfadaki düğmeleri örttüğü için sayfanın üstünde, akışın içinde gösterilir
function gzAdNote(el) {
  const gz = el.closest('.gz');
  if (!gz) return;
  gz.querySelector(':scope > .gz-adnote')?.remove();
  gz.insertAdjacentHTML('afterbegin', '<div class="ed-note gz-adnote" style="position:sticky;top:0;z-index:5">⚠ <b>Reklama tıkladınız.</b> Gerçekte sizi satıcının sayfasına götürürdü. Habere dönmek için geri (←) düğmesine basın.</div>');
}
const GZ = {
  name: 'Gazete Oku', secure: true,
  render(path) {
    const g = path.match(/^\/galeri\/(\d+)/);
    if (g) {
      const n = Math.min(20, Math.max(1, +g[1]));
      const next = Math.min(20, n + 1);
      return page('Ünlülerin şok değişimi', `${gzHead}<div class="gz gz-gal">
        <div class="gz-gal-bar"><span>Foto Galeri</span><b>${n} / 20</b><div class="gz-gal-prog"><i style="width:${n * 5}%"></i></div></div>
        <h1>Ünlülerin şok değişimi (${n}/20)</h1>
        <div class="gz-pic">${svg.galleryPic(n)}<small>Fotoğraf ${n} / 20</small></div>
        <p>Fotoğrafın devamı için sonraki sayfaya geçin…</p>
        ${n < 20 ? `<button type="button" class="gz-next" data-act="gallery" data-n="${next}">Sonraki ▶ (${next}/20)</button>` : '<p><b>Galeri sonu.</b></p>'}
        <p class="gz-small">Bu tür “galeri” sayfaları sizi 20 sayfa dolaştırır, her sayfada yeni reklam gösterir. Haberin kendisini okumak için <a data-href="www.gazete-oku.com.tr">ana sayfaya</a> dönün.</p></div>${gzFoot}`, 'gz-wrap');
    }
    const m = path.match(/^\/haber\/(\d+)/);
    if (m) {
      const n = NEWS.find((x) => x.id === +m[1]) || NEWS[0];
      return page(n.title, `${gzHead}<div class="gz gz-article">
        <nav class="gz-nav"><a data-href="www.gazete-oku.com.tr">← Ana sayfa</a><span>${n.cat}</span></nav>
        <span class="gz-badge">${n.cat}</span>
        <h1>${n.title}</h1>
        <p class="gz-lead">${n.lead}</p>
        <div class="gz-meta"><b>Haber Merkezi</b> · ${n.time} · 2 dk okuma</div>
        ${FOTOLAR[n.img] ? `<figure class="gz-fig"><img class="gz-heroimg" src="${FOTOLAR[n.img].src}" alt=""><figcaption>Fotoğraf: Gazete Oku Arşiv</figcaption></figure>` : ''}
        ${gzAd('Diz ağrısına kesin çözüm! Sadece bugün %70 indirim')}
        <div class="gz-text">${n.body.map((p) => `<p>${p}</p>`).join('')}</div>
        <div class="gz-bait" data-act="adclick" data-ad="1"><span class="iz-adtag">Sponsorlu</span><button type="button" class="gz-big">HABERİN DEVAMI İÇİN TIKLAYIN ▶</button></div>
        <div class="gz-end" data-end="1">Haberin sonu. Okuduğunuz için teşekkürler.</div>
        ${gzAd('Bedava telefon kazandınız! Hemen tıklayın', 'big')}</div>${gzFoot}`, 'gz-wrap');
    }
    return page('Gazete Oku', `${gzHead}<div class="gz">${gzAd('Bu fırsatı kaçırmayın: 3 kilo verdiren çay!')}
      <div class="gz-sec-head"><h2>Günün Manşetleri</h2><span>14 Aralık Baskısı</span></div>
      <div class="gz-list">${NEWS.map((n, idx) => `<a class="gz-item${idx === 0 ? ' gz-leadcard' : ''}" data-href="www.gazete-oku.com.tr/haber/${n.id}" data-news="${n.id}">${FOTOLAR[n.img] ? `<img class="gz-thumb" src="${FOTOLAR[n.img].src}" alt="">` : '<span>📰</span>'}<div class="gz-itxt"><small class="gz-tag">${n.cat} · ${n.time}</small><b>${n.title}</b><small class="gz-ilead">${n.lead}</small></div></a>`).join('')}</div>
      <a class="gz-item gz-clickbait" data-act="gallery" data-n="1"><span class="gz-cb-ic">GALERİ</span><div class="gz-itxt"><small class="gz-tag">Dikkat çekici tıklama tuzağı</small><b>ŞOK! Ünlülerin son hâlini görünce inanamayacaksınız (Galeri)</b><small class="gz-ilead">20 sayfalık fotoğraf galerisine git →</small></div></a>
      ${gzAd('Dolar yükselmeden önce mutlaka okuyun', 'big')}</div>${gzFoot}`, 'gz-wrap');
  },
  act(a, v, ctx, el) {
    if (a === 'adclick') { ctx.emit('gz-ad-click'); gzAdNote(el); return; }
    if (a === 'adclose') { el.closest('.gz-ad')?.remove(); ctx.emit('gz-ad-close'); return; }
    if (a === 'gallery') { ctx.emit('gz-gallery', { n: +el.dataset.n }); ctx.go(`/galeri/${el.dataset.n}`); }
  },
};

export const MEDYA_SITES = { 'www.youtube.com': IZ, 'www.gazete-oku.com.tr': GZ };
