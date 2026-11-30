import { lesson, botsay, scratch, quiz } from './yardim.mjs';

const title = 'Robo ile Scratch’e ilk adım';
const L = lesson({ week: 4, idx: 1, no: 13, title, icon: '🤖', color: '#396fb7', desc: 'Robo ne zaman hareket edecek?' });
const setup = { backdrop: 'cayir', sprites: [{ name: 'Robo', costume: 'robo', x: -100, y: -50, size: 125 }] };
const walk = [['flag'], ['glide', 1, 80, -50]];
const greet = [['click'], ['sayFor', 'Merhaba arkadaşlar!', 2]];
const demo = (instruction, ...scripts) => scratch(null, { setup, sol: { Robo: scripts } }, {
  top: `<p class="demo-guide">${instruction}</p>`,
  under: scripts.includes(greet)
    ? '<button class="btn" data-act="greet">Robo’ya tıkla</button>'
    : '',
});
const slides = [
  L.cover('Çocuklar Robo ile sıralı komutları biliyor. Bu kez komutları kimin başlatacağını keşfedecekler.'),
  L.s({ title: 'Scratch nedir?', body: botsay('<p>Daha önce bana oklarla yol tarif ettiniz. Şimdi bana bir <b>hikâye</b> oynatacağız!</p><p>Scratch, renkli komut bloklarını birleştirerek oyun ve çizgi film yapabildiğimiz bir programlama dilidir.</p>', 'dance') }),
  L.s({ title: 'Robo nerede oynuyor?', body: `<div class="row"><div class="col"><p><b>Kukla</b> bizim yönettiğimiz karakter. Bu hikâyenin kuklası Robo.</p><p><b>Dekor</b> arkadaki resim. Burada bir çayır görüyorsun.</p><p><b>Sahne</b> Robo’nun hikâyesinin oynandığı alan.</p></div><div style="width:610px">${scratch(null, { setup, sol: { Robo: [greet] } }, { nocode: true, side: '<p>Sahnedeki Robo’ya dokun ve selamını oku.</p>' })}</div></div>`, note: 'Robo’yu gösterin: bu bizim kuklamız. Arkadaki çayır dekorumuz. İkisini gördüğümüz alan sahnemiz. Çocuklar üçünü de parmakla göstersin.' }),
  L.s({ title: 'Bayrağa tıklanınca Robo yürür', body: demo('Sahnenin altındaki bayrağa bas. Robo’nun nereden nereye gittiğini izle.', walk), note: 'Önce sarı bloğu okuyun. Robo beklerken sahnenin altındaki bayrağı gösterin. Bayrağa basın ve Robo’nun yeni yerine gidişini izleyin.' }),
  L.s({ title: 'Bu kez Robo’ya tıkla', body: demo('Sahnedeki Robo’ya dokun. Konuşma balonundaki selamı oku.', greet), note: 'Önce bayrağı deneyin. Robo bekler. Ardından sahnedeki Robo’ya dokunun. Sarı blokta hangi resme tıklanacağı yazıyor.' }),
  L.s({ title: 'Aynı Robo, iki farklı başlangıç', body: demo('Önce bayrağa bas. Robo durunca ona dokun. Hangi hareketin onu konuşturdu?', walk, greet), note: 'Bir çocuk yürütmek, bir çocuk konuşturmak için nereye basılacağını göstersin. Sonra ikisini de deneyin.' }),
  L.s({ title: 'Önce hangisi olacak?', body: demo('Blokları yukarıdan aşağıya oku. Robo yola çıkmadan önce ne söyleyecek? Tahmin et, sonra bayrağa bas.', [['flag'], ['sayFor', 'Geliyorum!', 2], ['glide', 1, 80, -50], ['sayFor', 'Geldim!', 2]]), note: 'Çalıştırmadan önce çocuklar sırayı söylesin. Bayrağa basın. Önce konuşma, sonra hareket, sonra yeniden konuşma görülür.' }),
  L.s({ title: 'Şimdi sen seç', body: quiz({ q: 'Robo, yalnızca ona dokunduğunda “Merhaba!” desin. En üste gelecek bloğu seç.', opts: ['Bayrağa tıklanınca', 'Bu kukla tıklanınca', 'Sağ ok tuşuna basılınca'], a: 1, why: 'Dokunduğumuz kukla Robo. Onun tıklama bloğunun altındaki konuşma komutu çalışır.' }), note: 'Cevabı açmadan önce seçimlerini alın. Ardından 13. bölümü açın.' }),
];
export default { title, slides };
