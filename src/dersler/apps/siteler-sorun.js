// 8. hafta ek sitesi (uydurma): “Sorunu internette doğru aratın” dersi için arama sonuçları ve sayfalar.
// Mevcut yazici-destek, eski-forum ve super-hizlandirici sitelerinin ALT sayfaları (yol) ile bir Microsoft destek sayfası.
// Ana sayfaları sites.js'te kalır; burada yalnızca bu dersin yolları çizilir (başka yol için null döner).

const page = (title, html, cls = '') => ({ title, html: `<div class="wp ${cls}">${html}</div>` });

// Türkçe harfleri sadeleştirip küçültür; tırnak işaretleri de atılır: “Windows 11” yazıcı ÇEVRİMDIŞI → windows 11 yazici cevrimdisi
const norm = (s) => String(s).toLocaleLowerCase('tr').replace(/[ıİ]/g, 'i').replace(/ç/g, 'c').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/["“”'‘’]/g, ' ');

const RES = {
  yaziciResmi: { title: 'Yazıcı “Çevrimdışı” görünüyor: nedenleri ve çözümü (Windows 11)', url: 'www.yazici-destek.com.tr/cevrimdisi', snip: 'Güncelleme: 14 Ekim 2026 · Yazıcı üreticisinin resmî destek sayfası. Adım adım, kolaydan zora.' },
  yaziciForum: { title: 'yazıcım çevrimdışı yazıyor ne yapayım??', url: 'www.eski-forum.com/yazici', snip: '12 Mart 2012 · Windows XP’de yazıcı çevrimdışı oldu, 37 cevap…' },
  yaziciProg: { title: 'Yazıcı hatası onarım programı: ücretsiz indir', url: 'www.program-indir.com.tr', snip: 'Tüm yazıcı hatalarını tek tıkla çözen program. Hemen indirin!' },
  bozuldu: { title: 'bilgisayarım bozuldu yardım edin!!!', url: 'www.eski-forum.com/bozuldu', snip: '3 Mayıs 2011 · Bilgisayarım bozuldu, açılmıyor, ne yapacağım bilmiyorum…' },
  bozProg: { title: 'Bilgisayar onarım ve temizleme programları', url: 'www.program-indir.com.tr', snip: 'En iyi 10 onarım programı. İndirin, bilgisayarınız yeni gibi olsun.' },
  sesResmi: { title: 'Windows’ta ses sorunlarını giderme', url: 'support.microsoft.com/ses', snip: 'Microsoft Desteği · Windows 11 ve 10 · Hoparlör, ses düzeyi ve çıkış aygıtını denetleyin.' },
  sesForum: { title: 'sesim gitti, hoparlör çalışmıyor', url: 'www.eski-forum.com/ses', snip: '8 Ocak 2010 · Ses kartı bozulmuş, yenisini alın…' },
};
const ADS = {
  bozuldu: { title: 'Bilgisayarınız BOZULDU mu? Hemen ONARIN!', url: 'www.super-hizlandirici.xyz', snip: 'Ücretsiz tarama! Şimdi indirin!!!' },
  yazici: { title: 'Yazıcı çevrimdışı mı? Uzman destek hattı: 0850 000 00 00', url: 'www.super-hizlandirici.xyz/yazici', snip: '7/24 canlı destek, hemen arayın veya onarım programını indirin.' },
  ses: { title: 'Sesiniz mi gitti? Ses Onarıcı ile 1 dakikada düzeltin', url: 'www.super-hizlandirici.xyz', snip: 'Ücretsiz indirin, her ses sorununu çözer!!!' },
};

// Sorguya göre { ad, hits } ya da null (başka sorgularda sites.js kendi sonuçlarını kullanır)
export function sorunSonuc(q) {
  const n = norm(q);
  const w = (re) => re.test(n);
  if (w(/yazici/) && w(/cevrimdisi|offline/)) return { ad: ADS.yazici, hits: [RES.yaziciResmi, RES.yaziciForum, RES.yaziciProg] };
  if (w(/\bses\b/) && w(/gelmiyor|gitti/)) return { ad: ADS.ses, hits: w(/windows/) ? [RES.sesResmi, RES.sesForum] : [RES.sesForum, RES.bozProg, RES.sesResmi] };
  if (w(/bozul/) && !w(/yazici/)) return { ad: ADS.bozuldu, hits: [RES.bozuldu, RES.bozProg] };
  return null;
}

const NUM = '<b>0850 000 00 00</b>';

const MS_LOGO = '<svg width="20" height="20" viewBox="0 0 21 21" aria-hidden="true"><rect x="1" y="1" width="9" height="9" fill="#f25022"/><rect x="11" y="1" width="9" height="9" fill="#7fba00"/><rect x="1" y="11" width="9" height="9" fill="#00a4ef"/><rect x="11" y="11" width="9" height="9" fill="#ffb900"/></svg>';

const forumPost = (user, role, date, posts, text, sig = '') => `<article class="frm-post">
  <div class="frm-user"><div class="frm-av">${user[0].toUpperCase()}</div><b>${user}</b><small>${role}</small><small>Mesaj: ${posts}</small></div>
  <div class="frm-body"><div class="frm-pmeta"><span>📅 ${date}</span><span>#</span></div><p>${text}</p>${sig ? `<div class="frm-sig">${sig}</div>` : ''}</div>
</article>`;

export function yaziciSayfa(path) {
  if (path !== '/cevrimdisi') return null;
  return page('Yazıcı çevrimdışı görünüyor', `<header class="pi-head yd-head"><span>🖨 Yazıcı Destek</span><nav><a data-href="www.yazici-destek.com.tr/r-200">Sürücüler</a><a class="on" data-href="www.yazici-destek.com.tr/cevrimdisi">Çevrimdışı Sorunu</a><a data-href="www.yazici-destek.com.tr/kilavuz">Kılavuz</a></nav></header>
    <div class="pi yd-wrap"><div class="yd-main">
    <div class="yd-crumb"><a data-href="www.yazici-destek.com.tr/r-200">Destek</a> / <span>Sorun Giderme</span></div>
    <h1>Yazıcı “Çevrimdışı” görünüyor: ne yapmalı?</h1>
    <p class="pi-meta">Renkli Yazıcı R-200 ve benzeri modeller · Windows 11 / 10 · Güncelleme: 14 Ekim 2026</p>
    <p><b>Çevrimdışı</b>, bilgisayarın yazıcıyla şu anda konuşamadığı anlamına gelir. Genellikle yazıcı kapalıdır ya da bağlantı gevşemiştir. Adımları <b>sırayla</b> deneyin:</p>
    <ol class="yd-steps">
      <li>Yazıcının <b>açık</b> olduğuna ve ışıklarından birinin <b>kırmızı yanmadığına</b> bakın.</li>
      <li>Yazıcıyı kapatın, <b>30 saniye</b> bekleyin, yeniden açın.</li>
      <li>USB kablosunu çıkarıp yeniden takın. Kablosuz yazıcıysa yazıcı ile bilgisayarın <b>aynı Wi-Fi ağında</b> olduğuna bakın.</li>
      <li>Bilgisayarı yeniden başlatın.</li>
      <li><b>Ayarlar</b> &gt; <b>Bluetooth ve cihazlar</b> &gt; <b>Yazıcılar ve tarayıcılar</b> bölümünde yazıcınıza tıklayıp <b>Yazdırma kuyruğunu aç</b>’a basın. Açılan pencerede <b>Yazıcı</b> menüsüne tıklayın; <b>“Yazıcıyı çevrimdışı kullan”</b> seçili olmasın.</li>
      <li>Hâlâ olmuyorsa aşağıdaki yazıcı yazılımını (sürücüyü) bu sayfadan indirip kurun.</li>
    </ol>
    <div class="yd-dlbox"><div><b>Renkli Yazıcı R-200 Resmî Sürücü Paketi</b><small>Sürüm 3.1 · Windows 11/10 · 64-bit · İmzalı ✔</small></div><a class="pi-real" data-download="R200_Surucu.exe">Sürücüyü indir (25 MB)</a></div>
    <p class="scam-note">Bu sayfa sizden şifre ya da kart bilgisi istemez. İstiyorsa yanlış sayfadasınız.</p></div>
    <aside class="yd-side"><div class="yd-box"><h3>İlgili Makaleler</h3><ul><li><a data-href="www.yazici-destek.com.tr/r-200">R-200 Sürücü İndirme</a></li><li><a data-href="www.yazici-destek.com.tr/kilavuz">Hızlı Başlangıç Kılavuzu</a></li></ul></div></aside></div>`, 'yd');
}

export function forumSayfa(path) {
  const fhead = `<header class="frm-head"><a class="frm-brand" data-href="www.eski-forum.com">💬 HobiForum.com</a><span>Bilgisayar &amp; Bahçecilik Topluluğu (Arşiv · 2008–2014)</span></header>`;
  if (path === '/yazici') {
    return page('yazıcım çevrimdışı yazıyor', `${fhead}<div class="frm-wrap">
      <div class="frm-crumb"><a data-href="www.eski-forum.com">Forum Ana Sayfa</a> » Bilgisayar Yardım » <b>yazıcım çevrimdışı yazıyor ne yapayım??</b></div>
      <div class="frm-titlebar"><h1>yazıcım çevrimdışı yazıyor ne yapayım??</h1><span>Konu tarihi: 12 Mart 2012 · 5 mesaj · Windows XP</span></div>
      ${forumPost('bilgisayarci_ahmet', 'Yeni Üye', '12 Mart 2012 · 14:22', 14, 'Yazıcım “çevrimdışı” yazıyor, çıktı alamıyorum. Windows XP kullanıyorum. Yardım edin!')}
      ${forumPost('mehmet_usta', 'Kıdemli Üye', '12 Mart 2012 · 15:08', 412, 'Başlat &gt; Yazıcılar ve Fakslar’dan “Çevrimiçi kullan” deyin, XP’de olur.', 'Pentium 4 · Windows XP SP3')}
      ${forumPost('hizli_bilgisayar', 'Üye', '13 Mart 2012 · 09:40', 87, 'Bence format atın, hepsini çözer.')}
      ${forumPost('yardimsever34', 'Yeni Üye', '19 Ocak 2013 · 22:15', 3, 'Bu programı indirin, her şeyi düzeltir: <a data-href="www.super-hizlandirici.xyz/yazici">Yazıcı Onarım Programı</a>')}
      ${forumPost('destek_hatti', 'Yeni Üye', '02 Şubat 2013 · 11:04', 2, `Ben şu numarayı aradım, çok yardımcı oldular: ${NUM}`)}
      <p class="scam-note">Bu gönderi çok eski: o günün Windows XP’si içindir. Güvenli bağlantı da yok. Burada yazan adımlar bugünkü Windows 11’e uymaz.</p></div>`, 'frm');
  }
  if (path === '/ses') {
    return page('sesim gitti', `${fhead}<div class="frm-wrap">
      <div class="frm-crumb"><a data-href="www.eski-forum.com">Forum Ana Sayfa</a> » Donanım » <b>sesim gitti, hoparlör çalışmıyor</b></div>
      <div class="frm-titlebar"><h1>sesim gitti, hoparlör çalışmıyor</h1><span>Konu tarihi: 8 Ocak 2010 · 2 mesaj · Windows Vista</span></div>
      ${forumPost('murat_k', 'Üye', '8 Ocak 2010 · 19:11', 26, 'Bilgisayardan ses gelmiyor, hoparlör çalışmıyor. Ne yapmalıyım?')}
      ${forumPost('teknisyen_haluk', 'Usta Üye', '9 Ocak 2010 · 10:05', 690, 'Denetim Masası’ndan “Ses ve Ses Aygıtları”na girin, ses kartı sürücüsünü güncelleyin. Vista’da böyle yapılır.', 'Windows Vista Home Premium')}
      <p class="scam-note">Tarihe bakın: 2010, Windows Vista. Bu adımlar bugünkü Windows 11 ekranlarına uymaz; öneri eski sürüm içindir.</p></div>`, 'frm');
  }
  if (path === '/bozuldu') {
    return page('bilgisayarım bozuldu', `${fhead}<div class="frm-wrap">
      <div class="frm-crumb"><a data-href="www.eski-forum.com">Forum Ana Sayfa</a> » Genel Yardım » <b>bilgisayarım bozuldu yardım edin!!!</b></div>
      <div class="frm-titlebar"><h1>bilgisayarım bozuldu yardım edin!!!</h1><span>Konu tarihi: 3 Mayıs 2011 · 2 mesaj · Windows Vista</span></div>
      ${forumPost('ali_61', 'Yeni Üye', '3 Mayıs 2011 · 20:45', 4, 'Bilgisayarım bozuldu, açılmıyor. Ne yapacağım bilmiyorum.')}
      ${forumPost('usta_abi', 'Moderatör', '4 Mayıs 2011 · 08:30', 1240, 'Neresi bozuldu, ne yazıyor ekranda? Yazmadan kimse bir şey diyemez.')}
      <p class="scam-note">Tarihe bakın: 2011. Sorunun ne olduğu bile yazılmamış; böyle bir soruya doğru cevap verilemez. Siz aramanızda sorunu açıkça yazın.</p></div>`, 'frm');
  }
  return null;
}

export function hizlandiriciSayfa(path) {
  if (path !== '/yazici') return null;
  return page('!!! YAZICI HATASI !!!', `<div class="scam"><div class="scam-bar">⚠ ACİL SİSTEM UYARISI · HATA KODU: #PRN-994</div><h1>⚠ DİKKAT! Yazıcınızda 14 HATA bulundu!</h1>
    <div class="scam-meter"><div style="width:92%">KRİTİK RİSK %92</div></div>
    <p>Hemen uzman hattını arayın: ${NUM}</p><p>Ya da “Yazıcı Onarıcı”yı indirin, ödeme bilgilerinizi girin, yazıcınız hemen çalışsın!!!</p>
    <div class="scam-btns"><button type="button" class="pi-ad red" data-ad="1">⬇ ŞİMDİ İNDİR VE ONAR (ÜCRETSİZ TARAMA!)</button></div>
    <p class="scam-note">(Bu bir alıştırma sayfasıdır. Gerçekte böyle sayfalardaki numaraları aramayın, program indirmeyin, bilgi girmeyin. Telefonda “uzman” diye konuşan kişi sizden uzaktan bağlantı ya da para isteyebilir.)</p></div>`, 'scam-bg');
}

export const SORUN_SITES = {
  'support.microsoft.com': {
    name: 'Microsoft Desteği', secure: true,
    render() {
      return page('Windows’ta ses sorunlarını giderme', `<header class="ms-head">
          <div class="ms-brand">${MS_LOGO}<b>Microsoft</b><span>Desteği</span></div>
          <nav class="ms-nav"><span>Windows</span><span>Microsoft 365</span><span>Surface</span><span>Cihazlar</span></nav>
        </header>
        <div class="ms-wrap">
          <aside class="ms-side"><b>Windows Yardım</b><ul><li class="on">Ses sorunlarını giderme</li><li>Wi-Fi bağlantı sorunları</li><li>Yazıcı kurulumu</li><li>Windows Update yardımı</li><li>Pil ve güç ayarları</li></ul></aside>
          <article class="ms-main">
            <div class="ms-crumb">Destek / Windows / Ses ve görüntü</div>
            <h1>Windows’ta ses sorunlarını giderme</h1>
            <p class="ms-meta">Geçerli olduğu sürümler: <b>Windows 11</b>, <b>Windows 10</b> · Güncelleme: 2026</p>
            <p class="ms-lead">Bilgisayarınızdan ses gelmiyorsa ya da hoparlörünüz çalışmıyorsa aşağıdaki adımları <b>sırayla</b> uygulayın:</p>
            <ol class="ms-steps">
              <li><b>Sesin kapalı olmadığını doğrulayın:</b> Görev çubuğunun sağındaki <b>hoparlör simgesine</b> bakın; üstünde çarpı varsa ses kapalıdır, simgeye tıklayın.</li>
              <li><b>Ses düzeyini artırın:</b> Ses düzeyi çubuğunu sağa çekin.</li>
              <li><b>Kabloları ve gücü denetleyin:</b> Hoparlörün ya da kulaklığın <b>prizde takılı</b> ve <b>açık</b> olduğuna bakın.</li>
              <li><b>Çıkış cihazını seçin:</b> <b>Ayarlar</b> &gt; <b>Sistem</b> &gt; <b>Ses</b> bölümünde doğru hoparlörün seçili olduğuna bakın.</li>
              <li><b>Bilgisayarı yeniden başlatın:</b> Ses hizmetlerinin sıfırlanması için cihazı yeniden başlatın.</li>
            </ol>
            <div class="ms-helpbox"><b>Bu bilgiler yararlı oldu mu?</b><span>Microsoft Desteği’nde tüm kılavuzlar ücretsizdir.</span></div>
            <p class="scam-note">Microsoft sizi telefonla aramaz ve sizden para ya da şifre istemez.</p>
          </article>
        </div>
        <footer class="ms-foot"><span>Türkçe (Türkiye) · Gizlilik Seçenekleriniz</span><span>© Microsoft 2026</span></footer>`, 'ms');
    },
  },
};
