#!/usr/bin/env node
/**
 * 校验 skill 源目录与仓库根 rules/ 规范，生成 index.json，
 * 并把规范文件同步到 registry/rules（作为发布产物）。
 *
 * index.json 是 CLI 的元数据来源，CLI 安装时再读取 SKILL.md / 规范正文。
 */
import { cp, readdir, readFile, rm, writeFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const REPO_ROOT = dirname(dirname(ROOT));
const SKILLS_DIR = join(ROOT, 'skills');
const RULES_SRC_DIR = join(REPO_ROOT, 'rules');
const RULES_OUT_DIR = join(ROOT, 'rules');
const INDEX_FILE = join(ROOT, 'index.json');

/** 只支持一层 YAML：key: value 与 key: [a, b]。 */
export function parseFrontmatter(raw) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
  if (!match) throw new Error('缺少 frontmatter（文件需以 --- 开头）');
  const [, head, body] = match;
  const data = {};
  for (const line of head.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const at = line.indexOf(':');
    if (at === -1) throw new Error(`frontmatter 行无法解析: ${line}`);
    const key = line.slice(0, at).trim();
    const rawValue = line.slice(at + 1).trim();
    if (rawValue.startsWith('[') && rawValue.endsWith(']')) {
      data[key] = rawValue
        .slice(1, -1)
        .split(',')
        .map((item) => item.trim().replace(/^['"]|['"]$/g, ''))
        .filter(Boolean);
    } else {
      data[key] = rawValue.replace(/^['"]|['"]$/g, '');
    }
  }
  return { data, body: body.replace(/^(?:\r?\n)+/, '').trimEnd() };
}

const NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const REQUIRED_KEYS = ['name', 'title', 'package', 'version', 'description'];
/** 版本统一写「主版本线」，如 2.x；具体补丁版本以安装版本为准 */
const VERSION_PATTERN = /^\d+\.x$/;
const README_FILE = join(REPO_ROOT, 'README.md');

/** 从 README 的「内容清单」表格读取 skill → 版本，作为依赖版本信息的校验依据。 */
async function collectReadmeVersions() {
  const raw = await readFile(README_FILE, 'utf8').catch(() => {
    throw new Error(`找不到根目录 README.md：${README_FILE}（内容清单是版本校验依据）`);
  });
  const lines = raw.split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim() === '## 内容清单');
  if (start === -1) {
    throw new Error('README.md 缺少「## 内容清单」小节，无法校验依赖版本');
  }
  const versions = new Map();
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith('## ')) break;
    if (!line.startsWith('| `')) continue;
    const cells = line.split('|').map((cell) => cell.trim());
    const name = cells[1]?.replace(/`/g, '') ?? '';
    if (!NAME_PATTERN.test(name)) continue;
    if (versions.has(name)) {
      throw new Error(`README.md「内容清单」中 ${name} 的版本行重复`);
    }
    versions.set(name, cells[3] ?? '');
  }
  return versions;
}

/** 从正文第一个一级标题取标题，用于规律文件展示。 */
function pickTitle(body) {
  const line = body.split(/\r?\n/).find((item) => item.trim().startsWith('# '));
  return line ? line.replace(/^\s*#\s*/, '').trim() : '';
}

async function collectSkills() {
  const entries = await readdir(SKILLS_DIR, { withFileTypes: true });
  const dirs = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();

  const skills = [];
  const problems = [];
  const readmeVersions = await collectReadmeVersions();

  for (const dir of dirs) {
    const file = join(SKILLS_DIR, dir, 'SKILL.md');
    const exists = await stat(file).then(
      (info) => info.isFile(),
      () => false
    );
    if (!exists) {
      problems.push(`${dir}: 缺少 SKILL.md`);
      continue;
    }
    const raw = await readFile(file, 'utf8');
    let parsed;
    try {
      parsed = parseFrontmatter(raw);
    } catch (error) {
      problems.push(`${dir}: ${error.message}`);
      continue;
    }
    const { data } = parsed;
    for (const key of REQUIRED_KEYS) {
      if (!data[key]) problems.push(`${dir}: frontmatter 缺少字段 ${key}`);
    }
    if (data.name && data.name !== dir) {
      problems.push(`${dir}: frontmatter name(${data.name}) 必须与目录名一致`);
    }
    if (data.name && !NAME_PATTERN.test(data.name)) {
      problems.push(`${dir}: name 只能由小写字母、数字和连字符组成`);
    }
    if (data.description && data.description.length > 1024) {
      problems.push(`${dir}: description 超过 1024 字符，部分 Agent 会忽略该 skill`);
    }
    if (data.description && data.description.length < 40) {
      problems.push(`${dir}: description 过短，Agent 难以判断触发场景`);
    }
    if (data.version && !VERSION_PATTERN.test(data.version)) {
      problems.push(`${dir}: version 需写成主版本线（如 2.x），当前为 ${data.version}`);
    }
    // 版本以 README 的「内容清单」为准，两处不一致直接失败
    const readmeVersion = data.name ? readmeVersions.get(data.name) : undefined;
    if (!readmeVersion) {
      problems.push(`${dir}: README.md「内容清单」缺少该 skill 的版本行`);
    } else if (data.version && readmeVersion !== data.version) {
      problems.push(`${dir}: 版本与 README.md 不一致（skill=${data.version}，README=${readmeVersion}）`);
    }
    // 组件/hooks 已拆成单文件，必须有选型目录供 Agent 按需加载
    const indexFile = join(SKILLS_DIR, dir, 'index.md');
    const hasIndex = await stat(indexFile).then(
      (info) => info.isFile(),
      () => false
    );
    if (!hasIndex) {
      problems.push(`${dir}: 缺少 index.md（组件/hooks 选型目录）`);
    }
    if (problems.length) continue;

    skills.push({
      name: data.name,
      title: data.title,
      package: data.package,
      version: data.version,
      description: data.description,
      tags: data.tags ?? [],
      docs: data.docs ?? '',
      dir,
      characters: parsed.body.length,
    });
  }

  // README 里登记了但目录不存在的 skill，通常是删除目录后忘了同步文档
  for (const name of readmeVersions.keys()) {
    if (!dirs.includes(name)) problems.push(`README.md「内容清单」中的 ${name} 没有对应 skill 目录`);
  }

  if (problems.length) {
    throw new Error(`skills 校验失败：\n  - ${problems.join('\n  - ')}`);
  }
  return skills;
}

async function collectRules() {
  // 规范是每次安装的必装内容，源目录丢失必须直接失败，避免静默产出 0 个规范
  if (!existsSync(RULES_SRC_DIR)) {
    throw new Error(`找不到仓库根 rules 目录：${RULES_SRC_DIR}`);
  }
  const entries = await readdir(RULES_SRC_DIR, { withFileTypes: true }).catch(() => []);
  const files = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => entry.name)
    .sort();

  const rules = [];
  const problems = [];

  for (const file of files) {
    const name = basename(file, '.md');
    const raw = await readFile(join(RULES_SRC_DIR, file), 'utf8');
    if (!NAME_PATTERN.test(name)) {
      problems.push(`${file}: 文件名只能由小写字母、数字和连字符组成`);
      continue;
    }
    const { data, body } = parseFrontmatter(raw);
    const title = pickTitle(body);
    if (!title) {
      problems.push(`${file}: 缺少一级标题（# 标题）`);
      continue;
    }
    rules.push({
      name,
      title,
      trigger: data.trigger || 'always_on',
      description: data.description || title,
      file,
      characters: body.length,
    });
  }

  if (problems.length) {
    throw new Error(`rules 校验失败：\n  - ${problems.join('\n  - ')}`);
  }

  await rm(RULES_OUT_DIR, { recursive: true, force: true });
  if (files.length > 0) {
    await cp(RULES_SRC_DIR, RULES_OUT_DIR, { recursive: true });
  }
  return rules;
}

const skills = await collectSkills();
const rules = await collectRules();
const index = { version: 1, generatedAt: new Date().toISOString(), skills, rules };
await writeFile(INDEX_FILE, `${JSON.stringify(index, null, 2)}\n`, 'utf8');

console.log(`[registry] 已生成 index.json：${skills.length} 个 skill，${rules.length} 个规范`);
for (const skill of skills) {
  console.log(`  - ${skill.name.padEnd(22)} ${skill.package.padEnd(24)} ${skill.characters} 字符`);
}
for (const rule of rules) {
  console.log(`  * ${rule.name.padEnd(22)} ${rule.trigger.padEnd(24)} ${rule.characters} 字符`);
}
