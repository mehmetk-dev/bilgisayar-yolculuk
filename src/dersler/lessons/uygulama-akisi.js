import {maxed,put} from './common.js';
import {task,field} from './atolye.js';
import {evaluate} from '../apps/sheet.js';

export const clean=v=>String(v??'').toLocaleLowerCase('tr').trim().replace(/\s+/g,' ');
export const fold=v=>clean(v).replace(/ı/g,'i');
const normMatch=v=>fold(v)
  .replace(/(\d{1,2}):(\d{2})/g,'$1.$2')
  .replace(/(\d)\.(\d{3})(?!\d)/g,'$1$2')
  .replace(/(\d)\s*(tl|₺|mb)\b/g,'$1 $2')
  .replace(/₺/g,'tl');
const includes=(s,words)=>words.every(v=>{
  const phrase=normMatch(v),text=normMatch(s);
  if(!/^\d/.test(phrase))return text.includes(phrase);
  // 118 sandalye, 18 sandalye olarak kabul edilmemeli.
  let i=text.indexOf(phrase);
  while(i>=0){
    if(!/\d/.test(text[i-1])&&(!/\d$/.test(phrase)||!/\d/.test(text[i+phrase.length])))return true;
    i=text.indexOf(phrase,i+1);
  }
  return false;
});
const html=text=>'<p>'+text+'</p>';

// Sayılar eski dersteki uygulamalara başvurur. Aynı soru sınavda kullanıldığında değişmez.
export function plan(minutes,brief,lessonPoint,...sequence){
  return lesson=>{
    const old=lesson.steps.slice(1,-1);
    const steps=sequence.map(item=>{
      const s=typeof item==='number'?old[item-1]:item;
      if(!s)throw new Error('Eksik uygulama '+lesson.id);
      const {activity,scene,...rest}=s;
      if(!activity&&!scene)return s;
      return {...rest,workshop:activity||scene,leave(c){
        const win=c.d.find('workshop');
        if(win)c.d.destroy(win);
      }};
    });
    return {...lesson,restartOnResume:steps.some(s=>!s.workshop&&!s.setup),minutes,progressVersion:'uygulama-2',
      steps:[{title:lesson.title,html:html(brief)+'<div class="box">'+lessonPoint+'</div><p>Örnek verileri kullanın. Dosyalar ve gönderimler benzetim içinde kalır.</p>'},
        ...steps,{final:true,title:'İşin son kontrolü',html:html(lessonPoint)}],
      summary:steps.filter(s=>s.done&&typeof s.done==='string').map(s=>[s.title,s.done])};
  };
}
export function extend(minutes,...extra){
  return lesson=>({...lesson,progressVersion:'uygulama-2',minutes,
    steps:[...lesson.steps.slice(0,-1),...extra,lesson.steps.at(-1)],
    summary:[...(lesson.summary||[]),...extra.filter(s=>s.done).map(s=>[s.title,s.done])]});
}
export function action(title,text,hint,done,on,setup){
  return {title,html:html(text),hint,done,on,setup};
}
export function write(title,text,source,label,words,hint,done){
  return task(title,text,source,[field(label,v=>includes(v,words),'Metinde şu bilgileri kontrol edin — '+words.join(', '))],hint,done);
}
export function pdfFile(name,pages,rot=0){
  return c=>{
    const n=put(c,'docs',name,'file',{pages:pages.map((p,i)=>'<h3>'+name+' · '+(i+1)+'</h3><p>'+p+'</p>'),rot});
    const w=c.d.find('pdf');
    if(w&&w.args.node!==n.id)c.d.destroy(w);
    maxed(c,'pdf',{node:n.id});
  };
}
export function findPdf(setup,term,page){
  return action('Belge içinde arayın','PDF Okuyucu’da <b>Ara</b> ile “'+term+'” ifadesini bulun. Eşleşmenin hangi sayfada olduğuna bakın.',
    'Ctrl + F ile aramayı açın. Arama kutusuna '+term+' yazın.','Arama, uzun belgelerde doğru sayfaya götürür.',
    e=>e.type==='pdf-find'&&fold(e.q)===fold(term)&&e.found>0&&e.page===page,setup);
}
export function wordEdit(title,text,initial,expected,hint,done){
  const validate=typeof expected==='function'?expected:v=>fold(v).replace(/[.!]$/,'')===fold(expected).replace(/[.!]$/,'');
  return action(title,text,hint,done,(e,c)=>e.type==='doc-input'&&validate(clean(c.d.find('word')?.api.info().text)),
    c=>{const w=c.d.find('word');if(w)c.d.destroy(w);maxed(c,'word',{html:initial.split('\n').map(t=>'<p>'+t+'</p>').join('')});});
}
export function saveAs(name,app='word',verify=()=>true,allowFolder){
  const [type,ext]=app==='pdf'?['doc-pdf','pdf']:app==='word'?['doc-save','docx']:['xl-save','xlsx'];
  const suggestion=app==='pdf'?'Dosya menüsünde PDF olarak kaydet seçeneğini kullanın.':'Dosya → Farklı Kaydet ile kaydedin.';
  return action('Teslim kopyasını kaydedin','Çalışmanızı <b>Belgeler</b> klasörüne <b>'+name+'.'+ext+'</b> adıyla kaydedin.',suggestion+' Uzantı otomatik eklenir.',
    'Dosya adı ve konumu teslimden önce kontrol edilir.',(e,c)=>{
      if(e.type!==type)return false;
      const folderOk=e.folder==='docs'||(allowFolder&&allowFolder(e,c));
      if(!folderOk||fold(e.name)!==fold(name+'.'+ext)){c.warn('Belgeler içinde '+name+'.'+ext+' adını kullanın.');return false;}
      if(!verify(c)){c.warn('Kaydetmeden önce içeriği önceki görevle karşılaştırın.');return false;}
      return true;
    });
}
export function mail(title,to,subject,instruction,words,attachment){
  const files=[attachment].flat().filter(Boolean);
  return action(title,'Benzetimde yeni posta hazırlayın. Alıcı <b>'+to+'</b>, konu <b>'+subject+'</b> olsun. '+instruction+
    (attachment?' Yalnızca <b>'+files.join(' ve ')+'</b> adlı '+(files.length===1?'dosyayı':'dosyaları')+' ekleyin.':' Ek kullanmayın.')+' Gönder’e basın.',
    'Posta → Yeni posta. Mesajda '+words.join(', ')+' bilgilerine yer verin.','Alıcı, konu, ileti ve ekler kontrol edildi.',
    (e,c)=>{
      if(e.type!=='mail-send')return false;
      const fail=e.toList.length!==1||fold(e.toList[0])!==fold(to)||e.cc.length||e.bcc.length?'Alıcıları kontrol edin.':
        fold(e.subject)!==fold(subject)?'Konu satırını kontrol edin.':!includes(e.body,words)?'Mesajdaki bilgiler eksik.':
        e.attachments.length!==files.length||files.some(f=>!e.attachments.map(fold).includes(fold(f)))?'Ekleri kontrol edin.':'';
      if(fail)c.warn(fail+' Yeni posta ile tekrar deneyin.');
      return !fail;
    },c=>maxed(c,'mail'));
}
export const cell=(c,key)=>c.d.find('sheet')?.api.cell(key)||{};
export function sheet(rows){
  return c=>{
    const cells={},fmt={};
    rows.forEach((row,i)=>row.forEach((v,j)=>{
      const addr='ABCDEFGH'[j]+(i+1);
      cells[addr]=String(v);
      if(!i)fmt[addr]={b:true,bg:'#d9f2e6'};
    }));
    const w=c.d.find('sheet');if(w)c.d.destroy(w);
    maxed(c,'sheet',{data:{cells,fmt,colW:{0:13,1:11,2:11,3:11,4:11}}});
  };
}
export function calculate(title,text,address,formula,total,done,rows,opts){
  // İkinci veriyle de doğrula. Sonucu elle yazmak veya formülde sabit kullanmak yetmez.
  const refs=[...new Set(formula.match(/[A-P]\d+/g))];
  for(const [,col,start,endCol,end] of formula.matchAll(/([A-P])(\d+):([A-P])(\d+)/g)){
    for(let i=col.charCodeAt(0);i<=endCol.charCodeAt(0);i++)for(let n=+start;n<=+end;n++){
      const key=String.fromCharCode(i)+n;
      if(!refs.includes(key))refs.push(key);
    }
  }
  const check=c=>{
    if(opts?.req&&!Object.entries(opts.req).every(([a,v])=>cell(c,a).value===v))return false;
    const {raw='',value}=cell(c,address);
    if(!raw.startsWith('=')||typeof value!=='number'||Math.abs(value-total)>.001)return false;
    try{
      return [0,1,2].every(seed=>{
        const get=a=>{
          if(!refs.includes(a))throw new Error('Beklenmeyen hücre');
          const original=cell(c,a).value;
          return !seed?original:typeof original==='string'?(refs.indexOf(a)===seed-1?original:'_'):7*seed+refs.indexOf(a)**seed*3;
        };
        return evaluate(raw.slice(1),get)===evaluate(formula.slice(1),get);
      });
    }catch{return false;}
  };
  const body=opts?.hint?text:text+' Sonucu <b>'+address+'</b> hücresinde formülle hesaplayın.';
  const hintText=opts?.hint||address+' için '+formula+' yazıp Enter’a basın.';
  return {...action(title,body,hintText,done,(e,c)=>e.type.startsWith('xl-')&&check(c),rows&&sheet(rows)),check};
}
export function values(title,text,required,hint,done,rows){
  const check=c=>Object.entries(required).every(([a,v])=>{
    const {raw,value}=cell(c,a);
    const num=typeof v==='number'?v:/^\d+([.,]\d+)?$/.test(String(v).trim())?Number(String(v).trim().replace(',','.')):NaN;
    if(!Number.isNaN(num)&&typeof value==='number')return Math.abs(value-num)<0.001;
    return fold(raw)===fold(v);
  });
  return {...action(title,text,hint,done,(e,c)=>e.type.startsWith('xl-')&&check(c),rows&&sheet(rows)),check};
}
