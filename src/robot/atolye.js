import { maskot, psave } from './robo.js';
import { ciz, secimler, renkler, baslik, tasarim } from './maskot.js';

const bolumler = [
  ['Robotum', 'tip', 'goz'],
  ['Giydir', 'kiyafet', 'aksesuar'],
  ['Parçalar', 'kol', 'ayak', 'sirt'],
  ['Renkler', 'kafa', 'govde', 'detay'],
];
export function atolye(refresh) {
  if (document.querySelector('.atolye')) return;
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-labelledby', 'atitle');
  dialog.className = 'atolye';
  dialog.innerHTML = `<form>
 <header><h2 id="atitle">Robot atölyem</h2><button type="button" class="kapat" aria-label="Kapat">✕</button></header>
 <section class="parts">
 <div class="showcase"><div class="preview sbot wave"></div>
 <label>Robotunun adı<input name="ad" maxlength="20" autocomplete="off" required placeholder="Robo"></label>
 <button type="button" class="surpriz">🎲 Bana sürpriz yap</button></div>
 <div class="choices"><nav aria-label="Tasarım bölümleri"></nav><div class="options"></div></div>
 </section>
 <footer><button type="button" class="undo">Geri al</button><button type="button" class="gesture">Dans et</button><button type="submit" class="primary save">Kaydet ✓</button></footer>
 </form>`;
  document.body.append(dialog);
  const q = (s) => dialog.querySelector(s),
    form = q('form'),
    input = q('input'),
    canvas = q('.preview'),
    options = q('.options');
  const undo = [];
  let m = maskot();
  input.value = m.ad;
  function paint() {
    canvas.innerHTML = ciz(m);
    q('.undo').disabled = !undo.length;
    for (const b of options.querySelectorAll('button')) {
      const { part, index } = b.dataset;
      b.setAttribute('aria-pressed', m[part] === Number(index));
      const icon = b.querySelector('.swatch');
      if (!icon)
        b.firstElementChild.innerHTML = ciz({
          ...m,
          [part]: Number(index),
          ...(part === 'goz' ? { aksesuar: 0 } : {}),
        });
    }
  }
  function section(i) {
    [...q('nav').children].forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    options.replaceChildren();
    for (const part of bolumler[i].slice(1)) {
      const title = document.createElement('h3');
      title.textContent = baslik[part];
      options.append(title);
      const grid = document.createElement('div');
      grid.className = i === 3 ? 'paints' : 'items';
      options.append(grid);
      secimler[part].forEach((label, index) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.part = part;
        btn.dataset.index = index;
        btn.setAttribute('aria-label', baslik[part] + ' ' + label);
        btn.title = label;
        btn.innerHTML =
          i === 3 ? `<span class="swatch" style="background:${renkler[index]}"></span>` : `<span></span>${label}`;
        btn.onclick = () => {
          if (m[part] === index) return;
          undo.push({ ...m });
          m[part] = index;
          paint();
        };
        grid.append(btn);
      });
    }
    options.scrollTop = 0;
    paint();
  }
  bolumler.forEach(([title], i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = title;
    b.onclick = () => section(i);
    q('nav').append(b);
  });
  q('.undo').onclick = () => {
    if (undo.length) {
      m = undo.pop();
      paint();
    }
  };
  q('.surpriz').onclick = () => {
    undo.push(m);
    m = tasarim({}, String(Math.random()));
    paint();
  };
  q('.kapat').onclick = () => dialog.close();
  q('.gesture').onclick = (e) => {
    const dance = canvas.classList.toggle('dance');
    canvas.classList.toggle('wave', !dance);
    e.currentTarget.textContent = dance ? 'El salla' : 'Dans et';
  };
  input.oninput = () => input.setCustomValidity('');
  form.onsubmit = (e) => {
    e.preventDefault();
    if (!input.value.trim()) {
      input.setCustomValidity('Robotuna bir ad ver.');
      input.reportValidity();
      return;
    }
    psave('robo-maskot', { ...m, ad: input.value.trim() });
    dialog.close();
    refresh();
  };
  dialog.onclose = () => dialog.remove();
  section(0);
  dialog.showModal();
  q('nav button').focus();
}
