import type { TargetDefinition, TargetId } from './types.js';

/**
 * 各 Agent 的 skill / 规范存放约定（跨模块共用，统一收敛在此）。
 * skill：Claude Code / Trae / WorkBuddy 使用「目录 + SKILL.md」，Cursor 使用 .cursor/rules 下的 .mdc。
 * 规范：统一放到各 Agent 的 rules 目录，随每次安装一并写入。
 */
export const TARGETS: readonly TargetDefinition[] = [
  {
    id: 'claude',
    label: 'Claude Code',
    projectDir: ['.claude', 'skills'],
    globalDir: ['.claude', 'skills'],
    rulesDir: ['.claude', 'rules'],
    format: 'skill-md',
    ruleFormat: 'markdown',
    hint: '技能以 SKILL.md 形式被自动发现',
  },
  {
    id: 'cursor',
    label: 'Cursor',
    projectDir: ['.cursor', 'rules'],
    globalDir: ['.cursor', 'rules'],
    rulesDir: ['.cursor', 'rules'],
    format: 'cursor-mdc',
    ruleFormat: 'cursor-mdc',
    hint: '转换为 .mdc 规则文件，按 description 自动匹配',
  },
  {
    id: 'trae',
    label: 'Trae',
    projectDir: ['.trae', 'skills'],
    globalDir: ['.trae', 'skills'],
    rulesDir: ['.trae', 'rules'],
    format: 'skill-md',
    ruleFormat: 'markdown',
    hint: '技能目录可被 Trae 的 Agent 读取',
  },
  {
    id: 'workbuddy',
    label: 'WorkBuddy',
    projectDir: ['.workbuddy', 'skills'],
    globalDir: ['.workbuddy', 'skills'],
    rulesDir: ['.workbuddy', 'rules'],
    format: 'skill-md',
    ruleFormat: 'markdown',
    hint: '技能目录可被 WorkBuddy 读取',
  },
];

export const TARGET_IDS: readonly TargetId[] = TARGETS.map((target) => target.id);
