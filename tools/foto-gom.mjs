// Üretilen fotoğrafları küçültüp JPEG olarak tek dosyalık derlemeye gömer:
// src/dersler/apps/foto/*.png -> src/dersler/apps/fotolar.js (data: adresleri + piksel boyutları)
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

const dir = 'src/dersler/apps/foto';
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.png'));
const browser = await puppeteer.launch({ executablePath: '/usr/bin/brave', headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.goto('about:blank');
const out = {};
for (const f of files) {
  const id = f.replace(/\.png$/, '');
  const b64 = fs.readFileSync(path.join(dir, f)).toString('base64');
  const maxW = id.startsWith('urun-') ? 640 : 800;
  const r = await page.evaluate(async ({ b64, maxW }) => {
    const im = new Image();
    await new Promise((res, rej) => { im.onload = res; im.onerror = rej; im.src = 'data:image/png;base64,' + b64; });
    const k = Math.min(1, maxW / im.naturalWidth);
    const w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k);
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    cv.getContext('2d').drawImage(im, 0, 0, w, h);
    return { src: cv.toDataURL('image/jpeg', 0.72), w, h };
  }, { b64, maxW });
  out[id] = r;
  console.log(id, r.w + 'x' + r.h, Math.round(r.src.length / 1024) + ' KB');
}
await browser.close();
const js = '// Site ve uygulama fotoğrafları: tools/foto-gom.mjs ile üretildi (foto/*.png küçültülmüş JPEG).\n'
  + '// pictureURL(content) content.src adresini doğrudan kullanır; w/h piksel boyutu derslerde ölçülür.\n'
  + 'export const FOTOLAR = ' + JSON.stringify(out, null, 1) + ';\n';
fs.writeFileSync('src/dersler/apps/fotolar.js', js);
console.log('fotolar.js yazıldı:', Math.round(js.length / 1024) + ' KB');