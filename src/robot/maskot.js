// Parçaların tamamı aynı eklem noktalarını kullanır. Yön ve kol hareketi ders motorunda kalır.
export const renkler = [
  '#68ccff',
  '#ffad43',
  '#ff7098',
  '#4edbc0',
  '#b39aff',
  '#ffda54',
  '#ff785e',
  '#5676ef',
  '#9bdd59',
  '#f0f5ff',
  '#586480',
  '#31acbd',
];
export const pikselRenkleri = ['#162947', '#72faff', '#ffda54', '#ff7098', '#ffffff'];
export const secimler = {
  tip: ['Yuvarlak', 'Köşeli', 'Kapsül', 'Kedi', 'Tavşan', 'Ejderha', 'Ayıcık', 'Uzaylı'],
  kiyafet: [
    'Pilot',
    'Kapüşonlu',
    'Balerin',
    'Astronot',
    'Kaptan',
    'Forma',
    'Sihirbaz',
    'Bahçıvan',
    'Kahraman',
    'Şef',
  ],
  aksesuar: ['Anten', 'Yıldız', 'Gözlük', 'Taç', 'Fiyonk', 'Kulaklık', 'Şapka', 'Çiçek', 'Vizör', 'Bere'],
  goz: ['Parlak', 'Neşeli', 'Kalp', 'Kararlı', 'Yıldız', 'Kocaman'],
  kol: ['Eldiven', 'Kıskaç', 'Pati', 'Zırh'],
  ayak: ['Bot', 'Palet', 'Roket', 'Paten', 'Yay'],
  sirt: ['Sade', 'Kelebek', 'Jet çanta', 'Ejder kanadı', 'Pelerin'],
  kafa: [
    'Mavi',
    'Turuncu',
    'Pembe',
    'Nane',
    'Lila',
    'Sarı',
    'Mercan',
    'Lacivert',
    'Yeşil',
    'Beyaz',
    'Füme',
    'Turkuaz',
  ],
};
secimler.govde = secimler.detay = secimler.kafa;
secimler.agiz = ['Gülümse', 'Şaşkın', 'Kedi', 'Ses dalgası', 'Sakin'];
secimler.yanak = ['Allık', 'Çiller', 'Şimşek', 'LED', 'Sade'];
secimler.ekran = ['Gece', 'Okyanus', 'Mor', 'Orman', 'Vişne'];
export const baslik = {
  agiz: 'Ağız',
  yanak: 'Yanaklar',
  ekran: 'Yüz ekranı',
  tip: 'Model',
  kiyafet: 'Kıyafet',
  aksesuar: 'Başlık',
  goz: 'Gözler',
  kol: 'Eller',
  ayak: 'Ayaklar',
  sirt: 'Sırt',
  kafa: 'Kasa',
  govde: 'Giysi',
  detay: 'Detay',
};
export function tasarim(raw = {}, seed = '') {
  const m = { ad: typeof raw?.ad === 'string' ? raw.ad.slice(0, 20) : 'Robo' };
  let v = 2166136261;
  for (const c of seed) v = Math.imul(v ^ c.codePointAt(0), 16777619) >>> 0;
  for (const [k, arr] of Object.entries(secimler)) {
    v = (Math.imul(v, 1664525) + 1013904223) >>> 0;
    m[k] =
      Number.isInteger(raw?.[k]) && arr[raw[k]] ? raw[k] : seed ? v % arr.length : { govde: 1, detay: 2 }[k] || 0;
  }
  m.rozet = typeof raw?.rozet === 'string' && /^[0-4]{25}$/.test(raw.rozet) ? raw.rozet : '0'.repeat(25);
  return m;
}
export function ciz(raw) {
  const m = tasarim(raw),
    h = renkler[m.kafa],
    b = renkler[m.govde],
    a = renkler[m.detay],
    ink = '#162947',
    white = '#f7fcff',
    gold = '#ffdc57',
    metal = '#829bbb';
  const p = (d, f, sw = 2) => `<path d="${d}" fill="${f}" stroke-width="${sw}"/>`;
  const r = (x, y, w, t, z, f, sw = 2) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${t}" rx="${z}" fill="${f}" stroke-width="${sw}"/>`;
  const c = (x, y, z, f, sw = 2) => `<circle cx="${x}" cy="${y}" r="${z}" fill="${f}" stroke-width="${sw}"/>`;
  const g = (s, t) => `<g transform="${t}">${s}</g>`,
    pair = (s) => s + g(s, 'translate(100 0) scale(-1 1)');
  const star = (x, y, z, f = gold) =>
    g(p('M0 -10 3 -3 10 -3 5 2 6 9 0 6 -6 9 -5 2 -10 -3 -3 -3Z', f, 1.6), `translate(${x} ${y}) scale(${z})`);
  const heart = (x, y, z, f) =>
    g(p('M0 8 C-19 -3 -6 -13 0 -6 C6 -13 19 -3 0 8Z', f, 0), `translate(${x} ${y}) scale(${z})`);
  const shine = (x, y) => c(x, y, 2, white, 0);
  const back = [
    '',
    pair(
      p('M34 73Q-5 23 0 56Q0 69 13 70Q-3 92 17 90Q34 87 34 73Z', a) +
        p('M25 68Q2 44 7 59Q10 65 25 68', white, 0) +
        c(14, 80, 4, h, 0),
    ),
    pair(r(13, 48, 15, 40, 6, metal) + r(13, 55, 15, 18, 3, a) + p('M15 88Q14 96 20 102Q27 96 26 88Z', gold)),
    pair(p('M34 74Q14 36 -2 49L4 65L0 81Q14 75 21 89Z', a) + p('M4 53L24 71L5 75', b, 1.5)),
    p('M29 56Q24 81 9 98L32 95L50 101L68 95L91 98Q76 81 71 56Z', a),
  ][m.sirt];
  const legs = [
    pair(r(31, 84, 10, 14, 4, metal) + p('M41 93H31Q23 93 24 102H42Z', h) + r(29, 95, 9, 2, 1, '#ffffffaa', 0) + r(24, 99, 18, 4, 1, ink, 0)),
    r(19, 87, 62, 15, 7, ink) + [28, 43, 57, 72].map((x) => c(x, 94, 5, metal, 0) + c(x, 94, 2, b, 0)).join(''),
    pair(p('M26 94Q33 115 41 94', gold) + p('M30 85H39L43 94H25Z', metal) + r(25, 91, 18, 4, 1, a, 1)),
    pair(r(29, 86, 13, 11, 4, h) + r(21, 92, 22, 7, 3, a) + c(26, 101, 3, white) + c(39, 101, 3, white)),
    pair(p('M33 87L40 91L28 94L40 97L32 100', 'none', 3) + r(22, 99, 21, 5, 2, a)),
  ][m.ayak];
  const hand = [
    r(2, 65, 14, 13, 5, a) + r(4, 68, 10, 3, 1, '#ffffff88', 0) + p('M7 75V78M11 75V78', 'none', 1.4),
    p('M13 65Q0 62 2 74L7 69L10 74L6 79Q19 78 13 65Z', metal),
    c(9, 71, 7, h) + c(4, 66, 3, h) + c(10, 64, 3, h) + c(15, 66, 3, h) + c(9, 72, 3, a, 0),
    p('M1 66L11 62L17 69L12 78L3 76Z', h) + star(9, 70, 0.44),
  ][m.kol];
  const arm =
    r(13, 63, 10, 23, 4, metal) +
    p('M32 58L20 55L12 61L12 70L27 71Z', h) +
    p('M15 62L21 58L29 60L21 60Z', white, 0) +
    r(15, 65, 8, 2, 1, ink, 0) +
    c(16, 82, 6, ink) + c(16, 82, 3, '#bed2e6', 0) +
    r(8, 94, 9, 11, 3, metal) +
    p('M10 85L22 88L19 101L5 98L6 90Z', b) +
    p('M8 95L19 97L18 100L7 97Z', '#14284955', 0) +
    r(10, 89, 7, 3, 1, ink, 0) + r(11, 90, 5, 1, .5, '#73faff', 0) +
    g(hand, 'translate(3 36)');
  const waist =
    r(33, 86, 34, 18, 5, ink) +
    [92, 96].map(y => r(36, y, 28, 2, 1, metal, 0)).join('') +
    p('M29 100H71V106L61 111H39L29 106Z', h) +
    r(43, 101, 14, 6, 2, ink, 1) + r(46, 103, 8, 2, 1, '#73faff', 0);
  const joints = pair(
    r(31, 104, 12, 36, 4, metal) +
    r(34, 108, 3, 27, 1, '#dceafa', 0) +
    p('M29 107L45 109L43 118H31Z', b) +
    r(29, 125, 15, 15, 4, h) +
    p('M31 128H34V137H31Z', '#ffffff88', 0) +
    r(37, 130, 5, 2, 1, ink, 0) + r(37, 134, 5, 2, 1, ink, 0) +
    c(37, 122, 7, ink) + c(37, 122, 4.7, metal, 0) + c(37, 122, 2.5, a, 1)
  );
  const neck = r(39, 44, 22, 16, 4, metal) + r(40, 51, 20, 3, 1, ink, 0);
  const badge = /[1-4]/.test(m.rozet)
    ? r(39, 62, 22, 22, 4, ink, 1) + [...m.rozet].map((v, i) =>
        v === '0' ? '' : r(41 + i % 5 * 3.6, 64 + Math.floor(i / 5) * 3.6, 3.6, 3.6, .45, pikselRenkleri[v], 0)).join('')
    : '';
  const arms =
    '<g class="arm arm-l">' + arm + '</g><g class="arm arm-r">' + g(arm, 'translate(100 0) scale(-1 1)') + '</g>';
  const body =
    r(26, 55, 48, 36, 10, b, 2.6) + p('M29 79Q47 87 71 79V84Q70 90 62 90H37Q30 90 29 84Z', '#12275030', 0);
  const suit = [
    pair(p('M32 59H39V86H32Z', white) + r(32, 71, 7, 6, 1, metal, 1)) +
      r(42, 66, 16, 14, 4, ink) +
      heart(50, 73, 0.6, a),
    p('M25 61Q27 74 50 65Q73 74 75 61Z', a) +
      pair(p('M43 67V75', 'none') + c(43, 75, 1.6, white, 0)) +
      p('M37 85L41 78H59L63 85Z', b, 1.5),
    p('M29 76L17 90Q21 96 30 92Q35 98 43 93Q50 99 57 93Q65 98 70 92Q79 96 83 90L71 76Z', a) +
      pair(p('M39 79L32 89L39 88', white, 0)) +
      r(27, 73, 46, 5, 2, gold, 1) +
      heart(50, 68, 0.75, white),
    pair(r(27, 61, 6, 19, 2, white, 1)) +
      r(35, 64, 30, 19, 4, white) +
      r(38, 67, 24, 6, 2, ink, 0) +
      [42, 50, 58].map((x, i) => c(x, 78, 2, [a, h, gold][i], 0)).join(''),
    p('M27 59L50 78L73 59Z', white) + p('M32 61L50 73L68 61Z', ink, 0) + p('M50 69L42 83L50 80L58 83Z', a),
    pair(p('M29 61L35 61L35 87L29 84Z', a, 0)) + p('M43 68L49 65H55V84H48V72L43 74Z', white, 1),
    p('M28 61L50 73L72 61L79 94L52 88L21 94Z', b) +
      p('M27 61L50 70L73 61L54 81L50 72L46 81Z', a) +
      star(50, 71, 0.69),
    pair(r(33, 58, 7, 18, 2, a, 1)) +
      r(30, 69, 40, 21, 4, a) +
      pair(c(36, 73, 2, gold, 1)) +
      r(42, 74, 16, 11, 3, b, 1) +
      p('M50 82Q37 71 50 78Q60 68 50 82', white, 0),
    p('M34 63H66L62 79L50 87L38 79Z', a) + p('M50 65L42 76H49L47 84L59 71H52L56 65Z', gold, 1),
    p('M26 61L50 76L74 61L61 59H39Z', a) +
      pair(c(40, 76, 2, ink, 0) + c(40, 83, 2, ink, 0)) +
      p('M50 72L45 80L50 84L55 80Z', a),
  ][m.kiyafet];
  const ears = [
    '',
    '',
    '',
    pair(p('M16 37L14 5Q18 1 41 22Z', h, 2.6) + p('M20 24L20 12L30 21Z', a, 0)),
    pair(p('M23 25Q2 -8 21 -8Q31 -9 38 23Z', h, 2.7) + p('M27 21Q12 -5 21 -3Q25 -2 32 21Z', a, 0)),
    pair(p('M25 28Q7 20 12 1Q18 13 37 18Z', gold) + p('M22 30L5 22L11 38L5 48L24 50Z', a)),
    pair(c(24, 20, 14, h, 2.6) + c(24, 20, 8, a, 0)),
    pair(p('M33 23L18 7', ink, 3) + c(17, 6, 6, a) + shine(15, 4)),
  ][m.tip];
  const shell = [
    r(15, 17, 70, 45, 16, h, 2.8),
    p('M13 26L23 16H77L87 26V53L78 62H22L13 53Z', h, 3),
    r(10, 19, 80, 42, 21, h, 2.8),
    p('M15 35Q15 14 50 17Q85 14 85 35L88 47Q86 63 50 63Q14 63 12 47Z', h, 2.8),
    r(18, 14, 64, 49, 21, h, 2.8),
    p('M13 30L29 14L50 19L71 14L87 30L82 54L62 64H38L18 54Z', h, 3),
    r(14, 16, 72, 47, 22, h, 2.8),
    p('M10 35C10 5 90 5 90 35Q84 64 50 63Q16 64 10 35Z', h, 3),
  ][m.tip];
  const eye = [
    c(38, 39, 7, white, 0),
    p('M31 41Q38 29 45 41', 'none', 3.5).replace('stroke-width', 'stroke="#fff" stroke-width'),
    heart(38, 39, 0.85, '#ff86ab'),
    p('M30 33L46 38Q42 49 33 44Z', white, 0),
    star(38, 39, 0.92),
    c(38, 39, 8, white, 0),
  ][m.goz];
  const eyes = pair(
    '<g class="eye">' +
      eye +
      '<g class="pup">' +
      ([0, 3, 5].includes(m.goz) ? c(38, 40, m.goz === 5 ? 5 : 3.8, ink, 0) + c(37, 38, 1.5, white, 0) : '') +
      '</g></g>',
  );
  const screen = [ink, '#084b68', '#472875', '#075347', '#70254b'][m.ekran];
  const cheeks = [
    r(27, 47, 7, 3, 1.5, '#ff8ba5', 0),
    c(28, 45, 1, gold, 0) + c(31, 49, 1, gold, 0) + c(34, 47, 1, gold, 0),
    p('M31 45H36L32 48H35L28 53L30 49H27Z', gold, 0),
    [27,30,33].map(x => r(x, 47, 2, 4, 1, '#73faff', 0)).join(''),
    '',
  ][m.yanak];
  const mouth = ['M43 48Q50 55 57 48','M47 50a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',
    'M43 49Q46 54 50 49Q54 54 57 49','M42 50H46L48 47L51 53L54 50H58','M45 50H55'][m.agiz];
  const face =
    r(23, 25, 54, 31, 12, screen, 1) +
    p('M27 33Q29 27 38 27H68Q39 29 27 40Z', '#ffffff26', 0) +
    eyes +
    pair(cheeks) +
    '<path class="mouth smile" fill="none" stroke="#80f4ff" stroke-width="2.6" d="' + mouth + '"/><path class="mouth frown" fill="none" stroke="#80f4ff" display="none" d="M43 52Q50 45 57 52"/>';
  const flower =
    [0, 72, 144, 216, 288].map((d) => g(c(0, -6, 4.8, a, 1), 'rotate(' + d + ')')).join('') + c(0, 0, 4, gold, 1);
  const hat = [
    p('M50 16V6', 'none', 3) + c(50, 5, 5, a) + shine(48, 3),
    star(50, 10, 1.2),
    pair(r(26, 29, 23, 20, 8, 'none', 3).replace('stroke-width', 'stroke="' + gold + '" stroke-width')),
    p('M32 20L28 1L41 11L50 -4L59 11L72 1L68 20Z', gold) + c(50, 12, 3, a, 1),
    p('M65 17Q43 -4 48 19Q48 32 65 21Q90 34 83 10Q81 5 65 17Z', a) + c(65, 19, 5, b),
    p('M14 37C14 -3 86 -3 86 37', 'none', 5) + pair(r(7, 30, 13, 22, 6, a) + r(10, 35, 5, 11, 2, white, 0)),
    p('M20 23Q25 -2 55 3Q73 4 80 23Z', b) + r(18, 18, 74, 7, 3, a) + star(49, 12, 0.6),
    g(flower, 'translate(74 21)'),
    p('M20 30L80 30L75 44L56 46L50 40L44 46L25 44Z', '#4273bfc9') + p('M30 41L39 32H45L36 41Z', white, 0),
    c(50, 0, 7, a) + p('M22 22Q25 2 50 3Q75 2 78 22Z', b) + r(16, 16, 68, 9, 4, a) + r(43, 17, 14, 7, 2, white, 1),
  ][m.aksesuar];
  const head = g(ears + shell +
    pair(p('M17 42Q18 59 34 59H50V62H32Q17 61 17 47Z', '#13294b33', 0)) +
    p('M28 22Q48 18 72 22L66 23H32Z', '#ffffff90', 0) +
    pair(r(18, 35, 4, 11, 2, metal, 1) + c(22, 53, 1.4, ink, 0)) +
    face + hat, 'translate(15 6) scale(.7)');
  const chassis = body + suit + pair(c(31, 61, 1.6, metal, 1)) + badge;
  return `<svg class="robo" viewBox="-6 -2 112 160" fill="none" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${back}${g(legs, 'translate(0 49)')}${joints}${waist}${arms}${neck}${chassis}${head}</svg>`;
}
