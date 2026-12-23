# Ant Design X Markdown 目录

> 选型索引：先在本文件确认「用哪个」，再打开 `references/<file>.md` 看该条目的完整规范。
> 本 skill 何时使用：@ant-design/x-markdown 开发规范：XMarkdown 组件的 streaming 流式容错、components 标签映射（code/pre/table/a/img/标题/列表/段落/引用）的写法与安全约束、代码块高亮与复制、表格与链接图片安全、性能与滚动策略、与 Bubble 和 useXCha

## 集成

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `Bubble` / `content` | 传 <XMarkdown content={text} streaming={isStreaming} components={mdComponents} /> | [bubble.md](references/bubble.md) |
| `useXChat` | streaming={msg.status === 'loading'}、content={String(msg.message ?? '')} | [use-xchat.md](references/use-xchat.md) |

## 核心渲染与流式

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `className` / `style` | 只作用于外层容器（字号、行高、最大宽度、代码块主题变量） | [class-name.md](references/class-name.md) |
| `滚动策略` | 仅当用户在底部（scrollTop + clientHeight >= scrollHeight - 40）时自动滚到底部并合并到 requestAnimationFrame | [item-1.md](references/item-1.md) |
| `历史消息渲染策略` | 历史消息 streaming={false}，超长会话只渲染可视区附近消息（虚拟化或历史分页），切换会话用消息 id 作为列表 key | [item.md](references/item.md) |
| `streaming` | 流式容错开关：语法未闭合（、表格行、**）时保持稳定结构，生成结束置 false 触发完整解析 | [streaming.md](references/streaming.md) |
| `XMarkdown` | 助手消息正文的唯一渲染入口 | [xmarkdown.md](references/xmarkdown.md) |

## 代码高亮与重型渲染

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `CodeHighlighter` | 只在块级代码上启用 | [code-highlighter.md](references/code-highlighter.md) |
| `复制能力` | 复制按钮放代码块头部，复制**原文**而非高亮后的 HTML | [item-2.md](references/item-2.md) |
| `Mermaid` | 动态 import 懒加载，仅在内容出现对应语法（mermaid、$$）时加载，加载期间展示占位骨架 | [mermaid.md](references/mermaid.md) |

## components 标签映射

| 组件 / API | 用途摘要 | 文件 |
| --- | --- | --- |
| `components.a` | 站内链接走路由，外链加 target="_blank" 与 rel="noopener noreferrer | [components-a.md](references/components-a.md) |
| `components.blockquote` | 引用块加左边线与浅底色 | [components-blockquote.md](references/components-blockquote.md) |
| `components.code` | 行内与块级代码都落在这里 | [components-code.md](references/components-code.md) |
| `components.h1` / `h2` / `h3` | 气泡内标题降级字号（映射为带 class 的 div 或 h4/h5），避免与页面标题大纲冲突 | [components-h1.md](references/components-h1.md) |
| `components.img` | 统一控尺寸、loading="lazy"、onError 兜底占位 | [components-img.md](references/components-img.md) |
| `components.p` | 控制行高与段间距 | [components-p.md](references/components-p.md) |
| `components.pre` | 需要接管整块代码容器时使用（复制栏、行号、折叠长代码） | [components-pre.md](references/components-pre.md) |
| `components.table` | 宽表格外包一层 overflow-x: auto 容器，内部保留原生 <table> 语义 | [components-table.md](references/components-table.md) |
| `components.ul` / `ol` / `li` | 保留列表语义标签，只加缩进与行距 | [components-ul.md](references/components-ul.md) |
