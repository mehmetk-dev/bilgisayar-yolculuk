import { esc } from '../dialog.js';
import { splitAddrs } from '../apps/mail.js';
import { picHtml } from '../apps/word-resim.js';

export const SALES = 'satis@yildizticaret.ornek';
export const ROOT = '2026 Çalışmaları';
export const LOGO = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 85"><rect width="360" height="85" rx="12" fill="#12364c"/><path fill="#ffce66" d="M45 8l9 23 25 2-19 17 6 25-21-14-22 14 7-25-20-17 25-2z"/><text x="94" y="54" fill="white" font-family="sans-serif" font-size="29" font-weight="bold">YILDIZ TİCARET</text></svg>');
export const jobs = [
  {
    fromName: 'Ahmet Yılmaz', from: 'ahmet@yildizticaret.ornek', role: 'Genel müdür',
    subject: 'Aramıza hoş geldiniz',
    body: 'Belgeler’de “2026 Çalışmaları” klasörünü oluşturun. İçinde Faturalar, Müşteriler ve Toplantılar adlı üç klasör açın. Masaüstündeki yedi belgeyi adlarını değiştirmeden konularına göre bu klasörlere taşıyın. Masaüstünde kopya bırakmayın.',
    hints: ['Dosya Gezgini’nde Belgeler bölümünü açın. Ana klasörü burada oluşturun.',
      'Ana klasörü açın ve üç alt klasörü onun içinde oluşturun. Dosyaların hangi konuyla ilgili olduğunu adlarından veya içeriklerinden belirleyin.',
      'Masaüstünde dosyayı seçip Ctrl + X tuşlarına basın. Hedef klasörde Ctrl + V ile yapıştırın. Son olarak masaüstünde belge kalmadığını kontrol edin.'],
  },
  {
    fromName: 'Zeynep Kaya', from: 'zeynep@yildizticaret.ornek', role: 'Satış sorumlusu',
    subject: 'Satış toplantısı duyurusu',
    body: 'Belgeler → 2026 Çalışmaları → Toplantılar içindeki Toplantı Takvimi.docx dosyasının Satış satırını okuyun. Yeni bir Word belgesine yalnız bu toplantının gününü, saatini ve salonunu yazın. Belgeler → Ortak içinden Yıldız Logo.png görselini ekleyin. Duyuruyu Toplantılar’a .docx olarak kaydedin ve aynı içeriğin PDF’sini oluşturun. E-postanın tek alıcısı Satış Ekibi (satis@yildizticaret.ornek) olsun. Yalnızca logolu duyurunun PDF’sini ekleyip gönderin.',
    hints: ['Belgeler → 2026 Çalışmaları → Toplantılar içindeki Toplantı Takvimi.docx dosyasını açın. Satış satırını okuyun.',
      'Yeni bir Word belgesi açın. Duyuruyu yazın. Ekle → Resimler yoluyla Belgeler → Ortak içindeki Yıldız Logo.png dosyasını ekleyin.',
      'Dosya → Farklı Kaydet ile Toplantılar’a yeni bir .docx kaydedin. Dosya menüsünden PDF olarak kaydedin. E-posta uygulamasında yeni ileti açıp Satış Ekibi’ne bu PDF’yi ekleyerek gönderin.'],
  },
];

const meeting = 'Toplantılar';
const originals = [
  ...['Ocak', 'Şubat', 'Mart'].map((month, i) => [month + ' Faturası.pdf', 'Faturalar', { format: 'pdf', html: '<p>' + month + ' · Ofis giderleri · ' + (i + 2) + '.000 TL</p>' }]),
  ['Müşteri Listesi.xlsx', 'Müşteriler', { cells: { A1: 'Müşteri', A2: 'Ege Ofis', A3: 'Kuzey Tasarım' } }],
  ['Müşteri Adresleri.xlsx', 'Müşteriler', { cells: { A1: 'Adres', A2: 'İzmir', A3: 'Ankara' } }],
  ['Toplantı Notları.docx', meeting, { html: '<h2>Toplantı notları</h2><p>Gündem: aylık satışlar ve stok planı.</p>' }],
  ['Toplantı Takvimi.docx', meeting, { html: '<h2>Haftalık toplantı takvimi</h2><p>Depo · Salı · 10.00 · Yeşil Salon</p><p>Satış · Cuma · 14.00 · Mavi Salon</p>' }],
  ['Yıldız Logo.png', 'Ortak', { src: LOGO }],
];
const norm = s => s.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr');
const find = (fs, parent, name, type) => parent && fs.children(parent).find(n => n.type === type && norm(n.name) === norm(name));
const folder = (fs, parent, name) => find(fs, parent, name, 'folder')?.id;
const company = fs => folder(fs, 'docs', ROOT);
const fail = (issue, message) => ({ ok: false, issue, message });

export function checkFiles(fs) {
  const root = company(fs);
  if (!root) return fail('Ana klasör', 'Belgeler içinde “2026 Çalışmaları” klasörünü bulamadım. Konumunu ve adını kontrol eder misiniz?');
  for (const group of ['Faturalar', 'Müşteriler', meeting]) {
    if (!folder(fs, root, group)) return fail('Alt klasör', '2026 Çalışmaları içinde “' + group + '” klasörü eksik.');
  }
  for (const [i, [name, group]] of originals.slice(0, 7).entries()) {
    const copies = Object.values(fs.nodes).filter(n => n.content?.officeSource === i);
    const target = find(fs, folder(fs, root, group), name, 'file');
    if (target?.content?.officeSource !== i) {
      const n = copies.find(n => !fs.inRecycle(n.id));
      if (!n) return fail('Kayıp belge', name + (copies.length ? ' Geri Dönüşüm Kutusu’nda. Geri yükler misiniz?' : ' bulunamadı. Kalıcı olarak silindiyse günü yeniden başlatın.'));
      if (norm(n.name) !== norm(name)) return fail('Belge adı', '“' + n.name + '” dosyasının adını “' + name + '” olarak düzeltin.');
      return fail('Dosya konumu', name + ' şu anda ' + fs.label(n.parent) + ' içinde. ' + group + ' klasörüne taşır mısınız?');
    }
    if (copies.some(n => n.parent === 'desktop')) return fail('Fazla kopya', name + ' klasöre ulaşmış ancak masaüstünde de bir kopyası var. Fazlalığı kaldırın.');
  }
  return { ok: true, day: 1 };
}

// Veritabanından gelen metni HTML olarak yürütme. Belge ve ek ayrı anlık kopyalardır.
export function readDoc(content = {}, name = '', folder = '') {
  if (content.cells) return { name, folder, cells: { ...content.cells } };
  if (Array.isArray(content.zip)) {
    const pack = nodes => nodes.map(n => n.children ? {name:n.name, children:pack(n.children)} : readDoc(n.content, n.name));
    return { name, folder, zip:pack(content.zip) };
  }
  if (Array.isArray(content.slides)) {
    const plain = html => readDoc({html}).text;
    return { name, folder, theme: content.theme, slides: content.slides.map(s => ({
      layout:s.layout, title:plain(s.title), sub:plain(s.sub), body:plain(s.body), body2:plain(s.body2),
      hidden:!!s.hidden, chart:s.chart && {type:s.chart.type, data:structuredClone(s.chart.data)},
    })) };
  }
  const t = document.createElement('template');
  t.innerHTML = [content.header, content.html, content.footer].filter(Boolean).join(' ');
  t.content.querySelectorAll('script,style,[hidden]').forEach(el => el.remove());
  t.content.querySelectorAll('p,div,br,li,tr,td,h1,h2,h3').forEach(el => el.after('\n'));
  const logo = [...t.content.querySelectorAll('img')].some(el => el.getAttribute('src') === LOGO);
  return { name, folder, text: t.content.textContent.trim(), logo: logo ? 'yildiz' : '', pdf: content.format === 'pdf' };
}

export function rebuild(doc) {
  if (doc.cells) return { cells: {...doc.cells} };
  if (doc.zip) {
    const unpack = nodes => nodes.map(n => n.children ? {type:'folder', name:n.name, children:unpack(n.children)} :
      {type:'file', name:n.name, content:rebuild(n)});
    return {zip:unpack(doc.zip)};
  }
  if (doc.slides) {
    const list = value => value ? value.split('\n').map(line => '<li>'+esc(line)+'</li>').join('') : '';
    return {theme:doc.theme, slides:doc.slides.map(s => ({
      layout:['title','content','two','photo','only','blank'].includes(s.layout) ? s.layout : 'content',
      title:esc(s.title), sub:esc(s.sub), body:list(s.body), body2:list(s.body2), hidden:!!s.hidden,
      chart:s.chart && {type:s.chart.type === 'pie' ? 'pie' : 'bar', data:s.chart.data.map(([l,v])=>[String(l),Number(v)])},
    }))};
  }
  return { html: (doc.logo === 'yildiz' ? picHtml(LOGO, 'Yıldız Logo.png') : '') +
    doc.text.split('\n').map(line => '<p>' + esc(line) + '</p>').join(''), ...(doc.pdf ? { format: 'pdf' } : {}) };
}

export function checkSent(fs, mail) {
  if (!mail || mail.folder !== 'sent' || splitAddrs(mail.to).join(';').toLowerCase() !== SALES || splitAddrs(mail.cc).length || splitAddrs(mail.bcc).length)
    return fail('Alıcı', 'Duyuruyu yalnızca Satış Ekibi’ne (' + SALES + ') gönderin. Bilgi ve Gizli alanları boş kalsın.');
  const a = mail.attachments[0];
  if (mail.attachments.length !== 1 || !/\.pdf$/i.test(a.name) || a.content?.format !== 'pdf')
    return fail('PDF eki', 'İletiye yalnızca duyurunun PDF kopyasını ekleyip tekrar gönderir misiniz?');
  const doc = readDoc(a.content);
  const s = norm(doc.text);
  if (!/(^|[^\p{L}])cuma(?!\p{L})/u.test(s) || !/(^|\D)14[.:]00(?!\d)/.test(s) || !/(^|[^\p{L}])mavi salon(?!\p{L})/u.test(s) ||
    /(^|[^\p{L}])(pazartesi|salı|çarşamba|perşembe|cumartesi|pazar|yeşil salon)(?!\p{L})/u.test(s) ||
    [...s.matchAll(/\b\d{1,2}[:.]\d{2}\b/g)].some(m => !/^14[.:]00$/.test(m[0])))
    return fail('Toplantı bilgileri', 'Gönderdiğiniz PDF’deki gün, saat veya salon takvimle uyuşmuyor. Satış satırını kontrol edip PDF’yi yenileyin.');
  if (!doc.logo) return fail('Şirket logosu', 'Bilgiler doğru. Belgeler → Ortak içindeki şirket logosunu ekleyip PDF’yi yeniler misiniz?');
  const dir = folder(fs, company(fs), meeting);
  const words = dir ? fs.children(dir).filter(n => n.type === 'file' && /\.docx$/i.test(n.name) && !n.content?.format && n.content?.html) : [];
  const file = words.find(n => {
    const word = readDoc(n.content);
    return word.logo && norm(word.text) === s;
  });
  if (!file) return fail('Word kopyası', 'Toplantılar klasöründe PDF ile aynı içerikte bir Word kopyası bulamadım. İki kopyayı güncelleyip son PDF’yi gönderin.');
  return { day: 2, ok: true, notice: readDoc(file.content, file.name, meeting) };
}

export function seed(fs, day, draft, office = true) {
  for (const n of Object.values(fs.nodes)) if (!n.root) delete fs.nodes[n.id];
  const create = (parent, name, type = 'folder', content) => fs.create(parent, { name, type, content }, true).id;
  const original = i => ({ ...structuredClone(originals[i][2]), officeSource: i });
  if (draft.files) {
    // Yalnızca bilinen köklere bağlı, döngüsüz kayıtları geri kur.
    let pending = [...draft.files];
    while (pending.length) {
      const before = pending.length;
      pending = pending.filter(f => {
        if (fs.get(f.parent)?.type !== 'folder') return true;
        if (!/^n\d+$/.test(f.id) || fs.get(f.id)) throw Error('Dosya kaydı geçersiz.');
        const type = f.source === 'folder' ? 'folder' : 'file';
        const content = f.doc ? rebuild(f.doc) : type === 'file' ? original(Number(f.source)) : undefined;
        fs.nodes[f.id] = { id: f.id, name: f.name, type, parent: f.parent, content, deletedFrom: f.deletedFrom || undefined, mtime: Date.now() };
        fs.seq = Math.max(fs.seq, Number(f.id.slice(1)) + 1);
        return false;
      });
      if (before === pending.length) throw Error('Taslak klasörleri okunamadı.');
    }
  } else if (office && day <= 2) {
    const root = day === 2 && create('docs', ROOT);
    originals.slice(0, day === 1 ? 7 : 8).forEach(([name, group], i) => {
      const parent = i === 7 ? 'docs' : root;
      const dest = day === 1 ? 'desktop' : folder(fs, parent, group) || create(parent, group);
      create(dest, name, 'file', original(i));
    });
  }
  fs.changed('reset');
}

export function snapshot(fs) {
  return Object.values(fs.nodes).filter(n => !n.root && (n.type === 'folder' ||
    n.content?.officeSource != null || (n.type === 'file' && (n.content?.html != null || n.content?.cells || n.content?.zip || Array.isArray(n.content?.slides))))).map(n => ({
    id: n.id, name: n.name, parent: n.parent, deletedFrom: n.deletedFrom,
    source: n.type === 'folder' ? 'folder' : String(n.content?.officeSource ?? 'doc'),
    doc: n.content?.officeSource == null && n.type === 'file' ? readDoc(n.content) : undefined,
  }));
}
