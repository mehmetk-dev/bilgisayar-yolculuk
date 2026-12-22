import { task } from './atolye.js';

const paths={
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  file:'M6 2h8l5 5v15H5V2h1m8 0v6h5M8 12h8m-8 5h6',
  select:'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M8 8h8v8H8z',
  copy:'M9 9h12v12H9zM15 6V3H3v12h3',
  paste:'M8 5H4v16h16V5h-4M8 3h8v5H8zM8 13h8m-8 4h6',
  reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
};
const icon=key=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`;

function setup(form, name, file, index, total, editor=false) {
  const panel=form.closest('.at-kart');
  panel.classList.add('yazi-panel',editor?'yazi-editor':'yazi-musteri');
  panel.querySelector('header').innerHTML=`
    ${icon(editor?'file':'book')}<div><small>${name}</small><b>${file}</b></div>
    <div class="yazi-sira">Görev ${index+1} / ${total}<progress value="${index+1}" max="${total}"></progress></div>`;
}

// Code 39, rakamlar ve başlangıç/bitiş işareti. Her karakter dokuz öğe ve bir boşluk.
function barcode(number){
  const patterns=['111221211','211211112','112211112','212211111','111221112','211221111','112221111','111211212','211211211','112211211','121121211'];
  let x=10,bars='';
  for(const digit of '*'+number+'*'){
    const pattern=patterns[digit==='*'?10:Number(digit)];
    [...pattern].forEach((w,i)=>{
      if(i%2===0)bars+=`<rect x="${x}" width="${w}" height="28"/>`;
      x+=Number(w);
    });
    x++;
  }
  return `<svg aria-hidden="true" viewBox="0 0 ${x+10} 28" fill="currentColor">${bars}</svg>`;
}

function customerCard(n,rows,active){
  const number='2604'+String(n).padStart(4,'0');
  const field=j=>`<div class="yk-field" ${j===active?'aria-current="step"':''}>
    <dt>${rows[j][0]}</dt><dd>${rows[j][1]}</dd></div>`;
  return `<div class="yk-card">
    <svg class="yk-engraving" viewBox="0 0 400 240" preserveAspectRatio="none" aria-hidden="true">
      ${Array.from({length:30},(_,i)=>`<path d="M${110+i*6} 265 Q${310+i*5} ${190-i*6} 266 140 T${446-i*3} -20"/>`).join('')}
    </svg>
    <div class="yk-brand"><svg width="44" height="38" viewBox="0 0 52 42" aria-hidden="true">
      <path fill="#ffe2a5" d="M1 2l26 14-9 10zM27 16L48 4 33 25z"/>
      <path fill="#c6944f" d="M1 2l17 24 10 2zM18 26l15-1-11 16zM33 25l9-10 9 2-9 2z"/>
      <path fill="#f3c679" d="M18 26l9-10 6 9z"/></svg>
      <b>Turna</b><small>KİTAP</small></div>
    <div class="yk-club">OKUR KARTI</div>
    <dl>${field(0)}</dl>
    <div class="yk-number"><span>ÜYE NO <b>${number.slice(0,4)} ${number.slice(4)}</b></span><span>Üyelik yılı <b>2026</b></span></div>
  </div>
  <div class="yk-slip">
    <div class="yk-sliphead"><b>Üye işlem fişi</b><small>Merkez Şube</small></div>
    <dl>${[1,2,3,4].map(field).join('')}</dl>
    <div class="yk-code">${barcode(number)}<span>Fiş No<br><b>TK-26-${n}</b></span></div>
  </div>`;
}

export function customerSteps(n, rows) {
  const entered=new Map();
  return rows.map(([title,target,hint],i)=>task(title,
    'Kartta veya fişte vurgulanan bilgiyi noktalama ve büyük harflere dikkat ederek klavyeyle yazın.',
    customerCard(n,rows,i),[],hint,'',(root,_,form)=>{
      setup(form,'Turna Kitap · Üyelik işlemleri','Müşteri kartı girişi',i,rows.length);
      root.innerHTML=`<div class="yk-entry"><label>${title}<input autocomplete="off" spellcheck="false" maxlength="160" aria-describedby="yazi-kural"></label>
        <div class="yazi-bilgi" id="yazi-kural">Yalnızca klavyeyle giriş</div></div>
        <div class="yk-record"><b>Kayıt önizlemesi</b><dl>${rows.map(([key],j)=>
          `<div ${j===i?'class="yk-current"':''}><dt>${key}</dt><dd>${entered.get(j)||'—'}</dd></div>`).join('')}</dl></div>`;
      const input=root.querySelector('input');
      const preview=root.querySelector('.yk-current dd');
      input.onpaste=input.ondrop=e=>e.preventDefault();
      input.oninput=()=>{preview.textContent=input.value || '—';};
      return ()=>{
        const value=input.value.trim();
        if(value===target){entered.set(i,target);return '';}
        return value.toLocaleLowerCase('tr')===target.toLocaleLowerCase('tr')
          ? 'Büyük ve küçük harfleri kontrol edin.' : 'Harfleri, sayıları ve boşlukları kontrol edin.';
      };
    }));
}

export function announcementSteps(n, rows) {
  return rows.map(([title,initial,target,hint,copy],i)=>task(title,
    'Metni örneğe uygun biçimde düzenleyin.'+(copy?' İkinci satırı kopyalayıp yapıştırarak oluşturun.':''),
    `<strong>Hedef metin</strong><div class="yazi-hedef">${target}</div>`,[],hint,'',(root,_,form)=>{
      setup(form,'Duyuru düzenleyici',`Salon-${n}.txt`,i,rows.length,true);
      root.innerHTML=`<div class="yazi-arac" role="group" aria-label="Metin araçları">
        <button type="button">${icon('select')}Tümünü seç</button><button type="button">${icon('copy')}Kopyala</button>
        <button type="button">${icon('paste')}Yapıştır</button><button type="button">${icon('reset')}Sıfırla</button></div>
        <label>Düzenlenecek metin<textarea rows="5" spellcheck="false"></textarea></label>
        <div class="yazi-bilgi"><span role="status"></span><span></span></div>`;
      const box=root.querySelector('textarea');
      const [select,copyButton,pasteButton,reset]=root.querySelectorAll('button');
      const [status,count]=root.querySelectorAll('span');
      let clipboard='', copied=false, pasted=false;
      const selection=()=>box.value.slice(box.selectionStart,box.selectionEnd);
      const update=()=>{
        count.textContent=box.value.split('\n').length+' satır · '+box.value.length+' karakter';
      };
      function restore(){
        box.value=initial;
        clipboard='';
        copied=pasted=false;
        status.textContent='Taslak';
        update();
      }
      restore();
      reset.onclick=()=>{ restore(); box.focus(); };
      select.onclick=()=>{ box.focus(); box.select(); };
      function remember(){
        clipboard=selection();
        copied=clipboard.trim()===initial.trim();
        status.textContent=clipboard?'Metin kopyalandı':'Önce metni seçin';
      }
      box.oninput=()=>{status.textContent='Düzenlendi';update();};
      box.oncopy=remember;
      box.onpaste=e=>{
        pasted=copied && e.clipboardData?.getData('text/plain').trim()===initial.trim();
        status.textContent='Yapıştırıldı';
      };
      // Araç düğmeleri sistem panosuna erişmeden çalışır.
      copyButton.onclick=()=>{ remember(); box.focus(); };
      pasteButton.onclick=()=>{
        box.focus();
        if(!clipboard){ status.textContent='Önce metni kopyalayın'; return; }
        box.setRangeText(clipboard,box.selectionStart,box.selectionEnd,'end');
        pasted=copied;
        status.textContent='Yapıştırıldı';
        update();
      };
      return ()=>box.value.trim()!==target?'Düzenlediğiniz metni hedefle karşılaştırın.':
        copy&&!pasted?'İlk satırı seçip kopyalayın ve ikinci satıra yapıştırın.':'';
    }));
}
