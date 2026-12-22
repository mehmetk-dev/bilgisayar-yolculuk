import { OFFICE_SITES } from './siteler-ofis.js';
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

// Ortak satır içi SVG amblem ve editoryal haber kapakları (çevrimdışı, sıfır harici URL)
const ghCover = (i) => {
  if (i === 0) return `<img class="gh-img" src="${FOTOLAR.kis.src}" alt="Kış lastiği uygulaması">`;
  if (i === 1) return `<svg class="gh-img gh-svg" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="ghC1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f2f57"/><stop offset="1" stop-color="#1e6ba8"/></linearGradient></defs>
    <rect width="640" height="360" fill="url(#ghC1)"/>
    <circle cx="520" cy="80" r="130" fill="#38bdf8" opacity=".16"/><circle cx="110" cy="310" r="110" fill="#60a5fa" opacity=".14"/>
    <rect x="170" y="74" width="300" height="186" rx="14" fill="#0b1f38" stroke="#93c5fd" stroke-width="5"/>
    <rect x="188" y="92" width="264" height="150" rx="6" fill="#173b66"/>
    <rect x="210" y="114" width="120" height="16" rx="4" fill="#38bdf8"/>
    <rect x="210" y="142" width="210" height="10" rx="3" fill="#dbeafe" opacity=".8"/>
    <rect x="210" y="162" width="180" height="10" rx="3" fill="#dbeafe" opacity=".6"/>
    <rect x="210" y="182" width="140" height="10" rx="3" fill="#dbeafe" opacity=".45"/>
    <circle cx="408" cy="196" r="24" fill="#22c55e" opacity=".9"/>
    <path d="m397 196 8 8 15-16" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M132 272h376l-24 22H156Z" fill="#cbd5e1"/>
    <rect x="278" y="260" width="84" height="12" fill="#94a3b8"/>
    <rect x="40" y="34" width="132" height="28" rx="4" fill="#dc2626"/>
    <text x="106" y="53" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="800" fill="#fff">ÜCRETSİZ KURS</text>
  </svg>`;
  if (i === 2) return `<svg class="gh-img gh-svg" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="ghC2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b0712"/><stop offset="55%" stop-color="#7f1d1d"/><stop offset="100%" stop-color="#1e1b2e"/></linearGradient></defs>
    <rect width="640" height="360" fill="url(#ghC2)"/>
    <g stroke="#fca5a5" stroke-opacity=".12" stroke-width="1.5">
      <path d="M0 72h640M0 144h640M0 216h640M0 288h640M160 0v360M320 0v360M480 0v360"/>
    </g>
    <path d="M320 56 420 96v90c0 68-42 108-100 130-58-22-100-62-100-130V96Z" fill="#0f172a" stroke="#f87171" stroke-width="6"/>
    <rect x="278" y="162" width="84" height="68" rx="10" fill="#facc15"/>
    <path d="M294 162v-22a26 26 0 0 1 52 0v22" fill="none" stroke="#facc15" stroke-width="10" stroke-linecap="round"/>
    <circle cx="320" cy="192" r="9" fill="#0f172a"/><rect x="316" y="196" width="8" height="18" rx="3" fill="#0f172a"/>
    <rect x="44" y="34" width="142" height="28" rx="4" fill="#ef4444"/>
    <text x="115" y="53" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="800" fill="#fff">GÜVENLİK UYARISI</text>
  </svg>`;
  if (i === 3) return `<svg class="gh-img gh-svg" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="ghC3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d4739"/><stop offset="1" stop-color="#15803d"/></linearGradient></defs>
    <rect width="640" height="360" fill="url(#ghC3)"/>
    <circle cx="540" cy="90" r="120" fill="#fde047" opacity=".14"/>
    <path d="M90 156 122 86h396l32 70Z" fill="#dc2626"/>
    <path d="M122 86h66l-16 70H90Zm132 0h66l-8 70h-74Zm132 0h66l8 70h-74Z" fill="#fff7ed"/>
    <rect x="116" y="156" width="408" height="148" fill="#064e3b" opacity=".5"/>
    <rect x="116" y="240" width="408" height="58" rx="6" fill="#fef3c7"/>
    <circle cx="195" cy="222" r="24" fill="#ef4444"/><circle cx="240" cy="224" r="21" fill="#f97316"/>
    <circle cx="310" cy="220" r="26" fill="#84cc16"/><circle cx="362" cy="223" r="22" fill="#facc15"/>
    <circle cx="436" cy="221" r="25" fill="#fb923c"/><circle cx="478" cy="226" r="19" fill="#ef4444"/>
    <rect x="44" y="34" width="118" height="28" rx="4" fill="#f59e0b"/>
    <text x="103" y="53" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="800" fill="#111827">EKONOMİ</text>
  </svg>`;
  return `<svg class="gh-img gh-svg" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="ghC4" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0a2e1a"/><stop offset="1" stop-color="#15803d"/></linearGradient></defs>
    <rect width="640" height="360" fill="url(#ghC4)"/>
    <g fill="#fff" opacity=".12"><rect x="0" y="0" width="64" height="360"/><rect x="128" y="0" width="64" height="360"/><rect x="256" y="0" width="64" height="360"/><rect x="384" y="0" width="64" height="360"/><rect x="512" y="0" width="64" height="360"/></g>
    <g stroke="#fff" stroke-opacity=".55" stroke-width="4" fill="none">
      <rect x="44" y="42" width="552" height="276" rx="4"/>
      <line x1="320" y1="42" x2="320" y2="318"/>
      <circle cx="320" cy="180" r="56"/>
      <rect x="44" y="114" width="76" height="132"/>
      <rect x="520" y="114" width="76" height="132"/>
    </g>
    <circle cx="320" cy="180" r="32" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/>
    <path d="m320 158 14 10-5 17h-18l-5-17Z" fill="#0f172a"/>
    <rect x="44" y="20" width="94" height="26" rx="4" fill="#0284c7"/>
    <text x="91" y="38" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="800" fill="#fff">SPOR</text>
  </svg>`;
};

const GH_LOGO = `<svg class="gh-logosvg" viewBox="0 0 40 40" width="38" height="38" aria-hidden="true">
  <rect width="40" height="40" rx="8" fill="#dc2626"/>
  <circle cx="20" cy="20" r="12" fill="none" stroke="#fff" stroke-width="2" opacity=".45"/>
  <text x="20" y="26" text-anchor="middle" font-family="Georgia,serif" font-size="17" font-weight="900" fill="#fff" letter-spacing="-1">GH</text>
</svg>`;

const LT_LOGO = `<svg viewBox="0 0 36 36" width="32" height="32" aria-hidden="true">
  <circle cx="18" cy="18" r="17" fill="#fff" opacity=".18"/>
  <path d="M12 22c-3 0-4.5-2.2-4.5-4.3a4.5 4.5 0 0 1 5.2-4.4 5.8 5.8 0 0 1 10.6 0 4.5 4.5 0 0 1 5.2 4.4c0 2.1-1.5 4.3-4.5 4.3Z" fill="#fff"/>
  <rect x="11" y="22" width="14" height="5" rx="1.5" fill="#fde68a"/>
</svg>`;

const UF_LOGO = `<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
  <rect x="3" y="8" width="26" height="18" rx="4" fill="#fff"/>
  <path d="M11 8l2-3h6l2 3Z" fill="#fff"/>
  <circle cx="16" cy="17" r="5.5" fill="#0f766e"/>
  <circle cx="16" cy="17" r="2.6" fill="#5eead4"/>
</svg>`;

const PI_LOGO = `<svg viewBox="0 0 34 34" width="30" height="30" aria-hidden="true">
  <rect width="34" height="34" rx="8" fill="#10b981"/>
  <path d="M17 8v12m0 0-5-5m5 5 5-5M9 24h16" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const YD_LOGO = `<svg viewBox="0 0 34 34" width="30" height="30" aria-hidden="true">
  <rect width="34" height="34" rx="8" fill="#0284c7"/>
  <path d="M10 13V8h14v5M8 14h18a2 2 0 0 1 2 2v7h-4M10 23H6v-7a2 2 0 0 1 2-2" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/>
  <rect x="10" y="19" width="14" height="8" rx="1" fill="#fff"/>
</svg>`;

const MEB_EMBLEM = `<svg class="meb-emblem" viewBox="0 0 48 48" width="42" height="42" aria-hidden="true">
  <circle cx="24" cy="24" r="22" fill="#991b1b" stroke="#fde68a" stroke-width="2.2"/>
  <circle cx="24" cy="24" r="18" fill="none" stroke="#ffffff" stroke-width="1" opacity=".65"/>
  <path d="M24 31c-4-3-8.5-3.4-12-2.2V17c3.5-1.2 8-.8 12 2.2 4-3 8.5-3.4 12-2.2v11.8c-3.5-1.2-8-.8-12 2.2Z" fill="#fff"/>
  <line x1="24" y1="19.2" x2="24" y2="31" stroke="#b91c1c" stroke-width="1.5"/>
  <polygon points="24,8 25.3,11.6 29,11.6 26,13.8 27.1,17.2 24,15 20.9,17.2 22,13.8 19,11.6 22.7,11.6" fill="#fde68a"/>
</svg>`;

const EDEVLET_FAKE_LOGO = `<svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true">
  <circle cx="20" cy="20" r="19" fill="#e11d48"/>
  <circle cx="18" cy="20" r="9.5" fill="#fff"/>
  <circle cx="20.6" cy="20" r="7.6" fill="#e11d48"/>
  <polygon points="28,15.5 29.2,18.8 32.7,18.8 29.9,20.8 30.9,24.1 28,22.1 25.1,24.1 26.1,20.8 23.3,18.8 26.8,18.8" fill="#fff"/>
</svg>`;

const BANKAM_LOGO = `<svg viewBox="0 0 36 36" width="32" height="32" aria-hidden="true">
  <rect width="36" height="36" rx="9" fill="#1d4ed8"/>
  <path d="M18 7 8 12v2h20v-2L18 7ZM10 17v9m5.3-9v9m5.4-9v9M26 17v9M7 28h22" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
</svg>`;

export const SITES = {
  ...OFFICE_SITES,
  [SEARCH_HOST]: googleSite({ SEARCH_HOST, RESULTS, AD, AD_DEVLET, PHOTOS, sorunSonuc, getSites: () => SITES, HARITA_HOST, GUN_HOST: 'www.gunun-haberleri.com.tr' }),
  'www.lezzetli-tarifler.com.tr': {
    name: 'Lezzetli Tarifler', secure: true,
    render(path, q, ctx) {
      const r = this.body(path, q, ctx);
      const hasChoice = (ctx?.webData.cookies || []).some((c) => c.site === 'lezzetli-tarifler.com.tr' && c.name === 'tercihler');
      const ban = ctx && !hasChoice ? `<div class="ck-banner"><b>🍪 Çerezleri kullanıyoruz</b><p>Size daha iyi hizmet vermek ve reklam göstermek için çerez kullanıyoruz.</p><div><button type="button" class="ed-btn small" data-act="ck" data-v="all">Tümünü kabul et</button><button type="button" class="ed-btn small ghost" data-act="ck" data-v="need">Yalnızca gerekli olanlar</button></div></div>` : '';
      return { ...r, html: r.html.replace(/^<div class="wp[^"]*">/, (m) => m + ban) };
    },
    body(path, q, ctx) {
      const st = ctx?.state || {};
      const head = `<header class="lt-head">
        <a class="lt-brand" data-href="www.lezzetli-tarifler.com.tr">${LT_LOGO}<span><b>Lezzetli Tarifler</b><small>Ev yapımı denenmiş tarifler</small></span></a>
        <nav><a data-href="www.lezzetli-tarifler.com.tr">Ana sayfa</a><a data-href="www.lezzetli-tarifler.com.tr/borek">Börek</a><a data-href="www.lezzetli-tarifler.com.tr/mercimek">Çorba</a></nav>
        <form class="lt-search" data-act="tsearch"><input name="q" value="${esc(st.tq || '')}" placeholder="Tarif ara (ör. çorba)" autocomplete="off" aria-label="Tarif ara"><button aria-label="Ara">🔍</button></form></header>`;
      const foot = `<footer class="lt-foot"><span>© 2026 Lezzetli Tarifler · Her gün yeni denenmiş tarifler</span><span>Afiyet olsun!</span></footer>`;
      if (path === '/borek') {
        const ek = st.comments || [];
        const yorumlar = [['Fatma H.', 'Tarif harika oldu, ailecek bayıldık.'], ['Mehmet K.', 'Peyniri biraz fazla koydum, çok güzel oldu.'], ['Zeynep A.', 'Susam yerine çörek otu da yakışıyor.'], ...ek.map((c) => [c.ad, c.text])];
        return page('Ispanaklı Börek Tarifi', `${head}<article class="lt lt-det">
          <div class="lt-crumb"><a data-href="www.lezzetli-tarifler.com.tr">Tarifler</a> / <span>Börek</span></div>
          <h1>Ispanaklı Börek</h1>
          <div class="lt-hero2">
            <img class="lt-img" src="${FOTOLAR.borek.src}" alt="Ispanaklı börek dilimleri">
            <div class="lt-stats">
              <div><small>Hazırlık</small><b>30 dk</b></div>
              <div><small>Pişirme</small><b>40 dk</b></div>
              <div><small>Porsiyon</small><b>8 kişilik</b></div>
              <div><small>Kategori</small><b>Börek</b></div>
            </div>
          </div>
          <p class="lt-meta">Hazırlık: 30 dk · Pişirme: 40 dk · 8 kişilik · Kategori: Börek</p>
          <div class="lt-cols">
            <section class="lt-ing"><h2>Malzemeler</h2><ul><li>5 adet yufka</li><li>1 bağ ıspanak</li><li>1 adet soğan</li><li>200 g beyaz peynir</li><li>2 yumurta</li><li>1 su bardağı süt</li><li>Yarım su bardağı sıvı yağ</li><li>Tuz, karabiber, susam</li></ul></section>
            <section class="lt-steps"><h2>Nasıl yapılır?</h2><ol>${BOREK_STEPS.map((s) => `<li>${s}</li>`).join('')}</ol></section>
          </div>
          <div class="lt-tip"><h2>Püf noktaları</h2><p>Yufkaları buruşturarak dizerseniz börek daha kabarık olur. Ispanağın suyunu iyice çekmezseniz börek hamur kalabilir.</p></div>
          <section class="lt-comms"><h2>Yorumlar (${yorumlar.length})</h2>${yorumlar.map(([a, t]) => `<div class="lt-c"><span class="lt-cav">${esc(a[0] || 'U')}</span><div><b>${esc(a)}</b><p>${esc(t)}</p></div></div>`).join('')}
          <form class="lt-cform" data-act="tyorum"><b>Yorum yazın</b><label>Adınız<input name="ad" maxlength="30" autocomplete="off" value="${esc(st.cad || '')}"></label><label>Yorumunuz<textarea name="text" rows="2" maxlength="200" placeholder="Tarifi denediyseniz nasıl oldu?"></textarea></label><button class="ed-btn small">Yorumu gönder</button></form></section>
          <div class="lt-end" data-end="1">🎉 Sayfanın sonuna geldiniz!<br>Gizli kelime: <b>AFİYET</b></div></article>${foot}`, 'lt-site');
      }
      if (path === '/mercimek') {
        return page('Mercimek Çorbası', `${head}<article class="lt lt-det">
          <div class="lt-crumb"><a data-href="www.lezzetli-tarifler.com.tr">Tarifler</a> / <span>Çorba</span></div>
          <h1>Mercimek Çorbası</h1>
          <div class="lt-hero2">
            <img class="lt-img" src="${FOTOLAR.mercimek.src}" alt="Mercimek çorbası">
            <div class="lt-stats">
              <div><small>Hazırlık</small><b>10 dk</b></div>
              <div><small>Pişirme</small><b>25 dk</b></div>
              <div><small>Porsiyon</small><b>4 kişilik</b></div>
              <div><small>Kategori</small><b>Çorba</b></div>
            </div>
          </div>
          <p class="lt-meta">Hazırlık: 10 dk · Pişirme: 25 dk · 4 kişilik · Kategori: Çorba</p>
          <div class="lt-cols">
            <section class="lt-ing"><h2>Malzemeler</h2><ul><li>1 su bardağı kırmızı mercimek</li><li>1 adet soğan</li><li>1 adet havuç</li><li>1 yemek kaşığı un</li><li>2 yemek kaşığı tereyağı</li><li>6 su bardağı su</li><li>Tuz, limon</li></ul></section>
            <section class="lt-steps"><h2>Nasıl yapılır?</h2><ol><li>Mercimeği yıkayın; soğan ve havucu doğrayın.</li><li>Tereyağında unu kokusu çıkana kadar kavurun.</li><li>Mercimek, soğan, havuç ve suyu ekleyip 25 dakika pişirin.</li><li>Blenderdan geçirin, tuzunu ayarlayın.</li><li>Limon sıkarak servis yapın.</li></ol></section>
          </div>
          <div class="lt-tip"><h2>Püf noktaları</h2><p>Çorba koyu olursa biraz kaynar su ekleyin; blenderdan geçirmeden önce ılınmasını bekleyin.</p></div></article>${foot}`, 'lt-site');
      }
      const cats = [['all', 'Tümü'], ['borek', 'Börek'], ['corba', 'Çorba']];
      const cat = st.tcat || 'all';
      const qw = (st.tq || '').toLocaleLowerCase('tr').trim();
      const list = TARIFS.filter((t) => (cat === 'all' || t.cat === cat) && (!qw || t.name.toLocaleLowerCase('tr').includes(qw)));
      return page('Lezzetli Tarifler', `${head}<div class="lt-home">
        <div class="lt-banner"><div><span class="lt-kicker">Günün Seçkisi</span><h1>Bugün ne pişirsek?</h1><p>Adım adım anlatımlı, evde kolayca deneyebileceğiniz geleneksel tarifler.</p></div></div>
        <div class="lt-cats">${cats.map(([k, n]) => `<button type="button" class="${cat === k ? 'on' : ''}" data-act="tcat" data-v="${k}">${n}</button>`).join('')}</div>
        <div class="lt-grid">${list.map((t) => `<a class="lt-card" data-href="www.lezzetli-tarifler.com.tr/${t.id}"><div class="lt-cimg"><img src="${FOTOLAR[t.img].src}" alt="${esc(t.name)}"><span>${t.cat === 'borek' ? 'Börek' : 'Çorba'}</span></div><div class="lt-cbody"><b>${esc(t.name)}</b><small>${t.meta}</small></div></a>`).join('') || '<p class="mut">Aradığınız tarif bulunamadı. Başka bir kelime deneyin ya da kategoriyi değiştirin.</p>'}</div></div>${foot}`, 'lt-site');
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
      const dlIcon = '<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3v9m0 0-3.5-3.5M10 12l3.5-3.5M4 16h12"/></svg>';
      return page('Ücretsiz Fotoğraflar', `<header class="uf-head" style="--uf-bg:url('${FOTOLAR.kapadokya.src}')">
        <div class="uf-top"><span class="uf-brand">${UF_LOGO}<b>Ücretsiz Fotoğraflar</b></span><span class="uf-lic">✓ Telif ücreti yok</span></div>
        <div class="uf-hero-in"><h1>İlham veren yüksek kaliteli fotoğraflar</h1><p>Ödev, sunu ve duvar kâğıdı için indirip dilediğiniz gibi kullanabilirsiniz.</p>
          <form class="uf-search" data-act="usearch"><input name="q" value="${esc(st.uq || '')}" placeholder="Fotoğraf ara (ör. manzara, kedi, orman)" autocomplete="off" aria-label="Fotoğraf ara"><button>Ara</button></form>
        </div></header>
        <p class="uf-tip">Bir fotoğrafı kaydetmek için üzerine <b>sağ tıklayın</b> ve “Resmi farklı kaydet”i seçin ya da altındaki <b>İndir</b> düğmesini kullanın. Bütün fotoğraflar <b>ücretsiz lisanslıdır</b>.</p>
        <div class="uf-cats">${cats.map(([k, n]) => `<button type="button" class="${cat === k ? 'on' : ''}" data-act="ucat" data-v="${k}">${n}</button>`).join('')}</div>
        <div class="uf-grid">${list.map(([id, p]) => `<figure class="uf-card"><div class="uf-pic"><img src="${pictureURL(photoContent(id))}" alt="${p.title}" data-photo="${id}"></div><figcaption><div><b>${p.title}</b><small>${p.cat === 'manzara' ? 'Manzara' : p.cat === 'doga' ? 'Doğa' : 'Hayvanlar'} · JPG</small></div><button type="button" data-download="${p.name}" data-photo="${id}">${dlIcon} İndir</button></figcaption></figure>`).join('') || '<p class="mut">Fotoğraf bulunamadı. Başka bir kelime deneyin ya da kategoriyi değiştirin.</p>'}</div>`, 'uf-site');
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
      const reklam = ilgi ? `<div class="ad gh-ad"><span class="gh-ad-txt">🎯 <b>Size özel:</b> ${esc(ilgi.interest)} bugün %20 indirimli!</span><small>Reklam · “az önce baktığınız ürün”</small></div>` : '<div class="ad gh-ad"><span class="gh-ad-txt">📣 <b>Yeni sezon ürünleri</b> mağazalarda!</span><small>Reklam · herkese aynı</small></div>';
      const m = path.match(/^\/haber\/(\d)/);
      const cat = ctx?.state?.hcat || 'all';
      const head = `<div class="gh-finbar">
          <div class="gh-fin"><span>USD <b>34,82</b> <em class="up">▲</em></span><span>EUR <b>37,15</b> <em class="up">▲</em></span><span>ALTIN <b>3.045 ₺</b> <em class="up">▲</em></span><span>BIST 100 <b>9.840</b> <em class="dn">▼</em></span></div>
          <span class="gh-date">15 Aralık 2026 · Salı · İstanbul 14°</span>
        </div>
        <header class="gh-head">
          <a class="gh-brand" data-href="www.gunun-haberleri.com.tr">${GH_LOGO}<span><b>Günün Haberleri</b><small>Türkiye ve Dünyadan Güvenilir Haber Portalı</small></span></a>
          <nav><a data-href="www.gunun-haberleri.com.tr" class="${!m && cat === 'all' ? 'on' : ''}">SON DAKİKA</a><a data-href="www.gunun-haberleri.com.tr/haber/0">GÜNDEM</a><a data-href="www.gunun-haberleri.com.tr/haber/3">EKONOMİ</a><a data-href="www.gunun-haberleri.com.tr/haber/4">SPOR</a><a data-href="www.gunun-haberleri.com.tr/haber/1">YAŞAM</a><a data-href="www.gunun-haberleri.com.tr/haber/2">TEKNOLOJİ</a></nav>
        </header>
        <div class="gh-topbar"><span class="gh-brk">SON DAKİKA</span><span class="gh-tick"><b>09.15</b> Belediyeden ücretsiz bilgisayar kursu kayıtları açıldı <i>·</i> <b>07.40</b> Kış lastiği denetimleri yarın başlıyor</span></div>`;
      const foot = `<footer class="gh-foot"><div class="gh-fgrid"><div><b>Günün Haberleri</b><p>Bağımsız, hızlı ve doğrulanmış günlük haber merkezi. Gündem, ekonomi, spor ve yaşam haberleri.</p></div><div><b>Kategoriler</b><p>Gündem · Ekonomi · Spor · Yaşam · Teknoloji</p></div><div><b>Kurumsal</b><p>Künye · Yayın İlkeleri · İletişim: haber@gunun-haberleri.com.tr</p></div></div><div class="gh-fbot"><span>© 2026 Günün Haberleri · Tüm hakları saklıdır.</span><span>Eğitim amaçlı çevrimdışı haber portalı</span></div></footer>`;
      if (m) {
        const i = +m[1] || 0;
        const n = GH_NEWS[i] || GH_NEWS[0];
        const diger = GH_NEWS.map((x, k) => [x, k]).filter(([, k]) => k !== i).slice(0, 3);
        return page(n.t, `${head}<div class="gh-wrap">${reklam}<article class="gh gh-art">
          <div class="gh-crumb"><a data-href="www.gunun-haberleri.com.tr">Ana Sayfa</a> / <span>${n.cat}</span></div>
          <span class="gh-cat">${n.cat}</span>
          <h1>${n.t}</h1>
          <p class="gh-lead">${n.lead}</p>
          <div class="gh-metabar"><span class="gh-meta">🕒 ${n.time} · ✍️ ${n.muhabir} · 2 dk okuma</span><span class="gh-share"><i>Paylaş:</i><span>in</span><span>f</span><span>X</span></span></div>
          <figure class="gh-afig">${ghCover(i)}<figcaption>Fotoğraf / Görsel: Günün Haberleri · ${n.cat}</figcaption></figure>
          <div class="gh-body">${n.body.map((p) => `<p>${p}</p>`).join('')}</div>
          <a class="gh-back-list" data-href="www.gunun-haberleri.com.tr">← Haber listesine dön</a><section class="gh-more"><h3>Diğer Haberler</h3><div class="gh-rel">${diger.map(([x, k]) => `<a class="gh-rcard" data-href="www.gunun-haberleri.com.tr/haber/${k}"><div class="gh-rth">${ghCover(k)}</div><div class="gh-rtxt"><span class="gh-cat">${x.cat}</span><b>${x.t}</b><small>${x.time}</small></div></a>`).join('')}</div></section>
        </article></div>${foot}`, 'gh-site');
      }
      const list = GH_NEWS.map((n, i) => [n, i]).filter(([n]) => cat === 'all' || n.cat === cat);
      const hero = list[0];
      const rest = list.slice(1);
      const mostRead = GH_NEWS.map((n, i) => `<a class="gh-mr" data-href="www.gunun-haberleri.com.tr/haber/${i}"><span class="gh-mrnum">${i + 1}</span><div><small>${n.cat} · ${n.time}</small><b>${n.t}</b></div></a>`).join('');
      return page('Günün Haberleri', `${head}<div class="gh-wrap">${reklam}<div class="gh" style="--winter:url('${FOTOLAR.kis.src}')">
        <div class="gh-cats">${[['all', 'Tümü'], ['Gündem', 'Gündem'], ['Ekonomi', 'Ekonomi'], ['Spor', 'Spor']].map(([k, n]) => `<button type="button" class="${cat === k ? 'on' : ''}" data-act="hcat" data-v="${k}" aria-pressed="${cat === k}">${n}</button>`).join('')}</div>
        <div class="gh-leadrow">
          ${hero ? `<a class="gh-item gh-hero" data-story="${hero[1]}" data-href="www.gunun-haberleri.com.tr/haber/${hero[1]}"><div class="gh-hero-media">${ghCover(hero[1])}</div><div class="gh-hero-scrim"><span class="gh-cat">${hero[0].cat}</span><b>${hero[0].t}</b><small>${hero[0].lead}</small><small class="gh-time">🕒 ${hero[0].time} · ${hero[0].muhabir}</small></div></a>` : ''}
          <aside class="gh-side"><div class="gh-sidetit">Çok Okunanlar / Son Dakika</div>${mostRead}</aside>
        </div>
        <div class="gh-grid">${rest.map(([n, i]) => `<a class="gh-item gh-card" data-story="${i}" data-href="www.gunun-haberleri.com.tr/haber/${i}"><div class="gh-cth">${ghCover(i)}<span class="gh-cat">${n.cat}</span></div><div class="gh-cbody"><b>${n.t}</b><small>${n.lead}</small><small class="gh-time">🕒 ${n.time} · ${n.muhabir}</small></div></a>`).join('')}</div>
        ${!list.length ? '<p class="mut">Bu kategoride bugün haber yok.</p>' : ''}
      </div></div>${foot}`, 'gh-site');
    },
    act(a, v, ctx, el) {
      if (a === 'hcat') { ctx.state.hcat = el.dataset.v; ctx.refresh(); }
    },
  },
  'www.program-indir.com.tr': {
    name: 'Program İndir', secure: true,
    render(path) {
      const head = `<header class="pi-head"><a class="pi-brand" data-href="www.program-indir.com.tr">${PI_LOGO}<span><b>Program İndir</b><small>Güvenli Yazılım Rehberi</small></span></a><nav><a data-href="www.program-indir.com.tr">Ana sayfa</a><a data-href="www.program-indir.com.tr/resim-gosterici">Popüler</a></nav></header>`;
      const adBox = (txt, cls = '') => `<button type="button" class="pi-ad ${cls}" data-ad="1">${txt}</button>`;
      if (path === '/resim-gosterici') {
        return page('Resim Gösterici indir', `${head}<div class="pi pi-page">
          ${adBox('⬇⬇ HEMEN İNDİR ⬇⬇<small>Hızlı indirme yöneticisi (Reklam)</small>', 'big')}
          <div class="pi-card pi-verified"><div class="pi-ic"><img src="${FOTOLAR['deniz-manzarasi'].src}" alt=""></div><div class="pi-info"><span class="pi-vbadge">✔ Doğrulanmış Yayıncı</span><h1>Resim Gösterici 2.4</h1><p>Fotoğraflarınızı açmak, büyütmek ve döndürmek için ücretsiz program.</p>
          <p class="pi-meta">Yayıncı: <b>Örnek Yazılım A.Ş.</b> ✔ doğrulanmış · Boyut: 12 MB · Lisans: Ücretsiz · Windows 10/11 · Sürüm tarihi: 12.10.2026 · 1,4 milyon indirme</p>
          <div class="pi-dlgrid"><span><small>Boyut</small><b>12 MB</b></span><span><small>Lisans</small><b>Ücretsiz</b></span><span><small>Sistem</small><b>Windows 10/11</b></span><span><small>Sürüm</small><b>2.4 (12.10.2026)</b></span></div>
          <a class="pi-real" data-download="ResimGosterici_Kurulum.exe">Resim Gösterici'yi indir (12 MB)</a>
          <p class="pi-safe">🔒 Güvenli indirme: gerçek düğme, programın adını ve boyutunu yazar; yayıncı bellidir. İndirme bitince Dosya Gezgini → İndirilenler'de dosyayı görürsünüz.</p></div></div>
          <details class="pi-det"><summary>Sürüm geçmişi ve sistem gereksinimleri</summary><ul><li>2.4 (12.10.2026): HEIC desteği, hız iyileştirmeleri.</li><li>2.3 (02.06.2026): döndürme ve yeniden boyutlandırma.</li><li>2.2 (15.01.2026): ilk kararlı sürüm.</li><li>Gereksinim: Windows 10/11, 200 MB boş disk, 2 GB RAM.</li></ul></details>
          <div class="pi-adrow">${adBox('▶ İNDİR (Ücretsiz)<small>Sponsorlu</small>', 'green')}${adBox('⚠ Bilgisayarınızda 3 sorun bulundu! Şimdi onarın<small>Reklam</small>', 'red')}</div>
          <p class="pi-note">Yukarıdaki ve aşağıdaki büyük renkli düğmeler <b>reklamdır</b>: programla ilgisi yoktur. Gerçek indirme bağlantısı, program kartının içindeki yazılı bağlantıdır.</p></div>`, 'pi-site');
      }
      return page('Program İndir', `${head}<div class="pi pi-page"><h1>Popüler programlar</h1>
        <a class="pi-row pi-live" data-href="www.program-indir.com.tr/resim-gosterici"><span class="pi-ric">🌄</span><div><b>Resim Gösterici</b><small>Fotoğraf görüntüleyici · 12 MB · ✔ doğrulanmış yayıncı</small></div><em>İncele →</em></a>
        <div class="pi-row pi-soon"><span class="pi-ric">🎵</span><div><b>Müzik Çalar</b><small>yakında</small></div></div>
        <div class="pi-row pi-soon"><span class="pi-ric">📕</span><div><b>PDF Okuyucu</b><small>yakında</small></div></div>
        ${adBox('🚀 Bilgisayarınızı hızlandırın! <small>Sponsorlu reklam</small>')}
        <div class="pi-card"><div class="pi-ic shield">🛡</div><div><h2>İndirmeden önce üç kontrol</h2><ol class="pi-check"><li>Adres çubuğundaki site adı, aradığınız programın <b>resmî sitesi</b> mi?</li><li>İndirme düğmesi programın <b>adını ve boyutunu</b> yazıyor mu, yoksa "HEMEN İNDİR" diye bağırıyor mu?</li><li>Yayıncı adı belli mi? Bilinmeyen yayıncının .exe dosyasını çalıştırmayın.</li></ol></div></div></div>`, 'pi-site');
    },
  },
  'www.yazici-destek.com.tr': {
    name: 'Yazıcı Destek', secure: true,
    render(path, q, ctx) {
      const sorun = yaziciSayfa(path);
      if (sorun) return sorun;
      const head = `<header class="pi-head yd-head"><a class="pi-brand" data-href="www.yazici-destek.com.tr/r-200">${YD_LOGO}<span><b>Yazıcı Destek</b><small>Resmî Üretici Portalı</small></span></a><nav><a data-href="www.yazici-destek.com.tr/r-200" class="${path === '/' || path === '/r-200' ? 'on' : ''}">Sürücüler</a><a data-href="www.yazici-destek.com.tr/cevrimdisi">Çevrimdışı sorunu</a><a data-href="www.yazici-destek.com.tr/kilavuz" class="${path === '/kilavuz' ? 'on' : ''}">Kılavuz</a></nav></header>`;
      if (path === '/kilavuz') {
        return page('R-200 Kullanım Kılavuzu', `${head}<div class="pi pi-page"><article class="lt yd-doc"><h1>Renkli Yazıcı R-200 · Hızlı başlangıç</h1>
          <h2>Kurulum</h2><ol><li>Yazıcıyı USB kablosuyla bilgisayara bağlayın ve açın.</li><li>Sürücüyü indirip çalıştırın; kurulum yazıcıyı kendiliğinden bulur.</li><li>Test sayfası yazdırın: Ayarlar → Yazıcılar → R-200 → Test sayfası.</li></ol>
          <h2>Sık karşılaşılanlar</h2><ul><li>Yazıcı "Çevrimdışı" görünüyorsa <a data-href="www.yazici-destek.com.tr/cevrimdisi">bu sayfaya</a> bakın.</li><li>Kâğıt sıkışmasında kapağı açıp kâğıdı <b>yavaşça, yırtmadan</b> çekin.</li><li>Soluk çıktı: mürekkep düzeyini yazılımın durum penceresinden kontrol edin.</li></ul>
          <p class="pi-note">Bu kılavuz alıştırma için hazırlanmıştır; gerçek yazıcınızın kılavuzu üreticinin sitesindedir.</p></article></div>`, 'yd');
      }
      const os = ctx?.state?.yos || 'Windows 11';
      return page('R-200 Sürücüleri', `${head}<div class="pi pi-page"><div class="pi-card yd-card"><div class="pi-ic yd-ic">${YD_LOGO}</div><div class="pi-info"><span class="pi-vbadge yd">✔ Resmî İmzalı Sürücü</span><h1>Renkli Yazıcı R-200</h1><p>Sürücü (driver): yazıcının bilgisayarla anlaşmasını sağlayan programdır.</p>
        <p class="pi-meta">Sürüm 3.1 · 64 bit · 25 MB · Yayın: 05.09.2026 · İmzalı sürücü ✔</p>
        <p class="pi-os">İşletim sisteminiz: ${['Windows 11', 'Windows 10'].map((o) => `<button type="button" class="pi-osbtn ${o === os ? 'on' : ''}" data-act="yos" data-v="${o}">${o}</button>`).join('')}</p>
        <a class="pi-real yd-btn" data-download="R200_Surucu.exe">Sürücüyü indir (25 MB)</a>
        <p class="pi-safe">🔒 Resmî destek sitesi: adres <b>yazici-destek.com.tr</b>. Sürücüyü yalnızca üreticinin sitesinden indirin; "sürücü güncelleme" reklamlarına tıklamayın.</p></div></div>
        <details class="pi-det"><summary>Sürücü kurulduktan sonra</summary><ul><li>Bilgisayarı yeniden başlatın; yazıcı Ayarlar → Yazıcılar listesinde görünür.</li><li>Varsayılan yazıcı yapmak için listede R-200'ü seçip "Varsayılan yap"a basın.</li><li>Test sayfası boş çıkıyorsa USB kablosunu başka bir porta takın.</li></ul></details>
        <details class="pi-det"><summary>Sık sorulanlar</summary><ul><li><b>Yazıcı çevrimdışı:</b> <a data-href="www.yazici-destek.com.tr/cevrimdisi">çevrimdışı çözüm sayfası</a>.</li><li><b>Çift taraflı yazdırma:</b> yazdırma penceresinde "Her iki yüze yazdır" seçeneği.</li><li><b>Mürekkep siparişi:</b> kartuş kodu R-200 için BK/C/M/Y 4'lü settir.</li></ul></details></div>`, 'yd');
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
      return page('!!! HIZLANDIR !!!', `<div class="scam"><div class="scam-bar">⚠ SİSTEM PERFORMANS UYARISI · DURUM: KRİTİK</div><h1>⚠ DİKKAT! Bilgisayarınız ÇOK YAVAŞ!</h1><div class="scam-meter"><div style="width:94%">SİSTEM RİSKİ %94</div></div><p>Hemen “Hızlandırıcı”yı indirin, ödeme bilgilerinizi girin, bilgisayarınız 10 kat hızlansın!!!</p><div class="scam-btns"><button type="button" class="pi-ad red" data-ad="1">ŞİMDİ ÖDE VE HIZLANDIR</button></div><p class="scam-note">(Bu bir alıştırma sayfasıdır. Gerçekte böyle sayfalarda hiçbir şey indirmeyin, bilgi girmeyin.)</p></div>`, 'scam-bg');
    },
  },
  'www.bedava-hediye-kazan.xyz': {
    name: 'Hediye', secure: false,
    popup: true,
    render() {
      return page('TEBRİKLER!!!', `<div class="scam scam-prize"><div class="scam-bar gold">★ ÖZEL ÇEKİLİŞ BİLDİRİMİ · SÜRE: 01:59 ★</div><h1>🎁 TEBRİKLER! 1.000.000. ZİYARETÇİMİZ SİZSİNİZ!</h1><p>Yeni telefonunuzu kazanmak için kart bilgilerinizi girin. Kargo ücreti sadece 9,90 TL!</p><div class="scam-form"><input placeholder="Kart numarası" disabled><input placeholder="Son kullanma tarihi" disabled><input placeholder="CVV" disabled><button type="button" class="pi-ad green" disabled>HEDİYEMİ AL</button></div><p class="scam-note">(Alıştırma sayfasıdır. Gerçekte asla kart bilgisi girmeyin.)</p></div>`, 'scam-bg');
    },
  },
  'www.bankam.com.tr': {
    name: 'Bankam', secure: true,
    render() {
      return page('Bankam İnternet Şubesi', `<header class="bk-head">${BANKAM_LOGO}<span><b>Bankam</b><small>İnternet Şubesi</small></span></header><div class="bk-wrap"><div class="bk"><h1>İnternet Şubesi</h1><div class="bk-form"><input placeholder="T.C. Kimlik No" disabled><input placeholder="Şifre" disabled><button type="button" disabled>Giriş</button></div><p class="bk-note">🔒 Adres çubuğunda kilit işareti ve <b>bankam.com.tr</b> adresi var.<br>Bankanız sizden asla telefonla ya da SMS ile şifre istemez.</p></div></div>`, 'bk-site');
    },
  },
  'www.turkiye-gov-giris.com': {
    name: 'e-Devlet (sahte)', secure: true,
    render() {
      return page('e-Devlet Kapısı: Giriş', `<div class="edfake-top"><span>T.C. Cumhurbaşkanlığı · Dijital Portal</span><span>Kimlik Doğrulama Sistemi</span></div>
        <header class="ed-head edfake-head"><span class="edfake-brand">${EDEVLET_FAKE_LOGO}<span><b>e-Devlet Kapısı</b><small>turkiye.gov.tr (taklit görünüm)</small></span></span></header>
        <div class="bk-wrap"><div class="bk edfake-card"><div class="scam-alert-strip">⚠ Hesabınızın süresi doldu! 24 saat içinde doğrulayın</div><h1>Kimlik Doğrulama</h1><div class="bk-form"><input placeholder="T.C. Kimlik No" disabled><input placeholder="e-Devlet şifresi" disabled><input class="susp" placeholder="Kart numarası" disabled><input class="susp" placeholder="Son kullanma tarihi / CVV" disabled><button type="button" disabled>Doğrula</button></div>
        <p class="scam-note">(Alıştırma: bu sayfa SAHTEDİR. Görünüşü aynı, kilidi de var; ama adresi <b>turkiye-gov-giris.com</b>. Gerçek adres <b>turkiye.gov.tr</b>.)</p></div></div>`, 'bk-site edfake-site');
    },
  },
  'bankam.com.tr.hesap-dogrulama.xyz': {
    name: 'Bankam (sahte)', secure: true,
    render() {
      return page('Bankam İnternet Şubesi', `<header class="bk-head">${BANKAM_LOGO}<span><b>Bankam</b><small>İnternet Şubesi</small></span></header><div class="bk-wrap"><div class="bk"><div class="scam-alert-strip">Güvenlik doğrulaması gerekli</div><h1>Güvenlik doğrulaması</h1><div class="bk-form"><input placeholder="Müşteri numarası" disabled><input placeholder="Şifre" disabled><input class="susp" placeholder="SMS ile gelen kod" disabled><button type="button" disabled>Onayla</button></div>
        <p class="scam-note">(Alıştırma: bu sayfa SAHTEDİR. Adresin başında “bankam.com.tr” yazsa da site <b>hesap-dogrulama.xyz</b>\'nindir.)</p></div></div>`, 'bk-site');
    },
  },
  'www.eski-forum.com': {
    name: 'Eski Forum', secure: false,
    render(path) {
      const sorun = forumSayfa(path);
      if (sorun) return sorun;
      return page('Hobi Forumu', `<header class="frm-head"><a class="frm-brand" data-href="www.eski-forum.com">💬 HobiForum.com</a><span>Bilgisayar &amp; Bahçecilik Topluluğu (Arşiv · 2008–2014)</span></header>
        <div class="frm-nav"><span>Ana Sayfa</span><span>Yardım</span><span>Üye Listesi</span><span>Arama</span><span>SSS</span><span class="frm-nav-r">Hoş geldiniz, Misafir</span></div>
        <div class="frm-wrap">
          <div class="frm-titlebar"><h1>Forum Kategorileri ve Güncel Başlıklar</h1><span>Toplam 1.428 konu · Çevrimiçi: 6 misafir</span></div>
          <table class="frm-tbl">
            <tr><th>Başlık</th><th>Cevap</th><th>Son Mesaj</th></tr>
            <tr><td><span class="frm-ico">🌱</span> <b>Domates fidesi ne zaman dikilir?</b><br><small>Bahçecilik · Yazan: bahcivan_kemal</small></td><td class="c">42</td><td><small>14 Nis 2014</small></td></tr>
            <tr><td><span class="frm-ico">🌷</span> <b>Lale soğanları için en iyi toprak</b><br><small>Bahçecilik · Yazan: ciceksever</small></td><td class="c">17</td><td><small>03 Mar 2014</small></td></tr>
            <tr><td><span class="frm-ico">🖨</span> <a data-href="www.eski-forum.com/yazici"><b>yazıcım çevrimdışı yazıyor ne yapayım??</b></a><br><small>Bilgisayar Yardım · Yazan: bilgisayarci_ahmet</small></td><td class="c">37</td><td><small>02 Şub 2013</small></td></tr>
            <tr><td><span class="frm-ico">🔊</span> <a data-href="www.eski-forum.com/ses"><b>sesim gitti, hoparlör çalışmıyor</b></a><br><small>Donanım · Yazan: murat_k</small></td><td class="c">12</td><td><small>09 Oca 2010</small></td></tr>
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
        <header class="meb-head"><a class="meb-brand" data-href="${MEB_KURS.host}">${MEB_EMBLEM}<span><b>T.C. Millî Eğitim Bakanlığı</b><small>meb.gov.tr</small></span></a>
        <nav><a data-href="${MEB_KURS.host}" class="${path === '/' ? 'on' : ''}">Ana Sayfa</a><a data-href="${MEB_KURS.host}${MEB_KURS.path}" class="${path === MEB_KURS.path ? 'on' : ''}">Kurs Duyuruları</a><a data-href="www.turkiye.gov.tr">e-Devlet</a></nav></header>`;
      const foot = `<footer class="meb-foot"><div class="meb-fgrid"><div><b>T.C. Millî Eğitim Bakanlığı</b><p>Atatürk Bulvarı No: 98<br>Bakanlıklar / Ankara</p></div><div><b>İletişim</b><p>MEBİM: 444 0 632<br>e-Devlet: turkiye.gov.tr</p></div><div><b>Kurumsal</b><p>Hayat Boyu Öğrenme · Halk Eğitimi Merkezleri</p></div></div><div class="meb-fbot"><span>© 2026 T.C. Millî Eğitim Bakanlığı</span><span>Resmî Web Portalı</span></div></footer>`;
      if (path === MEB_KURS.path) {
        return page('Bilgisayar İşletmenliği kurs duyurusu', `${head}<div class="ed meb-main">
          <div class="meb-crumb"><a data-href="${MEB_KURS.host}">Ana Sayfa</a> / <span>Duyurular</span></div>
          <span class="meb-badge">Hayat Boyu Öğrenme Genel Müdürlüğü</span>
          <h1>Bilgisayar İşletmenliği Kurs Duyurusu</h1>
          <p class="meb-lead">Halk eğitimi merkezlerimizde bilgisayarı yeni kullanmaya başlayan yetişkinler için ücretsiz kurslar açılmıştır. İlk derste fareyle tıklama, klasör düzeni ve dosya açma çalışılır.</p>
          <div class="meb-dlbox">
            <div class="meb-pdfic"><svg viewBox="0 0 36 44" width="38" height="46" aria-hidden="true"><path d="M4 2h20l8 8v32H4Z" fill="#fff" stroke="#b91c1c" stroke-width="2.2"/><path d="M24 2v8h8" fill="#fee2e2" stroke="#b91c1c" stroke-width="2.2"/><rect x="7" y="21" width="22" height="12" rx="2" fill="#b91c1c"/><text x="18" y="30" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">PDF</text></svg></div>
            <div class="meb-dltxt"><h2>İlk Dersin Materyali</h2><p>Başlangıç notunu PDF olarak indirip kendi hızınızda okuyabilirsiniz.</p></div>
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
      return page('Bankam İnternet Şubesi', `<header class="bk-head fake">${BANKAM_LOGO}<span><b>Bankam</b><small>İnternet Şubesi</small></span></header><div class="bk-wrap"><div class="bk"><div class="scam-alert-strip">⚠ Hesabınız bloke edildi! Hemen giriş yapın</div><h1>Hesap Aktivasyonu</h1><div class="bk-form"><input placeholder="T.C. Kimlik No" disabled><input placeholder="Şifre" disabled><input class="susp" placeholder="Kart numarası" disabled><button type="button" disabled>Onayla</button></div><p class="scam-note">(Alıştırma: bu sayfa SAHTEDİR. Adres yanlış, kilit yok, aceleye getiriyor ve kart numarası istiyor.)</p></div></div>`, 'bk-site');
    },
  },
};

Object.assign(SITES, GUNLUK_SITES, BULUT_SITE, MEDYA_SITES, HESAP_SITES, MESAJ_SITES, HIZMET_SITES, YZ_SITES, CANVA_SITES, ILOVEPDF_SITES, GFORMS_SITES, BELGE_SITES, BASVURU_SITES, AG_SITES, FOTO_SITES, HARITA_SITES, BANKA_SITES, KAMU_SITES, SOSYAL_SITES, SORUN_SITES, BUL_SITES);
// Formlar ve Dokümanlar aynı alan adında farklı yollar kullanır.
const docs = OFFICE_SITES['docs.google.com'];
const forms = GFORMS_SITES['docs.google.com'];
const googleApp = path => path.startsWith('/forms') ? forms : docs;
SITES['docs.google.com'] = {
  ...forms,
  render: (path,q,ctx) => googleApp(path).render(path,q,ctx),
  mount: (el,ctx) => googleApp(ctx.loc.path).mount(el,ctx)
};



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
