// Harf büyüklüğü, Türkçe işaretler ve noktalama puanı etkilemesin.
const sade = s => s.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i').replace(/[\p{P}\p{S}]/gu, '');
const havuz = {
  kolay: 'ev su yol el ay çay bal gül kuş top taş süt kar göz saç gün yüz yer göl yaz kış kap cam dal kol ip un iç ses tuz at kum sol sağ oda kapı elma kedi kuzu masa okul mavi oyun ağaç karpuz çiğ ışık saat ayak altın açık ince uçak gemi dere fındık',
  orta: 'kalem defter kitap deniz yeşil araba güneş şehir bahçe çanta müzik köprü bulut ekran dosya fare belge klavye pencere çiçek yıldız sandalye orman sabah akşam sokak rüzgar market yağmur resim sinema tiyatro ekmek peynir durak limon meyve hafta takvim öğrenci arkadaş mutfak spor insan doğa toprak yaprak gölge çocuk bardak çizgi',
  zor: 'bilgisayar kütüphane gökyüzü araştırma öğretmenlik mühendislik fotoğrafçılık gökkuşağı arkadaşlık sorumluluk özgürlük düşünmek geliştirmek öğrenmek paylaşmak alışveriş yolculuk hazırlık teknoloji haberleşme matematik çalışkanlık başlangıç dikkatli toplantı programlama düzenleme bağışıklık güvenlik çözümlemek değerlendirme kullanmak gerçekleşmek görünüm yazdırmak ilerlemek kaydetmek karşılaştırma iletişim dayanışma çevrimiçi yönetici açıklama deneyim değişiklik sabırsızlık teşekkür birbirinden kalabalık',
};
const seviyeler = { kolay:'Kolay', orta:'Orta', zor:'Zor' };
const seviyeAd = k => seviyeler[k] || 'Orta';
const sure = 60;
function karistir(level) {
  const liste = [...new Set(havuz[level].split(' '))];
  for (let i=liste.length-1; i>0; i--) {
    const j = Math.floor(Math.random()*(i+1));
    [liste[i],liste[j]] = [liste[j],liste[i]];
  }
  return liste;
}

function giris(el,c) {
  el.className='sc hiz-alan';
  el.innerHTML=`<div class="hiz-kart"><small>60 saniye</small><h2>Kelime çalışması</h2>
    <div class="hiz-seviye" role="group" aria-label="Zorluk seviyesi">
    ${Object.entries(seviyeler).map(([id,ad])=>`<button type="button" data-level="${id}">${ad}</button>`).join('')}</div>
    <div class="hiz-liste"></div><p>Seviyeyi seçin, ardından <b>Başlayalım</b> düğmesine basın.</p></div>`;
  const buttons=el.querySelectorAll('[data-level]');
  function sec(level) {
    c.L.level=level;
    buttons.forEach(b=>{
      b.classList.toggle('on',b.dataset.level===level);
      b.setAttribute('aria-pressed',String(b.dataset.level===level));
    });
    el.querySelector('.hiz-liste').textContent=havuz[level].split(' ').slice(0,10).join(' ');
  }
  buttons.forEach(b=>b.onclick=()=>sec(b.dataset.level));
  sec(c.L.level || 'kolay');
}

function test(el,c) {
  const level=c.L.level || 'kolay';
  el.className='sc hiz-alan';
  el.innerHTML=`<div class="hiz-kart">
    <div class="hiz-ust"><strong>${seviyeAd(level)}</strong><span><b data-ok>0</b> doğru</span><span><b data-bad>0</b> yanlış</span><time>01:00</time></div>
    <progress value="60" max="60" aria-label="Kalan süre"></progress>
    <div class="hiz-liste" translate="no"></div>
    <div class="hiz-giris"><input type="text" aria-label="Sıradaki kelime" placeholder="İlk kelimeyi yazın" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false">
    <button type="button">Baştan başla</button></div>
    <p role="status">İlk kelimeyle süre başlar. Boşlukla ilerleyin.</p></div>`;
  const $=selector=>el.querySelector(selector);
  const input=$('input'), liste=$('.hiz-liste'), mesaj=$('p');
  let hedef, index, dogru, yanlis, bitis, timer, bitti;
  const durdur=()=>clearInterval(timer);
  c.s.stop=durdur;
  function goster() {
    hedef=karistir(level);
    index=0;
    liste.innerHTML=hedef.map(w=>`<span>${w}</span>`).join(' ');
    liste.scrollTop=0;
    liste.firstElementChild.className='cur';
  }
  function sayac(sn) {
    $('time').textContent=sn===60?'01:00':'00:'+String(sn).padStart(2,'0');
    $('progress').value=sn;
  }
  function baslat() {
    durdur();
    dogru=yanlis=0;
    bitis=null;
    bitti=false;
    $('[data-ok]').textContent=$('[data-bad]').textContent='0';
    mesaj.textContent='İlk kelimeyle süre başlar. Boşlukla ilerleyin.';
    sayac(sure);
    goster();
    input.value='';
    input.focus({preventScroll:true});
  }
  function isle(w) {
    const ok=w===sade(hedef[index]);
    liste.children[index].className=ok?'ok':'bad';
    if(ok) dogru++; else yanlis++;
    $('[data-ok]').textContent=dogru;
    $('[data-bad]').textContent=yanlis;
    if(++index===hedef.length) goster();
    const aktif=liste.children[index];
    aktif.className='cur';
    if(aktif.offsetTop+aktif.offsetHeight>liste.scrollTop+liste.clientHeight)
      liste.scrollTop=aktif.offsetTop;
  }
  function zaman() {
    if(bitti || bitis===null) return;
    const kalan=Math.max(0,Math.ceil((bitis-performance.now())/1000));
    sayac(kalan);
    if(kalan) return;
    durdur();
    bitti=true;
    // Süre dolarken tam yazılmış son kelimeyi boşluk beklemeden say.
    if(sade(input.value).trim()===sade(hedef[index])) isle(hedef[index]);
    input.disabled=$('button').disabled=true;
    mesaj.textContent='Süre doldu. Sonuçlarınız için Devam düğmesine basın.';
    c.emit('hiz-bitti',{dogru,yanlis,level});
  }
  function yaz() {
    if(bitti) return;
    zaman();
    if(bitti) return;
    const raw=sade(input.value);
    if(!raw.trim()) { input.value=''; liste.children[index].className='cur'; return; }
    if(bitis===null) {
      bitis=performance.now()+sure*1000;
      timer=setInterval(zaman,150);
      mesaj.textContent='Sıradaki kelimeyi yazın. Yanlışları boşluğa basmadan silebilirsiniz.';
    }
    const parcalar=raw.trimStart().split(/\s+/);
    const son=parcalar.pop();
    if(parcalar.length) {
      parcalar.forEach(isle);
      input.value=son;
    }
    liste.children[index].className=sade(hedef[index]).startsWith(son)?'cur':'cur bad';
  }
  input.oninput=e=>{ if(!e.isComposing) yaz(); };
  input.oncompositionend=yaz;
  input.onkeydown=e=>{
    if(e.key==='Enter' && !e.isComposing) {
      e.preventDefault();
      input.value+=' ';
      yaz();
    }
  };
  input.onpaste=input.ondrop=e=>{ e.preventDefault(); mesaj.textContent='Hızınızı ölçmek için kelimeleri klavyeden yazın.'; };
  $('button').onclick=baslat;
  baslat();
}

export const hiz = {
  id:'hiz', icon:'⏱', title:'Yazma hızı ölçümü', minutes:5, stage:'scene',
  desc:'Bir dakikada kaç kelime yazabiliyorsunuz? Seviyenizi seçip deneyin.',
  steps:[
    {
      title:'Seviyenizi seçin', scene:giris,
      html:'<p>Kolay seviyede kısa kelimelerle başlayın. Orta ve zor seviyelerde daha uzun kelimeler var.</p><p>Büyük ve küçük harfler aynı sayılır. Noktalama gerekmez.</p>',
    },
    {
      title:'Bir dakika boyunca yazın', scene:test,
      html:'<p>Vurgulanan kelimeyi yazıp <b>Boşluk</b> tuşuna basın. İlk kelimeyle süre başlar.</p><p>Yeşil kelimeler doğru, kırmızılar yanlış. Süre dolunca sonuç otomatik kaydedilir.</p>',
      hint:'Bir harfi yanlış yazdıysanız boşluğa basmadan önce geri silme tuşuyla düzeltin.',
      leave:c=>c.s.stop?.(),
      on(ev,c) {
        if(ev.type!=='hiz-bitti') return false;
        const {dogru,yanlis,level}=ev;
        c.L.r={wpm:dogru,acc:Math.round(100*dogru/Math.max(1,dogru+yanlis)),err:yanlis,sn:sure,level,mode:'kelime'};
        c.log(c.L.r);
        return true;
      },
      done:c=>`Dakikada <b>${c.L.r.wpm} doğru kelime</b> · ${c.L.r.err} yanlış · %${c.L.r.acc} doğruluk`,
    },
    {
      final:true,title:'Sonuçlarınız',html:'<p>Aynı seviyedeki sonuçlarınızı karşılaştırın. Tekrar denemek için önceki adıma dönün.</p>',
      scene(el,c) {
        el.className='sc hiz-alan';
        const son=c.logs.at(-1);
        if(!son) { el.textContent='Henüz ölçüm yok.'; return; }
        el.innerHTML=`<div class="hiz-kart"><small>Son ölçüm · ${seviyeAd(son.level)}</small>
          <div class="score"><b>${son.wpm}</b><span>kelime / dakika</span></div>
          <p>${son.err} yanlış · %${son.acc} doğruluk</p>
          <table class="sum rep"><thead><tr><th>Tarih</th><th>Seviye</th><th>Kelime/dk</th><th>Doğru</th></tr></thead>
          <tbody>${c.logs.slice(-8).reverse().map(r=>`<tr><td>${new Date(r.at).toLocaleDateString('tr-TR')}</td><td>${seviyeAd(r.level)}${r.mode==='kelime'?'':' (metin)'}</td><td>${r.wpm}</td><td>%${r.acc}</td></tr>`).join('')}</tbody></table></div>`;
      },
    },
  ],
};
