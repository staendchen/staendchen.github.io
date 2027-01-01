import { parse, root, child, children, text } from '../lib/musicxml.mjs';
import { parsePartName } from '../lib/rewrite.mjs';

export const PRESETS = [['all', 'Jede einmal'], ['brass', 'Blech'], ['melody', 'Melodie und Bass']];
const RANK = { '1.': 1, '2.': 2, '3.': 3, '4.': 4, Bass: 5, Melodie: 0 };
const UPPER = ['1.', '2.'];
const UPPER_ORDER = ['B', 'C', 'C Bass'];
const LOWER_ORDER = ['C', 'C Bass'];

export function scoreParts(xml) {
  const score = root(parse(xml));
  const list = child(score, 'part-list');
  if (!list) return [];
  return children(list, 'score-part').map(part => {
    const name = text(child(part, 'part-name'))?.trim() ?? '';
    const parsed = parsePartName(name);
    const sounds = children(part, 'score-instrument').map(i => text(child(i, 'instrument-sound'))?.trim() ?? '');
    return { name, number: parsed?.number ?? null, notation: parsed?.notation ?? null, brass: sounds.some(sound => sound.startsWith('brass.')) };
  }).filter(part => part.name);
}

function oncePerNumber(parts) {
  const rank = p => {
    const order = UPPER.includes(p.number) ? UPPER_ORDER : LOWER_ORDER;
    return order.includes(p.notation) ? order.indexOf(p.notation) : order.length;
  };
  const best = new Map();
  for (const part of parts) {
    if (part.number === null) continue;
    const current = best.get(part.number);
    if (!current || rank(part) < rank(current)) best.set(part.number, part);
  }
  return parts.filter(p => p.number === null || best.get(p.number) === p);
}

function bassOf(parts) {
  const bass = parts.filter(p => p.number === 'Bass');
  if (bass.length) return bass;
  const ranked = parts.filter(p => p.number && p.number !== 'Melodie');
  const low = ranked.filter(p => p.notation === 'C Bass');
  const pool = low.length ? low : ranked;
  if (!pool.length) return parts.slice(-1);
  const deepest = Math.max(...pool.map(p => RANK[p.number]));
  return pool.filter(p => RANK[p.number] === deepest).slice(-1);
}

export function presetParts(parts, preset) {
  if (preset === 'brass') {
    const brass = oncePerNumber(parts.filter(p => p.brass)).map(p => p.name);
    return brass.length ? brass : null;
  }
  if (preset === 'melody') {
    const once = oncePerNumber(parts);
    const melody = once.find(p => p.number === 'Melodie') ?? once.find(p => p.number === '1.') ?? parts[0];
    if (!melody) return null;
    const names = [melody.name, ...bassOf(parts).map(p => p.name)];
    return parts.map(p => p.name).filter(name => names.includes(name));
  }
  return oncePerNumber(parts).map(p => p.name);
}

export function chosenParts(parts, preset, custom) {
  if (Array.isArray(custom)) {
    const names = parts.map(p => p.name).filter(name => custom.includes(name));
    if (names.length) return names;
  }
  return presetParts(parts, preset) ?? parts.map(p => p.name);
}

export function matchingPreset(parts, names) {
  for (const [preset] of PRESETS) {
    const wanted = presetParts(parts, preset);
    if (wanted && wanted.length === names.length && wanted.every(name => names.includes(name))) return preset;
  }
  return null;
}
