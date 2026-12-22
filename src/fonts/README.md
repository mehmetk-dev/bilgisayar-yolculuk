# Renkli arayüz simgeleri

`ui-color.woff2`, [Google Fonts Noto Color Emoji v50](https://fonts.gstatic.com/s/notocoloremoji/v50/Yq6P-KqIXTD0t4D9z1ESnKM3-HpFab4.ttf) dosyasının COLRv1 biçimindeki 277 simgelik alt kümesidir. [SIL Open Font License](OFL-ui-color.txt) yazı tipinin içine de gömülüdür. Sayfalar çalışırken harici yazı tipi indirilmez.

Önceki bitmap dosyasını Firefox reddediyordu. Yeni alt küme aynı karakterleri ve karakter genişliklerini korur. FontTools ile alt küme oluştururken `COLR`, `CPAL`, `glyf` ve `loca` tablolarını koruyun. Bu sürümde SVG tablosu çıkarıldı.

Yazı tipini değiştirirken sunumları ve uygulamayı sırasıyla `node sunum/robo/kaynak/derle.mjs` ve `node build.mjs` ile derleyin. Ayrıca bağımsız `sunum/robo/ekstra/ic-ice-donguler.html` sunumundaki gömülü kopyayı güncelleyin.

`node tools/simge-font-test.mjs` gömülü kopyaları karşılaştırır ve Firefox ile Chromium’da her karakterin boş olmayan bir görüntü oluşturduğunu sınar. Yayındaki ana sayfayı sınamak için `--live` ekleyin. Tarayıcı yolları `FIREFOX_BIN` ve `CHROME_BIN` ile ayarlanabilir.
