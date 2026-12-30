// Node ortamında Office simülatörleri için etkileşim testleri. jsdom gerektirir.
import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const require=createRequire(import.meta.url);
const {JSDOM}=require('jsdom');
const tmp=mkdtempSync(join(tmpdir(),'ofis-ui-'));
const {window:w}=new JSDOM('<main></main>');
Object.assign(globalThis,{
  window:w,document:w.document,DOMParser:w.DOMParser,Node:w.Node,NodeFilter:w.NodeFilter,
  HTMLElement:w.HTMLElement,MutationObserver:w.MutationObserver,ResizeObserver:class {observe(){} disconnect(){}},
  getComputedStyle:w.getComputedStyle,getSelection:w.getSelection.bind(w),requestAnimationFrame:fn=>fn(),
  addEventListener:w.addEventListener.bind(w),removeEventListener:w.removeEventListener.bind(w)
});
w.HTMLCanvasElement.prototype.getContext=()=>({measureText:t=>({width:t.length*7})});
w.HTMLElement.prototype.scrollIntoView=()=>{};
Object.defineProperty(w.HTMLElement.prototype,'innerText',{get(){return this.textContent},set(v){this.textContent=v}});
document.execCommand=()=>true;
document.queryCommandState=()=>false;
document.queryCommandValue=()=>'';
const errors=[];
w.addEventListener('error',e=>errors.push(e.error));
let saved;
const desk={
  dialogs:{busy:false,ask:async()=>'cancel',file:async()=>({name:'örnek',folder:'docs'})},
  fs:{dialogApi:()=>({}),write:(d,n,data)=>{saved=data;}},toast(){}
};
function app(factory,args={}){
  const body=document.createElement('div');
  document.body.append(body);
  const api=factory({desk,args,body,emit(){},setTitle(){}});
  return [api,s=>body.querySelector(s)];
}
const key=(node,k,ctrlKey=true,shiftKey=false)=>node.dispatchEvent(new w.KeyboardEvent('keydown',{
  key:k,code:k.length===1?'Key'+k.toUpperCase():k,ctrlKey,shiftKey,bubbles:true,cancelable:true
}));
const wait=()=>new Promise(r=>setTimeout(r,15));
try{
  const outfile=join(tmp,'apps.cjs');
  await build({stdin:{contents:['sheet','word','slides'].map(name=>"export * from './src/dersler/apps/"+name+".js';").join('\n') + "export {examFor} from './src/dersler/lessons/uygulama.js';",
    resolveDir:process.cwd()},platform:'node',loader:{'.webp':'dataurl'},bundle:true,outfile});
  const {sheet,word,slides,examFor}=require(outfile);
  // Gerçek simülatörlerle her bağımsız taslağı aç. İlk olay boş taslağa puan vermemeli.
  for (const no of [10,11,12]) {
    const exam=examFor(no);
    for(const step of exam.steps.slice(1,-1)){
      let current;
      const ctx={d:{
        power:'desktop',closeAll(){current=null;},find:()=>current,
        fs:{find(){},create(folder,file){return file;}},
        ensure(name,args){
          const factory={word,sheet,slides}[name];
          if(!factory)return {max:true};
          const [api,query]=app(factory,args);
          return current={api,query,max:true,name};
        }
      }};
      step.setup?.(ctx);
      if(!current) continue;
      const type={word:'doc-input',sheet:'xl-edit',slides:'ppt-input'}[current.name];
      assert(!step.on({type},ctx),step.title);
      if(no===12 && step.review==='sunu' && step.title==='Davet kapağı'){
        const boxes=current.query('.pp-slide').querySelectorAll('[contenteditable="true"]');
        for(const [i,value] of ['Fotoğraf Atölyesi','10 Mayıs'].entries()){
          boxes[i].textContent=value;
          boxes[i].dispatchEvent(new w.Event('input',{bubbles:true}));
          assert.equal(step.on({type},ctx),i===1);
        }
      }
    }
  }
  const [doc,d]=app(word);
  const footer=d('.wd-ftxt'),page=d('.wd-page');
  d('[data-pn="orta"]').click();
  d('[data-orient="yatay"]').click();
  assert(page.classList.contains('yatay'));
  key(page,'z');
  assert(!page.classList.contains('yatay'));
  assert.equal(d('.wd-pn').hidden,false);
  key(page,'z');
  assert(d('.wd-pn').hidden);
  key(page,'y');
  assert.equal(d('.wd-pn').dataset.pos,'orta');
  assert.equal(footer,d('.wd-ftxt'));
  footer.textContent='Test';
  footer.dispatchEvent(new w.Event('input',{bubbles:true}));
  assert.equal(await doc.confirmClose(),false);
  key(page,'s');
  await wait();
  assert.equal(saved.footer,'Test');
  assert.equal(saved.pageNum,'orta');
  page.innerHTML='<p>Bahçe bahçe</p>';
  page.dispatchEvent(new w.Event('input',{bubbles:true}));
  d('.wd-fq').value='bahçe';
  d('.wd-rq').value='ev';
  d('[data-f="all"]').click();
  assert.equal(page.textContent,'Ev ev');
  key(page,'z');
  assert.equal(page.textContent,'Bahçe bahçe');
  console.log('Word · Alt bilgi, numara, yön, kaydetme, değiştirme ve geri alma geçti.');

  const [ppt,p]=app(slides,{data:{theme:'beyaz',music:'Ses',musicAt:1,slides:[
    {layout:'title',title:'<a href="slayt:2">Git</a>'},{layout:'title',title:'Son'}
  ]}});
  key(p('.pp-slide'),'m');
  await wait();
  assert.equal(ppt.info().slides.length,3);
  const list = p('.pp-slide .pp-body');
  for (const text of ['Bir','İki','Üç']) {
    p('.pp-add-item').click();
    assert.equal(getSelection().anchorNode,list.lastElementChild);
    list.lastElementChild.textContent=text;
    list.dispatchEvent(new w.Event('input',{bubbles:true}));
  }
  assert.deepEqual([...list.children].map(li=>li.textContent),['Bir','İki','Üç']);
  for (const viaKey of [false,true]) {
    p('[data-shape="arrow"]').click();
    assert(p('.pp-slide .pp-shp-arrow'));
    assert(!p('.pp-delete-selected').hidden);
    if (viaKey) key(p('.pp-slide'),'Delete',false);
    else p('.pp-delete-selected').click();
    assert(!p('.pp-slide .pp-shp'));
    assert(p('.pp-delete-selected').hidden);
  }
  assert.equal(p('.pp-slide .pp-body').children.length,3);
  assert.equal(ppt.info().slides[0].links[0].href,'slayt:3');
  assert.equal(ppt.info().musicAt,2);
  key(p('.pp-thumbs'),'Delete',false);
  assert.equal(ppt.info().musicAt,1);
  assert.equal(ppt.info().slides[0].links[0].href,'slayt:2');
  key(p('.pp-thumbs'),'Delete',false);
  assert.equal(ppt.info().music,null);
  assert.equal(ppt.info().slides[0].links.length,0);
  ppt.show();
  const show = p('.pp-show');
  assert(!show.hidden);
  key(show,'p');
  assert(show.classList.contains('pp-pen'));
  for (const type of ['pointerdown','pointermove','pointerup'])
    show.dispatchEvent(new w.MouseEvent(type,{bubbles:true,clientX:30,clientY:50}));
  assert(p('.pp-ink-live polyline'));
  key(show,'e',false);
  assert(!p('.pp-ink-live polyline'));
  key(show,'Escape',false);
  console.log('PowerPoint · Gösteride Ctrl+P, çizim ve E geçti.');
  console.log('PowerPoint · Ctrl+M, silme, bağlantı ve ses testleri geçti.');

  const [xl,x]=app(sheet,{data:{sheets:[{name:'Özet',cells:{A1:'=TOPLA(Ocak!B1:B2)'}},{name:'Ocak',cells:{B1:'20',B2:'10'}}]}});
  assert.equal(xl.cell('A1').value,30);
  x('.xl-sh[data-i="1"]').dispatchEvent(new w.MouseEvent('dblclick',{bubbles:true}));
  x('.xl-shin').value='Yeni Ay';
  key(x('.xl-shin'),'Enter',false);
  assert.equal(xl.cell('A1').value,30);
  assert.equal(xl.cell('A1').raw,"=TOPLA('Yeni Ay'!B1:B2)");
  x('.xl-shadd').click();
  assert.equal(await xl.confirmClose(),false);
  const f=x('.xl-formula');
  f.focus();
  f.value='123';
  f.dispatchEvent(new w.Event('input',{bubbles:true}));
  key(f,'s');
  await wait();
  assert.equal(saved.cells.A1,'123');
  assert.equal(saved.sheets[0].cells.A1,"=TOPLA('Yeni Ay'!B1:B2)");
  const [bk,b]=app(sheet,{data:{cells:{A1:'Ocak',B1:'-12',A2:'Şubat',B2:'23'}}});
  for(const k of ['ArrowRight','ArrowDown'])key(b('.xl-wrap'),k,false,true);
  b('[data-act="chart"]').click();
  assert(Number(b('.xl-chart rect').getAttribute('height'))>0);
  b('[data-act="line"]').click();
  assert.equal(bk.chart.type,'line');
  assert.equal(b('.xl-chart').querySelectorAll('circle').length,2);
  b('.xl-shadd').click();
  assert.equal(bk.chart,null);
  b('.xl-sh').click();
  assert.equal(bk.chart.type,'line');
  key(b('.xl-wrap'),'s');
  await wait();
  const [bk2,b2]=app(sheet,{data:saved});
  assert.equal(bk2.chart.type,'line');
  assert(!b2('.xl-chart').hidden);
  b2('.xl-ch-x').click();
  assert.equal(bk2.chart,null);
  key(b2('.xl-wrap'),'z');
  assert.equal(bk2.chart.type,'line');
  assert.deepEqual(errors,[]);
  console.log('Excel · Formül, sekme, kaydetme, grafik ve geri alma testleri geçti.');
}finally{
  w.close();
  rmSync(tmp,{recursive:true,force:true});
}
