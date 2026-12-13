import { info } from './kalip.js';
import { KUTUPHANE, MUZE, SAATLER, tarayiciSahnesi } from './tarayicilar-sahne.js';

function gorev(title, html, baslangic, kontrol, done, ayarlar = {}) {
  return {
    title, html: '<p>' + html + '</p>', done,
    scene(el, ctx) {
      tarayiciSahnesi(el, ctx, { baslangic, markalariGoster: true, yenidenKur: true, ...ayarlar });
    },
    on(ev, ctx) {
      if (ev.type === 'tb-reset') { ctx.s.arandi = false; ctx.s.ileri = false; ctx.s.adresAcildi = false; ctx.note('Görev yeniden başladı.'); return false; }
      if (ev.type === 'tb-bos-adres') { ctx.warn('Kutuda ne aramak istediğini yaz, sonra Enter’a bas.'); return false; }
      if (ev.sayfa?.hata) { ctx.warn('Adres açılmadı. Harfleri ve noktayı kontrol edip yeniden dene.'); return false; }
      return kontrol(ev, ctx);
    },
  };
}

const gitti = (ev, adres, kaynak) => ev.type === 'tb-git' && ev.sayfa.adres === adres && ev.kaynak === kaynak;

export const tarayicilarBilgi = {
  id: 'tarayicilar', icon: '🧭', title: 'Tarayıcı atölyesi: şehir gezisini planla',
  minutes: 25, stage: 'scene', progressVersion: 6,
  desc: 'Bir tarayıcı seç. Müzenin sitesini bul, iki sayfayı yan yana sekmelerde tut ve kapattığın sayfayı geri bul.',
  summary: [
    ['Tarayıcı', 'Chrome, Edge, Firefox ve Safari ile siteleri açabilirsin. Sekmeler ve adres çubuğu tarayıcının parçalarıdır.'],
    ['Adres ve arama', 'Adresi biliyorsan üstteki çubuğa yaz. Kelimelerle ararsan önce sonuçlar gelir. Başlığı ve altındaki adresi okuyarak siteyi seç.'],
    ['Sekmeler', 'Her sekme kendi sayfasını ve geri dönüş yolunu tutar. Sekmenin adına tıklamak o sayfayı öne getirir.'],
    ['Geri ve geçmiş', 'Geri aynı sekmedeki önceki sayfaya döner. Menüdeki Geçmiş, kapattığın bir sayfayı da bulmana yardım eder.'],
    ['Yer imi ve indirme', 'Yıldızla veya Safari’de Paylaş düğmesiyle kaydettiğin sayfayı yer imlerinden açarsın. İndirdiğin dosyanın adını İndirilenler listesinde görürsün.'],
    ['Yenile', 'Aynı sayfayı yeniden yüklemek için yuvarlak ok veya F5 kullanılır.'],
  ],
  steps: [
    gorev('Davetiyedeki adresi aç', 'Üstteki tarayıcıları değiştirip sekmelerin ve menünün yerini karşılaştır. Sonra birini seç. Davetiyede <b>kutuphane.example</b> yazıyor. Tarayıcının üstündeki uzun kutuya bu adresi yazıp Enter’a bas. Sonra sitede <b>Çalışma saatleri</b> sayfasını bul.', null,
      (ev, c) => {
        if (gitti(ev, KUTUPHANE, 'address')) c.s.adresAcildi = true;
        if (ev.type === 'tb-git' && ev.sayfa.arama) c.warn('Arama sonuçları açıldı. Davetiyedeki adresi pencerenin en üstündeki çubuğa yaz.');
        return c.s.adresAcildi && gitti(ev, SAATLER, 'link');
      }, 'Üstteki çubukta adres değişti. Kütüphanenin içindeki başka bir sayfadasın.'),
    gorev('Müzenin kendi sitesini bul', 'Bu kez adres elinde yok. <b>Kent Müzesi</b> diye ara. Sonuçlarda hem kütüphane hem müze var. Başlıkları ve adresleri okuyup müzenin kendi sitesini aç.', null,
      (ev, c) => {
        if (ev.type === 'tb-git' && ev.sayfa.arama) { c.s.arandi = true; c.note('Sonuçların altında sitelerin adresleri var. Hangisi müzeye ait?'); }
        if (c.s.arandi && gitti(ev, KUTUPHANE, 'link')) c.warn('Burası kütüphane. Geri okuyla sonuçlara dönüp müzenin adresini bul.');
        return c.s.arandi && gitti(ev, MUZE, 'link');
      }, 'Arama motoru seçenekleri gösterdi. Seçtiğin bağlantı seni müzenin sitesine götürdü.'),
    gorev('İki yeri açık tut', 'Müzenin sayfası açık kalsın. Yanında yeni bir sekme açıp <b>kutuphane.example</b> adresinden çalışma saatlerine bak. Sonra <b>Kent Müzesi</b> sekmesine dön. Edge’de sekmeler solda, Safari’de adres kutusunun altında. Yeni sekme için <b>+</b> düğmesini kullan.', MUZE,
      (ev, c) => {
        if (gitti(ev, SAATLER, 'link')) c.note(ev.acikAdresler.includes(MUZE) ? 'Saatleri buldun. Şimdi açık duran müze sekmesini seç.' : 'Kütüphane açık kalsın. Yeni bir sekmede müzeyi bulup iki sekme arasında geçiş yap.');
        return ev.type === 'tb-tab' && ev.sayfa.adres === MUZE && ev.acikAdresler.includes(SAATLER);
      }, 'İki sayfa da hâlâ açık. Sekmenin adına tıklayarak aralarında geçiş yaptın.'),
    gorev('Aynı sekmede geri dön', 'Kütüphanenin <b>Çalışma saatleri</b> bağlantısını aç. Ana sayfaya dönmek için sol oku, saatlere tekrar gelmek için sağ oku kullan. Son olarak saatler sayfasını yuvarlak okla veya F5 ile yenile.', KUTUPHANE,
      (ev, c) => {
        if (gitti(ev, SAATLER, 'link')) c.s.ileri = false;
        if (ev.type === 'tb-forward' && ev.sayfa.adres === SAATLER) { c.s.ileri = true; c.note('Saatler tekrar açık. Şimdi aynı sayfayı yenile.'); }
        return c.s.ileri && ev.type === 'tb-reload' && ev.sayfa.adres === SAATLER;
      }, 'Geri ve ileri aynı sekmedeki yolunu izledi. Yenile, açık sayfayı tekrar yükledi.'),
    gorev('Kapattığın sayfayı geri bul', 'Müzenin sekmesini yanlışlıkla kapattığını düşün. Adresini unuttun. Tarayıcının menüsünde <b>Geçmiş</b> bölümünü bul ve ziyaret ettiğin sayfalar arasından müzeyi yeniden aç.', KUTUPHANE,
      ev => gitti(ev, MUZE, 'history-item'), 'Müzeyi eski ziyaretlerin arasından bulup açtın.', { oncekiZiyaretler: [MUZE, SAATLER] }),
    gorev('Yarın için sakla', 'Saatleri yarın yine kontrol edeceksin. Yıldızla bu sayfayı kaydet. Safari’de <b>Paylaş → Yer imi ekle</b> yolunu kullan. Yeni sekme aç ve adresi yazmadan kaydettiğin sayfaya dön.', SAATLER,
      ev => ev.sekmeSirasi > 1 && gitti(ev, SAATLER, 'saved'), 'Kaydettiğin adres yeni sekmede açıldı.'),
    gorev('Yanına bir kopya al', 'Kütüphanenin saatlerini örnek dosya olarak indir. Sonra aşağı ok düğmesinden veya menüden <b>İndirilenler</b> listesini aç ve dosyanın adını bul.', SAATLER,
      ev => ev.type === 'tb-panel' && ev.panel === 'downloads' && ev.indirmeSayisi > 0, 'kutuphane-saatleri.txt dosyasını indirme listesinde buldun.'),
    { final: true, title: 'Şehir gezisine hazırsın', html: '<p>Bir arkadaşına göster: Adresini bildiğin bir siteye nasıl gidersin? Adresini unutup sekmeyi kapatırsan nereden bulursun?</p>', scene: info('<div class="sc-big">🧭</div>') },
  ],
};
