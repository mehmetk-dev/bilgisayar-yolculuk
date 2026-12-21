// 14. hafta sitesi (uydurma): Bankam İnternet Şubesi. Giriş (şifre + SMS kodu), hesap ve IBAN (kopyala),
// para gönderme (IBAN yapıştırma, alıcı adı denetimi, SMS onayı), PDF dekont indirme,
// kartlar (asıl kartı internet alışverişine kapatma, limitli sanal kart oluşturma, kartı geçici kapatma),
// şüpheli harcamaya itiraz (hareket listesinde 4. alanı 'sus' olan satırlar),
// fatura ödeme (Ödemeler: kurum seçimi, abone no, borç sorgulama, ad kontrolü, SMS onayı, PDF makbuz, otomatik ödeme bilgisi).
import { esc } from './util.js';
import { KURS_TC } from './siteler-gunluk.js';

export const BANKA_HOST = 'www.bankam.com.tr';
export const BANKA_SIFRE = '246810';
export const YONETICI = { ad: 'Hasan Demir', iban: 'TR33 0006 1005 1978 6457 8413 26', aidat: 750 };
const MY_IBAN = 'TR32 0001 2009 4520 0058 0012 34';
// Uydurma kurumlar ve borçlar. mine: kursiyerin kendi faturası; değilse başkasının borcu (yanlış numara denemesi için)
const BILLS = [
  { kurum: 'Çınar Elektrik', no: '6082114735', ad: 'AH*** YI***', donem: 'Ekim 2026', son: '25.11.2026', tutar: 1386.2, mine: true },
  { kurum: 'Çınar Elektrik', no: '6082114753', ad: 'ME*** KA***', donem: 'Ekim 2026', son: '25.11.2026', tutar: 3412.8, mine: false },
  { kurum: 'Dere Su İdaresi', no: '2031445589', ad: 'AH*** YI***', donem: 'Ekim 2026', son: '20.11.2026', tutar: 212.4, mine: true },
];
const KURUMLAR = [['Çınar Elektrik', 'Elektrik'], ['Dere Su İdaresi', 'Su'], ['Mavi Doğalgaz', 'Doğalgaz'], ['Kuzey Telekom', 'Telefon']];
// Dersin kullandığı değerler (faturanın kâğıdı bunlarla çizilir)
export const FATURA_BANKA = { kurum: 'Çınar Elektrik', ad: 'Ahmet Yılmaz', no: '6082 1147 35', yanlis: '6082 1147 53', tutar: '1.386,20', son: '25 Kasım 2026' };
const slug = (s) => s.toLocaleLowerCase('tr').replace(/[çğıöşü]/g, (c) => 'cgiosu'['çğıöşü'.indexOf(c)]).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const digits = (s) => String(s || '').replace(/\D/g, '');
// Yapıştırılan yazıdan IBAN'ı ayıklar (“IBAN:” gibi fazlalıklar ve boşluklar atılır)
const ibanKey = (s) => { const k = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return k.match(/TR\d{24}/)?.[0] || k.replace(/^IBAN/, ''); };
const tl = (n) => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
const code = (n) => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join('');
const low = (s) => String(s || '').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
const group4 = (s) => s.replace(/(.{4})/g, '$1 ').trim();
// IBAN denetimi (mod 97): tek hane yanlış yazılınca da yakalanır
function ibanOk(s) {
  const k = ibanKey(s);
  if (!/^TR\d{24}$/.test(k)) return false;
  const r = (k.slice(4) + k.slice(0, 4)).replace(/[A-Z]/g, (c) => c.charCodeAt(0) - 55);
  let m = 0;
  for (const ch of r) m = (m * 10 + +ch) % 97;
  return m === 1;
}

function copyText(t) {
  const ta = document.createElement('textarea');
  ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.append(ta); ta.select();
  try { document.execCommand('copy'); } catch { /* pano yoksa da sorun değil */ }
  ta.remove();
}

// Satır içi kurumsal SVG simgeler (harici URL / emoji yok)
const IC = {
  logo: '<svg class="bn-logo-svg" viewBox="0 0 36 36" fill="none" aria-hidden="true"><rect width="36" height="36" rx="10" fill="#10b981"/><path d="M18 7L7 13v2h22v-2L18 7z" fill="#fff"/><path d="M10 17h3.2v9H10zm6.4 0h3.2v9h-3.2zm6.4 0H26v9h-3.2z" fill="#d1fae5"/><path d="M7 27.5h22v2.2H7z" fill="#fff"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.77.62 2.61a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.47-1.19a2 2 0 0 1 2.11-.45c.84.29 1.71.5 2.61.62A2 2 0 0 1 22 16.92z"/></svg>',
  wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/><path d="M16 12h2"/><path d="M3 9h18"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7"/><path d="M8 7h9v9"/></svg>',
  bill: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-3-2-2.5 2-2.5-2-2.5 2L5 21V4a1 1 0 0 1 1-1z"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>',
  card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M2 10h20M6 15h4"/></svg>',
  logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.8-5"/></svg>',
  warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>',
  file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M12 18v-6M9 15l3 3 3-3"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a21.8 21.8 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 5c7 0 11 7 11 7a21.8 21.8 0 0 1-2.16 3.19M1 1l22 22"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>',
  ban: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>',
  sms: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M12 18h.01M9 7h6M9 10.5h4"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
  arrowIn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 7L7 17M16 17H7V8"/></svg>',
  arrowOut: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>',
  // Gerçekçi EMV çip, temassız (NFC) dalga ve kart ağı amblemi SVG'leri
  chip: '<svg class="bn-chip" viewBox="0 0 46 34" fill="none" aria-hidden="true"><rect x="1" y="1" width="44" height="32" rx="6" fill="url(#bnChipG)" stroke="#b38728" stroke-width="1"/><path d="M15 1v32M31 1v32M1 12h14M1 22h14M31 12h14M31 22h14M15 17h16" stroke="#8a6412" stroke-width="1" opacity=".75"/><defs><linearGradient id="bnChipG" x1="0" y1="0" x2="46" y2="34" gradientUnits="userSpaceOnUse"><stop stop-color="#f8e3a1"/><stop offset=".5" stop-color="#d9b24c"/><stop offset="1" stop-color="#f4d88a"/></linearGradient></defs></svg>',
  nfc: '<svg class="bn-nfc" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7.5 16.5a6.5 6.5 0 0 0 0-9"/><path d="M11 19a10 10 0 0 0 0-14"/><path d="M14.5 21.5a13.5 13.5 0 0 0 0-19"/></svg>',
  netDebit: '<svg class="bn-net" viewBox="0 0 48 30" fill="none" aria-hidden="true"><circle cx="19" cy="15" r="10" fill="#ef4444" fill-opacity=".92"/><circle cx="29" cy="15" r="10" fill="#f59e0b" fill-opacity=".86"/></svg>',
  netVirt: '<svg class="bn-net" viewBox="0 0 54 30" fill="none" aria-hidden="true"><rect x="2" y="4" width="50" height="22" rx="11" fill="#fff" fill-opacity=".18" stroke="#fff" stroke-opacity=".35"/><text x="27" y="19" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif" font-weight="800" font-size="11" letter-spacing="1.4">TROY</text></svg>',
};

const page = (title, html) => ({ title, html: `<div class="wp bn">${html}</div>` });

const BANKA = {
  name: 'Bankam', secure: true,
  render(path, q, ctx) {
    const st = ctx.state;
    st.bal ??= 18450.75;
    st.moves ||= [['14.10.2026', 'Emekli maaşı', 15240], ['15.10.2026', 'Elektrik faturası', -1245.5], ['16.10.2026', 'Market', -386.4]];
    st.cardOnline ??= true;
    const isAct = (p) => (p === '/hesap' ? (path === '/hesap' || path === '/') : path === p || (p === '/gonder' && (path === '/onay' || path === '/tamam')) || (p === '/odemeler' && (path === '/fatura-onay' || path === '/fatura-tamam')));
    const head = `<div class="bn-topbar">
        <span class="bn-tb-item">${IC.lock} 256-Bit SSL Güvenli İnternet Şubesi</span>
        <span class="bn-tb-right">
          <span class="bn-tb-item">${IC.phone} 444 0 222</span>
          <span class="bn-fx"><em>USD</em> <b>34,85</b></span>
          <span class="bn-fx"><em>EUR</em> <b>37,20</b></span>
        </span>
      </div>
      <header class="bn-head">
        <a class="bn-brand" data-href="${BANKA_HOST}${st.user ? '/hesap' : '/'}">${IC.logo}<span class="bn-brand-txt"><strong>Bankam</strong><small>İnternet Şubesi</small></span></a>
        ${st.user ? `<nav>
          <a class="${isAct('/hesap') ? 'on' : ''}" data-href="${BANKA_HOST}/hesap">${IC.wallet}<span>Hesaplarım</span></a>
          <a class="${isAct('/gonder') ? 'on' : ''}" data-href="${BANKA_HOST}/gonder">${IC.send}<span>Para Gönder</span></a>
          <a class="${isAct('/odemeler') ? 'on' : ''}" data-href="${BANKA_HOST}/odemeler">${IC.bill}<span>Ödemeler</span></a>
          <a class="${isAct('/kartlar') ? 'on' : ''}" data-href="${BANKA_HOST}/kartlar">${IC.card}<span>Kartlarım</span></a>
          <button type="button" class="bn-logout" data-act="logout">${IC.logout}<span>Çıkış</span></button>
        </nav>` : `<span class="bn-head-badge">${IC.shield}<span>Bireysel Bankacılık</span></span>`}
      </header>`;
    const foot = `<footer class="bn-foot">
        <span><b>© 2026 Bankam A.Ş.</b> · Bireysel İnternet Şubesi (Eğitim Benzetimi)</span>
        <span>${IC.lock} Güvenli bağlantı · 7/24 Müşteri İletişim Merkezi: 444 0 222</span>
      </footer>`;
    const err = st.err ? `<div class="bn-err">${IC.warn}<span>${st.err}</span></div>` : '';

    if (!st.user) {
      if (st.loginCode) {
        return page('Bankam: SMS doğrulama', `${head}<div class="bn-stage">
          <div class="bn-box bn-box-sms">
            <div class="bn-badge-ic">${IC.sms}</div>
            <h1>SMS doğrulama</h1>
            <p class="bn-sub">Kayıtlı cep telefonunuza <b>6 haneli tek kullanımlık kod</b> gönderdik. Güvenliğiniz için kodu aşağıya yazın:</p>
            <form class="bn-form" data-act="login2">
              <label>Doğrulama Kodu<input name="kod" class="bn-code-inp" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="••••••"></label>
              ${err}
              <button class="bn-btn bn-btn-full">Giriş Yap</button>
              <div class="bn-cbtns">
                <button type="button" class="bn-btn ghost small" data-act="resendLogin">${IC.refresh} Kodu yeniden gönder</button>
                <button type="button" class="bn-btn ghost small" data-act="backLogin">${IC.back} Geri</button>
              </div>
            </form>
            <p class="bn-note">${IC.lock}<span>Bu kodu <b>kimseyle paylaşmayın</b>. Bankam sizi telefonla arayıp bu kodu asla sormaz.</span></p>
          </div>
        </div>${foot}`);
      }
      return page('Bankam İnternet Şubesi', `${head}<div class="bn-split">
        <section class="bn-hero">
          <div class="bn-hero-tag">${IC.shield}<span>Güvenli Dijital Bankacılık</span></div>
          <h2>Tüm bankacılık işlemleriniz tek çatı altında, güvenle.</h2>
          <p>Hesap bakiyenizi anında görüntüleyin, FAST ile 7/24 para gönderin, faturalarınızı zahmetsizce ödeyin ve kart güvenliğini kendiniz yönetin.</p>
          <ul class="bn-hero-list">
            <li><span class="bn-hi">${IC.lock}</span><div><b>İki Adımlı SMS Koruması</b><small>Her giriş ve para transferinde tek kullanımlık onay kodu.</small></div></li>
            <li><span class="bn-hi">${IC.bolt}</span><div><b>Anında FAST &amp; Fatura Ödeme</b><small>Saniyeler içinde transfer, anında PDF dekont ve makbuz.</small></div></li>
            <li><span class="bn-hi">${IC.card}</span><div><b>Sanal Kart &amp; Anlık Kapatma</b><small>İnternet alışverişlerine limitli sanal kart oluşturun.</small></div></li>
          </ul>
        </section>
        <div class="bn-box">
          <div class="bn-box-head">
            <h1>İnternet Şubesi Girişi</h1>
            <p class="bn-sub">Bireysel müşteri bilgilerinizle oturum açın.</p>
          </div>
          <form class="bn-form" data-act="login">
            <label>T.C. Kimlik No<input name="tc" inputmode="numeric" maxlength="11" placeholder="11 haneli T.C. Kimlik No" autocomplete="off"></label>
            <label>Şifre<input name="sifre" type="password" inputmode="numeric" maxlength="6" placeholder="6 haneli şifre" autocomplete="off"></label>
            ${err}
            <button class="bn-btn bn-btn-full">Devam</button>
          </form>
          <p class="bn-note">${IC.lock}<span>Adres çubuğunda kilit ve <b>bankam.com.tr</b> var mı? Bankanız sizden telefonla ya da SMS ile <b>asla</b> şifre istemez.</span></p>
        </div>
      </div>${foot}`);
    }

    if (path === '/gonder') {
      const f = st.form || {};
      return page('Para Gönder - Bankam', `${head}<div class="bn-shell"><div class="bn-main">
        <div class="bn-pghead"><span class="bn-pgic">${IC.send}</span><div><h1>Para Gönder (IBAN'a)</h1><p class="bn-small">FAST / Havale / EFT ile anında transfer</p></div></div>
        <div class="bn-balstrip"><span>Gönderen hesap: <b>Vadesiz TL</b></span><span>Kullanılabilir bakiye: <b>${tl(st.bal)}</b></span></div>
        <form class="bn-form wide" data-act="send">
          <label>Alıcı IBAN<input name="iban" class="bn-iban" value="${esc(f.iban || '')}" placeholder="TR__ ____ ____ ____ ____ ____ __" autocomplete="off" spellcheck="false"></label>
          <label>Alıcının adı soyadı<input name="ad" value="${esc(f.ad || '')}" placeholder="ör. Hasan Demir" autocomplete="off"></label>
          <div class="bn-frow">
            <label>Tutar (₺)<input name="tutar" inputmode="decimal" value="${esc(f.tutar || '')}" placeholder="0,00" autocomplete="off"></label>
            <label>Açıklama<input name="acik" value="${esc(f.acik || '')}" placeholder="ör. Ekim aidatı, Daire 7" autocomplete="off"></label>
          </div>
          ${err}
          <button class="bn-btn">Devam</button>
        </form>
        <p class="bn-note">${IC.info}<span>IBAN 26 karakterdir. Elle yazmak yerine <b>kopyalayıp yapıştırın</b>: tek rakam yanlış olursa para gitmez ya da yanlış kişiye gider.</span></p>
      </div></div>${foot}`);
    }

    if (path === '/onay' && st.pending) {
      const p = st.pending;
      return page('İşlem onayı - Bankam', `${head}<div class="bn-shell"><div class="bn-main">
        <div class="bn-pghead"><span class="bn-pgic ok">${IC.check}</span><div><h1>İşlemi kontrol edin</h1><p class="bn-small">Göndermeden önce alıcı ve tutarı son kez doğrulayın</p></div></div>
        <table class="bn-tbl bn-kv">
          <tr><th>Alıcı</th><td>${esc(p.ad)}</td></tr>
          <tr><th>IBAN</th><td><code class="bn-mono">${esc(group4(p.iban))}</code></td></tr>
          <tr><th>Tutar</th><td class="bn-amt-hi"><b>${tl(p.tutar)}</b></td></tr>
          <tr><th>Açıklama</th><td>${esc(p.acik || '-')}</td></tr>
        </table>
        <form class="bn-form bn-confirm-box" data-act="confirm">
          <label>Telefonunuza gelen SMS onay kodu<input name="kod" class="bn-code-inp" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="••••••"></label>
          ${err}
          <div class="bn-cbtns">
            <button class="bn-btn">Onayla ve gönder</button>
            <button type="button" class="bn-btn ghost" data-act="cancel">Vazgeç</button>
          </div>
        </form>
      </div></div>${foot}`);
    }

    if (path === '/tamam' && st.last) {
      const l = st.last;
      return page('İşlem başarılı - Bankam', `${head}<div class="bn-shell"><div class="bn-main bn-done">
        <div class="bn-ok">${IC.check}<span><b>${tl(l.tutar)}</b> ${esc(l.ad)} adına başarıyla gönderildi.</span></div>
        <div class="bn-ref"><span>İşlem Numarası</span><b>${l.no}</b></div>
        <p class="bn-small">Ödediğinizi göstermek için <b>dekont</b> (makbuz) indirin; aidatı, kirayı ödediğiniz kişiye gönderebilirsiniz.</p>
        <div class="bn-cbtns">
          <button type="button" class="bn-btn" data-act="dekont">${IC.file} Dekontu indir (PDF)</button>
          <a class="bn-btn ghost" data-href="${BANKA_HOST}/hesap">Hesaplarıma dön</a>
        </div>
      </div></div>${foot}`);
    }

    if (path === '/odemeler') {
      const f = st.bform || {}, b = st.bill;
      const sonuc = b ? `<div class="bn-bill-res">
        <h2>Borç bilgisi</h2>
        <table class="bn-tbl bn-kv">
          <tr><th>Kurum</th><td><b>${esc(b.kurum)}</b></td></tr>
          <tr><th>Abone no</th><td><code class="bn-mono">${group4(b.no)}</code></td></tr>
          <tr><th>Abone adı</th><td><b>${b.ad}</b> <small class="bn-small">(gizlilik için kısmen gösterilir)</small></td></tr>
          <tr><th>Dönem</th><td>${b.donem}</td></tr>
          <tr><th>Son ödeme tarihi</th><td>${b.son}</td></tr>
          <tr><th>Ödenecek tutar</th><td class="bn-amt-hi"><b>${tl(b.tutar)}</b></td></tr>
        </table>
        <div class="bn-balstrip"><span>Gönderen hesap: <b>Vadesiz TL</b></span><span>Bakiye: <b>${tl(st.bal)}</b></span></div>
        <button type="button" class="bn-btn" data-act="billpay">Öde</button>
      </div>` : '';
      return page('Fatura Öde - Bankam', `${head}<div class="bn-shell"><div class="bn-main">
        <div class="bn-pghead"><span class="bn-pgic">${IC.bill}</span><div><h1>Fatura Öde</h1><p class="bn-small">Elektrik, su, doğalgaz ve telefon faturalarınızı komisyonsuz ödeyin</p></div></div>
        <form class="bn-form wide" data-act="billq">
          <div class="bn-frow">
            <label>Kurum<select name="kurum"><option value="">Kurum seçin</option>${KURUMLAR.map(([k, t]) => `<option value="${k}"${f.kurum === k ? ' selected' : ''}>${t}: ${k}</option>`).join('')}</select></label>
            <label>Abone numarası (tesisat no)<input name="no" inputmode="numeric" value="${esc(f.no || '')}" placeholder="Faturada yazan numara" autocomplete="off"></label>
          </div>
          ${err}
          <button class="bn-btn">Borç sorgula</button>
        </form>
        ${sonuc}
        <p class="bn-note">${IC.info}<span>Ödemeden önce <b>adı</b> ve <b>tutarı</b> kontrol edin. Numarayı yanlış yazarsanız başkasının borcu çıkabilir.</span></p>
      </div></div>${foot}`);
    }

    if (path === '/fatura-onay' && st.bpend) {
      const p = st.bpend;
      return page('Fatura onayı - Bankam', `${head}<div class="bn-shell"><div class="bn-main">
        <div class="bn-pghead"><span class="bn-pgic ok">${IC.check}</span><div><h1>Ödemeyi kontrol edin</h1><p class="bn-small">Fatura bilgilerini onaylayıp SMS kodunu girin</p></div></div>
        <table class="bn-tbl bn-kv">
          <tr><th>Kurum</th><td>${esc(p.kurum)}</td></tr>
          <tr><th>Abone no</th><td><code class="bn-mono">${group4(p.no)}</code></td></tr>
          <tr><th>Abone adı</th><td>${p.ad}</td></tr>
          <tr><th>Tutar</th><td class="bn-amt-hi"><b>${tl(p.tutar)}</b></td></tr>
        </table>
        <form class="bn-form bn-confirm-box" data-act="billconfirm">
          <label>Telefonunuza gelen SMS onay kodu<input name="kod" class="bn-code-inp" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="••••••"></label>
          ${err}
          <div class="bn-cbtns">
            <button class="bn-btn">Onayla ve öde</button>
            <button type="button" class="bn-btn ghost" data-act="billcancel">Vazgeç</button>
          </div>
        </form>
      </div></div>${foot}`);
    }

    if (path === '/fatura-tamam' && st.lastBill) {
      const l = st.lastBill;
      return page('Fatura ödendi - Bankam', `${head}<div class="bn-shell"><div class="bn-main bn-done">
        <div class="bn-ok">${IC.check}<span><b>${tl(l.tutar)}</b> ${esc(l.kurum)} faturası ödendi.</span></div>
        <div class="bn-ref"><span>İşlem Numarası</span><b>${l.no}</b></div>
        <p class="bn-small">Ödediğinizi gösteren <b>makbuzu</b> (dekont) PDF olarak indirip saklayın.</p>
        <div class="bn-cbtns">
          <button type="button" class="bn-btn" data-act="billreceipt">${IC.file} Makbuzu indir (PDF)</button>
          <button type="button" class="bn-btn ghost" data-act="billauto">${IC.info} Otomatik ödeme talimatı nedir?</button>
        </div>
        ${st.autoInfo ? `<div class="bn-note"><div><b>Otomatik ödeme talimatı:</b> fatura her ay kesilince bankanız tutarı kendiliğinden öder.<br>+ Son günü kaçırıp gecikme zammı ödemezsiniz.<br>− Tutar ne çıkarsa çıkar ödenir (bu ay fatura yüksek gelse bile). Hesapta para yoksa ödeme olmaz.<br>→ Talimat verirseniz hesabınızı ve faturayı her ay yine de kontrol edin. Vazgeçmek için aynı menüden talimatı silersiniz.</div></div>` : ''}
      </div></div>${foot}`);
    }

    if (path === '/kartlar') {
      const v = st.vcard;
      const vc = v ? `<div class="bn-card virt">
          <div class="bn-card-top"><span class="bn-card-brand"><small>SANAL KART</small><em>${v.months} ay geçerli</em></span>${IC.nfc}</div>
          <div class="bn-card-mid">${IC.chip}<span class="bn-card-lim">Limit <b>${tl(v.limit)}</b></span></div>
          <b class="bn-cno">${st.show ? group4(v.no) : '•••• •••• •••• ' + v.no.slice(-4)}</b>
          <div class="bn-card-bot"><span><small>SKT</small><b>${v.skt}</b></span><span><small>CVV</small><b>${st.show ? v.cvv : '•••'}</b></span>${IC.netVirt}</div>
        </div>
        <div class="bn-cbtns">
          <button type="button" class="bn-btn ghost" data-act="show">${st.show ? IC.eyeOff : IC.eye} ${st.show ? 'Gizle' : 'Bilgileri göster'}</button>
          <button type="button" class="bn-btn ghost" data-act="copyno">${IC.copy} Numarayı kopyala</button>
          <button type="button" class="bn-btn ghost danger" data-act="vdel">${IC.trash} Sanal kartı sil</button>
        </div>`
        : `<form class="bn-form wide bn-vform" data-act="vcard">
          <div class="bn-vform-head">${IC.shield}<div><b>Sanal kart oluştur</b><p class="bn-small">İnternet alışverişleri için ayrı bir kart numarası. Yalnızca belirlediğiniz limit kadar harcanabilir.</p></div></div>
          <label>Limit (₺)<input name="limit" inputmode="numeric" placeholder="ör. 500" autocomplete="off"></label>
          <div class="bn-radio"><span>Geçerlilik:</span> <label><input type="radio" name="ay" value="1" checked> 1 ay</label><label><input type="radio" name="ay" value="6"> 6 ay</label><label><input type="radio" name="ay" value="12"> 1 yıl</label></div>
          ${err}
          <button class="bn-btn">Oluştur</button>
        </form>`;
      return page('Kartlarım - Bankam', `${head}<div class="bn-shell"><div class="bn-main">
        <div class="bn-pghead"><span class="bn-pgic">${IC.card}</span><div><h1>Kartlarım</h1><p class="bn-small">Banka kartı ve sanal kart güvenlik ayarları</p></div></div>
        <div class="bn-cards">
          <div class="bn-card-col">
            <div class="bn-card${st.cardBlocked ? ' is-blocked' : ''}">
              <div class="bn-card-top"><span class="bn-card-brand"><small>BANKAM KART</small><em>Banka Kartı</em></span>${IC.nfc}</div>
              <div class="bn-card-mid">${IC.chip}<span class="bn-card-lim">${st.cardBlocked ? 'GEÇİCİ KAPALI' : 'VADESİZ TL'}</span></div>
              <b class="bn-cno">•••• •••• •••• 4417</b>
              <div class="bn-card-bot"><span><small>HESABA BAĞLI</small><b>${tl(st.bal)}</b></span>${IC.netDebit}</div>
            </div>
            <div class="bn-card-ctrl">
              <label class="bn-sw"><input type="checkbox" class="bn-online" ${st.cardOnline ? 'checked' : ''}><span class="bn-sw-track"></span><span class="bn-sw-lbl">İnternet alışverişine açık</span></label>
              <p class="bn-small">${st.cardOnline ? 'Bu kartla internette alışveriş yapılabilir.' : 'Bu kart internette kullanılamaz: numarası çalınsa bile internetten harcama yapılamaz.'}</p>
              ${st.cardBlocked ? `<div class="bn-err">${IC.ban}<span><b>Kart geçici olarak kapalı.</b> Hiçbir yerde (internet, market, ATM) kullanılamaz.</span></div><button type="button" class="bn-btn ghost small" data-act="unblock">Kartı yeniden aç</button>`
                : `<button type="button" class="bn-btn ghost small danger" data-act="block">${IC.ban} Kartı geçici olarak kapat</button><p class="bn-small">Kartınız kaybolduysa ya da bilgileri çalındıysa hemen kapatın.</p>`}
            </div>
          </div>
          <div class="bn-card-col">${vc}</div>
        </div>
      </div></div>${foot}`);
    }

    return page('Hesaplarım - Bankam', `${head}<div class="bn-shell"><div class="bn-main">
      <div class="bn-greet"><div><h1>Hesap Özeti</h1><p class="bn-small">Vadesiz TL hesabınız ve güncel hareketleriniz</p></div><span class="bn-status-pill">${IC.shield} Oturum güvenli</span></div>
      <div class="bn-acc">
        <div class="bn-acc-left">
          <small>Vadesiz TL Hesabı · Şube 1042</small>
          <b class="bn-bal">${tl(st.bal)}</b>
          <span class="bn-acc-tag">Kullanılabilir bakiye</span>
        </div>
        <div class="bn-ibanrow">
          <small>IBAN Numaranız</small>
          <div class="bn-iban-box"><code>${MY_IBAN}</code><button type="button" class="bn-btn ghost small" data-act="copyiban">${IC.copy} Kopyala</button></div>
        </div>
      </div>
      <div class="bn-quick">
        <a class="bn-qtile" data-href="${BANKA_HOST}/gonder"><span class="bn-qic q-em">${IC.send}</span><div><b>Para Gönder</b><small>IBAN / FAST transferi</small></div></a>
        <a class="bn-qtile" data-href="${BANKA_HOST}/odemeler"><span class="bn-qic q-nv">${IC.bill}</span><div><b>Fatura Öde</b><small>Elektrik, su, doğalgaz</small></div></a>
        <a class="bn-qtile" data-href="${BANKA_HOST}/kartlar"><span class="bn-qic q-tl">${IC.card}</span><div><b>Kartlarım</b><small>Sanal kart &amp; güvenlik</small></div></a>
      </div>
      <div class="bn-sec-head"><h2>Son hareketler</h2><span class="bn-small">${st.moves.length} işlem</span></div>
      <div class="bn-tbl-wrap">
        <table class="bn-tbl bn-moves">
          <thead><tr><th>Tarih</th><th>Açıklama</th><th class="r">Tutar</th></tr></thead>
          <tbody>${st.moves.map((m, i) => [m, i]).reverse().map(([[d, a, t, flag], i]) => `<tr class="${flag === 'sus' ? 'is-sus' : ''}">
            <td class="bn-mdate">${d}</td>
            <td><div class="bn-mdesc"><span class="bn-mic ${t < 0 ? 'out' : 'in'}">${t < 0 ? IC.arrowOut : IC.arrowIn}</span><div><b>${esc(a)}</b>${flag === 'sus' ? `<div class="bn-flag"><button type="button" class="bn-btn ghost small danger" data-act="dispute" data-v="${i}">${IC.warn} Bu harcamayı ben yapmadım: itiraz et</button></div>` : flag === 'itiraz' ? `<div class="bn-flag-ok">${IC.check}<span>İtirazınız alındı. Banka inceleyip size bilgi verecek.</span></div>` : ''}</div></div></td>
            <td class="bn-mamt ${t < 0 ? 'neg' : 'pos'}">${t < 0 ? '' : '+'}${tl(t)}</td>
          </tr>`).join('')}</tbody>
        </table>
      </div>
    </div></div>${foot}`);
  },
  mount(el, ctx) {
    const inp = el.querySelector('.bn-iban');
    if (inp) inp.addEventListener('paste', () => setTimeout(() => {
      const k = ibanKey(inp.value);
      if (/^TR\d{24}$/.test(k)) inp.value = group4(k); // banka sitesi gibi: dörtlü gruplar hâlinde gösterir
      ctx.emit('bank-iban-paste', { valid: ibanOk(k), same: k === ibanKey(YONETICI.iban) });
    }, 0));
    el.querySelector('.bn-online')?.addEventListener('change', (e) => { ctx.state.cardOnline = e.target.checked; ctx.emit('bank-card-online', { on: e.target.checked }); ctx.refresh(); });
    if (ctx.loc.path === '/odemeler' && ctx.state.user) ctx.emit('bill-open');
    return 0;
  },
  act(a, v, ctx, el) {
    const st = ctx.state;
    st.err = '';
    // SMS bildirimi: kod doğru girilince kapanır (sayfadaki düğmelerin üstünü kapatmasın)
    const sms = (what, c) => { st.smsEl?.remove(); st.smsEl = ctx.desk.toast('SMS · BANKAM', `${what} için doğrulama kodunuz: <b>${c}</b>. Bu kodu kimseyle paylaşmayın.`, '💬', 30000); };
    const smsDone = () => { st.smsEl?.remove(); st.smsEl = null; };
    if (a === 'login') {
      if (digits(v.tc) !== KURS_TC || v.sifre !== BANKA_SIFRE) { st.err = 'T.C. Kimlik No veya şifre hatalı.'; ctx.emit('bank-login-err'); ctx.refresh(); return; }
      st.loginCode = code(6);
      ctx.refresh();
      setTimeout(() => sms('İnternet şubesi girişi', st.loginCode), 700);
      return;
    }
    if (a === 'resendLogin') {
      st.loginCode = code(6);
      ctx.refresh();
      setTimeout(() => sms('İnternet şubesi girişi', st.loginCode), 300);
      return;
    }
    if (a === 'backLogin') { st.loginCode = ''; st.err = ''; smsDone(); ctx.refresh(); return; }
    if (a === 'login2') {
      if (digits(v.kod) !== st.loginCode) { st.err = 'Kod hatalı. SMS\'teki 6 haneli kodu yazın.'; ctx.refresh(); return; }
      st.user = true; st.loginCode = null; smsDone();
      ctx.emit('bank-login');
      ctx.go('/hesap');
      return;
    }
    if (a === 'logout') { st.user = false; st.show = false; ctx.emit('bank-logout'); ctx.go('/'); return; }
    if (a === 'copyiban') { copyText(MY_IBAN); ctx.desk.toast('Kopyalandı', 'IBAN panoya kopyalandı; istediğiniz yere Ctrl + V ile yapıştırın.', '📋', 3000); ctx.emit('bank-iban-copy'); return; }
    if (a === 'send') {
      st.form = v;
      const tutar = parseFloat(String(v.tutar).replace(/\./g, '').replace(',', '.'));
      let reason = null;
      if (!ibanOk(v.iban)) { reason = 'iban'; st.err = ibanKey(v.iban).length !== 26 ? `IBAN 26 karakter olmalı; siz ${ibanKey(v.iban).length} karakter yazdınız.` : 'IBAN hatalı: bir rakam yanlış yazılmış olabilir. Elle yazmak yerine kopyalayıp yapıştırın.'; }
      else if (ibanKey(v.iban) === ibanKey(YONETICI.iban) && low(v.ad) !== low(YONETICI.ad)) { reason = 'ad'; st.err = 'Alıcının adı soyadı bu IBAN\'ın sahibiyle uyuşmuyor. Adı, mesajda yazdığı gibi yazın.'; }
      else if (ibanKey(v.iban) !== ibanKey(YONETICI.iban)) { reason = 'other'; st.err = 'Bu alıştırmada yalnızca apartman yöneticisinin IBAN\'ına para gönderilebilir.'; }
      else if (!(tutar > 0)) { reason = 'tutar'; st.err = 'Tutarı yazın (ör. 750).'; }
      else if (tutar > st.bal) { reason = 'bakiye'; st.err = 'Bakiye yetersiz.'; }
      ctx.emit('bank-send', { ok: !reason, reason, tutar: tutar || 0 });
      if (reason) { ctx.refresh(); return; }
      st.pending = { iban: ibanKey(v.iban), ad: v.ad, tutar, acik: v.acik, code: code(6) };
      ctx.go('/onay');
      setTimeout(() => sms(`${tl(tutar)} tutarındaki para gönderme işlemi`, st.pending.code), 700);
      return;
    }
    if (a === 'cancel') { st.pending = null; ctx.go('/gonder'); return; }
    if (a === 'confirm') {
      const p = st.pending;
      if (!p) return;
      if (digits(v.kod) !== p.code) { st.err = 'Kod hatalı. SMS\'teki 6 haneli kodu yazın.'; ctx.refresh(); return; }
      smsDone();
      st.bal -= p.tutar;
      const d = ctx.desk.now();
      const date = d.toLocaleDateString('tr-TR');
      st.moves.push([date, `${p.ad}: ${p.acik || 'Para gönderme'}`, -p.tutar]);
      st.last = { ...p, no: 'FAST' + code(10), date, time: d.toTimeString().slice(0, 5) };
      st.pending = null; st.form = {};
      ctx.emit('bank-transfer', { tutar: p.tutar, ad: p.ad, acik: p.acik || '' });
      ctx.go('/tamam');
      return;
    }
    if (a === 'billq') {
      st.bform = v; st.bill = null;
      const no = digits(v.no);
      const b = BILLS.find((x) => x.kurum === v.kurum && x.no === no);
      let reason = null;
      if (!v.kurum) { reason = 'kurum'; st.err = 'Önce listeden kurumu seçin.'; }
      else if (!no) { reason = 'bos'; st.err = 'Abone numarasını yazın. Faturanın üstünde yazar.'; }
      else if (!b) { reason = 'yok'; st.err = 'Borç bulunamadı. Kurumu ve abone numarasını faturadan bakıp yeniden kontrol edin.'; }
      else if (st.paidBills?.[b.no]) { reason = 'odendi'; st.err = 'Borç bulunamadı: bu aboneliğin ödenmemiş faturası yok (ödenmiş olabilir).'; }
      else st.bill = b;
      ctx.emit('bill-query', { found: !reason, mine: !!st.bill?.mine, reason, tutar: st.bill?.tutar || 0, kurum: v.kurum });
      ctx.refresh();
      return;
    }
    if (a === 'billpay') {
      const b = st.bill;
      if (!b) return;
      if (!b.mine) { st.err = 'Bu fatura sizin adınıza değil. Gerçekte yanlış kişinin faturası ödenirse para çoğu zaman geri gelmez; alıştırmada ödenmiyor. Abone numarasını faturadan kontrol edin.'; ctx.emit('bill-pay-other'); ctx.refresh(); return; }
      st.bpend = { ...b, code: code(6) };
      ctx.go('/fatura-onay');
      setTimeout(() => sms(`${tl(b.tutar)} tutarındaki ${b.kurum} fatura ödemesi`, st.bpend.code), 700);
      return;
    }
    if (a === 'billcancel') { st.bpend = null; smsDone(); ctx.go('/odemeler'); return; }
    if (a === 'billconfirm') {
      const p = st.bpend;
      if (!p) return;
      if (digits(v.kod) !== p.code) { st.err = 'Kod hatalı. SMS\'teki 6 haneli kodu yazın.'; ctx.refresh(); return; }
      smsDone();
      st.bal -= p.tutar;
      (st.paidBills ||= {})[p.no] = true;
      const d = ctx.desk.now();
      st.moves.push([d.toLocaleDateString('tr-TR'), `${p.kurum} faturası`, -p.tutar]);
      st.lastBill = { ...p, no2: p.no, no: 'FTR' + code(10), date: d.toLocaleDateString('tr-TR'), time: d.toTimeString().slice(0, 5) };
      st.bpend = null; st.bill = null; st.bform = {}; st.autoInfo = false;
      ctx.emit('bill-paid', { tutar: p.tutar, kurum: p.kurum });
      ctx.go('/fatura-tamam');
      return;
    }
    if (a === 'billauto') { st.autoInfo = !st.autoInfo; ctx.emit('bill-auto-info', { on: st.autoInfo }); ctx.refresh(); return; }
    if (a === 'billreceipt') {
      const l = st.lastBill;
      const name = `fatura-makbuz-${slug(l.kurum)}.pdf`;
      ctx.download(name, { pages: [`<p class="pdf-org">BANKAM A.Ş.</p><h3>Fatura Ödeme Makbuzu</h3><table class="pdf-tbl"><tr><td>İşlem tarihi</td><td>${l.date} ${l.time}</td></tr><tr><td>İşlem no</td><td>${l.no}</td></tr><tr><td>Kurum</td><td>${esc(l.kurum)}</td></tr><tr><td>Abone no</td><td>${group4(l.no2)}</td></tr><tr><td>Abone adı</td><td>${l.ad}</td></tr><tr><td>Fatura dönemi</td><td>${l.donem}</td></tr><tr><td>Ödeme hesabı</td><td>${MY_IBAN}</td></tr><tr><th>Ödenen tutar</th><th>${tl(l.tutar)}</th></tr></table><p class="pdf-small">Bu makbuz elektronik ortamda üretilmiştir; imza gerektirmez.</p>`] });
      ctx.emit('bill-receipt', { name });
      return;
    }
    if (a === 'dekont') {
      const l = st.last;
      const name = `dekont-${(l.acik || 'odeme').toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'odeme'}.pdf`;
      ctx.download(name, { pages: [`<p class="pdf-org">BANKAM A.Ş.</p><h3>Para Gönderme Dekontu (FAST)</h3><table class="pdf-tbl"><tr><td>İşlem tarihi</td><td>${l.date} ${l.time}</td></tr><tr><td>İşlem no</td><td>${l.no}</td></tr><tr><td>Gönderen</td><td>${MY_IBAN}</td></tr><tr><td>Alıcı</td><td>${esc(l.ad)} · ${esc(group4(l.iban))}</td></tr><tr><td>Açıklama</td><td>${esc(l.acik || '-')}</td></tr><tr><th>Tutar</th><th>${tl(l.tutar)}</th></tr></table><p class="pdf-small">Bu dekont elektronik ortamda üretilmiştir; imza gerektirmez.</p>`] });
      ctx.emit('bank-dekont', { name });
      return;
    }
    if (a === 'vcard') {
      const limit = parseInt(digits(v.limit), 10);
      if (!limit) { st.err = 'Limiti yazın (ör. 500).'; ctx.refresh(); return; }
      if (limit > st.bal) { st.err = 'Limit, hesabınızdaki paradan büyük olamaz.'; ctx.refresh(); return; }
      const m = +v.ay || 1, d = ctx.desk.now();
      const e = new Date(d.getFullYear(), d.getMonth() + m, 1);
      st.vcard = { limit, months: m, no: '5' + code(15), cvv: code(3), skt: `${String(e.getMonth() + 1).padStart(2, '0')}/${String(e.getFullYear()).slice(-2)}` };
      st.show = false;
      ctx.emit('bank-vcard', { limit, months: m });
      ctx.refresh();
      return;
    }
    if (a === 'show') { st.show = !st.show; ctx.emit('bank-vcard-show', { on: st.show }); ctx.refresh(); return; }
    if (a === 'copyno') { copyText(st.vcard.no); ctx.desk.toast('Kopyalandı', 'Sanal kart numarası panoya kopyalandı.', '📋', 3000); ctx.emit('bank-vcard-copy'); return; }
    if (a === 'vdel') { st.vcard = null; ctx.emit('bank-vcard-del'); ctx.refresh(); return; }
    if (a === 'block' || a === 'unblock') { st.cardBlocked = a === 'block'; ctx.emit('bank-card-block', { on: st.cardBlocked }); ctx.refresh(); return; }
    if (a === 'dispute') {
      const m = st.moves[+el.dataset.v];
      if (!m) return;
      m[3] = 'itiraz';
      ctx.emit('bank-dispute', { what: m[1], tutar: -m[2], blocked: !!st.cardBlocked });
      ctx.refresh();
    }
  },
};

export const BANKA_SITES = { [BANKA_HOST]: BANKA };
