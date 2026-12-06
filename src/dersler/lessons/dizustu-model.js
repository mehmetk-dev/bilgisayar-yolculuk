// The deck is the XY plane. The display rotates about its rear edge.
const rows = [
  'Esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12', '" 1 2 3 4 5 6 7 8 9 0 * − Sil',
  'Tab Q W E R T Y U I O P Ğ Ü', 'Caps A S D F G H J K L Ş İ Enter',
  'Shift < Z X C V B N M Ö Ç . Shift', 'Ctrl Fn ❖ Alt Boşluk AltGr Ctrl ← ↑ ↓ →',
];
const keys = rows.map((row, i) => '<div class="lp-row">' + row.split(' ').map(key =>
  '<i class="' + (key === 'Boşluk' ? 'lp-space' : '') + '">' + (key === '<' ? '&lt;' : key) + '</i>').join('') +
  (i === 0 ? '<button class="lp-power" aria-label="Güç düğmesi">⏻</button>' : '') + '</div>').join('');

const labels = {
  lid: 'Kapağı aç', power: 'Güç düğmesine bas', pad: 'Oku sağa hareket ettir',
  tap: 'Touchpad’e dokun', scroll: 'İki parmakla kaydır', charge: 'Kabloyu tak',
  sleep: 'Kapağı kapat',
};
const details = {
  lid: 'Kapak kapalı', power: 'Bilgisayar kapalı', pad: 'Touchpad • hareket',
  tap: 'Touchpad • tek dokunuş', scroll: 'Touchpad • iki parmak', charge: 'Pil %24 • pil gücüyle', sleep: 'Bilgisayar açık', end: 'Uyku modu',
};
export function laptopScene(mode) {
  return (el, ctx) => {
    el.className = 'lp-studio';
    el.innerHTML = `<div class="lp-view"><div class="lp-frame"><div class="lp-space3d"><div class="lp-unit">
      <div class="lp-bottom"></div><div class="lp-front"></div>
      <div class="lp-side"><i class="lp-port"></i><i class="lp-usb"></i><i class="lp-led"></i></div>
      <div class="lp-deck"><div class="lp-hinge"></div><div class="lp-keys">${keys}</div>
      <button class="lp-pad" aria-label="Touchpad"></button></div>
      <div class="lp-display"><button class="lp-shell" aria-label="Kapağı aç"><i></i></button>
      <div class="lp-bezel"><button class="lp-rim" aria-label="Kapağı kapat"></button><div class="lp-screen">
      <div class="lp-note"><strong>Notlar</strong><div class="lp-paper"><h3>Bugün</h3><p>Alışveriş listem</p><p>Süt ve ekmek</p><p>Elma ve armut</p><p>Bir demet maydanoz</p><p>Bir paket makarna</p><p>Liste sonu</p></div></div>
      <i class="lp-pointer"></i><div class="lp-task"><i>⊞</i><span class="lp-shortcut">▤ Notlar</span><span class="lp-battery">%24 ▰</span></div></div></div></div>
      <button class="lp-plug" aria-label="USB-C kablosunu tak"><i></i></button></div></div></div></div>
      <div class="lp-tools"><span role="status"></span>${labels[mode] ? '<button class="lp-action">' + labels[mode] + '</button>' : ''}</div>`;
    el.dataset.mode = mode;
    const get = s => el.querySelector(s);
    const status = get('[role=status]');
    const pad = get('.lp-pad');
    const pointer = get('.lp-pointer');
    let x = mode === 'tap' ? 52 : 49, y = mode === 'tap' ? 95 : 52;
    const clamp = n => Math.max(2, Math.min(94, n));
    const position = () => { pointer.style.left = x + '%'; pointer.style.top = y + '%'; };
    position();
    status.textContent = details[mode];
    const set = name => el.classList.add('lp-' + name);
    if (['lid', 'end'].includes(mode)) set('closed');
    if (!['lid', 'power', 'end'].includes(mode)) set('awake');
    if (mode === 'scroll') set('reading');
    if (['sleep','end'].includes(mode)) set('connected');
    const paper = get('.lp-paper');
    const activePart = { lid: '.lp-shell', power: '.lp-power', pad: '.lp-pad', tap: '.lp-pad', scroll: '.lp-pad', charge: '.lp-plug', sleep: '.lp-rim' }[mode];
    el.querySelectorAll('.lp-unit button').forEach(b => { b.disabled = !activePart || !b.matches(activePart); });
    if (!activePart) return;
    const part = get(activePart);
    part.classList.add('lp-target');
    const complete = message => {
      status.textContent = message;
      part.classList.remove('lp-target');
      ctx.emit('laptop-' + mode);
    };
    function move(dx, dy) {
      x = clamp(x + dx); y = clamp(y + dy); position();
      complete('İmleç hareket ediyor');
    }
    function scrollNote(delta) {
      paper.scrollTop += delta;
      if (paper.scrollTop > 2) complete('Notun devamı');
    }
    function act() {
      switch (mode) {
        case 'lid': el.classList.remove('lp-closed'); complete('Kapak açık'); break;
        case 'power': set('awake'); complete('Masaüstü hazır'); break;
        case 'pad': move(x > 80 ? -35 : 15, 0); break;
        case 'tap': set('reading'); complete('Notlar açık'); break;
        case 'scroll': scrollNote(paper.clientHeight * .8); break;
        case 'charge': set('connected'); get('.lp-battery').textContent = '%24 ⚡'; complete('Pil %24 • şarj oluyor'); break;
        case 'sleep': set('closed'); el.classList.remove('lp-awake'); complete('Uyku modu'); break;
      }
    }
    get('.lp-action').onclick = act;
    part.onclick = e => { if (!['pad','scroll'].includes(mode) || e.detail === 0) act(); };
    if (mode !== 'pad' && mode !== 'scroll') return;
    const points = new Map();
    pad.onpointerdown = e => { pad.setPointerCapture(e.pointerId); points.set(e.pointerId, [e.clientX, e.clientY]); };
    pad.onpointermove = e => {
      const last = points.get(e.pointerId);
      if (!last) return;
      const dx = e.clientX - last[0], dy = e.clientY - last[1];
      points.set(e.pointerId, [e.clientX, e.clientY]);
      if (mode === 'pad' && (dx || dy)) {
        const gain = 100 / Math.max(1, pad.getBoundingClientRect().width);
        move(dx * gain, dy * gain);
      }
      if (mode === 'scroll' && points.size === 2) scrollNote(-dy);
    };
    pad.onlostpointercapture = e => points.delete(e.pointerId);
    if (mode === 'scroll') get('.lp-view').addEventListener('wheel', e => {
      const surface = document.elementFromPoint(e.clientX, e.clientY);
      if (surface !== pad) return;
      e.preventDefault();
      scrollNote(e.deltaY);
    }, { passive: false });
    pad.onkeydown = e => {
      const d = { ArrowUp: [0,-8], ArrowDown: [0,8], ArrowLeft: [-8,0], ArrowRight: [8,0] }[e.key];
      if (!d) return;
      e.preventDefault();
      if (mode === 'pad') move(...d); else scrollNote(d[1] * 3);
    };
  };
}
