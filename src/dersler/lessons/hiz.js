// Ek ders: yazma hızı ölçümü. Sonuçlar öğrencinin profilinde saklanır (c.log), haftadan haftaya karşılaştırılır.
// Üç zorluk seviyesi: kolay (günlük kısa cümleler), orta (günlük işler), zor (zabıt kâtipliği sınavı tarzı
// resmî/hukuk metinleri). Yazdıkça hedef metnin kelimeleri ekranda tek tek işaretlenir.
import { K } from './common.js';
import { esc } from '../dialog.js';

const METINLER = {
  kolay: [
    'Sabah erkenden kalktım ve pencereyi açtım. Hava çok güzeldi. Kahvaltıdan sonra parka yürüdüm, kuşları dinledim. Öğleden sonra kızım ve torunlarım bize geldi.',
    'Pazar günü markete gittim. Domates, peynir, ekmek ve biraz meyve aldım. Kasada sıra uzundu ama beklerken komşumla sohbet ettim. Eve dönünce çay demledim.',
    'Bugün bilgisayar dersinde klavyeyi öğrendik. Önce parmaklarımızı temel sıraya koyduk. Sonra yavaşça kelimeler yazdık. Her gün biraz çalışırsam daha hızlı yazacağım.',
    'Akşam yemeği için çorba yaptım, yanına da salata hazırladım. Ailece sofraya oturduk, günün nasıl geçtiğini konuştuk. Yemekten sonra çay içtik ve biraz televizyon izledik.',
  ],
  orta: [
    'Toplantı notlarını bilgisayarda yazdıktan sonra dosyayı ortak klasöre kaydettim. Müdürüm, raporu cuma gününe kadar göndermemi istedi. Perşembe akşamı metni bir kez daha okudum, iki yazım hatasını düzelttim ve çıktı alıp imza için masasına bıraktım.',
    'Komşumuz Ayşe teyze, hastane randevusunu internetten alamayınca benden yardım istedi. Birlikte e-Devlet\'e girdik, uygun saati seçtik ve onay mesajını bekledik. Randevu günü taksiyi önceden çağırdık; işlemler bitince eve güvenle döndük.',
    'Mahalledeki kursun kayıt dönemi pazartesi başlıyor. Gerekli belgeleri bir dosyada topladım: kimlik fotokopisi, iki vesikalık fotoğraf ve öğrenim belgesi. Salı günü evrakları teslim edip sınıf listesini kontrol edeceğim; dersler çarşamba akşamı başlıyormuş.',
    'Torunumun ödevi için birlikte bir sunum hazırladık. Önce büyük harflerle başlığı yazdık, sonra üç madde ekledik. Her slayta bir resim koyduk ve yazıları büyüttük. Kaydedip USB belleğe kopyaladık; yarın sınıfta gösterecek.',
  ],
  // Zabıt kâtipliği klavye sınavlarındaki gibi resmî dil, noktalama ve sayı/tarih içeren metinler
  zor: [
    'Dava dosyasının incelenmesinden sonra duruşma günü, taraflara usulüne uygun şekilde tebliğ edilmiştir. Davacı vekili, müvekkilinin taleplerini dilekçesinde açıkça belirttiğini; davalı tarafın ise süresi içinde cevap dilekçesi vermediğini beyan etmiştir. Mahkeme, bilirkişi raporunun dosyaya kazandırılmasına ve bir sonraki celsede tanıkların dinlenmesine karar vermiştir.',
    'Tutanak: Duruşmaya davacı vekili ile davalı vekili katılmıştır. Hâkim, önceki celsede alınan ara kararların yerine getirilip getirilmediğini sormuş; taraflar beyanlarını sırasıyla bildirmiştir. Dosya kapsamındaki deliller birlikte değerlendirilmiş, keşif yapılmasına gerek olmadığına ve uyuşmazlığın bilirkişi incelemesiyle çözülebileceğine oy birliğiyle karar verilmiştir.',
    'İcra müdürlüğünce düzenlenen ödeme emri borçluya tebliğ edilmiş; borçlu, yasal yedi gün içinde itiraz etmediğinden takip kesinleşmiştir. Alacaklı vekili, borçlunun maaşının dörtte birine haciz konulmasını talep etmiş; müdürlükçe ilgili kuruma yazı yazılmıştır. Dosyaya giren tahsilat makbuzları incelendikten sonra kalan borç miktarı yeniden hesaplanacaktır.',
    'Başvuru sahibinin dilekçesi, ilgili kanunun kişisel verilerin korunmasına ilişkin maddeleri uyarınca incelenmiş; gerekli tedbirlerin alındığı tespit edilmiştir. Kurul, başvurunun kabul edilebilir olduğuna, esas yönünden incelemeye geçilmesine ve ilgili kamu kurumundan bilgi istenmesine karar vermiştir. Kararın tebliğinden itibaren otuz gün içinde itiraz yolu açıktır.',
    'Ankara 3. Asliye Hukuk Mahkemesinin 2026/145 esas sayılı dosyasında, 12 Mart 2026 tarihli duruşma saat 10.30\'da başlamıştır. Tarafların kimlikleri tutanağa geçirilmiş, yeminli tanığın beyanları zabıt altına alınmıştır. Bir sonraki duruşma 4 Haziran 2026 gününe bırakılmış; kararın tefhim edildiği taraflara bildirilmiştir.',
  ],
};
const SEVIYE = [['kolay', 'Kolay', 'Kısa, günlük cümleler. Yeni başlayanlar için.'], ['orta', 'Orta', 'Günlük işlerden biraz uzun metinler.'], ['zor', 'Zor · sınav metni', 'Zabıt kâtipliği sınavı tarzı resmî metinler. Büyük harf ve noktalama gerekmez.']];
const seviyeAd = (k) => SEVIYE.find(([x]) => x === k)?.[1] || k;

const words = (s) => s.normalize('NFC').toLocaleLowerCase('tr').replace(/\p{P}/gu, '').trim().split(/\s+/).filter(Boolean);
const metin = (c) => { const pool = METINLER[c.L.level || 'orta']; return pool[c.logs.length % pool.length]; };

// Doğru yazılan kelime sayısı: atlanan ya da fazladan yazılan bir kelime sonrakileri bozmasın diye en uzun ortak dizi
function matched(a, b) {
  const d = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = a[i - 1] === b[j - 1] ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1]);
  return d[a.length][b.length];
}

// Yazılan kelimeleri hedefte tek tek işaretle: doğru (yeşil), hatalı (kırmızı), yazılmakta olan (sarı)
function isaretle(c) {
  const hedef = words(metin(c)), yazilan = words(c.np.value);
  const sonBosluk = /\s$/.test(c.np.value);
  let dogru = 0;
  document.querySelectorAll('#hizHedef span').forEach((sp, i) => {
    const w = yazilan[i];
    let cls = '';
    if (w != null) {
      if (i === yazilan.length - 1 && !sonBosluk) cls = hedef[i].startsWith(w) ? 'cur' : 'bad';
      else { cls = w === hedef[i] ? 'ok' : 'bad'; if (cls === 'ok') dogru++; }
    } else if (i === yazilan.length) cls = 'cur';
    sp.className = cls;
  });
  const sayac = document.querySelector('#hizSayac');
  if (sayac) sayac.textContent = `${dogru} / ${hedef.length} kelime doğru yazıldı`;
}

function yorum(r) {
  if (r.acc < 90) return 'Hatalar biraz fazla. Acele etmeyin: önce doğru, sonra hızlı. Parmaklarınızı temel sırada tutmaya çalışın.';
  if (r.wpm < 10) return 'İyi bir başlangıç! Her gün birkaç dakika yazmak hızınızı artırır.';
  if (r.wpm < 20) return 'Güzel! Günlük işler için rahat bir hız.';
  if (r.wpm < 30) return 'Çok iyi! Klavyeyi rahat kullanıyorsunuz.';
  return 'Harika! Hızlı ve doğru yazıyorsunuz.';
}

const fmtSure = (t) => (t >= 60 ? `${Math.floor(t / 60)} dk ${t % 60} sn` : `${t} sn`);

export const hiz = {
  id: 'hiz', icon: '⏱', title: 'Yazma hızı ölçümü', minutes: 10, stage: 'notepad',
  desc: 'Kolay, orta ya da sınav metni seçin; yazdıkça kelimeler ekranda işaretlenir, hızınız ölçülür.',
  steps: [
    {
      title: 'Seviyenizi seçin',
      html: (c) => `<ul class="big-list"><li>Bir sonraki adımda seçtiğiniz seviyeden bir metin göreceksiniz. Not Defteri'ne kelimeleri sırayla yazın. Büyük harf ve noktalama puanı etkilemez.</li>
        <li>Süre, <b>ilk tuşa bastığınızda</b> başlar. Acele etmeyin; hazır olunca başlayın.</li>
        <li>Yazdıkça kelimeler ekranda <b>tek tek</b> işaretlenir: doğru olan yeşil, hatalı olan kırmızı olur.</li>
        <li>Bitince ${K('Enter')} tuşuna basın. Hata yaparsanız düzeltebilirsiniz; hızdan önce <b>doğru yazmak</b> önemlidir.</li></ul>
        <div class="hiz-seviye" role="group" aria-label="Zorluk seviyesi">${SEVIYE.map(([k, n]) => `<button type="button" data-level="${k}" class="${(c.L.level || 'orta') === k ? 'on' : ''}">${n}</button>`).join('')}</div>
        <p class="mut" id="hizSeviyeAcik">${SEVIYE.find(([k]) => k === (c.L.level || 'orta'))[2]}</p>
        <p class="mut">Sonuçlarınız saklanır. Bu ölçümü her hafta yaparak ilerlemenizi görebilirsiniz.</p>`,
      setup: (c) => {
        c.L.level ||= 'orta';
        document.querySelectorAll('#stepBody [data-level]').forEach((b) => b.addEventListener('click', () => {
          c.L.level = b.dataset.level;
          document.querySelectorAll('#stepBody [data-level]').forEach((x) => x.classList.toggle('on', x === b));
          const acik = document.querySelector('#hizSeviyeAcik');
          if (acik) acik.textContent = SEVIYE.find(([k]) => k === c.L.level)[2];
        }));
      },
    },
    {
      title: 'Yazın',
      html: (c) => `<p>Not Defteri'ne tıklayın ve bu metni yazın (${seviyeAd(c.L.level || 'orta')} seviye). Bitince ${K('Enter')}:</p>
        <div class="target hiz-hedef" id="hizHedef">${words(metin(c)).map((w) => `<span>${esc(w)}</span>`).join(' ')}</div>
        <p class="hiz-sayac mut" id="hizSayac"></p>`,
      hint: 'Kelimeleri boşlukla ayırın. Noktalama işaretlerini atlayabilirsiniz.',
      setup: (c) => { c.np.setText(''); c.np.focus(); isaretle(c); },
      on: (ev, c) => {
        if (ev.type !== 'input') return false;
        if (ev.inputType === 'insertFromPaste') {
          c.np.setText('');
          c.s.t = 0;
          isaretle(c);
          c.warn('Yapıştırmak olmaz: ölçüm için metni klavyeden yazmalısınız. Baştan başlayın.');
          return false;
        }
        if (!c.s.t && c.np.value.trim()) c.s.t = performance.now();
        isaretle(c);
        const hedef = words(metin(c)), yazilan = words(c.np.value);
        const bitti = ev.inputType === 'insertLineBreak' ? yazilan.length >= hedef.length * 0.7 : false;
        if (!bitti) return false;
        const sn = Math.max(1, Math.round((performance.now() - c.s.t) / 1000));
        const dogru = matched(hedef, yazilan);
        const r = { wpm: Math.round(dogru / (sn / 60)), acc: Math.round((dogru / hedef.length) * 100), err: Math.max(hedef.length, yazilan.length) - dogru, sn, level: c.L.level || 'orta' };
        c.log(r);
        c.L.r = r;
        return true;
      },
      done: (c) => `<br>Dakikada <b>${c.L.r.wpm} kelime</b> · ${c.L.r.err} hatalı kelime · süre ${fmtSure(c.L.r.sn)} · ${seviyeAd(c.L.r.level)} seviye.<br>${yorum(c.L.r)}`,
    },
    {
      final: true, title: 'Sonuçlarınız',
      html: (c) => {
        const L = c.logs;
        if (!L.length) return '<p>Henüz ölçüm yok.</p>';
        const ilk = L[0], son = L.at(-1), fark = son.wpm - ilk.wpm;
        const satir = (r) => `<tr><th>${new Date(r.at).toLocaleDateString('tr-TR')}</th><td>${r.level ? `${seviyeAd(r.level)} · ` : ''}${r.wpm} kelime/dk · %${r.acc} doğru · ${fmtSure(r.sn)}</td></tr>`;
        return `<div class="score"><b>${son.wpm}</b><span>kelime / dakika</span></div>
          ${L.length > 1 ? `<p>İlk ölçümünüzden bu yana: <b>${fark >= 0 ? '+' : ''}${fark} kelime/dk</b>${fark > 0 ? ' 🎉' : ''}</p>` : '<p>Bu ilk ölçümünüz. Gelecek hafta tekrar yapıp karşılaştırın.</p>'}
          <table class="sum rep">${L.slice(-8).reverse().map(satir).join('')}</table>
          <p class="mut">Bilgisayara yeni başlayanlar için dakikada 10–20 kelime iyi bir hızdır. Zor seviye, zabıt kâtipliği sınavına hazırlık içindir.</p>`;
      },
    },
  ],
};