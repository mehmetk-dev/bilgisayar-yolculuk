import { roboSVG, pload, psave } from './robo.js';
export function atolye(refresh) {
  const dialog = document.createElement('dialog');
  dialog.className = 'atolye';
  dialog.innerHTML = `<style>
 .atolye{background:white;color:#1c3552;border:0;margin:auto;border-radius:26px;width:min(92vw,460px);padding:22px;box-shadow:0 12px 50px #1235;max-height:92dvh}
 .atolye::backdrop{background:#152347aa}.atolye form{display:grid;gap:12px}
 .atolye .preview{background:radial-gradient(white,#deefff);padding:15px;text-align:center;border-radius:18px}
 .atolye svg{height:145px}.atolye label{display:flex;justify-content:space-between;align-items:center;gap:10px}
 .atolye input,.atolye select{font:inherit;padding:6px 10px;border:2px solid #b0cce6;border-radius:12px;max-width:62%;color:#1c3552;background:white}
 .atolye footer{display:flex;justify-content:space-between;gap:6px}
 </style><form><h2>Robot atölyem</h2><div class="preview"></div>
 <label>Robotun adı<input name="ad" required maxlength="20" placeholder="Robo"></label>
 <label>Kafa<select name="kafa"></select></label><label>Gövde<select name="govde"></select></label>
 <label>Şekil<select name="tip"><option>Yuvarlak</option><option>Köşeli</option><option>Kapsül</option></select></label>
 <label>Aksesuar<select name="aksesuar"><option>Yok</option><option>Yıldız</option><option>Gözlük</option><option>Taç</option></select></label>
 <footer><button type="button" class="btn">Vazgeç</button><button class="btn primary">Kaydet</button></footer></form>`;
  document.body.append(dialog);
  const form = dialog.querySelector('form'),
    f = form.elements,
    old = pload('robo-maskot', {}) || {};
  for (const k of ['kafa', 'govde'])
    for (const c of ['Gökyüzü', 'Mandalina', 'Çilek', 'Nane', 'Lavanta', 'Limon']) f[k].add(new Option(c));
  f.ad.value = old.ad || 'Robo';
  for (const k of ['kafa', 'govde', 'tip', 'aksesuar'])
    f[k].selectedIndex = old[k] ?? (k === 'govde' ? 1 : 0);
  const data = () => ({
    ad: f.ad.value.trim(),
    kafa: f.kafa.selectedIndex,
    govde: f.govde.selectedIndex,
    tip: f.tip.selectedIndex,
    aksesuar: f.aksesuar.selectedIndex,
  });
  form.oninput = () => (dialog.querySelector('.preview').innerHTML = roboSVG(data()));
  form.oninput();
  form.querySelector('button').onclick = () => dialog.close();
  form.onsubmit = (e) => {
    e.preventDefault();
    if (!data().ad) return;
    psave('robo-maskot', data());
    dialog.close();
    refresh();
  };
  dialog.onclose = () => dialog.remove();
  dialog.showModal();
}
