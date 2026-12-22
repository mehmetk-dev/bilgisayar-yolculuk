import { task } from './atolye.js';

function setup(form, name, file, index, total, editor=false) {
  const panel=form.closest('.at-kart');
  panel.classList.add('yazi-panel');
  if(editor) panel.classList.add('yazi-editor');
  panel.querySelector('header').innerHTML=`
    <div><small>${name} · BENZETİM</small><b>${file}</b></div>
    <span>Görev ${index+1} / ${total}</span>`;
}

export function customerSteps(n, rows) {
  return rows.map(([title,target,hint],i)=>task(title,
    'Vurgulanan bilgiyi noktalama ve büyük harflere dikkat ederek klavyeyle yazın.',
    `<strong>Başvuru formu</strong><dl>${rows.map(([key,value],j)=>
      `<div ${i===j?'aria-current="step"':''}><dt>${key}</dt><dd>${value}</dd></div>`).join('')}</dl>`,
    [],hint,'',(root,_,form)=>{
      setup(form,'Müşteri kayıtları','Müşteri kartı #'+n,i,rows.length);
      root.innerHTML=`<label>${title}<input autocomplete="off" spellcheck="false" maxlength="160" aria-describedby="yazi-kural"></label>
        <div class="yazi-bilgi" id="yazi-kural">Yalnızca klavyeyle giriş</div>
        <div class="yazi-kart"><small>Kart önizlemesi</small><b>${rows[0][1].split(' ').map(s=>s[0]).join('')}</b>
        <strong>${title}</strong><span></span></div>`;
      const input=root.querySelector('input');
      input.onpaste=input.ondrop=e=>e.preventDefault();
      input.oninput=()=>{
        root.querySelector('span').textContent=input.value || '—';
      };
      input.oninput();
      return ()=>{
        const value=input.value.trim();
        if(value===target) return '';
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
        <button type="button">Tümünü seç</button><button type="button">Kopyala</button>
        <button type="button">Yapıştır</button><button type="button">Sıfırla</button></div>
        <label>Düzenlenecek metin<textarea rows="4" spellcheck="false"></textarea></label>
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
      box.oninput=update;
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
