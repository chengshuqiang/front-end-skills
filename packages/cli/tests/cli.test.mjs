import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CLI = join(dirname(dirname(fileURLToPath(import.meta.url))), 'dist', 'index.js');

function run(args) {
  return execFileSync(process.execPath, [CLI, ...args], {
    encoding: 'utf8',
    env: { ...process.env, CI: '1', NO_COLOR: '1' },
  });
}

test('非交互安装：指定 skill 与目标端，并写入规范文件', async () => {
  const cwd = await mkdtemp(join(tmpdir(), 'fes-e2e-'));
  const stdout = run(['add', 'vue3,echarts', '-t', 'claude,cursor', '-p', '--cwd', cwd, '-y']);

  assert.match(stdout, /安装完成/);
  assert.ok(existsSync(join(cwd, '.claude', 'skills', 'vue3', 'SKILL.md')));
  assert.ok(existsSync(join(cwd, '.claude', 'skills', 'echarts', 'SKILL.md')));
  assert.ok(existsSync(join(cwd, '.cursor', 'rules', 'vue3.mdc')));
  // 规范文件随安装一并写入
  assert.ok(existsSync(join(cwd, '.claude', 'rules', 'code-placement.md')));
  assert.ok(existsSync(join(cwd, '.cursor', 'rules', 'code-placement.mdc')));
  assert.match(stdout, /规范/);

  // 安装产物目录自动写入 .gitignore，避免软链接与规则文件入库
  const gitignore = await readFile(join(cwd, '.gitignore'), 'utf8');
  assert.match(gitignore, /^\.claude\/skills\/$/m);
  assert.match(gitignore, /^\.cursor\/rules\/$/m);
  assert.match(stdout, /\.gitignore/);
});

test('list 输出全部 skill、规范与安装标记', async () => {
  const cwd = await mkdtemp(join(tmpdir(), 'fes-e2e-'));
  const stdout = run(['list', '--cwd', cwd]);
  assert.match(stdout, /element-plus/);
  assert.match(stdout, /qiankun/);
  assert.match(stdout, /未安装/);
  assert.match(stdout, /随安装写入的规范/);
  assert.match(stdout, /code-placement/);
});

test('未知 skill 给出建议并以非零码退出', async () => {
  const cwd = await mkdtemp(join(tmpdir(), 'fes-e2e-'));
  assert.throws(
    () => run(['add', 'vue', '-t', 'claude', '--cwd', cwd, '-y']),
    (error) => {
      assert.notEqual(error.status, 0);
      assert.match(String(error.stderr), /未找到 skill/);
      return true;
    }
  );
});

test('--version 与 --help 可独立运行', () => {
  assert.match(run(['--version']).trim(), /^\d+\.\d+\.\d+$/);
  assert.match(run(['--help']), /用法/);
});
