// Robo ile Kodlama: haftalık program (haftada bir gün, 4 ders × 40 dk)
import { b1, b2, b3, b4 } from './h1.js';
import { b5, b6, b7, b8 } from './h2.js';
import { b9, b10, b11, b12 } from './h3.js';
import { b13, b14, b15, b16 } from './h4.js';
import { b17, b18, b19, b20 } from './h5.js';
import { b21, b22, b23, b24 } from './h6.js';
import { b25, b26, b27, b28 } from './h7.js';
import { b29, b30, b31, b32 } from './h8.js';
import { b33, b34 } from './ek1.js';
import { b35, b36 } from './ek2.js';
import { b37, b38 } from './ek3.js';
import { b39, b40 } from './ek4.js';
import { b41, b42 } from './ek5.js';
import { b43, b44 } from './ek6.js';

import { b45, b46, b47, b48, b49, b50, b51 } from './oyunlar.js';

export const WEEKS = [
  { title: 'Algoritma ve yönler', lessons: [b1, b2, b3, b4] },
  { title: 'Hata ayıklama ve döngüler', lessons: [b5, b6, b7, b8] },
  { title: 'Fonksiyonlar ve koşullar', lessons: [b9, b10, b11, b12] },
  { title: 'Scratch\'e merhaba', lessons: [b13, b14, b15, b16] },
  { title: 'Döngü, ses, algılama ve kalem', lessons: [b17, b18, b19, b20] },
  { title: 'Değişkenler, rastgelelik ve hikâye', lessons: [b21, b22, b23, b24] },
  { title: 'Oyun projeleri ve kendi projen', lessons: [b25, b26, b27, b28] },
  { title: 'Scratch ustalığı: soru, matematik, klonlar', lessons: [b29, b30, b31, b32] },
  // Ek bölümler: 8 haftalık programın dışında; hızlı bitirenler ve tekrar için (ilerleme numaraları değişmesin diye sona eklenir)
  { extra: true, title: 'Ek bölümler: bulmaca, müzik ve oyunlar', lessons: [b33, b34, b35, b36, b37, b38, b39, b40, b41, b42, b43, b44] },
];

// ⭐ bonus adım: bölümü bitirmek için zorunlu değil, atlanabilir (yapabilen öğrenciler için). Başlığı ⭐ ile başlayan ya da bonus: true olan adım.
export const isBonus = (s) => s.bonus ?? /^⭐/.test(s.title);

// Kayıt ve bağlantı numaraları sabit kalır. Sunumlarda haftanın dört ana dersi,
// haritada ve kılavuzda ise aralarına oyunların girdiği sıra kullanılır.
const games = new Map([[15, b45], [16, b51], [18, b46], [22, b47], [23, b48], [26, b49], [30, b50]]);
let number = 0;
export const LESSONS = WEEKS.flatMap((w, wi) => {
  w.route = w.lessons.flatMap(l => {
    Object.assign(l, { no: ++number, label: String(number), week: wi + 1, extra: !!w.extra });
    const game = games.get(number);
    if (!game) return [l];
    Object.assign(game, { label: number + 'A', game: true, week: l.week, extra: false });
    return [l, game];
  });
  return w.route;
});
