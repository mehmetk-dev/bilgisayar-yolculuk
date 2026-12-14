import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
import assert from 'node:assert/strict';

const wait = (n = 60) => new Promise((r) => setTimeout(r, n));
let db = {},
  list = [],
  errors = [],
  offline = false,
  nextId = 1;
let ls = {},
  ss = {};

const vc = new VirtualConsole();
vc.on('jsdomError', (e) => {
  if (e.message.includes('navigation') || e.message.includes('canvas')) return;
  errors.push(e);
  console.log(e.message.slice(0, 120), e.cause?.stack?.slice(0, 300));
});

function page(name, hash = '') {
  const html = fs.readFileSync((process.argv[2] || '.') + '/dist/' + name + '.html', 'utf8');
  const dom = new JSDOM(html.slice(0, html.lastIndexOf('<script>')).replace(/<style>[\s\S]*?<\/style>/g, ''), {
    runScripts: 'outside-only',
    url: 'https://school.test/' + name + '.html' + hash,
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(w) {
      Object.assign(w.localStorage, ls);
      Object.assign(w.sessionStorage, ss);
      w.structuredClone = structuredClone;
      w.confirm = () => true;
      w.matchMedia = () => ({ matches: false, addEventListener() {} });
      w.scrollTo = () => {};
      w.HTMLElement.prototype.scrollIntoView = () => {};
      w.ResizeObserver = class {
        observe() {}
        disconnect() {}
      };
      w.HTMLDialogElement.prototype.showModal = function () {
        this.open = true;
      };
      w.HTMLDialogElement.prototype.close = function () {
        this.remove();
      };
      w.fetch = async (url, opt) => {
        if (offline) throw Error('offline');
        const send = (x) => ({ ok: true, json: async () => structuredClone(x) });
        const { islem: a, bilgi: d } = JSON.parse(opt.body);
        if (a === 'liste') return send({ liste: list });
        if (a === 'ozet') {
          return send({
            ozet: list.map((o) => ({
              ...o,
              pc: db[o.id]?.pc?.v || null,
              robo: db[o.id]?.['robo-ilerleme-v2']?.v || null,
              maskot: db[o.id]?.['robo-maskot']?.v?.ad || null,
              zaman: new Date().toISOString(),
            })),
          });
        }
        if (a === 'ekle') {
          let row = list.find((x) => x.sinif === d.sinif && x.ad.toLocaleLowerCase('tr') === d.ad.toLocaleLowerCase('tr'));
          if (!row) {
            row = { id: 'stu-' + nextId++, sinif: d.sinif, ad: d.ad };
            list.push(row);
          }
          return send({ id: row.id });
        }
        if (a === 'oku') return send({ kayit: db[d.id] || {} });
        if (a === 'yaz') {
          const bucket = (db[d.id] ||= {});
          if ((bucket[d.alan]?.s || 0) !== d.s) return send({ s: null });
          bucket[d.alan] = { s: d.s + 1, v: d.v };
          return send({ s: d.s + 1 });
        }
        throw Error(a);
      };
    },
  });
  const w = dom.window;
  w.eval(html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>')));
  return {
    w,
    q: (x) => w.document.querySelector(x),
    qa: (x) => [...w.document.querySelectorAll(x)],
    close: () => {
      ls = { ...w.localStorage };
      ss = { ...w.sessionStorage };
      w.close();
    },
  };
}

// 1. Cihaz onayı olmadan doğrudan Sabah/Öğlen ve Bilgisayar/Robotik seçimi + ikinci tarayıcıdan geri yükleme
for (let i = 0; i < 2; i++) {
  ls = {};
  ss = {};
  let pc = page('index');
  await wait();
  // Cihaz kodu sormadan doğrudan Sınıf Girişi açılmalı
  assert.ok(pc.q('.school'), 'Sınıf girişi doğrudan açılmalı');
  // Robotik Kodlama + Sabah Dersi seç
  pc.qa('.school .courses button')[1].click();
  pc.qa('.school .shifts button')[0].click();
  await wait(20);

  if (!i) {
    pc.q('.school .addform input').value = 'Ada';
    pc.q('.school .addform button').click();
    await wait();
  } else {
    pc.q('.school .names button').click();
    await wait();
  }
  pc.close();
  assert.match(ss['okul-aktif'], /Ada/);
  assert.match(ss['okul-aktif'], /Robotik · Sabah/);

  let r = page('robot');
  await wait();
  assert.equal(r.q('#resetAll'), null);
  if (i) {
    assert.ok(db['stu-1']['robo-ilerleme-v2'].v.last);
    assert.match(r.q('#atolye').textContent, /Nova/);
    console.log('second browser restored');
    r.close();
    break;
  }

  offline = true;
  r.q('#atolye').click();
  r.q('.atolye input').value = 'Nova';
  const pick = (idx, k, v) => {
    r.q('.atolye nav').children[idx].click();
    r.q('[data-part="' + k + '"][data-index="' + v + '"]').click();
  };
  pick(0, 'tip', 4);
  pick(0, 'goz', 3);
  pick(1, 'kiyafet', 8);
  pick(1, 'aksesuar', 4);
  pick(2, 'sirt', 1);
  pick(2, 'kol', 2);
  pick(2, 'ayak', 1);
  pick(3, 'kafa', 8);
  const before = r.q('.preview svg').outerHTML;
  r.q('.surpriz').click();
  r.q('.undo').click();
  assert.equal(r.q('.preview svg').outerHTML, before);
  r.q('.atolye .primary').click();
  await wait(750);
  assert.ok(!db['stu-1']?.['robo-maskot']);
  offline = false;
  r.w.dispatchEvent(new r.w.Event('online'));
  await wait();
  assert.equal(db['stu-1']['robo-maskot'].v.ad, 'Nova');
  r.close();

  r = page('robot');
  await wait();
  assert.equal(r.q('.hero .robo').outerHTML, before);
  for (const [hash, selector] of [
    ['#b1/0', '.bubble h3'],
    ['#b1/2', '.order .sbot'],
    ['#b1/4', '.quiz h3'],
    ['#b1/7', '.rb .rarrow'],
    ['#b2/1', '.mini .rb'],
  ]) {
    r.w.location.hash = hash;
    await wait(160);
    assert.ok(r.q(selector), hash);
    assert.equal(r.q('.stage .robo').outerHTML, before, hash);
    if (hash === '#b1/0') assert.match(r.q(selector).textContent, /Nova/);
  }
  await wait(700);
  console.log('maskot + lesson checks passed');
  r.close();

  // Bilgisayar Dersleri sekmesine geçip aynı öğrenciyle veya Bilgisayar öğrencisiyle devam et
  pc = page('index');
  assert.equal(pc.q('#who').textContent, 'Ada');
  pc.w.location.hash = pc.q('a[href^="#ders/"]').hash;
  await wait();
  pc.w.dispatchEvent(new pc.w.Event('pagehide'));
  await wait(850);
  assert.ok(db['stu-1'].pc?.v?.lessons);
  console.log('pc', Object.keys(db['stu-1'].pc.v.lessons));
  pc.close();
}

// 2. Eski yerel kayıtları (10. derse gelmiş öğrenci + Misafir) Supabase'deki mevcut kayıtla kayıpsız birleştirme testi
const ahmetRow = { id: 'stu-ahmet', sinif: 'Bilgisayar · Öğlen', ad: 'Ahmet' };
list.push(ahmetRow);
db['stu-ahmet'] = {
  pc: {
    s: 1,
    v: {
      lessons: {
        'bilgisayara-giris': { done: true, step: 5 },
      },
    },
  },
};
ls = {
  // Eski bilgisayarda küçük harfle "ahmet" yazılmış ve 2 farklı ders bitirilmiş
  'bilgisayar-dersleri.v2@ahmet': JSON.stringify({
    lessons: {
      fare: { done: true, step: 8 },
      klavye: { done: true, step: 6 },
    },
    logs: { hiz: [{ at: 1000, wpm: 24 }] },
  }),
  // Aynı bilgisayarda Misafir olarak da 1 ders bitirilmiş
  'bilgisayar-dersleri.v2': JSON.stringify({
    lessons: {
      masausto: { done: true, step: 4 },
    },
  }),
};
ss = {};

let mergePage = page('index');
await wait();
assert.ok(!mergePage.q('.school .mergebtn').hidden, 'Eski kayıt birleştirme düğmesi görünmeli');
mergePage.q('.school .mergebtn').click();
await wait();
const rows = mergePage.qa('.school .mrow');
assert.equal(rows.length, 2, 'Hem ahmet hem Misafir yerel kaydı bulunmalı');
// İlk satır: ahmet -> otomatik olarak Supabase'deki Ahmet seçili gelmeli
assert.equal(rows[0].querySelector('select').value, 'stu-ahmet');
rows[0].querySelector('button').click();
await wait(150);
// İkinci satır: Misafir -> Ahmet seçip birleştir
const guestRow = mergePage.qa('.school .mrow')[1];
guestRow.querySelector('select').value = 'stu-ahmet';
guestRow.querySelector('button').click();
await wait(150);

const mergedLessons = db['stu-ahmet'].pc.v.lessons;
assert.equal(mergedLessons['bilgisayara-giris']?.done, true, 'Sunucudaki mevcut ders korunmalı');
assert.equal(mergedLessons.fare?.done, true, 'Yereldeki 1. eski ders birleşmeli');
assert.equal(mergedLessons.klavye?.done, true, 'Yereldeki 2. eski ders birleşmeli');
assert.equal(mergedLessons.masausto?.done, true, 'Misafir dersi de seçilen öğrenciye birleşmeli');
assert.equal(db['stu-ahmet'].pc.v.logs.hiz[0].wpm, 24, 'Yazma hızı geçmişi korunmalı');
console.log('legacy local + cloud lossless merge passed');
mergePage.close();

// 3. Öğretmen canlı ilerleme özeti (#ozet): giriş penceresi üstünü kapatmadan açılmalı ve hem Bilgisayar hem Robotik gruplarını göstermeli
ss = {};
let oz = page('index', '#ozet');
await wait(120);
assert.equal(oz.q('#pick').hidden, true, '#ozet açıldığında giriş penceresi üstünü kapatmamalı');
assert.match(oz.q('#ozet').textContent, /Ahmet/);
oz.q('[data-ozedit="stu-ahmet"]').click();
await wait(20);
assert.ok(oz.q('.oz-dlg'), 'Hafta düzenleme penceresi açılmalı');
// 3. haftaya kadar işaretle
oz.q('.oz-dlg [data-upto="2"]').click();
await wait(120);
assert.ok(db['stu-ahmet'].pc.v.lessons.fare?.done);
assert.ok(oz.q('.oz-dlg .oz-row.done'));
oz.q('.oz-dlg .oz-close').click();

oz.q('[data-ozf="Robotik · Sabah"]').click();
await wait(30);
assert.match(oz.q('#ozet').textContent, /Ada/);
assert.match(oz.q('#ozet').textContent, /Nova/);
oz.q('[data-ozedit="stu-1"]').click();
await wait(20);
oz.q('.oz-dlg [data-upto="1"]').click();
await wait(120);
assert.equal(db['stu-1']['robo-ilerleme-v2'].v[8]?.done, true, 'Robotik 2. hafta (8. bölüm) tamamlanmalı');
oz.q('.oz-dlg .oz-close').click();
console.log('live teacher summary (#ozet) + week editor passed');
oz.close();

// 4. Oturumu kapat: bekleyen kayıt önce sunucuya gider; girişte başka öğrencinin eşitlenmiş kaydı silinir
ls['okul-v1:veri:stu-1:robo-taslak-cikis'] = JSON.stringify({ v: { blocks: 7 }, s: 0, dirty: true });
ls['okul-v1:veri:baska:pc'] = JSON.stringify({ v: {}, s: 1 });
ss = { 'okul-aktif': JSON.stringify({ id: 'stu-1', sinif: 'Robotik · Sabah', ad: 'Ada' }) };
let r = page('robot');
await wait();
r.q('#who').click();
await wait();
r.q('.school .guest').click();
await wait(150);
assert.equal(db['stu-1']['robo-taslak-cikis']?.v?.blocks, 7);
assert.equal(r.w.sessionStorage.getItem('okul-aktif'), null);
r.close();

ss = {};
r = page('robot');
await wait();
r.qa('.school .shifts button')[0].click();
await wait(20);
r.q('.school .names button').click();
await wait();
assert.equal(r.w.localStorage.getItem('okul-v1:veri:baska:pc'), null);
console.log('logout flush + tidy passed');
r.close();

assert.equal(errors.length, 0);
