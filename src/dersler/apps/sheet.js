import { officeFunctions } from './office-functions.js';
// Hesap Tablosu: Excel benzeri çalışma sayfası. Hücre seçme ve yazma; formüller (+ − * / ^ & ve karşılaştırma,
// TOPLA, ORTALAMA, MAK, MİN, BAĞ_DEĞ_SAY, BAĞ_DEĞ_DOLU_SAY, BOŞLUKSAY, EĞER, EĞERSAY, ETOPLA, YUVARLA, BİRLEŞTİR, BÜYÜKHARF, KÜÇÜKHARF, YAZIM.DÜZENİ, BUGÜN, TARİH, YIL, AY, GÜN, ETARİHLİ, ALTTOPLAM, ÇARPIM; gg.aa.yyyy tarih hücreleri); göreli ve $ ile sabit başvuru; kopyala-yapıştır ve
// doldurma tutamacı; otomatik toplam; kalın, para ve yüzde biçimi; koşullu biçimlendirme; sıralama; filtre; sütun grafiği;
// Alt Toplam (gruplar arasına “… Toplam” satırları, 1/2/3 anahat düzeyleri, Tümünü Kaldır);
// sayfa koruması (kilidi açılan hücreler dışında değişiklik yapılamaz, isteğe bağlı parola).
// Türkçe Excel gibi: ondalık ayırıcı virgül, işlev bağımsız değişkenleri noktalı virgülle ayrılır.
import { esc } from './util.js';
import { emojiIcon } from '../svgicons.js'; // gömülü simge yazı tipinde olmayan emojiler (🪣 🧮 🥧) SVG çizilir

const COLS = 'ABCDEFGHIJKLMNOP';
const ROWS = 80;
export const addr = (r, c) => COLS[c] + (r + 1);
export function parseAddr(a) {
  const m = /^\$?([A-P])\$?(\d{1,2})$/.exec(String(a).toUpperCase());
  if (!m || +m[2] < 1 || +m[2] > ROWS) return null;
  return { r: +m[2] - 1, c: COLS.indexOf(m[1]) };
}

// "1.250,50", "12,5", "750", "300 TL", "%18" → sayı; değilse null.
// Türkçe Excel gibi noktalı ondalık ("45.50", "12.5") sayı sayılmaz: yazı olarak kalır, sola yaslanır.
export function parseNumber(s) {
  let t = String(s).trim().replace(/\s*(₺|TL)$/i, '');
  let pct = false;
  if (/^%|%$/.test(t)) { pct = true; t = t.replace('%', '').trim(); }
  if (!t) return null;
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^-?\d+(,\d+)?$/.test(t)) t = t.replace(',', '.');
  else return null;
  const n = parseFloat(t);
  return isFinite(n) ? (pct ? n / 100 : n) : null;
}

// "15.03.1958", "1/2/2025" → Excel tarih seri numarası (1 = 1 Ocak 1900; 30.12.1899'dan bu yana gün); değilse null
const DAY = 86400000, EPOCH = Date.UTC(1899, 11, 30);
export function parseDate(s) {
  const m = /^(\d{1,2})[./](\d{1,2})[./](\d{4})$/.exec(String(s).trim());
  if (!m) return null;
  const t = Date.UTC(+m[3], +m[2] - 1, +m[1]), d = new Date(t);
  if (d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[1]) return null; // 31.02 gibi olmayan günler
  return Math.round((t - EPOCH) / DAY);
}
const ofSerial = (n) => new Date(EPOCH + Math.floor(n) * DAY);
const fmtDate = (n) => { const d = ofSerial(n); return `${String(d.getUTCDate()).padStart(2, '0')}.${String(d.getUTCMonth() + 1).padStart(2, '0')}.${d.getUTCFullYear()}`; };
export const todaySerial = () => { const d = new Date(); return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - EPOCH) / DAY); };
// Biçim verilmemiş hücre tarih mi gösterilsin? Elle yazılmış tarih ya da tarih veren işlevle başlayan formül
const DATE_FN = /^=\s*(BUGÜN|BUGUN|TODAY|TARİH|TARIH|DATE)\s*\(/i;
const autoDate = (raw) => !!raw && (DATE_FN.test(raw) || (!raw.startsWith('=') && parseDate(raw) !== null));

// Formülü (dr, dc) kadar kaydırılmış bir hücreye kopyalarken başvuruları kaydırır; $ olan kısım sabit kalır
export function shiftFormula(f, dr, dc) {
  if (!f.startsWith('=')) return f;
  return f.split(/("[^"]*"|'(?:''|[^'])*'!|[\p{L}_][\p{L}\d_.]*!)/u).map((part, i) => (i % 2 ? part : part.replace(/(?<![A-Za-zÇĞİÖŞÜçğıöşü$])(\$?)([A-Pa-p])(\$?)(\d{1,2})(?![\d(A-Za-zÇĞİÖŞÜçğıöşü])/g, (all, d1, col, d2, row) => {
    const c = d1 ? COLS.indexOf(col.toUpperCase()) : COLS.indexOf(col.toUpperCase()) + dc;
    const r = d2 ? +row : +row + dr;
    if (c < 0 || c >= COLS.length || r < 1 || r > ROWS) return '#BAŞV!';
    return `${d1}${COLS[c]}${d2}${r}`;
  }))).join('');
}
// Satır eklenip silinince formüllerdeki başvuruları yeni yerlerine taşır. newOf[eski satır] = yeni satır (0'dan), silinen satır için null.
// Excel gibi $ olan başvurular da kayar; aralığın silinen ucu içerideki ilk/son kalan satıra çekilir, tamamı silinmişse #BAŞV!
export function remapRefs(f, newOf) {
  if (!f.startsWith('=')) return f;
  const ok = (n) => n != null && n < ROWS;
  return f.split(/("[^"]*"|'(?:''|[^'])*'!|[\p{L}_][\p{L}\d_.]*!)/u).map((part, i) => (i % 2 ? part : part.replace(/(?<![A-Za-zÇĞİÖŞÜçğıöşü$_])(\$?)([A-Pa-p])(\$?)(\d{1,2})(?::(\$?)([A-Pa-p])(\$?)(\d{1,2}))?(?![\d(A-Za-zÇĞİÖŞÜçğıöşü_])/g, (all, d1, c1, d2, r1, d3, c2, d4, r2) => {
    if (+r1 > ROWS || (r2 && +r2 > ROWS)) return all;
    if (!r2) { const n = newOf[+r1 - 1]; return ok(n) ? `${d1}${c1}${d2}${n + 1}` : '#BAŞV!'; }
    const s = Math.min(+r1, +r2) - 1, e = Math.max(+r1, +r2) - 1;
    let a = s; while (a <= e && newOf[a] == null) a++;
    let b = e; while (b >= s && newOf[b] == null) b--;
    if (a > e || !ok(newOf[a]) || !ok(newOf[b])) return '#BAŞV!';
    return `${d1}${c1}${d2}${newOf[a] + 1}:${d3}${c2}${d4}${newOf[b] + 1}`;
  }))).join('');
}

class FErr extends Error {}
const isRange = (x) => x && x.range;
// Toplama/ortalama gibi işlevler: aralıktaki sayılar alınır (yazı ve boşluk atlanır), tek değerler sayıya çevrilir
const numsOf = (args, num) => args.flatMap((a) => (isRange(a) ? a.vals.filter((v) => typeof v === 'number') : [num(a)]));
const low = (s) => String(s).toLocaleLowerCase('tr');
// EĞERSAY/ETOPLA ölçütü: ">=50", "<>Kira", "Geçti", 10
// Sayfa adı içinde boşluk ve tek tırnak bulunabilir. Metin sabitlerine dokunma.
export function renameReferences(formula, from, to) {
  if (!formula.startsWith('=')) return formula;
  return formula.replace(/"[^"]*"|('(?:''|[^'])*'|[\p{L}_][\p{L}\d_.]*)!/gu,(all,name)=>{
    if (!name) return all;
    const original=name.startsWith("'") ? name.slice(1,-1).replaceAll("''","'") : name;
    if (low(original)!==low(from)) return all;
    if (to===null) return '#BAŞV!';
    return (/^[\p{L}_][\p{L}\d_.]*$/u.test(to) ? to : "'"+to.replaceAll("'","''")+"'")+'!';
  });
}

function criterion(cr) {
  const m = /^(<=|>=|<>|<|>|=)?(.*)$/.exec(String(cr));
  const op = m[1] || '=', rhs = m[2], n = parseNumber(rhs);
  return (v) => {
    if (v === '' || v == null) return op === '<>' ? rhs !== '' : rhs === '';
    if (n !== null && typeof v === 'number') return { '=': v === n, '<>': v !== n, '<': v < n, '>': v > n, '<=': v <= n, '>=': v >= n }[op];
    const a = low(v), b = low(rhs);
    return { '=': a === b, '<>': a !== b, '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b }[op];
  };
}
const FUNCS = {
  TOPLA: (a, num) => numsOf(a, num).reduce((x, y) => x + y, 0),
  ORTALAMA: (a, num) => { const v = numsOf(a, num); if (!v.length) throw new FErr('#SAYI/0!'); return v.reduce((x, y) => x + y, 0) / v.length; },
  MAK: (a, num) => { const v = numsOf(a, num); return v.length ? Math.max(...v) : 0; },
  'MİN': (a, num) => { const v = numsOf(a, num); return v.length ? Math.min(...v) : 0; },
  'BAĞ_DEĞ_SAY': (a) => a.flatMap((x) => (isRange(x) ? x.vals : [x])).filter((v) => typeof v === 'number').length,
  'BAĞ_DEĞ_DOLU_SAY': (a) => a.flatMap((x) => (isRange(x) ? x.vals : [x])).filter((v) => v !== '' && v != null).length,
  'BOŞLUKSAY': (a) => { if (!isRange(a[0])) throw new FErr('#DEĞER!'); return a[0].vals.filter((v) => v === '' || v == null).length; },
  YUVARLA: (a, num) => { const k = 10 ** Math.round(num(a[1] ?? 0)); return Math.round(num(a[0]) * k) / k; },
  'EĞERSAY': (a) => { if (!isRange(a[0])) throw new FErr('#DEĞER!'); const t = criterion(a[1] ?? ''); return a[0].vals.filter(t).length; },
  ETOPLA: (a, num) => {
    if (!isRange(a[0])) throw new FErr('#DEĞER!');
    const t = criterion(a[1] ?? ''), sum = isRange(a[2]) ? a[2].vals : a[0].vals;
    return a[0].vals.reduce((s, v, i) => (t(v) && typeof sum[i] === 'number' ? s + sum[i] : s), 0);
  },
};
// Tarih işlevleri: tarih bir sayıdır (gün); iki tarihin farkı gün sayısını verir
const dateArg = (x, num) => { const n = typeof x === 'string' ? parseDate(x) ?? num(x) : num(x); if (n < 1) throw new FErr('#SAYI!'); return n; };
FUNCS['BUGÜN'] = (a) => { if (a.length) throw new FErr('#DEĞER!'); return todaySerial(); };
FUNCS['TARİH'] = (a, num) => { if (a.length !== 3) throw new FErr('#DEĞER!'); return Math.round((Date.UTC(num(a[0]), num(a[1]) - 1, num(a[2])) - EPOCH) / DAY); };
FUNCS.YIL = (a, num) => ofSerial(dateArg(a[0], num)).getUTCFullYear();
FUNCS.AY = (a, num) => ofSerial(dateArg(a[0], num)).getUTCMonth() + 1;
FUNCS['GÜN'] = (a, num) => ofSerial(dateArg(a[0], num)).getUTCDate();
// ETARİHLİ(başlangıç; bitiş; "Y"): aradaki tam yıl ("M": tam ay, "D": gün). Yaş ve kıdem hesabında kullanılır.
FUNCS['ETARİHLİ'] = (a, num) => {
  if (a.length !== 3) throw new FErr('#DEĞER!');
  const s = dateArg(a[0], num), e = dateArg(a[1], num), u = String(a[2]).toUpperCase();
  if (e < s) throw new FErr('#SAYI!');
  if (u === 'D') return Math.floor(e) - Math.floor(s);
  const p = ofSerial(s), q = ofSerial(e);
  let months = (q.getUTCFullYear() - p.getUTCFullYear()) * 12 + q.getUTCMonth() - p.getUTCMonth();
  if (q.getUTCDate() < p.getUTCDate()) months--;
  if (u === 'M') return months;
  if (u === 'Y') return Math.floor(months / 12);
  throw new FErr('#SAYI!');
};
// Yazı işlevleri: sayı yazıya Türkçe biçimde (virgüllü, binlik ayırıcısız) çevrilir; harfler Türkçe kurallarla büyür/küçülür (i ↔ İ, ı ↔ I)
const txt = (v) => (typeof v === 'number' ? v.toLocaleString('tr-TR', { maximumFractionDigits: 10, useGrouping: false }) : typeof v === 'boolean' ? (v ? 'DOĞRU' : 'YANLIŞ') : String(v ?? ''));
const one = (a) => { if (a.length !== 1 || isRange(a[0])) throw new FErr('#DEĞER!'); return txt(a[0]); };
FUNCS['BİRLEŞTİR'] = (a) => { if (!a.length) throw new FErr('#DEĞER!'); return a.flatMap((x) => (isRange(x) ? x.vals : [x])).map(txt).join(''); };
FUNCS['BÜYÜKHARF'] = (a) => one(a).toLocaleUpperCase('tr');
FUNCS['KÜÇÜKHARF'] = (a) => one(a).toLocaleLowerCase('tr');
FUNCS['YAZIM.DÜZENİ'] = (a) => one(a).toLocaleLowerCase('tr').replace(/(^|[^\p{L}])(\p{L})/gu, (m, b, c) => b + c.toLocaleUpperCase('tr'));
// DÜŞEYARA(aranan; tablo; sütun_no; yanlış): tablonun ilk sütununda aranan değeri bulur, aynı satırdaki sütun_no. sütunun değerini verir
FUNCS['DÜŞEYARA'] = (a, num) => {
  if (a.length < 3 || !isRange(a[1])) throw new FErr('#DEĞER!');
  const t = a[1], key = a[0], n = Math.round(num(a[2]));
  if (!t.cols || n < 1 || n > t.cols) throw new FErr('#BAŞV!');
  const exact = a.length > 3 && !(typeof a[3] === 'boolean' ? a[3] : num(a[3]) !== 0);
  let hit = -1;
  for (let r = 0; r < t.rows; r++) {
    const v = t.vals[r * t.cols];
    if (exact) { if (v !== '' && v != null && (typeof v === 'number' && typeof key === 'number' ? v === key : low(v) === low(key))) { hit = r; break; } }
    else if (typeof v === 'number' && typeof key === 'number' && v <= key) hit = r;
  }
  if (hit < 0) throw new FErr('#YOK');
  return t.vals[hit * t.cols + n - 1];
};
FUNCS['ÇARPIM'] = (a, num) => numsOf(a, num).reduce((x, y) => x * y, 1);
// ALTTOPLAM(işlev_no; aralık): 9 topla, 1 ortalama, 2 sayı say, 3 dolu say, 4 mak, 5 min, 6 çarpım (101–106, 109 da aynı).
// Gerçek Excel gibi aralıktaki başka ALTTOPLAM hücrelerini saymaz: genel toplam, alt toplamları iki kez toplamaz.
const SUBFN = { 1: 'ORTALAMA', 2: 'BAĞ_DEĞ_SAY', 3: 'BAĞ_DEĞ_DOLU_SAY', 4: 'MAK', 5: 'MİN', 6: 'ÇARPIM', 9: 'TOPLA' };
FUNCS.ALTTOPLAM = (a, num) => {
  if (a.length < 2 || isRange(a[0])) throw new FErr('#DEĞER!');
  const k = Math.trunc(num(a[0])), fn = SUBFN[k > 100 ? k - 100 : k];
  if (!fn) throw new FErr('#DEĞER!');
  return FUNCS[fn](a.slice(1).map((x) => (isRange(x) && x.skip ? { ...x, vals: x.vals.filter((_, i) => !x.skip[i]) } : x)), num);
};
// Türkçe harfsiz yazılışlar kabul edilir (EGER → EĞER). İngilizce adlar (SUM, IF…) ve “SAY” Türkçe Excel'de yoktur: #AD? verir.
Object.assign(FUNCS,officeFunctions({isRange,criterion,txt,low,FErr}));
const ALIAS = { INDIS:'İNDİS', SAGDAN:'SAĞDAN', PARCAAL:'PARÇAAL', COKEĞERSAY:'ÇOKEĞERSAY',
  COKEGERSAY:'ÇOKEĞERSAY', COKETOPLA:'ÇOKETOPLA', CAPRAZARA:'ÇAPRAZARA', KACINCI:'KAÇINCI', EGERHATA:'EĞERHATA', CARPIM: 'ÇARPIM', BAG_DEG_SAY: 'BAĞ_DEĞ_SAY', BAG_DEG_DOLU_SAY: 'BAĞ_DEĞ_DOLU_SAY', BOSLUKSAY: 'BOŞLUKSAY',
  BUGUN: 'BUGÜN', TARIH: 'TARİH', GUN: 'GÜN', ETARIHLI: 'ETARİHLİ', DUSEYARA: 'DÜŞEYARA', MIN: 'MİN', EGER: 'EĞER', EGERSAY: 'EĞERSAY',
  BIRLESTIR: 'BİRLEŞTİR', BUYUKHARF: 'BÜYÜKHARF', KUCUKHARF: 'KÜÇÜKHARF', 'YAZIM.DUZENI': 'YAZIM.DÜZENİ' };
// İngilizce Excel'in adları: hata açıklamasında Türkçesi söylenir
export const EN_NAMES = { SUM: 'TOPLA', AVERAGE: 'ORTALAMA', MAX: 'MAK', IF: 'EĞER', COUNT: 'BAĞ_DEĞ_SAY', COUNTA: 'BAĞ_DEĞ_DOLU_SAY', COUNTBLANK: 'BOŞLUKSAY', COUNTIF: 'EĞERSAY', SUMIF: 'ETOPLA',
  ROUND: 'YUVARLA', VLOOKUP: 'DÜŞEYARA', TODAY: 'BUGÜN', DATE: 'TARİH', YEAR: 'YIL', MONTH: 'AY', DAY: 'GÜN', DATEDIF: 'ETARİHLİ', SUBTOTAL: 'ALTTOPLAM', PRODUCT: 'ÇARPIM',
  CONCATENATE: 'BİRLEŞTİR', CONCAT: 'BİRLEŞTİR', UPPER: 'BÜYÜKHARF', LOWER: 'KÜÇÜKHARF', PROPER: 'YAZIM.DÜZENİ', SAY: 'BAĞ_DEĞ_SAY' };

// Formül değerlendirici: get(addr) hücrenin değerini verir (sayı, yazı ya da hata fırlatır);
// isSub(addr): hücrede ALTTOPLAM formülü var mı (ALTTOPLAM aralıktaki bu hücreleri atlar)
export function evaluate(src, get, isSub, tokens) {
  const re = /\s*(?:(\d+(?:,\d+)?)|"([^"]*)"|(\$?[A-Za-zÇĞİÖŞÜçğıöşü_]+(?:\.[A-Za-zÇĞİÖŞÜçğıöşü_]+)*\$?\d*)|(<=|>=|<>|.))/y;
  const reInt = /\s*(?:(\d+)|"([^"]*)"|(\$?[A-Za-zÇĞİÖŞÜçğıöşü_]+(?:\.[A-Za-zÇĞİÖŞÜçğıöşü_]+)*\$?\d*)|(<=|>=|<>|.))/y; // virgül ondalık değil, ayırıcı
  // Formülde hiç ; yoksa işlev parantezinin içindeki virgül ayırıcıdır: =DÜŞEYARA(A2,$F$2:$G$7,2,0). Dışında (=2,5*3) ondalık virgüldür.
  const commaSep = !src.replace(/"[^"]*"/g, '').includes(';');
  const toks = tokens || [], calls = [];
  let m, pos = 0;
  while (pos < src.length) {
    if (src[pos]==="'" || src[pos]==='#' || /\s/.test(src[pos])) {
      const sheet=/^\s*'((?:''|[^'])+)'!/.exec(src.slice(pos));
      if (sheet) {
        toks.push({t:'id',v:sheet[1].replaceAll("''","'").toLocaleUpperCase('tr')},{t:'op',v:'!'});
        pos+=sheet[0].length;
        continue;
      }
      const broken=/^\s*#BAŞV!\$?[A-P]?\$?\d*/i.exec(src.slice(pos));
      if (broken) { toks.push({t:'refError'}); pos+=broken[0].length; continue; }
    }
    const r = commaSep && calls.at(-1) ? reInt : re;
    r.lastIndex = pos;
    if (!(m = r.exec(src))) break;
    pos = r.lastIndex;
    if (m[1]) toks.push({ t: 'num', v: parseFloat(m[1].replace(',', '.')) });
    else if (m[2] !== undefined) toks.push({ t: 'str', v: m[2] });
    else if (m[3]) toks.push({ t: 'id', v: parseAddr(m[3]) ? m[3].toUpperCase() : m[3].toLocaleUpperCase('tr') });
    else if (m[4].trim()) {
      if (m[4] === '(') calls.push(toks.at(-1)?.t === 'id');
      else if (m[4] === ')') calls.pop();
      toks.push({ t: 'op', v: m[4] });
    }
  }
  if (src.split('"').length % 2 === 0) throw new FErr('#DEĞER!'); // kapanmamış tırnak
  let i = 0;
  const peek = () => toks[i], eat = (v) => { if (toks[i]?.t === 'op' && toks[i].v === v) { i++; return true; } return false; };
  const num = (x) => {
    if (typeof x === 'number') return x;
    if (typeof x === 'boolean') return x ? 1 : 0;
    if (x === '' || x == null) return 0;
    if (isRange(x)) throw new FErr('#DEĞER!');
    const n = parseNumber(x);
    if (n === null) throw new FErr('#DEĞER!');
    return n;
  };
  function range(a, b, sheetName) {
    const p = parseAddr(a), q = parseAddr(b);
    if (!p || !q) throw new FErr('#BAŞV!');
    const vals = [], skip = [];
    for (let r = Math.min(p.r, q.r); r <= Math.max(p.r, q.r); r++) for (let c = Math.min(p.c, q.c); c <= Math.max(p.c, q.c); c++) { vals.push(get(addr(r, c),sheetName)); skip.push(!!isSub?.(addr(r, c),sheetName)); }
    return { range: true, vals, skip, cols: Math.abs(q.c - p.c) + 1, rows: Math.abs(q.r - p.r) + 1 };
  }
  function primary() {
    const t = toks[i++];
    if (!t) throw new FErr('#DEĞER!');
    if (t.t === 'refError') throw new FErr('#BAŞV!');
    if (t.t === 'num' || t.t === 'str') return t.v;
    if (t.t === 'op' && t.v === '(') { const v = compare(); if (!eat(')')) throw new FErr('#DEĞER!'); return v; }
    if (t.t === 'id') {
      if (eat('!')) {
        const ref=toks[i++];
        if (ref?.t!=='id' || !parseAddr(ref.v)) throw new FErr('#BAŞV!');
        if (eat(':')) return range(ref.v,toks[i++]?.v,t.v);
        return get(ref.v.replace(/\$/g,''),t.v);
      }
      if (peek()?.v === '(') {
        i++;
        const name = ALIAS[t.v.replace(/İ/g, 'I')] || ALIAS[t.v] || t.v;
        // Seçilmeyen dalda sıfıra bölme olsa da sonucu etkilememeli.
        if (name==='EĞERHATA' || name==='EĞER') {
          const parts=[];
          let start=i, depth=0;
          for (;i<toks.length;i++) {
            const token=toks[i];
            if(token.t!=='op') continue;
            if(!depth && [';',',',')'].includes(token.v)) {
              if(start===i) throw new FErr('#DEĞER!');
              parts.push(toks.slice(start,i));
              start=i+1;
              if(token.v===')') break;
            } else if(token.v==='(') depth++;
            else if(token.v===')') depth--;
          }
          if(!eat(')') || parts.length<2 || parts.length>(name==='EĞER'?3:2)) throw new FErr('#DEĞER!');
          const run=k=>evaluate('',get,isSub,parts[k]);
          if(name==='EĞER') return run(0)?run(1):parts.length===3?run(2):false;
          try { return run(0); } catch(error) { if(!(error instanceof FErr)) throw error; return run(1); }
        }
        const fn = FUNCS[name];
        if (!fn) throw new FErr('#AD?');
        const args = [];
        if (!eat(')')) {
          do {
            if (toks[i]?.t === 'id' && toks[i + 1]?.v === ':') { const a = toks[i].v; i += 2; const b = toks[i++]?.v; args.push(range(a, b)); }
            else args.push(compare());
          } while (eat(';') || eat(','));
          if (!eat(')')) throw new FErr('#DEĞER!');
        }
        return fn(args, num);
      }
      if (t.v === 'DOĞRU' || t.v === 'TRUE') return true;
      if (t.v === 'YANLIŞ' || t.v === 'FALSE') return false;
      if (!parseAddr(t.v)) throw new FErr('#AD?');
      return get(t.v.replace(/\$/g, ''));
    }
    throw new FErr('#DEĞER!');
  }
  function unary() {
    if (eat('-')) return -num(unary());
    if (eat('+')) return num(unary());
    let v = primary();
    if (eat('%')) v = num(v) / 100;
    return v;
  }
  function power() { let v = unary(); while (eat('^')) v = num(v) ** num(unary()); return v; }
  function term() {
    let v = power();
    for (;;) {
      if (eat('*')) v = num(v) * num(power());
      else if (eat('/')) { const d = num(power()); if (d === 0) throw new FErr('#SAYI/0!'); v = num(v) / d; }
      else return v;
    }
  }
  function expr() {
    let v = term();
    for (;;) {
      if (eat('+')) v = num(v) + num(term());
      else if (eat('-')) v = num(v) - num(term());
      else if (eat('&')) { const w = term(); v = String(v === true ? 'DOĞRU' : v === false ? 'YANLIŞ' : v) + String(w); }
      else return v;
    }
  }
  function compare() {
    let v = expr();
    for (const op of ['<=', '>=', '<>', '<', '>', '=']) {
      if (eat(op)) {
        const w = expr();
        const both = typeof v === 'number' && typeof w === 'number';
        const a = both ? v : low(v), b = both ? w : low(w);
        return { '=': a === b, '<>': a !== b, '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b }[op];
      }
    }
    return v;
  }
  const v = compare();
  if (i < toks.length) throw new FErr('#DEĞER!');
  if (isRange(v)) throw new FErr('#DEĞER!');
  return v;
}

// dp: Ondalık Artır / Azalt ile seçilen basamak sayısı (verilmemişse biçimin kendi basamağı)
const fmtNum = (n, f, dp) => {
  const d = (k) => (dp == null ? k : { minimumFractionDigits: dp, maximumFractionDigits: dp });
  if (f === 'tl') return n.toLocaleString('tr-TR', d({ minimumFractionDigits: 2, maximumFractionDigits: 2 })) + ' ₺';
  if (f === 'date') return n >= 1 && n < 2958466 ? fmtDate(n) : '#####';
  if (f === 'pct') return (n * 100).toLocaleString('tr-TR', d({ maximumFractionDigits: 0 })) + '%';
  return n.toLocaleString('tr-TR', { ...d({ maximumFractionDigits: 6 }), useGrouping: dp == null && Math.abs(n) >= 10000 });
};
// Gösterilen ondalık basamak sayısı (Ondalık Artır / Azalt bundan bir ekler ya da çıkarır)
const shownDp = (n, f, dp) => (dp != null ? dp : f === 'tl' ? 2 : f === 'pct' ? 0 : f === 'date' ? 0 : Math.min(6, (String(+n.toFixed(6)).split('.')[1] || '').length));

// Hazır şablon (Dosya → Yeni): aylık ev bütçesi. Rakamlar değiştirilince toplamlar ve kalan kendiliğinden hesaplanır.
const BUTCE = (() => {
  const cells = { A1: 'AYLIK EV BÜTÇESİ', A3: 'GELİRLER', B3: 'Tutar', A4: 'Emekli maaşı', B4: '18500', A5: 'Diğer gelir', B5: '0', A6: 'Toplam gelir', B6: '=TOPLA(B4:B5)', A8: 'GİDERLER', B8: 'Tutar' };
  [['Kira', 6000], ['Market', 5200], ['Elektrik', 850], ['Su', 320], ['Doğalgaz', 1400], ['İnternet/telefon', 650], ['İlaç', 400]].forEach(([n, v], i) => { cells['A' + (9 + i)] = n; cells['B' + (9 + i)] = String(v); });
  Object.assign(cells, { A16: 'Toplam gider', B16: '=TOPLA(B9:B15)', A18: 'KALAN (gelir − gider)', B18: '=B6-B16' });
  const fmt = {};
  for (const a of ['A1', 'A3', 'B3', 'A8', 'B8', 'A6', 'B6', 'A16', 'B16', 'A18', 'B18']) fmt[a] = { b: true };
  for (let r = 4; r <= 18; r++) (fmt['B' + r] ||= {}).f = 'tl';
  delete fmt.B8.f; delete fmt.B3.f;
  return { cells, fmt };
})();
// Hata kodlarının sade açıklaması (etkin hücre hatalıysa formül çubuğunun altında görünür)
const ERRS = {
  '#DEĞER!': 'Formül, sayı olması gereken yerde <b>yazı</b> buldu (ör. “iki yüz” yazılmış bir hücreyle toplama). Hücreleri rakamla yazın.',
  '#SAYI/0!': 'Bir sayı <b>sıfıra</b> ya da <b>boş hücreye</b> bölünüyor. Bölen hücreye bir değer yazın.',
  '#AD?': 'Excel bu <b>işlev adını</b> tanımıyor: harf hatası olabilir (TOPLAM değil TOPLA) ya da yazı tırnak içinde yazılmamış.',
  '#BAŞV!': 'Formülün kullandığı <b>hücre artık yok</b> ya da geçersiz (silinen satır, tablonun dışına kopyalama).',
  '#YOK': 'Aranan değer listede <b>bulunamadı</b> (DÜŞEYARA).',
};
// Giriş sekmesindeki renk listeleri (Excel'in “Standart Renkler” satırı) ve kenarlık seçenekleri
const COLORS = [['Koyu Kırmızı', '#c00000'], ['Kırmızı', '#ff0000'], ['Turuncu', '#ffc000'], ['Sarı', '#ffff00'], ['Açık Yeşil', '#92d050'], ['Yeşil', '#00b050'], ['Açık Mavi', '#00b0f0'], ['Mavi', '#0070c0'], ['Koyu Mavi', '#002060'], ['Mor', '#7030a0']];
const BORDERS = [['bottom', 'Alt Kenarlık'], ['top', 'Üst Kenarlık'], ['left', 'Sol Kenarlık'], ['right', 'Sağ Kenarlık'], ['none', 'Kenarlık Yok'], ['all', 'Tüm Kenarlıklar'], ['outside', 'Dış Kenarlıklar'], ['thick', 'Kalın Dış Kenarlık']];
const FONTS = ['Calibri', 'Aptos Narrow', 'Arial', 'Times New Roman', 'Verdana', 'Comic Sans MS'];
const SIZES = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28];
const PIE = ['#2e7d32', '#1565c0', '#e46c0a', '#7030a0', '#c62828', '#00838f', '#9e9d24', '#6d4c41', '#ad1457', '#455a64'];

export function sheet({ desk, body, args, emit, setTitle }) {
  const calc = args.node && desk.fs.get(args.node)?.content?.calcMode;
  const appTitle = calc ? 'LibreOffice Calc' : 'Hesap Tablosu';
  body.classList.add('xl');
  if (calc) body.classList.add('eo-calc');
  body.innerHTML = `
    <div class="xl-tabs"><button type="button" class="xl-file">Dosya</button><span>${calc?'LibreOffice Calc':'Giriş'}</span>${calc?'<button type="button" class="eo-save">Kaydet</button>':''}</div>
    <div class="xl-rib">
      <button type="button" data-act="undo" title="Geri al (Ctrl + Z)">↶</button><button type="button" data-act="redo" title="Yinele (Ctrl + Y)">↷</button><span class="xl-sep"></span>
      <select class="xl-font" title="Yazı Tipi" aria-label="Yazı Tipi">${FONTS.map((f) => `<option>${f}</option>`).join('')}</select><select class="xl-fsize" title="Yazı Tipi Boyutu" aria-label="Yazı Tipi Boyutu">${SIZES.map((n) => `<option ${n === 11 ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <button type="button" data-act="bold" title="Kalın (Ctrl + B)"><b>K</b></button><button type="button" data-act="italic" title="İtalik"><i style="font-family:serif">T</i></button><button type="button" data-act="under" title="Altı Çizili"><u>A</u></button>
      <span class="xl-split"><button type="button" data-act="border" title="Kenarlıklar: son seçilen kenarlığı uygular">▦</button><button type="button" class="xl-dd" data-act="border-menu" title="Kenarlıklar listesi">▾</button></span>
      <span class="xl-split"><button type="button" data-act="fill" title="Dolgu Rengi: son seçilen rengi uygular">${emojiIcon('🪣')}<i class="xl-swatch" data-sw="fill"></i></button><button type="button" class="xl-dd" data-act="fill-menu" title="Dolgu Rengi seçenekleri">▾</button></span>
      <span class="xl-split"><button type="button" data-act="color" title="Yazı Tipi Rengi: son seçilen rengi uygular"><b>A</b><i class="xl-swatch" data-sw="color"></i></button><button type="button" class="xl-dd" data-act="color-menu" title="Yazı Tipi Rengi seçenekleri">▾</button></span>
      <span class="xl-sep"></span><button type="button" data-act="va-t" title="Üste Hizala">⤒</button><button type="button" data-act="va-m" title="Ortaya Hizala">⇕</button><button type="button" data-act="va-b" title="Alta Hizala">⤓</button>
      <button type="button" data-act="al-l" title="Sola Hizala">⇤</button><button type="button" data-act="al-c" title="Ortala">↔</button><button type="button" data-act="al-r" title="Sağa Hizala">⇥</button>
      <span class="xl-sep"></span><button type="button" data-act="tl" title="Para birimi biçimi">₺</button><button type="button" data-act="pct" title="Yüzde Stili">%</button><button type="button" data-act="dec-up" title="Ondalık Artır">,0→,00</button><button type="button" data-act="dec-down" title="Ondalık Azalt">,00→,0</button><button type="button" data-act="date" title="Tarih biçimi (gg.aa.yyyy)">📅</button><button type="button" data-act="plain" title="Genel biçim (biçimi kaldır)">123</button>
      <span class="xl-sep"></span><button type="button" data-act="sum" title="Otomatik Toplam">∑ Otomatik Toplam</button>
      <span class="xl-sep"></span><button type="button" data-act="asc" title="Küçükten büyüğe sırala">↑ A→Z</button><button type="button" data-act="desc" title="Büyükten küçüğe sırala">↓ Z→A</button>
      <span class="xl-sep"></span><button type="button" data-act="chart" title="Seçili alandan sütun grafiği">📊 Sütun grafiği</button><button type="button" data-act="line" title="Seçili alandan çizgi grafiği">📈 Çizgi grafiği</button><button type="button" data-act="pie" title="Seçili alandan pasta grafiği: her parçanın bütünün ne kadarı olduğunu gösterir">${emojiIcon('🥧')} Pasta grafiği</button>
      <span class="xl-sep"></span><button type="button" data-act="cond" title="Koşullu biçimlendirme: belli değerleri renklendir">🎨 Koşullu Biçim</button><button type="button" data-act="valid" title="Veri Doğrulama (Excel'de Veri sekmesinde): hücreye yalnızca listedeki seçenekler girilsin (açılır liste)">✔ Açılır Liste</button><button type="button" data-act="filter" title="Filtre: yalnızca istenen satırları göster">🔽 Filtre</button><button type="button" data-act="pivot" title="Özet Tablo: uzun listeyi formülsüz özetler (ör. her kategorinin toplamı)">${emojiIcon('🧮')} Özet Tablo</button><button type="button" data-act="subtotal" title="Alt Toplam: sıralı listede her grubun altına toplam satırı ekler (Excel'de Veri sekmesi → Anahat)">🔢 Alt Toplam</button>
      <span class="xl-sep"></span><button type="button" data-act="merge" title="Seçili hücreleri tek hücre yapar ve ortalar">⊞ Birleştir ve Ortala</button><button type="button" data-act="wrap" title="Uzun yazıyı hücre içinde alt satıra indirir">↲ Metni Kaydır</button><button type="button" data-act="freeze" title="Bölmeleri Dondur (Excel'de Görünüm sekmesinde): Üst Satırı Dondur, Bölmeleri Çöz">❄ Bölmeleri Dondur ▾</button>
      <span class="xl-sep"></span><button type="button" data-act="unlock" title="Hücre kilidini aç: sayfa korunsa da seçili hücrelere yazılabilsin">🔓 Hücre Kilidini Aç</button><button type="button" data-act="protect" class="xl-protbtn" title="Sayfayı Koru: kilidi açılmamış hücreler değiştirilemez">🔒 Sayfayı Koru</button>
      <span class="xl-sep"></span><span class="xl-lab">Yazdırma:</span><button type="button" data-act="orient" title="Kâğıdı yatay yapar">▭ Yatay</button><button type="button" data-act="fit" title="Bütün sütunları tek sayfaya sığdırır">⤢ Tüm sütunları bir sayfaya sığdır</button><button type="button" data-act="grid" title="Kâğıtta tablo çizgileri çıksın">▦ Kılavuz çizgilerini yazdır</button>
    </div>
    <div class="xl-pop" hidden></div>
    <div class="xl-menu" hidden><button type="button" data-file="new">📄 Yeni…</button><button type="button" data-file="open">📂 Aç…</button><button type="button" data-file="save">💾 Kaydet <small>Ctrl + S</small></button><button type="button" data-file="saveas">💾 Farklı kaydet…</button><button type="button" data-file="print">🖨 Yazdır… <small>Ctrl + P</small></button></div>
    <div class="xl-bar"><input class="xl-name" readonly aria-label="Ad kutusu"><span class="xl-fx">fx</span><input class="xl-formula" spellcheck="false" autocomplete="off" aria-label="Formül çubuğu"></div>
    <div class="xl-errnote"></div>
    <div class="xl-ol" hidden><span>Anahat düzeyi:</span>${[1, 2, 3].map((n) => `<button type="button" data-ol="${n}" title="${['Yalnızca genel toplam', 'Alt toplamlar ve genel toplam', 'Bütün satırlar'][n - 1]}">${n}</button>`).join('')}<small class="xl-olnote"></small></div>
    <div class="xl-wrap" tabindex="0"><table class="xl-grid"><thead><tr><th class="xl-corner"></th>${[...COLS].map((c, i) => `<th data-col="${i}">${c}<i class="xl-rz" data-col="${i}" title="Sütun genişliği: sürükleyin ya da çift tıklayarak içeriğe sığdırın"></i></th>`).join('')}</tr></thead>
      <tbody>${Array.from({ length: ROWS }, (_, r) => `<tr><th data-row="${r}">${r + 1}</th>${[...COLS].map((_, c) => `<td data-a="${addr(r, c)}"></td>`).join('')}</tr>`).join('')}</tbody></table>
      <div class="xl-chart" hidden></div><div class="xl-fh" title="Doldurma tutamacı: aşağı ya da sağa sürükleyin"></div></div>
    <div class="xl-sheetbar"><div class="xl-shtabs"></div><button type="button" class="xl-shadd" title="Yeni çalışma sayfası">＋</button></div>
    <div class="xl-status"><span class="xl-stat"></span><span>Hazır</span></div>`;
  const $ = (s) => body.querySelector(s);
  const wrap = $('.xl-wrap'), fbar = $('.xl-formula');
  let cells = {}, fmt = {}, fileName = null, folder = 'docs', dirty = false;
  let act = { r: 0, c: 0 }, anchor = { r: 0, c: 0 }; // seçim: anchor'dan act'e dikdörtgen
  let editing = null; // { input, enterMode }
  let chart = null; // { range }
  let rules = []; // koşullu biçim: { r1, c1, r2, c2, crit: '>50', color }
  let valids = []; // veri doğrulama (açılır liste): { r1, c1, r2, c2, list: ['Ödendi', 'Ödenmedi'] }
  const validAt = (r, c) => valids.find((v) => r >= v.r1 && r <= v.r2 && c >= v.c1 && c <= v.c2);
  let filt = null; // filtre: { hr: başlık satırı, r2, c2, allow: { sütun: Set(gösterilecek yazılar) } }
  let subt = null; // alt toplam: { hr: başlık satırı, by: gruplanan sütun, fn: 9/1/3/4/5, cols, rows: alt toplam satırları, grand: genel toplam satırı, end: son satır, level: 1/2/3 }
  let clip = null; // kopyalanan hücreler: { r1, c1, r2, c2, data, cut }
  let fill = null; // doldurma tutamacıyla sürükleme
  let colW = {}; // sütun genişlikleri (em): { 0: 12 }
  let merges = []; // birleştirilmiş hücreler: { r1, c1, r2, c2 }
  wrap.addEventListener('scroll',()=>emit('xl-scroll',{top:wrap.scrollTop,frozen}));
  let frozen = false; // üst satır dondurulmuş mu
  let prot = null; // sayfa koruması: { pass } (pass boşsa parolasız); kilidi açık hücreler fmt[a].open
  let hist = null, histAt = 0; // geri al / yinele: her render'da sayfa değiştiyse durumu saklanır (bkz. record)
  const locked = (a) => !!prot && !fmt[a]?.open;
  // Korunan hücreye yazılmak istenince Excel'deki uyarı
  function lockedWarn(a) {
    emit('xl-locked', { addr: a });
    desk.dialogs.ask({ title: 'Hesap Tablosu', icon: '🔒', text: '<b>Değiştirmeye çalıştığınız hücre korunan bir sayfada.</b><br>Değişiklik yapmak için önce <b>🔒 Sayfa Korumasını Kaldır</b> düğmesine basın. Parola istenebilir.', buttons: [['ok', 'Tamam', true]] });
    return true;
  }
  const guard = (ids) => { const hit = ids.find(locked); return hit ? lockedWarn(hit) : false; };
  function protectDialog() {
    const b = $('[data-act="protect"]');
    openPop(prot ? `<b>🔓 Sayfa Korumasını Kaldır</b>${prot.pass ? '<p>Korurken verdiğiniz parolayı yazın:</p><div class="xl-row"><input type="text" class="xl-ppass masked" size="14" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" data-lpignore="true" data-1p-ignore="true" data-form-type="other"></div>' : '<p>Bu sayfa parolasız korunuyor.</p>'}<p class="xl-vnote"></p>
      <div class="xl-row"><button type="button" class="xl-unprot primary">Korumayı kaldır</button><button type="button" class="xl-px">İptal</button></div>`
      : `<b>🔒 Sayfayı Koru</b><p>Kilidi açılmamış bütün hücreler değiştirilemez. ${Object.values(fmt).some((f) => f?.open) ? 'Kilidini açtığınız hücrelere yine yazılabilir.' : 'Bazı hücrelere yazılabilsin istiyorsanız önce onları seçip <b>🔓 Hücre Kilidini Aç</b>\'a basın.'}</p>
      <div class="xl-row">Parola (isteğe bağlı): <input type="text" class="xl-ppass masked" size="12" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" data-lpignore="true" data-1p-ignore="true" data-form-type="other"></div><p class="xl-vnote">Parolayı unutursanız korumayı kaldıramazsınız; bir yere yazın.</p>
      <div class="xl-row"><button type="button" class="xl-prot primary">Koru</button><button type="button" class="xl-px">İptal</button></div>`, b);
    pop.querySelector('.xl-ppass')?.focus();
  }
  let pageSet = { orient: 'dikey', fit: false, grid: false }; // yazdırma ayarları
  let sheets = [{ name: 'Sayfa1', color: '' }]; // çalışma sayfaları; geçerli olanın verisi yukarıdaki değişkenlerde durur
  let curSheet = 0;
  const meas = document.createElement('canvas').getContext('2d');
  // Sütun genişlikleri “em” (yazı boyu) biriminde tutulur: yazı büyütülünce sütunlar da orantılı büyür
  const emOf = () => parseFloat(getComputedStyle(body.querySelector('tbody th')).fontSize) || 10; // td değil: hücrenin yazı boyutu değişebilir
  const DEF_EM = 7.5;
  const colEm = (c) => colW[c] ?? DEF_EM;
  const colPx = (c) => colEm(c) * emOf();

  const sel = () => ({ r1: Math.min(anchor.r, act.r), c1: Math.min(anchor.c, act.c), r2: Math.max(anchor.r, act.r), c2: Math.max(anchor.c, act.c) });
  const selAddr = () => { const s = sel(); return s.r1 === s.r2 && s.c1 === s.c2 ? addr(s.r1, s.c1) : `${addr(s.r1, s.c1)}:${addr(s.r2, s.c2)}`; };
  // Izgara bir kez oluşturulur. Her çizimde bütün hücreleri yeniden aramayın.
  const gridCells = new Map([...wrap.querySelectorAll('td[data-a]')].map(el=>[el.dataset.a,el]));
  const td = a => gridCells.get(a);

  const isSubCell = (a,index=curSheet) => /^=.*\b(ALTTOPLAM|SUBTOTAL)\s*\(/i.test((index===curSheet ? cells : sheets[index]?.data?.cells)?.[a] || '');
  // Hücre değeri: formüllerde döngüye karşı korumalı
  function value(a, seen = new Set(), index=curSheet) {
    const raw = (index===curSheet ? cells : sheets[index]?.data?.cells)?.[a];
    const key=index+':'+a;
    if (raw == null || raw === '') return '';
    if (!raw.startsWith('=')) { const n = parseNumber(raw) ?? parseDate(raw); return n === null ? raw : n; }
    if (seen.has(key)) throw new FErr('#BAŞV!');
    seen.add(key);
    const indexOf=name=>name==null?index:sheets.findIndex(x=>low(x.name)===low(name));
    try { return evaluate(raw.slice(1), (b,name) => {
      const j=indexOf(name);
      if(j<0) throw new FErr('#BAŞV!');
      return value(b,seen,j);
    }, (b,name)=>isSubCell(b,indexOf(name))); } finally { seen.delete(key); }
  }
  // Biçim verilmemiş hücre tarih gibi mi görünsün? Excel gibi: yazılmış tarih, BUGÜN()/TARİH() ya da “tarih ± gün” (=D2+30)
  function isDate(a, depth = 0) {
    if (fmt[a]?.f) return fmt[a].f === 'date';
    const raw = cells[a];
    if (autoDate(raw)) return true;
    const m = depth < 5 && /^=\s*\$?([A-P])\$?(\d{1,2})\s*[+-]\s*\d+(,\d+)?\s*$/i.exec(raw || '');
    return !!m && isDate(m[1].toUpperCase() + m[2], depth + 1);
  }
  function show(a) {
    try { const v = value(a); return { v, text: typeof v === 'number' ? fmtNum(v, fmt[a]?.f ?? (isDate(a) ? 'date' : undefined), fmt[a]?.dp) : typeof v === 'boolean' ? (v ? 'DOĞRU' : 'YANLIŞ') : String(v) }; }
    catch (e) { return { v: null, err: true, text: e instanceof FErr ? e.message : '#DEĞER!' }; }
  }

  // Toplam satırı: içinde birden çok satırı kapsayan bir aralık (ör. =TOPLA(B2:B5)) olan satır. Sıralama ve filtre buna dokunmaz.
  const totalRow = (r) => [...COLS].some((_, c) => [...(cells[addr(r, c)] || '').matchAll(/\$?[A-P]\$?(\d{1,2}):\$?[A-P]\$?(\d{1,2})/gi)].some((m) => m[1] !== m[2]) && (cells[addr(r, c)] || '').startsWith('='));
  const COND = { kirmizi: 'Kırmızı', yesil: 'Yeşil', sari: 'Sarı' };
  function condColor(a, r, c, v) {
    let col = null;
    for (const R of rules) if (r >= R.r1 && r <= R.r2 && c >= R.c1 && c <= R.c2 && v !== '' && v != null && criterion(R.crit)(v)) col = R.color;
    return col;
  }
  const rowsEl = () => body.querySelectorAll('tbody tr');
  // Anahat düzeyi: 2'de yalnızca alt toplam ve genel toplam satırları, 1'de yalnızca genel toplam görünür
  function outlineHidden(r) {
    if (!subt || subt.level === 3 || r <= subt.hr || r > subt.end) return false;
    return r !== subt.grand && (subt.level === 1 || !subt.rows.includes(r));
  }
  function hiddenRow(r) {
    if (outlineHidden(r)) return true;
    if (!filt || r <= filt.hr || r > filt.r2) return false;
    return Object.entries(filt.allow).some(([c, set]) => !set.has(show(addr(r, +c)).text));
  }
  function renderFilter() {
    body.querySelectorAll('.xl-fb').forEach((b) => b.remove());
    rowsEl().forEach((tr, r) => { tr.hidden = hiddenRow(r); });
    if (!filt) { $('.xl-stat').dataset.filter = ''; return; }
    for (let c = 0; c <= filt.c2; c++) {
      const b = document.createElement('span');
      b.className = 'xl-fb' + (filt.allow[c] ? ' on' : '');
      b.dataset.col = c;
      b.textContent = filt.allow[c] ? '⏷' : '▾';
      b.title = 'Filtre: hangi satırlar görünsün?';
      td(addr(filt.hr, c)).append(b);
    }
    let shown = 0;
    for (let r = filt.hr + 1; r <= filt.r2; r++) if (!hiddenRow(r)) shown++;
    $('.xl-stat').dataset.filter = Object.keys(filt.allow).length ? `${filt.r2 - filt.hr} kayıttan ${shown} tanesi gösteriliyor` : '';
  }

  // Sayı sütuna sığmıyorsa Excel “#####” gösterir; sütun çizgisine çift tıklayınca sığar
  function needsHash(el, text, c) {
    meas.font = getComputedStyle(el).font;
    return meas.measureText(text).width > colPx(c) - 12;
  }
  // Kenarlık: bir çizgi iki hücrenin ortak kenarıdır; komşusunda çizilmiş olsa da bu hücrede de çizilir
  function edges(r, c) {
    const bd = (rr, cc) => (rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS.length && fmt[addr(rr, cc)]?.bd) || {};
    const B = bd(r, c);
    const side = (own, o) => { const k = own || o; return k ? `${k === 2 ? 2 : 1}px solid #000` : ''; };
    return { t: side(B.t, bd(r - 1, c).b), b: side(B.b, bd(r + 1, c).t), l: side(B.l, bd(r, c - 1).r), r: side(B.r, bd(r, c + 1).l) };
  }
  function render() {
    body.querySelectorAll('thead th').forEach((th, i) => { if (i) th.style.width = th.style.minWidth = th.style.maxWidth = colW[i - 1] ? colW[i - 1] + 'em' : ''; });
    // Birleştirilmiş hücreler: ilki yayılır, kapsadığı hücreler gizlenir
    const covered = new Set(), spans = {};
    for (const m of merges) { spans[addr(m.r1, m.c1)] = m; for (let r = m.r1; r <= m.r2; r++) for (let c = m.c1; c <= m.c2; c++) if (r !== m.r1 || c !== m.c1) covered.add(addr(r, c)); }
    let hashes = 0;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS.length; c++) {
      const a = addr(r, c), el = td(a), s = show(a);
      const mg = spans[a];
      el.style.display = covered.has(a) ? 'none' : '';
      el.colSpan = mg ? mg.c2 - mg.c1 + 1 : 1;
      el.rowSpan = mg ? mg.r2 - mg.r1 + 1 : 1;
      el.style.width = el.style.maxWidth = !mg && colW[c] ? colW[c] + 'em' : '';
      const isNum = typeof s.v === 'number';
      const hash = isNum && !s.err && !mg && s.text && needsHash(el, s.text, c);
      el.textContent = hash ? '#####' : s.text;
      if (hash) hashes++;
      el.dataset.hash = hash ? '1' : '';
      const F = fmt[a] || {};
      el.classList.toggle('num', (isNum || !!s.err) && !F.al);
      el.classList.toggle('ctr', F.al === 'c');
      el.style.textAlign = F.al === 'l' ? 'left' : F.al === 'r' ? 'right' : '';
      el.style.verticalAlign = { t: 'top', m: 'middle', b: 'bottom' }[F.va] || '';
      el.style.fontFamily = F.fn ? `"${F.fn}", sans-serif` : '';
      el.style.fontSize = F.fs ? (F.fs / 11) + 'em' : '';
      el.style.fontStyle = F.i ? 'italic' : '';
      el.style.textDecoration = F.u ? 'underline' : '';
      const E = edges(r, c);
      el.style.borderTop = E.t; el.style.borderBottom = E.b; el.style.borderLeft = E.l; el.style.borderRight = E.r;
      el.classList.toggle('wrap', !!fmt[a]?.wrap);
      el.classList.toggle('err', !!s.err);
      el.classList.toggle('b', !!fmt[a]?.b);
      el.classList.toggle('xl-open', !!prot && !!fmt[a]?.open);
      const col = condColor(a, r, c, s.v);
      el.dataset.cond = col || '';
      // Dolgu ve yazı rengi; koşullu biçim varsa o geçerlidir (Excel'de de öyle)
      el.classList.toggle('xl-bg', !!F.bg && !col);
      if (F.bg && !col) el.style.setProperty('--xl-bg', F.bg); else el.style.removeProperty('--xl-bg');
      el.style.color = F.fc && !col && !s.err ? F.fc : '';
    }
    wrap.classList.toggle('frozen', frozen);
    wrap.style.setProperty('--xl-th', body.querySelector('thead').offsetHeight + 'px');
    for (const [k, on] of [['orient', pageSet.orient === 'yatay'], ['fit', pageSet.fit], ['grid', pageSet.grid], ['freeze', frozen], ['protect', !!prot]]) $(`[data-act="${k}"]`)?.classList.toggle('on', on);
    $('.xl-protbtn').textContent = prot ? '🔓 Sayfa Korumasını Kaldır' : '🔒 Sayfayı Koru';
    wrap.classList.toggle('prot', !!prot);
    // Alt toplam varsa anahat düğmeleri (1 2 3) görünür; alt toplam satırlarının numarası işaretlenir
    $('.xl-ol').hidden = !subt;
    if (subt) {
      $('.xl-ol').querySelectorAll('[data-ol]').forEach((b) => b.classList.toggle('on', +b.dataset.ol === subt.level));
      $('.xl-olnote').textContent = ['Yalnızca genel toplam görünüyor', 'Yalnızca alt toplamlar ve genel toplam görünüyor', 'Bütün satırlar görünüyor'][subt.level - 1];
    }
    body.querySelectorAll('tbody th').forEach((th, r) => th.classList.toggle('xl-olrow', !!subt && (subt.rows.includes(r) || r === subt.grand)));
    renderFilter();
    renderSheets();
    if (chart) drawChart(); else $('.xl-chart').hidden=true;
    paintSel();
    setTitle(`${dirty ? '*' : ''}${fileName || 'Kitap1'} - ${appTitle}`);
    record();
  }
  // Hücreyi görünür alana getir: yapışkan sütun başlığı ve satır numarası sütunu da hesaba katılır.
  // scrollIntoView yapışkan başlığı bilmez; hücre başlığın altında kalır ve tıklama başlığa giderdi.
  function scrollCell(el) {
    const wr = wrap.getBoundingClientRect();
    const thH = body.querySelector('thead').offsetHeight;
    const thW = body.querySelector('tbody th').offsetWidth;
    const r = el.getBoundingClientRect();
    let dy = 0, dx = 0;
    if (r.top < wr.top + thH) dy = r.top - wr.top - thH;
    else if (r.bottom > wr.bottom) dy = r.bottom - wr.bottom;
    if (r.left < wr.left + thW) dx = r.left - wr.left - thW;
    else if (r.right > wr.right) dx = r.right - wr.right;
    if (dy) wrap.scrollTop += dy;
    if (dx) wrap.scrollLeft += dx;
  }
  function paintSel(scroll = true) {
    const s = sel();
    body.querySelectorAll('td.sel, td.act, th.hl').forEach((x) => x.classList.remove('sel', 'act', 'hl'));
    for (let r = s.r1; r <= s.r2; r++) for (let c = s.c1; c <= s.c2; c++) td(addr(r, c)).classList.add('sel');
    td(addr(act.r, act.c)).classList.add('act');
    body.querySelectorAll('thead th')[act.c + 1].classList.add('hl');
    body.querySelectorAll('tbody th')[act.r].classList.add('hl');
    $('.xl-name').value = addr(act.r, act.c);
    const es = show(addr(act.r, act.c));
    const en = $('.xl-errnote');
    // Hata notu sabit yükseklikte bir yuvada durur: not açılıp kapanırken tablo aşağı/yukarı kaymaz.
    // Eskiden not bir satırdan yüksek olduğu için kayma, tıklanan hücrenin bir üst/alt satırını seçtiriyordu.
    const enOn = !!es.err && !editing;
    en.classList.toggle('on', enOn);
    if (enOn) {
      const en1 = es.text === '#AD?' && Object.keys(EN_NAMES).find((k) => new RegExp(`(^|[^A-ZÇĞİÖŞÜ_.])${k}\\s*\\(`, 'i').test(cells[addr(act.r, act.c)] || ''));
      en.innerHTML = `⚠ <b>${esc(es.text)}</b> ${en1 ? `<b>${en1}</b> İngilizce Excel'in adıdır ya da Türkçe Excel'de yoktur. Türkçesi: <b>${EN_NAMES[en1]}</b>.` : ERRS[es.text] || 'Formülde bir hata var.'}`;
    } else en.textContent = '';
    const F = fmt[addr(act.r, act.c)] || {};
    $('.xl-font').value = F.fn || 'Calibri';
    $('.xl-fsize').value = String(F.fs || 11);
    for (const [k, on] of [['bold', F.b], ['italic', F.i], ['under', F.u], ['al-l', F.al === 'l'], ['al-c', F.al === 'c'], ['al-r', F.al === 'r'], ['va-t', F.va === 't'], ['va-m', F.va === 'm'], ['va-b', F.va === 'b']]) $(`[data-act="${k}"]`).classList.toggle('on', !!on);
    if (!editing) fbar.value = cells[addr(act.r, act.c)] || '';
    // Seçili sayılar için durum çubuğunda toplam ve ortalama (Excel'deki gibi)
    const nums = [];
    for (let r = s.r1; r <= s.r2; r++) for (let c = s.c1; c <= s.c2; c++) { const v = show(addr(r, c)).v; if (typeof v === 'number') nums.push(v); }
    $('.xl-stat').textContent = (nums.length > 1 ? `Ortalama: ${fmtNum(nums.reduce((a, b) => a + b, 0) / nums.length)}   Sayı: ${nums.length}   Toplam: ${fmtNum(nums.reduce((a, b) => a + b, 0))}` : 'Hazır') + ($('.xl-stat').dataset.filter ? '   ·   ' + $('.xl-stat').dataset.filter : '');
    body.querySelectorAll('td.clip').forEach((x) => x.classList.remove('clip'));
    if (clip) for (let r = clip.r1; r <= clip.r2; r++) for (let c = clip.c1; c <= clip.c2; c++) td(addr(r, c)).classList.add('clip');
    // Doldurma tutamacı: seçimin sağ alt köşesindeki küçük kare
    const br = td(addr(s.r2, s.c2)), fh = $('.xl-fh');
    fh.hidden = !!editing || br.closest('tr').hidden;
    fh.style.left = (br.offsetLeft + br.offsetWidth - 5) + 'px';
    fh.style.top = (br.offsetTop + br.offsetHeight - 5) + 'px';
    if (scroll) scrollCell(td(addr(act.r, act.c)));
    validBtn();
  }

  let tabStart = null; // Tab ile hücre hücre yazılan satırın ilk hücresi: Enter'a basınca imleç oraya (bir alt satıra) döner
  function select(r, c, extend = false) {
    tabStart = null;
    act = { r: Math.max(0, Math.min(ROWS - 1, r)), c: Math.max(0, Math.min(COLS.length - 1, c)) };
    if (!extend) anchor = { ...act };
    paintSel();
    emit('xl-select', { addr: addr(act.r, act.c), range: selAddr() });
  }

  function setCell(a, raw) {
    if (locked(a)) { lockedWarn(a); return; }
    raw = raw.trim();
    if (raw) cells[a] = raw; else delete cells[a];
    if (/%/.test(raw) && !raw.startsWith('=') && parseNumber(raw) !== null) { (fmt[a] ||= {}).f = 'pct'; const k = (raw.split(',')[1] || '').replace(/\D/g, '').length; if (k) fmt[a].dp = k; else delete fmt[a].dp; }
    dirty = true;
    render();
    const s = show(a);
    emit('xl-edit', { addr: a, raw, value: s.v, text: s.text, error: s.err ? s.text : null });

  }

  // ---- Düzenleme ----
  function startEdit(initial = null, enterMode = true) {
    if (editing) return;
    const a = addr(act.r, act.c), el = td(a);
    if (locked(a)) { lockedWarn(a); return; }
    const inp = document.createElement('input');
    inp.className = 'xl-in';
    inp.spellcheck = false;
    inp.value = initial ?? (cells[a] || '');
    el.textContent = '';
    el.append(inp);
    editing = { input: inp, enterMode, a };
    inp.focus();
    inp.setSelectionRange(inp.value.length, inp.value.length);
    inp.addEventListener('input', () => { fbar.value = inp.value; if (editing) { editing.ref = null; editing.auto = false; } markRefs(); });
    markRefs();
  }
  // ---- Formül yazarken fareyle başvuru eklemek ve F4 ile $ koymak (gerçek Excel gibi) ----
  const field = () => (editing && document.activeElement === fbar ? fbar : editing?.input);
  // İmleçten önce = ( ; işleç ya da iki nokta varsa tıklanan hücre formüle eklenir; yoksa tıklama formülü onaylar
  function canPoint() {
    const f = field();
    if (!f || !f.value.startsWith('=')) return false;
    if (editing.ref && f.selectionStart >= editing.ref.s && f.selectionEnd <= editing.ref.e) return true;
    editing.ref = null;
    return /[=(;,+\-*/^&<>:]$/.test(f.value.slice(0, f.selectionStart).replace(/\s+$/, ''));
  }
  function pointRef(r1, c1, r2, c2) {
    const f = field(), v = f.value;
    const txt = r1 === r2 && c1 === c2 ? addr(r1, c1) : `${addr(Math.min(r1, r2), Math.min(c1, c2))}:${addr(Math.max(r1, r2), Math.max(c1, c2))}`;
    const { s: s0, e: e0 } = editing.ref || { s: f.selectionStart, e: f.selectionEnd };
    editing.input.value = fbar.value = v.slice(0, s0) + txt + v.slice(e0);
    editing.ref = { s: s0, e: s0 + txt.length };
    f.setSelectionRange(editing.ref.e, editing.ref.e);
    markRefs();
    return txt;
  }
  // F4: imlecin olduğu (ya da hemen önündeki) başvuruyu sırayla değiştirir: B7 → $B$7 → B$7 → $B7 → B7
  function toggleAbs() {
    const f = field();
    if (!f || !f.value.startsWith('=')) return;
    const v = f.value, pos = f.selectionEnd;
    const re = /(?<![A-Za-zÇĞİÖŞÜçğıöşü_$])(\$?)([A-Pa-p])(\$?)(\d{1,2})(?::(\$?)([A-Pa-p])(\$?)(\d{1,2}))?(?![\d(A-Za-zÇĞİÖŞÜçğıöşü_])/g;
    let m, hit = null;
    while ((m = re.exec(v))) if (m.index <= pos && pos <= m.index + m[0].length) hit = m;
    if (!hit) return;
    const st = hit[1] && hit[3] ? 1 : hit[3] ? 2 : hit[1] ? 3 : 0;
    const [dc, dr] = [['', ''], ['$', '$'], ['', '$'], ['$', '']][(st + 1) % 4];
    const one = (c, r) => `${dc}${c.toUpperCase()}${dr}${r}`;
    const txt = one(hit[2], hit[4]) + (hit[6] ? ':' + one(hit[6], hit[8]) : '');
    const s0 = hit.index;
    editing.input.value = fbar.value = v.slice(0, s0) + txt + v.slice(s0 + hit[0].length);
    if (editing.ref && editing.ref.s === s0) editing.ref.e = s0 + txt.length;
    f.setSelectionRange(s0 + txt.length, s0 + txt.length);
    markRefs();
    emit('xl-f4', { addr: editing.a, ref: txt, formula: editing.input.value });
  }
  // Yazılan formüldeki başvurular kesik çizgiyle çerçevelenir
  function markRefs() {
    body.querySelectorAll('td.xl-ref').forEach((x) => x.classList.remove('xl-ref'));
    const v = editing?.input.value || '';
    if (!v.startsWith('=')) return;
    const re = /(?<![A-Za-zÇĞİÖŞÜçğıöşü_$])\$?([A-Pa-p])\$?(\d{1,2})(?::\$?([A-Pa-p])\$?(\d{1,2}))?(?![\d(A-Za-zÇĞİÖŞÜçğıöşü_])/g;
    for (const m of v.replace(/"[^"]*"/g, (q) => ' '.repeat(q.length)).matchAll(re)) {
      const p = parseAddr(m[1] + m[2]), q = m[3] ? parseAddr(m[3] + m[4]) : p;
      if (!p || !q) continue;
      for (let r = Math.min(p.r, q.r); r <= Math.max(p.r, q.r); r++) for (let c = Math.min(p.c, q.c); c <= Math.max(p.c, q.c); c++) td(addr(r, c)).classList.add('xl-ref');
    }
  }
  function commit(dr = 0, dc = 0) {
    if (!editing) return;
    const { input, a } = editing;
    editing = null;
    input.remove();
    markRefs();
    const p = parseAddr(a), v = p && validAt(p.r, p.c), raw = input.value.trim();
    if (v && raw && !v.list.some((x) => low(x) === low(raw))) {
      render();
      emit('xl-valid-reject', { addr: a, value: raw });
      desk.dialogs.ask({ title: 'Hesap Tablosu', icon: '⛔', text: `<b>Girdiğiniz değer geçersiz.</b><br>Bu hücreye yalnızca şunlar girilebilir: <b>${v.list.map(esc).join(', ')}</b>.`, buttons: [['ok', 'Tamam', true]] });
      wrap.focus({ preventScroll: true });
      return false;
    }
    setCell(a, input.value);
    select(act.r + dr, act.c + dc);
    wrap.focus({ preventScroll: true });
  }
  function cancel() { if (!editing) return; editing.input.remove(); editing = null; markRefs(); render(); wrap.focus({ preventScroll: true }); }

  // ---- Komutlar ----
  function eachSel(fn) { const s = sel(); for (let r = s.r1; r <= s.r2; r++) for (let c = s.c1; c <= s.c2; c++) fn(addr(r, c), r, c); }
  // ---- Kopyala, kes, yapıştır; Ctrl + D ve doldurma tutamacı ----
  function copy(cut = false) {
    const t = sel();
    const data = [], values = [];
    for (let r = t.r1; r <= t.r2; r++) {
      const row = [], shown = [];
      for (let c = t.c1; c <= t.c2; c++) {
        const a = addr(r, c);
        row.push([cells[a], fmt[a]]);
        if (!cut) shown.push(show(a).text);
      }
      data.push(row);
      values.push(shown);
    }
    clip = { ...t, data, cut };
    desk.sheetClip = cut ? null : values;
    paintSel();
    emit('xl-copy', { range: selAddr(), cut });
  }
  function put(r, c, src, sr, sc, move) {
    const a = addr(r, c), [raw, f] = src;
    const v = raw && !move ? shiftFormula(raw, r - sr, c - sc) : raw;
    if (v) cells[a] = v; else delete cells[a];
    if (f) fmt[a] = structuredClone(f); else delete fmt[a];
  }
  function paste() {
    if (!clip) { desk.toast('Pano boş', 'Önce hücreleri seçip Ctrl + C ile kopyalayın.', '📋'); return; }
    const t = sel(), h = clip.r2 - clip.r1 + 1, w = clip.c2 - clip.c1 + 1;
    // Tek hücre kopyalanıp birden fazla hücre seçildiyse hepsine yapıştırılır (formül her satıra uyarlanır)
    const tr2 = h === 1 && w === 1 ? t.r2 : t.r1 + h - 1, tc2 = h === 1 && w === 1 ? t.c2 : t.c1 + w - 1;
    if (tr2 >= ROWS || tc2 >= COLS.length) { desk.toast('Yapıştırılamadı', 'Yapıştırılacak alan sayfanın dışına taşıyor.', '⚠'); return; }
    const moved = clip.cut;
    if (moved) for (let r = clip.r1; r <= clip.r2; r++) for (let c = clip.c1; c <= clip.c2; c++) { delete cells[addr(r, c)]; delete fmt[addr(r, c)]; }
    for (let r = t.r1; r <= tr2; r++) for (let c = t.c1; c <= tc2; c++) {
      const i = (r - t.r1) % h, j = (c - t.c1) % w;
      put(r, c, clip.data[i][j], clip.r1 + i, clip.c1 + j, moved);
    }
    anchor = { r: t.r1, c: t.c1 }; act = { r: tr2, c: tc2 };
    const from = clip.r1 === clip.r2 && clip.c1 === clip.c2 ? addr(clip.r1, clip.c1) : `${addr(clip.r1, clip.c1)}:${addr(clip.r2, clip.c2)}`;
    if (moved) clip = null;
    dirty = true;
    render();
    emit('xl-paste', { from, to: selAddr(), cut: moved });
  }
  // Seçimi (s) hedefe (to) kadar doldurur: formüller kaydırılır, iki ya da daha çok sayı varsa seri devam eder (1, 2 → 3, 4…)
  const LISTS = [['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'], ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'], ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'], ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']];
  // Seçili hücreler ay ya da gün adıysa listenin devamını verir (Ocak → Şubat → Mart…)
  function textSeries(vals) {
    const low = (x) => String(x || '').toLocaleLowerCase('tr');
    for (const L of LISTS) {
      const idx = vals.map((v) => L.findIndex((x) => low(x) === low(v)));
      if (idx.some((i) => i < 0)) continue;
      if (idx.length > 1 && !idx.every((i, k) => k === 0 || i === (idx[k - 1] + 1) % L.length)) continue;
      return (k) => { const name = L[(idx.at(-1) + k) % L.length]; return /^[A-ZÇĞİÖŞÜ]/.test(vals[0]) ? name : low(name); };
    }
    return null;
  }
  function fillTo(s, to, dir) {
    const series = (vals) => {
      const n = vals.map((x) => (x && !x.startsWith('=') ? parseNumber(x) : null));
      if (n.length < 2 || n.some((x) => x === null)) return null;
      const d = n[1] - n[0];
      return n.every((x, k) => k === 0 || Math.abs(x - n[k - 1] - d) < 1e-9) ? { last: n.at(-1), d } : null;
    };
    if (dir === 'down') {
      for (let c = s.c1; c <= s.c2; c++) {
        const src = []; for (let r = s.r1; r <= s.r2; r++) src.push([cells[addr(r, c)], fmt[addr(r, c)], r]);
        const ser = series(src.map((x) => x[0]));
        const txt = !ser && textSeries(src.map((x) => x[0]));
        for (let r = s.r2 + 1; r <= to; r++) {
          const k = (r - s.r2 - 1) % src.length;
          if (txt) { cells[addr(r, c)] = txt(r - s.r2); if (src[k][1]) fmt[addr(r, c)] = structuredClone(src[k][1]); }
          else if (ser) { cells[addr(r, c)] = fmtSeries(ser.last + ser.d * (r - s.r2)); if (src[k][1]) fmt[addr(r, c)] = structuredClone(src[k][1]); }
          else put(r, c, src[k], src[k][2], c, false);
        }
      }
      anchor = { r: s.r1, c: s.c1 }; act = { r: to, c: s.c2 };
    } else {
      for (let r = s.r1; r <= s.r2; r++) {
        const src = []; for (let c = s.c1; c <= s.c2; c++) src.push([cells[addr(r, c)], fmt[addr(r, c)], c]);
        const ser = series(src.map((x) => x[0]));
        const txt = !ser && textSeries(src.map((x) => x[0]));
        for (let c = s.c2 + 1; c <= to; c++) {
          const k = (c - s.c2 - 1) % src.length;
          if (txt) cells[addr(r, c)] = txt(c - s.c2);
          else if (ser) cells[addr(r, c)] = fmtSeries(ser.last + ser.d * (c - s.c2));
          else put(r, c, src[k], r, src[k][2], false);
        }
      }
      anchor = { r: s.r1, c: s.c1 }; act = { r: s.r2, c: to };
    }
    dirty = true;
    render();
    emit('xl-fill', { from: s.r1 === s.r2 && s.c1 === s.c2 ? addr(s.r1, s.c1) : `${addr(s.r1, s.c1)}:${addr(s.r2, s.c2)}`, to: selAddr(), dir });
  }
  const fmtSeries = (n) => String(Math.round(n * 1e9) / 1e9).replace('.', ',');
  function fillDown() {
    const t = sel();
    if (t.r1 === t.r2) { desk.toast('Aşağı doldur', 'Önce kopyalanacak hücreyi ve altındaki boş hücreleri birlikte seçin.', 'ℹ'); return; }
    fillTo({ ...t, r2: t.r1 }, t.r2, 'down');
  }

  // ---- Koşullu biçim ve filtre pencereleri ----
  const pop = $('.xl-pop');
  // Açılır kutu, verilen öğenin hemen altında açılır
  function openPop(html, under) {
    pop.innerHTML = html;
    pop.hidden = false;
    const b = body.getBoundingClientRect(), r = under.getBoundingClientRect();
    pop.style.left = Math.max(4, Math.min(r.left - b.left, body.clientWidth - pop.offsetWidth - 8)) + 'px';
    pop.style.top = Math.min(r.bottom - b.top + 3, body.clientHeight - pop.offsetHeight - 6) + 'px';
  }
  function condDialog() {
    const t = sel();
    if (t.r1 === t.r2 && t.c1 === t.c2) { desk.toast('Koşullu Biçim', 'Önce renklendirilecek hücreleri fareyle sürükleyerek seçin.', '🎨'); return; }
    const b = $('[data-act="cond"]');
    openPop(`<b>🎨 Koşullu Biçim</b><p>Seçili hücrelerden (${selAddr()}) değeri</p>
      <div class="xl-row"><select class="xl-cop"><option value=">">büyük olanları</option><option value="<">küçük olanları</option><option value=">=">en az şu kadar olanları</option><option value="=">eşit olanları</option></select>
      <input class="xl-cval" placeholder="50 ya da Kaldı" size="9"></div>
      <div class="xl-row">renk: <select class="xl-ccol">${Object.entries(COND).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></div>
      <div class="xl-row"><button type="button" class="xl-cok primary">Uygula</button><button type="button" class="xl-cclr">Kuralları temizle</button><button type="button" class="xl-px">İptal</button></div>`, b);
    pop.querySelector('.xl-cval').focus();
  }
  function validDialog() {
    const t = sel();
    const b = $('[data-act="valid"]');
    const cur = validAt(t.r1, t.c1);
    openPop(`<b>✔ Veri Doğrulama: Açılır Liste</b><p>Seçili hücrelere (${selAddr()}) yalnızca şu seçenekler girilsin.</p><div>İzin verilen: <b>Liste</b></div>
      <div class="xl-row">Kaynak: <input class="xl-vlist" placeholder="Ödendi;Ödenmedi;Kısmen" size="24" value="${esc(cur ? cur.list.join(';') : '')}"></div>
      <p class="xl-vnote">Seçenekleri noktalı virgülle (;) ayırın. Bazı bilgisayarlarda virgül (,) kullanılır; bu ekran ikisini de kabul eder.</p>
      <div class="xl-row"><button type="button" class="xl-vok primary">Uygula</button><button type="button" class="xl-vclr">Kaldır</button><button type="button" class="xl-px">İptal</button></div>`, b);
    pop.querySelector('.xl-vlist').focus();
  }
  // Etkin hücre açılır listeliyse sağında ▾ düğmesi görünür; düğme seçenekleri sıralar
  function validBtn() {
    body.querySelectorAll('.xl-vb').forEach((x) => x.remove());
    if (editing) return;
    const v = validAt(act.r, act.c);
    if (!v) return;
    const b = document.createElement('span');
    b.className = 'xl-vb';
    b.textContent = '▾';
    b.title = 'Listeden seçin';
    td(addr(act.r, act.c)).append(b);
  }
  // ---- Özet Tablo: etkin hücrenin bulunduğu tabloyu bir sütuna göre gruplayıp başka sütunu toplar; sonuç yeni sayfaya ----
  function tableAround() {
    const used = (r) => [...COLS].some((_, c) => cells[addr(r, c)]);
    if (!used(act.r)) return null;
    let hr = act.r; while (hr > 0 && used(hr - 1)) hr--;
    // Sütunlar: etkin hücreden sağa ve sola, başlığı dolu bitişik sütunlar (yandaki hesap hücreleri karışmasın)
    let c1 = act.c, c2 = act.c;
    while (c1 > 0 && cells[addr(hr, c1 - 1)]) c1--;
    while (c2 < COLS.length - 1 && cells[addr(hr, c2 + 1)]) c2++;
    const inRow = (r) => { for (let c = c1; c <= c2; c++) if (cells[addr(r, c)]) return true; return false; };
    const sumRow = (r) => { for (let c = c1; c <= c2; c++) if (/^=.*[A-P]\$?\d+:/i.test(cells[addr(r, c)] || '')) return true; return false; };
    let r2 = hr; while (r2 + 1 < ROWS && inRow(r2 + 1) && !sumRow(r2 + 1)) r2++;
    return r2 > hr ? { hr, r2, c1, c2 } : null;
  }
  function pivotDialog() {
    const t = tableAround();
    if (!t) { desk.toast('Özet Tablo', 'Önce özetlenecek tablonun içinde bir hücreye tıklayın.', '🧮'); return; }
    const head = []; for (let c = t.c1; c <= t.c2; c++) head.push([c, show(addr(t.hr, c)).text]);
    const numeric = head.filter(([c]) => { let n = 0; for (let r = t.hr + 1; r <= t.r2; r++) if (typeof show(addr(r, c)).v === 'number') n++; return n > (t.r2 - t.hr) / 2; });
    // Önerilen gruplama sütunu: sayı olmayan ve en çok tekrar eden (ör. Kategori)
    const uniq = (c) => new Set(Array.from({ length: t.r2 - t.hr }, (_, k) => show(addr(t.hr + 1 + k, c)).text)).size;
    const guess = head.filter(([c]) => !numeric.some(([n]) => n === c)).sort((a, b) => uniq(a[0]) - uniq(b[0]))[0]?.[0];
    openPop(`<b>${emojiIcon('🧮')} Özet Tablo Oluştur</b><p>Tablo: <b>${addr(t.hr, t.c1)}:${addr(t.r2, t.c2)}</b> (${t.r2 - t.hr} satır)</p>
      <div class="xl-row">Satırlar (gruplanacak): <select class="xl-prow">${head.map(([c, h]) => `<option value="${c}" ${c === guess ? 'selected' : ''}>${esc(h)}</option>`).join('')}</select></div>
      <div class="xl-row">Değerler: <select class="xl-pfn"><option value="sum">Toplam</option><option value="count">Sayı (kaç tane)</option><option value="avg">Ortalama</option></select> <select class="xl-pval">${(numeric.length ? numeric : head).map(([c, h]) => `<option value="${c}">${esc(h)}</option>`).join('')}</select></div>
      <p class="xl-vnote">Sonuç yeni bir çalışma sayfasına yazılır.</p>
      <div class="xl-row"><button type="button" class="xl-pok primary" data-t="${t.hr},${t.r2}">Oluştur</button><button type="button" class="xl-px">İptal</button></div>`, $('[data-act="pivot"]'));
  }
  function makePivot(hr, r2, rc, vc, fn) {
    const groups = new Map();
    for (let r = hr + 1; r <= r2; r++) {
      const k = show(addr(r, rc)).text || '(Boş)', v = show(addr(r, vc)).v;
      const g = groups.get(k) || { sum: 0, n: 0 };
      g.n++; if (typeof v === 'number') g.sum += v;
      groups.set(k, g);
    }
    const rowName = show(addr(hr, rc)).text, valName = show(addr(hr, vc)).text;
    const label = { sum: 'Toplam', count: 'Sayı', avg: 'Ortalama' }[fn];
    const val = (g) => (fn === 'sum' ? g.sum : fn === 'count' ? g.n : g.sum / g.n);
    const keys = [...groups.keys()].sort((a, b) => a.localeCompare(b, 'tr'));
    const out = { A1: rowName, B1: `${label} ${valName}` };
    const f = { A1: { b: true }, B1: { b: true } };
    const money = fn !== 'count' && /tutar|fiyat|₺|tl|ücret|para/i.test(valName + (fmt[addr(hr + 1, vc)]?.f || ''));
    keys.forEach((k, i) => { out['A' + (i + 2)] = k; out['B' + (i + 2)] = String(+val(groups.get(k)).toFixed(2)).replace('.', ','); if (money) f['B' + (i + 2)] = { f: 'tl' }; });
    const all = [...groups.values()].reduce((a, g) => ({ sum: a.sum + g.sum, n: a.n + g.n }), { sum: 0, n: 0 });
    const last = keys.length + 2;
    out['A' + last] = 'Genel Toplam'; out['B' + last] = String(+val(all).toFixed(2)).replace('.', ',');
    f['A' + last] = { b: true }; f['B' + last] = { b: true, ...(money ? { f: 'tl' } : {}) };
    stash();
    sheets.push({ name: uniqueName('Özet Tablo'), color: '', data: { cells: out, fmt: f, colW: { 0: 14, 1: 14 } } });
    dirty = true;
    useSheet(sheets.length - 1, true);
    emit('xl-pivot', { rowField: rowName, valueField: valName, fn, groups: keys.map((k) => [k, val(groups.get(k))]) });
  }
  // ---- Alt Toplam (Excel'de Veri → Anahat → Alt Toplam): sıralı listede grup her değiştiğinde “… Toplam” satırı, en sonda Genel Toplam ----
  const SUBNAME = { 9: ['Topla', 'Toplam'], 3: ['Say', 'Say'], 1: ['Ortalama', 'Ortalama'], 4: ['Maks', 'Maks'], 5: ['Min', 'Min'] };
  // Etkin hücrenin (alt toplam varsa onun) bulunduğu listede ALTTOPLAM formülü olan satırlar
  function subRowsAround() {
    const used = (r) => [...COLS].some((_, c) => cells[addr(r, c)]);
    const r0 = subt ? subt.hr : act.r;
    if (!used(r0)) return { hr: r0, rows: [] };
    let hr = r0; while (hr > 0 && used(hr - 1)) hr--;
    const rows = [];
    for (let r = hr + 1; r < ROWS && used(r); r++) if ([...COLS].some((_, c) => isSubCell(addr(r, c)))) rows.push(r);
    return { hr, rows };
  }
  function subtotalDialog() {
    const ex = subRowsAround(), existing = ex.rows.length > 0;
    let t = tableAround();
    // Alt toplam satırı listenin ilk satırındaysa (özet üstte) tableAround listeyi bulamaz: başlık satırından sütunları al
    if (!t && existing) {
      let c1 = act.c, c2 = act.c;
      while (c1 > 0 && cells[addr(ex.hr, c1 - 1)]) c1--;
      while (c2 < COLS.length - 1 && cells[addr(ex.hr, c2 + 1)]) c2++;
      t = { hr: ex.hr, r2: ex.hr + 1, c1, c2 };
    }
    if (!t) { desk.toast('Alt Toplam', 'Önce listenin içinde bir hücreye tıklayın.', '🔢'); return; }
    const head = []; for (let c = t.c1; c <= t.c2; c++) head.push([c, show(addr(t.hr, c)).text]);
    // Excel gibi: gruplama ilk sütun, alt toplam son sayı sütunu önerilir
    const numeric = head.filter(([c]) => typeof show(addr(t.hr + 1, c)).v === 'number' && !isDate(addr(t.hr + 1, c)));
    const lastNum = numeric.at(-1)?.[0] ?? t.c2;
    openPop(`<b>🔢 Alt Toplam</b>
      <div class="xl-row">Her değişiklikte: <select class="xl-sby">${head.map(([c, h]) => `<option value="${c}">${esc(h)}</option>`).join('')}</select></div>
      <div class="xl-row">Kullanılacak işlev: <select class="xl-sfn">${[9, 3, 1, 4, 5].map((k) => `<option value="${k}">${SUBNAME[k][0]}</option>`).join('')}</select></div>
      <div>Alt toplam ekle:</div><div class="xl-slist">${head.map(([c, h]) => `<label><input type="checkbox" value="${c}" ${c === lastNum ? 'checked' : ''}> ${esc(h)}</label>`).join('')}</div>
      <label><input type="checkbox" class="xl-srep" checked> Geçerli alt toplamları değiştir</label>
      <label><input type="checkbox" class="xl-sbelow" checked> Verinin altında özet</label>
      <p class="xl-vnote">Liste önce gruplanacak sütuna göre <b>sıralanmış</b> olmalı.</p>
      <div class="xl-row"><button type="button" class="xl-sclr" ${existing ? '' : 'disabled'}>Tümünü Kaldır</button><button type="button" class="xl-sok primary" data-hr="${t.hr}">Tamam</button><button type="button" class="xl-px">İptal</button></div>`, $('[data-act="subtotal"]'));
    emit('xl-subtotal-open', { existing });
  }
  // Satırları yeni yerlerine taşır: hücreler, biçimler, formül başvuruları, koşullu biçim, açılır liste, birleştirme, filtre, grafik
  function relayout(newOf) {
    const nc = {}, nf = {};
    for (const [a, raw] of Object.entries(cells)) { const p = parseAddr(a), n = p && newOf[p.r]; if (n != null && n < ROWS) nc[addr(n, p.c)] = remapRefs(raw, newOf); }
    for (const [a, f] of Object.entries(fmt)) { const p = parseAddr(a), n = p && newOf[p.r]; if (n != null && n < ROWS) nf[addr(n, p.c)] = f; }
    cells = nc; fmt = nf;
    const span = (o) => {
      let a = o.r1; while (a <= o.r2 && newOf[a] == null) a++;
      let b = o.r2; while (b >= o.r1 && newOf[b] == null) b--;
      return a > b ? null : { ...o, r1: Math.min(ROWS - 1, newOf[a]), r2: Math.min(ROWS - 1, newOf[b]) };
    };
    rules = rules.map(span).filter(Boolean);
    valids = valids.map(span).filter(Boolean);
    merges = merges.filter((m) => { for (let r = m.r1; r <= m.r2; r++) if (newOf[r] == null) return false; return true; }).map(span);
    if (filt) { const s = newOf[filt.hr] != null && span({ r1: filt.hr, r2: filt.r2 }); filt = s ? { ...filt, hr: s.r1, r2: s.r2 } : null; }
    if (chart) { chart = span(chart); if (!chart) $('.xl-chart').hidden = true; }
    clip = null;
    const near = (r) => { for (let k = r; k >= 0; k--) if (newOf[k] != null) return Math.min(ROWS - 1, newOf[k]); return 0; };
    act = { r: near(act.r), c: act.c }; anchor = { ...act };
  }
  function removeSubtotals() {
    const { hr, rows } = subRowsAround();
    if (!rows.length) { subt = null; render(); return 0; }
    const del = new Set(rows), newOf = [];
    let off = 0;
    for (let r = 0; r < ROWS; r++) { if (del.has(r)) { newOf[r] = null; off++; } else newOf[r] = r - off; }
    relayout(newOf);
    subt = null;
    act = { r: hr, c: act.c }; anchor = { ...act };
    return rows.length;
  }
  function applySubtotal(hr, by, fn, cols, below, replace, quiet) {
    const note = (m) => { const n = pop.querySelector('.xl-vnote'); if (n) { n.textContent = m; n.classList.add('bad'); } if (!quiet) emit('xl-subtotal-err', { reason: m }); };
    cols = cols.filter((c) => c !== by);
    if (!cols.length) return note('“Alt toplam ekle” listesinden, gruplanan sütundan başka en az bir sütun işaretleyin (ör. Tutar).');
    const old = subRowsAround();
    if (old.rows.length && !replace) return note('Bu benzetimde iç içe alt toplam yapılamaz. “Geçerli alt toplamları değiştir” kutusunu işaretli bırakın.');
    const backup = { cells: { ...cells }, fmt: structuredClone(fmt), rules, valids, merges, filt, chart, subt, act, anchor };
    const restore = () => { ({ cells, fmt, rules, valids, merges, filt, chart, subt, act, anchor } = backup); render(); };
    if (old.rows.length) removeSubtotals();
    act = { r: hr, c: by }; anchor = { ...act };
    const t = tableAround();
    if (!t) { restore(); return note('Liste bulunamadı. Listenin içinde bir hücreye tıklayıp yeniden deneyin.'); }
    // Gruplar: gruplanan sütunda yan yana duran aynı değerler. Liste sıralı değilse aynı kategori birkaç gruba bölünür (Excel'de de böyle).
    const groups = [];
    for (let r = t.hr + 1; r <= t.r2; r++) { const k = show(addr(r, by)).text, g = groups.at(-1); if (g && g.key === k) g.e = r; else groups.push({ key: k, s: r, e: r }); }
    const ins = below ? [...groups.map((g) => ({ before: g.e + 1, g })), { before: t.r2 + 1, grand: true }] : [{ before: t.hr + 1, grand: true }, ...groups.map((g) => ({ before: g.s, g }))];
    const newOf = [];
    let off = 0, k = 0;
    for (let r = 0; r <= ROWS; r++) {
      while (k < ins.length && ins[k].before === r) { ins[k].row = r + off; off++; k++; }
      if (r < ROWS) newOf[r] = r + off;
    }
    let maxUsed = 0;
    for (const a of Object.keys(cells)) { const p = parseAddr(a); if (p) maxUsed = Math.max(maxUsed, p.r); }
    if (Math.max(newOf[maxUsed], ...ins.map((x) => x.row)) >= ROWS) {
      pop.hidden = true;
      restore();
      emit('xl-subtotal-err', { reason: 'rows', need: ins.length });
      desk.dialogs.ask({ title: 'Hesap Tablosu', icon: '⚠', text: `<b>Alt toplam satırları sayfaya sığmıyor.</b><br>${ins.length} satır eklenecekti ama bu çalışma sayfası ${ROWS} satırdır. Listeyi kısaltın ya da daha az grubu olan bir sütunu seçin.`, buttons: [['ok', 'Tamam', true]] });
      return;
    }
    relayout(newOf);
    const lab = SUBNAME[fn][1], first = newOf[t.hr + 1];
    for (const it of ins) {
      const R = it.row;
      cells[addr(R, by)] = it.grand ? `Genel ${lab}` : `${it.g.key} ${lab}`;
      fmt[addr(R, by)] = { b: true };
      const [a, b] = it.grand ? (below ? [first, R - 1] : [R + 1, newOf[t.r2]]) : [newOf[it.g.s], newOf[it.g.e]];
      for (const c of cols) {
        cells[addr(R, c)] = `=ALTTOPLAM(${fn};${COLS[c]}${a + 1}:${COLS[c]}${b + 1})`;
        const f = fn === 3 ? null : fmt[addr(first, c)]?.f;
        fmt[addr(R, c)] = { b: true, ...(f && f !== 'date' ? { f } : {}) };
      }
    }
    const grand = ins.find((x) => x.grand).row;
    subt = { hr: t.hr, by, fn, cols, rows: ins.filter((x) => !x.grand).map((x) => x.row), grand, end: below ? grand : newOf[t.r2], level: 3 };
    act = { r: t.hr, c: by }; anchor = { ...act };
    pop.hidden = true;
    dirty = true;
    render();

    if (!quiet) emit('xl-subtotal', { op: 'add', by: show(addr(t.hr, by)).text, col: COLS[by], fn, fnName: SUBNAME[fn][0], cols: cols.map((c) => COLS[c]), below, replaced: old.rows.length > 0,
      groups: groups.map((g) => g.key), rows: subt.rows.map((r) => r + 1), grand: grand + 1 });
  }
  function filterToggle() {
    if (filt) { filt = null; render(); emit('xl-filter-off'); return; }
    // Etkin hücrenin bulunduğu tablonun başlık satırı: yukarı doğru boş olmayan son satır
    const used = (r) => [...COLS].some((_, c) => cells[addr(r, c)]);
    if (!used(act.r)) { desk.toast('Filtre', 'Önce tablonun içinde bir hücreye tıklayın.', '🔽'); return; }
    let hr = act.r; while (hr > 0 && used(hr - 1)) hr--;
    let r2 = hr; while (r2 + 1 < ROWS && used(r2 + 1) && !totalRow(r2 + 1)) r2++;
    let c2 = COLS.length - 1; while (c2 > 0 && !cells[addr(hr, c2)]) c2--;
    filt = { hr, r2, c2, allow: {} };
    render();
    emit('xl-filter-on', { header: hr + 1 });
  }
  function filterDialog(c) {
    const vals = [...new Set(Array.from({ length: filt.r2 - filt.hr }, (_, k) => show(addr(filt.hr + 1 + k, c)).text))].sort((x, y) => x.localeCompare(y, 'tr'));
    const allow = filt.allow[c];
    const cell = td(addr(filt.hr, c));
    openPop(`<b>🔽 ${esc(show(addr(filt.hr, c)).text)}</b><label class="xl-fall"><input type="checkbox" class="xl-fa" ${allow ? '' : 'checked'}> (Tümünü seç)</label>
      <div class="xl-flist">${vals.map((v) => `<label><input type="checkbox" value="${esc(v)}" ${!allow || allow.has(v) ? 'checked' : ''}> ${esc(v || '(Boş)')}</label>`).join('')}</div>
      <div class="xl-row"><button type="button" class="xl-fok primary" data-col="${c}">Tamam</button><button type="button" class="xl-px">İptal</button></div>`, cell);
  }

  function format(kind) {
    if (kind === 'bold') { let all = true; eachSel((a) => { if (!fmt[a]?.b) all = false; }); eachSel((a) => { (fmt[a] ||= {}).b = !all; }); }
    // 'gen' (Genel): biçim yok; tarih bile seri numarası olarak görünür
    else eachSel((a) => { (fmt[a] ||= {}).f = kind === 'plain' ? 'gen' : kind; });
    dirty = true;
    render();
    emit('xl-format', { kind, range: selAddr() });
  }
  // ---- Giriş sekmesi: yazı tipi, kenarlık, dolgu, hizalama, ondalık ----
  let lastBorder = 'bottom', lastFill = '#ffff00', lastColor = '#ff0000'; // bölünmüş düğmenin sol yarısı son seçileni uygular (Excel gibi)
  const swatches = () => { $('[data-sw="fill"]').style.background = lastFill; $('[data-sw="color"]').style.background = lastColor; };
  // Aç/kapa biçimler (İtalik, hizalama): seçimin hepsinde zaten varsa kaldırılır
  function toggleKey(key, val) {
    let all = true;
    eachSel((a) => { if (fmt[a]?.[key] !== val) all = false; });
    eachSel((a) => { if (all) delete (fmt[a] ||= {})[key]; else (fmt[a] ||= {})[key] = val; });
    return !all;
  }
  function applyBorder(k) {
    const s = sel();
    eachSel((a, r, c) => {
      const b = { ...(fmt[a]?.bd || {}) };
      const edge = { t: r === s.r1, b: r === s.r2, l: c === s.c1, r: c === s.c2 };
      if (k === 'none') for (const x of 'tblr') delete b[x];
      else if (k === 'all') for (const x of 'tblr') b[x] = 1;
      else if (k === 'outside' || k === 'thick') { for (const x of 'tblr') if (edge[x]) b[x] = k === 'thick' ? 2 : 1; }
      else { const x = { top: 't', bottom: 'b', left: 'l', right: 'r' }[k]; if (edge[x]) b[x] = 1; }
      if (Object.keys(b).length) (fmt[a] ||= {}).bd = b; else if (fmt[a]) delete fmt[a].bd;
    });
    // Kenarlık Yok: seçimin dış çizgisi komşu hücrede çizilmişse o da kalkar
    if (k === 'none') {
      const clr = (r, c, x) => { const f = r >= 0 && r < ROWS && c >= 0 && c < COLS.length && fmt[addr(r, c)]; if (f?.bd) { delete f.bd[x]; if (!Object.keys(f.bd).length) delete f.bd; } };
      for (let c = s.c1; c <= s.c2; c++) { clr(s.r1 - 1, c, 'b'); clr(s.r2 + 1, c, 't'); }
      for (let r = s.r1; r <= s.r2; r++) { clr(r, s.c1 - 1, 'r'); clr(r, s.c2 + 1, 'l'); }
    }
  }
  function style(kind, value) {
    if (kind === 'italic') value = toggleKey('i', true);
    else if (kind === 'under') value = toggleKey('u', true);
    else if (/^al-/.test(kind)) value = toggleKey('al', kind.slice(3)) && kind.slice(3);
    else if (/^va-/.test(kind)) value = toggleKey('va', kind.slice(3)) && kind.slice(3);
    else if (kind === 'font') eachSel((a) => { (fmt[a] ||= {}).fn = value; if (value === 'Calibri') delete fmt[a].fn; });
    else if (kind === 'size') eachSel((a) => { (fmt[a] ||= {}).fs = +value; if (+value === 11) delete fmt[a].fs; });
    else if (kind === 'fill') { if (value) lastFill = value; eachSel((a) => { (fmt[a] ||= {}).bg = value; if (!value) delete fmt[a].bg; }); }
    else if (kind === 'color') { if (value) lastColor = value; eachSel((a) => { (fmt[a] ||= {}).fc = value; if (!value) delete fmt[a].fc; }); }
    else if (kind === 'border') { lastBorder = value; applyBorder(value); }
    else if (kind === 'dec-up' || kind === 'dec-down') {
      // Excel gibi: etkin hücrede görünen basamak sayısına göre bütün seçim bir basamak artar / azalır
      const v = show(addr(act.r, act.c)).v, a0 = addr(act.r, act.c);
      if (typeof v !== 'number') { desk.toast(kind === 'dec-up' ? 'Ondalık Artır' : 'Ondalık Azalt', 'Önce sayı olan bir hücreyi seçin.', 'ℹ'); return; }
      value = Math.max(0, Math.min(10, shownDp(v, fmt[a0]?.f ?? (isDate(a0) ? 'date' : undefined), fmt[a0]?.dp) + (kind === 'dec-up' ? 1 : -1)));
      eachSel((a) => { (fmt[a] ||= {}).dp = value; });
    }
    swatches();
    dirty = true;
    render();
    emit('xl-style', { kind, value, range: selAddr() });
  }
  function menuPop(kind) {
    const b = $(`[data-act="${kind}"]`);
    if (kind === 'border-menu') openPop(`<b>Kenarlıklar</b><div class="xl-vl">${BORDERS.map(([k, n]) => `<button type="button" data-bd="${k}">${n}</button>`).join('')}</div>`, b);
    else if (kind === 'fill-menu') openPop(`<b>Dolgu Rengi</b><div class="xl-pal">${COLORS.map(([n, h]) => `<button type="button" data-fill="${h}" title="${n}" aria-label="${n}" style="background:${h}"></button>`).join('')}</div><div class="xl-vl"><button type="button" data-fill="">Dolgu Yok</button></div>`, b);
    else if (kind === 'color-menu') openPop(`<b>Yazı Tipi Rengi</b><div class="xl-pal">${COLORS.map(([n, h]) => `<button type="button" data-fc="${h}" title="${n}" aria-label="${n}" style="background:${h}"></button>`).join('')}</div><div class="xl-vl"><button type="button" data-fc="">Otomatik (siyah)</button></div>`, b);
    else if (kind === 'freeze') openPop(`<b>Bölmeleri Dondur</b><div class="xl-vl">${frozen ? '<button type="button" data-fz="off">Bölmeleri Çöz</button>' : ''}<button type="button" data-fz="top">Üst Satırı Dondur</button></div><p class="xl-vnote">Gerçek Excel'de: Görünüm sekmesi → Bölmeleri Dondur</p>`, b);
    emit('xl-menu', { menu: kind });
  }
  // Birleştir ve Ortala: seçili dikdörtgen tek hücre olur, yazı ortalanır (tekrar basılırsa birleştirme kalkar)
  function mergeCells() {
    const t = sel();
    const hit = merges.findIndex((m) => m.r1 === t.r1 && m.c1 === t.c1 && m.r2 === t.r2 && m.c2 === t.c2);
    if (hit >= 0) { merges.splice(hit, 1); delete (fmt[addr(t.r1, t.c1)] ||= {}).al; dirty = true; render(); emit('xl-merge', { on: false, range: selAddr() }); return; }
    if (t.r1 === t.r2 && t.c1 === t.c2) { desk.toast('Birleştir ve Ortala', 'Önce birleştirmek istediğiniz yan yana hücreleri fareyle sürükleyerek seçin.', '⊞'); return; }
    merges = merges.filter((m) => m.r2 < t.r1 || m.r1 > t.r2 || m.c2 < t.c1 || m.c1 > t.c2);
    // Excel gibi yalnızca sol üstteki hücrenin değeri kalır
    for (let r = t.r1; r <= t.r2; r++) for (let c = t.c1; c <= t.c2; c++) if (r !== t.r1 || c !== t.c1) { delete cells[addr(r, c)]; delete fmt[addr(r, c)]; }
    merges.push({ ...t });
    (fmt[addr(t.r1, t.c1)] ||= {}).al = 'c';
    anchor = { r: t.r1, c: t.c1 }; act = { r: t.r1, c: t.c1 };
    dirty = true;
    render();
    emit('xl-merge', { on: true, range: `${addr(t.r1, t.c1)}:${addr(t.r2, t.c2)}`, cols: t.c2 - t.c1 + 1 });
  }
  function wrapText() {
    let all = true;
    eachSel((a) => { if (!fmt[a]?.wrap) all = false; });
    eachSel((a) => { (fmt[a] ||= {}).wrap = !all; });
    dirty = true;
    render();
    emit('xl-wrap', { on: !all, range: selAddr() });
  }
  // Sütun genişliği: başlık çizgisini sürükleyin ya da çift tıklayıp içeriğe sığdırın
  const fitWidth = (c) => {
    let w = 0;
    for (let r = 0; r < ROWS; r++) { const el = td(addr(r, c)); meas.font = getComputedStyle(el).font; w = Math.max(w, meas.measureText(show(addr(r, c)).text).width); }
    return Math.max(3, Math.ceil((w + 16) / emOf() * 10) / 10);
  };
  let rz = null;
  wrap.addEventListener('mousedown', (e) => {
    const h = e.target.closest('.xl-rz');
    if (!h) return;
    e.preventDefault(); e.stopPropagation();
    rz = { c: +h.dataset.col, x0: e.clientX, w0: colPx(+h.dataset.col) };
  }, true);
  addEventListener('mousemove', (e) => {
    if (!rz) return;
    colW[rz.c] = Math.max(2.5, Math.min(40, Math.round((rz.w0 + e.clientX - rz.x0) / emOf() * 10) / 10));
    render();
  });
  addEventListener('mouseup', () => { if (!rz) return; const c = rz.c; rz = null; dirty = true; render(); emit('xl-colw', { col: COLS[c], width: colW[c], auto: false }); });
  wrap.addEventListener('dblclick', (e) => {
    const h = e.target.closest('.xl-rz');
    if (!h) return;
    const c = +h.dataset.col;
    colW[c] = fitWidth(c);
    dirty = true;
    render();
    emit('xl-colw', { col: COLS[c], width: colW[c], auto: true });
  }, true);
  function autosum() {
    // Etkin hücrenin üstündeki (yoksa solundaki) sayıları toplar: Excel'deki ∑ düğmesi gibi
    const isNum = (r, c) => r >= 0 && c >= 0 && typeof show(addr(r, c)).v === 'number' && !(cells[addr(r, c)] || '').startsWith('=');
    let f = null;
    let r = act.r - 1;
    while (isNum(r, act.c)) r--;
    if (r < act.r - 1) f = `=TOPLA(${addr(r + 1, act.c)}:${addr(act.r - 1, act.c)})`;
    else {
      let c = act.c - 1;
      while (isNum(act.r, c)) c--;
      if (c < act.c - 1) f = `=TOPLA(${addr(act.r, c + 1)}:${addr(act.r, act.c - 1)})`;
    }
    if (!f) { desk.toast('Otomatik Toplam', 'Toplanacak sayı bulunamadı. Sayıların hemen altındaki boş hücreye tıklayın.', '∑'); return; }
    // Gerçek Excel gibi formül hemen onaylanmaz: hücrede yazılı bekler, önerilen aralık seçilidir.
    // Enter onaylar; o sırada başka hücreler fareyle seçilirse aralık onlarla değişir.
    const a = addr(act.r, act.c);
    startEdit(f, true);
    if (!editing) return;
    const s0 = f.indexOf('(') + 1, e0 = f.indexOf(')');
    editing.auto = true;
    editing.ref = { s: s0, e: e0 };
    editing.input.setSelectionRange(s0, e0);
    fbar.value = f;
    markRefs();
    emit('xl-autosum', { addr: a, formula: f, pending: true });
  }
  function sort(desc) {
    // Sıralama ölçütü sürüklemenin başladığı hücrenin sütunudur. Tek hücre seçildiyse benzetim Toplam satırında durur.
    const s = sel();
    const lastCol = (r) => { let c = COLS.length - 1; while (c >= 0 && !cells[addr(r, c)]) c--; return c; };
    let r1 = s.r1 === s.r2 ? 1 : s.r1, r2 = s.r1 === s.r2 ? r1 : s.r2;
    if (s.r1 === s.r2) {
      const row = (r) => [...COLS].some((_, c) => cells[addr(r, c)]);
      while (r2 + 1 < ROWS && row(r2 + 1) && !totalRow(r2 + 1)) r2++;
    }
    const c2 = s.c1 === s.c2 ? Math.max(...Array.from({ length: r2 - r1 + 1 }, (_, k) => lastCol(r1 + k))) : s.c2;
    const c1 = s.c1 === s.c2 ? 0 : s.c1;
    // Sıralama anahtarı hesaplanmış değerdir (formül sütununa göre de sıralanabilir)
    const rows = Array.from({ length: r2 - r1 + 1 }, (_, k) => ({
      src: r1 + k,
      key: show(addr(r1 + k, anchor.c)).v,
      data: Array.from({ length: c2 - c1 + 1 }, (__, j) => [cells[addr(r1 + k, c1 + j)], fmt[addr(r1 + k, c1 + j)]]),
    }));
    const kv = (x) => (x === '' || x == null ? '' : x);
    rows.sort((a, b) => { const x = kv(a.key), y = kv(b.key); const o = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'tr'); return desc ? -o : o; });
    // Satırla birlikte taşınan formüller yeni satırına göre kaydırılır (=ORTALAMA(B2:C2) → B5:C5 gibi)
    rows.forEach((row, k) => row.data.forEach(([raw, f], j) => { const a = addr(r1 + k, c1 + j); if (raw) cells[a] = shiftFormula(raw, r1 + k - row.src, 0); else delete cells[a]; if (f) fmt[a] = f; else delete fmt[a]; }));
    dirty = true;
    render();
    emit('xl-sort', { desc, col: COLS[anchor.c], single: s.r1 === s.r2, from: addr(r1, c1), to: addr(r2, c2) });
  }
  function drawChart() {
    const s = chart;
    const labels = [], vals = [];
    for (let r = s.r1; r <= s.r2; r++) {
      if(hiddenRow(r)) continue;
      const nums = []; let lab = '';
      for (let c = s.c1; c <= s.c2; c++) { const v = show(addr(r, c)).v; if (typeof v === 'number') nums.push(v); else if (v && !lab) lab = String(v); }
      if (nums.length) { labels.push(lab || String(r + 1)); vals.push(nums[0]); }
    }
    const el = $('.xl-chart');
    if (!vals.length) { el.hidden = true; return false; }
    el.hidden = false;
    if (s.type === 'pie') {
      const sum = vals.reduce((a, b) => a + Math.max(0, b), 0) || 1;
      let ang = -Math.PI / 2;
      const R = 90, cx = 100, cy = 100;
      const arcs = vals.map((v, k) => {
        const a = Math.max(0, v) / sum * Math.PI * 2, x1 = cx + R * Math.cos(ang), y1 = cy + R * Math.sin(ang);
        ang += a;
        const x2 = cx + R * Math.cos(ang), y2 = cy + R * Math.sin(ang);
        const d = a >= Math.PI * 2 - 1e-6 ? `M${cx - R},${cy}a${R},${R} 0 1,0 ${2 * R},0a${R},${R} 0 1,0 ${-2 * R},0` : `M${cx},${cy}L${x1},${y1}A${R},${R} 0 ${a > Math.PI ? 1 : 0},1 ${x2},${y2}Z`;
        return `<path d="${d}" fill="${PIE[k % PIE.length]}" stroke="#fff" stroke-width="1.5"><title>${esc(labels[k])}: ${fmtNum(v)} (%${Math.round(v / sum * 100)})</title></path>`;
      });
      el.innerHTML = `<div class="xl-ch-h"><b>Pasta grafiği</b><button type="button" class="xl-ch-x" title="Grafiği kaldır">✕</button></div>
        <div class="xl-pie"><svg viewBox="0 0 200 200" role="img" aria-label="Pasta grafiği">${arcs.join('')}</svg>
        <ul>${vals.map((v, k) => `<li><i style="background:${PIE[k % PIE.length]}"></i>${esc(labels[k].slice(0, 18))} <b>%${Math.round(Math.max(0, v) / sum * 100)}</b></li>`).join('')}</ul></div>`;
      return true;
    }
    const high = Math.max(...vals,0), low = Math.min(...vals,0);
    const W=360, H=200, bw=W/vals.length;
    const y=v=>16+(high-v)*(H-32)/(high-low||1);
    const x=i=>(i+.5)*bw;
    const line=s.type==='line', title=line?'Çizgi grafiği':'Sütun grafiği';
    const stride=Math.ceil(vals.length/7);
    el.innerHTML = `<div class="xl-ch-h"><b>${title}</b><button type="button" class="xl-ch-x" title="Grafiği kaldır">✕</button></div>
      <svg viewBox="0 0 ${W} ${H+28}" role="img" aria-label="${title}">
      <line x1="0" y1="${y(0)}" x2="${W}" y2="${y(0)}" stroke="#888"/>
      ${line?'<polyline fill="none" stroke="#147d68" stroke-width="2" points="'+vals.map((v,i)=>x(i)+','+y(v)).join(' ')+'"/>':''}
      ${vals.map((v,i)=>{
        const color=v<0?'#bc4137':'#147d68';
        const shape=line ? `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="${color}"/>` :
          `<rect x="${x(i)-bw*.35}" y="${Math.min(y(0),y(v))}" width="${bw*.7}" height="${Math.abs(y(v)-y(0))}" rx="2" fill="${color}"/>`;
        return `<g><title>${esc(labels[i])}: ${fmtNum(v)}</title>${shape}${i%stride===0?`
          <text x="${x(i)}" y="${y(v)+(v<0?15:-7)}" text-anchor="middle" font-size="11">${fmtNum(v)}</text>
          <text x="${x(i)}" y="${H+15}" text-anchor="middle" font-size="11">${esc(labels[i].slice(0,8))}</text>`:''}</g>`;
      }).join('')}</svg>`;
    return true;
  }

  // ---- Dosya ----
  const fsApi = desk.fs.dialogApi();
  const snap = () => ({ chart:chart && {...chart}, cells: { ...cells }, fmt: structuredClone(fmt), rules: structuredClone(rules), valids: structuredClone(valids), colW: { ...colW }, merges: structuredClone(merges), frozen, pageSet: { ...pageSet }, prot: prot && { ...prot }, ...(subt ? { subt: structuredClone(subt) } : {}) });
  const content = () => {
    const cur = snap();
    if (sheets.length === 1 && sheets[0].name==='Sayfa1' && !sheets[0].color) return cur;
    return { ...cur, ...(calc ? {calcMode:true} : {}), cur: curSheet, sheets: sheets.map((x, i) => ({ name: x.name, color: x.color, ...(i === curSheet ? cur : structuredClone(x.data)) })) };
  };

  // ---- Çalışma sayfaları (alt sekmeler) ----
  const SHEET_COLORS = { kirmizi: ['Kırmızı', '#e53935'], yesil: ['Yeşil', '#43a047'], mavi: ['Mavi', '#1e88e5'], sari: ['Sarı', '#fdd835'] };
  function renderSheets() {
    $('.xl-shtabs').innerHTML = sheets.map((x, i) => `<button type="button" class="xl-sh${i === curSheet ? ' on' : ''}" data-i="${i}" style="${x.color ? `border-bottom:3px solid ${x.color}` : ''}" title="Çift tık: yeniden adlandır · Sağ tık: seçenekler">${esc(x.name)}</button>`).join('');
  }
  // ---- Geri al (Ctrl + Z) / Yinele (Ctrl + Y) ----
  // Geçmiş yalnızca açık sayfaya aittir; sayfa değişince ya da dosya açılınca sıfırlanır (resetHist).
  function record() {
    if (!hist) return;
    const d = snap(), key = JSON.stringify(d);
    if (key === hist[histAt].key) { hist[histAt].sel = { act, anchor }; return; }
    hist.splice(histAt + 1, Infinity, { key, d, sel: { act, anchor } });
    if (hist.length > 50) hist.shift();
    histAt = hist.length - 1;
  }
  function resetHist() { hist = null; const d = snap(); hist = [{ key: JSON.stringify(d), d, sel: { act, anchor } }]; histAt = 0; }
  function undo(dir) {
    if (editing) commit(0, 0);
    const to = histAt + dir;
    if (!hist || to < 0 || to >= hist.length) { desk.toast(dir < 0 ? 'Geri alınacak bir şey yok' : 'Yinelenecek bir şey yok', '', dir < 0 ? '↶' : '↷'); return; }
    histAt = to;
    const { d, sel: s } = hist[to];
    const c = structuredClone(d);
    chart = c.chart || null; cells = c.cells; fmt = c.fmt; rules = c.rules; valids = c.valids; colW = c.colW; merges = c.merges; frozen = c.frozen; pageSet = c.pageSet; prot = c.prot; subt = c.subt || null;
    act = s.act; anchor = s.anchor; clip = null;
    dirty = true; render();
    emit('xl-undo', { dir: dir < 0 ? 'undo' : 'redo' });
  }
  function stash() { sheets[curSheet].data = snap(); }
  function useSheet(i, skipStash) {
    if (editing) commit(0, 0);
    if (!skipStash) stash();
    curSheet = i;
    const d = sheets[i].data || {};
    cells = { ...(d.cells || {}) }; fmt = d.fmt || {}; rules = d.rules || []; valids = d.valids || []; colW = { ...(d.colW || {}) }; merges = d.merges || []; frozen = !!d.frozen; pageSet = { orient: 'dikey', fit: false, grid: false, ...(d.pageSet || {}) }; prot = d.prot || null; subt = d.subt || null;
    filt = null; chart = d.chart ? {...d.chart} : null; clip = null; $('.xl-chart').hidden = true;
    anchor = act = { r: 0, c: 0 };
    render();
    resetHist();
  }
  const uniqueName = (base) => { let n = base, k = 2; while (sheets.some((x) => x.name.toLowerCase() === n.toLowerCase())) n = `${base} (${k++})`; return n; };
  function addSheet() {
    if (editing) commit(0, 0);
    stash();
    sheets.push({ name: uniqueName(`Sayfa${sheets.length + 1}`), color: '', data: {} });
    dirty = true;
    useSheet(sheets.length - 1);
    emit('xl-sheet', { op: 'add', name: sheets[curSheet].name, count: sheets.length });
  }
  function updateReferences(from,to) {
    sheets.forEach((sheet,i)=>{
      const data=i===curSheet?cells:sheet.data?.cells;
      if (!data) return;
      for(const a of Object.keys(data)) data[a]=renameReferences(data[a],from,to);
    });
    // Önceki sekme adını taşıyan bir geri alma kaydı bağlantıları bozmamalı.
    for (const entry of hist || []) {
      const data=entry.d.cells;
      for(const a of Object.keys(data)) data[a]=renameReferences(data[a],from,to);
      entry.key=JSON.stringify(entry.d);
    }
  }
  function renameSheet(i) {
    const tab = body.querySelector(`.xl-sh[data-i="${i}"]`);
    const inp = document.createElement('input');
    inp.className = 'xl-shin'; inp.value = sheets[i].name; inp.maxLength = 31;
    tab.replaceChildren(inp);
    inp.focus(); inp.select();
    let done = false;
    const end = (ok) => {
      if (done) return;
      done = true;
      const v = inp.value.trim().replace(/[\\/?*[\]:]/g, '');
      if (ok && v && v !== sheets[i].name && !sheets.some((x, k) => k !== i && low(x.name) === low(v))) { updateReferences(sheets[i].name,v); sheets[i].name = v; dirty = true; emit('xl-sheet', { op: 'rename', name: v, count: sheets.length }); }
      else if (ok && v && v !== sheets[i].name) desk.toast('Ad kullanılıyor', 'Aynı adı taşıyan başka bir çalışma sayfası var.', '⚠');
      render();
    };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') end(true); if (e.key === 'Escape') end(false); e.stopPropagation(); });
    inp.addEventListener('blur', () => end(true));
  }
  // Taşı veya Kopyala penceresi (Excel gibi): “Sayfadan önce” listesi ve “Kopya oluştur” onay kutusu. Kutu işaretlenmezse sayfa yalnızca taşınır.
  function copySheet(i) {
    const tab = body.querySelector(`.xl-sh[data-i="${i}"]`) || $('.xl-shtabs');
    openPop(`<b>📑 Taşı veya Kopyala</b><p>Seçili sayfayı (<b>${esc(sheets[i].name)}</b>) taşı.</p><div>Sayfadan önce:</div>
      <select class="xl-mvlist" size="${Math.min(6, sheets.length + 1)}">${sheets.map((x, k) => `<option value="${k}">${esc(x.name)}</option>`).join('')}<option value="${sheets.length}" selected>(sona taşı)</option></select>
      <label><input type="checkbox" class="xl-mvcopy"> Kopya oluştur</label>
      <div class="xl-row"><button type="button" class="xl-mvok primary" data-i="${i}">Tamam</button><button type="button" class="xl-px">İptal</button></div>`, tab);
    emit('xl-sheet-dialog', { name: sheets[i].name });
  }
  function moveCopy(i, before, copyIt) {
    stash();
    if (copyIt) {
      const d = structuredClone(sheets[i].data || snap());
      const at = Math.max(0, Math.min(before, sheets.length));
      const from = sheets[i].name;
      sheets.splice(at, 0, { name: uniqueName(`${from} (2)`), color: sheets[i].color, data: d });
      dirty = true;
      useSheet(at, true);
      emit('xl-sheet', { op: 'copy', name: sheets[curSheet].name, count: sheets.length, from });
    } else {
      const [m] = sheets.splice(i, 1);
      const at = Math.max(0, Math.min(before > i ? before - 1 : before, sheets.length));
      sheets.splice(at, 0, m);
      dirty = true;
      useSheet(at, true);
      emit('xl-sheet', { op: 'move', name: m.name, count: sheets.length });
    }
  }
  async function deleteSheet(i) {
    if (sheets.length === 1) { desk.toast('Silinemez', 'Çalışma kitabında en az bir sayfa kalmalı.', '⚠'); return; }
    const a = await desk.dialogs.ask({ title: 'Sayfa silinsin mi?', icon: '🗑', text: `<b>${esc(sheets[i].name)}</b> sayfası ve içindekiler kalıcı olarak silinecek.`, buttons: [['yes', 'Sil'], ['no', 'Vazgeç', true]] });
    if (a !== 'yes') return;
    const name = sheets[i].name;
    updateReferences(name,null);
    stash();
    sheets.splice(i, 1);
    dirty = true;
    useSheet(Math.min(curSheet > i ? curSheet - 1 : curSheet, sheets.length - 1), true);
    emit('xl-sheet', { op: 'delete', name, count: sheets.length });
  }
  body.addEventListener('click', (e) => {
    const t = e.target.closest('.xl-sh');
    if (t && !t.querySelector('input')) { if (+t.dataset.i !== curSheet) { useSheet(+t.dataset.i); emit('xl-sheet', { op: 'switch', name: sheets[curSheet].name, count: sheets.length }); } return; }
    if (e.target.closest('.xl-shadd')) addSheet();
  });
  body.addEventListener('dblclick', (e) => { const t = e.target.closest('.xl-sh'); if (t && !t.querySelector('input')) renameSheet(+t.dataset.i); });
  body.addEventListener('contextmenu', (e) => {
    const t = e.target.closest('.xl-sh');
    if (!t) return;
    e.preventDefault();
    const i = +t.dataset.i;
    desk.menu(e.clientX, e.clientY, [{ cmd: 'rename', label: '✏ Yeniden adlandır' }, { cmd: 'copy', label: '📑 Taşı veya Kopyala…' }, '-', ...Object.entries(SHEET_COLORS).map(([k, [n]]) => ({ cmd: 'c:' + k, label: `🎨 Sekme rengi: ${n}` })), { cmd: 'c:', label: '🎨 Sekme rengi: yok' }, '-', { cmd: 'del', label: '🗑 Sil' }],
      (cmd) => {
        if (cmd === 'rename') renameSheet(i);
        else if (cmd === 'copy') copySheet(i);
        else if (cmd === 'del') deleteSheet(i);
        else if (cmd.startsWith('c:')) { sheets[i].color = SHEET_COLORS[cmd.slice(2)]?.[1] || ''; dirty = true; renderSheets(); emit('xl-sheet', { op: 'color', name: sheets[i].name, color: cmd.slice(2), count: sheets.length }); }
      }, 'xlsheet');
  });
  function load(data, name = null, fld = folder) {
    cells = { ...(data?.cells || {}) }; fmt = structuredClone(data?.fmt || {}); rules = structuredClone(data?.rules || []); valids = structuredClone(data?.valids || []); filt = null; clip = null;
    if (data?.sheets?.length) {
      sheets = data.sheets.map((x) => ({ name: x.name, color: x.color || '', data: structuredClone({ chart:x.chart, cells: x.cells, fmt: x.fmt, rules: x.rules, valids: x.valids, colW: x.colW, merges: x.merges, frozen: x.frozen, pageSet: x.pageSet, prot: x.prot, subt: x.subt }) }));
      curSheet = Math.min(data.cur || 0, sheets.length - 1);
      const d = sheets[curSheet].data;
      cells = { ...(d.cells || {}) }; fmt = d.fmt || {}; rules = d.rules || []; valids = d.valids || []; data = d;
    } else { sheets = [{ name: 'Sayfa1', color: '' }]; curSheet = 0; }
    colW = { ...(data?.colW || {}) }; merges = structuredClone(data?.merges || []); frozen = !!data?.frozen; prot = data?.prot ? { ...data.prot } : null; subt = data?.subt ? structuredClone(data.subt) : null; pageSet = { orient: 'dikey', fit: false, grid: false, ...(data?.pageSet || {}) };
    fileName = name; folder = fld; dirty = false; chart = data?.chart ? {...data.chart} : null;
    $('.xl-chart').hidden = true;
    anchor = act = { r: 0, c: 0 };
    render();
    resetHist();
  }
  if (calc) body.querySelector('.eo-save').onclick = () => save(false);
  async function save(asNew) {
    if (desk.dialogs.busy || (editing && commit()===false)) return false;
    let r = fileName && !asNew ? { folder, name: fileName } : await desk.dialogs.file({ mode: 'save', fs: fsApi, folder, name: fileName || 'Kitap1.xlsx', ext: '.xlsx', typeLabel: 'Excel Çalışma Kitabı (*.xlsx)' });
    wrap.focus({ preventScroll: true });
    if (!r) return false;
    desk.fs.write(r.folder, r.name, content());
    const quick = !!fileName && !asNew;
    fileName = r.name; folder = r.folder; dirty = false;
    render();
    if (quick) desk.toast('Kaydedildi', esc(fileName), '💾', 2500);
    emit('xl-save', { name: r.name, folder: r.folder, quick });
    return true;
  }
  // Yazdırma önizlemesi: tablo kâğıda sığıyor mu (sütunlar yan yana sayfalara bölünür), çizgiler çıkacak mı
  function printPreview() {
    let lastCol = 0, lastRow = 0;
    for (const a of Object.keys(cells)) { const p = parseAddr(a); if (p && cells[a] !== '') { lastCol = Math.max(lastCol, p.c); lastRow = Math.max(lastRow, p.r); } }
    for (const m of merges) { lastCol = Math.max(lastCol, m.c2); lastRow = Math.max(lastRow, m.r2); }
    const totalEm = Array.from({ length: lastCol + 1 }, (_, c) => colEm(c)).reduce((a, b) => a + b, 0);
    const yatay = pageSet.orient === 'yatay';
    const capEm = yatay ? 96 : 66; // bir kâğıda sığan genişlik (yazı boyu birimiyle)
    const scale = pageSet.fit ? Math.min(1, capEm / totalEm) : 1;
    const pages = pageSet.fit ? 1 : Math.max(1, Math.ceil(totalEm / capEm - 1e-9));
    const W = yatay ? 56 : 50, H = W * (yatay ? 0.707 : 1.414); // kâğıt genişliği ve en çok yüksekliği (em): yazı okunacak kadar büyük, sayfalar alt alta
    const k = W / capEm * scale;
    const spans = {}, covered = new Set();
    for (const m of merges) { spans[addr(m.r1, m.c1)] = m; for (let r = m.r1; r <= m.r2; r++) for (let c = m.c1; c <= m.c2; c++) if (r !== m.r1 || c !== m.c1) covered.add(addr(r, c)); }
    const rowsHtml = Array.from({ length: lastRow + 1 }, (_, r) => `<tr>${Array.from({ length: lastCol + 1 }, (_, c) => {
      const a = addr(r, c);
      if (covered.has(a)) return '';
      const mg = spans[a], txt = td(a).textContent;
      return `<td ${mg ? `colspan="${mg.c2 - mg.c1 + 1}" rowspan="${mg.r2 - mg.r1 + 1}"` : ''} style="width:${colEm(c)}em;${pageSet.grid ? 'border:1px solid #999;' : ''}${(({ t, b, l, r: rr }) => `${t ? `border-top:${t};` : ''}${b ? `border-bottom:${b};` : ''}${l ? `border-left:${l};` : ''}${rr ? `border-right:${rr};` : ''}`)(edges(r, c))}${['fontStyle', 'textDecoration', 'fontFamily', 'fontSize', 'color'].map((k) => (td(a).style[k] ? `${k.replace(/[A-Z]/g, (x) => '-' + x.toLowerCase())}:${td(a).style[k]};` : '')).join('')}${fmt[a]?.bg ? `background:${fmt[a].bg};` : ''}${fmt[a]?.b ? 'font-weight:700;' : ''}${fmt[a]?.al === 'c' ? 'text-align:center;' : /^[-\d%₺]/.test(txt) ? 'text-align:right;' : ''}">${esc(txt)}</td>`;
    }).join('')}</tr>`).join('');
    const info = { pages, orient: pageSet.orient, fit: pageSet.fit, grid: pageSet.grid, totalEm: Math.round(totalEm), capEm };
    const notes = [pages > 1 ? `<span class="bad">⚠ Tablo <b>${pages} sayfaya</b> bölündü: son sütun(lar) ikinci kâğıda taşıyor. <b>Tüm sütunları bir sayfaya sığdır</b>'ı ya da <b>Yatay</b> kâğıdı deneyin.</span>` : '<span class="ok">✔ Tablo <b>tek sayfaya</b> sığıyor.</span>'];
    if (!pageSet.grid) notes.push(Object.values(fmt).some((f) => f?.bd) ? '<span class="inf">ℹ Gri kılavuz çizgileri kâğıtta çıkmayacak; verdiğiniz <b>kenarlıklar</b> çıkacak.</span>' : '<span class="inf">ℹ Tablo çizgileri kâğıtta çıkmayacak. Gerekirse <b>Kılavuz çizgilerini yazdır</b>\'ı açın.</span>');
    const table = `<table class="xl-pvt" style="font-size:${k}em">${rowsHtml}</table>`;
    // Her sayfa ayrı kâğıt: i. kâğıt tablonun i. dilimini gösterir
    const sheets = Array.from({ length: pages }, (_, i) => `<small>Sayfa ${i + 1} / ${pages}</small><div style="flex:none;width:${W}em;max-height:${H}em;overflow:hidden;background:#fff;border:1px solid #888;box-shadow:0 2px 6px #0003;position:relative"><div style="margin-left:-${i * W}em;width:${pages * W}em">${table}</div></div>`).join('');
    return { info, html: `<div style="display:flex;flex-direction:column;align-items:center;gap:0.3em;max-height:17em;overflow:auto;width:100%;box-sizing:border-box;padding:0.3em">${sheets}</div><div class="dlg-pvnote ${pages > 1 ? 'bad' : 'ok'}">${notes.join('<br>')}<br><small>Kâğıt: A4, ${yatay ? 'yatay' : 'dikey'}${pageSet.fit ? ', sayfaya sığdırılmış' : ''}</small></div>` };
  }
  async function confirmDiscard() {
    if (editing && commit()===false) return false;
    if (!dirty) return true;
    const a = await desk.dialogs.ask({ title: 'Hesap Tablosu', icon: '❓', text: `<b>${esc(fileName || 'Kitap1')}</b> dosyasındaki değişiklikleri kaydetmek istiyor musunuz?`, buttons: [['save', 'Kaydet', true], ['no', 'Kaydetme'], ['cancel', 'İptal']] });
    if (a === 'save') return save();
    return a === 'no';
  }
  async function fileCmd(c) {
    $('.xl-menu').hidden = true;
    if (c === 'save') return save();
    if (c === 'saveas') return save(true);
    if (c === 'new') {
      if (!(await confirmDiscard())) return;
      const a = await desk.dialogs.ask({ title: 'Yeni çalışma kitabı', icon: '📗', text: '<b>Boş bir çalışma kitabı mı, hazır şablon mu?</b><br>Şablonda formüller hazırdır; yalnızca kendi rakamlarınızı yazarsınız.', buttons: [['blank', '📄 Boş çalışma kitabı', true], ['butce', '💰 Aylık ev bütçesi'], ['cancel', 'İptal']] });
      if (!a || a === 'cancel') return;
      load(a === 'butce' ? structuredClone(BUTCE) : null);
      emit('xl-new', { template: a === 'blank' ? null : a });
      return;
    }
    if (c === 'open') {
      if (!(await confirmDiscard())) return;
      const r = await desk.dialogs.file({ mode: 'open', fs: fsApi, folder, ext: '.xlsx', typeLabel: 'Excel dosyaları (*.xlsx)' });
      if (r) { load(desk.fs.find(r.folder, r.name)?.content, r.name, r.folder); emit('xl-open', { name: r.name }); }
      return;
    }
    if (c === 'print') {
      if (editing && commit()===false) return;
      const pv = printPreview();
      emit('xl-print-open', pv.info);
      const r = await desk.dialogs.print({ printers: desk.settings.printers, doc: fileName || 'Kitap1', pvHtml: pv.html, pvWide: true });
      if (r) { desk.toast('Yazdırılıyor', `“${esc(fileName || 'Kitap1')}” → ${esc(r.printer)}`, '🖨'); emit('xl-print', { ...r, ...pv.info }); }
    }
  }

  // ---- Olaylar ----
  let dragging = false, pointing = null; // pointing: formül yazarken fareyle seçilen aralığın başladığı hücre
  wrap.addEventListener('mousedown', (e) => {
    if (e.target.closest('.xl-fb')) { e.preventDefault(); filterDialog(+e.target.closest('.xl-fb').dataset.col); return; }
    if (e.target.closest('.xl-fh')) { e.preventDefault(); if (editing) commit(0, 0); if (prot) { lockedWarn(addr(act.r, act.c)); return; } fill = { s: sel(), dir: null, to: null, x0: e.clientX, y0: e.clientY }; return; }
    if (e.target.closest('.xl-vb')) {
      e.preventDefault();
      const v = validAt(act.r, act.c);
      if (v) openPop(`<div class="xl-vl">${v.list.map((x) => `<button type="button" class="xl-vopt" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`, td(addr(act.r, act.c)));
      return;
    }
    const cell = e.target.closest('td[data-a]');
    if (!cell || e.target.classList.contains('xl-in')) return;
    e.preventDefault();
    if (editing && cell.dataset.a !== editing.a && canPoint()) {
      const p = parseAddr(cell.dataset.a);
      pointing = p;
      emit('xl-point', { addr: editing.a, ref: pointRef(p.r, p.c, p.r, p.c) });
      return;
    }
    if (editing) commit();
    const p = parseAddr(cell.dataset.a);
    // Dokunmatik ekranda seçili hücreye bir kez daha dokunmak yazmayı başlatır (telefon klavyesi açılır)
    const again = document.body.classList.contains('touch') && !e.shiftKey && !e.ctrlKey && p.r === act.r && p.c === act.c && sel().r1 === sel().r2 && sel().c1 === sel().c2;
    select(p.r, p.c, e.shiftKey);
    dragging = true;
    // içindekinin tamamı seçili gelir: yazılan yenisi eskisinin yerine geçer (bilgisayarda hücreyi seçip yazmak gibi)
    if (again) { dragging = false; startEdit(null, false); editing?.input.select(); return; }
    wrap.focus({ preventScroll: true });
  });
  wrap.addEventListener('mouseover', (e) => {
    if (pointing) {
      const cell = e.target.closest('td[data-a]');
      if (!cell || !editing || !(e.buttons & 1)) return;
      const p = parseAddr(cell.dataset.a);
      pointRef(pointing.r, pointing.c, p.r, p.c);
      return;
    }
    if (fill) {
      // Tutamaç komşu hücrenin köşesine taşar: sürüklenmeyen basit tıklama doldurma başlatmaz
      if (Math.hypot(e.clientX - fill.x0, e.clientY - fill.y0) < 4) return;
      const cell = e.target.closest('td[data-a]');
      if (!cell) return;
      const p = parseAddr(cell.dataset.a), s0 = fill.s;
      fill.dir = p.r > s0.r2 ? 'down' : p.c > s0.c2 ? 'right' : null;
      fill.to = fill.dir === 'down' ? p.r : fill.dir === 'right' ? p.c : null;
      body.querySelectorAll('td.fillsel').forEach((x) => x.classList.remove('fillsel'));
      if (fill.dir === 'down') for (let r = s0.r2 + 1; r <= fill.to; r++) for (let c = s0.c1; c <= s0.c2; c++) td(addr(r, c)).classList.add('fillsel');
      if (fill.dir === 'right') for (let r = s0.r1; r <= s0.r2; r++) for (let c = s0.c2 + 1; c <= fill.to; c++) td(addr(r, c)).classList.add('fillsel');
      return;
    }
    if (!dragging || !(e.buttons & 1)) { dragging = false; return; }
    const cell = e.target.closest('td[data-a]');
    // Sürüklerken kaydırma yok: kaydırma fareyi yeni hücrelerin üstüne getirip seçim zincirini büyütebilir
    if (cell) { const p = parseAddr(cell.dataset.a); act = p; paintSel(false); }
  });
  addEventListener('mouseup', function up(e) {
    if (!body.isConnected) { removeEventListener('mouseup', up); return; }
    if (pointing) { pointing = null; if (editing?.ref) emit('xl-point', { addr: editing.a, ref: editing.input.value.slice(editing.ref.s, editing.ref.e), done: true }); return; }
    if (fill) {
      const f = fill;
      fill = null;
      body.querySelectorAll('td.fillsel').forEach((x) => x.classList.remove('fillsel'));
      if (f.dir) { fillTo(f.s, f.to, f.dir); return; }
      // Sürükleme olmadı: tutamacın altındaki hücreyi seç (tutamaç iki hücrenin ortak köşesindedir)
      const fh = $('.xl-fh');
      fh.hidden = true;
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('td[data-a]');
      fh.hidden = false;
      if (el) { const p = parseAddr(el.dataset.a); select(p.r, p.c, e.shiftKey); }
      return;
    }
    if (dragging) { dragging = false; emit('xl-select', { addr: addr(act.r, act.c), range: selAddr() }); }
  });
  wrap.addEventListener('dblclick', (e) => { if (e.target.closest('td[data-a]')) startEdit(null, false); });
  // Satır numarasına sağ tık: satır ekle (üstüne boş satır) ya da sil; formüller ve biçimler yeni yerlerine kayar
  wrap.addEventListener('contextmenu', (e) => {
    const h = e.target.closest('tbody th[data-row]');
    if (!h) return;
    e.preventDefault();
    if (editing) commit();
    const r = +h.dataset.row;
    select(r, 0); select(r, COLS.length - 1, true);
    desk.menu(e.clientX, e.clientY, [{ cmd: 'ins', label: '➕ Ekle' }, { cmd: 'del', label: '🗑 Sil' }], (cmd) => {
      if (prot) { lockedWarn(addr(r, 0)); return; }
      const newOf = [];
      if (cmd === 'ins') {
        if ([...COLS].some((_, c) => (cells[addr(ROWS - 1, c)] ?? '') !== '')) { desk.toast('Satır eklenemedi', 'Sayfanın son satırı dolu; yeni satır için yer yok.', '⚠'); return; }
        for (let k = 0; k < ROWS; k++) newOf[k] = k < r ? k : k + 1;
      } else {
        for (let k = 0; k < ROWS; k++) newOf[k] = k === r ? null : k < r ? k : k - 1;
      }
      relayout(newOf);
      act = { r, c: 0 }; anchor = { ...act };
      dirty = true; render();
      emit('xl-row', { op: cmd === 'ins' ? 'insert' : 'delete', row: r + 1 });
    }, 'xlrow');
  });
  // Hücreyi veya formül çubuğunu düzenlerken de önce son değeri kayda al.
  body.addEventListener('keydown', e=>{
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.code!=='KeyS' || desk.dialogs.busy) return;
    e.preventDefault();
    save(e.shiftKey);
  });
  wrap.addEventListener('keydown', (e) => {
    const k = e.key;
    if (editing) {
      if (k === 'Enter') { e.preventDefault(); const t = tabStart; commit(e.shiftKey ? -1 : 1, !e.shiftKey && t && t.r === act.r ? t.c - act.c : 0); }
      else if (k === 'Tab') { e.preventDefault(); const t = tabStart && tabStart.r === act.r ? tabStart : { r: act.r, c: act.c }; commit(0, e.shiftKey ? -1 : 1); tabStart = t; }
      else if (k === 'Escape') { e.preventDefault(); cancel(); }
      else if (k === 'F4') { e.preventDefault(); toggleAbs(); }
      else if (editing.enterMode && /^Arrow/.test(k)) { e.preventDefault(); commit(...{ ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[k]); }
      return;
    }
    if (e.ctrlKey || e.metaKey) {
      if (prot && ['KeyX', 'KeyV', 'KeyD', 'KeyB'].includes(e.code)) { const ids = []; eachSel((a) => ids.push(a)); if (guard(ids)) { e.preventDefault(); return; } }
      if (e.code === 'KeyZ') { e.preventDefault(); undo(e.shiftKey ? 1 : -1); return; }
      if (e.code === 'KeyY') { e.preventDefault(); undo(1); return; }
      if (e.code === 'KeyC') { e.preventDefault(); copy(false); }
      if (e.code === 'KeyX') { e.preventDefault(); copy(true); }
      if (e.code === 'KeyV') { e.preventDefault(); paste(); }
      if (e.code === 'KeyD') { e.preventDefault(); fillDown(); }
      if (e.code === 'KeyB') { e.preventDefault(); format('bold'); }
      if (e.code === 'KeyP') { e.preventDefault(); fileCmd('print'); }
      if (e.code === 'KeyO') { e.preventDefault(); fileCmd('open'); }
      return;
    }
    const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1], Enter: [1, 0], Tab: [0, 1] }[k];
    if (mv) { e.preventDefault(); const sh = e.shiftKey && k.startsWith('Arrow'); select(act.r + mv[0] * (k === 'Tab' && e.shiftKey ? -1 : 1), act.c + mv[1] * (k === 'Tab' && e.shiftKey ? -1 : 1), sh); return; }
    if (k === 'Delete' || k === 'Backspace') {
      e.preventDefault();
      if (k === 'Backspace') { startEdit(''); return; }
      const ids = []; eachSel((a) => ids.push(a));
      if (guard(ids)) return;
      eachSel((a) => { delete cells[a]; });
      dirty = true; render();
      emit('xl-edit', { addr: addr(act.r, act.c), raw: '', value: '', text: '', cleared: selAddr() });
      return;
    }
    if (k === 'F2') { e.preventDefault(); startEdit(null, false); return; }
    if (k === 'Escape') { if (clip) { clip = null; paintSel(); } pop.hidden = true; return; }
    if (k.length === 1 && !e.altKey) { e.preventDefault(); startEdit(k); }
  });
  // Formül çubuğu: tıklayıp oradan da yazılabilir
  fbar.addEventListener('focus', () => { if (!editing) { startEdit(null, false); fbar.focus(); } });
  fbar.addEventListener('input', () => { if (editing) { editing.input.value = fbar.value; editing.ref = null; editing.auto = false; markRefs(); } });
  fbar.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); if (editing) editing.input.value = fbar.value; commit(1, 0); }
    if (e.key === 'Escape') { e.preventDefault(); cancel(); }
    if (e.key === 'F4') { e.preventDefault(); toggleAbs(); }
  });
  body.addEventListener('mousedown', (e) => {
    if (!e.target.closest('.xl-menu, .xl-file')) $('.xl-menu').hidden = true;
    if (!e.target.closest('.xl-pop, [data-act="cond"], [data-act="valid"], [data-act="pivot"], [data-act="subtotal"], [data-act="protect"], [data-act="freeze"], [data-act$="-menu"], .xl-fb, .xl-vb')) pop.hidden = true;
    if (e.target.closest('.xl-rib button')) e.preventDefault();
  });
  // Yazı tipi ve boyutu kutuları
  body.querySelector('.xl-rib').addEventListener('change', (e) => {
    const k = e.target.classList.contains('xl-font') ? 'font' : e.target.classList.contains('xl-fsize') ? 'size' : null;
    if (!k) return;
    if (editing) commit(0, 0);
    if (prot) { lockedWarn(addr(act.r, act.c)); paintSel(); return; }
    style(k, e.target.value);
    wrap.focus({ preventScroll: true });
  });
  pop.addEventListener('change', (e) => {
    if (e.target.classList.contains('xl-fa')) pop.querySelectorAll('.xl-flist input').forEach((b) => { b.checked = e.target.checked; });
    else if (e.target.closest('.xl-flist')) pop.querySelector('.xl-fa').checked = [...pop.querySelectorAll('.xl-flist input')].every((b) => b.checked);
  });
  pop.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); pop.querySelector('.xl-cok, .xl-fok, .xl-prot, .xl-unprot, .xl-sok')?.click(); } e.stopPropagation(); });
  body.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.classList.contains('xl-file')) { $('.xl-menu').hidden = !$('.xl-menu').hidden; return; }
    if (t.dataset.file) return fileCmd(t.dataset.file);
    if (t.classList.contains('xl-px')) { pop.hidden = true; return; }
    if (t.dataset.bd || t.dataset.fill !== undefined || t.dataset.fc !== undefined) {
      pop.hidden = true;
      if (prot) { lockedWarn(addr(act.r, act.c)); return; }
      if (t.dataset.bd) style('border', t.dataset.bd); else if (t.dataset.fill !== undefined) style('fill', t.dataset.fill); else style('color', t.dataset.fc);
      wrap.focus({ preventScroll: true });
      return;
    }
    if (t.dataset.fz) {
      pop.hidden = true;
      frozen = t.dataset.fz === 'top'; dirty = true; render(); emit('xl-freeze', { on: frozen, cmd: t.dataset.fz === 'top' ? 'Üst Satırı Dondur' : 'Bölmeleri Çöz' });
      wrap.focus({ preventScroll: true });
      return;
    }
    if (t.classList.contains('xl-mvok')) {
      const i = +t.dataset.i, before = +pop.querySelector('.xl-mvlist').value, copyIt = pop.querySelector('.xl-mvcopy').checked;
      pop.hidden = true;
      moveCopy(i, before, copyIt);
      return;
    }
    if (t.classList.contains('xl-sok')) {
      applySubtotal(+t.dataset.hr, +pop.querySelector('.xl-sby').value, +pop.querySelector('.xl-sfn').value, [...pop.querySelectorAll('.xl-slist input:checked')].map((b) => +b.value),
        pop.querySelector('.xl-sbelow').checked, pop.querySelector('.xl-srep').checked);
      wrap.focus({ preventScroll: true });
      return;
    }
    if (t.classList.contains('xl-sclr')) {
      pop.hidden = true;
      const n = removeSubtotals();
      dirty = true; render();

      emit('xl-subtotal', { op: 'remove', removed: n });
      wrap.focus({ preventScroll: true });
      return;
    }
    if (t.dataset.ol) {
      if (!subt) return;
      subt.level = +t.dataset.ol;
      render();
      emit('xl-outline', { level: subt.level });
      wrap.focus({ preventScroll: true });
      return;
    }
    if (t.classList.contains('xl-pok')) {
      const [hr, r2] = t.dataset.t.split(',').map(Number);
      pop.hidden = true;
      makePivot(hr, r2, +pop.querySelector('.xl-prow').value, +pop.querySelector('.xl-pval').value, pop.querySelector('.xl-pfn').value);
      return;
    }
    if (t.classList.contains('xl-vok')) {
      const list = pop.querySelector('.xl-vlist').value.split(/[,;]/).map((x) => x.trim()).filter(Boolean);
      if (list.length < 2) { pop.querySelector('.xl-vnote').textContent = 'En az iki seçenek yazın, aralarına noktalı virgül koyun (ör. Ödendi;Ödenmedi).'; pop.querySelector('.xl-vnote').classList.add('bad'); return; }
      const q = sel();
      valids = valids.filter((v) => v.r2 < q.r1 || v.r1 > q.r2 || v.c2 < q.c1 || v.c1 > q.c2);
      valids.push({ ...q, list });
      pop.hidden = true; dirty = true; render();
      emit('xl-valid', { range: selAddr(), list });
      return;
    }
    if (t.classList.contains('xl-vclr')) { const q = sel(); valids = valids.filter((v) => v.r2 < q.r1 || v.r1 > q.r2 || v.c2 < q.c1 || v.c1 > q.c2); pop.hidden = true; dirty = true; render(); emit('xl-valid-clear'); return; }
    if (t.classList.contains('xl-vopt')) { const a = addr(act.r, act.c); pop.hidden = true; setCell(a, t.dataset.v); emit('xl-pick', { addr: a, value: t.dataset.v }); wrap.focus({ preventScroll: true }); return; }
    if (t.classList.contains('xl-cok')) {
      const op = pop.querySelector('.xl-cop').value, val = pop.querySelector('.xl-cval').value.trim();
      if (!val) { pop.querySelector('.xl-cval').focus(); return; }
      const R = { ...sel(), crit: op + val, color: pop.querySelector('.xl-ccol').value };
      rules.push(R);
      pop.hidden = true; dirty = true; render();
      emit('xl-cond', { range: selAddr(), crit: R.crit, color: R.color });
      return;
    }
    if (t.classList.contains('xl-cclr')) { rules = []; pop.hidden = true; dirty = true; render(); emit('xl-cond-clear'); return; }
    if (t.classList.contains('xl-fok')) {
      const c = +t.dataset.col, boxes = [...pop.querySelectorAll('.xl-flist input')];
      if (boxes.every((b) => b.checked)) delete filt.allow[c];
      else filt.allow[c] = new Set(boxes.filter((b) => b.checked).map((b) => b.value));
      pop.hidden = true; render();
      emit('xl-filter', { col: COLS[c], values: filt.allow[c] ? [...filt.allow[c]] : null, shown: [...Array(filt.r2 - filt.hr)].filter((_, k) => !hiddenRow(filt.hr + 1 + k)).length });
      wrap.focus({ preventScroll: true });
      return;
    }
    if (t.classList.contains('xl-ch-x')) { chart = null; dirty=true; render(); emit('xl-chart-remove'); return; }
    if (t.classList.contains('xl-prot')) {
      prot = { pass: pop.querySelector('.xl-ppass').value.trim() };
      pop.hidden = true; dirty = true; render();
      const open = Object.entries(fmt).filter(([, f]) => f?.open).map(([k]) => k);
      resetHist(); // Excel'de de koruma değişince geri alma geçmişi silinir
      emit('xl-protect', { on: true, pass: !!prot.pass, passValue: prot.pass, open });
      wrap.focus({ preventScroll: true });
      return;
    }
    if (t.classList.contains('xl-unprot')) {
      const pw = (pop.querySelector('.xl-ppass')?.value ?? '').trim();
      if (prot.pass && pw.toLocaleLowerCase('tr') !== prot.pass.toLocaleLowerCase('tr')) { const n = pop.querySelector('.xl-vnote'); n.textContent = 'Parola yanlış.'; n.classList.add('bad'); emit('xl-protect-err'); return; }
      prot = null; pop.hidden = true; dirty = true; render();
      resetHist(); // Excel'de de koruma değişince geri alma geçmişi silinir
      emit('xl-protect', { on: false });
      wrap.focus({ preventScroll: true });
      return;
    }
    const a = t.dataset.act;
    if (!a) return;
    // ∑ önerisi açıkken ∑'ye yeniden basmak formülü onaylar (Enter gibi)
    if (a === 'sum' && editing?.auto) { commit(0, 0); return; }
    if (editing) commit(0, 0);
    if (a === 'undo' || a === 'redo') { undo(a === 'undo' ? -1 : 1); wrap.focus({ preventScroll: true }); return; }
    if (a === 'protect') return protectDialog();
    if (prot && a !== 'chart' && a !== 'pie' && a !== 'filter') { lockedWarn(addr(act.r, act.c)); return; }
    if (a === 'unlock') {
      let all = true;
      eachSel((x) => { if (!fmt[x]?.open) all = false; });
      eachSel((x) => { (fmt[x] ||= {}).open = !all; });
      dirty = true; render();
      desk.toast('Hücre kilidi', all ? 'Seçili hücreler yeniden kilitlendi.' : `${selAddr()} hücrelerinin kilidi açıldı. Sayfayı korusanız da bu hücrelere yazılabilir.`, '🔓', 4000);
      emit('xl-unlock', { range: selAddr(), open: !all });
      wrap.focus({ preventScroll: true });
      return;
    }
    if (a === 'freeze' || a.endsWith('-menu')) return menuPop(a);
    if (['italic', 'under', 'al-l', 'al-c', 'al-r', 'va-t', 'va-m', 'va-b', 'dec-up', 'dec-down'].includes(a)) { style(a); wrap.focus({ preventScroll: true }); return; }
    if (a === 'border') { style('border', lastBorder); wrap.focus({ preventScroll: true }); return; }
    if (a === 'fill') { style('fill', lastFill); wrap.focus({ preventScroll: true }); return; }
    if (a === 'color') { style('color', lastColor); wrap.focus({ preventScroll: true }); return; }
    if (a === 'cond') return condDialog();
    if (a === 'valid') return validDialog();
    if (a === 'pivot') return pivotDialog();
    if (a === 'subtotal') return subtotalDialog();
    if (a === 'filter') { filterToggle(); wrap.focus({ preventScroll: true }); return; }
    if (a === 'merge') mergeCells();
    else if (a === 'wrap') wrapText();
    else if (['orient', 'fit', 'grid'].includes(a)) {
      if (a === 'orient') pageSet.orient = pageSet.orient === 'yatay' ? 'dikey' : 'yatay'; else pageSet[a] = !pageSet[a];
      dirty = true; render(); emit('xl-page', { ...pageSet });
    }
    else if (a === 'sum') autosum();
    else if (a === 'asc' || a === 'desc') sort(a === 'desc');
    else if (a === 'chart' || a === 'pie' || a === 'line') {
      const s = sel();
      if (s.r1 === s.r2 && s.c1 === s.c2) { desk.toast('Grafik', 'Önce grafiği çizilecek hücreleri fareyle sürükleyerek seçin (adlar ve sayılar).', '📊'); return; }
      const previous = chart;
      chart = { ...s, type: a==='chart' ? 'bar' : a };
      if (drawChart()) {
        dirty=true; record();
        setTitle('*'+(fileName || 'Kitap1')+' - '+appTitle);
        emit('xl-chart', { range: selAddr(), kind: chart.type });
      } else {
        chart=previous;
        if(chart) drawChart();
        desk.toast('Grafik', 'Seçili alanda görünür sayı yok.', '📊');
      }
    } else format(a);
    wrap.focus({ preventScroll: true });
  });

  const n = args.node && desk.fs.get(args.node);
  if (args.officeDraft) {
    load(args.data, n?.name, n?.parent);
    dirty = true;
  } else if (n) load(n.content, n.name, n.parent); else load(args.data);
  swatches();
  if (args.data && !n) dirty = false;

  return {
    currentDraft: () => dirty ? {content:{cells:{...cells}},fileName,folder} : null,
    // Derslerin kontrolü için
    scrollTop: () => { wrap.scrollTop=0; },
    cell: (a) => { const s = show(a), p = parseAddr(a); return { raw: cells[a] || '', value: s.v, text: s.text, bold: !!fmt[a]?.b, f: fmt[a]?.f || null, color: condColor(a, p.r, p.c, s.v), hidden: hiddenRow(p.r) }; },
    get filter() { return filt && { header: filt.hr + 1, cols: Object.keys(filt.allow).map((c) => COLS[c]) }; },
    get subtotal() { return subt && { header: subt.hr + 1, by: COLS[subt.by], fn: subt.fn, cols: subt.cols.map((c) => COLS[c]), rows: subt.rows.map((r) => r + 1), grand: subt.grand + 1, level: subt.level }; },
    get rules() { return rules.length; },
    get valids() { return valids.map((v) => ({ ...v })); },
    get merges() { return merges.map((m) => ({ ...m })); },
    get sheets() { return sheets.map((x) => ({ name: x.name, color: x.color })); },
    get sheetIndex() { return curSheet; },
    sheetCell: (i, a) => (i === curSheet ? cells[a] : sheets[i]?.data?.cells?.[a]) || '',
    get frozen() { return frozen; },
    get protected() { return !!prot; },
    unlocked: (a) => !!fmt[a]?.open,
    get pageSet() { return { ...pageSet }; },
    get hashes() { return body.querySelectorAll('td[data-hash="1"]').length; },
    hash: (a) => td(a).dataset.hash === '1',
    fmtOf: (a) => ({ ...(fmt[a] || {}) }),
    colWidth: (c) => colEm(typeof c === 'string' ? COLS.indexOf(c) : c),
    get chart() { return chart; },
    confirmClose: confirmDiscard,
    focus: () => { if (!desk.dialogs.busy && !editing) wrap.focus({ preventScroll: true }); },
    // ---- Ders motoru: "Adımı Geç" bağımlılığı ----
    // Atlanan adımın üretmesi gereken sonucu sessizce hazırlar. Olay yaymaz: tohum öğrencinin
    // kendi işi sayılmaz, atlanan adım tamamlanmış olmaz (finaldeki eksik adımlar listesinde kalır).
    seed(map, fmtMap) {
      let n = 0;
      for (const [a, raw] of Object.entries(map || {})) {
        if (raw == null || locked(a)) continue;
        const s = String(raw).trim();
        if (!s) { if (a in cells) { delete cells[a]; n++; } continue; }
        if (cells[a] === s) continue;
        cells[a] = s; n++;
        if (/%/.test(s) && !s.startsWith('=') && parseNumber(s) !== null) (fmt[a] ||= {}).f = 'pct';
      }
      for (const [a, f] of Object.entries(fmtMap || {})) { Object.assign(fmt[a] ||= {}, f); n++; }
      dirty = true; render();

      return n;
    },
    // Alt Toplam penceresindeki "Tamam" ile aynı işlem (olaysız): by/cols sütun harfleri, fn işlev kodu (9=Topla)
    subtotalAdd(by = 'B', fn = 9, cols = ['D']) {
      const t = tableAround();
      if (!t) return false;
      act = { r: t.hr + 1, c: COLS.indexOf(by) }; anchor = { ...act };
      applySubtotal(t.hr, COLS.indexOf(by), fn, cols.map((x) => COLS.indexOf(x)), true, true, true);
      return true;
    },
    subtotalRemove() { const n = removeSubtotals(); dirty = true; render(); return n; },
    outlineSet(level) { if (!subt) return false; subt.level = level; render(); return true; },
    // Filtre diyaloğunun sonucu gibi: colLetter sütununda yalnız keepTexts görünsün (olaysız)
    filterSet(colLetter, keepTexts, anchorAddr = null) {
      const p = anchorAddr ? parseAddr(anchorAddr) : act;
      const used = (r) => [...COLS].some((_, c) => cells[addr(r, c)]);
      const c = COLS.indexOf(colLetter);
      if (!p || c < 0 || !used(p.r)) return false;
      let hr = p.r; while (hr > 0 && used(hr - 1)) hr--;
      let r2 = hr; while (r2 + 1 < ROWS && used(r2 + 1) && !totalRow(r2 + 1)) r2++;
      let c2 = COLS.length - 1; while (c2 > 0 && !cells[addr(hr, c2)]) c2--;
      filt = { hr, r2, c2, allow: { [c]: new Set(keepTexts) } };
      render();
      return true;
    },
    filterClear() { if (!filt) return false; filt = null; render(); return true; },
    protectSet(pass) { prot = pass == null ? null : { pass: String(pass) }; dirty = true; render(); return true; },
  };
}
