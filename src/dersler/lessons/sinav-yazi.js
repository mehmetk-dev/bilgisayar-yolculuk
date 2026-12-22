import { task } from './atolye.js';

const paths={
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  file:'M6 2h8l5 5v15H5V2h1m8 0v6h5M8 12h8m-8 5h6',
  select:'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M8 8h8v8H8z',
  cut:'M6 6a3 3 0 1 0 0 .01M6 18a3 3 0 1 0 0 .01M8.1 8.1 20 20M20 4 8.1 15.9',
  copy:'M9 9h12v12H9zM15 6V3H3v12h3',
  paste:'M8 5H4v16h16V5h-4M8 3h8v5H8zM8 13h8m-8 4h6',
  undo:'M9 14 4 9l5-5M4 9h10a6 6 0 1 1 0 12h-3',
  reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
  check:'M5 12.5 10 17.5 19 6.5',
  edit:'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z',
  clip:'M9 4h6v3H9zM7 5H5v15h14V5h-2',
  pin:'M12 17v5M9 3h6l-1 7 3 3v2H7v-2l3-3Z',
  target:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-5a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0-3a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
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

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize=s=>String(s??'').replace(/\r\n/g,'\n');

function lcsLen(a,b){
  const m=a.length,n=b.length;
  if(!m||!n)return 0;
  let prev=new Array(n+1).fill(0),curr=new Array(n+1).fill(0);
  for(let i=1;i<=m;i++){
    for(let j=1;j<=n;j++){
      curr[j]=a[i-1]===b[j-1]?prev[j-1]+1:Math.max(prev[j],curr[j-1]);
    }
    [prev,curr]=[curr,prev];
    curr.fill(0);
  }
  return prev[n];
}

function matchPercent(cur,tgt){
  const a=normalize(cur).trim(),b=normalize(tgt).trim();
  if(a===b)return 100;
  if(!a||!b)return 0;
  const maxChars=280;
  const score=a.length<=maxChars&&b.length<=maxChars
    ?(2*lcsLen(a,b))/(a.length+b.length)
    :(()=>{
      const wa=a.split(/\s+/),wb=b.split(/\s+/);
      return (2*lcsLen(wa,wb))/(wa.length+wb.length);
    })();
  return Math.min(99,Math.max(0,Math.round(score*100)));
}

function wordDiffHtml(cur,tgt){
  const a=cur.trim()?cur.trim().split(/\s+/):[];
  const b=tgt.trim()?tgt.trim().split(/\s+/):[];
  const m=a.length,n=b.length;
  const dp=Array.from({length:m+1},()=>new Array(n+1).fill(0));
  for(let i=m-1;i>=0;i--){
    for(let j=n-1;j>=0;j--){
      dp[i][j]=a[i]===b[j]?1+dp[i+1][j+1]:Math.max(dp[i+1][j],dp[i][j+1]);
    }
  }
  const parts=[];
  let i=0,j=0;
  while(i<m&&j<n){
    if(a[i]===b[j]){
      parts.push(`<span class="ye-tok-ok">${esc(b[j])}</span>`);
      i++;j++;
    }else if(dp[i+1][j]>=dp[i][j+1]){
      parts.push(`<del class="ye-tok-extra" title="Fazla veya değişecek">${esc(a[i])}</del>`);
      i++;
    }else{
      parts.push(`<mark class="ye-tok-miss" title="Hedef metinde olmalı">${esc(b[j])}</mark>`);
      j++;
    }
  }
  while(i<m)parts.push(`<del class="ye-tok-extra" title="Fazla veya değişecek">${esc(a[i++])}</del>`);
  while(j<n)parts.push(`<mark class="ye-tok-miss" title="Hedef metinde olmalı">${esc(b[j++])}</mark>`);
  return parts.join(' ');
}

function clipPreview(text){
  const single=normalize(text).replace(/\n/g,' ↵ ');
  return single.length>36?single.slice(0,35)+'…':single;
}

export function announcementSteps(n, rows) {
  return rows.map(([title,initial,target,hint,mode],i)=>{
    const req=mode===true||mode==='copy'?'copy':mode==='cut'?'cut':null;
    const initNorm=normalize(initial);
    const targetText=normalize(target).trim();
    const targetLines=targetText.split('\n');
    const initialLines=initNorm.split('\n').map(s=>s.trim()).filter(Boolean);
    const modeLabel=req==='copy'?'Kopyala-yapıştır zorunlu':req==='cut'?'Kes-yapıştır zorunlu':'Serbest düzenleme';
    const instruction='Metni örneğe uygun biçimde düzenleyin.'+(
      req==='copy'?' Satırı seçip kopyalayarak ve yapıştırarak çoğaltın.':
      req==='cut'?' İlgili bölümü kesip doğru yere yapıştırın.':''
    );
    const targetHtml=targetLines.map((line,idx)=>
      `<div class="ye-target-line"><span class="ye-ln" aria-hidden="true">${idx+1}</span><span>${esc(line)||'&nbsp;'}</span></div>`
    ).join('');
    const note=`<div class="ye-grid">
      <section class="ye-target" aria-label="Hedef duyuru">
        <div class="ye-card-head">
          <strong>${icon('target')}<span>Hedef Duyuru</span></strong>
          <span class="ye-mode">${modeLabel}</span>
        </div>
        <div class="ye-paper">${targetHtml}</div>
      </section>
      <section class="ye-board is-todo" aria-label="Canlı duyuru panosu önizlemesi">
        <div class="ye-card-head">
          <strong>${icon('pin')}<span>Duyuru Panosu</span></strong>
          <span class="ye-board-badge is-todo">Taslak · %0</span>
        </div>
        <div class="ye-paper ye-board-paper">
          <div class="ye-board-meta"><span>Salon ${n}</span><span>Canlı önizleme</span></div>
          <div class="ye-board-text"></div>
        </div>
        <div class="ye-meter">
          <progress value="0" max="100"></progress>
          <span class="ye-meter-label">%0 eşleşme</span>
        </div>
      </section>
    </div>`;
    const rowsCount=Math.max(4,Math.min(8,Math.max(targetLines.length,initNorm.split('\n').length)+2));
    const taId=`ye-text-${n}-${i}`;

    return task(title,instruction,note,[],hint,'',(root,_,form)=>{
      setup(form,'Duyuru düzenleyici',`Salon-${n}.txt`,i,rows.length,true);
      root.innerHTML=`<div class="ye-arac" role="group" aria-label="Metin düzenleme araçları">
        <button type="button" data-act="select" title="Tümünü seç (Ctrl+A)">${icon('select')}<span>Tümünü seç</span><kbd>Ctrl+A</kbd></button>
        <button type="button" data-act="cut" title="Kes (Ctrl+X)">${icon('cut')}<span>Kes</span><kbd>Ctrl+X</kbd></button>
        <button type="button" data-act="copy" title="Kopyala (Ctrl+C)">${icon('copy')}<span>Kopyala</span><kbd>Ctrl+C</kbd></button>
        <button type="button" data-act="paste" title="Yapıştır (Ctrl+V)">${icon('paste')}<span>Yapıştır</span><kbd>Ctrl+V</kbd></button>
        <button type="button" data-act="undo" title="Geri al (Ctrl+Z)" disabled>${icon('undo')}<span>Geri al</span><kbd>Ctrl+Z</kbd></button>
        <button type="button" data-act="reset" title="Taslağa sıfırla">${icon('reset')}<span>Sıfırla</span></button>
      </div>
      <div class="ye-editor-wrap">
        <label for="${taId}">Düzenlenecek metin</label>
        <textarea id="${taId}" rows="${rowsCount}" spellcheck="false"></textarea>
      </div>
      <div class="ye-status">
        <span class="ye-state" role="status" aria-live="polite">Taslak</span>
        <span class="ye-clip" title="Panodaki son metin">${icon('clip')}<b>Pano:</b><span class="ye-clip-val">Boş</span></span>
        <span class="ye-count"></span>
      </div>
      <div class="ye-diff" aria-label="Hedefle satır karşılaştırması">
        <div class="ye-diff-head">
          <strong>Satır Kontrol Listesi</strong>
          <span class="ye-diff-summary"></span>
        </div>
        <ul class="ye-diff-list"></ul>
      </div>`;

      const box=root.querySelector('textarea');
      const btn=act=>root.querySelector(`button[data-act="${act}"]`);
      const selectBtn=btn('select'),cutBtn=btn('cut'),copyBtn=btn('copy');
      const pasteBtn=btn('paste'),undoBtn=btn('undo'),resetBtn=btn('reset');
      const statusEl=root.querySelector('.ye-state');
      const clipChip=root.querySelector('.ye-clip');
      const clipVal=root.querySelector('.ye-clip-val');
      const countEl=root.querySelector('.ye-count');
      const diffSummary=root.querySelector('.ye-diff-summary');
      const diffList=root.querySelector('.ye-diff-list');
      const board=form.querySelector('.ye-board');
      const boardBadge=form.querySelector('.ye-board-badge');
      const boardText=form.querySelector('.ye-board-text');
      const meter=form.querySelector('.ye-meter progress');
      const meterLabel=form.querySelector('.ye-meter-label');

      const flashTimers=new WeakMap();
      let clipboard='',clipboardKind='',usedInternalClip=false;
      let copied=false,pasted=false,cutDone=false,cutPasted=false;
      const cutTexts=new Set();
      let undoStack=[],snap={value:initNorm,start:initNorm.length,end:initNorm.length};
      let lastTypeAt=0,lastInputType='',suppressInputStatus=false;

      const flash=el=>{
        if(!el)return;
        el.classList.remove('is-flash');
        void el.offsetWidth;
        el.classList.add('is-flash');
        clearTimeout(flashTimers.get(el));
        flashTimers.set(el,setTimeout(()=>el.classList.remove('is-flash'),420));
      };
      const selection=()=>{
        const s=box.selectionStart??0,e=box.selectionEnd??0;
        return box.value.slice(s,e);
      };
      const matchesInitial=str=>{
        const t=normalize(str).trim();
        return !!t&&(t===initNorm.trim()||initialLines.includes(t));
      };
      const saveSnap=()=>{
        snap={value:box.value,start:box.selectionStart??box.value.length,end:box.selectionEnd??box.value.length};
      };
      const pushUndo=entry=>{
        if(undoStack.length&&undoStack[undoStack.length-1].value===entry.value)return;
        undoStack.push({value:entry.value,start:entry.start,end:entry.end});
        if(undoStack.length>60)undoStack.shift();
        undoBtn.disabled=undoStack.length===0;
      };
      const replaceSelection=(text,selMode='end')=>{
        const s=box.selectionStart??box.value.length,e=box.selectionEnd??box.value.length;
        if(typeof box.setRangeText==='function')box.setRangeText(text,s,e,selMode);
        else box.value=box.value.slice(0,s)+text+box.value.slice(e);
      };
      const writeSystemClip=text=>{
        try{navigator.clipboard?.writeText?.(text).catch(()=>{});}catch{}
      };
      const setStatus=msg=>{statusEl.textContent=msg;};

      function updateClip(){
        if(!clipboard){
          clipChip.classList.remove('has-data');
          clipChip.title='Panoda metin yok';
          clipVal.textContent='Boş';
          return;
        }
        const kindLabel=clipboardKind==='cut'?'Kesildi':'Kopyalandı';
        clipChip.classList.add('has-data');
        clipChip.title=`${kindLabel}: ${clipboard}`;
        clipVal.textContent=clipPreview(clipboard);
      }

      function updateBoard(pct,textOk,ruleOk){
        const curNorm=normalize(box.value);
        if(!curNorm.trim()){
          boardText.innerHTML='<span class="ye-board-empty">Henüz metin yok…</span>';
        }else{
          boardText.innerHTML=curNorm.split('\n').map(line=>
            `<div class="ye-board-line${line.trim()?'':' is-empty'}">${esc(line)||'&nbsp;'}</div>`
          ).join('');
        }
        meter.value=pct;
        meterLabel.textContent=`%${pct} eşleşme`;
        const ready=textOk&&ruleOk;
        board.classList.toggle('is-ok',ready);
        board.classList.toggle('is-todo',!ready);
        boardBadge.classList.toggle('is-ok',ready);
        boardBadge.classList.toggle('is-todo',!ready);
        if(ready){
          boardBadge.textContent='Yayına hazır ✓';
        }else if(textOk){
          boardBadge.textContent=req==='copy'?'Kopyala-yapıştır gerekli':'Kes-yapıştır gerekli';
        }else{
          boardBadge.textContent=`%${pct} · Düzenleniyor`;
        }
      }

      function updateDiff(textOk){
        const curNorm=normalize(box.value);
        const rawCurLines=curNorm.split('\n');
        const curLines=textOk?targetText.split('\n'):rawCurLines;
        const items=[];
        let okCount=0;
        for(let idx=0;idx<targetLines.length;idx++){
          const tgt=targetLines[idx];
          const cur=curLines[idx];
          if(cur===tgt){
            okCount++;
            items.push(`<li class="is-ok">${icon('check')}<div><span class="ye-diff-line"><b>Satır ${idx+1}</b><span class="ye-diff-tag">Eşleşti</span></span><div class="ye-diff-body">${esc(tgt)}</div></div></li>`);
          }else if(cur===undefined){
            items.push(`<li class="is-todo">${icon('edit')}<div><span class="ye-diff-line"><b>Satır ${idx+1}</b><span class="ye-diff-tag">Eksik satır</span></span><div class="ye-diff-body">${wordDiffHtml('',tgt)}</div></div></li>`);
          }else if(cur.trim()===tgt.trim()){
            items.push(`<li class="is-todo">${icon('edit')}<div><span class="ye-diff-line"><b>Satır ${idx+1}</b><span class="ye-diff-tag">Boşluk farkı</span></span><div class="ye-diff-body">Satır başında veya sonunda fazladan boşluk var.</div></div></li>`);
          }else if(cur.toLocaleLowerCase('tr')===tgt.toLocaleLowerCase('tr')){
            items.push(`<li class="is-todo">${icon('edit')}<div><span class="ye-diff-line"><b>Satır ${idx+1}</b><span class="ye-diff-tag">Harf büyüklüğü</span></span><div class="ye-diff-body">Büyük ve küçük harfleri hedefle karşılaştırın: <span>${esc(tgt)}</span></div></div></li>`);
          }else if(cur.trim().split(/\s+/).join(' ')===tgt.trim().split(/\s+/).join(' ')){
            items.push(`<li class="is-todo">${icon('edit')}<div><span class="ye-diff-line"><b>Satır ${idx+1}</b><span class="ye-diff-tag">Boşluk farkı</span></span><div class="ye-diff-body">Sözcükler doğru, aradaki boşluk sayısını kontrol edin.</div></div></li>`);
          }else{
            items.push(`<li class="is-todo">${icon('edit')}<div><span class="ye-diff-line"><b>Satır ${idx+1}</b><span class="ye-diff-tag">Düzenlenecek</span></span><div class="ye-diff-body">${wordDiffHtml(cur,tgt)}</div></div></li>`);
          }
        }
        if(!textOk&&rawCurLines.length>targetLines.length){
          const extra=rawCurLines.length-targetLines.length;
          items.push(`<li class="is-todo">${icon('edit')}<div><span class="ye-diff-line"><b>Fazla satır</b><span class="ye-diff-tag">${extra} satır silinmeli</span></span><div class="ye-diff-body">Hedef duyuru ${targetLines.length} satırdan oluşuyor.</div></div></li>`);
        }
        if(req==='copy'){
          const msg=pasted?'Kopyala ve yapıştır tamamlandı.':
            copied?'Metin kopyalandı — hedef konuma yapıştırın (Ctrl+V).':
            'Satırı seçip kopyalayın (Ctrl+C) ve ikinci satıra yapıştırın (Ctrl+V).';
          items.push(`<li class="${pasted?'is-ok':'is-todo'}">${icon(pasted?'check':'copy')}<div><span class="ye-diff-line"><b>Kopyala-yapıştır</b><span class="ye-diff-tag">${pasted?'Tamam':'Gerekli'}</span></span><div class="ye-diff-body">${msg}</div></div></li>`);
        }else if(req==='cut'){
          const msg=cutPasted?'Kes ve yapıştır tamamlandı.':
            cutDone?'Metin kesildi — hedef konuma yapıştırın (Ctrl+V).':
            'İlgili metni seçip kesin (Ctrl+X) ve doğru yere yapıştırın (Ctrl+V).';
          items.push(`<li class="${cutPasted?'is-ok':'is-todo'}">${icon(cutPasted?'check':'cut')}<div><span class="ye-diff-line"><b>Kes-yapıştır</b><span class="ye-diff-tag">${cutPasted?'Tamam':'Gerekli'}</span></span><div class="ye-diff-body">${msg}</div></div></li>`);
        }
        diffSummary.textContent=`${okCount} / ${targetLines.length} satır hazır`;
        diffSummary.className=`ye-diff-summary ${okCount===targetLines.length?'is-ok':'is-todo'}`;
        diffList.innerHTML=items.join('');
      }

      function update(){
        const curNorm=normalize(box.value);
        const lines=curNorm.split('\n').length;
        countEl.textContent=`${lines} satır · ${box.value.length} karakter`;
        const textOk=curNorm.trim()===targetText;
        const ruleOk=req==='copy'?pasted:req==='cut'?cutPasted:true;
        const pct=matchPercent(curNorm,targetText);
        undoBtn.disabled=undoStack.length===0;
        updateClip();
        updateBoard(pct,textOk,ruleOk);
        updateDiff(textOk);
      }

      function restore(){
        box.value=initNorm;
        clipboard='';
        clipboardKind='';
        usedInternalClip=false;
        copied=pasted=cutDone=cutPasted=false;
        cutTexts.clear();
        undoStack=[];
        lastTypeAt=0;
        lastInputType='';
        suppressInputStatus=false;
        saveSnap();
        setStatus('Taslak hazır');
        update();
      }

      function recordCopy(fromButton){
        const sel=selection();
        if(!sel){setStatus('Önce kopyalanacak metni seçin');return;}
        clipboard=sel;
        clipboardKind='copy';
        usedInternalClip=fromButton;
        if(matchesInitial(sel))copied=true;
        if(fromButton)writeSystemClip(sel);
        setStatus('Metin kopyalandı');
        update();
      }

      function recordCut(fromButton){
        const sel=selection();
        if(!sel){setStatus('Önce kesilecek metni seçin');return;}
        pushUndo({value:box.value,start:box.selectionStart??0,end:box.selectionEnd??0});
        clipboard=sel;
        clipboardKind='cut';
        usedInternalClip=fromButton;
        cutDone=true;
        const t=normalize(sel).trim();
        if(t)cutTexts.add(t);
        if(fromButton){
          replaceSelection('','start');
          writeSystemClip(sel);
        }else{
          suppressInputStatus=true;
        }
        lastTypeAt=0;
        lastInputType='deleteByCut';
        setStatus('Metin kesildi');
        if(fromButton){saveSnap();update();}
        else setTimeout(()=>{suppressInputStatus=false;saveSnap();update();},0);
      }

      function registerPaste(pastedText){
        const t=normalize(pastedText).trim();
        if(req==='copy'&&copied&&clipboardKind==='copy'&&matchesInitial(t))pasted=true;
        if(req==='cut'&&cutDone&&clipboardKind==='cut'&&t&&cutTexts.has(t))cutPasted=true;
      }

      function undo(){
        flash(undoBtn);
        if(!undoStack.length){
          setStatus('Geri alınacak işlem yok');
          return;
        }
        const prev=undoStack.pop();
        box.value=prev.value;
        if(typeof box.setSelectionRange==='function')box.setSelectionRange(prev.start,prev.end);
        lastTypeAt=0;
        lastInputType='undo';
        saveSnap();
        setStatus('Son işlem geri alındı');
        update();
      }

      restore();

      box.addEventListener('beforeinput',e=>{
        if(e.inputType==='historyUndo'){e.preventDefault();undo();return;}
        if(e.inputType==='historyRedo')return;
        const now=Date.now();
        const isTyping=e.inputType==='insertText'&&e.data&&!/\s/.test(e.data);
        const canMerge=isTyping&&lastInputType==='insertText'&&now-lastTypeAt<450&&undoStack.length>0;
        if(!canMerge)pushUndo({value:box.value,start:box.selectionStart??0,end:box.selectionEnd??0});
        lastInputType=e.inputType||'';
        lastTypeAt=now;
      });
      box.oninput=()=>{
        if(box.value!==snap.value&&undoStack[undoStack.length-1]?.value!==snap.value)pushUndo(snap);
        saveSnap();
        if(suppressInputStatus)suppressInputStatus=false;
        else setStatus('Düzenlendi');
        update();
      };
      box.addEventListener('keyup',saveSnap);
      box.addEventListener('mouseup',saveSnap);
      box.addEventListener('select',saveSnap);
      box.addEventListener('keydown',e=>{
        const mod=(e.ctrlKey||e.metaKey)&&!e.altKey;
        if(!mod)return;
        const k=String(e.key||'').toLowerCase();
        const c=e.code||'';
        if(k==='a'||c==='KeyA')flash(selectBtn);
        else if(k==='x'||c==='KeyX')flash(cutBtn);
        else if(k==='c'||c==='KeyC')flash(copyBtn);
        else if(k==='v'||c==='KeyV')flash(pasteBtn);
        else if((k==='z'||c==='KeyZ')&&!e.shiftKey){e.preventDefault();undo();}
      });
      box.oncopy=()=>{flash(copyBtn);recordCopy(false);};
      box.oncut=()=>{flash(cutBtn);recordCut(false);};
      box.onpaste=e=>{
        flash(pasteBtn);
        pushUndo({value:box.value,start:box.selectionStart??0,end:box.selectionEnd??0});
        lastTypeAt=0;
        lastInputType='insertFromPaste';
        const nativeText=e.clipboardData?.getData('text/plain');
        if(usedInternalClip&&clipboard){
          e.preventDefault();
          replaceSelection(clipboard,'end');
          registerPaste(clipboard);
          saveSnap();
          setStatus('Yapıştırıldı');
          update();
          return;
        }
        const effective=nativeText!==undefined&&nativeText!==''?nativeText:clipboard;
        if(effective){
          if(nativeText!==undefined&&nativeText!==''&&nativeText!==clipboard){
            clipboard=nativeText;
          }
          registerPaste(effective);
        }
        setStatus('Yapıştırıldı');
        suppressInputStatus=true;
        setTimeout(()=>{suppressInputStatus=false;saveSnap();update();},0);
      };

      selectBtn.onclick=()=>{flash(selectBtn);box.focus();box.select();saveSnap();setStatus('Tüm metin seçildi');};
      cutBtn.onclick=()=>{flash(cutBtn);recordCut(true);box.focus();};
      copyBtn.onclick=()=>{flash(copyBtn);recordCopy(true);box.focus();};
      pasteBtn.onclick=()=>{
        flash(pasteBtn);
        box.focus();
        if(!clipboard){setStatus('Önce metni kopyalayın veya kesin');return;}
        pushUndo({value:box.value,start:box.selectionStart??0,end:box.selectionEnd??0});
        lastTypeAt=0;
        lastInputType='insertFromPaste';
        replaceSelection(clipboard,'end');
        registerPaste(clipboard);
        saveSnap();
        setStatus('Yapıştırıldı');
        update();
      };
      undoBtn.onclick=()=>{undo();box.focus();};
      resetBtn.onclick=()=>{flash(resetBtn);restore();box.focus();setStatus('Taslak sıfırlandı');};

      return ()=>{
        if(normalize(box.value).trim()!==targetText)
          return 'Düzenlediğiniz metni hedefle ve satır kontrol listesiyle karşılaştırın.';
        if(req==='copy'&&!pasted)
          return 'İlk satırı seçip kopyalayın (Ctrl + C) ve ikinci satıra yapıştırın (Ctrl + V).';
        if(req==='cut'&&!cutPasted)
          return 'İlgili metni önce kesip (Ctrl + X) doğru yere yapıştırın (Ctrl + V).';
        return '';
      };
    });
  });
}
