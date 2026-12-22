import { evaluate, parseNumber } from '../apps/sheet.js';

export function cellReader(cells) {
  const cache = new Map(), stack = new Set();
  function get(addr) {
    if (stack.has(addr)) throw Error('Döngü');
    if (cache.has(addr)) return cache.get(addr);
    stack.add(addr);
    const raw = cells[addr] || '';
    const value = raw.startsWith('=') ? evaluate(raw.slice(1), get, () => false) : parseNumber(raw) ?? raw;
    cache.set(addr, value);
    stack.delete(addr);
    return value;
  }
  return get;
}
