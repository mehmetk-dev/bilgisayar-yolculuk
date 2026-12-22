import {runMarket} from './magaza-akisi.mjs';
import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

const browser = await puppeteer.launch({ executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', e => { errors.push(e.message); console.error(e.message); });
page.setDefaultTimeout(3500);
await page.setViewport({ width: 1366, height: 800 });
await page.setRequestInterception(true);
page.on('request', r => /^https?:/.test(r.url()) ? r.abort() : r.continue());
await page.evaluateOnNewDocument(() => sessionStorage.setItem('bilgisayar-dersleri.secildi', '1'));
const click = async (selector, count = 1) => {
  await page.waitForSelector(selector, { visible: true });
  await page.click(selector, { count });
};
const sub = async name => {
  const id = await page.evaluate(name => [...document.querySelectorAll('.dlg-files [data-sub]')].find(el => el.textContent.trim() === name)?.dataset.sub, name);
  assert.ok(id, 'Klasör yok: ' + name);
  await click('.dlg-files [data-sub="' + id + '"]', 2);
};
const directory = async () => {
  await click('.dlg-side [data-folder=docs]');
  await sub('2026 Çalışmaları');
  await sub('Toplantılar');
};
const wait = text => page.waitForFunction(t => document.querySelector('.job-panel')?.innerText.includes(t), {}, text);
const reload = async () => {
  await page.reload();
  await page.waitForSelector('.job-panel');
};
  const send = async (to, files, body = '') => {
    await click('[data-tool=mail]');
    await click('.w11ml-new');
    await page.type('.w11ml-to', to);
    await page.type('.w11ml-subj', 'Teslim');
    if (body) { await click('.w11ml-body'); await page.keyboard.sendCharacter(body); }
    for (const [folder,name] of files) {
      await click('.w11ml-attach');
      await click('.dlg-side [data-folder='+folder+']');
      await click('.dlg-files [data-file="'+name+'"]', 2);
    }
    await reload();
    await click('.w11ml-send');
  };
  const input = async (addr, value) => {
    await click('td[data-a='+addr+']');
    await click('.xl-formula');
    await key('KeyA');
    await page.keyboard.sendCharacter(value);
    await page.keyboard.press('Enter');
  };
  const key = async k => {
    await page.keyboard.down('Control');
    await page.keyboard.press(k);
    await page.keyboard.up('Control');
  };
  const title = async value => {
    await click('.pp-slide [data-k=title]');
    await page.keyboard.sendCharacter(value);
  };
try {
  await page.goto(pathToFileURL('dist/index.html').href);
  if ((process.argv.includes('--site') || process.argv.includes('--muhasebe'))) {
    const {runSite}=await import('./site-akisi.mjs');
    await runSite({page, click, key, input, title, wait, reload});
  } else if (!process.argv.includes('--market')) {
  await click('.job-card.buro');
  await wait('Aramıza hoş geldiniz');
  if (process.env.JOB_SCREEN) await page.screenshot({path:process.env.JOB_SCREEN + '.start.png'});
  await click('[data-submit]');
  await wait('bulamadım');
  await click('[data-hint]');
  await click('[data-tool=explorer]');
  await page.waitForSelector('.ex-view');

  const create = async name => {
    await page.focus('.ex');
    await page.keyboard.down('Shift');
    await key('KeyN');
    await page.keyboard.up('Shift');
    await page.waitForSelector('.ei-rename');
    await page.keyboard.sendCharacter(name);
    await page.keyboard.press('Enter');
  };
  const item = async name => {
    const id = await page.evaluate(name => [...document.querySelectorAll('.ex-item')].find(el => DERS.desk.fs.get(el.dataset.id)?.name === name)?.dataset.id, name);
    assert.ok(id, name);
    return '.ex-item[data-id="' + id + '"]';
  };
  const open = async name => click(await item(name), 2);
  const target = async name => {
    await click('.ex [data-go=docs]');
    await open('2026 Çalışmaları');
    await open(name);
  };
  await click('.ex [data-go=docs]');
  await create('2026 Çalışmaları');
  await open('2026 Çalışmaları');
  for (const name of ['Faturalar', 'Müşteriler', 'Toplantılar']) await create(name);
  await click('.ex [data-go=desktop]');
  await click(await item('Ocak Faturası.pdf'));
  await key('KeyX');
  await target('Faturalar');
  await key('KeyV');
  assert.ok(await item('Ocak Faturası.pdf'));
  await click('.ex [data-go=desktop]');
  await page.click(await item('Şubat Faturası.pdf'), {button:'right'});
  await click('.dk-menu [data-cmd=cut]');
  await target('Faturalar');
  await page.click('.ex-view', {button:'right', offset:{x:30,y:160}});
  await click('.dk-menu [data-cmd=paste]');
  assert.ok(await item('Şubat Faturası.pdf'));
  await click('.ex [data-go=desktop]');
  const point = selector => page.$eval(selector, el => { const r=el.getBoundingClientRect(); return [r.x+24,r.y+r.height/2]; });
  await page.mouse.move(...await point(await item('Mart Faturası.pdf')));
  await page.mouse.down();
  await page.mouse.move(...await point('.ex [data-go=docs]'),{steps:12});
  await page.mouse.up();
  await click('.ex [data-go=docs]');
  assert.ok(await item('Mart Faturası.pdf'));
  await page.evaluate(() => {
    const fs = DERS.desk.fs;
    const root = fs.find('docs','2026 Çalışmaları');
    for (const n of fs.children('desktop')) {
      const target = fs.find(root.id, n.name.endsWith('.xlsx') ? 'Müşteriler' : 'Toplantılar');
      fs.move(n.id, target.id);
    }
    const mart = fs.find('docs','Mart Faturası.pdf');
    fs.move(mart.id,fs.find(root.id,'Faturalar').id);
    fs.copy(mart.id, 'desktop');
  });
  await click('[data-submit]');
  await wait('kopyası');
  await page.evaluate(() => { const fs = DERS.desk.fs; fs.remove(fs.children('desktop')[0].id); });
  await reload();
  await click('[data-submit]');
  await wait('1. gün tamamlandı');
  await click('[data-next]');
  await wait('Satış toplantısı duyurusu');
  await click('[data-tool=word]');
  await click('.wd-page');
  await page.keyboard.sendCharacter('Silinecek deneme');
  page.once('dialog', d => d.accept());
  await click('[data-reset]');
  await page.waitForFunction(() => !document.querySelector('.wd-page'));
  await wait('Satış toplantısı duyurusu');
  await click('[data-tool=word]');
  await click('.wd-page');
  await page.keyboard.sendCharacter('Satış toplantısı Cuma 14:00 Mavi Salon');
  await click('.wd-tabs [data-tab=insert]');
  await click('.wd-picbtn');
  await click('.dlg-side [data-folder=docs]');
  await sub('Ortak');
  await click('.dlg-files [data-file="Yıldız Logo.png"]', 2);
  await page.waitForSelector('.wd-page img');
  await reload();
  await page.waitForSelector('.wd-page img');
  assert.match(await page.$eval('.wd-page', el => el.innerText), /Mavi Salon/);
  await click('.wd-file');
  await click('.wd-menu [data-file=saveas]');
  await directory();
  await click('.dlg-name', 3);
  await page.keyboard.sendCharacter('Duyuru.docx');
  await click('.dlg-ok');
  await click('.wd-file');
  await click('.wd-menu [data-file=pdf]');
  await click('.dlg-ok');
  await click('[data-tool=mail]');
  await click('.w11ml-new');
  await page.type('.w11ml-to', 'satis@yildizticaret.ornek');
  await page.type('.w11ml-subj', 'Duyuru');
  await click('.w11ml-send');
  await wait('PDF kopyasını ekleyip');
  await click('.w11ml-new');
  await page.type('.w11ml-to', 'satis@yildizticaret.ornek');
  await page.type('.w11ml-subj', 'Duyuru');
  await click('.w11ml-attach');
  await directory();
  await click('.dlg-files [data-file="Duyuru.pdf"]', 2);
  await reload();
  if (process.env.JOB_SCREEN) await page.screenshot({path:process.env.JOB_SCREEN + '.mail.png'});
  const sim = await page.evaluate(() => JSON.parse(localStorage.getItem('bilgisayar-dersleri.v2')).sim);
  console.log('İkinci gün taslağı', Buffer.byteLength(JSON.stringify(sim)), 'bayt');
  assert.ok(Buffer.byteLength(JSON.stringify(sim)) < 15 * 1024);
  await click('.w11ml-send');
  await wait('İki iş günü tamamlandı');
  await reload();
  await wait('İki iş günü tamamlandı');
  await click('.job-panel a');
  await page.waitForSelector('.job-card');
  assert.equal(await page.$eval('.job-card strong', b => b.textContent.includes('Özeti')), true);
  await click('#top [href="#ozet"]');
  await page.waitForSelector('.job-label');
  assert.match(await page.$eval('.job-label', el => el.textContent), /Tamamlandı · 1 ipucu/);
  assert.equal(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('bilgisayar-dersleri.v2')).lessons || {}).length), 0);
  await page.evaluate(() => { location.hash = '#is/buro'; });
  await wait('İki iş günü tamamlandı');
  await click('.job-panel summary');
  await wait('Mavi Salon');


  await click('[data-next]');
  await wait('Satış raporu');
  await click('[data-tool=mail]');
  await click('[data-open]');
  await click('[data-dl]');
  await click('[data-tool=explorer]');
  await click('.ex [data-go=downloads]');
  await open('Satış.xlsx');
  for (let i=2; i<=6; i++) await input('D'+i, '=B'+i+'*C'+i);
  await input('D7','=TOPLA(D2:D6)');
  await reload();
  assert.equal(await page.$eval('td[data-a=D7]', el => el.textContent.replace(/\D/g,'')), '81150');
  await input('D8','=ORTALAMA(D2:D6)');
  await key('KeyS');
  await wait('Düzeltme geldi');
  await input('B3','25');
  await key('KeyS');
  await send('ahmet@yildizticaret.ornek', [['downloads','Satış.xlsx']]);
  await wait('3. gün tamamlandı');
  await click('[data-next]');
  await click('[data-tool=mail]');
  await page.evaluate(() => {
    const fake = DERS.desk.mail.mails.find(m=>m.key==='fake');
    document.querySelector('[data-open="'+fake.id+'"]').click();
  });
  await click('.w11ml-spam');
  await click('[data-tool=explorer]');
  await click('.ex [data-go=recycle]');
  await page.click(await item('Teklif.docx'),{button:'right'});
  await click('.dk-menu [data-cmd=restore]');
  await click('.ex [data-go=docs]');
  await open('Teklif.docx');
  await click('.wd-page');
  await key('KeyA');
  await page.keyboard.sendCharacter('Ege Ofis 10 klavye birim fiyat 480 TL toplam 4.800 TL');
  await key('KeyS');
  await click('.wd-file');
  await click('.wd-menu [data-file=pdf]');
  await click('.dlg-ok');
  await send('teklif@egeofis.ornek', [['docs','Teklif.pdf']]);
  await wait('4. gün tamamlandı');
  await click('[data-next]');
  await click('[data-tool=explorer]');
  await click('.ex [data-go=docs]');
  await page.click(await item('Hafta'), {button:'right'});
  await click('.dk-menu [data-cmd=compress]');
  await click('[data-tool=slides]');

  await title('Haftalık satış');
  await key('KeyM');
  await title('Ürün tutarları');
  await click('.pp-tabs [data-tab=insert]');
  await click('.pp-ch');
  await click('[data-chart=sales]');
  await page.waitForSelector('.pp-slide .pp-chart');
  await click('.pp-cd-x');
  await click('.pp-slide [data-k=title]');
  await key('KeyM');
  await title('Toplam 81.400 TL Ortalama 16.280 TL');
  await reload();
  await page.waitForSelector('.pp-slide [data-k=title]');
  await click('.pp-slide [data-k=title]');
  await key('KeyS');
  await click('.dlg-name',3);
  await page.keyboard.sendCharacter('Özet.pptx');
  await click('.dlg-ok');
  await send('ahmet@yildizticaret.ornek', [['docs','Özet.pptx'],['docs','Hafta.zip']]);
  await wait('İlk iş haftanız tamamlandı');
  await reload();
  await wait('İlk iş haftanız tamamlandı');
  await page.evaluate(() => { window.print = () => { window.printed = document.querySelector('#printCard .job-paper').cloneNode(true); }; });
  await click('[data-print]');
  await page.evaluate(() => document.getElementById('printCard').replaceChildren(window.printed));
  await page.emulateMediaType('print');
  await page.waitForSelector('#printCard .job-paper',{visible:true});
  assert.match(await page.evaluate(()=>window.printed.innerText),/5. gün/);
  const certificate = await page.pdf({format:'A4', path:process.env.JOB_SCREEN && process.env.JOB_SCREEN+'.pdf'});
  assert.ok(certificate.length > 5000);
  await page.evaluate(()=>window.printed.remove());
  await page.emulateMediaType('screen');
  console.log('Excel revizyonu, teklif kurtarma, sunu, ZIP, haftalık teslim ve belge geçti.');
  await page.evaluate(() => { location.hash = '#ders/fare1'; });
  await page.waitForFunction(() => !document.querySelector('.job-panel') && DERS.lesson?.id === 'fare1');
  assert.deepEqual(errors, []);
  console.log('Büro, Word, logo, PDF, e-posta, yeniden giriş ve öğretmen özeti geçti.');
  }
  if (!(process.argv.includes('--site') || process.argv.includes('--muhasebe'))) await runMarket({page, click, key, input, send, title, wait, reload});
  assert.deepEqual(errors, []);
} catch (e) {
  console.error(await page.evaluate(() => [document.querySelector('.job-panel')?.innerText, document.querySelector('.dlg-files')?.innerText, document.querySelector('.w11ml-err')?.textContent, document.querySelector('.wd-page')?.innerText]));
  if (process.env.JOB_SCREEN) await page.screenshot({path: process.env.JOB_SCREEN});
  throw e;
} finally { await browser.close(); }
