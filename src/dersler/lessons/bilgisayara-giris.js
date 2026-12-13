import { info } from './kalip.js';

// İlk ders: orta yaşlı yetişkinler için kısa metinli, gerçek hayat odaklı, dokunulabilir örnekler.
export const bilgisayaraGiris = {
  id: 'bilgisayara-giris', icon: '💻', title: 'Bilgisayar ne işimize yarar?', minutes: 6, stage: 'scene', progressVersion: 2,
  desc: 'Devlet işleri, dilekçe, fatura ve arşiv: bilgisayarın günlük hayatta sağladığı kolaylıkları deneyin.',
  summary: [
    ['Devlet ve banka işleri', 'Sıra beklemeden e-Devlet belgesi alma, fatura ödeme'],
    ['Dilekçe ve bütçe', 'Resmî dilekçe yazma, aylık harcama tablosu tutma'],
    ['Bilgi ve iletişim', 'Hastane randevusu, yol tarifi, e-posta ve görüntülü görüşme'],
    ['Güvenli arşiv', 'Fotoğraf, makbuz ve belgeleri klasörlerde saklama'],
    ['Telefondan farkı', 'Büyük ekran, iki işi yan yana görme ve hızlı klavye'],
  ],
  steps: [
    {
      title: 'Bilgisayarla neler yapılır?',
      html: '<p>Dört işe tek tek tıklayın: bilgisayar günlük hayatta hangi yükü alır?</p>',
      scene: (el, c) => {
        el.className = 'sc sc-giris';
        el.innerHTML = `<div class="g-cards">
          <button type="button" class="g-card"><b>🏛 Devlet ve Banka</b><span>Sıra beklemeden işlem</span><small class="g-ex" hidden>İnternet <b>Tarayıcısı</b> ile e-Devlet’ten ikametgâh veya SGK belgesi indirin, elektrik-su faturanızı evden ödeyin.</small></button>
          <button type="button" class="g-card"><b>📄 Dilekçe ve Bütçe</b><span>Düzenli yazı ve hesap</span><small class="g-ex" hidden><b>Kelime İşlemci (Word)</b> ile kuruma dilekçe yazın, <b>Hesap Tablosu (Excel)</b> ile aylık giderlerinizi otomatik toplayın.</small></button>
          <button type="button" class="g-card"><b>🌐 Bilgi ve İletişim</b><span>Randevu, yol, haberleşme</span><small class="g-ex" hidden>Tarayıcıdan hastane randevusu alın, otobüs güzergâhına bakın, e-posta gönderin ve yakınlarınızla görüşün.</small></button>
          <button type="button" class="g-card"><b>🗂 Arşiv ve Fotoğraf</b><span>Kaybolmayan düzen</span><small class="g-ex" hidden><b>Dosya Gezgini</b> ile aile fotoğraflarını, garanti belgelerini ve makbuzları klasörlerde yıllarca saklayın.</small></button>
        </div><p class="g-sayac">0 / 4 işe bakıldı</p>`;
        const seen = new Set();
        el.querySelectorAll('.g-card').forEach((b, i) => b.addEventListener('click', () => {
          const ex = b.querySelector('.g-ex');
          ex.hidden = !ex.hidden;
          b.classList.toggle('seen', !ex.hidden);
          seen.add(i);
          el.querySelector('.g-sayac').textContent = `${seen.size} / 4 işe bakıldı`;
          if (seen.size >= 4) c.emit('giris-cards');
        }));
      },
      on: (ev) => ev.type === 'giris-cards',
      done: 'Bu dört alan, kurs boyunca adım adım öğreneceğiniz temel becerilerdir.',
    },
    {
      title: 'Telefon varken neden bilgisayar?',
      html: '<p>İki düğmeye de basın: aynı işin telefondan farkını ve dosya saklamanın kolaylığını görün.</p>',
      scene: (el, c) => {
        el.className = 'sc sc-giris';
        el.innerHTML = `<div class="g-cards">
          <div class="g-demo"><b>📱 Telefon vs 💻 Bilgisayar</b>
            <div class="g-paper">Küçük ekranda belge okuyup aynı anda dilekçe yazmak zordur.</div>
            <div class="g-copy" hidden>💻 Büyük ekranda sol tarafta e-Devlet belgesi, sağ tarafta dilekçe açık; klavyeyle hızlı yazılır.</div>
            <button type="button" class="g-btn" data-b="screen">Farkı gör</button></div>
          <div class="g-demo"><b>💾 Tek dosya, kalıcı düzen</b>
            <div class="g-paper g-file">aidat-tablosu.xlsx<br>Toplam: <b class="g-saat">1.200 ₺</b></div>
            <div class="g-copy" hidden>✔ Bir tutar değiştiğinde yalnızca o hücreyi güncellersiniz; yeni toplam kendiliğinden çıkar.</div>
            <button type="button" class="g-btn" data-b="file">Tutarı güncelle</button></div>
        </div>`;
        const done = { screen: false, file: false };
        el.querySelectorAll('.g-btn').forEach((b) => b.addEventListener('click', () => {
          const k = b.dataset.b, d = b.closest('.g-demo');
          d.querySelector('.g-copy').hidden = false;
          if (k === 'file') d.querySelector('.g-saat').textContent = '1.450 ₺ (güncellendi)';
          b.disabled = true;
          done[k] = true;
          if (done.screen && done.file) c.emit('giris-demo');
        }));
      },
      on: (ev) => ev.type === 'giris-demo',
      done: 'Bilgisayar büyük ekran, klavye rahatlığı ve kalıcı dosya düzeni sağlar.',
    },
    {
      title: 'Hangi iş için hangisi?',
      html: '<p>Her durum için doğru aracı seçin; yanlış seçerseniz ipucu görürsünüz.</p>',
      scene: (el, c) => {
        el.className = 'sc sc-giris';
        const rows = [
          { q: '1. İkametgâh belgesi almak istiyorsunuz', opts: ['Tarayıcı (e-Devlet)', 'Hesap Tablosu', 'Paint'], ok: 0, hint: 'e-Devlet bir internet sitesidir; siteleri açmak için <b>Tarayıcı</b> kullanılır.' },
          { q: '2. Belediyeye dilekçe yazacaksınız', opts: ['Hesap Makinesi', 'Kelime İşlemci (Word)', 'Tarayıcı'], ok: 1, hint: 'Dilekçe ve uzun yazılar için <b>Kelime İşlemci (Word)</b> kullanılır.' },
          { q: '3. Aylık fatura toplamını hesaplayacaksınız', opts: ['Resim Çizme', 'Dosya Gezgini', 'Hesap Tablosu (Excel)'], ok: 2, hint: 'Tablo ve otomatik toplam için <b>Hesap Tablosu (Excel)</b> kullanılır.' },
        ];
        const solved = new Set();
        el.innerHTML = `<div class="g-match">${rows.map((r, ri) => `
          <div class="g-mrow" data-r="${ri}">
            <b>${r.q}</b>
            <div class="g-mopts">${r.opts.map((o, oi) => `<button type="button" class="g-opt" data-o="${oi}">${o}</button>`).join('')}</div>
          </div>`).join('')}</div><p class="g-sayac">0 / 3 durum eşleştirildi</p>`;
        el.querySelectorAll('.g-opt').forEach((btn) => btn.addEventListener('click', () => {
          const rowEl = btn.closest('.g-mrow');
          const ri = Number(rowEl.dataset.r);
          const oi = Number(btn.dataset.o);
          if (oi === rows[ri].ok) {
            rowEl.querySelectorAll('.g-opt').forEach((x) => { x.disabled = true; x.classList.remove('bad'); });
            btn.classList.add('ok');
            solved.add(ri);
            el.querySelector('.g-sayac').textContent = `${solved.size} / 3 durum eşleştirildi`;
            if (solved.size === rows.length) c.emit('giris-match');
          } else {
            btn.classList.add('bad');
            c.warn(rows[ri].hint);
          }
        }));
      },
      on: (ev) => ev.type === 'giris-match',
      done: 'Harika: hangi işte hangi programı açacağınızı biliyorsunuz.',
    },
    {
      final: true,
      title: 'Giriş dersini tamamladınız',
      html: '<p>Artık bilgisayarın günlük hayatta ne işe yaradığını biliyorsunuz. Sıradaki derslerde fare, klavye ve bu programları tek tek uygulayacağız.</p>',
      scene: info(`<p>Merak ederseniz bilgisayarın yıllar içindeki değişimini 3B zaman çizgisinde gezebilirsiniz.</p>
        <a class="btn" href="bilgisayar.html" target="_blank" rel="noopener">3B zaman çizgisini aç (yeni sekme)</a>`),
    },
  ],
};
