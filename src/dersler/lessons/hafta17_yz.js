// 17. hafta: Yapay zekâyı iş ve günlük hayatta etkin kullanma — e-posta taslağı denetimi ve Excel formülü sınama.
import { desktopReady, maxed, norm } from './common.js';
import { rehberSoru } from './kalip.js';
import { YZ_HOST } from '../apps/siteler-yz.js';
import { test } from './testler.js';

const br = (c, url) => { const w = maxed(c, 'browser'); if (url) w.api.go(url, 'link'); return w; };
const TR_MAP = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' };
const fold = (s) => norm(s).replace(/[çğıöşü]/g, (c) => TR_MAP[c]);
const cell = (c, key) => c.d.find('sheet')?.api?.cell(key) || {};

export const yzIsYazisma = {
  id: 'yz-is-yazisma',
  icon: '✉',
  title: 'Yapay zekâyla iş e-postası hazırlamak ve denetlemek',
  minutes: 25,
  stage: 'desktop',
  restartOnResume: true,
  desc: 'Yapay zekâdan resmî e-posta taslağı almak, uydurma ayrıntıları ayıklamak, Word’de düzenleyip göndermek.',
  summary: [
    ['Taslak olarak kullanın', 'Yapay zekânın yazdığı e-postayı hiç okumadan kopyalayıp göndermeyin'],
    ['Uydurma ayrıntılar', 'Model bazen sizin söylemediğiniz indirim, tarih veya ödeme sözü ekleyebilir'],
    ['Köşeli parantezler', '[Adınız Soyadınız], [Tarih] gibi boşlukları göndermeden önce mutlaka doldurun'],
    ['Özel bilgi kuralı', 'Müşteri T.C.’si, IBAN’ı veya şirket şifrelerini yapay zekâya yazmayın'],
  ],
  steps: [
    {
      title: 'İş yazışmalarında yapay zekâ',
      html: `<p>Resmî bir e-posta, şikâyet metni ya da tedarikçi yazısı yazarken cümle kurmakta zorlandığınızda yapay zekâdan <b>taslak</b> isteyebilirsiniz.</p>
        <p>Ama kritik bir kural var: yapay zekâ taslağı <b>doğrudan gönderilmez</b>. Önce okuyup uydurduğu ya da yanlış yazdığı yerleri temizler, kendi adınızı ekleyip öyle gönderirsiniz.</p>`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); br(c, YZ_HOST); },
    },
    {
      title: 'Tedarikçi için e-posta taslağı isteyin',
      html: '<p>Dijital Yardımcı’da <b>✉ İş e-postası taslağı</b> düğmesine tıklayın ve <b>➤ Gönder</b>’e basın.</p>',
      hint: 'Sohbet kutusunun üstündeki “✉ İş e-postası taslağı” düğmesine tıklayıp Gönder’e basın.',
      on: (ev) => ev.type === 'ai-ask' && ev.intent === 'eposta',
      done: 'Taslak geldi. Şimdi dikkatlice okuyun: sizin istemediğiniz bir cümle eklemiş mi?',
    },
    {
      title: 'Taslağı kontrol edin',
      html: '<p>Gelen cevabın altındaki <b>🔎 Doğru mu? Kontrol et</b> düğmesine tıklayın ve taslaktaki “Not: Ödeme peşin yapılmıştır ve %25 indirim uygulanacaktır” satırına dikkat edin.</p>',
      hint: 'E-posta taslağı cevabının hemen altındaki “Doğru mu? Kontrol et” düğmesine basın.',
      on: (ev) => ev.type === 'ai-verify' && ev.intent === 'eposta',
      done: 'Uyarı çıktı! Yapay zekâ sizin söylemediğiniz bir indirim ve peşin ödeme sözü uydurmuş. Okumadan gönderseydiniz iş yerinde büyük sorun çıkardı.',
    },
    rehberSoru({
      title: 'Bu taslakta ne düzeltilmeli?',
      html: '<p>Yapay zekânın yazdığı e-posta taslağını göndermeden önce hangisini yapmanız gerekir?</p>',
      opts: [
        'Uydurulan peşin ödeme / %25 indirim satırını silip [Adınız Soyadınız] yerine kendi adımı yazmak',
        'Hiç değiştirmeden kopyalayıp göndermek',
        'Taslağa banka kartı numaramı da eklemek',
      ],
      ok: 0,
      wrong: 'Söylemediğiniz bir ödeme veya indirim sözü şirketi zor durumda bırakır.',
      why: 'Doğru: yapay zekâ sadece taslak verir; son kontrol ve sorumluluk her zaman sizdedir.',
    }),
    {
      title: 'Taslağı Word’de temizleyin',
      html: '<p>Word’de açılan taslaktan <b>uydurulan “Not: Ödeme peşin…” satırını silin</b> ve en alttaki <b>[Adınız Soyadınız]</b> yerine <b>Ahmet Yılmaz</b> yazın.</p>',
      hint: '“Not: Ödeme peşin…” satırının tamamını silin; [Adınız Soyadınız] yerine Ahmet Yılmaz yazın.',
      setup: (c) => {
        const w = c.d.find('word');
        if (w) c.d.destroy(w);
        maxed(c, 'word', {
          html: '<p>Sayın Yetkili,</p><p>Verdiğimiz siparişin Cuma günü saat 14.00\'te adresimize teslim edilmesini rica ederiz.</p><p>Not: Ödeme peşin yapılmıştır ve %25 indirim uygulanacaktır.</p><p>İyi çalışmalar dilerim,</p><p>[Adınız Soyadınız]</p>',
        });
      },
      on: (ev, c) => {
        if (ev.type !== 'doc-input') return false;
        const txt = fold(c.d.find('word')?.api?.info().text || '');
        return txt.includes('cuma') && txt.includes('14.00') && txt.includes('ahmet yilmaz') && !txt.includes('indirim') && !txt.includes('pesin') && !txt.includes('adiniz');
      },
      done: 'Tertemiz! Uydurma cümle gitti, köşeli parantez doldu.',
    },
    {
      title: 'Temiz e-postayı gönderin',
      html: '<p><b>E-posta</b> uygulamasında yeni posta açın. Alıcı <b>tedarik@ornek.com</b>, konu <b>Sipariş teslimatı</b> olsun. Mesajda <b>Cuma 14.00</b> teslimatını rica edip <b>Ahmet Yılmaz</b> adıyla gönderin (indirim veya peşin ödeme yazmayın).</p>',
      hint: 'Yeni posta → Alıcı: tedarik@ornek.com, Konu: Sipariş teslimatı, Mesajda Cuma 14.00 ve Ahmet Yılmaz geçsin.',
      setup: (c) => { maxed(c, 'mail'); },
      on: (ev, c) => {
        if (ev.type !== 'mail-send') return false;
        const body = fold(ev.body);
        if (ev.toList.length !== 1 || fold(ev.toList[0]) !== 'tedarik@ornek.com') { c.warn('Alıcı adresini tedarik@ornek.com yazın.'); return false; }
        if (!fold(ev.subject).includes('teslim')) { c.warn('Konu satırına “Sipariş teslimatı” yazın.'); return false; }
        if (body.includes('indirim') || body.includes('pesin') || body.includes('adiniz')) { c.warn('Uydurma indirim/peşin ödeme cümlesini veya [Adınız] boşluğunu mesajdan çıkarın.'); return false; }
        if (!body.includes('cuma') || !body.includes('14.00') || !body.includes('ahmet')) { c.warn('Mesajda Cuma, 14.00 ve Ahmet Yılmaz bilgilerine yer verin.'); return false; }
        return true;
      },
      done: 'E-posta hatasız ve güvenli şekilde gönderildi.',
    },
    { final: true, title: 'Tebrikler! 🎉', html: '<p>Yapay zekâdan hız kazandınız ama son sözü kendiniz söylediniz.</p>' },
  ],
};

export const yzExcelKontrol = {
  id: 'yz-excel-kontrol',
  icon: '📗',
  title: 'Yapay zekâdan Excel formülü istemek ve sınamak',
  minutes: 25,
  stage: 'desktop',
  restartOnResume: true,
  desc: 'Yapay zekânın verdiği Excel formülünü gerçek tabloda denemek, eksik aralığı yakalayıp düzeltmek.',
  summary: [
    ['Formül yardımı', 'Unuttuğunuz Excel formüllerini yapay zekâya sorabilirsiniz'],
    ['Aralık kontrolü', 'Model bazen tablonun son satırını formüle eklemeyi unutur (B2:B3 yerine B2:B4)'],
    ['Küçük sayı testi', 'Bir hücreyi değiştirip toplamın aynı miktarda değişip değişmediğine bakın'],
    ['Elle yazmayın', 'Sonucu elle yazarsanız tablo güncellendiğinde toplam yanlış kalır'],
  ],
  steps: [
    {
      title: 'Excel formüllerinde yapay zekâ desteği',
      html: `<p>Excel’de hangi formülü kullanacağınızı unuttuğunuzda yapay zekâya sorabilirsiniz. Ama yapay zekâ tablonuzun kaç satır olduğunu bazen yanlış sayar ve <b>eksik bir aralık</b> önerebilir.</p>
        <p>Bu derste Dijital Yardımcı’dan bir gider tablosu formülü isteyecek, sonra <b>gerçek Hesap Tablosu</b>’nda deneyip hatayı yakalayacaksınız.</p>`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); br(c, YZ_HOST); },
    },
    {
      title: 'Excel formülü isteyin',
      html: '<p>Dijital Yardımcı’da <b>📗 Excel formülü iste</b> düğmesine tıklayıp <b>➤ Gönder</b>’e basın.</p>',
      hint: 'Sohbet kutusunun üstündeki “📗 Excel formülü iste” düğmesine basın, ardından Gönder’e tıklayın.',
      on: (ev) => ev.type === 'ai-ask' && ev.intent === 'formul',
      done: 'Yardımcı <b>=TOPLA(B2:B3)</b> önerdi. Ama bizim üç gider satırımız var: B2, B3 ve B4!',
    },
    {
      title: 'Tabloda hatayı görün ve düzeltin',
      html: '<p>Açılan Hesap Tablosu’nda B5 hücresine yapay zekânın önerdiği <code>=TOPLA(B2:B3)</code> yazılmış ve <b>İnternet (450 TL)</b> satırı dışarıda kalmış (sonuç 1.450 yerine 1.000 görünüyor).</p><p><b>B5</b> hücresini <b>=TOPLA(B2:B4)</b> olarak düzeltip Enter’a basın.</p>',
      hint: 'B5 hücresine tıklayın, =TOPLA(B2:B4) yazıp Enter’a basın. Toplam 1450 olmalı.',
      setup: (c) => {
        const w = c.d.find('sheet');
        if (w) c.d.destroy(w);
        maxed(c, 'sheet', {
          data: {
            cells: {
              A1: 'Gider', B1: 'Tutar (TL)',
              A2: 'Elektrik', B2: '650',
              A3: 'Su', B3: '350',
              A4: 'İnternet', B4: '450',
              A5: 'TOPLAM', B5: '=TOPLA(B2:B3)',
            },
            fmt: { A1: { b: true, bg: '#d9f2e6' }, B1: { b: true, bg: '#d9f2e6' }, A5: { b: true }, B5: { b: true } },
            colW: { 0: 15, 1: 14 },
          },
        });
      },
      on: (ev, c) => {
        if (!ev.type.startsWith('xl-')) return false;
        const { raw = '', value } = cell(c, 'B5');
        const f = String(raw).toUpperCase().replace(/[\s$]/g, '');
        return value === 1450 && f.startsWith('=') && (f === '=TOPLA(B2:B4)' || (f.includes('B2') && f.includes('B3') && f.includes('B4')));
      },
      done: 'Süper! Toplam artık 1.450 TL ve üç gideri de kapsıyor.',
    },
    {
      title: 'Formülü değişiklik testiyle sınayın',
      html: '<p>Formülün gerçekten B4’e bağlı olduğunu kanıtlamak için <b>B4</b> (İnternet) değerini <b>500</b> yapın. B5’e dokunmadan toplamın <b>1500</b> olduğunu görün.</p>',
      hint: 'B4 hücresine 500 yazıp Enter’a basın. B5 kendiliğinden 1500 olur.',
      on: (ev, c) => {
        if (!ev.type.startsWith('xl-')) return false;
        return cell(c, 'B4').value === 500 && cell(c, 'B5').value === 1500 && String(cell(c, 'B5').raw).startsWith('=');
      },
      done: '50 TL artış toplamı hemen 1.500 TL’ye çıkardı. İşte gerçek sınama budur!',
    },
    {
      title: 'Tabloyu kaydedin',
      html: '<p>Tabloyu <b>Belgeler</b> klasörüne <b>Aylık giderler</b> adıyla kaydedin.</p>',
      hint: 'Dosya → Farklı Kaydet → Belgeler → Aylık giderler.',
      on: (ev, c) => {
        if (ev.type !== 'xl-save') return false;
        if (ev.folder !== 'docs' || !fold(ev.name).startsWith('aylik giderler')) {
          c.warn('Belgeler klasörüne “Aylık giderler” adıyla kaydedin.');
          return false;
        }
        return true;
      },
      done: 'Tablonuz güvenle kaydedildi.',
    },
    { final: true, title: 'Harika! 🎉', html: '<p>Yapay zekânın önerdiği formülü körü körüne kabul etmeyip gerçek tabloda sınadınız ve düzelttiniz.</p>' },
  ],
};

export const odev17 = {
  id: 'odev17',
  icon: '🏠',
  title: '17. hafta ev uygulaması',
  stage: 'scene',
  minutes: 20,
  desc: 'Gerçek bir yapay zekâ aracına (Gemini veya ChatGPT) kişisel bilgi yazmadan bir iş e-postası taslağı hazırlatın.',
  steps: [
    { title: 'Talimatı hazırlayın', html: '<p>Bir kursa, belediyeye ya da firmaya yazacağınız kısa bir e-posta düşünün. T.C. kimlik, telefon, adres veya kart bilgisi eklemeyin.</p>', scene: (el) => { el.className = 'sc sc-info'; el.innerHTML = '<div class="sc-big">🤖</div><p>Ne istediğinizi, kime yazdığınızı ve kısa/nazik olmasını açıkça belirtin.</p>'; } },
    { title: 'Denetleyin', html: '<p>Gelen taslağı kelime kelime okuyun. Köşeli parantezleri ve uydurulmuş ayrıntıları düzeltin.</p>', scene: (el) => { el.className = 'sc sc-info'; el.innerHTML = '<div class="sc-big">🔎</div><p>Önemli tarih, ücret ve resmî kuralları her zaman asıl kaynaktan doğrulayın.</p>'; } },
    { final: true, title: 'Elinize sağlık!', html: '<p>Yapay zekâyı güvenli ve bilinçli kullanıyorsunuz.</p>', scene: (el) => { el.className = 'sc sc-info'; el.innerHTML = '<div class="sc-big">🎉</div><p>Çalışmanızı eğitmeninize gösterebilirsiniz.</p>'; } },
  ],
  summary: [['Ev uygulaması', 'Kişisel bilgi vermeden bir e-posta taslağı hazırlatıp kendiniz düzenleyin']],
};

export const test17 = test({
  id: 'test17',
  no: 17,
  title: '17. hafta testi',
  desc: 'Yapay zekâyı iş ve günlük hayatta güvenli, doğrulayarak kullanma üzerine kısa tekrar.',
  qs: [
    { t: 'Gizlilik', q: 'Yapay zekâ sohbetine hangisi kesinlikle yazılmamalıdır?', opts: ['T.C. kimlik numarası, kart bilgisi ve şifreler', '4 kişilik yemek tarifi isteği', 'Kısa bir duyuru metni özeti'], ok: 0, why: 'Özel ve finansal bilgiler hiçbir yapay zekâ sohbetine yazılmaz.' },
    { t: 'Denetim', q: 'Yapay zekânın hazırladığı bir iş e-postasını göndermeden önce ne yapmalısınız?', opts: ['Baştan sona okuyup uydurma bilgileri silmek ve [Adınız] gibi boşlukları doldurmak', 'Hiç okumadan hemen göndermek', 'Aynı mesajı iki kez yapıştırmak'], ok: 0, why: 'Yapay zekâ bazen kaynakta olmayan tarih, fiyat veya sözler ekleyebilir.' },
    { t: 'Excel', q: 'Yapay zekânın önerdiği Excel formülünün doğru çalıştığından nasıl emin olursunuz?', opts: ['Tablodaki bir sayıyı değiştirip toplamın beklenen miktarda değişip değişmediğini deneyerek', 'Hücre rengini değiştirerek', 'Dosya adını uzatarak'], ok: 0, why: 'Küçük bir değişiklik testi, formülün tüm satırları kapsayıp kapsamadığını gösterir.' },
    { t: 'Doğrulama', q: 'Yapay zekâ size bir kurumun çalışma saatini ve telefonunu verdi. Ne yaparsınız?', opts: ['Kurumun resmî internet sitesinden veya e-Devlet’ten doğrularım', 'Kesin doğrudur deyip yola çıkarım', 'Aynı sohbete tekrar sorarım'], ok: 0, why: 'Yapay zekâ bilmediği güncel bilgileri emin bir dille uydurabilir.' },
    { t: 'Talimat', q: 'Hangi soru yapay zekâdan daha işe yarar bir sonuç verir?', opts: ['Tedarikçiye siparişin cuma 14.00’te teslimini rica eden, 4 cümlelik nazik bir e-posta yaz', 'E-posta yaz', 'Bir şey hazırla'], ok: 0, why: 'Alıcı, amaç ve uzunluk belirtildiğinde çok daha isabetli taslak çıkar.' },
    { t: 'Eksik bilgi', q: 'Bir duyuruda ücret bilgisi yazmıyorsa yapay zekânın ne yazmasını istemelisiniz?', opts: ['“Belirtilmedi” yazmasını', 'Ücretsiz olduğunu tahmin etmesini', 'Geçen yılki fiyatı uydurmasını'], ok: 0, why: 'Bilginin yazmaması ücretsiz olduğu anlamına gelmez.' },
  ],
});
