const monthly = key=>key==='site'||key==='muhasebe'||key==='otel';
// Her meslek için tamamlanmış günlerin küçük özetleri + yalnızca açık günün taslağı.
// Bir günün iki farklı cihazdaki dosyalarını birbirine karıştırma.
export const MAX_SIM_BYTES = 15 * 1024;

export function mergeSim(base = {}, extra = {}) {
  const out = { ...base, ...extra };
  for (const key of ['buro','magaza','site','muhasebe','otel']) {
    const a = base[key], b = extra[key];
    if (!a || !b) continue;
    // Her mesleği ayrı birleştir. Eski oturum tamamlanan günü geri açamaz.
    const order = a.days.length - b.days.length || a.attempt - b.attempt ||
      a.revision - b.revision || a.updated - b.updated;
    out[key] = order >= 0 ? a : b;
  }
  return out;
}

const empty = () => ({
  days: [], attempt: 0, revision: 0, updated: 0, hints: 0, issue: '', draft: {},
});

function text(value = '') {
  if (typeof value !== 'string') throw new TypeError('Taslak metni geçersiz.');
  return value;
}

// Şirket dosyalarının içeriği başlangıç verisinden gelir. Yalnızca değişen
// konumlar, yeni klasörler ve öğrenci metinleri saklanır. Logo uygulamada kalır.
function documentDraft({ name, folder, text: body, logo, pdf, cells, zip, slides, theme }) {
  const meta = {name:text(name),folder:text(folder)};
  if (cells) return {...meta,cells:{...cells}};
  if (zip) return {...meta,zip:structuredClone(zip)};
  if (slides) return {...meta,theme,slides:structuredClone(slides)};
  return { pdf: pdf === true, name: text(name), folder: text(folder), text: text(body), logo: logo === 'yildiz' ? logo : '' };
}

function packDraft(day, draft, key) {
  const files = (draft.files || []).map(({ id, parent, name, source, deletedFrom, doc }) => ({
    doc: doc && documentDraft(doc), id: text(id), parent: text(parent), name: text(name), source: text(source), deletedFrom: text(deletedFrom),
  }));
  const common = { files, event: !!draft.event, spam: !!draft.spam, restored: !!draft.restored, response: text(draft.response) };
  if (key === 'buro' && day === 1) return common;
  const { word, mail } = draft;
  return {
    ...common,
    [key]: monthly(key) && draft[key] ? {
      answers: draft[key].answers.map(v=>text(v)), reviewed: !!draft[key].reviewed, filtered: !!draft[key].filtered, revised: !!draft[key].revised,
    } : undefined,
    table: draft.table && documentDraft(draft.table),
    editing: draft.editing && documentDraft(draft.editing),
    word: word && documentDraft(word),
    mail: mail && {
      to: text(mail.to), cc: text(mail.cc), bcc: text(mail.bcc),
      subject: text(mail.subject), body: text(mail.body),
      // Ek, Word'ün son hâlinden bağımsızdır.
      attachments: (mail.attachments || []).map(documentDraft),
    },
  };
}

// readPC ve writePC aynı öğrenci profiline bağlı olmalı. Başarısız yazma
// false döndürür veya hata fırlatır. Eski sekmeden gelen değişiklik reddedilir.
export function openOfficeProgress(readPC, writePC, key = 'buro') {
  const read = () => readPC()?.sim?.[key] || empty();
  let current = read();

  function save(next) {
    const pc = readPC() || {};
    const stored = pc.sim?.[key] || empty();
    if (stored.revision !== current.revision || stored.updated !== current.updated ||
        stored.days.length !== current.days.length || stored.attempt !== current.attempt) {
      throw Error('Başka bir oturumda ilerleme değişti. Günü yeniden açın.');
    }
    // Görünüm değiştirmek ve aynı taslağı tekrar açmak yeni sürüm oluşturmasın.
    if (JSON.stringify(next) === JSON.stringify(current)) return;
    next.revision = current.revision + 1;
    next.updated = Date.now();
    const sim = { ...pc.sim, [key]: next };
    const json = JSON.stringify(sim);
    if (new Blob([json]).size >= MAX_SIM_BYTES) {
      throw Error('Taslak 15 KiB sınırını aşıyor. Önceki kayıt korundu.');
    }
    if (writePC({ ...pc, seen: next.updated, sim }) === false) throw Error('Simülasyon kaydedilemedi. Yeniden deneyin.');
    current = next;
  }

  function checkDay(day) {
    if (day !== current.days.length + 1 || day > (monthly(key) ? 20 : 5)) throw Error('Bu iş günü açık değil.');
  }

  return {
    state: () => structuredClone(current),
    pause(day, draft, { hints = current.hints, issue = current.issue } = {}) {
      checkDay(day);
      if (!Number.isSafeInteger(hints) || hints < 0) throw Error('İpucu sayısı geçersiz.');
      save({ ...current, hints, issue: text(issue), draft: packDraft(day, draft, key) });
    },
    restart(day) {
      checkDay(day);
      save({ ...current, attempt: current.attempt + 1, draft: {}, issue: '', hints: 0 });
    },
    // Teslim denetimi S2'de yapılır. Sonraki gün yalnızca doğrulanmış özetle açılır.
    complete(day, result) {
      checkDay(day);
      if (result?.ok !== true || result.day !== day) throw Error('Teslim henüz doğrulanmadı.');
      const summary = { day, hints: current.hints, completed: Date.now() };
      if (monthly(key)) {
        if (day === 1 && key==='muhasebe') summary.bank0=result.bank0;
        if (day === 1 && key==='site') summary.fee=result.fee;
        if (day === 1 && key==='otel') summary.rate=result.rate;
        if (day === 9 && key==='otel') summary.room=result.room;
        else if (day === 9) summary.firm=result.firm;
        if ([17,18,19].includes(day)) summary.record = documentDraft(result.record);
        if (day === 20) {
          // Arşiv onaylandıktan sonra eski dosya kopyalarını taşımaya gerek yok.
          const days = current.days.map(({record,...rest}) => rest);
          return save({ ...empty(), days: [...days,summary] });
        }
      } else if (key === 'magaza') {
        if (result.values?.length !== [0,4,4,2,2,1][day] || !result.values.every(Number.isFinite)) throw Error('Gün sonu değerleri eksik.');
        summary.values = [...result.values];
      } else {
        if (day === 2) summary.notice = documentDraft(result.notice);
        if (day === 3) summary.cells = { ...result.cells };
        if (day === 4) summary.quote = documentDraft(result.quote);
      }
      save({ ...empty(), days: [...current.days, summary] });
    },
  };
}
