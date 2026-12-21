// Bulut Depo: dosyaları internetteki depoya yüklemek, paylaşım bağlantısı oluşturmak (bağlantıya sahip herkes /
// yalnızca eklenen kişiler), bağlantıyı kopyalamak ya da e-postayla göndermek, paylaşımı kapatmak.
// Bağlantı tarayıcıda açılınca drive.google.com sayfası dosyayı gösterir. Yedekleme de buraya yapılır.
import { esc, pictureURL, isImage, progress } from './util.js';
import { fmtSize } from './explorer.js';
import { fileIcon } from '../dialog.js';
import { APP_ICONS, SYS_ICONS, MONO } from './appicons.js';
import { ic, ico } from '../w11ikon.js';

const QUOTA = 15e9;
const cloud = (desk) => (desk.cloud ||= { files: [], seq: 1 });
const linkOf = (f) => `drive.google.com/s/${f.key}`;
const KEYCH = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newKey = () => Array.from({ length: 8 }, () => KEYCH[Math.floor(Math.random() * KEYCH.length)]).join('');

export function bulut({ desk, body, args, emit, dialogs }) {
  body.classList.add('bd');
  const c = cloud(desk);
  let page = args.page || 'files', sel = null, share = null; // share: dosya kimliği (paylaş penceresi açık)
  const $ = (s) => body.querySelector(s);
  const used = () => c.files.filter((f) => !f.trash).reduce((s, f) => s + f.size, 0) + 1.2e9;

  function render() {
    const list = c.files.filter((f) => (page === 'trash' ? f.trash : !f.trash && (page !== 'shared' || f.share)));
    body.innerHTML = `<nav class="bd-nav"><div class="bd-logo">${APP_ICONS.bulut} Bulut Depo</div><button type="button" class="bd-up primary">${ico('arrowUp')} Yükle</button>
      ${[['files', SYS_ICONS.folder, 'Dosyalarım'], ['shared', ic('send'), 'Paylaştıklarım'], ['trash', ic('trash'), 'Çöp kutusu']].map(([k, i, l]) => `<button type="button" data-page="${k}" class="${k === page ? 'on' : ''}">${i} ${l}</button>`).join('')}
      <div class="bd-quota"><div class="prg"><i style="width:${(used() / QUOTA * 100).toFixed(1)}%"></i></div><small>15 GB alanın ${fmtSize(used())} kadarı kullanılıyor</small></div></nav>
      <section class="bd-main"><h2>${{ files: 'Dosyalarım', shared: 'Paylaştıklarım', trash: 'Çöp kutusu' }[page]}</h2><div class="bd-prog"></div>
      ${list.length ? `<table class="bd-t"><thead><tr><th>Ad</th><th>Boyut</th><th>Paylaşım</th><th></th></tr></thead><tbody>${list.map((f) => `<tr class="${f.id === sel ? 'sel' : ''}" data-f="${f.id}"><td>${fileIcon(f.name)} ${esc(f.name)}</td><td>${fmtSize(f.size)}</td>
        <td>${f.share ? (f.share === 'anyone' ? `${SYS_ICONS.globe} Bağlantıya sahip herkes` : `${ic('users')} ${f.people.length} kişi`) : `${MONO.lock} Yalnızca siz`}</td>
        <td class="bd-acts">${f.trash ? `<button type="button" data-restore="${f.id}">${ic('rotate')} Geri al</button>` : `<button type="button" data-share="${f.id}">${ic('send')} Paylaş</button><button type="button" data-del="${f.id}" title="Sil">${ic('trash')}</button>`}</td></tr>`).join('')}</tbody></table>`
        : `<p class="bd-empty">${page === 'files' ? 'Henüz dosya yok. <b>Yükle</b> düğmesiyle bilgisayarınızdan dosya ekleyin. Buluttaki dosyalara başka bir bilgisayardan ya da telefondan da ulaşabilirsiniz.' : 'Burada bir şey yok.'}</p>`}
      ${share ? shareHtml(c.files.find((f) => f.id === share)) : ''}</section>`;
  }

  function shareHtml(f) {
    return `<div class="bd-share"><div class="bd-sh-h"><b>${ic('send')} “${esc(f.name)}” paylaş</b><button type="button" data-close="1" title="Kapat">${ico('x')}</button></div>
      <p>Kimler açabilsin?</p>
      <label class="bd-opt"><input type="radio" name="who" value="people" ${f.share !== 'anyone' ? 'checked' : ''}> <span><b>${ic('users')} Yalnızca eklediğim kişiler</b><small>Bağlantı başkasının eline geçse de açamaz. Özel belgeler için.</small></span></label>
      <label class="bd-opt"><input type="radio" name="who" value="anyone" ${f.share === 'anyone' ? 'checked' : ''}> <span><b>${SYS_ICONS.globe} Bağlantıya sahip herkes</b><small>Bağlantıyı kim bilirse açar. Kimlik, banka belgesi gibi şeyler için kullanmayın.</small></span></label>
      <div class="bd-people">${(f.people || []).map((p) => `<span class="bd-chip">${esc(p)}</span>`).join('')}<input class="bd-pmail" placeholder="Kişi ekle: e-posta adresi" spellcheck="false"><button type="button" data-addp="1">Ekle</button></div>
      <div class="bd-link"><input class="bd-url" readonly value="${f.share ? linkOf(f) : 'Bağlantı henüz oluşturulmadı'}"><button type="button" data-copy="1" ${f.share ? '' : 'disabled'}>${ico('copy')} Bağlantıyı kopyala</button></div>
      <div class="bd-sh-b"><button type="button" data-apply="1" class="primary">${f.share ? 'Kaydet' : 'Bağlantı oluştur'}</button>${f.share ? `<button type="button" data-unshare="1">${MONO.lock} Paylaşımı kapat</button><button type="button" data-mail="1">${ic('mail')} E-postayla gönder</button>` : ''}</div></div>`;
  }

  async function upload() {
    const r = await dialogs.file({ mode: 'open', fs: desk.fs.dialogApi(), folder: 'pictures', ext: '', typeLabel: 'Bütün dosyalar (*.*)', accept: /./ });
    if (!r) return;
    const n = desk.fs.find(r.folder, r.name);
    if (!n || n.type !== 'file') return;
    const size = desk.fs.sizeOf(n);
    emit('cloud-upload-start', { name: n.name, size });
    await progress($('.bd-prog'), Math.min(3500, 600 + size / 3e5), `${ico('arrowUp')} ${esc(n.name)} yükleniyor (${fmtSize(size)})…`);
    const f = { id: 'c' + c.seq++, key: newKey(), name: n.name, size, content: structuredClone(n.content), share: null, people: [] };
    c.files.unshift(f);
    page = 'files';
    sel = f.id;
    render();
    desk.toast('Yüklendi', `${esc(n.name)} Bulut Depo'ya yüklendi.`, APP_ICONS.bulut, 3500);
    emit('cloud-upload', { name: n.name, size, id: f.id });
  }

  body.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    const row = e.target.closest('tr[data-f]');
    if (row && !b) { sel = row.dataset.f; render(); return; }
    if (!b) return;
    const f = share && c.files.find((x) => x.id === share);
    if (b.dataset.page) { page = b.dataset.page; share = null; render(); return; }
    if (b.classList.contains('bd-up')) return upload();
    if (b.dataset.share) { share = b.dataset.share; sel = share; render(); emit('cloud-share-open', { id: share }); return; }
    if (b.dataset.del) { const x = c.files.find((y) => y.id === b.dataset.del); x.trash = true; render(); emit('cloud-delete', { name: x.name }); return; }
    if (b.dataset.restore) { c.files.find((y) => y.id === b.dataset.restore).trash = false; render(); return; }
    if (!f) return;
    if (b.dataset.close) { share = null; render(); return; }
    if (b.dataset.addp) {
      const m = $('.bd-pmail').value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(m)) { desk.toast('Adres hatalı', 'Geçerli bir e-posta adresi yazın (ör. elif@ornek.com).', 'warn', 3000); return; }
      if (!f.people.includes(m)) f.people.push(m);
      render();
      emit('cloud-person', { email: m });
      return;
    }
    if (b.dataset.apply) {
      const who = body.querySelector('input[name="who"]:checked').value;
      if (who === 'people' && !f.people.length) { desk.toast('Kişi ekleyin', '“Yalnızca eklediğim kişiler” için önce kişinin e-posta adresini ekleyin.', ic('users'), 4000); return; }
      f.share = who;
      render();
      emit('cloud-share', { name: f.name, who, link: linkOf(f), people: [...f.people] });
      return;
    }
    if (b.dataset.unshare) { f.share = null; render(); emit('cloud-unshare', { name: f.name }); return; }
    if (b.dataset.copy) {
      const u = $('.bd-url');
      u.select();
      desk.sheetClip = null;
      try { await navigator.clipboard.writeText(linkOf(f)); } catch { if (!desk.sheetClip && u.isConnected) document.execCommand('copy'); }
      desk.textClip = linkOf(f);
      desk.toast('Bağlantı kopyalandı', `${esc(linkOf(f))}<br>E-postaya ya da mesaja <b>Ctrl + V</b> ile yapıştırabilirsiniz.`, ico('copy'), 5000);
      emit('cloud-copy', { link: linkOf(f) });
      return;
    }
    if (b.dataset.mail) {
      const w = desk.open('mail');
      w?.api?.compose?.({ subject: f.name, text: `\n\nDosyayı buradan açabilirsin:\n${linkOf(f)}\n` });
      emit('cloud-mail', { link: linkOf(f) });
    }
  });
  render();
  return { onArgs: (a) => { if (a.page) { page = a.page; render(); } } };
}

// Paylaşım bağlantısının ve Google Drive ana sayfasının açıldığı web arayüzü
const gdSvg = (d, sz = 16) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const GD_PLUS = `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
  <path d="M12 4v8h8" fill="none" stroke="#ea4335" stroke-width="3" stroke-linecap="round"/>
  <path d="M12 12v8" fill="none" stroke="#34a853" stroke-width="3" stroke-linecap="round"/>
  <path d="M4 12h8" fill="none" stroke="#fbbc04" stroke-width="3" stroke-linecap="round"/>
  <path d="M12 12h8" fill="none" stroke="#4285f4" stroke-width="3" stroke-linecap="round"/>
  <path d="M12 4v8" fill="none" stroke="#ea4335" stroke-width="3" stroke-linecap="round"/>
</svg>`;
export const BULUT_SITE = {
  'drive.google.com': {
    name: 'Google Drive', secure: true,
    render(path, q, ctx) {
      const data = cloud(ctx.desk);
      const user = ctx.desk.settings?.user || 'Öğrenci';
      const head = `<header class="gd-head">
        <a class="gd-brand" data-href="drive.google.com">${APP_ICONS.bulut}<span>Google Drive</span></a>
        <div class="gd-search">
          <span class="gd-sic-l">${gdSvg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', 17)}</span>
          <span class="gd-splaceholder">Drive’da arayın</span>
          <span class="gd-sic-r" title="Arama filtreleri">${gdSvg('<path d="M4 6h16M7 12h10M10 18h4"/>', 16)}</span>
        </div>
        <div class="gd-hicons" aria-hidden="true">
          <span>${gdSvg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.5-2.5 2-2.5 3.5M12 16.5h.01"/>', 18)}</span>
          <span>${gdSvg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01A1.65 1.65 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>', 18)}</span>
          <span>${gdSvg('<circle cx="5" cy="5" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="5" r="1.4" fill="currentColor" stroke="none"/><circle cx="19" cy="5" r="1.4" fill="currentColor" stroke="none"/><circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="5" cy="19" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="19" r="1.4" fill="currentColor" stroke="none"/><circle cx="19" cy="19" r="1.4" fill="currentColor" stroke="none"/>', 18)}</span>
        </div>
        <div class="gd-user"><span>${esc(user[0] || 'Ö')}</span></div>
      </header>`;
      const wrap = (t, h) => ({ title: t, html: `<div class="wp bdw gd">${head}${h}</div>` });
      if (path === '/' || path === '') {
        const files = (data.files || []).filter((x) => !x.trash);
        const usedKb = Math.max(12, Math.round(files.reduce((s, x) => s + (x.size || 24000), 0) / 1024));
        const rows = files.length
          ? files.map((x) => `<div class="gd-row">
              <span class="gd-ic">${fileIcon(x.name)}</span>
              <span class="gd-name">${x.share ? `<a data-href="drive.google.com/s/${x.key}">${esc(x.name)}</a>` : esc(x.name)}</span>
              <span class="gd-own"><i class="gd-oav">${esc(user[0] || 'Ö')}</i>${esc(user)}</span>
              <span class="gd-sz">${fmtSize(x.size)}</span>
              <span class="gd-sh">${x.share ? `<em class="gd-sh-pill shared">${gdSvg('<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>', 13)} Paylaşıldı</em>` : `<em class="gd-sh-pill">${gdSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', 12)} Yalnızca siz</em>`}</span>
            </div>`).join('')
          : `<div class="gd-empty"><div class="gd-emp-ic">${gdSvg('<path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9z"/>', 42)}</div><b>Drive’ınız boş</b><p>Masaüstündeki Bulut Depo uygulamasından dosya yükleyip bağlantı paylaşabilirsiniz.</p></div>`;
        return wrap('Drive’ım - Google Drive', `<div class="gd-layout">
          <aside class="gd-side">
            <div class="gd-new">${GD_PLUS}<span>Yeni</span></div>
            <nav>
              <span class="on">${gdSvg('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>', 17)}<em>Drive’ım</em></span>
              <span>${gdSvg('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>', 17)}<em>Benimle paylaşılanlar</em></span>
              <span>${gdSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 17)}<em>Son kullanılanlar</em></span>
              <span>${gdSvg('<polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/>', 17)}<em>Yıldızlı</em></span>
              <span>${gdSvg('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>', 17)}<em>Çöp kutusu</em></span>
            </nav>
            <div class="gd-quota"><small class="gd-qhead">${gdSvg('<path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9z"/>', 15)} Depolama alanı</small><div class="gd-bar"><i style="width:14%"></i></div><small>15 GB’ın ${usedKb} KB’ı kullanılıyor</small></div>
          </aside>
          <section class="gd-main">
            <div class="gd-toolbar">
              <h1>Drive’ım ${gdSvg('<path d="m6 9 6 6 6-6"/>', 16)}</h1>
              <div class="gd-tbar-r">
                <span class="gd-cnt">${files.length} öğe</span>
                <div class="gd-view" aria-hidden="true">
                  <span class="on">${gdSvg('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', 15)}</span>
                  <span>${gdSvg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>', 15)}</span>
                </div>
                <span class="gd-info" aria-hidden="true">${gdSvg('<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>', 16)}</span>
              </div>
            </div>
            <div class="gd-table">
              <div class="gd-row gd-th"><span></span><span class="gd-sort">Ad ${gdSvg('<path d="M12 5v14M7 10l5-5 5 5"/>', 13)}</span><span>Sahibi</span><span>Dosya boyutu</span><span>Paylaşım</span></div>
              ${rows}
            </div>
          </section>
        </div>`);
      }
      const key = path.match(/^\/s\/(\w+)/)?.[1];
      const f = key && data.files.find((x) => x.key === key);
      if (!f || f.trash || !f.share) {
        return wrap('Dosya bulunamadı - Google Drive', `<div class="gd-err"><h1>Bu bağlantı çalışmıyor</h1><p>Dosya silinmiş ya da paylaşımı kapatılmış olabilir.</p><p><a class="ed-btn small" data-href="drive.google.com">Drive’ıma dön</a></p></div>`);
      }
      return wrap(f.name + ' - Google Drive', `<div class="gd-sharebar">
          <div class="gd-sinfo"><span class="gd-sic">${fileIcon(f.name)}</span><div><b>${esc(f.name)}</b><small>${fmtSize(f.size)} · Paylaşan: ${esc(user)}</small></div></div>
          <button type="button" class="ed-btn" data-act="dl">${ic('download')} İndir</button>
        </div>
        <div class="bdw-file gd-preview">
          ${isImage(f.name) || f.content?.video ? `<img src="${pictureURL(f.content)}" alt="">` : `<div class="bdw-ic">${fileIcon(f.name)}</div>`}
          <h1>${esc(f.name)}</h1>
          <p>${fmtSize(f.size)} · Paylaşan: ${esc(user)}</p>
          ${f.share === 'people' ? `<p class="ed-note">${MONO.lock} Bu dosyayı yalnızca ${f.people.map(esc).join(', ')} açabilir. Siz dosyanın sahibi olduğunuz için görüyorsunuz; bağlantı başkasının eline geçse bile o açamaz.</p>` : `<p class="ed-note">${SYS_ICONS.globe} Bu bağlantıyı bilen herkes dosyayı açabilir.</p>`}
          <button type="button" class="ed-btn" data-act="dl">${ic('download')} İndir</button>
        </div>`);
    },
    act(a, v, ctx) {
      const key = ctx.loc.path.match(/^\/s\/(\w+)/)?.[1];
      const f = cloud(ctx.desk).files.find((x) => x.key === key);
      if (a === 'dl' && f) { ctx.download(f.name, structuredClone(f.content)); ctx.emit('cloud-link-download', { name: f.name }); }
    },
  },
};
