---
name: ant-design-x-markdown
title: Ant Design X Markdown
package: "@ant-design/x-markdown"
description: 使用 @ant-design/x-markdown 流式渲染 Markdown：不完整语法的容错、自定义代码块与组件映射、代码高亮、表格/链接安全、性能与滚动策略。当需要在 AI 对话中渲染流式 markdown、或依赖 @ant-design/x-markdown 时使用。
tags: [react, markdown, ai, streaming]
docs: https://x.ant.design/components/x-markdown-cn
---

# Ant Design X Markdown 使用规范

## 何时使用

- 需要边接收流式 token 边渲染 Markdown（普通 `react-markdown` 在未闭合语法时会闪烁或错乱）。
- 需要把 Markdown 中的代码块交给业务组件（高亮、复制、运行）。

## 基本用法

```tsx
import { XMarkdown } from '@ant-design/x-markdown';

<XMarkdown
  content={text}
  streaming={isStreaming}          // 流式中开启容错解析
  components={{
    code: CodeBlock,
    a: SafeLink,
    table: Table,
  }}
/>
```

> 具体 props 以项目安装版本的文档为准（该包迭代较快），先确认 `package.json` 版本再写 API。

## 核心约定

1. **流式必须显式开启容错**：未闭合的 ``` 代码块、半截表格、未闭合 `**` 都会导致 O(n) 重排抖动。
2. **代码块渲染交给业务组件**：`components.code` 中区分行内与块级（依据是否有 `language` / `className`）。
3. **链接安全**：外链统一 `target="_blank" rel="noopener noreferrer"`；禁止 `javascript:` 协议；markdown 输出不可直接 `dangerouslySetInnerHTML`。
4. **数学公式/流程图**：按需接入 KaTeX / mermaid，并做**懒加载**，不要打进首屏。
5. **性能**：消息超过 200 条时为历史消息关闭 streaming 容错、降低重渲染；流式中避免每帧更新整棵列表。
6. **粘性滚动**：用户上滑后不要强制拉回底部（检测 `scrollTop + clientHeight < scrollHeight - threshold`）。

## 代码块组件示例

```tsx
function CodeBlock({ inline, className, children }: CodeProps) {
  const [copied, setCopied] = useState(false);
  const language = /language-(\w+)/.exec(className ?? '')?.[1];
  const code = String(children).replace(/\n$/, '');

  if (inline) return <code className="inline-code">{children}</code>;

  async function copy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="code-block">
      <div className="code-block__header">
        <span>{language ?? 'text'}</span>
        <button onClick={copy}>{copied ? '已复制' : '复制'}</button>
      </div>
      <pre><code className={className}>{code}</code></pre>
    </div>
  );
}
```

## 易错点

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 流式中代码块闪动 | 每次 token 重建 DOM | 开启 streaming 容错，代码块用稳定 key |
| 表格错位 | 半截行被渲染 | 流式中跳过不完整表格或占位 |
| XSS 风险 | 渲染原始 HTML | 关闭 `html` 渲染或接 sanitize 白名单 |
| 复制失败 | 非安全上下文/无权限 | 降级 `document.execCommand('copy')` 并提示 |
| 滚动卡顿 | 每条消息都 streaming | 仅最后一条开 streaming |

## 自检清单

- [ ] 仅最后一条消息开启流式容错
- [ ] 代码块有语言标识与复制能力
- [ ] 链接与 HTML 有安全处理
- [ ] 首屏未加载重型 mermaid/katex
- [ ] 滚动到底部策略尊重用户上滑
