import { UNSAFE, safeText } from './text.mjs';
import { tempoProblem } from './tempo.mjs';

export const NUMBERS = ['1.', '2.', '3.', '4.', 'Bass', 'Melodie'];
export const NOTATIONS = {
  'C': [['G', 0, 0], ['G8vb', 0, 0]],
  'B': [['G', -1, -2], ['G', -8, -14]],
  'Es': [['G', -5, -9], ['G', -12, -21]],
  'F': [['G', -4, -7], ['G', -11, -19]],
  'C Bass': [['F', 0, 0]],
};
export const STATUS = ['draft', 'checked'];
export const ID = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;
const COLOR = /^#[0-9a-f]{6}$/;
const TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/;
const quote = value => `„${safeText(value, 80)}“`;
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);

export function validTimestamp(value) {
  if (typeof value !== 'string' || !TIMESTAMP.test(value)) return false;
  const [year, month, day, hour, minute, second] = value.slice(0, 19).split(/[-T:]/).map(Number);
  const offset = value.endsWith('Z') ? 0 : Number(value.slice(20, 22)) * 60 + Number(value.slice(23, 25));
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return year >= 2000 && year <= 2999 && month >= 1 && month <= 12 && day >= 1 && day <= days && hour <= 23 && minute <= 59 && second <= 59
    && offset <= 14 * 60 && Number(value.slice(23, 25) || 0) <= 59;
}

export function validId(id) {
  return typeof id === 'string' && id.length <= 80 && ID.test(id);
}

export function parsePartName(name) {
  if (typeof name !== 'string') return null;
  const match = /^(1\.|2\.|3\.|4\.|Bass|Melodie) (C|B|Es|F|C Bass)$/.exec(name);
  return match ? { number: match[1], notation: match[2] } : null;
}

export function checkParts(parts, kind = 'score') {
  const problems = [];
  const seen = new Set();
  if (kind === 'melody' && parts.length !== 1) problems.push(`Eine Melodie hat genau eine Stimme, hier sind es ${parts.length}`);
  for (const part of parts) {
    const parsed = parsePartName(part.name);
    if (!parsed) {
      problems.push(`Stimme ${quote(part.name)} passt nicht ins Schema (etwa „1. B“, „3. C Bass“, „Melodie Es“)`);
      continue;
    }
    if (kind === 'melody' && parsed.number !== 'Melodie') problems.push(`Stimme ${quote(part.name)}: in einer Melodie heißt die Stimme „Melodie“ plus Notenbild`);
    if (kind === 'score' && parsed.number === 'Melodie') problems.push(`Stimme ${quote(part.name)}: eine Melodie gehört nach pieces/melodies`);
    if (seen.has(part.name)) problems.push(`Stimme ${quote(part.name)} kommt doppelt vor`);
    seen.add(part.name);
    if (part.staves !== 1) problems.push(`Stimme ${quote(part.name)} hat ${part.staves} Notensysteme statt einem`);
    const fits = NOTATIONS[parsed.notation].some(([clef, diatonic, chromatic]) =>
      clef === part.clef && diatonic === part.diatonic && chromatic === part.chromatic);
    if (!fits) {
      problems.push(`Stimme ${quote(part.name)}: Schlüssel ${part.clef} und Transposition ${part.chromatic} Halbtöne passen nicht zum Notenbild ${parsed.notation}`);
    }
  }
  return problems;
}

function text(value, what, max, problems) {
  if (typeof value !== 'string' || value.trim() !== value || value === '' || value.length > max || UNSAFE.test(value) || value.normalize('NFC') !== value) {
    problems.push(`${what} muss ein Text mit 1 bis ${max} Zeichen sein, ohne Leerzeichen am Rand und ohne unsichtbare Zeichen`);
    return false;
  }
  return true;
}

function keys(value, required, what, problems, optional = []) {
  if (!isObject(value)) {
    problems.push(`${what} muss ein Objekt sein`);
    return false;
  }
  const missing = required.filter(k => !Object.hasOwn(value, k));
  const extra = Object.keys(value).filter(k => !required.includes(k) && !optional.includes(k));
  if (missing.length) problems.push(`${what}: es fehlt ${missing.join(', ')}`);
  if (extra.length) problems.push(`${what}: unbekanntes Feld ${extra.map(quote).join(', ')}`);
  return missing.length === 0;
}

function uniqueList(value, what, problems, check) {
  if (!Array.isArray(value)) {
    problems.push(`${what} muss eine Liste sein`);
    return [];
  }
  const seen = new Set();
  for (const item of value) {
    if (!check(item)) continue;
    if (seen.has(item)) problems.push(`${what}: ${quote(item)} steht doppelt`);
    seen.add(item);
  }
  return value;
}

export function checkCollections(value) {
  const problems = [];
  const ids = new Set();
  if (!Array.isArray(value)) return { problems: ['Die Sammlungen müssen eine Liste sein'], ids };
  const names = new Set();
  value.forEach((collection, index) => {
    const what = `Sammlung ${index + 1}`;
    if (!keys(collection, ['id', 'name', 'color'], what, problems)) return;
    if (!validId(collection.id)) problems.push(`${what}: Kennung ${quote(collection.id)} ist ungültig`);
    else if (ids.has(collection.id)) problems.push(`${what}: Kennung ${quote(collection.id)} steht doppelt`);
    else ids.add(collection.id);
    if (text(collection.name, `${what}: Name`, 40, problems)) {
      if (names.has(collection.name)) problems.push(`${what}: Name ${quote(collection.name)} steht doppelt`);
      names.add(collection.name);
    }
    if (typeof collection.color !== 'string' || !COLOR.test(collection.color)) problems.push(`${what}: Farbe muss wie „#2f6b3a“ aussehen`);
  });
  return { problems, ids };
}

export function checkInstruments(value) {
  const problems = [];
  if (!Array.isArray(value) || value.length === 0) return ['Die Instrumente müssen eine nicht leere Liste sein'];
  const ids = new Set();
  const names = new Set();
  value.forEach((instrument, index) => {
    const what = `Instrument ${index + 1}`;
    if (!keys(instrument, ['id', 'name', 'notations', 'numbers'], what, problems)) return;
    if (!validId(instrument.id)) problems.push(`${what}: Kennung ${quote(instrument.id)} ist ungültig`);
    else if (ids.has(instrument.id)) problems.push(`${what}: Kennung ${quote(instrument.id)} steht doppelt`);
    else ids.add(instrument.id);
    if (text(instrument.name, `${what}: Name`, 40, problems)) {
      if (names.has(instrument.name)) problems.push(`${what}: Name ${quote(instrument.name)} steht doppelt`);
      names.add(instrument.name);
    }
    const notations = uniqueList(instrument.notations, `${what}: Notenbilder`, problems, n => {
      if (Object.hasOwn(NOTATIONS, n)) return true;
      problems.push(`${what}: Notenbild ${quote(n)} gibt es nicht`);
      return false;
    });
    if (Array.isArray(instrument.notations) && notations.length === 0) problems.push(`${what}: braucht mindestens ein Notenbild`);
    const numbers = uniqueList(instrument.numbers, `${what}: Nummern`, problems, n => {
      if (NUMBERS.includes(n) && n !== 'Melodie') return true;
      problems.push(`${what}: Nummer ${quote(n)} gibt es nicht`);
      return false;
    });
    if (Array.isArray(instrument.numbers) && numbers.length === 0) problems.push(`${what}: braucht mindestens eine Nummer`);
  });
  return problems;
}

export function checkEnsembles(value, instruments) {
  const problems = [];
  const ids = new Set();
  if (!Array.isArray(value) || value.length === 0) return { problems: ['Die Besetzungen müssen eine nicht leere Liste sein'], ids };
  const known = Array.isArray(instruments) ? new Map(instruments.filter(isObject).map(item => [item.id, item])) : null;
  const names = new Set();
  value.forEach((ensemble, index) => {
    const what = `Besetzung ${index + 1}`;
    if (!keys(ensemble, ['id', 'name', 'seats'], what, problems)) return;
    if (!validId(ensemble.id)) problems.push(`${what}: Kennung ${quote(ensemble.id)} ist ungültig`);
    else if (ids.has(ensemble.id)) problems.push(`${what}: Kennung ${quote(ensemble.id)} steht doppelt`);
    else ids.add(ensemble.id);
    if (text(ensemble.name, `${what}: Name`, 40, problems)) {
      if (names.has(ensemble.name)) problems.push(`${what}: Name ${quote(ensemble.name)} steht doppelt`);
      names.add(ensemble.name);
    }
    if (!Array.isArray(ensemble.seats) || ensemble.seats.length > 12) {
      problems.push(`${what}: Plätze müssen eine Liste mit höchstens 12 Einträgen sein, leer heißt jedes Stück passt`);
      return;
    }
    const numbers = new Set();
    ensemble.seats.forEach((seat, n) => {
      const where = `${what}, Platz ${n + 1}`;
      if (!keys(seat, ['instrument', 'number'], where, problems)) return;
      const instrument = known?.get(seat.instrument);
      if (!known) {
        if (!validId(seat.instrument)) problems.push(`${where}: Instrument ${quote(seat.instrument)} ist ungültig`);
      } else if (!instrument) problems.push(`${where}: Instrument ${quote(seat.instrument)} gibt es nicht`);
      else if (!Array.isArray(instrument.numbers) || !instrument.numbers.includes(seat.number)) problems.push(`${where}: ${instrument.name} hat keine Nummer ${quote(seat.number)}`);
      if (numbers.has(seat.number)) problems.push(`${where}: Nummer ${quote(seat.number)} steht doppelt`);
      numbers.add(seat.number);
    });
  });
  return { problems, ids };
}

export const OCTAVE = { min: -2, max: 2 };

export function octavesProblem(value, instrumentIds) {
  if (!isObject(value) || Object.keys(value).length === 0 || Object.keys(value).length > 30) return 'Oktaven müssen ein Objekt mit mindestens einem Instrument sein';
  for (const [id, octave] of Object.entries(value)) {
    if (!validId(id) || (instrumentIds && !instrumentIds.has(id))) return `Oktaven: Instrument ${quote(id)} gibt es nicht`;
    if (!Number.isSafeInteger(octave) || octave === 0 || octave < OCTAVE.min || octave > OCTAVE.max) return `Oktaven: ${quote(id)} braucht eine ganze Zahl von ${OCTAVE.min} bis ${OCTAVE.max} außer 0`;
  }
  return null;
}

export function validShareVersion(value) {
  return Number.isSafeInteger(value) && value >= 1 && value <= 1000000;
}

function ensembleList(value, ensembleIds, problems) {
  uniqueList(value, 'Besetzungen', problems, id => {
    if (validId(id) && (!ensembleIds || ensembleIds.has(id))) return true;
    problems.push(`Besetzung ${quote(id)} gibt es nicht`);
    return false;
  });
}

export function checkPieceData(value, collectionIds, instrumentIds, ensembleIds) {
  const problems = [];
  const { tempo, octaves, shareVersion, ensembles, song, ...rest } = isObject(value) ? value : {};
  if (!keys(isObject(value) ? rest : value, ['title', 'collections', 'occasions', 'status'], 'Stück-Datei', problems)) return problems;
  if (Object.hasOwn(value, 'tempo')) {
    const problem = tempoProblem(tempo);
    if (problem) problems.push(problem);
  }
  if (Object.hasOwn(value, 'octaves')) {
    const problem = octavesProblem(octaves, instrumentIds);
    if (problem) problems.push(problem);
  }
  if (Object.hasOwn(value, 'shareVersion') && !validShareVersion(shareVersion)) problems.push('Stand des Lied-Links muss eine ganze Zahl von 1 bis 1000000 sein');
  if (Object.hasOwn(value, 'ensembles')) ensembleList(ensembles, ensembleIds, problems);
  if (Object.hasOwn(value, 'song') && !validId(song)) problems.push(`Lied ${quote(song)} ist keine gültige Kennung`);
  text(value.title, 'Titel', 200, problems);
  uniqueList(value.collections, 'Sammlungen', problems, id => {
    if (typeof id === 'string' && collectionIds.has(id)) return true;
    problems.push(`Sammlung ${quote(id)} gibt es nicht`);
    return false;
  });
  uniqueList(value.occasions, 'Anlässe', problems, occasion => text(occasion, 'Anlass', 60, problems));
  if (!STATUS.includes(value.status)) problems.push(`Status muss „draft“ oder „checked“ sein`);
  return problems;
}

export function checkBinderData(value, pieceIds, ensembleIds) {
  const problems = [];
  if (!keys(value, ['name', 'ensemble', 'pieces', 'keyVersion', 'keyCreated'], 'Mappen-Datei', problems)) return problems;
  text(value.name, 'Name', 100, problems);
  if (!(validId(value.ensemble) && (!ensembleIds || ensembleIds.has(value.ensemble)))) problems.push(`Besetzung ${quote(value.ensemble)} gibt es nicht`);
  uniqueList(value.pieces, 'Stücke', problems, id => {
    if (typeof id === 'string' && pieceIds.has(id)) return true;
    problems.push(`Stück ${quote(id)} gibt es nicht`);
    return false;
  });
  if (!Number.isSafeInteger(value.keyVersion) || value.keyVersion < 1 || value.keyVersion > 1000000) {
    problems.push('Schlüsselstand muss eine ganze Zahl ab 1 sein');
  }
  if (!validTimestamp(value.keyCreated)) {
    problems.push('Erstellzeit muss wie „2026-11-26T19:12:00+01:00“ aussehen');
  }
  return problems;
}
