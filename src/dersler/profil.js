import { student, get, put } from '../okul.js';
import { openOfficeProgress } from './simulasyon/kayit.js';

// Ders ekranı ve iş simülasyonu aynı pc kaydının farklı bölümlerini günceller.
export function pcProfile(localKey) {
  function read() {
    if (student) return get('pc', {});
    try { return JSON.parse(localStorage.getItem(localKey)) || {}; }
    catch { return {}; }
  }

  function write(value) {
    if (student) return put('pc', value);
    try { localStorage.setItem(localKey, JSON.stringify(value)); return true; }
    catch { return false; }
  }

  function saveLessons(store) {
    const latest = read();
    const next = { ...store, lessons: { ...store.lessons } };
    // Ders açıkken başka bir sekmede veya cihazda simülasyon ilerlemiş olabilir.
    if (latest.sim) next.sim = latest.sim;
    if (student) {
      for (const [id, prev] of Object.entries(latest.lessons || {})) {
        if (prev.done && !next.lessons[id]?.done) next.lessons[id] = prev;
      }
    }
    return write(next);
  }

  return { read, saveLessons, openOffice: key => openOfficeProgress(read, write, key) };
}
