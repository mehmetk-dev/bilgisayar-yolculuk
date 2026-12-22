import { esc } from './util.js';

export const meeting = 'Kurs buluşması';
const sample = 'Cumartesi saat 14.00’te kütüphanede buluşuyoruz.';
const button = (key,label,title=label) => `<button type="button" data-ev="${key}" title="${title}" aria-label="${title}">${label}</button>`;
const icon = docs => docs ? '<span class="eo-doc">☰</span>' : '<span class="eo-word">W</span>';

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
      ${docs?button('edit','Tümünü seç'):'<strong>Giriş</strong>'}
      ${button('view','Sayfa genişliği')}${button('insert','Tarih ekle')}${button('format',docs?'Biçim':'Yazı tipi')}
    </div>
    <div class="eo-tools">
      ${button('undo','↶','Geri al')}${button('redo','↷','Yinele')}
      <select aria-label="Yazı tipi">${['Arial','Calibri','Georgia','Verdana','Times New Roman'].map(f=>'<option>'+f+'</option>').join('')}</select>
      <select aria-label="Yazı boyutu">${[10,11,12,14,16,18,20,24,28,32].map(n=>'<option>'+n+'</option>').join('')}</select>
      ${button('bold','<b>K</b>','Kalın')}${button('italic','<i>T</i>','İtalik')}${button('underline','<u>A</u>','Altı çizili')}
      ${['left','center','right'].map((a,i)=>button(a,'<span class="eo-lines" style="align-items:'+['flex-start','center','flex-end'][i]+'"><i></i><i></i><i></i></span>',['Sola hizala','Ortala','Sağa hizala'][i])).join('')}
    </div>
    <div class="eo-paper"><textarea aria-label="Belge metni" placeholder="Buraya yazın" maxlength="6000"></textarea></div>
    <div class="eo-foot"><span></span><span>${docs?'Google Dokümanlar':'Web için Word'} · Eğitim ortamı</span></div>
  </div>`;
}

function mountEditor(root,ctx,docs) {
  const q = s=>root.querySelector(s);
  const old=ctx.webData.webState.courseDocument;
  const d=ctx.webData.webState.courseDocument ||= {name:docs?meeting:'Belge 1',text:docs?sample:'',font:docs?'Arial':'Calibri',size:'12',align:'left'};
  if(docs && old && !d.text) { d.name=meeting; d.text=sample; }
  const name=q('.eo-head input'), area=q('.eo-paper textarea'), [font,size]=root.querySelectorAll('.eo-tools select');
  const menu=q('.eo-menu'), sub=q('.eo-sub'), state=q('.eo-state');
  const file=q('[data-ev=file]');
  const back=[], forward=[];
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
    if(k==='view'){q('.eo-editor').classList.toggle('eo-wide');return;}
    if(k==='format'){font.focus();return;}
    if(k==='insert'){area.setRangeText(ctx.desk.now().toLocaleDateString('tr-TR'),area.selectionStart,area.selectionEnd,'end');update({text:area.value});return;}
    if(k==='undo'||k==='redo'){
      const [from,to]=k==='undo'?[back,forward]:[forward,back];
      if(from.length){to.push({...d});Object.assign(d,from.pop());paint();save();}
      return;
    }
    if(['bold','italic','underline'].includes(k))return update({[k]:!d[k]});
    if(['left','center','right'].includes(k))return update({align:k});
    const base=d.name.trim().replace(/[\\/:*?"<>|]/g,'-')||'Belge';
    if(k==='copy')return update({name:base+' - Kopya'});
    const content=k==='pdf'?{pages:[markup(d)]}:k==='txt'?d.text:{html:markup(d)};
    ctx.download(base+'.'+k,content);
    ctx.emit('office-export',{format:k});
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
    return {title:'Word · Microsoft 365',html:path==='/word'?editor(false):
      `<div class="eo-home"><div class="eo-head">${icon(false)} Word <span class="eo-avatar">K</span></div>
      <div class="eo-start"><h2>Yeni oluştur</h2><button type="button" data-blank><span>＋</span>Boş belge</button>
      <h3>Son kullanılanlar</h3><div class="eo-recent"></div></div></div>`};
  },
  mount(root,ctx){
    if(ctx.loc.path==='/word')return mountEditor(root,ctx,false);
    root.querySelector('[data-blank]').onclick=()=>{delete ctx.webData.webState.courseDocument;delete ctx.state.documentId;ctx.go('/word');};
    const recent=root.querySelector('.eo-recent');
    if(ctx.webData.webState.courseDocument){
      recent.innerHTML=button('recent',esc(ctx.webData.webState.courseDocument.name)+' · OneDrive','Son belgeyi aç');
      recent.firstChild.onclick=()=>ctx.go('/word');
    }else recent.textContent='Henüz belge yok.';
  }
};
export const OFFICE_SITES={
  'office.com':word,'www.office.com':word,'microsoft365.com':word,
  'docs.google.com':{name:'Google Dokümanlar',secure:true,render:()=>({title:'Google Dokümanlar',html:editor(true)}),
    mount:(root,ctx)=>mountEditor(root,ctx,true)}
};
