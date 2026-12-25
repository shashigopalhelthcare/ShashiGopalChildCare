import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const EN_PATH = path.join(ROOT, 'src/messages/en.json');
const HI_PATH = path.join(ROOT, 'src/messages/hi.json');

function readJsonWithDuplicateCheck(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const duplicates = [];

  // Track duplicate keys at each object nesting level using a lightweight tokenizer
  const stack = [new Set()];
  let expectKey = true;
  let i = 0;
  while (i < raw.length) {
    const ch = raw[i];
    if (ch === '{') {
      stack.push(new Set());
      expectKey = true;
      i++;
    } else if (ch === '}') {
      stack.pop();
      expectKey = false;
      i++;
    } else if (ch === ',') {
      expectKey = true;
      i++;
    } else if (ch === ':') {
      expectKey = false;
      i++;
    } else if (ch === '"') {
      let j = i + 1;
      let str = '';
      while (j < raw.length) {
        if (raw[j] === '\\') {
          str += raw.slice(j, j + 2);
          j += 2;
        } else if (raw[j] === '"') {
          break;
        } else {
          str += raw[j];
          j++;
        }
      }
      // Look ahead for ':' to confirm this string is a key
      let k = j + 1;
      while (k < raw.length && /\s/.test(raw[k])) k++;
      if (expectKey && raw[k] === ':') {
        const current = stack[stack.length - 1];
        if (current.has(str)) {
          duplicates.push(str);
        } else {
          current.add(str);
        }
      }
      i = j + 1;
    } else {
      i++;
    }
  }

  return { data: JSON.parse(raw), duplicates };
}

function flatten(obj, prefix = '') {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(out, flatten(v, key));
    } else {
      out[key] = v;
    }
  }
  return out;
}

function resolveKey(obj, ns, key) {
  const full = ns ? `${ns}.${key}` : key;
  const parts = full.split('.');
  let cur = obj;
  for (const part of parts) {
    if (cur && typeof cur === 'object' && part in cur) {
      cur = cur[part];
    } else {
      return undefined;
    }
  }
  return cur;
}

function walk(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(full));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

let hasErrors = false;

const { data: en, duplicates: enDupes } = readJsonWithDuplicateCheck(EN_PATH);
const { data: hi, duplicates: hiDupes } = readJsonWithDuplicateCheck(HI_PATH);

if (enDupes.length > 0) {
  console.error('Duplicate keys in en.json:', enDupes);
  hasErrors = true;
}
if (hiDupes.length > 0) {
  console.error('Duplicate keys in hi.json:', hiDupes);
  hasErrors = true;
}

const enFlat = flatten(en);
const hiFlat = flatten(hi);

const onlyInEn = Object.keys(enFlat).filter((k) => !(k in hiFlat));
const onlyInHi = Object.keys(hiFlat).filter((k) => !(k in enFlat));

if (onlyInEn.length > 0) {
  console.error('Keys in en.json missing from hi.json:', onlyInEn);
  hasErrors = true;
}
if (onlyInHi.length > 0) {
  console.error('Keys in hi.json missing from en.json:', onlyInHi);
  hasErrors = true;
}

const emptyEn = Object.entries(enFlat).filter(([, v]) => v === '').map(([k]) => k);
const emptyHi = Object.entries(hiFlat).filter(([, v]) => v === '').map(([k]) => k);
if (emptyEn.length > 0 || emptyHi.length > 0) {
  console.error('Empty translation values:', { emptyEn, emptyHi });
  hasErrors = true;
}

const srcFiles = walk(path.join(ROOT, 'src'));
const missingRefs = [];
const dynamicCalls = [];

for (const file of srcFiles) {
  const code = fs.readFileSync(file, 'utf8');
  const bindings = {};
  const bindRegex =
    /const\s+(\w+)\s*=\s*(?:await\s+)?(?:useTranslations|getTranslations)\s*\(\s*(?:\{\s*locale[^}]*namespace:\s*['"]([^'"]+)['"][^}]*\}|['"]([^'"]+)['"])\s*\)/g;
  let match;
  while ((match = bindRegex.exec(code)) !== null) {
    bindings[match[1]] = match[2] || match[3];
  }

  for (const [varName, ns] of Object.entries(bindings)) {
    const staticCallRegex = new RegExp(
      `\\b${varName}(?:\\.raw|\\.rich|\\.markup)?\\s*\\(\\s*['"]([^'"]+)['"]`,
      'g'
    );
    let cm;
    while ((cm = staticCallRegex.exec(code)) !== null) {
      const key = cm[1];
      const valEn = resolveKey(en, ns, key);
      const valHi = resolveKey(hi, ns, key);
      if (valEn === undefined || valHi === undefined) {
        missingRefs.push({
          file: path.relative(ROOT, file),
          namespace: ns,
          key,
          enMissing: valEn === undefined,
          hiMissing: valHi === undefined,
        });
      }
    }

    const dynamicCallRegex = new RegExp(
      `\\b${varName}(?:\\.raw|\\.rich|\\.markup)?\\s*\\(\\s*([^'"\\)\\s][^\\)]*)\\)`,
      'g'
    );
    let dm;
    while ((dm = dynamicCallRegex.exec(code)) !== null) {
      dynamicCalls.push({
        file: path.relative(ROOT, file),
        namespace: ns,
        expr: dm[1].trim(),
      });
    }
  }
}

if (missingRefs.length > 0) {
  console.error('Missing translation references in src/:');
  console.table(missingRefs);
  hasErrors = true;
}

if (dynamicCalls.length > 0) {
  console.log('Dynamic translation calls (review manually):');
  console.table(dynamicCalls);
}

if (!hasErrors) {
  console.log(
    `i18n check passed: ${Object.keys(enFlat).length} EN keys, ${Object.keys(hiFlat).length} HI keys, 0 missing references.`
  );
  process.exit(0);
} else {
  process.exit(1);
}
