import { rm } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
await Promise.all([
  rm(join(ROOT, 'index.json'), { force: true }),
  rm(join(ROOT, 'rules'), { recursive: true, force: true }),
]);
console.log('[registry] 已清理 index.json 与 rules');
