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
  kol: ['Eldiven', 'Kıskaç', 'Pati', 'Zırh', 'Boks', 'Pençe'],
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
secimler.yanak = ['Allık', 'Çiller', 'Sade'];
secimler.ekran = ['Gece', 'Okyanus', 'Mor', 'Orman', 'Vişne'];
secimler.trim = secimler.kafa;
secimler.yen = ['Orijinal', 'Kısa kol', 'Balon kol', 'Çizgili', 'Deri'];
secimler.yaka = ['Orijinal', 'Atkı', 'Papyon', 'Denizci', 'Fular'];
secimler.kemer = ['Orijinal', 'Tokalı', 'Alet çantası', 'Kuşak'];
export const baslik = {
  trim: 'Kumaş ve süsleme',
  yen: 'Kollar',
  yaka: 'Yaka',
  kemer: 'Bel',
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
      Number.isInteger(raw?.[k]) && arr[raw[k]] ? raw[k] : seed ? v % arr.length : { govde: 1, detay: 2, trim: 7 }[k] || 0;
  }
  if (raw?.yanak === 4) m.yanak = 2;
  return m;
}
export function ciz(raw, frame = '-6 -11 112 124') {
  const m = tasarim(raw),
    trim = renkler[m.trim],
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
    r(31, 84, 10, 14, 4, metal) + p('M41 93H31Q23 93 24 102H42Z', h) + r(29, 95, 9, 2, 1, '#ffffffaa', 0) + r(24, 99, 18, 4, 1, ink, 0),
    r(19, 87, 62, 15, 7, ink) + [28, 43, 57, 72].map((x) => c(x, 94, 5, metal, 0) + c(x, 94, 2, b, 0)).join(''),
    p('M26 94Q33 115 41 94', gold) + p('M30 85H39L43 94H25Z', metal) + r(25, 91, 18, 4, 1, a, 1),
    r(29, 86, 13, 11, 4, h) + r(21, 92, 22, 7, 3, a) + c(26, 101, 3, white) + c(39, 101, 3, white),
    p('M33 87L40 91L28 94L40 97L32 100', 'none', 3) + r(22, 99, 21, 5, 2, a),
  ][m.ayak];
  const hand = [
    // Eldiven
    r(4, 62, 10, 5, 2, metal, 1.5) +
      r(2, 65, 12, 10, 4, a, 1.7) +
      [[2, 71, 6], [6, 71, 8], [10, 71, 7]].map(([x, y, len]) =>
        r(x, y, 4, len, 2, a, 1.35) + r(x + .6, y + 2.2, 2.8, 1.3, .6, ink, 0)).join('') +
      p('M13 67Q17 67 17 72Q17 76 14 75L11 72Q10 69 13 67Z', a, 1.6) +
      r(4, 67, 6, 2, 1, '#ffffff99', 0),
    // Kıskaç
    r(5, 62, 8, 7, 2, a, 1.7) +
      p('M8 65L2 69L1 75L6 79L5 73L9 70L13 73L12 79L17 75L16 69L10 65Z', metal, 1.7) +
      c(9, 68, 4, h, 1.6) + c(9, 68, 1.6, ink, 0) +
      c(3.7, 72, 1, white, 0) + c(14.3, 72, 1, white, 0),
    // Pati
    r(4, 62, 10, 5, 2, a, 1.6) +
      r(2, 65, 14, 11, 5, h, 1.8) +
      p('M5 68Q9 65 13 68Q15 70 12 71Q9 74 6 71Q3 70 5 68Z', a, .9) +
      [[4, 75], [9, 77], [14, 75]].map(([x, y]) =>
        c(x, y, 3, h, 1.4) + c(x, y, 1.55, a, 0)).join(''),
    // Zırh
    r(4, 62, 10, 8, 2, metal, 1.6) +
      r(2, 67, 13, 11, 3, ink, 1) +
      [2, 6, 10].map(x => r(x, 72, 4, 6, 1.4, metal, 1.2) + r(x + .5, 73, 3, 2, .5, white, 0)).join('') +
      p('M12 67L17 69V75L14 76L11 72Z', a, 1.6) +
      p('M1 67L5 64H12L14 69L10 73H4L1 71Z', h, 1.6) +
      p('M3 68L6 66H11L9 68Z', white, 0) +
      r(5, 69.5, 5, 1.5, .6, ink, 0),
    // Boks
    r(3, 62, 12, 6, 2, a, 1.7) + r(5, 63.5, 8, 2.5, 1, white, 0) +
      p('M4 67C1 68 0 77 5 79Q16 81 16 74Q16 68 12 67Z', a, 1.9) +
      p('M11 69Q15 65 17 70Q18 75 14 75Q11 74 11 71Z', a, 1.6) +
      p('M3 75Q3 69 8 69Q5 71 5 75Z', '#ffffffaa', 0),
    // Pençe
    r(4, 62, 10, 7, 2, metal, 1.6) +
      [0, 5, 10].map(x => g(
        p('M1 70L5 69L6 75L3 80L3 75Z', white, 1.3) + c(3, 70, 2, a, 1.3),
        'translate(' + x + ' 0)')).join('') +
      p('M1 69L4 64H13L17 69L14 72L9 70L4 72Z', h, 1.6) +
      r(5, 66, 7, 2, 1, ink, 0),
  ][m.kol];

  const sleeve = [
    p('M32 58L21 56L14 62L15 69L27 71Z', h) + r(18, 65, 7, 2, 1, ink, 0),
    p('M31 56Q16 50 10 67L23 73L31 67Z', b) + p('M12 64L24 69L23 73L10 67Z', trim, 1),
    c(21, 63, 11, b) + p('M17 55Q10 61 16 68Q14 60 21 55Z', white, 0) +
      g(r(12, 68, 15, 5, 2, trim, 1), 'rotate(24 19 70)'),
    p('M32 56Q17 52 9 71L22 77L30 66Z', trim) +
      p('M16 60L27 65L24 68L14 63ZM12 66L23 71L21 74L10 69Z', b, 0),
    p('M31 55L18 56L10 67L23 74L31 66Z', ink) + p('M15 64L20 58H29L23 68Z', trim, 0) + c(20, 61, 1.5, gold, 0),
  ][m.yen];
  const arm = p('M28 61L13 68L9 81L18 84L32 70Z', metal) +
    c(16, 73, 6, ink) + c(16, 73, 3, '#bed2e6', 0) + sleeve +
    p('M10 74L20 77L16 86L5 82Z', b) + g(hand, 'translate(0 16)');
  const joints = r(30, 84, 13, 14, 4, metal) + c(36.5, 94, 6, ink) + c(36.5, 94, 3, '#bcd1ea', 0);
  const neck = r(39, 44, 22, 16, 4, metal) + r(40, 51, 20, 3, 1, ink, 0);
  const arms =
    '<g class="arm arm-l">' + arm + '</g><g class="arm arm-r">' + g(arm, 'translate(100 0) scale(-1 1)') + '</g>';
  const body =
    r(26, 55, 48, 36, 10, b, 2.6) + p('M29 79Q47 87 71 79V84Q70 90 62 90H37Q30 90 29 84Z', '#12275030', 0);
  // Küçük önizlemelerde yalnızca seçilen giysinin katmanlarını çiz.
  const stitch = (d) => `<path d="${d}" fill="none" stroke="${ink}" stroke-opacity=".65" stroke-width=".9" stroke-dasharray="1.6 2"/>`;
  // Özel parça, giysinin aynı bölgedeki hazır parçasının yerini alır.
  const neckline = svg => m.yaka ? '' : svg;
  const waistband = svg => m.kemer ? '' : svg;
  const shoulder = svg => m.yen ? '' : svg;
  // Göğüs detaylarını yaka ile kemer arasında kalan alana sığdır.
  const fitChest = (top, bottom, svg) => {
    const y = m.yaka ? Math.max(top, 67) : top;
    const end = m.kemer ? Math.min(bottom, 78) : bottom;
    if (y === top && end === bottom) return svg;
    const start = m.kemer && top >= 70 ? Math.max(m.yaka ? 67 : 68, y - 3) : y;
    return g(svg, `translate(0 ${start}) scale(1 ${(end - start) / (bottom - top)}) translate(0 ${-top})`);
  };
  const suit = [
    // Pilot ceketi, kürklü yaka, fermuar ve kapaklı cepler.
    () => waistband(r(28, 84, 44, 7, 3, trim, 1.6)) +
      r(48, 59, 4, 31, 1, metal, 1.3) +
      pair(neckline(p('M36 54L50 63L44 70L28 60L31 55Z', white, 1.6)) +
        fitChest(71, 84, p('M30 71H44V81L37 84L30 81Z', a, 1.4) +
        p('M30 71H44V74L37 77L30 74Z', trim, 1.3) +
        c(37, 75, 1.2, gold, .7)) + waistband(stitch('M31 87H46'))) +
      r(48, 66, 4, 6, 1, gold, 1),
    // Kapüşonlu sweatshirt, kordonlar ve kanguru cep.
    () => (m.yaka ? pair(p('M37 53Q24 49 24 61Q25 67 34 68L37 63Z', a, 1.6)) : '') +
      neckline(p('M24 60Q24 49 37 53L50 60L63 53Q76 49 76 60Q74 69 50 68Q26 69 24 60Z', a) +
      p('M31 57Q50 63 69 57Q50 73 31 57Z', trim, 1.4)) +
      waistband(r(28, 86, 44, 5, 2, trim, 1.5)) +
      (m.kemer ? r(36, 70, 28, 5, 2, trim, 1.3) + r(39, 71, 3, 4, 1, white, .8) : p('M39 74H61Q62 80 68 81V86H32V81Q38 80 39 74Z', b, 1.6) +
      stitch('M35 83L41 76H59L65 83')) +
      neckline(waistband(pair(r(41, 64, 2.7, 12, 1.3, white, 1) + r(40.5, 74, 3.7, 4, 1, trim, 1)))),
    // Bale elbisesi, çapraz korsaj ve çift katlı tütü.
    () => pair(p('M32 56H39L50 70L61 73L59 77L36 69Z', trim, 1.2)) +
      p('M29 77L17 91Q25 98 33 93Q41 99 50 94Q59 99 67 93Q75 98 83 91L71 77Z', trim) +
      p('M30 76L20 86Q28 92 35 87Q42 92 50 88Q58 92 65 87Q72 92 80 86L70 76Z', b, 1.5) +
      pair(p('M36 77L29 88L35 86L40 77ZM44 78L40 89L45 88L47 78Z', '#ffffff77', 0)) +
      waistband(r(26, 73, 48, 5, 2, a, 1.5) +
      pair(p('M50 76Q37 66 39 77Q38 85 50 76Z', a, 1.3)) + c(50, 76, 3, gold, 1.2)),
    // Basınç giysisi, omuz koruması, hava hortumları ve göğüs ünitesi.
    () => pair(shoulder(p('M24 68Q21 55 35 55L40 62L33 70Z', white, 1.6)) +
        waistband(p('M46 78Q28 94 29 70', 'none', 6) +
        p('M46 78Q28 94 29 70', 'none', 3).replace('stroke-width', 'stroke="' + trim + '" stroke-width') +
        r(25, 66, 8, 6, 2, a, 1.5))) +
      neckline(r(33, 54, 34, 9, 4, metal) + r(35, 56, 30, 3, 1, white, 0)) +
      fitChest(65, 83, r(36, 65, 28, 18, 4, white, 1.8) + r(39, 68, 12, 12, 3, trim, 1.4) +
      c(45, 74, 4, ink, 0) + p('M45 74L48 71L46 75Z', white, 0) +
      [70,74,78].map(y => r(54, y, 7, 2, 1, ink, 0)).join('')),
    // Kruvaze kaptan ceketi, apoletler ve kravat.
    () => (m.yaka ? pair(p('M30 56L44 71L32 66L35 63L28 61Z', trim, 1.4)) : '') +
      neckline(p('M34 56H66L50 79Z', white, 1.5) + p('M47 58H53L52 63L55 70L50 76L45 70L48 63Z', a, 1.3)) +
      pair(neckline(p('M35 55L50 77L34 68L38 65L30 62Z', trim, 1.6)) +
        shoulder(r(24, 56, 11, 6, 2, ink, 1) + r(26, 57, 3, 4, .5, gold, 0) + r(30, 57, 2, 4, .5, gold, 0)) +
        c(39, 75, 2.3, gold, 1.2) + waistband(c(39, 83, 2.3, gold, 1.2))) +
      waistband(stitch('M50 78L46 81V90')),
    // Spor forması, V yaka ve çift şeritli kısa kollar.
    () => pair(shoulder(p('M36 55L26 56L18 66L29 73L33 67L32 86H38L40 61Z', trim, 1.6) +
        p('M21 63L31 69L29 72L19 66Z', a, 1) + stitch('M30 58L36 66V85'))) +
      neckline(p('M35 56L50 62L65 56L62 61L50 67L38 61Z', a, 1.5)) +
      fitChest(70, 86, p('M41 70H58V74L50 86H44L52 74H41Z', white, 1.5)) + waistband(stitch('M31 88H69')),
    // Sihirbaz cübbesi, yüksek yaka ve kuşak.
    () => pair(p('M32 56L46 63L48 83L42 94L22 96L29 76Z', b) +
        p('M48 73L39 94L44 93L52 76Z', trim, 1.3) +
        neckline(p('M25 51L40 57L50 73L32 65Z', a, 1.7) +
        p('M30 56L39 60L45 68Z', '#ffffff70', 0))) +
      waistband(r(26, 76, 48, 7, 2, trim, 1.6) + p('M54 81L64 94L65 88L72 89L60 80Z', a, 1.5) +
      p('M46 79Q50 74 57 79L54 84H48Z', gold, 1.2)),
    // Bahçıvan tulumu, tokalı askılar ve alet cebi.
    () => pair(r(32, 55, 7, 17, 2, trim, 1.4)) +
      p('M32 65H68V74L74 78V86Q72 92 64 92H36Q28 92 26 86V78L32 74Z', a) +
      pair(r(32, 62, 7, 9, 2, trim, 1.4) + c(35.5, 67.5, 1.7, gold, .9)) +
      p('M49 79Q47 66 40 69Q39 76 49 79Q48 69 57 68Q59 76 49 79Z', '#7dcc66', 1.3) +
      waistband(p('M39 76H61V86L50 89L39 86Z', trim, 1.5) + stitch('M41 78V84L50 87L59 84V78')),
    // Kahraman zırhı, eklemli omuz plakaları ve kemer.
    () => pair(shoulder(p('M37 57Q25 47 17 62L22 70L34 67Z', a) +
        p('M20 62L30 56L25 61Z', white, 0)) +
        fitChest(65, 82, p('M28 65L50 72V82L31 76Z', trim, 1.5) +
        p('M29 66L47 72L34 70Z', '#ffffff88', 0)) +
        waistband(p('M31 76L50 82L35 84Z', b, 1.3))) +
      neckline(p('M35 55L50 61L65 55L60 64L50 68L40 64Z', a, 1.6)) +
      waistband(r(27, 83, 46, 7, 2, ink, 1) + pair(r(32, 84, 9, 5, 1, gold, .8)) + r(44, 82, 12, 8, 2, trim, 1.5)),
    // Şef ceketi, boyun bağı, asimetrik kapama ve çift sıra düğme.
    () => p('M30 60H63V90H36Q26 90 26 80V67Z', b, 1.4) +
      pair((m.kemer ? [69, 75] : [70, 77, 84]).map(y => c(37, y, 2, trim, 1.1)).join('')) +
      neckline(p('M29 55L50 62L71 55L66 64L50 68L34 64Z', white, 1.6) +
      p('M34 57L50 63L66 57L63 63L52 67L59 74L54 75L50 71L46 77L41 75L48 67L37 63Z', a, 1.3) +
      r(47, 63, 6, 6, 1.5, trim, 1.2)) + waistband(stitch('M30 87H69')),
  ][m.kiyafet]();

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
    face + hat, 'translate(7 -2) scale(.86)');
  const collar = [
    '',
    p('M56 57L64 67L70 63L64 56Z', trim) + r(30, 53, 40, 9, 4, trim) + p('M34 57Q50 61 66 57', 'none', 1),
    pair(p('M50 59Q32 46 36 65Q41 67 50 61Z', trim)) + r(46, 56, 8, 8, 3, a, 1),
    p('M30 54H70L50 66Z', trim) + p('M35 55L50 63L65 55L50 60Z', white, 0),
    p('M31 54Q50 57 69 54L49 65Z', trim) + p('M41 60L50 64L61 59L50 62Z', a, 0),
  ][m.yaka];
  const belt = [
    '',
    r(25, 80, 50, 7, 2, ink) + r(43, 79, 14, 9, 2, gold, 1) + r(46, 81, 8, 5, 1, trim, 0),
    r(25, 80, 50, 6, 2, ink) + pair(r(25, 78, 14, 13, 3, trim) + r(25, 78, 14, 6, 2, b, 1) + c(32, 84, 1.5, gold, 0)),
    p('M26 78Q52 84 74 78V86Q52 91 26 86Z', trim) + p('M60 82L67 92L72 90L65 81Z', a) + c(62, 82, 4, trim, 1),
  ][m.kemer];
  const fittedBelt = m.kiyafet === 2 ? g(belt, 'translate(0 19) scale(1 .68)') : belt;
  const chassis = body + suit + collar + fittedBelt;
  // Palet tek parça olduğu için iki bacak birlikte hareket eder.
  const foot = g(legs, 'translate(0 4)');
  const leg = (m.ayak === 1 ? '' : foot) + joints;
  const lower = m.ayak === 1 ? foot + pair(leg) :
    `<g class="step-l">${leg}</g><g class="step-r">${g(leg, 'translate(100 0) scale(-1 1)')}</g>`;
  return `<svg class="robo" viewBox="${frame}" fill="none" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${back}${lower}<g class="torso">${arms}${neck}${chassis}<g class="helmet">${head}</g></g></svg>`;
}
