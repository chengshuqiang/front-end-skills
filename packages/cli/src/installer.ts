import { existsSync } from 'node:fs';
import {
  link,
  lstat,
  mkdir,
  readFile,
  readdir,
  readlink,
  rm,
  symlink,
  unlink,
  writeFile,
} from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { toCursorAlwaysRule, toCursorRule } from './frontmatter.ts';
import { readRuleMarkdown } from './registry.ts';
import { getTarget, slugifySkillName } from './targets.ts';
import type {
  InstallEntry,
  InstallStrategy,
  RemoveEntry,
  RuleEntry,
  RuleRecord,
  Scope,
  SkillRecord,
  TargetId,
  WriteStatus,
} from './types.ts';

export interface ProgressEvent {
  done: number;
  total: number;
  label: string;
}

export interface InstallParams {
  skills: SkillRecord[];
  targets: TargetId[];
  scope: Scope;
  cwd: string;
  homeDir: string;
  skillsDir: string;
  /** 默认 link：多 Agent 同内容只写一份，其余软链接 */
  strategy?: InstallStrategy;
  onProgress?: (event: ProgressEvent) => void;
}

export interface InstallRulesParams {
  rules: RuleRecord[];
  targets: TargetId[];
  scope: Scope;
  cwd: string;
  homeDir: string;
  rulesDir: string;
  strategy?: InstallStrategy;
  onProgress?: (event: ProgressEvent) => void;
}

export interface InstallReport {
  entries: InstallEntry[];
  directories: string[];
}

export interface InstallRulesReport {
  entries: RuleEntry[];
  directories: string[];
}

export interface RemoveReport {
  entries: RemoveEntry[];
}

export function resolveBaseDir(
  target: TargetId,
  scope: Scope,
  cwd: string,
  homeDir: string
): string {
  const definition = getTarget(target);
  const segments = scope === 'global' ? definition.globalDir : definition.projectDir;
  return join(scope === 'global' ? homeDir : cwd, ...segments);
}

export function resolveDestFile(
  target: TargetId,
  scope: Scope,
  cwd: string,
  homeDir: string,
  skillName: string
): string {
  return resolveSkillFileDest(target, scope, cwd, homeDir, skillName, 'SKILL.md');
}

/**
 * skill 内容目录（index.md / references / SKILL.md 所在目录）的落位。
 * 四个 Agent 共用同一份内容，因此只保留一份实体目录，其余用目录软链接（Windows 用 junction）。
 */
export function resolveSkillContentDir(
  target: TargetId,
  scope: Scope,
  cwd: string,
  homeDir: string,
  skillName: string
): string {
  return join(resolveBaseDir(target, scope, cwd, homeDir), slugifySkillName(skillName));
}

/**
 * skill 目录内单个文件的落位：
 * - skill-md 端：<skills>/<slug>/<rel>
 * - Cursor：SKILL.md → <rules>/<slug>.mdc，其余（index.md / references）→ <rules>/<slug>/<rel>
 */
function resolveSkillFileDest(
  target: TargetId,
  scope: Scope,
  cwd: string,
  homeDir: string,
  skillName: string,
  rel: string
): string {
  const definition = getTarget(target);
  const slug = slugifySkillName(skillName);
  const base = resolveBaseDir(target, scope, cwd, homeDir);
  if (definition.format === 'cursor-mdc') {
    return rel === 'SKILL.md' ? join(base, `${slug}.mdc`) : join(base, slug, rel);
  }
  return join(base, slug, rel);
}

/** 递归列出 skill 目录内的相对路径，SKILL.md 排在最前。 */
async function listSkillFiles(skillDir: string): Promise<string[]> {
  const files: string[] = [];
  const walk = async (current: string, prefix: string): Promise<void> => {
    const entries = await readdir(current, { withFileTypes: true });
    for (const entry of entries) {
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) await walk(join(current, entry.name), rel);
      else files.push(rel);
    }
  };
  await walk(skillDir, '');
  return files.sort((a, b) => {
    if (a === 'SKILL.md') return -1;
    if (b === 'SKILL.md') return 1;
    if (a === 'index.md') return -1;
    if (b === 'index.md') return 1;
    return a.localeCompare(b);
  });
}

function mergeStatuses(statuses: WriteStatus[]): WriteStatus {
  if (statuses.includes('created')) return 'created';
  if (statuses.includes('updated')) return 'updated';
  if (statuses.includes('linked')) return 'linked';
  return 'unchanged';
}

export function resolveRulesBaseDir(
  target: TargetId,
  scope: Scope,
  cwd: string,
  homeDir: string
): string {
  const definition = getTarget(target);
  return join(scope === 'global' ? homeDir : cwd, ...definition.rulesDir);
}

export function resolveRuleDestFile(
  target: TargetId,
  scope: Scope,
  cwd: string,
  homeDir: string,
  ruleName: string
): string {
  const definition = getTarget(target);
  const slug = slugifySkillName(ruleName);
  const base = resolveRulesBaseDir(target, scope, cwd, homeDir);
  return join(base, definition.ruleFormat === 'cursor-mdc' ? `${slug}.mdc` : `${slug}.md`);
}

/** Cursor 的 .mdc 需要保留 frontmatter；其余文件原样写入。 */
function renderSkillFile(target: TargetId, skill: SkillRecord, rel: string, raw: string): string {
  const definition = getTarget(target);
  if (definition.format === 'cursor-mdc' && rel === 'SKILL.md') return toCursorRule(skill, raw);
  return raw.endsWith('\n') ? raw : `${raw}\n`;
}

/** 内容格式相同的目标端才可共享软链接（Cursor 会改写 frontmatter，单独成组）。 */
function groupTargetsByFormat(targets: TargetId[], kind: 'skill' | 'rule'): TargetId[][] {
  const groups = new Map<string, TargetId[]>();
  for (const target of targets) {
    const definition = getTarget(target);
    const key = kind === 'skill' ? definition.format : definition.ruleFormat;
    const list = groups.get(key) ?? [];
    list.push(target);
    groups.set(key, list);
  }
  return [...groups.values()];
}

async function lstatSafe(file: string) {
  return lstat(file).catch(() => null);
}

/** 写入真实文件；已存在软链接（上一个主文件变更）时替换为实体文件。 */
async function writeRealFile(file: string, content: string): Promise<WriteStatus> {
  const existing = await lstatSafe(file);
  if (existing?.isSymbolicLink()) {
    await unlink(file);
    await writeFile(file, content, 'utf8');
    return 'updated';
  }
  if (existing) {
    const previous = await readFile(file, 'utf8');
    if (previous === content) return 'unchanged';
    await writeFile(file, content, 'utf8');
    return 'updated';
  }
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, content, 'utf8');
  return 'created';
}

/**
 * 让 file 共享 sourceFile 的同一份内容：
 * 1. 优先相对路径软链接（POSIX / Windows 开发者模式）
 * 2. Windows 无符号链接权限时降级硬链接（NTFS 不需要管理员）
 * 3. 仍失败（跨盘/不支持）再退回复制，保证安装不失败
 */
async function linkOrFallback(
  file: string,
  sourceFile: string,
  fallbackContent: string
): Promise<WriteStatus> {
  await mkdir(dirname(file), { recursive: true });
  const linkTarget = relative(dirname(file), sourceFile);
  const existing = await lstatSafe(file);

  if (existing?.isSymbolicLink()) {
    const current = await readlink(file).catch(() => '');
    if (current === linkTarget) return 'unchanged';
    await unlink(file);
  } else if (existing) {
    // 硬链接（nlink > 1）且内容一致，视为无需改动
    if (existing.nlink > 1) {
      const current = await readFile(file, 'utf8').catch(() => '');
      if (current === fallbackContent) return 'unchanged';
    }
    await unlink(file);
  }

  try {
    await symlink(linkTarget, file, 'file');
    return 'linked';
  } catch {
    // 继续尝试硬链接
  }

  try {
    await link(sourceFile, file);
    return 'linked';
  } catch {
    // 跨盘或文件系统不支持硬链接：退回实体文件
    await writeFile(file, fallbackContent, 'utf8');
    return 'created';
  }
}

/** copy 策略下把历史软链接/硬链接换回独立实体文件。 */
async function materializeIfLinked(file: string, content: string): Promise<WriteStatus | null> {
  const existing = await lstatSafe(file);
  if (!existing) return null;
  if (existing.isSymbolicLink()) {
    await unlink(file);
    await writeFile(file, content, 'utf8');
    return 'updated';
  }
  if (existing.nlink > 1) {
    await unlink(file);
    await writeFile(file, content, 'utf8');
    return 'updated';
  }
  return null;
}

/** 删除实体目录或链接本身：软链接（含 Windows junction）只删链接，不递归进目标 */
async function removePath(target: string): Promise<boolean> {
  const info = await lstatSafe(target);
  if (!info) return false;
  if (info.isSymbolicLink()) {
    await unlink(target);
    return true;
  }
  await rm(target, { recursive: true, force: true });
  return true;
}

/** 写入一份完整的 skill 内容目录（SKILL.md / index.md / references），返回合并后的状态 */
async function writeContentDir(
  dir: string,
  rels: readonly string[],
  sources: Map<string, string>
): Promise<WriteStatus> {
  // 目录本身若还是上一次安装的链接，先断开，避免写进链接指向的目标
  if ((await lstatSafe(dir))?.isSymbolicLink()) await removePath(dir);
  const statuses: WriteStatus[] = [];
  for (const rel of rels) {
    statuses.push(await writeRealFile(join(dir, rel), sources.get(rel) ?? ''));
  }
  return mergeStatuses(statuses);
}

/**
 * 让目标端的 skill 目录指向共享实体目录，实现「一份内容 + 多个快捷方式」：
 * 1. 已指向同一目录 → unchanged
 * 2. Windows 用 junction（不需要管理员权限），其他系统用相对路径软链接
 * 3. 系统不允许建链接（部分网络盘/策略限制）→ 交给调用方回退为实体复制
 */
async function linkContentDir(
  destDir: string,
  sourceDir: string
): Promise<'linked' | 'unchanged' | 'fallback'> {
  await mkdir(dirname(destDir), { recursive: true });
  const expected = resolve(sourceDir);
  const existing = await lstatSafe(destDir);

  if (existing?.isSymbolicLink()) {
    const current = await readlink(destDir).catch(() => '');
    if (current && resolve(dirname(destDir), current) === expected) return 'unchanged';
    await removePath(destDir);
  } else if (existing) {
    // 旧版按文件逐个安装：先清掉重复副本，再建链接
    await removePath(destDir);
  }

  try {
    if (process.platform === 'win32') await symlink(expected, destDir, 'junction');
    else await symlink(relative(dirname(destDir), sourceDir), destDir, 'dir');
    return 'linked';
  } catch {
    return 'fallback';
  }
}

export async function installSkills(params: InstallParams): Promise<InstallReport> {
  const { skills, targets, scope, cwd, homeDir, skillsDir, strategy = 'link', onProgress } = params;
  const entries: InstallEntry[] = [];
  const directories = new Set<string>();
  const total = skills.length * targets.length;
  let done = 0;

  for (const skill of skills) {
    const skillDir = join(skillsDir, skill.dir);
    const rels = await listSkillFiles(skillDir);
    // 共享目录统一存原始内容；只有 Cursor 的 .mdc 需要转换，单独写
    const sources = new Map<string, string>();
    for (const rel of rels) {
      const raw = await readFile(join(skillDir, rel), 'utf8');
      sources.set(rel, raw.endsWith('\n') ? raw : `${raw}\n`);
    }

    const primary = targets[0];
    if (!primary) continue;
    const primaryDir = resolveSkillContentDir(primary, scope, cwd, homeDir, skill.name);
    const primaryStatuses: WriteStatus[] = [await writeContentDir(primaryDir, rels, sources)];
    if (getTarget(primary).format === 'cursor-mdc') {
      primaryStatuses.push(
        await writeRealFile(
          resolveDestFile(primary, scope, cwd, homeDir, skill.name),
          renderSkillFile(primary, skill, 'SKILL.md', sources.get('SKILL.md') ?? '')
        )
      );
    }
    directories.add(primaryDir);

    entries.push({
      skill: skill.name,
      target: primary,
      file: resolveDestFile(primary, scope, cwd, homeDir, skill.name),
      status: mergeStatuses(primaryStatuses),
    });
    done += 1;
    onProgress?.({ done, total, label: `${skill.name} → ${getTarget(primary).label}` });

    for (const dependent of targets.slice(1)) {
      const destDir = resolveSkillContentDir(dependent, scope, cwd, homeDir, skill.name);
      const statuses: WriteStatus[] = [];
      let linkTarget: string | undefined;

      if (strategy === 'copy') {
        const hadLink = (await lstatSafe(destDir))?.isSymbolicLink() ?? false;
        if (hadLink) await removePath(destDir);
        const status = await writeContentDir(destDir, rels, sources);
        statuses.push(hadLink ? 'updated' : status);
      } else {
        const linked = await linkContentDir(destDir, primaryDir);
        if (linked === 'fallback') {
          statuses.push(await writeContentDir(destDir, rels, sources));
        } else {
          statuses.push(linked);
          if (linked === 'linked') linkTarget = primaryDir;
        }
      }

      // Cursor 的入口是 <slug>.mdc（frontmatter 不同），必须单独一份实体文件
      if (getTarget(dependent).format === 'cursor-mdc') {
        statuses.push(
          await writeRealFile(
            resolveDestFile(dependent, scope, cwd, homeDir, skill.name),
            renderSkillFile(dependent, skill, 'SKILL.md', sources.get('SKILL.md') ?? '')
          )
        );
      }

      directories.add(destDir);
      entries.push({
        skill: skill.name,
        target: dependent,
        file: resolveDestFile(dependent, scope, cwd, homeDir, skill.name),
        status: mergeStatuses(statuses),
        ...(linkTarget ? { linkTarget } : {}),
      });
      done += 1;
      onProgress?.({ done, total, label: `${skill.name} → ${getTarget(dependent).label}` });
    }
  }

  return { entries, directories: [...directories] };
}

/** 规范文件随每次安装写入各 Agent 的 rules 目录，同类内容共享软链接。 */
export async function installRules(params: InstallRulesParams): Promise<InstallRulesReport> {
  const { rules, targets, scope, cwd, homeDir, rulesDir, strategy = 'link', onProgress } = params;
  const entries: RuleEntry[] = [];
  const directories = new Set<string>();
  const total = rules.length * targets.length;
  let done = 0;

  for (const rule of rules) {
    const raw = readRuleMarkdown(rulesDir, rule);

    for (const group of groupTargetsByFormat(targets, 'rule')) {
      const primary = group[0];
      if (!primary) continue;
      const primaryDefinition = getTarget(primary);
      const primaryContent =
        primaryDefinition.ruleFormat === 'cursor-mdc' ? toCursorAlwaysRule(rule, raw) : raw;
      const primaryFile = resolveRuleDestFile(primary, scope, cwd, homeDir, rule.name);
      const primaryStatus =
        strategy === 'copy'
          ? ((await materializeIfLinked(primaryFile, primaryContent)) ??
            (await writeRealFile(primaryFile, primaryContent)))
          : await writeRealFile(primaryFile, primaryContent);

      directories.add(dirname(primaryFile));
      entries.push({ rule: rule.name, target: primary, file: primaryFile, status: primaryStatus });
      done += 1;
      onProgress?.({ done, total, label: `规范 ${rule.name} → ${getTarget(primary).label}` });

      for (const dependent of group.slice(1)) {
        const file = resolveRuleDestFile(dependent, scope, cwd, homeDir, rule.name);
        const status =
          strategy === 'copy'
            ? ((await materializeIfLinked(file, primaryContent)) ??
              (await writeRealFile(file, primaryContent)))
            : await linkOrFallback(file, primaryFile, primaryContent);

        directories.add(dirname(file));
        entries.push({
          rule: rule.name,
          target: dependent,
          file,
          status,
          ...(status === 'linked' ? { linkTarget: primaryFile } : {}),
        });
        done += 1;
        onProgress?.({ done, total, label: `规范 ${rule.name} → ${getTarget(dependent).label}` });
      }
    }
  }

  return { entries, directories: [...directories] };
}

export async function removeSkills(params: {
  skills: SkillRecord[];
  targets: TargetId[];
  scope: Scope;
  cwd: string;
  homeDir: string;
  onProgress?: (event: ProgressEvent) => void;
}): Promise<RemoveReport> {
  const { skills, targets, scope, cwd, homeDir, onProgress } = params;
  const entries: RemoveEntry[] = [];
  const total = skills.length * targets.length;
  let done = 0;

  for (const skill of skills) {
    for (const target of targets) {
      const definition = getTarget(target);
      const file = resolveDestFile(target, scope, cwd, homeDir, skill.name);
      const auxDir = resolveSkillContentDir(target, scope, cwd, homeDir, skill.name);
      const fileExists = Boolean(await lstatSafe(file));
      const dirExists = Boolean(await lstatSafe(auxDir));
      // 链接只删链接本身，实体目录才递归删除
      await removePath(auxDir);
      if (definition.format === 'cursor-mdc') await removePath(file);

      entries.push({ skill: skill.name, target, file, removed: fileExists || dirExists });
      done += 1;
      onProgress?.({ done, total, label: `${skill.name} ← ${getTarget(target).label}` });
    }
  }

  return { entries };
}

export function detectInstalledTargets(params: {
  skill: SkillRecord;
  targets: readonly TargetId[];
  scope: Scope;
  cwd: string;
  homeDir: string;
}): TargetId[] {
  const { skill, targets, scope, cwd, homeDir } = params;
  return targets.filter((target) =>
    existsSync(resolveDestFile(target, scope, cwd, homeDir, skill.name))
  );
}

export function detectInstalledRuleTargets(params: {
  rule: RuleRecord;
  targets: readonly TargetId[];
  scope: Scope;
  cwd: string;
  homeDir: string;
}): TargetId[] {
  const { rule, targets, scope, cwd, homeDir } = params;
  return targets.filter((target) =>
    existsSync(resolveRuleDestFile(target, scope, cwd, homeDir, rule.name))
  );
}
