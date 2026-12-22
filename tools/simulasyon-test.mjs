// İki tarayıcı oturumu, paylaşılan ve ayrı depolar, sürüm kontrollü sahte okul RPC.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { build } from 'esbuild';

const bundle = await build({
  stdin: { resolveDir: process.cwd(), contents: `
    export { pcProfile } from './src/dersler/profil.js';
    export { flush, mergeField } from './src/okul.js';
  ` },
  bundle: true, write: false, format: 'iife', globalName: 'apiTest',
});
const db = new Map();
let onRead, keepalive;
function device(id, storage = {}, key = 'guest') {
  const context = {
    Blob, structuredClone, AbortSignal, navigator: { onLine: true },
    addEventListener() {}, setInterval() {}, setTimeout() {}, clearTimeout() {},
    sessionStorage: { getItem: () => id ? JSON.stringify({ id }) : null },
    localStorage: Object.assign(storage, {
      getItem: k => storage[k] ?? null,
      setItem: (k, v) => { storage[k] = v; },
    }),
    async fetch(_url, options) {
      keepalive = options.keepalive;
      const { islem, bilgi } = JSON.parse(options.body);
      const row = db.get(bilgi.id);
      if (islem === 'oku') {
        onRead?.();
        return { ok: true, json: () => ({ kayit: { pc: structuredClone(row) } }) };
      }
      assert.equal(islem, 'yaz');
      const s = (row?.s || 0) === bilgi.s ? bilgi.s + 1 : 0;
      if (s) db.set(bilgi.id, { s, v: bilgi.v });
      return { ok: true, json: () => ({ s }) };
    },
  };
  vm.runInNewContext(bundle.outputFiles[0].text, context);
  const { pcProfile, flush, mergeField } = context.apiTest;
  return { ...pcProfile(key), flush, mergeField };
}

const shared = {};
const a = device('1', shared);
const lessons = { test20: { done: true } };
a.saveLessons({ lessons });
const first = a.openOffice();
assert.throws(() => first.pause(2, {}), /açık değil/);
assert.throws(() => first.complete(1, { ok: false }), /doğrulanmadı/);
const files = [{ id: 'n25', source: 'takvim', name: 'Toplantı Takvimi.docx', parent: 'n24' }];
first.pause(1, { files }, { hints: 2, issue: 'yanlış klasör' });
await a.flush();
assert.equal(device('2', shared).read().sim, undefined);
const reload = device('1', shared).openOffice();
assert.equal(reload.state().draft.files[0].parent, 'n24');
reload.complete(1, { ok: true, day: 1 });
assert.throws(() => first.restart(1), /Başka bir oturum/);
a.saveLessons({ lessons, seen: 10 });
await a.flush();
assert.equal(db.get('1').v.sim.buro.days[0].hints, 2);
assert.deepEqual(db.get('1').v.lessons, lessons);

// İkinci cihazın öğrenci seçiminde gelen kayıt.
const remote = () => ({ 'okul-v1:veri:1:pc': JSON.stringify(db.get('1')) });
const b = device('1', remote());
const second = b.openOffice();
assert.equal(second.state().days.length, 1);
const word = { text: 'Cuma 14.00 Mavi Salon', logo: 'yildiz', html: 'data:image/png;base64,' + 'a'.repeat(80000) };
const draft = { word, mail: { to: 'satis@yildizticaret.ornek', attachments: [{ ...word, text: 'Eski saat', pdf: true }] } };
second.pause(2, draft);
const saved = JSON.stringify(b.read().sim);
assert.ok(!saved.includes('base64'));
assert.ok(Buffer.byteLength(saved) < 15 * 1024);
assert.equal(b.openOffice().state().draft.mail.attachments[0].text, 'Eski saat');
assert.throws(() => second.pause(2, { word: { text: 'ş'.repeat(8000) } }), /15 KiB/);
assert.equal(JSON.stringify(b.read().sim), saved);
console.log('Örnek taslak:', Buffer.byteLength(saved), 'bayt');
await b.flush();

// İlk cihaz eski sürümle yazarken, sunucu yanıtı sırasında tekrar düzenleme yapılıyor.
const resumed = a.openOffice();
resumed.pause(2, draft);
onRead = () => resumed.restart(2);
await a.flush();
onRead = null;
await a.flush();
assert.equal(db.get('1').v.sim.buro.attempt, 1);
assert.deepEqual(db.get('1').v.sim.buro.draft, {});
const final = a.openOffice();
final.complete(2, { day: 2, ok: true, notice: word });
await a.flush();
second.pause(2, draft, { hints: 1 });
await b.flush();
assert.equal(b.read().sim.buro.days.length, 2);
assert.equal(b.read().sim.buro.days[1].notice.logo, 'yildiz');
assert.throws(() => b.openOffice().restart(2), /açık değil/);
assert.equal(b.mergeField('pc', { lessons }, b.read()).sim.buro.days.length, 2);
b.saveLessons({ lessons, logs: { test: [{ text: 'ş'.repeat(31000) }] } });
await b.flush();
assert.equal(keepalive, false);

const local = {};
const guest = device(null, local, 'guest-A');
guest.openOffice().pause(1, { files });
assert.equal(device(null, local, 'guest-B').read().sim, undefined);
assert.equal(device(null, local, 'guest-A').openOffice().state().draft.files.length, 1);
const blocked = guest.openOffice();
local.setItem = () => { throw Error('QuotaExceededError'); };
assert.throws(() => blocked.restart(1), /kaydedilemedi/);
assert.equal(blocked.state().draft.files.length, 1);
assert.equal(guest.openOffice().state().draft.files.length, 1);
console.log('Gün kilidi, taslak, sıfırlama, profil ayrımı, iki cihaz ve kayıt çakışması geçti.');

const separate = device(null, {}, 'both');
const office = separate.openOffice();
const market = separate.openOffice('magaza');
office.pause(1,{files});
market.pause(1,{editing:{cells:{A1:'Ürün'}},mail:{body:'Sayım'}},{hints:2});
const versions = separate.read();
office.complete(1,{ok:true,day:1});
market.restart(1);
const newer = separate.read();
assert.equal(newer.sim.buro.days.length,1);
assert.equal(newer.sim.magaza.attempt,1);
assert.equal(versions.sim.magaza.draft.mail.body,'Sayım');
const mixed = separate.mergeField('pc', {sim:{buro:newer.sim.buro,magaza:versions.sim.magaza}},
  {sim:{buro:versions.sim.buro,magaza:newer.sim.magaza}});
assert.equal(mixed.sim.buro.days.length,1);
assert.equal(mixed.sim.magaza.attempt,1);
console.log('İki meslekte taslak, sıfırlama ve karışık sürüm birleştirme geçti.');
