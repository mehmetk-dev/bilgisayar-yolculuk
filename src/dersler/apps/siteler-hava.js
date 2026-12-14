// Derslerdeki tahminler sabittir, internet gerekmez.
const HD = {
  İstanbul: { d: ['☀', 24, '⛅', 22, '🌧', 18, '🌧', 17, '☀', 23], nem: 62, ruz: 14, his: 25, acik: 'Güneşli, akşam bulutlanıyor' },
  Ankara: { d: ['☀', 20, '☀', 21, '⛅', 19, '☀', 22, '⛅', 18], nem: 41, ruz: 9, his: 19, acik: 'Açık ve kuru' },
  İzmir: { d: ['☀', 28, '☀', 29, '☀', 27, '⛅', 26, '☀', 28], nem: 55, ruz: 18, his: 30, acik: 'Sıcak ve güneşli' },
  Bursa: { d: ['⛅', 22, '🌧', 19, '🌧', 18, '⛅', 21, '☀', 23], nem: 70, ruz: 8, his: 22, acik: 'Parçalı bulutlu, öğleden sonra yağmur' },
  Antalya: { d: ['☀', 31, '☀', 32, '☀', 30, '☀', 31, '⛅', 29], nem: 48, ruz: 12, his: 33, acik: 'Açık, deniz suyu 26°' },
  Trabzon: { d: ['🌧', 19, '🌧', 18, '⛅', 20, '🌧', 19, '⛅', 21], nem: 81, ruz: 11, his: 19, acik: 'Yağışlı, şemsiye alın' },
};

const status = { '☀': 'Güneşli', '⛅': 'Parçalı bulutlu', '🌧': 'Yağmurlu', night: 'Açık gece' };
const cloud = '<path d="M20 52a11 11 0 1 1 1-22 15 15 0 0 1 29 4 9 9 0 0 1 0 18Z" fill="#f8fcff" stroke="#a3c5df" stroke-width="2"/>';
function icon(kind) {
  const rainy = kind === '🌧';
  const sun = `<g transform="${kind === '☀' ? 'translate(32 32)' : 'translate(23 22) scale(.77)'}" stroke="#ffbe32" stroke-width="4" stroke-linecap="round">
    ${Array.from({length:8}, (_,i)=>`<path transform="rotate(${i*45})" d="M0 -21v-6"/>`).join('')}
    <circle r="15" fill="#ffda5a"/></g>`;
  const drops = '<path d="M23 48l-4 8m16-8-4 8m16-8-4 8" stroke="#56c6ff" stroke-width="4" stroke-linecap="round"/>';
  return `<svg class="wx-symbol" viewBox="0 0 64 64" aria-hidden="true">${kind === 'night'
    ? '<path fill="#ffc84a" d="M46 48A23 23 0 0 1 25 7a24 24 0 0 0 21 41"/><path fill="#e2a21b" d="m45 8 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/>'
    : rainy ? `<g transform="translate(0 -10)">${cloud}</g>${drops}` : sun + (kind === '☀' ? '' : cloud)}</svg>`;
}

export const weatherSite = {
  name: 'Hava Durumu', secure: true,
  render(path, q, ctx) {
    const [, slug, day] = path.split('/');
    let requested;
    try { requested = decodeURIComponent(slug || '').toLocaleLowerCase('tr'); } catch { requested = ''; }
    const cities = Object.keys(HD);
    const city = cities.find(c => c.toLocaleLowerCase('tr') === requested) || 'İstanbul';
    const selected = /^[0-4]$/.test(day) ? Number(day) : 0;
    const cur = HD[city], data = cur.d;
    const now = ctx?.desk?.now?.() || new Date();
    const dates = Array.from({length:5}, (_,i) => {
      const date = new Date(now);
      date.setDate(now.getDate()+i);
      return date;
    });
    const days = dates.map((d,i) => ['Bugün','Yarın'][i] || d.toLocaleDateString('tr-TR',{weekday:'long'}));
    const kind = data[selected*2], temp = data[selected*2+1];
    const condition = selected ? status[kind] : cur.acik;
    const wet = kind === '🌧', partly = kind === '⛅';
    const times = ['08.00','11.00','14.00','17.00','20.00','23.00'];
    const temps = [0,1,2,0,-3,-5].map(n => n+temp);
    const url = 'www.hava-durumu.com.tr/';
    const forecast = days.map((d,i) => `<a data-href="${url}${city}/${i}" class="wx-day" ${i===selected?'aria-current="date"':''}>
      <b>${d}</b>${icon(data[i*2])}<strong>${data[i*2+1]}°</strong><small>${status[data[i*2]]}</small></a>`).join('');
    return {title: `${city} Hava Durumu`, html: `<div class="wp wx">
      <header class="hd-head"><strong>${icon('⛅')} Hava Durumu</strong><small>Türkiye Meteoroloji Tahmini · 08.00</small></header>
      <main class="hd">
        <nav class="hd-cities" aria-label="Şehirler">${cities.map(c=>`<a data-href="${url}${c}" class="${c===city?'on':''}">${c}</a>`).join('')}</nav>
        <section class="wx-sky ${wet?'rain':partly?'cloudy':''}">
          <div><div class="wx-date">${days[selected]} · ${dates[selected].toLocaleDateString('tr-TR',{day:'numeric',month:'long'})}</div>
          <h1>${city}</h1><div class="wx-temp">${temp}°<small>C</small></div><p>${condition}</p></div>
          ${icon(kind)}
          <dl>${[['Hissedilen',(temp+cur.his-data[1])+'°'],['Nem','%'+(selected ? wet?82:partly?65:49 : cur.nem)],['Rüzgâr',(cur.ruz + (selected % 3) * 2)+' km/sa']].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
        </section>
        <section class="wx-panel"><h2>5 günlük tahmin</h2><div class="hd-days">${forecast}</div></section>
        <section class="wx-panel"><h2>Saatlik tahmin <small>${days[selected]}</small></h2>
          <div class="wx-hourly">${times.map((h,i)=>`<div><time>${h}</time>${icon(i>=4 && kind==='☀'?'night':i===3 && !selected && city==='İstanbul'?'⛅':kind)}<b>${temps[i]}°</b></div>`).join('')}</div>
        </section>
      </main>
      <footer class="wx-foot"><span>Hava Durumu · 5 Günlük ve Saatlik Tahminler</span><span>Veriler saat başı güncellenir.</span></footer></div>`};
  },
};
