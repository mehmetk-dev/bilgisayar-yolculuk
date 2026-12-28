// Haritadaki A bölümleri. Son tur, öğrencinin önceki adımda yazdığı kodla açılır.
import { sp, cmp, R, V, touch, near } from './sh.js';
import { FLOWERS } from '../sahne/oyun-dekorlari.js';

const round = { type: 'scratch', keep: true, explore: true, arcade: true };
const taps = (keys, start = .4) => keys.map((k, i) => ['tap', k, start + i * .55]);
const ready = '🏁 ile oyunu başlat';

// 15A — X ve Y aynı turda, her basışta bir kare.
const directions = ['right', 'left', 'up', 'down'];
const flight = directions.map((key, i) => [['key', key], [i < 2 ? 'chx' : 'chy', i % 2 ? -60 : 60]]);
const bee = {
  type: 'scratch', noFlag: true, pad: directions, blocks: ['key', 'chx', 'chy'],
  setup: { backdrop: 'bal', sprites: [sp('Arı', 'ari', 0, 0, { size: 79, scripts: flight.slice(0, 2) })] },
};
const flies = (a, n) => flight.slice(0, n).every(([[, key], [op, amount]]) =>
  a.sp('Arı').scripts.some(([hat, move]) => hat.op === 'key' && hat.args.key === key && move?.op === op && +move.args.n === amount));
const stops = [...FLOWERS, [0, 0]];
export const b45 = {
  no: 45, icon: '🐝', color: '#ad6707', title: 'Bal Peşinde', concept: 'Ok tuşları ve konum',
  desc: 'Arıya uçmayı öğret. Dört çiçeğin balını sırayla toplayıp kovana dön.',
  learned: ['Sağ ve sol x’i, yukarı ve aşağı y’yi değiştirir.', 'Bir tuşa her basışımda aynı komut yeniden çalışır.'],
  teacher: 'Yere bir kare çiz. Öğrencilerden biri arı olsun. Arkadaşı sırayla yön söylesin. Arı aynı kareye kaç farklı yoldan dönebilir?',
  steps: [
    { ...bee, title: 'İkinci çiçeğe yüksel',
      text: '<p>Sağ ve sol hazır. İki kez sağa basıp 1’e git. Şimdi <b>yukarı ok tuşuna basılınca</b> bloğunu ekle. Altına <b>y’yi 60 değiştir</b> koy. İki kez yukarı bas.</p>',
      hint: 'Bir kare 60 birim. Arı yana gidiyorsa mavi blokta x yerine y olmalı. ↺ ile kovana dönebilirsin.',
      goals: [{ t: 'Yukarı ok bir kare yükseltsin', f: a => flies(a, 3) }, { t: '2 numaraya kon', f: a => near(a.sp('Arı'), 120, 120) }],
      sol: { Arı: flight.slice(0, 3) }, play: taps(['right','right','up','up']) },
    { ...bee, keep: true, title: 'Dönüş yolunu aç',
      text: '<p>Arı aşağı da uçabilsin. Yeni bir <b>aşağı ok</b> olayı ekle. Bu kez y’yi <b>−60</b> değiştir. Kovandan iki kare sola, bir kare aşağı git.</p>',
      hint: '60’ın önündeki eksi işareti yönü tersine çevirir. Dört ayrı sarı başlık olmalı.',
      goals: [{ t: 'Dört yön hazır', f: a => flies(a, 4) }, { t: '4 numaraya kon', f: a => near(a.sp('Arı'), -120, -60) }],
      sol: { Arı: flight }, play: taps(['left','left','down']) },
    { ...bee, ...round, title: 'Bal turu',
      text: '<p>Oklarla <b>1 → 2 → 3 → 4</b> sırasını izle. Sonra ortadaki kovana dön. Yanlış yola girersen kaldığın yerden devam et.</p>',
      hint: 'Önce aynı satıra ya da sütuna gel. 2’den 3’e giderken sadece sola uç.',
      goals: [{ t: 'Dört çiçeği ziyaret et ve eve dön', f: a => {
        const i = a.mem.stop || 0;
        if (i < stops.length && near(a.sp('Arı'), ...stops[i], 10)) a.mem.stop = i + 1;
        return a.mem.stop === stops.length;
      } }],
      hud: a => {
        const i = a.mem.stop || 0;
        return i === 5 ? '🍯 Bal kovanda!' : `🌼 ${i}/4  ·  ${i === 4 ? 'Kovana dön' : 'Sıradaki çiçek ' + (i + 1)}`;
      },
      sol: { Arı: flight }, play: taps('rruulllldddrru'.split('').map(k => ({ r:'right', l:'left', u:'up', d:'down' })[k])) },
  ],
};

// 18A — Her nota için hem ses hem görsel ipucu var.
const tones = { a: [60, 'Do'], s: [62, 'Re'], d: [64, 'Mi'] };
const piano = Object.entries(tones).map(([k, [n]]) => [['key', k], ['note', n, .5]]);
const concert = sequence => ({
  backdrop: 'ritim', sprites: [
    sp('Robo', 'robo', -92, -52, { locked: true, scripts: sequence ? [[['flag'], ['wait', .45],
      ...sequence.split('').flatMap(k => [['say', tones[k][1]], ['note', tones[k][0], 1.2], ['say',''], ['wait', .2]]),
      ['say', 'Sıra sende!']]] : [] }),
    sp('Kedi', 'kedi', 92, -56, { scripts: piano.slice(0, 2) }),
  ],
});
const keys = { blocks: ['key','note'], pad: ['a','s','d'], edit: 'Kedi', sol: { Kedi: piano } };
function echo(sequence, title) {
  const song = sequence.split('').map(k => tones[k][0]);
  return { ...round, ...keys, title, setup: concert(sequence),
    text: '<p>🏁 ile başla. Robo’nun söylediği notaları dinle ve izle. <b>“Sıra sende!”</b> deyince aynı sırayla çal. Yeniden dinlemek için 🏁 düğmesine bas.</p>',
    hint: `A = Do, S = Re, D = Mi. Bu turun tuşları <b>${sequence.toUpperCase().split('').join(' · ')}</b>.`,
    goals: [{ t: `${song.length} notayı sırayla çal`, f: a => {
      if (!a.said('Sıra sende!', 'Robo')) return false;
      a.mem.start ??= a.notes.length;
      const played = a.notes.slice(a.mem.start);
      if (!played.length) return false;
      if (played.some((n, i) => n !== song[i])) { a.mem.start = a.notes.length; a.mem.retry = true; return false; }
      a.mem.retry = false;
      return played.length === song.length;
    } }],
    hud: a => !a.flagged() ? ready : a.mem.start == null ? '🎧 Dinle ve izle' : a.mem.retry ? 'Baştan çalmayı dene 🎹' :
      `🎵 ${song.map((n,i) => i < a.notes.length - a.mem.start ? '●' : '○').join('  ')}`,
    play: taps(sequence.split(''), 1.5 + sequence.length * .9),
  };
}
export const b46 = {
  no: 46, icon: '🎹', color: '#9350bb', title: 'Melodi Hafızası', concept: 'Olay ve nota',
  desc: 'Piyanonun eksik tuşunu yap. Robo’yu dinle, kısa melodileri aklında tut ve çal.',
  learned: ['Her tuşa başka bir nota bağlayabilirim.', 'Aynı notalar yer değiştirince melodi değişir.'],
  teacher: 'Bir öğrenci üç hareket seçsin. Örneğin alkış, diz, alkış. Sınıf aynı sırayla tekrarlasın. İkinci turda bir hareket ekleyin.',
  steps: [
    { type: 'scratch', ...keys, noFlag: true, title: 'Kayıp Mi tuşu', setup: concert(),
      text: '<p>A ve S’yi dene. Kediye <b>D tuşuna basılınca</b> ekle. Altına nota bloğunu tak ve <b>Mi</b> seç. Üç tuşu da çal.</p>',
      hint: 'Klavyeden veya sahnenin altından A, S, D’ye bas. Ses kapalıysa Do sesini dinleme düğmesiyle aç.',
      goals: [{ t: 'A ile Do, S ile Re, D ile Mi çal', f: a => ['a:60','s:62','d:64'].every(s => a.w.log.keyNotes.has(s)) }],
      play: taps(['a','s','d']) },
    echo('ads', 'Üç notalık yankı'),
    echo('dsaad', 'Konser finali · Beş nota'),
  ],
};

// 22A — Fotoğraf çekince puan al, sonra hedefin yerini değiştir.
const camera = [['click'], ['sound','pop'], ['chv','fotoğraf',1]];
const jump = [...camera, ['gotoRand']];
const photos = n => Array.from({ length: n }, (_, i) => ['click', 'Hayalet', 1 + i * 1.5]);
const ghost = {
  type: 'scratch', blocks: ['click','sound','chv','gotoRand'],
  setup: { backdrop: 'konak', vars: { fotoğraf: 0 }, sprites: [sp('Hayalet', 'hayalet', 0, 12, { scripts: [camera.slice(0, 2)] })] },
  sol: { Hayalet: [jump] },
};
export const b47 = {
  no: 47, icon: '👻', color: '#6450ba', title: 'Hayalet Fotoğrafçısı', concept: 'Skor ve rastgele konum',
  desc: 'Konağın sevimli hayaleti her pozdan sonra kaçıyor. 20 saniyede beş fotoğrafını çek!',
  learned: ['Bir tıklamayla bir puan eklerim.', 'Rastgele konumla her turda farklı bir oyun oynarım.'],
  teacher: 'Bir öğrenci hayalet olsun. Her hayalî fotoğraftan sonra başka bir sıranın yanına geçsin. Fotoğrafçı sayıyı aklında tutsun, sınıf kontrol etsin.',
  steps: [
    { ...ghost, title: 'Fotoğraf makinesini kur',
      text: '<p>Hayalete tıklayınca ses geliyor. Sesin altına <b>fotoğraf değişkenini 1 değiştir</b> ekle. 🏁 ile başlat. İki kez hayalete tıkla.</p>',
      hint: 'İlk tıklamada 1, ikinci tıklamada 2 görmelisin. Fazla tıkladıysan bayrakla yeniden başla.',
      goals: [{ t: 'İki tıklamada iki fotoğraf', f: a => a.clicks('Hayalet') === 2 && a.vars.fotoğraf === 2 && a.uses('chv') }],
      sol: { Hayalet: [camera] }, play: photos(2) },
    { ...ghost, keep: true, title: 'Hayalet yer değiştirsin',
      text: '<p>Turuncu bloğun altına <b>rastgele konuma git</b> ekle. 🏁 ile başla. Hayaletin fotoğrafını çek, yeni yerini bul ve tekrar çek.</p>',
      hint: 'Mavi hareket bloğunu aynı tıklama başlığının altına koy. Hayalet bazen ekranın kenarına saklanır.',
      goals: [{ t: 'Hayalet yer değiştirsin', f: a => a.clicks() > 0 && a.uses('gotoRand') && !near(a.sp('Hayalet'),0,12,0) },
        { t: 'İki poz al', f: a => a.clicks('Hayalet') === 2 && a.vars.fotoğraf === 2 }],
      play: photos(2) },
    { ...ghost, ...round, title: 'Gece çekimi',
      text: '<p>🏁 ile süreyi başlat. Hayalete her tıkladığında bir fotoğrafını çekersin. <b>20 saniyede 5 poz</b> yakala. Bir sonraki turda daha hızlı olabilir misin?</p>',
      hint: 'Hayaletin kendisine tıkla. Her fotoğraftan sonra yeni yerini ara.',
      showVars: [],
      goals: [{ t: 'Süre dolmadan beş poz yakala', f: a => {
        if (!a.flagged()) return false;
        if (a.t > 20 || (a.vars.fotoğraf >= 5 && a.clicks('Hayalet') >= 5 && a.uses('gotoRand'))) {
          a.sp('Hayalet').visible = false;
          if (a.t <= 20) a.mem.time = a.t.toFixed(1);
        }
        return !!a.mem.time;
      } }],
      hud: a => !a.flagged() ? ready : a.mem.time ? `📸 5/5 · ${a.mem.time} saniyede tamamladın!` :
        a.t > 20 ? `Süre doldu · ${a.vars.fotoğraf}/5 · 🏁 ile tekrar dene` : `⏱ ${Math.ceil(20 - a.t)} sn  ·  📸 ${a.vars.fotoğraf}/5`,
      play: photos(5) },
  ],
};

// 23A — Gönderen ve alıcı iki ayrı kukla. Aynı klavyede tek ya da iki oyuncu.
const signal = [['flag'], ['wait', R(2, 5)], ['bcast','başla']];
const green = [['recv','başla'], ['next']];
const lights = {
  type: 'scratch', msgs: ['başla'], blocks: ['flag','wait','bcast','recv','next'], reporters: ['rand'],
  setup: { backdrop: 'pist', sprites: [
    sp('Hakem','robo',0,-80,{ scripts: [signal.slice(0,2)] }),
    sp('Işık','sinyal',0,70,{ scripts: [green.slice(0,1)] }),
  ] },
  sol: { Hakem: [signal], Işık: [green] },
};
export const b48 = {
  no: 48, icon: '🚦', color: '#28756f', title: 'Şimşek Yarışı', concept: 'Haber salma ve alma',
  desc: 'Işığı kodla. Tek başına ya da arkadaşınla yarış. Yeşili görünce ilk kim basacak?',
  learned: ['Haberi bir kukla gönderir, başka bir kukla alır.', 'Rastgele bekleme süresi başlangıcı sürpriz yapar.'],
  teacher: 'Bir öğrenci hakem, diğeri ışık olsun. Hakem işaret verince ışık elini kaldırsın. İki oyuncu ancak el kalktıktan sonra alkışlayabilir.',
  steps: [
    { ...lights, edit: 'Hakem', title: 'Hakem işaret versin',
      text: '<p>Hakem 2 ile 5 saniye arasında bekliyor. Bekleme bloğunun altına <b>başla haberini sal</b> ekle. 🏁 ile dene. Işığın neden hâlâ kırmızı olduğunu düşün.</p>',
      hint: 'Sarı haber bloğunu Hakem’e tak. Işığa henüz ne yapacağını söylemedik.',
      goals: [{ t: 'Hakem bekleyip haber göndersin', f: a => a.t >= 1.99 && a.bcast('başla') && a.sp('Işık').frame === 0 &&
        a.sp('Hakem').scripts.some(([hat, wait, send]) => hat.op === 'flag' && wait?.op === 'wait' && wait.args.s?.r === 'rand' && send?.op === 'bcast') }],
      sol: { Hakem: [signal] } },
    { ...lights, edit: 'Işık', keep: true, title: 'Kırmızıdan yeşile',
      text: '<p><b>Işık</b> kuklasındasın. “başla haberini aldığımda” altına <b>sonraki kostüm</b> tak. 🏁 ile çalıştır. Hakemin mesajı ulaşınca ne oluyor?</p>',
      hint: 'Kırmızı ilk kostüm, yeşil ikinci kostüm. Beş saniye kadar bekle.',
      goals: [{ t: 'Haber gelince ışık yeşile dönsün', f: a => a.bcast('başla') && a.sp('Işık').frame === 1 && a.hats('recv','Işık') > 0 }] },
    { ...lights, ...round, edit: 'Işık', title: 'Parmaklar hazır mı?',
      text: '<p>Bir oyuncu <b>A</b>, öbürü <b>D</b> tuşunda beklesin. 🏁 ile başla. Yeşil <b>BAS!</b> yazısını görünce ilk basan kazanır. Erken basarsan 🏁 ile yeniden başla. Tek başınaysan iki tuştan birini seç.</p>',
      hint: 'Tahmin etmeye çalışma. Işığın rengini ve üstündeki yazıyı takip et.',
      pad: ['a','d'], keyLabels: { a: 'A · Mavi', d: 'D · Turuncu' },
      goals: [{ t: 'Yeşilden sonra bir tuşa bas', f: a => {
        if (!a.flagged() || a.mem.early) return false;
        const key = a.keys.find(k => k === 'a' || k === 'd');
        if (key && a.mem.go == null) { a.mem.early = key; a.w.stopAll(); return false; }
        if (a.sp('Işık').frame === 1 && a.bcast('başla')) a.mem.go ??= a.t;
        if (!key) return false;
        a.mem.winner = key === 'a' ? 'Mavi' : 'Turuncu';
        a.mem.delay = (a.t - a.mem.go).toFixed(2);
        return true;
      } }],
      hud: a => !a.flagged() ? ready : a.mem.early ? `${a.mem.early.toUpperCase()} erken bastı! 🏁 ile yeniden başla` :
        a.mem.winner ? `🏆 ${a.mem.winner} kazandı · ${a.mem.delay} sn` : a.mem.go == null ? '🔴 Bekle…' : '🟢 Şimdi bas!',
      play: taps(['a'], 5.7) },
  ],
};

// 26A — Top önce sağa ya da sola açılır, sonra kale çizgisine gelir.
// Her şut için yalnızca bir kez temas denetlenir.
const keeper = [['flag'], ['forever', [['setx', { r: 'mx' }]]]];
const point = [['recv', 'kurtardın'], ['chv', 'kurtarış', 1]];
const pitch = playing => ({ backdrop: 'kale', vars: { kurtarış: 0, şut: 0 }, sprites: [
  sp('Kaleci', 'robo', 0, -110, { size: 120, scripts: [[['flag'], ['forever', []]]] }),
  sp('Top', 'futbol', 0, 130, { locked: true, scripts: playing ? [[['flag'], ['repeat', 5, [
    ['goto', 0, 130], ['show'], ['wait', .5], ['glide', 1.5, R(-178,178), -110],
    ['ife', touch('Kaleci'), [['sound', 'alkis'], ['bcastw', 'kurtardın']], [['sound','boing'], ['glide',.25,{r:'x'},-158]]],
    ['hide'], ['chv','şut',1], ['wait',.7],
  ]]]] : [] }),
  sp('Tabela', 'bayrak', 193, 133, { size: 75, scripts: [point.slice(0,1)] }),
] });
const football = {
  type: 'scratch', blocks: ['flag','forever','setx','recv','chv'], reporters: ['mx'], msgs: ['kurtardın'],
  setup: pitch(true), keep: true, edit: 'Tabela', sol: { Kaleci: [keeper], Tabela: [point] },
  play: Array.from({ length: 74 }, (_, i) => ['fn', .2 + i * .25, w => { w.mouse.x = w.sprite('Top').x; }]),
};
export const b49 = {
  no: 49, icon: '⚽', color: '#138357', title: 'Kale Sende', concept: 'Fare ile kontrol ve skor',
  desc: 'Robo’yu kale çizgisinde yönet. Beş penaltıdan en az üçünü kurtar.',
  learned: ['Farenin x konumu ile kaleciyi çizgide tutarım.', 'Top kaleciye değdiğinde gelen haberle skoru artırırım.'],
  teacher: 'Üçlü gruplar kaleci, top ve tabela rollerini paylaşsın. Top oyuncusu eliyle bir yön göstersin. Kaleci doğru yönü bulunca tabela bir puan saysın.',
  steps: [
    { ...football, keep: false, edit: 'Kaleci', setup: pitch(false), focusBody: true, title: 'Kaleciyi ısındır',
      text: '<p>Kalecinin <b>sürekli tekrarla</b> bloğuna <b>x’i … yap</b> ekle. Kutunun yanındaki ▾ ile <b>fare x</b> seç. 🏁 ile başlat ve fareyi sahada iki yana götür.</p>',
      hint: 'Kaleci sadece sağa ve sola gider. Ekrana dokunuyorsan parmağını saha üzerinde kaydır.',
      goals: [{ t: 'Sol ve sağ direğe yaklaş', f: a => {
        const s = a.sp('Kaleci');
        if (s.x < -140) a.mem.left = true;
        if (s.x > 140) a.mem.right = true;
        return a.mem.left && a.mem.right && s.scripts.some(sc => sc.some(b => b.body?.some(m => m.op === 'setx' && m.args.n?.r === 'mx')));
      } }],
      sol: { Kaleci: [keeper] }, play: [['mouse',-166,-110,1],['mouse',166,-110,2]] },
    { ...football, title: 'Tabelaya bir puan yaz',
      text: '<p>Top kaleciye değerse “kurtardın” haberi gönderiyor. <b>Tabela</b> kuklasında haber bloğunun altına <b>kurtarış değişkenini 1 değiştir</b> ekle. 🏁 ile başla ve topun önüne geç.</p>',
      hint: 'İmleci topun üstünde tut. Top aşağıya indiğinde Robo tam önünde olsun. Turuncu blokta kurtarış seçili mi?',
      goals: [{ t: 'İlk kurtarış tabelada görünsün', f: a => a.bcast('kurtardın') && a.vars.kurtarış === 1 && a.hats('recv','Tabela') > 0 }] },
    { ...football, ...round, title: 'Penaltı finali', showVars: [],
      text: '<p>🏁 ile maçı başlat. Fareyi ya da parmağını sağa sola kaydırarak topu takip et. <b>Beş şuttan en az üçünü</b> kurtar. Topu kaçırırsan bir sonraki şuta hazırlan.</p>',
      hint: 'Topun hangi tarafa açıldığını izle. Aşağıya vardığında Robo ile aynı hizada olmalı.',
      goals: [{ t: 'Maç sonunda en az üç kurtarış', f: a => {
        if (Math.abs(a.sp('Kaleci').x) > 5) a.mem.moved = true;
        return a.mem.moved && a.vars.şut === 5 && a.vars.kurtarış >= 3 && a.w.log.bcasts.filter(m => m === 'kurtardın').length >= 3;
      } }],
      hud: a => !a.flagged() ? ready : a.vars.şut < 5 ? `⚽ Şut ${a.vars.şut+1}/5  ·  🧤 ${a.vars.kurtarış} kurtarış` :
        `🧤 ${a.vars.kurtarış}/5 · ${!a.mem.moved ? 'Kaleciyi hareket ettirerek tekrar dene' : a.vars.kurtarış >= 3 ? 'Kupa senin!' : '🏁 ile tekrar dene'}` },
  ],
};

// 30A — Yanlış cevapta anahtar sayısı korunur. Anahtar haberi işlenmeden
// sonraki kilide geçilmemesi için gönderici alıcının bitmesini bekler.
const sum = { r: 'op', o: '+', a: V('a'), b: V('b') };
const correct = cmp({ r: 'answer' }, '=', sum);
const lock = body => [['flag'], ['until', cmp(V('anahtar'), '=', 3), [
  ['setv','a',R(2,9)], ['setv','b',R(1,9)],
  ['ask', 'a + b kaç?'],
  ['ife', correct, body, [['sayFor', 'Bir daha dene!', 1]]],
]]];
const sendKey = lock([['bcastw','anahtar']]);
const countKey = [['recv','anahtar'], ['chv','anahtar',1]];
const openChest = [['flag'], ['waitUntil', cmp(V('anahtar'), '=', 3)], ['next'], ['sound', 'kazandin']];
const chest = start => ({ backdrop: 'kasa', vars: { anahtar: start, a: 0, b: 0 }, sprites: [
  sp('Robo','robo',-96,-15,{ scripts: [lock([])] }),
  sp('Sandık','sandik',64,-46,{ scripts: [openChest, countKey.slice(0,1)] }),
] });
// İlk denemede yıldız mesajı alıp soru döngüsünü durdurur.
const preview = chest(2);
preview.sprites.push(sp('Yıldız','yildiz',64,32,{ locked: true, visible: false,
  scripts: [[['recv','anahtar'], ['show'], ['stop']]] }));
const unlock = {
  type: 'scratch', blocks: ['flag','until','setv','ask','ife','sayFor','bcastw','recv','chv','waitUntil','next','sound'],
  reporters: ['var','answer','op','rand'], conds: ['cmp'], msgs: ['anahtar'], edit: 'Sandık',
  answers: w => String(w.vars.a + w.vars.b),
  sol: { Robo: [sendKey], Sandık: [openChest, countKey] },
};
export const b50 = {
  no: 50, icon: '🗝️', color: '#8b5098', title: 'Kristal Mağarasının Sırrı', concept: 'Toplama ve koşul',
  desc: 'Sandığın şifresi her turda değişiyor. Üç anahtarı topla, kristali ortaya çıkar.',
  learned: ['Cevabımı iki değişkenin toplamıyla karşılaştırırım.', 'Doğru cevap geldiğinde bir anahtar kazanırım.'],
  teacher: 'İki öğrenci parmaklarıyla birer sayı göstersin. Üçüncü öğrenci toplamı söylesin. Her doğru cevapta sınıf bir anahtar çizsin.',
  steps: [
    { ...unlock, setup: preview, edit: 'Robo', focusBody: true, shortlist: ['bcastw','sayFor'], title: 'Doğru cevabı sandığa bildir',
      text: '<p>Robo cevabını <b>a + b</b> ile karşılaştırıyor. <b>Eğer</b> bloğunun ilk boşluğuna <b>anahtar haberini sal ve bekle</b> ekle. 🏁 ile başla. Soldaki a ve b sayılarını topla, yaz ve Enter’a bas.</p>',
      hint: 'Mor “Bir daha dene!” yanlış cevap içindir. Sarı haber üstteki doğru cevap kısmına girmeli. Haber gidince yıldız görünür. Sandığı bir sonraki adımda bağlayacağız.',
      goals: [{ t: 'Doğru cevapta anahtar haberi gönder', f: a => a.bcast('anahtar') && a.sp('Robo').scripts.some(sc =>
        sc.some(b => b.body?.some(rule => rule.op === 'ife' && rule.body.some(m => m.op === 'bcastw')))) }],
      sol: { Robo: [sendKey] } },
    { ...unlock, keep: true, setup: chest(2), shortlist: ['chv','setv'], title: 'Son anahtarı tak',
      text: '<p>İki anahtar hazır. <b>Sandık</b> kuklasındaki “anahtar haberini aldığımda” altına <b>anahtar değişkenini 1 değiştir</b> tak. 🏁 ile çalıştır ve bir toplamı doğru bil. Sandık açıldı mı?</p>',
      hint: 'Turuncu bloğun değişkeni anahtar olmalı. 2’ye 1 eklersen 3 olur. Yanlış cevapta yeni sayılar gelir.',
      goals: [{ t: 'Üçüncü anahtarla sandık açılsın', f: a => a.bcast('anahtar') && a.vars.anahtar === 3 && a.sp('Sandık').frame === 1 }] },
    { ...unlock, ...round, setup: chest(0), title: 'Kristali bul',
      text: '<p>Bu kez anahtarın yok. 🏁 ile başla. Ekrandaki iki sayıyı topla, cevabını yaz ve ✔ düğmesine bas. Her doğru cevap bir anahtar verir. Yanlış cevapta anahtarların sende kalır.</p>',
      hint: 'Önce büyük sayıyı aklında tut. Küçük sayı kadar ileri say. Her soruda yeni sayılara bak.',
      goals: [{ t: 'Üç doğru cevapla kristali bul', f: a => a.w.log.answers.length >= 3 && a.vars.anahtar === 3 && a.sp('Sandık').frame === 1 }],
      hud: a => !a.flagged() ? ready : a.vars.anahtar === 3 ? '💎 Kristal senin!' :
        `🗝️ ${a.vars.anahtar}/3  ·  ${a.w.asking ? a.vars.a + ' + ' + a.vars.b + ' = ?' : 'Yeni kilit geliyor…'}` },
  ],
};

// 16A — Tuş olayı ve süzülme ile iki şeritli yarış
const gas = [[['key', 'right'], ['chx', 40]]];
const rival = [[['flag'], ['glide', 8, 180, -60]]];
const sprint = {
  type: 'scratch', pad: ['right'], keyLabels: { right: 'GAZ  →' }, blocks: ['key','chx','flag','glide'],
  setup: { backdrop: 'sprint', sprites: [
    sp('Mavi', 'maviAraba', -180, 60), sp('Kırmızı', 'kirmiziAraba', -180, -60),
  ] },
};
const hasGas = a => a.sp('Mavi').scripts.some(([k,m]) =>
  k.op === 'key' && k.args.key === 'right' && m?.op === 'chx' && +m.args.n === 40);
const raceCode = { Mavi: gas, Kırmızı: rival };
const finish = a => a.sp('Mavi').x >= 180 && a.sp('Mavi').y === 60;
export const b51 = {
  no: 51, icon: '🏎️', color: '#185fc2', title: 'Araba Yarışı', concept: 'Tuşlar ve süzülme',
  desc: 'Mavi arabaya gaz pedalı ekle, kırmızı rakibini kodla ve piste çık!',
  learned: ['Sağ okla x değerini artırdım.', 'Aynı yolu daha kısa sürede süzülen araba daha hızlı gider.'],
  teacher: 'Yarıştan sonra kırmızı arabanın süresini 8 yerine 5 saniye yapın. Hangi araba hızlandı?',
  steps: [
    { ...sprint, noFlag: true, edit: 'Mavi', title: 'Gaz pedalını yap',
      text: '<p>Mavi arabada <b>sağ ok tuşuna basılınca</b> bloğunun altına <b>x’i 40 değiştir</b> ekle. Sağ oka 9 kez basıp bitişe ulaş.</p>',
      hint: 'Başlangıç −180, bitiş +180. Her basışta 40 birim ilerle.',
      goals: [{ t: 'Sağ ok 40 birim ilerletsin', f: hasGas }, { t: 'Mavi bitişe ulaşsın', f: finish }],
      sol: { Mavi: gas }, play: taps(Array(9).fill('right')) },
    { ...sprint, keep: true, edit: 'Kırmızı', title: 'Rakibini kodla',
      text: '<p>Kırmızı arabada <b>bayrağa tıklanınca</b> bloğunun altına <b>8 saniyede x: 180 y: −60 konumuna süzül</b> ekle. 🏁 ile dene.</p>',
      hint: 'Alt şeritte kalmak için y değerini −60 yap. Bitişe kadar bekle.',
      goals: [{ t: 'Kırmızı 8 saniyede bitişe gelsin', f: a => a.sp('Kırmızı').scripts.some(([h,g]) =>
        h.op === 'flag' && g?.op === 'glide' && +g.args.s === 8 && +g.args.x === 180 && +g.args.y === -60) &&
        a.t >= 7.99 && near(a.sp('Kırmızı'), 180, -60) }],
      sol: raceCode },
    { ...sprint, ...round, edit: 'Mavi', title: 'Büyük yarış',
      text: '<p>🏁 Oyna’ya bas. Kırmızı araba bitişe gelmeden <b>sağ oka 9 kez</b> bas!</p>',
      hint: 'Ekrandaki sağ oku da kullanabilirsin. Yeni yarış için 🏁 Oyna’ya bas.',
      goals: [{ t: 'Mavi önce bitirsin', f: a => {
        if (!a.flagged()) return false;
        if (a.mem.finishTime) return !!a.mem.win;
        if (a.t >= 8 || a.sp('Kırmızı').x >= 180) a.mem.lost = true;
        if (!a.mem.lost && finish(a) && hasGas(a)) a.mem.win = a.t.toFixed(2);
        if (a.mem.lost || a.mem.win) a.mem.finishTime = a.t;
        return !!a.mem.win;
      } }],
      hud: a => !a.flagged() ? 'Mavi sensin  •  Başlamak için Oyna’ya bas' :
        a.mem.win ? '🏆 Kazandın!  ' + a.mem.win.replace('.', ',') + ' sn' : a.mem.lost ? 'Kırmızı kazandı  •  Yeniden dene' :
        '→ Gaz  ·  ' + Math.max(0, Math.ceil((180 - a.sp('Mavi').x) / 40)) + ' basış kaldı',
      sol: raceCode, play: taps(Array(9).fill('right')) },
  ],
};
