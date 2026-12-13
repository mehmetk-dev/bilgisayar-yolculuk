// Öğretmen kılavuzu: haftalık plan, sınıf etkinlikleri ve cevap anahtarı (yazdırılabilir)
import { WEEKS, LESSONS, isBonus } from './lessons/index.js';
import { hasSunum } from './sunum.js';
import { codePic } from './board.js';
import { BLOCKS, CATS, KEYS, SOUNDS, NOTES, COLORS } from './sahne/blocks.js';
import { BACKDROPS } from './sahne/costumes.js';
import { esc } from './robo.js';
import { yonelme } from './sahne/editor.js';

const TYPE = { story: ['📖', 'Anlatım'], order: ['🧩', 'Sıralama'], quiz: ['❓', 'Soru'], grid: ['🤖', 'Robo görevi'], scratch: ['🐱', 'Sahne görevi'] };
const OPS = { '+': '+', '-': '−', '*': '×', '/': '÷' };
const REP = { x: 'x konumu', y: 'y konumu', dir: 'yön', mx: 'fare x', my: 'fare y', answer: 'cevap', timer: 'zamanlayıcı' };

// Bir değeri okunur yazıya çevirir: (rastgele 1 ile 6 arası), <Kedi’ye dokunuyor mu?> …
function fmt(v) {
  if (v == null) return '…';
  if (typeof v !== 'object') return esc(v);
  if (v.k) {
    if (v.k === 'touch') return `&lt;${esc(yonelme(v.o))} dokunuyor mu?&gt;`;
    if (v.k === 'key') return `&lt;${KEYS[v.key]} tuşuna basılı mı?&gt;`;
    if (v.k === 'mouse') return '&lt;fare tıklandı mı?&gt;';
    if (v.k === 'cmp') return `&lt;${fmt(v.a)} ${esc(v.op)} ${fmt(v.b)}&gt;`;
  }
  if (v.r === 'rand') return `(rastgele ${fmt(v.a)} ile ${fmt(v.b)} arası)`;
  if (v.r === 'op') return `(${fmt(v.a)} ${OPS[v.o]} ${fmt(v.b)})`;
  if (v.r === 'join') return `(birleştir ${fmt(v.a)} ${fmt(v.b)})`;
  if (v.r === 'var') return `(${esc(v.v)})`;
  return `(${REP[v.r] || v.r})`;
}

function argText(op, k, v) {
  const type = BLOCKS[op].args[k][0];
  if (typeof v === 'object' && v) return fmt(v);
  if (type === 'key') return KEYS[v];
  if (type === 'sound') return SOUNDS[v];
  if (type === 'note') return NOTES[v];
  if (type === 'color') return COLORS[v];
  if (type === 'backdrop') return BACKDROPS[v]?.name;
  if (type === 'costume') return `${v}. kostüm`;
  if (type === 'clonesrc' && v === 'kendim') return 'kendim';
  return `[${esc(v)}]`;
}

// Kısa yazımlı Scratch betiğini satır satır yazar
function scriptLines(spec, depth = 0, out = []) {
  for (const b of spec) {
    const [op, ...rest] = b;
    const def = BLOCKS[op];
    const keys = Object.keys(def.args || {});
    const text = def.text.replace(/\{(\w+)\}/g, (_, k) => argText(op, k, rest[keys.indexOf(k)] ?? def.args[k][1]));
    out.push(`<div class="gl" style="--d:${depth};--k:${CATS[def.cat].color}">${text}</div>`);
    const after = rest.slice(keys.length);
    if (def.kind === 'c' || def.kind === 'c2') {
      scriptLines(after[0] || [], depth + 1, out);
      if (def.kind === 'c2') { out.push(`<div class="gl" style="--d:${depth};--k:${CATS[def.cat].color}">değilse</div>`); scriptLines(after[1] || [], depth + 1, out); }
    }
  }
  return out;
}

function answer(s) {
  if (s.type === 'grid' && s.sol) return codePic(s.sol, s.fnSol || s.fnPreset, s.fnName);
  if (s.type === 'quiz') return `<p>✅ ${s.opts[s.a]}</p>`;
  if (s.type === 'order') return `<ol>${s.items.map(([i, t]) => `<li>${i} ${t}</li>`).join('')}</ol>`;
  if (s.type === 'scratch' && s.sol) {
    return Object.entries(s.sol).map(([name, scripts]) => `<div class="gsp"><b>${esc(name)}</b>${scripts.map((sc) => `<div class="gscript">${scriptLines(sc).join('')}</div>`).join('')}</div>`).join('')
      + (s.free ? '<p class="mut">Serbest görev: bu sadece bir örnek; hedef listesindeki şartları sağlayan her çözüm kabul edilir.</p>' : '');
  }
  return '';
}

// Adım numarası değişse bile aynı alıştırmaya dön.
const review = [
  [14, 'kesfet-x', 'Sağa giderken hangi sayı değişiyor?', 'X’i bulup Y’nin sabit kaldığını göstersin.'],
  [15, 'ok-0--80', 'Asansörü iki kez aşağı indirirsen Y kaç olur?', 'İki kez 40 azalınca -80 olduğunu açıklasın.'],
  [16, 'iki-poz', 'Bekleme bloğunu döngünün dışına koyarsan ne görürsün?', 'İki pozu ayrı ayrı göstermek için beklemeyi döngüye taşısın.'],
  [17, 'iki-bayrak', 'Balık konuşurken nasıl yüzüyor?', 'Aynı bayrakla başlayan iki kodu bulsun.'],
  [19, 'basili', 'Tuşu bırakınca kedi neden duruyor?', 'Döngünün sürdüğünü, koşulun artık sağlanmadığını anlatsın.'],
  [21, 'esit', 'Zil beşinci tıklamada çalsın. Neyi değiştirirsin?', 'Puan artışına dokunmadan karşılaştırılan sayıyı değiştirsin.'],
  [22, 'sayi-sec', 'Zar iki kez 4 gösterebilir mi?', 'Aynı sayının yeniden gelebileceğini söylesin.'],
  [23, 'bekle', 'Zil çalarken kedi neden bekliyor?', 'Gönderen ve haberi alan kuklanın kodlarını göstersin.'],
  [26, 'can-azalt', 'Elmayı kaçırınca hangi kutu değişiyor?', 'Canı azaltan bloğu yere düşme koşulunun içinde bulsun.'],
  [27, 'sola-uc', 'Göktaşı neden alçalmıyor?', 'X azalırken Y’nin değişmediğini göstersin.'],
  [29, 'ikinci-soru', 'İlk soruya yanlış cevap verirsen ikinci soru gelir mi?', 'İkinci soruyu ilk koşulun dışına yerleştirsin.'],
  [30, 'ilk-sayi', 'İkinci cevaptan sonra birinci sayı nerede?', 'İlk cevabı ikinci sorudan önce saklasın.'],
  [31, 'tek-tane', 'Kar tanesi durunca neden hâlâ görünüyor?', 'Döngüyü bitirmekle kopyayı silmek arasındaki farkı anlatsın.'],
];

export function renderGuide(el) {
  const practice = review.map(([no, id, question, goal]) => {
    const lesson = LESSONS.find(l => l.no === no);
    const i = lesson.steps.findIndex(s => s.draftId === id);
    return `<tr><td><a href="#b${no}/${i}">${no}. ${lesson.steps[i].title}</a></td><td>${question}</td><td>${goal}</td></tr>`;
  }).join('');
  const weeks = WEEKS.map((w, wi) => {
    const lessons = w.route.map((L) => `<section class="glesson" style="--c:${L.color}">
  <h3>${L.icon} ${L.label}. ${L.title} <small>Kavram: ${L.concept} · ${L.steps.filter((s) => !isBonus(s)).length} adım${L.steps.some(isBonus) ? ` + ${L.steps.filter(isBonus).length} ⭐ bonus` : ''} · ${L.game ? '🎮 10–15 dk · isteğe bağlı' : '~40 dk'}</small></h3>
  <p>${L.desc}</p>
  <div class="gcols">
    <div><h4>Öğrenme kazanımları</h4><ul>${L.learned.map((x) => `<li>${x}</li>`).join('')}</ul></div>
    <div><h4>Sınıf etkinliği (bilgisayarsız)</h4><p>${L.teacher}</p></div>
  </div>
  <h4>Adımlar ve cevap anahtarı</h4>
  <ol class="gsteps">${L.steps.map((s) => {
    const a = answer(s);
    return `<li><span class="gtype" title="${TYPE[s.type][1]}">${TYPE[s.type][0]}</span> ${s.title}${isBonus(s) ? ' <small class="mut">(isteğe bağlı)</small>' : ''}${a ? `<details><summary>Cevap</summary><div class="gans">${a}</div></details>` : ''}</li>`;
  }).join('')}</ol>
</section>`).join('');
    return `<section class="gweek"><h2><span>${w.extra ? 'Ek' : `${wi + 1}. Hafta`}</span> ${w.title}${!w.extra && hasSunum(wi) ? ` <a class="btn gsun" href="#sunum/${wi + 1}">📽️ Sunum ve tarama testi</a>` : ''}</h2>${w.extra ? '<p class="mut">Ek bölümler 8 haftalık programın dışındadır: hızlı bitirenler, tekrar ya da ek ders saati için. İlerleme numaraları (ve sertifika) etkilenmez.</p>' : ''}${lessons}</section>`;
  }).join('');

  el.innerHTML = `<div class="guide">
  <div class="ghead">
    <h1>📘 Öğretmen Kılavuzu</h1>
    <p>Robo ile Kodlama: 8–12 yaş · ${WEEKS.filter((w) => !w.extra).length} hafta · ${LESSONS.filter((l) => !l.extra && !l.game).length} bölüm (+ ${LESSONS.filter(l => l.game).length} mini oyun ve ${LESSONS.filter((l) => l.extra).length} ek bölüm) · haftada bir gün, 4 ders × 40 dakika.</p>
    <div class="gbtns"><a class="btn" href="#">🗺 Haritaya dön</a><button type="button" class="btn gopen">Bütün cevapları aç</button><button type="button" class="primary gprint">🖨 Yazdır</button></div>
  </div>
  <section class="gplan">
    <h2>Önerilen ders akışı (40 dk)</h2>
    <ol><li><b>5–10 dk</b> Bölümün sonundaki bilgisayarsız sınıf etkinliği ile kavramı tanıtın.</li><li><b>25 dk</b> Öğrenciler adımları kendi hızlarında yapsın. Hızlı bitirenler ⭐ bonus görevlere geçsin; bonuslar isteğe bağlıdır, bölüm onlarsız da biter (zorlanan öğrenci “Atla ▶” ile geçebilir).</li><li><b>5 dk</b> Paylaşım: “Hangi görev zordu, nasıl çözdünüz?”</li></ol>
    <p><b>İpuçları:</b> Her öğrenci başta kendi adını seçmeli (sağ üstte 👤); ilerlemesi ve kodları o bilgisayarda ayrı saklanır. Numaralı adım düğmeleriyle istediğiniz adıma geçebilirsiniz. Gerçek Scratch'ten farklı olarak burada 🏁 sahneyi başa alır.</p>
    <p><b>📽️ Haftalık sunum:</b> Haritada her haftanın başlığındaki <b>Sunum ve tarama testi</b> düğmesi tahtaya yansıtmak içindir: haftanın kavramları, “bu hafta öğrendiklerimiz” ve sınıfça hep birlikte cevaplanan tarama soruları. Ok tuşları ya da sunum kumandasıyla ilerler, <b>F</b> tam ekran, <b>Enter</b> cevabı gösterir.</p>
    <table class="gtable"><thead><tr><th>Hafta</th><th>Konu</th><th>Bölümler</th></tr></thead><tbody>${WEEKS.map((w, wi) => `<tr><td>${w.extra ? 'Ek' : wi + 1}</td><td>${w.title}</td><td>${w.lessons.map((l) => `${l.no}. ${l.title}`).join(' · ')}</td></tr>`).join('')}</tbody></table>
    <h2>Scratch’te hangi adımı tekrar edelim?</h2>
    <p>Önce soruyu sorun. Öğrenci tahminini söylesin, ardından bağlantıdaki görevi çalıştırıp sonucu göstersin. Sonraki adıma geçmeden bir sayıyı değiştirip yeniden denemesini isteyin.</p>
    <table class="gtable"><thead><tr><th>Alıştırmayı aç</th><th>Çocuğa sor</th><th>Beklenen açıklama veya uygulama</th></tr></thead><tbody>${practice}</tbody></table>
  </section>
  ${weeks}
</div>`;
  el.querySelector('.gprint').onclick = () => print();
  el.querySelector('.gopen').onclick = (e) => {
    const all = [...el.querySelectorAll('.gsteps details')];
    const open = !all.every((d) => d.open);
    all.forEach((d) => { d.open = open; });
    e.target.textContent = open ? 'Cevapları kapat' : 'Bütün cevapları aç';
  };
}
