import xyVoice0 from './voice/xy-0.mp3';
import xyVoice1 from './voice/xy-1.mp3';
import xyVoice2 from './voice/xy-2.mp3';
import xyVoice3 from './voice/xy-3.mp3';
import xyVoice4 from './voice/xy-4.mp3';
import xyVoice5 from './voice/xy-5.mp3';
import xyVoice6 from './voice/xy-6.mp3';
import xyVoice7 from './voice/xy-7.mp3';
import xyVoice8 from './voice/xy-8.mp3';
import xyVoice9 from './voice/xy-9.mp3';
import xyVoice10 from './voice/xy-10.mp3';
import xyVoice11 from './voice/xy-11.mp3';
import xyVoice12 from './voice/xy-12.mp3';
import xyVoice13 from './voice/xy-13.mp3';
import xyVoice14 from './voice/xy-14.mp3';
import xyVoice15 from './voice/xy-15.mp3';
import xyVoice16 from './voice/xy-16.mp3';
import xyVoice17 from './voice/xy-17.mp3';
import xyVoice18 from './voice/xy-18.mp3';
import xyVoice19 from './voice/xy-19.mp3';
import xyVoice20 from './voice/xy-20.mp3';
import xyVoice21 from './voice/xy-21.mp3';
// Hikâye, sıralama ve soru adımları
import { roboSVG, play, confetti } from './robo.js';

const XY_XS = [-100, 0, 100];
const XY_YS = [-80, 0, 80];
const xySX = (x) => 180 + x * 1.1;
const xySY = (y) => 135 - y;
const XYV_W = 640;
const XYV_H = 320;
const xyvSX = (x) => 320 + x * 1.1;
const xyvSY = (y) => 160 - y;
const xyFmt = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0');
const xyDescribe = (x, y) => {
  if (x === 0 && y === 0) return 'Orta (0, 0)';
  const parts = [];
  if (x > 0) parts.push(`Sağ (+${x})`);
  else if (x < 0) parts.push(`Sol (−${Math.abs(x)})`);
  if (y > 0) parts.push(`Yukarı (+${y})`);
  else if (y < 0) parts.push(`Aşağı (−${Math.abs(y)})`);
  return parts.join(', ');
};

const XY_BASE_WS = {
  catX: 0,
  catY: 0,
  origin: false,
  originPulse: false,
  originBig: false,
  xRight: 'hidden',
  xLeft: 'hidden',
  xLblR: false,
  xLblL: false,
  hx: false,
  hlX: 0,
  yUp: 'hidden',
  yDown: 'hidden',
  yLblU: false,
  yLblD: false,
  hy: false,
  hlY: 0,
  grid: false,
  trailR: false,
  trailL: false,
  trailU: false,
  trailD: false,
  star: false,
  starX: 100,
  starY: 80,
  caught: false,
  pathX: false,
  pathXTo: 0,
  pathY: false,
  pathYAtX: 0,
  pathYTo: 0,
  roboAnim: 'wave',
  focus: '',
  bx: '0',
  by: '0',
};

const XY_SCENES = [
  {
    duration: 9000,
    narration: [
      [0, 'Merhaba! Ben Robo. Hadi, birlikte oynayalım!', xyVoice0],
      [4200, 'Tam ortadayım. x sıfır, y sıfır.', xyVoice1],
    ],
    cues: [
      {
        at: 0,
        reset: true,
        catX: 0,
        catY: 0,
        origin: true,
        originPulse: true,
        originBig: true,
        bx: '0',
        by: '0',
        focus: 'origin',
        roboAnim: 'wave',
      },
    ],
  },
  {
    duration: 14000,
    narration: [
      [0, 'Sağa mı, sola mı? Bunu x gösterir.', xyVoice2],
      [4200, 'Şimdi 100 adım sağa gidiyorum.', xyVoice3],
      [8200, 'Sağdayım! x artı 100, y yine sıfır.', xyVoice4],
    ],
    cues: [
      {
        at: 0,
        reset: true,
        catX: 0,
        catY: 0,
        origin: true,
        xRight: 'draw',
        xLblR: true,
        hx: true,
        bx: '0',
        by: '0',
        focus: 'x',
        roboAnim: 'think',
      },
      {
        at: 4650,
        catX: 100,
        catY: 0,
        trailR: true,
        hlX: 100,
        bx: '+100',
        by: '0',
      },
    ],
  },
  {
    duration: 14000,
    narration: [
      [0, 'Yine ortadayım. Mavi x kutusuna bak.', xyVoice5],
      [4200, 'Bu kez 100 adım sola gidiyorum.', xyVoice6],
      [8200, 'Soldayım! x eksi 100, y yine sıfır.', xyVoice7],
    ],
    cues: [
      {
        at: 0,
        reset: true,
        catX: 0,
        catY: 0,
        origin: true,
        xRight: 'ready',
        xLeft: 'draw',
        xLblR: true,
        xLblL: true,
        hx: true,
        bx: '0',
        by: '0',
        focus: 'x',
        roboAnim: 'think',
      },
      {
        at: 4650,
        catX: -100,
        catY: 0,
        trailL: true,
        hlX: -100,
        bx: '−100',
        by: '0',
      },
    ],
  },
  {
    duration: 14000,
    narration: [
      [0, 'Yukarı mı, aşağı mı? Bunu da y gösterir.', xyVoice8],
      [4200, 'Şimdi 80 adım yukarı çıkıyorum.', xyVoice9],
      [8200, 'İşte! y artı 80 oldu. x hâlâ sıfır.', xyVoice10],
    ],
    cues: [
      {
        at: 0,
        reset: true,
        catX: 0,
        catY: 0,
        origin: true,
        xRight: 'ready',
        xLeft: 'ready',
        xLblR: true,
        xLblL: true,
        yUp: 'draw',
        yLblU: true,
        hy: true,
        bx: '0',
        by: '0',
        focus: 'y',
        roboAnim: 'think',
      },
      {
        at: 4650,
        catX: 0,
        catY: 80,
        trailU: true,
        hlY: 80,
        bx: '0',
        by: '+80',
      },
    ],
  },
  {
    duration: 14000,
    narration: [
      [0, 'Ortaya döndüm. Turuncu y kutusuna bak.', xyVoice11],
      [4200, 'Şimdi 80 adım aşağı iniyorum.', xyVoice12],
      [8200, 'Aşağıdayım! y eksi 80, x yine sıfır.', xyVoice13],
    ],
    cues: [
      {
        at: 0,
        reset: true,
        catX: 0,
        catY: 0,
        origin: true,
        xRight: 'ready',
        xLeft: 'ready',
        xLblR: true,
        xLblL: true,
        yUp: 'ready',
        yDown: 'draw',
        yLblU: true,
        yLblD: true,
        hy: true,
        bx: '0',
        by: '0',
        focus: 'y',
        roboAnim: 'think',
      },
      {
        at: 4650,
        catX: 0,
        catY: -80,
        trailD: true,
        hlY: -80,
        bx: '0',
        by: '−80',
      },
    ],
  },
  {
    duration: 17500,
    narration: [
      [0, 'Yıldızı gördün mü? Hadi, yakalayalım!', xyVoice14],
      [4200, 'Önce 100 adım sağa gidiyorum.', xyVoice15],
      [8200, 'Sonra 80 adım yukarı çıkıyorum.', xyVoice16],
      [12200, 'Yakaladım! x artı 100, y artı 80.', xyVoice17],
    ],
    cues: [
      {
        at: 0,
        reset: true,
        catX: 0,
        catY: 0,
        grid: true,
        origin: true,
        xRight: 'ready',
        xLeft: 'ready',
        xLblR: true,
        xLblL: true,
        yUp: 'ready',
        yDown: 'ready',
        yLblU: true,
        yLblD: true,
        star: true,
        starX: 100,
        starY: 80,
        hx: true,
        hlX: 100,
        bx: '0',
        by: '0',
        focus: 'x',
        pathXTo: 100,
        roboAnim: 'wave',
      },
      {
        at: 4650,
        pathX: true,
        bx: '+100',
        catX: 100,
        catY: 0,
      },
      {
        at: 8650,
        hx: false,
        hy: true,
        hlY: 80,
        focus: 'y',
        bx: '+100',
        by: '+80',
        pathY: true,
        pathYAtX: 100,
        pathYTo: 80,
        catX: 100,
        catY: 80,
      },
      {
        at: 9400,
        caught: true,
        focus: 'xy',
        hx: true,
        hy: true,
        roboAnim: 'dance',
      },
    ],
  },
  {
    duration: 17500,
    narration: [
      [0, 'Bu kez yıldız sol altta. Sence nasıl giderim?', xyVoice18],
      [4200, 'Önce 100 adım sola gidiyorum.', xyVoice19],
      [8200, 'Sonra 80 adım aşağı iniyorum.', xyVoice20],
      [12200, 'x eksi 100, y eksi 80. Şimdi Dene tuşuna bas!', xyVoice21],
    ],
    cues: [
      {
        at: 0,
        reset: true,
        catX: 0,
        catY: 0,
        grid: true,
        origin: true,
        xRight: 'ready',
        xLeft: 'ready',
        xLblR: true,
        xLblL: true,
        yUp: 'ready',
        yDown: 'ready',
        yLblU: true,
        yLblD: true,
        star: true,
        starX: -100,
        starY: -80,
        hx: true,
        hlX: -100,
        bx: '0',
        by: '0',
        focus: 'x',
        pathXTo: -100,
        roboAnim: 'wave',
      },
      {
        at: 4650,
        pathX: true,
        bx: '−100',
        catX: -100,
        catY: 0,
      },
      {
        at: 8650,
        hx: false,
        hy: true,
        hlY: -80,
        focus: 'y',
        bx: '−100',
        by: '−80',
        pathY: true,
        pathYAtX: -100,
        pathYTo: -80,
        catX: -100,
        catY: -80,
      },
      {
        at: 9400,
        caught: true,
        focus: 'xy',
        hx: true,
        hy: true,
        roboAnim: 'dance',
      },
    ],
  },
];

function mountXYLab(host, storyEl) {
  let cx = 0;
  let cy = 0;
  let yildiz = 0;
  const pts = XY_XS.flatMap((x) => XY_YS.map((y) => [x, y]));
  const pickStar = (ax, ay) => {
    const opts = pts.filter(([px, py]) => !(px === ax && py === ay));
    return opts[Math.floor(Math.random() * opts.length)];
  };
  let [starX, starY] = [100, 80];

  const dotsHTML = pts.map(([x, y]) =>
    `<button type="button" class="xy-dot" data-x="${x}" data-y="${y}" style="left:${(xySX(x) / 360 * 100).toFixed(2)}%;top:${(xySY(y) / 270 * 100).toFixed(2)}%" aria-label="x ${xyFmt(x)}, y ${xyFmt(y)}"></button>`
  ).join('');

  const sceneDotsHTML = XY_SCENES.map((_, i) =>
    `<button type="button" class="xyv-dot" data-idx="${i}" aria-label="${i + 1}"></button>`
  ).join('');

  host.innerHTML = `<div class="xylab is-watch">
  <div class="xylab-top">
    <div class="xylab-tabs" role="tablist" aria-label="x ve y">
      <button type="button" class="xylab-tab cur" role="tab" aria-selected="true" data-mode="watch">🎬 İzle</button>
      <button type="button" class="xylab-tab" role="tab" aria-selected="false" data-mode="play">🎮 Dene</button>
    </div>
    <div class="xyv-block" data-mode-only="watch" aria-live="polite">
      <span class="xyv-bpart xyv-bpart-x">x: <b class="xy-val xy-val-x xyv-vx">0</b></span>
      <span class="xyv-bpart xyv-bpart-y">y: <b class="xy-val xy-val-y xyv-vy">0</b></span>
    </div>
  </div>

  <div class="xyv-theatre" data-mode-only="watch">
    <div class="xyv-stage" role="img" aria-label="x ve y">
      <svg viewBox="0 0 640 320" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <pattern id="xyv-dots-pat" width="32" height="32" patternUnits="userSpaceOnUse">
            <circle cx="16" cy="16" r="1.2" fill="#e5d6b8"/>
          </pattern>
        </defs>
        <rect width="640" height="320" rx="18" fill="#fffdf6"/>
        <rect class="xyv-bg-dots" width="640" height="320" rx="18" fill="url(#xyv-dots-pat)"/>

        <g class="xyv-grid-layer" fill="none" stroke-dasharray="6 6" stroke-width="1.6">
          <line x1="210" y1="42" x2="210" y2="278" stroke="#4c97ff" opacity="0.34"/>
          <line x1="430" y1="42" x2="430" y2="278" stroke="#4c97ff" opacity="0.34"/>
          <line x1="88" y1="80" x2="552" y2="80" stroke="#ff9b3d" opacity="0.34"/>
          <line x1="88" y1="240" x2="552" y2="240" stroke="#ff9b3d" opacity="0.34"/>
        </g>

        <line class="xyv-glow-x" x1="86" y1="160" x2="554" y2="160" stroke="#4c97ff" stroke-width="18" stroke-linecap="round"/>
        <line class="xyv-glow-y" x1="320" y1="44" x2="320" y2="276" stroke="#ff9b3d" stroke-width="18" stroke-linecap="round"/>

        <g class="xyv-x-layer" font-family="UISymM, sans-serif" font-weight="900">
          <line class="xyv-x-right" x1="320" y1="160" x2="554" y2="160" stroke="#2f6fd6" stroke-width="4.5" stroke-linecap="round" pathLength="100"/>
          <path class="xyv-x-arr-r" d="M542 151 L556 160 L542 169" fill="none" stroke="#2f6fd6" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          <line class="xyv-x-left" x1="320" y1="160" x2="86" y2="160" stroke="#2f6fd6" stroke-width="4.5" stroke-linecap="round" pathLength="100"/>
          <path class="xyv-x-arr-l" d="M98 151 L84 160 L98 169" fill="none" stroke="#2f6fd6" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>

          <g class="xyv-lbl-r">
            <text x="564" y="165" font-size="16" text-anchor="start" fill="#1d56a8">SAĞ</text>
            <g class="xyv-tick-p100">
              <line x1="430" y1="150" x2="430" y2="170" stroke="#2f6fd6" stroke-width="3.5" stroke-linecap="round"/>
              <rect class="xyv-hl-pill" x="466" y="184" width="58" height="25" rx="12.5" fill="#2f6fd6"/>
              <text x="495" y="202" font-size="15" text-anchor="middle" fill="#1d56a8" stroke="#fffdf6" stroke-width="4" paint-order="stroke">+100</text>
            </g>
          </g>
          <g class="xyv-lbl-l">
            <text x="76" y="165" font-size="16" text-anchor="end" fill="#1d56a8">SOL</text>
            <g class="xyv-tick-n100">
              <line x1="210" y1="150" x2="210" y2="170" stroke="#2f6fd6" stroke-width="3.5" stroke-linecap="round"/>
              <rect class="xyv-hl-pill" x="116" y="184" width="58" height="25" rx="12.5" fill="#2f6fd6"/>
              <text x="145" y="202" font-size="15" text-anchor="middle" fill="#1d56a8" stroke="#fffdf6" stroke-width="4" paint-order="stroke">−100</text>
            </g>
          </g>
        </g>

        <g class="xyv-y-layer" font-family="UISymM, sans-serif" font-weight="900">
          <line class="xyv-y-up" x1="320" y1="160" x2="320" y2="44" stroke="#e07016" stroke-width="4.5" stroke-linecap="round" pathLength="100"/>
          <path class="xyv-y-arr-u" d="M311 56 L320 42 L329 56" fill="none" stroke="#e07016" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          <line class="xyv-y-dn" x1="320" y1="160" x2="320" y2="276" stroke="#e07016" stroke-width="4.5" stroke-linecap="round" pathLength="100"/>
          <path class="xyv-y-arr-d" d="M311 264 L320 278 L329 264" fill="none" stroke="#e07016" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>

          <g class="xyv-lbl-u">
            <text x="320" y="29" font-size="15" text-anchor="middle" fill="#b45309">YUKARI</text>
            <g class="xyv-tick-p80">
              <line x1="310" y1="80" x2="330" y2="80" stroke="#e07016" stroke-width="3.5" stroke-linecap="round"/>
              <rect class="xyv-hl-pill" x="220" y="67" width="54" height="26" rx="13" fill="#e07016"/>
              <text x="247" y="85" font-size="15" text-anchor="middle" fill="#b45309" stroke="#fffdf6" stroke-width="4" paint-order="stroke">+80</text>
            </g>
          </g>
          <g class="xyv-lbl-d">
            <text x="320" y="303" font-size="15" text-anchor="middle" fill="#b45309">AŞAĞI</text>
            <g class="xyv-tick-n80">
              <line x1="310" y1="240" x2="330" y2="240" stroke="#e07016" stroke-width="3.5" stroke-linecap="round"/>
              <rect class="xyv-hl-pill" x="366" y="227" width="54" height="26" rx="13" fill="#e07016"/>
              <text x="393" y="245" font-size="15" text-anchor="middle" fill="#b45309" stroke="#fffdf6" stroke-width="4" paint-order="stroke">−80</text>
            </g>
          </g>
        </g>

        <g class="xyv-trails-layer">
          <line class="xyv-trail xyv-tr-r" x1="320" y1="160" x2="430" y2="160" stroke="#2f6fd6" stroke-width="9" stroke-linecap="round" pathLength="100"/>
          <circle class="xyv-trail-dot xyv-tr-r-dot" cx="430" cy="160" r="8" fill="#4c97ff" stroke="#fff" stroke-width="3"/>

          <line class="xyv-trail xyv-tr-l" x1="320" y1="160" x2="210" y2="160" stroke="#2f6fd6" stroke-width="9" stroke-linecap="round" pathLength="100"/>
          <circle class="xyv-trail-dot xyv-tr-l-dot" cx="210" cy="160" r="8" fill="#4c97ff" stroke="#fff" stroke-width="3"/>

          <line class="xyv-trail xyv-tr-u" x1="320" y1="160" x2="320" y2="80" stroke="#e07016" stroke-width="9" stroke-linecap="round" pathLength="100"/>
          <circle class="xyv-trail-dot xyv-tr-u-dot" cx="320" cy="80" r="8" fill="#ff9b3d" stroke="#fff" stroke-width="3"/>

          <line class="xyv-trail xyv-tr-d" x1="320" y1="160" x2="320" y2="240" stroke="#e07016" stroke-width="9" stroke-linecap="round" pathLength="100"/>
          <circle class="xyv-trail-dot xyv-tr-d-dot" cx="320" cy="240" r="8" fill="#ff9b3d" stroke="#fff" stroke-width="3"/>
        </g>

        <g class="xyv-path-layer">
          <line class="xyv-path-x" x1="320" y1="160" x2="430" y2="160" stroke="#2f6fd6" stroke-width="9" stroke-linecap="round" pathLength="100"/>
          <circle class="xyv-path-x-dot" cx="430" cy="160" r="7.5" fill="#2f6fd6" stroke="#fff" stroke-width="3"/>
          <line class="xyv-path-y" x1="430" y1="160" x2="430" y2="80" stroke="#e07016" stroke-width="9" stroke-linecap="round" pathLength="100"/>
          <circle class="xyv-path-y-dot" cx="430" cy="80" r="7.5" fill="#e07016" stroke="#fff" stroke-width="3"/>
        </g>

        <g class="xyv-origin-layer" font-family="UISymM, sans-serif" font-weight="900">
          <circle class="xyv-ring xyv-ring-1" cx="320" cy="160" r="28" fill="none" stroke="#f2b800" stroke-width="3.5"/>
          <circle class="xyv-ring xyv-ring-2" cx="320" cy="160" r="28" fill="#ffe47a" opacity="0.34"/>
          <circle cx="320" cy="160" r="7" fill="#2b2340" stroke="#fff" stroke-width="2.5"/>
          <g class="xyv-origin-big">
            <rect x="284" y="190" width="72" height="29" rx="14.5" fill="#fff3c4" stroke="#e6b000" stroke-width="2.5"/>
            <text x="320" y="210" font-size="16" text-anchor="middle" fill="#6b4500">0, 0</text>
          </g>
          <g class="xyv-origin-zero">
            <rect x="285" y="171" width="24" height="20" rx="10" fill="#fffdf6" stroke="#dfd3ba" stroke-width="1.5"/>
            <text x="297" y="185" font-size="12.5" text-anchor="middle" fill="#2b2340">0</text>
          </g>
        </g>
      </svg>
      <div class="xyv-star" aria-hidden="true" hidden>⭐</div>
      <div class="xyv-cat" aria-hidden="true">${roboSVG()}</div>
    </div>

    <div class="xy-dialog"><strong>Robo</strong><span class="xyv-caption" aria-hidden="true"></span><span class="xy-reader" aria-live="polite"></span></div>
  </div>

  <div class="xyv-bar" data-mode-only="watch">
    <button type="button" class="xyv-play" aria-label="Duraklat">⏸</button>
    <button type="button" class="xy-skip prev" aria-label="Önceki sahne">‹</button>
    <div class="xyv-dots" role="group" aria-label="Sahneler">${sceneDotsHTML}</div>
    <button type="button" class="xy-skip next" aria-label="Sonraki sahne">›</button>
    <button type="button" class="xy-voice" aria-pressed="false" title="Türkçe anlatım · Microsoft Emel">Yapay zekâ sesini aç</button>
  </div>

  <div class="xylab-cards" data-mode-only="play" hidden>
    <div class="xylab-card x">🔵 <span class="xy-x">x</span> <b>← Sol (−) · Sağ (+) →</b></div>
    <div class="xylab-card y">🟠 <span class="xy-y">y</span> <b>↑ Yukarı (+) · Aşağı (−) ↓</b></div>
  </div>
  <div class="xylab-grid" data-mode-only="play" hidden>
    <div class="xy-stage" role="group" aria-label="x ve y">
      <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="360" height="270" rx="14" fill="#fffdf6"/>
        <g fill="none" stroke-dasharray="5 5" stroke-width="1.5" opacity="0.25">
          <line x1="70" y1="22" x2="70" y2="248" stroke="#2f6fd6"/>
          <line x1="290" y1="22" x2="290" y2="248" stroke="#2f6fd6"/>
          <line x1="24" y1="55" x2="336" y2="55" stroke="#e07016"/>
          <line x1="24" y1="215" x2="336" y2="215" stroke="#e07016"/>
        </g>
        <circle class="xy-origin-glow" cx="180" cy="135" r="24" fill="#ffe47a" opacity="0"/>
        <line class="xy-glow-x" x1="20" y1="135" x2="340" y2="135" stroke="#4c97ff" stroke-width="13" stroke-linecap="round" opacity="0"/>
        <line class="xy-glow-y" x1="180" y1="18" x2="180" y2="252" stroke="#ff9b3d" stroke-width="13" stroke-linecap="round" opacity="0"/>
        <g fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
          <path class="xy-axis-x" d="M20 135H340 M28 129l-8 6 8 6 M332 129l8 6-8 6 M70 129v12 M290 129v12" stroke="#2f6fd6"/>
          <path class="xy-axis-y" d="M180 18V252 M174 26l6-8 6 8 M174 244l6 8 6-8 M174 55h12 M174 215h12" stroke="#e07016"/>
        </g>
        <line class="xy-proj-x" x1="180" y1="135" x2="180" y2="135" stroke="#2f6fd6" stroke-width="3" stroke-dasharray="6 4" stroke-linecap="round"/>
        <line class="xy-proj-y" x1="180" y1="135" x2="180" y2="135" stroke="#e07016" stroke-width="3" stroke-dasharray="6 4" stroke-linecap="round"/>
        <circle class="xy-ax-x" cx="180" cy="135" r="5" fill="#2f6fd6" stroke="#fff" stroke-width="2"/>
        <circle class="xy-ax-y" cx="180" cy="135" r="5" fill="#e07016" stroke="#fff" stroke-width="2"/>
        <circle cx="180" cy="135" r="4.5" fill="#2b2340" opacity="0.5"/>
        <g font-family="UISymM, sans-serif" font-weight="bold">
          <g fill="#2f6fd6">
            <text x="16" y="121" font-size="11.5" stroke="#fffdf6" stroke-width="3.5" paint-order="stroke">← SOL</text>
            <text x="344" y="121" font-size="11.5" text-anchor="end" stroke="#fffdf6" stroke-width="3.5" paint-order="stroke">SAĞ →</text>
            <text x="30" y="188" font-size="13" text-anchor="middle" stroke="#fffdf6" stroke-width="4" paint-order="stroke">−100</text>
            <text x="330" y="188" font-size="13" text-anchor="middle" stroke="#fffdf6" stroke-width="4" paint-order="stroke">+100</text>
            <rect x="320" y="144" width="22" height="19" rx="6" fill="#2f6fd6"/>
            <text x="331" y="158" font-size="12" text-anchor="middle" fill="#fff">x</text>
          </g>
          <g fill="#e07016">
            <text x="193" y="29" font-size="11" stroke="#fffdf6" stroke-width="3.5" paint-order="stroke">↑ YUKARI</text>
            <text x="193" y="249" font-size="11" stroke="#fffdf6" stroke-width="3.5" paint-order="stroke">↓ AŞAĞI</text>
            <text x="194" y="59" font-size="13" stroke="#fffdf6" stroke-width="4" paint-order="stroke">+80</text>
            <text x="194" y="219" font-size="13" stroke="#fffdf6" stroke-width="4" paint-order="stroke">−80</text>
            <rect x="148" y="15" width="22" height="19" rx="6" fill="#e07016"/>
            <text x="159" y="29" font-size="12" text-anchor="middle" fill="#fff">y</text>
          </g>
          <text x="170" y="159" font-size="11" text-anchor="end" fill="#2b2340" stroke="#fffdf6" stroke-width="4" paint-order="stroke">0,0</text>
        </g>
      </svg>
      ${dotsHTML}
      <div class="xy-star" aria-hidden="true">⭐</div>
      <div class="xy-cat" aria-hidden="true">🐱</div>
      <div class="xy-toast" hidden>⭐ +1</div>
    </div>
    <div class="xy-ctrl">
      <div class="xy-meta">
        <span class="xy-score">⭐ <b class="xy-count">0</b></span>
      </div>
      <div class="xy-block" aria-live="polite">
        <span class="chips" style="--k:#4c97ff">x: <b class="xy-val xy-val-x xy-play-vx">0</b> y: <b class="xy-val xy-val-y xy-play-vy">0</b></span>
      </div>
      <p class="xy-say" aria-live="polite"></p>
      <div class="xy-pad">
        <button type="button" class="xy-btn y up" data-dx="0" data-dy="80">⬆ Yukarı</button>
        <button type="button" class="xy-btn x left" data-dx="-100" data-dy="0">⬅ Sol</button>
        <button type="button" class="xy-btn mid" data-go="0,0">Orta</button>
        <button type="button" class="xy-btn x right" data-dx="100" data-dy="0">➡ Sağ</button>
        <button type="button" class="xy-btn y down" data-dx="0" data-dy="-80">⬇ Aşağı</button>
      </div>
    </div>
  </div>
</div>`;

  const rootEl = host.querySelector('.xylab');
  const tabEls = host.querySelectorAll('.xylab-tab');
  const modeOnlyEls = host.querySelectorAll('[data-mode-only]');
  const sbotEl = storyEl ? storyEl.querySelector('.sbot') : null;

  const vStageEl = host.querySelector('.xyv-stage');
  const vCatEl = host.querySelector('.xyv-cat');
  const vStarEl = host.querySelector('.xyv-star');
  const vPathX = host.querySelector('.xyv-path-x');
  const vPathXDot = host.querySelector('.xyv-path-x-dot');
  const vPathY = host.querySelector('.xyv-path-y');
  const vPathYDot = host.querySelector('.xyv-path-y-dot');
  const captionEl = host.querySelector('.xyv-caption');
  const watchBlockEl = host.querySelector('.xyv-block');
  const watchValX = host.querySelector('.xyv-vx');
  const watchValY = host.querySelector('.xyv-vy');
  const btnPlay = host.querySelector('.xyv-play');
  const sceneDotEls = host.querySelectorAll('.xyv-dot');

  const stageEl = host.querySelector('.xy-stage');
  const catEl = host.querySelector('.xy-cat');
  const starEl = host.querySelector('.xy-star');
  const projX = host.querySelector('.xy-proj-x');
  const projY = host.querySelector('.xy-proj-y');
  const axX = host.querySelector('.xy-ax-x');
  const axY = host.querySelector('.xy-ax-y');
  const toastEl = host.querySelector('.xy-toast');
  const dotEls = host.querySelectorAll('.xy-dot');
  const playValX = host.querySelector('.xy-play-vx');
  const playValY = host.querySelector('.xy-play-vy');
  const sayEl = host.querySelector('.xy-say');
  const countEl = host.querySelector('.xy-count');
  const btnUp = host.querySelector('.xy-btn.up');
  const btnDown = host.querySelector('.xy-btn.down');
  const btnLeft = host.querySelector('.xy-btn.left');
  const btnRight = host.querySelector('.xy-btn.right');

  let toastTimer = 0;
  let tickTimer = 0;
  const timers = new Set();
  let playStartAt = 0;
  let baseElapsed = 0;
  let curElapsed = 0;
  let firedCues = new Set();
  let mode = 'watch';
  let sceneIdx = 0;
  let playing = true;
  const voiceBtn = host.querySelector('.xy-voice');
  const reader = host.querySelector('.xy-reader');
  const synth = window.speechSynthesis;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let voice = false, utterance = null, currentLine = '';
  let clip = null, recording = '';
  voiceBtn.hidden = false;
  function silence() {
    clip?.pause();
    clip = null;
    if (!utterance) return;
    utterance = null;
    synth.cancel();
  }
  function speakLine() {
    silence();
    if (!voice || !playing || mode !== 'watch') return;
    const audio = clip = new Audio(recording);
    audio.play().catch(() => {
      if (clip !== audio) return;
      clip = null;
      if (synth) speakFallback();
      else disableVoice();
    });
  }
  function disableVoice() {
    voice = false;
    voiceBtn.textContent = 'Ses yok';
    voiceBtn.setAttribute('aria-pressed', 'false');
  }
  function speakFallback() {
    const msg = new SpeechSynthesisUtterance(currentLine.replace(/\bx\b/g, 'iks').replace(/\by\b/g, 'ye'));
    msg.lang = 'tr-TR';
    msg.voice = synth.getVoices().find(v => /^tr/i.test(v.lang)) || null;
    utterance = msg;
    msg.onend = () => { if (utterance === msg) utterance = null; };
    msg.onerror = () => {
      if (utterance !== msg) return;
      utterance = null;
      disableVoice();
    };
    synth.speak(msg);
  }
  function narrate() {
    const [at, line, src] = XY_SCENES[sceneIdx].narration.filter(([t]) => t <= curElapsed).pop();
    if (line !== currentLine) {
      recording = src;
      currentLine = reader.textContent = line;
      speakLine();
    }
    const written = line.replace(/([xy]) (artı|eksi) (\d+)/g,
      (_, axis, sign, n) => axis + ' = ' + (sign === 'artı' ? '+' : '−') + n);
    const count = reduced.matches ? written.length : 1 + Math.floor((curElapsed - at) / 47);
    const visible = written.slice(0, count);
    if (captionEl.textContent !== visible) {
      captionEl.replaceChildren(...visible.split(/(?<!\p{L})([xy])(?!\p{L})/giu).map((part, i) => {
        if (i % 2 === 0) return part;
        const badge = document.createElement('b');
        badge.className = 'caption-axis axis-' + part.toLowerCase();
        badge.textContent = part;
        return badge;
      }));
    }
    captionEl.classList.toggle('typing', count < written.length);
  }
  voiceBtn.onclick = () => {
    voice = !voice;
    voiceBtn.textContent = voice ? 'Yapay zekâ sesini kapat' : 'Yapay zekâ sesini aç';
    voiceBtn.setAttribute('aria-pressed', String(voice));
    speakLine();
  };
  host.querySelector('.xy-skip.prev').onclick = () => enterScene(sceneIdx - 1, { forcePlay: true });
  host.querySelector('.xy-skip.next').onclick = () => enterScene(sceneIdx + 1, { forcePlay: true });
  let destroyed = false;

  const ws = { ...XY_BASE_WS };

  function placePlay(el, x, y) {
    el.style.left = `${(xySX(x) / 360 * 100).toFixed(2)}%`;
    el.style.top = `${(xySY(y) / 270 * 100).toFixed(2)}%`;
  }

  function placeWatch(el, x, y) {
    el.style.left = `${(xyvSX(x) / XYV_W * 100).toFixed(2)}%`;
    el.style.top = `${(xyvSY(y) / XYV_H * 100).toFixed(2)}%`;
  }

  function updateProjections(x, y) {
    const px = xySX(x);
    const py = xySY(y);
    projX.setAttribute('x1', px);
    projX.setAttribute('y1', py);
    projX.setAttribute('x2', px);
    projX.setAttribute('y2', 135);
    projX.setAttribute('opacity', y === 0 ? '0' : '1');
    projY.setAttribute('x1', px);
    projY.setAttribute('y1', py);
    projY.setAttribute('x2', 180);
    projY.setAttribute('y2', py);
    projY.setAttribute('opacity', x === 0 ? '0' : '1');
    axX.setAttribute('cx', px);
    axX.setAttribute('cy', 135);
    axY.setAttribute('cx', 180);
    axY.setAttribute('cy', py);
  }

  function syncRobo(anim) {
    if (sbotEl && sbotEl.isConnected) sbotEl.className = `sbot ${anim}`;
  }

  function renderPlay() {
    placePlay(catEl, cx, cy);
    placePlay(starEl, starX, starY);
    starEl.hidden = false;
    starEl.classList.remove('caught');
    updateProjections(cx, cy);
    stageEl.classList.remove('highlight-x', 'highlight-y', 'xy-origin-active');

    playValX.textContent = xyFmt(cx);
    playValY.textContent = xyFmt(cy);
    sayEl.textContent = xyDescribe(cx, cy);
    countEl.textContent = String(yildiz);

    dotEls.forEach((d) => {
      const on = +d.dataset.x === cx && +d.dataset.y === cy;
      d.classList.toggle('cur', on);
      d.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    btnLeft.disabled = cx <= -100;
    btnRight.disabled = cx >= 100;
    btnUp.disabled = cy >= 80;
    btnDown.disabled = cy <= -80;
  }

  function renderWatchPaths() {
    const tx = xyvSX(ws.pathXTo);
    vPathX.setAttribute('x1', 320);
    vPathX.setAttribute('y1', 160);
    vPathX.setAttribute('x2', tx);
    vPathX.setAttribute('y2', 160);
    vPathXDot.setAttribute('cx', tx);
    vPathXDot.setAttribute('cy', 160);

    const px = xyvSX(ws.pathYAtX);
    const ty = xyvSY(ws.pathYTo);
    vPathY.setAttribute('x1', px);
    vPathY.setAttribute('y1', 160);
    vPathY.setAttribute('x2', px);
    vPathY.setAttribute('y2', ty);
    vPathYDot.setAttribute('cx', px);
    vPathYDot.setAttribute('cy', ty);
  }

  function renderWatch() {
    placeWatch(vCatEl, ws.catX, ws.catY);
    vStarEl.hidden = !ws.star;
    if (ws.star) placeWatch(vStarEl, ws.starX, ws.starY);
    vStarEl.classList.toggle('caught', !!ws.caught);

    renderWatchPaths();

    const cl = vStageEl.classList;
    cl.toggle('show-grid', !!ws.grid);
    cl.toggle('show-origin', !!ws.origin);
    cl.toggle('pulse-origin', !!ws.originPulse);
    cl.toggle('origin-big', !!ws.originBig);

    cl.toggle('xr-draw', ws.xRight === 'draw');
    cl.toggle('xr-ready', ws.xRight === 'ready');
    cl.toggle('xl-draw', ws.xLeft === 'draw');
    cl.toggle('xl-ready', ws.xLeft === 'ready');
    cl.toggle('show-lbl-r', !!ws.xLblR);
    cl.toggle('show-lbl-l', !!ws.xLblL);
    cl.toggle('highlight-x', !!ws.hx);
    cl.toggle('hl-xp100', ws.hlX === 100);
    cl.toggle('hl-xn100', ws.hlX === -100);

    cl.toggle('yu-draw', ws.yUp === 'draw');
    cl.toggle('yu-ready', ws.yUp === 'ready');
    cl.toggle('yd-draw', ws.yDown === 'draw');
    cl.toggle('yd-ready', ws.yDown === 'ready');
    cl.toggle('show-lbl-u', !!ws.yLblU);
    cl.toggle('show-lbl-d', !!ws.yLblD);
    cl.toggle('highlight-y', !!ws.hy);
    cl.toggle('hl-yp80', ws.hlY === 80);
    cl.toggle('hl-yn80', ws.hlY === -80);

    cl.toggle('tr-r', !!ws.trailR);
    cl.toggle('tr-l', !!ws.trailL);
    cl.toggle('tr-u', !!ws.trailU);
    cl.toggle('tr-d', !!ws.trailD);

    cl.toggle('show-path-x', !!ws.pathX);
    cl.toggle('show-path-y', !!ws.pathY);

    watchValX.textContent = ws.bx;
    watchValY.textContent = ws.by;
    watchBlockEl.classList.toggle('focus-x', ws.focus === 'x' || ws.focus === 'xy');
    watchBlockEl.classList.toggle('focus-y', ws.focus === 'y' || ws.focus === 'xy');
    watchBlockEl.classList.toggle('focus-origin', ws.focus === 'origin');

    syncRobo(ws.roboAnim || 'wave');
  }

  function updateControls() {
    btnPlay.textContent = playing ? '⏸' : '▶';
    btnPlay.setAttribute('aria-label', playing ? 'Duraklat' : 'Oynat');
    sceneDotEls.forEach((d, i) => {
      const on = i === sceneIdx;
      d.classList.toggle('cur', on);
      d.setAttribute('aria-current', on ? 'step' : 'false');
    });
  }

  function stopTicker() {
    if (tickTimer) {
      clearInterval(tickTimer);
      tickTimer = 0;
    }
  }

  function applyCue(cue) {
    if (cue.reset) Object.assign(ws, XY_BASE_WS);
    Object.keys(cue).forEach((k) => {
      if (k === 'at' || k === 'reset') return;
      ws[k] = cue[k];
    });
  }

  function applyDueCues(sc, elapsed) {
    let changed = false;
    sc.cues.forEach((cue, i) => {
      if (elapsed >= cue.at && !firedCues.has(i)) {
        firedCues.add(i);
        applyCue(cue);
        changed = true;
      }
    });
    if (changed && mode === 'watch') renderWatch();
  }

  function onTick() {
    if (destroyed || mode !== 'watch' || !playing) {
      stopTicker();
      return;
    }
    const sc = XY_SCENES[sceneIdx];
    curElapsed = baseElapsed + (Date.now() - playStartAt);
    narrate();
    applyDueCues(sc, curElapsed);
    if (curElapsed >= sc.duration) {
      if (sceneIdx === XY_SCENES.length - 1) {
        playing = false;
        stopTicker();
        updateControls();
      } else enterScene(sceneIdx + 1, { keepPlay: true });
    }
  }

  function startTicker() {
    stopTicker();
    if (destroyed || mode !== 'watch' || !playing) return;
    playStartAt = Date.now();
    baseElapsed = curElapsed;
    tickTimer = setInterval(onTick, 70);
  }

  function resetStageAnims() {
    vStageEl.classList.remove(
      'xr-draw', 'xl-draw', 'yu-draw', 'yd-draw',
      'tr-r', 'tr-l', 'tr-u', 'tr-d',
      'show-path-x', 'show-path-y'
    );
    void vStageEl.offsetWidth;
  }

  function enterScene(idx, { keepPlay = false, forcePlay = false } = {}) {
    stopTicker();
    sceneIdx = (idx + XY_SCENES.length) % XY_SCENES.length;
    const sc = XY_SCENES[sceneIdx];
    firedCues = new Set();
    curElapsed = 0;
    if (forcePlay) playing = true;
    else if (!keepPlay) playing = false;

    currentLine = '';
    narrate();
    resetStageAnims();
    applyDueCues(sc, 0);
    if (mode === 'watch') {
      renderWatch();
      updateControls();
    }
    if (playing) startTicker();
  }

  function setMode(nextMode) {
    if (nextMode === mode) return;
    mode = nextMode;
    const isWatch = mode === 'watch';
    rootEl.classList.toggle('is-watch', isWatch);
    rootEl.classList.toggle('is-play', !isWatch);
    tabEls.forEach((t) => {
      const on = t.dataset.mode === mode;
      t.classList.toggle('cur', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    modeOnlyEls.forEach((p) => {
      p.hidden = p.dataset.modeOnly !== mode;
    });

    if (!isWatch) {
      silence();
      stopTicker();
      clearTimeout(toastTimer);
      toastTimer = 0;
      toastEl.hidden = true;
      syncRobo('wave');
      renderPlay();
    } else {
      renderWatch();
      speakLine();
      updateControls();
      if (playing) startTicker();
    }
  }

  function moveTo(nx, ny) {
    cx = Math.max(-100, Math.min(100, nx));
    cy = Math.max(-80, Math.min(80, ny));
    if (cx === starX && cy === starY) {
      yildiz++;
      play('ok');
      [starX, starY] = pickStar(cx, cy);
      toastEl.textContent = '⭐ +1';
      toastEl.hidden = false;
      toastEl.classList.remove('pop');
      void toastEl.offsetWidth;
      toastEl.classList.add('pop');
      clearTimeout(toastTimer);
      timers.delete(toastTimer);
      toastTimer = setTimeout(() => {
        timers.delete(toastTimer);
        if (toastEl.isConnected && mode === 'play') toastEl.hidden = true;
      }, 1000);
      timers.add(toastTimer);
    }
    renderPlay();
  }

  host.querySelector('.xylab-tabs').addEventListener('click', (e) => {
    const t = e.target.closest('.xylab-tab');
    if (!t) return;
    setMode(t.dataset.mode);
  });

  btnPlay.addEventListener('click', () => {
    if (playing) {
      playing = false;
      silence();
      stopTicker();
      updateControls();
    } else {
      playing = true;
      speakLine();
      updateControls();
      startTicker();
    }
  });

  host.querySelector('.xyv-dots').addEventListener('click', (e) => {
    const d = e.target.closest('.xyv-dot');
    if (!d) return;
    enterScene(+d.dataset.idx, { forcePlay: true });
  });

  host.querySelector('.xy-stage').addEventListener('click', (e) => {
    if (mode !== 'play') return;
    const d = e.target.closest('.xy-dot');
    if (!d) return;
    moveTo(+d.dataset.x, +d.dataset.y);
  });

  host.querySelector('.xy-pad').addEventListener('click', (e) => {
    if (mode !== 'play') return;
    const b = e.target.closest('.xy-btn');
    if (!b || b.disabled) return;
    if (b.dataset.go) moveTo(0, 0);
    else moveTo(cx + +b.dataset.dx, cy + +b.dataset.dy);
  });

  enterScene(0, { forcePlay: true });

  return function cleanup() {
    destroyed = true;
    silence();
    stopTicker();
    clearTimeout(toastTimer);
    toastTimer = 0;
    timers.forEach((id) => clearTimeout(id));
    timers.clear();
  };
}

export function renderStory(el, s, done) {
  const pics = s.pics ? `<div class="pics">${s.pics.map((p, i) => `<span style="--i:${i}">${p==='🤖'?roboSVG():p}</span>`).join('')}</div>` : '';
  const lab = s.xyLab ? '<div class="xylab-host"></div>' : '';
  el.innerHTML = `<div class="story ${s.anim || 'wave'}${s.xyLab ? ' story-xy' : ''}"><div class="sbot">${roboSVG()}</div><div class="bubble"><h3>${s.title}</h3>${s.text}${lab}${pics}</div></div>`;
  const stop = s.xyLab ? mountXYLab(el.querySelector('.xylab-host'), el.querySelector('.story')) : null;
  done();
  return stop;
}

function shuffle(a) {
  const b = a.slice();
  do {
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
  } while (b.every((x, i) => x.i === i));
  return b;
}

// Karışık kartları doğru sıraya dizme
export function renderOrder(el, s, done) {
  const items = s.items.map(([ic, tx], i) => ({ i, ic, tx }));
  el.innerHTML = `<div class="act order">
  <div class="ahead"><div class="sbot think">${roboSVG()}</div><div><h3>${s.title}</h3>${s.text}</div></div>
  <ol class="slots">${items.map((_, i) => `<li><span class="num">${i + 1}</span><span class="sc">?</span></li>`).join('')}</ol>
  <div class="pool">${shuffle(items).map((it) => `<button type="button" class="card" data-i="${it.i}"><span class="ic">${it.ic}</span>${it.tx}</button>`).join('')}</div>
  <div class="amsg" hidden></div>
</div>`;
  const slots = el.querySelectorAll('.slots li');
  const msg = el.querySelector('.amsg');
  let next = 0;
  el.querySelector('.pool').addEventListener('click', (e) => {
    const c = e.target.closest('.card');
    if (!c) return;
    if (+c.dataset.i === next) {
      const it = items[next];
      slots[next].querySelector('.sc').innerHTML = `<span class="ic">${it.ic}</span>${it.tx}`;
      slots[next].classList.add('fill');
      c.remove();
      next++;
      msg.hidden = true;
      if (next === items.length) {
        play('win');
        confetti(40);
        el.querySelector('.sbot').className = 'sbot dance';
        msg.hidden = false;
        msg.className = 'amsg ok pop';
        msg.innerHTML = s.ok || 'Harika! Adımları doğru sıraya koydun. İşte bu bir <b>algoritma</b>! 🎉';
        done();
      } else play('ok');
    } else {
      play('wrong');
      c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake');
      msg.hidden = false;
      msg.className = 'amsg bad';
      msg.innerHTML = `Hmm, bu adım biraz daha sonra gelmeli. <b>${next + 1}.</b> adımda ne yapmalıyız? 🤔`;
    }
  });
}

// Çoktan seçmeli soru
export function renderQuiz(el, s, done) {
  el.innerHTML = `<div class="act quiz">
  <h3>${s.pic?.includes('class="rb ')?'':`<span class="quiz-bot">${roboSVG()}</span>`}${s.title}</h3>
  ${s.pic ? `<div class="qpic">${s.pic}</div>` : ''}
  <p class="qq">${s.q}</p>
  <div class="opts">${s.opts.map((o, i) => `<button type="button" class="opt" data-i="${i}">${o}</button>`).join('')}</div>
  <div class="amsg" hidden></div>
</div>`;
  const msg = el.querySelector('.amsg');
  el.querySelector('.opts').addEventListener('click', (e) => {
    const b = e.target.closest('.opt');
    if (!b || b.disabled) return;
    msg.hidden = false;
    if (+b.dataset.i === s.a) {
      b.classList.add('right');
      el.querySelectorAll('.opt').forEach((o) => { o.disabled = true; });
      play('ok');
      confetti(25);
      msg.className = 'amsg ok pop';
      msg.innerHTML = `<b>Doğru!</b> ${s.ok || ''}`;
      done();
    } else {
      b.classList.add('wrongopt');
      b.disabled = true;
      play('wrong');
      msg.className = 'amsg bad';
      msg.innerHTML = s.no || 'Bir daha düşün. Robo\'nun yerinde olsan ne yapardın? 🤔';
    }
  });
}
