// 4. hafta uygulama sınavı: gerçekçi 3B kablolar, çevre birimleri, kasa arka paneli ve anakart sahnesi.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { G, add, group, extrude, polyShape, rrectShape, rrectPath, arrayGeo, disposeTree } from '../../geom.js';
import { M, mat, texMat, led, physMat, PC99 } from '../../materials.js';
import { makeTex, pcbTex, textTex } from '../../textures.js';
import { hdmi, usbA, rj45, audio } from '../../parts/ports.js';
import { buildRAM } from '../../parts/ram.js';
import { buildCPU } from '../../parts/cpu.js';
import { buildSSD25 } from '../../parts/drives.js';
import { ramSlot } from '../../parts/board.js';
import { task } from './atolye.js';

const PI = Math.PI;

// ================================================================ Dokular
function deskTex() {
  return makeTex('hw3d_desk', 512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#2a333f');
    gr.addColorStop(1, '#1e252e');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(148, 179, 214, 0.08)';
    g.lineWidth = 1;
    for (let i = 0; i <= w; i += 32) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke();
    }
  }, { wrap: true });
}

function monitorScreenTex(mode) {
  return makeTex('hw3d_mon_' + mode, 512, 320, (g, w, h) => {
    if (mode === 'off') {
      g.fillStyle = '#0d131b';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#2a3a4d';
      g.lineWidth = 3;
      g.strokeRect(120, 108, 272, 104);
      g.fillStyle = '#7ba1c7';
      g.font = 'bold 26px "DejaVu Sans", Arial, sans-serif';
      g.textAlign = 'center';
      g.fillText('SİNYAL YOK', w / 2, 152);
      g.fillStyle = '#537394';
      g.font = '18px "DejaVu Sans", Arial, sans-serif';
      g.fillText('Kabloyu kasaya bağlayın', w / 2, 188);
      return;
    }
    if (mode === 'word') {
      g.fillStyle = '#f3f5f8';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#185abd';
      g.fillRect(0, 0, w, 34);
      g.fillStyle = '#ffffff';
      g.font = 'bold 16px "DejaVu Sans", Arial, sans-serif';
      g.fillText('Belge1.docx — Kelime İşlemci (Word)', 16, 22);
      g.fillStyle = '#e5ebf4';
      g.fillRect(0, 34, w, 36);
      for (let i = 0; i < 6; i++) {
        g.fillStyle = i === 0 ? '#185abd' : '#b7c6db';
        g.fillRect(14 + i * 62, 43, 50, 18);
      }
      g.fillStyle = '#ffffff';
      g.fillRect(72, 84, 368, 218);
      g.strokeStyle = '#cfd8e3';
      g.strokeRect(72, 84, 368, 218);
      g.fillStyle = '#1d2d44';
      g.font = 'bold 20px "DejaVu Sans", Arial, sans-serif';
      g.fillText('Dilekçe ve Duyuru Metni', 100, 122);
      g.fillStyle = '#6c7d92';
      for (let r = 0; r < 6; r++) {
        g.fillRect(100, 144 + r * 22, r === 5 ? 190 : 300, 9);
      }
      return;
    }
    // Windows 11 masaüstü
    const bg = g.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#0c4a8c');
    bg.addColorStop(0.5, '#1976d2');
    bg.addColorStop(1, '#38bdf8');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    // Dalga efekti
    g.fillStyle = 'rgba(255,255,255,0.16)';
    g.beginPath();
    g.ellipse(w * 0.56, h * 0.48, 130, 88, -0.35, 0, PI * 2);
    g.fill();
    g.fillStyle = 'rgba(14, 165, 233, 0.35)';
    g.beginPath();
    g.ellipse(w * 0.44, h * 0.54, 115, 70, 0.3, 0, PI * 2);
    g.fill();
    // Masaüstü simgeleri
    for (let i = 0; i < 3; i++) {
      g.fillStyle = ['#fde047', '#93c5fd', '#86efac'][i];
      g.fillRect(22, 24 + i * 54, 28, 24);
      g.fillStyle = 'rgba(255,255,255,0.85)';
      g.fillRect(18, 52 + i * 54, 36, 5);
    }
    // Windows 11 görev çubuğu
    g.fillStyle = 'rgba(15, 23, 42, 0.82)';
    g.fillRect(0, h - 34, w, 34);
    // Başlat logosu (4 mavi kare)
    const sx = w / 2 - 48;
    g.fillStyle = '#38bdf8';
    g.fillRect(sx, h - 25, 7, 7); g.fillRect(sx + 9, h - 25, 7, 7);
    g.fillRect(sx, h - 16, 7, 7); g.fillRect(sx + 9, h - 16, 7, 7);
    for (let i = 0; i < 4; i++) {
      g.fillStyle = ['#e2e8f0', '#fbbf24', '#4ade80', '#60a5fa'][i];
      g.fillRect(sx + 28 + i * 22, h - 24, 14, 14);
    }
    g.fillStyle = '#e2e8f0';
    g.font = 'bold 13px "DejaVu Sans", Arial, sans-serif';
    g.textAlign = 'right';
    g.fillText('14:30', w - 14, h - 13);
  });
}

function lgaPinGridTex() {
  return makeTex('hw3d_lga_grid', 256, 256, (g, w) => {
    g.fillStyle = '#1b1d20';
    g.fillRect(0, 0, w, w);
    const n = 28;
    const p = w / (n + 1);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const u = (i + 0.5) / n - 0.5;
        const v = (j + 0.5) / n - 0.5;
        if (Math.abs(u) < 0.14 && Math.abs(v) < 0.14) continue;
        g.fillStyle = '#d8b057';
        g.fillRect(p * (i + 1) - 2.2, p * (j + 1) - 2.2, 4.4, 4.4);
      }
    }
  });
}

function portPlaqueTex(label, accent = '#64748b') {
  return makeTex('hw3d_plq_' + label + accent, 256, 72, (g, w, h) => {
    g.fillStyle = '#121a24';
    g.fillRect(0, 0, w, h);
    g.fillStyle = accent;
    g.fillRect(0, 0, w, 8);
    g.strokeStyle = 'rgba(255,255,255,0.18)';
    g.lineWidth = 3;
    g.strokeRect(2, 2, w - 4, h - 4);
    g.fillStyle = '#e8f1fb';
    g.font = 'bold 28px "DejaVu Sans", Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(label, w / 2, h * 0.57);
  });
}

// ================================================================ 3B Konnektör (Fiş) Modelleri
// Tüm fişlerde uç -Z yönüne bakar, z = 0 gövde-uç birleşim noktasıdır, kablo +Z ucundan çıkar.
function hdmiPts(w, h, c) {
  return [
    [-w / 2, h / 2], [w / 2, h / 2], [w / 2, -h / 2 + c],
    [w / 2 - c * 1.5, -h / 2], [-w / 2 + c * 1.5, -h / 2], [-w / 2, -h / 2 + c],
  ];
}

function buildHDMIPlug() {
  const g = new THREE.Group();
  // Altın kaplama yamuk metal uç
  const tipGeo = extrude(polyShape(hdmiPts(1.36, 0.43, 0.12)), 1.05, 0, 2);
  add(g, tipGeo, M.gold, [0, 0, -1.05]);
  // Uç içi koyu oyuk + pin çizgisi
  add(g, G.box(1.06, 0.22, 0.06), mat('#0d0f12', 0.8), [0, 0.02, -1.04]);
  add(g, G.box(0.92, 0.06, 0.08), M.copper, [0, 0.02, -1.03]);
  // Kilit çentikleri (üst yüzey)
  add(g, G.box(0.22, 0.04, 0.26), M.nickel, [-0.36, 0.22, -0.55]);
  add(g, G.box(0.22, 0.04, 0.26), M.nickel, [0.36, 0.22, -0.55]);
  // Kalıplı siyah tutamak gövde + tutma olukları
  add(g, G.rbox(2.0, 0.92, 2.25, 0.14), M.blackPlastic, [0, 0, 1.12]);
  for (let i = 0; i < 4; i++) {
    add(g, G.box(1.65, 0.96, 0.14), M.darkGray, [0, 0, 0.65 + i * 0.34]);
  }
  // Kablo bükülme koruyucu (strain relief)
  add(g, G.cyl(0.32, 0.44, 0.95, 16), M.rubber, [0, 0, 2.7], [PI / 2, 0, 0]);
  g.userData.tailLocal = new THREE.Vector3(0, 0, 3.15);
  return g;
}

function buildUSBAPlug() {
  const g = new THREE.Group();
  // Metal USB-A kılıf
  const shell = rrectShape(1.2, 0.46, 0.03);
  shell.holes = [rrectPath(1.06, 0.34, 0.02)];
  add(g, extrude(shell, 1.18, 0, 2), M.nickel, [0, 0, -1.18]);
  // İç koyu boşluk + mavi/beyaz dil + altın kontaklar
  add(g, G.box(1.06, 0.34, 0.04), mat('#090b0d', 0.85), [0, 0, -0.08]);
  add(g, G.box(0.96, 0.14, 1.04), mat(PC99.usb3, 0.35), [0, -0.07, -0.62]);
  add(g, arrayGeo(G.box(0.09, 0.02, 0.55), [-0.32, -0.11, 0.11, 0.32].map(x => [x, 0.01, -0.75])), M.gold);
  // İki karakteristik kare kilit penceresi (üst ve alt)
  for (const sx of [-0.28, 0.28]) {
    add(g, G.box(0.22, 0.03, 0.24), mat('#111', 0.9), [sx, 0.23, -0.58]);
    add(g, G.box(0.22, 0.03, 0.24), mat('#111', 0.9), [sx, -0.23, -0.58]);
  }
  // Tutamak gövde + USB kabartma şeridi
  add(g, G.rbox(1.62, 0.86, 2.2, 0.12), M.blackPlastic, [0, 0, 1.1]);
  add(g, G.box(1.3, 0.9, 0.18), mat('#2d3748', 0.45), [0, 0, 0.55]);
  add(g, G.cyl(0.24, 0.36, 0.85, 16), M.rubber, [0, 0, 2.6], [PI / 2, 0, 0]);
  g.userData.tailLocal = new THREE.Vector3(0, 0, 3.0);
  return g;
}

function buildAudioJackPlug() {
  const g = new THREE.Group();
  // 3,5 mm TRS altın jak ucu (tip-ring-sleeve + 2 siyah yalıtkan halka)
  add(g, G.cyl(0.16, 0.16, 1.35, 20), M.gold, [0, 0, -0.72], [PI / 2, 0, 0]);
  add(g, G.sphere(0.17, 16), M.gold, [0, 0, -1.42]);
  // Yalıtkan halkalar
  add(g, G.cyl(0.165, 0.165, 0.09, 20), M.matteBlack, [0, 0, -0.82], [PI / 2, 0, 0]);
  add(g, G.cyl(0.165, 0.165, 0.09, 20), M.matteBlack, [0, 0, -1.12], [PI / 2, 0, 0]);
  // Kademeli metal boyun + yeşil halka + tırtıklı gövde
  add(g, G.cyl(0.28, 0.28, 0.28, 20), M.nickel, [0, 0, 0.12], [PI / 2, 0, 0]);
  add(g, G.cyl(0.42, 0.42, 0.18, 20), mat(PC99.lineOut, 0.35), [0, 0, 0.35], [PI / 2, 0, 0]);
  add(g, G.cyl(0.42, 0.4, 1.65, 20), M.anodizedBlack, [0, 0, 1.25], [PI / 2, 0, 0]);
  add(g, G.cyl(0.2, 0.32, 0.8, 16), M.rubber, [0, 0, 2.45], [PI / 2, 0, 0]);
  g.userData.tailLocal = new THREE.Vector3(0, 0, 2.85);
  return g;
}

function buildRJ45Plug() {
  const g = new THREE.Group();
  const clear = physMat('rj45_clear', { color: '#d8eeff', roughness: 0.12, metalness: 0, transparent: true, opacity: 0.58, clearcoat: 1 });
  // Yarı saydam polikarbonat RJ45 gövde
  add(g, G.rbox(1.14, 0.8, 1.5, 0.06), clear, [0, 0, -0.45]);
  // 8 altın pin
  add(g, arrayGeo(G.box(0.055, 0.16, 0.42), [...Array(8)].map((_, i) => [(i - 3.5) * 0.105, 0.36, -0.92])), M.gold);
  // İç renkli teller (turuncu, yeşil, mavi, kahve)
  const wires = ['#f97316', '#f8fafc', '#22c55e', '#3b82f6', '#a16207'];
  wires.forEach((c, i) => {
    add(g, G.cyl(0.055, 0.055, 0.95, 8), mat(c, 0.5), [(i - 2) * 0.16, 0, -0.35], [PI / 2, 0, 0]);
  });
  // Alt kilit tırnağı (mandal)
  add(g, G.box(0.36, 0.1, 1.15), clear, [0, -0.46, -0.15], [0.22, 0, 0]);
  // Mavi kauçuk koruyucu kılıf
  add(g, G.rbox(1.24, 0.92, 1.35, 0.14), mat('#2563eb', 0.48), [0, 0, 0.95]);
  add(g, G.cyl(0.3, 0.44, 0.95, 16), mat('#1d4ed8', 0.5), [0, 0, 2.05], [PI / 2, 0, 0]);
  g.userData.tailLocal = new THREE.Vector3(0, 0, 2.5);
  return g;
}

function buildSATAPlug() {
  const g = new THREE.Group();
  // L-şekilli siyah SATA fişi + gümüş kilit klipsi (uç -1.05'e uzanır)
  add(g, G.rbox(1.38, 0.62, 2.05, 0.08), M.blackPlastic, [0, 0, -0.02]);
  // Ön L oyuğu ve altın pinler
  add(g, G.box(1.06, 0.24, 0.1), mat('#07080a', 0.9), [0, 0.02, -1.05]);
  add(g, G.box(0.18, 0.36, 0.12), mat('#07080a', 0.9), [0.44, -0.06, -1.05]);
  add(g, G.box(0.88, 0.04, 0.12), M.gold, [-0.04, 0.02, -1.05]);
  // Üst gümüş metal klips
  add(g, G.box(0.55, 0.06, 0.95), M.steel, [0, 0.33, -0.15]);
  // Kırmızı yassı kablo boğazı
  add(g, G.rbox(1.05, 0.24, 0.85, 0.05), M.redPlastic, [0, 0, 1.4]);
  g.userData.tailLocal = new THREE.Vector3(0, 0, 1.85);
  return g;
}

// ================================================================ 3B Çevre Birimleri
function buildMonitor() {
  const g = new THREE.Group();
  // Masa standı tabanı + boyun
  add(g, G.rbox(9.5, 0.42, 6.2, 0.16), M.gunmetal, [0, 0.21, 0]);
  add(g, G.rbox(1.9, 6.8, 1.1, 0.15), M.aluminumDark, [0, 3.6, -1.3], [-0.08, 0, 0]);
  // Monitör gövdesi (ekran sola/kameraya doğru dönük)
  const panel = group(g, [0, 9.6, -0.4]);
  add(panel, G.rbox(16.6, 10.4, 0.95, 0.24), M.anodizedBlack, [0, 0, 0]);
  // Arka kabartma + VESA
  add(panel, G.rbox(9.5, 5.8, 0.55, 0.2), M.darkGray, [0, -0.4, -0.6]);
  // Ekran yüzeyi (off/on geçişi için referans saklanır)
  const offMat = new THREE.MeshStandardMaterial({ map: monitorScreenTex('off'), roughness: 0.22, emissive: '#1e3a5f', emissiveMap: monitorScreenTex('off'), emissiveIntensity: 0.5 });
  const onMat = new THREE.MeshStandardMaterial({ map: monitorScreenTex('win11'), roughness: 0.18, emissive: '#ffffff', emissiveMap: monitorScreenTex('win11'), emissiveIntensity: 0.65 });
  const screen = add(panel, G.plane(15.5, 9.2), offMat, [0, 0.1, 0.49], null, { cast: false });
  // Güç LED'i
  const ledOff = led('#f59e0b', 1.6);
  const ledOn = led('#22c55e', 2.4);
  const powerLed = add(panel, G.box(0.55, 0.14, 0.08), ledOff, [6.6, -4.85, 0.48], null, { cast: false });
  g.userData.setPowered = (on) => {
    screen.material = on ? onMat : offMat;
    powerLed.material = on ? ledOn : ledOff;
  };
  g.userData.cableExit = new THREE.Vector3(-4.2, 6.4, -1.2);
  return g;
}

function buildHeadphones() {
  const g = new THREE.Group();
  const body = group(g, [0, 2.3, 0], [0.22, -0.4, 0.12]);
  // Taç (headband)
  add(body, G.torus(4.2, 0.42, 14, 36, PI * 1.05), M.anodizedBlack, [0, 0.4, 0], [0, 0, -0.08]);
  add(body, G.torus(3.92, 0.22, 10, 28, PI * 0.72), M.darkGray, [0, 0.32, 0], [0, 0, 0.42]);
  // Sol & sağ kulak kapakları + yumuşak yastıklar
  for (const sx of [-1, 1]) {
    add(body, G.box(0.32, 1.7, 0.55), M.aluminum, [sx * 4.18, -0.35, 0], [0, 0, sx * -0.1]);
    add(body, G.cyl(2.05, 2.15, 1.35, 28), M.anodizedBlack, [sx * 3.75, -1.75, 0], [0, 0, PI / 2]);
    add(body, G.cyl(1.45, 1.45, 0.18, 28), M.gunmetal, [sx * 4.46, -1.75, 0], [0, 0, PI / 2]);
    add(body, G.torus(1.55, 0.55, 14, 28), mat('#24272c', 0.75), [sx * 3.05, -1.75, 0], [0, PI / 2, 0]);
  }
  // Yeşil ses halkası aksanı
  add(body, G.torus(1.48, 0.08, 8, 28), mat(PC99.lineOut, 0.35), [-4.48, -1.75, 0], [0, PI / 2, 0]);
  g.userData.cableExit = new THREE.Vector3(-2.6, 0.9, 1.2);
  return g;
}

function buildMouse() {
  const g = new THREE.Group();
  // Ergonomik fare gövdesi
  const hull = add(g, G.sphere(2.6, 28), M.anodizedBlack, [0, 0.95, 0]);
  hull.scale.set(0.95, 0.56, 1.48);
  // Alt taban
  add(g, G.rbox(4.4, 0.42, 6.8, 0.18), M.matteBlack, [0, 0.22, 0]);
  // Sol / sağ tuş ayrım çizgisi ve orta çizgi
  add(g, G.box(0.08, 0.08, 3.1), M.gunmetal, [0, 2.18, -1.65], [0.22, 0, 0]);
  add(g, G.box(4.35, 0.08, 0.1), M.gunmetal, [0, 2.28, -0.05]);
  // Kaydırma tekerleği (scroll wheel)
  const wheel = add(g, G.cyl(0.46, 0.46, 0.38, 20), M.rubber, [0, 2.08, -1.85], [0, 0, PI / 2]);
  add(g, G.cyl(0.32, 0.32, 0.4, 16), M.aluminum, [0, 2.08, -1.85], [0, 0, PI / 2]);
  // Alt optik sensör kırmızı ışıltı
  const glow = add(g, G.plane(2.4, 2.4), led('#ef4444', 1.4), [0, 0.04, 0.3], [-PI / 2, 0, 0], { cast: false });
  glow.material.transparent = true;
  glow.material.opacity = 0.28;
  g.userData.wheel = wheel;
  g.userData.cableExit = new THREE.Vector3(0, 0.55, -3.55);
  return g;
}

function buildRouter() {
  const g = new THREE.Group();
  add(g, G.rbox(8.8, 1.65, 5.4, 0.25), M.anodizedBlack, [0, 0.85, 0]);
  add(g, G.rbox(8.4, 0.24, 5.0, 0.12), M.gunmetal, [0, 1.68, 0]);
  // Çift Wi-Fi anteni
  for (const sx of [-3.3, 3.3]) {
    add(g, G.cyl(0.2, 0.24, 5.8, 14), M.matteBlack, [sx, 4.1, -2.1], [-0.14, 0, sx * -0.04]);
  }
  // Ön durum LED'leri
  const leds = [];
  ['#22c55e', '#38bdf8', '#22c55e', '#f59e0b'].forEach((c, i) => {
    leds.push(add(g, G.box(0.42, 0.16, 0.08), led(c, 1.8), [-2.4 + i * 1.1, 0.9, 2.71], null, { cast: false }));
  });
  g.userData.leds = leds;
  g.userData.cableExit = new THREE.Vector3(-4.4, 0.7, 0.4);
  return g;
}

function buildPrinter() {
  const g = new THREE.Group();
  // Ana yazıcı gövdesi (iki tonlu)
  add(g, G.rbox(12.2, 4.8, 8.6, 0.45), M.whitePlastic, [0, 2.4, 0]);
  add(g, G.rbox(12.3, 1.35, 8.7, 0.22), M.darkGray, [0, 4.35, 0]);
  // Arka kâğıt tepsisi + beyaz A4 kâğıt
  add(g, G.rbox(7.8, 4.6, 0.35, 0.1), M.darkGray, [0, 6.2, -2.8], [-0.28, 0, 0]);
  add(g, G.box(6.6, 4.4, 0.12), mat('#ffffff', 0.7), [0, 6.3, -2.55], [-0.28, 0, 0]);
  // Ön çıkış yuvası + çıkan basılı kâğıt
  add(g, G.box(7.6, 1.2, 0.4), mat('#0f1318', 0.9), [0, 1.9, 4.15]);
  add(g, G.rbox(7.8, 0.22, 3.2, 0.06), M.darkGray, [0, 1.25, 5.4]);
  add(g, G.box(6.4, 0.08, 3.4), mat('#fafafa', 0.7), [0, 1.42, 5.2]);
  // Kontrol düğmeleri ve durum ışığı
  add(g, G.cyl(0.32, 0.32, 0.14, 16), led('#22c55e', 1.8), [4.5, 5.05, 2.4]);
  add(g, G.cyl(0.28, 0.28, 0.14, 16), M.silverPlastic, [3.5, 5.05, 2.4]);
  g.userData.cableExit = new THREE.Vector3(-6.1, 1.3, -0.5);
  return g;
}

// ================================================================ 3B Kasa Arka Paneli ve Portlar
function buildPortMesh(name) {
  const g = new THREE.Group();
  let core;
  if (name === 'HDMI') {
    core = hdmi('hdmi');
    core.rotation.y = PI;
  } else if (name === 'USB-A') {
    core = usbA(PC99.usb3, 1, 'usb3');
    core.rotation.y = PI;
  } else if (name === 'Ethernet') {
    core = rj45('rj45', { shield: true, leds: true });
    core.rotation.y = PI;
  } else if (name === 'Ses çıkışı') {
    core = audio([PC99.lineOut], 'audio', { housing: '#1b2026' });
    core.rotation.y = PI;
  } else if (name === 'SATA') {
    core = new THREE.Group();
    add(core, G.rbox(1.55, 0.82, 0.95, 0.06), M.redPlastic, [0, 0, -0.35]);
    add(core, G.box(1.18, 0.32, 0.22), mat('#07080a', 0.9), [0, 0.02, 0.08]);
    add(core, G.box(0.22, 0.44, 0.22), mat('#07080a', 0.9), [0.48, -0.06, 0.08]);
    add(core, G.box(0.92, 0.05, 0.16), M.gold, [-0.04, 0.02, 0.12]);
  }
  if (core) {
    core.scale.setScalar(2.35);
    g.add(core);
  }
  return g;
}

function buildCasePanelScene(root, device, correctPort, options) {
  // Kasa gövdesi (arka panel kameraya +Z yönünde bakar)
  const pcCase = group(root, [-2.5, 0, -8.5]);
  add(pcCase, G.rbox(24, 21, 12, 0.55), M.blackSteel, [0, 10.5, -6]);
  // Kasa ayakları
  for (const sx of [-9.5, 9.5]) for (const sz of [-10, -2]) {
    add(pcCase, G.cyl(1.1, 1.25, 0.7, 16), M.rubber, [sx, 0.35, sz]);
  }
  // Arka havalandırma ızgarası (sol üst)
  add(pcCase, G.rbox(5.6, 5.6, 0.2, 0.2), mat('#111418', 0.8), [-7.8, 15.8, 0.02]);
  // Fırçalanmış çelik I/O kalkanı
  add(pcCase, G.rbox(21.4, 7.6, 0.25, 0.18), M.steel, [0, 8.2, 0.04]);
  // PSU alt bölme detayı
  add(pcCase, G.rbox(12.0, 3.2, 0.25, 0.14), M.matteBlack, [-4.2, 2.6, 0.04]);
  // Gövde yan şerit ışığı
  add(pcCase, G.box(0.18, 17, 0.18), led('#38bdf8', 1.4), [-11.95, 10.5, -0.1]);

  // 3 hedef port (eşit aralıklı, büyük ve tıklanabilir)
  const slots = [];
  const xs = [-6.8, 0, 6.8];
  options.forEach((optName, i) => {
    const slotGroup = group(pcCase, [xs[i], 8.4, 0.22]);
    const portObj = buildPortMesh(optName);
    slotGroup.add(portObj);

    // Etkileşimli 3B çerçeve halkası (hover / seçili vurgusu)
    const ringMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 0.35,
      roughness: 0.3, transparent: true, opacity: 0.42,
    });
    const frameShape = rrectShape(5.2, 4.2, 0.45);
    frameShape.holes = [rrectPath(4.55, 3.55, 0.32)];
    const ring = add(slotGroup, extrude(frameShape, 0.12, 0, 2), ringMat, [0, 0, 0.06], null, { cast: false });

    // Port altında numara rozeti (1, 2, 3)
    const badge = add(slotGroup, G.plane(1.6, 0.9),
      new THREE.MeshBasicMaterial({ map: portPlaqueTex(String(i + 1), '#38bdf8') }),
      [0, -2.85, 0.18], null, { cast: false });

    // Görünmez tıklama alanı (raycast kolaylığı)
    const hit = add(slotGroup, G.box(5.6, 4.8, 2.2),
      new THREE.MeshBasicMaterial({ visible: false }), [0, 0, 0.7], null, { cast: false, receive: false });
    hit.userData.optionName = optName;

    const worldMouth = new THREE.Vector3();
    slotGroup.updateWorldMatrix(true, false);
    slotGroup.getWorldPosition(worldMouth);

    slots.push({
      name: optName,
      group: slotGroup,
      ring,
      ringMat,
      badge,
      hit,
      mouth: worldMouth.clone(),
      approachPos: worldMouth.clone().add(new THREE.Vector3(0, 0, 4.8)),
      seatedPos: worldMouth.clone().add(new THREE.Vector3(0, 0, 1.35)),
      wrongPos: worldMouth.clone().add(new THREE.Vector3(0, 0, 2.75)),
    });
  });

  // Çevre birimi + gerçekçi 3B kablo fişi
  let peripheral = null;
  let plug = null;
  let cableColor = '#1b1f26';
  let cableRadius = 0.24;

  if (device.includes('HDMI')) {
    peripheral = buildMonitor();
    peripheral.position.set(14.8, 0, 2.2);
    peripheral.rotation.y = -0.45;
    plug = buildHDMIPlug();
    cableColor = '#16191f';
    cableRadius = 0.27;
  } else if (device.includes('Kulaklık')) {
    peripheral = buildHeadphones();
    peripheral.position.set(13.2, 0, 5.2);
    plug = buildAudioJackPlug();
    cableColor = '#1f2937';
    cableRadius = 0.16;
  } else if (device.includes('fare')) {
    peripheral = buildMouse();
    peripheral.position.set(11.8, 0, 6.4);
    peripheral.rotation.y = -0.25;
    plug = buildUSBAPlug();
    cableColor = '#17191d';
    cableRadius = 0.18;
  } else if (device.includes('Ağ kablosu')) {
    peripheral = buildRouter();
    peripheral.position.set(14.2, 0, 3.2);
    peripheral.rotation.y = -0.35;
    plug = buildRJ45Plug();
    cableColor = '#2563eb';
    cableRadius = 0.25;
  } else if (device.includes('SSD')) {
    peripheral = buildSSD25({ label: 'NOVATRON', capacity: '512 GB' });
    peripheral.scale.setScalar(1.25);
    peripheral.position.set(11.6, 0.02, 5.2);
    peripheral.rotation.y = -0.45;
    peripheral.userData.cableExit = new THREE.Vector3(-1.9, 0.35, -5.1);
    plug = buildSATAPlug();
    cableColor = '#dc2626';
    cableRadius = 0.22;
  } else if (device.includes('yazıcı')) {
    peripheral = buildPrinter();
    peripheral.position.set(14.4, 0, 2.8);
    peripheral.rotation.y = -0.38;
    plug = buildUSBAPlug();
    cableColor = '#334155';
    cableRadius = 0.22;
  }

  root.add(peripheral);
  plug.scale.setScalar(1.75);
  const readyPos = new THREE.Vector3(-1.5, 4.2, 5.4);
  plug.position.copy(readyPos);
  plug.rotation.set(0.18, -0.22, 0);
  root.add(plug);

  // Esnek 3B kablo (CatmullRomCurve3 ile gerçek zamanlı güncellenir)
  const cableMat = mat(cableColor, 0.62, 0.05);
  let cableMesh = null;
  peripheral.updateWorldMatrix(true, true);
  const cableStart = peripheral.userData.cableExit.clone().applyMatrix4(peripheral.matrixWorld);

  function updateCable() {
    plug.updateWorldMatrix(true, false);
    const tail = plug.userData.tailLocal.clone().applyMatrix4(plug.matrixWorld);
    const mid1 = cableStart.clone().lerp(tail, 0.35);
    mid1.y = Math.max(0.55, Math.min(mid1.y, 2.2));
    mid1.z += 2.6;
    const mid2 = cableStart.clone().lerp(tail, 0.72);
    mid2.y = Math.max(0.9, tail.y * 0.52);
    mid2.z += 2.2;
    const curve = new THREE.CatmullRomCurve3([cableStart, mid1, mid2, tail]);
    const geo = new THREE.TubeGeometry(curve, 28, cableRadius, 10, false);
    if (cableMesh) {
      cableMesh.geometry.dispose();
      cableMesh.geometry = geo;
    } else {
      cableMesh = new THREE.Mesh(geo, cableMat);
      cableMesh.castShadow = true;
      root.add(cableMesh);
    }
  }
  updateCable();

  return {
    slots,
    cameraPos: new THREE.Vector3(2.8, 13.5, 24.5),
    cameraTarget: new THREE.Vector3(2.4, 6.2, -1.5),
    zoomPos: new THREE.Vector3(-2.5, 9.8, 9.5),
    zoomTarget: new THREE.Vector3(-2.5, 8.2, -8.2),
    onStateChange(chosen, progress, time) {
      if (!chosen) {
        // Bekleme durumunda fiş hafifçe süzülür
        plug.position.set(readyPos.x, readyPos.y + Math.sin(time * 2.2) * 0.25, readyPos.z);
        plug.rotation.set(0.16, -0.22 + Math.sin(time * 1.4) * 0.08, 0);
        peripheral.userData.setPowered?.(false);
      } else {
        const slot = slots.find(s => s.name === chosen);
        const isRight = chosen === correctPort;
        const targetEnd = isRight ? slot.seatedPos : slot.wrongPos;
        if (progress < 0.55) {
          const t = easeOut(progress / 0.55);
          plug.position.lerpVectors(readyPos, slot.approachPos, t);
          plug.rotation.set(THREE.MathUtils.lerp(0.16, 0, t), THREE.MathUtils.lerp(-0.22, 0, t), 0);
        } else {
          const t = easeOut((progress - 0.55) / 0.45);
          plug.position.lerpVectors(slot.approachPos, targetEnd, t);
          plug.rotation.set(0, 0, isRight ? 0 : Math.sin(t * PI * 3) * 0.08);
        }
        peripheral.userData.setPowered?.(isRight && progress > 0.85);
      }
      updateCable();
    },
  };
}

// ================================================================ 3B Kasa İçi · Anakart Sahnesi
function buildMotherboardScene(root, device, correctPort, options) {
  const board = group(root, [0, 0.4, -1.0]);
  const pcb = pcbTex('hw3d_mobo', { w: 28, h: 22, ppc: 32, base: '#15251e', trace: '#254a39', density: 1.1 });
  add(board, G.rbox(28, 0.35, 22, 0.12), texMat(pcb, { rough: 0.48 }), [0, 0.18, 0]);
  // VRM soğutucular ve yonga seti
  add(board, G.rbox(3.0, 2.2, 9.5, 0.15), M.gunmetal, [-11.5, 1.35, -3.5]);
  add(board, G.rbox(9.5, 1.9, 2.6, 0.15), M.gunmetal, [-5.5, 1.2, -9.2]);
  add(board, G.rbox(4.8, 0.9, 4.8, 0.14), M.anodizedBlack, [8.5, 0.8, 5.8]);
  // Kapasitörler
  add(board, arrayGeo(G.cyl(0.38, 0.38, 0.95, 14), [[-8.6, 0.82, -5.5], [-8.6, 0.82, -4.1], [-8.6, 0.82, -2.7], [-8.6, 0.82, -1.3]]), M.capTop);

  // Slot pozisyonları (options sırasına göre 3 net bölge)
  const layout = [
    { x: -4.2, z: -1.6 },
    { x: 4.5, z: -1.6 },
    { x: 10.6, z: -1.6 },
  ];
  const slots = [];

  options.forEach((optName, i) => {
    const pos = layout[i];
    const sg = group(board, [pos.x, 0.36, pos.z]);
    let fw = 6.4, fd = 6.4;

    if (optName === 'İşlemci soketi') {
      fw = 7.4; fd = 7.4;
      add(sg, G.box(5.2, 0.38, 5.2), M.matteBlack, [0, 0.19, 0]);
      add(sg, G.plane(4.1, 4.1), texMat(lgaPinGridTex(), { rough: 0.35, metal: 0.6 }), [0, 0.39, 0], [-PI / 2, 0, 0], { cast: false });
      const plate = rrectShape(5.7, 5.7, 0.25);
      plate.holes = [rrectPath(3.9, 4.2, 0.2)];
      add(sg, extrude(plate, 0.08, 0, 2), M.nickel, [0, 0.72, 0], [-PI / 2, 0, 0]);
      // Soket mandal kolu
      add(sg, G.cyl(0.08, 0.08, 6.2, 10), M.nickel, [3.2, 0.45, 0], [PI / 2, 0, 0]);
      add(sg, G.box(0.18, 0.18, 1.0), M.nickel, [3.2, 0.45, 3.4]);
    } else if (optName === 'RAM yuvası') {
      fw = 3.2; fd = 15.2;
      const rs = ramSlot(sg, { x: 0, z: 0, type: 'ddr5', color: '#1b1e23', latch: '#e2e8f0' });
      rs.position.set(0, 0, 0);
      rs.rotation.y = PI / 2;
    } else if (optName === 'SATA') {
      fw = 4.2; fd = 5.4;
      for (const dz of [-1.2, 1.2]) {
        add(sg, G.rbox(1.9, 1.15, 1.15, 0.06), M.redPlastic, [0, 0.58, dz]);
        add(sg, G.box(1.42, 0.08, 0.38), mat('#07080a', 0.9), [0, 1.18, dz]);
        add(sg, G.box(0.28, 0.08, 0.62), mat('#07080a', 0.9), [0.55, 1.18, dz + 0.12]);
      }
    }

    const ringMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 0.4,
      roughness: 0.3, transparent: true, opacity: 0.45,
    });
    const frame = rrectShape(fw + 0.8, fd + 0.8, 0.35);
    frame.holes = [rrectPath(fw + 0.1, fd + 0.1, 0.22)];
    const ring = add(sg, extrude(frame, 0.1, 0, 2), ringMat, [0, 0.14, 0], [-PI / 2, 0, 0], { cast: false });

    add(sg, G.plane(1.8, 1.0),
      new THREE.MeshBasicMaterial({ map: portPlaqueTex(String(i + 1), '#38bdf8') }),
      [0, 0.16, fd / 2 + 1.5], [-PI / 2, 0, 0], { cast: false });

    const hit = add(sg, G.box(fw + 1.0, 3.0, fd + 1.0),
      new THREE.MeshBasicMaterial({ visible: false }), [0, 1.2, 0], null, { cast: false, receive: false });
    hit.userData.optionName = optName;

    sg.updateWorldMatrix(true, false);
    const wp = new THREE.Vector3();
    sg.getWorldPosition(wp);
    slots.push({
      name: optName,
      group: sg,
      ring,
      ringMat,
      hit,
      approachPos: wp.clone().add(new THREE.Vector3(0, 5.2, 0)),
      seatedPos: wp.clone().add(new THREE.Vector3(0, optName === 'RAM yuvası' ? 0.48 : 0.12, 0)),
      wrongPos: wp.clone().add(new THREE.Vector3(0, 2.2, 0)),
    });
  });

  // Takılacak 3B donanım parçası (RAM veya CPU)
  let part;
  let readyRot;
  if (device.includes('Bellek')) {
    part = buildRAM('ddr5', { heatspreader: true, rgb: '#38bdf8', capacity: '16 GB' });
    readyRot = new THREE.Euler(0.12, PI / 2 - 0.25, 0);
  } else {
    part = buildCPU('am5');
    part.scale.setScalar(1.08);
    readyRot = new THREE.Euler(0.28, 0.2, 0);
  }
  const readyPos = new THREE.Vector3(0, 8.2, 6.2);
  part.position.copy(readyPos);
  part.rotation.copy(readyRot);
  root.add(part);

  return {
    slots,
    cameraPos: new THREE.Vector3(1.5, 22.5, 22.5),
    cameraTarget: new THREE.Vector3(1.5, 1.5, -0.5),
    zoomPos: new THREE.Vector3(1.5, 12.5, 11.5),
    zoomTarget: new THREE.Vector3(1.5, 1.0, -1.2),
    onStateChange(chosen, progress, time) {
      if (!chosen) {
        part.position.set(readyPos.x, readyPos.y + Math.sin(time * 2.2) * 0.3, readyPos.z);
        part.rotation.set(readyRot.x, readyRot.y + Math.sin(time * 1.1) * 0.14, 0);
      } else {
        const slot = slots.find(s => s.name === chosen);
        const isRight = chosen === correctPort;
        const endPos = isRight ? slot.seatedPos : slot.wrongPos;
        const targetRotY = device.includes('Bellek') ? PI / 2 : 0;
        if (progress < 0.55) {
          const t = easeOut(progress / 0.55);
          part.position.lerpVectors(readyPos, slot.approachPos, t);
          part.rotation.set(THREE.MathUtils.lerp(readyRot.x, 0, t), THREE.MathUtils.lerp(readyRot.y, targetRotY, t), 0);
        } else {
          const t = easeOut((progress - 0.55) / 0.45);
          part.position.lerpVectors(slot.approachPos, endPos, t);
          part.rotation.set(0, targetRotY, isRight ? 0 : Math.sin(t * PI * 3) * 0.08);
        }
      }
    },
  };
}

// ================================================================ 3B Yazılım / Donanım Masaüstü Sahnesi
function buildSoftwareScene(root, device, correctPort, options) {
  const isWord = device.includes('Word');
  // 3B masaüstü bilgisayar (monitör + kasa + klavye)
  const mon = buildMonitor();
  mon.position.set(0, 0, -6.2);
  mon.userData.setPowered?.(true);
  root.add(mon);
  const screenTex = monitorScreenTex(isWord ? 'word' : 'win11');
  const scrMat = new THREE.MeshStandardMaterial({ map: screenTex, roughness: 0.18, emissive: '#ffffff', emissiveMap: screenTex, emissiveIntensity: 0.6 });
  mon.traverse(o => { if (o.isMesh && o.geometry.type === 'PlaneGeometry') o.material = scrMat; });

  // Mini kasa ve klavye
  add(root, G.rbox(4.8, 10.6, 8.8, 0.3), M.blackSteel, [-12.2, 5.3, -6.8]);
  add(root, G.box(0.2, 8.4, 0.2), led('#38bdf8', 1.6), [-10.0, 5.3, -2.4]);
  add(root, G.rbox(11.6, 0.55, 4.0, 0.15), M.anodizedBlack, [0, 0.28, -1.2]);

  // 3 adet 3B kategori kaidesi
  const slots = [];
  const xs = [-8.4, 0, 8.4];
  const accents = { 'Sistem yazılımı': '#38bdf8', 'Uygulama yazılımı': '#a855f7', 'Donanım': '#f59e0b' };

  options.forEach((optName, i) => {
    const col = accents[optName] || '#38bdf8';
    const sg = group(root, [xs[i], 0, 6.2]);
    add(sg, G.rbox(6.4, 0.85, 5.2, 0.22), M.anodizedBlack, [0, 0.42, 0]);
    // Kategoriye özgü 3B simge heykeli
    const iconGroup = group(sg, [0, 2.35, -0.3]);
    if (optName === 'Sistem yazılımı') {
      add(iconGroup, G.torus(1.15, 0.26, 12, 24), mat(col, 0.25, 0.65), [0, 0, 0]);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * PI * 2;
        add(iconGroup, G.box(0.42, 0.42, 0.36), mat(col, 0.25, 0.65), [Math.cos(a) * 1.48, Math.sin(a) * 1.48, 0], [0, 0, a]);
      }
    } else if (optName === 'Uygulama yazılımı') {
      add(iconGroup, G.rbox(2.3, 2.7, 0.24, 0.1), mat(col, 0.3, 0.35), [-0.25, 0, -0.2]);
      add(iconGroup, G.rbox(2.3, 2.7, 0.24, 0.1), mat('#e2e8f0', 0.35, 0.2), [0.25, -0.1, 0.22]);
      add(iconGroup, G.box(1.4, 0.2, 0.08), mat(col, 0.4), [0.25, 0.5, 0.36]);
      add(iconGroup, G.box(1.4, 0.16, 0.08), M.gray, [0.25, 0.05, 0.36]);
      add(iconGroup, G.box(1.0, 0.16, 0.08), M.gray, [0.05, -0.35, 0.36]);
    } else {
      add(iconGroup, G.rbox(2.5, 0.45, 2.5, 0.1), M.pcbGreen, [0, 0, 0], [0.45, 0.3, 0]);
      add(iconGroup, G.rbox(1.6, 0.35, 1.6, 0.08), M.nickel, [0, 0.32, 0.12], [0.45, 0.3, 0]);
    }

    const ringMat = new THREE.MeshStandardMaterial({
      color: col, emissive: col, emissiveIntensity: 0.45, roughness: 0.3, transparent: true, opacity: 0.45,
    });
    const frame = rrectShape(6.8, 5.6, 0.35);
    frame.holes = [rrectPath(6.1, 4.9, 0.25)];
    const ring = add(sg, extrude(frame, 0.12, 0, 2), ringMat, [0, 0.9, 0], [-PI / 2, 0, 0], { cast: false });

    add(sg, G.plane(1.8, 0.95),
      new THREE.MeshBasicMaterial({ map: portPlaqueTex(String(i + 1), col) }),
      [0, 0.92, 2.05], [-PI / 2, 0, 0], { cast: false });

    const hit = add(sg, G.box(6.8, 4.6, 5.6),
      new THREE.MeshBasicMaterial({ visible: false }), [0, 2.2, 0], null, { cast: false, receive: false });
    hit.userData.optionName = optName;

    slots.push({ name: optName, group: sg, iconGroup, ring, ringMat, hit, pos: new THREE.Vector3(xs[i], 1.2, 6.2) });
  });

  // Seçilen kaideye uzanan 3B bağlantı ışını
  let beam = null;
  const beamMat = led('#38bdf8', 2.0);
  const beamStart = new THREE.Vector3(0, 9.2, -5.4);

  return {
    slots,
    cameraPos: new THREE.Vector3(0, 14.5, 24.5),
    cameraTarget: new THREE.Vector3(0, 4.5, -0.5),
    zoomPos: new THREE.Vector3(0, 10.5, 11.0),
    zoomTarget: new THREE.Vector3(0, 7.5, -6.0),
    onStateChange(chosen, progress, time) {
      slots.forEach((s, i) => {
        s.iconGroup.rotation.y = time * 0.7 + i;
        s.iconGroup.position.y = 2.35 + Math.sin(time * 2 + i) * 0.18;
      });
      if (chosen) {
        const slot = slots.find(s => s.name === chosen);
        const end = beamStart.clone().lerp(slot.pos.clone().add(new THREE.Vector3(0, 1.8, 0)), easeOut(progress));
        const curve = new THREE.CatmullRomCurve3([beamStart, new THREE.Vector3(end.x * 0.5, 7.5, 0.5), end]);
        const geo = new THREE.TubeGeometry(curve, 20, 0.18, 8, false);
        if (beam) { beam.geometry.dispose(); beam.geometry = geo; }
        else { beam = new THREE.Mesh(geo, beamMat); root.add(beam); }
      }
    },
  };
}

function easeOut(t) {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

// ================================================================ Etkileşimli 3B Sınav Görevi
export function hardware3DTask(title, [device, port], options) {
  const isBoard = options.includes('RAM yuvası') || options.includes('İşlemci soketi');
  const isSoft = options.includes('Sistem yazılımı');
  const introText = isSoft
    ? `Ekranda çalışan <b>${device}</b> örneğini inceleyin ve 3B sahnedeki doğru kategoriye bağlayın.`
    : isBoard
      ? `3B anakart üzerindeki 3 yuvayı inceleyin; <b>${device}</b> parçasını uyumlu yuvaya tıklayarak takın.`
      : `Önünüzdeki gerçek 3B <b>${device}</b> ucunu inceleyin; kasadaki 3 bağlantı noktasından uyumlu olana tıklayarak takın.`;

  return task(title, introText, '', [],
    'Konnektörün biçimini, pin/çentik yapısını ve kullanım amacını 3B sahneyi döndürerek karşılaştırın.', '',
    (rootEl, _, form) => {
      const card = form.closest('.at-kart');
      card.classList.add('hw3d-kart');
      const noteEl = form.querySelector('.at-not');
      if (noteEl) noteEl.hidden = true;

      const shuffled = options.slice().sort(() => Math.random() - 0.5);
      rootEl.innerHTML = `
        <div class="hw3d-wrap">
          <div class="hw3d-hud">
            <span class="hw3d-pill">🔌 <b>${device}</b></span>
            <div class="hw3d-cam">
              <button type="button" data-cam="zoom">🔍 Yakından bak</button>
              <button type="button" data-cam="reset">↺ Sıfırla</button>
            </div>
          </div>
          <div class="hw3d-stage">
            <canvas class="hw3d-canvas" aria-label="3B donanım bağlantı sahnesi"></canvas>
            <div class="hw3d-tip">Döndürmek için sürükleyin · Takmak için 3B yuvaya veya aşağıdan seçin</div>
          </div>
          <div class="hw3d-opts" role="radiogroup" aria-label="Bağlantı noktası seçenekleri">
            ${shuffled.map((opt, i) => `
              <button type="button" class="hw3d-opt" data-opt="${opt}" aria-pressed="false">
                <span class="hw3d-num">${i + 1}</span>
                <span class="hw3d-name">${opt}</span>
              </button>`).join('')}
          </div>
          <output class="hw3d-out">${device} → Bir bağlantı noktası seçin</output>
        </div>`;

      const canvas = rootEl.querySelector('.hw3d-canvas');
      const stageEl = rootEl.querySelector('.hw3d-stage');
      const out = rootEl.querySelector('.hw3d-out');
      const optBtns = [...rootEl.querySelectorAll('.hw3d-opt')];

      let choice = '';
      let animStart = 0;
      let hovered = '';
      let disposed = false;

      // WebGL + Three.js sahnesi
      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
      } catch {
        stageEl.innerHTML = '<div class="hw3d-fallback">3B görünüm bu tarayıcıda açılamadı; aşağıdaki 3 seçenekten devam edebilirsiniz.</div>';
        renderer = null;
      }

      let sceneApi = null;
      let scene, camera, controls, pmrem, envTex, ro;

      if (renderer) {
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowMap;

        scene = new THREE.Scene();
        scene.background = new THREE.Color('#16202c');
        pmrem = new THREE.PMREMGenerator(renderer);
        envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = envTex;
        scene.environmentIntensity = 0.65;

        camera = new THREE.PerspectiveCamera(36, 16 / 10, 0.5, 400);
        controls = new OrbitControls(camera, canvas);
        controls.enableDamping = true;
        controls.dampingFactor = 0.08;
        controls.minDistance = 7;
        controls.maxDistance = 48;
        controls.maxPolarAngle = PI * 0.48;

        // Stüdyo ışıkları
        scene.add(new THREE.HemisphereLight('#e8f2ff', '#2a2f3a', 0.65));
        const key = new THREE.DirectionalLight('#fff8ee', 1.75);
        key.position.set(-18, 28, 22);
        key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024);
        key.shadow.camera.left = -28; key.shadow.camera.right = 28;
        key.shadow.camera.top = 24; key.shadow.camera.bottom = -20;
        key.shadow.bias = -0.0005;
        scene.add(key);
        const fill = new THREE.DirectionalLight('#bfe0ff', 0.75);
        fill.position.set(22, 16, -12);
        scene.add(fill);
        const front = new THREE.DirectionalLight('#ffffff', 0.55);
        front.position.set(0, 8, 26);
        scene.add(front);

        // Çalışma masası yüzeyi
        const dTex = deskTex();
        dTex.repeat.set(6, 6);
        const floor = new THREE.Mesh(
          new THREE.PlaneGeometry(140, 140),
          new THREE.MeshStandardMaterial({ map: dTex, roughness: 0.85, metalness: 0.08 })
        );
        floor.rotation.x = -PI / 2;
        floor.receiveShadow = true;
        scene.add(floor);

        const content = new THREE.Group();
        scene.add(content);

        sceneApi = isSoft
          ? buildSoftwareScene(content, device, port, shuffled)
          : isBoard
            ? buildMotherboardScene(content, device, port, shuffled)
            : buildCasePanelScene(content, device, port, shuffled);

        camera.position.copy(sceneApi.cameraPos);
        controls.target.copy(sceneApi.cameraTarget);
        controls.update();

        // Kamera butonları
        rootEl.querySelector('[data-cam="zoom"]').onclick = () => {
          camera.position.copy(sceneApi.zoomPos);
          controls.target.copy(sceneApi.zoomTarget);
          controls.update();
        };
        rootEl.querySelector('[data-cam="reset"]').onclick = () => {
          camera.position.copy(sceneApi.cameraPos);
          controls.target.copy(sceneApi.cameraTarget);
          controls.update();
        };

        // 3B portlara doğrudan tıklama ve hover (raycasting)
        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();
        const hitMeshes = sceneApi.slots.map(s => s.hit);
        let downXY = null;

        const pickOption = (ev) => {
          const r = canvas.getBoundingClientRect();
          if (!r.width || !r.height) return '';
          pointer.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
          pointer.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
          raycaster.setFromCamera(pointer, camera);
          const hits = raycaster.intersectObjects(hitMeshes, false);
          return hits[0]?.object?.userData?.optionName || '';
        };

        canvas.addEventListener('pointerdown', (ev) => { downXY = [ev.clientX, ev.clientY]; });
        canvas.addEventListener('pointermove', (ev) => {
          hovered = pickOption(ev);
          canvas.style.cursor = hovered ? 'pointer' : 'grab';
        });
        canvas.addEventListener('pointerup', (ev) => {
          if (!downXY) return;
          const dist = Math.hypot(ev.clientX - downXY[0], ev.clientY - downXY[1]);
          downXY = null;
          if (dist > 6) return; // Kamera döndürme hareketi
          const opt = pickOption(ev);
          if (opt) selectOption(opt);
        });

        const resize = () => {
          if (disposed) return;
          const w = stageEl.clientWidth || 640;
          const h = stageEl.clientHeight || 360;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        resize();
        ro = new ResizeObserver(resize);
        ro.observe(stageEl);

        const cleanup = () => {
          if (disposed) return;
          disposed = true;
          ro?.disconnect();
          controls?.dispose();
          disposeTree(scene);
          envTex?.dispose();
          pmrem?.dispose();
          renderer?.dispose();
        };

        const t0 = performance.now();
        const tick = (now) => {
          if (disposed) return;
          if (!canvas.isConnected) { cleanup(); return; }
          const time = (now - t0) / 1000;
          const progress = choice ? Math.min(1, (now - animStart) / 680) : 0;

          // Port çerçeve ışıklarını güncelle
          for (const s of sceneApi.slots) {
            const isSel = s.name === choice;
            const isHov = s.name === hovered;
            s.ringMat.color.set(isSel ? '#22c55e' : isHov ? '#fde047' : '#38bdf8');
            s.ringMat.emissive.set(isSel ? '#22c55e' : isHov ? '#fde047' : '#38bdf8');
            s.ringMat.emissiveIntensity = isSel ? 1.5 : isHov ? 1.15 : 0.35 + Math.sin(time * 2.5) * 0.12;
            s.ringMat.opacity = isSel ? 0.95 : isHov ? 0.85 : 0.42;
          }

          sceneApi.onStateChange(choice, progress, time);
          controls.update();
          renderer.render(scene, camera);
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }

      function selectOption(opt) {
        if (form.querySelector('[type=submit]')?.disabled) return;
        choice = opt;
        animStart = performance.now();
        for (const b of optBtns) {
          const on = b.dataset.opt === opt;
          b.classList.toggle('on', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
        const alertEl = form.querySelector('.at-hata');
        if (alertEl) alertEl.textContent = '';
        out.textContent = `${device} → ${opt}`;
      }

      for (const b of optBtns) {
        b.onclick = () => selectOption(b.dataset.opt);
      }

      return () => {
        if (!choice) return 'Önce 3B sahnedeki bir bağlantı noktasına tıklayın veya aşağıdan seçin.';
        if (choice === port) return '';
        return `${device} bu noktaya (${choice}) tam oturmadı; konnektörün biçimini ve port yapısını tekrar inceleyin.`;
      };
    }
  );
}
