import wood from '../media/laptop/ahsap.webp';
import { FOTOLAR } from '../apps/fotolar.js';
import { iconFor, WIN_LOGO, MONO } from '../apps/appicons.js';
import { keyboardMarkup, enableTyping } from './dizustu-klavye.js';

import { cableRenderer } from './dizustu-kablo.js';

const desktopItems = [['pc','Bu bilgisayar'],['folder','Belgeler'],['recycle','Geri Dönüşüm Kutusu']];
const desktopIcons = desktopItems.map(([id,name]) => `<button data-desktop="${id}">${iconFor(id)}<span>${name}</span></button>`).join('');

const labels = {
  lid: 'Kapağı aç', power: 'Güç düğmesine bas', pad: 'Oku sağa hareket ettir',
  tap: 'Touchpad’e dokun', scroll: 'İki parmakla kaydır', charge: 'Kabloyu tak',
  sleep: 'Kapağı kapat',
};
const details = {
  lid: 'Kapak kapalı', power: 'Bilgisayar kapalı', pad: 'Touchpad • hareket',
  type: 'Türkçe Q klavye', tap: 'Touchpad • tek dokunuş', scroll: 'Touchpad • iki parmak', charge: 'Pil %24 • pil gücüyle', sleep: 'Bilgisayar açık', end: 'Uyku modu',
};
export function laptopScene(mode) {
  return (el, ctx) => {
    el.className = 'lp-studio';
    el.innerHTML = `<div class="lp-view"><div class="lp-frame"><div class="lp-space3d"><div class="lp-unit">
      <div class="lp-bottom"></div><div class="lp-front"></div>
      <div class="lp-side"><i class="lp-port"></i><i class="lp-usb"></i><i class="lp-led"></i></div>
      <div class="lp-deck"><div class="lp-hinge"></div><div class="lp-grille"></div><div class="lp-keys">${keyboardMarkup}</div>
      <button class="lp-pad" aria-label="Touchpad"></button></div>
      <div class="lp-display"><button class="lp-shell" aria-label="Kapağı aç"><i></i></button>
      <div class="lp-bezel"><button class="lp-rim" aria-label="Kapağı kapat"></button><div class="lp-screen">
      <div class="lp-icons">${desktopIcons}</div><div class="lp-folderwin" hidden></div>
      <div class="lp-note"><strong>${iconFor('notepad')} Notlar <button class="lp-note-close" aria-label="Notları kapat">×</button></strong>
      ${mode === 'type' ? '<textarea class="lp-editor" aria-label="Not metni" placeholder="Buraya yazın…" spellcheck="false"></textarea>' : ''}<div class="lp-paper"><h3>Bugün</h3><p class="lp-written" hidden></p><p>Alışveriş listem</p><p>Süt ve ekmek</p><p>Elma ve armut</p><p>Bir demet maydanoz</p><p>Bir paket makarna</p><p>Liste sonu</p></div></div>
      <div class="lp-startmenu" hidden><strong>Başlat</strong><button data-launch="folder">${iconFor('folder')} Belgeler</button><button data-launch="notepad">${iconFor('notepad')} Notlar</button></div>
      <i class="lp-pointer"></i><div class="lp-task"><button class="lp-start" aria-label="Başlat">${WIN_LOGO}</button><button data-launch="folder" aria-label="Dosya Gezgini">${iconFor('folder')}</button><button class="lp-shortcut" aria-label="Notlar">${iconFor('notepad')}</button><div class="lp-tray">${MONO.wifi}<span class="lp-battery">%24 ▰</span><time></time></div></div></div></div></div>
      <div class="lp-charger"><i class="lp-mains"></i><div class="lp-adapter"><b>65 W</b><small>USB-C PD</small></div><div class="lp-cord" aria-hidden="true"></div></div>
      <button class="lp-plug" aria-label="USB-C kablosunu tak"><span class="lp-grip-label">USB-C</span></button></div></div></div><canvas class="lp-render lp-main-render" aria-hidden="true"></canvas><div class="lp-inspect" tabindex="0" role="group" aria-label="USB-C ucunu sürükleyerek veya ok tuşlarıyla döndürün"><div class="lp-orbit"><div class="lp-tipmesh"></div></div><canvas class="lp-render lp-tip-render" aria-hidden="true"></canvas><span>Sürükleyerek döndürün</span></div></div>
      <div class="lp-tools"><label>Görünüm <select aria-label="Model görünümü"><option value="front">Laptop</option><option value="keys">Klavye yakın plan</option><option value="ports">Şarj bağlantısı</option><option value="tip">USB-C ucu · yakın plan</option></select></label><span role="status"></span>${labels[mode] ? '<button class="lp-action">' + labels[mode] + '</button>' : ''}</div>`;
    el.dataset.mode = mode;
    const get = s => el.querySelector(s);
    get('.lp-view').style.setProperty('--lp-wood', 'url("' + wood + '")');
    get('.lp-screen').style.setProperty('--lp-wall', 'url("' + FOTOLAR.kapadokya.src + '")');
    const plug = get('.lp-plug');
    const inspection = get('.lp-inspect');
    const orbit = get('.lp-orbit');
    let updateCord, renderTip, travel = ['sleep','end'].includes(mode) ? 1 : 0, animation = 0;
    function positionCord(fraction) {
      travel = fraction;
      plug.style.left = (-14 + 7.68*fraction) + 'em';
      updateCord?.(fraction);
    }
    function ensureCable() {
      if (updateCord) return;
      updateCord = cableRenderer(get('.lp-cord'),get('.lp-main-render'),false);
      positionCord(travel);
    }
    function slideCable(to) {
      cancelAnimationFrame(animation);
      const from = travel;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || from === to) { positionCord(to); return; }
      const start = performance.now();
      function frame(now) {
        if (!plug.isConnected) return;
        const t = Math.min(1,(now-start)/320);
        positionCord(from + (to-from)*t*(2-t));
        if (t < 1) animation = requestAnimationFrame(frame);
      }
      animation = requestAnimationFrame(frame);
    }
    let yaw = -58, pitch = -18, drag;
    function rotate() {
      orbit.style.transform = 'rotateX('+pitch+'deg) rotateY('+yaw+'deg)';
      renderTip?.(0);
    }
    inspection.onpointerdown = e => {
      inspection.setPointerCapture(e.pointerId);
      drag = [e.clientX,e.clientY,yaw,pitch];
    };
    inspection.onpointermove = e => {
      if (!drag) return;
      yaw = drag[2] + (e.clientX-drag[0])*.65;
      pitch = drag[3] - (e.clientY-drag[1])*.65;
      rotate();
    };
    inspection.onlostpointercapture = () => { drag = null; };
    inspection.onkeydown = e => {
      if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      if (e.key === 'ArrowLeft') yaw -= 15;
      if (e.key === 'ArrowRight') yaw += 15;
      if (e.key === 'ArrowUp') pitch += 15;
      if (e.key === 'ArrowDown') pitch -= 15;
      rotate();
    };
    const camera = get('select');
    camera.value = mode === 'type' ? 'keys' : mode === 'charge' ? 'ports' : 'front';
    camera.onchange = () => {
      el.dataset.camera = camera.value;
      if (camera.value === 'ports' || travel > 0) ensureCable();
      updateCord?.(travel);
      if (camera.value === 'tip') {
        const mesh = get('.lp-tipmesh');
        renderTip ||= cableRenderer(mesh,get('.lp-tip-render'),true);
        rotate();
      }
    };
    camera.onchange();
    const resize = new ResizeObserver(() => {
      if (!plug.isConnected) { resize.disconnect(); return; }
      updateCord?.(travel);
      renderTip?.(0);
    });
    resize.observe(get('.lp-view'));
    const clock = new Date();
    get('time').textContent = clock.toLocaleTimeString('tr-TR', {hour:'2-digit', minute:'2-digit'}) + '\n' + clock.toLocaleDateString('tr-TR');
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
    if (mode === 'scroll' || mode === 'type') set('reading');
    const written = get('.lp-written');
    written.textContent = ctx.L.laptopNote || '';
    written.hidden = !written.textContent;
    if (mode === 'type') set('writing');
    if (['sleep','end'].includes(mode)) { set('connected'); get('.lp-battery').textContent = '%24 ⚡'; }
    const paper = get('.lp-paper');
    const activePart = { lid: '.lp-shell', power: '.lp-power', pad: '.lp-pad', tap: '.lp-pad', scroll: '.lp-pad', charge: '.lp-plug', sleep: '.lp-rim' }[mode];
    el.querySelectorAll('.lp-unit button').forEach(b => { b.disabled = !activePart || !b.matches(activePart); });
    const folder = get('.lp-folderwin');
    const screen = get('.lp-screen');
    const startMenu = get('.lp-startmenu');
    function openApp(id) {
      if (!el.classList.contains('lp-awake')) return;
      startMenu.hidden = true;
      folder.hidden = id === 'notepad';
      el.classList.toggle('lp-reading', id === 'notepad');
      if (id === 'notepad') {
        if (mode === 'tap') { status.textContent = 'Notlar açık'; ctx.emit('laptop-tap'); }
        return;
      }
      const name = desktopItems.find(([key]) => id === key)[1];
      const files = {pc:'Yerel Disk (C:)',folder:'Alışveriş listem.txt',recycle:'Bu klasör boş.'};
      folder.innerHTML = '<header>' + iconFor(id) + name + '<button aria-label="Pencereyi kapat">×</button></header><p>' + files[id] + '</p>';
      folder.querySelector('button').onclick = () => { folder.hidden = true; };
    }
    if (['power','pad','tap','charge'].includes(mode)) {
      const start = get('.lp-start');
      start.disabled = false;
      start.onclick = () => { startMenu.hidden = !startMenu.hidden; };
      for (const item of screen.querySelectorAll('[data-launch]')) {
        item.disabled = false;
        item.onclick = () => openApp(item.dataset.launch);
      }
      const close = get('.lp-note-close');
      close.disabled = false;
      close.onclick = () => el.classList.remove('lp-reading');
      for (const item of screen.querySelectorAll('[data-desktop]')) {
        item.disabled = false;
        item.onclick = () => {
          screen.querySelector('.lp-selected')?.classList.remove('lp-selected');
          item.classList.add('lp-selected');
        };
        item.ondblclick = () => openApp(item.dataset.desktop);
      }
      get('.lp-shortcut').disabled = false;
      get('.lp-shortcut').onclick = () => openApp('notepad');
    }
    if (mode === 'type') {
      const editor = get('.lp-editor');
      editor.value = ctx.L.laptopNote || '';
      enableTyping(get('.lp-keys'), editor, () => {
        ctx.L.laptopNote = editor.value;
        if (editor.value.trim().length >= 3) { status.textContent = 'Not yazılıyor'; ctx.emit('laptop-type'); }
      });
    }
    if (!activePart) return;
    const part = get(activePart);
    part.classList.add('lp-target');
    const complete = message => {
      status.textContent = message;
      part.classList.remove('lp-target');
      ctx.emit('laptop-' + mode);
    };
    let movedDist = 0;
    function move(dx, dy) {
      x = clamp(x + dx); y = clamp(y + dy); position();
      movedDist += Math.hypot(dx, dy);
      if (movedDist >= 18) complete('İmleç hareket ediyor');
    }
    function scrollNote(delta) {
      paper.scrollTop += delta;
      const target = Math.min(40, Math.max(10, paper.scrollHeight - paper.clientHeight - 4));
      if (paper.scrollTop >= target) complete('Notun devamı');
    }
    function act() {
      switch (mode) {
        case 'lid': el.classList.remove('lp-closed'); complete('Kapak açık'); break;
        case 'power': set('awake'); complete('Masaüstü hazır'); break;
        case 'pad': move(x > 80 ? -35 : 22, 0); break;
        case 'tap': openApp('notepad'); complete('Notlar açık'); break;
        case 'scroll': scrollNote(paper.clientHeight * .8); break;
        case 'charge':
          updateCord?.(travel);
      if (camera.value === 'tip') { camera.value = 'ports'; camera.onchange(); }
          ensureCable(); slideCable(1); set('connected'); get('.lp-battery').textContent = '%24 ⚡'; complete('Pil %24 • şarj oluyor'); break;
        case 'sleep': set('closed'); el.classList.remove('lp-awake'); complete('Uyku modu'); break;
      }
    }
    get('.lp-action').onclick = act;
    if (mode === 'charge') {
      let start, moved = false;
      part.onpointerdown = e => {
        if (el.classList.contains('lp-connected')) return;
        cancelAnimationFrame(animation);
        start = e.clientX;
        moved = false;
        part.setPointerCapture(e.pointerId);
      };
      part.onpointermove = e => {
        if (start === undefined || el.classList.contains('lp-connected')) return;
        const dx = e.clientX-start;
        if (Math.abs(dx) > 3) moved = true;
        const fraction = Math.min(1,Math.max(0,dx/part.getBoundingClientRect().width));
        positionCord(fraction);
        if (fraction >= .85) act();
      };
      part.onlostpointercapture = () => {
        start = undefined;
        if (!el.classList.contains('lp-connected')) slideCable(0);
      };
      part.onclick = () => { if (!moved && !el.classList.contains('lp-connected')) act(); };
      return;
    }
    let padTravel = 0, lastTap = 0;
    part.onclick = e => {
      if (mode !== 'pad' || !e.detail) {
        if (mode !== 'scroll' || !e.detail) act();
        return;
      }
      if (padTravel > 4) return;
      const pos = pointer.getBoundingClientRect();
      const target = document.elementFromPoint(pos.left + 1, pos.top + 1)?.closest('button');
      if (target && screen.contains(target)) {
        target.click();
        if (performance.now() - lastTap < 450) target.ondblclick?.();
      }
      lastTap = performance.now();
    };
    if (mode !== 'pad' && mode !== 'scroll') return;
    const points = new Map();
    pad.onpointerdown = e => { padTravel = 0; pad.setPointerCapture(e.pointerId); points.set(e.pointerId, [e.clientX, e.clientY]); };
    pad.onpointermove = e => {
      const last = points.get(e.pointerId);
      if (!last) return;
      const dx = e.clientX - last[0], dy = e.clientY - last[1];
      points.set(e.pointerId, [e.clientX, e.clientY]);
      if (mode === 'pad' && (dx || dy)) {
        padTravel += Math.abs(dx) + Math.abs(dy);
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
