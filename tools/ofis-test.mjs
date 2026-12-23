import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const tmp=mkdtempSync(join(tmpdir(),'ofis-'));
try {
  const outfile=join(tmp,'ofis.cjs');
  await build({stdin:{contents:`
    export * from './src/dersler/lessons/index.js';
    export * from './src/dersler/lessons/ofis-excel.js';
    export * from './src/dersler/apps/sheet.js';
    export {updateSlideOrder} from './src/dersler/apps/slides.js';
  `,resolveDir:process.cwd()},platform:'node',bundle:true,loader:{'.webp':'dataurl'},outfile});
  const {WEEKS,cases,formulaLessons,exerciseData,evaluate,parseAddr,shiftFormula,renameReferences,updateSlideOrder}=createRequire(import.meta.url)(outfile);
  const visible=no=>WEEKS.find(w=>w.no===no).lessons.filter(l=>!l.optional);
  for(const no of [10,11,12]){
    const list=visible(no);
    assert.equal(list.length,[24,26,15][no-10]);
    assert.equal(new Set(list.map(l=>l.section)).size,5);
    assert(list.every(l=>l.steps.every(s=>!s.manual)));
    assert(list.at(-2).exam && list.at(-1).test);
    const added=list.filter(l=>l.id.startsWith('xl-pratik-'));
    assert.equal(added.length,[0,5,0][no-10]);
    for(const l of added){
      assert(l.steps.slice(1,-1).every(s=>s.on&&s.hint),l.title);
      assert.equal(l.stage,'desktop',l.title);
      assert(l.steps.every(s=>!s.scene),l.title);
    }
  }
  assert.deepEqual(parseAddr('P80'),{r:79,c:15});
  assert.equal(parseAddr('Q1'),null);
  assert.equal(evaluate('EĞER(1=1;4;1/0)'),4);
  assert.equal(evaluate('EĞERHATA(1/0;"Yok")'),'Yok');
  assert.equal(evaluate('TOPLA(i1:i2)',a=>a==='I1'?1:2),3);
  assert.throws(()=>evaluate('ÇOKETOPLA(A1:A3;B1:B2;1)',()=>1));
  for(const [i,[id,title,,head,rows,formula,first,input,newValue,last]] of cases.entries()){
    const {cells,sheets}=exerciseData(id,head,rows);
    const out='ABCD'[head.split('|').length-1]+'2';
    const get=(a,name)=>{
      const v=(name?sheets.find(s=>s.name.toLocaleUpperCase('tr')===name).cells:cells)[a];
      return v===undefined?'':isNaN(+v)?v:+v;
    };
    const api={cell:a=>({raw:cells[a],value:a===out?evaluate(formula,get):get(a)})};
    const ctx={d:{find:()=>({api})}},event={type:'xl-edit'};
    const [,start,change]=formulaLessons[i].steps;
    cells[out]=String(first);
    assert(!start.on(event,ctx),title);
    cells[out]='='+formula;
    assert.equal(api.cell(out).value,first,title);
    assert(start.on(event,ctx),title);
    assert(!change.on(event,ctx),title);
    cells[input]=newValue;
    assert.equal(api.cell(out).value,last,title);
    assert(change.on(event,ctx),title);
  }
  const renamed=renameReferences('=Ocak!B1&"Ocak!B1"','Ocak',"Ali'nin ayı");
  assert.equal(renamed,"='Ali''nin ayı'!B1&\"Ocak!B1\"");
  assert.equal(evaluate(renamed.slice(1),(a,name)=>name),"ALİ'NİN AYIOcak!B1");
  assert.equal(shiftFormula("='B1'!B2+A1!B2",1,0),"='B1'!B3+A1!B3");
  assert.throws(()=>evaluate(renameReferences('=Ocak!B1','Ocak',null).slice(1)),/#BAŞV!/);
  const linked={music:'test',musicAt:1,slides:[{shapes:[{link:'slayt:2'},{link:'next'}]},{},{}]};
  updateSlideOrder(linked,list=>list.unshift(list.pop()));
  assert.equal(linked.musicAt,2);
  assert.equal(linked.slides[1].shapes[0].link,'slayt:3');
  assert.equal(linked.slides[1].shapes[1].link,'next');
  const exam=no=>visible(no).at(-2).steps;
  // Bağımsız görevlerin hem doğru hem de eksik teslimlerini sınayın.
  const check=(no,title,api,event,expected=true)=>{
    const step=exam(no).find(s=>s.title===title);
    assert(step,title);
    assert.equal(!!step.on(event,{d:{find:()=>({api})},warn(){}}),expected,title);
  };
  const doc={text:'Kitap Günü Salon 10',blocks:[{text:'Kitap Günü',bold:true,align:'center',size:14,sizes:[14]}]};
  const wordApi={info:()=>doc};
  check(10,'Duyuru başlığı',wordApi,{type:'doc-input'});
  doc.blocks[0].sizes.push(11);
  check(10,'Duyuru başlığı',wordApi,{type:'doc-input'},false);
  for(const [title,type,name] of [['Düzenlenebilir kopya','doc-save','duyuru-10.docx'],['Paylaşım kopyası','doc-pdf','duyuru-10.pdf']]){
    check(10,title,wordApi,{type,name,folder:'docs'});
    check(10,title,wordApi,{type,name,folder:'desktop'},false);
  }
  const raw={D2:'=B2*C2',D3:'=B3*C3',D4:'=B4*C4',D5:'=TOPLA(D2:D4)',D6:'=ORTALAMA(D2:D4)'};
  const vals={D2:500,D3:100,D4:600,D5:1200,D6:400};
  const sheetApi={cell:a=>({raw:raw[a],value:vals[a]})};
  for(const [title,key] of [['Tutarları hesaplama','D2'],['Satış özeti','D5']]){
    check(11,title,sheetApi,{type:'xl-edit'});
    const original=raw[key];
    raw[key]=String(vals[key]);
    check(11,title,sheetApi,{type:'xl-edit'},false);
    raw[key]=original;
  }
  const save={type:'xl-save',name:'rapor-10.xlsx',folder:'docs'};
  check(11,'Raporu saklama',sheetApi,save);
  vals.D5=0;
  check(11,'Raporu saklama',sheetApi,save,false);
  const deck={theme:'mavi',slides:[{layout:'title',title:'Fotoğraf Atölyesi',sub:'10 Mayıs'}, {}, {}]};
  const ppt={info:()=>deck};
  check(12,'Davet kapağı',ppt,{type:'ppt-input'});
  deck.slides[0].sub='11 Mayıs';
  check(12,'Davet kapağı',ppt,{type:'ppt-input'},false);
  deck.slides.forEach(s=>s.trans='fade');
  check(12,'Görsel bütünlük',ppt,{type:'ppt-trans'});
  deck.slides[2].trans='none';
  check(12,'Görsel bütünlük',ppt,{type:'ppt-trans'},false);
  const show={type:'ppt-show-exit',from:0,at:2,allSeen:true};
  check(12,'Sahne kontrolü',ppt,show);
  for(const patch of [{allSeen:false},{from:1},{rehearse:true},{type:'ppt-show-start'}]){
    check(12,'Sahne kontrolü',ppt,{...show,...patch},false);
  }
  for(const [label,type,ext] of [['Düzenlenebilir sunu','ppt-save','pptx'],['Paylaşım kopyası','ppt-pdf','pdf']]){
    const event={type,folder:'docs',name:'Atölye-12.'+ext};
    check(12,label,ppt,event);
    check(12,label,ppt,{...event,folder:'desktop'},false);
  }
  console.log('Ofis haftaları (24/26/15 ders), 5 formülün iki veri kümesi ve sınav kontrolleri doğrulandı.');
} finally {rmSync(tmp,{recursive:true,force:true});}
