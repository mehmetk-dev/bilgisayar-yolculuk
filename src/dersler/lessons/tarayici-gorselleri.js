import edge from '../media/tarayicilar/edge.webp';
import chrome from '../media/tarayicilar/chrome.webp';
import firefox from '../media/tarayicilar/firefox.webp';
import safari from '../media/tarayicilar/safari.webp';

import edgeDetay from '../media/tarayicilar/edge-detail.webp';
import chromeDetay from '../media/tarayicilar/chrome-detail.webp';
import firefoxDetay from '../media/tarayicilar/firefox-detail.webp';
import safariDetay from '../media/tarayicilar/safari-detail.webp';

const tarayicilar = [
  { ad: 'Edge', resim: edge, detay: edgeDetay, kaynak: 'https://www.microsoft.com/en-us/edge/features/vertical-tabs', is: 'Soldaki kalp simgeli sekmeyi bulun.', hedef: 'Kalp simgeli sekme', x: 10.42, y: 11.46, dx: 37.04, dy: 50 },
  { ad: 'Chrome', resim: chrome, detay: chromeDetay, is: 'Yeni sekme için artıya dokunun.', hedef: 'Yeni sekme', x: 27.31, y: 1.87, dx: 50, dy: 30 },
  { ad: 'Firefox', resim: firefox, detay: firefoxDetay, is: 'Üç çizgili menüyü bulun.', hedef: 'Menü', x: 98.67, y: 4.27, dx: 96.3, dy: 50 },
  { ad: 'Safari', resim: safari, detay: safariDetay, kaynak: 'https://www.apple.com/safari/', is: 'Site adresinin yazdığı alana dokunun.', hedef: 'Adres alanı', x: 49.97, y: 1.76, dx: 50, dy: 28 },
];

export function gorselTur(el, ctx) {
  let secili = 0;
  const bulunan = new Set();
  el.className = 'sc tg-sc';
  function goster(odak) {
    const t = tarayicilar[secili];
    const bulundu = bulunan.has(secili);
    el.innerHTML = `<div class="tg-brands">${tarayicilar.map((b, i) => `<button type="button" data-brand-index="${i}" aria-pressed="${i === secili}">${b.ad}${bulunan.has(i) ? ' ✓' : ''}</button>`).join('')}</div>
      <div class="tg-full"><img src="${t.resim}" alt="${t.ad} masaüstü penceresi"><span style="left:${t.x}%;top:${t.y}cqw"></span></div>
      <p class="tg-prompt" role="status">${bulundu ? '✓ ' + t.hedef + ' bulundu.' : t.is}</p>
      <div class="tg-detail" style="--target-x:${t.dx}%;--target-y:${t.dy}%">
        <img src="${t.detay}" alt="Araç çubuğunun büyütülmüş görünümü">
        <button type="button" data-target aria-label="${t.hedef}" aria-pressed="${bulundu}"></button>
      </div>
      ${t.kaynak ? `<small><a href="${t.kaynak}" target="_blank" rel="noopener">Görüntü kaynağı · ${t.ad}</a></small>` : ''}`;
    if (odak) el.querySelector(odak)?.focus({preventScroll:true});
  }
  el.onclick = (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-brand-index')) {
      secili = Number(b.dataset.brandIndex);
      goster('[data-brand-index="' + secili + '"]');
    } else if (b.hasAttribute('data-target')) {
      bulunan.add(secili);
      goster('[data-target]');
      if (bulunan.size === tarayicilar.length) ctx.emit('gorseller-tamam');
      else ctx.note('Şimdi üstten başka bir tarayıcı seçin.');
    }
  };
  goster();
}
