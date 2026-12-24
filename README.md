# @front-end-skills

面向 AI 编码助手的中国前端生态技能库：把 Element Plus、Vue 3、Ant Design、ECharts、qiankun 等常用依赖的**真实 API 与使用规范**整理成 skill，一键安装到 Claude Code / Cursor / Trae / WorkBuddy，让 Agent 按文档写代码，而不是凭记忆猜 API。

## 解决什么问题

AI 编码助手写前端代码时最常见的三类错误：

1. **猜 API**：给 Vue 组件写 `htmlType`、给表格传不存在的 `request` 属性、给 ECharts 配错属性名。
2. **跨库套模板**：把 React 的 `useModal` 用法套到 Vue 版本，把 antd-mobile 的 `Toast.success` 当成真实导出。
3. **只记主干**：知道 `Table` 怎么用，但不知道 `TableV2`、`SelectV2`、`Image` 预览、`ConfigProvider` 主题切换的边界条件。

本仓库把这些内容按「skill = 一个依赖」组织，每个 skill 拆成「总纲 + 选型目录 + 单条目规范」三层。Agent 先读总纲确认规范，再按 index.md 定位到具体条目按需加载，避免一次性塞满上下文，也避免编造接口。

## 内容清单

当前包含 12 个 skill、820 个条目、2 条内置规范。版本列是各 skill 内容对齐的依赖主版本线，写在各 `SKILL.md` 的 `version` 字段里，两处不一致时 `pnpm build` 会失败（具体补丁版本以安装版本为准）。

| skill | 对应依赖 | 版本 | 条目数 | 覆盖重点 |
| --- | --- | --- | --- | --- |
| `vue3` | `vue` | 3.x | 103 | 响应式 API、SFC 宏、内置组件与指令、生命周期、渲染函数、SSR |
| `element-plus` | `element-plus` | 2.x | 101 | 全部分类组件、服务式 API、指令、实例方法、组合式工具、主题与国际化 |
| `vueuse` | `@vueuse/core` | 15.x | 91 | State / Elements / Sensors / Browser / Animation / Watch 等组合式函数与扩展包 |
| `ant-design-vue` | `ant-design-vue` | 4.x | 83 | 组件、`Form.useForm`、`theme.useToken`、`App.useApp`、图标与主题算法 |
| `ant-design-react` | `antd` | 5.x | 80 | 组件、hooks（`Form` / `Table` / `Grid` / `theme`）、主题 token 与图标 |
| `antd-mobile` | `antd-mobile` | 5.x | 78 | 移动端组件、命令式 API、安全区、键盘与滚动处理 |
| `ant-design-mini` | `antd-mini` | 3.x | 72 | 小程序组件、`usingComponents`、`rules` 校验、样式隔离与受控弹层 |
| `echarts` | `echarts` | 5.x | 70 | 图表类型、坐标与交互组件、实例 API、扩展包、按需引入与服务端渲染 |
| `ant-design-charts` | `@ant-design/plots` / `graphs` / `maps` | 2.x | 65 | G2 配置项、统计图 / 关系图 / 地图选型与避坑 |
| `qiankun` | `qiankun` | 3.x | 37 | 注册与启动、生命周期、沙箱与样式隔离、全局状态、资源路径与错误兜底 |
| `ant-design-x` | `@ant-design/x` | 2.x | 21 | 会话类组件、`useXChat` / `useXAgent` / `XRequest`、1.x 与 2.x 差异 |
| `ant-design-x-markdown` | `@ant-design/x-markdown` | 2.x | 19 | Markdown 流式渲染、组件覆盖、代码高亮与 Mermaid |

## 快速开始

先全局安装命令（只需一次），之后统一用 `fes`（别名 `frontend-skills`）：

```bash
npm i -g @csqcsq/copy-skills-cli    # 或 pnpm add -g @csqcsq/copy-skills-cli
```

```bash
# 交互式：选 skill、选目标端、选范围
fes

# 安装指定 skill 到 Claude Code 与 Cursor 的当前项目
fes add vue3 element-plus -t claude,cursor -p

# 全部 skill 装到全部 Agent 的全局目录（跳过所有交互）
fes add all -t all -g -y

# 查看可用 skill 与本地安装状态
fes list
```

本地开发时用仓库脚本，效果等价：

```bash
pnpm skills list                    # 列出 skill 与安装状态
pnpm skills -- add vue3 -t trae -p  # 装到当前项目的 .trae/skills
```

常用选项：

| 选项 | 说明 |
| --- | --- |
| `-t, --target <ids>` | 目标端：`claude` / `cursor` / `trae` / `workbuddy` / `all`，逗号分隔 |
| `-p, --project` | 装到当前项目（默认） |
| `-g, --global` | 装到当前用户全局目录 |
| `-y, --yes` | 跳过确认；缺省 skill / target 时等价于全部 |
| `--no-link` | 多 Agent 时不使用目录快捷方式，全部写入实体文件 |
| `--cwd <dir>` | 指定作为项目根目录的路径 |
| `--home <dir>` | 指定全局安装的用户主目录（默认当前用户，便于验证） |

### 安装到全局（跨项目共享）

`-g/--global` 把 skill 与规范装到当前用户主目录，之后所有项目都能用，不必在每个仓库重复安装：

```bash
# 全部 skill + 全部 Agent，装到全局目录，跳过交互
fes add all -t all -g -y

# 只装到你常用的两个 Agent
fes add all -t claude,trae -g

# 仓库内本地调试（与上面的 fes 命令等价）
pnpm skills -- add all -t all -g -y
```

全局目录与项目目录同名，直接位于用户主目录下（Windows 的 `~` 就是 `C:\Users\<用户名>`）：

| Agent | 全局 skill 位置 | 全局规范位置 |
| --- | --- | --- |
| Claude Code | `~/.claude/skills/<skill>/` | `~/.claude/rules/*.md` |
| Cursor | `~/.cursor/rules/<skill>.mdc` + `~/.cursor/rules/<skill>/` | `~/.cursor/rules/*.mdc` |
| Trae | `~/.trae/skills/<skill>/` | `~/.trae/rules/*.md` |
| WorkBuddy | `~/.workbuddy/skills/<skill>/` | `~/.workbuddy/rules/*.md` |

行为说明：

- 全局范围同样「一份实体 + 其余目录快捷方式」，4 个 Agent 只占一份体积
- 全局范围不写 `.gitignore`（安装产物不在任何仓库内）
- 升级：重跑 `add all -t all -g -y`，内容未变标记 `unchanged`，变了标记 `updated`
- 卸载：`fes remove vue3 -t all -g`，`fes remove all -t all -g` 清空全局安装
- `fes list` 会同时显示项目与全局的安装状态
- 装完后重启或重新加载编辑器，Agent 才会发现新 skill

## 安装到哪些目录

skill：Claude Code / Trae / WorkBuddy 使用「目录 + `SKILL.md`」，Cursor 转换为 `.mdc` 规则文件。
规范：统一写入各 Agent 的 rules 目录，每次安装 skill 时一并写入。
下表是项目范围的相对路径；全局范围把同样的目录放到用户主目录（见上文「安装到全局」）。

| Agent | skill 位置 | 规范位置 | 格式 |
| --- | --- | --- | --- |
| Claude Code | `.claude/skills/` | `.claude/rules/` | `SKILL.md` / Markdown |
| Cursor | `.cursor/rules/` | `.cursor/rules/` | `.mdc`（按 description 自动匹配） |
| Trae | `.trae/skills/` | `.trae/rules/` | `SKILL.md` / Markdown |
| WorkBuddy | `.workbuddy/skills/` | `.workbuddy/rules/` | `SKILL.md` / Markdown |

多个 Agent 共用同一份 skill 目录：第一个目标端写实体文件，其余用**目录快捷方式**指向它（Windows 用 junction，不需要管理员权限；其他系统用软链接），Cursor 因为要把 `SKILL.md` 转成 `.mdc`，只额外保留入口规则文件，`index.md` 与 `references/` 仍走同一份目录。因此 4 个 Agent 的 skill 内容只占一份体积。系统不允许创建链接时自动降级为实体复制，`--no-link` 可强制全量复制。重复安装相同内容标记为 `unchanged`，内容变化标记为 `updated`，便于增量排查。

### 自动忽略安装产物

项目范围安装完成后，CLI 会把各目标端的 `skills/` 与 `rules/` 目录追加到项目根的 `.gitignore`，避免快捷方式与规则文件被提交：

```gitignore
# @front-end-skills：安装产物（软链接与规则文件），不入库
.claude/rules/
.claude/skills/
.cursor/rules/
.trae/rules/
.trae/skills/
.workbuddy/rules/
.workbuddy/skills/
```

写入是幂等的：父目录已被忽略（如仓库里已有 `.claude/`）时不再追加子目录，重复安装不会产生重复条目；全局范围安装不写 `.gitignore`。

## 仓库结构

```
@front-end-skills/
├── packages/
│   ├── registry/                  # skill 的唯一源目录与构建校验
│   │   ├── skills/<skill>/        # 12 个 skill
│   │   │   ├── SKILL.md           # 总纲：适用场景 / 使用流程 / 通用规范 / 模板 / 常见错误 / 自检清单
│   │   │   ├── index.md           # 选型目录：条目 → 摘要 → references 文件
│   │   │   └── references/*.md    # 单条目规范：用途 / 何时用 / 关键 API / 规范 / 反例 / 示例
│   │   └── scripts/build.mjs      # 校验结构并生成 index.json、同步 rules
│   └── cli/                       # 安装器（bin: fes / frontend-skills）
│       ├── src/                   # 参数解析、交互、安装（目录快捷方式）、frontmatter、进度、.gitignore 维护
│       ├── scripts/sync-assets.mjs# 把 registry 产物打进 assets，供发布后独立安装
│       └── tests/                 # node --test 用例
├── rules/                         # 项目规范源文件（安装时随 skill 一并分发）
├── turbo.json                     # build / typecheck / test / clean 流水线
└── package.json                   # pnpm + turbo 入口
```

## 一个 skill 由什么组成

三层结构，职责不重叠：

| 文件 | 作用 | 硬性要求 |
| --- | --- | --- |
| `SKILL.md` | 判断「该不该用这个 skill」，给出通用规范、代码模板、常见错误对照与自检清单 | frontmatter 必填 `name`（与目录名一致）/ `title` / `package` / `version`（如 `2.x`）/ `description`（40~1024 字符） |
| `index.md` | 只负责「用哪个」：条目名、一句话摘要、对应 reference 链接 | 必须覆盖全部 references，每行恰好 3 列、只含 1 个链接 |
| `references/<entry>.md` | 单个组件 / API 的完整规范 | frontmatter 五键 `skill` / `title` / `category` / `names` / `summary`；正文含用途、何时使用 / 何时不用、关键 API、使用规范、反例、示例六个小节 |

写作约束（全库一致）：

- 中文表述；不使用 emoji。
- **禁止发明 API**：属性、事件、插槽、导出名必须来自官方文档或真实类型声明；版本不确定处写「以安装版本为准」，并标明版本分叉（如 qiankun 2.x / 3.x）。
- 每条规范尽量给「反例 + 正确写法」成对出现，反例要写清错误原因而不是只写「错误」。
- 代码示例不出现占位式伪 API（如凭空造的 `api.list()` 之外的假设能力），业务请求以注释说明。

## 内置规范

`rules/` 下的规范是 always_on，安装任何 skill 时都会写入各 Agent 的 rules 目录：

| 文件 | 内容 |
| --- | --- |
| `rules/code-placement.md` | 常量 / 类型 / 工具 / 组件的放置位置：先检索再新建，单模块进模块内、多模块进公共层，禁止跨模块引用 |
| `rules/frontend-business-rules.md` | 前端业务开发规则：先查文档禁止猜 API、样式与设计 Token、大数字段与 Blob 下载、表格与表单校验 |

## 开发与校验

```bash
pnpm build       # 校验 registry 结构 → 生成 index.json → 同步 assets → 编译 CLI
pnpm typecheck   # CLI 与 registry 类型检查
pnpm test        # CLI 测试（29 个用例）
pnpm skills:list # 构建 CLI 后列出 skill 与安装状态
```

`pnpm build` 中的结构校验是硬门禁，出现以下任一情况直接构建失败：

- 缺少 `SKILL.md` 或 `index.md`。
- frontmatter 缺字段、`name` 与目录名不一致、`name` 不是小写连字符、`description` 少于 40 或超过 1024 字符。
- 缺 `version`、`version` 不是 `N.x` 形式，或与 README「内容清单」登记的版本不一致；README 登记了没有对应目录的 skill。
- `rules/` 下的规范缺一级标题或文件名不合规。

发布到 npm 的完整流程、2FA 处理与常见错误见 [PUBLISHING.md](PUBLISHING.md)。

## 新增一个 skill

1. 在 `packages/registry/skills/` 下新建目录，目录名即 `name`（小写 + 连字符）。
2. 写 `SKILL.md`：frontmatter（`name` / `title` / `package` / `version` / `description`）+ 适用场景、使用流程、通用规范、代码模板、常见错误对照、自检清单。
3. 在 `references/` 下按「一个组件 / 一个 API 一个文件」拆条目，套用六小节模板。
4. 写 `index.md`，按分类把每个 reference 登记成一行（条目 / 摘要 / 链接），确保与 refs 一一对应。
5. 在根 `README.md` 的「内容清单」补一行（skill / 依赖 / 版本 / 条目数 / 覆盖重点），版本必须与 frontmatter 一致。
6. 跑 `pnpm build` 通过结构校验与版本一致性校验，再跑 `pnpm typecheck` 与 `pnpm test`。
7. 本地验证安装：`pnpm skills -- add <skill> -t trae,claude -p`，检查目标目录里的文件与目录快捷方式状态。

## 设计取舍

- **按依赖拆 skill，而不是按框架拆**：Agent 的上下文有限，用户问的是「Element Plus 表格怎么写」，从 `element-plus` 进入比从「前端大全」里翻更短。
- **三层拆分 + 按需加载**：`SKILL.md` 控制在数十字节级别，只有确定要看某个条目时才读大文件，避免把整本手册塞进上下文。
- **选型目录写「何时不用」**：多数误用不是不会写，而是选错组件（用 `Table` 渲染上万行、用 `Popup` 拼确认框），所以每条都给出替代方案。
- **构建期强校验**：结构、frontmatter、条目与文件的一一对应全部在 `pnpm build` 中检查，防止手工维护时出现断链、缺条目、描述被截断。
