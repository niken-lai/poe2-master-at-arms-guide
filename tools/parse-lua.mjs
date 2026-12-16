// Parse Path of Building / PoE2 tree_1_0.lua (Lua table literal) into structured data.
// Usage: node parse-lua.mjs <tree_1_0.lua> <out.json>
import fs from 'node:fs';

const src = fs.readFileSync(process.argv[2], 'utf8');
let i = 0;
const n = src.length;

function fail(msg) {
  const ctx = src.slice(Math.max(0, i - 60), i + 60).replace(/\n/g, '\\n');
  throw new Error(`${msg} at ${i}: ...${ctx}...`);
}
function ws() {
  while (i < n) {
    const c = src[i];
    if (c === ' ' || c === '\n' || c === '\r' || c === '\t') { i++; continue; }
    break;
  }
}
function parseValue() {
  ws();
  const c = src[i];
  if (c === '{') return parseTable();
  if (c === '"') return parseString();
  if (c === '-' || (c >= '0' && c <= '9')) return parseNumber();
  if (src.startsWith('true', i) && !/[A-Za-z0-9_]/.test(src[i + 4] || '')) { i += 4; return true; }
  if (src.startsWith('false', i) && !/[A-Za-z0-9_]/.test(src[i + 5] || '')) { i += 5; return false; }
  if (src.startsWith('nil', i) && !/[A-Za-z0-9_]/.test(src[i + 3] || '')) { i += 3; return null; }
  fail(`unexpected value char ${JSON.stringify(c)}`);
}
function parseNumber() {
  const m = /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(src.slice(i, i + 40));
  if (!m) fail('bad number');
  i += m[0].length;
  return Number(m[0]);
}
function parseString() {
  // opening quote at i
  i++;
  let out = '';
  while (i < n) {
    const c = src[i++];
    if (c === '"') return out;
    if (c === '\\') {
      const e = src[i++];
      if (e === 'n') out += '\n';
      else if (e === 't') out += '\t';
      else if (e === 'r') out += '\r';
      else if (e === '\\') out += '\\';
      else if (e === '"') out += '"';
      else out += e;
    } else out += c;
  }
  fail('unterminated string');
}
function parseKey() {
  ws();
  const c = src[i];
  if (c === '[') {
    i++;
    ws();
    const k = parseString();
    ws();
    if (src[i] !== ']') fail('expected ]');
    i++;
    return k;
  }
  const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i, i + 80));
  if (!m) fail('bad bare key');
  i += m[0].length;
  return m[0];
}
function parseTable() {
  // at '{'
  i++;
  const arr = [];
  const obj = {};
  let hasArray = false, hasHash = false;
  for (;;) {
    ws();
    if (src[i] === '}') { i++; break; }
    let key = null;
    let isPositional = false;
    if (src[i] === '[') {
      const saveB = i;
      i++;
      ws();
      if (src[i] === '"') {
        const k = parseString();
        ws();
        if (src[i] !== ']') fail('expected ]');
        i++;
        ws();
        if (src[i] !== '=') fail('expected = after ["key"]');
        i++;
        key = k;
      } else {
        i = saveB;
        isPositional = true;
      }
    } else if (/[A-Za-z_]/.test(src[i])) {
      const m = /^[A-Za-z_][A-Za-z0-9_]*\s*=/.exec(src.slice(i, i + 80));
      if (m) {
        i += m[0].length;
        key = m[0].replace(/\s*=$/, '');
      }
    }
    if (isPositional) {
      const save2 = i;
      const mm = /^\[\s*(\d+)\s*\]\s*=/.exec(src.slice(i, i + 40));
      if (!mm) fail('expected [n]= for positional key');
      i += mm[0].length;
      const v = parseValue();
      obj[mm[1]] = v;
      hasHash = true;
    } else if (key === null) {
      const v = parseValue();
      arr.push(v);
      hasArray = true;
    } else {
      const v = parseValue();
      obj[key] = v;
      hasHash = true;
    }
    ws();
    if (src[i] === ',') { i++; continue; }
    if (src[i] === '}') { i++; break; }
    fail('expected , or }');
  }
  if (hasArray && !hasHash) return arr;
  if (hasHash && !hasArray) return obj;
  if (!hasArray && !hasHash) return {};
  // mixed: 1-based array part + string keys
  const out = obj;
  out.__arr = arr;
  return out;
}

ws();
if (src.startsWith('return', i)) { i += 6; }
const root = parseValue();

// Convert every table to a plain object of its explicit keys (keys are strings, e.g. "4",
// "1", or names). Sparse tables such as `nodes` stay objects; consumers index by id.
function toObj(v) {
  if (v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(toObj);
  const o = {};
  for (const k of Object.keys(v)) {
    if (k === '__arr') continue;
    o[k] = toObj(v[k]);
  }
  if (v.__arr) v.__arr.forEach((x, idx) => { o[String(idx + 1)] = toObj(x); });
  return o;
}

const out = toObj(root);
fs.writeFileSync(process.argv[3], JSON.stringify(out));
console.log('top keys:', Object.keys(out).join(', '));
console.log('nodes:', Object.keys(out.nodes || {}).length, 'groups:', Object.keys(out.groups || {}).length);
console.log('classes:', Object.values(out.classes || {}).map(c => `${c.integerId}:${c.name}`).join(' | '));
console.log('constants keys:', Object.keys(out.constants || {}).join(', '));
