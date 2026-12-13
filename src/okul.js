// Her tarayıcı için ayrı cihaz anahtarı. Sunucuda sadece özeti tutulur.
const api = 'https://dyibvvyvqijfysdpelov.supabase.co/rest/v1/rpc/okul';
const apikey = 'sb_publishable_fYnYTMc_ooceu6RD4NMJ2Q_C2rlVzml';
const prefix = 'okul-v1:';
const read = (k, d = null) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? d;
  } catch {
    return d;
  }
};
const device = () => read(prefix + 'cihaz');
export const student = (() => {
  try {
    return device() && JSON.parse(sessionStorage.getItem('okul-aktif'));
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
  badge.textContent = msg;
  if (!badge.isConnected) document.body.append(badge);
}
async function request(islem, bilgi = {}) {
  const body = JSON.stringify({ anahtar: device(), islem, bilgi });
  const res = await fetch(api, {
    method: 'POST',
    headers: { apikey, 'Content-Type': 'application/json' },
    body,
    // Sayfa kapanırken de istek yarıda kesilmesin (tarayıcı sınırı 64 KB).
    keepalive: body.length < 60000,
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw Error('Kayıt isteği başarısız (' + res.status + ').');
  const data = await res.json();
  if ('bekle' in data && !['istek', 'liste'].includes(islem)) {
    sessionStorage.removeItem('okul-aktif');
    throw Error('Bu tarayıcı için öğretmen onayı gerekli. ' + data.bekle);
  }
  return data;
}
let timer, busy;
export function put(alan, v, id = student?.id) {
  if (!id) return;
  const k = key(id, alan),
    prev = read(k);
  try {
    localStorage.setItem(k, JSON.stringify({ v, s: prev?.s || 0, dirty: true }));
    status('Kaydediliyor…');
    clearTimeout(timer);
    timer = setTimeout(flush, 500);
  } catch {
    status('Depolama dolu · kaydedilemedi');
  }
}
async function sync() {
  for (const k of keys()) {
    let row = read(k);
    if (!row?.dirty) continue;
    const [, , id, alan] = k.split(':');
    const { s } = await request('yaz', { id, alan, v: row.v, s: row.s });
    const now = read(k);
    if (!now || now.s !== row.s) continue;
    if (!s) {
      const remote = (await request('oku', { id })).kayit[alan];
      if (!remote) throw Error('Öğrenci bulunamadı.');
      const stable = (x) =>
        JSON.stringify(x, (_, v) =>
          v && typeof v === 'object' && !Array.isArray(v)
            ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)))
            : v,
        );
      if (stable(remote.v) !== stable(row.v)) {
        localStorage.setItem(prefix + 'yedek:' + Date.now() + ':' + k, JSON.stringify(read(k)));
        localStorage.setItem(k, JSON.stringify(remote));
        if (student?.id === id) {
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
      JSON.stringify({ ...latest, s: s || row.s, dirty: JSON.stringify(latest.v) !== JSON.stringify(row.v) }),
    );
  }
  if (keys().some((k) => read(k)?.dirty)) timer = setTimeout(flush, 500);
  else if (student) status(navigator.onLine ? '✓ Kaydedildi' : 'Çevrimdışı');
  else badge.remove();
}
function flush() {
  if (!device()) return;
  clearTimeout(timer);
  if (!busy)
    busy = sync()
      .catch((e) => status(e.message.includes('onay') ? e.message : 'Yerel kayıt · eşitleme bekliyor'))
      .finally(() => {
        busy = null;
      });
  return busy;
}
// Çıkmadan önce bekleyen kayıtları gönder (en çok birkaç saniye bekler), sonra oturumu kapat.
async function logout() {
  const wait = new Promise((r) => setTimeout(r, 5000));
  for (let i = 0; i < 2 && keys().some((k) => read(k)?.dirty); i++) await Promise.race([flush(), wait]);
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
if (device()) {
  addEventListener('online', flush);
  addEventListener('pagehide', flush);
  setInterval(flush, 20000);
  flush();
}
const clean = (s) =>
  s
    .trim()
    .replace(/[<>":]/g, '')
    .replace(/\s+/g, ' ');
export function school(box, robo, local, before = () => {}) {
  const token = Symbol();
  box.schoolToken = token;
  const current = () => box.schoolToken === token;
  function leave() {
    box.schoolToken = null;
    box.hidden = true;
  }
  const open = () => school(box, robo, local, before);

  if (!device()) {
    local();
    const button = document.createElement('button');
    button.className = 'btn';
    button.textContent = '☁ Okul cihazını bağla';
    box.querySelector('.pickbox').append(button);
    button.onclick = async () => {
      try {
        const secret = Array.from(crypto.getRandomValues(new Uint8Array(32)), (x) =>
          x.toString(16).padStart(2, '0'),
        ).join('');
        localStorage.setItem(prefix + 'cihaz', JSON.stringify(secret));
        open();
      } catch {
        button.textContent = 'Tarayıcı depolaması kapalı';
      }
    };
    return;
  }
  box.onclick = null;
  box.hidden = false;
  box.innerHTML = `<div class="pickbox school" role="dialog" aria-label="Sınıf seçimi">
 <style>.school{max-height:90dvh;overflow:auto}.school button,.school select,.school input{font:inherit;padding:.62em .9em;border-radius:14px;border:1px solid #9eb5cc;margin:4px;max-width:95%}.school select,.school input{background:white;color:#18364d}.school button{background:#edf6ff;color:#143855;cursor:pointer}.school button:hover,.school button.active{background:#1559ae;color:white}.school .names{display:flex;flex-wrap:wrap;justify-content:center;max-height:34vh;overflow:auto;margin:10px 0}.school summary{cursor:pointer;margin:14px}.school p{overflow-wrap:anywhere}.school [hidden]{display:none!important}</style>
 <h2>☁ Sınıfım</h2><p role="status">Kayıtlar açılıyor…</p>
 <div class="list" hidden><select aria-label="Sınıf"></select><div class="names"></div>
 <div class="start" hidden><button class="active">🤖 Robo ile Kodlama</button><button>💻 Bilgisayar Dersleri</button></div>
 <details><summary>Yeni öğrenci ekle</summary><form><input required maxlength="32" placeholder="Sınıf (ör. Sabah 3)" aria-label="Sınıf adı"><input required maxlength="30" placeholder="Ad veya takma ad" aria-label="Öğrenci adı"><button>Ekle</button></form></details></div>
 <button class="refresh">Yenile</button><button class="exit">Yerel kayıtlar</button></div>`;
  const q = (s) => box.querySelector(s),
    msg = q('p'),
    sel = q('select'),
    names = q('.names'),
    start = q('.start'),
    [group, name] = box.querySelectorAll('input');
  const fail = (e) => {
    msg.textContent = e.message.includes('onay')
      ? e.message
      : 'Bağlantı kurulamadı. İnterneti kontrol edip yenile.';
  };
  q('.refresh').onclick = open;
  if (student) {
    q('.exit').textContent = 'Oturumu kapat';
    const back = document.createElement('button');
    back.textContent = 'Derse dön';
    back.onclick = leave;
    q('.school').append(back);
  }
  q('.exit').onclick = () => {
    leave();
    if (student) {
      before();
      status('Kaydediliyor…');
      logout();
    } else {
      sessionStorage.removeItem('okul-aktif');
      local();
      const b = document.createElement('button');
      b.textContent = '☁ Sınıfıma dön';
      b.onclick = open;
      box.querySelector('.pickbox').append(b);
    }
  };
  let selected;
  async function enter(p, robot) {
    if (!p || box.entering) return;
    box.entering = true;
    try {
      before();
      await flush();
      const { kayit } = await request('oku', { id: p.id });
      if (!current()) return;
      tidy(p.id);
      for (const [alan, r] of Object.entries(kayit)) {
        const k = key(p.id, alan),
          old = read(k);
        if (!old?.dirty && (!old || old.s <= r.s)) localStorage.setItem(k, JSON.stringify(r));
      }
      const legacy = [
        'bilgisayar-dersleri.v2@' + p.ad,
        ...Object.keys(localStorage).filter((k) => k.startsWith('robo@' + p.ad + ':robo-')),
      ];
      const imports = legacy
        .map((k) => [k.startsWith('robo@') ? k.split(':').at(-1) : 'pc', read(k)])
        .filter(
          ([a, v]) =>
            v && /^(pc|robo-ilerleme-v2|robo-maskot|robo-taslak-[\w-]+)$/.test(a) && !read(key(p.id, a)),
        );
      if (
        imports.length &&
        !read(prefix + 'aktar:' + p.ad) &&
        confirm(p.ad + ' adlı eski kayıt bu öğrenciye mi ait? Eksik kayıtlar sınıfa aktarılsın mı?')
      ) {
        for (const [a, v] of imports) put(a, v, p.id);
        localStorage.setItem(prefix + 'aktar:' + p.ad, 'true');
      }
      for (const k of ['bilgisayar-dersleri.secildi', 'robo-secildi', 'ogrenci-ortak-oturum'])
        sessionStorage.removeItem(k);
      sessionStorage.setItem('okul-aktif', JSON.stringify(p));
      sessionStorage.removeItem('okul-yerel');
      location.href = robot ? 'robot.html' : 'index.html';
    } catch (e) {
      fail(e);
    } finally {
      box.entering = false;
    }
  }
  function draw(list, preferred) {
    q('.list').hidden = false;
    sel.replaceChildren();
    const classes = [...new Set(list.map((x) => x.sinif))].sort((a, b) => a.localeCompare(b, 'tr'));
    for (const c of classes) sel.add(new Option(c, c));
    sel.hidden = !classes.length;
    if (classes.includes(preferred)) sel.value = preferred;
    sel.onchange = () => {
      names.replaceChildren();
      selected = null;
      start.hidden = true;
      group.value = sel.value;
      msg.textContent = list.length ? 'Sınıfını ve adını seç.' : 'İlk öğrenciyi ve sınıfı ekle.';
      for (const p of list
        .filter((x) => x.sinif === sel.value)
        .sort((a, b) => a.ad.localeCompare(b.ad, 'tr'))) {
        const b = document.createElement('button');
        b.textContent = p.ad;
        b.onclick = () => {
          selected = p;
          names.querySelector('.active')?.classList.remove('active');
          b.classList.add('active');
          start.hidden = false;
          msg.textContent = 'Merhaba ' + p.ad + '! Hangi derse gireceksin?';
        };
        names.append(b);
      }
    };
    sel.onchange();
    start.children[0].onclick = () => enter(selected, true);
    start.children[1].onclick = () => enter(selected, false);
    q('details').open = !list.length;
    q('form').onsubmit = async (e) => {
      e.preventDefault();
      const sinif = clean(group.value),
        ad = clean(name.value);
      if (!ad || !sinif) return;
      try {
        const exists = list.find(
          (x) => x.sinif === sinif && x.ad.toLocaleLowerCase('tr') === ad.toLocaleLowerCase('tr'),
        );
        if (exists) {
          msg.textContent = 'Bu isim listede var. Aynı isimli öğrenciler için soyadının ilk harfini ekle.';
          return;
        }
        await request('ekle', { sinif, ad });
        draw((await request('liste')).liste, sinif);
        name.value = '';
        q('details').open = false;
      } catch (e) {
        fail(e);
      }
    };
  }
  (async () => {
    let info = await request('liste');
    if (info.bekle === '') info = await request('istek');
    if (!current()) return;
    if ('bekle' in info) {
      msg.textContent = 'Cihaz kodu: ' + info.bekle + ' · Öğretmenin onayladıktan sonra Yenile’ye bas.';
      return;
    }
    if (current()) draw(info.liste, student?.sinif);
  })().catch(fail);
}
