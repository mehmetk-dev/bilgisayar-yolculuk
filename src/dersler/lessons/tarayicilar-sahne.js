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

function icerik(s) {
  if (!s.adres) return `<div class="tb-home"><h3>Yeni sekme</h3><form class="tb-search"><input name="sorgu" aria-label="Web’de ara" placeholder="Web’de ara" autocomplete="off"><button>Ara</button></form></div>`;
  if (s.hata) return '<h3>Sayfa bulunamadı</h3><p>Adresin yazımını kontrol et. Bu tarayıcı atölyedeki siteleri açar.</p>';
  if (s.arama) {
    const sorgu = s.arama.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const muze = /muze|gezi|kent|saat/.test(sorgu);
    const kitap = /kutuphane|kitap|kent|saat/.test(sorgu);
    const sonuclar = muze || kitap ? (kitap && !muze ? [KUTUPHANE, MUZE] : [MUZE, KUTUPHANE]) : [];
    return `<div class="tb-results"><form class="tb-search"><input name="sorgu" aria-label="Arama kelimeleri" value="${esc(s.arama)}"><button>Ara</button></form>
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
      ${markalar.map((m) => dugme('brand', m.ad, `<span aria-hidden="true">${m.simge}</span> ${m.ad}`, `data-brand="${m.id}" aria-pressed="${m === markalar[1]}"`)).join('')}
    </div>` : ''}
    <div class="tb-window" aria-label="Çevrimdışı eğitim tarayıcısı"></div>

    <p class="tb-status" role="status"></p>
    ${yenidenKur ? dugme('reset', 'Örneği baştan al') : ''}
  </div>`;
  const kok = el.querySelector('.tb-demo');
  const pencere = el.querySelector('.tb-window');
  const durum = el.querySelector('.tb-status');
  let marka = markalar[1];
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
    if (event.key === 'F5' && !event.ctrlKey && !event.shiftKey) {
      event.preventDefault();
      pencere.querySelector('[data-web="reload"]')?.click();
    }
  };

  function panelIcerik() {
    if (panel === 'menu') return `<div class="tb-menu" aria-label="Tarayıcı menüsü">
      ${dugme('history', 'Geçmiş')}${dugme('downloads', 'İndirilenler')}${ozel ? '' : dugme('private', 'Yeni ' + marka.gizli)}
    </div>`;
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
    const sekmeCubugu = `<div class="tb-tabs" aria-label="Sekmeler">${sekmeler.map((t, i) => `
      <div class="tb-tab">
        ${dugme('tab', `${i + 1}. sekme: ${esc(t.gecmis[t.sira].baslik)}`, esc(t.gecmis[t.sira].baslik), `data-tab="${t.id}" aria-pressed="${t === etkin}"`)}
        ${dugme('close', `${i + 1}. sekmeyi kapat`, '×', `data-tab="${t.id}" ${sekmeler.length === 1 ? 'disabled' : ''}`)}
      </div>`).join('')}${dugme('new', 'Yeni sekme', '+')}</div>`;
    const aracCubugu = `<div class="tb-tools">
      ${dugme('back', 'Geri', '←', etkin.sira > 0 ? '' : 'disabled')}
      ${dugme('forward', 'İleri', '→', etkin.sira + 1 < etkin.gecmis.length ? '' : 'disabled')}
      ${dugme('reload', 'Yenile', '↻', s.adres ? '' : 'disabled')}
      <form class="tb-address" aria-label="Adrese git veya ara">
        <input name="adres" aria-label="Adres çubuğu" type="text" enterkeyhint="go" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Adres veya arama yazın" value="${esc(s.adres)}">
        <button type="submit">Git</button>
      </form>
      ${dugme('bookmark', imli ? 'Yer imini kaldır' : 'Yer imi ekle', imli ? '★' : '☆', `aria-pressed="${imli}" ${s.adres && !s.hata ? '' : 'disabled'}`)}
      ${dugme('menu', 'Tarayıcı menüsü', marka.menu, `aria-expanded="${!!panel}"`)}
    </div>`;

    pencere.innerHTML = `
      <div class="tb-title"><span aria-hidden="true">${marka.simge}</span> ${marka.ad}
        ${ozel ? `<b>${marka.gizli}</b>${dugme('normal', 'Gizli pencereyi kapat')}` : ''}
      </div>
      ${marka.id === 'safari' ? aracCubugu + sekmeCubugu : sekmeCubugu + aracCubugu}
      ${imler.size ? `<div class="tb-bookmarks"><strong>Yer imleri</strong>
        ${[...imler.values()].map((b, i) => dugme('saved', esc(b.baslik), esc(b.baslik), `data-index="${i}"`)).join('')}</div>` : ''}
      ${panelIcerik()}
      <div class="tb-page" tabindex="-1">
        ${ozel ? '<p class="tb-private">Bu pencerede ziyaret edilen sayfalar normal geçmişe eklenmez. İndirmeler ve yer imleri kalabilir. Ziyaret ettiğiniz site ve ağ yöneticisi etkinliğinizi görebilir.</p>' : ''}
        ${icerik(s)}
      </div>`;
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
    if (ev.target.matches('.tb-search')) {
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
    if (!b || !el.contains(b)) return;
    const eylem = b.dataset.web;

    if (eylem === 'brand') {
      marka = markalar.find((m) => m.id === b.dataset.brand);
      el.querySelectorAll('[data-brand]').forEach((bt) => bt.setAttribute('aria-pressed', String(bt === b)));
      haber('marka', { marka: marka.id }, marka.bilgi);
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
      haber(eylem, { tiklananSekmeSirasi: sira + 1 }, eylem === 'close' ? 'Sekme kapatıldı.' : 'Sekme değişti.', `[data-web="tab"][data-tab="${etkin.id}"]`);
    } else if (eylem === 'back' || eylem === 'forward') {
      etkin.sira += eylem === 'back' ? -1 : 1;
      haber(eylem, {}, etkinSayfa().baslik + ' gösteriliyor.', '.tb-page');
    } else if (eylem === 'reload') {
      haber('reload', {}, 'Sayfa yenilendi: ' + etkinSayfa().baslik, '[data-web="reload"]');
    } else if (eylem === 'bookmark') {
      const s = etkinSayfa();
      const eklendi = !imler.has(s.adres);
      if (eklendi) imler.set(s.adres, s);
      else imler.delete(s.adres);
      haber('bookmark', { eklendi }, eklendi ? 'Yer imi eklendi.' : 'Yer imi kaldırıldı.', '[data-web="bookmark"]');
    } else if (eylem === 'saved' || eylem === 'history-item') {
      const liste = eylem === 'saved' ? [...imler.values()] : [...gecmis.values()].reverse();
      git(liste[Number(b.dataset.index)], eylem);
    } else if (['menu', 'history', 'downloads'].includes(eylem)) {
      panel = panel === eylem ? '' : eylem;
      haber('panel', { panel, indirmeSayisi: indirmeler.length }, '', panel === 'menu' ? '[data-web="history"]' : '[data-web="menu"]');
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
