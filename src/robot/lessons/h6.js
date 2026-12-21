// 6. hafta: değişkenler, rastgele sayılar, haber salma, hikâye projesi
import { addPractice, prepare, sp, blk, shape } from './sh.js';

const V = (v) => ({ r: 'var', v });
const R = (a, b) => ({ r: 'rand', a, b });
const touch = (o) => ({ k: 'touch', o });
const cmp = (a, op, b) => ({ k: 'cmp', a, op, b });
const usesRand = (a) => JSON.stringify(a.w.sprites.map((s) => s.scripts)).includes('"r":"rand"');
const FOLLOW = [[['flag'], ['forever', [['gotoMouse']]]]];
const LR = [[['key', 'right'], ['chx', 10]], [['key', 'left'], ['chx', -10]], [['key', 'up'], ['chy', 10]], [['key', 'down'], ['chy', -10]]];
const toSprite = (name) => (w) => { const s = w.sprite(name); w.mouse.x = s.x; w.mouse.y = s.y; };
const ALL = ['flag', 'click', 'key', 'move', 'turnR', 'turnL', 'goto', 'glide', 'point', 'chx', 'chy', 'bounce', 'sayFor', 'thinkFor', 'next', 'backdrop', 'size', 'chsize', 'color', 'show', 'hide', 'sound', 'soundW', 'note', 'wait', 'repeat', 'forever', 'if', 'ife', 'waitUntil', 'stop', 'setv', 'chv'];

export const b21 = {
  icon: '🗃️', color: '#ff8c1a', title: 'Değişkenler: Skor Tutma', concept: 'Değişken',
  desc: 'Skor, can, sayaç… Bir sayıyı akılda tutan kutular: değişkenler! Oyunlarına puan ekle.',
  learned: ['Değişken, üzerinde adı yazan ve içinde bir değer saklayan kutudur.', '“… yap” değişkenin değerini belirler, “… değiştir” üstüne ekler (ya da çıkarır).', 'Değişkenler koşullarla birlikte kullanılabilir: skor 5 olursa kazan!'],
  teacher: '<b>Skor kutusu:</b> Masaya üstünde “SKOR” yazan bir kutu koyun. Her doğru cevapta içine bir fasulye atın (“skoru 1 değiştir”). Oyun başında kutuyu boşaltın (“skoru 0 yap”). Kutunun üstüne her seferinde güncel sayıyı yazan bir kâğıt koyun: “şu an kaç?” sorusunun cevabı hep orada görünür. Sahnenin sol üstündeki değişken göstergesi de budur.',
  steps: [
    { type: 'story', anim: 'think', title: 'Akılda tutan kutu 🗃️',
      text: `<p>Bir oyunda kaç elma topladığını nasıl hatırlarız? Bir <b>değişken</b> ile!</p><p>Değişken, üzerinde adı yazan bir <b>kutudur</b>. Kutunun içinde bir sayı durur. Turuncu bloklarla kullanılır:</p><p>${blk('vars', 'skor değişkenini 0 yap')} → kutuyu boşaltır<br>${blk('vars', 'skor değişkenini 1 değiştir')} → içine 1 tane daha atar</p><p>Değişkenin değeri sahnenin sol üstünde görünür.</p>`,
      pics: ['🗃️', '➕', '1️⃣', '2️⃣', '3️⃣'] },
    { type: 'scratch', title: 'Tıklama sayacı',
      text: `<p>Yeni kutunun adı <b>sayaç</b>. Sarı bloğun altına <b>sayacı 1 değiştir</b> koy. Kediye beş kez tıkla. Fazla tıkladıysan ↺ ile tekrar dene.</p>`,
      setup: { backdrop: 'cayir', vars: { sayaç: 0 }, sprites: [sp('Kedi', 'kedi', 0, -40, { size: 120, scripts: [[["click"]]] })] },
      blocks: ['flag', 'click', 'setv', 'chv', 'sayFor', 'sound'], noFlag: true,
      hint: 'Kediye tıklanınca <b>sayaç değişkenini 1 değiştir</b> bloğunu koy. Sahnenin sol üstüne bak: sayı büyüyor mu?',
      goals: [{ t: '“değiştir” bloğunu kullan', use: 'chv' }, { t: 'Sayaç 5 olsun', f: (a) => a.vars.sayaç === 5 && a.w.log.clicks.filter((name) => name === 'Kedi').length === 5 }],
      sol: { Kedi: [[['click'], ['chv', 'sayaç', 1]]] },
      play: [0.3, 0.6, 0.9, 1.2, 1.5].map((t) => ['click', 'Kedi', t]) },
    { type: 'scratch', title: 'Elma topla',
      text: `<p>19. bölümde kedi elmaya değince elma kayboluyordu. Şimdi boş <b>eğer</b> kutusuna iki blok ekle.</p><p>Elma başka bir yere kaçmazsa kedi aynı elmayı tekrar tekrar yer. Önce <b>skoru 1 değiştir</b>, sonra <b>rastgele konuma git</b>. Bayrağa bas. Fareyi gezdirip beş elma yakala.</p>`,
      setup: { backdrop: 'cayir', vars: { skor: 0 }, sprites: [sp('Elma', 'elma', 120, 60, { scripts: [[['flag'],['setv','skor',0],['forever',[['if',touch('Kedi'),[]]]]]] }), sp('Kedi', 'kedi', -100, -60, { size: 70, locked: true, scripts: FOLLOW })] },
      blocks: ['flag', 'forever', 'if', 'setv', 'chv', 'sound', 'gotoRand'], conds: ['touch'], condDefault: touch('Kedi'), focusBody: true, edit: 'Elma',
      hint: `Rastgele konuma git, elmayı sahnenin başka bir yerine taşır. Böylece aynı elmaya dokunurken sürekli puan almazsın.`,
      goals: [{ t: '🏁 ile skoru 0 yap', use: 'setv' }, { t: 'Yakalayınca skoru 1 artır', use: 'chv' }, { t: '5 elma topla 🍎', f: (a) => a.vars.skor >= 5 && a.uses('gotoRand') && a.touched('Elma','Kedi') }],
      sol: { Elma: [[['flag'], ['setv', 'skor', 0], ['forever', [['if', touch('Kedi'), [['chv', 'skor', 1], ['sound', 'pop'], ['gotoRand']]]]]]] },
      play: [1, 1.7, 2.4, 3.1, 3.8, 4.5].map((t) => ['fn', t, toSprite('Elma')]) },
    { type: 'quiz', title: 'Değişken nedir?',
      q: 'Değişken için hangisi doğru?',
      opts: ['Adı olan ve içinde bir değer (sayı gibi) saklayan kutudur', 'Kuklanın kostümüdür', 'Bir ses türüdür'], a: 0,
      ok: 'Skor, can, süre, sayaç… Hepsi birer değişken.' },
    { type: 'scratch', title: 'Kazandım!',
      text: `<p>Kedinin ilk kodu fareyi izliyor. İkinci kod <b>5 puanı bekliyor</b>. Bekleme bloğunun altına “Kazandım!” de ve <b>tümünü durdur</b> ekle. Bayrağa basıp 5 elma yakala.</p>`,
      setup: { backdrop: 'cayir', vars: { skor: 0 }, sprites: [sp('Elma', 'elma', 120, 60, { locked: true, scripts: [[['flag'], ['setv', 'skor', 0], ['show'], ['forever', [['if', touch('Kedi'), [['chv', 'skor', 1], ['sound', 'pop'], ['gotoRand']]]]]]] }), sp('Kedi', 'kedi', -100, -60, { size: 70, scripts: [...FOLLOW, [['flag'], ['waitUntil', cmp(V('skor'), '=', 5)]]] })] },
      blocks: ['flag', 'forever', 'if', 'waitUntil', 'sayFor', 'say', 'sound', 'stop', 'gotoMouse'], conds: ['cmp'], condDefault: cmp(V('skor'), '=', 5), edit: 'Kedi',
      goals: [{ t: 'Skoru kontrol eden bir koşul kullan', f: (a) => JSON.stringify(a.w.sprite('Kedi').scripts).includes('"k":"cmp"') }, { t: 'Skor 5 olunca “Kazandım!” desin', f: (a) => a.vars.skor >= 5 && a.said('kazand', 'Kedi') && a.uses('stop') }],
      sol: { Kedi: [...FOLLOW, [['flag'], ['waitUntil', cmp(V('skor'), '=', 5)], ['sound', 'kazandin'], ['sayFor', 'Kazandım!', 2], ['stop']]] },
      play: [1, 1.7, 2.4, 3.1, 3.8].map((t) => ['fn', t, toSprite('Elma')]) },
    { type: 'scratch', title: '⭐ Bonus: Geri sayım 🚀',
      text: `<p><b>-1 değiştir</b> demek kutudan <b>1 tane almak</b> demektir. Roket kalkıştan önce geri saysın: 10, 9, 8 … 1. Söylenecek yazının yerine <b>değişkeni</b> koymak için yazı kutusunun yanındaki <b>▾</b> düğmesinden “sayı”yı seç.</p><p class="mut">🏁 → sayıyı 10 yap → 10 kez tekrarla [(sayı) de, 0.3 saniye bekle, sayıyı -1 değiştir] → “Kalkış!” de → yukarı uç</p>`,
      setup: { backdrop: 'uzay', vars: { sayı: 10 }, sprites: [sp('Roket', 'roket', 0, -110, { dir: 0, rot: 'all' })] },
      blocks: ['flag', 'setv', 'chv', 'repeat', 'say', 'sayFor', 'wait', 'chy', 'glide', 'goto'], reporters: ['var'],
      goals: [{ t: 'Roket “10” desin', f: (a) => a.w.log.said.some((s) => s.text === '10') }, { t: 'Roket “1” desin', f: (a) => a.w.log.said.some((s) => s.text === '1') }, { t: '“Kalkış!” desin ve uçsun', f: (a) => a.said('kalkış') && a.sp('Roket').y > 80 }],
      sol: { Roket: [[['flag'], ['goto', 0, -110], ['setv', 'sayı', 10], ['repeat', 10, [['say', V('sayı')], ['wait', 0.3], ['chv', 'sayı', -1]]], ['sayFor', 'Kalkış!', 0.5], ['repeat', 30, [['chy', 10]]]]] } },
    { type: 'scratch', title: '⭐ Bonus: Üç can',
      text: '<p>Hayalet sağa sola gidip geliyor (hazır). Kediyi ok tuşlarıyla yönet. Kuralı şöyle kur. 🏁 → <b>canı 3 yap</b> → sürekli tekrarla [hayalete dokununca <b>canı -1 değiştir</b> ve başa dön; <b>can = 0</b> olunca “Oyun bitti!” de, tümünü durdur]. (<b>-1 değiştir</b> kutudan 1 tane almaktır.)</p>',
      setup: { backdrop: 'gece', vars: { can: 3 }, sprites: [sp('Hayalet', 'hayalet', 200, -60, { locked: true, scripts: [[['flag'], ['goto', 200, -60], ['point', -90], ['forever', [['move', 6], ['bounce']]]]] }), sp('Kedi', 'kedi', -200, -60, { scripts: LR })] },
      blocks: ['flag', 'forever', 'if', 'setv', 'chv', 'goto', 'sayFor', 'wait', 'stop', 'sound', 'key', 'chx', 'chy'], conds: ['touch', 'cmp'], condDefault: touch('Hayalet'), edit: 'Kedi', testTime: 25,
      goals: [{ t: 'Hayalete değince can azalsın', f: (a) => a.vars.can < 3 }, { t: 'Can bitince “Oyun bitti” desin', f: (a) => a.said('oyun bitti') }],
      sol: { Kedi: [...LR, [['flag'], ['setv', 'can', 3], ['goto', -200, -60], ['forever', [['if', touch('Hayalet'), [['chv', 'can', -1], ['sound', 'boing'], ['goto', -200, -60], ['wait', 1]]], ['if', cmp(V('can'), '=', 0), [['sayFor', 'Oyun bitti!', 1], ['stop']]]]]]] } },
    { type: 'scratch', draftId: 'puan-haber', title: 'Bir tıkla haber gönder',
      text: '<p>Uğur böceğini seç. <b>Bu kukla tıklanınca</b> altına <b>puan haberini sal</b> ekle. Kediye geç. <b>puan haberini aldığımda</b> başlığının altına <b>skor değişkenini 1 değiştir</b> koy. 🏁 ile başlatıp böceğe tıkla.</p>',
      hint: 'İki sarı blokta da aynı haber adı olmalı. Böcek haber verir, kedi sayar.',
      setup: { backdrop: 'orman', vars: { skor: 0 }, sprites: [
        sp('Uğur böceği','boc',100,0,{ scripts: [[['click']]] }), sp('Kedi','kedi',-100,0)] },
      edit: 'Uğur böceği', blocks: ['click','bcast','recv','chv'], msgs: ['puan'],
      goals: [{ t: 'Böceğe tıklayınca puan haberi gitsin', f: a => a.clicks('Uğur böceği') > 0 && a.bcast('puan') },
        { t: 'Kedi haberi alınca skor artsın', f: a => a.hats('recv','Kedi') > 0 && a.vars.skor > 0 }],
      sol: { 'Uğur böceği': [[['click'],['bcast','puan']]], Kedi: [[['recv','puan'],['chv','skor',1]]] },
      play: [['click','Uğur böceği',.5]] },
    { type: 'scratch', draftId: 'puan-oyunu', title: '⭐ Kendi puan oyunun',
      text: '<p>1. 🏁 altına <b>skor değişkenini 0 yap</b> ekle.</p><p>2. Böceğe tıklanınca <b>puan</b> haberini gönder.</p><p>3. <b>puan haberini aldığımda</b> altında skoru 1 artır, sonra rastgele bir konuma git.</p><p>4. Bayrağa basıp üç kez böceği yakala. Sonra ✔ Bitirdim.</p>',
      setup: { backdrop: 'orman', vars: { skor: 0 }, sprites: [sp('Uğur böceği', 'boc', 0, 0)] },
      blocks: ALL.concat(['gotoRand', 'gotoMouse','bcast','recv']), msgs: ['puan'], conds: ['touch', 'key', 'cmp'], reporters: ['var'], library: true, free: true,
      goals: [{ t: 'Skoru sıfırla (… yap)', use: 'setv' }, { t: 'Skoru artır (… değiştir)', use: 'chv' }],
      sol: { 'Uğur böceği': [[['flag'], ['setv', 'skor', 0]], [['click'], ['bcast','puan']], [['recv','puan'], ['chv', 'skor', 1], ['gotoRand']]] } },
  ],
};

export const b22 = {
  icon: '🎲', color: '#59c059', title: 'Rastgele Sayılar', concept: 'Rastgelelik',
  desc: 'Zar at, yıldız yağdır, rastgele uçan böcekleri yakala! Her oyunu farklı yapan sihir: rastgelelik.',
  learned: ['“rastgele 1 ile 6 arası” her seferinde farklı bir sayı verebilir.', 'Rastgelelik oyunları her oynayışta farklı ve heyecanlı yapar.', 'Değer blokları (yuvarlak bloklar) sayı yazılan yerlere konabilir.'],
  teacher: '<b>Zar istatistiği:</b> Her öğrenci gerçek bir zarı 12 kez atsın ve sonuçları tabloya yazsın. Sınıfın sonuçlarını birleştirin: her sayı yaklaşık eşit mi çıktı? Sonra bilgisayardaki zara 12 kez tıklayın, çıkan yüzleri aynı tabloya yazıp gerçek zarla karşılaştırın.',
  steps: [
    { type: 'story', anim: 'dance', title: 'Şans oyunu 🎲',
      text: `<p>Zar atınca ne çıkacağını bilemezsin. Buna <b>rastgele</b> denir.</p><p>Yeşil ${blk('operators', 'rastgele 1 ile 6 arası')} bloğu her seferinde 1–6 arasından bir sayı seçer.</p><p>Bu bloğu kullanmak için sayı kutusunun yanındaki <b>▾</b> düğmesine bas ve “rastgele”yi seç. Sonra iki sayıyı istediğin gibi değiştir.</p>`,
      pics: ['🎲', '🎰', '🃏', '❓'] },
    { type: 'scratch', title: 'Zar at',
      text: `<p>Bu kez bilgisayar bir yer yerine bir sayı seçecek. Turuncu kutuya <b>kostüme geç</b> ekle. Sayının yanındaki ▾ menüsünden <b>rastgele</b> seç. Sayıları 1 ve 6 yap.</p><p>Altına kısa bir bekleme koy. Zara birkaç kez tıkla.</p>`,
      setup: { backdrop: 'sahne', sprites: [sp('Zar', 'zar', 0, -20, { size: 200, scripts: [[["click"],["repeat",8,[]]]] })] },
      blocks: ['click', 'repeat', 'costumeN', 'next', 'wait', 'sound', 'turnR'], reporters: ['rand'], focusBody: true, noFlag: true,
      hint: `Zarın altı yüzü var. Her kostüm bir yüz gösteriyor. Bekleme süresine 0.2 yazabilirsin.`,
      goals: [{ t: '“rastgele” kullan', f: usesRand }, { t: 'Zar en az 3 farklı yüz göstersin', f: (a) => { (a.mem.f ||= new Set()).add(a.sp('Zar').frame); return a.mem.f.size >= 3; } }],
      sol: { Zar: [[['click'], ['sound', 'pop'], ['repeat', 8, [['costumeN', R(1, 6)], ['wait', 0.05]]]]] },
      play: [['click', 'Zar', 0.3], ['click', 'Zar', 1.2], ['click', 'Zar', 2.1]] },
    { type: 'scratch', title: 'Çılgın uğur böceği',
      text: `<p>Bayrağa bas. Böcek yalnız sağa ve sola uçuyor. <b>X</b> hazır. Şimdi <b>Y</b> kutusunun yanındaki ▾ menüsünden rastgele seç. Sınırları -150 ve 150 yap. Tekrar çalıştır.</p>`,
      setup: { backdrop: 'orman', sprites: [sp('Uğur böceği', 'boc', 0, 0, { scripts: [[['flag'],['forever',[['glide',0.7,R(-200,200),0]]]]] })] },
      blocks: ['flag', 'forever', 'glide', 'goto', 'wait', 'turnR'], reporters: ['rand'],
      goals: [{ t: 'Y için de rastgele seç', f: a => a.sp('Uğur böceği').scripts.some(sc => sc.some(b => b.body?.some(m => m.op === 'glide' && m.args.y?.r === 'rand'))) },
        { t: 'Böcek hem yana hem yukarı veya aşağı uçsun', f: a => {
          const bug = a.sp('Uğur böceği');
          return Math.abs(bug.x) > 5 && Math.abs(bug.y) > 5;
        } }],
      sol: { 'Uğur böceği': [[['flag'], ['forever', [['glide', 0.7, R(-200, 200), R(-150, 150)]]]]] } },
    { type: 'quiz', title: 'Hep aynı mı?',
      q: '“rastgele 1 ile 10 arası” bloğu her çalıştığında aynı sayıyı mı verir?',
      opts: ['Evet, hep 5 verir', 'Hayır, 1 ile 10 arasında herhangi bir sayı olabilir', 'Hep 10 verir'], a: 1,
      ok: 'Her seferinde yeniden seçer. Bazen aynı sayı tekrar gelebilir, tıpkı zar gibi.' },
    { type: 'scratch', title: 'Rastgele sanat',
      text: `<p>Kalemi <b>bastır</b>. <b>15 kez tekrarla</b>: ${blk('motion', 'rastgele konuma git')} (istersen kalem rengini de değiştir). Her 🏁'de farklı bir resim çıkar!</p>`,
      setup: { backdrop: 'beyaz', sprites: [sp('Kalem', 'kalem', 0, 0, { rot: 'all' })] },
      blocks: ['flag', 'clear', 'down', 'up', 'repeat', 'gotoRand', 'goto', 'pcolor', 'psize', 'wait'], reporters: ['rand'],
      goals: [{ t: '“rastgele konuma git” kullan', use: 'gotoRand' }, { t: 'En az 15 çizgi çiz', f: (a) => a.lines.length >= 15 }],
      sol: { Kalem: [[['flag'], ['clear'], ['psize', R(2, 8)], ['down'], ['repeat', 15, [['pcolor', '#ff4d4d'], ['gotoRand'], ['pcolor', '#4c97ff'], ['gotoRand'], ['wait', 0.05]]]]] } },
    { type: 'scratch', title: 'Böcek avı',
      text: `<p>Böcek kendi kendine yer değiştiriyor. <b>Bu kukla tıklanınca</b> ile yeni bir kod başlat. Altına skoru 1 değiştir ekle. Bayrağa bas ve böceği üç kez yakala.</p>`,
      setup: { backdrop: 'orman', vars: { skor: 0 }, sprites: [sp('Uğur böceği', 'boc', 0, 0, { scripts: [[['flag'],['setv','skor',0],['forever',[['gotoRand'],['wait',1.5]]]]] })] },
      blocks: ['flag', 'click', 'forever', 'gotoRand', 'wait', 'setv', 'chv', 'sound', 'goto'], reporters: ['rand'],
      goals: [{ t: '🏁 ile skoru sıfırla', use: 'setv' }, { t: '3 böcek yakala 🐞', f: (a) => a.vars.skor >= 3 && a.clicks('Uğur böceği') >= 3 && a.hats('click', 'Uğur böceği') > 0 }],
      sol: { 'Uğur böceği': [[['flag'], ['setv', 'skor', 0], ['forever', [['gotoRand'], ['wait', 1.5]]]], [['click'], ['chv', 'skor', 1]]] },
      play: [1, 2, 3, 4].map((t) => ['click', 'Uğur böceği', t]) },
    { type: 'scratch', title: '⭐ Bonus: Yıldız yağmuru 🌠',
      text: '<p>Yıldız rastgele bir x konumundan, en tepeden (y: 170) düşsün; yere gelince yeniden tepeden başlasın:<br>sürekli tekrarla [x: (rastgele -220 ile 220) y: 170 konumuna git, <b>y &lt; -160 olana kadar tekrarla</b> [y\'yi -6 değiştir]]</p>',
      setup: { backdrop: 'gece', sprites: [sp('Yıldız', 'yildiz', 0, 170)] },
      blocks: ['flag', 'forever', 'until', 'repeat', 'goto', 'chy', 'turnR'], reporters: ['rand'], conds: ['cmp'], condDefault: cmp({ r: 'y' }, '<', -160),
      goals: [{ t: '“rastgele” kullan', f: usesRand }, { t: 'Yıldız 3 kez yere düşsün', f: (a) => { const y = a.sp('Yıldız').y; if (y < -150 && !a.mem.low) { a.mem.low = 1; a.mem.n = (a.mem.n || 0) + 1; } if (y > 100) a.mem.low = 0; return a.mem.n >= 3; } }],
      sol: { Yıldız: [[['flag'], ['forever', [['goto', R(-220, 220), 170], ['until', cmp({ r: 'y' }, '<', -160), [['chy', -6]]]]]]] } },
    { type: 'scratch', title: '⭐ Şans makinesi',
      text: '<p>Kendi şans oyununu yap: zar atan bir makine, rastgele ışınlanan Robo, şans yıldızı… “rastgele” kullanmayı unutma! Hazır olunca ✔ Bitirdim.</p>',
      setup: { backdrop: 'sahne', sprites: [sp('Zar', 'zar', -80, 0), sp('Robo', 'robo', 100, -40)] },
      blocks: ALL.concat(['costumeN', 'gotoRand']), conds: ['touch', 'key', 'cmp'], reporters: ['rand'], library: true, free: true,
      goals: [{ t: '“rastgele” kullan', f: usesRand }],
      sol: { Zar: [[['click'], ['costumeN', R(1, 6)]]] } },
  ],
};

export const b23 = {
  icon: '📣', color: '#e6a100', title: 'Haber Salma', concept: 'Mesajlaşma',
  desc: 'Kuklalar birbirine haber göndersin: sohbet, sahne değişimi, yarış başlangıcı!',
  learned: ['“haber sal” bloğu bütün kuklalara bir mesaj gönderir.', '“… haberini aldığımda” bloğu o mesaj gelince çalışır.', 'Haber salma, kuklaların birlikte ve doğru sırayla çalışmasını sağlar.'],
  teacher: '<b>Okul zili:</b> Zil çaldığında (haber) herkes kendi işini yapar: öğrenciler sınıfa girer, öğretmen yoklama alır, nöbetçi kapıyı kapatır. Zili çalan kişi kimin ne yapacağını tek tek söylemez! Sınıfta bir “haber” seçin (ör. 🔔) ve her gruba farklı bir görev verin.',
  steps: [
    { type: 'story', anim: 'think', title: 'Kuklalar arası mesaj 📣',
      text: `<p>Sahnede iki kukla (örneğin Kedi ve Köpek) olsun. İkisine de 🏁 <b>bayrak tıklandığında</b> konuş dersen ikisi <b>aynı anda</b> konuşur ve sözler birbirine karışır!</p><p>Peki Kedi sözünü bitirince Köpek’e “şimdi sıra sende!” nasıl der? <b>Haber salma</b> ile! Okul zili gibi düşün: zil çalınca herkes sırasının geldiğini anlar.</p><p>${blk('events', 'sıra sende haberini sal')} → Kedi bu blokla sahnedeki herkese gizli bir sinyal gönderir.<br>${blk('events', 'sıra sende haberini aldığımda', 1)} → Köpek bu blokla o sinyali bekler.</p>`,
      pics: ['🔔', '📣', '👂', '🎬'] },
    { type: 'story', anim: 'talk', title: '“Haberini aldığımda” ne demek? 👂',
      text: `<p>${blk('events', 'sıra sende haberini aldığımda', 1)} tıpkı 🏁 <b>tıklandığında</b> gibi bir <b>başlatıcı (şapka) bloğudur</b>; her zaman bir kod dizisinin <b>en üstüne</b> konur.</p><ol class="tips"><li><b>Bekler:</b> Bayrağa basıldığında bu bloğun altındaki kodlar <b>hemen çalışmaz</b>, o haberin gelmesini bekler.</li><li><b>Haber gelince çalışır:</b> Başka bir kukla aynı isimle <b>haberini sal</b> bloğunu çalıştırdığı anda, bu bloğun <b>altına ne koyduysan</b> (konuş, ses çal, yürü, görün…) sırayla çalışır!</li><li><b>İsimler aynı olmalı:</b> Gönderilen haberin adı <b>“çal”</b> ise, dinleyen blok da <b>“çal haberini aldığımda”</b> olmalıdır.</li><li><b>Herkes duyabilir:</b> Bir kukla haber saldığında, aynı haberi dinleyen <b>birden fazla kukla</b> aynı anda harekete geçebilir.</li></ol>`,
      pics: ['🎩', '⏳', '⚡', '🤝'] },
    { type: 'quiz', title: 'Haberi ne zaman çalıştırır?',
      q: 'Köpek kuklasında “başla haberini aldığımda → 10 adım git” kodu var. Köpek ne zaman yürür?',
      opts: ['Bayrağa basar basmaz hemen yürür', 'Bir kukla “başla haberini sal” bloğunu çalıştırdığında yürür', 'Hiçbir zaman yürümez'], a: 1,
      no: '“haberini aldığımda” bloğu bayrakla değil, yalnızca kendi adını taşıyan haber geldiğinde çalışır.',
      ok: 'Aynen öyle! “… haberini aldığımda” o haber gelene kadar bekler; haber salındığı anda altındaki blokları çalıştırır.' },
    { type: 'scratch', title: 'Sıra sende',
      text: `<p>Şimdi iki kuklayı sırayla konuşturalım:</p><ol class="tips"><li><b>Kedi</b> sekmesindesin: konuşma bloğunun altına <b>sıra sende haberini sal</b> ekle.</li><li><b>Köpek</b> sekmesine geç: hazır bekleyen <b>sıra sende haberini aldığımda</b> bloğunun altına bir <b>2 saniye de</b> bloğu tak (ör. “Merhaba!”).</li><li>Bayrağa bas ve önce Kedi’nin, sonra Köpek’in konuştuğunu izle!</li></ol>`,
      setup: { backdrop: 'cayir', sprites: [sp('Kedi', 'kedi', -120, -60, { scripts: [[['flag'],['sayFor','Merhaba!',1]]] }), sp('Köpek', 'kopek', 120, -60, { dir: -90, scripts: [[["recv","sıra sende"]]] })] },
      blocks: ['flag', 'recv', 'bcast', 'bcastw', 'sayFor', 'wait'], msgs: ['sıra sende'],
      hint: 'Kedi\'ye: konuşmadan sonra <b>“sıra sende” haberini sal</b> ekle. Köpek\'e: <b>“sıra sende” haberini aldığımda</b> koy, altına <b>de</b> bloğunu ekle.',
      goals: [{ t: 'Kedi haber salsın', use: 'bcast' }, { t: 'Köpek haberi alınca konuşsun', f: (a) => a.hats('recv', 'Köpek') > 0 && a.said('', 'Köpek') }, { t: 'Köpek, kediden sonra konuşsun', f: (a) => { const s = a.w.log.said; const k = s.find((x) => x.sp === 'Kedi'); const d = s.find((x) => x.sp === 'Köpek'); return !!(k && d && d.t > k.t); } }],
      sol: { Kedi: [[['flag'], ['sayFor', 'Merhaba Köpek!', 1.5], ['bcast', 'sıra sende']]], Köpek: [[['recv', 'sıra sende'], ['sayFor', 'Merhaba Kedi!', 1.5]]] } },
    { type: 'scratch', title: 'Uzaya yolculuk 🚀',
      text: `<p>Kedi haberi gönderince dekor değişiyor ve roket görünüyor. Roketin <b>göster</b> bloğunun altına 30 kez tekrarla ekle. İçine <b>y’yi 8 değiştir</b> koy. Bayrağa bas.</p>`,
      setup: { backdrop: 'cayir', sprites: [sp('Kedi', 'kedi', -100, -60, { scripts: [[['flag'],['sayFor','Hadi uzaya!',1],['bcast','uzay']],[['recv','uzay'],['hide'],['backdrop','uzay']]] }), sp('Roket', 'roket', 100, -100, { dir: 0, rot: 'all', visible: false, scripts: [[["recv","uzay"],["show"]]] })] },
      blocks: ['flag', 'recv', 'bcast', 'sayFor', 'backdrop', 'show', 'hide', 'goto', 'chy', 'repeat', 'glide', 'wait'], edit: 'Roket', msgs: ['uzay'], backdrops: ['cayir', 'uzay'],
      goals: [{ t: 'Kedi “uzay” haberini salsın', use: 'bcast' }, { t: 'Roket haberi alınca çalışsın', f: (a) => a.hats('recv', 'Roket') > 0 && a.hats('recv', 'Kedi') > 0 }, { t: 'Dekor uzaya dönsün', f: (a) => a.backdrops.includes('uzay') }, { t: 'Kedi gizlensin', f: (a) => !a.sp('Kedi').visible }, { t: 'Roket görünüp uçsun', f: (a) => a.sp('Roket').visible && a.sp('Roket').y > 80 }],
      sol: { Kedi: [[['flag'], ['backdrop', 'cayir'], ['show'], ['sayFor', 'Hadi uzaya gidelim!', 1.5], ['bcast', 'uzay']], [['recv', 'uzay'], ['hide'], ['backdrop', 'uzay']]], Roket: [[['flag'], ['hide'], ['goto', 100, -100]], [['recv', 'uzay'], ['show'], ['repeat', 30, [['chy', 8]]]]] } },
    { type: 'quiz', title: 'Sal ve bekle',
      q: 'Kedi haber verip konuşmaya devam edebilir. İsterse arkadaşının işini bitirmesini bekleyebilir. “haber sal” ile “haber sal <b>ve bekle</b>” arasındaki fark nedir?',
      opts: ['Hiçbir fark yok', '“ve bekle” haberi iki kez gönderir', '“ve bekle”, haberi alanların işi bitene kadar bekler, sonra devam eder'], a: 2,
      ok: '“sal ve bekle” sohbetlerde çok işe yarar: karşıdaki sözünü bitirene kadar beklersin.' },
    { type: 'scratch', title: 'Büyük yarış 🏁',
      text: `<p>Robo’nun son sözüne <b>başla haberini sal</b> ekle. Kedi sekmesinde <b>başla haberini aldığımda</b> ile yeni kod aç. Haberi alınca <b>x: 200, y: -40</b> konumuna süzülsün. Köpeğe de aynı haberi dinlet. Onun X sayısı 200, Y sayısı başlangıçtaki gibi -120 olsun.</p>`,
      setup: { backdrop: 'cayir', sprites: [sp('Bayrak', 'bayrak', 200, -80, { size: 150 }), sp('Robo', 'robo', 0, 110, { size: 80, scripts: [[['flag'],['sayFor','3, 2, 1',1],['sayFor','Başla!',1]]] }), sp('Kedi', 'kedi', -200, -40, { size: 80 }), sp('Köpek', 'kopek', -200, -120, { size: 80 })] },
      blocks: ['flag', 'recv', 'bcast', 'sayFor', 'goto', 'glide', 'move', 'repeat', 'next', 'wait'], msgs: ['başla'], edit: 'Robo',
      goals: [{ t: 'Robo “başla” haberini salsın', use: 'bcast' }, { t: 'Kedi ve köpek haberi alınca koşsun', f: (a) => a.hats('recv', 'Kedi') > 0 && a.hats('recv', 'Köpek') > 0 }, { t: 'Kedi bayrağa ulaşsın', f: (a) => a.touching('Kedi', 'Bayrak') }, { t: 'Köpek bayrağa ulaşsın', f: (a) => a.touching('Köpek', 'Bayrak') }],
      sol: { Robo: [[['flag'], ['sayFor', '3', 0.5], ['sayFor', '2', 0.5], ['sayFor', '1', 0.5], ['sayFor', 'Başla!', 0.5], ['bcast', 'başla']]], Kedi: [[['flag'], ['goto', -200, -40]], [['recv', 'başla'], ['glide', 2, 180, -40]]], Köpek: [[['flag'], ['goto', -200, -120]], [['recv', 'başla'], ['glide', 2.5, 180, -120]]] } },
    { type: 'scratch', title: 'Orkestra şefi',
      text: '<p>Robo\'ya tıklanınca <b>çal</b> haberini salsın. Davul ve zil bu haberi alınca kendi seslerini çalsın.</p>',
      setup: { backdrop: 'sahne', sprites: [sp('Davul', 'davul', -130, -60), sp('Zil', 'zil', 130, -60), sp('Robo', 'robo', 0, 60, { size: 90 })] },
      blocks: ['click', 'recv', 'bcast', 'sound', 'soundW', 'next', 'wait', 'sayFor'], msgs: ['çal'], noFlag: true, edit: 'Robo',
      goals: [{ t: 'Robo tıklanınca haber salsın', f: (a) => a.hats('click', 'Robo') > 0 && a.uses('bcast') }, { t: 'Davul çalsın 🥁', f: (a) => a.sounds('davul', 'Davul') > 0 }, { t: 'Zil çalsın 🔔', f: (a) => a.sounds('zil', 'Zil') > 0 }],
      sol: { Robo: [[['click'], ['bcast', 'çal']]], Davul: [[['recv', 'çal'], ['soundW', 'davul'], ['next']]], Zil: [[['recv', 'çal'], ['sound', 'zil']]] },
      play: [['click', 'Robo', 0.5]] },
    { type: 'scratch', title: '⭐ Üç perdelik sohbet',
      text: '<p>Üç kukla sırayla konuşsun! Her kukla sözünü bitirince bir sonrakine haber salsın (sahne1 → sahne2 → son). Hazır olunca ✔ Bitirdim.</p>',
      setup: { backdrop: 'sahne', sprites: [sp('Kedi', 'kedi', -150, -60), sp('Robo', 'robo', 0, -60), sp('Köpek', 'kopek', 150, -60, { dir: -90 })] },
      blocks: ['flag', 'recv', 'bcast', 'bcastw', 'sayFor', 'thinkFor', 'wait', 'next', 'sound', 'backdrop'], msgs: ['sahne1', 'sahne2', 'son'], free: true,
      goals: [{ t: 'En az iki farklı haber kullan', f: (a) => new Set(a.w.log.bcasts).size >= 2 }, { t: 'Üç kukla da konuşsun', f: (a) => ['Kedi', 'Robo', 'Köpek'].every((n) => a.said('', n)) }],
      sol: { Kedi: [[['flag'], ['sayFor', 'Merhaba!', 1], ['bcast', 'sahne1']]], Robo: [[['recv', 'sahne1'], ['sayFor', 'Selam!', 1], ['bcast', 'sahne2']]], Köpek: [[['recv', 'sahne2'], ['sayFor', 'Hav!', 1], ['bcast', 'son']]] } },
  ],
};

const STORY_BLOCKS = ['flag', 'click', 'key', 'recv', 'bcast', 'bcastw', 'move', 'turnR', 'turnL', 'goto', 'glide', 'point', 'chx', 'chy', 'sayFor', 'thinkFor', 'next', 'backdrop', 'size', 'chsize', 'color', 'show', 'hide', 'sound', 'soundW', 'note', 'wait', 'repeat', 'forever'];
const STORY_SETUP = { backdrop: 'cayir', sprites: [sp('Kedi', 'kedi', -120, -60)] };
const STORY_TEST = { backdrop: 'orman', sprites: [sp('Kedi', 'kedi', -120, -60), sp('Robo', 'robo', 120, -60)] };
const STORY_SOL = {
  Kedi: [[['flag'], ['backdrop', 'orman'], ['goto', -120, -60], ['show'], ['sayFor', 'Ormanda kayboldum!', 1], ['bcast', 'sahne1']], [['recv', 'son'], ['glide', 1, 0, -60], ['sound', 'kazandin'], ['sayFor', 'Teşekkürler!', 1]]],
  Robo: [[['flag'], ['goto', 120, -60]], [['recv', 'sahne1'], ['sayFor', 'Ben sana yardım ederim!', 1], ['backdrop', 'cayir'], ['bcast', 'son']]],
};
const MSGS = ['sahne1', 'sahne2', 'son'];

export const b24 = {
  icon: '📖', color: '#c2185b', title: 'Proje: Animasyonlu Hikâye', concept: 'Proje',
  desc: 'Kendi animasyonlu hikâyeni adım adım yap: sahne, karakterler, konuşmalar, sahne değişimi ve müzik.',
  learned: ['Büyük bir proje küçük adımlara bölünerek yapılır.', 'Hikâyenin başlangıcı, gelişmesi ve sonucu olur.', 'Haber salma, hikâyedeki olayları sıraya koyar.'],
  teacher: '<b>Hikâye tahtası (storyboard):</b> Kodlamadan önce öğrenciler bir kâğıdı 3 kareye bölsün ve hikâyelerinin başlangıç, gelişme, sonuç sahnelerini çizsin. Her karenin altına “kim ne diyor?” yazsın. Ders sonunda gönüllüler hikâyelerini projeksiyonda sınıfa göstersin.',
  steps: [
    { type: 'story', anim: 'think', title: 'Bir hikâyenin üç parçası',
      text: '<p>Her güzel hikâyenin üç parçası vardır:</p><ol class="tips"><li><b>Başlangıç:</b> Karakterler kim, nerede?</li><li><b>Gelişme:</b> Bir sorun ya da macera başlar.</li><li><b>Sonuç:</b> Sorun çözülür, hikâye biter.</li></ol><p>Bu derste kendi animasyonlu hikâyeni <b>adım adım</b> yapacaksın. Her adımda kodun bir sonraki adıma taşınır. İki kuklaya ayrı ayrı kod yazmak için üstteki kukla sekmelerine tıkla.</p>',
      pics: ['📖', '🎭', '🌲', '🚀', '🎉'] },
    { type: 'order', title: 'Proje adımları',
      text: '<p>Bir projeyi yaparken hangi sırayla çalışırız?</p>',
      items: [['💡', 'Fikir bul'], ['✏️', 'Plan çiz'], ['🎭', 'Kukla seç'], ['🧩', 'Kod yaz'], ['🐞', 'Dene'], ['🎤', 'Göster']],
      ok: 'Gerçek programcılar da böyle çalışır: fikir, plan, kod, test, paylaşım!' },
    { type: 'scratch', title: '1. adım: Sahneyi kur',
      text: '<p>Hikâyen nerede geçiyor? Aşağıdaki <b>🖼 Dekor</b> listesinden bir dekor seç ve <b>➕ Kukla ekle</b> ile en az bir karakter daha ekle. Her kukla 🏁 ile kendi yerine gitsin (x: y: konumuna git). Bitince ✔ Bitirdim.</p>',
      setup: STORY_SETUP, testSetup: STORY_TEST, shortlist: ['flag','goto','backdrop'], blocks: STORY_BLOCKS, msgs: MSGS, library: true, free: true,
      hint: `Kedinin bayrağı altına konuma git ekle. X için -120, Y için -60 yaz. İkinci kuklaya da bayrak ve konuma git ekle. X için 120, Y için -60 yaz. İkisi aynı yükseklikte mi?`,
      goals: [{ t: 'En az iki kukla olsun', f: (a) => a.w.sprites.length >= 2 }, { t: 'Kuklalar 🏁 ile yerine gitsin', f: a => a.w.sprites.filter(sp => sp.scripts.some(sc => sc[0]?.op === 'flag' && sc.some(b => b.op === 'goto'))).length >= 2 }],
      sol: { Kedi: [[['flag'], ['goto', -120, -60]]], Robo: [[['flag'], ['goto', 120, -60]]] } },
    { type: 'scratch', title: '2. adım: Konuşmalar',
      text: `<p>Kedinin mavi bloğuna tıkla. Altına <b>2 saniye de</b> ile bir soru yaz ve <b>sahne1 haberini sal</b> ekle.</p><p>İkinci kuklaya geç. <b>sahne1 haberini aldığımda</b> ile ayrı bir kod başlat. Altına cevabını yaz. Bayrağa bas. Konuşmalar sırayla mı?</p>`,
      setup: STORY_SETUP, testSetup: STORY_TEST, shortlist: ['flag','goto','sayFor','bcast','recv','wait'], blocks: STORY_BLOCKS, msgs: MSGS, library: true, free: true, keep: true,
      goals: [{ t: 'İki kukla konuşsun', f: (a) => new Set(a.w.log.said.map((s) => s.sp)).size >= 2 }, { t: 'Haber salma kullan', use: 'bcast' }, { t: '“haberini aldığımda” kullan', use: 'recv' }],
      sol: { Kedi: [[['flag'], ['goto', -120, -60], ['sayFor', 'Neredeyiz?', 2], ['bcast', 'sahne1']]],
        Robo: [[['flag'], ['goto', 120, -60]], [['recv', 'sahne1'], ['sayFor', 'Ormandayız!', 2]]] } },
    { type: 'scratch', title: '3. adım: Müzik ve son',
      text: `<p>Cevap veren kuklayı seç. Konuşma bloğuna tıkla ve altına bir ses ekle. Bayrağa bas. Sesi en son duydun mu? Bitirince <b>✔ Bitirdim</b> düğmesine bas.</p>`,
      setup: STORY_SETUP, testSetup: STORY_TEST, shortlist: ['flag','goto','sayFor','bcast','recv','sound','soundW','note','wait'], blocks: STORY_BLOCKS, msgs: MSGS, library: true, free: true, keep: true,
      goals: [{ t: 'Ses ya da nota kullan', f: (a) => a.sounds() > 0 || a.notes.length > 0 }, { t: 'Hikâye baştan sona çalışsın', f: (a) => a.w.log.said.length >= 2 && new Set(a.w.log.said.map((s) => s.sp)).size >= 2 }],
      sol: { Kedi: [[['flag'], ['goto', -120, -60], ['sayFor', 'Neredeyiz?', 2], ['bcast', 'sahne1']]],
        Robo: [[['flag'], ['goto', 120, -60]], [['recv', 'sahne1'], ['sayFor', 'Ormandayız!', 2], ['sound', 'zil']]] } },
    { type: 'story', anim: 'dance', title: 'Sunum zamanı! 🎤',
      text: '<p>Hikâyeni arkadaşına göster. Üç şey söyle:</p><ol class="tips"><li>Hikâyem ne anlatıyor?</li><li>En çok neyle uğraştım?</li><li>Hangi hatayı düzelttim? 🐞</li></ol><p>Arkadaşının hikâyesine de bir <b>güzel yorum</b> ve bir <b>öneri</b> söyle. (Sınıf önünde sunum yalnızca gönüllülerle.)</p>' },
    { type: 'scratch', title: '⭐ Bonus: Hareket ve sahne değişimi',
      text: '<p>Hızlı bitirenler için: hikâyende bir şeyler olsun: karakterler yürüsün ya da süzülsün, sahne (dekor) değişsin. Bitince ✔ Bitirdim.</p>',
      setup: STORY_SETUP, testSetup: STORY_TEST, blocks: STORY_BLOCKS, msgs: MSGS, library: true, free: true, keep: true,
      goals: [{ t: 'Dekor değişsin', f: (a) => { a.mem.bd0 ??= a.w.backdrop; return a.backdrops.some((b) => b !== a.mem.bd0); } }, { t: 'Bir kukla hareket etsin (süzül, git…)', f: (a) => a.uses('glide') || a.uses('move') || a.uses('chx') }],
      sol: STORY_SOL },
  ],
};

prepare(b21, {
  1: [{ type: 'scratch', draftId: 'sifir', title: 'Yeni tur, boş kutu',
    text: '<p>Geçen turdan 3 puan kaldı. Bayrağın altına <b>skor değişkenini 0 yap</b> ekle. Bayrağa bas. Sol üstteki sayı ne oldu?</p>',
    setup: { backdrop: 'cayir', vars: { skor: 3 }, sprites: [sp('Kedi','kedi',0,0,{ scripts: [[['flag']]] })] },
    blocks: ['flag','setv'], goals: [{ t: 'Yeni tur 0 puanla başlasın', f: a => a.flagged() && a.vars.skor === 0 }],
    sol: { Kedi: [[['flag'],['setv','skor',0]]] } }],
  2: [{ type: 'quiz', title: 'Her tıklamada bir puan',
    q: 'Kutuda 2 puan var. “Skoru 1 değiştir” iki kez çalışırsa kaç puan olur?',
    opts: ['1','4','2'], a: 1, no: 'İki parmağın açık olsun. Her tıklamada bir parmak daha aç.',
    ok: 'Önce 3, sonra 4. Birazdan elma yakaladığında da böyle puan alacaksın.' }],
});

prepare(b22, {
  1: [{ type: 'scratch', draftId: 'yer', title: 'Elma nereye kaçtı?',
    text: '<p>Elma oyununda her puandan sonra elma yer değiştiriyordu. Şimdi bir tıklamayla dene. Sarı bloğun altına <b>rastgele konuma git</b> koy. Elmayı iki kez yakala.</p>',
    setup: { backdrop: 'cayir', sprites: [sp('Elma','elma',0,0,{ scripts: [[['click']]] })] },
    blocks: ['click','gotoRand'], noFlag: true,
    goals: [{ t: 'Elmaya iki kez tıkla', f: a => a.clicks('Elma') >= 2 && a.uses('gotoRand') && (a.sp('Elma').x !== 0 || a.sp('Elma').y !== 0) }],
    sol: { Elma: [[['click'],['gotoRand']]] }, play: [['click','Elma',0.5],['click','Elma',1]] }],
});

prepare(b23, {
  2: [{ type: 'scratch', draftId: 'haber', title: 'Zili kim duydu?',
    text: '<p>Kedi kuklası bayrağa basınca <b>çal haberini sal</b> bloğuyla gizli bir mesaj gönderiyor. Şimdi <b>Zil</b> kuklasındasın: üstteki sarı <b>çal haberini aldığımda</b> bloğu bu mesajı dinliyor.</p><p>Bu sarı bloğun <b>altına</b> ses bloğunu ekle ve <b>zil</b> seç. Bayrağa bas: Kedi haberi gönderdiği anda Zil’in çaldığını gör!</p>',
    hint: 'Soldan ses bloğunu seçip sarı “çal haberini aldığımda” bloğunun hemen altına tak; ses olarak “zil” seçili olsun.',
    setup: { backdrop: 'sahne', sprites: [sp('Kedi','kedi',-100,0,{ locked:true, scripts: [[['flag'],['bcast','çal']]] }), sp('Zil','zil',100,0,{ scripts: [[['recv','çal']]] })] },
    edit: 'Zil', msgs: ['çal'], blocks: ['recv','sound'],
    goals: [{ t: 'Haberi alan zil çalsın', f: a => a.hats('recv','Zil') && a.sounds('zil','Zil') > 0 }],
    sol: { Zil: [[['recv','çal'],['sound','zil']]] } }],
});

prepare(b24, {
  2: [{ type: 'quiz', title: 'İki arkadaş aynı anda konuşmasın',
    q: 'Kedi “Merhaba” dedikten sonra köpek cevap verecek. Kedi ne zaman haber göndermeli?',
    opts: ['Konuşmasını bitirince','Konuşmadan önce','İki kukla da gizlenince'], a: 0,
    no: 'Bir arkadaşın sözünü bitirmeden konuşursan ne olur?',
    ok: 'Önce “Merhaba de 2 saniye”, sonra “haber sal”. Köpek de haberi bekler.' }],
});

addPractice(b21, {
  6: [{ type: 'scratch', draftId: 'esit', title: 'Zil tam kaçta çalsın?',
    text: '<p>Kediye her tıkladığında puan artıyor. <b>=</b> işareti “eşit mi?” diye sorar. Zil şimdi 1 puanda çalıyor. Bayrağa basıp dene.</p><p>Yalnızca <b>eğer</b> kutusundaki sayıyı değiştir. Yeniden başlat. Zil üçüncü tıklamada çalsın.</p>',
    setup: { backdrop: 'sahne', vars: { skor: 0 }, sprites: [sp('Kedi', 'kedi', 0, 0, {
      scripts: [[['click'], ['chv', 'skor', 1], ['if', cmp(V('skor'), '=', 1), [['sound', 'zil']]]]]
    })] },
    blocks: ['click', 'chv', 'if', 'sound'], reporters: ['var'], conds: ['cmp'], condDefault: cmp(V('skor'), '=', 1),
    goals: [{ t: 'İlk iki tıklama sessiz, üçüncüde zil çalsın', f: a => {
      if (a.vars.skor < 3 && a.sounds()) a.mem.early = true;
      return !a.mem.early && a.clicks('Kedi') === 3 && a.vars.skor === 3 && a.sounds('zil') === 1;
    } }],
    sol: { Kedi: [[['click'], ['chv', 'skor', 1], ['if', cmp(V('skor'), '=', 3), [['sound', 'zil']]]]] },
    play: [0.5, 1, 1.5].map(t => ['click', 'Kedi', t]) }],
});

addPractice(b22, {
  2: [{ type: 'scratch', draftId: 'sayi-sec', title: 'Zarın altı yüzü',
    text: '<p>Kediye tıkla. Hep 1 diyor. Mor blokta 1’in yanındaki <b>▾</b> ile <b>rastgele</b> seç. İlk kutuya 1, son kutuya 6 yaz.</p><p>Kediye üç kez tıkla. Aynı sayı yeniden gelebilir mi?</p>',
    setup: { backdrop: 'sahne', sprites: [sp('Kedi', 'kedi', 0, -40, { scripts: [[['click'], ['say', 1]]] })] },
    blocks: ['click', 'say'], reporters: ['rand'], noFlag: true,
    goals: [{ t: 'Kedi üç kez 1 ile 6 arasında sayı söylesin', f: a => a.sp('Kedi').scripts.some(([hat, b]) =>
      hat.op === 'click' && b?.args.t?.r === 'rand' && +b.args.t.a === 1 && +b.args.t.b === 6) &&
      a.w.log.said.filter(s => /^[1-6]$/.test(s.text)).length >= 3 }],
    sol: { Kedi: [[['click'], ['say', R(1, 6)]]] }, play: [0.5, 1, 1.5].map(t => ['click', 'Kedi', t]) }],
});

addPractice(b23, {
  7: [{ type: 'scratch', draftId: 'bekle', title: 'Zil susunca konuş',
    text: '<p>Kedi “çal” haberini verince zil bir süre çalıyor. Kedi zilin bitmesini beklesin. Bayrağın altına <b>çal haberini sal ve bekle</b> ekle. Altına <b>Bitti de</b> koy.</p><p>Bayrağa bas. Önce sesi mi duydun, yazıyı mı gördün?</p>',
    setup: { backdrop: 'sahne', sprites: [
      sp('Kedi', 'kedi', -100, 0, { scripts: [[['flag']]] }),
      sp('Zil', 'zil', 100, 0, { locked: true, scripts: [[['recv', 'çal'], ['soundW', 'zil']]] }),
    ] },
    edit: 'Kedi', blocks: ['flag', 'bcast', 'bcastw', 'say'], msgs: ['çal'],
    hint: 'İki sarı haber bloğunun sonunu oku. “Ve bekle” yazanı seç. Zil kendi işini bitirince kedi sonraki bloğa geçer.',
    goals: [{ t: 'Zil bittikten sonra kedi “Bitti” desin', f: a => a.uses('bcastw') && a.sounds('zil') &&
      a.said('bitti', 'Kedi') && a.w.log.said[0].t - a.w.log.sounds[0].t >= 0.75 }],
    sol: { Kedi: [[['flag'], ['bcastw', 'çal'], ['say', 'Bitti']]] } }],
});
