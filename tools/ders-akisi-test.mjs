// Derlenmiş uygulama, çevrimdışı sınıf verileri ve jsdom ile çalışır.
// Çalıştırma: node tools/okul-test.mjs . --dersler
import assert from 'node:assert/strict';
export async function runLessons({ page, wait, errors }) {
  let failures = 0;
  const pc = page('index'),
    { q, qa, w } = pc;
  w.HTMLElement.prototype.scrollTo = () => {};
  Object.defineProperty(w.HTMLElement.prototype, 'innerText', {
    get() {
      return this.textContent;
    },
    set(v) {
      this.textContent = v;
    },
  });
  w.HTMLCanvasElement.prototype.getContext = () => ({ measureText: (t) => ({ width: t.length * 7 }) });
  w.document.execCommand = () => true;
  w.document.queryCommandValue = () => '';
  w.document.queryCommandState = () => false;
  w.HTMLElement.prototype.scrollBy = () => {};
  await wait();
  q('.school .guest')?.click();
  await wait();
  const D = w.DERS,
    click = (s) => {
      assert(q(s), s);
      q(s).click();
    },
    next = async () => {
      assert(D.done, D.lesson.steps[D.idx].title);
      click('#next');
      await wait(100);
    },
    go = async (id) => {
      w.location.hash = '#ders/' + id;
      await wait(200);
      assert.equal(D.lesson?.id, id);
      console.log(id, D.idx, D.lesson.steps.length);
    };
  const test = async (name, f) => {
    try {
      await f();
      console.log('PASS', name);
    } catch (e) {
      failures++;
      console.log('FAIL', name, e.message.slice(0, 160), e.stack.split('\n')[1]);
    }
  };
  const key = (el, key, ctrlKey = false) =>
    el.dispatchEvent(
      new w.KeyboardEvent('keydown', {
        key,
        ctrlKey,
        code: key.length === 1 ? 'Key' + key.toUpperCase() : key,
        bubbles: true,
        cancelable: true,
      }),
    );
  if (process.argv.includes('--hafta9-13')) {
    for (const no of [9,10,11,12,13]) {
      await test('Hafta ' + no, async () => {
        await go('uygulama-' + no);
        for (let i=1; i<D.lesson.steps.length-1; i++) {
          D.showStep(i);
          await wait(20);
          assert.equal(D.idx,i);
          assert(!D.done,D.lesson.steps[i].title);
          if(no===12 && D.lesson.steps[i].title==='Kontenjan tablosu'){
            click('.pp-th[data-i="1"]');
            click('[data-table="2x3"]');
            const cells=qa('.pp-slide .pp-tc');
            const values=[...D.lesson.steps[i].html.matchAll(/<b>(.*?)<\/b>/g)].map(m=>m[1]);
            assert.equal(cells.length,6);
            values.forEach((value,k)=>{
              cells[k].textContent=value;
              cells[k].dispatchEvent(new w.Event('input',{bubbles:true}));
              assert.equal(D.done,k===5);
            });
          }
          if(no===12 && D.lesson.steps[i].title==='Başvuruları karşılaştırın'){
            click('.pp-th[data-i="1"]');
            click('[data-chart="bar"]');
            const total=D.lesson.steps[i].html.match(/Sabah <b>(\d+)/)[1];
            const inputs=qa('.pp-cdata tbody input');
            ['Sabah',total,'Öğle','10','Akşam','8','',''].forEach((value,k)=>{
              inputs[k].value=value;
              inputs[k].dispatchEvent(new w.Event('input',{bubbles:true}));
            });
            assert(D.done,'Sütun grafiği');
          }
          if(no===12 && D.lesson.steps[i].review==='smartart'){
            click('.pp-th[data-i="1"]');
            click('[data-art="surec"]');
            assert(D.done,'SmartArt');
          }
        }
        await go(['eposta','dilekce','tablo','sunu','gunluk'][no-9]+'-parkur');
        await next();
        assert.equal(D.idx,1);
        await go('test'+no);
        for(let i=1;i<D.lesson.steps.length-1;i++){
          D.showStep(i);
          assert(q('#scene button'), D.lesson.steps[i].title);
        }
      });
    }
    pc.close();
    assert.equal(errors.length,0);
    assert.equal(failures,0);
    return;
  }
  await test('browser', async () => {
    await go('tarayicilar');
    const act = (a) => click('[data-web="' + a + '"]'),
      addr = (v) => {
        q('.tb-address input').value = v;
        q('.tb-address').requestSubmit();
      };
    click('[data-brand=chrome]');
    addr('kutuphane.example');
    click('[data-page="kutuphane.example/saatler"]');
    await next();
    addr('Kent Müzesi');
    click('[data-page="muze.example"]');
    await next();
    act('new');
    addr('kutuphane.example');
    click('[data-page="kutuphane.example/saatler"]');
    act('tab');
    assert(!D.done);
    qa('[data-web=close]')[1].click();
    await next();
    click('[data-page="kutuphane.example/saatler"]');
    act('back');
    act('forward');
    act('reload');
    assert(!D.done);
    key(q('.tb-address input'), 'F5');
    await next();
    act('menu');
    act('history');
    qa('[data-web=history-item]')
      .find((e) => e.textContent.includes('Müzesi'))
      .click();
    assert(D.done);
  });
  await test('internet', async () => {
    await go('internet-kesildi');
    await next();
    q('.tb-start').dispatchEvent(new w.MouseEvent('contextmenu', { bubbles: true }));
    assert(!D.done);
    click('.tb-net');
    assert(D.done);
    click('.tb-net');
    click('.br-more');
    click('.br-mzf');
    assert(q('.win.br-full'));
    click('.br-leave-full');
    assert(!q('.win.br-full'));
    await next();
    for (const b of qa('.mo-led')) b.click();
    assert(D.done);
    await next();
    click('.rs-opts [data-i="1"]');
    await next();
    click('.mo-pwr');
    await next();
    await wait(10100);
    click('.mo-pwr');
    await wait(6250);
    await next();
    click('.br-reload');
    await next();
    const loc = q('.br-url');
    loc.value = 'www.hiztesti.com.tr';
    key(loc, 'Enter');
    await wait();
    click('.ht-go');
    await wait(4300);
    await next();
    click('.hs-sw input');
    await next();
    click('.tb-net');
    click('.qk-all');
    click('[data-page=network]');
    qa('[data-act=pick]').at(-1).click();
    q('.ayr-pw').value = q('.hs-info b:last-child').textContent;
    click('[data-act=connect]');
    await wait();
    await next();
    click('.ht-go');
    await wait(4300);
    assert(D.done);
  });
  await test('laptop', async () => {
    await go('dizustu');
    D.showStep(D.lesson.steps.length - 1);
    assert(q('.lp-studio'));
    await go('eposta');
    assert(!q('.lp-studio,.lp-unit'));
    assert.equal(D.idx, 0);
    await go('dizustu');
    await go('hiz');
    assert(!q('.lp-studio,.lp-unit'));
  });
  for (const no of [4, 10, 11, 12])
    await test('exam' + no, async () => {
      await go('uygulama-' + no);
      await next();
      assert.equal(D.idx, 1);
      assert(q('#stepBody').textContent.trim());
      if (no === 10 || no === 11) {
        const name = q('#stepBody b').textContent;
        const file = D.desk.fs.find('docs', name);
        assert(file, name);
        D.desk.openNode(file);
        await next();
        assert.equal(D.idx, 2);
      }
      if (no === 12) {
        D.desk.open('slides');
        const fields = qa('#stepBody b');
        for (const [i, k] of ['title', 'sub'].entries()) {
          const box = q('.pp-slide [data-k=' + k + ']');
          box.textContent = fields[i].textContent;
          box.dispatchEvent(new w.Event('input', { bubbles: true }));
        }
        await next();
        assert.equal(D.idx, 2);
      }
      if (no === 4) {
        const connections = [
          ['HDMI kablosu', 'HDMI'],
          ['Kulaklık (3,5 mm)', 'Ses çıkışı'],
          ['USB-A fare', 'USB-A'],
          ['Ağ kablosu', 'Ethernet'],
          ['Bellek modülü', 'RAM yuvası'],
          ['İşlemci', 'İşlemci soketi'],
          ['Sabit disk (SSD)', 'SATA'],
          ['Harici yazıcı', 'USB-A'],
          ['Windows 11', 'Sistem yazılımı'],
          ['Kelime İşlemci (Word)', 'Uygulama yazılımı'],
        ];
        assert.equal(D.lesson.steps.length, connections.length + 2);
        for (const [device, port] of connections) {
          assert.equal(q('#scene .hw3d-pill b')?.textContent, device);
          const options = qa('#scene .hw3d-opt');
          assert.equal(options.length, 3, device);
          const correct = options.find((option) => option.dataset.opt === port);
          assert(correct, `${device} → ${port}`);
          click('#scene button[type=submit]');
          assert(!D.done, `${device}: seçim yapmadan tamamlandı`);
          assert(q('#scene .at-hata').textContent.trim());
          const wrong = options.find((option) => option !== correct);
          wrong.click();
          click('#scene button[type=submit]');
          assert(!D.done, `${device}: yanlış bağlantı kabul edildi`);
          assert(q('#scene .at-hata').textContent.trim());
          correct.click();
          assert.equal(correct.getAttribute('aria-pressed'), 'true');
          assert.equal(wrong.getAttribute('aria-pressed'), 'false');
          click('#scene button[type=submit]');
          await next();
        }
        assert(D.lesson.steps[D.idx].final);
        assert.equal(q('.exam-score strong')?.textContent, '100 / 100');
        assert.equal(qa('.exam-score ~ table.rep tr').length, connections.length);
      }
    });
  await test('mail', async () => {
    await go('posta-kurallari');
    await next();
    const form = q('.atolye form');
    for (const [i, v] of ['Gönderen', 'ders@ornek.test', 'Kurs etiketi ekle'].entries())
      form.querySelectorAll('input,select')[i].value = v;
    form.requestSubmit();
    assert(!D.done);
    form.requestSubmit();
    const sel = form.querySelector('.at-extra select');
    sel.value = 'bilgi@ornek.test';
    form.requestSubmit();
    assert(!D.done);
    sel.value = 'ders@ornek.test';
    form.requestSubmit();
    assert(D.done);
  });
  await test('slides', async () => {
    await go('sunu-prova');
    await next();
    click('button[data-tab=view]');
    click('[data-view=notes]');
    await next();
    click('.pp-np-next');
    click('.pp-np-next');
    q('.pp-npt').value = 'Örnek sunum notu';
    q('.pp-npt').dispatchEvent(new w.Event('input', { bubbles: true }));
    await next();
    click('[data-view=reading]');
    await next();
    for (let i = 0; i < 4; i++) key(q('.pp-read'), 'ArrowRight');
    key(q('.pp-read'), 'Escape');
    await next();
    click('.pp-th[data-i="1"]');
    q('.pp-slide').dispatchEvent(
      new w.KeyboardEvent('keydown', { key: 'F5', shiftKey: true, bubbles: true, cancelable: true }),
    );
    await next();
    key(q('.pp-show'), 'p', true);
    for (const t of ['pointerdown', 'pointermove', 'pointerup'])
      q('.pp-show').dispatchEvent(new w.MouseEvent(t, { bubbles: true }));
    await next();
    key(w.document, 'e');
    assert(D.done);
    assert(!q('.pp-ink-live polyline'));
    await next();
    click('[data-pointer=hl]');
    for (const t of ['pointerdown', 'pointermove', 'pointerup'])
      q('.pp-show').dispatchEvent(new w.MouseEvent(t, { bubbles: true }));
    await next();
    key(q('.pp-show'), 'Escape');
    click('[data-v=keep]');
    await wait();
    await next();
    click('button[data-tab=show]');
    click('.pp-rehearse');
    await next();
    for (let i = 0; i < 5; i++) click('.pp-rh-next');
    if (!q('[data-v=yes]')) key(q('.pp-show'), 'Escape');
    click('[data-v=yes]');
    await wait();
    await next();
    click('button[data-tab=view]');
    click('[data-view=sorter]');
    await next();
    key(q('.pp-sorter'), 'p', true);
    click('[data-v="3"]');
    await wait();
    click('.dlg-ok');
    await wait();
    assert(D.done);
  });
  await test('caps', async () => {
    await go('eposta');
    const caps = () => {
      const e = new w.KeyboardEvent('keydown', { key: 'A', bubbles: true });
      e.getModifierState = () => true;
      w.dispatchEvent(e);
    };
    caps();
    assert(!q('#capsAlert').hidden);
    click('[data-kbclose=caps]');
    caps();
    assert(q('#capsAlert').hidden);
  });
  await test('typing', async () => {
    await go('hiz');
    click('[data-level=orta]');
    await next();
    const inp = q('.hiz-giris input');
    inp.value = q('.hiz-liste .cur').textContent.toLocaleUpperCase('tr') + '!? ';
    inp.dispatchEvent(new w.Event('input', { bubbles: true }));
    assert.equal(q('[data-ok]').textContent, '1');
  });
  await test('word', async () => {
    await go('dilekce');
    await next();
    D.desk.open('word');
    await next();
    const sheet = q('.wd-page');
    const update = (html) => {
      sheet.innerHTML = html;
      sheet.dispatchEvent(new w.Event('input', { bubbles: true }));
    };
    update('<p>ÇİÇEK MAHALLESİ MUHTARLIĞINA</p><p><br></p>');
    await next();
    assert(!D.done);
    update('<p><b style="font-weight:700">ÇİÇEK MAHALLESİ MUHTARLIĞINA</b> </p><p><br></p>');
    await wait();
    assert(D.done);
  });
  await test('save', async () => {
    await go('dosya-program-sorun');
    D.showStep(4);
    await wait();
    const sheet = q('.wd-page');
    sheet.innerHTML = sheet.innerHTML.replace('___', 'Cuma');
    sheet.dispatchEvent(new w.Event('input', { bubbles: true }));
    click('.wd-file');
    click('.wd-menu [data-file=saveas]');
    await wait();
    q('.dlg-name').value = 'Tutanak-notlar';
    click('.dlg-ok');
    await wait();
    assert(D.done);
    assert(D.desk.fs.find('docs', 'Tutanak-notlar.docx'));
    assert(D.desk.fs.find('docs', 'Tutanak.docx').content.html.includes('___'));
  });
  await test('poster', async () => {
    await go('canva-afis');
    await next();
    click('[data-id=etkinlik]');
    assert(D.done);
    D.showStep(5);
    click('.cv-share-btn');
    const inp = q('.cv-sp-inp');
    inp.value = 'Kitap-Takasi-Afis';
    inp.dispatchEvent(new w.Event('input', { bubbles: true }));
    click('[data-act=export-type][data-id=pdf]');
    click('.cv-dl-btn');
    await wait();
    assert(D.done);
    await next();
    const f = D.desk.fs.find('downloads', 'Kitap-Takasi-Afis.pdf');
    assert(f);
    D.desk.open('pdf', { node: f.id });
    assert(D.done);
  });
  await test('cookies', async () => {
    await go('cerezler');
    D.desk.cookies = [{ site: 'lezzetli-tarifler.com.tr', name: 'tercihler', party: 'first' }];
    await next();
    const url = q('.br-url');
    url.value = 'www.lezzetli-tarifler.com.tr';
    key(url, 'Enter');
    await wait();
    const b = qa('.br-page button').find((b) => b.textContent.includes('gerekli'));
    assert(b);
    b.click();
    assert(D.done);
  });
  await test('enabiz', async () => {
    await go('e-nabiz');
    await next();
    const url = q('.br-url');
    url.value = 'enabiz.gov.tr';
    key(url, 'Enter');
    await next();
    click('[data-act=edevlet]');
    await next();
    const fake = qa('.kurs-kart b');
    qa('form.ed-login input')
      .slice(0, 2)
      .forEach((e, i) => (e.value = fake[i].textContent));
    q('form.ed-login').requestSubmit();
    await wait();
    click('[data-act=consent]');
    await next();
    click('.nb-qcard');
    await next();
    click('.rs-opts [data-i="1"]');
    await next();
    click('.nb-side [data-href$="/tahlil"]');
    click('[data-href$="/tahlil/seker"]');
    await next();
    click('.rs-opts [data-i="1"]');
    await next();
    click('.nb-dlbtn');
    await next();
    const f = D.desk.fs.children('downloads').find((x) => x.name.includes('tahlil'));
    assert(f);
    const win = D.desk.open('pdf', { node: f.id });
    await next();
    D.desk.destroy(win);
    click('.nb-side [data-href$="/hekim"]');
    assert(D.done);
  });
  await test('sites', async () => {
    await go('alisveris');
    D.desk.ensure('browser');
    const visit = (v) => {
      q('.br-url').value = v;
      key(q('.br-url'), 'Enter');
    };
    visit('www.firsat-pazari.com.tr');
    click('.fp-card [data-act=add]');
    click('.fp-cart');
    click('.fp-qty [data-act=inc]');
    assert.equal(q('.fp-qty span').textContent, '2');
    click('[data-act=dec]');
    assert(q('[data-act=dec]').disabled);
    click('.fp-continue');
    assert(q('.fp-card'));
    visit('www.hava-durumu.com.tr');
    qa('.wx-day')[2].click();
    click('.hd-cities a:nth-child(2)');
    assert.equal(q('.wx-hero-main h1').textContent, 'Ankara');
    assert(qa('.wx-day')[2].hasAttribute('aria-current'));
    click('.wx-today');
    visit('www.gunun-haberleri.com.tr');
    click('[data-v="Spor"]');
    click('.gh-hero');
    click('.gh-back-list');
    assert(q('[data-v="Spor"].on'));
    visit('www.ornek-belediyesi.bel.tr');
    click('.ob-grid a:nth-child(3)');
    click('.ob-dlbtn');
    assert(D.desk.fs.find('downloads', 'su abonelik başvuru formu.pdf'));
    click('.ob-brand');
    click('.ob-grid a:nth-child(2)');
    assert(q('.ob-ann-body'));
  });
  await test('meb', async () => {
    await go('sunu-sinav');
    await next();
    D.desk.open('slides');
    await next();
    for (let i = 0; i < 4; i++) key(q('.pp-slide'), 'm', true);
    D.showStep(13);
    key(q('.pp-slide'), 'F5');
    key(q('.pp-show'), 'End');
    key(q('.pp-show'), 'Escape');
    assert(!D.done);
    key(q('.pp-slide'), 'F5');
    for (let i = 0; i < 5; i++) key(q('.pp-show'), 'ArrowRight');
    assert(D.done);
    key(q('.pp-show'), 'Escape');
  });
  await test('fx', async () => {
    await go('sunu-prova');
    const t = q('.pp-slide [data-k=title]');
    t.dispatchEvent(new w.MouseEvent('pointerdown', { bubbles: true }));
    t.focus();
    t.click();
    click('button[data-tab=anim]');
    for (const [id, kind] of [
      ['pulse', 'Vurgu'],
      ['spin', 'Vurgu'],
      ['grow', 'Vurgu'],
      ['vanish', 'Çıkış'],
      ['flyout', 'Çıkış'],
    ]) {
      click('[data-fx="' + id + '"]');
      assert(q('.pp-anote').textContent.includes(kind), q('.pp-anote').textContent);
    }
  });
  await test('text', async () => {
    await go('dilekce');
    D.showStep(6);
    if (!D.desk.find('word')) D.desk.open('word');
    const sheet = q('.wd-page');
    const update = (html) => {
      sheet.innerHTML = html;
      sheet.dispatchEvent(new w.Event('input', { bubbles: true }));
    };
    const lines = qa('#stepBody .target').map((el) => el.textContent);
    assert.equal(lines.length, 2);
    update('<p>ÇİÇEK MAHALLESİ MUHTARLIĞINA</p><p>' + lines[0] + '</p>');
    assert(!D.done);
    update('<p>ÇİÇEK MAHALLESİ MUHTARLIĞINA</p><p><br></p><p>' + lines[0] + '</p><p>' + lines[1] + '</p>');
    assert(D.done);
  });
  await test('print', async () => {
    await go('sayfa-duzeni');
    await next();
    key(q('.wd-page'), 'p', true);
    await wait();
    assert(D.desk.dialogs.busy);
    assert(q('.wd-prnav'));
    key(w.document.activeElement, 'Escape');
    await wait();
    assert(D.done);
  });
  console.log('errors', errors.length);
  pc.close();
  assert.equal(errors.length, 0);
  assert.equal(failures, 0);
}
