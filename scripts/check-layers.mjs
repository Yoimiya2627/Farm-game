import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.cwd();
const scannedRoots = ['src/systems', 'src/state', 'src/data'];
const offenders = [];

function walk(dir) {
  if (!existsSync(dir)) {
    return [];
  }

  const entries = readdirSync(dir, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      return walk(path);
    }
    return entry.isFile() && /\.(ts|tsx|js|mjs|cjs)$/.test(entry.name) ? [path] : [];
  });
}

for (const scannedRoot of scannedRoots) {
  for (const file of walk(join(root, scannedRoot))) {
    const source = readFileSync(file, 'utf8');
    const rel = relative(root, file);

    if (/from\s+['"]phaser['"]|require\(\s*['"]phaser['"]\s*\)/.test(source)) {
      offenders.push(`${rel}: imports phaser`);
    }

    const isState = scannedRoot === 'src/state';
    const domForbidden = isState ? /document\.|window\.|localStorage/ : /document\.|window\.|localStorage/;
    if (domForbidden.test(source)) {
      offenders.push(`${rel}: references DOM or localStorage`);
    }
  }
}

if (offenders.length > 0) {
  console.error('Layer check failed:');
  for (const offender of offenders) {
    console.error(`- ${offender}`);
  }
  process.exit(1);
}

console.log('Layer check passed.');
