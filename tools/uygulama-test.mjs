// node tools/uygulama-test.mjs
import { JSDOM } from 'jsdom';
import { build } from 'esbuild';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const tmp=mkdtempSync(join(tmpdir(),'uygulama-'));
try {
  const outfile=join(tmp,'sinav.cjs');
  await build({stdin:{contents:"export * from './src/dersler/lessons/index.js';export * from './src/dersler/lessons/uygulama.js'",resolveDir:process.cwd()},
    platform:'node',bundle:true,loader:{'.webp':'dataurl'},outfile});
  const {WEEKS,LESSONS,examResult}=createRequire(import.meta.url)(outfile);
  const ids=LESSONS.filter(l=>l.id).map(l=>l.id);
  assert.equal(new Set(ids).size,ids.length);
  const weeks=WEEKS.filter(w=>w.no);
  assert.equal(weeks.length,22);
  const revised=LESSONS.filter(l=>l.progressVersion==='uygulama-2');
  assert.equal(revised.length,55);
  const dom=new JSDOM('<main></main>');
  const root=dom.window.document.querySelector('main');
  globalThis.document=dom.window.document;
  let workshops=0;
  for(const l of revised){
    assert.equal(l.stage,'desktop',l.id);
    assert(l.steps.at(-1).final,l.id);
    for(const step of l.steps.slice(1,-1)){
      assert(step.on&&step.title&&step.html&&!step.scene,l.id+' / '+step.title);
      if(!step.workshop)continue;
      workshops++;
      let passed=false;
      step.workshop(root,{warn(){},emit:()=>{passed=true;}});
      root.querySelector('form').onsubmit(new dom.window.Event('submit',{cancelable:true}));
      assert(!passed,'Boş yanıt kabul edildi '+l.id+' / '+step.title);
    }
  }
  delete globalThis.document;
  dom.window.close();
  const last=id=>LESSONS.find(l=>l.id===id).steps.at(-2);
  const packet={type:'mail-send',toList:['ik@ornek.test'],cc:[],bcc:[],subject:'BK42 - Deniz Kaya',
    body:'BK42 için özgeçmiş ve çalışma örneği',attachments:['CV.pdf']};
  const ctx={warn(){}};
  assert(!last('is-ilani').on(packet,ctx));
  assert(last('is-ilani').on({...packet,attachments:['Ornek.pdf','CV.pdf']},ctx));
  function formulaTest(step,addr,inputs,total,good,bad){
    const check=raw=>step.check({d:{find:()=>({api:{cell:key=>key===addr?{raw,value:total}:{value:inputs[key]}}})}});
    assert(check(good),step.title);
    assert(!check(bad),step.title);
    assert(!check(String(total)),step.title);
  }
  formulaTest(last('anket-kur'),'C2',{B2:'Sabah',B3:'Öğle',B4:'Sabah'},2,'=EĞERSAY(B2:B4;"Sabah")','=2');
  formulaTest(LESSONS.find(l=>l.id==='kurs-yoklama').steps.find(s=>s.check),'F2',
    {B2:'İ',C2:'İ',D2:'Y',E2:'G'},1,'=EĞERSAY(B2:E2;"Y")','=1');
  formulaTest(last('csv-aktar'),'D4',{D2:12.5,D3:8.25},20.75,'=D2+D3','=D2+8,25');
  console.log(revised.length+' ders, '+workshops+' görev penceresi, ek ve formül kontrolleri geçti.');
  for(const {lessons,no} of weeks) {
    const exam=lessons.find(l=>l.exam);
    if(no>=16) {
      const visible=lessons.filter(l=>!l.optional);
      assert.equal(visible.length,10,'Hafta '+no);
      assert.equal(visible[8],exam);
      assert(visible.slice(0,8).every(l=>l.steps.some(s=>s.on)));
    }
    assert.equal(lessons.filter(l=>l.exam).length,1);
    assert.equal(lessons[lessons.indexOf(exam)+1].id,'test'+no);
    assert(lessons.some(l=>l.optional));
    assert(lessons.filter(l=>l.optional).every(l=>l.steps.every(s=>!s.manual)));
    for(const seed of [0,1,2,79,1142]){
      exam.prepare(seed);
      const stats={};
      for(const [i,s] of exam.steps.entries()){
        if(!i||s.final)continue;
        assert(s.on&&!s.manual&&s.hint&&s.points>0,s.title);
        assert(lessons.some(l=>l.id===s.review),no+' '+s.review);
        stats[i]={skipped:true,t:1,w:0};
      }
      assert.equal(examResult(exam,{}).score,0);
      assert.equal(examResult(exam,{stats}).score,0);
      for(const s of Object.values(stats))s.skipped=false;
      assert.equal(examResult(exam,{stats}).score,100);
      stats[1].h=true;
      assert.equal(examResult(exam,{stats}).score,100-Math.round(exam.steps[1].points*.2));
      stats[1].skipped=true;
      assert.equal(examResult(exam,{stats}).score,100-exam.steps[1].points);
    }
  }
  console.log('22 sınav, 110 örnek, tekrar bağlantıları, ev çalışmaları ve puanlama doğrulandı.');
} finally { rmSync(tmp,{recursive:true,force:true}); }
