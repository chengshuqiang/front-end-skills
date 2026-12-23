import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseFrontmatter, toCursorAlwaysRule, toCursorRule } from '../dist/frontmatter.js';
import { loadRegistry } from '../dist/registry.js';

test('解析 frontmatter 的字符串与数组字段', () => {
  const raw = [
    '---',
    'name: demo',
    'package: "@scope/pkg"',
    'tags: [a, b, c]',
    'description: 说明文字',
    '---',
    '',
    '# 标题',
  ].join('\n');
  const { data, body } = parseFrontmatter(raw);
  assert.equal(data.name, 'demo');
  assert.equal(data.package, '@scope/pkg');
  assert.deepEqual(data.tags, ['a', 'b', 'c']);
  assert.equal(body, '# 标题');
});

test('Cursor 规则保留 description 且不自动应用', () => {
  const registry = loadRegistry();
  const skill = registry.skills.find((item) => item.name === 'vue3');
  assert.ok(skill, 'registry 中应存在 vue3');
  const raw = '# 手动内容\n\n正文';
  const output = toCursorRule({ ...skill, description: 'Vue 3 开发规范' }, raw);
  assert.match(output, /^---\ndescription: Vue 3 开发规范\n/);
  assert.match(output, /alwaysApply: false/);
  assert.ok(output.endsWith('# 手动内容\n\n正文\n'));
});

test('registry 加载出全部内置 skill 与规范', () => {
  const registry = loadRegistry();
  assert.ok(registry.skills.length >= 12);
  for (const skill of registry.skills) {
    assert.ok(existsSync(join(registry.skillsDir, skill.dir, 'SKILL.md')), `${skill.name} 缺少 SKILL.md`);
  }
  assert.ok(registry.rules.length >= 2);
  for (const rule of registry.rules) {
    assert.ok(existsSync(join(registry.rulesDir, rule.file)), `${rule.name} 缺少规范文件`);
    assert.ok(rule.title.length > 0);
  }
});

test('always_on 规范转成 Cursor 常驻规则', () => {
  const rule = {
    name: 'demo',
    title: '演示规范',
    trigger: 'always_on',
    description: '示例说明',
    file: 'demo.md',
  };
  const raw = ['---', 'trigger: always_on', '---', '', '# 演示规范', '', '正文'].join('\n');
  const output = toCursorAlwaysRule(rule, raw);
  assert.match(output, /^---\ndescription: 示例说明\n/);
  assert.match(output, /alwaysApply: true/);
  assert.ok(!output.includes('trigger:'));
  assert.ok(output.endsWith('# 演示规范\n\n正文\n'));
});

test('内置 skill 的 frontmatter 可被解析且含必填字段', async () => {
  const registry = loadRegistry();
  for (const skill of registry.skills) {
    const raw = await readFile(join(registry.skillsDir, skill.dir, 'SKILL.md'), 'utf8');
    const { data } = parseFrontmatter(raw);
    assert.equal(data.name, skill.name);
    assert.ok(String(data.description).length > 40, `${skill.name} description 过短`);
  }
});
