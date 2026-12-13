import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const wait = (n = 50) => new Promise((r) => setTimeout(r, n));
let approved = false,
  db = {},
  list = [],
  errors = [],
  offline = false;
let ls = {},
  ss = {};
const vc = new VirtualConsole();
vc.on('jsdomError', (e) => {
  if (e.message.includes('navigation') || e.message.includes('canvas')) return;
  errors.push(e);
  console.log(e.message.slice(0, 120), e.cause?.stack?.slice(0, 300));
});
function page(name) {
  const html = fs.readFileSync((process.argv[2] || '.') + '/dist/' + name + '.html', 'utf8');
  const dom = new JSDOM(html.slice(0, html.lastIndexOf('<script>')).replace(/<style>[\s\S]*?<\/style>/g, ''), {
    runScripts: 'outside-only',
    url: 'https://school.test/' + name + '.html',
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(w) {
      Object.assign(w.localStorage, ls);
      Object.assign(w.sessionStorage, ss);
      w.structuredClone = structuredClone;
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
        if (!approved) return send({ bekle: a === 'istek' ? 'TEST123' : '' });
        if (a === 'liste') return send({ liste: list });
        if (a === 'ekle') {
          list.push({ ...d, id: 'example' });
          return send({ id: 'example' });
        }
        if (a === 'oku') return send({ kayit: db });
        if (a === 'yaz') {
          if ((db[d.alan]?.s || 0) !== d.s) return send({ s: null });
          db[d.alan] = { s: d.s + 1, v: d.v };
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
    close: () => {
      ls = { ...w.localStorage };
      ss = { ...w.sessionStorage };
      w.close();
    },
  };
}
for (let i = 0; i < 2; i++) {
  ls = {};
  ss = {};
  let pc = page('index');
  await wait();
  pc.q('#pick .pickbox > button:last-child').click();
  await wait();
  if (!i) {
    assert.match(pc.q('#pick').textContent, /TEST123/);
    approved = true;
    pc.q('.school .refresh').click();
    await wait();
    pc.q('[aria-label="Sınıf adı"]').value = 'Sabah 3';
    pc.q('[aria-label="Öğrenci adı"]').value = 'Ada';
    pc.q('.school form button').click();
    await wait();
  }
  pc.q('.school .names button').click();
  pc.q('.school .start button').click();
  await wait();
  pc.close();
  assert.match(ss['okul-aktif'], /Ada/);
  let r = page('robot');
  await wait();
  assert.equal(r.q('#resetAll'), null);
  if (i) {
    assert.ok(db['robo-ilerleme-v2'].v.last);
    assert.match(r.q('#atolye').textContent, /Nova/);
    console.log('second browser restored');
    r.close();
    break;
  }
  offline = true;
  r.q('#atolye').click();
  r.q('.atolye input').value = 'Nova';
  const pick = (i, k, v) => {
    r.q('.atolye nav').children[i].click();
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
  assert.ok(!db['robo-maskot']);
  offline = false;
  r.w.dispatchEvent(new r.w.Event('online'));
  await wait();
  assert.equal(db['robo-maskot'].v.ad, 'Nova');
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
  r.q('#who').click();
  await wait();
  r.q('.school .names button').click();
  r.q('.school .start button:last-child').click();
  await wait();
  r.close();
  pc = page('index');
  assert.equal(pc.q('#who').textContent, 'Ada');
  pc.w.location.hash = pc.q('a[href^="#ders/"]').hash;
  await wait();
  pc.w.dispatchEvent(new pc.w.Event('pagehide'));
  await wait(850);
  assert.ok(db.pc?.v?.lessons);
  console.log('pc', Object.keys(db.pc.v.lessons));
  pc.close();
}
// Oturumu kapat: bekleyen kayıt önce sunucuya gider; girişte başka öğrencinin eşitlenmiş kaydı silinir
ls['okul-v1:veri:example:robo-taslak-cikis'] = JSON.stringify({ v: 7, s: 0, dirty: true });
ls['okul-v1:veri:baska:pc'] = JSON.stringify({ v: {}, s: 1 });
let r = page('robot');
await wait();
r.q('#who').click();
await wait();
r.q('.school .exit').click();
await wait(150);
assert.equal(db['robo-taslak-cikis']?.v, 7);
assert.equal(r.w.sessionStorage.getItem('okul-aktif'), null);
r.close();
ss = {};
r = page('index');
await wait();
r.q('.school .names button').click();
r.q('.school .start button').click();
await wait();
assert.equal(r.w.localStorage.getItem('okul-v1:veri:baska:pc'), null);
console.log('logout flush + tidy passed');
r.close();
assert.equal(errors.length, 0);
