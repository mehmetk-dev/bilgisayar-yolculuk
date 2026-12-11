// 4. hafta: Scratch'e merhaba (13–16. bölümler)
import { lesson, weekCover, weekEnd, quiz, botsay, robo, ders, scratch, blocks, costumes } from './yardim.mjs';

const D = await ders(4);
const W = 4;
const L1 = lesson({ week: W, idx: 1, no: 13, color: '#4c97ff', icon: '🐱', title: 'Scratch Dünyasına Merhaba', desc: 'Sahne, kukla ve renkli bloklar! İlk Scratch programını yaz, kediyi yürüt ve konuştur.' });
const L2 = lesson({ week: W, idx: 2, no: 14, color: '#2f6fd6', icon: '🧭', title: 'Hareket ve Koordinatlar', desc: 'Sahne bir harita: x sağ-sol, y yukarı-aşağı. Kuklaları istediğin yere gönder.' });
const L3 = lesson({ week: W, idx: 3, no: 15, color: '#e0a100', icon: '⚡', title: 'Olaylar: Ne Zaman?', desc: 'Tuşa basınca, kuklaya tıklayınca… Program ne zaman başlar?' });
const L4 = lesson({ week: W, idx: 4, no: 16, color: '#9966ff', icon: '🎭', title: 'Görünüm: Kostüm ve Animasyon', desc: 'Kostüm değiştir, büyü-küçül, renk değiştir, kaybol! Kuklalarına can ver.' });
const sp = (name, costume, x = 0, y = 0, o = {}) => ({ name, costume, x, y, ...o });
const RUN = 'Önce kodu sesli okutun (“bayrağa basılınca… 50 adım git”), sonra <b>🏁</b> ile çalıştırın. Çalışan blok sarı parlar.';

const slides = [
  weekCover({ week: W, title: 'Scratch\'e Merhaba', color: '#4c97ff', lessons: [['🐱', 'Sahne ve kukla'], ['🧭', 'Koordinatlar'], ['⚡', 'Olaylar'], ['🎭', 'Animasyon']],
    note: 'Bu haftadan itibaren Scratch\'e benzeyen bloklarla çalışıyoruz. Sahnelerde <b>🏁</b> çalıştırır, <b>⏹</b> durdurur, <b>↺</b> başa alır. Tuşlu görevlerde ekrandaki ok düğmelerini basılı tutun.' }),

  /* ---------------- 13. BÖLÜM ---------------- */
  L1.cover('Robo\'yu oklarla yönettik. Şimdi kendi oyunlarımızı, animasyonlarımızı yapacağız!'),
  L1.s({ tag: 'YENİ DÜNYA 🐱', title: 'Scratch dünyasına hoş geldin!',
    body: botsay('<p>Şimdiye kadar beni oklarla yönettin. Şimdi <b>Scratch</b> gibi çalışan bir dünyaya geçiyoruz.</p><p>Kendi <b>oyunlarını</b>, <b>animasyonlarını</b> ve <b>hikâyelerini</b> yapabileceksin! 🎮</p>', 'dance'),
    note: 'Scratch dünyada milyonlarca çocuğun kullandığı bir programlama dili. Okulda ya da evde scratch.mit.edu adresinden de denenebilir.' }),
  L1.s({ tag: 'YENİ KELİMELER', title: 'Sahne, kukla, dekor',
    body: `<div class="row" style="align-items:flex-start"><div class="col"><p>🐱 <b>Kukla:</b> sahnede hareket eden karakter.</p><p>🌄 <b>Dekor:</b> arkadaki resim.</p><p>🖼️ <b>Sahne:</b> hepsinin oynadığı yer.</p></div><div style="flex:0 0 600px">${scratch(D.b13, 'İlk kodun', { nocode: true })}</div></div>`,
    note: 'Sahneyi gösterin: kedi ve yıldız <b>kukla</b>, arkadaki çayır <b>dekor</b>. 🏁 ile kedi yürür.' }),
  L1.s({ tag: 'BLOKLAR 🧱', title: 'Bloklar renklerine göre ayrılır',
    body: `<div class="row" style="align-items:flex-start;gap:60px"><div class="col"><p class="f"><b style="color:#d49b00">Sarı: Olaylar</b> · program <b>ne zaman</b> başlar</p><p class="f"><b style="color:#4c97ff">Mavi: Hareket</b> · git, dön</p><p class="f"><b style="color:#9966ff">Mor: Görünüm</b> · konuş, kostüm</p><p class="f"><b style="color:#cf63cf">Pembe: Ses</b> · ses çal</p><p class="f"><b style="color:#e08a00">Turuncu: Kontrol</b> · bekle, tekrarla</p></div>
<div class="col">${blocks([[['flag']], [['move', 10]], [['sayFor', 'Merhaba!', 2]], [['sound', 'miyav']], [['wait', 1]]])}</div></div>`,
    note: 'Renkleri ezberletmeye gerek yok; “Hareket mavi” gibi birkaçını sorun. Bilgisayarda bloklar soldaki renkli düğmelerin altında.' }),
  L1.game({ title: '🧍 İnsan Scratch',
    body: `<div class="row"><div class="col"><ol><li class="f">Tahtaya büyük bir 🏁 çizin.</li><li class="f">Bir öğrenci <b>kukla</b> olur.</li><li class="f">Diğerleri kâğıtlara blok yazar: “10 adım git”, “Merhaba de”.</li><li class="f">Kâğıtları sıraya dizin, <b>bayrağa dokunun</b>!</li><li class="f">Kukla blokları <b>yukarıdan aşağıya</b> sırayla yapar.</li></ol></div><div style="flex:0 0 260px">${robo('dance', 240)}</div></div>` }),
  L1.s({ tag: 'SORU 🤔', body: quiz({ q: 'Scratch\'te sahnede hareket eden karakterlere ne denir?', opts: ['🐱 Kukla', '🌄 Dekor', '🧱 Blok'], a: 0, why: 'Hareket eden karakterlere <b>kukla</b> denir.' }) }),
  L1.s({ tag: 'İZLE 👀', title: 'İlk kod: kedi yıldıza koşsun!', body: scratch(D.b13, 'İlk kodun', { top: '<p class="demo-guide">Bayrağa bas. Kedinin yıldıza ulaştığını izle.</p>' }),
    note: RUN + ' Önce 10 adımı deneyin. Sonra 50 yazıp kedinin nerede duracağını tahmin ettirin.' }),
  L1.hard({ title: 'Her program sarı bir olay bloğuyla başlar!',
    body: scratch(D.b13, 'İlk kodun', { top: '<p class="demo-guide">Önce bayraksız kodu seçip bayrağa bas. Sonra olay bloğu olan kodu seç ve aynı düğmeyi yeniden dene.</p>',  variants: [['🐞 Olay bloğu yok', { Kedi: [[['move', 50]]] }], ['✅ Olay bloğu var', { Kedi: [[['flag'], ['move', 50]]] }]] }),
    note: 'İlk sekmede 🏁\'a basın: hiçbir şey olmaz! Çünkü kedi <b>ne zaman</b> başlayacağını bilmiyor. Bu, çocukların en sık yaptığı hata.' }),
  L1.s({ tag: 'İZLE 👀', title: 'Konuşan kedi', body: scratch(D.b13, 'Konuşan kedi', { top: '<p class="demo-guide">Bayrağa bas. Kedi yürümeye başlamadan önce ne söylüyor?</p>' }), note: 'Bloklar yukarıdan aşağıya sırayla çalışır: önce konuşur, sonra yürür, sonra yine konuşur.' }),
  L1.s({ tag: 'SORU 🤔', body: quiz({ q: 'Bir betikteki bloklar hangi sırayla çalışır?', v: true, opts: ['⬆ Aşağıdan yukarıya', '🎲 Hepsi rastgele', '⬇ Yukarıdan aşağıya, sırayla'], a: 2, why: 'Tıpkı Robo\'da olduğu gibi: <b>yukarıdan aşağıya</b>.' }) }),
  L1.s({ tag: 'İZLE 👀', title: 'Dik açı turu: 4 × 90', body: scratch(D.b13, 'Dik açı turu', { top: '<p class="demo-guide">Bayrağa bas. Kedi her döndüğünde say. Kaç dönüşte başladığı yöne baktı?</p>' }),
    note: '90 derece = bir köşe kadar dönmek. 4 kez 90 = tam tur. Derece kelimesini “köşe kadar dönmek” diye anlatın.' }),
  L1.pc(['🐱 İlk kodun', '💬 Konuşan kedi', '❓ Bloklar hangi sırayla?', '💃 Dans eden kedi', '⭐ Dik açı turu', '⭐ Daha ince tur', '🎭 Kendi gösterin']),

  /* ---------------- 14. BÖLÜM ---------------- */
  L2.cover('Tahtanın ortasına bir nokta koyun. Öğrenciler parmaklarıyla önce sağ ve solu, sonra yukarı ve aşağıyı göstersin.'),
  ...[
    ['Kediyi sağa götür', 'İlk kutuda 100, ikinci kutuda 0 var. Bayrağa basmadan önce kedinin yerini göster.', 'Yatay çizgideki 100 işaretini gösterin. İlk denemede kutuya tıklayıp 100 yazmayı öğrenci ekranında modelleyin.'],
    ['Karşıdaki yıldıza geç', 'Bu kez x kutusunda -100 yazıyor. Kedi hangi tarafta duracak?', 'Önce eksi tuşuna, sonra rakamlara basmayı gösterin. Kedi iki örnekte de aynı yükseklikte kaldı.'],
    ['Kediyi yukarı götür', 'x sıfır. y kutusuna 80 yazarsak ne değişir?', 'Yüksekliği anlatırken parmağınızı dik çizgide gezdirin.'],
    ['Aşağıdaki yıldızı bul', 'Yıldız ortanın altında. Haritada hangi sayıyı görüyorsun?', 'Alt çizgideki -80 işaretini okutun.'],
    ['İki kutuyu birlikte kullan', 'Sağ üstteki yıldızın iki sayısını söyle. Bayrakla tahminini kontrol et.', 'Yıldızdan aşağı inerek x değerini, sola giderek y değerini okutun.'],
  ].map(([title, prompt, note]) => L2.s({ tag: 'TAHMİN ET', title, body: scratch(D.b14, title, { top: `<p class="demo-guide">${prompt}</p>` }), note })),
  L2.s({ tag: 'SORU', body: quiz({ q: 'Kedi sağ üstte. Yıldız tam altında. Hangi kutuyu değiştirirsin?', opts: ['Yalnız y', 'Yalnız x', 'İkisini de'], a: 0, why: 'Yükseklik değişiyor. x aynı kalır.' }) }),
  L2.pc(D.b14.steps.map((s) => s.title)),

  /* ---------------- 15. BÖLÜM ---------------- */
  L3.cover('Sorun: “Kapı zili çalınca ne yaparsınız?” Bugün programın NE ZAMAN başlayacağını öğreniyoruz.'),
  L3.s({ tag: 'OLAYLAR ⚡', title: 'Program ne zaman başlar?',
    body: `<div class="row" style="align-items:flex-start"><div class="col"><p>Olay blokları <b>kapı zili</b> gibidir 🔔</p><p class="f">Zil çalınca kapıya gidersin.</p><p class="f">Tuşa basılınca kukla hareket eder!</p><p class="f">Olay blokları <b style="color:#d49b00">sarıdır</b> ve betiğin <b>en üstünde</b> durur.</p></div><div class="col">${blocks([[['flag']], [['key', 'right']], [['click']]])}</div></div>` }),
  L3.game({ title: '👏 Olay–tepki oyunu',
    body: `<div class="row"><div class="col"><p class="f">👏 Ben <b>alkışlayınca</b> → ayağa kalkın.</p><p class="f">🎵 <b>Islık</b> çalınca → oturun.</p><p class="f">📛 <b>Adınızı</b> söyleyince → el sallayın.</p><p class="f">Herkes aynı anda <b>birçok olayı</b> dinliyor!</p></div><div style="flex:0 0 260px">${robo('wave', 240)}</div></div>` }),
  L3.s({ tag: 'İZLE 👀', title: 'Klavye ile yürüt', body: scratch(D.b15, 'Klavye ile yürüt', { top: '<p class="demo-guide">Sahnenin altındaki sağ oku basılı tut. Yıldıza ulaşınca sol okla elmaya git.</p>' }),
    note: 'İki ayrı betik var: biri sağ ok, biri sol ok için. Sahnenin altındaki ← → düğmelerini <b>basılı tutun</b>. (Bu slaytta klavyenin ok tuşları sahneye gider; slayt değiştirmek için › düğmesini kullanın.)' }),
  L3.s({ tag: 'İZLE 👀', title: 'Peynir avı: dört yön', body: scratch(D.b15, 'Peynir avı', { top: '<p class="demo-guide">Sahnenin altındaki oklarla fareyi peynire götür. Yükselmek için hangi oka basmalısın?</p>',  sm: true }),
    note: 'Sağ/sol için x, yukarı/aşağı için y değişir. Aşağı ve sol için sayının önünde − var.' }),
  L3.s({ tag: 'SORU 🤔', body: quiz({ q: 'Bir kuklanın <b>birden fazla betiği</b> olabilir mi?', v: true, opts: ['Evet, her biri kendi olay bloğuyla başlar', 'Hayır, sadece bir tane', 'Sadece iki tane olabilir'], a: 0, why: 'Her betik kendi <b>olay bloğuyla</b> başlar. İstediğin kadar olabilir.' }) }),
  L3.s({ tag: 'İZLE 👀', title: 'Bana tıkla!', body: scratch(D.b15, 'Bana tıkla', { top: '<p class="demo-guide">Sahnedeki kediye dokun. Balonda ne yazdığını oku.</p>' }), note: 'Sahnedeki kediye fareyle (ya da parmakla) tıklayın. Hoparlör yoksa ses 🔊 yazısıyla görünür.' }),
  L3.s({ tag: 'İZLE 👀', title: 'Hayvan orkestrası 🎶', body: scratch(D.b15, 'Hayvan orkestrası', { top: '<p class="demo-guide">Sahnedeki kediye, köpeğe ve davula sırayla dokun. Her biri hangi sesi çıkarıyor?</p>',  sm: true }), note: 'Üç kukla, her birinin kendi betiği var. Üstteki sekmelerle kuklalar arasında geçin. Sahnede her birine tıklayın.' }),
  L3.s({ tag: 'İZLE 👀', title: 'Zıplayan Robo', body: scratch(D.b15, 'Zıplayan Robo', { top: '<p class="demo-guide">Bayrağa bas, sonra sahnenin altındaki boşluk düğmesine dokun. Robo ne zaman zıpladı?</p>' }), note: 'İki betik birden: 🏁 ile başlar, <b>boşluk</b> düğmesiyle zıplar.' }),
  L3.s({ tag: 'SORU 🤔', body: quiz({ q: 'Bir oyunda karakteri <b>klavyeyle</b> yönetmek için hangi olay bloğu uygundur?', v: true, opts: ['🏁 tıklandığında', 'bu kukla tıklanınca', '… tuşuna basılınca'], a: 2, why: 'Klavye için <b>tuşuna basılınca</b> bloğu.' }) }),
  L3.pc(['➡ Klavye ile yürüt', '🧀 Peynire doğru', '🧀 Peynir avı', '❓ Kaç betik?', '👆 Bana tıkla!', '🎶 Hayvan orkestrası', '🤖 Zıplayan Robo', '❓ Oyun karakteri', '⭐ Uğur böceği']),

  /* ---------------- 16. BÖLÜM ---------------- */
  L4.cover('Sorun: “Çizgi filmler nasıl hareket ediyor?” Bugün öğreneceğiz!'),
  L4.s({ tag: 'KOSTÜM 👕', title: 'Kuklaların kıyafet dolabı',
    body: `<div class="row"><div class="col"><p>Kedinin <b>iki kostümü</b> var: bacakları farklı yerde.</p>${costumes('kedi')}</div><div style="flex:0 0 auto;text-align:center"><div class="flipper f" data-c="kedi" data-ms="50"></div><p class="f" style="margin-top:14px">Hızlıca değiştirince… <b>yürüyor!</b> 🎬</p></div></div>`,
    note: 'Kostümleri hızlıca değiştirmeye <b>animasyon</b> denir. Çizgi filmler de böyle yapılır: saniyede çok sayıda resim.' }),
  L4.game({ title: '📒 Kâğıt animasyon',
    body: `<div class="row"><div class="col"><ol><li class="f">Not kâğıtlarının köşesine bir <b>çöp adam</b> çiz.</li><li class="f">Her sayfada onu <b>biraz farklı</b> çiz (kolu biraz yukarıda).</li><li class="f">Sayfaları <b>hızlıca</b> çevir!</li></ol><p class="f">Scratch\'te: <b>sonraki kostüm + bekle</b> = hareket</p></div><div style="flex:0 0 400px">${blocks([[['repeat', 10, [['next'], ['wait', 0.1]]]]])}</div></div>` }),
  L4.s({ tag: 'İZLE 👀', title: 'Yürüyen kedi', body: scratch(D.b16, 'Yürüyen kedi', { top: '<p class="demo-guide">Bayrağa bas. Kedi ilerlerken patilerine bak.</p>' }), note: 'Tekrarla içinde: biraz ilerle, kostüm değiştir, biraz bekle.' }),
  L4.hard({ title: 'Bekle bloğunu unutma!',
    body: scratch(D.b16, 'Yürüyen kedi', { top: '<p class="demo-guide">İki örneği sırayla seç. Her seçimden sonra bayrağa bas. Hangisinde adımları daha rahat görüyorsun?</p>',  variants: [['🐞 Bekle yok', { Kedi: [[['flag'], ['repeat', 12, [['move', 10], ['next']]]]] }], ['✅ Bekle var', D.b16.steps.find((s) => s.title.startsWith('Yürüyen kedi')).sol]] }),
    note: 'Bekle olmadan kedi göz açıp kapayıncaya kadar gider; kostüm değişimini göremeyiz. Bekleme süresini kısaltınca animasyon hızlanır.' }),
  L4.s({ tag: 'İZLE 👀', title: 'Büyü, küçül', body: scratch(D.b16, 'Büyü, küçül', { top: '<p class="demo-guide">Bayrağa bas. Yıldızın önce büyüyüp sonra eski boyuna dönmesini izle.</p>' }) }),
  L4.s({ tag: 'İZLE 👀', title: 'Renk değiştiren balık', body: scratch(D.b16, 'Renk değiştiren balık', { top: '<p class="demo-guide">Bayrağa bas. Balık yüzerken hangi renkleri görüyorsun?</p>' }) }),
  L4.s({ tag: 'İZLE 👀', title: 'Sihirbaz hayalet 👻', body: scratch(D.b16, 'Sihirbaz hayalet', { top: '<p class="demo-guide">Bayrağa bas. Hayalet kaybolunca bekle. Yeniden nerede belirdi?</p>' }), note: 'gizle → kaybolur, göster → yeniden belirir. Arada rastgele bir yere gider.' }),
  L4.s({ tag: 'SORU 🤔', body: quiz({ q: 'Bir kuklayı <b>yürüyormuş gibi</b> göstermek için ne yaparız?', v: true, opts: ['Kuklayı büyütürüz', 'Kostümlerini hızlıca sırayla değiştiririz', 'Dekoru değiştiririz'], a: 1, why: 'Animasyonun sırrı: kostümleri <b>hızlıca</b> değiştirmek.' }) }),
  L4.s({ tag: 'İZLE 👀', title: 'Gece oldu 🌙', body: scratch(D.b16, 'Gece oldu', { top: '<p class="demo-guide">Bayrağa bas. Kedinin ilk sözünü oku. Hava kararınca ne düşünüyor?</p>' }), note: 'Dekor da değişebilir! Kedi önce konuşur, sonra dekor gece olur, kedi düşünür.' }),
  L4.pc(['🐱 Yürüyen kedi', '⭐ Büyü, küçül', '🐟 Renk değiştiren balık', '👻 Sihirbaz hayalet', '❓ Animasyonun sırrı', '🌙 Gece oldu', '⭐ Kendi animasyonun', '⭐ Sohbet']),

  weekEnd({ week: W, color: '#4c97ff', next: 'Döngü, ses, algılama ve kalem 🔁🎵',
    items: ['Karakterlere <b>kukla</b>, arkadaki resme <b>dekor</b>, hepsinin oynadığı yere <b>sahne</b> denir.', 'Bloklar renklerine göre ayrılır: <b>mavi hareket</b>, <b>mor görünüm</b>, <b>sarı olaylar</b>.', 'Her betik sarı bir <b>olay bloğuyla</b> başlar; bloklar yukarıdan aşağıya çalışır.', 'Sahne bir harita: <b>x</b> sağ-sol, <b>y</b> yukarı-aşağı, ortası <b>0, 0</b>.', 'Bir kuklanın <b>birden fazla betiği</b> olabilir.', '<b>Animasyon</b>: kostümleri hızlıca değiştirmek.'] }),
];

export default { title: 'Scratch\'e Merhaba', slides };
