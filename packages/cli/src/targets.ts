import { TARGETS } from './constant.ts';
import type { Scope, TargetDefinition, TargetId } from './types.ts';

export function getTarget(id: TargetId): TargetDefinition {
  const found = TARGETS.find((target) => target.id === id);
  if (!found) throw new Error(`未知的目标端: ${id}`);
  return found;
}

export function isTargetId(value: string): value is TargetId {
  return TARGETS.some((target) => target.id === value);
}

/** skill 名称到目录/文件名：统一小写连字符 */
export function slugifySkillName(name: string): string {
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export function scopeLabel(scope: Scope): string {
  return scope === 'global' ? '全局（当前用户）' : '当前项目';
}
