import { extraJobs, prepareWeek, checkWeek, sheetIssue } from './hafta.js';
import { esc } from '../dialog.js';
import { deliverMail } from '../apps/mail.js';
import { jobs, SALES, seed, snapshot, checkFiles, checkSent, readDoc, rebuild } from './buro.js';

const skills = ['Dosya düzeni', 'Duyuru ve e-posta', 'Excel formülleri', 'Güvenli yazışma ve teklif', 'Grafik, sunu ve arşiv'];
export const pilotComplete = s => s?.days.length === 2 && !s.draft.files;
export function officeStatus(state) {
  if (!state) return '';
  const hints = state.days.reduce((total, d) => total + d.hints, state.hints);
  return 'Büro · ' + (state.days.length === 5 ? '5 gün tamamlandı' : pilotComplete(state) ? 'Tamamlandı' : 'Gün ' + (state.days.length + 1) + (state.days.length < 2 ? '/2' : '/5')) +
    ' · ' + hints + ' ipucu' + (state.issue ? ' · ' + state.issue : '');
}

export function mountOffice(desk, progress, guide, reveal, studentName) {
  const panel = document.createElement('section');
  panel.className = 'job-panel';
  guide.append(panel);
  const $ = s => panel.querySelector(s);
  let day, job, hints, issue, response, reminderSent, restored, timer, active = false;
  const flags = () => ({event:reminderSent, restored, spam:desk.mail?.mails.some(m => m.key === 'fake' && m.folder === 'spam')});
  const notice = message => {
    reveal();
    $('.job-feedback').textContent = message;
    $('.job-feedback').scrollIntoView({ block: 'nearest' });
  };
  function send(message, subject, quiet = false) {
    deliverMail(desk, { from: job.from, fromName: job.fromName, subject, body: message }, quiet);
  }
  function capture() {
    const draft = { files: snapshot(desk.fs), ...flags(), response };
    if (day >= 2) {
      const editor = day === 3 ? 'sheet' : day === 5 ? 'slides' : null;
      const work = editor && desk.wins.filter(w => w.app === editor).reverse().map(w => w.api.currentDraft()).find(Boolean);
      if (work) draft.editing = readDoc(work.content, work.fileName || '', work.folder || '');
      const word = desk.wins.filter(w => w.app === 'word').reverse().map(w => w.api.currentDraft()).find(Boolean);
      if (word) draft.word = readDoc(word.content, word.fileName || '', word.folder || '');
      const mail = desk.find('mail')?.api.currentDraft() || desk.mail.mails.find(m => m.folder === 'drafts');
      if (mail) {
        draft.mail = { ...mail, attachments: mail.attachments.map(a => readDoc(a.content, a.name)) };
      }
    }
    return draft;
  }

  function save() {
    clearTimeout(timer);
    timer = null;
    if (!active) return true;
    try {
      progress.pause(day, capture(), { hints, issue });
      $('.job-save').textContent = 'Bu cihazda kaydedildi';
      return true;
    } catch (err) {
      $('.job-save').textContent = 'Kayıt bekliyor';
      notice(err.message);
      return false;
    }
  }

  function schedule() {
    if (!active) return;
    $('.job-save').textContent = 'Kaydediliyor…';
    clearTimeout(timer);
    timer = setTimeout(save, 350);
  }

  function summary() {
    active = false;
    clearTimeout(timer);
    reveal();
    const { days } = progress.state();
    const count = days.length;
    const finished = count === 5;
    const title = finished ? 'İlk iş haftanız tamamlandı' : count === 2 ? 'İki iş günü tamamlandı' : count + '. gün tamamlandı';
    const reply = count === 1 ? 'Ahmet Yılmaz · Yedi belge de doğru yerde. Yarın satış toplantısını hazırlayacağız.' :
      count === 2 ? 'Zeynep Kaya · Duyuru ulaştı. Word kopyasını da buldum. Elinize sağlık!' : extraJobs[count-3].ok;
    const notice = days[1]?.notice;
    panel.innerHTML = `<div class="job-head">YILDIZ TİCARET · BÜRO</div>
      <h2>${title}</h2><p>${reply}</p>
      ${days.map(d => `<p class="job-ok">✓ ${skills[d.day-1]} · ${d.hints} ipucu</p>`).join('')}
      ${notice ? `<details><summary>Teslim ettiğim duyuru</summary><p>${esc(notice.name)}</p><p style="white-space:pre-wrap">${esc(notice.text)}</p></details>` : ''}
      ${finished ? '<button class="primary" data-print>Başarı belgesini yazdır</button>' :
        `<button class="primary" data-next>${count+1}. güne başla${count===2 ? ' · Önizleme' : ''} →</button>`}
      <a href="#">Derslere dön</a>`;
    if (!finished) $('[data-next]').onclick = () => start(true);
    else $('[data-print]').onclick = () => {
      const paper = document.createElement('article');
      paper.className = 'job-paper';
      paper.innerHTML = `<header>★ YILDIZ TİCARET  ·  İŞ HAYATI SİMÜLASYONU</header>
        <h1>Başarı Belgesi</h1><h2>${esc(studentName || 'Misafir kursiyer')}</h2>
        <p>Beş günlük sanal büro çalışmasının tüm teslimlerini başarıyla tamamladı.</p>
        <h3>Beceri karnesi</h3>${days.map(d=>`<p>${d.day}. gün · ${skills[d.day-1]} <b>✓ Tamamlandı · ${d.hints} ipucu</b></p>`).join('')}
        <footer>${new Date(days[4].completed).toLocaleDateString('tr-TR')} · Eğitim amaçlı simülasyon belgesi</footer>`;
      document.getElementById('printCard').replaceChildren(paper);
      try { window.print(); } finally { paper.remove(); }
    };
    guide.scrollTop = 0;
  }

  function submit(result) {
    if (!active) return;
    if (!result.ok) {
      issue = result.issue;
      response = result.message;
      send(response, 'Teslim hakkında');
      notice(response);
      save();
      return;
    }
    try {
      progress.complete(day, result);
      send(job.ok || (day === 1 ? 'Belgeler tamam, teşekkürler!' : 'Duyuru ulaştı. Teşekkürler!'), 'Teslim onayı');
      summary();
    } catch (err) { notice(err.message); }
  }

  function reminder(quiet = false) {
    send(job.reminder || (day === 1 ? 'Toplantı takvimini yarın Zeynep Hanım kullanacak. Toplantılar klasöründe olduğuna özellikle dikkat edin.' :
      'Duyuru sadece satış ekibine gidecek. Göndermeden önce alıcıyı ve PDF sürümünü kontrol edin.'), 'Kısa bir hatırlatma', quiet);
  }

  function onEvent(ev) {
    if (!active) return;
    if (day >= 2 && ev.type === 'mail-send') {
      const mail = desk.mail.mails.find(m => m.id === ev.id);
      submit(day === 2 ? checkSent(desk.fs,mail) : checkWeek(day,mail,flags()));
      return;
    }
    if (day === 4 && ev.type === 'fs' && ev.op === 'restore' && ev.name === 'Teklif.docx') restored = true;
    const trigger = [false, ev.type === 'fs' && desk.fs.children('desktop').length <= 4,
      ev.type === 'doc-pdf', ev.type === 'xl-save', restored, ev.type === 'ppt-save'][day];
    if (!reminderSent && trigger) {
      const error = day === 3 && sheetIssue(desk.fs.find(ev.folder,ev.name)?.content?.cells,24);
      if (error) {
        response = error;
        issue = 'İlk hesaplama';
        notice(error);
      } else {
        reminderSent = true;
        reminder();
        if (day === 3) {
          issue = 'Adet düzeltmesi';
          response = '';
          $('.job-revision').textContent = job.reminder;
          notice('');
        }
      }
    }
    if (/^(fs|doc-|xl-|ppt-|mail-|app-close)/.test(ev.type)) schedule();
  }

  function start(preview = false) {
    active = false;
    clearTimeout(timer);
    delete desk.officeChart;
    desk.reset();
    const state = progress.state();
    const draft = state.draft;
    day = state.days.length + 1;
    if (day > 5 || (pilotComplete(state) && !preview)) return summary();
    job = jobs[day - 1] || extraJobs[day - 3];
    const tools = [['explorer','Dosyalar'], day === 3 ? ['sheet','Excel'] : day === 5 ? ['slides','Sunu'] : ['word','Word'], ['mail','E-posta']];
    restored = draft.restored;
    hints = state.hints;
    issue = state.issue;
    reminderSent = draft.event;
    response = draft.response || '';
    panel.innerHTML = `<div class="job-head">YILDIZ TİCARET · GÜN ${day} / ${day > 2 ? "5 · ÖNİZLEME" : "2"}</div>
      <h2>${job.subject}</h2><b>${job.fromName}</b> · ${job.role}
      <p>${job.body}</p>${day >= 2 ? '<p class="job-address">' + (job.to || SALES) + '</p>' : ''}
      <div class="job-tools">${tools.map(([app, label]) => `<button data-tool="${app}">${label}</button>`).join('')}</div>
      <div class="job-revision" role="status"></div>
      <div class="job-feedback" role="status"></div>
      ${day === 1 ? '<button class="primary" data-submit>İşi teslim et</button>' : '<small>E-postayı gönderdiğinizde teslim kontrol edilir.</small>'}
      <div class="job-help"></div><button data-hint>İpucu</button>
      <button data-exit>Kaydet ve çık</button><button data-reset>Bu günü baştan başlat</button>
      <small class="job-save" role="status"></small>
      <small>Alıştırma ortamı · Gerçek kişisel bilgi girmeyin.</small>`;
    $('[data-reset]').onclick = () => {
      if (!confirm('Bu günün çalışmaları silinsin mi? Tamamlanan günler korunur.')) return;
      try { progress.restart(day); start(); } catch (err) { notice(err.message); }
    };
    $('[data-exit]').onclick = () => { if (save()) location.hash = ''; };
    try { seed(desk.fs, day, draft); }
    catch { notice('Taslak açılamadı. Bu günü baştan başlatabilirsiniz.'); return; }
    desk.mail = { mails: [], unsub: [], signature: '', storageBase: 0, contacts: [
      { name: 'Satış Ekibi', email: SALES }, { name: 'Tüm Personel', email: 'personel@yildizticaret.ornek' },
    ] };
    if (day > 2) prepareWeek(desk,day,state);
    else send(job.body, job.subject, true);
    if (day === 3 && reminderSent) $('.job-revision').textContent = job.reminder;
    if (reminderSent) reminder(true);
    if (response) send(response, 'Teslim hakkında', true);
    $('.job-feedback').textContent = response;
    for (const btn of panel.querySelectorAll('[data-tool]')) btn.onclick = () => {
      const app = btn.dataset.tool;
      if (app === 'word') desk.open(app);
      else desk.launchApp(app);
    };
    if (day === 1) $('[data-submit]').onclick = () => submit(checkFiles(desk.fs));
    function showHints() {
      $('.job-help').innerHTML = job.hints.slice(0, Math.min(3, hints)).map(h => '<p>' + esc(h) + '</p>').join('');
      $('[data-hint]').textContent = hints >= 3 ? 'Tüm ipuçları açık' : 'İpucu ' + (hints + 1) + ' / 3';
      $('[data-hint]').disabled = hints >= 3;
    }
    showHints();
    $('[data-hint]').onclick = () => { hints++; showHints(); save(); $('.job-help').lastElementChild.scrollIntoView({ block: 'nearest' }); };
    if (draft.word) {
      const w = draft.word;
      const existing = desk.fs.find(w.folder, w.name);
      desk.open('word', { officeDraft: { html: rebuild(w).html, node: existing?.id } });
    }
    if (draft.editing) {
      const d = draft.editing;
      desk.open(d.cells ? 'sheet' : 'slides', {node:desk.fs.find(d.folder,d.name)?.id, officeDraft:true, data:rebuild(d)});
    }
    if (draft.mail) {
      const m = draft.mail;
      desk.open('mail').api.compose({ to: m.to, cc: m.cc, bcc: m.bcc, subject: m.subject, text: m.body,
        attachments: m.attachments.map(a => ({ name: a.name, content: rebuild(a) })) });
    }
    active = true;
    guide.scrollTop = 0;
    save();
  }
  start();
  desk.root.addEventListener('input', schedule);
  window.addEventListener('pagehide', save, true);
  return { onEvent, save, close() {
    if (active && !save() && !confirm('Son değişiklikler kaydedilemedi. Kaydetmeden çıkmak istiyor musunuz?')) return false;
    active = false;
    clearTimeout(timer);
    window.removeEventListener('pagehide', save, true);
    desk.root.removeEventListener('input', schedule);
    panel.remove();
    delete desk.officeChart;
    desk.reset();
    return true;
  } };
}
