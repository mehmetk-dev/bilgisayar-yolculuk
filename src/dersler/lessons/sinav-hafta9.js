import { epostaParkur as original } from './parkurlar.js';
import { desktopReady, maxed, put } from './common.js';
import { deliverMail, mailBox } from '../apps/mail.js';
import { HESAP_MAIL } from '../apps/siteler-hesap.js';
import { gmailHotmail } from './gmailhotmail.js';
import { rules } from './ileri-atolyeler.js';

const mail = c => maxed(c, 'mail');
const account = c => {
  c.d.closeAll();
  maxed(c, 'browser', { url: 'www.e-hesabim.com.tr' });
};
const lower = s => String(s ?? '').trim().toLocaleLowerCase('tr');
const only = (list, address) => list?.length === 1 && list[0].toLowerCase() === address;
const recipients = (e, to, cc, bcc) => only(e.toList, to)
  && (cc ? only(e.cc, cc) : !e.cc.length) && (bcc ? only(e.bcc, bcc) : !e.bcc.length);
const elif = 'elif@ornek.com', ahmet = 'ahmet@ornek.com';
const video = 'torunumun düğünü.mp4';
const task = (review, title, text, hint, on, setup = mail) =>
  ({ review, title, html: '<p>' + text + '</p>', hint, setup, on });
const send = (test, feedback) => (e, c) => {
  if (e.type !== 'mail-send') return false;
  if (test(e, c)) return true;
  c.warn(feedback);
  return false;
};

export function practical9(seed = 0) {
  const number = 10 + seed % 80;
  const file = 'liste-' + number + '.txt';
  const subject = 'Gezi ' + number;
  const [to, copy] = seed % 2 ? [elif, ahmet] : [ahmet, elif];
  return {
    name: 'E-posta hesabı, yazışma ve güvenli paylaşım', stage: 'desktop',
    setup(c) {
      desktopReady(c);
      put(c, 'docs', file, 'file', 'Kurs katılımcı listesi ' + number);
      deliverMail(c.d, { key: 'gezi', list: true, from: 'bulten@gezi-dergisi.com.tr',
        fromName: 'Gezi Dergisi', subject: 'Ayın rotası', body: 'Bu ay Kapadokya’yı geziyoruz.' }, true);
    },
    steps: [
      { ...gmailHotmail.steps[2], review: gmailHotmail.id, hint: 'Spam Gmail’de, Önemsiz E-posta Outlook’ta kullanılır. İki hizmet de birbirine posta gönderebilir.' },
      task('eposta-hesap-ac', 'Deneme hesabı oluşturun',
        'Hesap oluşturmayı tamamlayın. Yalnızca örnek bilgiler kullanın. <b>Ayşe Yılmaz · 12 Mart 1958 · 0555 123 45 67</b>. Boşta olan bir kullanıcı adı ve uydurma bir şifre seçin.',
        'Hesap oluştur → ad ve doğum tarihi → örneğin ayse.yilmaz1958 → en az 12 karakterli örnek şifre → telefon → ekrandaki SMS kodu → koşulları onaylayın.',
        e => e.type === 'acct-created' && !!e.user, account),
      task('sifre-sifirla', 'Unutulan şifreyi yenileyin',
        'Bu kez hazır <b>' + HESAP_MAIL + '</b> hesabının şifresini SMS ile sıfırlayın. Başka yerde kullanmadığınız uydurma bir şifre belirleyin.',
        'Şifremi unuttum → örnek adres → kod gönder → ekrandaki kodu yazın. Yeni şifreyi iki kutuya da girin.',
        e => e.type === 'hesap-newpass' && e.ok, account),
      task('eposta', 'Doğru eki indirin', 'Elif’in <b>Bayram fotoğrafı</b> iletisindeki fotoğrafı bilgisayara indirin.',
        'Gelen Kutusu → Bayram fotoğrafı → bayram.jpg altındaki İndir.',
        (e, c) => e.type === 'mail-download' && e.name === 'bayram.jpg' && c.d.fs.find('downloads', e.name)?.id === e.id),
      task('eposta', 'Listeyi yanıt olarak gönderin',
        'Bilgisayar Hocası’nın <b>Bu haftaki ders</b> iletisini yalnızca hocaya yanıtlayın. İlk satıra <b>Kayıt ' + number + '</b> yazın. Belgeler’den yalnızca <b>' + file + '</b> dosyasını ekleyin.',
        'Özgün postayı açın → Yanıtla → ilk satırı yazın → Dosya ekle → Belgeler → Gönder.',
        send(e => e.replyKey === 'hoca' && recipients(e, 'hoca@ornek.com') && lower(e.body.split('\n')[0]) === 'kayıt ' + number
          && e.attachments.length === 1 && e.attachments[0] === file, 'Hocanın özgün iletisini yeniden yanıtlayın. İlk satırı, ek adını ve alıcıyı kontrol edin.')),
      task('eposta-iletme', 'İletiyi bilgi kopyasıyla paylaşın',
        'Elif’in <b>Bayram fotoğrafı</b> postasını ekiyle <b>' + to + '</b> adresine iletin. Yalnızca <b>' + copy + '</b> adresini Bilgi alanına koyun.',
        'Özgün ileti → İlet → Kime → Bilgi / Gizli → Bilgi (Cc). Fotoğraf ekini koruyun.',
        send((e, c) => mailBox(c.d).mails.some(m => m.id === e.forwardOf && m.key === 'elif')
          && recipients(e, to, copy) && e.attachments.length === 1 && e.attachments[0] === 'bayram.jpg',
        'Elif’in özgün postasından İlet’i seçin. Kime, Bilgi ve ek alanlarını tekrar kontrol edin.')),
      task('eposta-iletme', 'Gizli kopyayla duyuru yapın',
        'Yeni posta oluşturun. Konu <b>' + subject + '</b>, mesaj <b>Saat 10.00</b> olsun. Kime alanına <b>' + to + '</b>, Gizli alanına yalnızca <b>' + copy + '</b> yazıp gönderin.',
        'Yeni posta → Bilgi / Gizli → Gizli (Bcc). Bilgi kutusunu boş bırakın.',
        send(e => !e.forwardOf && !e.replyTo && recipients(e, to, null, copy) && lower(e.subject) === lower(subject)
          && lower(e.body).includes('saat 10.00'), 'Konu ve saati kontrol edin. İkinci alıcının adresi yalnızca Gizli alanında yer almalı.')),
      task('eposta2', 'Kişiyi kaydedin', 'Kişilere <b>Fatma</b> adını ve <b>fatma@ornek.com</b> adresini ekleyin.',
        'Kişiler → Yeni kişi. Adı ve adresi ayrı alanlara yazıp kaydedin. Yanlış kaydı silip tekrar deneyebilirsiniz.',
        (e, c) => e.type === 'mail-contact-add' && mailBox(c.d).contacts.some(p => lower(p.name) === 'fatma' && lower(p.email) === 'fatma@ornek.com')),
      task('eposta2', 'Yanlış sınıflandırılmış postayı kurtarın', 'Belediyenin <b>su kesintisi</b> duyurusunu Gelen Kutusu’na geri alın.',
        'Önemsiz E-posta → belediyenin iletisi → Önemsiz değil.', e => e.type === 'mail-notspam' && e.key === 'belediye'),
      task('eposta2', 'Sahte iletiyi ayırın', 'Banka hesabını askıya alma tehdidi içeren postayı bulun. Bağlantıyı açmadan silin veya önemsiz olarak işaretleyin.',
        'Gönderenin alan adını kontrol edin. “ACİL” başlıklı iletide Sil’i seçin.',
        (e, c) => {
          if (e.type === 'mail-link' && e.danger) c.warn('Bu bağlantı sahte. Postaya geri dönüp iletiyi kaldırın.');
          return ['mail-delete', 'mail-spam'].includes(e.type) && e.key === 'banka';
        }),
      task('bulut-paylas', 'Aile videosuna sınırlı erişim verin',
        'Resimler’deki <b>' + video + '</b> dosyasını Bulut Depo’ya yükleyin. Sadece <b>' + elif + '</b> için bağlantı oluşturun ve kopyalayın.',
        'Yükle → Resimler → videoyu seçin → Paylaş → Yalnızca eklediğim kişiler → adresi ekleyin → Bağlantı oluştur → Bağlantıyı kopyala. Fazladan kişi varsa dosyayı yeniden yükleyin.',
        (e, c) => {
          if (e.type !== 'cloud-copy') return false;
          if (c.d.cloud?.files.some(f => !f.trash && f.name === video && f.share === 'people' && only(f.people, elif)
            && e.link === 'drive.google.com/s/' + f.key)) return true;
          c.warn('Dosyayı ve izinleri kontrol edin. Videoyu yalnızca Elif açabilmeli.');
          return false;
        }, c => maxed(c, 'bulut')),
      task('eposta-temizlik', 'Gönderene göre arayın', 'Arama kutusuyla yalnızca <b>Gezi Dergisi</b> göndereninin postalarını bulun.',
        'Arama kutusuna kimden:gezi yazın ve Enter’a basın.',
        e => e.type === 'mail-search' && /(?:^|\s)(?:kimden|from):/.test(lower(e.q)) && e.results.length > 0 && e.results.every(m => m.key === 'gezi')),
      task('eposta-temizlik', 'Bülteni durdurun', 'Gezi Dergisi’nin <b>Ayın rotası</b> bülteninden çıkın.',
        'Bülteni açın ve Abonelikten çık düğmesini kullanın. Silmek aboneliği durdurmaz.',
        e => e.type === 'mail-unsub' && e.from === 'bulten@gezi-dergisi.com.tr'),
      { ...rules.steps[1], review: rules.id, html: '<p>Yalnız eğitmenden gelen iletileri <b>Kurs</b> etiketiyle işaretleyen filtreyi kaydedin. Örnek postaları getirip sonucu doğrulayın.</p>' },
    ],
  };
}

export const TOPICS_9 = practical9().steps.map(s => s.review).join(' ');

// Parkurda aynı dosya ve iletiler uygulamalar arasında taşınır.
const [, read, , move] = original.steps;
const practice = practical9(7);
const exercise = (id, index = 0) => practice.steps.filter(step => step.review === id)[index];
const route = [
  read,
  exercise('eposta'),
  move,
  task('eposta', 'Derse katılacağınızı bildirin',
    'Bilgisayar Hocası’nın <b>Bu haftaki ders</b> postasını yanıtlayın. İlk satıra <b>Derse geleceğim</b> yazın.',
    'Gelen Kutusu → Bu haftaki ders → Yanıtla. Özgün metnin üstüne mesajınızı yazın.',
    send(e => e.replyKey === 'hoca' && recipients(e, 'hoca@ornek.com') && lower(e.body.split('\n')[0]).startsWith('derse geleceğim'),
      'Özgün postayı yanıtladığınızdan ve ilk satırda “Derse geleceğim” yazdığından emin olun.')),
  task('eposta-iletme', 'Fotoğrafı ailenizle paylaşın',
    'Elif’in <b>Bayram fotoğrafı</b> iletisini ekiyle <b>ahmet@ornek.com</b> adresine iletin. Bilgi alanına yalnızca <b>elif@ornek.com</b> ekleyin.',
    'İlet → Kime → Bilgi / Gizli → Bilgi (Cc). Eki koruyun.',
    send((e, c) => mailBox(c.d).mails.some(m => m.id === e.forwardOf && m.key === 'elif')
      && recipients(e, ahmet, elif) && e.attachments.length === 1 && e.attachments[0] === 'bayram.jpg',
    'İletiyi, alıcıların yerlerini ve fotoğraf ekini kontrol edin.')),
  exercise('eposta2', 2),
  exercise('eposta2', 1),
  task('eposta2', 'İmzanızı oluşturun', 'E-postaların sonuna otomatik olarak <b>Sevgiler, Deniz</b> imzasını ekleyin.',
    'E-posta → Ayarlar → İmza. Metni yazıp kaydedin.', e => e.type === 'mail-signature' && lower(e.text) === 'sevgiler, deniz'),
  task('eposta', 'Çiçek fotoğrafı gönderin',
    'Yalnızca <b>elif@ornek.com</b> adresine <b>Çiçekler</b> konulu yeni posta gönderin. Resimler’den <b>çiçekler.jpg</b> dosyasını ekleyin ve imzayı koruyun.',
    'Yeni posta → Dosya ekle → Resimler. Mesajın sonundaki “Sevgiler, Deniz” satırını silmeyin.',
    send(e => !e.forwardOf && !e.replyTo && recipients(e, elif) && lower(e.subject) === 'çiçekler'
      && e.attachments.length === 1 && e.attachments[0] === 'çiçekler.jpg' && lower(e.body).includes('sevgiler, deniz'),
    'Konu, alıcı, imza ve ek dosyasını denetleyip yeniden gönderin.')),
  exercise('bulut-paylas'),
  task('bulut-paylas', 'Kopyaladığınız bağlantıyı gönderin',
    'Elif’e <b>Video</b> konulu yeni bir posta gönderin. Mesaja videonun özel bağlantısını yapıştırın. Dosya eklemeyin.',
    'Kime alanına elif@ornek.com yazın. İletinin içine Ctrl + V ile bağlantıyı yapıştırın. Gerekirse Bulut Depo’dan yeniden kopyalayın.',
    send((e, c) => !e.replyTo && !e.forwardOf && recipients(e, elif) && lower(e.subject) === 'video' && !e.attachments.length
      && c.d.cloud?.files.some(f => !f.trash && f.name === video && f.share === 'people' && only(f.people, elif)
        && e.body.includes('drive.google.com/s/' + f.key)), 'Videonun bağlantısını, erişim iznini, konuyu ve alıcıyı kontrol edin.')),
  exercise('eposta-temizlik'),
  exercise('eposta-temizlik', 1),
  exercise('posta-kurallari'),
];
export const epostaParkur = {
  ...original, minutes: 30, restartOnResume: true, progressVersion: 2, setup: practice.setup,
  desc: 'Aile fotoğrafını arşivleyin, derse yanıt verin, imzalı posta ve özel video bağlantısı gönderin. Her görevin süresi ölçülür.',
  steps: [original.steps[0],
    ...route.map((s, i) => ({ ...s, title: (i + 1) + '. ' + s.title.replace(/^\d+\. /, '') })),
    original.steps.at(-1)],
};
