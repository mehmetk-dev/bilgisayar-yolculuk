import { readDoc,rebuild } from '../buro.js';
import { splitAddrs } from '../../apps/mail.js';
import { verifySheet } from './tablolar.js';
import { residents,units } from './defter.js';

// Oda numaraları ve tutarlar aynı cümlede bulunabilir. Boşlukları
// genel olarak silmek yerine yalnız aranan sayının binlik gruplarını eşleştir.
const normal = v=>String(v).normalize('NFC').toLocaleLowerCase('tr')
  .replace(/ı/g,'i').replace(/[–—‑−]/g,'-').replace(/\s+/g,' ').trim()
  .replace(/(?<!\d)0?(\d{1,2})\s*[:.]\s*(\d{2})(?!\d)/g,'$1.$2')
  .replace(/(\d),(?=\d{3}\b)/g,'$1, ')
  .replace(/(\d)(?=tl\b)/g,'$1 ');
const amount = text=>text.replace(/^(?:₺|tl)\s*|\s*(?:₺|tl)$/g,'')
  .replace(/,00?$/,'').replace(/^(\d{1,3})[. ](?=\d{3}$)/,'$1');
export function review(job,answers) {
  return job.fields.findIndex(({value},i)=>{
    const answer=normal(answers[i]??'');
    return normal(value)!==(typeof value==='number'?amount(answer):answer);
  });
}
function has(text,v) {
  const expected=normal(v);
  const numeric=/^\d+$/.test(expected);
  const word=/^[a-zçşöüğ]+$/.test(expected);
  let part=expected.replace(/[.*+?^$()|[\]\\]/g,'\\$&');
  if (numeric) {
    part=part.replace(/\B(?=(\d{3})+$)/g,'[. ]?');
    // Ne başka bir sayının parçasını ne de küsuratlı bir tutarı kabul et.
    part='(?<!\\d[.,])'+part+'(?:,00?)?(?![.,]\\d)';
  }
  const end=word?'[0-9]':'[a-z0-9çşöüğ]';
  return new RegExp('(?<![a-z0-9çşöüğ])'+part+'(?!'+end+')').test(normal(text));
}
const missing = (text,terms)=>terms.some(v=>!has(text,v));
const initial = l=>[
  ['Daire listesi.docx',units.map((u,i)=>u+' · '+residents[i]).join(' / ')],
  ['Devir fişi.docx','Banka 7.900 TL + kasa 600 TL. Daire başına '+l.fee+' TL.'],
  ['Bakım planı.docx','Ocak · Hidrofor kontrolü ve ortak alan sayaçları'],
];
const archive = 'Ocak kapanış';
export function prepare(fs,job,l,days) {
  if (job.sheet) fs.write('docs',job.sheet.name,{cells:{...job.sheet.cells}});
  if (job.folders) for (const [name,html] of initial(l)) fs.write('desktop',name,{html});
  if (job.archive) {
    const id = fs.create('docs',{type:'folder',name:archive}).id;
    for (const {record} of days.slice(16,19)) fs.write(id,record.name,rebuild(record));
  }
}
export const chart = l=>l.chart||[['Hizmet',3400],['Tüketim',2100],['Bakım',l.repair],['Banka',60]];
function restricted(job,text,document=false) {
  if (job.forbidden?.some(v=>has(text,v))) return 'İptal edilen bilgi veya başka bir talep var. Güncel kaydı kullanın.';
  if (job.accounting || job.hotel || job.extended) return '';
  if (job.privateUnit || job.archive || job.out.bcc.length || job.forbidden?.includes('K18')) {
    const allowed = document ? null : job.privateUnit;
    if (units.some(u=>u!==allowed && has(text,u)) || residents.some(n=>normal(text).split(/[^a-zçşöüğ]+/).includes(normal(n))))
      return 'Paylaşım kapsamı dışında kalan daire veya sakin bilgisi var.';
  }
  return '';
}
function checkDoc(job,doc) {
  if (!doc?.pdf) return 'Word’den PDF olarak kaydedin.';
  const miss = missing(doc.text,job.doc.terms);
  return restricted(job,doc.text,true) || (miss?'PDF içinde eksik veya hatalı bilgi var. Belgeyi görevde istenen bilgilerle karşılaştırın.':'');
}
function checkDeck(doc,l) {
  const slides = doc?.slides;
  if (slides?.length!==3 || slides.some(s=>s.hidden)) return 'Üç görünür slayt kaydedin.';
  const [a,b,c] = slides;
  if (!has(a.title,l.brand||(l.chart?'Ufuk Ofis':'Çamlık Sitesi'))) return 'İlk slaytın başlığında kurum adı olmalı.';
  if (JSON.stringify(b.chart?.data)!==JSON.stringify(chart(l))) return 'İkinci slayta güncel tablo grafiğini ekleyin.';
  const miss = missing([c.title,c.sub,c.body,c.body2].join(' '),[l.received,l.expense,l.cash]);
  return miss?'Son slaytta tahsilat, çıkış ve nakit tutarlarını kontrol edin.':'';
}
function validZip(file,days) {
  const z = file.content?.zip;
  if (z?.length!==1 || z[0].name!==archive || z[0].children?.length!==3) return false;
  return days.slice(16,19).every(({record})=>{
    const item = z[0].children.find(n=>n.name===record.name);
    return item?.content && JSON.stringify(readDoc(item.content))===JSON.stringify(readDoc(rebuild(record)));
  });
}
export function assess(fs,job,l,days,state,mail) {
  const fail = error=>({error});
  if (!state.reviewed) return fail('Önce çalışma masasında incelemeyi onaylayın.');
  const files = Object.values(fs.nodes).filter(n=>n.type==='file'&&!fs.isInside(n.id,'recycle'));
  const pick = ext=>files.filter(n=>n.name.toLowerCase().endsWith('.'+ext)).map(n=>readDoc(n.content,n.name));
  if (job.folders) for (const [i,[name,body]] of initial(l).entries()) {
    const node = fs.findPath('docs/Ocak/'+job.folders[i]+'/'+name);
    if (!node || readDoc(node.content).text!==body || fs.find('desktop',name)) return fail(name+' belgesinin aslını Ocak → '+job.folders[i]+' içine taşıyın.');
  }
  const table = job.sheet && fs.find('docs',job.sheet.name);
  if (job.sheet) {
    const error = verifySheet(job.sheet,table?.content?.cells);
    if (error) return fail(error);
  }
  if (job.filter && !state.filtered) return fail('Excel’de filtreyi kontrol edin. Yalnızca görevde istenen satırları gösterin.');
  let pdf;
  if (job.doc) {
    const docs = pick('pdf');
    pdf = docs.find(d=>!checkDoc(job,d));
    if (!pdf) {
      if (state.revised && docs.length===1 && restricted(job,docs[0].text,true))
        return fail('İlk taslak kabul edildi. Yeni talebe göre belgeyi düzenleyip farklı bir adla PDF olarak kaydedin.');
      return fail(checkDoc(job,docs.at(-1)));
    }
  }
  if (job.slides) {
    const decks = pick('pptx');
    if (!decks.some(d=>!checkDeck(d,l))) return fail(checkDeck(decks.at(-1),l));
  }
  if (job.archive && !files.some(f=>/\.zip$/i.test(f.name)&&validZip(f,days))) return fail('Ocak kapanış klasörünün üç özgün dosyasını birlikte ZIP yapın.');
  if (job.pending && mail) return fail('Yöneticinin son değişikliğini bekleyin. Önce ilk PDF taslağını kontrol edin.');
  if (!mail) return {ready:true};
  const {to,bcc,terms,attachments} = job.out;
  const addresses = s=>splitAddrs(s).map(a=>a.toLowerCase()).sort().join(';');
  if (addresses(mail.to)!==to || addresses(mail.cc) || addresses(mail.bcc)!==[...bcc].sort().join(';'))
    return fail('Alıcıları kontrol edin. Bilgi boş kalmalı. Grup listeleri yalnızca Gizli alanına yazılır.');
  if (!mail.subject.trim()) return fail('İletiye konuyu açıklayan bir başlık ekleyin.');
  const privacy = restricted(job,mail.subject+' '+mail.body);
  if (privacy) return fail(privacy);
  const miss = missing(mail.body,terms);
  if (miss) return fail('İleti metninde eksik veya hatalı bilgi var. Mesaj bölümünü kontrol edin. '+job.change);
  if (mail.attachments.length!==attachments.length) return fail('İstenen ek sayısı '+attachments.length+'. Fazladan belge paylaşmayın.');
  const day = days.length+1;
  let record = day===17 ? pdf : null;
  for (const ext of attachments) {
    const a = mail.attachments.find(a=>a.name.toLowerCase().endsWith('.'+ext));
    if (!a) return fail(ext.toUpperCase()+' eki eksik.');
    const d = readDoc(a.content,a.name);
    const error = ext==='xlsx'?verifySheet(job.sheet,d.cells):ext==='pdf'?checkDoc(job,d):checkDeck(d,l);
    if (error) return fail('Gönderilen ek → '+error);
    if (day===18 || (day===19 && ext==='pptx')) record=d;
  }
  return {ok:true,day,rate:l.r,room:state.answers[2],fee:l.fee,bank0:l.bank0,firm:state.answers[2],record};
}
