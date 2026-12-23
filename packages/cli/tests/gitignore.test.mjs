import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ensureGitignore, gitignoreEntriesForTargets } from '../dist/gitignore.js';

async function makeCwd() {
  return mkdtemp(join(tmpdir(), 'fes-ignore-'));
}

test('安装目录按目标端生成 .gitignore 条目', () => {
  const entries = gitignoreEntriesForTargets(['claude', 'cursor', 'trae', 'workbuddy']);
  assert.deepEqual(entries, [
    '.claude/rules/',
    '.claude/skills/',
    '.cursor/rules/',
    '.trae/rules/',
    '.trae/skills/',
    '.workbuddy/rules/',
    '.workbuddy/skills/',
  ]);
});

test('没有 .gitignore 时创建并写入分节', async () => {
  const cwd = await makeCwd();
  const result = await ensureGitignore(cwd, gitignoreEntriesForTargets(['trae']));

  assert.equal(result.created, true);
  assert.deepEqual(result.added, ['.trae/rules/', '.trae/skills/']);

  const content = await readFile(result.file, 'utf8');
  assert.match(content, /front-end-skills/);
  assert.match(content, /^\.trae\/skills\/$/m);
});

test('保留原有内容且不重复写入', async () => {
  const cwd = await makeCwd();
  await writeFile(join(cwd, '.gitignore'), 'node_modules/\n', 'utf8');

  const result = await ensureGitignore(cwd, ['.trae/skills/']);
  assert.deepEqual(result.added, ['.trae/skills/']);

  const content = await readFile(result.file, 'utf8');
  assert.ok(content.startsWith('node_modules/\n'));
  assert.equal(content.match(/\.trae\/skills\//g)?.length, 1);

  const second = await ensureGitignore(cwd, ['.trae/skills/']);
  assert.deepEqual(second.added, []);
  assert.equal((await readFile(result.file, 'utf8')).match(/\.trae\/skills\//g)?.length, 1);
});

test('父目录已忽略时跳过子目录条目', async () => {
  const cwd = await makeCwd();
  await writeFile(join(cwd, '.gitignore'), '.claude\n.cursor/\n', 'utf8');

  const result = await ensureGitignore(cwd, ['.claude/skills/', '.cursor/rules/']);
  assert.deepEqual(result.added, []);
  assert.equal(await readFile(result.file, 'utf8'), '.claude\n.cursor/\n');
});
