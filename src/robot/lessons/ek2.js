// Ek bölümler (2): Müzik Kutusu ve Balon Patlat (Scratch benzeri sahne görevleri)
import { addPractice, withCode, sp, blk, V, R, J, cmp, visibleCount } from './sh.js';

const note = (n, b = 0.5) => ['note', n, b];
const Y = { r: 'y' };
const TIMER = { r: 'timer' };

// --- Müzik kutusu ---
const ODE = [64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, 64, 62, 62];
const PIANO = [['a', 60], ['s', 62], ['d', 64], ['w', 65], ['space', 67]];
// Betikteki blokları (iç içe olanlar dahil) sırayla listeler
const flat = (l) => l.flatMap((b) => [b, ...flat(b.body || []), ...flat(b.body2 || [])]);
// Robo'da "k tuşuna basılınca" betiği n notasını çalıyor mu?
const keyPlays = (a, k, n) => (a.w.sprite('Robo')?.scripts || []).some((sc) => sc[0]?.op === 'key' && sc[0].args.key === k && flat(sc).some((b) => b.op === 'note' && +b.args.note === n));
// Şarkının notaları baştan sona tam olarak çalındı mı?
const exactSong = (a) => a.notes.length >= ODE.length && ODE.every((n, i) => a.notes[i] === n);
const clickAt = (names) => names.map((n, i) => ['click', n, 0.5 + i * 0.5]);

export const b35 = {
  icon: '🎶', color: '#a855f7', title: 'Müzik Kutusu', concept: 'Müzik projesi',
  desc: 'Davul seti, klavye piyanosu, “Neşe Şarkısı” ve dans eden bir orkestra: kendi müzik kutunu yap!',
  learned: ['Tıklama ve tuş olayları kuklaları çalgıya çevirir.', 'Bir şarkı, doğru sırada çalınan notalardır; tekrar eden kısımları döngüyle kısaltabilirsin (son görevde dene).', '“Haber sal” ile bir kukla çalarken diğerleri onunla aynı anda dans edebilir.'],
  teacher: '<b>İnsan orkestrası:</b> Sınıfı üç gruba ayırın: “davulcular” (masaya vurur), “piyanistler” (Do-Re-Mi söyler), “dansçılar” (dans eder). Öğretmen “vuruş!” dediğinde (haber sal!) bütün gruplar aynı anda harekete geçsin. Sonra sorun: “Dansçılar davulcuyu nasıl duydu?” (haber alma).',
  steps: [
    { type: 'story', anim: 'dance', title: 'Müzik kutusu zamanı! 🎶',
      text: '<p>Bu bölümde kendi çalgılarını yapacaksın:</p><ol class="tips"><li>🥁 <b>Davul seti:</b> kuklalara tıklayınca ses çıksın.</li><li>🎹 <b>Piyano:</b> klavyenin tuşları nota çalsın.</li><li>⭐ <b>Şarkı:</b> notaları doğru sırayla çal.</li><li>💃 <b>Orkestra:</b> davul çalarken kedi dans etsin.</li></ol><p class="mut">Hoparlör yoksa sorun değil: çalan ses ve notalar kuklanın yanında yazılı görünür.</p>',
      pics: ['🥁', '🎹', '⭐', '💃'] },
    { type: 'scratch', title: 'Davul seti 🥁',
      text: `<p>Her kukla bir çalgı olsun. <b>Davul</b>'a tıklayınca davul, <b>Zil</b>'e tıklayınca zil, <b>Köpek</b>'e tıklayınca “hav” sesi çalsın. Her kukla için ${blk('events', 'bu kukla tıklanınca', 1)} + ${blk('sound', 'davul sesini başlat')} kullan.</p><p class="mut">Sonra sahneye tıklayıp çalgılarını dene!</p>`,
      setup: { backdrop: 'sahne', sprites: [sp('Davul', 'davul', -130, -40, { size: 130 }), sp('Zil', 'zil', 0, -40, { size: 130 }), sp('Köpek', 'kopek', 130, -40)] },
      blocks: ['click', 'sound', 'soundW', 'next', 'size', 'chsize', 'wait'], noFlag: true,
      goals: [{ t: 'Davul, Zil ve Köpek için birer tıklama betiği', f: (a) => ['Davul', 'Zil', 'Köpek'].every((n) => a.hats('click', n) >= 1) }, { t: 'Davul, zil ve hav sesleri çalınsın 🥁', f: (a) => a.sounds('davul', 'Davul') && a.sounds('zil', 'Zil') && a.sounds('hav', 'Köpek') }],
      hint: 'Önce Davul\'u seç (kukla listesinden): “bu kukla tıklanınca” + “davul sesini başlat”. Sonra aynısını Zil ve Köpek için yap.',
      sol: { Davul: [[['click'], ['sound', 'davul'], ['next']]], Zil: [[['click'], ['sound', 'zil']]], Köpek: [[['click'], ['sound', 'hav'], ['next']]] },
      play: clickAt(['Davul', 'Zil', 'Köpek']) },
    { type: 'scratch', title: 'Klavye piyanosu 🎹', pad: PIANO.map(([k]) => k),
      text: `<p>18. bölümün A, S ve D tuşları hazır. Önce onları çal. İki yeni kod kur. W ile <b>Fa</b>, boşluk ile <b>Sol</b> çal. İstersen yeni notaların altına sonraki kostüm ekle. Beş tuşu da dene.</p>`,
      setup: { backdrop: 'sahne', sprites: [sp('Robo', 'robo', 0, -60, { size: 130, scripts: PIANO.slice(0,3).map(([k,n])=>[['key',k],note(n),['next']]) })] },
      blocks: ['key', 'note', 'next', 'sound', 'sayFor'], noFlag: true,
      goals: [{ t: 'Her tuş kendi notasını çalsın: a Do, s Re, d Mi, w Fa, boşluk Sol', f: (a) => PIANO.every(([k, n]) => keyPlays(a, k, n)) }, { t: 'Do, Re, Mi, Fa ve Sol çalınsın 🎹', f: (a) => [60, 62, 64, 65, 67].every((n) => a.notes.includes(n)) }],
      hint: 'Her betik: “… tuşuna basılınca” + “♪ … notasını çal” + “sonraki kostüm”. Önce bir tanesini yap, sonra aynısını başka tuşlar için çoğalt.',
      sol: { Robo: PIANO.map(([k, n]) => [['key', k], note(n), ['next']]) },
      play: PIANO.map(([k], i) => ['tap', k, 0.5 + i * 0.6]) },
    { type: 'quiz', title: 'Tekrarı bul',
      q: 'Bir şarkıda <b>Do Re Mi Do</b> notaları art arda iki kez çalınıyor. Bloklarla en kısa nasıl yazarsın?',
      opts: ['8 tane nota bloğu', 'Notaları daha hızlı çal', '2 kez tekrarla: [Do, Re, Mi, Do]'], a: 2,
      ok: 'Tekrar eden parçayı döngüye koymak bloğu kısaltır. Robo\'nun programlarında da böyleydi!' },
    { type: 'scratch', title: 'Neşe şarkısı ⭐',
      text: `<p>Bayrağa basıp hazır olan ilk sekiz notayı dinle. Devamına <b>Do Do Re Mi</b> ekle. Tekrar dinle. Sonuna <b>Mi Re Re</b> koy. Yalnız son Re 1 vuruş olsun.</p>`,
      setup: { backdrop: 'gece', sprites: [sp('Yıldız', 'yildiz', 0, 40, { size: 150, scripts: [[['flag'], ...ODE.slice(0,8).map(n=>note(n))]] })] },
      blocks: ['flag', 'note', 'rest', 'repeat', 'sayFor', 'chsize', 'next'],
      goals: [{ t: 'Şarkıyı sırayla çal: Mi Mi Fa Sol… Re Re (fazladan nota olmasın)', f: exactSong }, { t: 'Son nota (Re) 1 vuruş olsun', f: (a) => flat(a.w.sprite('Yıldız')?.scripts.flat() || []).some((b) => b.op === 'note' && +b.args.note === 62 && +b.args.b >= 1) }],
      hint: 'Notalar: Mi (64), Fa (65), Sol (67), Re (62), Do (60). On beş nota bloğu gerekiyor; 🏁 ile başlat.',
      sol: { Yıldız: [[['flag'], ...ODE.map((n, i) => note(n, i === 14 ? 1 : 0.5))]] } },
    { type: 'scratch', title: 'Ritim ve dans 💃',
      text: `<p>Davul her vuruşta <b>“vuruş” haberi</b> salsın (${blk('events', 'vuruş haberini sal')}) ve davul sesi çıkarsın. Kedi bu haberi alınca dans etsin: ${blk('events', 'vuruş haberini aldığımda', 1)} → sonraki kostüm, ↻ 10 derece dön.</p>`,
      setup: { backdrop: 'sahne', sprites: [sp('Davul', 'davul', -100, -60, { size: 130 }), sp('Kedi', 'kedi', 100, -60, { rot: 'all' })] },
      blocks: ['flag', 'recv', 'forever', 'repeat', 'bcast', 'sound', 'soundW', 'next', 'turnR', 'turnL', 'wait', 'chsize'], msgs: ['vuruş'],
      goals: [{ t: '“vuruş” haberi salınsın', f: (a) => a.bcast('vuruş') }, { t: 'Davul en az 4 kez çalsın 🥁', f: (a) => a.sounds('davul') >= 4 }, { t: 'Kedi haberi alıp dans etsin', f: (a) => a.sp('Kedi').frames >= 4 }],
      hint: 'Davul: 🏁 → sürekli tekrarla [vuruş haberini sal, davul sesi, 0.5 saniye bekle]. Kedi: vuruş haberini aldığımda → sonraki kostüm, ↻ 10 derece.',
      sol: { Davul: [[['flag'], ['forever', [['bcast', 'vuruş'], ['sound', 'davul'], ['wait', 0.5]]]]], Kedi: [[['recv', 'vuruş'], ['next'], ['turnR', 10]]] } },
    { type: 'scratch', title: '⭐ Kendi müzik kutum',
      text: '<p>Kendi müzik kutunu yap! ➕ ile çalgı ekle, kendi melodini yaz. En az <b>8 nota ya da ses</b> çalsın ve bir <b>döngü</b> ya da <b>haber</b> kullan. Arkadaşına dinlet! Hazır olunca ✔ Bitirdim.</p>',
      setup: { backdrop: 'sahne', sprites: [sp('Kedi', 'kedi', -100, -60), sp('Davul', 'davul', 100, -60)] },
      blocks: ['flag', 'click', 'key', 'recv', 'bcast', 'repeat', 'forever', 'note', 'rest', 'sound', 'soundW', 'next', 'wait', 'sayFor', 'turnR', 'turnL', 'chsize', 'color'], msgs: ['vuruş', 'şarkı'], library: true, free: true,
      goals: [{ t: 'En az 8 nota ya da ses çalsın', f: (a) => a.notes.length + a.w.log.sounds.length >= 8 }, { t: 'Bir döngü ya da haber kullan', f: (a) => a.uses('repeat') || a.uses('forever') || a.w.log.bcasts.length > 0 }],
      sol: { Kedi: [[['flag'], ['repeat', 2, [note(60), note(62), note(64), note(60)]]]] } },
  ],
};

// --- Balon patlat ---
const BAL_BLOCKS = ['flag', 'click', 'cloneStart', 'clone', 'delClone', 'forever', 'repeat', 'if', 'ife', 'goto', 'gotoRand', 'chy', 'chx', 'sound', 'show', 'hide', 'color', 'size', 'sayFor', 'say', 'stop', 'setv', 'chv', 'wait'];
const BOTTOM = ['goto', R(-210, 210), -170];
const BAL_SETUP = (extra = []) => ({ backdrop: 'cayir', vars: { skor: 0 }, sprites: [sp('Balon', 'top', 0, -170, { size: 130 }), ...extra] });
const RISE = [[['flag'], BOTTOM, ['forever', [['chy', 3], ['if', cmp(Y, '>', 170), [BOTTOM]]]]]];
const POP = [['click'], ['sound', 'pop'], ['chv', 'skor', 1], BOTTOM];
const SKOR0 = ['setv', 'skor', 0];
const FLOCK = [
  [['flag'], ['hide'], SKOR0, ['repeat', 6, [['clone', 'kendim'], ['wait', 0.4]]]],
  [['cloneStart'], ['goto', R(-210, 210), -170], ['color', R(10, 150)], ['show'], ['forever', [['chy', 3], ['if', cmp(Y, '>', 170), [BOTTOM]]]]],
  [['click'], ['sound', 'pop'], ['chv', 'skor', 1], BOTTOM],
];
const RAF = [[['flag'], ['forever', [['if', cmp(TIMER, '>', 20), [['sound', 'kazandin'], ['say', J('Süre bitti! Puanın: ', V('skor'))], ['stop']]]]]]];
const baloncuk = (n) => Array.from({ length: n }, (_, i) => ['click', 'Balon', 1 + i * 0.8]);

export const b36 = {
  icon: '🎈', color: '#ef4444', title: 'Oyun 5: Balon Patlat', concept: 'Tıklama + zaman',
  desc: 'Balonlar yükseliyor! Tıklayıp patlat, 20 saniyede en çok puanı topla. Klon, skor ve zamanlayıcı birlikte!',
  learned: ['Tıklama olayı oyuncunun fareyle oyuna katılmasını sağlar.', 'Klonlarla aynı anda çok sayıda balon oluşturabiliriz; her klon kendi tıklamasını işler.', '“Zamanlayıcı” bloğu 🏁’dan beri geçen saniyeyi verir; oyunlara süre sınırı koymak için kullanılır.'],
  teacher: '<b>Süre tutma oyunu:</b> Sınıfta zamanlayıcıyı bir öğrenci tutsun; “başla!” deyince diğerleri 20 saniye boyunca kâğıttaki balon resimlerinin üstüne kalemle nokta koysun. Süre bitince noktaları sayıp “skor” tahtaya yazılsın. Sonra “Süre sınırı oyunu nasıl daha heyecanlı yapıyor?” diye tartışın.',
  steps: [
    { type: 'story', anim: 'wave', title: 'Balon festivali! 🎈',
      text: '<p>Yeni oyunumuzda aşağıdan yukarı balonlar yükseliyor. Fareyle tıklayıp patlatacaksın!</p><ol class="tips"><li>Balon <b>yukarı doğru</b> çıkar; tepeye varınca aşağıdan yeniden başlar.</li><li><b>Tıklayınca</b> patlar: pop sesi, skor +1.</li><li>Balonlardan <b>çok sayıda</b> olacak (klonlar).</li><li><b>20 saniye</b> sonra oyun biter ve puanını söyler.</li></ol>',
      pics: ['🎈', '👆', '💥', '⏱️', '🏆'] },
    { type: 'scratch', title: '1. adım: Yükselen balon',
      text: `<p>Elma aşağı düşüyordu. Bu balon yukarı çıkıyor. Tepede durmasın diye boş koşula <b>konumuna git</b> ekle. X rastgele -210 ile 210 arasında, Y ise -170 olsun.</p>`,
      setup: withCode(BAL_SETUP(),'Balon',[[['flag'],BOTTOM,['forever',[['chy',3],['if',cmp(Y,'>',170),[]]]]]]), focusBody:true, blocks: BAL_BLOCKS, reporters: ['rand', 'var', 'timer'], conds: ['cmp', 'touch'], condDefault: cmp(Y, '>', 170), edit: 'Balon',
      goals: [{ t: 'Balon yukarı çıksın', f: (a) => a.sp('Balon').y > 60 }, { t: 'Tepeye varınca aşağıdan yeniden başlasın', f: (a) => { const y = a.sp('Balon').y; if (y > 150) a.mem.up = 1; return !!a.mem.up && y < -100; } }],
      hint: 'sürekli tekrarla [y\'yi 3 değiştir, eğer (y konumu) > 170 ise x: (rastgele) y: -170 konumuna git].',
      sol: { Balon: RISE } },
    { type: 'scratch', title: '2. adım: Patlat! 💥',
      text: `<p>Balona yeni bir betik: ${blk('events', 'bu kukla tıklanınca', 1)} → pop sesi → <b>skoru 1 değiştir</b> → aşağıdan yeniden başla. 🏁 betiğinin başına <b>skoru 0 yap</b> eklemeyi unutma! Balona 3 kez tıkla.</p>`,
      setup: BAL_SETUP(), blocks: BAL_BLOCKS, reporters: ['rand', 'var', 'timer'], conds: ['cmp', 'touch'], condDefault: cmp(Y, '>', 170), edit: 'Balon', keep: true,
      goals: [{ t: 'Tıklama betiği yaz', f: (a) => a.hats('click', 'Balon') > 0 }, { t: '🏁 ile skoru 0 yap', use: 'setv' }, { t: '3 balon patlat', f: (a) => a.vars.skor >= 3 }],
      sol: { Balon: [[['flag'], SKOR0, BOTTOM, ['forever', [['chy', 3], ['if', cmp(Y, '>', 170), [BOTTOM]]]]], POP] },
      play: baloncuk(3) },
    { type: 'quiz', title: 'Hangi olay?',
      q: 'Oyuncu <b>fareyle balona tıklayınca</b> bir şey olsun istiyoruz. Betiği hangi blokla başlatırız?',
      opts: ['bu kukla tıklanınca', '🏁 tıklandığında', 'boşluk tuşuna basılınca'], a: 0,
      ok: '“bu kukla tıklanınca” yalnızca o kuklaya tıklanınca çalışır. 🏁 ise oyunu başlatır.' },
    { type: 'scratch', title: '3. adım: Balon sürüsü 🎈🎈🎈',
      text: `<p>Bu adımda tek balonun kodunu kopyalar için hazırladık. Tıklama ve yükselme kodları hazır. Bayrağın altındaki <b>6 kez tekrarla</b> içine <b>kendim klonunu oluştur</b> ve <b>0.4 saniye bekle</b> ekle. Bayrağa basıp üç balon patlat.</p>`,
      setup: withCode(BAL_SETUP(), 'Balon', [FLOCK[1], POP, [['flag'], ['hide'], SKOR0, ['repeat', 6, []]]]),
      focusBody: true, blocks: BAL_BLOCKS, shortlist: ['clone', 'wait'], reporters: ['rand', 'var', 'timer'], conds: ['cmp', 'touch'], edit: 'Balon',
      goals: [{ t: 'En az 6 klon oluştur', f: (a) => a.w.log.clones >= 6 && a.uses('wait') }, { t: 'Aynı anda en az 4 balon görünsün', f: (a) => visibleCount(a, 'Balon') >= 4 }, { t: 'Balonlara tıklayınca skor artsın', f: (a) => a.vars.skor >= 3 }],
      hint: `Gizlenen asıl balon kopyaları üretir. Her kopya “göster” ile görünür. Araya bekleme ekleyince balonların aynı anda doğmadığını görebilirsin.`,
      sol: { Balon: FLOCK }, play: baloncuk(3), testTime: 14 },
    { type: 'scratch', title: '4. adım: 20 saniye! ⏱️',
      text: `<p>Robo’nun koşulundaki 3’ü <b>20</b> yap. Zil yerine Kazandın sesini seç. Ses bloğuna tıkla ve durdurmadan önce <b>de</b> ekle. Yazı kutusundan ▾ ile <b>birleştir</b> seç.</p><p>İlk kutuya “Süre bitti! Puanın ” yaz, ikincide <b>skor</b> seç. Bayrağa basıp oyna.</p>`,
      setup: BAL_SETUP([sp('Robo', 'robo', -190, 120, { size: 70 })]), blocks: BAL_BLOCKS, reporters: ['rand', 'var', 'timer', 'join'], conds: ['cmp', 'touch'], condDefault: cmp(TIMER, '>', 20), edit: 'Robo', keep: true, testTime: 30,
      goals: [{ t: 'Zamanlayıcıyı koşulda kullan', f: (a) => JSON.stringify(a.w.sprite('Robo')?.scripts || []).includes('"r":"timer"') }, { t: 'Süre dolunca “Süre bitti” desin', f: (a) => a.said('süre bitti', 'Robo') }, { t: 'Puanını da söylesin', f: (a) => a.t - a.w.timer0 >= 20 && a.w.log.said.some(s => s.sp === 'Robo' && s.t - a.w.timer0 >= 20 && s.text.toLocaleLowerCase('tr').includes('puanın') && s.text.includes(String(a.vars.skor))) }],
      hint: '🏁 → sürekli tekrarla [eğer (zamanlayıcı) > 20 ise [kazandın sesi, (birleştir “Süre bitti! Puanın: ” (skor)) de, tümünü durdur]].',
      sol: { Balon: FLOCK, Robo: RAF }, play: baloncuk(8) },
    { type: 'scratch', title: '⭐ Kendi balon oyunun',
      text: '<p>Oyunu kendine göre değiştir! Balonları hızlandır, sayıyı artır, başka bir kukla ekle (kalp, yıldız, elma…). Zor bir fikir: <b>elma</b> gibi bir kötü kukla ekle; ona tıklarsan skor azalsın! Hazır olunca ✔ Bitirdim.</p>',
      setup: BAL_SETUP([sp('Robo', 'robo', -190, 120, { size: 70 })]), blocks: BAL_BLOCKS.concat(['goto']), reporters: ['rand', 'var', 'timer', 'join'], conds: ['cmp', 'touch'], condDefault: cmp(TIMER, '>', 20), library: true, free: true, keep: true,
      goals: [{ t: 'Oyunda bir değişiklik yap (sayı, blok ya da yeni kukla)', f: (a) => a.changed() }, { t: 'Skor tut', use: 'chv' }, { t: 'Tıklama betiği yaz', f: (a) => a.hats('click') > 0 }],
      sol: { Balon: FLOCK, Robo: RAF }, play: baloncuk(3) },
  ],
};

addPractice(b36, {
  4: [{ type: 'quiz', title: 'Bir balondan altı balona',
    q: 'Bir balonun nasıl yükseleceğini öğrendik. Altı kopyanın da yükselmesi için hareket kodunu hangi bloğun altına alırız?',
    opts: ['Bu kukla tıklanınca', 'Klon olarak başladığımda', 'Boşluk tuşuna basılınca'], a: 1,
    ok: 'Bayrak kopyaları oluşturur. Her kopya kendi yükselme kodunu çalıştırır. Tıklama kodu da kopyalarda çalışır.' }],
  5: [{ type: 'scratch', draftId: 'saat', title: 'Önce üç saniyeyi ölç', keep: true,
    text: '<p>Robo zamanı takip edecek. <b>Zamanlayıcı</b> bayrağa basınca sıfırdan başlar. <b>&gt;</b> işareti “büyük mü?” diye sorar.</p><p>Boş koşula <b>zil sesini başlat</b> ve <b>tümünü durdur</b> ekle. Üçe kadar say. Balonlar ne zaman durdu?</p>',
    setup: withCode(BAL_SETUP([sp('Robo', 'robo', -190, 120, { size: 70 })]), 'Robo',
      [[['flag'], ['forever', [['if', cmp(TIMER, '>', 3), []]]]]]),
    edit: 'Robo', focusBody: true, blocks: BAL_BLOCKS, shortlist: ['sound', 'stop'], reporters: ['rand', 'var', 'timer'],
    conds: ['cmp', 'touch'], condDefault: cmp(TIMER, '>', 3),
    goals: [{ t: '3 saniye geçince zil çalsın ve oyun dursun', f: a => a.w.log.sounds.some(s =>
      s.sp === 'Robo' && s.snd === 'zil' && s.t - a.w.timer0 >= 3) && a.uses('stop') && !a.w.running() }],
    sol: { Balon: FLOCK, Robo: [[['flag'], ['forever', [['if', cmp(TIMER, '>', 3), [['sound', 'zil'], ['stop']]]]]]] } }],
});
