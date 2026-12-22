// Her görev tek başına açılabilir. Hesap, ağ bağlantısı ve kurulum gerekmez.
const title = 'Kurs buluşması';
const message = 'Cumartesi saat 14.00’te kütüphanede buluşuyoruz.';
const options = [
  ['W','Web için Word','Microsoft hesabı · office.com','OneDrive','blue'],
  ['G','Google Dokümanlar','Google hesabı · docs.google.com','Google Drive','teal'],
  ['L','LibreOffice','Bilgisayara kurulur · libreoffice.org','Bilgisayarınız','amber']
];

function panel(el, heading, body) {
  el.className = 'ev-ofis';
  el.innerHTML = `<div class="ev-shell"><header><small>EVDE OFİS · BENZETİM</small><strong>${heading}</strong></header>
    <div class="ev-body">${body}<div role="status"></div></div></div>`;
  el.scrollTop = 0;
}

function exercise(title, instructions, hint, done, render) {
  return {
    title, html:'<p>'+instructions+'</p>', hint, done,
    on: e => e.type === 'ev-ofis-ok',
    scene(el,c) {
      let finished = false;
      render(el,(error,success)=>{
        if (finished) return;
        const status = el.querySelector('[role=status]');
        status.textContent = error || '✓ '+success;
        if (error) return c.warn(error);
        finished = true;
        status.className = 'ev-success';
        for(const control of el.querySelectorAll('button,input,select,textarea')) control.disabled = true;
        c.emit('ev-ofis-ok');
      });
    }
  };
}

function choices(heading, items, success) {
  return (el,check)=>{
    panel(el, heading, items.map(([mark,name,detail,location,color])=>
      `<button type="button" class="ev-option ev-${color}"><span>${mark}</span><b>${name}</b>
      <small>${detail}</small><small>${location}</small></button>`).join(''));
    el.querySelectorAll('button').forEach((btn,i)=>{
      btn.onclick = ()=>{
        el.querySelectorAll('button').forEach(b=>b.classList.remove('ev-picked'));
        if (!items[i][5]) btn.classList.add('ev-picked');
        check(items[i][5],success);
      };
    });
  };
}

const sample = `<article><b>${title}</b><p>${message}</p></article>`;
export const officeYoksa = {
  id:'office-yoksa', icon:'🆓', title:'Evde Office yoksa: ücretsiz seçenekler',
  minutes:15, stage:'scene', progressVersion:2,
  desc:'Kurs buluşması için duyuru yazın, paylaşılacak dosyayı seçin ve giderleri hesaplayın.',
  summary:[
    ['Web için Word','Microsoft hesabınızla tarayıcıda çalışın. Belgelerinizi OneDrive’da bulun.'],
    ['Google Dokümanlar','Google Drive’daki belgenizi Dosya → İndir menüsünden Word belgesi veya PDF olarak alın.'],
    ['LibreOffice','Writer ile yazı, Calc ile tablo, Impress ile sunu hazırlayın. Kurulumdan sonra çevrimdışı çalışabilirsiniz.'],
    ['Dosya biçimleri','Word .docx, Excel .xlsx, PowerPoint .pptx kullanır. Writer .odt, Calc .ods biçiminde de kaydeder. Göndermeden önce görünümü kontrol edin.'],
    ['Güvenli kurulum','LibreOffice için libreoffice.org adresini kullanın. Kaynağı belirsiz etkinleştiricileri çalıştırmayın.']
  ],
  steps:[
    exercise('Evden hangi yolu seçersiniz?',
      'Kurs arkadaşlarınız için bir buluşma düzenliyorsunuz. Evde Office kurulu değil. Bu bir benzetimdir. İnternetiniz ve <b>Microsoft hesabınız</b> var. Duyuruyu kurulum yapmadan <b>OneDrive</b>’a kaydedecek seçeneği seçin.',
      'Kartların son satırında dosyanın nerede saklandığı yazıyor.',
      'Tarayıcıdaki Word ile başlayabilirsiniz. Bu derste her şey örnek, hesap açmanız gerekmiyor.',
      choices('Duyuruyu nerede hazırlayalım?',[
        options[0],
        [...options[1],'Bu da tarayıcıda çalışır. Ancak dosyanız Google Drive’a kaydolur.'],
        [...options[2],'LibreOffice önce bilgisayara kurulur. Bu görevde tarayıcıdan çalışın.']
      ],'Web için Word seçildi.')),
    exercise('Duyuruyu oluşturun',
      'Word’de <b>Boş belge</b> açın. Dosyanın adını <b>Kurs buluşması</b> yapın. Metindeki boşluğa <b>14.00</b> yazın ve kaydı kontrol edin.',
      'Belge adı üstte, saat alanı beyaz sayfanın içindedir.',
      'Web için Word değişiklikleri otomatik kaydeder. Belgeyi OneDrive’da adıyla bulabilirsiniz.',
      (el,check)=>{
        panel(el,'Web için Word · OneDrive',`<button type="button">＋ Boş belge</button>
          <form hidden><label>Dosya adı<input maxlength="60" placeholder="Belge 1"></label>
          <article><b>Kurs buluşması</b><p>Cumartesi saat <input aria-label="Buluşma saati" maxlength="5" placeholder="00.00">’te kütüphanede buluşuyoruz.</p></article>
          <button type="submit">Kaydı kontrol et</button></form>`);
        const open=el.querySelector('button'), form=el.querySelector('form');
        const [name,time]=el.querySelectorAll('input');
        open.onclick=()=>{open.hidden=true;form.hidden=false;name.focus();};
        form.onsubmit=e=>{
          e.preventDefault();
          check(name.value.trim().toLocaleLowerCase('tr')!==title.toLocaleLowerCase('tr')?'Dosya adı olarak Kurs buluşması yazın.':
            !/^14[.:]00$/.test(time.value.trim())?'Saati 14.00 olarak girin.':'','OneDrive / Kurs buluşması.docx');
        };
      }),
    ...[false,true].map(print=>exercise(print?'Panoya asılacak kopya':'Düzenlenebilir kopya',
      print?'Duyuru hazır. Baskıda sayfa düzenini korumak için Google Dokümanlar’dan bir <b>PDF</b> kopyası alın.':
        'Arkadaşınız aynı duyuruyu Google Dokümanlar’da açtı. Öğretmeniniz metni <b>Word’de düzenlemek</b> istiyor. Dosya menüsünden uygun kopyayı indirin.',
      'Dosya → İndir yolunu izleyin. '+(print?'PDF belgesini seçin.':'Word belgesinin uzantısı .docx olur.'),
      'Google Drive’daki asıl belge yerinde kalır. İndirilen kopya ayrı bir dosyadır.',
      (el,check)=>{
        panel(el,'Google Dokümanlar · Google Drive',`<button type="button">Dosya ▾</button>
          <button type="button" hidden>İndir ▾</button>
          <div hidden><button type="button">Microsoft Word (.docx)</button>
          <button type="button">PDF belgesi (.pdf)</button></div>${sample}`);
        const [file,download,word,pdf]=el.querySelectorAll('button');
        file.onclick=()=>{download.hidden=false;download.focus();};
        download.onclick=()=>{word.parentElement.hidden=false;word.focus();};
        word.onclick=()=>check(print?'Word belgesi düzenleme içindir. Baskı için PDF seçin.':'','İndirilenler / Kurs buluşması.docx');
        pdf.onclick=()=>check(print?'':'Öğretmeniniz metni değiştirecek. Word biçimini seçin.','İndirilenler / Kurs buluşması.pdf');
      })),
    exercise('İnternet kesildi',
      'Buluşma giderleri <b>giderler.xlsx</b> dosyasında. Bilgisayarınızda LibreOffice kurulu. Tabloyu hangi uygulamayla açarsınız?',
      'Excel’in karşılığı Calc’tır.','Calc ile bilgisayarınızdaki tabloyu internet olmadan düzenleyebilirsiniz.',
      choices('giderler.xlsx · Birlikte aç',[
        ['W','Writer','Metin belgesi','.odt · .docx','blue','Writer yazı yazmak içindir. Tablo uygulamasını seçin.'],
        ['C','Calc','Hesap tablosu','.ods · .xlsx','teal'],
        ['I','Impress','Sunu','.odp · .pptx','amber','Impress sunu hazırlar. Giderler için hesap tablosu gerekiyor.']
      ],'giderler.xlsx Calc ile açıldı.')),
    exercise('Masrafı hesaplayın',
      'Çay için <b>120 TL</b>, kurabiye için <b>80 TL</b> ödediniz. B4 hücresine <b>=B2+B3</b> yazıp Enter’a basın. Sonra tabloyu kaydedin.',
      'Formül eşittir işaretiyle başlar. Hücre adreslerini + ile birleştirin.',
      'Hücreleri topladığınızda giderler değişirse toplam da güncellenir.',
      (el,check)=>{
        panel(el,'LibreOffice Calc · giderler.xlsx',`<form><table><thead><tr><th></th><th>A</th><th>B</th></tr></thead>
          <tbody><tr><th>1</th><td>Gider</td><td>Tutar (TL)</td></tr><tr><th>2</th><td>Çay</td><td>120</td></tr>
          <tr><th>3</th><td>Kurabiye</td><td>80</td></tr><tr><th>4</th><td>Toplam</td><td><input aria-label="B4" placeholder="=" maxlength="32"></td></tr></tbody></table>
          <button type="submit">Hesapla</button> <button type="button" disabled>Kaydet</button></form>`);
        const input=el.querySelector('input'), [calc,save]=el.querySelectorAll('button');
        el.querySelector('form').onsubmit=e=>{
          e.preventDefault();
          if(!/^=(B2\+B3|B3\+B2|(SUM|TOPLA)\(B2:B3\))$/.test(input.value.toUpperCase().replace(/\s/g,'')))
            return check('Toplamı sayı olarak yazmak yerine B2 ve B3 hücrelerini toplayın.');
          el.querySelector('[role=status]').textContent='Toplam 200 TL. Şimdi Kaydet düğmesine basın.';input.value='200';input.readOnly=true;calc.disabled=true;save.disabled=false;save.focus();
        };
        save.onclick=()=>check('','Belgeler / giderler.xlsx · Toplam 200 TL');
      }),
    exercise('Güvenli indirme',
      'Evdeki diğer bilgisayara LibreOffice kuracaksınız. Hangi kaynağı açarsınız? Bu örnekler gerçek bağlantı içermez.',
      'Büyük indirme düğmelerinden önce sitenin alan adını kontrol edin.',
      'Kurulum dosyasını resmî kaynaktan alın.',
      choices('İndirme kaynağını kontrol edin',[
        ['↓','Office etkinleştirici','Reklam','hemen-indir.example','amber','Bilinmeyen etkinleştiricileri çalıştırmayın.'],
        ['L','LibreOffice','The Document Foundation','libreoffice.org','teal'],
        ['↓','LibreOffice ücretsiz','Dosya arşivi','libreoffice.org.indir.example','blue','Adresin sonuna bakın. Bu adres libreoffice.org ile bitmiyor.']
      ],'Resmî kaynak seçildi.')),
    {final:true,title:'Buluşma dosyalarınız hazır',html:'<p>Alıştırmada oluşturduğunuz kopyaları sağda inceleyin. İsterseniz duyurunun düz metnini bilgisayarınıza indirebilirsiniz.</p>',
      scene(el){
        panel(el,'Buluşma klasörü · Örnek dosyalar',sample+`<p>Word · Kurs buluşması.docx</p><p>Baskı · Kurs buluşması.pdf</p><p>Calc · giderler.xlsx · 200 TL</p>
          <a download="Kurs buluşması.txt" href="data:text/plain;charset=utf-8,${encodeURIComponent(title+'\n\n'+message)}">Duyuruyu indir (.txt)</a>`);
      }}
  ]
};
