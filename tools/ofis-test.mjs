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
    assert.equal(list.length,[36,45,30][no-10]);
    assert.equal(new Set(list.map(l=>l.section)).size,5);
    assert(list.every(l=>l.steps.every(s=>!s.manual)));
    assert(list.at(-2).exam && list.at(-1).test);
    const added=list.filter(l=>/^(xl-pratik|xl-atolye|ppt-proje|ppt-atolye|doc-atolye)-/.test(l.id));
    assert.equal(added.length,[12,24,15][no-10]);
    for(const l of added){
      assert(l.steps.slice(1,-1).every(s=>s.on&&s.hint),l.title);
      assert.equal(l.stage,'desktop',l.title);
      assert(l.steps.every(s=>!s.scene),l.title);
      if(!l.id.includes('-atolye-'))continue;
      assert(l.steps.slice(1,-1).every(s=>typeof s.activity==='function'),l.title);
      let opened;
      l.setup({d:{ensure(app,args){opened={app,args};return {max:true};}}});
      assert.equal(opened.app,['word','sheet','slides'][no-10],l.title);
      const {html,data}=opened.args;
      assert(no===10?html:no===11?data.cells.A1:data.slides.length,l.title);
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
  const cells={A1:'Ekmek',A2:'Süt',A3:'Elma',B1:15,B2:25,B3:10,B4:'=B1+25+B3'};
  const api={cell:a=>({raw:cells[a],value:a==='B4'?50:cells[a]})};
  const ctx={d:{find:()=>({api})}};
  assert(!exam(11)[2].on({},ctx));
  cells.B4='=TOPLA(B1:B3)';
  assert(exam(11)[2].on({},ctx));
  assert(exam(11)[3].on({type:'xl-save',name:'sepet-10.xlsx'},ctx));
  cells.A2='Eksik';
  assert(!exam(11)[3].on({type:'xl-save',name:'sepet-10.xlsx'},ctx));
  const deck={theme:'mavi',slides:['Kitap Günü','Salı 11.00','Salon 10'].map(title=>({title}))};
  deck.slides[1].items=['Kayıt masası'];
  api.info=()=>deck;
  assert(exam(12)[3].on({type:'ppt-save',name:'program-10.pptx'},ctx));
  const show={type:'ppt-show-exit',from:0,at:2,allSeen:true};
  assert(exam(12)[4].on(show,ctx));
  assert(!exam(12)[4].on({...show,allSeen:false},ctx));
  assert(!exam(12)[4].on({...show,type:'ppt-show-start'},ctx));
  console.log('51 ders, 15 formülün iki veri kümesi ve sınav kontrolleri doğrulandı.');
} finally {rmSync(tmp,{recursive:true,force:true});}
