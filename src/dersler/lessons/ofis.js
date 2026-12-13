import {desktopReady,maxed,norm} from './common.js';
import {formulaLessons as formulas} from './ofis-excel.js';
import {wordLabs,excelLabs,slideLabs} from './ofis-atolye.js';

function project(id,title,cover,heading,items,end,subtitle){
  const info=c=>c.d.find('slides')?.api.info();
  const match=(c,index)=>{
    const deck=info(c);
    if(!deck)return false;
    const [a,b,d]=deck.slides;
    return norm(a.title)===norm(cover) && norm(a.sub)===norm(subtitle)
      && (index<2 || (b?.layout==='content' && norm(b.title)===norm(heading) && items.every(x=>b.items.some(s=>norm(s)===norm(x)))))
      && (index<3 || (deck.slides.length===3 && norm(d.title)===norm(end) && deck.theme!=='beyaz'));
  };
  const step=(i,title,html,hint)=>({title,html:'<p>'+html+'</p>',hint,check:c=>match(c,i),on:(e,c)=>e.type.startsWith('ppt-')&&match(c,i)});
  return {id:'ppt-proje-'+id,title,desc:cover+' için üç slayt tasarlayın, sunun ve kaydedin.',icon:'📽️',stage:'desktop',minutes:25,restartOnResume:true,steps:[
    {title:'Sunum planı',html:'<p>Kapak, iki maddelik açıklama ve çağrı slaytı hazırlayın. Ardından gösteriyi baştan sona oynatın.</p>',
      setup(c){desktopReady(c);c.d.closeAll();maxed(c,'slides');}},
    step(1,'Kapak','Başlık <b>'+cover+'</b>, alt başlık <b>'+subtitle+'</b> olsun.','İlk slayttaki iki kutuyu kullanın.'),
    step(2,heading,'Başlık ve içerik düzeninde yeni slayt ekleyin. Başlık <b>'+heading+'</b> olsun. İki ayrı madde yazın.<ul><li>'+items.join('</li><li>')+'</li></ul>','Her madde için ayrı satır açın.'),
    step(3,'Kapanış','Üçüncü slayt başlığı <b>'+end+'</b> olsun. Tasarım’dan beyaz dışında bir tema seçin.','Üç slayt ve renkli tema olmalı.'),
    {title:'Sunumu yapın',html:'<p>F5 ile başlayın. Üç slaytı da gösterip sonuncuda Esc ile çıkın.</p>',hint:'Sağ ok ile ilerleyin.',
      on:(e,c)=>e.type==='ppt-show-exit'&&e.from===0&&e.allSeen&&!e.rehearse&&(e.finished||e.at===2)&&match(c,3)},
    {title:'Teslim',html:'<p>Sunuyu <b>'+id+'</b> adıyla kaydedin.</p>',hint:'Dosya → Farklı Kaydet',
      on:(e,c)=>e.type==='ppt-save'&&[id,id+'.pptx'].includes(e.name.toLowerCase())&&match(c,3)},
    {final:true,title:'Sunum tamamlandı',html:'<p>Dosyanız hazır. Bir dinleyiciye kapanışta ne yapmasını önerdiğinizi anlatın.</p>'}
  ]};
}
const projects=[
  project('firma','Firma tanıtımı','Mavi Atölye','Hizmetler',['Baskı','Tasarım'],'Bize ulaşın','Yerel üretim'),
  project('urun','Ürün sunumu','Cep Termosu','Özellikler',['Çelik gövde','500 ml'],'Bugün deneyin','Sıcak içecekler')
];

const levels=['Başlangıç','Orta seviye','İleri seviye','İş hayatı uygulamaları','Sınavlar'];
export function groupOffice(no,lessons) {
  const base=lessons.filter(l=>!l.exam&&!l.test);
  const exams=lessons.filter(l=>l.exam||l.test);
  const pickIds=(ids)=>ids.map(id=>base.find(l=>l.id===id)).filter(Boolean);
  let parts;
  if(no===10){
    const core=[
      [...pickIds(['office-yoksa','dilekce','apartman-duyuru','belge-ekle','word-resim']),...wordLabs.slice(0,2)],
      [...pickIds(['tablo-ince','belge-duzen','bicim-boyacisi','sayfa-duzeni','simge-sekil','kelime-harf','ozgecmis']),wordLabs[2],wordLabs[5]],
      [...pickIds(['mektup','kelime-dipnot','kelime-icindekiler','kelime-bulten','kelime-izle','kelime-parola']),wordLabs[3],wordLabs[4],wordLabs[6]],
      [...pickIds(['kelime-ilan','dilekce-parkur','meb-prova','belge-gonder']),...wordLabs.slice(7)],
    ];
    const used=new Set(core.flat());
    const rest=base.filter(l=>!used.has(l));
    if(rest.length) core[3].push(...rest);
    parts=core;
  } else if (no === 11) {
    const core = [
      [...pickIds(['hesap1','hesap2','excel-bicim','hucre-ince','doldur-dondur','calisma-sayfalari','excel-yazdir']), ...excelLabs.slice(0,2), formulas[5]],
      [...pickIds(['hesap3','hesap4','excel-yuzde','excel-yazi-koruma','excel-tarih-sayma']), formulas[6], formulas[7], ...formulas.slice(0,3), ...excelLabs.slice(2,4)],
      [...pickIds(['duseyara','excel-hata','excel-alt-toplam','aidat-takip']), ...formulas.slice(3,5), ...formulas.slice(8,11), ...excelLabs.slice(4,8)],
      [...pickIds(['butce','excel-word-tablo','tablo-parkur']), ...formulas.slice(11), excelLabs[8]],
    ];
    const used = new Set(core.flat());
    const rest = base.filter(l => !used.has(l));
    if (rest.length) core[3].push(...rest);
    parts = core;
  } else {
    const core = [
      [...pickIds(['sunu','sunu-kurallar','slayt-duzen']), slideLabs[3], slideLabs[4], slideLabs[0], slideLabs[1]],
      [...pickIds(['smartart','animasyon','sunu-ani','ani-albumu']), slideLabs[2], ...slideLabs.slice(5,8)],
      [...pickIds(['asil-slayt','sunu-baglanti','animasyon-bolmesi','sunu-prova']), ...slideLabs.slice(8,12)],
      [...slideLabs.slice(12), ...projects, ...pickIds(['sunu-parkur','sunu-sinav'])],
    ];
    const used = new Set(core.flat());
    const rest = base.filter(l => !used.has(l));
    if (rest.length) core[3].push(...rest);
    parts = core;
  }
  return [...parts,exams].flatMap((part,i)=>part.map(l=>Object.assign(l,{section:levels[i]})));
}
