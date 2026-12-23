import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { lstat, mkdtemp, readFile, readlink, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import {
  detectInstalledRuleTargets,
  detectInstalledTargets,
  installRules,
  installSkills,
  removeSkills,
  resolveDestFile,
  resolveRuleDestFile,
} from '../dist/installer.js';
import { loadRegistry } from '../dist/registry.js';

const registry = loadRegistry();
const vue3 = registry.skills.find((skill) => skill.name === 'vue3');
const echarts = registry.skills.find((skill) => skill.name === 'echarts');

async function makeContext() {
  const cwd = await mkdtemp(join(tmpdir(), 'fes-cwd-'));
  const homeDir = await mkdtemp(join(tmpdir(), 'fes-home-'));
  return { cwd, homeDir };
}

test('项目范围安装会写入各 Agent 约定目录', async () => {
  const ctx = await makeContext();
  const report = await installSkills({
    skills: [vue3, echarts],
    targets: ['claude', 'cursor', 'trae', 'workbuddy'],
    scope: 'project',
    skillsDir: registry.skillsDir,
    ...ctx,
  });

  assert.equal(report.entries.length, 8);
  assert.ok(
    report.entries.every((entry) => entry.status === 'created' || entry.status === 'linked'),
    '首次安装应为新增或软链'
  );

  const claudeFile = join(ctx.cwd, '.claude', 'skills', 'vue3', 'SKILL.md');
  const cursorFile = join(ctx.cwd, '.cursor', 'rules', 'vue3.mdc');
  const traeFile = join(ctx.cwd, '.trae', 'skills', 'vue3', 'SKILL.md');
  const workbuddyFile = join(ctx.cwd, '.workbuddy', 'skills', 'vue3', 'SKILL.md');

  for (const file of [claudeFile, cursorFile, traeFile, workbuddyFile]) {
    assert.ok(existsSync(file), `应生成 ${file}`);
  }

  const cursorContent = await readFile(cursorFile, 'utf8');
  assert.match(cursorContent, /alwaysApply: false/);
  assert.match(cursorContent, /description: /);
  // Cursor 规则应包含原始正文
  assert.match(cursorContent, /# Vue 3 开发规范/);

  const claudeContent = await readFile(claudeFile, 'utf8');
  assert.match(claudeContent, /^---\nname: vue3\n/);
});

test('重复安装相同内容标记为 unchanged，修改后标记为 updated', async () => {
  const ctx = await makeContext();
  const params = {
    skills: [vue3],
    targets: ['claude'],
    scope: 'project',
    skillsDir: registry.skillsDir,
    ...ctx,
  };

  await installSkills(params);
  const second = await installSkills(params);
  assert.equal(second.entries[0].status, 'unchanged');

  const { writeFile } = await import('node:fs/promises');
  await writeFile(join(ctx.cwd, '.claude', 'skills', 'vue3', 'SKILL.md'), 'changed', 'utf8');
  const third = await installSkills(params);
  assert.equal(third.entries[0].status, 'updated');
});

test('全局范围写入用户主目录', async () => {
  const ctx = await makeContext();
  await installSkills({
    skills: [vue3],
    targets: ['claude'],
    scope: 'global',
    skillsDir: registry.skillsDir,
    ...ctx,
  });
  const file = join(ctx.homeDir, '.claude', 'skills', 'vue3', 'SKILL.md');
  assert.ok(existsSync(file));
  assert.ok(!existsSync(join(ctx.cwd, '.claude', 'skills', 'vue3', 'SKILL.md')));
});

test('进度回调按文件数递增到总数', async () => {
  const ctx = await makeContext();
  const events = [];
  await installSkills({
    skills: [vue3, echarts],
    targets: ['claude', 'cursor'],
    scope: 'project',
    skillsDir: registry.skillsDir,
    ...ctx,
    onProgress: (event) => events.push(event),
  });
  assert.equal(events.length, 4);
  assert.equal(events.at(-1).done, events.at(-1).total);
});

test('卸载会删除目录与文件', async () => {
  const ctx = await makeContext();
  const params = {
    skills: [vue3],
    targets: ['claude', 'cursor'],
    scope: 'project',
    skillsDir: registry.skillsDir,
    ...ctx,
  };
  await installSkills(params);
  assert.equal(
    detectInstalledTargets({ skill: vue3, targets: ['claude', 'cursor'], scope: 'project', ...ctx }).length,
    2
  );

  const report = await removeSkills(params);
  assert.ok(report.entries.every((entry) => entry.removed));
  assert.ok(!existsSync(join(ctx.cwd, '.claude', 'skills', 'vue3')));
  assert.ok(!existsSync(resolveDestFile('cursor', 'project', ctx.cwd, ctx.homeDir, 'vue3')));
});

test('规范文件随安装写入各 Agent 的 rules 目录', async () => {
  const ctx = await makeContext();
  const rules = registry.rules;
  assert.ok(rules.length >= 2, '仓库 rules/ 下应至少有两个规范');

  const report = await installRules({
    rules,
    targets: ['claude', 'cursor', 'trae', 'workbuddy'],
    scope: 'project',
    rulesDir: registry.rulesDir,
    ...ctx,
  });
  assert.equal(report.entries.length, rules.length * 4);
  assert.ok(
    report.entries.every((entry) => entry.status === 'created' || entry.status === 'linked'),
    '规范首次安装应为新增或软链'
  );

  const claudeRule = join(ctx.cwd, '.claude', 'rules', 'code-placement.md');
  const cursorRule = join(ctx.cwd, '.cursor', 'rules', 'code-placement.mdc');
  const traeRule = join(ctx.cwd, '.trae', 'rules', 'code-placement.md');
  const workbuddyRule = join(ctx.cwd, '.workbuddy', 'rules', 'code-placement.md');

  for (const file of [claudeRule, cursorRule, traeRule, workbuddyRule]) {
    assert.ok(existsSync(file), `应生成规范文件 ${file}`);
  }

  const claudeContent = await readFile(claudeRule, 'utf8');
  assert.match(claudeContent, /代码放置位置规范/);

  const cursorContent = await readFile(cursorRule, 'utf8');
  assert.match(cursorContent, /alwaysApply: true/);
  assert.match(cursorContent, /代码放置位置规范/);
  assert.ok(!cursorContent.includes('trigger:'));

  assert.equal(
    detectInstalledRuleTargets({
      rule: rules[0],
      targets: ['claude', 'cursor', 'trae', 'workbuddy'],
      scope: 'project',
      ...ctx,
    }).length,
    4
  );
  assert.equal(
    detectInstalledRuleTargets({ rule: rules[0], targets: ['claude'], scope: 'global', ...ctx }).length,
    0
  );
  assert.equal(
    resolveRuleDestFile('cursor', 'project', ctx.cwd, ctx.homeDir, rules[0].name),
    cursorRule
  );
});

test('规范重复安装幂等', async () => {
  const ctx = await makeContext();
  const params = {
    rules: registry.rules,
    targets: ['claude'],
    scope: 'project',
    rulesDir: registry.rulesDir,
    ...ctx,
  };
  await installRules(params);
  const second = await installRules(params);
  assert.ok(second.entries.every((entry) => entry.status === 'unchanged'));
});

/** 当前系统/账号是否允许创建文件软链接（Windows 需开发者模式或管理员） */
async function supportsSymlink() {
  const dir = await mkdtemp(join(tmpdir(), 'fes-link-probe-'));
  try {
    await symlink('probe.txt', join(dir, 'probe-link.txt'));
    return true;
  } catch {
    return false;
  }
}

test('skill 目录只保留一份实体，其余 Agent 用目录快捷方式', async () => {
  const ctx = await makeContext();
  const report = await installSkills({
    skills: [vue3],
    targets: ['claude', 'trae', 'workbuddy', 'cursor'],
    scope: 'project',
    skillsDir: registry.skillsDir,
    ...ctx,
  });

  const claudeDir = join(ctx.cwd, '.claude', 'skills', 'vue3');
  const traeDir = join(ctx.cwd, '.trae', 'skills', 'vue3');
  const workbuddyDir = join(ctx.cwd, '.workbuddy', 'skills', 'vue3');
  const cursorDir = join(ctx.cwd, '.cursor', 'rules', 'vue3');
  const claudeFile = join(claudeDir, 'SKILL.md');
  const traeFile = join(traeDir, 'SKILL.md');
  const workbuddyFile = join(workbuddyDir, 'SKILL.md');
  const cursorFile = join(ctx.cwd, '.cursor', 'rules', 'vue3.mdc');

  // 首个目标端存放实体目录，Cursor 的 .mdc 因格式不同也必须实体文件
  assert.ok(!(await lstat(claudeDir)).isSymbolicLink());
  assert.ok(!(await lstat(cursorFile)).isSymbolicLink());
  // 通过链接读取到的内容与实体一致
  assert.equal(await readFile(traeFile, 'utf8'), await readFile(claudeFile, 'utf8'));
  assert.equal(await readFile(workbuddyFile, 'utf8'), await readFile(claudeFile, 'utf8'));

  const traeEntry = report.entries.find((entry) => entry.target === 'trae');
  if (traeEntry.status === 'linked') {
    // 目录级快捷方式：目录本身是链接，指向实体目录
    assert.ok((await lstat(traeDir)).isSymbolicLink());
    assert.ok((await lstat(workbuddyDir)).isSymbolicLink());
    assert.equal(resolve(dirname(traeDir), await readlink(traeDir)), claudeDir);
    assert.equal(traeEntry.linkTarget, claudeDir);
    // Cursor 的 references 目录同样共享，避免重复占用体积
    assert.equal(resolve(dirname(cursorDir), await readlink(cursorDir)), claudeDir);
  } else {
    // 无链接能力的环境降级为复制
    assert.equal(traeEntry.status, 'created');
  }
});

test('规范文件同样按内容分组软链接', async () => {
  const ctx = await makeContext();
  const linkable = await supportsSymlink();
  await installRules({
    rules: registry.rules,
    targets: ['claude', 'trae', 'cursor'],
    scope: 'project',
    rulesDir: registry.rulesDir,
    ...ctx,
  });

  const claudeRule = join(ctx.cwd, '.claude', 'rules', 'code-placement.md');
  const traeRule = join(ctx.cwd, '.trae', 'rules', 'code-placement.md');
  const cursorRule = join(ctx.cwd, '.cursor', 'rules', 'code-placement.mdc');

  assert.ok(!(await lstat(claudeRule)).isSymbolicLink());
  assert.ok(!(await lstat(cursorRule)).isSymbolicLink());
  if (linkable) assert.ok((await lstat(traeRule)).isSymbolicLink());
  else assert.equal(await readFile(traeRule, 'utf8'), await readFile(claudeRule, 'utf8'));
});

test('copy 策略下所有目标都是实体文件，且能把历史软链接换回实体', async () => {
  const ctx = await makeContext();
  const params = {
    skills: [vue3],
    targets: ['claude', 'trae'],
    scope: 'project',
    skillsDir: registry.skillsDir,
    ...ctx,
  };

  const first = await installSkills(params);
  const firstStatus = first.entries.find((entry) => entry.target === 'trae')?.status;
  const report = await installSkills({ ...params, strategy: 'copy' });

  const traeFile = join(ctx.cwd, '.trae', 'skills', 'vue3', 'SKILL.md');
  const traeStat = await lstat(traeFile);
  assert.ok(!traeStat.isSymbolicLink());
  assert.equal(traeStat.nlink, 1, 'copy 策略下不应与其它文件共享 inode');
  assert.equal(
    await readFile(traeFile, 'utf8'),
    await readFile(join(ctx.cwd, '.claude', 'skills', 'vue3', 'SKILL.md'), 'utf8')
  );
  const traeStatus = report.entries.find((entry) => entry.target === 'trae')?.status;
  // 首装共享 inode 时，copy 会重建实体文件（updated）；否则内容未变（unchanged）
  assert.ok(
    ['updated', 'unchanged'].includes(traeStatus),
    `copy 后状态应为 updated/unchanged，实际 ${traeStatus}`
  );
  assert.equal((await lstat(join(ctx.cwd, '.claude', 'skills', 'vue3', 'SKILL.md'))).nlink, 1);
  if (firstStatus !== 'linked') assert.equal(traeStatus, 'unchanged');
});

test('重复安装保持软链接状态为 unchanged', async () => {
  const ctx = await makeContext();
  const linkable = await supportsSymlink();
  const params = {
    skills: [vue3],
    targets: ['claude', 'trae'],
    scope: 'project',
    skillsDir: registry.skillsDir,
    ...ctx,
  };

  await installSkills(params);
  const second = await installSkills(params);
  const traeEntry = second.entries.find((entry) => entry.target === 'trae');
  assert.ok(['unchanged', 'created'].includes(traeEntry.status));
  if (linkable) assert.equal(traeEntry.status, 'unchanged');
});
