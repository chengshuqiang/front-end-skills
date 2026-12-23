import test from 'node:test';
import assert from 'node:assert/strict';
import { parseArgs } from '../dist/args.js';

test('默认命令是 add，位置参数作为 skill 名', () => {
  const parsed = parseArgs(['vue3', 'echarts']);
  assert.equal(parsed.command, 'add');
  assert.deepEqual(parsed.skills, ['vue3', 'echarts']);
});

test('识别子命令与目标端/范围选项', () => {
  const parsed = parseArgs(['add', 'vue3,echarts', '-t', 'claude,cursor', '-g', '-y']);
  assert.equal(parsed.command, 'add');
  assert.deepEqual(parsed.skills, ['vue3', 'echarts']);
  assert.deepEqual(parsed.targets, ['claude', 'cursor']);
  assert.equal(parsed.scope, 'global');
  assert.equal(parsed.yes, true);
});

test('支持 --target=all 与 --key=value 形式', () => {
  const parsed = parseArgs(['list', '--target=all', '--cwd=D:\\workspace']);
  assert.equal(parsed.command, 'list');
  assert.deepEqual(parsed.targets, ['claude', 'cursor', 'trae', 'workbuddy']);
  assert.equal(parsed.cwd, 'D:\\workspace');
});

test('未知目标端与未知选项会被收集为错误', () => {
  const parsed = parseArgs(['add', '-t', 'vscode', '--nope']);
  assert.equal(parsed.errors.length, 2);
  assert.match(parsed.errors[0], /未知的目标端/);
});

test('短选项 -h / -V 映射到命令', () => {
  assert.equal(parseArgs(['-h']).command, 'help');
  assert.equal(parseArgs(['--version']).command, 'version');
});
