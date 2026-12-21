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

const srIcon = (d, sz = 16) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const MS_LOGO = '<svg width="20" height="20" viewBox="0 0 21 21" aria-hidden="true"><rect x="1" y="1" width="9" height="9" fill="#f25022"/><rect x="11" y="1" width="9" height="9" fill="#7fba00"/><rect x="1" y="11" width="9" height="9" fill="#00a4ef"/><rect x="11" y="11" width="9" height="9" fill="#ffb900"/></svg>';
const YD_LOGO = `<svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
  <rect x="2" y="2" width="28" height="28" rx="7" fill="#0d9488"/>
  <rect x="9" y="7" width="14" height="6" rx="1.2" fill="#ccfbf1"/>
  <rect x="6" y="12" width="20" height="10" rx="2" fill="#ffffff"/>
  <rect x="9.5" y="18.5" width="13" height="6.5" rx="1" fill="#e2e8f0" stroke="#0f766e" stroke-width="1"/>
  <circle cx="22.5" cy="15.5" r="1.4" fill="#16a34a"/>
</svg>`;
const YD_PRODUCT_SVG = `<svg width="46" height="40" viewBox="0 0 46 40" aria-hidden="true">
  <rect x="10" y="3" width="26" height="10" rx="2" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.2"/>
  <rect x="4" y="12" width="38" height="18" rx="3.5" fill="#1e293b"/>
  <rect x="7" y="14.5" width="32" height="4" rx="1.5" fill="#334155"/>
  <circle cx="35" cy="16.5" r="1.6" fill="#22c55e"/>
  <rect x="11" y="23" width="24" height="14" rx="1.5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>
  <path d="M15 27h16M15 30.5h12M15 34h8" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;
const FRM_LOGO = `<svg width="24" height="24" viewBox="0 0 28 28" aria-hidden="true">
  <rect x="2" y="2" width="24" height="24" rx="5" fill="#f59e0b" stroke="#78350f" stroke-width="1.5"/>
  <path d="M7 9h14a1.5 1.5 0 0 1 1.5 1.5v6.5A1.5 1.5 0 0 1 21 18.5h-8l-4 3.5v-3.5H7A1.5 1.5 0 0 1 5.5 17v-6.5A1.5 1.5 0 0 1 7 9z" fill="#fffbeb" stroke="#78350f" stroke-width="1.4"/>
  <path d="M9.5 13h9M9.5 15.6h6" stroke="#92400e" stroke-width="1.4" stroke-linecap="round"/>
</svg>`;

const forumPost = (user, role, date, posts, text, sig = '', num = 1, online = false) => `<article class="frm-post">
  <div class="frm-user">
    <div class="frm-av">${user[0].toUpperCase()}</div>
    <b class="frm-uname"><i class="frm-dot ${online ? 'on' : ''}" title="${online ? 'Çevrimiçi' : 'Çevrimdışı'}"></i>${user}</b>
    <small class="frm-role">${role}</small>
    <div class="frm-stars" aria-hidden="true">${posts > 300 ? '★★★' : posts > 50 ? '★★' : '★'}</div>
    <small>Mesaj: ${posts}</small>
    <small class="frm-onstat">${online ? 'Çevrimiçi' : 'Çevrimdışı'}</small>
  </div>
  <div class="frm-body">
    <div class="frm-pmeta"><span>${srIcon('<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>', 12)} ${date}</span><span>#${num}</span></div>
    <p>${text}</p>
    ${sig ? `<div class="frm-sig">__________________<br>${sig}</div>` : ''}
    <div class="frm-pacts"><span>${srIcon('<path d="M3 21c3 0 7-1 7-8V5c0-1.25-.75-2-2-2H4c-1.25 0-2 .75-2 2v6c0 1.25.75 2 2 2h3c0 4-2 5-4 5z"/>', 12)} Alıntı</span><span>${srIcon('<path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.5 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.7A8.5 8.5 0 1 1 21 11.5z"/>', 12)} Hızlı Yanıt</span><span>▲ Yukarı</span></div>
  </div>
</article>`;

export function yaziciSayfa(path) {
  if (path !== '/cevrimdisi') return null;
  return page('Yazıcı çevrimdışı görünüyor', `<header class="pi-head yd-head">
      <div class="yd-brand">${YD_LOGO}<div><b>Yazıcı Destek</b><small>Resmî Üretici Yardım Merkezi</small></div></div>
      <div class="yd-search" aria-hidden="true">${srIcon('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', 14)}<span>Model veya hata kodu arayın…</span></div>
      <nav><a data-href="www.yazici-destek.com.tr/r-200">Sürücüler</a><a class="on" data-href="www.yazici-destek.com.tr/cevrimdisi">Çevrimdışı Sorunu</a><a data-href="www.yazici-destek.com.tr/kilavuz">Kılavuz</a></nav>
    </header>
    <div class="pi yd-wrap"><div class="yd-main">
    <div class="yd-crumb"><a data-href="www.yazici-destek.com.tr/r-200">Destek</a> / <span>Yazıcı Sorun Giderme</span> / <span>Çevrimdışı</span></div>
    <div class="yd-prod-badge">${YD_PRODUCT_SVG}<div><span class="yd-official">Resmî Destek Belgesi</span><b>Renkli Yazıcı R-200 Serisi</b><small>Windows 11 / Windows 10 (64-bit) · Son güncelleme: 14 Ekim 2026</small></div></div>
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
    <div class="yd-dlbox"><div><b>Renkli Yazıcı R-200 Resmî Sürücü Paketi</b><small>Sürüm 3.1 · Windows 11/10 · 64-bit · Dijital İmzalı</small></div><a class="pi-real" data-download="R200_Surucu.exe">Sürücüyü indir (25 MB)</a></div>
    <p class="scam-note">Bu sayfa sizden şifre ya da kart bilgisi istemez. İstiyorsa yanlış sayfadasınız.</p></div>
    <aside class="yd-side">
      <div class="yd-box"><h3>İlgili Makaleler</h3><ul><li><a data-href="www.yazici-destek.com.tr/r-200">R-200 Sürücü İndirme</a></li><li><a data-href="www.yazici-destek.com.tr/kilavuz">Hızlı Başlangıç Kılavuzu</a></li></ul></div>
      <div class="yd-box yd-trust"><h3>Güvenli İndirme</h3><p>Tüm sürücüler üretici tarafından dijital olarak imzalanmıştır ve ücretsizdir.</p></div>
    </aside></div>`, 'yd');
}

export function forumSayfa(path) {
  const fhead = `<header class="frm-head">
      <a class="frm-brand" data-href="www.eski-forum.com">${FRM_LOGO}<span><b>HobiForum.com</b><small>Bilgisayar &amp; Bahçecilik Topluluğu (Arşiv · 2008–2014)</small></span></a>
      <div class="frm-topmenu"><span>Ana Sayfa</span><span>Üyeler</span><span>Arama</span><span>SSS</span><span class="frm-reg">Kayıt Ol</span></div>
    </header>
    <div class="frm-subbar"><span>Bilgisayar Bölümünde <b>142</b> konu · <b>Arşiv Modu</b> (salt okunur)</span><span>Şu an çevrimiçi: <b>12 misafir, 2 üye</b></span></div>`;
  const threadTools = `<div class="frm-tools"><span class="frm-tbtn">Yeni Yanıt</span><span class="frm-tbtn ghost">Konuyu Yazdır</span><span class="frm-pg">Sayfa <b>1</b> / 1</span></div>`;
  if (path === '/yazici') {
    return page('yazıcım çevrimdışı yazıyor', `${fhead}<div class="frm-wrap">
      <div class="frm-crumb"><a data-href="www.eski-forum.com">Forum Ana Sayfa</a> » Bilgisayar Yardım » <b>yazıcım çevrimdışı yazıyor ne yapayım??</b></div>
      ${threadTools}
      <div class="frm-titlebar"><h1>yazıcım çevrimdışı yazıyor ne yapayım??</h1><span>Konu tarihi: 12 Mart 2012 · 5 mesaj · Windows XP</span></div>
      ${forumPost('bilgisayarci_ahmet', 'Yeni Üye', '12 Mart 2012 · 14:22', 14, 'Yazıcım “çevrimdışı” yazıyor, çıktı alamıyorum. Windows XP kullanıyorum. Yardım edin!', '', 1, false)}
      ${forumPost('mehmet_usta', 'Kıdemli Üye', '12 Mart 2012 · 15:08', 412, 'Başlat &gt; Yazıcılar ve Fakslar’dan “Çevrimiçi kullan” deyin, XP’de olur.', 'Pentium 4 · Windows XP SP3', 2, true)}
      ${forumPost('hizli_bilgisayar', 'Üye', '13 Mart 2012 · 09:40', 87, 'Bence format atın, hepsini çözer.', '', 3, false)}
      ${forumPost('yardimsever34', 'Yeni Üye', '19 Ocak 2013 · 22:15', 3, 'Bu programı indirin, her şeyi düzeltir: <a data-href="www.super-hizlandirici.xyz/yazici">Yazıcı Onarım Programı</a>', '', 4, false)}
      ${forumPost('destek_hatti', 'Yeni Üye', '02 Şubat 2013 · 11:04', 2, `Ben şu numarayı aradım, çok yardımcı oldular: ${NUM}`, '', 5, false)}
      <p class="scam-note">Bu gönderi çok eski: o günün Windows XP’si içindir. Güvenli bağlantı da yok. Burada yazan adımlar bugünkü Windows 11’e uymaz.</p></div>`, 'frm');
  }
  if (path === '/ses') {
    return page('sesim gitti', `${fhead}<div class="frm-wrap">
      <div class="frm-crumb"><a data-href="www.eski-forum.com">Forum Ana Sayfa</a> » Donanım » <b>sesim gitti, hoparlör çalışmıyor</b></div>
      ${threadTools}
      <div class="frm-titlebar"><h1>sesim gitti, hoparlör çalışmıyor</h1><span>Konu tarihi: 8 Ocak 2010 · 2 mesaj · Windows Vista</span></div>
      ${forumPost('murat_k', 'Üye', '8 Ocak 2010 · 19:11', 26, 'Bilgisayardan ses gelmiyor, hoparlör çalışmıyor. Ne yapmalıyım?', '', 1, false)}
      ${forumPost('teknisyen_haluk', 'Usta Üye', '9 Ocak 2010 · 10:05', 690, 'Denetim Masası’ndan “Ses ve Ses Aygıtları”na girin, ses kartı sürücüsünü güncelleyin. Vista’da böyle yapılır.', 'Windows Vista Home Premium', 2, true)}
      <p class="scam-note">Tarihe bakın: 2010, Windows Vista. Bu adımlar bugünkü Windows 11 ekranlarına uymaz; öneri eski sürüm içindir.</p></div>`, 'frm');
  }
  if (path === '/bozuldu') {
    return page('bilgisayarım bozuldu', `${fhead}<div class="frm-wrap">
      <div class="frm-crumb"><a data-href="www.eski-forum.com">Forum Ana Sayfa</a> » Genel Yardım » <b>bilgisayarım bozuldu yardım edin!!!</b></div>
      ${threadTools}
      <div class="frm-titlebar"><h1>bilgisayarım bozuldu yardım edin!!!</h1><span>Konu tarihi: 3 Mayıs 2011 · 2 mesaj · Windows Vista</span></div>
      ${forumPost('ali_61', 'Yeni Üye', '3 Mayıs 2011 · 20:45', 4, 'Bilgisayarım bozuldu, açılmıyor. Ne yapacağım bilmiyorum.', '', 1, false)}
      ${forumPost('usta_abi', 'Moderatör', '4 Mayıs 2011 · 08:30', 1240, 'Neresi bozuldu, ne yazıyor ekranda? Yazmadan kimse bir şey diyemez.', '', 2, true)}
      <p class="scam-note">Tarihe bakın: 2011. Sorunun ne olduğu bile yazılmamış; böyle bir soruya doğru cevap verilemez. Siz aramanızda sorunu açıkça yazın.</p></div>`, 'frm');
  }
  return null;
}

export function hizlandiriciSayfa(path) {
  if (path !== '/yazici') return null;
  return page('!!! YAZICI HATASI !!!', `<div class="scam">
    <div class="scam-winbar"><span>${srIcon('<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>', 16)} Sistem Koruma Tarayıcısı v9.9 — ACİL UYARI</span><b>#PRN-994</b></div>
    <div class="scam-bar">ACİL SİSTEM UYARISI · HATA KODU: #PRN-994 · OTURUM SÜRESİ: 02:14</div>
    <h1>DİKKAT! Yazıcınızda 14 HATA bulundu!</h1>
    <div class="scam-meter"><div style="width:92%">KRİTİK RİSK %92</div></div>
    <div class="scam-scan">
      <div class="scam-srow crit"><b>Yazıcı Sürücüsü (Spooler)</b><span>6 kritik hata</span></div>
      <div class="scam-srow crit"><b>Windows Kayıt Defteri</b><span>5 bozuk girdi</span></div>
      <div class="scam-srow warn"><b>Ağ ve Güvenlik Duvarı</b><span>3 risk algılandı</span></div>
    </div>
    <div class="scam-badges">
      <span>100% ONARIM GARANTİSİ</span>
      <span>7/24 VIP DESTEK HATTI</span>
      <span>SERTİFİKALI UZMAN</span>
    </div>
    <div class="scam-call">
      <p>Hemen uzman hattını arayın: ${NUM}</p>
      <p>Ya da “Yazıcı Onarıcı”yı indirin, ödeme bilgilerinizi girin, yazıcınız hemen çalışsın!!!</p>
    </div>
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
          <div class="ms-hright">
            <div class="ms-search" aria-hidden="true">${srIcon('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', 14)}<span>Destek içinde ara</span></div>
            <span class="ms-signin">${srIcon('<circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/>', 14)} Oturum aç</span>
          </div>
        </header>
        <div class="ms-wrap">
          <aside class="ms-side"><b>Windows Yardım</b><ul><li class="on">Ses sorunlarını giderme</li><li>Wi-Fi bağlantı sorunları</li><li>Yazıcı kurulumu</li><li>Windows Update yardımı</li><li>Pil ve güç ayarları</li></ul></aside>
          <article class="ms-main">
            <div class="ms-crumb">Destek / Windows / Ses ve görüntü</div>
            <h1>Windows’ta ses sorunlarını giderme</h1>
            <div class="ms-tabs"><span class="on">Windows 11</span><span>Windows 10</span></div>
            <p class="ms-meta">Geçerli olduğu sürümler: <b>Windows 11</b>, <b>Windows 10</b> · Güncelleme: 2026</p>
            <p class="ms-lead">Bilgisayarınızdan ses gelmiyorsa ya da hoparlörünüz çalışmıyorsa aşağıdaki adımları <b>sırayla</b> uygulayın:</p>
            <ol class="ms-steps">
              <li><b>Sesin kapalı olmadığını doğrulayın:</b> Görev çubuğunun sağındaki <b>hoparlör simgesine</b> bakın; üstünde çarpı varsa ses kapalıdır, simgeye tıklayın.</li>
              <li><b>Ses düzeyini artırın:</b> Ses düzeyi çubuğunu sağa çekin.</li>
              <li><b>Kabloları ve gücü denetleyin:</b> Hoparlörün ya da kulaklığın <b>prizde takılı</b> ve <b>açık</b> olduğuna bakın.</li>
              <li><b>Çıkış cihazını seçin:</b> <b>Ayarlar</b> &gt; <b>Sistem</b> &gt; <b>Ses</b> bölümünde doğru hoparlörün seçili olduğuna bakın.</li>
              <li><b>Bilgisayarı yeniden başlatın:</b> Ses hizmetlerinin sıfırlanması için cihazı yeniden başlatın.</li>
            </ol>
            <div class="ms-helpbox">
              <div><b>Bu bilgiler yararlı oldu mu?</b><span>Microsoft Desteği’nde tüm kılavuzlar ücretsizdir.</span></div>
              <div class="ms-vote"><button type="button">${srIcon('<path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.3a2 2 0 0 0 2-1.7l1.4-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/>', 14)} Evet</button><button type="button">${srIcon('<path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.7a2 2 0 0 0-2 1.7l-1.4 9a2 2 0 0 0 2 2.3zm7-13h2.7A2 2 0 0 1 22 4v7a2 2 0 0 1-2 2h-3"/>', 14)} Hayır</button></div>
            </div>
            <p class="scam-note">Microsoft sizi telefonla aramaz ve sizden para ya da şifre istemez.</p>
          </article>
        </div>
        <footer class="ms-foot"><span>Türkçe (Türkiye) · Gizlilik Seçenekleriniz</span><span>© Microsoft 2026</span></footer>`, 'ms');
    },
  },
};
