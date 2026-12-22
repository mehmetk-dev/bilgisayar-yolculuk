// Çevrimdışı sayfalarda gömülü simgelerin gerçekten çizildiğini doğrula.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import puppeteer from 'puppeteer-core';

const glyphs='ℹ↔↕↖↗↘↙↩↪⌨⏏⏭⏮⏰⏱⏲⏳⏸⏹▫▶◀☀☄☑☔☕♥♻♾♿⚙⚠⚡⛅⛈⛏✂✅✉✋✌✏✔✖✨❄❌❓❗❤➕➖➗➡⤴⬅⬆⬇⬛⬜⭐〰🃏🆕🆘🌀🌄🌅🌆🌈🌊🌐🌑🌙🌟🌠🌡🌤🌧🌱🌲🌳🌷🌸🌻🍇🍌🍎🍞🍪🍲🍵🍽🎁🎂🎆🎈🎉🎓🎡🎤🎧🎨🎬🎭🎮🎯🎰🎲🎵🎶🎸🎹🎺🏁🏃🏅🏆🏔🏖🏠🏦🏫🏰🏷🐇🐈🐞🐟🐢🐭🐱👀👁👂👆👈👉👋👏👓👕👟👤👦👧👨👩👯👶👻👾💊💌💡💣💥💦💧💨💬💭💻💽💾💿📁📂📄📅📊📋📌📎📕📖📗📘📙📝📞📠📡📢📣📤📥📦📩📰📱📶📷📸📺🔀🔁🔄🔇🔈🔊🔋🔌🔍🔎🔐🔑🔒🔓🔔🔕🔗🔠🔢🔤🔥🔧🔩🔪🔫🔲🔴🔵🔺🔽🕒🕵🕹🖌🖍🖐🖥🖨🖱🖼🗂🗃🗄🗑🗒🗝🗺😁😄😊😋😍😎😕😨😬😮😱😵🙂🙈🚀🚗🚨🚩🚪🚫🚶🛏🛒🛠🛡🟧🤔🤖🤷🥁🥘🥛🦋🧀';
const embedded=fs.readFileSync('src/fonts/ui-color.woff2').toString('base64');
const files=['dist','sunum/robo'].flatMap(dir=>fs.readdirSync(dir,{recursive:true})
  .filter(f=>f.endsWith('.html')).map(f=>dir+'/'+f));
for(const file of files) {
  const html=fs.readFileSync(file,'utf8');
  if(html.includes('UISymC')) assert.ok(html.includes(embedded),file+' eski yazı tipini içeriyor.');
}
for (const [browser,executablePath] of [
  ['firefox',process.env.FIREFOX_BIN||'/usr/bin/firefox'],
  ['chrome',process.env.CHROME_BIN||'/usr/bin/chromium'],
]) {
  const instance=await puppeteer.launch({browser,executablePath,args:browser==='chrome'?['--no-sandbox','--disable-dev-shm-usage']:[]});
  try {
    const page=await instance.newPage();
    const errors=[];
    const inspect=message=>{if(/UISymC|no supported glyph|rejected by sanitizer/i.test(message)) errors.push(message.slice(0,160));};
    page.on('pageerror',e=>inspect(e.message));
    page.on('console',e=>{if(['warn','error'].includes(e.type())) inspect(e.text());});
    const live=process.argv.includes('--live');
    const pages=live?['https://meb.mehmetkerem.tr/index.html']:
      ['dist/index.html','dist/robot.html','dist/bilgisayar.html','dist/robo-scratch-4-hafta.html'].map(f=>pathToFileURL(f).href);
    for(const url of pages) {
      await page.goto(url,{waitUntil:'domcontentloaded'});
      const result=await page.evaluate(async chars=>{
        const face=[...document.fonts].find(f=>f.family==='UISymC');
        if(!face) throw Error('UISymC bulunamadı');
        await face.load();
        const canvas=document.createElement('canvas');
        canvas.width=96;
        canvas.height=80;
        const ctx=canvas.getContext('2d',{willReadFrequently:true});
        ctx.font='56px UISymC';
        const blank=[],color=[];
        for(const ch of chars){
          ctx.clearRect(0,0,96,80);
          ctx.fillText(ch,4,60);
          const px=ctx.getImageData(0,0,96,80).data;
          let ink=false;
          for(let i=0;i<px.length;i+=4){
            if(px[i+3]<32) continue;
            ink=true;
            if(Math.abs(px[i]-px[i+1])+Math.abs(px[i+1]-px[i+2])>24){color.push(ch);break;}
          }
          if(!ink) blank.push(ch);
        }
        return {blank,color};
      },glyphs);
      assert.deepEqual(result.blank,[],url+' boş simgeler '+result.blank.join(''));
      for(const icon of '🤖🚀📊💻🎨') assert.ok(result.color.includes(icon),icon+' renksiz');
      assert.deepEqual(errors,[]);
      console.log(browser,url.split('/').pop(),[...glyphs].length,'simge çizildi,',result.color.length,'renkli.');
    }
  } finally {await instance.close();}
}
