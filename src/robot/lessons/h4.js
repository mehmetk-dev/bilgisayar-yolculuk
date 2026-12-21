// 4. hafta: Scratch dünyasına giriş — sahne, kukla, hareket, koordinat, olaylar, görünüm
// scratch adımlarında sol (örnek çözüm) ve play (testte basılacak tuşlar/tıklamalar) otomatik testler içindir
import { addPractice, sp, bdPic, blk, near } from './sh.js';

// Bir kuklanın tuş betiklerinin hangi tuşlara bağlı olduğu (aynı tuşa yazılan betikler bir sayılır)
const keyHats = (a, n) => new Set(a.w.sprite(n).scripts.filter((s) => s[0]?.op === 'key' && s.length > 1).map((s) => s[0].args.key));

// Kedi tam bir tur (360°) döndü mü? (turnR 4×90 ya da 10×36)
const fullTurn = (a) => { const d = a.sp('Kedi').dir; const m = a.mem; if (m.p == null) m.p = 90; m.net = (m.net || 0) + (((d - m.p + 540) % 360) - 180); m.p = d; return Math.abs(m.net) >= 355 || (a.sp('Kedi').turned >= 360 && !a.uses('turnL')); };

export const b13 = {
  icon: '🐱', color: '#4c97ff', title: 'Scratch Dünyasına Merhaba', concept: 'Sahne ve kukla',
  desc: 'Sahne, kukla ve renkli bloklar! İlk Scratch programını yaz, kediyi yürüt ve konuştur.',
  learned: ['Karakterlere kukla, arkadaki resme dekor, hepsinin oynadığı yere sahne denir.', 'Bloklar renklerine göre gruplara ayrılır (mavi hareket, mor görünüm…).', 'Program 🏁 bayrağa basınca başlar ve bloklar yukarıdan aşağıya çalışır.'],
  teacher: '<b>Not:</b> ⭐ ile başlayan adımlar isteğe bağlıdır, atlanabilir. <b>İnsan Scratch:</b> Tahtaya büyük bir 🏁 çizin. Bir öğrenci “kukla” olsun. Diğerleri kâğıtlara blok yazsın (“10 adım git”, “Merhaba de”). Kâğıtları sıraya dizip bayrağa dokunun; kukla blokları sırayla uygulasın. Bu bölümden sonra isteyen öğrenciler scratch.mit.edu adresinde aynı blokları görebilir.',
  steps: [
    { type: 'story', anim: 'wave', title: 'Scratch dünyasına hoş geldin! 🐱',
      text: '<p>Şimdiye kadar Robo\'yu oklarla yönettin. Şimdi <b>Scratch</b> gibi çalışan bir dünyaya geçiyoruz: kendi oyunlarını, animasyonlarını ve hikâyelerini yapabileceksin!</p><p>Scratch\'te karakterlere <b>kukla</b>, arkalarındaki resme <b>dekor</b>, hepsinin oynadığı yere <b>sahne</b> denir.</p><p><a class="btn" href="robo-scratch-4-hafta.html" target="_blank" rel="noopener">📽️ 4. hafta sunumunu aç</a></p>',
      pics: ['🐱', '🎭', '🎨', '🎮'] },
    { type: 'story', anim: 'think', title: 'Ekranı tanıyalım',
      text: `<p>Solda <b>bloklar</b> var; mesela ${blk('motion', 'Hareket')} mavi, ${blk('looks', 'Görünüm')} mor. Bloğa tıkla, <b>kod alanına</b> eklensin. Sağda <b>sahne</b> var: 🏁 başlatır, ⏹ durdurur.</p><p>İlk kodumuzu sarı bir <b>olay bloğuyla</b> başlatalım: ${blk('events', '🏁 tıklandığında', 1)}</p>` },
    { type: 'quiz', title: 'Hatırlayalım',
      q: 'Scratch\'te sahnede hareket eden karakterlere ne denir?',
      opts: ['Kukla', 'Dekor', 'Blok'], a: 0,
      ok: 'Kukla! Kedi, robot, balık… Hepsi birer kukla. Arkadaki resim ise dekor.' },
    { type: 'scratch', title: 'İlk kodun: Kedi yıldıza koşsun!', edit: 'Kedi',
      text: `<p>1) Soldan ${blk('events', '🏁 tıklandığında', 1)} bloğuna tıkla.<br>2) Sonra ${blk('motion', '10 adım git')} bloğuna tıkla; altına eklenir.<br>3) Sahnedeki 🏁 düğmesine bas. Kedi biraz yürüdü mü?<br>4) Şimdi 10 yerine <b>50</b> yaz. Daha mı uzağa gidecek? 🏁 ile dene.</p>`,
      setup: { backdrop: 'cayir', sprites: [sp('Kedi', 'kedi', -160, -60), sp('Yıldız', 'yildiz', -100, -60)] },
      blocks: ['flag', 'move'],
      goals: [{ t: '“🏁 tıklandığında” bloğunu kullan', use: 'flag' }, { t: 'Kedi 50 adım gidip yıldıza dokunsun ⭐', f: (a) => a.sp('Kedi').x === -110 && a.touching('Kedi', 'Yıldız') }],
      hint: 'Beyaz sayı kutusuna tıkla ve 50 yaz. 🏁 her basışta kedi baştan başlar.',
      sol: { Kedi: [[['flag'], ['move', 50]]] } },
    { type: 'scratch', title: 'Konuşan kedi',
      text: `<p>Kedi önce <b>“Merhaba!”</b> desin, sonra <b>100 adım</b> yürüsün, sonra kendi seçtiğin bir cümleyle kendini tanıtsın. ${blk('looks', 'Merhaba! de 2 saniye')} bloğundaki yazıyı değiştirebilirsin.</p>`,
      setup: { backdrop: 'cayir', sprites: [sp('Kedi', 'kedi', -120, -60)] },
      blocks: ['flag', 'move', 'sayFor', 'say'],
      goals: [{ t: 'Kedi “Merhaba” desin', f: (a) => a.said('merhaba') }, { t: 'Kedi en az 100 adım yürüsün', f: (a) => a.sp('Kedi').x >= -20 }, { t: 'Kedi iki farklı şey söylesin', f: (a) => new Set(a.w.log.said.map((s) => s.text)).size >= 2 }],
      hint: 'Sırayla dört blok: 1) 🏁 2) Merhaba! de 3) 100 adım git 4) Ben Scratch kedisiyim! de. Konuşma bloğunun içindeki yazıyı tıklayıp değiştir.',
      sol: { Kedi: [[['flag'], ['sayFor', 'Merhaba!', 1], ['move', 100], ['sayFor', 'Ben Scratch kedisiyim!', 1]]] } },
    { type: 'quiz', title: 'Bloklar hangi sırayla çalışır?',
      q: 'Bir betikteki bloklar hangi sırayla çalışır?',
      opts: ['Aşağıdan yukarıya', 'Hepsi rastgele', 'Yukarıdan aşağıya, sırayla'], a: 2,
      ok: 'Tıpkı Robo\'nun programı gibi: en üstten başlar, sırayla aşağı iner.' },
    { type: 'scratch', title: 'Dans eden kedi',
      text: `<p>Kedi bir sağa, bir sola dönsün! ${blk('motion', '↻ 15 derece dön')} sağa, ${blk('motion', '↺ 15 derece dön')} sola döndürür. Her dönüşün arasına ${blk('control', '1 saniye bekle')} koy ki dansı görebilelim.</p><p class="mut">Dönmesi az geliyorsa sayıyı <b>90</b> yap: 90 derece = köşe kadar dön (dik açı). 45 de yarım köşedir.</p>`,
      setup: { backdrop: 'sahne', sprites: [sp('Kedi', 'kedi', 0, -60, { rot: 'all' })] },
      blocks: ['flag', 'turnR', 'turnL', 'wait'],
      goals: [{ t: 'Kedi sağa dönsün ↻', f: (a) => a.sp('Kedi').rightTurn > 0 }, { t: 'Kedi sola dönsün ↺', f: (a) => a.sp('Kedi').turned > a.sp('Kedi').rightTurn }, { t: '“bekle” bloğunu kullan', use: 'wait' }],
      sol: { Kedi: [[['flag'], ['turnR', 15], ['wait', 1], ['turnL', 15]]] } },
    { type: 'scratch', draftId: 9, title: 'Kendi gösterini yap',
      text: '<p>Sahne senin! Kedinin söyleyeceği sözü ve kaç adım yürüyeceğini sen seç. Önce konuşmasına mı, yürümesine mi karar verdin? Blokları bu sıraya koy ve bayrakla dene. Hazır olunca <b>✔ Bitirdim</b> düğmesine bas.</p>',
      setup: { backdrop: 'sahne', sprites: [sp('Kedi', 'kedi', -100, -60, { rot: 'all' })] },
      blocks: ['flag', 'move', 'turnR', 'turnL', 'sayFor', 'wait', 'repeat'],
      free: true,
      goals: [{ t: '🏁 ile başlayan bir betik yaz', use: 'flag' }, { t: 'Kedi yürüsün', f: a => a.uses('move') && a.sp('Kedi').x !== -100 }, { t: 'Kedi bir şey söylesin', f: a => a.said('', 'Kedi') }],
      sol: { Kedi: [[['flag'], ['sayFor', 'İzleyin!', 1], ['move', 50]]] } },
    { type: 'scratch', draftId: 7, bonus: true, title: 'Dik açı turu',
      text: `<p>Kedi ${blk('control', '4 kez tekrarla')} bloğu ile <b>tam bir tur</b> dönsün! Her seferinde ${blk('motion', '↻ 90 derece dön')} kullan.</p><p class="mut">90 + 90 + 90 + 90 = 360. Dört dik açı tam bir tur eder.</p>`,
      setup: { backdrop: 'sahne', sprites: [sp('Kedi', 'kedi', 0, -60, { rot: 'all' })] },
      blocks: ['flag', 'repeat', 'turnR', 'turnL', 'wait'],
      goals: [{ t: '“tekrarla” bloğunu kullan', use: 'repeat' }, { t: 'Kedi tam bir tur dönsün (360°)', f: fullTurn }],
      hint: '🏁 tıklandığında → 4 kez tekrarla [↻ 90 derece dön, 0.5 saniye bekle]',
      sol: { Kedi: [[['flag'], ['repeat', 4, [['turnR', 90], ['wait', 0.5]]]]] } },
    { type: 'scratch', draftId: 8, title: '⭐ Bonus: Daha ince tur (10 × 36)',
      text: `<p>Bu sefer daha ince dön: ${blk('control', '10 kez tekrarla')} bloğu ile <b>tam bir tur</b> (360 derece) dönsün. Her seferinde kaç derece dönmeli?</p><p class="mut">İpucu: 10 kez × 36 derece = 360 derece</p>`,
      setup: { backdrop: 'sahne', sprites: [sp('Kedi', 'kedi', 0, -60, { rot: 'all' })] },
      blocks: ['flag', 'repeat', 'turnR', 'turnL', 'wait'],
      goals: [{ t: '“tekrarla” bloğunu kullan', use: 'repeat' }, { t: 'Kedi tam bir tur dönsün (360°)', f: fullTurn }],
      hint: '🏁 tıklandığında → 10 kez tekrarla [↻ 36 derece dön, 0.1 saniye bekle]',
      sol: { Kedi: [[['flag'], ['repeat', 10, [['turnR', 36], ['wait', 0.1]]]]] } },
  ],
};

b13.practiceOrder = [0, 1, 2, 3, 4, 5, 6, 9, 7, 8];

const arrows = {
  right: ['chx', 50], left: ['chx', -50], up: ['chy', 40], down: ['chy', -40],
};
const arrowScript = k => [['key', k], arrows[k]];

function exploreAxis(axis) {
  const horizontal = axis === 'x';
  const keys = horizontal ? ['left', 'right'] : ['down', 'up'];
  const distance = horizontal ? 100 : 80;
  const scripts = keys.map(arrowScript);
  return {
    type: 'scratch', explore: true, draftId: 'kesfet-' + axis, noFlag: true, pad: keys, hideMouseCoords: true,
    hud: (a) => { const k = a.sp('Kedi'); return `🐱 Kedi →  x (sağ-sol): ${k.x}  |  y (yukarı-aşağı): ${k.y}`; },
    title: horizontal ? 'x: Sağ ve Sol' : 'y: Yukarı ve Aşağı',
    text: horizontal
      ? `<p><b>→</b> ile sağa, <b>←</b> ile sola git.</p><p>Mavi <span class="xy-x">x</span> değişirken turuncu <span class="xy-y">y</span> neden hep <b>0</b>?</p>`
      : `<p><b>↑</b> ile yukarı, <b>↓</b> ile aşağı git.</p><p>Turuncu <span class="xy-y">y</span> değişirken mavi <span class="xy-x">x</span> neden hep <b>0</b>?</p>`,
    setup: { backdrop: 'ilkAdres', sprites: [sp('Kedi', 'kedi', 0, 0, { size: 65, scripts })] },
    blocks: ['key', horizontal ? 'chx' : 'chy'],
    goals: [distance, -distance].map(n => ({ t: axis + ' = ' + n + (horizontal ? (n > 0 ? ' (sağ)' : ' (sol)') : (n > 0 ? ' (yukarı)' : ' (aşağı)')), f: a => a.sp('Kedi')[axis] === n })),
    sol: { Kedi: scripts },
    play: [1,1,0,0,0,0].map((v,i) => ['tap',keys[v],0.4 + i * 0.5]),
  };
}

function arrowTask(title, text, keys, ready, x, y) {
  const scripts = ready.length ? ready.map(arrowScript) : [[['key', keys[0]]]];
  const pad = [...new Set([...ready, ...keys])];
  return {
    type: 'scratch', title, draftId: `ok-${x}-${y}`, pad, noFlag: true, hideMouseCoords: true,
    text: `<p>${text}</p><p>Fazla gidersen ↺ ile ortaya dön.</p>`,
    hint: 'Sağa giderken x’e 50 ekle. Sola giderken x’i -50 değiştir. Yukarı çıkarken y’ye 40, aşağı inerken -40 ekle.',
    setup: { backdrop: 'ilkAdres', sprites: [
      sp('Yıldız', 'yildiz', x, y, { size: 65, locked: true }),
      sp('Kedi', 'kedi', 0, 0, { size: 65, scripts }),
    ] },
    blocks: y ? ['key','chx','chy'] : ['key','chx'],
    goals: [
      { t: 'Her oka doğru hareketi bağla', f: a => pad.every(k => a.sp('Kedi').scripts.some(([hat,b]) =>
        hat?.op === 'key' && hat.args.key === k && b?.op === arrows[k][0] && +b.args.n === arrows[k][1])) },
      { t: 'Oklarla yıldızın ortasına gel', f: a => keys.every(k => a.keys.includes(k)) && a.sp('Kedi').x === x && a.sp('Kedi').y === y },
    ],
    sol: { Kedi: pad.map(arrowScript) },
    play: keys.flatMap((k,i) => [['tap', k, 0.3+i], ['tap', k, 0.8+i]]),
  };
}

function adres(title, x, y, text, hint, start = [0, 0]) {
  return {
    type: 'scratch', title, draftId: `harita-${x}-${y}`, hideMouseCoords: true, hint,
    hud: (a) => { const k = a.sp('Kedi'); return `🐱 Kedi →  x (sağ-sol): ${k.x}  |  y (yukarı-aşağı): ${k.y}`; },
    text: `<p>${text}</p><p>Denemek için sahnenin üstündeki <b>🏁</b> düğmesine bas.</p>`,
    setup: { backdrop: 'ilkAdres', sprites: [
      sp('Yıldız', 'yildiz', x, y, { size: 65, locked: true }),
      sp('Kedi', 'kedi', 0, 0, { size: 65, scripts: [[['flag'], ['goto', ...start]]] }),
    ] },
    blocks: ['flag', 'goto'],
    goals: [{ t: 'Kediyi yıldızın tam ortasına götür.', f: (a) => {
      const kedi = a.sp('Kedi');
      return kedi.x === x && kedi.y === y;
    } }],
    retryFeedback: (a) => {
      const kedi = a.sp('Kedi');
      if (kedi.x !== x) return kedi.x === -x
        ? 'Yanlış taraf! x sayısının başındaki eksi (−) işaretine bak.'
        : 'Önce x sayısını (sağ / sol) kontrol et.';
      if (kedi.y !== y) return kedi.y === -y
        ? 'Yanlış yön! y sayısının başındaki eksi (−) işaretine bak.'
        : 'x doğru! Şimdi y sayısını (yukarı / aşağı) düzelt.';
      return '';
    },
    sol: { Kedi: [[['flag'], ['goto', x, y]]] },
  };
}

export const b14 = {
  icon: '🧭', color: '#2f6fd6', title: 'Hareket ve Koordinatlar', concept: 'x ve y',
  desc: 'x (Sağ / Sol) ve y (Yukarı / Aşağı) ile yıldızı yakala!',
  learned: [
    'Mavi <b>x</b>: Sağ (+), Sol (−).',
    'Turuncu <b>y</b>: Yukarı (+), Aşağı (−).',
    '<b>0, 0</b>: Orta.',
  ],
  teacher: '<b>Başlarken:</b> Tahtaya sadece 4 yön çizin: mavi <b>x</b> (sağ +, sol −), turuncu <b>y</b> (yukarı +, aşağı −), tam orta <b>0, 0</b>. İlk adımdaki animasyonu birlikte izletin, sonra <b>Dene</b> sekmesinde yıldız yakalasınlar. <b>Takıldıklarında:</b> Kedi yanlış yöne gittiyse “x mi (sağ/sol), y mi (yukarı/aşağı)? Eksi (−) var mı?” diye sorun. <b>Çıkış sorusu:</b> “Yıldız kedinin tam altındaysa x mi değişir, y mi?”',
  steps: [
    { type: 'story', anim: 'wave', xyLab: true, title: 'Robo ile x ve y',
      text: '' },
    exploreAxis('x'),
    adres('Sağa git', 100, 0, 'Mavi <span class="xy-x">x</span> kutusuna <b>100</b> yaz. <span class="xy-y">y</span> = <b>0</b> kalsın.', '<span class="xy-x">x</span> = <b>100</b>, <span class="xy-y">y</span> = <b>0</b>.'),
    adres('Sola git', -100, 0, 'Yıldız solda! <span class="xy-x">x</span> kutusuna <b>-100</b> yaz. <span class="xy-y">y</span> = <b>0</b> kalsın.', 'Sol eksiyle başlar: <span class="xy-x">x</span> = <b>-100</b>, <span class="xy-y">y</span> = <b>0</b>.'),
    { type: 'quiz', title: 'Tahmin et',
      q: `Kedi ortada. ${blk('motion', 'x: -100 y: 0 konumuna git')} çalışınca nerede durur?`,
      opts: ['Ortanın altında', 'Ortanın solunda', 'Ortanın sağında'], a: 1,
      no: '<span class="xy-y">y</span> sıfır! Mavi <span class="xy-x">x</span> = -100 hangi taraf?',
      ok: 'Solda! <span class="xy-x">x</span> = -100 (sol), <span class="xy-y">y</span> = 0 (orta).' },
    exploreAxis('y'),
    adres('Yukarı git', 0, 80, 'Turuncu <span class="xy-y">y</span> kutusuna <b>80</b> yaz. <span class="xy-x">x</span> = <b>0</b> kalsın.', '<span class="xy-x">x</span> = <b>0</b>, <span class="xy-y">y</span> = <b>80</b>.'),
    adres('Aşağı git', 0, -80, 'Yıldız aşağıda! Turuncu <span class="xy-y">y</span> kutusuna <b>-80</b> yaz. <span class="xy-x">x</span> = <b>0</b> kalsın.', 'Aşağı eksiyle başlar: <span class="xy-x">x</span> = <b>0</b>, <span class="xy-y">y</span> = <b>-80</b>.'),
    { type: 'quiz', title: 'Arkadaşına yardım et',
      q: 'Kedi sağ üstte. Yıldız tam altında. Hangi kutuyu değiştirirsin?',
      opts: ['Yalnız x', 'İkisini de', 'Yalnız y'], a: 2,
      no: 'Kedi sadece aşağı iniyor. Yukarı / aşağı hangi kutu?',
      ok: 'Yalnız <span class="xy-y">y</span> değişir! <span class="xy-x">x</span> aynı kalır.' },
    adres('Sağ ve yukarı', 100, 80, 'Yıldız sağ üstte! <span class="xy-x">x</span> ve <span class="xy-y">y</span> kutularını doldur.', 'Sağ <span class="xy-x">x</span> = <b>100</b>, yukarı <span class="xy-y">y</span> = <b>80</b>.'),
    adres('⭐ Sol ve yukarı', -100, 80, 'Yıldız sol üstte! Önce <span class="xy-x">x</span>, sonra <span class="xy-y">y</span> sayısını yaz.', 'Sol <span class="xy-x">x</span> = <b>-100</b>, yukarı <span class="xy-y">y</span> = <b>80</b>.'),
    adres('⭐ Yanlışı düzelt', 100, -80, 'Kedi sağ üstte kaldı, yıldız sağ altta! Önce 🏁 ile gör, yanlış kutuyu düzelt.', '<span class="xy-x">x</span> doğru (100). Aşağı için <span class="xy-y">y</span> = <b>-80</b>.', [100, 80]),
    adres('⭐ Sol ve aşağı', -100, -80, 'Yıldız sol altta! <span class="xy-x">x</span> ve <span class="xy-y">y</span> sayılarını bul ve yaz.', 'Sol <span class="xy-x">x</span> = <b>-100</b>, aşağı <span class="xy-y">y</span> = <b>-80</b>.'),
  ],
};

export const b15 = {
  icon: '⚡', color: '#e0a100', title: 'Oklarla kediyi yönet', concept: 'Olay',
  desc: 'Tuşa basınca, kuklaya tıklayınca… Programın ne zaman başlayacağını olay blokları belirler.',
  learned: ['Olay blokları (sarı) programın NE ZAMAN başlayacağını söyler.', 'Bir kuklanın birden fazla betiği olabilir; her biri kendi olayıyla başlar.', 'Oyunlarda karakterler genelde tuşlarla yönetilir.'],
  teacher: '<b>Olay–tepki oyunu:</b> “Ben alkışlayınca ayağa kalkın, ıslık çalınca oturun, adınızı söyleyince el sallayın.” Her öğrenci aynı anda birçok “olay bloğunu” dinliyor! Sonra öğrenciler kendi olay–tepki kurallarını yazsın.',
  steps: [
    { type: 'story', anim: 'think', title: 'Program ne zaman başlar?',
      text: `<p>İlk dersimizde ${blk('events', '🏁 tıklandığında', 1)} kullandık. Ama başka olaylar da var:</p><p>${blk('events', 'sağ ok tuşuna basılınca', 1)} ${blk('events', 'bu kukla tıklanınca', 1)}</p><p>Olay blokları kapı zili gibidir 🔔: Zil çalınca kapıya gidersin. Tuşa basılınca kukla hareket eder!</p>`,
      pics: ['🔔', '➡️', '🚪', '⌨️', '🖱️'] },
    arrowTask('Önce bir sağ ok', 'Sarı blok hazır. Altına <b>x’i 10 değiştir</b> ekle. 10 yerine <b>50</b> yaz. Sağ oka iki kez bas. Her basışta x kaç oldu?', ['right'], [], 100, 0),
    arrowTask('Sola git', 'Sağ ok hazır. Yeni bir sarı blok ekle ve <b>sol ok</b> seç. Altına x’i değiştir koy. Sola gitmek için <b>-50</b> yaz. İki kez sola bas.', ['left'], ['right'], -100, 0),
    arrowTask('Asansörü çalıştır', 'Kedi yukarı çıkacak. Sarı blok hazır. Altına hangi mavi bloğu koyarsın? Sayıyı <b>40</b> yap. İki kez yukarı bas.', ['up'], [], 0, 80),
    { type: 'quiz', title: 'Adres mi, adım mı?',
      q: 'Kedinin x sayısı 50. Bir kez daha “x’i 50 değiştir” çalışırsa x kaç olur?',
      opts: ['50', '100', '0'], a: 1,
      no: '50’den başla. Sağa 50 daha ilerle.',
      ok: '50 + 50 = 100. “Değiştir” her basışta bir adım daha götürür.' },
    arrowTask('Köşedeki yıldız', 'Sağa giden kod hazır. Bir de <b>yukarı ok</b> ekle. Yıldızın yüksekliği 80. İki basışta çıkmak için her adım kaç olmalı? İki kez sağa, iki kez yukarı bas.', ['right', 'up'], ['right'], 100, 80),
    { type: 'scratch', draftId: 5, title: 'Bana tıkla!',
      text: `<p>Kediye tıklanınca <b>“Miyav!”</b> desin ve miyav sesi çıkarsın. ${blk('events', 'bu kukla tıklanınca', 1)} kullan. Sonra sahnedeki kediye tıkla!</p><p class="mut">Sınıfta hoparlör yoksa sorun değil: ses çalınca kuklanın üstünde 🔊 yazısı görünür.</p>`,
      setup: { backdrop: 'cayir', sprites: [sp('Kedi', 'kedi', 0, -40, { size: 130 })] },
      blocks: ['click', 'sayFor', 'sound', 'soundW', 'flag'], noFlag: true,
      goals: [{ t: '“bu kukla tıklanınca” kullan', use: 'click' }, { t: 'Kedi miyav sesi çıkarsın 🔊', f: (a) => a.sounds('miyav', 'Kedi') > 0 }, { t: 'Kedi “Miyav” desin', f: (a) => a.said('miyav', 'Kedi') }],
      sol: { Kedi: [[['click'], ['sound', 'miyav'], ['sayFor', 'Miyav!', 1]]] },
      play: [['click', 'Kedi', 0.5]] },
    { type: 'scratch', draftId: 1, bonus: true, title: 'Klavye ile yürüt',
      text: `<p>Sağ ok basılınca kedi sağa, sol ok basılınca sola gitsin. İki ayrı betik yap: ${blk('events', 'sağ ok tuşuna basılınca', 1)} + ${blk('motion', 'x\'i 10 değiştir')}, ${blk('events', 'sol ok tuşuna basılınca', 1)} + ${blk('motion', 'x\'i -10 değiştir')}.</p><p class="mut">Sonra sahneye tıkla ve klavyedeki ok tuşlarıyla kediyi önce yıldıza, sonra elmaya götür.</p>`,
      setup: { backdrop: 'cayir', sprites: [sp('Yıldız', 'yildiz', 200, -60), sp('Elma', 'elma', -200, -60), sp('Kedi', 'kedi', 0, -60)] },
      blocks: ['key', 'chx', 'move', 'point'], noFlag: true,
      goals: [{ t: 'Sağ ok ve sol ok için iki betik yaz', f: (a) => keyHats(a, 'Kedi').has('right') && keyHats(a, 'Kedi').has('left') }, { t: 'Kedi yıldıza gitsin ⭐', f: (a) => a.touching('Kedi', 'Yıldız') }, { t: 'Kedi elmaya gitsin 🍎', f: (a) => a.touching('Kedi', 'Elma') }],
      hint: 'Sağ tuş: x\'i 10 değiştir. Sol tuş: x\'i -10 değiştir (eksi 10 = sola). Önce yıldıza, sonra elmaya git. Tuşu basılı tutarsan sürekli gider.',
      sol: { Kedi: [[['key', 'right'], ['chx', 10]], [['key', 'left'], ['chx', -10]]] },
      play: [['hold', 'right', 0, 2.2], ['hold', 'left', 2.4, 6.4]] },
    { type: 'scratch', draftId: 2, bonus: true, title: 'Peynire doğru',
      text: '<p>Önce iki tuşla başla: <b>sağ ok</b> ve <b>yukarı ok</b> için iki betik yaz. Sağa gitmek için <b>x</b>, yukarı çıkmak için <b>y</b> değişir. Sonra fareyi peynire götür.</p>',
      setup: { backdrop: 'cayir', sprites: [sp('Peynir', 'peynir', 150, 100), sp('Fare', 'fare', -150, -100)] },
      blocks: ['key', 'chx', 'chy'], noFlag: true,
      goals: [{ t: 'Sağ ok ve yukarı ok için iki betik', f: (a) => keyHats(a, 'Fare').has('right') && keyHats(a, 'Fare').has('up') }, { t: 'Fare peynire ulaşsın 🧀', f: (a) => a.touching('Fare', 'Peynir') }],
      hint: 'Sağ tuş: x\'i 10 değiştir. Yukarı tuş: y\'yi 10 değiştir.',
      sol: { Fare: [[['key', 'right'], ['chx', 10]], [['key', 'up'], ['chy', 10]]] },
      play: [['hold', 'right', 0, 3.2], ['hold', 'up', 3.3, 5.5]] },
    { type: 'scratch', draftId: 3, bonus: true, title: 'Peynir avı',
      text: '<p>Fare dört yöne de gidebilmeli! Dört ok tuşu için dört betik yaz. <b>Sağ/sol</b> için <b>x</b>, <b>yukarı/aşağı</b> için <b>y</b> değişir. Aşağı ve sol için sayı <b>−10</b> olur. Sonra fareyi peynire götür.</p>',
      setup: { backdrop: 'cayir', sprites: [sp('Peynir', 'peynir', 180, 130), sp('Fare', 'fare', -180, -130)] },
      blocks: ['key', 'chx', 'chy'], noFlag: true,
      goals: [{ t: 'Dört ok tuşu için dört betik', f: (a) => ['right', 'left', 'up', 'down'].every((k) => keyHats(a, 'Fare').has(k)) }, { t: 'Fare peynire ulaşsın 🧀', f: (a) => a.touching('Fare', 'Peynir') }],
      sol: { Fare: [[['key', 'right'], ['chx', 10]], [['key', 'left'], ['chx', -10]], [['key', 'up'], ['chy', 10]], [['key', 'down'], ['chy', -10]]] },
      play: [['hold', 'right', 0, 3.5], ['hold', 'up', 3.6, 6.2]] },
    { type: 'quiz', bonus: true, title: 'Kaç betik olabilir?',
      q: 'Bir kuklanın <b>birden fazla</b> betiği olabilir mi?',
      opts: ['Evet, her biri kendi olay bloğuyla başlar', 'Hayır, sadece bir tane', 'Sadece iki tane olabilir'], a: 0,
      ok: 'Evet! Peynir avında farenin 4 betiği vardı ve her biri farklı bir tuşla çalışıyordu.' },
    { type: 'scratch', draftId: 6, bonus: true, title: 'Hayvan orkestrası 🎶',
      text: '<p>Üç kukla, üç ses! Her kukla tıklanınca kendi sesini çalsın ve kostümünü değiştirsin. Kuklalar arasında geçiş için kod alanının üstündeki <b>sekmeleri</b> kullan.</p>',
      setup: { backdrop: 'sahne', sprites: [sp('Kedi', 'kedi', -150, -40), sp('Köpek', 'kopek', 0, -40), sp('Davul', 'davul', 150, -50, { size: 120 })] },
      blocks: ['click', 'sound', 'soundW', 'next', 'sayFor', 'wait'], noFlag: true,
      goals: [{ t: 'Kedi tıklanınca miyav', f: (a) => a.sounds('miyav', 'Kedi') > 0 }, { t: 'Köpek tıklanınca hav hav', f: (a) => a.sounds('hav', 'Köpek') > 0 }, { t: 'Davul tıklanınca davul sesi', f: (a) => a.sounds('davul', 'Davul') > 0 }, { t: 'En az bir kukla kostüm değiştirsin', use: 'next' }],
      hint: 'Önce Kedi kuklasını seç, betiği yaz. Sonra alttaki Köpek sekmesine tıkla, aynı şeyi yap. Sonra Davul.',
      sol: { Kedi: [[['click'], ['sound', 'miyav'], ['next']]], Köpek: [[['click'], ['sound', 'hav'], ['next']]], Davul: [[['click'], ['soundW', 'davul'], ['next'], ['wait', 0.2], ['next']]] },
      play: [['click', 'Kedi', 0.3], ['click', 'Köpek', 0.8], ['click', 'Davul', 1.3]] },
    { type: 'scratch', draftId: 7, bonus: true, title: 'Zıplayan Robo',
      text: `<p>İki betik birden: 🏁 tıklanınca Robo <b>“Hazırım!”</b> desin. <b>Boşluk</b> tuşuna basılınca zıplasın: ${blk('motion', 'y\'yi 60 değiştir')}, biraz bekle, ${blk('motion', 'y\'yi -60 değiştir')}.</p>`,
      setup: { backdrop: 'cayir', sprites: [sp('Robo', 'robo', 0, -100)] },
      blocks: ['flag', 'key', 'goto', 'sayFor', 'chy', 'wait'],
      goals: [{ t: '🏁 ile Robo “Hazırım” desin', f: (a) => a.said('hazır') }, { t: 'Boşluk tuşu betiği yaz', f: (a) => keyHats(a, 'Robo').has('space') }, { t: 'Robo zıplasın 🦘', f: (a) => a.sp('Robo').y >= -60 }],
      hint: 'Boşluk tuşu: y\'yi 60 değiştir (yukarı), bekle, y\'yi -60 değiştir (aşağı).',
      sol: { Robo: [[['flag'], ['goto', 0, -100], ['sayFor', 'Hazırım!', 1]], [['key', 'space'], ['chy', 60], ['wait', 0.3], ['chy', -60]]] },
      play: [['tap', 'space', 1.5]] },
    { type: 'quiz', bonus: true, title: 'Oyun karakteri',
      q: 'Bir oyunda karakteri klavyeyle yönetmek için hangi olay bloğu en uygundur?',
      opts: ['🏁 tıklandığında', 'bu kukla tıklanınca', '… tuşuna basılınca'], a: 2,
      ok: 'Tuş olayları sayesinde oyuncu, karakterin ne zaman hareket edeceğine kendisi karar verir.' },
    { type: 'scratch', draftId: 9, title: '⭐ Bonus: Uğur böceğini yakala',
      text: `<p>Uğur böceğine tıklanınca ${blk('motion', 'rastgele konuma git')} ile kaçsın ve “Yakala beni!” desin. Sonra onu 3 kez yakala!</p>`,
      setup: { backdrop: 'orman', sprites: [sp('Uğur böceği', 'boc', 0, 0, { size: 120 })] },
      blocks: ['click', 'gotoRand', 'sayFor', 'say', 'sound'], noFlag: true,
      goals: [{ t: '“rastgele konuma git” kullan', use: 'gotoRand' }, { t: 'Uğur böceğini 3 kez yakala 🐞', f: (a) => a.clicks('Uğur böceği') >= 3 && a.uses('gotoRand') }],
      sol: { 'Uğur böceği': [[['click'], ['gotoRand'], ['sayFor', 'Yakala beni!', 0.5]]] },
      play: [['click', 'Uğur böceği', 0.5], ['click', 'Uğur böceği', 1.2], ['click', 'Uğur böceği', 2]] },
  ],
};

export const b16 = {
  icon: '🎭', color: '#9966ff', title: 'Görünüm: Kostüm ve Animasyon', concept: 'Animasyon',
  desc: 'Kostüm değiştir, büyü-küçül, renk değiştir, kaybol! Kuklalarına can ver.',
  learned: ['Animasyon, resimleri (kostümleri) hızlıca değiştirerek yapılır.', 'Kuklalar konuşabilir, düşünebilir, büyüyüp küçülebilir, gizlenebilir.', 'Bekle bloğu, olayların sırasını ve zamanlamasını ayarlar.'],
  teacher: '<b>Not:</b> ⭐ adımlar isteğe bağlıdır. <b>Kâğıt animasyon (flipbook):</b> Not kâğıtlarının köşesine her sayfada biraz farklı bir çöp adam çizin ve hızlıca çevirin. Scratch\'teki “sonraki kostüm + bekle” döngüsü tam olarak budur. Bekleme süresini kısaltınca animasyon hızlanır!',
  steps: [
    { type: 'story', anim: 'dance', title: 'Kuklaların kıyafet dolabı 👕',
      text: `<p>Her kuklanın birkaç <b>kostümü</b> var. Kedinin iki kostümü var: bacakları farklı yerde.</p><p>Kostümleri hızlıca değiştirirsek kedi yürüyormuş gibi görünür! Buna <b>animasyon</b> denir. Çizgi filmler de böyle yapılır. 🎬</p><p>${blk('looks', 'sonraki kostüm')} + ${blk('control', '0.1 saniye bekle')} = hareket!</p>`,
      pics: ['🖼️', '➡️', '🖼️', '➡️', '🎬'] },
    { type: 'scratch', draftId: 'poz', title: 'Bir poz değiştir',
      text: '<p>Kedinin ayaklarına bak. Bayrağın altına <b>sonraki kostüm</b> ekle. Bayrağa bas. Hangi ayağı öne geldi?</p>',
      setup: { backdrop: 'cayir', sprites: [sp('Kedi', 'kedi', 0, -60, { scripts: [[['flag']]] })] },
      blocks: ['flag', 'next'], goals: [{ t: 'Kedinin pozu değişsin', f: a => a.sp('Kedi').frames > 0 }],
      sol: { Kedi: [[['flag'], ['next']]] } },
    { type: 'scratch', draftId: 1, title: 'Yürüyen kedi', focusBody: true,
      text: `<p>Bayrağın altındaki turuncu blok aynı işi 10 kez yapar. İçine sırayla <b>10 adım git</b>, <b>sonraki kostüm</b> ve <b>bekle</b> koy. Bayrağa bas.</p>`,
      setup: { backdrop: 'cayir', sprites: [sp('Kedi', 'kedi', -180, -60, { scripts: [[['flag'], ['repeat', 10, []]]] })] },
      blocks: ['flag', 'repeat', 'move', 'next', 'wait', 'goto'],
      goals: [{ t: '“sonraki kostüm” kullan', use: 'next' }, { t: '“tekrarla” kullan', use: 'repeat' }, { t: 'Kedi en az 5 kez kostüm değiştirsin', f: (a) => a.sp('Kedi').frames >= 5 }, { t: 'Kedi en az 100 adım yürüsün', f: (a) => a.sp('Kedi').x >= -80 }],
      hint: '🏁 → 12 kez tekrarla [10 adım git, sonraki kostüm, 0.1 saniye bekle]. Kedi çok yavaş geliyorsa adım sayısını artır.',
      sol: { Kedi: [[['flag'], ['repeat', 12, [['move', 10], ['next'], ['wait', 0.1]]]]] } },
    { type: 'scratch', draftId: 2, title: 'Büyü, küçül',
      text: `<p>Yıldız 100 büyüklüğünde. Bayrağın altına <b>büyüklüğü 50 değiştir</b> ekle. Bir saniye beklet. Sonra <b>büyüklüğü -50 değiştir</b> koy. Hangi sayı yıldızı eski hâline getiriyor?</p>`,
      setup: { backdrop: 'gece', sprites: [sp('Yıldız', 'yildiz', 0, 0)] },
      blocks: ['flag', 'repeat', 'chsize', 'size', 'wait'],
      goals: [{ t: 'Yıldız gözle görülür büyüsün', f: (a) => { if (a.sp('Yıldız').size >= 150) a.mem.big = 1; return !!a.mem.big; } }, { t: 'Sonra küçülüp eski haline dönsün', f: (a) => a.mem.big && a.sp('Yıldız').size <= 110 }],
      hint: `Önce 100 + 50 = 150. Beklemezsen büyüdüğünü göremezsin. Sonra 150 − 50 = 100.`,
      sol: { Yıldız: [[['flag'], ['size', 100], ['repeat', 10, [['chsize', 10], ['wait', 0.05]]], ['repeat', 10, [['chsize', -10], ['wait', 0.05]]]]] } },
    { type: 'scratch', draftId: 3, title: 'Renk değiştiren balık',
      text: `<p>Bayrağın altına <b>10 kez tekrarla</b> ekle. Her turda balık 10 adım yüzsün ve rengi değişsin. Hangi iki blok turuncu kutunun içine girmeli?</p>`,
      hint: 'Tekrarla bloğuna tıkla. İçine 10 adım git ve renk etkisini 25 değiştir koy. Daha yavaş görmek için bekle ekle.',
      setup: { backdrop: 'deniz', sprites: [sp('Balık', 'balik', -150, 0)] },
      blocks: ['flag', 'repeat', 'color', 'clearfx', 'move', 'next', 'wait'],
      goals: [{ t: '“renk etkisi” kullan', use: 'color' }, { t: 'Balık rengini değiştirsin 🌈', f: (a) => a.sp('Balık').effect !== 0 }, { t: 'Balık yüzsün', f: (a) => a.sp('Balık').x >= -50 }],
      sol: { Balık: [[['flag'], ['clearfx'], ['repeat', 20, [['move', 10], ['color', 10], ['next'], ['wait', 0.1]]]]] } },
    { type: 'quiz', title: 'Animasyonun sırrı',
      q: 'Scratch\'te bir kuklayı yürüyormuş gibi göstermek için ne yaparız?',
      opts: ['Kuklayı büyütürüz', 'Kostümlerini hızlıca sırayla değiştiririz', 'Dekoru değiştiririz'], a: 1,
      ok: 'Kostüm değiştirme + kısa bekleme = animasyon!' },
    { type: 'scratch', draftId: 4, bonus: true, title: 'Sihirbaz hayalet 👻',
      text: `<p>Hayalet önce “Şimdi kayboluyorum!” desin, ${blk('looks', 'gizle')} ile kaybolsun, biraz beklesin, başka bir yerde ${blk('looks', 'göster')} ile yeniden belirsin!</p>`,
      setup: { backdrop: 'gece', sprites: [sp('Hayalet', 'hayalet', 0, -20)] },
      blocks: ['flag', 'sayFor', 'hide', 'show', 'wait', 'gotoRand', 'goto'],
      goals: [{ t: 'Hayalet kaybolsun', f: (a) => { if (!a.sp('Hayalet').visible) a.mem.hid = 1; return !!a.mem.hid; } }, { t: 'Sonra yeniden görünsün', f: (a) => a.mem.hid && a.sp('Hayalet').visible }, { t: 'Hayalet konuşsun', use: 'sayFor' }],
      hint: 'Sırayla: göster, Şimdi kayboluyorum! de, gizle, 1 saniye bekle, göster.',
      sol: { Hayalet: [[['flag'], ['show'], ['sayFor', 'Şimdi kayboluyorum!', 1], ['hide'], ['wait', 1], ['gotoRand'], ['show']]] } },
    { type: 'scratch', draftId: 6, bonus: true, title: 'Gece oldu',
      text: `<p>Dekor da değişebilir! Kedi “Ne güzel bir gün!” desin, sonra ${blk('looks', 'dekoru gece yap')} ile gece olsun ve kedi “Uyku vakti…” diye <b>düşünsün</b>.</p>`,
      setup: { backdrop: 'cayir', sprites: [sp('Kedi', 'kedi', 0, -60)] },
      blocks: ['flag', 'backdrop', 'sayFor', 'thinkFor', 'wait'], backdrops: ['cayir', 'gece'],
      goals: [{ t: 'Dekor geceye dönsün 🌙', f: (a) => a.backdrops.includes('gece') }, { t: 'Kedi düşünsün 💭', use: 'thinkFor' }],
      sol: { Kedi: [[['flag'], ['backdrop', 'cayir'], ['sayFor', 'Ne güzel bir gün!', 1], ['backdrop', 'gece'], ['thinkFor', 'Uyku vakti…', 1]]] } },
    { type: 'scratch', draftId: 7, title: '⭐ Kendi animasyonun',
      text: '<p>Bir kukla seç ve kendi animasyonunu yap! Kostüm değiştirsin, konuşsun, büyüsün ya da renk değiştirsin. Hazır olunca <b>✔ Bitirdim</b>.</p>',
      setup: { backdrop: 'sahne', sprites: [sp('Kuş', 'kus', -100, 0)] },
      blocks: ['flag', 'repeat', 'move', 'glide', 'next', 'wait', 'sayFor', 'chsize', 'color', 'hide', 'show', 'backdrop'], library: true,
      free: true,
      goals: [{ t: '“sonraki kostüm” kullan', use: 'next' }, { t: '“tekrarla” kullan', use: 'repeat' }, { t: 'Bir şey söylet', use: 'sayFor' }],
      sol: { Kuş: [[['flag'], ['sayFor', 'Uçuyorum!', 1], ['repeat', 20, [['move', 10], ['next'], ['wait', 0.1]]]]] } },
    { type: 'scratch', draftId: 8, title: '⭐ Bonus: Sohbet',
      text: `<p>Kedi <b>2 saniye</b> konuşuyor. Köpek de önce ${blk('control', '2 saniye bekle')}, sonra konuşsun. Böylece kedi <b>susunca</b> köpek başlar.</p>`,
      setup: { backdrop: 'cayir', sprites: [sp('Kedi', 'kedi', -120, -60), sp('Köpek', 'kopek', 120, -60, { dir: -90 })] },
      blocks: ['flag', 'sayFor', 'thinkFor', 'wait'],
      goals: [{ t: 'Kedi bir şey söylesin', f: (a) => a.said('', 'Kedi') }, { t: 'Köpek bir şey söylesin', f: (a) => a.said('', 'Köpek') }, { t: 'Köpek, kedi sustuktan sonra konuşsun', f: (a) => { const m = a.mem; if (!m.dog && a.sp('Köpek').say) { m.dog = 1; m.clean = a.said('', 'Kedi') && !a.sp('Kedi').say; } return !!m.dog && !!m.clean; } }],
      sol: { Kedi: [[['flag'], ['sayFor', 'Merhaba Köpek!', 2]]], Köpek: [[['flag'], ['wait', 2], ['sayFor', 'Merhaba Kedi!', 2]]] } },
  ],
};

addPractice(b15, {
  4: [arrowTask('Asansörü indir', 'Yukarı ok hazır. Yeni bir sarı blok ekleyip <b>aşağı ok</b> seç. Yükseklik azalacak. Altına <b>y’yi -40 değiştir</b> ekle. İki kez aşağı bas.', ['down'], ['up'], 0, -80)],
});

addPractice(b16, {
  2: [{ type: 'scratch', draftId: 'iki-poz', title: 'İki kez poz değiştir',
    text: '<p>İki adımda hangi ayak önde kalır? Bayrağın altına <b>tekrarla</b> ekle. Sayıyı <b>2</b> yap. Kırmızı çizgi turuncu bloğun içinde olsun.</p><p>İçine <b>sonraki kostüm</b> ve <b>1 saniye bekle</b> koy. Bayrağa bas ve iki değişimi say.</p>',
    hint: '“Tekrarla” bloğunun üst yazısına tıklarsan kırmızı çizgi içine geçer. Beklemeyi de oraya koy ki iki pozu ayrı ayrı görebilesin.',
    setup: { backdrop: 'cayir', sprites: [sp('Kedi', 'kedi', 0, 0, { scripts: [[['flag']]] })] },
    blocks: ['flag', 'repeat', 'next', 'wait'],
    goals: [{ t: 'İki kez tekrarla, her seferinde poz değiştir ve bekle', f: a => a.sp('Kedi').frames === 2 &&
      a.sp('Kedi').scripts.some(sc => sc.some(b => b.op === 'repeat' && +b.args.n === 2 &&
        b.body.some(m => m.op === 'next') && b.body.some(m => m.op === 'wait' && +m.args.s > 0))) }],
    sol: { Kedi: [[['flag'], ['repeat', 2, [['next'], ['wait', 1]]]]] } }],
});

addPractice(b14, {
  10: [{ type: 'quiz', title: 'Yıldız aşağı indi',
    q: 'Yıldız sağ üstteydi. Şimdi dümdüz aşağı indi ve sağ altta durdu. X = 100 aynı kaldı. Yeni adresi hangisi?',
    opts: ['X = -100, Y = 80', 'X = 100, Y = -80', 'X = 100, Y = 80'], a: 1,
    no: 'Önce sağdaki 100’ü bul. Parmağını aşağı kaydır. Alttaki 80’in önünde hangi işaret var?',
    ok: 'Yıldız hâlâ sağda olduğu için X pozitif kaldı. Ortanın altına indiği için Y eksi oldu.' }],
});
