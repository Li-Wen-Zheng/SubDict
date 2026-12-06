import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const dbPath = resolve(root, 'data/dict_v0.4.1.db');
const outPath = resolve(root, 'dist/dict_v0.4.1.json.gz');

if (!existsSync(dbPath)) {
  console.error(`未找到词库文件：${dbPath}`);
  process.exit(1);
}

const db = new DatabaseSync(dbPath, { readOnly: true });
try {
  const entries = db
    .prepare('SELECT lemma, phonetic_us, senses, dict_version FROM dict_entry ORDER BY lemma')
    .all();
  const forms = db.prepare('SELECT form, lemma FROM dict_form').all();

  let version = 'v0.4.1';
  const compactEntries = {};
  for (const row of entries) {
    if (row.dict_version) version = String(row.dict_version);
    const parsed = JSON.parse(String(row.senses));
    const senses = Array.isArray(parsed)
      ? parsed
          .map((s) => [String(s?.pos ?? ''), String(s?.cn ?? '').trim()])
          .filter((s) => s[1].length > 0)
      : [];
    compactEntries[String(row.lemma)] = [row.phonetic_us ? String(row.phonetic_us) : '', senses];
  }

  const compactForms = {};
  for (const row of forms) {
    compactForms[String(row.form)] = String(row.lemma);
  }

  const payload = JSON.stringify({
    v: version,
    e: compactEntries,
    f: compactForms,
  });
  const gz = gzipSync(payload, { level: 9 });
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, gz);

  console.log(
    `[dict:build] ${Object.keys(compactEntries).length} entries, ${Object.keys(compactForms).length} forms -> ${outPath} (${(gz.byteLength / 1024 / 1024).toFixed(2)} MB)`,
  );
} finally {
  db.close();
}
