// Mesajlaş Web: telefondaki mesajlaşma uygulamasını (WhatsApp gibi) bilgisayarda kullanmak. Uydurma site.
// Karekodu telefonla okutmak, sohbet, belge ve fotoğraf göndermek, gelen fotoğrafı indirmek, oturumu kapatmak, sahte mesaj bağlantısı.
import { esc, pictureURL, isImage } from './util.js';
import { fmtSize } from './explorer.js';
import { YONETICI } from './siteler-banka.js';

const page = (title, html, cls = '') => ({ title, html: `<div class="wp ${cls}">${html}</div>` });
export const WA_HOST = 'web.mesajlas.com';

const IC = {
  logo: '<svg class="wa-logo-svg" viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M18 3C9.72 3 3 9.4 3 17.3c0 2.7.78 5.23 2.15 7.4L3 33l8.66-2.05A15.4 15.4 0 0 0 18 31.6c8.28 0 15-6.4 15-14.3S26.28 3 18 3z" fill="#fff"/><path d="M14.1 11.4c-.3-.65-.62-.66-.9-.67h-.77c-.27 0-.7.1-1.06.5-.36.4-1.38 1.35-1.38 3.28 0 1.94 1.41 3.81 1.6 4.07.2.26 2.72 4.35 6.72 5.93 3.33 1.31 4 1.05 4.72.98.72-.06 2.33-.95 2.66-1.87.33-.92.33-1.7.23-1.87-.1-.16-.36-.26-.76-.46-.4-.2-2.33-1.15-2.69-1.28-.36-.13-.62-.2-.89.2-.26.4-1.02 1.28-1.25 1.54-.23.26-.46.3-.86.1-.4-.2-1.67-.62-3.19-1.97-1.18-1.05-1.97-2.35-2.2-2.75-.23-.4-.02-.61.18-.81.18-.18.4-.46.6-.7.2-.23.26-.4.4-.66.13-.26.06-.49-.04-.69-.1-.2-.86-2.14-1.22-2.92z" fill="#00a884"/></svg>',
  qrBadge: '<svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M14 2C7.37 2 2 7.12 2 13.44c0 2.16.63 4.18 1.72 5.92L2 26l6.93-1.64A12.3 12.3 0 0 0 14 24.88c6.63 0 12-5.12 12-11.44S20.63 2 14 2z" fill="#00a884" stroke="#fff" stroke-width="2"/><path d="M10.5 9.8c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.8 2.9 4.5 3.9 2.2.9 2.7.7 3.1.6.5 0 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2-.1-.1-.2-.2-.5-.3-.3-.1-1.5-.8-1.8-.8-.2-.1-.4-.1-.6.1-.2.3-.7.8-.8 1-.2.2-.3.2-.6.1-.3-.1-1.1-.4-2.1-1.3-.8-.7-1.3-1.6-1.5-1.8-.1-.3 0-.4.1-.5.1-.1.3-.3.4-.5.1-.2.2-.3.3-.4.1-.2 0-.3 0-.5s-.6-1.4-.8-1.9z" fill="#fff"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  attach: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>',
  dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>',
  logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M12 18h.01"/></svg>',
  cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
  warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/></svg>',
  tick2: '<svg class="wa-ticks" viewBox="0 0 18 11" fill="none" aria-hidden="true"><path d="M1 5.5l3.2 3.2L10.5 2M6.2 5.5l3.2 3.2L16 2" stroke="#53bdeb" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  group: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c.5-3 2.8-4.8 6-4.8s5.5 1.8 6 4.8"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.3c2.3.2 4.2 1.8 4.8 4.7"/></svg>',
  note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg>',
  pdf: '<svg viewBox="0 0 36 42" fill="none" aria-hidden="true"><path d="M4 2h19l11 11v25a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#dc2626"/><path d="M23 2v9a2 2 0 0 0 2 2h9L23 2z" fill="#fca5a5"/><text x="18" y="30" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif" font-weight="800" font-size="10">PDF</text></svg>',
  doc: '<svg viewBox="0 0 36 42" fill="none" aria-hidden="true"><path d="M4 2h19l11 11v25a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#2563eb"/><path d="M23 2v9a2 2 0 0 0 2 2h9L23 2z" fill="#93c5fd"/><path d="M9 22h18M9 28h18M9 34h12" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
};

const CONTACTS = [
  { id: 'elif', name: 'Elif (torunum)', av: 'E', bg: '#fce7f3', fg: '#be185d', last: 'Fotoğraflar geldi mi?' },
  { id: 'ahmet', name: 'Ahmet (oğlum)', av: 'A', bg: '#dbeafe', fg: '#1d4ed8', last: 'Bankada lazım olacak belge' },
  { id: 'komsu', name: 'Mahalle Komşuları', av: 'group', bg: '#dcfce7', fg: '#15803d', last: 'Cumartesi toplantı' },
  { id: 'yonetici', name: 'Hasan Bey (apt. yöneticisi)', av: 'HB', bg: '#fef3c7', fg: '#b45309', last: 'Ekim aidatı' },
  { id: 'kendime', name: 'Kendime mesaj (siz)', av: 'note', bg: '#e0e7ff', fg: '#4338ca', last: 'tarama.pdf' },
  { id: 'bilinmeyen', name: '+90 555 010 99 88', av: '?', bg: '#f1f5f9', fg: '#475569', last: 'Hesabınız kapatılacak' },
];
const avHtml = (c, cls = '') => `<span class="wa-av ${cls}" style="--wa-av-bg:${c.bg};--wa-av-fg:${c.fg}">${c.av === 'group' ? IC.group : c.av === 'note' ? IC.note : esc(c.av)}</span>`;

const TARAMA_KIMLIK = '<p class="pdf-org">T.C. KİMLİK KARTI (ÖRNEK)</p><h3>Ön yüz</h3><p>Adı Soyadı: <b>Ahmet Yılmaz</b></p><p>T.C. Kimlik No: 000 000 000 00 (örnek)</p><p>Doğum tarihi: 01.01.1960</p><p class="pdf-small">Bu bir alıştırma belgesidir; gerçek kimlik değildir.</p>';
const seed = () => ({
  elif: [{ f: 'o', t: 'Dedeciğim, bayramda çektiğimiz fotoğrafları gönderiyorum. Geldi mi?', time: '10:02' }, { f: 'o', kind: 'photo', name: 'bayram sofrası.jpg', content: { emoji: '🍽', bg: ['#ffe082', '#ffab91'] }, time: '10:03' }],
  ahmet: [{ f: 'o', t: 'Baba, bankada işim var. İkametgâh belgeni (PDF) buradan gönderir misin? Masaüstünde duruyor olmalı.', time: '09:15' }],
  komsu: [{ f: 'o', who: 'Fatma Hanım', t: 'Cumartesi 14.00\'te bahçede toplantı var, herkes gelsin 🙂', time: 'Dün' }, { f: 'o', who: 'Mehmet Bey', t: 'Ben de geleceğim.', time: 'Dün' }],
  yonetici: [{ f: 'o', t: `Merhaba komşum, Ekim ayı aidatı ${YONETICI.aidat} ₺. Apartman hesabı benim adıma: ${YONETICI.ad}`, time: '09:30' }, { f: 'o', t: `IBAN: ${YONETICI.iban}`, time: '09:30' }, { f: 'o', t: 'Açıklamaya daire numaranızı yazın lütfen. Ödeyince dekontu buraya atarsanız sevinirim 🙏', time: '09:31' }],
  kendime: [{ f: 'm', t: 'Telefonumdaki taramayı kendime yolladım.', time: '09:40' }, { f: 'm', kind: 'doc', dl: true, name: 'tarama.pdf', size: '412 KB', time: '09:41', content: { pages: [TARAMA_KIMLIK] } }],
  bilinmeyen: [{ f: 'o', t: '⚠ Mesajlaş hesabınız 24 saat içinde kapatılacaktır! Kapanmaması için hemen doğrulayın:', time: '08:40' }, { f: 'o', kind: 'link', t: 'mesajlas-dogrulama.xyz/hesabi-koru', time: '08:40' }],
});
const REPLY = {
  elif: (m) => (m.kind === 'photo' ? 'Çok güzel olmuş dedeciğim! 😍' : m.kind === 'doc' ? 'Teşekkürler dede, aldım.' : 'Tamam dedeciğim 💙'),
  ahmet: (m) => (m.kind === 'doc' && /ikametg|fatura|elektrik/i.test(m.name) ? 'Teşekkürler baba, belgeyi aldım 👍 Bu iş tamam.' : m.kind === 'doc' ? 'Bu başka bir dosya galiba baba, ikametgâh belgesini gönderir misin?' : 'Tamam baba.'),
  komsu: () => 'Teşekkürler! 👍',
  yonetici: (m) => (m.kind === 'doc' && /dekont/i.test(m.name) ? 'Dekont geldi, aidatınız ulaştı. Teşekkür ederim 🙏' : m.kind === 'doc' ? 'Bu dekont değil galiba; bankadan indirdiğiniz dekontu gönderir misiniz?' : 'Tamamdır 👍'),
  kendime: () => '',
  bilinmeyen: () => '',
};
const qrSvg = () => {
  const N = 25, cells = [];
  const fnd = (x, y) => [[0, 0], [N - 7, 0], [0, N - 7]].some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let on;
    if (fnd(x, y)) {
      const [a, b] = [[0, 0], [N - 7, 0], [0, N - 7]].find(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7);
      const dx = x - a, dy = y - b;
      on = dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4);
    } else on = ((x * 7 + y * 13 + x * y * 3) % 5) < 2;
    if (on) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`);
  }
  return `<svg viewBox="-1 -1 ${N + 2} ${N + 2}" class="wa-qrsvg" role="img" aria-label="Karekod (QR)"><rect x="-1" y="-1" width="${N + 2}" height="${N + 2}" fill="#fff"/>${cells.join('')}</svg>`;
};

const WA = {
  name: 'Mesajlaş Web', secure: true,
  render(path, q, ctx) {
    const st = ctx.state;
    st.msgs ||= seed();
    st.chat ??= 0;
    if (!st.linked) {
      return page('Mesajlaş Web', `<div class="wa-qr">
        <div class="wa-band"><div class="wa-band-in">${IC.logo}<span>MESAJLAŞ WEB</span></div></div>
        <div class="wa-qr-card">
          <div class="wa-left">
            <h1>Telefonunuzdaki mesajları bilgisayarda kullanın</h1>
            <ol class="wa-steps">
              <li><span class="wa-sno">1</span><span>Telefonunuzda <b>Mesajlaş</b> uygulamasını açın.</span></li>
              <li><span class="wa-sno">2</span><span>Sağ üstteki <span class="wa-kic">${IC.more}</span> işaretine, sonra <b>Bağlı cihazlar</b> → <b>Cihaz bağla</b>'ya dokunun.</span></li>
              <li><span class="wa-sno">3</span><span>Telefonunuzu bu ekrandaki <b>karekoda</b> (QR kodu) doğrultun.</span></li>
            </ol>
            <p class="wa-warn">${IC.warn}<span>Yalnızca <b>kendi</b> bilgisayarınızda açın. Ortak bilgisayarda işiniz bitince mutlaka <b>oturumu kapatın</b>.</span></p>
          </div>
          <div class="wa-right">
            <div class="wa-code">
              <div class="wa-qrbox">${qrSvg()}<span class="wa-qrmid">${IC.qrBadge}</span></div>
              <small>Karekod birkaç dakikada bir yenilenir</small>
            </div>
            <div class="wa-phone">
              <span class="wa-ph-ic">${IC.phone}</span>
              <button type="button" class="wa-scan-btn" data-act="scan">${IC.cam}<span>Telefonla karekodu okut</span></button>
              <small>Alıştırma: gerçek telefonunuz yerine bu düğme karekodu okutur.</small>
            </div>
          </div>
        </div>
        <p class="wa-qr-foot">${IC.lock}<span>Kişisel mesajlarınız uçtan uca şifrelidir (eğitim benzetimi)</span></p>
      </div>`, 'wa');
    }
    const cur = CONTACTS[st.chat], msgs = st.msgs[cur.id];
    const qq = (st.q || '').toLocaleLowerCase('tr').trim();
    const list = CONTACTS.map((c, i) => [c, i]).filter(([c]) => !qq || c.name.toLocaleLowerCase('tr').includes(qq) || (c.last || '').toLocaleLowerCase('tr').includes(qq));
    const bubble = (m, i) => {
      const me = m.f === 'm';
      const body = m.kind === 'photo' ? `<div class="wa-photo"><img src="${pictureURL(m.content)}" alt="${esc(m.name)}"><div class="wa-photo-foot"><small>${esc(m.name)}</small>${me ? '' : `<button type="button" class="wa-dl" data-act="dl" data-i="${i}">${IC.dl}<span>İndir</span></button>`}</div></div>`
        : m.kind === 'doc' ? `<div class="wa-doc"><span class="wa-doc-ic">${/\.pdf$/i.test(m.name) ? IC.pdf : IC.doc}</span><div class="wa-doc-info"><b>${esc(m.name)}</b><small>${esc(m.size || '')}</small></div>${m.dl ? `<button type="button" class="wa-dl wa-dl-ic" data-act="dl" data-i="${i}" title="İndir">${IC.dl}<span>İndir</span></button>` : ''}</div>`
        : m.kind === 'link' ? `<a class="wa-link" data-act="scamlink">${IC.link}<span>${esc(m.t)}</span></a>` : `<span class="wa-text">${esc(m.t)}</span>`;
      return `<div class="wa-msg ${me ? 'me' : 'them'}">${m.who ? `<b class="wa-who">${esc(m.who)}</b>` : ''}${body}<span class="wa-time">${esc(m.time)}${me ? IC.tick2 : ''}</span></div>`;
    };
    return page('Mesajlaş Web', `<div class="wa-app">
      <aside class="wa-list">
        <div class="wa-me">
          <div class="wa-me-l"><span class="wa-av me">B</span><span>Mesajlaş</span></div>
          <span class="wa-mwrap">
            <button type="button" class="wa-menu" data-act="menu" title="Menü" aria-label="Menü">${IC.more}</button>
            ${st.menu ? `<div class="wa-dd"><button type="button" data-act="logout">${IC.logout}<span>Oturumu kapat</span></button></div>` : ''}
          </span>
        </div>
        <form class="wa-sform" data-act="wasearch">
          <div class="wa-spill">
            <button type="submit" title="Ara" aria-label="Ara">${IC.search}</button>
            <input name="q" value="${esc(st.q || '')}" placeholder="Sohbetlerde ara" autocomplete="off" aria-label="Sohbetlerde ara">
          </div>
        </form>
        <div class="wa-ctlist">
          ${list.map(([c, i]) => `<button type="button" class="wa-ct${i === st.chat ? ' on' : ''}" data-act="chat" data-i="${i}">${avHtml(c)}<div class="wa-ct-txt"><b>${esc(c.name)}</b><small>${esc(c.last)}</small></div></button>`).join('') || `<p class="wa-noct">“${esc(st.q)}” ile eşleşen sohbet yok.</p>`}
        </div>
      </aside>
      <section class="wa-chat">
        <header>
          ${avHtml(cur)}
          <div class="wa-ch-txt"><b>${esc(cur.name)}</b><small class="${cur.id === 'bilinmeyen' ? 'unk' : 'on'}">${cur.id === 'bilinmeyen' ? 'kayıtlı değil' : 'çevrimiçi'}</small></div>
        </header>
        <div class="wa-msgs">${msgs.map(bubble).join('')}</div>
        <form class="wa-comp" data-act="send">
          <button type="button" class="wa-att" data-act="attach" title="Belge ya da fotoğraf ekle" aria-label="Belge ya da fotoğraf ekle">${IC.attach}</button>
          <input name="msg" placeholder="Bir mesaj yazın" autocomplete="off">
          <button class="wa-send" title="Gönder" aria-label="Gönder">${IC.send}</button>
        </form>
      </section>
    </div>`, 'wa');
  },
  mount(el) { const m = el.querySelector('.wa-msgs'); if (m) m.scrollTop = m.scrollHeight; return 0; },
  async act(a, v, ctx, el) {
    const st = ctx.state;
    const cur = () => CONTACTS[st.chat];
    const clock = () => ctx.desk.now().toTimeString().slice(0, 5);
    const reply = (m) => {
      const who = cur().id, whoName = cur().name, text = REPLY[who](m);
      if (!text) return;
      setTimeout(() => { if (!st.linked) return; st.msgs[who].push({ f: 'o', t: text, time: clock() }); ctx.refresh(); ctx.emit('wa-reply', { from: whoName }); }, 1600);
    };
    if (a === 'scan') { st.linked = true; ctx.desk.toast('Telefon bağlandı', 'Mesajlaş Web artık telefonunuzla eşleşti.', '✅'); ctx.emit('wa-scan'); ctx.refresh(); return; }
    if (a === 'menu') { st.menu = !st.menu; ctx.refresh(); return; }
    if (a === 'logout') { st.linked = false; st.menu = false; ctx.emit('wa-logout'); ctx.desk.toast('Oturum kapatıldı', 'Bu bilgisayardan çıkış yaptınız; mesajlarınıza kimse bakamaz.', '🔒'); ctx.refresh(); return; }
    if (a === 'chat') { st.chat = +el.dataset.i; st.menu = false; ctx.emit('wa-chat', { name: cur().name }); ctx.refresh(); return; }
    if (a === 'wasearch') { st.q = v.q || ''; ctx.refresh(); return; }
    if (a === 'send') {
      if (!v.msg) return;
      const m = { f: 'm', t: v.msg, time: clock() };
      st.msgs[cur().id].push(m);
      ctx.emit('wa-send', { text: v.msg, to: cur().name, toId: cur().id });
      ctx.refresh();
      reply(m);
      return;
    }
    if (a === 'attach') {
      const r = await ctx.desk.dialogs.file({ mode: 'open', fs: ctx.desk.fs.dialogApi(), folder: 'desktop', ext: '', typeLabel: 'Bütün dosyalar (*.*)', accept: /./ });
      if (!r) return;
      const n = ctx.desk.fs.find(r.folder, r.name);
      const img = isImage(r.name);
      const m = img ? { f: 'm', kind: 'photo', name: r.name, content: n?.content, time: clock() } : { f: 'm', kind: 'doc', name: r.name, size: fmtSize(ctx.desk.fs.sizeOf(n || { name: r.name, content: '', type: 'file' })), time: clock() };
      st.msgs[cur().id].push(m);
      ctx.emit('wa-send-doc', { name: r.name, to: cur().name, toId: cur().id, image: img });
      ctx.refresh();
      reply(m);
      return;
    }
    if (a === 'dl') {
      const m = st.msgs[cur().id][+el.dataset.i];
      ctx.download(m.name, m.content);
      ctx.emit('wa-download', { name: m.name, kind: m.kind });
      return;
    }
    if (a === 'scamlink') {
      ctx.emit('wa-scam-click');
      ctx.desk.dialogs.ask({ title: 'Dikkat!', icon: '⚠', text: 'Bu bağlantı Mesajlaş\'a değil, <b>mesajlas-dogrulama.xyz</b> adlı yabancı bir siteye gidiyor. Gerçek uygulama hesabınızı bağlantıyla “doğrulamanızı” asla istemez. Tanımadığınız numaradan gelen böyle bağlantılara tıklamayın.', buttons: [['ok', 'Anladım', true]] });
    }
  },
};

export const MESAJ_SITES = { [WA_HOST]: WA };
