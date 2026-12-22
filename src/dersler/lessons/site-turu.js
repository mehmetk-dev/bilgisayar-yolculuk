import { SITES, SEARCH_HOST, EXT_HOST } from '../apps/sites.js';
import { esc } from '../apps/util.js';
import { desktopReady } from './common.js';

// Farklı adresler aynı uygulamaya bağlansa bile her adresi ayrı denemek mümkün.
const stops = [];
function add(url, name, warning = false) {
  stops.push({url, name, warning});
}
add(SEARCH_HOST, SITES[SEARCH_HOST].name);
for (const [host, site] of Object.entries(SITES)) {
  if (host === SEARCH_HOST || host === EXT_HOST) continue;
  const name = host === 'docs.google.com' ? 'Google Dokümanlar' : site.name;
  add(host, name, /sahte/i.test(name) || host.endsWith('.xyz'));
  if (host === 'office.com') add('office.com/word', 'Word · Belge düzenleyici');
  if (host === 'docs.google.com') add('docs.google.com/document', 'Google Dokümanlar · Belge düzenleyici');
}
add(EXT_HOST, 'Chrome Web Mağazası');

function visit(c, url) {
  desktopReady(c);
  const win = c.d.ensure('browser');
  if (!win.max) c.d.maximize(win);
  win.api.go(url);
}

export const siteTuru = {
  id:'site-turu', title:'İnternet sitelerini tek tek gezelim', icon:'🌐',
  stage:'desktop', optional:true, stepPicker:'Site seç',
  desc:`Eğitim tarayıcısında ${stops.length} adresi sırayla inceleyin. Devam ile ilerleyin veya listeden bir site seçin.`,
  steps:[
    ...stops.map(({url,name,warning},i)=>({
      title:name, pickerLabel:name+' · '+url, nextLabel:'Devam',
      html:`<p class="tur-adres">${esc(url)}</p>
        ${warning?'<p class="tur-uyari"><b>Şüpheli site örneği.</b> Adresi ve uyarıları inceleyin. Bilgi girmeyin.</p>':''}
        ${i===0?'<p>Bu tur dersin içindeki tarayıcıda çalışır. Gerçek şifre veya kişisel bilgi girmeyin.</p>':''}
        <p>${i===stops.length-1?'Son adres.':'Sıradaki site <b>'+esc(stops[i+1].name)+'</b>.'} Hazır olduğunuzda <b>Devam</b> düğmesine basın.</p>`,
      setup:c=>visit(c,url),
    })),
    {title:'Turun sonu',final:true,html:'<p>Tekrar bakmak istediğiniz adresi listeden seçebilirsiniz.</p>'}
  ]
};
