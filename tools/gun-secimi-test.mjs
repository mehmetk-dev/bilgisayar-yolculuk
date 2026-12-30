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
try {
  await page.goto(pathToFileURL('dist/index.html').href);
  const select='.job-days select';
  for (const key of ['buro','magaza','site','muhasebe','otel']) {
    await click('.job-card.'+key);
    await page.waitForSelector(select);
    await page.evaluate(()=>document.querySelector('[data-hint]').click());
    for(let day=2;day<=20;day++){
      await page.select(select,String(day));
      assert.equal(await page.$eval(select,e=>e.value),String(day),key+' '+day);
      assert(!await page.$eval('.job-panel',e=>e.textContent.includes('Taslak açılamadı')));
      assert(await page.$('[data-resume]'));
    }
    await click('[data-prev-day]');
    assert.equal(await page.$eval(select,e=>e.value),'19');
    await click('[data-resume]');
    assert.equal(await page.$eval(select,e=>e.value),'1');
    assert(await page.$eval('.job-help',e=>!!e.textContent.trim()));
    await page.evaluate(()=>location.hash='');
    await page.waitForSelector(select,{hidden:true});
    console.log(key,'20 gün ve kayıtlı ipucuna dönüş geçti');
  }
  assert.deepEqual(errors,[]);
} finally {await browser.close();}
