/** 支持的 AI 编码助手（skill 目标端） */
export type TargetId = 'claude' | 'cursor' | 'trae' | 'workbuddy';

/** CLI 子命令名 */
export type CommandName = 'add' | 'list' | 'remove' | 'help' | 'version';

/** 解析后的命令行参数 */
export interface ParsedArgs {
  command: CommandName;
  skills: string[];
  targets: TargetId[];
  scope: Scope | null;
  yes: boolean;
  /** 多 Agent 同内容是否用目录快捷方式共享（--no-link 关闭） */
  link: boolean;
  cwd: string | null;
  homeDir: string | null;
  errors: string[];
}

/** 一次命令执行用到的路径上下文 */
export interface RuntimeContext {
  cwd: string;
  homeDir: string;
}

/** 安装/卸载结果按状态统计，用于输出汇总 */
export interface StatusCounts {
  created: number;
  updated: number;
  unchanged: number;
  linked: number;
}

/** 安装范围：全局（用户级）或当前项目 */
export type Scope = 'global' | 'project';

/** skill 写入策略：SKILL.md 目录 或 Cursor 的 .mdc 规则文件 */
export type FileFormat = 'skill-md' | 'cursor-mdc';

/** 规范文件写入策略：原样 Markdown 或 Cursor .mdc（常驻生效） */
export type RuleFormat = 'markdown' | 'cursor-mdc';

export interface TargetDefinition {
  id: TargetId;
  label: string;
  /** 相对项目根目录的 skill 安装位置 */
  projectDir: string[];
  /** 相对用户 home 的 skill 安装位置 */
  globalDir: string[];
  /** 规范文件目录（项目/全局使用同一段路径） */
  rulesDir: string[];
  format: FileFormat;
  ruleFormat: RuleFormat;
  hint: string;
}

/** registry/index.json 中的单条 skill 元信息 */
export interface SkillRecord {
  name: string;
  title: string;
  package: string;
  /** 内容对齐的依赖主版本线，如 2.x */
  version: string;
  description: string;
  tags: string[];
  docs: string;
  dir: string;
}

/** registry/index.json 中的单条规范元信息 */
export interface RuleRecord {
  name: string;
  title: string;
  trigger: string;
  description: string;
  file: string;
}

export interface AssetIndex {
  version: number;
  skills: SkillRecord[];
  rules: RuleRecord[];
}

/** 写入策略：多 Agent 共用同一内容时用软链接，或全部复制 */
export type InstallStrategy = 'link' | 'copy';

/** 单条写入结果：linked 表示创建了指向同类文件的软链接 */
export type WriteStatus = 'created' | 'updated' | 'unchanged' | 'linked';

export interface InstallEntry {
  skill: string;
  target: TargetId;
  file: string;
  status: WriteStatus;
  /** 被软链的真实文件 */
  linkTarget?: string;
}

export interface RuleEntry {
  rule: string;
  target: TargetId;
  file: string;
  status: WriteStatus;
  /** 被软链的真实文件 */
  linkTarget?: string;
}

export interface RemoveEntry {
  skill: string;
  target: TargetId;
  file: string;
  removed: boolean;
}
