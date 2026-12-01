const PART = /^(1\.|2\.|3\.|4\.|Bass|Melodie) (C|B|Es|F|C Bass)$/;

const parse = name => {
  const match = typeof name === 'string' ? PART.exec(name) : null;
  return match ? { number: match[1], notation: match[2] } : null;
};

export const songOf = piece => (typeof piece?.song === 'string' && piece.song ? piece.song : piece?.id);
export const ensemblesOf = piece => (Array.isArray(piece?.ensembles) ? piece.ensembles : []);
export const openEnsemble = ensemble => Array.isArray(ensemble?.seats) && ensemble.seats.length === 0;

export function fitsEnsemble(piece, ensemble) {
  if (!ensemble) return false;
  if (openEnsemble(ensemble) || piece?.kind === 'melody') return true;
  return ensemblesOf(piece).includes(typeof ensemble === 'string' ? ensemble : ensemble.id);
}
export const seatNumbers = ensemble => [...new Set((ensemble?.seats ?? []).map(seat => seat.number))];

export function partNumbers(parts) {
  return new Set(parts.map(parse).filter(Boolean).map(part => part.number).filter(number => number !== 'Melodie'));
}

export function isMelody(parts) {
  const parsed = parts.map(parse).filter(Boolean);
  return parsed.length > 0 && parsed.every(part => part.number === 'Melodie');
}

export function missingNumbers(ensemble, parts) {
  if (isMelody(parts)) return [];
  const numbers = partNumbers(parts);
  return seatNumbers(ensemble).filter(number => !numbers.has(number));
}

export function suggestEnsembles(parts, ensembles, instruments) {
  if (isMelody(parts)) return [];
  const parsed = parts.map(parse).filter(Boolean);
  const numbers = partNumbers(parts);
  const readable = new Map(instruments.map(item => [item.id, Array.isArray(item.notations) ? item.notations : []]));
  const scored = ensembles
    .filter(ensemble => {
      const seats = seatNumbers(ensemble);
      return seats.length === numbers.size && seats.every(number => numbers.has(number));
    })
    .map(ensemble => ({
      id: ensemble.id,
      score: ensemble.seats.filter(seat => parsed.some(part => part.number === seat.number && (readable.get(seat.instrument) ?? []).includes(part.notation))).length,
    }));
  const best = Math.max(0, ...scored.map(item => item.score));
  return best ? scored.filter(item => item.score === best).map(item => item.id) : [];
}

export function sameTitlePairs(pieces) {
  const key = title => title.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
  const groups = new Map();
  for (const piece of pieces) {
    if (!groups.has(key(piece.title))) groups.set(key(piece.title), []);
    groups.get(key(piece.title)).push(piece);
  }
  return [...groups.values()].filter(group => group.length > 1 && new Set(group.map(songOf)).size > 1);
}
