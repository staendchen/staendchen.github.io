import { scoreFromArchive, ScoreError } from '../lib/mscx.mjs';
import { XmlError } from '../lib/xml.mjs';
import { checkParts } from '../lib/schema.mjs';
import { safeText } from '../lib/text.mjs';

const LIMITS = { entries: 256, entry: 32 * 1024 * 1024, total: 96 * 1024 * 1024 };

class ArchiveError extends Error {}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function listEntries(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const end = bytes.length - 22;
  if (end < 0 || view.getUint32(end, true) !== 0x06054b50 || view.getUint16(end + 20, true) !== 0) throw new ArchiveError('Ende des Archivs fehlt');
  const count = view.getUint16(end + 10, true);
  const offset = view.getUint32(end + 16, true);
  if (count === 0 || count > LIMITS.entries) throw new ArchiveError('ungültige Anzahl Einträge');
  const names = new TextDecoder('utf-8', { fatal: true });
  const entries = new Map();
  let position = offset;
  let total = 0;
  for (let n = 0; n < count; n++) {
    if (position + 46 > end || view.getUint32(position, true) !== 0x02014b50) throw new ArchiveError('Inhaltsverzeichnis beschädigt');
    const method = view.getUint16(position + 10, true);
    const crc = view.getUint32(position + 16, true);
    const compressed = view.getUint32(position + 20, true);
    const uncompressed = view.getUint32(position + 24, true);
    const nameLength = view.getUint16(position + 28, true);
    const skip = view.getUint16(position + 30, true) + view.getUint16(position + 32, true);
    const local = view.getUint32(position + 42, true);
    const name = names.decode(bytes.subarray(position + 46, position + 46 + nameLength));
    if (method !== 0 && method !== 8) throw new ArchiveError('unbekannte Komprimierung');
    if (entries.has(name)) throw new ArchiveError('Eintrag doppelt');
    if (uncompressed > LIMITS.entry || (total += uncompressed) > LIMITS.total) throw new ArchiveError('Inhalt zu groß');
    if (local + 30 > offset || view.getUint32(local, true) !== 0x04034b50) throw new ArchiveError('Eintrag beschädigt');
    const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
    if (start + compressed > offset) throw new ArchiveError('Eintrag außerhalb des Archivs');
    entries.set(name, { method, crc, uncompressed, raw: bytes.subarray(start, start + compressed) });
    position += 46 + nameLength + skip;
  }
  return entries;
}

async function inflate(raw, size) {
  const reader = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  const out = new Uint8Array(size);
  let length = 0;
  for (;;) {
    let step;
    try {
      step = await reader.read();
    } catch {
      throw new ArchiveError('Eintrag lässt sich nicht entpacken');
    }
    if (step.done) break;
    if (length + step.value.length > size) {
      reader.cancel().catch(() => {});
      throw new ArchiveError('Eintrag größer als angegeben');
    }
    out.set(step.value, length);
    length += step.value.length;
  }
  if (length !== size) throw new ArchiveError('Eintrag kleiner als angegeben');
  return out;
}

async function unpack(bytes) {
  const files = new Map();
  for (const [name, entry] of listEntries(bytes)) {
    const data = entry.method === 0 ? entry.raw.slice() : await inflate(entry.raw, entry.uncompressed);
    if (data.length !== entry.uncompressed || crc32(data) !== entry.crc) throw new ArchiveError('Prüfsumme eines Eintrags stimmt nicht');
    files.set(name, data);
  }
  return files;
}

export async function checkScoreFile(bytes, kind) {
  const target = kind === 'melody' || kind === 'new-melody' ? 'melody' : 'score';
  let score;
  try {
    const files = await unpack(bytes);
    score = scoreFromArchive([...files.keys()], name => files.get(name)).score;
  } catch (error) {
    if (error instanceof ArchiveError) return { ok: false, problem: `Die Datei ist kein sauberes MuseScore-Archiv (${error.message})` };
    if (error instanceof XmlError) return { ok: false, problem: `Die Datei enthält fehlerhaftes XML (${safeText(error.message, 200)})` };
    if (error instanceof ScoreError) return { ok: false, problem: safeText(error.message, 300) };
    if (error instanceof RangeError) return { ok: false, problem: 'Die Datei ist zu tief verschachtelt' };
    throw error;
  }
  const problems = checkParts(score.parts, target);
  if (problems.length) return { ok: false, problem: problems.slice(0, 3).join('; '), parts: score.parts };
  return { ok: true, problem: null, parts: score.parts };
}
