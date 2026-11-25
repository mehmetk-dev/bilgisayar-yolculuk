import { info, rehberSoru } from './kalip.js';

// İlk ders: metinler kısa, örnekler sahnede ve dokunulabilir. Öğrenci kartlara ve düğmelere
// basarak sonucu kendi görür; adım ancak denemeler bitince ilerler.
export const bilgisayaraGiris = {
  id: 'bilgisayara-giris', icon: '💻', title: 'Bilgisayar ne işimize yarar?', minutes: 6, stage: 'scene',
  desc: 'Üç günlük örneğe dokunarak bakın; kâğıtla dosyayı kendi denemenizle karşılaştırın.',
  summary: [
    ['Evde', 'Alışveriş listesi: yaz, kaydet, gerekince düzelt'],
    ['Okulda veya kursta', 'Ders notunu aç, okuyabilmek için büyüt'],
    ['Günlük işlerde', 'Haritadan yol tarifi al'],
    ['Kaydetmenin gücü', 'Dosyada tek değişiklik yeter; kâğıtta her değişiklik yeni kopya'],
  ],
  steps: [
    {
      title: 'Günlük hayatta bilgisayar',
      html: '<p>Üç kartın <b>hepsine</b> tıklayın: bilgisayar o işte nasıl yardımcı oluyor?</p>',
      scene: (el, c) => {
        el.className = 'sc sc-giris';
        el.innerHTML = `<div class="g-cards">
          <button type="button" class="g-card"><b>🛒 Evde</b><span>Alışveriş listesi</span><small class="g-ex" hidden>Listeyi yazıp kaydedin; markette cebinizden açın. Bir şey mi unuttunuz? Satırı silip yenisini yazın: kâğıttaki gibi üstü çizilmez.</small></button>
          <button type="button" class="g-card"><b>📖 Kursta</b><span>Ders notu</span><small class="g-ex" hidden>Notu bilgisayarda açıp okuyun; küçük geldiyse büyütün. Kâğıtta gözlük ararsınız, burada iki tık.</small></button>
          <button type="button" class="g-card"><b>🗺 Günlük işlerde</b><span>Yol tarifi</span><small class="g-ex" hidden>Haritaya nereden bindiğinizi yazın: kaç dakikada, hangi otobüsle gideceğinizi görün; kaybolmazsınız.</small></button>
        </div><p class="g-sayac">0 / 3 örneğe bakıldı</p>`;
        let n = 0;
        el.querySelectorAll('.g-card').forEach((b) => b.addEventListener('click', () => {
          const ex = b.querySelector('.g-ex');
          ex.hidden = !ex.hidden;
          if (!ex.hidden) {
            n++;
            el.querySelector('.g-sayac').textContent = `${Math.min(n, 3)} / 3 örneğe bakıldı`;
            if (n >= 3) c.emit('giris-cards');
          }
        }));
      },
      on: (ev) => ev.type === 'giris-cards',
      done: 'Üç örneğin ortak noktası: yazıyı <b>kaydedip</b> sonra yeniden açabilmek.',
    },
    {
      title: 'Aynı iş: eskiden ve bugün',
      html: '<p>İki kutuda da <b>⏰ Saat değişti!</b> düğmesine basın; sonuçları karşılaştırın.</p>',
      scene: (el, c) => {
        el.className = 'sc sc-giris';
        el.innerHTML = `<div class="g-cards">
          <div class="g-demo"><b>📄 Eskiden: kâğıt</b>
            <div class="g-paper">KURS DUYURUSU<br>Ders: Salı <b class="g-saat">10.00</b></div>
            <div class="g-copy" hidden>📄📄📄📄📄 beş kopya çoğaltıldı, dağıtıldı.</div>
            <div class="g-stale" hidden>❌ Saat değişti: dağıtılan beş kopya da eskidi.</div>
            <button type="button" class="g-btn" data-b="old">⏰ Saat değişti!</button></div>
          <div class="g-demo"><b>💾 Bugün: dosya</b>
            <div class="g-paper g-file">duyuru.docx<br>Ders: Salı <b class="g-saat">10.00</b></div>
            <div class="g-copy" hidden>💾 Tek dosya kaydedildi.</div>
            <div class="g-stale g-ok" hidden>✔ Aynı dosyada saati düzelttik: <b>14.00</b>. Eskimiş kopya yok.</div>
            <button type="button" class="g-btn" data-b="new">⏰ Saat değişti!</button></div>
        </div>`;
        const done = { old: false, new: false };
        el.querySelectorAll('.g-btn').forEach((b) => b.addEventListener('click', () => {
          const k = b.dataset.b, d = b.closest('.g-demo');
          d.querySelector('.g-copy').hidden = false;
          d.querySelector('.g-stale').hidden = false;
          if (k === 'old') d.querySelector('.g-saat').innerHTML = '10.00 <s>eskidi</s>';
          else d.querySelector('.g-saat').textContent = '14.00';
          b.disabled = true;
          done[k] = true;
          if (done.old && done.new) c.emit('giris-demo');
        }));
      },
      on: (ev) => ev.type === 'giris-demo',
      done: 'Kâğıtta her değişiklik yeni kopya demek; dosyada <b>tek</b> değişiklik yeter.',
    },
    {
      ...rehberSoru({
        title: 'Kısa bir soru',
        html: '<p>Kaydettiğiniz duyurunun saati değişti. Ne yaparsınız?</p>',
        opts: ['Baştan yazarım.', 'Dosyayı açıp saati değiştiririm.', 'Eski saatiyle bırakırım.'],
        ok: 1,
        wrong: 'Az önceki kutularda ne olmuştu? Dosyada neyi düzeltmiştik?',
        why: 'Doğru: dosyayı açıp yalnızca saati değiştirirsiniz; geri kalan yazı olduğu gibi kalır.',
      }),
      scene: info('<div class="sc-big">📄 ➜ 💾 ➜ ✏</div><p>yaz → kaydet → gerektiğinde düzelt</p>'),
    },
    {
      final: true,
      title: 'Giriş dersini tamamladınız',
      html: '<p>Bilgisayar işinizi <b>saklar</b> ve gerektiğinde <b>güncellemenizi</b> sağlar.</p>',
      scene: info(`<p>Bilgisayarın yıllar içindeki değişimini 3B sayfada gezebilirsiniz.</p>
        <a class="btn" href="bilgisayar.html" target="_blank" rel="noopener">3B zaman çizgisini aç (yeni sekme)</a>`),
    },
  ],
};
