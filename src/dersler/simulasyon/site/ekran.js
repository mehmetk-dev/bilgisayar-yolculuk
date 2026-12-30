import { practiceSummary } from '../gun-secimi.js';
import { esc } from '../../dialog.js';
import { deliverMail } from '../../apps/mail.js';
import { snapshot, seed, rebuild, readDoc } from '../buro.js';
import * as siteJobs from './gunler.js';
import * as financeJobs from '../muhasebe/gunler.js';
import * as finance from '../muhasebe/defter.js';
import { review,prepare,assess,chart } from './teslim.js';
import { verifySheet } from './tablolar.js';
import { units,residents,dates,feeFor,money } from './defter.js';

import * as site from './defter.js';
import * as hotel from '../otel/defter.js';
import * as hotelJobs from '../otel/gunler.js';

import * as officeJobs from '../devam/buro.js';
import * as marketJobs from '../devam/magaza.js';
import {office,market} from '../devam/defter.js';

const programs={
  buro:{jobs:officeJobs,book:office,brand:'Yıldız Ticaret',label:'Büro',role:'Büro personeli',station:'Büro masası',manager:'Ahmet Yılmaz',tabs:['İş takip defteri','Proje hesabı']},
  magaza:{jobs:marketJobs,book:market,brand:'Çınar Market',label:'Mağaza',role:'Mağaza sorumlusu',station:'Mağaza masası',manager:'Selin Akın',tabs:['Stok kartı','Kasa']},
  site:{jobs:siteJobs,book:site,brand:'Çamlık Sitesi',label:'Site',role:'Apartman ve site yöneticisi',station:'Yönetim masası',manager:'Çamlık Yönetim Kurulu',start:feeFor,tabs:['Daireler','Kasa']},
  muhasebe:{jobs:financeJobs,book:finance,brand:'Ufuk Ofis',label:'Ön muhasebe',role:'Ön muhasebe',station:'Muhasebe masası',manager:'Ufuk Ofis · Finans müdürü',start:finance.openingFor,tabs:['Cari hesaplar','Hareketler']},
  otel:{jobs:hotelJobs,book:hotel,brand:'Mavi Kıyı Otel',label:'Resepsiyon',role:'Otel resepsiyonu',station:'Resepsiyon masası',manager:'Mavi Kıyı · Ön büro müdürü',start:hotel.rateFor,tabs:['Oda takvimi','Kasa']}
};

const week = day=>Math.floor((day-1)/5);
const hintCount = days=>days.reduce((n,d)=>n+d.hints,0);
export function siteStatus(s,key='site') {
  if (!s) return '';
  return programs[key].label+' · '+(s.days.length===20?'20 gün tamamlandı':'Gün '+(s.days.length+1)+'/20')+' · '+(hintCount(s.days)+s.hints)+' ipucu'+(s.issue?' · '+s.issue:'');
}
function table([header,...rows]) {
  const row = (r,tag)=>'<tr>'+r.map(x=>'<'+tag+'>'+esc(x)+'</'+tag+'>').join('')+'</tr>';
  return '<div class="cm-scroll"><table><thead>'+row(header,'th')+'</thead><tbody>'+rows.map(r=>row(r,'td')).join('')+'</tbody></table></div>';
}
function history(days,weeks,titles) {
  return weeks.map((w,i)=>'<h3>'+(i+1)+'. hafta · '+w+'</h3>'+titles.slice(i*5,i*5+5).map((t,j)=>{
    const n = i*5+j;
    return '<p>'+(days[n]?'✓ ':n===days.length?'▶ ':'○ ')+(n+1)+'. '+t+(days[n]?' · '+days[n].hints+' ipucu':'')+'</p>';
  }).join('')).join('');
}
export function mountMonth(desk,progress,guide,reveal,name,key) {
  const accounting=key==='muhasebe', lodging=key==='otel';
  const {jobs,book,brand,role,station,manager,tabs,start:initialValue}=programs[key];
  const {assignment,titles}=jobs;
  const {board,ledger,weeks}=book;
  const heading=brand.toLocaleUpperCase('tr');
  const outflow=key==='site'||key==='buro'?'Gider':'Çıkış';
  const liquid=key==='buro'?'Proje bakiyesi':accounting?'Nakit':'Kasa';
  const panel = document.createElement('section');
  panel.className='job-panel camlik '+key;
  guide.append(panel);
  const $ = s=>panel.querySelector(s);
  const fs = desk.fs;
  let active=false,timer,day,days,l,job,state,hints,issue,tab,root,weekStart;
  const openingDay=()=>accounting && day===1;
  const deferSheet = ()=>openingDay() || day>=18 || (lodging && day===6);
  const current = ()=>assignment(day,l,state.answers[2],state.revised);
  const notify = message=>{
    reveal();
    $('.job-feedback').textContent=message;
    $('.job-feedback').scrollIntoView({block:'nearest'});
  };
  const send = (subject,body,quiet=false)=>deliverMail(desk,{from:board,fromName:manager,subject,body},quiet);
  function save() {
    clearTimeout(timer);
    if (!active) return true;
    try {
      const draft = {files:snapshot(fs),[key]:state};
      for (const [app,key] of [['word','word'],['sheet','table'],['slides','editing']]) {
        const d = desk.wins.filter(w=>w.app===app).reverse().map(w=>w.api.currentDraft()).find(Boolean);
        if (d) draft[key]=readDoc(d.content,d.fileName||'',d.folder||'');
      }
      const m = desk.find('mail')?.api.currentDraft() || desk.mail.mails.find(m=>m.folder==='drafts');
      if (m) draft.mail={...m,attachments:m.attachments.map(a=>readDoc(a.content,a.name))};
      progress.pause(day,draft,{hints,issue});
      $('.job-save').textContent=progress.practice ? '' : 'Bu cihazda kaydedildi';
      return true;
    } catch(e) {
      $('.job-save').textContent='Kayıt bekliyor';
      notify(e.message);
      return false;
    }
  }
  function schedule() {
    if (!active) return;
    clearTimeout(timer);
    timer=setTimeout(save,350);
  }
  function dashboard() {
    if (desk.find('workshop')) return desk.launchApp('workshop');
    desk.open('workshop',{title:brand+' · '+station,mount(el){
      root=el;
      root.className='cm-desk '+key;
      render();
    }});
  }
  function instructions() {
    const {to,bcc,attachments}=job.out;
    const lines=[job.work];
    if (job.sheet) lines.push('Excel’de her sonucu kaynak hücrelere bağlı bir formülle hesaplayın.');
    if (job.pending) return [...lines,'İlk PDF’yi hazırlayın ve çalışmayı kontrol edin. Yeni talep gelene kadar e-posta göndermeyin.'];
    lines.push(
      'Kime → '+to, 'Bilgi → Boş bırakın', 'Gizli → '+(bcc.join('; ')||'Boş bırakın'),
      'Konu → İşi özetleyen kısa bir başlık yazın.',
      'Mesaj → '+job.change,
      'İstenen bilgileri “Mesajınızı buraya yazın” alanına kendi cümlelerinizle yazın. Yalnızca konuya veya eke yazmak yetmez.',
      'Ek → '+(attachments.join(' + ').toUpperCase()||'Yok'));
    return lines;
  }
  function deliveryGuide() {
    return (state.revised?'<b>Güncel talep · Teslimde aşağıdaki yeni bilgileri kullanın.</b>':'')+
      instructions().map(line=>'<div>'+esc(line)+'</div>').join('');
  }
  function render() {
    const opening=openingDay();
    const openingHelp=[
      'Eski kasa listesinden bugünkü kasa sayımını çıkarın.',
      'Banka ekstresi ile kasada sayılan parayı toplayın.',
      '“Bize ödeyecek” yazan müşteri tutarlarını toplayın.',
      '“Biz ödeyeceğiz” yazan satırdaki tutarı girin.'
    ];
    const controls = job.fields.map(({label,choices,description},i)=>{
      const value = state.answers[i]||'';
      const input = choices ? '<select><option value="">Seçin…</option>'+choices.map(c=>'<option '+(value===c?'selected':'')+'>'+esc(c)+'</option>').join('')+'</select>'
        : '<input maxlength="50" autocomplete="off" value="'+esc(value)+'">';
      const help=opening?openingHelp[i]:description;
      return '<label><span>'+esc(label)+'</span>'+
        (state.reviewed?'<strong>'+esc(value)+'</strong>':
          (help?'<small>'+esc(help)+'</small>':'')+input)+'</label>';
    }).join('');
    const roomPanel=lodging && job.pick!=null && !state.reviewed
      ? '<h3>'+esc(job.fields[job.pick].label)+' · vardiya başı</h3><p>Oda kartları sabah durumunu, takvim o geceki konaklamayı gösterir. Çıkış günü gece sayısına eklenmez.</p><div class="hotel-rooms">'+hotel.rooms.map(id=>{
          const status=hotel.shiftStatus(l,id);
          return '<button data-room="'+id+'" aria-pressed="'+(state.answers[job.pick]===id)+'"><b>'+id+'</b> '+hotel.roomType(id)+'<small>'+status+'</small></button>';
        }).join('')+'</div>':'';
    const closing=day>=19;
    const intro=opening && !state.reviewed;
    const screens = [
      ()=>(intro?'':'<h2>'+job.title+'</h2><p>'+job.brief+'</p>')+(state.revised?'<b>İlk talep · Değişiklik öncesi kayıt</b>':'')+
        (intro?'<div class="opening-entry"><section><h3>1. Devir belgelerini okuyun</h3>':'')+table(intro?job.source.map(([name,tl,note])=>[name,tl.toLocaleString('tr-TR'),note]):job.source)+roomPanel+
        (intro?'</section><section>':'')+'<h3>'+(intro?'2. Tutarları TL olarak girin':state.revised?'İlk inceleme · Eski bilgiler':state.reviewed?'✓ Onaylanan inceleme':'İnceleme formu')+'</h3><form><div class="cm-fields">'+controls+'</div>'+
        (state.reviewed?'<div class="job-revision">'+deliveryGuide()+'</div>':'<p role="alert"></p><button>İncelemeyi onayla →</button>')+'</form>'+(intro?'</section></div>':''),
      book.details?()=>book.details(l,table):lodging?()=>hotel.schedule(l,table,weekStart):accounting?()=>'<h2>Cari hesaplar</h2>'+(closing?'':'<p>Alacak '+money(l.ar)+' · Borç '+money(l.ap)+'</p>')+table([['Cari','Tür','Toplam','Kapanan','Açık'],...l.accounts])+
        '<h3>Belge dökümü</h3>'+table([['Gün','Cari','Belge','Değişim'],...l.moves]):()=>'<h2>Daire hesapları</h2><p>Ay başı aidatı '+money(l.fee)+' · Eksi devir peşin ödemedir.</p>'+table([['Daire','Sakin','Devir','Tahakkuk','Yatan','Kalan'],...units.map((u,i)=>[u,residents[i],l.carry[i],l.dues[i],l.paid[i],l.debts[i]]),...(closing?[]:[['Toplam','','400',l.due,l.received,l.remaining]])]),
      book.history?()=>book.history(l,table):lodging?()=>hotel.transactions(l,table):accounting?()=>'<h2>Hareketler</h2><p>Banka '+money(l.bank)+' · Kasa '+money(l.till)+'</p><p>Yalnız onaylanan günler gösterilir. Devir ve virman tahsilata dahil değildir.</p>'+
        table([['Gün','Belge','Banka','Kasa'],...l.entries])+(l.n>=9?'<p>Seçilen baskı firması · '+l.firm.name+' · '+money(l.cost)+'</p>':''):()=>'<h2>Kasa hareketleri</h2><p>Tamamlanmış günler · Açılış tahsilata dahil değildir.</p>'+table([['Gün','Açıklama','Hareket',...(closing?[]:['Bakiye'])],...l.entries.map(([d,t,v],i)=>[d,t,money(v),...(closing?[]:[money(l.entries.slice(0,i+1).reduce((a,e)=>a+e[2],0))])])])+
        (l.n>=9?'<p>K17 · '+l.firm.name+' · '+l.firm.months+' ay garanti · '+l.firm.arrival+' Ocak · '+money(l.repair)+'</p>':''),
      ()=>history(progress.completed(),weeks,titles)
    ];
    root.innerHTML='<header><b>'+brand+'</b><span>'+dates[day-1]+' Ocak 2027 · '+day+'. iş günü</span></header>'+
      (opening || day>=18?'':'<div class="cm-balances">'+[[liquid,l.cash],['Tahsilat',l.received],[outflow,l.expense]].map(([k,v])=>'<div>'+k+'<b>'+money(v)+'</b></div>').join('')+'</div>')+
      (opening?'':'<nav>'+['Günün işi',...tabs,'Ay planı'].map((s,i)=>'<button aria-pressed="'+(tab===i)+'">'+s+'</button>').join('')+'</nav>')+'<article>'+screens[tab]()+'</article>';
    root.parentNode.scrollTop=0;
    root.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>{tab=i;render();});
    if (lodging && tab===1) hotel.bindWeek(root,l,weekStart,start=>{weekStart=start;render();});
    if (tab || state.reviewed) return;
    const form=root.querySelector('form');
    const inputs=form.querySelectorAll('input,select');
    inputs.forEach((el,i)=>el.oninput=()=>{state.answers[i]=el.value;el.removeAttribute('aria-invalid');schedule();});
    if (roomPanel) {
      const select=inputs[job.pick];
      const buttons=root.querySelectorAll('[data-room]');
      const sync=()=>buttons.forEach(b=>b.setAttribute('aria-pressed',String(select.value===b.dataset.room)));
      select.addEventListener('input',sync);
      buttons.forEach(b=>{
        b.disabled=!job.fields[job.pick].choices.includes(b.dataset.room);
        b.onclick=()=>{
          select.value=b.dataset.room;
          select.dispatchEvent(new Event('input',{bubbles:true}));
        };
      });
    }
    form.onsubmit=e=>{
      e.preventDefault();
      job=current();
      const i=review(job,state.answers);
      if (i>=0) {
        issue='İnceleme · '+job.fields[i].label;
        const note=opening?openingHelp[i]:job.fields[i].description;
        form.querySelector('[role=alert]').textContent=job.fields[i].label+(state.answers[i]?.trim()?' alanı kaynakla uyuşmuyor. ':' alanı boş. ')+(note||'Yeniden kontrol edin.');
        inputs[i].setAttribute('aria-invalid','true');
        inputs[i].focus();
        schedule();
        return;
      }
      issue='';
      // Ay sonu dosyalarındaki kontrol tutarları inceleme sırasında görünmesin.
      if (deferSheet() && job.sheet && !fs.find('docs',job.sheet.name)) prepare(fs,job,l,days);
      state.reviewed=true;
      sidebar();
      render();
      send('Yeni talep · '+job.title,instructions().join('\n'));
      reveal();
      guide.scrollTop=0;
      save();
    };
  }
  function sidebar() {
    const tools=[['workshop',station],['explorer','Dosyalar']];
    if (job.sheet && (!deferSheet() || state.reviewed)) tools.push(['sheet','Excel']);
    if (job.doc) tools.push(['word','Word']);
    if (job.slides) tools.push(['slides','Sunu']);
    tools.push(['mail','E-posta']);
    const tips=[job.tip,
      job.sheet?'Formüle = ile başlayın. Sayıları doğrudan yazmak yerine kaynak hücreleri seçin.':
      job.doc?'PDF’yi açıp görevde istenen bilgileri belgeyle karşılaştırın. Değişiklik yaptıysanız yeniden PDF kaydedin.':
      'Belgeler içinde istenen klasörü oluşturup dosyaları buraya taşıyın.',
      'Göndermeden önce mesaj metnini görevle karşılaştırın. Alıcıları ve eklerin güncel olduğunu kontrol edin.'];
    if (openingDay() && !state.reviewed) tools.splice(1);
    panel.innerHTML='<div class="job-head"> '+heading+' · '+day+' / 20</div><small>'+weeks[week(day)]+' · '+dates[day-1]+' Ocak</small><progress max="20" value="'+progress.completed().length+'"></progress><h2>'+job.title+'</h2>'+
      '<div class="job-tools">'+tools.map(([app,t])=>'<button data-tool="'+app+'">'+t+'</button>').join('')+
       (state.reviewed?'<button data-check class="primary">Çalışmayı kontrol et</button>':'')+'</div>'+
      (state.reviewed?'<b>✓ İnceleme tamamlandı</b><div class="job-revision">'+deliveryGuide()+'</div>':
       openingDay()?'<p>Bugün ofisin ay başındaki parasını, alacaklarını ve borçlarını kayda geçireceksiniz.</p><ol><li>Muhasebe masasında belgeleri okuyun.</li><li>Dört kutuya tutarları yazıp incelemeyi onaylayın.</li><li>Sonra Excel’de nakdi kontrol edip müdüre e-posta gönderin.</li></ol>':
       '<p>'+job.brief+'</p><b> '+station+'nda inceleme formunu doldurun.</b>')+
      (state.reviewed?'<small>'+(job.pending?'Önce PDF taslağını hazırlayıp yöneticinin dönüşünü bekleyin.':'Konu ve metin yazıp e-posta gönderince gün değerlendirilir.')+'</small>':'')+
      '<div role="status" class="job-feedback">'+esc(issue)+'</div><div class="job-help">'+tips.slice(0,hints).map(t=>'<p>'+esc(t)+'</p>').join('')+'</div>'+
      '<button data-hint '+(hints>=3?'disabled':'')+'>İpucu · '+hints+' / 3</button><button data-exit>Kaydet ve çık</button><small class="job-save"></small><button data-reset>Bu günü baştan başlat</button>';
    progress.navigation(panel,day);
    for (const b of panel.querySelectorAll('[data-tool]')) b.onclick=()=>{
      const app=b.dataset.tool;
      if (app==='workshop') return dashboard();
      if (app==='sheet'&&!desk.find(app)&&fs.find('docs',job.sheet.name)) return desk.openNode(fs.find('docs',job.sheet.name));
      desk.launchApp(app);
    };
    if (state.reviewed) $('[data-check]').onclick=()=>checkWork(true);
    $('[data-hint]').onclick=()=>{hints++;sidebar();save();$('.job-help').lastElementChild.scrollIntoView({block:'nearest'});};
    $('[data-exit]').onclick=()=>{if(save()) location.hash='';};
    $('[data-reset]').onclick=()=>{
      if (!confirm('Yalnızca bugünkü taslak silinecek. Baştan başlamak istiyor musunuz?')) return;
      try {progress.restart(day);start();} catch(e) {notify(e.message);}
    };
  }
  function checkWork(manual) {
    const result=assess(fs,job,l,days,state);
    if (result.ready && job.pending) {
      const {message}=job.pending;
      state.revised=true;
      const hadSheet=!!job.sheet;
      issue='';
      job=current();
      if (!hadSheet && job.sheet) prepare(fs,job,l,days);
      sidebar();
      render();
      send('Son dakika değişikliği',instructions().join('\n'));
      notify('İlk taslak kabul edildi. '+message);
      save();
    } else if (manual) notify(result.error||'Çalışma hazır. İstenen alıcılara e-postayı gönderin.');
  }
  function summary() {
    active=false;
    clearTimeout(timer);
    if (progress.practice) { reveal(); return practiceSummary(panel,progress,day); }
    days=progress.state().days;
    l=ledger(days);
    const finished=days.length===20;
    const info='<h2>'+days.length+' / 20 gün tamamlandı</h2><p>'+titles[days.length-1]+' ✓</p>'+(!finished && days.length>=17?'':'<p>'+liquid+' '+money(l.cash)+' · Tahsilat '+money(l.received)+' · '+outflow+' '+money(l.expense)+'</p>'+
      (book.details?(days.length>=9?'<p>Seçim · '+l.firm.name+'</p>':'')+(key==='magaza'?'<p>Net satış · '+money(l.net)+'</p>':''):lodging?'<p>'+hotel.nights(l.bookings)+' kayıtlı oda-gece'+(days.length>=9?' · R31 süit '+l.suite:'')+'</p>':accounting?'<p>Alacak '+money(l.ar)+' · Borç '+money(l.ap)+'</p>'+(days.length>=9?'<p>'+l.firm.name+' · '+money(l.cost)+'</p>':''):days.length>=9?'<p>'+l.firm.name+' · '+l.firm.months+' ay garanti · '+money(l.repair)+'</p>':''));
    const skills=weeks.map((w,i)=>'<p>'+w+' <b>'+hintCount(days.slice(5*i,5*i+5))+' ipucu</b></p>').join('');
    if (openingDay() && !state.reviewed) tools.splice(1);
    panel.innerHTML='<div class="job-head"> '+heading+'</div>'+info+
      (finished?skills+'<button class="primary" data-print>Başarı belgesini yazdır</button>':'<button class="primary" data-next>'+(days.length+1)+'. güne başla →</button>')+
      '<button data-exit>Ana sayfa</button>';
    progress.navigation(panel,days.length,true);
    if (!finished) $('[data-next]').onclick=start;
    else $('[data-print]').onclick=()=>{
      const card=document.querySelector('#printCard');
      card.innerHTML='<section class="job-paper"><header> '+heading+' · OCAK 2027</header><h1>Başarı Belgesi</h1><h2>'+esc(name||'Kursiyer')+'</h2>'+role+' simülasyonu'+info+'<h3>Beceri karnesi</h3>'+skills+'</section>';
      try {window.print();} finally {card.replaceChildren();}
    };
    $('[data-exit]').onclick=()=>location.hash='';
    reveal();
    guide.scrollTop=0;
  }
  function onEvent(ev) {
    if (!active) return;
    if (job.filter && ev.type==='xl-filter-off') state.filtered=false;
    if (job.filter && ev.type==='xl-filter' && ev.col==='D') {
      const sheet=desk.wins.find(w=>w.id===ev.win)?.api;
      const rows=job.filterRows||(accounting?l.accounts.slice(0,4).map(a=>[a[0],a[4]]):units.map((u,i)=>[u,l.debts[i]]));
      // TOPLA ve tek tek toplama formülleri toplam satırını filtreye farklı biçimde dahil edebilir.
      // Yalnızca görevdeki veri satırlarının görünürlüğünü değerlendir.
      state.filtered=!!sheet && rows.every(([unit,balance],i)=>{
        const row=i+2, cell=sheet.cell('D'+row);
        return sheet.cell('A'+row).text===unit && cell.value===balance && cell.hidden===(balance===0);
      });
      if (state.filtered) notify(job.extended?'Doğru satırlar filtrelendi. Dosyayı kaydedin.':lodging?'İki açık folio filtrelendi. Dosyayı kaydedin.':accounting?'İki açık cari hesabı filtrelediniz. Dosyayı kaydedin.':'Dört borçlu daireyi filtrelediniz. Dosyayı kaydedin.');
    }
    if (job.pending && ev.type==='doc-pdf') checkWork(false);
    if (ev.type!=='mail-send') return schedule();
    const result=assess(fs,job,l,days,state,desk.mail.mails.find(m=>m.id===ev.id));
    if (!result.ok) {
      if (job.pending && assess(fs,job,l,days,state).ready) return checkWork(true);
      issue=result.error;
      notify(issue);
      send('Düzeltme gerekiyor',issue);
      schedule();
      return;
    }
    try {
      if (!save()) return;
      progress.complete(day,result);
      summary();
    } catch(e) {notify(e.message);}
  }
  function start() {
    active=false;
    clearTimeout(timer);
    delete desk.officeChart;
    delete desk.siteChart;
    desk.reset();
    const s=progress.state(), draft=s.draft;
    days=s.days;
    day=days.length+1;
    if (day>20) return summary();
    // Eski çalışma kitabının adı işlem türünü açıklıyordu. Açık taslağı ve ekini birlikte taşı.
    if (accounting && day===16) {
      for (const file of [...(draft.files||[]),draft.table,draft.editing,...(draft.mail?.attachments||[])]) {
        if (file?.name==='Virman.xlsx') file.name='V-16.xlsx';
      }
    }
    l=ledger(days,initialValue?.(name));
    if (lodging) weekStart=Math.max(4,Math.min(23,l.today-3));
    state=draft[key]||{answers:Array(assignment(day,l).fields.length).fill(""),reviewed:false,filtered:false};
    hints=s.hints;
    // Eski sürümde kaydedilmiş hata metinleri beklenen yanıtı içerebilir.
    issue=/^(PDF içinde eksik bilgi var|İleti metninde şu bilgileri kontrol edin)/.test(s.issue) ? 'Eksik bilgileri görev yönergesiyle karşılaştırın.' : s.issue;
    tab=0;
    job=current();
    if (key==='magaza' && day===18) marketJobs.updateCashDraft(draft,job.sheet);
    sidebar();
    try {
      seed(fs,day,draft,false);
      if (!draft.files && !(deferSheet() && job.sheet && !state.reviewed)) prepare(fs,job,l,days);
    } catch {notify('Taslak açılamadı. Bu günü baştan başlatabilirsiniz.');return;}
    if (job.slides) {
      desk.siteChart=key==='magaza'?null:key;
      desk.officeChart=()=>verifySheet(job.sheet,fs.find('docs',job.sheet.name)?.content?.cells)?null:chart(l);
    }
    desk.mail={mails:[],unsub:[],signature:'',storageBase:0,contacts:[board,job.out.to,...job.out.bcc].filter((a,i,list)=>list.indexOf(a)===i).map(email=>({name:email.split('@')[0],email}))};
    send(job.title,job.brief,true);
    if (state.reviewed) send('Yeni talep',instructions().join('\n'),true);
    dashboard();
    const w=draft.word;
    if (w) desk.open('word',{officeDraft:{html:rebuild(w).html,node:fs.find(w.folder,w.name)?.id}});
    for (const d of [draft.table,draft.editing].filter(Boolean)) desk.open(d.cells?'sheet':'slides',{node:fs.find(d.folder,d.name)?.id,officeDraft:true,data:rebuild(d)});
    const m=draft.mail;
    if (m) desk.open('mail').api.compose({...m,text:m.body,attachments:m.attachments.map(a=>({name:a.name,content:rebuild(a)}))});
    active=true;
    guide.scrollTop=0;
    save();
  }
  start();
  desk.root.addEventListener('input',schedule);
  window.addEventListener('pagehide',save,true);
  return {hash:'#is/'+key,onEvent,save,close(){
    if (!save()&&!confirm('Son değişiklikler kaydedilemedi. Kaydetmeden çıkmak istiyor musunuz?')) return false;
    active=false;
    clearTimeout(timer);
    desk.root.removeEventListener('input',schedule);
    window.removeEventListener('pagehide',save,true);
    panel.remove();
    delete desk.officeChart;
    delete desk.siteChart;
    desk.reset();
    return true;
  }};
}
