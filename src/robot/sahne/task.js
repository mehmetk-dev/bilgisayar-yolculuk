import { sprintPanel } from './sprint.js';
// Scratch görevi: talimat + hedef listesi, blok editörü ve sahne bir arada
import { createWorld, programUses } from './runtime.js';
import { createStage, thumb } from './stage.js';
import { createEditor, bid } from './editor.js';
import { mk, SOUNDS, NOTES } from './blocks.js';
import { COSTUMES, BACKDROPS } from './costumes.js';
import { playSound, playNote, unlockSound } from './sound.js';
import { prefs, play, confetti, toast, hideToast, pload as load, psave as save, pdel, esc } from '../robo.js';

const clone = (x) => JSON.parse(JSON.stringify(x));
const draftKey = (ctx, i) => `robo-taslak-${ctx.L.no}-${ctx.L.steps[i].draftId ?? i}`;

// Kısa yazımlı kurulumdan (step.setup) programları üretir
function presetProgs(setup) {
  const p = {};
  for (const s of setup.sprites) p[s.name] = (s.scripts || []).map((sc) => sc.map((b) => mk(b, bid)));
  return p;
}

// Görev hedeflerinin denetlediği şeyler (lessons içindeki f(api) fonksiyonları kullanır)
export function makeApi(w, progs, changed = () => true) {
  return {
    w,
    t: w.t,
    sp: (n) => w.sprite(n),
    said: (txt, n) => w.log.said.some((s) => (!n || s.sp === n) && (!txt || s.text.toLocaleLowerCase('tr').includes(txt.toLocaleLowerCase('tr')))),
    sounds: (snd, n) => w.log.sounds.filter((s) => (!snd || s.snd === snd) && (!n || s.sp === n)).length,
    notes: w.log.notes,
    bcast: (m) => w.log.bcasts.includes(m),
    backdrops: w.log.backdrops,
    keys: w.log.keys,
    clicks: (n) => w.log.clicks.filter((c) => !n || c === n).length,
    lines: w.penLines.filter((l) => !l.dot),
    vars: w.vars,
    uses: (op) => programUses(progs, op),
    flagged: () => w.log.flags > 0,
    touching: (a, b) => w.touching(w.sprite(a), b),
    touched: (a, b) => w.log.touch.has(a + '>' + b) || w.touching(w.sprite(a), b),
    mem: w.mem,
    changed,
    count: (op) => { let c = 0; const walk = (l) => l.forEach((b) => { if (b.op === op) c++; ['body', 'body2'].forEach((k) => b[k] && walk(b[k])); }); Object.values(progs).forEach((ss) => ss.forEach(walk)); return c; },
    hats: (op, n) => Object.entries(progs).filter(([k]) => !n || k === n).reduce((c, [, ss]) => c + ss.filter((s) => s[0]?.op === op && s.length > 1).length, 0),
  };
}

// Kalabalık paletlerde örnek programın kullandığı bloklarla başla.
// Serbest projelerde ve farklı çözümlerde tam palet her zaman açılabilir.
export function suggestedBlocks(step) {
  if (step.shortlist) return step.shortlist;
  if (step.free || step.blocks.length < 10 || !step.sol) return null;
  const used = new Set();
  function visit(list) {
    for (const [op, ...args] of list) {
      used.add(op);
      for (const arg of args) if (Array.isArray(arg)) visit(arg);
    }
  }
  for (const scripts of Object.values(step.sol)) scripts.forEach(visit);
  return step.blocks.filter(op => used.has(op));
}

export function renderScratch(el, step, done, prev, ctx) {
  // Başlangıç: bu adımın taslağı > (keep ise) önceki adımın taslağı > hazır kurulum
  const saved = load(draftKey(ctx, ctx.i), null);
  let prevDraft = null;
  if (step.keep) {
    // Doğrudan bu adıma gelen sınıf da bir önceki örnekten başlayabilsin.
    // Başka bir etkinliğin daha eski, eksik taslağını yanlışlıkla taşıma.
    for (let j = ctx.i - 1; j >= 0; j--) {
      const prev = ctx.L.steps[j];
      if (prev.type !== 'scratch') continue;
      prevDraft = load(draftKey(ctx, j), null);
      if (!prevDraft && prev.sol) {
        const scene = prev.testSetup || prev.setup;
        const programs = presetProgs(scene);
        for (const [name, scripts] of Object.entries(prev.sol)) {
          programs[name] = scripts.map(sc => sc.map(b => mk(b, bid)));
        }
        prevDraft = { setup: prev.library ? scene : null, progs: programs };
      }
      break;
    }
  }
  const init = (draft) => {
    // Çalışma sırasında önceki adımın kopyasını ve hazır kodu değiştirme.
    const from = draft && clone(draft);
    let setup = clone(step.setup);
    if (from?.setup && step.library) setup = from.setup;
    const progs = presetProgs(setup);
    if (from) for (const s of setup.sprites) {
      const scripts = from.progs[s.name];
      if (s.locked || !scripts) continue;
      // Önceki adımda henüz kodlanmamış kuklanın yeni başlangıç kodu kalsın.
      if (draft === prevDraft && !scripts.length && s.scripts?.length) continue;
      progs[s.name] = scripts;
    }
    for (const s of setup.sprites) progs[s.name] ||= [];
    return { setup, progs };
  };
  // Başlangıç: bu adımın taslağı > (keep ise) önceki adımın taslağı > hazır kurulum
  const snapOf = (st) => JSON.stringify([st.progs, st.setup.sprites.map((s) => s.name), st.setup.backdrop], (k, v) => (k === 'id' ? undefined : v));
  // Serbest görevlerde “bir değişiklik yap” hedefi: açılıştaki (devralınan) koda göre fark var mı?
  let baseSnap = snapOf(init(prevDraft));
  let { setup, progs } = init(saved || prevDraft);
  // Kayıttan gelen blok kimlikleri yeni kimliklerle çakışmasın
  const fix = (list) => list.forEach((b) => { b.id = bid(); ['body', 'body2'].forEach((k) => b[k] && fix(b[k])); });
  Object.values(progs).forEach((ss) => ss.forEach(fix));

  const goals = step.goals || [];
  let latch = [];
  let w = null;
  let raf = 0;
  let last = 0;
  let acc = 0;
  let won = false;
  let flagged = false;
  let pendingFeedback = false;

  const musical = step.blocks.includes('note');
  const labels = { left: '← Sol', right: 'Sağ →', up: '↑ Yukarı', down: '↓ Aşağı', a: 'A · Do', s: 'S · Re', d: 'D · Mi', w: 'W · Fa', space: 'Boşluk · Sol' };
  el.innerHTML = `<div class="sact${step.arcade ? ' playing' : ''}">
  <div class="sinfo">
    <div class="stext"><h3>${step.title}</h3>${step.text}</div>
    ${goals.length ? `<ul class="goals">${goals.map((g) => `<li><span class="gbox"></span>${g.t}</li>`).join('')}</ul>` : ''}
    ${step.retryFeedback ? '<p class="retry-feedback" role="status" hidden></p>' : ''}
    <div class="sbtns">${step.arcade ? '<button type="button" class="game-mode" aria-pressed="true">🧩 Kodu göster</button>' : ''}${step.hint ? '<button type="button" class="hintbtn">💡 İpucu</button>' : ''}<button type="button" class="restart">↩ Kodu baştan başlat</button>${step.free ? '<button type="button" class="primary finish">✔ Bitirdim</button>' : ''}</div>
    <div class="hint" hidden></div>
  </div>
  <div class="swork">
    <div class="sedhost"></div>
    <div class="sside">
      <div class="sctrl"><button type="button" class="flag" title="Başlat">🏁${step.arcade ? ' Oyna' : ''}</button><button type="button" class="stopb" title="Durdur">⏹</button><button type="button" class="resetb" title="Sahneyi başa al">↺</button><span class="mxy"></span></div>
      ${step.hud ? '<div class="game-hud" role="status"></div>' : ''}
      <div class="stghost"></div>
      <div class="spinfo"></div>
      ${step.pad ? `<div class="keypad ${musical ? 'piano' : ''}">${step.pad.map(k => `<button type="button" data-key="${k}">${step.keyLabels?.[k] || labels[k]}</button>`).join('')}</div>` : ''}
      ${musical ? '<button type="button" class="listen"></button>' : ''}
      ${step.library ? `<div class="slib"><label>➕ Kukla ekle <select class="addsp"><option value="">seç…</option>${Object.entries(COSTUMES).map(([k, c]) => `<option value="${k}">${c.name}</option>`).join('')}</select></label><label>🖼 Dekor <select class="setbd">${Object.entries(BACKDROPS).map(([k, b]) => `<option value="${k}"${k === setup.backdrop ? ' selected' : ''}>${b.name}</option>`).join('')}</select></label><button type="button" class="delsp">🗑 Seçili kuklayı sil</button></div>` : ''}
    </div>
  </div>
</div>`;

  const q = (s) => el.querySelector(s);
  const hud = q('.game-hud');
  const mode = q('.game-mode');
  if (mode) mode.onclick = () => {
    const playing = q('.sact').classList.toggle('playing');
    mode.setAttribute('aria-pressed', String(playing));
    mode.textContent = playing ? '🧩 Kodu göster' : '🎮 Oyuna dön';
  };
  const goalEls = [...el.querySelectorAll('.goals li')];
  const mxy = q('.mxy');
  const spinfo = q('.spinfo');
  const feedback = q('.retry-feedback');

  const persist = () => save(draftKey(ctx, ctx.i), { setup: step.library ? setup : null, progs });
  const allVars = () => Object.keys(setup.vars || {});

  const race = step.arcade && setup.backdrop === 'sprint';
  const stage = createStage(q('.stghost'), {
    canPress: race ? () => w?.log.flags && !w.mem.finishTime : undefined,
    showVars: step.showVars, onMouse: step.hideMouseCoords ? undefined : (m) => { mxy.textContent = `fare  x: ${m.x}  y: ${m.y}`; } });
  let editor = makeEditor();
  if (musical || step.blocks.some(op => ['sound', 'soundW'].includes(op))) {
    q('.sact').addEventListener('pointerdown', unlockSound, true);
  }
  const listen = q('.listen');
  if (listen) listen.onclick = () => {
    if (!prefs.sound) document.querySelector('#soundBtn').click();
    playNote(60, 0.8);
    listen.blur();
  };
  const updateRace = race ? sprintPanel(q('.sact'), load, save) : null;
  const pad = [...el.querySelectorAll('.keypad button')];
  for (const button of pad) button.onclick = () => {
    button.blur();
    const k = button.dataset.key;
    w.keyDown(k);
    w.keyUp(k);
    button.animate([{ backgroundColor: '#ffe382' }, {}], 260);
  };

  function makeEditor() {
    return createEditor(q('.sedhost'), {
      blocks: step.blocks,
      suggested: ctx.L.no >= 21 ? suggestedBlocks(step) : null,
      focusBody: step.focusBody,
      progs,
      start: step.edit || Object.keys(step.sol || {})[0] || setup.sprites[setup.sprites.length - 1].name,
      sprites: () => setup.sprites,
      vars: allVars(),
      msgs: step.msgs,
      backdrops: step.backdrops || (step.library ? Object.keys(BACKDROPS) : [setup.backdrop]),
      reporters: step.reporters,
      conds: step.conds,
      condDefault: step.condDefault,
      onChange: () => { persist(); },
    });
  }

  function reset() {
    pendingFeedback = false;
    if (feedback) feedback.hidden = true;
    w?.stopAll();
    w = createWorld(setup, progs);
    w.onSound = (snd, sp) => { playSound(snd); stage.fx(sp, '🔊 ' + (SOUNDS[snd] || snd)); };
    w.onNote = (n, d, sp) => { playNote(n, d); stage.fx(sp, '♪ ' + (NOTES[n] || n)); };
    stage.attach(w);
    latch = goals.map(() => false);
    paintGoals();
  }

  function paintGoals() {
    goalEls.forEach((li, k) => li.classList.toggle('ok', !!latch[k]));
  }

  function check() {
    if (!goals.length || !w) return;
    const api = makeApi(w, progs, () => snapOf({ progs, setup }) !== baseSnap);
    let changed = false;
    goals.forEach((g, k) => {
      let ok;
      try { ok = g.use ? [].concat(g.use).every((op) => api.uses(op)) : !!g.f(api); } catch { ok = false; }
      if (g.use) { if (latch[k] !== ok) { latch[k] = ok; changed = true; } }
      else if (ok && !latch[k]) { latch[k] = true; changed = true; if (!musical) play('ok'); }
    });
    updateRace?.(api);
    if (hud) {
      const message = step.hud(api);
      if (hud.textContent !== message) hud.textContent = message;
    }
    if (changed) paintGoals();
    if (!won && !step.free && latch.every(Boolean) && (flagged || step.noFlag)) win();
  }

  function win() {
    won = true;
    persist();
    if (!musical) play('win');
    confetti();
    if (!race) toast('ok', `<b>${step.win || 'Harika! Görevi tamamladın! 🎉'}</b><br><small>İstersen denemeye devam et, sonra <b>Devam ▶</b> düğmesine bas.</small>`, 6000);
    done();
  }

  function loop(now) {
    // Scratch gibi saniyede 30 kare: ekran hızı ne olursa olsun kuklalar aynı hızda gider
    acc += last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    if (w) {
      let n = 0;
      while (acc >= 1 / 30 && n < 3) { w.step(1 / 30); acc -= 1 / 30; n++; }
      if (n === 3) acc = 0;
      stage.render();
      editor.glow(w.threads);
      if (listen) {
        const label = prefs.sound ? '♪ Do sesini dinle' : 'Sesi aç ve Do sesini dinle';
        if (listen.textContent !== label) listen.textContent = label;
      }
      for (const button of pad) button.classList.toggle('pressed', w.keys.has(button.dataset.key));
      check();
      if (pendingFeedback && n > 0 && !w.threads.length) {
        pendingFeedback = false;
        const message = step.retryFeedback(makeApi(w, progs));
        feedback.textContent = message;
        feedback.hidden = !message;
      }
      const sp = race && q('.sact').classList.contains('playing') ? null : w.sprite(editor.sprite);
      if (sp && setup.backdrop === 'ilkAdres') {
        const xy = sp.x + ',' + sp.y;
        if (spinfo.dataset.xy !== xy) {
          spinfo.dataset.xy = xy;
          spinfo.innerHTML = `<b class="axis-x">↔ X = ${Math.round(sp.x)}</b><b class="axis-y">↕ Y = ${Math.round(sp.y)}</b>`;
        }
      } else if (sp) spinfo.innerHTML = `${thumb(sp.costume, sp.frame)} <b>${esc(sp.name)}</b> <span>x: ${Math.round(sp.x)}</span> <span>y: ${Math.round(sp.y)}</span> ${step.retryFeedback ? '' : `<span>yön: ${Math.round(sp.dir)}</span>`}`;
    }
    raf = requestAnimationFrame(loop);
  }

  q('.flag').onclick = (e) => {
    e.currentTarget.blur(); // Enter tuşu oyun sırasında 🏁'ı yeniden tetiklemesin
    hideToast();
    if (!step.noReset) reset();
    flagged = true;
    w.flag();
    pendingFeedback = !!feedback;
    play('click');
  };
  q('.stopb').onclick = (e) => {
    e.currentTarget.blur();
    if (step.arcade) reset();
    else w.stopAll();
    play('click');
  };
  q('.resetb').onclick = (e) => { e.currentTarget.blur(); reset(); play('click'); };
  q('.restart').onclick = () => {
    if (!confirm('Bu adımdaki kodun silinip baştan başlansın mı?')) return;
    pdel(draftKey(ctx, ctx.i));
    const fresh = init(step.keep ? prevDraft : null);
    setup = fresh.setup;
    for (const k of Object.keys(progs)) delete progs[k];
    Object.assign(progs, fresh.progs);
    baseSnap = snapOf({ progs, setup });
    editor.destroy();
    editor = makeEditor();
    reset();
  };
  q('.hintbtn')?.addEventListener('click', () => {
    const h = q('.hint');
    h.hidden = !h.hidden;
    h.innerHTML = `💡 ${step.hint}`;
  });
  q('.finish')?.addEventListener('click', () => {
    const miss = goals.filter((g, k) => !latch[k]);
    if (!flagged && !step.noFlag) { play('wrong'); toast('warn', 'Önce 🏁 ile programını çalıştır ve dene!'); return; }
    if (miss.length) { play('wrong'); toast('warn', `Az kaldı! Şunlar eksik:<br>${miss.map((g) => '• ' + g.t).join('<br>')}`); return; }
    win();
  });
  if (step.library) {
    q('.addsp').onchange = (e) => {
      const c = e.target.value;
      e.target.value = '';
      if (!c) return;
      let name = COSTUMES[c].name;
      for (let n = 2; setup.sprites.some((s) => s.name === name); n++) name = `${COSTUMES[c].name}${n}`;
      setup.sprites.push({ name, costume: c, x: Math.round(Math.random() * 200 - 100), y: Math.round(Math.random() * 120 - 60) });
      progs[name] = [];
      persist();
      editor.select(name);
      reset();
      play('add');
    };
    q('.setbd').onchange = (e) => { setup.backdrop = e.target.value; persist(); reset(); };
    q('.delsp').onclick = () => {
      const name = editor.sprite;
      if (setup.sprites.length < 2) { toast('warn', 'Sahnede en az bir kukla kalmalı.'); return; }
      if (!confirm(`“${name}” kuklası ve kodu silinsin mi?`)) return;
      setup.sprites = setup.sprites.filter((s) => s.name !== name);
      delete progs[name];
      persist();
      editor.select(setup.sprites[0].name);
      reset();
    };
  }

  reset();
  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    w?.stopAll();
    stage.destroy();
    editor.destroy();
    hideToast();
  };
}
