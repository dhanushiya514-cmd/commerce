import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const publicDir = path.join(root, 'public');
const catalogFile = path.join(root, 'src', 'data', 'catalog.ts');
const appFile = path.join(root, 'src', 'App.tsx');

const refs = new Set();
for (const file of [catalogFile, appFile]) {
  const src = fs.readFileSync(file, 'utf8');
  const matches = src.matchAll(/\/assets\/images\/[a-zA-Z0-9/_-]+\.(?:jpg|jpeg|png|webp)/g);
  for (const m of matches) refs.add(m[0]);
}

const missing = [];
const empty = [];
let totalBytes = 0;

for (const ref of [...refs].sort()) {
  const abs = path.join(publicDir, ref.replace(/^\//, ''));
  if (!fs.existsSync(abs)) {
    missing.push(ref);
  } else {
    const stat = fs.statSync(abs);
    if (stat.size < 1024) {
      empty.push({ ref, size: stat.size });
    }
    totalBytes += stat.size;
  }
}

console.log(`Checked ${refs.size} unique image references.`);
console.log(`Total image payload: ${(totalBytes / (1024 * 1024)).toFixed(2)} MB`);

if (missing.length > 0 || empty.length > 0) {
  if (missing.length > 0) {
    console.error(`\nMISSING (${missing.length}):`);
    for (const m of missing) console.error(`  - ${m}`);
  }
  if (empty.length > 0) {
    console.error(`\nSUSPICIOUSLY SMALL (${empty.length}):`);
    for (const e of empty) console.error(`  - ${e.ref} (${e.size} bytes)`);
  }
  process.exit(1);
}

console.log('SUCCESS: Every referenced image exists and is non-empty.');
