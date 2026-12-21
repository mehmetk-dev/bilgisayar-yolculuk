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

const nbIco = (d, cls = 'nb-ico') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const NB_LOGO = `<svg class="nb-logo-svg" viewBox="0 0 44 44" aria-hidden="true">
  <rect width="44" height="44" rx="12" fill="#fff"/>
  <path d="M22 36s-12-7.4-12-16a7 7 0 0 1 12-4.8A7 7 0 0 1 34 20c0 8.6-12 16-12 16z" fill="#0077b6"/>
  <path d="M9 22h6l3-6 4 12 3-7 2 1h8" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
const NB_HERO_EKG = `<svg class="nb-ekg-svg" viewBox="0 0 260 56" aria-hidden="true">
  <path d="M0 30h62l12-20 14 38 14-28 8 10h150" fill="none" stroke="#00a896" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="74" cy="10" r="3.5" fill="#0077b6"/>
  <circle cx="88" cy="48" r="3.5" fill="#00a896"/>
</svg>`;
const IC_HOME = nbIco('<path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>');
const IC_PILL = nbIco('<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><line x1="8.5" y1="8.5" x2="15.5" y2="15.5"/>');
const IC_LAB = nbIco('<path d="M9 3h6M10 3v6.5L4.5 19a1.5 1.5 0 0 0 1.3 2.2h12.4A1.5 1.5 0 0 0 19.5 19L14 9.5V3"/>');
const IC_DOC_USER = nbIco('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>');
const IC_CAL = nbIco('<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>');
const IC_PHONE = nbIco('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>');
const IC_OUT = nbIco('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>');
const IC_DL = nbIco('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>');
const IC_SHIELD = nbIco('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>');
const IC_CHECK = nbIco('<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>');
const IC_UP = nbIco('<path d="m18 15-6-6-6 6"/>');
const IC_PIN = nbIco('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>');
const IC_CLOCK = nbIco('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>');

const TR_FLAG = `<svg class="nb-flag" viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" rx="2" fill="#e30a17"/><circle cx="10" cy="8" r="4.2" fill="#fff"/><circle cx="11.1" cy="8" r="3.4" fill="#e30a17"/><polygon points="15.3,6.2 15.9,7.6 17.4,7.7 16.2,8.6 16.6,10 15.3,9.2 14,10 14.4,8.6 13.2,7.7 14.7,7.6" fill="#fff"/></svg>`;

const nbHead = (st) => `<div class="nb-topbar"><div class="nb-top-in"><span>T.C. Sağlık Bakanlığı · Kişisel Sağlık Sistemi</span><span>${IC_PHONE} Sabim: 184</span></div></div>
  <header class="ed-head nb-head"><div class="nb-head-in">
    <a class="nb-brand" data-href="enabiz.gov.tr">${NB_LOGO}<span><b>e-Nabız</b><small>Kişisel Sağlık Kaydı</small></span></a>
    <nav class="nb-hnav"><a data-href="enabiz.gov.tr">Ana sayfa</a>${st.user ? `<span class="ed-user">${IC_DOC_USER} ${esc(st.name)}</span><button type="button" class="ed-out" data-act="logout">${IC_OUT} Çıkış</button>` : ''}</nav>
  </div></header>`;
const nbFoot = `<footer class="nb-foot"><div class="nb-foot-in"><span>© 2026 T.C. Sağlık Bakanlığı · e-Nabız</span><span>Kişisel sağlık verileriniz şifreli korunur · Alo 184</span></div></footer>`;
const nbShell = (st, path, inner) => `${nbHead(st)}<div class="nb-shell">
  <aside class="nb-side">
    <div class="nb-prof"><div class="nb-av">${esc((st.name || 'Ö')[0])}</div><div><b>${esc(st.name)}</b><small>T.C. Sağlık Profili</small></div></div>
    <nav>
      <a data-href="enabiz.gov.tr" class="${path === '/' ? 'on' : ''}">${IC_HOME} Sağlık Özeti</a>
      <a data-href="enabiz.gov.tr/recete" class="${path === '/recete' ? 'on' : ''}">${IC_PILL} Reçetelerim</a>
      <a data-href="enabiz.gov.tr/tahlil" class="${path.startsWith('/tahlil') ? 'on' : ''}">${IC_LAB} Tahlillerim</a>
      <a data-href="enabiz.gov.tr/hekim" class="${path === '/hekim' ? 'on' : ''}">${IC_DOC_USER} Aile Hekimim</a>
      <a data-href="www.mhrs.gov.tr">${IC_CAL} MHRS Randevu</a>
    </nav>
  </aside>
  <main class="nb-main">${inner}</main>
</div>${nbFoot}`;

const ENABIZ = {
  name: 'e-Nabız', secure: true,
  render(path, q, ctx) {
    const st = ctx.state, head = nbHead(st);
    if (!st.user) {
      return page('e-Nabız: Giriş', `${head}<div class="nb-login-wrap">
        <div class="ed-login nb-login">
          <div class="nb-lic">${NB_LOGO}</div>
          <span class="nb-login-pill">T.C. Sağlık Bakanlığı Güvencesiyle</span>
          <h1>Sağlık bilgilerinize güvenle ulaşın</h1>
          ${NB_HERO_EKG}
          <p>Tahlil sonuçlarınız, reçeteleriniz, hastane ziyaretleriniz ve aile hekimi bilgileriniz tek yerde. e-Nabız’a girmek için kimliğiniz <b>e-Devlet</b> üzerinden doğrulanır.</p>
          <button type="button" class="ed-btn nb-edbtn" data-act="edevlet">${TR_FLAG} e-Devlet ile giriş yap</button>
          <p class="ed-small nb-trust">${IC_SHIELD}<span>Şifrenizi bu sayfaya <b>yazmazsınız</b>: e-Devlet’in kendi sayfasına yönlendirilirsiniz, işiniz bitince buraya dönersiniz.</span></p>
        </div>
        <div class="nb-feat-grid">
          <div class="nb-feat"><span>${IC_LAB}</span><b>Tahlil Sonuçları</b><small>Referans aralıklarıyla karşılaştırın, PDF indirin.</small></div>
          <div class="nb-feat"><span>${IC_PILL}</span><b>e-Reçete Takibi</b><small>Kullanılabilir ve geçmiş ilaçlarınızı görün.</small></div>
          <div class="nb-feat"><span>${IC_DOC_USER}</span><b>Aile Hekimi Bilgisi</b><small>Kayıtlı biriminize ve iletişim bilgilerine ulaşın.</small></div>
        </div>
      </div>${nbFoot}`, 'nb');
    }
    if (path === '/recete') {
      return page('Reçetelerim - e-Nabız', nbShell(st, path, `<div class="nb-ph"><h1>${IC_PILL} Reçetelerim</h1><p>Yazılan güncel ve geçmiş reçetelerinizi görüntüleyin.</p></div>
        <div class="nb-card-tbl" tabindex="0" role="region" aria-label="Tahlil sonuçları"><table class="nb-tbl"><tr><th>Tarih</th><th>İlaç</th><th>Doktor</th><th>Durum</th></tr>${RECETE.map(([t, i, d, du]) => `<tr><td>${t}</td><td><b>${i}</b></td><td>${d}</td><td><span class="nb-badge ${du === 'Kullanılabilir' ? 'ok' : 'muted'}">${du === 'Kullanılabilir' ? IC_CHECK : ''} ${du}</span></td></tr>`).join('')}</table></div>
        <p class="ed-note nb-note"><b>Bilgi:</b> “Kullanılabilir” reçeteyi eczaneden alabilirsiniz; sadece T.C. kimlik numaranızı söylemeniz yeter.</p>`), 'nb');
    }
    const m = path.match(/^\/tahlil\/(\w+)/);
    if (m) {
      const t = TAHLIL.find((x) => x.id === m[1]);
      if (!t) return page('Bulunamadı', nbShell(st, '/tahlil', '<h1>Sonuç bulunamadı</h1><a data-href="enabiz.gov.tr/tahlil">Tahlillerime dön</a>'), 'nb');
      return page(`${t.ad} - e-Nabız`, nbShell(st, path, `<p class="nb-back"><a data-href="enabiz.gov.tr/tahlil">← Tahlillerime dön</a></p>
        <div class="nb-ph nb-ph-row"><div><h1>${IC_LAB} ${esc(t.ad)}</h1><p class="ed-kurum">${esc(t.tarih)} · ${esc(t.kurum)}</p></div>
        <button type="button" class="ed-btn small nb-dlbtn" data-act="pdf" data-id="${t.id}">${IC_DL} PDF olarak indir</button></div>
        <div class="nb-card-tbl"><table class="nb-tbl"><tr><th>Test</th><th>Sonuç</th><th>Referans aralığı</th><th>Durum</th></tr>${t.rows.map(([a, b, r, ok]) => `<tr class="${ok ? '' : 'hi'}"><td>${a}</td><td><b>${b}</b></td><td class="nb-ref">${r}</td><td><span class="nb-badge ${ok ? 'ok' : 'warn'}">${ok ? `${IC_CHECK} Normal` : `${IC_UP} Sınırın üstünde`}</span></td></tr>`).join('')}</table></div>
        <p class="ed-small nb-hint">Değerlerin yorumu için doktorunuza danışın; tek bir sonuç hastalık demek değildir.</p>`), 'nb');
    }
    if (path === '/tahlil') {
      return page('Tahlil sonuçlarım - e-Nabız', nbShell(st, path, `<div class="nb-ph"><h1>${IC_LAB} Tahlil Sonuçlarım</h1><p>Ayrıntılı sonuç ve referans aralıkları için rapora tıklayın.</p></div>
        <div class="nb-list">${TAHLIL.map((t) => `<a class="ed-row nb-trow" data-href="enabiz.gov.tr/tahlil/${t.id}"><span class="nb-tic">${IC_LAB}</span><div><b>${esc(t.ad)}</b><small>${esc(t.tarih)} · ${esc(t.kurum)}</small></div><span class="nb-go-txt">Sonucu gör →</span></a>`).join('')}</div>`), 'nb');
    }
    if (path === '/hekim') {
      return page('Aile hekimim - e-Nabız', nbShell(st, path, `<div class="nb-ph"><h1>${IC_DOC_USER} Aile Hekimim</h1><p>Kayıtlı aile hekimi ve Aile Sağlığı Merkezi bilgileriniz.</p></div>
        <div class="nb-doc-card">
          <div class="nb-doc-top">
            <div class="nb-doc-av"><svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="28" fill="#e0f2fe"/><circle cx="28" cy="21" r="9" fill="#0077b6"/><path d="M10 49c2.5-10.5 10.5-16 18-16s15.5 5.5 18 16" fill="#0077b6"/><path d="M24 34v8M32 34v8M25 42h6" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg></div>
            <div><span class="nb-badge ok">Aktif Kayıt</span><h2>Dr. Selin Aksoy</h2><p>Aile Hekimi Uzmanı · Çiçek 3 No'lu Aile Sağlığı Merkezi</p></div>
          </div>
          <dl class="mh-dl nb-dl">
            <div><dt>${IC_PIN} Adres</dt><dd>Çiçek Mah. Lale Sok. No: 12</dd></div>
            <div><dt>${IC_PHONE} Telefon</dt><dd>0312 000 45 67</dd></div>
            <div><dt>${IC_CLOCK} Çalışma saatleri</dt><dd>Hafta içi 08:00 – 17:00</dd></div>
          </dl>
        </div>
        <p class="ed-note nb-note">Aile hekiminizi değiştirmek isterseniz <a data-href="www.mhrs.gov.tr">MHRS</a> ya da e-Devlet üzerinden başvurabilirsiniz.</p>`), 'nb');
    }
    return page('e-Nabız', nbShell(st, '/', `<div class="nb-welcome"><div><small>Kişisel Sağlık Özeti</small><h1>Hoş geldiniz, ${esc(st.name)}</h1></div>${NB_HERO_EKG}</div>
      <div class="nb-stats">
        <div class="nb-stat"><span class="nb-stic teal">${IC_PILL}</span><div><b>2</b><small>Kullanılabilir Reçete</small></div></div>
        <div class="nb-stat"><span class="nb-stic blue">${IC_LAB}</span><div><b>3</b><small>Tahlil Raporu</small></div></div>
        <div class="nb-stat"><span class="nb-stic navy">${IC_DOC_USER}</span><div><b>1</b><small>Kayıtlı Aile Hekimi</small></div></div>
      </div>
      <div class="ed-grid nb-qgrid">
        <a class="ed-card nb-qcard" data-href="enabiz.gov.tr/recete"><span class="nb-qic">${IC_PILL}</span><b>Reçetelerim</b><small>Geçmiş ve güncel reçeteler</small></a>
        <a class="ed-card nb-qcard" data-href="enabiz.gov.tr/tahlil"><span class="nb-qic">${IC_LAB}</span><b>Tahlil sonuçlarım</b><small>Sonuçlara bakın, PDF indirin</small></a>
        <a class="ed-card nb-qcard" data-href="enabiz.gov.tr/hekim"><span class="nb-qic">${IC_DOC_USER}</span><b>Aile hekimim</b><small>Hekim ve birim bilgisi</small></a>
      </div>`), 'nb');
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
      if (!t) { ctx.go('/tahlil'); return; }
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

const ipIco = (d, cls = 'ip-ico') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC_IP_PIN = ipIco('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>');
const IC_IP_SEARCH = ipIco('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>');
const IC_IP_SHIELD = ipIco('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>');
const IC_IP_WARN = ipIco('<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>');
const IC_IP_MSG = ipIco('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>');
const IC_IP_FLAG = ipIco('<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>');
const IC_IP_CARD = ipIco('<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>');

const houseSvg = (i, view = 'ext') => {
  const [bg, mid, dark] = i.pal;
  if (view === 'room') {
    return `<svg class="ip-svg" viewBox="0 0 260 160" aria-hidden="true">
      <rect width="260" height="160" fill="${bg}"/>
      <rect y="110" width="260" height="50" fill="#d9c8b4"/>
      <line x1="0" y1="110" x2="260" y2="110" stroke="#b9a38b" stroke-width="1.5"/>
      <ellipse cx="145" cy="134" rx="68" ry="12" fill="${mid}" opacity="0.22"/>
      <rect x="24" y="20" width="80" height="62" rx="3" fill="#e0f2fe" stroke="${dark}" stroke-width="2.2"/>
      <line x1="64" y1="20" x2="64" y2="82" stroke="${dark}" stroke-width="1.6"/>
      <line x1="24" y1="51" x2="104" y2="51" stroke="${dark}" stroke-width="1.6"/>
      <rect x="19" y="18" width="9" height="68" rx="2" fill="#fff" opacity="0.85"/>
      <rect x="100" y="18" width="9" height="68" rx="2" fill="#fff" opacity="0.85"/>
      <rect x="140" y="24" width="46" height="32" rx="2" fill="#fff" stroke="${dark}" stroke-width="1.8"/>
      <circle cx="155" cy="36" r="5" fill="${mid}" opacity="0.7"/>
      <path d="M144 52l14-12 10 8 14-10v14z" fill="${dark}" opacity="0.45"/>
      <line x1="224" y1="110" x2="224" y2="54" stroke="${dark}" stroke-width="2.5"/>
      <path d="M210 54h28l-5-16h-18z" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
      <rect x="118" y="76" width="94" height="36" rx="7" fill="${mid}"/>
      <rect x="112" y="88" width="12" height="24" rx="4" fill="${dark}"/>
      <rect x="206" y="88" width="12" height="24" rx="4" fill="${dark}"/>
      <rect x="128" y="66" width="32" height="14" rx="4" fill="#fff" stroke="${dark}" stroke-width="1"/>
      <rect x="168" y="66" width="32" height="14" rx="4" fill="#fff" stroke="${dark}" stroke-width="1"/>
      <rect x="136" y="122" width="58" height="8" rx="2" fill="#7c5c3e"/>
      <rect x="142" y="130" width="5" height="10" fill="#5c422c"/><rect x="183" y="130" width="5" height="10" fill="#5c422c"/>
      <rect x="10" y="135" width="90" height="18" rx="4" fill="#0f172a" opacity="0.68"/>
      <text x="17" y="147.5" font-size="9.5" fill="#fff" font-family="system-ui,sans-serif" font-weight="700">Salon · ${i.oda}</text>
    </svg>`;
  }
  if (view === 'plan') {
    return `<svg class="ip-svg" viewBox="0 0 260 160" aria-hidden="true">
      <rect width="260" height="160" fill="#f1f5f9"/>
      <rect x="20" y="16" width="220" height="122" fill="#fff" stroke="#1e293b" stroke-width="3"/>
      <line x1="122" y1="16" x2="122" y2="138" stroke="#1e293b" stroke-width="2.2"/>
      <line x1="122" y1="76" x2="240" y2="76" stroke="#1e293b" stroke-width="2.2"/>
      <line x1="184" y1="16" x2="184" y2="76" stroke="#1e293b" stroke-width="1.8"/>
      <path d="M122 50a18 18 0 0 1 18 18h-18z" fill="#dbeafe" stroke="#0284c7" stroke-width="1"/>
      <path d="M122 92a18 18 0 0 0 18 18v-18z" fill="#dbeafe" stroke="#0284c7" stroke-width="1"/>
      <rect x="34" y="34" width="60" height="22" rx="3" fill="${bg}" stroke="${mid}" stroke-width="1.2"/>
      <rect x="196" y="30" width="32" height="32" rx="2" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.2"/>
      <text x="48" y="88" font-size="11.5" fill="#0f172a" font-family="system-ui,sans-serif" font-weight="800">Salon</text>
      <text x="52" y="102" font-size="9" fill="#64748b" font-family="system-ui,sans-serif">28 m²</text>
      <text x="142" y="48" font-size="10.5" fill="#0f172a" font-family="system-ui,sans-serif" font-weight="700">Oda</text>
      <text x="198" y="49" font-size="9" fill="#475569" font-family="system-ui,sans-serif">Banyo</text>
      <text x="158" y="110" font-size="10.5" fill="#0f172a" font-family="system-ui,sans-serif" font-weight="700">Mutfak</text>
      <text x="20" y="152" font-size="9.5" fill="#475569" font-family="system-ui,sans-serif" font-weight="700">Kat Planı · ${i.m2} m² · ${i.kat}</text>
    </svg>`;
  }
  return `<svg class="ip-svg" viewBox="0 0 260 160" aria-hidden="true">
    <defs><linearGradient id="ipSky${i.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${bg}"/><stop offset="100%" stop-color="#f8fafc"/></linearGradient></defs>
    <rect width="260" height="160" fill="url(#ipSky${i.id})"/>
    <circle cx="218" cy="30" r="16" fill="#fef08a" opacity="0.9"/>
    <path d="M26 36c0-7 8-12 16-9 4-8 18-7 21 2 7 0 11 5 11 10H26z" fill="#fff" opacity="0.85"/>
    <rect y="118" width="260" height="42" fill="#cbd5e1" opacity="0.45"/>
    <line x1="0" y1="118" x2="260" y2="118" stroke="#94a3b8" stroke-width="1.5"/>
    <circle cx="26" cy="96" r="15" fill="#16a34a" opacity="0.85"/><rect x="24" y="106" width="4" height="16" fill="#78350f"/>
    <circle cx="234" cy="92" r="18" fill="#15803d" opacity="0.8"/><rect x="232" y="105" width="4" height="18" fill="#78350f"/>
    <rect x="52" y="34" width="156" height="88" rx="3" fill="#fff" stroke="${dark}" stroke-width="2"/>
    <polygon points="42,36 130,8 218,36" fill="${mid}"/>
    <rect x="172" y="10" width="12" height="20" fill="${dark}"/>
    <g fill="${bg}" stroke="${dark}" stroke-width="1.5">
      <rect x="68" y="48" width="28" height="24" rx="2"/><rect x="116" y="48" width="28" height="24" rx="2"/><rect x="164" y="48" width="28" height="24" rx="2"/>
      <rect x="68" y="82" width="28" height="24" rx="2"/><rect x="164" y="82" width="28" height="24" rx="2"/>
    </g>
    <rect x="110" y="68" width="40" height="5" rx="1" fill="${mid}"/>
    <rect x="116" y="80" width="28" height="42" rx="2" fill="${dark}"/>
    <circle cx="139" cy="102" r="2" fill="#facc15"/>
    <rect x="8" y="135" width="126" height="18" rx="4" fill="#0f172a" opacity="0.72"/>
    <text x="15" y="147.5" font-size="9.5" fill="#fff" font-family="system-ui,sans-serif" font-weight="700">${esc(i.ilce)} · ${i.oda} · ${i.m2} m²</text>
  </svg>`;
};

const ilHead = `<header class="ip-head"><div class="ip-head-in">
    <a class="ip-brand" data-href="www.ilan-pazari.com.tr"><span class="ip-logo">ilanpazarı</span><small>Kiralık &amp; Satılık Emlak</small></a>
    <nav class="ip-hnav"><a data-href="www.ilan-pazari.com.tr" class="on">Kiralık Daire</a><span>Satılık</span><span>İş Yeri</span><span>Konut Projeleri</span></nav>
  </div></header>
  <div class="ip-catstrip"><div class="ip-catstrip-in"><span>Emlak</span><span class="sep">›</span><span>Konut</span><span class="sep">›</span><b>Kiralık Daire</b></div></div>`;
const ilFoot = `<footer class="ip-foot"><div class="ip-foot-grid">
    <div><span class="ip-logo sm">ilanpazarı</span><p>Türkiye’nin güvenilir kiralık ve satılık emlak ilan platformu.</p></div>
    <div><h4>Kategoriler</h4><ul><li>Kiralık Daire</li><li>Satılık Konut</li><li>İş Yeri</li></ul></div>
    <div><h4>Güvenlik</h4><ul><li>Güvenli Alışveriş İpuçları</li><li>Dolandırıcılık Bildirimi</li><li>Yardım Merkezi</li></ul></div>
  </div><div class="ip-foot-bar"><span>© 2026 İlan Pazarı · Türkiye’nin Emlak Platformu</span><span>Yerinde görmeden kapora göndermeyin.</span></div></footer>`;

const ILAN = {
  name: 'İlan Pazarı', secure: true,
  render(path, q, ctx) {
    const st = ctx.state;
    const m = path.match(/^\/ilan\/(\d+)/);
    if (m) {
      const i = ILANLAR.find((x) => x.id === +m[1]);
      if (!i) return page('İlan bulunamadı', `${ilHead}<div class="ip"><h1>İlan bulunamadı</h1></div>${ilFoot}`, 'ipw');
      return page(`${i.baslik} - İlan Pazarı`, `${ilHead}<div class="ip">
        <nav class="ip-nav"><a data-href="www.ilan-pazari.com.tr">← Aramaya dön</a><span class="ip-no-pill">İlan No: #${i.no}</span></nav>
        <h1 class="ip-dtitle">${esc(i.baslik)}</h1>
        <div class="ip-detail-grid">
          <div class="ip-dleft">
            <div class="ip-gallery">
              <div class="ip-gal-main">${houseSvg(i, 'ext')}</div>
              <div class="ip-photos ip-photos-svg"><div>${houseSvg(i, 'room')}</div><div>${houseSvg(i, 'plan')}</div></div>
            </div>
            <div class="ip-desc-card">
              <h2>İlan Açıklaması</h2>
              <p class="ip-text">${i.aciklama}</p>
            </div>
            <aside class="ip-tips"><div class="ip-tips-hd">${IC_IP_SHIELD} <b>Dolandırıcılıktan korunmak için</b></div><ul><li>Evi <b>yerinde görmeden</b> kapora ya da para göndermeyin.</li><li>Fiyat piyasanın çok altındaysa şüphelenin.</li><li>“Ev sahibi yurtdışında, anahtar kargoyla” diyen ilan çoğunlukla dolandırıcılıktır.</li><li>Kimlik ve banka bilginizi ilan sahibine göndermeyin.</li></ul></aside>
          </div>
          <aside class="ip-dright">
            <div class="ip-price">${tl(i.fiyat)} <small>/ ay</small></div>
            <p class="ip-meta">${IC_IP_PIN} ${esc(i.il)} / ${esc(i.ilce)}</p>
            <dl class="ip-specs"><dt>İlan No</dt><dd>#${i.no}</dd><dt>Oda Sayısı</dt><dd>${i.oda}</dd><dt>Brüt Alan</dt><dd>${i.m2} m²</dd><dt>Bulunduğu Kat</dt><dd>${i.kat}</dd><dt>Bina Yaşı</dt><dd>${i.yas} yıl</dd><dt>Isıtma</dt><dd>${i.isitma}</dd></dl>
            <div class="ip-seller">
              <div class="ip-sav">${esc(i.satici[0])}</div>
              <div><b>${esc(i.satici)}</b><small>${esc(i.uye)}</small>${i.tel ? `<span class="ip-ver">${IC_IP_SHIELD} Telefonu doğrulanmış</span>` : `<span class="ip-nover">${IC_IP_WARN} Telefonu doğrulanmamış</span>`}</div>
            </div>
            <div class="ip-btns">
              <button type="button" class="ed-btn small ip-btn-msg" data-act="mesaj" data-id="${i.id}">${IC_IP_MSG} Mesaj yaz</button>
              <button type="button" class="ed-btn small ip-btn-kap" data-act="kapora" data-id="${i.id}">${IC_IP_CARD} Kapora gönder</button>
              <button type="button" class="ed-btn small ghost ip-btn-rep" data-act="report" data-id="${i.id}">${IC_IP_FLAG} İlanı şikayet et</button>
            </div>
          </aside>
        </div></div>${ilFoot}`, 'ipw');
    }
    const f = st.f || { il: '', oda: '', max: '' };
    const list = ILANLAR.filter((x) => (!f.il || x.il === f.il) && (!f.oda || x.oda === f.oda) && (!f.max || x.fiyat <= +f.max));
    const sel = (name, opts) => `<select name="${name}"><option value="">Tümü</option>${opts.map((o) => `<option ${f[name] === o ? 'selected' : ''}>${o}</option>`).join('')}</select>`;
    return page('İlan Pazarı: Kiralık ev', `${ilHead}<div class="ip">
      <form class="ip-form" data-act="search">
        <label>İl ${sel('il', ['Ankara', 'İstanbul', 'İzmir'])}</label>
        <label>Oda ${sel('oda', ['1+1', '2+1', '3+1'])}</label>
        <label>En çok kira (₺) <input name="max" inputmode="numeric" value="${esc(f.max)}" placeholder="ör. 12000" autocomplete="off"></label>
        <button class="ed-btn ip-search-btn">${IC_IP_SEARCH} İlanları göster</button>
      </form>
      <div class="ip-bar"><h2>${list.length} kiralık daire ilanı bulundu</h2><span>Sıralama: Varsayılan</span></div>
      <div class="ip-list">${list.map((i) => `<a class="ip-card" data-href="www.ilan-pazari.com.tr/ilan/${i.id}">
        <span class="ip-th ip-th-svg">${houseSvg(i, 'ext')}</span>
        <div class="ip-cinfo">
          <b>${esc(i.baslik)}</b>
          <small class="ip-loc">${IC_IP_PIN} ${esc(i.il)} / ${esc(i.ilce)} · ${i.oda} · ${i.m2} m² · ${i.kat}</small>
          <div class="ip-srow"><span>${esc(i.satici)}</span>${i.tel ? `<span class="ip-badge-ok">${IC_IP_SHIELD} Doğrulanmış</span>` : `<span class="ip-badge-no">${IC_IP_WARN} Doğrulanmamış</span>`}</div>
        </div>
        <em class="ip-cprice">${tl(i.fiyat)}<small>/ ay</small></em>
      </a>`).join('') || '<p class="ip-empty">Bu özelliklerde ilan bulunamadı.</p>'}</div></div>${ilFoot}`, 'ipw');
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
