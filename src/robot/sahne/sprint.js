// Sahne koordinatlarında 40 birimlik her adım bir pist aralığıdır.
const repeat = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');
export const circuit = `
<defs>
  <linearGradient id="sp-sky" x2="0" y2="1"><stop stop-color="#24164e"/><stop offset=".57" stop-color="#994bad"/><stop offset="1" stop-color="#ff947c"/></linearGradient>
  <linearGradient id="sp-road" x2="0" y2="1"><stop stop-color="#121933"/><stop offset=".5" stop-color="#354363"/><stop offset="1" stop-color="#121933"/></linearGradient>
  <pattern id="sp-check" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#fff"/><path d="M0 0h8v8H0ZM8 8h8v8H8Z" fill="#11192c"/></pattern>
</defs>
<rect width="480" height="360" fill="#10162e"/>
<rect width="480" height="63" fill="url(#sp-sky)"/>
<circle cx="240" cy="47" r="39" fill="#ff906b"/><path d="M204 36h72M202 42h76M202 49h76M205 56h70" stroke="#cc5989" stroke-width="3"/>
${repeat(37, i=>`<circle cx="${i*13}" cy="${(i*17)%35}" r=".8" fill="white"/>`)}
${repeat(32, i=>{
  const y=18+(i*31)%28;
  return `<g transform="translate(${i*15} ${y})"><path fill="#211940" d="M0 46V0H10V8H15V46Z"/><path stroke="#fe92bc" stroke-dasharray="2 3" d="M3 4v23M7 8v15"/></g>`;
})}
<path stroke="#080e22" stroke-width="12" d="M0 60H480M0 300H480"/>
${[60,300].map(y=>`<path stroke="#f34f86" stroke-width="6" d="M0 ${y}H480"/><path stroke="white" stroke-width="6" stroke-dasharray="19 19" d="M0 ${y}H480"/>`).join('')}
${[0,1].map(i=>`<g transform="translate(0 ${65+i*116})">
  <rect width="480" height="114" fill="url(#sp-road)"/>
  <path d="M0 40H480M0 72H480" stroke="#111c32" opacity=".36" stroke-width="9"/>
  <path stroke="${i?'#ff596e':'#35deff'}" stroke-width="3" d="M0 2H480M0 111H480"/>
  <path d="M60 9V104" stroke="white" stroke-dasharray="5 4" opacity=".7"/>
  ${repeat(8,j=>`<path d="M${100+j*40} 9v9m0 77v9" stroke="#b7c9ee" stroke-width="2"/>`)}
  ${repeat(3,j=>`<path d="M${214+j*21} 38l16 18-16 18" fill="none" stroke="#c6d8ff" opacity=".16" stroke-width="8"/>`)}
  <path stroke="#dcecff" fill="none" stroke-width="2" d="M86 31H25v49h61" opacity=".5"/>
</g>`).join('')}
<path stroke="#ffde69" stroke-width="3" stroke-dasharray="18 9" d="M0 180H480"/>
<rect x="412" y="65" width="16" height="230" fill="url(#sp-check)"/>
<path stroke="#fff" stroke-width="2" d="M410 65V295M430 65V295"/>
<g font-family="system-ui,sans-serif" text-anchor="middle" font-weight="900" fill="white">
  ${['BAŞLA','BİTİŞ'].map((t,i)=>`<g transform="translate(${60+i*360} 38)"><rect x="-44" y="-14" width="88" height="29" rx="6" fill="#11162e" stroke="#ffe37f" stroke-width="2"/><text y="6" font-size="16">${t}</text></g>`).join('')}
  <text x="240" y="47" font-size="22" stroke="#231538" stroke-width="5" paint-order="stroke" font-style="italic">GECE SPRINTİ</text>
  ${repeat(10,i=>`<text x="${60+i*40}" y="335" font-size="12" fill="#dcf4ff">${i*40-180}</text>`)}
</g>`;

// İki farklı gövde rengi, gölgeli çamurluklar, yarış şeritleri ve arka kanat.
export function raceCar(color, number) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 44">
    <rect x="3" y="6" width="75" height="36" rx="12" fill="#030719" opacity=".65"/>
    ${[0,1].map(i=>`<g transform="${i?'translate(0 44) scale(1 -1)':''}">
      <rect x="11" y="1" width="17" height="10" rx="3" fill="#080e1b"/>
      <rect x="54" y="1" width="15" height="10" rx="3" fill="#080e1b"/>
      <path d="M9 21V7L15 4H62Q73 4 77 15L78 23" fill="${color}" stroke="#080e1b" stroke-width="1.6"/>
      <path d="M12 7H62L71 11H20Z" fill="#fff" opacity=".44"/>
      <path d="M15 12H63L70 15H15Z" fill="#081430" opacity=".5"/>
      <path d="M70 7L75 10L77 17L72 16Z" fill="#ffffc7"/>
      <path d="M50 9L52 0L56 1L55 9Z" fill="${color}" stroke="#111a31"/>
    </g>`).join('')}
    <path d="M10 21H77V24H10Z" fill="${color}"/>
    <path stroke="white" stroke-width="3" d="M10 19H77M10 25H77"/>
    <path d="M20 15L32 7H49Q64 22 49 37H32L20 29Z" fill="#09162f" stroke="#b3edff" stroke-width="1.4"/>
    <path fill="#4781b7" d="M47 10L53 17L49 27Z M23 17L30 12L25 26Z"/>
    <rect x="29" y="9" width="17" height="26" rx="4" fill="${color}"/>
    <circle cx="38" cy="22" r="8" fill="white"/>
    <text x="38" y="26" text-anchor="middle" fill="#10162f" font-family="sans-serif" font-weight="900" font-size="12">${number}</text>
    <path d="M4 9H11V36H4Z" fill="#141a2b"/><path stroke="#ff942b" stroke-width="3" d="M9 10v6M9 28v6"/>
    <rect x="1" y="3" width="6" height="38" rx="2" fill="#101526" stroke="${color}" stroke-width="1.6"/>
  </svg>`;
}

export function sprintPanel(root, load, save) {
  const world = root.querySelector('.stg-world');
  const pedal = root.querySelector('.keypad button');
  const flag = root.querySelector('.flag');
  const panel = document.createElement('div');
  panel.className = 'race-panel';
  panel.innerHTML = `<div class="race-lamps"><i></i><i></i><i></i></div>
    <div class="race-meter">${'<i></i>'.repeat(9)}</div>
    <div class="race-clock">SÜRE <b></b></div><div class="race-best">REKOR <b></b></div>`;
  world.append(panel);
  const clock = panel.querySelector('.race-clock b');
  const record = panel.querySelector('.race-best b');
  const segments = panel.querySelectorAll('.race-meter i');
  const key = 'robo-sprint-rekor';
  let best = Number(load(key, 0)) || Infinity;
  let lastX;
  const time = t => t.toFixed(2).replace('.', ',') + ' sn';
  record.textContent = isFinite(best) ? time(best) : '—';
  return api => {
    const {mem, t} = api;
    const state = mem.win ? 'win' : mem.lost ? 'loss' : api.flagged() ? 'run' : 'ready';
    if (panel.dataset.state !== state) {
      panel.dataset.state = state;
      root.dataset.race = state;
      pedal.disabled = state !== 'run';
      flag.textContent = state === 'ready' ? '🏁 Oyna' : '↻ Yeniden yarış';
      if (state === 'win' || state === 'loss') {
        api.w.stopAll();
        if (state === 'win' && t < best) {
          best = t;
          record.textContent = time(best);
          save(key, best);
        }
      }
    }
    const x = api.sp('Mavi').x;
    if (x !== lastX) {
      segments.forEach((segment, i) => segment.classList.toggle('lit', x >= -140 + i * 40));
      if (state === 'run' && x > lastX) {
        world.querySelector('[data-name="Mavi"] .spr-img')?.animate?.([
          {transform: 'rotate(-3deg) scale(1.08)'}, {transform: 'none'}
        ], 155);
      }
      lastX = x;
    }
    const value = time(state === 'ready' ? 0 : mem.finishTime ?? t);
    if (clock.textContent !== value) clock.textContent = value;
  };
}
