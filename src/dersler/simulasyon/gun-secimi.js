import { salesTable } from './hafta.js';

// Önceki günlerden devreden belgeleri yalnızca alıştırma kopyasında tamamla.
function practiceDays(key, saved, day) {
  const days = Array.from({length:day-1}, (_,i) => saved[i] || {day:i+1,hints:0});
  if (key === 'magaza') {
    const values = [[12,9,7,10],[12,6,12,8],[96,135],[192,9],[3348]];
    days.slice(0,5).forEach((d,i) => d.values ??= values[i]);
  }
  if (key === 'buro' && days[2] && !days[2].cells) {
    const {cells} = salesTable();
    cells.B3 = '25';
    for (let r=2;r<=6;r++) cells['D'+r] = '=B'+r+'*C'+r;
    days[2].cells = {...cells,D7:'=TOPLA(D2:D6)',D8:'=ORTALAMA(D2:D6)'};
  }
  if (key === 'buro' && days[3]) days[3].quote ??= {name:'Teklif.pdf',pdf:true,text:'Ege Ofis · 10 klavye · Birim fiyat 450 TL · Toplam 4.500 TL'};
  if (day === 20) {
    const files = [
      {name:'Rapor.pdf',pdf:true,text:'Ocak · Aylık değerlendirme'},
      {name:'Hesap.xlsx',cells:{A1:'Dönem',A2:'Ocak'}},
      {name:'Ocak.pptx',slides:[{layout:'title',title:'Ocak değerlendirmesi'}]}
    ];
    days.slice(16).forEach((d,i) => d.record ??= files[i]);
  }
  return days;
}

export function daySelection(real,key,requested,go) {
  const saved = real.state().days;
  const initial = saved.length+1;
  const practice = Number.isInteger(requested) && requested>=1 && requested<=20 && requested!==initial;
  // Alıştırmanın profil yazıcısına erişimi yok.
  const progress = practice ? {
    state: () => ({days:practiceDays(key,structuredClone(saved),requested),draft:{},hints:0,issue:''}),
    pause() {}, restart() {}, complete() {}
  } : real;
  function navigation(panel,day,summary=false) {
    const current = real.state().days.length+1;
    const nav=document.createElement('div');
    nav.className='job-days';
    const options=Array.from({length:20},(_,i)=>{
      const n=i+1;
      return `<option value="${n}" ${!summary && day===n?'selected':''}>${n}. gün${n<current?' ✓':n===current?' · Kayıtlı':''}</option>`;
    });
    nav.innerHTML=`<div><button data-prev-day aria-label="Önceki gün" ${day<=1?'disabled':''}>←</button>
      <select aria-label="Gün seç">${summary?'<option value="" disabled selected>Gün seç</option>':''}${options.join('')}</select>
      <button data-next-day aria-label="Sonraki gün" ${day>=20?'disabled':''}>→</button></div>
      ${practice?'<small><b>Alıştırma</b> · Bu günün değişiklikleri kaydedilmez.</small><button data-resume>'+(current>20?'Sonuçlarıma dön':'Kaldığım güne dön · '+current+'. gün')+'</button>':''}`;
    panel.querySelector('.job-head').after(nav);
    nav.querySelector('[data-prev-day]').onclick=()=>go(day-1);
    nav.querySelector('[data-next-day]').onclick=()=>go(day+1);
    nav.querySelector('select').onchange=e=>{const n=+e.target.value;e.target.value=summary?'':String(day);go(n);};
    if (practice) {
      nav.querySelector('[data-resume]').onclick=()=>go();
      const exit=panel.querySelector('[data-exit]');
      if (exit) exit.textContent='Ana sayfa';
    }
  }
  return {...progress,practice,navigation,completed:()=>real.state().days};
}

export function practiceSummary(panel,progress,day) {
  panel.innerHTML=`<div class="job-head">ALIŞTIRMA · ${day} / 20</div><h2>${day}. günün alıştırması tamamlandı</h2><p>Kayıtlı ilerlemeniz korundu.</p><a href="#">Ana sayfa</a>`;
  progress.navigation(panel,day,true);
  panel.parentElement.scrollTop=0;
}
