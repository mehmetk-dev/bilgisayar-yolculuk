// 4. hafta uygulama sınavı: stüdyo kalitesinde 3B kablolar, çevre birimleri, ATX kasa arka paneli ve anakart sahnesi.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  G, add, group, extrude, polyShape, polyPath, rrectShape, rrectPath,
  arrayGeo, makeCurve, ribbonGeo, disposeTree,
} from '../../geom.js';
import { M, mat, texMat, led, physMat, PC99 } from '../../materials.js';
import { makeTex, pcbTex, brushedTex, sleeveTex, holeAlpha, rng } from '../../textures.js';
import { hdmi, usbA, rj45, audio, iecInlet, rocker } from '../../parts/ports.js';
import { buildRAM } from '../../parts/ram.js';
import { buildCPU } from '../../parts/cpu.js';
import { buildSSD25 } from '../../parts/drives.js';
import { finSink, chokes, caps, armorSink, expSlot, pinHeader } from '../../parts/board.js';
import { caseFan, fanGrille } from '../../parts/fan.js';
import { task } from './atolye.js';

const PI = Math.PI;
const FONT = '"DejaVu Sans", "Segoe UI", Arial, sans-serif';

// ================================================================ Prosedürel Dokular
function walnutDeskTex() {
  return makeTex('hw3d_walnut_col', 1024, 1024, (g, w, h) => {
    const r = rng(412);
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, '#2a1d14');
    gr.addColorStop(0.5, '#332318');
    gr.addColorStop(1, '#261a12');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    // Geniş ceviz lataları ve ince ek yerleri
    const planks = 6;
    const pw = h / planks;
    for (let p = 0; p < planks; p++) {
      const y0 = p * pw;
      const tone = (r() - 0.5) * 14;
      g.fillStyle = `rgba(${Math.round(52 + tone)},${Math.round(36 + tone * 0.7)},${Math.round(24 + tone * 0.5)},0.55)`;
      g.fillRect(0, y0, w, pw);
      // Ahşap damar lifleri
      for (let i = 0; i < 95; i++) {
        const yy = y0 + r() * pw;
        const amp = 2 + r() * 7;
        const freq = 0.004 + r() * 0.008;
        const ph = r() * PI * 2;
        const dark = r() < 0.62;
        g.strokeStyle = dark
          ? `rgba(18, 11, 7, ${0.14 + r() * 0.24})`
          : `rgba(98, 68, 44, ${0.08 + r() * 0.14})`;
        g.lineWidth = 0.8 + r() * 2.2;
        g.beginPath();
        for (let x = 0; x <= w; x += 24) {
          const y = yy + Math.sin(x * freq + ph) * amp;
          if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.stroke();
      }
      // İnce lata birleşim derzi
      g.fillStyle = 'rgba(10, 6, 4, 0.55)';
      g.fillRect(0, y0, w, 2);
      g.fillStyle = 'rgba(92, 66, 44, 0.12)';
      g.fillRect(0, y0 + 2, w, 1);
    }
    // İnce gözenek noktaları
    for (let i = 0; i < 1800; i++) {
      g.fillStyle = `rgba(12, 8, 5, ${0.08 + r() * 0.18})`;
      g.fillRect(r() * w, r() * h, 4 + r() * 14, 1);
    }
  }, { wrap: true });
}

function walnutRoughTex() {
  return makeTex('hw3d_walnut_rgh', 512, 512, (g, w, h) => {
    const r = rng(419);
    g.fillStyle = 'rgb(165,165,165)';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) {
      const v = 132 + Math.floor(r() * 68);
      g.fillStyle = `rgba(${v},${v},${v},0.45)`;
      g.fillRect(0, r() * h, w, 1 + r() * 3);
    }
  }, { srgb: false, wrap: true });
}

function esdMatTex() {
  return makeTex('hw3d_esd_mat', 1024, 640, (g, w, h) => {
    const r = rng(88);
    // Derin antistatik koyu arduvaz-lacivert yüzey
    const gr = g.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.5, w * 0.65);
    gr.addColorStop(0, '#222c39');
    gr.addColorStop(0.7, '#1a232e');
    gr.addColorStop(1, '#141b24');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    // İnce kauçuk mikro-doku
    for (let i = 0; i < 4200; i++) {
      const bright = r() > 0.5;
      g.fillStyle = bright ? `rgba(180,205,235,${r() * 0.032})` : `rgba(0,0,0,${r() * 0.055})`;
      g.fillRect(r() * w, r() * h, 2, 2);
    }

    // Teknik kılavuz ızgarası
    const pad = 42;
    g.strokeStyle = 'rgba(110, 158, 204, 0.08)';
    g.lineWidth = 1;
    for (let x = pad; x <= w - pad; x += 32) {
      g.beginPath(); g.moveTo(x, pad); g.lineTo(x, h - pad - 24); g.stroke();
    }
    for (let y = pad; y <= h - pad - 24; y += 32) {
      g.beginPath(); g.moveTo(pad, y); g.lineTo(w - pad, y); g.stroke();
    }
    // Köşe nişangah artıları
    g.strokeStyle = 'rgba(120, 182, 232, 0.22)';
    g.lineWidth = 1.5;
    for (const [cx, cy] of [[pad, pad], [w - pad, pad], [pad, h - pad - 24], [w - pad, h - pad - 24]]) {
      g.beginPath(); g.moveTo(cx - 10, cy); g.lineTo(cx + 10, cy); g.moveTo(cx, cy - 10); g.lineTo(cx, cy + 10); g.stroke();
    }

    // Alt kenar hassas santimetre cetveli
    const ry = h - 38;
    g.strokeStyle = 'rgba(130, 188, 232, 0.26)';
    g.beginPath(); g.moveTo(pad + 60, ry); g.lineTo(w - pad - 60, ry); g.stroke();
    let cm = 0;
    for (let x = pad + 60; x <= w - pad - 60; x += 16) {
      const major = cm % 5 === 0;
      g.beginPath(); g.moveTo(x, ry); g.lineTo(x, ry + (major ? 11 : 6)); g.stroke();
      if (major && cm > 0 && cm % 10 === 0) {
        g.fillStyle = 'rgba(155, 198, 232, 0.34)';
        g.font = `600 10px ${FONT}`;
        g.textAlign = 'center';
        g.fillText(`${cm}`, x, ry + 22);
      }
      cm++;
    }

    // Zarif antistatik etiket baskısı
    g.fillStyle = 'rgba(130, 182, 224, 0.28)';
    g.font = `700 12px ${FONT}`;
    g.textAlign = 'right';
    g.fillText('ESD SAFE · ANTİSTATİK ÇALIŞMA MATI', w - pad, pad - 14);

    // Dikişli dış kenar çizgisi
    g.save();
    g.strokeStyle = 'rgba(84, 152, 206, 0.42)';
    g.lineWidth = 3;
    g.setLineDash([12, 8]);
    const rr = 22;
    g.beginPath();
    g.moveTo(14 + rr, 14);
    g.lineTo(w - 14 - rr, 14); g.quadraticCurveTo(w - 14, 14, w - 14, 14 + rr);
    g.lineTo(w - 14, h - 14 - rr); g.quadraticCurveTo(w - 14, h - 14, w - 14 - rr, h - 14);
    g.lineTo(14 + rr, h - 14); g.quadraticCurveTo(14, h - 14, 14, h - 14 - rr);
    g.lineTo(14, 14 + rr); g.quadraticCurveTo(14, 14, 14 + rr, 14);
    g.closePath();
    g.stroke();
    g.restore();
  });
}

function esdRoughTex() {
  return makeTex('hw3d_esd_rgh', 512, 320, (g, w, h) => {
    const r = rng(91);
    g.fillStyle = 'rgb(212,212,212)';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2800; i++) {
      const v = 192 + Math.floor(r() * 44);
      g.fillStyle = `rgba(${v},${v},${v},0.45)`;
      g.fillRect(r() * w, r() * h, 2, 2);
    }
  }, { srgb: false });
}

function studioDomeTex() {
  return makeTex('hw3d_dome', 512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0.0, '#0b1017');
    gr.addColorStop(0.32, '#131d29');
    gr.addColorStop(0.50, '#1e2e40');
    gr.addColorStop(0.62, '#151d26');
    gr.addColorStop(1.0, '#0d1218');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    // Ufuk çizgisi çevresinde yumuşak stüdyo parlama şeridi
    const glow = g.createRadialGradient(w * 0.5, h * 0.49, 10, w * 0.5, h * 0.49, w * 0.42);
    glow.addColorStop(0, 'rgba(92, 152, 214, 0.16)');
    glow.addColorStop(1, 'rgba(18, 28, 40, 0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, w, h);
  });
}

function knurlBumpTex() {
  return makeTex('hw3d_knurl', 128, 128, (g, w, h) => {
    g.fillStyle = '#606060';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ececec';
    g.lineWidth = 3;
    for (let i = -w; i < w * 2; i += 10) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke();
      g.beginPath(); g.moveTo(i + h, 0); g.lineTo(i, h); g.stroke();
    }
  }, { srgb: false, wrap: true });
}

function sataRibbonTex() {
  return makeTex('hw3d_sata_rib', 128, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, '#991b1b');
    gr.addColorStop(0.14, '#dc2626');
    gr.addColorStop(0.45, '#ef4444');
    gr.addColorStop(0.5, '#b91c1c');
    gr.addColorStop(0.55, '#ef4444');
    gr.addColorStop(0.86, '#dc2626');
    gr.addColorStop(1, '#991b1b');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.22)';
    g.fillRect(w * 0.22, 0, 2, h);
    g.fillRect(w * 0.78, 0, 2, h);
  }, { wrap: true });
}

function hdmiEmbossTex() {
  return makeTex('hw3d_hdmi_lbl', 256, 96, (g, w, h) => {
    g.fillStyle = '#181a1e';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.08)';
    g.lineWidth = 3;
    g.strokeRect(8, 8, w - 16, h - 16);
    // Küçük yön üçgeni
    g.fillStyle = '#738294';
    g.beginPath();
    g.moveTo(w / 2, 16);
    g.lineTo(w / 2 - 11, 30);
    g.lineTo(w / 2 + 11, 30);
    g.closePath();
    g.fill();
    // Kabartmalı HDMI yazısı
    g.fillStyle = '#94a3b8';
    g.font = `900 34px ${FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('HDMI', w / 2, 62);
  });
}

function usbSymbolTex() {
  return makeTex('hw3d_usb_sym', 192, 96, (g, w, h) => {
    g.fillStyle = '#1a1d22';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#cbd5e1';
    g.fillStyle = '#cbd5e1';
    g.lineWidth = 5;
    g.lineCap = 'round';
    // Ana gövde
    g.beginPath(); g.moveTo(38, h / 2); g.lineTo(154, h / 2); g.stroke();
    // Sol daire
    g.beginPath(); g.arc(38, h / 2, 10, 0, PI * 2); g.fill();
    // Sağ üçgen ok
    g.beginPath(); g.moveTo(164, h / 2); g.lineTo(146, h / 2 - 10); g.lineTo(146, h / 2 + 10); g.closePath(); g.fill();
    // Üst dal + kare
    g.beginPath(); g.moveTo(82, h / 2); g.lineTo(100, h / 2 - 22); g.lineTo(126, h / 2 - 22); g.stroke();
    g.fillRect(122, h / 2 - 29, 14, 14);
    // Alt dal + daire
    g.beginPath(); g.moveTo(70, h / 2); g.lineTo(90, h / 2 + 22); g.lineTo(116, h / 2 + 22); g.stroke();
    g.beginPath(); g.arc(118, h / 2 + 22, 7, 0, PI * 2); g.fill();
  });
}

function monitorScreenTex(mode) {
  return makeTex('hw3d_mon2_' + mode, 1024, 640, (g, w, h) => {
    if (mode === 'off') {
      const bg = g.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#0a0f16');
      bg.addColorStop(0.5, '#101824');
      bg.addColorStop(1, '#080c12');
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      // Zarif köşe panel yansıması
      g.fillStyle = 'rgba(130, 175, 225, 0.04)';
      g.beginPath(); g.moveTo(0, 0); g.lineTo(w * 0.55, 0); g.lineTo(w * 0.25, h); g.lineTo(0, h); g.closePath(); g.fill();
      // Sade OSD kutusu
      g.fillStyle = 'rgba(16, 26, 38, 0.92)';
      g.strokeStyle = '#314761';
      g.lineWidth = 3;
      g.beginPath(); g.roundRect(w / 2 - 230, h / 2 - 86, 460, 172, 18); g.fill(); g.stroke();
      g.fillStyle = '#f59e0b';
      g.beginPath(); g.arc(w / 2 - 178, h / 2 - 28, 10, 0, PI * 2); g.fill();
      g.fillStyle = '#dbeafe';
      g.font = `800 44px ${FONT}`;
      g.textAlign = 'center';
      g.fillText('SİNYAL YOK', w / 2 + 12, h / 2 - 14);
      g.fillStyle = '#7ea3c9';
      g.font = `500 24px ${FONT}`;
      g.fillText('HDMI · Kabloyu kasaya bağlayın', w / 2, h / 2 + 40);
      return;
    }

    // Windows 11 Bloom arka planı (hem 'win11' hem 'word' için)
    const bg = g.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#072452');
    bg.addColorStop(0.5, '#0b4a9c');
    bg.addColorStop(1, '#1d82d6');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Katmanlı ipeksi Bloom yaprakları
    const drawPetal = (cx, cy, rx, ry, rot, c0, c1) => {
      g.save();
      g.translate(cx, cy);
      g.rotate(rot);
      const pg = g.createRadialGradient(-rx * 0.2, -ry * 0.25, 10, 0, 0, Math.max(rx, ry));
      pg.addColorStop(0, c0);
      pg.addColorStop(1, c1);
      g.fillStyle = pg;
      g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, PI * 2); g.fill();
      g.restore();
    };
    drawPetal(w * 0.44, h * 0.56, 260, 145, -0.58, 'rgba(56,189,248,0.82)', 'rgba(14,116,144,0.08)');
    drawPetal(w * 0.57, h * 0.44, 240, 130, 0.42, 'rgba(99,102,241,0.72)', 'rgba(30,58,138,0.06)');
    drawPetal(w * 0.51, h * 0.48, 220, 118, -0.18, 'rgba(125,211,252,0.86)', 'rgba(29,78,216,0.12)');
    drawPetal(w * 0.48, h * 0.40, 170, 92, 0.72, 'rgba(224,242,254,0.68)', 'rgba(56,189,248,0.0)');
    drawPetal(w * 0.54, h * 0.62, 190, 98, -0.82, 'rgba(167,139,250,0.52)', 'rgba(37,99,235,0.0)');

    // Masaüstü simgeleri
    const icons = [
      { c: '#38bdf8', label: 'Bu Bilgisayar' },
      { c: '#fbbf24', label: 'Belgeler' },
      { c: '#94a3b8', label: 'Çöp Kutusu' },
      { c: '#34d399', label: 'Tarayıcı' },
    ];
    icons.forEach((ic, i) => {
      const x = 34, y = 32 + i * 96;
      g.fillStyle = ic.c;
      g.beginPath(); g.roundRect(x + 8, y, 48, 42, 8); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.28)';
      g.fillRect(x + 14, y + 6, 36, 12);
      g.fillStyle = 'rgba(255,255,255,0.92)';
      g.font = `600 13px ${FONT}`;
      g.textAlign = 'center';
      g.fillText(ic.label, x + 32, y + 60);
    });

    if (mode === 'word') {
      // Gerçekçi modern Word uygulama penceresi
      const wx = 112, wy = 32, ww = w - 168, wh = h - 108;
      g.fillStyle = 'rgba(0,0,0,0.34)';
      g.beginPath(); g.roundRect(wx + 8, wy + 12, ww, wh, 14); g.fill();

      g.fillStyle = '#f1f5f9';
      g.beginPath(); g.roundRect(wx, wy, ww, wh, 12); g.fill();
      g.save();
      g.beginPath(); g.roundRect(wx, wy, ww, wh, 12); g.clip();
      // Mavi üst başlık çubuğu
      g.fillStyle = '#185abd';
      g.fillRect(wx, wy, ww, 52);
      g.fillStyle = '#ffffff';
      g.font = `700 21px ${FONT}`;
      g.textAlign = 'left';
      g.fillText('Belge1.docx — Kelime İşlemci (Word)', wx + 22, wy + 33);
      // Arama kutusu
      g.fillStyle = 'rgba(255,255,255,0.2)';
      g.beginPath(); g.roundRect(wx + ww - 310, wy + 12, 180, 28, 6); g.fill();
      // Pencere kontrol düğmeleri
      ['#e2e8f0', '#e2e8f0', '#fca5a5'].forEach((c, i) => {
        g.fillStyle = c;
        g.fillRect(wx + ww - 96 + i * 30, wy + 22, 12, 8);
      });
      // Şerit menü (Ribbon)
      g.fillStyle = '#e5edf7';
      g.fillRect(wx, wy + 52, ww, 76);
      ['Giriş', 'Ekle', 'Tasarım', 'Düzen', 'Gözden Geçir'].forEach((t, i) => {
        g.fillStyle = i === 0 ? '#185abd' : '#334155';
        g.font = `${i === 0 ? '700' : '500'} 16px ${FONT}`;
        g.fillText(t, wx + 22 + i * 94, wy + 75);
      });
      for (let i = 0; i < 8; i++) {
        g.fillStyle = i === 0 ? '#185abd' : '#cbd5e1';
        g.beginPath(); g.roundRect(wx + 22 + i * 86, wy + 88, 68, 28, 5); g.fill();
      }
      // Belge gölgesi + beyaz A4 sayfası
      const px = wx + 132, py = wy + 148, pw = ww - 264, ph = wh - 186;
      g.fillStyle = 'rgba(15,23,42,0.12)';
      g.fillRect(px + 6, py + 6, pw, ph);
      g.fillStyle = '#ffffff';
      g.fillRect(px, py, pw, ph);
      g.fillStyle = '#185abd';
      g.fillRect(px + 42, py + 34, 6, 40);
      g.fillStyle = '#0f172a';
      g.font = `800 28px ${FONT}`;
      g.fillText('Dilekçe ve Duyuru Metni', px + 62, py + 64);
      g.fillStyle = '#475569';
      g.font = `500 17px ${FONT}`;
      g.fillText('Tarih: 22.12.2026 · Sayı: 2026/04', px + 62, py + 98);
      for (let r = 0; r < 6; r++) {
        g.fillStyle = r === 0 ? '#334155' : '#94a3b8';
        g.fillRect(px + 62, py + 126 + r * 28, r === 5 ? pw * 0.44 : pw - 124, 11);
      }
      // Vurgulu mini kutu
      g.fillStyle = '#eff6ff';
      g.fillRect(px + 62, py + 306, pw - 124, 34);
      g.fillStyle = '#185abd';
      g.fillRect(px + 62, py + 306, 5, 34);
      // Alt durum çubuğu
      g.fillStyle = '#185abd';
      g.fillRect(wx, wy + wh - 28, ww, 28);
      g.fillStyle = '#ffffff';
      g.font = `600 13px ${FONT}`;
      g.fillText('Sayfa 1 / 1   ·   142 sözcük   ·   Türkçe', wx + 18, wy + wh - 9);
      g.restore();
    }

    // Windows 11 yarı saydam görev çubuğu
    g.fillStyle = 'rgba(13, 21, 36, 0.78)';
    g.fillRect(0, h - 56, w, 56);
    g.fillStyle = 'rgba(255,255,255,0.12)';
    g.fillRect(0, h - 56, w, 1.5);
    // Başlat simgesi (4 yuvarlak mavi kare)
    const sx = w / 2 - 148;
    const drawWin = (x, y) => {
      g.fillStyle = '#38bdf8';
      g.beginPath(); g.roundRect(x, y, 12, 12, 2); g.fill();
      g.fillStyle = '#60a5fa';
      g.beginPath(); g.roundRect(x + 14, y, 12, 12, 2); g.fill();
      g.fillStyle = '#0ea5e9';
      g.beginPath(); g.roundRect(x, y + 14, 12, 12, 2); g.fill();
      g.fillStyle = '#3b82f6';
      g.beginPath(); g.roundRect(x + 14, y + 14, 12, 12, 2); g.fill();
    };
    drawWin(sx, h - 41);
    // Arama çubuğu
    g.fillStyle = 'rgba(255,255,255,0.14)';
    g.beginPath(); g.roundRect(sx + 44, h - 42, 118, 28, 14); g.fill();
    // Görev çubuğu simgeleri
    ['#e2e8f0', '#fbbf24', '#34d399', '#60a5fa', '#a855f7'].forEach((c, i) => {
      g.fillStyle = c;
      g.beginPath(); g.roundRect(sx + 180 + i * 38, h - 41, 24, 24, 6); g.fill();
    });
    // Sağ sistem tepsisi
    g.fillStyle = '#e2e8f0';
    g.font = `600 15px ${FONT}`;
    g.textAlign = 'right';
    g.fillText('14:30', w - 22, h - 32);
    g.fillStyle = '#cbd5e1';
    g.font = `500 12px ${FONT}`;
    g.fillText('22.12.2026', w - 22, h - 14);
  });
}

function printedPaperTex() {
  return makeTex('hw3d_print_page', 512, 640, (g, w, h) => {
    g.fillStyle = '#fafbfc';
    g.fillRect(0, 0, w, h);
    // Üst renkli şerit
    g.fillStyle = '#1d4ed8';
    g.fillRect(36, 40, w - 72, 16);
    g.fillStyle = '#0f172a';
    g.font = `800 28px ${FONT}`;
    g.fillText('Haftalık Rapor Özeti', 36, 102);
    g.fillStyle = '#64748b';
    for (let i = 0; i < 4; i++) g.fillRect(36, 126 + i * 24, i === 3 ? 280 : w - 72, 10);
    // Renkli sütun grafiği
    const bars = [
      { v: 130, c: '#38bdf8' }, { v: 190, c: '#2563eb' },
      { v: 155, c: '#10b981' }, { v: 225, c: '#6366f1' }, { v: 175, c: '#0ea5e9' },
    ];
    g.strokeStyle = '#cbd5e1';
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(46, 490); g.lineTo(w - 46, 490); g.stroke();
    bars.forEach((b, i) => {
      g.fillStyle = b.c;
      g.beginPath(); g.roundRect(66 + i * 78, 488 - b.v, 52, b.v, 6); g.fill();
    });
    g.fillStyle = '#94a3b8';
    for (let i = 0; i < 3; i++) g.fillRect(36, 522 + i * 22, i === 2 ? 220 : w - 72, 9);
  });
}

function printerLcdTex() {
  return makeTex('hw3d_pr_lcd', 256, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#0f2f47');
    gr.addColorStop(1, '#081e30');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#38bdf8';
    g.font = `800 28px ${FONT}`;
    g.fillText('HAZIR', 18, 42);
    g.fillStyle = '#93c5fd';
    g.font = `600 18px ${FONT}`;
    g.fillText('USB · A4', 18, 72);
    // Mürekkep seviyeleri (CMYK)
    [['#06b6d4', 0.85], ['#ec4899', 0.65], ['#facc15', 0.9], ['#e2e8f0', 0.72]].forEach(([c, v], i) => {
      const bx = 18 + i * 54;
      g.fillStyle = 'rgba(255,255,255,0.16)';
      g.fillRect(bx, 90, 42, 16);
      g.fillStyle = c;
      g.fillRect(bx, 90, Math.round(42 * v), 16);
    });
  });
}

function lgaPinGridTex() {
  return makeTex('hw3d_lga_grid2', 512, 512, (g, w) => {
    g.fillStyle = '#15181c';
    g.fillRect(0, 0, w, w);
    const n = 34;
    const p = w / (n + 1);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const u = (i + 0.5) / n - 0.5;
        const v = (j + 0.5) / n - 0.5;
        if (Math.abs(u) < 0.14 && Math.abs(v) < 0.14) continue;
        g.fillStyle = (i + j) % 2 ? '#e3bd5c' : '#cfa647';
        g.fillRect(p * (i + 1) - 3.6, p * (j + 1) - 3.6, 7.2, 7.2);
      }
    }
    // Orta SMD boşluk
    g.fillStyle = '#1a2d24';
    g.fillRect(w * 0.39, w * 0.39, w * 0.22, w * 0.22);
    g.fillStyle = '#c8a66c';
    for (let k = 0; k < 4; k++) {
      g.fillRect(w * 0.42 + k * 24, w * 0.44, 14, 24);
      g.fillRect(w * 0.42 + k * 24, w * 0.52, 14, 24);
    }
  });
}

function psuSpecTex() {
  return makeTex('hw3d_psu_lbl', 256, 96, (g, w, h) => {
    g.fillStyle = '#12151a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.16)';
    g.lineWidth = 3;
    g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#eab308';
    g.font = `800 22px ${FONT}`;
    g.fillText('650W · 80+ GOLD', 16, 40);
    g.fillStyle = '#94a3b8';
    g.font = `600 18px ${FONT}`;
    g.fillText('AC 230V ~ 50Hz', 16, 72);
  });
}

function portIconTex(name, accent = '#38bdf8') {
  return makeTex('hw3d_icon2_' + name + accent, 256, 108, (g, w, h) => {
    // Koyu mat baskı şerit plaka
    g.fillStyle = 'rgba(13, 19, 28, 0.92)';
    g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 12); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.16)';
    g.lineWidth = 2.5;
    g.stroke();
    // İnce üst vurgu çizgisi
    g.fillStyle = accent;
    g.beginPath(); g.roundRect(22, 5, w - 44, 5, 3); g.fill();

    // Sol tarafta net teknik port simgesi
    g.save();
    g.strokeStyle = '#e2e8f0';
    g.fillStyle = '#e2e8f0';
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    if (name === 'HDMI') {
      g.beginPath();
      g.moveTo(24, 42); g.lineTo(74, 42); g.lineTo(74, 60);
      g.lineTo(64, 70); g.lineTo(34, 70); g.lineTo(24, 60); g.closePath();
      g.stroke();
      g.fillStyle = '#e2bd61';
      g.fillRect(34, 53, 30, 6);
    } else if (name === 'Ses çıkışı') {
      g.strokeStyle = PC99.lineOut;
      g.beginPath(); g.arc(49, 54, 18, PI, 0); g.stroke();
      g.fillStyle = '#e2e8f0';
      g.beginPath(); g.roundRect(26, 54, 10, 20, 4); g.fill();
      g.beginPath(); g.roundRect(62, 54, 10, 20, 4); g.fill();
    } else if (name === 'USB-A') {
      g.beginPath(); g.moveTo(24, 56); g.lineTo(74, 56); g.stroke();
      g.beginPath(); g.arc(24, 56, 5, 0, PI * 2); g.fill();
      g.beginPath(); g.moveTo(78, 56); g.lineTo(68, 49); g.lineTo(68, 63); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(42, 56); g.lineTo(50, 41); g.lineTo(62, 41); g.stroke();
      g.fillRect(60, 36, 9, 9);
      g.beginPath(); g.moveTo(36, 56); g.lineTo(46, 71); g.lineTo(58, 71); g.stroke();
      g.beginPath(); g.arc(60, 71, 4, 0, PI * 2); g.fill();
    } else if (name === 'Ethernet') {
      g.strokeRect(43, 34, 14, 12);
      g.strokeRect(27, 62, 14, 12);
      g.strokeRect(59, 62, 14, 12);
      g.beginPath(); g.moveTo(50, 46); g.lineTo(50, 54); g.moveTo(34, 54); g.lineTo(66, 54);
      g.moveTo(34, 54); g.lineTo(34, 62); g.moveTo(66, 54); g.lineTo(66, 62); g.stroke();
    } else if (name === 'SATA') {
      g.strokeStyle = '#ef4444';
      g.beginPath();
      g.moveTo(26, 44); g.lineTo(72, 44); g.lineTo(72, 68); g.lineTo(60, 68);
      g.lineTo(60, 56); g.lineTo(26, 56); g.closePath();
      g.stroke();
    }
    g.restore();

    // Sağda sade etiket yazısı
    const shortLbl = name === 'Ses çıkışı' ? 'SES' : name === 'Ethernet' ? 'LAN' : name === 'USB-A' ? 'USB 3.0' : name;
    g.fillStyle = '#f1f5f9';
    g.font = `800 30px ${FONT}`;
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText(shortLbl, 92, 57);
  });
}

function numBadgeTex(num, accent = '#38bdf8') {
  return makeTex('hw3d_num2_' + num + accent, 128, 84, (g, w, h) => {
    g.fillStyle = '#101824';
    g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 18); g.fill();
    g.strokeStyle = accent;
    g.lineWidth = 4;
    g.stroke();
    g.fillStyle = '#f8fafc';
    g.font = `800 42px ${FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(num, w / 2, h / 2 + 2);
  });
}

function braidedCableMat(key, base, hi) {
  const t = sleeveTex(key, { a: base, b: hi });
  t.repeat.set(16, 2);
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.72, metalness: 0.12 });
}

// ================================================================ 3B Konnektör (Fiş) Modelleri
// Uç -Z yönüne bakar, z=0 uç/gövde birleşim noktasıdır, kablo +Z'den çıkar.
function hdmiPts(w, h, c) {
  return [
    [-w / 2, h / 2], [w / 2, h / 2], [w / 2, -h / 2 + c],
    [w / 2 - c * 1.5, -h / 2], [-w / 2 + c * 1.5, -h / 2], [-w / 2, -h / 2 + c],
  ];
}

function buildHDMIPlug() {
  const g = new THREE.Group();
  // Altın kaplama yamuk metal fiş kılıfı (içi boş)
  const outer = polyShape(hdmiPts(1.42, 0.48, 0.13));
  outer.holes = [polyPath(hdmiPts(1.26, 0.34, 0.095))];
  add(g, extrude(outer, 1.08, 0, 2), M.gold, [0, 0, -1.08]);
  // Arka iç karanlık ve ince kontak dili
  add(g, G.box(1.18, 0.3, 0.05), mat('#07090b', 0.9), [0, 0, -0.06]);
  add(g, G.box(0.98, 0.08, 0.88), mat('#1a1f26', 0.45), [0, 0.02, -0.56]);
  add(g, arrayGeo(G.box(0.055, 0.02, 0.62), [...Array(9)].map((_, i) => [(i - 4) * 0.102, 0.068, -0.68])), M.gold);
  // Üst kilit yay çentikleri
  for (const sx of [-0.36, 0.36]) {
    add(g, G.box(0.22, 0.04, 0.28), M.nickel, [sx, 0.245, -0.56]);
  }
  // Anodize metal yaka bileziği
  add(g, G.rbox(1.66, 0.68, 0.24, 0.06), M.gunmetal, [0, 0, 0.11]);
  // Ergonomik siyah tutamak + yan başparmak tutma çukurcukları
  add(g, G.rbox(2.08, 0.96, 2.32, 0.15), M.anodizedBlack, [0, 0, 1.25]);
  // Üst "HDMI" kabartmalı etiket plakası
  add(g, G.plane(1.32, 0.5), texMat(hdmiEmbossTex(), { rough: 0.48, metal: 0.35 }), [0, 0.485, 1.28], [-PI / 2, 0, 0], { cast: false });
  // Başparmak kavrama kanalları (üst ve yanlarda ince kauçuk şeritler)
  for (let i = 0; i < 4; i++) {
    add(g, G.box(2.12, 0.66, 0.11), M.rubber, [0, 0, 0.82 + i * 0.28]);
  }
  // Kademeli bükülme koruyucu (strain relief)
  for (let i = 0; i < 4; i++) {
    const rad = 0.44 - i * 0.04;
    add(g, G.cyl(rad - 0.02, rad, 0.22, 18), M.rubber, [0, 0, 2.52 + i * 0.23], [PI / 2, 0, 0]);
  }
  g.userData.tailLocal = new THREE.Vector3(0, 0, 3.4);
  return g;
}

function buildUSBAPlug() {
  const g = new THREE.Group();
  // İçi boş fırçalanmış nikel kılıf
  const shell = rrectShape(1.24, 0.48, 0.035);
  shell.holes = [rrectPath(1.08, 0.34, 0.02)];
  add(g, extrude(shell, 1.22, 0, 2), M.nickel, [0, 0, -1.22]);
  // Arka iç boşluk + mavi USB 3.0 dil + 4 ön & 5 arka altın kontak
  add(g, G.box(1.08, 0.34, 0.05), mat('#07090c', 0.9), [0, 0, -0.06]);
  add(g, G.box(0.96, 0.13, 1.06), mat(PC99.usb3, 0.32), [0, -0.08, -0.62]);
  add(g, arrayGeo(G.box(0.095, 0.022, 0.46), [-0.33, -0.11, 0.11, 0.33].map(x => [x, -0.004, -0.62])), M.gold);
  add(g, arrayGeo(G.box(0.065, 0.022, 0.26), [-0.34, -0.17, 0, 0.17, 0.34].map(x => [x, -0.004, -1.0])), M.gold);
  // İki karakteristik kare kilit penceresi (üst ve alt)
  for (const sx of [-0.28, 0.28]) {
    add(g, G.box(0.22, 0.035, 0.25), mat('#0b0e12', 0.92), [sx, 0.24, -0.60]);
    add(g, G.box(0.22, 0.035, 0.25), mat('#0b0e12', 0.92), [sx, -0.24, -0.60]);
  }
  // Metal yaka bileziği
  add(g, G.rbox(1.48, 0.68, 0.22, 0.05), M.gunmetal, [0, 0, 0.1]);
  // Kalıplı gövde + USB simgesi
  add(g, G.rbox(1.68, 0.88, 2.24, 0.14), M.anodizedBlack, [0, 0, 1.22]);
  add(g, G.plane(1.18, 0.56), texMat(usbSymbolTex(), { rough: 0.42 }), [0, 0.445, 1.24], [-PI / 2, 0, 0], { cast: false });
  for (let i = 0; i < 3; i++) {
    add(g, G.box(1.72, 0.52, 0.1), M.rubber, [0, 0, 1.65 + i * 0.24]);
  }
  // Bükülme koruyucu
  for (let i = 0; i < 3; i++) {
    const r = 0.36 - i * 0.04;
    add(g, G.cyl(r - 0.02, r, 0.26, 16), M.rubber, [0, 0, 2.48 + i * 0.26], [PI / 2, 0, 0]);
  }
  g.userData.tailLocal = new THREE.Vector3(0, 0, 3.22);
  return g;
}

function buildAudioJackPlug() {
  const g = new THREE.Group();
  // LatheGeometry ile gerçekçi kurşun uçlu kademeli 3,5 mm altın TRS jakı
  const pts = [
    new THREE.Vector2(0.0, 1.56),
    new THREE.Vector2(0.09, 1.52),
    new THREE.Vector2(0.165, 1.38),
    new THREE.Vector2(0.165, 1.24),
    new THREE.Vector2(0.12, 1.15),
    new THREE.Vector2(0.16, 1.07),
    new THREE.Vector2(0.16, 0.02),
    new THREE.Vector2(0.0, 0.02),
  ];
  const tipGeo = new THREE.LatheGeometry(pts, 28);
  tipGeo.rotateX(-PI / 2); // +Y ucu -> -Z yönüne
  add(g, tipGeo, M.gold, [0, 0, 0]);
  // 2 siyah yalıtkan halka (Tip-Ring ve Ring-Sleeve)
  add(g, G.cyl(0.166, 0.166, 0.085, 24), M.matteBlack, [0, 0, -0.78], [PI / 2, 0, 0]);
  add(g, G.cyl(0.166, 0.166, 0.085, 24), M.matteBlack, [0, 0, -1.07], [PI / 2, 0, 0]);
  // Kademeli nikel boyun + yeşil PC99 kimlik halkası
  add(g, G.cyl(0.28, 0.28, 0.24, 24), M.nickel, [0, 0, 0.11], [PI / 2, 0, 0]);
  add(g, G.cyl(0.41, 0.41, 0.2, 24), mat(PC99.lineOut, 0.32, 0.1), [0, 0, 0.34], [PI / 2, 0, 0]);
  // Tırtıklı anodize metal gövde
  const knurlMat = new THREE.MeshStandardMaterial({
    color: '#232830', metalness: 0.78, roughness: 0.42,
    bumpMap: knurlBumpTex(), bumpScale: 0.04,
  });
  add(g, G.cyl(0.43, 0.41, 1.55, 28), knurlMat, [0, 0, 1.21], [PI / 2, 0, 0]);
  add(g, G.torus(0.42, 0.035, 10, 28), M.nickel, [0, 0, 1.98]);
  // Kademeli esnek kablo koruyucu
  for (let i = 0; i < 3; i++) {
    const r = 0.32 - i * 0.045;
    add(g, G.cyl(r - 0.02, r, 0.28, 16), M.rubber, [0, 0, 2.15 + i * 0.27], [PI / 2, 0, 0]);
  }
  g.userData.tailLocal = new THREE.Vector3(0, 0, 2.95);
  return g;
}

function buildRJ45Plug() {
  const g = new THREE.Group();
  const clear = physMat('rj45_poly_v2', {
    color: '#dceeff', roughness: 0.08, metalness: 0,
    transparent: true, opacity: 0.48, clearcoat: 1, clearcoatRoughness: 0.04,
    envMapIntensity: 1.6, depthWrite: false,
  });
  // Yarı saydam polikarbonat RJ45 gövde
  add(g, G.rbox(1.18, 0.84, 1.56, 0.07), clear, [0, 0, -0.46]);
  // 8 renkli T568B bükümlü tel (şeffaf kılıf içinden net görünür)
  const wires = ['#f8fafc', '#f97316', '#bbf7d0', '#2563eb', '#e0f2fe', '#16a34a', '#d6b48e', '#78350f'];
  wires.forEach((c, i) => {
    const x = (i - 3.5) * 0.112;
    const wCurve = makeCurve([
      [x * 0.65, -0.05, 0.32],
      [x * 0.88, Math.sin(i * 1.4) * 0.04, -0.15],
      [x, 0.12, -0.68],
      [x, 0.16, -1.04],
    ]);
    add(g, new THREE.TubeGeometry(wCurve, 12, 0.044, 6, false), mat(c, 0.45));
  });
  // 8 altın kaplama kontak bıçağı
  add(g, arrayGeo(G.box(0.052, 0.2, 0.46), [...Array(8)].map((_, i) => [(i - 3.5) * 0.112, 0.36, -0.92])), M.gold);
  // Esnek alt kilit mandalı (portun alt mandal yuvasıyla uyumlu)
  add(g, G.box(0.38, 0.08, 1.18), clear, [0, -0.46, -0.14], [0.24, 0, 0]);
  add(g, G.box(0.46, 0.12, 0.16), clear, [0, -0.48, -0.62]);
  // Mavi snagless kauçuk kılıf ve Cat6 boğazı
  add(g, G.rbox(1.3, 0.96, 1.4, 0.16), mat('#1d4ed8', 0.48), [0, 0, 0.98]);
  add(g, G.rbox(0.68, 0.14, 0.72, 0.05), mat('#3b82f6', 0.44), [0, -0.5, 0.56], [0.22, 0, 0]);
  for (let i = 0; i < 3; i++) {
    const r = 0.44 - i * 0.05;
    add(g, G.cyl(r - 0.02, r, 0.3, 18), mat('#1e40af', 0.5), [0, 0, 1.82 + i * 0.28], [PI / 2, 0, 0]);
  }
  g.userData.tailLocal = new THREE.Vector3(0, 0, 2.65);
  return g;
}

function buildSATAPlug(withRedBoot = true) {
  const g = new THREE.Group();
  // L-anahtarlı siyah SATA konnektör gövdesi
  add(g, G.rbox(1.44, 0.66, 2.08, 0.08), M.blackPlastic, [0, 0, -0.02]);
  // Yan kavrama kanatçıkları
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      add(g, G.box(0.08, 0.48, 0.14), M.darkGray, [sx * 0.73, 0, 0.15 + i * 0.28]);
    }
  }
  // Ön L-anahtar oyuğu ve 7 altın pin
  add(g, G.box(1.1, 0.24, 0.12), mat('#060709', 0.92), [-0.04, 0.04, -1.06]);
  add(g, G.box(0.2, 0.38, 0.14), mat('#060709', 0.92), [0.44, -0.04, -1.06]);
  add(g, arrayGeo(G.box(0.075, 0.03, 0.16), [...Array(7)].map((_, i) => [-0.42 + i * 0.125, 0.04, -1.06])), M.gold);
  // Üstte yaylı çelik kilit klipsi
  add(g, G.box(0.58, 0.05, 1.05), M.steel, [0, 0.35, -0.1], [-0.06, 0, 0]);
  add(g, G.box(0.62, 0.09, 0.28), M.chrome, [0, 0.41, 0.38]);
  // Kırmızı yassı kablo boğazı
  if (withRedBoot) {
    add(g, G.rbox(1.06, 0.22, 0.85, 0.05), mat('#dc2626', 0.42), [0, 0, 1.38]);
  }
  g.userData.tailLocal = new THREE.Vector3(0, 0, 1.78);
  return g;
}

// ================================================================ 3B Çevre Birimleri
function buildMonitor(initialMode = 'off') {
  const g = new THREE.Group();
  // Fırçalanmış alüminyum geniş ayak tabanı + kauçuk pedler
  add(g, G.rbox(9.8, 0.32, 6.4, 0.16), M.aluminumDark, [0, 0.2, 0]);
  add(g, G.rbox(8.8, 0.08, 5.4, 0.12), M.aluminum, [0, 0.38, 0]);
  for (const sx of [-3.8, 3.8]) for (const sz of [-2.2, 2.2]) {
    add(g, G.cyl(0.45, 0.45, 0.08, 12), M.rubber, [sx, 0.04, sz]);
  }
  // Eğimli fırçalanmış alüminyum boyun (içi kablo geçiş delikli)
  const standShape = rrectShape(2.1, 7.6, 0.25);
  standShape.holes = [rrectPath(0.85, 2.1, 0.42, 0, -1.5)];
  add(g, extrude(standShape, 0.65, 0.06, 4), M.aluminumDark, [0, 4.0, -1.65], [-0.1, 0, 0]);

  // İnce çerçeveli IPS panel gövdesi
  const panel = group(g, [0, 10.0, -0.35]);
  // Arka eğimli kabin + VESA 100×100 yuvası
  add(panel, G.rbox(17.2, 10.8, 0.62, 0.22), M.anodizedBlack, [0, 0, 0]);
  add(panel, G.rbox(10.8, 6.4, 0.68, 0.3), mat('#1b1f26', 0.55, 0.25), [0, -0.35, -0.58]);
  add(panel, G.rbox(5.0, 5.0, 0.16, 0.14), M.gunmetal, [0, -0.25, -0.94]);
  for (const sx of [-1.8, 1.8]) for (const sy of [-1.8, 1.8]) {
    add(panel, G.cyl(0.18, 0.18, 0.12, 10), M.nickel, [sx, -0.25 + sy, -1.04], [PI / 2, 0, 0]);
  }
  // Arka havalandırma yarıkları
  for (let i = 0; i < 8; i++) {
    add(panel, G.box(0.14, 0.8, 0.08), mat('#090c10', 0.9), [-3.5 + i * 1.0, 2.55, -0.82]);
  }
  // Arka port yuvası (HDMI kablosunun monitör ucuna bağlandığı yer)
  add(panel, G.rbox(3.4, 1.15, 0.35, 0.08), mat('#0e1319', 0.85), [-3.2, -2.5, -0.88]);
  add(panel, G.rbox(0.95, 0.45, 0.5, 0.05), M.blackPlastic, [-3.8, -2.85, -1.12], [0.35, 0, 0]);

  // Ekran çerçeve kenarları (gerçek gömülü IPS derinliği)
  const bezelFrame = rrectShape(17.16, 10.76, 0.22);
  bezelFrame.holes = [rrectPath(16.45, 9.75, 0.08, 0, 0.16)];
  add(panel, extrude(bezelFrame, 0.22, 0.02, 4), M.matteBlack, [0, 0, 0.3]);

  // Ekran yüzeyi: off ve aktif katmanlar arasında yumuşak geçiş (fade-in)
  const texOff = monitorScreenTex('off');
  const texWin = monitorScreenTex('win11');
  const texWord = monitorScreenTex('word');
  const offMat = new THREE.MeshStandardMaterial({
    map: texOff, roughness: 0.24, metalness: 0.06,
    emissive: '#386496', emissiveMap: texOff, emissiveIntensity: 0.42,
  });
  const onMat = new THREE.MeshStandardMaterial({
    map: initialMode === 'word' ? texWord : texWin,
    roughness: 0.16, metalness: 0.04,
    emissive: '#ffffff', emissiveMap: initialMode === 'word' ? texWord : texWin,
    emissiveIntensity: initialMode === 'off' ? 0.0 : 0.72,
    transparent: true, opacity: initialMode === 'off' ? 0.0 : 1.0,
  });
  add(panel, G.plane(16.5, 9.8), offMat, [0, 0.16, 0.34], null, { cast: false });
  const activeScreen = add(panel, G.plane(16.5, 9.8), onMat, [0, 0.16, 0.355], null, { cast: false });
  // Alt çerçevede zarif ince güç LED'i
  const powerLedMat = new THREE.MeshStandardMaterial({
    color: initialMode === 'off' ? '#f59e0b' : '#22c55e',
    emissive: initialMode === 'off' ? '#f59e0b' : '#22c55e',
    emissiveIntensity: initialMode === 'off' ? 1.4 : 2.3,
    roughness: 0.25,
  });
  add(panel, G.rbox(0.75, 0.12, 0.08, 0.03), powerLedMat, [6.9, -5.06, 0.54], null, { cast: false });
  // Güçlü, sade "NOVATRON" alt çene logosu
  add(panel, G.box(2.0, 0.1, 0.02), M.silverPlastic, [0, -5.06, 0.53], null, { cast: false });

  g.userData.setMode = (mode) => {
    const tex = mode === 'word' ? texWord : texWin;
    onMat.map = tex;
    onMat.emissiveMap = tex;
    onMat.needsUpdate = true;
  };
  g.userData.setPowerMix = (mix) => {
    const m = THREE.MathUtils.clamp(mix, 0, 1);
    onMat.opacity = m;
    onMat.emissiveIntensity = m * 0.74;
    activeScreen.visible = m > 0.01;
    const c = m > 0.45 ? '#22c55e' : '#f59e0b';
    powerLedMat.color.set(c);
    powerLedMat.emissive.set(c);
    powerLedMat.emissiveIntensity = 1.2 + m * 1.4;
  };
  g.userData.setPowered = (on) => g.userData.setPowerMix(on ? 1 : 0);
  g.userData.cableExit = new THREE.Vector3(-3.8, 7.05, -1.6);
  g.userData.cableDir = new THREE.Vector3(-0.35, -0.35, -0.85).normalize();
  return g;
}

function buildHeadphones() {
  const g = new THREE.Group();
  const body = group(g, [0, 4.95, 0], [0.2, -0.35, 0.06]);
  const leather = mat('#1c2026', 0.68, 0.04);
  const stitch = mat('#64748b', 0.8);
  const grilleAlpha = holeAlpha('hw3d_hp_grille', { w: 256, h: 256, pitch: 18, r: 5.5, hex: true });

  // Kavisli dikişli taç (headband) + yumuşak alt yastık + yan dikiş şeritleri
  add(body, G.torus(4.25, 0.48, 16, 42, PI * 1.04), leather, [0, 0.35, 0], [0, 0, -0.06]);
  add(body, G.torus(3.86, 0.28, 12, 32, PI * 0.74), mat('#2b3038', 0.82), [0, 0.28, 0], [0, 0, 0.4]);
  for (const sz of [-0.36, 0.36]) {
    add(body, G.torus(4.32, 0.032, 6, 36, PI * 0.96), stitch, [0, 0.36, sz], [0, 0, 0.06]);
  }
  // Sol & sağ çelik ayar kolları, pivot menteşeler ve oval kulak kapakları
  for (const sx of [-1, 1]) {
    // Ayar bloğu
    add(body, G.rbox(0.58, 0.82, 0.84, 0.1), M.gunmetal, [sx * 4.2, 0.22, 0], [0, 0, sx * -0.06]);
    // Çelik ayar kolu + çentik çizgileri
    add(body, G.rbox(0.18, 1.85, 0.56, 0.04), M.nickel, [sx * 4.24, -0.82, 0], [0, 0, sx * -0.1]);
    for (let k = 0; k < 4; k++) {
      add(body, G.box(0.2, 0.035, 0.36), M.gunmetal, [sx * 4.24, -0.45 - k * 0.24, 0], [0, 0, sx * -0.1]);
    }
    // Pivot menteşe çatalı
    add(body, G.cyl(0.24, 0.24, 0.62, 16), M.aluminumDark, [sx * 4.2, -1.62, 0], [PI / 2, 0, 0]);
    add(body, G.torus(1.9, 0.14, 10, 28, PI), M.aluminumDark, [sx * 3.8, -2.05, 0], [0, sx * -PI / 2, PI * 0.5]);
    // Oval kulak kapağı (dikey yönde hafif uzun)
    const cup = group(body, [sx * 3.7, -2.25, 0]);
    cup.scale.set(1, 1.18, 0.94);
    add(cup, G.cyl(1.88, 2.02, 1.28, 32), M.anodizedBlack, [0, 0, 0], [0, 0, PI / 2]);
    // Metal ızgaralı dış kapak halkası
    add(cup, G.torus(1.52, 0.1, 10, 32), M.aluminumDark, [sx * 0.62, 0, 0], [0, PI / 2, 0]);
    const gMat = new THREE.MeshStandardMaterial({
      color: '#3f4752', roughness: 0.35, metalness: 0.85,
      alphaMap: grilleAlpha, alphaTest: 0.4, side: THREE.DoubleSide,
    });
    add(cup, G.circle(1.48, 32), gMat, [sx * 0.66, 0, 0], [0, sx * PI / 2, 0]);
    // Yumuşak oval kulak yastığı + akustik iç kumaş
    add(cup, G.torus(1.42, 0.54, 18, 32), leather, [sx * -0.68, 0, 0], [0, PI / 2, 0]);
    add(cup, G.circle(1.22, 28), mat('#111418', 0.95), [sx * -0.52, 0, 0], [0, sx * -PI / 2, 0], { cast: false });
  }
  // Sol kapakta yeşil PC99 ses halkası + metal kablo çıkış boğazı
  add(body, G.torus(1.62, 0.065, 8, 32), mat(PC99.lineOut, 0.32), [-4.38, -2.25, 0], [0, PI / 2, 0]);
  const boot = add(body, G.cyl(0.18, 0.24, 0.62, 14), M.nickel, [-3.65, -4.45, 0.3], [0.28, 0, 0.12]);
  g.updateMatrixWorld(true);
  const exitLocal = new THREE.Vector3(0, -0.32, 0);
  boot.localToWorld(exitLocal);
  g.userData.cableExit = exitLocal;
  g.userData.cableDir = new THREE.Vector3(-0.58, -0.18, 0.79).normalize();
  return g;
}

function buildMouse() {
  const g = new THREE.Group();
  // Ergonomik taban şasi ve PTFE kayma ayakları
  add(g, G.rbox(4.2, 0.34, 6.9, 0.22), M.matteBlack, [0, 0.18, 0]);
  // Kavisli arka avuç içi kubbesi
  const body = add(g, G.sphere(2.45, 32), M.anodizedBlack, [0, 0.72, 0.42]);
  body.scale.set(0.92, 0.58, 1.32);
  // Ayrı sol ve sağ tuş plakaları (ince vadi ile ayrılmış)
  const btnMat = mat('#22272f', 0.38, 0.18);
  add(g, G.rbox(1.9, 0.32, 2.95, 0.16), btnMat, [-1.04, 1.34, -1.75], [0.26, 0.03, 0.04]);
  add(g, G.rbox(1.9, 0.32, 2.95, 0.16), btnMat, [1.04, 1.34, -1.75], [0.26, -0.03, -0.04]);
  // Orta parlak şerit + scroll tekerleği yuvası
  add(g, G.rbox(0.72, 0.22, 3.1, 0.08), mat('#0d1015', 0.2), [0, 1.42, -1.55], [0.24, 0, 0]);
  // Tırtıklı kauçuk scroll tekerleği
  const wheelGroup = group(g, [0, 1.66, -1.78]);
  add(wheelGroup, G.cyl(0.46, 0.46, 0.36, 22), M.rubber, [0, 0, 0], [0, 0, PI / 2]);
  add(wheelGroup, G.cyl(0.32, 0.32, 0.4, 18), M.aluminum, [0, 0, 0], [0, 0, PI / 2]);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * PI * 2;
    add(wheelGroup, G.box(0.38, 0.06, 0.08), M.darkGray, [0, Math.cos(a) * 0.47, Math.sin(a) * 0.47], [a, 0, 0]);
  }
  // DPI düğmesi + ince mavi LED çizgisi
  add(g, G.rbox(0.46, 0.14, 0.72, 0.08), M.gunmetal, [0, 1.94, -0.45], [0.1, 0, 0]);
  add(g, G.box(0.36, 0.06, 0.08), led('#38bdf8', 1.8), [0, 2.02, -0.05], null, { cast: false });
  // Yan başparmak tuşları (sol gövde)
  add(g, G.rbox(0.24, 0.32, 1.05, 0.08), M.gunmetal, [-2.12, 0.96, -0.9]);
  add(g, G.rbox(0.24, 0.32, 1.05, 0.08), M.gunmetal, [-2.12, 0.96, 0.32]);
  // Ön burun geçiş eteği + açılı kablo çıkış boğazı
  add(g, G.rbox(3.75, 0.62, 2.2, 0.28), M.anodizedBlack, [0, 0.56, -2.25], [0.16, 0, 0]);
  add(g, G.cyl(0.18, 0.25, 0.72, 14), M.rubber, [0, 0.48, -3.55], [PI / 2 - 0.16, 0, 0]);
  // Alt optik sensör kırmızı parıltı (yumuşak radyal decal)
  const glowTex = makeTex('hw3d_opt_glow', 128, 128, (ctx, w, h) => {
    const rg = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    rg.addColorStop(0, 'rgba(255,48,48,0.85)');
    rg.addColorStop(0.45, 'rgba(239,68,68,0.38)');
    rg.addColorStop(1, 'rgba(239,68,68,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, w, h);
  });
  add(g, G.plane(3.2, 3.2), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), [0, 0.02, 0.15], [-PI / 2, 0, 0], { cast: false });
  g.userData.wheel = wheelGroup;
  g.userData.cableExit = new THREE.Vector3(0, 0.48, -3.88);
  g.userData.cableDir = new THREE.Vector3(-0.2, -0.05, -0.97).normalize();
  return g;
}

function buildRouter() {
  const g = new THREE.Group();
  // Mini kauçuk ayaklar
  for (const sx of [-3.9, 3.9]) for (const sz of [-2.1, 2.1]) {
    add(g, G.cyl(0.32, 0.36, 0.22, 12), M.rubber, [sx, 0.11, sz]);
  }
  // Eğimli modern kasa gövdesi
  add(g, G.rbox(9.6, 1.48, 5.8, 0.28), M.anodizedBlack, [0, 0.96, 0]);
  add(g, G.rbox(9.2, 0.24, 5.4, 0.12), M.gunmetal, [0, 1.72, 0]);
  // Üst havalandırma kanalları
  for (let i = 0; i < 11; i++) {
    add(g, G.box(0.18, 0.08, 3.4), mat('#0a0d12', 0.92), [-3.5 + i * 0.7, 1.83, -0.35]);
  }
  // 4 adet çok eklemli Wi-Fi anteni
  const antSpecs = [[-4.1, -0.28], [-1.5, -0.14], [1.5, 0.14], [4.1, 0.28]];
  for (const [ax, rz] of antSpecs) {
    const base = group(g, [ax, 1.12, -2.95]);
    add(base, G.cyl(0.26, 0.26, 0.42, 14), M.matteBlack, [0, 0, 0], [PI / 2, 0, 0]);
    const joint = group(base, [0, 0.12, -0.25], [-0.14, 0, -rz * 0.45]);
    add(joint, G.cyl(0.18, 0.2, 0.5, 14), M.gunmetal, [0, 0.22, 0]);
    add(joint, G.rbox(0.46, 5.8, 0.2, 0.08), M.matteBlack, [0, 3.3, 0]);
  }
  // Ön şeffaf koyu durum şeridi + yanıp sönen LED'ler
  add(g, G.box(8.8, 0.36, 0.08), mat('#0a1017', 0.18), [0, 0.98, 2.88]);
  const ledSpecs = [
    { c: '#22c55e', rate: 0 },
    { c: '#22c55e', rate: 1.8 },
    { c: '#38bdf8', rate: 3.1 },
    { c: '#f59e0b', rate: 4.7 },
    { c: '#22d3ee', rate: 2.3 },
  ];
  const leds = ledSpecs.map((spec, i) => {
    const m = new THREE.MeshStandardMaterial({ color: spec.c, emissive: spec.c, emissiveIntensity: 1.9, roughness: 0.25 });
    add(g, G.box(0.46, 0.14, 0.08), m, [-2.6 + i * 1.18, 0.98, 2.91], null, { cast: false });
    return { mat: m, rate: spec.rate, phase: i * 1.3 };
  });
  // Yan/arka mavi LAN portu giriş yakası
  add(g, G.rbox(0.32, 0.92, 1.05, 0.06), mat('#1d4ed8', 0.48), [-4.86, 0.72, 0.4]);
  g.userData.leds = leds;
  g.userData.cableExit = new THREE.Vector3(-4.95, 0.72, 0.4);
  g.userData.cableDir = new THREE.Vector3(-0.92, -0.08, 0.38).normalize();
  return g;
}

function buildPrinter() {
  const g = new THREE.Group();
  // İki tonlu modern gövde + alt koyu etek
  add(g, G.rbox(12.6, 4.9, 8.8, 0.42), M.whitePlastic, [0, 2.48, 0]);
  add(g, G.rbox(12.75, 0.55, 8.95, 0.14), M.anodizedBlack, [0, 0.28, 0]);
  // Tarayıcı kapağı gölge çizgisi ve üst kapak
  add(g, G.box(12.65, 0.12, 8.85), mat('#0d1218', 0.9), [0, 4.26, 0]);
  add(g, G.rbox(12.6, 1.15, 8.8, 0.26), M.darkGray, [0, 4.86, 0]);
  // Kaldırma dudağı
  add(g, G.rbox(4.2, 0.16, 0.22, 0.04), M.silverPlastic, [0, 4.46, 4.42]);
  // Arka kâğıt tepsisi + kılavuz kanatları + kalın A4 kâğıt destesi
  add(g, G.rbox(8.4, 4.9, 0.34, 0.1), M.darkGray, [0, 6.65, -2.85], [-0.28, 0, 0]);
  add(g, G.box(7.0, 4.7, 0.42), mat('#f8fafc', 0.76), [0, 6.72, -2.52], [-0.28, 0, 0]);
  for (const sx of [-3.65, 3.65]) {
    add(g, G.box(0.22, 3.8, 0.65), M.gunmetal, [sx, 6.45, -2.62], [-0.28, 0, 0]);
  }
  // Ön çıkış yuvası + uzayan raf + grafik/yazı baskılı A4 kâğıt
  add(g, G.box(8.0, 1.25, 0.45), mat('#0b0f14', 0.92), [0, 1.95, 4.22]);
  add(g, G.rbox(8.2, 0.22, 3.6, 0.08), M.darkGray, [0, 1.28, 5.65]);
  add(g, G.plane(6.3, 4.2), texMat(printedPaperTex(), { rough: 0.78, side: THREE.DoubleSide }), [0, 1.44, 5.45], [-PI / 2 + 0.04, 0, 0]);
  // Eğimli ön LCD kontrol paneli
  const panel = group(g, [3.1, 3.92, 4.45], [-0.52, 0, 0]);
  add(panel, G.rbox(4.8, 1.35, 0.42, 0.1), M.matteBlack, [0, 0, 0]);
  add(panel, G.plane(2.35, 0.96), new THREE.MeshStandardMaterial({
    map: printerLcdTex(), emissive: '#38bdf8', emissiveMap: printerLcdTex(), emissiveIntensity: 0.75, roughness: 0.18,
  }), [-0.92, 0, 0.22], null, { cast: false });
  const ledMat = new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#22c55e', emissiveIntensity: 1.9, roughness: 0.25 });
  add(panel, G.cyl(0.22, 0.22, 0.12, 16), ledMat, [1.55, 0.22, 0.22], [PI / 2, 0, 0], { cast: false });
  add(panel, G.cyl(0.2, 0.2, 0.12, 16), M.silverPlastic, [0.85, -0.22, 0.22], [PI / 2, 0, 0]);
  add(panel, G.cyl(0.2, 0.2, 0.12, 16), mat('#ef4444', 0.45), [1.55, -0.22, 0.22], [PI / 2, 0, 0]);
  // Yan USB çıkış boğazı
  add(g, G.rbox(0.32, 0.72, 0.72, 0.06), M.blackPlastic, [-6.35, 1.35, -0.5]);
  g.userData.statusLed = ledMat;
  g.userData.cableExit = new THREE.Vector3(-6.45, 1.35, -0.5);
  g.userData.cableDir = new THREE.Vector3(-0.9, -0.1, 0.42).normalize();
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
    add(core, G.rbox(1.62, 0.86, 0.96, 0.06), mat('#b91c1c', 0.4), [0, 0, -0.35]);
    add(core, G.box(1.22, 0.28, 0.2), mat('#06080b', 0.92), [-0.04, 0.04, 0.08]);
    add(core, G.box(0.22, 0.42, 0.22), mat('#06080b', 0.92), [0.48, -0.04, 0.08]);
    add(core, arrayGeo(G.box(0.08, 0.04, 0.16), [...Array(7)].map((_, i) => [-0.46 + i * 0.135, 0.04, 0.1])), M.gold);
  }
  if (core) {
    // Soketlerin iç yüzeyi metal kalkanın önünde kalsın.
    const size = name === 'Ethernet' ? 1.94 : 2.2;
    core.scale.setScalar(size);
    if (name === 'HDMI' || name === 'USB-A' || name === 'Ethernet') {
      core.scale.z = 0.5;
      core.position.z = name === 'Ethernet' ? 0.76 : 0.5;
    }
    g.add(core);
  }
  return g;
}

function buildCasePanelScene(root, device, correctPort, options) {
  const pcCase = group(root, [-3.0, 0, -8.8]);
  // Kasa ayakları (kauçuk + krom halka)
  for (const sx of [-10.8, 10.8]) for (const sz of [-10.6, -2.0]) {
    add(pcCase, G.cyl(1.1, 1.28, 0.72, 20), M.rubber, [sx, 0.36, sz]);
    add(pcCase, G.torus(1.12, 0.06, 8, 20), M.aluminumDark, [sx, 0.56, sz], [PI / 2, 0, 0]);
  }
  // Ana ATX çelik şasi (27 × 22 × 12.6 cm)
  add(pcCase, G.rbox(27, 21.8, 12.6, 0.52), M.blackSteel, [0, 11.6, -6.3]);
  // Arka panel çevre sac flanşı ve yan panel parmak vidaları
  const flange = rrectShape(26.6, 21.4, 0.35);
  flange.holes = [rrectPath(25.2, 20.0, 0.25)];
  add(pcCase, extrude(flange, 0.14, 0.03, 4), M.gunmetal, [0, 11.6, -0.04]);
  for (const sx of [-13.0, 13.0]) for (const sy of [3.2, 11.6, 20.0]) {
    add(pcCase, G.cyl(0.32, 0.32, 0.48, 14), M.nickel, [sx, sy, 0.18], [PI / 2, 0, 0]);
  }

  // ---- Sol Üst: 120 mm Egzoz Fanı (arkasında dönen fan + tel/bal peteği ızgara)
  const fanG = group(pcCase, [-8.2, 17.6, 0.02]);
  add(fanG, G.rbox(6.8, 6.8, 0.22, 0.3), mat('#0d1015', 0.85), [0, 0, -0.1]);
  const exhFan = caseFan(12.0, { depth: 2.2, blades: 9, frame: M.blackSteel, blade: M.fanBlade });
  exhFan.scale.setScalar(0.52);
  exhFan.position.set(0, 0, -0.45);
  fanG.add(exhFan);
  const rotor = exhFan.getObjectByName('rotor');
  const grille = fanGrille(12.0, { rings: 5, material: M.steel, wire: 0.085 });
  grille.scale.setScalar(0.52);
  grille.position.set(0, 0, 0.12);
  fanG.add(grille);
  for (const sx of [-2.85, 2.85]) for (const sy of [-2.85, 2.85]) {
    add(fanG, G.cyl(0.18, 0.18, 0.16, 10), M.nickel, [sx, sy, 0.1], [PI / 2, 0, 0]);
  }

  // ---- Sağ Üst: Bal peteği havalandırma ızgarası
  const hexVent = holeAlpha('hw3d_hex_vent', { w: 256, h: 128, pitch: 18, r: 6.2, hex: true });
  const ventMat = new THREE.MeshStandardMaterial({
    color: '#22272f', roughness: 0.5, metalness: 0.72,
    alphaMap: hexVent, alphaTest: 0.45, side: THREE.DoubleSide,
  });
  add(pcCase, G.rbox(14.8, 5.4, 0.16, 0.2), mat('#0a0d12', 0.9), [4.2, 17.6, -0.02]);
  add(pcCase, G.plane(14.2, 4.8), ventMat, [4.2, 17.6, 0.08]);

  // ---- Orta: Vidalı fırçalanmış çelik/siyah I/O kalkanı
  const shieldBrush = brushedTex('hw3d_io_brush', { w: 256, h: 256, base: 145, amp: 32 });
  shieldBrush.repeat.set(4, 2);
  const shieldMat = new THREE.MeshStandardMaterial({
    color: '#9aa2ac', roughness: 0.34, metalness: 0.86, roughnessMap: shieldBrush,
  });
  add(pcCase, G.rbox(22.6, 6.7, 0.26, 0.22), M.anodizedBlack, [0, 10.6, 0.04]);
  add(pcCase, G.rbox(21.6, 5.9, 0.18, 0.14), shieldMat, [0, 10.6, 0.16]);
  for (const sx of [-10.3, 10.3]) for (const sy of [-2.45, 2.45]) {
    add(pcCase, G.cyl(0.2, 0.2, 0.14, 12), M.nickel, [sx, 10.6 + sy, 0.28], [PI / 2, 0, 0]);
  }

  // ---- Alt Sol: Gerçekçi PSU Bölmesi (ızgara + iecInlet + rocker anahtarı)
  const psuG = group(pcCase, [-5.6, 3.6, 0.06]);
  add(psuG, G.rbox(12.2, 4.6, 0.22, 0.18), M.matteBlack, [0, 0, 0]);
  add(psuG, G.plane(5.8, 3.4), ventMat, [-2.5, 0.2, 0.13]);
  const iec = iecInlet('iecC14');
  iec.rotation.y = PI;
  iec.scale.setScalar(0.88);
  iec.position.set(1.85, 0.05, 0.14);
  psuG.add(iec);
  const sw = rocker('psuSwitch');
  sw.rotation.y = PI;
  sw.scale.setScalar(0.95);
  sw.position.set(4.55, 0.05, 0.14);
  psuG.add(sw);
  add(psuG, G.plane(3.2, 1.15), texMat(psuSpecTex(), { rough: 0.45 }), [3.2, -1.6, 0.13], null, { cast: false });
  for (const sx of [-5.5, 5.5]) for (const sy of [-1.8, 1.8]) {
    add(psuG, G.cyl(0.2, 0.2, 0.12, 6), M.nickel, [sx, sy, 0.14], [PI / 2, 0, 0]);
  }

  // ---- Alt Sağ: PCIe Genişleme Yuvası Kapakları
  const pcieG = group(pcCase, [6.4, 3.6, 0.08]);
  add(pcCase, G.rbox(9.8, 4.6, 0.18, 0.16), mat('#0d1117', 0.85), [6.4, 3.6, 0.02]);
  for (let i = 0; i < 4; i++) {
    const yy = 1.45 - i * 0.96;
    add(pcieG, G.rbox(8.8, 0.68, 0.16, 0.05), M.gunmetal, [-0.1, yy, 0.08]);
    add(pcieG, G.plane(6.8, 0.42), ventMat, [-0.55, yy, 0.17]);
    add(pcieG, G.cyl(0.16, 0.16, 0.24, 10), M.nickel, [4.15, yy, 0.18], [PI / 2, 0, 0]);
  }

  // ---- 3 Hedef Port + Baskılı Simge Plakası + İnce Işıklı Etkileşim Halkası
  const slots = [];
  const xs = [-6.6, 0, 6.6];
  const accents = { HDMI: '#38bdf8', 'Ses çıkışı': PC99.lineOut, 'USB-A': '#3b82f6', Ethernet: '#22d3ee', SATA: '#ef4444' };

  options.forEach((optName, i) => {
    const acc = accents[optName] || '#38bdf8';
    const slotGroup = group(pcCase, [xs[i], 10.6, 0.3]);
    slotGroup.add(buildPortMesh(optName));

    // Port üzerinde baskılı/kabartmalı ikon + etiket
    add(slotGroup, G.plane(3.4, 1.44),
      new THREE.MeshBasicMaterial({ map: portIconTex(optName, acc), transparent: true }),
      [0, 2.08, 0.08], null, { cast: false });

    // Zarif, ince ışıklı etkileşim halkası (kaba neon kutu değil)
    const ringMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 0.55,
      roughness: 0.28, transparent: true, opacity: 0.58,
    });
    const frameShape = rrectShape(4.8, 3.1, 0.42);
    frameShape.holes = [rrectPath(4.58, 2.88, 0.34)];
    const ring = add(slotGroup, extrude(frameShape, 0.08, 0, 4), ringMat, [0, -0.02, 0.06], null, { cast: false });

    // Alt kenarda sade numara rozeti (1, 2, 3)
    add(slotGroup, G.plane(1.38, 0.9),
      new THREE.MeshBasicMaterial({ map: numBadgeTex(String(i + 1), '#38bdf8'), transparent: true }),
      [0, -2.06, 0.14], null, { cast: false });

    // Görünmez tıklama alanı
    const hit = add(slotGroup, G.box(5.4, 4.6, 2.2),
      new THREE.MeshBasicMaterial({ visible: false }), [0, 0.2, 0.7], null, { cast: false, receive: false });
    hit.userData.optionName = optName;

    slotGroup.updateWorldMatrix(true, false);
    const wm = new THREE.Vector3();
    slotGroup.getWorldPosition(wm);

    slots.push({
      name: optName, group: slotGroup, ring, ringMat, hit,
      approachPos: wm.clone().add(new THREE.Vector3(0, 0, 4.8)),
      seatedPos: wm.clone().add(new THREE.Vector3(0, 0, 1.32)),
      wrongPos: wm.clone().add(new THREE.Vector3(0, 0, 2.75)),
    });
  });

  // ---- Çevre Birimi + Ultra Detaylı 3B Kablo Fişi
  let peripheral = null;
  let plug = null;
  let cableMat = null;
  let cableRadius = 0.24;
  let isFlatSATA = false;
  let powerMix = 0;

  if (device.includes('HDMI')) {
    peripheral = buildMonitor('off');
    peripheral.position.set(14.8, 0, 2.2);
    peripheral.rotation.y = -0.46;
    plug = buildHDMIPlug();
    cableMat = braidedCableMat('hw3d_braid_hdmi', '#14171c', '#334155');
    cableRadius = 0.29;
  } else if (device.includes('Kulaklık')) {
    peripheral = buildHeadphones();
    peripheral.position.set(13.0, 0, 4.8);
    plug = buildAudioJackPlug();
    cableMat = braidedCableMat('hw3d_braid_aud', '#161b22', '#475569');
    cableRadius = 0.18;
  } else if (device.includes('fare')) {
    peripheral = buildMouse();
    peripheral.position.set(12.2, 0, 6.2);
    peripheral.rotation.y = -0.3;
    plug = buildUSBAPlug();
    cableMat = braidedCableMat('hw3d_braid_usb', '#151920', '#384659');
    cableRadius = 0.2;
  } else if (device.includes('Ağ kablosu')) {
    peripheral = buildRouter();
    peripheral.position.set(14.2, 0, 3.0);
    peripheral.rotation.y = -0.34;
    plug = buildRJ45Plug();
    cableMat = mat('#2563eb', 0.45, 0.08);
    cableRadius = 0.27;
  } else if (device.includes('SSD')) {
    peripheral = buildSSD25({ label: 'NOVATRON', capacity: '512 GB' });
    peripheral.scale.setScalar(1.22);
    peripheral.position.set(11.6, 0.02, 4.8);
    peripheral.rotation.y = -0.52;
    // SSD arka 7-pin SATA portuna gerçek bir arka fiş takalım!
    const rearPlug = buildSATAPlug(false);
    rearPlug.scale.setScalar(0.84);
    rearPlug.rotation.y = PI;
    rearPlug.position.set(-1.9, 0.36, -5.85);
    peripheral.add(rearPlug);
    peripheral.userData.cableExit = new THREE.Vector3(-1.9, 0.36, -6.9);
    peripheral.userData.cableDir = new THREE.Vector3(-0.2, 0.0, -0.98).normalize();
    plug = buildSATAPlug(true);
    cableMat = new THREE.MeshStandardMaterial({ map: sataRibbonTex(), roughness: 0.42, metalness: 0.06, side: THREE.DoubleSide });
    isFlatSATA = true;
  } else if (device.includes('yazıcı')) {
    peripheral = buildPrinter();
    peripheral.position.set(14.5, 0, 2.8);
    peripheral.rotation.y = -0.4;
    plug = buildUSBAPlug();
    cableMat = braidedCableMat('hw3d_braid_pr', '#1e293b', '#64748b');
    cableRadius = 0.24;
  }

  root.add(peripheral);
  plug.scale.setScalar(1.72);
  const readyPos = new THREE.Vector3(-1.2, 4.8, 5.8);
  plug.position.copy(readyPos);
  plug.rotation.set(0.16, -0.22, 0);
  root.add(plug);

  let cableMesh = null;
  peripheral.updateWorldMatrix(true, true);
  const cableStart = peripheral.userData.cableExit.clone().applyMatrix4(peripheral.matrixWorld);
  const worldExitDir = (peripheral.userData.cableDir || new THREE.Vector3(-1, 0, 0.4))
    .clone()
    .transformDirection(peripheral.matrixWorld)
    .normalize();
  const tailDirWorld = new THREE.Vector3();
  const tailQuat = new THREE.Quaternion();

  function updateCable() {
    plug.updateWorldMatrix(true, false);
    const tail = plug.userData.tailLocal.clone().applyMatrix4(plug.matrixWorld);
    plug.getWorldQuaternion(tailQuat);
    tailDirWorld.set(0, 0, 1).applyQuaternion(tailQuat).normalize();
    const minY = isFlatSATA ? 0.2 : cableRadius + 0.05;
    const p1 = cableStart.clone().addScaledVector(worldExitDir, isFlatSATA ? 3.2 : 2.8);
    p1.y = Math.max(minY, Math.min(p1.y, isFlatSATA ? 0.55 : 1.7));
    const pMid = cableStart.clone().lerp(tail, 0.5);
    pMid.y = Math.max(minY, Math.min(pMid.y * 0.42, 1.35));
    pMid.z += isFlatSATA ? 0.8 : 2.2;
    const p2 = tail.clone().addScaledVector(tailDirWorld, 3.2);
    p2.y = Math.max(minY, tail.y * 0.58);
    const curve = new THREE.CatmullRomCurve3([cableStart, p1, pMid, p2, tail]);
    const geo = isFlatSATA
      ? ribbonGeo(curve, 1.48, 0.24, 48, new THREE.Vector3(0, 1, 0))
      : new THREE.TubeGeometry(curve, 40, cableRadius, 12, false);
    if (cableMesh) {
      cableMesh.geometry.dispose();
      cableMesh.geometry = geo;
    } else {
      cableMesh = new THREE.Mesh(geo, cableMat);
      cableMesh.castShadow = true;
      cableMesh.receiveShadow = true;
      root.add(cableMesh);
    }
  }
  updateCable();

  return {
    slots,
    cameraPos: new THREE.Vector3(2.5, 14.6, 33.0),
    cameraTarget: new THREE.Vector3(2.0, 9.2, -2.2),
    zoomPos: new THREE.Vector3(-3.0, 11.4, 12.5),
    zoomTarget: new THREE.Vector3(-3.0, 10.6, -8.5),
    onStateChange(chosen, progress, time) {
      // Kasa arkasındaki 120 mm egzoz fanı sürekli döner
      if (rotor) rotor.rotation.z = time * 6.5;
      // Router durum LED'leri canlı biçimde yanıp söner
      if (peripheral.userData.leds) {
        peripheral.userData.leds.forEach((l) => {
          l.mat.emissiveIntensity = l.rate === 0 ? 1.8 : (Math.sin(time * l.rate + l.phase) > -0.25 ? 2.2 : 0.22);
        });
      }
      // Fare kaydırma tekerleği hafif canlılık
      if (peripheral.userData.wheel) {
        peripheral.userData.wheel.rotation.x = Math.sin(time * 0.9) * 0.15;
      }
      // Yazıcı durum LED'i hafifçe nefes alır
      if (peripheral.userData.statusLed) {
        peripheral.userData.statusLed.emissiveIntensity = 1.65 + Math.sin(time * 2.2) * 0.35;
      }

      if (!chosen) {
        plug.position.set(readyPos.x, readyPos.y + Math.sin(time * 2.1) * 0.22, readyPos.z);
        plug.rotation.set(0.16, -0.22 + Math.sin(time * 1.2) * 0.08, 0);
        powerMix = Math.max(0, powerMix - 0.08);
        peripheral.userData.setPowerMix?.(powerMix);
      } else {
        const slot = slots.find(s => s.name === chosen);
        const isRight = chosen === correctPort;
        if (progress < 0.48) {
          const t = easeOut(progress / 0.48);
          plug.position.lerpVectors(readyPos, slot.approachPos, t);
          plug.rotation.set(THREE.MathUtils.lerp(0.16, 0, t), THREE.MathUtils.lerp(-0.22, 0, t), 0);
        } else if (isRight) {
          const t = easeOutBack((progress - 0.48) / 0.52);
          plug.position.lerpVectors(slot.approachPos, slot.seatedPos, Math.min(1.03, t));
          plug.rotation.set(0, 0, 0);
        } else {
          // Çarpma + yaylı geri sekme ve sönümlü yatay titreşim
          const p = (progress - 0.48) / 0.52;
          if (p < 0.42) {
            const t = easeOut(p / 0.42);
            plug.position.lerpVectors(slot.approachPos, slot.wrongPos, t);
            plug.rotation.set(0, 0, 0);
          } else {
            const b = (p - 0.42) / 0.58;
            const recoil = Math.sin(b * PI) * 0.55;
            const shake = Math.sin(b * PI * 6) * (1 - b) * 0.16;
            plug.position.copy(slot.wrongPos);
            plug.position.z += recoil;
            plug.position.x += shake;
            plug.rotation.set(0, shake * 0.35, shake * 0.6);
          }
        }
        // HDMI takıldığında IPS ekran yumuşakça açılır
        const wantOn = isRight && progress > 0.72 ? 1 : 0;
        powerMix = THREE.MathUtils.lerp(powerMix, wantOn, wantOn ? 0.09 : 0.18);
        peripheral.userData.setPowerMix?.(powerMix);
      }
      updateCable();
    },
  };
}

// ================================================================ 3B Kasa İçi · Modern ATX Anakart Sahnesi
function buildArticulatedDDR5Slot(parent) {
  const g = group(parent, [0, 0, 0]);
  const L = 13.9;
  add(g, G.box(L, 0.85, 0.74), mat('#181c22', 0.42), [0, 0.425, 0]);
  add(g, G.box(12.95, 0.05, 0.16), mat('#050608', 0.9), [0, 0.855, 0]);
  // DDR5 çentik anahtarı
  add(g, G.box(0.2, 0.22, 0.2), mat('#181c22', 0.45), [-0.5, 0.82, 0]);
  // Hareketli yan kilit mandalları
  const makeLatch = (sx) => {
    const pivot = group(g, [sx * (L / 2 + 0.05), 0.35, 0]);
    add(pivot, G.rbox(0.56, 1.85, 0.72, 0.08), mat('#dce3ec', 0.38), [sx * 0.08, 0.75, 0]);
    add(pivot, G.box(0.32, 0.18, 0.78), mat('#94a3b8', 0.35), [sx * 0.22, 1.66, 0]);
    return pivot;
  };
  const leftLatch = makeLatch(-1);
  const rightLatch = makeLatch(1);
  return { group: g, leftLatch, rightLatch };
}

function buildMotherboardScene(root, device, correctPort, options) {
  const board = group(root, [0, 0.44, -0.8]);
  // Pirinç yükseltme ayakları (standoffs)
  for (const sx of [-13.5, 0, 13.5]) for (const sz of [-10.0, 10.0]) {
    add(root, G.cyl(0.42, 0.42, 0.44, 6), M.gold, [sx, 0.22, sz - 0.8]);
  }
  const pcb = pcbTex('hw3d_mobo_v2', {
    w: 30, h: 23, ppc: 38, base: '#12171d', trace: '#253240', silk: '#cbd5e1', density: 1.25,
    labels: [
      { t: 'NOVATRON B850-PRO', x: 2.2, y: 20.6, s: 0.56, b: true },
      { t: 'DDR5 BOOST', x: 16.5, y: 20.0, s: 0.34, b: true },
      { t: 'AM5 · PCIe 5.0', x: 7.4, y: 15.2, s: 0.34, b: true },
      { t: 'SATA 6G', x: 24.4, y: 14.8, s: 0.32, b: true },
    ],
    holes: [[1.2, 1.2], [15.0, 1.2], [28.8, 1.2], [1.2, 21.8], [15.0, 21.8], [28.8, 21.8]],
  });
  add(board, G.rbox(30, 0.36, 23, 0.14), M.fr4Edge, [0, 0.18, 0]);
  add(board, G.plane(29.8, 22.8), texMat(pcb, { rough: 0.42, metal: 0.08 }), [0, 0.368, 0], [-PI / 2, 0, 0], { cast: false });

  // Kanatçıklı VRM soğutucuları (board.js finSink) — sıfır çakışmalı yerleşim
  finSink(board, { x: -12.6, z: -2.4, w: 2.8, d: 10.6, h: 2.2, fins: 9, axis: 'z', color: M.gunmetal, y: 0.36 });
  add(board, G.rbox(2.9, 0.24, 10.7, 0.08), M.anodizedBlack, [-12.6, 2.58, -2.4]);
  finSink(board, { x: -4.4, z: -9.85, w: 9.8, d: 2.1, h: 1.95, fins: 10, axis: 'x', color: M.gunmetal, y: 0.36 });
  add(board, G.rbox(9.9, 0.22, 2.2, 0.08), M.anodizedBlack, [-4.4, 2.32, -9.85]);

  // Güç bobinleri (chokes) ve katı kapasitörler (caps)
  chokes(board, [[-10.2, -5.0], [-10.2, -3.7], [-10.2, -2.4], [-10.2, -1.1], [-10.2, 0.2], [-7.0, -7.85], [-5.6, -7.85], [-4.2, -7.85], [-2.8, -7.85], [-1.4, -7.85]], 0.9, 0.58);
  caps(board, [[-9.05, -5.0], [-9.05, -3.8], [-9.05, -2.6], [-9.05, -1.4], [-9.05, -0.2], [-6.8, -6.78], [-5.4, -6.78], [-4.0, -6.78], [-2.6, -6.78]], { r: 0.32, h: 0.88, solid: true });

  // M.2 NVMe soğutucu plakası ve yonga seti zırhı
  armorSink(board, { x: -4.4, z: 6.45, w: 9.6, d: 1.4, h: 0.65, color: M.gunmetal, grooves: 4, axis: 'z', y: 0.36 });
  add(board, G.cyl(0.24, 0.24, 0.14, 10), M.nickel, [-8.8, 1.04, 6.45]);
  armorSink(board, { x: 9.2, z: 7.4, w: 5.4, d: 5.2, h: 0.85, color: M.anodizedBlack, grooves: 6, axis: 'x', y: 0.36 });
  add(board, G.box(3.4, 0.06, 0.16), led('#38bdf8', 1.4), [9.2, 1.24, 9.2], null, { cast: false });

  // Çelik takviyeli PCIe x16 yuvası
  const pcie = expSlot(board, { x: -4.6, z0: 8.65, type: 'pcie16armor', color: '#1b1f25' });
  pcie.rotation.y = PI / 2;
  pcie.position.set(-9.0, 0.36, 8.65);
  // CMOS pil yuvası ve alt pin başlığı
  add(board, G.cyl(1.1, 1.1, 0.2, 24), M.blackPlastic, [2.8, 0.46, 7.6]);
  add(board, G.cyl(0.98, 0.98, 0.3, 24), M.nickel, [2.8, 0.62, 7.6]);
  pinHeader(board, { x: 0.2, z: 10.6, cols: 9, rows: 2, color: '#15191f' });

  // 3 hedef yuva bölgesi — ATX anakarttaki gerçek sabit fiziksel konumlarında (rozet 1/2/3 sırası options'tan gelir)
  const fixedLayout = {
    'İşlemci soketi': { x: -4.4, z: -1.0 },
    'RAM yuvası': { x: 4.8, z: -1.2 },
    'SATA': { x: 11.4, z: -1.2 },
  };
  const slots = [];
  let ramLatches = null;
  let cpuPlatePivot = null;
  let cpuLeverPivot = null;

  options.forEach((optName, i) => {
    const pos = fixedLayout[optName] || { x: (i - 1) * 7.6, z: -1.0 };
    const sg = group(board, [pos.x, 0.36, pos.z]);
    let fw = 6.2, fd = 6.2;

    if (optName === 'İşlemci soketi') {
      fw = 7.6; fd = 9.7;
      // AM5 üst & alt tutucu braketleri
      for (const sz of [-4.4, 4.4]) {
        add(sg, G.rbox(7.2, 0.92, 0.95, 0.14), M.matteBlack, [0, 0.46, sz]);
        for (const sx of [-2.9, 2.9]) add(sg, G.cyl(0.22, 0.22, 0.18, 6), M.nickel, [sx, 0.96, sz]);
      }
      // Siyah LGA1718 çerçevesi ve altın kontak dizisi
      add(sg, G.box(5.1, 0.38, 5.1), M.matteBlack, [0, 0.19, 0]);
      add(sg, G.plane(4.1, 4.1), texMat(lgaPinGridTex(), { rough: 0.32, metal: 0.72 }), [0, 0.386, 0], [-PI / 2, 0, 0], { cast: false });
      // Menteşeli yük plakası (beklerken hafif açık durur ki altın pinler görülsün!)
      cpuPlatePivot = group(sg, [0, 0.72, -2.75]);
      const plate = rrectShape(5.55, 5.6, 0.28);
      plate.holes = [rrectPath(3.65, 3.85, 0.22)];
      add(cpuPlatePivot, extrude(plate, 0.08, 0.01, 4), M.nickel, [0, 0, 2.75], [-PI / 2, 0, 0]);
      // Yan mandal kolu (menteşeli)
      cpuLeverPivot = group(sg, [3.15, 0.48, -2.8]);
      add(cpuLeverPivot, G.cyl(0.085, 0.085, 6.2, 10), M.nickel, [0, 0, 3.1], [PI / 2, 0, 0]);
      add(cpuLeverPivot, G.rbox(0.45, 0.16, 0.85, 0.05), M.nickel, [0.16, 0, 6.25]);
    } else if (optName === 'RAM yuvası') {
      fw = 3.2; fd = 15.2;
      // İkincil DDR5 kanalı (görsel gerçekçilik) + aktif ana yuva
      const aux = buildArticulatedDDR5Slot(sg);
      aux.group.position.set(1.35, 0, 0);
      aux.group.rotation.y = PI / 2;
      const main = buildArticulatedDDR5Slot(sg);
      main.group.rotation.y = PI / 2;
      main.group.position.set(-0.35, 0, 0);
      ramLatches = { left: main.leftLatch, right: main.rightLatch };
    } else if (optName === 'SATA') {
      fw = 3.8; fd = 5.4;
      for (const dz of [-1.25, 1.25]) {
        add(sg, G.rbox(1.9, 1.15, 1.15, 0.06), mat('#b91c1c', 0.4), [0, 0.58, dz]);
        add(sg, G.box(1.42, 0.09, 0.36), mat('#07080a', 0.92), [-0.04, 1.17, dz]);
        add(sg, G.box(0.28, 0.09, 0.62), mat('#07080a', 0.92), [0.54, 1.17, dz + 0.1]);
        add(sg, arrayGeo(G.box(0.08, 0.08, 0.08), [...Array(7)].map((_, k) => [-0.48 + k * 0.14, 1.12, dz])), M.gold);
      }
    }

    const ringMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 0.55,
      roughness: 0.28, transparent: true, opacity: 0.55,
    });
    const frame = rrectShape(fw + 0.7, fd + 0.7, 0.36);
    frame.holes = [rrectPath(fw + 0.44, fd + 0.44, 0.28)];
    const ring = add(sg, extrude(frame, 0.08, 0, 4), ringMat, [0, 0.14, 0], [-PI / 2, 0, 0], { cast: false });

    add(sg, G.plane(1.38, 0.86),
      new THREE.MeshBasicMaterial({ map: numBadgeTex(String(i + 1), '#38bdf8'), transparent: true }),
      [0, 0.22, optName === 'İşlemci soketi' ? fd / 2 + 0.97 : fd / 2 + 1.35], [-PI / 2, 0, 0], { cast: false });

    const hit = add(sg, G.box(fw + 1.0, 3.2, fd + 1.0),
      new THREE.MeshBasicMaterial({ visible: false }), [0, 1.2, 0], null, { cast: false, receive: false });
    hit.userData.optionName = optName;

    sg.updateWorldMatrix(true, false);
    const wp = new THREE.Vector3();
    sg.getWorldPosition(wp);
    const slotOffsetX = optName === 'RAM yuvası' ? -0.35 : 0;
    slots.push({
      name: optName, group: sg, ring, ringMat, hit,
      approachPos: wp.clone().add(new THREE.Vector3(slotOffsetX, 5.4, 0)),
      seatedPos: wp.clone().add(new THREE.Vector3(slotOffsetX, optName === 'RAM yuvası' ? 0.52 : 0.04, 0)),
      wrongPos: wp.clone().add(new THREE.Vector3(slotOffsetX, 2.35, 0)),
    });
  });

  // Takılacak 3B donanım parçası
  let part, readyRot;
  if (device.includes('Bellek')) {
    part = buildRAM('ddr5', { heatspreader: true, rgb: '#38bdf8', capacity: '16 GB' });
    readyRot = new THREE.Euler(0.1, PI / 2 - 0.25, 0);
  } else {
    part = buildCPU('am5');
    part.scale.setScalar(1.08);
    readyRot = new THREE.Euler(0.24, 0.22, 0);
  }
  const readyPos = new THREE.Vector3(0.5, 8.6, 6.2);
  part.position.copy(readyPos);
  part.rotation.copy(readyRot);
  root.add(part);

  return {
    slots,
    cameraPos: new THREE.Vector3(1.5, 22.8, 22.8),
    cameraTarget: new THREE.Vector3(1.5, 1.2, -0.6),
    zoomPos: new THREE.Vector3(1.2, 12.6, 10.6),
    zoomTarget: new THREE.Vector3(1.2, 1.0, -1.3),
    onStateChange(chosen, progress, time) {
      const isRam = device.includes('Bellek');
      let latchAmt = 0; // 0 = açık, 1 = kapalı
      let plateAmt = 0; // 0 = açık (pinler görünür), 1 = kapalı

      if (!chosen) {
        part.position.set(readyPos.x, readyPos.y + Math.sin(time * 2.1) * 0.28, readyPos.z);
        part.rotation.set(readyRot.x, readyRot.y + Math.sin(time * 1.1) * 0.14, 0);
      } else {
        const slot = slots.find(s => s.name === chosen);
        const isRight = chosen === correctPort;
        const targetRotY = isRam ? PI / 2 : 0;
        if (progress < 0.48) {
          const t = easeOut(progress / 0.48);
          part.position.lerpVectors(readyPos, slot.approachPos, t);
          part.rotation.set(THREE.MathUtils.lerp(readyRot.x, 0, t), THREE.MathUtils.lerp(readyRot.y, targetRotY, t), 0);
        } else if (isRight) {
          const t = easeOutBack((progress - 0.48) / 0.52);
          part.position.lerpVectors(slot.approachPos, slot.seatedPos, Math.min(1.02, t));
          part.rotation.set(0, targetRotY, 0);
          latchAmt = THREE.MathUtils.clamp((progress - 0.68) / 0.32, 0, 1);
          plateAmt = THREE.MathUtils.clamp((progress - 0.72) / 0.28, 0, 1);
        } else {
          const p = (progress - 0.48) / 0.52;
          if (p < 0.42) {
            const t = easeOut(p / 0.42);
            part.position.lerpVectors(slot.approachPos, slot.wrongPos, t);
            part.rotation.set(0, targetRotY, 0);
          } else {
            const b = (p - 0.42) / 0.58;
            const recoil = Math.sin(b * PI) * 0.9;
            const shake = Math.sin(b * PI * 6) * (1 - b) * 0.14;
            part.position.copy(slot.wrongPos);
            part.position.y += recoil;
            part.position.x += shake;
            part.rotation.set(shake * 0.25, targetRotY, shake * 0.5);
          }
        }
      }
      // DDR5 yan mandalları RAM oturunca fiziksel olarak kapanır!
      if (ramLatches) {
        const openAngle = 0.42;
        ramLatches.left.rotation.z = THREE.MathUtils.lerp(openAngle, 0.02, latchAmt);
        ramLatches.right.rotation.z = THREE.MathUtils.lerp(-openAngle, -0.02, latchAmt);
      }
      // AM5 yük plakası ve mandal kolu CPU oturunca kapanır!
      if (cpuPlatePivot) cpuPlatePivot.rotation.x = THREE.MathUtils.lerp(-0.92, 0.0, plateAmt);
      if (cpuLeverPivot) cpuLeverPivot.rotation.x = THREE.MathUtils.lerp(-0.68, 0.0, plateAmt);
    },
  };
}

// ================================================================ 3B Yazılım / Donanım Masaüstü Sahnesi
function buildMechanicalKeyboard(parent) {
  const kb = group(parent, [0, 0, -0.9], [0.06, 0, 0]);
  // Anodize alüminyum gövde + hafif RGB yan şerit
  add(kb, G.rbox(12.4, 0.55, 4.4, 0.16), M.gunmetal, [0, 0.28, 0]);
  add(kb, G.rbox(11.9, 0.14, 3.9, 0.08), mat('#11151c', 0.6), [0, 0.56, 0]);
  add(kb, G.box(12.2, 0.06, 0.08), led('#38bdf8', 1.4), [0, 0.24, 2.2], null, { cast: false });
  // Kademeli tuş sıraları (mekanik tuş kapakları)
  const keyAlpha = mat('#2a313c', 0.48);
  const keyMod = mat('#404b5c', 0.44);
  const keyAcc = mat('#2563eb', 0.36);
  const alphaList = [], modList = [], accList = [];
  for (let row = 0; row < 5; row++) {
    const z = -1.42 + row * 0.72;
    const h = 0.28 + (4 - row) * 0.02;
    if (row === 4) {
      // Alt sıra + tam hizalı boşluk çubuğu
      for (const x of [-4.95, -4.02, -3.09, 3.09, 4.02, 4.95]) modList.push([x, 0.68, z, 0, 0, 0, 1.24, 1, 1]);
      alphaList.push([0, 0.68, z, 0, 0, 0, 7.6, 1, 1]);
    } else {
      const cols = 14;
      for (let c = 0; c < cols; c++) {
        const x = -5.0 + c * 0.77;
        if (row === 0 && c === 0) accList.push([x, 0.68 + h * 0.05, z, 0, 0, 0, 1, 1, 1]);
        else if (row === 2 && c === 13) accList.push([x, 0.68 + h * 0.05, z, 0, 0, 0, 1.2, 1, 1]);
        else if (c === 0 || c === 13) modList.push([x, 0.68 + h * 0.05, z, 0, 0, 0, 1.08, 1, 1]);
        else alphaList.push([x, 0.68 + h * 0.05, z, 0, 0, 0, 0.96, 1, 1]);
      }
    }
  }
  const keyGeo = G.rbox(0.62, 0.28, 0.58, 0.06);
  if (alphaList.length) add(kb, arrayGeo(keyGeo, alphaList), keyAlpha);
  if (modList.length) add(kb, arrayGeo(keyGeo, modList), keyMod);
  if (accList.length) add(kb, arrayGeo(keyGeo, accList), keyAcc);
  return kb;
}

function buildGlassTower(parent) {
  const tower = group(parent, [-12.6, 0, -6.5]);
  // Ayaklar + çelik iskelet
  for (const sx of [-2.0, 2.0]) for (const sz of [-3.6, 3.6]) {
    add(tower, G.cyl(0.42, 0.48, 0.45, 12), M.rubber, [sx, 0.22, sz]);
  }
  add(tower, G.rbox(5.4, 11.4, 9.4, 0.28), M.blackSteel, [0, 6.15, 0]);
  // Ön hava ızgarası + zarif güç düğmesi + dikey LED şeridi
  const frontMesh = holeAlpha('hw3d_tw_mesh', { w: 128, h: 256, pitch: 18, r: 6, hex: true });
  add(tower, G.plane(4.6, 9.8), new THREE.MeshStandardMaterial({
    color: '#1b212a', roughness: 0.48, metalness: 0.72, alphaMap: frontMesh, alphaTest: 0.42, side: THREE.DoubleSide,
  }), [0, 6.15, 4.74]);
  add(tower, G.box(0.16, 8.8, 0.12), led('#38bdf8', 1.8), [2.56, 6.15, 4.72], null, { cast: false });
  add(tower, G.cyl(0.26, 0.26, 0.12, 16), led('#38bdf8', 1.9), [1.4, 11.88, 3.6], null, { cast: false });

  // İç bileşen silüetleri (sağ yan temperli cam pencere arkasında)
  add(tower, G.rbox(4.8, 2.4, 8.9, 0.1), M.matteBlack, [0, 1.75, 0]); // PSU bölmesi
  add(tower, G.box(0.25, 6.8, 5.6), M.pcbBlack, [0.4, 6.8, -0.6]); // Anakart
  add(tower, G.box(0.45, 2.1, 0.18), led('#38bdf8', 2.0), [0.85, 8.1, 0.85], null, { cast: false }); // RGB RAM
  add(tower, G.box(0.45, 2.1, 0.18), led('#6366f1', 2.0), [0.85, 8.1, 1.18], null, { cast: false });
  add(tower, G.rbox(2.1, 0.65, 5.4, 0.08), M.gunmetal, [1.2, 5.4, 0.4]); // GPU sırtı
  const rearFan = caseFan(12.0, { depth: 2.0, blades: 9, rgb: '#38bdf8', blade: M.fanBladeClear });
  rearFan.scale.setScalar(0.32);
  rearFan.position.set(0.3, 8.8, -3.5);
  tower.add(rearFan);

  // Temperli cam yan pencere
  add(tower, G.rbox(0.14, 10.6, 8.6, 0.06), M.glass, [2.73, 6.2, 0], null, { cast: false });
  return { tower, fanRotor: rearFan.getObjectByName('rotor') };
}

function buildSoftwareScene(root, device, correctPort, options) {
  const isWord = device.includes('Word');
  const mon = buildMonitor(isWord ? 'word' : 'win11');
  mon.position.set(0, 0, -6.2);
  mon.userData.setPowerMix(1);
  root.add(mon);

  const { fanRotor } = buildGlassTower(root);
  buildMechanicalKeyboard(root);
  const deskMouse = buildMouse();
  deskMouse.scale.setScalar(0.68);
  deskMouse.position.set(8.6, 0, -0.8);
  deskMouse.rotation.y = 0.08;
  root.add(deskMouse);

  // 3 adet şık cam/anodize 3B kategori kaidesi
  const slots = [];
  const xs = [-8.6, 0, 8.6];
  const accents = { 'Sistem yazılımı': '#38bdf8', 'Uygulama yazılımı': '#a855f7', 'Donanım': '#f59e0b' };
  const glassDeck = physMat('hw3d_ped_glass', {
    color: '#93c5fd', roughness: 0.08, metalness: 0.05,
    transparent: true, opacity: 0.34, clearcoat: 1, clearcoatRoughness: 0.04,
  });

  options.forEach((optName, i) => {
    const col = accents[optName] || '#38bdf8';
    const sg = group(root, [xs[i], 0, 6.2]);
    // Anodize alüminyum kaide + cam üst plaka
    add(sg, G.rbox(6.4, 0.68, 5.2, 0.24), M.anodizedBlack, [0, 0.34, 0]);
    add(sg, G.rbox(6.1, 0.14, 4.9, 0.18), M.gunmetal, [0, 0.72, 0]);
    add(sg, G.rbox(5.8, 0.16, 4.6, 0.14), glassDeck, [0, 0.87, 0], null, { cast: false });

    const iconGroup = group(sg, [0, 2.55, -0.25]);
    if (optName === 'Sistem yazılımı') {
      add(iconGroup, G.torus(1.08, 0.24, 14, 30), mat(col, 0.22, 0.75), [0, 0, 0]);
      add(iconGroup, G.torus(0.54, 0.1, 10, 24), M.nickel, [0, 0, 0]);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * PI * 2;
        add(iconGroup, G.rbox(0.42, 0.44, 0.34, 0.06), mat(col, 0.22, 0.75), [Math.cos(a) * 1.42, Math.sin(a) * 1.42, 0], [0, 0, a]);
      }
    } else if (optName === 'Uygulama yazılımı') {
      add(iconGroup, G.rbox(2.3, 2.75, 0.22, 0.12), mat(col, 0.28, 0.42), [-0.32, 0.08, -0.22]);
      add(iconGroup, G.rbox(2.35, 2.75, 0.22, 0.12), mat('#e2e8f0', 0.3, 0.15), [0.28, -0.08, 0.22]);
      add(iconGroup, G.box(1.5, 0.22, 0.08), mat(col, 0.35), [0.28, 0.52, 0.36]);
      add(iconGroup, G.box(1.5, 0.15, 0.08), M.gray, [0.28, 0.08, 0.36]);
      add(iconGroup, G.box(1.05, 0.15, 0.08), M.gray, [0.05, -0.32, 0.36]);
    } else {
      add(iconGroup, G.rbox(2.6, 0.36, 2.6, 0.09), M.pcbGreen, [0, 0, 0], [0.42, 0.28, 0]);
      add(iconGroup, G.rbox(1.65, 0.32, 1.65, 0.08), M.nickel, [0, 0.32, 0.12], [0.42, 0.28, 0]);
      add(iconGroup, arrayGeo(G.box(0.18, 0.06, 0.18), [[-0.9, 0.22, -0.9], [0.9, 0.22, -0.9], [-0.9, 0.22, 0.9], [0.9, 0.22, 0.9]]), M.gold, [0, 0, 0], [0.42, 0.28, 0]);
    }

    const ringMat = new THREE.MeshStandardMaterial({
      color: col, emissive: col, emissiveIntensity: 0.65, roughness: 0.25, transparent: true, opacity: 0.6,
    });
    const frame = rrectShape(6.7, 5.5, 0.38);
    frame.holes = [rrectPath(6.46, 5.26, 0.3)];
    const ring = add(sg, extrude(frame, 0.08, 0, 4), ringMat, [0, 0.96, 0], [-PI / 2, 0, 0], { cast: false });

    add(sg, G.plane(1.45, 0.92),
      new THREE.MeshBasicMaterial({ map: numBadgeTex(String(i + 1), col), transparent: true }),
      [0, 0.99, 2.02], [-PI / 2, 0, 0], { cast: false });

    const hit = add(sg, G.box(6.8, 4.8, 5.6),
      new THREE.MeshBasicMaterial({ visible: false }), [0, 2.2, 0], null, { cast: false, receive: false });
    hit.userData.optionName = optName;

    slots.push({ name: optName, group: sg, iconGroup, ring, ringMat, hit, pos: new THREE.Vector3(xs[i], 1.25, 6.2) });
  });

  let beam = null;
  const beamMat = led('#38bdf8', 2.2);
  const beamStart = new THREE.Vector3(0, 9.2, -5.4);

  return {
    slots,
    cameraPos: new THREE.Vector3(0, 14.8, 24.8),
    cameraTarget: new THREE.Vector3(0, 4.6, -0.5),
    zoomPos: new THREE.Vector3(0, 10.6, 11.2),
    zoomTarget: new THREE.Vector3(0, 8.2, -6.0),
    onStateChange(chosen, progress, time) {
      if (fanRotor) fanRotor.rotation.z = time * 6.0;
      slots.forEach((s, i) => {
        s.iconGroup.rotation.y = time * 0.65 + i * 1.1;
        s.iconGroup.position.y = 2.55 + Math.sin(time * 2.0 + i) * 0.16;
      });
      if (chosen) {
        const slot = slots.find(s => s.name === chosen);
        const end = beamStart.clone().lerp(slot.pos.clone().add(new THREE.Vector3(0, 1.85, 0)), easeOut(progress));
        const curve = new THREE.CatmullRomCurve3([beamStart, new THREE.Vector3(end.x * 0.5, 7.6, 0.5), end]);
        const geo = new THREE.TubeGeometry(curve, 24, 0.15, 10, false);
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

function easeOutBack(t) {
  const c = Math.max(0, Math.min(1, t));
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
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
            <span class="hw3d-pill"><span class="hw3d-dot" aria-hidden="true"></span><b>${device}</b></span>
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
        renderer.toneMappingExposure = 1.1;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowMap;

        scene = new THREE.Scene();
        scene.background = new THREE.Color('#0f1620');
        scene.fog = new THREE.FogExp2('#0f1620', 0.0082);
        pmrem = new THREE.PMREMGenerator(renderer);
        envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = envTex;
        scene.environmentIntensity = 0.88;

        // Kesintisiz koyu stüdyo ufuk kubbesi
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(95, 32, 20),
          new THREE.MeshBasicMaterial({ map: studioDomeTex(), side: THREE.BackSide, fog: false })
        );
        scene.add(dome);

        camera = new THREE.PerspectiveCamera(35, 16 / 10, 0.5, 280);
        controls = new OrbitControls(camera, canvas);
        controls.enableDamping = true;
        controls.dampingFactor = 0.075;
        controls.minDistance = 7;
        controls.maxDistance = 48;
        controls.maxPolarAngle = PI * 0.485;

        // Dengeli 3 noktalı stüdyo aydınlatması + 2048 yumuşak gölge haritası
        scene.add(new THREE.HemisphereLight('#dcebff', '#2e2219', 0.52));

        const key = new THREE.DirectionalLight('#fff5e6', 2.05);
        key.position.set(-18, 28, 20);
        key.castShadow = true;
        key.shadow.mapSize.set(2048, 2048);
        key.shadow.radius = 2.8;
        key.shadow.camera.left = -28; key.shadow.camera.right = 28;
        key.shadow.camera.top = 24; key.shadow.camera.bottom = -20;
        key.shadow.camera.near = 6; key.shadow.camera.far = 84;
        key.shadow.bias = -0.00035;
        key.shadow.normalBias = 0.03;
        scene.add(key);

        const fill = new THREE.DirectionalLight('#a8ccf5', 0.85);
        fill.position.set(24, 15, 14);
        scene.add(fill);

        const rim = new THREE.DirectionalLight('#d6eeff', 1.15);
        rim.position.set(14, 18, -26);
        scene.add(rim);

        // Metalik port içleri ve altın uçlar için yumuşak ön dolgu ışığı
        const accentPt = new THREE.PointLight('#d8edff', 16, 46, 2);
        accentPt.position.set(-2, 11.5, 12);
        scene.add(accentPt);

        // Koyu ceviz çalışma masası yüzeyi
        const wCol = walnutDeskTex();
        wCol.repeat.set(4, 4);
        const wRgh = walnutRoughTex();
        wRgh.repeat.set(4, 4);
        const desk = new THREE.Mesh(
          new THREE.PlaneGeometry(150, 150),
          new THREE.MeshStandardMaterial({ map: wCol, roughnessMap: wRgh, roughness: 0.62, metalness: 0.06 })
        );
        desk.rotation.x = -PI / 2;
        desk.position.y = -0.26;
        desk.receiveShadow = true;
        scene.add(desk);

        // Dikişli kenarlı antistatik ESD çalışma matı (üst yüzey y = 0)
        const esdMat = new THREE.Mesh(G.rbox(50, 0.26, 30, 0.14), mat('#141c26', 0.88));
        esdMat.position.set(1.2, -0.13, 0.6);
        esdMat.receiveShadow = true;
        esdMat.castShadow = true;
        scene.add(esdMat);
        const matTop = new THREE.Mesh(
          G.plane(49.5, 29.5),
          new THREE.MeshStandardMaterial({ map: esdMatTex(), roughnessMap: esdRoughTex(), roughness: 0.84, metalness: 0.04 })
        );
        matTop.rotation.x = -PI / 2;
        matTop.position.set(1.2, 0.002, 0.6);
        matTop.receiveShadow = true;
        scene.add(matTop);
        // ESD topraklama çıtçıt düğmesi + ince topraklama kablosu
        add(scene, G.cyl(0.45, 0.48, 0.12, 18), M.nickel, [-21.8, 0.06, 13.4]);
        add(scene, G.cyl(0.24, 0.24, 0.16, 14), M.gold, [-21.8, 0.08, 13.4]);
        const gndCurve = makeCurve([[-21.8, 0.12, 13.4], [-23.4, 0.08, 14.8], [-25.2, -0.12, 15.8], [-27.6, -0.18, 16.5]]);
        add(scene, new THREE.TubeGeometry(gndCurve, 18, 0.09, 8, false), M.rubber, [0, 0, 0]);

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
          if (dist > 6) return;
          const opt = pickOption(ev);
          if (opt) selectOption(opt);
        });

        const resize = () => {
          if (disposed) return;
          const w = stageEl.clientWidth || 640;
          const h = stageEl.clientHeight || 380;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          // Dar ekranda da üç port yakın planda kadraja sığsın.
          if (!isSoft && !isBoard) camera.zoom = Math.min(1, camera.aspect / 1.6);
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
          const progress = choice ? Math.min(1, (now - animStart) / 720) : 0;

          for (const s of sceneApi.slots) {
            const isSel = s.name === choice;
            const isHov = s.name === hovered;
            const isWrongFlash = isSel && choice !== port && progress > 0.65 && progress < 0.98;
            const col = isWrongFlash ? '#f87171' : isSel ? '#34d399' : isHov ? '#fbbf24' : '#38bdf8';
            const em = isWrongFlash ? '#ef4444' : isSel ? '#10b981' : isHov ? '#f59e0b' : '#38bdf8';
            s.ringMat.color.set(col);
            s.ringMat.emissive.set(em);
            s.ringMat.emissiveIntensity = isWrongFlash ? 1.85 : isSel ? 1.55 : isHov ? 1.2 : 0.45 + Math.sin(time * 2.4) * 0.14;
            s.ringMat.opacity = isSel ? 0.96 : isHov ? 0.88 : 0.52;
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
