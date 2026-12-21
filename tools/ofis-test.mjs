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
  // Hafta 10 (Word) uygulama sınavı doğrulaması (seed=0 → n=10, topic='Kitap')
  const wordDoc={
    folder:'docs', fileName:'etkinlik-10.docx', pageNum:'orta', layout:{margin:'normal'},
    table:{headShade:true},
    blocks:[
      {tag:'P',text:'Kitap Günü Duyurusu',bold:true,align:'center',sizes:[14],size:14},
      {tag:'P',text:'Halk Eğitim Merkezi bünyesinde Salı günü saat 11.00 itibarıyla 10 kişilik salonda kitap etkinliği düzenlenecektir.',align:'justify',lh:1.5},
      {tag:'P',text:'Etkinlik süresince aşağıdaki oturum planı uygulanacaktır. Katılımcıların başlangıç saatinden on beş dakika önce salonda bulunmaları rica olunur.',align:'justify',lh:1.5},
      {tag:'UL',text:'Kimlik\nKalem',items:['Kimlik','Kalem']},
    ],
  };
  const wCtx={d:{find:()=>({api:{info:()=>wordDoc}})}};
  assert.equal(exam(10).length,10);
  assert(exam(10)[1].on({},wCtx));
  assert(exam(10)[2].on({},wCtx));
  assert(exam(10)[3].on({},wCtx));
  assert(exam(10)[4].on({},wCtx));
  assert(exam(10)[5].on({},wCtx));
  assert(exam(10)[6].on({},wCtx));
  assert(exam(10)[7].on({type:'doc-save',name:'duyuru-10.docx'},wCtx));
  assert(exam(10)[8].on({type:'doc-pdf',name:'duyuru-10.pdf'},wCtx));

  // Hafta 11 (Excel) uygulama sınavı doğrulaması (seed=0 → n=10, amount=25)
  const cells={
    A1:'Ürün',B1:'Adet',C1:'Birim Fiyat',D1:'Tutar',E1:'Durum',
    A2:'Defter',B2:10,C2:55,D2:'=B2*C2',E2:'=EĞER(D2>=500;"Yüksek";"Normal")',
    A3:'Kalem',B3:4,C3:25,D3:'=B3*C3',E3:'=EĞER(D3>=500;"Yüksek";"Normal")',
    A4:'Çanta',B4:2,C4:300,D4:'=B4*C4',E4:'=EĞER(D4>=500;"Yüksek";"Normal")',
    A5:'Dosya',B5:5,C5:20,D5:'=B5*C5',E5:'=EĞER(D5>=500;"Yüksek";"Normal")',
    D6:'=D2+100+600+100',D7:'=ORTALAMA(D2:D5)',
  };
  const vals={D2:550,D3:100,D4:600,D5:100,D6:1350,D7:337.5,E2:'Yüksek',E3:'Normal',E4:'Yüksek',E5:'Normal'};
  const api={
    chart:{range:'A1:D5'},
    cell:a=>({raw:cells[a],value:a in vals?vals[a]:cells[a],bold:/^[A-E]1$/.test(a),f:/^D[2-7]$/.test(a)?'tl':null}),
  };
  const ctx={d:{find:()=>({api})}};
  assert.equal(exam(11).length,10);
  assert(exam(11)[1].on({},ctx));
  assert(exam(11)[2].on({},ctx));
  assert(!exam(11)[3].on({},ctx));
  cells.D6='=TOPLA(D2:D5)';
  assert(exam(11)[3].on({},ctx));
  assert(exam(11)[4].on({},ctx));
  assert(exam(11)[5].on({},ctx));
  assert(exam(11)[6].on({},ctx));
  assert(exam(11)[7].on({},ctx));
  assert(exam(11)[8].on({type:'xl-save',name:'rapor-10.xlsx'},ctx));
  cells.D6='1350';
  assert(!exam(11)[8].on({type:'xl-save',name:'rapor-10.xlsx'},ctx));

  // Hafta 12 (PowerPoint) uygulama sınavı doğrulaması (seed=0 → n=10, topic='Kitap', day='Salı', hour='11.00')
  const deck={
    theme:'mavi', slideNum:true,
    slides:[
      {title:'Kitap Günü',sub:'Salı 11.00',items:[],img:false,trans:'fade',anim:'none',anims:[]},
      {title:'Program',sub:'',items:['Kayıt masası','Açılış','Atölye'],img:false,trans:'fade',anim:'fade',anims:[]},
      {title:'Etkinlik Alanı',sub:'',items:[],img:true,trans:'fade',anim:'none',anims:[]},
      {title:'Salon 10',sub:'',items:[],img:false,trans:'fade',anim:'none',anims:[]},
    ],
  };
  api.info=()=>deck;
  assert.equal(exam(12).length,10);
  assert(exam(12)[1].on({},ctx));
  assert(exam(12)[2].on({},ctx));
  assert(exam(12)[3].on({},ctx));
  assert(exam(12)[4].on({},ctx));
  assert(exam(12)[5].on({},ctx));
  assert(exam(12)[6].on({},ctx));
  assert(exam(12)[7].on({type:'ppt-save',name:'program-10.pptx'},ctx));
  const show={type:'ppt-show-exit',from:0,at:3,allSeen:true};
  assert(exam(12)[8].on(show,ctx));
  assert(!exam(12)[8].on({...show,allSeen:false},ctx));
  assert(!exam(12)[8].on({...show,type:'ppt-show-start'},ctx));
  console.log('Ofis haftaları (24/26/15 ders), 5 formülün iki veri kümesi ve sınav kontrolleri doğrulandı.');
} finally {rmSync(tmp,{recursive:true,force:true});}
