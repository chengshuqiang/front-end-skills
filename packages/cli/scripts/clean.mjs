import { rm } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const CLI_ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
await Promise.all([
  rm(join(CLI_ROOT, 'dist'), { recursive: true, force: true }),
  rm(join(CLI_ROOT, 'assets'), { recursive: true, force: true }),
]);
console.log('[cli] 已清理 dist 与 assets');
