import { info } from './kalip.js';

function officeGorevi({ id, uygulama, icon, title, minutes, gorevler, ciktiKontrolu }) {
  return {
    id, icon, title, minutes, stage: 'scene',
    desc: `Kendi bilgisayarınızda veya sınıftaki gerçek bilgisayarda ${uygulama} ile tamamlayacağınız bağımsız görev.`,
    steps: [
      {
        title: 'Göreve hazırlanın',
        html: `<p>Bu görevi gerçek bir bilgisayarda <b>${uygulama}</b> ile yapın. Belgeler klasörünüzde <b>Kurs Çalışmalarım</b> adlı klasörü hazırlayın. Bu klasör varsa onu kullanın.</p>
          <p>Her işi bitirince <b>Yaptım ✔</b> düğmesine basın. Düğme sizin bildiriminizi kaydeder. Eğitmen dosyaları ve çalışmanızı bilgisayarınızda kontrol eder.</p>`,
        scene: info(`<div class="sc-big">${icon}</div><p>${uygulama} · Gerçek bilgisayarda uygulama</p>`),
      },
      ...gorevler.map(([baslik, html], i) => ({
        title: baslik,
        html,
        manual: 'Yaptım ✔',
        scene: info(`<div class="sc-big">${icon}</div><p>Görev ${i + 1} / ${gorevler.length}</p>`),
      })),
      {
        final: true,
        title: 'Eğitmen kontrolü',
        html: '<p>Çalışmanızı eğitmene gösterin. Takıldıysanız nerede takıldığınızı ve çözmek için ne denediğinizi anlatın. Eğitmen aşağıdaki listeyi yazdırıp not alabilir.</p>',
        scene: info('<div class="sc-big">📋</div>'),
      },
    ],
    summary: [
      ['☐ Çıktı ve dosyalar', ciktiKontrolu],
      ['☐ Bağımsızlık', 'Kursiyer çalışmayı açıyor, gerekli düzenlemeyi yapıyor ve kayıt yerini gösteriyor. Aldığı yardımı not edin.'],
      ['☐ Hata sonrası toparlanma', 'Bir hata yaşadıysa nasıl fark edip düzelttiğini anlatsın. Hata yaşamadıysa dosya yanlış klasöre kaydedildiğinde nasıl bulacağını göstersin.'],
    ],
  };
}

export const wordPratik = officeGorevi({
  id: 'word-gercek-gorev',
  uygulama: 'Word', icon: '📝', title: 'Word ile duyuru hazırlayın', minutes: 15,
  gorevler: [
    ['Duyuruyu hazırlayın', `<p>Örnek Mahalle Atölyesi için bir sayfalık duyuru yazın. Başlık <b>Kitap Değişim Günü</b> olsun. Başlığı kalın yapın.</p>
      <p>Duyuruda üç bilgi bulunsun. Buluşma <b>cumartesi saat 14.00’te</b>, <b>Örnek Mahalle Atölyesi’nde</b>. Gelenler <b>değiştirmek için bir kitap</b> getirsin.</p>`],
    ['İki dosyayı kaydedin', '<p>Duyuruyu Kurs Çalışmalarım klasörüne <b>Kitap Duyurusu.docx</b> ve <b>Kitap Duyurusu.pdf</b> olarak kaydedin.</p>'],
    ['Dosyaları yeniden açın', '<p>İki dosyayı da kapatın ve klasörden yeniden açın. Başlığın ve üç bilginin her iki dosyada da yer aldığını, PDF’nin tek sayfa olduğunu kontrol edin.</p>'],
  ],
  ciktiKontrolu: 'Kitap Duyurusu.docx ve Kitap Duyurusu.pdf açılıyor. Kalın başlık, zaman, yer ve getirilecek kitap bilgisi var. PDF tek sayfa.',
});

export const excelPratik = officeGorevi({
  id: 'excel-gercek-gorev',
  uygulama: 'Excel', icon: '📊', title: 'Excel ile harcamaları takip edin', minutes: 20,
  gorevler: [
    ['Harcamaları yazın', `<p>Aşağıdaki örnek harcamaları bir çalışma sayfasına yazın. Tutarları sayı olarak girin.</p>
      <table><thead><tr><th scope="col">Harcama</th><th scope="col">Tür</th><th scope="col">Tutar (TL)</th></tr></thead>
      <tbody><tr><td>Sebze</td><td>Market</td><td>120</td></tr>
      <tr><td>Otobüs kartı</td><td>Ulaşım</td><td>80</td></tr>
      <tr><td>Kalem</td><td>Kırtasiye</td><td>50</td></tr></tbody></table>`],
    ['Satır ekleyin ve toplamı hesaplayın', '<p>Listeye <b>Meyve</b> harcamasını ekleyin. Türü <b>Market</b>, tutarı <b>100 TL</b> olsun. Harcama listesinin altına <b>Genel toplam</b> yazın. Yanındaki hücreye dört tutarı toplayan bir formül yazın. Sonuç <b>350 TL</b> olmalıdır.</p>'],
    ['Market harcamalarını bulun', '<p>Harcama listesini türüne göre süzün. Genel toplam satırı listenin dışında kalsın. Yalnızca <b>Market</b> satırları görünmeli. Dosyayı Kurs Çalışmalarım klasörüne <b>Örnek Harcamalar.xlsx</b> adıyla kaydedin. Dosyayı kapatıp klasörden yeniden açın ve market süzgecini kontrol edin.</p>'],
  ],
  ciktiKontrolu: 'Örnek Harcamalar.xlsx açılıyor. Dört tutarın formülle hesaplanan toplamı 350 TL. Market filtresinde Sebze ve Meyve görünüyor.',
});

export const sunuPratik = officeGorevi({
  id: 'powerpoint-gercek-gorev',
  uygulama: 'PowerPoint', icon: '📽️', title: 'PowerPoint ile üç slayt sunun', minutes: 20,
  gorevler: [
    ['Üç slayt hazırlayın', `<p>Örnek Mahalle Atölyesi’nde yapılacak <b>Kitap Değişim Günü</b> için üç slayt hazırlayın.</p>
      <ol><li>Etkinliğin adı.</li><li>Buluşma zamanı ve yeri (cumartesi, saat 14.00, Örnek Mahalle Atölyesi).</li><li>Katılımcıların yapacağı iş (bir kitap getirip başka bir kitapla değiştirmek).</li></ol>`],
    ['Sunuyu gösterin', '<p>Sunuyu slayt gösterisi olarak baştan sona açın. Her slayt için bir cümle söyleyin. Sonra gösteriyi kapatın.</p>'],
    ['İki dosyayı kaydedin ve açın', '<p>Sunuyu Kurs Çalışmalarım klasörüne <b>Kitap Değişim Günü.pptx</b> ve <b>Kitap Değişim Günü.pdf</b> olarak kaydedin. Her iki dosyayı kapatıp klasörden yeniden açın. Sunuda üç slayt, PDF’de üç sayfa olduğunu ve yazıların okunabildiğini kontrol edin.</p>'],
  ],
  ciktiKontrolu: 'Kitap Değişim Günü.pptx ve PDF açılıyor. Üç slayt ve üç PDF sayfası okunuyor. Kursiyer üç slaydı sırayla gösterip anlatabiliyor.',
});
