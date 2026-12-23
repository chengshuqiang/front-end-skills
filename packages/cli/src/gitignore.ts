import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { GITIGNORE_HEADER } from './constant.ts';
import { getTarget } from './targets.ts';
import type { TargetId } from './types.ts';

/** 去掉 ./ 前缀与末尾斜杠，用于判断是否已存在（`a/b` 与 `a/b/` 视为同一条） */
function normalize(entry: string): string {
  return entry.replace(/^\.\//, '').replace(/\/+$/, '');
}

/** 各目标端在项目范围下的 skill 目录与规范目录，统一转成 POSIX 斜杠形式 */
export function gitignoreEntriesForTargets(targets: readonly TargetId[]): string[] {
  const entries = new Set<string>();
  for (const target of targets) {
    const definition = getTarget(target);
    for (const segments of [definition.projectDir, definition.rulesDir]) {
      entries.add(`${segments.join('/')}/`);
    }
  }
  return [...entries].sort();
}

/**
 * 把安装目录追加进项目根的 .gitignore：
 * - 幂等：已存在的条目（含 `a/b` 与 `a/b/` 变体）不重复写入
 * - 不破坏原有内容：只追加分节与缺失条目
 * - 文件不存在时创建
 */
export async function ensureGitignore(
  cwd: string,
  entries: readonly string[]
): Promise<{ file: string; added: string[]; created: boolean }> {
  const file = join(cwd, '.gitignore');
  const raw = await readFile(file, 'utf8').catch(() => null);
  const lines = (raw ?? '').split(/\r?\n/);
  const existing = lines.map((line) => normalize(line.trim())).filter(Boolean);
  // 父目录已被忽略（如 .claude/）时，子目录无需重复写入
  const covered = (entry: string): boolean => {
    const target = normalize(entry);
    return existing.some((item) => target === item || target.startsWith(`${item}/`));
  };
  const added = entries.filter((entry) => !covered(entry));

  if (added.length === 0) return { file, added, created: false };

  const body = (raw ?? '').replace(/[\s\r\n]+$/, '');
  const next = body ? `${body}\n\n${GITIGNORE_HEADER}\n${added.join('\n')}\n` : `${GITIGNORE_HEADER}\n${added.join('\n')}\n`;
  await writeFile(file, next, 'utf8');
  return { file, added, created: raw === null };
}
