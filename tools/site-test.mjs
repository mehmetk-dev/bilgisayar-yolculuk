import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:
  ['site/defter','site/gunler','site/teslim','site/tablolar','buro','kayit'].map(f=>"export * from './src/dersler/simulasyon/"+f+".js';").join('\n')+
  "export { VFS } from './src/dersler/vfs.js';"},format:'iife',globalName:'site',bundle:true,write:false});
const ctx={structuredClone,Blob,document:new JSDOM('').window.document};
vm.runInNewContext(outputFiles[0].text,ctx);
const {ledger,assignment,prepare,assess,review,chart,verifySheet,seed,snapshot,VFS,openOfficeProgress,mergeSim}=ctx.site;
export function scenario(fee,firm) {
  let pc={sim:{buro:{days:[]},magaza:{days:[]}}},peak=0;
  const open=()=>openOfficeProgress(()=>pc,s=>{pc=structuredClone(s);},'site');
  const cases=[];
  for(let day=1;day<=20;day++) {
    let p=open();
    const {days}=p.state(),l=ledger(days,fee),first=assignment(day,l,firm),job=assignment(day,l,firm,true),fs=new VFS();
    seed(fs,day,{},false);
    prepare(fs,job,l,days);
    const state={answers:job.fields.map(f=>String(f.value)),reviewed:true,filtered:true,revised:!!first.pending};
    assert.equal(review(job,state.answers),-1);
    assert.equal(review(job,[]),0);
    const check=m=>assess(fs,job,l,days,state,m);
    assert.ok(check().error);
    if(job.folders) {
      const root=fs.create('docs',{type:'folder',name:'Ocak'}).id;
      ['Daire listesi','Devir fişi','Bakım planı'].forEach((n,i)=>fs.move(fs.find('desktop',n+'.docx').id,fs.create(root,{type:'folder',name:job.folders[i]}).id));
    }
    const t=job.sheet;
    if(t) {
      const c=fs.find('docs',t.name).content.cells;
      for(const [a,e] of t.checks) c[a]='='+e;
      assert.equal(verifySheet(t,c),'',day+' Excel');
      assert.ok(verifySheet(t,{...c,[t.checks[0][0]]:'=0'}));
    }
    if(job.doc) fs.write('docs','Not.pdf',{format:'pdf',html:job.doc.terms.join(' · ')});
    if(job.slides) fs.write('docs','Ocak.pptx',{slides:[{title:'Çamlık Sitesi'},{title:'Gider',chart:{type:'bar',data:chart(l)}},{title:[l.received,l.expense,l.cash].join(' · ')}]});
    if(job.archive) {
      const id=fs.find('docs','Ocak kapanış').id;
      const z=fs.compress([id],'docs','Ocak.zip');
      const copy=structuredClone(z.content);
      z.content.zip[0].children.pop();
      assert.ok(check().error);
      z.content=copy;
    }
    const {to,terms,attachments,bcc}=job.out;
    const mail={to,subject:'Ocak raporu',body:terms.join(' · '),cc:'',bcc:bcc.join(';'),attachments:attachments.map(ext=>{
      const {name,content}=fs.children('docs').find(f=>f.name.endsWith('.'+ext));
      return {name,content};
    })};
    p.pause(day,{files:snapshot(fs),site:state,mail:{...mail,attachments:mail.attachments.map(a=>ctx.site.readDoc(a.content,a.name))}});
    peak=Math.max(peak,Buffer.byteLength(JSON.stringify(pc.sim)));
    p=open();
    seed(fs,day,p.state().draft,false);
    assert.ok(check({ ...mail,cc:to }).error);
    if(job.privateUnit||job.archive) assert.ok(check({...mail,body:mail.body+' B3'}).error);
    if(first.pending) {
      const stale=structuredClone(mail);
      stale.attachments[0].content.html=first.doc.terms.join(' · ');
      assert.ok(check(stale).error);
      assert.ok(assess(fs,first,l,days,state,mail).error);
    }
    if(attachments.length) {
      const bad=structuredClone(mail);
      bad.attachments[0].content={html:'eski',format:'pdf'};
      assert.ok(check(bad).error);
    }
    const result=check(mail);
    assert.ok(result.ok,day+' '+result.error);
    const old=pc.sim;
    p.complete(day,result);
    assert.equal(mergeSim(pc.sim,old).site.days.length,day);
    cases.push({job,first,answers:state.answers,mail,last:[l.received,l.expense,l.cash].join(' · ')});
  }
  const end=ledger(pc.sim.site.days);
  assert.equal(end.remaining,200);
  assert.equal(end.received,12*fee+200);
  assert.equal(end.cash,8500+12*fee+200-5560-(firm==='Koru'?3900:3600));
  assert.ok(peak<15360);
  return {cases,peak};
}
if(process.argv[1].endsWith('site-test.mjs')) for(const fee of [1000,1100,1200]) for(const firm of ['Ada','Koru']) {
  const {peak}=scenario(fee,firm);
  console.log(fee,firm,'20 gün geçti, en büyük kayıt',peak,'bayt');
}
