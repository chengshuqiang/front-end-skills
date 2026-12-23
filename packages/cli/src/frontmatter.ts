import type { RuleRecord, SkillRecord } from './types.js';

const FRONTMATTER_PATTERN = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

export interface Frontmatter {
  data: Record<string, string | string[]>;
  body: string;
}

/** 解析 SKILL.md 单层 YAML frontmatter；值支持 `key: value` 与 `key: [a, b]`。 */
export function parseFrontmatter(raw: string): Frontmatter {
  const match = FRONTMATTER_PATTERN.exec(raw);
  if (!match) return { data: {}, body: raw.trimEnd() };
  const [, head = '', body = ''] = match;

  const data: Record<string, string | string[]> = {};
  for (const line of head.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const at = trimmed.indexOf(':');
    if (at === -1) continue;
    const key = trimmed.slice(0, at).trim();
    const value = trimmed.slice(at + 1).trim();
    if (value.startsWith('[') && value.endsWith(']')) {
      data[key] = value
        .slice(1, -1)
        .split(',')
        .map((item) => item.trim().replace(/^['"]|['"]$/g, ''))
        .filter(Boolean);
    } else {
      data[key] = value.replace(/^['"]|['"]$/g, '');
    }
  }
  return { data, body: body.replace(/^(?:\r?\n)+/, '').trimEnd() };
}

export function readString(data: Record<string, string | string[]>, key: string): string {
  const value = data[key];
  return typeof value === 'string' ? value : '';
}

export function readArray(data: Record<string, string | string[]>, key: string): string[] {
  const value = data[key];
  if (Array.isArray(value)) return value;
  return value ? [value] : [];
}

/** 转成 Cursor .mdc 规则文件：Cursor 认 description / globs / alwaysApply 三个字段。 */
export function toCursorRule(skill: SkillRecord, raw: string): string {
  const { body } = parseFrontmatter(raw);
  const frontmatter = [
    '---',
    `description: ${skill.description}`,
    'globs:',
    'alwaysApply: false',
    '---',
    '',
  ].join('\n');
  return `${frontmatter}${body}\n`;
}

/** 规范文件转 Cursor 规则：always_on 的规范对每次会话常驻生效。 */
export function toCursorAlwaysRule(rule: RuleRecord, raw: string): string {
  const { data, body } = parseFrontmatter(raw);
  const alwaysApply = (readString(data, 'trigger') || rule.trigger) === 'always_on';
  const description = readString(data, 'description') || rule.description || rule.title;
  const frontmatter = [
    '---',
    `description: ${description}`,
    'globs:',
    `alwaysApply: ${alwaysApply}`,
    '---',
    '',
  ].join('\n');
  return `${frontmatter}${body}\n`;
}
