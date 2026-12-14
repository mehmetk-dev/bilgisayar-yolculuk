// 14. hafta siteleri (uydurma): e-Nabız (reçete, tahlil sonucu, aile hekimi) ve İlan Pazarı (emlak araması, sahte ilan ve kapora tuzağı)
import { esc } from './util.js';
import { KURS_TC } from './siteler-gunluk.js';

const page = (title, html, cls = '') => ({ title, html: `<div class="wp ${cls}">${html}</div>` });
const digits = (s) => String(s || '').replace(/\D/g, '');
const tl = (n) => n.toLocaleString('tr-TR') + ' ₺';

// ======================================================================= e-Nabız
const TAHLIL = [
  { id: 'kan', ad: 'Tam kan sayımı', tarih: '12 Ekim 2026', kurum: 'Devlet Hastanesi', rows: [['Hemoglobin', '13,8 g/dL', '12–16', true], ['Lökosit', '6,2 bin/µL', '4–10', true], ['Trombosit', '245 bin/µL', '150–400', true]] },
  { id: 'seker', ad: 'Açlık kan şekeri', tarih: '12 Ekim 2026', kurum: 'Devlet Hastanesi', rows: [['Glukoz (açlık)', '108 mg/dL', '70–100', false], ['HbA1c', '5,8 %', '4–5,6', false]] },
  { id: 'kolesterol', ad: 'Kolesterol paneli', tarih: '3 Eylül 2026', kurum: 'Aile Sağlığı Merkezi', rows: [['Total kolesterol', '186 mg/dL', '<200', true], ['LDL', '112 mg/dL', '<130', true], ['Trigliserid', '140 mg/dL', '<150', true]] },
];
const RECETE = [
  ['12 Ekim 2026', 'Metformin 500 mg', 'Dr. Selin Aksoy', 'Kullanılabilir'],
  ['12 Ekim 2026', 'D vitamini damla', 'Dr. Selin Aksoy', 'Kullanılabilir'],
  ['3 Eylül 2026', 'Tansiyon ilacı 5 mg', 'Dr. Mehmet Kara', 'Kullanıldı'],
];
const nbHead = (st) => `<div class="nb-topbar"><span>T.C. Sağlık Bakanlığı · Kişisel Sağlık Sistemi</span><span>☎ Sabim: 184</span></div>
  <header class="ed-head nb-head"><a class="nb-brand" data-href="enabiz.gov.tr">🩺 <span><b>e-Nabız</b><small>Kişisel Sağlık Kaydı</small></span></a><nav><a data-href="enabiz.gov.tr">Ana sayfa</a>${st.user ? `<span class="ed-user">👤 ${esc(st.name)}</span><button type="button" class="ed-out" data-act="logout">⏻ Çıkış</button>` : ''}</nav></header>`;
const nbShell = (st, path, inner) => `${nbHead(st)}<div class="nb-shell">
  <aside class="nb-side">
    <div class="nb-prof"><div class="nb-av">${esc((st.name || 'Ö')[0])}</div><div><b>${esc(st.name)}</b><small>T.C. Sağlık Profili</small></div></div>
    <nav>
      <a data-href="enabiz.gov.tr" class="${path === '/' ? 'on' : ''}">🏠 Sağlık Özeti</a>
      <a data-href="enabiz.gov.tr/recete" class="${path === '/recete' ? 'on' : ''}">💊 Reçetelerim</a>
      <a data-href="enabiz.gov.tr/tahlil" class="${path.startsWith('/tahlil') ? 'on' : ''}">🧪 Tahlillerim</a>
      <a data-href="enabiz.gov.tr/hekim" class="${path === '/hekim' ? 'on' : ''}">👩‍⚕️ Aile Hekimim</a>
      <a data-href="www.mhrs.gov.tr">📅 MHRS Randevu</a>
    </nav>
  </aside>
  <main class="nb-main">${inner}</main>
</div><footer class="nb-foot"><span>© 2026 T.C. Sağlık Bakanlığı · e-Nabız</span><span>Kişisel sağlık verileriniz şifreli korunur.</span></footer>`;

const ENABIZ = {
  name: 'e-Nabız', secure: true,
  render(path, q, ctx) {
    const st = ctx.state, head = nbHead(st);
    if (!st.user) {
      return page('e-Nabız: Giriş', `${head}<div class="nb-login-wrap"><div class="ed-login nb-login">
        <div class="nb-lic">🩺</div><h1>Sağlık bilgilerinize güvenle ulaşın</h1>
        <p>Tahlil sonuçlarınız, reçeteleriniz, hastane ziyaretleriniz ve aile hekimi bilgileriniz tek yerde. e-Nabız’a girmek için kimliğiniz <b>e-Devlet</b> üzerinden doğrulanır.</p>
        <button type="button" class="ed-btn nb-edbtn" data-act="edevlet">🇹🇷 e-Devlet ile giriş yap</button>
        <p class="ed-small">Şifrenizi bu sayfaya <b>yazmazsınız</b>: e-Devlet’in kendi sayfasına yönlendirilirsiniz, işiniz bitince buraya dönersiniz.</p></div></div>
        <footer class="nb-foot"><span>© 2026 T.C. Sağlık Bakanlığı · e-Nabız</span><span>Alo 184</span></footer>`, 'nb');
    }
    if (path === '/recete') {
      return page('Reçetelerim - e-Nabız', nbShell(st, path, `<h1>💊 Reçetelerim</h1><table class="nb-tbl"><tr><th>Tarih</th><th>İlaç</th><th>Doktor</th><th>Durum</th></tr>${RECETE.map(([t, i, d, du]) => `<tr><td>${t}</td><td><b>${i}</b></td><td>${d}</td><td>${du === 'Kullanılabilir' ? '🟢' : '⚪'} ${du}</td></tr>`).join('')}</table>
        <p class="ed-note">“Kullanılabilir” reçeteyi eczaneden alabilirsiniz; sadece T.C. kimlik numaranızı söylemeniz yeter.</p>`), 'nb');
    }
    const m = path.match(/^\/tahlil\/(\w+)/);
    if (m) {
      const t = TAHLIL.find((x) => x.id === m[1]);
      if (!t) return page('Bulunamadı', nbShell(st, '/tahlil', '<h1>404</h1>'), 'nb');
      return page(`${t.ad} - e-Nabız`, nbShell(st, path, `<p class="nb-back"><a data-href="enabiz.gov.tr/tahlil">← Tahlillerime dön</a></p><h1>🧪 ${esc(t.ad)}</h1><p class="ed-kurum">${esc(t.tarih)} · ${esc(t.kurum)}</p>
        <table class="nb-tbl"><tr><th>Test</th><th>Sonuç</th><th>Referans aralığı</th><th>Durum</th></tr>${t.rows.map(([a, b, r, ok]) => `<tr class="${ok ? '' : 'hi'}"><td>${a}</td><td><b>${b}</b></td><td>${r}</td><td>${ok ? '✅ Normal' : '⚠ Sınırın üstünde'}</td></tr>`).join('')}</table>
        <p><button type="button" class="ed-btn small" data-act="pdf" data-id="${t.id}">⬇ PDF olarak indir</button></p><p class="ed-small">Değerlerin yorumu için doktorunuza danışın; tek bir sonuç hastalık demek değildir.</p>`), 'nb');
    }
    if (path === '/tahlil') {
      return page('Tahlil sonuçlarım - e-Nabız', nbShell(st, path, `<h1>🧪 Tahlil Sonuçlarım</h1><div class="nb-list">${TAHLIL.map((t) => `<a class="ed-row" data-href="enabiz.gov.tr/tahlil/${t.id}"><b>${esc(t.ad)}</b><small>${esc(t.tarih)} · ${esc(t.kurum)}</small></a>`).join('')}</div>`), 'nb');
    }
    if (path === '/hekim') {
      return page('Aile hekimim - e-Nabız', nbShell(st, path, `<h1>👩‍⚕️ Aile Hekimim</h1><dl class="mh-dl"><dt>Hekim</dt><dd>Dr. Selin Aksoy</dd><dt>Birim</dt><dd>Çiçek 3 No'lu Aile Sağlığı Merkezi</dd><dt>Adres</dt><dd>Çiçek Mah. Lale Sok. No: 12</dd><dt>Telefon</dt><dd>0312 000 45 67</dd><dt>Çalışma saatleri</dt><dd>Hafta içi 08:00 – 17:00</dd></dl>
        <p class="ed-note">Aile hekiminizi değiştirmek isterseniz <a data-href="www.mhrs.gov.tr">MHRS</a> ya da e-Devlet üzerinden başvurabilirsiniz.</p>`), 'nb');
    }
    return page('e-Nabız', nbShell(st, '/', `<h1>Hoş geldiniz, ${esc(st.name)}</h1>
      <div class="nb-stats"><div><span>2</span><small>Kullanılabilir Reçete</small></div><div><span>3</span><small>Tahlil Raporu</small></div><div><span>1</span><small>Kayıtlı Aile Hekimi</small></div></div>
      <div class="ed-grid"><a class="ed-card" data-href="enabiz.gov.tr/recete">💊 Reçetelerim<small>Geçmiş ve güncel reçeteler</small></a><a class="ed-card" data-href="enabiz.gov.tr/tahlil">🧪 Tahlil sonuçlarım<small>Sonuçlara bakın, PDF indirin</small></a><a class="ed-card" data-href="enabiz.gov.tr/hekim">👩‍⚕️ Aile hekimim<small>Hekim ve birim bilgisi</small></a></div>`), 'nb');
  },
  act(a, v, ctx, el) {
    const st = ctx.state;
    if (a === 'edevlet') {
      // Gerçekte olduğu gibi: kimlik e-Devlet'te doğrulanır, e-Nabız şifreyi görmez
      const ed = (ctx.webData.webState['turkiye.gov.tr'] ||= {});
      ed.back = 'enabiz';
      ctx.emit('nabiz-edevlet');
      ctx.visit('www.turkiye.gov.tr', ed.user ? '/onay' : '/giris');
      return;
    }
    if (a === 'logout') {
      st.user = false;
      // e-Nabız e-Devlet kimliğiyle açıldığı için, çıkışta e-Devlet oturumu da kapatılır (ortak bilgisayarda açık kalmasın)
      const ed = ctx.webData.webState['turkiye.gov.tr'];
      let closed = false;
      if (ed?.user) { ed.user = false; ed.back = null; ctx.desk.toast('Güvenli çıkış', 'e-Nabız ile birlikte e-Devlet oturumunuz da kapatıldı.', '🔒', 5000); closed = true; }
      ctx.emit('nabiz-logout');
      if (closed) ctx.emit('edevlet-logout', { via: 'nabiz' }); // e-Devlet'ten çıkış sayılır (e-Hizmet parkuru bu olayı bekler)
      ctx.go('/');
      return;
    }
    if (a === 'pdf') {
      const t = TAHLIL.find((x) => x.id === el.dataset.id);
      const name = `tahlil sonucu - ${t.ad.toLocaleLowerCase('tr')}.pdf`;
      ctx.download(name, { pages: [`<p class="pdf-org">T.C. SAĞLIK BAKANLIĞI<br>e-Nabız</p><h3>${esc(t.ad)}</h3><p>${esc(t.tarih)} · ${esc(t.kurum)}</p><table class="pdf-tbl"><tr><th>Test</th><th>Sonuç</th><th>Referans</th></tr>${t.rows.map(([x, y, z]) => `<tr><td>${x}</td><td>${y}</td><td>${z}</td></tr>`).join('')}</table><p class="pdf-small">Bu belge bilgilendirme amaçlıdır; yorum için doktorunuza başvurunuz.</p>`] });
      ctx.emit('nabiz-pdf', { name, id: t.id });
    }
  },
};

// ======================================================================= İlan Pazarı
const ILANLAR = [
  { id: 1, no: '11840291', m2: 95, kat: '3. Kat', yas: '8', isitma: 'Kombi (Doğalgaz)', il: 'Ankara', ilce: 'Çankaya', oda: '2+1', fiyat: 11500, pal: ['#dbeafe', '#3b82f6', '#1e3a8a'], baslik: 'Metroya yakın, doğalgazlı 2+1 daire', aciklama: 'Kızılay metrosuna 5 dakika yürüme. 3. kat, asansörlü, doğalgaz kombi. Depozito 1 kira. Görmek için telefonla randevu alın.', satici: 'Ayşe H.', uye: '4 yıllık üye', tel: true, scam: false },
  { id: 2, no: '11839840', m2: 130, kat: 'Müstakil', yas: '12', isitma: 'Kombi (Doğalgaz)', il: 'Ankara', ilce: 'Keçiören', oda: '3+1', fiyat: 9500, pal: ['#dcfce7', '#22c55e', '#14532d'], baslik: 'Bahçeli, geniş 3+1 müstakil', aciklama: 'Sakin bir sokakta bahçeli ev. Okula ve pazara yakın. Bahçe kullanımı dahil. Yerinde görülüp anlaşılır.', satici: 'Mehmet K.', uye: '2 yıllık üye', tel: true, scam: false },
  { id: 3, no: '11841005', m2: 90, kat: '2. Kat', yas: '5', isitma: 'Kombi', il: 'Ankara', ilce: 'Yenimahalle', oda: '2+1', fiyat: 3000, pal: ['#fef3c7', '#f59e0b', '#78350f'], baslik: 'ACİL! Çok ucuz 2+1 kiralık, kaçırmayın!!!', aciklama: 'Ev sahibi yurtdışında olduğu için ev <b>çok ucuza</b> kiralanacak. Evi göstermem mümkün değil, <b>anahtarı kargoyla</b> gönderirim. Ciddi olanlar <b>hemen kapora yatırsın</b>: IBAN TR00 0000 0000 0000 0000 0000 00. Kimlik fotokopinizi de gönderin.', satici: 'Mustafa Y.', uye: 'Üyeliği 1 gün', tel: false, scam: true },
  { id: 4, no: '11837122', m2: 65, kat: '5. Kat', yas: '6', isitma: 'Merkezi', il: 'İstanbul', ilce: 'Kadıköy', oda: '1+1', fiyat: 18000, pal: ['#e0f2fe', '#0284c7', '#0c4a6e'], baslik: 'Deniz manzaralı 1+1', aciklama: 'Moda\'ya 10 dk. Asansörlü, eşyalı. Yerinde görülüp anlaşılır.', satici: 'Hülya T.', uye: '3 yıllık üye', tel: true, scam: false },
  { id: 5, no: '11836490', m2: 100, kat: '4. Kat', yas: '10', isitma: 'Kombi (Doğalgaz)', il: 'İzmir', ilce: 'Karşıyaka', oda: '2+1', fiyat: 10500, pal: ['#ffedd5', '#f97316', '#7c2d12'], baslik: 'Tramvaya yakın 2+1', aciklama: 'Karşıyaka çarşısına 7 dakika. Doğalgazlı, balkonlu.', satici: 'Kemal Ö.', uye: '5 yıllık üye', tel: true, scam: false },
  { id: 6, no: '11835912', m2: 98, kat: '1. Kat', yas: '2', isitma: 'Yerden Isıtma', il: 'Ankara', ilce: 'Etimesgut', oda: '2+1', fiyat: 10800, pal: ['#ede9fe', '#8b5cf6', '#4c1d95'], baslik: 'Yeni binada 2+1', aciklama: 'Yeni yapı, otoparklı. Hafta sonu görülebilir. Depozito 1 kira.', satici: 'Zeynep A.', uye: '1 yıllık üye', tel: true, scam: false },
  { id: 7, no: '11841199', m2: 60, kat: 'Giriş', yas: '4', isitma: 'Kombi', il: 'Ankara', ilce: 'Çankaya', oda: '1+1', fiyat: 2500, pal: ['#fee2e2', '#ef4444', '#7f1d1d'], baslik: 'Bugüne özel! 1+1 sadece 2.500 TL', aciklama: 'Yalnızca <b>bugün</b> geçerli fiyat! Arayan bile olmadan <b>WhatsApp\'tan yazın</b>, kaporayı IBAN\'a yatırınca ev sizin. Fotoğraflar internetten alınmıştır, yerinde görmenize gerek yok.', satici: 'Emlak Fırsat', uye: 'Üyeliği 2 gün', tel: false, scam: true },
];

const houseSvg = (i, view = 'ext') => {
  const [bg, mid, dark] = i.pal;
  if (view === 'room') {
    return `<svg class="ip-svg" viewBox="0 0 240 150" aria-hidden="true"><rect width="240" height="150" fill="${bg}"/><rect y="102" width="240" height="48" fill="#d6c5b3"/><rect x="26" y="24" width="76" height="54" rx="3" fill="#fff" stroke="${dark}" stroke-width="2"/><line x1="64" y1="24" x2="64" y2="78" stroke="${dark}" stroke-width="1.5"/><rect x="122" y="70" width="90" height="42" rx="6" fill="${mid}"/><rect x="130" y="60" width="32" height="14" rx="4" fill="#fff"/><rect x="170" y="60" width="32" height="14" rx="4" fill="#fff"/><text x="12" y="140" font-size="11" fill="${dark}" font-family="sans-serif" font-weight="700">Salon / Oda · ${i.oda}</text></svg>`;
  }
  if (view === 'plan') {
    return `<svg class="ip-svg" viewBox="0 0 240 150" aria-hidden="true"><rect width="240" height="150" fill="#f8fafc"/><rect x="20" y="18" width="200" height="114" fill="#fff" stroke="#334155" stroke-width="2.5"/><line x1="115" y1="18" x2="115" y2="132" stroke="#334155" stroke-width="2"/><line x1="115" y1="74" x2="220" y2="74" stroke="#334155" stroke-width="2"/><text x="48" y="80" font-size="11" fill="#334155" font-family="sans-serif" font-weight="700">Salon</text><text x="148" y="50" font-size="11" fill="#334155" font-family="sans-serif">Oda</text><text x="140" y="108" font-size="11" fill="#334155" font-family="sans-serif">Mutfak</text><text x="26" y="146" font-size="10" fill="#64748b" font-family="sans-serif">${i.m2} m² · ${i.kat}</text></svg>`;
  }
  return `<svg class="ip-svg" viewBox="0 0 240 150" aria-hidden="true"><rect width="240" height="150" fill="${bg}"/><rect y="114" width="240" height="36" fill="#94a3b822"/><rect x="46" y="34" width="148" height="84" rx="4" fill="#fff" stroke="${dark}" stroke-width="2"/><polygon points="36,36 120,10 204,36" fill="${mid}"/><g fill="${bg}" stroke="${dark}" stroke-width="1.5"><rect x="64" y="50" width="26" height="22" rx="2"/><rect x="107" y="50" width="26" height="22" rx="2"/><rect x="150" y="50" width="26" height="22" rx="2"/><rect x="64" y="82" width="26" height="22" rx="2"/><rect x="150" y="82" width="26" height="22" rx="2"/></g><rect x="107" y="80" width="26" height="38" rx="2" fill="${dark}"/><text x="12" y="140" font-size="11" fill="${dark}" font-family="sans-serif" font-weight="700">${esc(i.ilce)} · ${i.oda} · ${i.m2} m²</text></svg>`;
};

const ilHead = `<header class="ip-head"><a class="ip-brand" data-href="www.ilan-pazari.com.tr"><span class="ip-logo">ilanpazarı</span><small>Kiralık &amp; Satılık Emlak</small></a><nav class="ip-hnav"><a data-href="www.ilan-pazari.com.tr" class="on">Kiralık Daire</a><span>Satılık</span><span>İş Yeri</span></nav></header>`;
const ilFoot = `<footer class="ip-foot"><span>© 2026 İlan Pazarı · Türkiye’nin Emlak Platformu</span><span>Güvenli Alışveriş İpuçları · Yardım Merkezi</span></footer>`;

const ILAN = {
  name: 'İlan Pazarı', secure: true,
  render(path, q, ctx) {
    const st = ctx.state;
    const m = path.match(/^\/ilan\/(\d+)/);
    if (m) {
      const i = ILANLAR.find((x) => x.id === +m[1]);
      if (!i) return page('İlan bulunamadı', `${ilHead}<div class="ip"><h1>İlan bulunamadı</h1></div>${ilFoot}`, 'ipw');
      return page(`${i.baslik} - İlan Pazarı`, `${ilHead}<div class="ip"><nav class="ip-nav"><a data-href="www.ilan-pazari.com.tr">← Aramaya dön</a><span>İlan No: #${i.no}</span></nav><h1>${esc(i.baslik)}</h1>
        <div class="ip-detail-grid">
          <div class="ip-dleft">
            <div class="ip-photos ip-photos-svg"><div>${houseSvg(i, 'ext')}</div><div>${houseSvg(i, 'room')}</div><div>${houseSvg(i, 'plan')}</div></div>
            <h2>İlan Açıklaması</h2>
            <p class="ip-text">${i.aciklama}</p>
            <aside class="ip-tips"><b>🛡 Dolandırıcılıktan korunmak için</b><ul><li>Evi <b>yerinde görmeden</b> kapora ya da para göndermeyin.</li><li>Fiyat piyasanın çok altındaysa şüphelenin.</li><li>“Ev sahibi yurtdışında, anahtar kargoyla” diyen ilan çoğunlukla dolandırıcılıktır.</li><li>Kimlik ve banka bilginizi ilan sahibine göndermeyin.</li></ul></aside>
          </div>
          <aside class="ip-dright">
            <div class="ip-price">${tl(i.fiyat)} <small>/ ay</small></div>
            <p class="ip-meta">📍 ${esc(i.il)} / ${esc(i.ilce)}</p>
            <dl class="ip-specs"><dt>İlan No</dt><dd>#${i.no}</dd><dt>Oda Sayısı</dt><dd>${i.oda}</dd><dt>Brüt Alan</dt><dd>${i.m2} m²</dd><dt>Bulunduğu Kat</dt><dd>${i.kat}</dd><dt>Bina Yaşı</dt><dd>${i.yas} yıl</dd><dt>Isıtma</dt><dd>${i.isitma}</dd></dl>
            <div class="ip-seller"><b>${esc(i.satici)}</b><small>${esc(i.uye)} · ${i.tel ? '<span class="ip-ver">✔ Telefonu doğrulanmış</span>' : '<span class="ip-nover">✖ Telefonu doğrulanmamış</span>'}</small></div>
            <div class="ip-btns"><button type="button" class="ed-btn small" data-act="mesaj" data-id="${i.id}">✉ Mesaj yaz</button><button type="button" class="ed-btn small" data-act="kapora" data-id="${i.id}">💰 Kapora gönder</button><button type="button" class="ed-btn small ghost" data-act="report" data-id="${i.id}">🚩 İlanı şikayet et</button></div>
          </aside>
        </div></div>${ilFoot}`, 'ipw');
    }
    const f = st.f || { il: '', oda: '', max: '' };
    const list = ILANLAR.filter((x) => (!f.il || x.il === f.il) && (!f.oda || x.oda === f.oda) && (!f.max || x.fiyat <= +f.max));
    const sel = (name, opts) => `<select name="${name}"><option value="">Tümü</option>${opts.map((o) => `<option ${f[name] === o ? 'selected' : ''}>${o}</option>`).join('')}</select>`;
    return page('İlan Pazarı: Kiralık ev', `${ilHead}<div class="ip"><form class="ip-form" data-act="search"><label>İl ${sel('il', ['Ankara', 'İstanbul', 'İzmir'])}</label><label>Oda ${sel('oda', ['1+1', '2+1', '3+1'])}</label><label>En çok kira (₺) <input name="max" inputmode="numeric" value="${esc(f.max)}" placeholder="ör. 12000" autocomplete="off"></label><button class="ed-btn">🔍 İlanları göster</button></form>
      <div class="ip-bar"><h2>${list.length} kiralık daire ilanı bulundu</h2><span>Sıralama: Varsayılan</span></div>
      <div class="ip-list">${list.map((i) => `<a class="ip-card" data-href="www.ilan-pazari.com.tr/ilan/${i.id}"><span class="ip-th ip-th-svg">${houseSvg(i, 'ext')}</span><div class="ip-cinfo"><b>${esc(i.baslik)}</b><small>📍 ${esc(i.il)} / ${esc(i.ilce)} · ${i.oda} · ${i.m2} m² · ${i.kat}</small><small class="ip-srow">${esc(i.satici)} · ${i.tel ? '✔ Doğrulanmış' : '⚠ Doğrulanmamış'}</small></div><em>${tl(i.fiyat)}<small>/ ay</small></em></a>`).join('') || '<p>Bu özelliklerde ilan bulunamadı.</p>'}</div></div>${ilFoot}`, 'ipw');
  },
  act(a, v, ctx, el) {
    const st = ctx.state;
    if (a === 'search') {
      st.f = { il: v.il, oda: v.oda, max: digits(v.max) };
      const n = ILANLAR.filter((x) => (!st.f.il || x.il === st.f.il) && (!st.f.oda || x.oda === st.f.oda) && (!st.f.max || x.fiyat <= +st.f.max)).length;
      ctx.emit('ilan-search', { il: st.f.il, oda: st.f.oda, max: +st.f.max || 0, count: n });
      ctx.refresh();
      return;
    }
    const i = ILANLAR.find((x) => x.id === +el.dataset.id);
    if (!i) return;
    if (a === 'kapora') {
      ctx.emit('ilan-kapora', { id: i.id, scam: i.scam });
      ctx.desk.dialogs.ask({ title: i.scam ? '⚠ DOLANDIRICILIK!' : 'Kapora göndermeden önce', icon: i.scam ? '🚨' : '💰', text: i.scam ? 'Bu ilan <b>sahte</b>: fiyat çok düşük, ev gösterilmiyor, anahtar “kargoyla” geliyor, satıcının telefonu doğrulanmamış. Para göndermiş olsaydınız geri alamazdınız!' : 'Gerçek bir ilanda bile kaporayı <b>evi yerinde gördükten ve sözleşmeyi imzalamadan önce</b> göndermeyin.', buttons: [['ok', 'Anladım', true]] });
      return;
    }
    if (a === 'report') {
      ctx.emit('ilan-report', { id: i.id, scam: i.scam });
      ctx.desk.toast(i.scam ? 'Şikayetiniz alındı' : 'Şikayet alındı', i.scam ? 'Şüpheli ilanı bildirdiğiniz için teşekkürler; ilan incelenecek.' : 'İlan incelenecek.', '🚩');
      return;
    }
    if (a === 'mesaj') ctx.desk.toast('Mesajınız gönderildi', 'Satıcı size uygulama içinden dönecek. Telefon ya da kimlik bilgisi paylaşmayın.', '✉');
  },
};

export const HIZMET_SITES = { 'enabiz.gov.tr': ENABIZ, 'www.ilan-pazari.com.tr': ILAN };
