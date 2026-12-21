import { student, get, put, school } from '../okul.js';
// Robo ile Kodlama: macera haritası ve bölüm ekranı
import { atolye } from './atolye.js';
import { LESSONS, WEEKS, isBonus } from './lessons/index.js';
import { renderStory, renderOrder, renderQuiz } from './acts.js';
import { renderGrid } from './board.js';
import { renderScratch } from './sahne/task.js';
import { renderGuide } from './guide.js';
import { renderSunum, hasSunum } from './sunum.js';
import { fromHome, maskot, roboSVG, play, confetti, prefs, save, pload as load, psave, pdelPrefix, profile, profiles, setProfile, removeProfile, esc } from './robo.js';
import { startIcons } from '../icons.js';

const $ = (s) => document.querySelector(s);
const mapEl = $('#map');
const lesEl = $('#lesson');
const crumb = $('#crumb');
const KEY = 'robo-ilerleme-v2';
const progress = load(KEY, {});
// Etkinliği değişen eski adımları yeniden aç, bitmiş ana bölümlerin kaydını koru.
const revised = {
  6: { revision: 2, firstChanged: 2, firstBonus: 7, introRevision: 1 },
  7: { revision: 2, firstChanged: 1, firstBonus: 9, introRevision: 1 },
  8: { revision: 3, firstChanged: 1, firstBonus: 6 },
  9: { revision: 3, firstChanged: 2, firstBonus: 7 },
  10: { revision: 3, firstChanged: 3, firstBonus: 5 },
  11: { revision: 3, firstChanged: 2, firstBonus: 5 },
  12: { revision: 3, firstChanged: 1, firstBonus: 5 },
  14: { revision: 2, firstChanged: 0, firstBonus: 8 },
};
for (const [no, { revision, firstChanged, firstBonus, introRevision }] of Object.entries(revised)) {
  const saved = progress[no];
  if (!saved || saved.revision >= revision) continue;
  const introDone = introRevision != null && saved.revision === introRevision;
  const first = saved.done || introDone ? firstBonus : firstChanged;
  for (const i of Object.keys({ ...saved.steps, ...saved.score })) {
    if (+i < first) continue;
    delete saved.steps[i];
    if (saved.score) delete saved.score[i];
  }
  saved.revision = revision;
  psave(KEY, progress);
}
// Yeniden sıralanan adımları eski sıra numarasından taşı. Yeni alıştırmalar
// tamamlanmış bölümlerin rozetini veya öğrencinin eski taslağını silmez.
const oldSteps = {
  14: [0,null,1,2,5,null,3,4,7,6,8,9,10],
  15: [0,null,null,null,null,null,5,1,2,3,4,6,7,8,9],
  16: [0,null,1,2,3,5,4,6,7,8],
  17: [0,1,2,3,6,7,4,5,8],
  18: [0,null,null,null,2,3,1,4,5,6,7,8],
  19: [0,1,2,3,6,4,5,7],
};
for (const lesson of LESSONS) {
  if (lesson.steps.some(s => s.previousIndex != null)) {
    oldSteps[lesson.no] = lesson.steps.filter((_, i) => !lesson.practiceOrder || lesson.practiceOrder[i] != null).map(s => s.previousIndex);
  }
}
function migrateSteps(no, order, version) {
  const saved = progress[no];
  if (!saved || saved[version]) return;
  for (const field of ['steps', 'score']) {
    const old = saved[field] || {};
    saved[field] = {};
    order.forEach((idx, i) => {
      if (idx != null && old[idx] != null) saved[field][i] = old[idx];
    });
  }
  saved[version] = true;
  psave(KEY, progress);
}
for (const [no, order] of Object.entries(oldSteps)) {
  migrateSteps(no, order, +no >= 21 ? 'scratchProjects' : 'scratchIntro');
}
for (const lesson of LESSONS) {
  if (lesson.practiceOrder) migrateSteps(lesson.no, lesson.practiceOrder, 'scratchPractice');
}
const rec = (no) => {
  const r = (progress[no] ||= { steps: {}, done: false, scratchIntro: true, scratchProjects: true, scratchPractice: true, revision: revised[no]?.revision });
  r.score ||= {};
  return r;
};
// Sertifika 8 haftalık programın sonunda verilir; ek bölümler programın dışındadır
const CORE = LESSONS.filter((l) => !l.extra && !l.game);
// Bölüm, ⭐ bonus olmayan adımların hepsi yapılınca biter
const reqIdx = (L) => L.steps.map((s, k) => (isBonus(s) ? -1 : k)).filter((k) => k >= 0);
const reqDone = (L) => reqIdx(L).every((k) => rec(L.no).steps[k]);
const wkLabel = (L) => (L.extra ? 'Ek bölüm' : `${L.week}. Hafta`);
const RENDER = { story: renderStory, order: renderOrder, quiz: renderQuiz, grid: renderGrid, scratch: renderScratch };
let cleanup = null;

function show(view) {
  document.body.dataset.view = view;
  mapEl.hidden = view !== 'map';
  document.body.classList.toggle('insunum', view === 'sunum');
  lesEl.hidden = view === 'map';
}

function route() {
  cleanup?.();
  cleanup = null;
  const sm = /^#sunum\/(\d+)(?:\/(\d+))?$/.exec(location.hash);
  if (sm && hasSunum(+sm[1] - 1)) {
    show('sunum');
    crumb.textContent = `${sm[1]}. Hafta · Sunum`;
    cleanup = renderSunum(lesEl, +sm[1] - 1, +(sm[2] || 0), (k) => { location.hash = `#sunum/${sm[1]}/${k}`; });
    return;
  }
  if (location.hash === '#ogretmen') { show('lesson'); crumb.textContent = 'Öğretmen kılavuzu'; renderGuide(lesEl); window.scrollTo(0, 0); lesEl.scrollTop = 0; return; }
  const m = /^#b(\d+)(?:\/(\d+|son))?$/.exec(location.hash);
  const L = m && LESSONS.find((l) => l.no === +m[1]);
  if (!L) showMap();
  else if (m[2] === 'son') showFinish(L);
  else showStep(L, Math.min(+(m[2] || 0), L.steps.length - 1));
  window.scrollTo(0, 0);
  mapEl.scrollTop = lesEl.scrollTop = 0;
}

function showMap() {
  show('map');
  crumb.textContent = '';
  lesEl.innerHTML = '';
  const resume = LESSONS.find(l=>l.no===progress.last?.no && !rec(l.no).done);
  const next = resume || LESSONS.find((l) => !rec(l.no).done && (!l.game || Object.keys(rec(l.no).steps).length)) || LESSONS[0];
  const started = !!resume || LESSONS.some((l) => Object.keys(rec(l.no).steps).length);
  const node = (l) => {
    const r = rec(l.no);
    const req = reqIdx(l);
    const n = r.done ? req.length : req.filter((k) => r.steps[k]).length;
    const st = Object.values(r.score).reduce((a, b) => a + b, 0);
    return `<li class="node${l.game ? ' game' : ''}${r.done ? ' done' : ''}" style="--c:${l.color}" data-steps="${l.steps.length}"><a href="#b${l.no}">
  <span class="nnum">${r.done ? '✓' : l.label}</span>
  <span class="ncard"><span class="nicon">${l.icon}</span><span class="ntxt">${l.game ? '<span class="game-tag">🎮 Oyun bölümü · 10–15 dk</span>' : ''}<b>${l.label}. ${l.title}</b><small>${l.desc}</small>
  <span class="nfoot"><span class="chip">Kavram: ${l.concept}</span><span class="nprog"><i style="width:${(n / req.length) * 100}%"></i></span><span class="ncount">${n}/${req.length}${st ? ` · ⭐${st}` : ''}</span></span></span></span>
</a></li>`;
  };
  const sunumBtn = (wi) => (hasSunum(wi) ? `<a class="btn wsun" href="#sunum/${wi + 1}" title="Tahtaya yansıtmak için haftanın özeti ve tarama testi">📽️ Sunum ve tarama testi</a>` : '');
  const nodes = WEEKS.map((w, wi) => `<li class="whead"><span>${w.extra ? 'Ek' : `${wi + 1}. Hafta`}</span>${w.title}<small>${w.extra ? 'hızlı bitirenler ve tekrar için' : '4 ders × 40 dk'}</small>${w.extra ? '' : sunumBtn(wi)}</li>${w.route.map(node).join('')}`).join('');
  mapEl.innerHTML = `<div class="mwrap">
<section class="hero">
  <div class="sbot wave">${roboSVG()}</div>
  <div class="htxt">
    <h1>${profile.name ? `Merhaba ${esc(profile.name)}! 👋` : 'Robo ile Kodlama Macerası'}</h1>
    <button type="button" class="btn" id="atolye">🎨 ${esc(load('robo-maskot',{})?.ad||'Robo')} · Robotumu tasarla</button>
    <p>Önce Robo'ya <b>adım adım komut</b> vererek algoritmanın sırlarını öğren; sonra Scratch gibi renkli bloklarla kendi animasyonlarını ve oyunlarını yap! <b>8 hafta, 32 bölüm</b>, aralarda <b>6 mini oyun</b> ve hızlı bitirenler için <b>ek bölümler</b> (bulmaca, müzik, oyunlar).</p>
    <a class="btn primary big" href="#b${next.no}${resume && Number.isInteger(progress.last.i) ? "/"+progress.last.i : ""}">${started ? 'Kaldığın yerden devam et' : 'Maceraya başla'} ▶</a>
    ${profile.name ? `<button type="button" class="link notme">Sen ${esc(profile.name)} değil misin? Değiştir</button>` : ''}
  </div>
</section>
<ol class="trail">${nodes}
</ol>
<section class="tnote">
  <h3>👩‍🏫 Öğretmen için <a class="btn primary gbtn" href="#ogretmen">📘 Öğretmen kılavuzu ve cevap anahtarı</a> <a class="btn gbtn" href="index.html#ozet">📊 Sınıf ilerleme özeti</a></h3>
  <p>Bölümler 8–12 yaş için sırayla tasarlandı: <b>sıralama → yön → dönüş → hata ayıklama → döngü → Scratch ile animasyon ve oyunlar</b>; hızlı bitirenler için ek bölümler (bulmaca, müzik, oyunlar) var. Ana bölümler birer ders saatidir. 🎮 oyunları tekrar için isteğe bağlıdır ve sertifikayı etkilemez. Önerilen akış: 5–10 dk bilgisayarsız sınıf oyunu (her bölümün sonunda öneri var), 25 dk ekranda görevler, 5 dk paylaşım.</p>
  <p>Adımlar arasında üstteki numaralı düğmelerle serbestçe geçebilirsiniz. İlerleme yalnızca bu tarayıcıda saklanır. <button type="button" class="link" id="resetAll">İlerlemeyi sıfırla</button></p>
</section></div>`;
  mapEl.querySelector('.notme')?.addEventListener('click', openPicker);
  $('#atolye').onclick=()=>atolye(()=>location.reload());
  if(student){$('#resetAll').parentElement.textContent='Çalışmaların sınıf profiline kaydedilir.';return;}
  $('#resetAll').onclick = () => {
    if (!confirm('Tüm bölümlerdeki ilerleme ve yazdığın kodlar silinsin mi? (Yalnızca seçili öğrencinin kayıtları silinir.)')) return;
    for (const k of Object.keys(progress)) delete progress[k];
    psave(KEY, progress);
    pdelPrefix('robo-taslak-');
    showMap();
  };
}

function lessonHead(L, i) {
  const r = rec(L.no);
  const dots = L.steps.map((s, k) => `<a class="dot${k === i ? ' cur' : ''}${r.steps[k] ? ' ok' : ''}${isBonus(s) ? ' bonus' : ''}" href="#b${L.no}/${k}" title="${k + 1}. adım${isBonus(s) ? ' (⭐ bonus, isteğe bağlı)' : ''}">${k + 1}</a>`).join('');
  return `<div class="lbar"><span class="ltag">${L.icon} ${L.label}. Bölüm</span><h2>${L.title}</h2><nav class="dots" aria-label="Adımlar">${dots}<a class="dot fin${i === 'son' ? ' cur' : ''}${r.done ? ' ok' : ''}" href="#b${L.no}/son" title="Bitiş">🏁</a></nav></div>`;
}

// Yalnız ders metni değişir. Öğrencinin seçtiği ad hiçbir zaman HTML olarak işlenmez.
function robotMetni(root, ad){
  if (!ad || ad==='Robo') return;
  function update(node){
    if(node.nodeType===3){
      if(!node.data.includes('Robo'))return;
      const next=node.data.replace(/\bRobo(?:['’](nun|ya|yu|yla|dan|da))?(?![a-zA-ZçğıöşüÇĞİÖŞÜ])/gu,
        (_,ek)=>ad+(ek?({nun:' adlı robotun',ya:' adlı robota',yu:' adlı robotu',yla:' adlı robotla',dan:' adlı robottan',da:' adlı robotta'})[ek]:''));
      if(next!==node.data)node.data=next;
    }else if(node.nodeType===1&&!node.matches('svg,textarea,input,script,style,code,[contenteditable]')){
      node.childNodes.forEach(update);
    }
  }
  update(root);
  const observer=new MutationObserver(events=>{for(const e of events)e.addedNodes.forEach(update)});
  observer.observe(root,{childList:true,subtree:true});
  return ()=>observer.disconnect();
}
function showStep(L, i) {
  if(student && (progress.last?.no!==L.no || progress.last?.i!==i)){progress.last={no:L.no,i};psave(KEY,progress);}
  show('lesson');
  crumb.textContent = `${wkLabel(L)} · ${L.label}. Bölüm`;
  const r = rec(L.no);
  const s = L.steps[i];
  const bonus = isBonus(s);
  // Bundan sonraki adımların hepsi bonus mu? Öyleyse burada bölüm biter, bonuslar isteğe bağlı
  const rest = L.steps.slice(i + 1);
  const lastReq = !bonus && rest.length > 0 && rest.every(isBonus);
  const nextHref = i + 1 < L.steps.length && !lastReq ? `#b${L.no}/${i + 1}` : `#b${L.no}/son`;
  const goText = nextHref.endsWith('son') ? 'Bitir 🏁' : 'Devam ▶';
  lesEl.innerHTML = `<div class="lwrap" style="--c:${L.color}">${lessonHead(L, i)}
  ${bonus ? '<p class="bonusnote">⭐ <b>Bonus görev:</b> isteyen yapar. Zor gelirse <b>Atla ▶</b> düğmesine basabilirsin.</p>' : ''}
  <div class="stage s-${s.type}"></div>
  <nav class="lnav"><a class="btn" href="${i > 0 ? `#b${L.no}/${i - 1}` : '#'}">◀ ${i > 0 ? 'Geri' : 'Harita'}</a><span class="nhint"></span>${lastReq ? `<a class="btn bonusgo" href="#b${L.no}/${i + 1}">⭐ Bonus görevler</a>` : ''}<button type="button" class="primary big go" aria-disabled="${!bonus}">${bonus ? goText.replace('Devam', 'Atla') : goText}</button></nav></div>`;
  const go = lesEl.querySelector('.go');
  const hint = lesEl.querySelector('.nhint');
  let ok = false;
  const done = (score) => {
    if (score && score > (r.score[i] || 0)) { r.score[i] = score; psave(KEY, progress); }
    if (ok) return;
    ok = true;
    if (!r.steps[i]) { r.steps[i] = true; psave(KEY, progress); }
    go.setAttribute('aria-disabled', 'false');
    go.textContent = goText;
    go.classList.add('ready');
    hint.textContent = '';
    lesEl.querySelector('.dot.cur')?.classList.add('ok');
  };
  go.onclick = () => {
    if (!ok && !bonus) {
      play('wrong');
      hint.textContent = s.type === 'grid' ? 'Önce Robo\'yu pile ulaştır 🔋' : s.type === 'scratch' ? (s.free ? 'Bitirince ✔ Bitirdim düğmesine bas 🙂' : s.noFlag ? 'Hedeflere bak ve kodunu tuşla veya tıklayarak dene.' : 'Önce hedeflerin hepsini ✅ yap, sonra 🏁 ile dene') : 'Önce bu görevi tamamla 🙂';
      go.classList.remove('shake'); void go.offsetWidth; go.classList.add('shake');
      return;
    }
    play('click');
    location.hash = nextHref;
  };
  if (r.steps[i]) done();
  cleanup = RENDER[s.type](lesEl.querySelector('.stage'), s, done, r.score[i], { L, i }) || null;
  if(L.no<=12 && s.type!=='scratch'){
    const stop=robotMetni(lesEl,maskot().ad), finish=cleanup;
    cleanup=()=>{stop?.();finish?.();};
    if(i===0 && s.type==='story'){
      const edit=document.createElement('button');
      edit.type='button';edit.className='btn dress';edit.textContent='🎨 Robotumu tasarla';
      edit.onclick=()=>atolye(()=>location.reload());
      lesEl.querySelector('.bubble')?.append(edit);
    }
  }
}

function showFinish(L) {
  show('lesson');
  crumb.textContent = `${wkLabel(L)} · ${L.label}. Bölüm`;
  const r = rec(L.no);
  // Bölüm, ⭐ bonus olmayan bütün adımları yapılınca “bitti” sayılır (öğretmen üstteki düğmelerle atlayabilir)
  if (reqDone(L)) { r.done = true; psave(KEY, progress); }
  const openBonus = L.steps.findIndex((s, k) => isBonus(s) && !r.steps[k]);
  const next = LESSONS[LESSONS.indexOf(L) + 1];
  const skip = next?.game && LESSONS[LESSONS.indexOf(next) + 1];
  lesEl.innerHTML = `<div class="lwrap" style="--c:${L.color}">${lessonHead(L, 'son')}
  <div class="stage finish">
    <div class="sbot dance">${roboSVG()}</div>
    <div class="badge"><span>${L.icon}</span><b>${L.label}. Bölüm tamam!</b></div>
    <h3>Tebrikler, harika bir programcısın! 🎉</h3>
    ${L.no === CORE.length ? certHTML() : ''}
    <div class="learned"><h4>Bu bölümde öğrendiklerin</h4><ul>${L.learned.map((x) => `<li>${x}</li>`).join('')}</ul></div>
    <div class="tnote"><h4>👩‍🏫 Sınıfta oynayın</h4><p>${L.teacher}</p></div>
    ${openBonus >= 0 ? `<p class="bonusinv">Hızlı mı bitirdin? <a class="btn bonusgo" href="#b${L.no}/${openBonus}">⭐ Bonus görevleri dene</a></p>` : ''}
    <div class="fbtns">${next ? `<a class="btn primary big" href="#b${next.no}">${next.extra && !L.extra ? '🎁 Ek bölümler: ' : ''}${next.icon} ${next.label}. ${next.game ? 'Oyun' : 'Bölüm'} · ${next.title} ▶</a>` : '<span class="soon-txt">🏆 Bütün bölümleri bitirdin!</span>'}${skip ? `<a class="btn big" href="#b${skip.no}">${skip.label}. derse geç ▶</a>` : ''}${L.game ? `<a class="btn big" href="#b${L.no}/${L.steps.length - 1}">↻ Tekrar oyna</a>` : ''}<a class="btn big" href="#">🗺 Haritaya dön</a></div>
  </div></div>`;
  play('win');
  confetti(110);
  const nameIn = lesEl.querySelector('.cname');
  if (nameIn) {
    const paintName = () => { lesEl.querySelector('.cert-name').textContent = nameIn.value.trim() || '……………………'; psave('robo-ad', nameIn.value); };
    nameIn.oninput = paintName;
    paintName();
    lesEl.querySelector('.cprint').onclick = () => { document.body.classList.add('pcert'); print(); document.body.classList.remove('pcert'); };
  }
}

// Son bölümün sonunda yazdırılabilir sertifika
function certHTML() {
  const total = CORE.reduce((n, l) => n + Object.values(rec(l.no).score).reduce((a, b) => a + b, 0), 0);
  const done = CORE.filter((l) => rec(l.no).done).length;
  if (done < CORE.length) {
    return `<div class="tnote"><h4>🏅 Sertifika</h4><p>Sertifikayı almak için önce <b>bütün ${CORE.length} bölümü</b> bitirmen gerekiyor. Şimdiye kadar <b>${done}/${CORE.length}</b> bölümü tamamladın. <a href="#">Haritaya dön</a> ve eksik bölümlere bak!</p></div>`;
  }
  const date = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  return `<div class="certwrap">
  <label class="cnamebox">Adın soyadın: <input class="cname" type="text" maxlength="40" value="${esc(load('robo-ad', '') || profile.name)}" placeholder="Adını yaz"></label>
  <div class="cert">
    <div class="cert-robo">${roboSVG()}</div>
    <div class="cert-t">🏅 Başarı Sertifikası</div>
    <div class="cert-name"></div>
    <p><b>Robo ile Kodlama</b> eğitiminin <b>${done}/${CORE.length}</b> bölümünü tamamlayarak algoritma, döngü, fonksiyon, koşul, değişken, klon, haber salma, soru-cevap ve oyun tasarımını öğrenmiştir.</p>
    <p class="cert-s">${total ? `Toplam ⭐ ${total} yıldız · ` : ''}${date}</p>
  </div>
  <button type="button" class="primary cprint">🖨 Sertifikayı yazdır</button>
</div>`;
}

// Üst çubuk: ses ve hız
const soundBtn = $('#soundBtn');
const speedBtn = $('#speedBtn');
const paint = () => {
  soundBtn.textContent = prefs.sound ? '🔊 Ses açık' : '🔇 Ses kapalı';
  speedBtn.textContent = prefs.fast ? '🐇 Hızlı' : '🐢 Yavaş';
};
soundBtn.onclick = () => { prefs.sound = !prefs.sound; save('robo-ses', prefs.sound); paint(); play('click'); };
speedBtn.onclick = () => { prefs.fast = !prefs.fast; save('robo-hizli', prefs.fast); paint(); play('click'); };
paint();

// --- öğrenci seçimi ---
const whoBtn = $('#who');
const pick = $('#pick');
whoBtn.textContent = profile.name ? `👤 ${profile.name}` : '👤 Öğrenci seç';
whoBtn.onclick = openPicker;

function choose(name) {
  setProfile(name);
  try { sessionStorage.setItem('robo-secildi', '1'); sessionStorage.setItem('ogrenci-ortak-oturum', '1'); } catch { /* yok say */ }
  location.hash = '';
  location.reload();
}

function openPicker(){school(pick,true,localPicker);}
function localPicker() {
  pick.hidden = false;
  pick.innerHTML = `<div class="pickbox" role="dialog" aria-label="Öğrenci seç">
  <div class="sbot wave">${roboSVG()}</div>
  <h2>Merhaba! Sen kimsin?</h2>
  <div class="plist">${profiles().map((n) => `<span class="pone"><button type="button" class="pname${n === profile.name ? ' cur' : ''}" data-n="${esc(n)}">${esc(n)}</button><button type="button" class="pdel" data-n="${esc(n)}" title="${esc(n)} kaydını sil">🗑</button></span>`).join('') || '<p class="mut">Henüz kimse yok. Adını yazıp ekle!</p>'}</div>
  <form class="padd"><input type="text" maxlength="24" placeholder="Adını yaz" aria-label="Adın"><button type="submit" class="primary">➕ Ekle ve başla</button></form>
  <div class="pfoot"><button type="button" class="link pguest">Misafir olarak devam et</button>${profile.name || !pick.dataset.first ? '<button type="button" class="link pclose">Kapat</button>' : ''}</div>
  <p class="mut">Her öğrencinin ilerlemesi ve kodları bu bilgisayarda ayrı saklanır.</p>
</div>`;
  pick.onclick = (e) => {
    const t = e.target;
    if (t === pick || t.classList.contains('pclose')) { pick.hidden = true; return; }
    if (t.classList.contains('pname')) choose(t.dataset.n);
    if (t.classList.contains('pguest')) choose('');
    if (t.classList.contains('pdel') && confirm(`“${t.dataset.n}” adlı öğrencinin bütün ilerlemesi ve kodları silinsin mi?`)) {
      removeProfile(t.dataset.n);
      if (!profile.name) { location.hash = ''; location.reload(); return; }
      openPicker();
    }
  };
  pick.querySelector('.padd').onsubmit = (e) => {
    e.preventDefault();
    const n = e.target.querySelector('input').value.trim().replace(/[<>":]/g, '');
    if (n) choose(n);
  };
  pick.querySelector('input').focus();
}

addEventListener('hashchange', route);
route();
// Bu oturumda henüz kimse seçilmediyse öğrenci seçimi sorulur
let asked = fromHome;
try { asked = asked || !!sessionStorage.getItem('robo-secildi'); } catch { /* yok say */ }
if (!asked) { pick.dataset.first = '1'; openPicker(); }

startIcons();
