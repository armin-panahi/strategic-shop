import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

const root = resolve('src');
const errors = [];
for (const path of readdirSync(root, { recursive: true })) {
  if (!/\.tsx?$/.test(path)) continue;
  const file = path.split(sep).join('/');
  const source = readFileSync(join(root, path), 'utf8');
  const pure = /^(features|catalog|shared)\//.test(file);
  const report = message => errors.push(file + ': ' + message);
  if (file !== 'api/http.ts' && /\bfetch\s*\(/.test(source)) report('Use src/api/http.ts for requests');
  if (!file.startsWith('storage/') && /\blocalStorage\b/.test(source)) report('Use the storage layer');
  if (pure && /\b(window|document)\b/.test(source)) report('Keep domain logic independent of the DOM');
  for (const match of source.matchAll(/(?:import|export)\s+(type\s+)?[^;]*?from\s+['"](\.[^'"]+)['"]/g)) {
    const target = relative(root, resolve(root, path, '..', match[2])).split(sep).join('/');
    if (pure && /^(components|hooks|storage)\//.test(target)) report('Unexpected domain dependency on ' + target);
    if (/^(api|storage)\//.test(file) && /^(components|hooks)\//.test(target)) report('Unexpected UI dependency on ' + target);
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else console.log('Shop architecture checks passed');
