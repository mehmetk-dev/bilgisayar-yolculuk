// iLovePDF (alıştırma sürümü): gerçek iLovePDF arayüzüne benzeyen PDF Birleştir, Sıkıştır, Böl ve JPG → PDF aracı.
// Sanal dosya sistemindeki (Belgeler/Masaüstü) gerçek dosyaları seçip işleyerek İndirilenler'e gerçek PDF indirir.
import { esc } from './util.js';

export const ILOVEPDF_HOST = 'www.ilovepdf.com';

const TOOLS = [
  { id: 'merge', path: '/birlestir', ico: '📑', color: '#e5322d', title: 'PDF Birleştir', desc: 'Birden fazla PDF dosyasını istediğiniz sırada tek bir belgede birleştirin.' },
  { id: 'compress', path: '/sikistir', ico: '🗜', color: '#27ae60', title: 'PDF Sıkıştır', desc: 'Okunaklılığı koruyarak büyük PDF dosyalarının boyutunu küçültün.' },
  { id: 'jpg2pdf', path: '/jpg-pdf', ico: '🖼', color: '#f39c12', title: 'JPG’den PDF’ye', desc: 'Fotoğraf ve taranmış belgeleri tek bir PDF dosyasına dönüştürün.' },
  { id: 'split', path: '/bol', ico: '✂', color: '#8e44ad', title: 'PDF Böl', desc: 'Uzun bir PDF belgesinden yalnızca istediğiniz sayfa aralığını ayırın.' },
];

const COMPRESS_LEVELS = [
  { id: 'extreme', title: 'Aşırı Sıkıştırma', desc: 'Daha düşük kalite, en küçük dosya boyutu (yazılar bulanıklaşabilir)', factor: 0.14 },
  { id: 'recommended', title: 'Önerilen Sıkıştırma', desc: 'İyi kalite, dengeli sıkıştırma (başvuru ve e-posta için ideal)', factor: 0.25 },
  { id: 'less', title: 'Daha Az Sıkıştırma', desc: 'Yüksek kalite, daha az boyut düşüşü', factor: 0.68 },
];

function fmtMb(kb) {
  return kb >= 1024 ? (kb / 1024).toFixed(1).replace('.', ',') + ' MB' : kb + ' KB';
}

function listWorkspaceFiles(ctx, kind) {
  const fs = ctx.desk?.fs;
  if (!fs) return [];
  const folders = [['docs', 'Belgeler'], ['desktop', 'Masaüstü'], ['downloads', 'İndirilenler']];
  const out = [];
  for (const [fid, flabel] of folders) {
    for (const n of fs.children(fid)) {
      if (n.type !== 'file') continue;
      const isPdf = /\.pdf$/i.test(n.name);
      const isImg = /\.(jpg|jpeg|png)$/i.test(n.name);
      if (kind === 'pdf' && !isPdf) continue;
      if (kind === 'img' && !isImg) continue;
      const pages = n.content?.pages?.length || 1;
      const sizeKb = n.content?.sizeKb || (isPdf ? pages * 420 : 850);
      out.push({ id: n.id, name: n.name, folder: flabel, pages, sizeKb, content: n.content });
    }
  }
  return out;
}

function defaultState() {
  return {
    tool: '',
    pickerOpen: false,
    files: [],
    level: 'recommended',
    rangeFrom: '1',
    rangeTo: '2',
    outName: '',
    done: null,
    err: '',
  };
}

function renderTopBar(st) {
  return `<header class="ilp-top">
    <button type="button" class="ilp-logo" data-act="home">
      <span class="ilp-i">I</span><span class="ilp-heart">❤</span><span class="ilp-pdf">PDF</span>
    </button>
    <nav class="ilp-nav" aria-label="PDF araçları">
      ${TOOLS.map((t) => `<button type="button" class="ilp-nbtn ${st.tool === t.id ? 'on' : ''}" data-act="tool" data-id="${t.id}">${esc(t.title.toUpperCase())}</button>`).join('')}
    </nav>
    <span class="ilp-tag">Alıştırma sürümü</span>
  </header>`;
}

function renderPicker(st, ctx) {
  if (!st.pickerOpen) return '';
  const kind = st.tool === 'jpg2pdf' ? 'img' : 'pdf';
  const all = listWorkspaceFiles(ctx, kind);
  const selectedIds = new Set(st.files.map((f) => f.id));
  return `<div class="ilp-modal-bg">
    <div class="ilp-modal" role="dialog" aria-label="Dosya seç">
      <div class="ilp-mhead">
        <b>Bilgisayardan ${kind === 'img' ? 'fotoğraf (JPG/PNG)' : 'PDF dosyası'} seçin</b>
        <button type="button" data-act="close-picker" aria-label="Kapat">✕</button>
      </div>
      <div class="ilp-mlist">
        ${all.length ? all.map((f) => {
          const picked = selectedIds.has(f.id);
          return `<button type="button" class="ilp-mrow ${picked ? 'on' : ''}" data-act="pick-file" data-id="${esc(f.id)}">
            <span class="ilp-mico">${kind === 'img' ? '🖼' : '📕'}</span>
            <span class="ilp-minfo"><b>${esc(f.name)}</b><small>${esc(f.folder)} · ${kind === 'img' ? fmtMb(f.sizeKb) : `${f.pages} sayfa · ${fmtMb(f.sizeKb)}`}</small></span>
            <span class="ilp-mchk">${picked ? '✓ Seçili' : '+ Ekle'}</span>
          </button>`;
        }).join('') : `<p class="ilp-empty">Belgeler veya Masaüstü klasöründe uygun ${kind === 'img' ? 'görsel' : 'PDF'} bulunamadı.</p>`}
      </div>
      <div class="ilp-mfoot">
        <button type="button" class="ilp-btn-red" data-act="close-picker">Tamam (${st.files.length} dosya)</button>
      </div>
    </div>
  </div>`;
}

function renderHome() {
  return `<div class="ilp-hero">
    <h1>PDF ile çalışmak için ihtiyacınız olan tüm araçlar tek yerde</h1>
    <p>Belgelerinizi saniyeler içinde birleştirin, sıkıştırın, bölün ya da fotoğrafları tek PDF’ye dönüştürün.</p>
    <div class="ilp-grid">
      ${TOOLS.map((t) => `<button type="button" class="ilp-card" data-act="tool" data-id="${t.id}">
        <span class="ilp-cico" style="background:${t.color}">${t.ico}</span>
        <b>${esc(t.title)}</b>
        <p>${esc(t.desc)}</p>
      </button>`).join('')}
    </div>
  </div>`;
}

function renderDone(st) {
  const d = st.done;
  return `<div class="ilp-done">
    <div class="ilp-done-badge">✓</div>
    <h2>${esc(d.heading)}</h2>
    <p class="ilp-done-sub">${esc(d.summary)}</p>
    ${d.savedPct ? `<div class="ilp-savings"><b>%${d.savedPct} daha küçük!</b><span>${esc(d.before)} → ${esc(d.after)}</span></div>` : ''}
    <div class="ilp-done-acts">
      <button type="button" class="ilp-btn-red ilp-btn-lg" data-act="download-result">⬇ ${esc(d.fileName)} dosyasını indir</button>
      <button type="button" class="ilp-btn-ghost" data-act="reset">Yeni işlem yap</button>
    </div>
    ${d.downloaded ? `<p class="ilp-dl-ok" role="status">✓ <b>${esc(d.fileName)}</b> İndirilenler klasörüne kaydedildi.</p>` : ''}
  </div>`;
}

function renderWorkspace(st, ctx) {
  const tool = TOOLS.find((t) => t.id === st.tool);
  if (!tool) return renderHome();
  if (st.done) return renderDone(st);

  if (!st.files.length) {
    return `<div class="ilp-drop">
      <h2>${esc(tool.title)}</h2>
      <p>${esc(tool.desc)}</p>
      <button type="button" class="ilp-btn-red ilp-btn-lg" data-act="open-picker">${st.tool === 'jpg2pdf' ? 'JPG resimlerini seç' : 'PDF dosyalarını seç'}</button>
      <small>Dosyalar alıştırma bilgisayarınızın Belgeler / Masaüstü klasöründen alınır.</small>
    </div>${renderPicker(st, ctx)}`;
  }

  const single = st.tool === 'compress' || st.tool === 'split';
  const cards = st.files.map((f, i) => `
    <div class="ilp-fcard">
      <div class="ilp-fthumb">
        <span class="ilp-fnum">${i + 1}</span>
        <span class="ilp-fbig">${st.tool === 'jpg2pdf' ? '🖼' : '📄'}</span>
        <small>${st.tool === 'jpg2pdf' ? fmtMb(f.sizeKb) : `${f.pages} sayfa · ${fmtMb(f.sizeKb)}`}</small>
      </div>
      <div class="ilp-fname" title="${esc(f.name)}">${esc(f.name)}</div>
      <div class="ilp-facts">
        ${!single ? `<button type="button" data-act="move" data-i="${i}" data-d="-1" ${i === 0 ? 'disabled' : ''} title="Sola taşı">◀</button>
          <button type="button" data-act="move" data-i="${i}" data-d="1" ${i === st.files.length - 1 ? 'disabled' : ''} title="Sağa taşı">▶</button>` : ''}
        <button type="button" data-act="remove" data-i="${i}" title="Kaldır">✕</button>
      </div>
    </div>`).join('');

  let side = '';
  if (st.tool === 'merge') {
    const totalPages = st.files.reduce((s, f) => s + f.pages, 0);
    side = `<p class="ilp-sdesc">Kartların altındaki ◀ ▶ oklarıyla dosya sırasını ayarlayın. Toplam <b>${st.files.length} dosya (${totalPages} sayfa)</b> tek PDF olacak.</p>
      <label class="ilp-slbl">Çıktı dosya adı
        <input class="ilp-sinp" data-live="outName" value="${esc(st.outName || 'Birlesik-Belge')}" maxlength="40" autocomplete="off">
      </label>`;
  } else if (st.tool === 'compress') {
    const baseKb = st.files[0].sizeKb;
    side = `<div class="ilp-sdesc">Sıkıştırma düzeyini seçin (mevcut boyut: <b>${fmtMb(baseKb)}</b>):</div>
      <div class="ilp-levels">${COMPRESS_LEVELS.map((lv) => `
        <button type="button" class="ilp-lv ${st.level === lv.id ? 'on' : ''}" data-act="level" data-id="${lv.id}">
          <div class="ilp-lv-top"><b>${esc(lv.title)}</b><span>≈ ${fmtMb(Math.round(baseKb * lv.factor))}</span></div>
          <small>${esc(lv.desc)}</small>
        </button>`).join('')}</div>`;
  } else if (st.tool === 'jpg2pdf') {
    side = `<p class="ilp-sdesc">Seçtiğiniz <b>${st.files.length} fotoğraf</b> bu sırayla tek bir A4 PDF belgesine dönüştürülecek.</p>
      <label class="ilp-slbl">Çıktı dosya adı
        <input class="ilp-sinp" data-live="outName" value="${esc(st.outName || 'Belgelerim')}" maxlength="40" autocomplete="off">
      </label>`;
  } else if (st.tool === 'split') {
    const maxP = st.files[0].pages;
    side = `<p class="ilp-sdesc"><b>${esc(st.files[0].name)}</b> toplam <b>${maxP} sayfa</b>. Hangi sayfa aralığını ayrı PDF olarak çıkarmak istiyorsunuz?</p>
      <div class="ilp-range">
        <label class="ilp-slbl">Başlangıç sayfası<input type="number" min="1" max="${maxP}" data-live="rangeFrom" value="${esc(st.rangeFrom)}"></label>
        <label class="ilp-slbl">Bitiş sayfası<input type="number" min="1" max="${maxP}" data-live="rangeTo" value="${esc(st.rangeTo)}"></label>
      </div>`;
  }

  return `<div class="ilp-work">
    <div class="ilp-canvas">
      <div class="ilp-grid-files">${cards}
        ${!single ? `<button type="button" class="ilp-add" data-act="open-picker" title="Daha fazla dosya ekle"><span>+</span><small>Dosya ekle</small></button>` : ''}
      </div>
    </div>
    <aside class="ilp-side">
      <h3>${esc(tool.title)}</h3>
      ${side}
      ${st.err ? `<p class="ilp-err" role="alert">${esc(st.err)}</p>` : ''}
      <button type="button" class="ilp-btn-red ilp-run" data-act="process">${esc(tool.title)} →</button>
    </aside>
  </div>${renderPicker(st, ctx)}`;
}

const ILOVEPDF = {
  name: 'iLovePDF',
  secure: true,
  render(path, q, ctx) {
    if (!ctx.state.inited) Object.assign(ctx.state, defaultState(), { inited: true });
    const st = ctx.state;
    const toolObj = TOOLS.find((t) => t.id === st.tool);
    return {
      title: toolObj ? `${toolObj.title} – iLovePDF` : 'iLovePDF | Çevrimiçi PDF Araçları',
      html: `<div class="wp ilp-app">${renderTopBar(st)}<main class="ilp-main">${renderWorkspace(st, ctx)}</main></div>`,
    };
  },
  mount(el, ctx) {
    el.querySelectorAll('[data-live]').forEach((inp) => {
      inp.addEventListener('input', () => { ctx.state[inp.dataset.live] = inp.value; });
    });
    return 0;
  },
  act(action, values, ctx, el) {
    const st = ctx.state;
    st.err = '';
    if (action === 'home') {
      Object.assign(st, defaultState(), { inited: true });
      ctx.refresh();
      return;
    }
    if (action === 'tool') {
      Object.assign(st, defaultState(), { inited: true, tool: el.dataset.id });
      ctx.emit('ilp-tool', { tool: st.tool });
      ctx.refresh();
      return;
    }
    if (action === 'open-picker') {
      st.pickerOpen = true;
      ctx.refresh();
      return;
    }
    if (action === 'close-picker') {
      st.pickerOpen = false;
      ctx.refresh();
      return;
    }
    if (action === 'pick-file') {
      const kind = st.tool === 'jpg2pdf' ? 'img' : 'pdf';
      const all = listWorkspaceFiles(ctx, kind);
      const file = all.find((f) => f.id === el.dataset.id);
      if (!file) return;
      const single = st.tool === 'compress' || st.tool === 'split';
      const idx = st.files.findIndex((f) => f.id === file.id);
      if (idx >= 0) st.files.splice(idx, 1);
      else if (single) { st.files = [file]; st.pickerOpen = false; }
      else st.files.push(file);
      ctx.emit('ilp-pick', { tool: st.tool, files: st.files.map((f) => f.name) });
      ctx.refresh();
      return;
    }
    if (action === 'move') {
      const i = Number(el.dataset.i);
      const d = Number(el.dataset.d);
      const j = i + d;
      if (j >= 0 && j < st.files.length) {
        const [item] = st.files.splice(i, 1);
        st.files.splice(j, 0, item);
        ctx.emit('ilp-order', { files: st.files.map((f) => f.name) });
      }
      ctx.refresh();
      return;
    }
    if (action === 'remove') {
      st.files.splice(Number(el.dataset.i), 1);
      ctx.refresh();
      return;
    }
    if (action === 'level') {
      st.level = el.dataset.id;
      ctx.emit('ilp-level', { level: st.level });
      ctx.refresh();
      return;
    }
    if (action === 'reset') {
      const t = st.tool;
      Object.assign(st, defaultState(), { inited: true, tool: t });
      ctx.refresh();
      return;
    }
    if (action === 'process') {
      if (st.tool === 'merge') {
        if (st.files.length < 2) { st.err = 'Birleştirmek için en az 2 PDF dosyası ekleyin.'; ctx.refresh(); return; }
        const pages = st.files.flatMap((f) => f.content?.pages || [`<h3>${esc(f.name)}</h3><p>Belge içeriği</p>`]);
        const base = (st.outName || 'Birlesik-Belge').trim().replace(/\.pdf$/i, '') || 'Birlesik-Belge';
        const fileName = `${base}.pdf`;
        const totalKb = st.files.reduce((s, f) => s + f.sizeKb, 0);
        st.done = {
          heading: 'PDF dosyaları birleştirildi!',
          summary: `${st.files.map((f) => f.name).join(' + ')} → ${pages.length} sayfalık tek belge hazır.`,
          fileName,
          content: { format: 'pdf', pages, sizeKb: totalKb },
          meta: { tool: 'merge', order: st.files.map((f) => f.name), pageCount: pages.length, fileName },
        };
      } else if (st.tool === 'compress') {
        const f = st.files[0];
        const lv = COMPRESS_LEVELS.find((x) => x.id === st.level) || COMPRESS_LEVELS[1];
        const newKb = Math.max(120, Math.round(f.sizeKb * lv.factor));
        const savedPct = Math.round((1 - newKb / f.sizeKb) * 100);
        const fileName = f.name.replace(/\.pdf$/i, '') + '-kucuk.pdf';
        const pages = (f.content?.pages || [`<h3>${esc(f.name)}</h3><p>Sıkıştırılmış kopya</p>`]).map((p) => p);
        st.done = {
          heading: 'PDF dosyası sıkıştırıldı!',
          summary: `${lv.title} uygulandı. Dosyanız artık e-posta ve başvuru sistemlerine kolayca yüklenir.`,
          before: fmtMb(f.sizeKb),
          after: fmtMb(newKb),
          savedPct,
          fileName,
          content: { format: 'pdf', pages, sizeKb: newKb },
          meta: { tool: 'compress', source: f.name, level: lv.id, beforeKb: f.sizeKb, afterKb: newKb, fileName },
        };
      } else if (st.tool === 'jpg2pdf') {
        const pages = st.files.map((f, idx) =>
          `<p class="pdf-org">JPG → PDF · Sayfa ${idx + 1}</p><h3>${esc(f.name)}</h3><div style="padding:28px;border-radius:10px;background:linear-gradient(135deg,${f.content?.bg?.[0] || '#e2e8f0'},${f.content?.bg?.[1] || '#cbd5e1'});text-align:center;font-size:42px">${f.content?.emoji || '🖼'}</div><p class="pdf-small">Fotoğraftan PDF’ye dönüştürüldü.</p>`
        );
        const base = (st.outName || 'Belgelerim').trim().replace(/\.pdf$/i, '') || 'Belgelerim';
        const fileName = `${base}.pdf`;
        st.done = {
          heading: 'Fotoğraflar PDF’ye dönüştürüldü!',
          summary: `${st.files.length} görsel tek bir PDF belgesinde toplandı.`,
          fileName,
          content: { format: 'pdf', pages, sizeKb: st.files.length * 380 },
          meta: { tool: 'jpg2pdf', files: st.files.map((f) => f.name), pageCount: pages.length, fileName },
        };
      } else if (st.tool === 'split') {
        const f = st.files[0];
        const allPages = f.content?.pages || [`<h3>${esc(f.name)}</h3>`];
        const from = Number(st.rangeFrom);
        const to = Number(st.rangeTo);
        if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to > allPages.length || from > to) {
          st.err = `Geçerli bir sayfa aralığı girin (1 ile ${allPages.length} arası).`;
          ctx.refresh();
          return;
        }
        const sliced = allPages.slice(from - 1, to);
        const fileName = f.name.replace(/\.pdf$/i, '') + `-sayfa-${from}-${to}.pdf`;
        st.done = {
          heading: 'PDF bölündü!',
          summary: `${from}. ile ${to}. sayfalar arası (${sliced.length} sayfa) ayrı belge olarak hazırlandı.`,
          fileName,
          content: { format: 'pdf', pages: sliced, sizeKb: sliced.length * 320 },
          meta: { tool: 'split', source: f.name, from, to, pageCount: sliced.length, fileName },
        };
      }
      ctx.emit('ilp-process', st.done.meta);
      ctx.refresh();
      return;
    }
    if (action === 'download-result' && st.done) {
      ctx.download(st.done.fileName, st.done.content);
      st.done.downloaded = true;
      ctx.emit('ilp-download', st.done.meta);
      ctx.refresh();
    }
  },
};

export const ILOVEPDF_SITES = { [ILOVEPDF_HOST]: ILOVEPDF };
