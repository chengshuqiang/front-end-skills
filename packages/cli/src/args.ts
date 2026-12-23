import { TARGET_IDS } from './constant.js';
import { isTargetId } from './targets.js';
import type { Scope, TargetId } from './types.js';

export type CommandName = 'add' | 'list' | 'remove' | 'help' | 'version';

export interface ParsedArgs {
  command: CommandName;
  skills: string[];
  targets: TargetId[];
  scope: Scope | null;
  yes: boolean;
  /** 多 Agent 同内容是否用软链接共享（--no-link 关闭） */
  link: boolean;
  cwd: string | null;
  homeDir: string | null;
  errors: string[];
}

const COMMANDS: readonly CommandName[] = ['add', 'list', 'remove', 'help', 'version'];

function pushTargets(target: string, parsed: ParsedArgs): void {
  for (const raw of target.split(',')) {
    const id = raw.trim().toLowerCase();
    if (!id) continue;
    if (id === 'all') {
      parsed.targets.push(...TARGET_IDS);
    } else if (isTargetId(id)) {
      if (!parsed.targets.includes(id)) parsed.targets.push(id);
    } else {
      parsed.errors.push(`未知的目标端 "${raw}"，可选：${TARGET_IDS.join(', ')} 或 all`);
    }
  }
}

function pushSkills(value: string, parsed: ParsedArgs): void {
  for (const raw of value.split(',')) {
    const name = raw.trim().toLowerCase();
    if (name && !parsed.skills.includes(name)) parsed.skills.push(name);
  }
}

/** 解析命令行参数，兼容 `--key=value` 与 `--key value`。 */
export function parseArgs(argv: string[]): ParsedArgs {
  const parsed: ParsedArgs = {
    command: 'add',
    skills: [],
    targets: [],
    scope: null,
    yes: false,
    link: true,
    cwd: null,
    homeDir: null,
    errors: [],
  };

  let commandSeen = false;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index] ?? '';
    const next = (): string => {
      index += 1;
      return argv[index] ?? '';
    };
    const inlineValue = (name: string): string | null =>
      arg.startsWith(`${name}=`) ? arg.slice(name.length + 1) : null;

    if (arg === '-h' || arg === '--help') {
      parsed.command = 'help';
      commandSeen = true;
      continue;
    }
    if (arg === '-V' || arg === '--version') {
      parsed.command = 'version';
      commandSeen = true;
      continue;
    }
    if (arg === '-g' || arg === '--global') {
      parsed.scope = 'global';
      continue;
    }
    if (arg === '-p' || arg === '--project') {
      parsed.scope = 'project';
      continue;
    }
    if (arg === '-y' || arg === '--yes') {
      parsed.yes = true;
      continue;
    }
    if (arg === '--no-link') {
      parsed.link = false;
      continue;
    }
    if (arg === '-t' || arg === '--target') {
      pushTargets(next(), parsed);
      continue;
    }
    const targetInline = inlineValue('--target');
    if (targetInline !== null) {
      pushTargets(targetInline, parsed);
      continue;
    }
    if (arg === '--cwd') {
      parsed.cwd = next();
      continue;
    }
    const cwdInline = inlineValue('--cwd');
    if (cwdInline !== null) {
      parsed.cwd = cwdInline;
      continue;
    }
    if (arg === '--home') {
      parsed.homeDir = next();
      continue;
    }
    const homeInline = inlineValue('--home');
    if (homeInline !== null) {
      parsed.homeDir = homeInline;
      continue;
    }
    if (arg.startsWith('-')) {
      parsed.errors.push(`未知选项 "${arg}"`);
      continue;
    }
    if (!commandSeen && (COMMANDS as readonly string[]).includes(arg)) {
      parsed.command = arg as CommandName;
      commandSeen = true;
      continue;
    }
    pushSkills(arg, parsed);
  }

  if (parsed.scope === null) parsed.scope = null;
  return parsed;
}

export const HELP_TEXT = `
用法: fes [命令] [skill...] [选项]

命令:
  add [skill...]        安装 skill（省略参数进入交互式选择，默认命令）
  remove [skill...]     卸载 skill
  list                  列出全部可用 skill 及安装状态
  help                  显示帮助
  version               显示版本

选项:
  -t, --target <ids>    目标端，多个用逗号分隔；可选 ${TARGET_IDS.join(' | ')} | all
  -g, --global          安装到当前用户全局目录
  -p, --project         安装到当前项目（默认）
  -y, --yes             跳过确认；缺省 skill/target 时等价于全部
      --no-link         多 Agent 时不使用软链接，全部写入实体文件
      --cwd <dir>       指定作为「项目根目录」的路径
      --home <dir>      指定用户主目录（一般用于测试）
  -h, --help            显示帮助
  -V, --version         显示版本

示例:
  npx front-end-skills                          # 交互式：选 skill、选目标端、选范围
  npx front-end-skills add vue3 echarts         # 交互式补充目标端与范围
  npx front-end-skills add element-plus -t claude,cursor -p
  npx front-end-skills add all -t all -g -y     # 全部 skill 装到全部 Agent 的全局目录
  npx front-end-skills list
  npx front-end-skills remove vue3 -t claude -p

说明:
  每次安装 skill 都会把仓库 rules/ 下的规范一并写入各 Agent 的 rules 目录
  Claude Code: .claude/rules   Cursor: .cursor/rules   Trae: .trae/rules   WorkBuddy: .workbuddy/rules
`;
