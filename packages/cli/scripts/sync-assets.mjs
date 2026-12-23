import { existsSync } from 'node:fs';
import { cp, readFile, rm, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * 把 registry 的 skills/、rules/ 与 index.json 同步进 CLI 的 assets/，
 * 保证 CLI 发布/安装后无需依赖 monorepo 结构即可找到 skill 与规范数据。
 */
const CLI_ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const REGISTRY_ROOT = join(CLI_ROOT, '..', 'registry');
const TARGET_ASSETS = join(CLI_ROOT, 'assets');
const SOURCE_INDEX = join(REGISTRY_ROOT, 'index.json');

await rm(TARGET_ASSETS, { recursive: true, force: true });
await cp(join(REGISTRY_ROOT, 'skills'), join(TARGET_ASSETS, 'skills'), { recursive: true });

const SOURCE_RULES = join(REGISTRY_ROOT, 'rules');
if (!existsSync(SOURCE_RULES)) {
  throw new Error('缺少 packages/registry/rules，请先确认仓库根 rules/ 存在并重新构建 registry');
}
await cp(SOURCE_RULES, join(TARGET_ASSETS, 'rules'), { recursive: true });

// index.json 由 registry 构建生成；缺失说明 registry 尚未构建
const index = await readFile(SOURCE_INDEX, 'utf8').catch(() => {
  throw new Error('缺少 packages/registry/index.json，请先运行 turbo build（或 node packages/registry/scripts/build.mjs）');
});
await writeFile(join(TARGET_ASSETS, 'index.json'), index, 'utf8');

const { skills = [], rules = [] } = JSON.parse(index);
console.log(`[cli] 已同步 ${skills.length} 个 skill、${rules.length} 个规范到 packages/cli/assets`);
