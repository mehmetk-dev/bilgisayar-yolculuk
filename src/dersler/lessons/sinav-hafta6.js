// 6. hafta (Dosyalar ve klasörler): Uygulama sınavı (uygulama-6) ve güncellenmiş Dosya Parkuru (dosya-parkur)
import { K, desktopReady, put, PIC } from './common.js';
import { RECYCLE, USB } from '../vfs.js';

const lower = (s) => String(s ?? '').trim().toLocaleLowerCase('tr');
const findFolder = (c, parent, name) => c.d.fs.children(parent).find((n) => n.type === 'folder' && lower(n.name) === lower(name));
const findAny = (c, name) => Object.values(c.d.fs.nodes).find((n) => lower(n.name) === lower(name));
const explorerAt = (folder) => (c) => {
  const w = c.d.ensure('explorer');
  if (folder && (w.api.folder !== folder || w.api.query)) w.api.go(folder);
  return w;
};
const ensureExtensions = (c) => {
  if (c.d.settings.exExtensions === false) {
    c.d.settings.exExtensions = true;
    c.d.applySettings();
    c.d.wins.forEach((w) => w.api?.onSettings?.());
  }
};
const activePhotoTitle = (c) => (c.d.find('photos') || c.d.find('viewer'))?.title || '';

// 6. hafta uygulama sınavının her görevinden aynı haftadaki ilgili anlatıma dönüş kimlikleri
export const TOPICS_6 = [
  'klasor-agaci',
  'dosya-turleri',
  'masaustu-duzen',
  'dosyalar',
  'coklu-secim',
  'fotograflar',
  'dosyalar',
  'cop-kutusu',
  'kayip-dosya',
  'zip',
  'resim-web-dosyalari',
  'dosyalar',
].join(' ');

export function practical6(seed) {
  const pick = (...options) => options[seed % options.length];
  const n = 10 + (seed % 80);
  const topic = pick('Kitap', 'Çiçek', 'Kahve');

  const mainDir = `Arşiv ${n}`;
  const subDir = pick('Belgelerim', '2026', 'Evraklar');
  const messyFile = pick(`duyuru-${n}.pdf`, `not-${n}.txt`, `liste-${n}.txt`);
  const messyContent = /\.pdf$/i.test(messyFile)
    ? { pages: [`<h3>${topic} Duyurusu ${n}</h3><p>Masaüstünden taşınacak örnek belge.</p>`] }
    : `${topic} etkinliği notu #${n}`;
  const backupFile = pick(`fatura-${n}.pdf`, `sözleşme-${n}.pdf`, `dekont-${n}.pdf`);
  const backupContent = { pages: [`<h3>${backupFile}</h3><p>Yedeklenecek önemli belge (${n}).</p>`] };
  const multiPhotos = [`gezi-1-${n}.jpg`, `gezi-2-${n}.jpg`, `gezi-3-${n}.jpg`];
  const multiArt = [
    ['🌊', '#4fc3f7', '#0288d1'],
    ['🌲', '#a5d6a7', '#2e7d32'],
    ['🌅', '#ffb74d', '#7e57c2'],
  ];
  const rotPhoto = `manzara-${n}.jpg`;
  const rawName = `IMG_${n}.jpg`;
  const renamedName = pick(`kapak-${n}.jpg`, `etkinlik-${n}.jpg`, `albüm-${n}.jpg`);
  const junkFile = `taslak-${n}.txt`;
  const recoverFile = `adresler-${n}.txt`;
  const recoverContent = `Komşu: 0555 000 11 ${n}\nEczane: 0212 000 33 44`;
  const lostFile = `makbuz-${n}.pdf`;
  const zipBase = `evraklar-${n}`;
  const zipName = `${zipBase}.zip`;
  const htmlFile = `tanıtım-${n}.html`;
  const htmlContent = `<h1>${topic} Günü ${n}</h1>\n<p>Bu sayfa bilgisayarınızdaki bir HTML dosyasıdır.</p>`;

  const ensureTree = (c) => {
    const main = findFolder(c, 'docs', mainDir) || put(c, 'docs', mainDir, 'folder');
    const sub = findFolder(c, main.id, subDir) || put(c, main.id, subDir, 'folder');
    return { main, sub };
  };

  const ensureZip = (c) => {
    if (!c.d.fs.find('downloads', zipName)) {
      c.d.fs.create('downloads', {
        type: 'file',
        name: zipName,
        content: {
          zip: [
            { name: 'dilekçe.txt', type: 'file', content: `Kayıt No: ${n}\n${topic} başvurusu dilekçesi.` },
            { name: 'kimlik.pdf', type: 'file', content: { pages: [`<h3>Örnek Belge ${n}</h3><p>ZIP paketinden çıkarıldı.</p>`] } },
          ],
        },
      });
    }
  };

  const ensureRecoverInRecycle = (c) => {
    if (!c.d.fs.find(RECYCLE, recoverFile) && !c.d.fs.find('docs', recoverFile)) {
      const rec = put(c, 'docs', recoverFile, 'file', recoverContent);
      c.d.fs.remove(rec.id);
    }
  };

  const ensureLost = (c) => {
    if (!findAny(c, lostFile)) {
      const oldDir = put(c, 'docs', 'Eski Kayıtlar', 'folder');
      const yrDir = put(c, oldDir.id, '2025', 'folder');
      put(c, yrDir.id, lostFile, 'file', { pages: [`<h3>Ödeme Makbuzu ${n}</h3><p>Arama görevi için hazırlanmıştır.</p>`] });
    }
  };

  const steps = [
    // 1. İç içe klasör ağacı oluşturma
    {
      title: 'İç içe klasör ağacı',
      review: 'klasor-agaci',
      html: `<p><b>Belgeler</b> klasörünün içinde <b>${mainDir}</b> adlı bir klasör oluşturun. Ardından bu klasörün içine girip <b>${subDir}</b> adlı bir alt klasör daha oluşturun.</p>`,
      hint: `Dosya Gezgini → Belgeler → Yeni → Klasör ile <b>${mainDir}</b> oluşturun; çift tıklayıp içine girin ve aynı yolla <b>${subDir}</b> alt klasörünü ekleyin.`,
      setup: (c) => { explorerAt('docs')(c); },
      on: (ev, c) => {
        const parent = findFolder(c, 'docs', mainDir);
        if (!parent) return false;
        if (findFolder(c, parent.id, subDir)) return true;
        if ((ev.type === 'rename' || ev.type === 'fs') && !c.s.mainNoted) {
          c.s.mainNoted = true;
          c.note(`<b>${mainDir}</b> oluşturuldu. Şimdi içine çift tıklayıp <b>${subDir}</b> alt klasörünü oluşturun.`);
        }
        return false;
      },
    },

    // 2. Dosya adı uzantılarını görünür yapma
    {
      title: 'Dosya adı uzantıları',
      review: 'dosya-turleri',
      html: '<p>Dosya Gezgini’nde dosyaların türünü adlarının sonundan da okuyabilmek için <b>Dosya adı uzantıları</b> ayarını açın.</p>',
      hint: 'Dosya Gezgini komut çubuğunda <b>Görüntüle → Göster → Dosya adı uzantıları</b> seçeneğini işaretleyin (dar pencerede ⋯ → Görüntüle altındadır).',
      setup: (c) => {
        if (c.d.settings.exExtensions !== false) c.d.setSetting('exExtensions', false);
        explorerAt('docs')(c);
      },
      on: (ev) => ev.type === 'setting' && ev.key === 'exExtensions' && ev.value === true,
    },

    // 3. Masaüstündeki dağınık dosyayı taşıma (Kes-Yapıştır veya Sürükle)
    {
      title: 'Masaüstünden dosya taşıma',
      review: 'masaustu-duzen',
      html: `<p><b>Masaüstü</b>’nde dağınık duran <b>${messyFile}</b> dosyasını <b>Belgeler › ${mainDir}</b> klasörüne <b>taşıyın</b>. Masaüstü’nde kopyası kalmasın.</p>`,
      hint: `Masaüstü’nde (veya Dosya Gezgini → Masaüstü içinde) dosyayı seçip ${K('Ctrl', 'X')} ile kesin; Belgeler › ${mainDir} klasörüne girip ${K('Ctrl', 'V')} ile yapıştırın.`,
      setup: (c) => {
        const { main } = ensureTree(c);
        if (!c.d.fs.find('desktop', messyFile) && !c.d.fs.find(main.id, messyFile)) {
          put(c, 'desktop', messyFile, 'file', messyContent);
        }
        explorerAt('desktop')(c);
      },
      on: (ev, c) => {
        const dir = findFolder(c, 'docs', mainDir);
        if (!dir) return false;
        const inDest = !!c.d.fs.find(dir.id, messyFile);
        const inSrc = !!c.d.fs.find('desktop', messyFile);
        if (inDest && !inSrc) return true;
        if (inDest && inSrc && (ev.type === 'file-paste' || ev.type === 'drop')) {
          c.warn('Dosya taşınmadı, kopyalandı: Masaüstü’nde hâlâ bir kopyası duruyor. Masaüstü’ndeki kopyayı silin veya Kes-Yapıştır (Ctrl + X / Ctrl + V) kullanın.');
        }
        return false;
      },
    },

    // 4. Dosya kopyalama (asıl dosyayı koruyarak yedekleme)
    {
      title: 'Dosyayı yedek kopyalama',
      review: 'dosyalar',
      html: `<p><b>Belgeler</b> klasöründeki <b>${backupFile}</b> dosyasını <b>Belgeler › ${mainDir} › ${subDir}</b> klasörüne <b>kopyalayın</b>. Asıl dosya Belgeler’de de kalmalı.</p>`,
      hint: `Belgeler’de <b>${backupFile}</b> dosyasını seçip ${K('Ctrl', 'C')} (Kopyala) yapın; ${mainDir} › ${subDir} klasörünü açıp ${K('Ctrl', 'V')} (Yapıştır) yapın.`,
      setup: (c) => {
        ensureTree(c);
        put(c, 'docs', backupFile, 'file', backupContent);
        explorerAt('docs')(c);
      },
      on: (ev, c) => {
        const parent = findFolder(c, 'docs', mainDir);
        const sub = parent && findFolder(c, parent.id, subDir);
        if (!sub) return false;
        const inDest = !!c.d.fs.find(sub.id, backupFile);
        const inSrc = !!c.d.fs.find('docs', backupFile);
        if (inDest && inSrc) return true;
        if (inDest && !inSrc && (ev.type === 'file-paste' || ev.type === 'drop')) {
          c.warn(`Dosya kopyalanmadı, taşındı: asıl dosya <b>Belgeler</b>’de kalmalıydı. Dosyayı Belgeler’e geri kopyalayın.`);
        }
        return false;
      },
    },

    // 5. Çoklu seçimle fotoğrafları toplu taşıma
    {
      title: 'Çoklu seçimle toplu taşıma',
      review: 'coklu-secim',
      html: `<p><b>İndirilenler</b> klasöründeki üç gezi fotoğrafını (<b>${multiPhotos.join(', ')}</b>) birlikte seçip <b>Resimler</b> klasörüne <b>taşıyın</b>. İndirilenler’de kopyaları kalmasın.</p>`,
      hint: `İlk fotoğrafa tıklayın, ${K('Shift')} basılıyken üçüncüsüne tıklayın (veya ${K('Ctrl')} + tık). ${K('Ctrl', 'X')} ile kesip Resimler’de ${K('Ctrl', 'V')} yapın ya da birlikte sürükleyin.`,
      setup: (c) => {
        multiPhotos.forEach((f, i) => {
          if (!c.d.fs.find('downloads', f) && !c.d.fs.find('pictures', f)) {
            put(c, 'downloads', f, 'file', PIC(...multiArt[i]));
          }
        });
        explorerAt('downloads')(c);
      },
      on: (ev, c) => {
        const inPic = multiPhotos.filter((f) => c.d.fs.find('pictures', f));
        const inDl = multiPhotos.filter((f) => c.d.fs.find('downloads', f));
        if (inPic.length === multiPhotos.length && inDl.length === 0) return true;
        if ((ev.type === 'file-paste' || ev.type === 'drop') && inPic.length > 0) {
          const both = multiPhotos.filter((f) => c.d.fs.find('pictures', f) && c.d.fs.find('downloads', f));
          if (both.length) {
            c.warn('Fotoğraflar taşınmadı, kopyalandı: İndirilenler’de kopyaları kalmış. İndirilenler’dekileri silin veya Kes-Yapıştır kullanın.');
          } else {
            c.note(`Taşınan fotoğraf: <b>${inPic.length} / ${multiPhotos.length}</b>. Kalanları da Resimler’e taşıyın.`);
          }
        }
        return false;
      },
    },

    // 6. Fotoğrafı Fotoğraflar uygulamasında açıp döndürme
    {
      title: 'Fotoğrafı açma ve döndürme',
      review: 'fotograflar',
      html: `<p><b>Resimler</b> klasöründeki <b>${rotPhoto}</b> fotoğrafını <b>Fotoğraflar</b> uygulamasında açın ve üst araç çubuğundaki <b>Döndür</b> düğmesiyle (veya ${K('Ctrl', 'R')}) döndürün.</p>`,
      hint: `Dosya Gezgini → Resimler içinde <b>${rotPhoto}</b> dosyasına çift tıklayın. Açılan Fotoğraflar penceresinin üstündeki Döndür simgesine tıklayın.`,
      setup: (c) => {
        put(c, 'pictures', rotPhoto, 'file', PIC('🏔', '#b3e5fc', '#ffe082'));
        explorerAt('pictures')(c);
      },
      on: (ev, c) => {
        if (ev.type !== 'photo-rotate') return false;
        if (lower(activePhotoTitle(c)).startsWith(lower(rotPhoto))) return true;
        c.warn(`Başka bir fotoğrafı döndürdünüz. Resimler’deki <b>${rotPhoto}</b> fotoğrafını açıp döndürün.`);
        return false;
      },
    },

    // 7. Yeniden adlandırma (F2)
    {
      title: 'Yeniden adlandırma (F2)',
      review: 'dosyalar',
      html: `<p><b>Resimler</b> klasöründeki <b>${rawName}</b> dosyasının adını, uzantısını (.jpg) bozmadan <b>${renamedName}</b> olarak değiştirin.</p>`,
      hint: `Resimler’de <b>${rawName}</b> dosyasına bir kez tıklayın, ${K('F2')} tuşuna basın (veya sağ tık → Yeniden adlandır), <b>${renamedName}</b> yazıp ${K('Enter')}’a basın.`,
      setup: (c) => {
        ensureExtensions(c);
        if (!c.d.fs.find('pictures', rawName) && !c.d.fs.find('pictures', renamedName)) {
          put(c, 'pictures', rawName, 'file', PIC('📷', '#f8bbd0', '#ce93d8'));
        }
        explorerAt('pictures')(c);
      },
      on: (ev, c) => {
        if (c.d.fs.find('pictures', renamedName) && !c.d.fs.find('pictures', rawName)) return true;
        if (ev.type === 'rename') {
          const noExt = renamedName.replace(/\.jpg$/i, '');
          if (lower(ev.name) === lower(noExt)) {
            c.warn(`Uzantıyı (.jpg) sildiniz! Dosyanın adını <b>${renamedName}</b> yapın.`);
          }
        }
        return false;
      },
    },

    // 8. Silme ve Geri Dönüşüm Kutusu'ndan kurtarma
    {
      title: 'Silme ve geri yükleme',
      review: 'cop-kutusu',
      html: `<p><b>Belgeler</b>’deki gereksiz <b>${junkFile}</b> dosyasını silin. Ardından <b>Geri Dönüşüm Kutusu</b>’nda bekleyen <b>${recoverFile}</b> dosyasını eski yerine <b>geri yükleyin</b>.</p>`,
      hint: `Belgeler’de <b>${junkFile}</b> dosyasını seçip ${K('Delete')} tuşuna basın. Sonra soldan 🗑 Geri Dönüşüm Kutusu’na gidip <b>${recoverFile}</b> dosyasını seçin ve “Seçili öğeleri geri yükle”ye tıklayın.`,
      setup: (c) => {
        if (!findAny(c, junkFile)) put(c, 'docs', junkFile, 'file', 'Bu taslak artık gereksiz.');
        ensureRecoverInRecycle(c);
        explorerAt('docs')(c);
      },
      on: (ev, c) => {
        const junkNode = findAny(c, junkFile);
        const junkDeleted = !junkNode || junkNode.parent === RECYCLE;
        const recRestored = !!c.d.fs.find('docs', recoverFile);
        if (junkDeleted && recRestored) return true;
        if (ev.type === 'recycle-empty' && !recRestored) {
          ensureRecoverInRecycle(c);
          c.warn(`Kutuyu boşaltmak dosyaları kalıcı olarak siler! Denemeniz için <b>${recoverFile}</b> yeniden kutuya kondu; bu kez <b>Seçili öğeleri geri yükle</b> düğmesini kullanın.`);
          return false;
        }
        if ((ev.type === 'delete' || ev.type === 'drop' || ev.type === 'fs') && junkDeleted && !recRestored && !c.s.delNoted) {
          c.s.delNoted = true;
          c.note(`Gereksiz dosya silindi. Şimdi <b>Geri Dönüşüm Kutusu</b>’ndan <b>${recoverFile}</b> dosyasını geri yükleyin.`);
        }
        if (ev.type === 'restore' && recRestored && !junkDeleted && !c.s.recNoted) {
          c.s.recNoted = true;
          c.note(`<b>${recoverFile}</b> geri yüklendi. Şimdi Belgeler’deki <b>${junkFile}</b> dosyasını silin.`);
        }
        return false;
      },
    },

    // 9. Arama kutusuyla kayıp dosyayı bulma
    {
      title: 'Kayıp dosyayı arama',
      review: 'kayip-dosya',
      html: `<p>Alt klasörlerden birinde unutulmuş <b>${lostFile}</b> dosyasını Dosya Gezgini’nin sağ üstündeki <b>Ara</b> kutusuyla arayıp bulun.</p>`,
      hint: 'Soldan <b>Belgeler</b> veya <b>Bu Bilgisayar</b>’a tıklayın; sağ üstteki <b>Ara</b> kutusuna <b>makbuz</b> yazın.',
      setup: (c) => {
        ensureLost(c);
        explorerAt('docs')(c);
      },
      on: (ev, c) => {
        if (ev.type !== 'ex-search') return false;
        if (ev.results.some((r) => lower(r) === lower(lostFile))) return true;
        if (/makbuz/i.test(ev.text) && !ev.results.length) {
          c.note('Bu klasörde bulunamadı. Önce soldan <b>Belgeler</b> veya <b>Bu Bilgisayar</b>’a gidip yeniden arayın.');
        }
        return false;
      },
    },

    // 10. ZIP arşivini ayıklama
    {
      title: 'ZIP arşivini ayıklama',
      review: 'zip',
      html: `<p><b>İndirilenler</b> klasöründeki <b>${zipName}</b> sıkıştırılmış paketini <b>Tümünü ayıkla</b> ile klasöre çıkarın.</p>`,
      hint: `İndirilenler’de <b>${zipName}</b> dosyasına çift tıklayın (veya sağ tık → Tümünü ayıkla…) ve açılan pencerede <b>Ayıkla</b>’ya basın.`,
      setup: (c) => {
        ensureZip(c);
        explorerAt('downloads')(c);
      },
      on: (ev, c) => {
        if (ev.type === 'zip-extract' && lower(ev.name) === lower(zipName)) return true;
        const out = findFolder(c, 'downloads', zipBase);
        return !!(out && c.d.fs.find(out.id, 'dilekçe.txt'));
      },
    },

    // 11. Web sayfası dosyasını (.html) açma ve kaynağını görme
    {
      title: 'HTML dosyasını açma ve kaynak',
      review: 'resim-web-dosyalari',
      html: `<p><b>Belgeler</b> klasöründeki <b>${htmlFile}</b> web sayfası dosyasını tarayıcıda açın; ardından sayfanın <b>HTML kaynağını</b> görüntüleyin (${K('Ctrl', 'U')} veya <b>⋮ → Sayfa kaynağını görüntüle</b>).</p>`,
      hint: `Dosya Gezgini → Belgeler içinde <b>${htmlFile}</b> dosyasına çift tıklayın. Tarayıcıda sayfa açılınca ${K('Ctrl', 'U')} tuşlarına basın ya da sağ üstteki <b>⋮</b> menüsünden <b>Sayfa kaynağını görüntüle</b>’yi seçin.`,
      setup: (c) => {
        put(c, 'docs', htmlFile, 'file', htmlContent);
        explorerAt('docs')(c);
      },
      on: (ev, c) => {
        if (ev.type === 'web-nav' && ev.host === 'dosya' && !c.s.opened) {
          c.s.opened = true;
          c.note(`Sayfa tarayıcıda açıldı. Şimdi ${K('Ctrl', 'U')} ile (veya ⋮ → Sayfa kaynağını görüntüle) HTML kaynağını açın.`);
        }
        return ev.type === 'web-source' && lower(ev.name || '') === lower(htmlFile);
      },
    },

    // 12. USB belleğe yedekleme ve güvenle çıkarma
    {
      title: 'USB belleğe yedekleme ve çıkarma',
      review: 'dosyalar',
      html: `<p>USB belleği takın, <b>Belgeler</b>’deki <b>${backupFile}</b> dosyasını <b>USB Bellek (E:)</b> içine kopyalayın ve ardından USB belleği <b>güvenle çıkarın</b>.</p>
        <p><button type="button" class="btn primary usb-exam-btn">💾 USB belleği bilgisayara tak</button></p>`,
      hint: `Önce “USB belleği bilgisayara tak” düğmesine basın. Sonra Belgeler’deki <b>${backupFile}</b> dosyasını soldaki <b>USB Bellek (E:)</b> üzerine sürükleyin (veya kopyalayıp yapıştırın). En son USB’yi açıp <b>⏏ Çıkar</b>’a veya görev çubuğundaki 💾 simgesine tıklayın.`,
      setup: (c) => {
        put(c, 'docs', backupFile, 'file', backupContent);
        explorerAt('docs')(c);
        const btn = typeof document !== 'undefined' ? document.querySelector('.usb-exam-btn') : null;
        if (btn) btn.onclick = () => c.d.plugUsb();
      },
      on: (ev, c) => {
        if (c.d.fs.usb && c.d.fs.find(USB, backupFile)) {
          if (!c.s.copied) {
            c.s.copied = true;
            c.note('Dosya USB belleğe kopyalandı. Şimdi USB belleği <b>güvenle çıkarın</b> (⏏ Çıkar veya görev çubuğundaki 💾 simgesi).');
          }
        }
        if (ev.type === 'usb' && !ev.on) {
          if (c.s.copied) return true;
          c.warn(`USB belleği kopyalama yapmadan çıkardınız! Tekrar takıp <b>${backupFile}</b> dosyasını USB Bellek (E:) içine kopyalayın, sonra güvenle çıkarın.`);
        }
        return false;
      },
    },
  ];

  return {
    name: 'Dosyalar ve klasörleri yönetin',
    stage: 'desktop',
    steps,
    setup: (c) => {
      c.d.settings.exExtensions = false;
      c.d.applySettings();
      put(c, 'desktop', messyFile, 'file', messyContent);
      put(c, 'docs', backupFile, 'file', backupContent);
      multiPhotos.forEach((f, i) => put(c, 'downloads', f, 'file', PIC(...multiArt[i])));
      put(c, 'pictures', rotPhoto, 'file', PIC('🏔', '#b3e5fc', '#ffe082'));
      put(c, 'pictures', rawName, 'file', PIC('📷', '#f8bbd0', '#ce93d8'));
      put(c, 'docs', junkFile, 'file', 'Bu taslak artık gereksiz.');
      ensureRecoverInRecycle(c);
      ensureLost(c);
      ensureZip(c);
      put(c, 'docs', htmlFile, 'file', htmlContent);
    },
  };
}

// ---------------------------------------------------------------- 6. hafta: güncellenmiş Dosya Parkuru (14 görev)

const SAGLIK = /sa[gğ]l[iı]k/i;
const saglik = (c) => c.d.fs.children('docs').find((n) => n.type === 'folder' && SAGLIK.test(n.name));
const parentOf = (c, name) => findAny(c, name)?.parent;
const PARKUR_PHOTOS = ['gezi-1.jpg', 'gezi-2.jpg', 'gezi-3.jpg'];
const PARKUR_ART = [
  ['🏖', '#4fc3f7', '#ffe082'],
  ['🌻', '#aed581', '#fff59d'],
  ['🏔', '#b3e5fc', '#90a4ae'],
];
const PARKUR_HTML = 'bilgi.html';
const PARKUR_HTML_SRC = '<h1>Kurs Bilgisi</h1>\n<p>Dosyalarınızı klasörlerde düzenli saklayın.</p>';

export const dosyaParkurGuncel = {
  id: 'dosya-parkur',
  icon: '🏁',
  title: 'Dosya parkuru: dağınık klasörü toparlayın',
  minutes: 30,
  stage: 'desktop',
  parkur: true,
  progressVersion: 2,
  desktop: { settings: { exExtensions: false } },
  desc: 'Orta seviye: 14 görevle uzantılar, klasörler, çoklu seçim, fotoğraflar, ZIP, HTML ve USB yedekleme.',
  setup: (c) => {
    put(c, 'docs', 'tahlil sonucu.pdf');
    put(c, 'docs', 'reçete.jpg', 'file', PIC('💊', '#c8e6c9', '#fff9c4'));
    put(c, 'docs', 'doğalgaz faturası.pdf');
    put(c, 'docs', 'eski not.txt', 'file', 'Bu not artık gereksiz.');
    PARKUR_PHOTOS.forEach((f, i) => put(c, 'downloads', f, 'file', PIC(...PARKUR_ART[i])));
    put(c, 'docs', PARKUR_HTML, 'file', PARKUR_HTML_SRC);
  },
  steps: [
    {
      title: 'Belgeler karışmış',
      html: `<p>Belgeler, İndirilenler ve Resimler klasörlerinde dosyalar birbirine karışmış. <b>14 görevle</b> hepsini toparlayacağız.</p>
        <p>Nasıl yapılacağı yazmıyor; derste öğrendiklerinizi hatırlayın. Takılırsanız <b>💡 İpucu</b>.</p>`,
      setup: (c) => { desktopReady(c); c.d.closeAll(); explorerAt('docs')(c); },
    },
    {
      title: '1. Dosya adı uzantılarını açın',
      html: '<p>Dosya türlerini adlarının sonundan da görmek için Dosya Gezgini’nde <b>Dosya adı uzantıları</b> ayarını açın.</p>',
      hint: 'Üst çubukta <b>Görüntüle → Göster → Dosya adı uzantıları</b> seçeneğini işaretleyin (dar pencerede ⋯ → Görüntüle altında).',
      setup: (c) => {
        if (c.d.settings.exExtensions !== false) c.d.setSetting('exExtensions', false);
        explorerAt('docs')(c);
      },
      onSkip: (c) => { c.d.setSetting('exExtensions', true); },
      check: (c) => c.d.settings.exExtensions === true,
      on: (ev) => ev.type === 'setting' && ev.key === 'exExtensions' && ev.value === true,
    },
    {
      title: '2. Sağlık klasörü',
      html: '<p>Belgeler’in içinde <b>Sağlık</b> adında yeni bir klasör oluşturun.</p>',
      hint: `Üstteki <b>Yeni</b> düğmesine tıklayıp <b>Klasör</b>’ü seçin, adı seçiliyken <b>Sağlık</b> yazın, ${K('Enter')}.`,
      setup: explorerAt('docs'),
      check: (c) => !!saglik(c),
      on: (ev, c) => ev.type === 'rename' && !!saglik(c),
    },
    {
      title: '3. Sağlık kâğıtlarını taşıyın',
      html: '<p><b>tahlil sonucu.pdf</b> ve <b>reçete.jpg</b> dosyalarını <b>Sağlık</b> klasörüne taşıyın.</p>',
      hint: 'Dosyaları tutup Sağlık klasörünün üzerine sürükleyin (veya birlikte seçip taşıyın); klasör maviye boyanınca bırakın.',
      setup: (c) => {
        if (!saglik(c)) put(c, 'docs', 'Sağlık', 'folder');
        if (!findAny(c, 'tahlil sonucu.pdf')) put(c, 'docs', 'tahlil sonucu.pdf');
        if (!findAny(c, 'reçete.jpg')) put(c, 'docs', 'reçete.jpg', 'file', PIC('💊', '#c8e6c9', '#fff9c4'));
        explorerAt('docs')(c);
      },
      check: (c) => ['tahlil sonucu.pdf', 'reçete.jpg'].every((n) => parentOf(c, n) === saglik(c)?.id),
      on: (ev, c) => {
        if (ev.type !== 'fs') return false;
        const n = ['tahlil sonucu.pdf', 'reçete.jpg'].filter((f) => parentOf(c, f) === saglik(c)?.id).length;
        if (n === 1) c.note('Biri tamam. Şimdi öbürünü de taşıyın.');
        return n === 2;
      },
    },
    {
      title: '4. Faturayı yerine koyun',
      html: '<p><b>doğalgaz faturası.pdf</b> dosyasını <b>Faturalar</b> klasörüne taşıyın.</p>',
      hint: 'Belgeler’e dönün (soldan ya da ← Geri), dosyayı Faturalar klasörünün üzerine sürükleyin.',
      setup: (c) => {
        if (!findAny(c, 'doğalgaz faturası.pdf')) put(c, 'docs', 'doğalgaz faturası.pdf');
        explorerAt()(c);
      },
      check: (c) => parentOf(c, 'doğalgaz faturası.pdf') === c.d.fs.find('docs', 'Faturalar')?.id,
      on: (ev, c) => ev.type === 'fs' && parentOf(c, 'doğalgaz faturası.pdf') === c.d.fs.find('docs', 'Faturalar')?.id,
    },
    {
      title: '5. Eski notu silin',
      html: '<p><b>eski not.txt</b> dosyasını silin.</p>',
      hint: `Dosyaya bir kez tıklayın ve ${K('Delete')} tuşuna basın (ya da üstteki Sil simgesi: çöp kutusu).`,
      setup: (c) => {
        if (!findAny(c, 'eski not.txt')) put(c, 'docs', 'eski not.txt', 'file', 'Bu not artık gereksiz.');
        explorerAt()(c);
      },
      check: (c) => parentOf(c, 'eski not.txt') === RECYCLE,
      on: (ev, c) => ev.type === 'fs' && parentOf(c, 'eski not.txt') === RECYCLE,
    },
    {
      title: '6. Yanlışlıkla silinen',
      html: '<p>Eyvah! Biri <b>telefon numaraları.txt</b> dosyasını yanlışlıkla silmiş. Onu <b>eski yerine</b> geri getirin.</p>',
      hint: 'Soldan 🗑 Geri Dönüşüm Kutusu’na gidin, dosyayı seçip üstteki <b>Seçili öğeleri geri yükle</b>’ye tıklayın.',
      setup: (c) => {
        const n = findAny(c, 'telefon numaraları.txt') || put(c, 'docs', 'telefon numaraları.txt', 'file', 'Ahmet amca: 0555 000 11 22');
        if (n.parent !== RECYCLE) c.d.fs.remove(n.id);
        explorerAt()(c);
      },
      on: (ev) => ev.type === 'restore' && /telefon/.test(ev.name),
      done: 'Dosya Belgeler’e döndü.',
    },
    {
      title: '7. Klasörün adını değiştirin',
      html: '<p><b>Sağlık</b> klasörünün adını <b>Sağlık Belgeleri</b> olarak değiştirin.</p>',
      hint: `Belgeler’e gidin, Sağlık klasörüne bir kez tıklayın, ${K('F2')}’ye basın, yeni adı yazıp ${K('Enter')}.`,
      setup: (c) => {
        if (!saglik(c)) put(c, 'docs', 'Sağlık', 'folder');
        explorerAt('docs')(c);
      },
      check: (c) => /belge/i.test(saglik(c)?.name || ''),
      on: (ev, c) => ev.type === 'rename' && /belge/i.test(saglik(c)?.name || ''),
    },
    {
      title: '8. Masaüstüne kopyalayın',
      html: '<p><b>Faturalar</b> klasöründeki <b>elektrik faturası.pdf</b> dosyasını Masaüstü’ne <b>kopyalayın</b>. Aslı Faturalar’da kalsın.</p>',
      hint: `Faturalar’ı açın, dosyayı seçip ${K('Ctrl', 'C')} (ya da Kopyala simgesi). Soldan Masaüstü’ne gidip ${K('Ctrl', 'V')} (ya da Yapıştır simgesi).`,
      setup: (c) => {
        const fat = put(c, 'docs', 'Faturalar', 'folder');
        put(c, fat.id, 'elektrik faturası.pdf');
        explorerAt()(c);
      },
      on: (ev, c) => {
        if (ev.type !== 'fs') return false;
        const fat = c.d.fs.find('docs', 'Faturalar');
        const desk = c.d.fs.find('desktop', 'elektrik faturası.pdf');
        if (desk && !c.d.fs.find(fat?.id, 'elektrik faturası.pdf')) {
          c.warn('Dosya taşındı, kopyalanmadı: Faturalar’da kalmadı. Masaüstündekini geri Faturalar’a sürükleyip Kopyala ile yeniden deneyin.');
        }
        return !!desk && !!c.d.fs.find(fat?.id, 'elektrik faturası.pdf');
      },
    },
    {
      title: '9. Çoklu seçimle fotoğrafları taşıyın',
      html: `<p><b>İndirilenler</b> klasöründeki üç fotoğrafı (<b>${PARKUR_PHOTOS.join(', ')}</b>) birlikte seçip <b>Resimler</b> klasörüne <b>taşıyın</b>. İndirilenler’de kalmasın.</p>`,
      hint: `İndirilenler’de ilkine tıklayın, ${K('Shift')} ile üçüncüsüne tıklayın (veya ${K('Ctrl')} + tık). ${K('Ctrl', 'X')} → Resimler → ${K('Ctrl', 'V')} (veya birlikte sürükleyin).`,
      setup: (c) => {
        PARKUR_PHOTOS.forEach((f, i) => {
          if (!c.d.fs.find('downloads', f) && !c.d.fs.find('pictures', f)) {
            put(c, 'downloads', f, 'file', PIC(...PARKUR_ART[i]));
          }
        });
        explorerAt('downloads')(c);
      },
      check: (c) => PARKUR_PHOTOS.every((f) => c.d.fs.find('pictures', f) && !c.d.fs.find('downloads', f)),
      on: (ev, c) => {
        const inPic = PARKUR_PHOTOS.filter((f) => c.d.fs.find('pictures', f));
        const inDl = PARKUR_PHOTOS.filter((f) => c.d.fs.find('downloads', f));
        if (inPic.length === PARKUR_PHOTOS.length && inDl.length === 0) return true;
        if ((ev.type === 'file-paste' || ev.type === 'drop') && inPic.length > 0) {
          const both = PARKUR_PHOTOS.filter((f) => c.d.fs.find('pictures', f) && c.d.fs.find('downloads', f));
          if (both.length) c.warn('Fotoğraflar taşınmadı, kopyalandı: İndirilenler’de kopyaları kalmış. İndirilenler’dekileri silin veya Kes-Yapıştır kullanın.');
          else c.note(`Taşınan fotoğraf: <b>${inPic.length} / ${PARKUR_PHOTOS.length}</b>.`);
        }
        return false;
      },
    },
    {
      title: '10. Fotoğrafı açıp döndürün',
      html: `<p><b>Resimler</b> klasöründeki <b>tatil.jpg</b> fotoğrafını <b>Fotoğraflar</b> uygulamasında açın ve <b>Döndür</b> düğmesiyle (veya ${K('Ctrl', 'R')}) döndürün.</p>`,
      hint: 'Resimler’de <b>tatil.jpg</b> dosyasına çift tıklayın; açılan Fotoğraflar penceresinin üstündeki Döndür simgesine tıklayın.',
      setup: (c) => {
        put(c, 'pictures', 'tatil.jpg', 'file', PIC('🏖', '#4fc3f7', '#ffe082'));
        explorerAt('pictures')(c);
      },
      on: (ev, c) => {
        if (ev.type !== 'photo-rotate') return false;
        if (lower(activePhotoTitle(c)).startsWith('tatil.jpg')) return true;
        c.warn('Başka bir fotoğrafı döndürdünüz. Resimler’deki <b>tatil.jpg</b> fotoğrafını açıp döndürün.');
        return false;
      },
    },
    {
      title: '11. ZIP arşivini ayıklayın',
      html: '<p><b>İndirilenler</b> klasöründeki <b>tatil fotoğrafları.zip</b> sıkıştırılmış dosyasını <b>Tümünü ayıkla</b> ile klasöre çıkarın.</p>',
      hint: 'İndirilenler’de <b>tatil fotoğrafları.zip</b> dosyasına çift tıklayın (veya sağ tık → Tümünü ayıkla…) ve <b>Ayıkla</b>’ya basın.',
      setup: (c) => { explorerAt('downloads')(c); },
      check: (c) => !!findFolder(c, 'downloads', 'tatil fotoğrafları'),
      on: (ev) => ev.type === 'zip-extract' && /tatil/i.test(ev.name || ''),
    },
    {
      title: '12. Web sayfası dosyasını (.html) inceleyin',
      html: `<p><b>Belgeler</b> klasöründeki <b>${PARKUR_HTML}</b> dosyasını tarayıcıda açın ve ${K('Ctrl', 'U')} (veya <b>⋮ → Sayfa kaynağını görüntüle</b>) ile <b>HTML kaynağını</b> görüntüleyin.</p>`,
      hint: `Belgeler’de <b>${PARKUR_HTML}</b> dosyasına çift tıklayın. Tarayıcıda sayfa açılınca ${K('Ctrl', 'U')} tuşlarına basın.`,
      setup: (c) => {
        put(c, 'docs', PARKUR_HTML, 'file', PARKUR_HTML_SRC);
        explorerAt('docs')(c);
      },
      on: (ev, c) => {
        if (ev.type === 'web-nav' && ev.host === 'dosya' && !c.s.opened) {
          c.s.opened = true;
          c.note(`Sayfa açıldı. Şimdi ${K('Ctrl', 'U')} ile (veya ⋮ → Sayfa kaynağını görüntüle) HTML kaynağını açın.`);
        }
        return ev.type === 'web-source' && lower(ev.name || '') === lower(PARKUR_HTML);
      },
    },
    {
      title: '13. Arayın',
      html: '<p>Tahlil sonucunun nerede olduğunu unuttunuz diyelim. Belgeler’de <b>arayarak</b> bulun.</p>',
      hint: 'Soldan Belgeler’e gidin, sağ üstteki <b>Ara</b> kutusuna <b>tahlil</b> yazın.',
      setup: (c) => {
        if (!findAny(c, 'tahlil sonucu.pdf')) put(c, 'docs', 'tahlil sonucu.pdf');
        explorerAt('docs')(c);
      },
      on: (ev, c) => {
        if (ev.type === 'ex-search' && /tahlil/i.test(ev.text) && !ev.results.length) {
          c.note('Burada bulunamadı. Önce soldan <b>Belgeler</b>’e gidip yeniden arayın.');
        }
        return ev.type === 'ex-search' && /tahlil/i.test(ev.text) && ev.results.length > 0;
      },
    },
    {
      title: '14. USB’ye yedekleyin ve güvenle çıkarın',
      html: `<p>USB belleği takın, <b>Sağlık Belgeleri</b> klasörünün tamamını USB belleğe kopyalayın ve ardından USB belleği <b>güvenle çıkarın</b>.</p>
        <button type="button" class="btn primary usb-btn">💾 USB belleği bilgisayara tak</button>`,
      hint: 'Belgeler’de Sağlık Belgeleri klasörünü tutup soldaki 💾 USB Bellek (E:) üzerine sürükleyin. Kopyalanınca USB’yi açıp ⏏ Çıkar’a veya görev çubuğundaki 💾 simgesine tıklayın.',
      setup: (c) => {
        if (!saglik(c)) put(c, 'docs', 'Sağlık Belgeleri', 'folder');
        explorerAt('docs')(c);
        const btn = typeof document !== 'undefined' ? document.querySelector('.usb-btn') : null;
        if (btn) btn.onclick = () => c.d.plugUsb();
      },
      on: (ev, c) => {
        if (c.d.fs.usb && c.d.fs.children(USB).some((n) => n.type === 'folder' && SAGLIK.test(n.name))) {
          if (!c.s.copied) {
            c.s.copied = true;
            c.note('Klasör USB belleğe kopyalandı. Şimdi USB belleği <b>güvenle çıkarın</b> (⏏ Çıkar veya görev çubuğundaki 💾 simgesi).');
          }
        }
        if (ev.type === 'usb' && !ev.on) {
          if (c.s.copied) return true;
          c.warn('USB belleği kopyalama yapmadan çıkardınız! Tekrar takıp <b>Sağlık Belgeleri</b> klasörünü USB’ye kopyalayın, sonra güvenle çıkarın.');
        }
        return false;
      },
      done: 'Klasör yedeklendi ve USB bellek güvenle çıkarıldı.',
    },
    { final: true, title: 'Klasör tertemiz! 🏁', html: '<p>Bütün 14 görevi tamamladınız.</p>' },
  ],
};
