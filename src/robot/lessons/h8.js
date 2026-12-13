// 8. hafta: sor ve cevapla, matematik işlemleri, klonlar, uzay savaşçısı oyunu
import { addPractice, prepare, withCode, sp, blk, shape } from './sh.js';

const V = (v) => ({ r: 'var', v });
const R = (a, b) => ({ r: 'rand', a, b });
const ANS = { r: 'answer' };
const OP = (a, o, b) => ({ r: 'op', o, a, b });
const J = (a, b) => ({ r: 'join', a, b });
const touch = (o) => ({ k: 'touch', o });
const key = (k) => ({ k: 'key', key: k });
const cmp = (a, op, b) => ({ k: 'cmp', a, op, b });
const has = (a, name, s) => JSON.stringify(a.w.sprite(name)?.scripts || []).includes(s);
const visibleCount = (a, name) => a.w.sprites.filter((s) => s.name === name && s.isClone && s.visible).length;

const ASK_BLOCKS = ['flag', 'click', 'ask', 'sayFor', 'say', 'thinkFor', 'if', 'ife', 'until', 'repeat', 'setv', 'chv', 'wait', 'sound', 'next', 'bcast', 'recv', 'stop'];

export const b29 = {
  icon: '💬', color: '#5cb1d6', title: 'Sor ve Cevapla', concept: 'Girdi (cevap)',
  desc: 'Kuklalar soru sorsun, sen yaz! Cevaba göre konuşan karakterler ve bilgi yarışmaları yap.',
  learned: ['“… diye sor ve bekle” bloğu sahnede bir yazı kutusu açar ve cevabı bekler.', 'Yazılan cevap “cevap” bloğunda saklanır.', 'Cevabı “eğer” ile karşılaştırarak doğru-yanlış kontrolü yapabiliriz.'],
  teacher: '<b>Canlı bilgi yarışması:</b> Bir öğrenci “sunucu kukla” olsun ve önceden yazılmış soruları sorsun. Cevaba göre “Doğru! +1 puan” ya da “Yanlış” desin; tahtada skor tutulsun. Sonra öğrenciler kendi yarışmalarını Scratch\'te kodlasın ve soruları birbirlerine sorsun.',
  steps: [
    { type: 'story', anim: 'wave', title: 'Kuklalar soru soruyor! 💬',
      text: `<p>Şimdiye kadar hep kuklalar konuştu, sen dinledin. Şimdi sıra sende!</p><p>${blk('sensing', 'Adın ne? diye sor ve bekle')} bloğu sahnenin altında bir <b>yazı kutusu</b> açar. Sen cevabını yazıp ✔\'e basınca program devam eder.</p><p>Yazdığın şey ${blk('sensing', 'cevap')} bloğunda saklanır. Onu bir yazı ya da sayı kutusunun yanındaki <b>▾</b> düğmesinden seçebilirsin.</p>`,
      pics: ['❓', '⌨️', '💬', '✅'] },
    { type: 'scratch', title: 'Tanışalım',
      text: `<p>Yankı oyununa bir selam ekledik. <b>Birleştir</b> bloğunun ikinci kutusunda ▾ ile <b>cevap</b> seç. Bayrağa bas ve adını yaz.</p>`,
      setup: { backdrop: 'cayir', sprites: [sp('Kedi', 'kedi', 0, -60, { scripts: [[['flag'],['ask','Adın ne?'],['sayFor',J('Merhaba ','...'),2]]] })] },
      blocks: ASK_BLOCKS, reporters: ['answer', 'join'],
      goals: [{ t: '“sor ve bekle” kullan', use: 'ask' }, { t: 'Kedi cevabını kullanarak konuşsun', f: (a) => has(a, 'Kedi', '"r":"answer"') && a.w.log.answers[0] && a.w.log.said.some((s) => s.t > 0 && s.text.toLocaleLowerCase('tr').includes(a.w.log.answers[0].toLocaleLowerCase('tr')) && s.text !== 'Adın ne?') }],
      hint: 'Birleştir bloğunun ilk kutusuna Merhaba yaz. İkinci kutusuna ▾ ile cevap bloğunu koy. (🏁 → “Adın ne?” diye sor ve bekle → (birleştir “Merhaba ” (cevap)) de 2 saniye)',
      answers: ['Ali'],
      sol: { Kedi: [[['flag'], ['ask', 'Adın ne?'], ['sayFor', J('Merhaba ', ANS), 2]]] } },
    { type: 'quiz', title: 'Cevap nerede?',
      q: 'Oyuncu soruya “kırmızı” yazdı. Bu yazı nerede saklanır?',
      opts: ['Kostümde', 'Dekorda', '“cevap” bloğunda'], a: 2,
      ok: 'Son yazılan cevap “cevap” bloğunda durur. Yeni bir soru sorulunca yenisiyle değişir.' },
    { type: 'scratch', title: 'Bilgi yarışması',
      text: `<p>Soru ve yanlış cevap hazır. <b>Eğer</b> bloğunun üst boşluğuna “Doğru!” de ve skoru 1 değiştir ekle. Önce başka bir şehir yaz. Sonra tekrar başlatıp Ankara yaz. Puan ne zaman arttı?</p>`,
      setup: { backdrop: 'sahne', vars: { skor: 0 }, sprites: [sp('Robo', 'robo', 0, -60, { size: 120, scripts: [[['flag'],['setv','skor',0],['ask','Türkiye’nin başkenti neresi?'],['ife',cmp(ANS,'=','Ankara'),[],[['sayFor','Tekrar dene!',1]]]]] })] },
      focusBody: true, blocks: ASK_BLOCKS, reporters: ['answer', 'join', 'var'], conds: ['cmp'], condDefault: cmp(ANS, '=', 'Ankara'),
      goals: [{ t: '“eğer … değilse” kullan', use: 'ife' }, { t: 'Doğru cevapta “Doğru” desin', f: (a) => a.said('doğru', 'Robo') }, { t: 'Doğru cevapta skor artsın', f: (a) => a.vars.skor === 1 && a.w.answer.trim().toLocaleLowerCase('tr') === 'ankara' }],
      hint: 'Eğer … değilse bloğunu al. Koşula karşılaştır koy: sol tarafa cevap, sağ tarafa Ankara. İçine “Doğru!” de ve skoru 1 değiştir.',
      answers: ['ankara'],
      sol: { Robo: [[['flag'], ['setv', 'skor', 0], ['ask', 'Türkiye\'nin başkenti neresi?'], ['ife', cmp(ANS, '=', 'Ankara'), [['sound', 'kazandin'], ['sayFor', 'Doğru! 🎉', 2], ['chv', 'skor', 1]], [['sayFor', 'Yanlış, cevap Ankara', 2]]]]] } },
    { type: 'scratch', bonus: true, keep: true, title: 'Üç soruluk yarışma 🏆',
      text: `<p>İki soru hazır. İkinci koşulun dışına <b>Gökyüzü ne renk?</b> sorusunu ekle. Cevap mavi ise puanı artır. En sonda “Puanın” yazısı ile skoru birleştirip söyle. En az iki soruyu doğru cevapla.</p>`,
      setup: { backdrop: 'sahne', vars: { skor: 0 }, sprites: [sp('Robo', 'robo', 0, -60, { size: 120 })] },
      blocks: ASK_BLOCKS, reporters: ['answer', 'join', 'var'], conds: ['cmp'], condDefault: cmp(ANS, '=', ''),
      goals: [{ t: 'En az üç soru sor', f: (a) => a.w.log.answers.length >= 3 }, { t: 'En az 2 doğru cevapla', f: (a) => a.vars.skor >= 2 }, { t: 'Sonunda puanı söylesin', f: (a) => a.said('puan', 'Robo') && has(a, 'Robo', '"r":"join"') && a.w.log.said.some(s => s.text.includes(String(a.vars.skor))) }],
      hint: `Son “eğer”in alt kenarına tıkla. Konuşma bloğunda ▾ ile birleştir seç. İlk kutuya “Puanın ” yaz, ikincide skor seç.`,
      answers: ['Ankara', '7', 'mavi'],
      sol: { Robo: [[['flag'], ['setv', 'skor', 0],
        ['ask', 'Türkiye\'nin başkenti?'], ['if', cmp(ANS, '=', 'Ankara'), [['chv', 'skor', 1]]],
        ['ask', '3 + 4 kaç eder?'], ['if', cmp(ANS, '=', 7), [['chv', 'skor', 1]]],
        ['ask', 'Gökyüzü ne renk?'], ['if', cmp(ANS, '=', 'mavi'), [['chv', 'skor', 1]]],
        ['sayFor', J('Puanın: ', V('skor')), 2]]] } },
    { type: 'scratch', title: '⭐ Bonus: Şifreli kapı 🔐',
      text: `<p>Robo bir kapı bekçisi. Doğru şifre yazılana kadar sormaya devam etsin: ${blk('control', '… olana kadar tekrarla')} [şifre nedir? diye sor]. Şifre <b>açıl susam</b>. Şifre doğru olunca “Kapı açıldı!” desin.</p>`,
      setup: { backdrop: 'gece', sprites: [sp('Robo', 'robo', 0, -60, { size: 120 })] },
      blocks: ASK_BLOCKS, reporters: ['answer', 'join'], conds: ['cmp'], condDefault: cmp(ANS, '=', 'açıl susam'),
      goals: [{ t: '“… olana kadar tekrarla” kullan', use: 'until' }, { t: 'Yanlış şifrede tekrar sorsun', f: (a) => a.w.log.answers.length >= 2 }, { t: 'Doğru şifrede “Kapı açıldı!” desin', f: (a) => a.said('açıldı', 'Robo') }],
      hint: 'Tekrarla bloğunun koşulu: cevap = açıl susam. Bloğun içinde şifreyi sor. Şifre doğruysa blok kendiliğinden biter.',
      answers: ['1234', 'robo', 'Açıl susam'],
      sol: { Robo: [[['flag'], ['until', cmp(ANS, '=', 'açıl susam'), [['ask', 'Şifre nedir?']]], ['sound', 'zil'], ['sayFor', 'Kapı açıldı!', 2]]] } },
    { type: 'scratch', title: '⭐ Kendi yarışman',
      text: '<p>Kendi bilgi yarışmanı yap: en az 3 soru, skor ve sonunda puan. İstersen yanlış cevapta “boing” sesi çal! Arkadaşına oynat. Hazır olunca ✔ Bitirdim.</p>',
      setup: { backdrop: 'sahne', vars: { skor: 0 }, sprites: [sp('Kedi', 'kedi', -60, -60)] },
      blocks: ASK_BLOCKS.concat(['backdrop', 'glide', 'goto']), reporters: ['answer', 'join', 'var', 'rand'], conds: ['cmp'], library: true, free: true,
      goals: [{ t: 'En az üç soru', f: (a) => a.count('ask') >= 3 }, { t: 'Skor tut', use: 'chv' }],
      answers: ['a', 'b', 'c'],
      sol: { Kedi: [[['flag'], ['setv', 'skor', 0], ...['a', 'b', 'c'].flatMap((x) => [['ask', 'Soru?'], ['if', cmp(ANS, '=', x), [['chv', 'skor', 1]]]])]] } },
  ],
};

const MATH_BLOCKS = ['flag', 'ask', 'sayFor', 'say', 'setv', 'chv', 'repeat', 'if', 'ife', 'wait', 'clear', 'down', 'up', 'move', 'turnR', 'goto', 'point', 'pcolor', 'sound'];

export const b30 = {
  icon: '➗', color: '#59c059', title: 'Matematik İşlemleri', concept: 'Operatörler',
  desc: 'Önce 3 ile 4’ü topla. Sonra kendi sayılarını girip Robo ile toplama oyunu oyna.',
  learned: ['Yeşil işlem blokları (+ − × ÷) iki sayıyla hesap yapar.', 'İşlem bloklarının içine değişken ve rastgele sayı konabilir.', 'Bilgisayar matematiği çok hızlı yapar; oyunlar ve çizimler bu hesaplarla çalışır.'],
  teacher: '<b>İnsan hesap makinesi:</b> İki öğrenci “a” ve “b” kutusu olsun (ellerinde sayı kartları). Üçüncü öğrenci “işlem bloğu”: kartlara bakıp sonucu söyler. Sonra kartlar rastgele çekilsin. Ders sonunda çokgen çizimiyle “360 ÷ kenar sayısı” kuralını hatırlatın. ⭐ Bonus adımlar (Matematik oyunu, spiral, çokgen) isteğe bağlıdır; zorlanan öğrenci atlayabilir.',
  steps: [
    { type: 'story', anim: 'think', title: 'Bilgisayar bir hesap ustası 🧮',
      text: `<p>Yeşil işlem blokları hesap yapar: ${blk('operators', '( ) + ( )')} ${blk('operators', '( ) − ( )')} ${blk('operators', '( ) × ( )')} ${blk('operators', '( ) ÷ ( )')}</p><p>Bir sayı kutusunun yanındaki <b>▾</b> düğmesinden <b>işlem</b>'i seç; açılan yeşil bloktaki işareti (+ − × ÷) değiştirebilirsin. İçine değişken ya da cevap da koyabilirsin!</p>`,
      pics: ['➕', '➖', '✖️', '➗', '🟰'] },
    { type: 'scratch', title: 'Sayıları söyle',
      text: '<p>Robo ekrana <b>(3 + 4)</b> işleminin sonucunu söylesin.</p>',
      setup: { backdrop: 'sahne', sprites: [sp('Robo', 'robo', 0, -60, { size: 120 })] },
      blocks: MATH_BLOCKS, reporters: ['op'],
      goals: [{ t: 'İşlem bloğu kullan', f: (a) => has(a, 'Robo', '"r":"op"') }, { t: 'Robo “7” desin', f: (a) => a.w.log.said.some((s) => s.text === '7') }],
      hint: '🏁 → (3 + 4) de 2 saniye. Yazı kutusunun yanındaki ▾ ile işlem bloğunu seç.',
      sol: { Robo: [[['flag'], ['sayFor', OP(3, '+', 4), 2]]] } },
    { type: 'scratch', title: 'Toplama makinesi',
      text: `<p>İlk cevap <b>a</b> kutusuna, ikinci cevap <b>b</b> kutusuna gidiyor. En alttaki toplamada 0 yerine ▾ ile <b>b</b> seç. Bayrağa bas. Önce 5, sonra 7 yaz. Robo kaç dedi?</p>`,
      setup: { backdrop: 'sahne', vars: { a: 0, b: 0 }, sprites: [sp('Robo', 'robo', 0, -60, { size: 120, scripts: [[['flag'],['ask','Bir sayı söyle'],['setv','a',ANS],['ask','Bir sayı daha'],['setv','b',ANS],['sayFor',OP(V('a'),'+',0),2]]] })] },
      blocks: MATH_BLOCKS, reporters: ['op', 'answer', 'join', 'var'],
      hint: 'Önce a\'yı cevap yap, sonra b\'yi cevap yap. En sonda a ile b\'yi topla. (Örnek: 5 ve 7 yazınca 12 çıkmalı.)',
      goals: [{ t: 'İşlem bloğu kullan', f: (a) => has(a, 'Robo', '"r":"op"') }, { t: '5 ve 7 için “12” desin', f: (a) => a.vars.a == 5 && a.vars.b == 7 && a.w.log.said.some(s => /\b12\b/.test(s.text)) }],
      answers: ['5', '7'],
      sol: { Robo: [[['flag'], ['ask', 'Bir sayı söyle'], ['setv', 'a', ANS], ['ask', 'Bir sayı daha'], ['setv', 'b', ANS], ['sayFor', J('Toplam: ', OP(V('a'), '+', V('b'))), 2]]] } },
    { type: 'quiz', title: 'Hesapla',
      q: 'Robo önce 4, sonra 3 duydu. İlk cevabı a, ikinciyi b kutusuna koydu. <b>a + b</b> kaç eder?',
      opts: ['43', '7', '3'], a: 1, ok: '4 + 3 = 7. İlk cevabı sakladık, böylece ikinci cevap gelince onu unutmadık.' },
    { type: 'scratch', title: 'Tek soru 🎲',
      text: `<p>Bu kez sayıları Robo seçiyor. Sorunun altına <b>eğer</b> koy. “Cevap = a + b” hazır gelir. İçine “Doğru!” de ekle. Bayrağa bas. Sol üstteki sayıları toplayıp sonucu yaz.</p>`,
      setup: { backdrop: 'sahne', vars: { a: 0, b: 0 }, sprites: [sp('Robo', 'robo', 0, -60, { size: 120, scripts: [[['flag'],['setv','a',R(1,10)],['setv','b',R(1,10)],['ask','a + b kaç?']]] })] },
      blocks: MATH_BLOCKS, reporters: ['op', 'rand', 'answer', 'var'], showVars: ['a', 'b'], conds: ['cmp'], condDefault: cmp(ANS, '=', OP(V('a'), '+', V('b'))),
      goals: [{ t: '“rastgele” kullan', f: (a) => has(a, 'Robo', '"r":"rand"') }, { t: 'Cevabı (a + b) ile karşılaştır', f: (a) => has(a, 'Robo', '"k":"cmp"') && has(a, 'Robo', '"r":"op"') }, { t: 'Doğru cevapta “Doğru!” desin', f: (a) => a.said('doğru', 'Robo') }],
      hint: 'a\'yı (rastgele 1 ile 10) yap, b\'yi de öyle yap. Sor. Eğer cevap = (a + b) ise “Doğru!” de.',
      answers: (w) => String(w.vars.a + w.vars.b),
      sol: { Robo: [[['flag'], ['setv', 'a', R(1, 10)], ['setv', 'b', R(1, 10)], ['ask', 'a + b kaç?'], ['if', cmp(ANS, '=', OP(V('a'), '+', V('b'))), [['sayFor', 'Doğru!', 2]]]]] } },
    { type: 'scratch', bonus: true, title: '7\'ler tablosu',
      text: '<p>Kedi 7\'ler çarpım tablosunu söylesin: 7, 14, 21 … 70. <b>sayı</b> değişkenini 1\'den başlat, 10 kez tekrarla [(sayı × 7) de 0.4 saniye, sayıyı 1 değiştir].</p>',
      hint: 'Sayı 1\'den başlasın. Her turda sayı × 7 söylet. Sonra sayıyı 1 artır. 10 kez tekrarla.',
      setup: { backdrop: 'cayir', vars: { sayı: 1 }, sprites: [sp('Kedi', 'kedi', 0, -60)] },
      blocks: MATH_BLOCKS, reporters: ['op', 'join', 'var'],
      goals: [{ t: 'Kedi “7” desin', f: (a) => a.w.log.said.some((s) => s.text === '7') }, { t: 'Kedi “70” desin', f: (a) => a.w.log.said.some((s) => s.text === '70') }],
      sol: { Kedi: [[['flag'], ['setv', 'sayı', 1], ['repeat', 10, [['sayFor', OP(V('sayı'), '*', 7), 0.4], ['chv', 'sayı', 1]]]]] } },
    { type: 'scratch', title: '⭐ Bonus: Matematik oyunu 🎲',
      text: '<p>Robo 3 soru sorsun. Her soruda: a\'yı (rastgele 1 ile 10) yap, b\'yi (rastgele 1 ile 10) yap, “a + b kaç?” diye sor. Sayılar sahnenin sol üstünde görünür. <b>Eğer cevap = (a + b)</b> ise “Doğru!” ve skoru artır, değilse “Yanlış”.</p>',
      hint: 'Önce tek soruyu yap, sonra hepsini “3 kez tekrarla” içine al. Skoru en başta 0 yap, en sonda “Skorun: ” ile birleştir.',
      setup: { backdrop: 'sahne', vars: { a: 0, b: 0, skor: 0 }, sprites: [sp('Robo', 'robo', 0, -60, { size: 120 })] },
      blocks: MATH_BLOCKS, reporters: ['op', 'rand', 'answer', 'join', 'var'], showVars: ['a', 'b', 'skor'], conds: ['cmp'], condDefault: cmp(ANS, '=', OP(V('a'), '+', V('b'))),
      goals: [{ t: '“rastgele” kullan', f: (a) => has(a, 'Robo', '"r":"rand"') }, { t: 'Cevabı (a + b) ile karşılaştır', f: (a) => has(a, 'Robo', '"k":"cmp"') && has(a, 'Robo', '"r":"op"') }, { t: 'En az 2 doğru', f: (a) => a.vars.skor >= 2 }],
      answers: (w) => String(w.vars.a + w.vars.b),
      sol: { Robo: [[['flag'], ['setv', 'skor', 0], ['repeat', 3, [['setv', 'a', R(1, 10)], ['setv', 'b', R(1, 10)], ['ask', 'a + b kaç?'], ['ife', cmp(ANS, '=', OP(V('a'), '+', V('b'))), [['sayFor', 'Doğru!', 1], ['chv', 'skor', 1]], [['sayFor', 'Yanlış', 1]]]]], ['sayFor', J('Skorun: ', V('skor')), 2]]] } },
    { type: 'scratch', title: '⭐ Bonus: Büyüyen spiral 🌀',
      text: '<p>Her kenarı bir öncekinden biraz uzun bir spiral çiz: <b>uzunluk</b>\'u 5 yap, <b>kalemi bastır</b>; 40 kez tekrarla [(uzunluk) adım git, ↻ 90 derece dön, uzunluğu 5 değiştir].</p>',
      setup: { backdrop: 'beyaz', vars: { uzunluk: 5 }, sprites: [sp('Kalem', 'kalem', 0, 0, { rot: 'all' })] },
      hint: 'Uzunluk 5\'ten başlasın. Adım git içine uzunluk değişkenini koy. Her turda uzunluğu 5 artır.',
      blocks: MATH_BLOCKS, reporters: ['op', 'var'], showVars: ['uzunluk'],
      goals: [{ t: '“adım git” içinde değişken kullan', f: (a) => has(a, 'Kalem', '"op":"move","args":{"n":{"r":"var"') }, { t: 'En az 40 çizgi çiz', f: (a) => a.lines.length >= 40 }],
      sol: { Kalem: [[['flag'], ['clear'], ['goto', 0, 0], ['point', 90], ['setv', 'uzunluk', 5], ['down'], ['repeat', 40, [['move', V('uzunluk')], ['turnR', 90], ['chv', 'uzunluk', 5]]]]] } },
    { type: 'scratch', title: '⭐ Sihirli çokgen',
      text: '<p>Kalem kaç kenarlı bir şekil çizeceğini sorsun. Sonra <b>kalemi bastır</b> ve (cevap) kez tekrarla [80 adım git, ↻ (360 ÷ cevap) dön]. <b>3, 4 ya da 6</b> yaz: 3 yazınca üçgen, 4 yazınca kare, 6 yazınca altıgen çıkar!</p>',
      hint: 'Dön bloğunun içine yeşil bölme bloğunu koy: 360 ÷ cevap. Tekrar sayısına da cevap yaz.',
      setup: { backdrop: 'beyaz', sprites: [sp('Kalem', 'kalem', -40, 80, { rot: 'all' })] },
      blocks: MATH_BLOCKS, reporters: ['op', 'answer', 'var'],
      goals: [{ t: '360 ÷ cevap hesabını kullan', f: (a) => has(a, 'Kalem', '"o":"/"') }, { t: 'Yazdığın kenar sayısı kadar çizgiyle şekli kapat', f: (a) => { const s = shape(a.lines); return s.closed && [3, 4, 6].includes(s.n) && s.n === +a.w.answer; } }],
      answers: ['6'],
      sol: { Kalem: [[['flag'], ['clear'], ['goto', -40, 80], ['point', 90], ['ask', 'Kaç kenar?'], ['down'], ['repeat', ANS, [['move', 80], ['turnR', OP(360, '/', ANS)]]]]] } },
  ],
};

const CLONE_BLOCKS = ['flag', 'click', 'cloneStart', 'clone', 'delClone', 'forever', 'repeat', 'until', 'if', 'wait', 'goto', 'gotoRand', 'glide', 'move', 'chy', 'turnR', 'point', 'bounce', 'show', 'hide', 'size', 'chsize', 'color', 'next', 'sound'];

export const b31 = {
  icon: '👯', color: '#e67e22', title: 'Klonlar', concept: 'Klon',
  desc: 'Bir kuklanın kopyalarını yap: kar yağdır, balık sürüsü oluştur, havai fişek patlat!',
  learned: ['Klon, bir kuklanın oyun sırasında oluşturulan kopyasıdır.', 'Her klon “klon olarak başladığımda” betiğini kendi başına çalıştırır.', 'İşi biten klonlar “bu klonu sil” ile silinmelidir.'],
  teacher: '<b>Fotokopi oyunu:</b> Bir öğrenci “asıl kukla” olsun ve elinde bir görev kartı tutsun (“tahtaya git, el salla, yerine dön”). “Klon oluştur!” dediğinizde başka bir öğrenci aynı kartı alıp görevi yapsın. Görev bitince oturur (klonu sil). Aynı anda birçok klonun çalışabildiğini gösterin.',
  steps: [
    { type: 'story', anim: 'dance', title: 'Kuklanın fotokopisi 👯',
      text: `<p><b>Klon</b>, kuklanın kopyasıdır. Kuklaya tıkla, bir kopyası çıksın! Kopya kendi kendine çalışır. İşi bitince <b>bu klonu sil</b>.</p><p>${blk('control', 'kendim klonunu oluştur')} → kuklanın bir kopyasını yapar<br>${blk('control', 'klon olarak başladığımda', 1)} → her klon bu betiği çalıştırır<br>${blk('control', 'bu klonu sil')} → işi biten klon kaybolur</p><p class="mut">Asıl kuklayı genellikle <b>gizleriz</b>; sahnede sadece klonlar dolaşır.</p>`,
      pics: ['❄️', '❄️', '❄️', '❄️', '👯'] },
    { type: 'scratch', title: 'Tıkla, çoğalsın! ❤️',
      text: `<p>Bu kez kopyalar farklı yerlere gitsin. <b>Klon olarak başladığımda</b> altına rastgele konuma git, sonra renk etkisini değiştir ekle. Ortadaki kalbe üç kez tıkla.</p>`,
      setup: { backdrop: 'sahne', sprites: [sp('Kalp', 'kalp', 0, 0, { size: 150, scripts: [[['click'],['clone','kendim']],[['cloneStart']]] })] },
      blocks: CLONE_BLOCKS, reporters: ['rand'], noFlag: true,
      goals: [{ t: 'Tıklanınca klon oluştur', f: (a) => a.hats('click') > 0 && a.uses('clone') }, { t: 'En az 3 klon yap', f: (a) => a.w.log.clones >= 3 }, { t: 'Bir klon yeni yerinde renk değiştirsin', f: (a) => a.w.sprites.some((s) => s.isClone && s.effect !== 0 && (s.x !== 0 || s.y !== 0)) }],
      hint: 'İki betik var. Birincisi: Kalp tıklanınca kendi klonunu oluştur. İkincisi: klon olarak başladığımda rastgele konuma git ve rengini değiştir.',
      sol: { Kalp: [[['click'], ['clone', 'kendim'], ['sound', 'pop']], [['cloneStart'], ['gotoRand'], ['color', R(10, 150)], ['size', 80]]] },
      play: [0.3, 0.8, 1.3].map((t) => ['click', 'Kalp', t]) },
    { type: 'quiz', title: 'Klon nedir?',
      q: 'Bir kuklanın klonu için hangisi doğru?',
      opts: ['Kuklanın oyun sırasında yapılan kopyasıdır ve kendi başına hareket edebilir', 'Tamamen farklı bir kuklanın adıdır', 'Kuklanın sesidir'], a: 0,
      ok: 'Klonlar asıl kuklanın kostümünü ve kodunu alır ama her biri ayrı hareket eder.' },
    { type: 'scratch', title: 'Balık sürüsü 🐟',
      text: `<p>Altı kopya hazır. Boş döngüye <b>4 adım git</b> ve <b>kenara geldiyse sek</b> ekle. Bayrağa bas. Her balık aynı iki komutu nasıl kullanıyor?</p>`,
      setup: { backdrop: 'deniz', sprites: [sp('Balık', 'balik', 0, 0, { size: 60, scripts: [[['flag'],['hide'],['repeat',6,[['clone','kendim']]]],[['cloneStart'],['gotoRand'],['point',R(1,360)],['show'],['forever',[]]]] })] },
      focusBody: true, blocks: CLONE_BLOCKS, reporters: ['rand'],
      hint: 'İki betik var. Ana betik 6 klon üretir. Klon betiği rastgele konuma gidip yüzer.',
      goals: [{ t: 'En az 6 klon', f: (a) => a.w.log.clones >= 6 }, { t: '6 balık aynı anda yüzsün', f: (a) => visibleCount(a, 'Balık') >= 6 && a.uses('move') && a.uses('bounce') }],
      sol: { Balık: [[['flag'], ['hide'], ['repeat', 6, [['clone', 'kendim']]]], [['cloneStart'], ['gotoRand'], ['point', R(1, 360)], ['show'], ['forever', [['move', 4], ['bounce']]]]] } },
    { type: 'scratch', title: 'Kar yağışı ❄️',
      text: `<p>Kar taneleri hazır. Bayrağa bas. Kenarda birikenleri gördün mü? Durdur. İkinci kodda <b>olana kadar tekrarla</b> bloğunun altına <b>bu klonu sil</b> ekle. Yeniden çalıştır.</p>`,
      setup: { backdrop: 'gece', sprites: [sp('Yıldız', 'yildiz', 0, 170, { size: 50, scripts: [[['flag'],['hide'],['forever',[['clone','kendim'],['wait',0.3]]]],[['cloneStart'],['goto',R(-180,180),135],['point',180],['show'],['until',touch('kenar'),[['move',3]]]]] })] },
      blocks: CLONE_BLOCKS, reporters: ['rand'], conds: ['cmp', 'touch'], condDefault: touch('kenar'),
      goals: [{ t: '“klon olarak başladığımda” kullan', f: (a) => a.hats('cloneStart') > 0 }, { t: 'Aynı anda en az 5 kar tanesi', f: (a) => visibleCount(a, 'Yıldız') >= 5 }, { t: 'Klonlar yere inince silinsin', f: a => a.uses('delClone') && a.w.log.clones > a.w.sprites.filter(s => s.isClone).length && a.t > 3 }],
      hint: `Silme bloğu döngünün dışında kalsın. İçine koyarsan kar tanesi ilk adımında kaybolur.`,
      sol: { Yıldız: [[['flag'], ['hide'], ['forever', [['clone', 'kendim'], ['wait', 0.3]]]], [['cloneStart'], ['goto', R(-180, 180), 135], ['point', 180], ['show'], ['until', touch('kenar'), [['move', 3]]], ['delClone']]] } },
    { type: 'scratch', title: '⭐ Havai fişek 🎆',
      text: '<p>Yıldıza tıklanınca 12 klon oluştursun. Her klon rastgele bir yöne dönsün, 15 kez tekrarla [8 adım git, rengi değişsin], sonra silinsin. Patlama gibi!</p>',
      setup: { backdrop: 'gece', sprites: [sp('Yıldız', 'yildiz', 0, 0, { size: 60 })] },
      blocks: CLONE_BLOCKS, reporters: ['rand'], noFlag: true,
      goals: [{ t: 'En az 12 klon', f: (a) => a.w.log.clones >= 12 }, { t: 'Klonlar silinsin', use: 'delClone' }],
      sol: { Yıldız: [[['click'], ['repeat', 12, [['clone', 'kendim']]]], [['cloneStart'], ['point', R(-180, 180)], ['repeat', 15, [['move', 8], ['color', 10]]], ['delClone']]] },
      play: [['click', 'Yıldız', 0.5]] },
  ],
};

// --- Uzay savaşçısı (proje) ---
const WAR_SETUP = { backdrop: 'uzay', vars: { skor: 0 }, sprites: [sp('Göktaşı', 'asteroit', 0, 170, { rot: 'all', size: 80, visible: false }), sp('Lazer', 'lazer', 0, -100, { visible: false }), sp('Roket', 'roket', 0, -140, { dir: 0, rot: 'all' })] };
const WAR_BLOCKS = ['flag', 'key', 'cloneStart', 'clone', 'delClone', 'forever', 'until', 'if', 'wait', 'goto', 'gotoRand', 'move', 'gotoT', 'chx', 'chy', 'turnR', 'show', 'hide', 'sound', 'sayFor', 'stop', 'setv', 'chv', 'point'];
const ROCKET = [[['flag'], ['goto', 0, -140], ['point', 0], ['forever', [['if', key('left'), [['chx', -6]]], ['if', key('right'), [['chx', 6]]]]]]];
const FIRE = [['key', 'space'], ['clone', 'Lazer']];
const LASER = [[['flag'], ['hide']], [['cloneStart'], ['gotoT', 'Roket'], ['show'], ['until', touch('kenar'), [['chy', 12]]], ['delClone']]];
const rockClone = (hit) => [['cloneStart'], ['goto', R(-165, 165), 135], ['point', 180], ['show'], ['until', touch('kenar'), [['move', 3], ...hit]], ['delClone']];
const ROCK_SPAWN = [['flag'], ['hide'], ['setv', 'skor', 0], ['forever', [['clone', 'kendim'], ['wait', 1]]]];
const HIT = [['if', touch('Lazer'), [['chv', 'skor', 1], ['sound', 'pop'], ['delClone']]]];
const CRASH = [[['flag'], ['forever', [['if', touch('Göktaşı'), [['sound', 'boing'], ['sayFor', 'Oyun bitti!', 1], ['stop']]]]]]];
// Test: roketi bir göktaşı klonunun altına getirip ateş eder
const aim = Array.from({ length: 40 }, (_, i) => ['fn', 1 + i * 0.4, (w) => { const c = w.sprites.find((s) => s.name === 'Göktaşı' && s.isClone && s.y > 0); if (c) { w.sprite('Roket').x = c.x; w.keyDown('space'); w.keyUp('space'); } }]);

export const b32 = {
  icon: '👾', color: '#7c3aed', title: 'Oyun 4: Uzay Savaşçısı', concept: 'Klonlarla oyun',
  desc: 'Klonlarla tam bir atari oyunu: roketinle lazer at, yağan göktaşlarını vur, puan topla!',
  learned: ['Klonlar mermi, düşman, yağmur gibi çok sayıda nesne için kullanılır.', 'Bir kukla başka bir kuklanın klonunu oluşturabilir (roket → lazer).', 'Büyük bir oyun küçük adımlarla, her adım denenerek yapılır.'],
  teacher: '<b>Oyun fuarı:</b> Bu son oyunla birlikte öğrencilerin dört oyunu oldu. Sınıfça bir “oyun salonu” düzenleyin: bilgisayarlar açık kalsın, öğrenciler dolaşıp birbirinin oyununu oynasın ve en yüksek skoru tahtaya yazsın. Gerçek Scratch\'te bu oyunu paylaşmak isteyenlere yardım edin. Sertifika, 4. adımdan sonra ⭐ bonus görev yapılmadan da alınabilir; “Dikkat, çarpışma!” isteğe bağlıdır.',
  steps: [
    { type: 'story', anim: 'wave', title: 'Son büyük oyun! 👾',
      text: '<p>Uzayda göktaşı yağmuru var! Roketinle <b>sağa-sola</b> gidip <b>boşluk</b> tuşuyla lazer atacaksın.</p><ol class="tips"><li>Lazerler ve göktaşları <b>klon</b> olacak.</li><li>Lazer göktaşına değerse puan kazanırsın.</li><li>⭐ Bonus görevde göktaşı rokete değerse oyun biter.</li></ol>',
      pics: ['🚀', '🔫', '☄️', '💥', '🏆'] },
    { type: 'scratch', title: '1. adım: Roket hareketi',
      text: `<p>Labirentteki sağ ve sol okları hatırla. Sol ok hazır. Aynı döngüye sağ ok için <b>eğer</b> ekle. İçine <b>x’i 6 değiştir</b> koy. Bayrağa bas ve sağa git.</p>`,
      hint: 'İki eğer bloğu koy. Biri sol ok, biri sağ ok. İçlerine “x\'i … değiştir” bloğunu koy.',
      setup: withCode(WAR_SETUP,'Roket',[[['flag'],['goto',0,-140],['point',0],['forever',[['if',key('left'),[['chx',-6]]]]]]]), blocks: WAR_BLOCKS, reporters: ['rand', 'var'], conds: ['key', 'touch', 'cmp'], condDefault: key('left'), edit: 'Roket',
      goals: [{ t: 'Sol ve sağ için iki “eğer”', f: (a) => has(a, 'Roket', '"key":"left"') && has(a, 'Roket', '"key":"right"') }, { t: 'Roket sağa gitsin', f: (a) => a.sp('Roket').x > 60 }],
      sol: { Roket: ROCKET }, play: [['hold', 'right', 0.5, 1.5]] },
    { type: 'scratch', title: '2. adım: Lazer at',
      text: `<p>Lazer sekmesinde kopyanın yukarı gitme kodu hazır. <b>Roket</b> sekmesine yeni bir sarı blok ekle. Boşluğu seç. Altına <b>Lazer klonunu oluştur</b> koy. Bayrağa basıp boşluk tuşunu dene.</p>`,
      hint: `Turuncu klon bloğunda “kendim” yazan listeyi açıp Lazer seç. “Kendim” kalırsa hangi kukla çoğalır?`,
      setup: withCode(WAR_SETUP,'Lazer',LASER), blocks: WAR_BLOCKS, reporters: ['rand', 'var'], conds: ['key', 'touch', 'cmp'], condDefault: touch('kenar'), edit: 'Roket', keep: true,
      goals: [{ t: 'Boşluk tuşu ile Lazer klonu oluştur', f: (a) => has(a, 'Roket', '"o":"Lazer"') }, { t: 'Lazer yukarı uçsun', f: (a) => a.w.sprites.some((s) => s.name === 'Lazer' && s.isClone && s.y > 50) }],
      sol: { Roket: [...ROCKET, FIRE], Lazer: LASER }, play: [['tap', 'space', 0.5], ['tap', 'space', 1]] },
    { type: 'scratch', title: '3. adım: Göktaşı yağmuru',
      text: `<p>Kar taneleri gibi her kopya aşağıya iniyor. Yeni kopyalar için boş döngüye <b>kendim klonunu oluştur</b> ve <b>1 saniye bekle</b> ekle. Bayrağa bas. Üç göktaşını aynı anda görebiliyor musun?</p>`,
      hint: 'İki betik var. Ana betik klon üretir. Klon betiği göktaşını düşürür ve en sonda bu klonu siler.',
      setup: withCode(WAR_SETUP,'Göktaşı',[rockClone([]), [['flag'], ['hide'], ['setv','skor',0], ['forever',[]]]]), focusBody:true, blocks: WAR_BLOCKS, reporters: ['rand', 'var'], conds: ['key', 'touch', 'cmp'], condDefault: touch('kenar'), edit: 'Göktaşı', keep: true,
      goals: [{ t: 'Göktaşı klonları oluşsun', f: (a) => a.w.log.clones >= 3 }, { t: 'Aynı anda en az 3 göktaşı', f: (a) => visibleCount(a, 'Göktaşı') >= 3 }],
      sol: { Roket: [...ROCKET, FIRE], Lazer: LASER, Göktaşı: [ROCK_SPAWN, rockClone([])] } },
    { type: 'scratch', title: '4. adım: Vur! 💥', focusBody: 'until',
      text: `<p>Göktaşı sekmesinde <b>3 adım git</b> bloğuna tıkla. Altına <b>eğer Lazer’e dokunuyorsa</b> ekle. İçine sırasıyla skoru 1 değiştir, pop sesi ve <b>bu klonu sil</b> koy.</p><p>Bayrağa bas. Oklarla hizalan ve boşluk tuşuyla üç göktaşı vur.</p>`,
      hint: 'Göktaşı klonu düşerken Lazer\'e dokunuyor mu diye bak. Dokunuyorsa skor + 1 yap ve bu klonu sil.',
      setup: WAR_SETUP, blocks: WAR_BLOCKS, reporters: ['rand', 'var'], conds: ['key', 'touch', 'cmp'], condDefault: touch('Lazer'), edit: 'Göktaşı', keep: true,
      goals: [{ t: 'Lazer çarpışma kuralı yaz', f: (a) => has(a, 'Göktaşı', '"o":"Lazer"') }, { t: '3 göktaşı vur', f: (a) => a.vars.skor >= 3 && a.sounds('pop', 'Göktaşı') >= 3 && a.sp('Göktaşı').scripts.some(sc => sc.some(b => b.body?.some(m => m.args.c?.o === 'Lazer' && m.body?.some(x => x.op === 'delClone')))) }],
      sol: { Roket: [...ROCKET, FIRE], Lazer: LASER, Göktaşı: [ROCK_SPAWN, rockClone(HIT)] }, play: aim, testTime: 20 },
    { type: 'story', anim: 'dance', title: 'Bir atari oyunu yaptın! 🕹️',
      text: '<p>Tebrikler! Klonlarla gerçek bir atari oyunu yaptın. İstersen geri dönüp geliştir:</p><ol class="tips"><li>Göktaşları zamanla hızlansın (hız değişkeni!).</li><li>3 can ekle.</li><li>Skor 20 olunca “Kazandın!” haberi salınsın.</li></ol><p>Ve… bütün eğitimi bitirdin! 🎓 Bitirince <b>sertifikanı</b> alabilirsin: adını yaz ve yazdır! 🏅</p>' },
    { type: 'scratch', title: '⭐ Bonus: Dikkat, çarpışma!',
      text: '<p>Rokete yeni bir betik: 🏁 → sürekli tekrarla [<b>eğer Göktaşı\'na dokunuyorsa</b> → boing sesi → “Oyun bitti!” de → tümünü durdur]. Artık oyunun tamam!</p>',
      setup: WAR_SETUP, blocks: WAR_BLOCKS, reporters: ['rand', 'var'], conds: ['key', 'touch', 'cmp'], condDefault: touch('Göktaşı'), edit: 'Roket', keep: true, testTime: 30,
      hint: 'Rokete yeni bir betik ekle. Göktaşı\'na dokunursa boing sesi çal, “Oyun bitti!” de ve tümünü durdur.',
      goals: [{ t: 'Göktaşı çarpışma kuralı yaz', f: (a) => has(a, 'Roket', '"o":"Göktaşı"') }, { t: 'Çarpınca “Oyun bitti!” desin', f: (a) => a.said('oyun bitti', 'Roket') }],
      sol: { Roket: [...ROCKET, FIRE, ...CRASH], Lazer: LASER, Göktaşı: [ROCK_SPAWN, rockClone(HIT)] },
      play: Array.from({ length: 60 }, (_, i) => ['fn', 1 + i * 0.3, (w) => { const c = w.sprites.find((s) => s.name === 'Göktaşı' && s.isClone && s.y < 0); if (c) w.sprite('Roket').x = c.x; }]) },
  ],
};

prepare(b29, {
  1: [{ type:'scratch', draftId:'yanki', title:'Yankı oyunu',
    text:'<p>Kedi bir renk soracak. Sorunun altına <b>de</b> bloğunu ekle. Yazının yanındaki ▾ menüsünden <b>cevap</b> seç. Bayrağa bas, bir renk yaz. Kedi aynı rengi söyledi mi?</p>',
    setup:{ backdrop:'cayir', sprites:[sp('Kedi','kedi',0,-60,{scripts:[[['flag'],['ask','En sevdiğin renk ne?']]]})] },
    blocks:['flag','ask','sayFor'], reporters:['answer'], answers:['mor'],
    goals:[{ t:'Kedi yazdığın rengi tekrarlasın', f:a => has(a,'Kedi','"r":"answer"') && a.w.log.answers[0] && a.w.log.said.some(s=>s.text===a.w.log.answers[0]) }],
    sol:{ Kedi:[[['flag'],['ask','En sevdiğin renk ne?'],['sayFor',ANS,2]]] } }],
});

prepare(b30, {
  2: [{ type:'scratch', draftId:'tek-sayi', title:'Cevaba bir ekle',
    text:'<p>Robo bir sayı soruyor. Hazır toplama kutusunda ilk sayının yanındaki ▾ menüsünden <b>cevap</b> seç. İkinci sayı 1 kalsın. Bayrağa bas ve <b>4</b> yaz.</p>',
    setup:{ backdrop:'sahne', sprites:[sp('Robo','robo',0,-60,{scripts:[[['flag'],['ask','Bir sayı söyle'],['sayFor',OP(0,'+',1),2]]]})] },
    blocks:['flag','ask','sayFor'], reporters:['op','answer'], answers:['4'],
    goals:[{ t:'Robo girdiğin sayının bir fazlasını söylesin', f:a => has(a,'Robo','"r":"answer"') && has(a,'Robo','"o":"+"') && a.w.log.answers.length && a.w.log.said.some(s=>+s.text === +a.w.log.answers[0]+1) }],
    sol:{Robo:[[['flag'],['ask','Bir sayı söyle'],['sayFor',OP(ANS,'+',1),2]]] } }],
});

prepare(b31, {
  1: [{ type:'scratch', draftId:'ikiz', title:'Yan yana iki kalp',
    text:'<p>Kalbe tıklayınca bir kopya oluşur. İkisi üst üste duruyor. <b>Klon olarak başladığımda</b> bloğunun altına <b>x’i 100 değiştir</b> ekle. Kalbe bir kez tıkla.</p>',
    setup:{ backdrop:'sahne', sprites:[sp('Kalp','kalp',0,0,{scripts:[[['click'],['clone','kendim']],[['cloneStart']]]})] },
    blocks:['click','clone','cloneStart','chx'], noFlag:true,
    goals:[{ t:'İlk kalp ortada kalsın, kopyası sağda görünsün', f:a => a.sp('Kalp').x===0 && a.w.sprites.some(s=>s.isClone && s.x===100) }],
    sol:{Kalp:[[['click'],['clone','kendim']],[['cloneStart'],['chx',100]]]}, play:[['click','Kalp',0.5]] }],
});

prepare(b32, {
  2: [{ type:'quiz', title:'Hangi kod tekrar çalışır?',
    q:'Kalbin kopyasını sağa götürmüştük. Şimdi her yeni kopya yukarı gidecek. Hareketi nereye koyarsın?',
    opts:['Bayrağın altına','Klon olarak başladığımda bloğunun altına','Dekorun içine'], a:1,
    no:'Bayrağa bir kez basıyoruz. Ama oyun boyunca birçok kopya çıkıyor.',
    ok:'Her kopya doğduğu anda kendi hareketine başlar. Yukarı gitmek için Y büyür.' }],
});

addPractice(b29, {
  4: [{ type: 'quiz', title: 'İki yoldan biri',
    q: 'Robo “Cevap Ankara mı?” diye bakıyor. Üst kutuda “Doğru!”, <b>değilse</b> kutusunda “Tekrar dene!” yazıyor. İzmir yazarsan ne der?',
    opts: ['Doğru!', 'Tekrar dene!', 'İkisini de söyler.'], a: 1,
    no: 'İzmir ile Ankara aynı mı? Cevap hayırsa alttaki kutuyu oku.',
    ok: 'Koşul doğruysa üstteki, yanlışsa alttaki kutu çalışır. Bir seferde tek yol seçilir.' }],
  5: [{ type: 'scratch', draftId: 'ikinci-soru', title: 'İkinci soruyu sen sor', keep: true,
    text: '<p>İlk sorunun altına, turuncu kutunun <b>dışına</b> yeni bir “sor ve bekle” koy. <b>3 + 4 kaç eder?</b> yaz. Ardına <b>eğer</b> ekle. Cevap 7 ise puanı 1 artır.</p><p>Bayrağa bas. Ankara ve 7 yaz. İki puanı da aldın mı?</p>',
    hint: 'İlk koşulun en altındaki turuncu kenara tıkla. İkinci soru iki cevaptan sonra da sorulmalı. Skoru yalnızca en başta sıfırla.',
    setup: { backdrop: 'sahne', vars: { skor: 0 }, sprites: [sp('Robo', 'robo', 0, -60, { size: 120 })] },
    blocks: ASK_BLOCKS, shortlist: ['ask', 'if', 'chv'], reporters: ['answer', 'join', 'var'], conds: ['cmp'], condDefault: cmp(ANS, '=', 7),
    goals: [{ t: 'İki soruya cevap ver', f: a => a.w.log.answers.length >= 2 },
      { t: 'İkinci doğru cevapla 2 puana ulaş', f: a => a.vars.skor === 2 && a.w.log.answers[1] == 7 &&
        a.sp('Robo').scripts.some(sc => sc.some(b => b.args.c?.a?.r === 'answer' && b.args.c.b == 7 &&
          b.body?.some(m => m.op === 'chv'))) }],
    answers: ['Ankara', '7'],
    sol: { Robo: [[['flag'], ['setv', 'skor', 0], ['ask', 'Türkiye’nin başkenti neresi?'],
      ['ife', cmp(ANS, '=', 'Ankara'), [['sayFor', 'Doğru!', 1], ['chv', 'skor', 1]], [['sayFor', 'Tekrar dene!', 1]]],
      ['ask', '3 + 4 kaç eder?'], ['if', cmp(ANS, '=', 7), [['chv', 'skor', 1]]]]] } }],
});

addPractice(b30, {
  3: [{ type: 'scratch', draftId: 'ilk-sayi', title: 'İlk sayıyı sakla',
    text: '<p>Robo iki sayı soruyor. İkinci cevabı yazınca birinci cevap silinir. Birinci soruya tıkla. Hemen altına <b>a değişkenini 0 yap</b> ekle. 0’ın yanındaki ▾ ile <b>cevap</b> seç.</p><p>Önce 5, sonra 7 yaz. Sol üstte a kaç kaldı?</p>',
    hint: 'İki mavi soru arasındaki turuncu blok ilk cevabı saklar. En sona koyarsan hangi sayıyı saklar?',
    setup: { backdrop: 'sahne', vars: { a: 0 }, sprites: [sp('Robo', 'robo', 0, -60, {
      scripts: [[['flag'], ['ask', 'İlk sayı?'], ['ask', 'İkinci sayı?'], ['sayFor', V('a'), 2]]]
    })] },
    blocks: ['flag', 'ask', 'setv', 'sayFor'], reporters: ['var', 'answer'], answers: ['5', '7'],
    goals: [{ t: 'İkinci cevaptan sonra Robo ilk sayıyı söylesin', f: a => a.w.log.answers.length === 2 &&
      a.w.log.answers[0] !== a.w.log.answers[1] && a.vars.a == a.w.log.answers[0] &&
      has(a, 'Robo', '"r":"answer"') && a.w.log.said.some(s => s.text === String(a.vars.a)) }],
    sol: { Robo: [[['flag'], ['ask', 'İlk sayı?'], ['setv', 'a', ANS], ['ask', 'İkinci sayı?'], ['sayFor', V('a'), 2]]] } }],
});

addPractice(b31, {
  5: [{ type: 'scratch', draftId: 'tek-tane', title: 'Önce tek kar tanesi',
    text: '<p>Göster bloğu bir kopyayı görünür yapıyor. Altına <b>olana kadar tekrarla</b> ekle. “Kenara dokunuyor mu?” hazır gelir. İçine <b>y’yi -4 değiştir</b> koy. Bayrağa bas.</p><p>Kar tanesi neden durdu? Neden hâlâ görünüyor?</p>',
    hint: 'Y küçüldükçe kar tanesi iner. Kenara ulaşınca döngü biter. Kopyayı silmeyi bir sonraki adımda öğreneceksin.',
    setup: { backdrop: 'gece', sprites: [sp('Yıldız', 'yildiz', 0, 120, { size: 50,
      scripts: [[['flag'], ['hide'], ['clone', 'kendim']], [['cloneStart'], ['show']]]
    })] },
    blocks: ['flag', 'hide', 'show', 'clone', 'cloneStart', 'until', 'chy'], conds: ['touch'], condDefault: touch('kenar'),
    goals: [{ t: 'Kopya aşağı inip kenarda dursun', f: a => a.uses('until') && !a.w.running() &&
      a.w.sprites.some(s => s.isClone && s.visible && s.y < -140 && a.w.touching(s, 'kenar')) }],
    sol: { Yıldız: [[['flag'], ['hide'], ['clone', 'kendim']], [['cloneStart'], ['show'], ['until', touch('kenar'), [['chy', -4]]]]] } }],
});

addPractice(b32, {
  5: [{ type: 'quiz', title: 'Puanı bir kez say',
    q: 'Bir göktaşı lazerle birkaç tur boyunca temas edebilir. Aynı göktaşından tekrar tekrar puan almamak için ne yaparsın?',
    opts: ['Her turda skoru sıfırlarım.', 'Bütün oyunu durdururum.', 'Puanı artırır, yalnızca o göktaşı kopyasını silerim.'], a: 2,
    no: 'Elma oyununda puanı artırınca elmayı başka yere göndermiştin. Bu kez her göktaşı ayrı bir kopya.',
    ok: '“Bu klonu sil” sadece çarpan göktaşını kaldırır. Diğerleri düşmeye devam eder.' }],
});
