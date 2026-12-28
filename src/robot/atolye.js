import { maskot, psave } from './robo.js';
import { ciz, pikselRenkleri, secimler, renkler, baslik, tasarim } from './maskot.js';

const bolumler = [
  ['Robotum', 'tip', 'goz'],
  ['Giydir', 'kiyafet', 'aksesuar'],
  ['Parçalar', 'kol', 'ayak', 'sirt'],
  ['Renkler', 'kafa', 'govde', 'detay'],
  ['Yüz', 'agiz', 'yanak', 'ekran'],
  ['Rozet', 'rozet'],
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
  let brush = 1;
  function setBadge(value) {
    if (m.rozet === value) return;
    undo.push({ ...m });
    m.rozet = value;
    paint();
  }
  function badgeEditor() {
    options.innerHTML = `<h3>Kendi rozetini çiz</h3>
      <div class="brushes"></div><div class="pixels"></div><div class="patterns"></div>`;
    function button(parent, label, click) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', label);
      btn.title = label;
      btn.onclick = click;
      q(parent).append(btn);
      return btn;
    }
    ['Silgi', 'Buz', 'Sarı', 'Pembe', 'Beyaz'].forEach((label, i) => {
      const btn = button('.brushes', label, () => {
        brush = i;
        paint();
      });
      btn.style.background = pikselRenkleri[i];
      if (!i) btn.textContent = 'Silgi';
    });
    for (let i = 0; i < 25; i++) {
      button('.pixels', (Math.floor(i / 5) + 1) + '. satır ' + (i % 5 + 1) + '. sütun',
        () => setBadge(m.rozet.slice(0, i) + brush + m.rozet.slice(i + 1)));
    }
    for (const [name, pattern] of Object.entries({
      Kalp: '0303033333333330333000300',
      Yıldız: '0020022222022200202020002',
      Uzaylı: '1000101110111111010110001',
      Temizle: '0'.repeat(25),
    })) button('.patterns', name, () => setBadge(pattern)).textContent = name;
  }
  function paint() {
    canvas.innerHTML = ciz(m);
    q('.undo').disabled = !undo.length;
    options.querySelectorAll('.brushes button').forEach((btn, i) => btn.setAttribute('aria-pressed', i === brush));
    options.querySelectorAll('.pixels button').forEach((btn, i) => {
      btn.style.background = pikselRenkleri[m.rozet[i]];
      btn.setAttribute('aria-label', btn.title + ', ' + (m.rozet[i] === '0' ? 'boş' : q('.brushes').children[m.rozet[i]].title));
    });
    for (const b of options.querySelectorAll('[data-part]')) {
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
      if (part === 'rozet') {
        badgeEditor();
        continue;
      }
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
    m = tasarim({ rozet: m.rozet }, String(Math.random()));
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
