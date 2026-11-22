// 2. hafta: Hata ayıklama ve döngüler (5–8. bölümler)
import { lesson, weekCover, weekEnd, player, quiz, botsay, grid, code, chips, robo, beat } from './yardim.mjs';

const W = 2;
const L1 = lesson({ week: W, idx: 1, no: 5, color: '#e0457b', icon: '🐞', title: 'Bug Avı: Hata Ayıklama', desc: 'Programlarda hata var! Robo\'yu izle, hatalı komutu bul ve düzelt.' });
const L2 = lesson({ week: W, idx: 2, no: 6, color: '#8a5cff', icon: '🔁', title: 'Tekrar Tekrar: Döngüler', desc: 'Aynı komutları tekrar tekrar yazmak yerine “Tekrarla” bloğu ile kısa programlar yaz.' });
const L3 = lesson({ week: W, idx: 3, no: 7, color: '#d946ef', icon: '🧶', title: 'Desenler ve İç İçe Döngüler', desc: 'İki tur alkışla. Sonra Robo’nun her yıldız için neyi tekrarladığını bul.' });
const L4 = lesson({ week: W, idx: 4, no: 8, color: '#f59e0b', icon: '🏰', title: 'Labirent Görevi', desc: 'Seviye sonu! Döngüleri, anahtarları ve yıldızları birlikte kullan.' });
const bug = (bad, good) => [['🐞 Hatalı', bad], ['✅ Düzeltilmiş', good]];

const slides = [
  weekCover({ week: W, title: 'Hata Ayıklama ve Döngüler', color: '#e0457b', lessons: [['🐞', 'Bug avı'], ['🔁', 'Döngüler'], ['🧶', 'İç içe döngü'], ['🏰', 'Labirent']],
    note: 'Bu hafta hata bulmayı ve döngüyü öğreniyoruz. Oynatıcılarda <b>🐞 Hatalı / ✅ Düzeltilmiş</b> sekmeleri var: önce hatalıyı oynatın, sonra düzeltilmişi.' }),

  /* ---------------- 5. BÖLÜM: BUG AVI ---------------- */
  L1.cover('Sorun: “Hiç yanlış bir şey yapıp sonra düzelttiniz mi?” Programcılar da her gün hata yapar!'),
  L1.s({ tag: 'YENİ KELİME', title: 'Programda böcek var! 🐞',
    body: botsay('<p>Bazen program istediğimiz gibi çalışmaz. Programdaki hataya <b>bug</b> (böcek) denir.</p><p>Çok eskiden bir bilgisayarın içine <b>gerçek bir güve</b> girmiş ve onu bozmuş! O günden beri hatalara “bug” deniyor. 🦋</p>', 'think'),
    note: 'Hata yapmak programcılığın doğal parçası. “Hata yapmaktan korkmayın, hatayı bulmak bir oyun!” deyin.' }),
  L1.s({ tag: 'YENİ KELİME', title: '🔍 Hata ayıklama',
    body: `<div class="card" style="font-size:44px;font-weight:800;border:6px solid var(--lc)">Hatayı bulup düzeltmeye <b style="color:var(--lc)">hata ayıklama</b> denir.</div>
<p style="margin-top:34px">Bug avcısının 3 adımı:</p>
<p class="f">1️⃣ <b>▶ Çalıştır</b>, Robo\'yu dikkatle <b>izle</b>.</p>
<p class="f">2️⃣ Robo <b>nerede</b> yanlış yaptı?</p>
<p class="f">3️⃣ O bloğu <b>✖ sil</b>, doğrusunu koy. Tekrar çalıştır!</p>`,
    note: 'Bu üç adımı tahtaya da yazın. Bilgisayarda hata çıkınca çocuklar bu adımlara baksın.' }),
  L1.game({ title: '🧦 Bozuk tarif',
    body: `<div class="row"><div class="col"><p>Bu algoritmada bir <b>bug</b> var. Bul!</p>
<div class="card"><p>1. 🧦 Çorabı giy</p><p>2. 👟 Ayakkabıyı giy</p><p>3. 🎀 Ayakkabıyı bağla</p><p class="f" style="color:var(--no)">4. 🧦 Çorabı çıkar ← 🐞</p></div>
<p class="f" style="margin-top:20px">Ayakkabı ayakta, çorap nasıl çıkar? 😄 4. adımı <b>sil</b>!</p></div><div style="flex:0 0 260px">${robo('think', 240)}</div></div>`,
    note: 'Önce sınıfa okutun, kimse görmezse 4. adımı gösterin. Sonra çocuklar kendi bozuk tariflerini uydursun.' }),
  L1.hard({ title: 'Eksik adım',
    body: player({ map: ['S....G'], progs: bug('FFFF', 'FFFFF'), under: '<p class="f" style="margin-top:12px">Önce 🐞 hatalıyı oynat: Robo nerede kaldı? <b>Kaç adım eksik?</b></p>' }),
    note: 'Hatalı programı oynatın: Robo pilden bir önce durur. Kareleri sayın, sonra ✅ sekmesine geçip doğrusunu oynatın.' }),
  L1.s({ tag: 'BUG AVI 🐞', title: 'Yanlış dönüş',
    body: player({ map: ['S..', '##.', '##G'], lr: true, progs: bug('FFLFF', 'FFRFF'), under: '<p class="f">Robo köşede <b>yanlış yöne</b> dönüyor. Hangi blok?</p>' }),
    note: 'Hatalıda Robo sola döner ve ağaca çarpar. Hatalı blok kırmızı çerçeveyle işaretlenir: aslında hata ondan önceki dönüşte!' }),
  L1.s({ tag: 'SORU 🤔', body: quiz({ q: 'Robo pile gitmeli. Bu programda <b>hangi blok</b> hatalı?', pic: `<div style="display:flex;gap:26px;align-items:center">${grid(['..G', '.##', 'S##'], { dir: 'N', size: 120 })}${code('FFLFF', { w: 300 })}</div>`, v: true,
    opts: ['1. blok (İleri git)', '3. blok (Sola dön)', '5. blok (İleri git)'], a: 1, why: 'Yukarı çıkınca Robo <b>sağa</b> dönmeli. 3. blok yanlış.' }),
    note: 'Parmakla takip edin: iki kez yukarı, sonra pil sağda. Sola dönerse duvara bakar.' }),
  L1.hard({ title: 'Komutlar doğru, sıra yanlış!',
    body: player({ map: ['k.S.DG'], progs: bug('FFFFFBB', 'BBFFFFF'), under: '<p class="f">İki programda da <b>aynı bloklar</b> var. Fark ne? Önce anahtar 🔑, sonra kapı 🚪!</p>' }),
    note: 'Bazen hiçbir blok yanlış değildir, sadece <b>sırası</b> yanlıştır. Blokları sürükleyerek sıra değiştirilebilir.' }),
  L1.s({ tag: 'BUG AVI 🐞', title: 'Fazladan bir blok',
    body: player({ map: ['#...G', '#.###', 'S*...'], progs: bug('FFLFFRFFF', 'FLFFRFFF'), under: '<p class="f">Bu sefer programda <b>fazladan</b> bir blok var. Hangisi?</p>' }),
    note: 'Hatalıda Robo bir kare fazla ilerleyip ağaca çarpar. Fazla “İleri git” silinince düzelir.' }),
  L1.pc(['🐞 Eksik adım', '🐞 Yanlış dönüş', '❓ Hangi blok hatalı?', '💦 Neden suya düştü?', '🐞 Fazladan bir blok', '🔀 Sıra karışmış!', '⭐ İki bug birden', '⭐ Büyük bug avı']),

  /* ---------------- 6. BÖLÜM: DÖNGÜLER ---------------- */
  L2.cover('Üç kez alkışlayarak başlayın. Her alkışta birlikte sayın: 1, 2, 3.'),
  L2.s({ title: 'Üç adım, bir Tekrarla kutusu',
    body: `<div class="row"><div class="col"><p>Robo üç adım gitsin.</p><p>${chips('FFF')}</p></div><div class="col">${code('3(F)', { w: 440 })}</div></div>`,
    note: 'Her ileri okunu parmağınızla gösterin. Sonra kutudaki 3’ü ve içindeki tek İleri git bloğunu gösterin.' }),
  L2.s({ body: quiz({ q: 'Robo kaç kare ileri gider?', pic: code('3(F)', { w: 420 }),
    opts: ['1 kare', '2 kare', '3 kare'], a: 2, why: 'Her turda bir kare. Üç turda üç kare!' }) }),
  L2.s({ title: 'Robo ile birlikte say',
    body: player({ map: ['S..G'], prog: '3(F)', stack: false }),
    note: 'Oynat’a basın. Robo her kare ilerlediğinde bir sayı söyleyin.' }),
  L2.s({ title: 'Önce ilerle, sonra dön',
    body: player({ map: ['S...', '###G'], prog: '3(F)RF', lr: true, size: 100 }),
    note: 'Dönüş bloğu kutunun altında. Robo üç adımı bitirince bir kez sağa döner.' }),
  L2.pc(['👀 İzle: Üç adım', '🔁 İlk döngün', '➡ Köşeye kadar git', '⭐ Bonus: İki basamak'],
    'İlk döngüyü birlikte kurun. Köşeli yolda çocuklar sadece sayıyı 3 yapacak. Ardından Bitir’e basabilirler. Bonus merdivende bloklar hazır; yalnızca sayıyı 2 yaparlar.'),

  /* ---------------- 7. BÖLÜM: İÇ İÇE DÖNGÜ ---------------- */
  L3.cover('Çantadan kalem kutusunu çıkararak “iç içe”yi gösterin. Ardından sınıfla iki tur ritim oynayın.'),
  L3.game({ title: 'İki tur alkış',
    body: beat('2(2(A)M)'),
    note: 'Bir tur: iki alkış, sonra masaya hafifçe vur. İkinci turda alkışları yine 1, 2 diye sayın. Mor kutu turu, turuncu kutu alkışı tekrarlar.' }),
  L3.s({ title: 'Her yıldız iki adım uzakta',
    body: `${grid(['S.*.*G'], { size: 104 })}<p>İki adım git, yıldızı al. Sonra aynısını yap.</p>`,
    note: 'Yıldızlara kadar parmağınızla kareleri sayın. İki yıldız da alınınca pile bir adım kalıyor.' }),
  L3.s({ title: 'İki yıldız, iki tur',
    body: player({ map: ['S.*.*G'], prog: '2(2(F)P)F', stack: false, size: 96 }),
    note: 'Küçük kutuyu gösterip “Her yıldıza giderken 1, 2” deyin. Büyük kutu bu işi iki yıldız için tekrarlar. En alttaki tek adım Robo’yu pile götürür.' }),
  L3.s({ body: quiz({ q: 'Robo ilk yıldızı aldı. İkinci yıldıza giderken kaç adım atar?',
    opts: ['Yine iki adım', 'Bir adım'], a: 0, why: 'Küçük döngü baştan çalışır. Yine iki adım!' }) }),
  L3.pc(['👀 İzle: İki yıldız', '⬆ Küçük kutuyu doldur', '🔁 Bu kez üç yıldız', '⭐ Bonus: Yıldızlar biraz uzakta'],
    'İlk görevde boş küçük kutuya tıklayıp bir İleri git bloğu koyun. Üç yıldızlı görevde çocuklar yalnızca büyük kutunun sayısını 3 yapacak. Sonra Bitir’e basabilirler. Bonusta önce küçük kutunun sayısını değiştirirler. Gölün köşesinde dönme ve iki sıralı tarla sonraki bonuslardır.'),

  /* ---------------- 8. BÖLÜM: LABİRENT ---------------- */
  L4.cover('Seviye sonu! Bugün yeni bir şey yok: öğrendiklerimizi birleştiriyoruz.'),
  L4.s({ tag: 'SEVİYE SONU 🏰', title: 'Hepsini birleştir!',
    body: botsay('<p>Öğrendiğin her şeyi kullanma zamanı:</p><p>📋 sıralama · ↕️ ileri-geri · 🔄 dönüşler · 🔑 anahtar · 🔁 döngü</p><p>Her labirentte: önce <b>plan</b>, sonra <b>program</b>, çalışmazsa <b>bug avı</b>! 🐞</p>', 'dance') }),
  L4.s({ tag: 'PLAN 📝', title: 'Büyük işi parçalara böl',
    body: `<div class="row"><div style="flex:0 0 auto">${grid(['S..#k', '##.#.', 'G#...', '.#D##', '...##'], { size: 104 })}</div><div class="col"><p>Kale kapısı çok uzun bir yol. Parçalara bölelim:</p>
<p class="f">1️⃣ Anahtara git 🔑</p><p class="f">2️⃣ Geri gel ⬇</p><p class="f">3️⃣ Kapıdan geç 🚪</p><p class="f">4️⃣ Pile ulaş 🔋</p><p class="f soft">Her parçayı ayrı yaz, ayrı dene!</p></div></div>`,
    note: 'Parmakla yolu çizin. Her parça bitince “Burada çalışıyor mu?” diye deneyin. Büyük problem = küçük problemler.' }),
  L4.s({ tag: 'İZLE 👀', title: 'Isınma turu',
    body: player({ map: ['S.~..', '#.~.#', '#...G'], prog: 'FRFFL3(F)', lr: true, stack: false }) }),
  L4.s({ tag: 'İZLE 👀', title: 'Küçük anahtar',
    body: player({ map: ['S.k.DG'], prog: '5(F)', stack: false, codeW: 420, under: '<p class="f" style="margin-top:12px">Döngü anahtarın ve kapının üstünden de geçer!</p>' }) }),
  L4.s({ tag: 'SORU 🤔', body: quiz({ q: 'İki program da Robo\'yu pile götürüyor. Hangisi <b>daha kısa</b>?', v: true,
    opts: ['🔁 4 kez ⬆ · ↱ · 🔁 2 kez ⬆', chips('FFFFRFF')], a: 0, why: 'Döngülü program <b>3 blok</b>, uzun program 7 blok.' }) }),
  L4.hard({ title: 'Önce çalışsın, sonra kısalsın',
    body: `<div class="row"><div class="col"><p class="f">1️⃣ Önce <b>çalışan</b> bir program yaz. Uzun olsa da olur!</p><p class="f">2️⃣ Robo pile ulaştı mı? 🔋 ✅</p><p class="f">3️⃣ Sonra <b>tekrar eden parçaları</b> bul, döngüye al.</p><p class="f">⭐⭐⭐ Daha az blok = daha çok yıldız!</p></div><div style="flex:0 0 260px">${robo('think', 240)}</div></div>`,
    note: 'Çocuklar en kısa programı ilk seferde yazmaya çalışınca takılıyor. Önce çalışsın, sonra kısaltırız.' }),
  L4.s({ tag: 'İZLE 👀', title: 'Yıldız tarlası',
    body: player({ map: ['S*.*.', 'G*.*.'], prog: '2(FPF)RFR2(FPF)', stack: false, lr: true, cols: true }) }),
  L4.game({ title: '🏰 Labirent yarışması',
    body: `<div class="row"><div class="col"><ol><li class="f">İkişer kişilik gruplar olun.</li><li class="f">Kareli kâğıda labirent çizin: en az bir 🔑 ve bir 🚪.</li><li class="f">Labirentleri <b>değiştirin</b>.</li><li class="f">Arkadaşınızın labirentine oklarla program yazın.</li><li class="f">🏆 En <b>kısa</b> çalışan program kazanır!</li></ol></div><div style="flex:0 0 260px">${robo('dance', 240)}</div></div>` }),
  L4.pc(['🏁 Isınma turu', '🔑 Küçük anahtar', '🏰 Kale kapısı', '❓ Hangisi kısa?', '⭐ Tek sıra yıldız', '🌱 Yıldız tarlası', '⭐ Spiral', '⭐ Çifte kapı', '⭐ Usta işi']),

  weekEnd({ week: W, color: '#e0457b', next: 'Fonksiyonlar ve koşullar 🧩❓',
    items: ['Programdaki hataya <b>bug</b>, düzeltmeye <b>hata ayıklama</b> denir.', 'Hatayı bulmak için programı <b>çalıştırıp izleriz</b>.', '<b>Döngü</b> komutları tekrar ettirir, programı kısaltır.', 'Döngünün <b>içindeki</b> blok her turda, <b>dışındaki</b> 1 kez çalışır.', '<b>Büyük döngü</b> her tur attığında <b>küçük döngü</b> baştan çalışır.', 'Önce <b>çalışan</b> program, sonra <b>kısa</b> program!'] }),
];

export default { title: 'Hata Ayıklama ve Döngüler', slides };
