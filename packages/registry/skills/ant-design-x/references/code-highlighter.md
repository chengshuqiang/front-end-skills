---
skill: ant-design-x
title: CodeHighlighter
category: 推理与工具
names: [CodeHighlighter]
summary: 单段代码的高亮容器，常作为 Markdown 代码块的渲染器接入消息正文
---

# `CodeHighlighter`

> Ant Design X（ant-design-x）· 分类：推理与工具
> 返回目录：[index.md](../index.md)

## 用途
把一段代码按语言做语法高亮并套上等宽排版，是回答里代码块的可视载体。
它只处理「一段代码长什么样」，不解析 Markdown、不管理复制按钮状态。
典型用法是注册到 `@ant-design/x-markdown` 的 `components.code`，由 Markdown 渲染器调用。

## 何时使用 / 何时不用
- 用：助手回答里出现了带语言标记的代码块，需要高亮与统一字体。
- 用：工具调用结果、日志片段需要按 shell/json 着色。
- 用：需要给代码块加固定主题，与页面暗色/亮色保持一致的对比度。
- 不用：整篇 Markdown 渲染用 `XMarkdown`，`CodeHighlighter` 只负责代码节点。
- 不用：只要纯文本日志、不关心语法着色时直接用 `<pre>`，省一包依赖。
- 不用：需要在线编辑代码时用编辑器组件，`CodeHighlighter` 是只读展示。

## 关键 API
| 属性 / 事件 / 返回值 | 说明与取值 | 默认值或注意事项 |
| --- | --- | --- |
| `children` | 代码文本，字符串 | 首尾多余换行自行去掉，否则会多出空行 |
| `language` | 语言标识，如 `tsx`、`bash`、`json` | 缺失时不做高亮，按纯文本输出 |
| `prismTheme` | 主题对象，键为 Prism 选择器或 token 名 | 深色页面必须显式给，默认主题对比度不足 |
| `className` / `style` | 外层容器样式 | 外层不要再套一层自己的 `pre` |

## 使用规范
1. 挂在 `XProvider` 子树内，字体族与行高用主题 token，别在代码块里写死 `font-family`。
2. 语言包按需引入或按需注册，不要全量引入 Prism 语言集，否则首屏体积暴涨。
3. 在 Markdown 的 `components.code` 里通过 `className` 解析语言，解析不到就降级为 `<pre>`。
4. 流式生成时代码可能只有半截，高亮失败要能回退纯文本，不允许抛错打断整条消息渲染。
5. 行内代码（无语言标记）不要交给 `CodeHighlighter`，交给默认 `code` 样式更省开销。
6. 代码里出现模型输出的 HTML 片段时按文本转义展示，禁止 `dangerouslySetInnerHTML`。
7. 超长代码（数千行）要折叠或虚拟滚动，直接整段渲染会阻塞主线程。
8. 复制按钮复制的是代码原文，不是高亮后的标签结构。

## 反例
```tsx
// 错误：全量引入语言包，且半截代码直接高亮
import Prism from 'prismjs';
import 'prismjs/components/prism-javascript';
// ... 省略 40 个语言包
<CodeHighlighter language="tsx">{/* 流传中的残缺代码 */}{chunk}</CodeHighlighter>
```

## 示例
```tsx
import { CodeHighlighter } from '@ant-design/x';
import { XMarkdown } from '@ant-design/x-markdown';
import { useMemo } from 'react';

const prismTheme = {
  'code[class*="language-"]': { color: '#24292f', background: 'none' },
  comment: { color: '#6e7781' },
  keyword: { color: '#cf222e' },
};

export function AnswerMarkdown({ content, streaming }: { content: string; streaming: boolean }) {
  const components = useMemo(
    () => ({
      code: ({ className, children }: { className?: string; children?: React.ReactNode }) => {
        const language = /language-([\w-]+)/.exec(className ?? '')?.[1];
        const code = String(children ?? '').replace(/\n$/, '');
        // 无语言标记或流式残缺时降级为纯文本，避免高亮报错
        if (!language || streaming) return <pre>{code}</pre>;
        return (
          <CodeHighlighter language={language} prismTheme={prismTheme}>
            {code}
          </CodeHighlighter>
        );
      },
    }),
    [streaming],
  );

  return <XMarkdown content={content} streaming={streaming} components={components} />;
}
```
