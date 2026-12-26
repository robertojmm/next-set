import { readFileSync, writeFileSync } from 'node:fs';

const FILE = 'package.json';

const source = readFileSync(FILE, 'utf8');
const { version } = JSON.parse(source);
const [major, minor, patch] = version.split('.').map(Number);
const part = process.argv[2];

if (part !== 'minor' && part !== 'patch') {
  throw new Error('Tell which part to raise: minor or patch');
}

const next = part === 'minor' ? `${major}.${minor + 1}.0` : `${major}.${minor}.${patch + 1}`;

writeFileSync(FILE, source.replace(`"version": "${version}"`, `"version": "${next}"`));

console.log(`${version} → ${next}`);
