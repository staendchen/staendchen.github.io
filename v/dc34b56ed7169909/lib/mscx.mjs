import { parseXml, childrenNamed, single, leafText, walk } from './xml.mjs';

export class ScoreError extends Error {
  name = 'ScoreError';
}

const integer = text => {
  if (text === undefined) return 0;
  if (!/^-?\d{1,3}$/.test(text)) throw new ScoreError('Transposition ist keine ganze Zahl');
  return Number(text);
};

export const VERSIONS = ['4.70'];
export const ENTRIES = new Set(['META-INF/container.xml', 'score_style.mss', 'Thumbnails/thumbnail.png', 'audiosettings.json', 'viewsettings.json', 'automation.json']);
const FORBIDDEN = { InstrumentChange: 'Instrumentenwechsel werden nicht unterstützt', Excerpt: 'Auszüge werden nicht unterstützt', Score: 'verschachtelte Partituren werden nicht unterstützt' };

function checkConcertPitch(root, where) {
  for (const element of walk(root)) {
    if (element.name === 'concertPitch' && (element.children.length || element.text !== '0')) {
      throw new ScoreError(`${where} ist auf klingende Notation (Concert Pitch) gestellt, bitte in MuseScore ausschalten und speichern`);
    }
  }
}

const CLEFS = new Set(['G', 'G8vb', 'G8va', 'F', 'F8vb', 'C1', 'C2', 'C3', 'C4', 'C5', 'PERC']);
const NOTES = new Set(['Chord', 'Rest', 'MeasureRepeat']);
const CLEF_DEFAULTS = ['defaultClef', 'defaultConcertClef', 'defaultTransposingClef'];

function headerClef(staff) {
  const measure = staff.children.find(c => c.name === 'Measure');
  const voices = measure ? childrenNamed(measure, 'voice') : [];
  const clef = voices[0]?.children.find(c => c.name !== 'eid');
  if (!clef || clef.name !== 'Clef') throw new ScoreError('Notensystem beginnt nicht mit einem Schlüssel');
  const leading = voices.flatMap(voice => {
    const end = voice.children.findIndex(c => NOTES.has(c.name));
    return (end < 0 ? voice.children : voice.children.slice(0, end)).filter(c => c.name === 'Clef');
  });
  if (leading.length !== 1) throw new ScoreError('Am Anfang des ersten Takts steht mehr als ein Schlüssel');
  if (leafText(clef, 'isHeader') !== '1') throw new ScoreError('Schlüssel am Anfang ist kein Kopfschlüssel');
  const concert = leafText(clef, 'concertClefType');
  const transposing = leafText(clef, 'transposingClefType');
  if (concert === undefined || concert !== transposing || !CLEFS.has(concert)) throw new ScoreError('Schlüssel am Anfang ist ungültig');
  return concert;
}

function checkSound(instrument) {
  const id = leafText(instrument, 'instrumentId');
  const channel = childrenNamed(instrument, 'Channel')[0];
  const program = channel && single(channel, 'program');
  if (!id || !/^[a-z0-9.-]{1,80}$/.test(id) || !program || program.children.length || !/^\d{1,3}$/.test(program.attributes.value ?? '') || Number(program.attributes.value) > 127) {
    throw new ScoreError('Stimme ohne Instrumentklang, bitte in MuseScore der Stimme ein Instrument zuweisen und speichern');
  }
}

function partName(part, instrument, lenient) {
  const track = leafText(part, 'trackName');
  const long = leafText(instrument, 'longName');
  const instrumentTrack = leafText(instrument, 'trackName');
  const short = leafText(instrument, 'shortName');
  if (lenient) return track ?? long ?? '';
  if (long === undefined) throw new ScoreError('Stimme ohne Namen');
  for (const other of [track, instrumentTrack, short]) {
    if (other !== undefined && other !== long) throw new ScoreError(`Stimme „${long}“ hat in der Datei verschiedene Namen (Instrument, Spur, Kurzname)`);
  }
  return long;
}

export function readMscx(text, { lenientNames = false } = {}) {
  const root = parseXml(text);
  if (root.name !== 'museScore') throw new ScoreError('keine MuseScore-Datei');
  if (!VERSIONS.includes(root.attributes.version)) throw new ScoreError('Datei stammt nicht aus MuseScore 4.7, bitte mit MuseScore 4.7 speichern');
  if (!/^4\.\d{1,2}\.\d{1,2}$/.test(leafText(root, 'programVersion') ?? '')) throw new ScoreError('Programmversion fehlt oder ist ungültig');
  const score = single(root, 'Score');
  if (!score) throw new ScoreError('keine Partitur in der Datei');
  for (const element of walk(score)) {
    if (element !== score && Object.hasOwn(FORBIDDEN, element.name)) throw new ScoreError(FORBIDDEN[element.name]);
  }
  checkConcertPitch(root, 'Die Partitur');
  const staves = new Map();
  for (const staff of childrenNamed(score, 'Staff')) {
    if (staves.has(staff.attributes.id)) throw new ScoreError('Notensystem doppelt');
    staves.set(staff.attributes.id, staff);
  }
  let staffNumber = 0;
  const parts = childrenNamed(score, 'Part').map(part => {
    const partStaves = childrenNamed(part, 'Staff');
    if (partStaves.length === 0) throw new ScoreError('Stimme ohne Notensystem');
    const first = String(staffNumber + 1);
    partStaves.forEach((staff, i) => {
      if (staff.attributes.id !== undefined && staff.attributes.id !== String(staffNumber + 1 + i)) throw new ScoreError('Notensysteme falsch nummeriert');
    });
    staffNumber += partStaves.length;
    const instrument = single(part, 'Instrument');
    if (!instrument) throw new ScoreError('Stimme ohne Instrument');
    if (single(part, 'transposeChromatic') || single(part, 'transposeDiatonic')) throw new ScoreError('Transposition steht außerhalb des Instruments');
    const content = staves.get(first);
    if (!content) throw new ScoreError('Notensystem ohne Inhalt');
    for (const staff of partStaves) {
      if (CLEF_DEFAULTS.some(name => single(staff, name))) throw new ScoreError('voreingestellte Schlüssel im Notensystem werden nicht unterstützt');
    }
    if (single(instrument, 'concertClef') || single(instrument, 'transposingClef')) throw new ScoreError('voreingestellte Schlüssel im Instrument werden nicht unterstützt');
    checkSound(instrument);
    return {
      name: partName(part, instrument, lenientNames),
      staves: partStaves.length,
      diatonic: integer(leafText(instrument, 'transposeDiatonic')),
      chromatic: integer(leafText(instrument, 'transposeChromatic')),
      clef: headerClef(content),
    };
  });
  if (parts.length === 0) throw new ScoreError('keine Stimmen');
  if (staves.size !== staffNumber) throw new ScoreError('Notensysteme passen nicht zu den Stimmen');
  return { version: root.attributes.version, programVersion: leafText(root, 'programVersion'), parts };
}

export function decode(bytes, what) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch (error) {
    if (error instanceof TypeError) throw new ScoreError(`${what} ist kein gültiges UTF-8`);
    throw error;
  }
}

export function scoreFromArchive(names, read, options) {
  const mscx = names.filter(n => /\.mscx$/i.test(n));
  if (mscx.length !== 1 || !/^[^/]+\.mscx$/.test(mscx[0])) throw new ScoreError('braucht genau eine .mscx, oben im Archiv');
  const unexpected = names.filter(n => n !== mscx[0] && !ENTRIES.has(n));
  if (unexpected.length) throw new ScoreError(`enthält unerwartete Dateien (${unexpected.length})`);
  const files = { mscx: read(mscx[0]) };
  const score = readMscx(decode(files.mscx, '.mscx'), options);
  if (names.includes('score_style.mss')) {
    files.style = read('score_style.mss');
    checkConcertPitch(parseXml(decode(files.style, 'score_style.mss')), 'Der Stil der Partitur');
  }
  return { score, files };
}
