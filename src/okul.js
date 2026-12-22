import { mergeSim } from './dersler/simulasyon/kayit.js';
// Şifresiz ve cihaz onaysız sınıf giriş sistemi + yerel kayıtları Supabase ile kayıpsız birleştirme.
const api = 'https://dyibvvyvqijfysdpelov.supabase.co/rest/v1/rpc/okul';
const apikey = 'sb_publishable_fYnYTMc_ooceu6RD4NMJ2Q_C2rlVzml';
const prefix = 'okul-v1:';

const COURSES = [
  { id: 'pc', label: 'Bilgisayar', prefix: 'Bilgisayar', robo: false },
  { id: 'robo', label: 'Robotik Kodlama', prefix: 'Robotik', robo: true },
];
const SHIFTS = [
  ['Sabah', 'Sabah'],
  ['Öğlen', 'Öğlen'],
];
const STD_CLASSES = COURSES.flatMap((c) => SHIFTS.map(([s]) => `${c.prefix} · ${s}`));

const read = (k, d = null) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? d;
  } catch {
    return d;
  }
};
const escHtml = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const student = (() => {
  try {
    return JSON.parse(sessionStorage.getItem('okul-aktif'));
  } catch {
    return null;
  }
})();

const key = (id, alan) => prefix + 'veri:' + id + ':' + alan;
const keys = () => Object.keys(localStorage).filter((k) => k.startsWith(prefix + 'veri:'));
export const get = (alan, d) => read(key(student?.id, alan))?.v ?? d;

const badge = typeof document === 'undefined' ? null : document.createElement('span');
if (badge) {
  badge.style.cssText =
    'position:fixed;bottom:8px;right:10px;z-index:99990;background:#153552;color:white;border-radius:16px;padding:5px 11px;font:600 12px system-ui;pointer-events:none';
  badge.setAttribute('role', 'status');
}
function status(msg) {
  if (!badge) return;
  badge.textContent = msg;
  if (!badge.isConnected) document.body.append(badge);
}

async function request(islem, bilgi = {}, anahtar = '') {
  const body = JSON.stringify({ anahtar, islem, bilgi });
  const res = await fetch(api, {
    method: 'POST',
    headers: { apikey, 'Content-Type': 'application/json' },
    body,
    // Sayfa kapanırken de istek yarıda kesilmesin (tarayıcı sınırı 64 KB).
    keepalive: new Blob([body]).size < 60000,
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) {
    let errText = '';
    try { errText = (await res.json())?.message || ''; } catch { /* yoksay */ }
    throw Error(errText || 'Kayıt isteği başarısız (' + res.status + ').');
  }
  return res.json();
}

export async function adminVerify(pass) {
  return request('yetki', {}, pass);
}

export async function adminAddStudent(sinif, ad, pass) {
  return request('yonetici_ekle', { sinif: clean(sinif), ad: clean(ad) }, pass);
}

export async function adminUpdateStudent(id, sinif, ad, pass) {
  return request('guncelle', { id, sinif: clean(sinif), ad: clean(ad) }, pass);
}

export async function adminDeleteStudent(id, pass) {
  return request('sil', { id }, pass);
}

export async function adminChangePassword(pass, newPass) {
  return request('parola_degistir', { yeni: String(newPass ?? '').trim() }, pass);
}

export const fetchOzet = () => request('ozet').then((r) => r.ozet || []);

// Öğretmen özetinden başka bir öğrencinin kaydını güncel sürüm numarasıyla güvenle günceller.
export async function updateRemoteField(id, alan, updater) {
  for (let i = 0; i < 2; i++) {
    const { kayit } = await request('oku', { id });
    const cur = kayit[alan];
    const nextVal = updater(cur?.v ? structuredClone(cur.v) : {});
    const { s } = await request('yaz', { id, alan, v: nextVal, s: cur?.s || 0 });
    if (s) {
      const k = key(id, alan);
      if (localStorage.getItem(k) != null || String(student?.id) === String(id)) {
        try {
          localStorage.setItem(k, JSON.stringify({ v: nextVal, s, dirty: false }));
        } catch {
          /* yoksay */
        }
      }
      return nextVal;
    }
  }
  throw Error('Eşzamanlı güncelleme çakışması, tekrar deneyin.');
}

const stable = (x) =>
  JSON.stringify(x, (_, v) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)))
      : v,
  );

// Sunucudaki kayıt (base) ile yerel kaydı (extra) hiçbir tamamlanmış dersi/puanı silmeden birleştirir.
export function mergeField(alan, base, extra) {
  if (base == null) return extra;
  if (extra == null) return base;
  if (alan === 'pc') {
    const newer = (extra.seen || 0) > (base.seen || 0) ? extra : base;
    const older = newer === extra ? base : extra;
    const lessons = {};
    for (const id of new Set([...Object.keys(base.lessons || {}), ...Object.keys(extra.lessons || {})])) {
      const a = base.lessons?.[id],
        b = extra.lessons?.[id];
      if (!a || !b) {
        lessons[id] = a || b;
        continue;
      }
      const stats = {};
      for (const s of new Set([...Object.keys(a.stats || {}), ...Object.keys(b.stats || {})])) {
        const sa = a.stats?.[s],
          sb = b.stats?.[s];
        if (!sa || !sb) stats[s] = sa || sb;
        else if (Boolean(sa.skipped) !== Boolean(sb.skipped)) stats[s] = sa.skipped ? sb : sa;
        else stats[s] = (sb.w ?? 99) < (sa.w ?? 99) ? sb : sa;
      }
      const done = Boolean(a.done || b.done);
      const step = Math.max(a.step || 0, b.step || 0);
      const merged = { ...(older.lessons?.[id] || {}), ...(newer.lessons?.[id] || {}) };
      if (Object.keys(stats).length) merged.stats = stats;
      if (done) merged.done = true;
      if (step) merged.step = step;
      lessons[id] = merged;
    }
    const logs = {};
    for (const id of new Set([...Object.keys(base.logs || {}), ...Object.keys(extra.logs || {})])) {
      const seen = new Set();
      const items = [];
      for (const entry of [...(base.logs?.[id] || []), ...(extra.logs?.[id] || [])]) {
        if (!entry) continue;
        const sig = entry.at ? `${entry.at}:${entry.score ?? entry.wpm ?? ''}` : stable(entry);
        if (seen.has(sig)) continue;
        seen.add(sig);
        items.push(entry);
      }
      if (items.length) {
        items.sort((x, y) => (x.at || 0) - (y.at || 0));
        logs[id] = items;
      }
    }
    const out = { ...older, ...newer, lessons };
    if (base.sim || extra.sim) out.sim = mergeSim(base.sim, extra.sim);
    if (Object.keys(logs).length) out.logs = logs;
    const maxSeen = Math.max(base.seen || 0, extra.seen || 0);
    if (maxSeen) out.seen = maxSeen;
    return out;
  }

  if (alan === 'robo-ilerleme-v2') {
    const out = {};
    for (const k of new Set([...Object.keys(base), ...Object.keys(extra)])) {
      if (k === 'last') {
        out.last = base.last || extra.last;
        continue;
      }
      const a = base[k],
        b = extra[k];
      if (!a || !b || typeof a !== 'object' || typeof b !== 'object') {
        out[k] = a ?? b;
        continue;
      }
      const steps = {};
      for (const s of new Set([...Object.keys(a.steps || {}), ...Object.keys(b.steps || {})])) {
        if (a.steps?.[s] || b.steps?.[s]) steps[s] = true;
      }
      const score = {};
      for (const s of new Set([...Object.keys(a.score || {}), ...Object.keys(b.score || {})])) {
        const mx = Math.max(a.score?.[s] || 0, b.score?.[s] || 0);
        if (mx) score[s] = mx;
      }
      const rev = Math.max(a.revision || 0, b.revision || 0);
      out[k] = { ...b, ...a, steps, score, done: Boolean(a.done || b.done), ...(rev ? { revision: rev } : {}) };
    }
    return out;
  }

  return base ?? extra;
}

let timer, busy;
export function put(alan, v, id = student?.id) {
  if (!id) return false;
  const k = key(id, alan),
    prev = read(k);
  try {
    localStorage.setItem(k, JSON.stringify({ v, s: prev?.s || 0, dirty: true }));
    status('Kaydediliyor…');
    clearTimeout(timer);
    timer = setTimeout(flush, 500);
    return true;
  } catch {
    status('Depolama dolu · kaydedilemedi');
    return false;
  }
}

async function sync() {
  for (const k of keys()) {
    const row = read(k);
    if (!row?.dirty) continue;
    const [, , id, alan] = k.split(':');
    const { s } = await request('yaz', { id, alan, v: row.v, s: row.s });
    const now = read(k);
    if (!now || now.s !== row.s) continue;
    if (!s) {
      const remote = (await request('oku', { id })).kayit[alan];
      if (!remote) throw Error('Öğrenci bulunamadı.');
      if (alan === 'pc' || alan === 'robo-ilerleme-v2') {
        // Sunucudan yanıt beklerken yeni bir taslak kaydedilmiş olabilir.
        const pending = read(k);
        if (!pending || pending.s !== row.s) continue;
        const merged = mergeField(alan, remote.v, pending.v);
        const needPush = stable(merged) !== stable(remote.v);
        localStorage.setItem(k, JSON.stringify({ v: merged, s: remote.s, dirty: needPush }));
        continue;
      }
      if (stable(remote.v) !== stable(row.v)) {
        localStorage.setItem(prefix + 'yedek:' + Date.now() + ':' + k, JSON.stringify(read(k)));
        localStorage.setItem(k, JSON.stringify(remote));
        if (String(student?.id) === id) {
          sessionStorage.removeItem('okul-aktif');
          alert('Başka bir cihazda yeni kayıt var. Buradaki çalışma yerel yedeğe alındı. Adını yeniden seç.');
          location.replace(location.pathname);
          return;
        }
        continue;
      }
      row.s = remote.s;
    }
    const latest = read(k);
    localStorage.setItem(
      k,
      JSON.stringify({ ...latest, s: s || row.s, dirty: stable(latest.v) !== stable(row.v) }),
    );
  }
  if (keys().some((k) => read(k)?.dirty)) timer = setTimeout(flush, 500);
  else if (student) status(navigator.onLine ? '✓ Kaydedildi' : 'Çevrimdışı');
  else badge?.remove();
}

export function flush() {
  if (!keys().some((k) => read(k)?.dirty)) return Promise.resolve();
  clearTimeout(timer);
  if (!busy)
    busy = sync()
      .catch(() => status('Yerel kayıt · eşitleme bekliyor'))
      .finally(() => {
        busy = null;
      });
  return busy;
}

// Çıkmadan önce bekleyen kayıtları gönder (en çok birkaç saniye bekler), sonra oturumu kapat.
async function logout() {
  for (let i = 0; i < 2 && keys().some((k) => read(k)?.dirty); i++) {
    let t;
    await Promise.race([flush(), new Promise((r) => (t = setTimeout(r, 5000)))]);
    clearTimeout(t);
  }
  sessionStorage.removeItem('okul-aktif');
  location.replace(location.pathname);
}

// Bu cihazda biriken, başka öğrencilere ait ve sunucuya gitmiş kayıtları ile 30 günden eski yedekleri siler.
function tidy(keep) {
  const old = Date.now() - 30 * 24 * 60 * 60 * 1000;
  for (const k of Object.keys(localStorage)) {
    if (k.startsWith(prefix + 'veri:')) {
      const [, , id] = k.split(':');
      if (id !== String(keep) && !read(k)?.dirty) localStorage.removeItem(k);
    } else if (k.startsWith(prefix + 'yedek:') && +k.split(':')[2] < old) localStorage.removeItem(k);
  }
}

if (student) {
  // Ortak bilgisayarda ders sonrasında önceki öğrenci açık kalmasın.
  let idle;
  function resetIdle() {
    clearTimeout(idle);
    idle = setTimeout(logout, 15 * 60 * 1000);
  }
  for (const e of ['pointerdown', 'keydown', 'wheel']) addEventListener(e, resetIdle, { passive: true });
  resetIdle();
  addEventListener('pageshow', (e) => {
    if (e.persisted) location.reload();
  });
}

addEventListener('online', flush);
addEventListener('pagehide', flush);
setInterval(flush, 20000);
flush();

const clean = (s) =>
  String(s || '')
    .trim()
    .replace(/[<>":]/g, '')
    .replace(/\s+/g, ' ');

// Bu tarayıcıda eski sistemden kalan yerel öğrenci ve Misafir kayıtlarını tarar.
export function scanLegacy() {
  const buckets = new Map();
  const ensure = (rawName) => {
    const isGuest = !rawName;
    const norm = isGuest ? '__misafir__' : rawName.toLocaleLowerCase('tr');
    if (!buckets.has(norm)) {
      buckets.set(norm, {
        id: norm,
        name: isGuest ? 'Misafir (isimsiz yerel kayıt)' : rawName,
        isGuest,
        fields: {},
      });
    }
    return buckets.get(norm);
  };

  for (const k of Object.keys(localStorage)) {
    if (k === 'bilgisayar-dersleri.v2' || k.startsWith('bilgisayar-dersleri.v2@')) {
      const name = k.includes('@') ? k.slice('bilgisayar-dersleri.v2@'.length).trim() : '';
      const val = read(k);
      if (val && typeof val === 'object') {
        const b = ensure(name);
        b.fields.pc = b.fields.pc ? mergeField('pc', b.fields.pc, val) : val;
      }
    } else if (k.startsWith('robo@')) {
      const sep = k.indexOf(':robo-');
      if (sep < 5) continue;
      const name = k.slice(5, sep).trim();
      const alan = k.slice(sep + 1);
      if (!/^(robo-ilerleme-v2|robo-maskot|robo-taslak-[\w-]+)$/.test(alan)) continue;
      const val = read(k);
      if (val != null) {
        const b = ensure(name);
        b.fields[alan] = b.fields[alan] ? mergeField(alan, b.fields[alan], val) : val;
      }
    } else if (/^(robo-ilerleme-v2|robo-maskot|robo-taslak-[\w-]+)$/.test(k)) {
      const val = read(k);
      if (val != null) {
        const b = ensure('');
        b.fields[k] = b.fields[k] ? mergeField(k, b.fields[k], val) : val;
      }
    }
  }

  const out = [];
  for (const b of buckets.values()) {
    const pc = b.fields.pc;
    const pcLessons = Object.values(pc?.lessons || {});
    const pcDone = pcLessons.filter((x) => x?.done).length;
    const pcHalf = pcLessons.filter((x) => !x?.done && (x?.step > 0 || Object.keys(x?.stats || {}).length > 0)).length;
    const pcLogs = Object.values(pc?.logs || {}).reduce((n, arr) => n + (Array.isArray(arr) ? arr.length : 0), 0);

    const rb = b.fields['robo-ilerleme-v2'];
    const rbEntries = Object.entries(rb || {}).filter(([k]) => k !== 'last');
    const rbDone = rbEntries.filter(([, v]) => v?.done).length;
    const rbHalf = rbEntries.filter(([, v]) => !v?.done && Object.keys(v?.steps || {}).length > 0).length;
    const maskotAd = b.fields['robo-maskot']?.ad;
    const drafts = Object.keys(b.fields).filter((k) => k.startsWith('robo-taslak-') && b.fields[k]).length;

    if (!pcDone && !pcHalf && !pcLogs && !rbDone && !rbHalf && !maskotAd && !drafts) continue;

    const parts = [];
    if (pcDone || pcHalf || pcLogs) {
      parts.push(
        pcDone
          ? `${pcDone} bilgisayar dersi` + (pcHalf ? ` (+${pcHalf} yarım)` : '')
          : pcHalf
            ? `${pcHalf} yarım bilgisayar dersi`
            : `${pcLogs} uygulama kaydı`,
      );
    }
    if (rbDone || rbHalf || drafts) {
      parts.push(rbDone ? `${rbDone} Robo bölümü` + (rbHalf ? ` (+${rbHalf} yarım)` : '') : `${rbHalf || drafts} Robo çalışması`);
    }
    if (maskotAd) parts.push(`Robot: ${maskotAd}`);

    b.summary = parts.join(' · ');
    b.preferRobo = !pcDone && !pcHalf && Boolean(rbDone || rbHalf || maskotAd || drafts);
    out.push(b);
  }
  return out.sort((a, b) => (a.isGuest !== b.isGuest ? (a.isGuest ? 1 : -1) : a.name.localeCompare(b.name, 'tr')));
}

async function mergeLegacyToStudent(target, legacyItem) {
  const { kayit } = await request('oku', { id: target.id });
  for (const [alan, r] of Object.entries(kayit)) {
    const k = key(target.id, alan),
      old = read(k);
    if (!old?.dirty && (!old || old.s <= r.s)) localStorage.setItem(k, JSON.stringify(r));
  }
  for (const [alan, localVal] of Object.entries(legacyItem.fields)) {
    if (localVal == null) continue;
    const cur = read(key(target.id, alan));
    const merged = cur ? mergeField(alan, cur.v, localVal) : localVal;
    if (!cur || stable(merged) !== stable(cur.v)) {
      localStorage.setItem(key(target.id, alan), JSON.stringify({ v: merged, s: cur?.s || 0, dirty: true }));
    }
  }
  await flush();
  if (keys().some((k) => k.startsWith(prefix + 'veri:' + target.id + ':') && read(k)?.dirty)) {
    await flush();
  }
  if (keys().some((k) => k.startsWith(prefix + 'veri:' + target.id + ':') && read(k)?.dirty)) {
    throw Error('Eşitleme tamamlanamadı, interneti kontrol edin.');
  }
  localStorage.setItem(
    prefix + 'aktar:' + legacyItem.id,
    JSON.stringify({ to: target.id, ad: target.ad, sinif: target.sinif, at: Date.now() }),
  );
}

export function school(box, robo, local, before = () => {}) {
  const token = Symbol();
  box.schoolToken = token;
  const current = () => box.schoolToken === token;
  function leave() {
    box.schoolToken = null;
    box.hidden = true;
  }
  const homeKey = prefix + 'ev-modu';
  let homeMode = !!read(homeKey, false);

  function scheduleDefaults(now = new Date()) {
    const day = now.getDay(); // 1 = Pazartesi, 2 = Salı
    const hour = now.getHours();
    const autoShift = hour < 13 ? 'Sabah' : 'Öğlen';
    const autoCourse = robo ? 'robo' : day === 1 ? 'robo' : 'pc';
    return { autoCourse, autoShift };
  }

  const sched = scheduleDefaults();
  let courseId = student?.sinif?.startsWith('Robotik')
    ? 'robo'
    : student?.sinif?.startsWith('Bilgisayar')
      ? 'pc'
      : homeMode
        ? robo
          ? 'robo'
          : 'pc'
        : sched.autoCourse;
  let shift = student?.sinif?.includes('Öğlen')
    ? 'Öğlen'
    : student?.sinif?.includes('Sabah')
      ? 'Sabah'
      : homeMode
        ? read(prefix + 'seans') || sched.autoShift
        : sched.autoShift;
  let customClass = student?.sinif && !STD_CLASSES.includes(student.sinif) ? student.sinif : '';

  const activeCourse = () => COURSES.find((c) => c.id === courseId) || COURSES[0];
  const activeSinif = () => customClass || `${activeCourse().prefix} · ${shift}`;

  box.onclick = null;
  box.hidden = false;
  box.innerHTML = `<div class="pickbox school" role="dialog" aria-label="Sınıf ve öğrenci seçimi">
 <style>
  .pickbox.school{box-sizing:border-box;width:min(760px,100%);height:min(740px,calc(100dvh - 36px));max-height:100%;padding:clamp(14px,3vw,28px);gap:16px;background:white;color:#142949;border-radius:24px;box-shadow:0 24px 90px #081a3940;text-align:left;font-size:max(16px,.86em);line-height:1.35}
  .school [hidden]{display:none!important}
  .school button,.school input,.school a{font:inherit;font-weight:600;margin:0;border:1px solid transparent;border-radius:12px;padding:10px 12px;background:white;color:#234367;cursor:pointer;min-width:0;overflow-wrap:anywhere;text-decoration:none}
  .school button:hover,.school a:hover{background:#edf4ff;border-color:#97b6ef}
  .school :focus-visible{outline:3px solid #1970dc;outline-offset:-3px}
  .school .sbar,.school .sfoot,.school .addform{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .school .sbar,.school .sfoot{justify-content:space-between}
  .school h2{font-size:1.55em;letter-spacing:-.03em;margin:0;color:#142949}
  .school .modebtn,.school .sfoot>*{font-size:.92em;color:#26579e;padding:8px}
  .school .modebtn{background:#eef4ff}
  .school .list{flex:1;display:flex;flex-direction:column;gap:12px;min-height:120px}
  .school .tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
  .school .courses button{border-color:#dbe4f1;display:flex;justify-content:center;align-items:center;gap:9px}
  .school .courses svg{width:23px;flex:none}
  .school .courses .active,.school .addform button{color:white;background:#225bce;border-color:#225bce}
  .school .addform button:hover{background:#1847aa}
  .school .shifts{background:#eef2f8;border-radius:13px;padding:4px}
  .school .shifts button{text-align:center;background:transparent;padding:7px;color:#50617a}
  .school .shifts .active{background:white;color:#184cb0;box-shadow:0 2px 5px #13305c1a;border-radius:10px}
  .school p.smsg{margin:0;color:#50617a;font-size:.94em}
  .school .names{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;overflow:auto;scrollbar-width:thin;min-height:64px;flex:1;align-content:start;scrollbar-gutter:stable}
  .school .names button{display:block;text-align:center;padding:12px 8px;border-color:#e0e7f1;font-size:.96em}
  .school .names button:is(:hover,.active){background:#f1f6ff;border-color:#6997eb}
  .school .addform input{flex:1 1 160px;cursor:text;border-color:#ccd7e6;font-weight:400}
  .school .sfoot{border-top:1px solid #e4eaf3;padding-top:10px}
  .school .sbar,.school .sfoot,.school .list>:not(.names){flex-shrink:0}
  @media(max-width:620px){
    .school .names{grid-template-columns:repeat(2,minmax(0,1fr))}
    .school .courses svg{display:none}
    .school .names button{padding:11px 6px;font-size:.9em}
    .school .addform button{flex:auto}
    .school .courses button{padding:9px 4px}
    .school .sfoot>*{padding:6px 2px;font-size:.85em}
    .pickbox.school,.school .list{gap:10px}
  }
 </style>
 <div class="sbar">
  <h2>Sınıf Girişi</h2>
  <button type="button" class="modebtn" hidden></button>
 </div>
 <div class="list">
  <div class="tabs courses" role="group" aria-label="Kurs seçimi"></div>
  <div class="tabs shifts" role="group" aria-label="Sabah veya öğlen grubu"></div>
  <p class="smsg" role="status">Öğrenci listesi yükleniyor…</p>
  <div class="names"></div>
  <form class="addform" hidden>
   <input required maxlength="40" placeholder="Adın ve soyadın" aria-label="Öğrenci adı">
   <button type="submit">Kaydol ve başla</button>
  </form>
 </div>
 <div class="sfoot">
  <a href="index.html#ozet" class="ozetlink">Sınıf özeti</a>
  <button type="button" class="guest">Misafir devam et</button>
 </div>
</div>`;

  const q = (s) => box.querySelector(s),
    msg = q('.smsg'),
    modeBtn = q('.modebtn'),
    coursesEl = q('.courses'),
    shiftsEl = q('.shifts'),
    names = q('.names'),
    nameInput = q('.addform input');

  q('.ozetlink').onclick = () => {
    if (!robo) leave();
  };

  const fail = (e) => {
    msg.textContent = e?.message?.includes('Eşitleme')
      ? e.message
      : 'Sunucuya bağlanılamadı. Bağlantını kontrol edip sayfayı yenile.';
  };


  if (student) {
    q('.guest').textContent = 'Oturumu kapat';
    const back = document.createElement('button');
    back.type = 'button';
    back.textContent = '▶ Derse dön';
    back.className = 'active';
    back.onclick = leave;
    q('.sfoot').prepend(back);
  }

  q('.guest').onclick = () => {
    if (student) {
      leave();
      before();
      status('Kaydediliyor…');
      logout();
      return;
    }
    try {
      sessionStorage.setItem('bilgisayar-dersleri.secildi', '1');
      sessionStorage.setItem('robo-secildi', '1');
    } catch {
      /* yoksay */
    }
    leave();
  };

  async function enter(p, targetRobo) {
    if (!p || box.entering) return;
    box.entering = true;
    msg.textContent = `${p.ad} kaydı açılıyor…`;
    try {
      before();
      await flush();
      const { kayit } = await request('oku', { id: p.id });
      if (!current()) return;
      tidy(p.id);
      for (const [alan, r] of Object.entries(kayit)) {
        const k = key(p.id, alan),
          old = read(k);
        if (!old?.dirty && (!old || old.s <= r.s)) {
          localStorage.setItem(k, JSON.stringify(r));
        } else if (old?.dirty) {
          localStorage.setItem(k, JSON.stringify({ v: mergeField(alan, r.v, old.v), s: r.s, dirty: true }));
        }
      }

      // Aynı isimde (büyük/küçük harf duyarsız) eski yerel kayıt varsa sorup kayıpsız birleştir.
      const match = scanLegacy().find(
        (item) =>
          !item.isGuest &&
          item.name.toLocaleLowerCase('tr') === p.ad.toLocaleLowerCase('tr') &&
          read(prefix + 'aktar:' + item.id)?.to !== p.id,
      );
      if (
        match &&
        confirm(
          `${p.ad} adına bu bilgisayarda eski ders ilerlemesi (${match.summary}) bulundu.\nSunucudaki kaydınla birleştirilsin mi?`,
        )
      ) {
        for (const [alan, localVal] of Object.entries(match.fields)) {
          if (localVal == null) continue;
          const cur = read(key(p.id, alan));
          const merged = cur ? mergeField(alan, cur.v, localVal) : localVal;
          put(alan, merged, p.id);
        }
        await flush();
        localStorage.setItem(
          prefix + 'aktar:' + match.id,
          JSON.stringify({ to: p.id, ad: p.ad, sinif: p.sinif, at: Date.now() }),
        );
      }

      for (const k of ['bilgisayar-dersleri.secildi', 'robo-secildi', 'ogrenci-ortak-oturum'])
        sessionStorage.removeItem(k);
      sessionStorage.setItem('okul-aktif', JSON.stringify(p));
      const target = targetRobo ? 'robot.html' : 'index.html';
      if (location.pathname.endsWith('/' + target) && !location.hash) location.reload();
      else location.href = target;
    } catch (e) {
      fail(e);
    } finally {
      box.entering = false;
    }
  }

  let allStudents = [];

  function draw(list) {
    allStudents = list;
    q('.addform').hidden = modeBtn.hidden = false;
    const curSched = scheduleDefaults();
    modeBtn.textContent = homeMode ? 'Ders saatine dön' : 'Ev moduna geç';
    modeBtn.onclick = () => {
      homeMode = !homeMode;
      try {
        localStorage.setItem(homeKey, JSON.stringify(homeMode));
      } catch {
        /* yoksay */
      }
      customClass = '';
      if (homeMode) {
        courseId = robo ? 'robo' : 'pc';
        shift = read(prefix + 'seans') || curSched.autoShift;
      } else {
        const s = scheduleDefaults();
        courseId = s.autoCourse;
        shift = s.autoShift;
      }
      draw(allStudents);
    };

    coursesEl.replaceChildren();
    for (const c of COURSES) {
      const b = document.createElement('button');
      b.type = 'button';
      const path = c.robo
        ? 'M12 3v4M5 7h14v13H5zM2 12v4m20-4v4M9 12v1m6-1v1m-5 4h4'
        : 'M3 4h18v13H3zM12 17v4m-4 0h8';
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
      b.append(c.label);
      b.classList.toggle('active', !customClass && courseId === c.id);
      b.setAttribute('aria-pressed', b.classList.contains('active'));
      b.onclick = () => {
        customClass = '';
        courseId = c.id;
        draw(allStudents);
      };
      coursesEl.append(b);
    }

    shiftsEl.replaceChildren();
    const prefixName = activeCourse().prefix;
    for (const [s, label] of SHIFTS) {
      const cnt = list.filter((x) => x.sinif === `${prefixName} · ${s}`).length;
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = cnt ? `${label} (${cnt})` : label;
      b.classList.toggle('active', !customClass && shift === s);
      b.setAttribute('aria-pressed', b.classList.contains('active'));
      b.onclick = () => {
        customClass = '';
        shift = s;
        try {
          localStorage.setItem(prefix + 'seans', JSON.stringify(s));
        } catch {
          /* yoksay */
        }
        draw(allStudents);
      };
      shiftsEl.append(b);
    }
    for (const extra of [...new Set(list.map((x) => x.sinif))].filter((s) => !STD_CLASSES.includes(s))) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = extra;
      b.classList.toggle('active', customClass === extra);
      b.setAttribute('aria-pressed', b.classList.contains('active'));
      b.onclick = () => {
        customClass = extra;
        draw(allStudents);
      };
      shiftsEl.append(b);
    }

    const sinif = activeSinif();
    const inGroup = list
      .filter((x) => x.sinif === sinif)
      .sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));

    names.replaceChildren();
    names.scrollTop = 0;
    msg.textContent = inGroup.length
      ? 'Başlamak için adını seç'
      : 'Bu grupta henüz öğrenci yok. Adını yazıp kaydolabilirsin.';

    for (const p of inGroup) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = p.ad;
      b.setAttribute('aria-label', p.ad);
      b.dataset.ad = p.ad.toLocaleLowerCase('tr');
      if (student?.id === p.id) b.classList.add('active');
      b.onclick = () => enter(p, activeCourse().robo);
      names.append(b);
    }

    q('.addform').onsubmit = async (e) => {
      e.preventDefault();
      const ad = clean(nameInput.value);
      if (!ad) return;
      const exists = inGroup.find((x) => x.ad.toLocaleLowerCase('tr') === ad.toLocaleLowerCase('tr'));
      if (exists) {
        const btn = [...names.querySelectorAll('button')].find((b) => b.dataset.ad === ad.toLocaleLowerCase('tr'));
        names.querySelector('.active')?.classList.remove('active');
        btn?.classList.add('active');
        btn?.focus();
        msg.textContent = `“${exists.ad}” zaten bu grupta kayıtlı — üstteki ismine tıklayabilirsin. Farklı biriysen soyadını da ekle.`;
        return;
      }
      try {
        const { id } = await request('ekle', { sinif, ad });
        nameInput.value = '';
        await enter({ id, sinif, ad }, activeCourse().robo);
      } catch (err) {
        fail(err);
      }
    };

  }

  request('liste')
    .then((info) => {
      if (current()) draw(info.liste || []);
    })
    .catch(fail);
}
