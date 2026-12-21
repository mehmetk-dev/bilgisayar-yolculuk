// "Şifremi unuttum" akışı: giriş, yanlış şifre, e-posta ya da telefona doğrulama kodu, yeni şifre (uydurma site).
// Ayrıca “Hesap oluştur” akışı (/kayit…): ad, doğum tarihi, kullanıcı adı, şifre, telefon + SMS kodu, şartlar; adres ornek.com ile biter.
// Kod, ekranın köşesinde “SMS” olarak görünür. Gerçek sitelerde olduğu gibi kod yalnızca sitenin kendisine yazılır.
import { esc } from './util.js';
import { strength } from '../lessons/scenes.js';

const IC = {
  logo: '<svg class="eh-logo-svg" viewBox="0 0 36 36" fill="none" aria-hidden="true"><rect width="36" height="36" rx="10" fill="#1a73e8"/><path d="M18 6l10 4v7.5c0 6.2-4.3 11.4-10 12.8-5.7-1.4-10-6.6-10-12.8V10l10-4z" fill="#fff" fill-opacity=".95"/><circle cx="18" cy="15.5" r="3" fill="#1a73e8"/><path d="M16.5 17.5h3l.6 5h-4.2l.6-5z" fill="#1a73e8"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>',
  checkCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.8-5"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M12 18h.01"/></svg>',
  device: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-3.8 3.6-6.5 8-6.5s8 2.7 8 6.5"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z"/></svg>',
  logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>',
  warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a21.8 21.8 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 5c7 0 11 7 11 7a21.8 21.8 0 0 1-2.16 3.19M1 1l22 22"/></svg>',
  key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="M10.8 12.2L20 3M16 7l3 3M13.5 9.5l2.5 2.5"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
};

const page = (title, html, cls = '') => ({ title, html: `<div class="wp eh ${cls}">${html}</div>` });
export const HESAP_MAIL = 'ogrenci@ornek.com';
export const HESAP_ESKI = 'Kedi2019';
const head = `<header class="eh-head"><a class="eh-brand" data-href="www.e-hesabim.com.tr">${IC.logo}<span class="eh-brand-txt"><b>E-Hesabım</b><small>Kişisel Hesap &amp; E-Posta</small></span></a><nav><a data-href="www.e-hesabim.com.tr">Giriş</a><a class="eh-nav-cta" data-href="www.e-hesabim.com.tr/kayit">Hesap Oluştur</a></nav></header>`;
const foot = '<footer class="eh-foot"><span>© 2026 E-Hesabım · Gizlilik ve Şartlar</span><span>Türkçe (Türkiye) · Yardım Merkezi</span></footer>';
const err = (st, k) => (st.err?.[k] ? `<small class="wf-err eh-err">${IC.warn}<span>${st.err[k]}</span></small>` : '');

// ---- Hesap oluşturma (/kayit…): gerçek e-posta sitelerindeki adımların genel hali ----
export const HESAP_ALAN = 'ornek.com';
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const KAYIT = ['/kayit', '/kayit/adres', '/kayit/sifre', '/kayit/telefon', '/kayit/kod', '/kayit/sartlar'];
const KAYIT_ETIKET = ['Ad', 'Adres', 'Şifre', 'Telefon', 'Kod', 'Şartlar'];
const DERS_ADI = 'ayse.yilmaz1958@ornek.com';
const DERS_SIFRE = 'MaviKedi!Yol47';
// app.js masaüstünü sıfırlayıp kaydedilen ders adımını açtığında, site state'i de sıfırdır.
// Yalnızca bellekte tutulan sentetik önkoşulları yeniden kur; gerçek veriye erişilmez/yazılmaz.
export function hazirlaHesapDersDevami(c, adim) {
  const ws = (c.d.webState ||= {});
  const st = (ws['e-hesabim.com.tr'] = {});
  const kisi = { ad: 'Ayşe', soyad: 'Yılmaz', gun: '12', ay: '3', yil: '1958', user: 'ayse.yilmaz1958' };
  const sonraki = { ad: 'Ayşe', soyad: 'Yılmaz', gun: '12', ay: '3', yil: '1958', user: 'ayse.yilmaz1958', p1: DERS_SIFRE, p2: DERS_SIFRE, tel: '05551234567', kurt: '' };
  st.f = { ...kisi };
  st.err = {};
  st.sug = null;
  st.ks = 0;
  if (adim === 'user') st.ks = 1;
  if (adim === 'oner') { st.ks = 1; st.f.user = 'ayse.yilmaz'; st.sug = ['ayse.yilmaz1958', 'ayse.yilmaz.58', 'ayseyilmaz1958']; }
  if (adim === 'sifre') { st.ks = 2; st.f = { ...kisi, user: 'ayse.yilmaz1958' }; }
  if (adim === 'telefon') { st.ks = 3; st.f = { ...sonraki }; st.demoPassSeeded = true; }
  if (adim === 'kod') {
    st.ks = 4; st.f = { ...sonraki }; st.demoPassSeeded = true;
    st.code = String(Math.floor(100000 + Math.random() * 900000));
    c.d.toast('SMS · E-HESABIM', `Alıştırma kodunuz: <b>${st.code}</b>. Bu kodu yalnızca bu sayfaya yazın.`, '💬', 40000);
  }
  if (adim === 'sartlar') { st.ks = 5; st.f = { ...sonraki }; st.demoPassSeeded = true; }
  if (adim === 'giris') {
    st.acct = { mail: DERS_ADI, pass: DERS_SIFRE, tel: '05551234567', demo: true };
  }
  if (adim !== 'sifre') st.sifre = adim === 'ad' || adim === 'user' || adim === 'oner' ? null : DERS_SIFRE;
  st.sifreDenendi = false;
  st.show = false;
  c.L.mail = DERS_ADI;
}
const TR = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
const sade = (t) => String(t || '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (h) => TR[h]).replace(/[^a-z0-9]/g, '');
const ALINMIS = ['ogrenci', 'kursiyer', 'ahmet.yilmaz', 'mehmet.kaya', 'ali.demir', 'fatma.kaya'];
const alinmis = (u, st) => {
  const a = sade(st.f?.ad), s = sade(st.f?.soyad);
  if (ALINMIS.includes(u)) return true;
  return !!(a && s && (u === `${a}${s}` || new RegExp(`^${a}\\.?${s}\\d{0,2}$`).test(u)));
};
const yilOf = (st) => String(st.f?.yil || '').padStart(4, '0');
const oneriler = (st) => {
  const a = sade(st.f?.ad), s = sade(st.f?.soyad), y = yilOf(st);
  return [`${a}.${s}${y}`, `${a}.${s}.${y.slice(2)}`, `${a}${s}${y}`];
};
const stepper = (n, labels = KAYIT_ETIKET) => `<div class="eh-stepper" aria-label="Adım ${n} / ${labels.length}">
  <ol>${labels.map((lbl, i) => {
    const k = i + 1, cls = k < n ? 'done' : k === n ? 'cur' : '';
    return `<li class="${cls}"><span class="eh-dot">${k < n ? IC.check : k}</span><small>${lbl}</small></li>`;
  }).join('')}</ol>
  <p class="eh-step-txt">Adım ${n} / ${labels.length}</p>
</div>`;
const adim = (n) => stepper(n, KAYIT_ETIKET);
const val = (st, k) => esc(st.f?.[k] ?? '');
const kayitSayfa = (path, st) => {
  const sira = KAYIT.indexOf(path);
  if (sira < 0) return page('Sayfa yok', `${head}<div class="eh-wrap"><div class="eh-cardbox eh-center"><h1>Sayfa bulunamadı</h1><p><a class="eh-link" data-href="www.e-hesabim.com.tr">Ana sayfaya dönün</a></p></div></div>${foot}`);
  if (sira > (st.ks || 0)) return page('Önce önceki adımlar', `${head}<div class="eh-wrap"><div class="eh-cardbox eh-center"><h1>Önce bir önceki adımı bitirin</h1><p><a class="eh-btn-link" data-href="www.e-hesabim.com.tr/kayit">Hesap oluşturmaya baştan başlayın</a></p></div></div>${foot}`);
  if (path === '/kayit') {
    const gun = val(st, 'gun'), yil = val(st, 'yil');
    return page('Hesap oluştur', `${head}<div class="eh-wrap"><form class="ed-login eh-cardbox" data-act="k-ad">${adim(1)}<h1>Hesap oluşturun</h1><p class="eh-sub">E-Hesabım kimliğinizi oluşturmak için bilgilerinizi girin.</p>
      <div class="ed-note eh-note">${IC.info}<span><b>Alıştırma:</b> Ders kartındaki örnek bilgileri kullanın. Gerçek adınızı, doğum tarihinizi veya telefon numaranızı girmeyin.</span></div>
      <div class="eh-row2"><label>Ad<input name="ad" autocomplete="off" value="${val(st, 'ad')}"></label><label>Soyad<input name="soyad" autocomplete="off" value="${val(st, 'soyad')}"></label></div>${err(st, 'ad')}${err(st, 'soyad')}
      <div class="eh-dob"><label>Gün<input name="gun" maxlength="2" inputmode="numeric" autocomplete="off" placeholder="GG" value="${gun}"></label>
      <label class="eh-dob-ay">Ay<select name="ay"><option value="">Seçin</option>${AYLAR.map((m, i) => `<option value="${i + 1}"${String(st.f?.ay) === String(i + 1) ? ' selected' : ''}>${m}</option>`).join('')}</select></label>
      <label>Yıl<input name="yil" maxlength="4" inputmode="numeric" autocomplete="off" placeholder="YYYY" value="${yil}"></label></div>${err(st, 'dogum')}
      <div class="eh-actions"><a class="eh-link" data-href="www.e-hesabim.com.tr">Giriş yap</a><button class="ed-btn">Sonraki</button></div></form></div>${foot}`);
  }
  if (path === '/kayit/adres') {
    const sug = st.sug?.length ? `<div class="ed-note eh-note eh-sug"><div><b>Bu ad alınmış.</b> Şunlardan birini seçebilirsiniz:<div class="eh-sug-list">${st.sug.map((u) => `<button type="button" class="ed-btn ghost small" data-act="k-pick" data-user="${esc(u)}">${esc(u)}@${HESAP_ALAN}</button>`).join('')}</div></div></div>` : '';
    return page('Kullanıcı adı', `${head}<div class="eh-wrap"><form class="ed-login eh-cardbox" data-act="k-adres">${adim(2)}<h1>E-posta adresiniz ne olsun?</h1><p class="eh-sub">Adresiniz <b>kullanıcı adı@${HESAP_ALAN}</b> biçiminde olur. Yalnızca <b>küçük harf (a-z), rakam ve nokta</b> kullanın; Türkçe harf (ç, ğ, ı, ö, ş, ü) ve boşluk olmaz.</p>
      <label>Kullanıcı adı<span class="eh-mail-inp"><input name="user" autocomplete="off" spellcheck="false" placeholder="ornek.ad1960" value="${val(st, 'user')}"><span>@${HESAP_ALAN}</span></span></label>${err(st, 'user')}${sug}
      <div class="eh-actions"><span></span><button class="ed-btn">Sonraki</button></div></form></div>${foot}`);
  }
  if (path === '/kayit/sifre') {
    const p1 = st.f?.p1 || '', s = p1 ? strength(p1) : -1, tip = st.show ? 'text' : 'password';
    const metre = p1 && st.sifreDenendi ? `<div class="eh-metre"><div class="pw-meter"><i data-s="${Math.max(s, 0)}" style="width:${(Math.max(s, 0) + 1) * 20}%"></i></div><small>${['Çok zayıf', 'Zayıf', 'Orta', 'İyi', 'Çok güçlü'][Math.max(s, 0)]}</small></div>` : '';
    return page('Şifre', `${head}<div class="eh-wrap"><form class="ed-login eh-cardbox" data-act="k-sifre">${adim(3)}<h1>Bir şifre belirleyin</h1><p class="eh-sub">Bu alıştırmada <b>en az 12 karakter</b> gerekiyor. Üç dört kelimelik uzun bir cümle uydurun. Başka bir yerde kullandığınız şifreyi yazmayın.</p>
      <label>Şifre<input name="p1" type="${tip}" autocomplete="off" value="${esc(p1)}"></label>${err(st, 'p1')}${metre}<label>Şifre (tekrar)<input name="p2" type="${tip}" autocomplete="off" value="${val(st, 'p2')}"></label>${err(st, 'p2')}
      <button type="button" class="ed-btn ghost small eh-eye" data-act="k-goster">${st.show ? IC.eyeOff : IC.eye}<span>${st.show ? 'Şifreyi gizle' : 'Şifreyi göster'}</span></button>
      <div class="eh-actions"><span></span><button class="ed-btn">Sonraki</button></div></form></div>${foot}`);
  }
  if (path === '/kayit/telefon') {
    return page('Telefon', `${head}<div class="eh-wrap"><form class="ed-login eh-cardbox" data-act="k-telefon">${adim(4)}<h1>Kurtarma telefonu</h1><p class="eh-sub">Karttaki örnek numarayı kullanın. Alıştırma kodu, ekranın köşesinde görünür.</p>
      <label>Cep telefonu<input name="tel" inputmode="tel" autocomplete="off" placeholder="05xx xxx xx xx" value="${val(st, 'tel')}"></label>${err(st, 'tel')}
      <label>Kurtarma e-postası <small>(isteğe bağlı)</small><input name="kurt" autocomplete="off" spellcheck="false" placeholder="istegebagli@ornek.com" value="${val(st, 'kurt')}"></label>${err(st, 'kurt')}
      <p class="ed-small">Kurtarma e-postası, başka bir adresiniz varsa yardımcı olur. Yoksa boş bırakabilirsiniz.</p>
      <div class="eh-actions"><a class="eh-link-back" data-href="www.e-hesabim.com.tr/kayit/sifre">${IC.back} Şifreyi değiştir</a><button class="ed-btn">Kod gönder</button></div></form></div>${foot}`);
  }
  if (path === '/kayit/kod') {
    return page('Telefon doğrulama', `${head}<div class="eh-wrap"><form class="ed-login eh-cardbox" data-act="k-kod">${adim(5)}<h1>Telefonunuzu doğrulayın</h1><p class="eh-sub">Telefonunuza bir <b>SMS</b> gönderdik (ekranın sağ altında görünür). İçindeki <b>6 haneli kodu</b> yazın.</p>
      <label>Doğrulama kodu<input name="kod" class="eh-code-inp" maxlength="6" inputmode="numeric" autocomplete="off" placeholder="••••••"></label>${err(st, 'kod')}
      <div class="eh-resend"><span>Kod gelmedi mi?</span><button type="button" class="ed-btn ghost small" data-act="k-tekrar">Yeniden gönder</button></div>
      <div class="ed-note eh-note warn">${IC.shield}<span>Bu kodu <b>yalnızca bu sayfaya</b> yazın. Kimse sizi arayıp kodu istemez; isterse dolandırıcıdır.</span></div>
      <div class="eh-actions"><a class="eh-link-back" data-href="www.e-hesabim.com.tr/kayit/telefon">${IC.back} Telefon bilgisini gözden geçir</a><button class="ed-btn">Doğrula</button></div></form></div>${foot}`);
  }
  return page('Şartlar', `${head}<div class="eh-wrap"><form class="ed-login eh-cardbox" data-act="k-sartlar">${adim(6)}<h1>Gizlilik ve şartlar</h1><p class="eh-sub">Hesabı açmadan önce hizmet şartlarını kabul etmeniz gerekir. Metni aşağı kaydırarak okuyabilirsiniz.</p>
    <div class="eh-terms"><p><b>Kullanım şartları (özet)</b></p><p>1. Hesabınızın şifresinden siz sorumlusunuz; şifrenizi başkalarıyla paylaşmayın.</p><p>2. Hesabı yasalara aykırı iş için kullanmayın.</p><p>3. Bilgileriniz, hizmeti sunmak ve hesabınızı korumak için işlenir.</p><p>4. Hesabınızı istediğiniz zaman kapatabilirsiniz.</p><p>5. Hizmet reklam gösterebilir.</p></div>
    <label class="eh-chk"><input type="checkbox" name="kabul"><span>Şartları okudum ve kabul ediyorum</span></label>${err(st, 'kabul')}
    <div class="eh-actions"><a class="eh-link-back" data-href="www.e-hesabim.com.tr/kayit/kod">${IC.back} Telefon doğrulamaya dön</a><button class="ed-btn">Hesabı oluştur</button></div></form></div>${foot}`);
};

const kayitAct = (a, v, ctx, el, sms) => {
  const st = ctx.state;
  st.f = { ...(st.f || {}), ...v };
  const yenile = (olay, veri) => { ctx.emit(olay, { ok: false, ...veri }); ctx.refresh(); };
  const ilerle = (ks, path) => { st.ks = Math.max(st.ks || 0, ks); ctx.go(path); };
  if (a === 'k-ad') {
    const yil = +v.yil, gun = +v.gun, ay = +v.ay;
    if (!v.ad) st.err.ad = 'Adınızı yazın.';
    if (!v.soyad) st.err.soyad = 'Soyadınızı yazın.';
    if (!v.gun || !v.ay || !v.yil) st.err.dogum = 'Doğum tarihinizi tamamlayın: gün, ay ve yıl.';
    else if (!(yil >= 1900) || yil > new Date().getFullYear() || v.yil.length !== 4) st.err.dogum = 'Yıl yanlış görünüyor. 4 haneli yazın, örneğin 1958.';
    else if (!gun || new Date(yil, ay - 1, gun).getMonth() !== ay - 1) st.err.dogum = 'Bu tarih takvimde yok. Günü ve ayı kontrol edin.';
    else if (new Date().getFullYear() - yil < 13) st.err.dogum = 'Hesap açmak için en az 13 yaşında olmak gerekir.';
    if (st.err.ad || st.err.soyad || st.err.dogum) return yenile('acct-name', {});
    st.sug = null;
    ctx.emit('acct-name', { ok: true, ad: v.ad, soyad: v.soyad });
    return ilerle(1, '/kayit/adres');
  }
  if (a === 'k-pick') {
    st.f.user = el.dataset.user;
    st.sug = null;
    ctx.emit('acct-pick', { user: st.f.user });
    return ctx.refresh();
  }
  if (a === 'k-adres') {
    const u = String(v.user).toLowerCase();
    st.f.user = u;
    let neden = '';
    if (!u) { neden = 'bos'; st.err.user = 'Bir kullanıcı adı yazın.'; }
    else if (/[^a-z0-9.]/.test(u)) { neden = 'gecersiz'; st.err.user = 'Yalnızca küçük harf (a-z), rakam ve nokta kullanabilirsiniz. Türkçe harf (ç, ğ, ı, ö, ş, ü) ve boşluk olmaz.'; }
    else if (u.length < 6) { neden = 'kisa'; st.err.user = 'En az 6 karakter olmalı.'; }
    else if (/^\.|\.$|\.\./.test(u)) { neden = 'nokta'; st.err.user = 'Nokta başta, sonda ya da art arda olamaz.'; }
    else if (alinmis(u, st)) { neden = 'alinmis'; st.err.user = `“${u}@${HESAP_ALAN}” adresi başkasına ait.`; st.sug = oneriler(st); }
    if (neden) {
      if (neden === 'alinmis') ctx.emit('acct-name-taken', { user: u });
      return yenile('acct-user', { reason: neden, user: u });
    }
    st.sug = null;
    ctx.emit('acct-user', { ok: true, user: u, digits: /\d/.test(u) });
    return ilerle(2, '/kayit/sifre');
  }
  if (a === 'k-goster') {
    st.show = !st.show;
    ctx.emit('acct-pass-show', { shown: st.show });
    return ctx.refresh();
  }
  if (a === 'k-sifre') {
    const p1 = v.p1, ad = sade(st.f.ad), soyad = sade(st.f.soyad), kok = sade(st.f.user);
    const duz = sade(p1);
    let neden = '';
    if (!p1) { neden = 'bos'; st.err.p1 = 'Bir şifre yazın.'; }
    else if (p1.length < 12) { neden = 'kisa'; st.err.p1 = 'En az 12 karakter olmalı. Cümlenize birkaç kelime daha ekleyin.'; }
    else if ((ad.length >= 3 && duz.includes(ad)) || (soyad.length >= 3 && duz.includes(soyad)) || (kok.length >= 6 && duz.includes(kok))) { neden = 'kisisel'; st.err.p1 = 'Şifrede adınızı, soyadınızı ya da kullanıcı adınızı kullanmayın.'; }
    else if (strength(p1) < 2) { neden = 'zayif'; st.err.p1 = 'Bu şifre kolay tahmin edilir. Büyük ve küçük harf, rakam ekleyin ya da daha uzun bir cümle yazın; 123 gibi dizilerden ve doğum yılından kaçının.'; }
    else if (p1 !== v.p2) { neden = 'uyusmuyor'; st.err.p2 = 'İki şifre aynı değil. İkincisine aynısını yazın.'; }
    st.sifreDenendi = true;
    if (neden) return yenile('acct-pass', { reason: neden, len: p1.length });
    st.sifre = p1;
    st.demoPassSeeded = false;
    ctx.emit('acct-pass', { ok: true, len: p1.length, strength: strength(p1) });
    return ilerle(3, '/kayit/telefon');
  }
  if (a === 'k-telefon' || a === 'k-tekrar') {
    if (a === 'k-tekrar') { sms(); ctx.emit('acct-resend'); return; }
    const tel = String(v.tel).replace(/[\s()-]/g, '');
    if (!tel) st.err.tel = 'Cep telefonu numaranızı yazın.';
    else if (!/^(\+90|0)?5\d{9}$/.test(tel)) st.err.tel = 'Numara geçersiz görünüyor. Örnek: 0555 123 45 67 (başında 05, toplam 11 rakam).';
    if (v.kurt && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.kurt)) st.err.kurt = 'E-posta adresi geçersiz. Örnek: ad@site.com. İsterseniz boş bırakın.';
    if (st.err.tel || st.err.kurt) return yenile('acct-phone', {});
    sms();
    ctx.emit('acct-phone', { ok: true, kurtarma: !!v.kurt });
    return ilerle(4, '/kayit/kod');
  }
  if (a === 'k-kod') {
    if (String(v.kod).replace(/\D/g, '') !== st.code) { st.err.kod = 'Kod hatalı. SMS\'teki 6 haneli kodu yazın.'; return yenile('acct-code', {}); }
    ctx.emit('acct-code', { ok: true });
    return ilerle(5, '/kayit/sartlar');
  }
  if (a === 'k-sartlar') {
    if (!v.kabul) { st.err.kabul = 'Devam etmek için şartları kabul etmelisiniz.'; return yenile('acct-terms', {}); }
    st.acct = { mail: `${st.f.user}@${HESAP_ALAN}`, pass: st.sifre, tel: st.f.tel, demo: !!st.demoPassSeeded };
    delete st.demoPassSeeded;
    ctx.emit('acct-created', { mail: st.acct.mail, user: st.f.user, kurtarma: !!st.f.kurt });
    st.f = {};
    st.ks = 0;
    st.sifre = null;
    st.sifreDenendi = false;
    st.show = false;
    return ctx.go('/kayit/tamam');
  }
};

const HESAP = {
  name: 'E-Hesabım', secure: true,
  render(path, q, ctx) {
    const st = ctx.state;
    st.pass ||= HESAP_ESKI;
    if (path === '/kayit/tamam') {
      if (!st.acct) return kayitSayfa('/kayit/sartlar', st);
      return page('Hesabınız hazır', `${head}<div class="eh-wrap"><div class="eh-cardbox eh-center">
        <div class="eh-done-ic">${IC.checkCircle}</div>
        <h1>Hesabınız hazır</h1>
        <p class="eh-sub">Yeni e-posta adresiniz başarıyla oluşturuldu:</p>
        <div class="eh-mail-pill">${esc(st.acct.mail)}</div>
        ${st.acct.demo ? `<div class="ed-note eh-note"><span>Bu yeniden başlatılmış alıştırmanın örnek giriş bilgileri:<br>E-posta: <b>${esc(st.acct.mail)}</b><br>Uydurma şifre: <b>${esc(st.acct.pass)}</b>. Yalnızca bu benzetimde kullanılır.</span></div>` : ''}
        <div class="ed-note eh-note warn">${IC.info}<span>Bu yalnızca bir benzetim hesabıdır. Gerçek adres veya şifre girmeyin; alıştırma bilgilerini kaydetmeyin ya da paylaşmayın.</span></div>
        <a class="eh-btn-link" data-href="www.e-hesabim.com.tr">Giriş sayfasına git</a>
      </div></div>${foot}`);
    }
    if (path === '/kayit' || path.startsWith('/kayit/')) return kayitSayfa(path, st);
    if (path === '/sifirla') {
      return page('Şifremi unuttum', `${head}<div class="eh-wrap"><form class="ed-login eh-cardbox" data-act="send">
        ${stepper(1, ['E-posta', 'Doğrulama', 'Yeni şifre'])}
        <div class="eh-top-ic">${IC.key}</div>
        <h1>Şifrenizi sıfırlayalım</h1><p class="eh-sub">Hesabınıza bağlı e-posta adresini yazın. Telefonunuza <b>6 haneli bir doğrulama kodu</b> (SMS) göndereceğiz.</p>
        <label>E-posta adresi<input name="mail" autocomplete="off" value="${esc(st.form?.mail ?? '')}" placeholder="${HESAP_MAIL}" spellcheck="false"></label>${err(st, 'mail')}
        <div class="eh-actions"><a class="eh-link" data-href="www.e-hesabim.com.tr">Girişe dön</a><button class="ed-btn">Kod gönder</button></div></form></div>${foot}`);
    }
    if (path === '/kod') {
      return page('Doğrulama kodu', `${head}<div class="eh-wrap"><form class="ed-login eh-cardbox" data-act="verify">
        ${stepper(2, ['E-posta', 'Doğrulama', 'Yeni şifre'])}
        <div class="eh-top-ic">${IC.phone}</div>
        <h1>Doğrulama kodunu girin</h1><p class="eh-sub">Kayıtlı telefonunuza bir <b>SMS</b> gönderdik (ekranın sağ altında görünür). İçindeki <b>6 haneli kodu</b> yazın.</p>
        <label>Doğrulama kodu<input name="kod" class="eh-code-inp" maxlength="6" inputmode="numeric" autocomplete="off" placeholder="••••••"></label>${err(st, 'kod')}
        <div class="eh-resend"><span>Kod gelmedi mi?</span><button type="button" class="ed-btn ghost small" data-act="resend">Yeniden gönder</button></div>
        <div class="ed-note eh-note warn">${IC.shield}<span>Bu kodu <b>yalnızca bu sayfaya</b> yazın. Kimse sizi arayıp kodu okumanızı isteyemez; isterse dolandırıcıdır.</span></div>
        <div class="eh-actions"><span></span><button class="ed-btn">Doğrula</button></div></form></div>${foot}`);
    }
    if (path === '/yeni') {
      if (!st.verified) return page('Doğrulama gerekli', `${head}<div class="eh-wrap"><div class="eh-cardbox eh-center"><h1>Önce kimliğinizi doğrulayın</h1><a class="eh-btn-link" data-href="www.e-hesabim.com.tr/sifirla">Şifremi unuttum</a></div></div>${foot}`);
      return page('Yeni şifre', `${head}<div class="eh-wrap"><form class="ed-login eh-cardbox" data-act="newpass">
        ${stepper(3, ['E-posta', 'Doğrulama', 'Yeni şifre'])}
        <div class="eh-top-ic">${IC.shield}</div>
        <h1>Yeni şifre belirleyin</h1><p class="eh-sub">En az <b>8 karakter</b>, <b>büyük ve küçük harf</b>, bir <b>rakam</b> kullanın. Adınız, doğum yılınız olmasın. Eski şifrenizi yazmayın.</p>
        <label>Yeni şifre<input name="p1" type="password" autocomplete="off"></label>${err(st, 'p1')}<label>Yeni şifre (tekrar)<input name="p2" type="password" autocomplete="off"></label>${err(st, 'p2')}
        <div class="eh-actions"><span></span><button class="ed-btn">Şifreyi kaydet</button></div></form></div>${foot}`);
    }
    if (path === '/tamam') {
      return page('Şifre değişti', `${head}<div class="eh-wrap"><div class="eh-cardbox eh-center">
        <div class="eh-done-ic">${IC.checkCircle}</div>
        <h1>Şifreniz değişti</h1><p class="eh-sub">Artık yeni şifrenizle hesabınıza giriş yapabilirsiniz.</p>
        <div class="ed-note eh-note">${IC.book}<span><b>Yeni şifrenizi</b> evde güvenli bir yerde duran bir deftere yazın. Başka bir sitede kullandığınız şifreyi tekrar kullanmayın.</span></div>
        <a class="eh-btn-link" data-href="www.e-hesabim.com.tr">Giriş yap</a>
      </div></div>${foot}`);
    }
    if (path === '/hesap') {
      const mail = st.who || HESAP_MAIL;
      const ini = esc((mail || 'Ö')[0].toUpperCase());
      return page('Hesabım', `${head}<div class="eh-dash-wrap">
        <aside class="eh-side">
          <div class="eh-side-user"><div class="eh-av sm">${ini}</div><div><b>E-Hesabım</b><small>${esc(mail)}</small></div></div>
          <ul class="eh-menu" aria-label="Hesap menüsü">
            <li class="on">${IC.home}<span>Ana Sayfa</span></li>
            <li>${IC.shield}<span>Güvenlik</span></li>
            <li>${IC.mail}<span>E-Posta Kutusu</span></li>
            <li>${IC.user}<span>Kişisel Bilgiler</span></li>
            <li>${IC.device}<span>Cihazlarım</span></li>
          </ul>
          <button type="button" class="eh-side-out" data-act="logout">${IC.logout}<span>Çıkış yap</span></button>
        </aside>
        <section class="eh-content">
          <div class="eh-prof">
            <div class="eh-av">${ini}</div>
            <div><h1>Hoş geldiniz</h1><p><b>${esc(mail)}</b> · <span class="eh-ok">${IC.checkCircle} Korunuyor</span></p></div>
            <button type="button" class="ed-btn ghost small" data-act="logout">${IC.logout}<span>Çıkış</span></button>
          </div>
          <div class="eh-grid">
            <div class="eh-card"><span class="eh-cic c-green">${IC.shield}</span><div><b>Güvenlik Özeti</b><p>Şifreniz güncel ve kurtarma telefonunuz tanımlı. Son giriş: bugün, bu bilgisayar.</p></div></div>
            <div class="eh-card"><span class="eh-cic c-blue">${IC.mail}</span><div><b>E-Posta Kutusu</b><p>Gelen kutunuz hazır. Yeni mesajlarınızı masaüstündeki E-Posta uygulamasından okuyabilirsiniz.</p></div></div>
            <div class="eh-card"><span class="eh-cic c-indigo">${IC.phone}</span><div><b>Kurtarma Seçenekleri</b><p>Kayıtlı telefon numaranız doğrulandı. Şifrenizi unutursanız SMS ile sıfırlayabilirsiniz.</p></div></div>
            <div class="eh-card"><span class="eh-cic c-slate">${IC.device}</span><div><b>Aktif Oturum</b><p>Bu bilgisayar (Windows · Tarayıcı). Ortak cihazlarda işiniz bitince çıkış yapmayı unutmayın.</p></div></div>
          </div>
        </section>
      </div>${foot}`);
    }
    return page('E-Hesabım: Giriş', `${head}<div class="eh-wrap"><form class="ed-login eh-cardbox eh-login-card" data-act="login">
      <div class="eh-top-ic">${IC.logo}</div>
      <h1>Hesabınıza giriş yapın</h1>
      <p class="eh-sub">E-Hesabım hesabınızla devam edin</p>
      <div class="ed-note eh-note eh-create-strip"><span>Yeni bir e-posta adresi mi istiyorsunuz?</span><button type="button" class="ed-btn ghost small" data-href="www.e-hesabim.com.tr/kayit">Hesap oluştur</button></div>
      <p class="mut eh-hint">Kayıtlı hesap: <b>${HESAP_MAIL}</b> · şifre <b>${st.pass === HESAP_ESKI ? 'unuttuğunuzu varsayın' : 'yeni şifreniz'}</b></p>
      ${st.err?.top ? `<div class="wf-errtop eh-errtop">${IC.warn}<span>${st.err.top}</span></div>` : ''}
      <label>E-posta<input name="mail" autocomplete="off" spellcheck="false" placeholder="ornek@ornek.com" value="${esc(st.form?.mail ?? '')}"></label>
      <label>Şifre<input name="pw" type="password" autocomplete="off" placeholder="Şifreniz"></label>
      <div class="eh-actions"><a class="eh-link" data-href="www.e-hesabim.com.tr/sifirla">Şifremi unuttum</a><button class="ed-btn">Giriş yap</button></div>
    </form></div>${foot}`);
  },
  act(a, v, ctx, el) {
    const st = ctx.state;
    st.err = {};
    st.form = v;
    const sms = () => {
      st.code = String(Math.floor(100000 + Math.random() * 900000));
      setTimeout(() => ctx.desk.toast('SMS · E-HESABIM', `Doğrulama kodunuz: <b>${st.code}</b>. Bu kodu kimseyle paylaşmayın.`, '💬', 40000), 700);
    };
    if (a.startsWith('k-')) { kayitAct(a, v, ctx, el, sms); return; }
    if (a === 'login') {
      if (st.acct && v.mail.toLowerCase() === st.acct.mail && v.pw === st.acct.pass) { st.who = st.acct.mail; ctx.emit('hesap-login', { ok: true, newPass: false, yeni: true }); ctx.go('/hesap'); return; }
      if (v.mail.toLowerCase() === HESAP_MAIL && v.pw === st.pass) { ctx.emit('hesap-login', { ok: true, newPass: st.pass !== HESAP_ESKI }); ctx.go('/hesap'); return; }
      st.err.top = 'E-posta ya da şifre yanlış.';
      ctx.emit('hesap-login', { ok: false });
      ctx.refresh();
      return;
    }
    if (a === 'logout') { st.who = null; ctx.emit('hesap-logout'); ctx.go('/'); return; }
    if (a === 'send') {
      if (v.mail.toLowerCase() !== HESAP_MAIL) { st.err.mail = `Bu adresle kayıtlı hesap bulunamadı. Doğru adres: ${HESAP_MAIL}`; ctx.emit('hesap-send', { ok: false }); ctx.refresh(); return; }
      sms();
      ctx.emit('hesap-send', { ok: true });
      ctx.go('/kod');
      return;
    }
    if (a === 'resend') { sms(); ctx.emit('hesap-resend'); return; }
    if (a === 'verify') {
      if (String(v.kod).replace(/\D/g, '') !== st.code) { st.err.kod = 'Kod hatalı. SMS\'teki 6 haneli kodu yazın.'; ctx.emit('hesap-verify', { ok: false }); ctx.refresh(); return; }
      st.verified = true;
      ctx.emit('hesap-verify', { ok: true });
      ctx.go('/yeni');
      return;
    }
    if (a === 'newpass') {
      if (v.p1.length < 8) st.err.p1 = 'En az 8 karakter olmalı.';
      else if (v.p1 === st.pass) st.err.p1 = 'Eski şifrenizi tekrar kullanamazsınız.';
      else if (strength(v.p1) < 2) st.err.p1 = 'Biraz daha güçlü olsun: büyük ve küçük harf, rakam ekleyin.';
      if (!st.err.p1 && v.p1 !== v.p2) st.err.p2 = 'İki şifre aynı değil.';
      if (st.err.p1 || st.err.p2) { ctx.emit('hesap-newpass', { ok: false }); ctx.refresh(); return; }
      st.pass = v.p1;
      st.verified = false;
      ctx.emit('hesap-newpass', { ok: true, strength: strength(v.p1) });
      ctx.go('/tamam');
    }
  },
};

export const HESAP_SITES = { 'www.e-hesabim.com.tr': HESAP };
