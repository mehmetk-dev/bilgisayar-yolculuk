import { mountMonth,siteStatus } from './simulasyon/site/ekran.js';
import { mountOffice, officeStatus, pilotComplete } from './simulasyon/ekran.js';
import { pcProfile } from './profil.js';
import {
  student, school, fetchOzet, flush, updateRemoteField,
  adminVerify, adminAddStudent, adminUpdateStudent, adminDeleteStudent, adminChangePassword,
} from '../okul.js';
import { examResult } from './lessons/uygulama.js';
// Dersler sayfası: ders listesi, adım adım yönlendirme, ilerlemenin ve adım sürelerinin kaydı.
// Üç tür sahne vardır: 'notepad' (tek Not Defteri + klavye), 'desktop' (benzetim Windows), 'scene' (etkinlik).
import { weekIcons, lessonIcon } from './course-icons.js';
import { watchIcons } from './svgicons.js';
import { LESSONS, WEEKS } from './lessons/index.js';
import { Keyboard, keyLabel } from './keyboard.js';
import { setupTouch } from './dokunmatik.js';
import { Notepad } from './notepad.js';
import { Dialogs, esc } from './dialog.js';
import { Desktop } from './desktop.js';
import { startIcons } from '../icons.js';

const $ = (s) => document.querySelector(s);
const K = (...names) => names.map((n) => `<kbd>${n}</kbd>`).join(' + ');
const HINT_DELAY = 40000;
const isRequiredStep = (s) => !s.final && !!(s.on || s.manual);
const missingSteps = (l, progress) => l.steps.flatMap((s, i) => isRequiredStep(s) && !progress?.stats?.[i] ? [i] : []);

// ---- Öğrenci profilleri: aynı bilgisayarı kullananların ilerlemesi ayrı saklanır ----
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* yoksay */ } };
const PROF_KEY = 'bilgisayar-dersleri.ogrenci', LIST_KEY = 'bilgisayar-dersleri.ogrenciler', ASKED_KEY = 'bilgisayar-dersleri.secildi';
// Ortak anahtar: dersler ve Robo aynı "şu anki öğrenci" adını kullanır (yoksa null, misafirse '')
const SHARED_KEY = 'ogrenci-ortak', SESSION_KEY = 'ogrenci-ortak-oturum', ROBO_LIST_KEY = 'robo-profiller';
const who = student?.ad ?? lsGet(SHARED_KEY, null) ?? lsGet(PROF_KEY, '');
const profiles = () => student ? [student.ad] : lsGet(LIST_KEY, []);
// Misafir eski anahtarı kullanır; profiller öncesinden kalan ilerleme kaybolmaz
const storeKey = (name) => 'bilgisayar-dersleri.v2' + (name ? '@' + name : '');

// ---- Kalıcı ayarlar ve ilerleme ----
const profile = pcProfile(storeKey(who));
let store = { fs: 20, sound: true, lessons: {}, ...profile.read() };
const persist = () => {
  store.seen = Date.now();
  return profile.saveLessons(store);
};
let saveTimer = 0;
const saveSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(saveProgress, 400); };

// ---- Ses: adım tamamlanınca kısa, yumuşak bir "ding" ----
let actx = null;
function chime() {
  if (!store.sound) return;
  try {
    actx ||= new AudioContext();
    const t = actx.currentTime;
    [660, 880].forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + i * 0.12);
      g.gain.exponentialRampToValueAtTime(0.18, t + i * 0.12 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.12 + 0.5);
      o.connect(g).connect(actx.destination);
      o.start(t + i * 0.12);
      o.stop(t + i * 0.12 + 0.55);
    });
  } catch { /* ses yoksa sorun değil */ }
}

// ---- Sahneler ----
const kb = new Keyboard($('#kb'));
const touch = setupTouch({ bar: $('#tbar'), toggle: $('#keysToggle'), keyLabel, work: $('#work') });
function hideGuide(hidden) {
  document.body.classList.toggle('guide-hidden',hidden);
  $('#guideToggle').textContent = document.body.classList.contains('job-mode') ? (hidden ? 'Görevi aç' : 'Görevi gizle') : hidden ? 'Anlatımı aç' : 'Anlatımı gizle';
  $('#guideToggle').setAttribute('aria-expanded',String(!hidden));
}
for (const type of ['pointerdown','mousedown']) $('#guideToggle').addEventListener(type,e=>e.preventDefault());
$('#guideToggle').onclick = () => hideGuide(!document.body.classList.contains('guide-hidden'));
// Telefonda anlatım kutusu küçültülebilir: yalnızca başlık, tuş ve düğmeler kalır, alıştırma bilgisayarı büyür
function setMini(on) {
  document.body.classList.toggle('gmini', on);
  $('#gmini').textContent = on ? '▾ Anlatımı göster' : '▴ Anlatımı küçült';
  $('#gmini').setAttribute('aria-expanded', !on);
}
$('#gmini').onclick = () => setMini(!document.body.classList.contains('gmini'));
const npDialogs = new Dialogs($('#work'), (ev) => onEvent(ev));
const np = new Notepad($('#np'), onEvent, { dialogs: npDialogs, global: true });
np.active = false;
let desk = null; // ilk masaüstü dersi açılınca kurulur
const getDesk = () => (desk ||= new Desktop($('#desk'), onEvent));

let lesson = null; // açık ders
let idx = 0;       // adım sırası
let step = null;
let done = false;
let ctx = null;
let hintTimer = 0;
let stepStart = 0;
let stepWarns = 0;

// ---- Görünüm: ana sayfa / ders ----
let office = null;
function route() {
  if (office) {
    if (!office.close()) {
      history.replaceState(null, '', office.hash);
      return;
    }
    office = null;
    store.sim = profile.read().sim;
    document.body.classList.remove('job-mode');
    hideGuide(false);
  }
  if (['#is/buro','#is/magaza','#is/site','#is/muhasebe','#is/otel'].includes(location.hash)) {
    const market = location.hash === '#is/magaza';
    if (lesson) saveProgress();
    if (step && ctx) step.leave?.(ctx);
    lesson = step = ctx = null;
    clearTimeout(hintTimer);
    np.active = false;
    document.body.dataset.view = 'lesson';
    document.body.dataset.stage = 'desktop';
    document.body.classList.remove('with-kb', 'waiting');
    document.body.classList.add('job-mode');
    $('#crumb').textContent = 'İş Hayatı Simülasyonu';
    setMini(false);
    hideGuide(false);
    const key=location.hash.slice(4);
    const args=[getDesk(),profile.openOffice(key),$('#guide'),()=>hideGuide(false),who];
    office = ['site','muhasebe','otel'].includes(key) ? mountMonth(...args,key) : mountOffice(...args,market);
    return;
  }
  const m = location.hash.match(/^#ders\/(.+)$/);
  const l = m && LESSONS.find((x) => x.id === m[1]);
  const h = location.hash.match(/^#hafta\/(\d+)$/);
  if (l) openLesson(l);
  else if (location.hash === '#ozet') showOzet();
  else showHome(h && +h[1] < WEEKS.length ? +h[1] : null);
}

// ---- Eğitmen özeti: Supabase sınıf kayıtları (çevrimdışıysa bu tarayıcıdaki yerel kayıtlar) ----
const ROBO_WEEK_TITLES = [
  'Algoritma ve yönler',
  'Hata ayıklama ve döngüler',
  'Fonksiyonlar ve koşullar',
  "Scratch'e merhaba",
  'Döngü, ses, algılama ve kalem',
  'Değişkenler, rastgelelik ve hikâye',
  'Oyun projeleri ve kendi projen',
  'Scratch ustalığı',
];

function formatSeen(ts) {
  if (!ts) return '–';
  const d = new Date(ts);
  return Number.isNaN(d.getTime()) ? '–' : d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

const ADMIN_SS_KEY = 'okul-admin-pass';
const getAdminPass = () => { try { return sessionStorage.getItem(ADMIN_SS_KEY) || ''; } catch { return ''; } };
const setAdminPass = (p) => { try { if (p) sessionStorage.setItem(ADMIN_SS_KEY, p); else sessionStorage.removeItem(ADMIN_SS_KEY); } catch { /* yoksay */ } };

function rowAdminBtns(id, ad, isAdmin) {
  if (!id || !isAdmin) return '';
  return `<button type="button" class="oz-ed" data-ozedit="${esc(id)}" title="Hafta hafta ilerlemeyi düzenle" aria-label="${esc(ad)} ilerlemesini düzenle">✏️</button>`
    + `<button type="button" class="oz-ed" data-ozstu="${esc(id)}" title="İsim veya sınıfı düzelt" aria-label="${esc(ad)} bilgilerini düzenle">📝</button>`
    + `<button type="button" class="oz-ed" data-ozdel="${esc(id)}" title="Öğrenciyi sil" aria-label="${esc(ad)} kaydını sil">🗑️</button>`;
}

function pcOzetTable(items, isAdmin = false) {
  if (!items.length) return '';
  const weeks = WEEKS.filter((w) => w.no);
  const allCore = LESSONS.filter((l) => !l.link && !l.optional);
  const cell = (w, st) => {
    const ls = w.lessons.filter((l) => !l.link && !l.optional);
    const n = ls.filter((l) => isDone(l, st)).length;
    const attempts = (st.logs?.[ls.find((l) => l.exam)?.id] || []).filter(a => !a.teacher);
    const last = attempts.at(-1);
    const practice = last
      ? `<small>Uygulama ${last.score}/100</small><small>${last.completed}/${last.count} görev · ${last.hints} ipucu</small><small>${attempts.length} deneme · En iyi ${Math.max(...attempts.map((a) => a.score))}</small>`
      : '';
    const t = ls.find((l) => l.test);
    const sc = t && st.lessons?.[t.id]?.done && Object.keys(st.lessons[t.id].stats || {}).length ? testScore(t, st) : null;
    const cls = n === ls.length ? 'full' : n ? 'part' : '';
    return `<td class="${cls}">${n ? `${n} / ${ls.length}` : '–'}${sc ? `<small>Test ${sc.right}/${sc.total}</small>` : ''}${practice}</td>`;
  };
  const hizCell = (st) => {
    const L = st.logs?.hiz;
    if (!L?.length) return '<td>–</td>';
    const f = L.at(-1).wpm - L[0].wpm;
    return `<td>${L.at(-1).wpm} kelime/dk${L.length > 1 ? `<small>ilk: ${L[0].wpm} (${f >= 0 ? '+' : ''}${f})</small>` : ''}</td>`;
  };
  return `<table class="oz-t"><thead><tr><th>Öğrenci</th><th>Toplam</th>${weeks.map((w) => `<th title="${esc(w.title)}">${w.no}. hafta</th>`).join('')}<th>Yazma hızı</th><th>Son çalışma</th></tr></thead>
    <tbody>${items
      .map(({ id, ad, sinif, pc, zaman }) => {
        const st = pc || {};
        const job = [officeStatus(st.sim?.buro), officeStatus(st.sim?.magaza,true), siteStatus(st.sim?.site), siteStatus(st.sim?.muhasebe,'muhasebe'), siteStatus(st.sim?.otel,'otel')]
          .filter(Boolean).map(label => '<small class="job-label">'+esc(label)+'</small>').join('');
        const doneCount = allCore.filter((l) => isDone(l, st)).length;
        const cls = doneCount === allCore.length ? 'full' : doneCount ? 'part' : '';
        const pct = allCore.length ? Math.round((doneCount / allCore.length) * 100) : 0;
        const editBtn = rowAdminBtns(id, ad, isAdmin);
        return `<tr><td><b>${esc(ad)}</b>${editBtn}${job}${sinif ? `<small>${esc(sinif)}</small>` : ''}</td><td class="${cls}">${doneCount} / ${allCore.length}<div class="oz-pbar"><i style="width:${pct}%"></i></div></td>${weeks.map((w) => cell(w, st)).join('')}${hizCell(st)}<td>${formatSeen(zaman || st.seen)}</td></tr>`;
      })
      .join('')}</tbody></table>`;
}

function roboOzetTable(items, isAdmin = false) {
  if (!items.length) return '';
  return `<table class="oz-t"><thead><tr><th>Öğrenci</th><th>Toplam (32 bölüm)</th>${ROBO_WEEK_TITLES.map((t, i) => `<th title="${esc(t)}">${i + 1}. hafta</th>`).join('')}<th>Ek bölüm</th><th>Son çalışma</th></tr></thead>
    <tbody>${items
      .map(({ id, ad, sinif, robo, maskot, zaman }) => {
        const rb = robo || {};
        let totalDone = 0,
          totalStars = 0,
          extraDone = 0;
        for (let no = 1; no <= 32; no++) {
          if (rb[no]?.done) totalDone++;
          totalStars += Object.values(rb[no]?.score || {}).reduce((a, b) => a + b, 0);
        }
        for (let no = 33; no <= 44; no++) if (rb[no]?.done) extraDone++;
        const weekCells = ROBO_WEEK_TITLES.map((_, wi) => {
          const nos = [wi * 4 + 1, wi * 4 + 2, wi * 4 + 3, wi * 4 + 4];
          const done = nos.filter((no) => rb[no]?.done).length;
          const started = nos.filter((no) => !rb[no]?.done && Object.keys(rb[no]?.steps || {}).length > 0).length;
          const cls = done === 4 ? 'full' : done || started ? 'part' : '';
          return `<td class="${cls}">${done ? `${done} / 4` : started ? `0 / 4` : '–'}${started ? `<small>${started} yarım</small>` : ''}</td>`;
        }).join('');
        const lastTxt = rb.last?.no ? `<small>Son: ${rb.last.no}. bölüm</small>` : '';
        const starTxt = totalStars ? `<small>⭐ ${totalStars}</small>` : '';
        const totCls = totalDone === 32 ? 'full' : totalDone || rb.last?.no ? 'part' : '';
        const pct = Math.round((totalDone / 32) * 100);
        const editBtn = rowAdminBtns(id, ad, isAdmin);
        return `<tr><td><b>${esc(ad)}</b>${editBtn}<small>${esc(sinif || '')}${maskot ? ` · 🤖 ${esc(maskot)}` : ''}</small></td><td class="${totCls}">${totalDone} / 32<div class="oz-pbar"><i style="width:${pct}%"></i></div>${starTxt}${lastTxt}</td>${weekCells}<td class="${extraDone ? 'part' : ''}">${extraDone || '–'}</td><td>${formatSeen(zaman)}</td></tr>`;
      })
      .join('')}</tbody></table>`;
}

function localFallbackItems() {
  const rows = profiles().map((n) => ({ ad: n, sinif: 'Yerel kayıt', pc: n === who ? store : lsGet(storeKey(n), {}) }));
  const guest = student ? {} : who ? lsGet(storeKey(''), {}) : store;
  if (Object.keys(guest.lessons || {}).length || guest.logs || guest.sim) rows.push({ ad: 'Misafir', sinif: 'Yerel kayıt', pc: guest });
  return rows;
}

function setPcWeekDone(st, w, on) {
  st.lessons ||= {};
  for (const l of w.lessons.filter((x) => !x.link && !x.optional)) {
    if (on) {
      st.lessons[l.id] = { ...(st.lessons[l.id] || {}), done: true };
      // Öğretmen onayı bir sınav denemesi veya puan oluşturmaz.
    } else {
      if (st.lessons[l.id]) delete st.lessons[l.id].done;
      if (l.exam && st.logs?.[l.id]) {
        st.logs[l.id] = st.logs[l.id].filter((a) => !a.teacher);
        if (!st.logs[l.id].length) delete st.logs[l.id];
      }
    }
  }
  st.seen = Date.now();
  return st;
}

function setRoboWeekDone(rb, wi, on) {
  for (const no of [wi * 4 + 1, wi * 4 + 2, wi * 4 + 3, wi * 4 + 4]) {
    if (on) {
      rb[no] = {
        ...(rb[no] || {}),
        steps: { ...(rb[no]?.steps || {}) },
        score: { ...(rb[no]?.score || {}) },
        done: true,
        scratchIntro: true,
        scratchProjects: true,
        scratchPractice: true,
      };
    } else if (rb[no]) {
      rb[no].done = false;
    }
  }
  return rb;
}

function openOzetEditor(item, isRobo, onUpdate) {
  document.querySelector('.oz-dlg')?.remove();
  const dlg = document.createElement('dialog');
  dlg.className = 'oz-dlg';
  dlg.style.cssText = 'border:0;border-radius:16px;padding:18px 20px;max-width:560px;width:94vw;margin:auto;box-shadow:0 18px 48px #0004;font:inherit';
  document.body.append(dlg);

  const alan = isRobo ? 'robo-ilerleme-v2' : 'pc';
  const pcWeeks = WEEKS.filter((w) => w.no);

  const isWeekDone = (i) => {
    if (isRobo) {
      const rb = item.robo || {};
      return [i * 4 + 1, i * 4 + 2, i * 4 + 3, i * 4 + 4].every((no) => rb[no]?.done);
    }
    const st = item.pc || {};
    const ls = pcWeeks[i].lessons.filter((l) => !l.link && !l.optional);
    return ls.length > 0 && ls.every((l) => isDone(l, st));
  };

  const apply = async (updater, statusMsg) => {
    const stEl = dlg.querySelector('.oz-st');
    stEl.textContent = statusMsg || 'Kaydediliyor…';
    dlg.querySelectorAll('button').forEach((b) => (b.disabled = true));
    try {
      const next = await updateRemoteField(item.id, alan, updater);
      if (isRobo) item.robo = next;
      else {
        item.pc = next;
        if (student?.id === item.id) store = { ...store, ...next };
      }
      item.zaman = new Date().toISOString();
      onUpdate();
      paint();
      dlg.querySelector('.oz-st').textContent = '✓ Supabase’e kaydedildi.';
    } catch (e) {
      dlg.querySelectorAll('button').forEach((b) => (b.disabled = false));
      dlg.querySelector('.oz-st').textContent = 'Hata: ' + (e?.message || 'Kaydedilemedi');
    }
  };

  function paint() {
    const list = isRobo ? ROBO_WEEK_TITLES.map((t, i) => ({ no: i + 1, title: t, idx: i })) : pcWeeks.map((w, i) => ({ no: w.no, title: w.title, idx: i }));
    dlg.innerHTML = `<style>
      .oz-dlg h3{margin:0 0 4px}
      .oz-dlg .oz-st{font-size:.9em;color:#1559ae;margin:0 0 10px;min-height:1.2em}
      .oz-dlg .oz-fast{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 14px}
      .oz-dlg .oz-rows{display:flex;flex-direction:column;gap:6px;max-height:46vh;overflow:auto;padding-right:4px}
      .oz-dlg .oz-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;border:1px solid #d7e3ef;border-radius:10px;background:#f8fbff}
      .oz-dlg .oz-row.done{background:#eefaf1;border-color:#9dd6ad}
      .oz-dlg .oz-row span{font-size:.93em}
      .oz-dlg .oz-top{display:flex;justify-content:space-between;align-items:center;gap:8px}
    </style>
    <div class="oz-top"><h3>✏️ ${esc(item.ad)}</h3><button type="button" class="btn oz-close">Kapat</button></div>
    <p class="mut" style="margin:2px 0 6px">${esc(item.sinif || '')} · ${isRobo ? 'Robotik Kodlama (8 Hafta)' : 'Bilgisayar Dersleri'}</p>
    <p class="oz-st"></p>
    <b>Hızlı: Şu haftaya kadar tamamlandı işaretle</b>
    <div class="oz-fast">${list.map((w) => `<button type="button" class="btn${isWeekDone(w.idx) ? ' primary' : ''}" data-upto="${w.idx}">${w.no}. Haftaya kadar</button>`).join('')}</div>
    <b>Tek tek haftaları aç / kapat</b>
    <div class="oz-rows">${list
      .map((w) => {
        const ok = isWeekDone(w.idx);
        return `<div class="oz-row${ok ? ' done' : ''}"><span><b>${w.no}. Hafta:</b> ${esc(w.title)}</span><button type="button" class="btn${ok ? ' primary' : ''}" data-tog="${w.idx}" data-on="${ok ? '0' : '1'}">${ok ? '✓ Tamamlandı' : 'Tamamla'}</button></div>`;
      })
      .join('')}</div>`;

    dlg.querySelector('.oz-close').onclick = () => dlg.close();
    dlg.querySelectorAll('[data-upto]').forEach((b) => {
      b.onclick = () => {
        const upto = +b.dataset.upto;
        apply((cur) => {
          for (let i = 0; i <= upto; i++) {
            if (isRobo) setRoboWeekDone(cur, i, true);
            else setPcWeekDone(cur, pcWeeks[i], true);
          }
          return cur;
        }, `${upto + 1}. haftaya kadar işaretleniyor…`);
      };
    });
    dlg.querySelectorAll('[data-tog]').forEach((b) => {
      b.onclick = () => {
        const i = +b.dataset.tog;
        const on = b.dataset.on === '1';
        apply((cur) => (isRobo ? setRoboWeekDone(cur, i, on) : setPcWeekDone(cur, pcWeeks[i], on)), `${i + 1}. hafta güncelleniyor…`);
      };
    });
  }

  dlg.onclose = () => dlg.remove();
  paint();
  dlg.showModal();
}

const STD_SINIFLAR = ['Bilgisayar · Sabah', 'Bilgisayar · Öğlen', 'Robotik · Sabah', 'Robotik · Öğlen'];

function openAdminLogin(onOk) {
  document.querySelector('.oz-dlg')?.remove();
  const dlg = document.createElement('dialog');
  dlg.className = 'oz-dlg';
  dlg.style.cssText = 'border:0;border-radius:16px;padding:18px 20px;max-width:400px;width:92vw;margin:auto;box-shadow:0 18px 48px #0004;font:inherit';
  dlg.innerHTML = `<form class="oz-admform">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
      <h2 style="margin:0;font-size:1.15em">🔒 Eğitmen Girişi</h2>
      <button type="button" class="btn oz-close">✕</button>
    </div>
    <p class="mut" style="margin:0 0 10px;font-size:.9em">Öğrenci ekleme, isim düzeltme, silme ve hafta işaretleme için eğitmen parolasını girin.</p>
    <input type="password" name="pw" required autocomplete="current-password" placeholder="Eğitmen parolası" style="width:100%;box-sizing:border-box;padding:.6em .8em;border:1px solid #9eb5cc;border-radius:10px;font:inherit;margin-bottom:8px">
    <p class="oz-st mut" style="margin:0 0 10px;font-size:.88em;color:#b91c1c"></p>
    <div style="display:flex;justify-content:flex-end;gap:6px">
      <button type="button" class="btn oz-close">İptal</button>
      <button type="submit" class="btn primary">Giriş yap</button>
    </div>
  </form>`;
  document.body.append(dlg);
  dlg.querySelectorAll('.oz-close').forEach((b) => (b.onclick = () => dlg.close()));
  dlg.onclose = () => dlg.remove();
  const form = dlg.querySelector('form'), stEl = dlg.querySelector('.oz-st'), inp = form.elements.pw;
  form.onsubmit = async (e) => {
    e.preventDefault();
    const pw = inp.value.trim();
    if (!pw) return;
    stEl.textContent = 'Doğrulanıyor…';
    stEl.style.color = '#334155';
    form.querySelector('button[type="submit"]').disabled = true;
    try {
      await adminVerify(pw);
      setAdminPass(pw);
      dlg.close();
      onOk();
    } catch (err) {
      stEl.style.color = '#b91c1c';
      stEl.textContent = err?.message === 'yetki' ? 'Parola hatalı.' : 'Sunucuya ulaşılamadı. Tekrar deneyin.';
      form.querySelector('button[type="submit"]').disabled = false;
      inp.select();
    }
  };
  dlg.showModal();
  inp.focus();
}

function openStudentCrudDialog(item, defaultSinif, onDone) {
  document.querySelector('.oz-dlg')?.remove();
  const dlg = document.createElement('dialog');
  dlg.className = 'oz-dlg';
  dlg.style.cssText = 'border:0;border-radius:16px;padding:18px 20px;max-width:440px;width:92vw;margin:auto;box-shadow:0 18px 48px #0004;font:inherit';
  const curSinif = item?.sinif || (STD_SINIFLAR.includes(defaultSinif) ? defaultSinif : STD_SINIFLAR[0]);
  const opts = STD_SINIFLAR.includes(curSinif) ? STD_SINIFLAR : [curSinif, ...STD_SINIFLAR];
  dlg.innerHTML = `<form class="oz-crudform">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
      <h2 style="margin:0;font-size:1.15em">${item ? '📝 Öğrenciyi Düzenle' : '➕ Yeni Öğrenci Ekle'}</h2>
      <button type="button" class="btn oz-close">✕</button>
    </div>
    <label style="display:block;text-align:left;margin-bottom:8px;font-size:.92em"><b>Ad Soyad</b>
      <input type="text" name="ad" required maxlength="40" value="${esc(item?.ad || '')}" placeholder="Örn. Ayşe Yılmaz" style="width:100%;box-sizing:border-box;padding:.55em .8em;border:1px solid #9eb5cc;border-radius:10px;font:inherit;margin-top:4px">
    </label>
    <label style="display:block;text-align:left;margin-bottom:10px;font-size:.92em"><b>Sınıf / Grup</b>
      <select name="sinif" style="width:100%;box-sizing:border-box;padding:.55em .8em;border:1px solid #9eb5cc;border-radius:10px;font:inherit;margin-top:4px">
        ${opts.map((s) => `<option value="${esc(s)}"${s === curSinif ? ' selected' : ''}>${esc(s)}</option>`).join('')}
      </select>
    </label>
    <p class="oz-st mut" style="margin:0 0 10px;font-size:.88em;color:#b91c1c"></p>
    <div style="display:flex;justify-content:flex-end;gap:6px">
      <button type="button" class="btn oz-close">İptal</button>
      <button type="submit" class="btn primary">${item ? 'Kaydet' : 'Ekle'}</button>
    </div>
  </form>`;
  document.body.append(dlg);
  dlg.querySelectorAll('.oz-close').forEach((b) => (b.onclick = () => dlg.close()));
  dlg.onclose = () => dlg.remove();
  const form = dlg.querySelector('form'), stEl = dlg.querySelector('.oz-st'), adIn = form.elements.ad;
  form.onsubmit = async (e) => {
    e.preventDefault();
    const ad = adIn.value.trim(), sinif = form.elements.sinif.value;
    if (!ad) return;
    const pass = getAdminPass();
    stEl.style.color = '#334155';
    stEl.textContent = 'Kaydediliyor…';
    form.querySelector('button[type="submit"]').disabled = true;
    try {
      if (item) await adminUpdateStudent(item.id, sinif, ad, pass);
      else await adminAddStudent(sinif, ad, pass);
      dlg.close();
      onDone();
    } catch (err) {
      stEl.style.color = '#b91c1c';
      stEl.textContent =
        err?.message === 'var'
          ? 'Bu sınıfta aynı isimde başka bir öğrenci var.'
          : err?.message === 'yetki'
            ? 'Eğitmen oturumu geçersiz. Tekrar giriş yapın.'
            : 'İşlem tamamlanamadı. İsim ve bağlantıyı kontrol edin.';
      form.querySelector('button[type="submit"]').disabled = false;
    }
  };
  dlg.showModal();
  adIn.focus();
}

function openAdminPasswordDialog() {
  document.querySelector('.oz-dlg')?.remove();
  const dlg = document.createElement('dialog');
  dlg.className = 'oz-dlg';
  dlg.style.cssText = 'border:0;border-radius:16px;padding:18px 20px;max-width:400px;width:92vw;margin:auto;box-shadow:0 18px 48px #0004;font:inherit';
  dlg.innerHTML = `<form class="oz-pwform">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
      <h2 style="margin:0;font-size:1.15em">🔑 Eğitmen Parolasını Değiştir</h2>
      <button type="button" class="btn oz-close">✕</button>
    </div>
    <input type="password" name="yeni" required minlength="4" maxlength="40" placeholder="Yeni parola (en az 4 karakter)" style="width:100%;box-sizing:border-box;padding:.55em .8em;border:1px solid #9eb5cc;border-radius:10px;font:inherit;margin-bottom:8px">
    <p class="oz-st mut" style="margin:0 0 10px;font-size:.88em"></p>
    <div style="display:flex;justify-content:flex-end;gap:6px">
      <button type="button" class="btn oz-close">İptal</button>
      <button type="submit" class="btn primary">Güncelle</button>
    </div>
  </form>`;
  document.body.append(dlg);
  dlg.querySelectorAll('.oz-close').forEach((b) => (b.onclick = () => dlg.close()));
  dlg.onclose = () => dlg.remove();
  const form = dlg.querySelector('form'), stEl = dlg.querySelector('.oz-st'), inp = form.elements.yeni;
  form.onsubmit = async (e) => {
    e.preventDefault();
    const yeni = inp.value.trim();
    if (yeni.length < 4) { stEl.style.color = '#b91c1c'; stEl.textContent = 'En az 4 karakter girin.'; return; }
    stEl.style.color = '#334155';
    stEl.textContent = 'Güncelleniyor…';
    try {
      await adminChangePassword(getAdminPass(), yeni);
      setAdminPass(yeni);
      dlg.close();
    } catch (err) {
      stEl.style.color = '#b91c1c';
      stEl.textContent = err?.message === 'yetki' ? 'Eğitmen parolası doğrulanamadı.' : 'Parola güncellenemedi.';
    }
  };
  dlg.showModal();
  inp.focus();
}

let ozetFilter = '';
async function showOzet() {
  if (lesson) saveProgress();
  lesson = null;
  np.active = false;
  document.body.dataset.view = 'ozet';
  $('#crumb').textContent = 'Sınıf ilerleme özeti';
  clearTimeout(hintTimer);

  if (!ozetFilter) {
    ozetFilter =
      student?.sinif?.startsWith('Robotik') || document.referrer.includes('robot.html') ? 'robo-all' : 'pc-all';
  }
  $('#ozet').innerHTML = `<div class="oz"><h1>📊 Sınıf İlerleme Özeti</h1><p class="mut">Supabase kayıtları yükleniyor…</p></div>`;

  let cloud = null;
  try {
    await flush();
    cloud = await fetchOzet();
    if (student) {
      const me = cloud.find((x) => x.id === student.id);
      if (me) me.pc = store;
    }
  } catch {
    cloud = null;
  }

  if (document.body.dataset.view !== 'ozet') return;

  const filters = [
    ['pc-all', '💻 Bilgisayar · Tümü'],
    ['Bilgisayar · Sabah', '🌅 Bilgisayar · Sabah'],
    ['Bilgisayar · Öğlen', '☀️ Bilgisayar · Öğlen'],
    ['robo-all', '🤖 Robotik · Tümü'],
    ['Robotik · Sabah', '🌅 Robotik · Sabah'],
    ['Robotik · Öğlen', '☀️ Robotik · Öğlen'],
  ];

  let ozetQuery = '';
  const render = (focusSearch = false) => {
    const isRobo = ozetFilter.startsWith('robo') || ozetFilter.startsWith('Robotik');
    let groupList = [];
    if (!cloud) {
      groupList = isRobo ? [] : localFallbackItems();
    } else if (ozetFilter === 'pc-all') {
      groupList = cloud.filter((x) => x.sinif?.startsWith('Bilgisayar') || (!x.sinif?.startsWith('Robotik') && x.pc));
    } else if (ozetFilter === 'robo-all') {
      groupList = cloud.filter((x) => x.sinif?.startsWith('Robotik') || (!x.sinif?.startsWith('Bilgisayar') && x.robo));
    } else {
      groupList = cloud.filter((x) => x.sinif === ozetFilter);
    }

    const qNorm = ozetQuery.trim().toLocaleLowerCase('tr');
    const list = qNorm ? groupList.filter((x) => x.ad.toLocaleLowerCase('tr').includes(qNorm)) : groupList;

    const allCore = LESSONS.filter((l) => !l.link && !l.optional);
    const totalGoal = isRobo ? 32 : allCore.length || 1;
    const counts = groupList.map((x) => {
      if (isRobo) {
        const rb = x.robo || {};
        let n = 0;
        for (let no = 1; no <= 32; no++) if (rb[no]?.done) n++;
        return n;
      }
      const st = x.pc || {};
      return allCore.filter((l) => isDone(l, st)).length;
    });
    const activeCount = counts.filter((n) => n > 0).length;
    const avgPct = counts.length ? Math.round((counts.reduce((a, b) => a + b, 0) / (counts.length * totalGoal)) * 100) : 0;
    const maxDone = counts.length ? Math.max(...counts) : 0;

    const isAdmin = !!cloud && !!getAdminPass();
    const tableHtml = isRobo ? roboOzetTable(list, isAdmin) : pcOzetTable(list, isAdmin);
    const filterTitle = filters.find(([id]) => id === ozetFilter)?.[1] || ozetFilter;

    $('#ozet').innerHTML = `<div class="oz">
      <div class="oz-head">
        <div class="oz-title">
          <h1>📊 Sınıf İlerleme Özeti <span class="oz-badge${cloud ? '' : ' off'}">${cloud ? '🟢 Canlı Supabase' : '⚠️ Yerel Kayıt'}</span>${isAdmin ? ' <span class="oz-badge">🔓 Eğitmen Modu</span>' : ''}</h1>
          <p class="mut" style="margin:0">${isAdmin ? 'Öğrenci ekleyebilir, isim/sınıf düzeltebilir (📝), silebilir (🗑️) veya hafta hafta işaretleyebilirsiniz (✏️).' : 'Sınıf ilerlemesini görüntüleyin. Düzenleme, isim düzeltme ve silme için <b>🔒 Eğitmen Girişi</b> yapın.'}</p>
        </div>
        <div class="oz-btns">
          ${cloud && !isAdmin ? '<button type="button" class="btn primary" id="ozAdminIn">🔒 Eğitmen Girişi</button>' : ''}
          ${isAdmin ? '<button type="button" class="btn primary" id="ozAddStu">➕ Öğrenci Ekle</button><button type="button" class="btn" id="ozPass">🔑 Parola</button><button type="button" class="btn" id="ozAdminOut">🔓 Çıkış</button>' : ''}
          <button type="button" class="btn" id="ozReload">🔄 Yenile</button>
          ${tableHtml ? '<button type="button" class="btn" id="ozPrint">🖨 Yazdır</button>' : ''}
          <a class="btn" href="#">💻 Bilgisayar</a>
          <a class="btn" href="robot.html">🤖 Robo</a>
        </div>
      </div>

      <div class="oz-kpis">
        <div class="oz-kpi"><small>Grup Mevcudu</small><b>${groupList.length} öğrenci</b></div>
        <div class="oz-kpi"><small>Derse Başlayan</small><b>${activeCount} / ${groupList.length}</b></div>
        <div class="oz-kpi"><small>Sınıf Ortalaması</small><b>%${avgPct}</b><div class="oz-bar"><i style="width:${avgPct}%"></i></div></div>
        <div class="oz-kpi"><small>${isRobo ? 'En İleri Bölüm' : 'En İleri Ders'}</small><b>${maxDone} / ${totalGoal}</b></div>
      </div>

      <div class="oz-controls">
        <div class="oz-tabs" role="tablist" aria-label="Grup filtresi">
          ${filters
            .map(([id, label]) => {
              const count = cloud
                ? id === 'pc-all'
                  ? cloud.filter((x) => x.sinif?.startsWith('Bilgisayar') || (!x.sinif?.startsWith('Robotik') && x.pc)).length
                  : id === 'robo-all'
                    ? cloud.filter((x) => x.sinif?.startsWith('Robotik') || (!x.sinif?.startsWith('Bilgisayar') && x.robo)).length
                    : cloud.filter((x) => x.sinif === id).length
                : 0;
              return `<button type="button" class="btn${ozetFilter === id ? ' primary' : ''}" data-ozf="${esc(id)}">${label}${cloud ? ` <span>(${count})</span>` : ''}</button>`;
            })
            .join('')}
        </div>
        <input type="search" class="oz-search" id="ozSearch" placeholder="🔍 Öğrenci ara…" value="${esc(ozetQuery)}" aria-label="Öğrenci ara">
      </div>

      <div class="oz-legend">
        <span><i class="oz-dot full"></i> Hafta tamamlandı</span>
        <span><i class="oz-dot part"></i> Devam ediyor</span>
        <span><i class="oz-dot none"></i> Başlanmadı</span>
      </div>

      ${
        tableHtml
          ? `<div class="oz-wrap">${tableHtml}</div>`
          : `<p class="mut"><b>${esc(filterTitle)}</b> grubunda eşleşen öğrenci yok.</p>`
      }
    </div>`;

    const sIn = $('#ozSearch');
    if (sIn) {
      if (focusSearch) {
        sIn.focus();
        sIn.setSelectionRange(sIn.value.length, sIn.value.length);
      }
      sIn.oninput = () => {
        ozetQuery = sIn.value;
        render(true);
      };
    }

    $('#ozet').querySelectorAll('[data-ozf]').forEach((b) => {
      b.onclick = () => {
        ozetFilter = b.dataset.ozf;
        render();
      };
    });
    const admIn = $('#ozAdminIn');
    if (admIn) admIn.onclick = () => openAdminLogin(() => render());
    const admOut = $('#ozAdminOut');
    if (admOut) admOut.onclick = () => { setAdminPass(''); render(); };
    const addBtn = $('#ozAddStu');
    if (addBtn) {
      addBtn.onclick = () => {
        const defCls = ozetFilter === 'robo-all' ? 'Robotik · Sabah' : ozetFilter === 'pc-all' ? 'Bilgisayar · Sabah' : ozetFilter;
        openStudentCrudDialog(null, defCls, () => showOzet());
      };
    }
    const pwBtn = $('#ozPass');
    if (pwBtn) pwBtn.onclick = () => openAdminPasswordDialog();

    $('#ozet').querySelectorAll('[data-ozedit]').forEach((b) => {
      b.onclick = () => {
        if (!getAdminPass()) return openAdminLogin(() => render());
        const item = cloud?.find((x) => x.id === b.dataset.ozedit);
        if (item) openOzetEditor(item, isRobo, () => render());
      };
    });
    $('#ozet').querySelectorAll('[data-ozstu]').forEach((b) => {
      b.onclick = () => {
        if (!getAdminPass()) return openAdminLogin(() => render());
        const item = cloud?.find((x) => x.id === b.dataset.ozstu);
        if (item) openStudentCrudDialog(item, item.sinif, () => showOzet());
      };
    });
    $('#ozet').querySelectorAll('[data-ozdel]').forEach((b) => {
      b.onclick = async () => {
        if (!getAdminPass()) return openAdminLogin(() => render());
        const item = cloud?.find((x) => x.id === b.dataset.ozdel);
        if (!item) return;
        if (!confirm(`“${item.ad}” (${item.sinif}) kaydını ve tüm ilerlemesini kalıcı olarak silmek istiyor musunuz?`)) return;
        try {
          await adminDeleteStudent(item.id, getAdminPass());
          showOzet();
        } catch (err) {
          alert(err?.message === 'yetki' ? 'Eğitmen parolası geçersiz. Tekrar giriş yapın.' : 'Silme işlemi başarısız oldu.');
        }
      };
    });
    $('#ozReload').onclick = () => showOzet();
    const pr = $('#ozPrint');
    if (pr) {
      pr.onclick = () => {
        $('#printCard').innerHTML = `<h1>📊 Sınıf İlerleme Özeti · ${esc(filterTitle)}</h1><p>${new Date().toLocaleDateString('tr-TR')}</p>${tableHtml}`;
        print();
      };
    }
  };

  render();
}

function showHome(w = null) {
  homeWeek = w;
  if (lesson) saveProgress();
  lesson = null;
  np.active = false;
  document.body.dataset.view = 'home';
  $('#crumb').textContent = '';
  clearTimeout(hintTimer);
  renderHome();
}

// ---- Ana sayfa: Yolculuk haritası. Haftaya tıklanınca (#hafta/N) yalnızca o haftanın dersleri görünür ----
let homeWeek = null;
const WEEK_HUES = [210, 265, 330, 25, 200, 45, 300, 175, 230, 220, 140, 15, 190, 0, 160];
const weekIcon = (w) => weekIcons[w.no];
const weekHue = (w) => (w.no ? WEEK_HUES[(w.no - 1) % WEEK_HUES.length] : 50);
const realLessons = (w) => w.lessons.filter((l) => !l.link && !l.optional);
const isDone = (l, st=store) => !!st.lessons?.[l.id]?.done || !!(l.exam && st.logs?.[l.id]?.some(a=>a.score>=70));
const weekOf = (l) => WEEKS.findIndex((w) => w.lessons.includes(l));
const weekName = (w) => (w.no ? `${w.no}. hafta` : 'Ek dersler');

function siradaki() {
  const all = LESSONS.filter((l) => !l.link && !l.optional);
  const going = all.find((l) => !isDone(l) && !store.lessons[l.id]?.reported && store.lessons[l.id]?.step > 0);
  if (going) return { l: going, going: true };
  return { l: all.find((l) => !isDone(l)), going: false };
}

// Haftaların özeti: tasarımların hepsi bunu kullanır
function weekInfo() {
  return WEEKS.map((w, i) => {
    const ls = realLessons(w);
    const n = ls.filter(l=>isDone(l)).length;
    return { w, i, n, total: ls.length, full: ls.length > 0 && n === ls.length, pct: ls.length ? (n / ls.length) * 100 : 0, hue: weekHue(w), icon: weekIcon(w), name: weekName(w), title: w.title, href: `#hafta/${i}` };
  });
}

// "Kaldığınız yer" bilgisi
function devamInfo() {
  const nx = siradaki();
  const all = LESSONS.filter((l) => !l.link && !l.optional);
  const nDone = all.filter(l=>isDone(l)).length;
  if (!nx.l) return { bitti: true, nDone, total: all.length };
  const w = WEEKS[weekOf(nx.l)];
  const p = store.lessons[nx.l.id];
  return {
    nDone, total: all.length, href: `#ders/${nx.l.id}`, icon: lessonIcon(nx.l), title: nx.l.title, hue: weekHue(w), wi: weekOf(nx.l),
    label: nx.going ? 'Kaldığınız yer' : nDone ? 'Sıradaki ders' : 'İlk dersiniz',
    sub: `${weekName(w)} · ${nx.going ? `Adım ${p.step + 1} / ${nx.l.steps.length}` : `yaklaşık ${nx.l.minutes} dakika`}`,
    go: p?.reported ? 'Karne ve tekrar' : nx.going ? 'Devam et' : 'Başla',
  };
}

// Bir haftanın içindeki ders (bütün tasarımlarda aynı yapı, görünüşü CSS belirler)
function lessonItem(l, no) {
  const desc = esc(l.desc);
  const head = `<span class="li-no">${no}</span><span class="li-ic">${lessonIcon(l)}</span><div class="li-tx"><h3>${l.title}</h3><p title="${desc}">${l.desc}</p></div>`;
  if (l.link) return `<article class="li link">${head}<div class="li-alt"><span class="tag">3B gezinti</span><a class="btn" href="${l.link}">Aç</a></div></article>`;
  const p = store.lessons[l.id];
  const total = l.steps.length;
  const sc = l.test && Object.keys(p?.stats || {}).length && testScore(l);
  let status = `<span class="tag">~${l.minutes} dk</span>`;
  let btn = `<a class="btn primary" href="#ders/${l.id}">Başla</a>`;
  const last = store.logs?.[l.id]?.at(-1);
  if (l.optional) {
    status = '<span class="tag">İsteğe bağlı</span>';
    btn = `<a class="btn" href="#ders/${l.id}" data-restart="${l.id}">Çalışmayı aç</a>`;
  } else if (l.exam && last && p?.reported) {
    status = `<span class="tag ${last.score>=70?'ok':'yarim'}">Son puan ${last.score}/100</span>`;
    btn = `<a class="btn" href="#ders/${l.id}">Karne</a><a class="btn primary" href="#ders/${l.id}" data-restart="${l.id}">Tekrar dene</a>`;
  } else if (last?.wpm != null) {
    status = `<span class="tag ok">⌨ ${last.wpm} kelime/dk</span>`;
    btn = `<a class="btn" href="#ders/${l.id}" data-restart="${l.id}">↻ Yeniden ölç</a>`;
  } else if (p?.done) {
    status = `<span class="tag ok">✔ ${sc ? `Puan: ${sc.right} / ${sc.total}` : 'Bitti'}</span>`;
    btn = `<a class="btn" href="#ders/${l.id}" data-restart="${l.id}">↻ Tekrar</a>`;
  } else if (p?.step > 0) {
    status = `<span class="tag yarim">Adım ${p.step + 1} / ${total}</span>`;
    btn = `<a class="btn primary" href="#ders/${l.id}">Devam</a>`;
  }
  return `<article class="li${!l.optional && isDone(l) ? ' done' : ''}">${head}<div class="li-alt">${status}${btn}</div></article>`;
}

function weekPage(i) {
  const w = WEEKS[i];
  const info = weekInfo()[i];
  const prev = WEEKS[i - 1], next = WEEKS[i + 1];
  return `<div class="wk" style="--h:${info.hue}">
    <div class="wk-bar"><span class="wk-ad">${info.icon} ${info.name}: ${w.title}</span><a class="geri" href="#">‹ Bütün haftalar</a></div>
    <div class="wk-body"><div class="wk-bas"><span class="wk-ic">${info.icon}</span><div><small>${info.name}</small><h2>${w.title}</h2><span class="wk-say">${info.total} dersten <b>${info.n}</b> tanesi bitti</span></div></div>
    <div class="wk-ler">${w.lessons.filter(l=>!l.optional).map((l, k, list) => (l.section && l.section!==list[k-1]?.section ? `<h2 class="ofis-level">${l.section}</h2>` : "") + lessonItem(l, k + 1)).join('')}</div>
    ${w.lessons.some(l=>l.optional)?`<details class="exam-home"><summary>🏠 Evde çalışma · İsteğe bağlı</summary><p>Her çalışmanın yönergelerini izleyin. Bu bölüm puanı ve ilerleme yüzdesini etkilemez.</p><div class="wk-ler">${w.lessons.filter(l=>l.optional).map(l=>lessonItem(l,'·')).join('')}</div></details>`:''}
    <div class="wnav">${prev ? `<a class="btn" href="#hafta/${i - 1}">‹ ${weekName(prev)}</a>` : ''}<span class="sp"></span>${next ? `<a class="btn primary" href="#hafta/${i + 1}">Sonraki: ${weekName(next)} ›</a>` : ''}</div></div>
  </div>`;
}

const hello = () => (who ? `Hoş geldiniz, ${esc(who)}!` : 'Hoş geldiniz!');
const safeNote = 'Burası bir <b>alıştırma bilgisayarı</b>. Rahat olun: hiçbir şey bozulmaz.';

// Kıvrılan yol üstünde duraklar. Yerler yazı boyuna göre (em) hesaplanır: A düğmesiyle yazı büyüyünce
// satırlar da büyür, sığmazsa bir satırdaki durak sayısı azalır; böylece etiketler üst üste binmez.
const OK_SVG = '<svg class="yh-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function yolMap(W, D) {
  const fs = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fs')) || 20;
  const narrow = matchMedia('(max-width: 760px)').matches;
  const labelEm = narrow ? 8 : 11;
  const avail = Math.min($('#home').clientWidth || innerWidth, 68 * fs) - (narrow ? 1.6 : 2.8) * fs;
  const per = Math.max(1, Math.min(4, Math.floor(avail / ((labelEm + 0.4) * fs))));
  // Dikey ölçüler em cinsinden (×100 SVG birimi); yatay ölçüler genişliğin binde biri
  const rowEm = 10.5, topEm = 7.5, colW = 1000 / per;
  const pts = W.map((x, k) => {
    const r = Math.floor(k / per), c = k % per;
    return { x: colW / 2 + colW * (r % 2 ? per - 1 - c : c), y: topEm + rowEm * r, r };
  });
  const last = pts.at(-1);
  const dir = last.r % 2 ? -1 : 1; // son satırda yol hangi yöne gidiyor
  const end = { x: Math.max(40, Math.min(960, last.x + dir * (per > 1 ? colW / 2 : 0))), y: last.y + (per > 1 ? 0 : rowEm * 0.6) };
  const u = (v) => (v * 100).toFixed(0);
  // Yolun ucu başlangıç bayrağının merkezinde, haritanın içinde kalır.
  const start = { x: colW * (per === 1 ? 0.22 : 0.17), y: 1.65 };
  const first = pts[0];
  let d = `M ${start.x} ${u(start.y)} C ${start.x} ${u(first.y - 1)}, ${start.x} ${u(first.y)}, ${first.x} ${u(first.y)}`;
  for (let k = 1; k < pts.length; k++) {
    const a = pts[k - 1], b = pts[k];
    if (a.r === b.r) d += ` L ${b.x} ${u(b.y)}`;
    else { const s = per > 1 ? (a.r % 2 ? -1 : 1) : (a.r % 2 ? -1 : 1); const bx = per > 1 ? 140 : 260; d += ` C ${a.x + s * bx} ${u(a.y)}, ${b.x + s * bx} ${u(b.y)}, ${b.x} ${u(b.y)}`; }
  }
  d += ` L ${end.x} ${u(end.y)}`;
  const H = last.y + 6;
  const cur = D.bitti ? -1 : D.wi;
  return `<div class="yh-map" style="height:${H}em"><svg viewBox="0 0 1000 ${u(H)}" preserveAspectRatio="none" aria-hidden="true"><path class="yh-yol" d="${d}"/><path class="yh-cizgi" d="${d}"/></svg>
    <span class="yh-start" style="left:${start.x / 10}%;top:${start.y}em">
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path fill="#ffdf62" d="M12 8c8-5 10 5 21 0l-4 7 4 6c-10 5-14-5-21 0Z"/>
        <path d="M12 7v26m-4 0h9" stroke="white" stroke-width="3" stroke-linecap="round"/>
      </svg>
      <span>Başlangıç</span>
    </span>
    ${W.map((x, k) => `<a class="yh-d${x.full ? ' full' : ''}${k === cur ? ' cur' : ''}" href="${x.href}" style="left:${pts[k].x / 10}%;top:${pts[k].y}em;--h:${x.hue}" title="${esc(x.title)}">
      ${k === cur ? '<span class="yh-flag">Buradasınız</span>' : ''}<span class="yh-top">${x.icon}${x.full ? OK_SVG : ''}</span><span class="yh-lb"><small>${x.name}${x.full ? ' · bitti' : ''}</small><span class="t3">${x.title}</span></span><span class="yh-say">${x.n} / ${x.total} ders</span></a>`).join('')}
    <span class="yh-bit" style="left:${end.x / 10}%;top:${end.y}em" title="Kursun sonu"><span>🏁</span></span></div>`;
}
const yolDevam = (D) => (D.bitti ? `<div class="yh-dv"><b>🏁 Yolculuk bitti, tebrikler! Bütün ${D.total} dersi bitirdiniz.</b></div>`
  : `<a class="yh-dv" href="${D.href}"><span class="yh-dv-ic">${D.icon}</span><span><small>${D.label}</small><b>${D.title}</b><span class="yh-dv-alt">Bütün kurs: ${D.nDone} / ${D.total} ders bitti</span></span><span class="yh-go">${D.go} ›</span></a>`);

const searchAliases = new Map([
  ['takvim-randevu', 'ajanda'],
  ['donatilar', 'Sticky Notes'],
  ['banka-hesap', 'e-banka ebanka internet bankacılığı'],
  ['fatura-ode', 'e-banka ebanka internet bankacılığı'],
  ['fare2', 'sağ tıklama sağ tuş'],
]);
const searchText = (text) => text.normalize('NFC').toLocaleLowerCase('tr-TR').normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^a-z0-9]+/g, ' ').trim();
const searchableWeeks = WEEKS.map((week, i) => ({
  title: week.title, label: weekName(week), href: `#hafta/${i}`, titleText: searchText(week.title),
}));
const searchableLessons = WEEKS.flatMap((week) => week.lessons.map((l) => ({
  title: l.title, desc: l.desc, label: weekName(week), href: l.link || `#ders/${l.id}`,
  titleText: searchText(l.title), descText: searchText(l.desc || ''), aliasText: searchText(searchAliases.get(l.id) || ''),
})));

function homeHarita() {
  return `<div class="harita"><div class="yh-ust"><div><h1>${hello()}</h1><p>${safeNote} Yol 1. haftadan başlar; bir durağa tıklayın.</p>
    <form id="yh-search" role="search" aria-label="Ders arama">
      <label for="yh-query">Ders ara</label>
      <div><input id="yh-query" type="text" inputmode="search" autocomplete="off" placeholder="Örn. PDF, ajanda">
        <button type="button" id="yh-clear" hidden>Temizle</button></div>
    </form></div><div id="yh-devam"></div></div>
    <p id="yh-search-status" role="status"></p>
    <ul id="yh-results" hidden></ul>
    <div id="yh-map"></div></div>`;
}

function searchHome() {
  const value = $('#yh-query').value;
  const active = !!value.trim();
  $('#yh-clear').hidden = !value;
  $('#yh-map').hidden = active;
  $('#yh-devam').hidden = active;
  const results = $('#yh-results');
  const query = searchText(value);
  const matches = [], descriptions = [];
  if (query) {
    for (const entry of searchableLessons) {
      if (entry.titleText.includes(query) || entry.aliasText.includes(query)) matches.push(entry);
      else if (entry.descText.includes(query)) descriptions.push(entry);
    }
    matches.push(...descriptions, ...searchableWeeks.filter((entry) => entry.titleText.includes(query)));
  }
  results.hidden = !matches.length;
  results.innerHTML = matches.map(({ href, title, label, desc }) => `<li><a href="${esc(href)}">
    <small>${esc(label)}</small><strong>${esc(title)}</strong>${desc ? `<span>${esc(desc)}</span>` : ''}</a></li>`).join('');
  $('#yh-search-status').textContent = active
    ? (matches.length ? `${matches.length} sonuç` : 'Sonuç bulunamadı. Başka bir kelime deneyin.')
    : '';
}

function renderHome() {
  const home = $('#home');
  home.dataset.hafta = homeWeek != null ? '1' : '';
  if (homeWeek != null) {
    home.innerHTML = weekPage(homeWeek);
    home.scrollTop = 0;
    return;
  }
  if (!$('#yh-search')) {
    home.innerHTML = homeHarita();
    const query = $('#yh-query');
    $('#yh-search').onsubmit = (e) => e.preventDefault();
    query.oninput = searchHome;
    $('#yh-clear').onclick = () => {
      query.value = '';
      searchHome();
      query.focus();
    };
  }
  const devam = devamInfo();
  $('#yh-devam').innerHTML = yolDevam(devam);
  const {buro,magaza,site,muhasebe,otel} = profile.read().sim || {};
  const cards = [
    ['buro', 'Yıldız Ticaret', 'Büro personeli', buro],
    ['magaza', 'Çınar Market', 'Mağaza sorumlusu', magaza],
    ['site', 'Çamlık Sitesi', 'Apartman ve site yöneticisi', site],
    ['muhasebe', 'Ufuk Ofis', 'Ön muhasebe', muhasebe],
    ['otel', 'Mavi Kıyı Otel', 'Otel resepsiyonu', otel],
  ].map(([key,brand,role,state]) => {
    const monthly=['site','muhasebe','otel'].includes(key);
    const finished = state?.days.length === (monthly?20:5) || (key === 'buro' && pilotComplete(state));
    return `<a class="job-card ${key}" href="#is/${key}"><span><b>${role}</b>
      <small>${brand} · ${esc(monthly ? siteStatus(state,key) || '20 iş günü · 4 hafta' : officeStatus(state,key==='magaza') || '5 iş günü')}</small></span>
      <strong>${finished ? 'Özeti gör' : state ? 'Devam et' : 'İşe başla'} →</strong></a>`;
  }).join('');
  const card = `<section class="job-list"><h2>İş Hayatı Simülasyonu</h2>${cards}</section>`;
  const map = yolMap(weekInfo(), devam);
  const ready = WEEKS.find(w => w.no === 20).lessons.filter(l => !l.optional && !l.link).every(l => isDone(l));
  $('#yh-map').innerHTML = ready || buro || magaza || site || muhasebe || otel ? card + map : map + card;
}


$('#home').addEventListener('click', (e) => {
  const r = e.target.closest('[data-restart]');
  if (!r) return;
  e.preventDefault();
  const id = r.dataset.restart;
  if (!LESSONS.find(l=>l.id===id)?.optional) delete store.lessons[id];
  else if (store.lessons[id]) store.lessons[id].step=0;
  persist();
  if (lesson?.id === id) lesson = null;
  if (location.hash === '#ders/' + id) route(); else location.hash = '#ders/' + id;
});

function openLesson(l) {
  if (lesson === l) return;
  if (lesson) saveProgress();
  if (step && ctx) { try { step.leave?.(ctx); } catch (err) { console.error(err); } }
  step = null;
  ctx = null;
  const oldScene = $('#scene');
  oldScene.replaceChildren();
  oldScene.className = '';
  delete oldScene.dataset.mode;
  delete oldScene.dataset.camera;
  lesson = l;
  late = [];
  if (l.exam) {
    const p = store.lessons[l.id] ||= {};
    if (p.variant == null) {
      const prev = store.logs?.[l.id]?.at(-1)?.variant;
      p.variant = Math.floor(Math.random()*12000);
      if (prev != null && (p.variant%3 === prev%3 || p.variant%80 === prev%80)) p.variant=prev+1;
    }
    l.prepare(p.variant);
    base = null;
  }
  const stage = l.stage || 'notepad';
  document.body.dataset.view = 'lesson';
  document.body.dataset.stage = stage;
  setMini(false);
  // Telefonda bir kez: dersler bilgisayar için yapıldı
  if (matchMedia('(max-width: 640px)').matches && !sessionStorage.getItem('telNot')) {
    $('#telNot').hidden = false;
    $('#telNot button').onclick = () => { $('#telNot').hidden = true; sessionStorage.setItem('telNot', '1'); };
  }
  document.body.classList.toggle('with-kb', stage === 'notepad' || !!l.keyboard);
  $('#crumb').textContent = l.title;
  $('#dots').hidden = !!l.stepPicker;
  $('#dots').innerHTML = l.stepPicker ? '' : l.steps.map((s, i) => `<button type="button" data-i="${i}" title="${esc(s.title)}"></button>`).join('');
  const p = store.lessons[l.id] || {};
  const restarting = l.restartOnResume && !p.reported && !p.done &&
    (p.step > 0 || p.max > 0 || Object.keys(p.stats || {}).length > 0);
  if (restarting || l.progressVersion) {
    // Eski sürümdeki yarım ders kaydı yeni adım sırasına taşınamaz.
    if (restarting || (p.version !== l.progressVersion && !p.done)) {
      p.step = 0;
      p.max = 0;
      p.stats = {};
      delete p.hintAt;
    }
    if (l.progressVersion) p.version = l.progressVersion;
    store.lessons[l.id] = p;
    persist();
  }
  np.active = stage === 'notepad';
  if (stage === 'notepad') {
    np.setState(p.np);
    $('#pano .ptext').textContent = np.clip;
    $('#pano').classList.toggle('empty', !np.clip);
  }
  if (stage === 'desktop') {
    // Masaüstü görünür olduktan sonra kurulmalı ki boyutlar doğru ölçülsün
    requestAnimationFrame(() => {
      if (lesson !== l) return;
      getDesk().reset(l.desktop || {});
      if (l.restartOnResume) base = null;
      l.setup?.(ctxBase());
      startAt(p);
      if (restarting) msg('note', `Benzetimdeki dosyalar yeniden açılışta sıfırlandığı için ${l.parkur ? 'parkur' : 'ders'} baştan başladı.`);
    });
  } else {
    l.setup?.(ctxBase());
    startAt(p);
  }
}

function startAt(p) {
  if(lesson.exam && p.reported) return showStep(lesson.steps.length-1,true);
  if(lesson.exam && p.stats?.[p.step]) return showStep(p.step+1,true);
  showStep(Math.min(p.step || 0, lesson.steps.length - 1), (p.step || 0) > 0);
}

// Adımların kullandığı ortak bağlam: ders boyunca aynı kalır (L: derse özel veriler)
let base = null;
function ctxBase() {
  if (!base || base.lesson !== lesson) {
    const id = lesson.id;
    // log: ders tekrarlansa da silinmeyen ölçüm geçmişi (ör. yazma hızı), öğrencinin profilinde saklanır
    base = { lesson, L: {}, np, kb, get d() { return desk; },
      get logs() { return store.logs?.[id] || []; },
      log: (entry) => { ((store.logs ||= {})[id] ||= []).push({ at: Date.now(), ...entry }); persist(); } };
  }
  return base;
}

// ---- Adımlar ----
// Öğrenci "Devam"a basmadan sonraki adımın işini yapmış olabilir (ör. tarayıcının izin sorusunu hemen cevaplamak).
// Bitmiş adımda, tamamlanmadan kısa süre sonra gelen olaylar saklanır ve yeni adım açılınca ona da gösterilir;
// böyle sonraki adım "yaptığım iş sayılmadı" diye takılıp kalmaz.
let doneAt = 0;
let late = [];
const LATE_MIN = 250, LATE_MAX = 120000;

function showStep(i, resumed = false) {
  clearTimeout(hintTimer);
  if (step && ctx) { try { step.leave?.(ctx); } catch (err) { console.error(err); } }
  const now = performance.now();
  const carry = lesson.stage === 'desktop' && !resumed && i === idx + 1 ? late.filter((e) => now - e.t < LATE_MAX) : [];
  late = [];
  hideGuide(false);
  idx = i;
  step = lesson.steps[i];
  done = false;
  stepStart = now;
  stepWarns = 0;
  const stepCtx = ctx = Object.assign(Object.create(ctxBase()), {
    s: {},
    resumed,
    warn: (h) => { stepWarns++; msg('warn', h); },
    note: (h) => msg('note', h),
    complete: () => { if (ctx === stepCtx && lesson === stepCtx.lesson && !done) complete(); },
    emit: (type, data = {}) => onEvent({ type, ...data }),
  });
  const total = lesson.steps.length;
  $('#stepNo').textContent = `Adım ${i + 1} / ${total}`;
  $('#bar i').style.width = ((i + 1) / total * 100) + '%';
  const p = (store.lessons[lesson.id] ||= {});
  p.max = Math.max(p.max || 0, i);
  $('#dots').querySelectorAll('button').forEach((bt, j) => {
    bt.classList.toggle('cur', j === i);
    bt.classList.toggle('seen', j <= p.max);
  });

  const missing = step.final && !lesson.exam ? missingSteps(lesson, p) : [];
  $('#stepTitle').textContent = missing.length ? 'Ders özeti' : step.title;
  let body = missing.length ? '' : typeof step.html === 'function' ? step.html(ctx) : step.html || '';
  if (step.target) body += `<div class="target">${esc(step.target)}</div>`;
  if (lesson.exam && step.points) body += `<p class="mut">${step.points} puan · İpucuyla ${Math.round(step.points*.8)} puan</p>`;
  if (step.final) body += lesson.exam ? examCard(p) : finalHtml(missing);
  $('#stepBody').innerHTML = body;
  if (lesson.stepPicker) {
    const label = document.createElement('label');
    label.className = 'step-picker';
    label.textContent = lesson.stepPicker;
    const select = document.createElement('select');
    lesson.steps.forEach((s,j) => select.add(new Option((j+1)+'. '+(s.pickerLabel || s.title),j)));
    select.value = String(i);
    select.onchange = () => skipTo(Number(select.value));
    label.append(select);
    $('#stepBody').prepend(label);
  }
  if(step.workshop) {
    const current=step;
    const button=document.createElement('button');
    button.className='btn'; button.type='button'; button.textContent='Görev penceresini aç';
    const open=()=>{
      if(ctx!==stepCtx)return;
      const win=desk.find('workshop');
      if(win){desk.ensure('workshop');return;}
      desk.open('workshop',{title:current.title,mount:el=>current.workshop(el,stepCtx)});
    };
    button.onclick=open;
    $('#stepBody').append(button);
    open();
  }
  if (step.activity) {
    const panel=document.createElement('div');
    $('#stepBody').append(panel);
    step.activity(panel,ctx);
  }
  const parts = [];
  if (step.mouse) parts.push(`<span class="mouse">${step.mouse}</span>`);
  if (step.combo) parts.push(`<span class="keys">${step.combo.map((c) => `<kbd class="cap" data-code="${c}">${keyLabel(c)}</kbd>`).join('<b>+</b>')}</span>`);
  $('#combo').innerHTML = parts.join('');
  $('#combo').hidden = !parts.length;
  $('#hint').innerHTML = step.hint ? '<b>İpucu:</b> ' + step.hint : '';
  $('#hint').hidden = true;
  $('#hintBtn').hidden = !step.hint;
  msg('', '');
  kb.want([...(step.combo || []), ...(step.keys || [])]);
  touch.want(step.combo || [], step.keys || []);
  $('#combo .keys')?.addEventListener('click', () => touch.press(step.combo));

  const info = !isRequiredStep(step);
  $('#next').hidden = !info || !!step.final;
  $('#next').textContent = step.nextLabel || (i === 0 ? 'Başlayalım' : 'Devam');
  if (lesson.exam && i === lesson.steps.length-2) $('#next').textContent='Karneyi gör';
  $('#manual').hidden = !step.manual;
  $('#manual').textContent = step.manual || '';
  $('#prev').disabled = i === 0 || !!lesson.exam;
  $('#dots').inert = !!lesson.exam;
  $('#skip').textContent = lesson.exam ? 'Geç (0 puan)' : 'Adımı geç';
  $('#skip').title = lesson.exam ? 'Bu görevden puan almadan ilerle' : 'Algılanmadıysa bir sonraki adıma geçer';
  $('#skip').hidden = info;
  document.body.classList.toggle('waiting', !info);
  if (info) { done = true; doneAt = now; }

  const activeStage = step.scene ? 'scene' : (lesson.stage || 'notepad');
  document.body.dataset.stage = activeStage;
  np.active = activeStage === 'notepad';
  const sc = $('#scene');
  sc.replaceChildren();
  sc.className = '';
  if (activeStage === 'scene') {
    try { (step.scene || lesson.scene)?.(sc, ctx); } catch (err) { console.error(err); }
  }
  try { step.setup?.(ctx); } catch (err) { console.error(err); }
  for (const e of carry) {
    if (done || !step.on) break;
    let ok = false;
    try { ok = step.on(e.ev, ctx); } catch (err) { console.error(err); }
    if (ok) complete();
  }
  if (step.final && !missing.length && !lesson.exam && !lesson.optional) finish();
  if (step.hint && !lesson.exam) hintTimer = setTimeout(() => { if (!done) $('#hint').hidden = false; }, HINT_DELAY);
  $('#guide').scrollTop = $('#guideText').scrollTop = 0;
  saveProgress();
  if (!info && activeStage === 'notepad') {
    if (touch.focusNote) touch.focusNote();
    else np.focus();
  }
  if (activeStage === 'desktop' && desk && !step.activity) setTimeout(() => { if(ctx===stepCtx && !document.activeElement?.closest('#guide .atolye')) desk.refocus(); }, 80);
  // Koşul zaten sağlanmışsa (ör. pencere zaten açık) adım hemen tamamlansın
  // Bu arada başka adıma geçildiyse (ör. hızlı çift tıklama) eski adımın koşuluna bakılmaz
  const s = step;
  if (s.check) setTimeout(() => { if (!done && s === step && s === lesson?.steps[idx] && s.check(ctx)) complete(); }, 60);
}

function stepRecord(p) {
  const record = {t: Math.round((performance.now()-stepStart)/1000), w:stepWarns};
  if (lesson.exam) record.h = p.hintAt === idx;
  return record;
}

function complete() {
  done = true;
  doneAt = performance.now();
  clearTimeout(hintTimer);
  const p = store.lessons[lesson.id];
  (p.stats ||= {})[idx] = stepRecord(p);
  if(lesson.exam) {
    $('#hintBtn').hidden = true;
    persist();
  }
  const d = typeof step.done === 'function' ? step.done(ctx) : step.done;
  msg('ok', '<b>✔ Aferin!</b> ' + (d || ''));
  $('#next').hidden = false;
  $('#skip').hidden = true;
  $('#manual').hidden = true;
  document.body.classList.remove('waiting');
  kb.want([]);
  touch.want();
  chime();
  saveSoon();
  if (document.body.classList.contains('guide-hidden')) hideGuide(false);
  reveal($('#guideText').clientHeight ? $('#msg') : $('#next'));
}

// Küçük ekranlarda mesaj ve Devam düğmesi rehber panelinin altında kalmasın
const reveal = (el) => requestAnimationFrame(() => el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));

function msg(kind, html) {
  const m = $('#msg');
  m.className = kind;
  m.innerHTML = html;
  m.hidden = !html;
  if (html && kind !== 'ok') { m.classList.remove('pop'); void m.offsetWidth; m.classList.add('pop'); reveal(m); }
}

const fmtTime = (t) => (t >= 60 ? `${Math.floor(t / 60)} dk ${t % 60} sn` : `${t} sn`);

function examCard(p) {
  const r=examResult(lesson,p);
  const w=WEEKS[weekOf(lesson)];
  if (!p.reported) {
    p.reported=true;
    p.done=r.score>=70;
    ctx.log({variant:p.variant,score:r.score,completed:r.completed,count:r.rows.length,hints:r.hints,warnings:r.warnings,seconds:r.seconds});
    if(p.done)chime();
  }
  const review = new Set(r.rows.flatMap((x,i) => x.earned<x.max || x.w ? [lesson.steps[i+1].review] : []));
  const links = [...review].map(id => w.lessons.find(l=>l.id===id)).filter(Boolean);
  return `<p>${esc(who || 'Misafir')} · ${w.no}. hafta</p>
    <div class="exam-score ${r.score>=70?'pass':''}"><strong>${r.score} / 100</strong><span>${r.level}</span></div>
    <p>${r.completed}/${r.rows.length} görev · ${r.hints} ipucu · ${r.warnings} uyarı · ${fmtTime(r.seconds)}</p>
    <table class="sum rep">${r.rows.map(x=>`<tr><th>${esc(x.title)}${x.h?' · ipucu':''}</th><td>${x.earned}/${x.max}</td></tr>`).join('')}</table>
    ${links.length?`<h3>Eksik konuları çalışın</h3><div class="exam-review">${links.map(l=>`<a href="#ders/${l.id}">${esc(l.title)}</a>`).join('')}</div>`:''}
    <div class="fbtns"><button type="button" class="btn primary" data-act="restart">Tekrar dene</button>
    <a class="btn" href="#hafta/${weekOf(lesson)}">Ders listesi</a>
    <a class="btn" href="#ders/${nextLesson().id}">Haftalık test</a></div>`;
}

function finalHtml(missing) {
  const stats = store.lessons[lesson.id]?.stats || {};
  const timed = Object.entries(stats).map(([i, s]) => ({ i: +i, ...s })).filter((s) => lesson.steps[s.i]?.on || lesson.steps[s.i]?.manual);
  const slow = [...timed].sort((a, b) => b.t - a.t);
  let report = '';
  if (lesson.parkur && timed.length) {
    const total = timed.reduce((a, s) => a + s.t, 0);
    report = `<h3 class="rep-h">Parkur süresi: ${fmtTime(total)}</h3><table class="sum rep">${timed.sort((a, b) => a.i - b.i).map((s) => `<tr class="${s.t === slow[0].t ? 'slow' : ''}"><th>${esc(lesson.steps[s.i].title)}</th><td>${fmtTime(s.t)}${s.w ? ` · ${s.w} uyarı` : ''}</td></tr>`).join('')}</table>
      <p class="mut">Kırmızı satır, en çok zaman aldığınız görevdir. Takıldığınız yeri gösterir.</p>`;
  } else if (lesson.test) {
    const sc = testScore(lesson);
    report = `<div class="score"><b>${sc.right} / ${sc.total}</b><span>soruyu ilk denemede doğru bildiniz</span></div>
      ${lesson.sertifika && !missing.length ? (sc.right / sc.total >= 0.7 ? '<div class="cert-ok">🎓 Kursu başarıyla tamamladınız! Belgenizi yazdırabilirsiniz.</div><p><button type="button" class="btn primary" data-act="cert">🎓 Kurs bitirme belgesini yazdır</button></p>' : '<p class="mut">Belge için soruların en az %70\'ini ilk denemede bilmek gerekir. Aşağıdaki konulara bakıp sınavı yeniden çözebilirsiniz.</p>') : ''}
      ${sc.missed.length ? `<details class="rep-d" open><summary>Tekrar bakılacak konular</summary><ul>${sc.missed.map((s) => `<li>${esc(s.title)}</li>`).join('')}</ul></details>` : '<p>Hepsini ilk denemede bildiniz! 🌟</p>'}`;
  } else if (slow.length >= 3) {
    report = `<details class="rep-d"><summary>En çok zaman aldığınız adımlar</summary><table class="sum rep">${slow.slice(0, 3).map((s) => `<tr><th>${esc(lesson.steps[s.i].title)}</th><td>${fmtTime(s.t)}${s.w ? ` · ${s.w} uyarı` : ''}</td></tr>`).join('')}</table></details>`;
  }
  // Yalnızca salt tuş birleşimleri (Ctrl + C, Alt + Shift, Shift + End / Home) tuş kutusuna çevrilir; "Ctrl + C → Resimler → Ctrl + V" gibi cümleler düz kalır
  const KEYTOK = /^(Ctrl|Shift|Alt|AltGr|Enter|Tab|Delete|Esc|Space|Boşluk|Backspace|Insert|Home|End|Caps Lock|⌫ Backspace|⌫ Geri|⌫|⊞|F\d{1,2}|[A-Z0-9*−-]|[←→↑↓])$/;
  const keyParts = (k) => { const p = k.split(/( \+ | \/ )/); return p.every((x, i) => i % 2 || KEYTOK.test(x)) ? p : null; };
  const sumRow = ([k, v]) => { const p = keyParts(k); return `<tr><th${p ? '' : ' class="txt"'}>${p ? p.map((x, i) => (i % 2 ? x : `<kbd>${x}</kbd>`)).join('') : k}</th><td>${v}</td></tr>`; };
  const sum = lesson.summary ? `<table class="sum">${lesson.summary.map(sumRow).join('')}</table>` : '';
  const nx = nextLesson();
  const previouslyDone = missing.length && store.lessons[lesson.id]?.done;
  const pending = previouslyDone ? '<p><b>Ders daha önce tamamlandı.</b> Eski kayıtta bazı adımların ayrıntıları eksik. Yeni bir sonuç almak için dersi baştan yapabilirsiniz.</p>' :
    missing.length ? `<p><b>${missing.length} zorunlu adım henüz tamamlanmadı.</b> Dersi bitirmek için eksik adımlara dönün.</p>
    <details class="rep-d"><summary>Eksik adımlar</summary><ol>${missing.map((i) => `<li value="${i + 1}">${esc(lesson.steps[i].title)}</li>`).join('')}</ol></details>
    <p><button type="button" class="btn primary" data-act="missing">İlk eksik adıma dön</button></p>` : '';
  return `${pending}${sum}${previouslyDone ? '' : report}
    <div class="fbtns">
      ${nx ? `<a class="btn primary" href="#ders/${nx.id}">Sonraki ders: ${esc(nx.title)}</a>` : ''}
      ${lesson.summary ? '<button type="button" class="btn" data-act="print">Özet kartını yazdır</button>' : ''}
      ${lesson.stage === 'notepad' ? '<button type="button" class="btn" data-act="download">⬇ Yazımı bilgisayara indir</button>' : ''}
      <button type="button" class="btn" data-act="restart">Dersi baştan yap</button>
      <a class="btn" href="#hafta/${weekOf(lesson)}">Ders listesi</a>
    </div>
    ${lesson.stage === 'scene' ? '' : '<p class="mut">Yandaki alanda dilediğiniz kadar serbestçe alıştırma yapabilirsiniz.</p>'}`;
}

// Testlerde puan: ilk denemede (uyarı almadan) doğru bilinen sorular. Atlanan soru yanlış sayılır.
function testScore(l, st = store) {
  const stats = st.lessons?.[l.id]?.stats || {};
  const qs = l.steps.filter((s) => s.quiz);
  const right = qs.filter((s) => { const st = stats[l.steps.indexOf(s)]; return st && !st.w; });
  return { total: qs.length, right: right.length, missed: qs.filter((s) => !right.includes(s)) };
}

function nextLesson() {
  if(lesson.optional)return null;
  const list = LESSONS.filter((l) => !l.link && !l.optional);
  return list[list.indexOf(lesson) + 1];
}

function finish() {
  store.lessons[lesson.id].done = true;
  chime();
  persist();
}

$('#stepBody').addEventListener('click', (e) => {
  const act = e.target.closest('[data-act]')?.dataset.act;
  if (act === 'print') printCard();
  if (act === 'cert') printCert();
  if (act === 'missing') {
    const [first] = missingSteps(lesson, store.lessons[lesson.id]);
    if (first !== undefined) showStep(first, true);
  }
  if (act === 'download') download();
  if (act === 'restart') restart();
});

function restart() {
  const l = lesson;
  store.lessons[l.id] = {};
  persist();
  if (l.stage === 'notepad') {
    np.setState({});
    $('#pano .ptext').textContent = '';
    $('#pano').classList.add('empty');
  }
  lesson = null;
  step = null;
  openLesson(l);
}

function printCard() {
  $('#printCard').innerHTML = `<h1>${lessonIcon(lesson)} ${lesson.title}</h1><p>Özet kartı: bilgisayarın yanında dursun.</p>
    <table>${lesson.summary.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</table>
    <p class="pfoot">Ctrl ile başlayan kısayollarda: önce Ctrl'yi basılı tutun, sonra harfe bir kez basın, sonra ikisini bırakın.</p>`;
  print();
}

// Kurs bitirme sınavında %70 ve üstü: adı, tarihi ve puanı yazan basit bir belge
function printCert() {
  if (!lesson?.sertifika || !step?.final || missingSteps(lesson, store.lessons[lesson.id]).length) return;
  const sc = testScore(lesson);
  if (!sc.total || sc.right / sc.total < 0.7) return;
  const d = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  $('#printCard').innerHTML = `<div class="cert"><div class="cert-ic">🎓</div><h1>Kurs Bitirme Belgesi</h1><p class="cert-name">${esc(who || 'Kursiyer')}</p>
    <p><b>Temel Bilgisayar Kullanımı</b> kursunun bitirme sınavında <b>${sc.right} / ${sc.total}</b> soruyu ilk denemede doğru cevaplamıştır.</p>
    <p class="cert-date">${d}</p><div class="cert-sign"><span>Eğitmen</span><span>İmza</span></div></div>`;
  print();
}

function download() {
  const text = np.value.replace(/\r?\n/g, '\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/plain;charset=utf-8' }));
  a.download = np.fileName || 'yazım.txt';
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

// ---- Sahnelerden gelen olaylar ----
function onEvent(ev) {
  if (office) return office.onEvent(ev);
  if (!lesson || !step) return;
  if (lesson.stage === 'notepad') {
    updatePano(ev);
    if (['input', 'save', 'copy', 'cut', 'open', 'new'].includes(ev.type)) saveSoon();
  }
  if (!done && step.on) {
    let ok = false;
    try { ok = step.on(ev, ctx); } catch (err) { console.error(err); }
    if (ok) { complete(); return; }
  } else if (done && lesson.stage === 'desktop' && performance.now() - doneAt > LATE_MIN) {
    if (late.length >= 40) late.shift();
    late.push({ ev, t: performance.now() });
  }
  general(ev);
}

// Her adımda geçerli olan, panik önleyici uyarılar
function general(ev) {
  if (ev.type === 'input' && lesson.stage === 'notepad') {
    const lost = ev.prev.length - ev.value.length;
    if (lost > 5 && ev.value.length < ev.prev.length / 2 && !['deleteByCut', 'historyUndo'].includes(ev.inputType)) {
      msg('warn', `😮 Yazınızın büyük bölümü silindi. Endişelenmeyin: ${K('Ctrl', 'Z')} ile geri getirebilirsiniz.`);
      return;
    }
    // Ctrl'yi basılı tutmayı unutup yalnızca harfe basmak çok yapılan bir hata
    const letter = step.combo?.includes('Ctrl') && step.combo.find((c) => c.startsWith('Key'))?.slice(3).toLocaleLowerCase('tr');
    if (!done && letter && ev.inputType === 'insertText' && ev.data?.toLocaleLowerCase('tr') === letter) {
      stepWarns++;
      msg('warn', `Galiba ${K('Ctrl')} tuşunu basılı tutmayı unuttunuz ve “${esc(ev.data)}” harfi yazıldı. ${K('Ctrl', 'Z')} ile geri alıp yeniden deneyin: önce Ctrl'yi basılı tutun, sonra harfe basın.`);
      return;
    }
  }
  if (ev.type === 'undo' && !done && $('#msg').classList.contains('warn')) msg('note', 'Geri alındı. Şimdi yeniden deneyebilirsiniz.');
  if (ev.type === 'nothing') {
    const t = {
      copy: `Önce bir yazı seçmelisiniz: çift tıklayın ya da ${K('Ctrl', 'A')} ile hepsini seçin.`,
      cut: 'Önce kesilecek yazıyı seçmelisiniz: kelimenin üzerine çift tıklayın.',
      paste: 'Pano boş: önce bir şey kopyalayın.',
      undo: 'Geri alınacak bir şey yok.',
      redo: `Geri getirilecek bir şey yok. ${K('Ctrl', 'Y')}, ancak ${K('Ctrl', 'Z')} ile bir şeyi geri aldıktan sonra işe yarar.`,
    }[ev.what];
    if (t) msg('warn', t);
  }
  if (ev.type === 'save' && ev.quick && !done) msg('note', `Kaydedildi (${esc(ev.name)}).`);
}

function updatePano(ev) {
  const pano = $('#pano');
  let label = '';
  if (ev.type === 'copy' && ev.text) label = 'Kopyalandı';
  if (ev.type === 'cut' && ev.text) label = 'Kesildi';
  if (ev.type === 'input' && ev.inputType === 'insertFromPaste') label = 'Yapıştırıldı';
  if (!label) return;
  if (ev.type !== 'input') pano.querySelector('.ptext').textContent = ev.text;
  pano.classList.remove('empty');
  pano.querySelector('.pflash').textContent = label;
  pano.classList.remove('flash');
  void pano.offsetWidth;
  pano.classList.add('flash');
}

function saveProgress() {
  if (!lesson || !step) return;
  const p = (store.lessons[lesson.id] ||= {});
  p.step = idx;
  if (lesson.stage === 'notepad') p.np = np.getState();
  persist();
}

// ---- Düğmeler ----
$('#next').onclick = () => { if (done && idx < lesson.steps.length - 1) showStep(idx + 1); };
$('#prev').onclick = () => { if (!lesson.exam && idx > 0) showStep(idx - 1); };
// Adımı Geç ve ileri nokta atlamaları: atlanan adım, sonraki adımların dayandığı sonucu üretiyor olabilir
// (ör. sonraki adım B7'de =TOPLA formülü bekler). Atlanan adım onSkip tanımlıyorsa eksik sonuç sessizce
// hazırlanır ki ders akışı kopmasın; atlanan adımlar tamamlanmış sayılmaz, finaldeki özette listelenir.
// Art arda atlamada onSkip'ler sırayla çalışır: her adım bir öncekinin hazırladığı durumun üstüne kurar.
function skipTo(j) {
  if (lesson.exam) {
    if (!done && step.points && j===idx+1) {
      const p=store.lessons[lesson.id];
      (p.stats ||= {})[idx]={...stepRecord(p),skipped:true};
      showStep(j);
    }
    return;
  }
  j = Math.min(Math.max(j, 0), lesson.steps.length - 1);
  if (j === idx) return;
  if (j < idx) { showStep(j); return; }
  let seeded = 0;
  const titles = [];
  for (let k = idx; k < j; k++) {
    const s = lesson.steps[k];
    if (k === idx && done) continue;   // tamamlanmış adımın sonucu zaten hazır
    if (!isRequiredStep(s)) continue;  // bilgi adımlarının hazırlayacağı sonuç yok
    titles.push(s.title);
    if (s.onSkip) { try { if (s.onSkip(ctx) !== false) seeded++; } catch (err) { console.error(err); } }
  }
  showStep(j);
  if (titles.length) {
    msg('note', `<b>Atlanan adım${titles.length > 1 ? 'lar' : ''}:</b> ${titles.map(esc).join(' · ')}. ` +
      (seeded ? 'Sonraki adımlar takılmasın diye bu adımların üreteceği sonuç arka planda hazırlandı. ' : '') +
      'Atlanan adımlar tamamlanmış sayılmaz; ders sonunda eksikleri görüp ilkine dönebilirsiniz.');
  }
}
$('#skip').onclick = () => skipTo(idx + 1);
$('#manual').onclick = () => { if (!done && step.manual) complete(); };
$('#hintBtn').onclick = () => {
  if(lesson.exam && !done && step.hint) {
    store.lessons[lesson.id].hintAt=idx;
    persist();
  }
  $('#hint').hidden = !$('#hint').hidden;
  if (!$('#hint').hidden) reveal($('#hint'));
};
$('#dots').addEventListener('click', (e) => {
  const b = e.target.closest('[data-i]');
  if (b) skipTo(+b.dataset.i);
});

function applyFont() {
  document.documentElement.style.setProperty('--fs', store.fs + 'px');
  $('#soundBtn').textContent = store.sound ? 'Ses açık' : 'Ses kapalı';
}
$('#fontUp').onclick = () => { store.fs = Math.min(30, store.fs + 2); applyFont(); persist(); desk?.renderIcons(); if (document.body.dataset.view === 'home') renderHome(); };
$('#fontDown').onclick = () => { store.fs = Math.max(14, store.fs - 2); applyFont(); persist(); desk?.renderIcons(); if (document.body.dataset.view === 'home') renderHome(); };
let homeResize;
addEventListener('resize', () => { clearTimeout(homeResize); homeResize = setTimeout(() => { if (document.body.dataset.view === 'home' && homeWeek == null) renderHome(); }, 200); });
$('#soundBtn').onclick = () => { store.sound = !store.sound; applyFont(); persist(); };

// Not Defteri dersinde odak pencerede değilken basılan kısayollar sayfanın kendisini etkilemesin
document.addEventListener('keydown', (e) => {
  if (!lesson || lesson.stage !== 'notepad' || !(e.ctrlKey || e.metaKey) || npDialogs.busy) return;
  if (document.activeElement === np.ta || ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
  if (!['KeyA', 'KeyC', 'KeyV', 'KeyX', 'KeyZ', 'KeyY'].includes(e.code)) return;
  e.preventDefault();
  np.focus();
  if (e.code === 'KeyA') { np.ta.select(); np.checkSel(); return; }
  msg('warn', 'Önce Not Defteri penceresinin içine (beyaz alana) tıklayın, sonra tekrar deneyin.');
});
// Masaüstü derslerinde Ctrl+S/O/P gibi kısayollar tarayıcının kendi pencerelerini açmasın
document.addEventListener('keydown', (e) => {
  if (lesson?.id === 'tarayicilar' && e.key === 'F5' && !e.ctrlKey && !e.shiftKey && !e.defaultPrevented) {
    e.preventDefault();
    $('#scene [data-web="f5"]')?.click();
    return;
  }
  if (lesson?.stage === 'desktop' && !desk?.dialogs.busy && desk?.active?.api?.inkShortcut?.(e)) {
    e.preventDefault();
    return;
  }
  if ((office || lesson?.stage === 'desktop') && (e.ctrlKey || e.metaKey) && ['KeyS', 'KeyO', 'KeyP', 'KeyF', 'KeyD', 'KeyH', 'KeyJ', 'KeyK'].includes(e.code)) e.preventDefault();
  if (lesson?.stage === 'desktop' && e.key === 'F7') e.preventDefault(); // tarayıcının “imleçle gezinme” sorusu çıkmasın
  // F5 sayfayı yenilemesin; sunu açıksa slayt gösterisini başlatsın (odak sunudaysa sunu bunu zaten yapmıştır)
  if (lesson?.stage === 'desktop' && e.key === 'F5' && !e.ctrlKey) { if (!e.defaultPrevented) desk?.find('slides')?.api.show?.(); e.preventDefault(); }
});

// ---- Klavye uyarıları: yanlış klavye dili ve açık kalan Caps Lock ----
// Türkçe Q'da bu fiziksel tuşlar Türkçe harf yazar; İngilizce düzende işaret yazarlar
const TR_KEYS = { Semicolon: 'ş', Quote: 'i', BracketLeft: 'ğ', BracketRight: 'ü', Comma: 'ö', Period: 'ç' };
const LAYOUT_MSG = {
  eng: `⌨ <b>Klavye dili İngilizce olmuş:</b> Türkçe harfler (ş, ğ, ü, ö, ç, ı) yazılmıyor. Ekranın sağ altındaki <b>ENG</b> yazısına tıklayıp <b>TUR</b> seçin. Kısayolu: ${K('⊞ Windows', 'Boşluk')}.`,
  f: '⌨ <b>Bilgisayarda Türkçe F klavye seçili:</b> Q tuşu “f” yazıyor. Dersler Türkçe Q klavyeye göre hazırlandı. Sağ alttaki dil yazısına (TUR) tıklayıp <b>Türkçe Q</b>\'yu seçin.',
};
let layout = '';
function setLayout(kind) {
  layout = kind;
  const el = $('#layoutAlert');
  if (kind) el.innerHTML = LAYOUT_MSG[kind] + ' <button type="button" class="kb-x" data-kbclose="layout" title="Uyarıyı kapat" aria-label="Uyarıyı kapat">✕</button>';
  el.hidden = !kind;
}
let capsDismissed = false;
const setCaps = (on) => {
  if (!on) capsDismissed = false;
  $('#capsAlert').hidden = !on || capsDismissed;
};
// Uyarılar rehberin üstüne yapışır ve içeriğin üzerini örter; ✕ ile kapatılabilir
$('#kbAlerts').addEventListener('click', (e) => {
  const b = e.target.closest('[data-kbclose]');
  if (!b) return;
  if (b.dataset.kbclose === 'layout') setLayout('');
  else { capsDismissed = true; $('#capsAlert').hidden = true; }
});
addEventListener('keydown', (e) => {
  if (!lesson) return;
  if (e.getModifierState) setCaps(e.getModifierState('CapsLock'));
  if (e.ctrlKey || e.altKey || e.metaKey || e.key.length !== 1) return;
  const k = e.key.toLocaleLowerCase('tr');
  // Q tuşu İngilizce düzende de q yazar; yalnızca F klavye uyarısını kaldırır
  if (e.code === 'KeyQ') { if (k === 'f') setLayout('f'); else if (layout === 'f') setLayout(''); }
  else if (TR_KEYS[e.code]) setLayout(k === TR_KEYS[e.code] ? '' : /\p{L}/u.test(k) ? 'f' : 'eng');
}, true);
// Caps Lock tuşu bırakıldığında ve fareyle tıklayınca da durum güncellensin (sayfa açılmadan önce açık kalmış olabilir)
addEventListener('keyup', (e) => { if (lesson && e.code === 'CapsLock' && e.getModifierState) setCaps(e.getModifierState('CapsLock')); }, true);
addEventListener('mousedown', (e) => { if (lesson && e.getModifierState) setCaps(e.getModifierState('CapsLock')); }, true);

// ---- Sekme yanlışlıkla kapanmasın (Ctrl + W, Alt + F4): tarayıcı önce sorar ----
let leaving = false;
addEventListener('beforeunload', (e) => {
  if (leaving) return;
  if (office) {
    if (office.save()) return;
  } else if (!lesson) return;
  saveProgress();
  e.preventDefault();
  e.returnValue = '';
});

// ---- Öğrenci seçimi ----
const pick = $('#pick');
$('#who').textContent = who ? who : 'Öğrenci seç';
$('#who').onclick = () => { if (!office || office.save()) openPicker(); };

function choose(name, dest) {
  saveProgress();
  lsSet(PROF_KEY, name);
  lsSet(SHARED_KEY, name);
  const sorted = (l) => [...l, name].sort((a, b) => a.localeCompare(b, 'tr'));
  if (name && !profiles().includes(name)) lsSet(LIST_KEY, sorted(profiles()));
  // Robo'nun listesine de eklenir; orada seçme penceresi açılmaz
  const rl = lsGet(ROBO_LIST_KEY, []);
  if (name && !rl.includes(name)) lsSet(ROBO_LIST_KEY, sorted(rl));
  try { sessionStorage.setItem(ASKED_KEY, '1'); sessionStorage.setItem(SESSION_KEY, '1'); } catch { /* yoksay */ }
  leaving = true;
  if (dest) { location.href = dest; return; }
  // Açılışta sorulduysa (ör. 3B dersten gelen test bağlantısı) istenen ders açık kalsın
  if (!pickFirst) location.hash = '';
  location.reload();
}

let pickFirst = false;
function openPicker(first=false){school(pick,false,()=>localPicker(first),saveProgress);}
function localPicker(first = false) {
  pickFirst = first;
  pick.hidden = false;
  pick.innerHTML = `<div class="pickbox" role="dialog" aria-label="Öğrenci seçimi">
  <h2>${first ? 'Merhaba! Adını yaz ya da listeden seç' : 'Bu bilgisayarı kim kullanıyor?'}</h2>
  <div class="plist">${profiles().map((n) => `<span class="pone"><button type="button" class="pname${n === who ? ' cur' : ''}" data-n="${esc(n)}">${esc(n)}</button><button type="button" class="pdel" data-n="${esc(n)}" title="${esc(n)} kaydını sil">🗑</button></span>`).join('') || '<p class="mut">Henüz kayıtlı kimse yok. Adınızı yazıp ekleyin.</p>'}</div>
  <form class="padd"><input type="text" maxlength="30" placeholder="Adınız soyadınız" aria-label="Adınız"><button type="submit" class="primary">${first ? '💻 Başla' : '➕ Ekle ve başla'}</button></form>
  ${first ? '<h3 class="pwhere">Nereye gireceksin?</h3><div class="pdest"><button type="button" class="pgo" data-d="">💻<b>Bilgisayar Dersleri</b><small>Yetişkinler için</small></button><button type="button" class="pgo" data-d="robot.html">🤖<b>Robo ile Kodlama</b><small>8–12 yaş</small></button></div>' : ''}
  <div class="pfoot"><button type="button" class="link pguest">Misafir olarak devam et</button>${first ? '' : '<button type="button" class="link pclose">Kapat</button>'}</div>
  <p class="mut">Her öğrencinin ilerlemesi ve test puanları bu bilgisayarda ayrı saklanır. Listede adınız varsa üzerine tıklayın.</p>
</div>`;
  const inp = pick.querySelector('input');
  const nameOf = () => inp.value.trim().replace(/\s+/g, ' ').replace(/[<>":]/g, '');
  if (first && who) inp.value = who;
  pick.onclick = (e) => {
    const t = e.target;
    if ((t === pick && !first) || t.classList.contains('pclose')) { pick.hidden = true; return; }
    const go = t.closest('.pgo');
    if (go) {
      const n = nameOf();
      if (!n) { inp.focus(); return; }
      choose(n, go.dataset.d);
      return;
    }
    if (t.classList.contains('pname')) {
      if (first) { inp.value = t.dataset.n; pick.querySelectorAll('.pname').forEach((b) => b.classList.toggle('cur', b === t)); } else choose(t.dataset.n);
    }
    if (t.classList.contains('pguest')) choose('');
    if (t.classList.contains('pdel') && confirm(`“${t.dataset.n}” adlı öğrencinin bütün ilerlemesi ve puanları silinsin mi?`)) {
      lsSet(LIST_KEY, profiles().filter((n) => n !== t.dataset.n));
      try { localStorage.removeItem(storeKey(t.dataset.n)); } catch { /* yoksay */ }
      if (t.dataset.n === who) choose(''); else openPicker(first);
    }
  };
  pick.querySelector('.padd').onsubmit = (e) => {
    e.preventDefault();
    const n = nameOf();
    if (n) choose(n);
  };
  pick.querySelector('input').focus();
}

addEventListener('hashchange', route);
addEventListener('pagehide', saveProgress);
applyFont();
route();
// Bu oturumda henüz kimse seçilmediyse sorulur
let asked = false;
try { asked = !!sessionStorage.getItem(ASKED_KEY); } catch { asked = true; }
if (!student && !asked && location.hash !== '#ozet') openPicker(true);

// Testler ve eğitmen için: konsoldan erişim
window.DERS = { get desk() { return desk; }, np, get lesson() { return lesson; }, get idx() { return idx; }, get done() { return done; }, showStep: (i) => showStep(i) };

// Önce svgicons (Windows 11 simgeleri, görünmeyen emojiler), sonra ⏻ ⌫ gibi genel simgeler
watchIcons();
startIcons();
