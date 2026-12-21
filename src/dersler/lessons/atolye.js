// Çevrimdışı atölyeler. Her adım kendi örnek verisiyle yeniden açılabilir.
import { test } from './testler.js';

const panel = (el, title, body) => {
  el.className = 'atolye';
  el.innerHTML = `<section class="at-kart"><header><small>UYGULAMA ATÖLYESİ · BENZETİM</small><b>${title}</b></header>${body}</section>`;
  el.scrollTop = 0;
};
const card = (title, body) => el => panel(el, title, `<div style="padding:1em;line-height:1.55">${body}</div>`);
const clean = s => s.trim().toLocaleLowerCase('tr').replace(/\s+/g,' ');
const fold = s => clean(s).replace(/ı/g,'i');
export const field = (label, answer, error, choices) => ({label, answer, error, choices});
export const select = (label, choices, answer, error) => field(label, answer, error, choices.split('|'));

export function task(title, instructions, note, fields, hint, done, mount) {
  return {
    title, html: '<p>'+instructions+'</p>', hint, done,
    on: ev => ev.type === 'atolye-ok',
    scene(el, c) {
      const inputs = fields.map(({label, choices}) => `<label>${label}${choices
        ? '<select><option value="">Seçin…</option>'+choices.map(v=>'<option>'+v+'</option>').join('')+'</select>'
        : '<input autocomplete="off" maxlength="160">'}</label>`).join('');
      panel(el, title, `<form novalidate><div class="at-not">${note}</div><div class="at-extra"></div>${inputs}
        <div class="at-hata" role="alert"></div><button type="submit">Kontrol et</button></form>`);
      const form = el.querySelector('form');
      const controls = [...form.querySelectorAll('input,select')];
      const check = mount?.(form.querySelector('.at-extra'), controls, form);
      const alert = form.querySelector('.at-hata');
      form.oninput = () => { alert.textContent = ''; };
      form.addEventListener('click', e => { if (e.target.closest('button[type=button]')) alert.textContent = ''; });
      form.onsubmit = event => {
        event.preventDefault();
        const values = controls.map(x => clean(x.value));
        const bad = fields.findIndex(({answer},i) => typeof answer === 'function' ? !answer(values[i]) : fold(values[i]) !== fold(answer));
        const error = bad >= 0 ? fields[bad].error : check?.();
        if (error?.next) {
          alert.textContent = '';
          c.note(error.next);
          (form.querySelector('.at-extra select') || form.querySelector('[type=submit]')).focus();
          return;
        }
        if (error) {
          alert.textContent = error;
          c.warn(error);
          (controls[bad] || form.querySelector('.at-extra textarea, .at-extra input, .at-extra select'))?.focus();
          return;
        }
        for (const x of form.elements) x.disabled = true;
        form.querySelector('[type=submit]').textContent = '✓ Tamamlandı';
        c.emit('atolye-ok');
      };
    }
  };
}

export function lab(id, icon, title, desc, steps, parkur=false) {
  // Aynı görevler sınavlarda tam ekran açılır. Derslerde bilgisayarın yanındaki rehberi kullan.
  const activities=steps.map(({scene,...step})=>({...step,activity:scene}));
  const list='<ol>'+steps.map(s=>'<li>'+s.title+'</li>').join('')+'</ol>';
  return { id, icon, title, desc, stage:'desktop', parkur, minutes:steps.length * (parkur ? 6 : 5),
    steps:[
      {title,html:'<p>'+desc+'</p>'+list+'<p>Bilgisayarda deneme yapabilirsiniz. Yanıtlarınızı anlatım bölümünde <b>Kontrol et</b> ile doğrulayın. Örnek bilgiler kullanın.</p>'},
      ...activities,
      {final:true,title:'Çalışma özeti',html:'<p>'+desc+'</p><p>Bu işlemi yeniden yaparken hangi hataya dikkat edersiniz?</p>'}
    ], summary: steps.map(s=>[s.title,s.done]) };
}

export function week(no,title,lessons,homework,questions) {
  const practice = {
    id:'atolye-odev-'+no, icon:'🏠', title:no+'. hafta uygulama ödevi', stage:'scene', minutes:20,
    desc:homework[0],
    steps:homework.map((text,i)=>({
      title:['Hazırlık','Uygulama','Çıktıyı doğrulayın'][i], html:'<p>'+text+'</p>',
      scene:card('Gerçek bilgisayarda uygulama','Örnek dosyalar kullanın. Asılları koruyun. Çalışma isteğe bağlıdır. Sonucu eğitmeninize gösterebilirsiniz.')
    })).concat({final:true,title:'Eğitmen kontrolü',html:'<p>Çalışmanızı eğitmeninize gösterin.</p>',scene:card('Kontrol listesi',homework[2])}),
    summary:[['Beklenen sonuç',homework[2]]]
  };
  const qs = questions.map(([t,q,answers,why])=>({t,q,opts:answers.split('|'),ok:0,why}));
  return {no,title,lessons:[...lessons,practice,test({id:'test'+no,no,title:no+'. hafta testi',desc:title+' üzerine kısa tekrar.',qs})]};
}

// Yön ve sıra, sayfanın kimliğinden bağımsız olarak değişir.
export function pdf(title, instructions, pages, target, hint) {
  return task(title,instructions,'PDF sayfaları · Oklar sırayı değiştirir. Üst kenardaki ▲ yukarı bakmalı.',[],hint,
    'Kaynakları saklayın. Yeni PDF’yi açıp sayfa sırasını ve yönünü kontrol edin.',root=>{
      let list;
      function reset() {
        list=pages.map(([name,angle=0])=>({name,angle}));
        draw();
      }
      function draw() {
        root.innerHTML=list.map(({name,angle},i)=>`<div class="at-sayfa"><i style="transform:rotate(${angle}deg)">▲</i><b>${i+1}. ${name}</b>
          ${['↑','↓','↻','Sil'].map((label,j)=>`<button type="button" aria-label="${name} ${['yukarı','aşağı','sağa döndür','sil'][j]}" ${(j===0&&!i)||(j===1&&i===list.length-1)?'disabled':''}>${label}</button>`).join('')}</div>`).join('')+'<button type="button">Baştan düzenle</button>';
        root.querySelectorAll('.at-sayfa').forEach((row,i)=>row.querySelectorAll('button').forEach((b,j)=>{
          b.onclick=()=>{
            if(j<2) list.splice(i+(j?1:-1),0,list.splice(i,1)[0]);
            else if(j===2) list[i].angle=(list[i].angle+90)%360;
            else list.splice(i,1);
            draw();
          };
        }));
        root.lastElementChild.onclick=reset;
      }
      reset();
      return ()=>{
        if(list.length!==target.length) return 'Sayfa sayısını kontrol edin. Fazla sildiyseniz baştan düzenleyin.';
        if(list.some((p,i)=>p.name!==target[i])) return 'İstenen sayfaları ve sıralarını kontrol edin.';
        if(list.some(p=>p.angle)) return 'Bir sayfa hâlâ dönük. Üçgeni yukarı çevirin.';
      };
    });
}

export function poster(name, date, shape, symbol, format) {
  return task(name+' afişi', 'Başlık ve zamanı örneğe göre yazın. Boyutu, simgeyi ve çıktı türünü seçin. Metin ile zemin farklı açıklıkta olsun.',
    `<b>${name}</b> · ${date}<br>${shape} tasarım, ${symbol} simgesi. ${format==='PDF'?'Baskıya PDF hazırlayın.':'Sosyal medya için PNG hazırlayın.'}`,[
      field('Başlık',name,'Başlığı örnekle karşılaştırın.'),
      field('Gün ve saat',v=>fold(v).replace(/(\d{1,2}):(\d{2})/g,'$1.$2')===fold(date),'Günü ve saati birlikte girin.'),
      select('Boyut','Kare|Dikey',shape,'Örnekteki en ve boy oranına bakın.'),
      select('Simge','Kitap|Fincan|Çiçek',symbol,'İstenen simgeyi seçin.'),
      select('Renkler','Lacivert ve beyaz|Krem ve koyu yeşil|Krem ve açık sarı',v=>!!v&&!v.includes('sarı'),'Yazı zeminden kolayca ayrılmalı.'),
      select('Dışa aktar','PNG|PDF',format,'Baskı için PDF, bu sosyal medya görseli için PNG seçin.')
    ], 'Karede iki kenar eşittir. Yazı için koyu zeminde açık renk veya açık zeminde koyu renk seçin.',
    'Başlık, zaman ve okunaklı renkler afişi uzaktan anlaşılır kılar.',(root,controls,form)=>{
      root.innerHTML='<div class="at-afis"><span></span><strong></strong><div></div></div>';
      form.classList.add('at-tasarim');
      const box=root.firstChild;
      function preview(){
        const [title,time,size,icon,color]=controls.map(x=>x.value);
        box.style.aspectRatio=size==='Dikey'?'3/4':'1';
        box.style.background=color.startsWith('Krem')?'#fff6dc':'#173750';
        box.style.color=color.includes('sarı')?'#ffe795':color.startsWith('Krem')?'#154535':'white';
        box.children[0].textContent=({Kitap:'📚',Fincan:'☕',Çiçek:'🌷'})[icon]||'✦';
        box.children[1].textContent=title||'Başlık';
        box.children[2].textContent=time||'Gün ve saat';
      }
      form.addEventListener('input',preview);
      preview();
    });
}
