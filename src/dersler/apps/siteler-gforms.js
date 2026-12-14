// Google Formlar (alıştırma sürümü): gerçek Google Formlar arayüzüne benzeyen form oluşturma, önizleme, yanıt grafiği ve paylaşım.
import { esc } from './util.js';

export const GFORMS_HOST = 'forms.google.com';

const Q_TYPES = [
  ['short', '≡ Kısa yanıt'],
  ['radio', '◉ Çoktan seçmeli'],
  ['check', '☑ Onay kutuları'],
];

function defaultState() {
  return {
    tab: 'sorular',
    preview: false,
    sendOpen: false,
    shortUrl: false,
    copied: false,
    accepting: true,
    access: 'anyone',
    title: 'Başlıksız form',
    desc: 'Form açıklaması',
    questions: [
      { id: 1, text: 'Adınız Soyadınız', type: 'short', required: true, options: ['Seçenek 1'] },
    ],
    nextId: 2,
    activeId: 1,
    responses: [
      { who: 'Ayşe Demir', seat: 'Sabah (10.00)' },
      { who: 'Mehmet Kaya', seat: 'Öğle (14.00)' },
      { who: 'Zeynep Arslan', seat: 'Sabah (10.00)' },
    ],
    previewVals: {},
    previewErr: '',
    previewSent: false,
    toast: '',
  };
}

function renderQuestionCard(q, active, total) {
  let body = '';
  if (q.type === 'short') {
    body = '<div class="gf-short-line">Kısa yanıt metni</div>';
  } else {
    const sym = q.type === 'radio' ? '◯' : '☐';
    body = `<div class="gf-opts">
      ${q.options.map((opt, idx) => `
        <div class="gf-opt-row">
          <span class="gf-sym">${sym}</span>
          <input class="gf-opt-inp" data-qopt="${q.id}:${idx}" value="${esc(opt)}" maxlength="60" autocomplete="off">
          ${q.options.length > 1 ? `<button type="button" class="gf-x" data-act="del-opt" data-qid="${q.id}" data-i="${idx}" aria-label="Seçeneği sil">✕</button>` : ''}
        </div>`).join('')}
      <button type="button" class="gf-add-opt" data-act="add-opt" data-qid="${q.id}"><span class="gf-sym">${sym}</span> Seçenek ekle</button>
    </div>`;
  }

  return `<div class="gf-card gf-qcard ${active ? 'active' : ''}" data-act="focus-q" data-qid="${q.id}">
    <div class="gf-qhead">
      <input class="gf-qinp" data-qtext="${q.id}" value="${esc(q.text)}" placeholder="Soru" maxlength="100" autocomplete="off">
      <select class="gf-qtype" data-qtype="${q.id}" aria-label="Soru türü">
        ${Q_TYPES.map(([val, lbl]) => `<option value="${val}" ${q.type === val ? 'selected' : ''}>${lbl}</option>`).join('')}
      </select>
    </div>
    ${body}
    <div class="gf-qfoot">
      ${total > 1 ? `<button type="button" class="gf-ibtn" data-act="del-q" data-qid="${q.id}" title="Soruyu sil">🗑 Sil</button>` : '<span></span>'}
      <label class="gf-req">
        <span>Zorunlu</span>
        <button type="button" role="switch" aria-checked="${q.required ? 'true' : 'false'}" class="gf-sw ${q.required ? 'on' : ''}" data-act="toggle-req" data-qid="${q.id}"><i></i></button>
      </label>
    </div>
  </div>`;
}

function renderPreview(st) {
  if (!st.accepting) {
    return `<div class="gf-wrap">
      <div class="gf-card gf-head-card">
        <h1>${esc(st.title)}</h1>
        <p class="gf-closed-msg"><b>${esc(st.title)}</b> formu artık yanıt kabul etmiyor.</p>
        <button type="button" class="gf-btn-purple" data-act="toggle-preview">← Düzenlemeye dön</button>
      </div>
    </div>`;
  }
  if (st.previewSent) {
    return `<div class="gf-wrap">
      <div class="gf-card gf-head-card">
        <h1>${esc(st.title)}</h1>
        <p class="gf-ok-msg">✓ Yanıtınız kaydedildi. Katılımınız için teşekkür ederiz.</p>
        <div class="gf-pacts">
          <button type="button" class="gf-link" data-act="preview-again">Başka bir yanıt gönder</button>
          <button type="button" class="gf-btn-purple" data-act="toggle-preview">Düzenlemeye dön</button>
        </div>
      </div>
    </div>`;
  }
  return `<div class="gf-wrap">
    <div class="gf-pbar">
      <span>👁 Katılımcı önizlemesi — formu doldurup deneyebilirsiniz</span>
      <button type="button" class="gf-btn-ghost" data-act="toggle-preview">← Düzenlemeye dön</button>
    </div>
    <form class="gf-pform" data-act="submit-preview" novalidate>
      <div class="gf-card gf-head-card">
        <h1>${esc(st.title)}</h1>
        <p>${esc(st.desc)}</p>
        <small class="gf-req-note">* Zorunlu soruyu gösterir</small>
      </div>
      ${st.questions.map((q) => {
        const val = st.previewVals[q.id] || '';
        let field = '';
        if (q.type === 'short') {
          field = `<input class="gf-pinp" name="q_${q.id}" value="${esc(val)}" placeholder="Yanıtınız" autocomplete="off">`;
        } else if (q.type === 'radio') {
          field = `<div class="gf-pchoices">${q.options.map((opt) => `
            <label class="gf-pchoice"><input type="radio" name="q_${q.id}" value="${esc(opt)}" ${val === opt ? 'checked' : ''}><span>${esc(opt)}</span></label>`).join('')}</div>`;
        } else {
          const picked = Array.isArray(val) ? val : [];
          field = `<div class="gf-pchoices">${q.options.map((opt) => `
            <label class="gf-pchoice"><input type="checkbox" name="q_${q.id}" value="${esc(opt)}" ${picked.includes(opt) ? 'checked' : ''}><span>${esc(opt)}</span></label>`).join('')}</div>`;
        }
        return `<div class="gf-card">
          <div class="gf-pqtitle">${esc(q.text)}${q.required ? ' <span class="gf-star">*</span>' : ''}</div>
          ${field}
        </div>`;
      }).join('')}
      ${st.previewErr ? `<div class="gf-perr" role="alert">⚠ ${esc(st.previewErr)}</div>` : ''}
      <div class="gf-pacts">
        <button type="submit" class="gf-btn-purple">Gönder</button>
      </div>
    </form>
  </div>`;
}

function renderResponses(st) {
  const counts = {};
  for (const r of st.responses) {
    const k = r.seat || 'Diğer';
    counts[k] = (counts[k] || 0) + 1;
  }
  const total = st.responses.length || 1;
  const bars = Object.entries(counts).map(([label, n]) => {
    const pct = Math.round((n / total) * 100);
    return `<div class="gf-bar-row">
      <div class="gf-bar-lbl"><span>${esc(label)}</span><b>${n} kişi (%${pct})</b></div>
      <div class="gf-bar-track"><div class="gf-bar-fill" style="width:${pct}%"></div></div>
    </div>`;
  }).join('');

  return `<div class="gf-wrap">
    <div class="gf-card gf-rhead">
      <div class="gf-rtop">
        <h2>${st.responses.length} yanıt</h2>
        <div class="gf-rtools">
          <button type="button" class="gf-btn-green" data-act="export-csv">📗 Yanıtları tabloya aktar (.csv)</button>
        </div>
      </div>
      <div class="gf-rbar">
        <span>${st.accepting ? 'Yanıt kabul ediliyor' : 'Yanıt kabul edilmiyor (Form kapalı)'}</span>
        <button type="button" role="switch" aria-checked="${st.accepting ? 'true' : 'false'}" class="gf-sw ${st.accepting ? 'on' : ''}" data-act="toggle-accept"><i></i></button>
      </div>
    </div>
    <div class="gf-card">
      <h3>Oturum / tercih dağılımı</h3>
      ${bars}
    </div>
    <div class="gf-card">
      <h3>Katılımcı listesi</h3>
      <table class="gf-rtbl">
        <thead><tr><th>#</th><th>Katılımcı</th><th>Tercih</th></tr></thead>
        <tbody>${st.responses.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.who)}</td><td>${esc(r.seat)}</td></tr>`).join('')}</tbody>
      </table>
    </div>
  </div>`;
}

function renderSettings(st) {
  return `<div class="gf-wrap">
    <div class="gf-card">
      <h2>Form ve paylaşım ayarları</h2>
      <div class="gf-set-row">
        <div><b>Kimler bu formu doldurabilir?</b><small>“Yalnızca davetliler” seçiliyse linki alanlar erişim izni hatası görür.</small></div>
        <select class="gf-qtype" data-live="access">
          <option value="restricted" ${st.access === 'restricted' ? 'selected' : ''}>Yalnızca davetliler</option>
          <option value="anyone" ${st.access === 'anyone' ? 'selected' : ''}>Bağlantıya sahip herkes</option>
        </select>
      </div>
      <div class="gf-set-row">
        <div><b>Yeni yanıt alımı</b><small>Kontenjan dolduğunda kapatabilirsiniz; mevcut yanıtlar silinmez.</small></div>
        <button type="button" role="switch" aria-checked="${st.accepting ? 'true' : 'false'}" class="gf-sw ${st.accepting ? 'on' : ''}" data-act="toggle-accept"><i></i></button>
      </div>
    </div>
  </div>`;
}

function renderSendModal(st) {
  if (!st.sendOpen) return '';
  const url = st.shortUrl ? 'https://forms.gle/kurs2026' : 'https://docs.google.com/forms/d/e/1FAIpQLScKurs2026Ornek/viewform';
  return `<div class="gf-modal-bg">
    <div class="gf-modal" role="dialog" aria-label="Formu gönder">
      <div class="gf-mhead"><b>Formu gönder</b><button type="button" data-act="toggle-send" aria-label="Kapat">✕</button></div>
      <div class="gf-mbody">
        <div class="gf-mlbl">🔗 Paylaşım bağlantısı</div>
        <input class="gf-url" readonly value="${url}">
        <label class="gf-chk"><input type="checkbox" data-act="toggle-short" ${st.shortUrl ? 'checked' : ''}> URL’yi kısalt</label>
        <p class="gf-mnote">Bu bağlantıyı WhatsApp veya e-posta ile paylaştığınızda herkes formu doldurabilir.</p>
      </div>
      <div class="gf-mfoot">
        <button type="button" class="gf-btn-ghost" data-act="toggle-send">Kapat</button>
        <button type="button" class="gf-btn-purple" data-act="copy-link">${st.copied ? '✓ Kopyalandı' : 'Bağlantıyı kopyala'}</button>
      </div>
    </div>
  </div>`;
}

const GFORMS = {
  name: 'Google Formlar',
  secure: true,
  render(path, q, ctx) {
    if (!ctx.state.inited) Object.assign(ctx.state, defaultState(), { inited: true });
    const st = ctx.state;
    let body = '';
    if (st.preview) {
      body = renderPreview(st);
    } else if (st.tab === 'yanitlar') {
      body = renderResponses(st);
    } else if (st.tab === 'ayarlar') {
      body = renderSettings(st);
    } else {
      body = `<div class="gf-wrap">
        <div class="gf-card gf-head-card">
          <input class="gf-title-inp" data-live="title" value="${esc(st.title)}" maxlength="70" autocomplete="off">
          <input class="gf-desc-inp" data-live="desc" value="${esc(st.desc)}" maxlength="120" autocomplete="off">
        </div>
        ${st.questions.map((item) => renderQuestionCard(item, item.id === st.activeId, st.questions.length)).join('')}
        <div class="gf-add-bar">
          <button type="button" class="gf-add-q" data-act="add-q">＋ Yeni soru ekle</button>
        </div>
      </div>`;
    }

    return {
      title: `${st.title} – Google Formlar`,
      html: `<div class="wp gf-app">
        <header class="gf-top">
          <div class="gf-top-row">
            <div class="gf-brand">
              <span class="gf-ico">📋</span>
              <span class="gf-bname">${esc(st.title)}</span>
            </div>
            <div class="gf-actions">
              <button type="button" class="gf-ibtn ${st.preview ? 'on' : ''}" data-act="toggle-preview" title="Önizleme">👁 Önizleme</button>
              <button type="button" class="gf-btn-purple" data-act="toggle-send">Gönder</button>
            </div>
          </div>
          ${!st.preview ? `<nav class="gf-tabs" aria-label="Form sekmeleri">
            <button type="button" class="gf-tab ${st.tab === 'sorular' ? 'on' : ''}" data-act="tab" data-id="sorular">Sorular</button>
            <button type="button" class="gf-tab ${st.tab === 'yanitlar' ? 'on' : ''}" data-act="tab" data-id="yanitlar">Yanıtlar <span class="gf-badge">${st.responses.length}</span></button>
            <button type="button" class="gf-tab ${st.tab === 'ayarlar' ? 'on' : ''}" data-act="tab" data-id="ayarlar">Ayarlar</button>
          </nav>` : ''}
        </header>
        ${st.toast ? `<div class="gf-toast" role="status">${esc(st.toast)}</div>` : ''}
        <main class="gf-main">${body}</main>
        ${renderSendModal(st)}
      </div>`,
    };
  },
  mount(el, ctx) {
    const st = ctx.state;
    el.querySelectorAll('[data-live]').forEach((inp) => {
      const evName = inp.tagName === 'SELECT' ? 'change' : 'input';
      inp.addEventListener(evName, () => {
        st[inp.dataset.live] = inp.value;
        if (inp.dataset.live === 'title') {
          const b = el.querySelector('.gf-bname');
          if (b) b.textContent = inp.value || 'Başlıksız form';
          ctx.emit('gforms-title', { title: st.title });
        } else if (inp.dataset.live === 'access') {
          ctx.emit('gforms-access', { access: st.access });
        }
      });
    });
    el.querySelectorAll('[data-qtext]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const q = st.questions.find((x) => x.id === Number(inp.dataset.qtext));
        if (q) {
          q.text = inp.value;
          ctx.emit('gforms-question', { id: q.id, text: q.text, type: q.type, required: q.required, options: q.options });
        }
      });
    });
    el.querySelectorAll('[data-qtype]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const q = st.questions.find((x) => x.id === Number(sel.dataset.qtype));
        if (q) {
          q.type = sel.value;
          if (q.type !== 'short' && q.options.length < 2) q.options = ['Sabah', 'Öğle'];
          ctx.emit('gforms-question', { id: q.id, text: q.text, type: q.type, required: q.required, options: q.options });
          ctx.refresh();
        }
      });
    });
    el.querySelectorAll('[data-qopt]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const [qid, idx] = inp.dataset.qopt.split(':').map(Number);
        const q = st.questions.find((x) => x.id === qid);
        if (q) {
          q.options[idx] = inp.value;
          ctx.emit('gforms-question', { id: q.id, text: q.text, type: q.type, required: q.required, options: q.options });
        }
      });
    });
    return 0;
  },
  act(action, values, ctx, el) {
    const st = ctx.state;
    st.toast = '';
    if (action === 'tab') {
      st.tab = el.dataset.id;
      st.preview = false;
      ctx.emit('gforms-tab', { tab: st.tab });
      ctx.refresh();
      return;
    }
    if (action === 'focus-q') {
      const qid = Number(el.dataset.qid);
      if (st.activeId !== qid) { st.activeId = qid; ctx.refresh(); }
      return;
    }
    if (action === 'add-q') {
      const nq = { id: st.nextId++, text: 'Yeni soru', type: 'radio', required: false, options: ['Seçenek 1', 'Seçenek 2'] };
      st.questions.push(nq);
      st.activeId = nq.id;
      ctx.emit('gforms-add-q', { count: st.questions.length, question: nq });
      ctx.refresh();
      return;
    }
    if (action === 'del-q') {
      const qid = Number(el.dataset.qid);
      st.questions = st.questions.filter((x) => x.id !== qid);
      if (st.activeId === qid && st.questions.length) st.activeId = st.questions[0].id;
      ctx.refresh();
      return;
    }
    if (action === 'add-opt') {
      const q = st.questions.find((x) => x.id === Number(el.dataset.qid));
      if (q) { q.options.push(`Seçenek ${q.options.length + 1}`); ctx.refresh(); }
      return;
    }
    if (action === 'del-opt') {
      const q = st.questions.find((x) => x.id === Number(el.dataset.qid));
      if (q && q.options.length > 1) { q.options.splice(Number(el.dataset.i), 1); ctx.refresh(); }
      return;
    }
    if (action === 'toggle-req') {
      const q = st.questions.find((x) => x.id === Number(el.dataset.qid));
      if (q) {
        q.required = !q.required;
        ctx.emit('gforms-question', { id: q.id, text: q.text, type: q.type, required: q.required, options: q.options });
        ctx.refresh();
      }
      return;
    }
    if (action === 'toggle-preview') {
      st.preview = !st.preview;
      st.previewErr = '';
      st.previewSent = false;
      ctx.emit('gforms-preview', { open: st.preview });
      ctx.refresh();
      return;
    }
    if (action === 'preview-again') {
      st.previewVals = {};
      st.previewErr = '';
      st.previewSent = false;
      ctx.refresh();
      return;
    }
    if (action === 'submit-preview') {
      for (const q of st.questions) {
        const v = values['q_' + q.id];
        const empty = Array.isArray(v) ? !v.length : !String(v || '').trim();
        st.previewVals[q.id] = v || '';
        if (q.required && empty) {
          st.previewErr = `“${q.text}” sorusu zorunludur. Lütfen doldurun.`;
          ctx.emit('gforms-preview-err', { q: q.text });
          ctx.refresh();
          return;
        }
      }
      const firstText = st.questions.find((q) => q.type === 'short');
      const firstChoice = st.questions.find((q) => q.type !== 'short');
      const who = firstText ? String(values['q_' + firstText.id] || 'Yeni Katılımcı').trim() : 'Yeni Katılımcı';
      const rawSeat = firstChoice ? values['q_' + firstChoice.id] : 'Katılımcı';
      const seat = Array.isArray(rawSeat) ? rawSeat.join(', ') : String(rawSeat || 'Katılımcı');
      st.responses.push({ who, seat });
      st.previewErr = '';
      st.previewSent = true;
      ctx.emit('gforms-preview-submit', { who, seat, total: st.responses.length });
      ctx.refresh();
      return;
    }
    if (action === 'toggle-accept') {
      st.accepting = !st.accepting;
      ctx.emit('gforms-accept', { accepting: st.accepting });
      ctx.refresh();
      return;
    }
    if (action === 'export-csv') {
      const lines = ['Katılımcı;Tercih', ...st.responses.map((r) => `${r.who};${r.seat}`)].join('\n');
      ctx.download('Form-Yanitlari.csv', lines);
      st.toast = '✓ Form-Yanitlari.csv İndirilenler klasörüne kaydedildi.';
      ctx.emit('gforms-export', { count: st.responses.length });
      ctx.refresh();
      return;
    }
    if (action === 'toggle-send') {
      st.sendOpen = !st.sendOpen;
      st.copied = false;
      ctx.refresh();
      return;
    }
    if (action === 'toggle-short') {
      st.shortUrl = !st.shortUrl;
      ctx.refresh();
      return;
    }
    if (action === 'copy-link') {
      const url = st.shortUrl ? 'https://forms.gle/kurs2026' : 'https://docs.google.com/forms/d/e/1FAIpQLScKurs2026Ornek/viewform';
      try { navigator.clipboard?.writeText(url); } catch {}
      st.copied = true;
      ctx.emit('gforms-copy', { url, short: st.shortUrl });
      ctx.refresh();
    }
  },
};

export const GFORMS_SITES = {
  [GFORMS_HOST]: GFORMS,
  'docs.google.com': GFORMS,
};
