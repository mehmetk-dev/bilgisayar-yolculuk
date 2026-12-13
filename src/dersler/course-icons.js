// 48 birimlik çizimler. Harita, hafta başlığı ve ders kartı aynı simgeyi paylaşır.
import { APP_ICONS as app, SYS_ICONS as sys } from './apps/appicons.js';
import { SVG_ICONS } from './svgicons.js';

const svg = body => `<svg class="svi" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${body}</svg>`;
const rect = (x,y,w,h,c,r=3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const line = (d,c='#fff',w=3) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" fill="none"/>`;
const shape = (d,c) => `<path d="${d}" fill="${c}"/>`;
const dot = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const ink = '#193658', blue = '#1264ce', sky = '#53c8ff', white = '#fff';
const cursor = shape('M29 23v21l5-5 4 7 5-3-4-7h7Z',ink) + line('M29 44V23l17 13h-7l4 7-5 3-4-7Z',white,1.5);
const drawMouse = (right = false) => svg(rect(7,2,29,43,ink,14)+rect(10,5,23,37,'#e1effb',11)
  +shape(right ? 'M23 5a11 11 0 0 1 10 11v4H23Z' : 'M20 5a11 11 0 0 0-10 11v4h10Z',sky)+line('M10 21h23M21.5 5v15',ink,2)
  +rect(19,9,5,9,ink)+cursor);
const mouse = drawMouse();
const keyboard = svg(rect(1,9,46,31,ink,5)+rect(2,8,44,29,'#465785',4)
  +Array.from({length:18},(_,i)=>rect(5+i%6*6.5,12+Math.floor(i/6)*6,5,4.5,i===8||i===11?sky:white,1)).join('')
  +rect(12,30,24,4,sky,1)+rect(5,30,5,4,white,1)+rect(38,30,5,4,white,1));
const selection = svg(rect(6,2,35,44,ink,4)+rect(8,4,31,40,'#f5faff')
  +line('M13 10h19M13 16h12M13 34h17M13 39h10',ink,2.5)
  +rect(10,20,25,10,blue,1)+line('M13 25h17')+line('M33 18h8m-4 0v14m-4 0h8','#b12268'));
const monitor = rect(2,5,44,32,ink,4)+rect(5,8,38,25,sky,2)+shape('M20 37h8l2 5h5v3H13v-3h5Z',ink);
const hardware = svg(monitor+shape('M5 33 28 8H5Z',blue)+rect(29,2,17,42,ink,3)
  +rect(32,5,11,35,'#3d5678',2)+line('M34 10h7m-7 5h7','#b9dcf8',2)+dot(37.5,33,3,'#57f4bc'));
const windows = svg([0,1,2,3].map(i=>rect(4+21*(i%2),4+21*(i>>1),19,19,['#18a7fa','#0685ed','#0773db','#0757bc'][i],1)).join(''));
const folder = svg(shape('M2 14V9Q2 5 6 5H18L23 10H41Q45 10 45 14V38H2Z','#cc7700')
  +rect(6,13,35,22,'#fff8db')+rect(8,16,33,20,'#fff')+rect(2,19,44,24,'#f19b0b',4)
  +rect(2,19,44,20,'#ffcb39',4)+line('M8 24h15','#ffed97'));
const globe = svg(dot(23,24,21,blue)+dot(22,22,18,'#188eee')
  +line('M3 24h40M23 4c-12 10-12 30 0 40 12-10 12-30 0-40M7 12q16 7 32 0M7 36q16-7 32 0','#d9f6ff',2.2)+cursor);
const mail = svg(rect(2,10,44,30,blue,4)+shape('M3 38 24 20 45 38Z','#368cf3')
  +shape('M2 14Q2 9 7 9H41Q46 9 46 14L24 31Z','#cfeaff')+line('M3 13l21 16 21-16',white,3));
const service = svg(rect(2,4,44,39,ink,5)+rect(4,12,40,29,'#fff1ec',2)
  +dot(8,8,1.6,'#ff7979')+dot(13,8,1.6,'#ffcb39')+dot(18,8,1.6,'#51edac')
  +shape('M7 22 24 14 41 22V24H7Z','#dc243b')+line('M12 27v7m8-7v7m8-7v7m8-7v7M8 37h32','#c21b35',3.5));
const shield = svg(shape('M24 1Q14 7 4 8V21Q5 37 24 47Q43 37 44 21V8Q34 7 24 1','#00635d')
  +shape('M24 5Q15 10 8 11V21Q9 34 24 42Q39 34 40 21V11Q33 10 24 5','#00a888')
  +shape('M24 5V42Q39 34 40 21V11Q33 10 24 5','#008575')+line('M15 23l6 6 12-13',white,4));
const graduate = svg(shape('M10 21v13q14 12 28 0V21Z','#365ba5')+shape('M1 17 24 6 47 17 24 29Z',ink)
  +line('M24 17l18 7v11','#f7aa13',2.5)+dot(24,17,3,'#ffcc42')+rect(39,32,6,10,'#f7aa13'));
const daily = svg(monitor+rect(5,8,38,6,blue,1)+rect(9,18,12,11,white,1)
  +rect(25,13,20,33,ink,4)+rect(28,16,14,25,'#00ae98',2)+line('M31 29l3 3 5-7',white,2.5)+dot(35,43,1.2,white));

// Office harflerini de yol olarak çiziyoruz, sistem yazı tipine bağlı değiller.
function office(colors,letter,back) {
  return svg(back+rect(4,14,26,26,'#10263f40',3)+rect(1,11,26,26,colors[3],3)
    +rect(1,11,26,12,colors[2],3)+line(letter,white,3.1));
}
function documentLogo(colors,letter,grid) {
  const bands = colors.map((c,i)=>rect(14,3+i*10.5,32,10.5,c,0)).join('');
  return office(colors,letter,bands+(grid?line('M31 4v40M15 14h30M15 24h30M15 35h30','#ffffff70',1.6):''));
}
const word = documentLogo(['#54b5fa','#2486ea','#155fc7','#103c91'],'M6 18l3.5 12L14 19l4 11 4-12');
const excel = documentLogo(['#48c789','#1aa664','#107b4a','#065437'],'M9 18l10 12M19 18 9 30',true);
const slides = office(['#ff9968','#ed6535','#d4411b','#ad2c10'],'M10 31V17h5a4.5 4.5 0 0 1 0 9h-5',
  dot(26,24,20,'#ed6033')+shape('M26 4a20 20 0 0 1 20 20H26Z','#ffab76')+shape('M6 24H46a20 20 0 0 1-40 0','#c23b1c'));

const weekArt = {
  1:mouse, 2:keyboard, 3:selection, 4:hardware, 5:windows, 6:folder, 7:app.paint,
  8:globe, 9:mail, 10:word, 11:excel, 12:slides, 13:daily, 14:service, 15:shield, 0:graduate,
};

const flag = svg(line('M7 5v39',ink,4)+rect(9,6,36,24,white,0)
  +Array.from({length:6},(_,i)=>rect(9+i%2*18+(i>>1)%2*9,6+(i>>1)*8,9,8,ink,0)).join(''));
const home = svg(rect(9,19,30,24,'#ffc34d')+rect(19,27,10,16,ink,1)+line('M4 23 24 5 44 23','#d8492e',6));
const map = svg(shape('M2 10 16 5 32 10 46 5V38L32 43 16 38 2 43Z','#55bd84')
  +shape('M16 5 32 10V43L16 38Z','#a5df91')+line('M4 34l12-11 15 11 13-8',white,4)
  +shape('M26 34Q14 20 14 14a12 12 0 0 1 24 0Q38 20 26 34','#df263f')+dot(26,14,5,white));
const robot = svg(line('M24 7v8M4 25v6M44 25v6',ink,4)+dot(24,6,4,'#ea5455')
  +rect(6,12,36,30,blue,8)+rect(10,16,28,17,ink,6)+dot(17,24,3,sky)+dot(31,24,3,sky)+line('M20 37h8'));
const chart = svg(rect(4,24,10,19,blue,1)+rect(19,6,10,37,'#069567',1)+rect(34,15,10,28,'#ee8236',1));
const table = svg(rect(3,5,42,38,blue)+rect(6,15,36,25,'#def0ff',1)+line('M18 15v25m12-25v25M6 23h36M6 32h36',blue,2));
const cart = svg(line('M3 7h6l6 26h24',ink,4)+shape('M12 13H46L40 28H15Z',blue)
  +dot(18,41,4,ink)+dot(36,41,4,ink)+line('M21 20h15'));
const key = svg(dot(15,16,13,'#d38800')+line('M23 24l18 18m-8-8 5-5m1 11 5-5','#d38800',6)+dot(14,15,5,white));
const chat = svg(shape('M9 5H39Q46 5 46 13V29Q46 36 39 36H23L10 45V36Q2 36 2 29V12Q2 5 9 5','#008563')
  +[13,24,35].map(x=>dot(x,21,3,white)).join(''));
const cookie = svg(shape('M25 3Q22 14 33 14Q33 24 45 22A21 21 0 1 1 25 3','#e99c40')
  +[[14,15],[24,24],[12,30],[25,37],[36,30]].map(([x,y])=>dot(x,y,3,'#6c3617')).join(''));
const link = svg(line('M19 18l10-10a8 8 0 0 1 12 12L31 30M17 19 7 29a8 8 0 0 0 12 12l10-10M16 32l16-16',blue,5));
const tree = svg(line('M24 12v12M8 33v-9h32v9M24 24v9',ink)+rect(15,3,18,13,blue)
  +[2,18,34].map(x=>rect(x,31,12,12,'#f59b14',2)).join(''));
const spark = svg(shape('M19 4Q20 22 37 25Q20 27 19 46Q16 28 1 25Q17 22 19 4','#8348db')
  +shape('M37 1 40 9 47 12 40 15 37 23 34 15 27 12 34 9Z','#ed9100'));
const play = svg(rect(2,8,44,32,'#df253b',8)+shape('M19 15 34 24 19 33Z',white));
const laptop = svg(rect(5,6,38,29,ink)+rect(8,9,32,22,sky,1)+shape('M5 35H43L48 41H0Z','#69829c')+line('M19 37h10',white,2));
function marked(icon, mark, color = blue) {
  return svg(icon.replace('<svg ', '<svg width="42" height="42" ')+dot(36,36,12,white)
    +dot(36,36,10.5,color)+line(mark,white,2.6));
}
const add = 'M31 36h10m-5-5v10';
const move = 'M29 36h14m-4-4 4 4-4 4m-6-8-4 4 4 4';
const forward = 'M30 39v-4h11m-4-4 4 4-4 4';
const wifi = svg(line('M4 17q20-18 40 0M11 25q13-12 26 0M18 33q6-6 12 0',blue,5)+dot(24,40,3.5,ink));
const bluetooth = svg(rect(9,1,30,46,blue,15)+line('M16 15l16 16-8 7V10l8 7-16 16'));
const greeting = svg(rect(2,7,44,34,'#c02b64')+rect(5,10,38,28,'#fff2cb')
  +shape('M24 35 11 23C4 12 20 9 24 18 28 9 44 12 37 23Z','#ea3760'));
const formula = svg(rect(2,5,44,38,'#087745')+line('M23 13q-7-3-8 6l-2 12q-1 7-7 5m3-15h11m4 0 12 13m0-13L24 34'));
export const weekIcons = {
  ...weekArt, 16:app.pdf, 17:app.bulut, 18:excel, 19:app.paint, 20:robot, 21:app.settings, 22:flag,
};
const byTopic = {
  '💻':laptop,'⏻':sys.power,'🖱':mouse,'👆':drawMouse(true),'✋':marked(mouse,move),'🏁':flag,'🏠':home,'✅':sys.ok,
  '🔤':keyboard,'🖐':keyboard,'🔢':app.calc,'❗':SVG_ICONS['🔣'],'🆘':sys.warn,'🌐':globe,'🎯':app.hedef,
  '💌':mail,'📝':app.notepad,'🖍':selection,'💾':sys.drive,'🛒':cart,'⏱':app.saat,'🖥':hardware,
  '🎓':graduate,'🔩':app.devmgr,'🔌':sys.plug,'🏷':sys.file,'🛠':SVG_ICONS['🧰'],'🗂':app.explorer,
  '🗒':app.notlar,'📅':app.takvim,'🔍':app.magnifier,'🎤':sys.mic,'📊':chart,'📁':folder,
  '🖼':app.photos,'🌳':tree,'🕵':app.magnifier,'🗑':sys.recycle,'🤔':folder,'🎨':app.paint,
  '🎂':greeting,'✂':app.snip,'⚙':app.settings,'🕒':app.saat,'🎧':bluetooth,'🔐':key,'🔗':link,
  '🔎':app.magnifier,'▶':play,'💿':app.setup,'🖨':sys.printer,'🛡':shield,'📶':wifi,'🔑':key,
  '✉':mail,'🆕':marked(mail,add,'#088456'),'↪':marked(mail,forward),'📘':word,'📢':sys['file-doc'],'▦':table,'📋':sys.clipboard,
  '📰':sys['file-doc'],'🖌':app.paint,'📄':sys.file,'🔠':selection,'👤':sys.user,'📗':excel,
  '⚠':sys.warn,'📙':slides,'✨':spark,'🌟':spark,'📸':sys.camera,'📽':slides,'📱':sys.phone,
  '📷':sys.camera,'🍪':cookie,'🗺':map,'💬':chat,'🏦':service,'🤖':robot,'⌨':keyboard,'🪟':windows,
};
const byLesson = {
  kart:greeting, 'gmail-hotmail':app.mail, 'ilan-tuzak':marked(home,'M36 30v7m0 4v0.1','#c32c33'),
  'internet-kesildi':marked(wifi,'M32 32l8 8m0-8-8 8','#c32c33'), 'modem-wifi-sifre':wifi,
  'fare-ayar':marked(mouse,'M30 36h12m-8-4v8'), 'coklu-secim':marked(folder,add),
  'kaydet-pratik':marked(sys['file-txt'],'M36 30v11m-4-4 4 4 4-4','#087745'),
  'dosya-turleri':sys['folder-docs'], 'dosya-senaryo':marked(folder,'M32 33q3-6 7-2t-3 6m0 4v0.1'),
  'resim-web-dosyalari':sys['file-img'], 'hesap3':formula, 'excel-alt-toplam':formula,
  'aidat-takip':marked(table,'M30 36l4 4 7-8','#087745'), 'belge-ekle':marked(word,add),
  'word-resim':marked(app.photos,add), 'animasyon-bolmesi':marked(slides,move),
  'onparmak':marked(keyboard,'M30 36l4 4 7-8','#087745'), 'harfbul':marked(keyboard,'M38 35a4 4 0 1 1-8 0 4 4 0 1 1 8 0m-1 3 4 4'),
  'ilan':marked(laptop,'M38 35a4 4 0 1 1-8 0 4 4 0 1 1 8 0m-1 3 4 4'),
  'pdf-duzenle':marked(app.pdf,'M31 41l10-10m-10 10 3-1'),
  masaustu:windows, 'yan-yana':sys.pc, 'sanal-masaustu':sys.pc, donanim:hardware,
  'ekran-klavyesi':app.osk, gorev:app.taskmgr,
  'denetim-masasi':app.denetim, zip:sys['folder-zip'], tarayici:app.browser, tarayicilar:app.browser,
  'pdf-calis':app.pdf, 'bulut-paylas':app.bulut, 'foto-boyut':sys['file-img'],
  'word-gercek-gorev':word, 'excel-gercek-gorev':excel, 'sunu-sinav':slides, 'tablo-ince':table,
  'excel-bicim':table, 'doldur-dondur':table, 'calisma-sayfalari':sys['file-xls'],
  'slayt-duzen':sys['file-ppt'], 'asil-slayt':slides, 'iki-adimli':shield, 'sosyal-medya-guvenlik':shield,
  'edevlet-ilk-giris':service, 'edevlet-kamu':service, 'telefon-tarama':sys.camera,
};
export function lessonIcon(lesson) {
  if (lesson.id?.startsWith('doc-atolye-')) return word;
  if (lesson.id?.startsWith('xl-pratik-')) return formula;
  if (lesson.id?.startsWith('xl-atolye-')) return excel;
  if (/^ppt-(atolye|proje)-/.test(lesson.id)) return slides;
  const topic = lesson.icon.replace(/\ufe0f/g, '');
  return byLesson[lesson.id] || byTopic[topic] || SVG_ICONS[topic] || sys.file;
}
