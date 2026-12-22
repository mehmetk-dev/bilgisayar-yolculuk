import assert from 'node:assert/strict';
import {scenario} from './site-test.mjs';

export async function runSite({page,click,key,input,title,wait,reload}) {
  const accounting=process.argv.includes('--muhasebe');
  const hotel=process.argv.includes('--otel');
  const role=hotel?'otel':accounting?'muhasebe':'site',firm=hotel?'202':accounting?'Atlas':'Koru';
  const {cases}=scenario(accounting?18000:1000,firm,role);
  const read=()=>page.evaluate(role=>JSON.parse(localStorage.getItem('bilgisayar-dersleri.v2')).sim[role],role);
  await click('.job-card.'+role);
  for(const [index,{job,first,answers,mail,last}] of cases.entries()) {
    const day=index+1;
    await wait(job.title);
    if(day===1) {
      if(process.env.JOB_SCREEN) await page.screenshot({path:process.env.JOB_SCREEN+'.start.png'});
      await click('.cm-desk form button');
      await page.waitForSelector('[aria-invalid=true]');
      await click('[data-hint]');
    }
    await page.$$eval('.cm-fields input,.cm-fields select',(els,values)=>els.forEach((el,i)=>{
      el.value=values[i];
      el.dispatchEvent(new Event('input',{bubbles:true}));
    }),answers);
    if(hotel && job.pick!=null) {
      await click('[data-room="'+answers[job.pick]+'"]');
      if(day===17){
        await click('.cm-desk nav button:nth-child(2)');
        await page.waitForSelector('.hotel-plan td.today');
        await click('[data-week="-7"]');
        await page.waitForSelector('.hotel-plan td[data-state=booked]');
        await click('[data-week="0"]');
        await page.waitForSelector('.hotel-plan td.today');
        await click('.cm-desk nav button:first-child');
      }
    }
    if(day===3) await reload();
    await click('.cm-desk form button');
    await wait('İnceleme tamamlandı');
    if(job.folders) await page.evaluate(names=>{
      const fs=DERS.desk.fs,root=fs.create('docs',{type:'folder',name:'Ocak'}).id;
      ['Daire listesi','Devir fişi','Bakım planı'].forEach((n,i)=>fs.move(fs.find('desktop',n+'.docx').id,fs.create(root,{type:'folder',name:names[i]}).id));
    },job.folders);
    async function fillSheet() {
      await click('[data-tool=sheet]');
      for(const [a,e] of job.sheet.checks) await input(a,'='+e);
      await key('KeyS');
      if(job.filter) {
        await click('td[data-a=D2]');
        await click('[data-act=filter]');
        await click('td[data-a=D1] .xl-fb');
        await click('.xl-flist input[value="0"]');
        await click('.xl-fok');
        await wait(hotel?'İki açık folio':accounting?'İki açık':'Dört borçlu');
      }
    }
    if(first.sheet) await fillSheet();
    if(job.archive) await page.evaluate(()=>{
      const fs=DERS.desk.fs;
      fs.compress([fs.find('docs','Ocak kapanış').id],'docs','Ocak.zip');
    });
    if(job.doc) {
      await click('[data-tool=word]');
      await click('.wd-page');
      if(first.pending) {
        await page.keyboard.sendCharacter(first.doc.terms.join(' · '));
        await click('.wd-file');
        await click('.wd-menu [data-file=pdf]');
        await click('.dlg-ok');
        await wait(first.pending.message);
        await reload();
        await wait(first.pending.message);
        await click('.wd-page');
        await key('KeyA');
      }
      await page.keyboard.sendCharacter(job.doc.terms.join(' · '));
      await click('.wd-file');
      await click('.wd-menu [data-file=pdf]');
      await click('.dlg-side [data-folder=docs]');
      await click('.dlg-name',3);
      await page.keyboard.sendCharacter('Not.pdf');
      await click('.dlg-ok');
    }
    if(job.sheet && !first.sheet) await fillSheet();
    if(job.slides) {
      await click('[data-tool=slides]');
      await title(hotel?'Mavi Kıyı Otel':accounting?'Ufuk Ofis':'Çamlık Sitesi');
      await key('KeyM');
      await title('Giderler');
      await click('.pp-tabs [data-tab=insert]');
      await click('.pp-ch');
      await click('[data-chart=sales]');
      await click('.pp-cd-x');
      await click('.pp-slide [data-k=title]');
      await key('KeyM');
      await title(last);
      await key('KeyS');
      await click('.dlg-name',3);
      await page.keyboard.sendCharacter('Ocak.pptx');
      await click('.dlg-ok');
    }
    await click('[data-check]');
    await wait('Çalışma hazır');
    await click('[data-tool=mail]');
    await click('.w11ml-new');
    await page.type('.w11ml-to',mail.to);
    if(mail.bcc) {
      await click('.w11ml-ccbtn');
      await page.type('.w11ml-bcc',mail.bcc);
    }
    await page.type('.w11ml-subj',mail.subject);
    await page.focus('.w11ml-body');
    await page.keyboard.sendCharacter(mail.body);
    for(const a of mail.attachments) {
      await click('.w11ml-attach');
      await click('.dlg-side [data-folder=docs]');
      await click('.dlg-files [data-file="'+a.name+'"]',2);
    }
    await reload();
    assert.equal(await page.$eval('.w11ml-body',el=>el.value),mail.body);
    await click('.w11ml-send');
    await wait(day+' / 20 gün tamamlandı');
    assert.equal((await read()).days.length,day);
    console.log(day,job.title);
    if(day<20) await click('[data-next]');
  }
  await reload();
  await wait('Başarı belgesini yazdır');
  assert.equal((await read()).days[8][hotel?'room':'firm'],firm);
  await page.evaluate(()=>{window.print=()=>{window.printed=document.querySelector('#printCard').textContent;};});
  await click('[data-print]');
  assert.match(await page.evaluate(()=>window.printed),new RegExp(firm));
}
