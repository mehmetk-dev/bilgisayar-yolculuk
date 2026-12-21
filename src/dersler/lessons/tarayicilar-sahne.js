import { icChrome } from '../apps/google-ui.js';
import { esc } from '../apps/util.js';

export const KUTUPHANE = 'kutuphane.example';
export const MUZE = 'muze.example';
export const SAATLER = 'kutuphane.example/saatler';
export const ARAMA = 'müze saatleri';

const siteler = {
  [KUTUPHANE]: { baslik: 'Kent Kütüphanesi', simge: '📚', metin: 'Kitap ödünç almak ve çalışma salonunu kullanmak için kütüphaneye uğrayabilirsiniz.' },
  [SAATLER]: { baslik: 'Kütüphanenin çalışma saatleri', simge: '🕒', metin: 'Salı–Pazar, 09.00–18.00. Pazartesi kapalı.' },
  [MUZE]: { baslik: 'Kent Müzesi', simge: '🏛️', metin: 'Ziyaret saatleri 10.00–17.00. Pazartesi kapalı.' },
};

const firefoxSimgesi = '<img width="24" height="24" alt="" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAAYCAYAAADgdz34AAAE50lEQVR4AZ2SA5Q7TRZHb6G7k0zG/NvW2rZt78Hau0fr3aO1bdu2bdsYh5NMkka9rzr47N85N6+id1+9RHE1I827vhLhHji5JlDnMmKldper0z5v/pTBUfL6/MsUIMJVSpzeAqOeQqBA8MjzyNyvgE9duiDNuEi+87v9BBbgX1xarnHglRgDWgOAE497p5fkn//VJQVJyih85tfXoKy/icg9+4Jg/yOY8BW+BcBceg068TWwBowGrUaSKc83cRwgKE9deDiLGgOAt/7sGpTUN9HpFOL2s37snczLI3o9dWuGiYrdWxBbiDxKQTisAJJL9DezlKax7smj21hww91af3X/obaDVL+SqDJFHBERuE++/kOPCHTw8LDcu0U002Dm6K9Yus5PmD/1x8EtlPYYcOoaLon/Z4rqncA1AZT8907w4n88gih5J6UEip5SDGWBsYh64zjf/8jr0fE0AQolQiIZiWlz8n7v4NAtvwPGDlAeZ5Aw97lHAu8yz3/qAfh6+3kojnvwDCIOyCiMV9l95lvUGqdotXePJubIvT/L5JH/EAQtjEsg0/3m4CuCUn7NIm9W8s/bwHMq0p98sgsnt2HaQiGEVKAXg3MQWjY6t+Bnn3023Y05JO5yzUe8lgM3/i50BVoWTADW1zHx1QEozVNa16Bn6dPOmyrInCeDgoWFSTiwCId2UFVHWN3eQysM2A4sP3rvA4hrFkgGn28xQFIk1pDqW1hiO4UoUAIAv5yEPV046MBk/OBX9+Avy7dlee1GhASEIQQ4TArSLvKPH5zi+I2+DxnQLIHVsNCD7fyDClv51Ulmz/6RQRSI5x8a5lt88vv349t/vh9qcgJT2CJQIUUMhUQIXIpyCbXlMrTzhgHUDMzH/izQ1BBpbKNZbk55sxnvDJq7If8PWdkcYyupQZKhbExoIuLMeMRLYkzcoRyuQMVA2+K2DHpfBWlESNPQMTTt6fm//m51Y6Y5Ea5NIOAZCP5W5pZnvsr3/3MaaacgXWIvyFKD60DWTZiQCkfmfgdrIdKNUEub+fT+HEBXM/ec9HcaiCubMz9w+c7yNzpDmhEn/tbg0Td9D7TbUKuR1jfpNjfpbG2i4mXudo13U9gENgJUuIWKE2gq3HKJrQ39lZUnhbH2D/xLeEN9ZRHpBReVrJa42b//w3POvJXrRL9lPl1hl/yd65V+yNMPv4ZT/pw3xMXQAuoat1rArRdoV82nPKj/P/t+HH5fp/Cbyv5vLi6t36A85ScxKQQZWOcZ1tFZCygG1TiIFJQ8RY1Elu76ElkY/mHhC63rAy1V3H9XAN5d33XL62fmU5OLlYny5DZaJ6i8oRk2N0N0XnOJZyTzEikY2puLmKDIN9L0NsDXAdTn7vxAAO77+1b4leq+x+8TeUUw3mRmvo2xqRelKD0UafGM6lCiyH94v/MF33yMvxWyZ9x4tfJaIAYY3WCU8herex99QNRzxXYmCv6vWy7HRAUvUtlApBxqOH0cG1r1MnFjEiNh8x+l7IW3NMtvBloAlyIYSJ7Vmj/zgG75FaFKb5Dlqwri/m1EyWD9aFwSIEmElYCemB99J+w8/zHjy98fNb88AYAFZt9T33WLU2l4nxLcwCK7cwEolGgyUf/bRv3odzb+2MOm//MtoDZay5URjFIAxobVctGkQBdoD+ul5jwjsUSQNsXbjwAAAABJRU5ErkJggg==">';

const markalar = [
  { id: 'edge', ad: 'Microsoft Edge', simge: '<i class="tb-icon-edge"></i>', menu: '…', bilgi: 'Menüde üç yatay nokta vardır. Dikey sekmeler seçeneği ile sekmeler pencerenin soluna taşınabilir.', gizli: 'InPrivate' },
  { id: 'chrome', ad: 'Google Chrome', simge: icChrome(24), menu: '⋮', bilgi: 'Menüde üç dikey nokta vardır. Yer işareti yıldızı adres çubuğunun sağındadır.', gizli: 'Gizli pencere' },
  { id: 'firefox', ad: 'Mozilla Firefox', simge: firefoxSimgesi, menu: '☰', bilgi: 'Menüde üç yatay çizgi vardır. Düğmeler özelleştirilebildiği için bazı araçların yeri değişebilir.', gizli: 'Gizli pencere' },
  { id: 'safari', ad: 'Safari', simge: '<i class="tb-icon-safari"></i>', menu: '☷', bilgi: 'Mac’te Ayrı sekme düzeninde sekmeler adres araç çubuğunun altındadır. Menü komutlarının bir bölümü ekranın üstündeki menü çubuğundadır.', gizli: 'Özel Pencere' },
];

const sayfa = (adres) => ({ adres, baslik: siteler[adres].baslik });
const bosSayfa = { adres: '', baslik: 'Yeni sekme' };

function adresiCoz(girdi) {
  const metin = girdi.trim();
  if (!metin) return null;
  const adres = metin.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');
  if (/^https?:\/\//i.test(metin) || /^[^\s]+\.[^\s]+$/.test(metin)) {
    return Object.prototype.hasOwnProperty.call(siteler, adres) ? sayfa(adres) : { adres: metin, baslik: 'Sayfa bulunamadı', hata: true };
  }
  return { adres: 'arama.example/?q=' + encodeURIComponent(metin), baslik: 'Arama sonuçları', arama: metin };
}

const dugme = (eylem, etiket, simge = etiket, ozellik = '') =>
  `<button type="button" data-web="${eylem}" title="${etiket}" aria-label="${etiket}" ${ozellik}>${simge}</button>`;

const paths = {
  back:'M20 12H4m7-7-7 7 7 7', forward:'M4 12h16m-7-7 7 7-7 7',
  left:'M15 4l-8 8 8 8', right:'M9 4l8 8-8 8',
  reload:'M20 10a8 8 0 1 0 0 5M20 4v6h-6',
  new:'M12 4v16M4 12h16', close:'M6 6l12 12M6 18 18 6',
  star:'M12 2l3 6.5 7 1-5 5 .9 7-5.9-3.3-6 3.3 1-7-5-5 7-1Z',
  history:'M3 12a9 9 0 1 1 3 7M3 6v6h6m3-5v6l4 2',
  downloads:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  vertical:'M3 4h18v16H3ZM9 4v16M5.5 8h1M5.5 12h1',
  shield:'M12 2 3 6v5q1 7 9 11 8-4 9-11V6ZM12 3v18',
  lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3',
  controls:'M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  share:'M8 9H4v12h16V9h-4M12 15V2L8 6m4-4 4 4',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  chrome:'M12 5v.1M12 12v.1M12 19v.1', edge:'M5 12h.1M12 12h.1M19 12h.1',
  firefox:'M3 6h18M3 12h18M3 18h18',
  private:'M3 13h18M6 12l2-8 4 2 4-2 2 8M4 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0m10 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0M10 18h4',
};
const icon = (name,filled=false) => `<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="${filled?'currentColor':'none'}" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="${['chrome','edge'].includes(name)?3.6:1.8}"><path d="${paths[name]}"/></svg>`;
let selected = 'chrome';
let vertical = true;

function icerik(s, marka) {
  if (!s.adres) {
    const titles = {
      chrome: [...'Google'].map((ch,i)=>`<span style="color:${['#4285f4','#ea4335','#fbbc05','#4285f4','#34a853','#ea4335'][i]}">${ch}</span>`).join(''),
      firefox: firefoxSimgesi+' Firefox',
      edge: '<i class="tb-ms"></i> Microsoft Bing',
      safari: 'Favoriler',
    };
    const search = `<form class="tb-web-search"><input name="sorgu" aria-label="Web’de ara" placeholder="${marka.id==='chrome'?'Google’da ara':'Web’de ara'}" autocomplete="off"><button aria-label="Ara">${icon('search')}</button></form>`;
    return `<div class="tb-home"><h3>${titles[marka.id]}</h3>${marka.id==='safari'?'':search}
      <div class="tb-shortcuts">${[KUTUPHANE,MUZE].map(addr=>baglanti(addr,`<span>${siteler[addr].simge}</span>${siteler[addr].baslik}`)).join('')}</div></div>`;
  }
  if (s.hata) return '<h3>Sayfa bulunamadı</h3><p>Adresin yazımını kontrol et. Bu tarayıcı atölyedeki siteleri açar.</p>';
  if (s.arama) {
    const sorgu = s.arama.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const muze = /muze|gezi|kent|saat/.test(sorgu);
    const kitap = /kutuphane|kitap|kent|saat/.test(sorgu);
    const sonuclar = muze || kitap ? (kitap && !muze ? [KUTUPHANE, MUZE] : [MUZE, KUTUPHANE]) : [];
    return `<div class="tb-results"><form class="tb-web-search"><input name="sorgu" aria-label="Arama kelimeleri" value="${esc(s.arama)}"><button aria-label="Ara">${icon('search')}</button></form>
      <h3>Arama sonuçları</h3>${sonuclar.map(adres => `<article><small>${adres}</small>${baglanti(adres, siteler[adres].baslik)}<p>${adres === MUZE ? 'Ziyaret bilgileri, sergiler ve müzenin açılış saatleri.' : 'Kitaplar, çalışma salonu ve kütüphane saatleri.'}</p></article>`).join('') || '<p>Sonuç bulunamadı. Kent Müzesi veya kütüphane gibi bir yer adı dene.</p>'}</div>`;
  }
  const site = siteler[s.adres];
  const muze = s.adres === MUZE;
  return `<div class="tb-site ${muze ? 'museum' : 'library'}">
    <header><strong>${muze ? 'Kent Müzesi' : 'Kent Kütüphanesi'}</strong><span>${muze ? 'Kültür ve sanat' : 'Okuma salonu'}</span></header>
    <section><h3>${s.adres === KUTUPHANE ? 'Kütüphaneye hoş geldin' : muze ? 'Müzeyi ziyaret et' : 'Çalışma saatleri'}</h3><p>${site.metin}</p>
    ${s.adres === KUTUPHANE ? baglanti(SAATLER, 'Çalışma saatleri') : s.adres === SAATLER ? dugme('download', 'Saatleri indir', '↓ Saatleri indir') : ''}</section></div>`;
}

const baglanti = (adres, etiket) => `<a href="#tb-ornek-sayfa" data-web="link" data-page="${adres}">${etiket}</a>`;

export function tarayiciSahnesi(el, ctx, { baslangic, markalariGoster = false, yenidenKur = false, oncekiZiyaretler = [] } = {}) {
  el.className = 'sc tb-sc';
  el.innerHTML = `<div class="tb-demo">
    ${markalariGoster ? `<div class="tb-brands" role="group" aria-label="Açılacak tarayıcıyı seçin">
      ${markalar.map((m) => dugme('brand', m.ad, `<span aria-hidden="true">${m.simge}</span> ${m.ad}`, `data-brand="${m.id}" aria-pressed="${m.id === selected}"`)).join('')}
    </div>` : ''}
    <div class="tb-window" aria-label="Çevrimdışı eğitim tarayıcısı"></div>

    <p class="tb-status" role="status"></p>
    ${yenidenKur ? dugme('reset', 'Örneği baştan al') : ''}
  </div>`;
  const kok = el.querySelector('.tb-demo');
  const pencere = el.querySelector('.tb-window');
  const durum = el.querySelector('.tb-status');
  let marka = markalar.find(m => m.id === selected);
  let sayac = 0;
  let sekmeler = [];
  let etkin;
  let ozel = false;
  let normalPencere;
  let panel = '';
  let indirmeler = [];
  const gecmis = new Map();
  const imler = new Map();

  const etkinSayfa = () => etkin.gecmis[etkin.sira];

  function sekmeEkle(s = bosSayfa) {
    etkin = { id: ++sayac, gecmis: [s], sira: 0 };
    sekmeler.push(etkin);
  }

  function haber(tur, veri = {}, mesaj = '', odak = '') {
    ciz(odak);
    durum.textContent = mesaj;
    ctx.emit('tb-' + tur, {
      marka: marka.id, ...veri, sayfa: etkinSayfa(), sekmeSirasi: sekmeler.indexOf(etkin) + 1,
      acikAdresler: sekmeler.map(t => t.gecmis[t.sira].adres),
      ilkSayfa: sekmeler[0].gecmis[sekmeler[0].sira],
    });
  }

  function git(s, kaynak) {
    if (!s) return;
    etkin.gecmis.splice(etkin.sira + 1, Infinity, s);
    etkin.sira++;
    if (!ozel && !s.hata) {
      gecmis.delete(s.adres);
      gecmis.set(s.adres, s);
    }
    panel = '';
    haber('git', { kaynak }, s.hata ? 'Bu adres açılmadı.' : s.arama ? 'Arama sonuçları açıldı.' : s.baslik + ' açıldı.', '.tb-page');
  }

  pencere.onkeydown = (event) => {
    if (event.key === 'Escape' && panel) {
      event.preventDefault();
      panel = '';
      ciz('[data-web="menu"]');
    }
    if (event.key === 'F5' && !event.ctrlKey && !event.shiftKey) {
      event.preventDefault();
      if (marka && etkinSayfa().adres) haber('reload', { f5: true }, 'F5 ile yenilendi: ' + etkinSayfa().baslik, '[data-web="reload"]');
    }
  };

  function panelIcerik() {
    const save = dugme('bookmark','Yer imi ekle',icon('star')+(imler.has(etkinSayfa().adres)?'Yer imini kaldır':'Yer imi ekle'),etkinSayfa().adres && !etkinSayfa().hata?'':'disabled');
    if (panel === 'share') return `<div class="tb-menu">${save}</div>`;
    if (panel === 'menu') {
      const item = (id,name) => dugme(id,name,icon(id)+name);
      const history = item('history','Geçmiş'), downloads = item('downloads','İndirilenler');
      const priv = ozel ? '' : item('private','Yeni '+marka.gizli);
      const tab = item('new','Yeni sekme');
      const layout = {
        chrome: [tab,priv,history,downloads,save],
        edge: [tab,priv,save,history,downloads],
        firefox: [tab,priv,history,save,downloads],
        safari: [tab,priv],
      };
      return `<div class="tb-menu" aria-label="Tarayıcı menüsü">${layout[marka.id].join('')}</div>`;
    }
    if (panel === 'history') return `<div class="tb-menu"><strong>Geçmiş</strong><p>Son ziyaret edilen sayfalar</p>
      ${!ozel && gecmis.size ? [...gecmis.values()].reverse().map((s, i) => dugme('history-item', esc(s.baslik), esc(s.baslik), `data-index="${i}"`)).join('') : '<p>Bu pencerede gösterilecek geçmiş yok.</p>'}
    </div>`;
    if (panel === 'downloads') return `<div class="tb-menu"><strong>İndirilenler</strong><p>İndirdiğiniz bir biletin veya belgenin adını burada bulabilirsiniz.</p>
      ${indirmeler.length ? `<ul>${indirmeler.map((ad) => `<li>${ad}</li>`).join('')}</ul>` : '<p>Henüz dosya indirilmedi.</p>'}
    </div>`;
    return '';
  }

  function ciz(odak) {
    pencere.dataset.browser = marka?.id || '';
    if (!marka) {
      pencere.innerHTML = '<p class="tb-start">Kütüphane sayfasını açmak için yukarıdan bir tarayıcı seçin.</p>';
      return;
    }
    const s = etkinSayfa();
    const imli = imler.has(s.adres);
    const mac = marka.id === 'safari', edge = marka.id === 'edge', ff = marka.id === 'firefox';
    const side = edge && vertical;
    pencere.classList.toggle('tb-side',side);
    const btn = (action,title,image=action,attr='') => dugme(action,title,icon(image),attr);
    const add = btn('new','Yeni sekme');
    const tabs = `<div class="tb-tabs" aria-label="Sekmeler">${sekmeler.map((t,i)=>{
      const page=t.gecmis[t.sira], title=esc(page.baslik);
      const favicon=siteler[page.adres]?.simge || (page.arama ? icon('search') : marka.simge);
      return `<div class="tb-tab">
        ${dugme('tab',`${i+1}. sekme: ${title}`,`<span aria-hidden="true">${favicon}</span><span>${title}</span>`,`data-tab="${t.id}" aria-pressed="${t===etkin}"`)}
        ${btn('close',`${i+1}. sekmeyi kapat`,'close',`data-tab="${t.id}" ${sekmeler.length===1?'disabled':''}`)}
      </div>`;
    }).join('')}${mac?'':side?dugme('new','Yeni sekme',icon('new')+' Yeni sekme'):add}</div>`;
    const reloadKey = dugme('f5','Sanal F5 ile yenile','F5',s.adres?'':'disabled');
    const reload=btn('reload','Yenile','reload',s.adres?'':'disabled');
    const star=dugme('bookmark',imli?'Yer imini kaldır':'Yer imi ekle',icon('star',imli),`aria-pressed="${imli}" ${s.adres&&!s.hata?'':'disabled'}`);
    const menu=dugme('menu','Tarayıcı menüsü',mac?'Dosya':icon(marka.id),`aria-expanded="${panel==='menu'}"`);
    const tools=`<div class="tb-tools">
      ${mac?'<span class="tb-lights" aria-hidden="true"></span>':''}
      ${edge?btn('vertical',side?'Yatay sekmelere geç':'Dikey sekmelere geç','vertical',`aria-pressed="${side}"`):''}
      ${btn('back','Geri',mac?'left':'back',etkin.sira?'':'disabled')}
      ${btn('forward','İleri',mac?'right':'forward',etkin.sira+1<etkin.gecmis.length?'':'disabled')}
      ${mac?'':reload + reloadKey}
      <form class="tb-address" aria-label="Adrese git veya ara">
        ${!s.adres ? icon('search') : ff ? icon('shield')+icon('lock') : icon(edge||mac?'lock':'controls')}
        <input name="adres" aria-label="Adres çubuğu" type="text" enterkeyhint="go" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${mac?'Ara veya web sitesi adı gir':'Adres veya arama yazın'}" value="${esc(s.adres)}">
        <button type="submit" aria-label="Git" title="Git">${icon('forward')}</button>
        ${mac?reload + reloadKey:star}
      </form>
      ${ff||mac||indirmeler.length ? btn('downloads','İndirilenler'):''}
      ${mac ? btn('share','Paylaş')+add : (ff?'':'<span class="tb-avatar" aria-hidden="true">M</span>')+menu}
    </div>`;
    const bar = mac ? `<div class="tb-mac"><b>Safari</b>${menu}${dugme('history','Geçmiş')}${dugme('share','Yer İmleri')}</div>` : '';
    pencere.innerHTML = `
      ${ozel ? `<div class="tb-title"><b>${marka.gizli}</b>${dugme('normal','Gizli pencereyi kapat')}</div>` : ''}
      ${bar}${mac||side ? tools+tabs : tabs+tools}
      <div class="tb-content">
      ${imler.size ? `<div class="tb-bookmarks"><strong>Yer imleri</strong>
        ${[...imler.values()].map((b, i) => dugme('saved', esc(b.baslik), esc(b.baslik), `data-index="${i}"`)).join('')}</div>` : ''}
      ${panelIcerik()}
      <div class="tb-page" tabindex="-1">
        ${ozel ? '<p class="tb-private">Bu pencerede ziyaret edilen sayfalar normal geçmişe eklenmez. İndirmeler ve yer imleri kalabilir. Ziyaret ettiğiniz site ve ağ yöneticisi etkinliğinizi görebilir.</p>' : ''}
        ${icerik(s, marka)}
      </div></div>`;
    if (odak) pencere.querySelector(odak)?.focus({ preventScroll: true });
  }

  function baslat() {
    sekmeler = [];
    ozel = false;
    normalPencere = undefined;
    panel = '';
    indirmeler = [];
    gecmis.clear();
    oncekiZiyaretler.forEach(adres => gecmis.set(adres, sayfa(adres)));
    imler.clear();
    sekmeEkle(baslangic ? sayfa(baslangic) : undefined);
    if (baslangic) gecmis.set(baslangic, etkinSayfa());
  }

  if (marka) baslat();
  ciz();

  kok.addEventListener('focusin', ev => {
    if (ev.target.matches('.tb-address input')) ev.target.select();
  });

  kok.addEventListener('submit', (ev) => {
    if (ev.target.matches('.tb-web-search')) {
      ev.preventDefault();
      const metin = ev.target.elements.sorgu.value.trim();
      if (metin) git({ adres: 'arama.example/?q=' + encodeURIComponent(metin), baslik: 'Arama sonuçları', arama: metin }, 'search');
      else ctx.emit('tb-bos-adres');
      return;
    }
    if (!ev.target.matches('.tb-address')) return;
    ev.preventDefault();
    const s = adresiCoz(ev.target.elements.adres.value);
    if (s) git(s, 'address');
    else ctx.emit('tb-bos-adres');
  });

  kok.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-web]');
    if (panel && !ev.target.closest('.tb-menu, [data-web]')) {
      panel = '';
      pencere.querySelector('.tb-menu')?.remove();
      pencere.querySelector('[data-web="menu"]')?.setAttribute('aria-expanded','false');
    }
    if (!b || !el.contains(b)) return;
    const eylem = b.dataset.web;

    if (eylem === 'brand') {
      marka = markalar.find((m) => m.id === b.dataset.brand);
      selected = marka.id;
      panel = '';
      el.querySelectorAll('[data-brand]').forEach((bt) => bt.setAttribute('aria-pressed', String(bt === b)));
      haber('marka', { marka: marka.id }, marka.bilgi);
      return;
    }

    if (eylem === 'vertical') {
      vertical = !vertical;
      panel = '';
      ciz('[data-web="vertical"]');
      durum.textContent = vertical ? 'Sekmeler solda.' : 'Sekmeler üstte.';
      return;
    }
    if (['new', 'tab', 'close', 'back', 'forward'].includes(eylem)) panel = '';
    if (eylem === 'reset') {
      baslat();
      haber('reset', {}, 'Örnek baştan başladı.', '[data-web="new"]');
    } else if (eylem === 'link') {
      ev.preventDefault();
      git(sayfa(b.dataset.page), 'link');
    } else if (eylem === 'new') {
      sekmeEkle();
      haber('yeni', {}, 'Yeni sekme açıldı.', '.tb-address input');
    } else if (eylem === 'tab' || eylem === 'close') {
      const t = sekmeler.find(({ id }) => id === Number(b.dataset.tab));
      const sira = sekmeler.indexOf(t);
      if (eylem === 'tab') etkin = t;
      else {
        sekmeler.splice(sira, 1);
        if (t === etkin) etkin = sekmeler[Math.min(sira, sekmeler.length - 1)];
      }
      haber(eylem, { closedAddress: t.gecmis[t.sira].adres, tiklananSekmeSirasi: sira + 1 }, eylem === 'close' ? 'Sekme kapatıldı.' : 'Sekme değişti.', `[data-web="tab"][data-tab="${etkin.id}"]`);
    } else if (eylem === 'back' || eylem === 'forward') {
      etkin.sira += eylem === 'back' ? -1 : 1;
      haber(eylem, {}, etkinSayfa().baslik + ' gösteriliyor.', '.tb-page');
    } else if (eylem === 'reload' || eylem === 'f5') {
      haber('reload', { f5: eylem === 'f5' }, 'Sayfa yenilendi: ' + etkinSayfa().baslik, '[data-web="reload"]');
    } else if (eylem === 'bookmark') {
      const s = etkinSayfa();
      panel = '';
      const eklendi = !imler.has(s.adres);
      if (eklendi) imler.set(s.adres, s);
      else imler.delete(s.adres);
      haber('bookmark', { eklendi }, eklendi ? 'Yer imi eklendi.' : 'Yer imi kaldırıldı.', '[data-web="bookmark"]');
    } else if (eylem === 'saved' || eylem === 'history-item') {
      const liste = eylem === 'saved' ? [...imler.values()] : [...gecmis.values()].reverse();
      git(liste[Number(b.dataset.index)], eylem);
    } else if (['menu', 'history', 'downloads', 'share'].includes(eylem)) {
      panel = panel === eylem ? '' : eylem;
      haber('panel', { panel, indirmeSayisi: indirmeler.length }, '', panel ? '.tb-menu button' : '[data-web="menu"]');
    } else if (eylem === 'private') {
      if (ozel) return;
      normalPencere = { sekmeler, etkin };
      sekmeler = [];
      sekmeEkle();
      ozel = true;
      panel = '';
      haber('ozel', {}, 'Gizli pencere açıldı.', '.tb-address input');
    } else if (eylem === 'normal') {
      ({ sekmeler, etkin } = normalPencere);
      ozel = false;
      panel = '';
      haber('normal', {}, 'Normal pencereye döndünüz.', '[data-web="menu"]');
    } else if (eylem === 'download') {
      if (!indirmeler.length) indirmeler.push('kutuphane-saatleri.txt');
      haber('download', {}, 'Örnek dosya İndirilenler listesine eklendi.', '[data-web="download"]');
    }
  });
  kok.addEventListener('input', (ev) => {
    if (ev.target.matches('.tb-address input')) durum.textContent = '';
  });
}
