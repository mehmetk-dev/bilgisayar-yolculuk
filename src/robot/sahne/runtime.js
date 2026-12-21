// Sahne dünyası ve blok yorumlayıcısı (ekrandan bağımsız; testlerde de çalışır)
// Scratch'teki gibi: her betik ayrı bir "iş parçacığı"dır, döngüler her turda bir kare bekler
import { BLOCKS, slotsOf } from './blocks.js';
import { COSTUMES, BACKDROPS } from './costumes.js';

export const W = 240;
export const H = 180;
export const BEAT = 0.5; // saniye (tempo 120)
const SOUND_LEN = { pop: 0.2, miyav: 0.6, hav: 0.5, davul: 0.3, zil: 0.8, boing: 0.5, alkis: 0.7, kazandin: 1 };

const normDir = (d) => { let r = ((d + 180) % 360 + 360) % 360 - 180; if (r === -180) r = 180; return r; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function createWorld(setup, progs, opt = {}) {
  const w = {
    t: 0,
    random: opt.random || Math.random,
    backdrop: setup.backdrop || 'beyaz',
    vars: { ...(setup.vars || {}) },
    sprites: [],
    threads: [],
    keys: new Set(),
    mouse: { x: 0, y: 0, down: false },
    answer: '',
    asking: null,
    timer0: 0,
    penLines: [],
    penOps: [],
    log: { touch: new Set(), answers: [], clones: 0, said: [], sounds: [], notes: [], keyNotes: new Set(), bcasts: [], backdrops: [], keys: [], clicks: [], flags: 0 },
    onSound: null,
    mem: {},
    onNote: null,
  };

  for (const d of setup.sprites) {
    const c = COSTUMES[d.costume];
    w.sprites.push({
      name: d.name, costume: d.costume, frame: (d.frame || 1) - 1,
      x: d.x ?? 0, y: d.y ?? 0, dir: d.dir ?? 90, size: d.size ?? 100, visible: d.visible !== false,
      rot: d.rot || 'lr', effect: 0, say: null, turned: 0, rightTurn: 0, frames: 0, pen: { down: false, color: '#4c97ff', size: 3 },
      w: c.w, h: c.h, scripts: progs[d.name] || [], uid: w.sprites.length + 1,
    });
  }
  const sprite = (name) => w.sprites.find((s) => s.name === name && !s.isClone) || w.sprites.find((s) => s.name === name);
  w.sprite = sprite;

  // --- kukla işlemleri ---
  const dims = (sp) => [sp.w * sp.size / 100, sp.h * sp.size / 100];
  const bbox = (sp, k = 1) => { const [bw, bh] = dims(sp); return { l: sp.x - bw / 2 * k, r: sp.x + bw / 2 * k, b: sp.y - bh / 2 * k, t: sp.y + bh / 2 * k }; };
  const overlap = (a, b) => a.l < b.r && a.r > b.l && a.b < b.t && a.t > b.b;

  // 25. bölümde ok blokları duvarı geçemez. Başa dönme kuralı öğrenciye ait.
  function mazeMouse(sp) {
    return w.backdrop === 'labirent2' && sp.name === 'Fare';
  }

  function moveAxis(sp, axis, delta) {
    let next = sp[axis] + delta;
    const horizontal = axis === 'x';
    if (mazeMouse(sp)) {
      const box = bbox(sp);
      for (const [l, b, r, t] of BACKDROPS[w.backdrop].walls) {
        if (horizontal ? box.t <= b || box.b >= t : box.r <= l || box.l >= r) continue;
        // En yakın yüzeyde dur, büyük adımlarda bile duvarı atlama.
        const gap = delta > 0 ? (horizontal ? l - box.r : b - box.t)
                              : (horizontal ? r - box.l : t - box.b);
        if (delta > 0 && gap >= 0) next = Math.min(next, sp[axis] + gap);
        if (delta < 0 && gap <= 0) next = Math.max(next, sp[axis] + gap);
      }
    }
    setPos(sp, horizontal ? next : sp.x, horizontal ? sp.y : next);
  }

  function setPos(sp, x, y) {
    x = clamp(x, -W, W);
    y = clamp(y, -H, H);
    if (sp.pen.down && (x !== sp.x || y !== sp.y)) {
      const line = { x1: sp.x, y1: sp.y, x2: x, y2: y, color: sp.pen.color, size: sp.pen.size };
      w.penLines.push(line);
      w.penOps.push(line);
    }
    sp.x = x;
    sp.y = y;
  }
  w.setPos = setPos;

  // Kod içinde sorulan her “dokunuyor mu?” cevabı evet ise kaydedilir (görev denetimi için)
  function touching(sp, o) {
    const r = touching0(sp, o);
    if (r) w.log.touch.add(sp.name + '>' + o);
    return r;
  }
  function touching0(sp, o) {
    if (!sp.visible) return false;
    if (o === 'kenar') { const b = bbox(sp); return b.l <= -W || b.r >= W || b.b <= -H || b.t >= H; }
    if (o === 'duvar' && mazeMouse(sp)) {
      const box = bbox(sp);
      return BACKDROPS[w.backdrop].walls.some(([l, b, r, t]) =>
        box.l <= r && box.r >= l && box.b <= t && box.t >= b);
    }
    if (o === 'duvar') { const b = bbox(sp, 0.8); return (BACKDROPS[w.backdrop].walls || []).some(([x1, y1, x2, y2]) => overlap(b, { l: x1, b: y1, r: x2, t: y2 })); }
    if (o === 'fare') { const b = bbox(sp); return w.mouse.x >= b.l && w.mouse.x <= b.r && w.mouse.y >= b.b && w.mouse.y <= b.t; }
    // Aynı adlı bütün kuklalar (klonlar dahil) denenir
    const b = bbox(sp, 0.75);
    return w.sprites.some((other) => other.name === o && other !== sp && other.visible && overlap(b, bbox(other, 0.75)));
  }
  w.touching = touching;

  function bounce(sp) {
    const b = bbox(sp);
    if (b.r > W) { sp.dir = normDir(-sp.dir); sp.x -= b.r - W; }
    else if (b.l < -W) { sp.dir = normDir(-sp.dir); sp.x += -W - b.l; }
    if (b.t > H) { sp.dir = normDir(180 - sp.dir); sp.y -= b.t - H; }
    else if (b.b < -H) { sp.dir = normDir(180 - sp.dir); sp.y += -H - b.b; }
  }

  // --- değerler ve koşullar ---
  function num(sp, v) {
    if (typeof v === 'number') return v;
    if (v == null) return 0;
    if (typeof v === 'string') { const n = parseFloat(v.replace(',', '.')); return Number.isFinite(n) ? n : 0; }
    switch (v.r) {
      case 'rand': {
        const a = num(sp, v.a);
        const b = num(sp, v.b);
        const lo = Math.min(a, b);
        const hi = Math.max(a, b);
        return Number.isInteger(lo) && Number.isInteger(hi) ? lo + Math.floor(w.random() * (hi - lo + 1)) : lo + w.random() * (hi - lo);
      }
      case 'x': return Math.round(sp.x);
      case 'y': return Math.round(sp.y);
      case 'dir': return sp.dir;
      case 'mx': return Math.round(w.mouse.x);
      case 'my': return Math.round(w.mouse.y);
      case 'var': return num(sp, w.vars[v.v]);
      case 'answer': return num(sp, String(w.answer));
      case 'join': return num(sp, String(val(sp, v.a)) + String(val(sp, v.b)));
      case 'timer': return Math.round((w.t - w.timer0) * 10) / 10;
      case 'op': {
        const a = num(sp, v.a);
        const b = num(sp, v.b);
        const r = v.o === '+' ? a + b : v.o === '-' ? a - b : v.o === '*' ? a * b : b ? a / b : 0;
        return Math.round(r * 1e6) / 1e6;
      }
      default: return 0;
    }
  }
  // Ham değer: cevap ve değişkenler yazı da olabilir
  const val = (sp, v) => {
    if (v && typeof v === 'object') {
      if (v.r === 'answer') return w.answer;
      if (v.r === 'var') return w.vars[v.v] ?? 0;
      if (v.r === 'join') return String(val(sp, v.a)) + String(val(sp, v.b));
      return num(sp, v);
    }
    return v ?? '';
  };
  const text = (sp, v) => String(val(sp, v));
  w.num = num;

  function cond(sp, c) {
    if (!c) return false;
    switch (c.k) {
      case 'touch': return touching(sp, c.o);
      case 'key': return w.keys.has(c.key);
      case 'mouse': return w.mouse.down;
      case 'cmp': {
        const ra = val(sp, c.a);
        const rb = val(sp, c.b);
        // Yalnızca düz sayılar (5, -2.5, 2,5) sayı sayılır; “0x10”, “1e3” gibi yazılar metin olarak karşılaştırılır
        const isN = (x) => typeof x === 'number' || /^\s*-?(\d+([.,]\d+)?|[.,]\d+)\s*$/.test(String(x));
        if (isN(ra) && isN(rb)) {
          const a = num(sp, typeof ra === 'number' ? ra : String(ra));
          const b = num(sp, typeof rb === 'number' ? rb : String(rb));
          return c.op === '<' ? a < b : c.op === '>' ? a > b : Math.abs(a - b) < 1e-9;
        }
        // Yazılar büyük-küçük harf farkı gözetmeden karşılaştırılır (Scratch gibi)
        const a = String(ra).trim().toLocaleLowerCase('tr');
        const b = String(rb).trim().toLocaleLowerCase('tr');
        return c.op === '<' ? a < b : c.op === '>' ? a > b : a === b;
      }
      default: return false;
    }
  }

  // --- yorumlayıcı ---
  function* waitFor(s) {
    const t0 = w.t;
    while (w.t < t0 + s) yield;
  }

  function* runList(sp, list, th) {
    for (const b of list) {
      if (th.dead) return;
      th.cur = b.id;
      yield* runBlock(sp, b, th);
    }
  }

  function* loopBody(sp, b, th) {
    yield* runList(sp, b.body, th);
    th.cur = b.id;
    yield;
  }

  function* runBlock(sp, b, th) {
    const a = b.args;
    const N = (k) => num(sp, a[k]);
    switch (b.op) {
      case 'move': { const r = sp.dir * Math.PI / 180; const n = N('n'); setPos(sp, sp.x + n * Math.sin(r), sp.y + n * Math.cos(r)); break; }
      case 'turnR':
      case 'turnL': {
        const angle = N('n') * (b.op === 'turnR' ? 1 : -1);
        sp.dir = normDir(sp.dir + angle);
        sp.rightTurn += Math.max(0, angle);
        sp.turned += Math.abs(angle);
        break;
      }
      case 'goto': setPos(sp, N('x'), N('y')); break;
      case 'gotoRand': setPos(sp, Math.round(w.random() * 440 - 220), Math.round(w.random() * 320 - 160)); break;
      case 'gotoMouse': setPos(sp, w.mouse.x, w.mouse.y); break;
      case 'glide': {
        const s = Math.max(0, N('s'));
        const x0 = sp.x;
        const y0 = sp.y;
        const x1 = N('x');
        const y1 = N('y');
        const t0 = w.t;
        while (w.t < t0 + s) {
          const k = (w.t - t0) / s;
          setPos(sp, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k);
          yield;
        }
        setPos(sp, x1, y1);
        break;
      }
      case 'point': sp.dir = normDir(N('d')); break;
      case 'chx': moveAxis(sp, 'x', N('n')); break;
      case 'setx': setPos(sp, N('n'), sp.y); break;
      case 'chy': moveAxis(sp, 'y', N('n')); break;
      case 'sety': setPos(sp, sp.x, N('n')); break;
      case 'bounce': bounce(sp); break;
      case 'gotoT': {
        const o = a.o === 'fare' ? w.mouse : sprite(a.o);
        if (o) setPos(sp, o.x, o.y);
        break;
      }
      case 'pointTo': {
        const o = a.o === 'fare' ? w.mouse : sprite(a.o);
        if (o) sp.dir = normDir(Math.round(Math.atan2(o.x - sp.x, o.y - sp.y) * 180 / Math.PI));
        break;
      }

      case 'say': case 'sayFor': case 'thinkFor': {
        const say = { text: text(sp, a.t), think: b.op === 'thinkFor' };
        sp.say = say.text ? say : null;
        w.log.said.push({ sp: sp.name, text: say.text, t: w.t });
        if (b.op !== 'say') {
          yield* waitFor(N('s'));
          if (sp.say === say) sp.say = null;
        }
        break;
      }
      case 'costume': sp.frame = clamp((+a.c || 1) - 1, 0, COSTUMES[sp.costume].frames.length - 1); break;
      case 'costumeN': { const n = COSTUMES[sp.costume].frames.length; sp.frame = (((Math.round(N('n')) - 1) % n) + n) % n; break; }
      case 'next': sp.frame = (sp.frame + 1) % COSTUMES[sp.costume].frames.length; sp.frames++; break;
      case 'backdrop': w.backdrop = a.b; w.log.backdrops.push(a.b); break;
      case 'size': sp.size = clamp(N('n'), 5, 400); break;
      case 'chsize': sp.size = clamp(sp.size + N('n'), 5, 400); break;
      case 'color': sp.effect = (sp.effect + N('n')) % 200; break;
      case 'clearfx': sp.effect = 0; break;
      case 'show': sp.visible = true; break;
      case 'hide': sp.visible = false; sp.say = null; break;

      case 'sound': case 'soundW':
        w.log.sounds.push({ sp: sp.name, snd: a.snd, t: w.t });
        w.onSound?.(a.snd, sp);
        if (b.op === 'soundW') yield* waitFor(SOUND_LEN[a.snd] || 0.4);
        break;
      case 'note': {
        const beats = Math.max(0, N('b'));
        w.log.notes.push(+a.note);
        const hat = th.script[0];
        if (hat.op === 'key') w.log.keyNotes.add(hat.args.key + ':' + a.note);
        w.onNote?.(+a.note, beats * BEAT, sp);
        yield* waitFor(beats * BEAT);
        break;
      }
      case 'rest': yield* waitFor(Math.max(0, N('b')) * BEAT); break;

      case 'wait': yield* waitFor(Math.max(0, N('s'))); break;
      case 'repeat': { const n = Math.round(N('n')); for (let i = 0; i < n && !th.dead; i++) yield* loopBody(sp, b, th); break; }
      case 'forever': while (!th.dead) yield* loopBody(sp, b, th); break;
      case 'if': if (cond(sp, a.c)) yield* runList(sp, b.body, th); break;
      case 'ife': yield* runList(sp, cond(sp, a.c) ? b.body : b.body2, th); break;
      case 'waitUntil': while (!cond(sp, a.c)) yield; break;
      case 'until': while (!th.dead && !cond(sp, a.c)) yield* loopBody(sp, b, th); break;
      case 'stop': w.stopAll(); th.dead = true; break;
      case 'clone': makeClone(a.o === 'kendim' || !a.o ? sp : sprite(a.o)); break;
      case 'delClone':
        if (sp.isClone) { deleteClone(sp); th.dead = true; }
        break;
      case 'ask': {
        const q = text(sp, a.t);
        sp.say = sp.visible && q ? { text: q, think: false } : null;
        w.asking = { sp, text: q };
        while (w.asking) yield;
        if (sp.say?.text === q) sp.say = null;
        break;
      }
      case 'resetTimer': w.timer0 = w.t; break;

      case 'clear': w.penLines = []; w.penOps.push({ clear: true }); break;
      case 'down':
        sp.pen.down = true;
        { const dot = { x1: sp.x, y1: sp.y, x2: sp.x + 0.01, y2: sp.y, color: sp.pen.color, size: sp.pen.size, dot: true }; w.penLines.push(dot); w.penOps.push(dot); }
        break;
      case 'up': sp.pen.down = false; break;
      case 'pcolor': sp.pen.color = a.col; break;
      case 'psize': sp.pen.size = clamp(N('n'), 1, 60); break;
      case 'stamp': w.penOps.push({ stamp: { costume: sp.costume, frame: sp.frame, x: sp.x, y: sp.y, dir: sp.dir, size: sp.size, rot: sp.rot, effect: sp.effect, w: sp.w, h: sp.h } }); break;

      case 'setv': w.vars[a.v] = N('n'); break;
      case 'chv': w.vars[a.v] = num(sp, w.vars[a.v]) + N('n'); break;

      case 'bcast': broadcast(a.msg); break;
      case 'bcastw': {
        const started = broadcast(a.msg);
        while (started.some((t) => !t.done)) yield;
        break;
      }
      default: break;
    }
  }

  // --- iş parçacıkları ---
  // --- klonlar ---
  let cloneUid = 1000;
  function makeClone(src) {
    if (!src || w.sprites.filter((s) => s.isClone).length >= 100) return;
    const c = { ...src, isClone: true, uid: ++cloneUid, say: null, pen: { ...src.pen }, turned: 0, rightTurn: 0, frames: 0 };
    w.sprites.splice(w.sprites.indexOf(src) + 1, 0, c);
    w.log.clones++;
    for (const s of c.scripts) if (s[0] && s[0].op === 'cloneStart') start(c, s);
  }
  function deleteClone(c) {
    w.sprites = w.sprites.filter((s) => s !== c);
    for (const t of w.threads) if (t.sp === c) { t.dead = true; t.done = true; }
  }
  w.answerQ = (v) => {
    w.answer = String(v);
    w.log.answers.push(w.answer);
    w.asking = null;
  };

  function start(sp, script) {
    for (const t of w.threads) if (t.script === script && t.sp === sp) { t.dead = true; t.done = true; }
    const th = { sp, script, done: false, dead: false, cur: script[0].id };
    th.gen = runList(sp, script.slice(1), th);
    w.threads.push(th);
    return th;
  }
  const hats = (op, test = () => true) => {
    const out = [];
    // 🏁 sadece asıl kuklaları başlatır; tuş ve haber olayları klonlarda da çalışır
    for (const sp of w.sprites.slice()) {
      if (sp.isClone && op === 'flag') continue;
      for (const s of sp.scripts) if (s[0] && s[0].op === op && test(s[0])) out.push(start(sp, s));
    }
    return out;
  };
  function broadcast(msg) {
    w.log.bcasts.push(msg);
    return hats('recv', (h) => h.args.msg === msg);
  }

  w.flag = () => { w.log.flags++; w.timer0 = w.t; return hats('flag'); };
  w.keyDown = (k) => {
    if (!w.keys.has(k)) w.log.keys.push(k);
    w.keys.add(k);
    hats('key', (h) => h.args.key === k);
  };
  w.keyUp = (k) => w.keys.delete(k);
  w.clickSprite = (name, obj) => {
    const sp = obj || sprite(name);
    if (!sp) return;
    w.log.clicks.push(name);
    for (const s of sp.scripts) if (s[0] && s[0].op === 'click') start(sp, s);
  };
  w.stopAll = () => {
    for (const t of w.threads) { t.dead = true; t.done = true; }
    w.threads = [];
    w.sprites = w.sprites.filter((s) => !s.isClone);
    w.asking = null;
  };
  w.running = () => w.threads.some((t) => !t.done);

  w.step = (dt) => {
    w.t += dt;
    for (const th of w.threads.slice()) {
      if (th.done) continue;
      const r = th.gen.next();
      if (r.done) th.done = true;
    }
    w.threads = w.threads.filter((t) => !t.done);
  };

  return w;
}

// Programda bir bloğun kullanılıp kullanılmadığı (görev şartları için)
export function programUses(progs, op) {
  const any = (list) => list.some((b) => b.op === op || slotsOf(b).some((s) => any(b[s])));
  return Object.values(progs).some((scripts) => scripts.some((s) => s[0] && BLOCKS[s[0].op].kind === 'hat' && any(s)));
}
