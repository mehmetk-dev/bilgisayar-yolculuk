import { weatherSite } from './siteler-hava.js';
// Tarayıcıda açılan örnek web siteleri. Hepsi uydurmadır; gerçek bir siteye bağlanılmaz.
// Bağlantılar data-href, düğmeler data-act ile çalışır; indirmeler data-download ile yapılır.

import { pictureURL, esc, setCookie } from './util.js';
import { FOTOLAR } from './fotolar.js';
import { GUNLUK_SITES } from './siteler-gunluk.js';
import { BULUT_SITE } from './bulut.js';
import { MEDYA_SITES } from './siteler-medya.js';
import { HESAP_SITES } from './siteler-hesap.js';
import { MESAJ_SITES } from './siteler-mesaj.js';
import { HIZMET_SITES } from './siteler-hizmet.js';
import { YZ_SITES } from './siteler-yz.js';
import { CANVA_SITES, CANVA_HOST } from './siteler-canva.js';
import { ILOVEPDF_SITES, ILOVEPDF_HOST } from './siteler-ilovepdf.js';
import { GFORMS_SITES, GFORMS_HOST } from './siteler-gforms.js';
import { BELGE_SITES } from './siteler-belge.js';
import { BASVURU_SITES } from './siteler-basvuru.js';
import { AG_SITES } from './siteler-ag.js';
import { FOTO_SITES } from './siteler-foto.js';
import { HARITA_SITES, HARITA_HOST } from './siteler-harita.js';
import { BANKA_SITES } from './siteler-banka.js';
import { KAMU_SITES } from './siteler-kamu.js';
import { BUL_SITES } from './siteler-bul.js';
import { SOSYAL_SITES } from './siteler-sosyal.js';
import { googleSite } from './siteler-google.js';
import { SORUN_SITES, sorunSonuc, yaziciSayfa, forumSayfa, hizlandiriciSayfa } from './siteler-sorun.js';

export const SEARCH_HOST = 'www.google.com';
// Uzantı mağazası, yapay zekâ yardımcısı, bulut depo ve görüntülü görüşme de Google'ın alt adresleridir
export const EXT_HOST = 'chromewebstore.google.com';
// Eski (uydurma arama motoru) adresler yeni karşılıklarına yönlendirilir: geçmişte ve yer işaretlerinde kalmış olabilir
const OLD_HOSTS = {
  'bulalim.com': SEARCH_HOST, 'www.bulalim.com': SEARCH_HOST, 'www.bulalim.com.tr': SEARCH_HOST,
  'uzantilar.bulalim.com': EXT_HOST, 'yardimci.bulalim.com': 'gemini.google.com', 'bulut.bulalim.com': 'drive.google.com', 'gorusme.bulalim.com': 'meet.google.com',
  'google.com': SEARCH_HOST, 'google.com.tr': SEARCH_HOST, 'www.google.com.tr': SEARCH_HOST,
};

// Ücretsiz fotoğraf sitesindeki resimler: indirilince dosyanın içeriği bu olur.
// img: gömülü gerçek fotoğraf (fotolar.js); emoji/bg eski çizim yedeğidir.
export const PHOTOS = {
  'deniz-manzarasi': { name: 'deniz manzarası.jpg', emoji: '🌅', bg: ['#ff9a5a', '#2a6fdb'], title: 'Deniz manzarası', cat: 'manzara', img: 'deniz-manzarasi' },
  'kapadokya': { name: 'kapadokya.jpg', emoji: '🎈', bg: ['#ffd8a8', '#7ab8f5'], title: 'Kapadokya balonları', cat: 'manzara', img: 'kapadokya' },
  'orman': { name: 'orman.jpg', emoji: '🌲', bg: ['#a5d6a7', '#1b5e20'], title: 'Orman yolu', cat: 'doga', img: 'orman' },
  'lale': { name: 'lale bahçesi.jpg', emoji: '🌷', bg: ['#f8bbd0', '#81c784'], title: 'Lale bahçesi', cat: 'doga', img: 'lale' },
  'kis': { name: 'karlı dağ.jpg', emoji: '🏔', bg: ['#e3f2fd', '#90a4ae'], title: 'Karlı dağ', cat: 'manzara', img: 'kis' },
  'kedi': { name: 'kedi.jpg', emoji: '🐱', bg: ['#fff3e0', '#ffcc80'], title: 'Uykucu kedi', cat: 'hayvan', img: 'kedi' },
};
export const photoContent = (id) => {
  const p = PHOTOS[id];
  if (!p) return null;
  const f = FOTOLAR[p.img];
  return f ? { src: f.src, w: f.w, h: f.h, emoji: p.emoji, bg: p.bg } : { emoji: p.emoji, bg: p.bg };
};

const RESULTS = [
  { keys: ['harita', 'haritalar', 'yol tarifi', 'maps'], title: 'Haritalar · Yer arayın ve yol tarifi alın', url: HARITA_HOST, snip: 'Mahalleleri keşfedin, rotanızı görün ve sokaklarda gezin.' },
  { keys: ['drive', 'bulut depolama'], title: 'Google Drive · Dosyalarım', url: 'drive.google.com', snip: 'Dosyalarınızı düzenleyin ve paylaşın.' },
  { keys: ['meet', 'görüntülü görüşme'], title: 'Google Meet · Görüntülü görüşme', url: 'meet.google.com', snip: 'Görüşmeye katılmadan önce kamera ve mikrofonu kontrol edin.' },
  { keys: ['internet hızı', 'hız testi', 'speedtest'], title: 'İnternet hız testi', url: 'www.hiztesti.com.tr', snip: 'İndirme ve yükleme hızınızı öğrenin.' },
  { keys: ['börek', 'borek', 'tarif', 'yemek', 'ıspanak'], title: 'Ispanaklı Börek Tarifi (Adım Adım)', url: 'www.lezzetli-tarifler.com.tr/borek', snip: 'Çıtır çıtır ıspanaklı börek nasıl yapılır? Malzemeler, püf noktaları ve resimli anlatım…' },
  { keys: ['mercimek', 'çorba', 'corba', 'tarif', 'yemek'], title: 'Mercimek Çorbası Tarifi', url: 'www.lezzetli-tarifler.com.tr/mercimek', snip: 'Lokanta usulü mercimek çorbası: 30 dakikada hazır.' },
  { keys: ['hava', 'durumu', 'yağmur', 'sıcaklık', 'meteoroloji'], title: 'Hava Durumu: 5 Günlük Tahmin', url: 'www.hava-durumu.com.tr', snip: 'İstanbul, Ankara, İzmir, Bursa, Antalya ve Trabzon için saatlik ve 5 günlük tahmin.' },
  { keys: ['haber', 'gündem', 'son dakika', 'haberler'], title: 'Günün Haberleri', url: 'www.gunun-haberleri.com.tr', snip: 'Gündemden, spordan, ekonomiden son haberler.' },
  { keys: ['resim', 'gösterici', 'gosterici', 'program', 'indir', 'fotoğraf'], title: 'Resim Gösterici: Ücretsiz İndir', url: 'www.program-indir.com.tr/resim-gosterici', snip: 'Fotoğraflarınızı kolayca açın, büyütün, döndürün. Ücretsiz ve güvenli indirme.' },
  { keys: ['yazıcı', 'yazici', 'sürücü', 'surucu', 'r-200', 'r200', 'driver'], title: 'Renkli Yazıcı R-200 Sürücüleri', url: 'www.yazici-destek.com.tr/r-200', snip: 'Yazıcınızın resmî sürücü ve yazılım indirme sayfası.' },
  { keys: ['fotoğraf', 'fotograf', 'manzara', 'duvar', 'kağıdı', 'arka', 'plan', 'resim', 'resimler', 'ücretsiz'], title: 'Ücretsiz Fotoğraflar: Manzara, Doğa, Hayvanlar', url: 'www.ucretsiz-fotograflar.com.tr', snip: 'Telif ücreti olmayan, indirip kullanabileceğiniz binlerce fotoğraf ve duvar kâğıdı.' },
  { keys: ['uzantı', 'uzanti', 'eklenti', 'reklam', 'engelle', 'engelleyici', 'sesli', 'okuma', 'karanlık', 'gece'], title: 'Chrome Web Mağazası: tarayıcınıza yeni özellikler ekleyin', url: EXT_HOST, snip: 'Reklam engelleyici, gece okuma modu, sesli okuyucu ve daha fazlası.' },
  { keys: ['banka', 'bankam'], title: 'Bankam: İnternet Şubesi', url: 'www.bankam.com.tr', snip: 'İnternet şubesine güvenli giriş.' },
  { keys: ['e-devlet', 'edevlet', 'devlet', 'türkiye', 'turkiye', 'barkodlu', 'belge'], title: 'e-Devlet Kapısı', url: 'www.turkiye.gov.tr', snip: 'Kamu hizmetlerine tek noktadan, güvenli erişim.' },
  { keys: ['meb', 'milli', 'eğitim', 'egitim', 'okul', 'kurs'], title: 'Millî Eğitim Bakanlığı', url: 'www.meb.gov.tr', snip: 'Bakanlığın resmî sitesi: duyurular, haberler, hayat boyu öğrenme kursları.' },
  { keys: ['randevu', 'hastane', 'mhrs', 'doktor', 'muayene', 'hekim'], title: 'MHRS: Hastane ve Aile Hekimi Randevusu', url: 'www.mhrs.gov.tr', snip: 'Merkezi Hekim Randevu Sistemi. Randevu alın, randevularınızı görün ve iptal edin.' },
  { keys: ['video', 'youtube', 'izle', 'radyo', 'altyazı', 'dinle', 'egzersiz', 'domates'], title: 'YouTube: videolar ve internet radyosu', url: 'www.youtube.com', snip: 'Tarif, bahçe, sağlık videoları ve canlı radyo kanalları.' },
  { keys: ['gazete', 'gazete-oku', 'yerel', 'günlük', 'belediye'], title: 'Gazete Oku: günün yerel haberleri', url: 'www.gazete-oku.com.tr', snip: 'Güne bir bakışta: yerel haberler ve duyurular.' },
  { keys: ['whatsapp', 'mesajlaş', 'mesajlas', 'sohbet', 'karekod', 'qr', 'mesaj'], title: 'Mesajlaş Web: mesajlarınız bilgisayarınızda', url: 'web.mesajlas.com', snip: 'Telefondaki mesajlaşma uygulamasını karekodla bilgisayarda açın.' },
  { keys: ['enabız', 'e-nabız', 'nabız', 'reçete', 'tahlil', 'aile hekimi', 'sağlık'], title: 'e-Nabız: reçete ve tahlil sonuçlarınız', url: 'enabiz.gov.tr', snip: 'Reçetelerinize, tahlil sonuçlarınıza ve aile hekiminize bakın.' },
  { keys: ['ilan', 'kiralık', 'kiralik', 'emlak', 'ev', 'daire', 'satılık'], title: 'İlan Pazarı: kiralık ve satılık evler', url: 'www.ilan-pazari.com.tr', snip: 'Kiralık daire ilanlarını il, oda ve fiyata göre arayın.' },
  { keys: ['gemini', 'yapay', 'zeka', 'zekâ', 'yardımcı', 'yardimci', 'sohbet', 'asistan', 'özetle'], title: 'Gemini: yapay zekâ ile yazışın (Dijital Yardımcı)', url: 'gemini.google.com', snip: 'Yazı özetletin, tarif ve gezi planı isteyin (alıştırma sürümü).' },
  { keys: ['canva', 'afiş', 'afis', 'tasarım', 'tasarim', 'davetiye', 'gönderi', 'gonderi', 'instagram', 'broşür', 'brosur'], title: 'Canva: ücretsiz afiş, sosyal medya ve davetiye tasarımı', url: CANVA_HOST, snip: 'Hazır şablonlarla dakikalar içinde sosyal medya gönderisi ve baskı afişi hazırlayın.' },
  { keys: ['ilovepdf', 'pdf', 'birleştir', 'birlestir', 'sıkıştır', 'sikistir', 'böl', 'bol', 'jpg pdf'], title: 'iLovePDF: PDF birleştir, sıkıştır, böl ve dönüştür', url: ILOVEPDF_HOST, snip: 'PDF belgelerinizi çevrimiçi olarak birleştirin, boyutunu küçültün veya fotoğrafları PDF yapın.' },
  { keys: ['form', 'formlar', 'anket', 'google form', 'kayıt formu', 'kayit formu'], title: 'Google Formlar: çevrimiçi kayıt formu ve anket oluşturun', url: GFORMS_HOST, snip: 'Etkinlik kaydı, veli anketi ve sipariş formları hazırlayıp yanıtları grafikle izleyin.' },
  { keys: ['belediye', 'form', 'dilekçe', 'dilekce', 'başvuru', 'basvuru', 'su abonelik', 'abonelik', 'pdf'], title: 'Örnek Belediyesi: form ve dilekçeler', url: 'www.ornek-belediyesi.bel.tr', snip: 'Su abonelik başvuru formu ve diğer formları PDF olarak indirin.' },
  { keys: ['dostlarım', 'dostlarim', 'sosyal', 'medya', 'arkadaş', 'paylaşım'], title: 'Dostlarım: aileniz ve arkadaşlarınızla bağlantıda kalın', url: 'www.dostlarim.com.tr', snip: 'Fotoğraf ve haber paylaşın, mesajlaşın (alıştırma sitesi).' },
  { keys: ['cihazımı', 'cihazimi', 'cihaz', 'kayıp', 'kayip', 'kayboldu', 'telefonumu bul'], title: 'Cihazımı Bul: kaybolan telefonu bulun, çaldırın, kilitleyin', url: 'www.cihazimi-bul.com', snip: 'Telefonunuzun son yerini haritada görün. Hesabınızla girin.' },
  { keys: ['indirim', 'alışveriş', 'alisveris', 'fırsat', 'firsat', 'kampanya', 'e-ticaret', 'ticaret', 'mağaza', 'tava', 'termos', 'ampul', 'çaydanlık', 'battaniye', 'sepet'], title: 'Fırsat Pazarı: günün indirimleri', url: 'www.firsat-pazari.com.tr', snip: 'Ev ve mutfak ürünlerini inceleyin, fiyatları karşılaştırın ve sepetinize ekleyin.' },
];
const AD = { title: 'Bilgisayarınız YAVAŞ mı? 10 KAT Hızlandırın!', url: 'www.super-hizlandirici.xyz', snip: 'Hemen indirin, ücretsiz tarama yapın!!!' };
// Arama sonuçlarının en üstüne konan sahte e-Devlet reklamı (dolandırıcılar reklam satın alabilir)
const AD_DEVLET = { title: 'e-Devlet Giriş - Hızlı Giriş Yap', url: 'www.turkiye-gov-giris.com', snip: 'e-Devlet şifrenizle hemen giriş yapın. Belgelerinizi anında indirin.' };

// Adresteki asıl site adı (alan adı): sondaki iki parça; .com.tr, .gov.tr gibi ülke uzantılarında üç parça.
// Ör. bankam.com.tr.hesap-dogrulama.xyz → hesap-dogrulama.xyz
export function siteName(host) {
  const p = host.replace(/^www\./, '').split('.');
  const two = p.slice(-2).join('.');
  return /^(com|gov|edu|org|net|bel|k12|gen|av|tsk|pol)\.tr$/.test(two) ? p.slice(-3).join('.') : two;
}

const page = (title, html, cls = '') => ({ title, html: `<div class="wp ${cls}">${html}</div>` });

// Tarif sitesinin ana sayfa kartları: kategori ve süre bilgisiyle
const TARIFS = [
  { id: 'borek', cat: 'borek', name: 'Ispanaklı Börek', img: 'borek', meta: '30 dk hazırlık · 40 dk pişirme · 8 kişilik' },
  { id: 'mercimek', cat: 'corba', name: 'Mercimek Çorbası', img: 'mercimek', meta: '10 dk hazırlık · 25 dk pişirme · 4 kişilik' },
];
const BOREK_STEPS = [
  'Ispanakları bol suda iyice yıkayın, saplarını ayıklayıp ince ince doğrayın.',
  'Soğanı yemeklik doğrayın ve iki yemek kaşığı zeytinyağında pembeleşinceye kadar kavurun.',
  'Ispanakları ekleyip suyunu salıp çekene kadar pişirin. Tuzunu ve karabiberini ayarlayın.',
  'Ilınan ıspanaklı harca ufaladığınız beyaz peyniri ekleyip karıştırın.',
  'Sos için yumurta, süt ve sıvı yağı bir kapta çırpın. Yumurtanın birazını üstüne sürmek için ayırın.',
  'Tepsiyi yağlayın. Yufkanın birini tepsiye serin, üzerine sosu fırça ile sürün.',
  'İkinci yufkayı buruşturarak yerleştirin, yine sos sürün. Böylece yufkaların yarısını dizin.',
  'Ispanaklı harcı eşit şekilde yayın.',
  'Kalan yufkaları da aynı şekilde sos sürerek dizin.',
  'Böreği dilimleyin, üzerine ayırdığınız yumurtayı sürün, susam serpin.',
  'Önceden ısıtılmış 180 derece fırında üzeri kızarana kadar yaklaşık 40 dakika pişirin.',
  'Fırından çıkınca üzerini bir bezle örtüp 10 dakika dinlendirin, sonra servis yapın.',
];

// Haber sitesinin içerik havuzu: kategori, saat, muhabir ve ayrı paragraflar (sıra derslerle aynı: 1 = kurs haberi)
const GH_NEWS = [
  { t: 'Kış lastiği uygulaması yarın başlıyor', cat: 'Gündem', time: 'bugün 07.40', muhabir: 'Haber Merkezi', lead: 'Şehirler arası yük ve yolcu taşıyan araçlarda zorunluluk başlıyor.', body: ['Sürücülerin kış lastiği takması için son gün yaklaşıyor. Uzmanlar, lastik diş derinliğinin en az 4 mm olmasını öneriyor.', 'Kış lastiği, 7 derecenin altındaki sıcaklıklarda hamuru sertleşmediği için daha iyi yol tutuyor. Dört mevsim lastikler soğukta bu özelliği kaybediyor.', 'Denetimlerde uygun lastik takmayan araçlara idari para cezası uygulanacak; lastiklerin üzerinde M+S ya da kar tanesi işareti aranacak.'] },
  { t: 'Belediyeden yaşlılara ücretsiz bilgisayar kursu', cat: 'Gündem', time: 'bugün 09.15', muhabir: 'Yerel Haberler', lead: 'Kurslar salı ve perşembe günleri; katılımcılara sertifika verilecek.', body: ['Belediye Kültür Merkezi\'nde başlayacak kurs, 60 yaş üstü vatandaşlara yönelik. Eğitimler her salı ve perşembe günü saat 10.00\'da yapılacak.', 'Başvurular 20 Ekim\'e kadar Kültür Merkezi\'nden ya da belediyenin internet sitesinden alınabilecek. Katılımcılara kurs sonunda sertifika verilecek.', 'Kursun kontenjanı 24 kişiyle sınırlı. Bilgisayarlar ve eğitim malzemeleri belediye tarafından ücretsiz sağlanacak; ilk derste fare ve klavye tanıtılacak.'] },
  { t: 'Dolandırıcılara karşı uyarı: kodunuzu kimseyle paylaşmayın', cat: 'Gündem', time: 'dün 18.05', muhabir: 'Ekonomi Servisi', lead: 'Bankalar, telefonda şifre ya da doğrulama kodu istenmesinin dolandırıcılık olduğunu hatırlattı.', body: ['Bankalar, telefonla aranıp şifre ya da doğrulama kodu istenmesinin dolandırıcılık olduğunu hatırlattı. "Bankanız sizden asla kod istemez" uyarısı yinelendi.', 'Dolandırıcılar, aradıkları numarayı bankanın resmi numarası gibi gösterebiliyor. Şüphede telefonu kapatıp bankayı kartın arkasındaki numaradan kendiniz arayın.', 'SMS ile gelen tek kullanımlık kodlar yalnızca ilgili işlem içindir; kodu isteyen kişi, o işlemi sizin adınıza onaylatmaya çalışıyordur.'] },
  { t: 'Pazar yerinde tezgahlar yenileniyor', cat: 'Ekonomi', time: 'dün 12.30', muhabir: 'Yerel Haberler', lead: 'Kapalı pazar alanı cumartesi gününden itibaren yeni yerinde hizmet verecek.', body: ['Belediye, semt pazarındaki tezgahları standart ölçülere göre yeniliyor. Yeni alanda yağmur suyu drenajı ve geniş yürüme yolları olacak.', 'Pazar cumartesi gününden itibaren kapalı alanda kurulacak; otobüs durakları pazar girişine taşınacak.', 'Tezgah sahiplerine yer tahsisi için kura çekilecek; esnaf odası başvuruları cuma günü sona eriyor.'] },
  { t: 'Amatör kümede hafta sonu derbisi', cat: 'Spor', time: 'dün 21.10', muhabir: 'Spor Servisi', lead: 'İki mahalle takımı pazar günü saat 15.00\'te karşılaşıyor.', body: ['Amatör kümenin iki köklü takımı pazar günü saat 15.00\'te ilçe stadında karşılaşıyor. Girişler ücretsiz.', 'Teknik direktörler, sakatlıkları nedeniyle iki oyuncunun kadroda olmayacağını açıkladı. Maçın hakemi belli oldu.', 'Belediye, maç günü stada ek otobüs seferleri koyacak; tribünlerde aileler için ayrı bölüm ayrıldı.'] },
];

export const MEB_KURS = {
  host: 'www.meb.gov.tr',
  path: '/duyurular/bilgisayar-isletmenligi',
  file: 'bilgisayar kursu başlangıç notu.pdf',
  content: {
    html: `<p class="pdf-org">Bilgisayar İşletmenliği · Örnek ders materyali</p>
      <h3>Bilgisayar kursu başlangıç notu</h3>
      <p>İlk derste fareyi kullanmayı ve bir dosyayı açmayı deneyeceksiniz.</p>
      <ol><li>Fareyi hareket ettirip ekrandaki işaretçiyi izleyin.</li><li>Dosya Gezgini'nden İndirilenler klasörünü açın.</li><li>Açmak istediğiniz dosyanın adını okuyun ve çift tıklayın.</li></ol>
      <p class="pdf-small">Bu belge bilgisayar kursu alıştırması için hazırlanmıştır.</p>`,
  },
};

export const SITES = {
  [SEARCH_HOST]: googleSite({ SEARCH_HOST, RESULTS, AD, AD_DEVLET, PHOTOS, sorunSonuc, getSites: () => SITES, HARITA_HOST, GUN_HOST: 'www.gunun-haberleri.com.tr' }),
  'www.lezzetli-tarifler.com.tr': {
    name: 'Lezzetli Tarifler', secure: true,
    render(path, q, ctx) {
      const r = this.body(path, q, ctx);
      const ban = ctx && !ctx.state.cookie ? `<div class="ck-banner"><b>🍪 Çerezleri kullanıyoruz</b><p>Size daha iyi hizmet vermek ve reklam göstermek için çerez kullanıyoruz.</p><div><button type="button" class="ed-btn small" data-act="ck" data-v="all">Tümünü kabul et</button><button type="button" class="ed-btn small ghost" data-act="ck" data-v="need">Yalnızca gerekli olanlar</button></div></div>` : '';
      return { ...r, html: r.html.replace(/^<div class="wp[^"]*">/, (m) => m + ban) };
    },
    body(path, q, ctx) {
      const st = ctx?.state || {};
      const head = `<header class="lt-head">🥘 Lezzetli Tarifler<nav><a data-href="www.lezzetli-tarifler.com.tr">Ana sayfa</a></nav>
        <form class="lt-search" data-act="tsearch"><input name="q" value="${esc(st.tq || '')}" placeholder="Tarif ara (ör. çorba)" autocomplete="off" aria-label="Tarif ara"><button>🔍</button></form></header>`;
      if (path === '/borek') {
        const ek = st.comments || [];
        const yorumlar = [['Fatma H.', 'Tarif harika oldu, ailecek bayıldık.'], ['Mehmet K.', 'Peyniri biraz fazla koydum, çok güzel oldu.'], ['Zeynep A.', 'Susam yerine çörek otu da yakışıyor.'], ...ek.map((c) => [c.ad, c.text])];
        return page('Ispanaklı Börek Tarifi', `${head}<article class="lt"><h1>Ispanaklı Börek</h1><img class="lt-img" src="${FOTOLAR.borek.src}" alt="Ispanaklı börek dilimleri">
          <p class="lt-meta">Hazırlık: 30 dk · Pişirme: 40 dk · 8 kişilik · Kategori: Börek</p>
          <h2>Malzemeler</h2><ul><li>5 adet yufka</li><li>1 bağ ıspanak</li><li>1 adet soğan</li><li>200 g beyaz peynir</li><li>2 yumurta</li><li>1 su bardağı süt</li><li>Yarım su bardağı sıvı yağ</li><li>Tuz, karabiber, susam</li></ul>
          <h2>Nasıl yapılır?</h2><ol>${BOREK_STEPS.map((s) => `<li>${s}</li>`).join('')}</ol>
          <h2>Püf noktaları</h2><p>Yufkaları buruşturarak dizerseniz börek daha kabarık olur. Ispanağın suyunu iyice çekmezseniz börek hamur kalabilir.</p>
          <h2>Yorumlar (${yorumlar.length})</h2>${yorumlar.map(([a, t]) => `<div class="lt-c"><b>${esc(a)}</b><p>${esc(t)}</p></div>`).join('')}
          <form class="lt-cform" data-act="tyorum"><b>Yorum yazın</b><label>Adınız<input name="ad" maxlength="30" autocomplete="off" value="${esc(st.cad || '')}"></label><label>Yorumunuz<textarea name="text" rows="2" maxlength="200" placeholder="Tarifi denediyseniz nasıl oldu?"></textarea></label><button class="ed-btn small">Yorumu gönder</button></form>
          <div class="lt-end" data-end="1">🎉 Sayfanın sonuna geldiniz!<br>Gizli kelime: <b>AFİYET</b></div></article>`);
      }
      if (path === '/mercimek') {
        return page('Mercimek Çorbası', `${head}<article class="lt"><h1>Mercimek Çorbası</h1><img class="lt-img" src="${FOTOLAR.mercimek.src}" alt="Mercimek çorbası">
          <p class="lt-meta">Hazırlık: 10 dk · Pişirme: 25 dk · 4 kişilik · Kategori: Çorba</p>
          <h2>Malzemeler</h2><ul><li>1 su bardağı kırmızı mercimek</li><li>1 adet soğan</li><li>1 adet havuç</li><li>1 yemek kaşığı un</li><li>2 yemek kaşığı tereyağı</li><li>6 su bardağı su</li><li>Tuz, limon</li></ul>
          <h2>Nasıl yapılır?</h2><ol><li>Mercimeği yıkayın; soğan ve havucu doğrayın.</li><li>Tereyağında unu kokusu çıkana kadar kavurun.</li><li>Mercimek, soğan, havuç ve suyu ekleyip 25 dakika pişirin.</li><li>Blenderdan geçirin, tuzunu ayarlayın.</li><li>Limon sıkarak servis yapın.</li></ol>
          <h2>Püf noktaları</h2><p>Çorba koyu olursa biraz kaynar su ekleyin; blenderdan geçirmeden önce ılınmasını bekleyin.</p></article>`);
      }
      const cats = [['all', 'Tümü'], ['borek', 'Börek'], ['corba', 'Çorba']];
      const cat = st.tcat || 'all';
      const qw = (st.tq || '').toLocaleLowerCase('tr').trim();
      const list = TARIFS.filter((t) => (cat === 'all' || t.cat === cat) && (!qw || t.name.toLocaleLowerCase('tr').includes(qw)));
      return page('Lezzetli Tarifler', `${head}<div class="lt-home"><h1>Bugün ne pişirsek?</h1>
        <div class="lt-cats">${cats.map(([k, n]) => `<button type="button" class="${cat === k ? 'on' : ''}" data-act="tcat" data-v="${k}">${n}</button>`).join('')}</div>
        <div class="lt-grid">${list.map((t) => `<a data-href="www.lezzetli-tarifler.com.tr/${t.id}"><img src="${FOTOLAR[t.img].src}" alt="${esc(t.name)}"><b>${esc(t.name)}</b><small>${t.meta}</small></a>`).join('') || '<p class="mut">Aradığınız tarif bulunamadı. Başka bir kelime deneyin ya da kategoriyi değiştirin.</p>'}</div></div>`);
    },
    act(a, v, ctx, el) {
      if (a === 'ck') {
        const all = el.dataset.v === 'all';
        ctx.state.cookie = all ? 'all' : 'need';
        setCookie(ctx.webData, { site: 'lezzetli-tarifler.com.tr', name: 'tercihler', party: 'first', purpose: 'Çerez seçiminizi hatırlar; pencere bir daha çıkmaz' });
        if (all) setCookie(ctx.webData, { site: 'reklam-takip.net', name: 'izleme', party: 'third', purpose: 'Gezdiğiniz sayfaları reklam göstermek için izler' });
        ctx.emit('cookie-choice', { choice: ctx.state.cookie });
        ctx.refresh();
        return;
      }
      const st = ctx.state;
      if (a === 'tsearch') { st.tq = v.q || ''; ctx.refresh(); return; }
      if (a === 'tcat') { st.tcat = el.dataset.v; ctx.refresh(); return; }
      if (a === 'tyorum') {
        if (!v.ad?.trim() || !v.text?.trim()) { ctx.desk.toast('Yorum gönderilemedi', 'Adınızı ve yorumunuzu yazın.', '⚠', 3000); return; }
        (st.comments ||= []).push({ ad: v.ad.trim(), text: v.text.trim() });
        st.cad = v.ad.trim();
        ctx.emit('recipe-comment', { count: st.comments.length });
        ctx.refresh();
      }
    },
  },
  'www.ucretsiz-fotograflar.com.tr': {
    name: 'Ücretsiz Fotoğraflar', secure: true,
    render(path, q, ctx) {
      const st = ctx?.state || {};
      const cats = [['all', 'Tümü'], ['manzara', 'Manzara'], ['doga', 'Doğa'], ['hayvan', 'Hayvanlar']];
      const cat = st.ucat || 'all';
      const qw = (st.uq || '').toLocaleLowerCase('tr').trim();
      const list = Object.entries(PHOTOS).filter(([, p]) => (cat === 'all' || p.cat === cat) && (!qw || p.title.toLocaleLowerCase('tr').includes(qw)));
      return page('Ücretsiz Fotoğraflar', `<header class="uf-head">📷 Ücretsiz Fotoğraflar<small>İndirip dilediğiniz gibi kullanabilirsiniz</small>
        <form class="uf-search" data-act="usearch"><input name="q" value="${esc(st.uq || '')}" placeholder="Fotoğraf ara (ör. manzara)" autocomplete="off" aria-label="Fotoğraf ara"><button>🔍</button></form></header>
        <p class="uf-tip">Bir fotoğrafı kaydetmek için üzerine <b>sağ tıklayın</b> ve “Resmi farklı kaydet”i seçin ya da altındaki <b>İndir</b> düğmesini kullanın. Bütün fotoğraflar <b>ücretsiz lisanslıdır</b>: ödevde, sunuda, duvar kâğıdında kullanabilirsiniz.</p>
        <div class="uf-cats">${cats.map(([k, n]) => `<button type="button" class="${cat === k ? 'on' : ''}" data-act="ucat" data-v="${k}">${n}</button>`).join('')}</div>
        <div class="uf-grid">${list.map(([id, p]) => `<figure><img src="${pictureURL(photoContent(id))}" alt="${p.title}" data-photo="${id}"><figcaption><span>${p.title}</span><button type="button" data-download="${p.name}" data-photo="${id}">⬇ İndir</button></figcaption></figure>`).join('') || '<p class="mut">Fotoğraf bulunamadı. Başka bir kelime deneyin ya da kategoriyi değiştirin.</p>'}</div>`);
    },
    act(a, v, ctx, el) {
      const st = ctx.state;
      if (a === 'usearch') { st.uq = v.q || ''; ctx.refresh(); return; }
      if (a === 'ucat') { st.ucat = el.dataset.v; ctx.refresh(); }
    },
  },
  'www.hava-durumu.com.tr': weatherSite,
  'www.gunun-haberleri.com.tr': {
    name: 'Günün Haberleri', secure: true,
    render(path, q, ctx) {
      // Üçüncü taraf çerezi varsa reklam, başka bir sitede baktığınız ürüne göre kişiselleştirilir
      const ilgi = (ctx?.webData.cookies || []).find((c) => c.party === 'third' && c.interest);
      const reklam = ilgi ? `<div class="ad gh-ad">🎯 <b>Size özel:</b> ${esc(ilgi.interest)} bugün %20 indirimli!<small>Reklam · “az önce baktığınız ürün”</small></div>` : '<div class="ad gh-ad">📣 <b>Yeni sezon ürünleri</b> mağazalarda!<small>Reklam · herkese aynı</small></div>';
      const m = path.match(/^\/haber\/(\d)/);
      const head = '<header class="gh-head">📰 Günün Haberleri<nav><a data-href="www.gunun-haberleri.com.tr">Ana sayfa</a></nav></header>';
      if (m) {
        const i = +m[1] || 0;
        const n = GH_NEWS[i] || GH_NEWS[0];
        const diger = GH_NEWS.map((x, k) => [x, k]).filter(([, k]) => k !== i).slice(0, 3);
        return page(n.t, `${head}${reklam}<article class="gh"><h1>${n.t}</h1>
          <p class="gh-meta"><span class="gh-cat">${n.cat}</span> ${n.time} · ${n.muhabir}</p>
          ${n.body.map((p) => `<p>${p}</p>`).join('')}
          <h3>Diğer haberler</h3><div class="gh-rel">${diger.map(([x, k]) => `<a data-href="www.gunun-haberleri.com.tr/haber/${k}">${x.t}</a>`).join('')}</div></article>`);
      }
      const cat = ctx?.state?.hcat || 'all';
      const list = GH_NEWS.map((n, i) => [n, i]).filter(([n]) => cat === 'all' || n.cat === cat);
      return page('Günün Haberleri', `${head}${reklam}<div class="gh" style="--winter:url('${FOTOLAR.kis.src}')">
        <div class="gh-cats">${[['all', 'Tümü'], ['Gündem', 'Gündem'], ['Ekonomi', 'Ekonomi'], ['Spor', 'Spor']].map(([k, n]) => `<button type="button" class="${cat === k ? 'on' : ''}" data-act="hcat" data-v="${k}">${n}</button>`).join('')}</div>
        ${list.map(([n, i]) => `<a class="gh-item" data-story="${i}" data-href="www.gunun-haberleri.com.tr/haber/${i}"><span class="gh-cat">${n.cat}</span><div><b>${n.t}</b><small>${n.lead}</small><small class="gh-time">${n.time}</small></div></a>`).join('') || '<p class="mut">Bu kategoride bugün haber yok.</p>'}</div>`);
    },
    act(a, v, ctx, el) {
      if (a === 'hcat') { ctx.state.hcat = el.dataset.v; ctx.refresh(); }
    },
  },
  'www.program-indir.com.tr': {
    name: 'Program İndir', secure: true,
    render(path) {
      const head = '<header class="pi-head">⬇ Program İndir<nav><a data-href="www.program-indir.com.tr">Ana sayfa</a></nav></header>';
      const adBox = (txt, cls = '') => `<button type="button" class="pi-ad ${cls}" data-ad="1">${txt}</button>`;
      if (path === '/resim-gosterici') {
        return page('Resim Gösterici indir', `${head}<div class="pi">
          ${adBox('⬇⬇ HEMEN İNDİR ⬇⬇<small>Hızlı indirme yöneticisi</small>', 'big')}
          <div class="pi-card"><div class="pi-ic">🌄</div><div><h1>Resim Gösterici 2.4</h1><p>Fotoğraflarınızı açmak, büyütmek ve döndürmek için ücretsiz program.</p>
          <p class="pi-meta">Yayıncı: <b>Örnek Yazılım A.Ş.</b> ✔ doğrulanmış · Boyut: 12 MB · Lisans: Ücretsiz · Windows 10/11 · Sürüm tarihi: 12.10.2026 · 1,4 milyon indirme</p>
          <a class="pi-real" data-download="ResimGosterici_Kurulum.exe">Resim Gösterici'yi indir (12 MB)</a>
          <p class="pi-safe">🔒 Güvenli indirme: gerçek düğme, programın adını ve boyutunu yazar; yayıncı bellidir. İndirme bitince Dosya Gezgini → İndirilenler'de dosyayı görürsünüz.</p></div></div>
          <details class="pi-det"><summary>Sürüm geçmişi ve sistem gereksinimleri</summary><ul><li>2.4 (12.10.2026): HEIC desteği, hız iyileştirmeleri.</li><li>2.3 (02.06.2026): döndürme ve yeniden boyutlandırma.</li><li>2.2 (15.01.2026): ilk kararlı sürüm.</li><li>Gereksinim: Windows 10/11, 200 MB boş disk, 2 GB RAM.</li></ul></details>
          ${adBox('▶ İNDİR (Ücretsiz)<small>Sponsorlu</small>', 'green')}
          ${adBox('⚠ Bilgisayarınızda 3 sorun bulundu! Şimdi onarın', 'red')}
          <p class="pi-note">Yukarıdaki ve aşağıdaki büyük renkli düğmeler <b>reklamdır</b>: programla ilgisi yoktur. Gerçek indirme bağlantısı, program kartının içindeki yazılı bağlantıdır.</p></div>`);
      }
      return page('Program İndir', `${head}<div class="pi"><h1>Popüler programlar</h1>
        <a class="pi-row" data-href="www.program-indir.com.tr/resim-gosterici">🌄 <b>Resim Gösterici</b> · Fotoğraf görüntüleyici · 12 MB · ✔ doğrulanmış yayıncı</a>
        <div class="pi-row pi-soon">🎵 <b>Müzik Çalar</b> · yakında</div><div class="pi-row pi-soon">📕 <b>PDF Okuyucu</b> · yakında</div>
        ${adBox('🚀 Bilgisayarınızı hızlandırın!')}
        <div class="pi-card"><div class="pi-ic">🛡</div><div><h2>İndirmeden önce üç kontrol</h2><ol class="pi-check"><li>Adres çubuğundaki site adı, aradığınız programın <b>resmî sitesi</b> mi?</li><li>İndirme düğmesi programın <b>adını ve boyutunu</b> yazıyor mu, yoksa "HEMEN İNDİR" diye bağırıyor mu?</li><li>Yayıncı adı belli mi? Bilinmeyen yayıncının .exe dosyasını çalıştırmayın.</li></ol></div></div></div>`);
    },
  },
  'www.yazici-destek.com.tr': {
    name: 'Yazıcı Destek', secure: true,
    render(path, q, ctx) {
      const sorun = yaziciSayfa(path);
      if (sorun) return sorun;
      const head = '<header class="pi-head">🖨 Yazıcı Destek<nav><a data-href="www.yazici-destek.com.tr/r-200">Sürücüler</a> <a data-href="www.yazici-destek.com.tr/cevrimdisi">Çevrimdışı sorunu</a> <a data-href="www.yazici-destek.com.tr/kilavuz">Kılavuz</a></nav></header>';
      if (path === '/kilavuz') {
        return page('R-200 Kullanım Kılavuzu', `${head}<div class="pi"><article class="lt"><h1>Renkli Yazıcı R-200 · Hızlı başlangıç</h1>
          <h2>Kurulum</h2><ol><li>Yazıcıyı USB kablosuyla bilgisayara bağlayın ve açın.</li><li>Sürücüyü indirip çalıştırın; kurulum yazıcıyı kendiliğinden bulur.</li><li>Test sayfası yazdırın: Ayarlar → Yazıcılar → R-200 → Test sayfası.</li></ol>
          <h2>Sık karşılaşılanlar</h2><ul><li>Yazıcı "Çevrimdışı" görünüyorsa <a data-href="www.yazici-destek.com.tr/cevrimdisi">bu sayfaya</a> bakın.</li><li>Kâğıt sıkışmasında kapağı açıp kâğıdı <b>yavaşça, yırtmadan</b> çekin.</li><li>Soluk çıktı: mürekkep düzeyini yazılımın durum penceresinden kontrol edin.</li></ul>
          <p class="pi-note">Bu kılavuz alıştırma için hazırlanmıştır; gerçek yazıcınızın kılavuzu üreticinin sitesindedir.</p></article></div>`);
      }
      const os = ctx?.state?.yos || 'Windows 11';
      return page('R-200 Sürücüleri', `${head}<div class="pi"><div class="pi-card"><div class="pi-ic">🖨</div><div><h1>Renkli Yazıcı R-200</h1><p>Sürücü (driver): yazıcının bilgisayarla anlaşmasını sağlayan programdır.</p>
        <p class="pi-meta">Sürüm 3.1 · 64 bit · 25 MB · Yayın: 05.09.2026 · İmzalı sürücü ✔</p>
        <p class="pi-os">İşletim sisteminiz: ${['Windows 11', 'Windows 10'].map((o) => `<button type="button" class="pi-osbtn ${o === os ? 'on' : ''}" data-act="yos" data-v="${o}">${o}</button>`).join('')}</p>
        <a class="pi-real" data-download="R200_Surucu.exe">Sürücüyü indir (25 MB)</a>
        <p class="pi-safe">🔒 Resmî destek sitesi: adres <b>yazici-destek.com.tr</b>. Sürücüyü yalnızca üreticinin sitesinden indirin; "sürücü güncelleme" reklamlarına tıklamayın.</p></div></div>
        <details class="pi-det"><summary>Sürücü kurulduktan sonra</summary><ul><li>Bilgisayarı yeniden başlatın; yazıcı Ayarlar → Yazıcılar listesinde görünür.</li><li>Varsayılan yazıcı yapmak için listede R-200'ü seçip "Varsayılan yap"a basın.</li><li>Test sayfası boş çıkıyorsa USB kablosunu başka bir porta takın.</li></ul></details>
        <details class="pi-det"><summary>Sık sorulanlar</summary><ul><li><b>Yazıcı çevrimdışı:</b> <a data-href="www.yazici-destek.com.tr/cevrimdisi">çevrimdışı çözüm sayfası</a>.</li><li><b>Çift taraflı yazdırma:</b> yazdırma penceresinde "Her iki yüze yazdır" seçeneği.</li><li><b>Mürekkep siparişi:</b> kartuş kodu R-200 için BK/C/M/Y 4'lü settir.</li></ul></details></div>`);
    },
    act(a, v, ctx, el) {
      if (a === 'yos') { ctx.state.yos = el.dataset.v; ctx.refresh(); }
    },
  },
  'www.super-hizlandirici.xyz': {
    name: 'Süper Hızlandırıcı', secure: false,
    render(path) {
      const sorun = hizlandiriciSayfa(path);
      if (sorun) return sorun;
      return page('!!! HIZLANDIR !!!', `<div class="scam"><h1>⚠ DİKKAT! Bilgisayarınız ÇOK YAVAŞ!</h1><p>Hemen “Hızlandırıcı”yı indirin, ödeme bilgilerinizi girin, bilgisayarınız 10 kat hızlansın!!!</p><div class="scam-btns"><button type="button" class="pi-ad red" data-ad="1">ŞİMDİ ÖDE VE HIZLANDIR</button></div><p class="scam-note">(Bu bir alıştırma sayfasıdır. Gerçekte böyle sayfalarda hiçbir şey indirmeyin, bilgi girmeyin.)</p></div>`, 'scam-bg');
    },
  },
  'www.bedava-hediye-kazan.xyz': {
    name: 'Hediye', secure: false,
    popup: true,
    render() {
      return page('TEBRİKLER!!!', `<div class="scam"><h1>🎁 TEBRİKLER! 1.000.000. ZİYARETÇİMİZ SİZSİNİZ!</h1><p>Yeni telefonunuzu kazanmak için kart bilgilerinizi girin. Kargo ücreti sadece 9,90 TL!</p><div class="scam-form"><input placeholder="Kart numarası" disabled><input placeholder="Son kullanma tarihi" disabled><input placeholder="CVV" disabled></div><p class="scam-note">(Alıştırma sayfasıdır. Gerçekte asla kart bilgisi girmeyin.)</p></div>`, 'scam-bg');
    },
  },
  'www.bankam.com.tr': {
    name: 'Bankam', secure: true,
    render() {
      return page('Bankam İnternet Şubesi', `<header class="bk-head">🏦 Bankam</header><div class="bk"><h1>İnternet Şubesi</h1><div class="bk-form"><input placeholder="T.C. Kimlik No" disabled><input placeholder="Şifre" disabled><button type="button" disabled>Giriş</button></div><p class="bk-note">🔒 Adres çubuğunda kilit işareti ve <b>bankam.com.tr</b> adresi var.<br>Bankanız sizden asla telefonla ya da SMS ile şifre istemez.</p></div>`);
    },
  },
  'www.turkiye-gov-giris.com': {
    name: 'e-Devlet (sahte)', secure: true,
    render() {
      return page('e-Devlet Kapısı: Giriş', `<header class="ed-head">🇹🇷 e-Devlet Kapısı</header><div class="bk"><h1>Hesabınızın süresi doldu! 24 saat içinde doğrulayın</h1><div class="bk-form"><input placeholder="T.C. Kimlik No" disabled><input placeholder="e-Devlet şifresi" disabled><input placeholder="Kart numarası" disabled><input placeholder="Son kullanma tarihi / CVV" disabled><button type="button" disabled>Doğrula</button></div>
        <p class="scam-note">(Alıştırma: bu sayfa SAHTEDİR. Görünüşü aynı, kilidi de var; ama adresi <b>turkiye-gov-giris.com</b>. Gerçek adres <b>turkiye.gov.tr</b>.)</p></div>`);
    },
  },
  'bankam.com.tr.hesap-dogrulama.xyz': {
    name: 'Bankam (sahte)', secure: true,
    render() {
      return page('Bankam İnternet Şubesi', `<header class="bk-head">🏦 Bankam</header><div class="bk"><h1>Güvenlik doğrulaması</h1><div class="bk-form"><input placeholder="Müşteri numarası" disabled><input placeholder="Şifre" disabled><input placeholder="SMS ile gelen kod" disabled><button type="button" disabled>Onayla</button></div>
        <p class="scam-note">(Alıştırma: bu sayfa SAHTEDİR. Adresin başında “bankam.com.tr” yazsa da site <b>hesap-dogrulama.xyz</b>\'nindir.)</p></div>`);
    },
  },
  'www.eski-forum.com': {
    name: 'Eski Forum', secure: false,
    render(path) {
      const sorun = forumSayfa(path);
      if (sorun) return sorun;
      return page('Hobi Forumu', `<header class="frm-head"><a class="frm-brand" data-href="www.eski-forum.com">💬 HobiForum.com</a><span>Bilgisayar &amp; Bahçecilik Topluluğu (Arşiv · 2008–2014)</span></header>
        <div class="frm-wrap">
          <div class="frm-titlebar"><h1>Forum Kategorileri ve Güncel Başlıklar</h1><span>Toplam 1.428 konu · Çevrimiçi: 6 misafir</span></div>
          <table class="frm-tbl">
            <tr><th>Başlık</th><th>Cevap</th><th>Son Mesaj</th></tr>
            <tr><td>🌱 <b>Domates fidesi ne zaman dikilir?</b><br><small>Bahçecilik · Yazan: bahcivan_kemal</small></td><td>42</td><td><small>14 Nis 2014</small></td></tr>
            <tr><td>🌷 <b>Lale soğanları için en iyi toprak</b><br><small>Bahçecilik · Yazan: ciceksever</small></td><td>17</td><td><small>03 Mar 2014</small></td></tr>
            <tr><td>🖨 <a data-href="www.eski-forum.com/yazici"><b>yazıcım çevrimdışı yazıyor ne yapayım??</b></a><br><small>Bilgisayar Yardım · Yazan: bilgisayarci_ahmet</small></td><td>37</td><td><small>02 Şub 2013</small></td></tr>
            <tr><td>🔊 <a data-href="www.eski-forum.com/ses"><b>sesim gitti, hoparlör çalışmıyor</b></a><br><small>Donanım · Yazan: murat_k</small></td><td>12</td><td><small>09 Oca 2010</small></td></tr>
          </table>
          <div class="frm-login"><b>Üye Girişi (Şifresiz HTTP Bağlantısı)</b>
            <div class="bk-form"><input placeholder="Kullanıcı adı" disabled><input placeholder="Şifre" disabled><button type="button" disabled>Üye girişi</button></div>
          </div>
          <p class="scam-note">Bu site <b>şifreli bağlantı (https)</b> kullanmıyor: adres çubuğunda “⚠ Güvenli değil” yazar. Okumak sorun değil, ama buraya şifre ya da kart bilgisi girmeyin.</p>
        </div>`, 'frm');
    },
  },
  [MEB_KURS.host]: {
    name: 'Millî Eğitim Bakanlığı', secure: true,
    render(path) {
      const head = `<div class="meb-topbar"><span>T.C. Millî Eğitim Bakanlığı Resmî İnternet Sitesi</span><span>☎ MEBİM: 444 0 632</span></div>
        <header class="meb-head"><a class="meb-brand" data-href="${MEB_KURS.host}">🇹🇷 <span><b>T.C. Millî Eğitim Bakanlığı</b><small>meb.gov.tr</small></span></a>
        <nav><a data-href="${MEB_KURS.host}" class="${path === '/' ? 'on' : ''}">Ana Sayfa</a><a data-href="${MEB_KURS.host}${MEB_KURS.path}" class="${path === MEB_KURS.path ? 'on' : ''}">Kurs Duyuruları</a><a data-href="www.turkiye.gov.tr">e-Devlet</a></nav></header>`;
      const foot = '<footer class="meb-foot"><span>© 2026 T.C. Millî Eğitim Bakanlığı · Atatürk Bulvarı No: 98 Bakanlıklar / Ankara</span><span>MEBİM 444 0 632</span></footer>';
      if (path === MEB_KURS.path) {
        return page('Bilgisayar İşletmenliği kurs duyurusu', `${head}<div class="ed meb-main">
          <div class="meb-crumb"><a data-href="${MEB_KURS.host}">Ana Sayfa</a> / <span>Duyurular</span></div>
          <span class="meb-badge">Hayat Boyu Öğrenme Genel Müdürlüğü</span>
          <h1>Bilgisayar İşletmenliği Kurs Duyurusu</h1>
          <p>Halk eğitimi merkezlerimizde bilgisayarı yeni kullanmaya başlayan yetişkinler için ücretsiz kurslar açılmıştır. İlk derste fareyle tıklama, klasör düzeni ve dosya açma çalışılır.</p>
          <div class="meb-dlbox">
            <div><h2>📄 İlk Dersin Materyali</h2><p>Başlangıç notunu PDF olarak indirip kendi hızınızda okuyabilirsiniz.</p></div>
            <button type="button" class="ed-btn" data-act="kurs-materyali">⬇ Başlangıç notunu indir (PDF)</button>
          </div>
          <p class="mut">Bu duyuru ve ders materyali Halk Eğitimi Merkezi katılımcıları için hazırlanmıştır.</p></div>${foot}`, 'meb');
      }
      return page('T.C. Millî Eğitim Bakanlığı', `${head}<section class="meb-hero"><div class="meb-hero-in"><span class="meb-badge">Hayat Boyu Öğrenme</span><h1>Herkes İçin, Her Yerde Eğitim</h1><p>Halk eğitimi merkezlerinde düzenlenen ücretsiz bilgisayar işletmenliği, el sanatları ve yabancı dil kurslarına e-Devlet üzerinden başvurabilirsiniz.</p><a class="ed-btn" data-href="${MEB_KURS.host}${MEB_KURS.path}">📢 Bilgisayar Kursu Duyurusu →</a></div></section>
        <div class="ed meb-main"><h2>Duyurular ve Kurslar</h2>
          <div class="ed-grid">
            <a class="ed-card" href="#" data-href="${MEB_KURS.host}${MEB_KURS.path}">💻 Bilgisayar İşletmenliği Kurs Duyurusu<small>Kurs bilgileri ve ilk ders başlangıç notu (PDF)</small></a>
            <div class="ed-card static">🎨 El Sanatları ve Kültür Kursları<small>İlçe halk eğitimi merkezlerinde yeni dönem kayıtları</small></div>
            <div class="ed-card static">🌐 Yabancı Dil Eğitimleri (A1–A2)<small>Ücretsiz yetişkin grupları · Başvuru: e-Yaygın</small></div>
          </div>
          <p class="meb-note">Hayat boyu öğrenme kurslarına <b>e-Devlet</b> (turkiye.gov.tr) üzerinden e-Yaygın sistemiyle başvurabilirsiniz.</p></div>${foot}`, 'meb');
    },
    act(action, values, ctx) {
      if (action === 'kurs-materyali' && ctx.loc.path === MEB_KURS.path) ctx.download(MEB_KURS.file, MEB_KURS.content);
    },
  },
  'www.bankam-guvenlik-giris.xyz': {
    name: 'Bankam (sahte)', secure: false,
    render() {
      return page('Bankam İnternet Şubesi', `<header class="bk-head fake">🏦 Bankam</header><div class="bk"><h1>Hesabınız bloke edildi! Hemen giriş yapın</h1><div class="bk-form"><input placeholder="T.C. Kimlik No" disabled><input placeholder="Şifre" disabled><input placeholder="Kart numarası" disabled><button type="button" disabled>Onayla</button></div><p class="scam-note">(Alıştırma: bu sayfa SAHTEDİR. Adres yanlış, kilit yok, aceleye getiriyor ve kart numarası istiyor.)</p></div>`);
    },
  },
};

Object.assign(SITES, GUNLUK_SITES, BULUT_SITE, MEDYA_SITES, HESAP_SITES, MESAJ_SITES, HIZMET_SITES, YZ_SITES, CANVA_SITES, ILOVEPDF_SITES, GFORMS_SITES, BELGE_SITES, BASVURU_SITES, AG_SITES, FOTO_SITES, HARITA_SITES, BANKA_SITES, KAMU_SITES, SOSYAL_SITES, SORUN_SITES, BUL_SITES);


// Adres çubuğunda arama sözcüğü: boşluk "+" olarak gösterilir (www.google.com/search?q=börek+tarifi)
export const encQ = (q) => String(q).replace(/%/g, '%25').replace(/\+/g, '%2B').replace(/&/g, '%26').replace(/ /g, '+');
export const decQ = (q) => { const t = String(q).replace(/\+/g, ' '); try { return decodeURIComponent(t); } catch { return t; } };

// Tarayıcının kendi sayfaları: Chrome'daki gibi chrome://history, chrome://extensions, chrome://settings
const CHROME_PAGES = { history: 'gecmis', downloads: 'indirilenler', extensions: 'uzantilar', settings: 'ayarlar', 'settings/cookies': 'cerezler' };
export const chromeName = (path) => Object.entries(CHROME_PAGES).find(([, v]) => '/' + v === path)?.[0] || path.slice(1);

// Adres çubuğuna yazılanı çözümler: site adresi mi, arama mı?
export function resolve(input) {
  let t = input.trim();
  if (!t) return null;
  const looksUrl = !/\s/.test(t) && (/\.[a-zçğıöşü]{2,}/i.test(t) || /^(tarayici|chrome):\/\//i.test(t) || /^(https?:\/\/)?\d{1,3}(\.\d{1,3}){3}(\/|$)/i.test(t));
  if (!looksUrl) return { host: SEARCH_HOST, path: '/search', q: t, search: true };
  const ch = t.match(/^(?:tarayici|chrome):\/\/+(.*)$/i);
  if (ch) { const k = ch[1].replace(/\/+$/, '').toLocaleLowerCase('tr'); return { host: 'tarayici', path: '/' + (CHROME_PAGES[k] || k), q: '' }; }
  t = t.replace(/^https?:\/\//i, '');
  const slash = t.indexOf('/');
  let host = (slash < 0 ? t : t.slice(0, slash)).toLocaleLowerCase('tr');
  let path = slash < 0 ? '/' : t.slice(slash) || '/';
  host = OLD_HOSTS[host] || host;
  if (!SITES[host] && SITES['www.' + host]) host = 'www.' + host;
  // Geçmişten ya da yer işaretlerinden gelen arama adresleri: www.google.com/search?q=börek+tarifi (eski: /ara?q=…)
  const m = path.match(/^(.*?)\?q=([^&]*)/);
  if (m) {
    const p = host === SEARCH_HOST && m[1] === '/ara' ? '/search' : m[1] || '/';
    return { host, path: p, q: decQ(m[2]), search: host === SEARCH_HOST && p === '/search' };
  }
  if (host === SEARCH_HOST && path === '/ara') path = '/';
  return { host, path, q: '' };
}
