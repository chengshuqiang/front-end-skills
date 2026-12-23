import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter, readArray, readString } from './frontmatter.ts';
import type { AssetIndex, RuleRecord, SkillRecord } from './types.ts';

const CLI_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export interface LoadedRegistry {
  assetsDir: string;
  skillsDir: string;
  rulesDir: string;
  skills: SkillRecord[];
  rules: RuleRecord[];
}

/**
 * 资源目录（含 skills/、rules/、index.json）查找顺序：
 * 1. 显式参数 / FES_ASSETS_DIR
 * 2. 发布包内置的 assets/
 * 3. monorepo 内 registry 包
 */
export function resolveAssetsDir(override?: string): string {
  const candidates = [
    override ?? process.env.FES_ASSETS_DIR ?? '',
    join(CLI_ROOT, 'assets'),
    join(CLI_ROOT, '..', 'registry'),
  ].filter(Boolean);

  for (const candidate of candidates) {
    const dir = resolve(candidate);
    if (existsSync(join(dir, 'index.json'))) return dir;
  }
  throw new Error(
    `找不到 skill 资源目录，已尝试：\n  - ${candidates.join('\n  - ')}\n请先运行 pnpm build（或 node packages/registry/scripts/build.mjs）`
  );
}

function scanSkills(skillsDir: string): SkillRecord[] {
  if (!existsSync(skillsDir)) return [];
  return readdirSync(skillsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
    .flatMap((name) => {
      const file = join(skillsDir, name, 'SKILL.md');
      if (!existsSync(file)) return [];
      const { data } = parseFrontmatter(readFileSync(file, 'utf8'));
      const record: SkillRecord = {
        name: readString(data, 'name') || name,
        title: readString(data, 'title') || name,
        package: readString(data, 'package'),
    version: readString(data, 'version'),
        description: readString(data, 'description'),
        tags: readArray(data, 'tags'),
        docs: readString(data, 'docs'),
        dir: name,
      };
      return [record];
    });
}

function scanRules(rulesDir: string): RuleRecord[] {
  if (!existsSync(rulesDir)) return [];
  return readdirSync(rulesDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => entry.name)
    .sort()
    .map((file) => {
      const { data, body } = parseFrontmatter(readFileSync(join(rulesDir, file), 'utf8'));
      const heading = body.split(/\r?\n/).find((line) => line.trim().startsWith('# '));
      const title = heading ? heading.replace(/^\s*#\s*/, '').trim() : file;
      return {
        name: file.replace(/\.md$/, ''),
        title,
        trigger: readString(data, 'trigger') || 'always_on',
        description: readString(data, 'description') || title,
        file,
      };
    });
}

export function loadRegistry(override?: string): LoadedRegistry {
  const assetsDir = resolveAssetsDir(override);
  const skillsDir = join(assetsDir, 'skills');
  const rulesDir = join(assetsDir, 'rules');
  const indexPath = join(assetsDir, 'index.json');

  let skills: SkillRecord[] = [];
  let rules: RuleRecord[] = [];

  if (existsSync(indexPath)) {
    const index = JSON.parse(readFileSync(indexPath, 'utf8')) as Partial<AssetIndex>;
    if (Array.isArray(index.skills)) skills = index.skills;
    if (Array.isArray(index.rules)) rules = index.rules;
  }

  return {
    assetsDir,
    skillsDir,
    rulesDir,
    skills: skills.length > 0 ? skills : scanSkills(skillsDir),
    rules: rules.length > 0 ? rules : scanRules(rulesDir),
  };
}

export function readSkillMarkdown(skillsDir: string, skill: SkillRecord): string {
  return readMarkdown(join(skillsDir, skill.dir, 'SKILL.md'), `skill "${skill.name}"`);
}

export function readRuleMarkdown(rulesDir: string, rule: RuleRecord): string {
  return readMarkdown(join(rulesDir, rule.file), `规范 "${rule.name}"`);
}

function readMarkdown(file: string, label: string): string {
  if (!statSync(file, { throwIfNoEntry: false })) {
    throw new Error(`${label} 缺少文件：${file}`);
  }
  return readFileSync(file, 'utf8');
}

/** 拼写错误时给出近似名建议（前缀/包含匹配）。 */
export function suggestSkills(input: string, skills: SkillRecord[], limit = 3): string[] {
  const value = input.toLowerCase();
  return skills
    .map((skill) => skill.name)
    .filter((name) => name.includes(value) || value.includes(name) || name.split('-').includes(value))
    .slice(0, limit);
}
