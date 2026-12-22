// node tools/uygulama-test.mjs
import { build } from 'esbuild';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const tmp = mkdtempSync(join(tmpdir(), 'uygulama-'));
try {
  const outfile = join(tmp, 'sinav.cjs');
  await build({
    stdin: {
      contents: "export * from './src/dersler/lessons/index.js';export * from './src/dersler/lessons/uygulama.js';export * from './src/dersler/apps/siteler-canva.js'",
      resolveDir: process.cwd(),
    },
    platform: 'node',
    bundle: true,
    loader: { '.webp': 'dataurl' },
    outfile,
  });
  const { WEEKS, LESSONS, examResult, contrastRatio } = createRequire(import.meta.url)(outfile);

  // Genel sahnenin flex kuralı, içerik genişliğini hesaba katmayan kartı daraltmamalı.
  const css = readFileSync('src/dersler/css/69-atolye.css', 'utf8');
  assert.match(css, /body\[data-stage="scene"\] #scene\.atolye\s*\{\s*display:\s*block/);

  const ids = LESSONS.filter((l) => l.id).map((l) => l.id);
  assert.equal(new Set(ids).size, ids.length, 'Yinelenen ders kimliği');

  const weeks = WEEKS.filter((w) => w.no);
  assert.equal(weeks.length, 20);

  // Canva kontrast hesabı kontrolü
  assert(contrastRatio('#1b2a4a', '#ffffff') >= 10);
  assert(contrastRatio('#faf3e3', '#ffd54f') < 2);

  // 16-20. hafta derslerinin tamamı gerçek masaüstü uygulamalarıyla çalışmalı
  for (const no of [16, 17, 18, 19, 20]) {
    const w = weeks.find((x) => x.no === no);
    const core = w.lessons.filter((l) => !l.optional && !l.exam && !l.test);
    assert.equal(core.length, 3, 'Hafta ' + no + ' ders sayısı');
    for (const l of core) {
      assert.equal(l.stage, 'desktop', l.id);
      assert(l.steps.at(-1).final, l.id);
      for (const s of l.steps.slice(1, -1)) {
        assert(s.on && s.title && s.html, l.id + ' / ' + s.title);
      }
    }
  }

  // Tüm 18 haftanın uygulama sınavları, testleri ve ödevleri
  for (const { lessons, no } of weeks) {
    const exam = lessons.find((l) => l.exam);
    assert.equal(lessons.filter((l) => l.exam).length, 1);
    assert.equal(lessons[lessons.indexOf(exam) + 1].id, 'test' + no);
    assert(lessons.some((l) => l.optional));
    assert(lessons.filter((l) => l.optional).every((l) => l.steps.every((s) => !s.manual)));
    for (const seed of [0, 1, 2, 79, 1142]) {
      exam.prepare(seed);
      const stats = {};
      for (const [i, s] of exam.steps.entries()) {
        if (!i || s.final) continue;
        if ([2, 3, 4, 15].includes(no)) {
          assert.equal(exam.stage, 'scene');
          assert.equal(typeof s.scene, 'function', s.title);
        }
        assert(s.on && !s.manual && s.hint && s.points > 0, s.title);
        assert(lessons.some((l) => l.id === s.review), no + ' ' + s.review);
        stats[i] = { skipped: true, t: 1, w: 0 };
      }
      assert.equal(examResult(exam, {}).score, 0);
      assert.equal(examResult(exam, { stats }).score, 0);
      for (const s of Object.values(stats)) s.skipped = false;
      assert.equal(examResult(exam, { stats }).score, 100);
      stats[1].h = true;
      assert.equal(examResult(exam, { stats }).score, 100 - Math.round(exam.steps[1].points * 0.2));
      stats[1].skipped = true;
      assert.equal(examResult(exam, { stats }).score, 100 - exam.steps[1].points);
    }
  }
  console.log('20 hafta, 20 sınav, 100 örnek, 16-20 dersleri, Canva/iLovePDF/Google Formlar ve puanlama doğrulandı.');
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
