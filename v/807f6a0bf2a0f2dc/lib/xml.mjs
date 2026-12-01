const MAX_INPUT = 8 * 1024 * 1024;
const MAX_ELEMENTS = 500000;
const MAX_DEPTH = 256;
const INVALID_CHARS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]|\p{Cs}/u;
const NAME = /^[A-Za-z_][\w.:-]*$/;
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

export class XmlError extends Error {}

function decode(text, at) {
  return text.replace(/&([^;&<]*);?/g, (match, body) => {
    if (!match.endsWith(';')) throw new XmlError(`invalid entity at ${at}`);
    if (Object.hasOwn(ENTITIES, body)) return ENTITIES[body];
    const number = /^#x([0-9a-fA-F]{1,6})$/.exec(body) ?? /^#([0-9]{1,7})$/.exec(body);
    if (number) {
      const code = parseInt(number[1], body[1] === 'x' ? 16 : 10);
      if (code === 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) throw new XmlError(`invalid character reference at ${at}`);
      return String.fromCodePoint(code);
    }
    throw new XmlError(`unknown entity at ${at}`);
  });
}

function parseAttributes(source, at) {
  const attributes = Object.create(null);
  const pattern = /\s+([^\s=/>]+)\s*=\s*(?:"([^"<]*)"|'([^'<]*)')/y;
  let index = 0;
  while (index < source.length) {
    pattern.lastIndex = index;
    const match = pattern.exec(source);
    if (!match) {
      if (/^\s*$/.test(source.slice(index))) break;
      throw new XmlError(`invalid attribute at ${at}`);
    }
    const [, name, double, single] = match;
    if (!NAME.test(name)) throw new XmlError(`invalid attribute name at ${at}`);
    if (name in attributes) throw new XmlError(`duplicate attribute at ${at}`);
    attributes[name] = decode(double ?? single, at);
    index = pattern.lastIndex;
  }
  return attributes;
}

function tagEnd(text, index) {
  let quote = '';
  for (let i = index + 1; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === quote) quote = '';
    } else if (c === '"' || c === "'") {
      quote = c;
    } else if (c === '>') {
      return i;
    } else if (c === '<') {
      return -1;
    }
  }
  return -1;
}

export function parseXml(text) {
  if (typeof text !== 'string') throw new XmlError('input is not text');
  if (text.length > MAX_INPUT) throw new XmlError('input too large');
  const bad = INVALID_CHARS.exec(text);
  if (bad) throw new XmlError(`invalid character at ${bad.index}`);
  const declaration = /^\ufeff?<\?xml\s[^?]*\?>/.exec(text);
  if (declaration && /encoding\s*=/.test(declaration[0]) && !/encoding\s*=\s*["']utf-8["']/i.test(declaration[0])) throw new XmlError('only UTF-8 is supported');
  let elements = 0;
  const top = { name: '', attributes: {}, children: [], text: '' };
  const stack = [top];
  let index = text.charCodeAt(0) === 0xfeff ? 1 : 0;
  let root = null;
  while (index < text.length) {
    const open = text.indexOf('<', index);
    const chunk = text.slice(index, open < 0 ? text.length : open);
    if (chunk) {
      if (stack.length === 1) {
        if (!/^\s*$/.test(chunk)) throw new XmlError(`text outside root at ${index}`);
      } else {
        if (chunk.includes(']]>')) throw new XmlError(`invalid text at ${index}`);
        stack.at(-1).text += decode(chunk, index);
      }
    }
    if (open < 0) break;
    index = open;
    if (text.startsWith('<!--', index)) {
      const end = text.indexOf('-->', index + 4);
      if (end < 0) throw new XmlError(`unclosed comment at ${index}`);
      if (stack.length > 1) throw new XmlError(`comments inside elements are not allowed at ${index}`);
      index = end + 3;
    } else if (text.startsWith('<![CDATA[', index)) {
      throw new XmlError(`CDATA is not allowed at ${index}`);
    } else if (text.startsWith('<?', index)) {
      const end = text.indexOf('?>', index + 2);
      if (end < 0) throw new XmlError(`unclosed processing instruction at ${index}`);
      if (stack.length > 1) throw new XmlError(`processing instructions inside elements are not allowed at ${index}`);
      index = end + 2;
    } else if (text.startsWith('<!', index)) {
      throw new XmlError(`declarations are not allowed at ${index}`);
    } else if (text.startsWith('</', index)) {
      const end = text.indexOf('>', index);
      if (end < 0) throw new XmlError(`unclosed end tag at ${index}`);
      const name = text.slice(index + 2, end).replace(/\s+$/, '');
      const element = stack.pop();
      if (stack.length === 0 || element.name !== name) throw new XmlError(`unexpected end tag at ${index}`);
      index = end + 1;
    } else {
      const end = tagEnd(text, index);
      if (end < 0) throw new XmlError(`unclosed tag at ${index}`);
      const selfClosing = text[end - 1] === '/';
      const inner = text.slice(index + 1, selfClosing ? end - 1 : end);
      const nameMatch = /^[^\s/>]+/.exec(inner);
      if (!nameMatch || !NAME.test(nameMatch[0])) throw new XmlError(`invalid tag at ${index}`);
      if (stack.length === 1 && root) throw new XmlError(`second root element at ${index}`);
      if (stack.length > MAX_DEPTH) throw new XmlError(`nesting too deep at ${index}`);
      if (++elements > MAX_ELEMENTS) throw new XmlError('too many elements');
      const element = { name: nameMatch[0], attributes: parseAttributes(inner.slice(nameMatch[0].length), index), children: [], text: '' };
      stack.at(-1).children.push(element);
      if (stack.length === 1) root = element;
      if (!selfClosing) stack.push(element);
      index = end + 1;
    }
  }
  if (stack.length !== 1) throw new XmlError('unclosed element');
  if (!root) throw new XmlError('no root element');
  return root;
}

export const child = (element, name) => element.children.find(c => c.name === name);
export const childrenNamed = (element, name) => element.children.filter(c => c.name === name);
export const childText = (element, name) => child(element, name)?.text.trim();

export function single(element, name) {
  const found = childrenNamed(element, name);
  if (found.length > 1) throw new XmlError(`<${name}> occurs more than once`);
  return found[0];
}

export function leafText(element, name) {
  const found = single(element, name);
  if (!found) return undefined;
  if (found.children.length) throw new XmlError(`<${name}> must contain only text`);
  return found.text;
}

export function* walk(element) {
  const stack = [element];
  while (stack.length) {
    const current = stack.pop();
    yield current;
    for (let i = current.children.length - 1; i >= 0; i--) stack.push(current.children[i]);
  }
}
