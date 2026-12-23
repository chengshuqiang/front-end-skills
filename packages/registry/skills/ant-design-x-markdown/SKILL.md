---
name: ant-design-x-markdown
title: Ant Design X Markdown
package: "@ant-design/x-markdown"
version: 2.x
description: @ant-design/x-markdown 开发规范：XMarkdown 组件的 streaming 流式容错、components 标签映射（code/pre/table/a/img/标题/列表/段落/引用）的写法与安全约束、代码块高亮与复制、表格与链接图片安全、性能与滚动策略、与 Bubble 和 useXChat 的集成。当需要在 AI 对话中渲染流式 Markdown、或依赖 @ant-design/x-markdown 时使用。
tags: [react, markdown, ai, streaming, components]
docs: https://x.ant.design/components/x-markdown-cn
---


# Ant Design X Markdown 开发规范

## 适用场景
- 需要在 AI 对话里边接收流式 token 边渲染 Markdown（普通 `react-markdown` 在语法未闭合时会闪烁或结构错乱）。
- 需要把 Markdown 里的代码块、表格、链接、图片替换成业务组件（复制、预览、埋点）。
- 需要给代码块加高亮、复制、行号，或按需渲染 Mermaid / 公式。
- 排查"半截代码块闪动""表格错位""XSS""长会话滚动卡顿"。

## 使用流程

1. 先确认项目安装的包与主版本（查 `package.json` 与 lock 文件），不同大版本的 API 不通用。
2. 在本 skill 的 [index.md](index.md) 按业务意图锁定条目，再打开对应的 `references/<file>.md`，不要一次性读全部。
3. 按该条目的"关键 API / 使用规范"写代码；属性名、事件名、导出名以安装版本的官方文档为准，不凭记忆补参数。
4. 完成后逐条对照本文件"自检清单"，并跑项目自身的类型检查、Lint 与构建。

## 通用规范
1. **引入与版本**：主组件 `import { XMarkdown } from '@ant-design/x-markdown'`；该包迭代较快，props 名称以项目实际安装版本为准，改代码前先核对 `package.json` 与对应版本文档。
2. **数据源**：`content` 只接受**原始 Markdown 字符串**；已经是 HTML 的内容不要再过一次 Markdown 渲染，也不要反向注入。
3. **流式开关**：`streaming` 只为"正在生成的那一条"打开，历史消息一律关闭；开关值必须与消息 `status` 严格一致。
4. **映射最小化**：`components` 只在需要替换语义或加交互时覆盖，其余标签交给默认渲染；每个映射组件必须原样透传 `children` 与未知 props。
5. **组件身份稳定**：映射组件用模块级函数声明（或 `useMemo` 包裹的稳定引用），不要内联箭头函数，否则每次渲染都是新组件类型，整块 DOM 会 remount。
6. **安全**：不渲染原始 HTML；链接只允许 `http/https/mailto`；图片域名走白名单；`javascript:`、`data:` 一律拒绝。
7. **性能**：重型渲染器（Mermaid、KaTeX）动态 `import`；高亮结果按 `language + code` 记忆化；映射组件内禁止发请求。
8. **样式**：排版通过 `className` + CSS 变量 + 外层容器控制，避免深层覆盖内部标签；代码块主题跟随 `XProvider`/antd token。
9. **可访问性**：复制按钮与图标操作补 `aria-label`，图片无描述时用空 `alt`，表格保留语义标签。
10. **错误兜底**：解析、高亮、图形渲染异常都必须降级为纯文本，并用错误边界包住自定义渲染器，避免整片消息白屏。

## 组件 / API 目录

共 19 个条目，已拆分为 `references/` 下的单文件：**先读 [index.md](index.md) 选型，再按需打开对应文件**，不要一次性读取全部。

| 分类 | 条目数 |
| --- | --- |
| 核心渲染与流式 | 5 |
| components 标签映射 | 9 |
| 代码高亮与重型渲染 | 3 |
| 集成 | 2 |

完整清单与文件映射见 [index.md](index.md)。

## 代码模板

```tsx
// 模板 1：稳定的 components 映射——代码块高亮 + 链接安全 + 表格横向滚动
import { XMarkdown } from '@ant-design/x-markdown';
import { useEffect, useRef, useState } from 'react';

interface CodeProps {
  inline?: boolean;
  className?: string;
  children?: React.ReactNode;
}

// 模块级函数：身份稳定，避免每次渲染 remount
function Pre({ children }: { children?: React.ReactNode }) {
  // 用 div 接管块级容器：复制栏这类 div 不能放进原生 pre，否则是非法嵌套
  return <div className="md-code">{children}</div>;
}

function Code({ inline, className, children }: CodeProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);
  const language = /language-(\w+)/.exec(className ?? '')?.[1];
  const code = String(children).replace(/\n$/, '');

  // 卸载时清掉复位定时器，避免对已卸载组件 setState
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);

  if (inline) return <code className="md-inline-code">{children}</code>;

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);              // 复制原文
    } catch {
      const el = document.createElement('textarea');
      el.value = code;                                        // 非安全上下文降级
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      el.remove();
    }
    setCopied(true);
    timer.current = window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <>
      <div className="md-code__bar">
        <span>{language ?? 'text'}</span>
        <button aria-label="复制代码" onClick={copy}>{copied ? '已复制' : '复制'}</button>
      </div>
      <pre>
        {/* 语言未知时直接输出文本，不做高亮 */}
        <code className={className}>{code}</code>
      </pre>
    </>
  );
}

const ALLOWED = /^(https?:|mailto:)/i;

function SafeLink({ href, children }: { href?: string; children?: React.ReactNode }) {
  if (!href || !ALLOWED.test(href)) return <span>{children}</span>;  // 非法协议降级为文本
  const external = /^https?:/i.test(href);
  return (
    <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
      {children}
    </a>
  );
}

function Table({ children }: { children?: React.ReactNode }) {
  return (
    <div className="md-table">          {/* 宽表格横向滚动，内部保留原生语义 */}
      <table>{children}</table>
    </div>
  );
}

// pre 负责块级容器，code 区分行内与块级，避免嵌套出非法结构
const mdComponents = { pre: Pre, code: Code, a: SafeLink, table: Table };

export function Answer({ text, streaming }: { text: string; streaming: boolean }) {
  return <XMarkdown content={text} streaming={streaming} components={mdComponents} />;
}
```

```tsx
// 模板 2：消息列表——只有最后一条开流式，失败态不进入 Markdown 渲染
import { Bubble } from '@ant-design/x';
import { XMarkdown } from '@ant-design/x-markdown';
import { useMemo } from 'react';

export function MessageList({ messages }: { messages: ChatMessage[] }) {
  const items = useMemo(
    () => messages.map((msg, index) => {
      const isStreaming = msg.status === 'loading' && index === messages.length - 1;
      return {
        key: msg.id,                     // 消息 id 作 key，流式更新不错位
        role: msg.role,
        loading: isStreaming && !msg.content,   // 空内容时才用骨架
        content: msg.status === 'error'
          ? <div className="md-error" role="alert">生成失败，请重试</div>
          : <XMarkdown content={msg.content} streaming={isStreaming} components={mdComponents} />,
      };
    }),
    [messages],
  );

  return <Bubble.List autoScroll items={items} />;
}
```

## 常见错误对照
| 现象 | 根因 | 正确做法 |
| --- | --- | --- |
| 流式中代码块/段落闪动 | 每帧重建节点，`components` 内联新建 | 开 `streaming`，映射组件改为模块级函数保持身份稳定 |
| 表格错位或半截渲染 | 未闭合行被当完整行渲染 | 流式期间 `streaming={true}`，结束后置 `false` 重新完整解析 |
| XSS 告警 | 渲染了模型输出的原始 HTML | 只渲染 Markdown 文本，不注入 HTML；危险协议渲染为纯文本 |
| `javascript:` 链接可点击 | 直接使用模型给的 `href` | 映射 `components.a`，协议白名单后再渲染 `<a>` |
| 复制按钮点了没反应 | 非安全上下文下 `clipboard` 不可用 | 捕获异常后降级 `document.execCommand('copy')` 并提示 |
| 长会话越用越卡 | 所有消息都在 `streaming` | 仅最后一条开流式，历史消息关闭 |
| 首屏加载慢 | 静态引入 mermaid / 全量语言包 | 动态 `import` + 按需注册语言 |
| 用户上滑被拉回底部 | 无条件滚动到底 | 判断是否在底部再自动滚动，提供"回到底部" |
| 切会话后正文错位 | 列表 `key` 用了下标 | 用消息 id 作 `key` |
| 整条消息白屏 | 自定义渲染器抛错未兜底 | 错误边界 + 高亮/图形渲染 try/catch 降级纯文本 |

## 自检清单
- [ ] 仅最后一条正在生成的消息 `streaming={true}`
- [ ] `components` 引用稳定，未在内联箭头函数中新建
- [ ] 代码块有语言标识、复制按钮与失败降级
- [ ] 链接走协议白名单，外链带 `rel="noopener noreferrer"`
- [ ] 未渲染原始 HTML，图片域名有白名单与 `onError` 兜底
- [ ] Mermaid / KaTeX 等重型渲染器已懒加载
- [ ] 滚动策略尊重用户上滑，滚动写操作已合并到帧回调
- [ ] 已按安装版本核对 `XMarkdown` 的 props 名称
