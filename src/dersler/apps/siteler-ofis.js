import { esc } from './util.js';

export const meeting = 'Kurs buluşması';
const sample = 'Cumartesi saat 14.00’te kütüphanede buluşuyoruz.';
const button = (key,label,title=label) => `<button type="button" data-ev="${key}" title="${title}" aria-label="${title}">${label}</button>`;
const icon = docs => docs ? '<span class="eo-doc">☰</span>' : '<span class="eo-word">W</span>';

const templates = [
  ['Toplantı notları', 'TOPLANTI NOTLARI\n\nTarih ve yer\n\nKatılımcılar\n\nGündem\n\nAlınan kararlar'],
  ['Duyuru', 'DUYURU\n\nEtkinlik adı\n\nTarih ve saat\n\nYer\n\nİletişim'],
  ['Ön yazı', 'Ad Soyad\nE-posta · Telefon\n\nSayın Yetkili,\n\nİlanınızda belirttiğiniz pozisyona başvurmak istiyorum.\n\nSaygılarımla,'],
];
function wordHome() {
  return `<div class="eo-home">
    <div class="eo-head">${icon(false)} Word <span class="eo-avatar">K</span></div>
    <div class="eo-start"><h2>Yeni oluştur</h2>
      <div class="eo-gallery">
        <button type="button" data-blank><span class="eo-preview"><svg aria-hidden="true" width="36" height="36" viewBox="0 0 36 36"><path d="M18 3v30M3 18h30" fill="none" stroke="currentColor" stroke-width="2.5"/></svg></span>Boş belge</button>
        ${templates.map(([name],i)=>`<button type="button" data-template="${i}"><span class="eo-preview" aria-hidden="true"><b>${name}</b><i></i><i></i><i></i></span>${name}</button>`).join('')}
      </div>
      <h3>Son kullanılanlar</h3><div class="eo-recent"></div>
    </div></div>`;
}

function wordTabs(){
  return ['Giriş','Ekle','Görünüm'].map((label,i)=>
    `<button type="button" data-ribbon="${i}" aria-pressed="${i===0}">${label}</button>`).join('');
}

function wordTools(){
  return `<div class="eo-tools" hidden>
      ${button('insert','Tarih ekle')}${button('bullet','• Madde işareti')}${button('line','Yatay çizgi')}
    </div>
    <div class="eo-tools" hidden>
      ${button('view','Sayfa genişliği')}${button('ruler','Cetvel')}${button('edit','Tümünü seç')}
    </div>`;
}

function markup(d) {
  const style = 'font-family:'+d.font+';font-size:'+d.size+'pt;text-align:'+d.align+
    ';font-weight:'+(d.bold?'bold':'normal')+';font-style:'+(d.italic?'italic':'normal')+';text-decoration:'+(d.underline?'underline':'none');
  return '<p style="'+style+'">'+esc(d.text).replace(/\n/g,'<br>')+'</p>';
}

function editor(docs) {
  const menu = docs ? `<div class="eo-menu" hidden>
    ${button('copy','Kopyasını oluştur')}${button('download','İndir　 ›')}
    <div hidden class="eo-sub">${button('docx','Microsoft Word (.docx)')}${button('pdf','PDF belgesi (.pdf)')}${button('txt','Düz metin (.txt)')}</div>
    ${button('rename','Yeniden adlandır')}</div>` :
    `<div class="eo-menu" hidden>${button('rename','Yeniden adlandır')}${button('docx','Bir kopyasını indir')}${button('pdf','PDF olarak indir')}</div>`;
  return `<div class="eo-editor ${docs?'eo-google':'eo-ms'}">
    <div class="eo-head">${icon(docs)}<input aria-label="Dosya adı" maxlength="64" spellcheck="false">
    <span class="eo-state" role="status"></span><span class="eo-avatar">K</span></div>
    <div class="eo-tabs">${button('file','Dosya')}${menu}
      ${docs?button('edit','Tümünü seç')+button('view','Sayfa genişliği')+button('insert','Tarih ekle')+button('format','Biçim'):wordTabs()}
    </div>
    <div class="eo-tools">
      ${button('undo','↶','Geri al')}${button('redo','↷','Yinele')}
      <select aria-label="Yazı tipi">${['Arial','Calibri','Georgia','Verdana','Times New Roman'].map(f=>'<option>'+f+'</option>').join('')}</select>
      <select aria-label="Yazı boyutu">${[10,11,12,14,16,18,20,24,28,32].map(n=>'<option>'+n+'</option>').join('')}</select>
      ${button('bold','<b>K</b>','Kalın')}${button('italic','<i>T</i>','İtalik')}${button('underline','<u>A</u>','Altı çizili')}
      ${['left','center','right'].map((a,i)=>button(a,'<span class="eo-lines" style="align-items:'+['flex-start','center','flex-end'][i]+'"><i></i><i></i><i></i></span>',['Sola hizala','Ortala','Sağa hizala'][i])).join('')}
    </div>
    ${docs?'':wordTools()}
    <div class="eo-paper">${docs?'':'<div class="eo-ruler" hidden aria-hidden="true"></div>'}<textarea aria-label="Belge metni" placeholder="${docs?'Buraya yazın':'Yazmaya başlayın…'}" maxlength="6000"></textarea></div>
    <div class="eo-foot"><span></span>${docs?'':'<span>Türkçe</span>'}<span>${docs?'Google Dokümanlar':'Web için Word'} · Eğitim ortamı</span></div>
  </div>`;
}

function mountEditor(root,ctx,docs) {
  const q = s=>root.querySelector(s);
  const key=docs?'googleDocument':'courseDocument';
  const d=ctx.webData.webState[key] ||= {name:docs?meeting:'Belge 1',text:docs?sample:'',font:docs?'Arial':'Calibri',size:'12',align:'left'};

  const name=q('.eo-head input'), area=q('.eo-paper textarea'), [font,size]=root.querySelectorAll('.eo-tools select');
  const menu=q('.eo-menu'), sub=q('.eo-sub'), state=q('.eo-state');
  const file=q('[data-ev=file]');
  const back=[], forward=[];
  if(!docs){
    const tabs=root.querySelectorAll('[data-ribbon]');
    const strips=root.querySelectorAll('.eo-tools');
    tabs.forEach((tab,i)=>tab.onclick=()=>{
      close();
      tabs.forEach((item,j)=>{
        item.setAttribute('aria-pressed',String(i===j));
        strips[j].hidden=i!==j;
      });
    });
  }
  function paint() {
    name.value=d.name; area.value=d.text; font.value=d.font; size.value=d.size;
    Object.assign(area.style,{fontFamily:d.font,fontSize:d.size+'pt',fontWeight:d.bold?'bold':'normal',
      fontStyle:d.italic?'italic':'normal',textDecoration:d.underline?'underline':'none',textAlign:d.align});
    for(const k of ['bold','italic','underline','left','center','right'])
      q('[data-ev='+k+']').setAttribute('aria-pressed',String(!!d[k]||d.align===k));
    q('.eo-foot span').textContent=(d.text.trim().match(/\S+/g)||[]).length+' sözcük';
    state.textContent=docs?'✓ Drive’a kaydedildi':'✓ OneDrive’a kaydedildi';
  }
  function save() {
    const n=d.name.trim().replace(/[\\/:*?"<>|]/g,'-');
    if(!n) {state.textContent='Dosya adı gerekli';return;}
    const fs=ctx.desk.fs;
    const folder=fs.find('docs',docs?'Google Drive':'OneDrive')||fs.create('docs',{type:'folder',name:docs?'Google Drive':'OneDrive'});
    const prior=fs.get(ctx.state.documentId);
    if(prior && prior.parent===folder.id && !fs.find(folder.id,n+'.docx')) fs.rename(prior.id,n+'.docx');
    ctx.state.documentId=fs.write(folder.id,n+'.docx',{html:markup(d)}).id;
    ctx.emit('office-document',{name:n,text:d.text});
  }
  function update(patch) {
    back.push({...d}); if(back.length>100) back.shift();
    forward.length=0; Object.assign(d,patch);paint();save();
  }
  name.oninput=()=>update({name:name.value});
  area.oninput=()=>update({text:area.value});
  font.onchange=()=>update({font:font.value});
  size.onchange=()=>update({size:size.value});
  function close(){menu.hidden=true;file.setAttribute('aria-expanded','false');if(sub)sub.hidden=true;}
  function command(k) {
    if(k==='file'){menu.hidden=!menu.hidden;file.setAttribute('aria-expanded',String(!menu.hidden));return;}
    if(k==='download'){sub.hidden=!sub.hidden;return;}
    close();
    if(k==='rename'){name.select();return;}
    if(k==='edit'){area.focus();area.select();return;}
    if(k==='view'){
      const wide=q('.eo-editor').classList.toggle('eo-wide');
      q('[data-ev=view]').setAttribute('aria-pressed',String(wide));
      return;
    }
    if(k==='ruler'){
      const ruler=q('.eo-ruler');
      ruler.hidden=!ruler.hidden;
      q('[data-ev=ruler]').setAttribute('aria-pressed',String(!ruler.hidden));
      return;
    }
    if(k==='format'){font.focus();return;}
    if(['insert','line','bullet'].includes(k)){
      const text=k==='line'?'\n──────────────────\n':k==='bullet'?'• ':ctx.desk.now().toLocaleDateString('tr-TR');
      area.setRangeText(text,area.selectionStart,area.selectionEnd,'end');
      update({text:area.value});
      area.focus();
      return;
    }
    if(k==='undo'||k==='redo'){
      const [from,to]=k==='undo'?[back,forward]:[forward,back];
      if(from.length){to.push({...d});Object.assign(d,{bold:false,italic:false,underline:false},from.pop());paint();save();}
      return;
    }
    if(['bold','italic','underline'].includes(k))return update({[k]:!d[k]});
    if(['left','center','right'].includes(k))return update({align:k});
    const base=d.name.trim().replace(/[\\/:*?"<>|]/g,'-')||'Belge';
    if(k==='copy')return update({name:base+' - Kopya'});
    const content=k==='pdf'?{pages:[markup(d)]}:k==='txt'?d.text:{html:markup(d)};
    if(k==='docx')content.courseDocument={...d};
    const suffix=docs && k==='docx' && ctx.desk.fs.find('downloads',base+'.docx')?' (Google)':'';
    ctx.download(base+suffix+'.'+k,content);
    ctx.emit('office-export',{format:k,name:base,text:d.text});
  }
  root.querySelectorAll('[data-ev]').forEach(b=>b.onclick=()=>command(b.dataset.ev));
  q('.eo-editor').onpointerdown=e=>{if(!e.target.closest('.eo-tabs'))close();};
  q('.eo-editor').onkeydown=e=>{
    if(e.key==='Escape')close();
    if((e.ctrlKey||e.metaKey)&&e.code==='KeyS'){e.preventDefault();save();}
  };
  paint();close();save();
}

const word={
  name:'Word',secure:true,
  render(path){
    return {title:'Word · Microsoft 365',html:path==='/word'?editor(false):wordHome()};
  },
  mount(root,ctx){
    if(ctx.loc.path==='/word')return mountEditor(root,ctx,false);
    root.querySelectorAll('[data-blank],[data-template]').forEach(card=>card.onclick=()=>{
      const template=templates[card.dataset.template];
      if(template){
        const [name,text]=template;
        ctx.webData.webState.courseDocument={name,text,font:'Calibri',size:'12',align:name==='Duyuru'?'center':'left'};
      }else delete ctx.webData.webState.courseDocument;
      delete ctx.state.documentId;
      ctx.go('/word');
    });
    const recent=root.querySelector('.eo-recent');
    if(ctx.webData.webState.courseDocument){
      recent.innerHTML=button('recent',icon(false)+esc(ctx.webData.webState.courseDocument.name)+'<small>OneDrive</small>','Son belgeyi aç');
      recent.firstChild.onclick=()=>ctx.go('/word');
    }else recent.textContent='Henüz belge yok.';
  }
};
const googleDocs={
  name:'Google Dokümanlar',secure:true,
  render(path,q,ctx){
    if(path!=='/')return {title:this.name,html:editor(true)};
    const files=ctx.desk.fs.children('downloads').filter(f=>f.content?.courseDocument && /\.docx$/i.test(f.name));
    return {title:this.name,html:`<div class="eo-google eo-upload">
      <div class="eo-head">${icon(true)} Google Dokümanlar <span class="eo-avatar">K</span></div>
      <section><h2>Dosya aç</h2>
      <p>Bilgisayarınızdan bir Word dosyası seçin. Google Drive’da ayrı bir kopya açılacak.</p>
      <h3>İndirilenler</h3>
      ${files.map(f=>`<button type="button" data-import="${esc(String(f.id))}">${icon(false)}<b>${esc(f.name)}</b><span>Aç</span></button>`).join('')||
        '<p>İndirilenler’de bu derse ait bir Word dosyası yok. Word’de Dosya → Bir kopyasını indir seçeneğini kullanın.</p>'}
      ${ctx.webData.webState.googleDocument?'<button type="button" data-drive>Drive’daki belgeye dön</button>':''}
      </section></div>`};
  },
  mount(root,ctx){
    if(ctx.loc.path!=='/')return mountEditor(root,ctx,true);
    root.querySelectorAll('[data-import]').forEach(btn=>btn.onclick=()=>{
      const file=ctx.desk.fs.children('downloads').find(f=>String(f.id)===btn.dataset.import);
      if(!file?.content?.courseDocument)return ctx.refresh();
      const doc={...file.content.courseDocument};
      ctx.webData.webState.googleDocument=doc;
      delete ctx.state.documentId;
      ctx.go('/document');
      ctx.emit('office-import',{name:doc.name,text:doc.text});
    });
    const resume=root.querySelector('[data-drive]');
    if(resume)resume.onclick=()=>ctx.go('/document');
  }
};
export const OFFICE_SITES={
  'office.com':word,'www.office.com':word,'microsoft365.com':word,
  'docs.google.com':googleDocs
};
