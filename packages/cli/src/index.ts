#!/usr/bin/env node
import { readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HELP_TEXT, parseArgs } from './args.ts';
import { out, style, symbol } from './ansi.ts';
import {
  detectInstalledRuleTargets,
  detectInstalledTargets,
  installRules,
  installSkills,
  removeSkills,
  resolveBaseDir,
  resolveRulesBaseDir,
} from './installer.ts';
import { ProgressBar } from './progress.ts';
import { ensureGitignore, gitignoreEntriesForTargets } from './gitignore.ts';
import { confirm, multiselect, PromptCanceledError, select } from './prompts.ts';
import { loadRegistry, suggestSkills, type LoadedRegistry } from './registry.ts';
import { TARGET_IDS, TARGETS } from './constant.ts';
import { getTarget, scopeLabel } from './targets.ts';
import type {
  InstallEntry,
  ParsedArgs,
  RuleEntry,
  RuntimeContext,
  Scope,
  SkillRecord,
  StatusCounts,
  TargetId,
  WriteStatus,
} from './types.ts';

function readVersion(): string {
  const pkgPath = join(dirname(fileURLToPath(import.meta.url)), '..', 'package.json');
  try {
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as { version?: string };
    return pkg.version ?? '0.0.0';
  } catch {
    return '0.0.0';
  }
}

function truncate(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1)}…`;
}

function printBanner(): void {
  out.log();
  out.log(`${style.bold(style.magenta('@front-end-skills'))} ${style.dim(`v${readVersion()}`)}`);
  out.log(style.dim('  Element Plus · Vue 3 · VueUse · Ant Design · ECharts · qiankun ...'));
  out.log();
}

function resolveRequestedSkills(names: string[], all: SkillRecord[]): SkillRecord[] {
  const resolved: SkillRecord[] = [];
  const missing: string[] = [];

  for (const name of names) {
    if (name === 'all') return all;
    const found = all.find((skill) => skill.name === name || skill.dir === name);
    if (found) {
      if (!resolved.includes(found)) resolved.push(found);
    } else {
      missing.push(name);
    }
  }

  if (missing.length > 0) {
    const detail = missing
      .map((name) => {
        const similar = suggestSkills(name, all);
        return similar.length > 0 ? `${name}（是否想找：${similar.join(' / ')}）` : name;
      })
      .join('\n  - ');
    throw new Error(`未找到 skill：\n  - ${detail}\n\n可用 skill：${all.map((skill) => skill.name).join(', ')}`);
  }
  return resolved;
}

async function pickSkills(all: SkillRecord[], initial: readonly string[] = []): Promise<SkillRecord[]> {
  const picked = await multiselect<string>({
    message: '选择 skill（可多选）',
    choices: all.map((skill) => ({
      value: skill.name,
      label: `${skill.name}  ${style.dim(`· ${skill.title}`)}`,
      hint: skill.package,
    })),
    initial,
    required: true,
  });
  return all.filter((skill) => picked.includes(skill.name));
}

async function pickTargets(initial: readonly TargetId[]): Promise<TargetId[]> {
  return multiselect<TargetId>({
    message: '选择要安装到的 Agent（可多选）',
    choices: TARGETS.map((target) => ({
      value: target.id,
      label: target.label,
      hint: target.hint,
    })),
    initial,
    required: true,
  });
}

async function pickScope(ctx: RuntimeContext): Promise<Scope> {
  return select<Scope>({
    message: '安装范围',
    choices: [
      { value: 'project', label: '当前项目', hint: ctx.cwd },
      { value: 'global', label: '全局（当前用户）', hint: ctx.homeDir },
    ],
    initial: 'project',
  });
}

function displayPath(scope: Scope, ctx: RuntimeContext, absolutePath: string): string {
  return scope === 'project' ? relative(ctx.cwd, absolutePath) || '.' : absolutePath;
}

function printSummary(params: {
  skills: SkillRecord[];
  ruleCount: number;
  targets: TargetId[];
  scope: Scope;
  link: boolean;
  ctx: RuntimeContext;
}): void {
  const { skills, ruleCount, targets, scope, link, ctx } = params;
  out.log(
    `${style.bold('待安装')} ${skills.length} 个 skill + ${ruleCount} 个规范 → ${targets.length} 个 Agent · ${scopeLabel(scope)}`
  );
  out.log(style.dim(`  skill: ${skills.map((skill) => skill.name).join(', ')}`));
  out.log(style.dim(`  规范: 每次安装都会一并写入各 Agent 的 rules 目录`));
  if (targets.length > 1) {
    out.log(
      style.dim(link ? '  多 Agent 同内容：首份实体文件 + 其余软链接' : '  多 Agent 同内容：全部写实体文件（--no-link）')
    );  }
  for (const target of targets) {
    const dir = resolveBaseDir(target, scope, ctx.cwd, ctx.homeDir);
    out.log(`  ${style.cyan(getTarget(target).label.padEnd(12))} ${style.dim(displayPath(scope, ctx, dir))}`);
  }
  out.log();
}

function formatStatusDetail(counts: StatusCounts): string {
  return [
    counts.created > 0 ? `${counts.created} 新增` : '',
    counts.linked > 0 ? `${counts.linked} 链接` : '',
    counts.updated > 0 ? `${counts.updated} 更新` : '',
    counts.unchanged > 0 ? `${counts.unchanged} 未变化` : '',
  ]
    .filter(Boolean)
    .join(' · ');
}

function countStatus<T extends { status: WriteStatus }>(entries: T[]): StatusCounts {
  return entries.reduce(
    (acc, entry) => {
      acc[entry.status] += 1;
      return acc;
    },
    { created: 0, updated: 0, unchanged: 0, linked: 0 }
  );
}

function printInstallReport(report: { entries: InstallEntry[] }, scope: Scope, ctx: RuntimeContext): void {
  const byTarget = new Map<TargetId, InstallEntry[]>();
  for (const entry of report.entries) {
    const list = byTarget.get(entry.target) ?? [];
    list.push(entry);
    byTarget.set(entry.target, list);
  }

  for (const [target, entries] of byTarget) {
    const detail = formatStatusDetail(countStatus(entries));
    out.log(
      `  ${style.green(symbol.success)} ${getTarget(target).label.padEnd(12)} ${style.dim(
        displayPath(scope, ctx, resolveBaseDir(target, scope, ctx.cwd, ctx.homeDir))
      )} ${style.gray(`(${detail})`)}`
    );
  }
}

function printRulesReport(report: { entries: RuleEntry[] }, scope: Scope, ctx: RuntimeContext): void {
  const byTarget = new Map<TargetId, RuleEntry[]>();
  for (const entry of report.entries) {
    const list = byTarget.get(entry.target) ?? [];
    list.push(entry);
    byTarget.set(entry.target, list);
  }

  for (const [target, entries] of byTarget) {
    const detail = formatStatusDetail(countStatus(entries));
    out.log(
      `  ${style.green(symbol.success)} ${getTarget(target).label.padEnd(12)} ${style.dim(
        displayPath(scope, ctx, resolveRulesBaseDir(target, scope, ctx.cwd, ctx.homeDir))
      )} ${style.gray(`(规范 ${detail})`)}`
    );
  }
}

async function runAdd(parsed: ParsedArgs, registry: LoadedRegistry, ctx: RuntimeContext): Promise<number> {
  const all = registry.skills;

  const skills =
    parsed.skills.length > 0
      ? resolveRequestedSkills(parsed.skills, all)
      : parsed.yes
        ? all
        : await pickSkills(all);

  const targets =
    parsed.targets.length > 0 ? parsed.targets : parsed.yes ? [...TARGET_IDS] : await pickTargets(TARGET_IDS);

  const scope = parsed.scope ?? (parsed.yes ? 'project' : await pickScope(ctx));

  const rules = registry.rules;

  printSummary({ skills, ruleCount: rules.length, targets, scope, link: parsed.link, ctx });

  if (!parsed.yes) {
    const ok = await confirm({ message: '确认安装？', initial: true });
    if (!ok) {
      out.log(`${style.yellow(symbol.info)} 已取消安装`);
      return 0;
    }
  }

  const total = (skills.length + rules.length) * targets.length;
  const bar = new ProgressBar(total, `安装 ${skills.length} 个 skill`);
  const strategy = parsed.link ? 'link' : 'copy';
  const report = await installSkills({
    skills,
    targets,
    scope,
    cwd: ctx.cwd,
    homeDir: ctx.homeDir,
    skillsDir: registry.skillsDir,
    strategy,
    onProgress: (event) => bar.advance(event.label),
  });
  const rulesReport =
    rules.length > 0
      ? await installRules({
          rules,
          targets,
          scope,
          cwd: ctx.cwd,
          homeDir: ctx.homeDir,
          rulesDir: registry.rulesDir,
          strategy,
          onProgress: (event) => bar.advance(event.label),
        })
      : { entries: [] as RuleEntry[], directories: [] as string[] };

  bar.finish(
    `${style.green(symbol.success)} 安装完成，共 ${report.entries.length + rulesReport.entries.length} 个文件`
  );

  // 项目范围安装后把产物目录写进 .gitignore：软链接与规则文件都不应入库
  const gitignore =
    scope === 'project'
      ? await ensureGitignore(ctx.cwd, gitignoreEntriesForTargets(targets))
      : null;

  printInstallReport(report, scope, ctx);
  if (rulesReport.entries.length > 0) printRulesReport(rulesReport, scope, ctx);
  if (gitignore) {
    out.log(
      gitignore.added.length > 0
        ? `${style.dim('已写入 .gitignore：')}${gitignore.added.join(' ')}`
        : style.dim('安装目录已在 .gitignore 中，无需重复写入')
    );
  }
  out.log();
  out.log(
    style.dim(
      '提示：重启或重新加载编辑器后，Agent 会自动发现新装的 skill 与规范；多 Agent 共用一份 skill 目录，其余为目录软链接（Windows 使用 junction 快捷方式），--no-link 可改为实体复制。'
    )
  );
  return 0;
}

async function runRemove(parsed: ParsedArgs, registry: LoadedRegistry, ctx: RuntimeContext): Promise<number> {
  const all = registry.skills;
  const scope = parsed.scope ?? (parsed.yes ? 'project' : await pickScope(ctx));

  const installedSkills = all.filter(
    (skill) =>
      detectInstalledTargets({
        skill,
        targets: TARGET_IDS,
        scope,
        cwd: ctx.cwd,
        homeDir: ctx.homeDir,
      }).length > 0
  );

  if (parsed.skills.length === 0 && installedSkills.length === 0) {
    out.log(`${style.yellow(symbol.info)} ${scopeLabel(scope)} 没有已安装的 skill`);
    return 0;
  }

  const skills =
    parsed.skills.length > 0
      ? resolveRequestedSkills(parsed.skills, all)
      : parsed.yes
        ? installedSkills
        : await pickSkills(installedSkills);

  if (skills.length === 0) {
    out.log(`${style.yellow(symbol.info)} ${scopeLabel(scope)} 没有已安装的 skill`);
    return 0;
  }

  const targets = parsed.targets.length > 0 ? parsed.targets : TARGET_IDS.filter((target) =>
    skills.some((skill) =>
      detectInstalledTargets({
        skill,
        targets: [target],
        scope,
        cwd: ctx.cwd,
        homeDir: ctx.homeDir,
      }).length > 0
    )
  );

  if (targets.length === 0) {
    out.log(`${style.yellow(symbol.info)} 这些 skill 在所选范围与 Agent 下均未安装`);
    return 0;
  }

  if (!parsed.yes) {
    out.log(`${style.bold('待卸载')} ${skills.length} 个 skill ← ${targets.map((t) => getTarget(t).label).join(', ')}`);
    const ok = await confirm({ message: '确认卸载？', initial: false });
    if (!ok) {
      out.log(`${style.yellow(symbol.info)} 已取消卸载`);
      return 0;
    }
  }

  const bar = new ProgressBar(skills.length * targets.length, `卸载 ${skills.length} 个 skill`);
  const report = await removeSkills({
    skills,
    targets,
    scope,
    cwd: ctx.cwd,
    homeDir: ctx.homeDir,
    onProgress: (event) => bar.advance(event.label),
  });
  bar.finish(`${style.green(symbol.success)} 卸载完成`);

  const removed = report.entries.filter((entry) => entry.removed).length;
  out.log(style.dim(`  共清理 ${removed} 个文件，${report.entries.length - removed} 个不存在`));
  return 0;
}

function runList(registry: LoadedRegistry, ctx: RuntimeContext): number {
  const skills = registry.skills;
  out.log(`${style.bold('可用 skill')} ${style.dim(`共 ${skills.length} 个`)}`);
  out.log();

  const marks = (ids: TargetId[]): string =>
    ids.length === 0
      ? style.dim('未安装')
      : ids.map((id) => style.green(getTarget(id).label)).join(style.dim(' · '));

  for (const skill of skills) {
    const project = detectInstalledTargets({
      skill,
      targets: TARGET_IDS,
      scope: 'project',
      cwd: ctx.cwd,
      homeDir: ctx.homeDir,
    });
    const global = detectInstalledTargets({
      skill,
      targets: TARGET_IDS,
      scope: 'global',
      cwd: ctx.cwd,
      homeDir: ctx.homeDir,
    });
    out.log(`  ${style.cyan(skill.name.padEnd(22))} ${style.dim(skill.package)} ${style.dim(skill.version)}`);
    out.log(`  ${style.gray(truncate(skill.description, 88))}`);
    out.log(`  ${style.gray('项目')} ${marks(project)}   ${style.gray('全局')} ${marks(global)}`);
    out.log();
  }

  out.log(style.dim(`项目范围目录：${ctx.cwd}    全局目录：${ctx.homeDir}`));

  const rules = registry.rules;
  if (rules.length > 0) {
    out.log();
    out.log(`${style.bold('随安装写入的规范')} ${style.dim(`共 ${rules.length} 个 · 每次 add 都会一并写入`)}`);
    out.log();
    for (const rule of rules) {
      const project = detectInstalledRuleTargets({
        rule,
        targets: TARGET_IDS,
        scope: 'project',
        cwd: ctx.cwd,
        homeDir: ctx.homeDir,
      });
      const global = detectInstalledRuleTargets({
        rule,
        targets: TARGET_IDS,
        scope: 'global',
        cwd: ctx.cwd,
        homeDir: ctx.homeDir,
      });
      out.log(`  ${style.cyan(rule.name.padEnd(22))} ${style.dim(`trigger: ${rule.trigger}`)}`);
      out.log(`  ${style.gray(truncate(rule.title, 88))}`);
      out.log(`  ${style.gray('项目')} ${marks(project)}   ${style.gray('全局')} ${marks(global)}`);
      out.log();
    }
  }
  return 0;
}

export async function main(argv: string[] = process.argv.slice(2)): Promise<number> {
  const parsed = parseArgs(argv);

  if (parsed.errors.length > 0) {
    for (const message of parsed.errors) out.error(`${style.red(symbol.error)} ${message}`);
    out.log(style.dim('使用 fes --help 查看用法'));
    return 1;
  }

  if (parsed.command === 'help') {
    out.log(HELP_TEXT.trim());
    return 0;
  }
  if (parsed.command === 'version') {
    out.log(readVersion());
    return 0;
  }

  const ctx: RuntimeContext = {
    cwd: resolve(parsed.cwd ?? process.cwd()),
    homeDir: parsed.homeDir ? resolve(parsed.homeDir) : homedir(),
  };

  try {
    const registry = loadRegistry();
    printBanner();

    if (parsed.command === 'list') return runList(registry, ctx);
    if (parsed.command === 'remove') return runRemove(parsed, registry, ctx);
    if (parsed.skills.length === 0 && parsed.targets.length === 0 && parsed.scope === null && !parsed.yes) {
      out.log(style.dim('未指定 skill 与目标端，进入交互模式；按 Ctrl+C 取消，或改用 fes add all -t all -g -y'));
      out.log(style.dim('查看全部用法：fes --help'));
      out.log();
    }
    return await runAdd(parsed, registry, ctx);
  } catch (error) {
    if (error instanceof PromptCanceledError) {
      out.log(`${style.yellow(symbol.info)} 已取消`);
      return 1;
    }
    const message = error instanceof Error ? error.message : String(error);
    out.error(`${style.red(symbol.error)} ${message}`);
    return 1;
  }
}

/**
 * 判断当前文件是否被当作程序入口执行。
 * 全局安装（尤其是 nvm 这类通过符号链接暴露的 node 目录）时，argv[1] 是链接路径，
 * 而 ESM 的 import.meta.url 已被解析成真实路径，直接比字符串会失配导致静默退出，
 * 因此两边都取 realpath，Windows 下再按大小写不敏感比较。
 */
function isEntryPoint(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  try {
    const a = realpathSync(entry);
    const b = realpathSync(fileURLToPath(import.meta.url));
    return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b;
  } catch {
    return false;
  }
}

if (isEntryPoint()) {
  main()
    .then((code) => {
      process.exitCode = code;
    })
    .catch((error: unknown) => {
      out.error(`${style.red(symbol.error)} ${error instanceof Error ? error.message : String(error)}`);
      process.exitCode = 1;
    });
}
