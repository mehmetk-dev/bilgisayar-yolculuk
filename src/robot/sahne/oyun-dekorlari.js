// Oyun sahneleri. Arının hedefleri ile ekranda basılan çiçekler aynı konumları kullanır.
export const FLOWERS = [[120, 0], [120, 120], [-120, 120], [-120, -60]];
const row = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const scene = (name, color, drawing) => ({
  name, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360">
    <rect width="480" height="360" fill="${color}"/>${drawing}</svg>`,
});
const sparkles = row(38, i => `<path fill="#fff6bf" opacity=".8" transform="translate(${(i * 113) % 480} ${i * i * 17 % 305}) scale(${.35 + (i % 4) * .2})" d="M0-6 2-2 6 0 2 2 0 6-2 2-6 0-2-2Z"/>`);
const bulbs = row(16, i => `<circle cx="${15 + 30 * i}" cy="17" r="6" fill="${['#ffe39d','#58f7fa','#ff85c5'][i%3]}"/>`);

export const GAME_SCENES = {
  bal: scene('Bal bahçesi', '#b9eb96', `
    ${row(7, i => `<path stroke="#a0df83" stroke-width="30" d="M${i*80-20} 0v360"/>`)}
    ${row(7, i => `<path stroke="#488f59" stroke-width="2" stroke-dasharray="4 6" d="M${60+60*i} 0v360 M0 ${60*i}h480"/>`)}
    ${row(16, i => `<g fill="#43a86a" transform="translate(${i*32} 358)"><path d="M0 0Q-19-10-13-23Q0-17 0 0Q4-21 15-19Q16-6 0 0"/><circle cy="-18" r="5" fill="#fff4c9"/></g>`)}
    <g stroke="#a15d19" stroke-width="3" fill="#ffbd32" transform="translate(240 180)">
      <path d="M-25 17Q-18-45 0-37Q18-45 25 17Z"/>
      ${row(4,i=>`<rect x="${-17-i*4}" y="${-28+i*13}" width="${34+i*8}" height="15" rx="8"/>`)}
      <path fill="#65402e" d="M-8 25V13a8 8 0 0 1 16 0v12Z"/>
    </g>
    ${FLOWERS.map(([x,y],i)=>`<g transform="translate(${240+x} ${180-y})">
      ${row(8,k=>`<ellipse transform="rotate(${k*45})" cy="-19" rx="9" ry="13" fill="${['#ff6389','#a37aff','#ff8158','#45addf'][i]}"/>`)}
      <circle r="17" fill="#fff5b5"/><text y="8" text-anchor="middle" font-size="24" font-weight="900" fill="#433053">${i+1}</text></g>`).join('')}`),
  ritim: scene('Neon konser', '#291b53', `${sparkles}${bulbs}
    <path d="M40 0H96L235 290H0ZM380 0H430L480 290H240Z" fill="#f59aff" opacity=".15"/>
    ${row(24,i=>`<rect x="${i*20+2}" y="${245-55*Math.cos(i*1.2)}" width="16" height="140" rx="6" fill="${i%2?'#824cdb':'#6541ae'}"/>`)}
    <ellipse cx="240" cy="283" rx="228" ry="51" fill="#48238a" stroke="#51eeff" stroke-width="5"/>
    <ellipse cx="240" cy="283" rx="203" ry="40" fill="#351e6f" stroke="#fa71df" stroke-width="3"/>
    <text x="240" y="92" text-anchor="middle" fill="#fff4ad" font-size="40">♫　♪　♫</text>`),
  konak: scene('Ay ışığında konak', '#1d204b', `${sparkles}
    <circle cx="378" cy="61" r="45" fill="#ffefbb"/><circle cx="389" cy="52" r="8" fill="#ffdea4"/>
    <path d="M0 310 Q100 200 240 270T480 246V360H0" fill="#47477d"/>
    <path fill="#100f32" d="M60 329V155H35L111 48 186 155H163V193L240 105 320 193V155H295L365 74 439 155H417V339Z"/>
    ${[111,240,365].map(x=>`<g transform="translate(${x} 185)">
      <path d="M-19 44V0A19 19 0 0 1 19 0V44Z" fill="#ffa85a"/>
      <path stroke="#281643" stroke-width="6" d="M0-20V45M-22 12h44"/></g>`).join('')}
    <path fill="#6156a9" d="M0 280Q150 350 310 290T480 297V360H0"/>
    <path d="M20 22h30m-30 0v30M460 22h-30m30 0v30M20 338h30m-30 0v-30M460 338h-30m30 0v-30" stroke="white" stroke-width="4"/>`),
  pist: scene('Gece yarışı', '#17223d', `${bulbs}
    <path d="M0 60H480V297H0" fill="#27395d"/>
    <path stroke="#6a93bb" stroke-width="4" stroke-dasharray="20 10" d="M0 180H480"/>
    ${['#68eaff','#ffac73'].map((c,i)=>`<g transform="translate(${i?375:105} 260)"><circle r="45" fill="#14193b" stroke="${c}" stroke-width="6"/><text text-anchor="middle" y="16" font-size="48" font-weight="900" fill="${c}">${i?'D':'A'}</text></g>`).join('')}
    ${row(24,i=>`<rect x="${20*i}" y="${320+20*(i%2)}" width="20" height="20" fill="#dde9ff"/>`)}`),
  kale: scene('Penaltı sahası', '#22955e', `
    ${row(6,i=>`<rect x="${i*80}" width="40" height="360" fill="#27a568"/>`)}
    <g stroke="white" stroke-width="4" opacity=".8" fill="none">
      <circle cx="240" r="80"/><path d="M24 360V135H456V360M106 360V245H374V360"/>
      <path stroke-width="8" d="M30 360V310H450V360"/>
      ${row(21,i=>`<path stroke-width="1.5" d="M${40+i*20} 310v50"/>`)}
      <path stroke-width="1.5" d="M30 327h420M30 344h420"/>
    </g><circle cx="240" cy="192" r="5" fill="white"/>`),
  kasa: scene('Kristal mağara', '#231942', `${sparkles}
    ${row(12,i=>`<path d="M${i*40} 0l20 ${30+(i*43)%100} 20 -${30+(i*43)%100}" fill="${i%2?'#513287':'#422570'}"/>`)}
    <ellipse cx="240" cy="348" rx="325" ry="84" fill="#473273"/>
    ${[40,85,400,450].map((x,i)=>`<g transform="translate(${x} ${288+18*(i%2)}) rotate(${i<2?-12:14})"><path fill="#3bd7ef" d="M-20 0V-65L0-98 20-65V0Z"/><path fill="#80f5fb" d="M-20-65 0-98V0Z"/><path fill="#327abb" d="M0 0 20-65V0Z"/></g>`).join('')}`),
};
