import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:
  ['site/defter','site/gunler','site/teslim','site/tablolar','buro','kayit'].map(f=>"export * from './src/dersler/simulasyon/"+f+".js';").join('\n')+
  "export * as extra from './src/dersler/simulasyon/devam/defter.js';export * as buro from './src/dersler/simulasyon/devam/buro.js';export * as magaza from './src/dersler/simulasyon/devam/magaza.js';export * as hotel from './src/dersler/simulasyon/otel/defter.js';export * as hotelJobs from './src/dersler/simulasyon/otel/gunler.js';export * as finance from './src/dersler/simulasyon/muhasebe/defter.js';export * as tasks from './src/dersler/simulasyon/muhasebe/gunler.js';export { VFS } from './src/dersler/vfs.js';"},format:'iife',globalName:'site',bundle:true,write:false});
const ctx={structuredClone,Blob,document:new JSDOM('').window.document};
vm.runInNewContext(outputFiles[0].text,ctx);
const {prepare,assess,review,chart,verifySheet,seed,snapshot,VFS,openOfficeProgress,mergeSim}=ctx.site;
export function scenario(fee,firm,key='site') {
  const accounting=key==='muhasebe',hotel=key==='otel';
  const legacy=key==='buro'||key==='magaza';
  const {ledger}=legacy?(key==='buro'?ctx.site.extra.office:ctx.site.extra.market):hotel?ctx.site.hotel:accounting?ctx.site.finance:ctx.site;
  const {assignment}=legacy?ctx.site[key]:hotel?ctx.site.hotelJobs:accounting?ctx.site.tasks:ctx.site;
  let pc={sim:{buro:{days:[]},magaza:{days:[]}}},peak=0;
  const open=()=>openOfficeProgress(()=>pc,s=>{pc=structuredClone(s);},key);
  const cases=[];
  if(legacy) {
    const values=[[12,9,7,10],[12,6,12,8],[96,135],[192,9],[3348]];
    const days=values.map((v,i)=>({day:i+1,hints:i===1?1:0,completed:100+i,...(key==='magaza'?{values:v}:{})}));
    if(key==='buro') days[2].cells={D7:'=81400'};
    pc.sim[key]={days,draft:{},revision:12,attempt:0,updated:200,hints:0,issue:''};
  }
  for(let day=legacy?6:1;day<=20;day++) {
    let p=open();
    const {days}=p.state(),l=ledger(days,fee),first=assignment(day,l,firm),job=assignment(day,l,firm,true),fs=new VFS();
    if(hotel) {
      const occupied=new Set();
      for(const b of l.bookings) for(let i=b.start;i<b.end;i++) {
        const id=b.room+'-'+i;
        assert.ok(!occupied.has(id),'Çakışma '+id);
        assert.equal(ctx.site.hotel.status(l,b.room,i),b.code);
        occupied.add(id);
      }
      if(day===8) assert.equal(ctx.site.hotel.status(l,'104',12),'G21');
      if(day===18) assert.equal(ctx.site.hotel.status(l,'102',27),'R52');
    }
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
    if(key==='magaza' && day===18) {
      const draft={table:{cells:{A1:'Dönem',A2:'Ocak',F1:'Fark',B2:'100',C2:'40',E2:'60',D2:'=B2-C2',F2:'=D2-E2'}}};
      ctx.site.magaza.updateCashDraft(draft,job.sheet);
      assert.equal(draft.table.cells.D2,'=B2-C2');
      assert.equal(draft.table.cells.F2,'=D2-E2');
      for(const addr of ['B2','C2','E2']) assert.equal(draft.table.cells[addr],undefined);
      assert.ok(draft.table.cells.A3);
    }
    const t=job.sheet;
    if(t) {
      const c=fs.find('docs',t.name).content.cells;
      for(const [a,e] of t.checks) c[a]='='+e;
      assert.equal(verifySheet(t,c),'',day+' Excel');
      assert.ok(verifySheet(t,{...c,[t.checks[0][0]]:'=0'}));
    }
    if(job.doc) {
      const pdf=fs.write('docs','Not.pdf',{format:'pdf',html:'Eksik belge'});
      assert.equal(check().error,'PDF içinde eksik veya hatalı bilgi var. Belgeyi görevde istenen bilgilerle karşılaştırın.');
      pdf.content.html=job.doc.terms.join(' · ');
    }
    if(job.slides) fs.write('docs','Ocak.pptx',{slides:[{title:legacy?l.brand:hotel?'Mavi Kıyı Otel':accounting?'Ufuk Ofis':'Çamlık Sitesi'},{title:'Gider',chart:{type:'bar',data:chart(l)}},{title:[l.received,l.expense,l.cash].join(' · ')}]});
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
    p.pause(day,{files:snapshot(fs),[key]:state,mail:{...mail,attachments:mail.attachments.map(a=>ctx.site.readDoc(a.content,a.name))}});
    peak=Math.max(peak,Buffer.byteLength(JSON.stringify(pc.sim)));
    p=open();
    seed(fs,day,p.state().draft,false);
    assert.ok(check({ ...mail,cc:to }).error);
    assert.equal(check({...mail,body:''}).error,'İleti metninde eksik veya hatalı bilgi var. Mesaj bölümünü kontrol edin. '+job.change);
    if((legacy||accounting||hotel) && job.forbidden?.length) assert.ok(check({...mail,body:mail.body+' '+job.forbidden[0]}).error);
    if(job.filter) assert.ok(assess(fs,job,l,days,{...state,filtered:false},mail).error);
    if(!legacy && !hotel && !accounting && (job.privateUnit||job.archive)) assert.ok(check({...mail,body:mail.body+' B3'}).error);
    if(hotel && day===6) {
      const total=9*(fee-100);
      for (const rooms of ['101 102 103','101, 102, 103','101 / 102 / 103','101,102,103']) {
        assert.ok(check({...mail,body:'G21 odaları '+rooms+' için indirimli toplam '+total+' TL.'}).ok,rooms);
      }
      for (const body of ['G21 101 102 '+total,'G21 101 102 103 '+(total+1),'G21 101 102 103 '+total+',50 TL'])
        assert.ok(check({...mail,body}).error,body);
    }
    if(key==='site' && day===1) {
      for (const amount of ['8500','8.500','8 500','8.500,00','₺8500','8500TL'])
        assert.ok(check({...mail,body:'Gerçek devir '+amount+', değişen daire B6.'}).ok,amount);
      for (const amount of ['850','18500','8.501','8500,25'])
        assert.ok(check({...mail,body:'Devir '+amount+' TL, B6'}).error,amount);
    }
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
    assert.equal(mergeSim(pc.sim,old)[key].days.length,day);
    cases.push({job,first,answers:state.answers,mail,last:[l.received,l.expense,l.cash].join(' · ')});
  }
  const end=ledger(pc.sim[key].days);
  if(legacy) {
    assert.equal(pc.sim[key].days.length,20);
    assert.equal(pc.sim[key].days[1].hints,1);
    assert.equal(end.firm.name,firm);
    if(key==='buro'){
      assert.equal(end.received,4800);
      assert.equal(end.cash,firm==='Ok'?1470:1590);
    } else {
      assert.equal(end.net,6738);
      assert.deepEqual([...end.stock],[firm==='Kent'?10:8,4,4,8]);
      assert.equal(end.cash,firm==='Kent'?4378:4458);
    }
  } else if(hotel) {
    assert.equal(end.received,32*fee+8940+(firm==='202'?1200:0));
    assert.equal(end.expense,600+fee/5);
    assert.equal(end.cash,end.received-end.expense);
    assert.equal(end.suite,firm);
    assert.equal(ctx.site.hotel.nights(end.bookings),32);
    assert.equal(end.bookings.some(b=>b.code==='R14'),false);
  } else if(accounting) {
    const cost=firm==='Atlas'?3960:3600;
    assert.equal(end.received,20688);
    assert.equal(end.expense,11000+cost);
    assert.equal(end.till,400);
    assert.equal(end.cash,fee+2000+20688-11000-cost);
    assert.equal(end.ar,6480);
    assert.equal(end.ap,3600);
    assert.equal(cases[16].answers[2],firm==='Atlas'?'768':'828');
  } else {
  assert.equal(end.remaining,200);
  assert.equal(end.received,12*fee+200);
  assert.equal(end.cash,8500+12*fee+200-5560-(firm==='Koru'?3900:3600));
  }
  assert.ok(peak<15360);
  return {cases,peak};
}
if(process.argv[1].endsWith('site-test.mjs')) for(const fee of [1000,1100,1200]) for(const firm of ['Ada','Koru']) {
  const {peak}=scenario(fee,firm);
  console.log(fee,firm,'20 gün geçti, en büyük kayıt',peak,'bayt');
}

if(process.argv[1].endsWith('site-test.mjs')) for(const bank of [18000,19000,20000]) for(const firm of ['Pera','Atlas']) {
  const {peak}=scenario(bank,firm,'muhasebe');
  console.log(bank,firm,'20 gün geçti, en büyük kayıt',peak,'bayt');
}

if(process.argv[1].endsWith('site-test.mjs')) for(const rate of [1000,1100,1200]) for(const room of ['201','202']) {
  const {peak}=scenario(rate,room,'otel');
  console.log('Otel',rate,room,'20 gün geçti, en büyük kayıt',peak,'bayt');
}

if(process.argv[1].endsWith('site-test.mjs')) for(const [key,firms] of [['buro',['Yel','Ok']],['magaza',['Ova','Kent']]]) for(const firm of firms) {
  const {peak}=scenario(null,firm,key);
  console.log(key,firm,'5. gün kaydından 20. güne geçti, en büyük kayıt',peak,'bayt');
}
