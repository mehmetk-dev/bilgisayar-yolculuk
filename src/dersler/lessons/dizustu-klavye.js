import { ROWS } from '../keyboard.js';
import { ico } from '../w11ikon.js';

const bottom = [
  ['ControlLeft','Ctrl',1.4], ['Fn','Fn'], ['MetaLeft','⊞'], ['AltLeft','Alt'], ['Space','Boşluk',5.6],
  ['AltRight','AltGr'], ['ControlRight','Ctrl'], ['ArrowLeft','◀'], ['Arrows','▲ ▼'], ['ArrowRight','▶'],
];
const shifted = { Backquote:'é', Digit1:'!', Digit2:"'", Digit3:'^', Digit4:'+', Digit5:'%', Digit6:'&', Digit7:'/', Digit8:'(', Digit9:')', Digit0:'=', Minus:'?', Equal:'_', IntlBackslash:'>', Backslash:';', Slash:':' };
const accents = { KeyQ:'@', Digit3:'#', Digit4:'$', Digit7:'{', Digit8:'[', Digit9:']', Digit0:'}' };
const fn = ['Esc', ...Array.from({length:12}, (_,i) => 'F' + (i+1)), 'Delete'].map(k=>[k,k]);
function key([code, legend, width = 1]) {
  if (code === 'Arrows') return '<span class="lp-arrow-pair">' + key(['ArrowUp','▲']) + key(['ArrowDown','▼']) + '</span>';
  const labels = { Space:'', ShiftLeft:'⇧', ShiftRight:'⇧ Shift', Backspace:'⌫', MetaLeft:ico('winlogo'), Enter:legend ? '↵' : '', CapsLock:'Caps Lock' };
  const text = labels[code] ?? legend;
  return `<button type="button" class="lp-key" data-code="${code}" aria-label="${(legend || code).replaceAll('"', '&quot;')}" style="--units:${width}"><small>${shifted[code] || ''}</small><b>${text === '<' ? '&lt;' : text}</b><em>${accents[code] || ''}</em></button>`;
}
export const keyboardMarkup = [fn,...ROWS.slice(0,-1),bottom].map((row,i) =>
  '<div class="lp-row">' + row.map(key).join('') + (i ? '' : '<button class="lp-power" aria-label="Güç düğmesi">⏻</button>') + '</div>').join('');

export function enableTyping(root, editor, onChange) {
  let shift = false, caps = false, altGr = false;
  const stored = new Map(ROWS.flat().map(([code, legend]) => [code, legend]));
  const keys = root.querySelectorAll('.lp-key');
  for (const key of keys) {
    const code = key.dataset.code;
    const letter = stored.get(code);
    const modifier = ['ShiftLeft','ShiftRight','CapsLock','AltRight'].includes(code);
    key.disabled = !(letter?.length === 1 || ['Enter','Space','Backspace','Delete'].includes(code) || code.startsWith('Arrow') || modifier);
    if (key.disabled) continue;
    key.onpointerdown = e => e.preventDefault();
    key.onclick = () => {
      if (code.startsWith('Arrow')) {
        const pos = editor.selectionEnd;
        const value = editor.value;
        const lineStart = value.lastIndexOf('\n',pos - 1) + 1;
        const next = value.indexOf('\n',pos);
        const prev = value.lastIndexOf('\n',lineStart - 2) + 1;
        const nextEnd = next < 0 ? value.length : value.indexOf('\n',next + 1);
        const positions = {
          ArrowLeft: Math.max(0,editor.selectionStart - 1), ArrowRight: Math.min(value.length,pos + 1),
          ArrowUp: lineStart ? Math.min(lineStart - 1,prev + pos - lineStart) : 0,
          ArrowDown: next < 0 ? value.length : Math.min(nextEnd < 0 ? value.length : nextEnd,next + 1 + pos - lineStart),
        };
        editor.setSelectionRange(positions[code],positions[code]);
        return;
      }
      if (modifier) {
        if (code === 'CapsLock') caps = !caps;
        else if (code === 'AltRight') altGr = !altGr;
        else shift = !shift;
      } else {
        let value = letter || '';
        if (code === 'Space') value = ' ';
        else if (code === 'Enter') value = '\n';
        else if (code === 'Backspace' || code === 'Delete') value = '';
        else if (altGr) value = accents[code] || '';
        else if (shift && shifted[code]) value = shifted[code];
        else if (shift === caps) value = value.toLocaleLowerCase('tr');
        let start = editor.selectionStart;
        if (code === 'Backspace' && start === editor.selectionEnd) start = Math.max(0,start-1);
        const end = code === 'Delete' && start === editor.selectionEnd ? Math.min(editor.value.length,start+1) : editor.selectionEnd;
        editor.setRangeText(value,start,end,'end');
        onChange();
        shift = altGr = false;
      }
      for (const k of keys) k.classList.toggle('lp-lock', (k.dataset.code.startsWith('Shift') && shift) || (k.dataset.code === 'CapsLock' && caps) || (k.dataset.code === 'AltRight' && altGr));
    };
  }
  editor.oninput = onChange;
}
