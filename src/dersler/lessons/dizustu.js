import { laptopScene } from './dizustu-model.js';

function practice(mode, title, html, done) {
  return {
    title, html: '<p>' + html + '</p>', scene: laptopScene(mode),
    on: ev => ev.type === 'laptop-' + mode, done,
  };
}

export const dizustu = {
  id: 'dizustu', icon: '💻', title: 'Dizüstü bilgisayar ve touchpad', minutes: 8, stage: 'scene', progressVersion: 3,
  desc: '3B laptopun kapağını açın, touchpad ile masaüstünü kullanın ve şarj kablosunu bağlayın.',
  summary: [
    ['Güç düğmesi', 'Kapağı açın. Bilgisayar kapalıysa güç düğmesine bir kez basın.'],
    ['Touchpad', 'Bir parmağı kaydırmak oku hareket ettirir. Hafif bir dokunuş tıklar.'],
    ['Kaydırma', 'İki parmağı birlikte kaydırarak sayfanın devamını görün.'],
    ['Şarj girişi', 'Bu model sol kenardaki USB-C girişinden şarj olur. Kendi bilgisayarınıza uygun adaptörü kullanın.'],
    ['Kapak', 'Bu model kapak kapanınca uyur. Gerçek bilgisayarda bu davranış güç ayarlarına bağlıdır.'],
  ],
  steps: [
    practice('lid', 'Kapağı açın', 'Laptopu düz bir masaya koyun. Bir eliniz gövdedeyken diğer elinizle kapağın ön kenarını kaldırın. Modelde <b>kapağa dokunun</b>.', 'Ekran, klavye ve touchpad artık karşınızda.'),
    practice('power', 'Bilgisayarı çalıştırın', 'Klavyenin sağ üstündeki <b>⏻ güç düğmesine</b> bir kez basın. Ekranda masaüstünün belirmesini izleyin.', 'Masaüstü açıldı.'),
    practice('pad', 'Oku touchpad ile hareket ettirin', 'Klavyenin altındaki geniş yüzey touchpad’dir. <b>Yüzey üzerinde sürükleyin</b> ve ekrandaki oku izleyin. Parmağınızı kaldırıp ortadan devam edebilirsiniz.', 'Parmağınız hareket ettikçe ekrandaki ok da yer değiştirdi.'),
    practice('tap', 'Dokunarak bir not açın', 'Ok, ekranın altındaki <b>Notlar</b> düğmesinin üzerinde. Touchpad’e hafifçe bir kez dokunarak notunuzu açın.', 'Dokunuşunuz Notlar’ı açtı.'),
    practice('type', 'Klavyede bir not yazın', 'Modeldeki Türkçe Q tuşlarına dokunup kısa bir not yazın. Büyük harf için <b>Shift</b>, düzeltmek için <b>⌫</b> kullanın. Kendi klavyenizle yazmak için not alanına tıklayın.', 'Yazdığınız metin laptopun ekranına geldi.'),
    practice('scroll', 'Notun devamını okuyun', 'Touchpad üzerinde <b>iki parmağınızı birlikte yukarı kaydırın</b>. Fare kullanıyorsanız yüzeyin üzerindeyken tekerleği aşağı çevirin. Notun devamı ekrana gelir.', 'Notun aşağıdaki satırlarını gördünüz.'),
    practice('charge', 'Şarj kablosunu takın', 'Bu modelin <b>USB-C şarj girişi sol kenarda</b>. Adaptörden gelen kablonun ucunu girişe doğru sürükleyin veya uca dokunun. Ucun yuvaya oturmasını, gösterge ışığını ve pil simgesini izleyin.', 'Kablo yerine oturdu. Laptop şimdi şarj oluyor.'),
    practice('sleep', 'Kapağı kapatın', 'İşinize ara vermek için <b>ekranın üst kenarına dokunun</b>. Kapak kapanırken bu model uykuya geçer.', 'Laptop uykuya geçti.'),
    { final: true, title: 'Laptop kullanımı', html: '', scene: laptopScene('end') },
  ],
};
