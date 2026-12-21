// 9., 13. ve 14. haftalardaki ek uygulamalar: gelişmiş arama, posta kuralları ve ürün iade.
import { lab, task, select as pick, field as fill } from './atolye.js';

const normOp = (s) => s.replace(/sıte:/g, 'site:').replace(/fıletype:/g, 'filetype:');
const search = (name, domain, term) => task(name,
  'Aramayı tek siteyle sınırlamak için <b>site:</b> ile alan adını bitişik yazın. Tam ifadeyi tırnak içine alın. PDF için sonuna <b>filetype:pdf</b> ekleyin.',
  `<b>${domain}</b> içinde “${term}” ifadesini aynen içeren PDF belgelerini bulun.`, [
    fill('Arama kutusu', (v) => {
      const n = normOp(v.replace(/[“”]/g, '"'));
      return n.split('"' + term + '"').length === 2
        && n.replace('"' + term + '"', '').trim().split(/\s+/).sort().join(' ') === 'filetype:pdf site:' + domain;
    }, 'Alan adını, düz çift tırnakları ve dosya türünü kontrol edin. Operatör ile değeri arasına boşluk koymayın.'),
  ], `site:${domain} "${term}" filetype:pdf`, 'site: alan adını, filetype: dosya türünü sınırlar.');

export const advancedSearch = lab('arama-operatorleri', '🔎', 'Aramayı daraltın: ifade, site ve dosya türü',
  'Uzun sonuç listeleri yerine hedefli iki arama sorgusu yazın.', [
    search('Kurs programı', 'meb.gov.tr', 'bilgisayar işletmenliği'),
    search('Sınav takvimi', 'osym.gov.tr', 'sınav takvimi'),
  ]);

export const rules = lab('posta-kurallari', '✉', 'Gelen kutusuna otomatik filtre kurun', 'Düzenli gelen iletileri etiketleyin ve yanlış eşleşmeleri ayıklayın.', [
  task('Gönderene göre etiket', 'Bir filtre, yeni ileti kurala uyduğunda seçilen işlemi uygular. Gönderen koşulunu seçin. Eğitmenin adresine Kurs etiketi ekleyen filtreyi kaydedin. Örnek postaları getirip hangisinin etiketlendiğini kontrol edin.',
    'Eğitmen · ders@ornek.test<br>Danışma · bilgi@ornek.test', [
      pick('Koşul', 'Konu|Gönderen|Alıcı', 'Gönderen', 'Kimden geldiğini denetleyin.'),
      fill('Eşleşen adres', 'ders@ornek.test', 'Eğitmenin tam adresini girin.'),
      pick('İşlem', 'Arşivle|Kurs etiketi ekle|Sil', 'Kurs etiketi ekle', 'İletiyi gelen kutusunda tutun.'),
    ], 'Gönderen alanına ders@ornek.test yazın.', 'Etiket, iletiyi silmeden gruplar.', (extra, controls, form) => {
      const submit = form.querySelector('[type=submit]');
      submit.textContent = 'Filtreyi kaydet';
      const [condition, address, action] = controls;
      let rule;
      return () => {
        if (!rule) {
          rule = { from: address.value.trim().toLowerCase(), label: action.value.split(' ')[0] };
          for (const input of controls) input.disabled = true;
          extra.innerHTML = '<p role="status">✓ Filtre kaydedildi. Şimdi iki örnek posta alın.</p>';
          submit.textContent = 'Örnek postaları getir';
          return { next: 'Filtre hazır. Örnek postaları getir düğmesine basın.' };
        }
        if (!extra.querySelector('select')) {
          const messages = ['ders@ornek.test','bilgi@ornek.test'];
          extra.innerHTML = '<div class="at-not"><b>Gelen kutusu</b>' + messages.map(from =>
            '<p>' + from + ' · Yeni program ' + (from === rule.from ? '<b>[' + rule.label + ']</b>' : '') + '</p>').join('') +
            '</div><label>Hangi ileti Kurs etiketi aldı?<select><option value="">Seçin…</option><option>bilgi@ornek.test</option><option>ders@ornek.test</option></select></label>';
          submit.textContent = 'Sonucu doğrula';
          return { next: 'İki iletiye bakın. Etiketin hangi gönderene eklendiğini seçin.' };
        }
        if (extra.querySelector('select').value !== rule.from) return 'Kurs etiketi olan satırdaki adresi seçin.';
      };
    }),
  task('İki koşulu birlikte sınayın', 'Kuralı denemek için doğru satır numarasını girin. Gönderen mağaza olmalı ve konu “Fatura” içermeli.',
    '1 · Mağaza / İndirim<br>2 · Mağaza / Fatura 45<br>3 · Kurs / Fatura 19', [
      fill('Eşleşen satır', '2', 'İki koşulun da aynı satırda sağlanması gerekiyor.'),
    ], 'Önce mağazadan gelenleri bulun, sonra konuyu okuyun.', 'Filtreyi eski iletilere uygulamadan önce önizleyin.'),
]);

export const returns = lab('urun-iade', '🛒', 'Yanlış ürünü iade edin', 'Siparişi bulun, iade nedenini seçin ve geri ödemeyi takip edin.', [
  task('İade kaydı açın', 'Mavi çanta yerine kırmızı çanta geldi. Örnek mağazada yalnızca bu ürünü iade edin.',
    'Sipariş 81 · Mavi çanta · 420 TL<br>Sipariş 82 · Kalem · 30 TL', [
      fill('Sipariş numarası', '81', 'Çantanın siparişine bakın.'),
      pick('Neden', 'Vazgeçtim|Yanlış ürün geldi|Ürün kırık', 'Yanlış ürün geldi', 'Renk siparişle uyuşmuyor.'),
    ], 'Siparişlerim bölümünde ürün adıyla numarayı eşleştirin.', 'Ürünü, siparişi ve nedeni birlikte kontrol edin.'),
  task('Kargo kodunu ayırın', 'Şubeye verilecek kodu girin. Kartınıza yansıyan tutarla beklenen iadeyi karşılaştırın.',
    'Sipariş 81 · İade gönderi kodu K2456<br>Beklenen 420 TL · Hesaba geçen 320 TL', [
      fill('Gönderi kodu', 'K2456', 'Sipariş numarası ile kargo kodu farklıdır.'),
      fill('Eksik tutar (TL)', '100', 'Beklenenden hesaba geçeni çıkarın.'),
      pick('Sonraki işlem', 'Kaydı kapat|Mağazanın destek bölümüne başvur', 'Mağazanın destek bölümüne başvur', 'Fark için sipariş sayfasından destek alın.'),
    ], '420 − 320 işlemini yapın.', 'Kargo makbuzunu ve iade kaydını tutar eşleşene kadar saklayın.'),
]);
