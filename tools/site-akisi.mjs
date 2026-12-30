import assert from 'node:assert/strict';
import {scenario} from './site-test.mjs';

export async function runSite({page,click,key,input,title,wait,reload},continuation) {
  const accounting=process.argv.includes('--muhasebe');
  const hotel=process.argv.includes('--otel');
  const role=continuation||(hotel?'otel':accounting?'muhasebe':'site'),firm=role==='buro'?'Yel':role==='magaza'?'Kent':hotel?'202':accounting?'Atlas':'Koru';
  const {cases}=scenario(accounting?18000:1000,firm,role);
  const read=()=>page.evaluate(role=>JSON.parse(localStorage.getItem('bilgisayar-dersleri.v2')).sim[role],role);
  if(!continuation) await click('.job-card.'+role);
  const previous=continuation?(await read()).days.slice(0,5):null;
  for(const [index,{job,first,answers,mail,last}] of cases.entries()) {
    const day=index+(continuation?6:1);
    await wait(job.title);
    if(accounting && day===1) {
      assert.equal(await page.$$eval('.opening-entry label small',els=>els.length),4);
      assert.equal(await page.$('.cm-balances,[data-tool=sheet]'),null);
      assert.equal(await page.$$eval('.opening-entry tbody tr',els=>els.length),7);
      assert.equal(await page.$$eval('.opening-entry input',els=>els.every(e=>!e.value)),true);
    }
    if(day>=18) assert.equal(await page.$('.cm-balances'),null);
    if(day>=18 || (hotel && day===6)) assert.equal(await page.$('[data-tool=sheet]'),null);
    if(day===6 && continuation) {
      await click('.cm-desk nav button:nth-child(2)');
      await page.waitForSelector('.cm-desk article table');
      if (role==='buro') assert.doesNotMatch(await page.$eval('.cm-desk article',el=>el.innerText),/\b(?:1[. ]?200|3[. ]?600|4[. ]?800)\b/);
      await click('.cm-desk nav button:first-child');
      if(process.env.JOB_SCREEN) await page.screenshot({path:process.env.JOB_SCREEN+'.'+role+'.png'});
    }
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
    if(hotel && [4,20].includes(day)) {
      assert.equal(await page.$('.hotel-rooms'),null);
      assert.ok(await page.$('.cm-fields select'));
    }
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
    if(!first.pending) {
      const visible=await page.$eval('#guide',guide=>{
        const panel=guide.getBoundingClientRect();
        const buttons=[...guide.querySelectorAll('[data-tool],[data-check]')];
        const fits=()=>buttons.length>0 && buttons.every(b=>{
          const r=b.getBoundingClientRect();
          return r.top>=panel.top && r.bottom<=panel.bottom && r.left>=panel.left && r.right<=panel.right;
        });
        const start=fits();
        guide.scrollTop=guide.scrollHeight;
        const end=fits();
        guide.scrollTop=0;
        return start && end;
      });
      assert.ok(visible,role+' '+day+' uygulama düğmeleri görünmüyor');
    }
    if(job.folders) await page.evaluate(names=>{
      const fs=DERS.desk.fs,root=fs.create('docs',{type:'folder',name:'Ocak'}).id;
      ['Daire listesi','Devir fişi','Bakım planı'].forEach((n,i)=>fs.move(fs.find('desktop',n+'.docx').id,fs.create(root,{type:'folder',name:names[i]}).id));
    },job.folders);
    async function fillSheet() {
      await click('[data-tool=sheet]');
      for(const [a,e] of job.sheet.checks) {
        // Toplam satırı filtre menüsüne dahil olsa da kullanıcı yalnız sıfırı gizleyebilmeli.
        await input(a,hotel && day===5 && a==='D5'?'=D2+D3+D4':'='+e);
      }
      await key('KeyS');
      if(job.filter) {
        await click('td[data-a=D2]');
        await click('[data-act=filter]');
        await click('td[data-a=D1] .xl-fb');
        await click('.xl-flist input[value="0"]');
        await click('.xl-fok');
        await wait(continuation?'Doğru satırlar':hotel?'İki açık folio':accounting?'İki açık':'Dört borçlu');
      }
    }
    if(first.sheet) await fillSheet();
    if(job.archive) {
      await click('[data-tool=explorer]');
      await click('.ex [data-go=docs]');
      const id=await page.evaluate(()=>DERS.desk.fs.find('docs','Ocak kapanış').id);
      await page.click('.ex-item[data-id="'+id+'"]',{button:'right'});
      await click('.dk-menu [data-cmd=compress]');
    }
    if(job.doc) {
      await click('[data-tool=word]');
      await click('.wd-page');
      if(first.pending) {
        await page.keyboard.sendCharacter(first.doc.terms.join(' · '));
        await click('.wd-file');
        await click('.wd-menu [data-file=pdf]');
        await click('.dlg-ok');
        await wait(first.pending.message);
        await click('[data-check]');
        assert.doesNotMatch(await page.$eval('.job-feedback',el=>el.innerText),/İptal edilen bilgi/);
        if(!hotel) await reload();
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
      await title(role==='buro'?'Yıldız Ticaret':role==='magaza'?'Çınar Market':hotel?'Mavi Kıyı Otel':accounting?'Ufuk Ofis':'Çamlık Sitesi');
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
    const guide=await page.$eval('.job-panel .job-revision',el=>el.innerText);
    for (const term of ['Konu →','Mesaj →',job.work,job.change,job.out.to,...job.out.bcc])
      assert.ok(guide.includes(String(term)),role+' gün '+day+' yönergede eksik '+term);
    for (const terms of [job.out.terms,job.doc?.terms]) {
      if (terms?.length>1) assert.ok(!guide.includes(terms.join(' · ')),role+' gün '+day+' cevap listesi görünüyor');
    }
    if (role==='buro' && day===6) {
      assert.match(guide,/avans/i);
      assert.match(guide,/kalan/i);
      const requests=await page.evaluate(()=>DERS.desk.mail.mails.filter(m=>m.folder==='inbox').map(m=>m.body).join(' '));
      assert.doesNotMatch(guide+' '+requests,/\b(?:1[. ]?200|3[. ]?600|4[. ]?800)\b/);
    }
    if (job.sheet) assert.ok(guide.includes('kaynak hücrelere bağlı'));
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
    // Revizyonlarda gönderim ilk denemede ve sayfa yenilenmeden de çalışmalı.
    if(!first.pending) await reload();
    assert.equal(await page.$eval('.w11ml-body',el=>el.value),mail.body);
    if(continuation && day===6){
      await page.$eval('.w11ml-to',el=>el.value='yanlis@ornek.com');
      await click('.w11ml-send');
      await wait('Alıcıları kontrol edin');
      assert.equal((await read()).days.length,5);
      await click('.w11ml-new');
      await page.type('.w11ml-to',mail.to);
      await page.type('.w11ml-subj',mail.subject);
      await page.focus('.w11ml-body');
      await page.keyboard.sendCharacter(mail.body);
      await click('.w11ml-attach');
      await click('.dlg-side [data-folder=docs]');
      await click('.dlg-files [data-file="'+mail.attachments[0].name+'"]',2);
    }
    await click('.w11ml-send');
    await wait(day+' / 20 gün tamamlandı');
    assert.equal((await read()).days.length,day);
    console.log(day,job.title);
    if(day<20) await click('[data-next]');
  }
  await reload();
  await wait('Başarı belgesini yazdır');
  if(process.env.JOB_SCREEN) await page.screenshot({path:process.env.JOB_SCREEN+'.'+role+'.end.png'});
  assert.equal((await read()).days[8][hotel?'room':'firm'],firm);
  if(previous) assert.deepEqual((await read()).days.slice(0,5),previous);
  await page.evaluate(()=>{window.print=()=>{window.printed=document.querySelector('#printCard').textContent;};});
  await click('[data-print]');
  assert.match(await page.evaluate(()=>window.printed),new RegExp(firm));
}
