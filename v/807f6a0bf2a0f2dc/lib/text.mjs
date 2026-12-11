export const UNSAFE = /[\p{Cc}\p{Cf}\p{Co}\p{Cn}\p{Zl}\p{Zp}\u034f\u115f\u1160\u2800\u3164\ufe00-\ufe0f\uffa0\ufffc\u{e0100}-\u{e01ef}]|\p{Cs}/u;
const UNSAFE_ALL = new RegExp(UNSAFE.source, 'gu');

export function safeText(value, max = 200) {
  const text = typeof value === 'string' ? value : typeof value === 'number' || typeof value === 'boolean' ? String(value) : value === null ? 'null' : Array.isArray(value) ? 'Liste' : typeof value === 'object' ? 'Objekt' : typeof value;
  const shown = [...text].slice(0, max).join('');
  return shown.replace(UNSAFE_ALL, c => `\\u{${c.codePointAt(0).toString(16)}}`) + (shown.length < text.length ? '…' : '');
}
